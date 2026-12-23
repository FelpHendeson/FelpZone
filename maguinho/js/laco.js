// Crônicas do Herói das Alagoas: atualização, efeitos, necromancia e desenho.
// Parte do jogo dividido em arquivos (Fase 1, E7). Os arquivos de js/ carregam em ordem no index.html e
// dividem o mesmo escopo global; o game.js, por último, dá a partida.
// ================= atualização =================
function wander(e,dt){const Z=e.z;let s=e.spd*.4,vx=0,vy=0;e.wt-=dt;if(e.wt<=0){const h=e.hm,roost=e.type==='bat'&&!isNight();if(e.boss||roost||R()<.5){const a=R()*6.28,r=R()*(e.boss?Z.r*.5:roost?26:60);e.tx=h[0]+Math.cos(a)*r;e.ty=h[1]+Math.abs(Math.sin(a))*r*.7+(roost?4:0)}else[e.tx,e.ty]=zrand(Z,Z.night||e.type==='bat'?1.3:1.15);e.wt=2+R()*4}
const td=dist(e.x,e.y,e.tx,e.ty);if(td>3){vx=(e.tx-e.x)/td;vy=(e.ty-e.y)/td}return[vx,vy,s]}
function update(dt){
time+=dt;S.time+=dt;mortosPasso(dt);
const town=inTown(p.x,p.y)||!!p.room;if(cena)cenaTick(dt);
if(p.dead>0){p.dead-=dt;if(p.dead<=0){p.dead=0;if(cena)cenaLarga();p.x=FX+30;p.y=FY+6;p.hp=st.maxHp;p.mp=st.maxMp;p.inv=1.5;S.hun=Math.max(S.hun,40);S.sed=Math.max(S.sed,40);S.son=Math.max(S.son,30);survHud();{const D=DF();banner('Você acordou na vila',(D.die>=1?'Perdeu a experiência do nível':D.die>=.5?'Perdeu metade da experiência do nível':'Perdeu um quarto da experiência do nível')+(dLoss?' e '+dLoss+' moedas':''))}save()}}
else{let [mx,my]=moveDir();const ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml}
const sm=survMul();if(p.dgI>0)p.dgI-=dt;if(p.dgF>0)p.dgF-=dt;if(p.dgW&&!(cd.dodge>0)){p.dgW=0;p.dgF=.3}
if(p.dg){const g=p.dg;g.t+=dt;const nx=limX(p.x+g.vx*dt),ny=limY(p.y+g.vy*dt);if(!solidAt(nx,p.y))p.x=nx;if(!solidAt(p.x,ny))p.y=ny;
 dodgeTrail();if(R()<dt*40)parts.push({x:p.x+R()*6-3,y:p.y-1,vx:-g.vx*.15,vy:-8-R()*8,life:.3,max:.3,col:'#a89a80',sz:1});if(g.t>=DG.t){p.dgL=g;p.dg=null;p.dgW=1;setTimeout(()=>{if(p&&p.dgL===g)p.dgL=null},150)}p.moving=1}
else{const spd=st.spd*sm.spd*(p.veloz>0?1.35:1)*clsVel()*furVel(),nx=limX(p.x+mx*spd*dt),ny=limY(p.y+my*spd*dt);
if(!solidAt(nx,p.y))p.x=nx;else if(barrierAt(nx,p.y))bump();if(!solidAt(p.x,ny))p.y=ny;else if(barrierAt(p.x,ny))bump();p.moving=ml>.1;if(ml>.1){p.dx=mx/ml;p.dy=my/ml}}
if(touchMode||padOn){const A=aimInd?aimFor(aimInd.id,aimInd.v):atkV?aimFor('base',atkV):null;if(A){aim.x=A.x;aim.y=A.y}else{const t=nearest(p.x,p.y,170);if(t){aim.x=t.x;aim.y=ecy(t)}else{aim.x=p.x+p.dx*60;aim.y=p.y-8+p.dy*60}}}else{aim.x=mouse.x+cam.x;aim.y=mouse.y+cam.y}
p.face=Math.abs(aim.x-p.x)<1?p.face:aim.x<p.x?-1:1;
survTick(dt);p.mp=Math.min(st.maxMp,p.mp+st.regen*(town?3:1)*(p.sh>0&&p.shM?3:1)*sm.mp*dt);if(town&&S.hun>=25)p.hp=Math.min(st.maxHp,p.hp+10*dt);p.inv-=dt;if(p.hurtT>0)p.hurtT-=dt;p.bn-=dt;
if(p.shT>0&&(p.shT-=dt)<=0)p.sh=0;
if(p.aura>0){p.aura-=dt;if((p.auT-=dt)<=0){p.auT=.4;let n=0;for(const e of en)if(!e.dead&&dist(p.x,p.y-6,e.x,ecy(e))<p.auR+e.r){hurt(e,p.auD,'#ff922b');if(p.auB)ignite(e,p.auD*3);n++}if(p.auH&&n)p.hp=Math.min(st.maxHp,p.hp+n*1.5)}}
if((mouse.down&&!pend)||atkHeld)tryCast('base',atkV||undefined);
if(p.chain2&&(p.chain2.t-=dt)<=0){const c=p.chain2,t=nearest(p.x,p.y,c.r);p.chain2=0;if(t)chain(p.x,p.y-10,t,c.n,c.d,c.jr)}}
for(const k in cd)cd[k]=Math.max(0,cd[k]-dt);if(roomFade>0)roomFade-=dt;if(p.room&&p.y>RM().r.y+RM().r.h-9&&!p.dead)exitRoom();achTick(dt);clsAli=1;alUpdate(dt);clsAli=0;clsTick(dt);circTick(dt);ramoTick(dt);provaTick(dt);domTick(dt);circ5Tick(dt);domParts(dt);ordTick(dt);furTick(dt);casoTick(dt);
if(guide&&!p.dead&&!cena)guideTick();
lugTick();if(state==='carga')return;
follow();
const z=p.room?null:zoneAt(p.x,p.y)||NZONES.find(q=>zd(q,p.x,p.y)<1),a=cena?cena.n:p.room?RM().n:town?'Vila dos Martins':z?z.n:'Mata dos Martins';
if(a!==area){if(area&&z&&!town)banner(a,'Monstros de nível '+z.lv+(z.night?' · lobos saem das tocas à noite':''));else if(area&&town)banner(a,'Lugar seguro: vida e mana voltam rápido');area=a;$('zone').textContent=a}
if((saveT+=dt)>20){saveT=0;save()}
if(!cena&&!naVila())for(const q of [...ZONES,...NZONES]){const ty=ztype(q),mx=zmax(q),mine=en.filter(e=>e.z===q&&!e.minion);
 for(const e of mine)if(e.mode==='idle'&&!e.boss&&(e.type!==ty||mine.filter(o=>!o.dead).length>mx)&&!vis(e.x,e.y,10)){e.dead=1}
 const n=mine.filter(e=>!e.dead&&e.type===ty).length;if(n<mx){q.t-=dt;if(q.t<=0){spawn(q,ty);q.t=q.resp||7}}}
if(!cena){if(lugar!=='mata'&&!p.room)villageTick(dt);ambient(dt)}
// projéteis
for(const b of pr){if(b.seek){const t=nearest(b.x,b.y,b.seek>1?200:120,b.hits);if(t){const sp=Math.hypot(b.vx,b.vy),dx=t.x-b.x,dy=ecy(t)-b.y,d=Math.hypot(dx,dy)||1,k=Math.min(1,(b.seek>1?6:2.5)*dt);b.vx+=(dx/d*sp-b.vx)*k;b.vy+=(dy/d*sp-b.vy)*k}}
b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(R()<.6)parts.push({x:b.x,y:b.y,vx:-b.vx*.1+R()*20-10,vy:-b.vy*.1+R()*20-10,life:.25,max:.25,col:b.spark&&R()<.3?b.spark:R()<.5?b.c1:b.c2,sz:1});
if(rectAt(b.x,b.y+6)||barrierAt(b.x,b.y+6)){b.life=0;burst(b.x,b.y,b.c2,6,40,.3);continue}
for(const e of en){if(e.dead||b.hits.has(e))continue;if(dist(b.x,b.y,e.x,ecy(e))<e.r+3){b.hits.add(e);hurt(e,b.dmg*(b.mul?b.mul(e):1),b.c2);if(b.cb&&!e.dead)b.cb(e);if(b.kf&&!e.boss&&e.type!=='pylon'&&!e.dead)knock(e,b.kf);if(b.slow)e.slow=1.5;if(b.burn)ignite(e,b.dmg);if(b.mana)p.mp=Math.min(st.maxMp,p.mp+b.mana);if(b.leech)p.hp=Math.min(st.maxHp,p.hp+b.dmg*.04);if(b.frz&&R()<.1&&!e.boss&&!e.dead)e.fz=Math.max(e.fz,1);if(b.zap&&R()<.2&&!e.dead){const t=nearest(e.x,ecy(e),80,new Set([e]));if(t)chain(e.x,ecy(e),t,2,b.dmg*.6,80)}if(b.fz&&!e.boss&&!e.dead)e.fz=Math.max(e.fz,b.fz);burst(b.x,b.y,b.c2,6,50,.3);
if(b.basic)basicHit(b,e);
if(b.pierce--<=0){b.life=0;break}}}}
for(const b of pr)if(b.life<=0&&b.shat){const n=b.shat;b.shat=0;for(let i=0;i<n;i++){const a=i/n*6.28;pr.push({x:b.x,y:b.y,vx:Math.cos(a)*150,vy:Math.sin(a)*150,dmg:b.dmg*.4,pierce:0,life:.4,hits:new Set(b.hits),c1:'#f1f9ff',c2:b.shc||'#74c0fc',slow:b.shc?0:1})}burst(b.x,b.y,b.shc||'#a5d8ff',16,70,.4)}
pr=pr.filter(b=>b.life>0);
for(const z of zs){if(z.segue){z.x=p.x;z.y=p.y}z.t-=dt;if((z.tick-=dt)<=0){z.tick=z.int;for(const e of en)if(!e.dead&&dist(z.x,z.y,e.x,e.y)<z.r+e.r){hurt(e,z.dmg,z.col,z.nk);if(z.slow)e.slow=1;if(z.burn)ignite(e,z.dmg)}}
 if(z.kind==='hail'&&R()<dt*45){const a=R()*6.28,d=Math.sqrt(R())*z.r;parts.push({x:z.x+Math.cos(a)*d,y:z.y+Math.sin(a)*d*.7-30,vx:0,vy:110,life:.27,max:.3,col:'#e7f5ff',sz:2})}
 if(z.kind==='fire'&&R()<dt*25){const a=R()*6.28,d=Math.sqrt(R())*z.r;parts.push({x:z.x+Math.cos(a)*d,y:z.y+Math.sin(a)*d*.6,vx:0,vy:-20,life:.5,max:.5,col:R()<.5?'#ff8a2b':'#ffd43b',sz:1})}
 if(z.kind==='fumo'&&R()<dt*16){const a=R()*6.28,d=Math.sqrt(R())*z.r;parts.push({x:z.x+Math.cos(a)*d,y:z.y+Math.sin(a)*d*.6,vx:0,vy:-8,life:.9,max:.9,col:R()<.5?'#5f3dc4':'#495057',sz:3})}
 if(z.t<=0&&z.tonEnd)for(const e of en)if(!e.dead&&dist(z.x,z.y,e.x,e.y)<z.r+e.r)atordoa(e,1.6);
 if(z.t<=0&&z.fzEnd)for(const e of en)if(!e.dead&&dist(z.x,z.y,e.x,e.y)<z.r+e.r)e.fz=e.boss?.6:1.6}
zs=zs.filter(z=>z.t>0);
for(const o of orbs){if(o.orbita){o.a+=dt*2.6;o.x=p.x+Math.cos(o.a)*34;o.y=p.y-8+Math.sin(o.a)*24;o.vx=o.vy=0}else{o.x+=o.vx*dt;o.y+=o.vy*dt}
 if(o.ima)for(const e of en){if(e.dead||e.boss||e.type==='pylon'||e.mode==='ret')continue;const dx=o.x-e.x,dy=o.y-ecy(e),d=Math.hypot(dx,dy);if(d<60&&d>8){const nx=e.x+dx/d*45*dt,ny=e.y+dy/d*45*dt;if(!solidAt(nx,ny)){e.x=nx;e.y=ny}}}
 o.life-=dt;if(rectAt(o.x,o.y+6)){o.vx=o.vy=0}if((o.tick-=dt)<=0){const t=nearest(o.x,o.y,60);if(t){o.tick=o.int;hurt(t,o.dmg,'#ffe066');bolts.push({pts:[[o.x,o.y],[t.x,ecy(t)]],life:.12});tone(1200,600,.05,'square',.015)}}
 if(R()<.5)parts.push({x:o.x+R()*8-4,y:o.y+R()*8-4,vx:0,vy:0,life:.2,max:.2,col:'#fff3bf',sz:1});
 if(o.life<=0&&o.boom){rings.push({x:o.x,y:o.y,r:4,max:50,life:.4,col:'255,224,102'});for(const e of en)if(!e.dead&&dist(o.x,o.y,e.x,ecy(e))<50+e.r)hurt(e,o.dmg*4,'#ffe066');noise(.3,.12,5000);shake=Math.max(shake,3)}}
