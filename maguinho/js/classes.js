// Crônicas do Herói das Alagoas: classes (mago, espadachim, cavaleiro, assassino e arqueiro).
// Carrega por último, antes do game.js. Nomes, números e textos vêm do banco (tabela classes, elementos e magias); aqui fica o que
// cada golpe faz. Uma classe é uma arma, um recurso próprio (p.rec, de 0 a 100) e uma constelação, que é um elemento como os do mago:
// usa os mesmos círculos, provas, ramificações e cores. S.cls diz a classe atual; S.cla guarda a constelação das que ficaram paradas.
// ================= números da arma =================
// r: alcance · w: meia abertura do arco (rad) · kb: empurrão
const CLSD={mago:{},espadachim:{r:36,w:1.1,kb:90},cavaleiro:{r:36,w:1.25,kb:210},assassino:{r:29,w:.8,kb:40},arqueiro:{}};
Object.assign(ICON,{sabre:'<path d="M20 3c-1 7-5 12-11 15l-3-3C10 12 15 9 20 3z"/><path class="s" d="M5 12l7 7M8 16l-5 5"/>',gladio:'<path d="M20 4l-1 5-9 9-4-4 9-9z"/><path class="s" d="M4 12l8 8M7 17l-4 4"/>',punhal:'<path d="M12 2l3 5v8H9V7z"/><path class="s" d="M6 16h12M12 16v6"/>'});
const CLSI={mago:'orb',espadachim:'sabre',cavaleiro:'gladio',assassino:'punhal',arqueiro:'bow'};
// a raiz da constelação (id base) é o ataque da classe: nome, texto e marcos mudam com ela
{const b=SKM.base,o={el:b.el,n:b.n,d:b.d,ic:b.ic,tiers:b.tiers},mg=()=>S.cls==='mago',G=(k,f)=>Object.defineProperty(b,k,{get:()=>mg()?o[k]:f(claDe()),enumerable:true,configurable:true});
 G('el',c=>c.el);G('n',c=>EL[c.el].b.n);G('d',c=>c.bt);G('ic',()=>CLSI[S.cls]);G('tiers',c=>c.tiers)}
Object.assign(ECO,{e:'wolf',c:'slime',s:'ghost',q:'bat'});
// ================= estado da luta =================
let clsAli=0; // ligado enquanto as invocações batem: o golpe delas não usa o recurso do herói
const recMais=v=>{p.rec=Math.max(0,Math.min(100,(p.rec||0)+v))};
const depois=(t,f)=>(p.dep||(p.dep=[])).push({t,f});
const clsZera=()=>{Object.assign(p,{rec:0,gol:0,dep:[],gira:null,mil:null,sent:null,mur:null,contra:null,invis:0,visF:0,agx:0,furT:0,sus:0,prox:0,prov:0,voltaP:null,trap:[]})};
const vivos=(x,y,r)=>en.filter(e=>!e.dead&&e.mode!=='ret'&&dist(x,y,e.x,ecy(e))<r+e.r);
function atordoa(e,t){if(e.dead||e.boss||e.type==='pylon')return;if(!(e.tonto>.2))say(e.x,e.y-e.h-8,'tonto','#ffe066');e.tonto=Math.max(e.tonto||0,t);e.atk=null;e.tw=0}
// veneno e sangramento: dano a cada meio segundo, sem empurrar
function veneno(e,d,t,c){if(e.dead)return;if(!e.vn||e.vn.d<=d)e.vn={d,t,c,k:.5};else e.vn.t=Math.max(e.vn.t,t)}
// quem não está de olho no herói leva o golpe pelas costas
const costas=e=>e.mode!=='chase'||e.tonto>0||e.fz>0||e.stun>0||!!e.tA||!!(e.atk&&e.atk.ph==='r')||e.cos>time||p.invis>0||p.visF>time;
const costasMul=e=>costas(e)?(st.ci>=2?2:1.6):1;
// o que a classe soma ao dano dado (chamado por hurt). nk: dano contínuo, que não gasta nem usa o recurso
function clsMul(e,nk){let m=p.dom&&domEm('estandarte')?1.25:1;if(clsAli||nk)return m;const r=p.rec||0;
 if(S.cls==='espadachim')m*=1+.35*r/100;else if(S.cls==='arqueiro')m*=1+.5*r/100;
 else if(S.cls==='assassino'){if(r>=25){m*=1+2*r/100;p.rec=0;say(e.x,e.y-e.h-14,'das sombras!','#da77f2');pulse(e.x,ecy(e),'#da77f2',20,.3,2)}if(p.prox>0){p.prox=0;m*=1.5}}
 return m}
// o que a classe faz com o golpe recebido (chamado por hit); -1: o golpe não acertou
function clsDefende(d,ex,ey){if(p.contra){respondeContra();return -1}if(p.mil||p.sent)return -1;
 if(p.invis>0)d*=.5;if(p.prov>0)d*=.7;if(p.dom&&domEm('estandarte'))d*=.6;
 if(p.mur){const M=p.mur;M.ab+=d;d*=1-Math.min(.92,.72+.015*M.L);recMais(12);tone(700,300,.12,'square',.04);spark(p.x,p.y-10,'#fff3bf',8,90);
  if(M.q==='a'&&ex!=null){const e=nearest(ex,ey,24);if(e)hurt(e,dm(M.L,12,1),'#ffd8a8')}}
 if(S.cls==='espadachim')p.rec=(p.rec||0)*.5;else if(S.cls==='cavaleiro')recMais(6+d/st.maxHp*180);
 return d}
const clsVel=()=>(p.gira&&p.gira.q==='a'?1.6:1)*(p.mur&&p.mur.T>=2?1.25:1)*(p.invis>0&&p.fumT>=1?1.35:1);
const clsRit=()=>S.cls==='espadachim'?1/(1+.25*(p.rec||0)/100):1;
const clsPreso=id=>!!(p.mil||p.sent||p.gira&&id==='base');
// ================= ataque básico =================
const alcBase=()=>{const q=CLSD[S.cls],T=tierOf(lv('base'));return(q.r||30)+(T>=2?6:0)};
const golpes=[]; // arcos de lâmina no ar: {x,y,a,w,r,l,max,c,s}
const arco=(x,y,a,w,r,c,l=.2,s=1)=>{if(golpes.length<40)golpes.push({x,y,a,w,r,l,max:l,c,s})};
// acerta quem está no arco; f(e) devolve o multiplicador antes do golpe; seg: quanto levam os que não são o mais perto
function golpear(a0,r,w,d,c,f,kb,seg=1){const x=p.x,y=p.y-8,L=[];for(const e of en){if(e.dead||e.mode==='ret')continue;const dx=e.x-x,dy=ecy(e)-y,l=Math.hypot(dx,dy);if(l>r+e.r)continue;let a=Math.atan2(dy,dx)-a0;a=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));if(a>w&&l>9+e.r)continue;L.push(e)}
 if(seg<1&&L.length>1)L.sort((a,b)=>dist(x,y,a.x,ecy(a))-dist(x,y,b.x,ecy(b)));
 for(const e of L){hurt(e,d*(f?f(e):1)*(e===L[0]?1:seg),c);if(!e.dead&&kb&&!e.boss&&e.type!=='pylon')knock(e,(TYPES[e.type].kb||120)*kb/120)}return L}
