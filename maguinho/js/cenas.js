// Crônicas do Herói das Alagoas: cenários separados do mapa da vila, com tela de carregamento.
// Carrega depois de interface.js. Cada cenário é descrito em CENAS (torre.js) e só existe na memória enquanto o mago está nele:
// ao entrar, o jogo monta o chão, os objetos e os monstros atrás da tela de carregamento; ao sair, tudo é solto.
// Dentro de um cenário a vila, os habitats e os moradores ficam parados, o que alivia o celular.
// As coordenadas começam em CEN0, longe de tudo o que existe no mapa da vila: assim nenhuma regra de lá (rio, habitats, portas)
// vale aqui dentro, e nenhuma daqui vale lá fora.
const CEN0=6000,CENX0=CEN0-600,CT=16;
let cena=null,cargaMin=900; // cargaMin: tempo mínimo da tela de carregamento, para dar para ler (os testes zeram)
const CENAS={};
const limX=x=>cena?Math.max(CEN0+4,Math.min(CEN0+cena.w*CT-4,x)):Math.max(WX0+8,Math.min(WW-8,x));
const limY=y=>cena?Math.max(8,Math.min(cena.h*CT-4,y)):Math.max(WY0+18,Math.min((p.room?WH+RH:WH)-4,y));
// ---- grade: 1 é chão, 0 é parede ----
const cenaCel=(x,y)=>{const i=((x-CEN0)/CT)|0,j=(y/CT)|0;return x<CEN0||y<0||i>=cena.w||j>=cena.h?0:cena.g[j*cena.w+i]};
function cenaSolid(x,y){if(!cena)return false;if(!cenaCel(x-4,y)||!cenaCel(x+4,y)||!cenaCel(x,y-2)||!cenaCel(x,y+2))return true;
 for(const s of cena.solids)if(x>s.x-4&&x<s.x+s.w+4&&y>s.y-2&&y<s.y+s.h+2)return true;
 for(const d of cena.portas)if(!d.ab&&x>d.x-4&&x<d.x+d.w+4&&y>d.y-2&&y<d.y+d.h+2)return true;return false}
const naSala=(q,x,y,m=0)=>x>q.x0-m&&x<q.x1+m&&y>q.y0-m&&y<q.y1+m;
// o monstro só percebe quem está na mesma sala: parede não deixa ver
const cenaVe=z=>!z.sala||naSala(z.sala,p.x,p.y,6);
function cenaPonto(z){const q=z.sala;for(let i=0;i<24;i++){const x=q.x0+10+R()*(q.x1-q.x0-20),y=q.y0+14+R()*(q.y1-q.y0-20);if(!cenaSolid(x,y))return[x,y]}return[z.x,z.y]}
function cenaCam(x,y){const w=cena.w*CT,h=cena.h*CT;return[Math.round(w<=W?CEN0+w/2-W/2:Math.max(CEN0,Math.min(CEN0+w-W,x-W/2))),Math.round(h<=H?h/2-H/2:Math.max(0,Math.min(h-H,y-H/2)))]}
// ---- montar ----
const cenaFolga=()=>new Promise(ok=>setTimeout(ok,0));
// pinta o chão e as paredes em faixas, com uma folga entre elas para a tela de carregamento andar
async function cenaPinta(Q,passo){const w=Q.w*CT,h=Q.h*CT,c=mk(w,h),b=c.getContext('2d'),{chao,parede,topo}=Q.def.pinta,F=(i,j)=>i>=0&&j>=0&&i<Q.w&&j<Q.h&&Q.g[j*Q.w+i],PA=24,topR=rgb(topo[0]),fio=rgb(topo[1]),breu=rgb('#07060a');
 for(let j=0;j<Q.h;j++){const im=b.createImageData(w,CT),D=im.data;
  for(let i=0;i<Q.w;i++){const f=F(i,j),abaixo=F(i,j+1)?1:F(i,j+2)?2:0,perto=!f&&(abaixo||F(i-1,j)||F(i+1,j)||F(i,j-1)||F(i-1,j-1)||F(i+1,j-1)||F(i-1,j+1)||F(i+1,j+1));
   for(let v=0;v<CT;v++)for(let u=0;u<CT;u++){const x=i*CT+u,y=j*CT+v,k=(v*w+x)*4;let r;
    if(f){r=rgb(chao(x,y));let s=1;if(!F(i,j-1)&&v<6)s=.62+v*.05;if(!F(i-1,j)&&u<3)s*=.8;if(!F(i+1,j)&&u>12)s*=.86;if(s<1)r=[r[0]*s,r[1]*s,r[2]*s]}
    else{const d=abaixo?abaixo*CT-v:99; // distância até o chão, para baixo
     if(d<=PA)r=rgb(parede(x,y,PA-d,d));
     else if(perto)r=(F(i-1,j)&&u===0)||(F(i+1,j)&&u===15)||(F(i,j-1)&&v===0)?fio:topR;else r=breu}
    D[k]=r[0];D[k+1]=r[1];D[k+2]=r[2];D[k+3]=255}}
  b.putImageData(im,0,j*CT);if(j%4===3){passo(j/Q.h);await cenaFolga()}}
 return c}
