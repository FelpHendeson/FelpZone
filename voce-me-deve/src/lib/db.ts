import "server-only";
import { SCHEMA, SCHEMA_VERSION } from "./schema";

// Com DATABASE_URL (Neon/Postgres, em produção) usa o Postgres de verdade.
// Sem ela, usa um Postgres embutido (PGlite) gravado em .data/, para
// desenvolver sem instalar nada.

type Params = unknown[];
type Runner = (text: string, params?: Params) => Promise<Record<string, unknown>[]>;

type DbState = { runner: Promise<Runner>; ready?: Promise<void> };
const globalForDb = globalThis as unknown as { __vmdDb?: DbState };

async function createRunner(): Promise<Runner> {
  const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
  if (url) {
    const { neon } = await import("@neondatabase/serverless");
    const sql = neon(url);
    return async (text, params = []) =>
      (await sql.query(text, params)) as Record<string, unknown>[];
  }
  if (process.env.VERCEL)
    throw new Error("Configure DATABASE_URL (Postgres/Neon): na Vercel não há disco para o banco embutido.");
  const { PGlite } = await import("@electric-sql/pglite");
  const dir = process.env.PGLITE_DIR ?? "./.data/pglite";
  if (dir !== "memory") (await import("node:fs")).mkdirSync(dir, { recursive: true });
  const pg = dir === "memory" ? new PGlite() : new PGlite(dir);
  await pg.waitReady;
  return async (text, params = []) =>
    (await pg.query<Record<string, unknown>>(text, params)).rows;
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
  const run = await s.runner;
  if (!s.ready) {
    s.ready = migrate(run).catch((error) => {
      s.ready = undefined;
      throw error;
    });
  }
  await s.ready;
  return (await run(text, params)) as T[];
}

export async function one<T = Record<string, unknown>>(
  text: string,
  params: Params = [],
): Promise<T | undefined> {
  return (await query<T>(text, params))[0];
}
