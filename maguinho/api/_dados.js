// Dados do jogo no banco (esquema "jogo"): cria as tabelas e, no primeiro uso, preenche com o pacote que veio com o jogo.
// Depois disso o banco é a fonte: mudar as tabelas e rodar jogo.publicar() gera a próxima versão. Veja banco/LEIAME.md.
import { existsSync, readFileSync } from 'node:fs';
import { sql } from './_db.js';
import '../dados/pacote.js'; // o mesmo arquivo que o jogo carrega: define globalThis.DADOS_PACOTE

export const FORMATO = 1; // formato do pacote que esta API entrega (o mesmo de js/dados.js)
const ESQUEMA = 9; // suba quando banco/esquema.sql mudar ou quando entrar um arquivo novo em banco/mudancas/
// ordem de preenchimento: quem é citado vem antes de quem cita
export const TABELAS = ['regras', 'itens', 'monstros', 'monstro_itens', 'areas', 'area_ninhos', 'caminhos', 'caminho_pontos', 'elementos', 'magias', 'atributos',
  'ranques', 'dificuldades', 'cajados', 'reliquias', 'roupas', 'missoes', 'receitas', 'receita_itens', 'lugares', 'casas', 'moradores', 'morador_rotina',
  'portoes', 'postos', 'pedidos', 'personagens', 'falas', 'diario', 'conquistas', 'capitulo', 'aliados', 'famas', 'organizacoes', 'cargos', 'trabalhos', 'classes', 'conclusoes', 'cartas', 'carta_opcoes', 'codigo'];

// tabelas em que a linha não é achada pela coluna id
export const CHAVES = { monstro_itens: ['monstro', 'item'], area_ninhos: ['area', 'ordem'], caminho_pontos: ['caminho', 'ordem'], receitas: ['item'], receita_itens: ['receita', 'item'],
  morador_rotina: ['morador', 'hora'], postos: ['portao', 'ordem'], falas: ['grupo', 'ordem'], carta_opcoes: ['carta', 'ordem'], codigo: ['tipo', 'id'] };

export async function semear(tx, tabelas, quais = TABELAS) {
  for (const t of quais) await tx`insert into ${tx('jogo.' + t)} select * from jsonb_populate_recordset(null::${tx('jogo.' + t)}, ${tx.json(tabelas[t])})`;
}

