// Furtividade (v61): abaixar, suspeita por visão e barulho, capim alto, noite e tocha, golpe de surpresa, pedra, furto e controles.
// FOTO=/tmp/x grava imagens.
const {servir,abrir,jogar,confere,resultado,chromium,devices}=require('./lib.cjs');
(async()=>{const sv=await servir(),br=await chromium.launch();
try{
 const {pg,erros}=await abrir(br,sv.url);
 await jogar(pg,{lvl:14,story:4,clk:720,sk:{base:4},ach:{cls1:1,hist2:1}},'normal');
 await pg.evaluate(()=>{__g.pause(1);window.passa=(s,f)=>{for(let i=0;i<s*60;i++){if(f)f();update(1/60)}};
  // um inimigo parado a d pixels, olhando para o ângulo a (0: para a direita)
  window.Z0=ZONES.find(z=>z.id==='cemiterio');window.limpa=(cls='mago')=>{S.cls=cls;S.bas=CLS[cls].el;recompute();en=[];ep=[];pr=[];gems=[];loot=[];cd={};clsZera();clsZera();S.clk=720;S.tOn=0;p.dead=0;p.dg=null;p.room=null;for(const k in keys)keys[k]=0;let ok=0;for(let i=0;i<400&&!ok;i++){const x=Z0.x+(i*37)%160-80,y=Z0.y+(i*53)%120-60;if(!noCapim(x,y)&&!noCapim(x-60,y)){ok=1;for(let q=-130;q<=130;q+=6)if(solidAt(x+q,y)||solidAt(x+q,y+10))ok=0;if(ok){p.x=x;p.y=y}}}p.hp=st.maxHp;p.mp=st.maxMp;p.inv=0;time+=5;return ok};
  window.bicho=(dx,a,t='skel')=>{const e=spawn(Z0,t,p.x+dx,p.y);e.hp=e.max=1e6;e.ang=a;e.tx=e.x;e.ty=e.y;e.wt=1e9;e.sus=0;return e};
  // segundos até ele partir para cima (99: não partiu em s segundos)
  window.nota=(e,s=6)=>{for(let i=0;i<s*60;i++){e.tx=e.x+Math.cos(e.ang);e.ty=e.y;e.wt=1e9;p.hp=st.maxHp;update(1/60);if(e.mode==='chase')return i/60}return 99}});
 const v=await pg.evaluate(()=>{const o={ok:limpa()},T=(dx,a,f)=>{limpa();if(f)f();const e=bicho(dx,a);return nota(e,3)};
  o.frente=T(45,Math.PI);o.longe=T(100,Math.PI);o.costasPe=T(58,0);o.costasPerto=T(35,0);o.agFrente=T(35,Math.PI,abaixa);o.agFrenteLonge=T(60,Math.PI,abaixa);o.agCostas=T(24,0,abaixa);
  o.noite=T(75,Math.PI,()=>{S.clk=1380});o.tocha=T(75,Math.PI,()=>{S.clk=1380;S.tOn=1;S.toch=100});o.dia=T(75,Math.PI);
  o.capim=CAPIM.length;const q=CAPIM[0];limpa();p.x=q.x;p.y=q.y;p.agx=1;passa(.05);const a=furAlc();p.agx=0;passa(.05);o.esconde=[p.capim===false,a<.35].join();
  limpa('assassino');o.ass=furAlc();return o});
 confere(v.ok&&v.frente<.6&&v.longe===99,`de frente e de pé, ele percebe logo (${v.frente.toFixed(2)} s); longe, não`);
 confere(v.costasPe===99&&v.costasPerto<1.2,`pelas costas, só ouve de perto (${v.costasPerto.toFixed(2)} s)`);
 confere(v.agFrente>.5&&v.agFrente<3&&v.agFrenteLonge===99&&v.agCostas===99,`abaixado, demora mais de frente (${v.agFrente.toFixed(2)} s) e não é notado pelas costas`);
 confere(v.noite===99&&v.tocha<1&&v.dia<1,'a noite esconde, e a tocha entrega ('+[v.noite,v.tocha,v.dia]+')');
 confere(v.capim>=25&&v.esconde==='true,true'&&v.ass===.8,'há capim alto nos habitats ('+v.capim+' manchas), que só esconde quem está abaixado');
 const s=await pg.evaluate(()=>{const o={};
  // desconfiado: anda até o último lugar e desiste
  limpa();let e=bicho(40,Math.PI);abaixa();for(let i=0;i<600&&!(e.sus>=.4);i++){e.wt=1e9;update(1/60)}const x0=e.x;o.duvida=e.mode;const px=p.x;p.x-=70;for(let i=0;i<40;i++)update(1/60);o.anda=e.x<x0-2;o.modo=e.mode;p.x=px-400;p.agx=1;e.wt=1e9;passa(7);o.desiste=[e.mode,e.sus].join();
  // surpresa: dano em dobro, no mago e no assassino; o vizinho só acorda se o alvo sobrevive
  const bate=(cls,ag,hp)=>{limpa(cls);const e=bicho(22,0),v=bicho(75,0);if(hp)e.hp=hp;e.wt=v.wt=1e9;if(ag)abaixa();const h=e.hp;hurt(e,100,'#fff');return{d:h-e.hp,m:e.mode,v:v.mode,morto:e.dead}};
  const a=bate('mago',0),b=bate('mago',1),c=bate('assassino',1),d=bate('mago',1,50),f=bate('mago',0,50);o.mul=[(b.d/a.d).toFixed(1),(c.d/a.d).toFixed(1)].join();o.acorda=[a.v,b.m,b.v,d.morto,d.v,f.v].join();
  limpa();e=bicho(200,0);p.agx=1;tryCast('base',{x:1,y:0});o.levanta=[p.agx,p.furT>time].join();p.agx=1;p.inv=0;hit(5,'golpe',p.x+5,p.y);o.apanha=p.agx;
  limpa();const lz=ZONES.find(z=>z.type==='ogre'),g=spawn(lz,'ogre',lz.x,lz.y);p.x=lz.x+60;p.y=lz.y;p.agx=1;update(1/60);o.chefe=[g.mode,furGolpe(g,0)].join();return o});
 confere(s.duvida==='idle'&&s.anda&&s.modo==='idle'&&s.desiste==='idle,0','desconfiado, ele vai olhar e depois desiste '+JSON.stringify(s));
 confere(s.mul==='2.0,2.5'&&s.acorda==='chase,chase,chase,1,idle,chase','o golpe de surpresa bate mais, e quem cai na hora não avisa os outros ('+s.mul+' / '+s.acorda+')');
 confere(s.levanta==='0,true'&&s.apanha===0&&s.chefe==='chase,0','atacar ou apanhar levanta, e chefe não se deixa enganar');
 const f=await pg.evaluate(()=>{const o={};limpa();let e=bicho(60,0);abaixa();p.dx=1;p.dy=0;padOn=true;const x1=p.x+90;dodge();padOn=false;o.semRolar=!p.dg&&pedras.length===1;for(let i=0;i<40;i++){update(1/60)}o.chama=e.sus>=.35&&e.mode==='idle'&&Math.abs(e.sx-x1)<2;for(let i=0;i<50;i++)update(1/60);o.foi=e.mode;
  cd={};limpa();e=bicho(60,0);e.mode='chase';p.agx=1;dodge();o.rola=[!!p.dg,p.agx].join();
  // furto: pelas costas, uma vez, com o item que ele carrega
  limpa();e=bicho(24,0);p.agx=0;update(1/60);const a0=spot&&spot.a;p.agx=1;e.wt=1e9;update(1/60);const t0=Object.values(S.inv).reduce((a,b)=>a+b,0),n0=S.inq.f;o.acao=[a0||'',spot&&spot.a].join('|');interact();o.furto=[Object.values(S.inv).reduce((a,b)=>a+b,0)-t0,S.inq.f-n0,e.furto,S.lore.p_tunica].join();if(state==='cut')__g.skip();update(1/60);o.dois=!spot||!/Furtar/.test(spot.a);
  limpa();e=bicho(24,Math.PI);p.agx=1;update(1/60);o.frente=!spot||!/Furtar/.test(spot.a);
  limpa();p.agx=1;const v1=furVel();limpa('assassino');p.agx=1;o.vel=[v1,furVel()].join();S.cls='mago';recompute();
  dispatchEvent(new KeyboardEvent('keydown',{key:'g'}));const g1=p.agx;p.agx=1;enterRoom('inn');update(1/60);o.sala=p.agx;exitRoom();o.g=g1;return o});
 confere(f.semRolar&&f.chama&&f.foi==='idle'&&f.rola==='true,0','a pedra distrai; com alguém atrás, a esquiva volta a ser esquiva '+JSON.stringify([f.semRolar,f.chama,f.foi,f.rola]));
 confere(f.acao==='|Furtar esqueleto'&&f.furto==='1,1,1,1'&&f.dois&&f.frente,'furta só pelas costas, uma vez de cada, e acha o retalho '+JSON.stringify([f.acao,f.furto,f.dois,f.frente]));
 confere(f.vel==='0.55,0.78'&&f.g===0&&f.sala===0,'abaixado anda devagar, G alterna e entrar numa sala levanta '+JSON.stringify([f.vel,f.g,f.sala]));
 confere(!erros.length,'sem erros na página '+erros.join(' | '));
 // toque: o botão aparece, não cobre os outros e alterna
 const t=await abrir(br,sv.url,{ctx:{...devices['iPhone 13 landscape']}});await jogar(t.pg,{lvl:14,story:4,sk:{base:4,chamas:3,nova:3,lanca:3,raio:3},eq:['chamas','nova','lanca','raio'],ach:{cls1:1,hist2:1}},'normal');await t.pg.waitForTimeout(300);
 const m=await t.pg.evaluate(()=>{const R=[...document.querySelectorAll('.tb:not([hidden]),#mmb,#mbtn')].map(b=>[b.id||b.dataset.k,b.getBoundingClientRect()]),a=R.find(r=>r[0]==='agB')[1],toca=(A,B)=>{const d=Math.hypot(A.x+A.width/2-B.x-B.width/2,A.y+A.height/2-B.y-B.height/2);return d<A.width/2+Math.min(B.width,B.height)/2-1};return{v:a.width>28,b:R.filter(r=>r[0]!=='agB'&&toca(a,r[1])).map(r=>r[0]).join(),x:a.right<=innerWidth}});
 await t.pg.locator('#agB').dispatchEvent('pointerdown');await t.pg.waitForTimeout(150);const l=await t.pg.evaluate(()=>[p.agx,document.querySelector('#agB').textContent,document.querySelector('#dgB').textContent].join());
 if(process.env.FOTO)await t.pg.screenshot({path:process.env.FOTO+'-toque.png'});
 confere(m.v&&!m.b&&m.x&&l==='1,De pé,Pedra','no celular, o botão Abaixar cabe e troca a Esquiva por Pedra '+JSON.stringify([m,l]));confere(!t.erros.length,'sem erros no toque '+t.erros.join(' | '));
}finally{await br.close();sv.fechar()}
process.exit(resultado()?1:0)})().catch(e=>{console.error(e);process.exit(1)});
