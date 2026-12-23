// Crônicas do Herói das Alagoas: romper os círculos (a prova) e as magias do 5º círculo.
// Carrega depois de combate.js (usa CAST, hurt, spawn) e antes de laco.js, que chama provaTick e domTick a cada quadro.
// ================= a prova =================
// Subir uma magia de cor deixa o elemento pronto para o próximo círculo, mas ele só abre depois da prova: vencer os ecos do
// elemento antes do tempo acabar, fora da vila. Falhar não custa nada. A força dos ecos acompanha a do mago.
const PROVA={2:{n:4,t:45},3:{n:6,t:55},4:{n:8,t:65},5:{n:5,t:90}},PROVAR=230,ECO={a:'ghost',f:'slime',g:'wolf',r:'bat',n:'ghost'};
const prontos=()=>ELS().split('').filter(k=>circPronto(k));
function provaPode(){return cena?'Saia da torre para romper o círculo':p.room?'Saia para romper o círculo':inTown(p.x,p.y)?'Saia da vila para romper o círculo':p.dead||en.some(e=>e.boss&&!e.dead&&e.mode==='chase')?'Termine a luta antes da prova':p.prova?'A prova já começou':''}
function provaIni(k){const c=circPronto(k);if(!c)return false;const nao=provaPode();if(nao){banner(nao,'A prova chama os ecos do elemento');return false}
 for(const e of en)if(e.mode==='chase')e.mode='ret';
 const q=PROVA[c],T=(st.atk*st.atkN)/st.atkCd;p.prova={k,c,t:q.t,max:q.t,tot:q.n,m:0,sai:0,dps:T,z:{id:'prova',n:'Prova',x:p.x,y:p.y,rx:900,ry:900,r:900,lv:1,ag:900,nests:[],max:0}};
 banner('Rompa o '+c+'º círculo de '+EL[k].n,'Vença '+q.n+' ecos antes do tempo acabar');pulse(p.x,p.y-4,EL[k].c,60,.8,3);mark(p.x,p.y,40,'rune',3);tone(180,700,.8,'sawtooth',.05);return true}
function eco(q,forte){const z=q.z;let x=z.x,y=z.y-60;for(let i=0;i<20;i++){const a=R()*6.28,d=70+R()*35,nx=p.x+Math.cos(a)*d,ny=p.y+Math.sin(a)*d;if(!solidAt(nx,ny)&&!inTown(nx,ny)&&nx>WX0+10&&nx<WW-10&&ny>WY0+22&&ny<WH-8){x=nx;y=ny;break}}
 const e=spawn(z,ECO[q.k],x,y);e.eco=q.k;e.minion=1;e.mode='chase';e.hp=e.max=q.dps*(forte?11:2);e.dmg=st.maxHp*(forte?.1:.08);if(forte){e.sc*=1.9;e.h*=1.9;e.r*=1.7}
 pulse(x,y-6,EL[q.k].c,22,.5,2);burst(x,y-6,EL[q.k].c,14,50,.5);return e}
function provaFim(ok){const q=p.prova;p.prova=null;if(!q)return;for(const e of en)if(e.eco&&!e.dead){e.dead=1;burst(e.x,ecy(e),EL[q.k].c,10,40,.5)}ep=[];
 if(!ok){banner('O círculo resistiu','Tente de novo quando quiser. Nada foi perdido');tone(300,90,.5,'triangle',.05);return}
 S.circ[q.k]=q.c;recompute();p.hp=st.maxHp;p.mp=st.maxMp;p.inv=Math.max(p.inv,1.5);p.brk={k:q.k,c:q.c};const u=SKL.find(s=>s.el===q.k&&s.ci===q.c);if(u)banner('Nova magia ao alcance: '+u.n,'Aprenda na constelação');save()}
