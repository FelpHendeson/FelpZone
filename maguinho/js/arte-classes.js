// Crônicas do Herói das Alagoas: desenho das classes (armas, braços no golpe e efeitos das habilidades).
// Só visual: nada aqui muda dano, alcance ou tempo. O corpo vem de sprites/classe-*.png (ferramentas/encaixar-chatgpt.py), sem
// braços nos quadros de golpe: braço e arma são desenhados aqui, no ângulo da mira. Tudo em pixel inteiro, sem borda borrada.
const PX=(g,x,y,c,w=1,h=1)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
const TINTA='#0b0910';
// grade de texto -> desenho. cor: letra -> cor. O contorno entra sozinho
function carimbo(G,cor){const w=Math.max(...G.map(r=>r.length))+2,h=G.length+2,c=mk(w,h),g=c.getContext('2d'),on=(x,y)=>{const l=(G[y]||'')[x];return l&&l!=='.'};
 for(let y=-1;y<=G.length;y++)for(let x=-1;x<w-1;x++){if(on(x,y))PX(g,x+1,y+1,cor[G[y][x]]);else if(on(x+1,y)||on(x-1,y)||on(x,y+1)||on(x,y-1))PX(g,x+1,y+1,TINTA)}return c}
const guardado=new Map(),lembra=(k,f)=>{let v=guardado.get(k);if(!v){if(guardado.size>500)guardado.clear();guardado.set(k,v=f())}return v};
// ================= quadros do corpo =================
// colunas da folha: 0 parado, 1 a 3 passo, 4 preparo, 5 golpe, 6 volta, 7 parado com o pano ao vento
const quadroGolpe=k=>k<.16?4:k<.62?5:6;
const heroiCol=(atk,anda)=>S.cls==='mago'?atk?4:anda?quadroP():0:atk?quadroGolpe(1-(p.atkT-time)/.25):p.gira?5:anda?quadroP():time%1.8<.9?0:7;
// canto da mão da arma em cada quadro (linhas: frente, lado, costas) e ombros dos quadros de golpe, medidos do pé
const MAO=[[[31,24],[31,25],[31,24],[31,24]],[[28,24],[29,24],[28,24],[27,25]],[[31,23],[31,24],[31,23],[31,23]]],AVANCO=[-1,3,1];
// cores do braço tiradas da folha já vestida: manga, sombra, luva, sombra, mão, sombra
const coresBraco=im=>{const d=im.getContext('2d').getImageData(18,22,2,5).data,q=(x,y)=>{const i=(y*2+x)*4;return `rgb(${d[i]},${d[i+1]},${d[i+2]})`};return[q(0,0),q(1,0),q(0,1),q(1,1),q(0,3),q(1,4)]};
function bracoAte(g,x0,y0,x1,y1,C){const n=Math.max(2,Math.ceil(Math.hypot(x1-x0,y1-y0)));for(let i=0;i<=n;i++)PX(g,x0+(x1-x0)*i/n-1,y0+(y1-y0)*i/n-1,TINTA,4,4);for(let i=0;i<n;i++){const l=i>n*.5?2:0,X=x0+(x1-x0)*i/n,Y=y0+(y1-y0)*i/n;PX(g,X,Y,C[l],2,2);PX(g,X+1,Y+1,C[l+1])}maoEm(g,x1,y1,C)}
const maoEm=(g,x,y,C)=>{PX(g,x,y,C[4],2,2);PX(g,x+1,y+1,C[5])};
// ================= armas =================
// lâmina: L comprimento, w largura, cv curva (positiva para a direita de quem segura), gd meia guarda
const LAMI={espadachim:{L:18,w:2,cv:-3,gd:2,m:'#c3cad6',e:'#ffffff',s:'#7d8596'},cavaleiro:{L:15,w:3,cv:0,gd:3,m:'#d5dbe4',e:'#ffffff',s:'#858d9b'},assassino:{L:10,w:2,cv:2,gd:1,m:'#b9aee0',e:'#ffffff',s:'#5f4b8b'}};
function lamina(g,X,Y,a,c,lado){const q=LAMI[c],SF=STAFFS[S.staff]||STAFFS.aprendiz,cs=Math.cos(a),sn=Math.sin(a),pt=(i,j)=>{const v=j+q.cv*lado*(i/q.L)*(i/q.L);return[X+.5+cs*i-sn*v,Y+.5+sn*i+cs*v]},larg=i=>i>q.L-3?1:q.w,F=[];
 for(let i=2;i<=q.L;i+=.5){const n=larg(i);for(let j=0;j<n;j++){const [x,y]=pt(i,(j-(n-1)/2)*lado);F.push([x,y,n===1?q.e:j===0?q.e:j===n-1?q.s:q.m])}}
 for(const [x,y] of F)PX(g,x-1,y-1,TINTA,3,3);const G=[];for(let j=-q.gd;j<=q.gd;j++)G.push(pt(2,j));for(const [x,y] of G)PX(g,x-1,y-1,TINTA,3,3);const [bx,by]=pt(-2,0);PX(g,bx-1,by-1,TINTA,3,3);
 for(const [x,y,co] of F)PX(g,x,y,co);if(c==='cavaleiro')for(let i=4;i<q.L-4;i++){const [x,y]=pt(i,0);PX(g,x,y,SF.gem)}
 for(const [x,y] of G)PX(g,x,y,'#ffc02b');for(let i=-1;i<2;i++){const [x,y]=pt(i,0);PX(g,x,y,SF.wood)}PX(g,bx,by,SF.gem);return pt(q.L,0)}
