// Crônicas do Herói das Alagoas: mundo, vila, moradores, progressão, economia e contas.
// Parte do jogo dividido em arquivos (Fase 1, E7). Os arquivos de js/ carregam em ordem no index.html e
// dividem o mesmo escopo global; o game.js, por último, dá a partida.
const $=id=>document.getElementById(id),cv=$('cv'),cx=cv.getContext('2d');
let W=384;const H=216,OX=360,OY=240,WX0=-OX,WY0=-OY,WW=1800,WH=1200,CW=WW+OX,CH=WH+OY,FX=720,FY=480; // mundo de (WX0,WY0) a (WW,WH): Massayo no meio; os canvases do mundo começam em (WX0,WY0), por isso desenhar neles soma (OX,OY)
const TOWN={x:420,y:272,w:530,h:440};
const RH=236,GR={x:200,y:WH+18,w:300,h:200}; // salão da guilda: fica numa faixa abaixo do mapa, fora do mundo // vila murada: paliçada com 4 portões (ver "vila de Massayo")
const inTown=(x,y)=>x>TOWN.x&&x<TOWN.x+TOWN.w&&y>TOWN.y&&y<TOWN.y+TOWN.h;
cx.imageSmoothingEnabled=false;
let seed=11;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const R=Math.random,dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function spr(rows,pal){const w=Math.max(...rows.map(r=>r.length)),c=mk(w,rows.length),g=c.getContext('2d');rows.forEach((r,y)=>[...r].forEach((ch,x)=>{if(pal[ch]){g.fillStyle=pal[ch];g.fillRect(x,y,1,1)}}));return c}
function tint(c,col,a){const d=mk(c.width,c.height),g=d.getContext('2d');g.drawImage(c,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=a;g.fillStyle=col;g.fillRect(0,0,c.width,c.height);return d}
const dk=(h,f)=>'#'+h.slice(1).match(/../g).map(c=>Math.max(0,Math.min(255,Math.round(parseInt(c,16)*f))).toString(16).padStart(2,'0')).join('');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// ================= sprites =================
const MAGE=["..........oo..",".........oHo..","........oHdo..",".......oHhdo..","......oHhhdo..",".....oHhyhhdo.","....oHhhhhhdo.","..ooHHhhhhhddo",".oyyyyyyyyyyyo","..oocCcCcCcoo.","...occCssCcco.","...ocsesseso..","...ocsesseso..","....otssSsto..","...oolrrrrRoo.","..osllryrrRRso","...olrrrrrRo..","...olrrrrrRRo.","....okko.okko.","....ooo..ooo.."]; // 14×20: mago jovem, franja e olhos grandes
const OUTFITS={
basica:{n:'Manto do Aprendiz',c:'#748ffc',pal:{h:'#3b5bdb',H:'#748ffc',r:'#2b3a8f',R:'#1d2766',y:'#ffe066'},bonus:'Sem bônus. O ataque básico é um orbe arcano.',lock:'',shot:{c1:'#e5dbff',c2:'#9775fa',spd:200}},
fogo:{n:'Manto da Brasa',c:'#ff8a2b',pal:{h:'#c92a2a',H:'#ff8a2b',r:'#7a1f1f',R:'#4f1010',y:'#ffd43b'},bonus:'O ataque básico vira bola de fogo, com 20% a mais de dano.',lock:'Derrote o Ogro',shot:{c1:'#ffd43b',c2:'#ff6b1a',spd:200}},
gelo:{n:'Manto da Geada',c:'#74c0fc',pal:{h:'#e7f5ff',H:'#74c0fc',r:'#1971c2',R:'#0b4f8a',y:'#a5d8ff'},bonus:'O ataque básico deixa os monstros lentos. Nova de gelo 20% maior.',lock:'Chegue ao nível 12',shot:{c1:'#f1f9ff',c2:'#74c0fc',spd:190,slow:1}},
raio:{n:'Manto da Tempestade',c:'#ffe066',pal:{h:'#5f3dc4',H:'#ffe066',r:'#3b2a7a',R:'#241a4f',y:'#fff3bf'},bonus:'Ataque 15% mais rápido, mais velocidade e o raio salta mais uma vez.',lock:'Derrote Ladislau',shot:{c1:'#fff9db',c2:'#ffe066',spd:290}},
necro:{n:'Manto do Necromante',c:'#69db7c',hide:1,pal:{h:'#3a2f4a',H:'#69db7c',r:'#2a2236',R:'#1a1424',y:'#b2f2bb'},bonus:'Invocações com 25% mais dano e vida. O ataque básico rouba vida, e monstros que caem perto de você podem levantar como esqueletos aliados.',lock:'Estude o grimório de Ladislau',shot:{c1:'#d3f9d8',c2:'#69db7c',spd:210}}};
const OKEYS=Object.keys(OUTFITS);
for(const k of OKEYS){const o=OUTFITS[k];o.spr=spr(MAGE,{o:'#1d1830',s:'#f6d0a8',S:'#d99a72',t:'#e8a07c',e:'#1b1b2f',c:'#7a4a2a',C:'#a8693a',k:'#4a2f1d',d:dk(o.pal.h,.72),l:dk(o.pal.H,.78),...o.pal});const c=mk(70,100),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(o.spr,0,0,70,100);o.img=c.toDataURL()}
const SP={
slime:spr(["...gggg...","..gGGGGg..",".gGlGGGGg.",".gGGGGGGg.","gGGkGGkGGg","gGGGGGGGGg","gGGGGGGGGg",".gggggggg."],{g:'#2b8a3e',G:'#51cf66',l:'#d3f9d8',k:'#0b2e13'}),
bat:spr(["k....pp....k","kk..pppp..kk","kkkpprrppkkk",".kkppppppkk.","..k.pwwp.k..",".....pp....."],{k:'#3b2a4f',p:'#7048a6',r:'#ff4d4d',w:'#fff'}),
skel:spr(["..wwwww..",".wwwwwww.",".wkrwkrw.",".wwwwwww.","..wkwkw..","...www...",".wwwwwww.","w.wkwkw.w","w.wwwww.w","...wkw...","..ww.ww..","..w...w..",".ww...ww."],{w:'#e9ecef',k:'#343a40',r:'#ff6b6b'}),
mush:spr(["..rrrrrr..",".rrwrrrwr.","rrrrrrwrrr","rwrrrrrrrr","rrrrrrrrrr","..ssssss..","..skssks..","..ssssss..","..ssssss..","..s.ss.s..",".ss....ss."],{r:'#c2255c',w:'#fff0f6',s:'#f8f0e3',k:'#1b1b2f'}),
ogre:spr(["..k..........k..","..kk........kk..","..kooooooooook..","..oooooooooooo..",".oooyooooooyooo.",".oooooooooooooo.",".ooowoooooowooo.","..oowkkkkkkwoo..","...oooooooooo...",".OOoooooooooooOO","OOOoobbbbbboooOO","OO.oooooooooo.OO","...oooo..oooo...","...OOO....OOO..."],{o:'#c92a2a',O:'#8a1c1c',k:'#f1f3f5',y:'#ffd43b',w:'#fff',b:'#5c3b1e'}),
lich:spr(["......pp......",".....pPPp.....","....pPPPPp....","...pPPPPPPp...","...pPkkkkPp...","...pkgkkgkp...","...pkkkkkkp...","..ppPkkkkPpp..",".pPPPPPPPPPPp.","pPPPyPPPPyPPPp",".pPPPPPPPPPPp.","..pPPPPPPPPp..","..pPPPPPPPPp..","..pPPPyyPPPp..","..pPPPPPPPPp..",".pPPPPPPPPPPp.",".pPPPPPPPPPPp.","pppppppppppppp"],{p:'#2b1d4a',P:'#5f3dc4',k:'#0b0614',g:'#69db7c',y:'#ffd43b'})};
SP.wolf=spr(["............k.","...........kk.","k.........kGGk",".kGGGGGGGGGGrw","..GGGGGGGGGGGk","..GgggggggGG..","..G.G....G.G..","..k.k....k.k.."],{G:'#5c636a',g:'#343a40',k:'#212529',r:'#ff4d4d',w:'#e9ecef'});
SP.ghost=spr(["...wwww...","..wwwwww..",".wwwwwwww.",".wkwwwkww.",".wkwwwkww.",".wwwwwwww.",".wwwkkwww.",".wwwwwwww.",".wwwwwwww.","wwwwwwwwww","w.ww..ww.w","..w....w.."],{w:'#dbe4ff',k:'#364fc7'});
SP.pylon=spr(["...p...","..pPp..",".pPwPp.",".pPPPp.","pPPwPPp","pPPPPPp",".pPPPp.",".pPPPp.","..pPp..","..pPp..","...p...","..kkk.."],{p:'#5f3dc4',P:'#9775fa',w:'#e5dbff',k:'#2b1d4a'});
for(const k of Object.keys(SP)){SP[k+'F']=tint(SP[k],'#fff',1);SP[k+'I']=tint(SP[k],'#9ad8ff',.55)}
const VIL=["..hhhh..",".hhhhhh.",".hssssh.","..sese..","..ssss..","..cccc..",".cccccc.","s.cccc.s","..cccc..","..cccc..","..p..p..","..p..p.."];
const VILS=[['#6b3e1f','#c2410c'],['#e9ecef','#2b8a3e'],['#f1c27d','#862e9c'],['#212529','#1971c2']].map(([h,c])=>spr(VIL,{h,c,s:'#f4c79a',e:'#1b1b2f',p:'#3a2a1f'}));
const TYPES={
slime:{hp:28,spd:30,dmg:7,xp:4,sc:1,col:'#51cf66'},
bat:{hp:42,spd:56,dmg:11,xp:9,sc:1,col:'#9775fa',fly:1},
skel:{hp:78,spd:26,dmg:15,xp:16,sc:1,col:'#e9ecef'},
mush:{kb:80,hp:150,spd:22,dmg:22,xp:30,sc:1,col:'#f783ac'},
ogre:{hp:6000,spd:24,dmg:38,xp:220,sc:2,col:'#ff6b6b',boss:'Ogro'},
wolf:{hp:90,spd:62,dmg:14,xp:18,sc:1,col:'#868e96',noct:1},
ghost:{hp:110,spd:34,dmg:18,xp:22,sc:1,col:'#dbe4ff',fly:1,noct:1},
pylon:{hp:260,spd:0,dmg:10,xp:0,sc:1,col:'#9775fa',fixed:1},
lich:{hp:15000,spd:20,dmg:40,xp:900,sc:2,col:'#b197fc',boss:'Ladislau do Jaraguá, o Arquimago'}};
// dificuldade: escolhida ao criar o personagem e trocável no Menu > Jogo.
// hp/dmg: força dos monstros; inv: tempo invulnerável depois de levar dano; mp: regeneração de mana; die: parte da experiência perdida ao desmaiar; gold: parte do ouro perdida
const DIFS={
facil:{n:'Tranquilo',d:'Para curtir a história. Monstros mais fracos, mana volta rápido e desmaiar custa pouco.',hp:.75,dmg:.6,inv:.75,mp:1.4,xp:1.15,die:.25,gold:0,spd:.9,tel:1.2,c:'#69db7c'},
normal:{n:'Aventureiro',d:'O jeito pensado do jogo: poções, mana e esquiva fazem diferença.',hp:1,dmg:1,inv:.5,mp:1,xp:1,die:.5,gold:0,spd:1,tel:1,c:'#ffd43b'},
dificil:{n:'Veterano',d:'Monstros resistentes e cruéis. Desmaiar leva a experiência do nível e 10% do ouro.',hp:1.35,dmg:1.45,inv:.4,mp:.85,xp:1,die:1,gold:.1,spd:1.1,tel:.85,c:'#ff922b'},
pesadelo:{n:'Pesadelo',d:'Para quem quer sofrer: cada luta pede plano, poção e pulo na hora certa. Desmaiar leva 25% do ouro.',hp:1.7,dmg:1.9,inv:.32,mp:.75,xp:1,die:1,gold:.25,spd:1.2,tel:.72,c:'#ff6b6b'}};
const DF=()=>(S&&DIFS[S.dif])||DIFS.normal;
// habitats: cada zona é uma mancha orgânica (elipse de borda ruidosa) que se mistura à mata de Massayo.
// Os monstros nascem perto dos ninhos (cavernas, poças, covas, anéis de cogumelo, tocas) e às vezes saem para a mata em volta.
const ZONES=[
{n:'Pântano dos Slimes',lv:1,x:1480,y:505,rx:192,ry:148,type:'slime',max:12,ag:55,g:[38,74,52],g2:[30,60,44],amb:'bub',nests:[[1376,438,'poca'],[1558,420,'poca'],[1520,590,'poca'],[1378,592,'poca'],[1623,520,'poca'],[1458,505,'poca']]},
{n:'Cavernas dos Morcegos',lv:4,x:735,y:-110,rx:285,ry:118,type:'bat',max:12,dmax:5,ag:70,g:[70,72,80],g2:[56,58,66],amb:'',nests:[[545,-168,'caverna'],[640,-184,'caverna'],[820,-178,'caverna'],[935,-144,'caverna']]},
{n:'Cemitério Velho',lv:7,x:-50,y:525,rx:178,ry:140,type:'skel',nt:'ghost',max:10,ag:85,g:[52,62,56],g2:[42,50,46],amb:'fog',nests:[[-79,452,'cripta'],[-137,566,'cova'],[7,610,'cova'],[45,470,'cova']]},
{n:'Bosque dos Cogumelos',lv:10,x:-40,y:-60,rx:188,ry:138,type:'mush',max:9,ag:75,g:[50,46,70],g2:[40,36,58],amb:'spore',nests:[[-117,-110,'anel'],[57,-126,'anel'],[-21,14,'anel'],[-149,10,'anel']]},
{n:'Covil do Ogro',lv:12,x:720,y:1060,rx:190,ry:82,type:'ogre',max:1,ag:100,resp:60,g:[74,46,34],g2:[56,34,26],amb:'ember',nests:[[760,1118,'covil',12]]},
{n:'Torre de Ladislau',lv:15,x:1500,y:-60,r:115,type:'lich',max:1,ag:125,resp:120,lock:15,g:[42,32,58],g2:[32,24,46],amb:'mote'}];
const NZONES=[{n:'Mata dos Lobos',x:40,y:1010,rx:178,ry:100,type:'wolf',max:7,ag:85,lv:6,night:1,nests:[[-82,978,'toca'],[78,1078,'toca'],[168,968,'toca'],[-2,908,'toca']]}];
for(const z of [...ZONES,...NZONES]){z.rx=z.rx||z.r;z.ry=z.ry||z.r;z.r=Math.max(z.rx,z.ry)}
const znoise=(x,y,s)=>Math.sin(x*.021+s)*Math.cos(y*.027-s*1.3)*.5+Math.sin((x+y)*.043+s*2)*.3+Math.sin(x*.09-y*.07+s)*.2;
// distância normalizada ao centro do habitat: < 1 é dentro, a borda ondula com o ruído
const zd=(z,x,y)=>{const dx=(x-z.x)/z.rx,dy=(y-z.y)/z.ry;return Math.sqrt(dx*dx+dy*dy)*(1+.14*znoise(x,y,z.x*.01))};
const nearTown=(x,y)=>x>TOWN.x-46&&x<TOWN.x+TOWN.w+46&&y>TOWN.y-46&&y<TOWN.y+TOWN.h+46;
const zoneAt=(x,y)=>ZONES.find(z=>zd(z,x,y)<1);
const hash2=(x,y)=>((Math.imul(x,73856093)^Math.imul(y,19349663))>>>0)%1000/1000;

// ================= mundo =================
const TWR={x:1500,y:-60}; // centro do círculo da torre de Ladislau
const riverX=y=>1000+26*Math.sin(y/90)+10*Math.sin(y/37);
const lakeD=(x,y)=>((x-1230)/105)**2+((y-830)/58)**2;
const onPier=(x,y)=>x>1104&&x<1150&&y>824&&y<837;
const isWater=(x,y)=>(Math.abs(x-riverX(y))<10&&!(y>462&&y<498))||(lakeD(x,y)<1&&!onPier(x,y));
const TRAILS=[[[300,480],[190,260],[40,40]],[[1130,480],[1310,250],[1460,40]],[[320,480],[210,760],[100,925]]].map(P=>P.slice(1).map((b,i)=>{const a=P[i];return{a,b,x0:Math.min(a[0],b[0])-14,x1:Math.max(a[0],b[0])+14,y0:Math.min(a[1],b[1])-14,y1:Math.max(a[1],b[1])+14}})).flat(); // trilhas: segmentos com caixa para o teste ser barato
const onTrail=(x,y,r=6)=>{for(const t of TRAILS){if(x<t.x0||x>t.x1||y<t.y0||y>t.y1)continue;const [ax,ay]=t.a,[bx,by]=t.b,dx=bx-ax,dy=by-ay,k=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy))),w=Math.sin((x+y)/34)*4;if(Math.hypot(x-ax-dx*k,y-ay-dy*k+w)<r)return true}return false};
const onPath=(x,y)=>onTrail(x,y)||(Math.abs(x-720+Math.sin(y/40)*4)<10&&(y<TOWN.y||y>TOWN.y+TOWN.h))||(Math.abs(y-480+Math.sin(x/40)*4)<10&&(x<TOWN.x||x>TOWN.x+TOWN.w));
const bg=mk(CW,CH+RH),gnd=mk(CW,CH),deco=mk(CW,CH),g=deco.getContext('2d');g.translate(OX,OY);
const CL=new Uint8Array(CW*CH),VS=new Int8Array(CW*CH),OPS=[]; // CL: tipo de chão de cada pixel; VS: variação de luz; OPS: objetos do chão que podem virar imagem
const solids=[],props=[],lamps=[],wins=[],glows=[];
// Tipo de chão de cada pixel. É o laço mais pesado da abertura (3 milhões de pixels): roda em fatias curtas, sem travar a
// tela de título, enquanto as imagens chegam (chaoPronto avisa quando acabou). Cada linha só olha as
// trilhas e os habitats que passam por ela, e o ruído da borda (zd) só é calculado onde pode mudar o resultado.
// Até as imagens chegarem o chão é um verde liso; a textura (sprites/chao-*) entra no bakeBg. Se faltar imagem, chaoSimples pinta.
const GCOR=[[47,90,60],[60,106,68],[110,102,92],[30,78,108],[98,88,62],[140,120,96],...ZONES.map(z=>z.g)];
{const c=gnd.getContext('2d');c.fillStyle='#2f5a3c';c.fillRect(0,0,CW,CH)}
function chaoSimples(){const im=gnd.getContext('2d').createImageData(CW,CH),D=im.data;for(let k=0,i=0;k<CL.length;k++,i+=4){const c=GCOR[CL[k]],v=VS[k];D[i]=c[0]+v;D[i+1]=c[1]+v;D[i+2]=c[2]+v;D[i+3]=255}gnd.getContext('2d').putImageData(im,0,0)}
const chaoPronto=(async()=>{let fatia=performance.now();const N0=.86,N1=1.14; // znoise fica entre -1 e 1: zd = distância × (N0 a N1)
const SX37=new Float32Array(CW),SX53=new Float32Array(CW),CX53=new Float32Array(CW);for(let x=WX0;x<WW;x++){SX37[x+OX]=Math.sin(x/37)*4;SX53[x+OX]=Math.sin(x/53);CX53[x+OX]=Math.cos(x/53)}
for(let y=WY0;y<WH;y++){if(performance.now()-fatia>12){await new Promise(ok=>setTimeout(ok));fatia=performance.now()}
const rx=riverX(y),sy=Math.sin(y/29)*4,cy=Math.cos(y/29)*4,ly=((y-830)/58)**2,ty=y>TOWN.y&&y<TOWN.y+TOWN.h,zr=ZONES.filter(q=>Math.abs(y-q.y)<=q.ry*1.35),
 tr=TRAILS.filter(t=>y>=t.y0&&y<=t.y1),estrada=Math.abs(y-480)<14;let k=(y+OY)*CW;
for(let x=WX0;x<WW;x++,k++){const j=x+OX,dr=Math.abs(x-rx),ld=((x-1230)/105)**2+ly;let cl;
if(ty&&x>TOWN.x&&x<TOWN.x+TOWN.w)cl=Math.abs(x-720)<14||Math.abs(y-480)<14||Math.hypot(x-FX,y-FY)<50?2:1;
else if(dr<10||ld<1)cl=3;else if(dr<14||ld<1.12)cl=4;
else if((estrada||Math.abs(x-720)<14||tr.some(t=>x>=t.x0&&x<=t.x1))&&onPath(x,y))cl=5;
else{cl=0;for(const q of zr){if(Math.abs(x-q.x)>q.rx*1.35)continue;const dx=(x-q.x)/q.rx,dy=(y-q.y)/q.ry,d0=Math.sqrt(dx*dx+dy*dy);
  if(d0*N0>=1.14)continue;let dentro=d0*N1<.88;if(!dentro){const d=zd(q,x,y);dentro=d<.88||(d<1.14&&hash2(x>>2,y>>2)<(1.14-d)/.26)}
  if(dentro){cl=6+ZONES.indexOf(q);break}}}
CL[k]=cl;VS[k]=SX37[j]+sy*CX53[j]+cy*SX53[j]}}})();
seed=seed+Math.imul(CW*CH,0x6D2B79F5)|0; // o sorteio do cenário continua do mesmo ponto de sempre: árvores e pedras não mudam de lugar
// tufos de grama e flores
for(let i=0;i<2000;i++){const x=WX0+rnd()*CW|0,y=WY0+rnd()*CH|0;if(inTown(x,y)||isWater(x,y)||onPath(x,y)||zoneAt(x,y))continue;if(i%7==0){g.fillStyle=['#ffd8a8','#e599f7','#ffe066','#a5d8ff','#ff8787'][i%5];g.fillRect(x,y,1,1);g.fillStyle='#2b8a3e';g.fillRect(x,y+1,1,1)}else{g.fillStyle=i%2?'#3d6b4a':'#244a30';g.fillRect(x,y,1,2);g.fillRect(x+2,y+1,1,2);g.fillRect(x+1,y-1,1,2)}}
// ponte
OPS.push({k:'ponte',x:riverX(480),y:500,f:g=>{const bx=riverX(480);g.fillStyle='#4a2f1d';g.fillRect(bx-17,463,34,34);for(let x=bx-16;x<bx+17;x+=3){g.fillStyle=(x|0)%2?'#8d6440':'#7a5434';g.fillRect(x|0,465,2,30)}g.fillStyle='#5c3b1e';g.fillRect(bx-17,463,34,2);g.fillRect(bx-17,495,34,2);for(const px of [bx-17,bx+15]){g.fillStyle='#3a2416';g.fillRect(px|0,459,3,6);g.fillRect(px|0,493,3,6)}}});
// lago: píer, juncos, vitórias-régias
g.fillStyle='#5c3b1e';g.fillRect(1104,824,46,13);for(let x=1105;x<1150;x+=4){g.fillStyle='#8d6440';g.fillRect(x,825,3,11)}g.fillStyle='#3a2416';g.fillRect(1146,836,3,4);g.fillRect(1146,822,3,3);
for(let i=0;i<70;i++){const a=rnd()*6.28,k=1+rnd()*.12,x=1230+Math.cos(a)*105*k,y=830+Math.sin(a)*58*k;if(onPier(x,y))continue;g.fillStyle=i%3?'#2f6b3a':'#4f9a55';g.fillRect(x|0,y-4|0,1,5);g.fillRect(x+2|0,y-3|0,1,4);if(i%5==0){g.fillStyle='#8a5a2b';g.fillRect(x|0,y-6|0,1,2)}}
for(let i=0;i<10;i++){const a=rnd()*6.28,d=rnd()*.8,x=1230+Math.cos(a)*105*d,y=830+Math.sin(a)*58*d;g.fillStyle='#2b8a3e';g.beginPath();g.ellipse(x,y,4,2.4,0,0,7);g.fill();if(i%3==0){g.fillStyle='#fcc2d7';g.fillRect(x|0,y-1|0,2,1)}}
// runas no chão da torre
g.strokeStyle='#5f3dc455';g.lineWidth=1;g.beginPath();g.ellipse(TWR.x,TWR.y,40,26,0,0,7);g.stroke();g.beginPath();g.ellipse(TWR.x,TWR.y,28,18,0,0,7);g.stroke();
// ruínas (sudoeste)
for(let i=0;i<30;i++){const x=-102+rnd()*160,y=938+rnd()*120;g.fillStyle=i%2?'#5c6466':'#495057';g.fillRect(x|0,y|0,2+rnd()*4|0,2)}
// vila: cerca, fonte, lampiões, flores
const fence=(x,y,w,h)=>{solids.push({x,y,w,h});const hor=w>h;g.fillStyle='#6b4a2b';if(hor){g.fillRect(x,y+1,w,1);g.fillRect(x,y+3,w,1);for(let i=x;i<=x+w;i+=10){g.fillStyle='#4a2f1d';g.fillRect(i,y-2,2,7);g.fillStyle='#8d6440';g.fillRect(i,y-2,2,1)}}else{g.fillRect(x+1,y,1,h);g.fillRect(x+3,y,1,h);for(let i=y;i<=y+h;i+=10){g.fillStyle='#4a2f1d';g.fillRect(x,i,5,3);g.fillStyle='#8d6440';g.fillRect(x,i,5,1)}}};
OPS.push({k:'fonte',p:1,x:FX,y:FY+10,f:g=>{g.fillStyle='#495057';g.beginPath();g.ellipse(FX,FY,17,10,0,0,7);g.fill();g.fillStyle='#868e96';g.beginPath();g.ellipse(FX,FY-1,16,9,0,0,7);g.fill();g.fillStyle='#1971c2';g.beginPath();g.ellipse(FX,FY-1,13,7,0,0,7);g.fill();g.fillStyle='#4dabf7';g.beginPath();g.ellipse(FX-2,FY-2,8,4,0,0,7);g.fill();g.fillStyle='#adb5bd';g.fillRect(FX-2,FY-10,4,9);g.fillStyle='#a5d8ff';g.fillRect(FX-1,FY-13,2,3);}});
solids.push({x:FX-19,y:FY-6,w:38,h:15});
for(const [x,y] of [[600,458],[842,458],[600,504],[842,504],[704,380],[736,380],[704,592],[736,592],[672,452],[768,452],[672,512],[768,512]]){OPS.push({k:'lampiao',p:1,x:x+1,y:y+2,f:g=>{g.fillStyle='#212529';g.fillRect(x,y-14,2,15);g.fillRect(x-1,y,4,2);g.fillStyle='#ffd43b';g.fillRect(x-1,y-17,4,3);g.fillStyle='#fff3bf';g.fillRect(x,y-16,2,1)}});lamps.push({x:x+1,y:y-15,l:1})}
for(let i=0;i<70;i++){const x=TOWN.x+8+rnd()*(TOWN.w-16),y=TOWN.y+8+rnd()*(TOWN.h-16);if(Math.abs(x-720)<18||Math.abs(y-480)<18||Math.hypot(x-FX,y-FY)<54)continue;g.fillStyle=['#ffd8a8','#e599f7','#ffe066','#ff8787'][i%4];g.fillRect(x|0,y|0,1,1);g.fillStyle='#2b8a3e';g.fillRect(x|0,y+1|0,1,1)}
// objetos
function house(roof,wall){const c=mk(44,40),q=c.getContext('2d');q.fillStyle='#868e96';q.fillRect(30,0,5,9);q.fillStyle=wall;q.fillRect(4,18,36,22);q.fillStyle='#0002';for(let y=21;y<40;y+=4)q.fillRect(4,y,36,1);q.fillStyle=dk(wall,.7);q.fillRect(4,18,2,22);q.fillRect(38,18,2,22);
for(let r=0;r<19;r++){const w=Math.round(18+26*r/18),x=(44-w)/2|0;q.fillStyle=r%3==2?dk(roof,.7):roof;q.fillRect(x,r+1,w,1)}q.fillStyle='#ffffff30';q.fillRect(14,1,16,1);
q.fillStyle='#4a2f1d';q.fillRect(18,28,8,12);q.fillStyle='#ffd43b';q.fillRect(24,34,1,1);
for(const wx of [8,29]){q.fillStyle='#5c3b1e';q.fillRect(wx-1,23,9,8);q.fillStyle='#ffd43b';q.fillRect(wx,24,7,6);q.fillStyle='#5c3b1e';q.fillRect(wx+3,24,1,6);q.fillRect(wx,26,7,1)}return c}
function guildImg(){const c=mk(60,50),q=c.getContext('2d');q.fillStyle='#7d838b';q.fillRect(4,22,52,28);q.fillStyle='#5f656d';for(let y=26;y<50;y+=5){q.fillRect(4,y,52,1);for(let x=4+((y/5|0)%2)*5;x<56;x+=10)q.fillRect(x,y-4,1,4)}q.fillStyle='#4b5058';q.fillRect(4,22,2,28);q.fillRect(54,22,2,28);
for(let r=0;r<21;r++){const w=Math.round(24+36*r/20),x=(60-w)/2|0;q.fillStyle=r%3==2?'#1c3f66':'#2b5c8a';q.fillRect(x,r+2,w,1)}q.fillStyle='#ffffff30';q.fillRect(20,2,20,1);
q.fillStyle='#3a2416';q.fillRect(29,0,1,7);q.fillStyle='#ff8a2b';q.fillRect(30,0,6,3);q.fillStyle='#c2410c';q.fillRect(30,2,6,1);
q.fillStyle='#2a1a10';q.fillRect(22,36,16,14);q.fillStyle='#6b4a2b';q.fillRect(23,37,6,13);q.fillRect(31,37,6,13);q.fillStyle='#ffd43b';q.fillRect(28,43,1,1);q.fillRect(31,43,1,1);
q.fillStyle='#5c3b1e';q.fillRect(21,26,18,9);q.fillStyle='#8d6440';q.fillRect(22,27,16,7);q.fillStyle='#c92a2a';q.fillRect(27,27,6,6);q.fillRect(28,33,4,1);q.fillStyle='#ffd43b';q.fillRect(29,28,2,4);q.fillRect(28,29,4,1);
for(const wx of [8,45]){q.fillStyle='#5c3b1e';q.fillRect(wx-1,29,9,9);q.fillStyle='#ffd43b';q.fillRect(wx,30,7,7);q.fillStyle='#5c3b1e';q.fillRect(wx+3,30,1,7);q.fillRect(wx,33,7,1)}return c}
function boardImg(){const c=mk(18,20),q=c.getContext('2d');q.fillStyle='#4a2f1d';q.fillRect(2,8,2,12);q.fillRect(14,8,2,12);q.fillStyle='#8d6440';q.fillRect(0,2,18,12);q.fillStyle='#6b4a2b';q.fillRect(0,2,18,1);q.fillRect(0,13,18,1);
for(const [x,y,col] of [[2,4,'#f3e4c3'],[7,5,'#fff3bf'],[12,4,'#f3e4c3'],[4,9,'#ffe8cc'],[10,9,'#fff3bf']]){q.fillStyle=col;q.fillRect(x,y,4,3);q.fillStyle='#c92a2a';q.fillRect(x+1,y,1,1)}return c}
props.push({img:guildImg(),x:806,y:406});solids.push({x:769,y:386,w:74,h:19});wins.push({x:780,y:394},{x:832,y:394});
props.push({img:boardImg(),x:862,y:412});
{const c=mk(14,18),q=c.getContext('2d');q.fillStyle='#4a2f1d';q.fillRect(1,0,2,18);q.fillRect(1,2,12,1);q.fillStyle='#8d6440';q.fillRect(3,5,10,8);q.fillStyle='#6b4a2b';q.fillRect(3,12,10,1);q.fillStyle='#f1f3f5';q.fillRect(5,7,4,4);q.fillRect(9,8,2,2);q.fillStyle='#ffd43b';q.fillRect(6,8,2,3);q.fillStyle='#fff';q.fillRect(5,6,4,1);props.push({img:c,x:571,y:616});solids.push({x:563,y:613,w:5,h:3})}
{const c=mk(14,18),q=c.getContext('2d');q.fillStyle='#4a2f1d';q.fillRect(1,0,2,18);q.fillRect(1,2,12,1);q.fillStyle='#3a2416';q.fillRect(4,3,1,2);q.fillRect(10,3,1,2);q.fillStyle='#8d6440';q.fillRect(3,5,10,8);q.fillStyle='#6b4a2b';q.fillRect(3,12,10,1);q.fillStyle='#5c3b1e';q.fillRect(8,6,1,6);q.fillStyle='#9775fa';q.fillRect(7,6,3,2);q.fillStyle='#ffd43b';q.fillRect(5,8,1,1);q.fillRect(11,9,1,1);props.push({img:c,x:571,y:406});solids.push({x:563,y:403,w:5,h:3})}solids.push({x:848,y:406,w:28,h:5});
for(const [x,y,r,w] of [[612,402,'#a33b2b','#c9a27a'],[612,612,'#5f7a2b','#bfa58a'],[828,612,'#8a4f2b','#d1b48c']]){props.push({img:house(r,w),x,y});solids.push({x:x-28,y:y-18,w:56,h:17});wins.push({x:x-17,y:y-15},{x:x+17,y:y-15})}
function stall(col){const c=mk(32,26),q=c.getContext('2d');q.fillStyle='#4a2f1d';q.fillRect(2,6,2,20);q.fillRect(28,6,2,20);for(let y=0;y<8;y++)for(let x=0;x<32;x++){q.fillStyle=((x>>2)&1)?col:'#f8f9fa';if(y<7||x%4<2)q.fillRect(x,y,1,1)}q.fillStyle='#8d6440';q.fillRect(1,17,30,9);q.fillStyle='#6b4a2b';q.fillRect(1,17,30,2);
for(let i=0;i<9;i++){q.fillStyle=['#fa5252','#fcc419','#82c91e','#ff922b'][i%4];q.fillRect(4+i*3,14+(i%2),2,2)}return c}
for(const [x,y,c] of [[638,534,'#e03131'],[802,452,'#1c7ed6']]){props.push({img:stall(c),x,y});solids.push({x:x-21,y:y-10,w:42,h:10})}
{const c=mk(18,22),q=c.getContext('2d');q.fillStyle='#4a2f1d';q.fillRect(2,4,2,12);q.fillRect(14,4,2,12);q.fillStyle='#8a1c1c';for(let r=0;r<5;r++)q.fillRect(r,r,18-2*r,1);q.fillStyle='#6c757d';q.fillRect(1,14,16,8);q.fillStyle='#868e96';q.fillRect(1,14,16,2);q.fillStyle='#0b1416';q.fillRect(4,15,10,2);q.fillStyle='#adb5bd';q.fillRect(8,6,1,8);props.push({img:c,x:790,y:566});solids.push({x:776,y:556,w:28,h:10})}
const barrel=(()=>{const c=mk(8,10),q=c.getContext('2d');q.fillStyle='#7a4f2a';q.fillRect(0,1,8,9);q.fillStyle='#9c6b3d';q.fillRect(1,0,6,10);q.fillStyle='#3a2416';q.fillRect(0,2,8,1);q.fillRect(0,7,8,1);return c})();
const crate=(()=>{const c=mk(9,9),q=c.getContext('2d');q.fillStyle='#a0703f';q.fillRect(0,0,9,9);q.strokeStyle='#5c3b1e';q.strokeRect(.5,.5,8,8);q.fillStyle='#5c3b1e';for(let i=0;i<9;i++)q.fillRect(i,i,1,1);return c})();
for(const [x,y,o] of [[654,562,barrel],[668,565,barrel],[874,612,barrel],[580,540,crate],[594,543,crate],[868,440,crate],[674,534,barrel]])props.push({img:o,x,y});
function tree(pal){const c=mk(20,28),q=c.getContext('2d');q.fillStyle='#4a2f1d';q.fillRect(8,17,4,11);q.fillStyle='#3a2416';q.fillRect(8,17,1,11);
for(let y=0;y<20;y++)for(let x=0;x<20;x++){const dx=(x-9.5)/9.5,dy=(y-9.5)/9.5;if(dx*dx+dy*dy*1.15<1-rnd()*.18){const l=-dx-dy;q.fillStyle=rnd()<.1?pal[0]:l>.5?pal[2]:l>-.4?pal[1]:pal[0];q.fillRect(x,y,1,1)}}return c}
function deadTree(){const c=mk(16,24),q=c.getContext('2d');q.fillStyle='#5c4a3d';q.fillRect(7,6,2,18);q.fillRect(3,8,4,1);q.fillRect(3,5,1,3);q.fillRect(9,11,4,1);q.fillRect(12,7,1,4);q.fillRect(6,3,1,3);q.fillRect(9,2,1,4);return c}
function bigMush(cap){const c=mk(18,22),q=c.getContext('2d');q.fillStyle='#e9dcc5';q.fillRect(7,10,5,12);q.fillStyle='#c9b99f';q.fillRect(7,10,1,12);for(let y=0;y<11;y++)for(let x=0;x<18;x++){const dx=(x-8.5)/8.5,dy=(y-10.5)/10.5;if(dx*dx+dy*dy<1){q.fillStyle=y<3?dk(cap,1.25):y>8?dk(cap,.7):cap;q.fillRect(x,y,1,1)}}q.fillStyle='#fff';for(const [x,y] of [[4,5],[10,3],[13,7],[7,8]])q.fillRect(x,y,2,1);return c}
function pillar(h){const c=mk(10,26),q=c.getContext('2d');q.fillStyle='#5c6466';q.fillRect(0,22,10,4);q.fillStyle='#868e96';q.fillRect(2,26-h,6,h-4);q.fillStyle='#adb5bd';q.fillRect(2,26-h,1,h-4);q.fillStyle='#495057';q.fillRect(5,26-h,1,h-4);q.fillStyle='#868e96';q.fillRect(1,26-h-1,8,2);return c}
function towerImg(){const c=mk(38,84),q=c.getContext('2d');q.fillStyle='#3b3448';q.fillRect(6,24,26,60);q.fillStyle='#4b4458';for(let y=26;y<84;y+=5)for(let x=6+(y%10?0:4);x<32;x+=8)q.fillRect(x,y,6,4);q.fillStyle='#2b2438';q.fillRect(6,24,3,60);
for(let r=0;r<24;r++){const w=Math.round(6+30*r/23);q.fillStyle=r%4==3?'#1a1028':'#2b1d4a';q.fillRect((38-w)/2|0,r,w,1)}q.fillStyle='#69db7c';q.fillRect(18,0,2,3);
q.fillStyle='#1a1028';q.fillRect(15,70,8,14);for(const [x,y] of [[11,34],[23,34],[17,50]]){q.fillStyle='#1a1028';q.fillRect(x-1,y-1,6,9);q.fillStyle='#b197fc';q.fillRect(x,y,4,7)}return c}
props.push({img:towerImg(),x:TWR.x+40,y:TWR.y-71,k:'torre'});solids.push({x:TWR.x+10,y:TWR.y-83,w:60,h:12});lamps.push({x:TWR.x+40,y:TWR.y-83,v:1},{x:TWR.x+40,y:TWR.y-133,v:1});
for(const [x,y,h] of [[-62,968,22],[-38,962,14],[10,978,20],[-72,1024,10],[-2,1030,24],[38,1008,12]]){props.push({img:pillar(h),x,y});solids.push({x:x-4,y:y-4,w:8,h:4})}
const TREES=[tree(['#1e3d24','#2f6b3a','#4f9a55']),tree(['#18301f','#244a2e','#3a6b40']),tree(['#1e3d24','#2f6b3a','#4f9a55']),tree(['#5a2a14','#a0522d','#e08a3c'])],DEAD=deadTree(),MUSH=[bigMush('#c2255c'),bigMush('#7048e8'),bigMush('#e8590c')];
// ================= habitats: pântano, cavernas, cemitério, bosque, covil e tocas =================
const hImg=(w,h,f)=>{const c=mk(w,h);f(c.getContext('2d'));return c},hProp=(img,x,y,k,s)=>{props.push({img,x,y,k:'h-'+k});if(s)solids.push({x:x-s[0]/2,y:y-s[1],w:s[0],h:s[1]})};
const ZB={};for(const z of [...ZONES,...NZONES])ZB[z.type]=z;
const zpt=(z,k)=>{for(let i=0;i<40;i++){const a=rnd()*6.28,d=Math.sqrt(rnd())*k,x=z.x+Math.cos(a)*d*z.rx*1.1,y=z.y+Math.sin(a)*d*z.ry*1.1;if(zd(z,x,y)<k&&!isWater(x,y)&&!nearTown(x,y)&&!onPath(x,y)&&x>WX0+6&&y>WY0+14&&x<WW-6&&y<WH-6)return[x,y]}return[z.x,z.y]};
const NESTS=[...ZONES,...NZONES].flatMap(z=>z.nests||[]);
const nestNear=(x,y,r)=>NESTS.some(n=>Math.hypot(n[0]-x,n[1]-y)<r);
const ell=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
// pântano: poças, juncos e poços de lodo onde os slimes brotam
{const z=ZB.slime;
for(let i=0;i<22;i++){const [x,y]=zpt(z,.95);if(nestNear(x,y,22))continue;const w=6+rnd()*11,h=3+rnd()*4;ell(x,y+1,w+1,h+1,'#24331f');ell(x,y,w,h,'#1c4a48');g.fillStyle='#3d8a7a';g.fillRect(x-w/3|0,y-h/2|0,w/2|0,1);if(rnd()<.4)ell(x+w/3,y,2.5,1.4,'#2b8a3e')}
for(let i=0;i<44;i++){const [x,y]=zpt(z,1.05);if(nestNear(x,y,16))continue;for(let j=0;j<4;j++){const X=x+j*2-3+(rnd()*2|0),hh=3+rnd()*4|0;g.fillStyle=j%2?'#4f7a3a':'#33582c';g.fillRect(X|0,y-hh|0,1,hh);if(rnd()<.25){g.fillStyle='#7a4f2a';g.fillRect(X|0,y-hh-2|0,1,2)}}}
for(const n of z.nests){const [x,y]=n;ell(x,y+2,19,9,'#2a2a18');ell(x,y,17,8,'#3b3a22');ell(x,y,14,6.5,'#2f5a2a');ell(x-2,y-1,10,4,'#3f7a3a');g.fillStyle='#69db7c';for(const [a,b] of [[-6,-1],[3,1],[7,-2],[-1,2]])g.fillRect(x+a,y+b,1,1);g.fillStyle='#a9e34b';g.fillRect(x-4,y-2,2,1);g.fillRect(x+5,y,1,1);
 for(let k=0;k<8;k++){const a=k/8*6.28+rnd()*.4;g.fillStyle=k%2?'#4f7a3a':'#33582c';g.fillRect(x+Math.cos(a)*19|0,y+Math.sin(a)*9-4|0,1,4+(k%3))}glows.push({x,y,c:1})}}