// o artefato e a roupa valem para a arma também
function efeitoArma(e,d){const ar=S.art;domGolpe(e);if(ar==='arcano')p.mp=Math.min(st.maxMp,p.mp+1);if(ar==='necro'||S.outfit==='necro')p.hp=Math.min(st.maxHp,p.hp+d*.04);if(e.dead)return;
 if(ar==='fogo')ignite(e,d);if(ar==='gelo'){e.slow=1.5;if(!e.boss&&R()<.1)e.fz=Math.max(e.fz,1)}if(ar==='raio'&&R()<.2){const t=nearest(e.x,ecy(e),80,new Set([e]));if(t)chain(e.x,ecy(e),t,2,d*.6,80)}}
function golpeClasse(a0,o){const k=st.bk,C=st.ci,q=CLSD[S.cls],d=st.atk*(1+(st.atkN-1)*.3),n3=(p.gol=((p.gol||0)+1)%3)===0,c=o.c2;
 if(k==='q'){const n=st.atkN+(C>=4&&n3?2:0),T=tierOf(lv('base'));for(let i=0;i<n;i++)shot(a0+(i-(n-1)/2)*.1,{seta:1,spd:o.spd,life:.8,dmg:st.atk,pierce:st.pierce+(C>=2?1:0),c1:o.c1,c2:o.c2,seek:st.seek?1:0,basic:1,burn:S.art==='fogo',frz:S.art==='gelo',slow:S.art==='gelo'?1:0,zap:S.art==='raio',mana:S.art==='arcano'?1:0,leech:S.art==='necro'||S.outfit==='necro'?1:0});tone(900,300,.07,'triangle',.025);noise(.05,.03,5000);return}
 // meio passo na direção de quem está quase ao alcance
 const r=alcBase(),t=nearest(p.x,p.y-8,r+24);if(t&&!p.moving){const l=dist(p.x,p.y-8,t.x,ecy(t));if(l>r*.7+t.r){const nx=p.x+(t.x-p.x)/l*4,ny=p.y+(ecy(t)-p.y+8)/l*4;if(!solidAt(nx,ny)){p.x=nx;p.y=ny}}}
 const s=p.gol%2?1:-1;
 if(k==='c'&&p.rec>=100){p.rec=0;ondaChao(p.x,p.y,52,d*2.2,'#ffd8a8',1.1,220);arco(p.x,p.y-8,a0,Math.PI,40,'#fff3bf',.3,s);say(p.x,p.y-26,'escudo!','#ffd8a8');return}
 const gira=k==='e'&&C>=2&&n3,w=gira?Math.PI:q.w,f=k==='s'?costasMul:null,cost=k==='s'?en.filter(e=>!e.dead&&costas(e)):[];
 const L=golpear(a0,r,w,d,c,f,q.kb*(k==='c'&&C>=2?1.5:1),.65);arco(p.x,p.y-8,a0,w,r,c,k==='c'?.28:k==='s'?.13:.18,s);
 if(k==='s')arco(p.x,p.y-8,a0,w*.6,r*.75,'#f8f0fc',.13,-s);noise(k==='c'?.12:.06,k==='c'?.07:.04,k==='c'?900:3200);tone(k==='c'?220:k==='s'?900:600,k==='c'?90:300,.08,'triangle',.02);
 for(const e of L){efeitoArma(e,d);if(k==='c'&&C>=4&&n3)atordoa(e,.8);if(k==='s'&&C>=4&&!e.dead)hurt(e,d*.5*(cost.includes(e)?st.ci>=2?2:1.6:1),c,1)}
 if(k==='e'){if(L.length)recMais(9+L.length*2);p.recT=0;if(C>=4&&n3)shot(a0,{onda:1,spd:230,life:.65,dmg:d*.45,pierce:9,c1:'#fff5f5',c2:c})}
 else if(k==='c'&&L.length)recMais(6+L.length*2);else if(k==='s'&&L.some(e=>cost.includes(e)))recMais(9);
 if(L.length&&k==='c')shake=Math.max(shake,2)}
// pancada em volta de um ponto do chão
function ondaChao(x,y,r,d,c,ton,kb){pulse(x,y,c,r,.4,3);mark(x,y,r*.8,'burn',1.2);burst(x,y-2,'#a89a80',22,r*2,.45);shake=Math.max(shake,4);noise(.25,.14,500);tone(140,50,.3,'sawtooth',.05);
 for(const e of vivos(x,y-6,r)){hurt(e,d,c);if(ton)atordoa(e,ton);if(kb&&!e.boss&&!e.dead&&e.type!=='pylon'){const a=Math.atan2(e.y-y,e.x-x);e.kx=Math.cos(a)*kb;e.ky=Math.sin(a)*kb}}}
// corrida em linha reta: para em parede e água, atravessa monstros. Devolve quem estava no caminho
function corre(dx,dy,D,c){const x0=p.x,y0=p.y;for(let i=0;i<D;i+=3){const nx=limX(p.x+dx*3),ny=limY(p.y+dy*3);if(solidAt(nx,ny))break;p.x=nx;p.y=ny}
 const X=p.x-x0,Y=p.y-y0,l2=X*X+Y*Y||1,g=p.lim?tint(p.lim,c,.7):null;for(let i=0;i<6;i++)fx.gh.push({x:x0+X*i/6,y:y0+Y*i/6,img:g,fl:p.lfl,life:.12+i*.05,l0:.45});
 p.dx=dx;p.dy=dy;return{x0,y0,x1:p.x,y1:p.y,em:()=>naLinha(x0,y0,p.x,p.y,15)}}
function naLinha(x0,y0,x1,y1,w){const X=x1-x0,Y=y1-y0,l2=X*X+Y*Y||1;return en.filter(e=>{if(e.dead||e.mode==='ret')return false;const k=Math.max(0,Math.min(1,((e.x-x0)*X+(e.y-y0)*Y)/l2));return dist(x0+X*k,y0+Y*k-7,e.x,ecy(e))<w+e.r})}
// ================= magias das classes =================
const corteR=L=>64+L*2+(tierOf(L)>=1?22:0),escR=L=>52+L*2+(tierOf(L)>=1?20:0),danR=L=>Math.round((38+(tierOf(L)>=1?7:0))*(ramo('danca')==='b'?1.35:1)),abaR=L=>Math.round((56+L)*(tierOf(L)>=1?1.2:1)*({a:1.3,b:.75}[ramo('abalo')]||1)),
 pasR=L=>95+L*2+(tierOf(L)>=1?30:0),senR=L=>140+(tierOf(L)>=1?30:0),milR=L=>95+(tierOf(L)>=1?20:0),chuR=L=>Math.round((46+(tierOf(L)>=1?12:0))*(ramo('chuva')==='b'?.7:1)),contraR=48;