// escudo de pipa, de frente e de lado; a cor do brasão vem da pedra da arma
const ESCG=[['MLLLLLLLM','LBBBGBBBm','LBBBGBBBm','LGGGGGGGm','LBBBGBBBm','LBBBGBBbm','.LBBGBbm.','.LBBGBbm.','..LBGbm..','...LGm...','....m....'],['MLLLM','LBGBm','LBGBm','LGGGm','LBGBm','LBGBm','LBGbm','.LGm.','.LGm.','..m..']];
const escudo=v=>{const co=dk((STAFFS[S.staff]||STAFFS.aprendiz).gem,.8);return lembra('esc'+v+co,()=>carimbo(ESCG[v],{M:'#ffffff',L:'#e3e7ed',m:'#8b919d',B:co,b:dk(co,.7),G:'#ffe08a'}))};
function arcoArma(g,X,Y,b,puxa,seta){const SF=STAFFS[S.staff]||STAFFS.aprendiz,cs=Math.cos(b),sn=Math.sin(b),pt=t=>{const u=3-6*t*t+(Math.abs(t)>.8?(Math.abs(t)-.8)*13:0),v=t*10;return[X+.5+cs*u-sn*v,Y+.5+sn*u+cs*v]},F=[];for(let i=-20;i<=20;i++)F.push([...pt(i/20),Math.abs(i)]);
 for(const [x,y] of F)PX(g,x-1,y-1,TINTA,3,3);const co=[X+.5-cs*(1+puxa),Y+.5-sn*(1+puxa)];for(const s of [-1,1]){const [x,y]=pt(s*.94);for(let i=0;i<=10;i++)PX(g,x+(co[0]-x)*i/10,y+(co[1]-y)*i/10,'#e9ecef')}
 for(const [x,y,i] of F){PX(g,x,y,i>16?'#ffc02b':i>12?SF.gem:i<4?'#5a3220':dk(SF.wood,i<9?1.7:1.35))}
 if(seta)flechaPx(g,co[0]+cs*12,co[1]+sn*12,cs,sn,12,'#f4fce3',SF.gem);return[X+cs*5,Y+sn*5]}
