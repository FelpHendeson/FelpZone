// Crônicas do Herói das Alagoas: a torre de Ladislau por dentro. Andares, enigmas, o chefe do subsolo e a base do herói.
// Usa cenas.js. Monstros, itens, missões e textos vêm dos dados (banco/LEIAME.md); aqui ficam o mapa, as regras e o desenho.
// Progresso no save: S.tor = {v: andares visitados, s: salas vencidas (hora do relógio), b: baús abertos, f: portas e marcos}.
const ZTOR={};for(const [t,lv] of [['insepulto',13],['grimorio',16],['arcanista',16],['colosso',20],['primeiro',24]])if(TYPES[t])ZTOR[t]={id:'torre_dentro',n:'Torre de Ladislau',x:TWR.x+40,y:TWR.y-64,rx:26,ry:26,r:26,lv,type:t,nests:[]};
// ---- grimório faminto: desenho próprio, 4 quadros (asas em cima, no meio, embaixo e mordida) ----
{const P={o:'#1a1020',c:'#6b2350',C:'#a23f74',p:'#efe2c4',P:'#b5a27e',e:'#7dffb8',E:'#123a2a',r:'#c92a4a'};
 const Q=[["oo............oo","oCoo........ooCo","oCppo......oppCo",".oCppo....oppCo.",".ocpPpo..opPpco.","..ocppPooPppco..","..occpPeEPpcco..","...occPeePcco...","....oocccCoo....","......oooo......","................","................"],
  ["................","................","oooo........oooo","oCppooo..oooppCo","oCpPpppooppPppCo",".ocppPpeEpPppco.",".occppPeePppcco.","..ooccccccccoo..","....oooooooo....","................","................","................"],
  ["................","................","................",".....oooooo.....","...ooppeEppoo...","..oppPpeepPppo..",".oCpPpo..opPpCo.","oCppco....ocppCo","oCpco......ocpCo",".ooo........ooo.","................","................"],
  ["......oooo......","....ooCccCoo....","...oCccccccCo...","..opPpPpPpPppo..","..o.p.p..p.p.o..","..orrreEerrrro..","..orrrreerrrro..","..op.p.pp.p.po..","..opPpPpPpPppo..","...occcccccco...","....oocccCoo....","......oooo......"]].map(r=>spr(r,P));
 SPW.grimorio=14;SA.grimorio={fr:Q,F:Q.map(q=>tint(q,'#fff',1)),I:Q.map(q=>tint(q,'#9ad8ff',.55)),sw:14};SP.grimorio=Q[1];SP.grimorioF=tint(Q[1],'#fff',1);SP.grimorioI=tint(Q[1],'#9ad8ff',.55)}
// ================= comportamento dos monstros da torre =================
// Insepulto: cai e se levanta uma vez, a não ser que esteja queimando ou leve outro golpe enquanto está no chão.
function levantaDeNovo(e){if(e.type!=='insepulto'||e.rev||e.burn>0||e.fz>0)return false;e.rev=1;e.hp=1;e.caido=2.6;e.atk=null;e.tw=0;e.kx=e.ky=0;say(e.x,e.y-20,'caiu…','#ced4da');burst(e.x,e.y-4,'#b197fc',8,30,.4);return true}
function caidoTick(e,dt){e.caido-=dt;e.kx=e.ky=0;if(R()<dt*7)parts.push({x:e.x+R()*14-7,y:e.y-2,vx:0,vy:-14,life:.6,max:.6,col:'#b197fc',sz:1});if(e.caido<=0){e.hp=e.max*.4;e.mode='chase';e.acd=.8;say(e.x,e.y-24,'levantou!','#b197fc');burst(e.x,e.y-8,'#b197fc',16,50,.5);tone(110,240,.4,'sawtooth',.03)}}
const TORAI={
 // arcanista: mantém distância e solta um orbe que segue o mago
 arcanista(e,dt,dx,dy,d,vx,vy,s){if(d<80){vx=-vx;vy=-vy}else if(d<135)s=0;e.cd-=dt;
  if(e.cd<=0&&d<200&&cenaVe(e.z)){e.cd=3;e.twR=16;e.twT=.65;e.twC='#ffa8e8';tell(e,.65,()=>{const a=Math.atan2(p.y-7-ecy(e),p.x-e.x);ep.push({x:e.x,y:ecy(e),vx:Math.cos(a)*85,vy:Math.sin(a)*85,life:3.4,dmg:15*lvF(e),col:'#ffa8e8',home:1,r:3});tone(420,260,.12,'triangle',.02)})}return[vx,vy,s]},
 grimorio(e,dt,dx,dy,d,vx,vy,s){if(e.atk)return null;const w=Math.sin(e.t*5)*.7;return[vx-vy*w,vy+vx*w,s]},
 primeiro:primeiroAI};
// O Primeiro Insepulto: leques de magia e covas no chão. Com 2/3 e 1/3 da vida ele se fecha num selo ligado a três círculos:
// o mago tem de pisar em cada um até apagar. Sem os círculos, ele fica tonto e leva 60% a mais.
function primeiroAI(e,dt,dx,dy,d,vx,vy,s){const q=e.z.sala,f=e.hp/e.max;
 if(e.stun>0){e.stun-=dt;if(R()<dt*8)parts.push({x:e.x+R()*24-12,y:e.y-e.h-2,vx:0,vy:-10,life:.5,max:.5,col:'#ffe066',sz:1});return[0,0,0]}
 if(e.selo){const L=e.selo;e.x+=(q.cx-e.x)*Math.min(1,dt*4);e.y+=(q.cy+6-e.y)*Math.min(1,dt*4);
  for(const c of L.c){if(c.ok)continue;if(Math.hypot(p.x-c.x,(p.y-c.y)/.7)<20){c.k+=dt/.9;if(R()<dt*30)parts.push({x:c.x+R()*30-15,y:c.y+R()*16-8,vx:0,vy:-30,life:.4,max:.4,col:'#e5dbff',sz:1});if(c.k>=1){c.ok=1;burst(c.x,c.y,'#d0bfff',40,90,.8);shake=Math.max(shake,4);tone(700,120,.5,'triangle',.06);say(c.x,c.y-20,'apagou!','#ffe066')}}else c.k=Math.max(0,c.k-dt*.4)}
  if((L.t-=dt)<=0){L.t=3.4;const a0=R()*6.28;for(let i=0;i<14;i++){const a=a0+i/14*6.28;ep.push({x:e.x,y:ecy(e),vx:Math.cos(a)*62,vy:Math.sin(a)*62,life:4.5,dmg:20,col:'#99e9f2'})}}
  if(L.c.every(c=>c.ok)){e.selo=null;e.stun=5;e.cd=1.5;say(e.x,e.y-e.h-8,'exposto!','#ffe066');banner('O selo se partiu','Ataque agora: ele leva muito mais dano');shake=8;tone(500,60,.8,'sawtooth',.06)}
  return[0,0,0]}
 const n=f<.34&&!e.q2?2:f<.67&&!e.q1?1:0;
 if(n){e.q1=1;if(n===2)e.q2=1;e.atk=null;e.tw=0;ep=[];const g=n===2?.5:0;e.selo={t:1.6,c:[0,1,2].map(i=>{const a=i/3*6.28-1.57+g*2;return{x:q.cx+Math.cos(a)*150,y:q.cy+6+Math.sin(a)*82,k:0,ok:0}})};
  banner('Tomé se fechou no selo','Pise nos três círculos até apagar cada um');shake=7;tone(90,300,.9,'sawtooth',.06);
  for(let i=0;i<n+1;i++){const a=R()*6.28,m=spawn(e.z,'insepulto',q.cx+Math.cos(a)*90,q.cy+Math.sin(a)*50);m.minion=1;m.rev=n===1?1:0;m.mode='chase';burst(m.x,m.y-6,'#b197fc',14,40)}return[0,0,0]}
 if(d<70)s*=.6;e.cd-=dt;if(e.cd<=0&&!e.atk){e.cd=f<.34?2:2.7;e.twR=30;e.twT=.55;e.twC='#99e9f2';tell(e,.55,()=>{const a0=Math.atan2(p.y-7-ecy(e),p.x-e.x),m=f<.34?3:2;for(let i=-m;i<=m;i++){const a=a0+i*.24;ep.push({x:e.x,y:ecy(e),vx:Math.cos(a)*92,vy:Math.sin(a)*92,life:3.4,dmg:22,col:'#99e9f2',r:3})}tone(300,140,.25,'triangle',.05)})}
 e.cv=(e.cv??4)-dt;if(e.cv<=0){e.cv=f<.34?4.4:6.5;for(let i=0;i<5;i++)ebombs.push({x:p.x+(i?R()*130-65:0),y:p.y+(i?R()*80-40:0),t:1.15+i*.12,max:1.15+i*.12,r:18,dmg:25})}
 return[vx,vy,s]}