orbs=orbs.filter(o=>o.life>0);
for(const s of storms){if((s.t-=dt)<=0){s.t=s.int;s.n--;const c=en.filter(e=>!e.dead&&e.mode!=='ret'&&dist(e.x,e.y,p.x,p.y)<s.R);if(c.length){const e=s.q==='a'?c.reduce((a,b)=>dist(a.x,a.y,p.x,p.y)<=dist(b.x,b.y,p.x,p.y)?a:b):c[R()*c.length|0];if(s.q==='b'){pulse(e.x,e.y,'#ffe066',28,.25,2);for(const o of c)if(o!==e&&dist(o.x,o.y,e.x,e.y)<28+o.r)hurt(o,s.dmg*.35,'#ffe066',1)}hurt(e,s.dmg,'#ffe066');if(s.stun&&!e.boss&&!e.dead)e.fz=Math.max(e.fz,.6);bolts.push({pts:[[e.x+R()*16-8,ecy(e)-130],[e.x,ecy(e)]],life:.2});burst(e.x,ecy(e),'#fff3bf',10,50,.3);shake=Math.max(shake,2);noise(.2,.12,4000)}}}
storms=storms.filter(s=>s.n>0);
for(const b of ep){if(b.home){const dx=p.x-b.x,dy=p.y-7-b.y,d=Math.hypot(dx,dy)||1;b.vx+=(dx/d*62-b.vx)*dt*1.4;b.vy+=(dy/d*62-b.vy)*dt*1.4;if(R()<.4)parts.push({x:b.x,y:b.y,vx:0,vy:0,life:.3,max:.3,col:'#b197fc',sz:1})}
b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;b.a=(b.a||0)+dt*12;if(!p.dead&&dist(b.x,b.y,p.x,p.y-7)<6){if(p.dgI>0)dodged();else{b.life=0;hit(b.dmg,'projetil')}}}
ep=ep.filter(b=>b.life>0);
bossFx(dt);if(vicT>0&&(vicT-=dt)<=0&&!p.dead)sceneVictory();
// monstros
for(const e of en){if(e.dead)continue;e.t+=dt;e.hit-=dt;if(e.slow>0)e.slow-=dt;const Z=e.z,dz=dist(e.x,e.y,Z.x,Z.y),dx=p.x-e.x,dy=(p.y-7)-ecy(e),d=Math.hypot(dx,dy)||1;
const locked=Z.lock&&S.story<4;
if(e.mode==='idle')furNota(e,d,dt,!p.dead&&!town&&!locked&&!p.prova&&!(p.invis>0)&&(!cena||cenaVe(Z))&&!ordManso(e));
if(e.mode==='chase'&&(town||p.dead||(e.boss?zd(Z,p.x,p.y)>2.1:zd(Z,e.x,e.y)>((AIP[e.type]||{}).leash||1.9))))e.mode='ret'; // chefe: só desiste quando o MAGO sai da arena (antes a investida do Ogro o levava para fora e ele se curava)
if(e.burn>0){e.burn-=dt;if((e.bk=(e.bk||0)-dt)<=0){e.bk=.5;hurt(e,e.bd,'#ff922b',1);if(R()<.6)burst(e.x,ecy(e),'#ff8a2b',3,20,.3);if(e.dead)continue}}else e.bd=0;
if(e.caido>0){caidoTick(e,dt);continue}
if(clsInimigo(e,dt))continue;
if(e.fz>0){e.fz-=dt;e.atk=null;e.tw=0;continue}
if(e.tw>0){e.tw-=dt;if(e.tw<=0&&e.twf&&!p.dead&&e.mode==='chase'){const f=e.twf;e.twf=null;f()}}
let s=e.spd*(e.slow>0?.55:1),vx=0,vy=0;
if(e.mode!=='chase')e.atk=null;if(e.acd>0)e.acd-=dt;
if(e.mode==='chase'&&e.atk){const o=strikeTick(e,dt);if(o)[vx,vy,s]=o}
else if(e.mode==='chase'&&e.run>0){e.run-=dt;vx=-dx/d;vy=-dy/d;s*=1.15;if(e.type==='bat'){const w=Math.sin(e.t*7)*.6;[vx,vy]=[vx-vy*w,vy+vx*w]}}
else if(e.mode==='chase'&&!e.boss&&(e.tA=(AIP[e.type]||{}).ally&&al.length?allyNear(e,d):null)){const a=e.tA,ad=dist(e.x,e.y,a.x,a.y)||1;vx=(a.x-e.x)/ad;vy=(a.y-e.y)/ad;if(ad<egap(e)+4){s=0;biteAlly(e,a)}}
else if(e.mode==='chase'){vx=dx/d;vy=dy/d;{const P=AIP[e.type];if(P&&P.flank&&d>70){const fl=e.fl||(e.fl=R()<.5?1:-1),gx=p.x-dy/d*P.flank*fl-e.x,gy=p.y-7+dx/d*P.flank*fl-ecy(e),gl=Math.hypot(gx,gy)||1;vx=gx/gl;vy=gy/gl}
 if(P&&P.root&&zd(Z,e.x+vx*8,e.y+vy*8)>.95)s=0}
 {const S0=STRIKE[e.type];if(S0&&!(e.acd>0)&&!e.chg&&!(e.tw>0)&&!(e.stun>0)&&!(e.roar>0)&&!p.dead&&d<S0.rng+egap(e)&&(e.type!=='skel'||d<S0.rng+egap(e)-4)){strikeStart(e,S0);vx=vy=0}}
 if(e.type=='wolf'&&d<70)s*=1.7;
 if(e.type=='ghost'){const w=Math.sin(e.t*3)*.6;[vx,vy]=[vx-vy*w,vy+vx*w]}
 if(e.type=='bat'){const w=Math.sin(e.t*7)*.8;[vx,vy]=[vx-vy*w,vy+vx*w]}
 if(e.type=='skel'){if(d<75){vx=-vx;vy=-vy;s*=.8}else if(d<100)s=0;e.cd-=dt;if(e.cd<=0&&d<200){e.cd=2.3;tell(e,.4,()=>{const a=Math.atan2(p.y-7-ecy(e),p.x-e.x);ep.push({x:e.x,y:ecy(e),vx:Math.cos(a)*95,vy:Math.sin(a)*95,life:3,dmg:14*lvF(e),bone:1});tone(700,500,.06,'square',.02)})}}
 if(e.type=='mush'){e.cd-=dt;if(e.cd<=0&&d<170&&!e.atk){e.cd=2.8;tell(e,.5,()=>{const a0=Math.atan2(p.y-7-ecy(e),p.x-e.x);for(let i=-1;i<=1;i++){const a=a0+i*.3;ep.push({x:e.x,y:ecy(e),vx:Math.cos(a)*80,vy:Math.sin(a)*80,life:2.5,dmg:18*lvF(e),col:'#f783ac'})}tone(240,120,.15,'triangle',.03)})}}
 if(e.type=='ogre'){const o=ogreAI(e,dt,dx,dy,d);if(o){[vx,vy,s]=o}e.cd-=dt;if(e.cd<=0&&!e.atk&&!e.chg&&!(e.stun>0)&&!(e.roar>0)){e.cd=e.p2?3.8:3;e.twR=46;e.twT=.6;e.twC='#ff4d4d';tell(e,.6,()=>{for(let i=0;i<14;i++){const a=i/14*6.28+e.t;ep.push({x:e.x,y:ecy(e),vx:Math.cos(a)*70,vy:Math.sin(a)*70,life:4,dmg:18,col:'#ff4d4d'})}shake=Math.max(shake,3);tone(150,60,.4,'sawtooth',.05)})}}
 if(e.type=='lich'){lichAI(e,dt);if(d<90){vx*=-.5;vy*=-.5}}
 if(TORAI[e.type]){const o=TORAI[e.type](e,dt,dx,dy,d,vx,vy,s);if(o)[vx,vy,s]=o}
 if(e.type=='pylon'){e.cd-=dt;if(e.cd<=0&&d<240){e.cd=2.4;tell(e,.35,()=>{const a=Math.atan2(p.y-7-ecy(e),p.x-e.x);ep.push({x:e.x,y:ecy(e),vx:Math.cos(a)*70,vy:Math.sin(a)*70,life:4,dmg:16,col:'#d0bfff',r:3})})}}
 if(e.tw>0)s*=.25;const gap=egap(e);if(!e.chg&&!e.atk&&d<gap+6&&e.type!='skel'&&e.type!='lich')s=0;/* para um pouco antes de encostar: quem machuca é o golpe */if(d<gap+3&&!p.dead&&(ch0(e)||!(e.ct>time))){const h=p.inv<=0,ch=ch0(e);hit(e.dmg*(ch?1.2:CONTATO),ch?'golpe':'contato',e.x,e.y);if(h&&p.inv>0&&!ch)e.ct=time+1.2;if(h&&p.inv>0&&!e.boss)knock(e,160)}}
else if(e.mode==='ret'&&e.boss&&!town&&!p.dead&&!p.room&&(cena?cenaVe(Z):zd(Z,p.x,p.y)<1.6)){e.mode='chase'}/* chefe volta para a luta se o mago voltar à arena */
else if(e.mode==='ret'){const H=e.hm,td=dist(e.x,e.y,H[0],H[1]);if(td>3){vx=(H[0]-e.x)/td;vy=(H[1]-e.y)/td}s*=1.6;e.hp=Math.min(e.max,e.hp+e.max*.6*dt);if(td<24||zd(Z,e.x,e.y)<.5){if(e.minion){e.dead=1;continue}e.mode='idle';e.wt=0}}
else{[vx,vy,s]=furAnda(e)||wander(e,dt)}
if(e.type=='slime')s*=Math.max(0,Math.sin(e.t*5))*2.1;
let kx=0,ky=0;if(e.kx||e.ky){kx=e.kx;ky=e.ky;const k=Math.exp(-7*dt);e.kx*=k;e.ky*=k;if(Math.hypot(e.kx,e.ky)<4)e.kx=e.ky=0;else s*=.2}
if(e.boss&&e.mode==='chase'&&!e.chg&&zd(Z,e.x,e.y)>1.5){const l=dist(e.x,e.y,Z.x,Z.y)||1;vx=(Z.x-e.x)/l;vy=(Z.y-e.y)/l;s=Math.max(s,e.spd)}
stepMove(e,(vx*s+kx)*dt,(vy*s+ky)*dt)}
for(let i=0;i<en.length;i++)for(let j=i+1;j<en.length;j++){const a=en[i],b=en[j];if(a.z!==b.z)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01,m=(egap(a)+egap(b)-12)*.85;if(d<m){const k=(m-d)/d*.25;a.x-=dx*k;a.y-=dy*k;b.x+=dx*k;b.y+=dy*k}}
if(!p.dead)for(const e of en){if(e.dead||e.chg||e.type==='pylon')continue;const gap=egap(e),dx=e.x-p.x,dy=ecy(e)-(p.y-7),d=Math.hypot(dx,dy);if(d<gap){const k=Math.min(gap-d,90*dt)/(d||1),nx=e.x+(d?dx*k:gap*.5),ny=e.y+(d?dy*k:0);if(cena?!solidAt(nx,ny):TYPES[e.type].fly||e.boss||!isWater(nx,ny)){e.x=nx;e.y=ny}}}
en=en.filter(e=>!e.dead);
// cristais
for(const q of gems){const d=dist(q.x,q.y,p.x,p.y-6);if(!p.dead&&(d<st.magnet||q.pull)){q.pull=1;q.s=(q.s||60)+dt*300;const s=Math.min(260,q.s);q.x+=(p.x-q.x)/d*s*dt;q.y+=(p.y-6-q.y)/d*s*dt}
if(d<7&&!p.dead){q.got=1;gainXp(q.v);tone(1200+R()*400,1800,.06,'triangle',.025)}}
gems=gems.filter(q=>!q.got);
for(const q of loot){const d=dist(q.x,q.y,p.x,p.y-6);if(!p.dead&&(d<st.magnet||q.pull)){q.pull=1;q.s=(q.s||50)+dt*260;const s=Math.min(240,q.s);q.x+=(p.x-q.x)/d*s*dt;q.y+=(p.y-6-q.y)/d*s*dt}
if(d<7&&!p.dead){q.got=1;addItem(q.id,1);say(p.x,p.y-24,'+ '+ITEMS[q.id].n,ITEMS[q.id].c);tone(900,1400,.08,'triangle',.03);hudInfo()}}
loot=loot.filter(q=>!q.got);
spot=p.dead?null:!p.room&&(furSpot()||!cena&&casoSpot())||(cena?cenaSpot():p.room?roomSpot():SPOTS.find(s=>dist(p.x,p.y,s.x,s.y)<22)||npcSpot()||visitaSpot()||pageSpot()||ritualSpot()||plantSpot()||(nearWater()?WATERSPOT:null));if(p.potCd>0)p.potCd-=dt;
// efeitos
fxUpdate(dt);
for(const q of parts){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=.92;q.vy*=.92;q.life-=dt}parts=capParts(parts.filter(q=>q.life>0));
for(const t of txt){t.y-=18*dt;t.life-=dt}txt=txt.filter(t=>t.life>0);
for(const b of bolts)b.life-=dt;bolts=bolts.filter(b=>b.life>0);
for(const r of rings){r.life-=dt;r.r+=(r.max-r.r)*dt*14}rings=rings.filter(r=>r.life>0);
for(const m of mets){m.t-=dt;if(m.t<=0&&!m.done){m.done=1;m.boom=.35;for(const e of en)if(dist(m.x,m.y,e.x,ecy(e))<m.r+e.r)hurt(e,m.dmg,'#ff6b6b');if(m.fire)zs.push({kind:'fire',x:m.x,y:m.y,r:m.r*.8,t:3,int:.5,tick:.5,dmg:m.dmg*.06,burn:1,col:'#ff922b'});
burst(m.x,m.y,'#ff8a2b',50,m.r*3,.6);burst(m.x,m.y,'#ffd43b',25,m.r*2,.5);burst(m.x,m.y,'#495057',20,m.r*1.5,.9);shake=6;noise(.6,.3,600);tone(120,40,.5,'sawtooth',.06);
g.save();g.globalAlpha=.2;g.fillStyle='#0d0805';g.beginPath();g.ellipse(m.x,m.y,m.r*.6,m.r*.38,0,0,7);g.fill();g.restore()}if(m.boom)m.boom-=dt}
mets=mets.filter(m=>!m.done||m.boom>0);
shake=Math.max(0,shake-dt*20);
if(p.hp<=0&&!p.dead&&p.prova){p.hp=Math.round(st.maxHp*.5);p.inv=2;provaFim(false)}
if(p.hp<=0&&!p.dead&&dueloAt){dueloPerdeu();return}
if(p.hp<=0&&!p.dead){{p.sh=0;p.aura=0;p.dead=2.4;p.hp=0;{const D=DF();S.xp=Math.floor(S.xp*(1-D.die));dLoss=Math.floor(S.gold*D.gold);paga(dLoss)}burst(p.x,p.y-7,'#748ffc',40,80,.8);banner('Você desmaiou…');tone(400,60,1,'sawtooth',.06);for(const e of en)if(e.mode==='chase')e.mode='ret'}}}
function bump(){if(p.bn>0)return;p.bn=4;const z=ZONES.find(z=>z.lock);banner('Uma barreira arcana bloqueia a torre','O prefeito da vila sabe como abri-la');tone(200,120,.2,'sine',.05)}
function follow(){if(cena){[cam.x,cam.y]=cenaCam(p.x,p.y-8);return}if(p&&p.room){const r=RM().r;cam.x=Math.round(r.x+r.w/2-W/2);cam.y=Math.round(r.y+r.h/2-H/2);return}if(p&&naVila()&&state!=='title'){[cam.x,cam.y]=lugCam(p.x,p.y-8);return}cam.x=Math.round(Math.max(WX0,Math.min(WW-W,p.x-W/2)));cam.y=Math.round(Math.max(WY0,Math.min(WH-H,p.y-8-H/2)))}
function ambient(dt){for(const q of amb){q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt}amb=amb.filter(q=>q.life>0);
if(amb.length<70&&R()<dt*30){const x=cam.x+R()*W,y=cam.y+R()*H,z=zoneAt(x,y);if(inTown(x,y)||isWater(x,y)||y>WH)return;const t=z?z.amb:(R()<.6?'fly':'');
const C={fly:['#d8f5a2',8,4],bub:['#8ce99a',4,2.5],fog:['#c5ccc8',3,6],spore:['#f783ac',6,3.5],ember:['#ff8a2b',10,2],mote:['#b197fc',8,3]}[t];if(!C)return;
amb.push({t,x,y,vx:(R()-.5)*C[1],vy:t==='fly'||t==='fog'?(R()-.5)*C[1]:-6-R()*C[1],life:C[2]*(.6+R()*.6),max:C[2],col:C[0],r:t==='fog'?10+R()*16:0,ph:R()*6})}}