// flecha: haste, ponta clara e penas. (x, y) é a ponta
function flechaPx(g,x,y,c,s,L,ponta,pena){for(let i=3;i<=L;i++)PX(g,x-c*i,y-s*i,i%4===3?'#8f5530':'#c08a55');for(const q of [1,-1])for(let i=0;i<3;i++)PX(g,x-c*(L-1+i)-s*q*(1+i*.4),y-s*(L-1+i)+c*q*(1+i*.4),pena);for(let i=0;i<3;i++)PX(g,x-c*i,y-s*i,'#ffffff');for(const q of [1,-1])PX(g,x-c*2.2-s*q*1.2,y-s*2.2+c*q*1.2,ponta)}
let soArma=0; // ícone da loja: só a arma
const REPOUSO={espadachim:-.95,cavaleiro:-1.35,assassino:.85,arqueiro:0};
// desenha a arma e, no golpe, os braços. fase 0: por trás do corpo, 1: pela frente. k: andamento do golpe (0 a 1) ou -1. Devolve a ponta
function desArma(g,c,x,y,lin,col,fl,fase,k,ang){const s=fl?-1:1,atk=k>=0,costas=lin===2,X0=Math.round(x),Y0=Math.round(y),eu=g===cx&&!!p,fr=costas?0:1,sw=eu&&p.gol%2?1:-1,C=((c==='mago'?null:vesteDe(c,S.outfit))||{}).br;
 let hx,hy,a,tip,h2=null;
 if(!atk||!C){const m=MAO[lin][Math.min(3,col%7)]||MAO[lin][0];hx=X0+(fl?26-m[0]-2:m[0]-26);hy=Y0+m[1]-33;a=REPOUSO[c];if(lin===1)a={espadachim:-.55,cavaleiro:-.8}[c]??a;if(fl)a=Math.PI-a}
 else{const w=(CLSD[c].w||1)*1.15,q=k<.16?-1.25:k<.42?-1.25+2.4*Math.sin((k-.16)/.26*Math.PI/2):1.15-.35*(k-.42)/.58,av=lin===1?AVANCO[quadroGolpe(k)-4]:0;a=c==='arqueiro'?ang:ang+sw*w*q;
  const omb=lin===1?[-2+av,-11]:[4,-12],om2=lin===1?[1+av,-11]:[-6,-12],lado=(o,d)=>[X0+(fl?-o[0]-2:o[0]),Y0+o[1]+d],A=lado(omb,1),B=lado(om2,1),R1=c==='arqueiro'?10:7;hx=A[0]+Math.cos(a)*R1;hy=A[1]+Math.sin(a)*R1*.85;
  if(c==='arqueiro'){const pu=k<.2?4:0;h2=[hx-Math.cos(ang)*(3+pu),hy-Math.sin(ang)*(3+pu)];if(fase===fr){bracoAte(g,B[0],B[1],h2[0],h2[1],C);bracoAte(g,A[0],A[1],hx,hy,C)}}
  else{const a2=c==='assassino'?ang-sw*w*q*.8:ang+Math.PI-sw*.5,r2=c==='assassino'?6:5;h2=[B[0]+Math.cos(a2)*r2,B[1]+Math.sin(a2)*r2*.8,a2];
   if(fase===(lin===1?0:fr)&&c!=='cavaleiro'){if(c==='assassino')lamina(g,h2[0],h2[1],a2,c,-sw);bracoAte(g,B[0],B[1],h2[0],h2[1],C)}
   if(fase===fr){tip=lamina(g,hx,hy,a,c,sw);bracoAte(g,A[0],A[1],hx,hy,C)}}}
 if(c==='cavaleiro'&&!soArma){const mur=eu&&(p.mur||p.bash>time),pr=mur&&!(Math.sin(ang)<-.6)?1:mur?0:fr;if(pr===fase){let v=lin===1&&!mur?1:0,ex=lin===1?X0+s*(atk?5:-4):X0-(costas?9:8),ey=Y0-8;if(mur){ex=X0+Math.cos(ang)*9;ey=Y0-9+Math.sin(ang)*5}const im=escudo(v);g.drawImage(im,Math.round(ex-im.width/2),Math.round(ey-im.height/2))}}
 if(fase===fr){if(c==='arqueiro'){const b=atk?ang:lin===1?(fl?Math.PI-.5:.5):costas?-.5:.5;if(!atk){hx+=lin===1?s*2:0;hy+=1}tip=arcoArma(g,hx,hy,b,atk&&k<.2?4:0,!soArma&&(atk?k<.2:eu&&p.rec>=60));if(C)maoEm(g,hx,hy,C)}
  else if(!atk||!C){tip=lamina(g,hx,hy,a,c,fl?1:-1);if(C&&!soArma)maoEm(g,hx,hy,C);if(c==='assassino'&&!soArma&&lin!==1)lamina(g,X0+(fl?6:-8),hy+1,Math.PI-a,c,1),C&&maoEm(g,X0+(fl?6:-8),hy+1,C)}}
 return tip||[hx+Math.cos(a||0)*10,hy+Math.sin(a||0)*10]}
// chamado por drawActor antes (0) e depois (1) do corpo do herói
function drawArma(fase,fl){if(S.cls==='mago'||!CLSF[S.cls]||p.dg||p.mil)return;const d=p.dir||'d',lin=d==='d'?0:d==='u'?2:1,atk=p.atkT>time||!!p.gira,col=atk?5:p.moving?quadroP():0,k=p.gira?.4:atk?Math.max(0,Math.min(1,1-(p.atkT-time)/.25)):-1,an=p.gira?time*26:Math.atan2(aim.y-(p.y-8),aim.x-p.x);
 cx.save();if(p.invis>0)cx.globalAlpha=.35;const t=desArma(cx,S.cls,p.x,p.y,lin,col,fl,fase,k,an);cx.restore();if((lin===2?0:1)===fase)p.pt=t}
