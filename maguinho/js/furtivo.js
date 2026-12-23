// Crônicas do Herói das Alagoas: furtividade. Abaixar, suspeita dos inimigos, capim alto, golpe de surpresa, pedra e furto.
// Carrega depois de classes.js. Inimigo parado não parte mais para cima na hora: a suspeita (e.sus, de 0 a 1) sobe enquanto ele
// percebe o herói, mais depressa de perto e de frente. Chefes continuam percebendo de uma vez. Nada disso vai para o save,
// a não ser o total de furtos (S.inq.f).
// ================= quanto cada coisa muda o alcance da percepção =================
const FUR={agacha:.5,capim:.6,noite:.75,tocha:1.15,assassino:.8,lado:.8,costas:.55,costasAg:.2,vel:.55,velAssassino:.78,duvida:.35,surpresa:2,surpresaAssassino:2.5,pedra:1.6,janela:1.2};
let pedras=[]; // no ar: {x0,y0,x1,y1,t}
// ================= capim alto =================
// Manchas fixas em cada habitat. Só escondem quem está abaixado. Cada mancha é desenhada em fileiras, para o herói ficar no meio.
const CAPIM=(()=>{const L=[];for(const z of [...ZONES,...NZONES]){if(TYPES[z.type].boss)continue;const h=k=>hash2((z.x|0)+k*37,(z.y|0)+k*91);let n=0;
 for(let i=0;i<40&&n<7;i++){const a=h(i)*6.283,d=.3+h(i+50)*.75,x=Math.round(z.x+Math.cos(a)*d*z.rx),y=Math.round(z.y+Math.sin(a)*d*z.ry),rx=22+h(i+90)*12|0,ry=rx*.55|0;
  if(x<WX0+40||x>WW-40||y<WY0+40||y>WH-30||nearTown(x,y)||L.some(q=>dist(q.x,q.y,x,y)<70))continue;if([[0,0],[-rx,0],[rx,0],[0,-ry],[0,ry]].some(([u,v])=>solidAt(x+u,y+v)))continue;
  if(SPOTS.some(q=>dist(q.x,q.y,x,y)<60)||PAGES.some(q=>dist(q.x,q.y,x,y)<30))continue;L.push({x,y,rx,ry,g:z.type==='skel'?1:z.type==='bat'?2:0,s:i});n++}}return L})();
const noCapim=(x,y)=>CAPIM.some(q=>Math.hypot((x-q.x)/q.rx,(y-q.y)/q.ry)<1);
const CAPC=[['#1d4a2a','#2f7a3f','#5fae5a'],['#2c3f3c','#4a675c','#86a08a'],['#31404a','#526a63','#8fa88c']];
// uma fileira: folhas de 9 a 14 pixels, com a base escura e a ponta clara
function capimFila(q,j){const k=q.fl||(q.fl=[]);if(k[j])return k[j];const v=(j-1.5)/2,w=Math.max(8,Math.round(q.rx*2*Math.sqrt(Math.max(.1,1-v*v)))),C=CAPC[q.g];return k[j]=rmk(w,15,g=>{for(let x=0;x<w;x+=2){const a=hash2(x+q.s*13,j*31+q.s),h=9+a*6|0,t=a<.35?-1:a>.7?1:0,b=15-(a*37%4|0),f=x<4||x>w-5?.6:1,H=h*f;g.fillStyle=C[0];g.fillRect(x,b-H*.45|0,2,H*.45|0);g.fillStyle=C[1];g.fillRect(x,b-H*.8|0,1+(a>.5),H*.4+1|0);g.fillStyle=C[2];g.fillRect(x+t,b-H|0,1,3)}})}
function capimDesenha(L){for(const q of CAPIM)if(vis(q.x,q.y,50))for(let j=0;j<4;j++){const y=q.y+(j-1.5)/2*q.ry,m=p&&Math.abs(p.y-y)<6&&Math.abs(p.x-q.x)<q.rx&&p.moving?Math.sin(time*18+j)*1.2:Math.sin(time*1.4+q.s+j)*.6;L.push({img:capimFila(q,j),x:q.x+m,y:y+3,k:'bicho'})}}
// ================= abaixar =================
const cacado=()=>en.some(e=>!e.dead&&e.mode==='chase');
function abaixa(){if(state!=='play'||!p||p.dead||p.room||p.dg||p.prova)return;if(p.agx){levanta();return}p.agx=1;tone(260,180,.09,'sine',.03);
 if(!S.inq.f&&!S.ach.agx){S.ach.agx=1;banner('Abaixado','Ande por trás dos inimigos: o primeiro golpe bate em dobro. A esquiva joga uma pedra')}}
