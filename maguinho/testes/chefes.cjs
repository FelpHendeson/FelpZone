// Robô de chefes: joga Ogro e Ladislau com 4 construções nas 4 dificuldades, sem desenhar a tela (quadros de 1/60 s na mão).
// Ele mira no chefe, segura o ataque, usa as habilidades, rola (esquiva) ou foge com o Pulo arcano quando vê um golpe
// anunciado chegando e bebe poção abaixo de 40%.
// É um jogador simples: serve para comparar construções e dificuldades e para pegar regressões, não para dizer se a luta é divertida.
// Uso: node testes/chefes.cjs [ogro|ladislau] [vezes]
const {servir,abrir,jogar,confere,resultado,chromium}=require('./lib.cjs');
const BUILDS={
 fogo:{sk:{base:3,pulo:1,chamas:3,meteoro:3,aura:3},eq:['chamas','meteoro','aura','pulo']},
 gelo:{sk:{base:3,pulo:1,nova:3,lanca:3,granizo:3},eq:['nova','lanca','granizo','pulo']},
 raio:{sk:{base:3,pulo:1,raio:3,esfera:3,trovao:3},eq:['raio','esfera','trovao','pulo']},
 orbe:{sk:{base:9,pulo:3,misseis:1},eq:['misseis','pulo',null,null]}};
const LUTAS={ogro:{tipo:'ogre',lvl:12,story:3,bosses:{ogre:0,lich:0},staff:'cristal'},ladislau:{tipo:'lich',lvl:16,story:4,bosses:{ogre:1,lich:0},staff:'runico'}};
const DIFS=['facil','normal','dificil','pesadelo'],FACEIS=['facil','normal'];
const [so,vezesA]=process.argv.slice(2);const VEZES=+vezesA||1;
async function luta(br,url,nome,dif,bn){const L=LUTAS[nome],B=BUILDS[bn],{pg,erros,ctx}=await abrir(br,url);
 const save={lvl:L.lvl,attr:{pow:Math.round(L.lvl*.9),vit:Math.round(L.lvl*.7),wis:Math.round(L.lvl*.4),agi:0},attrPts:0,skillPts:0,sk:B.sk,eq:B.eq,story:L.story,bosses:L.bosses,staff:L.staff,own:['aprendiz','cristal','runico'],inv:{pv1:6,pm1:6},clk:600,dif};
 await jogar(pg,save,dif);
 const r=await pg.evaluate(({tipo,B,ESQ})=>{const g=__g;g.pause(true);const z=g.Z.find(z=>z.type===tipo);let e=g.en.find(e=>e.type===tipo);if(!e)e=g.spawn(z,tipo,z.x,z.y);
  const p=g.p,log={};g.setHitLog(log);p.x=e.x;p.y=Math.min(e.y+100,1180);g.recompute();p.hp=g.st.maxHp;p.mp=g.st.maxMp;
  const zd=(x,y)=>Math.hypot((x-z.x)/z.rx,(y-z.y)/z.ry);
  const dt=1/60;let t=0,pots=0,dg=0,saiu=0,volta=0,cura=0,hp0=e.hp,ang=Math.PI/2;
  for(let i=0;i<60*600&&!e.dead&&!p.dead;i++){t+=dt;
   const alvo=g.en.find(m=>m.type==='pylon'&&!m.dead)||e;/* com escudo, quebra os cristais primeiro (como pede o aviso) */
   g.mouse.x=alvo.x-g.cam.x;g.mouse.y=alvo.y-alvo.h/2-g.cam.y;g.mouse.down=true;
   const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||1;ang=Math.atan2(dy,dx)+.9;
   let gx=e.x+Math.cos(ang)*110,gy=e.y+Math.sin(ang)*90;{const kx=(gx-z.x)/z.rx,ky=(gy-z.y)/z.ry,k=Math.hypot(kx,ky);if(k>.8){gx=z.x+kx/k*.8*z.rx;gy=z.y+ky/k*.8*z.ry}}gy=Math.min(gy,1180);
   let tx=gx-p.x,ty=gy-p.y;const perto=g.en.find(m=>!m.dead&&m.mode==='chase'&&Math.hypot(p.x-m.x,p.y-m.y)<(m.boss?48:22));if(perto){tx=p.x-perto.x;ty=p.y-perto.y;const k=Math.hypot(tx,ty)||1;tx/=k;ty/=k;if(zd(p.x,p.y)>.8){const cx=z.x-p.x,cy=z.y-p.y,c=Math.hypot(cx,cy)||1;tx+=cx/c*1.2;ty+=cy/c*1.2}}const l=Math.hypot(tx,ty)||1;g.joy.x=tx/l;g.joy.y=ty/l;
   const perigo=g.ebombs.some(b=>b.t<.4&&Math.hypot(p.x-b.x,(p.y-b.y)/.7)<b.r+4)||g.waves.some(w=>Math.abs(Math.hypot(p.x-w.x,(p.y-w.y)/.7)-w.r)<14)||(e.chg&&e.chg.tel<.2&&d<60)||g.ep.some(q=>Math.hypot(q.x-p.x,q.y-p.y+7)<14);
   const A=e.atk,golpe=A&&A.ph==='w'&&A.t>A.w-.25&&(A.S.lunge?d<A.S.lunge*A.S.lt+30:Math.hypot(p.x-A.x,(p.y-A.y)/.75)<A.S.r+8);
   const minion=g.en.some(m=>m!==e&&!m.dead&&m.atk&&m.atk.ph==='w'&&m.atk.t>m.atk.w-.2&&Math.hypot(p.x-m.x,p.y-m.y)<50);
   if(ESQ&&(perigo||golpe||minion)&&!(g.cd.dodge>0)&&!p.dg){g.joy.x=-dy/d;g.joy.y=dx/d;dispatchEvent(new KeyboardEvent('keydown',{key:'Shift'}));dg++}
   else if((perigo||golpe)&&B.eq.includes('pulo')&&!(g.cd.pulo>0))g.tryCast('pulo',{x:-dy/d,y:dx/d});
   for(const id of B.eq)if(id&&id!=='pulo'&&!(g.cd[id]>0))g.tryCast(id);
   if(p.hp<g.st.maxHp*.4&&!(p.potCd>0)&&g.S.inv.pv1>0){g.usePot('v');pots++}
   if(p.mp<20&&!(p.potCd>0)&&g.S.inv.pm1>0){g.usePot('m');pots++}
   g.update(dt);
   if(!p.dead&&e.mode==='ret'){if(zd(p.x,p.y)<1.8&&!saiu)volta++}else saiu=0;if(zd(p.x,p.y)>1.9)saiu=1;
   if(e.mode==='chase'&&e.hp>hp0+1)cura++;hp0=e.hp;
  }
  const tot=Object.values(log).reduce((a,b)=>a+b,0)||1;
  return{venceu:!!e.dead,t:Math.round(t),resta:Math.max(0,Math.round(e.hp/e.max*100)),pots,dg,contato:Math.round((log.contato||0)/tot*100),golpe:Math.round((log.golpe||0)/tot*100),dano:tot,danoC:log.contato||0,fontes:Object.entries(log).map(([k,v])=>k+' '+Math.round(v)).join(' · '),volta,cura}},{tipo:L.tipo,B,ESQ:!process.env.SEM_ESQUIVA});
 await ctx.close();return{...r,erros}}
