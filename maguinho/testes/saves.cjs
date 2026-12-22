// Saves antigos e atuais: abrem sem erro, viram o formato novo e nada se perde ao salvar de novo.
const {servir,abrir,confere,resultado,chromium}=require('./lib.cjs');
const ATUAL={v:4,lvl:18,xp:120,kills:900,attr:{pow:14,vit:10,wis:8,agi:2},attrPts:0,skillPts:1,sk:{base:6,pulo:3,raio:6,esfera:3,trovao:3,esqueletos:3},eq:['raio','esfera','trovao','pulo'],
 outfit:'necro',outfits:['basica','fogo','gelo','raio','necro'],bosses:{ogre:2,lich:1},time:5000,gold:2350,inv:{pv1:4,nuc2:9,osso:3,tocha:1},gp:240,q:[{id:'q5',c:3}],qd:9,
 staff:'mares',art:'necro',own:['aprendiz','carvalho','mares','necro'],clk:3000,hun:70,sed:60,son:80,agua:2,house:1,pl:{3:900},nq:{},story:6,frag:1,hero:1,ritT:100,rit:0,toch:90,tOn:0,
 bk:{slime:40,skel:30},bs:{slime:1,skel:1,ogre:1,lich:1},dif:'dificil',lore:{},ach:{},zv:{},nec:1};
