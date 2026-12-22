// Crônicas do Herói das Alagoas: IA por espécie, golpes anunciados e chefes.
// Parte do jogo dividido em arquivos (Fase 1, E7). Os arquivos de js/ carregam em ordem no index.html e
// dividem o mesmo escopo global; o game.js, por último, dá a partida.
// ================= IA por espécie =================
// call: distância em que avisa os do mesmo tipo (lobo uiva para a matilha) · leash: até onde persegue fora do habitat (zd)
// flank: lobo chega pelo lado · run: morcego bate e foge · root: cogumelo não sai de perto do ninho, atira de longe
// ally: morde as invocações do necromante que estiverem no caminho
const AIP={slime:{call:46,leash:1.6,ally:1},bat:{call:70,leash:1.8,run:.9,ally:1},wolf:{call:150,leash:2,flank:44,ally:1},skel:{call:90,leash:1.7,ally:1},
ghost:{call:0,leash:1.9,ally:1},mush:{call:60,leash:1.15,root:1,ally:1}};
function callPack(e){const A=AIP[e.type];if(!A||!A.call||e.boss)return;if(e.type==='wolf'){tone(300,520,.5,'triangle',.03);say(e.x,e.y-e.h-14,'auuu!','#ced4da')}
 for(const o of en)if(o!==e&&!o.dead&&o.type===e.type&&o.z===e.z&&o.mode==='idle'&&dist(o.x,o.y,e.x,e.y)<A.call)setTimeout(()=>{if(!o.dead&&o.mode==='idle'&&state==='play')aggro(o)},120+R()*300|0)}
// aliado mais perto no caminho do monstro (só se estiver mais perto que o mago)
function allyNear(e,dp){let b=null,bd=Math.min(dp-6,30);for(const a of al){if(a.life<=0)continue;const d=dist(e.x,e.y,a.x,a.y);if(d<bd){bd=d;b=a}}return b}
function biteAlly(e,a){if(e.ct>time)return;e.ct=time+1.2;a.life-=Math.max(1,e.dmg*.15);a.hf=.2;burst(a.x,a.y-6,'#69db7c',6,30,.3);tone(260,140,.06,'square',.015)}
// passo com desvio: monstro que anda não atravessa casas, árvores, cercas nem água; tenta deslizar pela parede
// e, se não der, contorna girando para um lado (e.sd) por um tempo
function stepOk(e,x,y){return TYPES[e.type].fly||e.boss?true:!solidAt(x,y)||solidAt(e.x,e.y)/* nasceu dentro de algo: deixa sair */}
function stepMove(e,mx,my){const L=Math.hypot(mx,my);if(L<1e-4)return;const a0=Math.atan2(my,mx),tr=a=>{const x=e.x+Math.cos(a)*L,y=e.y+Math.sin(a)*L;if(stepOk(e,x,y)){e.x=x;e.y=y;return 1}return 0};
 if(!e.so){if(tr(a0))return;e.sd=e.sd||(R()<.5?1:-1);e.so=0}
 // seguindo a parede: tenta voltar aos poucos para a direção certa; se não der, abre mais o ângulo
 for(const k of [-1,0,1,2,3]){const so=Math.max(0,Math.min(2.8,Math.abs(e.so)+k*.35));if(tr(a0+e.sd*so)){e.so=so*e.sd||0;if(!so)e.so=0;return}}
 if(Math.abs(e.so)>=2.7){e.sd=-e.sd;e.so=0}else e.so=e.sd*Math.min(2.8,Math.abs(e.so)+1.05)/* abre mais no próximo quadro */}
