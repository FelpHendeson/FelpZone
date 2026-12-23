// Desenhos e animações (v62): rosto igual em todos os passos, pernas alternadas, poses do golpe, respiração, piscada,
// chefes sem pixel gigante e morte animada que termina e não acumula.
const {servir,abrir,jogar,confere,resultado,chromium}=require('./lib.cjs');
(async()=>{const sv=await servir(),br=await chromium.launch();
 try{const {pg,erros}=await abrir(br,sv.url);await jogar(pg,{lvl:12,story:3},'normal');await pg.waitForFunction(()=>SA.slime&&SG.lich&&VFR[4]&&OUTFITS.basica.fr&&CLSF.arqueiro);
  const r=await pg.evaluate(()=>{const g=__g,o={};g.pause(1);
   const dado=(im,x,y,w,h)=>im.getContext('2d').getImageData(x,y,w,h).data.join(),igual=(a,b)=>a===b;
   // rosto do mago: 6 linhas do rosto, 1 pixel mais baixas nos passos
   o.rosto=OKEYS.every(k=>{const f=OUTFITS[k].fr[0],a=dado(f[0],22,16,8,3);return igual(a,dado(f[1],22,17,8,3))&&igual(a,dado(f[2],22,16,8,3))&&igual(a,dado(f[3],22,17,8,3))});
   const pe=(im,y)=>{const d=im.getContext('2d').getImageData(0,y,im.width,1).data;let s=0,n=0;for(let x=0;x<im.width;x++)if(d[x*4+3]){s+=x;n++}return n?s/n:-1};
   o.pernas=OKEYS.every(k=>[0,2].every(l=>pe(OUTFITS[k].fr[l][1],32)<pe(OUTFITS[k].fr[l][3],32)-2));
   o.pernasV=[0,1,2,3,4].every(n=>[0,2].every(l=>pe(VFR[n][l][1],27)<pe(VFR[n][l][3],27)-2));
   // respirar e piscar mexem no desenho sem mudar o tamanho nem os pés
   const im=OUTFITS.basica.fr[0][0],a=respira(im,.76),b=pisca(im,...OLHOS.mago);
   o.resp=a.width===im.width&&a.height===im.height&&!igual(dado(a,0,0,52,33),dado(im,0,0,52,33))&&igual(dado(a,0,27,52,6),dado(im,0,27,52,6));
   o.pisca=!igual(dado(b,22,16,8,2),dado(im,22,16,8,2))&&igual(dado(b,0,18,52,15),dado(im,0,18,52,15));
   o.guarda=respira(im,.76)===a;
   const og=SA.ogre.fr[0],d2=amplia(og,2);o.dobro=d2.width===og.width*2&&d2.height===og.height*2;
   o.fases=[faseGolpe({atk:{ph:'w',t:0}}),faseGolpe({atk:{ph:'s',t:0}}),faseGolpe({atk:{ph:'r',t:.05}}),faseGolpe({atk:{ph:'r',t:.4}}),faseGolpe({tw:.3}),faseGolpe({})].join();
   // morte: um corpo por monstro, some sozinho e respeita o teto
   en=[];const z=ZONES[0],e=g.spawn(z,'slime',p.x+30,p.y);draw();const hp=p.hp;g.kill(e);o.m1=mortos.length;draw();for(let i=0;i<60;i++)g.update(1/60);o.m2=mortos.length;
   en=[];for(let i=0;i<60;i++){const q=g.spawn(z,'bat',p.x+30,p.y);q.ult={im:SP.bat,f:0,w:20,h:18,oy:0,al:1};morre(q)}o.teto=mortos.length;mortos.length=0;en=[];
   // desmaio: o herói fica no chão em vez de sumir
   p.dead=2;for(let i=0;i<20;i++)draw();o.caiu=p.cai>.2;p.dead=0;draw();o.levantou=p.cai===0;
   const at=['mago','espadachim','cavaleiro','assassino','arqueiro'];o.cls=at.every(c=>{S.cls=c;p.dir='d';time=37.05;p.moving=false;p.atkT=0;draw();p.atkT=time+.2;draw();p.atkT=0;return true});S.cls='mago';return o});
  confere(r.rosto,'o rosto do mago é o mesmo em todos os passos de frente (5 roupas)');
  confere(r.pernas,'o mago alterna as pernas de frente e de costas');confere(r.pernasV,'os moradores alternam as pernas');
  confere(r.resp,'respirar mexe o corpo e deixa os pés parados');confere(r.pisca,'piscar muda só os olhos');confere(r.guarda,'cada quadro é feito uma vez só');
  confere(r.dobro,'chefe aumentado tem o dobro exato do tamanho');confere(r.fases==='0,1,1,2,0,-1','as poses seguem preparo, golpe e volta ('+r.fases+')');
  confere(r.m1===1&&r.m2===0,'a morte animada aparece e some sozinha');confere(r.teto<=25,'mortes ao mesmo tempo têm teto ('+r.teto+')');
  confere(r.caiu&&r.levantou,'o herói desmaiado fica caído e depois levanta');confere(r.cls,'todas as classes desenham parado, piscando e no golpe');
  confere(!erros.length,'sem erros na página'+(erros.length?': '+erros[0]:''));
 }finally{await br.close();sv.fechar()}process.exit(resultado()?1:0)})();