// cavernas: um paredão de pedra no alto do mapa, com bocas de caverna onde os morcegos dormem de dia
{const z=ZB.bat,X0=430,X1=1050,cave=z.nests,CY=-218; // CY: o paredão fica no alto do mundo; desenha em coordenadas locais (y a partir de CY)
g.save();g.translate(0,CY);
// paredão: em cima, um platô de mata; na frente, a face de pedra; embaixo, a sombra e o cascalho
const tw=x=>Math.max(0,Math.min(1,(x-X0)/60,(X1-x)/60,(Math.abs(x-720)-18)/14));
const top=x=>8+5*Math.sin(x/53)+4*Math.sin(x/19+2),face=x=>{let h=20+5*Math.sin(x/31);for(const c of cave)h+=12*Math.exp(-(((x-c[0])/24)**2));return h};
const hgt=x=>{const t=tw(x);return t>0?Math.round((top(x)+face(x))*t):0};
for(const c of cave)c[1]=hgt(c[0])+9+CY;
for(let x=X0;x<=X1;x++){const t=tw(x);if(t<=0)continue;const T=Math.round(top(x)*t),B=hgt(x);
 for(let y=WY0-CY;y<T;y++){const r=hash2(x,y);g.fillStyle=r<.18?'#234a2b':r<.3?'#3a6b40':'#2c5634';g.fillRect(x,y,1,1)}
 for(let y=T;y<B;y++){const k=(y-T)/Math.max(1,B-T),cr=((x*5+(y>>2)*3)%17===0)||hash2(x>>1,y>>3)<.06;let c=k<.08?'#8a7f72':k<.18?'#766c60':cr?'#3e3731':k>.86?'#3e3731':(x+(y>>1))%9===0?'#5f564d':'#6b6157';g.fillStyle=c;g.fillRect(x,y,1,1)}
 g.fillStyle='#4f9a55';if(hash2(x,7)<.6)g.fillRect(x,T-1,1,1+(hash2(x,3)<.3?1:0));
 g.fillStyle='#0005';g.fillRect(x,B,1,2);g.fillStyle='#0002';g.fillRect(x,B+2,1,2);
 if(hash2(x,B)<.12){g.fillStyle='#7d736a';g.fillRect(x,B+2+(hash2(x,1)*5|0),2,1)}
 if(x%6==0)solids.push({x,y:WY0,w:6,h:Math.max(0,hgt(x+3)-3+CY-WY0)})}
for(let x=X0+20;x<X1-20;x+=26+(x%13)){const t=tw(x);if(t<.9)continue;const T=Math.round(top(x));if(T>6)props.push({img:TREES[(x>>3)%3],x:x+4,y:T+CY,k:'arvore-'+((x>>3)%3)})}
for(const c of cave){const x=c[0],b=hgt(x),w=12,H=17;
 for(let dy=-H;dy<=0;dy++){const hw=dy<-H+8?Math.sqrt(Math.max(0,1-((dy+H-8)/8)**2))*w:w;for(let dx=-Math.floor(hw);dx<=hw;dx++){const d=Math.max(Math.abs(dx)/w,(-dy)/H);g.fillStyle=d>.85?'#2a2420':d>.6?'#15121a':'#0a090d';g.fillRect(x+dx,b+dy,1,1)}}
 g.fillStyle='#8a7f72';for(let i=-w;i<=w;i+=1){const yy=b-H+8-Math.round(Math.sqrt(Math.max(0,1-(i/w)**2))*8);g.fillRect(x+i,yy-1,1,1)}
 for(const [i,L] of [[-7,4],[-3,2],[2,5],[7,3]]){const yy=b-H+8-Math.round(Math.sqrt(Math.max(0,1-(i/w)**2))*8);g.fillStyle='#4a423b';g.fillRect(x+i,yy,2,Math.min(2,L));g.fillRect(x+i,yy+2,1,Math.max(0,L-2))}
 for(let i=0;i<9;i++){const a=rnd()*3.14,r=w+1+rnd()*6;ell(x+Math.cos(a)*r,b+2+rnd()*4,1.5+rnd()*2,1+rnd(),'#6b6157');}
 for(let i=0;i<16;i++){g.fillStyle='#d8d2c4';g.fillRect(x-10+rnd()*20|0,b+3+rnd()*9|0,1,1)}}
g.restore();
for(let i=0;i<30;i++){const [x,y]=zpt(z,1.1);if(y<hgt(x)+CY+6||nestNear(x,y,18))continue;const s=2+rnd()*5;OPS.push({k:s>4?'rocha-0':'rocha-1',x,y:y+s*.6+2,f:g=>{g.fillStyle='#2b2d33';g.beginPath();g.ellipse(x,y+1,s+1,s*.6+1,0,0,7);g.fill();g.fillStyle='#868e96';g.beginPath();g.ellipse(x,y,s,s*.6,0,0,7);g.fill();g.fillStyle='#adb5bd';g.fillRect(x-s/2|0,y-s*.4|0,2,1)}})}}
// cemitério: túmulos em fileiras tortas, covas abertas, grade quebrada e a cripta de onde saem os fantasmas
{const z=ZB.skel;
for(let r=0;r<7;r++)for(let c=0;c<9;c++){if(rnd()<.38)continue;const x=-185+c*32+r*4+rnd()*6,y=430+r*30+rnd()*6;if(zd(z,x,y)>.92||nestNear(x,y,24)||onPath(x,y)||Math.abs(y-480)<14)continue;OPS.push({k:'tumulo-'+(r+c)%2,x,y:y+9,f:g=>{g.fillStyle='#3d4a44';g.fillRect(x-4,y+7,9,2);g.fillStyle='#6c757d';g.fillRect(x-3,y-2,7,9);g.fillRect(x-2,y-3,5,1);g.fillStyle='#8a929a';g.fillRect(x-3,y-2,1,9);g.fillStyle='#495057';g.fillRect(x,y,1,4);g.fillRect(x-1,y+1,3,1)}})}
for(const n of z.nests)if(n[2]==='cova'){const [x,y]=n;g.fillStyle='#2a1d14';g.fillRect(x-5,y-7,10,14);g.fillStyle='#120c08';g.fillRect(x-4,y-6,8,12);g.fillStyle='#3d2a1c';g.fillRect(x-4,y-6,8,2);ell(x+10,y+2,6,4,'#5c4030');ell(x+9,y+1,4,2.5,'#6e4d38');g.fillStyle='#6c757d';g.fillRect(x-3,y-14,6,6);g.fillStyle='#495057';g.fillRect(x+1,y-14,2,3)}
for(const [x0,y0,len,dir] of [[-215,420,90,0],[-211,420,120,1],[-25,650,110,0],[115,520,60,1]])for(let i=0;i<len;i+=4){if(((i*7)%23)<5)continue;const x=x0+(dir?0:i),y=y0+(dir?i:0);g.fillStyle='#1f2326';g.fillRect(x,y-6,1,7);g.fillStyle='#495057';g.fillRect(x,y-7,1,1);if(!dir){g.fillStyle='#2b3035';g.fillRect(x,y-4,4,1)}else{g.fillStyle='#2b3035';g.fillRect(x-1,y-3,3,1)}}
const C=z.nests[0];hProp(hImg(40,44,q=>{q.fillStyle='#3d4245';q.fillRect(3,16,34,28);q.fillStyle='#5c6466';for(let y=18;y<44;y+=4)for(let x=3+((y>>2)%2)*3;x<37;x+=7)q.fillRect(x,y,6,3);q.fillStyle='#6f787b';q.fillRect(3,16,34,1);q.fillStyle='#2b3033';q.fillRect(35,16,2,28);
 for(let r=0;r<12;r++){const w=6+r*3;q.fillStyle=r%3==2?'#4b5256':'#6c757d';q.fillRect(20-w/2|0,4+r,w,1)}q.fillStyle='#868e96';q.fillRect(19,0,2,6);q.fillRect(17,2,6,2);
 q.fillStyle='#0b0a10';q.fillRect(14,26,12,18);q.fillStyle='#1a1726';q.fillRect(14,26,12,2);q.fillStyle='#4a2f1d';q.fillRect(22,27,5,17);q.fillStyle='#6b4a2b';q.fillRect(23,28,3,15);
 q.fillStyle='#2f6b3a';for(const [x,y] of [[4,38],[5,40],[33,22],[34,24],[10,17],[30,30]])q.fillRect(x,y,2,1);q.fillStyle='#69db7c';q.fillRect(18,33,1,1);q.fillRect(21,33,1,1)}),C[0],C[1],'cripta',[34,10]);C[1]+=8}