// ================= efeitos dos poderes, Lume arcano e tochas =================
const fx={sp:[],fl:[],pu:[],gh:[],sc:[],flash:0,tip:0,nb:0,hT:0};
function fxReset(){mortos.length=0;vfx.length=0;fx.sp=[];fx.fl=[];fx.pu=[];fx.gh=[];fx.sc=[];fx.flash=0;fx.nb=0}
const hx=c=>c.length===4?'#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3]:c.slice(0,7);
const GLC={};
function glowImg(col){col=hx(col);let c=GLC[col];if(c)return c;c=mk(32,32);const g=c.getContext('2d'),q=g.createRadialGradient(16,16,0,16,16,16);q.addColorStop(0,col+'ff');q.addColorStop(.3,col+'99');q.addColorStop(.65,col+'2a');q.addColorStop(1,col+'00');g.fillStyle=q;g.fillRect(0,0,32,32);return GLC[col]=c}
function glow(x,y,r,col,a){if(!vis(x,y,r))return;cx.globalAlpha=Math.max(0,Math.min(1,a));cx.drawImage(glowImg(col),x-r,y-r,r*2,r*2);cx.globalAlpha=1}
const CAP=()=>parts.length+fx.sp.length+fx.fl.length>900;
// faíscas: riscos curtos que voam e somem
function spark(x,y,col,n,sp,len){if(CAP())return;for(let i=0;i<n;i++){const a=R()*6.28,s=(sp||80)*(.4+R()*.6);fx.sp.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.18+R()*.22,max:.4,col,len:len||.05})}}
function sparkDir(x,y,a0,spread,col,n,sp,len){if(CAP())return;for(let i=0;i<n;i++){const a=a0+(R()-.5)*spread,s=(sp||80)*(.5+R()*.5);fx.sp.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.2+R()*.25,max:.45,col,len:len||.06})}}
// chamas: bolinhas que sobem e mudam de cor (branco, amarelo, laranja, vermelho, fumaça)
function flame(x,y,vx,vy,r,life){if(CAP())return;fx.fl.push({x,y,vx,vy,r:r||2,life:life||.45,max:life||.45})}
const FLC=['#fff9db','#ffe066','#ffa94d','#ff6b1a','#c92a2a'];
// pulsos: anéis finos coloridos (lançamento, impacto)
function pulse(x,y,col,max,life,w){fx.pu.push({x,y,col,r:2,max,life:life||.3,l0:life||.3,w:w||1.5})}
// marcas no chão: queimado, geada, runas
function mark(x,y,r,kind,life,ov){fx.sc.push({x,y,r,kind,life,l0:life,ov:ov||.65})} // ov: altura do desenho em relação à largura
// cor de cada elemento e do ataque básico
const skCol=id=>id==='base'?hx(baseO().c2):hx(EL[SKM[id].el].c);
function tipXY(){return p.ox?[p.ox,p.oy]:[p.x+p.face*6,p.y-15]}
function castFx(id,L,x0,y0){if(clsLanca(id,L,x0,y0))return;const c=skCol(id),[tx,ty]=tipXY(),a=Math.atan2(aim.y-ty,aim.x-tx);
if(id==='base'){pulse(tx,ty,c,7,.18,1);sparkDir(tx,ty,a,.9,c,3,70);return}
pulse(tx,ty,c,14,.3,2);pulse(p.x,p.y,c,20,.4,1);spark(tx,ty,c,8,90);
switch(id){
case 'pulo':{const n=5,gi=p.lim?tint(p.lim,'#9775fa',.8):null;for(let i=0;i<n;i++){const k=i/n;fx.gh.push({x:x0+(p.x-x0)*k,y:y0+(p.y-y0)*k,img:gi,fl:p.lfl,life:.25+k*.25,l0:.5})}mark(x0,y0,14,'rune',.8);mark(p.x,p.y,14,'rune',.8);pulse(p.x,p.y-6,'#d0bfff',26,.35,2);break}
case 'escudo':mark(p.x,p.y,22,'rune',1.2);for(let i=0;i<12;i++){const b=i/12*6.28;fx.sp.push({x:p.x+Math.cos(b)*22,y:p.y-8+Math.sin(b)*16,vx:-Math.cos(b)*40,vy:-Math.sin(b)*30,life:.35,max:.35,col:'#e5dbff',len:.05})}break;
case 'nova':{const R0=novaR(L);for(let i=0;i<22;i++){const b=i/22*6.28+R()*.2;fx.sp.push({x:p.x,y:p.y-6,vx:Math.cos(b)*R0*2.6,vy:Math.sin(b)*R0*2,life:.3+R()*.12,max:.42,col:i%3?'#a5d8ff':'#ffffff',len:.035})}mark(p.x,p.y-6,R0,'frost',2.5,1);fx.flash=Math.max(fx.flash,.12);break}
case 'chamas':sparkDir(tx,ty,a,.8,'#ffd43b',8,140);break;
case 'aura':mark(p.x,p.y,(p.auR||34)*.9,'burn',1.2);for(let i=0;i<16;i++){const b=i/16*6.28;flame(p.x+Math.cos(b)*8,p.y-4+Math.sin(b)*5,Math.cos(b)*60,Math.sin(b)*40-20,2.5,.5)}break;
case 'meteoro':mark(aim.x,aim.y,30,'rune',1);break;
case 'granizo':mark(aim.x,aim.y,40,'frost',3.5);break;
case 'raio':fx.flash=Math.max(fx.flash,.16);break;
case 'trovao':fx.flash=Math.max(fx.flash,.1);mark(p.x,p.y,40,'rune',1);break;
case 'lanca':sparkDir(tx,ty,a,.4,'#e7f5ff',6,160,.04);break;
case 'misseis':spark(tx,ty,'#f3d9fa',10,70);break}}
for(const k of Object.keys(CAST)){const f=CAST[k];CAST[k]=function(L,v,x){const x0=p.x,y0=p.y,r=f(L,v,x);if(r!==false)castFx(k,L,x0,y0);return r}}
// impacto em monstro: faíscas na cor do golpe
function hitFx(e,col){if(!col||!vis(e.x,e.y,20))return;col=hx(col);const y=ecy(e);spark(e.x,y,col,col==='#ff922b'?2:4,70);if(R()<.5)pulse(e.x,y,col,6+e.r*.4,.18,1)}
// ---- círculos: o corpo do mago muda com o domínio do elemento do ataque básico ----
// 2º: anel de luz nos pés. 3º: o elemento gira em volta do corpo. 4º: anel duplo, olhos e cajado acesos, e o chão reage.
// fase 0 = atrás do mago (chão e metade de trás), 1 = na frente.
const RUNAS=[[0,0,1,3],[-1,0,3,1],[-1,-1,2,2],[0,-1,1,2]];
function drawCirc(fase){const C=st.ci,k=st.bk;if(!(C>=2)||p.dg&&fase)return;const c=k==='a'?EL.a.c:EL[k].c,x=p.x,y=p.y,t=time,pul=.75+.25*Math.sin(t*3);
 cx.save();
 if(!fase){const an=(r,g,n,a)=>{cx.globalAlpha=a;cx.strokeStyle=c;cx.lineWidth=1;cx.beginPath();cx.ellipse(x,y,r,r*.42,0,0,7);cx.stroke();cx.fillStyle=c;for(let i=0;i<n;i++){const b=i/n*6.283+g,[ox,oy,w,h]=RUNAS[i%4];cx.fillRect(Math.round(x+Math.cos(b)*r+ox),Math.round(y+Math.sin(b)*r*.42+oy),w,h)}};
  cx.globalAlpha=.16*pul+(C>=4?.08:0);cx.fillStyle=c;cx.beginPath();cx.ellipse(x,y,C>=5?26:C>=4?18:12,C>=5?11:C>=4?7.5:5,0,0,7);cx.fill();
  an(12,t*.8,6,.75*pul);if(C>=4)an(18,-t*.6,8,.6*pul);if(C>=5)an(26,t*.4,12,.7*pul)}
 if(C>=3){const n=C>=5?9:C>=4?6:4;for(let i=0;i<n;i++){const b=i/n*6.283+t*(k==='r'?4:2.2),fr=Math.sin(b)>0;if(fr!==!!fase)continue;const mx=Math.round(x+Math.cos(b)*13),my=Math.round(y-11+Math.sin(b)*4+Math.sin(t*2+i*2)*5);
   cx.globalAlpha=.9;cx.fillStyle=c;
   if(k==='g'){cx.fillRect(mx,my-2,1,5);cx.fillRect(mx-1,my-1,3,3);cx.fillStyle='#fff';cx.fillRect(mx,my-1,1,2)}
   else if(k==='r'){if((t*12+i|0)%3){cx.fillRect(mx,my,2,1);cx.fillRect(mx+1,my+1,1,2);cx.fillRect(mx+2,my+2,2,1)}}
   else if(k==='f'){const j=(t*10+i|0)%2;cx.fillRect(mx-1,my,3,3);cx.fillRect(mx-j,my-2,2,2);cx.fillStyle='#ffe066';cx.fillRect(mx,my+j,1,2)}
   else{cx.fillRect(mx-1,my,3,1);cx.fillRect(mx,my-1,1,3);if(k==='n')cx.fillRect(mx,my+2,1,2);cx.fillStyle='#fff';cx.fillRect(mx,my,1,1)}}}
 cx.restore()}