function venceuPrimeiro(first){ep=[];ebombs=[];for(const m of en)if(m.minion&&!m.dead){m.dead=1;burst(m.x,ecy(m),'#b197fc',10,40)}banner('Tomé caiu!',first?'+3 pontos de habilidade':'Os círculos vão chamá-lo de novo outro dia');
 if(first){S.skillPts+=3;if(STAFFS.tome&&!S.own.includes('tome'))S.own.push('tome');S.tor.f.base=Math.max(1,Math.floor(S.clk));if(cena)cena.fim=2.4}}
function cenaTome(){const q=cena.S.arena;play([['tm','Que silêncio… Fazia duzentos anos que eu não ouvia silêncio.'],['tm','Eu era o melhor da turma. Ele disse que seria uma honra, e eu me deitei no círculo sorrindo.'],['tm','Depois vieram os outros. Trinta e um. Eu decorei os nomes, já que ele não decorou.'],['eu','(Não era um monstro guardando um tesouro. Era alguém vigiando uma porta.)'],['tm','Fique com o cajado, e com a torre. Mas prometa: que ninguém mais se deite aqui.'],['eu','Prometo.'],{fn:()=>{for(let i=0;i<4;i++)setTimeout(()=>burst(q.cx,q.cy,'#e5dbff',40,110,1.2),i*220);tone(300,900,1.4,'sine',.05)}},{wait:900},['n','Os riscos do círculo se apagam um por um. Em toda a torre, portas que ninguém tocou se destrancam.']],
 ()=>{hudInfo();banner('A torre é sua','Cama, bancada e cartas esperam no salão de entrada');banner('Cajado de Tomé','Equipe em Menu > Equipamento');save()})}
