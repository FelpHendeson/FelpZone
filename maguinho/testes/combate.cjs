// Combate legível (E2): golpes anunciados, contato fraco, reação ao dano e opções de conforto.
const {servir,abrir,jogar,confere,resultado,chromium}=require('./lib.cjs');
const SAVE={lvl:8,sk:{base:2,pulo:2},eq:['pulo',null,null,null],story:2,clk:600};
(async()=>{const sv=await servir(),br=await chromium.launch();
try{
 const {pg,erros,ctx}=await abrir(br,sv.url);await jogar(pg,SAVE,'normal');await pg.waitForTimeout(300);
 const r=await pg.evaluate(()=>{const g=__g,p=g.p,o={};g.pause(true);const run=n=>{for(let i=0;i<n;i++)g.update(1/60)};
  const z=g.Z.find(z=>z.type==='wolf')||g.Z[0];
  // 1. lobo anuncia o bote: há preparação (ph 'w') antes de qualquer dano de golpe
  g.en.length=0;p.x=z.x;p.y=z.y;p.hp=g.st.maxHp;p.inv=0;const w=g.spawn(z,'wolf',z.x+50,z.y);w.mode='chase';w.acd=0;
  const log={};g.setHitLog(log);let viuW=false,danoAntes=false;
  for(let i=0;i<120;i++){g.update(1/60);if(w.atk&&w.atk.ph==='w')viuW=true;if(log.golpe&&!viuW)danoAntes=true;g.joy.x=0;g.joy.y=0}
  o.anuncia=viuW&&!danoAntes;
  // 2. mago que sai da marca não leva o golpe
  g.en.length=0;p.inv=0;p.hp=g.st.maxHp;const w2=g.spawn(z,'wolf',z.x+50,z.y);w2.mode='chase';w2.acd=0;const log2={};g.setHitLog(log2);
  for(let i=0;i<120;i++){if(w2.atk&&w2.atk.ph==='w'){g.joy.x=0;g.joy.y=1}g.update(1/60)}g.joy.y=0;
  o.foge=!log2.golpe;
  // 3. contato machuca pouco e no máximo uma vez a cada 1,2 s por monstro
  g.en.length=0;p.inv=0;p.hp=g.st.maxHp;const s=g.spawn(z,'slime',p.x+2,p.y);s.mode='chase';s.acd=99;const log3={};g.setHitLog(log3);
  let toques=0,hp=p.hp;for(let i=0;i<120;i++){s.x=p.x+2;s.y=p.y;g.update(1/60);if(p.hp<hp-.01)toques++;hp=p.hp}
  o.toques=toques;o.contato=Math.round(log3.contato||0);o.dmg=Math.round(s.dmg);
  // 4. dano com origem empurra o mago e deixa o clarão vermelho
  g.en.length=0;p.inv=0;const x0=p.x;g.hit(10,'golpe',p.x-20,p.y);o.recuo=p.x-x0;o.clarao=p.hurtT>0;
  // 5. Ogro fica tonto ao bater a investida e leva mais dano; Ladislau marca o teleporte e fica exposto
  {g.en.length=0;const z=g.Z.find(z=>z.type==='ogre');const e=g.spawn(z,'ogre',z.x,z.y);e.mode='chase';p.x=z.x;p.y=z.y+60;p.inv=99;
   e.chg={vx:1,vy:0,tel:0,t:1};e.x=z.x+z.rx*1.45;run(20);o.tonto=e.stun>0;
   g.en.length=0;const L=g.Z.find(z=>z.type==='lich');const l=g.spawn(L,'lich',L.x,L.y);l.mode='chase';l.tp=0;p.x=L.x;p.y=L.y+60;let marca=false,exposto=false;
   for(let i=0;i<120;i++){g.update(1/60);if(l.tpW>0)marca=true;if(l.exp>0)exposto=true}o.marca=marca;o.exposto=exposto}
  return o});
 confere(r.tonto,'Ogro fica tonto quando a investida bate no limite do covil');
 confere(r.marca&&r.exposto,'Ladislau marca o chão antes de se teletransportar e chega exposto');
 confere(r.anuncia,'o lobo mostra a preparação do bote antes de acertar');
 confere(r.foge,'quem sai da marca durante a preparação não leva o golpe');
 confere(r.toques<=2,`contato machuca no máximo 1 vez a cada 1,2 s (${r.toques} toques em 2 s)`);
 confere(r.contato<r.dmg*2*.6,`contato tira pouco (${r.contato} em 2 s; golpe do slime tira ${r.dmg})`);
 confere(r.recuo>3,`golpe empurra o mago para trás (${r.recuo.toFixed(1)} px)`);
 confere(r.clarao,'mago fica vermelho ao levar dano');
 // 5. opções de conforto ficam salvas
 await pg.evaluate(()=>{document.querySelector('[data-act="otre"]')||0});
 await pg.keyboard.press('Tab');await pg.waitForTimeout(200);
 await pg.evaluate(()=>{const b=[...document.querySelectorAll('[data-tab]')].find(b=>b.dataset.tab==='game');b&&b.click()});await pg.waitForTimeout(200);
 const tem=await pg.evaluate(()=>['ovol','otre','ofx'].every(k=>document.querySelector(`[data-act="${k}"]`)));
 confere(tem,'Menu > Jogo tem volume dos efeitos, tremor e efeitos reduzidos');
 if(tem){await pg.click('[data-act="otre"]');await pg.click('[data-act="ofx"]');await pg.click('[data-act="ovol"]');
  const op=await pg.evaluate(()=>JSON.parse(localStorage.getItem('maguinho-opc')));
  confere(op&&op.tre===0&&op.fx===0&&op.vol===0,`opções salvas no aparelho (${JSON.stringify(op)})`)}
 const nv=await pg.evaluate(()=>{const o={...S,sk:{...S.sk}};const r=[1,4,10].map(L=>{S.sk.nova=L;rings.length=0;fx.sc.length=0;CAST.nova(L);const m=fx.sc.find(q=>q.kind==='frost'),a=rings[0];return[reach('nova').r,a.max,m.r,a.ov,m.ov,a.y===m.y]});S=o;return r});
 confere(nv.every(r=>r[0]===r[1]&&r[1]===r[2]&&r[3]===1&&r[4]===1&&r[5]),'Nova de gelo: prévia, anel e geada do tamanho da área de dano ('+nv.map(r=>r[2]).join(', ')+')');
 confere(!erros.length,'sem erros na página'+(erros.length?': '+erros[0]:''));
 await ctx.close();
}finally{await br.close();sv.fechar()}
process.exit(resultado()?1:0)})();
