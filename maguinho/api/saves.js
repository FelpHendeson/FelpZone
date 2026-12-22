// Saves por conta. Todas as chamadas pedem Authorization: Bearer <token da sessão>.
// GET    /api/saves                   -> { slots: [{ slot, t, lvl, data }] }
// POST   /api/saves { slot, t, data, base } -> { ok, guardado } ou { ok, guardado: false, conflito: true, nuvem }
//        base: versões (t) da nuvem que o aparelho já conhece. Só substitui se a versão guardada for uma delas;
//        se for outra, outro aparelho avançou, e a resposta traz o save da nuvem para o jogador escolher.
//        Sem base (jogo até a v47 e APK antigo) vale a regra antiga: só substitui se o save for mais novo.
//        Em qualquer caso, um save de formato mais antigo (data.v menor) nunca substitui um mais novo: um jogo desatualizado
//        teria apagado o que não conhece.
// DELETE /api/saves?slot=N&base=t1,t2 -> { ok, apagado } (com base, não apaga uma versão que o aparelho não conhece)
import { sql, setup, json, preflight, semBanco, corpo, contaDo } from './_db.js';

export const OPTIONS = preflight;
const sessao = async req => { await setup(); return contaDo(req); };
// lista de versões no formato de array do Postgres; null se vier algo que não seja número inteiro
const versoes = l => Array.isArray(l) && l.length <= 50 && l.every(n => Number.isSafeInteger(n) && n >= 0) ? `{${l.join(',')}}` : null;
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
  const { slot, t, data, base } = b;
  if (![0, 1, 2].includes(slot)) return json(req, { erro: 'Espaço inválido' }, 400);
  if (!Number.isFinite(t) || t <= 0 || !data || typeof data !== 'object' || Array.isArray(data)) return json(req, { erro: 'Save inválido' }, 400);
  const lvl = Math.max(1, Math.min(999, Math.floor(+data.lvl) || 1));
  const v0 = Number.isFinite(data.v) ? data.v : 0;
  const formato = sql`coalesce(case when jsonb_typeof(saves_conta.data->'v') = 'number' then (saves_conta.data->>'v')::numeric end, 0) <= ${v0}::numeric`;
  if (base !== undefined) {
    const v = versoes(base);
    if (!v) return json(req, { erro: 'Versões inválidas' }, 400);
    const r = await sql`insert into saves_conta (conta, slot, t, lvl, data) values (${c.conta}, ${slot}, ${Math.floor(t)}, ${lvl}, ${sql.json(data)})
      on conflict (conta, slot) do update set t = excluded.t, lvl = excluded.lvl, data = excluded.data, updated = now()
      where saves_conta.t = any(${v}::bigint[]) and ${formato} returning t`;
    if (r.length) return json(req, { ok: true, guardado: true });
    const [n] = await sql`select t, lvl, data from saves_conta where conta = ${c.conta} and slot = ${slot}`;
    // sem linha: outro aparelho apagou o herói entre as duas consultas; o jogo tenta de novo na próxima vez
    return json(req, n ? { ok: true, guardado: false, conflito: true, nuvem: { slot, t: Number(n.t), lvl: n.lvl, data: n.data } } : { ok: true, guardado: false });
  }
  const r = await sql`insert into saves_conta (conta, slot, t, lvl, data) values (${c.conta}, ${slot}, ${Math.floor(t)}, ${lvl}, ${sql.json(data)})
    on conflict (conta, slot) do update set t = excluded.t, lvl = excluded.lvl, data = excluded.data, updated = now()
    where saves_conta.t < excluded.t and ${formato} returning t`;
  return json(req, { ok: true, guardado: r.length > 0 });
}

export async function DELETE(req) {
  if (!sql) return semBanco(req);
  const c = await sessao(req); if (!c) return fora(req);
  const q = new URL(req.url).searchParams;
  if (!/^[0-2]$/.test(q.get('slot') || '')) return json(req, { erro: 'Espaço inválido' }, 400); // sem isto, a falta do número virava o espaço 0
  const slot = +q.get('slot'), base = q.get('base');
  if (base === null) {
    await sql`delete from saves_conta where conta = ${c.conta} and slot = ${slot}`;
    return json(req, { ok: true, apagado: true });
  }
  const v = versoes(base.split(',').map(Number));
  if (!v) return json(req, { erro: 'Versões inválidas' }, 400);
  await sql`delete from saves_conta where conta = ${c.conta} and slot = ${slot} and t = any(${v}::bigint[])`;
  const resta = await sql`select 1 from saves_conta where conta = ${c.conta} and slot = ${slot}`;
  return json(req, { ok: true, apagado: !resta.length });
}