// ================= peças do cenário =================
const F16=(f)=>rmk(16,16,f);
const BAUF=rmk(18,15,q=>{q.fillStyle='#1a1020';q.fillRect(0,2,18,13);q.fillStyle='#6b4a2b';q.fillRect(1,3,16,5);q.fillStyle='#8d6440';q.fillRect(1,3,16,2);q.fillStyle='#5c3b1e';q.fillRect(1,9,16,5);q.fillStyle='#c9a227';q.fillRect(3,3,2,11);q.fillRect(13,3,2,11);q.fillRect(8,7,3,4);q.fillStyle='#1a1020';q.fillRect(9,8,1,2)}),
 BAUA=rmk(18,17,q=>{q.fillStyle='#1a1020';q.fillRect(0,0,18,17);q.fillStyle='#5c3b1e';q.fillRect(1,1,16,5);q.fillStyle='#0b0714';q.fillRect(1,7,16,3);q.fillStyle='#5c3b1e';q.fillRect(1,11,16,5);q.fillStyle='#8a6d1c';q.fillRect(3,1,2,5);q.fillRect(13,1,2,5);q.fillRect(3,11,2,5);q.fillRect(13,11,2,5)}),
 PILAR=rmk(18,40,q=>{q.fillStyle='#17121f';q.fillRect(1,0,16,40);q.fillRect(0,34,18,6);q.fillRect(0,0,18,6);q.fillStyle='#5a5270';q.fillRect(3,6,5,28);q.fillStyle='#746b8c';q.fillRect(4,6,2,28);q.fillStyle='#3a334c';q.fillRect(8,6,7,28);q.fillStyle='#5a5270';q.fillRect(1,1,16,4);q.fillRect(1,35,16,4);q.fillStyle='#8a80a6';q.fillRect(1,1,16,1);q.fillRect(1,35,16,1);q.fillStyle='#2a2438';q.fillRect(9,14,1,6);q.fillRect(10,20,1,5)}),
 BRASA=rmk(14,18,q=>{q.fillStyle='#17121f';q.fillRect(1,6,12,5);q.fillRect(5,11,4,7);q.fillRect(3,16,8,2);q.fillStyle='#495057';q.fillRect(2,7,10,3);q.fillStyle='#868e96';q.fillRect(2,7,10,1);q.fillStyle='#9775fa';q.fillRect(3,3,8,4);q.fillStyle='#d0bfff';q.fillRect(5,1,4,5);q.fillStyle='#fff';q.fillRect(6,4,2,2)}),
 CAMAV=c=>rmk(20,30,q=>{q.fillStyle='#1a1020';q.fillRect(0,0,20,30);q.fillStyle='#5c3b1e';q.fillRect(1,1,18,4);q.fillStyle='#d8cdb4';q.fillRect(3,6,14,6);q.fillStyle='#f3ead3';q.fillRect(3,6,14,2);q.fillStyle=c;q.fillRect(2,12,16,15);q.fillStyle=dk(c,1.25);q.fillRect(2,12,16,2);q.fillStyle=dk(c,.7);q.fillRect(14,14,4,13);q.fillStyle='#5c3b1e';q.fillRect(1,27,18,2)}),
 CAIXAO=ab=>rmk(18,30,q=>{q.fillStyle='#17121f';q.fillRect(2,0,14,30);q.fillRect(0,5,18,16);q.fillStyle=ab?'#0b0714':'#4d4660';q.fillRect(3,1,12,28);q.fillRect(1,6,16,14);if(ab){q.fillStyle='#d8cdb4';q.fillRect(7,5,4,4);q.fillRect(6,11,6,1);q.fillRect(6,13,6,1);q.fillRect(6,15,6,1);q.fillRect(8,10,2,10)}else{q.fillStyle='#6a617f';q.fillRect(3,1,12,1);q.fillRect(1,6,2,14);q.fillStyle='#8a80a6';q.fillRect(8,6,2,14);q.fillRect(5,10,8,2)}}),
 OSSOS=sd=>rmk(24,13,q=>{for(let i=0;i<13;i++){const x=(i*7+sd*5)%19,y=4+(i*5+sd)%8;q.fillStyle='#17121f';q.fillRect(x,y-1,6,3);q.fillStyle=i%3?'#cfc3a5':'#ece1c4';q.fillRect(x+1,y,4,1)}for(const [x,y] of [[4,2],[13,4]]){q.fillStyle='#17121f';q.fillRect(x-1,y-1,8,8);q.fillStyle='#ece1c4';q.fillRect(x,y,6,5);q.fillRect(x+1,y+5,4,1);q.fillStyle='#17121f';q.fillRect(x+1,y+2,1,2);q.fillRect(x+4,y+2,1,2)}}),
 MESA=w=>rmk(w,18,q=>{q.fillStyle='#17121f';q.fillRect(0,3,w,9);q.fillRect(2,12,4,6);q.fillRect(w-6,12,4,6);q.fillStyle='#6b4a2b';q.fillRect(1,4,w-2,6);q.fillStyle='#8d6440';q.fillRect(1,4,w-2,2);q.fillStyle='#4a2f1d';q.fillRect(3,12,2,5);q.fillRect(w-5,12,2,5);for(let i=0;i<w/18-1;i++){const x=7+i*18;q.fillStyle=i%2?'#ced4da':'#e9dcc0';q.fillRect(x,3+i%2,6,3)}candle(q,w/2|0,2)}),
 CARTEIRA=rmk(18,15,q=>{q.fillStyle='#17121f';q.fillRect(0,2,18,8);q.fillRect(2,10,3,5);q.fillRect(13,10,3,5);q.fillStyle='#7a5434';q.fillRect(1,3,16,5);q.fillStyle='#9c7148';q.fillRect(1,3,16,1);q.fillStyle='#efe2c4';q.fillRect(5,4,7,3);q.fillStyle='#6b4a2b';q.fillRect(6,5,4,1)}),
 PEDEST=c=>rmk(16,24,q=>{q.fillStyle='#17121f';q.fillRect(0,2,16,8);q.fillRect(3,10,10,10);q.fillRect(1,19,14,5);q.fillStyle='#5a5270';q.fillRect(1,3,14,6);q.fillRect(4,10,8,9);q.fillRect(2,20,12,3);q.fillStyle='#8a80a6';q.fillRect(1,3,14,1);q.fillRect(2,20,12,1);q.fillStyle='#3a334c';q.fillRect(9,10,3,9);c(q)}),
 LUNETA=rmk(26,30,q=>{q.fillStyle='#17121f';for(let i=0;i<16;i++)q.fillRect(2+i*1.4|0,12-i*.6|0,5,6);q.fillStyle='#c9a227';for(let i=0;i<15;i++)q.fillRect(3+i*1.4|0,13-i*.6|0,3,4);q.fillStyle='#ffe8a8';for(let i=0;i<15;i++)q.fillRect(3+i*1.4|0,13-i*.6|0,2,1);q.fillStyle='#5c3b1e';q.fillRect(12,14,2,15);for(let i=0;i<7;i++){q.fillRect(11-i,21+i,2,2);q.fillRect(13+i,21+i,2,2)}}),
 HERA=sd=>rmk(22,18,q=>{for(let i=0;i<26;i++){const x=(i*11+sd*3)%18,y=3+(i*7+sd)%12;q.fillStyle=['#12302a','#1f5a48','#2f8067'][i%3];q.fillRect(x,y,4,3)}});