function provaTick(dt){const q=p.prova;if(!q)return;if(p.dead||p.room||inTown(p.x,p.y)||dist(p.x,p.y,q.z.x,q.z.y)>PROVAR||(q.t-=dt)<=0){provaFim(false);return}
 if(q.m>=q.tot){provaFim(true);return}
 const vivos=en.filter(e=>e.eco&&!e.dead).length,falta=q.tot-q.m-vivos;for(const e of en)if(e.eco)e.mode='chase';
 if((q.sai-=dt)<=0&&falta>0&&vivos<(q.c>=4?4:3)){q.sai=.5;eco(q,q.c===5&&falta===q.tot)}}
// ================= 5º círculo: dominar o campo =================
// Cada magia do 5º círculo vira um domínio em p.dom, um por elemento ao mesmo tempo. Os golpes contínuos não empurram nem reagem (nk).
const domR=(id,L)=>{const T=tierOf(L),q=ramo(id);return Math.round(({sol:78,inverno:105,tempestade:125,dominio:85,cortejo:20,estandarte:80}[id])*(T>=1?1.18:1)*(id==='sol'&&q==='a'?1.3:1))};
const domEm=k=>p.dom&&p.dom.find(d=>d.k===k&&(d.segue||dist(d.x,d.y,p.x,p.y)<d.r));
function domAbre(k,L,o){p.dom=(p.dom||[]).filter(d=>d.k!==k);const T=tierOf(L),d={k,L,T,q:ramo(k),x:p.x,y:p.y,r:domR(k,L),t:8+(T>=2?2:0),tick:0,dmg:SKM[k].dmg?dmS(k,L):0,...o};p.dom.push(d);const c=EL[SKM[k].el].c;p.orb=c;fx.flash=Math.max(fx.flash,.2);shake=Math.max(shake,4);
 for(let i=1;i<4;i++)k==='estandarte'?vf('onda',p.x,p.y,.4+i*.12,{r:d.r*i/3,c}):pulse(p.x,p.y-4,c,d.r*i/3,.4+i*.12,3);mark(p.x,p.y,d.r*.8,k==='inverno'?'frost':k==='sol'?'burn':'rune',2.5);tone(120,900,.9,'sawtooth',.05);noise(.5,.1,1200);return d}
Object.assign(CAST,{
 sol(L){domAbre('sol',L,{segue:ramo('sol')==='b'})},
 inverno(L){domAbre('inverno',L,{segue:1})},
 tempestade(L){const d=domAbre('tempestade',L,{segue:1});if(d.q==='b')p.veloz=d.t},
 dominio(L){domAbre('dominio',L,{t:9+(tierOf(L)>=2?2:0)})},
 cortejo(L){const T=tierOf(L),q=ramo('cortejo'),d=dmS('cortejo',L)*necMul(),t=12+(T>=2?3:0),o={life:t,dmg:d};domAbre('cortejo',L,{t,segue:1});for(const a of al)a.life=Math.max(a.life,t);
  if(q==='b'&&ALT.ogro)summon('ogro',1,L,{...o,dmg:d*3.4});else summon('sk',3,L,o);summon('arq',1+(T>=1),L,o);summon('gh',1,L,o);if(T>=3)summon('cav',1,L,{...o,dmg:d*2})}});