(async()=>{const sv=await servir(),br=await chromium.launch();const linhas=[];
try{for(const nome of Object.keys(LUTAS)){if(so&&so!==nome)continue;console.log(`\n${nome} (nível ${LUTAS[nome].lvl})\ndificuldade  construção  resultado              tempo  poções  esquivas  contato  golpe`);
 for(const dif of DIFS)for(const bn of Object.keys(BUILDS))for(let v=0,n=VEZES;v<n;v++){const r=await luta(br,sv.url,nome,dif,bn);linhas.push({nome,dif,bn,...r});if(!v&&VEZES===1&&!r.venceu&&FACEIS.includes(dif))n=3;/* a luta tem sorte (cerca de 1 derrota em 100): perdeu, joga mais duas */
  console.log(`${dif.padEnd(12)} ${bn.padEnd(11)} ${(r.venceu?'venceu':'desmaiou ('+r.resta+'% de vida)').padEnd(22)} ${String(r.t).padStart(4)} s ${String(r.pots).padStart(6)}  ${String(r.dg).padStart(8)}  ${String(r.contato).padStart(6)}%  ${String(r.golpe).padStart(4)}%  ${r.volta?"VOLTA "+r.volta:""} ${process.env.FONTES?r.fontes:''}`)}}
 console.log('');
 confere(linhas.every(l=>!l.volta),'chefe não volta ao ninho com o mago vivo dentro da arena');
 confere(linhas.every(l=>!l.cura),'chefe não recupera vida no meio da luta');
 confere(linhas.every(l=>!l.erros.length),'sem erros na página');
 const med=(n,d)=>{const L=linhas.filter(l=>l.nome===n&&l.dif===d);return L.length?Math.round(L.reduce((a,l)=>a+l.t,0)/L.length):0};
 for(const d of FACEIS)confere(Object.keys(LUTAS).every(n=>Object.keys(BUILDS).every(b=>{const L=linhas.filter(l=>l.nome===n&&l.dif===d&&l.bn===b);return L.filter(l=>l.venceu).length*2>L.length||!L.length})),`em ${d} todas as construções vencem (na derrota, duas de três)`);
 if(!so||so==='ogro')confere(med('ogro','normal')>=30&&med('ogro','normal')<=150,`Ogro em Aventureiro dura entre 30 e 150 s (média ${med('ogro','normal')} s)`);
 if(!so||so==='ladislau')confere(med('ladislau','normal')>=45&&med('ladislau','normal')<=200,`Ladislau em Aventureiro dura entre 45 e 200 s (média ${med('ladislau','normal')} s)`);
 const mc=Math.round(linhas.reduce((a,l)=>a+l.danoC,0)/linhas.reduce((a,l)=>a+l.dano,0)*100);
 confere(mc<30,`encostar no monstro não é a maior fonte de dano (${mc}% de todo o dano vem de contato; meta abaixo de 30%)`);
}finally{await br.close();sv.fechar()}
process.exit(resultado()?1:0)})();