const luz=(Q,x,y,r,a)=>Q.lights.push({x,y,r,a});
const brasa=(Q,x,y)=>{cadd(Q,BRASA,x,y,10,4);luz(Q,x,y-12,46)};
function papel(Q,id,x,y,a,o){Q.spots.push({x,y,a,f:()=>readLore(id),lore:id,...o})}
function bau(Q,id,x,y,txt,f){const k=Q.id+'_'+id,o=cadd(Q,S.tor.b[k]?BAUA:BAUF,x,y,16,5);Q.spots.push({x,y:y+9,a:'Abrir o baú',n:'Baú',mapa:'#ffd43b',cond:()=>!S.tor.b[k],f:()=>{S.tor.b[k]=1;o.img=BAUA;f();burst(x,y-8,'#ffd43b',30,60,.7);tone(500,1500,.4,'triangle',.05);banner('Baú aberto',txt);hudInfo();survHud();refreshDot();save()}})}
// escada para outro andar: desenho no chão e ponto de ação
function escada(Q,x,y,sobe,a,n,f,cond){const P=Q.P;P(x-15,y-13,30,22,'#17121f');for(let i=0;i<5;i++){const c=sobe?[0x8a,0x80,0xa6]:[0x5a,0x52,0x70],k=sobe?1-i*.14:.95-i*.2;P(x-13+(sobe?0:i),y+5-i*4,26-(sobe?0:i*2),3,`rgb(${c.map(v=>v*Math.max(.1,k)|0)})`)}luz(Q,x,y-4,34);Q.spots.push({x,y,a,n,mapa:'#8ce99a',f,cond,r:22})}
const pedra=(a,b,c,ln)=>(x,y)=>{const t=x>>4,u=(y>>3)+((x>>4)&1);return (x&15)===0||((y+((x>>4)&1)*4)&7)===0?ln:hash2(x>>1,y>>1)<.05?c:hash2(t,u)<.4?a:b};
const muro=(c1,c2,m,tr)=>(x,y,dy,up)=>up<=2?'#17121f':up===3?tr:dy<3?'#17121f':(y%7===0||(x+((y/7|0)%2)*9)%18===0)?m:hash2(x>>2,y>>2)<.16?c2:c1;
// ================= andares =================
const limpas=(...ks)=>Q=>ks.every(k=>salaLimpa(Q,Q.S[k])||S.tor.s[Q.S[k].z.id]);
const emPaz=()=>!!S.bosses.primeiro;
CENAS.salao={n:'Salão dos aprendizes',sub:'Torre de Ladislau · 1º andar',nivel:1,lv:13,w:50,h:36,dk:.6,amb:'#b197fc',paz:emPaz,
 trechos:['Trinta e dois aprendizes dormiram aqui. Nenhum deles se formou.','Por dentro, a torre é maior do que por fora. Teotônio achou bonito. Só depois achou estranho.','No quadro de chamada, o último nome foi riscado há duzentos anos.'],
 pinta:{chao:pedra('#4a4460','#423c56','#383248','#2c2739'),parede:muro('#3a3350','#443c5c','#272138','#6a5f8c'),topo:['#1c172a','#3a3350']},
 salas:[['saguao','Saguão',20,28,10,6],['centro','Salão central',16,14,18,10,{mob:[['insepulto',5],['arcanista',1]]}],['dorm','Dormitório',2,14,10,9,{mob:[['insepulto',4]]}],['refei','Refeitório',38,14,10,9,{mob:[['insepulto',3],['grimorio',3]]}],['aula','Sala de aula',17,3,16,8,{mob:[['insepulto',3],['arcanista',2]]}],['despensa','Despensa',2,3,10,7],['sobe','Escadaria',38,3,10,7]],
 corredores:[[24,24,2,4],[12,18,4,2],[34,18,4,2],[24,11,2,3],[33,6,5,2],[6,10,2,4]],
 portas:[['despensa',6,11,2,1,limpas('dorm')],['escada',35,6,1,2,limpas('centro','dorm','refei','aula')]],
 entradas:{ini:[25,31.4,'u'],cima:[43,8,'d']},
 mobilia(Q){const {S:s}=Q,X=CEN0;escada(Q,s.saguao.cx,s.saguao.y1-14,0,'Descer ao salão de entrada','Saída',cenaSai);escada(Q,s.sobe.cx,s.sobe.y0+28,1,'Subir à biblioteca','Biblioteca torta',()=>cenaVai('biblio'));
  for(const x of [s.saguao.x0+16,s.saguao.x1-16])brasa(Q,x,s.saguao.y0+24);
  for(const [x,y] of [[60,50],[-60,50],[60,118],[-60,118],[112,84],[-112,84]])cadd(Q,PILAR,s.centro.cx+x,s.centro.y0+y,14,6);for(const x of [-86,86])brasa(Q,s.centro.cx+x,s.centro.y0+24);
  // o emblema da ordem no meio do salão
  {const b=Q.b;b.strokeStyle='#7a62c8';b.lineWidth=2;b.beginPath();b.ellipse(s.centro.cx,s.centro.cy+4,46,28,0,0,7);b.stroke();b.lineWidth=1;b.beginPath();b.ellipse(s.centro.cx,s.centro.cy+4,38,23,0,0,7);b.stroke();for(let i=0;i<8;i++){const a=i*.785;Q.P(s.centro.cx+Math.cos(a)*42-1|0,s.centro.cy+4+Math.sin(a)*25-1|0,3,3,'#b197fc')}}
  for(let i=0;i<4;i++){cadd(Q,CAMAV(['#5f3dc4','#364fc7'][i%2]),s.dorm.x0+20+i*30,s.dorm.y0+36,18,24);if(i!==1)cadd(Q,CAMAV(['#364fc7','#5f3dc4'][i%2]),s.dorm.x0+20+i*30,s.dorm.y1-6,18,20)}luz(Q,s.dorm.cx,s.dorm.y0+10,36);
  papel(Q,'t_regras',s.dorm.x1-14,s.dorm.y0+14,'Ler as regras na parede');Q.P(s.dorm.x1-20,s.dorm.y0-16,13,11,'#efe2c4');for(let i=0;i<4;i++)Q.P(s.dorm.x1-18,s.dorm.y0-14+i*2,9-i%2*3,1,'#6b4a2b');
  for(const y of [56,104]){cadd(Q,MESA(74),s.refei.cx,s.refei.y0+y,72,8);luz(Q,s.refei.cx,s.refei.y0+y-14,34)}
  for(let j=0;j<2;j++)for(let i=0;i<4;i++)cadd(Q,CARTEIRA,s.aula.x0+58+i*46,s.aula.y0+66+j*34,16,5);Q.P(s.aula.cx-46,s.aula.y0-21,92,17,'#17121f');Q.P(s.aula.cx-44,s.aula.y0-19,88,13,'#1f3b34');for(let i=0;i<9;i++)Q.P(s.aula.cx-38+i*9,s.aula.y0-15+(i*5)%6,6,1,'#9fc5b5');luz(Q,s.aula.cx,s.aula.y0+4,48);
  papel(Q,'t_turma',s.aula.cx,s.aula.y0+10,'Ler o quadro de chamada');
  for(const [x,y] of [[24,34],[44,30],[130,40],[134,88]])cadd(Q,BARREL,s.despensa.x0+x,s.despensa.y0+y,9,4);luz(Q,s.despensa.cx,s.despensa.y0+16,44);bau(Q,'despensa',s.despensa.cx,s.despensa.y0+44,'120 moedas e 2 poções de vida fortes',()=>{ganha(120);addItem('pv2',2)});
  for(const x of [-54,54])brasa(Q,s.sobe.cx+x,s.sobe.y0+26)}};