// ícone da arma na loja e no equipamento
const ARMI={};function armaImg(o){const c=S.cls;if(c==='mago')return o.img;const k=c+o.n;if(ARMI[k])return ARMI[k];const a=mk(40,40),g=a.getContext('2d'),s0=S.staff,id=Object.keys(STAFFS).find(q=>STAFFS[q]===o);S.staff=id||s0;soArma=1;if(c==='arqueiro')arcoArma(g,20,20,-.6,0,0);else lamina(g,12,28,-.8,c,-1);soArma=0;S.staff=s0;return ARMI[k]=big(trim(a))}
// ================= efeitos =================
// cada um: {k: tipo, x, y, l: vida, max}. camada: 0 por cima de tudo e aceso no escuro (cortes), 1 no chão, 2 por cima dos personagens mas no escuro (fumaça, pedra)
// as cores das classes são claras (servem para texto); no golpe entra a versão forte de cada uma
const FORTE={'#ff8787':'#ff3b52','#da77f2':'#b23af0','#ffd8a8':'#ff9f1c','#fff3bf':'#ffc02b','#ffe066':'#ffb800','#ffc9c9':'#ff6b7d','#ffe08a':'#ffb800','#d8f5a2':'#82c91e','#f3d9fa':'#da77f2','#f8f0fc':'#da77f2','#fff5f5':'#ff6b7d','#a9e34b':'#82c91e'},forte=c=>FORTE[c]||c;
const vfx=[],vfxTeto=()=>OPC.fx?90:36;
const CAMADA={fumo:2,pedra:2,queda:2,racha:1,mordida:1,onda:1};
const vf=(k,x,y,l,o)=>{if(vfx.length<vfxTeto())vfx.push({k,x,y,l,max:l,cam:CAMADA[k]||0,...o})};
const risco=(x0,y0,x1,y1,c,l=.24,w=4)=>vf('risco',x0,y0,l,{x1,y1,c:forte(c),w});
const estrela=(x,y,c,r=8)=>vf('estrela',x,y,.2,{c:forte(c),r});
const FUMO={cinza:['#7a6c55','#a8987a','#d3c6a6'],roxo:['#2b1a4a','#5f3dc4','#9775fa'],verde:['#2b4a12','#5c940d','#a9e34b']};
const nuvem=(x,y,n,r,esp,cor,l=.5,r0=2)=>{for(let i=0;i<(OPC.fx?n:Math.ceil(n/2));i++){const a=i/n*6.283+R()*.5,v=esp*(.6+R()*.5);vf('fumo',x+Math.cos(a)*r0,y+Math.sin(a)*r0*.55,l*(.7+R()*.5),{vx:Math.cos(a)*v,vy:Math.sin(a)*v*.55-5,r:r*(.7+R()*.5),cor,cam:Math.sin(a)<.3?1:2})}};
const racha=(x,y,r,c)=>vf('racha',x,y,1.7,{r,c,n:R()*6|0});
const cascalho=(x,y,r,n)=>{for(let i=0;i<(OPC.fx?n:n>>1);i++){const a=R()*6.283,d=r*(.3+R()*.6);vf('pedra',x+Math.cos(a)*d*.5,y+Math.sin(a)*d*.35,.6,{vx:Math.cos(a)*d*.9,vy:Math.sin(a)*d*.55,z:0,vz:70+R()*70,t:1+R()*2|0})}};
// corte em X sobre um alvo
const xis=(x,y,r,c,l=.26)=>{risco(x-r,y-r*.8,x+r,y+r*.8,c,l,5);risco(x+r,y-r*.8,x-r,y+r*.8,c,l+.06,5)};
function vfxPasso(dt){for(const q of vfx){q.l-=dt;if(q.k==='fumo'){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=.93;q.vy*=.93}else if(q.k==='pedra'){q.vz-=330*dt;q.z+=q.vz*dt;if(q.z<0){q.z=0;q.vz*=-.35;q.vx*=.4;q.vy*=.4}q.x+=q.vx*dt;q.y+=q.vy*dt}
  else if(q.k==='queda'&&q.l<=0){q.k='fincada';q.l=q.max=1.1;q.cam=1;vf('fumo',q.x,q.y,.25,{vx:0,vy:-4,r:3,cor:'cinza'})}}
 for(let i=vfx.length;i--;)if(vfx[i].l<=0)vfx.splice(i,1);
 for(const z of zs)if(z.kind==='chuva'){z.fl=(z.fl||0)+dt*(OPC.fx?26:9);while(z.fl>1){z.fl--;const a=R()*6.283,r=Math.sqrt(R())*z.r;vf('queda',z.x+Math.cos(a)*r,z.y+Math.sin(a)*r*.7,.24)}}
 if(p&&p.invis>0&&p.moving&&R()<dt*12)vf('fumo',p.x,p.y-3,.45,{vx:0,vy:-6,r:5,cor:'roxo'})}