function levanta(){if(!p||!p.agx)return;p.agx=0;p.furT=time+FUR.janela}
const furVel=()=>p.agx?S.cls==='assassino'?FUR.velAssassino:FUR.vel:1;
// ================= percepção =================
// quanto do alcance normal (percepção da área) vale agora, sem contar a direção
function furAlc(){let m=1;if(p.agx){m*=FUR.agacha;if(p.capim)m*=FUR.capim}if(!cena){if(torchOn())m*=FUR.tocha;else if(isNight())m*=FUR.noite}if(S.cls==='assassino')m*=FUR.assassino;return m}
// para onde o inimigo parado olha
const furOlhar=e=>{const dx=e.tx-e.x,dy=e.ty-e.y;if(Math.hypot(dx,dy)>3)e.ang=Math.atan2(dy,dx);return e.ang??(e.ang=e.tx<e.x?Math.PI:0)};
// cosseno do ângulo entre o olhar dele e o herói: 1 de frente, -1 pelas costas
const furFrente=e=>{const dx=p.x-e.x,dy=p.y-7-ecy(e);return Math.cos(Math.atan2(dy,dx)-furOlhar(e))};
const furLado=c=>c>.3?1:c>-.3?FUR.lado:p.agx?FUR.costasAg:FUR.costas;
// chamado a cada quadro para quem está parado. pode: o herói pode ser visto (fora da vila, vivo, na mesma sala...)
function furNota(e,d,dt,pode){if(e.boss){if(pode&&d<e.z.ag)aggro(e);return}if(e.sus>=1)e.sus=0;if(!(e.sus>0)&&(!pode||d>e.z.ag*1.2)){e.duv=0;return}const c=furFrente(e),r=pode?e.z.ag*furAlc()*furLado(c):0;
 if(d<r||(pode&&d<egap(e)+1&&!(p.agx&&c<.3))){const k=1-Math.min(1,d/Math.max(r,1));e.sus=(e.sus||0)+dt*(p.agx?.7+2*k:2.4+7*k);e.sx=p.x;e.sy=p.y;e.st=1.6;if(e.sus>=1){e.sus=1;aggro(e);return}}
 else if(e.st>0)e.st-=dt;else if(e.sus>0)e.sus=Math.max(0,e.sus-dt*.3);
 if(e.sus>=FUR.duvida&&!e.duv){e.duv=1;tone(500,620,.08,'sine',.02)}else if(!(e.sus>0))e.duv=0}
// desconfiado: vai olhar o último lugar em que viu ou ouviu alguma coisa
function furAnda(e){if(!(e.sus>=FUR.duvida)||e.boss||TYPES[e.type].fixed)return null;const l=dist(e.x,e.y,e.sx,e.sy);if(zd(e.z,e.sx,e.sy)>1.6)return null;e.tx=e.sx;e.ty=e.sy;return l<10?[0,0,0]:[(e.sx-e.x)/l,(e.sy-e.y)/l,e.spd*.5]}
// ================= golpe de surpresa =================
// multiplica o primeiro golpe em quem ainda não percebeu nada; 0 quando não há surpresa. Quem cai assim não avisa os outros
const furGolpe=(e,nk)=>nk||clsAli||e.boss||e.mode!=='idle'||!p||!(p.agx||p.furT>time)||TYPES[e.type].fixed?0:S.cls==='assassino'?FUR.surpresaAssassino:FUR.surpresa;
function furFx(e){say(e.x,e.y-e.h-14,'surpresa!','#ffe066');pulse(e.x,ecy(e),'#ffe066',22,.3,2);tone(900,300,.12,'triangle',.05)}
// ================= pedra =================
// abaixado e sem ninguém atrás, a esquiva vira uma pedra jogada no chão, que chama quem está perto
function furPedra(){if(!p.agx||cacado())return false;if(cd.pedra>0)return true;cd.pedra=FUR.pedra;let dx,dy,l;if(touchMode||padOn){[dx,dy]=moveDir();if(!dx&&!dy){dx=p.dx;dy=p.dy}l=Math.hypot(dx,dy)||1;dx=dx/l*90;dy=dy/l*90}
 else{dx=aim.x-p.x;dy=aim.y-p.y;l=Math.hypot(dx,dy)||1;const k=Math.min(1,120/l);dx*=k;dy*=k}pedras.push({x0:p.x,y0:p.y-8,x1:p.x+dx,y1:p.y+dy,t:0});tone(500,350,.06,'square',.02);return true}