const igual = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
// Leva ao banco que já existe o que uma versão nova do jogo mudou nos dados (banco/mudancas/<n>.json). Só troca o campo que ainda
// está como o jogo antigo trouxe: o que foi editado pela tela fica. O pacote novo parte do último publicado, e não do rascunho,
// para não publicar uma edição que o dono ainda não terminou.
// Quem pulou versões recebe todas as mudanças de uma vez, num pacote só.
async function mudar(tx, ns) {
  const L = ns.map(n => JSON.parse(readFileSync(new URL(`../banco/mudancas/${n}.json`, import.meta.url), 'utf8'))), mudancas = L.flatMap(q => q.mudancas), novas = L.flatMap(q => q.novas || []), nota = L.map(q => q.nota).join('; ');
  await tx`lock table jogo.pacotes in share row exclusive mode`;
  const [a] = await tx`select versao, formato, save, tabelas from jogo.pacotes order by versao desc limit 1`, B = globalThis.DADOS_PACOTE;
  for (const t of TABELAS) a.tabelas[t] ??= []; // tabela criada por esta versão
  for (const { tabela: t, chave, campo: c, de, para } of mudancas) {
    await tx`update ${tx('jogo.' + t)} q set ${tx(c)} = (jsonb_populate_record(null::${tx('jogo.' + t)}, ${tx.json({ [c]: para })})).${tx(c)}
      where to_jsonb(q) @> ${tx.json(chave)} and to_jsonb(q) -> ${c}::text = coalesce(${tx.json(de)}::jsonb, 'null')`;
    const l = a.tabelas[t].find(l => Object.keys(chave).every(k => l[k] === chave[k]));
    if (l && igual(l[c], de)) { if (para === null) delete l[c]; else l[c] = para; }
  }
  // linhas novas: entram no pacote logo depois da linha que vem antes delas nos dados do jogo, na ordem que o banco usa
  for (const { tabela: t, linha } of novas.sort((x, y) => TABELAS.indexOf(x.tabela) - TABELAS.indexOf(y.tabela))) { // quem é citado entra antes de quem cita
    await tx`insert into ${tx('jogo.' + t)} select * from jsonb_populate_record(null::${tx('jogo.' + t)}, ${tx.json(linha)}) on conflict do nothing`;
    const ch = l => JSON.stringify((CHAVES[t] || ['id']).map(k => l[k])), P = a.tabelas[t], ordem = B.tabelas[t].map(ch);
    if (P.some(l => ch(l) === ch(linha))) continue;
    let i = 0; // nenhuma antes: é a primeira da tabela
    for (let k = ordem.indexOf(ch(linha)) - 1; k >= 0; k--) { const j = P.findIndex(l => ch(l) === ordem[k]); if (j >= 0) { i = j + 1; break; } }
    P.splice(i, 0, linha);
  }
  // o jogo só baixa pacote com número maior que o dele: se o dono já tinha editado algo, o número passa do que vem com o jogo
  const [{ mesmo }] = await tx`select ${tx.json(a.tabelas)}::jsonb = ${tx.json(B.tabelas)}::jsonb as mesmo`, versao = Math.max(a.versao + 1, mesmo ? B.versao : B.versao + 1);
  await tx`insert into jogo.pacotes ${tx({ versao, formato: a.formato, save: Math.max(a.save, B.save), tabelas: tx.json(a.tabelas), nota })}`;
}

let pronto = null;
export const setupDados = () => pronto ??= (async () => {
  const [{ tem }] = await sql`select to_regclass('jogo.esquema') is not null as tem`;
  if (tem && (await sql`select 1 from jogo.esquema where versao >= ${ESQUEMA}`).length) return;
  // a prévia da Vercel usa o mesmo banco da produção: lá, só mexe nele quem tem certeza de ser a versão publicada
  const { VERCEL, LAMBDA_TASK_ROOT, NODE_ENV, VERCEL_ENV } = process.env;
  if (tem && (VERCEL || LAMBDA_TASK_ROOT || NODE_ENV === 'production') && VERCEL_ENV !== 'production') return;
  await sql.begin(async tx => {
    await tx`select pg_advisory_xact_lock(49051)`; // duas funções ao mesmo tempo: a segunda espera e encontra tudo pronto
    await tx.unsafe(readFileSync(new URL('../banco/esquema.sql', import.meta.url), 'utf8'));
    if (!(await tx`select 1 from jogo.pacotes limit 1`).length) {
      await semear(tx, globalThis.DADOS_PACOTE.tabelas);
      await tx`select jogo.publicar('dados que vieram com o jogo')`;
      await tx`update jogo.pacotes set versao = ${globalThis.DADOS_PACOTE.versao}, save = ${globalThis.DADOS_PACOTE.save}`; // o número é o mesmo do pacote que o jogo traz
    } else {
      const [{ v }] = await tx`select max(versao) v from jogo.esquema`;
      const ns = [];
      for (let n = v + 1; n <= ESQUEMA; n++) if (existsSync(new URL(`../banco/mudancas/${n}.json`, import.meta.url))) ns.push(n);
      if (ns.length) await mudar(tx, ns);
    }
    await tx`insert into jogo.esquema (versao) values (${ESQUEMA}) on conflict do nothing`;
  });
})().catch(e => { pronto = null; throw e; });

export async function pacoteAtual() {
  const [p] = await sql`select versao, formato, save, tabelas from jogo.pacotes where formato = ${FORMATO} order by versao desc limit 1`;
  return p || null;
}