// meia-lua do golpe: quadro pronto por ângulo, tamanho, cor e andamento. O rabo se desfaz em pontilhado
const LUAQ=6;
const lua=(r,w,s,c,a,f)=>{const A=Math.round(a/6.283*32)&31,rr=Math.round(r);return lembra(['lua',rr,w.toFixed(1),s,c,A,f].join(),()=>{const n=rr*2+3,im=mk(n,n),g=im.getContext('2d'),k=(f+.5)/LUAQ,W=Math.min(w,3.1),v=Math.min(1,k*2.1),t=Math.max(0,k*1.35-.35),esc=dk(c,.6);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const dx=x-rr-1,dy=y-rr-1,d=Math.hypot(dx,dy);if(d>rr+.4||d<rr*.45)continue;let u=(Math.atan2(dy,dx)-A/32*6.283)*s;u=Math.atan2(Math.sin(u),Math.cos(u));const q0=(u+W)/(2*W);if(q0<t||q0>v)continue;const q=(q0-t)/(v-t||1),h=Math.min(1,q*1.25)*Math.min(1,(1-q)*7+.15)*(1-k*.45)*Math.min(12,rr*.36),e=rr-d;if(e>h)continue;if((q<.28||k>.72)&&(x+y)&1)continue;PX(g,x,y,e<h*.24?'#ffffff':e<h*.7?c:esc)}
  return im})};
const discoFumo=(r,cor)=>lembra('fumo'+r+cor,()=>{const n=r*2+1,im=mk(n,n),g=im.getContext('2d'),[a,b,c]=FUMO[cor];for(let y=0;y<n;y++)for(let x=0;x<n;x++){const d=Math.hypot(x-r,y-r);if(d>r+.3)continue;const l=Math.hypot(x-r*.7,y-r*.6);PX(g,x,y,l<r*.45?c:l<r*.95?b:a)}return im});
// rachadura: galhos que saem do centro, com a borda de baixo clara
const rachaImg=(r,n,c)=>lembra(['racha',r,n,c].join(),()=>{const w=r*2+4,h=Math.round(w*.64),im=mk(w,h),g=im.getContext('2d');let z=n*97+13;const rn=()=>(z=(z*1103515245+12345)&0x7fffffff)/0x7fffffff,L=[];const galho=(x,y,a,t,e)=>{for(let i=0;i<t;i++){if(i%4===0)a+=(rn()-.5)*1.1;x+=Math.cos(a);y+=Math.sin(a)*.62;L.push([x,y,e&&i<t*.6?2:1]);if(e&&i%13===9)galho(x,y,a+(rn()<.5?1:-1)*(.6+rn()*.5),t*.22,0)}};
 const m=7;for(let i=0;i<m;i++)galho(w/2,h/2,i/m*6.283+rn()*.5,r*(.5+rn()*.35),1);for(const [x,y,t] of L)PX(g,x,y+1,c,t,t);for(const [x,y,t] of L)PX(g,x,y,'#120c0a',t,t);return im});