// ordem dos pedestais: o poema da ala oeste (diário t_ordem)
const PEDS=[['mar','Maré','#4dabf7',q=>{q.fillStyle='#4dabf7';q.fillRect(4,5,3,1);q.fillRect(3,6,2,1);q.fillRect(6,6,2,1);q.fillRect(9,5,3,1);q.fillRect(8,6,2,1);q.fillRect(11,6,2,1)}],['lua','Lua','#fff3bf',q=>{q.fillStyle='#fff3bf';q.fillRect(7,4,3,1);q.fillRect(6,5,2,2);q.fillRect(7,7,3,1)}],['osso','Osso','#ece1c4',q=>{q.fillStyle='#ece1c4';q.fillRect(5,5,6,1);q.fillRect(4,4,2,1);q.fillRect(4,6,2,1);q.fillRect(10,4,2,1);q.fillRect(10,6,2,1)}],['vela','Vela','#ffa94d',q=>{q.fillStyle='#ffa94d';q.fillRect(7,3,2,2);q.fillStyle='#efe2c4';q.fillRect(7,5,2,3)}]];
CENAS.biblio={n:'Biblioteca torta',sub:'Torre de Ladislau · 2º andar',nivel:2,lv:16,w:54,h:36,dk:.58,amb:'#e599f7',paz:emPaz,
 trechos:['Aqui os livros escolhem o leitor. Nem sempre para ler.','Amaro passou noites neste andar. Foi aqui que a voz aprendeu o nome dele.','Uma estante nunca está no mesmo lugar duas vezes. Os aprendizes diziam que ela foge da poeira.'],
 pinta:{chao:(x,y)=>{const r=y/6|0;return y%6===0||(x+(r*37)%29*3)%42===0?'#2c1c22':hash2(x>>1,y)<.05?'#3b262b':r%2?'#533540':'#4b3039'},parede:muro('#402a3c','#4c3247','#2a1a28','#8a5f7c'),topo:['#1d141f','#4c3247']},
 salas:[['entrada','Patamar',22,29,10,5],['nave','Nave',14,12,26,14,{mob:[['grimorio',6],['arcanista',2]]}],['oeste','Ala oeste',1,12,10,12,{mob:[['grimorio',3],['insepulto',3]]}],['leste','Ala leste',43,12,10,12,{mob:[['arcanista',3],['grimorio',3]]}],['gab','Gabinete de Ladislau',18,2,18,7,{mob:[['colosso',1],['arcanista',2]]}],['obs','Observatório',40,2,12,7]],
 corredores:[[26,26,2,3],[11,18,3,2],[40,18,3,2],[26,9,2,3],[36,4,4,2]],
 portas:[['gab',26,10,2,1,()=>!!S.tor.f.pedestais],['obs',38,4,1,2,limpas('gab')]],
 entradas:{ini:[27,31,'u']},
 mobilia(Q){const {S:s}=Q;escada(Q,s.entrada.cx,s.entrada.y1-14,0,'Descer ao salão dos aprendizes','Salão dos aprendizes',()=>cenaVai('salao','cima'));for(const x of [-60,60])brasa(Q,s.entrada.cx+x,s.entrada.y0+22);
  const est=(x,y,sd,w=46)=>cadd(Q,shelfImg(w,34,sd,1),x,y,w-2,7);
  [[-160,60],[-104,78],[104,78],[160,60],[-150,150],[-88,168],[88,168],[150,150]].forEach(([x,y],i)=>est(s.nave.cx+x,s.nave.y0+y,i+3));
  Q.ped=[];Q.toc=[];PEDS.forEach(([k,n,c,f],i)=>{const x=s.nave.cx+[-34,34,-34,34][[2,1,0,3][i]],y=s.nave.y0+[88,88,146,146][[2,1,0,3][i]];cadd(Q,PEDEST(f),x,y,14,5);Q.ped.push({k,x,y,c});luz(Q,x,y-18,18,.6);
   Q.spots.push({x,y:y+9,a:'Tocar no símbolo: '+n,n,mapa:'#d0bfff',cond:()=>!S.tor.f.pedestais,f:()=>tocaPed(Q,i)})});
  for(const x of [-190,190])brasa(Q,s.nave.cx+x,s.nave.y0+24);
  for(let i=0;i<3;i++){est(s.oeste.x0+32+i*48,s.oeste.y0+42,i+20,40);est(s.leste.x0+32+i*48,s.leste.y0+42,i+30,40)}est(s.oeste.x0+40,s.oeste.y0+116,9);est(s.leste.x1-40,s.leste.y0+116,14);luz(Q,s.oeste.cx,s.oeste.cy+20,46);luz(Q,s.leste.cx,s.leste.cy+20,46);
  cadd(Q,deskImg(30,'#6b4a2b','#8d6440'),s.oeste.cx+26,s.oeste.y0+140,28,5);papel(Q,'t_ordem',s.oeste.cx+26,s.oeste.y0+150,'Ler o poema aberto na mesa',{n:'Poema',mapa:'#e9d9a8'});
  cadd(Q,deskImg(40,'#4a2f1d','#7a5434'),s.gab.cx,s.gab.y0+44,38,6);luz(Q,s.gab.cx,s.gab.y0+30,60);est(s.gab.x0+36,s.gab.y0+22,41);est(s.gab.x1-36,s.gab.y0+22,47);papel(Q,'t_primeiro',s.gab.cx,s.gab.y0+54,'Ler a carta que nunca saiu');
  cadd(Q,LUNETA,s.obs.cx-30,s.obs.y0+44,14,6);luz(Q,s.obs.cx,s.obs.y0+20,70);for(let i=0;i<5;i++){Q.P(s.obs.x0+16+i*36,s.obs.y0-21,22,17,'#17121f');Q.P(s.obs.x0+18+i*36,s.obs.y0-19,18,13,'#1b1740');Q.P(s.obs.x0+21+i*36+i*2,s.obs.y0-15+i%3*2,1,1,'#fff');Q.P(s.obs.x0+30+i*36,s.obs.y0-10,1,1,'#d0bfff')}
  Q.spots.push({x:s.obs.cx+4,y:s.obs.y0+30,a:'Acender uma vela na janela',n:'Janela',mapa:'#ffd43b',cond:velaPode,f:acendeVela});Q.spots.push({x:s.obs.cx-30,y:s.obs.y0+52,a:'Olhar pela luneta',f:()=>play(S.hero?[['n','Lá embaixo, a Vila dos Martins acende os lampiões, um por um.'],['n','Na estrada do norte há outras luzes: uma carroça sem brasão, três cavaleiros de capa e, bem atrás deles, alguém que anda sem lanterna.'],['eu','(Os boatos correm mais do que eu.)']]:[['n','Lá embaixo, no círculo de runas ao pé da torre, uma figura de túnica roxa espera. Ela levanta a cabeça e olha direto para a lente.']])});
  bau(Q,'obs',s.obs.cx+36,s.obs.y0+46,'+1 ponto de habilidade e 200 moedas',()=>{S.skillPts++;ganha(200)})},
 desenha(Q){if(Q.ped)Q.ped.forEach((q,i)=>{const on=S.tor.f.pedestais||Q.toc.includes(i);if(!on)return;const k=(time*.8+i*.25)%1;cx.strokeStyle=q.c;cx.globalAlpha=1-k;cx.lineWidth=1;cx.beginPath();cx.ellipse(q.x,q.y,8+k*8,4+k*4,0,0,7);cx.stroke();cx.globalAlpha=1})}};
function tocaPed(Q,i){if(Q.toc.includes(i))return;Q.toc.push(i);const q=Q.ped[i],n=Q.toc.length;if(Q.toc[n-1]===n-1){burst(q.x,q.y-18,q.c,18,50,.5);tone(300+n*140,500+n*160,.4,'sine',.05);if(n===4){S.tor.f.pedestais=1;banner('As estantes se afastaram','O gabinete de Ladislau está aberto')}return}
 Q.toc=[];banner('Os livros acordaram','A ordem estava errada. O poema da ala oeste ajuda');shake=4;tone(200,70,.5,'sawtooth',.05);for(let k=0;k<2;k++){const [x,y]=cenaPonto(Q.S.nave.z),e=spawn(Q.S.nave.z,'grimorio',x,y);e.mode='chase';burst(x,y-6,'#e599f7',16,50,.5)}Q.S.nave.viva=1}
