// Crônicas do Herói das Alagoas: a vila e a mata como dois cenários, com carregamento nos portões.
// Carrega depois de ordens.js. Só o lugar em que o mago está fica ativo:
// na vila, moradores e bichos andam e não existe monstro; na mata é o contrário.
// O lugar sai da posição do mago (inTown), então o save não muda e nenhuma coordenada mudou.
let lugar=null,enMata=null,mataT=0,lugX=0,lugY=0,lugMin=600; // enMata: monstros guardados enquanto o mago está na vila; lugMin: tempo mínimo da tela (os testes zeram)
const LUGM={x:44,y:58}; // quanto a câmera mostra para fora da paliçada
const LUGARES={
 vila:{n:'Vila dos Martins',sub:'Os guardas abrem o portão',trechos:['A vila já se chamou Serra Clara. Ninguém aqui gosta de explicar por que mudou.','Os guardas contam quem sai de manhã e conferem quem volta à noite.','Dizem que o poço da praça é mais velho que a vila.','Dona Firmina planta erva até onde não pega sol. E pega.']},
 mata:{n:'Mata dos Martins',sub:'O portão se fecha atrás de você',trechos:['Fora da paliçada, quem faz a ronda são os bichos.','A estrada para Massayo leva três dias. A mata não tem tanta pressa.','De noite, os lobos saem das tocas e os mortos se levantam no cemitério velho.','Tocha acesa, garrafa cheia e um olho no caminho de volta.']}};
const naVila=()=>lugar==='vila';
const lugDe=()=>p.room?(p.room==='torre'?'mata':'vila'):inTown(p.x,p.y)?'vila':'mata';
// guarda ou devolve os monstros. O tempo passado na vila conta para eles voltarem a nascer
function lugTroca(q){if(q===lugar)return;
 if(q==='vila'){if(p.prova)provaFim(false);enMata=en.filter(e=>!e.dead&&!e.cacador&&!e.eco);for(const e of enMata)if(e.mode==='chase')e.mode='ret';en=[];mataT=S.time}
 else if(enMata){const d=Math.max(0,S.time-mataT);for(const z of [...ZONES,...NZONES])z.t-=d;en=[...enMata,...en];enMata=null}
 lugar=q;lugX=p.x;lugY=p.y}
function lugZera(){lugar=null;enMata=null}
// a cada quadro: passar andando pelo portão abre a tela de carregamento; aparecer do outro lado (acordar, sair da torre) troca na hora
function lugTick(){if(!p||cena||p.dead||state!=='play')return;const q=lugDe();
 if(q!==lugar){if(lugar&&!p.room&&dist(p.x,p.y,lugX,lugY)<24)lugVai(q);else lugTroca(q)}
 lugX=p.x;lugY=p.y}
async function lugVai(q){const L=LUGARES[q],eu=++cargaT,t0=performance.now();
 // o mago aparece um pouco depois do portão, já do outro lado
 const V=q==='vila'?1:-1,dN=Math.abs(p.y-TOWN.y),dS=Math.abs(p.y-TOWN.y-TOWN.h),dO=Math.abs(p.x-TOWN.x),dL=Math.abs(p.x-TOWN.x-TOWN.w),m=Math.min(dN,dS,dO,dL),k=26*V;
 const alvo=m===dN?[p.x,TOWN.y+k]:m===dS?[p.x,TOWN.y+TOWN.h-k]:m===dO?[TOWN.x+k,p.y]:[TOWN.x+TOWN.w-k,p.y];
 pegaTudo();const ali=al;limpaTiros();al=ali;for(const t in keys)keys[t]=0;joy.x=joy.y=0;state='carga';$('banner').classList.remove('on');bT=0;
 const C=$('carga');$('cargaN').textContent=L.n;$('cargaS').textContent=L.sub;$('cargaT').textContent=L.trechos[(dayOf()+S.kills)%L.trechos.length];lugQuadro($('cargaC'),q);$('cargaB').style.width='30%';C.classList.add('on');tone(180,120,.3,'triangle',.03);
 await new Promise(ok=>setTimeout(ok,lugMin?60:0));if(eu!==cargaT||state!=='carga')return;
 if(!solidAt(alvo[0],alvo[1]))[p.x,p.y]=alvo;lugTroca(q);for(const a of al){a.x=p.x+R()*20-10;a.y=p.y+R()*12-6}
 follow();p.inv=Math.max(p.inv,1);$('cargaB').style.width='100%';
 const falta=lugMin-(performance.now()-t0);if(falta>0)await new Promise(ok=>setTimeout(ok,falta));if(eu!==cargaT||state!=='carga')return;
 C.classList.remove('on');state='play';last=performance.now();roomFade=.35;hudInfo();save()}
