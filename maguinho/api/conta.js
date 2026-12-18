// Contas do Crônicas do Herói das Alagoas.
// POST   /api/conta { acao: 'criar' | 'entrar', usuario, senha } -> { token, nome }
// GET    /api/conta (Authorization: Bearer) -> { nome }
// DELETE /api/conta (Authorization: Bearer) -> sai da conta neste aparelho
import { sql, setup, json, preflight, semBanco, corpo, hashSenha, novoSalt, igual, novaSessao, contaDo, sairSessao } from './_db.js';

const USUARIO = /^[A-Za-z0-9_]{3,16}$/;
export const OPTIONS = preflight;

export async function GET(req) {
  if (!sql) return semBanco(req);
  await setup();
  const c = await contaDo(req);
  return c ? json(req, { nome: c.nome }) : json(req, { erro: 'Sessão expirada. Entre de novo.' }, 401);
}

export async function DELETE(req) {
  if (!sql) return semBanco(req);
  await setup();
  const m = /^Bearer ([\w-]{20,})$/.exec(req.headers.get('authorization') || '');
  if (m) await sairSessao(m[1]);
  return json(req, { ok: true });
}

export async function POST(req) {
  if (!sql) return semBanco(req);
  const b = await corpo(req, 4096);
  if (!b) return json(req, { erro: 'Pedido inválido' }, 400);
  const nome = String(b.usuario || '').trim(), senha = String(b.senha || '');
  if (!USUARIO.test(nome)) return json(req, { erro: 'O nome da conta tem de 3 a 16 letras, números ou _' }, 400);
  if (senha.length < 6 || senha.length > 72) return json(req, { erro: 'A senha precisa ter de 6 a 72 caracteres' }, 400);
  const usuario = nome.toLowerCase();
  await setup();

  if (b.acao === 'criar') {
    const salt = novoSalt(), hash = await hashSenha(senha, salt);
    const r = await sql`insert into contas (usuario, nome, hash, salt) values (${usuario}, ${nome}, ${hash}, ${salt})
      on conflict (usuario) do nothing returning id`;
    if (!r.length) return json(req, { erro: 'Esse nome de conta já existe' }, 409);
    return json(req, { token: await novaSessao(r[0].id), nome, nova: true });
  }

  if (b.acao === 'entrar') {
    const [c] = await sql`select id, nome, hash, salt, falhas, bloq from contas where usuario = ${usuario}`;
    if (c && c.bloq && new Date(c.bloq) > new Date()) return json(req, { erro: 'Muitas tentativas. Espere 5 minutos.' }, 429);
    if (!c || !igual(await hashSenha(senha, c.salt), c.hash)) {
      if (c) await sql`update contas set falhas = case when falhas >= 9 then 0 else falhas + 1 end,
        bloq = case when falhas >= 9 then now() + interval '5 minutes' else bloq end where id = ${c.id}`;
      return json(req, { erro: 'Conta ou senha incorretas' }, 401);
    }
    await sql`update contas set falhas = 0, bloq = null where id = ${c.id}`;
    return json(req, { token: await novaSessao(c.id), nome: c.nome });
  }
  return json(req, { erro: 'Ação desconhecida' }, 400);
}