// ================= golpes anunciados =================
// Todo golpe forte tem preparação visível (o monstro pisca e aparece uma marca vermelha no chão), o golpe e uma recuperação
// em que o monstro fica parado: é a janela para contra-atacar. Encostar no monstro machuca pouco (CONTATO); o perigo de verdade
// são os golpes, e eles dão para ver chegando e esquivar.
// w: preparação (s) · r: raio do acerto · cd: intervalo · rec: recuperação parada · rng: distância para começar
// lunge: velocidade do bote (0 = pancada no lugar) · lt: duração do bote · self: a pancada é em volta do próprio monstro
// projéteis crescem com o nível do habitat, mais devagar que o golpe (raiz do aumento)
const lvF=e=>Math.sqrt(e.dmg/TYPES[e.type].dmg);
const CONTATO=.25;// e cada monstro só machuca por contato uma vez a cada 1,2 s (e.ct)
const ch0=e=>e.chg&&!(e.chg.tel>0);// investida do Ogro: é golpe, não contato
const STRIKE={
slime:{w:.55,r:12,cd:1.8,rec:.6,rng:34,lunge:120,lt:.28},
bat:{w:.45,r:11,cd:1.6,rec:.55,rng:46,lunge:180,lt:.3},
wolf:{w:.5,r:13,cd:2,rec:.7,rng:64,lunge:210,lt:.3},
ghost:{w:.6,r:16,cd:2.2,rec:.5,rng:28},
mush:{w:.75,r:26,cd:2.8,rec:.9,rng:30,self:1},
skel:{w:.5,r:14,cd:2,rec:.6,rng:28},
ogre:{w:.8,r:32,cd:2.4,rec:1.1,rng:42,self:1}};
// começa um golpe: guarda o ponto mirado (onde o mago estava), então dá para sair dali
function strikeStart(e,S0){e.atk={ph:'w',t:0,S:S0,w:S0.w*(DF().tel||1),x:S0.self?e.x:p.x,y:S0.self?e.y:p.y,a:Math.atan2(p.y-e.y,p.x-e.x),hit:0};tone(e.boss?160:420,e.boss?120:360,.1,'triangle',.015)}
// um quadro do golpe; devolve [vx,vy,s] para o monstro ou null quando acabou
function strikeTick(e,dt){const A=e.atk,S0=A.S;A.t+=dt;
 if(A.ph==='w'){if(A.t<A.w)return[0,0,0];A.ph='s';A.t=0;e.atkT=time+.3;
  if(!S0.lunge){if(!p.dead&&Math.hypot(p.x-A.x,(p.y-A.y)/.75)<S0.r+3)hit(e.dmg,'golpe',e.x,e.y);burst(A.x,A.y,e.col,e.boss?26:12,e.boss?90:50,.35);shake=Math.max(shake,e.boss?5:2);noise(.15,e.boss?.2:.08,e.boss?400:900);A.ph='r'}
  return[0,0,0]}
 if(A.ph==='s'){const vx=Math.cos(A.a),vy=Math.sin(A.a);if(!A.hit&&!p.dead&&dist(e.x,ecy(e),p.x,p.y-7)<egap(e)+S0.r*.5){A.hit=1;hit(e.dmg,'golpe',e.x,e.y)}if(A.t>=S0.lt){A.ph='r';A.t=0}return[vx,vy,S0.lunge]}
 if(A.t>=S0.rec){e.atk=null;e.acd=S0.cd*(.8+R()*.4);const P=AIP[e.type];if(P&&P.run)e.run=P.run;return null}return[0,0,0]}
