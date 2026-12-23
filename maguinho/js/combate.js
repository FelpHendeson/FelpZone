// Crônicas do Herói das Alagoas: estado da partida, ajudantes, magias, esquiva e mira.
// Parte do jogo dividido em arquivos (Fase 1, E7). Os arquivos de js/ carregam em ordem no index.html e
// dividem o mesmo escopo global; o game.js, por último, dá a partida.
// ================= estado da partida =================
let state='title',p=null,cd,en=[],pr=[],ep=[],gems=[],parts=[],txt=[],bolts=[],rings=[],mets=[],amb=[],zs=[],orbs=[],storms=[],waves=[],ebombs=[],vicT=0,vils=[],time=0,shake=0,area='',saveT=0;
const cam={x:FX-W/2,y:FY-H/2},aim={x:0,y:0},mouse={x:W/2,y:H/2,down:false},keys={},joy={x:0,y:0};
const touchMode=matchMedia('(pointer:coarse)').matches||/[?&]toque\b/.test(location.search);if(touchMode)document.body.classList.add('tm');
let atkHeld=false,aimInd=null;
function renderSlots(){$('slots').innerHTML=S.eq.map((id,i)=>{const s=id&&SKM[id];return `<div class="slot${s?'':' lk'}" id="s_${i}" style="--c:${s?EL[s.el].c:'#4d5b5a'}"><b>${padOn?(L=>[L.X,L.Y,L.LB,L.RB][i])(PL()):SLOTK[i]}</b><small>${s?s.sh:'vazio'}</small><div class="cd"></div></div>`}).join('');
for(const b of TBS){if(b.dataset.k==='fb'||b.dataset.k==='dg'||b.dataset.k==='ag')continue;const s=SKM[S.eq[+b.dataset.k]];b.hidden=!s;if(s){b.style.setProperty('--c',EL[s.el].c);b.querySelector('span').textContent=s.sh}}}
function newRun(){cenaZera();p={x:FX+30,y:FY+6,hp:1,mp:1,inv:1,face:1,orb:'#9775fa',dead:0,dx:1,dy:0,chain2:0,bn:0,sh:0,shT:0,aura:0,auT:0};
cd={};loot=[];spot=null;en=[];pr=[];ep=[];gems=[];parts=[];txt=[];bolts=[];rings=[];mets=[];amb=[];zs=[];orbs=[];storms=[];waves=[];ebombs=[];vicT=0;area='';bq.length=0;bT=0;fxReset();
vils=initVillage();
for(const z of [...ZONES,...NZONES]){z.t=0;for(let i=0;i<zmax(z);i++)spawn(z,ztype(z))}}
const ztype=z=>isNight()&&z.nt?z.nt:z.type,zmax=z=>z.type==='lich'?(S.story===4||S.rit?1:0):z.night?(isNight()?z.max:0):(!isNight()&&z.dmax?z.dmax:z.max);
// ================= ajudantes =================
const ecy=e=>e.y-e.h/2;
const rectSlow=(x,y)=>solids.some(s=>x>s.x-4&&x<s.x+s.w+4&&y>s.y-2&&y<s.y+s.h+2);
// rectAt é chamado por monstro a cada quadro (desvio de obstáculos): guarda o resultado numa grade de 3 px (0 = não sabe, 1 = livre, 2 = sólido)
const RG=3,RGW=Math.ceil(CW/RG),RGH=Math.ceil(CH/RG);let rgrid=null,rgN=-1;
const rectAt=(x,y)=>{if(x>CENX0)return cenaSolid(x,y);const i=((x-WX0)/RG)|0,j=((y-WY0)/RG)|0;if(i<0||j<0||i>=RGW||j>=RGH)return rectSlow(x,y);if(rgN!==solids.length){rgrid=new Uint8Array(RGW*RGH);rgN=solids.length}const k=j*RGW+i;let v=rgrid[k];if(!v){v=rectSlow(i*RG+WX0+RG/2,j*RG+WY0+RG/2)?2:1;rgrid[k]=v}return v===2};
const barrierAt=(x,y)=>S.story<4&&ZONES.some(z=>z.lock&&dist(x,y,z.x,z.y)<z.r+10);
const solidAt=(x,y)=>rectAt(x,y)||isWater(x,y)||barrierAt(x,y);
// limite de partículas vivas (efeitos completos / reduzidos): acima dele, as mais velhas saem primeiro
const PMAX=700,PMAX_LEVE=220,capParts=a=>{const m=OPC.fx?PMAX:PMAX_LEVE;if(a.length>m)a.splice(0,a.length-m);return a};
function burst(x,y,col,n,sp,life){if(!OPC.fx)n=Math.ceil(n/3);for(let i=0;i<n;i++){const a=R()*6.28,s=R()*(sp||60);parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:(life||.5)*(.5+R()*.5),max:life||.5,col,sz:R()<.3?2:1})}}
function say(x,y,t,col){txt.push({x,y,t,col:col||'#fff',life:.8})}
const bq=[];let bT=0;
function banner(t,s){if(bq.length&&bq[bq.length-1][0]===t)return;bq.push([t,s])}
function tickBanner(dt){if(bT>0){bT-=dt;if(bT<=.3)$('banner').classList.remove('on');if(bT>0)return}if(!bq.length)return;const [t,s]=bq.shift(),b=$('banner');b.textContent=t;if(s){const m=document.createElement('small');m.textContent=s;b.append(m)}b.classList.add('on');bT=2.4}
function zrand(z,k){if(z.sala)return cenaPonto(z);for(let i=0;i<24;i++){const a=R()*6.28,d=Math.sqrt(R())*k,x=z.x+Math.cos(a)*d*z.rx,y=z.y+Math.sin(a)*d*z.ry;if(zd(z,x,y)<k&&!isWater(x,y)&&!nearTown(x,y)&&!rectAt(x,y)&&x>WX0+8&&x<WW-8&&y>WY0+20&&y<WH-6)return[x,y]}return[z.x,z.y]}
function spawn(z,type,x,y){type=type||z.type;const T=TYPES[type];let hm=null;if(x===undefined){let k=0;const N=z.nests||[];do{if(N.length&&(T.boss||R()<.65||k>7)){hm=N[R()*N.length|0];const a=R()*6.28,d=T.boss?0:R()*(hm[3]||30);x=hm[0]+Math.cos(a)*d;y=hm[1]+Math.abs(Math.sin(a))*d*.7}else{hm=null;[x,y]=zrand(z,z.night||type==='bat'?1.3:1.2)}}while(!T.boss&&((p&&dist(x,y,p.x,p.y)<110)||isWater(x,y))&&++k<12)}
if(hm&&p&&vis(x,y,10))burst(x,y-4,'#868e96',8,30,.5);const e={type,z,hm:hm||(z.nests&&z.nests.length?z.nests.reduce((a,b)=>dist(x,y,a[0],a[1])<dist(x,y,b[0],b[1])?a:b):[z.x,z.y]),x,y,hp:T.hp*lvM(z,T)*DF().hp,max:T.hp*lvM(z,T)*DF().hp,spd:T.spd*(T.boss?1:(DF().spd||1)),dmg:T.dmg*(T.boss||T.fixed?1:1+.07*((z.lv||1)-1)),xp:T.xp,col:T.col,boss:T.boss,sc:T.sc,h:(SPA[type]||SP[type].height)*T.sc,r:(SPW[type]||SP[type].width)*T.sc/2-1,t:R()*9,hit:0,fz:0,slow:0,cd:1.5+R()*2,mode:'idle',tx:x,ty:y,wt:R()*3};en.push(e);return e}
const lvM=(z,T)=>T.boss||T.fixed?1:1+.08*((z.lv||1)-1); // chefes e cristais (fixed) não crescem com o nível do habitat
function aggro(e){if(e.mode==='chase'||p.dead)return;if(BINFO[e.type]&&!S.bs[e.type]){S.bs[e.type]=1;banner('Nova criatura no bestiário',bName(e.type)+' · veja no mapa (M), aba Bestiário')}e.mode='chase';say(e.x,e.y-e.h-6,'!','#ffd43b');callPack(e);
for(const o of en)if(o!==e&&o.z===e.z&&o.mode==='idle'&&dist(o.x,o.y,e.x,e.y)<70){o.mode='chase';say(o.x,o.y-o.h-6,'!','#ffd43b')}
if(e.type==='ogre')banner('O Ogro acordou!','Fuja para longe e ele volta ao covil');if(e.type==='lich')banner('Ladislau do Jaraguá, o Arquimago','"Um aprendiz ousa entrar na minha torre?"')}
function unlockOutfit(k){if(S.outfits.includes(k))return;S.outfits.push(k);banner('Nova roupa: '+OUTFITS[k].n,'Vista no menu, aba Roupas');tone(500,1500,.5,'triangle',.05)}
function gainXp(v){if(S.lvl>=MAXL)return;S.xp+=v;let up=0;while(S.lvl<MAXL&&S.xp>=need(S.lvl)){S.xp-=need(S.lvl);S.lvl++;S.skillPts++;S.attrPts+=2;up=1}
if(S.lvl>=MAXL)S.xp=0;if(!up)return;recompute();p.hp=st.maxHp;p.mp=st.maxMp;$('lvl').textContent=S.lvl;banner('Nível '+S.lvl+'!','+1 ponto de habilidade e +2 de atributo');burst(p.x,p.y-8,'#ffd43b',40,90,.8);tone(400,1200,.4,'triangle',.06);if(S.lvl>=12)unlockOutfit('gelo');save()}
// espaço pessoal: raio do desenho atual do monstro + metade do mago, para não ficarem por cima dele
const egap=e=>{if(e._gs===e.sc&&e._gr===e.r)return e._gv;const A=SA[e.type],v=Math.max(e.r,((A&&A.sw)||SP[e.type].width)*e.sc/2-1)+6;if(A){e._gs=e.sc;e._gr=e.r;e._gv=v}return v};
function knock(e,f){const dx=e.x-p.x,dy=ecy(e)-(p.y-7),l=Math.hypot(dx,dy)||1;e.kx=dx/l*f;e.ky=dy/l*f}
function hurt(e,d,col,nk){if(e.dead)return;d*=(S.hun<25?.85:1)*((S.bk[e.type]||0)>=BK[2]?1.1:1);if(e.mode==='ret'){say(e.x,ecy(e)-6,'imune','#adb5bd');return}const sup=furGolpe(e,nk);if(sup){d*=sup;furFx(e)}else aggro(e);if(e.selo){if(R()<.3)say(e.x,ecy(e)-10,'selado','#d0bfff');return}if(e.type==='lich'&&en.some(o=>o.type==='pylon'&&!o.dead)){if(R()<.3)say(e.x,ecy(e)-10,'escudo','#d0bfff');return}if(!nk)d*=reage(e,d,col);if(e.fragil>time)d*=1.2;if(domEm('dominio'))d*=1.25;d*=clsMul(e,nk);if(e.boss){const m=bossMul(e);d*=m;if(m>1&&R()<.15)say(e.x,ecy(e)-14,'crítico!','#ffe066')}e.hp-=d;e.hit=.09;ordCura(e,d);hitFx(e,col);if(!nk&&!e.boss&&e.type!=='pylon')knock(e,TYPES[e.type].kb||120);say(e.x+(R()*6-3),ecy(e)-6,Math.round(d),col);
if(e.hp<=0)kill(e);else if(sup)aggro(e)}
function kill(e){if(levantaDeNovo(e))return;e.dead=1;morre(e);if(e.eco&&p.prova)p.prova.m++;burst(e.x,ecy(e),e.col,e.boss?70:12,e.boss?130:50);tone(e.boss?120:300,e.boss?40:80,e.boss?.6:.15,'square',.04);if(e.minion)return;
 if(e.cacador)cacadorCaiu(e);casoMorto(e);
 if(S.outfit==='necro'&&S.nec&&!e.boss&&!p.room&&dist(e.x,e.y,p.x,p.y)<140&&R()<.2){const L=Math.max(1,lv('esqueletos'));summon('sk',1,L,{life:10+L*.5,dmg:dmS('esqueletos',L)*necMul()*.8});const a=al[al.length-1];if(a){a.x=e.x;a.y=e.y}say(e.x,e.y-18,'levanta!','#69db7c')}
S.kills++;$('kills').textContent=S.kills;bestKill(e.type);dropLoot(e);questKill(e.type);hudInfo();const df=S.lvl-((e.z&&e.z.lv)||1),xpP=df<=3?1:Math.max(.1,1-.2*(df-3));if(xpP<1&&!xpWarn){xpWarn=1;banner('Pouca experiência aqui','Monstros bem abaixo do seu nível ensinam pouco: procure habitats mais perigosos no mapa (M)')}let n=Math.round(e.xp*st.xpMul*DF().xp*xpP);while(n>=25){gems.push({x:e.x+R()*24-12,y:e.y-3+R()*12-6,v:25});n-=25}while(n>=5){gems.push({x:e.x+R()*16-8,y:e.y-3+R()*8-4,v:5});n-=5}while(n-->0)gems.push({x:e.x+R()*10-5,y:e.y-3+R()*6-3,v:1});
if(e.duelo){venceuDuelo(e);return}
if(e.boss){shake=9;const k=e.type,first=!S.bosses[k];S.bosses[k]++;if(first)ganhaFama(20);e.z.t=e.z.resp||7;
if(k==='ogre'){banner('Ogro derrotado!',first?'+2 pontos de habilidade':'Ele volta ao covil daqui a pouco');if(first)S.skillPts+=2;unlockOutfit('fogo');waves=[];ebombs=[];if(S.story===3&&!S.frag){S.frag=1;banner('Fragmento do selo','Leve ao prefeito na praça da vila');hudInfo()}}
if(k==='lich'){for(const m of en)if(m.minion&&!m.dead){m.dead=1;burst(m.x,ecy(m),'#b197fc',10,40)}banner('Ladislau caiu!',first?'+3 pontos de habilidade':'O círculo da torre vai se recarregar');if(first)S.skillPts+=3;else if(!S.own.includes('necro')){S.own.push('necro');setTimeout(()=>banner('Relíquia de Ladislau','O amuleto do arquimago caiu no círculo. Equipe em Menu > Equipamento'),1600)}unlockOutfit('raio');ep=[];ebombs=[];S.ritT=S.time;S.rit=0;if(S.story<6)vicT=2.5}
if(k==='primeiro')venceuPrimeiro(first);
refreshDot();save()}}
function nearest(x,y,max,skip){let b=null,bd=max;for(const e of en){if(e.dead||e.mode==='ret'||(skip&&skip.has(e))||(cena&&e.mode==='idle'&&!cenaVe(e.z)))continue;const d=dist(x,y,e.x,ecy(e));if(d<bd){bd=d;b=e}}return b}
let hitLog=null; // só os testes: soma o dano recebido por origem (contato, projétil, área, onda)
function hit(d,src,ex,ey){if(p.dgI>0&&!p.dead){dodged();return}if(p.inv>0||p.dead||state!=='play')return;if(hitLog){const k=src||'outro';hitLog[k]=(hitLog[k]||0)+d*st.dmgTaken*DF().dmg*1.35}d*=st.dmgTaken*DF().dmg*1.35;p.inv=DF().inv;d=clsDefende(d,ex,ey);if(d<0)return;
if(p.sh>0){const a=Math.min(p.sh,d);p.sh-=a;d-=a;if(p.shR==='b')p.mp=Math.min(st.maxMp,p.mp+a*.5);burst(p.x,p.y-7,'#d0bfff',10,50,.3);tone(900,600,.1,'triangle',.04);if(p.sh<=0)shBreak();if(d<=0)return}
p.hp-=d;levanta();shake=4;p.hurtT=.25;burst(p.x,p.y-7,'#ff5c5c',14,60,.4);tone(200,90,.2,'square',.06);
if(ex!=null){const a=Math.atan2(p.y-ey,p.x-ex),k=src==='golpe'?10:4;for(let i=k;i>0;i-=2){const nx=p.x+Math.cos(a)*i,ny=p.y+Math.sin(a)*i;if(!solidAt(nx,ny)){p.x=nx;p.y=ny;break}}}
if(src==='golpe'||d>=st.maxHp*.12)hstop=Math.max(hstop,.07)}
function shBreak(){p.sh=0;p.shT=0;const A=p.shR==='a';if(!p.shB&&!A)return;const R0=A?90:60;rings.push({x:p.x,y:p.y-6,r:4,max:R0,life:.4,col:'208,191,255'});
for(const e of en)if(!e.dead&&dist(p.x,p.y,e.x,e.y)<R0){hurt(e,dm(lv('escudo'),14,1.2)*(A?2:1),'#d0bfff');if(!e.boss){const a=Math.atan2(e.y-p.y,e.x-p.x);e.x+=Math.cos(a)*28;e.y+=Math.sin(a)*28}}noise(.3,.12,2500)}
function ignite(e,d){if(e.dead)return;e.burn=2;e.bd=Math.max(e.bd||0,d*.3)}
// ================= magias =================
function aimDir(v){if(v&&(v.x||v.y)){const l=Math.hypot(v.x,v.y);return[v.x/l,v.y/l]}const dx=aim.x-p.x,dy=aim.y-(p.y-8),l=Math.hypot(dx,dy)||1;return[dx/l,dy/l]}
// cores e velocidade do ataque básico: o Orbe segue o artefato e a roupa; os dos outros elementos têm as suas
function baseO(){const ar=S.art,b=EL[st.bk||'a'].b;if(st.bk&&st.bk!=='a')return{c1:b.c1,c2:b.c2,spd:b.spd};return ar?{fogo:{c1:'#ffd43b',c2:'#ff6b1a',spd:200},gelo:{c1:'#f1f9ff',c2:'#74c0fc',spd:190,slow:1},raio:{c1:'#fff9db',c2:'#ffe066',spd:290},arcano:{c1:'#f3d9fa',c2:'#be4bdb',spd:220},necro:{c1:'#d3f9d8',c2:'#69db7c',spd:210}}[ar]:OUTFITS[S.outfit].shot}
function shot(a,o){pr.push(Object.assign({x:p.x+Math.cos(a)*8,y:p.y-8+Math.sin(a)*8,vx:Math.cos(a)*(o.spd||200),vy:Math.sin(a)*(o.spd||200),pierce:0,life:1.1,hits:new Set()},o))}
const CAST={
esqueletos(L){const T=tierOf(L),x=S.art==='necro'?1:0;const q=ramo('esqueletos'),n=2+(T>=1)+(T>=2)+x,el=q==='b';summon('sk',el?Math.ceil(n/2):n+(q==='a'?2:0),L,{life:(15+L*.6)*(el?1.5:1),dmg:dmS('esqueletos',L)*necMul()*(el?2.5:1),boom:T>=2});if(T>=3)summon('cav',1,L,{life:15+L*.6,dmg:dmS('esqueletos',L)*necMul()*2.2})},
arqueiros(L){const T=tierOf(L),x=S.art==='necro'?1:0;const q=ramo('arqueiros');summon('arq',1+(T>=1)+(T>=3?2:0)+x+(q==='a'?1:0),L,{gelo:q==='b'?1:0,life:16+L*.6,dmg:dmS('arqueiros',L)*necMul(),burn:T>=2})},
fantasmas(L){const T=tierOf(L),x=S.art==='necro'?1:0;summon('gh',2+(T>=1)+x,L,{life:12+L*.5,dmg:dmS('fantasmas',L)*necMul(),heal:(T>=2?1:0)+(ramo('fantasmas')==='a'?1:0),susto:ramo('fantasmas')==='b'?1:0,boom:T>=3})},
base(L){const ar=S.art,o=baseO(),a0=Math.atan2(aim.y-(p.y-8),aim.x-p.x),T=tierOf(L),k=st.bk,C=st.ci;
 // o que é só do elemento escolhido; os efeitos do artefato somam com qualquer um
 const x={a:{mana:C>=2?.5:0,kb:C>=4?1:0},f:{burn:1,flame:1,life:1.3,expl:C>=4?34:C>=2?22:0},g:{slow:1,dart:1,life:.75,frzP:C>=4?.15:0},n:{seek:3,wisp:1,life:2.2,soul:C}}[k]||{},el=k==='a';
 if('ecsq'.includes(k)){golpeClasse(a0,o);p.orb=o.c2;return}
 if(k==='r'){sparkHit(a0,o);p.orb=o.c2;return}
 for(let i=0;i<st.atkN;i++)shot(a0+(i-(st.atkN-1)/2)*(k==='n'?.5:k==='g'?.07:.16),{spd:o.spd,dmg:st.atk,pierce:st.pierce,c1:o.c1,c2:o.c2,slow:o.slow,basic:1,big:C>=4||(el&&(S.outfit==='fogo'||ar==='fogo'||T>=2)),seek:st.seek?1:0,burn:ar==='fogo',frz:ar==='gelo',zap:ar==='raio',mana:ar==='arcano'?1:0,leech:ar==='necro'||S.outfit==='necro'?1:0,spark:T>=3?TIERC[3]:0,...x,pierce:st.pierce+(k==='g'&&C>=2?1:0),mana:(ar==='arcano'?1:0)+(x.mana||0)});
 p.orb=o.c2;const [f0,f1,w]={f:[300,120,'sawtooth'],g:[1300,500,'triangle'],n:[420,640,'sine']}[k]||[S.outfit==='raio'?900:520,180,S.outfit==='gelo'?'triangle':'sawtooth'];tone(f0,f1,.09,w,.022)},
pulo(L,v){const T=tierOf(L),x0=p.x,y0=p.y,q=ramo('pulo'),cheia=SKM.pulo.cd(L)*(1-st.cdr);
 if(p.volta){const o=p.volta;p.volta=null;burst(x0,y0-6,'#d0bfff',18,50,.4);p.x=o.x;p.y=o.y;burst(p.x,p.y-6,'#d0bfff',18,50,.4);p.inv=Math.max(p.inv,.35);tone(1200,300,.15,'sine',.05);return Math.max(.3,cheia-(3-o.t))}
 blink(v,70+L*3);p.inv=Math.max(p.inv,T>=1?.8:.35);if(T>=2||q==='a')arcBoom(x0,y0,L,q==='a'?2:1);if(T>=3)arcBoom(p.x,p.y,L);
 if(q==='b'){p.volta={x:x0,y:y0,t:3,cd:cheia};return .3}},
misseis(L){const T=tierOf(L),q=ramo('misseis'),n0=3+(T>=1)+(T>=2)+(T>=3?2:0),n=q==='a'?n0+3:q==='b'?Math.ceil(n0/2):n0,a0=Math.atan2(aim.y-(p.y-8),aim.x-p.x);for(let i=0;i<n;i++)shot(a0+(i-(n-1)/2)*.45,{spd:T>=2?190:150,dmg:dmS('misseis',L)*(q==='a'?.8:q==='b'?2:1),big:q==='b',kf:q==='b'?260:0,life:2.2,c1:'#f3d9fa',c2:'#be4bdb',seek:2});p.orb='#be4bdb';tone(700,1300,.18,'sine',.04)},
escudo(L){const T=tierOf(L);p.sh=30+L*12+S.lvl*3;p.shT=T>=1?8:5;p.shB=T>=2;p.shM=T>=3;p.shR=ramo('escudo');p.orb='#d0bfff';burst(p.x,p.y-7,'#d0bfff',24,50,.5);tone(400,800,.3,'sine',.05)},
chamas(L,v){const T=tierOf(L),q=ramo('chamas'),jt=q==='b',ab=q==='a'?1.3:jt?.16:.7,n=3+(T>=1?2:0)+(q==='a'?2:0),[dx,dy]=aimDir(v),a0=Math.atan2(dy,dx);for(let i=0;i<n;i++)shot(a0+(i-(n-1)/2)*(ab/(n-1)),{spd:jt?230:170,life:jt?.5:.38,dmg:dmS('chamas',L)*(jt?1.15:1),pierce:T>=3?9:0,burn:T>=2,c1:'#ffd43b',c2:'#ff6b1a',big:1,flame:1});p.orb='#ff6b1a';noise(.25,.1,1500)},
meteoro(L){const T=tierOf(L),m={x:aim.x,y:aim.y,t:.65,r:40+L*1.2+(T>=1?14:0),dmg:dmS('meteoro',L),fire:T>=2};const q=ramo('meteoro');if(q==='a'){m.r*=1.35;m.dmg*=1.35;m.t=1.1}
 if(q==='b')for(let i=0;i<4;i++){const a=i*1.57+.8;mets.push({...m,x:m.x+Math.cos(a)*24,y:m.y+Math.sin(a)*16,r:m.r*.6,dmg:m.dmg*.42,t:.65+i*.14})}else mets.push(m);if(T>=3)mets.push({...m,x:m.x+R()*30-15,y:m.y+R()*20-10,t:m.t+.6,...(q==='b'?{r:m.r*.6,dmg:m.dmg*.6}:{})});p.orb='#ff6b6b';tone(200,600,.5,'sine',.04)},
aura(L){const T=tierOf(L);p.aura=5+L*.25;p.auT=0;p.auR=auraR(L);p.auX=ramo('aura')==='b';p.auD=dmS('aura',L);p.auB=T>=2;p.auH=T>=3;p.orb='#ff8a2b';tone(180,500,.4,'sawtooth',.04)},
nova(L,v,eco){const T=tierOf(L),R0=novaR(L),q=ramo('nova'),d=dmS('nova',L)*(eco?.5:1),fz=1.6+(T>=3?1.2:0)+(q==='a'?1:0);if(q==='b'&&!eco)p.eco={t:.5,L};rings.push({x:p.x,y:p.y-6,r:4,max:R0,life:.4,ov:1});
 for(const e of en)if(dist(p.x,p.y-6,e.x,ecy(e))<R0+e.r){hurt(e,d,'#a5d8ff');if(!e.boss||T>=3||R()<.5)e.fz=e.boss?fz*.4:fz}
 if(T>=2&&!eco)for(let i=0;i<8;i++){const a=i/8*6.28;pr.push({x:p.x,y:p.y-6,vx:Math.cos(a)*170,vy:Math.sin(a)*170,dmg:d*.5,pierce:1,life:.6,hits:new Set(),c1:'#f1f9ff',c2:'#74c0fc',slow:1})}
 burst(p.x,p.y-6,'#a5d8ff',40,R0*2.2,.45);p.orb='#74c0fc';tone(1400,300,.35,'triangle',.05);noise(.3,.08,3000)},
lanca(L,v){const T=tierOf(L),q=ramo('lanca'),[dx,dy]=aimDir(v);shot(Math.atan2(dy,dx),{spd:260,life:.9,dmg:dmS('lanca',L),pierce:2+(T>=1?2:0)+(L>>2),slow:1,fz:(T>=2?.8:0)+(q==='a'?1:0),shat:q==='b'?10:T>=3?6:0,lance:1,c1:'#f1f9ff',c2:'#4dabf7'});p.orb='#4dabf7';tone(1600,700,.15,'triangle',.04)},
granizo(L){const T=tierOf(L),q=ramo('granizo');zs.push({kind:'hail',x:q==='a'?p.x:aim.x,y:q==='a'?p.y:aim.y,segue:q==='a',r:granR(L),t:T>=2?4.5:3,int:.3,tick:0,dmg:dmS('granizo',L)*(q==='b'?1.8:1),slow:1,fzEnd:T>=3,col:'#a5d8ff'});p.orb='#a5d8ff';noise(.5,.06,4000)},
raio(L){const T=tierOf(L),q=ramo('raio'),n0=3+(T>=1?2:0)+(T>=2?2:0)+(S.outfit==='raio'?1:0),n=q==='a'?n0+3:q==='b'?2:n0,r=170+(T>=2?40:0),jr=T>=2?110:90,d=dmS('raio',L)*(q==='b'?1.9:1),t=pickTgt(r,aimA);if(!t)say(p.x,p.y-24,'nenhum alvo no alcance','#ffe066');if(!t)return false;
 chain(p.x,p.y-10,t,n,d,jr);p.orb='#ffe066';if(T>=3)p.chain2={t:.3,n,d:d*.8,r,jr}},
esfera(L,v){const T=tierOf(L),q=ramo('esfera'),[dx,dy]=aimDir(v);orbs.push({x:p.x+dx*8,y:p.y-8+dy*8,vx:dx*55,vy:dy*55,life:3+(T>=1?1.5:0),int:T>=2?.2:.35,tick:0,dmg:dmS('esfera',L),boom:T>=3,ima:q==='a',orbita:q==='b',a:Math.atan2(dy,dx)});p.orb='#ffe066';tone(300,900,.3,'square',.03)},
trovao(L){const T=tierOf(L);storms.push({n:5+(T>=1?2:0)+(T>=2?2:0)+(T>=3?3:0),int:.22,t:0,R:T>=2?150:120,dmg:dmS('trovao',L),stun:T>=3,q:ramo('trovao')});p.orb='#ffe066';noise(.6,.08,800)}};
// Faísca: acerta na hora o alvo mirado que estiver perto e pula para os vizinhos. Projéteis a mais viram dano e saltos.
function sparkHit(a0,o){const ar=S.art,C=st.ci,r=EL.r.b.spd,t=pickTgt(r,aimA),n=1+st.atkN+(C>=2?1:0)+(C>=4?1:0),x0=p.x,y0=p.y-10;tone(1100,300,.07,'square',.02);
 if(!t){const pts=[[x0,y0]];for(let i=1;i<4;i++)pts.push([x0+Math.cos(a0)*r*.2*i+R()*8-4,y0+Math.sin(a0)*r*.2*i+R()*8-4]);bolts.push({pts,life:.1});return}
 let cur=t,d=st.atk*(1+(st.atkN-1)*.8);const seen=new Set(),pts=[[x0,y0]];
 for(let i=0;i<n&&cur;i++){seen.add(cur);const e=cur,x=e.x,y=ecy(e);pts.push([x,y]);hurt(e,d,o.c2);if(!i)domGolpe(e);if(ar==='arcano')p.mp=Math.min(st.maxMp,p.mp+1);if(ar==='necro'||S.outfit==='necro')p.hp=Math.min(st.maxHp,p.hp+d*.04);
  if(!e.dead){if(ar==='fogo')ignite(e,d);if(ar==='gelo')e.slow=1.5;if(!e.boss&&(C>=4&&R()<.2||ar==='gelo'&&R()<.1))e.fz=Math.max(e.fz,.5)}cur=nearest(x,y,75,seen);d*=.75}
 bolts.push({pts,life:.16})}