// anel de pixels no chão, inteiro ou em pedaços
function anel(x,y,rx,ry,c,a0=0,a1=6.283,e=1){cx.fillStyle=c;const n=Math.ceil(rx*(a1-a0));let u,v;for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,X=Math.round(x+Math.cos(a)*rx),Y=Math.round(y+Math.sin(a)*ry);if(X===u&&Y===v)continue;u=X;v=Y;cx.fillRect(X,Y,e,e)}}
function riscoDesenha(q){const k=1-q.l/q.max,a=Math.max(0,k*1.7-.7),b=Math.min(1,k*4),X=q.x1-q.x,Y=q.y1-q.y,n=Math.ceil(Math.hypot(X,Y))||1,W=q.w*(1-k*.6);for(const m of [0,1])for(let i=Math.ceil(a*n);i<=b*n;i++){const u=(i/n-a)/(b-a||1),t=Math.max(1,Math.round(W*Math.sin(Math.PI*Math.min(.97,.04+u*.94))))-m*2;if(t<1)continue;PX(cx,q.x+X*i/n-t/2,q.y+Y*i/n-t/2,m?'#ffffff':q.c,t,t)}}
const PRESA=[['....LLLLL....','..LL.....LL..','.LM.......mL.','.M...rrr...m.','.mM.......Mm.','..mmM...Mmm..','....mmmmm....'],['....L.L.L....','.L..LLLLL..L.','.LLL.m.m.LLL.','.MmLmLmLmLmM.','..MMMMMMMMM..','...mmmmmmm...']];
const presa=(f,o)=>lembra('presa'+f+o,()=>carimbo(PRESA[f],{L:o?'#ffc078':'#d9dee6',M:o?'#e8590c':'#8b919d',m:o?'#a23a08':'#4c515c',r:o?'#ffd43b':'#a9e34b'}));
function vfxDesenha(cam){for(const q of vfx){if(q.cam!==cam||!vis(q.x,q.y,60))continue;const k=1-q.l/q.max;
 if(q.k==='risco')riscoDesenha(q);
 else if(q.k==='estrela'){const f=k<.25?.6:k<.6?1:.55,r=Math.round(q.r*f),m=Math.round(r*.45);PX(cx,q.x-r,q.y,q.c,r*2+1,1);PX(cx,q.x,q.y-r,q.c,1,r*2+1);if(k<.6){PX(cx,q.x-m,q.y-1,q.c,m*2+1,3);PX(cx,q.x-1,q.y-m,q.c,3,m*2+1);PX(cx,q.x-m,q.y,'#ffffff',m*2+1,1);PX(cx,q.x,q.y-m,'#ffffff',1,m*2+1);PX(cx,q.x-1,q.y-1,'#ffffff',3,3)}for(const [a,b] of [[1,1],[-1,1],[1,-1],[-1,-1]])PX(cx,q.x+a*(m+k*6),q.y+b*(m+k*6),k<.5?'#ffffff':q.c)}
 else if(q.k==='fumo'){const r=Math.max(1,Math.round(q.r*(k<.3?.5+k*1.7:1.2-k*.7)));cx.globalAlpha=k>.75?.35:k>.4?.6:.85;cx.drawImage(discoFumo(r,q.cor),Math.round(q.x-r),Math.round(q.y-r));cx.globalAlpha=1}
 else if(q.k==='onda'){const r=q.r*Math.min(1,.25+1.1*Math.sqrt(k)),c=forte(q.c);cx.globalAlpha=Math.min(1,q.l/q.max*1.6);anel(q.x,q.y,r,r*.62,c,0,6.283,k<.5?3:2);if(k<.6)anel(q.x,q.y,r-3,(r-3)*.62,'#ffffff');cx.globalAlpha=1}
 else if(q.k==='racha'){const im=rachaImg(Math.round(q.r/4)*4,q.n,q.c);cx.globalAlpha=Math.min(1,q.l*2);cx.drawImage(im,Math.round(q.x-im.width/2),Math.round(q.y-im.height/2));cx.globalAlpha=1}
 else if(q.k==='pedra'){PX(cx,q.x-1,q.y-q.z-1,TINTA,q.t+2,q.t+2);PX(cx,q.x,q.y-q.z,'#9b8a72',q.t,q.t);PX(cx,q.x,q.y-q.z,'#cdbd9f')}
 else if(q.k==='queda'){const d=(1-k)*95;flechaPx(cx,q.x+d*.28,q.y-d,-.27,.963,12,'#d8f5a2','#a9e34b');for(let i=1;i<5;i++)PX(cx,q.x+(d+12+i*4)*.28,q.y-d-12-i*4,'#d8f5a2')}
 else if(q.k==='fincada'){cx.globalAlpha=Math.min(1,q.l*2.5);PX(cx,q.x-2,q.y,'#0006',5,2);flechaPx(cx,q.x,q.y+1,-.27,.963,9,'#d8f5a2','#a9e34b');cx.globalAlpha=1}
 else if(q.k==='mordida'){const im=presa(1,q.o);cx.globalAlpha=Math.min(1,q.l*5);cx.drawImage(im,Math.round(q.x-im.width/2),Math.round(q.y-im.height+3-(k<.12?2:0)));cx.globalAlpha=1}}}