// preparação de um ataque à distância: o monstro pisca por t segundos e só então atira (f)
function tell(e,t,f){if(e.tw>0)return;e.tw=t;e.twf=f}
function drawTells(){for(const e of en){if(e.dead)continue;const A=e.atk;
 if(A&&A.ph==='w'){const k=Math.min(1,A.t/A.w);cx.globalAlpha=.25+.45*k;cx.strokeStyle='#ff4d4d';cx.fillStyle='#ff4d4d';cx.lineWidth=1;
  if(A.S.lunge){const L=A.S.lunge*A.S.lt,x1=e.x+Math.cos(A.a)*L,y1=e.y+Math.sin(A.a)*L;cx.globalAlpha*=.6;cx.lineWidth=Math.max(3,egap(e));cx.beginPath();cx.moveTo(e.x,e.y);cx.lineTo(x1,y1);cx.stroke();cx.lineWidth=1}
  else{cx.globalAlpha=.12+.25*k;cx.beginPath();cx.ellipse(A.x,A.y,A.S.r*k,A.S.r*.75*k,0,0,7);cx.fill();cx.globalAlpha=.6+.3*k;cx.beginPath();cx.ellipse(A.x,A.y,A.S.r,A.S.r*.75,0,0,7);cx.stroke()}
  cx.globalAlpha=1}
 if(e.tpW>0){const k=1-e.tpW/.8;cx.globalAlpha=.3+.5*k;cx.strokeStyle='#b197fc';cx.lineWidth=1;cx.beginPath();cx.ellipse(e.tpX,e.tpY,16*k+4,(16*k+4)*.6,0,0,7);cx.stroke();cx.globalAlpha=1}
 if(e.tw>0&&e.twR){const k=1-e.tw/e.twT;cx.globalAlpha=.3+.4*k;cx.strokeStyle=e.twC||'#ff922b';cx.lineWidth=1;cx.beginPath();cx.ellipse(e.x,e.y,e.twR*k,e.twR*.7*k,0,0,7);cx.stroke();cx.globalAlpha=1}}}
