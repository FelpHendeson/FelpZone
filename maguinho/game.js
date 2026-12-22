// Crônicas do Herói das Alagoas: um mago pequeno chega a Massayo (pasta e saves seguem com o nome maguinho).
{
'use strict';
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
(()=>{const im=gnd.getContext('2d').createImageData(CW,CH),D=im.data;
const K0=[70,64,58],K1=[110,102,92],K2=[50,92,58],K3=[60,106,68],K4=[70,140,170],K5=[30,78,108],K6=[84,74,52],K7=[98,88,62],K8=[140,120,96],K9=[112,86,56],K10=[36,70,46],K11=[64,112,76],K12=[180,160,90],K13=[47,90,60]; // cores do chão (fixas, para não criar um array por pixel)
const SX37=new Float32Array(CW),SX53=new Float32Array(CW),CX53=new Float32Array(CW);for(let x=WX0;x<WW;x++){SX37[x+OX]=Math.sin(x/37)*4;SX53[x+OX]=Math.sin(x/53);CX53[x+OX]=Math.cos(x/53)} // senos por coluna: o laço do chão é o que mais pesa na abertura
for(let y=WY0;y<WH;y++){const rx=riverX(y),sy=Math.sin(y/29)*4,cy=Math.cos(y/29)*4,ly=((y-830)/58)**2,ty=y>TOWN.y&&y<TOWN.y+TOWN.h,zr=ZONES.filter(q=>Math.abs(y-q.y)<=q.ry*1.35);for(let x=WX0;x<WW;x++){const j=x+OX,r=rnd(),dr=Math.abs(x-rx),ld=((x-1230)/105)**2+ly;let c,v=SX37[j]+sy*CX53[j]+cy*SX53[j],cl,z=null;
if(ty&&x>TOWN.x&&x<TOWN.x+TOWN.w)cl=Math.abs(x-720)<14||Math.abs(y-480)<14||Math.hypot(x-FX,y-FY)<50?2:1;
else if(dr<10||ld<1)cl=3;else if(dr<14||ld<1.12)cl=4;else if(onPath(x,y))cl=5;
else{for(const q of zr){if(Math.abs(x-q.x)>q.rx*1.35)continue;const d=zd(q,x,y);if(d<.88||(d<1.14&&hash2(x>>2,y>>2)<(1.14-d)/.26)){z=q;break}}cl=z?6+ZONES.indexOf(z):0}
const k=(y+OY)*CW+j,i=k*4;CL[k]=cl;VS[k]=v;
if(cl===2){const m=(x+((y/6|0)&1)*4)%8==0||y%6==0;c=m?K0:K1;v=r*10}else if(cl===1)c=r<.1?K2:K3;
else if(cl===3){c=(x*3+y*7)%41==0||((y+((x/9)|0)*3)%17==0&&r<.5)?K4:K5;v=Math.sin(y/7+x/11)*5}
else if(cl===4)c=r<.2?K6:K7;else if(cl===5)c=r<.05?K8:K9;else if(z)c=r<.12?z.g2:z.g;
else c=r<.06?K10:r<.11?K11:r<.112?K12:K13;
D[i]=c[0]+v;D[i+1]=c[1]+v;D[i+2]=c[2]+v;D[i+3]=255}}
gnd.getContext('2d').putImageData(im,0,0)})()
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
{id:'base',el:'a',n:'Orbe arcano',sh:'Ataque',ic:'orb',root:1,lv:1,dmg:[8,1.1],cost:L=>2+L*.15,
 d:'Seu ataque básico. Segure o clique (ou o botão Ataque) para atirar orbes. Cada ataque gasta um pouco de mana.',up:'+8% de dano e ataque 3% mais rápido',pas:[4,'de mana máxima'],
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
const qHave=(a)=>{const q=QM[a.id];return q.t==='kill'?a.c:Math.min(q.n,S.inv[q.m]||0)};
const qReady=a=>qHave(a)>=QM[a.id].n;
let loot=[];
function dropLoot(e){const d=DROP[e.type];if(!d)return;const put=id=>loot.push({x:e.x+R()*16-8,y:e.y-3+R()*10-5,id,b:R()*6});put(d[0]);if(e.boss)put(d[0]);if(R()<d[2])put(d[1])}
function addItem(id,n){S.inv[id]=(S.inv[id]||0)+n}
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
function eat(){if(state!=='play'||p.dead)return;const k=Object.keys(FOODS).find(k=>S.inv[k]>0);if(!k){say(p.x,p.y-24,'sem comida','#ffa94d');return}const f=FOODS[k];S.inv[k]--;if(!S.inv[k])delete S.inv[k];S.hun=Math.min(100,S.hun+f.h);S.sed=Math.min(100,S.sed+f.s);say(p.x,p.y-24,f.n,'#ffd43b');tone(300,500,.12,'triangle',.04);survHud()}
const WATERSPOT={n:'Água',a:'Encher a garrafa e beber',f:()=>{S.agua=3;S.sed=Math.min(100,S.sed+25);say(p.x,p.y-24,'Garrafa cheia!','#74c0fc');burst(p.x,p.y-4,'#74c0fc',10,30,.4);tone(400,900,.2,'sine',.04);survHud()}};
const nearWater=()=>[[0,12],[0,-12],[12,0],[-12,0],[0,0]].some(([a,b])=>isWater(p.x+a,p.y+b));
function sleep(where){if(state!=='place'&&state!=='play')return;const h=hourOf();if(S.son>80&&h>=6&&h<19){placeMsg='Você ainda não está com sono.';renderPlace();return}
if(where==='inn'){if(S.gold<INN_PRICE){placeMsg='Faltam moedas para o quarto.';renderPlace();return}S.gold-=INN_PRICE}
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
if(a==='meal'&&S.gold>=MEAL.p){S.gold-=MEAL.p;S.hun=Math.min(100,S.hun+MEAL.h);S.sed=Math.min(100,S.sed+MEAL.s);placeMsg='Delícia! Você está satisfeito.';tone(300,600,.2,'triangle',.04)}
else if(a==='buy'){const f=FOODS[t.dataset.id];if(f&&S.gold>=f.p){S.gold-=f.p;addItem(t.dataset.id,1);placeMsg=f.n+' na bolsa.';tone(1200,1800,.1,'triangle',.04)}}
else if(a==='buyt'&&S.gold>=TORCH_PRICE){S.gold-=TORCH_PRICE;addItem('tocha',1);placeMsg='Tocha na bolsa.';tone(1200,1800,.1,'triangle',.04);torchHud()}
else if(a==='sleep'){sleep('inn');return}else if(a==='sleephome'){sleep('casa');return}
else if(a==='buyhouse'&&S.gold>=HOUSE_PRICE&&!S.house){S.gold-=HOUSE_PRICE;S.house=1;placeMsg='A casa é sua! Bem-vindo ao lar.';banner('Casa comprada!','Agora você pode dormir de graça');tone(500,1500,.5,'triangle',.06)}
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
 const it=ITEMS[k];S.inv[k]--;if(!S.inv[k])delete S.inv[k];if(t==='v'){p.hp=Math.min(st.maxHp,p.hp+it.amt);burst(p.x,p.y-8,'#ff6b6b',16,40,.5)}else{p.mp=Math.min(st.maxMp,p.mp+it.amt);burst(p.x,p.y-8,'#4dabf7',16,40,.5)}
 say(p.x,p.y-24,'+'+it.amt+(t==='v'?' vida':' mana'),it.c);p.potCd=1.5;tone(600,1000,.2,'sine',.04);survHud()}
// lista de receitas
const canCraft=r=>Object.entries(r.in).every(([k,n])=>(S.inv[k]||0)>=n);
function craftHtml(sts){return `<div class="inv">${RECIPES.filter(r=>sts.includes(r.st)).map(r=>{const it=ITEMS[r.id];return `<div class="it"><i style="--c:${it.c}"></i><div><b>${esc(it.n)}</b><small>${esc(r.d)} · ${Object.entries(r.in).map(([k,n])=>`<span class="${(S.inv[k]||0)>=n?'':'miss'}">${n} ${esc(ITEMS[k].n)} (${S.inv[k]||0})</span>`).join(' + ')}</small></div><button class="sm" data-c="${r.id}" ${canCraft(r)?'':'disabled'}>${r.st==='coz'?'Cozinhar':'Preparar'}</button></div>`}).join('')}</div>`}
// minigame: pare o ponteiro na faixa verde, 3 vezes
let mg=null;
function startCraft(id,back){const r=RECIPES.find(r=>r.id===id);if(!r||!canCraft(r))return;for(const [k,n] of Object.entries(r.in)){S.inv[k]-=n;if(!S.inv[k])delete S.inv[k]}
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
function nqReady(q){const a=nqS(q.id);if(!a||a.s!==1)return false;return q.t==='kill'?a.c>=q.n:q.t==='item'?(S.inv[q.m]||0)>=q.n:q.t==='find'?a.c>=1:q.t==='visit'?[0,1,2,3].filter(i=>a.c>>i&1).length>=4:false}
function nqOpen(q){const a=nqS(q.id);if(a&&a.s===1)return false;if(a&&a.s===2&&!(q.rep&&dayOf()>a.d))return false;if(q.st&&S.story<q.st)return false;if(q.need&&!(S.nq[q.need]&&S.nq[q.need].s===2))return false;return true}
const nqOf=v=>NQ.filter(q=>q.who===v.id);
function nqMark(v){if(v.post)return'';const L=nqOf(v);return L.some(nqReady)?'✓':L.some(nqOpen)?'!':''}
function nqKill(type){for(const q of NQ){const a=nqS(q.id);if(q.t==='kill'&&q.m===type&&a&&a.s===1&&a.c<q.n){a.c++;if(a.c===q.n)banner('Pedido pronto: '+q.ti,'Volte a falar com '+NPCS.find(v=>v.id===q.who).sh)}}}
const nqHave=q=>{const a=nqS(q.id);return q.t==='kill'?Math.min(q.n,a.c):q.t==='item'?Math.min(q.n,S.inv[q.m]||0):q.t==='find'?a.c:[0,1,2,3].filter(i=>a.c>>i&1).length};
function nqHud(){return NQ.filter(q=>nqS(q.id)&&nqS(q.id).s===1).map(q=>`<li class="${nqReady(q)?'ok':''}">✦ ${esc(q.ti)} <b>${nqHave(q)}/${q.n}</b></li>`).join('')}
function talkNpc(v){v.hold=3;const L=[],who=v.post?'gd':v.id;
 if(v.post){const a=nqS('ronda'),bit=1<<'nslo'.indexOf(v.gate);if(a&&a.s===1&&!(a.c&bit)){a.c|=bit;L.push([who,'Portão '+GATEN[v.gate]+' sem novidades. Pode avisar à Capitã Jurema.']);
   const k=[0,1,2,3].filter(i=>a.c>>i&1).length;play(L,()=>{banner(k>=4?'Ronda completa':'Portão conferido: '+k+' de 4',k>=4?'Volte a falar com a Capitã Jurema':'Falta passar nos outros portões');hudInfo()});return}
  play([[who,GTALK[(v.li=(v.li??R()*5|0)+1)%GTALK.length]]]);return}
 const done=nqOf(v).find(nqReady);if(done){const a=nqS(done.id);if(done.t==='item'){S.inv[done.m]-=done.n;if(!S.inv[done.m])delete S.inv[done.m]}a.s=2;a.d=dayOf();S.gold+=done.g;gainXp(done.xp);if(done.it)addItem(done.it[0],done.it[1]);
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
Promise.all([Promise.all(names.map(k=>G('obj-'+k))),Promise.all([...Array(12).keys()].map(i=>G('chao-'+i)))]).then(([ob,ch])=>{
names.forEach((k,i)=>{if(ob[i])OBJ[k]=ob[i]});for(const o of props)if(OBJ[o.k])o.img=OBJ[o.k];
if(OBJ.lampiao)for(const l of lamps)if(l.l)l.y+=17-OBJ.lampiao.height+3;
bakeBg(ch.every(Boolean)?ch.map(c=>({w:c.width,h:c.height,d:c.getContext('2d').getImageData(0,0,c.width,c.height).data})):null)})})();
const RITUAL=180;
function ritualSpot(){if(S.story<6||dist(p.x,p.y,TWR.x,TWR.y+7)>24||en.some(e=>e.type==='lich'))return null;const left=Math.ceil(RITUAL-(S.time-S.ritT));
 return left>0?{a:'Círculo recarregando: '+fmtClock(left),f:()=>banner('O círculo ainda está fraco','Volte em '+fmtClock(left))}:{a:'Realizar o ritual',f:ritual}}
const fmtClock=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
function ritual(){S.rit=1;play([{cam:[TWR.x,TWR.y]},{fn:()=>{for(let i=0;i<4;i++)setTimeout(()=>{burst(TWR.x,TWR.y,'#9775fa',50,100,.9);tone(200+i*150,900,.4,'sine',.05)},i*300)}},{wait:1300},
 {fn:()=>{const z=ZONES.find(z=>z.type==='lich'),e=spawn(z,'lich',TWR.x,TWR.y-5);burst(e.x,ecy(e),'#b197fc',60,120,1);shake=8}},['mv','Você de novo? Desta vez a torre será o seu túmulo!']],()=>{const e=en.find(e=>e.type==='lich');if(e)aggro(e)})}

const newSave=()=>({v:4,lvl:1,xp:0,kills:0,attr:{pow:0,vit:0,wis:0,agi:0},attrPts:0,skillPts:1,sk:{base:1},eq:[null,null,null,null],outfit:'basica',outfits:['basica'],bosses:{ogre:0,lich:0},time:0,gold:0,inv:{},gp:0,q:[],qd:0,staff:'aprendiz',art:null,own:['aprendiz'],clk:480,hun:100,sed:100,son:100,agua:3,house:0,pl:{},nq:{},story:0,frag:0,hero:0,ritT:0,rit:0,toch:0,tOn:0,bk:{},bs:{},dif:'normal',lore:{},ach:{},zv:{},nec:0});
// Saves ficam separados por conta: cada conta tem seus 3 espaços no aparelho (e na nuvem). Sem conta = jogo offline.
let acct=null;try{const a=JSON.parse(localStorage.getItem('maguinho-sessao'));if(a&&a.token&&a.nome)acct=a}catch(e){}
const GKEY=i=>'maguinho-slot-'+i,SKEY=i=>acct?'maguinho-c-'+acct.nome.toLowerCase()+'-slot-'+i:GKEY(i);
function clean(d){if(!d||typeof d!=='object')return null;const s=newSave();const n=(v,a,b)=>Math.max(a,Math.min(b,Math.floor(+v)||0));
s.lvl=n(d.lvl,1,MAXL);s.xp=n(d.xp,0,1e7);s.kills=n(d.kills,0,1e9);s.time=Math.max(0,+d.time||0);s.attrPts=n(d.attrPts,0,999);s.skillPts=n(d.skillPts,0,999);
for(const a of ATTR)s.attr[a.k]=n(d.attr&&d.attr[a.k],0,999);
if(d.sk&&typeof d.sk==='object'){for(const k of Object.keys(d.sk))if(SKM[k])s.sk[k]=n(d.sk[k],0,MAXSK);s.sk.base=Math.max(1,s.sk.base||1);
 if(Array.isArray(d.eq))s.eq=[0,1,2,3].map(i=>{const id=d.eq[i];return SKM[id]&&id!=='base'&&s.sk[id]?id:null})}
else if(Array.isArray(d.skills)){s.skillPts+=d.skills.reduce((a,id)=>a+(/7$/.test(id)?2:1),0);s.migr=1}// árvore antiga: os pontos voltam para a constelação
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
function loadSlot(i){try{return clean(JSON.parse(localStorage.getItem(SKEY(i))))}catch(e){return null}}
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
atk:(8+L*.85)*pw*(1+.08*(bL-1))*(o==='fogo'?1.2:1)*(ar==='fogo'?1.15:1),atkCd:.42*(1-.03*(bL-1))/(1+k('esfera')*.02)*(o==='raio'?.85:1)*(ar==='raio'?.85:1)*(1-cdr*.5),
atkN:1+(bT>=1?1:0)+(bT>=3?1:0)+(ar==='arcano'?1:0),pierce:bT>=2?1:0,seek:bT>=3||ar==='arcano',
magnet:40,xpMul:1+k('misseis')*.02,costMul:1,dmgTaken:1-Math.min(.35,(k('escudo')+k('lanca')+k('granizo'))*.01)};
if(p){if(st.maxHp>old&&old)p.hp+=st.maxHp-old;if(st.maxMp>oldM&&oldM)p.mp+=st.maxMp-oldM;p.hp=Math.min(p.hp,st.maxHp);p.mp=Math.min(p.mp,st.maxMp)}
renderSlots();refreshDot()}
function save(){if(state==='title')return;try{const o={...S};delete o.migr;o.t=Date.now();localStorage.setItem(SKEY(slotI),JSON.stringify(o));cloudPush(slotI,o)}catch(e){}}
// ================= contas, login e saves na nuvem =================
// A API fica na própria Vercel (maguinho/api). No APK (Capacitor) o jogo abre em https://localhost: aí chama a Vercel direto.
const CAPP=!!window.Capacitor||(location.protocol==='https:'&&location.hostname==='localhost'),API=CAPP?'https://maguinho.vercel.app/api/':'/api/';
let cloudAt=0,cloudOk=0,cloudPend=null,acctOff=0;
async function api(path,o={}){const h={'Content-Type':'application/json'};if(acct)h.Authorization='Bearer '+acct.token;
 let r;try{r=await fetch(API+path,{...o,headers:h})}catch(e){throw new Error('Sem conexão com o servidor. Tente de novo.')}
 let b={};try{b=await r.json()}catch(e){}if(r.status===401&&acct&&!(path==='conta'&&o.method==='POST'))acctOff=1;
 if(!r.ok)throw new Error(b.erro||'O servidor não respondeu ('+r.status+')');return b}
const setAcct=a=>{acct=a;try{a?localStorage.setItem('maguinho-sessao',JSON.stringify(a)):localStorage.removeItem('maguinho-sessao')}catch(e){}};
// manda o save da conta para a nuvem no máximo a cada 2 minutos (e na hora, ao sair do app)
function cloudPush(i,o,now){if(!acct||acctOff)return;if(o)cloudPend={i,o};if(!cloudPend||!navigator.onLine)return;if(!now&&Date.now()-cloudAt<120000)return;
 const {i:sl,o:d}=cloudPend;cloudPend=null;cloudAt=Date.now();
 const h={'Content-Type':'application/json',Authorization:'Bearer '+acct.token};
 return fetch(API+'saves',{method:'POST',headers:h,body:JSON.stringify({slot:sl,t:d.t||Date.now(),data:d}),keepalive:true})
  .then(r=>{if(r.status===401){acctOff=1;return}if(!r.ok)throw 0;cloudOk=Date.now()}).catch(()=>{cloudPend=cloudPend||{i:sl,o:d};cloudAt=Date.now()-90000})}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state!=='title'){save();cloudPush(0,null,1)}});
const rawSlot=(k)=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
// junta aparelho e nuvem: cada espaço fica com o save mais novo; o que só o aparelho tem sobe
async function syncAcct(){const {slots}=await api('saves');const cs={};for(const c of slots||[])if([0,1,2].includes(c.slot)&&clean(c.data))cs[c.slot]=c;
 let down=0,up=0;for(const i of [0,1,2]){const l=rawSlot(SKEY(i)),c=cs[i],lt=(l&&l.t)||0;
  if(c&&c.t>lt){localStorage.setItem(SKEY(i),JSON.stringify({...c.data,t:c.t}));down++}
  else if(l&&(!c||lt>c.t)){if(!l.t){l.t=Date.now();localStorage.setItem(SKEY(i),JSON.stringify(l))}await api('saves',{method:'POST',body:JSON.stringify({slot:i,t:l.t,data:l})});up++}}
 cloudOk=Date.now();return {down,up}}
// ---- tela de login (estilo MMO clássico) ----
let titleView=acct||localStorage.getItem('maguinho-offline')==='1'?'slots':'login',loginBusy=0;
function renderLogin(msg,err){$('login').innerHTML=`<form class="lgf" id="lgf" autocomplete="on"><div class="lgh"><span class="srv"><i class="dot" id="srvDot"></i>Servidor Massayo <b id="srvSt">conectando…</b></span></div>
<label>Conta<input id="lgU" name="username" autocomplete="username" maxlength="16" spellcheck="false" autocapitalize="off" required></label>
<label>Senha<input id="lgP" name="password" type="password" autocomplete="current-password" maxlength="72" required></label>
<p class="lgm${err?' err':''}" id="lgM">${msg||'Entre na sua conta para guardar seus heróis na nuvem e jogar em qualquer aparelho.'}</p>
<div class="lgb"><button type="submit" class="mmo" data-l="entrar">Entrar</button><button type="button" class="mmo alt" data-l="criar">Criar conta</button></div>
<button type="button" class="lgo" data-l="off">Jogar offline neste aparelho</button></form>`;
 $('login').hidden=false;$('slotsW').hidden=true;srvPing()}
function srvPing(){const d=$('srvDot'),t=$('srvSt');if(!d)return;fetch(API+'conta',{cache:'no-store'}).then(r=>{const on=r.status===401||r.ok;d.className='dot '+(on?'on':'off');t.textContent=on?'online':'em manutenção'}).catch(()=>{d.className='dot off';t.textContent='sem conexão'})}
async function doLogin(acao){if(loginBusy)return;const u=$('lgU').value.trim(),pw=$('lgP').value,m=$('lgM');
 if(!/^[A-Za-z0-9_]{3,16}$/.test(u)){m.className='lgm err';m.textContent='O nome da conta tem de 3 a 16 letras, números ou _ (sem espaço).';return}
 if(pw.length<6){m.className='lgm err';m.textContent='A senha precisa ter pelo menos 6 caracteres.';return}
 loginBusy=1;$('login').classList.add('busy');m.className='lgm';m.textContent=acao==='criar'?'Criando sua conta…':'Entrando…';
 try{const r=await api('conta',{method:'POST',body:JSON.stringify({acao,usuario:u,senha:pw})});
  const guest=[0,1,2].map(i=>localStorage.getItem(GKEY(i)));setAcct({nome:r.nome,token:r.token});acctOff=0;
  // conta nova: os heróis que já estavam neste aparelho vão junto para ela
  let moved=0;if(r.nova)guest.forEach((g,i)=>{if(g&&!localStorage.getItem(SKEY(i))){localStorage.setItem(SKEY(i),g);moved++}});
  let sy={down:0,up:0};try{sy=await syncAcct()}catch(e){}
  titleView='slots';renderTitle();tone(500,1200,.25,'triangle',.05);
  showAcctMsg(r.nova?`Conta criada. Bem-vindo, ${r.nome}!`+(moved?` ${moved>1?'Seus heróis deste aparelho vieram':'Seu herói deste aparelho veio'} junto.`:''):`Bem-vindo de volta, ${r.nome}!`+(sy.down?` ${sy.down} ${sy.down>1?'heróis vieram':'herói veio'} da nuvem.`:''))}
 catch(e){m.className='lgm err';m.textContent=e.message}finally{loginBusy=0;$('login').classList.remove('busy')}}
$('login').addEventListener('submit',e=>{e.preventDefault();doLogin('entrar')});
$('login').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b||b.type==='submit')return;const a=b.dataset.l;
 if(a==='criar')doLogin('criar');else if(a==='off'){try{localStorage.setItem('maguinho-offline','1')}catch(err){}titleView='slots';renderTitle()}});
let acctMsg='';const showAcctMsg=t=>{acctMsg=t;const el=$('acctBar');if(el)renderAcctBar()};
function renderAcctBar(){$('acctBar').innerHTML=acct?`<span>Conta <b>${esc(acct.nome)}</b>${acctOff?' · <em>sessão expirada</em>':cloudOk?' · <em>na nuvem</em>':''}</span><button class="lgo" data-a="sync">${acctOff?'Entrar de novo':'Sincronizar'}</button><button class="lgo" data-a="out">Sair</button>${acctMsg?`<p>${esc(acctMsg)}</p>`:''}`
 :`<span>Jogando offline neste aparelho</span><button class="lgo" data-a="in">Entrar numa conta</button>`}
$('acctBar').addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a;
 if(a==='in'){try{localStorage.removeItem('maguinho-offline')}catch(err){}titleView='login';renderTitle();return}
 if(a==='out'||(a==='sync'&&acctOff)){const tk=acct&&acct.token;if(a==='out'&&tk&&!acctOff)fetch(API+'conta',{method:'DELETE',headers:{Authorization:'Bearer '+tk}}).catch(()=>{});
  const nm=acct&&acct.nome;setAcct(null);acctOff=0;acctMsg='';titleView='login';renderTitle();if(a==='sync'&&nm)$('lgU').value=nm;return}
 b.disabled=true;b.textContent='Sincronizando…';try{const r=await syncAcct();acctMsg=r.down||r.up?`Pronto: ${r.down} da nuvem, ${r.up} enviados.`:'Tudo em dia com a nuvem.';renderTitle()}catch(err){acctMsg=err.message;renderAcctBar()}});
// ao abrir com sessão salva, confere a conta e puxa saves mais novos sem travar a tela
if(acct)setTimeout(()=>syncAcct().then(r=>{if(state==='title'&&titleView==='slots'){if(r.down)acctMsg=`${r.down} ${r.down>1?'heróis atualizados':'herói atualizado'} da nuvem.`;renderTitle()}}).catch(()=>{if(state==='title'&&titleView==='slots')renderAcctBar()}),300);

// ================= estado da partida =================
let state='title',p=null,cd,en=[],pr=[],ep=[],gems=[],parts=[],txt=[],bolts=[],rings=[],mets=[],amb=[],zs=[],orbs=[],storms=[],waves=[],ebombs=[],vicT=0,vils=[],time=0,shake=0,area='',saveT=0;
const cam={x:FX-W/2,y:FY-H/2},aim={x:0,y:0},mouse={x:W/2,y:H/2,down:false},keys={},joy={x:0,y:0};
const touchMode=matchMedia('(pointer:coarse)').matches||/[?&]toque\b/.test(location.search);if(touchMode)document.body.classList.add('tm');
let atkHeld=false,aimInd=null;
function renderSlots(){$('slots').innerHTML=S.eq.map((id,i)=>{const s=id&&SKM[id];return `<div class="slot${s?'':' lk'}" id="s_${i}" style="--c:${s?EL[s.el].c:'#4d5b5a'}"><b>${padOn?(L=>[L.X,L.Y,L.LB,L.RB][i])(PL()):SLOTK[i]}</b><small>${s?s.sh:'vazio'}</small><div class="cd"></div></div>`}).join('');
for(const b of TBS){if(b.dataset.k==='fb'||b.dataset.k==='dg')continue;const s=SKM[S.eq[+b.dataset.k]];b.hidden=!s;if(s){b.style.setProperty('--c',EL[s.el].c);b.querySelector('span').textContent=s.sh}}}
function newRun(){p={x:FX+30,y:FY+6,hp:1,mp:1,inv:1,face:1,orb:'#9775fa',dead:0,dx:1,dy:0,chain2:0,bn:0,sh:0,shT:0,aura:0,auT:0};
cd={};loot=[];spot=null;en=[];pr=[];ep=[];gems=[];parts=[];txt=[];bolts=[];rings=[];mets=[];amb=[];zs=[];orbs=[];storms=[];waves=[];ebombs=[];vicT=0;area='';bq.length=0;bT=0;fxReset();
vils=initVillage();
for(const z of [...ZONES,...NZONES]){z.t=0;for(let i=0;i<zmax(z);i++)spawn(z,ztype(z))}}
const ztype=z=>isNight()&&z.nt?z.nt:z.type,zmax=z=>z.type==='lich'?(S.story===4||S.rit?1:0):z.night?(isNight()?z.max:0):(!isNight()&&z.dmax?z.dmax:z.max);
// ================= ajudantes =================
const ecy=e=>e.y-e.h/2;
const rectSlow=(x,y)=>solids.some(s=>x>s.x-4&&x<s.x+s.w+4&&y>s.y-2&&y<s.y+s.h+2);
// rectAt é chamado por monstro a cada quadro (desvio de obstáculos): guarda o resultado numa grade de 3 px (0 = não sabe, 1 = livre, 2 = sólido)
const RG=3,RGW=Math.ceil(CW/RG),RGH=Math.ceil(CH/RG);let rgrid=null,rgN=-1;
const rectAt=(x,y)=>{const i=((x-WX0)/RG)|0,j=((y-WY0)/RG)|0;if(i<0||j<0||i>=RGW||j>=RGH)return rectSlow(x,y);if(rgN!==solids.length){rgrid=new Uint8Array(RGW*RGH);rgN=solids.length}const k=j*RGW+i;let v=rgrid[k];if(!v){v=rectSlow(i*RG+WX0+RG/2,j*RG+WY0+RG/2)?2:1;rgrid[k]=v}return v===2};
const barrierAt=(x,y)=>S.story<4&&ZONES.some(z=>z.lock&&dist(x,y,z.x,z.y)<z.r+10);
const solidAt=(x,y)=>rectAt(x,y)||isWater(x,y)||barrierAt(x,y);
function burst(x,y,col,n,sp,life){if(!OPC.fx)n=Math.ceil(n/3);for(let i=0;i<n;i++){const a=R()*6.28,s=R()*(sp||60);parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:(life||.5)*(.5+R()*.5),max:life||.5,col,sz:R()<.3?2:1})}}
function say(x,y,t,col){txt.push({x,y,t,col:col||'#fff',life:.8})}
const bq=[];let bT=0;
function banner(t,s){if(bq.length&&bq[bq.length-1][0]===t)return;bq.push([t,s])}
function tickBanner(dt){if(bT>0){bT-=dt;if(bT<=.3)$('banner').classList.remove('on');if(bT>0)return}if(!bq.length)return;const [t,s]=bq.shift(),b=$('banner');b.textContent=t;if(s){const m=document.createElement('small');m.textContent=s;b.append(m)}b.classList.add('on');bT=2.4}
function zrand(z,k){for(let i=0;i<24;i++){const a=R()*6.28,d=Math.sqrt(R())*k,x=z.x+Math.cos(a)*d*z.rx,y=z.y+Math.sin(a)*d*z.ry;if(zd(z,x,y)<k&&!isWater(x,y)&&!nearTown(x,y)&&!rectAt(x,y)&&x>WX0+8&&x<WW-8&&y>WY0+20&&y<WH-6)return[x,y]}return[z.x,z.y]}
function spawn(z,type,x,y){type=type||z.type;const T=TYPES[type];let hm=null;if(x===undefined){let k=0;const N=z.nests||[];do{if(N.length&&(T.boss||R()<.65||k>7)){hm=N[R()*N.length|0];const a=R()*6.28,d=T.boss?0:R()*(hm[3]||30);x=hm[0]+Math.cos(a)*d;y=hm[1]+Math.abs(Math.sin(a))*d*.7}else{hm=null;[x,y]=zrand(z,z.night||type==='bat'?1.3:1.2)}}while(!T.boss&&((p&&dist(x,y,p.x,p.y)<110)||isWater(x,y))&&++k<12)}
if(hm&&p&&vis(x,y,10))burst(x,y-4,'#868e96',8,30,.5);const e={type,z,hm:hm||(z.nests&&z.nests.length?z.nests.reduce((a,b)=>dist(x,y,a[0],a[1])<dist(x,y,b[0],b[1])?a:b):[z.x,z.y]),x,y,hp:T.hp*lvM(z,T)*DF().hp,max:T.hp*lvM(z,T)*DF().hp,spd:T.spd*(T.boss?1:(DF().spd||1)),dmg:T.dmg*(T.boss||T.fixed?1:1+.07*((z.lv||1)-1)),xp:T.xp,col:T.col,boss:T.boss,sc:T.sc,h:SP[type].height*T.sc,r:(SPW[type]||SP[type].width)*T.sc/2-1,t:R()*9,hit:0,fz:0,slow:0,cd:1.5+R()*2,mode:'idle',tx:x,ty:y,wt:R()*3};en.push(e);return e}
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
function hurt(e,d,col,nk){if(e.dead)return;d*=(S.hun<25?.85:1)*((S.bk[e.type]||0)>=BK[2]?1.1:1);if(e.mode==='ret'){say(e.x,ecy(e)-6,'imune','#adb5bd');return}aggro(e);if(e.type==='lich'&&en.some(o=>o.type==='pylon'&&!o.dead)){if(R()<.3)say(e.x,ecy(e)-10,'escudo','#d0bfff');return}if(e.boss){const m=bossMul(e);d*=m;if(m>1&&R()<.15)say(e.x,ecy(e)-14,'crítico!','#ffe066')}e.hp-=d;e.hit=.09;hitFx(e,col);if(!nk&&!e.boss&&e.type!=='pylon')knock(e,TYPES[e.type].kb||120);say(e.x+(R()*6-3),ecy(e)-6,Math.round(d),col);
if(e.hp<=0)kill(e)}
function kill(e){e.dead=1;burst(e.x,ecy(e),e.col,e.boss?70:12,e.boss?130:50);tone(e.boss?120:300,e.boss?40:80,e.boss?.6:.15,'square',.04);if(e.minion)return;
 if(S.outfit==='necro'&&S.nec&&!e.boss&&!p.room&&dist(e.x,e.y,p.x,p.y)<140&&R()<.2){const L=Math.max(1,lv('esqueletos'));summon('sk',1,L,{life:10+L*.5,dmg:dm(L,10,1)*necMul()*.8});const a=al[al.length-1];if(a){a.x=e.x;a.y=e.y}say(e.x,e.y-18,'levanta!','#69db7c')}
S.kills++;$('kills').textContent=S.kills;bestKill(e.type);dropLoot(e);questKill(e.type);hudInfo();const df=S.lvl-((e.z&&e.z.lv)||1),xpP=df<=3?1:Math.max(.1,1-.2*(df-3));if(xpP<1&&!xpWarn){xpWarn=1;banner('Pouca experiência aqui','Monstros bem abaixo do seu nível ensinam pouco: procure habitats mais perigosos no mapa (M)')}let n=Math.round(e.xp*st.xpMul*DF().xp*xpP);while(n>=25){gems.push({x:e.x+R()*24-12,y:e.y-3+R()*12-6,v:25});n-=25}while(n>=5){gems.push({x:e.x+R()*16-8,y:e.y-3+R()*8-4,v:5});n-=5}while(n-->0)gems.push({x:e.x+R()*10-5,y:e.y-3+R()*6-3,v:1});
if(e.boss){shake=9;const k=e.type,first=!S.bosses[k];S.bosses[k]++;e.z.t=e.z.resp||7;
if(k==='ogre'){banner('Ogro derrotado!',first?'+2 pontos de habilidade':'Ele volta ao covil daqui a pouco');if(first)S.skillPts+=2;unlockOutfit('fogo');waves=[];ebombs=[];if(S.story===3&&!S.frag){S.frag=1;banner('Fragmento do selo','Leve ao prefeito na praça de Massayo');hudInfo()}}
if(k==='lich'){for(const m of en)if(m.minion&&!m.dead){m.dead=1;burst(m.x,ecy(m),'#b197fc',10,40)}banner('Ladislau caiu!',first?'+3 pontos de habilidade':'O círculo da torre vai se recarregar');if(first)S.skillPts+=3;else if(!S.own.includes('necro')){S.own.push('necro');setTimeout(()=>banner('Relíquia de Ladislau','O amuleto do arquimago caiu no círculo. Equipe em Menu > Equipamento'),1600)}unlockOutfit('raio');ep=[];ebombs=[];S.ritT=S.time;S.rit=0;if(S.story<6)vicT=2.5}
refreshDot();save()}}
function nearest(x,y,max,skip){let b=null,bd=max;for(const e of en){if(e.dead||e.mode==='ret'||(skip&&skip.has(e)))continue;const d=dist(x,y,e.x,ecy(e));if(d<bd){bd=d;b=e}}return b}
let hitLog=null; // só os testes: soma o dano recebido por origem (contato, projétil, área, onda)
function hit(d,src,ex,ey){if(p.dgI>0&&!p.dead){dodged();return}if(p.inv>0||p.dead||state!=='play')return;if(hitLog){const k=src||'outro';hitLog[k]=(hitLog[k]||0)+d*st.dmgTaken*DF().dmg*1.35}d*=st.dmgTaken*DF().dmg*1.35;p.inv=DF().inv;
if(p.sh>0){const a=Math.min(p.sh,d);p.sh-=a;d-=a;burst(p.x,p.y-7,'#d0bfff',10,50,.3);tone(900,600,.1,'triangle',.04);if(p.sh<=0)shBreak();if(d<=0)return}
p.hp-=d;shake=4;p.hurtT=.25;burst(p.x,p.y-7,'#ff5c5c',14,60,.4);tone(200,90,.2,'square',.06);
if(ex!=null){const a=Math.atan2(p.y-ey,p.x-ex),k=src==='golpe'?10:4;for(let i=k;i>0;i-=2){const nx=p.x+Math.cos(a)*i,ny=p.y+Math.sin(a)*i;if(!solidAt(nx,ny)){p.x=nx;p.y=ny;break}}}
if(src==='golpe'||d>=st.maxHp*.12)hstop=Math.max(hstop,.07)}
function shBreak(){p.sh=0;p.shT=0;if(!p.shB)return;rings.push({x:p.x,y:p.y-6,r:4,max:60,life:.4,col:'208,191,255'});
for(const e of en)if(!e.dead&&dist(p.x,p.y,e.x,e.y)<60){hurt(e,dm(lv('escudo'),14,1.2),'#d0bfff');if(!e.boss){const a=Math.atan2(e.y-p.y,e.x-p.x);e.x+=Math.cos(a)*28;e.y+=Math.sin(a)*28}}noise(.3,.12,2500)}
function ignite(e,d){if(e.dead)return;e.burn=2;e.bd=Math.max(e.bd||0,d*.3)}
// ================= magias =================
function aimDir(v){if(v&&(v.x||v.y)){const l=Math.hypot(v.x,v.y);return[v.x/l,v.y/l]}const dx=aim.x-p.x,dy=aim.y-(p.y-8),l=Math.hypot(dx,dy)||1;return[dx/l,dy/l]}
function baseO(){const ar=S.art;return ar?{fogo:{c1:'#ffd43b',c2:'#ff6b1a',spd:200},gelo:{c1:'#f1f9ff',c2:'#74c0fc',spd:190,slow:1},raio:{c1:'#fff9db',c2:'#ffe066',spd:290},arcano:{c1:'#f3d9fa',c2:'#be4bdb',spd:220},necro:{c1:'#d3f9d8',c2:'#69db7c',spd:210}}[ar]:OUTFITS[S.outfit].shot}
function shot(a,o){pr.push(Object.assign({x:p.x+Math.cos(a)*8,y:p.y-8+Math.sin(a)*8,vx:Math.cos(a)*(o.spd||200),vy:Math.sin(a)*(o.spd||200),pierce:0,life:1.1,hits:new Set()},o))}
const CAST={
esqueletos(L){const T=tierOf(L),x=S.art==='necro'?1:0;summon('sk',2+(T>=1)+(T>=2)+x,L,{life:15+L*.6,dmg:dm(L,10,1)*necMul(),boom:T>=2});if(T>=3)summon('cav',1,L,{life:15+L*.6,dmg:dm(L,10,1)*necMul()*2.2})},
arqueiros(L){const T=tierOf(L),x=S.art==='necro'?1:0;summon('arq',1+(T>=1)+(T>=3?2:0)+x,L,{life:16+L*.6,dmg:dm(L,8,.8)*necMul(),burn:T>=2})},
fantasmas(L){const T=tierOf(L),x=S.art==='necro'?1:0;summon('gh',2+(T>=1)+x,L,{life:12+L*.5,dmg:dm(L,7,.7)*necMul(),heal:T>=2,boom:T>=3})},
base(L){const ar=S.art,o=baseO(),a0=Math.atan2(aim.y-(p.y-8),aim.x-p.x),T=tierOf(L);for(let i=0;i<st.atkN;i++)shot(a0+(i-(st.atkN-1)/2)*.16,{spd:o.spd,dmg:st.atk,pierce:st.pierce,c1:o.c1,c2:o.c2,slow:o.slow,basic:1,big:S.outfit==='fogo'||ar==='fogo'||T>=2,seek:st.seek?1:0,burn:ar==='fogo',frz:ar==='gelo',zap:ar==='raio',mana:ar==='arcano'?1:0,leech:ar==='necro'||S.outfit==='necro'?1:0,spark:T>=3?TIERC[3]:0});
 p.orb=o.c2;tone(S.outfit==='raio'?900:520,180,.09,S.outfit==='gelo'?'triangle':'sawtooth',.022)},
pulo(L,v){const T=tierOf(L),x0=p.x,y0=p.y;blink(v,70+L*3);p.inv=Math.max(p.inv,T>=1?.8:.35);if(T>=2)arcBoom(x0,y0,L);if(T>=3)arcBoom(p.x,p.y,L)},
misseis(L){const T=tierOf(L),n=3+(T>=1)+(T>=2)+(T>=3?2:0),a0=Math.atan2(aim.y-(p.y-8),aim.x-p.x);for(let i=0;i<n;i++)shot(a0+(i-(n-1)/2)*.45,{spd:T>=2?190:150,dmg:dm(L,9,.9),life:2.2,c1:'#f3d9fa',c2:'#be4bdb',seek:2});p.orb='#be4bdb';tone(700,1300,.18,'sine',.04)},
escudo(L){const T=tierOf(L);p.sh=30+L*12+S.lvl*3;p.shT=T>=1?8:5;p.shB=T>=2;p.shM=T>=3;p.orb='#d0bfff';burst(p.x,p.y-7,'#d0bfff',24,50,.5);tone(400,800,.3,'sine',.05)},
chamas(L,v){const T=tierOf(L),n=3+(T>=1?2:0),[dx,dy]=aimDir(v),a0=Math.atan2(dy,dx);for(let i=0;i<n;i++)shot(a0+(i-(n-1)/2)*(.7/(n-1)),{spd:170,life:.38,dmg:dm(L,11,1.1),pierce:T>=3?9:0,burn:T>=2,c1:'#ffd43b',c2:'#ff6b1a',big:1,flame:1});p.orb='#ff6b1a';noise(.25,.1,1500)},
meteoro(L){const T=tierOf(L),m={x:aim.x,y:aim.y,t:.65,r:40+L*1.2+(T>=1?14:0),dmg:dm(L,55,5),fire:T>=2};mets.push(m);if(T>=3)mets.push({...m,x:m.x+R()*30-15,y:m.y+R()*20-10,t:1.25});p.orb='#ff6b6b';tone(200,600,.5,'sine',.04)},
aura(L){const T=tierOf(L);p.aura=5+L*.25;p.auT=0;p.auR=34+(T>=1?12:0);p.auD=dm(L,5,.5);p.auB=T>=2;p.auH=T>=3;p.orb='#ff8a2b';tone(180,500,.4,'sawtooth',.04)},
nova(L){const T=tierOf(L),R0=(55+L*1.5+(T>=1?16:0))*(S.outfit==='gelo'?1.2:1),d=dm(L,16,1.5),fz=1.6+(T>=3?1.2:0);rings.push({x:p.x,y:p.y-6,r:4,max:R0,life:.4});
 for(const e of en)if(dist(p.x,p.y-6,e.x,ecy(e))<R0+e.r){hurt(e,d,'#a5d8ff');if(!e.boss||T>=3||R()<.5)e.fz=e.boss?fz*.4:fz}
 if(T>=2)for(let i=0;i<8;i++){const a=i/8*6.28;pr.push({x:p.x,y:p.y-6,vx:Math.cos(a)*170,vy:Math.sin(a)*170,dmg:d*.5,pierce:1,life:.6,hits:new Set(),c1:'#f1f9ff',c2:'#74c0fc',slow:1})}
 burst(p.x,p.y-6,'#a5d8ff',40,R0*2.2,.45);p.orb='#74c0fc';tone(1400,300,.35,'triangle',.05);noise(.3,.08,3000)},
lanca(L,v){const T=tierOf(L),[dx,dy]=aimDir(v);shot(Math.atan2(dy,dx),{spd:260,life:.9,dmg:dm(L,20,2),pierce:2+(T>=1?2:0)+(L>>2),slow:1,fz:T>=2?.8:0,shat:T>=3,lance:1,c1:'#f1f9ff',c2:'#4dabf7'});p.orb='#4dabf7';tone(1600,700,.15,'triangle',.04)},
granizo(L){const T=tierOf(L);zs.push({kind:'hail',x:aim.x,y:aim.y,r:40+(T>=1?12:0),t:T>=2?4.5:3,int:.3,tick:0,dmg:dm(L,4,.45),slow:1,fzEnd:T>=3,col:'#a5d8ff'});p.orb='#a5d8ff';noise(.5,.06,4000)},
raio(L){const T=tierOf(L),n=3+(T>=1?2:0)+(T>=2?2:0)+(S.outfit==='raio'?1:0),r=170+(T>=2?40:0),jr=T>=2?110:90,d=dm(L,18,1.6),t=pickTgt(r,aimA);if(!t)say(p.x,p.y-24,'nenhum alvo no alcance','#ffe066');if(!t)return false;
 chain(p.x,p.y-10,t,n,d,jr);p.orb='#ffe066';if(T>=3)p.chain2={t:.3,n,d:d*.8,r,jr}},
esfera(L,v){const T=tierOf(L),[dx,dy]=aimDir(v);orbs.push({x:p.x+dx*8,y:p.y-8+dy*8,vx:dx*55,vy:dy*55,life:3+(T>=1?1.5:0),int:T>=2?.2:.35,tick:0,dmg:dm(L,6,.6),boom:T>=3});p.orb='#ffe066';tone(300,900,.3,'square',.03)},
trovao(L){const T=tierOf(L);storms.push({n:5+(T>=1?2:0)+(T>=2?2:0)+(T>=3?3:0),int:.22,t:0,R:T>=2?150:120,dmg:dm(L,20,1.8),stun:T>=3});p.orb='#ffe066';noise(.6,.08,800)}};
function arcBoom(x,y,L){rings.push({x,y:y-6,r:4,max:40,life:.35,col:'208,191,255'});for(const e of en)if(!e.dead&&dist(x,y-6,e.x,ecy(e))<40+e.r)hurt(e,dm(L,14,1.2),'#d0bfff');burst(x,y-6,'#d0bfff',24,70,.4)}
function chain(x0,y0,first,n,dmg,jr){let cur=first;const hitS=new Set(),pts=[[x0,y0]];for(let i=0;i<n&&cur;i++){hitS.add(cur);pts.push([cur.x,ecy(cur)]);hurt(cur,dmg,'#ffe066');burst(cur.x,ecy(cur),'#fff3bf',6,40,.3);cur=nearest(cur.x,ecy(cur),jr,hitS);dmg*=.92}bolts.push({pts,life:.22});shake=Math.max(shake,2);noise(.25,.14,5000);tone(900,200,.2,'square',.03)}
function moveDir(){return[joy.x||((keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)),joy.y||((keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0))]}
function pulDir(v){let [dx,dy]=v&&(v.x||v.y)?[v.x,v.y]:moveDir();if(!dx&&!dy){if(touchMode){dx=p.face;dy=0}else{dx=aim.x-p.x;dy=aim.y-p.y}}const l=Math.hypot(dx,dy)||1;return[dx/l,dy/l]}
function blink(v,D){const [dx,dy]=pulDir(v),l=1;burst(p.x,p.y-6,'#d0bfff',18,50,.4);
let d=D||70,nx,ny;do{nx=Math.max(WX0+8,Math.min(WW-8,p.x+dx/l*d));ny=Math.max(WY0+18,Math.min(WH-4,p.y+dy/l*d));d-=6}while(solidAt(nx,ny)&&d>0);if(d>0){p.x=nx;p.y=ny}
burst(p.x,p.y-6,'#d0bfff',18,50,.4);tone(300,1200,.15,'sine',.05)}
// ===== esquiva: rolamento curto de qualquer mago, sem mana =====
// Curta, frequente e defensiva: colide com obstáculos e água. O Pulo arcano é o oposto: vai longe, atravessa rio,
// pedras e fileiras de monstros e tem explosões nos níveis altos. Esquiva perfeita (golpe evitado no meio do rolamento) devolve mana.
const DG={d:40,t:.22,i:.2,cd:1,mp:6},DGS={cost:()=>0};
function dodgeDir(){let [dx,dy]=moveDir();if(!dx&&!dy){const t=nearest(p.x,p.y-7,120);if(t){dx=p.x-t.x;dy=p.y-7-ecy(t)}else{dx=p.x-aim.x;dy=p.y-8-aim.y}}const l=Math.hypot(dx,dy)||1;return[dx/l,dy/l]}
function dodge(){if(state!=='play'||!p||p.dead||p.room||p.dg)return;if((cd.dodge||0)>0){deny('dodge','esquiva em '+cd.dodge.toFixed(1)+' s','#ced4da');return}
 const [dx,dy]=dodgeDir();p.dg={t:0,vx:dx*DG.d/DG.t,vy:dy*DG.d/DG.t,rot:dx<0?-1:1,perf:0};p.dgI=DG.i;cd.dodge=DG.cd;p.dgF=0;pend=null;aimInd=null;
 burst(p.x,p.y-2,'#c9b99f',8,35,.35);tone(240,120,.12,'triangle',.03)}
function dodged(){const g=p.dg||p.dgL;if(g&&!g.perf){g.perf=1;p.mp=Math.min(st.maxMp,p.mp+DG.mp);say(p.x,p.y-24,'esquivou!','#ffe066');burst(p.x,p.y-8,'#fff3bf',10,40,.35);tone(900,1500,.12,'triangle',.04)}}
function drawDodge(){if(!p||p.dead||p.room)return;const c=cd.dodge||0;
 if(c>0){cx.strokeStyle='#ffffff40';cx.lineWidth=1;cx.beginPath();cx.ellipse(p.x,p.y,8,3,0,-Math.PI/2,-Math.PI/2+6.283*(1-c/DG.cd));cx.stroke()}
 else if(p.dgF>0){cx.strokeStyle=`rgba(255,224,102,${p.dgF/.3})`;cx.lineWidth=1;cx.beginPath();cx.ellipse(p.x,p.y,8+(.3-p.dgF)*14,3+(.3-p.dgF)*5,0,0,7);cx.stroke()}}
// ===== mira: alcance de cada ataque, prévia e escolha do alvo =====
let hstop=0;// pausa curtinha no golpe forte (impacto)
const PTR=150;let aimA=null,pend=null,atkV=null,quick=(()=>{try{return localStorage.getItem('maguinho-mira')==='1'}catch(e){return false}})();
function reach(id){const L=Math.max(1,lv(id)),T=tierOf(L);switch(id){
case 'base':return{k:'dir',r:Math.round(baseO().spd*1.1)};case 'pulo':return{k:'jump',r:70+L*3};case 'misseis':return{k:'dir',r:170};
case 'escudo':return{k:'self',r:13};case 'chamas':return{k:'cone',r:65,w:.4};case 'meteoro':return{k:'pt',r:PTR,a:40+L*1.2+(T>=1?14:0)};
case 'aura':return{k:'self',r:34+(T>=1?12:0)};case 'nova':return{k:'self',r:(55+L*1.5+(T>=1?16:0))*(S.outfit==='gelo'?1.2:1)};
case 'lanca':return{k:'dir',r:234};case 'granizo':return{k:'pt',r:PTR,a:40+(T>=1?12:0)};case 'raio':return{k:'tgt',r:170+(T>=2?40:0)};
case 'esfera':return{k:'dir',r:Math.round(55*(3+(T>=1?1.5:0)))};case 'trovao':return{k:'self',r:T>=2?150:120}}return{k:'self',r:20}}
// ponto mirado: arrastando o dedo (v), com o mouse, ou o monstro mais perto (toque sem arrastar)
function aimFor(id,v){const R0=reach(id),pt=R0.k==='pt',oy=p.y-8;
if(v&&(v.x||v.y)){const l=Math.hypot(v.x,v.y),m=Math.min(1,l);return pt?{x:p.x+v.x/l*m*R0.r,y:p.y+v.y/l*m*R0.r,man:1}:{x:p.x+v.x/l*R0.r,y:oy+v.y/l*R0.r,man:1}}
if(!touchMode&&!padOn){let x=mouse.x+cam.x,y=mouse.y+cam.y;if(pt){const dx=x-p.x,dy=y-p.y,l=Math.hypot(dx,dy);if(l>R0.r){x=p.x+dx/l*R0.r;y=p.y+dy/l*R0.r}}return{x,y,man:1}}
const t=nearest(p.x,p.y,pt?R0.r+30:R0.k==='tgt'?R0.r:170);if(t)return{x:t.x,y:pt?t.y:ecy(t),t};
return pt?{x:p.x+p.dx*60,y:p.y+p.dy*60}:{x:p.x+p.dx*R0.r,y:oy+p.dy*R0.r}}
function pickTgt(r,A){if(!A||!A.man)return nearest(p.x,p.y,r);let b=null,bd=1e9;for(const e of en){if(e.dead||e.mode==='ret'||dist(p.x,p.y,e.x,ecy(e))>r+e.r)continue;const d=dist(A.x,A.y,e.x,ecy(e));if(d<bd){bd=d;b=e}}return b}
function drawAim(){if(!p||p.dead||state!=='play')return;let id=null,v=null;
if(touchMode||padOn){if(!aimInd)return;id=aimInd.id;v=aimInd.v}else if(pend)id=pend.id;else if(mouse.down)id='base';
if(!id||!SKM[id]||!lv(id))return;const R0=reach(id),A=aimFor(id,v),col=EL[SKM[id].el].c,ox=p.x,oy=p.y-8;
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
function tryCast(id,v){if(state!=='play'||p.dead||p.room||!id||p.dg)return;const s=SKM[id],L=lv(id);if(!s||!L)return;
if((cd[id]||0)>0){if(id!=='base')deny(id,'recarga '+(cd[id]<1?cd[id].toFixed(1):Math.ceil(cd[id]))+' s','#ced4da');return}
const cost=s.cost?s.cost(L)*st.costMul:0;
if(p.mp<cost){deny(id,'sem mana','#74c0fc');cd[id]=.4;return}
aimA=aimFor(id,v);aim.x=aimA.x;aim.y=aimA.y;
if(CAST[id](L,v)===false)return;p.atkT=time+.25;p.mp-=cost;cd[id]=id==='base'?st.atkCd:s.cd(L)*(1-st.cdr)}
const cdMax=id=>id==='dodge'?DG.cd:id==='base'?st.atkCd:SKM[id].cd(lv(id))*(1-st.cdr);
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

// ================= atualização =================
function wander(e,dt){const Z=e.z;let s=e.spd*.4,vx=0,vy=0;e.wt-=dt;if(e.wt<=0){const h=e.hm,roost=e.type==='bat'&&!isNight();if(e.boss||roost||R()<.5){const a=R()*6.28,r=R()*(e.boss?Z.r*.5:roost?26:60);e.tx=h[0]+Math.cos(a)*r;e.ty=h[1]+Math.abs(Math.sin(a))*r*.7+(roost?4:0)}else[e.tx,e.ty]=zrand(Z,Z.night||e.type==='bat'?1.3:1.15);e.wt=2+R()*4}
const td=dist(e.x,e.y,e.tx,e.ty);if(td>3){vx=(e.tx-e.x)/td;vy=(e.ty-e.y)/td}return[vx,vy,s]}
function update(dt){
time+=dt;S.time+=dt;
const town=inTown(p.x,p.y)||!!p.room;
if(p.dead>0){p.dead-=dt;if(p.dead<=0){p.dead=0;p.x=FX+30;p.y=FY+6;p.hp=st.maxHp;p.mp=st.maxMp;p.inv=1.5;S.hun=Math.max(S.hun,40);S.sed=Math.max(S.sed,40);S.son=Math.max(S.son,30);survHud();{const D=DF();banner('Você acordou na cidade',(D.die>=1?'Perdeu a experiência do nível':D.die>=.5?'Perdeu metade da experiência do nível':'Perdeu um quarto da experiência do nível')+(dLoss?' e '+dLoss+' moedas':''))}save()}}
else{let [mx,my]=moveDir();const ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml}
const sm=survMul();if(p.dgI>0)p.dgI-=dt;if(p.dgF>0)p.dgF-=dt;if(p.dgW&&!(cd.dodge>0)){p.dgW=0;p.dgF=.3}
if(p.dg){const g=p.dg;g.t+=dt;const nx=Math.max(WX0+8,Math.min(WW-8,p.x+g.vx*dt)),ny=Math.max(WY0+18,Math.min(WH-4,p.y+g.vy*dt));if(!solidAt(nx,p.y))p.x=nx;if(!solidAt(p.x,ny))p.y=ny;
 if(R()<dt*40)parts.push({x:p.x+R()*6-3,y:p.y-1,vx:-g.vx*.15,vy:-8-R()*8,life:.3,max:.3,col:'#a89a80',sz:1});if(g.t>=DG.t){p.dgL=g;p.dg=null;p.dgW=1;setTimeout(()=>{if(p&&p.dgL===g)p.dgL=null},150)}p.moving=1}
else{const spd=st.spd*sm.spd,nx=Math.max(WX0+8,Math.min(WW-8,p.x+mx*spd*dt)),ny=Math.max(WY0+18,Math.min((p.room?WH+RH:WH)-4,p.y+my*spd*dt));
if(!solidAt(nx,p.y))p.x=nx;else if(barrierAt(nx,p.y))bump();if(!solidAt(p.x,ny))p.y=ny;else if(barrierAt(p.x,ny))bump();p.moving=ml>.1;if(ml>.1){p.dx=mx/ml;p.dy=my/ml}}
if(touchMode||padOn){const A=aimInd?aimFor(aimInd.id,aimInd.v):atkV?aimFor('base',atkV):null;if(A){aim.x=A.x;aim.y=A.y}else{const t=nearest(p.x,p.y,170);if(t){aim.x=t.x;aim.y=ecy(t)}else{aim.x=p.x+p.dx*60;aim.y=p.y-8+p.dy*60}}}else{aim.x=mouse.x+cam.x;aim.y=mouse.y+cam.y}
p.face=Math.abs(aim.x-p.x)<1?p.face:aim.x<p.x?-1:1;
survTick(dt);p.mp=Math.min(st.maxMp,p.mp+st.regen*(town?3:1)*(p.sh>0&&p.shM?3:1)*sm.mp*dt);if(town&&S.hun>=25)p.hp=Math.min(st.maxHp,p.hp+10*dt);p.inv-=dt;if(p.hurtT>0)p.hurtT-=dt;p.bn-=dt;
if(p.shT>0&&(p.shT-=dt)<=0)p.sh=0;
if(p.aura>0){p.aura-=dt;if((p.auT-=dt)<=0){p.auT=.4;let n=0;for(const e of en)if(!e.dead&&dist(p.x,p.y-6,e.x,ecy(e))<p.auR+e.r){hurt(e,p.auD,'#ff922b');if(p.auB)ignite(e,p.auD*3);n++}if(p.auH&&n)p.hp=Math.min(st.maxHp,p.hp+n*1.5)}}
if((mouse.down&&!pend)||atkHeld)tryCast('base',atkV||undefined);
if(p.chain2&&(p.chain2.t-=dt)<=0){const c=p.chain2,t=nearest(p.x,p.y,c.r);p.chain2=0;if(t)chain(p.x,p.y-10,t,c.n,c.d,c.jr)}}
for(const k in cd)cd[k]=Math.max(0,cd[k]-dt);if(roomFade>0)roomFade-=dt;if(p.room&&p.y>RM().r.y+RM().r.h-9&&!p.dead)exitRoom();achTick(dt);alUpdate(dt);
if(guide&&!p.dead)guideTick();
follow();
const z=p.room?null:zoneAt(p.x,p.y)||NZONES.find(q=>zd(q,p.x,p.y)<1),a=p.room?RM().n:town?'Massayo':z?z.n:'Mata de Massayo';
if(a!==area){if(area&&z&&!town)banner(a,'Monstros de nível '+z.lv+(z.night?' · lobos saem das tocas à noite':''));else if(area&&town)banner(a,'Lugar seguro: vida e mana voltam rápido');area=a;$('zone').textContent=a}
if((saveT+=dt)>20){saveT=0;save()}
for(const q of [...ZONES,...NZONES]){const ty=ztype(q),mx=zmax(q),mine=en.filter(e=>e.z===q&&!e.minion);
 for(const e of mine)if(e.mode==='idle'&&!e.boss&&(e.type!==ty||mine.filter(o=>!o.dead).length>mx)&&!vis(e.x,e.y,10)){e.dead=1}
 const n=mine.filter(e=>!e.dead&&e.type===ty).length;if(n<mx){q.t-=dt;if(q.t<=0){spawn(q,ty);q.t=q.resp||7}}}
villageTick(dt);
ambient(dt);
// projéteis
for(const b of pr){if(b.seek){const t=nearest(b.x,b.y,b.seek>1?200:120,b.hits);if(t){const sp=Math.hypot(b.vx,b.vy),dx=t.x-b.x,dy=ecy(t)-b.y,d=Math.hypot(dx,dy)||1,k=Math.min(1,(b.seek>1?6:2.5)*dt);b.vx+=(dx/d*sp-b.vx)*k;b.vy+=(dy/d*sp-b.vy)*k}}
b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(R()<.6)parts.push({x:b.x,y:b.y,vx:-b.vx*.1+R()*20-10,vy:-b.vy*.1+R()*20-10,life:.25,max:.25,col:b.spark&&R()<.3?b.spark:R()<.5?b.c1:b.c2,sz:1});
if(rectAt(b.x,b.y+6)||barrierAt(b.x,b.y+6)){b.life=0;burst(b.x,b.y,b.c2,6,40,.3);continue}
for(const e of en){if(e.dead||b.hits.has(e))continue;if(dist(b.x,b.y,e.x,ecy(e))<e.r+3){b.hits.add(e);hurt(e,b.dmg,b.c2);if(b.slow)e.slow=1.5;if(b.burn)ignite(e,b.dmg);if(b.mana)p.mp=Math.min(st.maxMp,p.mp+b.mana);if(b.leech)p.hp=Math.min(st.maxHp,p.hp+b.dmg*.04);if(b.frz&&R()<.1&&!e.boss&&!e.dead)e.fz=Math.max(e.fz,1);if(b.zap&&R()<.2&&!e.dead){const t=nearest(e.x,ecy(e),80,new Set([e]));if(t)chain(e.x,ecy(e),t,2,b.dmg*.6,80)}if(b.fz&&!e.boss&&!e.dead)e.fz=Math.max(e.fz,b.fz);burst(b.x,b.y,b.c2,6,50,.3);
if(b.pierce--<=0){b.life=0;break}}}}
for(const b of pr)if(b.life<=0&&b.shat){b.shat=0;for(let i=0;i<6;i++){const a=i/6*6.28;pr.push({x:b.x,y:b.y,vx:Math.cos(a)*150,vy:Math.sin(a)*150,dmg:b.dmg*.4,pierce:0,life:.4,hits:new Set(b.hits),c1:'#f1f9ff',c2:'#74c0fc',slow:1})}burst(b.x,b.y,'#a5d8ff',16,70,.4)}
pr=pr.filter(b=>b.life>0);
for(const z of zs){z.t-=dt;if((z.tick-=dt)<=0){z.tick=z.int;for(const e of en)if(!e.dead&&dist(z.x,z.y,e.x,e.y)<z.r+e.r){hurt(e,z.dmg,z.col);if(z.slow)e.slow=1;if(z.burn)ignite(e,z.dmg)}}
 if(z.kind==='hail'&&R()<dt*45){const a=R()*6.28,d=Math.sqrt(R())*z.r;parts.push({x:z.x+Math.cos(a)*d,y:z.y+Math.sin(a)*d*.7-30,vx:0,vy:110,life:.27,max:.3,col:'#e7f5ff',sz:2})}
 if(z.kind==='fire'&&R()<dt*25){const a=R()*6.28,d=Math.sqrt(R())*z.r;parts.push({x:z.x+Math.cos(a)*d,y:z.y+Math.sin(a)*d*.6,vx:0,vy:-20,life:.5,max:.5,col:R()<.5?'#ff8a2b':'#ffd43b',sz:1})}
 if(z.t<=0&&z.fzEnd)for(const e of en)if(!e.dead&&dist(z.x,z.y,e.x,e.y)<z.r+e.r)e.fz=e.boss?.6:1.6}
zs=zs.filter(z=>z.t>0);
for(const o of orbs){o.x+=o.vx*dt;o.y+=o.vy*dt;o.life-=dt;if(rectAt(o.x,o.y+6)){o.vx=o.vy=0}if((o.tick-=dt)<=0){const t=nearest(o.x,o.y,60);if(t){o.tick=o.int;hurt(t,o.dmg,'#ffe066');bolts.push({pts:[[o.x,o.y],[t.x,ecy(t)]],life:.12});tone(1200,600,.05,'square',.015)}}
 if(R()<.5)parts.push({x:o.x+R()*8-4,y:o.y+R()*8-4,vx:0,vy:0,life:.2,max:.2,col:'#fff3bf',sz:1});
 if(o.life<=0&&o.boom){rings.push({x:o.x,y:o.y,r:4,max:50,life:.4,col:'255,224,102'});for(const e of en)if(!e.dead&&dist(o.x,o.y,e.x,ecy(e))<50+e.r)hurt(e,o.dmg*4,'#ffe066');noise(.3,.12,5000);shake=Math.max(shake,3)}}
orbs=orbs.filter(o=>o.life>0);
for(const s of storms){if((s.t-=dt)<=0){s.t=s.int;s.n--;const c=en.filter(e=>!e.dead&&e.mode!=='ret'&&dist(e.x,e.y,p.x,p.y)<s.R);if(c.length){const e=c[R()*c.length|0];hurt(e,s.dmg,'#ffe066');if(s.stun&&!e.boss&&!e.dead)e.fz=Math.max(e.fz,.6);bolts.push({pts:[[e.x+R()*16-8,ecy(e)-130],[e.x,ecy(e)]],life:.2});burst(e.x,ecy(e),'#fff3bf',10,50,.3);shake=Math.max(shake,2);noise(.2,.12,4000)}}}
storms=storms.filter(s=>s.n>0);
for(const b of ep){if(b.home){const dx=p.x-b.x,dy=p.y-7-b.y,d=Math.hypot(dx,dy)||1;b.vx+=(dx/d*62-b.vx)*dt*1.4;b.vy+=(dy/d*62-b.vy)*dt*1.4;if(R()<.4)parts.push({x:b.x,y:b.y,vx:0,vy:0,life:.3,max:.3,col:'#b197fc',sz:1})}
b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;b.a=(b.a||0)+dt*12;if(!p.dead&&dist(b.x,b.y,p.x,p.y-7)<6){if(p.dgI>0)dodged();else{b.life=0;hit(b.dmg,'projetil')}}}
ep=ep.filter(b=>b.life>0);
bossFx(dt);if(vicT>0&&(vicT-=dt)<=0&&!p.dead)sceneVictory();
// monstros
for(const e of en){if(e.dead)continue;e.t+=dt;e.hit-=dt;if(e.slow>0)e.slow-=dt;const Z=e.z,dz=dist(e.x,e.y,Z.x,Z.y),dx=p.x-e.x,dy=(p.y-7)-ecy(e),d=Math.hypot(dx,dy)||1;
const locked=Z.lock&&S.story<4;
if(e.mode==='idle'&&!p.dead&&!town&&!locked&&d<Z.ag)aggro(e);
if(e.mode==='chase'&&(town||p.dead||(e.boss?zd(Z,p.x,p.y)>2.1:zd(Z,e.x,e.y)>((AIP[e.type]||{}).leash||1.9))))e.mode='ret'; // chefe: só desiste quando o MAGO sai da arena (antes a investida do Ogro o levava para fora e ele se curava)
if(e.burn>0){e.burn-=dt;if((e.bk=(e.bk||0)-dt)<=0){e.bk=.5;hurt(e,e.bd,'#ff922b',1);if(R()<.6)burst(e.x,ecy(e),'#ff8a2b',3,20,.3);if(e.dead)continue}}else e.bd=0;
if(e.fz>0){e.fz-=dt;e.atk=null;e.tw=0;continue}
if(e.tw>0){e.tw-=dt;if(e.tw<=0&&e.twf&&!p.dead&&e.mode==='chase'){const f=e.twf;e.twf=null;f()}}
let s=e.spd*(e.slow>0?.55:1),vx=0,vy=0;
if(e.mode!=='chase')e.atk=null;if(e.acd>0)e.acd-=dt;
if(e.mode==='chase'&&e.atk){const o=strikeTick(e,dt);if(o)[vx,vy,s]=o}
else if(e.mode==='chase'&&e.run>0){e.run-=dt;vx=-dx/d;vy=-dy/d;s*=1.15;if(e.type==='bat'){const w=Math.sin(e.t*7)*.6;[vx,vy]=[vx-vy*w,vy+vx*w]}}
else if(e.mode==='chase'&&!e.boss&&(e.tA=(AIP[e.type]||{}).ally&&al.length?allyNear(e,d):null)){const a=e.tA,ad=dist(e.x,e.y,a.x,a.y)||1;vx=(a.x-e.x)/ad;vy=(a.y-e.y)/ad;if(ad<egap(e)+4){s=0;biteAlly(e,a)}}
else if(e.mode==='chase'){vx=dx/d;vy=dy/d;{const P=AIP[e.type];if(P&&P.flank&&d>70){const fl=e.fl||(e.fl=R()<.5?1:-1),gx=p.x-dy/d*P.flank*fl-e.x,gy=p.y-7+dx/d*P.flank*fl-ecy(e),gl=Math.hypot(gx,gy)||1;vx=gx/gl;vy=gy/gl}
 if(P&&P.root&&zd(Z,e.x+vx*8,e.y+vy*8)>.95)s=0}
 {const S0=STRIKE[e.type];if(S0&&!(e.acd>0)&&!e.chg&&!(e.tw>0)&&!(e.stun>0)&&!(e.roar>0)&&!p.dead&&d<S0.rng+egap(e)&&(e.type!=='skel'||d<S0.rng+egap(e)-4)){strikeStart(e,S0);vx=vy=0}}
 if(e.type=='wolf'&&d<70)s*=1.7;
 if(e.type=='ghost'){const w=Math.sin(e.t*3)*.6;[vx,vy]=[vx-vy*w,vy+vx*w]}
 if(e.type=='bat'){const w=Math.sin(e.t*7)*.8;[vx,vy]=[vx-vy*w,vy+vx*w]}
 if(e.type=='skel'){if(d<75){vx=-vx;vy=-vy;s*=.8}else if(d<100)s=0;e.cd-=dt;if(e.cd<=0&&d<200){e.cd=2.3;tell(e,.4,()=>{const a=Math.atan2(p.y-7-ecy(e),p.x-e.x);ep.push({x:e.x,y:ecy(e),vx:Math.cos(a)*95,vy:Math.sin(a)*95,life:3,dmg:14*lvF(e),bone:1});tone(700,500,.06,'square',.02)})}}
 if(e.type=='mush'){e.cd-=dt;if(e.cd<=0&&d<170&&!e.atk){e.cd=2.8;tell(e,.5,()=>{const a0=Math.atan2(p.y-7-ecy(e),p.x-e.x);for(let i=-1;i<=1;i++){const a=a0+i*.3;ep.push({x:e.x,y:ecy(e),vx:Math.cos(a)*80,vy:Math.sin(a)*80,life:2.5,dmg:18*lvF(e),col:'#f783ac'})}tone(240,120,.15,'triangle',.03)})}}
 if(e.type=='ogre'){const o=ogreAI(e,dt,dx,dy,d);if(o){[vx,vy,s]=o}e.cd-=dt;if(e.cd<=0&&!e.atk&&!e.chg&&!(e.stun>0)&&!(e.roar>0)){e.cd=e.p2?3.8:3;e.twR=46;e.twT=.6;e.twC='#ff4d4d';tell(e,.6,()=>{for(let i=0;i<14;i++){const a=i/14*6.28+e.t;ep.push({x:e.x,y:ecy(e),vx:Math.cos(a)*70,vy:Math.sin(a)*70,life:4,dmg:18,col:'#ff4d4d'})}shake=Math.max(shake,3);tone(150,60,.4,'sawtooth',.05)})}}
 if(e.type=='lich'){lichAI(e,dt);if(d<90){vx*=-.5;vy*=-.5}}
 if(e.type=='pylon'){e.cd-=dt;if(e.cd<=0&&d<240){e.cd=2.4;tell(e,.35,()=>{const a=Math.atan2(p.y-7-ecy(e),p.x-e.x);ep.push({x:e.x,y:ecy(e),vx:Math.cos(a)*70,vy:Math.sin(a)*70,life:4,dmg:16,col:'#d0bfff',r:3})})}}
 if(e.tw>0)s*=.25;const gap=egap(e);if(!e.chg&&!e.atk&&d<gap+6&&e.type!='skel'&&e.type!='lich')s=0;/* para um pouco antes de encostar: quem machuca é o golpe */if(d<gap+3&&!p.dead&&(ch0(e)||!(e.ct>time))){const h=p.inv<=0,ch=ch0(e);hit(e.dmg*(ch?1.2:CONTATO),ch?'golpe':'contato',e.x,e.y);if(h&&p.inv>0&&!ch)e.ct=time+1.2;if(h&&p.inv>0&&!e.boss)knock(e,160)}}
else if(e.mode==='ret'&&e.boss&&!town&&!p.dead&&!p.room&&zd(Z,p.x,p.y)<1.6){e.mode='chase'}/* chefe volta para a luta se o mago voltar à arena */
else if(e.mode==='ret'){const H=e.hm,td=dist(e.x,e.y,H[0],H[1]);if(td>3){vx=(H[0]-e.x)/td;vy=(H[1]-e.y)/td}s*=1.6;e.hp=Math.min(e.max,e.hp+e.max*.6*dt);if(td<24||zd(Z,e.x,e.y)<.5){if(e.minion){e.dead=1;continue}e.mode='idle';e.wt=0}}
else{[vx,vy,s]=wander(e,dt)}
if(e.type=='slime')s*=Math.max(0,Math.sin(e.t*5))*2.1;
let kx=0,ky=0;if(e.kx||e.ky){kx=e.kx;ky=e.ky;const k=Math.exp(-7*dt);e.kx*=k;e.ky*=k;if(Math.hypot(e.kx,e.ky)<4)e.kx=e.ky=0;else s*=.2}
if(e.boss&&e.mode==='chase'&&!e.chg&&zd(Z,e.x,e.y)>1.5){const l=dist(e.x,e.y,Z.x,Z.y)||1;vx=(Z.x-e.x)/l;vy=(Z.y-e.y)/l;s=Math.max(s,e.spd)}
stepMove(e,(vx*s+kx)*dt,(vy*s+ky)*dt)}
for(let i=0;i<en.length;i++)for(let j=i+1;j<en.length;j++){const a=en[i],b=en[j];if(a.z!==b.z)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01,m=(egap(a)+egap(b)-12)*.85;if(d<m){const k=(m-d)/d*.25;a.x-=dx*k;a.y-=dy*k;b.x+=dx*k;b.y+=dy*k}}
if(!p.dead)for(const e of en){if(e.dead||e.chg||e.type==='pylon')continue;const gap=egap(e),dx=e.x-p.x,dy=ecy(e)-(p.y-7),d=Math.hypot(dx,dy);if(d<gap){const k=Math.min(gap-d,90*dt)/(d||1),nx=e.x+(d?dx*k:gap*.5),ny=e.y+(d?dy*k:0);if(TYPES[e.type].fly||e.boss||!isWater(nx,ny)){e.x=nx;e.y=ny}}}
en=en.filter(e=>!e.dead);
// cristais
for(const q of gems){const d=dist(q.x,q.y,p.x,p.y-6);if(!p.dead&&(d<st.magnet||q.pull)){q.pull=1;q.s=(q.s||60)+dt*300;const s=Math.min(260,q.s);q.x+=(p.x-q.x)/d*s*dt;q.y+=(p.y-6-q.y)/d*s*dt}
if(d<7&&!p.dead){q.got=1;gainXp(q.v);tone(1200+R()*400,1800,.06,'triangle',.025)}}
gems=gems.filter(q=>!q.got);
for(const q of loot){const d=dist(q.x,q.y,p.x,p.y-6);if(!p.dead&&(d<st.magnet||q.pull)){q.pull=1;q.s=(q.s||50)+dt*260;const s=Math.min(240,q.s);q.x+=(p.x-q.x)/d*s*dt;q.y+=(p.y-6-q.y)/d*s*dt}
if(d<7&&!p.dead){q.got=1;addItem(q.id,1);say(p.x,p.y-24,'+ '+ITEMS[q.id].n,ITEMS[q.id].c);tone(900,1400,.08,'triangle',.03);hudInfo()}}
loot=loot.filter(q=>!q.got);
spot=p.dead?null:p.room?roomSpot():SPOTS.find(s=>dist(p.x,p.y,s.x,s.y)<22)||npcSpot()||pageSpot()||ritualSpot()||plantSpot()||(nearWater()?WATERSPOT:null);if(p.potCd>0)p.potCd-=dt;
// efeitos
fxUpdate(dt);
for(const q of parts){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=.92;q.vy*=.92;q.life-=dt}parts=parts.filter(q=>q.life>0);
for(const t of txt){t.y-=18*dt;t.life-=dt}txt=txt.filter(t=>t.life>0);
for(const b of bolts)b.life-=dt;bolts=bolts.filter(b=>b.life>0);
for(const r of rings){r.life-=dt;r.r+=(r.max-r.r)*dt*14}rings=rings.filter(r=>r.life>0);
for(const m of mets){m.t-=dt;if(m.t<=0&&!m.done){m.done=1;m.boom=.35;for(const e of en)if(dist(m.x,m.y,e.x,ecy(e))<m.r+e.r)hurt(e,m.dmg,'#ff6b6b');if(m.fire)zs.push({kind:'fire',x:m.x,y:m.y,r:m.r*.8,t:3,int:.5,tick:.5,dmg:m.dmg*.06,burn:1,col:'#ff922b'});
burst(m.x,m.y,'#ff8a2b',50,m.r*3,.6);burst(m.x,m.y,'#ffd43b',25,m.r*2,.5);burst(m.x,m.y,'#495057',20,m.r*1.5,.9);shake=6;noise(.6,.3,600);tone(120,40,.5,'sawtooth',.06);
g.save();g.globalAlpha=.2;g.fillStyle='#0d0805';g.beginPath();g.ellipse(m.x,m.y,m.r*.6,m.r*.38,0,0,7);g.fill();g.restore()}if(m.boom)m.boom-=dt}
mets=mets.filter(m=>!m.done||m.boom>0);
shake=Math.max(0,shake-dt*20);
if(p.hp<=0&&!p.dead){{p.sh=0;p.aura=0;p.dead=2.4;p.hp=0;{const D=DF();S.xp=Math.floor(S.xp*(1-D.die));dLoss=Math.floor(S.gold*D.gold);S.gold-=dLoss}burst(p.x,p.y-7,'#748ffc',40,80,.8);banner('Você desmaiou…');tone(400,60,1,'sawtooth',.06);for(const e of en)if(e.mode==='chase')e.mode='ret'}}}
function bump(){if(p.bn>0)return;p.bn=4;const z=ZONES.find(z=>z.lock);banner('Uma barreira arcana bloqueia a torre','O prefeito de Massayo sabe como abri-la');tone(200,120,.2,'sine',.05)}
function follow(){if(p&&p.room){const r=RM().r;cam.x=Math.round(r.x+r.w/2-W/2);cam.y=Math.round(r.y+r.h/2-H/2);return}cam.x=Math.round(Math.max(WX0,Math.min(WW-W,p.x-W/2)));cam.y=Math.round(Math.max(WY0,Math.min(WH-H,p.y-8-H/2)))}
function ambient(dt){for(const q of amb){q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt}amb=amb.filter(q=>q.life>0);
if(amb.length<70&&R()<dt*30){const x=cam.x+R()*W,y=cam.y+R()*H,z=zoneAt(x,y);if(inTown(x,y)||isWater(x,y)||y>WH)return;const t=z?z.amb:(R()<.6?'fly':'');
const C={fly:['#d8f5a2',8,4],bub:['#8ce99a',4,2.5],fog:['#c5ccc8',3,6],spore:['#f783ac',6,3.5],ember:['#ff8a2b',10,2],mote:['#b197fc',8,3]}[t];if(!C)return;
amb.push({t,x,y,vx:(R()-.5)*C[1],vy:t==='fly'||t==='fog'?(R()-.5)*C[1]:-6-R()*C[1],life:C[2]*(.6+R()*.6),max:C[2],col:C[0],r:t==='fog'?10+R()*16:0,ph:R()*6})}}

// ================= efeitos dos poderes, Lume arcano e tochas =================
const fx={sp:[],fl:[],pu:[],gh:[],sc:[],flash:0,tip:0,nb:0,hT:0};
function fxReset(){fx.sp=[];fx.fl=[];fx.pu=[];fx.gh=[];fx.sc=[];fx.flash=0;fx.nb=0}
const hx=c=>c.length===4?'#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3]:c.slice(0,7);
const GLC={};
function glowImg(col){col=hx(col);let c=GLC[col];if(c)return c;c=mk(32,32);const g=c.getContext('2d'),q=g.createRadialGradient(16,16,0,16,16,16);q.addColorStop(0,col+'ff');q.addColorStop(.3,col+'99');q.addColorStop(.65,col+'2a');q.addColorStop(1,col+'00');g.fillStyle=q;g.fillRect(0,0,32,32);return GLC[col]=c}
function glow(x,y,r,col,a){if(!vis(x,y,r))return;cx.globalAlpha=Math.max(0,Math.min(1,a));cx.drawImage(glowImg(col),x-r,y-r,r*2,r*2);cx.globalAlpha=1}
const CAP=()=>parts.length+fx.sp.length+fx.fl.length>900;
// faíscas: riscos curtos que voam e somem
function spark(x,y,col,n,sp,len){if(CAP())return;for(let i=0;i<n;i++){const a=R()*6.28,s=(sp||80)*(.4+R()*.6);fx.sp.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.18+R()*.22,max:.4,col,len:len||.05})}}
function sparkDir(x,y,a0,spread,col,n,sp,len){if(CAP())return;for(let i=0;i<n;i++){const a=a0+(R()-.5)*spread,s=(sp||80)*(.5+R()*.5);fx.sp.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.2+R()*.25,max:.45,col,len:len||.06})}}
// chamas: bolinhas que sobem e mudam de cor (branco, amarelo, laranja, vermelho, fumaça)
function flame(x,y,vx,vy,r,life){if(CAP())return;fx.fl.push({x,y,vx,vy,r:r||2,life:life||.45,max:life||.45})}
const FLC=['#fff9db','#ffe066','#ffa94d','#ff6b1a','#c92a2a'];
// pulsos: anéis finos coloridos (lançamento, impacto)
function pulse(x,y,col,max,life,w){fx.pu.push({x,y,col,r:2,max,life:life||.3,l0:life||.3,w:w||1.5})}
// marcas no chão: queimado, geada, runas
function mark(x,y,r,kind,life){fx.sc.push({x,y,r,kind,life,l0:life})}
// cor de cada elemento e do ataque básico
const skCol=id=>id==='base'?hx(baseO().c2):hx(EL[SKM[id].el].c);
function tipXY(){return p.ox?[p.ox,p.oy]:[p.x+p.face*6,p.y-15]}
function castFx(id,L,x0,y0){const c=skCol(id),[tx,ty]=tipXY(),a=Math.atan2(aim.y-ty,aim.x-tx);
if(id==='base'){pulse(tx,ty,c,7,.18,1);sparkDir(tx,ty,a,.9,c,3,70);return}
pulse(tx,ty,c,14,.3,2);pulse(p.x,p.y,c,20,.4,1);spark(tx,ty,c,8,90);
switch(id){
case 'pulo':{const n=5,gi=p.lim?tint(p.lim,'#9775fa',.8):null;for(let i=0;i<n;i++){const k=i/n;fx.gh.push({x:x0+(p.x-x0)*k,y:y0+(p.y-y0)*k,img:gi,fl:p.lfl,life:.25+k*.25,l0:.5})}mark(x0,y0,14,'rune',.8);mark(p.x,p.y,14,'rune',.8);pulse(p.x,p.y-6,'#d0bfff',26,.35,2);break}
case 'escudo':mark(p.x,p.y,22,'rune',1.2);for(let i=0;i<12;i++){const b=i/12*6.28;fx.sp.push({x:p.x+Math.cos(b)*22,y:p.y-8+Math.sin(b)*16,vx:-Math.cos(b)*40,vy:-Math.sin(b)*30,life:.35,max:.35,col:'#e5dbff',len:.05})}break;
case 'nova':{const R0=(55+L*1.5)*(S.outfit==='gelo'?1.2:1);for(let i=0;i<22;i++){const b=i/22*6.28+R()*.2;fx.sp.push({x:p.x,y:p.y-6,vx:Math.cos(b)*R0*2.6,vy:Math.sin(b)*R0*2,life:.3+R()*.12,max:.42,col:i%3?'#a5d8ff':'#ffffff',len:.035})}mark(p.x,p.y,R0*.8,'frost',2.5);fx.flash=Math.max(fx.flash,.12);break}
case 'chamas':sparkDir(tx,ty,a,.8,'#ffd43b',8,140);break;
case 'aura':mark(p.x,p.y,(p.auR||34)*.9,'burn',1.2);for(let i=0;i<16;i++){const b=i/16*6.28;flame(p.x+Math.cos(b)*8,p.y-4+Math.sin(b)*5,Math.cos(b)*60,Math.sin(b)*40-20,2.5,.5)}break;
case 'meteoro':mark(aim.x,aim.y,30,'rune',1);break;
case 'granizo':mark(aim.x,aim.y,40,'frost',3.5);break;
case 'raio':fx.flash=Math.max(fx.flash,.16);break;
case 'trovao':fx.flash=Math.max(fx.flash,.1);mark(p.x,p.y,40,'rune',1);break;
case 'lanca':sparkDir(tx,ty,a,.4,'#e7f5ff',6,160,.04);break;
case 'misseis':spark(tx,ty,'#f3d9fa',10,70);break}}
for(const k of Object.keys(CAST)){const f=CAST[k];CAST[k]=function(L,v){const x0=p.x,y0=p.y,r=f(L,v);if(r!==false)castFx(k,L,x0,y0);return r}}
// impacto em monstro: faíscas na cor do golpe
function hitFx(e,col){if(!col||!vis(e.x,e.y,20))return;col=hx(col);const y=ecy(e);spark(e.x,y,col,col==='#ff922b'?2:4,70);if(R()<.5)pulse(e.x,y,col,6+e.r*.4,.18,1)}
// ---- Lume arcano (passiva) e tochas ----
const TORCH_MIN=180,TORCH_PRICE=6; // uma tocha queima 3 horas do jogo (90 s)
function lumeR(){if(!p||!st.maxMp)return 40;return 30+26*Math.max(0,Math.min(1,p.mp/st.maxMp))+Math.min(18,(S.attr.wis||0)*1.5)}
function torchOn(){return S.tOn&&S.toch>0}
function toggleTorch(){if(state!=='play'||!p||p.dead)return;
if(S.tOn){S.tOn=0;say(p.x,p.y-24,'tocha apagada','#ffa94d');noise(.15,.05,800)}
else if(S.toch>0){S.tOn=1;say(p.x,p.y-24,'tocha acesa','#ffa94d');lightFx()}
else if((S.inv.tocha||0)>0){S.inv.tocha--;if(!S.inv.tocha)delete S.inv.tocha;S.toch=TORCH_MIN;S.tOn=1;say(p.x,p.y-24,'tocha acesa','#ffa94d');lightFx()}
else say(p.x,p.y-24,'sem tochas (a hospedaria vende)','#ffa94d');torchHud()}
function lightFx(){const [x,y]=torchXY();for(let i=0;i<8;i++)flame(x,y,R()*30-15,-20-R()*30,2,.4);noise(.3,.08,1800);tone(200,500,.25,'sawtooth',.02)}
function torchHud(){const b=$('qTocha');if(!b)return;const n=S.inv.tocha||0,on=torchOn();const t=on?'Tocha '+(Math.ceil(S.toch/6)/10).toString().replace('.',',')+' h':'Tocha '+n;if(b.textContent!==t)b.textContent=t;b.classList.toggle('on',on);b.disabled=!on&&!n&&!(S.toch>0)}
function torchXY(){const d=p.dir||'d',o={d:[-8,-9],u:[-8,-9],r:[-3,-9],l:[3,-9]}[d];return[p.x+o[0],p.y+o[1]]}
function drawTorch(){if(!torchOn()||p.dead)return;const [x0,y0]=torchXY(),x=x0|0,y=y0|0,f=(time*12|0)%3;
cx.fillStyle='#5c3b1e';cx.fillRect(x,y,1,7);cx.fillStyle='#2b1a10';cx.fillRect(x-1,y-1,3,2);
cx.fillStyle='#c92a2a';cx.fillRect(x-1,y-4,3,3);cx.fillStyle='#ff6b1a';cx.fillRect(x-1,y-4,3,2);cx.fillRect(x+(f===1?-1:f===2?1:0),y-5-(f===0?1:0),1,1+(f===0?1:0));
cx.fillStyle='#ffd43b';cx.fillRect(x,y-4,1,2);cx.fillStyle='#fff9db';cx.fillRect(x,y-3,1,1)}
function fxUpdate(dt){
for(const q of fx.sp){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=.9;q.vy*=.9;q.life-=dt}fx.sp=fx.sp.filter(q=>q.life>0);
for(const q of fx.fl){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=.92;q.vy=q.vy*.92-30*dt;q.life-=dt}fx.fl=fx.fl.filter(q=>q.life>0);
for(const q of fx.pu){q.life-=dt;q.r+=(q.max-q.r)*Math.min(1,dt*16)}fx.pu=fx.pu.filter(q=>q.life>0);
for(const q of fx.gh)q.life-=dt;fx.gh=fx.gh.filter(q=>q.life>0);
for(const q of fx.sc)q.life-=dt;fx.sc=fx.sc.filter(q=>q.life>0);
fx.flash=Math.max(0,fx.flash-dt);
// rastros dos projéteis
for(const b of pr){(b.tr||(b.tr=[])).push(b.x,b.y);if(b.tr.length>(b.lance?8:12))b.tr.splice(0,2);
 if(b.flame&&R()<.9)flame(b.x+R()*4-2,b.y+R()*4-2,b.vx*.15,b.vy*.15-10,2.5+R(),.32);
 if(b.seek>1&&R()<.5)fx.sp.push({x:b.x,y:b.y,vx:R()*30-15,vy:R()*30-15,life:.3,max:.3,col:'#f3d9fa',len:0});
 if(b.lance&&R()<.4)fx.sp.push({x:b.x,y:b.y,vx:R()*20-10,vy:R()*20-10+10,life:.4,max:.4,col:'#e7f5ff',len:0})}
// aura de fogo: labaredas subindo no anel
if(p&&p.aura>0&&R()<dt*40){const b=R()*6.28;flame(p.x+Math.cos(b)*p.auR,p.y-6+Math.sin(b)*p.auR*.7,0,-15,2+R()*1.5,.5)}
// zona de fogo do meteoro
for(const z of zs)if(z.kind==='fire'&&R()<dt*14){const b=R()*6.28,d=Math.sqrt(R())*z.r;flame(z.x+Math.cos(b)*d,z.y+Math.sin(b)*d*.6,0,-10,2,.5)}
 else if(z.kind==='hail'&&R()<dt*10){const b=R()*6.28,d=Math.sqrt(R())*z.r;pulse(z.x+Math.cos(b)*d,z.y+Math.sin(b)*d*.7,'#e7f5ff',5,.2,1)}
// meteoro: a pedra deixa um rastro de fogo e uma cratera
for(const m of mets){if(!m.done&&m.t<=.65){const k=m.t/.65;flame(m.x+60*k,m.y-200*k,R()*20-10,-R()*10,3+R()*2,.35)}
 if(m.done&&!m.fx){m.fx=1;mark(m.x,m.y,m.r*.75,'burn',6);pulse(m.x,m.y,'#ffd43b',m.r*1.3,.45,3);pulse(m.x,m.y,'#ff6b1a',m.r*.8,.3,2);spark(m.x,m.y,'#ffd43b',20,m.r*4);fx.flash=Math.max(fx.flash,.2)}}
// raios novos: faíscas onde caem
if(bolts.length>fx.nb)for(let i=fx.nb;i<bolts.length;i++){const b=bolts[i],q=b.pts[b.pts.length-1];spark(q[0],q[1],'#fff3bf',6,90);if(b.pts.length===2&&b.pts[0][1]<q[1]-90){pulse(q[0],q[1]+4,'#ffe066',18,.3,2);fx.flash=Math.max(fx.flash,.08)}}
fx.nb=bolts.length;
// tocha e Lume
if(S.tOn){S.toch-=dt*MINPS;if(R()<dt*6){const [x,y]=torchXY();fx.sp.push({x:x+R()*2-1,y:y-4,vx:R()*10-5,vy:-25-R()*15,life:.6,max:.6,col:'#ffa94d',len:0})}
 if(S.toch<=0){S.toch=0;S.tOn=0;banner('A tocha apagou',(S.inv.tocha||0)?'Acenda outra com T ou no botão Tocha':'Compre tochas na hospedaria');torchHud()}}
if((fx.hT+=dt)>.5){fx.hT=0;torchHud()}
if(!fx.tip&&nightK()>.6){fx.tip=1;if(!torchOn())banner('A noite caiu',(touchMode?'Toque em Tocha':'Aperte T')+' para acender uma tocha. Sem ela, só o Lume arcano do cajado ilumina.')}}
function fxGround(){for(const q of fx.sc){if(!vis(q.x,q.y,q.r))continue;const a=Math.min(1,q.life/q.l0*2,(q.l0-q.life)*6);
 if(q.kind==='burn'){cx.globalAlpha=a*.35;cx.fillStyle='#1a0f08';cx.beginPath();cx.ellipse(q.x,q.y,q.r,q.r*.6,0,0,7);cx.fill();cx.globalAlpha=a*.5;cx.fillStyle='#2b1a10';cx.beginPath();cx.ellipse(q.x,q.y,q.r*.55,q.r*.33,0,0,7);cx.fill()}
 else if(q.kind==='frost'){cx.globalAlpha=a*.22;cx.fillStyle='#d0ebff';cx.beginPath();cx.ellipse(q.x,q.y,q.r,q.r*.65,0,0,7);cx.fill();cx.globalAlpha=a*.6;cx.fillStyle='#fff';for(let i=0;i<10;i++){const b=i*2.4+q.x,d=q.r*(.25+(i*.37%1)*.7);cx.fillRect(q.x+Math.cos(b)*d|0,q.y+Math.sin(b)*d*.65|0,2,1)}}
 else{const k=1-q.life/q.l0;cx.globalAlpha=a*.8;cx.strokeStyle='#d0bfff';cx.lineWidth=1;cx.beginPath();cx.ellipse(q.x,q.y,q.r,q.r*.6,0,0,7);cx.stroke();cx.beginPath();cx.ellipse(q.x,q.y,q.r*.7,q.r*.42,0,0,7);cx.stroke();
  for(let i=0;i<6;i++){const b=i/6*6.28+k*2;cx.fillStyle='#e5dbff';cx.fillRect(q.x+Math.cos(b)*q.r*.85-1|0,q.y+Math.sin(b)*q.r*.51-1|0,2,2)}}}cx.globalAlpha=1;
// fantasmas do pulo arcano
for(const g of fx.gh){if(!g.img)continue;cx.save();cx.globalAlpha=g.life/g.l0*.5;cx.translate(Math.round(g.x),Math.round(g.y));if(g.fl)cx.scale(-1,1);cx.drawImage(g.img,-g.img.width/2|0,-g.img.height);cx.restore()}}
function fxLights(){if(!p||state==='title')return;const nk=nightK();
const lr=lumeR();light(p.x,p.y-8,lr+Math.sin(time*3)*1.5,.92);if(p.ox&&!p.dead)light(p.ox,p.oy,16,.6);
if(torchOn()&&!p.dead){const [x,y]=torchXY(),f=Math.sin(time*13)*2+Math.sin(time*7.3)*2;light(x,y-3,100+f,.97)}
for(const q of fx.fl)light(q.x,q.y,10,.35);for(const q of fx.pu)light(q.x,q.y,q.r*1.4,.4*q.life/q.l0)}
function fxTop(){
// luz colorida: tochas e lampiões esquentam, o Lume puxa para a cor da pedra do cajado
const nk=nightK();if(nk>.05&&p&&state!=='title'){if(torchOn()&&!p.dead){const [x,y]=torchXY();glow(x,y-3,70+Math.sin(time*11)*3,'#ff922b',.22*nk)}
 for(const l of lamps)glow(l.x,l.y,l.v?24:40,'#ffa94d',.18*nk);if(p.ox&&!p.dead)glow(p.ox,p.oy,lumeR()*.6,STAFFS[S.staff].gem,.16*nk)}
// rastros
for(const b of pr){const t=b.tr;if(!t||t.length<4)continue;const n=t.length/2;for(let i=0;i<n-1;i++){const k=(i+1)/n;cx.globalAlpha=k*(b.flame?.25:.6);cx.fillStyle=i>n-3?b.c1:b.c2;const s=b.lance?2:b.basic?1+(k>.6):2;cx.fillRect(t[i*2]-s/2|0,t[i*2+1]-s/2|0,s,s)}}cx.globalAlpha=1;
// projéteis
for(const b of pr){const a=Math.atan2(b.vy,b.vx),c=Math.cos(a),s=Math.sin(a);
 if(b.lance){glow(b.x,b.y,12,b.c2,.6);cx.strokeStyle=b.c2+'88';cx.lineWidth=5;cx.beginPath();cx.moveTo(b.x-c*12,b.y-s*12);cx.lineTo(b.x+c*4,b.y+s*4);cx.stroke();cx.strokeStyle=b.c1;cx.lineWidth=2;cx.beginPath();cx.moveTo(b.x-c*10,b.y-s*10);cx.lineTo(b.x+c*5,b.y+s*5);cx.stroke();
  cx.fillStyle='#fff';cx.beginPath();cx.moveTo(b.x+c*8,b.y+s*8);cx.lineTo(b.x+c*3-s*3,b.y+s*3+c*3);cx.lineTo(b.x+c*3+s*3,b.y+s*3-c*3);cx.fill();continue}
 if(b.flame){glow(b.x,b.y,14,'#ff6b1a',.7);glow(b.x,b.y,6,'#ffe066',.9);continue}
 const r=b.big?9:7;glow(b.x,b.y,r+Math.sin(time*30+b.x)*1,b.c2,.85);cx.fillStyle=b.c1;cx.fillRect(b.x-1.5|0,b.y-1.5|0,3,3);cx.fillStyle='#fff';cx.fillRect(b.x|0,b.y|0,1,1);
 if(b.seek>1){for(let i=0;i<2;i++){const q=time*14+i*3.14;cx.fillStyle='#f3d9fa';cx.fillRect(b.x+Math.cos(q)*4|0,b.y+Math.sin(q)*4|0,1,1)}}}
// esfera de raio: núcleo com arcos que estalam
for(const o of orbs){const r=4+Math.sin(time*20)*1;glow(o.x,o.y,r+10,'#ffe066',.8);cx.fillStyle='#fff9db';cx.beginPath();cx.arc(o.x,o.y,r*.6,0,7);cx.fill();
 cx.strokeStyle='#fff3bf';cx.lineWidth=1;for(let i=0;i<2;i++){let x=o.x,y=o.y;const b=R()*6.28;cx.beginPath();cx.moveTo(x,y);for(let k=0;k<3;k++){x+=Math.cos(b)*4+R()*4-2;y+=Math.sin(b)*4+R()*4-2;cx.lineTo(x,y)}cx.stroke()}}
// aura de fogo
if(p&&p.aura>0){glow(p.x,p.y-6,p.auR*1.1,'#ff6b1a',.18+.05*Math.sin(time*6));for(let i=0;i<12;i++){const a=time*4+i/12*6.28,x=p.x+Math.cos(a)*p.auR,y=p.y-6+Math.sin(a)*p.auR*.7;cx.fillStyle=i%2?'#ff8a2b':'#ffd43b';cx.fillRect(x-1|0,y-1|0,3,3)}}
// escudo arcano: bolha com runas girando
if(p&&p.sh>0&&!p.dead){const k=.45+.2*Math.sin(time*8);glow(p.x,p.y-10,18,'#9775fa',.25);cx.strokeStyle=`rgba(208,191,255,${k})`;cx.lineWidth=1.5;cx.beginPath();cx.ellipse(p.x,p.y-10,11,14,0,0,7);cx.stroke();
 for(let i=0;i<6;i++){const a=time*2+i/6*6.28,x=p.x+Math.cos(a)*11,y=p.y-10+Math.sin(a)*14;cx.fillStyle=Math.cos(a)>0?'#f3f0ff':'#9775fa';cx.fillRect(x-1|0,y-1|0,2,2)}}
// chamas, faíscas e pulsos
for(const q of fx.fl){if(!vis(q.x,q.y,6))continue;const k=1-q.life/q.max,c=FLC[Math.min(4,k*5|0)],r=q.r*(1-k*.5);cx.globalAlpha=k>.8?(1-k)*5:1;cx.fillStyle=c;cx.fillRect(q.x-r/2|0,q.y-r/2|0,Math.max(1,r|0),Math.max(1,r|0))}cx.globalAlpha=1;
for(const q of fx.sp){if(!vis(q.x,q.y,6))continue;cx.globalAlpha=Math.max(0,q.life/q.max);cx.strokeStyle=cx.fillStyle=q.col;if(q.len){cx.lineWidth=1;cx.beginPath();cx.moveTo(q.x,q.y);cx.lineTo(q.x-q.vx*q.len,q.y-q.vy*q.len);cx.stroke()}else cx.fillRect(q.x|0,q.y|0,1,1)}cx.globalAlpha=1;
for(const q of fx.pu){cx.globalAlpha=q.life/q.l0;cx.strokeStyle=q.col;cx.lineWidth=q.w;cx.beginPath();cx.ellipse(q.x,q.y,q.r,q.r*.75,0,0,7);cx.stroke()}cx.globalAlpha=1;
// raios com brilho e galhos
for(const b of bolts){const pts=[];b.pts.forEach((q,i)=>{if(!i){pts.push(q);return}const o=b.pts[i-1];for(let k=1;k<=5;k++){const t=k/5;pts.push([o[0]+(q[0]-o[0])*t+(k<5?R()*8-4:0),o[1]+(q[1]-o[1])*t+(k<5?R()*8-4:0)])}});
 for(const [w,c] of [[6,'#ffe06630'],[3,'#ffe06699'],[1,'#ffffff']]){cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();pts.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.stroke()}
 cx.strokeStyle='#fff3bf';cx.lineWidth=1;for(let i=2;i<pts.length-1;i+=3)if(R()<.5){let [x,y]=pts[i];cx.beginPath();cx.moveTo(x,y);for(let k=0;k<3;k++){x+=R()*12-6;y+=R()*12-4;cx.lineTo(x,y)}cx.stroke()}
 for(const q of b.pts)glow(q[0],q[1],14,'#ffe066',.6)}
// nuvem da tempestade
if(storms.length&&p){cx.globalCompositeOperation='source-over';for(let i=0;i<5;i++){const a=i/5*6.28+time*.4;cx.globalAlpha=.18;cx.fillStyle='#1c1f2b';cx.beginPath();cx.ellipse(p.x+Math.cos(a)*30,p.y-70+Math.sin(a)*8,26,10,0,0,7);cx.fill()}cx.globalAlpha=1;cx.globalCompositeOperation='lighter'}
// clarão
if(fx.flash>0){cx.globalAlpha=Math.min(.35,fx.flash*1.6);cx.fillStyle='#fff8e1';cx.fillRect(cam.x-10,cam.y-10,W+20,H+20);cx.globalAlpha=1}}

// ================= necromancia: o legado de Ladislau =================
// Só existe depois de derrotar Ladislau e estudar o grimório nas ruínas da torre (S.nec). Até lá, a constelação,
// o cajado e a relíquia ficam escondidos. As habilidades invocam aliados (al) que lutam sozinhos e somem com o tempo.
let al=[];const ALMAX=12,ALIMG={};
const necMul=()=>{const SF=STAFFS[S.staff]||STAFFS.aprendiz;return(1+(lv('esqueletos')+lv('arqueiros')+lv('fantasmas'))*.03)*(1+(SF.nec||0))*(S.art==='necro'?1.15:1)*(S.outfit==='necro'?1.25:1)};
const ALT={sk:{spd:62,r:14,hp:1,cd:.8,base:'skel'},cav:{spd:58,r:18,cd:.9,base:'skel',sc:1.35},arq:{spd:55,r:95,cd:1.15,base:'skel'},gh:{spd:85,r:12,cd:.5,base:'ghost',fly:1}};
function summon(type,n,L,o){const T=tierOf(L);for(let i=0;i<n;i++){if(al.length>=ALMAX){const old=al.reduce((a,b)=>a.life<b.life?a:b);old.life=0;al=al.filter(a=>a.life>0)}
 const a=i/n*6.28+R(),x=p.x+Math.cos(a)*18,y=p.y+Math.sin(a)*12;const lf=o.life*(S.outfit==='necro'?1.25:1);al.push(Object.assign({type,x,y,life:lf,max:lf,cd:R()*.5,dmg:o.dmg,f:1,ph:R()*6,T},o,{life:lf,max:lf}));burst(x,y-6,type==='gh'?'#d0bfff':'#69db7c',14,45,.5)}
 tone(140,70,.5,'sawtooth',.05);noise(.4,.08,600)}
// alvo das invocações: primeiro quem está golpeando o mago ou mordendo um aliado, depois o mais perto
function alTarget(a){const near=nearest(p.x,p.y,170);if(!near)return null;let b=null,bd=200;for(const e of en){if(e.dead||e.mode!=='chase'||!(e.atk||e.tA||e.tw>0))continue;const d=dist(a.x,a.y,e.x,e.y);if(d<bd){bd=d;b=e}}return b||nearest(a.x,a.y-6,200)||near}
function alUpdate(dt){if(!al.length)return;if(p.room||p.dead){al=[];return}
 for(const a of al){a.life-=dt;a.cd-=dt;const D=ALT[a.type],t=alTarget(a);let tx,ty,mv=1;
  if(t){const d=dist(a.x,a.y,t.x,t.y);tx=t.x;ty=t.y;if(a.type==='arq'){if(d<70){tx=a.x-(t.x-a.x);ty=a.y-(t.y-a.y)}else if(d<D.r)mv=0}else if(d<D.r)mv=0;
   if(d<D.r+4&&a.cd<=0){a.cd=D.cd;a.f=t.x<a.x?-1:1;
    if(a.type==='arq'){const an=Math.atan2(ecy(t)-(a.y-8),t.x-a.x);pr.push({x:a.x,y:a.y-8,vx:Math.cos(an)*210,vy:Math.sin(an)*210,dmg:a.dmg,pierce:0,life:.7,hits:new Set(),c1:'#d3f9d8',c2:a.burn?'#ff922b':'#69db7c',burn:a.burn,arrow:1});tone(700,300,.06,'triangle',.02)}
    else{hurt(t,a.dmg,a.type==='gh'?'#d0bfff':'#69db7c');if(a.type==='gh'){if(a.heal)p.hp=Math.min(st.maxHp,p.hp+a.dmg*.25);t.slow=1}a.atk=.18}}}
  else{const k=al.indexOf(a),an=k/Math.max(1,al.length)*6.28+time*.4;tx=p.x+Math.cos(an)*24;ty=p.y+Math.sin(an)*14;if(dist(a.x,a.y,tx,ty)<6)mv=0}
  if(a.atk>0)a.atk-=dt;if(a.hf>0)a.hf-=dt;
  if(mv){const dx=tx-a.x,dy=ty-a.y,d=Math.hypot(dx,dy)||1,sp=D.spd*(d>120&&!t?2:1),nx=a.x+dx/d*sp*dt,ny=a.y+dy/d*sp*dt;
   if(D.fly||!solidAt(nx,a.y))a.x=nx;if(D.fly||!solidAt(a.x,ny))a.y=ny;if(Math.abs(dx)>2)a.f=dx<0?-1:1;a.mv=1}else a.mv=0;
  if(dist(a.x,a.y,p.x,p.y)>260){a.x=p.x;a.y=p.y}
  if(a.life<=0){burst(a.x,a.y-6,a.type==='gh'?'#d0bfff':'#69db7c',10,40,.4);if(a.boom){for(const e of en)if(!e.dead&&dist(a.x,a.y,e.x,ecy(e))<40)hurt(e,a.dmg*2,'#d0bfff');rings.push({x:a.x,y:a.y-6,r:4,max:40,life:.35})}}}
 al=al.filter(a=>a.life>0)}
function alImg(a,fi){const D=ALT[a.type],k=a.type+fi,A=SA[D.base];if(ALIMG[k])return ALIMG[k];const src=A?A.fr[fi]:SP[D.base];if(!src)return null;
 return ALIMG[k]=tint(src,a.type==='cav'?'#ffd43b':a.type==='gh'?'#9775fa':'#69db7c',a.type==='gh'?.35:.28)}
function drawAlly(a){const D=ALT[a.type],fi=a.atk>0?3:a.mv?[0,1,2,1][(time*7+a.ph|0)%4]:0,im=alImg(a,SA[D.base]?fi:0);if(!im)return;const sc=D.sc||1,w=im.width*sc,h=im.height*sc,fl=a.life<2?(time*12|0)%2?.35:.9:.9;
 cx.fillStyle='#0005';cx.beginPath();cx.ellipse(a.x,a.y,w*.3,2,0,0,7);cx.fill();cx.strokeStyle='#69db7c99';cx.lineWidth=1;cx.beginPath();cx.ellipse(a.x,a.y,w*.32+1,2.5,0,0,7);cx.stroke();
 cx.save();cx.globalAlpha=a.type==='gh'?fl*.7:fl;cx.translate(Math.round(a.x),Math.round(a.y+(a.type==='gh'?-4+Math.sin(time*3+a.ph)*2:0)));if(a.f<0)cx.scale(-1,1);cx.drawImage(a.hf>0?redOf(im):im,-w/2|0,-h|0,w,h);
 if(a.type==='arq'){cx.fillStyle='#8d6440';for(let i=0;i<11;i++)cx.fillRect(6+Math.round(Math.sin(i/10*Math.PI)*3),-h+8+i,1,1);cx.fillStyle='#e9ecef';cx.fillRect(6,-h+8,1,11)}
 cx.restore();cx.globalAlpha=1;
 if((time*4+a.ph|0)%2){cx.fillStyle=a.type==='gh'?'#d0bfff':'#69db7c';cx.fillRect(a.x-1|0,a.y-h-3|0,2,2)}}
// o que acontece no grimório depois da vitória: Ladislau, selado de novo, ensina sem querer
function studyGrimoire(){play([['n','Com o espírito de Ladislau trancado de novo no círculo, o grimório agora é só papel velho... quase.'],['am','Se for ler, leia só as invocações. A última página é dele. Nunca leia a última página.'],
 ['n','As letras verdes mostram como chamar os ossos do cemitério e os fantasmas da cripta para lutar ao seu lado.'],['mv','Isso... use o meu poder, aprendiz. Um dia você vai querer mais. E eu vou estar aqui.'],['eu','(Vou usar. Mas do meu jeito.)']],
 ()=>{S.nec=1;S.skillPts+=1;recompute();banner('Nova constelação: Necromancia','Menu > Habilidades · +1 ponto de habilidade');tone(120,60,.8,'sawtooth',.06);setTimeout(()=>unlockOutfit('necro'),2600);save()})}
function takeStaff(){if(S.own.includes('mares'))return;S.own.push('mares');play([['n','Encostado na parede, um cajado de madeira escura com uma pedra verde que brilha como vela de cemitério.'],['n','Amaro usou este cajado enquanto Ladislau mandava no corpo dele. Agora ele é seu.']],
 ()=>{banner('Cajado das Marés Mortas','Equipe em Menu > Equipamento');tone(300,900,.4,'triangle',.05);save()})}
// ================= desenho =================
const dark=mk(W,H),dg=dark.getContext('2d');
// luzes: carimbos de gradiente guardados por raio e força (antes criava um gradiente novo por luz a cada quadro)
const LST=new Map();
function lstamp(r,a){const k=r*128+(a*100|0);let c=LST.get(k);if(c)return c;if(LST.size>600)LST.clear();c=mk(r*2,r*2);const g=c.getContext('2d'),q=g.createRadialGradient(r,r,0,r,r,r);q.addColorStop(0,`rgba(0,0,0,${a})`);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,r*2,r*2);LST.set(k,c);return c}
function light(x,y,r,a){if(!litOn)return;x-=cam.x;y-=cam.y;r=Math.max(1,Math.round(r));if(x<-r||y<-r||x>W+r||y>H+r)return;dg.drawImage(lstamp(r,a),Math.round(x-r),Math.round(y-r))}
let litOn=1;
const vis=(x,y,m)=>x>cam.x-m&&x<cam.x+W+m&&y>cam.y-m&&y<cam.y+H+m+30;
function drawProp(o){const im=o.img,w=im.width,h=im.height,x=Math.round(o.x-w/2),y=Math.round(o.y-h);
const hid=h>30&&p&&state!=='title'&&p.y<o.y&&p.y>y+10&&Math.abs(p.x-o.x)<w/2-2;o.al=(o.al??1)+((hid?.45:1)-(o.al??1))*.15;cx.globalAlpha=o.al;
if(OBJ[o.k]&&/^arvore-\d/.test(o.k)){const a=h*.36|0,b=h*.62|0,k=Math.sin(time*1.1+o.x*.03+o.y*.05);cx.drawImage(im,0,b,w,h-b,x,y+b,w,h-b);cx.drawImage(im,0,a,w,b-a,x+(k>.75?1:0),y+a,w,b-a);cx.drawImage(im,0,0,w,a,x+(k>.2?1:k<-.75?-1:0),y,w,a)}
else cx.drawImage(im,x,y);
if(OBJ[o.k]&&o.k==='fonte')for(let i=0;i<10;i++){const t=(time*.9+i/10)%1,a=i*2.4,r=t*13;cx.fillStyle=i%3?'#a5d8ff':'#fff';cx.fillRect(o.x+Math.cos(a)*r|0,y+3-Math.sin(t*3.14)*5+t*t*(17+Math.sin(a)*4)|0,1,t>.6?2:1)}
if(OBJ[o.k]&&o.k==='casa-1')for(let i=0;i<4;i++){const t=(time*.22+i/4)%1,r=1+t*3.4|0;cx.globalAlpha=(1-t)*.45*o.al;cx.fillStyle='#ced4da';cx.fillRect(x+w*.78+Math.sin(t*5+i)*2+t*7-r/2|0,y-2-t*20|0,r+1,r)}
cx.globalAlpha=1}
const REDC=new WeakMap();function redOf(im){let r=REDC.get(im);if(!r){r=tint(im,'#ff3b3b',.55);REDC.set(im,r)}return r}
function drawActor(o){
if(o.ally){drawAlly(o.ally);return}
if(o.img){drawProp(o);return}
if(o.vil){cx.fillStyle='#0006';cx.beginPath();cx.ellipse(o.x,o.y,VFR[o.v.n]?6:3,VFR[o.v.n]?2.5:1.5,0,0,7);cx.fill();
if(VFR[o.v.n]){const v=o.v;if(v.mv){const dx=v.tx-v.x,dy=v.ty-v.y;v.dir=Math.abs(dy)>Math.abs(dx)*1.1?(dy>0?'d':'u'):(dx<0?'l':'r')}
 else if(p&&!p.dead&&dist(v.x,v.y,p.x,p.y)<34){const dx=p.x-v.x,dy=p.y-v.y;v.dir=Math.abs(dy)>Math.abs(dx)?(dy>0?'d':'u'):(dx<0?'l':'r')}
 const d=v.dir||'d',im=VFR[v.n][d==='d'?0:d==='u'?2:1][v.mv?[1,2,3,2][((time*6+v.n|0)%4+4)%4]:0];cx.save();cx.translate(Math.round(o.x),Math.round(o.y));if(d==='l')cx.scale(-1,1);cx.drawImage(im,-im.width/2|0,-im.height);if(v.guard)vSpear(v,im);if(v.gear)vGear(v,d,im);cx.restore();return}
cx.drawImage(o.vil,Math.round(o.x-o.vil.width/2),Math.round(o.y-o.vil.height+(o.mv?-Math.abs(Math.sin(time*10)):0)));return}
const isP=o===p;if(isP&&state==='title')return;const e=o,O=isP?OUTFITS[S.outfit]:null,A0=isP?null:SA[e.type];let A=A0;
let img=isP?O.spr:SP[e.type],flip=isP?p.face<0:(e.mode==='chase'?p.x<e.x:e.tx<e.x),fi=0;
if(isP&&O.fr){const atk=p.atkT>time;let dx=0,dy=0;if(atk){dx=aim.x-p.x;dy=aim.y-(p.y-8)}else if(p.moving){dx=p.dx;dy=p.dy}
 if(dx||dy)p.dir=Math.abs(dy)>Math.abs(dx)*1.1?(dy>0?'d':'u'):(dx<0?'l':'r');const d=p.dir||'d';
 img=O.fr[d==='d'?0:d==='u'?2:1][atk?4:p.moving?[1,2,3,2][(time*9|0)%4]:0];flip=d==='l'}
else if(A){const mv=Math.hypot(e.x-(e.lx??e.x),e.y-(e.ly??e.y))>.02;e.lx=e.x;e.ly=e.y;
 const G=SG[e.type],D=G?.48:.3,busy=e.atkT>time,dp=dist(e.x,e.y,p.x,p.y),rg={skel:200,mush:170,ogre:400,lich:400,pylon:240}[e.type];
 if(e.cd>(e.lcd??e.cd)+.3){if(!busy)e.atkT=time+D*2/3}
 else if(!busy&&!p.dead&&(dp<e.r+12||(G&&rg&&dp<rg&&e.mode==='chase'&&e.cd>0&&e.cd<.16)))e.atkT=time+D;e.lcd=e.cd;
 fi=e.atkT>time?3:(mv||e.type==='bat'||e.type==='ghost')?[0,1,2,1][(time*7+e.t|0)%4]:0;img=A.fr[fi];if(G&&e.atkT>time){fi=Math.max(0,Math.min(2,3*(1-(e.atkT-time)/D)|0));A=G;img=G.fr[fi]}}
const sc=isP?1:e.sc,w=img.width*sc,h=img.height*sc,sw=(isP?(O.sw||img.width):A0?A0.sw:img.width)*sc;
let oy=0,sy=1;if(!isP){if(e.type=='slime'&&!e.fz&&!A){const s=Math.sin(e.t*5);oy=s>0?-s*4:0;sy=s>0?1:1+s*.12}if(e.type=='bat')oy=-6+Math.sin(e.t*9)*2;if(e.type=='lich')oy=-3+Math.sin(e.t*2)*2;if(e.type=='ghost')oy=-4+Math.sin(e.t*2.5)*2}else if(p.moving&&!O.fr)oy=Math.abs(Math.sin(time*12))*-1.5;
cx.fillStyle='#0006';cx.beginPath();cx.ellipse(e.x,e.y,sw*.38,2+sc,0,0,7);cx.fill();if(!isP&&e.mode==='chase'&&!e.dead){cx.strokeStyle=e.boss?'#ff6b6bcc':'#ff6b6b77';cx.lineWidth=1;cx.beginPath();cx.ellipse(e.x,e.y,sw*.4+1,2.5+sc,0,0,7);cx.stroke()}
if(isP&&(p.dead||(p.inv>0&&(time*20|0)%2)))return;
const wnd=!isP&&((e.atk&&e.atk.ph==='w')||e.tw>0)&&(time*12|0)%2,src=isP?(p.hurtT>0?redOf(img):img):(e.hit>0||wnd)?(A?A.F[fi]:SP[e.type+'F']):e.fz>0?(A?A.I[fi]:SP[e.type+'I']):img,dh=h*sy;
cx.save();if(!isP&&e.mode==='ret')cx.globalAlpha=.5;if(!isP&&e.type==='ghost')cx.globalAlpha*=.55+.2*Math.sin(e.t*3);if(e.minion)cx.globalAlpha*=.8;cx.translate(Math.round(e.x),Math.round(e.y+oy));if(isP&&p.dg){const q=Math.min(3,p.dg.t/DG.t*4|0);cx.translate(0,-dh/2|0);cx.rotate(p.dg.rot*q*Math.PI/2);cx.translate(0,dh/2|0)}if(flip)cx.scale(-1,1);cx.drawImage(src,-w/2|0,-dh|0,w,dh|0);cx.restore();if(isP){p.lim=src;p.lfl=flip;drawTorch()}
if(isP){if(O.fr){const d=p.dir||'d',k=p.atkT>time?1.5:1,T={d:[6,-15],u:[6,-15],r:[7,-15],l:[-7,-15]}[d];p.ox=p.x+T[0]*k;p.oy=p.y+T[1]-(k>1?5:0)}
 else{const a=Math.atan2(aim.y-(p.y-8),aim.x-p.x),hx=p.x+p.face*4,hy=p.y-Math.round(img.height*.3),ex=hx+Math.cos(a)*9,ey=hy+Math.sin(a)*9;cx.strokeStyle=(STAFFS[S.staff]||STAFFS.aprendiz).wood;cx.lineWidth=1.5;cx.beginPath();cx.moveTo(hx,hy+2);cx.lineTo(ex,ey);cx.stroke();cx.fillStyle=p.orb;cx.fillRect(ex-1.5|0,ey-1.5|0,3,3);p.ox=ex;p.oy=ey}}
else if(e.hp<e.max&&!e.boss){cx.fillStyle='#000a';const bh=A0?A0.fr[0].height*sc:h;cx.fillRect(e.x-6|0,e.y-bh-4|0,12,2);cx.fillStyle='#ff5c5c';cx.fillRect(e.x-6|0,e.y-bh-4|0,12*e.hp/e.max,2)}}
function draw(){
const sk=shake*(OPC.tre?1:0),sx=sk?(R()-.5)*sk|0:0,sy=sk?(R()-.5)*sk|0:0;
cx.save();cx.translate(sx-cam.x,sy-cam.y);
cx.drawImage(bg,cam.x+OX,cam.y+OY,W,H,cam.x,cam.y,W,H);
for(const z of zs){cx.fillStyle=z.kind==='fire'?'rgba(255,110,40,.16)':'rgba(165,216,255,.14)';cx.beginPath();cx.ellipse(z.x,z.y,z.r,z.r*.7,0,0,7);cx.fill()}
for(const m of mets)if(!m.done&&m.t<=.65){const k=1-m.t/.65;cx.fillStyle=`rgba(255,80,40,${.15+k*.3})`;cx.beginPath();cx.ellipse(m.x,m.y,m.r*k,m.r*.6*k,0,0,7);cx.fill();cx.strokeStyle='#ff6b6b88';cx.beginPath();cx.ellipse(m.x,m.y,m.r,m.r*.6,0,0,7);cx.stroke()}
fxGround();drawTells();// marcas no chão (queimado, geada) ficam por baixo dos drops
for(const q of gems){if(!vis(q.x,q.y,8))continue;const b=Math.sin(time*6+q.x)*1|0,s=q.v>=25?3:q.v>=5?2:1;cx.fillStyle=q.v>=25?'#d0bfff':q.v>=5?'#ffd43b':'#66d9e8';cx.fillRect(q.x-s|0,q.y-2*s+b|0,2*s,4*s);cx.fillRect(q.x-2*s|0,q.y-s+b|0,4*s,2*s);cx.fillStyle='#fff';cx.fillRect(q.x|0,q.y-s+b|0,1,1)}
for(const q of loot){if(!vis(q.x,q.y,8))continue;const it=ITEMS[q.id],b=Math.sin(time*5+q.b)*1.5|0;cx.fillStyle='#0006';cx.fillRect(q.x-2|0,q.y+1|0,5,1);cx.fillStyle=it.c;if(it.nuc){cx.fillRect(q.x-1|0,q.y-5+b|0,3,6);cx.fillRect(q.x-2|0,q.y-3+b|0,5,2);cx.fillStyle='#fff';cx.fillRect(q.x|0,q.y-4+b|0,1,1)}else{cx.fillRect(q.x-2|0,q.y-4+b|0,5,4);cx.fillStyle='#000a';cx.fillRect(q.x-2|0,q.y+b|0,5,1)}}
drawGlints();drawPlants();drawPages();drawBossFx();if(p&&p.room)drawRoom();
const list=p?[p]:[];for(const o of props)if(vis(o.x,o.y,90))list.push(o);for(const e of en)if(vis(e.x,e.y,30))list.push(e);if(p&&p.room)roomActors(list);for(const a of al)if(vis(a.x,a.y,30))list.push({ally:a,x:a.x,y:a.y});for(const v of vils)if(!v.inside&&vis(v.x,v.y,20))list.push({vil:v.img,x:v.x,y:v.y,mv:v.mv,v});villageDraw(list);if(vis(MAYOR.x,MAYOR.y,20))list.push({vil:MAYOR.img,x:MAYOR.x,y:MAYOR.y,v:MAYOR});
list.sort((a,b)=>a.y-b.y);for(const o of list)drawActor(o);
for(const q of amb)if(q.t==='fog'){cx.globalAlpha=Math.min(1,q.life/q.max*2,(q.max-q.life)*2)*.09;cx.fillStyle=q.col;cx.beginPath();cx.ellipse(q.x,q.y,q.r,q.r*.6,0,0,7);cx.fill()}cx.globalAlpha=1;
if(state==='play'&&p){drawGuide();drawDodge();drawAim()}
if(p&&p.room)roomMask();
cx.restore();
// escuridão
// de dia o véu é quase transparente: pinta direto e pula a camada de luzes (economiza muito no celular)
const dkA=p&&p.room?(RM().dk||.06):.08+.6*nightK();litOn=dkA>.12;
if(litOn){dg.globalCompositeOperation='source-over';dg.clearRect(0,0,W,H);dg.fillStyle=`rgba(4,10,26,${dkA})`;dg.fillRect(0,0,W,H);dg.globalCompositeOperation='destination-out';}
fxLights();
for(const l of lamps)light(l.x,l.y,(l.v?30:52)+Math.sin(time*7+l.x)*2,.85);for(const w of wins)light(w.x,w.y,20,.6);for(const q of glows)light(q.x,q.y,q.c?10:26,.5);if(nightK()>.3)PLANTS.forEach((q,i)=>{if(q.k==='flor'&&plantReady(i))light(q.x,q.y-6,12,.5)});light(FX,FY,40,.5);villageLights();roomLights();for(const a of al)light(a.x,a.y-8,14,.45);
for(const b of pr)light(b.x,b.y,28,.7);for(const b of ep)light(b.x,b.y,12,.4);for(const q of gems)light(q.x,q.y,10,.4);for(const q of loot)light(q.x,q.y-2,10,.45);for(const q of amb)if(q.t!=='fog')light(q.x,q.y,8,.35);
for(const m of mets){if(m.boom)light(m.x,m.y,m.r*2.4,.95);else if(m.t<=.65)light(m.x,m.y,m.r*.8,.4)}for(const o of orbs)light(o.x,o.y,34,.8);for(const z of zs)light(z.x,z.y,z.r*1.2,.35);if(p&&p.aura>0)light(p.x,p.y-6,p.auR*1.6,.7);for(const r of rings)light(r.x,r.y,r.r*1.5,.8);for(const b of bolts)for(const q of b.pts)light(q[0],q[1],30,.8);
for(const e of en)if(e.type==='lich'&&vis(e.x,e.y,40))light(e.x,ecy(e),36,.5);
if(litOn)cx.drawImage(dark,0,0);else{cx.fillStyle=`rgba(4,10,26,${dkA})`;cx.fillRect(0,0,W,H)}if(roomFade>0){cx.fillStyle=`rgba(0,0,0,${Math.min(1,roomFade/.3)})`;cx.fillRect(0,0,W,H)}
cx.save();cx.translate(sx-cam.x,sy-cam.y);
cx.globalCompositeOperation='lighter';
for(const z of ZONES)if(z.lock&&S.story<4&&vis(z.x,z.y,z.r+20)){for(let i=0;i<3;i++){cx.strokeStyle=`rgba(151,117,250,${.18+.12*Math.sin(time*3+i*2)})`;cx.lineWidth=2;cx.setLineDash([6,5]);cx.lineDashOffset=-time*14*(i%2?1:-1);cx.beginPath();cx.ellipse(z.x,z.y,z.r+10+i*3,(z.r+10+i*3)*.8,0,0,7);cx.stroke()}cx.setLineDash([])}
for(const q of parts){if(!vis(q.x,q.y,4))continue;cx.globalAlpha=Math.max(0,q.life/q.max);cx.fillStyle=q.col;cx.fillRect(q.x|0,q.y|0,q.sz,q.sz)}
for(const q of amb){if(q.t==='fog')continue;cx.globalAlpha=q.t==='fly'?Math.max(0,Math.sin(time*3+q.ph))*.9:Math.min(1,q.life/q.max*2)*.8;cx.fillStyle=q.col;cx.fillRect(q.x|0,q.y|0,1,1)}cx.globalAlpha=1;
for(const r of rings){cx.strokeStyle=`rgba(${r.col||'165,216,255'},${r.life*2})`;cx.lineWidth=3;cx.beginPath();cx.ellipse(r.x,r.y,r.r,r.r*.75,0,0,7);cx.stroke()}
fxTop();
for(const m of mets)if(!m.done&&m.t<=.65){const k=m.t/.65,fx=m.x+60*k,fy=m.y-200*k;cx.fillStyle='#ff6b1a88';cx.beginPath();cx.arc(fx,fy,7,0,7);cx.fill();cx.fillStyle='#ffd43b';cx.beginPath();cx.arc(fx,fy,3.5,0,7);cx.fill();if(state==='play')parts.push({x:fx,y:fy,vx:R()*20-10,vy:-R()*20,life:.3,max:.3,col:'#ff8a2b',sz:2})}
cx.globalCompositeOperation='source-over';drawRocks();
for(const b of ep){if(b.bone){cx.save();cx.translate(b.x,b.y);cx.rotate(b.a);cx.fillStyle='#e9ecef';cx.fillRect(-3,-1,6,2);cx.fillRect(-4,-2,2,4);cx.fillRect(2,-2,2,4);cx.restore()}else{cx.fillStyle=b.col;cx.beginPath();cx.arc(b.x,b.y,b.r||3,0,7);cx.fill();cx.fillStyle='#fff8';cx.fillRect(b.x-1|0,b.y-1|0,2,2)}}
cx.font='600 8px "Pixelify Sans",sans-serif';cx.textAlign='center';
if(state!=='title'&&!S.house&&vis(790,614,20)){cx.fillStyle='#4a2f1d';cx.fillRect(787,606,2,12);cx.fillStyle='#c92a2a';cx.fillRect(774,600,27,8);cx.fillStyle='#fff';cx.font='600 5px "Pixelify Sans",sans-serif';cx.fillText('VENDE-SE',788,606);cx.font='600 8px "Pixelify Sans",sans-serif'}
if(state!=='title')villageMarks();
if(state!=='title'&&(S.story===2||(S.story===3&&S.frag))&&vis(MAYOR.x,MAYOR.y,20)){const y=MAYOR.y-18+Math.sin(time*4)*2;cx.font='700 11px "Pixelify Sans",sans-serif';cx.fillStyle='#000';cx.fillText('!',MAYOR.x+1,y+1);cx.fillStyle='#ffd43b';cx.fillText('!',MAYOR.x,y);cx.font='600 8px "Pixelify Sans",sans-serif'}
if(state!=='title'&&vis(866,390,20)){const rd=S.q.some(qReady),m=rd?'✓':S.q.length<MAXQ?'!':'';if(m){const y=384+Math.sin(time*4)*2;cx.font='700 11px "Pixelify Sans",sans-serif';cx.fillStyle='#000';cx.fillText(m,867,y+1);cx.fillStyle=rd?'#8ce99a':'#ffd43b';cx.fillText(m,866,y)}cx.font='600 8px "Pixelify Sans",sans-serif'}
for(const t of txt){cx.globalAlpha=Math.min(1,t.life*2.5);cx.fillStyle='#000';cx.fillText(t.t,t.x+1,t.y+1);cx.fillStyle=t.col;cx.fillText(t.t,t.x,t.y)}cx.globalAlpha=1;
cx.restore();
if(state==='title')return;
const boss=en.find(e=>e.boss&&e.mode==='chase');if(boss){const bw=Math.min(220,W*.5);cx.fillStyle='#000a';cx.fillRect(W/2-bw/2,42,bw,5);cx.fillStyle=boss.type==='lich'?'#9775fa':'#ff5c5c';cx.fillRect(W/2-bw/2,42,bw*boss.hp/boss.max,5);cx.fillStyle='#ffe3e3';cx.font='600 8px "Pixelify Sans",sans-serif';cx.textAlign='center';cx.fillText(boss.boss,W/2,39)}
if(!touchMode&&state==='play'){const mx=mouse.x+cam.x,my=mouse.y+cam.y;cx.strokeStyle=en.some(e=>!e.dead&&e.mode!=='ret'&&dist(mx,my,e.x,ecy(e))<e.r+5)?'#ff6b6b':'#ffffffaa';const x=mouse.x|0,y=mouse.y|0;cx.strokeRect(x-2.5,y-2.5,5,5);cx.fillStyle='#fff';cx.fillRect(x,y,1,1)}}
const hudTx={};// números das barras: só mexe no DOM quando mudam
function hud(){if(!p||state==='title')return;$('hpI').style.width=Math.max(0,p.hp/st.maxHp*100)+'%';$('mpI').style.width=p.mp/st.maxMp*100+'%';
{const ht=Math.max(0,Math.ceil(p.hp))+' / '+st.maxHp,mt=Math.floor(p.mp)+' / '+st.maxMp;if(hudTx.h!==ht){hudTx.h=ht;$('hpT').textContent=ht}if(hudTx.m!==mt){hudTx.m=mt;$('mpT').textContent=mt}const lo=!p.dead&&p.hp<st.maxHp*.3;if(hudTx.l!==lo){hudTx.l=lo;$('hpB').classList.toggle('low',lo)}}$('xpI').style.width=(S.lvl>=MAXL?100:S.xp/need(S.lvl)*100)+'%';
S.eq.forEach((id,i)=>{const el=$('s_'+i);if(!el||!id)return;el.lastChild.style.height=Math.min(1,(cd[id]||0)/cdMax(id))*100+'%';el.classList.toggle('lo',p.mp<SKM[id].cost(lv(id))*st.costMul)});
minimap();
if((hudT=(hudT||0)+1)%30===0){survHud();$('clock').textContent=clockTxt();$('clock').classList.toggle('nt',isNight())}
const ab=$('act'),sv=state==='play'&&spot;if(ab.hidden!==!sv)ab.hidden=!sv;if(sv&&ab.dataset.n!==spot.a){ab.dataset.n=spot.a;ab.innerHTML=(touchMode?'':'<kbd>Espaço</kbd> ')+spot.a}
if(touchMode)for(const b of TBS){const id=tbId(b);if(!id)continue;const s=SKM[id]||DGS,c=cd[id]||0,f=id==='base'?0:Math.min(1,c/cdMax(id));if(b.p!==f){b.p=f;b.style.setProperty('--p',f*100)}const t=id!=='base'&&c>.05?(c<1?c.toFixed(1):Math.ceil(c)):'';if(b.em&&b.em.textContent!=t){b.em.textContent=t;b.classList.toggle('cdn',!!t)}b.classList.toggle('lo',id!=='base'&&p.mp<s.cost(lv(id))*st.costMul)}}
const TBS=[...document.querySelectorAll('.tb')],tbId=b=>b.dataset.k==='fb'?'base':b.dataset.k==='dg'?'dodge':S.eq[+b.dataset.k];for(const b of TBS)b.em=b.querySelector('em');
function fit(){const f=$('frame'),a=f.clientWidth/Math.max(1,f.clientHeight);W=Math.max(288,Math.min(512,Math.round(H*a/2)*2));if(cv.width!==W){cv.width=W;dark.width=W;cx.imageSmoothingEnabled=false}}
fit();addEventListener('resize',fit);
// tela de título: câmera passeando pelo mapa
function titleTick(dt){time+=dt;const t=time*.04;cam.x=Math.max(WX0,Math.min(WW-W,720+Math.sin(t)*720-W/2));cam.y=Math.max(WY0,Math.min(WH-H,480+Math.sin(t*1.7)*500-H/2));
for(const e of en){e.t+=dt;const [vx,vy,s]=wander(e,dt);const k=e.type==='slime'?Math.max(0,Math.sin(e.t*5))*2.1:1;e.x+=vx*s*k*dt;e.y+=vy*s*k*dt}
villageTick(dt);
ambient(dt);for(const q of parts){q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt}parts=parts.filter(q=>q.life>0);if(R()<dt*10)parts.push({x:FX+R()*4-2,y:FY-(OBJ.fonte?25:12),vx:R()*16-8,vy:-20-R()*15,life:.6,max:.6,col:'#a5d8ff',sz:1})}
let last=performance.now();
// limita a 60 quadros por segundo: telas de 90/120 Hz gastavam o dobro de bateria e processador
let nextF=0;
let tPause=false; // só os testes (?debug) param o laço para simular quadros na mão
function loop(now){if(tPause){requestAnimationFrame(loop);return}if(now<nextF-2){requestAnimationFrame(loop);return}nextF=Math.max(nextF+1000/60,now-4);const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;padPoll(dt);if(state==='play'){if(hstop>0)hstop-=dt;else update(dt);if(R()<dt*10)parts.push({x:FX+R()*4-2,y:FY-(OBJ.fonte?25:12),vx:R()*16-8,vy:-20-R()*15,life:.6,max:.6,col:'#a5d8ff',sz:1})}else if(state==='title')titleTick(dt);else if(state==='cut'||state==='end'){time+=dt;cutTick(dt);for(const q of parts){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=.95;q.vy*=.95;q.life-=dt}parts=parts.filter(q=>q.life>0);for(const t of txt){t.y-=18*dt;t.life-=dt}txt=txt.filter(t=>t.life>0);for(const e of en)e.t+=dt;shake=Math.max(0,shake-dt*20)}tickBanner(dt);if(!COVER[state]){draw();hud()}requestAnimationFrame(loop)}
// telas que cobrem o jogo: o mundo fica parado e não precisa ser redesenhado (alivia o celular)
const COVER={menu:1,guild:1,shop:1,place:1,map:1};

// ================= menus =================
function fmtTime(s){const m=Math.floor(s/60);return m<60?m+' min':Math.floor(m/60)+' h '+(m%60)+' min'}
function renderTitle(){if(titleView==='login'){renderLogin();return}$('login').hidden=true;$('slotsW').hidden=false;renderAcctBar();$('slots3').classList.remove('pick');$('slots3').innerHTML=[0,1,2].map(i=>{const d=loadSlot(i);const o=OUTFITS[d?d.outfit:'basica'];
return `<div class="sl"><button data-slot="${i}"><img src="${o.img}" alt=""><span>${d?`<b>Espaço ${i+1} · Nível ${d.lvl}</b><small>${esc(o.n)} · ${(DIFS[d.dif]||DIFS.normal).n} · ${d.kills} abates · ${fmtTime(d.time)}${d.hero?' · Herói de Massayo':''}</small>`:`<b>Espaço ${i+1} · vazio</b><small>Começar uma nova aventura</small>`}</span></button>${d?`<button class="del" data-del="${i}">Apagar</button>`:''}</div>`}).join('')}
$('slots3').addEventListener('click',e=>{const s=e.target.closest('[data-slot]'),d=e.target.closest('[data-del]');
if(d){if(!d.classList.contains('sure')){d.classList.add('sure');d.textContent='Confirmar?';setTimeout(()=>{if(d.isConnected){d.classList.remove('sure');d.textContent='Apagar'}},3000);return}try{localStorage.removeItem(SKEY(+d.dataset.del))}catch(err){}if(acct&&!acctOff)api('saves?slot='+(+d.dataset.del),{method:'DELETE'}).catch(()=>{});renderTitle();return}
const df=e.target.closest('[data-dif]');if(df){if(df.dataset.dif==='back')renderTitle();else startSlot(+df.dataset.for,df.dataset.dif);return}
if(s){const i=+s.dataset.slot;if(loadSlot(i))startSlot(i);else difPick(i)}});
function difPick(i){$('slots3').classList.add('pick');$('slots3').innerHTML=`<p class="difh">Quanto você quer sofrer? Dá para trocar depois no Menu, aba Jogo.</p>`+Object.entries(DIFS).map(([k,o])=>`<div class="sl"><button data-dif="${k}" data-for="${i}"><span class="difm" style="background:${o.c}"></span><span><b>${o.n}</b><small>${esc(o.d)}</small></span></button></div>`).join('')+`<div class="sl"><button class="ghost" data-dif="back"><span><b>Voltar</b></span></button></div>`}
function startSlot(i,dif){audio();if(touchMode&&!standalone&&!isFull()){try{const d=document.documentElement;(d.requestFullscreen?d.requestFullscreen({navigationUI:'hide'}):Promise.reject()).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape')).catch(()=>{}).finally(()=>setTimeout(fit,300))}catch(e){}}
slotI=i;const d=loadSlot(i),fresh=!d;S=d||newSave();if(!d&&DIFS[dif])S.dif=dif;st={};p=null;newRun();recompute();p.hp=st.maxHp;p.mp=st.maxMp;follow();
$('lvl').textContent=S.lvl;$('kills').textContent=S.kills;hudInfo();survMsg={};survHud();$('title').classList.remove('on');document.body.classList.remove('intitle');state='play';last=performance.now();
if(fresh||S.story===0){save();sceneArrival()}else{banner('De volta a Massayo',objective()||'Nível '+S.lvl);if(S.story===4&&S.bosses.lich)vicT=1}if(S.migr){delete S.migr;banner('Nova constelação de habilidades','Seus pontos antigos voltaram: distribua no Menu');refreshDot();save()}}
function toTitle(){save();if(updReady){location.reload();return}cut=null;cutCam=null;document.body.classList.remove('incut');$('dlg').classList.remove('on');$('end').classList.remove('on');state='title';document.body.classList.add('intitle');$('gm').classList.remove('on');$('gd').classList.remove('on');$('sh').classList.remove('on');$('pl').classList.remove('on');$('map').classList.remove('on');renderTitle();$('title').classList.add('on');p=null;newRun();bq.length=0}
let dLoss=0,tab='status',sel='base',tv='map',savedMsg=0,xpWarn=0;
function refreshDot(){const a=S.skillPts>0&&SKL.some(canUp),b=S.attrPts>0;$('mbtn').classList.toggle('dot',a||b);
for(const t of document.querySelectorAll('.tabs [data-tab]'))t.classList.toggle('dot',(t.dataset.tab==='tree'&&a)||(t.dataset.tab==='status'&&b))}
function openMenu(t){if(state!=='play')return;state='menu';atkHeld=false;$('banner').classList.remove('on');bT=0;mouse.down=false;for(const k in keys)keys[k]=0;save();tab=t||tab;renderMenu();$('gm').classList.add('on')}
function closeMenu(){if(state!=='menu')return;state='play';$('gm').classList.remove('on');last=performance.now();save()}
function renderMenu(){for(const b of document.querySelectorAll('.tabs [data-tab]'))b.setAttribute('aria-selected',b.dataset.tab===tab);
for(const [k,id] of [['status','pStatus'],['quest','pQuest'],['tree','pTree'],['ward','pWard'],['diary','pDiary'],['ach','pAch'],['game','pGame']])$(id).classList.toggle('on',k===tab);
({status:renderStatus,quest:renderQuest,tree:renderTree,ward:renderWard,diary:renderDiary,ach:renderAch,game:renderGame})[tab]();refreshDot()}
function renderStatus(){const o=OUTFITS[S.outfit],nx=S.lvl>=MAXL?0:need(S.lvl);const f=(v,d)=>(+v).toFixed(d||0).replace('.',',');
const rows=[['Vida máxima',f(st.maxHp)],['Mana máxima',f(st.maxMp)],['Mana por segundo',f(st.regen,1)],['Dano do ataque',f(st.atk)],['Ataques por segundo',f(1/st.atkCd,1)],['Projéteis',st.atkN],['Velocidade',f(st.spd)],['Recargas',st.cdr?'-'+f(st.cdr*100)+'%':'normais'],['Dano recebido',f(st.dmgTaken*100)+'%'],['Experiência',f(st.xpMul*100)+'%'],['Lume arcano (passiva)',f(lumeR())+' de luz'],['Tochas',(S.inv.tocha||0)+(torchOn()?' · uma acesa':'')]];
for(const id of S.eq)if(id)rows.push([SKM[id].n+' '+lv(id),skInfo(SKM[id],lv(id)).split(' · ')[0]]);
$('pStatus').innerHTML=`<div class="stat">
<div class="card2 port"><img src="${o.img}" alt="O maguinho vestindo ${esc(o.n)}"><b>Nível ${S.lvl}</b><p>${esc(o.n)}</p><div class="xbar"><i style="width:${nx?S.xp/nx*100:100}%"></i></div><p>${nx?S.xp+' / '+nx+' de experiência':'Nível máximo'}</p><p>${S.kills} abates · ${fmtTime(S.time)}</p><p>Ranque ${RANKS[rankOf(S.gp)]} · ${S.gold} moedas · ${S.qd} missões</p><p>${esc(STAFFS[S.staff].n)}${S.art?' · '+esc(ARTS[S.art].n):''}</p><p>Ogro: ${S.bosses.ogre?S.bosses.ogre+'× derrotado':'ainda não'} · Ladislau: ${S.bosses.lich?S.bosses.lich+'× derrotado':'ainda não'}</p></div>
<div class="card2"><h4>Atributos</h4><p class="pts">Pontos para distribuir: <b>${S.attrPts}</b></p>${ATTR.map(a=>`<div class="attr"><div><b>${a.n}</b><span>${a.d}</span></div><em>${S.attr[a.k]}</em><button data-act="attr" data-k="${a.k}" ${S.attrPts?'':'disabled'} aria-label="Mais um ponto em ${a.n}">+</button></div>`).join('')}
<p style="margin:10px 0 0"><button class="ghost sm" data-act="attrReset">Redistribuir pontos</button></p></div>
<div class="card2"><h4>Números do mago</h4><dl class="dl">${rows.map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl></div></div>`}
const ICON={skull:'<path d="M12 3a7 7 0 0 0-7 7c0 2.5 1.3 4 2.5 5v3h9v-3c1.2-1 2.5-2.5 2.5-5a7 7 0 0 0-7-7z"/><path class="s" d="M9 18v3M12 18v3M15 18v3"/>',bow:'<path class="s" d="M7 3c8 3 8 15 0 18M7 3v18M4 12h15M16 9l3 3-3 3"/>',ghost:'<path d="M6 21V10a6 6 0 0 1 12 0v11l-2-2-2 2-2-2-2 2-2-2z"/>',flame:'<path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-3 2-4 2-7 1 1 2 2 2 4 1-3 1-5 1-8z"/>',plus:'<path class="s" d="M12 5v14M5 12h14"/>',fast:'<path class="s" d="M5 6l6 6-6 6M12 6l6 6-6 6"/>',meteor:'<path d="M15 8a5 5 0 1 1-.01 0z"/><path class="s" d="M3 3l7 7M8 3l4 4M3 8l4 4"/>',arrow:'<path class="s" d="M4 12h15M13 6l6 6-6 6"/>',crown:'<path d="M3 18h18l-1.5-10-4.5 4-3-7-3 7-4.5-4z"/>',snow:'<path class="s" d="M12 3v18M4 7.5l16 9M20 7.5l-16 9"/>',ring:'<path class="s" d="M12 4a8 8 0 1 0 .01 0zM12 9a3 3 0 1 0 .01 0z"/>',shield:'<path d="M12 2l8 3v7c0 5-4 8-8 10-4-2-8-5-8-10V5z"/>',clock:'<path class="s" d="M12 3a9 9 0 1 0 .01 0zM12 7v5l4 2"/>',heart:'<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z"/>',star:'<path d="M12 2l2.6 7.2H22l-6 4.6 2.3 7.2L12 16.5 5.7 21 8 13.8 2 9.2h7.4z"/>',drop:'<path d="M12 2s7 8 7 13a7 7 0 0 1-14 0c0-5 7-13 7-13z"/>',bolt:'<path d="M13 2L4 14h7l-2 8 9-12h-7z"/>',wing:'<path class="s" d="M4 18c4-1 8-5 9-12M9 18c3-1 6-4 7-9M14 18c2-1 4-3 5-6"/>',orb:'<path d="M12 5a7 7 0 1 0 .01 0z"/><path class="s" d="M12 1v3M12 20v3M1 12h3M20 12h3"/>',orbs:'<path d="M12 6a6 6 0 1 0 .01 0z"/><path class="s" d="M3 4l3 3M21 4l-3 3M3 20l3-3M21 20l-3-3"/>',cloud:'<path d="M6 13a4 4 0 0 1 1-8 5 5 0 0 1 9 1 3.5 3.5 0 0 1 2 7z"/><path d="M12 13l-3 5h3l-1 5 4-7h-3l1-3z"/>',magnet:'<path d="M5 3h4v9a3 3 0 0 0 6 0V3h4v9a7 7 0 0 1-14 0z"/>'};
const reqOk=s=>!s.req||lv(s.req[0])>=s.req[1];
const canUp=s=>{const L=lv(s.id);return L<MAXSK&&L<lvCap()&&reqOk(s)&&S.lvl>=s.lv&&S.skillPts>=1};
const SKPOS={base:[400,222]};for(const k of 'afgrn'){const a=EL[k].ang,ns=SKL.filter(s=>s.el===k&&!s.root),at=(d,da)=>[400+Math.cos(a+da)*d*1.6,222+Math.sin(a+da)*d];SKPOS[ns[0].id]=at(105,0);SKPOS[ns[1].id]=at(190,-.3);SKPOS[ns[2].id]=at(190,.3)}
const STARS=(()=>{let s=7,o='';const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<90;i++)o+=`<circle cx="${(r()*800).toFixed(0)}" cy="${(r()*440).toFixed(0)}" r="${(.4+r()*1.2).toFixed(1)}" fill="#fff" opacity="${(.15+r()*.4).toFixed(2)}"/>`;return o})();
const GLOW='<defs><filter id="gl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
function pips(L,r){if(L<1)return'';const t=tierOf(L),c=(L-1)%3+1;let o='';for(let i=0;i<c;i++){const a=(-90+(i-(c-1)/2)*32)*Math.PI/180;o+=`<circle class="pip" cx="${(Math.cos(a)*(r+8)).toFixed(1)}" cy="${(Math.sin(a)*(r+8)).toFixed(1)}" r="${r>30?6:3.6}" fill="${TIERC[t]}"/>`}return o}
function node(s,x,y,r,big){const L=lv(s.id),t=tierOf(L),up=canUp(s),cl=L?'got':up?'av':reqOk(s)?'req':'';
return `<g class="nd ${cl}${!big&&sel===s.id?' sel':''}" ${big?'':`data-id="${s.id}" tabindex="0" role="button" aria-label="${esc(s.n)}, nível ${L} de ${MAXSK}"`} transform="translate(${x.toFixed(1)},${y.toFixed(1)})" style="--c:${EL[s.el].c}"><circle class="b" r="${r}"${L?` style="stroke:${TIERC[t]}"`:''}/><circle class="ring" r="${r+6}"/><g transform="scale(${(r/22).toFixed(2)}) translate(-12,-12)">${ICON[s.ic]}</g>${pips(L,r)}${up&&!big?`<g transform="translate(${r*.75},${r*.75})"><circle class="upb" r="7"/><path class="upp" d="M-3.5 0h7M0-3.5v7"/></g>`:''}</g>`}
function renderTree(){if(tv==='det')return renderSkill();
let s=`<div class="cst-h"><p class="pts">Pontos de habilidade: <b>${S.skillPts}</b></p><p class="hint">Toque numa estrela para ver os detalhes. Cada cor de pontinho vale 3 níveis: bronze, prata, ouro e astral.</p><button class="ghost sm" data-act="treeReset">Reiniciar</button></div>
<svg viewBox="0 0 800 440" role="img" aria-label="Constelação de habilidades">${GLOW}${STARS}`;
for(const k of ELS()){const ns=SKL.filter(q=>q.el===k&&!q.root);s+=`<g style="--c:${EL[k].c}">`;
 for(const q of ns){const [x1,y1]=SKPOS[q.req[0]],[x2,y2]=SKPOS[q.id];s+=`<line class="ln${lv(q.id)?' got':''}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`}
 const [lx,ly,an]={a:[16,30,'start'],f:[784,30,'end'],g:[16,428,'start'],r:[784,428,'end'],n:[400,436,'middle']}[k];s+=`<text class="bl" x="${lx}" y="${ly}" style="text-anchor:${an}">${EL[k].n}</text></g>`}
for(const q of SKL){if(q.el==='n'&&!S.nec)continue;const [x,y]=SKPOS[q.id];s+=node(q,x,y,q.root?28:21)}
$('pTree').innerHTML=s+'</svg>'}
const fmt=(v,d)=>(+v).toFixed(d||0).replace('.',',');
function skInfo(s,L){L=Math.max(1,L);const o=[];if(s.id==='base')o.push('Dano '+fmt((8+S.lvl*1.1)*st.pw*(1+.08*(L-1))),fmt(1/(.42*(1-.03*(L-1))),1)+' ataques/s');else if(s.dmg)o.push('Dano '+fmt(dm(L,...s.dmg)));
if(s.id==='escudo')o.push('Absorve '+(30+L*12+S.lvl*3));if(s.id==='pulo')o.push('Distância '+(70+L*3));if(s.cd)o.push('Recarga '+fmt(s.cd(L)*(1-st.cdr),1)+' s');if(s.cost&&s.cost(L))o.push(s.cost(L)+' de mana');return o.join(' · ')}
function renderSkill(){const s=SKM[sel],L=lv(s.id),T=tierOf(L),e=EL[s.el],can=canUp(s),pv=v=>'+'+fmt(v,v%1?1:0)+(s.pas[1][0]==='%'?'':' ')+s.pas[1];
const why=L>=MAXSK?'Nível máximo!':!reqOk(s)?`Precisa de ${SKM[s.req[0]].n} no nível ${s.req[1]}.`:S.lvl<s.lv?`Seu personagem precisa chegar ao nível ${s.lv}.`:L>=lvCap()?`Para passar do nível ${L}, seu personagem precisa chegar ao nível ${TIERL[L/3]}.`:S.skillPts<1?'Faltam pontos de habilidade. Você ganha 1 a cada nível.':L?'Pronta para evoluir.':'Pronta para aprender.';
$('pTree').innerHTML=`<div class="skd" style="--c:${e.c}"><div class="skl"><svg viewBox="-62 -66 124 124" aria-hidden="true">${GLOW}${node(s,0,0,40,1)}</svg>
<p class="pts">Pontos: <b>${S.skillPts}</b></p><button data-act="up" ${can?'':'disabled'}>${L?'Evoluir':'Aprender'} · 1 ponto</button>
${s.root?'':`<div class="eqr"><span>Equipar:</span>${SLOTK.map((k,i)=>`<button class="ghost sm${S.eq[i]===s.id?' on':''}" data-act="eq" data-i="${i}" ${L?'':'disabled'} aria-label="Equipar no ${k}">${k}</button>`).join('')}</div>`}<button class="ghost sm" data-act="back">Voltar à constelação</button></div>
<div class="skr"><h3>${esc(s.n)}</h3><p>${e.n} · nível ${L} de ${MAXSK}${T>=0?' · '+TIERN[T]:''}</p><p class="st">${esc(s.d)}</p>
<p class="st">${L?'Agora: '+skInfo(s,L):'No nível 1: '+skInfo(s,1)}${L&&L<MAXSK?'<br>No nível '+(L+1)+': '+skInfo(s,L+1):''}</p>
<p>Cada nível: ${esc(s.up)}. Passivo: ${pv(s.pas[0])} por nível${L?' (agora '+pv(s.pas[0]*L)+')':''}.</p>
<ul class="mil">${s.tiers.map((t,i)=>`<li class="${T>i?'ok':''}" style="--t:${TIERC[i+1]}"><b>Nível ${i*3+4}</b> ${esc(t)}</li>`).join('')}</ul>
<p class="st">${why}</p></div></div>`}
function renderWard(){const sf=Object.keys(STAFFS).filter(k=>S.own.includes(k)),ar=Object.keys(ARTS).filter(k=>S.own.includes(k));
$('pWard').innerHTML=`<h4 class="wh">Cajados</h4><div class="ward gearw">${sf.map(k=>gearCard('staff',k,STAFFS[k])).join('')}</div><h4 class="wh">Artefatos</h4>${ar.length?`<div class="ward gearw">${ar.map(k=>gearCard('art',k,ARTS[k])).join('')}</div>`:'<p class="ghint">Nenhum artefato ainda. O Empório, no noroeste de Massayo, vende artefatos que dão poder elemental ao Orbe arcano.</p>'}<h4 class="wh">Roupas</h4><div class="ward">${OKEYS.filter(k=>!OUTFITS[k].hide||S.nec).map(k=>{const o=OUTFITS[k],own=S.outfits.includes(k),on=S.outfit===k;
return `<div class="oc${on?' on':''}${own?'':' lk'}" style="--c:${o.c}"><img src="${o.img}" alt="${esc(o.n)}"><b>${esc(o.n)}</b><p>${esc(o.bonus)}</p>${own?`<button class="${on?'ghost ':''}sm" data-act="wear" data-k="${k}" ${on?'disabled':''}>${on?'Vestindo':'Vestir'}</button>`:`<p><b style="color:var(--dim)">Bloqueada</b><br>${esc(o.lock)}</p>`}</div>`}).join('')}</div>`}
function renderGame(){$('pGame').innerHTML=`<div class="gopt"><button data-act="save">${savedMsg>performance.now()?'Jogo salvo':'Salvar agora'}</button><p>O jogo também salva sozinho a cada 20 segundos, ao subir de nível e ao abrir este menu. Espaço ${slotI+1}. ${acct?`Conta ${esc(acct.nome)}: a cópia na nuvem vai a cada 2 minutos${cloudOk?' (último envio às '+new Date(cloudOk).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+')':''}.`:'Jogando offline: o save fica só neste aparelho. Entre numa conta na tela de título para guardar na nuvem.'}</p>
<button class="ghost" id="gSound" data-act="sound">Som: ${muted?'desligado':'ligado'}</button>${standalone?'':`<button class="ghost" id="gFull" data-act="full">${isFull()?'Sair da tela cheia':'Tela cheia'}</button>`}${touchMode&&!padOn?'':`<button class="ghost" data-act="mira">Habilidades: ${quick?'lançar ao apertar':'segurar para mirar'}</button>`}<button class="ghost" data-act="ovol">Volume dos efeitos: ${Math.round(OPC.vol*100)}%</button><button class="ghost" data-act="otre">Tremor da tela: ${OPC.tre?'ligado':'desligado'}</button><button class="ghost" data-act="ofx">Efeitos: ${OPC.fx?'completos':'reduzidos'}</button><button class="ghost" data-act="title">Voltar ao título</button>
<div class="difs"><b>Dificuldade</b><div>${Object.entries(DIFS).map(([k,o])=>`<button class="${S.dif===k?'':'ghost'}" data-act="dif" data-d="${k}">${o.n}</button>`).join('')}</div><p>${esc(DF().d)}</p></div>
<dl class="help">${padOn?PHELP():touchMode?'<dt>Joystick</dt><dd>Encoste o dedo na metade esquerda</dd><dt>Ataque</dt><dd>Segure para atacar o monstro mais perto; arraste o dedo para mirar</dd><dt>Esquiva</dt><dd>Rolamento curto na direção do joystick, invulnerável por um instante</dd><dt>Habilidades</dt><dd>Segure para ver o alcance, arraste para mirar e solte para lançar. Sem arrastar, mira sozinho</dd><dt>Minimapa</dt><dd>Toque para abrir o mapa inteiro</dd><dt>Missões</dt><dd>Toque na lista de objetivos, embaixo das barras, para ver os detalhes</dd><dt>Água e Comer</dt><dd>Botões abaixo das barras de vida e mana</dd>':'<dt>WASD</dt><dd>Andar</dd><dt>Clique</dt><dd>Ataque básico (segure); mira no mouse e mostra o alcance</dd><dt>Shift · botão direito</dt><dd>Esquiva: rolamento curto na direção em que você anda (parado, para longe do perigo), invulnerável por um instante. Sem mana; recarrega em 1 s</dd><dt>Q E R F</dt><dd>'+(quick?'Lança na hora, mirando no mouse':'Segure para ver o alcance e mirar com o mouse, solte para lançar. Clique também lança; botão direito ou Esc cancela a mira')+' (Espaço também usa o F)</dd><dt>M</dt><dd>Mapa e guia de onde achar cada monstro</dd><dt>L</dt><dd>Missões em andamento</dd><dt>B · V</dt><dd>Beber água · Comer</dd><dt>Z · X</dt><dd>Poção de vida · Poção de mana</dd><dt>Espaço</dt><dd>Interagir (perto de portas, quadros e água)</dd><dt>Tab · K · C</dt><dd>Menu · Habilidades · Status</dd>'}<dt>Marca vermelha</dt><dd>Golpe chegando: o monstro pisca e marca o chão. Saia de cima ou esquive; depois do golpe ele fica parado um instante</dd></dl></div>`}
$('gm').addEventListener('click',e=>{const t=e.target.closest('[data-tab],[data-act],[data-s],.nd');if(!t)return;if(t.dataset.s){gearAct(t);renderWard();return}
if(t.dataset.tab){tab=t.dataset.tab;renderMenu();return}
if(t.classList.contains('nd')){sel=t.dataset.id;tv='det';renderTree();return}
const a=t.dataset.act;
if(a==='close')closeMenu();
else if(a==='dif'){if(DIFS[t.dataset.d]&&S.dif!==t.dataset.d){S.dif=t.dataset.d;recompute();save();banner('Dificuldade: '+DF().n,'Vale para os monstros que aparecerem daqui em diante')}renderGame()}
else if(a==='qguide'){setGuide(t.dataset.m);hudInfo();renderQuest()}
else if(a==='ovol'){OPC.vol=OPC.vol>=1?0:Math.round((OPC.vol+.25)*100)/100;opcSave();tone(600,900,.08,'triangle',.04);renderGame()}
else if(a==='otre'){OPC.tre=OPC.tre?0:1;opcSave();renderGame()}
else if(a==='ofx'){OPC.fx=OPC.fx?0:1;opcSave();renderGame()}
else if(a==='mira'){quick=!quick;try{localStorage.setItem('maguinho-mira',quick?'1':'0')}catch(e){}renderGame()}
else if(a==='attr'&&S.attrPts>0){S.attr[t.dataset.k]++;S.attrPts--;recompute();renderStatus();tone(600,900,.08,'triangle',.03)}
else if(a==='attrReset'){for(const k in S.attr){S.attrPts+=S.attr[k];S.attr[k]=0}recompute();renderStatus()}
else if(a==='up'){const s=SKM[sel];if(canUp(s)){const L=lv(s.id)+1;S.sk[s.id]=L;S.skillPts--;tone(500,1400,.35,'triangle',.05);
 if(L===1&&!s.root){const i=S.eq.indexOf(null);if(i>=0)S.eq[i]=s.id;banner('Nova habilidade: '+s.n,i>=0?'Equipada no '+SLOTK[i]:'Equipe nos detalhes da habilidade')}
 else if(L>1&&tierOf(L)>tierOf(L-1))banner(s.n+': '+TIERN[tierOf(L)],s.tiers[tierOf(L)-1]);recompute();renderTree()}}
else if(a==='eq'){const i=+t.dataset.i,j=S.eq.indexOf(sel);if(j===i)S.eq[i]=null;else{if(j>=0)S.eq[j]=S.eq[i];S.eq[i]=sel}recompute();renderTree()}
else if(a==='back'){tv='map';renderTree()}
else if(a==='treeReset'){if(!t.classList.contains('sure')){t.classList.add('sure');t.textContent='Confirmar?';return}for(const id in S.sk)S.skillPts+=S.sk[id]-(id==='base'?1:0);S.sk={base:1};S.eq=[null,null,null,null];cd={};recompute();renderTree()}
else if(a==='wear'){S.outfit=t.dataset.k;recompute();renderWard();tone(700,1100,.15,'triangle',.04)}
else if(a==='save'){save();savedMsg=performance.now()+1500;renderGame()}
else if(a==='sound'){setMute(!muted);audio()}
else if(a==='full'){goFull(t=>{closeMenu();banner('Tela cheia indisponível',t)})}
else if(a==='title')toTitle();
refreshDot()});
$('gm').addEventListener('keydown',e=>{const n=e.target.closest&&e.target.closest('.nd');if(n&&(e.key==='Enter'||e.key===' ')){e.preventDefault();sel=n.dataset.id;tv='det';renderTree();const b=document.querySelector('[data-act=up]');if(b)b.focus()}});
$('mbtn').onclick=()=>openMenu();$('qtrack').onclick=()=>openMenu('quest');
$('tSound').onclick=()=>{setMute(!muted);audio()};
// tela cheia: só funciona onde o navegador deixa (iPhone não deixa; lá o jeito é instalar pela tela inicial)
const isFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
const inFrame=(()=>{try{return window.self!==window.top}catch(e){return true}})(),standalone=matchMedia('(display-mode: fullscreen),(display-mode: standalone)').matches||navigator.standalone||!!window.Capacitor;
function fullMsg(){return /iPhone|iPod/.test(navigator.userAgent)?'O iPhone não deixa páginas ficarem em tela cheia. Abra o jogo no Safari e use Compartilhar → Adicionar à Tela de Início: assim ele abre sem a barra do navegador.':inFrame?'Esta página não permite tela cheia. Abra o site do jogo direto no navegador e use Adicionar à tela inicial.':'O navegador recusou a tela cheia. Use o menu do navegador → Adicionar à tela inicial para jogar sem a barra.'}
function goFull(show){const d=document.documentElement,f=d.requestFullscreen||d.webkitRequestFullscreen;if(isFull()){(document.exitFullscreen||document.webkitExitFullscreen).call(document);return}
 const fail=()=>{if(show)show(fullMsg())};if(!f){fail();return}
 try{const r=f.call(d,{navigationUI:'hide'});(r&&r.then?r:Promise.resolve()).then(()=>{try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})}catch(e){}setTimeout(fit,300)}).catch(fail)}catch(e){fail()}}
const tHint=t=>{$('tHint').textContent=t;$('tHint').hidden=false};
$('tFull').onclick=()=>goFull(tHint);if(standalone)$('tFull').hidden=true;
for(const ev of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(ev,()=>{const t=isFull()?'Sair da tela cheia':'Tela cheia';$('tFull').textContent=t;const g=$('gFull');if(g)g.textContent=t;setTimeout(fit,200)});
// ================= interiores: guilda, empório, hospedaria, biblioteca e torre em ruínas =================
// Cada interior fica desenhado no bg, numa faixa abaixo do mapa (y > WH), no seu próprio retângulo. Só se entra pela porta.
// p.room guarda a chave do interior (guild, loja, inn, bib, torre); a câmera fica presa no retângulo e o resto vira breu.
const RY=WH+18,ROOMS={
 guild:{r:GR,n:'Guilda de Aventureiros',out:[806,422]},
 loja:{r:{x:560,y:RY,w:300,h:200},n:'Empório do Velho Tibúrcio',out:[612,422]},
 inn:{r:{x:920,y:RY,w:300,h:200},n:'Hospedaria Maré Mansa',out:[612,632]},
 bib:{r:{x:-300,y:RY,w:300,h:200},n:'Biblioteca de Massayo',out:[850,334]},
 torre:{r:{x:1280,y:RY,w:300,h:200},n:'Ruínas da torre de Ladislau',out:[TWR.x+40,TWR.y-58],dk:.5}};
for(const k in ROOMS){const q=ROOMS[k],r=q.r;Object.assign(q,{k,F:r.y+52,DX:r.x+r.w/2,furn:[],npc:[],spots:[],lights:[]})}
const RM=()=>ROOMS[p.room]||ROOMS.guild;
const rmk=(w,h,f)=>{const c=mk(w,h);f(c.getContext('2d'));return c};
function radd(Q,img,x,y,sw,sh,k){const o={img,x,y,k:'g-'+k};props.push(o);Q.furn.push(o);if(sw)solids.push({x:x-sw/2,y:y-sh,w:sw,h:sh});return o}
const RGBC={};const rgb=c=>RGBC[c]||(RGBC[c]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)));
// pinta o retângulo inteiro do interior (piso, parede do fundo, paredes dos lados e da frente com a porta) de uma vez, com ImageData
function hall(Q,floor,wall){const {x:X,y:Y,w:Wd,h:Hd}=Q.r,F=Q.F,DX=Q.DX,b=bg.getContext('2d'),im=b.createImageData(Wd,Hd),D=im.data;
 for(let j=0;j<Hd;j++)for(let i=0;i<Wd;i++){const x=X+i,y=Y+j;let c;
  if(i<8||i>=Wd-8)c=(i===7||i===Wd-8)&&y>=F?'#4a2f1d':'#2e1f16';
  else if(j>=Hd-8)c=Math.abs(x-DX)<14?(j<Hd-6?'#e9d9a8':'#c8b27a'):j===Hd-8?'#4a2f1d':'#2e1f16';
  else if(y<F)c=wall(x,y,y-Y,F-y);else c=floor(x,y,y-F);
  const v=rgb(c),k=(j*Wd+i)*4;D[k]=v[0];D[k+1]=v[1];D[k+2]=v[2];D[k+3]=255}
 b.setTransform(1,0,0,1,0,0);b.putImageData(im,X+OX,Y+OY);b.setTransform(1,0,0,1,OX,OY);
 const P=(x,y,w,h,c)=>{b.fillStyle=c;b.fillRect(x,y,w,h)};
 P(DX-16,Y+Hd-10,2,10,'#3a2416');P(DX+14,Y+Hd-10,2,10,'#3a2416');P(DX-11,Y+Hd-18,22,8,'#6b3a2a');for(let x=DX-10;x<DX+11;x+=2)P(x,Y+Hd-17,1,6,'#8a4f3a');
 solids.push({x:X,y:Y,w:Wd,h:F-Y+2},{x:X,y:Y,w:10,h:Hd},{x:X+Wd-10,y:Y,w:10,h:Hd},{x:X,y:Y+Hd-8,w:DX-14-X,h:8},{x:DX+14,y:Y+Hd-8,w:X+Wd-DX-14,h:8});return P}
// pisos e paredes
const flWood=(a,b2)=>(x,y,dy)=>{const row=dy/6|0,j=(row*37)%29,seam=dy%6===0,joint=(x+j*3)%42===0;return seam||joint?'#4e3220':hash2(x>>1,y)<.05?'#6e4729':row%2?a:b2};
const flTile=(a,b2,ln)=>(x,y,dy)=>{const tx=(x>>3),ty=(dy>>3);return x%8===0||dy%8===0?ln:(tx+ty)%2?a:hash2(x>>1,y>>1)<.06?ln:b2};
const wlPlank=(c1,c2,trim)=>(x,y,dy,up)=>up<=9?(up===9?'#a47a52':up<=2?'#2e1c10':'#5c3b1e'):dy<5?(dy<2?'#2a1d14':'#4a2f1d'):x%16===0?c2:hash2(x>>2,y>>2)<.1?c2:c1;
const wlStone=(c1,c2,m)=>(x,y,dy,up)=>{if(dy<5)return dy<2?'#1c1520':'#2e2636';const r=dy/7|0,mort=dy%7===0||(x+(r%2)*9)%18===0;return mort?m:hash2(x>>2,y>>2)<.15?c2:c1};
// ---- móveis em pixel ----
function shelfImg(w,h,sd,dark){return rmk(w,h,q=>{q.fillStyle=dark?'#2a1a10':'#3a2416';q.fillRect(0,0,w,h);q.fillStyle=dark?'#4a2f1d':'#5c3b1e';q.fillRect(2,2,w-4,h-4);
 const rows=Math.max(1,(h-4)/9|0);for(let r=0;r<rows;r++){q.fillStyle=dark?'#2a1a10':'#3a2416';q.fillRect(2,10+r*9,w-4,2);let x=3;while(x<w-4){const k=(sd*7+x*13+r*31)%11,bw=k%3?2:3,bh=7-((k+r)%3);if(k===5){x+=3;continue}
  q.fillStyle=['#8a1c1c','#1c4f8a','#2b8a3e','#c9a227','#6b4a2b','#5f3dc4','#a5552a','#495057'][(k+r*3+sd)%8];q.fillRect(x,3+r*9+(7-bh),bw,bh);q.fillStyle='#ffffff30';q.fillRect(x,3+r*9+(7-bh),1,bh);x+=bw+((k%4)?0:1)}}})}
const deskImg=(w,c1,c2)=>rmk(w,16,q=>{q.fillStyle='#2e1c10';q.fillRect(1,6,w-2,10);q.fillStyle=c1;q.fillRect(0,4,w,6);q.fillStyle=c2;q.fillRect(0,4,w,1);q.fillStyle='#3a2416';q.fillRect(2,10,2,6);q.fillRect(w-4,10,2,6)});
const candle=(q,x,y)=>{q.fillStyle='#f1e3c4';q.fillRect(x,y,2,4);q.fillStyle='#ffd43b';q.fillRect(x,y-2,2,2);q.fillStyle='#fff3bf';q.fillRect(x,y-2,1,1)};
const BARREL=rmk(10,12,q=>{q.fillStyle='#7a4f2a';q.fillRect(0,1,10,11);q.fillStyle='#9c6b3d';q.fillRect(1,0,8,12);q.fillStyle='#3a2416';q.fillRect(0,3,10,1);q.fillRect(0,9,10,1)});
const TABLE=rmk(26,18,q=>{q.fillStyle='#3a2416';q.fillRect(11,8,4,10);q.fillStyle='#6b4a2b';q.beginPath();q.ellipse(13,7,13,6,0,0,7);q.fill();q.fillStyle='#8d6440';q.beginPath();q.ellipse(13,6,12,4.5,0,0,7);q.fill();q.fillStyle='#c9a227';q.fillRect(6,3,3,3);q.fillStyle='#fff3bf';q.fillRect(6,3,3,1);q.fillStyle='#a47a52';q.fillRect(17,4,4,3)});
const STOOL=rmk(8,7,q=>{q.fillStyle='#3a2416';q.fillRect(1,3,1,4);q.fillRect(6,3,1,4);q.fillStyle='#8d6440';q.fillRect(0,1,8,3);q.fillStyle='#a47a52';q.fillRect(0,1,8,1)});
// ---- gente dos interiores: roupas novas recoloridas e acessórios (espada, escudo, arco, cajado...) desenhados por cima ----
Object.assign(VARS,{16:[4,(h,s,v)=>RED(h,s)?[212,.12,Math.min(1,v*1.25)]:null],17:[1,(h,s,v)=>h>=60&&h<=170&&s>.2?[195,s*.35,Math.min(1,v*1.25)]:null],18:[4,(h,s,v)=>RED(h,s)?[150,s*.5,v*.38]:null],
 19:[0,(h,s,v)=>h>=18&&h<=40&&s>.75&&v>.7?[95,s*.7,v*.8]:null],20:[0,(h,s,v)=>h>=18&&h<=40&&s>.75&&v>.7?[268,s*.6,v*.7]:null],21:[4,(h,s,v)=>RED(h,s)?[28,s*.55,v*.6]:null],22:[3,(h,s,v)=>h>=190&&h<=250&&s>.2?[22,s*.55,v*.8]:null],
 23:[0,(h,s,v)=>h>=18&&h<=40&&s>.75&&v>.7?[205,s*.8,v*.85]:null],24:[1,(h,s,v)=>h>=60&&h<=170&&s>.2?[285,s*.55,v*.8]:null],25:[2,(h,s,v)=>h>=250&&h<=320&&s>.2?[8,s*.9,v*.9]:null]});
function vGear(v,d,im){const h=im.height,g=v.gear,P=(x,y,w,hh,c)=>{cx.fillStyle=c;cx.fillRect(x,y,w,hh)},back=d==='u';
 if(g==='espada'||g==='guerreiro'){P(5,-12,1,8,'#ced4da');P(5,-12,1,1,'#fff');P(4,-13,3,1,'#c9a227');P(5,-15,1,2,'#6b4a2b')}
 if(g==='guerreiro'){if(back){P(-4,-h+9,8,9,'#1c4f8a');P(-3,-h+10,6,7,'#2f6fb3');P(-1,-h+12,2,3,'#ffd43b')}else{P(-10,-17,5,8,'#3a2416');P(-9,-16,3,6,'#1c4f8a');P(-8,-14,1,2,'#ffd43b')}}
 if(g==='arco'){for(let i=0;i<13;i++){const x=(back?0:-7)+Math.round(Math.sin(i/12*Math.PI)*3);P(x,-h+7+i,1,1,'#8d6440')}P(back?2:-5,-h+7,1,13,'#e9ecef')}
 if(g==='cajado'){P(7,-h+3,1,h-3,'#6b4a2b');P(6,-h+1,3,3,v.gem||'#74c0fc');P(6,-h+1,1,1,'#fff')}
 if(g==='adaga'){P(-6,-11,1,4,'#ced4da');P(-7,-12,3,1,'#495057')}
 if(g==='viola'&&!back){P(-3,-13,7,6,'#8a4f2a');P(-2,-12,5,4,'#a5552a');P(0,-11,1,1,'#2a1a10');P(3,-19,1,7,'#5c3b1e');P(3,-20,2,1,'#3a2416')}
 if(g==='livro'&&!back){P(-6,-14,5,4,'#8a1c1c');P(-5,-14,3,1,'#f3e4c3')}
 if(g==='avental'&&!back){P(-3,-13,6,8,'#f1e3c4');P(-3,-13,6,1,'#c9b48f')}}
// a Capitã Iracema: armadura de placas, capa vermelha, tabardo azul da guilda e a espada na cintura (desenho novo, 18×28)
const CAPI=spr(["......oooooo......",".....oHHhhHHo.....","....oHHhHHHHHo....","....oHhHHHHHHo....","....oHSHHHHSHo....","....oHSSSSSSHo....","....oSoSSSSoSo....","....oSSSSSSrSo....",".....oSSssSSoHo...","......oossooHho...",
 "..ooWWWoYYoWWWHo..",".oCWMMMoBBoMMMHHo.",".oCmMMmoBYoMmmHCo.",".oCoomoBBYBomooCo.",".oCoSoBBYBBBoSoCo.",".oCoSoBBBBBBoSoCo.",".ocoSoyYYYYyoSoco.",".ocooobBBMBboYYYo.",".occoobBBMBbooMoo.","..ocoobBBBBbo.Mo..","..ocoobbBbbbo.Mo..","..oocobbobbbo.oo..",
 "....ooLLooLLo.....","....oLLLooLLLo....","....oLLloolLLo....","....oLLloolLLo....","....ollloollllo...",".....oooo.oooo...."],
 {o:'#1a1016',H:'#2b2230',h:'#5a4a62',S:'#c98a5a',s:'#9a5f3a',r:'#e8b48a',W:'#e6ecf2',M:'#a9b4c2',m:'#646f82',B:'#2f6fb3',b:'#1c4072',Y:'#f2c14e',y:'#a8742a',C:'#b0343c',c:'#6e1f2c',L:'#6b4528',l:'#3a2418'});
function rnpc(Q,o){o.room=Q.k;Q.npc.push(o);WHO[o.id]=[o.nm,o.col];return o}
function npcTalk(v){if(v.f){v.f();return}
 if(v.first&&v.lore&&!S.lore[v.lore]&&(!v.need||v.need())){play(v.first.map(t=>Array.isArray(t)?t:[v.id,t]),()=>learn(v.lore));return}
 const pool=S.hero&&v.htk?v.htk:v.tk;v.li=((v.li??R()*pool.length|0)+1)%pool.length;const t=pool[v.li];play(Array.isArray(t)?t:[[v.id,t]])}
// ================= diário do aventureiro: livros, pistas, páginas e conversas =================
const LORE=[
// livros da biblioteca (estantes)
{id:'b_fund',c:'livro',t:'Crônica da fundação de Massayo',o:'Uma estante da biblioteca',x:['"Massayo nasceu de pescadores e salineiros que ergueram casas de taipa entre o mar e a lagoa."','"Os antigos diziam maçayó: o que tapa o alagadiço. Do nome do brejo veio o nome da vila."','"O primeiro senhor da terra foi Dom Teotônio, que fincou a paliçada no ano em que os mortos andaram."']},
{id:'b_teo',c:'livro',t:'Dom Teotônio, o Senhor das Runas',o:'Uma estante da biblioteca',x:['"Avô do atual Dom Aurélio, Teotônio partiu moço para estudar nas academias arcanas de além-mar."','"Voltou mestre das runas de selagem, coisa rara nas Alagoas. Dizia que magia boa é a que tranca, não a que queima."','"Foi o único em toda a província a dominar o Selo das Sete Voltas, que prende uma alma sem matá-la."']},
{id:'b_lad',c:'livro',t:'Ladislau do Jaraguá',o:'Uma estante da biblioteca',x:['"Nascido no porto do Jaraguá, Ladislau lia aos três anos e conjurava aos nove. Ganhou de presente a velha torre do nordeste."','"Prodígio e vaidoso, tinha um só medo: morrer. Gastou a vida tentando escrever o fim da morte."','"Ladislau virou necromante: chamava os ossos do cemitério e os fantasmas da cripta para lutar por ele."','"De seus estudos nasceu o Grimório das Marés Mortas, que nenhum mago decente deveria abrir."']},
{id:'b_noite',c:'livro',t:'A Noite dos Mortos Andantes',o:'Uma estante da biblioteca',x:['"Há sessenta anos, os mortos do cemitério se levantaram e bateram nas portas de Massayo."','"Não era castigo do céu: era Ladislau, testando no povo a sua magia de voltar da cova."','"Dom Teotônio subiu sozinho à torre. Desceu ao amanhecer, de cabelo branco, e nunca mais falou daquela noite."']},
{id:'b_selo',c:'livro',t:'Tratado dos selos de alma',o:'Uma estante da biblioteca',x:['"Um selo de alma não mata: prende. O espírito selado se esconde no objeto que mais amou em vida: um anel, um cajado, um livro."','"Quem toca o objeto e lê o que nele está escrito abre uma porta por dentro."','"Por isso a regra mais antiga dos magos: nunca leia em voz alta um grimório selado."']},
{id:'b_frag',c:'livro',t:'O selo partido',o:'Uma estante da biblioteca',x:['"Para que ninguém abrisse a torre, Dom Teotônio partiu a chave do selo em fragmentos e os espalhou."','"Um deles, contam os caçadores, foi engolido pelo Ogro do covil ao sul, que gosta de pedra brilhante."','"O selo também escondia a torre dos olhos do povo: por sessenta anos, ninguém viu torre nenhuma no nordeste, e ela virou conto de avó."','"Sem a chave inteira, o selo racha com o tempo. Quando a magia enfraquece, a torre volta a aparecer. E por rachadura pequena passa gente pequena."']},
{id:'b_guilda',c:'livro',t:'Livro de registros da Guilda',o:'Uma estante da biblioteca',x:['"Amaro Cavalcante, mago, ranque B. Bom de fogo, ruim de paciência. Fala em ser o maior mago das Alagoas."','"Última anotação, com a letra da Capitã Iracema: saiu sozinho para investigar as luzes roxas na torre. Não voltou."','"Recompensa da guilda para quem trouxer notícias: em aberto."']},
{id:'b_cordel',c:'livro',t:'Cordel do mago que não queria morrer',o:'Uma estante da biblioteca',x:['"Lá na torre do nordeste / morava um mago vaidoso / que de medo do coveiro / ficou ruim e ambicioso."','"Mas Dom Teotônio veio / com sete voltas de runa / e trancou o tal Ladislau / sem ouro e sem fortuna."','"Cuidado, menino curioso / com livro velho e fechado: / quem lê o que não devia / acaba sendo lido ao lado."']},
{id:'b_bichos',c:'livro',t:'Bestiário de bolso do Seu Bartolomeu',o:'Uma estante da biblioteca',x:['"Slime não tem osso, mas tem raiva. Brota das poças de lodo do pântano a leste."','"Morcego dorme de dia nas cavernas do paredão e sai em bando quando escurece."','"Lobo só caça à noite. Fogo espanta, tocha salva."']},
{id:'b_atlas',c:'livro',t:'Atlas das Alagoas',o:'Uma estante da biblioteca',x:['"Entre o mar de águas mornas e as lagoas Mundaú e Manguaba fica a terra de Massayo."','"Ao norte, o paredão de pedra e suas cavernas. A leste, o rio e o pântano. A oeste, o cemitério velho."','"No canto nordeste, só mato. (Na margem, a lápis, letra nova: a torre apareceu de novo este ano.)"']},
{id:'b_estrelas',c:'livro',t:'As constelações arcanas',o:'Uma estante da biblioteca',x:['"Todo mago carrega um céu por dentro. No centro, o Orbe arcano; em volta, as estrelas do fogo, do gelo e do raio."','"Quem acende uma estrela nova aprende um poder. Quem acende todas, dizem, conversa com o céu."']},
{id:'b_receitas',c:'livro',t:'Receitas da Maré Mansa',o:'Uma estante da biblioteca',x:['"Sururu ao coco: lave bem o sururu, refogue no coentro e na cebola, e só depois o leite de coco."','"Na margem, a letra da Dona Socorro: o Amaro comia dois pratos. Disse que ia pagar quando voltasse da torre."']},
// pistas dos interiores
{id:'p_teo',c:'pista',t:'O retrato de Dom Teotônio',o:'Na biblioteca',x:['Um homem de cabelo branco, de bengala de runas na mão. Na moldura, gravado: "O que se tranca com amor não se abre com vaidade."']},
{id:'p_recibo',c:'pista',t:'O recibo do Empório',o:'Com o Velho Tibúrcio, no Empório',x:['Recibo do Empório: "Uma lente de ler runas apagadas, um pé de cabra e duas velas de sebo. Comprador: Amaro Cavalcante. Pago em núcleos de cristal."']},
{id:'p_quarto',c:'pista',t:'O bilhete do quarto 3',o:'Na hospedaria',x:['Preso na porta do quarto 3, um bilhete amassado:','"Dona Socorro, guarde minhas coisas. Vou até a torre ver essas luzes. Se for o que eu penso, volto rico e famoso. Pago o sururu na volta. Amaro."']},
{id:'p_grim',c:'pista',t:'O Grimório das Marés Mortas',o:'Nas ruínas da torre',x:['O livro está aberto, mas as páginas estão em branco. Quando você chega perto, letras roxas sobem do papel como fumaça:','"Leitor... todo leitor é uma porta. Abra-se para mim."','Você fecha o livro depressa. O couro está quente, como se respirasse.']},
{id:'p_mochila',c:'pista',t:'A mochila de Amaro',o:'Nas ruínas da torre',x:['Uma mochila de couro com a insígnia da guilda, ranque B. Dentro: a lente de ler runas, duas velas pela metade e um pé de cabra torto.','Ele entrou pela rachadura do selo. Foi a lente que leu o grimório para ele. Ao lado, o cajado velho de Amaro, largado: ele trocou pelo cajado de Ladislau.']},
{id:'p_marcas',c:'pista',t:'Riscos na parede',o:'Nas ruínas da torre',x:['Riscados na pedra, com a ponta de alguma coisa, centenas de vezes:','"EU NÃO SOU ELE. EU NÃO SOU ELE. MEU NOME É AMARO."']},
{id:'p_lad',c:'pista',t:'O retrato de Ladislau',o:'Nas ruínas da torre',x:['O quadro de um homem jovem de olhos fundos, com o porto do Jaraguá ao fundo. Alguém arranhou o rosto dele com raiva.','Embaixo, uma placa de bronze: "Ladislau do Jaraguá, que não aceitou o fim."']},
// páginas do diário de Amaro, espalhadas pelo mundo
{id:'pg1',c:'pagina',t:'Página 1 do diário de Amaro',o:'Na beira do Pântano dos Slimes',x:['"Dia 1. A capitã não me deixou ir. Fui assim mesmo. As luzes roxas vêm da torre, tenho certeza. Daqui do pântano dá para ver."']},
{id:'pg2',c:'pagina',t:'Página 2 do diário de Amaro',o:'Perto das Cavernas dos Morcegos',x:['"Dia 3. Contornei o paredão. O selo da torre está rachado no pé da escada: dá para passar de lado, se a gente prender a respiração."']},
{id:'pg3',c:'pagina',t:'Página 3 do diário de Amaro',o:'No Cemitério Velho',x:['"Dia 5. Toda vez que a torre brilha, as covas daqui se mexem. É a mesma magia. O livro da biblioteca tinha razão."']},
{id:'pg4',c:'pagina',t:'Página 4 do diário de Amaro',o:'No Bosque dos Cogumelos',x:['"Dia 7. Entrei. Tem um livro aberto no meio da sala, e as letras só aparecem com a lente. Ele sabia o meu nome antes de eu dizer."']},
{id:'pg5',c:'pagina',t:'Página 5 do diário de Amaro',o:'Na Mata dos Lobos',x:['"Dia 9. Leio toda noite. Achei o cajado e o amuleto dele num baú e coloquei os dois. Ouço uma voz velha que me promete o que eu quiser. Acho que já não quero ir embora."']},
{id:'pg6',c:'pagina',t:'Última página do diário de Amaro',o:'Nas ruínas da torre',x:['"Dia... não sei. Ele diz que eu sou o corpo e ele é o nome. Às vezes eu acordo com as mãos brilhando roxo."','"Se alguém achar isto: o mago da torre não sou eu. Não me mate. Me tire daqui."']},
// conversas que ficam anotadas
{id:'r_ira',c:'relato',t:'A Capitã Iracema sobre Amaro',o:'Converse com a Capitã Iracema',x:['Amaro é o mago mais talentoso que a guilda já registrou, e o mais teimoso. A capitã proibiu a ida dele à torre. Ele foi mesmo assim.']},
{id:'r_cic',c:'relato',t:'Cícero, o parceiro de Amaro',o:'Converse com os aventureiros da guilda',x:['Cícero Machado fez dupla com Amaro por cinco anos. Conta que, nas últimas semanas, Amaro só falava de um livro "que ensina a não morrer".']},
{id:'r_cant',c:'relato',t:'A moda do Zé Cantador',o:'Ouça o violeiro da hospedaria',x:['Na hospedaria, o Zé Cantador canta que Dom Teotônio não matou Ladislau: só trancou. "Quem tranca guarda, e o que se guarda um dia volta."']},
{id:'r_bene',c:'relato',t:'Dona Benedita lembra de Amaro',o:'Converse com a bibliotecária',x:['A bibliotecária conta que Amaro passou dias lendo o tratado dos selos de alma e o livro de Ladislau, e saiu sem devolver a lente de leitura que pegou emprestada.']},
{id:'r_aur',c:'relato',t:'Dom Aurélio e o avô',o:'Converse com Dom Aurélio na vila',x:['Dom Aurélio guarda a bengala de runas do avô, Dom Teotônio. Diz que o velho, já no leito de morte, repetia: "o selo aguenta enquanto ninguém ler o livro".']}];
const LOREM=Object.fromEntries(LORE.map(l=>[l.id,l])),LCAT={livro:'Livros da biblioteca',pista:'Pistas',pagina:'Páginas do diário de Amaro',relato:'Conversas'},LCC={livro:'#e9d9a8',pista:'#ffd43b',pagina:'#d0bfff',relato:'#8ce99a'};
function learn(id){if(!S.lore||S.lore[id]||!LOREM[id])return;S.lore[id]=1;const L=LOREM[id],n=LORE.filter(q=>q.c===L.c&&S.lore[q.id]).length,t=LORE.filter(q=>q.c===L.c).length;
 banner('Anotado no diário: '+L.t,LCAT[L.c]+' '+n+'/'+t+' · Menu > Diário');tone(900,1300,.15,'triangle',.04);achCheck();save()}
function readLore(id,who){const L=LOREM[id];if(!L)return;WHO.lv=[who||L.t,LCC[L.c]];play(L.x.map(t=>['lv',t]),()=>learn(id))}
// páginas do diário de Amaro espalhadas pelo mapa: brilham no chão até alguém pegar
const PAGES=[{id:'pg1',x:1312,y:500},{id:'pg2',x:470,y:-96},{id:'pg3',x:-24,y:540},{id:'pg4',x:30,y:-24},{id:'pg5',x:40,y:1040}];
function pageSpot(){for(const q of PAGES)if(!S.lore[q.id]&&dist(p.x,p.y,q.x,q.y)<16)return{n:'Página',a:'Ler a página rasgada',f:()=>readLore(q.id)};return null}
function drawPages(){for(const q of PAGES){if(S.lore[q.id]||!vis(q.x,q.y,10))continue;const b=Math.sin(time*3+q.x)*1|0;cx.fillStyle='#0005';cx.fillRect(q.x-3,q.y+1,7,1);
 cx.fillStyle='#f3e4c3';cx.fillRect(q.x-3,q.y-5+b,6,6);cx.fillStyle='#c9b48f';cx.fillRect(q.x+2,q.y-5+b,1,6);cx.fillStyle='#6b4a2b';cx.fillRect(q.x-2,q.y-3+b,4,1);cx.fillRect(q.x-2,q.y-1+b,3,1);
 const k=(time*.8+q.x*.01)%1;cx.globalAlpha=(1-k)*.8;cx.strokeStyle='#d0bfff';cx.lineWidth=1;cx.beginPath();cx.ellipse(q.x,q.y-2,3+k*7,2+k*4,0,0,7);cx.stroke();cx.globalAlpha=1;
 if((time*2+q.y|0)%3===0){cx.fillStyle='#fff';cx.fillRect(q.x+3,q.y-8+b,1,1)}}}
// ================= conquistas: marcos do jogador, com prêmio =================
// p: progresso [atual, meta]; r: prêmio (g moedas, sk pontos de habilidade, at pontos de atributo, it [item, qtd])
const nLore=c=>LORE.filter(q=>q.c===c&&S.lore[q.id]).length,tLore=c=>LORE.filter(q=>q.c===c).length;
const ACH=[
{id:'abate1',n:'Primeira vitória',d:'Derrote o seu primeiro monstro.',p:()=>[S.kills,1],r:{g:10}},
{id:'guilda',n:'Nome no livro',d:'Registre-se na Guilda de Aventureiros.',p:()=>[S.story>=2?1:0,1],r:{g:30}},
{id:'abate100',n:'Caçador de Massayo',d:'Derrote 100 monstros.',p:()=>[S.kills,100],r:{it:['pv1',3]}},
{id:'abate500',n:'Terror da mata',d:'Derrote 500 monstros.',p:()=>[S.kills,500],r:{sk:1}},
{id:'nivel10',n:'Aprendiz não mais',d:'Chegue ao nível 10.',p:()=>[S.lvl,10],r:{g:200}},
{id:'nivel20',n:'Mago de verdade',d:'Chegue ao nível 20.',p:()=>[S.lvl,20],r:{at:2}},
{id:'ogro',n:'Barriga do Ogro',d:'Derrote o Ogro do covil e recupere o fragmento do selo.',p:()=>[S.bosses.ogre?1:0,1],r:{g:250}},
{id:'heroi',n:'Herói das Alagoas',d:'Arranque Ladislau do corpo de Amaro.',p:()=>[S.hero?1:0,1],r:{sk:2}},
{id:'ritual',n:'Quem tranca guarda',d:'Derrote Ladislau 3 vezes.',p:()=>[S.bosses.lich,3],r:{g:1500}},
{id:'ranqueC',n:'Ranque C',d:'Alcance o ranque C na guilda.',p:()=>[rankOf(S.gp),3],r:{g:150}},
{id:'ranqueA',n:'Ranque A',d:'Alcance o ranque A na guilda.',p:()=>[rankOf(S.gp),5],r:{sk:1}},
{id:'missoes',n:'Mão na massa',d:'Conclua 10 missões da guilda.',p:()=>[S.qd,10],r:{g:200}},
{id:'vizinho',n:'Bom vizinho',d:'Atenda 5 pedidos dos moradores.',p:()=>[NQ.filter(q=>nqS(q.id)&&nqS(q.id).s===2).length,5],r:{it:['cuscuz',3]}},
{id:'leitor',n:'Rato de biblioteca',d:'Leia 6 livros da biblioteca.',p:()=>[nLore('livro'),6],r:{at:1}},
{id:'sabio',n:'Biblioteca inteira',d:'Leia todos os livros da biblioteca.',p:()=>[nLore('livro'),tLore('livro')],r:{sk:1}},
{id:'paginas',n:'Nas pegadas de Amaro',d:'Ache todas as páginas do diário de Amaro.',p:()=>[nLore('pagina'),tLore('pagina')],r:{g:400}},
{id:'misterio',n:'Investigador',d:'Encontre todas as pistas e ouça todas as conversas sobre o caso.',p:()=>[nLore('pista')+nLore('relato'),tLore('pista')+tLore('relato')],r:{it:['pm2',3]}},
{id:'bestiario',n:'Conheço essa fera',d:'Veja todas as criaturas do bestiário.',p:()=>[Object.keys(S.bs).length,Object.keys(BINFO).length],r:{g:300}},
{id:'explorar',n:'Pé na estrada',d:'Visite todos os habitats em volta de Massayo.',p:()=>[Object.keys(S.zv).length,ZONES.length+NZONES.length],r:{g:150}},
{id:'coruja',n:'Coruja',d:'Esteja fora da muralha à meia-noite.',p:()=>[S.ach.coruja?1:0,1],r:{it:['tocha',3]}},
{id:'casa',n:'Lar, doce lar',d:'Compre a casa de Massayo.',p:()=>[S.house,1],r:{it:['tapioca',5]}},
{id:'rico',n:'Bolso cheio',d:'Junte 3000 moedas.',p:()=>[S.gold,3000],r:{at:1}}];
const ACHM=Object.fromEntries(ACH.map(a=>[a.id,a]));
const rwTxt=r=>[r.g?r.g+' moedas':'',r.sk?'+'+r.sk+' ponto'+(r.sk>1?'s':'')+' de habilidade':'',r.at?'+'+r.at+' ponto'+(r.at>1?'s':'')+' de atributo':'',r.it?r.it[1]+' × '+ITEMS[r.it[0]].n:''].filter(Boolean).join(' · ');
let achT=0;
function achGive(a){S.ach[a.id]=1;const r=a.r;if(r.g)S.gold+=r.g;if(r.sk)S.skillPts+=r.sk;if(r.at)S.attrPts+=r.at;if(r.it)addItem(r.it[0],r.it[1]);banner('Conquista: '+a.n,'Prêmio: '+rwTxt(r));tone(660,1320,.35,'triangle',.06);setTimeout(()=>tone(990,1980,.3,'triangle',.05),160);hudInfo();refreshDot()}
function achCheck(){if(!S||!S.ach||state==='title')return;for(const a of ACH){if(S.ach[a.id])continue;const [c,m]=a.p();if(c>=m)achGive(a)}}
function achTick(dt){achT-=dt;if(achT>0)return;achT=1;if(!p.room){const z=zoneAt(p.x,p.y)||NZONES.find(q=>zd(q,p.x,p.y)<1);if(z&&!S.zv[z.n])S.zv[z.n]=1;
 if(!S.ach.coruja&&!inTown(p.x,p.y)&&(S.clk%1440)<30&&!p.dead)achGive(ACHM.coruja)}achCheck()}
// ================= salão da guilda (o primeiro interior) =================
const GX=GR.x,GY=GR.y,GW=GR.w,GH=GR.h,GF=GY+52,GDX=GX+GW/2; // GF: onde começa o piso; GDX: meio da porta
const RFURN=ROOMS.guild.furn;let roomT=0;
function buildRoom(){const b=bg.getContext('2d');b.setTransform(1,0,0,1,OX,OY);const P=(x,y,w,h,c)=>{b.fillStyle=c;b.fillRect(x,y,w,h)};
 P(WX0,WH,CW,RH,'#07060a');
 for(let y=GF;y<GY+GH-8;y++){const row=(y-GF)/6|0,j=(row*37)%29;for(let x=GX+8;x<GX+GW-8;x++){const seam=(y-GF)%6===0,joint=(x-GX+j*3)%42===0;b.fillStyle=seam||joint?'#4e3220':(row%2?'#80542f':'#8a5c35');if(!seam&&!joint&&hash2(x>>1,y)<.05)b.fillStyle='#6e4729';b.fillRect(x,y,1,1)}}
 // parede do fundo: pedra, rodapé de madeira e viga
 for(let y=GY;y<GF;y++)for(let x=GX;x<GX+GW;x++){const r=(y-GY)/7|0,mortar=(y-GY)%7===0||(x+(r%2)*9)%18===0;let c=mortar?'#4e453f':hash2(x>>2,y>>2)<.15?'#776b61':'#6d6259';if(y<GY+5)c=y<GY+2?'#2a1d14':'#4a2f1d';if(y>=GF-9)c=y===GF-9?'#a47a52':y>=GF-2?'#2e1c10':'#5c3b1e';b.fillStyle=c;b.fillRect(x,y,1,1)}
 for(let x=GX+20;x<GX+GW-10;x+=46){P(x,GY,4,GF-GY-9,'#3a2416');P(x,GY,1,GF-GY-9,'#5c3b1e')}
 // paredes dos lados e da frente (com a porta)
 for(const x0 of [GX,GX+GW-8]){P(x0,GY,8,GH,'#2e1f16');P(x0+(x0===GX?7:0),GF,1,GH-52,'#4a2f1d')}
 P(GX,GY+GH-8,GW,8,'#2e1f16');P(GX,GY+GH-8,GW,1,'#4a2f1d');P(GDX-14,GY+GH-8,28,8,'#c8b27a');P(GDX-14,GY+GH-8,28,2,'#e9d9a8');P(GDX-16,GY+GH-10,2,10,'#3a2416');P(GDX+14,GY+GH-10,2,10,'#3a2416');
 P(GDX-11,GY+GH-18,22,8,'#6b3a2a');for(let x=GDX-10;x<GDX+11;x+=2)P(x,GY+GH-17,1,6,'#8a4f3a');
 // tapete
 const tx=GDX-26,ty=GY+96;P(tx,ty,52,84,'#c9a227');P(tx+2,ty+2,48,80,'#7a1f1f');P(tx+5,ty+5,42,74,'#8a2a22');for(let y=ty+9;y<ty+78;y+=10)for(let x=tx+9;x<tx+46;x+=10){P(x+2,y,2,1,'#c9a227');P(x+1,y+1,4,1,'#c9a227');P(x+2,y+2,2,1,'#c9a227')}
 // janela, quadro de missões, estandarte, mural dos ranques, lareira
 const win=x=>{P(x-1,GY+10,18,17,'#3a2416');P(x,GY+11,16,15,'#ffe8a8');P(x,GY+11,16,6,'#fff3bf');P(x+7,GY+11,2,15,'#3a2416');P(x,GY+17,16,2,'#3a2416');P(x-2,GY+26,20,2,'#5c3b1e')};win(GX+40);
 P(GX+76,GY+9,40,26,'#3a2416');P(GX+78,GY+11,36,22,'#a0703f');for(const [x,y,c] of [[81,13,'#f3e4c3'],[89,15,'#fff3bf'],[98,12,'#f3e4c3'],[106,15,'#ffe8cc'],[83,22,'#fff3bf'],[93,23,'#f3e4c3'],[103,22,'#ffe8cc']]){P(GX+x,GY+y,6,7,c);P(GX+x+2,GY+y,2,1,'#c92a2a');P(GX+x+1,GY+y+3,4,1,'#8a7f72');P(GX+x+1,GY+y+5,3,1,'#8a7f72')}
 P(GDX-10,GY+5,20,2,'#3a2416');P(GDX-9,GY+7,18,26,'#1c4f8a');P(GDX-9,GY+7,2,26,'#2b5c8a');for(let i=0;i<5;i++)P(GDX-9+i*2,GY+33+i,18-i*4,1,'#1c4f8a');P(GDX-5,GY+12,10,9,'#c92a2a');P(GDX-4,GY+21,8,2,'#c92a2a');P(GDX-3,GY+23,6,1,'#c92a2a');P(GDX-1,GY+13,2,8,'#ffd43b');P(GDX-3,GY+15,6,2,'#ffd43b');
 P(GX+186,GY+11,30,22,'#5c3b1e');P(GX+188,GY+13,26,18,'#2b2118');RANKC.forEach((c,i)=>{P(GX+190+(i%4)*6,GY+15+(i/4|0)*8,4,5,c)});
 P(GX+234,GY+6,40,GF-GY-6,'#5c5650');for(let y=GY+6;y<GF;y+=5)for(let x=GX+234+((y/5|0)%2)*4;x<GX+274;x+=8)P(x,y,7,4,'#6f6860');P(GX+232,GY+16,44,4,'#3a2416');P(GX+242,GY+26,24,GF-GY-26,'#1a120c');P(GX+244,GF-4,20,4,'#2a1d14');
 // móveis com profundidade: viram props (o mago passa na frente e atrás) e travam o caminho
 const F=(w,h,f)=>{const c=mk(w,h);f(c.getContext('2d'));return c},add=(img,x,y,sw,sh,k)=>{const o={img,x,y,k:'g-'+k};props.push(o);RFURN.push(o);solids.push({x:x-sw/2,y:y-sh,w:sw,h:sh})};
 add(F(24,40,q=>{q.fillStyle='#3a2416';q.fillRect(0,0,24,40);q.fillStyle='#5c3b1e';q.fillRect(2,2,20,36);for(let r=0;r<4;r++){q.fillStyle='#3a2416';q.fillRect(2,10+r*9,20,2);for(let i=0;i<9;i++){q.fillStyle=['#8a1c1c','#1c4f8a','#2b8a3e','#c9a227','#6b4a2b','#5f3dc4'][(i+r*2)%6];q.fillRect(3+i*2,3+r*9,2,7-((i+r)%3))}}}),GX+22,GF+4,22,6,'estante');
 add(F(14,24,q=>{q.fillStyle='#3a2416';q.fillRect(6,8,2,16);q.fillRect(3,22,8,2);q.fillStyle='#5c3b1e';q.fillRect(1,5,12,5);q.fillStyle='#f3e4c3';q.fillRect(1,2,6,4);q.fillRect(7,2,6,4);q.fillStyle='#8a7f72';q.fillRect(2,3,4,1);q.fillRect(8,3,4,1);q.fillRect(2,4,3,1);q.fillStyle='#c92a2a';q.fillRect(7,2,1,6)}),GX+46,GF+26,8,4,'atril');
 add(F(36,20,q=>{q.fillStyle='#3a2416';q.fillRect(2,8,3,12);q.fillRect(31,8,3,12);q.fillStyle='#6b4a2b';q.fillRect(0,6,36,5);q.fillStyle='#8d6440';q.fillRect(0,6,36,1);for(const [x,c,h] of [[3,'#ff6b6b',5],[8,'#4dabf7',4],[13,'#69db7c',6],[19,'#b197fc',4],[25,'#ffd43b',5]]){q.fillStyle='#e9ecef';q.fillRect(x,6-h,3,h);q.fillStyle=c;q.fillRect(x,8-h,3,h-2)}q.fillStyle='#868e96';q.fillRect(29,2,5,4)}),GX+40,GY+128,34,6,'alquimia');
 add(F(20,16,q=>{q.fillStyle='#212529';q.beginPath();q.ellipse(10,10,9,6,0,0,7);q.fill();q.fillStyle='#343a40';q.fillRect(2,6,16,2);q.fillStyle='#2b8a3e';q.beginPath();q.ellipse(10,6,7,2,0,0,7);q.fill();q.fillStyle='#ff6b1a';q.fillRect(6,14,8,2)}),GX+24,GY+150,16,6,'caldeirao');
 add(F(90,20,q=>{q.fillStyle='#4a2f1d';q.fillRect(0,4,90,16);q.fillStyle='#6b4a2b';q.fillRect(0,4,90,4);q.fillStyle='#8d6440';q.fillRect(0,4,90,1);q.fillStyle='#3a2416';for(let x=10;x<90;x+=20)q.fillRect(x,8,1,12);q.fillStyle='#ffd43b';q.fillRect(14,2,3,2);q.fillRect(16,1,2,1);q.fillStyle='#e9ecef';q.fillRect(60,1,10,3);q.fillStyle='#8a7f72';q.fillRect(61,2,8,1);q.fillStyle='#66d9e8';q.fillRect(40,1,2,3);q.fillStyle='#9775fa';q.fillRect(44,2,2,2)}),GX+246,GY+94,88,10,'balcao');
 const table=F(26,18,q=>{q.fillStyle='#3a2416';q.fillRect(11,8,4,10);q.fillStyle='#6b4a2b';q.beginPath();q.ellipse(13,7,13,6,0,0,7);q.fill();q.fillStyle='#8d6440';q.beginPath();q.ellipse(13,6,12,4.5,0,0,7);q.fill();q.fillStyle='#c9a227';q.fillRect(6,3,3,3);q.fillStyle='#fff3bf';q.fillRect(6,3,3,1);q.fillStyle='#a47a52';q.fillRect(17,4,4,3)});
 add(table,GX+110,GY+150,22,6,'mesa');add(table,GX+196,GY+164,22,6,'mesa');
 const barrel=F(10,12,q=>{q.fillStyle='#7a4f2a';q.fillRect(0,1,10,11);q.fillStyle='#9c6b3d';q.fillRect(1,0,8,12);q.fillStyle='#3a2416';q.fillRect(0,3,10,1);q.fillRect(0,9,10,1)});
 add(barrel,GX+280,GY+150,8,4,'barril');add(barrel,GX+272,GY+160,8,4,'barril');add(barrel,GX+282,GY+170,8,4,'barril');
 // mesa de guerra da capitã, com o mapa de Massayo aberto
 add(F(34,18,q=>{q.fillStyle='#3a2416';q.fillRect(3,9,3,9);q.fillRect(28,9,3,9);q.fillStyle='#6b4a2b';q.fillRect(0,5,34,6);q.fillStyle='#8d6440';q.fillRect(0,5,34,1);q.fillStyle='#e9d9a8';q.fillRect(4,2,26,6);q.fillStyle='#c9b48f';q.fillRect(4,7,26,1);
  q.fillStyle='#4dabf7';q.fillRect(20,3,2,4);q.fillStyle='#2b8a3e';q.fillRect(7,3,6,2);q.fillStyle='#8a1c1c';q.fillRect(26,2,2,2);q.fillStyle='#212529';q.fillRect(14,4,2,2);q.fillStyle='#ffd43b';q.fillRect(10,2,1,3)}),GX+150,GY+76,32,6,'mesa-guerra');
 // paredes como sólidos
 solids.push({x:GX,y:GY,w:GW,h:GF-GY+2},{x:GX,y:GY,w:10,h:GH},{x:GX+GW-10,y:GY,w:10,h:GH},{x:GX,y:GY+GH-8,w:GDX-14-GX,h:8},{x:GDX+14,y:GY+GH-8,w:GX+GW-GDX-14,h:8})}
buildRoom();
{const Q=ROOMS.guild;
 Q.spots.push({x:GX+96,y:GF+8,a:'Ver o quadro de missões',f:()=>openGuild('board')},{x:GX+201,y:GF+8,a:'Ver os ranques',f:()=>openGuild('rank')},{x:GX+40,y:GY+136,a:'Usar a bancada de alquimia',f:()=>openGuild('alch')},{x:GX+46,y:GF+32,a:'Ler o bestiário',f:()=>openMap('best')},
  {x:GX+246,y:GY+104,a:'Falar com a Quitéria (balcão)',f:()=>openGuild('counter')},{x:GX+254,y:GF+10,a:'Aquecer-se na lareira',f:()=>{say(p.x,p.y-24,'que quentinho…','#ffa94d');S.son=Math.min(100,S.son+2);survHud()}},
  {x:GX+150,y:GY+84,a:'Olhar o mapa da mesa de guerra',f:()=>play([['n','No mapa de Massayo, a capitã marcou com alfinete vermelho a torre a nordeste. Ao lado, escrito a carvão: "Amaro: dia 9 sem notícia".']])});
 rnpc(Q,{id:'qt',nm:'Quitéria, escrivã da guilda',sh:'Quitéria',n:13,col:'#a5d8ff',x:GX+246,y:GY+82,dir:'d',a:'Falar com a Quitéria (balcão)',f:()=>openGuild('counter')});
 rnpc(Q,{id:'ir',nm:'Capitã Iracema, mestra da guilda',sh:'Capitã Iracema',n:'cap',im:CAPI,col:'#74c0fc',x:GX+164,y:GY+96,a:'Falar com a Capitã Iracema',lore:'r_ira',need:()=>S.story>=2,
  first:['Você quer saber do Amaro? Então escute, que eu só conto uma vez.','Talento ele tinha de sobra. Juízo, não. Eu proibi a ida dele à torre, e ele foi mesmo assim, de madrugada, sem avisar ninguém.','Comecei a contar os dias no mapa da mesa. Se você achar qualquer coisa dele, uma página, um bilhete, me traga. Ninguém da minha guilda fica para trás.'],
  tk:['Postura, aventureiro. Monstro sente medo de longe.','Ranque não se compra no balcão: se ganha no quadro de missões.','Pegue missões do seu tamanho. Um ranque acima, no máximo. Coragem demais enche cemitério.','A biblioteca aqui do lado tem o livro de registros da guilda. Inclusive o do Amaro.','Tem página do diário do Amaro espalhada por aí. Os bichos arrastam tudo o que acham.'],
  htk:['O Amaro está se recuperando aqui na guilda. Graças a você, o mapa da mesa ficou sem alfinete vermelho.','Você trouxe de volta um dos meus. Enquanto eu for capitã, aqui é a sua casa.','O espírito de Ladislau se esconde no círculo da torre. Se for chamar ele de novo, vá preparado.']});
 rnpc(Q,{id:'lia',nm:'Lia, espadachim de ranque C',sh:'Lia',n:14,col:'#63e6be',x:GX+96,y:GY+152,dir:'r',gear:'espada',a:'Conversar com Lia',tk:['Os slimes não aparecem do nada, sabia? Eles brotam dos poços de lodo do pântano. Fique longe das poças se não quiser ser cercado.','Cogumelo que anda nasce nos anéis de cogumelo do bosque roxo. Se vir um anel brilhando, prepare a área.','A Capitã me promoveu ao ranque C mês passado. Ainda estou comemorando.','De noite eu não saio da muralha sem uma tocha. Aprendi do jeito difícil.']});
 rnpc(Q,{id:'barto',nm:'Bartô, arqueiro de ranque D',sh:'Bartô',n:15,col:'#8ce99a',x:GX+212,y:GY+166,dir:'l',gear:'arco',a:'Conversar com Bartô',tk:['Os morcegos dormem nas cavernas do paredão, ao norte. De dia só uns poucos vigiam as bocas. De noite… saem todos de uma vez.','Os lobos fazem toca debaixo das pedras da mata a sudoeste. Vi as tocas de longe: ossos pra todo lado.','A cripta do cemitério fica escura de dia. Quando o sol cai, é dela que saem os fantasmas.','Anoto tudo no bestiário ali do atril. Mate o bastante de uma criatura e você aprende onde bater.','Achei um papel rasgado perto das cavernas, com a letra do Amaro. O vento levou antes que eu lesse. Deve estar por lá ainda.']});
 rnpc(Q,{id:'cic',nm:'Cícero Machado, guerreiro de ranque B',sh:'Cícero',n:16,col:'#ced4da',x:GX+120,y:GY+112,dir:'d',gear:'guerreiro',a:'Conversar com Cícero',lore:'r_cic',need:()=>S.story>=2,
  first:['Cinco anos fazendo dupla com o Amaro. Eu no escudo, ele no fogo. Ninguém derrubava a gente.','Nas últimas semanas ele mudou. Só falava de um livro que "ensina a não morrer". Passava a noite na biblioteca.','Se ele estiver vivo, está naquela torre. E se não for mais ele lá dentro... eu não sei se consigo levantar o escudo contra o meu parceiro.'],
  tk:['Escudo na frente, mago atrás. É assim que se volta inteiro.','O Ogro do covil investe em linha reta. Sai de lado e ele dá com a cara na pedra.','Ranque B não é só força. É saber a hora de voltar para casa.'],htk:['Você trouxe o Amaro de volta. Eu devo a minha vida a você, mago. Literalmente: era a vida do meu parceiro.','O Amaro ainda acorda de noite falando sozinho. Mas acorda como ele mesmo. Isso basta.']});
 rnpc(Q,{id:'graca',nm:'Graça, curandeira de ranque D',sh:'Graça',n:17,col:'#fff3bf',x:GX+184,y:GY+166,dir:'r',gear:'cajado',gem:'#fff3bf',a:'Conversar com Graça',tk:['Aroeira fecha ferida, flor-da-lua devolve a mana. A bancada de alquimia está aí do lado, não tem desculpa.','Poção boa é poção tomada antes de precisar. Depois é tarde.','Já curei a Capitã três vezes. Ela diz que foi arranhão. Não foi.'],htk:['Cuidei do Amaro a semana toda. O corpo sara rápido. A cabeça demora mais.']});
 rnpc(Q,{id:'zuza',nm:'Zuza, batedor de ranque E',sh:'Zuza',n:18,col:'#69db7c',x:GX+268,y:GY+136,dir:'l',gear:'adaga',a:'Conversar com Zuza',tk:['Psiu. Dizem que o Velho Tibúrcio vendeu umas coisas estranhas pro Amaro antes dele sumir. Pergunte lá no Empório.','A Dona Socorro guardou o quarto do Amaro na hospedaria. Ninguém mexe lá desde então.','Na biblioteca tem um retrato do Dom Teotônio que dá arrepio. Parece que o velho olha pra gente.','Fantasma não gosta de luz. Mas também não gosta de gente. Então...'],htk:['Eu sabia que o Amaro estava vivo! Apostei dez moedas com o Bartô. Ele ainda não pagou.']});
 rnpc(Q,{id:'tonico',nm:'Tonico, novato de ranque F',sh:'Tonico',n:19,col:'#a9e34b',x:GX+124,y:GY+152,dir:'l',gear:'espada',a:'Conversar com Tonico',tk:['Também sou ranque F! A gente devia formar uma dupla. Eu seguro a espada... de madeira, mas seguro.','A Capitã me olhou feio só porque eu chamei ela de "tia". Nunca mais.','Um dia vou ter o meu nome no mural dos ranques. Você vai ver!'],htk:['Você é o meu herói! Quer dizer... depois da Capitã. Não conta pra ela.']});
 rnpc(Q,{id:'amaro',nm:'Amaro Cavalcante, mago de ranque B',sh:'Amaro',n:20,col:'#d0bfff',x:GX+64,y:GY+170,dir:'r',gear:'cajado',gem:'#9775fa',a:'Conversar com Amaro',cond:()=>S.hero,
  tk:['Eu li o que não devia. Achei que era mais esperto que o livro. Não era.','Lembro de pedaços: a voz dele, as mãos brilhando, o cemitério tremendo. E da sua magia batendo no escudo. Obrigado.','A Capitã me deu bronca por três dias seguidos. Eu mereci cada palavra.','Se for ao círculo da torre chamar Ladislau, não escute o que ele diz. Ele sabe mentir com a nossa voz.','Se estudar o grimório, use só as invocações. Ossos e fantasmas obedecem a quem chama. A última página, nunca.']})}
function drawGuild(){const t=time,fx=GX+254,fy=GF-6;
 for(let i=0;i<7;i++){const k=(t*1.6+i/7)%1,x=fx-8+((i*5)%16)+Math.sin(t*6+i)*1.5,y=fy-k*16;cx.fillStyle=k<.3?'#fff3bf':k<.6?'#ffd43b':'#ff6b1a';cx.globalAlpha=1-k;cx.fillRect(x|0,y|0,k<.5?3:2,k<.5?3:2)}cx.globalAlpha=1;cx.fillStyle='#3a2416';cx.fillRect(fx-9,fy+1,18,2);
 for(let i=0;i<3;i++){const k=(t*.8+i/3)%1;cx.fillStyle='#8ce99a';cx.globalAlpha=1-k;cx.fillRect(GX+21+i*3,GY+141-k*8|0,1,1)}cx.globalAlpha=1;
 if(S.bosses.ogre){const x=GX+246,y=GY+30;cx.fillStyle='#3a2416';cx.fillRect(x-1,y-2,18,3);cx.fillStyle='#ffd43b';cx.fillRect(x,y-8,3,6);cx.fillRect(x+13,y-8,3,6);cx.fillStyle='#e9c46a';cx.fillRect(x+1,y-11,2,3);cx.fillRect(x+14,y-11,2,3)}
 if(S.bosses.lich){const x=GX+134,y=GY+14;cx.fillStyle='#2b1d4a';cx.fillRect(x,y,8,10);cx.fillStyle='#b197fc';cx.fillRect(x+1,y+1,6,8);cx.fillStyle='#ffd43b';cx.fillRect(x+3,y+3,2,4)}
 if(!S.hero&&S.story>=2&&(t*2|0)%2){cx.fillStyle='#e03131';cx.fillRect(GX+163,GY+71,2,2)}}
ROOMS.guild.draw=drawGuild;
// ================= Empório do Velho Tibúrcio =================
{const Q=ROOMS.loja,{x:X,y:Y,w:Wd,h:Hd}=Q.r,F=Q.F,P=hall(Q,flTile('#9c5a3c','#a8653f','#6e3b26'),wlPlank('#5a4632','#4a3826'));
 // prateleira de cajados na parede e o letreiro
 P(X+14,Y+12,120,30,'#3a2416');P(X+16,Y+14,116,26,'#2a1d14');for(let i=0;i<9;i++){const x=X+22+i*12,c=['#8d6440','#5c3b1e','#c9a227','#495057','#3b5bdb'][i%5],g=['#74c0fc','#ff6b6b','#ffd43b','#b197fc','#69db7c'][i%5];P(x,Y+18,2,20,c);P(x-1,Y+16,4,3,g);P(x-1,Y+16,1,1,'#fff')}
 P(X+156,Y+8,64,14,'#5c3b1e');P(X+158,Y+10,60,10,'#c9a227');b2txt(X+188,Y+18,'EMPÓRIO','#3a2416');
 for(const x of [X+236,X+262])win2(P,x,Y+10);
 // balcão, vitrine de artefatos, bola de cristal, barris e caixote
 radd(Q,rmk(120,20,q=>{q.fillStyle='#4a2f1d';q.fillRect(0,4,120,16);q.fillStyle='#6b4a2b';q.fillRect(0,4,120,4);q.fillStyle='#8d6440';q.fillRect(0,4,120,1);q.fillStyle='#3a2416';for(let x=12;x<120;x+=24)q.fillRect(x,8,1,12);
  q.fillStyle='#ffd43b';q.fillRect(20,1,4,3);q.fillRect(26,2,3,2);q.fillStyle='#868e96';q.fillRect(56,0,8,4);q.fillStyle='#ced4da';q.fillRect(55,0,10,1);q.fillStyle='#e9d9a8';q.fillRect(90,1,10,3);q.fillStyle='#8a7f72';q.fillRect(91,2,8,1)}),X+150,F+46,118,10,'balcao-loja');
 radd(Q,rmk(44,22,q=>{q.fillStyle='#3a2416';q.fillRect(0,6,44,16);q.fillStyle='#a5d8ff55';q.fillRect(2,0,40,10);q.fillStyle='#e7f5ff';q.fillRect(2,0,40,1);q.fillStyle='#5c3b1e';q.fillRect(0,9,44,3);
  for(const [x,c] of [[8,'#ff6b6b'],[18,'#74c0fc'],[28,'#ffe066'],[37,'#d0bfff']]){q.fillStyle=c;q.fillRect(x-2,4,4,4);q.fillStyle='#fff';q.fillRect(x-2,4,1,1)}}),X+50,F+92,42,8,'vitrine');
 radd(Q,rmk(14,22,q=>{q.fillStyle='#3a2416';q.fillRect(5,10,4,12);q.fillRect(2,20,10,2);q.fillStyle='#9775fa';q.beginPath();q.arc(7,6,6,0,7);q.fill();q.fillStyle='#d0bfff';q.fillRect(4,2,3,3);q.fillStyle='#fff';q.fillRect(4,2,1,1)}),X+250,F+96,8,4,'bola-cristal');
 radd(Q,BARREL,X+28,F+130,8,4,'barril');radd(Q,BARREL,X+38,F+136,8,4,'barril');radd(Q,rmk(14,12,q=>{q.fillStyle='#8d6440';q.fillRect(0,0,14,12);q.fillStyle='#6b4a2b';q.fillRect(0,0,14,1);q.fillRect(0,11,14,1);q.fillRect(0,0,1,12);q.fillRect(13,0,1,12);q.fillRect(1,5,12,1)}),X+270,F+136,12,4,'caixote');
 Q.lights.push({x:X+250,y:F+86,r:22,c:'#9775fa'},{x:X+50,y:F+80,r:18});
 Q.spots.push({x:X+150,y:F+56,a:'Ver os cajados no balcão',f:()=>{stab='staff';openShop()}},{x:X+50,y:F+100,a:'Ver a vitrine de artefatos',f:()=>{stab='art';openShop()}},
  {x:X+250,y:F+104,a:'Olhar a bola de cristal',f:()=>play([['n',S.hero?'Na bola de cristal, uma luz roxa pisca no círculo da torre, paciente como quem espera.':'Na bola de cristal, por um instante, você vê um rapaz de túnica roxa lendo um livro no escuro. Ele levanta os olhos e sorri com a boca de outra pessoa.']])});
 rnpc(Q,{id:'tib',nm:'Velho Tibúrcio, dono do Empório',sh:'Tibúrcio',n:21,col:'#d0bfff',x:X+150,y:F+30,dir:'d',a:'Falar com o Velho Tibúrcio',lore:'p_recibo',need:()=>S.story>=2,
  first:['O Amaro? Ah, freguês bom, pagava em núcleo de cristal. Deixe ver... guardei o recibo da última compra dele.',['n','Tibúrcio tira um papel amarelado da gaveta.'],'Uma lente de ler runas apagadas. Coisa fina, de antes do Dom Teotônio. Eu perguntei para que ele queria. Ele só riu e disse "para ler o que ninguém lê".','Se eu soubesse, não tinha vendido.'],
  tk:['Cajado bom é como sapato: tem que caber na mão de quem usa.','Artefato é coisa séria. Um de cada vez no peito, senão a magia briga com ela mesma.','Quando o ranque sobe, a vitrine abre. Regra da casa, e regra da Capitã.','Tenho cajado de carvalho, de cristal, rúnico... e um estelar que eu nem sei de onde veio.'],
  htk:['O Herói de Massayo no meu Empório! Vou pendurar um retrato seu atrás do balcão.','Joguei fora todas as lentes de ler runas que sobraram. Nunca mais vendo uma.']})}
ROOMS.loja.draw=()=>{const Q=ROOMS.loja,{x:X}=Q.r;if((time*3|0)%4===0){cx.fillStyle='#fff';cx.fillRect(X+246,Q.F+76,1,1)}};
// ================= Hospedaria Maré Mansa =================
{const Q=ROOMS.inn,{x:X,y:Y,w:Wd,h:Hd}=Q.r,F=Q.F,P=hall(Q,flWood('#80542f','#8a5c35'),(x,y,dy,up)=>up<=9?(up===9?'#a47a52':up<=2?'#2e1c10':'#5c3b1e'):dy<5?(dy<2?'#2a1d14':'#4a2f1d'):(x%40<4)?'#5c3b1e':hash2(x>>2,y>>2)<.08?'#c9b896':'#d8c9a8');
 // lareira, escada para os quartos, porta do quarto 3, prateleira de garrafas e o quadro de peixe
 P(X+132,Y+4,40,F-Y-4,'#5c5650');for(let y=Y+4;y<F;y+=5)for(let x=X+132+((y/5|0)%2)*4;x<X+172;x+=8)P(x,y,7,4,'#6f6860');P(X+140,Y+24,24,F-Y-24,'#1a120c');P(X+142,F-4,20,4,'#2a1d14');
 for(let i=0;i<8;i++){P(X+14+i*6,F-6-i*5,14,3,'#8d6440');P(X+14+i*6,F-6-i*5,14,1,'#a47a52')}P(X+60,Y+8,18,F-Y-8-9,'#3a2416');P(X+62,Y+10,14,F-Y-12-9,'#6b4a2b');P(X+73,Y+26,2,2,'#ffd43b');P(X+63,Y+12,12,6,'#e9d9a8');b2txt(X+69,Y+17,'3','#3a2416');
 P(X+196,Y+12,90,4,'#5c3b1e');P(X+196,Y+24,90,4,'#5c3b1e');for(let i=0;i<14;i++){const c=['#2b8a3e','#8a1c1c','#c9a227','#495057','#a5552a'][i%5];P(X+200+i*6,Y+5+(i%2),3,7-(i%2),c);P(X+200+i*6,Y+17,3,7,['#e9d9a8','#ffd43b','#2b8a3e'][i%3])}
 P(X+94,Y+14,28,14,'#5c3b1e');P(X+96,Y+16,24,10,'#74c0fc');P(X+100,Y+19,14,4,'#adb5bd');P(X+113,Y+20,3,2,'#adb5bd');P(X+102,Y+20,1,1,'#212529');
 radd(Q,rmk(96,20,q=>{q.fillStyle='#4a2f1d';q.fillRect(0,4,96,16);q.fillStyle='#6b4a2b';q.fillRect(0,4,96,4);q.fillStyle='#8d6440';q.fillRect(0,4,96,1);q.fillStyle='#3a2416';for(let x=12;x<96;x+=24)q.fillRect(x,8,1,12);
  for(const x of [10,30,62,80]){q.fillStyle='#e9ecef';q.fillRect(x,0,3,4);q.fillStyle='#c9a227';q.fillRect(x,1,3,2)}}),X+240,F+40,94,10,'balcao-bar');
 for(const [x,y] of [[X+70,F+80],[X+150,F+96],[X+92,F+126]]){radd(Q,TABLE,x,y,22,6,'mesa');radd(Q,STOOL,x-16,y+4,6,3,'banco');radd(Q,STOOL,x+16,y+4,6,3,'banco')}
 radd(Q,BARREL,X+276,F+126,8,4,'barril');radd(Q,BARREL,X+266,F+134,8,4,'barril');radd(Q,STOOL,X+30,F+120,6,3,'banco');
 Q.lights.push({x:X+152,y:F-8,r:44,c:'#ff922b'},{x:X+70,y:F+70,r:16},{x:X+150,y:F+86,r:16},{x:X+92,y:F+116,r:16});
 Q.spots.push({x:X+240,y:F+50,a:'Pedir no balcão',f:()=>openPlace('inn')},{x:X+40,y:F+8,a:'Subir para os quartos',f:()=>openPlace('inn')},{x:X+152,y:F+8,a:'Aquecer-se na lareira',f:()=>{say(p.x,p.y-24,'cheirinho de sururu…','#ffa94d');S.son=Math.min(100,S.son+2);survHud()}},
  {x:X+69,y:F+8,a:'Ver a porta do quarto 3',f:()=>S.story>=2?readLore('p_quarto'):play([['n','Uma porta trancada, com o número 3 pintado à mão.']])});
 rnpc(Q,{id:'dam',nm:'Seu Damião, dono da Maré Mansa',sh:'Seu Damião',n:22,col:'#ffa94d',x:X+240,y:F+26,dir:'d',gear:'avental',a:'Falar com Seu Damião',f:()=>openPlace('inn')});
 rnpc(Q,{id:'cant',nm:'Zé Cantador, violeiro',sh:'Zé Cantador',n:23,col:'#74c0fc',x:X+30,y:F+116,dir:'r',gear:'viola',a:'Ouvir o Zé Cantador',lore:'r_cant',
  first:['Senta aí, que eu canto uma moda velha, do tempo do meu avô.','♪ Dom Teotônio subiu a torre / com a bengala de runa na mão / não matou o tal Ladislau / trancou ele no próprio porão ♪','♪ Quem tranca guarda, quem guarda espera / e o que se espera um dia vem / cuidado, moço, com livro velho / que livro velho lê a gente também ♪','Bonita, né? A minha avó dizia que não era moda. Era aviso.'],
  tk:['♪ Ô Massayo de pescador / de sururu e de maré mansa / quem chega aqui de chapéu pontudo / sai daqui com nome e lembrança ♪','Toco xote, baião e martelo agalopado. Só não toco à meia-noite: dá azar.','Essa viola era do meu pai. Ainda tem a marca do dente da cabra do Seu Zé.'],
  htk:['♪ Veio um mago pequenino / de chapéu e de coragem / tirou o moço da torre / e o fantasma da viagem ♪ Já estou compondo a sua, viu?']});
 rnpc(Q,{id:'nena',nm:'Nena, caçadora de ranque C',sh:'Nena',n:25,col:'#ff8787',x:X+150,y:F+90,dir:'d',gear:'arco',a:'Conversar com Nena',tk:['Voltei agora do pântano. Achei um papel boiando perto da margem oeste, com letra de gente estudada. Deixei lá, estava molhado.','O sururu daqui é o melhor das Alagoas. Não conte pra ninguém de Jaraguá.','Lobo grande anda em matilha. Se ouvir mais de um uivo, volte.'],htk:['Bebo à saúde do herói! E do Amaro, que voltou mais magro que vara de pescar.']})}
ROOMS.inn.draw=()=>{const Q=ROOMS.inn,{x:X}=Q.r,fx=X+152,fy=Q.F-6;for(let i=0;i<7;i++){const k=(time*1.6+i/7)%1,x=fx-8+((i*5)%16)+Math.sin(time*6+i)*1.5,y=fy-k*16;cx.fillStyle=k<.3?'#fff3bf':k<.6?'#ffd43b':'#ff6b1a';cx.globalAlpha=1-k;cx.fillRect(x|0,y|0,k<.5?3:2,k<.5?3:2)}cx.globalAlpha=1;
 const c=ROOMS.inn.npc.find(v=>v.id==='cant');if(c&&(time*1.5|0)%3===0){cx.fillStyle='#ffd43b';const k=time*1.5%1;cx.globalAlpha=1-k;cx.fillRect(c.x+6+k*4|0,c.y-30-k*8|0,2,3);cx.fillRect(c.x+8+k*4|0,c.y-31-k*8|0,1,2);cx.globalAlpha=1}};
// ================= Biblioteca de Massayo: estantes que se leem, como nos jogos antigos =================
// Fica no prédio de pedra ao lado da guilda (onde era a 4ª casa do norte). Cada estante guarda um livro do diário.
{const Q=ROOMS.bib,{x:X,y:Y,w:Wd,h:Hd}=Q.r,F=Q.F,P=hall(Q,flTile('#5c3b25','#66432a','#3f2817'),(x,y,dy,up)=>up<=9?(up===9?'#c9a227':up<=2?'#2e1c10':'#4a2f1d'):dy<5?(dy<2?'#2a1d14':'#4a2f1d'):(x%12===0)?'#5a1f24':hash2(x>>2,y>>2)<.1?'#5a1f24':'#6e2a2a');
 const BK=LORE.filter(l=>l.c==='livro').map(l=>l.id);let bi=0;
 // estantes na parede do fundo (4) e o retrato de Dom Teotônio no meio
 for(const x of [X+30,X+78,X+222,X+270]){const sh=shelfImg(40,F-Y-10,bi+3,1);const b=bg.getContext('2d');b.drawImage(sh,x-20,Y+8);Q.spots.push({x,y:F+8,a:'Ler a estante',bk:BK[bi],f:(id=>()=>readLore(id))(BK[bi])});bi++}
 P(X+132,Y+8,36,34,'#c9a227');P(X+134,Y+10,32,30,'#3a2416');P(X+136,Y+12,28,26,'#5c4a3a');P(X+144,Y+15,12,10,'#e0c4a0');P(X+142,Y+13,16,4,'#f1f3f5');P(X+146,Y+18,2,1,'#212529');P(X+152,Y+18,2,1,'#212529');P(X+140,Y+25,20,13,'#1c4f8a');P(X+148,Y+26,4,12,'#ffd43b');P(X+158,Y+22,2,16,'#868e96');P(X+157,Y+20,4,3,'#9775fa');
 Q.spots.push({x:X+150,y:F+8,a:'Olhar o retrato de Dom Teotônio',f:()=>readLore('p_teo')});
 // duas fileiras de estantes no meio do salão (o corredor do centro leva à porta)
 for(const yy of [F+44,F+86])for(const x of [X+44,X+96,X+204,X+256]){const id=BK[bi++];radd(Q,shelfImg(40,30,bi*5),x,yy,40,6,'estante');if(id)Q.spots.push({x,y:yy+8,a:'Ler a estante',bk:id,f:()=>readLore(id)})}
 // mesa da bibliotecária, mesa de leitura com vela e o globo
 radd(Q,rmk(40,18,q=>{q.drawImage(deskImg(40,'#6b4a2b','#8d6440'),0,2);q.fillStyle='#e9d9a8';q.fillRect(6,2,10,4);q.fillStyle='#8a7f72';q.fillRect(7,3,8,1);q.fillStyle='#8a1c1c';q.fillRect(22,1,6,5);q.fillStyle='#1c4f8a';q.fillRect(23,0,6,5);candle(q,33,2)}),X+60,F+128,38,6,'mesa-bib');
 radd(Q,rmk(36,16,q=>{q.drawImage(deskImg(36,'#5c3b1e','#7a5434'),0,0);q.fillStyle='#f3e4c3';q.fillRect(8,1,12,4);q.fillStyle='#c9b48f';q.fillRect(14,1,1,4);candle(q,26,1)}),X+228,F+128,34,6,'mesa-leitura');
 radd(Q,rmk(14,22,q=>{q.fillStyle='#3a2416';q.fillRect(6,12,2,8);q.fillRect(2,20,10,2);q.fillStyle='#c9a227';q.fillRect(1,5,1,8);q.fillStyle='#1c7ed6';q.beginPath();q.arc(7,7,6,0,7);q.fill();q.fillStyle='#51cf66';q.fillRect(3,4,4,3);q.fillRect(8,8,3,3);q.fillStyle='#fff';q.fillRect(4,3,1,1)}),X+272,F+134,8,4,'globo');
 Q.lights.push({x:X+93,y:F+112,r:22},{x:X+254,y:F+114,r:22},{x:X+150,y:F-12,r:26});
 Q.spots.push({x:X+272,y:F+140,a:'Girar o globo',f:()=>play([['n','O globo gira devagar. Alguém desenhou à mão, bem pequenininho, onde fica Massayo: entre o mar e a lagoa.']])});
 rnpc(Q,{id:'bene',nm:'Dona Benedita, bibliotecária',sh:'Dona Benedita',n:24,col:'#e599f7',x:X+60,y:F+120,dir:'d',gear:'livro',a:'Falar com Dona Benedita',lore:'r_bene',need:()=>S.story>=2,
  first:['Psiu, fale baixo. Os livros estão dormindo.','O rapaz da guilda, o Amaro? Passou dias sentado naquela mesa ali. Leu o tratado dos selos de alma de cabo a rabo, e depois o livro do Ladislau.','Levou emprestada a lente de ler runas do Dom Teotônio e nunca devolveu. Se encontrar, me traga. E traga ele também, de orelha puxada.'],
  tk:['Cada estante tem um livro que vale a pena. Chegue perto e leia: o que você aprender fica anotado no seu diário.','O Dom Teotônio doou a biblioteca inteira à vila. Dizia que livro trancado é pior que porta trancada.','Silêncio na biblioteca, por favor. Até para heróis.','Os livros de magia ficam na fileira de cima. Os de receita, onde dá para alcançar.'],
  htk:['O Amaro devolveu a lente. Com um bilhete de desculpas e uma tapioca. Aceitei as duas.']})}
ROOMS.bib.draw=()=>{const Q=ROOMS.bib;for(const s of Q.spots)if(s.bk&&!S.lore[s.bk]&&(time*1.4+s.x*.07)%2<.5){cx.fillStyle='#ffd43b';cx.fillRect(s.x-1,s.y-30,2,2);cx.fillStyle='#fff3bf';cx.fillRect(s.x,s.y-31,1,1)}};
// ================= ruínas da torre de Ladislau =================
{const Q=ROOMS.torre,{x:X,y:Y,w:Wd,h:Hd}=Q.r,F=Q.F,P=hall(Q,(x,y,dy)=>{const cr=hash2(x>>4,y>>4)<.22&&(((x-2*y)%23+23)%23===0||((x+y)%31===0&&hash2(x>>4,y>>4)<.1)),r=Math.hypot(x-(X+150),(y-(F+70))*1.6);
  if(r>54&&r<57||r>40&&r<42)return '#5f3dc4';if(cr)return '#1e1a26';const tx=(x>>4),ty=(dy>>3);return x%16===0||dy%8===0?'#2a2433':(tx+ty)%3?'#4a4458':hash2(tx,ty)<.3?'#3e3a4c':'#544e64'},wlStone('#3a3346','#463e54','#241f2c'));
 // janelas quebradas, o retrato de Ladislau e os riscos na parede
 for(const x of [X+40,X+250]){P(x,Y+10,14,20,'#1a1424');P(x+1,Y+11,12,18,'#2b1d4a');P(x+3,Y+14,2,2,'#e9ecef');P(x+8,Y+20,1,1,'#e9ecef')}
 P(X+76,Y+8,30,36,'#6b4a2b');P(X+78,Y+10,26,32,'#2b2233');P(X+84,Y+14,14,12,'#c9a27a');P(X+82,Y+12,18,5,'#212529');P(X+86,Y+18,2,2,'#5f3dc4');P(X+94,Y+18,2,2,'#5f3dc4');P(X+82,Y+26,18,16,'#5f3dc4');for(let i=0;i<5;i++)P(X+83+i*3,Y+15+i*2,1,6,'#e9ecef');
 for(let i=0;i<9;i++)P(X+196+(i*7)%40,Y+12+(i*5)%30,6,1,'#868e96');
 // atril do grimório no meio do círculo, mochila de Amaro, entulho e estantes tombadas
 radd(Q,rmk(18,26,q=>{q.fillStyle='#2a1d14';q.fillRect(7,10,4,14);q.fillRect(3,23,12,3);q.fillStyle='#3a2416';q.fillRect(1,7,16,5);q.fillStyle='#2b1d4a';q.fillRect(1,2,8,6);q.fillRect(9,2,8,6);q.fillStyle='#b197fc';q.fillRect(2,3,6,1);q.fillRect(10,3,6,1);q.fillRect(2,5,5,1);q.fillRect(10,5,5,1);q.fillStyle='#e599f7';q.fillRect(8,1,2,7)}),X+150,F+72,10,4,'grimorio');
 radd(Q,rmk(14,11,q=>{q.fillStyle='#5c3b1e';q.fillRect(1,2,12,9);q.fillStyle='#7a5434';q.fillRect(2,3,10,5);q.fillStyle='#3a2416';q.fillRect(4,0,6,3);q.fillStyle='#1c4f8a';q.fillRect(5,5,4,3);q.fillStyle='#ffa94d';q.fillRect(6,6,2,1)}),X+66,F+112,12,4,'mochila');
 for(const [x,y,w] of [[X+36,F+40,30],[X+250,F+70,26],[X+220,F+130,22],[X+40,F+136,18]])radd(Q,rmk(w,10,q=>{for(let i=0;i<w;i+=3){q.fillStyle=['#8a83a3','#6b6580','#a49dbd'][i%3];q.fillRect(i,4+(i*7)%4,4,6-(i*7)%4)}}),x,y,w-4,4,'entulho');
 radd(Q,rmk(34,14,q=>{q.fillStyle='#2a1a10';q.fillRect(0,4,34,10);q.fillStyle='#4a2f1d';q.fillRect(1,5,32,8);for(let i=0;i<8;i++){q.fillStyle=['#5f3dc4','#2b1d4a','#495057'][i%3];q.fillRect(3+i*4,1+(i%2),3,4)}}),X+262,F+112,32,6,'estante-caida');
 Q.lights.push({x:X+150,y:F+60,r:46,c:'#9775fa'},{x:X+66,y:F+104,r:14});
 Q.spots.push({x:X+150,y:F+80,a:'Olhar o grimório',f:()=>{if(S.hero&&!S.nec){studyGrimoire();return}if(S.lore.p_grim){play([['n','O grimório continua fechado. Melhor deixar assim.']]);return}WHO.lv=['O Grimório das Marés Mortas',LCC.pista];play([...LOREM.p_grim.x.map(t=>['lv',t]),['mv',S.hero?'Você... o aprendiz. Eu lembro do seu rosto. Volte ao círculo quando quiser morrer.':'Mais um leitor... que delícia. O rapaz já está quase gasto. Venha me ver no círculo, aprendiz.']],()=>learn('p_grim'))}},
  {x:X+66,y:F+120,a:'Revirar a mochila',f:()=>readLore('p_mochila')},{x:X+215,y:F+8,a:'Ler os riscos na parede',f:()=>readLore('p_marcas')},{x:X+91,y:F+8,a:'Olhar o retrato',f:()=>readLore('p_lad')},
  {x:X+84,y:F+124,a:'Pegar o papel no chão',cond:()=>!S.lore.pg6,f:()=>readLore('pg6')},{x:X+250,y:F+12,a:'Pegar o cajado de Ladislau',cond:()=>S.hero&&!S.own.includes('mares'),f:takeStaff})}
ROOMS.torre.draw=()=>{const Q=ROOMS.torre,{x:X}=Q.r;for(let i=0;i<8;i++){const k=(time*.35+i/8)%1,a=i*.785+time*.4;cx.fillStyle=i%2?'#b197fc':'#e599f7';cx.globalAlpha=Math.sin(k*3.14)*.8;cx.fillRect(X+150+Math.cos(a)*44|0,Q.F+70+Math.sin(a)*28-k*14|0,1,1)}cx.globalAlpha=1;
 if(S.hero&&!S.own.includes('mares')){const x=X+250,y=Q.F+4;cx.fillStyle='#2b2233';cx.fillRect(x,y-30,2,30);cx.fillStyle='#1a1424';cx.fillRect(x+1,y-30,1,30);cx.fillStyle='#69db7c';cx.fillRect(x-1,y-35,4,5);cx.fillStyle='#d3f9d8';cx.fillRect(x,y-34,1,1);if((time*3|0)%2){cx.fillStyle='#69db7c';cx.fillRect(x+3,y-38,1,1)}}
 if(S.hero&&!S.nec&&(time*2|0)%2){cx.fillStyle='#69db7c';cx.fillRect(X+149,Q.F+40,2,2)}
 if(!S.lore.pg6){const b=Math.sin(time*3)*1|0;cx.fillStyle='#f3e4c3';cx.fillRect(X+81,Q.F+118+b,6,5);cx.fillStyle='#6b4a2b';cx.fillRect(X+82,Q.F+120+b,4,1)}};
// ---- texto curto em pixel (letreiros) ----
function b2txt(x,y,t,c){const b=bg.getContext('2d');b.font='600 8px "Pixelify Sans",sans-serif';b.textAlign='center';b.fillStyle=c;b.fillText(t,x,y)}
function win2(P,x,y){P(x-1,y,18,17,'#3a2416');P(x,y+1,16,15,'#ffe8a8');P(x,y+1,16,6,'#fff3bf');P(x+7,y+1,2,15,'#3a2416');P(x,y+7,16,2,'#3a2416');P(x-2,y+16,20,2,'#5c3b1e')}
// ---- entrar, sair, o que dá para fazer e quem está lá dentro ----
function roomSpot(){const Q=RM(),r=Q.r;if(p.y>r.y+r.h-18&&Math.abs(p.x-Q.DX)<16)return{n:'Porta',a:'Sair',f:exitRoom};
 const L=Q.spots.filter(s=>!s.cond||s.cond());for(const v of Q.npc)if(!v.cond||v.cond())L.push({x:v.x,y:v.y+6,a:v.a,v,f:()=>npcTalk(v)});
 let b=null,bd=20;for(const q of L){const d=dist(p.x,p.y,q.x,q.y);if(d<bd){bd=d;b=q}}return b}
function roomActors(list){for(const v of RM().npc){if(v.cond&&!v.cond())continue;const im=v.im||VIMG[v.n]||vImgOf(v.n);list.push({vil:im,x:v.x,y:v.y,v})}}
function drawRoom(){roomT+=1/60;const Q=RM();if(Q.draw)Q.draw();
 if(spot&&spot.v){const v=spot.v,im=v.im||VIMG[v.n],top=v.y-(im?im.height:20)-4;cx.font='600 8px "Pixelify Sans",sans-serif';cx.textAlign='center';cx.fillStyle='#000';cx.fillText(v.sh,v.x+1,top+1);cx.fillStyle=v.col;cx.fillText(v.sh,v.x,top)}}
function roomMask(){const r=RM().r;cx.fillStyle='#07060a';const x0=cam.x-8,y0=cam.y-8,x1=cam.x+W+8,y1=cam.y+H+8;cx.fillRect(x0,y0,x1-x0,r.y-y0);cx.fillRect(x0,r.y+r.h,x1-x0,y1-r.y-r.h);cx.fillRect(x0,r.y,r.x-x0,r.h);cx.fillRect(r.x+r.w,r.y,x1-r.x-r.w,r.h)}
function roomLights(){if(p&&!p.room)for(const q of PAGES)if(!S.lore[q.id])light(q.x,q.y-3,12,.6);if(!p||!p.room)return;for(const l of RM().lights)light(l.x,l.y,l.r+Math.sin(time*5+l.x)*1.5,.85)}
let roomFade=0;
function enterRoom(k){if(state!=='play'||!ROOMS[k])return;const Q=ROOMS[k];al=[];p.room=k;p.x=Q.DX;p.y=Q.r.y+Q.r.h-22;p.dir='u';p.dy=-1;p.dx=0;for(const e of en)if(e.mode==='chase')e.mode='ret';roomFade=.35;follow();tone(300,500,.15,'triangle',.03);
 if(k==='guild'&&S.story<2)setTimeout(()=>{if(p.room==='guild'&&state==='play')sceneGuild()},450);
 if(k==='torre'&&!S.lore.p_grim)setTimeout(()=>{if(p.room==='torre'&&state==='play')play([['n','Cheiro de vela velha e de mar parado. Runas roxas correm pelo chão rachado e se juntam em volta de um livro aberto.'],['eu','(Alguém morou aqui faz pouco tempo...)']])},450);
 if(k==='bib'&&!S.ach.bibv){S.ach.bibv=1;setTimeout(()=>{if(p.room==='bib'&&state==='play')banner('Biblioteca de Massayo','Chegue perto das estantes e aperte para ler')},400)}}
function exitRoom(){const o=RM().out;p.room=0;p.x=o[0];p.y=o[1];p.dir='d';p.dy=1;roomFade=.35;follow();tone(500,300,.15,'triangle',.03);save()}
const enterGuild=()=>enterRoom('guild'),exitGuild=exitRoom;
function towerDoor(){if(S.story<4){play([['n','Runas roxas cobrem a porta da torre. Sem quebrar a barreira, ninguém entra.']]);return}if(en.some(e=>e.type==='lich'&&e.mode==='chase')){banner('Agora não dá!','O mago está atacando você');return}enterRoom('torre')}
// ================= tela da guilda =================
function openGuild(t){if(state!=='play')return;state='guild';atkHeld=false;mouse.down=false;for(const k in keys)keys[k]=0;joy.x=joy.y=0;$('banner').classList.remove('on');bT=0;gtab=t||gtab;renderGuild();$('gd').classList.add('on');tone(500,700,.12,'triangle',.03)}
function closeGuild(){if(state!=='guild')return;state='play';$('gd').classList.remove('on');last=performance.now();save()}
const coin=v=>`<span class="coin">${v}</span>`;
function rankCard(){const r=rankOf(S.gp),nx=RANKGP[r+1];return `<div class="rk"><b style="--c:${RANKC[r]}">${RANKS[r]}</b><div><p>Ranque de aventureiro</p><div class="xbar"><i style="width:${nx?(S.gp-RANKGP[r])/(nx-RANKGP[r])*100:100}%"></i></div><p>${nx?`${S.gp} / ${nx} pontos de guilda para o ranque ${RANKS[r+1]}`:'Ranque máximo!'}</p></div><p class="gold">${coin(S.gold)}</p></div>`}
function renderGuild(){for(const b of document.querySelectorAll('[data-gtab]'))b.setAttribute('aria-selected',b.dataset.gtab===gtab);
const el=$('gPane'),r=rankOf(S.gp);
if(gtab==='board'){const act=id=>S.q.find(a=>a.id===id);
 el.innerHTML=rankCard()+`<p class="ghint">Missões ativas: <b>${S.q.length} de ${MAXQ}</b>. Você pode pegar missões do seu ranque ou de um acima. Para entregar, volte aqui com a missão pronta.</p><div class="board">${QUESTS.map(q=>{const a=act(q.id),hi=q.r>r+1,h=a?qHave(a):0,ok=a&&qReady(a);
 let btn;if(ok)btn=`<button class="sm" data-g="turn" data-id="${q.id}">Entregar</button>`;else if(a)btn=`<span style="display:flex;gap:6px;flex-wrap:wrap;margin-top:auto"><button class="sm" data-g="guide" data-id="${q.id}">${guide===questMon(q)?'Guiando':'Guiar'}</button><button class="ghost sm" data-g="drop" data-id="${q.id}">Desistir</button></span>`;else if(hi)btn=`<button class="ghost sm" disabled>Ranque ${RANKS[q.r]} necessário</button>`;else btn=`<button class="sm" data-g="take" data-id="${q.id}" ${S.q.length>=MAXQ?'disabled':''}>Aceitar</button>`;
 return `<article class="sheet${a?' act':''}${hi?' hi':''}${ok?' ok':''}"><i style="--c:${RANKC[q.r]}">${RANKS[q.r]}</i><h4>${esc(q.ti)}</h4><p>${esc(q.d)}</p><p class="obj">${qGoal(q)}${a?` · <b>${h}/${q.n}</b>`:''}</p><p class="wh2">Onde: ${esc(whereOf(questMon(q)))}</p><p class="rw">${coin(q.g)} · ${q.xp} de experiência · ${q.gp} pontos de guilda</p>${btn}</article>`}).join('')}</div>`}
else if(gtab==='alch'){el.innerHTML=rankCard()+`<p class="ghint">A bancada de alquimia da guilda fica à disposição dos aventureiros. Pare o ponteiro na faixa verde 3 vezes: acertando todas, sai em dobro. Para cozinhar, compre uma casa.</p>`+craftHtml(['alq'])}
else if(gtab==='counter'){const ids=Object.keys(ITEMS).filter(k=>S.inv[k]>0),nuc=ids.filter(k=>ITEMS[k].nuc).reduce((a,k)=>a+S.inv[k]*ITEMS[k].v,0),need=new Set(S.q.map(a=>QM[a.id]).filter(q=>q.t==='item').map(q=>q.m));
 el.innerHTML=rankCard()+`<p class="ghint">A atendente compra núcleos de cristal e partes de monstro. Dica: entregar partes numa missão rende bem mais do que vender avulso.</p>
 <p><button class="sm" data-g="sellnuc" ${nuc?'':'disabled'}>Vender todos os núcleos por ${nuc} moedas</button></p>
 ${ids.length?`<div class="inv">${ids.map(k=>{const it=ITEMS[k];return `<div class="it"><i style="--c:${it.c}" class="${it.nuc?'nuc':''}"></i><div><b>${esc(it.n)}</b><small>× ${S.inv[k]} · ${it.v} moedas cada${need.has(k)?' · <em>usado numa missão ativa</em>':''}</small></div><button class="ghost sm" data-g="sell1" data-id="${k}">Vender 1</button><button class="ghost sm" data-g="sellall" data-id="${k}">Todos</button></div>`}).join('')}</div>`:'<p class="ghint">Sua bolsa está vazia. Derrote monstros para juntar núcleos e partes.</p>'}`}
else{el.innerHTML=rankCard()+`<div class="ranks">${RANKS.map((k,i)=>`<div class="${i<=r?'on':''}"><b style="--c:${RANKC[i]}">${k}</b><small>${RANKGP[i]} pontos</small></div>`).join('')}</div><p class="ghint">Cada missão concluída dá pontos de guilda. Ranques mais altos liberam missões mais perigosas e mais bem pagas. Missões concluídas: ${S.qd}.</p>`}}
$('gd').addEventListener('click',e=>{const t=e.target.closest('[data-gtab],[data-g]');if(!t)return;if(t.dataset.gtab){gtab=t.dataset.gtab;renderGuild();return}
const a=t.dataset.g,id=t.dataset.id;
if(a==='close'){closeGuild();return}
if(a==='take'&&S.q.length<MAXQ&&!S.q.some(x=>x.id===id)){S.q.push({id,c:0});tone(600,900,.1,'triangle',.04);if(!guide)guide=questMon(QM[id])}
else if(a==='guide'){const m=questMon(QM[id]);guide=guide===m?null:m}
else if(a==='drop'){S.q=S.q.filter(x=>x.id!==id)}
else if(a==='turn'){const x=S.q.find(x=>x.id===id),q=QM[id];if(x&&qReady(x)){if(q.t==='item')S.inv[q.m]-=q.n;S.q=S.q.filter(y=>y!==x);const r0=rankOf(S.gp);S.gold+=q.g;S.gp+=q.gp;S.qd++;gainXp(q.xp);tone(700,1600,.4,'triangle',.06);
 const r1=rankOf(S.gp);if(r1>r0)banner('Novo ranque: '+RANKS[r1]+'!','A guilda reconhece seu trabalho');else banner('Missão concluída!','+'+q.g+' moedas')}}
else if(a==='sellnuc'){for(const k in ITEMS)if(ITEMS[k].nuc&&S.inv[k]){S.gold+=S.inv[k]*ITEMS[k].v;S.inv[k]=0}tone(1200,1800,.15,'triangle',.04)}
else if(a==='sell1'||a==='sellall'){const n=a==='sell1'?1:S.inv[id]||0;if(n>0&&S.inv[id]>=n){S.inv[id]-=n;S.gold+=n*ITEMS[id].v;tone(1200,1800,.1,'triangle',.04)}}
for(const k in S.inv)if(!S.inv[k])delete S.inv[k];renderGuild();hudInfo();save()});
function hudInfo(){$('gold').textContent=S.gold;$('clock').textContent=clockTxt();$('clock').classList.toggle('nt',isNight());const q=$('qtrack'),ob=objective();const gz=guideZone();q.innerHTML=(ob?`<li class="obj">★ ${esc(ob)}</li>`:'')+nqHud()+(gz?`<li class="obj">➜ ${esc(gz.n)} (${dirOf(gz.x,gz.y,p.x,p.y)})</li>`:'')+S.q.map(a=>{const Q=QM[a.id],h=qHave(a);return `<li class="${h>=Q.n?'ok':''}">${esc(Q.ti)} <b>${h}/${Q.n}</b></li>`}).join('')}
// ================= tela de missões em andamento (aba Missões do menu, tecla L) =================
const CAP1=[[1,'A chegada','Entre na Guilda de Aventureiros, no nordeste de Massayo, e conheça o quadro de missões.'],[2,'O chamado do prefeito','O prefeito Belarmino quer falar com você na praça, no centro da vila.'],[3,'O Ogro do covil','Um fragmento do selo da torre está com o Ogro, no covil ao sul da cidade. Derrote-o e leve o fragmento ao prefeito.'],[4,'A torre de Ladislau','A barreira da torre caiu. Vá à torre a nordeste e enfrente o mago no círculo de runas. Antes, vale entrar nas ruínas da torre e procurar pistas sobre Amaro.']];
const AREAN={casa:'em casa',praca:'na praça',taverna:'na hospedaria',roca:'no roçado',galinhas:'no galinheiro',currais:'nos currais',forja:'na forja',bancaJ:'na banca da feira',bancaM:'na banca de frutas',rio:'na beira do rio',jardim:'no jardim do solar',canteiro:'no canteiro',ronda:'fazendo a ronda',guarda:'de guarda'};
const qBar=(h,n)=>`<span class="qb"><span style="width:${Math.min(100,h/n*100)}%"></span></span>`;
function qGuideBtn(m){return m&&zonesOf(m).length?`<button class="sm${guide===m?'':' ghost'}" data-act="qguide" data-m="${m}">${guide===m?'Guiando':'Guiar até lá'}</button>`:''}
function nqGoal(q){return q.t==='kill'?`Derrotar ${q.n} ${MON[q.m][1]}`:q.t==='item'?`Entregar ${q.n} × ${ITEMS[q.m].n}`:q.t==='find'?'Achar a bola e devolver':'Falar com o guarda de cada portão'}
function renderQuest(){const s=S.story,cur=s===0?1:s===5?4:s,hero=s>=6,act=NQ.filter(q=>nqS(q.id)&&nqS(q.id).s===1),open=NQ.filter(nqOpen).length,nqd=NQ.filter(q=>nqS(q.id)&&nqS(q.id).s===2).length;
let h=`<p class="ghint">Missões ativas: <b>${(hero?0:1)+S.q.length+act.length}</b> · Concluídas: <b>${S.qd}</b> da guilda e <b>${nqd}</b> pedidos de moradores. Toque em <b>Guiar</b> para seguir a seta amarela.</p>`;
h+=`<h4 class="wh">História · Capítulo 1</h4><article class="sheet story act${hero?' ok':''}"><i>★</i><h4>${hero?'Herói de Massayo':esc(CAP1[cur-1][1])}</h4><p>${hero?'Ladislau foi arrancado do corpo de Amaro e Massayo voltou a dormir em paz. O capítulo 1 está completo.':esc(CAP1[cur-1][2])}</p>${hero?'':`<p class="obj">${esc(objective())}</p>`}
<ol class="qsteps">${CAP1.map(([k,t])=>`<li class="${hero||cur>k?'ok':cur===k?'on':''}">${hero||cur>k?'✓':cur===k?'➜':'·'} ${cur>=k||hero?esc(t):'???'}</li>`).join('')}</ol>${!hero&&s===3&&!S.frag?qGuideBtn('ogre'):''}${!hero&&s===4?qGuideBtn('lich'):''}</article>`;
if(S.story>=2){const ci=caseInfo();h+=`<h4 class="wh">Investigação · O sumiço de Amaro</h4><article class="sheet story act${S.hero?' ok':''}"><i>?</i><h4>O mistério da torre</h4><p>${esc(ci.tip)}</p><p class="obj">Pistas no diário: <b>${ci.c}/${ci.t}</b></p>${qBar(ci.c,ci.t)}</article>`}
h+=`<h4 class="wh">Guilda de Aventureiros</h4>`+(S.q.length?`<div class="board">${S.q.map(a=>{const q=QM[a.id],n=qHave(a),ok=qReady(a);
 return `<article class="sheet act${ok?' ok':''}"><i style="--c:${RANKC[q.r]}">${RANKS[q.r]}</i><h4>${esc(q.ti)}</h4><p>${esc(q.d)}</p><p class="obj">${qGoal(q)} · <b>${n}/${q.n}</b></p>${qBar(n,q.n)}
 <p class="wh2">${ok?'Pronta! Entregue no quadro de missões da guilda, no nordeste de Massayo.':'Onde: '+esc(whereOf(questMon(q)))}</p><p class="rw">${coin(q.g)} · ${q.xp} de experiência · ${q.gp} pontos de guilda</p>${ok?'':qGuideBtn(questMon(q))}</article>`}).join('')}</div>`
 :`<p class="ghint">Nenhuma missão da guilda agora. Pegue até ${MAXQ} no quadro de missões, no nordeste de Massayo.</p>`);
h+=`<h4 class="wh">Pedidos dos moradores</h4>`+(act.length?`<div class="board">${act.map(q=>{const v=NPCS.find(x=>x.id===q.who),n=nqHave(q),ok=nqReady(q),m=q.t==='kill'?q.m:q.t==='item'?monOfItem(q.m):null;
 return `<article class="sheet act${ok?' ok':''}"><i style="--c:${v.col}">✦</i><h4>${esc(q.ti)}</h4><p class="who">Pedido de ${esc(v.nm)}</p><p>“${esc(q.ask[q.ask.length-1])}”</p><p class="obj">${nqGoal(q)} · <b>${n}/${q.n}</b></p>${qBar(n,q.n)}
 <p class="wh2">${ok?`Pronto! Volte a falar com ${esc(v.sh)}, que agora está ${AREAN[vSched(v)]||'pela vila'}.`:esc(q.wait)}</p><p class="rw">${coin(q.g)} · ${q.xp} de experiência${q.it?' · '+q.it[1]+' × '+esc(ITEMS[q.it[0]].n):''}</p>${ok?'':qGuideBtn(m)}</article>`}).join('')}</div>`
 :`<p class="ghint">Nenhum pedido aceito.${open?` ${open===1?'Um morador tem':open+' moradores têm'} pedidos para você: procure o <b>!</b> amarelo sobre a cabeça deles na vila.`:''}</p>`);
$('pQuest').innerHTML=h}
// ================= diário do aventureiro e conquistas (abas do menu) =================
function caseInfo(){const c=['pista','pagina','relato'].reduce((a,k)=>a+nLore(k),0),t=['pista','pagina','relato'].reduce((a,k)=>a+tLore(k),0);
 const tip=S.hero?'Caso encerrado: Amaro foi salvo e o espírito de Ladislau se escondeu no círculo da torre.':S.story<2?'Registre-se na guilda para começar a investigar.':
  !S.lore.r_ira?'Fale com a Capitã Iracema, na guilda.':!S.lore.p_quarto?'O quarto de Amaro na hospedaria ainda guarda alguma coisa.':!S.lore.p_recibo?'O Velho Tibúrcio, no Empório, vendeu algo a Amaro.':!S.lore.r_bene?'A bibliotecária lembra de Amaro.':nLore('pagina')<4?'Páginas do diário de Amaro se espalharam pelos habitats em volta de Massayo. Procure papéis brilhando no chão.':S.story<4?'A resposta está dentro da torre. A barreira precisa cair primeiro.':!S.lore.p_marcas?'Entre nas ruínas da torre e procure pistas antes de enfrentar o mago.':'Você já sabe o bastante. Enfrente o mago no círculo da torre.';
 return {c,t,tip}}
function renderDiary(){const ci=caseInfo();let h=`<div class="dcase"><h4>O mistério da torre · ${ci.c}/${ci.t} pistas</h4><p>${esc(ci.tip)}</p></div>`;
 for(const cat of ['pista','pagina','relato','livro']){const L=LORE.filter(q=>q.c===cat);h+=`<h4 class="wh dcat"><span>${LCAT[cat]}</span><span>${L.filter(q=>S.lore[q.id]).length}/${L.length}</span></h4><div class="lore">`+
  L.map(q=>S.lore[q.id]?`<details style="--c:${LCC[cat]}"><summary>${esc(q.t)}</summary>${q.x.map(t=>`<p>${esc(t)}</p>`).join('')}</details>`:`<div class="unk">??? · ${esc(q.o)}</div>`).join('')+`</div>`}
 $('pDiary').innerHTML=h}
function renderAch(){const n=ACH.filter(a=>S.ach[a.id]).length;
 $('pAch').innerHTML=`<p class="ghint">Conquistas: <b>${n}/${ACH.length}</b>. Cada marco dá um prêmio na hora em que acontece.</p><div class="ach">${ACH.map(a=>{const ok=S.ach[a.id],[c,m]=a.p(),k=Math.min(c,m);
  return `<article class="${ok?'ok':'lk'}"><i>${ok?'✓':'★'}</i><h4>${esc(a.n)}</h4><p>${esc(a.d)}</p>${ok?'':m>1?`<p>${k}/${m}</p>${qBar(k,m)}`:''}<p class="rw">Prêmio: ${esc(rwTxt(a.r))}</p></article>`}).join('')}</div>`}
// ================= tela da loja =================
let stab='staff';
function openShop(){if(state!=='play')return;state='shop';atkHeld=false;mouse.down=false;for(const k in keys)keys[k]=0;joy.x=joy.y=0;$('banner').classList.remove('on');bT=0;renderShop();$('sh').classList.add('on');tone(500,700,.12,'triangle',.03)}
function closeShop(){if(state!=='shop')return;state='play';$('sh').classList.remove('on');last=performance.now();save()}
// compara com o cajado equipado: verde melhora, vermelho piora
function staffCmp(o){const c=STAFFS[S.staff]||STAFFS.aprendiz,L=[['dmg','% de dano',100],['mp',' de mana',1],['cdr','% de recarga',100],['rg','% na volta da mana',100],['nec','% nas invocações',100]].map(([k,t,m])=>{const d=Math.round(((o[k]||0)-(c[k]||0))*m);const v=k==='cdr'?-d:d;return d?`<span class="${d>0?'up':'dn'}">${v>0?'+':''}${v}${t}</span>`:''}).filter(Boolean);
 return `<p class="cmp">Comparado ao seu: ${L.length?L.join(' · '):'igual'}</p>`}
function gearCard(kind,id,o,shop){const own=S.own.includes(id),on=kind==='staff'?S.staff===id:S.art===id,r=rankOf(S.gp),lockR=o.r>r,lockB=o.boss&&!S.bosses[o.boss],poor=S.gold<o.p;
let b;if(own)b=`<button class="${on?'ghost ':''}sm" data-s="${on&&kind==='art'?'unequip':'equip'}" data-kind="${kind}" data-id="${id}" ${on&&kind==='staff'?'disabled':''}>${on?(kind==='art'?'Tirar':'Equipado'):'Equipar'}</button>`;
else if(!shop)return'';
else if(lockB)b=`<button class="ghost sm" disabled>Derrote o Ogro antes</button>`;else if(lockR)b=`<button class="ghost sm" disabled>Ranque ${RANKS[o.r]} necessário</button>`;
else b=`<button class="sm" data-s="buy" data-kind="${kind}" data-id="${id}" ${poor?'disabled':''}>Comprar · ${o.p}</button>`;
return `<div class="oc gear${on?' on':''}" style="--c:${o.c||o.gem}"><img src="${o.img}" alt=""><b>${esc(o.n)}</b><p>${esc(o.d)}</p>${kind==='staff'&&!on?staffCmp(o):''}${!own&&shop?`<p class="price">${coin(o.p)}${o.r?` · ranque ${RANKS[o.r]}`:''}</p>`:''}${b}</div>`}
function renderShop(){for(const b of document.querySelectorAll('[data-stab]'))b.setAttribute('aria-selected',b.dataset.stab===stab);
const L=(stab==='staff'?Object.entries(STAFFS).filter(([k])=>k!=='aprendiz'||S.own.includes(k)):Object.entries(ARTS)).filter(([k,o])=>!o.hide);
$('sPane').innerHTML=`<div class="rk"><div><p>Empório do Velho Tibúrcio</p><p>"Cajados e artefatos para todo aventureiro, ${stab==='staff'?'cada um com sua madeira e sua pedra':'mas só um artefato por vez no peito'}."</p></div><p class="gold">${coin(S.gold)}</p></div><div class="ward gearw">${L.map(([k,o])=>gearCard(stab,k,o,1)).join('')}</div>`}
function gearAct(t){const a=t.dataset.s,id=t.dataset.id,kind=t.dataset.kind,o=kind==='staff'?STAFFS[id]:ARTS[id];if(!a||!o)return false;
if(a==='buy'&&!S.own.includes(id)&&S.gold>=o.p&&o.r<=rankOf(S.gp)&&!(o.boss&&!S.bosses[o.boss])){S.gold-=o.p;S.own.push(id);if(kind==='staff')S.staff=id;else S.art=id;banner('Comprou: '+o.n,'Já está equipado');tone(800,1600,.3,'triangle',.05)}
else if(a==='equip'&&S.own.includes(id)){if(kind==='staff')S.staff=id;else S.art=id;tone(700,1100,.15,'triangle',.04)}
else if(a==='unequip')S.art=null;
recompute();hudInfo();save();return true}
$('sh').addEventListener('click',e=>{const t=e.target.closest('[data-stab],[data-s],[data-shx]');if(!t)return;if(t.dataset.shx!==undefined){closeShop();return}if(t.dataset.stab){stab=t.dataset.stab;renderShop();return}if(gearAct(t))renderShop()});
// ================= minimapa e mapa =================
const mmc=$('mm'),mmg=mmc.getContext('2d'),mapc=$('mapc'),mpg=mapc.getContext('2d');
function minimap(){if(p.room)return;const w=mmc.width,h=mmc.height,s=4,vw=w*s,vh=h*s,x0=Math.max(WX0,Math.min(WW-vw,p.x-vw/2)),y0=Math.max(WY0,Math.min(WH-vh,p.y-vh/2)),X=x=>(x-x0)/s,Y=y=>(y-y0)/s;
mmg.imageSmoothingEnabled=false;mmg.drawImage(bg,x0+OX,y0+OY,vw,vh,0,0,w,h);mmg.fillStyle='#0003';mmg.fillRect(0,0,w,h);
mmg.fillStyle='#17301f80';for(const o of props)if(o.x>x0&&o.x<x0+vw&&o.y>y0&&o.y<y0+vh)mmg.fillRect(X(o.x)-1|0,Y(o.y)-2|0,2,2);
mmg.fillStyle='#ffd43b';for(const v of vils)if(!v.inside)mmg.fillRect(X(v.x)|0,Y(v.y)|0,1,1);
for(const e of en){const x=X(e.x),y=Y(e.y);if(x<0||y<0||x>w||y>h)continue;mmg.fillStyle=e.boss?'#ff8787':e.mode==='chase'?'#ff5c5c':'#c0505099';const z=e.boss?3:2;mmg.fillRect(x-z/2|0,y-z/2|0,z,z)}
const a=Math.atan2(p.dy,p.dx),px=X(p.x),py=Y(p.y);mmg.fillStyle='#fff';mmg.beginPath();mmg.moveTo(px+Math.cos(a)*4,py+Math.sin(a)*4);mmg.lineTo(px+Math.cos(a+2.4)*3,py+Math.sin(a+2.4)*3);mmg.lineTo(px+Math.cos(a-2.4)*3,py+Math.sin(a-2.4)*3);mmg.fill()}
// contorno do habitat (onde zd = 1), para o mapa
function zoutline(z){if(z._ol)return z._ol;const P=[];for(let i=0;i<64;i++){const a=i/64*6.28;let lo=0,hi=2;for(let k=0;k<14;k++){const t=(lo+hi)/2;zd(z,z.x+Math.cos(a)*t*z.rx,z.y+Math.sin(a)*t*z.ry)<1?lo=t:hi=t}P.push([z.x+Math.cos(a)*lo*z.rx,z.y+Math.sin(a)*lo*z.ry])}return z._ol=P}
// mapa (M): limpo de propósito. Só o essencial: habitats (contorno, nome, nível e um monstro), os lugares
// principais de Massayo, chefes vivos, a linha do guia e você. Ninhos só aparecem no habitat destacado pelo bestiário.
function drawMap(){const c=mpg,s=mapc.width/CW,X=x=>(x+OX)*s,Y=y=>(y+OY)*s;c.imageSmoothingEnabled=false;c.drawImage(bg,0,0,CW,CH,0,0,mapc.width,mapc.height);c.fillStyle='#0003';c.fillRect(0,0,mapc.width,mapc.height);
c.fillStyle='#08180c99';for(const o of props)if(o.k&&o.k.startsWith('arvore')){c.beginPath();c.arc(X(o.x),Y(o.y-8),4,0,7);c.fill()}
c.textAlign='center';
const F=(w,px)=>c.font=w+' '+px+'px "Pixelify Sans",sans-serif';
const lab=(t,x,y,col)=>{c.fillStyle='#000c';c.fillText(t,x+1,y+1);c.fillStyle=col;c.fillText(t,x,y)};
const outl=z=>{const P=zoutline(z);c.beginPath();P.forEach(([x,y],i)=>i?c.lineTo(X(x),Y(y)):c.moveTo(X(x),Y(y)));c.closePath()};
c.lineWidth=2;
for(const z of ZONES){const lk=z.lock&&S.story<4;c.strokeStyle=lk?'#9775fa':'#ffffff38';c.setLineDash(lk?[5,4]:[]);outl(z);c.stroke();c.setLineDash([])}
for(const z of NZONES){c.strokeStyle='#74c0fc55';c.setLineDash([3,4]);outl(z);c.stroke();c.setLineDash([])}
c.strokeStyle='#ffd43b88';c.strokeRect(X(TOWN.x),Y(TOWN.y),TOWN.w*s,TOWN.h*s);
// destaque do bestiário: contorno amarelo e os ninhos daquele monstro
for(const z of [...ZONES,...NZONES]){const ty=[z.type,z.nt].filter(Boolean);if(!(mapHL&&ty.includes(mapHL)))continue;c.strokeStyle='#ffd43b';c.lineWidth=4;outl(z);c.stroke();c.lineWidth=2;
 for(const n of z.nests||[]){c.fillStyle='#000';c.beginPath();c.arc(X(n[0]),Y(n[1]),4,0,7);c.fill();c.fillStyle=TYPES[z.type].col;c.beginPath();c.arc(X(n[0]),Y(n[1]),2.5,0,7);c.fill()}}
// habitats: um ícone por monstro, nome e nível
for(const z of [...ZONES,...NZONES]){const ty=[z.type,z.nt].filter(Boolean),x=X(z.x),y=Y(z.y),lk=z.lock&&S.story<4;
 ty.forEach((t,i)=>{const im=SP[t],k=Math.min(2.4,28/Math.max(im.width,im.height));c.drawImage(im,(x-(ty.length-1)*15+i*30-im.width*k/2)|0,(y-20-im.height*k)|0,im.width*k|0,im.height*k|0)});
 F(600,19);lab(z.n,x,y-4,z.night?'#a5d8ff':z.lv>S.lvl+2?'#ff8787':'#f3ead3');F(400,15);lab(z.night?'lobos, só à noite':'nível '+z.lv+(lk?' · trancado':''),x,y+14,'#a9b8b0')}
// Massayo: só os lugares que o jogador procura
F(700,24);lab('Massayo',X(TOWN.x+TOWN.w/2),Y(TOWN.y)+26,'#ffd43b');F(600,15);
for(const [t,x,y,col] of [['Guilda',806,350,'#74c0fc'],['Empório',612,350,'#d0bfff'],['Hospedaria',612,560,'#ffa94d'],['Biblioteca',850,262,'#e599f7'],[S.house?'Sua casa':'Casa à venda',828,560,'#8ce99a'],['Prefeito',MAYOR.x,MAYOR.y-20,'#ffd43b']])lab(t,X(x),Y(y),col);
for(const e of en)if(e.boss){c.fillStyle='#ff8787';c.beginPath();c.arc(X(e.x),Y(e.y),4,0,7);c.fill()}
const gz=guideZone();if(gz){c.strokeStyle='#ffd43b';c.setLineDash([6,5]);c.lineWidth=2;c.beginPath();c.moveTo(X(p.x),Y(p.y));c.lineTo(X(gz.x),Y(gz.y));c.stroke();c.setLineDash([])}
const px=X(p.room?RM().out[0]:p.x),py=Y(p.room?RM().out[1]:p.y);c.fillStyle='#fff';c.strokeStyle='#000';c.lineWidth=2;c.beginPath();c.arc(px,py,6,0,7);c.fill();c.stroke();F(600,17);lab('Você',px,py-10,'#fff')}
function openMap(t){if(state!=='play')return;state='map';atkHeld=false;mouse.down=false;aimInd=null;pend=null;for(const k in keys)keys[k]=0;joy.x=joy.y=0;mapTab(t||'map');$('map').classList.add('on')}
function mapTab(t){mtab=t;for(const b of document.querySelectorAll('[data-mt]'))b.setAttribute('aria-selected',b.dataset.mt===t);$('map').classList.toggle('bv',t==='best');if(t==='best')renderBest();else drawMap()}
// ================= guia: onde achar cada monstro =================
let mtab='map',mapHL=null,guide=null;
const BTYPES=['slime','bat','wolf','skel','ghost','mush','ogre','lich'];
const BINFO={slime:['De dia e de noite','Lentos e fracos, bons para começar. Pulam em quem chega perto.'],
bat:['Sempre, e mais numerosos à noite','Rápidos e voadores. Fique em movimento e atire primeiro.'],
wolf:['Só à noite (das 19h às 6h)','Correm muito. A Nova de gelo e o Manto da Geada ajudam a segurá-los.'],
skel:['De dia (à noite dão lugar aos fantasmas)','Atiram ossos de longe. Desvie andando de lado.'],
ghost:['Só à noite, no lugar dos esqueletos','Atravessam o cemitério flutuando. Deixam ectoplasma.'],
mush:['De dia e de noite','Resistentes e batem forte. Mantenha distância e use área.'],
ogre:['Sempre; volta 1 minuto depois de derrotado','Chefe com 3 fases: investida, ondas de choque e pedras. Leve poções.'],
lich:['Depois que a barreira cai na história; depois, pelo ritual da torre','O chefe final. Quebre os cristais que dão escudo a ele.']};
const DIRS=['leste','sudeste','sul','sudoeste','oeste','noroeste','norte','nordeste'];
const dirOf=(x,y,x0=720,y0=480)=>DIRS[((Math.round(Math.atan2(y-y0,x-x0)/(Math.PI/4))%8)+8)%8];
const zonesOf=t=>[...ZONES,...NZONES].filter(z=>z.type===t||z.nt===t);
const whereOf=t=>zonesOf(t).map(z=>z.n+', a '+dirOf(z.x,z.y)+' de Massayo').join(' · ');
const monOfItem=id=>Object.keys(DROP).find(k=>DROP[k][1]===id);
const questMon=q=>q.t==='kill'?q.m:monOfItem(q.m);
function guideZone(){if(!guide||!p)return null;let b=null,bd=1e9;for(const z of zonesOf(guide)){const d=dist(p.x,p.y,z.x,z.y);if(d<bd){bd=d;b=z}}return b}
function setGuide(t){guide=guide===t?null:t;if(guide){const z=guideZone();banner('Guia: '+z.n,'Siga a seta amarela até '+MON[t][1])}hudInfo();if(state==='map'&&mtab==='best')renderBest()}
function guideTick(){const z=guideZone();if(z&&zd(z,p.x,p.y)<.6){banner('Você chegou: '+z.n,MON[guide][1].replace(/^./,c=>c.toUpperCase())+' por perto. Guia desligado.');guide=null;hudInfo()}}
function drawGuide(){const z=guideZone();if(!z||p.dead||p.room)return;const a=Math.atan2(z.y-(p.y-8),z.x-p.x),r=20+Math.sin(time*5)*1.5,x=p.x+Math.cos(a)*r,y=p.y-8+Math.sin(a)*r*.8;
cx.save();cx.translate(x,y);cx.rotate(a);cx.fillStyle='#000a';cx.beginPath();cx.moveTo(6,1);cx.lineTo(-3,-4);cx.lineTo(-1,1);cx.lineTo(-3,6);cx.fill();cx.fillStyle='#ffd43b';cx.beginPath();cx.moveTo(5,0);cx.lineTo(-3,-4);cx.lineTo(-1,0);cx.lineTo(-3,4);cx.fill();cx.restore()}
// ================= bestiário: fichas que se completam com os abates =================
const BK=[1,10,25],BKN=['Ficha','Estudo','Caçador'];
const BLORE={slime:'Gosmas vivas que brotam dos poços de lodo do pântano, do outro lado da ponte. Quanto mais chove, mais lodo, e mais slimes. Os pescadores odeiam: grudam nas redes.',
bat:'Vivem nas cavernas do paredão ao norte. De dia a colônia dorme lá dentro e só uns poucos rondam a boca das cavernas; quando escurece, saem todos para caçar.',
wolf:'Lobos sombrios que cavam tocas debaixo das pedras da mata a sudoeste, entre as ruínas antigas. Dormem de dia e caçam em bando à noite.',
skel:'Os mortos do Cemitério Velho, enterrados antes de existir a paliçada. Levantam das covas abertas e atiram os próprios ossos em quem perturba o seu descanso.',
ghost:'Almas sem descanso que saem da cripta do cemitério quando o sol se põe e somem com a primeira luz da manhã.',
mush:'Cogumelos que andam. Nascem nos anéis de cogumelos do bosque a noroeste, onde a terra é roxa e as luzinhas nunca apagam. Os esporos ardem na pele.',
ogre:'Um ogro enorme mora numa caverna ao sul, cercado pelos ossos de quem tentou expulsá-lo. Guardava um fragmento do antigo selo da torre.',
lich:'Ladislau do Jaraguá, o Arquimago, mago de Massayo selado há sessenta anos, voltou na pele de outro. Se trancou na torre a nordeste atrás de uma barreira arcana. Cristais e servos do além o protegem.'};
const BNEST={slime:'poços de lodo',bat:'cavernas do paredão',wolf:'tocas debaixo das pedras',skel:'covas abertas',ghost:'cripta',mush:'anéis de cogumelos',ogre:'caverna do covil',lich:'alto da torre'};
const bName=t=>TYPES[t].boss||MON[t][0].replace(/^./,c=>c.toUpperCase());
function bestKill(t){if(!BINFO[t])return;S.bs[t]=1;const n=S.bk[t]=(S.bk[t]||0)+1,i=BK.indexOf(n);if(i<0)return;
 banner(i===0?'Bestiário: ficha de '+bName(t):i===1?'Bestiário: estudo de '+bName(t):'Caçador de '+MON[t][1],i===0?'Vida, dano e o que deixa já estão anotados':i===1?'Hábitos e fraquezas anotados':'+10% de dano contra '+MON[t][1]);tone(600,1200,.25,'triangle',.04)}
const BIMG={},BSIL={};
function renderBest(){const seen=BTYPES.filter(t=>S.bs[t]).length,full=BTYPES.filter(t=>(S.bk[t]||0)>=BK[2]).length;
 $('best').innerHTML=`<p class="ghint" style="grid-column:1/-1;margin:0">Criaturas vistas: <b>${seen}/${BTYPES.length}</b> · caçador de <b>${full}</b>. Cada ficha se completa com abates: 1 (ficha), 10 (estudo) e 25 (caçador, +10% de dano contra eles). <b>Guiar até lá</b> liga uma seta amarela em volta do mago.</p>`+BTYPES.map(t=>{const T=TYPES[t],zs=zonesOf(t),lv=Math.min(...zs.map(z=>z.lv)),d=DROP[t],[when,tip]=BINFO[t],lk=t==='lich'&&S.story<4,k=S.bk[t]||0,sn=S.bs[t]||k>0;
 BIMG[t]=BIMG[t]||big(SP[t]);if(!sn)BSIL[t]=BSIL[t]||big(tint(SP[t],'#3d5250',1));
 const nx=BK.find(v=>k<v),st=BK.filter(v=>k>=v).length,bar=nx?`<div class="xbar bk"><i style="width:${k/nx*100}%"></i></div><small>${k} abates · próximo: ${BKN[BK.indexOf(nx)].toLowerCase()} com ${nx}</small>`:`<small>${k} abates · caçador: +10% de dano</small>`;
 if(!sn)return `<article class="bst un"><img src="${BSIL[t]}" alt=""><h4>???<small>nível ${lv}</small></h4><dl><dt>Rumor</dt><dd>${esc(whereOf(t))}</dd></dl><p class="tip">Ainda não encontrado. Chegue perto para anotar no bestiário.</p><div class="bb"><button class="sm" data-bg="${t}">${guide===t?'Parar guia':'Guiar até lá'}</button></div></article>`;
 return `<article class="bst${guide===t?' on':''}" style="--c:${T.col}"><img src="${BIMG[t]}" alt=""><h4>${esc(bName(t))}<small>nível ${lv}${lv>S.lvl+2?' · perigoso':''}${st?' · '+BKN[st-1]:''}</small></h4>
 <dl><dt>Onde</dt><dd>${esc(whereOf(t))}</dd><dt>Ninho</dt><dd>${esc(BNEST[t])}</dd><dt>Quando</dt><dd>${esc(when)}${lk?' · ainda trancado':''}</dd>${st>=1?`<dt>Força</dt><dd>${T.hp} de vida · ${T.dmg} de dano · ${T.xp} de experiência</dd><dt>Deixa</dt><dd>${esc(ITEMS[d[0]].n)} e ${esc(ITEMS[d[1]].n.toLowerCase())}</dd>`:''}</dl>
 <p class="tip">${esc(BLORE[t])}</p>${st>=2?`<p class="tip"><b>Dica:</b> ${esc(tip)}</p>`:''}<div class="bk">${bar}</div><div class="bb"><button class="sm" data-bg="${t}">${guide===t?'Parar guia':'Guiar até lá'}</button><button class="ghost sm" data-bm="${t}">Ver no mapa</button></div></article>`}).join('')}
$('map').addEventListener('click',e=>{const t=e.target.closest('[data-mt],[data-bg],[data-bm]');if(!t)return;if(t.dataset.mt){mapHL=null;mapTab(t.dataset.mt);return}
if(t.dataset.bm){mapHL=t.dataset.bm;mapTab('map');return}if(t.dataset.bg){setGuide(t.dataset.bg);if(guide)closeMap()}});
function closeMap(){if(state!=='map')return;state='play';mapHL=null;$('map').classList.remove('on');last=performance.now()}
$('mmb').onclick=()=>openMap();$('act').onclick=()=>interact();$('mapx').onclick=()=>closeMap();
// ================= teclado e mouse =================
addEventListener('keydown',e=>{const k=e.key.toLowerCase();
if(state==='menu'){if(k==='escape'||k==='tab'){e.preventDefault();if(tab==='tree'&&tv==='det'&&k==='escape'){tv='map';renderTree()}else closeMenu()}return}
if(state==='sleep')return;
if(state==='cut'){if(k===' '||k==='enter'||k==='e'){e.preventDefault();if(!e.repeat)advCut()}return}
if(state==='end'){if(k===' '||k==='enter'){e.preventDefault();if(!e.repeat&&performance.now()-endAt>1500)$('endC').click()}return}
if(state==='craft'){if(k===' '||k==='enter'){e.preventDefault();if(!e.repeat)mgHit()}return}
if(state==='place'){if(k==='escape'||k==='tab'||k===' '){e.preventDefault();closePlace()}return}
if(state==='shop'){if(k==='escape'||k==='tab'||k===' '){e.preventDefault();closeShop()}return}
if(state==='guild'){if(k==='escape'||k==='tab'||k===' '){e.preventDefault();closeGuild()}return}
if(state==='map'){if(k==='escape'||k==='m'||k==='j'||k==='tab'){e.preventDefault();closeMap()}return}
if(state!=='play')return;
if(k==='escape'&&pend){pend=null;return}
if(k==='tab'||k==='escape'||k==='p'){e.preventDefault();openMenu(k==='tab'?'status':tab);return}
if(k==='k'){tv='map';openMenu('tree');return}if(k==='b'){drink();return}if(k==='z'){usePot('v');return}if(k==='x'){usePot('m');return}if(k==='v'){eat();return}if(k==='t'){toggleTorch();return}if(k==='m'){openMap();return}if(k==='j'){openMap('best');return}if(k==='c'){openMenu('status');return}if(k==='l'){openMenu('quest');return}
if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();
if((k===' '||k==='enter')&&spot){e.preventDefault();if(!e.repeat)interact();return}
if(k==='shift'){if(!e.repeat)dodge();return}
if(e.repeat)return;keys[k]=1;const si={q:0,e:1,r:2,f:3,' ':3,'1':0,'2':1,'3':2,'4':3}[k];if(si!==undefined){const id=S.eq[si];if(quick||!id||!lv(id))tryCast(id);else pend={k,id}}});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys[k]=0;if(pend&&pend.k===k){const id=pend.id;pend=null;tryCast(id)}});
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;mouse.down=false;atkHeld=false;pend=null;atkV=null;aimInd=null;if(state==='play')openMenu()});
addEventListener('pagehide',()=>save());
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
const toL=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}};
cv.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;Object.assign(mouse,toL(e))});
cv.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;audio();Object.assign(mouse,toL(e));if(pend){const id=pend.id;pend=null;if(e.button===0)tryCast(id);return}if(e.button===2&&state==='play'){dodge();return}if(e.button===0)mouse.down=true});
addEventListener('pointerup',e=>{if(e.pointerType!=='touch')mouse.down=false});
cv.addEventListener('contextmenu',e=>e.preventDefault());
// ================= toque =================
const jz=$('jzone'),jb=$('joy'),kn=$('knob');let jid=null,jc=null;
function jmove(e){const R0=jb.offsetWidth/2;let dx=(e.clientX-jc.x)/R0,dy=(e.clientY-jc.y)/R0;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}joy.x=Math.abs(dx)<.12?0:dx;joy.y=Math.abs(dy)<.12?0:dy;kn.style.transform=`translate(calc(-50% + ${dx*R0*.62}px),calc(-50% + ${dy*R0*.62}px))`}
jz.addEventListener('pointerdown',e=>{if(jid!==null)return;e.preventDefault();{const r=$('qtrack').getBoundingClientRect();if(r.height&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){openMenu('quest');return}}audio();jid=e.pointerId;jz.setPointerCapture(jid);const r=jz.getBoundingClientRect();jb.style.left=(e.clientX-r.left)+'px';jb.style.top=(e.clientY-r.top)+'px';jb.classList.add('act');jc={x:e.clientX,y:e.clientY};jmove(e)});
jz.addEventListener('pointermove',e=>{if(e.pointerId===jid)jmove(e)});
const jend=e=>{if(e.pointerId!==jid)return;jid=null;joy.x=joy.y=0;kn.style.transform='';jb.style.left=jb.style.top='';jb.classList.remove('act')};jz.addEventListener('pointerup',jend);jz.addEventListener('pointercancel',jend);
const drags={};
for(const b of TBS){const k=b.dataset.k;
if(k==='dg'){b.addEventListener('pointerdown',e=>{e.preventDefault();audio();b.classList.add('on');dodge()});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>b.classList.remove('on'));continue}
b.addEventListener('pointerdown',e=>{e.preventDefault();audio();b.setPointerCapture(e.pointerId);b.classList.add('on');const id=k==='fb'?'base':S.eq[+k],s=id&&SKM[id];drags[e.pointerId]={x0:e.clientX,y0:e.clientY,v:null,s,id};if(k==='fb'){atkHeld=true;atkV=null}if(s&&lv(id))aimInd={id,v:null}});
b.addEventListener('pointermove',e=>{const d=drags[e.pointerId];if(!d||!d.s)return;const dx=e.clientX-d.x0,dy=e.clientY-d.y0,l=Math.hypot(dx,dy);d.v=l<14?null:{x:dx/l*Math.min(1,l/90),y:dy/l*Math.min(1,l/90)};if(k==='fb')atkV=d.v;if(aimInd&&aimInd.id===d.id)aimInd.v=d.v});
const up=(e,cast)=>{b.classList.remove('on');const d=drags[e.pointerId];delete drags[e.pointerId];if(aimInd&&d&&aimInd.id===d.id)aimInd=null;if(k==='fb'){atkHeld=false;atkV=null;return}if(!d||!cast||!d.s)return;tryCast(d.id,d.v||undefined)};
b.addEventListener('pointerup',e=>up(e,true));b.addEventListener('pointercancel',e=>up(e,false));b.addEventListener('lostpointercapture',()=>{if(k==='fb'){atkHeld=false;atkV=null;if(aimInd&&aimInd.id==='base')aimInd=null;b.classList.remove('on')}})}
for(const ev of ['touchmove','gesturestart'])document.addEventListener(ev,e=>{if(touchMode&&state==='play')e.preventDefault()},{passive:false});
// ================= controle (joystick / gamepad) =================
// Mapeamento padrão (Xbox, PlayStation, genéricos): analógico esquerdo/direcional anda, direito mira e atira,
// A interage ou ataca, X Y B RB habilidades, gatilhos poções. Nos menus: direcional move o foco, A confirma, B volta, LB/RB trocam de aba.
const PLX={A:'A',B:'B',X:'X',Y:'Y',LB:'LB',RB:'RB',LT:'LT',RT:'RT',START:'Start',SEL:'Select',L3:'L3',R3:'R3'},PLS={A:'✕',B:'○',X:'□',Y:'△',LB:'L1',RB:'R1',LT:'L2',RT:'R2',START:'Options',SEL:'Share',L3:'L3',R3:'R3'};
let padKind='x',padName='';
const PL=()=>padKind==='ps'?PLS:PLX;
function padInfo(g){const id=g&&g.id||'';padKind=/playstation|dualshock|dualsense|054c|ps[345]|^wireless controller$/i.test(id.trim())?'ps':'x';padName=id.replace(/\s*\(.*$/,'').replace(/^[0-9a-f]{4}-[0-9a-f]{4}-/i,'').trim()||'Controle'}
const PHELP=()=>{const L=PL();return `<dt>Analógico esquerdo · direcional</dt><dd>Andar</dd><dt>Analógico direito</dt><dd>Mirar; empurrado até o fim, ataca na direção</dd><dt>${L.A}</dt><dd>Interagir perto de portas, quadros e água; longe deles, ataque básico (segure) no monstro mais perto</dd><dt>${L.B}</dt><dd>Esquiva: rolamento curto na direção em que você anda, invulnerável por um instante</dd><dt>${L.X} · ${L.Y} · ${L.LB} · ${L.RB}</dt><dd>Habilidades 1 a 4: segure para ver o alcance, mire com o analógico direito e solte para lançar</dd><dt>${L.LT} · ${L.RT}</dt><dd>Poção de vida · Poção de mana</dd><dt>${L.L3} · ${L.R3}</dt><dd>Beber água · Comer</dd><dt>${L.START} · ${L.SEL}</dt><dd>Menu · Mapa (segure ${L.SEL} para a tocha)</dd><dt>Nos menus</dt><dd>Direcional escolhe, ${L.A} confirma, ${L.B} volta, ${L.LB} e ${L.RB} trocam de aba, analógico direito rola a tela</dd>`}
let padSel=0,padOn=false,padPrev=[],padMv=0,padRs=0,padNav={d:null,t:0},padFoc=null,padFC=null,padSk={},padASp=0,padAOn=0,padT=0;
const PB={A:0,B:1,X:2,Y:3,LB:4,RB:5,LT:6,RT:7,SEL:8,START:9,L3:10,R3:11,UP:12,DOWN:13,LEFT:14,RIGHT:15},PSK={2:0,3:1,4:2,5:3};
const PCOV={title:'title',menu:'gm',guild:'gd',shop:'sh',place:'pl',map:'map'};
const PSEL='button,a[href],input,select,textarea,[tabindex]:not([tabindex="-1"]),.nd,[data-slot],[data-del],[data-a],[data-c],[data-dif],[data-p],[data-s],[data-bg],[data-bm]';
function padSet(on){if(padOn===on)return;padOn=on;document.body.classList.toggle('gp',on);renderSlots();if(!on){padFocus(null);padSk={};aimInd=null;atkV=null}if(state==='menu'&&tab==='game')renderGame()}
function padKey(k){dispatchEvent(new KeyboardEvent('keydown',{key:k}));dispatchEvent(new KeyboardEvent('keyup',{key:k}))}
function padStick(x,y,dz){const l=Math.hypot(x,y);if(l<dz)return null;const m=Math.min(1,(l-dz)/(1-dz));return{x:x/l*m,y:y/l*m}}
// no APK o Android lê o controle e manda aqui (o WebView não tem Gamepad API para Bluetooth); "lt" guarda apertos rápidos entre dois quadros
let NPAD=null;
window.__np=d=>{if(!d){const had=!!NPAD;NPAD=null;if(had)dispatchEvent(new Event('gamepaddisconnected'));return}
 if(!NPAD)NPAD={id:d.id||'Controle',connected:true,mapping:'standard',native:1,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0})),lt:[]};
 NPAD.id=d.id||NPAD.id;d.b.forEach((v,i)=>{const B=NPAD.buttons[i];if(!B)return;if(v>.5&&!B.pressed)NPAD.lt[i]=1;B.value=v;B.pressed=v>.5});NPAD.axes=d.a.slice(0,4)};
// vários "controles" no PC (volante, headset, controle virtual da Steam...): prefere o de mapeamento padrão e o usado por último
function padGet(){if(NPAD)return NPAD;const gs=navigator.getGamepads?navigator.getGamepads():[];let b=null;
 for(const g of gs){if(!g||!g.connected)continue;if(!b||(g.mapping==='standard')>(b.mapping==='standard')||((g.mapping==='standard')===(b.mapping==='standard')&&g.timestamp>b.timestamp))b=g}return b}
// calibração: na primeira leitura de cada controle guarda o repouso. Eixo parado longe do centro (gatilho que descansa em -1,
// eixo quebrado) é ignorado; botão já apertado ao conectar só vale depois de soltar; desvio pequeno do analógico é descontado.
let padCal=null;
function padCalib(g){const k=g.index+'|'+g.id;if(!padCal||padCal.k!==k){padCal={k,base:[...g.axes].map(v=>Math.abs(v)>.3?null:v),stuck:g.buttons.map(b=>b.pressed||b.value>.5)};padPrev=[]}return padCal}
// foco dos menus: anda pelos botões visíveis da tela aberta, pelo lado mais perto
function padCands(root){const out=[];for(const el of root.querySelectorAll(PSEL)){if(el.disabled||el.closest('[hidden]'))continue;const r=el.getBoundingClientRect();if(r.width<2||r.height<2)continue;out.push(el)}return out}
function padFocus(el){if(padFoc)padFoc.classList.remove('gpf');padFoc=el;if(!el)return;el.classList.add('gpf');const r=el.getBoundingClientRect();padFC={x:r.left+r.width/2,y:r.top+r.height/2};
 if(!el.matches('input,textarea,select'))try{el.focus({preventScroll:true})}catch(e){}el.scrollIntoView({block:'nearest',inline:'nearest'})}
function padRoot(){const id=PCOV[state];return id?$(id):null}
function padEnsure(root){if(padFoc&&padFoc.isConnected&&root.contains(padFoc)&&padFoc.getBoundingClientRect().width>1)return;const c=padCands(root);if(!c.length){padFocus(null);return}
 let b=null;if(padFC){let bd=1e9;for(const el of c){const r=el.getBoundingClientRect(),d=Math.hypot(r.left+r.width/2-padFC.x,r.top+r.height/2-padFC.y);if(d<bd){bd=d;b=el}}}
 if(!b){const nds=c.filter(el=>el.matches('.nd')),pn=root.querySelector('.pane.on');if(nds.length&&pn){const R=pn.getBoundingClientRect();let bd=1e9;for(const el of nds){const r=el.getBoundingClientRect(),d=Math.hypot(r.left+r.width/2-R.left-R.width/2,r.top+r.height/2-R.top-R.height/2);if(d<bd){bd=d;b=el}}}}
 if(!b)b=c.find(el=>el.closest('.pane.on,#slots3,#login')&&!el.matches('input'))||c.find(el=>el.getAttribute('aria-selected')==='true')||c.find(el=>!el.closest('.tabs,.mtabs')&&!el.matches('input'))||c[0];padFocus(b)}
function padMove(root,dx,dy){padEnsure(root);if(!padFoc)return;const r0=padFoc.getBoundingClientRect(),cx0=r0.left+r0.width/2,cy0=r0.top+r0.height/2;let b=null,bs=1e9;
 for(const el of padCands(root)){if(el===padFoc||el.contains(padFoc)||padFoc.contains(el))continue;const r=el.getBoundingClientRect(),ex=r.left+r.width/2,ey=r.top+r.height/2;
  const pa=dx?(ex-cx0)*dx:(ey-cy0)*dy;if(pa<=2)continue;
  const gap=Math.max(0,dx?(dx>0?r.left-r0.right:r0.left-r.right):(dy>0?r.top-r0.bottom:r0.top-r.bottom)),
   se=dx?Math.max(0,r.top-r0.bottom,r0.top-r.bottom):Math.max(0,r.left-r0.right,r0.left-r.right);
  const s=gap+se*2.5+pa*.05;if(s<bs){bs=s;b=el}}
 if(b)padFocus(b);else{const sc=padScrollBox(padFoc);if(sc&&dy)sc.scrollBy({top:dy*80})}}
function padScrollBox(el){for(let e=el;e&&e!==document.body;e=e.parentElement){const s=getComputedStyle(e);if(/(auto|scroll)/.test(s.overflowY)&&e.scrollHeight>e.clientHeight+2)return e}return null}
function padTab(root,d){const tabs=[...root.querySelectorAll('[role=tab]')].filter(t=>!t.classList.contains('x')&&t.getBoundingClientRect().width>1);if(tabs.length<2)return;
 let i=tabs.findIndex(t=>t.getAttribute('aria-selected')==='true');i=(i+d+tabs.length)%tabs.length;tabs[i].click();tone(500,700,.06,'triangle',.02);padFocus(null);padFC=null;requestAnimationFrame(()=>{if(padOn&&padRoot()===root)padEnsure(root)})}
function padPress(el){if(!el)return;if(el.matches('input,textarea,select')){el.focus();return}const r=el.getBoundingClientRect();padFC={x:r.left+r.width/2,y:r.top+r.height/2};el.click()}
function padPoll(dt){const g=padGet();if(!g){if(padOn)padSet(false);padPrev=[];return}
 const C=padCalib(g),bt=g.buttons.map((b,i)=>{const on=b.pressed||b.value>.5||!!(g.lt&&g.lt[i]);if(C.stuck[i]){if(!on)C.stuck[i]=false;return false}return on});if(g.lt)g.lt=[];
 const ax=[0,1,2,3].map(i=>{const b=C.base[i],v=g.axes[i];return b==null||v==null?0:Math.max(-1,Math.min(1,v-b))}),dn=i=>bt[i]&&!padPrev[i],upB=i=>!bt[i]&&padPrev[i];
 const L=padStick(ax[0],ax[1],.24),Rs=padStick(ax[2],ax[3],.28);
 const dp={x:(bt[PB.RIGHT]?1:0)-(bt[PB.LEFT]?1:0),y:(bt[PB.DOWN]?1:0)-(bt[PB.UP]?1:0)};
 const big=v=>v&&Math.hypot(v.x,v.y)>.5,act=bt.some((v,i)=>v&&!padPrev[i])||(padOn&&bt.some(Boolean))||big(L)||big(Rs);if(act)padT=performance.now();if(!padOn&&act){padSet(true);popPad(g)}else if(bt.some((v,i)=>v&&!padPrev[i]))inPopTouch();
 if(!padOn){padPrev=bt;return}
 if(state==='play'&&p){
  // andar
  let mx=dp.x||(L?L.x:0),my=dp.y||(L?L.y:0);if(mx||my){joy.x=mx;joy.y=my;padMv=1}else if(padMv){joy.x=joy.y=0;padMv=0}
  // mira e ataque básico pelo analógico direito
  if(Rs){atkV={x:Rs.x,y:Rs.y};padRs=1;if(aimInd)aimInd.v=atkV}else if(padRs){atkV=null;padRs=0;if(aimInd)aimInd.v=null}
  if(dn(PB.A)&&spot){padASp=1;interact()}if(!bt[PB.A])padASp=0;
  const fire=(bt[PB.A]&&!padASp)||(Rs&&Math.hypot(Rs.x,Rs.y)>.75&&!aimInd);
  if(fire&&!padAOn){atkHeld=true;padAOn=1}else if(!fire&&padAOn){atkHeld=false;padAOn=0}
  // habilidades: segura para ver o alcance e mirar com o analógico direito, solta para lançar
  for(const b in PSK){const id=S.eq[PSK[b]];if(dn(b)){if(!id)continue;if(quick||!lv(id)||!SKM[id])tryCast(id,atkV||undefined);else{padSk[b]=id;aimInd={id,v:atkV}}}
   else if(upB(b)&&padSk[b]){const sid=padSk[b];delete padSk[b];const v=aimInd&&aimInd.id===sid?aimInd.v:atkV;if(aimInd&&aimInd.id===sid)aimInd=null;tryCast(sid,v||undefined)}}
  if(dn(PB.B))dodge();if(dn(PB.LT))usePot('v');if(dn(PB.RT))usePot('m');if(dn(PB.L3))drink();if(dn(PB.R3))eat();
  // Select: tocar abre o mapa, segurar meio segundo acende ou apaga a tocha
  if(dn(PB.SEL))padSel=performance.now();else if(bt[PB.SEL]&&padSel&&performance.now()-padSel>450){padSel=0;toggleTorch()}else if(upB(PB.SEL)&&padSel){padSel=0;padStop();openMap()}
  if(dn(PB.START)){padStop();openMenu(tab)}
 }else if(PCOV[state]){const root=padRoot();
  if(state==='map'&&(dn(PB.SEL)||dn(PB.START))){closeMap()}
  else if(state==='menu'&&dn(PB.START)){closeMenu()}
  else{const v=dp.x||dp.y?dp:L?(Math.abs(L.x)>Math.abs(L.y)?{x:Math.sign(L.x),y:0}:{x:0,y:Math.sign(L.y)}):null,key=v&&v.x+','+v.y;
   if(!v)padNav.d=null;else if(key!==padNav.d){padNav.d=key;padNav.t=.38;padMove(root,v.x,v.y)}else if((padNav.t-=dt)<=0){padNav.t=.11;padMove(root,v.x,v.y)}
   if(Rs){const sc=padScrollBox(padFoc||root.querySelector('.pane.on')||root);if(sc)sc.scrollBy({top:Rs.y*700*dt})}
   if(dn(PB.A)){padEnsure(root);padPress(padFoc)}
   if(dn(PB.B)){if(state!=='title')padKey('Escape');else if(document.activeElement&&document.activeElement.matches('input'))document.activeElement.blur()}
   if(dn(PB.LB))padTab(root,-1);if(dn(PB.RB))padTab(root,1);
   if(PCOV[state]&&padRoot()===root)padEnsure(root)}
 }else if(state==='cut'||state==='end'||state==='craft'){if(dn(PB.A)||(state==='cut'&&dn(PB.B)))padKey(' ')}
 if(state!=='play'){if(padMv){joy.x=joy.y=0;padMv=0}padSk={};if(padAOn){atkHeld=false;padAOn=0}}
 if(!PCOV[state]&&padFoc)padFocus(null);
 padPrev=bt}
function padStop(){padSk={};aimInd=null;if(padAOn){atkHeld=false;padAOn=0}if(padMv){joy.x=joy.y=0;padMv=0}}
// aviso (pop-up) quando o jogo percebe um controle ou o teclado
let inMode=null,popT=null,popAt=0,padSeen='';
const KSVG='<svg viewBox="0 0 64 40" aria-hidden="true"><rect x="2" y="6" width="60" height="30" rx="5" fill="#2a170b"/><g fill="#f3e3bd">'+[0,1,2,3,4,5,6,7,8].map(i=>`<rect x="${7+i*6}" y="11" width="4.5" height="5" rx="1"/>`).join('')+[0,1,2,3,4,5,6,7].map(i=>`<rect x="${10+i*6}" y="19" width="4.5" height="5" rx="1"/>`).join('')+'<rect x="17" y="27" width="30" height="5" rx="1"/></g></svg>';
const GSVG='<svg viewBox="0 0 64 40" aria-hidden="true"><path d="M14 8h36c7 0 11 6 12 14l1 7c1 6-6 9-10 4l-5-6H16l-5 6c-4 5-11 2-10-4l1-7C3 14 7 8 14 8z" fill="#2a170b"/><g fill="#f3e3bd"><rect x="13" y="15" width="3.5" height="11" rx="1"/><rect x="9.25" y="18.75" width="11" height="3.5" rx="1"/><circle cx="48" cy="15.5" r="2.4"/><circle cx="48" cy="25.5" r="2.4"/><circle cx="43" cy="20.5" r="2.4"/><circle cx="53" cy="20.5" r="2.4"/><circle cx="25" cy="27" r="3.4"/><circle cx="39" cy="27" r="3.4"/></g></svg>';
function inPop(kind,title,sub,rows,foot){const el=$('inpop');el.className='inpop on '+kind;
 el.innerHTML=`<div class="ipi">${kind==='kb'?KSVG:GSVG}</div><div class="ipt"><b>${esc(title)}</b>${sub?`<small>${esc(sub)}</small>`:''}${rows?`<dl>${rows.map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`:''}${foot?`<p>${esc(foot)}</p>`:''}</div>`;
 popAt=performance.now();clearTimeout(popT);popT=setTimeout(inPopOff,rows?7000:3500);tone(700,1100,.12,'triangle',.03)}
function inPopOff(){clearTimeout(popT);const el=$('inpop');if(el)el.classList.remove('on')}
function inPopTouch(){if(performance.now()-popAt>900)inPopOff()}
$('inpop').addEventListener('pointerdown',e=>{e.stopPropagation();inPopOff()});
function popPad(g){padInfo(g);const L=PL(),k=g&&g.id||'?';if(inMode==='pad'&&padSeen===k)return;inMode='pad';padSeen=k;
 inPop('gp','Controle conectado',padName+(padKind==='ps'?' · botões de PlayStation':''),[['Analógicos','andar e mirar'],[L.A,'interagir ou atacar'],[L.B,'esquiva'],[`${L.X} ${L.Y} ${L.LB} ${L.RB}`,'habilidades'],[`${L.LT} ${L.RT}`,'poções'],[L.START,'menu (lista completa em Jogo)']],'Aperte qualquer botão para continuar')}
function popKb(){if(inMode==='kb')return;inMode='kb';
 inPop('kb','Teclado em uso',touchMode?'Os botões de toque continuam na tela':'',[['WASD','andar'],['Clique','atacar e mirar'],['Shift','esquiva'],['Q E R F','habilidades'],['Espaço','interagir'],['Tab','menu (lista completa em Jogo)']],'Aperte qualquer tecla para continuar')}
addEventListener('gamepadconnected',e=>popPad(e.gamepad));
addEventListener('gamepaddisconnected',()=>{if(!padGet()){padSet(false);if(inMode==='pad'){inMode=null;padSeen='';inPop('gp','Controle desconectado','Use o teclado, o mouse ou a tela de toque')}}});
const padIdle=()=>performance.now()-padT>600;
addEventListener('keydown',e=>{if(!e.isTrusted)return;if(padOn&&padIdle())padSet(false);inPopTouch();if(!padOn&&!(e.target&&e.target.matches&&e.target.matches('input,textarea'))&&!/^(Unidentified|Gamepad)/.test(e.key))popKb()},true);
{let mx0=0,my0=0;addEventListener('pointermove',e=>{if(!padOn)return;if(!padIdle())return;if(e.pointerType==='touch'){padSet(false);return}if(Math.abs(e.screenX-mx0)+Math.abs(e.screenY-my0)>12&&(mx0||my0))padSet(false);mx0=e.screenX;my0=e.screenY},true);
addEventListener('pointerdown',e=>{if(!e.isTrusted)return;if(padOn&&padIdle())padSet(false);if(!padOn&&e.pointerType==='touch')inMode='touch'},true)}
// versão nova do jogo: o service worker novo assume e a página recarrega no título (no meio da partida, espera voltar ao título)
let updReady=false;
try{if('serviceWorker' in navigator&&location.protocol==='https:'&&!CAPP&&!/claude/.test(location.hostname)){const had=!!navigator.serviceWorker.controller;
navigator.serviceWorker.register('sw.js').then(r=>{document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})})}).catch(()=>{});
navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!had||updReady)return;updReady=true;if(state==='title')location.reload()})}}catch(e){}
$('frame').addEventListener('pointerdown',e=>{if(state!=='cut')return;e.preventDefault();e.stopPropagation();advCut()},true);
if(/[?&]debug\b/.test(location.search))window.__g={solids,AIP,ALT,openShop,get gems(){return gems},get loot(){return loot},get p(){return p},get S(){return S},get en(){return en},get state(){return state},get vils(){return vils},talkNpc,findPath,VAREAS,VHOMES,RONDA,NPCS,PL:PLANTS,talkMayor,sceneVictory,spawn,Z:ZONES,enterGuild,exitGuild,openMap,startSlot,follow,enterRoom,get al(){return al},tryCast,recompute,renderMenu:()=>0,solidAt,PAGES,exitRoom,ROOMS,learn,readLore,towerDoor,get spotv(){return spot},skip(){let n=0;while(cut&&n++<30){cut.i=cut.steps.length-1;nextCut()}},get W(){return W},get cam(){return cam},get spot(){return spot},get props(){return props},studyGrimoire,kill,
 update,hit,usePot,mouse,aim,joy,keys,lvM,get st(){return st},get cd(){return cd},get cam(){return cam},get ep(){return ep},get ebombs(){return ebombs},get waves(){return waves},setState(v){state=v},setHitLog(o){hitLog=o},pause(v){tPause=!!v;last=performance.now()},newSave,clean,TYPES,DIFS,get time(){return time}};// só para testes
// ================= início =================
setMute(muted);recompute();newRun();renderTitle();requestAnimationFrame(loop);
}