function respondeContra(){const C=p.contra;p.contra=null;p.inv=Math.max(p.inv,.7);hstop=Math.max(hstop,.08);say(p.x,p.y-26,'contra!','#ffe066');arco(p.x,p.y-8,0,Math.PI,contraR,'#fff3bf',.3);fx.flash=Math.max(fx.flash,.12);tone(1200,400,.2,'square',.05);
 for(const e of vivos(p.x,p.y-8,contraR)){hurt(e,C.d,'#ff8787');if(C.T>=2)atordoa(e,1)}if(C.T>=3)recMais(100)}
const CLSC={
 corte(L,v){const T=tierOf(L),q=ramo('corte'),[dx,dy]=aimDir(v),d=dmS('corte',L),c='#ff8787',l=corre(dx,dy,corteR(L),c),a=Math.atan2(dy,dx);p.inv=Math.max(p.inv,T>=2?.7:.35);
  const bate=(k)=>{const A=naLinha(l.x0,l.y0,l.x1,l.y1,16);for(const e of A){hurt(e,d*k,c);if(q==='b')veneno(e,d*.12,3,'#fa5252');arco(e.x,ecy(e),a+1.57*(R()<.5?1:-1),.9,14,c,.22)}bolts2(l.x0,l.y0-7,l.x1,l.y1-7,c);if(A.length)recMais(6+A.length*4)};
  bate(1);if(q==='a')depois(.5,()=>bate(.6));if(T>=3){golpear(a,38,Math.PI,d*.7,c);arco(p.x,p.y-8,a,Math.PI,38,c,.25)}tone(1400,300,.14,'triangle',.05);noise(.12,.08,4000)},
 contra(L){const T=tierOf(L),q=ramo('contra');p.contra={t:(1+(T>=1?.4:0))*(q==='b'?.6:1),d:dmS('contra',L)*(q==='b'?1.8:1),T,q};tone(500,900,.15,'square',.03)},
 danca(L){const T=tierOf(L),q=ramo('danca');p.gira={t:1.5+(T>=2?.5:0),k:0,r:danR(L),d:dmS('danca',L)*(1+.35*(p.rec||0)/100),T,q}},
 mil(L){const T=tierOf(L);p.mil={t:2.5+(T>=2?.5:0),k:0,r:milR(L),d:dmS('mil',L)*(1+.35*(p.rec||0)/100),T,q:ramo('mil')};fx.flash=Math.max(fx.flash,.2);tone(200,1500,.5,'sawtooth',.05)},
 escudada(L,v){const T=tierOf(L),q=ramo('escudada'),[dx,dy]=aimDir(v),d=dmS('escudada',L)*(q==='a'?1.4:1),l=corre(dx,dy,escR(L),'#ffd8a8');p.inv=Math.max(p.inv,.35);p.dir=Math.abs(dy)>Math.abs(dx)?(dy>0?'d':'u'):dx<0?'l':'r';
  for(const e of l.em()){hurt(e,d,'#ffd8a8');if(!e.dead&&!e.boss&&e.type!=='pylon'){const f=q==='a'?430:250;e.kx=dx*f;e.ky=dy*f}atordoa(e,T>=2?1.6:1);recMais(8)}
  if(T>=3)ondaChao(p.x,p.y,46,d*.6,'#ffd8a8',0,120);if(q==='b'){p.prov=4;say(p.x,p.y-26,'venham!','#ffd8a8')}shake=Math.max(shake,3);noise(.2,.12,700)},
 muralha(L){const T=tierOf(L);p.mur={t:3+(T>=1?1:0),L,T,q:ramo('muralha'),ab:0};tone(300,500,.25,'square',.04)},
 abalo(L){const T=tierOf(L),q=ramo('abalo'),r=abaR(L),d=dmS('abalo',L)*(q==='b'?1.6:1),x=p.x,y=p.y,t=T>=2?1.5:.9;ondaChao(x,y,r,d,'#ffd8a8',t);recMais(vivos(x,y,r).length*4);if(T>=3)depois(.45,()=>ondaChao(x,y,r,d*.5,'#ffa94d',.5))},
 estandarte(L){domAbre('estandarte',L,{t:9+(tierOf(L)>=2?2:0)})},
 passo(L){const T=tierOf(L),q=ramo('passo'),cheia=SKM.passo.cd(L)*(1-st.cdr);
  if(p.voltaP){const o=p.voltaP;p.voltaP=null;somb(p.x,p.y);p.x=o.x;p.y=o.y;somb(p.x,p.y);p.inv=Math.max(p.inv,.4);return Math.max(.3,cheia-(3-o.t))}
  const t=pickTgt(pasR(L),aimA);if(!t){say(p.x,p.y-24,'nenhum alvo no alcance','#da77f2');return false}
  const x0=p.x,y0=p.y;somb(x0,y0);atras(t,Math.atan2(t.y-p.y,t.x-p.x));somb(p.x,p.y);p.inv=Math.max(p.inv,T>=2?.8:.45);t.cos=time+1;hurt(t,dmS('passo',L)*costasMul(t),'#da77f2');recMais(9);arco(t.x,ecy(t),Math.atan2(ecy(t)-p.y+8,t.x-p.x),1.2,18,'#da77f2',.2);
  if(q==='a')atordoa(t,1.2);tone(300,1100,.12,'sine',.05);if(q==='b'){p.voltaP={x:x0,y:y0,t:3,cd:cheia};return .3}if(T>=3&&t.dead)return .3},
 adagas(L,v){const T=tierOf(L),q=ramo('adagas'),n=(5+(T>=1?2:0))*(q==='b'?2:1),[dx,dy]=aimDir(v),a0=Math.atan2(dy,dx),d=dmS('adagas',L),vn=d*.22*(q==='a'?2:1);for(let i=0;i<n;i++)shot(q==='b'?a0+i/n*6.283:a0+(i-(n-1)/2)*.17,{adaga:1,spd:250,life:.55,dmg:d,pierce:T>=2?1:0,slow:T>=3,c1:'#f8f0fc',c2:'#da77f2',cb:e=>veneno(e,vn,3,'#94d82d')});noise(.1,.06,4500);tone(1000,500,.08,'triangle',.03)},
 fumaca(L){const T=tierOf(L),q=ramo('fumaca');p.invis=3+L*.1;p.fumT=T;if(T>=2)p.prox=1;for(const e of en){if(e.mode==='chase'&&!e.boss){e.atk=null;e.tw=0}}
  for(let i=0;i<40;i++){const a=R()*6.28,s=R()*40;parts.push({x:p.x+Math.cos(a)*4,y:p.y-6,vx:Math.cos(a)*s*2,vy:Math.sin(a)*s-8,life:.9,max:.9,col:R()<.5?'#5f3dc4':'#343a40',sz:3})}
  if(T>=3)for(const e of vivos(p.x,p.y,55))e.slow=Math.max(e.slow||0,3);if(q==='a')zs.push({kind:'fumo',x:p.x,y:p.y,r:46,t:4,int:.5,tick:.2,dmg:dm(L,7,.6),col:'#94d82d',cor:'rgba(95,61,196,.28)'});if(q==='b')p.hp=Math.min(st.maxHp,p.hp+st.maxHp*.15);noise(.4,.1,900);tone(400,100,.4,'sine',.04)},
 sentenca(L){const T=tierOf(L),t=pickTgt(senR(L),aimA);if(!t){say(p.x,p.y-24,'nenhum alvo no alcance','#da77f2');return false}
  p.sent={e:t,n:8+(T>=2?2:0),k:0,L,T,q:ramo('sentenca'),d:dmS('sentenca',L)};say(t.x,t.y-t.h-12,'sentença','#da77f2');mark(t.x,t.y,26,'rune',1.6);fx.flash=Math.max(fx.flash,.15);tone(90,600,.6,'sawtooth',.05)},
 tripla(L,v){const T=tierOf(L),q=ramo('tripla'),n=3+(T>=1?2:0)+(T>=3?2:0),[dx,dy]=aimDir(v),a0=Math.atan2(dy,dx);for(let i=0;i<n;i++)shot(a0+(i-(n-1)/2)*(q==='a'?.025:.13),{seta:1,spd:320-(q==='a'?i*12:0),life:.7,dmg:dmS('tripla',L),pierce:T>=2?1:0,burn:q==='b',kf:T>=3?210:0,c1:q==='b'?'#ffe066':'#f4fce3',c2:q==='b'?'#ff922b':'#a9e34b'});tone(1000,300,.1,'triangle',.04);noise(.08,.05,5000)},
 armadilha(L){const T=tierOf(L),max=T>=3?3:1;p.trap=p.trap||[];p.trap.push({x:aim.x,y:aim.y,t:20,arma:.35,L,T,q:ramo('armadilha'),d:dmS('armadilha',L)});while(p.trap.length>max)p.trap.shift();tone(300,200,.1,'square',.03)},
 perfura(L,v){const T=tierOf(L),q=ramo('perfura'),[dx,dy]=aimDir(v),f=(p.rec||0)/100;shot(Math.atan2(dy,dx),{seta:2,spd:380,life:.7+(T>=1?.3:0),dmg:dmS('perfura',L)*(1+.8*f),pierce:99,shat:T>=3?8:0,shc:'#a9e34b',c1:'#f4fce3',c2:'#a9e34b',mul:q==='a'?e=>e.boss||e.tonto>0||e.fz>0||e.slow>0?1.4:1:null,cb:T>=2?e=>atordoa(e,.7):null});p.rec=0;
  if(q==='b'){corre(-dx,-dy,34,'#a9e34b');p.dx=dx;p.dy=dy;p.inv=Math.max(p.inv,.45)}shake=Math.max(shake,3);tone(700,120,.2,'sawtooth',.05);noise(.15,.1,3000)},
 chuva(L){const T=tierOf(L),q=ramo('chuva');zs.push({kind:'chuva',x:q==='a'?p.x:aim.x,y:q==='a'?p.y:aim.y,segue:q==='a',r:chuR(L),t:T>=2?6.5:5,int:.35,tick:.3,dmg:dmS('chuva',L)*(q==='b'?1.5:1),nk:1,tonEnd:T>=3,col:'#a9e34b',cor:'rgba(169,227,75,.16)'});tone(500,1200,.4,'triangle',.04)}};
