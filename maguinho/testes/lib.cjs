// Ajudantes dos testes do Maguinho: servidor estático da pasta do jogo, navegador e um save de teste.
// Precisa do Playwright com Chromium (veja o LEIAME.md). Nada aqui entra no deploy (.vercelignore).
const http=require('http'),fs=require('fs'),path=require('path');
const RAIZ=path.join(__dirname,'..');
const TIPOS={'.js':'text/javascript','.html':'text/html','.png':'image/png','.woff2':'font/woff2','.webmanifest':'application/manifest+json','.json':'application/json'};
// com {saves:1}, GET /api/saves responde quem pediu e o número do pedido, para o teste do cache
function servir({saves}={}){const api=[];return new Promise(ok=>{const sv=http.createServer((q,r)=>{if(saves&&q.url==='/api/saves'){api.push(q.url);r.writeHead(200,{'content-type':'text/plain','cache-control':'no-store'});r.end(q.headers.authorization+' '+api.length);return}let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(RAIZ,u);
 if(!f.startsWith(RAIZ)){r.writeHead(403);r.end();return}fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':TIPOS[path.extname(f)]||'application/octet-stream'});r.end(d)})});
 sv.listen(0,'127.0.0.1',()=>ok({url:'http://127.0.0.1:'+sv.address().port,api,fechar:()=>sv.close()}))})}
let pw;try{pw=require('playwright')}catch(e){console.error('Playwright não encontrado. Rode: npm i -g playwright && npx playwright install chromium');process.exit(2)}
// abre o jogo com ?debug e junta os erros da página (a API de contas não existe no servidor local: 404 em /api é esperado)
async function abrir(br,base,{query='',ctx={}}={}){const c=await br.newContext({viewport:{width:960,height:540},...ctx});const pg=await c.newPage();const erros=[];
 pg.on('pageerror',e=>erros.push('erro: '+e.message));
 pg.on('response',r=>{if(r.status()>=400&&!r.url().includes('/api/'))erros.push('HTTP '+r.status()+' '+r.url())});
 await pg.goto(base+'/?debug'+query);await pg.waitForFunction(()=>window.__g);await pg.evaluate(()=>{localStorage.setItem('maguinho-offline','1');lugMin=0});
 return {pg,erros,ctx:c}}
// começa a partida no espaço 0 com o save dado (por cima de um save novo) e pula a cena de abertura
async function jogar(pg,save={},dif){await pg.evaluate(({save,dif})=>{const g=__g;if(save)localStorage.setItem('maguinho-slot-0',JSON.stringify({...g.newSave(),...save}));else localStorage.removeItem('maguinho-slot-0');g.startSlot(0,dif);g.skip();if(g.state==='cut')g.setState('play')},{save,dif})}
let falhas=0;
function confere(ok,txt){console.log((ok?'  ok   ':'  FALHA ')+txt);if(!ok)falhas++}
const resultado=()=>falhas;
module.exports={servir,abrir,jogar,confere,resultado,chromium:pw.chromium,devices:pw.devices};