async function cenaMonta(id,passo){const def=CENAS[id],Q={id,def,n:def.n,w:def.w,h:def.h,dk:def.dk,g:new Uint8Array(def.w*def.h),salas:[],portas:[],props:[],solids:[],lights:[],spots:[],vis:new Set(),amb:def.amb};
 const abre=(x,y,w,h)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)Q.g[j*Q.w+i]=1};
 for(const [k,n,x,y,w,h,o] of def.salas){abre(x,y,w,h);const x0=CEN0+x*CT,y0=y*CT,x1=x0+w*CT,y1=y0+h*CT,q={k,n,tx:x,ty:y,tw:w,th:h,x0,y0,x1,y1,cx:(x0+x1)/2,cy:(y0+y1)/2,...o};
  q.z={id:id+'_'+k,n:def.n,sala:q,x:q.cx,y:q.cy,rx:w*CT*.75,ry:h*CT*.75,r:Math.max(w,h)*CT*.75,lv:def.lv,ag:190,nests:[],max:0};Q.salas.push(q)}
 Q.corr=def.corredores||[];for(const [x,y,w,h] of Q.corr)abre(x,y,w,h);
 for(const [k,x,y,w,h,quer] of def.portas||[])Q.portas.push({k:id+'_'+k,x:CEN0+x*CT,y:y*CT,w:w*CT,h:h*CT,quer,ab:0});
 Q.cv=await cenaPinta(Q,k=>passo(k*.8));
 Q.b=Q.cv.getContext('2d');Q.b.translate(-CEN0,0);Q.P=(x,y,w,h,c)=>{Q.b.fillStyle=c;Q.b.fillRect(x,y,w,h)};
 Q.S=Object.fromEntries(Q.salas.map(q=>[q.k,q]));def.mobilia(Q);passo(.95);await cenaFolga();return Q}
// objeto do cenário; sw e sh: base sólida
function cadd(Q,img,x,y,sw,sh){const o={img,x,y,k:'g-cena'};Q.props.push(o);if(sw)Q.solids.push({x:x-sw/2,y:y-sh,w:sw,h:sh});return o}
// ---- entrar e sair ----
// Uma sala vencida fica limpa por um dia do jogo. Depois os mortos voltam, a não ser nos andares em paz (def.paz).
const DIA=1440,salaLimpa=(Q,q)=>{const t=S.tor.s[q.z.id];return t>0&&(S.clk-t<DIA||!!(Q.def.paz&&Q.def.paz()))};
function cenaPovoa(Q,q){for(const [t,n] of q.mob||[])for(let i=0;i<n;i++){let x,y,k=0;do[x,y]=cenaPonto(q.z);while(dist(x,y,p.x,p.y)<90&&++k<12);const e=spawn(q.z,t,x,y);e.cd=1+R()*2}
 if(q.chefe){const e=spawn(q.z,q.chefe,q.cx,q.cy-20);e.hm=[q.cx,q.cy-20]}q.viva=1}
