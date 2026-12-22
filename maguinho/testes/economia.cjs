// Robô de caça (E5): passa 3 minutos de jogo em cada habitat, no nível pensado para ele, e mede o ritmo do jogo:
// abates e experiência por minuto, quanto vale o que cai (núcleos + partes), quanto tempo fica sem mana para o Orbe,
// vida perdida e desmaios. Serve para comparar com preços (cajados, poções) e com a experiência pedida por nível.
// Uso: node testes/economia.cjs [dificuldade]
const {servir,abrir,jogar,confere,resultado,chromium}=require('./lib.cjs');
const DIF=process.argv[2]||'normal',MIN=3;
const CACA=[{tipo:'slime',lvl:2,sk:{base:2},eq:[null,null,null,null]},
 {tipo:'bat',lvl:5,sk:{base:3,chamas:1},eq:['chamas',null,null,null]},
 {tipo:'skel',lvl:8,sk:{base:4,pulo:1,chamas:2},eq:['chamas','pulo',null,null],staff:'carvalho'},
 {tipo:'mush',lvl:11,sk:{base:5,pulo:1,chamas:2,meteoro:2},eq:['chamas','meteoro','pulo',null],staff:'cristal'}];
async function caca(br,url,c){const {pg,erros,ctx}=await abrir(br,url);
 const L=c.lvl,save={lvl:L,attr:{pow:Math.round(L*.9),vit:Math.round(L*.7),wis:Math.round(L*.4),agi:0},attrPts:0,skillPts:0,sk:c.sk,eq:c.eq,story:3,staff:c.staff||'aprendiz',own:['aprendiz',c.staff||'aprendiz'],inv:{pv1:5,pm1:5},clk:600,dif:DIF};
 await jogar(pg,save,DIF);
 const r=await pg.evaluate(({tipo,MIN,eq,ESQ})=>{const g=__g,p=g.p,S=g.S;g.pause(true);const z=g.Z.find(z=>z.type===tipo);p.x=z.x;p.y=z.y+z.ry*.5;g.recompute();p.hp=g.st.maxHp;p.mp=g.st.maxMp;
  const need=l=>Math.round(12*l**1.6),xpTot=()=>{let t=S.xp;for(let l=1;l<S.lvl;l++)t+=need(l);return t};
  const VAL={nuc1:2,nuc2:6,nuc3:14,nuc4:150,gosma:3,asa:5,osso:8,chapeu:12,pele:9,ecto:11},val=()=>Object.entries(S.inv).reduce((a,[k,n])=>a+(VAL[k]||0)*n,0);
  const x0=xpTot(),v0=val(),k0=S.kills,lv0=S.lvl;let semMana=0,perda=0,hp0=p.hp,desm=0,pots=0,quadros=0,t=0;const cost=2+Math.max(1,S.sk.base||1)*.15;
  for(let i=0;i<60*60*MIN;i++){t+=1/60;quadros++;
   if(p.dead){if(!desm||p.dead<2.3)desm+=(p.dead>2.3?1:0);g.update(1/60);continue}
   const m=g.en.filter(e=>!e.dead&&e.type===tipo).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
   const pega=[...g.gems,...g.loot].filter(q=>Math.hypot(q.x-p.x,q.y-p.y)<110).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
   const perto=m&&Math.hypot(m.x-p.x,m.y-p.y)<55;
   if(pega&&!perto){const tx=pega.x-p.x,ty=pega.y-p.y,l=Math.hypot(tx,ty)||1;g.joy.x=tx/l;g.joy.y=ty/l;g.mouse.down=false}
   else if(m){const dx=p.x-m.x,dy=p.y-m.y,d=Math.hypot(dx,dy)||1;g.mouse.x=m.x-g.cam.x;g.mouse.y=m.y-m.h/2-g.cam.y;g.mouse.down=d<130;
    let tx=d>95?-dx:d<60?dx:-dy,ty=d>95?-dy:d<60?dy:dx;const k=Math.hypot((p.x-z.x)/z.rx,(p.y-z.y)/z.ry);if(k>.85){tx+=(z.x-p.x)/k*.02;ty+=(z.y-p.y)/k*.02}const l=Math.hypot(tx,ty)||1;g.joy.x=tx/l;g.joy.y=ty/l;
    const A=m.atk;if(ESQ&&A&&A.ph==='w'&&A.t>A.w-.25&&d<60&&!(g.cd.dodge>0)){g.joy.x=-dy/d;g.joy.y=dx/d;dispatchEvent(new KeyboardEvent('keydown',{key:'Shift'}))}
    if(d<140)for(const id of eq)if(id&&id!=='pulo'&&!(g.cd[id]>0))g.tryCast(id)}
   else{g.mouse.down=false;const tx=z.x-p.x,ty=z.y-p.y,l=Math.hypot(tx,ty)||1;g.joy.x=l>20?tx/l:0;g.joy.y=l>20?ty/l:0}
   if(p.mp<cost)semMana++;
   if(p.hp<g.st.maxHp*.4&&!(p.potCd>0)&&S.inv.pv1>0){g.usePot('v');pots++}
   g.update(1/60);if(p.hp<hp0)perda+=hp0-p.hp;hp0=p.hp;if(p.dead&&p.dead>2.39)desm++}
  const mn=t/60;return{abates:Math.round((S.kills-k0)/mn),xp:Math.round((xpTot()-x0)/mn),valor:Math.round((val()-v0)/mn),semMana:Math.round(semMana/quadros*100),perda:Math.round(perda/mn),vida:g.st.maxHp,desm,pots,need:need(lv0),subiu:S.lvl-lv0}},{tipo:c.tipo,MIN,eq:c.eq,ESQ:!process.env.SEM_ESQUIVA});
 await ctx.close();return{...r,erros}}
(async()=>{const sv=await servir(),br=await chromium.launch();const L=[];
try{console.log(`dificuldade ${DIF}, ${MIN} min por habitat\nhabitat  nível  abates/min  xp/min  min/nível  valor/min  sem mana  vida perdida/min  desmaios  poções`);
 for(const c of CACA){const r=await caca(br,sv.url,c);L.push({...c,...r});
  console.log(`${c.tipo.padEnd(8)} ${String(c.lvl).padStart(5)} ${String(r.abates).padStart(11)} ${String(r.xp).padStart(7)} ${(r.need/Math.max(1,r.xp)).toFixed(1).padStart(10)} ${String(r.valor).padStart(10)} ${String(r.semMana).padStart(8)}% ${String(r.perda).padStart(10)} / ${r.vida} ${String(r.desm).padStart(8)} ${String(r.pots).padStart(7)}`)}
 confere(L.every(l=>!l.erros.length),'sem erros na página');
}finally{await br.close();sv.fechar()}
process.exit(resultado()?1:0)})();