// contorno aceso do 3º círculo em diante: a silhueta do mago na cor do elemento, um ponto para cada lado
const CTN=new Map();
function contorno(img,fl,w,h){const c=EL[st.bk].c,k=st.bk;let m=CTN.get(img);if(!m)CTN.set(img,m={});let s=m[k];if(!s){s=m[k]=mk(img.width,img.height);const g=s.getContext('2d');g.drawImage(img,0,0);g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(0,0,s.width,s.height)}
 cx.save();cx.globalAlpha=(st.ci>=4?.85:.5)+.15*Math.sin(time*5);cx.translate(Math.round(p.x),Math.round(p.y));if(fl)cx.scale(-1,1);for(const [a,b] of st.ci>=4?[[-1,0],[1,0],[0,-1],[-1,-1],[1,-1]]:[[-1,0],[1,0],[0,-1]])cx.drawImage(s,(-w/2|0)+a,(-h|0)+b,w,h|0);cx.restore()}
// anel que rompe quando o mago sobe de círculo; espera o menu fechar para a cena aparecer
function circTick(dt){if(st.ci>=4&&OPC.fx&&!p.dead&&!p.room&&R()<dt*7){const b=R()*6.28,r=8+R()*14;parts.push({x:p.x+Math.cos(b)*r,y:p.y+Math.sin(b)*r*.42,vx:0,vy:-14-R()*12,life:.7,max:.7,col:EL[st.bk].c,sz:1})}
 const q=p.brk;if(!q||p.dead||p.dg)return;if(!q.t){q.t=.01;q.i=0;const e=EL[q.k];banner(q.c+'º círculo de '+e.n+': '+CIRCN[q.c],q.k===st.bk?e.b.t[q.c-2]:'Seu '+e.b.n+' melhorou. Escolha o ataque básico na constelação');tone(300,1500,.9,'triangle',.06)}
 q.t+=dt;const c=EL[q.k].c;if(q.t>q.i*.16&&q.i<q.c+1){q.i++;pulse(p.x,p.y-4,c,18+q.i*14,.6,3);mark(p.x,p.y,14+q.i*5,'rune',1.4);burst(p.x,p.y-8,c,14,80,.8);spark(p.x,p.y-10,c,10,130);fx.flash=Math.max(fx.flash,.1)}
 if(q.t>1.2)p.brk=null}
function circLights(){if(!p||p.dead||!(st.ci>=2))return;const c=EL[st.bk].c;if(st.ci>=3)glow(p.x,p.y-9,16,c,.22+.06*Math.sin(time*4));
 if(st.ci>=4){if(p.ox)glow(p.ox,p.oy,10,c,.75);const d=p.dir||'d';if(d!=='u'&&!p.dg&&veste().fr){cx.globalAlpha=1;cx.fillStyle=c;for(const ex of d==='d'?[-3,1]:d==='r'?[2]:[-3])cx.fillRect(Math.round(p.x)+ex,Math.round(p.y)-(d==='d'?16:17),1,2)}}}
