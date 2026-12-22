// Banco (Neon Postgres) e utilidades das contas. Arquivos com _ na frente não viram rota na Vercel.
import postgres from 'postgres';
import crypto from 'node:crypto';

const URL_DB = process.env.DATABASE_URL || process.env.POSTGRES_URL;
export const sql = URL_DB ? postgres(URL_DB, { max: 1, idle_timeout: 20, prepare: false, onnotice: () => {}, ssl: /localhost|127\.0\.0\.1/.test(URL_DB) ? false : 'require' }) : null;

let ready = null;
// Tudo numa transação com trava: duas funções abrindo juntas não tentam criar a mesma tabela ao mesmo tempo.
export const setup = () => ready ??= sql.begin(async sql => {
  await sql`select pg_advisory_xact_lock(480150)`;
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
  // código de recuperação: como a senha, o banco guarda só o hash
  const [rec] = await sql`select 1 from information_schema.columns where table_schema = current_schema() and table_name = 'contas' and column_name = 'rec_hash'`;
  if (!rec) await sql`alter table contas add column if not exists rec_hash text, add column if not exists rec_salt text`;
  await sql`create table if not exists limites (chave text primary key, n int not null, ate timestamptz not null)`;
  await sql`create table if not exists erros (
    id text primary key, versao int not null, onde text not null, tipo text not null, msg text not null, pilha text not null,
    aparelho text not null, qtd int not null default 1, primeiro timestamptz not null default now(), ultimo timestamptz not null default now())`;
}).catch(e => { ready = null; throw e; });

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

// Código de recuperação: 12 letras e números sem os que se confundem (0/O, 1/I/L), no formato XXXX-XXXX-XXXX.
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const novoCodigo = () => Array.from({ length: 12 }, () => LETRAS[crypto.randomInt(LETRAS.length)]).join('').replace(/(.{4})(?=.)/g, '$1-');
export const limpaCodigo = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

// Limites: gasta() soma uma tentativa e diz se ainda está dentro do máximo na janela de minutos; devolve() desfaz a soma.
export async function gasta(chave, max, minutos) {
  const [r] = await sql`insert into limites (chave, n, ate) values (${chave}, 1, now() + ${minutos} * interval '1 minute')
    on conflict (chave) do update set n = case when limites.ate < now() then 1 else limites.n + 1 end,
      ate = case when limites.ate < now() then excluded.ate else limites.ate end returning n`;
  if (r.n === 1 && crypto.randomInt(20) === 0) await sql`delete from limites where ate < now()`;
  return r.n <= max;
}
export const devolve = chave => sql`update limites set n = greatest(n - 1, 0) where chave = ${chave}`;
// De onde vem o pedido. A Vercel preenche x-forwarded-for; no banco fica só um código derivado, nunca o endereço.
export function origem(req) {
  let ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'local';
  if (ip.includes(':') && !ip.includes('.')) ip = ip.split(':').slice(0, 4).join(':'); // IPv6: a casa inteira divide os 4 primeiros blocos
  return crypto.createHmac('sha256', URL_DB).update(ip).digest('base64url').slice(0, 22);
}

// Sessão: o aparelho guarda o token; o banco guarda só o hash dele. Vence depois de 90 dias sem uso, e cada conta
// mantém no máximo 10 aparelhos (o que está parado há mais tempo sai).
export async function novaSessao(conta) {
  const token = crypto.randomBytes(32).toString('base64url');
  await sql`delete from sessoes where usado < now() - interval '90 days' or token in
    (select token from sessoes where conta = ${conta} order by usado desc offset 9)`;
  await sql`insert into sessoes (token, conta) values (${sha(token)}, ${conta})`;
  return token;
}
export async function contaDo(req) {
  const m = /^Bearer ([\w-]{20,})$/.exec(req.headers.get('authorization') || '');
  if (!m) return null;
  const [r] = await sql`update sessoes set usado = now() where token = ${sha(m[1])} and usado > now() - interval '90 days'
    returning conta, (select nome from contas where id = sessoes.conta) as nome`;
  return r || null;
}
export const sairSessao = token => sql`delete from sessoes where token = ${sha(token)}`;