// efeitos do acerto que são do elemento: explosão da Bola de fogo, gelo do Dardo, alma do Fogo-fátuo, empurrão do Orbe
function basicHit(b,e){domGolpe(e);if(b.expl){const x=b.x,y=b.y;pulse(x,y,'#ff6b1a',b.expl,.3,2);spark(x,y,'#ffd43b',8,90);for(const o of en)if(o!==e&&!o.dead&&dist(x,y,o.x,ecy(o))<b.expl+o.r){hurt(o,b.dmg*.4,b.c2,1)}}
 if(b.frzP&&!e.boss&&!e.dead&&R()<b.frzP)e.fz=Math.max(e.fz,.8);
 if(b.kb&&!e.boss&&!e.dead&&e.type!=='pylon')knock(e,(TYPES[e.type].kb||120)*1.5);
 if(b.soul&&e.dead){p.mp=Math.min(st.maxMp,p.mp+4);if(b.soul>=2)p.hp=Math.min(st.maxHp,p.hp+st.maxHp*.02);fx.sp.push({x:e.x,y:ecy(e),vx:(p.x-e.x)*3,vy:(p.y-10-ecy(e))*3,life:.4,max:.4,col:'#d3f9d8',len:.03});pulse(e.x,ecy(e),'#69db7c',14,.35,1);
  if(b.soul>=4&&!b.filho)pr.push({...b,x:e.x,y:ecy(e),life:2,pierce:0,hits:new Set([e]),tr:null,filho:1})}}