const cortMul=()=>{const d=domEm('cortejo');return d?d.q==='a'?1.6:1.3:1};
const domCusto=()=>{const d=domEm('dominio');return d?d.q==='a'?0:.5:1};
const chamaRaio=(e,d)=>{hurt(e,d,'#ffe066',1);bolts.push({pts:[[e.x+R()*16-8,ecy(e)-130],[e.x,ecy(e)]],life:.2});burst(e.x,ecy(e),'#fff3bf',8,50,.3)};
// ataque básico durante o Olho da tempestade com Chamado: cada golpe traz um raio (no máximo 4 por segundo)
function domGolpe(e){const d=domEm('tempestade');if(d&&d.q==='a'&&!e.dead&&!(d.gol>time)){d.gol=time+.25;chamaRaio(e,d.dmg*.55)}}
function domTick(dt){if(p.veloz>0)p.veloz-=dt;if(!p.dom||!p.dom.length)return;if(p.dead||p.room){p.dom=[];p.veloz=0;return}
 for(const d of p.dom){if(d.segue){d.x=p.x;d.y=p.y}d.t-=dt;const c=EL[SKM[d.k].el].c,L=()=>en.filter(e=>!e.dead&&e.mode!=='ret'&&dist(d.x,d.y,e.x,e.y)<d.r+e.r),fim=d.t<=0;
  if(d.k==='dominio'){if(d.q==='b')for(const b of ep)if(dist(b.x,b.y,d.x,d.y)<d.r){b.life=0;burst(b.x,b.y,c,4,30,.3)}
   if(d.T>=2&&domEm('dominio'))for(const k in cd)if(k!=='dominio')cd[k]=Math.max(0,cd[k]-dt*.5)}
  if(d.k==='estandarte'&&d.q==='a'&&domEm('estandarte'))p.hp=Math.min(st.maxHp,p.hp+st.maxHp*.03*dt);
  if((d.tick-=dt)<=0){d.tick=d.k==='tempestade'?.35:.5;
   if(d.k==='estandarte')for(const e of L()){hurt(e,d.dmg*(d.q==='b'?2:1),'#ffd8a8',1);if(d.q==='b')e.slow=Math.max(e.slow||0,1.2)}
   else if(d.k==='sol')for(const e of L()){hurt(e,d.dmg*(d.q==='a'?1.25:1),'#ff922b',1);if(d.T>=2)ignite(e,d.dmg)}
   else if(d.k==='inverno'){d.n=(d.n||0)+1;for(const e of L()){hurt(e,d.dmg,'#a5d8ff',1);if(e.dead)continue;if(!e.boss||d.q==='b')e.slow=1.2;if(d.q==='b')e.fragil=time+1;if(d.q==='a'&&!e.boss&&e.type!=='pylon'&&d.n%4===0)e.fz=Math.max(e.fz,.9)}}
   else if(d.k==='tempestade'){const A=L();for(let i=0;i<(d.T>=3?2:1)&&A.length;i++)chamaRaio(A.splice(R()*A.length|0,1)[0],d.dmg)}}
  if(fim&&d.T>=3&&(d.k==='sol'||d.k==='inverno'||d.k==='dominio'||d.k==='estandarte')){pulse(d.x,d.y-4,c,d.r*1.2,.5,4);burst(d.x,d.y-6,c,40,130,.7);noise(.4,.12,900);
   for(const e of L()){if(d.k==='inverno'){e.fz=Math.max(e.fz,e.boss?.7:2)}else hurt(e,d.k==='sol'?d.dmg*5:dm(d.L,30,3),d.k==='sol'?'#ff922b':c)}}}
 p.dom=p.dom.filter(d=>d.t>0)}
// o chão reage à presença do mago: a cada segundo, com o ataque básico de um elemento no 5º círculo
let circ5T=0;function circ5Tick(dt){if(st.ci<5||p.dead||p.room||(circ5T-=dt)>0)return;circ5T=1;const k=st.bk,c=EL[k].c,L=en.filter(e=>!e.dead&&e.mode==='chase'&&dist(p.x,p.y,e.x,e.y)<55+e.r);if(!L.length)return;
 if('ecsq'.includes(k)){pulse(p.x,p.y,c,55,.5,1.5);clsPresenca(k,L);return}
 pulse(p.x,p.y,c,55,.5,1.5);if(k==='a'){p.mp=Math.min(st.maxMp,p.mp+st.maxMp*.04);return}
 for(const e of L.slice(0,k==='r'?2:9)){if(k==='g'){e.slow=Math.max(e.slow,1.5);if(!e.boss&&e.type!=='pylon'&&R()<.15)e.fz=Math.max(e.fz,.6);continue}
  hurt(e,st.atk*(k==='r'?.7:.35),k==='f'?'#ff922b':k==='r'?'#ffe066':'#69db7c',1);if(k==='f')ignite(e,st.atk*.6);if(k==='r')bolts.push({pts:[[p.x,p.y],[e.x,ecy(e)]],life:.14});if(k==='n')p.hp=Math.min(st.maxHp,p.hp+st.maxHp*.006)}}