(async()=>{const sv=await servir(),br=await chromium.launch();
try{
 const {pg,erros}=await abrir(br,sv.url);
 const r=await pg.evaluate((A)=>{const g=__g,out={};
  // save atual: limpar duas vezes dá o mesmo resultado (nada some nem muda)
  const a=g.clean(A),b=g.clean(JSON.parse(JSON.stringify(a)));out.ida=JSON.stringify(a)===JSON.stringify(b);
  out.atual={lvl:a.lvl,gold:a.gold,staff:a.staff,art:a.art,outfit:a.outfit,nec:a.nec,sk:a.sk.esqueletos,dif:a.dif,q:a.q.length,story:a.story};
  // v3: árvore antiga (skills) devolve pontos
  const v3=g.clean({lvl:10,skills:['a1','a2','f7'],gold:300});out.v3={pts:v3.skillPts,lvl:v3.lvl,gold:v3.gold,story:v3.story};
  // v4 sem história: quem já matou o Ogro entra na etapa 3 com o fragmento
  const s4=g.clean({v:4,lvl:13,sk:{base:4},bosses:{ogre:1,lich:0}});out.v4={story:s4.story,frag:s4.frag,toch:s4.inv.tocha};
  // herói sem necromancia: não ganha o manto nem pontos que não tinha
  const h=g.clean({v:4,lvl:20,story:6,hero:1,bosses:{ogre:1,lich:1},outfit:'necro',outfits:['basica','necro'],sk:{base:3,esqueletos:2},nec:0});out.heroi={out:h.outfit,has:h.outfits.includes('necro'),sk:h.sk.esqueletos||0,pts:h.skillPts};
  // lixo não derruba o jogo
  out.lixo=[null,1,'x',{lvl:'abc',gold:-5,sk:'oi',eq:7}].map(x=>{try{const c=g.clean(x);return c===null||(c.lvl===1&&c.gold===0)}catch(e){return false}}).every(Boolean);
  return out},ATUAL);
 confere(r.ida,'save atual: salvar de novo não muda nada');
 confere(r.atual.lvl===18&&r.atual.gold===2350&&r.atual.staff==='mares'&&r.atual.art==='necro'&&r.atual.outfit==='necro'&&r.atual.nec===1&&r.atual.sk===3&&r.atual.dif==='dificil'&&r.atual.q===1&&r.atual.story===6,'save atual mantém nível, ouro, cajado, relíquia, manto, necromancia, dificuldade e missões');
 confere(r.v3.pts===4&&r.v3.lvl===10&&r.v3.gold===300&&r.v3.story===2,'save v3 devolve os pontos da árvore antiga ('+JSON.stringify(r.v3)+')');
 confere(r.v4.story===3&&r.v4.frag===1&&r.v4.toch===2,'save v4 sem história entra na etapa do Ogro e ganha 2 tochas');
 confere(r.heroi.out==='basica'&&!r.heroi.has&&r.heroi.sk===0&&r.heroi.pts===2,'herói sem grimório não fica com o Manto do Necromante e recebe os pontos de volta ('+JSON.stringify(r.heroi)+')');
 confere(r.lixo,'save corrompido não derruba o jogo');
 // abrir de verdade: save atual e o save da versão 2 (chave antiga)
 await pg.evaluate(A=>{localStorage.setItem('maguinho-slot-0',JSON.stringify(A));__g.startSlot(0);__g.skip();if(__g.state==='cut')__g.setState('play')},ATUAL);await pg.waitForTimeout(800);
 const j=await pg.evaluate(()=>({st:__g.state,lvl:__g.S.lvl,mx:__g.st.maxHp,staff:__g.S.staff}));confere(j.st==='play'&&j.lvl===18&&j.mx>200&&j.staff==='mares','save atual abre e joga');
 const {pg:p2,erros:e2}=await abrir(br,sv.url);
 await p2.evaluate(()=>{localStorage.clear();localStorage.setItem('maguinho-offline','1');localStorage.setItem('maguinho-save-v2',JSON.stringify({lvl:7,kills:50}))});await p2.reload();await p2.waitForFunction(()=>window.__g);
 const v2=await p2.evaluate(()=>{const s=JSON.parse(localStorage.getItem('maguinho-slot-0')||'null');return s&&{lvl:s.lvl,pts:s.skillPts,at:s.attrPts}});
 confere(v2&&v2.lvl===7&&v2.pts===7&&v2.at===12,'save da versão 2 vira o espaço 1');
 // save de uma versão mais nova do jogo: não abre, não vira espaço vazio e não perde nada
 const {pg:p3,erros:e3}=await abrir(br,sv.url);
 const fut=await p3.evaluate(()=>{const t=JSON.stringify({...newSave(),v:LESAVE+1,lvl:20,inv:{gosma:2,item_do_futuro:1},reputacao:{guilda:3}});localStorage.setItem(SKEY(0),t);titleView='slots';renderTitle();
  const lista=$('slots3').textContent;document.querySelector('[data-slot="0"]').click();const pede=!!document.querySelector('[data-atualiza]');startSlot(0,'normal');
  return {lista,pede,estado:state,igual:localStorage.getItem(SKEY(0))===t,apagar:lista.includes('Espaço 1 · vazio')}});
 confere(/Nível 20/.test(fut.lista)&&/versão mais nova/.test(fut.lista)&&!fut.apagar&&fut.pede&&fut.estado==='title'&&fut.igual,'save de versão mais nova pede para atualizar e fica intacto');
 // cópia do início da partida: salva o herói se o save ficar ilegível
 const cop=await p3.evaluate(A=>{localStorage.setItem(SKEY(1),JSON.stringify(A));startSlot(1);__g.skip();state='play';S.gold=9;save();toTitle();const usa=loadSlot(1).gold;localStorage.setItem(SKEY(1),'{"v":4,"lvl":');const volta=loadSlot(1);apagaSlot(1);return {usa,volta:volta&&volta.gold,fim:loadSlot(1),resto:localStorage.getItem(AKEY(1))}},ATUAL);
 confere(cop.usa===9&&cop.volta===2350,'save ilegível abre pela cópia do início da partida');
 confere(cop.fim===null&&cop.resto===null,'apagar o herói apaga também a cópia');
 e2.push(...e3);
 confere(!erros.length&&!e2.length,'sem erros na página'+([...erros,...e2].length?': '+[...erros,...e2].slice(0,3).join(' | '):''))
}finally{await br.close();sv.fechar()}
process.exit(resultado()?1:0)})();