// bosque: anéis de cogumelos que brilham, cogumelos gigantes e luzinhas
{const z=ZB.mush;
for(const n of z.nests){const [x,y]=n;ell(x,y,17,10,'#2a2440');ell(x,y,13,7.5,'#3a3358');for(let k=0;k<14;k++){const a=k/14*6.28,X=x+Math.cos(a)*15|0,Y=y+Math.sin(a)*8.5|0;g.fillStyle='#e9dcc5';g.fillRect(X,Y,1,2);g.fillStyle=k%3?'#c2255c':'#7048e8';g.fillRect(X-1,Y-1,3,1);g.fillStyle='#fff';g.fillRect(X,Y-1,1,1)}glows.push({x,y,c:1},{x:x-10,y:y-3,c:1},{x:x+10,y:y+3,c:1})}
for(let i=0;i<40;i++){const [x,y]=zpt(z,1);g.fillStyle=i%2?'#63e6be':'#da77f2';g.fillRect(x|0,y|0,1,1);if(i%4==0)glows.push({x,y,c:1})}
for(let i=0;i<12;i++){const [x,y]=zpt(z,.95);if(nestNear(x,y,26)||props.some(p=>Math.hypot(p.x-x,p.y-y)<22))continue;props.push({img:MUSH[i%3],x,y});glows.push({x,y:y-12})}}
// covil do ogro: monte de pedra com a boca da caverna, ossos espalhados e uma fogueira apagada
{const z=ZB.ogre,N=z.nests[0];
for(let i=0;i<26;i++){const [x,y]=zpt(z,.95);ell(x,y,5+rnd()*8,3+rnd()*3,'#2a1a12');if(rnd()<.5){g.fillStyle='#e9ecef';g.fillRect(x|0,y|0,5,1);g.fillRect(x|0,y-1|0,1,3);g.fillRect(x+4|0,y-1|0,1,3)}}
hProp(hImg(84,48,q=>{const P=(x,y,c)=>{q.fillStyle=c;q.fillRect(x,y,1,1)},B=[[42,30,40,17],[24,26,20,15],[60,25,21,16],[40,16,22,13]];
 for(let y=0;y<48;y++)for(let x=0;x<84;x++){let m=0,nx=0,ny=0;for(const [cx0,cy0,a,b] of B){const dx=(x-cx0)/a,dy=(y-cy0)/b,d=dx*dx+dy*dy;if(d<1&&1-d>m){m=1-d;nx=dx;ny=dy}}if(!m)continue;
  const l=-nx*.6-ny*.9+(hash2(x>>1,y>>1)-.5)*.5,cr=hash2(x,y>>2)<.05;P(x,y,m<.08?'#2a211c':cr?'#3b302a':l>.55?'#9a8a7a':l>.15?'#7d6d5f':l>-.3?'#63554a':'#4a3e36')}
 for(let y=26;y<48;y++)for(let x=26;x<60;x++){const dx=(x-43)/16,dy=(y-46)/19;if(dx*dx+dy*dy<1){const d=Math.sqrt(dx*dx+dy*dy);P(x,y,d>.85?'#2a211c':d>.6?'#140e0b':'#070504')}}
 for(const [x,L] of [[32,3],[37,5],[44,2],[49,4],[54,3]]){const top=46-Math.round(19*Math.sqrt(Math.max(0,1-((x-43)/16)**2)));q.fillStyle='#e9ecef';q.fillRect(x,top+1,1,L);q.fillStyle='#ced4da';q.fillRect(x+1,top+1,1,Math.max(1,L-2))}
 q.fillStyle='#e9ecef';q.fillRect(36,44,6,1);q.fillRect(35,43,1,3);q.fillRect(42,43,1,3);q.fillRect(48,45,3,2);q.fillStyle='#1a120c';q.fillRect(49,45,1,1);
 q.fillStyle='#3a2416';q.fillRect(70,22,1,20);q.fillRect(67,24,7,1);q.fillStyle='#e9ecef';q.fillRect(68,16,5,5);q.fillRect(69,21,3,2);q.fillStyle='#1a120c';q.fillRect(69,18,1,1);q.fillRect(71,18,1,1);q.fillStyle='#c92a2a';q.fillRect(67,25,1,3);q.fillRect(73,25,1,2);
 q.fillStyle='#2f6b3a';for(const [x,y] of [[22,13],[23,12],[45,4],[46,5],[62,11],[14,24]])q.fillRect(x,y,2,1)}),N[0],N[1]-8,'covil',[72,14]);
const fx=N[0]-46,fy=N[1]+6;for(let k=0;k<7;k++){const a=k/7*6.28;ell(fx+Math.cos(a)*6,fy+Math.sin(a)*3.5,2,1.3,'#6c757d')}ell(fx,fy,4,2,'#1a120c');g.fillStyle='#ff6b1a';g.fillRect(fx-1,fy-1,2,1);g.fillStyle='#ffd43b';g.fillRect(fx,fy-1,1,1);glows.push({x:fx,y:fy});
for(let i=0;i<14;i++){const [x,y]=zpt(z,1);const s=2+rnd()*4;OPS.push({k:s>4?'rocha-0':'rocha-1',x,y:y+s*.6+2,f:g=>{g.fillStyle='#2b2d33';g.beginPath();g.ellipse(x,y+1,s+1,s*.6+1,0,0,7);g.fill();g.fillStyle='#868e96';g.beginPath();g.ellipse(x,y,s,s*.6,0,0,7);g.fill();g.fillStyle='#adb5bd';g.fillRect(x-s/2|0,y-s*.4|0,2,1)}})}}
// mata dos lobos: tocas debaixo de pedras, com ossos e terra arranhada
for(const n of ZB.wolf.nests){const [x,y]=n;ell(x,y+2,14,6,'#3b2a1c');ell(x,y,9,5,'#120c08');ell(x,y-6,12,6,'#5c6466');ell(x-2,y-8,8,3,'#7d858a');g.fillStyle='#3a2416';g.fillRect(x-9,y-3,6,1);g.fillRect(x+5,y-2,5,1);
 for(let k=0;k<6;k++){g.fillStyle='#e9ecef';const X=x-14+rnd()*28|0,Y=y+4+rnd()*6|0;g.fillRect(X,Y,4,1);g.fillRect(X,Y-1,1,1)}g.fillStyle='#2a1d14';for(let k=0;k<5;k++)g.fillRect(x-6+k*3,y+6,1,3)}
// mata de Massayo: bosques densos e clareiras; cada habitat tem a sua vegetação
const mata=(x,y)=>.5+.35*Math.sin(x*.012+1.7)*Math.cos(y*.015-.4)+.2*Math.sin((x-y)*.021);
for(let i=0;i<7600&&props.length<960;i++){const x=WX0+10+rnd()*(CW-20),y=WY0+24+rnd()*(CH-24);
if(nearTown(x,y))continue;if(Math.abs(x-720)<30||Math.abs(y-480)<26||onTrail(x,y,22))continue;
if(Math.abs(x-riverX(y))<30||lakeD(x,y)<1.6||Math.hypot(x+22,y-998)<50||nestNear(x,y,30))continue;
const z=zoneAt(x,y)||(zd(ZB.wolf,x,y)<1?ZB.wolf:null),t=z&&z.type;let im,mn=26;
if(!z){if(rnd()>mata(x,y)*.85)continue;im=TREES[i%4]}
else if(t==='slime'){if(rnd()>.16)continue;im=DEAD}else if(t==='skel'){if(rnd()>.11)continue;im=DEAD}else if(t==='ogre'){if(rnd()>.12)continue;im=DEAD}
else if(t==='mush'){if(rnd()>.2)continue;im=TREES[1]}else if(t==='wolf'){if(rnd()>.6)continue;im=TREES[i%2];mn=24}else continue;
if(props.some(p=>Math.hypot(p.x-x,p.y-y)<mn))continue;props.push({img:im,x,y})}
// ================= vila de Massayo: paliçada, portões, solar do senhor, quartel, casas, roçado e currais =================
const VX0=TOWN.x,VY0=TOWN.y,VX1=TOWN.x+TOWN.w,VY1=TOWN.y+TOWN.h;
const vImg=(w,h,f)=>{const c=mk(w,h);f(c.getContext('2d'));return c};
function pali(x,y,w,h){solids.push({x,y,w,h});if(w>h){for(let i=x;i<x+w;i+=3){const u=(i*7>>2)&1;g.fillStyle='#2e1c10';g.fillRect(i,y-9+u,3,13-u);g.fillStyle=(i/3|0)%2?'#8d6440':'#7a5434';g.fillRect(i,y-8+u,2,11-u);g.fillStyle='#b08a5e';g.fillRect(i,y-8+u,1,1)}g.fillStyle='#4a2f1d';g.fillRect(x,y-4,w,1);g.fillRect(x,y,w,1);g.fillStyle='#0003';g.fillRect(x,y+4,w,2)}
else{for(let j=y;j<y+h;j+=3){g.fillStyle='#2e1c10';g.fillRect(x-1,j,6,3);g.fillStyle=(j/3|0)%2?'#8d6440':'#7a5434';g.fillRect(x,j,4,2);g.fillStyle='#b08a5e';g.fillRect(x+1,j,1,1)}g.fillStyle='#0003';g.fillRect(x+5,y,2,h)}}
pali(VX0,VY0-2,700-VX0,4);pali(740,VY0-2,VX1-740,4);pali(VX0,VY1-2,700-VX0,4);pali(740,VY1-2,VX1-740,4);
pali(VX0-2,VY0,4,460-VY0);pali(VX0-2,500,4,VY1-500+2);pali(VX1-2,VY0,4,460-VY0);pali(VX1-2,500,4,VY1-500+2);
const TORRE=vImg(20,46,q=>{q.fillStyle='#3a2416';q.fillRect(3,18,2,28);q.fillRect(15,18,2,28);q.fillStyle='#5c3b1e';for(let i=0;i<10;i++){q.fillRect(5+i,24+i*2,1,2);q.fillRect(14-i,24+i*2,1,2)}
 q.fillStyle='#4a2f1d';q.fillRect(2,8,2,8);q.fillRect(16,8,2,8);q.fillStyle='#8d6440';q.fillRect(2,10,16,1);
 q.fillStyle='#6b4a2b';q.fillRect(0,15,20,4);q.fillStyle='#a47a52';q.fillRect(0,15,20,1);q.fillStyle='#3a2416';q.fillRect(0,18,20,1);
 for(let r=0;r<8;r++){const w=6+r*2;q.fillStyle=r%3==2?'#5e2419':'#8a2f22';q.fillRect((20-w)/2,r+1,w,1)}q.fillStyle='#3a2416';q.fillRect(9,0,2,2);
 q.fillStyle='#ff8a2b';q.fillRect(9,11,2,3);q.fillStyle='#ffd43b';q.fillRect(9,12,2,1);
 q.fillStyle='#1c4f8a';q.fillRect(7,19,6,10);q.fillRect(8,29,4,1);q.fillRect(9,30,2,1);q.fillStyle='#ffd43b';q.fillRect(9,21,2,5);q.fillRect(8,22,4,2);q.fillStyle='#ffffff30';q.fillRect(7,19,1,10)});
const SOLAR=vImg(104,82,q=>{const st='#b7a58a',sd='#93836b';
 q.fillStyle=st;q.fillRect(6,36,92,46);q.fillStyle=sd;for(let y=40;y<82;y+=5){q.fillRect(6,y,92,1);for(let x=6+((y/5|0)%2)*6;x<98;x+=12)q.fillRect(x,y-4,1,4)}q.fillRect(6,36,2,46);q.fillRect(96,36,2,46);
 for(let r=0;r<16;r++){const w=Math.round(80+24*r/15);q.fillStyle=r%3==2?'#5e2419':'#7a2e1d';q.fillRect((104-w)/2|0,21+r,w,1)}q.fillStyle='#ffffff25';q.fillRect(14,21,76,1);
 q.fillStyle='#cdbb9c';q.fillRect(36,18,32,64);q.fillStyle='#a8977b';for(let y=22;y<82;y+=5){q.fillRect(36,y,32,1);for(let x=36+((y/5|0)%2)*8;x<68;x+=16)q.fillRect(x,y-4,1,4)}q.fillRect(36,18,2,64);q.fillRect(66,18,2,64);
 for(let r=0;r<18;r++){const w=4+r*2;q.fillStyle=r%3==2?'#123456':'#1c4f8a';q.fillRect((104-w)/2|0,r+1,w,1)}q.fillStyle='#3a2416';q.fillRect(51,0,1,4);
 for(const [x,y] of [[13,46],[27,46],[71,46],[85,46],[13,62],[27,62],[71,62],[85,62]]){q.fillStyle='#4a2f1d';q.fillRect(x-1,y-1,8,10);q.fillStyle='#ffd43b';q.fillRect(x,y,6,8);q.fillStyle='#4a2f1d';q.fillRect(x+3,y,1,8);q.fillRect(x,y+3,6,1)}
 q.fillStyle='#4a2f1d';q.fillRect(47,24,10,12);q.fillStyle='#ffd43b';q.fillRect(48,26,8,10);q.fillRect(49,25,6,1);q.fillStyle='#4a2f1d';q.fillRect(51,25,2,11);
 q.fillStyle='#2a1a10';q.fillRect(44,62,16,20);q.fillRect(45,61,14,1);q.fillRect(47,60,10,1);q.fillStyle='#6b4a2b';q.fillRect(45,63,6,19);q.fillRect(53,63,6,19);q.fillStyle='#ffd43b';q.fillRect(50,72,1,1);q.fillRect(53,72,1,1);
 for(const x of [38,62]){q.fillStyle='#1c4f8a';q.fillRect(x,40,4,16);q.fillRect(x+1,56,2,2);q.fillStyle='#ffd43b';q.fillRect(x+1,44,2,4);q.fillStyle='#ffffff30';q.fillRect(x,40,1,16)}
 q.fillStyle='#ffd43b';q.fillRect(52,1,6,4);q.fillStyle='#e8590c';q.fillRect(52,3,6,1)});
const QUARTEL=vImg(66,50,q=>{q.fillStyle='#8d6440';q.fillRect(4,22,58,28);q.fillStyle='#6b4a2b';for(let y=25;y<50;y+=4)q.fillRect(4,y,58,1);q.fillStyle='#5c3b1e';q.fillRect(4,22,2,28);q.fillRect(60,22,2,28);
 for(let r=0;r<19;r++){const w=Math.round(38+28*r/18);q.fillStyle=r%3==2?'#3a2416':'#5c3b1e';q.fillRect((66-w)/2|0,r+4,w,1)}q.fillStyle='#ffffff20';q.fillRect(16,4,34,1);
 q.fillStyle='#2a1a10';q.fillRect(27,34,12,16);q.fillStyle='#4a2f1d';q.fillRect(28,35,10,15);q.fillStyle='#ffd43b';q.fillRect(36,42,1,1);
 q.fillStyle='#1c4f8a';q.fillRect(29,24,8,8);q.fillRect(30,32,6,1);q.fillRect(31,33,4,1);q.fillStyle='#ffd43b';q.fillRect(32,25,2,7);q.fillRect(30,27,6,2);
 for(const x of [10,50]){q.fillStyle='#3a2416';q.fillRect(x-1,29,8,8);q.fillStyle='#ffd43b';q.fillRect(x,30,6,6);q.fillStyle='#3a2416';for(let i=0;i<6;i+=2)q.fillRect(x+i,30,1,6)}
 q.fillStyle='#868e96';q.fillRect(20,0,1,8);q.fillStyle='#c92a2a';q.fillRect(21,0,7,4);q.fillStyle='#ffd43b';q.fillRect(23,1,2,2)});
const FORJA=vImg(36,34,q=>{q.fillStyle='#495057';q.fillRect(15,0,7,12);q.fillStyle='#343a40';q.fillRect(15,0,7,1);q.fillStyle='#6c757d';q.fillRect(2,9,22,25);q.fillStyle='#495057';for(let y=12;y<34;y+=4){q.fillRect(2,y,22,1);for(let x=2+((y/4|0)%2)*4;x<24;x+=8)q.fillRect(x,y-3,1,3)}
 q.fillStyle='#1b1b1b';q.fillRect(7,21,12,13);q.fillRect(8,20,10,1);q.fillStyle='#e8590c';q.fillRect(8,24,10,10);q.fillStyle='#ffd43b';q.fillRect(10,28,6,6);q.fillStyle='#fff3bf';q.fillRect(12,31,2,3);
 q.fillStyle='#5c3b1e';q.fillRect(26,29,7,5);q.fillStyle='#343a40';q.fillRect(25,24,10,3);q.fillRect(27,27,6,2);q.fillRect(23,24,2,2);q.fillStyle='#868e96';q.fillRect(25,24,10,1)});
const BONECO=vImg(12,24,q=>{q.fillStyle='#5c3b1e';q.fillRect(5,8,2,16);q.fillStyle='#8d6440';q.fillRect(0,11,12,2);q.fillStyle='#d9b15a';q.fillRect(3,9,6,9);q.fillStyle='#b08a3c';q.fillRect(3,12,6,1);q.fillRect(3,15,6,1);q.fillStyle='#e6d3a8';q.fillRect(3,2,6,6);q.fillStyle='#3a2416';q.fillRect(4,4,1,1);q.fillRect(7,4,1,1);q.fillRect(4,6,4,1);q.fillStyle='#c92a2a';q.fillRect(5,10,2,2)});
const ARMAS=vImg(18,18,q=>{q.fillStyle='#6b4a2b';q.fillRect(0,14,18,2);q.fillRect(1,4,1,12);q.fillRect(16,4,1,12);q.fillRect(1,7,16,1);for(const x of [4,8,12]){q.fillStyle='#8d6440';q.fillRect(x,3,1,13);q.fillStyle='#ced4da';q.fillRect(x-1,1,3,2);q.fillRect(x,0,1,1)}});
const GALINHEIRO=vImg(24,22,q=>{q.fillStyle='#8d6440';q.fillRect(2,9,20,13);q.fillStyle='#6b4a2b';for(let x=4;x<22;x+=3)q.fillRect(x,9,1,13);q.fillStyle='#2a1a10';q.fillRect(9,14,6,8);
 for(let r=0;r<9;r++){const w=12+r*1.6|0;q.fillStyle=r%2?'#c99a3a':'#e0b44e';q.fillRect((24-w)/2|0,r+1,w,1)}q.fillStyle='#8d6440';q.fillRect(11,20,2,2)});
const ESPANTALHO=vImg(16,28,q=>{q.fillStyle='#5c3b1e';q.fillRect(7,10,2,18);q.fillRect(1,12,14,1);q.fillStyle='#c92a2a';q.fillRect(4,10,8,8);q.fillStyle='#a51d1d';q.fillRect(4,13,8,1);q.fillStyle='#e6d3a8';q.fillRect(5,4,6,6);q.fillStyle='#3a2416';q.fillRect(6,6,1,1);q.fillRect(9,6,1,1);q.fillStyle='#e0b44e';q.fillRect(2,3,12,2);q.fillRect(5,0,6,3);q.fillRect(1,12,2,2);q.fillRect(13,12,2,2);q.fillRect(6,18,1,2);q.fillRect(9,18,1,2)});
const FENO=vImg(12,9,q=>{q.fillStyle='#b8963f';q.fillRect(0,1,12,8);q.fillStyle='#e0c068';q.fillRect(1,0,10,8);q.fillStyle='#b8963f';q.fillRect(1,3,10,1);q.fillRect(1,6,10,1);q.fillStyle='#fff3bf';q.fillRect(2,1,3,1)});
const vProp=(img,x,y,k,s)=>{props.push({img,x,y,k:'v-'+k});if(s)solids.push({x:x-s[0]/2,y:y-s[1],w:s[0],h:s[1]})};
// torres de vigia nos portões (com tocha no alto) e estandartes azuis de Massayo
for(const [x,y] of [[690,VY0+2],[750,VY0+2],[690,VY1+2],[750,VY1+2],[VX0,462],[VX0,508],[VX1,462],[VX1,508]]){vProp(TORRE,x,y,'torre',[16,5]);lamps.push({x,y:y-34,v:1})}
// casas dos moradores (norte e sul) e o solar do senhor de Massayo
// biblioteca de Massayo: prédio de pedra com colunas, frontão e o livro aberto na placa (onde era a 4ª casa do norte)
function libHouse(x,y){const im=vImg(64,60,q=>{const P=(a,b,w,h,c)=>{q.fillStyle=c;q.fillRect(a,b,w,h)};
 P(4,24,56,36,'#bfb29a');for(let yy=28;yy<60;yy+=5){P(4,yy,56,1,'#9f937c');for(let xx=4+((yy/5|0)%2)*6;xx<60;xx+=12)P(xx,yy-4,1,4,'#9f937c')}
 for(let r=0;r<16;r++){const w=8+r*3.4|0;P((64-w)/2|0,r+6,w,1,r%4===3?'#7a2e1d':'#9c3b26')}P(2,22,60,3,'#d9cdb3');P(2,24,60,1,'#8a7f6a');
 P(22,8,20,12,'#d9cdb3');P(24,10,16,8,'#f3e4c3');P(31,10,2,8,'#8a7f6a');for(const yy of [12,14,16]){P(25,yy,5,1,'#6b4a2b');P(34,yy,5,1,'#6b4a2b')}
 for(const xx of [8,18,42,52]){P(xx,26,4,32,'#e9dfc8');P(xx,26,1,32,'#fff8e6');P(xx+3,26,1,32,'#b7aa90');P(xx-1,26,6,2,'#d9cdb3');P(xx-1,56,6,2,'#d9cdb3')}
 P(25,34,14,26,'#3a2416');P(26,35,12,25,'#6b4a2b');P(31,35,2,25,'#3a2416');P(29,47,1,2,'#ffd43b');P(34,47,1,2,'#ffd43b');P(25,33,14,2,'#d9cdb3');
 for(const xx of [12,46]){P(xx-1,32,8,10,'#3a2416');P(xx,33,6,8,'#ffe8a8');P(xx+3,33,1,8,'#3a2416');P(xx,36,6,1,'#3a2416')}
 P(0,58,64,2,'#8a7f6a')});
 props.push({img:im,x,y:y+2,k:'v-biblioteca'});solids.push({x:x-30,y:y-18,w:60,h:19});wins.push({x:x-17,y:y-22},{x:x+17,y:y-22});lamps.push({x:x-24,y:y-30,v:1},{x:x+24,y:y-30,v:1})}
const VHOUSE=[[590,322],[655,322],[785,322],[850,322],[600,692],[660,692],[790,692],[850,692]];
VHOUSE.forEach(([x,y],i)=>{if(i===3){libHouse(x,y);return}const pal=[['#6b4a8a','#c9b08a'],['#2b6a8a','#d1b48c'],['#8a2f22','#bfa58a'],['#5f7a2b','#c9a27a']][i%4];props.push({img:house(pal[0],pal[1]),x,y,k:'casa-'+(i%3)});solids.push({x:x-28,y:y-18,w:56,h:17});wins.push({x:x-17,y:y-15},{x:x+17,y:y-15})});
vProp(SOLAR,488,392,'solar',[86,24]);wins.push({x:458,y:340},{x:518,y:340},{x:488,y:320});
g.fillStyle='#9a8f7c';g.fillRect(482,394,13,72);g.fillStyle='#7d7466';for(let y=396;y<466;y+=4)g.fillRect(482+((y/4|0)%2)*4,y,5,1);
for(const [x,y,w] of [[440,404,38],[499,404,38],[440,452,38],[499,452,38]]){g.fillStyle='#1f4a2b';g.fillRect(x,y,w,6);g.fillStyle='#2f6b3a';g.fillRect(x,y,w,4);g.fillStyle='#4f9a55';for(let i=x;i<x+w;i+=3)g.fillRect(i,y,1,1)}
for(let x=444;x<536;x+=5){if(x>476&&x<500)continue;for(let y=418;y<446;y+=7){g.fillStyle=['#ff8787','#ffd43b','#e599f7','#fff'][(x+y)%4];g.fillRect(x,y,1,1);g.fillStyle='#2b8a3e';g.fillRect(x,y+1,1,1)}}
props.push({img:TREES[2],x:452,y:442,k:'arvore-2'},{img:TREES[0],x:524,y:442,k:'arvore-0'});solids.push({x:449,y:438,w:6,h:3},{x:521,y:438,w:6,h:3});
// quartel da milícia, bonecos de treino e a forja do Mestre Tião
vProp(QUARTEL,915,350,'quartel',[58,19]);wins.push({x:898,y:333},{x:938,y:333});
vProp(BONECO,897,414,'boneco',[4,2]);vProp(BONECO,929,414,'boneco',[4,2]);vProp(ARMAS,940,446,'armas',[16,3]);
vProp(FORJA,556,446,'forja',[28,12]);glows.push({x:551,y:430});
// roçado (milho e macaxeira) com espantalho
for(let y=588;y<700;y+=9){g.fillStyle='#4f3520';g.fillRect(432,y,120,6);g.fillStyle='#6f4c2c';g.fillRect(432,y+1,120,3);for(let x=436;x<550;x+=6){const k=(x*13+y*7)%5;if(y<640){g.fillStyle='#2b8a3e';g.fillRect(x,y-5,1,7);g.fillStyle='#51cf66';g.fillRect(x-1,y-3,1,1);g.fillRect(x+1,y-1,1,1);if(k<2){g.fillStyle='#ffd43b';g.fillRect(x+1,y-4,1,2)}}else{g.fillStyle=k<2?'#40c057':'#2f9e44';g.fillRect(x-1,y,3,2);g.fillRect(x,y-1,1,1)}}}
vProp(ESPANTALHO,496,646,'espantalho',[4,2]);
// currais: galinhas e cabras a oeste; vacas e porcos a leste
const PENS={galinha:{x:432,y:512,w:60,h:50},cabra:{x:500,y:512,w:52,h:50},vaca:{x:884,y:512,w:60,h:80},porco:{x:884,y:606,w:60,h:84}};
for(const k in PENS){const q=PENS[k];fence(q.x,q.y,q.w,4);fence(q.x,q.y+q.h,q.w+2,4);fence(q.x-2,q.y,4,q.h);fence(q.x+q.w-2,q.y,4,q.h)}
vProp(GALINHEIRO,450,534,'galinheiro',[20,8]);for(let i=0;i<14;i++){g.fillStyle='#fab005';g.fillRect(440+(i*37)%46,540+(i*23)%18,1,1)}
g.fillStyle='#5c4030';g.beginPath();g.ellipse(918,660,16,7,0,0,7);g.fill();g.fillStyle='#6e4d38';g.beginPath();g.ellipse(916,659,10,4,0,0,7);g.fill();
for(const [x,y] of [[890,524],[890,620]]){g.fillStyle='#4a2f1d';g.fillRect(x,y,18,5);g.fillStyle='#4dabf7';g.fillRect(x+1,y+1,16,2)}
vProp(FENO,932,532,'feno',[10,3]);vProp(FENO,540,530,'feno',[10,3]);
// canteiro de ervas da Dona Firmina
for(let y=646;y<668;y+=5){g.fillStyle='#4f3520';g.fillRect(746,y,30,3);for(let x=748;x<776;x+=4){g.fillStyle=['#69db7c','#e03131','#a9e34b','#74c0fc'][((x+y)>>2)%4];g.fillRect(x,y-1,1,2);g.fillStyle='#2b8a3e';g.fillRect(x+1,y,1,1)}}
for(const [x,y,k] of [[806,406,'guilda'],[862,412,'quadro'],[571,616,'placa-0'],[571,406,'placa-1'],[612,402,'casa-0'],[612,612,'casa-1'],[828,612,'casa-2'],[638,534,'barraca-0'],[802,452,'barraca-1'],[790,566,'poco']]){const o=props.find(o=>o.x===x&&o.y===y);if(o)o.k=k}
for(const o of props){if(o.k)continue;const i=TREES.indexOf(o.img),m=MUSH.indexOf(o.img);o.k=i>=0?'arvore-'+i:m>=0?'cogumelo-'+m:o.img===DEAD?'arvore-seca':o.img===barrel?'barril':o.img===crate?'caixote':'pilar'}
const OBJ={}; // imagens geradas dos objetos, por nome
const SOFT=c=>c===0||c>=5; // terrenos naturais se misturam nas bordas
function bakeBg(T){const b=bg.getContext('2d');
if(T){const im=gnd.getContext('2d').createImageData(CW,CH),D=im.data;for(let y=0,k=0;y<CH;y++)for(let x=0;x<CW;x++,k++){let c=CL[k];if(SOFT(c)){const r=((x>>1)*73856093^(y>>1)*19349663)>>>0,X=x+(r%9)-4,Y=y+((r>>>8)%9)-4,c2=X>=0&&Y>=0&&X<CW&&Y<CH?CL[Y*CW+X]:c;if(SOFT(c2))c=c2}const q=T[c]||T[0],j=((y%q.h)*q.w+x%q.w)*4,i=k*4,up=y?CL[k-CW]:c,lf=x?CL[k-1]:c;let v=VS[k];
 if((up!==c||lf!==c)&&!SOFT(c))v-=c===3?34:c===2?22:10;D[i]=q.d[j]+v;D[i+1]=q.d[j+1]+v;D[i+2]=q.d[j+2]+v;D[i+3]=255}gnd.getContext('2d').putImageData(im,0,0)}
else if(T===null)chaoSimples();
b.setTransform(1,0,0,1,0,0);b.drawImage(gnd,0,0);b.drawImage(deco,0,0);b.setTransform(1,0,0,1,OX,OY);
for(const o of OPS){const im=OBJ[o.k];if(im&&o.p){if(!o.on){o.on=1;props.push({img:im,x:o.x,y:o.y,k:o.k})}}else if(im)b.drawImage(im,Math.round(o.x-im.width/2),Math.round(o.y-im.height));else o.f(b)}}
bakeBg();
// brilhos da água
const GLINT=[];for(let i=0;i<13000&&GLINT.length<500;i++){const x=WX0+R()*CW|0,y=WY0+R()*CH|0;if(isWater(x,y)&&isWater(x+4,y))GLINT.push({x,y,t:R()*6.28,s:1+R()*1.5})}
function drawGlints(){for(const q of GLINT){if(!vis(q.x,q.y,6))continue;const a=Math.sin(time*q.s+q.t);if(a<.2)continue;cx.fillStyle=`rgba(190,235,255,${(a-.2)*.7})`;const w=a>.7?4:2;cx.fillRect(q.x+(4-w)/2|0,q.y,w,1)}}