CENAS.ossario={n:'Ossário',sub:'Torre de Ladislau · subsolo',nivel:-1,lv:20,w:52,h:38,dk:.66,amb:'#a5d8c0',
 trechos:['Os aprendizes que Ladislau achava fracos desceram por esta escada. Subiram de outro jeito.','Sem quem mande, os mortos continuam cumprindo a última ordem: não deixar ninguém passar.','Nas prateleiras, os ossos estão separados por nota.'],
 pinta:{chao:pedra('#4d493d','#454136','#3b372d','#2c2922'),parede:(x,y,dy,up)=>up<=2?'#17140f':up===3?'#8a7f63':dy<3?'#17140f':((x%16)-8)**2+((y%12)-6)**2<17?((x%16)===6||(x%16)===10)&&(y%12)===6?'#17140f':'#b9ad8c':'#37322a',topo:['#1a1712','#4a4436']},
 salas:[['entrada','Escadaria',21,31,10,5],['camara','Câmara dos mortos',16,18,20,10,{mob:[['skel',4],['insepulto',4]]}],['nichos','Nichos',2,17,10,11,{mob:[['skel',6]]}],['vala','Vala comum',40,17,10,11,{mob:[['insepulto',4],['arcanista',2]]}],['altar','Altar dos ossos',15,4,22,11,{mob:[['colosso',2],['arcanista',3]]}],['desce','Descida',41,5,9,7]],
 corredores:[[25,28,2,3],[12,22,4,2],[36,22,4,2],[25,15,2,3],[37,8,4,2]],
 portas:[['altar',25,16,2,1,limpas('camara','nichos','vala')],['desce',39,8,1,2,limpas('altar')]],
 entradas:{ini:[26,33,'u'],baixo:[45.5,9,'d']},
 mobilia(Q){const {S:s}=Q;escada(Q,s.entrada.cx,s.entrada.y1-14,1,'Subir ao salão de entrada','Saída',cenaSai);escada(Q,s.desce.cx,s.desce.y0+34,0,'Descer ao jardim dobrado','Jardim dobrado',()=>cenaVai('jardim'));
  for(const x of [-60,60])brasa(Q,s.entrada.cx+x,s.entrada.y0+24);for(const x of [-140,140])brasa(Q,s.camara.cx+x,s.camara.y0+24);for(const x of [-150,150])brasa(Q,s.altar.cx+x,s.altar.y0+24);
  [[-90,60],[86,110],[-20,130],[60,44]].forEach(([x,y],i)=>cadd(Q,OSSOS(i+1),s.camara.cx+x,s.camara.y0+y,18,4));
  for(let i=0;i<4;i++){cadd(Q,CAIXAO(i%2),s.nichos.x0+24+i*36,s.nichos.y0+36,14,22);cadd(Q,CAIXAO(i===2),s.nichos.x0+24+i*36,s.nichos.y1-12,14,22)}luz(Q,s.nichos.cx,s.nichos.cy,44);
  papel(Q,'t_ossos',s.nichos.x1-12,s.nichos.cy,'Ler o livro de contas');cadd(Q,deskImg(16,'#4a4436','#8a7f63'),s.nichos.x1-14,s.nichos.cy-6,14,4);
  [[34,40],[110,56],[60,96],[120,140],[30,150]].forEach(([x,y],i)=>cadd(Q,OSSOS(i+5),s.vala.x0+x,s.vala.y0+y,18,4));luz(Q,s.vala.cx,s.vala.cy,44);bau(Q,'vala',s.vala.x1-26,s.vala.y0+30,'300 moedas e 3 poções de mana fortes',()=>{ganha(300);addItem('pm2',3)});
  for(const x of [-100,100])for(const y of [64,140])cadd(Q,PILAR,s.altar.cx+x,s.altar.y0+y,14,6);cadd(Q,MESA(56),s.altar.cx,s.altar.y0+46,54,8);cadd(Q,OSSOS(2),s.altar.cx-60,s.altar.y0+36,18,4);cadd(Q,OSSOS(3),s.altar.cx+60,s.altar.y0+36,18,4);luz(Q,s.altar.cx,s.altar.y0+30,60)}};
// jardim dobrado: a mesma sala se repete; só a saída com a flor viva leva adiante. São quatro voltas.
const JVOLTAS=[[['insepulto',3],['grimorio',2]],[['ghost',4],['arcanista',1]],[['colosso',1],['insepulto',3]],[['arcanista',3],['ghost',3]]];
CENAS.jardim={n:'Jardim dobrado',sub:'Torre de Ladislau · subsolo',nivel:-2,lv:22,w:34,h:26,dk:.52,amb:'#96f2d7',
 trechos:['Teotônio plantou este jardim para o amigo. Ladislau dobrou o espaço em volta dele, para nunca ter de sair.','Todos os caminhos voltam para cá. Menos um.','Flor não mente. É o que dizia o jardineiro.'],
 pinta:{chao:(x,y)=>{const c=Math.hypot(x-272,(y-208)*1.4);if(c<46)return c<43&&c>38?'#5a7a6c':((x>>3)+(y>>3))%2?'#3f574e':'#384e46';const m=Math.abs(x-272)<14||Math.abs(y-208)<11;return m?(x%16===0||y%8===0?'#25362f':hash2(x>>4,y>>3)<.4?'#41594f':'#384e46'):hash2(x>>1,y>>1)<.13?'#2c6650':hash2(x,y)<.1?'#1b4636':'#215241'},parede:(x,y,dy,up)=>up<=2?'#0f1c18':dy<3?'#0f1c18':hash2(x>>1,y>>1)<.34+(up<9?.4:0)?['#1f5a48','#2f8067','#174236'][hash2(x,y)*3|0]:(y%7===0||(x+((y/7|0)%2)*9)%18===0)?'#22302b':'#33463f',topo:['#10211c','#1f5a48']},
 salas:[['jardim','Jardim',5,5,24,16,{mob:JVOLTAS[0],repete:1,quieta:1}]],corredores:[[16,2,2,3],[2,12,3,2],[29,12,3,2],[16,21,2,3]],
 portas:[['n',16,4,2,1,()=>false],['o',4,12,1,2,()=>false],['l',29,12,1,2,()=>false]],
 entradas:{ini:[17,21.4,'u'],baixo:[17,8,'d']},
 mobilia(Q){const q=Q.S.jardim;Q.flor=[[q.cx+30,q.y0+6],[q.x0+12,q.cy-22],[q.x1-12,q.cy-22]];for(const [x,y] of Q.flor)luz(Q,x,y-6,16,.4);
  for(const [x,y] of [[-140,56],[140,56],[-140,206],[140,206],[-74,96],[74,96],[-74,186],[74,186]])cadd(Q,HERA(x+y),q.cx+x,q.y0+y,16,5);for(const [x,y] of [[-104,40],[104,40],[-104,216],[104,216]])brasa(Q,q.cx+x,q.y0+y);
  papel(Q,'t_jardim',q.cx-34,q.y1-14,'Ler a placa do jardineiro',{n:'Placa',mapa:'#e9d9a8'});cadd(Q,deskImg(14,'#6b4a2b','#8d6440'),q.cx-34,q.y1-20,12,4);
  Q.spots.push({x:q.cx,y:23*CT,r:22,a:'Voltar ao ossário',n:'Ossário',mapa:'#8ce99a',f:()=>cenaVai('ossario','baixo')})},
 chega(Q){Q.volta=S.tor.f.jardim?4:0;jardimVolta(Q,p.y<Q.S.jardim.cy)},
 tick(Q){const q=Q.S.jardim;if(!q.viva&&!Q.portas[0].ab&&!Q.aberto){Q.aberto=1;for(const d of Q.portas){d.ab=1;burst(d.x+d.w/2,d.y+d.h/2,'#96f2d7',24,60,.7)}tone(260,620,.6,'triangle',.05);if(Q.volta<4)banner('As heras se abriram','Só uma saída tem a flor viva')}
  const s=p.y<3.4*CT?0:p.x<CEN0+3.6*CT?1:p.x>CEN0+30.4*CT?2:-1;if(s<0||p.dead)return;
  if(Q.volta>=4){if(s===0){cenaVai('coracao')}else jardimVolta(Q);return}
  if(s===Q.certa){Q.volta++;if(Q.volta>=4){S.tor.f.jardim=1;save();banner('O jardim se desdobrou','O caminho ao norte desce até o coração da torre')}else banner('Caminho certo',Q.volta+' de 4');tone(500,1000,.4,'sine',.05)}else{Q.volta=0;banner('O jardim dobrou','Você voltou ao começo');tone(400,120,.5,'sine',.05)}jardimVolta(Q)},
 desenha(Q){Q.flor.forEach(([x,y],i)=>{const v=Q.volta>=4?i===0:i===Q.certa,b=v?Math.sin(time*3)*1|0:0;cx.fillStyle=v?'#2f8067':'#5a4a3a';cx.fillRect(x,y-7,1,8);cx.fillRect(x-3,y-3,3,1);cx.fillRect(x+1,y-4,3,1);if(v){cx.fillStyle='#74c0fc';cx.fillRect(x-3,y-11+b,7,3);cx.fillRect(x-1,y-13+b,3,7);cx.fillStyle='#fff';cx.fillRect(x,y-10+b,1,1);if((time*3|0)%3===0){cx.fillStyle='#d0ebff';cx.fillRect(x+4,y-15+b,1,1)}}else{cx.fillStyle='#6b5a4a';cx.fillRect(x+1,y-7,3,3);cx.fillStyle='#4a3c30';cx.fillRect(x+2,y-4,1,2)}});
  if(Q.volta>=4){const x=Q.S.jardim.cx,y=3.2*CT;for(let i=0;i<4;i++){cx.fillStyle=['#5a7a6c','#41594f','#2c3d36','#16211d'][i];cx.fillRect(x-13+i,y+6-i*4,26-i*2,3)}}},
 hud(Q){if(Q.volta<4)cenaAviso('Jardim dobrado · caminhos certos '+Q.volta+'/4')}};
