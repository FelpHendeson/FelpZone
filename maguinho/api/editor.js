// Tela de edição dos dados do jogo (editor.html). Só a conta que está em DONO_CONTA (variável do projeto na Vercel) entra.
// GET  /api/editor -> { nome, tabelas, colunas, versoes, mudancas }
// POST /api/editor { acao: 'salvar', tabela, linha, nova, filhos: { tabela: [linhas] } }  grava no rascunho
//                  { acao: 'apagar', tabela, chave }          { acao: 'descartar' }  o rascunho volta ao que está publicado
//                  { acao: 'publicar', nota }                 { acao: 'voltar', versao }
// Toda resposta de sucesso traz { msg } e o estado novo, igual ao GET.
import { sql, setup, json, preflight, semBanco, corpo, contaDo } from './_db.js';
import { setupDados, semear, TABELAS } from './_dados.js';

export const OPTIONS = preflight;
// linhas que pertencem a outra: são editadas e gravadas junto com ela
const FILHOS = { monstros: { monstro_itens: 'monstro' }, areas: { area_ninhos: 'area' }, caminhos: { caminho_pontos: 'caminho' }, receitas: { receita_itens: 'receita' }, moradores: { morador_rotina: 'morador' }, portoes: { postos: 'portao' } };
const EDITA = TABELAS.filter(t => t !== 'codigo'), FILHAS = new Set(Object.values(FILHOS).flatMap(Object.keys));

const PODE_VAZIO = new Set(['roupas.como_ganhar']); // texto obrigatório no banco que pode ficar em branco

