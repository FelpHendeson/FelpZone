// Falhas durante a partida: um erro isolado não para o jogo, um erro que se repete mostra o aviso, e "salvo" só aparece se salvou.
const {servir,abrir,jogar,confere,resultado,chromium}=require('./lib.cjs');
(async()=>{const sv=await servir(),br=await chromium.launch();
try{const {pg,erros}=await abrir(br,sv.url);await jogar(pg,{lvl:5,story:3,gold:10},'normal');await pg.waitForTimeout(200);
 const anda=async()=>{const a=await pg.evaluate(()=>time);await pg.waitForTimeout(400);return await pg.evaluate(()=>time)>a};
 await pg.evaluate(()=>{const f=hud;let n=0;hud=()=>{if(n++<3)throw new Error('teste: erro passageiro');hud=f;f()}});
 confere(await anda()&&await pg.isHidden('#falha'),'erro passageiro: a partida continua');
 const txt=await pg.evaluate(()=>{const f=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new Error('cheio')};openMenu('game');document.querySelector('[data-act=save]').click();const t=document.querySelector('[data-act=save]').textContent;Storage.prototype.setItem=f;document.querySelector('[data-act=save]').click();const u=document.querySelector('[data-act=save]').textContent;closeMenu();return[t,u]});
 confere(txt[0]==='Não deu para salvar'&&txt[1]==='Jogo salvo','aparelho sem espaço: o botão diz que não salvou ('+txt.join(' / ')+')');
 await pg.evaluate(()=>{S.gold=77;parts.push(null)});await pg.waitForSelector('#falha',{state:'visible',timeout:5000});
 confere(/foi salvo/.test(await pg.textContent('#falhaS'))&&await pg.evaluate(()=>JSON.parse(localStorage.getItem('maguinho-slot-0')).gold)===77,'erro que se repete: salva e mostra o aviso');
 await pg.click('#falhaB');await pg.waitForFunction(()=>window.__g&&state==='title');await pg.click('[data-slot="0"]');await pg.waitForFunction(()=>state==='play');
 confere(await anda()&&await pg.evaluate(()=>S.gold)===77,'recarregar volta a jogar do mesmo ponto');
 confere(!erros.length,'sem outros erros na página'+(erros.length?': '+erros[0]:''));
}finally{await br.close();sv.fechar()}process.exit(resultado()?1:0)})();
