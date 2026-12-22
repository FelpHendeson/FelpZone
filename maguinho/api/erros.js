// Falhas do jogo, enviadas pelo próprio jogo (js/erros.js). Não guarda conta, save nem endereço de quem enviou.
// POST /api/erros { versao, onde, tipo, msg, pilha, aparelho } -> { ok }
// GET  /api/erros -> { erros: [{ id, versao, onde, tipo, qtd, primeiro, ultimo }] } (sem os textos, que podem vir de qualquer um;
//      a mensagem e a pilha ficam no banco e no log da Vercel)
import crypto from 'node:crypto';
import { sql, setup, json, preflight, semBanco, corpo, gasta, origem } from './_db.js';

export const OPTIONS = preflight;
const TIPO = /^(Error|TypeError|ReferenceError|RangeError|SyntaxError|SecurityError|QuotaExceededError|InvalidStateError|NotSupportedError|AbortError)$/;
const ONDE = /^(js\/)?[a-z]{2,20}\.js:\d{1,6}:\d{1,6}$/;
const texto = (v, n) => String(v ?? '').replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').slice(0, n);

export async function GET(req) {
  if (!sql) return semBanco(req);
  await setup();
  return json(req, { erros: await sql`select id, versao, onde, tipo, qtd, primeiro, ultimo from erros order by ultimo desc limit 100` });
}

export async function POST(req) {
  if (!sql) return semBanco(req);
  const b = await corpo(req, 8192);
  if (!b || !Number.isInteger(b.versao) || b.versao < 1 || b.versao > 9999) return json(req, { erro: 'Pedido inválido' }, 400);
  await setup();
  if (!await gasta('erros:' + origem(req), 30, 60)) return json(req, { erro: 'Muitos avisos' }, 429);
  const versao = b.versao, onde = ONDE.test(b.onde) ? b.onde : '?', tipo = TIPO.test(b.tipo) ? b.tipo : 'Outro';
  const msg = texto(b.msg, 300), pilha = texto(b.pilha, 2000), aparelho = texto(b.aparelho, 200);
  const id = crypto.createHash('sha256').update([versao, onde, tipo, onde === '?' ? msg : ''].join('|')).digest('hex').slice(0, 16);
  // a mesma falha soma na mesma linha. No máximo 500 falhas diferentes: as que não aparecem há 90 dias saem.
  let r = await sql`update erros set qtd = qtd + 1, ultimo = now() where id = ${id} returning qtd`;
  if (!r.length) {
    await sql`delete from erros where ultimo < now() - interval '90 days'`;
    r = await sql`insert into erros (id, versao, onde, tipo, msg, pilha, aparelho)
      select ${id}, ${versao}, ${onde}, ${tipo}, ${msg}, ${pilha}, ${aparelho} where (select count(*) from erros) < 500
      on conflict (id) do update set qtd = erros.qtd + 1, ultimo = now() returning qtd`;
    if (r.length) console.error('Falha no jogo ' + JSON.stringify({ id, versao, onde, tipo, msg, pilha, aparelho }));
  }
  return json(req, { ok: r.length > 0 });
}