// ================= som =================
let ac=null,muted=false;
// opções de conforto (Menu > Jogo): volume dos efeitos, tremor da tela e quantidade de partículas
const OPC=Object.assign({vol:1,tre:1,fx:1},(()=>{try{return JSON.parse(localStorage.getItem('maguinho-opc'))||{}}catch(e){return{}}})());
function opcSave(){try{localStorage.setItem('maguinho-opc',JSON.stringify(OPC))}catch(e){}}
function tone(f1,f2,d,type,v){if(!ac||muted||!OPC.vol)return;const t=ac.currentTime,o=ac.createOscillator(),q=ac.createGain();o.type=type||'square';o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);q.gain.setValueAtTime(Math.max(.0009,(v||.05)*OPC.vol),t);q.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(q).connect(ac.destination);o.start(t);o.stop(t+d)}
function noise(d,v,f){if(!ac||muted||!OPC.vol)return;const t=ac.currentTime,b=ac.createBuffer(1,ac.sampleRate*d,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length);const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),q=ac.createGain();fl.type='lowpass';fl.frequency.value=f||1200;q.gain.value=(v||.15)*OPC.vol;s.buffer=b;s.connect(fl).connect(q).connect(ac.destination);s.start(t)}
function audio(){try{if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}}
function setMute(m){muted=m;const t='Som: '+(m?'desligado':'ligado');$('tSound').textContent=t;const b=$('gSound');if(b)b.textContent=t;try{localStorage.setItem('maguinho-mute',m?'1':'')}catch(e){}}
try{muted=!!localStorage.getItem('maguinho-mute')}catch(e){}

// ================= progressão =================
const MAXL=30,need=l=>Math.round(12*l**1.6);// E5: era 10·l^1,5 (um nível a cada 0,6–1,4 min de caça no habitat certo); agora ~1,5× mais
// ===== constelação de habilidades: o Orbe arcano no centro e 3 habilidades para cada elemento =====
const EL={a:{n:'Arcano',c:'#d0bfff',ang:-2.36},f:{n:'Fogo',c:'#ff8a2b',ang:-.79},g:{n:'Gelo',c:'#74c0fc',ang:2.36},r:{n:'Raio',c:'#ffe066',ang:.79},n:{n:'Necromancia',c:'#69db7c',ang:1.5708}};
const ELS=()=>S&&S.nec?'afgrn':'afgr';
const TIERC=['#e0a96d','#dee2e6','#ffd43b','#f08cff'],TIERN=['Bronze','Prata','Ouro','Astral'],TIERL=[1,6,12,20],MAXSK=12;
const tierOf=L=>L<1?-1:Math.min(3,Math.floor((L-1)/3));
const SKL=[
{id:'base',el:'a',n:'Orbe arcano',sh:'Ataque',ic:'orb',root:1,lv:1,dmg:[8,1.1],cost:()=>.6, /* Fase 1: o básico quase não gasta mana; a mana fica para as habilidades (antes 2+0,15×nível) */
 d:'Seu ataque básico. Segure o clique (ou o botão Ataque) para atirar orbes. Quase não gasta mana: ela fica para as habilidades.',up:'+2% de dano e ataque 3% mais rápido',pas:[4,'de mana máxima'],
 tiers:['+1 orbe por ataque','Os orbes atravessam um monstro','+1 orbe, e os orbes perseguem o alvo']},
{id:'pulo',el:'a',n:'Pulo arcano',sh:'Pulo',ic:'wing',req:['base',2],lv:2,aim:'dir',cost:()=>0,cd:L=>2.8-L*.08,
 d:'Um teleporte curto na direção em que você anda.',up:'Pula mais longe e recarrega mais rápido',pas:[1,'de velocidade'],
 tiers:['Fica intocável por mais tempo depois do pulo','Deixa uma explosão arcana onde você estava','A explosão acontece também onde você chega']},
{id:'misseis',el:'a',n:'Mísseis arcanos',sh:'Mísseis',ic:'star',req:['pulo',3],lv:5,cost:()=>18,cd:()=>5,dmg:[9,.9],
 d:'Dispara mísseis que perseguem os monstros sozinhos.',up:'+12% de dano',pas:[2,'% de experiência'],
 tiers:['+1 míssil','+1 míssil, e eles voam mais rápido','+2 mísseis']},
{id:'escudo',el:'a',n:'Escudo de mana',sh:'Escudo',ic:'shield',req:['pulo',3],lv:8,cost:()=>25,cd:()=>16,
 d:'Uma bolha que absorve o dano por alguns segundos.',up:'Absorve mais dano',pas:[1,'% de redução de dano'],
 tiers:['Dura 8 segundos','Ao quebrar, explode e empurra os monstros','Enquanto ativo, a mana volta 3 vezes mais rápido']},
{id:'chamas',el:'f',n:'Leque de chamas',sh:'Chamas',ic:'flame',req:['base',2],lv:2,aim:'dir',cost:()=>12,cd:()=>3.2,dmg:[11,1.1],
 d:'Um leque de chamas curtas à sua frente.',up:'+12% de dano',pas:[1.5,'% de dano em tudo'],
 tiers:['+2 chamas','As chamas deixam os monstros pegando fogo','As chamas atravessam os monstros']},
{id:'meteoro',el:'f',n:'Meteoro',sh:'Meteoro',ic:'meteor',req:['chamas',3],lv:5,aim:'pt',cost:()=>35,cd:()=>11,dmg:[55,5],
 d:'Uma rocha em chamas cai onde você mirar.',up:'+12% de dano e explosão maior',pas:[1.5,'% de dano em tudo'],
 tiers:['Explosão bem maior','Deixa o chão em brasa por 3 segundos','Cai um segundo meteoro logo depois']},
{id:'aura',el:'f',n:'Aura de brasas',sh:'Aura',ic:'ring',req:['chamas',3],lv:8,cost:()=>30,cd:()=>14,dmg:[5,.5],
 d:'Brasas giram ao seu redor e queimam quem chega perto.',up:'+12% de dano e dura mais',pas:[3,'de vida máxima'],
 tiers:['Raio maior','Os monstros tocados pegam fogo','Você recupera vida a cada brasa que acerta']},
{id:'nova',el:'g',n:'Nova de gelo',sh:'Nova',ic:'snow',req:['base',2],lv:2,cost:()=>20,cd:()=>6,dmg:[16,1.5],
 d:'Explode ao seu redor e congela os monstros.',up:'+12% de dano e raio maior',pas:[5,'de vida máxima'],
 tiers:['Raio bem maior','Solta 8 estilhaços de gelo','Congela por mais tempo, até os chefes']},
{id:'lanca',el:'g',n:'Lança de gelo',sh:'Lança',ic:'arrow',req:['nova',3],lv:5,aim:'dir',cost:()=>16,cd:()=>4,dmg:[20,2],
 d:'Uma lança que atravessa vários monstros e os deixa lentos.',up:'+12% de dano',pas:[1,'% de redução de dano'],
 tiers:['Atravessa mais 2 monstros','Congela quem ela acerta','Estilhaça no fim do caminho']},
{id:'granizo',el:'g',n:'Chuva de granizo',sh:'Granizo',ic:'drop',req:['nova',3],lv:8,aim:'pt',cost:()=>30,cd:()=>12,dmg:[4,.45],
 d:'Granizo cai numa área por 3 segundos e deixa os monstros lentos.',up:'+12% de dano',pas:[1,'% de redução de dano'],
 tiers:['Área maior','Dura 4,5 segundos','Congela todos na área quando termina']},
{id:'raio',el:'r',n:'Corrente de raios',sh:'Raio',ic:'bolt',req:['base',2],lv:2,cost:()=>14,cd:()=>3.5,dmg:[18,1.6],
 d:'Um raio que salta de monstro em monstro.',up:'+12% de dano',pas:[1,'de velocidade'],
 tiers:['Salta em mais 2 monstros','Alcança mais longe e salta mais 2 vezes','O raio cai duas vezes seguidas']},
{id:'esfera',el:'r',n:'Esfera de trovão',sh:'Esfera',ic:'orbs',req:['raio',3],lv:5,aim:'dir',cost:()=>22,cd:()=>7,dmg:[6,.6],
 d:'Uma esfera lenta que dá choques em quem passa perto.',up:'+12% de dano',pas:[2,'% de velocidade de ataque'],
 tiers:['Dura mais tempo','Dá choques mais rápido','Explode no fim do caminho']},
{id:'trovao',el:'r',n:'Fúria do céu',sh:'Fúria',ic:'cloud',req:['raio',3],lv:8,cost:()=>40,cd:()=>15,dmg:[20,1.8],
 d:'Raios caem do céu sobre os monstros ao seu redor.',up:'+12% de dano',pas:[1,'% de redução nas recargas'],
 tiers:['+2 raios','+2 raios e área maior','+3 raios que deixam os monstros tontos']},
{id:'esqueletos',el:'n',n:'Exército de ossos',sh:'Ossos',ic:'skull',req:['base',2],lv:1,cost:()=>28,cd:()=>14,dmg:[10,1],
 d:'Levanta esqueletos guerreiros que lutam ao seu lado por um tempo. Saber de Ladislau, aprendido no grimório.',up:'+12% de dano e duram mais',pas:[3,'% de dano das invocações'],
 tiers:['+1 esqueleto','+1 esqueleto, e eles explodem ao sumir','Um cavaleiro de ossos dourado vem junto']},
{id:'arqueiros',el:'n',n:'Arqueiros da cova',sh:'Arqueiros',ic:'bow',req:['esqueletos',3],lv:1,cost:()=>30,cd:()=>16,dmg:[8,.8],
 d:'Esqueletos arqueiros que atiram de longe e fogem de quem chega perto.',up:'+12% de dano',pas:[3,'% de dano das invocações'],
 tiers:['+1 arqueiro','Atiram flechas em chamas','+2 arqueiros']},
{id:'fantasmas',el:'n',n:'Fantasmas famintos',sh:'Fantasmas',ic:'ghost',req:['esqueletos',3],lv:1,cost:()=>35,cd:()=>18,dmg:[7,.7],
 d:'Fantasmas da cripta atravessam paredes, deixam os monstros lentos e roubam a força deles.',up:'+12% de dano',pas:[3,'% de dano das invocações'],
 tiers:['+1 fantasma','Cada toque de fantasma devolve vida a você','Explodem em gritos ao sumir']}];