// a partir do 3º círculo, a esquiva muda com o elemento do ataque básico
function dodgeCirc(){if(st.ci<3)return;const k=st.bk;if('ecsq'.includes(k)){clsEsquiva(k);return}const x=p.x,y=p.y,perto=r=>en.filter(e=>!e.dead&&e.mode!=='ret'&&dist(x,y,e.x,e.y)<r+e.r);
 if(k==='a')p.mp=Math.min(st.maxMp,p.mp+3);
 else if(k==='g'){for(const e of perto(38))e.slow=Math.max(e.slow||0,2);mark(x,y,38,'frost',1.6)}
 else if(k==='n'){const L=perto(45);for(const e of L.slice(0,4)){hurt(e,st.atk*.5,'#69db7c',1);p.hp=Math.min(st.maxHp,p.hp+st.maxHp*.01)}pulse(x,y-6,'#69db7c',45,.4,2)}
 else if(k==='r'){p.dg.vx*=1.4;p.dg.vy*=1.4;spark(x,y-8,'#fff3bf',12,120)}}
// rastro de fogo da esquiva, soltado durante o rolamento (chamado por update)
function dodgeTrail(){const g=p.dg;if(st.bk!=='f'||st.ci<3||g.t<(g.nt||0))return;g.nt=g.t+.07;zs.push({kind:'fire',x:p.x,y:p.y,r:13,t:1.4,int:.35,tick:.1,dmg:st.atk*.3,burn:1,col:'#ff922b'})}
const auraR=L=>34+(tierOf(L)>=1?12:0)+(ramo('aura')==='a'?16:0),granR=L=>Math.round((40+(tierOf(L)>=1?12:0))*(ramo('granizo')==='b'?.65:1));
// o que as ramificações fazem com o tempo: volta do Pulo, segunda Nova e estouro da Aura (chamado por update)
function ramoTick(dt){if(p.volta&&(p.volta.t-=dt)<=0){cd.pulo=Math.max(cd.pulo||0,p.volta.cd-3);p.volta=null}
 if(p.eco&&(p.eco.t-=dt)<=0){const L=p.eco.L;p.eco=null;if(!p.room&&!p.dead)CAST.nova(L,null,1)}
 if(p.auX&&p.dead)p.auX=0;if(p.auX&&!(p.aura>0)){p.auX=0;const r=p.auR*1.5;pulse(p.x,p.y-6,'#ff6b1a',r,.4,3);burst(p.x,p.y-6,'#ffd43b',30,120,.5);shake=Math.max(shake,3);noise(.3,.12,900);for(const e of en)if(!e.dead&&dist(p.x,p.y-6,e.x,ecy(e))<r+e.r)hurt(e,p.auD*6,'#ff922b')}}