// na vila a câmera para na paliçada
function lugCam(x,y){const f=(c,t,m,a,b)=>{const lo=a-m,hi=b+m;return Math.round(hi-lo<=t?(lo+hi-t)/2:Math.max(lo,Math.min(hi-t,c-t/2)))};
 return[f(x,W,LUGM.x,TOWN.x,TOWN.x+TOWN.w),f(y,H,LUGM.y,TOWN.y,TOWN.y+TOWN.h)]}
// vista da mata, a vila é outro cenário: fica na sombra, com os telhados à mostra
function lugVeu(){if(lugar!=='mata'||p.room||cena||!vis(TOWN.x+TOWN.w/2,TOWN.y+TOWN.h/2,TOWN.w))return;for(const [i,a] of [[4,.28],[16,.28],[30,.3]]){cx.fillStyle=`rgba(6,14,20,${a})`;cx.fillRect(TOWN.x+i,TOWN.y+i,TOWN.w-2*i,TOWN.h-2*i)}}
// quadro da tela de carregamento: o portão da paliçada, visto de fora (vila) ou de dentro (mata)
function lugQuadro(c,q){const g=c.getContext('2d'),w=c.width,h=c.height,P=(x,y,a,b,col)=>{g.fillStyle=col;g.fillRect(x|0,y|0,a,b)},nt=isNight(),X=w/2,sol=h-34;let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 const C=nt?['#120d20','#1a1c3a','#24305a','#2f4470']:['#5fa3c9','#86bfd6','#b4d9dc','#e6e4c0'];for(let y=0;y<sol;y+=2)P(0,y,w,2,C[Math.min(3,y/sol*4|0)]);
 if(nt)for(let i=0;i<40;i++)P(r()*w,r()*sol*.6,1,1,'#fff');g.fillStyle=nt?'#f3ead3':'#fff3bf';g.beginPath();g.arc(w-50,24,12,0,7);g.fill();
 const dentro=q==='vila';
 for(let i=0;i<9;i++){const x=i*40+r()*14-10;if(dentro){if(Math.abs(x+16-X)>150)continue;const t=['#8a2f22','#2b6a8a','#6b4a8a','#5f7a2b'][i%4],y=sol-36-r()*8;P(x+4,y+14,26,30,nt?'#3a3040':'#c9b08a');for(let k=0;k<12;k++)P(x+15-k*1.5,y+2+k,4+k*3,1,nt?'#251a2c':t);P(x+13,y+20,6,7,nt?'#ffd43b':'#6b4a2b')}
  else{const y=sol-30-r()*22;P(x+12,y+20,4,40,nt?'#120d10':'#4a2f1d');g.fillStyle=nt?'#101f1c':['#2f6b3a','#3c7d45','#28593a'][i%3];for(const [a,b,R0] of [[14,8,15],[4,18,12],[25,18,12]]){g.beginPath();g.arc(x+a,y+b,R0,0,7);g.fill()}}}
 P(0,sol,w,h-sol,nt?'#0f1a14':'#4c7a45');g.fillStyle=nt?'#2b2530':'#a89a80';g.beginPath();g.moveTo(X-16,sol);g.lineTo(X+16,sol);g.lineTo(X+46,h);g.lineTo(X-46,h);g.fill();
 for(let x=0;x<w;x+=7){if(Math.abs(x+3-X)<30)continue;const u=(x*7>>2)&3;P(x,sol-26+u,6,32-u,nt?'#24180f':'#5c3b1e');P(x+1,sol-25+u,3,30-u,nt?'#3a2818':'#8d6440');P(x+2,sol-28+u,2,3,nt?'#3a2818':'#a47a52')}
 for(const t of [X-40,X+28]){P(t,sol-56,3,62,nt?'#24180f':'#4a2f1d');P(t+9,sol-56,3,62,nt?'#24180f':'#4a2f1d');P(t-3,sol-50,18,5,nt?'#3a2818':'#8d6440');for(let k=0;k<9;k++)P(t+5-k*1.3,sol-72+k,2+k*2.6,1,nt?'#4a1c14':'#8a2f22');P(t+4,sol-61,4,6,'#ff8a2b');P(t+5,sol-60,2,4,'#ffd43b');P(t+2,sol-43,8,14,'#1c4f8a');P(t+5,sol-41,2,8,'#ffd43b')}
 if(nt){g.globalAlpha=.18;g.fillStyle='#ff8a2b';for(const t of [X-34,X+34]){g.beginPath();g.arc(t,sol-58,26,0,7);g.fill()}g.globalAlpha=1}}