const SKM=Object.fromEntries(SKL.map(s=>[s.id,s]));
const SLOTK=['Q','E','R','F'];
const ATTR=[{k:'pow',n:'Poder',d:'+4% de dano em tudo'},{k:'vit',n:'Vigor',d:'+10 de vida máxima'},{k:'wis',n:'Sabedoria',d:'+6 de mana e regeneração'},{k:'agi',n:'Agilidade',d:'Mais velocidade e recargas curtas'}];
// ================= guilda: itens, núcleos, missões e ranques =================
const ITEMS={
nuc1:{n:'Núcleo de cristal pequeno',c:'#66d9e8',v:2,nuc:1},nuc2:{n:'Núcleo de cristal médio',c:'#4dabf7',v:6,nuc:1},nuc3:{n:'Núcleo de cristal grande',c:'#9775fa',v:14,nuc:1},nuc4:{n:'Núcleo de cristal de chefe',c:'#f783ac',v:150,nuc:1},
gosma:{n:'Gosma de slime',c:'#51cf66',v:3},asa:{n:'Asa de morcego',c:'#9775fa',v:5},osso:{n:'Osso velho',c:'#e9ecef',v:8},chapeu:{n:'Chapéu de cogumelo',c:'#f783ac',v:12},chifre:{n:'Chifre do Ogro',c:'#ffd43b',v:90},tomo:{n:'Página do grimório de Ladislau',c:'#b197fc',v:250},pele:{n:'Pele de lobo',c:'#868e96',v:9},ecto:{n:'Ectoplasma',c:'#bac8ff',v:11}};
const DROP={slime:['nuc1','gosma',.45],bat:['nuc1','asa',.4],skel:['nuc2','osso',.4],mush:['nuc3','chapeu',.35],ogre:['nuc4','chifre',1],lich:['nuc4','tomo',1],wolf:['nuc2','pele',.45],ghost:['nuc2','ecto',.4]};
const MON={slime:['slime','slimes'],bat:['morcego','morcegos'],skel:['esqueleto','esqueletos'],mush:['cogumelo','cogumelos'],ogre:['Ogro','Ogro'],lich:['Ladislau','Ladislau'],wolf:['lobo','lobos'],ghost:['fantasma','fantasmas']};
const RANKS=['F','E','D','C','B','A','S'],RANKGP=[0,20,60,130,230,380,600],RANKC=['#adb5bd','#8ce99a','#74c0fc','#b197fc','#ffa94d','#ff6b6b','#ffd43b'];
const rankOf=gp=>RANKGP.filter(v=>gp>=v).length-1;
const QUESTS=[
{id:'q1',r:0,t:'kill',m:'slime',n:8,g:30,xp:20,gp:10,ti:'Limpeza do pântano',d:'Os slimes estão entupindo os canais do pântano a leste.'},
{id:'q2',r:0,t:'item',m:'gosma',n:5,g:40,xp:20,gp:10,ti:'Gosma para o boticário',d:'O boticário de Massayo usa gosma de slime nos unguentos.'},
{id:'q3',r:1,t:'kill',m:'bat',n:6,g:60,xp:45,gp:15,ti:'Noites sem morcegos',d:'Os morcegos das cavernas ao norte estão assustando os viajantes.'},
{id:'q4',r:1,t:'item',m:'asa',n:4,g:70,xp:45,gp:15,ti:'Asas para o alfaiate',d:'O alfaiate quer asas de morcego para capas leves.'},
{id:'q13',r:1,t:'kill',m:'wolf',n:5,g:80,xp:60,gp:18,ti:'Uivos na noite',d:'Lobos sombrios saem das tocas da mata a sudoeste depois que o sol se põe.'},
{id:'q14',r:2,t:'item',m:'ecto',n:4,g:150,xp:100,gp:28,ti:'Ectoplasma para o alquimista',d:'À noite, fantasmas vagam pelo Cemitério Velho. O alquimista quer o que eles deixam.'},
{id:'q5',r:2,t:'kill',m:'skel',n:6,g:110,xp:90,gp:25,ti:'Descanso no cemitério',d:'Os mortos do Cemitério Velho não ficam quietos.'},
{id:'q6',r:2,t:'item',m:'osso',n:5,g:130,xp:90,gp:25,ti:'Ossos para o ferreiro',d:'O ferreiro tempera lâminas com pó de osso.'},
{id:'q7',r:3,t:'kill',m:'mush',n:5,g:180,xp:150,gp:35,ti:'Esporos no bosque',d:'Os cogumelos do bosque a noroeste estão se espalhando.'},
{id:'q8',r:3,t:'item',m:'chapeu',n:4,g:200,xp:150,gp:35,ti:'Chapéus para a curandeira',d:'A curandeira precisa de chapéus de cogumelo para remédios.'},
{id:'q9',r:4,t:'kill',m:'ogre',n:1,g:400,xp:300,gp:60,ti:'O Ogro do covil',d:'O Ogro ao sul ameaça as fazendas. Derrote-o.'},
{id:'q10',r:4,t:'item',m:'chifre',n:1,g:300,xp:250,gp:50,ti:'Troféu de caçador',d:'Um colecionador paga bem por um chifre do Ogro.'},
{id:'q11',r:5,t:'kill',m:'lich',n:1,g:1200,xp:800,gp:120,ti:'O mago da torre',d:'Ladislau do Jaraguá, o Arquimago, atormenta Massayo. Derrote-o.'},
{id:'q12',r:5,t:'item',m:'tomo',n:1,g:900,xp:600,gp:100,ti:'Segredos do grimório',d:'Os sábios da guilda querem estudar o grimório de Ladislau.'}];
const QM=Object.fromEntries(QUESTS.map(q=>[q.id,q])),MAXQ=3;
const qGoal=q=>q.t==='kill'?`Derrotar ${q.n>1?q.n+' '+MON[q.m][1]:MON[q.m][0]}`:`Entregar ${q.n} × ${ITEMS[q.m].n}`;
const qHave=(a)=>{const q=QM[a.id];return q.t==='kill'?a.c:Math.min(q.n,tem(q.m))};
const qReady=a=>qHave(a)>=QM[a.id].n;
let loot=[];
function dropLoot(e){const d=DROP[e.type];if(!d)return;const put=id=>loot.push({x:e.x+R()*16-8,y:e.y-3+R()*10-5,id,b:R()*6});put(d[0]);if(e.boss)put(d[0]);if(R()<d[2])put(d[1])}
// ouro e bolsa: só estas funções mudam S.gold e S.inv (o teste dados.cjs cobra). Quem compra, vende, entrega ou usa passa por aqui.
const tem=id=>S.inv[id]||0;
function addItem(id,n){S.inv[id]=tem(id)+n}
// tira n itens da bolsa; se não houver o bastante, não mexe em nada e devolve false
function tiraItem(id,n=1){if(!(n>0&&tem(id)>=n))return false;S.inv[id]-=n;if(!S.inv[id])delete S.inv[id];return true}
function ganha(n){S.gold+=n}
// paga n moedas; se faltar dinheiro, não mexe em nada e devolve false
function paga(n){if(!(n>=0&&S.gold>=n))return false;S.gold-=n;return true}
function questKill(type){nqKill(type);for(const a of S.q){const q=QM[a.id];if(q.t==='kill'&&q.m===type&&a.c<q.n){a.c++;if(a.c===q.n)banner('Missão pronta: '+q.ti,'Entregue no quadro de missões da guilda')}}}
// lugares onde dá para interagir
const SPOTS=[{x:612,y:622,n:'Hospedaria',a:'Entrar na hospedaria',f:()=>enterRoom('inn')},{x:828,y:622,n:'Casa',a:'Ver a casa',f:()=>openPlace('casa')},{x:612,y:412,n:'Empório',a:'Entrar no Empório',f:()=>enterRoom('loja')},{x:850,y:330,n:'Biblioteca',a:'Entrar na biblioteca',f:()=>enterRoom('bib')},{x:TWR.x+40,y:TWR.y-64,n:'Torre',a:'Entrar na torre',f:()=>towerDoor()},{x:806,y:412,n:'Guilda de Aventureiros',a:'Entrar na guilda',f:()=>enterGuild()},{x:862,y:416,n:'Quadro de missões',a:'Ver o quadro',f:()=>S.story<2?sceneGuild():openGuild('board')},{x:744,y:462,n:'Prefeito',a:'Falar com o prefeito',f:()=>talkMayor()}];
let spot=null,gtab='board',hudT=0;
function interact(){if(state==='play'&&spot&&!p.dead){spot.f();return true}return false}
// ================= cajados e artefatos (loja de Massayo) =================
const STAFFS={
aprendiz:{n:'Cajado de aprendiz',p:0,r:0,wood:'#8d5a2b',gem:'#9775fa',dmg:0,mp:0,cdr:0,rg:0,d:'O cajado simples com que você chegou a Massayo.'},
carvalho:{n:'Cajado de carvalho',p:120,r:0,wood:'#a0703f',gem:'#8ce99a',dmg:.10,mp:10,cdr:0,rg:0,d:'Madeira firme e uma pedra verde: +10% de dano e +10 de mana.'},
cristal:{n:'Cajado de cristal',p:350,r:1,wood:'#c5ccd6',gem:'#66d9e8',dmg:.15,mp:20,cdr:0,rg:.25,d:'+15% de dano, +20 de mana e a mana volta 25% mais rápido.'},
runico:{n:'Cajado rúnico',p:800,r:2,wood:'#5c3b1e',gem:'#ff8a2b',dmg:.25,mp:25,cdr:.10,rg:0,d:'Runas entalhadas: +25% de dano, +25 de mana e recargas 10% mais curtas.'},
mares:{n:'Cajado das Marés Mortas',p:0,r:0,hide:1,wood:'#2b2233',gem:'#69db7c',dmg:.30,mp:30,cdr:.10,rg:.15,nec:.4,d:'O cajado de Ladislau, frio como pedra de cova: +30% de dano, +30 de mana, recargas 10% mais curtas e invocações 40% mais fortes.'},
estelar:{n:'Cajado estelar',p:2000,r:4,wood:'#2b2d42',gem:'#f08cff',dmg:.40,mp:40,cdr:.15,rg:.25,d:'Feito com um fragmento de estrela: +40% de dano, +40 de mana, recargas 15% mais curtas e mana mais rápida.'}};
const ARTS={
fogo:{n:'Brasa eterna',el:'f',p:400,r:1,c:'#ff8a2b',d:'O Orbe arcano vira fogo: +15% de dano e os monstros pegam fogo.'},
gelo:{n:'Lágrima glacial',el:'g',p:400,r:1,c:'#74c0fc',d:'O Orbe arcano vira gelo: deixa os monstros lentos e às vezes congela.'},
raio:{n:'Fagulha da tempestade',el:'r',p:400,r:1,c:'#ffe066',d:'O Orbe arcano vira raio: ataque 15% mais rápido e o golpe pode saltar para outro monstro.'},
necro:{n:'Relíquia de Ladislau',el:'n',p:0,r:0,hide:1,c:'#69db7c',d:'O Orbe arcano vira energia de cova: cada acerto rouba um pouco de vida, cada magia de necromancia chama +1 aliado e as invocações ficam 15% mais fortes.'},
arcano:{n:'Olho do arcano',el:'a',p:1200,r:2,c:'#d0bfff',boss:'ogre',d:'Desperta o arcano: +1 orbe, os orbes perseguem os monstros, cada acerto devolve mana e todas as habilidades ganham +10% de dano.'}};
function staffIcon(s){const c=mk(12,24),q=c.getContext('2d');q.fillStyle=s.wood;q.fillRect(5,7,2,17);q.fillRect(4,6,1,3);q.fillRect(7,6,1,3);q.fillStyle=dk(s.wood,.7);q.fillRect(6,7,1,17);
q.fillStyle=dk(s.gem,.7);q.fillRect(4,1,4,5);q.fillRect(3,2,6,3);q.fillStyle=s.gem;q.fillRect(4,2,3,3);q.fillStyle='#fff';q.fillRect(5,2,1,1);return big(c)}
function artIcon(a){const c=mk(16,16),q=c.getContext('2d');q.fillStyle='#ced4da';for(const [x,y] of [[3,1],[4,2],[5,3],[6,4],[12,1],[11,2],[10,3],[9,4]])q.fillRect(x,y,1,1);q.fillStyle='#ffd43b';q.fillRect(5,5,6,8);q.fillRect(4,6,8,6);
q.fillStyle=dk(a.c,.6);q.fillRect(6,6,4,6);q.fillRect(5,7,6,4);q.fillStyle=a.c;q.fillRect(6,7,3,3);q.fillStyle='#fff';q.fillRect(7,7,1,1);return big(c)}
function big(c){const d=mk(c.width*4,c.height*4),g2=d.getContext('2d');g2.imageSmoothingEnabled=false;g2.drawImage(c,0,0,d.width,d.height);return d.toDataURL()}
for(const s of Object.values(STAFFS))s.img=staffIcon(s);for(const a of Object.values(ARTS))a.img=artIcon(a);
// ================= tempo, fome, sede e sono =================
const MINPS=2; // minutos do jogo por segundo real (um dia dura 12 minutos)
const hourOf=()=>(S.clk/60)%24,dayOf=()=>Math.floor(S.clk/1440)+1;
const isNight=()=>{const h=hourOf();return h>=19||h<6};
function nightK(){if(state==='title')return 1;const h=hourOf();if(h>=7&&h<17)return 0;if(h>=17&&h<19.5)return(h-17)/2.5;if(h>=4.5&&h<7)return 1-(h-4.5)/2.5;return 1}
const clockTxt=()=>{const m=Math.floor(S.clk%1440);return 'Dia '+dayOf()+' · '+String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const FOODS={tapioca:{n:'Tapioca',c:'#fff3bf',v:4,p:14,h:35,s:0},cuscuz:{n:'Cuscuz com ovo',c:'#ffd43b',v:7,p:22,h:60,s:0},caju:{n:'Suco de caju',c:'#ff922b',v:3,p:10,h:5,s:45}};
const MEAL={n:'Sururu ao coco',p:35,h:100,s:40};
for(const [k,f] of Object.entries(FOODS))ITEMS[k]={n:f.n,c:f.c,v:f.v,food:1};
const INN_PRICE=20,HOUSE_PRICE=1500;
const sv=k=>S[k]<=0?'zero':S[k]<25?'low':'';
let survMsg={};
function survTick(dt){const m=dt*MINPS;S.clk+=m;S.hun=Math.max(0,S.hun-m*.0556);S.sed=Math.max(0,S.sed-m*.069);S.son=Math.max(0,S.son-m*.046);
for(const [k,n,lo,z] of [['hun','Fome','Você está com fome','Você está faminto e perdendo vida'],['sed','Sede','Você está com sede','Você está desidratado e perdendo vida'],['son','Sono','Você está com sono','Exausto: você mal consegue andar']]){const s=sv(k);if(s&&survMsg[k]!==s){survMsg[k]=s;banner(s==='zero'?z:lo,k==='hun'?(touchMode?'Toque em Comer':'Coma algo: V ou o botão Comer'):k==='sed'?(touchMode?'Toque em Água ou encha a garrafa num rio':'Beba água: B ou o botão Água'):'Durma na hospedaria ou na sua casa')}if(!s)survMsg[k]=''}
if(S.hun<=0)p.hp-=1.5*dt;if(S.sed<=0)p.hp-=1.5*dt}
const survMul=()=>({spd:S.son<=0?.6:S.son<25?.8:1,dmg:S.hun<25?.85:1,mp:S.sed<25?.5:1});
function drink(){if(state!=='play'||p.dead)return;if(S.agua<=0){say(p.x,p.y-24,'garrafa vazia','#74c0fc');return}S.agua--;S.sed=Math.min(100,S.sed+35);say(p.x,p.y-24,'+35 sede','#74c0fc');tone(500,300,.15,'sine',.04);survHud()}
function eat(){if(state!=='play'||p.dead)return;const k=Object.keys(FOODS).find(k=>S.inv[k]>0);if(!k){say(p.x,p.y-24,'sem comida','#ffa94d');return}const f=FOODS[k];tiraItem(k);S.hun=Math.min(100,S.hun+f.h);S.sed=Math.min(100,S.sed+f.s);say(p.x,p.y-24,f.n,'#ffd43b');tone(300,500,.12,'triangle',.04);survHud()}
const WATERSPOT={n:'Água',a:'Encher a garrafa e beber',f:()=>{S.agua=3;S.sed=Math.min(100,S.sed+25);say(p.x,p.y-24,'Garrafa cheia!','#74c0fc');burst(p.x,p.y-4,'#74c0fc',10,30,.4);tone(400,900,.2,'sine',.04);survHud()}};
const nearWater=()=>[[0,12],[0,-12],[12,0],[-12,0],[0,0]].some(([a,b])=>isWater(p.x+a,p.y+b));
function sleep(where){if(state!=='place'&&state!=='play')return;const h=hourOf();if(S.son>80&&h>=6&&h<19){placeMsg='Você ainda não está com sono.';renderPlace();return}
if(where==='inn'){if(!paga(INN_PRICE)){placeMsg='Faltam moedas para o quarto.';renderPlace();return}}
closePlace();state='sleep';const f=$('fade');f.classList.add('on');tone(400,200,1,'sine',.04);
setTimeout(()=>{let t=Math.floor(S.clk/1440)*1440+360;if(t<=S.clk)t+=1440;S.son=100;S.hun=Math.max(5,S.hun-15);S.sed=Math.max(5,S.sed-20);S.clk=t;p.hp=st.maxHp;p.mp=st.maxMp;
for(const e of en)if(TYPES[e.type].noct&&e.mode!=='chase')e.dead=1;en=en.filter(e=>!e.dead);survHud();hudInfo();save();
setTimeout(()=>{f.classList.remove('on');state='play';last=performance.now();banner('Bom dia!',clockTxt()+(where==='casa'?' · em casa':' · Hospedaria Maré Mansa'))},700)},1500)}
function survHud(){for(const k of ['hun','sed','son']){const b=$('sv_'+k);b.firstChild.style.width=S[k]+'%';b.className='sb '+sv(k)}$('qAgua').textContent='Água '+S.agua+'/3';const n=Object.keys(FOODS).reduce((a,k)=>a+(S.inv[k]||0),0);$('qFood').textContent='Comer '+n;$('qFood').disabled=!n;const pv=(S.inv.pv1||0)+(S.inv.pv2||0),pm=(S.inv.pm1||0)+(S.inv.pm2||0);$('qVida').textContent='Vida '+pv;$('qMana').textContent='Mana '+pm;$('qVida').disabled=!pv;$('qMana').disabled=!pm;$('qAgua').disabled=!S.agua}
// ================= hospedaria e casa =================
let place='inn',placeMsg='';
function openPlace(k){if(state!=='play')return;place=k;placeMsg='';state='place';atkHeld=false;mouse.down=false;for(const q in keys)keys[q]=0;joy.x=joy.y=0;$('banner').classList.remove('on');bT=0;renderPlace();$('pl').classList.add('on');tone(500,700,.12,'triangle',.03)}
function closePlace(){if(state!=='place')return;state='play';$('pl').classList.remove('on');last=performance.now();save()}
function renderPlace(){const m=placeMsg?`<p class="pmsg">${esc(placeMsg)}</p>`:'',bars=`<p class="ghint">Fome ${Math.round(S.hun)} · Sede ${Math.round(S.sed)} · Sono ${Math.round(S.son)} · ${clockTxt()}</p>`;let h;
if(place==='inn'){h=`<div class="rk"><div><p>Hospedaria Maré Mansa</p><p>"Entra, aventureiro! Tem sururu quentinho e cama limpa."</p></div><p class="gold">${coin(S.gold)}</p></div>${m}${bars}
<h4 class="wh">Restaurante</h4><div class="inv"><div class="it"><i style="--c:#f08c00"></i><div><b>${MEAL.n} (comer aqui)</b><small>+${MEAL.h} de fome e +${MEAL.s} de sede · ${MEAL.p} moedas</small></div><button class="sm" data-p="meal" ${S.gold<MEAL.p?'disabled':''}>Comer</button></div>
${Object.entries(FOODS).filter(([k,f])=>!f.nobuy).map(([k,f])=>`<div class="it"><i style="--c:${f.c}"></i><div><b>${f.n} (para viagem)</b><small>${f.h>5?'+'+f.h+' de fome':''}${f.s?(f.h>5?' e ':'')+'+'+f.s+' de sede':''} · ${f.p} moedas · você tem ${S.inv[k]||0}</small></div><button class="ghost sm" data-p="buy" data-id="${k}" ${S.gold<f.p?'disabled':''}>Comprar</button></div>`).join('')}</div>
<h4 class="wh">Para a noite</h4><div class="inv"><div class="it"><i style="--c:#ff922b"></i><div><b>Tocha</b><small>Ilumina bem mais que o Lume arcano por 3 horas do jogo · acenda com T ou no botão Tocha · ${TORCH_PRICE} moedas · você tem ${S.inv.tocha||0}</small></div><button class="ghost sm" data-p="buyt" ${S.gold<TORCH_PRICE?'disabled':''}>Comprar</button></div></div>
<h4 class="wh">Quarto</h4><div class="inv"><div class="it"><i style="--c:#9775fa"></i><div><b>Dormir até as 6 da manhã</b><small>Recupera o sono, a vida e a mana · ${INN_PRICE} moedas</small></div><button class="sm" data-p="sleep" ${S.gold<INN_PRICE?'disabled':''}>Dormir</button></div></div>`}
else{h=S.house?`<div class="rk"><div><p>Sua casa em Massayo</p><p>Um cantinho só seu, perto da praça.</p></div><p class="gold">${coin(S.gold)}</p></div>${m}${bars}<div class="inv"><div class="it"><i style="--c:#9775fa"></i><div><b>Dormir na sua cama</b><small>De graça, até as 6 da manhã</small></div><button class="sm" data-p="sleephome">Dormir</button></div></div><h4 class="wh">Bancada de alquimia e fogão</h4><p class="ghint">Pare o ponteiro na faixa verde 3 vezes. Acertando todas, sai em dobro.</p>${craftHtml(['alq','coz'])}`
:`<div class="rk"><div><p>Casa à venda</p><p>Uma casa de tijolo com quintal, perto da praça de Massayo. Dormir em casa é de graça.</p></div><p class="gold">${coin(S.gold)}</p></div>${m}<p><button data-p="buyhouse" ${S.gold<HOUSE_PRICE?'disabled':''}>Comprar por ${HOUSE_PRICE} moedas</button></p>`}
$('plPane').innerHTML=h}
$('pl').addEventListener('click',e=>{const t=e.target.closest('[data-p],[data-plx]');if(!t)return;if(t.dataset.plx!==undefined){closePlace();return}const a=t.dataset.p;placeMsg='';
if(a==='meal'&&paga(MEAL.p)){S.hun=Math.min(100,S.hun+MEAL.h);S.sed=Math.min(100,S.sed+MEAL.s);placeMsg='Delícia! Você está satisfeito.';tone(300,600,.2,'triangle',.04)}
else if(a==='buy'){const f=FOODS[t.dataset.id];if(f&&paga(f.p)){addItem(t.dataset.id,1);placeMsg=f.n+' na bolsa.';tone(1200,1800,.1,'triangle',.04)}}
else if(a==='buyt'&&paga(TORCH_PRICE)){addItem('tocha',1);placeMsg='Tocha na bolsa.';tone(1200,1800,.1,'triangle',.04);torchHud()}
else if(a==='sleep'){sleep('inn');return}else if(a==='sleephome'){sleep('casa');return}
else if(a==='buyhouse'&&!S.house&&paga(HOUSE_PRICE)){S.house=1;placeMsg='A casa é sua! Bem-vindo ao lar.';banner('Casa comprada!','Agora você pode dormir de graça');tone(500,1500,.5,'triangle',.06)}
survHud();hudInfo();renderPlace();save()});
$('qAgua').onclick=()=>drink();$('qTocha').onclick=()=>toggleTorch();$('qFood').onclick=()=>eat();
// ================= plantas, poções e confecção =================
FOODS.espetinho={n:'Espetinho de cogumelo',c:'#e8590c',v:9,p:0,h:50,s:0,nobuy:1};
Object.assign(ITEMS,{aroeira:{n:'Folha de aroeira',c:'#e03131',v:2},flor:{n:'Flor-da-lua',c:'#74c0fc',v:2},
pv1:{n:'Poção de vida',c:'#ff6b6b',v:10,pot:'v',amt:60},pm1:{n:'Poção de mana',c:'#4dabf7',v:10,pot:'m',amt:60},pv2:{n:'Poção de vida forte',c:'#c92a2a',v:25,pot:'v',amt:160},pm2:{n:'Poção de mana forte',c:'#1971c2',v:25,pot:'m',amt:160},
espetinho:{n:'Espetinho de cogumelo',c:'#e8590c',v:9,food:1},tocha:{n:'Tocha',c:'#ff922b',v:2}});
const RECIPES=[
{id:'pv1',st:'alq',in:{aroeira:2,gosma:1},d:'Recupera 60 de vida.'},
{id:'pm1',st:'alq',in:{flor:2,asa:1},d:'Recupera 60 de mana.'},
{id:'pv2',st:'alq',in:{aroeira:3,osso:1},d:'Recupera 160 de vida.'},
{id:'pm2',st:'alq',in:{flor:3,ecto:1},d:'Recupera 160 de mana.'},
{id:'espetinho',st:'coz',in:{chapeu:1,aroeira:1},d:'Comida: +50 de fome.'}];
const PLANTS=(()=>{let s=99;const r=()=>(s=(s*16807)%2147483647)/2147483647,o=[];for(let i=0;i<900&&o.length<46;i++){const x=WX0+20+r()*(CW-40),y=WY0+30+r()*(CH-50);
 if(x>TOWN.x-20&&x<TOWN.x+TOWN.w+20&&y>TOWN.y-20&&y<TOWN.y+TOWN.h+20)continue;if(isWater(x,y)||Math.abs(x-riverX(y))<20||lakeD(x,y)<1.3||onPath(x,y)||solids.some(q=>x>q.x-6&&x<q.x+q.w+6&&y>q.y-4&&y<q.y+q.h+4))continue;
 const z=zoneAt(x,y);if(z&&(z.type==='ogre'||z.type==='lich'))continue;if(o.some(q=>dist(q.x,q.y,x,y)<40))continue;o.push({x:x|0,y:y|0,k:o.length%2?'flor':'aroeira'})}return o})();
const plantReady=i=>!(S.pl[i]>S.clk);
function plantSpot(){for(let i=0;i<PLANTS.length;i++){const q=PLANTS[i];if(dist(p.x,p.y,q.x,q.y)<14&&plantReady(i))return{n:ITEMS[q.k].n,a:'Colher '+ITEMS[q.k].n.toLowerCase(),f:()=>{const n=1+(R()<.4?1:0);addItem(q.k,n);S.pl[i]=S.clk+240;say(p.x,p.y-24,'+'+n+' '+ITEMS[q.k].n,ITEMS[q.k].c);burst(q.x,q.y-3,'#8ce99a',10,30,.4);tone(700,1100,.1,'triangle',.04);hudInfo()}}}return null}
function drawPlants(){for(let i=0;i<PLANTS.length;i++){const q=PLANTS[i];if(!vis(q.x,q.y,10))continue;const ok=plantReady(i),x=q.x|0,y=q.y|0;cx.fillStyle='#2b8a3e';cx.fillRect(x,y-4,1,4);cx.fillRect(x-2,y-2,2,1);cx.fillRect(x+1,y-3,2,1);
 if(ok){if(q.k==='aroeira'){cx.fillStyle='#e03131';cx.fillRect(x-1,y-6,1,1);cx.fillRect(x+1,y-5,1,1);cx.fillRect(x+2,y-7,1,1);cx.fillStyle='#ff8787';cx.fillRect(x,y-7,1,1)}else{const b=.6+.4*Math.sin(time*3+i);cx.fillStyle=`rgba(116,192,252,${b})`;cx.fillRect(x-1,y-7,3,3);cx.fillStyle='#e7f5ff';cx.fillRect(x,y-6,1,1)}}}}
// usar poções
function usePot(t){if(state!=='play'||p.dead||(p.potCd||0)>0)return;const k=['pv1','pv2','pm1','pm2'].find(k=>ITEMS[k].pot===t&&S.inv[k]>0);if(!k){say(p.x,p.y-24,'sem poção','#ff8787');return}
 const it=ITEMS[k];tiraItem(k);if(t==='v'){p.hp=Math.min(st.maxHp,p.hp+it.amt);burst(p.x,p.y-8,'#ff6b6b',16,40,.5)}else{p.mp=Math.min(st.maxMp,p.mp+it.amt);burst(p.x,p.y-8,'#4dabf7',16,40,.5)}
 say(p.x,p.y-24,'+'+it.amt+(t==='v'?' vida':' mana'),it.c);p.potCd=1.5;tone(600,1000,.2,'sine',.04);survHud()}
// lista de receitas
const canCraft=r=>Object.entries(r.in).every(([k,n])=>tem(k)>=n);
function craftHtml(sts){return `<div class="inv">${RECIPES.filter(r=>sts.includes(r.st)).map(r=>{const it=ITEMS[r.id];return `<div class="it"><i style="--c:${it.c}"></i><div><b>${esc(it.n)}</b><small>${esc(r.d)} · ${Object.entries(r.in).map(([k,n])=>`<span class="${(S.inv[k]||0)>=n?'':'miss'}">${n} ${esc(ITEMS[k].n)} (${S.inv[k]||0})</span>`).join(' + ')}</small></div><button class="sm" data-c="${r.id}" ${canCraft(r)?'':'disabled'}>${r.st==='coz'?'Cozinhar':'Preparar'}</button></div>`}).join('')}</div>`}
// minigame: pare o ponteiro na faixa verde, 3 vezes
let mg=null;
function startCraft(id,back){const r=RECIPES.find(r=>r.id===id);if(!r||!canCraft(r))return;for(const [k,n] of Object.entries(r.in))tiraItem(k,n);
 mg={r,back,round:0,hits:0,x:0,dir:1,spd:.9,zone:0,w:.24,done:0,prev:state};state='craft';newZone();$('mgT').textContent=(r.st==='coz'?'Cozinhando: ':'Preparando: ')+ITEMS[r.id].n;$('mgR').textContent='';$('mg').classList.add('on');mgDraw();mgLast=performance.now();requestAnimationFrame(mgTick)}
function newZone(){mg.w=.26-mg.round*.05;mg.zone=.1+R()*(.8-mg.w);mg.spd=.9+mg.round*.35}
let mgLast=0;
function mgTick(now){if(!mg||mg.done)return;const dt=Math.min(.05,(now-mgLast)/1000);mgLast=now;mg.x+=mg.dir*mg.spd*dt;if(mg.x>1){mg.x=1;mg.dir=-1}if(mg.x<0){mg.x=0;mg.dir=1}mgDraw();requestAnimationFrame(mgTick)}
function mgDraw(){$('mgZ').style.left=mg.zone*100+'%';$('mgZ').style.width=mg.w*100+'%';$('mgC').style.left=mg.x*100+'%';$('mgD').innerHTML=[0,1,2].map(i=>`<i class="${i<mg.round?(mg.res[i]?'ok':'no'):''}"></i>`).join('')}
function mgHit(){if(!mg||mg.done)return;mg.res=mg.res||[];const ok=mg.x>=mg.zone&&mg.x<=mg.zone+mg.w;mg.res.push(ok);if(ok){mg.hits++;tone(900,1400,.1,'triangle',.05)}else tone(200,120,.15,'square',.04);mg.round++;
 if(mg.round<3){newZone();mgDraw();return}mg.done=1;mgDraw();const it=ITEMS[mg.r.id],n=mg.hits===3?2:mg.hits>=1?1:0;if(n)addItem(mg.r.id,n);
 $('mgR').textContent=n===2?`Perfeito! +2 ${it.n}`:n?`Pronto: +1 ${it.n}`:mg.r.st==='coz'?'Queimou… os ingredientes se perderam.':'A mistura desandou… os ingredientes se perderam.';tone(n?500:200,n?1300:90,.4,'triangle',.05);
 setTimeout(()=>{$('mg').classList.remove('on');state=mg.prev;const b=mg.back;mg=null;survHud();hudInfo();save();b()},1300)}
$('mg').addEventListener('pointerdown',e=>{e.preventDefault();mgHit()});
document.addEventListener('click',e=>{const t=e.target.closest('[data-c]');if(!t||t.disabled)return;const back=state==='guild'?()=>renderGuild():()=>renderPlace();startCraft(t.dataset.c,back)});
$('qVida').onclick=()=>usePot('v');$('qMana').onclick=()=>usePot('m');
// ================= história do capítulo 1 e cutscenes =================
const WHO={n:['Narrador','#a9b8b0'],pr:['Prefeito Belarmino','#ffd43b'],ir:['Capitã Iracema, mestra da guilda','#74c0fc'],mv:['Ladislau do Jaraguá','#b197fc'],am:['Amaro','#d0bfff'],qt:['Quitéria, escrivã da guilda','#a5d8ff'],eu:['Você','#ff8a2b'],po:['Povo de Massayo','#8ce99a']};
const MAYOR={n:4,x:744,y:456,img:spr(["..kkkk..",".kkkkkk.","kkkkkkkk","..ssss..","..sese..","..ssss..",".rryrrr.","rrryyrrr","s.rrrr.s","..rrrr..","..pp.p..","..p..p.."],{k:'#212529',s:'#e0a87a',e:'#1b1b2f',r:'#8a1c1c',y:'#ffd43b',p:'#2b2d42'})};
// ================= moradores de Massayo: rotina, conversa, milícia, bichos e pedidos especiais =================
// Cada morador tem casa e agenda (hora do jogo → lugar). De noite dorme em casa; de dia trabalha, almoça e passeia.
const VHOMES={h0:VHOUSE[0],h1:VHOUSE[1],h2:VHOUSE[2],h3:VHOUSE[2],h4:VHOUSE[4],h5:VHOUSE[5],h6:VHOUSE[6],h7:VHOUSE[7],solar:[488,392],quartel:[915,350]};
const VAREAS={praca:{x:720,y:480,r:58,r0:30},taverna:{x:612,y:638,r:18},roca:{x:492,y:644,r:42},galinhas:{x:496,y:575,r:8},currais:{x:870,y:556,r:8},forja:{x:556,y:458,r:4},
 bancaJ:{x:638,y:548,r:5},bancaM:{x:802,y:466,r:5},rio:{x:972,y:528,r:6},jardim:{x:488,y:428,r:24},canteiro:{x:761,y:672,r:10}};
const RONDA=[[720,292],[930,480],[720,684],[442,480]],GATEN={n:'Norte',s:'Sul',o:'Oeste',l:'Leste'};
const NPCS=[
{id:'ze',nm:'Seu Zé Vaqueiro',sh:'Seu Zé',n:10,col:'#8ce99a',home:'h0',sch:[[0,'casa'],[5.5,'galinhas'],[9,'currais'],[12,'taverna'],[13,'currais'],[16,'galinhas'],[18,'praca'],[20,'casa']],
 tk:['Cabra, vaca, galinha... em Massayo ninguém passa fome não.','Esses currais fui eu que levantei, tábua por tábua.','Dom Aurélio cobra o dízimo, mas em troca a milícia vigia o gado. É justo.','Se ouvir uivo de noite, fique dentro da muralha. Lobo não perdoa.']},
{id:'rosa',nm:'Rosa Lavradeira',sh:'Rosa',n:2,col:'#ffd8a8',home:'h1',sch:[[0,'casa'],[6,'roca'],[12,'casa'],[13,'roca'],[17,'praca'],[19.5,'casa']],
 tk:['Milho, macaxeira e feijão. O roçado é pequeno, mas alimenta a vila inteira.','Na colheita, Massayo toda vem ajudar. Depois tem forró na praça!','Esse espantalho tem nome: Seu Benedito. Espanta até cobrador de imposto.','Cuidado com os cogumelos do noroeste. Dizem que os esporos secam a terra.']},
{id:'juca',nm:'Juca Feirante',sh:'Juca',n:9,col:'#ffa94d',home:'h2',sch:[[0,'casa'],[7,'bancaJ'],[12,'taverna'],[13,'bancaJ'],[18,'taverna'],[21,'casa']],
 tk:['Pano, corda, panela de barro... na banca do Juca tem de tudo, menos fiado.','Todo viajante que entra pelo portão leste para aqui primeiro.','Ouvi falar de um mago pequeno que anda derrubando monstro por aí. É você?','Feira boa é feira com moeda tilintando, viu?']},
{id:'marta',nm:'Marta das Frutas',sh:'Marta',n:8,col:'#b2f2bb',home:'h3',sch:[[0,'casa'],[7,'bancaM'],[12.5,'praca'],[13.5,'bancaM'],[18,'praca'],[20,'casa']],
 tk:['Caju, mangaba, pitanga! Fruta fresquinha, colhida hoje.','Meu marido é guarda no portão norte. Morro de medo quando ele pega a ronda da noite.','A guilda compra os núcleos de cristal, mas fruta boa é comigo.','Dizem que de noite aparecem luzes estranhas lá pros lados da torre.']},
{id:'socorro',nm:'Dona Socorro, cozinheira',sh:'Dona Socorro',n:11,col:'#ff8787',home:'h4',sch:[[0,'casa'],[6,'taverna'],[22,'casa']],
 tk:['Sururu ao coco, cuscuz, tapioca... a cozinha da Maré Mansa nunca apaga.','Barriga vazia não luta, meu filho. Venha comer antes de sair da muralha.','Dom Aurélio janta aqui toda sexta. Diz que o caldo do solar não chega aos pés do meu.','Quem trabalha muito dorme bem. Tem quarto na hospedaria, viu?']},
{id:'tiao',nm:'Mestre Tião, ferreiro',sh:'Mestre Tião',n:12,col:'#ced4da',home:'h5',sch:[[0,'casa'],[6.5,'forja'],[12,'taverna'],[13,'forja'],[18,'taverna'],[21.5,'casa']],
 tk:['Ferro bom se tempera com paciência. E com um pouco de pó de osso, cá entre nós.','Todas as lanças da milícia saíram desta bigorna.','Cajado é coisa de mago, mas se quiser uma ponteira de ferro, é só pedir.','O fogo da forja só dorme quando eu durmo.']},
{id:'firmina',nm:'Dona Firmina, rezadeira',sh:'Dona Firmina',n:1,col:'#d0bfff',home:'h6',sch:[[0,'casa'],[6,'canteiro'],[10,'jardim'],[12,'casa'],[14,'canteiro'],[17,'praca'],[19,'casa']],
 tk:['Arruda, alecrim e aroeira. Com isso eu curo quase tudo, menino.','Quando sair da muralha, leve uma oração e uma poção. As duas ajudam.','A flor-da-lua só brilha à noite. É no escuro que mora a força dela.','Já rezei o Dom Aurélio, a Capitã Jurema e metade da milícia. Tudo cabra teimoso.']},
{id:'tonho',nm:'Tonho Pescador',sh:'Tonho',n:3,col:'#74c0fc',home:'h7',sch:[[0,'casa'],[5,'rio'],[11,'taverna'],[12,'rio'],[16,'praca'],[18,'taverna'],[21,'casa']],
 tk:['Peixe do rio é pouco, mas o do lago a sudeste é graúdo que só.','Pesco desde menino. O Bentinho vai pelo mesmo caminho, se Deus quiser.','Do outro lado da ponte, cuidado com os slimes. Eles grudam na rede.','Rio calmo, céu limpo... dia bom de pescaria.']},
{id:'bento',nm:'Bentinho',sh:'Bentinho',n:0,col:'#ffc078',home:'h7',sch:[[0,'casa'],[7,'praca'],[10,'galinhas'],[12,'casa'],[13,'praca'],[15,'currais'],[17,'praca'],[19,'casa']],spd:22,
 tk:['Quando eu crescer quero ser mago igual a você! Ou guarda. Ou pescador.','A cabra do Seu Zé me deu uma cabeçada ontem. Doeu nada!','Painho não deixa eu sair da muralha. Lá fora tem bicho que come gente.','Duvido você pegar uma galinha!']},
{id:'aurelio',nm:'Dom Aurélio, senhor de Massayo',sh:'Dom Aurélio',n:5,col:'#91a7ff',home:'solar',sch:[[0,'casa'],[8,'jardim'],[11,'praca'],[12,'casa'],[15,'jardim'],[18,'casa']],spd:12,
 tk:['Massayo é pequena, mas é minha, e eu respondo por cada alma dentro desta muralha.','Meu avô, Dom Teotônio, ergueu esta paliçada quando os mortos começaram a andar no cemitério.','Meu avô era versado nas artes arcanas, coisa rara nestas terras. Os livros dele estão na biblioteca, ao lado da guilda.','A guilda caça os monstros e a milícia guarda os portões. É assim que se protege uma terra.','Um senhor que não sabe o nome do seu povo não merece o título.']},
{id:'jurema',nm:'Capitã Jurema, da milícia',sh:'Capitã Jurema',n:7,col:'#ff6b6b',home:'quartel',sch:[[0,'casa'],[6,'ronda'],[12,'taverna'],[13,'ronda'],[19,'casa']],spd:18,
 tk:['Milícia de Massayo: dez guardas, quatro portões e nenhum sono tranquilo.','Monstro nenhum passa por estes portões enquanto eu estiver de pé.','Treino os recrutas no pátio do quartel ao nascer do sol.','Viu algo estranho perto da muralha? Me avise na hora.']},
{id:'patrulha',nm:'Guarda de ronda',sh:'Guarda',n:6,col:'#adb5bd',home:'quartel',guard:1,sch:[[0,'ronda']],ri:2,spd:14}];
const GTALK=['Alto! Ah, é você, mago. Pode passar.','Portão firme e lança afiada.','Turno longo hoje... e a Capitã não perdoa cochilo.','Nada de monstros por aqui. Por enquanto.','À noite a gente acende as tochas e fica de olho no escuro.'];
const POSTS=[['n',706,290,'r'],['n',734,290,'l'],['s',706,698,'r'],['s',734,698,'l'],['o',438,462,'d'],['o',438,498,'u'],['l',932,462,'d'],['l',932,498,'u']];
const HTALK=['O herói de Massayo! Ainda nem acredito que você arrancou o Ladislau do corpo daquele moço.','Depois que a torre silenciou, a vila voltou a dormir de janela aberta.'];
// pedidos especiais dos moradores (fora do quadro da guilda)
const NQ=[
{id:'lobos',who:'ze',t:'kill',m:'wolf',n:4,g:120,xp:90,it:['cuscuz',2],ti:'Lobos no curral',ask:['Os lobos andam rondando o curral à noite. Já levaram uma cabra minha!','Derrube 4 lobos na mata a sudoeste e eu lhe pago com gosto. Eles só aparecem depois que o sol se põe.'],wait:'Ainda faltam lobos. Eles saem das tocas à noite, na mata a sudoeste da muralha.',done:'Agora sim, as cabras dormem sossegadas! Tome a paga, e leve um cuscuz da patroa.'},
{id:'ervas',who:'socorro',t:'item',m:'aroeira',n:4,g:60,xp:50,it:['tapioca',3],rep:1,ti:'Ervas para o caldo',ask:['Meu caldo precisa de folha de aroeira, e minhas pernas já não aguentam o mato.','Me traz 4 folhas? Elas crescem nos campos fora da muralha.'],wait:'Cadê as aroeiras, meu filho? São 4 folhas.',done:'Que cheiro bom vai ficar! Leve umas tapiocas pra viagem.'},
{id:'fole',who:'tiao',t:'item',m:'pele',n:3,g:150,xp:110,ti:'Couro para o fole',ask:['Meu fole rasgou e a forja não esquenta direito.','Couro de lobo é o melhor que tem. Traga 3 peles de lobo e eu pago bem.'],wait:'Sem as 3 peles de lobo o fogo não pega, mago.',done:'Isso! A forja ruge de novo. Aqui está o combinado.'},
{id:'flores',who:'firmina',t:'item',m:'flor',n:3,g:30,xp:70,it:['pv1',2],rep:1,ti:'Flores da lua',ask:['Eu rezo e curo, menino, mas preciso das flores-da-lua.','Elas brilham no escuro, fora da muralha. Me traga 3 que eu lhe dou umas garrafadas de cura.'],wait:'São 3 flores-da-lua. À noite elas brilham, fica fácil de achar.',done:'Deus lhe pague! Leve estas poções de vida, que o mundo lá fora é bravo.'},
{id:'bola',who:'bento',t:'find',at:[1150,786],n:1,g:25,xp:40,ti:'A bola do Bentinho',ask:['Moço, chutei a bola com força demais e ela foi parar lá no lago, depois da ponte!','Painho não deixa eu sair da muralha... busca pra mim?'],wait:'A bola caiu na beira do lago, a sudeste, depois da ponte do rio. É vermelhinha!',done:'MINHA BOLA! Valeu demais! Toma, é tudo o que tinha no meu cofrinho.'},
{id:'isca',who:'tonho',t:'item',m:'gosma',n:5,g:70,xp:50,rep:1,ti:'Isca de gosma',ask:['Peixe nenhum resiste a uma isca de gosma de slime, acredita?','Traga 5 gosmas do pântano a leste e eu divido o lucro com você.'],wait:'Faltam gosmas. O pântano dos slimes fica a leste, depois do rio.',done:'Com essa isca eu encho o balaio! Tome a sua parte.'},
{id:'adubo',who:'rosa',t:'item',m:'chapeu',n:2,g:140,xp:110,ti:'Adubo de cogumelo',ask:['A terra do roçado anda fraca. A Dona Firmina diz que chapéu de cogumelo vira um adubo danado de bom.','Me traz 2 chapéus de cogumelo do bosque a noroeste?'],wait:'São 2 chapéus de cogumelo. O bosque fica a noroeste, e os cogumelos de lá são bravos.',done:'Olha que maravilha! O milho vai crescer até o céu. Obrigada!'},
{id:'pote',who:'marta',t:'item',m:'ecto',n:2,g:120,xp:90,ti:'Luz de fantasma',ask:['Dizem que ectoplasma brilha a noite inteira dentro de um pote. Queria um pra enfeitar a banca.','Os fantasmas só aparecem à noite, no Cemitério Velho. Traz 2 pra mim?'],wait:'Ainda preciso de 2 ectoplasmas. Fantasma só aparece de noite, no cemitério a oeste.',done:'Que lindo, brilha mesmo! Minha banca vai ser a mais bonita da feira.'},
{id:'ronda',who:'jurema',t:'visit',n:4,g:80,xp:60,ti:'A ronda dos portões',ask:['Alto lá, mago. Sou a Capitã Jurema, da milícia de Massayo.','Preciso de alguém de confiança: fale com um guarda em cada um dos quatro portões e volte com o relatório.'],wait:'Ainda falta passar em algum portão. Norte, sul, leste e oeste.',done:'Relatório completo. Você tem jeito de soldado, mago. Pegue a sua paga.'},
{id:'ossos',who:'jurema',t:'kill',m:'skel',n:8,g:220,xp:160,need:'ronda',ti:'Ossos na muralha',ask:['Os mortos do Cemitério Velho andam testando a muralha oeste.','Derrube 8 esqueletos antes que eles cheguem ao portão.'],wait:'Ainda faltam esqueletos. O Cemitério Velho fica a oeste.',done:'A muralha oeste agradece. A milícia não esquece quem a ajuda.'},
{id:'ninho',who:'aurelio',t:'kill',m:'bat',n:10,g:260,xp:180,st:2,ti:'A estrada do trigo',ask:['Sou Dom Aurélio, senhor destas terras. Massayo me paga o dízimo, e eu protejo Massayo.','Os morcegos das cavernas ao norte atacam as carroças de trigo. Livre a estrada: derrote 10 morcegos.'],wait:'As cavernas dos morcegos ficam no paredão ao norte, logo depois do portão. Ainda faltam alguns.',done:'Muito bem. As carroças voltaram a passar. Receba a gratidão, e o ouro, do senhor de Massayo.'}];
const NQM=Object.fromEntries(NQ.map(q=>[q.id,q]));
for(const v of NPCS)WHO[v.id]=[v.nm,v.col];WHO.gd=['Guarda da milícia','#adb5bd'];
// cores de roupa: cada morador novo usa a folha de um aldeão (ou do prefeito) com outra cor
const RED=(h,s)=>(h>=330||h<=14)&&s>.35;
const VARS={5:[4,(h,s,v)=>RED(h,s)?[222,s*.8,Math.min(1,v*1.1)]:null],6:[4,'guarda'],7:[2,(h,s,v)=>h>=250&&h<=320&&s>.2?[356,s,v]:null],8:[2,(h,s,v)=>h>=250&&h<=320&&s>.2?[135,s*.8,v]:null],
 9:[3,(h,s,v)=>h>=190&&h<=250&&s>.2?[28,s,v*.95]:null],10:[3,(h,s,v)=>h>=190&&h<=250&&s>.2?[100,s*.8,v*.85]:null],11:[1,(h,s,v)=>h>=60&&h<=170&&s>.2?[350,s*.9,v]:null],12:[4,(h,s,v)=>RED(h,s)?[25,s*.4,v*.7]:null],
 13:[1,(h,s,v)=>h>=60&&h<=170&&s>.2?[212,s*.85,v]:null],14:[2,(h,s,v)=>h>=250&&h<=320&&s>.2?[178,s*.8,v*.9]:null],15:[3,(h,s,v)=>h>=190&&h<=250&&s>.2?[128,s*.55,v*.75]:null]};
const VIMG=[];
function recol(c,f){const d=mk(c.width,c.height),q=d.getContext('2d');q.drawImage(c,0,0);const im=q.getImageData(0,0,d.width,d.height),a=im.data;let top=d.height;
for(let i=3;i<a.length;i+=4)if(a[i]){top=(i>>2)/d.width|0;break}
for(let i=0;i<a.length;i+=4){if(!a[i+3])continue;const r=a[i]/255,gg=a[i+1]/255,b=a[i+2]/255,mx=Math.max(r,gg,b),mn=Math.min(r,gg,b),v=mx,s=mx?(mx-mn)/mx:0;let h=0;
 if(mx>mn){h=mx===r?(gg-b)/(mx-mn):mx===gg?2+(b-r)/(mx-mn):4+(r-gg)/(mx-mn);h=(h*60+360)%360}
 const px=(i>>2)%d.width,py=(i>>2)/d.width|0,o=f(h,s,v,px,py-top);if(!o)continue;const [H,S2,V]=o,C=V*S2,X=C*(1-Math.abs((H/60)%2-1)),m=V-C;
 const [r1,g1,b1]=H<60?[C,X,0]:H<120?[X,C,0]:H<180?[0,C,X]:H<240?[0,X,C]:H<300?[X,0,C]:[C,0,X];a[i]=(r1+m)*255;a[i+1]=(g1+m)*255;a[i+2]=(b1+m)*255}
q.putImageData(im,0,0);return d}
// guarda: casaco cinza-azulado de milícia e capacete de ferro no lugar do cabelo
const guardF=(h,s,v,x,y)=>RED(h,s)?[212,s*.35,Math.min(1,v*1.15)]:y<5&&v<.5&&!(h>10&&h<40&&s>.25&&v>.45)?[210,.1,Math.min(.85,.42+v*.9)]:null;
function vVar(n){for(const k in VARS){const [b,f]=VARS[k];if(b!==n||!VFR[b])continue;const F=f==='guarda'?guardF:f;VFR[k]=VFR[b].map(r=>r.map(c=>recol(c,F)));VIMG[k]=trim(VFR[k][0][0])}}
function vImgOf(n){if(VIMG[n])return VIMG[n];if(n<4)return VILS[n];if(n===4)return MAYOR.img;const [b,f]=VARS[n];return VIMG[n]=recol(b===4?MAYOR.img:VILS[b],f==='guarda'?guardF:f)}
// caminhos: grade de 6 px sobre a vila (e um pouco além dos portões), com A*
const NG={x0:396,y0:248,c:6,w:110,h:84};let NB=null;
function nbuild(){NB=new Uint8Array(NG.w*NG.h);for(let j=0;j<NG.h;j++)for(let i=0;i<NG.w;i++){const x=NG.x0+i*NG.c+3,y=NG.y0+j*NG.c+3;NB[j*NG.w+i]=rectAt(x,y)||isWater(x,y)?1:0}}
function findPath(sx,sy,tx,ty){if(!NB)nbuild();const W2=NG.w,H2=NG.h,N=W2*H2,ci=(x,y)=>Math.max(0,Math.min(H2-1,(y-NG.y0)/NG.c|0))*W2+Math.max(0,Math.min(W2-1,(x-NG.x0)/NG.c|0));
 const free=k=>{if(!NB[k])return k;const i0=k%W2,j0=k/W2|0;for(let r=1;r<5;r++)for(let j=j0-r;j<=j0+r;j++)for(let i=i0-r;i<=i0+r;i++)if(i>=0&&j>=0&&i<W2&&j<H2&&!NB[j*W2+i])return j*W2+i;return -1};
 const tk=ci(tx,ty),s=free(ci(sx,sy)),t=free(tk);if(s<0||t<0)return null;if(s===t)return[[tx,ty]];
 const G=new Float32Array(N).fill(1e9),from=new Int32Array(N).fill(-1),cl=new Uint8Array(N),hp=[],ti=t%W2,tj=t/W2|0;
 const hh=k=>{const dx=Math.abs(k%W2-ti),dy=Math.abs((k/W2|0)-tj);return Math.max(dx,dy)+.414*Math.min(dx,dy)};
 const push=(f,k)=>{hp.push([f,k]);let i=hp.length-1;while(i){const pa=(i-1)>>1;if(hp[pa][0]<=hp[i][0])break;[hp[pa],hp[i]]=[hp[i],hp[pa]];i=pa}};
 const pop=()=>{const top=hp[0],l=hp.pop();if(hp.length){hp[0]=l;let i=0;for(;;){const a=2*i+1,b=a+1;let m=i;if(a<hp.length&&hp[a][0]<hp[m][0])m=a;if(b<hp.length&&hp[b][0]<hp[m][0])m=b;if(m===i)break;[hp[m],hp[i]]=[hp[i],hp[m]];i=m}}return top};
 G[s]=0;push(hh(s),s);let n=0;
 while(hp.length&&n++<9000){const [,k]=pop();if(cl[k])continue;cl[k]=1;if(k===t)break;const i=k%W2,j=k/W2|0;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const a=i+dx,b=j+dy;if(a<0||b<0||a>=W2||b>=H2)continue;const q=b*W2+a;if(NB[q]||cl[q])continue;if(dx&&dy&&(NB[j*W2+a]||NB[b*W2+i]))continue;
   const g2=G[k]+(dx&&dy?1.414:1);if(g2<G[q]){G[q]=g2;from[q]=k;push(g2+hh(q),q)}}}
 if(!cl[t])return null;const out=[];for(let k=t;k!==s&&k>=0;k=from[k])out.push([NG.x0+(k%W2)*NG.c+3,NG.y0+(k/W2|0)*NG.c+3]);out.reverse();
 const pts=[];for(let i=0;i<out.length;i++){const a=pts[pts.length-1],b=out[i],c=out[i+1];if(a&&c&&Math.sign(b[0]-a[0])===Math.sign(c[0]-b[0])&&Math.sign(b[1]-a[1])===Math.sign(c[1]-b[1]))continue;pts.push(b)}
 if(t===tk)pts.push([tx,ty]);return pts}