// Reações: um golpe de um elemento em quem já sofre outro. A cor do golpe diz o elemento; queimadura contínua não reage (nk).
// Cada monstro reage no máximo uma vez a cada 1,5 s. Devolve o multiplicador do golpe.
const HEL={'#ff922b':'f','#ff6b1a':'f','#ff6b6b':'f','#74c0fc':'g','#a5d8ff':'g','#4dabf7':'g','#ffe066':'r'};
function reage(e,d,col){const k=HEL[col];if(!k||(e.rea||0)>time)return 1;const y=ecy(e),frio=e.slow>0||e.fz>0,fogo=e.burn>0,nome=(t,c)=>{e.rea=time+1.5;say(e.x,y-16,t,c)};
 if(k==='f'&&frio||k==='g'&&fogo){nome('choque térmico!','#fff3bf');e.slow=e.fz=e.burn=0;pulse(e.x,y,'#ffffff',20,.3,2);spark(e.x,y,'#ffd43b',6,100);spark(e.x,y,'#a5d8ff',6,100);return 1.6}
 if(k==='r'&&frio){nome('condução!','#a5d8ff');let n=0;for(const o of en){if(n>=4)break;if(o===e||o.dead||!(o.slow>0||o.fz>0)||dist(e.x,y,o.x,ecy(o))>90)continue;n++;bolts.push({pts:[[e.x,y],[o.x,ecy(o)]],life:.18});hurt(o,d*.6,col,1)}return n?1:1.3}
 if(k==='r'&&fogo){nome('sobrecarga!','#ffa94d');e.burn=0;pulse(e.x,y,'#ffa94d',36,.35,3);spark(e.x,y,'#ffe066',12,130);noise(.2,.1,1200);for(const o of en)if(o!==e&&!o.dead&&dist(e.x,y,o.x,ecy(o))<36+o.r)hurt(o,d*.7,'#ffa94d',1);return 1.3}
 return 1}
