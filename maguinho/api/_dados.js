// Dados do jogo no banco (esquema "jogo"): cria as tabelas e, no primeiro uso, preenche com o pacote que veio com o jogo.
// Depois disso o banco é a fonte: mudar as tabelas e rodar jogo.publicar() gera a próxima versão. Veja banco/LEIAME.md.
import { readFileSync } from 'node:fs';
import { sql } from './_db.js';
import '../dados/pacote.js'; // o mesmo arquivo que o jogo carrega: define globalThis.DADOS_PACOTE

export const FORMATO = 1; // formato do pacote que esta API entrega (o mesmo de js/dados.js)
const ESQUEMA = 1; // suba quando banco/esquema.sql mudar
// ordem de preenchimento: quem é citado vem antes de quem cita
export const TABELAS = ['regras', 'itens', 'monstros', 'monstro_itens', 'areas', 'area_ninhos', 'caminhos', 'caminho_pontos', 'elementos', 'magias', 'atributos',
  'ranques', 'dificuldades', 'cajados', 'reliquias', 'roupas', 'missoes', 'receitas', 'receita_itens', 'lugares', 'casas', 'moradores', 'morador_rotina',
  'portoes', 'postos', 'pedidos', 'personagens', 'falas', 'diario', 'conquistas', 'capitulo', 'aliados', 'codigo'];

export async function semear(tx, tabelas, quais = TABELAS) {
  for (const t of quais) await tx`insert into ${tx('jogo.' + t)} select * from jsonb_populate_recordset(null::${tx('jogo.' + t)}, ${tx.json(tabelas[t])})`;
}

let pronto = null;
export const setupDados = () => pronto ??= (async () => {
  const [{ tem }] = await sql`select to_regclass('jogo.esquema') is not null as tem`;
  if (tem && (await sql`select 1 from jogo.esquema where versao >= ${ESQUEMA}`).length) return;
  await sql.begin(async tx => {
    await tx`select pg_advisory_xact_lock(49051)`; // duas funções ao mesmo tempo: a segunda espera e encontra tudo pronto
    await tx.unsafe(readFileSync(new URL('../banco/esquema.sql', import.meta.url), 'utf8'));
    if (!(await tx`select 1 from jogo.pacotes limit 1`).length) {
      await semear(tx, globalThis.DADOS_PACOTE.tabelas);
      await tx`select jogo.publicar('dados que vieram com o jogo')`;
    }
    await tx`insert into jogo.esquema (versao) values (${ESQUEMA}) on conflict do nothing`;
  });
})().catch(e => { pronto = null; throw e; });

export async function pacoteAtual() {
  const [p] = await sql`select versao, formato, save, tabelas from jogo.pacotes where formato = ${FORMATO} order by versao desc limit 1`;
  return p || null;
}