const somb=(x,y)=>{burst(x,y-6,'#5f3dc4',16,45,.45);burst(x,y-6,'#da77f2',8,60,.35)};
const bolts2=(x0,y0,x1,y1,c)=>{const n=Math.max(1,dist(x0,y0,x1,y1)/6|0);for(let i=0;i<=n;i++)fx.sp.push({x:x0+(x1-x0)*i/n,y:y0+(y1-y0)*i/n,vx:(x1-x0)*.6,vy:(y1-y0)*.6,life:.12+.2*i/n,max:.35,col:i%2?c:'#ffffff',len:.12})};
// põe o herói atrás do alvo (do lado oposto ao ângulo dado), em chão livre
function atras(t,a){const r=egap(t)+3;for(const g of [0,.6,-.6,1.2,-1.2,2,-2,3.1]){const x=limX(t.x+Math.cos(a+g)*r),y=limY(ecy(t)+7+Math.sin(a+g)*r*.8);if(!solidAt(x,y)){p.x=x;p.y=y;return}}}
for(const k in CLSC){const f=CLSC[k];CAST[k]=(L,v,x)=>{const x0=p.x,y0=p.y,r=f(L,v,x);if(r!==false)castFx(k,L,x0,y0);return r}}
// alcance e prévia de cada golpe (chamado por reach)
function clsReach(id,L){switch(id){case 'base':return S.cls==='arqueiro'?{k:'dir',r:Math.round(EL.q.b.spd*.8)}:{k:'cone',r:alcBase(),w:CLSD[S.cls].w||1};
 case 'corte':return{k:'dir',r:corteR(L)};case 'escudada':return{k:'dir',r:escR(L)};case 'contra':return{k:'self',r:contraR};case 'danca':return{k:'self',r:danR(L)};case 'mil':return{k:'self',r:milR(L)};
 case 'muralha':return{k:'self',r:16};case 'abalo':return{k:'self',r:abaR(L)};case 'estandarte':return{k:'self',r:domR(id,L)};case 'passo':return{k:'tgt',r:pasR(L)};case 'adagas':return ramo('adagas')==='b'?{k:'self',r:120}:{k:'cone',r:130,w:.5};
 case 'fumaca':return{k:'self',r:46};case 'sentenca':return{k:'tgt',r:senR(L)};case 'tripla':return{k:'cone',r:200,w:ramo('tripla')==='a'?.08:.3};case 'armadilha':return{k:'pt',r:PTR,a:ramo('armadilha')==='a'?48:14};
 case 'perfura':return{k:'dir',r:Math.round(380*(.7+(tierOf(L)>=1?.3:0)))};case 'chuva':return ramo('chuva')==='a'?{k:'self',r:chuR(L)}:{k:'pt',r:PTR,a:chuR(L)}}return null}