function limpaTiros(){pr=[];ep=[];zs=[];orbs=[];mets=[];storms=[];waves=[];ebombs=[];rings=[];bolts=[];txt=[];al=[];p.dom=[];p.dg=null;p.chain2=0;pend=null;aimInd=null;atkHeld=false;mouse.down=false;fxReset()}
// o que ficou no chão vai com o mago
function pegaTudo(){for(const q of loot)addItem(q.id,1);loot=[];const xp=gems.reduce((a,q)=>a+q.v,0);gems=[];if(xp)gainXp(xp)}
let cenaFora=null; // cenário em que se entra pelo mapa: onde o mago estava. Vazio: entrou pela torre
let cargaT=0; // troca de cenário em andamento: um pedido novo cancela o anterior
async function cenaVai(id,de){const def=CENAS[id];if(state!=='play'||!def||p.dead)return false;const eu=++cargaT,t0=performance.now();
 if(!cena)cenaFora=def.fora&&!p.room?[p.x,p.y]:null;pegaTudo();save();limpaTiros();for(const k in keys)keys[k]=0;joy.x=joy.y=0;state='carga';$('banner').classList.remove('on');bT=0;
 const C=$('carga'),bar=k=>$('cargaB').style.width=Math.round(k*100)+'%';$('cargaN').textContent=def.n;$('cargaS').textContent=def.sub;const T=def.trechos;$('cargaT').textContent=T[(dayOf()+S.kills)%T.length];cenaQuadro($('cargaC'),def);bar(0);C.classList.add('on');tone(220,110,.6,'sine',.04);
 await new Promise(ok=>setTimeout(ok,cargaMin?60:0)); // deixa a tela aparecer antes do trabalho pesado
 let Q;try{Q=await cenaMonta(id,bar)}catch(e){relata(e);console.error(e);if(eu===cargaT){C.classList.remove('on');if(cena)cenaSai();state='play';last=performance.now();banner('O caminho se fechou','Tente entrar de novo')}return false}
 const falta=cargaMin-(performance.now()-t0);if(falta>0)await new Promise(ok=>setTimeout(ok,falta));
 if(eu!==cargaT||state!=='carga')return false; // saiu para o título no meio
 for(let i=bq.length;i--;)if(Object.values(CENAS).some(d=>d.n===bq[i][0]))bq.splice(i,1); // aviso atrasado de outro andar
 cena=Q;en=[];p.room=0;const e=(de&&def.entradas[de])||def.entradas.ini;p.x=CEN0+e[0]*CT;p.y=e[1]*CT;p.dir=e[2]||'u';p.dx=0;p.dy=p.dir==='u'?-1:1;p.inv=Math.max(p.inv,1.2);
 for(const d of Q.portas)d.ab=S.tor.f[d.k]?1:0;S.tor.v[id]=1;
 for(const q of Q.salas)if((q.mob||q.chefe)&&!salaLimpa(Q,q))cenaPovoa(Q,q);
 if(def.chega)def.chega(Q);
 bar(1);C.classList.remove('on');state='play';last=performance.now();roomFade=.35;area='';follow();hudInfo();save();banner(def.n,def.sub);return true}