// ================= desenho =================
// chão do domínio, por baixo de tudo (chamado por draw)
function drawDom(){if(!p||!p.dom)return;for(const d of p.dom){if(d.k==='cortejo')continue;const c=EL[SKM[d.k].el].c,a=Math.min(1,d.t*1.5),t=time,pul=.8+.2*Math.sin(t*4);cx.save();cx.translate(Math.round(d.x),Math.round(d.y));cx.fillStyle=c;cx.strokeStyle=c;
  cx.globalAlpha=.13*a*pul;cx.beginPath();cx.ellipse(0,0,d.r,d.r*.62,0,0,7);cx.fill();cx.globalAlpha=.75*a;cx.lineWidth=1.5;cx.stroke();cx.globalAlpha=.4*a;cx.lineWidth=1;cx.beginPath();cx.ellipse(0,0,d.r*.86,d.r*.53,0,0,7);cx.stroke();
  cx.globalAlpha=.85*a;for(let i=0;i<16;i++){const b=i/16*6.283+t*.35,x=Math.cos(b)*d.r*.93,y=Math.sin(b)*d.r*.575,[ox,oy,w,h]=RUNAS[i%4];cx.fillRect(Math.round(x+ox),Math.round(y+oy),w,h)}cx.restore()}}
// o que fica no ar: o sol, a neve, as nuvens e as partículas (chamado por fxTop)
function domLuz(){if(!p||!p.dom)return;for(const d of p.dom){const a=Math.min(1,d.t);if(d.k==='sol'){const x=d.x,y=d.y-46+Math.sin(time*2)*2,r=d.q==='b'?11:15;glow(x,y,r*4,'#ff8a2b',.55*a);glow(x,y,r*2,'#ffd43b',.9*a);cx.globalAlpha=a;cx.fillStyle='#fff3bf';cx.beginPath();cx.arc(Math.round(x),Math.round(y),r*.62,0,7);cx.fill();
   cx.strokeStyle='#ffd43b';cx.lineWidth=2;for(let i=0;i<8;i++){const b=i/8*6.283+time*.8,q=r*(1.05+.15*Math.sin(time*6+i));cx.beginPath();cx.moveTo(x+Math.cos(b)*r*.85,y+Math.sin(b)*r*.85);cx.lineTo(x+Math.cos(b)*q*1.35,y+Math.sin(b)*q*1.35);cx.stroke()}cx.globalAlpha=1}
  else if(d.k!=='cortejo')glow(d.x,d.y-6,d.r*.8,EL[SKM[d.k].el].c,.16*a)}}
function domParts(dt){if(!p||!p.dom)return;for(const d of p.dom){if(R()>dt*(OPC.fx?34:10))continue;const b=R()*6.28,q=Math.sqrt(R())*d.r,x=d.x+Math.cos(b)*q,y=d.y+Math.sin(b)*q*.62;
  if(d.k==='sol')flame(x,y,0,-14,2.4,.5);else if(d.k==='inverno')parts.push({x:x+10,y:y-34,vx:-24,vy:62,life:.55,max:.55,col:R()<.5?'#ffffff':'#d0ebff',sz:R()<.4?2:1});
  else if(d.k==='tempestade')spark(x,y,'#ffe066',1,60,.05);else parts.push({x,y,vx:0,vy:-22,life:.8,max:.8,col:d.k==='cortejo'?'#69db7c':'#d0bfff',sz:R()<.3?2:1})}}
// eco da prova: o desenho do monstro tingido com a cor do elemento
const ECOI=new Map();function ecoImg(src,k){let m=ECOI.get(src);if(!m)ECOI.set(src,m={});return m[k]||(m[k]=tint(src,EL[k].c,.55))}