// ================= IA dos chefes =================
// janelas de contra-ataque: o Ogro tem couro grosso (70% do dano), mas tonto depois da investida leva 160%;
// Ladislau leva 150% logo depois de se teletransportar (exposto)
function bossMul(e){if(e.type==='ogre')return e.stun>0?1.6:.7;if(e.type==='lich')return e.exp>0?1.5:1;return 1}
function ogreAI(e,dt,dx,dy,d){const f=e.hp/e.max;
if(e.stun>0){e.stun-=dt;if(R()<dt*8)parts.push({x:e.x+R()*24-12,y:e.y-e.h-2,vx:0,vy:-10,life:.5,max:.5,col:'#ffe066',sz:1});return[0,0,0]}
if(e.roar>0){e.roar-=dt;return[0,0,0]}
if(f<.6&&!e.p2){e.p2=1;e.roar=1.4;e.chg=null;banner('O Ogro ficou furioso!','Pule as ondas de choque');shake=7;tone(90,40,.6,'sawtooth',.06)}
if(f<.25&&!e.p3){e.p3=1;e.roar=1.4;e.chg=null;banner('O Ogro perdeu a cabeça!','Pedras vão cair do céu');shake=9;tone(80,30,.7,'sawtooth',.06)}
if(e.p2){e.osl=(e.osl??1.5)-dt;if(e.osl<=0&&!e.chg){e.osl=e.p3?4:5.5;waves.push({x:e.x,y:e.y,r:10,max:160,spd:105,dmg:24,col:'255,146,43'});shake=Math.max(shake,7);noise(.5,.25,300);tone(110,40,.5,'sawtooth',.06);burst(e.x,e.y,'#8d6e4f',30,90,.6)}}
if(e.p3){e.ork=(e.ork??1)-dt;if(e.ork<=0){e.ork=2.6;for(let i=0;i<4;i++)ebombs.push({x:p.x+R()*90-45,y:p.y+R()*60-30,t:1.2,max:1.2,r:20,dmg:28,rock:1})}}
e.och=(e.och??4)-dt;
if(e.chg){const c=e.chg;if(c.tel>0){c.tel-=dt;if(R()<.5)parts.push({x:e.x+R()*20-10,y:e.y,vx:R()*30-15,vy:-R()*20,life:.4,max:.4,col:'#8d6e4f',sz:1});return[0,0,0]}
 c.t-=dt;if(R()<.8)parts.push({x:e.x,y:e.y,vx:-c.vx*40,vy:-c.vy*40,life:.4,max:.4,col:'#adb5bd',sz:2});if(c.t<=0||rectAt(e.x+c.vx*20,e.y+c.vy*20)||zd(e.z,e.x+c.vx*20,e.y+c.vy*20)>1.5||e.y+c.vy*20>WH-8){const bateu=c.t>0;e.chg=null;shake=Math.max(shake,bateu?7:4);e.stun=bateu?2.2:1.2;e.atk=null;if(bateu&&!e.hs){e.hs=1;banner('O Ogro ficou tonto!','Bateu na pedra: ataque agora, ele leva muito mais dano')}say(e.x,e.y-e.h-8,bateu?'tonto!':'ofegante',bateu?'#ffe066':'#ced4da');if(bateu){burst(e.x,e.y,'#8d6e4f',24,70,.5);noise(.3,.2,300)}}return[c.vx,c.vy,e.spd*(e.p3?8:7)]}
if(e.och<=0&&d<230&&d>30){e.och=e.p3?3.8:e.p2?5:6.5;e.chg={vx:dx/d,vy:dy/d,tel:.85,t:1};say(e.x,e.y-e.h-6,'!!','#ff6b6b');tone(200,90,.5,'sawtooth',.05)}
return null}
function bossFx(dt){for(const w of waves){w.r+=w.spd*dt;const pd=Math.hypot(p.x-w.x,(p.y-w.y)/.7);if(!w.hit&&!p.dead&&Math.abs(pd-w.r)<7){w.hit=1;hit(w.dmg,'onda')}}waves=waves.filter(w=>w.r<w.max);
for(const b of ebombs){b.t-=dt;if(b.t<=0){b.done=1;if(!p.dead&&Math.hypot(p.x-b.x,(p.y-b.y)/.7)<b.r)hit(b.dmg,'area');burst(b.x,b.y,b.rock?'#8d6e4f':'#b197fc',20,70,.5);if(b.rock)burst(b.x,b.y,'#495057',10,40,.6);shake=Math.max(shake,3);noise(.25,.15,b.rock?500:2500)}}ebombs=ebombs.filter(b=>!b.done)}
function drawBossFx(){for(const w of waves){const a=1-w.r/w.max;cx.strokeStyle=`rgba(${w.col},${.35+a*.5})`;cx.lineWidth=4;cx.beginPath();cx.ellipse(w.x,w.y,w.r,w.r*.7,0,0,7);cx.stroke();cx.strokeStyle=`rgba(255,240,200,${a*.6})`;cx.lineWidth=1;cx.stroke()}
for(const b of ebombs){const k=1-b.t/b.max;cx.fillStyle=b.rock?`rgba(120,80,50,${.15+k*.3})`:`rgba(151,117,250,${.15+k*.3})`;cx.beginPath();cx.ellipse(b.x,b.y,b.r*k,b.r*.7*k,0,0,7);cx.fill();cx.strokeStyle=b.rock?'#ff922b99':'#d0bfff99';cx.lineWidth=1;cx.beginPath();cx.ellipse(b.x,b.y,b.r,b.r*.7,0,0,7);cx.stroke()}
for(const e of en)if(e.type==='ogre'&&e.chg&&e.chg.tel>0){cx.strokeStyle='#ff6b6b88';cx.lineWidth=e.r*1.4;cx.beginPath();cx.moveTo(e.x,e.y-4);cx.lineTo(e.x+e.chg.vx*150,e.y-4+e.chg.vy*150);cx.stroke()}
const L=en.find(e=>e.type==='lich'&&!e.dead);if(L){const py=en.filter(o=>o.type==='pylon'&&!o.dead);if(py.length){for(const o of py){cx.strokeStyle=`rgba(177,151,250,${.5+.3*Math.sin(time*9)})`;cx.lineWidth=1.5;cx.beginPath();cx.moveTo(o.x,ecy(o));cx.lineTo(L.x,ecy(L));cx.stroke()}
 cx.strokeStyle=`rgba(208,191,255,${.45+.2*Math.sin(time*5)})`;cx.lineWidth=1;cx.beginPath();cx.arc(L.x,ecy(L),L.r+8,0,7);cx.stroke()}}}
