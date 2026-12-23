// IA por espécie (E3): desvio de obstáculos, alerta em grupo, morcego bate e foge, cogumelo preso ao ninho, invocações.
const {servir,abrir,jogar,confere,resultado,chromium}=require('./lib.cjs');
const SAVE={lvl:10,sk:{base:2},eq:[null,null,null,null],story:2,clk:600};
(async()=>{const sv=await servir(),br=await chromium.launch();
try{
 const {pg,erros,ctx}=await abrir(br,sv.url);await jogar(pg,SAVE,'normal');await pg.waitForTimeout(300);
 const r=await pg.evaluate(()=>{const g=__g,p=g.p,o={};g.pause(true);const run=n=>{for(let i=0;i<n;i++)g.update(1/60)};
  const zone=t=>g.Z.find(z=>z.type===t);const prep=()=>{g.en.length=0;g.al.length=0;g.ep.length=0;p.hp=g.st.maxHp;p.inv=99;g.joy.x=g.joy.y=0};
  // 1. parede entre o slime e o mago: contorna e nunca entra nela
  {prep();const z=zone('skel');const W={x:z.x-4,y:z.y-40,w:8,h:80};g.solids.push(W);p.x=z.x+40;p.y=z.y;const e=g.spawn(z,'slime',z.x-40,z.y);e.mode='chase';
   let dentro=0;for(let i=0;i<60*10;i++){g.update(1/60);if(e.x>W.x-1&&e.x<W.x+W.w+1&&e.y>W.y&&e.y<W.y+W.h)dentro++}
   o.parede={dentro,passou:e.x>W.x+W.w,x:Math.round(e.x-z.x),y:Math.round(e.y-z.y)};g.solids.pop()}
  // 2. alerta em grupo: um esqueleto vê o mago e os vizinhos vêm junto
  {prep();const z=zone('skel');p.x=z.x;p.y=z.y+200;const a=[0,1,2].map(i=>{const e=g.spawn(z,'skel',z.x+i*25,z.y);e.mode='idle';return e});
   a[0].mode='idle';p.x=a[0].x;p.y=a[0].y+40;run(40);o.grupo=a.filter(e=>e.mode==='chase').length}
  // 3. morcego bate e foge
  {prep();const z=zone('bat');p.x=z.x;p.y=z.y;const e=g.spawn(z,'bat',z.x+30,z.y);e.mode='chase';e.acd=0;let fugiu=0,dmax=0;
   for(let i=0;i<60*4;i++){g.update(1/60);if(e.run>0){fugiu=1;dmax=Math.max(dmax,Math.hypot(e.x-p.x,e.y-p.y))}}o.morcego={fugiu,dmax:Math.round(dmax)}}
  // 4. cogumelo não sai de perto do ninho
  {prep();const z=zone('mush');const e=g.spawn(z,'mush',z.x,z.y);e.mode='chase';p.x=z.x+z.rx*1.1;p.y=z.y;let zmax=0;
   for(let i=0;i<60*5;i++){g.update(1/60);zmax=Math.max(zmax,Math.hypot((e.x-z.x)/z.rx,(e.y-z.y)/z.ry))}o.cogumelo=+zmax.toFixed(2)}
  // 5. slime morde a invocação no caminho, e a invocação revida
  {prep();const z=zone('slime');p.x=z.x;p.y=z.y+60;const e=g.spawn(z,'slime',z.x,z.y);e.mode='chase';e.acd=99;
   g.al.push({type:'sk',x:z.x,y:z.y+14,life:20,max:20,cd:0,dmg:3,f:1,ph:0,T:0});const a=g.al[0];const hp=e.hp;run(60*3);o.aliado={vida:+a.life.toFixed(1),slime:Math.round(hp-e.hp)}}
  return o});
 confere(r.parede.dentro===0,`monstro não entra na parede (${r.parede.dentro} quadros dentro)`);
 confere(r.parede.passou,`monstro contorna a parede até o mago (parou em ${r.parede.x},${r.parede.y})`);
 confere(r.grupo===3,`esqueletos vizinhos vêm juntos (${r.grupo} de 3)`);
 confere(r.morcego.fugiu&&r.morcego.dmax>30,`morcego foge depois do golpe (afastou ${r.morcego.dmax} px)`);
 confere(r.cogumelo<1.05,`cogumelo fica perto do ninho (zd máx ${r.cogumelo})`);
 confere(r.aliado.vida<17,`slime morde o esqueleto invocado no caminho (vida dele ${r.aliado.vida} de 20 s, com o tempo passando)`);
 confere(r.aliado.slime>0,`esqueleto invocado revida (${r.aliado.slime} de dano no slime)`);
 confere(!erros.length,'sem erros na página'+(erros.length?': '+erros[0]:''));
 await ctx.close();
}finally{await br.close();sv.fechar()}
process.exit(resultado()?1:0)})();
