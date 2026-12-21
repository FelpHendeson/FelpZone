// Abre o jogo no PC, no celular (toque) e com controle simulado: sem erros, partida começa, menus e mapa abrem.
const {servir,abrir,jogar,confere,resultado,chromium,devices}=require('./lib.cjs');
(async()=>{const sv=await servir(),br=await chromium.launch();
try{
 console.log('PC (teclado e mouse)');
 {const {pg,erros}=await abrir(br,sv.url);await pg.waitForTimeout(600);
  confere(await pg.evaluate(()=>__g.state==='title'),'abre na tela de título');
  await jogar(pg,null,'normal');await pg.waitForTimeout(1500);
  const r=await pg.evaluate(()=>({st:__g.state,hp:__g.p.hp,x:__g.p.x}));confere(r.st==='play'&&r.hp>0,'partida nova começa e o mago está vivo');
  await pg.keyboard.down('d');await pg.waitForTimeout(500);await pg.keyboard.up('d');
  confere(await pg.evaluate(x=>__g.p.x>x+10,r.x),'D anda para a direita');
  for(const t of ['status','quest','tree','ward','diary','ach','game']){await pg.keyboard.press('Tab');await pg.waitForTimeout(150);await pg.click(`[data-tab="${t}"]`);await pg.waitForTimeout(150);confere(await pg.evaluate(()=>__g.state==='menu'),'menu abre na aba '+t);await pg.keyboard.press('Escape');await pg.waitForTimeout(150)}
  await pg.keyboard.press('m');await pg.waitForTimeout(300);confere(await pg.evaluate(()=>__g.state==='map'),'mapa abre (M)');await pg.keyboard.press('Escape');await pg.waitForTimeout(200);
  confere(await pg.evaluate(()=>__g.state==='play'),'volta ao jogo');
  // habilidade em recarga avisa
  const aviso=await pg.evaluate(()=>{const g=__g;g.S.sk.nova=1;g.S.eq[0]='nova';g.recompute();g.p.mp=999;g.tryCast('nova');g.tryCast('nova');return !!document.querySelector('#s_0.no')});
  confere(aviso,'habilidade em recarga faz o botão tremer');
  confere(erros.length===0,'sem erros na página'+(erros.length?': '+erros.slice(0,3).join(' | '):''))}
 console.log('Celular (toque, deitado)');
 {const {pg,erros}=await abrir(br,sv.url,{query:'&toque',ctx:{...devices['iPhone 13 landscape'],deviceScaleFactor:1}});
  await jogar(pg,null,'normal');await pg.waitForTimeout(1200);
  confere(await pg.evaluate(()=>document.body.classList.contains('tm')),'modo toque liga');
  const vis=await pg.evaluate(()=>[...document.querySelectorAll('.tb.atk,#jzone')].every(e=>e.getBoundingClientRect().width>20));confere(vis,'botão Ataque e área do analógico na tela');
  const b=await pg.locator('.tb.atk').boundingBox();await pg.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);await pg.waitForTimeout(200);
  confere(erros.length===0,'sem erros na página'+(erros.length?': '+erros.slice(0,3).join(' | '):''))}
 console.log('Controle simulado (Gamepad API)');
 {const {pg,erros}=await abrir(br,sv.url);
  await pg.evaluate(()=>{const b=()=>Array.from({length:17},()=>({pressed:false,value:0}));const g={id:'Xbox Controller (STANDARD GAMEPAD)',index:0,connected:true,mapping:'standard',timestamp:1,axes:[0,0,0,0],buttons:b()};window.__pad=g;navigator.getGamepads=()=>[g]});
  await jogar(pg,null,'normal');await pg.waitForTimeout(400);
  const x0=await pg.evaluate(()=>__g.p.x);
  await pg.evaluate(()=>{__pad.buttons[0].pressed=true;__pad.buttons[0].value=1;__pad.timestamp++});await pg.waitForTimeout(100);await pg.evaluate(()=>{__pad.buttons[0].pressed=false;__pad.buttons[0].value=0});
  await pg.evaluate(()=>{__pad.axes[0]=1;__pad.timestamp++});await pg.waitForTimeout(500);await pg.evaluate(()=>{__pad.axes[0]=0});
  confere(await pg.evaluate(()=>document.body.classList.contains('gp')),'controle é reconhecido');
  confere(await pg.evaluate(x=>__g.p.x>x+10,x0),'analógico esquerdo anda');
  confere(erros.length===0,'sem erros na página'+(erros.length?': '+erros.slice(0,3).join(' | '):''))}
}finally{await br.close();sv.fechar()}
process.exit(resultado()?1:0)})();