// 3º círculo: a esquiva. 5º: quem chega perto
function clsEsquiva(k){if(k==='e')recMais(15);else if(k==='s'||k==='q')recMais(20);else if(k==='c'){const v=Math.round(st.maxHp*.1);if(!(p.sh>v)){p.sh=v;p.shT=2.5;p.shB=0;p.shM=0;p.shR=''}}}
function clsPresenca(k,L){for(const e of L){if(k==='c'||k==='q')e.slow=Math.max(e.slow||0,1.5);else if(k==='s')e.fragil=time+1.2;else if(k==='e'){hurt(e,st.atk*.45,'#ff8787',1);arco(e.x,ecy(e),R()*6.28,1,12,'#ff8787',.2)}}}
// ================= a cada quadro =================
// parte dos monstros: veneno, tontura e perder o herói de vista. true: o monstro não faz mais nada neste quadro
function clsInimigo(e,dt){const v=e.vn;if(v){v.t-=dt;if((v.k-=dt)<=0){v.k=.5;hurt(e,v.d,v.c,1);if(R()<.6)burst(e.x,ecy(e),v.c,3,20,.3);if(e.dead)return true}if(v.t<=0)e.vn=null}
 if(e.tonto>0){e.tonto-=dt;if(R()<dt*8)parts.push({x:e.x+R()*12-6,y:e.y-e.h-3,vx:0,vy:-8,life:.4,max:.4,col:'#ffe066',sz:1});if(e.kx||e.ky){const k=Math.exp(-7*dt);stepMove(e,e.kx*dt,e.ky*dt);e.kx*=k;e.ky*=k;if(Math.hypot(e.kx,e.ky)<4)e.kx=e.ky=0}return true}
 if(p.invis>0&&e.mode==='chase'&&!e.boss&&!e.eco){const [vx,vy,s]=wander(e,dt);if(R()<dt*.8)say(e.x,e.y-e.h-6,'?','#ced4da');stepMove(e,vx*s*dt,vy*s*dt);return true}
 return false}
function clsTick(dt){const c=S.cls;for(const g of golpes)g.l-=dt;for(let i=golpes.length;i--;)if(golpes[i].l<=0)golpes.splice(i,1);
 if(p.dead||p.room){if(p.rec||p.gira||p.mil||p.sent||p.mur||p.contra||p.invis>0||p.voltaP||(p.dep&&p.dep.length))clsZera();return}
 // recurso: cada classe enche de um jeito
 if(c==='espadachim'){if((p.recT=(p.recT||0)+dt)>3)recMais(-14*dt)}
 else if(c==='cavaleiro'){if(!en.some(e=>e.mode==='chase'))recMais(-3*dt)}
 else if(c==='assassino')recMais(dt*(p.invis>0?45:en.some(e=>!e.dead&&e.mode==='chase'&&dist(e.x,e.y,p.x,p.y)<280)?0:18));
 else if(c==='arqueiro')recMais(dt*(p.moving?-40:38));
 if(p.prov>0)p.prov-=dt;if(p.invis>0&&(p.invis-=dt)<=0)p.prox=0;
 if(p.dep&&p.dep.length){const L=p.dep;p.dep=[];for(const q of L)(q.t-=dt)<=0?q.f():p.dep.push(q)}
 if(p.voltaP&&(p.voltaP.t-=dt)<=0){cd.passo=Math.max(cd.passo||0,p.voltaP.cd-3);p.voltaP=null}
 if(p.contra){const C=p.contra;if(C.q==='a')for(const b of ep)if(dist(b.x,b.y,p.x,p.y-7)<26){b.life=0;spark(b.x,b.y,'#fff3bf',4,70)}if((C.t-=dt)<=0)p.contra=null}
 if(p.mur){const M=p.mur;if(M.q==='b')p.hp=Math.min(st.maxHp,p.hp+st.maxHp*.03*dt);if((M.t-=dt)<=0){p.mur=null;if(M.T>=3&&M.ab>0)ondaChao(p.x,p.y,62,Math.min(dm(M.L,40,4),dm(M.L,10,1)+M.ab*1.5),'#ffd8a8',.6,160)}}
 if(p.gira){const G=p.gira;G.t-=dt;p.dir=['d','r','u','l'][(time*16|0)%4];if((G.k-=dt)<=0){G.k=.25;arco(p.x,p.y-8,R()*6.28,Math.PI,G.r,'#ff8787',.24);noise(.07,.05,3000);const L=vivos(p.x,p.y-8,G.r);for(const e of L){hurt(e,G.d,'#ff8787',1);domGolpe(e)}if(L.length)recMais(3)}
  if(G.t<=0){p.gira=null;if(G.T>=3)ondaChao(p.x,p.y,G.r+6,G.d*1.5,'#ff8787',1,240)}}
 if(p.mil){const M=p.mil;p.inv=Math.max(p.inv,.2);M.t-=dt;if((M.k-=dt)<=0){M.k=.16;const A=vivos(p.x,p.y,M.r);if(A.length){const e=M.q==='a'?A.reduce((a,b)=>b.hp>a.hp?b:a):A[R()*A.length|0],a=R()*6.28;hurt(e,M.d*(M.q==='a'?1.3:1),'#ff8787',1);arco(e.x,ecy(e),a,1.5,e.r+16,'#ff8787',.2);arco(e.x,ecy(e),a+2,1,e.r+10,'#ffffff',.16);if(p.lim)fx.gh.push({x:e.x+Math.cos(a)*(e.r+10),y:e.y+Math.sin(a)*8,img:tint(p.lim,'#ff8787',.6),fl:Math.cos(a)>0,life:.22,l0:.3});if(M.q==='b')p.hp=Math.min(st.maxHp,p.hp+st.maxHp*.01);tone(900+R()*700,400,.05,'triangle',.025)}}
  if(M.t<=0){p.mil=null;p.inv=Math.max(p.inv,.5);recMais(100);if(M.T>=3){ondaChao(p.x,p.y,M.r*.8,M.d*4,'#ff8787',0,200);arco(p.x,p.y-8,0,Math.PI,M.r*.8,'#fff5f5',.4)}}}
 if(p.sent)sentTick(dt);
 if(p.trap&&p.trap.length){for(const t of p.trap){t.t-=dt;t.arma-=dt;if(t.arma>0||t.t<=0)continue;const e=en.find(e=>!e.dead&&e.mode!=='ret'&&!(TYPES[e.type].fly&&e.mode!=='chase')&&dist(t.x,t.y,e.x,e.y)<11+e.r*.6);if(!e)continue;t.t=0;const fogo=t.q==='a',r=fogo?48:t.T>=2?32:0,A=r?en.filter(o=>!o.dead&&o.mode!=='ret'&&dist(t.x,t.y,o.x,o.y)<r+o.r):[e];
   for(const o of A){hurt(o,t.d*(o===e?1:.55),fogo?'#ff922b':'#a9e34b');if(fogo)ignite(o,t.d*.5);atordoa(o,1.6+(t.T>=1?.9:0));if(o.boss)o.slow=Math.max(o.slow||0,2.5);if(t.q==='b')o.fragil=time+5}
   if(fogo){burst(t.x,t.y,'#ff8a2b',34,120,.5);pulse(t.x,t.y,'#ffd43b',r,.4,3);noise(.35,.2,700)}else{pulse(t.x,t.y,'#a9e34b',r||18,.35,2);spark(t.x,t.y-3,'#ced4da',10,90)}shake=Math.max(shake,3);tone(900,150,.1,'square',.05)}p.trap=p.trap.filter(t=>t.t>0)}
 if(!S.ach.cls1&&S.story>=2&&state==='play'&&!cena&&inTown(p.x,p.y)&&!en.some(e=>e.boss&&e.mode==='chase')){S.ach.cls1=1;banner('Novo: escolha a sua classe','Espadachim, cavaleiro, assassino ou arqueiro, em Menu > Status, dentro da vila')}}