// ---- Lume arcano (passiva) e tochas ----
const TORCH_MIN=D.R.tocha_minutos,TORCH_PRICE=D.TORCH_PRICE; // uma tocha queima 3 horas do jogo (90 s)
function lumeR(){if(!p||!st.maxMp)return 40;return 30+26*Math.max(0,Math.min(1,p.mp/st.maxMp))+Math.min(18,(S.attr.wis||0)*1.5)}
function torchOn(){return S.tOn&&S.toch>0}
function toggleTorch(){if(state!=='play'||!p||p.dead)return;
if(S.tOn){S.tOn=0;say(p.x,p.y-24,'tocha apagada','#ffa94d');noise(.15,.05,800)}
else if(S.toch>0){S.tOn=1;say(p.x,p.y-24,'tocha acesa','#ffa94d');lightFx()}
else if(tiraItem('tocha')){S.toch=TORCH_MIN;S.tOn=1;say(p.x,p.y-24,'tocha acesa','#ffa94d');lightFx()}
else say(p.x,p.y-24,'sem tochas (a hospedaria vende)','#ffa94d');torchHud()}
function lightFx(){const [x,y]=torchXY();for(let i=0;i<8;i++)flame(x,y,R()*30-15,-20-R()*30,2,.4);noise(.3,.08,1800);tone(200,500,.25,'sawtooth',.02)}
function torchHud(){const b=$('qTocha');if(!b)return;const n=S.inv.tocha||0,on=torchOn();const t=on?'Tocha '+(Math.ceil(S.toch/6)/10).toString().replace('.',',')+' h':'Tocha '+n;if(b.textContent!==t)b.textContent=t;b.classList.toggle('on',on);b.disabled=!on&&!n&&!(S.toch>0)}
function torchXY(){const d=p.dir||'d',o={d:[-8,-9],u:[-8,-9],r:[-3,-9],l:[3,-9]}[d];return[p.x+o[0],p.y+o[1]]}
function drawTorch(){if(!torchOn()||p.dead)return;const [x0,y0]=torchXY(),x=x0|0,y=y0|0,f=(time*12|0)%3;
cx.fillStyle='#5c3b1e';cx.fillRect(x,y,1,7);cx.fillStyle='#2b1a10';cx.fillRect(x-1,y-1,3,2);
cx.fillStyle='#c92a2a';cx.fillRect(x-1,y-4,3,3);cx.fillStyle='#ff6b1a';cx.fillRect(x-1,y-4,3,2);cx.fillRect(x+(f===1?-1:f===2?1:0),y-5-(f===0?1:0),1,1+(f===0?1:0));
cx.fillStyle='#ffd43b';cx.fillRect(x,y-4,1,2);cx.fillStyle='#fff9db';cx.fillRect(x,y-3,1,1)}
function fxUpdate(dt){
for(const q of fx.sp){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=.9;q.vy*=.9;q.life-=dt}fx.sp=fx.sp.filter(q=>q.life>0);
for(const q of fx.fl){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=.92;q.vy=q.vy*.92-30*dt;q.life-=dt}fx.fl=fx.fl.filter(q=>q.life>0);
for(const q of fx.pu){q.life-=dt;q.r+=(q.max-q.r)*Math.min(1,dt*16)}fx.pu=fx.pu.filter(q=>q.life>0);
for(const q of fx.gh)q.life-=dt;fx.gh=fx.gh.filter(q=>q.life>0);
for(const q of fx.sc)q.life-=dt;fx.sc=fx.sc.filter(q=>q.life>0);
fx.flash=Math.max(0,fx.flash-dt);
// rastros dos projéteis
for(const b of pr){(b.tr||(b.tr=[])).push(b.x,b.y);if(b.tr.length>(b.lance?8:12))b.tr.splice(0,2);
 if(b.flame&&R()<.9)flame(b.x+R()*4-2,b.y+R()*4-2,b.vx*.15,b.vy*.15-10,2.5+R(),.32);
 if(b.seek===2&&R()<.5)fx.sp.push({x:b.x,y:b.y,vx:R()*30-15,vy:R()*30-15,life:.3,max:.3,col:'#f3d9fa',len:0});
 if(b.lance&&R()<.4)fx.sp.push({x:b.x,y:b.y,vx:R()*20-10,vy:R()*20-10+10,life:.4,max:.4,col:'#e7f5ff',len:0})}
// aura de fogo: labaredas subindo no anel
if(p&&p.aura>0&&R()<dt*40){const b=R()*6.28;flame(p.x+Math.cos(b)*p.auR,p.y-6+Math.sin(b)*p.auR*.7,0,-15,2+R()*1.5,.5)}
// zona de fogo do meteoro
for(const z of zs)if(z.kind==='fire'&&R()<dt*14){const b=R()*6.28,d=Math.sqrt(R())*z.r;flame(z.x+Math.cos(b)*d,z.y+Math.sin(b)*d*.6,0,-10,2,.5)}
 else if(z.kind==='hail'&&R()<dt*10){const b=R()*6.28,d=Math.sqrt(R())*z.r;pulse(z.x+Math.cos(b)*d,z.y+Math.sin(b)*d*.7,'#e7f5ff',5,.2,1)}
// meteoro: a pedra deixa um rastro de fogo e uma cratera
for(const m of mets){if(!m.done&&m.t<=.65){const k=m.t/.65;flame(m.x+60*k,m.y-200*k,R()*20-10,-R()*10,3+R()*2,.35)}
 if(m.done&&!m.fx){m.fx=1;mark(m.x,m.y,m.r*.75,'burn',6);pulse(m.x,m.y,'#ffd43b',m.r*1.3,.45,3);pulse(m.x,m.y,'#ff6b1a',m.r*.8,.3,2);spark(m.x,m.y,'#ffd43b',20,m.r*4);fx.flash=Math.max(fx.flash,.2)}}
// raios novos: faíscas onde caem
if(bolts.length>fx.nb)for(let i=fx.nb;i<bolts.length;i++){const b=bolts[i],q=b.pts[b.pts.length-1];spark(q[0],q[1],'#fff3bf',6,90);if(b.pts.length===2&&b.pts[0][1]<q[1]-90){pulse(q[0],q[1]+4,'#ffe066',18,.3,2);fx.flash=Math.max(fx.flash,.08)}}
fx.nb=bolts.length;
// tocha e Lume
if(S.tOn){S.toch-=dt*MINPS;if(R()<dt*6){const [x,y]=torchXY();fx.sp.push({x:x+R()*2-1,y:y-4,vx:R()*10-5,vy:-25-R()*15,life:.6,max:.6,col:'#ffa94d',len:0})}
 if(S.toch<=0){S.toch=0;S.tOn=0;banner('A tocha apagou',(S.inv.tocha||0)?'Acenda outra com T ou no botão Tocha':'Compre tochas na hospedaria');torchHud()}}
if((fx.hT+=dt)>.5){fx.hT=0;torchHud()}
if(!fx.tip&&nightK()>.6){fx.tip=1;if(!torchOn())banner('A noite caiu',(touchMode?'Toque em Tocha':'Aperte T')+' para acender uma tocha. Sem ela, só o Lume arcano do cajado ilumina.')}}
function fxGround(){for(const q of fx.sc){if(!vis(q.x,q.y,q.r))continue;const a=Math.min(1,q.life/q.l0*2,(q.l0-q.life)*6);
 if(q.kind==='burn'){cx.globalAlpha=a*.35;cx.fillStyle='#1a0f08';cx.beginPath();cx.ellipse(q.x,q.y,q.r,q.r*.6,0,0,7);cx.fill();cx.globalAlpha=a*.5;cx.fillStyle='#2b1a10';cx.beginPath();cx.ellipse(q.x,q.y,q.r*.55,q.r*.33,0,0,7);cx.fill()}
 else if(q.kind==='frost'){cx.globalAlpha=a*.22;cx.fillStyle='#d0ebff';cx.beginPath();cx.ellipse(q.x,q.y,q.r,q.r*q.ov,0,0,7);cx.fill();cx.globalAlpha=a*.6;cx.fillStyle='#fff';for(let i=0;i<10;i++){const b=i*2.4+q.x,d=q.r*(.25+(i*.37%1)*.7);cx.fillRect(q.x+Math.cos(b)*d|0,q.y+Math.sin(b)*d*q.ov|0,2,1)}}
 else{const k=1-q.life/q.l0;cx.globalAlpha=a*.8;cx.strokeStyle='#d0bfff';cx.lineWidth=1;cx.beginPath();cx.ellipse(q.x,q.y,q.r,q.r*.6,0,0,7);cx.stroke();cx.beginPath();cx.ellipse(q.x,q.y,q.r*.7,q.r*.42,0,0,7);cx.stroke();
  for(let i=0;i<6;i++){const b=i/6*6.28+k*2;cx.fillStyle='#e5dbff';cx.fillRect(q.x+Math.cos(b)*q.r*.85-1|0,q.y+Math.sin(b)*q.r*.51-1|0,2,2)}}}cx.globalAlpha=1;
// fantasmas do pulo arcano
for(const g of fx.gh){if(!g.img)continue;cx.save();cx.globalAlpha=g.life/g.l0*.5;cx.translate(Math.round(g.x),Math.round(g.y));if(g.fl)cx.scale(-1,1);cx.drawImage(g.img,-g.img.width/2|0,-g.img.height);cx.restore()}}
function fxLights(){if(!p||state==='title')return;for(const d of p.dom||[])light(d.x,d.y-6,d.r*1.1,.8);const nk=nightK();
const lr=lumeR();light(p.x,p.y-8,lr+Math.sin(time*3)*1.5,.92);if(p.ox&&!p.dead)light(p.ox,p.oy,16,.6);
if(torchOn()&&!p.dead){const [x,y]=torchXY(),f=Math.sin(time*13)*2+Math.sin(time*7.3)*2;light(x,y-3,100+f,.97)}
for(const q of fx.fl)light(q.x,q.y,10,.35);for(const q of fx.pu)light(q.x,q.y,q.r*1.4,.4*q.life/q.l0)}
function fxTop(){
circLights();if(state!=='title'){domLuz();clsTopo()}
// luz colorida: tochas e lampiões esquentam, o Lume puxa para a cor da pedra do cajado
const nk=nightK();if(nk>.05&&p&&state!=='title'){if(torchOn()&&!p.dead){const [x,y]=torchXY();glow(x,y-3,70+Math.sin(time*11)*3,'#ff922b',.22*nk)}
 for(const l of lamps)glow(l.x,l.y,l.v?24:40,'#ffa94d',.18*nk);if(p.ox&&!p.dead)glow(p.ox,p.oy,lumeR()*.6,STAFFS[S.staff].gem,.16*nk)}
// rastros
for(const b of pr){const t=b.tr;if(!t||t.length<4)continue;const n=t.length/2;for(let i=0;i<n-1;i++){const k=(i+1)/n;cx.globalAlpha=k*(b.flame?.25:.6);cx.fillStyle=i>n-3?b.c1:b.c2;const s=b.lance?2:b.basic?1+(k>.6):2;cx.fillRect(t[i*2]-s/2|0,t[i*2+1]-s/2|0,s,s)}}cx.globalAlpha=1;
// projéteis
for(const b of pr){const a=Math.atan2(b.vy,b.vx),c=Math.cos(a),s=Math.sin(a);
 if(b.seta||b.adaga||b.onda){clsTiro(b,c,s);continue}
 if(b.lance){glow(b.x,b.y,12,b.c2,.6);cx.strokeStyle=b.c2+'88';cx.lineWidth=5;cx.beginPath();cx.moveTo(b.x-c*12,b.y-s*12);cx.lineTo(b.x+c*4,b.y+s*4);cx.stroke();cx.strokeStyle=b.c1;cx.lineWidth=2;cx.beginPath();cx.moveTo(b.x-c*10,b.y-s*10);cx.lineTo(b.x+c*5,b.y+s*5);cx.stroke();
  cx.fillStyle='#fff';cx.beginPath();cx.moveTo(b.x+c*8,b.y+s*8);cx.lineTo(b.x+c*3-s*3,b.y+s*3+c*3);cx.lineTo(b.x+c*3+s*3,b.y+s*3-c*3);cx.fill();continue}
 if(b.dart){const q=b.big?1.5:1;glow(b.x,b.y,8*q,b.c2,.7);cx.strokeStyle=b.c2;cx.lineWidth=2*q;cx.beginPath();cx.moveTo(b.x-c*7*q,b.y-s*7*q);cx.lineTo(b.x+c*2,b.y+s*2);cx.stroke();cx.fillStyle='#fff';cx.beginPath();cx.moveTo(b.x+c*6*q,b.y+s*6*q);cx.lineTo(b.x-s*2*q,b.y+c*2*q);cx.lineTo(b.x+s*2*q,b.y-c*2*q);cx.fill();continue}
 if(b.wisp){const y=b.y+Math.sin(time*9+b.x*.1)*1.5,q=b.big?1.4:1;glow(b.x,y,12*q,b.c2,.8);glow(b.x,y,5*q,b.c1,.9);cx.fillStyle='#fff';cx.fillRect(b.x-1|0,y-1|0,2,3);continue}
 if(b.basic&&b.flame){const q=b.big?1.5:1;glow(b.x,b.y,15*q,'#ff6b1a',.8);glow(b.x,b.y,7*q,'#ffe066',1);cx.fillStyle='#fff9db';cx.beginPath();cx.arc(b.x,b.y,2*q,0,7);cx.fill();continue}
 if(b.flame){glow(b.x,b.y,14,'#ff6b1a',.7);glow(b.x,b.y,6,'#ffe066',.9);continue}
 const r=b.big?9:7;glow(b.x,b.y,r+Math.sin(time*30+b.x)*1,b.c2,.85);cx.fillStyle=b.c1;cx.fillRect(b.x-1.5|0,b.y-1.5|0,3,3);cx.fillStyle='#fff';cx.fillRect(b.x|0,b.y|0,1,1);
 if(b.seek>1){for(let i=0;i<2;i++){const q=time*14+i*3.14;cx.fillStyle='#f3d9fa';cx.fillRect(b.x+Math.cos(q)*4|0,b.y+Math.sin(q)*4|0,1,1)}}}
// esfera de raio: núcleo com arcos que estalam
for(const o of orbs){const r=4+Math.sin(time*20)*1;glow(o.x,o.y,r+10,'#ffe066',.8);cx.fillStyle='#fff9db';cx.beginPath();cx.arc(o.x,o.y,r*.6,0,7);cx.fill();
 cx.strokeStyle='#fff3bf';cx.lineWidth=1;for(let i=0;i<2;i++){let x=o.x,y=o.y;const b=R()*6.28;cx.beginPath();cx.moveTo(x,y);for(let k=0;k<3;k++){x+=Math.cos(b)*4+R()*4-2;y+=Math.sin(b)*4+R()*4-2;cx.lineTo(x,y)}cx.stroke()}}
// aura de fogo
if(p&&p.aura>0){glow(p.x,p.y-6,p.auR*1.1,'#ff6b1a',.18+.05*Math.sin(time*6));for(let i=0;i<12;i++){const a=time*4+i/12*6.28,x=p.x+Math.cos(a)*p.auR,y=p.y-6+Math.sin(a)*p.auR*.7;cx.fillStyle=i%2?'#ff8a2b':'#ffd43b';cx.fillRect(x-1|0,y-1|0,3,3)}}
// escudo arcano: bolha com runas girando
if(p&&p.sh>0&&!p.dead){const k=.45+.2*Math.sin(time*8);glow(p.x,p.y-10,18,'#9775fa',.25);cx.strokeStyle=`rgba(208,191,255,${k})`;cx.lineWidth=1.5;cx.beginPath();cx.ellipse(p.x,p.y-10,11,14,0,0,7);cx.stroke();
 for(let i=0;i<6;i++){const a=time*2+i/6*6.28,x=p.x+Math.cos(a)*11,y=p.y-10+Math.sin(a)*14;cx.fillStyle=Math.cos(a)>0?'#f3f0ff':'#9775fa';cx.fillRect(x-1|0,y-1|0,2,2)}}
// chamas, faíscas e pulsos
for(const q of fx.fl){if(!vis(q.x,q.y,6))continue;const k=1-q.life/q.max,c=FLC[Math.min(4,k*5|0)],r=q.r*(1-k*.5);cx.globalAlpha=k>.8?(1-k)*5:1;cx.fillStyle=c;cx.fillRect(q.x-r/2|0,q.y-r/2|0,Math.max(1,r|0),Math.max(1,r|0))}cx.globalAlpha=1;
for(const q of fx.sp){if(!vis(q.x,q.y,6))continue;cx.globalAlpha=Math.max(0,q.life/q.max);cx.strokeStyle=cx.fillStyle=q.col;if(q.len){cx.lineWidth=1;cx.beginPath();cx.moveTo(q.x,q.y);cx.lineTo(q.x-q.vx*q.len,q.y-q.vy*q.len);cx.stroke()}else cx.fillRect(q.x|0,q.y|0,1,1)}cx.globalAlpha=1;
for(const q of fx.pu){cx.globalAlpha=q.life/q.l0;cx.strokeStyle=q.col;cx.lineWidth=q.w;cx.beginPath();cx.ellipse(q.x,q.y,q.r,q.r*.75,0,0,7);cx.stroke()}cx.globalAlpha=1;
// raios com brilho e galhos
for(const b of bolts){const pts=[];b.pts.forEach((q,i)=>{if(!i){pts.push(q);return}const o=b.pts[i-1];for(let k=1;k<=5;k++){const t=k/5;pts.push([o[0]+(q[0]-o[0])*t+(k<5?R()*8-4:0),o[1]+(q[1]-o[1])*t+(k<5?R()*8-4:0)])}});
 for(const [w,c] of [[6,'#ffe06630'],[3,'#ffe06699'],[1,'#ffffff']]){cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();pts.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.stroke()}
 cx.strokeStyle='#fff3bf';cx.lineWidth=1;for(let i=2;i<pts.length-1;i+=3)if(R()<.5){let [x,y]=pts[i];cx.beginPath();cx.moveTo(x,y);for(let k=0;k<3;k++){x+=R()*12-6;y+=R()*12-4;cx.lineTo(x,y)}cx.stroke()}
 for(const q of b.pts)glow(q[0],q[1],14,'#ffe066',.6)}
// nuvem da tempestade
if(storms.length&&p){cx.globalCompositeOperation='source-over';for(let i=0;i<5;i++){const a=i/5*6.28+time*.4;cx.globalAlpha=.18;cx.fillStyle='#1c1f2b';cx.beginPath();cx.ellipse(p.x+Math.cos(a)*30,p.y-70+Math.sin(a)*8,26,10,0,0,7);cx.fill()}cx.globalAlpha=1;cx.globalCompositeOperation='lighter'}
// clarão
if(fx.flash>0){cx.globalAlpha=Math.min(.35,fx.flash*1.6);cx.fillStyle='#fff8e1';cx.fillRect(cam.x-10,cam.y-10,W+20,H+20);cx.globalAlpha=1}}

// ================= necromancia: o legado de Ladislau =================
// Só existe depois de derrotar Ladislau e estudar o grimório nas ruínas da torre (S.nec). Até lá, a constelação,
// o cajado e a relíquia ficam escondidos. As habilidades invocam aliados (al) que lutam sozinhos e somem com o tempo.
let al=[];const ALMAX=12,ALIMG={};
const necMul=()=>{const SF=STAFFS[S.staff]||STAFFS.aprendiz;return(1+vant('necro'))*(1+SKL.reduce((a,s)=>s.el==='n'?a+lv(s.id)*s.pas[0]:a,0)*.01)*(1+(SF.nec||0))*(S.art==='necro'?1.15:1)*(S.outfit==='necro'?1.25:1)};
const ALT=D.ALT;
function summon(type,n,L,o){const T=tierOf(L);for(let i=0;i<n;i++){if(al.length>=ALMAX){const old=al.reduce((a,b)=>a.life<b.life?a:b);old.life=0;al=al.filter(a=>a.life>0)}
 const a=i/n*6.28+R(),x=p.x+Math.cos(a)*18,y=p.y+Math.sin(a)*12;const lf=o.life*(S.outfit==='necro'?1.25:1);al.push(Object.assign({type,x,y,life:lf,max:lf,cd:R()*.5,dmg:o.dmg,f:1,ph:R()*6,T},o,{life:lf,max:lf}));burst(x,y-6,type==='gh'?'#d0bfff':'#69db7c',14,45,.5)}
 tone(140,70,.5,'sawtooth',.05);noise(.4,.08,600)}