const vDoor=v=>{const h=VHOMES[v.home];return[h[0],h[1]+(v.home==='solar'?5:4)]};
function vSched(v){const h=hourOf();let k='casa';for(const [t,a] of v.sch)if(h>=t)k=a;return k}
function vWant(v){const k=vSched(v);if(k==='casa'){const [x,y]=vDoor(v);return{k,x,y,in:1}}if(k==='ronda'){const r=RONDA[(v.ri||0)%4];return{k:'ronda'+(v.ri||0)%4,x:r[0],y:r[1],r:6,ron:1}}const a=VAREAS[k];return{k,x:a.x,y:a.y,r:a.r,r0:a.r0}}
function vPick(w){for(let i=0;i<14;i++){const a=R()*6.28,d=(w.r0||0)+Math.sqrt(R())*((w.r||0)-(w.r0||0)),x=w.x+Math.cos(a)*d,y=w.y+Math.sin(a)*d*.8;if(!rectAt(x,y)&&!isWater(x,y))return[x,y]}return[w.x,w.y]}
function vGo(v,x,y){v.path=findPath(v.x,v.y,x,y)||[[x,y]]}
function vSnap(v){const w=vWant(v);v.goal=w.k;v.path=[];v.wt=R()*4;if(w.in){v.inside=1;[v.x,v.y]=vDoor(v)}else{v.inside=0;[v.x,v.y]=w.ron?[w.x,w.y]:vPick(w)}}
let vT=null,BICHOS=[];
function initVillage(){vT=null;const L=NPCS.map(d=>({...d,ri:d.ri||0,x:0,y:0,path:[],mv:0,hold:0,dir:'d',img:vImgOf(d.n)}));
 for(const [gk,x,y,dir] of POSTS)L.push({id:'g'+L.length,nm:'Guarda do Portão '+GATEN[gk],sh:'Guarda',n:6,col:'#adb5bd',guard:1,post:1,gate:gk,x,y,dir,path:[],mv:0,hold:0,img:vImgOf(6)});
 for(const v of L)if(!v.post)vSnap(v);vT=S.clk;
 BICHOS=[];const add=(k,n)=>{const q=PENS[k.replace(/M$/,'')];for(let i=0;i<n;i++)BICHOS.push({k,pen:q,x:q.x+8+R()*(q.w-16),y:q.y+12+R()*(q.h-18),tx:0,ty:0,wt:R()*3,f:R()<.5?1:-1,pk:0,ph:R()*6})};
 add('galinha',4);add('galinhaM',3);add('cabra',3);add('vaca',3);add('porco',3);return L}
function villageTick(dt){if(!vils.length)vils=initVillage();const jump=vT!==null&&Math.abs(S.clk-vT)>20;vT=S.clk;
 for(const v of vils){v.img=VIMG[v.n]||v.img;if(v.post){v.mv=0;continue}if(jump){vSnap(v);continue}
  if(v.hold>0){v.hold-=dt;v.mv=0;continue}
  const w=vWant(v);if(w.k!==v.goal){v.goal=w.k;if(v.inside){v.inside=0;[v.x,v.y]=vDoor(v)}const [gx,gy]=w.in||w.ron?[w.x,w.y]:vPick(w);vGo(v,gx,gy);v.wt=1+R()*3}
  if(v.inside)continue;
  if(v.path.length){if(p&&!p.dead&&state==='play'&&dist(p.x,p.y,v.x,v.y)<16){v.mv=0;continue}
   const [tx,ty]=v.path[0],d=dist(v.x,v.y,tx,ty),sp=(v.spd||16)*dt;v.tx=tx;v.ty=ty;if(d<=sp){v.x=tx;v.y=ty;v.path.shift()}else{v.x+=(tx-v.x)/d*sp;v.y+=(ty-v.y)/d*sp}v.mv=1;continue}
  v.mv=0;if(w.in){v.inside=1;continue}
  if((v.wt-=dt)<=0){v.wt=w.ron?3+R()*3:3+R()*6;if(w.ron){v.ri=(v.ri||0)+1;continue}const [x,y]=vPick(w);vGo(v,x,y)}}
 for(const b of BICHOS){const q=b.pen,sp={galinha:14,galinhaM:14,cabra:9,vaca:5,porco:8}[b.k];b.mv=0;if(b.k[0]==='g'&&isNight())continue;
  const d=dist(b.x,b.y,b.tx,b.ty);if(d>1.5&&b.tx){b.x+=(b.tx-b.x)/d*sp*dt;b.y+=(b.ty-b.y)/d*sp*dt;b.f=b.tx<b.x?-1:1;b.mv=1}else if((b.wt-=dt)<=0){b.wt=1.5+R()*(b.k[0]==='g'?2:6);b.tx=q.x+8+R()*(q.w-16);b.ty=q.y+12+R()*(q.h-18)}}}
// bichos dos currais (desenhados em código)
const flipC=c=>{const d=mk(c.width,c.height),q=d.getContext('2d');q.translate(c.width,0);q.scale(-1,1);q.drawImage(c,0,0);return d};
const BSP=(()=>{const o={},mk2=(k,fr,pal)=>{o[k]=fr.map(r=>{const c=spr(r,pal);return[c,flipC(c)]})};
 const CH=[["....rr..","...wwwk.","w..wwwwy","wwwwwww.",".wwwww..","..wwww..","...y.y.."],["........","........","w...rr..","wwwwwwk.",".wwwwwwy","..wwww..","...y.y.."]];
 mk2('galinha',CH,{w:'#f8f9fa',r:'#e03131',k:'#212529',y:'#fab005'});mk2('galinhaM',CH,{w:'#c97b3c',r:'#e03131',k:'#212529',y:'#fab005'});
 mk2('cabra',[["........h..",".......hgg.","g......gkgG",".ggggggggg.",".gggggggGG.",".GGGGGGGG..",".g.g...g.g.",".d.d...d.d."],["........h..",".......hgg.","g......gkgG",".ggggggggg.",".gggggggGG.",".GGGGGGGG..","..g.g..g.g.","..d.d..d.d."]],{g:'#e9ecef',G:'#adb5bd',h:'#868e96',k:'#212529',d:'#495057'});
 mk2('vaca',[["..........h.h.","..........www.","t.wwwwwwwwwkwp",".wwkkwwwwwwwwp",".wkkkwwwkkwww.",".wwwwwwwkkww..",".wwwwwwwwwww..",".w.w.....w.w..",".k.k.....k.k.."],["..........h.h.","..........www.","t.wwwwwwwwwkwp",".wwkkwwwwwwwwp",".wkkkwwwkkwww.",".wwwwwwwkkww..",".wwwwwwwwwww..","..w.w...w.w...","..k.k...k.k..."]],{w:'#f1f3f5',k:'#343a40',h:'#ced4da',p:'#faa2c1',t:'#868e96'});
 mk2('porco',[[".......pp..",".pppppppppp","pppppppkpPP",".pppppppppP",".PPPPPPPPP.","..p.p..p.p.","..d.d..d.d."],[".......pp..",".pppppppppp","pppppppkpPP",".pppppppppP",".PPPPPPPPP.","...p.p.p.p.","...d.d.d.d."]],{p:'#ffa8c5',P:'#f783ac',k:'#212529',d:'#c2255c'});return o})();
function villageDraw(list){for(const b of BICHOS){if(b.k[0]==='g'&&isNight())continue;if(!vis(b.x,b.y,16))continue;const fr=BSP[b.k],peck=b.k[0]==='g'&&!b.mv&&Math.sin(time*3+b.ph)>.55,i=peck?1:b.mv?((time*6+b.ph)|0)%2:0;list.push({img:fr[i][b.f<0?1:0],x:b.x,y:b.y,k:'bicho'})}}
// lança (de dia) ou tocha (à noite) nas mãos dos guardas
function vSpear(v,im){const h=im.height;if(nightK()>.35){const f=(time*10+v.x|0)%2;cx.fillStyle='#5c3b1e';cx.fillRect(6,-h+8,1,h-14);cx.fillStyle='#ff8a2b';cx.fillRect(5,-h+4-f,3,4);cx.fillStyle='#ffd43b';cx.fillRect(6,-h+5-f,1,2)}
 else{cx.fillStyle='#6b4a2b';cx.fillRect(6,-h-4,1,h+2);cx.fillStyle='#ced4da';cx.fillRect(5,-h-7,3,3);cx.fillRect(6,-h-8,1,1)}}