// solta o cenário e devolve os monstros da mata
function cenaLarga(){cena=null;lugZera();limpaTiros();gems=[];loot=[];en=[];for(const z of [...ZONES,...NZONES]){z.t=0;for(let i=0;i<zmax(z);i++)spawn(z,ztype(z))}vT=null;area=''}
function cenaZera(){cena=null;lugZera();cenaFora=null;dueloAt=null;cargaT++;const c=$('carga');if(c)c.classList.remove('on')}
// volta para o salão de entrada, no mapa da vila: ele já está na memória, então não precisa carregar
function cenaSai(){pegaTudo();cenaLarga();mmg.fillStyle='#0c0a14';mmg.fillRect(0,0,mmc.width,mmc.height);state='play';if(cenaFora){p.room=0;[p.x,p.y]=cenaFora;p.dir='d';p.dy=1;cenaFora=null;roomFade=.35;follow()}else enterRoom('torre');save()}
// ---- a cada quadro ----
function cenaTick(dt){const Q=cena;
 for(const e of en){if(e.dead||!e.z.sala)continue;const q=e.z.sala;
  // quem foi empurrado para dentro da parede volta para a sala; quem perdeu o mago de vista desiste
  if(solidAt(e.x,e.y)){const d=dist(e.x,e.y,q.cx,q.cy)||1;e.x+=(q.cx-e.x)/d*50*dt;e.y+=(q.cy-e.y)/d*50*dt}
  if(e.mode==='chase'&&!naSala(q,p.x,p.y,e.boss?24:90))e.mode='ret';
  if(e.mode!=='chase'&&(e.selo||e.q1))Object.assign(e,{selo:null,q1:0,q2:0,stun:0});
  if(e.boss&&e.mode==='idle')e.hp=Math.min(e.max,e.hp+e.max*.6*dt)} // o chefe já está em casa quando desiste: cura parado
 ep=ep.filter(b=>cenaCel(b.x,b.y+6));
 for(const q of Q.salas){if(!Q.vis.has(q.k)&&naSala(q,p.x,p.y))Q.vis.add(q.k);
  if(q.viva&&!en.some(e=>e.z===q.z&&!e.dead)){q.viva=0;if(!q.repete){S.tor.s[q.z.id]=Math.max(1,Math.floor(S.clk));save()}if(q.limpa)q.limpa(Q);else if(!q.quieta)banner('Sala limpa',q.n)}}
 for(const d of Q.portas)if(!d.ab&&d.quer(Q)){d.ab=1;S.tor.f[d.k]=1;burst(d.x+d.w/2,d.y+d.h/2,'#b197fc',40,80,.8);shake=Math.max(shake,3);tone(140,420,.7,'sawtooth',.05);save()}
 if(Q.def.tick)Q.def.tick(Q,dt);if(cena!==Q)return;
 if(Q.amb){for(const a of amb){a.x+=a.vx*dt;a.y+=a.vy*dt;a.life-=dt}amb=amb.filter(a=>a.life>0);if(amb.length<34&&R()<dt*14)amb.push({t:'mote',x:cam.x+R()*W,y:cam.y+R()*H,vx:(R()-.5)*6,vy:-3-R()*7,life:3,max:3,col:Q.amb,r:0,ph:R()*6})}}
function cenaSpot(){let b=null,bd=20;for(const q of cena.spots){if(q.cond&&!q.cond())continue;const d=dist(p.x,p.y,q.x,q.y);if(d<(q.r||20)&&d<bd+(q.r||0)){bd=d;b=q}}return b}
// ---- desenho ----
function cenaFundo(){cx.fillStyle='#07060a';cx.fillRect(cam.x-8,cam.y-8,W+16,H+16);const x0=Math.max(cam.x-8,CEN0),y0=Math.max(cam.y-8,0),x1=Math.min(cam.x+W+8,CEN0+cena.w*CT),y1=Math.min(cam.y+H+8,cena.h*CT);if(x1>x0&&y1>y0)cx.drawImage(cena.cv,x0-CEN0,y0,x1-x0,y1-y0,x0,y0,x1-x0,y1-y0)}
function cenaChao(){for(const d of cena.portas)if(!d.ab&&vis(d.x+d.w/2,d.y+d.h,40)){const V=d.h>d.w,n=(V?d.h:d.w)/5|0;cx.fillStyle='#2b1d4aa0';cx.fillRect(d.x,d.y-(V?0:12),d.w,d.h+(V?0:12));for(let i=0;i<n;i++){const k=.5+.5*Math.sin(time*4+i*1.7);cx.fillStyle=k>.5?'#d0bfff':'#9775fa';cx.globalAlpha=.45+k*.5;if(V)cx.fillRect(d.x+4+(i%3)*3,d.y+i*5+1,3,3);else{cx.fillRect(d.x+i*5+1,d.y-10+(i%2)*5,2,d.h+4)}}cx.globalAlpha=1}
 if(cena.def.desenha)cena.def.desenha(cena)}
