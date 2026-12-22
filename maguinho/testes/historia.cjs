// História do capítulo 1 do começo ao fim: as cenas avançam a etapa certa, todo texto cabe na caixa de fala (PC e celular),
// o herói que já existia continua de onde parou e os segredos dos Martins aparecem na ordem. FOTO=/tmp/x grava imagens.
const {servir,abrir,jogar,confere,resultado,chromium}=require('./lib.cjs');
(async()=>{const sv=await servir(),br=await chromium.launch();
try{
 const {pg,erros}=await abrir(br,sv.url);
 const foto=async(p,n)=>{if(process.env.FOTO)await p.screenshot({path:process.env.FOTO+'-'+n+'.png'})};
 // cena de chegada numa partida nova
 await pg.evaluate(()=>{startSlot(0,'normal')});await pg.waitForTimeout(300);
 const passa=()=>pg.evaluate(()=>{const t=[];let n=0;while(cut&&n++<80){const s=cut.steps[cut.i];if(Array.isArray(s)){t.push(s[1]);cut.typing=0;$('dlgT').textContent=s[1]}nextCut()}return {t,st:S.story,estado:state}});
 const a=await passa();confere(a.st===1&&/nasceu em Massayo/.test(a.t[0])&&a.t.some(x=>/Vila dos Martins/.test(x)),'chegada: nasceu em Massayo e vem para a Vila dos Martins');
 await pg.waitForTimeout(400);await foto(pg,'vila');
 await pg.evaluate(()=>{S.story=1;sceneGuild()});confere((await passa()).st===2,'a guilda registra o herói');
 await pg.evaluate(()=>talkMayor());const m=await passa();confere(m.st===3&&m.t.some(x=>/duzentos anos/.test(x)),'o prefeito conta do selo de duzentos anos');
 await pg.evaluate(()=>{S.frag=1;talkMayor()});confere((await passa()).st===4,'o fragmento derruba a barreira');
 const aur=()=>pg.evaluate(()=>{for(const q of NQ)if(q.who==='aurelio')S.nq[q.id]={s:2,c:0,d:0};state='play';talkNpc(vils.find(v=>v.id==='aurelio'))});
 await aur();const s1=await passa();confere(s1.t.some(x=>/Ainda não/.test(x))&&await pg.evaluate(()=>S.lore.r_aur===1),'Dom Aurélio esconde o que sabe antes da vitória');
 await aur();const s2=await passa();confere(!s2.t.some(x=>/Serra Clara/.test(x)),'e não conta a verdade antes da hora');
 await pg.evaluate(()=>{S.story=6;S.hero=1;state='play'});await aur();const s3=await passa();confere(s3.t.some(x=>/Serra Clara/.test(x))&&await pg.evaluate(()=>S.ach.aurv===1),'depois da vitória, conta a verdade uma vez');
 await aur();confere(!(await passa()).t.some(x=>/Serra Clara/.test(x)),'e não repete');
 confere(await pg.evaluate(()=>{save();return loadSlot(0).ach.aurv===1}),'o save guarda que ele já contou');
 if(process.env.FOTO){await pg.evaluate(()=>{state='play';enterRoom('torre');p.x=ROOMS.torre.r.x+91;p.y=ROOMS.torre.F+20});await pg.waitForTimeout(900);await foto(pg,'retrato');await pg.evaluate(()=>{if(cut)__g.skip();state='play';exitRoom();openMap&&openMap()}).catch(()=>{});await pg.waitForTimeout(500);await foto(pg,'mapa')}
 // herói que já existia
 const {pg:p2,erros:e2}=await abrir(br,sv.url);
 const v=await p2.evaluate(()=>{const s=newSave();Object.assign(s,{lvl:12,story:3,gold:321,lore:{b_atlas:1}});localStorage.setItem(SKEY(0),JSON.stringify(s));startSlot(0);const r=[S.story,S.gold,S.lvl,S.lore.b_atlas,state,S.ach.hist2];save();return r});
 confere(v.join()==='3,321,12,1,play,1','herói antigo continua de onde parou, sem repetir a chegada ('+v+')');
 // todo texto cabe na caixa, na tela do PC e na do celular deitado
 for(const [n,o] of [['PC',{viewport:{width:960,height:540}}],['celular',{viewport:{width:740,height:360},hasTouch:true,isMobile:true}]]){
  const {pg:p3,erros:e3}=await abrir(br,sv.url,{ctx:o});await jogar(p3,{lvl:5,story:6,hero:1},'normal');
  const r=await p3.evaluate(()=>{__g.pause(1);const L=[],ruim=[];let maior=0;const P=play;play=(s)=>{for(const q of s)if(Array.isArray(q))L.push(q[1])};
   for(const l of LORE)L.push(...l.x);for(const w of NPCS)L.push(...(w.tk||[]));for(const q of NQ)L.push(...q.ask,q.wait,q.done);L.push(...HTALK,...GTALK);
   for(const k in ROOMS)for(const w of ROOMS[k].npc)for(const t of [...(w.first||[]),...(w.tk||[]),...(w.htk||[])])L.push(Array.isArray(t)?(Array.isArray(t[0])?t.map(z=>z[1]).join('|'):t[1]):t);
   sceneArrival();sceneGuild();for(const s of [2,3,4,6]){S.story=s;S.frag=s===3?1:0;talkMayor()}sceneVictory();studyGrimoire();
   const vA=vils.find(w=>w.id==='aurelio');for(const q of NQ)if(q.who==='aurelio')S.nq[q.id]={s:2,c:0,d:0};S.lore={};talkNpc(vA);S.lore.r_aur=1;S.ach.aurv=0;S.hero=1;talkNpc(vA);play=P;
   $('dlgN').textContent='Teste';$('dlg').classList.add('on');for(const t of L){$('dlgT').textContent=t;const d=$('dlg').getBoundingClientRect(),q=$('dlg').offsetParent.getBoundingClientRect(),k=(d.height+13)/q.height;maior=Math.max(maior,k);if(d.top-13<q.top||d.bottom>q.bottom||k>.45)ruim.push(t.slice(0,60))}
   $('dlg').classList.remove('on');return {n:L.length,ruim:ruim.slice(0,5),maior:Math.round(maior*100),velho:L.filter(t=>/sessenta anos|Herói de Massayo/.test(t))}});
  confere(r.n>150&&!r.ruim.length,`${n}: os ${r.n} textos cabem na caixa de fala (a maior ocupa ${r.maior}% da altura)`+(r.ruim.length?': '+r.ruim.join(' | '):''));confere(!r.velho.length,n+': nenhuma fala da história antiga');erros.push(...e3)}
 confere(!erros.length&&!e2.length,'sem erros na página'+([...erros,...e2].length?': '+[...erros,...e2][0]:''));
}finally{await br.close();sv.fechar()}
process.exit(resultado()?1:0)})().catch(e=>{console.error(e);process.exit(1)});