let esquema = null; // só muda com o deploy
const colunas = () => esquema ??= (async () => {
  const c = await sql`select c.table_name as t, c.column_name as n, c.data_type as tipo, c.is_nullable = 'YES' as vazio, c.column_default is not null as padrao
    from information_schema.columns c where c.table_schema = 'jogo' order by c.ordinal_position`;
  const r = await sql`select r.relname as t, k.contype as tipo, pg_get_constraintdef(k.oid) as def, f.relname as ref,
      (select array_agg(a.attname::text order by x.i) from unnest(k.conkey) with ordinality x(n, i) join pg_attribute a on a.attrelid = k.conrelid and a.attnum = x.n) as cols,
      (select array_agg(a.attname::text order by x.i) from unnest(k.confkey) with ordinality x(n, i) join pg_attribute a on a.attrelid = k.confrelid and a.attnum = x.n) as refcols
    from pg_constraint k join pg_class r on r.oid = k.conrelid join pg_namespace n on n.oid = r.relnamespace left join pg_class f on f.oid = k.confrelid where n.nspname = 'jogo'`;
  const m = {};
  for (const x of c) if (EDITA.includes(x.t)) (m[x.t] ??= { chave: [], pai: null, cols: [] }).cols.push({ n: x.n, tipo: x.tipo, vazio: x.vazio, padrao: x.padrao });
  for (const x of r) {
    const T = m[x.t]; if (!T) continue;
    if (x.tipo === 'p') { T.chave = x.cols; continue; }
    if (x.cols?.length !== 1) continue;
    const col = T.cols.find(q => q.n === x.cols[0]);
    if (x.tipo === 'f') col.ref = [x.ref, x.refcols[0]];
    else if (x.tipo === 'c' && /= ANY \(ARRAY\[/.test(x.def)) col.opcoes = [...x.def.matchAll(/'([^']*)'::text/g)].map(q => q[1]);
  }
  for (const [pai, fs] of Object.entries(FILHOS)) for (const [f, col] of Object.entries(fs)) m[f].pai = [pai, col];
  return m;
})().catch(e => { esquema = null; throw e; });

const nomeChave = (C, t, l) => C[t].chave.map(k => l[k]).join(' / ');
// o que está no rascunho e ainda não foi publicado
function compara(C, antes, agora) {
  const r = [], limpa = l => JSON.stringify(Object.entries(l).filter(([, v]) => v !== null).sort(([a], [b]) => a < b ? -1 : 1));
  for (const t of EDITA) {
    const A = new Map((antes[t] || []).map(l => [nomeChave(C, t, l), l])), B = new Map((agora[t] || []).map(l => [nomeChave(C, t, l), l]));
    for (const [k, l] of B) if (!A.has(k)) r.push({ t, k, tipo: 'novo' }); else if (limpa(A.get(k)) !== limpa(l)) {
      const a = A.get(k), campos = [...new Set([...Object.keys(a), ...Object.keys(l)])].filter(c => JSON.stringify(a[c] ?? null) !== JSON.stringify(l[c] ?? null));
      r.push({ t, k, tipo: 'mudou', campos: campos.map(c => [c, a[c] ?? null, l[c] ?? null]) });
    }
    for (const k of A.keys()) if (!B.has(k)) r.push({ t, k, tipo: 'apagado' });
  }
  return r;
}
async function estado(nome) {
  const C = await colunas(), [{ m }] = await sql`select jogo.montar() as m`;
  const versoes = await sql`select versao, nota, criado from jogo.pacotes order by versao desc limit 30`;
  const [p] = await sql`select tabelas from jogo.pacotes order by versao desc limit 1`;
  return { nome, tabelas: m, colunas: C, versoes, mudancas: compara(C, p.tabelas, m) };
}

const aspas = s => '"' + s + '"'; // só recebe nomes que vieram do próprio banco
class Recusa extends Error {}
// confere os nomes e tira o que não pode ir: campo desconhecido e, em linha nova, vazio onde o banco tem um valor padrão
function limpaLinha(C, t, linha, nova) {
  if (!linha || typeof linha !== 'object' || Array.isArray(linha)) throw new Recusa('Linha inválida');
  const o = {};
  for (const c of C[t].cols) {
    let v = linha[c.n] ?? null; if (typeof v === 'string') v = v.trim() || null;
    if (v === null && PODE_VAZIO.has(t + '.' + c.n)) v = '';
    if (nova && v === null && c.padrao && !c.vazio) continue;
    o[c.n] = v;
  }
  return o;
}
async function grava(tx, C, t, linha, nova) {
  const o = limpaLinha(C, t, linha, nova), cols = Object.keys(o), T = 'jogo.' + aspas(t), lista = cols.map(aspas).join(', ');
  const sel = `select ${lista} from jsonb_populate_record(null::${T}, $1::text::jsonb)`;
  if (nova) { await tx.unsafe(`insert into ${T} (${lista}) ${sel}`, [JSON.stringify(o)]); return o; }
  const r = await tx.unsafe(`update ${T} set (${lista}) = row(q.*) from (${sel}) q where ${C[t].chave.map((k, i) => `${T}.${aspas(k)}::text = $${i + 2}`).join(' and ')} returning 1`, [JSON.stringify(o), ...C[t].chave.map(k => String(o[k]))]);
  if (!r.length) throw new Recusa('Essa linha não existe mais. Recarregue a página.');
  return o;
}

// transforma o erro do banco numa frase que diz o que corrigir
function explica(e) {
  if (e instanceof Recusa || e.code === 'P0001') return e.message;
  const onde = [e.table_name, e.column_name].filter(Boolean).join(', ');
  if (e.code === '23502') return `Falta preencher "${e.column_name}" (${e.table_name}).`;
  if (e.code === '23505') return 'Já existe uma linha com esse id.';
  if (e.code === '23503') return /still referenced/.test(e.detail || '') ? `Não dá para apagar: ainda é usado em "${e.table_name}".` : `Um id citado não existe: ${e.detail || onde}`;
  if (e.code === '23514') return `Valor não permitido em "${e.table_name}" (regra ${e.constraint_name}).`;
  if (/^22/.test(e.code || '')) return 'Um campo tem um valor do tipo errado: ' + e.message;
  return null;
}

async function dono(req) {
  const D = (process.env.DONO_CONTA || '').trim().toLowerCase();
  if (!D) return { fora: json(req, { erro: 'A tela de edição ainda não tem dono (variável DONO_CONTA).' }, 403) };
  await setup();
  const c = await contaDo(req);
  if (!c) {
    const [ha] = await sql`select 1 from contas where usuario = ${D}`; // o nome é reservado (api/conta.js), então avisar aqui não abre brecha
    return { fora: json(req, { erro: ha ? 'Entre com a sua conta.' : 'A conta dona desta tela ainda não existe no jogo.' }, 401) };
  }
  if (c.nome.toLowerCase() !== D) return { fora: json(req, { erro: 'Esta conta não pode editar os dados do jogo.' }, 403) };
  await setupDados();
  return { nome: c.nome };
}

export async function GET(req) {
  if (!sql) return semBanco(req);
  const { nome, fora } = await dono(req); if (fora) return fora;
  return json(req, await estado(nome));
}

export async function POST(req) {
  if (!sql) return semBanco(req);
  const { nome, fora } = await dono(req); if (fora) return fora;
  const b = await corpo(req); if (!b) return json(req, { erro: 'Pedido inválido' }, 400);
  const C = await colunas(), t = String(b.tabela || ''), tem = k => Object.hasOwn(C, k);
  let msg;
  try {
    if (b.acao === 'salvar') {
      if (!tem(t) || FILHAS.has(t)) throw new Recusa('Tabela desconhecida');
      await sql.begin(async tx => {
        const o = await grava(tx, C, t, b.linha, !!b.nova);
        for (const [f, col] of Object.entries(FILHOS[t] || {})) {
          if (!Array.isArray(b.filhos?.[f])) continue;
          const id = o[C[t].chave[0]];
          await tx.unsafe(`delete from jogo.${aspas(f)} where ${aspas(col)} = $1`, [id]);
          for (const l of b.filhos[f].slice(0, 200)) await grava(tx, C, f, { ...l, [col]: id }, true);
        }
      });
      msg = 'Salvo no rascunho.';
    } else if (b.acao === 'apagar') {
      if (!tem(t) || FILHAS.has(t) || !b.chave) throw new Recusa('Tabela desconhecida');
      const ch = C[t].chave, val = ch.map(k => String(b.chave[k])), [p] = await sql`select tabelas from jogo.pacotes order by versao desc limit 1`;
      if (ch.length === 1 && (p.tabelas[t] || []).some(l => String(l[ch[0]]) === val[0])) throw new Recusa(`"${val[0]}" já foi publicado e está nos saves dos jogadores, então não pode ser apagado.`);
      await sql.begin(async tx => {
        for (const [f, col] of Object.entries(FILHOS[t] || {})) await tx.unsafe(`delete from jogo.${aspas(f)} where ${aspas(col)} = $1`, [val[0]]);
        await tx.unsafe(`delete from jogo.${aspas(t)} where ${ch.map((k, i) => `${aspas(k)}::text = $${i + 1}`).join(' and ')}`, val);
      });
      msg = 'Apagado do rascunho.';
    } else if (b.acao === 'descartar') {
      await sql.begin(async tx => {
        await tx`lock table jogo.pacotes in share row exclusive mode`;
        const [p] = await tx`select tabelas from jogo.pacotes order by versao desc limit 1`;
        for (const x of [...TABELAS].reverse()) if (x !== 'codigo') await tx.unsafe(`delete from jogo.${aspas(x)}`);
        await semear(tx, p.tabelas, EDITA);
      });
      msg = 'O rascunho voltou ao que está publicado.';
    } else if (b.acao === 'publicar') msg = (await sql`select jogo.publicar(${String(b.nota || '').trim().slice(0, 200)}) as m`)[0].m;
    else if (b.acao === 'voltar') {
      if (!Number.isInteger(b.versao)) throw new Recusa('Versão inválida');
      msg = (await sql`select jogo.voltar(${b.versao}) as m`)[0].m;
    } else throw new Recusa('Ação desconhecida');
  } catch (e) {
    const erro = explica(e);
    if (!erro) { console.error('editor', e); return json(req, { erro: 'O servidor não conseguiu fazer isso. Tente de novo.' }, 500); }
    return json(req, { erro }, 400);
  }
  return json(req, { msg, ...await estado(nome) });
}
