// Organização e desempenho (E7): o jogo dividido em arquivos carrega inteiro, entra no cache offline e no APK,
// e as partículas respeitam o limite (menor com efeitos reduzidos).
const fs=require('fs'),path=require('path');
const {servir,abrir,jogar,confere,resultado,chromium}=require('./lib.cjs');
const RAIZ=path.join(__dirname,'..'),ler=f=>fs.readFileSync(path.join(RAIZ,f),'utf8');
(async()=>{
 const html=ler('index.html'),sw=ler('sw.js'),apk=ler('apk/copiar-jogo.mjs');
 const scripts=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
 confere(scripts.length>=6&&scripts[scripts.length-1]==='game.js',`index.html carrega ${scripts.length} arquivos, com o game.js por último`);
 confere(scripts.every(s=>sw.includes(`'./${s}'`)),'todos os arquivos do jogo estão no cache offline (CORE do sw.js)');
 confere(scripts.every(s=>fs.existsSync(path.join(RAIZ,s))),'todos os arquivos existem');
 confere(scripts.filter(s=>s.startsWith('js/')).length&&apk.includes("'js'"),'o APK copia a pasta js/');
 confere(/endsWith\('\/editor\.html'\)\) return/.test(sw)&&!sw.includes("'./editor.html'")&&!apk.includes('editor'),'a tela de edição dos dados não fica no cache nem vai no APK');
 const sv=await servir({saves:1}),br=await chromium.launch();
 try{const {pg,erros,ctx}=await abrir(br,sv.url);
  await jogar(pg,{lvl:10,story:3},'normal');await pg.waitForTimeout(300);
  const r=await pg.evaluate(()=>{const g=__g;g.pause(1);const o={};
   g.OPC.fx=1;for(let i=0;i<400;i++)g.burst(g.p.x,g.p.y,'#fff',20,60,2);g.update(1/60);o.cheio=g.parts.length;
   g.OPC.fx=0;for(let i=0;i<400;i++)g.burst(g.p.x,g.p.y,'#fff',20,60,2);g.update(1/60);o.leve=g.parts.length;
   o.pm=g.PMAX;o.pl=g.PMAX_LEVE;g.OPC.fx=1;g.pause(0);return o});
  confere(r.cheio>r.pl&&r.cheio<=r.pm,`partículas com efeitos completos ficam no limite (${r.cheio})`);
  confere(r.leve<=r.pl,`partículas com efeitos reduzidos ficam no limite menor (${r.leve})`);
  confere(!erros.length,'sem erros na página'+(erros.length?': '+erros[0]:''));
  await ctx.close();
  // rede em que os desenhos chegam antes do resto do código
  const at=await abrir(br,sv.url);await at.pg.route('**/js/combate.js',async r=>{await new Promise(k=>setTimeout(k,900));await r.continue()});await at.pg.reload();await at.pg.waitForFunction(()=>window.__g);await at.pg.waitForTimeout(300);
  confere(!at.erros.length&&await at.pg.evaluate(()=>!!SA.slime),'desenhos que chegam antes do código não dão erro'+(at.erros.length?': '+at.erros[0]:''));await at.ctx.close();
  // abertura offline (o jogo só registra o service worker em https; aqui o teste registra): com ele instalado, o jogo abre sem rede
  const o=await abrir(br,sv.url);
  const pronto=await o.pg.evaluate(async()=>{if(!navigator.serviceWorker)return 0;await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready;for(let i=0;i<50&&!navigator.serviceWorker.controller;i++)await new Promise(r=>setTimeout(r,100));return navigator.serviceWorker.controller?1:0});
  if(!pronto){await o.pg.reload();await o.pg.waitForFunction(()=>window.__g)}
  // a API nunca pode sair do cache: cada pedido tem de chegar ao servidor, mesmo com o service worker no comando
  const n0=sv.api.length,resp=await o.pg.evaluate(async()=>{const r=[];for(const t of ['a','a','b'])r.push(await(await fetch('/api/saves',{headers:{Authorization:'Bearer '+t}})).text());return r});
  confere(sv.api.length-n0===3&&resp.join()==='Bearer a 1,Bearer a 2,Bearer b 3','respostas da API não ficam no cache nem passam de uma conta para outra ('+resp.join(', ')+')');
  await o.ctx.setOffline(true);let abriu=false;
  try{await o.pg.reload();await o.pg.waitForFunction(()=>window.__g&&window.__g.state==='title',null,{timeout:8000});abriu=true}catch(e){}
  confere(abriu,'abre sem internet depois da primeira visita (todos os arquivos vêm do cache)');
  await o.ctx.close();
 }finally{await br.close();sv.fechar()}
 process.exit(resultado()?1:0)})();