function cenaLuz(){for(const l of cena.lights)light(l.x,l.y,l.r+Math.sin(time*6+l.x)*1.5,l.a||.85);for(const d of cena.portas)if(!d.ab)light(d.x+d.w/2,d.y+d.h/2,30,.6);for(const e of en)if(!e.dead&&(e.type==='primeiro'||e.type==='arcanista'))light(e.x,ecy(e),e.boss?44:18,.6);
 // a sala em que o mago está fica um pouco mais clara
 const q=cena.salas.find(q=>naSala(q,p.x,p.y));if(q)light(q.cx,q.cy,Math.min(190,Math.max(q.tw,q.th)*CT*.7),.28)}
function cenaHud(){if(cena.def.hud)cena.def.hud(cena)}
// texto de aviso no alto da tela, com fundo para dar leitura
function cenaAviso(t,k,col){const y=en.some(e=>e.boss&&e.mode==='chase')?60:44;cx.font='600 8px "Pixelify Sans",sans-serif';cx.textAlign='center';const w=cx.measureText(t).width+10;cx.fillStyle='#000b';cx.fillRect(W/2-w/2,y-9,w,12);cx.fillStyle='#fff3d6';cx.fillText(t,W/2,y);if(k!==undefined){cx.fillStyle='#000a';cx.fillRect(W/2-41,y+4,82,4);cx.fillStyle=col||'#b197fc';cx.fillRect(W/2-40,y+5,80*Math.max(0,Math.min(1,k)),2)}}
// mapa do andar: só as salas já visitadas. grande: com nomes (tecla M); senão, o minimapa
function cenaMapa(c,w,h,grande){const Q=cena,k=Math.min(w/Q.w,h/Q.h)*(grande?.92:1),ox=(w-Q.w*k)/2,oy=(h-Q.h*k)/2,X=x=>ox+(x-CEN0)/CT*k,Y=y=>oy+y/CT*k;c.fillStyle='#0c0a14';c.fillRect(0,0,w,h);
 const liga=([x,y,cw,ch])=>Q.salas.some(q=>Q.vis.has(q.k)&&x<=q.tx+q.tw&&x+cw>=q.tx&&y<=q.ty+q.th&&y+ch>=q.ty);
 c.fillStyle='#3a3152';for(const r of Q.corr)if(liga(r))c.fillRect(ox+r[0]*k,oy+r[1]*k,r[2]*k,r[3]*k);
 for(const q of Q.salas){if(!Q.vis.has(q.k))continue;c.fillStyle=q.viva?'#5b3a5a':'#4a4468';c.fillRect(ox+q.tx*k,oy+q.ty*k,q.tw*k,q.th*k);if(grande){c.strokeStyle='#b197fc66';c.lineWidth=2;c.strokeRect(ox+q.tx*k,oy+q.ty*k,q.tw*k,q.th*k);c.font='600 17px "Pixelify Sans",sans-serif';c.textAlign='center';c.fillStyle='#000c';c.fillText(q.n,X(q.cx)+1,Y(q.y0)+22);c.fillStyle=q.viva?'#ffa8a8':'#f3ead3';c.fillText(q.n,X(q.cx),Y(q.y0)+21)}}
 const pt=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(X(x),Y(y),r,0,7);c.fill()};
 for(const q of Q.spots)if(q.mapa&&(!q.cond||q.cond())&&Q.salas.some(s=>Q.vis.has(s.k)&&naSala(s,q.x,q.y,30))){pt(q.x,q.y,grande?7:2,q.mapa);if(grande){c.font='400 15px "Pixelify Sans",sans-serif';c.textAlign='center';c.fillStyle=q.mapa;c.fillText(q.n,X(q.x),Y(q.y)+24)}}
 for(const e of en)if(!e.dead&&(grande?e.boss||e.mode==='chase':dist(e.x,e.y,p.x,p.y)<230))pt(e.x,e.y,grande?5:e.boss?2:1.3,e.mode==='chase'?'#ff5c5c':'#c05050');
 pt(p.x,p.y,grande?7:2.4,'#fff');if(grande){c.font='600 20px "Pixelify Sans",sans-serif';c.textAlign='center';c.fillStyle='#ffd43b';c.fillText(Q.n+' · nível '+Q.def.lv,w/2,26)}}
