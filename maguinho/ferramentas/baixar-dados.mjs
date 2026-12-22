// Atualiza dados/pacote.js (os dados que vão dentro do jogo) com a versão publicada no banco.
// Uso: node ferramentas/baixar-dados.mjs [endereço ou arquivo .json]   (sem nada: https://maguinho.vercel.app/api/dados)
// Só faz falta de vez em quando: o jogo já baixa a versão nova sozinho. Serve para quem instala e abre sem internet.
import fs from 'node:fs';
const de = process.argv[2] || 'https://maguinho.vercel.app/api/dados', arq = new URL('../dados/pacote.js', import.meta.url);
const p = /^https?:/.test(de) ? await (await fetch(de)).json() : JSON.parse(fs.readFileSync(de, 'utf8'));
if (!p.versao || !p.tabelas) throw new Error('Isso não é um pacote de dados: ' + JSON.stringify(p).slice(0, 200));
await import(arq);
if (p.versao < globalThis.DADOS_PACOTE.versao) throw new Error(`O pacote ${p.versao} é mais antigo que o do jogo (${globalThis.DADOS_PACOTE.versao})`);
const linhas = Object.entries(p.tabelas).map(([t, l]) => JSON.stringify(t) + ':[\n' + l.map(x => JSON.stringify(x)).join(',\n') + ']').join(',\n');
fs.writeFileSync(arq, `// Pacote de dados que vem com o jogo (versão ${p.versao}). Gerado a partir do banco: não edite à mão. Veja banco/LEIAME.md.\nglobalThis.DADOS_PACOTE={"formato":${p.formato},"versao":${p.versao},"save":${p.save},"tabelas":{\n${linhas}}};\n`);
console.log(`dados/pacote.js na versão ${p.versao}. Suba o CACHE do sw.js.`);