// ---- o que cada habilidade solta na hora do uso (chamado por castFx no lugar dos anéis do mago) ----
function clsLanca(id,L,x0,y0){if(!CLSC[id]&&!(id==='base'&&S.cls!=='mago'))return false;const x=p.x,y=p.y-8,a=Math.atan2(aim.y-y,aim.x-x),cs=Math.cos(a),sn=Math.sin(a);
 switch(id){
 case 'base':if(S.cls==='arqueiro')sparkDir(x+cs*10,y+sn*10,a,.5,'#f4fce3',2,90);break;
 case 'corte':nuvem(x0,y0-1,5,4,30,'cinza',.4);break;
 case 'contra':estrela(x+p.face*6,y-6,'#ffe066',10);break;
 case 'danca':nuvem(x,p.y-1,6,4,45,'cinza',.4);break;
 case 'mil':xis(x,y,16,'#ff8787');nuvem(x,p.y-1,7,5,50,'cinza',.5);break;
 case 'escudada':p.bash=time+.3;nuvem(x0,y0-1,6,5,35,'cinza',.5);for(const d of [-7,0,7])risco(x0-sn*d,y0-8+cs*d,x-sn*d*.4,y+cs*d*.4,'#ffd8a8',.22,d?2:3);estrela(x+cs*13,y+sn*9,'#ffd8a8',11);break;
 case 'muralha':estrela(x+cs*17,y+sn*11,'#ffe08a',12);vf('onda',x,p.y,.3,{r:24,c:'#ffe08a'});break;
 case 'estandarte':racha(x,p.y,24,'#ffe08a');nuvem(x,p.y,8,5,60,'cinza',.5,10);break;
case 'passo':break;
 case 'adagas':arco(x,y,a,.9,20,'#da77f2',.2);break;
 case 'fumaca':nuvem(x,y+3,14,9,85,'roxo',.9);nuvem(x,y+5,8,7,35,'roxo',1.2,6);break;
 case 'sentenca':nuvem(x0,y0-6,8,7,40,'roxo',.6);break;
 case 'tripla':estrela(x+cs*11,y+sn*9,'#d8f5a2',7);break;
 case 'perfura':estrela(x+cs*12,y+sn*10,'#d8f5a2',13);nuvem(x-cs*4,p.y-1,5,4,35,'cinza',.4);for(const d of [-5,5])risco(x-sn*d,y+cs*d,x+cs*30-sn*d*2,y+sn*30+cs*d*2,'#a9e34b',.2,2);break;
 case 'chuva':for(let i=-1;i<2;i++)risco(x+i*3,y-10,x+i*7,y-70,'#d8f5a2',.3,2);break}
 return true}
// chão: véu das habilidades supremas, rachaduras, armadilhas, estandarte (chamado por draw, com o domínio)
function clsChao(){if(!p)return;if(!p.dead&&(p.mil||p.sent)){cx.fillStyle='#07040fa0';cx.fillRect(cam.x-9,cam.y-9,W+18,H+18)}vfxDesenha(1);
 for(const t of p.trap||[]){if(!vis(t.x,t.y,14))continue;const im=presa(0,t.q==='a'?1:0),on=t.arma<=0;cx.globalAlpha=t.t<2?.5:1;cx.fillStyle='#0006';cx.beginPath();cx.ellipse(t.x,t.y+1,9,5,0,0,7);cx.fill();cx.drawImage(im,Math.round(t.x-im.width/2),Math.round(t.y-im.height/2));if(on&&time%1.2<.15)PX(cx,t.x-4,t.y-3,'#ffffff',2,1);cx.globalAlpha=1}
 if(p.contra&&!p.dead){const a=time*7;for(let i=0;i<3;i++){const b=a+i*2.094;anel(p.x,p.y-2,17,8,i%2?'#fff3bf':'#ffe066',b,b+1.3,2)}}
 if(p.sent&&!p.sent.e.dead){const e=p.sent.e,r=e.r+9,a=-time*5;anel(e.x,e.y,r,r*.5,'#da77f2');for(let i=0;i<4;i++){const b=a+i*1.571;anel(e.x,e.y,r+4,(r+4)*.5,'#f3d9fa',b,b+.7,2)}}
 const D0=p.dom&&p.dom.find(d=>d.k==='estandarte');if(D0){const x=Math.round(D0.x),y=Math.round(D0.y);cx.globalAlpha=Math.min(1,D0.t);PX(cx,x-1,y-46,TINTA,4,47);PX(cx,x,y-45,'#8f5530',2,45);PX(cx,x,y-45,'#c08a55',1,45);PX(cx,x-2,y-49,TINTA,6,5);PX(cx,x-1,y-48,'#ffc02b',4,3);PX(cx,x,y-48,'#fff3bf',1,2);
  for(let i=0;i<24;i++){const o=Math.round(Math.sin(time*6-i*.4)*i*.09),b=i<24-7?19:19-(i-17)*0,cr=Math.cos(time*6-i*.4),co=cr>.45?'#4c7be0':cr<-.5?'#26347f':'#3a5dc9',Y=y-44+o,rabo=i>17?Math.round((i-17)*1.2):0;for(const [u,h] of rabo?[[0,9-rabo+1],[10+rabo-1,9-rabo+1]]:[[0,b]]){if(h<1)continue;PX(cx,x+2+i,Y+u-1,TINTA,1,h+2);PX(cx,x+2+i,Y+u,co,1,h);if(u===0)PX(cx,x+2+i,Y,'#ffc02b');if(u+h>=19)PX(cx,x+2+i,Y+18,'#c97a1a')}
   if(i>4&&i<14){PX(cx,x+2+i,Y+8,'#ffe08a',1,2);if(i===9||i===8)PX(cx,x+2+i,Y+4,'#ffe08a',1,11)}}cx.globalAlpha=1}}
