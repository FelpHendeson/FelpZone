// Interface (E6): números nas barras de vida e mana, aviso de vida baixa e comparação de cajados na loja.
const {servir,abrir,jogar,confere,resultado,chromium}=require('./lib.cjs');
(async()=>{const sv=await servir(),br=await chromium.launch();
try{const {pg,erros,ctx}=await abrir(br,sv.url);
 await jogar(pg,{lvl:10,story:3,gold:900,gp:70,staff:'carvalho',own:['aprendiz','carvalho'],clk:600},'normal');await pg.waitForTimeout(400);
 const r=await pg.evaluate(async()=>{const g=__g,o={};const w=()=>new Promise(r=>setTimeout(r,200));
  g.p.hp=g.st.maxHp;await w();o.hp=document.getElementById('hpT').textContent;o.mp=document.getElementById('mpT').textContent;o.alto=document.getElementById('hpB').classList.contains('low');
  g.p.hp=g.st.maxHp*.2;await w();o.baixo=document.getElementById('hpB').classList.contains('low');g.p.hp=g.st.maxHp;
  g.enterRoom('loja');g.openShop();await w();o.cmp=[...document.querySelectorAll('#sPane .cmp')].map(e=>e.textContent);return o});
 confere(/^\d+ \/ \d+$/.test(r.hp)&&/^\d+ \/ \d+$/.test(r.mp),`barras mostram vida e mana em números (${r.hp} · ${r.mp})`);
 confere(!r.alto&&r.baixo,'barra de vida pulsa só com vida abaixo de 30%');
 confere(r.cmp.length>=3&&r.cmp.some(t=>t.includes('+5% de dano')),`loja compara cada cajado com o equipado (${r.cmp[2]||'nada'})`);
 confere(!erros.length,'sem erros na página'+(erros.length?': '+erros[0]:''));
 await ctx.close();
}finally{await br.close();sv.fechar()}
process.exit(resultado()?1:0)})();