function jardimVolta(Q,deCima){const q=Q.S.jardim;limpaTiros();pegaTudo();en=[];if(!deCima){p.x=CEN0+17*CT;p.y=20.4*CT;p.dir='u';p.dy=-1;p.dx=0}else{p.x=CEN0+17*CT;p.y=7*CT}roomFade=.35;Q.certa=R()*3|0;Q.aberto=0;for(const d of Q.portas)d.ab=0;q.viva=0;if(Q.volta<4){q.mob=JVOLTAS[Q.volta];cenaPovoa(Q,q)}else{Q.aberto=1;for(const d of Q.portas)d.ab=1}follow()}
CENAS.coracao={n:'Coração da torre',sub:'Torre de Ladislau · o fundo',nivel:-3,lv:24,w:36,h:30,dk:.6,amb:'#99e9f2',
 trechos:['Três círculos, uma alma e nenhuma pressa. Foi assim que Ladislau burlou a morte.','O primeiro aprendiz ainda está aqui. Ninguém disse a ele que a aula acabou.','Quem se deita no círculo não volta. O que volta é outra coisa.'],
 pinta:{chao:pedra('#33304a','#2c2a41','#3d3a58','#1f1d30'),parede:muro('#2b2842','#34304e','#1a182a','#5d8f9c'),topo:['#131120','#34304e']},
 salas:[['ante','Antessala',13,24,10,5],['arena','Círculos do ritual',5,4,26,17,{chefe:'primeiro',quieta:1}]],corredores:[[17,21,2,3]],
 entradas:{ini:[18,26,'u']},
 mobilia(Q){const {S:s}=Q,q=s.arena,b=Q.b;escada(Q,s.ante.cx,s.ante.y1-14,1,'Subir ao jardim dobrado','Jardim dobrado',()=>cenaVai('jardim','baixo'));for(const x of [-60,60])brasa(Q,s.ante.cx+x,s.ante.y0+24);
  b.lineWidth=2;for(const [r,c] of [[150,'#4a7f8c'],[142,'#33566a'],[60,'#7a62c8'],[50,'#4b3d86']]){b.strokeStyle=c;b.beginPath();b.ellipse(q.cx,q.cy+6,r,r*.55,0,0,7);b.stroke()}for(let i=0;i<24;i++){const a=i/24*6.28;Q.P(q.cx+Math.cos(a)*146-1|0,q.cy+6+Math.sin(a)*80-1|0,3,3,i%2?'#99e9f2':'#5d8f9c')}
  for(const [x,y] of [[-186,40],[186,40],[-186,240],[186,240]])brasa(Q,q.cx+x,q.y0+y);for(const x of [-120,-60,60,120])cadd(Q,CAIXAO(1),q.cx+x,q.y0+30,14,20);luz(Q,q.cx,q.cy,80,.6)},
 tick(Q,dt){const q=Q.S.arena,e=en.find(e=>e.type==='primeiro'&&!e.dead);if(Q.fim>0&&(Q.fim-=dt)<=0&&!p.dead){Q.fim=0;cenaTome();return}
  if(e&&e.mode==='idle'&&!S.tor.f.tome&&p.y<q.y1-30&&!p.dead){S.tor.f.tome=1;play([{cam:[q.cx,q.cy]},['tm','Mais um. Você também veio aprender a não morrer?'],['tm','Ele me prometeu a mesma coisa. Eu fui o primeiro a me deitar aqui.'],['eu','Ladislau foi selado. Acabou.'],['tm','Enquanto existirem estes círculos, não acaba. Quem chegar perto deles fica. Você também.']],()=>{const e=en.find(e=>e.type==='primeiro');if(e){aggro(e);banner(TYPES.primeiro.boss,'"Ninguém mais vai se deitar aqui."')}})}},
 desenha(Q){const e=en.find(e=>e.type==='primeiro'&&!e.dead);if(!e||!e.selo)return;for(const c of e.selo.c){if(c.ok){cx.strokeStyle='#495057';cx.lineWidth=1;cx.beginPath();cx.ellipse(c.x,c.y,20,14,0,0,7);cx.stroke();continue}cx.fillStyle=`rgba(177,151,252,${.2+.1*Math.sin(time*5)})`;cx.beginPath();cx.ellipse(c.x,c.y,20,14,0,0,7);cx.fill();cx.strokeStyle='#d0bfff';cx.lineWidth=2;cx.beginPath();cx.ellipse(c.x,c.y,20,14,0,0,7);cx.stroke();if(c.k>0){cx.strokeStyle='#ffe066';cx.lineWidth=3;cx.beginPath();cx.ellipse(c.x,c.y,20,14,0,-1.57,-1.57+6.283*Math.min(1,c.k));cx.stroke()}cx.strokeStyle='#b197fc88';cx.lineWidth=1;cx.beginPath();cx.moveTo(c.x,c.y);cx.lineTo(e.x,ecy(e));cx.stroke()}
  cx.strokeStyle=`rgba(208,191,255,${.5+.2*Math.sin(time*5)})`;cx.beginPath();cx.arc(e.x,ecy(e),e.r+10,0,7);cx.stroke()},
 hud(){const e=en.find(e=>e.type==='primeiro'&&!e.dead);if(e&&e.selo)cenaAviso('Pise nos círculos: '+e.selo.c.filter(c=>c.ok).length+'/3')}};