function arcBoom(x,y,L,k=1){rings.push({x,y:y-6,r:4,max:40,life:.35,col:'208,191,255'});for(const e of en)if(!e.dead&&dist(x,y-6,e.x,ecy(e))<40+e.r)hurt(e,dm(L,14,1.2)*k,'#d0bfff');burst(x,y-6,'#d0bfff',24,70,.4)}
function chain(x0,y0,first,n,dmg,jr){let cur=first;const hitS=new Set(),pts=[[x0,y0]];for(let i=0;i<n&&cur;i++){hitS.add(cur);pts.push([cur.x,ecy(cur)]);hurt(cur,dmg,'#ffe066');burst(cur.x,ecy(cur),'#fff3bf',6,40,.3);cur=nearest(cur.x,ecy(cur),jr,hitS);dmg*=.92}bolts.push({pts,life:.22});shake=Math.max(shake,2);noise(.25,.14,5000);tone(900,200,.2,'square',.03)}
function moveDir(){return[joy.x||((keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)),joy.y||((keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0))]}
function pulDir(v){let [dx,dy]=v&&(v.x||v.y)?[v.x,v.y]:moveDir();if(!dx&&!dy){if(touchMode){dx=p.face;dy=0}else{dx=aim.x-p.x;dy=aim.y-p.y}}const l=Math.hypot(dx,dy)||1;return[dx/l,dy/l]}
function blink(v,D){const [dx,dy]=pulDir(v),l=1;burst(p.x,p.y-6,'#d0bfff',18,50,.4);
let d=D||70,nx,ny;do{nx=limX(p.x+dx/l*d);ny=limY(p.y+dy/l*d);d-=6}while(solidAt(nx,ny)&&d>0);if(d>0){p.x=nx;p.y=ny}
burst(p.x,p.y-6,'#d0bfff',18,50,.4);tone(300,1200,.15,'sine',.05)}
// ===== esquiva: rolamento curto de qualquer mago, sem mana =====
// Curta, frequente e defensiva: colide com obstáculos e água. O Pulo arcano é o oposto: vai longe, atravessa rio,
// pedras e fileiras de monstros e tem explosões nos níveis altos. Esquiva perfeita (golpe evitado no meio do rolamento) devolve mana.
const DG={d:40,t:.22,i:.2,cd:1,mp:6},DGS={cost:()=>0};
function dodgeDir(){let [dx,dy]=moveDir();if(!dx&&!dy){const t=nearest(p.x,p.y-7,120);if(t){dx=p.x-t.x;dy=p.y-7-ecy(t)}else{dx=p.x-aim.x;dy=p.y-8-aim.y}}const l=Math.hypot(dx,dy)||1;return[dx/l,dy/l]}
function dodge(){if(state!=='play'||!p||p.dead||p.room||p.dg||furPedra())return;levanta();if((cd.dodge||0)>0){deny('dodge','esquiva em '+cd.dodge.toFixed(1)+' s','#ced4da');return}
 const [dx,dy]=dodgeDir();p.dg={t:0,vx:dx*DG.d/DG.t,vy:dy*DG.d/DG.t,rot:dx<0?-1:1,perf:0};p.dgI=DG.i;dodgeCirc();cd.dodge=DG.cd;p.dgF=0;pend=null;aimInd=null;
 burst(p.x,p.y-2,'#c9b99f',8,35,.35);tone(240,120,.12,'triangle',.03)}
