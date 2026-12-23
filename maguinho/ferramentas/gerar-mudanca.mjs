// Compara dois dados/pacote.js e grava em banco/mudancas/<n>.json o que mudou, campo por campo, para a API levar ao banco que já existe.
// Uso: git show origin/main:maguinho/dados/pacote.js > /tmp/antigo.js && node ferramentas/gerar-mudanca.mjs /tmp/antigo.js 2 "nota"
// Depois, suba ESQUEMA em api/_dados.js para o mesmo número. Veja banco/LEIAME.md.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { CHAVES } from '../api/_dados.js';
const [antigo, n, nota] = process.argv.slice(2);
if (!antigo || !(n > 1) || !nota) throw new Error('Uso: node ferramentas/gerar-mudanca.mjs <pacote antigo> <número> "nota"');
const le = async u => { await import(u); return globalThis.DADOS_PACOTE; };
const A = await le(pathToFileURL(fs.realpathSync(antigo)).href), B = await le(new URL('../dados/pacote.js?novo', import.meta.url).href), mudancas = [], novas = [];
for (const t in B.tabelas) {
  const id = l => Object.fromEntries((CHAVES[t] || ['id']).map(k => [k, l[k]])), ch = l => JSON.stringify(id(l)), velhas = new Map((A.tabelas[t] || []).map(l => [ch(l), l]));
  for (const l of B.tabelas[t]) {
    const v = velhas.get(ch(l)); velhas.delete(ch(l));
    if (!v) { novas.push({ tabela: t, linha: l }); continue; }
    for (const c of new Set([...Object.keys(v), ...Object.keys(l)])) if (JSON.stringify(v[c]) !== JSON.stringify(l[c])) mudancas.push({ tabela: t, chave: id(l), campo: c, de: v[c] ?? null, para: l[c] ?? null });
  }
  if (velhas.size) throw new Error(`${t}: sumiu ${[...velhas.keys()]}`);
}
fs.writeFileSync(new URL(`../banco/mudancas/${n}.json`, import.meta.url), `{"nota":${JSON.stringify(nota)},"mudancas":[\n${mudancas.map(m => JSON.stringify(m)).join(',\n')}\n]${novas.length ? `,"novas":[\n${novas.map(m => JSON.stringify(m)).join(',\n')}\n]` : ''}}\n`);
console.log(`${mudancas.length} mudanças e ${novas.length} linhas novas em banco/mudancas/${n}.json`);