// ---- quadro da tela de carregamento: a torre em pixel, com o andar de destino aceso ----
function cenaQuadro(c,def){const g=c.getContext('2d'),w=c.width,h=c.height,P=(x,y,a,b,col)=>{g.fillStyle=col;g.fillRect(x,y,a,b)};if(def.quadro){def.quadro(g,w,h,P);return}let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 P(0,0,w,h,'#140f24');for(let y=0;y<h;y+=2)P(0,y,w,2,['#120d20','#1a1430','#241a40','#2f2150'][Math.min(3,y/h*5|0)]);for(let i=0;i<46;i++)P(r()*w|0,r()*h*.6|0,1,1,i%5?'#8f86b5':'#fff');
 g.fillStyle='#f3ead3';g.beginPath();g.arc(w-46,24,13,0,7);g.fill();g.fillStyle='#1a1430';g.beginPath();g.arc(w-52,21,12,0,7);g.fill();
 const X=w/2|0,sol=h-42;g.fillStyle='#0d1712';g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=8)g.lineTo(x,sol+Math.sin(x*.05)*3+((x/8|0)%2?-4:0));g.lineTo(w,h);g.fill();
 P(X-20,18,40,sol-18,'#2a2340');P(X-20,18,6,sol-18,'#3a3158');P(X+14,18,6,sol-18,'#1d182e');for(let y=20;y<sol;y+=6)for(let x=X-19+((y/6|0)%2)*4;x<X+18;x+=8)P(x,y,1,5,'#1d182e');
 P(X-25,14,50,6,'#3a3158');for(let i=0;i<6;i++)P(X-25+i*9,9,5,6,'#3a3158');P(X-14,sol,28,h-sol,'#17122a');P(X-26,sol+4,52,h-sol,'#120e20');
 const A={1:[X-5,54],2:[X-5,30],[-1]:[X-20,sol+9],[-2]:[X-20,sol+19],[-3]:[X-20,sol+29]};for(const k in A){const [x,y]=A[k],on=+k===def.nivel;if(k>0){P(x,y,10,12,on?'#ffe8a8':'#0f0b1c');if(on){P(x+4,y,2,12,'#c98a2b');P(x-1,y-1,12,1,'#ffd43b')}}else{P(x,y,40,6,on?'#b197fc':'#0b0816');if(on)P(x+4,y+2,32,1,'#e5dbff')}}
 g.globalAlpha=.16;const [ax,ay]=A[def.nivel];g.fillStyle=def.nivel>0?'#ffd43b':'#b197fc';g.beginPath();g.arc(ax+(def.nivel>0?5:20),ay+5,30,0,7);g.fill();g.globalAlpha=1}
