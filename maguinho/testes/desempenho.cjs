// Desempenho no "celular": tela 844×390, modo toque e CPU 6× mais lenta. Mede quadros por segundo em 3 lugares.
const {servir,abrir,jogar,confere,resultado,chromium}=require('./lib.cjs');
const MIN=40; // abaixo disso o jogo começa a parecer travado no celular
(async()=>{const sv=await servir(),br=await chromium.launch();
try{const {pg,erros}=await abrir(br,sv.url,{query:'&toque',ctx:{viewport:{width:844,height:390},hasTouch:true}});
 await jogar(pg,{lvl:16,sk:{base:3,pulo:1,raio:3,esfera:3,trovao:3},eq:['raio','esfera','trovao','pulo'],story:4,bosses:{ogre:1,lich:0},clk:1300},'normal');
 const c=await pg.context().newCDPSession(pg);await c.send('Emulation.setCPUThrottlingRate',{rate:6});
 const LUG=[['vila de Massayo',()=>{__g.p.x=720;__g.p.y=500}],['pântano cheio (70+ monstros)',()=>{const z=__g.Z[0];__g.p.x=z.x;__g.p.y=z.y;for(let i=0;i<30;i++)__g.spawn(z,'slime')}],['cemitério à noite',()=>{const z=__g.Z[2];__g.p.x=z.x;__g.p.y=z.y}]];
 for(const [nome,fn] of LUG){await pg.evaluate(fn);await pg.waitForTimeout(1500);
  // 3 janelas de 3 s e fica a do meio: a máquina dos testes também roda outras coisas e um pico isolado não é do jogo
  const js=[];for(let k=0;k<3;k++)js.push(await pg.evaluate(async()=>{let n=0,pior=0,l=performance.now();const t0=l;await new Promise(ok=>{function f(){const t=performance.now();pior=Math.max(pior,t-l);l=t;n++;if(t-t0<3000)requestAnimationFrame(f);else ok()}requestAnimationFrame(f)});return{fps:n/3,pior:Math.round(pior),en:__g.en.length}}));
  const r=js.sort((a,b)=>a.fps-b.fps)[1];
  confere(r.fps>=MIN,`${nome}: ${r.fps.toFixed(1)} fps, pior quadro ${r.pior} ms, ${r.en} monstros`)}
 confere(!erros.length,'sem erros na página')
}finally{await br.close();sv.fechar()}
process.exit(resultado()?1:0)})();
