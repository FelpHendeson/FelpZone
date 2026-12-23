// Vila e mata como dois cenários (v59): portões com carregamento, quem fica ativo em cada lado, câmera e nada perdido. FOTO=/tmp/x grava imagens.
const {servir,abrir,jogar,confere,resultado,chromium,devices}=require('./lib.cjs');
const FOTO=process.env.FOTO,foto=(pg,n)=>FOTO?pg.screenshot({path:`${FOTO}-${n}.png`}):null;
const HEROI={lvl:22,story:6,hero:1,ach:{aurv:1,hist2:1},lore:{p_grim:1},sk:{base:8,chamas:10},clk:1440*3+700};
const AJUDA=`window.anda=async(x,y,t=9000)=>{const t0=performance.now();while(dist(p.x,p.y,x,y)>5&&performance.now()-t0<t){if(state==='play'){const l=dist(p.x,p.y,x,y);joy.x=(x-p.x)/l;joy.y=(y-p.y)/l}await new Promise(q=>setTimeout(q,12))}joy.x=joy.y=0};window.espera=async f=>{for(let i=0;i<300&&!f();i++)await new Promise(q=>setTimeout(q,15));return !!f()}`;
(async()=>{const sv=await servir(),br=await chromium.launch();
try{
 const {pg,erros}=await abrir(br,sv.url);await jogar(pg,HEROI,'normal');await pg.evaluate(AJUDA);await pg.waitForTimeout(200);
 const a=await pg.evaluate(()=>({l:lugar,en:en.length,g:enMata.length,v:vils.length}));
 confere(a.l==='vila'&&a.en===0&&a.g>20&&a.v>5,'na vila só existem os moradores; os monstros ficam guardados '+JSON.stringify(a));
 // os quatro portões, ida e volta, andando
 for(const [n,dx,dy,fx,fy] of [['norte',720,300,720,225],['sul',720,690,720,760],['oeste',440,480,375,480],['leste',930,480,1000,480]]){
  const r=await pg.evaluate(async([dx,dy,fx,fy])=>{const o={};p.x=dx;p.y=dy;p.inv=1e9;await new Promise(q=>setTimeout(q,60));let viu=0;const iv=setInterval(()=>{if(document.getElementById('carga').classList.contains('on'))viu++},1);lugMin=120;await anda(fx,fy);o.fora=lugar==='mata'&&!inTown(p.x,p.y)&&en.length>20&&!enMata;o.livre=!solidAt(p.x,p.y);await anda(dx,dy);o.dentro=lugar==='vila'&&inTown(p.x,p.y)&&en.length===0;clearInterval(iv);o.tela=viu>1;await espera(()=>state==='play');o.st=state;lugMin=0;return o},[dx,dy,fx,fy]);
  confere(r.fora&&r.dentro&&r.livre&&r.tela&&r.st==='play',`portão ${n}: sai e volta com tela de carregamento ${JSON.stringify(r)}`)}
 // o mesmo monstro continua lá, sem perder a vida que tinha perdido; o morto volta no tempo dele; chão e invocações seguem o mago
 const b=await pg.evaluate(async()=>{const o={};p.x=720;p.y=225;p.inv=1e9;await espera(()=>lugar==='mata'&&state==='play');const e=en.find(e=>e.type==='ogre');e.hp=e.max-7;e.mode='chase';loot.push({id:'runa',x:p.x+4,y:p.y+90-90,t:0,b:0});const r0=S.inv.runa||0;
  const q=ZONES[0],vivos=()=>[...(enMata||en)].filter(e=>e.z===q&&!e.dead).length;for(const m of en)if(m.z===q)m.dead=1;q.t=20;
  await anda(720,320);o.vila=lugar==='vila';o.runa=(S.inv.runa||0)>r0;const v=vivos();S.time+=300;o.guardado=enMata.includes(e)&&e.mode!=='chase';await anda(720,225);o.vida=en.includes(e)&&e.hp<=e.max;await new Promise(q=>setTimeout(q,700));o.volta=vivos()>v;return o});
 confere(b.vila&&b.runa&&b.guardado&&b.vida&&b.volta,'monstros guardados voltam iguais, os mortos renascem com o tempo, e o que estava no chão vem junto '+JSON.stringify(b));
 // câmera, sombra, visitas e moradores de cada lado
 const c=await pg.evaluate(async()=>{const o={};for(const [x,y] of [[440,290],[930,690],[440,690],[930,290]]){p.x=x;p.y=y;await new Promise(q=>setTimeout(q,70));o[x+'_'+y]=lugar==='vila'&&cam.x>=TOWN.x-LUGM.x-1&&cam.x+W<=TOWN.x+TOWN.w+LUGM.x+1&&cam.y>=TOWN.y-LUGM.y-1&&cam.y+H<=TOWN.y+TOWN.h+LUGM.y+1}return o});
 confere(Object.values(c).every(Boolean),'a câmera não passa da paliçada '+JSON.stringify(c));
 // interiores, torre, desmaio e escolha de lugar na hora
 const d=await pg.evaluate(async()=>{const o={},T=ms=>new Promise(q=>setTimeout(q,ms));cargaMin=0;p.x=720;p.y=520;await T(60);enterRoom('guild');await T(80);o.guilda=lugar==='vila'&&!en.length;exitRoom();await T(80);o.saiu=lugar==='vila'&&!en.length;
  enterRoom('torre');await T(80);o.torre=lugar==='mata'&&en.length>20;await cenaVai('salao');o.andar=!!cena;cenaSai();await T(80);o.volta=lugar==='mata'&&en.length>20;exitRoom();await T(80);o.fora=lugar==='mata'&&!p.room;
  p.inv=0;p.hp=1;hit(9999,'teste');o.morreu=await espera(()=>p.dead>0);await espera(()=>!p.dead);await T(80);o.acorda=lugar==='vila'&&!en.length&&enMata.length>20;return o});
 confere(Object.values(d).every(Boolean),'guilda, torre, andar e desmaio deixam o mago no lugar certo '+JSON.stringify(d));
 // pedir o título no meio do carregamento é ignorado: a troca termina e o jogo não fica preso
 const e=await pg.evaluate(async()=>{lugMin=300;p.x=720;p.y=285;await new Promise(q=>setTimeout(q,60));joy.y=-1;await espera(()=>state==='carga');joy.y=0;toTitle();await new Promise(q=>setTimeout(q,700));lugMin=0;return{s:state,l:lugar,on:document.getElementById('carga').classList.contains('on')}}).catch(e=>({e:e.message}));
 confere(e.s==='play'&&e.l==='mata'&&!e.on,'pedir o título durante o carregamento não prende o jogo '+JSON.stringify(e));
 confere(!erros.length,'sem erros na página '+erros.join(' | '));
 for(const [n,ctx] of [['Pixel',devices['Pixel 7 landscape']],['iPhone',devices['iPhone SE landscape']]]){const {pg,erros}=await abrir(br,sv.url,{ctx});await jogar(pg,HEROI,'normal');await pg.evaluate(AJUDA);await pg.waitForTimeout(1500);
  await pg.evaluate(()=>{bq.length=0;document.getElementById('banner').classList.remove('on');p.x=720;p.y=305;p.inv=1e9});await pg.waitForTimeout(500);await foto(pg,n+'-dentro');
  await pg.evaluate(()=>{lugMin=900;joy.y=-1});const viu=await pg.waitForFunction(()=>state==='carga',null,{timeout:8000}).then(()=>1,()=>0);await pg.waitForTimeout(200);await foto(pg,n+'-carga');
  const ok=await pg.waitForFunction(()=>state==='play'&&lugar==='mata',null,{timeout:8000}).then(()=>1,()=>0);await pg.waitForTimeout(500);await foto(pg,n+'-fora');
  confere(viu&&ok&&!erros.length,n+': portão funciona no toque '+erros.join(' | '))}
}finally{await br.close();sv.fechar()}
process.exit(resultado()?1:0)})();
