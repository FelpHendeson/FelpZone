// Banco (Neon Postgres) e utilidades das contas. Arquivos com _ na frente não viram rota na Vercel.
import postgres from 'postgres';
import crypto from 'node:crypto';

const URL_DB = process.env.DATABASE_URL || process.env.POSTGRES_URL;
export const sql = URL_DB ? postgres(URL_DB, { max: 1, idle_timeout: 20, prepare: false, ssl: /localhost|127\.0\.0\.1/.test(URL_DB) ? false : 'require' }) : null;

let ready = null;
export const setup = () => ready ??= (async () => {
  await sql`create table if not exists contas (
    id serial primary key, usuario text not null unique, nome text not null,
    hash text not null, salt text not null, falhas int not null default 0, bloq timestamptz,
    criado timestamptz not null default now())`;
  await sql`create table if not exists sessoes (
    token text primary key, conta int not null references contas(id) on delete cascade,
    criado timestamptz not null default now(), usado timestamptz not null default now())`;
  await sql`create table if not exists saves_conta (
    conta int not null references contas(id) on delete cascade, slot smallint not null, t bigint not null,
    lvl int not null default 1, data jsonb not null, updated timestamptz not null default now(), primary key (conta, slot))`;
})().catch(e => { ready = null; throw e; });

// O APK (Capacitor) abre o jogo em https://localhost; o site abre na própria Vercel.
const ORIGINS = ['https://localhost', 'http://localhost', 'capacitor://localhost'];
export function headers(req) {
  const o = req.headers.get('origin');
  const h = { 'Cache-Control': 'no-store', 'Content-Type': 'application/json; charset=utf-8', Vary: 'Origin' };
  if (o && (ORIGINS.includes(o) || /^https:\/\/maguinho[\w-]*\.vercel\.app$/.test(o))) {
    h['Access-Control-Allow-Origin'] = o;
    h['Access-Control-Allow-Methods'] = 'GET, POST, DELETE, OPTIONS';
    h['Access-Control-Allow-Headers'] = 'Content-Type, Authorization';
    h['Access-Control-Max-Age'] = '86400';
  }
  return h;
}
export const json = (req, body, status = 200) => new Response(JSON.stringify(body), { status, headers: headers(req) });
export const preflight = req => new Response(null, { status: 204, headers: headers(req) });
export const semBanco = req => json(req, { erro: 'O servidor está sem banco configurado' }, 503);

export async function corpo(req, max = 256 * 1024) {
  const raw = await req.text();
  if (raw.length > max) return null;
  try { const b = JSON.parse(raw); return b && typeof b === 'object' ? b : null; } catch { return null; }
}

export const hashSenha = (senha, salt) => new Promise((ok, err) =>
  crypto.scrypt(senha, salt, 64, { N: 16384, r: 8, p: 1 }, (e, k) => e ? err(e) : ok(k.toString('hex'))));
export const novoSalt = () => crypto.randomBytes(16).toString('hex');
export const igual = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));
const sha = t => crypto.createHash('sha256').update(t).digest('hex');

// Sessão: o aparelho guarda o token; o banco guarda só o hash dele.
export async function novaSessao(conta) {
  const token = crypto.randomBytes(32).toString('base64url');
  await sql`insert into sessoes (token, conta) values (${sha(token)}, ${conta})`;
  return token;
}
export async function contaDo(req) {
  const m = /^Bearer ([\w-]{20,})$/.exec(req.headers.get('authorization') || '');
  if (!m) return null;
  const [r] = await sql`update sessoes set usado = now() where token = ${sha(m[1])}
    returning conta, (select nome from contas where id = sessoes.conta) as nome`;
  return r || null;
}
export const sairSessao = token => sql`delete from sessoes where token = ${sha(token)}`;