function sentTick(dt){const Q=p.sent;p.inv=Math.max(p.inv,.25);if((Q.k-=dt)>0)return;Q.k=.12;
 if(Q.e.dead||Q.e.mode==='ret'){const n=Q.T>=3&&Q.n>0?nearest(p.x,p.y,130):null;if(!n){p.sent=null;p.inv=Math.max(p.inv,.5);return}Q.e=n;say(n.x,n.y-n.h-12,'sentença','#da77f2')}
 const e=Q.e;atras(e,Q.n*2.4);somb(p.x,p.y);e.cos=time+1;hurt(e,Q.d,'#da77f2',1);arco(e.x,ecy(e),Q.n*2.4+3.14,1.3,e.r+16,'#da77f2',.2);tone(700+Q.n*60,300,.06,'triangle',.03);
 if(Q.q==='b')for(const o of vivos(e.x,ecy(e),36))if(o!==e)hurt(o,Q.d*.4,'#da77f2',1);
 if(!e.dead&&!e.boss&&!e.eco&&e.type!=='pylon'&&e.hp<e.max*(Q.q==='a'?.4:.25)){say(e.x,e.y-e.h-16,'fim','#fa5252');hurt(e,e.hp*3+1,'#da77f2',1)}
 if(--Q.n<=0){p.sent=null;p.inv=Math.max(p.inv,.5)}}
// ================= trocar de classe =================
const gastos=sk=>Object.values(sk||{}).reduce((a,v)=>a+v,0)-1;
const clsNao=()=>!p||p.dead?'Agora não dá':cena||!p.room&&!inTown(p.x,p.y)?'Só dentro da vila':en.some(e=>!e.dead&&e.mode==='chase')?'Termine a luta antes':'';
// os pontos voltam, e a constelação de cada classe fica guardada para quando o herói voltar a ela
function trocaClasse(c){if(!CLS[c]||c===S.cls||clsNao())return false;S.cla[S.cls]={sk:S.sk,eq:S.eq,ram:S.ram,bas:S.bas};S.skillPts+=gastos(S.sk);
 const n=S.cla[c];delete S.cla[c];const ok=n&&gastos(n.sk)<=S.skillPts;S.cls=c;S.sk=ok?n.sk:{base:1};S.eq=ok?n.eq:[null,null,null,null];S.ram=ok?n.ram:{};S.bas=ok?n.bas:CLS[c].el;S.skillPts-=gastos(S.sk);
 cd={};al=[];p.dom=[];p.volta=null;p.aura=0;p.sh=0;clsZera();recompute();p.hp=Math.min(p.hp,st.maxHp);clsHud();tone(300,1200,.5,'triangle',.05);burst(p.x,p.y-8,CLS[c].c,40,90,.8);banner('Classe: '+CLS[c].n,ok?'A sua constelação voltou como estava':'Distribua os pontos em Menu > Habilidades');save();return true}
function clsCard(){const nao=clsNao(),c=claDe();return `<div class="card2 clsc"><h4>Classe: ${esc(c.n)}</h4><p>${esc(c.d)}${c.rec?` <b>${esc(c.rec)}:</b> ${esc(c.recT)}`:''}</p><div class="clsl">${Object.entries(CLS).map(([k,o])=>`<button class="ghost sm${k===S.cls?' on':''}" style="--c:${o.c}" data-act="cls" data-k="${k}" aria-pressed="${k===S.cls}" ${nao&&k!==S.cls?'disabled':''} title="${esc(o.d)}"><img src="${retrato(k,S.outfit)}" alt=""><span>${esc(o.n)}</span></button>`).join('')}</div><p class="clsn">${nao?esc(nao)+' para trocar de classe.':'Trocar é grátis. Os pontos voltam, e cada classe guarda a sua constelação.'}</p></div>`}
// nome da arma: o cajado de cada um vira sabre, gládio, punhal ou arco
const armaT=(t,c=S.cls)=>{if(c==='mago'||!CLS[c])return t;const a=CLS[c].arma;return t.replace(/^O cajado (de|do) /,'Feito do cajado $1 ').replace(/^(.*)$/s,m=>/^Feito do/.test(m)?m:m.replace(/Cajado/g,a).replace(/cajado/g,a.toLowerCase()))};
// nas conversas, quem chamava o herói de mago usa a classe dele
const chama2=t=>S.cls==='mago'||typeof t!=='string'?t:t.replace(/, mago(?=[,.!?…])/g,', '+claDe().n.toLowerCase());
// barra do recurso
let recTx='';function clsHud(){const b=$('rcB'),r=claDe().rec,on=!!r;if(b.hidden===on)b.hidden=!on;if(!on)return;const v=Math.round(p.rec||0),t=r+v;if(t===recTx)return;recTx=t;$('rcI').style.width=v+'%';$('rcT').textContent=r;b.style.setProperty('--c',claDe().c);b.classList.toggle('cheia',v>=100)}
// ================= desenho =================
const CLSF={},CLSCOR={espadachim:[352,1.05,.95],cavaleiro:null,assassino:[276,.8,.62],arqueiro:[104,.85,.72]},RETR={};
for(const k of Object.keys(CLSCOR)){const i=new Image();i.onload=()=>jogoCarregado(()=>{const c=mk(i.width,i.height);c.getContext('2d').drawImage(i,0,0);CLSF[k]={c,f:{}};for(const r in RETR)delete RETR[r]});i.src='sprites/classe-'+k+'.png'}
const matiz=h=>{const [r,g,b]=h.slice(1).match(/../g).map(c=>parseInt(c,16)/255),M=Math.max(r,g,b),m=Math.min(r,g,b);if(M===m)return 0;const d=M-m;return((M===r?(g-b)/d:M===g?2+(b-r)/d:4+(r-g)/d)*60+360)%360};
// quadros da classe com a cor da roupa: a capa azul da folha muda de matiz
function vesteDe(c,o){const F=CLSF[c];if(!F)return OUTFITS[o];if(F.f[o])return F.f[o];const q=o==='basica'?CLSCOR[c]:[matiz(OUTFITS[o].c),.95,.95],s=q?recol(F.c,(h,s,v)=>h>=187&&h<=254&&v>=.38&&s>.2?[q[0],Math.min(1,s*q[1]),Math.min(1,v*q[2])]:null):F.c;
 const fr=[0,1,2].map(r=>[0,1,2,3,4].map(i=>crop(s,i*52,r*33,52,33))),one=trim(fr[0][0]);return F.f[o]={fr,spr:one,sw:one.width}}
const veste=()=>S.cls==='mago'?OUTFITS[S.outfit]:vesteDe(S.cls,S.outfit);
function retrato(c,o){o=OUTFITS[o]?o:'basica';if(!CLS[c]||c==='mago'||!CLSF[c])return OUTFITS[o].img;const k=c+o+S.staff;if(RETR[k])return RETR[k];const V=vesteDe(c,o),a=mk(52,40),g=a.getContext('2d');desArma(g,c,26,38,0,0,false,0,-1,0);g.drawImage(V.fr[0][0],0,5);desArma(g,c,26,38,0,0,false,1,-1,0);
 const t=trim(a),d=mk(70,100),q=d.getContext('2d'),s=Math.max(1,Math.min(70/t.width,100/t.height)|0);q.imageSmoothingEnabled=false;q.drawImage(t,(70-t.width*s)/2|0,100-t.height*s,t.width*s,t.height*s);return RETR[k]=d.toDataURL()}