function drawRocks(){for(const b of ebombs)if(b.t<.55){const k=b.t/.55,y=b.y-160*k;if(b.rock){cx.fillStyle='#6b4f3a';cx.fillRect(b.x-4|0,y-4|0,8,7);cx.fillStyle='#8d6e4f';cx.fillRect(b.x-3|0,y-4|0,4,3)}else{cx.fillStyle='#b197fc';cx.beginPath();cx.arc(b.x,y,3,0,7);cx.fill();cx.fillStyle='#fff';cx.fillRect(b.x-1|0,y-1|0,2,2)}}}

function lichAI(e,dt){const d=dist(e.x,ecy(e),p.x,p.y-7);if(e.exp>0)e.exp-=dt;if(e.pz>0){e.pz-=dt;return d}
if(e.tpW>0){e.tpW-=dt;if(e.tpW<=0){burst(e.x,ecy(e),'#b197fc',30,80,.6);e.x=e.tpX;e.y=e.tpY;burst(e.x,ecy(e),'#b197fc',30,80,.6);tone(800,200,.3,'sine',.05);e.exp=1.6;e.cd=Math.max(e.cd,1.6);if(!e.hs){e.hs=1;banner('Ladislau surgiu exposto','Logo depois de sumir ele fica vulnerável: ataque quando ele aparecer')}say(e.x,e.y-e.h-8,'exposto!','#ffe066')}return d}
e.cd-=dt;e.tp=(e.tp??6)-dt;
if(e.cd<=0){e.cd=e.hp<e.max*.7?1.6:2.3;const a0=Math.atan2(p.y-7-ecy(e),p.x-e.x);for(let i=-1;i<=1;i++){const a=a0+i*.55;ep.push({x:e.x,y:ecy(e),vx:Math.cos(a)*60,vy:Math.sin(a)*60,life:5,dmg:24,col:'#b197fc',home:1,r:4})}tone(320,140,.3,'triangle',.05)}
if(e.tp<=0){e.tp=6.5;const a=R()*6.28,r=Math.sqrt(R())*e.z.r*.7;e.tpX=e.z.x+Math.cos(a)*r;e.tpY=e.z.y+Math.sin(a)*r;e.tpW=.8;tone(500,900,.3,'sine',.03)}/* marca no chão onde ele vai surgir; ao chegar fica exposto (leva mais dano) */
if(e.hp<e.max*.4&&!e.p3){e.p3=1;e.pz=1.5;ep=[];banner('Ladislau ergue cristais de proteção','Quebre os cristais para desfazer o escudo');shake=6;for(let i=0;i<3;i++){const a=i/3*6.28+.5,m=spawn(e.z,'pylon',e.z.x+Math.cos(a)*75,e.z.y+Math.sin(a)*55);m.minion=1;m.mode='chase';burst(m.x,ecy(m),'#9775fa',20,60,.5)}tone(300,900,.6,'sine',.05)}
if(e.p3){e.rn=(e.rn??2)-dt;if(e.rn<=0){e.rn=3.2;for(let i=0;i<5;i++)ebombs.push({x:p.x+R()*120-60,y:p.y+R()*80-40,t:1.1,max:1.1,r:16,dmg:22})}}
if(e.hp<e.max*.7){if(!e.p2){e.p2=1;e.pz=1.5;ep=[];banner('Ladislau está furioso!','Ele invoca servos do além')}
e.sm=(e.sm??2)-dt;if(e.sm<=0){e.sm=11;const n=en.filter(o=>o.minion&&!o.dead).length;for(let i=0;i<Math.min(3,5-n);i++){const m=spawn(e.z,'skel',e.x+R()*40-20,e.y+R()*30-15);m.minion=1;m.mode='chase';burst(m.x,m.y-6,'#69db7c',12,40)}}
e.rg=(e.rg??3)-dt;if(e.rg<=0){e.rg=4.5;for(let i=0;i<18;i++){const a=i/18*6.28+e.t;ep.push({x:e.x,y:ecy(e),vx:Math.cos(a)*75,vy:Math.sin(a)*75,life:4,dmg:18,col:'#9775fa'})}shake=Math.max(shake,3)}}
return d}

