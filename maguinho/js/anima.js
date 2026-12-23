// ================= animação =================
// Quadros feitos a partir dos desenhos de sprites/: respirar, piscar, aumentar os chefes e desfazer quem morre. Só visual: nada
// aqui muda posição, dano ou tempo de golpe. Cada quadro é feito uma vez e guardado junto do desenho de origem.
const guarda=f=>{const W0=new WeakMap();return(im,...a)=>{let m=W0.get(im);if(!m)W0.set(im,m=new Map());const k=a.join();if(!m.has(k))m.set(k,f(im,...a));return m.get(k)}};
const pxDe=im=>im.getContext('2d').getImageData(0,0,im.width,im.height);
// respirar: tira uma linha do tronco e desce o que está acima dela, com os pés parados
const respira=guarda((im,corte=.7)=>{const w=im.width,h=im.height,y=h*corte|0,d=mk(w,h),g=d.getContext('2d');g.drawImage(im,0,0,w,y,0,1,w,y);g.drawImage(im,0,y+1,w,h-y-1,0,y+1,w,h-y-1);return d});
// piscar: olhos são dois blocos de 2x2 (x e y do canto de cima); a pele vem do meio do rosto
const pisca=guarda((im,x1,x2,y)=>{const d=mk(im.width,im.height),g=d.getContext('2d');g.drawImage(im,0,0);const c=g.getImageData(x1+2,y+1,1,1).data;for(const x of [x1,x2]){g.fillStyle=`rgb(${c[0]},${c[1]},${c[2]})`;g.fillRect(x,y,2,1);g.fillStyle='#2a1418';g.fillRect(x,y+1,2,1)}return d});
const OLHOS={mago:[23,27,16],espadachim:[21,27,15],cavaleiro:[22,26,16],assassino:[22,26,15],arqueiro:[21,27,15]},OLHOSV=[[6,10,11],[6,10,10],[9,13,9],[8,12,10],[6,10,8]];
// parado: respira devagar e pisca de vez em quando. f: defasagem, para a vila não respirar junta
function parado(im,f,olhos){const t=time+f*1.37;if(olhos&&t%3.7<.13)im=pisca(im,...olhos);return t%1.5<.7?respira(im,.76):im}
// aumentar sem pixel gigante: dobra pelo método Scale2x (arredonda os degraus) e depois ajusta ao tamanho pedido
function dobra(im){const w=im.width,h=im.height,s=new Uint32Array(pxDe(im).data.buffer),d=mk(w*2,h*2),g=d.getContext('2d'),o=g.createImageData(w*2,h*2),q=new Uint32Array(o.data.buffer);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,p0=s[i],a=y?s[i-w]:p0,b=x<w-1?s[i+1]:p0,c=x?s[i-1]:p0,e=y<h-1?s[i+w]:p0,j=y*4*w+x*2,k=a!==e&&c!==b;
  q[j]=k&&c===a?a:p0;q[j+1]=k&&a===b?b:p0;q[j+2*w]=k&&e===c?c:p0;q[j+2*w+1]=k&&b===e?e:p0}
 g.putImageData(o,0,0);return d}
const amplia=guarda((im,s)=>{const w=Math.round(im.width*s),h=Math.round(im.height*s);let g=im;while(g.width<w)g=dobra(g);if(g.width===w)return g;const d=mk(w,h),q=d.getContext('2d');q.imageSmoothingEnabled=false;q.drawImage(g,0,0,w,h);return d});
// tamanho desenhado: 1,8 e 1,9 viram 2, para todos os pixels ficarem iguais (a colisão continua com o valor dos dados)
const escD=s=>s>1.7&&s<2.3?2:s;
// ---- passo pela distância andada: rápido corre, abaixado anda devagar, parado não patina ----
function passo(o,larg){const d=Math.min(4,Math.hypot(o.x-(o.ax??o.x),o.y-(o.ay??o.y)));o.ax=o.x;o.ay=o.y;o.pas=(o.pas||0)+d/larg;return d}
const quadroP=()=>[1,2,3,2][(p.pas||0)%4|0];
// ---- golpe do herói: recua, avança e volta (pixels na direção da mira) ----
function impulso(){const k=1-(p.atkT-time)/.25;if(!(k>=0&&k<1)||p.dg)return[0,0];const d=k<.14?-1:k<.45?2:k<.75?1:0,a=Math.atan2(aim.y-(p.y-8),aim.x-p.x);return[Math.round(Math.cos(a)*d),Math.round(Math.sin(a)*d)]}
// ---- golpe do monstro: preparo, golpe e volta seguem as fases de verdade (e.atk) ou o aviso do tiro (e.tw) ----
function faseGolpe(e){const A=e.atk;if(A)return A.ph==='w'?0:A.ph==='s'||A.t<.16?1:2;return e.tw>0?0:-1}
// ---- morte ----
const mortos=[];
// desfaz de cima para baixo em 4 quadros; o que ainda não sumiu escorre
const desfaz=guarda((im,n)=>{const w=im.width,h=im.height,s=pxDe(im),d=mk(w,h),g=d.getContext('2d'),o=g.createImageData(w,h),A=new Uint32Array(s.data.buffer),B=new Uint32Array(o.data.buffer);
 for(let y=h-1;y>=0;y--)for(let x=0;x<w;x++){const c=A[y*w+x];if(!c)continue;const r=((x*7+(y>>1)*13)%11)/11;if(r*.55+y/h*.6<n/4)continue;const v=Math.min(h-1,y+(r*n*1.6|0));B[v*w+x]=c}
 g.putImageData(o,0,0);return d});
function morre(e){const u=e.ult;if(!u||!OPC.fx&&mortos.length>6||mortos.length>24)return;mortos.push({im:u.im,x:e.x,y:e.y+u.oy,f:u.f,w:u.w,h:u.h,al:u.al,t:0,d:e.boss?1.5:.5,v:Math.sign(e.x-p.x)*(e.boss||e.type==='pylon'?0:26),voa:e.type==='ghost'})}
function mortosPasso(dt){for(const m of mortos){m.t+=dt;if(m.t<.18)m.x+=m.v*dt}for(let i=mortos.length;i--;)if(mortos[i].t>=mortos[i].d)mortos.splice(i,1)}
function mortosDesenha(){for(const m of mortos){if(!vis(m.x,m.y,40))continue;const k=m.t/m.d,n=Math.min(3,k*4|0),im=k<.16?tint1(m.im):n?desfaz(m.im,n):m.im;cx.save();cx.globalAlpha=m.al*(k>.75?.6:1);cx.translate(Math.round(m.x),Math.round(m.y-(m.voa?k*14:0)));if(m.f)cx.scale(-1,1);cx.drawImage(im,-m.w/2|0,-m.h|0,m.w,m.h);cx.restore()}}
const tint1=guarda(im=>tint(im,'#fff',1));
// herói desmaiado: cai de costas no chão até acordar na vila
function heroiCaido(){const im=p.lim;if(!im||p.mil)return;const t=(p.cai=(p.cai||0)+1/60);cx.save();cx.translate(Math.round(p.x),Math.round(p.y-(t<.12?6:t<.2?2:0)));if(p.lfl)cx.scale(-1,1);if(t>=.08){cx.translate(0,-im.width*.13|0);cx.rotate(-Math.PI/2);cx.translate(0,im.height/2|0)}cx.drawImage(im,-im.width/2|0,-im.height);cx.restore()}