function dodged(){const g=p.dg||p.dgL;if(g&&!g.perf){g.perf=1;p.mp=Math.min(st.maxMp,p.mp+DG.mp);say(p.x,p.y-24,'esquivou!','#ffe066');burst(p.x,p.y-8,'#fff3bf',10,40,.35);tone(900,1500,.12,'triangle',.04)}}
function drawDodge(){if(!p||p.dead||p.room)return;const c=cd.dodge||0;
 if(c>0){cx.strokeStyle='#ffffff40';cx.lineWidth=1;cx.beginPath();cx.ellipse(p.x,p.y,8,3,0,-Math.PI/2,-Math.PI/2+6.283*(1-c/DG.cd));cx.stroke()}
 else if(p.dgF>0){cx.strokeStyle=`rgba(255,224,102,${p.dgF/.3})`;cx.lineWidth=1;cx.beginPath();cx.ellipse(p.x,p.y,8+(.3-p.dgF)*14,3+(.3-p.dgF)*5,0,0,7);cx.stroke()}}
// ===== mira: alcance de cada ataque, prévia e escolha do alvo =====
let hstop=0;// pausa curtinha no golpe forte (impacto)
const PTR=150;let aimA=null,pend=null,atkV=null,quick=(()=>{try{return localStorage.getItem('maguinho-mira')==='1'}catch(e){return false}})();
// raio da Nova de gelo: o dano, a prévia e o desenho usam o mesmo número
function novaR(L){return(55+L*1.5+(tierOf(L)>=1?16:0))*(S.outfit==='gelo'?1.2:1)}
function reach(id){const L=Math.max(1,lv(id)),T=tierOf(L);const cr=(id!=='base'||'ecsq'.includes(st.bk))&&clsReach(id,L);if(cr)return cr;switch(id){
case 'base':{const k=st.bk,s=baseO().spd;return k==='r'?{k:'tgt',r:s}:{k:'dir',r:Math.round(k==='f'?s*1.3:k==='g'?s*.75:k==='n'?170:s*1.1)}};case 'pulo':return{k:'jump',r:70+L*3};case 'misseis':return{k:'dir',r:170};
case 'escudo':return{k:'self',r:13};case 'chamas':{const q=ramo('chamas');return{k:'cone',r:q==='b'?115:65,w:q==='a'?.7:q==='b'?.14:.4}};case 'meteoro':return{k:'pt',r:PTR,a:(40+L*1.2+(T>=1?14:0))*(ramo('meteoro')==='a'?1.35:1)};
case 'aura':return{k:'self',r:auraR(L)};case 'nova':return{k:'self',r:novaR(L)};
case 'lanca':return{k:'dir',r:234};case 'granizo':return ramo('granizo')==='a'?{k:'self',r:granR(L)}:{k:'pt',r:PTR,a:granR(L)};case 'raio':return{k:'tgt',r:170+(T>=2?40:0)};
case 'sol':case 'inverno':case 'tempestade':case 'dominio':return{k:'self',r:domR(id,L)};
case 'esfera':return ramo('esfera')==='b'?{k:'self',r:60}:{k:'dir',r:Math.round(55*(3+(T>=1?1.5:0)))};case 'trovao':return{k:'self',r:T>=2?150:120}}return{k:'self',r:20}}
// ponto mirado: arrastando o dedo (v), com o mouse, ou o monstro mais perto (toque sem arrastar)
function aimFor(id,v){const R0=reach(id),pt=R0.k==='pt',oy=p.y-8;
if(v&&(v.x||v.y)){const l=Math.hypot(v.x,v.y),m=Math.min(1,l);return pt?{x:p.x+v.x/l*m*R0.r,y:p.y+v.y/l*m*R0.r,man:1}:{x:p.x+v.x/l*R0.r,y:oy+v.y/l*R0.r,man:1}}
if(!touchMode&&!padOn){let x=mouse.x+cam.x,y=mouse.y+cam.y;if(pt){const dx=x-p.x,dy=y-p.y,l=Math.hypot(dx,dy);if(l>R0.r){x=p.x+dx/l*R0.r;y=p.y+dy/l*R0.r}}return{x,y,man:1}}
const t=nearest(p.x,p.y,pt?R0.r+30:R0.k==='tgt'?R0.r:170);if(t)return{x:t.x,y:pt?t.y:ecy(t),t};
return pt?{x:p.x+p.dx*60,y:p.y+p.dy*60}:{x:p.x+p.dx*R0.r,y:oy+p.dy*R0.r}}
function pickTgt(r,A){if(!A||!A.man)return nearest(p.x,p.y,r);let b=null,bd=1e9;for(const e of en){if(e.dead||e.mode==='ret'||dist(p.x,p.y,e.x,ecy(e))>r+e.r)continue;const d=dist(A.x,A.y,e.x,ecy(e));if(d<bd){bd=d;b=e}}return b}
function drawAim(){if(!p||p.dead||state!=='play')return;let id=null,v=null;
if(touchMode||padOn){if(!aimInd)return;id=aimInd.id;v=aimInd.v}else if(pend)id=pend.id;else if(mouse.down)id='base';
if(!id||!SKM[id]||!lv(id))return;const R0=reach(id),A=aimFor(id,v),col=id==='base'?baseO().c2:EL[SKM[id].el].c,ox=p.x,oy=p.y-8;
cx.save();cx.lineWidth=1;const ring=(x,y,r,a,f)=>{cx.beginPath();cx.ellipse(x,y,r,r*.75,0,0,7);if(f){cx.globalAlpha=f;cx.fillStyle=col;cx.fill()}cx.globalAlpha=a;cx.strokeStyle=col;cx.stroke();cx.globalAlpha=1};
const tick=(x,y)=>{cx.fillStyle='#000a';cx.fillRect(x-2|0,y-1|0,5,3);cx.fillStyle=col;cx.fillRect(x-1|0,y|0,3,1);cx.fillRect(x|0,y-1|0,1,3)};
if(R0.k==='self'){cx.setLineDash([3,3]);ring(p.x,p.y-6,R0.r,.8,.12)}
else if(R0.k==='pt'){cx.setLineDash([2,4]);ring(p.x,p.y,R0.r,.7);cx.setLineDash([]);ring(A.x,A.y,R0.a,.9,.22);tick(A.x,A.y)}
else if(R0.k==='tgt'){cx.setLineDash([2,4]);ring(p.x,p.y,R0.r,.7);cx.setLineDash([]);const t=pickTgt(R0.r,A);if(t){const y=ecy(t),r=Math.max(6,t.r+3)+Math.sin(time*8);cx.strokeStyle=col;cx.lineWidth=1.5;cx.beginPath();cx.moveTo(ox,oy);cx.lineTo(t.x,y);cx.globalAlpha=.35;cx.stroke();cx.globalAlpha=1;cx.strokeRect(t.x-r|0,y-r|0,r*2|0,r*2|0)}}
else{let dx,dy;if(R0.k==='jump')[dx,dy]=pulDir(v);else{dx=A.x-ox;dy=A.y-oy;const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l}
 const ex=ox+dx*R0.r,ey=oy+dy*R0.r;
 if(R0.k==='cone'){const a=Math.atan2(dy,dx);cx.beginPath();cx.moveTo(ox,oy);cx.arc(ox,oy,R0.r,a-R0.w,a+R0.w);cx.closePath();cx.globalAlpha=.16;cx.fillStyle=col;cx.fill();cx.globalAlpha=.8;cx.strokeStyle=col;cx.stroke();cx.globalAlpha=1}
 else{cx.setLineDash([3,3]);cx.strokeStyle='#000';cx.globalAlpha=.4;cx.lineWidth=3;cx.beginPath();cx.moveTo(ox+dx*8,oy+dy*8);cx.lineTo(ex,ey);cx.stroke();cx.globalAlpha=.9;cx.lineWidth=1;cx.strokeStyle=col;cx.stroke();cx.globalAlpha=1;cx.setLineDash([]);
  if(R0.k==='jump'){ring(ex,ey+8,5,.9,.3)}else{const a=Math.atan2(dy,dx);cx.fillStyle=col;cx.beginPath();cx.moveTo(ex+Math.cos(a)*4,ey+Math.sin(a)*4);cx.lineTo(ex+Math.cos(a+2.4)*4,ey+Math.sin(a+2.4)*4);cx.lineTo(ex+Math.cos(a-2.4)*4,ey+Math.sin(a-2.4)*4);cx.fill()}}
 if((touchMode||padOn)&&!v&&A.t){const y=ecy(A.t),r=Math.max(6,A.t.r+3);cx.strokeStyle=col;cx.lineWidth=1.5;cx.strokeRect(A.t.x-r|0,y-r|0,r*2|0,r*2|0)}}
cx.restore()}
// aviso quando a habilidade não sai: o botão treme, um som baixo e um texto curto (no máximo a cada 0,7 s por habilidade)
let denyT={};
function deny(id,t,col){const i=S.eq.indexOf(id);for(const el of [i>=0&&$('s_'+i),id==='dodge'&&$('dgI'),...TBS.filter(b=>tbId(b)===id)])if(el){el.classList.remove('no');void el.offsetWidth;el.classList.add('no')}
 if(time-(denyT[id]||-9)<.7)return;denyT[id]=time;say(p.x,p.y-22,t,col);tone(160,120,.08,'square',.02)}
function tryCast(id,v){if(state!=='play'||p.dead||p.room||!id||p.dg||clsPreso(id))return;const s=SKM[id],L=lv(id);if(!s||!L)return;
if((cd[id]||0)>0){if(id!=='base')deny(id,'recarga '+(cd[id]<1?cd[id].toFixed(1):Math.ceil(cd[id]))+' s','#ced4da');return}
const cost=s.cost?s.cost(L)*st.costMul*domCusto():0;
if(p.mp<cost){deny(id,'sem mana','#74c0fc');cd[id]=.4;return}
aimA=aimFor(id,v);aim.x=aimA.x;aim.y=aimA.y;
const q=CAST[id](L,v);if(q===false)return;if(p.invis>0&&id!=='fumaca'){p.invis=0;p.visF=time+.8}levanta();p.atkT=time+.25;p.mp-=cost;cd[id]=typeof q==='number'?q:id==='base'?st.atkCd*clsRit()*(p.veloz>0?.7:1):s.cd(L)*(1-st.cdr)}
const cdMax=id=>id==='dodge'?DG.cd:id==='base'?st.atkCd:SKM[id].cd(lv(id))*(1-st.cdr);
