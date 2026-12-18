// Saves por conta. Todas as chamadas pedem Authorization: Bearer <token da sessão>.
// GET    /api/saves                   -> { slots: [{ slot, t, lvl, data }] }
// POST   /api/saves { slot, t, data } -> { ok, guardado } (só substitui se o save for mais novo)
// DELETE /api/saves?slot=N            -> apaga o espaço
import { sql, setup, json, preflight, semBanco, corpo, contaDo } from './_db.js';

export const OPTIONS = preflight;
const sessao = async req => { await setup(); return contaDo(req); };
const fora = req => json(req, { erro: 'Sessão expirada. Entre de novo.' }, 401);

export async function GET(req) {
  if (!sql) return semBanco(req);
  const c = await sessao(req); if (!c) return fora(req);
  const rows = await sql`select slot, t, lvl, data from saves_conta where conta = ${c.conta} order by slot`;
  return json(req, { slots: rows.map(r => ({ slot: r.slot, t: Number(r.t), lvl: r.lvl, data: r.data })) });
}

export async function POST(req) {
  if (!sql) return semBanco(req);
  const c = await sessao(req); if (!c) return fora(req);
  const b = await corpo(req);
  if (!b) return json(req, { erro: 'Save grande demais ou inválido' }, 400);
  const { slot, t, data } = b;
  if (![0, 1, 2].includes(slot)) return json(req, { erro: 'Espaço inválido' }, 400);
  if (!Number.isFinite(t) || t <= 0 || !data || typeof data !== 'object' || Array.isArray(data)) return json(req, { erro: 'Save inválido' }, 400);
  const lvl = Math.max(1, Math.min(999, Math.floor(+data.lvl) || 1));
  const r = await sql`insert into saves_conta (conta, slot, t, lvl, data) values (${c.conta}, ${slot}, ${Math.floor(t)}, ${lvl}, ${sql.json(data)})
    on conflict (conta, slot) do update set t = excluded.t, lvl = excluded.lvl, data = excluded.data, updated = now()
    where saves_conta.t < excluded.t returning t`;
  return json(req, { ok: true, guardado: r.length > 0 });
}

export async function DELETE(req) {
  if (!sql) return semBanco(req);
  const c = await sessao(req); if (!c) return fora(req);
  const slot = +new URL(req.url).searchParams.get('slot');
  if (![0, 1, 2].includes(slot)) return json(req, { erro: 'Espaço inválido' }, 400);
  await sql`delete from saves_conta where conta = ${c.conta} and slot = ${slot}`;
  return json(req, { ok: true });
}