// onde fica a mão em cada quadro da folha (linhas: baixo, lado, cima)
const MAO=[[[31,24],[31,24],[29,25],[31,24],[33,19]],[[31,23],[30,23],[31,23],[31,23],[33,20]],[[31,22],[32,22],[31,22],[31,22],[33,17]]];
let soArma=0; // ícone da loja: sem o escudo
// desenha a arma. fase 0: por trás do corpo, 1: pela frente. k: andamento do golpe (0 a 1) ou -1 parado. Devolve a ponta
function desArma(g,c,x,y,lin,col,fl,fase,k,ang){const SF=STAFFS[S.staff]||STAFFS.aprendiz,s=fl?-1:1,m=MAO[lin][col],hx=Math.round(x+s*(m[0]-26)),hy=Math.round(y+m[1]-33),atk=k>=0,tras=lin===2,P=(X,Y,co,w=1,h=1)=>{g.fillStyle=co;g.fillRect(Math.round(X),Math.round(Y),w,h)},ini=-1.15,pr=dk(SF.gem,.75);
 const lamina=(X,Y,a,L,e,co)=>{const cs=Math.cos(a),sn=Math.sin(a);for(let i=-1;i<=L;i++)P(X+cs*i-.5,Y+sn*i-.5,'#1a1428',e+2,e+2);for(let i=2;i<=L-1;i++){P(X+cs*i,Y+sn*i,co,e,e);if(i%2)P(X+cs*i,Y+sn*i,'#ffffff')}P(X-cs,Y-sn,SF.wood,2,2);P(X+cs-sn*2,Y+sn+cs*2,SF.wood);P(X+cs+sn*2,Y+sn-cs*2,SF.wood);P(X+cs,Y+sn,SF.gem,2,2);return[X+cs*L,Y+sn*L]};
 const w=(CLSD[c].w||1)*1.1,sw=p&&p.gol%2?1:-1,a=atk?ang+sw*w*(k*2.6-1.3>1?1:k*2.6-1.3):fl?Math.PI-ini:ini;let tip=[hx+Math.cos(a)*10,hy+Math.sin(a)*10];
 if(c==='cavaleiro'){const mur=p&&p.mur&&atk!==null&&g===cx,frente=mur||!tras;
  if((frente?1:0)===fase&&!soArma){let X=lin===1?x+s*(mur?6:-1):x-6,Y=y-10;if(mur){const b=Math.atan2(aim.y-(y-8),aim.x-x);X=x+Math.cos(b)*8;Y=y-9+Math.sin(b)*5}X=Math.round(X);Y=Math.round(Y);const co=EL.c?dk(SF.gem,.8):pr;P(X-4,Y-5,'#1a1428',9,9);P(X-3,Y+4,'#1a1428',7,1);P(X-2,Y+5,'#1a1428',5,1);P(X-3,Y-4,'#e9ecef',7,7);P(X-2,Y+3,'#ced4da',5,1);P(X-1,Y+4,'#adb5bd',3,1);P(X-2,Y-3,co,5,6);P(X,Y-3,'#fff3bf',1,7);P(X-2,Y-1,'#fff3bf',5,1)}
  if((tras?0:1)===fase)tip=lamina(hx,hy,a,12,2,'#dee2e6')}
 else if(c==='espadachim'){if((tras?0:1)===fase)tip=lamina(hx,hy,a,15,1,'#ced4da')}
 else if(c==='assassino'){if((tras?0:1)===fase){tip=lamina(hx,hy,atk?ang+(sw>0?.2:-.35):a,8,1,'#e5dbff');const ox=Math.round(x-s*(lin===1?-2:6));if(!soArma)lamina(ox,hy+(lin===1?1:0),atk?ang+(sw>0?-.35:.2):Math.PI-a,7,1,'#d0bfff')}}
 else if(c==='arqueiro'){if((tras?0:1)===fase){const b=atk?ang:lin===1?(fl?Math.PI:0):lin===2?-.9:.35,X=hx+Math.cos(b)*2,Y=hy-3+Math.sin(b)*2,pt=t=>[X-Math.cos(b)*4+Math.cos(b+t*1.25)*7.5,Y-Math.sin(b)*4+Math.sin(b+t*1.25)*7.5];
   for(let i=-10;i<=10;i++){const [u,v]=pt(i/10);P(u-1,v-1,'#1a1428',3,3)}const [u0,v0]=pt(-1),[u1,v1]=pt(1),pu=atk&&k<.35?3:0,mx=(u0+u1)/2-Math.cos(b)*pu,my=(v0+v1)/2-Math.sin(b)*pu;for(let i=0;i<=8;i++){P(u0+(mx-u0)*i/8,v0+(my-v0)*i/8,'#f1f3f5');P(u1+(mx-u1)*i/8,v1+(my-v1)*i/8,'#f1f3f5')}
   for(let i=-10;i<=10;i++){const [u,v]=pt(i/10);P(u,v,Math.abs(i)>7?SF.gem:SF.wood)}tip=[X+Math.cos(b)*5,Y+Math.sin(b)*5];if(atk&&k<.35)for(let i=-3;i<6;i++)P(X+Math.cos(b)*i,Y+Math.sin(b)*i,i>4?'#ffffff':'#d9b382')}}
 return tip}