function pedraCai(q){burst(q.x1,q.y1,'#c9b99f',7,30,.3);noise(.06,.08,2500);pulse(q.x1,q.y1,'#e9d8a6',70,.4,1);for(const e of en)if(!e.dead&&!e.boss&&e.mode==='idle'&&dist(e.x,e.y,q.x1,q.y1)<95&&(!cena||cenaVe(e.z))){e.sus=Math.max(e.sus||0,.5);e.sx=q.x1;e.sy=q.y1;e.st=3.2}}
// ================= furto =================
const furAlvo=()=>{if(!p.agx)return null;let b=null,m=1e9;for(const e of en){if(e.dead||e.boss||e.mode!=='idle'||e.furto||!DROP[e.type]||e.z.lock&&S.story<4)continue;const d=dist(e.x,e.y,p.x,p.y);if(d<egap(e)+13&&d<m&&furFrente(e)<.1){m=d;b=e}}return b};
function furSpot(){const e=furAlvo();return e?{n:bName(e.type),a:'Furtar '+bName(e.type).toLowerCase(),f:()=>furta(e)}:null}
function furta(e){if(e.dead||e.furto)return;e.furto=1;const L=DROP[e.type],q=L.find(o=>R()<o.ch)||L.reduce((a,b)=>a.ch>=b.ch?a:b),n=S.cls==='assassino'?2:1;addItem(q.id,n);S.inq.f++;say(p.x,p.y-24,'+ '+(n>1?n+' × ':'')+ITEMS[q.id].n,ITEMS[q.id].c);tone(1100,1700,.08,'triangle',.03);e.sus=Math.min(.9,(e.sus||0)+.2);casoRetalho(e,1);hudInfo();achCheck()}
// ================= laço =================
function furTick(dt){if(p.agx&&(p.dead||p.room||p.prova))p.agx=0;p.capim=!!p.agx&&!cena&&noCapim(p.x,p.y);for(const q of pedras){q.t+=dt/.45;if(q.t>=1)pedraCai(q)}pedras=pedras.filter(q=>q.t<1);
 const b=$('agB');if(b&&touchMode){const on=!!p.agx;if(b.lig!==on){b.lig=on;b.classList.toggle('lig',on);b.querySelector('span').textContent=on?'De pé':'Abaixar'}const h=!!p.room;if(b.hidden!==h)b.hidden=h;const s=on&&!cacado()?'Pedra':'Esquiva',c=$('dgB');if(c.tx!==s){c.tx=s;c.querySelector('span').textContent=s}}}
// ================= desenho =================
// no chão, com o herói abaixado: para onde cada inimigo olha e até onde ele enxerga
function furChao(){if(!p||!p.agx||state==='title')return;for(const e of en){if(e.dead||e.boss||e.mode!=='idle'||!vis(e.x,e.y,60)||dist(e.x,e.y,p.x,p.y)>190||(cena&&!cenaVe(e.z)))continue;const r=e.z.ag*furAlc(),a=furOlhar(e),w=1.266;cx.fillStyle=e.sus>=FUR.duvida?'rgba(255,146,43,.2)':'rgba(255,243,191,.13)';cx.beginPath();cx.moveTo(e.x,e.y-4);cx.arc(e.x,e.y-4,r+6,a-w,a+w);cx.closePath();cx.fill()}}
// interrogação já pintada, apagada ou acesa: escrever texto a cada quadro pesa no celular
const DUV=['#f3ead3','#ffa94d'].map(c=>rmk(9,12,g=>{const Q=(x,y,k)=>{g.fillStyle=k;for(const [a,b,w,h] of [[1,1,2,2],[2,0,4,2],[5,1,2,4],[3,4,3,2],[3,5,2,2],[3,8,2,2]])g.fillRect(a+x,b+y,w,h)};for(const [x,y] of [[0,0],[2,0],[0,2],[2,2],[1,0],[1,2],[0,1],[2,1]])Q(x,y,'#000');Q(1,1,c)}));
function furTopo(){if(!p||state==='title')return;for(const q of pedras){const x=q.x0+(q.x1-q.x0)*q.t,y=q.y0+(q.y1-q.y0)*q.t-Math.sin(q.t*3.14)*22;cx.fillStyle='#2b2620';cx.fillRect(x-2|0,y-2|0,4,4);cx.fillStyle='#b8ad98';cx.fillRect(x-1|0,y-2|0,2,2)}
 let m=0;for(const e of en){if(e.dead||e.boss||e.mode!=='idle'||!(e.sus>.05))continue;m=Math.max(m,e.sus);if(!vis(e.x,e.y,20))continue;const x=e.x|0,y=e.y-e.h-10|0,k=Math.min(1,e.sus);cx.drawImage(DUV[e.sus>=FUR.duvida?1:0],x-4,y-11);cx.fillStyle='#000a';cx.fillRect(x-7,y+2,14,3);cx.fillStyle=k>=FUR.duvida?'#ff922b':'#ffe066';cx.fillRect(x-6,y+3,12*k,1)}
 if(p.agx&&!p.dead)olho(p.x|0,p.y-(p.lim?p.lim.height*.8:20)-9|0,cacado()?1:m)}
// o olho em cima do herói: fechado (ninguém viu), entreaberto (desconfiam) ou aberto (viram)
function olho(x,y,k){const c=k>=1?'#ff6b6b':k>=FUR.duvida?'#ffa94d':k>.05?'#ffe066':'#8ce99a',P=(a,b,w,h,q)=>{cx.fillStyle=q;cx.fillRect(x+a,y+b,w,h)};if(k<=.05){P(-6,-1,12,4,'#000a');P(-5,0,2,1,c);P(-3,1,6,1,c);P(3,0,2,1,c);return}
 P(-6,-3,12,7,'#000a');P(-5,0,1,1,c);P(-4,-1,2,1,c);P(-2,-2,4,1,c);P(2,-1,2,1,c);P(4,0,1,1,c);P(-4,1,2,1,c);P(-2,2,4,1,c);P(2,1,2,1,c);P(-1,k>=FUR.duvida?-1:0,2,k>=FUR.duvida?3:2,c)}