// alvo das invocações: primeiro quem está golpeando o mago ou mordendo um aliado, depois o mais perto
function alTarget(a){const near=nearest(p.x,p.y,170);if(!near)return null;let b=null,bd=200;for(const e of en){if(e.dead||e.mode!=='chase'||!(e.atk||e.tA||e.tw>0))continue;const d=dist(a.x,a.y,e.x,e.y);if(d<bd){bd=d;b=e}}return b||nearest(a.x,a.y-6,200)||near}
function alUpdate(dt){if(!al.length)return;if(p.room||p.dead){al=[];return}
 for(const a of al){a.life-=dt;a.cd-=dt;const D=ALT[a.type],t=alTarget(a);let tx,ty,mv=1;
  if(t){const d=dist(a.x,a.y,t.x,t.y);tx=t.x;ty=t.y;if(a.type==='arq'){if(d<70){tx=a.x-(t.x-a.x);ty=a.y-(t.y-a.y)}else if(d<D.r)mv=0}else if(d<D.r)mv=0;
   if(d<D.r+4&&a.cd<=0){a.cd=D.cd;a.f=t.x<a.x?-1:1;
    if(a.type==='arq'){const an=Math.atan2(ecy(t)-(a.y-8),t.x-a.x);pr.push({x:a.x,y:a.y-8,vx:Math.cos(an)*210,vy:Math.sin(an)*210,dmg:a.dmg*cortMul(),pierce:0,life:.7,hits:new Set(),c1:'#d3f9d8',c2:a.burn?'#ff922b':'#69db7c',burn:a.burn,slow:a.gelo,arrow:1});tone(700,300,.06,'triangle',.02)}
    else{if(a.type==='ogro'){pulse(t.x,t.y,'#69db7c',34,.35,3);shake=Math.max(shake,2);noise(.2,.1,500);for(const o of en)if(o!==t&&!o.dead&&dist(o.x,o.y,t.x,t.y)<34+o.r)hurt(o,a.dmg*.5*cortMul(),'#69db7c',1)}hurt(t,a.dmg*cortMul(),a.type==='gh'?'#d0bfff':'#69db7c');if(a.type==='gh'){if(a.heal)p.hp=Math.min(st.maxHp,p.hp+a.dmg*.25*a.heal);t.slow=1;if(a.susto&&!t.boss&&!t.dead&&t.type!=='pylon')t.fz=Math.max(t.fz,.5)}a.atk=.18}}}
  else{const k=al.indexOf(a),an=k/Math.max(1,al.length)*6.28+time*.4;tx=p.x+Math.cos(an)*24;ty=p.y+Math.sin(an)*14;if(dist(a.x,a.y,tx,ty)<6)mv=0}
  if(a.atk>0)a.atk-=dt;if(a.hf>0)a.hf-=dt;
  if(mv){const dx=tx-a.x,dy=ty-a.y,d=Math.hypot(dx,dy)||1,sp=D.spd*(d>120&&!t?2:1),nx=a.x+dx/d*sp*dt,ny=a.y+dy/d*sp*dt;
   if(D.fly||!solidAt(nx,a.y))a.x=nx;if(D.fly||!solidAt(a.x,ny))a.y=ny;if(Math.abs(dx)>2)a.f=dx<0?-1:1;a.mv=1}else a.mv=0;
  if(dist(a.x,a.y,p.x,p.y)>260){a.x=p.x;a.y=p.y}
  if(a.life<=0){burst(a.x,a.y-6,a.type==='gh'?'#d0bfff':'#69db7c',10,40,.4);if(a.boom){for(const e of en)if(!e.dead&&dist(a.x,a.y,e.x,ecy(e))<40)hurt(e,a.dmg*2,'#d0bfff');rings.push({x:a.x,y:a.y-6,r:4,max:40,life:.35})}}}
 al=al.filter(a=>a.life>0)}
function alImg(a,fi){const D=ALT[a.type],k=a.type+fi,A=SA[D.base];if(ALIMG[k])return ALIMG[k];const src=A?fi>3?(SG[D.base]||{fr:[0,A.fr[1]]}).fr[1]:A.fr[fi]:SP[D.base];if(!src)return null;
 return ALIMG[k]=tint(src,a.type==='cav'?'#ffd43b':a.type==='gh'?'#9775fa':'#69db7c',a.type==='gh'?.35:.28)}
function drawAlly(a){const D=ALT[a.type],fi=a.atk>0?4:a.mv?(time*7+a.ph|0)%4:0,im=alImg(a,SA[D.base]?fi:0);if(!im)return;const sc=D.sc||1,w=im.width*sc,h=im.height*sc,fl=a.life<2?(time*12|0)%2?.35:.9:.9;
 cx.fillStyle='#0005';cx.beginPath();cx.ellipse(a.x,a.y,w*.3,2,0,0,7);cx.fill();cx.strokeStyle='#69db7c99';cx.lineWidth=1;cx.beginPath();cx.ellipse(a.x,a.y,w*.32+1,2.5,0,0,7);cx.stroke();
 cx.save();cx.globalAlpha=a.type==='gh'?fl*.7:fl;cx.translate(Math.round(a.x),Math.round(a.y+(a.type==='gh'?-4+Math.sin(time*3+a.ph)*2:0)));if(a.f<0)cx.scale(-1,1);cx.drawImage(a.hf>0?redOf(im):im,-w/2|0,-h|0,w,h);
 if(a.type==='arq'){cx.fillStyle='#8d6440';for(let i=0;i<11;i++)cx.fillRect(6+Math.round(Math.sin(i/10*Math.PI)*3),-h+8+i,1,1);cx.fillStyle='#e9ecef';cx.fillRect(6,-h+8,1,11)}
 cx.restore();cx.globalAlpha=1;
 if((time*4+a.ph|0)%2){cx.fillStyle=a.type==='gh'?'#d0bfff':'#69db7c';cx.fillRect(a.x-1|0,a.y-h-3|0,2,2)}}
// o que acontece no grimório depois da vitória: Ladislau, selado de novo, ensina sem querer
function studyGrimoire(){play([['n','Com o espírito de Ladislau trancado de novo no círculo, o grimório agora é só papel velho... quase.'],['am','Se for ler, leia só as invocações. A última página é dele. Nunca leia a última página.'],
 ['n','As letras verdes mostram como chamar os ossos do cemitério e os fantasmas da cripta para lutar ao seu lado.'],['mv','Isso... use o meu poder, aprendiz. Um dia você vai querer mais. E eu vou estar aqui.'],['eu','(Vou usar. Mas do meu jeito.)']],
 ()=>{S.nec=1;S.skillPts+=1;recompute();banner('Nova constelação: Necromancia','Menu > Habilidades · +1 ponto de habilidade');tone(120,60,.8,'sawtooth',.06);setTimeout(()=>unlockOutfit('necro'),2600);save()})}
function takeStaff(){if(S.own.includes('mares'))return;S.own.push('mares');play([['n','Encostado na parede, um cajado de madeira escura com uma pedra verde que brilha como vela de cemitério.'],['n','Amaro usou este cajado enquanto Ladislau mandava no corpo dele. Agora ele é seu.']],
 ()=>{banner('Cajado das Marés Mortas','Equipe em Menu > Equipamento');tone(300,900,.4,'triangle',.05);save()})}