// chamado por drawActor antes (0) e depois (1) do corpo do herói
function drawArma(fase,fl){if(S.cls==='mago'||!CLSF[S.cls]||p.dg||p.mil)return;const d=p.dir||'d',lin=d==='d'?0:d==='u'?2:1,atk=p.atkT>time,col=atk?4:p.moving?[1,2,3,2][(time*9|0)%4]:0,k=atk?Math.min(1,1-(p.atkT-time)/.25):-1;cx.save();if(p.invis>0)cx.globalAlpha=.35;const t=desArma(cx,S.cls,p.x,p.y,lin,col,fl,fase,k,Math.atan2(aim.y-(p.y-8),aim.x-p.x));cx.restore();if((lin===2?0:1)===fase)p.pt=t}
// chão: armadilhas (chamado por draw, com o domínio)
function clsChao(){if(!p)return;for(const t of p.trap||[]){if(!vis(t.x,t.y,14))continue;const x=Math.round(t.x),y=Math.round(t.y),on=t.arma<=0;cx.globalAlpha=t.t<2?.5:1;cx.fillStyle='#0008';cx.beginPath();cx.ellipse(x,y+1,9,5,0,0,7);cx.fill();cx.strokeStyle=t.q==='a'?'#ff922b':'#868e96';cx.lineWidth=2;cx.beginPath();cx.ellipse(x,y,7,4,0,0,7);cx.stroke();cx.fillStyle='#e9ecef';for(let i=0;i<8;i++){const a=i/8*6.283;cx.fillRect(Math.round(x+Math.cos(a)*6),Math.round(y+Math.sin(a)*3)-(on?2:0),1,on?3:1)}cx.fillStyle=on?'#a9e34b':'#868e96';cx.fillRect(x-1,y-1,2,2);cx.globalAlpha=1}
 if(p.contra&&!p.dead){const a=time*7;cx.strokeStyle='#ffe066';cx.lineWidth=1.5;cx.globalAlpha=.85;for(let i=0;i<3;i++){cx.beginPath();cx.ellipse(p.x,p.y-2,15,8,0,a+i*2.09,a+i*2.09+1.2);cx.stroke()}cx.globalAlpha=1}
 if(p.sent&&!p.sent.e.dead){const e=p.sent.e;cx.strokeStyle='#da77f2';cx.lineWidth=1.5;cx.beginPath();cx.ellipse(e.x,e.y,e.r+8,(e.r+8)*.55,0,0,7);cx.stroke()}
 const D0=p.dom&&p.dom.find(d=>d.k==='estandarte');if(D0){const x=Math.round(D0.x),y=Math.round(D0.y),f=Math.sin(time*5)*1.5;cx.globalAlpha=Math.min(1,D0.t);cx.fillStyle='#1a1428';cx.fillRect(x-1,y-40,3,41);cx.fillStyle='#8d5a2b';cx.fillRect(x,y-39,1,39);cx.fillStyle='#ffd43b';cx.fillRect(x-1,y-42,3,3);
  for(let i=0;i<17;i++){const o=Math.round(Math.sin(time*6-i*.45)*i*.09),h=i>12?14-(i-12)*2:14;cx.fillStyle=i<1||i>15?'#1a1428':i%6<3?'#1c7ed6':'#1971c2';cx.fillRect(x+2+i,y-38+o,1,h);if(i>4&&i<11){cx.fillStyle='#ffd43b';cx.fillRect(x+2+i,y-33+o,1,2);if(i===7||i===8)cx.fillRect(x+2+i,y-36+o,1,8)}}cx.globalAlpha=1}}
// no ar: arcos de lâmina e a cúpula da Muralha (chamado por fxTop)
function clsTopo(){for(const g of golpes){if(!vis(g.x,g.y,g.r+8))continue;const k=1-g.l/g.max,v=Math.min(1,k*1.9),t0=Math.max(0,k*1.5-.5),a0=g.a-g.w*g.s,a1=a0+2*g.w*v*g.s,a2=a0+2*g.w*t0*g.s,n=7;for(let i=0;i<n;i++){const b0=a2+(a1-a2)*i/n,b1=a2+(a1-a2)*(i+1)/n;cx.globalAlpha=(1-k)*(.25+.75*(i+1)/n);cx.strokeStyle=g.c;cx.lineWidth=1+5*(i+1)/n;cx.beginPath();cx.arc(g.x,g.y,g.r*.82,b0,b1,g.s<0);cx.stroke();cx.strokeStyle='#ffffff';cx.lineWidth=1+(i+1)/n;cx.beginPath();cx.arc(g.x,g.y,g.r*.9,b0,b1,g.s<0);cx.stroke()}}cx.globalAlpha=1;
 if(p&&p.mur&&!p.dead){const a=.4+.2*Math.sin(time*9);glow(p.x,p.y-10,24,'#ffd8a8',.35);cx.strokeStyle=`rgba(255,216,168,${a})`;cx.lineWidth=2;cx.beginPath();cx.ellipse(p.x,p.y-9,15,17,0,0,7);cx.stroke()}
 if(p&&S.cls==='cavaleiro'&&p.rec>=100&&!p.dead)glow(p.x,p.y-9,20,'#ffd43b',.3+.15*Math.sin(time*8));
 if(p&&S.cls==='assassino'&&p.rec>=100&&!p.dead)glow(p.x,p.y-9,18,'#5f3dc4',.35+.1*Math.sin(time*5));
 if(p)for(const z of zs)if(z.kind==='chuva')for(let i=0;i<(OPC.fx?7:3);i++){const s=(time*2.6+i*.137)%1,q=i*2.4+Math.floor(time*2.6+i*.137)*1.7,r=Math.sqrt((i*.37+Math.floor(time*2.6+i*.137)*.61)%1)*z.r,x=z.x+Math.cos(q)*r,y=z.y+Math.sin(q)*r*.7-(1-s)*90;cx.globalAlpha=.9;cx.strokeStyle='#d8f5a2';cx.lineWidth=1;cx.beginPath();cx.moveTo(x+3,y-10);cx.lineTo(x,y);cx.stroke();cx.fillStyle='#fff';cx.fillRect(x|0,y|0,1,2);cx.globalAlpha=1}}
// flecha, adaga e onda de lâmina (chamado por fxTop no lugar do orbe)
function clsTiro(b,c,s){if(b.onda){glow(b.x,b.y,16,b.c2,.5);cx.strokeStyle=b.c2;cx.lineWidth=3;const a=Math.atan2(s,c);cx.beginPath();cx.arc(b.x-c*8,b.y-s*8,13,a-1,a+1);cx.stroke();cx.strokeStyle='#fff';cx.lineWidth=1;cx.beginPath();cx.arc(b.x-c*8,b.y-s*8,14,a-.8,a+.8);cx.stroke();return}
 const L=b.adaga?4:b.seta===2?11:7;glow(b.x,b.y,b.seta===2?13:7,b.c2,.55);cx.strokeStyle=b.adaga?'#e5dbff':'#d9b382';cx.lineWidth=b.seta===2?2:1.4;cx.beginPath();cx.moveTo(b.x-c*L,b.y-s*L);cx.lineTo(b.x+c*2,b.y+s*2);cx.stroke();
 cx.fillStyle='#fff';cx.beginPath();cx.moveTo(b.x+c*5,b.y+s*5);cx.lineTo(b.x-s*2,b.y+c*2);cx.lineTo(b.x+s*2,b.y-c*2);cx.fill();if(b.seta){cx.strokeStyle=b.c2;cx.lineWidth=1;for(const q of [1,-1]){cx.beginPath();cx.moveTo(b.x-c*L,b.y-s*L);cx.lineTo(b.x-c*(L+3)-s*2*q,b.y-s*(L+3)+c*2*q);cx.stroke()}}}
// ícone da arma na loja e no equipamento
const ARMI={};function armaImg(o){const c=S.cls;if(c==='mago')return o.img;const k=c+o.n;if(ARMI[k])return ARMI[k];const a=mk(24,24),g=a.getContext('2d'),s0=S.staff,id=Object.keys(STAFFS).find(q=>STAFFS[q]===o);S.staff=id||s0;
 const m=MAO[1][0],x=(c==='arqueiro'?10:5)-(m[0]-26),y=(c==='arqueiro'?15:18)-(m[1]-33);soArma=1;desArma(g,c,x,y,1,0,false,1,-1,0);soArma=0;S.staff=s0;return ARMI[k]=big(trim(a))}