function villageLights(){if(nightK()<.2)return;for(const v of vils)if(v.guard&&!v.inside&&vis(v.x,v.y,40))light(v.x+(v.dir==='l'?-6:6),v.y-24,34,.85)}
// pedidos especiais
const nqS=id=>S.nq[id]||null;
function nqReady(q){const a=nqS(q.id);if(!a||a.s!==1)return false;return q.t==='kill'?a.c>=q.n:q.t==='item'?tem(q.m)>=q.n:q.t==='find'?a.c>=1:q.t==='visit'?[0,1,2,3].filter(i=>a.c>>i&1).length>=4:false}
function nqOpen(q){const a=nqS(q.id);if(a&&a.s===1)return false;if(a&&a.s===2&&!(q.rep&&dayOf()>a.d))return false;if(q.st&&S.story<q.st)return false;if(q.need&&!(S.nq[q.need]&&S.nq[q.need].s===2))return false;return true}
const nqOf=v=>NQ.filter(q=>q.who===v.id);
function nqMark(v){if(v.post)return'';const L=nqOf(v);return L.some(nqReady)?'✓':L.some(nqOpen)?'!':''}
function nqKill(type){for(const q of NQ){const a=nqS(q.id);if(q.t==='kill'&&q.m===type&&a&&a.s===1&&a.c<q.n){a.c++;if(a.c===q.n)banner('Pedido pronto: '+q.ti,'Volte a falar com '+NPCS.find(v=>v.id===q.who).sh)}}}
const nqHave=q=>{const a=nqS(q.id);return q.t==='kill'?Math.min(q.n,a.c):q.t==='item'?Math.min(q.n,tem(q.m)):q.t==='find'?a.c:[0,1,2,3].filter(i=>a.c>>i&1).length};
function nqHud(){return NQ.filter(q=>nqS(q.id)&&nqS(q.id).s===1).map(q=>`<li class="${nqReady(q)?'ok':''}">✦ ${esc(q.ti)} <b>${nqHave(q)}/${q.n}</b></li>`).join('')}
function talkNpc(v){v.hold=3;const L=[],who=v.guard?'gd':v.id;
 if(v.post){const a=nqS('ronda'),bit=1<<'nslo'.indexOf(v.gate);if(a&&a.s===1&&!(a.c&bit)){a.c|=bit;L.push([who,'Portão '+GATEN[v.gate]+' sem novidades. Pode avisar à Capitã Jurema.']);
   const k=[0,1,2,3].filter(i=>a.c>>i&1).length;play(L,()=>{banner(k>=4?'Ronda completa':'Portão conferido: '+k+' de 4',k>=4?'Volte a falar com a Capitã Jurema':'Falta passar nos outros portões');hudInfo()});return}}
 if(v.guard){play([[who,GTALK[(v.li=(v.li??R()*5|0)+1)%GTALK.length]]]);return}
 const done=nqOf(v).find(nqReady);if(done){const a=nqS(done.id);if(done.t==='item')tiraItem(done.m,done.n);a.s=2;a.d=dayOf();ganha(done.g);gainXp(done.xp);if(done.it)addItem(done.it[0],done.it[1]);
  play([[who,done.done]],()=>{tone(700,1600,.4,'triangle',.06);banner('Pedido cumprido: '+done.ti,'+'+done.g+' moedas'+(done.it?' · '+done.it[1]+' × '+ITEMS[done.it[0]].n:''));hudInfo();survHud()});return}
 const cur=nqOf(v).find(q=>nqS(q.id)&&nqS(q.id).s===1);if(cur){play([[who,cur.wait+' ('+nqHave(cur)+'/'+cur.n+')']]);return}
 const nw=nqOf(v).find(nqOpen);if(nw){play(nw.ask.map(t=>[who,t]),()=>{S.nq[nw.id]={s:1,c:0,d:0};const m=nw.t==='kill'?nw.m:monOfItem(nw.m);if(!guide&&m&&zonesOf(m).length)guide=m;banner('Novo pedido: '+nw.ti,v.sh+' conta com você');hudInfo()});return}
 if(v.id==='aurelio'&&S.story>=2&&!S.lore.r_aur){play([[who,'Você anda perguntando do meu avô, não é? Dom Teotônio. Venha cá.'],['n','Dom Aurélio mostra uma bengala escura, coberta de runas gastas.'],[who,'Era dele. No leito de morte, o velho repetia uma coisa só: "o selo aguenta enquanto ninguém ler o livro".'],[who,'Eu achava que era delírio. Agora já não sei.']],()=>learn('r_aur'));return}
 const pool=S.story>=6&&R()<.35?HTALK:v.tk;play([[who,pool[(v.li=(v.li??R()*pool.length|0)+1)%pool.length]]])}
function npcSpot(){const b=nqS('bola');if(b&&b.s===1&&!b.c&&dist(p.x,p.y,1150,786)<16)return{n:'Bola',a:'Pegar a bola do Bentinho',f:()=>{b.c=1;say(p.x,p.y-24,'Bola de couro!','#ff8787');tone(900,1400,.1,'triangle',.04);banner('Achou a bola!','Leve de volta ao Bentinho, na vila');hudInfo()}};
 let best=null,bd=18;for(const v of vils){if(v.inside)continue;const d=dist(p.x,p.y,v.x,v.y);if(d<bd){bd=d;best=v}}return best?{n:best.nm,v:best,a:'Falar com '+best.sh,f:()=>talkNpc(best)}:null}
function villageMarks(){const b=nqS('bola');if(b&&b.s===1&&!b.c&&vis(1150,786,8)){const y=783+Math.sin(time*3)*.5;cx.fillStyle='#0006';cx.fillRect(1147,787,7,1);cx.fillStyle='#c92a2a';cx.fillRect(1148,y-4|0,5,5);cx.fillRect(1147,y-3|0,7,3);cx.fillStyle='#fff';cx.fillRect(1149,y-3|0,1,1)}
 for(const v of vils){if(v.inside||!vis(v.x,v.y,20))continue;const im=VFR[v.n]?VFR[v.n][0][0]:v.img,top=v.y-(VFR[v.n]?im.height-2:im.height)-2,m=nqMark(v);
  if(m){const y=top-8+Math.sin(time*4)*2;cx.font='700 11px "Pixelify Sans",sans-serif';cx.fillStyle='#000';cx.fillText(m,v.x+1,y+1);cx.fillStyle=m==='✓'?'#8ce99a':'#ffd43b';cx.fillText(m,v.x,y)}
  if(spot&&spot.v===v){cx.font='600 8px "Pixelify Sans",sans-serif';cx.fillStyle='#000';cx.fillText(v.sh,v.x+1,top+1);cx.fillStyle=v.col;cx.fillText(v.sh,v.x,top)}}
 cx.font='600 8px "Pixelify Sans",sans-serif'}
let cut=null,cutCam=null;
function play(steps,done){cut={steps,i:-1,done,typing:0};state='cut';atkHeld=false;mouse.down=false;for(const k in keys)keys[k]=0;joy.x=joy.y=0;document.body.classList.add('incut');$('banner').classList.remove('on');bT=0;nextCut()}
function nextCut(){if(!cut)return;cut.i++;const s=cut.steps[cut.i];$('dlg').classList.remove('on');if(!s){endCut();return}
if(s.cam){cutCam={x:s.cam[0],y:s.cam[1]};nextCut();return}if(s.fn){s.fn();nextCut();return}if(s.wait){setTimeout(nextCut,s.wait);return}
const [w,t]=s,[nm,c]=WHO[w];$('dlgN').textContent=nm;$('dlgN').style.color=c;$('dlg').classList.add('on');cut.txt=t;cut.k=0;cut.typing=1;$('dlgT').textContent='';tone(600,700,.03,'square',.01)}
function endCut(){const d=cut&&cut.done;cut=null;cutCam=null;document.body.classList.remove('incut');$('dlg').classList.remove('on');state='play';last=performance.now();if(d)d();save()}
function cutTick(dt){if(cut&&cut.typing){cut.k+=dt*55;const n=Math.min(cut.txt.length,cut.k|0);$('dlgT').textContent=cut.txt.slice(0,n);if(n>=cut.txt.length)cut.typing=0}
if(p&&p.room&&!cutCam){follow();return}const t=cutCam||{x:p.x,y:p.y};cam.x+=(Math.max(WX0,Math.min(WW-W,t.x-W/2))-cam.x)*Math.min(1,dt*2.5);cam.y+=(Math.max(WY0,Math.min(WH-H,t.y-8-H/2))-cam.y)*Math.min(1,dt*2.5);cam.x=Math.round(cam.x);cam.y=Math.round(cam.y)}
function advCut(){if(!cut)return;if(cut.typing){cut.typing=0;$('dlgT').textContent=cut.txt;return}const s=cut.steps[cut.i];if(s&&Array.isArray(s))nextCut()}
// objetivos
function objective(){const s=S.story;return s===0||s===1?'Entre na Guilda de Aventureiros, no nordeste da cidade':s===2?'Fale com o prefeito na praça':s===3?(S.frag?'Leve o fragmento do selo ao prefeito':'Derrote o Ogro no covil ao sul da cidade'):s===4?'Derrote Ladislau na torre a nordeste':''}
// cenas
function sceneArrival(){p.x=905;p.y=486;p.face=-1;cam.x=Math.max(0,905-W/2);play([{cam:[930,480]},['n','Depois de dias de estrada, um pequeno mago avista os telhados de Massayo.'],['n','Dizem que a cidade precisa de aventureiros. Dizem também que, à noite, luzes roxas piscam na torre a nordeste.'],
{cam:[MAYOR.x,MAYOR.y]},['pr','Um forasteiro de chapéu pontudo? Seja bem-vindo a Massayo, jovem mago!'],['pr','Se veio atrás de trabalho, procure a Guilda de Aventureiros, no nordeste da praça. Depois venha falar comigo.'],{cam:[905,486]},['eu','(Massayo... parece um bom lugar para começar.)']],()=>{S.story=1;hudInfo();banner('Objetivo',objective());banner('Dica',touchMode?'Toque em Menu e evolua o Orbe arcano na constelação':'Abra o Menu (Tab) e evolua o Orbe arcano na constelação')})}
function sceneGuild(){play([['ir','Alto aí. Cara nova na minha guilda?'],['ir','Sou a Capitã Iracema. Vinte anos de estrada, três cicatrizes e nenhum aventureiro deixado para trás. É assim que se ganha este posto.'],['ir','Nome no livro... pronto. A partir de hoje você é aventureiro de ranque F. Missões no quadro, pagamento no balcão com a Quitéria.'],['ir','E escute bem: um dos meus, o mago Amaro, sumiu faz três luas. Foi atrás de uma torre que apareceu do nada a nordeste, onde antes só tinha mato. Ranque B, cabeça quente, coração bom.'],['ir','Qualquer rastro dele, qualquer página, qualquer boato: traga para mim. O prefeito Belarmino também anda atrás de gente corajosa. Dispensado.']],()=>{S.story=2;hudInfo();banner('Registrado na guilda!',objective());banner('O sumiço de Amaro','Anote as pistas no Diário (Menu > Diário)')})}
function talkMayor(){if(S.story<2){play([['pr','Primeiro registre-se na guilda, jovem. Ela fica no nordeste da praça.']]);return}
if(S.story===2)play([['pr','Ah, o novo aventureiro! Preciso da sua ajuda.'],['pr','Um mago tomou a velha torre a nordeste. Ele amaldiçoa nossas colheitas e manda os mortos do cemitério para as nossas ruas.'],['pr','Os velhos juram que é Ladislau do Jaraguá, o arquimago maldito das histórias de avó, que o Dom Teotônio selou há sessenta anos. Eu não sei em que acreditar.'],
{cam:[TWR.x,TWR.y]},['n','Uma barreira de runas roxas envolve a torre.'],{cam:[MAYOR.x,MAYOR.y]},['pr','A barreira só se abre com o fragmento do selo antigo. O Ogro do covil, ao sul, engoliu esse fragmento anos atrás.'],['pr','Derrote o Ogro e me traga o fragmento. Fique mais forte antes: ele não é brincadeira.'],['pr','Se quiser saber com quem está lidando, a biblioteca ao lado da guilda guarda os livros do velho Dom Teotônio.']],()=>{S.story=3;hudInfo();banner('Nova missão da história',objective())});
else if(S.story===3&&S.frag)play([['pr','É ele! O fragmento do selo, ainda quente da barriga do Ogro!'],['n','O prefeito ergue o fragmento. Ao longe, a barreira da torre estala e se desfaz.'],{cam:[TWR.x,TWR.y]},{fn:()=>burst(TWR.x,TWR.y,'#b197fc',60,120,1)},['mv','Quem ousa quebrar o meu selo? Venha, então... a torre espera por você.'],{cam:[MAYOR.x,MAYOR.y]},['pr','Massayo conta com você, mago. Volte vivo.']],()=>{S.story=4;hudInfo();banner('A barreira caiu!',objective())});
else if(S.story===3)play([['pr','O Ogro fica no covil ao sul. Leve poções e fique de olho nas investidas dele.']]);
else if(S.story===4)play([['pr','Ladislau está na torre a nordeste. Toda a cidade torce por você!']]);
else play([['pr','Nosso herói! Massayo inteira dorme tranquila graças a você. E o moço Amaro está vivo, quem diria.'],['pr','O espírito de Ladislau está selado de novo no círculo da torre, pela sua magia. Dizem que dá para chamá-lo com um ritual e vencê-lo outra vez, para treinar. Cuidado com isso.']])}
function sceneVictory(){ep=[];ebombs=[];waves=[];for(const m of en)if(m.minion||m.type==='lich')m.dead=1;en=en.filter(e=>!e.dead);play([{wait:900},['mv','Impossível... um aprendiz... sessenta anos esperando e um aprendiz...'],{fn:()=>{for(let i=0;i<3;i++)setTimeout(()=>burst(TWR.x,TWR.y-6,'#d0bfff',30,90,1),i*200);shake=6}},['n','A túnica roxa se desfaz em fumaça. Debaixo dela, caído no círculo, está um rapaz magro, de barba por fazer e com a insígnia da guilda no peito.'],['eu','(Esse é... o Amaro? O mago que sumiu!)'],['mv','Este corpo já me serviu, mago. Mas um necromante não morre: eu encontro outro leitor, e outro, e outro...'],['n','Uma sombra sobe do corpo do rapaz. Sem pensar, você ergue o cajado, e as runas velhas do Dom Teotônio no chão do círculo respondem à sua magia.'],{fn:()=>burst(TWR.x,TWR.y,'#9775fa',60,140,1.2)},['mv','Não! O selo de novo não!'],['n','O espírito é puxado para dentro do círculo, e o selo se fecha outra vez.'],['am','Eu... eu li o livro. Ele falava comigo toda noite... Obrigado. Obrigado por me tirar de lá.'],{fn:()=>{for(let i=0;i<5;i++)setTimeout(()=>burst(TWR.x,TWR.y,'#b197fc',40,120,1),i*150);$('fade').querySelector('p').textContent='';$('fade').classList.add('on')}},{wait:1200},
{fn:()=>{p.x=FX+26;p.y=FY+24;p.face=-1;cam.x=Math.max(0,FX-W/2);cam.y=Math.max(0,FY-H/2);cutCam={x:FX,y:FY+10};vils.filter(v=>!v.post).slice(0,9).forEach((v,i)=>{v.x=FX-80+i*20;v.y=FY+46;v.hold=40;v.inside=0;v.path=[];v.mv=0;v.dir='u'});$('fade').classList.remove('on');setTimeout(()=>$('fade').querySelector('p').textContent='Zzz…',800)}},{wait:900},
['n','Na manhã seguinte, toda Massayo se reúne na praça.'],['pr','Povo de Massayo! A torre está em silêncio e as noites voltaram a ser nossas.'],['pr','Por coragem e por magia, eu declaro este jovem o Herói de Massayo!'],{fn:fireworks},['po','Viva o herói! Viva!'],{fn:fireworks},['pr','E um herói que não só venceu o mago, mas trouxe de volta um dos nossos. O Amaro já descansa na guilda, sob os cuidados da Capitã Iracema.'],['pr','A porta da prefeitura e da guilda estarão sempre abertas para você.']],()=>{S.story=6;S.hero=1;hudInfo();showEnd()})}
function fireworks(){for(let i=0;i<6;i++)setTimeout(()=>{const x=FX-80+R()*160,y=FY-70+R()*40,c=['#ffd43b','#ff8a2b','#74c0fc','#d0bfff','#8ce99a'][i%5];burst(x,y,c,40,90,1.2);tone(300+R()*600,1200,.3,'triangle',.04)},i*260)}
function showEnd(){$('endS').innerHTML=`Nível ${S.lvl} · ${S.kills} abates · ranque ${RANKS[rankOf(S.gp)]} · ${fmtTime(S.time)} de jogo`;$('end').classList.add('on');state='end';endAt=performance.now()}
let endAt=0;
$('endC').onclick=()=>{$('end').classList.remove('on');state='play';last=performance.now();banner('Fim do Capítulo 1','O círculo da torre agora permite o ritual de Ladislau');banner('O grimório espera','Volte às ruínas da torre: o legado de Ladislau agora pode ser seu');save()};
// ritual: chama Ladislau de novo de tempos em tempos
// ================= sprites em imagem =================
// Pixel art gerada no ChatGPT em sprites/. Sem o arquivo (ou sem internet na 1ª visita), fica o desenho feito em código.
// Mago: folha 5x3 (linhas: baixo, lado, cima; colunas: parado, 3 passos, ataque). Monstro: 4 quadros (3 de andar e 1 de ataque).
const SPW={},SA={},SG={},VFR=[]; // SPW: largura do desenho antigo (o raio de colisão continua o mesmo); SA: quadros de animação dos monstros
const crop=(c,x,y,w,h)=>{const d=mk(w,h);d.getContext('2d').drawImage(c,x,y,w,h,0,0,w,h);return d};
function trim(c){const g=c.getContext('2d'),a=g.getImageData(0,0,c.width,c.height).data;let x0=c.width,y0=c.height,x1=-1,y1=-1;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(a[(y*c.width+x)*4+3]){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}return x1<0?c:crop(c,x0,y0,x1-x0+1,y1-y0+1)}
(()=>{const L=(f,cb)=>{const i=new Image();i.onload=()=>{const c=mk(i.width,i.height);c.getContext('2d').drawImage(i,0,0);cb(c)};i.src='sprites/'+f+'.png'};
for(const k of ['slime','bat','skel','mush','ogre','lich','wolf','ghost','pylon'])L(k,c=>{SPW[k]=SPW[k]||SP[k].width;let one=c;
 if(c.width>=c.height*3){const fw=c.width/4,fr=[0,1,2,3].map(i=>crop(c,i*fw,0,fw,c.height));SA[k]={fr,F:fr.map(q=>tint(q,'#fff',1)),I:fr.map(q=>tint(q,'#9ad8ff',.55)),sw:trim(fr[0]).width};one=trim(fr[0])}
 SP[k]=one;SP[k+'F']=tint(one,'#fff',1);SP[k+'I']=tint(one,'#9ad8ff',.55)});
// golpe completo: 4 quadros (referência, preparar, golpear, voltar)
for(const k of ['slime','bat','skel','mush','ogre','lich','wolf','ghost','pylon'])L(k+'-atq',c=>{const fw=c.width/4,fr=[1,2,3].map(i=>crop(c,i*fw,0,fw,c.height));SG[k]={fr,F:fr.map(q=>tint(q,'#fff',1)),I:fr.map(q=>tint(q,'#9ad8ff',.55))}});
for(const k of OKEYS)L('mago-'+k,c=>{const o=OUTFITS[k];let one=c;
 if(c.width>c.height){const fw=c.width/5,fh=c.height/3;o.fr=[0,1,2].map(r=>[0,1,2,3,4].map(i=>crop(c,i*fw,r*fh,fw,fh)));one=trim(o.fr[0][0]);o.sw=one.width}else o.spr=c;
 const d=mk(70,100),g=d.getContext('2d'),s=Math.min(70/one.width,100/one.height)|0||1;g.imageSmoothingEnabled=false;g.drawImage(one,(70-one.width*s)/2|0,100-one.height*s,one.width*s,one.height*s);o.img=d.toDataURL()});
// moradores: folha 4x3 (linhas: baixo, lado, cima; colunas: parado e 3 passos) ou imagem única
const folk=(c,n)=>{if(c.height<50)return c;const fw=c.width/4,fh=c.height/3;VFR[n]=[0,1,2].map(r=>[0,1,2,3].map(i=>crop(c,i*fw,r*fh,fw,fh)));vVar(n);return trim(VFR[n][0][0])};
VILS.forEach((v,n)=>L('aldeao-'+n,c=>{const im=folk(c,n);VILS[n]=im;for(const q of vils)if(q.img===v)q.img=im}));
L('prefeito',c=>MAYOR.img=folk(c,4));
// cenário: objetos (obj-*.png) e chão (chao-N.png, na ordem dos tipos de CL). Monta o mapa uma vez, quando tudo chegou.
const G=f=>new Promise(ok=>{const i=new Image();i.onload=()=>{const c=mk(i.width,i.height);c.getContext('2d').drawImage(i,0,0);ok(c)};i.onerror=()=>ok(null);i.src='sprites/'+f+'.png'});
const names=[...new Set([...props.map(o=>o.k),...OPS.map(o=>o.k)])].filter(k=>!/^(v-|h-|bicho)/.test(k));
Promise.all([Promise.all(names.map(k=>G('obj-'+k))),Promise.all([...Array(12).keys()].map(i=>G('chao-'+i))),chaoPronto]).then(([ob,ch])=>{
names.forEach((k,i)=>{if(ob[i])OBJ[k]=ob[i]});for(const o of props)if(OBJ[o.k])o.img=OBJ[o.k];
if(OBJ.lampiao)for(const l of lamps)if(l.l)l.y+=17-OBJ.lampiao.height+3;
bakeBg(ch.every(Boolean)?ch.map(c=>({w:c.width,h:c.height,d:c.getContext('2d').getImageData(0,0,c.width,c.height).data})):null)})})();
const RITUAL=180;
function ritualSpot(){if(S.story<6||dist(p.x,p.y,TWR.x,TWR.y+7)>24||en.some(e=>e.type==='lich'))return null;const left=Math.ceil(RITUAL-(S.time-S.ritT));
 return left>0?{a:'Círculo recarregando: '+fmtClock(left),f:()=>banner('O círculo ainda está fraco','Volte em '+fmtClock(left))}:{a:'Realizar o ritual',f:ritual}}
const fmtClock=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
function ritual(){S.rit=1;play([{cam:[TWR.x,TWR.y]},{fn:()=>{for(let i=0;i<4;i++)setTimeout(()=>{burst(TWR.x,TWR.y,'#9775fa',50,100,.9);tone(200+i*150,900,.4,'sine',.05)},i*300)}},{wait:1300},
 {fn:()=>{const z=ZONES.find(z=>z.type==='lich'),e=spawn(z,'lich',TWR.x,TWR.y-5);burst(e.x,ecy(e),'#b197fc',60,120,1);shake=8}},['mv','Você de novo? Desta vez a torre será o seu túmulo!']],()=>{const e=en.find(e=>e.type==='lich');if(e)aggro(e)})}

// Versão do formato do save. Suba SAVEV quando um save novo tiver algo que o jogo anterior perderia ao abrir (item, habilidade,
// campo novo) e, se o formato mudar, ponha em MIGRA o passo que leva a versão anterior à nova. Um jogo antigo não abre save de
// versão mais nova: pede para atualizar. O servidor também recusa trocar um save por outro de versão menor (api/saves.js).
const SAVEV=4,MIGRA={
 // 3 -> 4: a árvore antiga vira constelação e os pontos voltam para o jogador
 3:d=>{if(Array.isArray(d.skills)&&!(d.sk&&typeof d.sk==='object')){d.skillPts=(Math.max(0,Math.floor(+d.skillPts))||0)+d.skills.reduce((a,id)=>a+(/7$/.test(id)?2:1),0);d.migr=1}delete d.skills;return d}};
