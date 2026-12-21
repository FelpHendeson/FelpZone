// Esquiva universal: distância, invulnerabilidade, esquiva perfeita, recarga, colisão, e os 3 jeitos de usar (teclado, toque, controle).
const {servir,abrir,jogar,confere,resultado,chromium,devices}=require('./lib.cjs');
const SAVE={lvl:8,sk:{base:2,pulo:2,nova:2},eq:['nova','pulo',null,null],story:2,inv:{tocha:2},clk:600};
(async()=>{const sv=await servir(),br=await chromium.launch();
try{
 console.log('Teclado');
 {const {pg,erros}=await abrir(br,sv.url);await jogar(pg,SAVE,'normal');await pg.waitForTimeout(300);
  const r=await pg.evaluate(()=>{const g=__g,p=g.p,o={};g.pause(true);const run=n=>{for(let i=0;i<n;i++)g.update(1/60)};
   p.x=300;p.y=480;g.en.length=0;
   g.keys.d=1;g.keys.shift=0;run(2);const x0=p.x;dispatchEvent(new KeyboardEvent('keydown',{key:'Shift'}));g.keys.d=0;run(14);o.dist=p.x-x0;
   // logo depois: recarga
   const x1=p.x;dispatchEvent(new KeyboardEvent('keydown',{key:'Shift'}));run(14);o.recarga=Math.abs(p.x-x1)<1;
   run(60);
   // invulnerável no meio do rolamento e esquiva perfeita devolve mana
   p.mp=10;const hp=p.hp;g.keys.a=1;dispatchEvent(new KeyboardEvent('keydown',{key:'Shift'}));run(3);g.hit(50,'teste');o.semDano=p.hp===hp;o.mana=p.mp>10;g.keys.a=0;run(60);
   // depois do rolamento leva dano normal
   const hp2=p.hp;g.hit(20,'teste');o.danoDepois=p.hp<hp2;
   // não atravessa o rio (só o Pulo atravessa)
   p.x=960;p.y=300;p.inv=0;const rx=g.solidAt;let x=p.x;while(!g.solidAt(x+1,p.y)&&x<1100)x++;p.x=x-6;g.keys.d=1;run(70);dispatchEvent(new KeyboardEvent('keydown',{key:'Shift'}));run(16);o.rio=!g.solidAt(p.x,p.y)&&p.x<x+2;g.keys.d=0;
   run(70);const xp=p.x;g.cd.pulo=0;g.tryCast('pulo',{x:1,y:0});o.pulo=p.x>xp+40&&!g.solidAt(p.x,p.y);
   g.pause(false);return o});
  confere(r.dist>30&&r.dist<50,`Shift rola cerca de 40 px na direção do movimento (${r.dist.toFixed(1)} px)`);
  confere(r.recarga,'Shift em seguida não rola de novo (recarga)');
  confere(r.semDano,'invulnerável durante o rolamento');
  confere(r.mana,'esquiva perfeita devolve mana');
  confere(r.danoDepois,'depois do rolamento volta a levar dano');
  confere(r.rio,'esquiva não atravessa o rio');
  confere(r.pulo,'Pulo arcano continua atravessando o rio');
  confere(!erros.length,'sem erros na página'+(erros.length?': '+erros.slice(0,3).join(' | '):''))}
 console.log('Toque');
 {const {pg,erros}=await abrir(br,sv.url,{query:'&toque',ctx:{...devices['iPhone 13 landscape'],deviceScaleFactor:1}});await jogar(pg,SAVE,'normal');await pg.waitForTimeout(500);
  const b=await pg.locator('.tb.dg').boundingBox();confere(!!b&&b.width>20,'botão Esquiva aparece');
  const sk=await pg.evaluate(()=>[...document.querySelectorAll('.tb')].filter(e=>!e.hidden).map(e=>e.getBoundingClientRect()));
  const sobre=sk.some((a,i)=>sk.some((c,j)=>i<j&&a.left<c.right-4&&c.left<a.right-4&&a.top<c.bottom-4&&c.top<a.bottom-4));confere(!sobre,'botões de toque não se sobrepõem');
  const x0=await pg.evaluate(()=>{__g.en.length=0;return __g.p.x});await pg.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);await pg.waitForTimeout(400);
  confere(await pg.evaluate(x=>Math.hypot(__g.p.x-x,0)>15||__g.cd.dodge>0,x0),'tocar em Esquiva rola');
  await pg.screenshot({path:require('path').join(require('os').tmpdir(),'maguinho-esquiva-toque.png')});
  confere(!erros.length,'sem erros na página'+(erros.length?': '+erros.slice(0,3).join(' | '):''))}
 console.log('Controle');
 {const {pg,erros}=await abrir(br,sv.url);
  await pg.evaluate(()=>{const b=()=>Array.from({length:17},()=>({pressed:false,value:0}));const g={id:'Xbox Controller (STANDARD GAMEPAD)',index:0,connected:true,mapping:'standard',timestamp:1,axes:[0,0,0,0],buttons:b()};window.__pad=g;navigator.getGamepads=()=>[g]});
  await jogar(pg,{...SAVE,eq:['nova',null,'pulo',null]},'normal');await pg.waitForTimeout(300);
  const aperta=async(i,ms=80)=>{await pg.evaluate(i=>{__pad.buttons[i].pressed=true;__pad.buttons[i].value=1;__pad.timestamp++},i);await pg.waitForTimeout(ms);await pg.evaluate(i=>{__pad.buttons[i].pressed=false;__pad.buttons[i].value=0;__pad.timestamp++},i);await pg.waitForTimeout(120)};
  await pg.evaluate(()=>{__g.en.length=0});await aperta(0);
  await aperta(1);confere(await pg.evaluate(()=>__g.cd.dodge>0),'B esquiva');
  await pg.waitForTimeout(1100);await aperta(4);confere(await pg.evaluate(()=>__g.cd.pulo>0),'LB usa a habilidade 3');
  const t0=await pg.evaluate(()=>__g.S.tOn);await aperta(8,700);confere(await pg.evaluate(t=>__g.S.tOn!==t&&__g.state==='play',t0),'segurar Select acende a tocha sem abrir o mapa');
  await aperta(8,80);confere(await pg.evaluate(()=>__g.state==='map'),'tocar Select abre o mapa');
  confere(await pg.evaluate(()=>document.querySelector('#s_2 b').textContent==='LB'),'barra de habilidades mostra os botões do controle');
  confere(!erros.length,'sem erros na página'+(erros.length?': '+erros.slice(0,3).join(' | '):''))}
}finally{await br.close();sv.fechar()}
process.exit(resultado()?1:0)})();
