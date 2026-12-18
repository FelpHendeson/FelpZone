// Saves na nuvem do Crônicas do Herói das Alagoas.
// GET  /api/save?code=XXXX  -> { slots: [{ slot, t, lvl, data }] }
// POST /api/save  { code, slot, t, data } -> { ok: true, t }
// O código do jogador é gerado no aparelho e funciona como chave: quem tem o código lê e grava os saves.
import postgres from 'postgres';

const URL_DB = process.env.DATABASE_URL || process.env.POSTGRES_URL;
const sql = URL_DB ? postgres(URL_DB, { max: 1, idle_timeout: 20, prepare: false, ssl: /localhost|127\.0\.0\.1/.test(URL_DB) ? false : 'require' }) : null;
const CODE = /^[A-HJ-NP-Z2-9]{12}$/; // sem I, O, 0 e 1 para não confundir ao digitar
const MAX = 256 * 1024;
// O APK (Capacitor) abre o jogo em https://localhost; o site abre na própria Vercel.
const ORIGINS = ['https://localhost', 'http://localhost', 'capacitor://localhost'];

let ready = null;
const setup = () => ready ??= sql`create table if not exists saves (
  code text not null, slot smallint not null, t bigint not null, lvl int not null default 1,
  data jsonb not null, updated timestamptz not null default now(), primary key (code, slot))`.catch(e => { ready = null; throw e; });

function cors(req) {
  const o = req.headers.get('origin');
  const h = { 'Cache-Control': 'no-store', 'Content-Type': 'application/json; charset=utf-8', Vary: 'Origin' };
  if (o && (ORIGINS.includes(o) || /^https:\/\/maguinho[\w-]*\.vercel\.app$/.test(o))) {
    h['Access-Control-Allow-Origin'] = o;
    h['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
    h['Access-Control-Allow-Headers'] = 'Content-Type';
    h['Access-Control-Max-Age'] = '86400';
  }
  return h;
}
const json = (req, body, status = 200) => new Response(JSON.stringify(body), { status, headers: cors(req) });

export function OPTIONS(req) { return new Response(null, { status: 204, headers: cors(req) }); }

export async function GET(req) {
  if (!sql) return json(req, { error: 'Banco não configurado' }, 503);
  const code = new URL(req.url).searchParams.get('code') || '';
  if (!CODE.test(code)) return json(req, { error: 'Código inválido' }, 400);
  await setup();
  const rows = await sql`select slot, t, lvl, data from saves where code = ${code} order by slot`;
  return json(req, { slots: rows.map(r => ({ slot: r.slot, t: Number(r.t), lvl: r.lvl, data: r.data })) });
}

export async function POST(req) {
  if (!sql) return json(req, { error: 'Banco não configurado' }, 503);
  const raw = await req.text();
  if (raw.length > MAX) return json(req, { error: 'Save grande demais' }, 413);
  let b; try { b = JSON.parse(raw); } catch { return json(req, { error: 'JSON inválido' }, 400); }
  const { code, slot, t, data } = b || {};
  if (!CODE.test(code || '')) return json(req, { error: 'Código inválido' }, 400);
  if (![0, 1, 2].includes(slot)) return json(req, { error: 'Espaço inválido' }, 400);
  if (!Number.isFinite(t) || t <= 0 || !data || typeof data !== 'object' || Array.isArray(data)) return json(req, { error: 'Save inválido' }, 400);
  const lvl = Math.max(1, Math.min(999, Math.floor(+data.lvl) || 1));
  await setup();
  // Só substitui se o save que chegou for mais novo que o guardado (dois aparelhos não se atropelam).
  const r = await sql`insert into saves (code, slot, t, lvl, data) values (${code}, ${slot}, ${Math.floor(t)}, ${lvl}, ${sql.json(data)})
    on conflict (code, slot) do update set t = excluded.t, lvl = excluded.lvl, data = excluded.data, updated = now()
    where saves.t < excluded.t returning t`;
  return json(req, { ok: true, stored: r.length > 0 });
}
