// Contas do Crônicas do Herói das Alagoas.
// POST   /api/conta { acao: 'criar', usuario, senha } -> { token, nome, nova, codigo }
//                   { acao: 'entrar', usuario, senha } -> { token, nome, semCodigo }
//                   { acao: 'codigo', usuario, senha } -> { codigo } (gera outro código de recuperação; o antigo deixa de valer)
//                   { acao: 'recuperar', usuario, codigo, senha } -> { token, nome, codigo } (senha nova; sai de todos os aparelhos)
// GET    /api/conta (Authorization: Bearer) -> { nome }
// DELETE /api/conta (Authorization: Bearer) -> sai da conta neste aparelho
import { sql, setup, json, preflight, semBanco, corpo, hashSenha, novoSalt, igual, novaSessao, contaDo, sairSessao, novoCodigo, limpaCodigo, gasta, devolve, origem } from './_db.js';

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

const MUITAS = 'Muitas tentativas. Espere alguns minutos.';
// guarda um código novo na conta e devolve o texto, que só aparece desta vez
async function trocaCodigo(id) {
  const codigo = novoCodigo(), salt = novoSalt();
  await sql`update contas set rec_hash = ${await hashSenha(limpaCodigo(codigo), salt)}, rec_salt = ${salt} where id = ${id}`;
  return codigo;
}
// confere a senha: devolve a conta ou a resposta de erro
async function confereSenha(req, usuario, senha) {
  const ip = 'entrar:' + origem(req);
  if (!await gasta(ip, 40, 15)) return { fora: json(req, { erro: MUITAS }, 429) };
  const [c] = await sql`select id, nome, hash, salt, bloq, rec_hash is not null as rec from contas where usuario = ${usuario}`;
  if (c && c.bloq && new Date(c.bloq) > new Date()) return { fora: json(req, { erro: 'Muitas tentativas. Espere 5 minutos.' }, 429) };
  if (!c || !igual(await hashSenha(senha, c.salt), c.hash)) {
    if (c) await sql`update contas set falhas = case when falhas >= 9 then 0 else falhas + 1 end,
      bloq = case when falhas >= 9 then now() + interval '5 minutes' else bloq end where id = ${c.id}`;
    return { fora: json(req, { erro: 'Conta ou senha incorretas' }, 401) };
  }
  await devolve(ip); // só as tentativas erradas contam
  await sql`update contas set falhas = 0, bloq = null where id = ${c.id}`;
  return { c };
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
    const [ja] = await sql`select 1 from contas where usuario = ${usuario}`;
    // o nome da conta dona da tela de edição fica reservado: ninguém pode criá-la depois para entrar lá
    if (ja || usuario === (process.env.DONO_CONTA || '').trim().toLowerCase()) return json(req, { erro: 'Esse nome de conta já existe' }, 409);
    if (!await gasta('criar:' + origem(req), 10, 60)) return json(req, { erro: 'Muitas contas criadas nesta rede. Tente de novo em uma hora.' }, 429);
    const salt = novoSalt(), hash = await hashSenha(senha, salt);
    const r = await sql`insert into contas (usuario, nome, hash, salt) values (${usuario}, ${nome}, ${hash}, ${salt})
      on conflict (usuario) do nothing returning id`;
    if (!r.length) return json(req, { erro: 'Esse nome de conta já existe' }, 409);
    return json(req, { token: await novaSessao(r[0].id), nome, nova: true, codigo: await trocaCodigo(r[0].id) });
  }

  if (b.acao === 'entrar') {
    const { c, fora } = await confereSenha(req, usuario, senha); if (fora) return fora;
    return json(req, { token: await novaSessao(c.id), nome: c.nome, semCodigo: !c.rec });
  }

  if (b.acao === 'codigo') {
    const { c, fora } = await confereSenha(req, usuario, senha); if (fora) return fora;
    return json(req, { codigo: await trocaCodigo(c.id) });
  }

  // Esqueceu a senha: o código vale uma vez, troca a senha e desliga todos os aparelhos. O bloqueio por senha errada
  // não vale aqui, porque quem esqueceu a senha costuma chegar bloqueado.
  if (b.acao === 'recuperar') {
    const ip = 'recuperar:' + origem(req), porConta = 'recuperar-conta:' + usuario;
    if (!await gasta(ip, 20, 60) || !await gasta(porConta, 20, 60)) return json(req, { erro: MUITAS }, 429);
    const [c] = await sql`select id, nome, rec_hash, rec_salt from contas where usuario = ${usuario}`;
    if (!c || !c.rec_hash || !igual(await hashSenha(limpaCodigo(b.codigo), c.rec_salt), c.rec_hash)) return json(req, { erro: 'Conta ou código incorretos' }, 401);
    const salt = novoSalt(), hash = await hashSenha(senha, salt), codigo = novoCodigo(), rs = novoSalt(), rh = await hashSenha(limpaCodigo(codigo), rs);
    const ok = await sql.begin(async sql => {
      // só troca se o código ainda for o mesmo: dois pedidos juntos não usam o código duas vezes
      const r = await sql`update contas set hash = ${hash}, salt = ${salt}, rec_hash = ${rh}, rec_salt = ${rs}, falhas = 0, bloq = null
        where id = ${c.id} and rec_hash = ${c.rec_hash} returning id`;
      if (r.length) await sql`delete from sessoes where conta = ${c.id}`;
      return r.length > 0;
    });
    if (!ok) return json(req, { erro: 'Conta ou código incorretos' }, 401);
    await devolve(ip); await devolve(porConta);
    return json(req, { token: await novaSessao(c.id), nome: c.nome, codigo });
  }
  return json(req, { erro: 'Ação desconhecida' }, 400);
}