// por cima dos personagens, ainda sob a escuridão: fumaça, pedras e a barreira da Muralha (chamado por draw)
function clsMeio(){vfxDesenha(2);if(!p||p.dead)return;
 if(p.mur){const a=Math.atan2(aim.y-(p.y-8),aim.x-p.x),im=lembra('gesc'+S.staff,()=>amplia(escudo(0),2)),n=time%.5<.25?.55:.7;for(const d of [-1.05,1.05,0]){cx.globalAlpha=d?n*.55:n;cx.drawImage(im,Math.round(p.x+Math.cos(a+d)*17-im.width/2),Math.round(p.y-9+Math.sin(a+d)*11-im.height/2))}cx.globalAlpha=1;anel(p.x,p.y,19,8,'#ffe08a')}}
// no ar: meias-luas e riscos (chamado por fxTop, que soma luz: aqui a cor é cheia)
function clsTopo(){cx.globalCompositeOperation='source-over';for(const g of golpes){if(!vis(g.x,g.y,g.r+8))continue;const f=Math.min(LUAQ-1,(1-g.l/g.max)*LUAQ|0),im=lua(g.r,g.w,g.s,forte(g.c),g.a,f);cx.drawImage(im,Math.round(g.x-im.width/2),Math.round(g.y-im.height/2))}
 vfxDesenha(0);cx.globalCompositeOperation='lighter';if(!p||p.dead)return;
 if(S.cls==='cavaleiro'&&p.rec>=100)glow(p.x,p.y-9,20,'#ffd43b',.3+.15*Math.sin(time*8));
 if(S.cls==='assassino'&&p.rec>=100)glow(p.x,p.y-9,18,'#5f3dc4',.35+.1*Math.sin(time*5));
 if(S.cls==='espadachim'&&p.rec>=100)glow(p.x,p.y-9,18,'#ff8787',.28+.12*Math.sin(time*9))}
// flecha, adaga e onda de lâmina (chamado por fxTop no lugar do orbe)
function clsTiro(b,c,s){glow(b.x,b.y,b.onda?16:b.seta===2?14:7,b.c2,.4);cx.globalCompositeOperation='source-over';tiroPx(b,c,s);cx.globalCompositeOperation='lighter'}
function tiroPx(b,c,s){if(b.onda){const im=lua(17,1.1,1,forte(b.c2),Math.atan2(s,c),2);cx.drawImage(im,Math.round(b.x-c*10-im.width/2),Math.round(b.y-s*10-im.height/2));return}
 if(b.adaga){for(let i=-1;i<=4;i++)PX(cx,b.x-c*i-1,b.y-s*i-1,TINTA,3,3);for(let i=-1;i<=2;i++)PX(cx,b.x-c*i,b.y-s*i,i<1?'#ffffff':'#b9aee0');for(const q of [-1,1])PX(cx,b.x-c*2-s*q,b.y-s*2+c*q,'#ffc02b');PX(cx,b.x-c*3,b.y-s*3,'#5a3220');PX(cx,b.x-c*4,b.y-s*4,b.c2);return}
 if(b.seta===2){for(let i=0;i<26;i++){const w=Math.sin(i*.7-time*40)*4*(i/26);PX(cx,b.x-c*i-s*w,b.y-s*i+c*w,i%3?b.c2:'#ffffff');PX(cx,b.x-c*i+s*w,b.y-s*i-c*w,b.c2)}flechaPx(cx,b.x+c*5,b.y+s*5,c,s,18,b.c1,b.c2);for(const q of [-1,1])for(let i=1;i<5;i++)PX(cx,b.x+c*(6-i*1.6)-s*q*i*.8,b.y+s*(6-i*1.6)+c*q*i*.8,'#ffffff');return}
 flechaPx(cx,b.x+c*4,b.y+s*4,c,s,11,b.c1,b.c2)}