// ================= desenho =================
const dark=mk(W,H),dg=dark.getContext('2d');
// luzes: carimbos de gradiente guardados por raio e força (antes criava um gradiente novo por luz a cada quadro)
const LST=new Map();
function lstamp(r,a){const k=r*128+(a*100|0);let c=LST.get(k);if(c)return c;if(LST.size>600)LST.clear();c=mk(r*2,r*2);const g=c.getContext('2d'),q=g.createRadialGradient(r,r,0,r,r,r);q.addColorStop(0,`rgba(0,0,0,${a})`);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,r*2,r*2);LST.set(k,c);return c}
function light(x,y,r,a){if(!litOn)return;x-=cam.x;y-=cam.y;r=Math.max(1,Math.round(r));if(x<-r||y<-r||x>W+r||y>H+r)return;dg.drawImage(lstamp(r,a),Math.round(x-r),Math.round(y-r))}
let litOn=1;
const vis=(x,y,m)=>x>cam.x-m&&x<cam.x+W+m&&y>cam.y-m&&y<cam.y+H+m+30;
function drawProp(o){const im=o.img,w=im.width,h=im.height,x=Math.round(o.x-w/2),y=Math.round(o.y-h);
const hid=h>30&&p&&state!=='title'&&p.y<o.y&&p.y>y+10&&Math.abs(p.x-o.x)<w/2-2;o.al=(o.al??1)+((hid?.45:1)-(o.al??1))*.15;cx.globalAlpha=o.al;
if(OBJ[o.k]&&/^arvore-\d/.test(o.k)){const a=h*.36|0,b=h*.62|0,k=Math.sin(time*1.1+o.x*.03+o.y*.05);cx.drawImage(im,0,b,w,h-b,x,y+b,w,h-b);cx.drawImage(im,0,a,w,b-a,x+(k>.75?1:0),y+a,w,b-a);cx.drawImage(im,0,0,w,a,x+(k>.2?1:k<-.75?-1:0),y,w,a)}
else cx.drawImage(im,x,y);
if(OBJ[o.k]&&o.k==='fonte')for(let i=0;i<10;i++){const t=(time*.9+i/10)%1,a=i*2.4,r=t*13;cx.fillStyle=i%3?'#a5d8ff':'#fff';cx.fillRect(o.x+Math.cos(a)*r|0,y+3-Math.sin(t*3.14)*5+t*t*(17+Math.sin(a)*4)|0,1,t>.6?2:1)}
if(OBJ[o.k]&&o.k==='casa-1')for(let i=0;i<4;i++){const t=(time*.22+i/4)%1,r=1+t*3.4|0;cx.globalAlpha=(1-t)*.45*o.al;cx.fillStyle='#ced4da';cx.fillRect(x+w*.78+Math.sin(t*5+i)*2+t*7-r/2|0,y-2-t*20|0,r+1,r)}
cx.globalAlpha=1}
const REDC=new WeakMap();function redOf(im){let r=REDC.get(im);if(!r){r=tint(im,'#ff3b3b',.55);REDC.set(im,r)}return r}
// vira só quando o alvo passa 3 pixels para o outro lado: antes tremia quando o mago ficava bem em cima ou embaixo
function viraM(e){const d=(e.mode==='chase'?p.x:e.tx)-e.x;if(e.vir===undefined||Math.abs(d)>3&&!(e.atk&&e.atk.ph==='s'))e.vir=d<0;return e.vir}
const RESP={slime:1,mush:1,skel:1,wolf:1,ogre:1,insepulto:1,lobisomem:1,golem:1,colosso:1},PULA={slime:3,mush:1};
function drawActor(o){
if(o.ally){drawAlly(o.ally);return}
if(o.img){drawProp(o);return}
if(o.vil){cx.fillStyle='#0006';cx.beginPath();cx.ellipse(o.x,o.y,VFR[o.v.n]?8:3,VFR[o.v.n]?2.5:1.5,0,0,7);cx.fill();
if(VFR[o.v.n]){const v=o.v;if(v.mv){const dx=v.tx-v.x,dy=v.ty-v.y;v.dir=Math.abs(dy)>Math.abs(dx)*1.1?(dy>0?'d':'u'):(dx<0?'l':'r')}
 else if(p&&!p.dead&&dist(v.x,v.y,p.x,p.y)<34){const dx=p.x-v.x,dy=p.y-v.y;v.dir=Math.abs(dy)>Math.abs(dx)?(dy>0?'d':'u'):(dx<0?'l':'r')}
 const d=v.dir||'d';let im=VFR[v.n][d==='d'?0:d==='u'?2:1][v.mv?[1,2,3,2][((time*6+v.n|0)%4+4)%4]:0];if(!v.mv)im=parado(im,v.n+v.x*.1,d==='d'&&OLHOSV[v.n<5?v.n:VARS[v.n][0]]);cx.save();cx.translate(Math.round(o.x),Math.round(o.y));if(d==='l')cx.scale(-1,1);cx.drawImage(im,-im.width/2|0,-im.height);if(v.guard)vSpear(v,im);if(v.gear)vGear(v,d,im);cx.restore();return}
cx.drawImage(o.vil,Math.round(o.x-o.vil.width/2),Math.round(o.y-o.vil.height+(o.mv?-Math.abs(Math.sin(time*10)):0)));return}
const isP=o===p;let resp=0,pulo=0,trem=0;if(isP&&state==='title')return;const e=o,O=isP?veste():null,A0=isP?null:SA[e.type];let A=A0;
let img=isP?O.spr:SP[e.type],flip=isP?p.face<0:viraM(e),fi=0;
if(isP&&O.fr){const atk=p.atkT>time;let dx=0,dy=0;if(atk){dx=aim.x-p.x;dy=aim.y-(p.y-8)}else if(p.moving){dx=p.dx;dy=p.dy}
 if(dx||dy)p.dir=Math.abs(dy)>Math.abs(dx)*1.1?(dy>0?'d':'u'):(dx<0?'l':'r');const d=p.dir||'d';
 passo(p,7.5);img=O.fr[d==='d'?0:d==='u'?2:1][heroiCol(atk,p.moving)];if(!atk&&!p.moving&&!p.gira)img=parado(img,0,d==='d'&&OLHOS[S.cls]);flip=d==='l'}
else if(A){const mv=passo(e,2+A.sw*escD(e.sc)*.12)>.02;
 const G=SG[e.type],D=G?.48:.3,busy=e.atkT>time,dp=dist(e.x,e.y,p.x,p.y),rg={skel:200,mush:170,ogre:400,lich:400,pylon:240,arcanista:200,primeiro:400}[e.type];
 if(e.cd>(e.lcd??e.cd)+.3){if(!busy)e.atkT=time+D*2/3}
 else if(!busy&&!p.dead&&(dp<e.r+12||(G&&rg&&dp<rg&&e.mode==='chase'&&e.cd>0&&e.cd<.16)))e.atkT=time+D;e.lcd=e.cd;
 const voa=e.type==='bat'||e.type==='ghost',fg=G?faseGolpe(e):-1;fi=voa?(time*(e.type==='bat'?11:7)+e.t|0)%4:mv||e.type==='pylon'||e.type==='lich'?((mv?e.pas:time*4)+e.t|0)%4:0;
 if(fg>=0||G&&e.atkT>time){fi=fg>=0?fg:Math.max(0,Math.min(2,3*(1-(e.atkT-time)/D)|0));A=G}
 img=A.fr[fi];if(A===A0&&!mv&&!voa&&fi===0&&!(e.fz>0)&&RESP[e.type]&&(time+e.t)%1.3<.6)resp=1;if(A===A0&&mv&&fi===0&&PULA[e.type])pulo=-PULA[e.type]}
const sc=isP?1:escD(e.sc),w=img.width*sc,h=img.height*sc,sw=(isP?(O.sw||img.width):A0?A0.sw:img.width)*sc;
let oy=pulo,sy=1;if(!isP){if(e.type=='slime'&&!e.fz&&!A){const s=Math.sin(e.t*5);oy=s>0?-s*4:0;sy=s>0?1:1+s*.12}if(e.type=='bat'||e.type=='grimorio')oy=-6+Math.sin(e.t*(e.type=='bat'?9:5))*2;if(e.type=='primeiro')oy=-3+Math.sin(e.t*2)*2;if(e.type=='lich')oy=-3+Math.sin(e.t*2)*2;if(e.type=='ghost')oy=-4+Math.sin(e.t*2.5)*2}else if(p.moving&&!O.fr)oy=Math.abs(Math.sin(time*12))*-1.5;
cx.fillStyle='#0006';cx.beginPath();cx.ellipse(e.x,e.y,sw*.38,2+sc,0,0,7);cx.fill();if(!isP&&e.mode==='chase'&&!e.dead){cx.strokeStyle=e.boss?'#ff6b6bcc':'#ff6b6b77';cx.lineWidth=1;cx.beginPath();cx.ellipse(e.x,e.y,sw*.4+1,2.5+sc,0,0,7);cx.stroke()}
if(isP&&p.dead){heroiCaido();return}if(isP){p.cai=0;if(p.moving&&p.atkT>time&&O.fr)oy=-((p.pas|0)%2)}
if(isP&&(p.mil||(p.inv>0&&(time*20|0)%2)))return;
let wnd=!isP&&((e.atk&&e.atk.ph==='w')||e.tw>0)&&(time*12|0)%2,src=isP?(p.hurtT>0?redOf(img):img):(e.hit>0||wnd)?(A?A.F[fi]:SP[e.type+'F']):e.fz>0?(A?A.I[fi]:SP[e.type+'I']):img,dh=h*sy;if(!isP){if(e.eco)src=ecoImg(src,e.eco);if(resp)src=respira(src);if(sc>1)src=amplia(src,sc);if(!(e.hit>0||wnd))e.ult={im:src,f:flip,w,h,oy,al:e.type==='ghost'?.65:e.minion?.8:1}}if(e.caido>0)dh*=e.caido<.5?.7:.38;if(isP&&p.agx)dh*=.8;if(isP){drawCirc(0);if(st.ci>=3&&!p.dg)contorno(src,flip,w,dh)}
const im2=isP&&p.atkT>time?impulso():null;if(im2){cx.save();cx.translate(im2[0],im2[1])}if(!isP&&e.atk&&e.atk.ph==='w'&&e.atk.t>e.atk.w*.6)trem=(time*30|0)%2;
if(isP)drawArma(0,flip);cx.save();if(isP&&p.invis>0)cx.globalAlpha=.35;else if(isP&&p.agx)cx.globalAlpha=.85;if(!isP&&e.mode==='ret')cx.globalAlpha=.5;if(!isP&&e.type==='ghost')cx.globalAlpha*=.55+.2*Math.sin(e.t*3);if(e.minion)cx.globalAlpha*=.8;cx.translate(Math.round(e.x)+trem,Math.round(e.y+oy));if(isP&&p.dg){const q=Math.min(3,p.dg.t/DG.t*4|0);cx.translate(0,-dh/2|0);cx.rotate(p.dg.rot*q*Math.PI/2);cx.translate(0,dh/2|0)}if(flip)cx.scale(-1,1);cx.drawImage(src,-w/2|0,-dh|0,w,dh|0);cx.restore();if(isP){p.lim=src;p.lfl=flip;drawArma(1,flip);if(im2)cx.restore();drawTorch();drawCirc(1)}
if(isP){if(O.fr){const d=p.dir||'d',k=p.atkT>time?1.5:1,T={d:[6,-15],u:[6,-15],r:[7,-15],l:[-7,-15]}[d];p.ox=p.x+T[0]*k;p.oy=p.y+T[1]-(k>1?5:0);if(p.pt&&S.cls!=='mago')[p.ox,p.oy]=p.pt}
 else{const a=Math.atan2(aim.y-(p.y-8),aim.x-p.x),hx=p.x+p.face*4,hy=p.y-Math.round(img.height*.3),ex=hx+Math.cos(a)*9,ey=hy+Math.sin(a)*9;cx.strokeStyle=(STAFFS[S.staff]||STAFFS.aprendiz).wood;cx.lineWidth=1.5;cx.beginPath();cx.moveTo(hx,hy+2);cx.lineTo(ex,ey);cx.stroke();cx.fillStyle=p.orb;cx.fillRect(ex-1.5|0,ey-1.5|0,3,3);p.ox=ex;p.oy=ey}}
else if(e.hp<e.max&&!e.boss){cx.fillStyle='#000a';const bh=A0?A0.fr[0].height*sc:h;cx.fillRect(e.x-6|0,e.y-bh-4|0,12,2);cx.fillStyle='#ff5c5c';cx.fillRect(e.x-6|0,e.y-bh-4|0,12*e.hp/e.max,2)}}
function draw(){
const sk=shake*(OPC.tre?1:0),sx=sk?(R()-.5)*sk|0:0,sy=sk?(R()-.5)*sk|0:0;
cx.save();cx.translate(sx-cam.x,sy-cam.y);
if(cena)cenaFundo();else cx.drawImage(bg,cam.x+OX,cam.y+OY,W,H,cam.x,cam.y,W,H);
for(const z of zs){cx.fillStyle=z.cor?z.cor:z.kind==='fire'?'rgba(255,110,40,.16)':'rgba(165,216,255,.14)';cx.beginPath();cx.ellipse(z.x,z.y,z.r,z.r*.7,0,0,7);cx.fill()}
for(const m of mets)if(!m.done&&m.t<=.65){const k=1-m.t/.65;cx.fillStyle=`rgba(255,80,40,${.15+k*.3})`;cx.beginPath();cx.ellipse(m.x,m.y,m.r*k,m.r*.6*k,0,0,7);cx.fill();cx.strokeStyle='#ff6b6b88';cx.beginPath();cx.ellipse(m.x,m.y,m.r,m.r*.6,0,0,7);cx.stroke()}
fxGround();mortosDesenha();drawDom();clsChao();furChao();drawTells();// marcas no chão (queimado, geada) ficam por baixo dos drops
for(const q of gems){if(!vis(q.x,q.y,8))continue;const b=Math.sin(time*6+q.x)*1|0,s=q.v>=25?3:q.v>=5?2:1;cx.fillStyle=q.v>=25?'#d0bfff':q.v>=5?'#ffd43b':'#66d9e8';cx.fillRect(q.x-s|0,q.y-2*s+b|0,2*s,4*s);cx.fillRect(q.x-2*s|0,q.y-s+b|0,4*s,2*s);cx.fillStyle='#fff';cx.fillRect(q.x|0,q.y-s+b|0,1,1)}
for(const q of loot){if(!vis(q.x,q.y,8))continue;const it=ITEMS[q.id],b=Math.sin(time*5+q.b)*1.5|0;cx.fillStyle='#0006';cx.fillRect(q.x-2|0,q.y+1|0,5,1);cx.fillStyle=it.c;if(it.nuc){cx.fillRect(q.x-1|0,q.y-5+b|0,3,6);cx.fillRect(q.x-2|0,q.y-3+b|0,5,2);cx.fillStyle='#fff';cx.fillRect(q.x|0,q.y-4+b|0,1,1)}else{cx.fillRect(q.x-2|0,q.y-4+b|0,5,4);cx.fillStyle='#000a';cx.fillRect(q.x-2|0,q.y+b|0,5,1)}}
if(cena)cenaChao();else{drawGlints();drawPlants();drawPages()}drawBossFx();if(p&&p.room)drawRoom();
const list=p?[p]:[];for(const o of cena?cena.props:props)if(vis(o.x,o.y,90))list.push(o);for(const e of en)if(vis(e.x,e.y,30))list.push(e);if(p&&p.room)roomActors(list);for(const a of al)if(vis(a.x,a.y,30))list.push({ally:a,x:a.x,y:a.y});if(!cena){const mata=lugar==='mata'&&state!=='title';for(const v of vils)if(!v.inside&&(!mata||v.post)&&vis(v.x,v.y,20))list.push({vil:v.img,x:v.x,y:v.y,mv:v.mv,v});if(!mata)villageDraw(list);if(!naVila()){visitaDesenha(list);casoDesenha(list);if(state!=='title')capimDesenha(list)}}if(!cena&&(lugar!=='mata'||state==='title')&&vis(MAYOR.x,MAYOR.y,20))list.push({vil:MAYOR.img,x:MAYOR.x,y:MAYOR.y,v:MAYOR});
list.sort((a,b)=>a.y-b.y);for(const o of list)drawActor(o);clsMeio();
if(p&&state!=='title')lugVeu();
for(const q of amb)if(q.t==='fog'){cx.globalAlpha=Math.min(1,q.life/q.max*2,(q.max-q.life)*2)*.09;cx.fillStyle=q.col;cx.beginPath();cx.ellipse(q.x,q.y,q.r,q.r*.6,0,0,7);cx.fill()}cx.globalAlpha=1;
if(state==='play'&&p){drawGuide();drawDodge();drawAim()}
if(p&&p.room)roomMask();
cx.restore();
// escuridão
// de dia o véu é quase transparente: pinta direto e pula a camada de luzes (economiza muito no celular)
const dkA=cena?cena.dk:p&&p.room?(RM().dk||.06):.08+.6*nightK();litOn=dkA>.12;
if(litOn){dg.globalCompositeOperation='source-over';dg.clearRect(0,0,W,H);dg.fillStyle=`rgba(4,10,26,${dkA})`;dg.fillRect(0,0,W,H);dg.globalCompositeOperation='destination-out';}
fxLights();
for(const l of lamps)light(l.x,l.y,(l.v?30:52)+Math.sin(time*7+l.x)*2,.85);for(const w of wins)light(w.x,w.y,20,.6);for(const q of glows)light(q.x,q.y,q.c?10:26,.5);if(nightK()>.3)PLANTS.forEach((q,i)=>{if(q.k==='flor'&&plantReady(i))light(q.x,q.y-6,12,.5)});light(FX,FY,40,.5);villageLights();if(!cena&&!naVila()){visitaLuz();casoLuz()}if(cena)cenaLuz();else roomLights();for(const a of al)light(a.x,a.y-8,14,.45);
for(const b of pr)light(b.x,b.y,28,.7);for(const b of ep)light(b.x,b.y,12,.4);for(const q of gems)light(q.x,q.y,10,.4);for(const q of loot)light(q.x,q.y-2,10,.45);for(const q of amb)if(q.t!=='fog')light(q.x,q.y,8,.35);
for(const m of mets){if(m.boom)light(m.x,m.y,m.r*2.4,.95);else if(m.t<=.65)light(m.x,m.y,m.r*.8,.4)}for(const o of orbs)light(o.x,o.y,34,.8);for(const z of zs)light(z.x,z.y,z.r*1.2,.35);if(p&&p.aura>0)light(p.x,p.y-6,p.auR*1.6,.7);for(const r of rings)light(r.x,r.y,r.r*1.5,.8);for(const b of bolts)for(const q of b.pts)light(q[0],q[1],30,.8);
for(const e of en)if(e.type==='lich'&&vis(e.x,e.y,40))light(e.x,ecy(e),36,.5);
if(litOn)cx.drawImage(dark,0,0);else{cx.fillStyle=`rgba(4,10,26,${dkA})`;cx.fillRect(0,0,W,H)}if(roomFade>0){cx.fillStyle=`rgba(0,0,0,${Math.min(1,roomFade/.3)})`;cx.fillRect(0,0,W,H)}
cx.save();cx.translate(sx-cam.x,sy-cam.y);
cx.globalCompositeOperation='lighter';
for(const z of ZONES)if(z.lock&&S.story<4&&vis(z.x,z.y,z.r+20)){for(let i=0;i<3;i++){cx.strokeStyle=`rgba(151,117,250,${.18+.12*Math.sin(time*3+i*2)})`;cx.lineWidth=2;cx.setLineDash([6,5]);cx.lineDashOffset=-time*14*(i%2?1:-1);cx.beginPath();cx.ellipse(z.x,z.y,z.r+10+i*3,(z.r+10+i*3)*.8,0,0,7);cx.stroke()}cx.setLineDash([])}
for(const q of parts){if(!vis(q.x,q.y,4))continue;cx.globalAlpha=Math.max(0,q.life/q.max);cx.fillStyle=q.col;cx.fillRect(q.x|0,q.y|0,q.sz,q.sz)}
for(const q of amb){if(q.t==='fog')continue;cx.globalAlpha=q.t==='fly'?Math.max(0,Math.sin(time*3+q.ph))*.9:Math.min(1,q.life/q.max*2)*.8;cx.fillStyle=q.col;cx.fillRect(q.x|0,q.y|0,1,1)}cx.globalAlpha=1;
for(const r of rings){cx.strokeStyle=`rgba(${r.col||'165,216,255'},${r.life*2})`;cx.lineWidth=3;cx.beginPath();cx.ellipse(r.x,r.y,r.r,r.r*(r.ov||.75),0,0,7);cx.stroke()}
fxTop();
for(const m of mets)if(!m.done&&m.t<=.65){const k=m.t/.65,fx=m.x+60*k,fy=m.y-200*k;cx.fillStyle='#ff6b1a88';cx.beginPath();cx.arc(fx,fy,7,0,7);cx.fill();cx.fillStyle='#ffd43b';cx.beginPath();cx.arc(fx,fy,3.5,0,7);cx.fill();if(state==='play')parts.push({x:fx,y:fy,vx:R()*20-10,vy:-R()*20,life:.3,max:.3,col:'#ff8a2b',sz:2})}
cx.globalCompositeOperation='source-over';drawRocks();
for(const b of ep){if(b.bone){cx.save();cx.translate(b.x,b.y);cx.rotate(b.a);cx.fillStyle='#e9ecef';cx.fillRect(-3,-1,6,2);cx.fillRect(-4,-2,2,4);cx.fillRect(2,-2,2,4);cx.restore()}else{cx.fillStyle=b.col;cx.beginPath();cx.arc(b.x,b.y,b.r||3,0,7);cx.fill();cx.fillStyle='#fff8';cx.fillRect(b.x-1|0,b.y-1|0,2,2)}}
cx.font='600 8px "Pixelify Sans",sans-serif';cx.textAlign='center';
if(state!=='title'&&!S.house&&vis(790,614,20)){cx.fillStyle='#4a2f1d';cx.fillRect(787,606,2,12);cx.fillStyle='#c92a2a';cx.fillRect(774,600,27,8);cx.fillStyle='#fff';cx.font='600 5px "Pixelify Sans",sans-serif';cx.fillText('VENDE-SE',788,606);cx.font='600 8px "Pixelify Sans",sans-serif'}
if(state!=='title')villageMarks();if(state!=='title'&&!cena&&!naVila()){visitaMarca();casoMarca()}furTopo();
if(state!=='title'&&(S.story===2||(S.story===3&&S.frag))&&vis(MAYOR.x,MAYOR.y,20)){const y=MAYOR.y-18+Math.sin(time*4)*2;cx.font='700 11px "Pixelify Sans",sans-serif';cx.fillStyle='#000';cx.fillText('!',MAYOR.x+1,y+1);cx.fillStyle='#ffd43b';cx.fillText('!',MAYOR.x,y);cx.font='600 8px "Pixelify Sans",sans-serif'}
if(state!=='title'&&vis(866,390,20)){const rd=S.q.some(qReady),m=rd?'✓':S.q.length<MAXQ?'!':'';if(m){const y=384+Math.sin(time*4)*2;cx.font='700 11px "Pixelify Sans",sans-serif';cx.fillStyle='#000';cx.fillText(m,867,y+1);cx.fillStyle=rd?'#8ce99a':'#ffd43b';cx.fillText(m,866,y)}cx.font='600 8px "Pixelify Sans",sans-serif'}
for(const t of txt){cx.globalAlpha=Math.min(1,t.life*2.5);cx.fillStyle='#000';cx.fillText(t.t,t.x+1,t.y+1);cx.fillStyle=t.col;cx.fillText(t.t,t.x,t.y)}cx.globalAlpha=1;
cx.restore();
if(state==='title')return;
if(cena)cenaHud();const boss=en.find(e=>e.boss&&e.mode==='chase');if(boss){const bw=Math.min(220,W*.5);cx.fillStyle='#000a';cx.fillRect(W/2-bw/2,42,bw,5);cx.fillStyle=boss.type==='lich'||boss.type==='primeiro'?'#9775fa':'#ff5c5c';cx.fillRect(W/2-bw/2,42,bw*boss.hp/boss.max,5);cx.fillStyle='#ffe3e3';cx.font='600 8px "Pixelify Sans",sans-serif';cx.textAlign='center';cx.fillText(boss.boss,W/2,39)}
if(p.prova){const q=p.prova,c=EL[q.k].c,bw=Math.min(200,W*.45),y=boss?58:42;cx.fillStyle='#000a';cx.fillRect(W/2-bw/2-1,y-1,bw+2,5);cx.fillStyle=c;cx.fillRect(W/2-bw/2,y,bw*Math.max(0,q.t/q.max),3);cx.font='600 8px "Pixelify Sans",sans-serif';cx.textAlign='center';const t=q.c+'º círculo · ecos '+q.m+'/'+q.tot+' · '+Math.ceil(q.t)+' s';const tw=cx.measureText(t).width+8;cx.fillStyle='#000b';cx.fillRect(W/2-tw/2,y-12,tw,10);cx.fillStyle='#fff3d6';cx.fillText(t,W/2,y-4)}
if(!touchMode&&state==='play'){const mx=mouse.x+cam.x,my=mouse.y+cam.y;cx.strokeStyle=en.some(e=>!e.dead&&e.mode!=='ret'&&dist(mx,my,e.x,ecy(e))<e.r+5)?'#ff6b6b':'#ffffffaa';const x=mouse.x|0,y=mouse.y|0;cx.strokeRect(x-2.5,y-2.5,5,5);cx.fillStyle='#fff';cx.fillRect(x,y,1,1)}}
const hudTx={};// números das barras: só mexe no DOM quando mudam
function hud(){if(!p||state==='title')return;$('hpI').style.width=Math.max(0,p.hp/st.maxHp*100)+'%';$('mpI').style.width=p.mp/st.maxMp*100+'%';
{const ht=Math.max(0,Math.ceil(p.hp))+' / '+st.maxHp,mt=Math.floor(p.mp)+' / '+st.maxMp;if(hudTx.h!==ht){hudTx.h=ht;$('hpT').textContent=ht}if(hudTx.m!==mt){hudTx.m=mt;$('mpT').textContent=mt}const lo=!p.dead&&p.hp<st.maxHp*.3;if(hudTx.l!==lo){hudTx.l=lo;$('hpB').classList.toggle('low',lo)}}$('xpI').style.width=(S.lvl>=MAXL?100:S.xp/need(S.lvl)*100)+'%';
S.eq.forEach((id,i)=>{const el=$('s_'+i);if(!el||!id)return;el.lastChild.style.height=Math.min(1,(cd[id]||0)/cdMax(id))*100+'%';el.classList.toggle('lo',p.mp<SKM[id].cost(lv(id))*st.costMul)});
clsHud();minimap();
if((hudT=(hudT||0)+1)%30===0){survHud();$('clock').textContent=clockTxt();$('clock').classList.toggle('nt',isNight())}
const ab=$('act'),sv=state==='play'&&spot;if(ab.hidden!==!sv)ab.hidden=!sv;if(sv&&ab.dataset.n!==spot.a){ab.dataset.n=spot.a;ab.innerHTML=(touchMode?'':'<kbd>Espaço</kbd> ')+spot.a}
if(touchMode)for(const b of TBS){const id=tbId(b);if(!id)continue;const s=SKM[id]||DGS,c=cd[id]||0,f=id==='base'?0:Math.min(1,c/cdMax(id));if(b.p!==f){b.p=f;b.style.setProperty('--p',f*100)}const t=id!=='base'&&c>.05?(c<1?c.toFixed(1):Math.ceil(c)):'';if(b.em&&b.em.textContent!=t){b.em.textContent=t;b.classList.toggle('cdn',!!t)}b.classList.toggle('lo',id!=='base'&&p.mp<s.cost(lv(id))*st.costMul)}}
const TBS=[...document.querySelectorAll('.tb')],tbId=b=>b.dataset.k==='fb'?'base':b.dataset.k==='dg'?'dodge':S.eq[+b.dataset.k];for(const b of TBS)b.em=b.querySelector('em');
function fit(){const f=$('frame'),a=f.clientWidth/Math.max(1,f.clientHeight);W=Math.max(288,Math.min(512,Math.round(H*a/2)*2));if(cv.width!==W){cv.width=W;dark.width=W;cx.imageSmoothingEnabled=false}}
fit();addEventListener('resize',fit);
// tela de título: câmera passeando pelo mapa
function titleTick(dt){time+=dt;const t=time*.04;cam.x=Math.max(WX0,Math.min(WW-W,720+Math.sin(t)*720-W/2));cam.y=Math.max(WY0,Math.min(WH-H,480+Math.sin(t*1.7)*500-H/2));
for(const e of en){e.t+=dt;const [vx,vy,s]=wander(e,dt);const k=e.type==='slime'?Math.max(0,Math.sin(e.t*5))*2.1:1;e.x+=vx*s*k*dt;e.y+=vy*s*k*dt}
villageTick(dt);
ambient(dt);for(const q of parts){q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt}parts=capParts(parts.filter(q=>q.life>0));if(R()<dt*10)parts.push({x:FX+R()*4-2,y:FY-(OBJ.fonte?25:12),vx:R()*16-8,vy:-20-R()*15,life:.6,max:.6,col:'#a5d8ff',sz:1})}
let last=performance.now();
// limita a 60 quadros por segundo: telas de 90/120 Hz gastavam o dobro de bateria e processador
let nextF=0;
let tPause=false; // só os testes (?debug) param o laço para simular quadros na mão
// Um erro num quadro não derruba o jogo: o próximo quadro já está pedido antes de tudo. Se o erro se repete por
// meio segundo seguido, a partida travou de verdade: salva, para e mostra o aviso com o botão de recarregar.
const FALHA_MAX=30;let falhas=0;
function loop(now){if(falhas>=FALHA_MAX)return;requestAnimationFrame(loop);if(tPause||now<nextF-2)return;
 try{quadro(now);falhas=0}catch(e){if(!falhas){console.error('Erro no quadro do jogo:',e);relata(e)}cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';if(++falhas>=FALHA_MAX)parou()}}
function parou(){let ok=false;try{ok=state!=='title'&&save();cloudPush(0,null,1)}catch(e){}$('falhaS').textContent=ok?'Seu progresso foi salvo.':'O progresso até o último salvamento está guardado.';$('falha').hidden=false;$('falhaB').focus()}
$('falhaB').onclick=()=>location.reload();
function quadro(now){nextF=Math.max(nextF+1000/60,now-4);const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;padPoll(dt);if(state==='play'){if(hstop>0)hstop-=dt;else update(dt);if(!cena&&R()<dt*10)parts.push({x:FX+R()*4-2,y:FY-(OBJ.fonte?25:12),vx:R()*16-8,vy:-20-R()*15,life:.6,max:.6,col:'#a5d8ff',sz:1})}else if(state==='title')titleTick(dt);else if(state==='cut'||state==='end'){time+=dt;cutTick(dt);for(const q of parts){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=.95;q.vy*=.95;q.life-=dt}parts=capParts(parts.filter(q=>q.life>0));for(const t of txt){t.y-=18*dt;t.life-=dt}txt=txt.filter(t=>t.life>0);for(const e of en)e.t+=dt;shake=Math.max(0,shake-dt*20)}tickBanner(dt);if(!COVER[state]){draw();hud()}}
// telas que cobrem o jogo: o mundo fica parado e não precisa ser redesenhado (alivia o celular)
const COVER={carga:1,menu:1,guild:1,shop:1,place:1,map:1};