const futuro=d=>!!d&&typeof d==='object'&&+d.v>SAVEV;
function migra(d){d={...d};for(let v=Math.max(3,Math.floor(+d.v)||3);v<SAVEV;v++)d=MIGRA[v](d);d.v=SAVEV;return d}
const newSave=()=>({v:SAVEV,lvl:1,xp:0,kills:0,attr:{pow:0,vit:0,wis:0,agi:0},attrPts:0,skillPts:1,sk:{base:1},eq:[null,null,null,null],outfit:'basica',outfits:['basica'],bosses:{ogre:0,lich:0},time:0,gold:0,inv:{},gp:0,q:[],qd:0,staff:'aprendiz',art:null,own:['aprendiz'],clk:480,hun:100,sed:100,son:100,agua:3,house:0,pl:{},nq:{},story:0,frag:0,hero:0,ritT:0,rit:0,toch:0,tOn:0,bk:{},bs:{},dif:'normal',lore:{},ach:{},zv:{},nec:0});
// Saves ficam separados por conta: cada conta tem seus 3 espaços no aparelho (e na nuvem). Sem conta = jogo offline.
let acct=null;try{const a=JSON.parse(localStorage.getItem('maguinho-sessao'));if(a&&a.token&&a.nome)acct=a}catch(e){}
const GKEY=i=>'maguinho-slot-'+i,SKEY=i=>acct?'maguinho-c-'+acct.nome.toLowerCase()+'-slot-'+i:GKEY(i);
function clean(d){if(!d||typeof d!=='object'||futuro(d))return null;d=migra(d);const s=newSave();const n=(v,a,b)=>Math.max(a,Math.min(b,Math.floor(+v)||0));
s.lvl=n(d.lvl,1,MAXL);s.xp=n(d.xp,0,1e7);s.kills=n(d.kills,0,1e9);s.time=Math.max(0,+d.time||0);s.attrPts=n(d.attrPts,0,999);s.skillPts=n(d.skillPts,0,999);
for(const a of ATTR)s.attr[a.k]=n(d.attr&&d.attr[a.k],0,999);
if(d.sk&&typeof d.sk==='object'){for(const k of Object.keys(d.sk))if(SKM[k])s.sk[k]=n(d.sk[k],0,MAXSK);s.sk.base=Math.max(1,s.sk.base||1);
 if(Array.isArray(d.eq))s.eq=[0,1,2,3].map(i=>{const id=d.eq[i];return SKM[id]&&id!=='base'&&s.sk[id]?id:null})}
if(d.migr)s.migr=1;
s.outfits=Array.isArray(d.outfits)?d.outfits.filter(k=>OUTFITS[k]):['basica'];if(!s.outfits.includes('basica'))s.outfits.unshift('basica');s.outfit=s.outfits.includes(d.outfit)?d.outfit:'basica';
s.bosses={ogre:n(d.bosses&&d.bosses.ogre,0,1e6),lich:n(d.bosses&&d.bosses.lich,0,1e6)};
s.gold=n(d.gold,0,1e9);s.gp=n(d.gp,0,1e6);s.qd=n(d.qd,0,1e6);if(d.inv&&typeof d.inv==='object')for(const k of Object.keys(d.inv))if(ITEMS[k]&&n(d.inv[k],0,1e6))s.inv[k]=n(d.inv[k],0,1e6);
s.own=Array.isArray(d.own)?d.own.filter(k=>STAFFS[k]||ARTS[k]):[];if(!s.own.includes('aprendiz'))s.own.unshift('aprendiz');s.staff=s.own.includes(d.staff)&&STAFFS[d.staff]?d.staff:'aprendiz';s.art=s.own.includes(d.art)&&ARTS[d.art]?d.art:null;
if(d.clk!==undefined){s.clk=Math.max(0,+d.clk||0);for(const k of ['hun','sed','son'])s[k]=d[k]===undefined?100:Math.max(0,Math.min(100,+d[k]||0));s.agua=d.agua===undefined?3:n(d.agua,0,3);s.house=d.house?1:0}
if(d.story!==undefined){s.story=n(d.story,0,6);s.frag=d.frag?1:0;s.hero=d.hero?1:0;s.ritT=Math.max(0,+d.ritT||0);s.rit=d.rit?1:0}
else if(s.bosses.lich){s.story=6;s.hero=1}else if(s.bosses.ogre){s.story=3;s.frag=1}else s.story=s.lvl>1?2:0;// saves antigos entram na história
if(d.pl&&typeof d.pl==='object')for(const k of Object.keys(d.pl))if(PLANTS[k])s.pl[k]=+d.pl[k]||0;
if(d.nq&&typeof d.nq==='object')for(const k of Object.keys(d.nq))if(NQM[k]&&d.nq[k]){const o=d.nq[k];s.nq[k]={s:n(o.s,0,2),c:n(o.c,0,999),d:n(o.d,0,1e6)}}
if(d.toch!==undefined){s.toch=Math.max(0,Math.min(600,+d.toch||0));s.tOn=d.tOn&&s.toch>0?1:0}else s.inv.tocha=(s.inv.tocha||0)+2;// saves antigos ganham 2 tochas
if(d.bk&&typeof d.bk==='object'){for(const k of Object.keys(d.bk))if(BINFO[k])s.bk[k]=n(d.bk[k],0,1e7);if(d.bs&&typeof d.bs==='object')for(const k of Object.keys(d.bs))if(BINFO[k])s.bs[k]=1}
else{for(const z of [...ZONES,...NZONES])if(z.lv<s.lvl&&z.type!=='lich'){s.bs[z.type]=1;if(z.nt)s.bs[z.nt]=1}if(s.bosses.ogre){s.bk.ogre=s.bosses.ogre;s.bs.ogre=1}if(s.bosses.lich){s.bk.lich=s.bosses.lich;s.bs.lich=1}}// saves antigos: o bestiário já conhece o que o mago provavelmente viu
s.dif=DIFS[d.dif]?d.dif:'normal';s.nec=d.nec&&s.hero?1:0;if(s.nec&&!s.outfits.includes('necro'))s.outfits.push('necro');if(!s.nec){s.outfits=s.outfits.filter(k=>k!=='necro');if(s.outfit==='necro')s.outfit='basica'}if(!s.nec)for(const k of ['esqueletos','arqueiros','fantasmas'])if(s.sk[k]){s.skillPts+=s.sk[k];delete s.sk[k]}
for(const [k,M] of [['lore',LOREM],['ach',null],['zv',null]])if(d[k]&&typeof d[k]==='object')for(const id of Object.keys(d[k]).slice(0,200))if(d[k][id]&&(!M||M[id])&&id.length<40)s[k][id]=1;
if(Array.isArray(d.q))s.q=d.q.filter(a=>a&&QM[a.id]).slice(0,MAXQ).map(a=>({id:a.id,c:n(a.c,0,999)}));return s}
// Cópia do herói como estava ao começar a última partida (chave -antes). Se o save ficar ilegível, o jogo abre por ela.
const AKEY=i=>SKEY(i)+'-antes';
function loadSlot(i){let d;try{const t=localStorage.getItem(SKEY(i));if(!t)return null;try{d=JSON.parse(t)}catch(e){}if(futuro(d))return null;return clean(d)||clean(JSON.parse(localStorage.getItem(AKEY(i))))}catch(e){return null}}
function guardaCopia(i){try{const t=localStorage.getItem(SKEY(i));if(t&&clean(JSON.parse(t)))localStorage.setItem(AKEY(i),t)}catch(e){}}
// herói salvo por uma versão mais nova do jogo, neste aparelho ou na nuvem: só abre depois de atualizar
const precisaAtualizar=i=>futuro(rawSlot(SKEY(i)))||!!(conflitos[i]&&futuro(conflitos[i].data));
// save da versão anterior vira o espaço 1
try{const old=JSON.parse(localStorage.getItem('maguinho-save-v2'));if(old&&![0,1,2].some(i=>localStorage.getItem(GKEY(i)))){const s=newSave();s.lvl=Math.max(1,Math.min(MAXL,Math.floor(old.lvl)||1));s.kills=Math.floor(old.kills)||0;s.skillPts=s.lvl;s.attrPts=(s.lvl-1)*2;localStorage.setItem(SKEY(0),JSON.stringify(s))}}catch(e){}

let S=newSave(),slotI=0,st={};
const lv=id=>S.sk[id]||0,tr=id=>tierOf(lv(id));
const dm=(L,b,c)=>(b+S.lvl*c)*st.pw*(1+.12*(L-1));
const lvCap=()=>TIERL.filter(c=>S.lvl>=c).length*3;
function recompute(){const L=S.lvl,A=S.attr,o=S.outfit,old=st.maxHp||0,oldM=st.maxMp||0,k=lv,bL=Math.max(1,k('base')),bT=tierOf(bL);
const SF=STAFFS[S.staff]||STAFFS.aprendiz,ar=S.art;
const pw=(1+A.pow*.04+L*.02+(k('chamas')+k('meteoro'))*.015)*(1+SF.dmg)*(ar==='arcano'?1.1:1),cdr=Math.min(.45,A.agi*.01+k('trovao')*.01+SF.cdr);
st={pw,cdr,
maxHp:Math.round(90+L*9+A.vit*10+k('aura')*3+k('nova')*5),maxMp:Math.round(80+L*5+A.wis*6+bL*4+SF.mp),
regen:(3+A.wis*.3+L*.08)*(1+SF.rg)*DF().mp,spd:72+A.agi*1.2+k('pulo')+k('raio')+(o==='raio'?8:0),
atk:(8+L*.85)*pw*(1+.02*(bL-1))*(bT>=1?.65:1)*(o==='fogo'?1.2:1)*(ar==='fogo'?1.15:1),atkCd:.42*(1-.03*(bL-1))/(1+k('esfera')*.02)*(o==='raio'?.85:1)*(ar==='raio'?.85:1)*(1-cdr*.5),
atkN:1+(bT>=1?1:0)+(bT>=3?1:0)+(ar==='arcano'?1:0),pierce:bT>=2?1:0,seek:bT>=3||ar==='arcano',
magnet:40,xpMul:1+k('misseis')*.02,costMul:1,dmgTaken:1-Math.min(.35,(k('escudo')+k('lanca')+k('granizo'))*.01)};
if(p){if(st.maxHp>old&&old)p.hp+=st.maxHp-old;if(st.maxMp>oldM&&oldM)p.mp+=st.maxMp-oldM;p.hp=Math.min(p.hp,st.maxHp);p.mp=Math.min(p.mp,st.maxMp)}
renderSlots();refreshDot()}
// grava no aparelho e agenda a nuvem; devolve false se o aparelho não conseguiu gravar (armazenamento cheio ou bloqueado)
let salvou=true;
function save(){if(state==='title')return true;const o={...S};delete o.migr;o.t=novaVersao(slotI);let ok=true;
 try{localStorage.setItem(SKEY(slotI),JSON.stringify(o))}catch(e){ok=false}
 if(!ok&&salvou)banner('Não deu para salvar neste aparelho',acct&&!acctOff?'O armazenamento está cheio ou bloqueado. A cópia na nuvem continua.':'O armazenamento está cheio ou bloqueado. Libere espaço para não perder o progresso.');
 salvou=ok;cloudPush(slotI,o);return ok}
// ================= contas, login e saves na nuvem =================
// A API fica na própria Vercel (maguinho/api). No APK (Capacitor) o jogo abre em https://localhost: aí chama a Vercel direto.
let cloudAt=0,cloudOk=0,cloudPend=null,acctOff=0; // cloudPend: último save que ainda não foi enviado
async function api(path,o={}){const h={'Content-Type':'application/json'};if(acct)h.Authorization='Bearer '+acct.token;
 let r;try{r=await fetch(API+path,{...o,headers:h})}catch(e){throw new Error('Sem conexão com o servidor. Tente de novo.')}
 let b={};try{b=await r.json()}catch(e){}if(r.status===401&&acct&&!(path==='conta'&&o.method==='POST'))acctOff=1;
 if(!r.ok)throw new Error(b.erro||'O servidor não respondeu ('+r.status+')');return b}
const setAcct=a=>{acct=a;try{a?localStorage.setItem('maguinho-sessao',JSON.stringify(a)):localStorage.removeItem('maguinho-sessao')}catch(e){}};
const rawSlot=(k)=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
// ---- versões: quem é mais novo não depende do relógio de cada aparelho ----
// Cada save tem uma versão (t). Ao lado do save de cada espaço fica o que este aparelho sabe da nuvem:
//   v: versões da nuvem que o save daqui já contém (as que ele baixou ou enviou) · b: a última confirmada pelo servidor
//   apagar: o herói foi apagado aqui e falta apagar na nuvem
// O servidor só troca o save se a versão que está lá for uma das conhecidas. Se for outra, um segundo aparelho avançou
// no mesmo herói: vira conflito, e o jogador escolhe qual manter na tela de título.
const MKEY=i=>SKEY(i)+'-nuvem';
const lerMeta=k=>{const m=rawSlot(k)||{};return{v:Array.isArray(m.v)?m.v.filter(Number.isFinite):[],b:m.b||0,apagar:m.apagar?1:0}};
const gravaMeta=(k,m)=>{m.v=[...new Set(m.v)].slice(-12);try{localStorage.setItem(k,JSON.stringify(m))}catch(e){}};
let ultT=0;
function novaVersao(i){return ultT=Math.max(Date.now(),ultT+1,...lerMeta(MKEY(i)).v.map(t=>t+1))}
const conflitos={}; // espaço -> {t,lvl,data} da nuvem, até o jogador escolher
const emUso=i=>state!=='title'&&i===slotI;
// envia um save; devolve a resposta do servidor ({guardado} ou {conflito,nuvem})
async function enviaSave(i,d){const k=MKEY(i),conta=acct,m=lerMeta(k),base=m.v.slice();m.v.push(d.t);gravaMeta(k,m);
 const body=JSON.stringify({slot:i,t:d.t,data:d,base}),r=await api('saves',{method:'POST',body,keepalive:body.length<6e4});
 if(r.guardado){const n=lerMeta(k);n.b=d.t;n.apagar=0;gravaMeta(k,n);if(acct===conta)cloudOk=Date.now()}
 else if(r.conflito&&acct===conta)conflitos[i]=r.nuvem;
 return r}
// manda o save da conta para a nuvem no máximo a cada 2 minutos (e na hora, ao sair do app ou voltar ao título)
async function cloudPush(i,o,now){if(!acct||acctOff)return;if(o)cloudPend={i,o};if(!cloudPend||!navigator.onLine||conflitos[cloudPend.i])return;if(!now&&Date.now()-cloudAt<120000)return;
 const {i:sl,o:d}=cloudPend,conta=acct;cloudPend=null;cloudAt=Date.now();
 try{const r=await enviaSave(sl,d);if(r.conflito&&emUso(sl))banner('Este herói avançou em outro aparelho',futuro(r.nuvem.data)?'Lá o jogo é mais novo. Volte ao título e atualize este aparelho':'Ao voltar ao título, escolha qual progresso manter')}
 catch(e){if(acct===conta&&!acctOff){cloudPend=cloudPend||{i:sl,o:d};cloudAt=Date.now()-90000}}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();cloudPush(0,null,1)}else if(state==='title')syncTitulo()});
// apaga na nuvem o herói apagado aqui. Se falhar, a marca "apagar" fica e a próxima sincronização tenta de novo.
// Se outro aparelho avançou nesse herói, ele não é apagado e volta a aparecer.
async function apagaNuvem(i){const k=MKEY(i),m=lerMeta(k),r=await api('saves?slot='+i+(m.v.length?'&base='+m.v.join(','):''),{method:'DELETE'});gravaMeta(k,{v:[],b:0,apagar:0});return r.apagado!==false}
function apagaSlot(i){try{localStorage.removeItem(SKEY(i));localStorage.removeItem(AKEY(i))}catch(e){}delete conflitos[i];if(cloudPend&&cloudPend.i===i)cloudPend=null;if(!acct)return;
 const k=MKEY(i),m=lerMeta(k),conta=acct;m.apagar=1;m.b=0;gravaMeta(k,m);
 if(!acctOff)(syncando||Promise.resolve()).catch(()=>{}).then(()=>{if(acct===conta&&lerMeta(k).apagar)return apagaNuvem(i)}).catch(()=>{})}
function baixaSave(i,c){localStorage.setItem(SKEY(i),JSON.stringify({...c.data,t:c.t}));gravaMeta(MKEY(i),{v:[c.t],b:c.t,apagar:0})}
// junta aparelho e nuvem. Um espaço que está sendo jogado nunca é trocado.
let syncando=null;
function syncAcct(){return syncando||(syncando=fazSync().finally(()=>{syncando=null}))}
async function fazSync(){const conta=acct,{slots}=await api('saves'),cs={};let down=0,up=0;
 for(const c of slots||[])if([0,1,2].includes(c.slot)&&(futuro(c.data)||clean(c.data)))cs[c.slot]=c;
 for(const i of [0,1,2]){if(acct!==conta)break;if(emUso(i))continue;let c=cs[i];const k=MKEY(i);
  if(lerMeta(k).apagar){if(await apagaNuvem(i))c=null;if(acct!==conta)break;if(emUso(i))continue}
  const l=rawSlot(SKEY(i)),m=lerMeta(k);delete conflitos[i];
  if(l&&!l.t){l.t=novaVersao(i);localStorage.setItem(SKEY(i),JSON.stringify(l))}
  if(c&&l&&c.t===l.t){gravaMeta(k,{v:[...m.v,c.t],b:c.t,apagar:0});continue}
  if(c&&(!l||l.t===m.b||(m.v.includes(c.t)&&l.t<c.t))){baixaSave(i,c);down++;continue}
  if(l&&(!c||m.v.includes(c.t))){const r=await enviaSave(i,l);if(r.guardado)up++;continue}
  if(c&&l)conflitos[i]=c}
 if(acct===conta)cloudOk=Date.now();return {down,up}}
// o jogador escolheu qual progresso manter
function resolveConflito(i,qual){const c=conflitos[i];if(!c||precisaAtualizar(i))return;
 if(qual==='nuvem')baixaSave(i,c);
 else{const k=MKEY(i),m=lerMeta(k);m.v.push(c.t);gravaMeta(k,m);const l=rawSlot(SKEY(i));if(l){l.t=novaVersao(i);localStorage.setItem(SKEY(i),JSON.stringify(l))}}
 delete conflitos[i];if(qual!=='nuvem')syncTitulo()}
// sincroniza com a tela de título aberta e redesenha só se a lista de heróis ainda estiver na tela
function syncTitulo(){if(!acct||acctOff)return Promise.resolve();
 const lista=()=>state==='title'&&titleView==='slots'&&!$('slots3').classList.contains('pick')&&!$('slots3').querySelector('.sure');
 return syncAcct().then(r=>{if(r.down)acctMsg=`${r.down} ${r.down>1?'heróis atualizados':'herói atualizado'} da nuvem.`;if(lista())renderTitle()}).catch(()=>{if(lista())renderAcctBar()})}
// toque num espaço: espera a sincronização em curso (até 4 s) para não abrir um save velho
const ESPERA=4000;
async function abreSlot(i){const conta=acct;
 if(syncando){$('slots3').classList.add('pick');$('slots3').innerHTML='<p class="difh">Buscando seu herói na nuvem…</p>';
  await Promise.race([syncando.catch(()=>{}),new Promise(ok=>setTimeout(ok,ESPERA))]);if(state!=='title'||acct!==conta||titleView!=='slots')return}
 if(precisaAtualizar(i))atualizaPick(i);else if(conflitos[i])conflitoPick(i);else if(loadSlot(i))startSlot(i);else difPick(i)}
// ---- tela de login (estilo MMO clássico) ----
let titleView=acct||localStorage.getItem('maguinho-offline')==='1'?'slots':'login',loginBusy=0;
function renderLogin(msg,err){$('login').innerHTML=`<form class="lgf" id="lgf" autocomplete="on"><div class="lgh"><span class="srv"><i class="dot" id="srvDot"></i>Servidor Massayo <b id="srvSt">conectando…</b></span></div>
<label>Conta<input id="lgU" name="username" autocomplete="username" maxlength="16" spellcheck="false" autocapitalize="off" required></label>
<label>Senha<input id="lgP" name="password" type="password" autocomplete="current-password" maxlength="72" required></label>
<p class="lgm${err?' err':''}" id="lgM">${msg||'Entre na sua conta para guardar seus heróis na nuvem e jogar em qualquer aparelho.'}</p>
<div class="lgb"><button type="submit" class="mmo" data-l="entrar">Entrar</button><button type="button" class="mmo alt" data-l="criar">Criar conta</button></div>
<div class="lgk"><button type="button" class="lgo" data-l="esqueci">Esqueci a senha</button><button type="button" class="lgo" data-l="off">Jogar offline neste aparelho</button></div></form>`;
 $('login').hidden=false;$('slotsW').hidden=true;srvPing()}
// esqueci a senha: conta + código de recuperação + senha nova
function renderRecupera(u){titleView='recupera';$('login').innerHTML=`<form class="lgf" id="lgf" autocomplete="on">
<label>Conta<input id="lgU" name="username" autocomplete="username" maxlength="16" spellcheck="false" autocapitalize="off" required></label>
<label>Código de recuperação<input id="lgC" name="codigo" autocomplete="off" maxlength="20" spellcheck="false" autocapitalize="characters" placeholder="XXXX-XXXX-XXXX" required></label>
<label class="lgw">Senha nova<input id="lgP" name="password" type="password" autocomplete="new-password" maxlength="72" required></label>
<p class="lgm" id="lgM">O código apareceu quando a conta foi criada. A senha troca e a conta sai dos outros aparelhos.</p>
<div class="lgb"><button type="submit" class="mmo" data-l="recuperar">Trocar senha</button><button type="button" class="mmo alt" data-l="voltar">Voltar</button></div></form>`;
 $('lgU').value=u||'';$('login').hidden=false;$('slotsW').hidden=true}
// gerar outro código pede a senha, para ninguém pegar a conta num aparelho emprestado
function renderNovoCodigo(){titleView='codigo';$('login').innerHTML=`<form class="lgf" id="lgf" autocomplete="on"><input name="username" autocomplete="username" value="${esc(acct.nome)}" hidden>
<label class="lgw">Senha da conta ${esc(acct.nome)}<input id="lgP" name="password" type="password" autocomplete="current-password" maxlength="72" required></label>
<p class="lgm" id="lgM">O código de recuperação troca a senha se você esquecer. Gerar um novo cancela o anterior.</p>
<div class="lgb"><button type="submit" class="mmo" data-l="codigo">Gerar código</button><button type="button" class="mmo alt" data-l="pronto">Voltar</button></div></form>`;
 $('login').hidden=false;$('slotsW').hidden=true}
function mostraCodigo(c){titleView='codigo';$('login').innerHTML=`<div class="lgf"><p class="lgm lgw">Guarde este código de recuperação. Sem ele, quem esquece a senha perde a conta. Ele só aparece agora.</p>
<output class="lgc" id="lgCod">${esc(c)}</output>
<div class="lgb"><button type="button" class="mmo" data-l="pronto">Já guardei</button><button type="button" class="mmo alt" data-l="copiar">Copiar</button></div></div>`;
 $('login').hidden=false;$('slotsW').hidden=true}
async function copiaCodigo(b){let ok=false;try{await navigator.clipboard.writeText($('lgCod').textContent);ok=true}catch(e){try{const s=getSelection();s.selectAllChildren($('lgCod'));ok=document.execCommand('copy')}catch(x){}}if(b.isConnected)b.textContent=ok?'Copiado':'Copie à mão'}
async function geraCodigo(){if(loginBusy)return;const m=$('lgM');loginBusy=1;$('login').classList.add('busy');
 try{const r=await api('conta',{method:'POST',body:JSON.stringify({acao:'codigo',usuario:acct.nome,senha:$('lgP').value})});acctMsg='';mostraCodigo(r.codigo)}
 catch(e){m.className='lgm err';m.textContent=e.message}finally{loginBusy=0;$('login').classList.remove('busy')}}
function srvPing(){const d=$('srvDot'),t=$('srvSt');if(!d)return;fetch(API+'conta',{cache:'no-store'}).then(r=>{const on=r.status===401||r.ok;d.className='dot '+(on?'on':'off');t.textContent=on?'online':'em manutenção'}).catch(()=>{d.className='dot off';t.textContent='sem conexão'})}
async function doLogin(acao){if(loginBusy)return;const u=$('lgU').value.trim(),pw=$('lgP').value,m=$('lgM');
 if(!/^[A-Za-z0-9_]{3,16}$/.test(u)){m.className='lgm err';m.textContent='O nome da conta tem de 3 a 16 letras, números ou _ (sem espaço).';return}
 if(pw.length<6){m.className='lgm err';m.textContent='A senha precisa ter pelo menos 6 caracteres.';return}
 loginBusy=1;$('login').classList.add('busy');m.className='lgm';m.textContent=acao==='criar'?'Criando sua conta…':acao==='recuperar'?'Trocando a senha…':'Entrando…';
 try{const r=await api('conta',{method:'POST',body:JSON.stringify({acao,usuario:u,senha:pw,...(acao==='recuperar'?{codigo:$('lgC').value}:{})})});
  const guest=[0,1,2].map(i=>localStorage.getItem(GKEY(i)));setAcct({nome:r.nome,token:r.token});acctOff=0;cloudPend=null;for(const i in conflitos)delete conflitos[i];
  // conta nova: os heróis que já estavam neste aparelho vão junto para ela
  let moved=0;if(r.nova)guest.forEach((g,i)=>{if(g&&!localStorage.getItem(SKEY(i))){localStorage.setItem(SKEY(i),g);moved++}});
  let sy={down:0,up:0};try{sy=await syncAcct()}catch(e){}
  titleView='slots';renderTitle();tone(500,1200,.25,'triangle',.05);
  showAcctMsg(r.nova?`Conta criada. Bem-vindo, ${r.nome}!`+(moved?` ${moved>1?'Seus heróis deste aparelho vieram':'Seu herói deste aparelho veio'} junto.`:''):`Bem-vindo de volta, ${r.nome}!`+(sy.down?` ${sy.down} ${sy.down>1?'heróis vieram':'herói veio'} da nuvem.`:'')+(r.semCodigo?' Crie um código de recuperação: sem ele, quem esquece a senha perde a conta.':''));
  if(r.codigo)mostraCodigo(r.codigo)}
 catch(e){m.className='lgm err';m.textContent=e.message}finally{loginBusy=0;$('login').classList.remove('busy')}}
$('login').addEventListener('submit',e=>{e.preventDefault();if(titleView==='codigo')geraCodigo();else doLogin(titleView==='recupera'?'recuperar':'entrar')});
$('login').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b||b.type==='submit')return;const a=b.dataset.l;
 if(a==='esqueci')renderRecupera($('lgU').value.trim());else if(a==='voltar'){titleView='login';renderTitle()}else if(a==='pronto'){titleView='slots';renderTitle()}else if(a==='copiar')copiaCodigo(b);
 else if(a==='criar')doLogin('criar');else if(a==='off'){try{localStorage.setItem('maguinho-offline','1')}catch(err){}titleView='slots';renderTitle()}});
let acctMsg='';const showAcctMsg=t=>{acctMsg=t;const el=$('acctBar');if(el)renderAcctBar()};
function renderAcctBar(){$('acctBar').innerHTML=acct?`<span>Conta <b>${esc(acct.nome)}</b>${acctOff?' · <em>sessão expirada</em>':cloudOk?' · <em>na nuvem</em>':''}</span><button class="lgo" data-a="sync">${acctOff?'Entrar de novo':'Sincronizar'}</button>${acctOff?'':'<button class="lgo" data-a="cod">Código de recuperação</button>'}<button class="lgo" data-a="out">Sair</button>${acctMsg?`<p>${esc(acctMsg)}</p>`:''}`
 :`<span>Jogando offline neste aparelho</span><button class="lgo" data-a="in">Entrar numa conta</button>`}
$('acctBar').addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a;
 if(a==='in'){try{localStorage.removeItem('maguinho-offline')}catch(err){}titleView='login';renderTitle();return}
 if(a==='cod'){renderNovoCodigo();return}
 if(a==='out'||(a==='sync'&&acctOff)){const tk=acct&&acct.token;if(a==='out'&&tk&&!acctOff)fetch(API+'conta',{method:'DELETE',headers:{Authorization:'Bearer '+tk}}).catch(()=>{});
  const nm=acct&&acct.nome;setAcct(null);acctOff=0;cloudPend=null;for(const i in conflitos)delete conflitos[i];acctMsg='';titleView='login';renderTitle();if(a==='sync'&&nm)$('lgU').value=nm;return}
 b.disabled=true;b.textContent='Sincronizando…';try{const r=await syncAcct();acctMsg=r.down||r.up?`Pronto: ${r.down} da nuvem, ${r.up} enviados.`:'Tudo em dia com a nuvem.';renderTitle()}catch(err){acctMsg=err.message;renderAcctBar()}});
// ao abrir com sessão salva, confere a conta e puxa saves mais novos sem travar a tela
addEventListener('DOMContentLoaded',()=>syncTitulo());
