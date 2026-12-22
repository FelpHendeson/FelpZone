// Dados do jogo: todo código citado (item, monstro, missão, receita, morador, casa, sprite) tem de existir, os códigos não se
// repetem e só as funções da bolsa mudam ouro e itens. Assim, um item renomeado ou esquecido aparece aqui, e não na partida.
const fs=require('fs'),path=require('path');
const {servir,abrir,jogar,confere,resultado,chromium}=require('./lib.cjs');
const RAIZ=path.join(__dirname,'..');
(async()=>{
 // ouro e bolsa: S.gold e S.inv só são alterados nas funções do mundo.js (addItem, tiraItem, ganha, paga) e na leitura do save
 const fora=[];for(const f of fs.readdirSync(path.join(RAIZ,'js')))fs.readFileSync(path.join(RAIZ,'js',f),'utf8').split('\n').forEach((l,i)=>{
  if(/^function (addItem|tiraItem|ganha|paga)\(/.test(l))return;
  if(/\bS\.gold\s*([-+*/]?=(?!=)|--|\+\+)|\bS\.inv(\[[^\]]*\]|\.\w+)?\s*([-+*/]?=(?!=)|--|\+\+)|delete S\.inv/.test(l))fora.push(`js/${f}:${i+1}`)});
 confere(!fora.length,'ouro e bolsa só mudam pelas funções próprias'+(fora.length?': '+fora.join(', '):''));
 const sv=await servir(),br=await chromium.launch();
 try{const {pg,erros}=await abrir(br,sv.url);await jogar(pg,{lvl:10,story:3},'normal');
  const r=await pg.evaluate(()=>{const E={itens:[],monstros:[],missoes:[],habilidades:[],moradores:[],repetidos:[]};
   const item=(k,de)=>{if(!ITEMS[k])E.itens.push(`${de} cita o item ${k}`)},mon=(k,de)=>{if(!TYPES[k])E.monstros.push(`${de} cita o monstro ${k}`)};
   // itens
   for(const [k,o] of Object.entries(ITEMS))if(!o.n||!o.c||!(o.v>=0))E.itens.push(`${k} sem nome, cor ou valor`);
   for(const [k,d] of Object.entries(DROP)){mon(k,'DROP');for(const x of d){item(x.id,'DROP.'+k);if(!(x.ch>0&&x.n>0))E.itens.push(`DROP.${k} sem chance ou quantidade`)}}
   for(const x of RECIPES){item(x.id,'receita');for(const k in x.in)item(k,'receita '+x.id)}
   for(const k in FOODS)item(k,'FOODS');for(const q of PLANTS)item(q.k,'planta');
   for(const a of ACH)if(a.r.it)item(a.r.it[0],'conquista '+a.id);
   // monstros: cada espécie que nasce num habitat precisa da ficha completa
   for(const z of [...ZONES,...NZONES])for(const k of [z.type,z.nt].filter(Boolean)){mon(k,z.n);
    for(const [n,M] of Object.entries({DROP,MON,BINFO,SP}))if(!M[k])E.monstros.push(`${k} sem ${n}`);
    if(!BTYPES.includes(k))E.monstros.push(k+' fora do bestiário (BTYPES)');
    if(!TYPES[k].boss)for(const [n,M] of Object.entries({AIP,STRIKE}))if(!M[k])E.monstros.push(`${k} sem ${n}`)}
   for(const [n,M] of Object.entries({MON,AIP,STRIKE,BINFO}))for(const k in M)mon(k,n);for(const k of BTYPES)mon(k,'BTYPES');
   // missões da guilda e pedidos dos moradores
   for(const q of [...QUESTS,...NQ]){if(q.t==='kill')mon(q.m,q.id);if(q.t==='item')item(q.m,q.id);if(q.it)item(q.it[0],q.id);
    if(!(q.n>0))E.missoes.push(q.id+' sem quantidade');if(!q.ti)E.missoes.push(q.id+' sem título')}
   for(const q of QUESTS)if(!RANKS[q.r])E.missoes.push(`${q.id} com ranque ${q.r}`);
   for(const q of NQ){if(!NPCS.some(v=>v.id===q.who))E.missoes.push(`${q.id} é de ${q.who}, que não existe`);if(q.need&&!NQM[q.need])E.missoes.push(`${q.id} depende de ${q.need}, que não existe`)}
   // habilidades, roupas, cajados e artefatos
   for(const s of SKL){if(!CAST[s.id])E.habilidades.push(s.id+' sem magia (CAST)');if(!EL[s.el])E.habilidades.push(`${s.id} com elemento ${s.el}`);if(s.req&&!SKM[s.req[0]])E.habilidades.push(`${s.id} depende de ${s.req[0]}`);if(s.tiers.length!==3)E.habilidades.push(s.id+' sem as 3 melhorias')}
   for(const [k,o] of [...Object.entries(STAFFS),...Object.entries(ARTS)])if(!RANKS[o.r]||!(o.p>=0)||(o.boss&&!TYPES[o.boss]))E.habilidades.push(`${k} com ranque, preço ou chefe inválido`);
   // moradores
   for(const v of NPCS){if(!VHOMES[v.home])E.moradores.push(`${v.id} mora em ${v.home}`);if(!v.guard&&!(v.tk&&v.tk.length))E.moradores.push(v.id+' sem falas');for(const [,a] of v.sch)if(a!=='casa'&&a!=='ronda'&&!VAREAS[a])E.moradores.push(`${v.id} vai a ${a}`)}
   for(const v of vils)try{talkNpc(v);if(state!=='cut')E.moradores.push(v.nm+' não responde');__g.skip();state='play'}catch(e){E.moradores.push(`falar com ${v.nm} dá erro (${e.message})`)}
   E.habilidades.push(...dadosFaltam(D));
   // códigos repetidos: o save usa o código, então dois iguais se misturam (cajado e artefato dividem a mesma lista)
   for(const [n,L] of Object.entries({QUESTS:QUESTS.map(q=>q.id),NQ:NQ.map(q=>q.id),NPCS:NPCS.map(q=>q.id),SKL:SKL.map(q=>q.id),RECIPES:RECIPES.map(q=>q.id),ACH:ACH.map(q=>q.id),LORE:LORE.map(q=>q.id),habitats:[...ZONES,...NZONES].map(z=>z.id),equipamento:[...Object.keys(STAFFS),...Object.keys(ARTS)]}))
    L.forEach((k,i)=>{if(L.indexOf(k)!==i)E.repetidos.push(n+': '+k)});
   // bolsa e ouro: nada fica negativo e a compra sem dinheiro não acontece
   const B={};S.gold=10;S.inv={gosma:2};
   B.paga=[paga(11),S.gold,paga(10),S.gold,paga(NaN),paga(-5),S.gold];
   B.tira=[tiraItem('gosma',3),tem('gosma'),tiraItem('gosma',2),'gosma' in S.inv,tiraItem('gosma'),tiraItem('osso',0)];
   addItem('osso',2);ganha(7);B.da=[tem('osso'),S.gold];
   return {E,B,n:Object.keys(ITEMS).length}});
  for(const [k,t] of Object.entries({itens:'todo item citado existe',monstros:'toda espécie dos habitats tem a ficha completa',missoes:'missões e pedidos apontam para o que existe',habilidades:'habilidades e equipamentos completos',moradores:'moradores têm casa, falas e lugares que existem',repetidos:'nenhum código repetido'}))
   confere(!r.E[k].length,t+(r.E[k].length?': '+[...new Set(r.E[k])].join('; '):''));
  confere(JSON.stringify(r.B.paga)==='[false,10,true,0,false,false,0]','pagar só acontece com dinheiro ('+r.B.paga+')');
  confere(JSON.stringify(r.B.tira)==='[false,2,true,false,false,false]','tirar item só acontece se houver, e o que zera sai da bolsa');
  confere(JSON.stringify(r.B.da)==='[2,7]','ganhar item e ouro soma');
  // loja, hospedaria, guilda e poção pelo caminho de verdade (cliques)
  const c=await pg.evaluate(()=>{const o={},clica=(raiz,d)=>{const b=document.createElement('button');Object.assign(b.dataset,d);document.getElementById(raiz).append(b);b.click();b.remove()};state='play';
   S.gold=130;S.inv={};S.own=['aprendiz'];S.staff='aprendiz';S.house=0;openShop();clica('sh',{s:'buy',id:'carvalho',kind:'staff'});o.cajado=[S.gold,S.staff];clica('sh',{s:'buy',id:'cristal',kind:'staff'});o.semDinheiro=[S.gold,S.staff];closeShop();
   S.gold=FOODS.tapioca.p;openPlace('inn');clica('pl',{p:'buy',id:'tapioca'});o.comida=[S.gold,tem('tapioca')];S.gold=100;clica('pl',{p:'buyhouse'});o.casa=[S.gold,S.house];closePlace();
   S.inv={nuc1:3,nuc2:2,gosma:5,osso:1};S.gold=0;S.q=[{id:'q2',c:0}];S.gp=0;openGuild('counter');clica('gd',{g:'sell1',id:'osso'});o.vende1=[S.gold,'osso' in S.inv];clica('gd',{g:'sellnuc'});o.nucleos=[S.gold,Object.keys(S.inv).join()];clica('gd',{g:'turn',id:'q2'});o.entrega=[S.gold,Object.keys(S.inv).length,S.q.length];closeGuild();
   state='play';S.inv={pv1:1,aroeira:2,gosma:1};p.hp=10;p.potCd=0;usePot('v');o.pocao=['pv1' in S.inv,p.hp>=60];return o});
  confere(JSON.stringify(c.cajado)==='[10,"carvalho"]'&&JSON.stringify(c.semDinheiro)==='[10,"carvalho"]','loja cobra o cajado e recusa sem dinheiro');
  confere(c.comida[1]===1&&c.comida[0]===0&&c.casa.join()==='100,0','hospedaria cobra a comida; casa não sai sem dinheiro ('+c.comida+' | '+c.casa+')');
  confere(c.vende1.join()==='8,false'&&c.nucleos.join()==='26,gosma','guilda paga o item e os núcleos ('+c.vende1+' | '+c.nucleos+')');
  confere(c.entrega.join()==='66,0,0','entregar a missão tira os itens e paga ('+c.entrega+')');
  confere(!c.pocao[0]&&c.pocao[1],'poção sai da bolsa e cura');
  confere(!erros.length,'sem erros na página'+(erros.length?': '+erros[0]:''));
 }finally{await br.close();sv.fechar()}
 process.exit(resultado()?1:0)})();