// ================= salão de entrada: escadaria e base do herói =================
// Os andares já visitados ficam abertos na escadaria. O subsolo abre depois de Ladislau cair.
const ANDARES=[['biblio',()=>S.tor.v.biblio],['salao',()=>S.story>=4],['ossario',()=>S.hero],['jardim',()=>S.tor.v.jardim],['coracao',()=>S.tor.v.coracao]];
const CARTAS=[['c_amaro',0],['c_ira',720],['c_ordem',1440]],cartasOk=()=>[...ordCartas(),...(S.tor.f.base?CARTAS.filter(([id,t])=>LOREM[id]&&S.clk>=S.tor.f.base+t):[])];
const TORPL={
 escada:()=>`<h4 class="wh">Escadaria da torre</h4><p class="ghint">Cada andar é um lugar à parte. Sala vencida fica limpa por um dia; o que estiver no chão vai com você quando sair.</p><div class="inv">${ANDARES.map(([k,ok])=>{const C=CENAS[k],on=ok(),lim=C.salas.filter(q=>q[6]&&(q[6].mob||q[6].chefe)&&!q[6].repete),v=lim.filter(q=>S.tor.s[k+'_'+q[0]]).length;return `<div class="it"><i style="--c:${C.nivel>0?'#ffd43b':'#b197fc'}"></i><div><b>${on?esc(C.n):'???'}</b><small>${C.nivel>0?C.nivel+'º andar':'subsolo'} · nível ${C.lv}${on?lim.length?` · ${v}/${lim.length} salas vencidas`:'':k==='ossario'?' · abre depois de Ladislau':' · chegue lá pelo andar anterior'}</small></div>${on?`<button class="sm" data-p="andar" data-id="${k}">Ir</button>`:''}</div>`}).join('')}</div>`,
 oficina:()=>`<h4 class="wh">Oficina da torre</h4><p class="ghint">Pare o ponteiro na faixa verde 3 vezes. Acertando todas, sai em dobro.</p>${craftHtml(['alq','coz'])}`,
 cartas:()=>`${inqCartas()}<h4 class="wh">Caixa de cartas</h4>${cartasOk().length?`<div class="inv">${cartasOk().slice().reverse().map(([id])=>`<div class="it"><i style="--c:${S.lore[id]?'#868e96':'#ffd43b'}"></i><div><b>${esc(LOREM[id].t)}</b><small>${S.lore[id]?'já lida':'nova'}</small></div><button class="sm${S.lore[id]?' ghost':''}" data-carta="${id}">Ler</button></div>`).join('')}</div>`:'<p class="ghint">Nenhuma carta por enquanto.</p>'}${relatosHtml()}`};
$('pl').addEventListener('click',e=>{const t=e.target.closest('[data-carta]');if(!t)return;closePlace();readLore(t.dataset.carta,LOREM[t.dataset.carta].t)});
{const Q=ROOMS.torre,{x:X}=Q.r,F=Q.F,b=bg.getContext('2d'),P=(x,y,w,h,c)=>{b.fillStyle=c;b.fillRect(x,y,w,h)};b.setTransform(1,0,0,1,OX,OY);
 P(X+132,F-42,36,42,'#17121f');P(X+134,F-40,32,40,'#0b0714');for(let i=0;i<7;i++)P(X+136+i,F-4-i*5,28-i*2,4,['#8a80a6','#746b8c','#5f5777','#4b4460','#38324a','#272236','#191525'][i]);P(X+130,F-44,40,3,'#6a5f8c');
 Q.lights.push({x:X+150,y:F-14,r:30});
 const minha=()=>!!S.bosses.primeiro;
 Q.spots.push({x:X+150,y:F+9,a:'Usar a escadaria',f:()=>openPlace('escada')},
  {x:X+268,y:F+50,a:'Dormir',cond:minha,f:()=>{const h=hourOf();if(S.son>80&&h>=6&&h<19){banner('Sem sono agora','Volte à noite ou quando estiver com sono');return}sleep('casa')}},
  {x:X+30,y:F+90,a:'Usar a oficina',cond:minha,f:()=>openPlace('oficina')},{x:X+204,y:F+104,a:'Ver as cartas',cond:minha,f:()=>openPlace('cartas')});
 const cama=CAMAV('#5f3dc4'),banca=rmk(26,22,q=>{q.fillStyle='#17121f';q.fillRect(0,9,26,13);q.fillStyle='#6b4a2b';q.fillRect(1,10,24,5);q.fillStyle='#8d6440';q.fillRect(1,10,24,1);q.fillStyle='#17121f';q.fillRect(3,1,9,10);q.fillStyle='#495057';q.fillRect(4,3,7,7);q.fillStyle='#69db7c';q.fillRect(4,3,7,2);q.fillStyle='#ff6b6b';q.fillRect(16,5,3,5);q.fillStyle='#4dabf7';q.fillRect(21,5,3,5)}),caixa=rmk(14,20,q=>{q.fillStyle='#17121f';q.fillRect(0,0,14,11);q.fillRect(5,11,4,9);q.fillStyle='#8a1c1c';q.fillRect(1,1,12,9);q.fillStyle='#c92a2a';q.fillRect(1,1,12,2);q.fillStyle='#17121f';q.fillRect(3,5,8,1);q.fillStyle='#5c3b1e';q.fillRect(6,11,2,8)}),d0=Q.draw;
 Q.draw=()=>{if(minha()){const D=(im,x,y)=>cx.drawImage(im,Math.round(x-im.width/2),Math.round(y-im.height));cx.fillStyle='#4a2f6b';cx.fillRect(X+118,F+118,64,14);cx.fillStyle='#c9a227';cx.fillRect(X+118,F+118,64,1);cx.fillRect(X+118,F+131,64,1);D(cama,X+268,F+44);D(banca,X+30,F+84);D(caixa,X+204,F+98);if(cartasOk().some(([id])=>!S.lore[id])||cartasEspera().length){const y=F+74+Math.sin(time*4)*2;cx.fillStyle='#17121f';cx.fillRect(X+199,y-1,11,8);cx.fillStyle='#f3e4c3';cx.fillRect(X+200,y,9,6);cx.fillStyle='#c92a2a';cx.fillRect(X+204,y+2,1,2)}}d0()}}
// quadro da aba Missões
function torreQuest(){if(S.story<4)return'';const p1=S.bosses.primeiro,L=[['Subir ao Salão dos aprendizes',S.tor.v.salao],['Abrir o gabinete da Biblioteca torta',S.tor.f.pedestais],['Vencer o Altar dos ossos, no Ossário',S.tor.s.ossario_altar],['Achar a saída do Jardim dobrado',S.tor.f.jardim],['Vencer o que resta no coração da torre',p1]];
 return `<h4 class="wh">A torre de Ladislau</h4><article class="sheet story act${p1?' ok':''}"><i>♜</i><h4>${p1?'Dono da torre':'O que ficou lá dentro'}</h4><p>${p1?'Tomé descansou, e a torre agora é a sua casa. Os mortos do subsolo ainda voltam de vez em quando.':S.hero?'Ladislau caiu, mas os mortos dele ficaram sem dono. O subsolo da torre está aberto.':'A torre é maior por dentro. Os andares de cima já podem ser explorados; o subsolo só abre depois de Ladislau.'}</p><ol class="qsteps">${L.map(([t,ok])=>`<li class="${ok?'ok':''}">${ok?'✓':'·'} ${t}</li>`).join('')}</ol></article>`}
