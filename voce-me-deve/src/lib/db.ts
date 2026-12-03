import "server-only";
import { SCHEMA, SCHEMA_VERSION } from "./schema";

// Com DATABASE_URL (produção) usa o Postgres de verdade: o driver HTTP do Neon
// quando o banco é Neon, e o driver `pg` para qualquer outro (ex.: Prisma Postgres).
// Sem ela, usa um Postgres embutido (PGlite) gravado em .data/, para
// desenvolver sem instalar nada.

type Params = unknown[];
type Runner = (text: string, params?: Params) => Promise<Record<string, unknown>[]>;
/** run: consultas comuns. exclusive: roda uma sequência com trava, para a migração. */
type Driver = { run: Runner; exclusive: (fn: (run: Runner) => Promise<void>) => Promise<void> };

type DbState = { runner: Promise<Driver>; ready?: Promise<void> };
const globalForDb = globalThis as unknown as { __vmdDb?: DbState };

const MIGRATION_LOCK = 774_1203;

async function createRunner(): Promise<Driver> {
  const url = process.env.DATABASE_URL_POOLED ?? process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
  if (url && new URL(url).hostname.endsWith(".neon.tech")) {
    const { neon } = await import("@neondatabase/serverless");
    const sql = neon(url);
    const run: Runner = async (text, params = []) => (await sql.query(text, params)) as Record<string, unknown>[];
    return { run, exclusive: (fn) => fn(run) };
  }
  if (url) {
    const { Pool } = await import("pg");
    // "require" já verifica o certificado no pg 8; deixa explícito (e cala o aviso do driver).
    const connectionString = url.replace(/sslmode=(prefer|require|verify-ca)\b/, "sslmode=verify-full");
    const pool = new Pool({ connectionString, max: 5, idleTimeoutMillis: 5_000 });
    if (process.env.VERCEL) (await import("@vercel/functions")).attachDatabasePool(pool);
    const run: Runner = async (text, params = []) => (await pool.query(text, params)).rows;
    return {
      run,
      // Várias instâncias podem subir juntas: só uma cria as tabelas por vez.
      exclusive: async (fn) => {
        const client = await pool.connect();
        try {
          await client.query(`SELECT pg_advisory_lock($1)`, [MIGRATION_LOCK]);
          await fn(async (text, params = []) => (await client.query(text, params)).rows);
        } finally {
          await client.query(`SELECT pg_advisory_unlock($1)`, [MIGRATION_LOCK]).catch(() => {});
          client.release();
        }
      },
    };
  }
  if (process.env.VERCEL)
    throw new Error("Configure DATABASE_URL (Postgres): na Vercel não há disco para o banco embutido.");
  const { PGlite } = await import("@electric-sql/pglite");
  const dir = process.env.PGLITE_DIR ?? "./.data/pglite";
  if (dir !== "memory") (await import("node:fs")).mkdirSync(dir, { recursive: true });
  const pg = dir === "memory" ? new PGlite() : new PGlite(dir);
  await pg.waitReady;
  const run: Runner = async (text, params = []) => (await pg.query<Record<string, unknown>>(text, params)).rows;
  return { run, exclusive: (fn) => fn(run) };
}

async function migrate(run: Runner) {
  await run(`CREATE TABLE IF NOT EXISTS vmd_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)`);
  const rows = await run(`SELECT value FROM vmd_meta WHERE key = 'schema_version'`);
  if (Number(rows[0]?.value ?? 0) >= SCHEMA_VERSION) return;
  for (const statement of SCHEMA) await run(statement);
  await run(
    `INSERT INTO vmd_meta (key, value) VALUES ('schema_version', $1)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
    [String(SCHEMA_VERSION)],
  );
}

function state(): DbState {
  if (!globalForDb.__vmdDb) {
    const runner = createRunner();
    globalForDb.__vmdDb = { runner };
    // Se a conexão falhar, a próxima consulta tenta de novo.
    runner.catch(() => {
      if (globalForDb.__vmdDb?.runner === runner) globalForDb.__vmdDb = undefined;
    });
  }
  return globalForDb.__vmdDb;
}

export async function query<T = Record<string, unknown>>(
  text: string,
  params: Params = [],
): Promise<T[]> {
  const s = state();
  const driver = await s.runner;
  if (!s.ready) {
    s.ready = driver.exclusive(migrate).catch((error) => {
      s.ready = undefined;
      throw error;
    });
  }
  await s.ready;
  return (await driver.run(text, params)) as T[];
}

export async function one<T = Record<string, unknown>>(
  text: string,
  params: Params = [],
): Promise<T | undefined> {
  return (await query<T>(text, params))[0];
}
