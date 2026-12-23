// Dados do jogo: escolhe o pacote (o que veio com o jogo ou o mais novo baixado do banco) e monta em memória as tabelas que as
// regras usam. Itens, monstros, magias, missões e textos não ficam no código: mudam no banco (banco/LEIAME.md).
// Carrega antes dos outros arquivos de js/ e depois de dados/pacote.js.
const DADOS_FORMATO=1,DKEY='maguinho-dados',DRUIM='maguinho-dados-ruim',DTENTA='maguinho-dados-tenta';

// Traduz as linhas do banco para as tabelas do jogo. Lança erro se faltar algo que as regras precisam.
function montaDados(P){const T={...P.tabelas},D={versao:P.versao,save:P.save},falta=t=>{throw new Error('dados v'+P.versao+': '+t)};
 const um=(L,f,k='id')=>Object.fromEntries(L.map(r=>[r[k],f(r)])),so=o=>{for(const k in o)if(o[k]===undefined||o[k]===false)delete o[k];else if(o[k]===true)o[k]=1;return o};
 const filhos=(L,k)=>{const m={};for(const r of L)(m[r[k]]||(m[r[k]]=[])).push(r);return id=>m[id]||[]};
 const R=um(T.regras,r=>r.valor);for(const k of ['nivel_maximo','xp_base','xp_expoente','missoes_ativas','preco_quarto','preco_casa','ritual_intervalo','tocha_minutos','magia_nivel_maximo','magia_dano_por_nivel'])if(!(R[k]>0))falta('regra '+k);D.R=R;
 // pacote de antes das classes: as constelações delas vêm com o jogo
 if(!(T.classes&&T.classes.length)){const Z=DADOS_PACOTE.tabelas,els=new Set(Z.classes.map(c=>c.elemento)),mais=(t,k)=>[...T[t],...Z[t].filter(r=>els.has(r[k])&&!T[t].some(q=>q.id===r.id))];T.elementos=mais('elementos','id');T.magias=mais('magias','elemento')}
 // itens
 const bolsa=T.itens.filter(i=>i.tipo!=='prato');
 D.ITEMS=um(bolsa,i=>so({n:i.nome,c:i.cor,v:i.valor_venda,nuc:i.tipo==='nucleo',food:i.tipo==='comida',pot:i.cura&&i.cura[0],amt:i.cura_quanto}));
 D.FOODS=um(T.itens.filter(i=>i.tipo==='comida'),i=>so({n:i.nome,c:i.cor,v:i.valor_venda,p:i.preco_compra||0,h:i.fome,s:i.sede,nobuy:!i.preco_compra}));
 const prato=T.itens.find(i=>i.tipo==='prato')||falta('prato da hospedaria');D.MEAL={n:prato.nome,p:prato.preco_compra,h:prato.fome,s:prato.sede};
 D.TORCH_PRICE=(T.itens.find(i=>i.id==='tocha')||falta('tocha')).preco_compra;
 // monstros
 const it=filhos(T.monstro_itens,'monstro'),bi=T.monstros.filter(m=>m.bestiario_ordem!==undefined).sort((a,b)=>a.bestiario_ordem-b.bestiario_ordem);
 D.TYPES=um(T.monstros,m=>so({hp:m.vida,spd:m.velocidade,dmg:m.dano,xp:m.xp,sc:m.escala,col:m.cor,kb:m.recuo,fly:m.voa,noct:m.noturno,fixed:m.fixo,boss:m.nome_chefe,des:m.desenho}));
 D.MON=um(T.monstros.filter(m=>m.plural),m=>[m.nome,m.plural]);
 D.DROP=um(T.monstros.filter(m=>it(m.id).length),m=>it(m.id).map(d=>({id:d.item,ch:d.chance,n:d.quantidade})));
 D.AIP=um(T.monstros.filter(m=>m.ia_chama!==undefined),m=>so({call:m.ia_chama,leash:m.ia_persegue,flank:m.ia_cerca,run:m.ia_foge,root:m.ia_parado,ally:m.ia_ataca_aliado}));
 D.STRIKE=um(T.monstros.filter(m=>m.golpe_preparo),m=>so({w:m.golpe_preparo,r:m.golpe_raio,cd:m.golpe_recarga,rec:m.golpe_recuperacao,rng:m.golpe_alcance,lunge:m.golpe_investida,lt:m.golpe_investida_tempo,self:m.golpe_em_volta}));
 D.BTYPES=bi.map(m=>m.id);D.BINFO=um(bi,m=>[m.bestiario_quando,m.bestiario_dica]);D.BLORE=um(bi,m=>m.bestiario_historia);D.BNEST=um(bi,m=>m.bestiario_ninho);
 D.ALT=um(T.aliados,a=>so({spd:a.velocidade,r:a.alcance,hp:a.vida,cd:a.recarga,base:a.desenho,sc:a.escala,fly:a.voa}));
 // mapa: áreas, ninhos, caminhos, lugares e casas
 const ni=filhos(T.area_ninhos,'area'),area=a=>so({id:a.id,n:a.nome,lv:a.nivel,x:a.x,y:a.y,rx:a.raio_x,ry:a.raio_y,type:a.monstro,nt:a.monstro_noite,max:a.maximo,dmax:a.maximo_dia,ag:a.percepcao,resp:a.renasce,lock:a.nivel_trava,night:a.so_noite,g:a.chao,g2:a.chao2,amb:a.ambiente||'',nests:ni(a.id).length?ni(a.id).map(q=>q.raio===undefined?[q.x,q.y,q.tipo]:[q.x,q.y,q.tipo,q.raio]):undefined});
 D.ZONES=T.areas.filter(a=>!a.so_noite).map(area);D.NZONES=T.areas.filter(a=>a.so_noite).map(area);
 const pt=filhos(T.caminho_pontos,'caminho'),rota=c=>pt(c.id).map(q=>[q.x,q.y]);D.TRILHAS=T.caminhos.filter(c=>c.tipo==='trilha').map(rota);D.RONDA=rota(T.caminhos.find(c=>c.tipo==='ronda')||falta('ronda'));if(D.RONDA.length!==4)falta('a ronda precisa de 4 pontos');
 D.VAREAS=um(T.lugares.filter(l=>l.x!==undefined),l=>so({x:l.x,y:l.y,r:l.raio,r0:l.raio_minimo}));D.AREAN=um(T.lugares,l=>l.onde);D.VHOMES=um(T.casas,c=>[c.x,c.y]);
 D.GATEN=um(T.portoes,q=>q.nome);D.POSTS=T.postos.map(q=>[q.portao,q.x,q.y,q.olha]);
 // magias e progressão
 // pacote baixado antes de o ataque básico por elemento existir: usa o que veio com o jogo
 D.EL=um(T.elementos,e=>{const b=e.basico_nome?e:DADOS_PACOTE.tabelas.elementos.find(q=>q.id===e.id)||falta('ataque básico de '+e.id);
  return{n:e.nome,c:e.cor,ang:e.angulo,b:{n:b.basico_nome,d:b.basico_descricao,dm:b.basico_dano,rt:b.basico_ritmo,spd:b.basico_velocidade,c1:b.basico_cor1,c2:b.basico_cor2,t:[b.circulo2,b.circulo3,b.circulo4,b.circulo5||(DADOS_PACOTE.tabelas.elementos.find(q=>q.id===e.id)||{}).circulo5].filter(Boolean)}}});
 D.SKL=T.magias.map(m=>so({id:m.id,el:m.elemento,n:m.nome,sh:m.curto,ic:m.icone,root:m.raiz,ci:m.circulo,req:m.exige&&[m.exige,m.exige_nivel],lv:m.nivel_heroi,aim:m.mira&&{direcao:'dir',ponto:'pt'}[m.mira],dmg:m.dano===undefined?undefined:[m.dano,m.dano_por_nivel],
  cost:()=>m.custo,cd:m.recarga===undefined?undefined:L=>m.recarga-L*m.recarga_por_nivel,d:m.descricao,up:m.melhora,pas:[m.passiva,m.passiva_texto],tiers:[m.bronze,m.prata,m.ouro],
  ram:(r=>r&&r.ramo_a&&{a:[r.ramo_a,r.ramo_a_texto],b:[r.ramo_b,r.ramo_b_texto]}||undefined)(m.ramo_a&&m.ramo_b?m:DADOS_PACOTE.tabelas.magias.find(q=>q.id===m.id))}));
 D.ATTR=T.atributos.map(a=>({k:a.id,n:a.nome,d:a.descricao}));
 D.RANKS=T.ranques.map(r=>r.id);D.RANKGP=T.ranques.map(r=>r.pontos);D.RANKC=T.ranques.map(r=>r.cor);
 D.DIFS=um(T.dificuldades,d=>({n:d.nome,d:d.descricao,hp:d.vida,dmg:d.dano,inv:d.invulneravel,mp:d.mana,xp:d.xp,die:d.perde_xp,gold:d.perde_ouro,spd:d.velocidade,tel:d.preparo,c:d.cor}));
 // equipamento
 D.STAFFS=um(T.cajados,c=>so({n:c.nome,p:c.preco,r:c.ranque,hide:c.escondido,wood:c.cor_madeira,gem:c.cor_gema,dmg:c.dano,mp:c.mana,cdr:c.recarga,rg:c.volta_mana,nec:c.invocacao,d:c.descricao}));
 D.ARTS=um(T.reliquias,a=>so({n:a.nome,el:a.elemento,p:a.preco,r:a.ranque,hide:a.escondido,c:a.cor,boss:a.chefe,d:a.descricao}));
 D.OUTFITS=um(T.roupas,o=>so({n:o.nome,c:o.cor,hide:o.escondida,pal:o.paleta,bonus:o.bonus,lock:o.como_ganhar,shot:so({c1:o.tiro_cor1,c2:o.tiro_cor2,spd:o.tiro_velocidade,slow:o.tiro_lento})}));
 // missões, receitas e pedidos
 D.QUESTS=T.missoes.map(q=>({id:q.id,r:q.ranque,t:q.derrotar?'kill':'item',m:q.derrotar||q.entregar,n:q.quantidade,g:q.ouro,xp:q.xp,gp:q.pontos,ti:q.titulo,d:q.descricao}));
 const ing=filhos(T.receita_itens,'receita');D.RECIPES=T.receitas.map(r=>({id:r.item,st:{alquimia:'alq',cozinha:'coz'}[r.lugar],in:um(ing(r.item),q=>q.quantidade,'item'),d:r.descricao}));
 D.NQ=T.pedidos.map(q=>so({id:q.id,who:q.morador,t:{derrotar:'kill',entregar:'item',achar:'find',visitar:'visit'}[q.tipo],m:q.monstro||q.item,at:q.x===undefined?undefined:[q.x,q.y],n:q.quantidade,g:q.ouro,xp:q.xp,it:q.premio&&[q.premio,q.premio_quantidade],rep:q.repete,st:q.historia,need:q.depois_de,ti:q.titulo,ask:q.pede,wait:q.espera,done:q.agradece}));
 // gente e textos
 const ro=filhos(T.morador_rotina,'morador');
 D.NPCS=T.moradores.map(v=>so({id:v.id,nm:v.nome,sh:v.curto,n:v.aparencia,col:v.cor,home:v.casa,guard:v.guarda,sch:ro(v.id).map(q=>[q.hora,q.lugar]),ri:v.ronda_inicio,spd:v.velocidade,tk:v.falas}));
 D.WHO=um(T.personagens,q=>[q.nome,q.cor]);const fa=filhos(T.falas,'grupo');D.GTALK=fa('guarda').map(f=>f.texto);D.HTALK=fa('heroi').map(f=>f.texto);
 D.LORE=T.diario.map(l=>({id:l.id,c:l.categoria,t:l.titulo,o:l.origem,x:l.texto}));D.PAGES=T.diario.filter(l=>l.x!==undefined).map(l=>({id:l.id,x:l.x,y:l.y}));
 D.ACH=T.conquistas.map(a=>({id:a.id,n:a.nome,d:a.descricao,med:a.medida,meta:a.meta,r:so({g:a.ouro,sk:a.pontos_magia,at:a.pontos_atributo,it:a.item&&[a.item,a.item_quantidade]})}));
 D.CAP1=T.capitulo.map(c=>[c.id,c.titulo,c.texto]);
 // caminhos: um pacote antigo republicado não traz estas tabelas; aí vale o que veio com o jogo
 const C=t=>T[t]&&T[t].length?T[t]:DADOS_PACOTE.tabelas[t],cg=filhos(C('cargos'),'organizacao'),tb=filhos(C('trabalhos'),'organizacao');
 D.FAMAS=C('famas').map(f=>({id:f.id,n:f.nome,p:f.pontos,d:f.desconto||0}));
 D.ORGS=C('organizacoes').map(o=>so({id:o.id,n:o.nome,sh:o.curto,c:o.cor,sec:o.secreta,lema:o.lema,d:o.descricao,quem:o.contato,onde:o.onde,rival:o.rival,
  cg:cg(o.id).map(c=>({id:c.id,n:c.nome,r:c.respeito,v:c.valor,d:c.vantagem})),
  tb:tb(o.id).map(q=>({id:q.id,ti:q.titulo,d:q.descricao,t:q.derrotar?'kill':'item',m:q.derrotar||q.entregar,n:q.quantidade,cg:q.cargo_minimo||0,fm:q.fama_minima||0,prova:q.promove?1:0,g:q.ouro,xp:q.xp,r:q.respeito,f:q.fama||0}))}));
 for(const o of ['aven','magos','necro','vamp','lobo','cons'])if(!D.ORGS.some(q=>q.id===o))falta('organização '+o);
 D.CLS=um(C('classes'),c=>({n:c.nome,arma:c.arma,el:c.elemento,c:c.cor,rec:c.recurso,recT:c.recurso_texto,vida:c.vida,def:c.defesa,spd:c.velocidade||0,d:c.descricao,bt:c.basico_texto,tiers:[c.bronze,c.prata,c.ouro]}));if(!D.CLS.mago)falta('classe mago');for(const k in D.CLS)if(!D.EL[D.CLS[k].el])falta('elemento da classe '+k);
 // caderno do caso e cartas; falas: 'quem|texto'
 const passo=l=>{const i=l.indexOf('|');return[l.slice(0,i),l.slice(i+1)]},premio=o=>so({g:o.ouro,xp:o.xp,sk:o.pontos_magia,it:o.item&&[o.item,o.item_quantidade],r:o.respeito,f:o.fama,sus:o.suspeita}),co=filhos(C('carta_opcoes'),'carta');
 D.CONC=C('conclusoes').map(c=>({id:c.id,t:c.titulo,a:c.pista_a,b:c.pista_b,ok:c.certa?1:0,d:c.texto,ir:c.rotulo,npc:c.npc,at:c.x===undefined?undefined:[c.x,c.y],fala:c.fala.map(passo),r:premio(c)}));
 D.CARTAS=C('cartas').map(c=>({id:c.id,t:c.titulo,de:c.remetente,c:c.cor,x:c.texto,cls:c.classe,sec:c.secreta?1:0,cg:c.cargo_minimo||0,fm:c.fama_minima||0,sus:c.suspeita_minima||0,heroi:c.heroi?1:0,rep:c.repete?1:0,
  op:co(c.id).map(o=>({n:o.ordem,t:o.rotulo,x:o.resposta,ex:o.examina?1:0,enc:o.encontro,fala:(o.encontro_fala||[]).map(passo),m:o.monstro,q:o.quantidade||0,r:premio(o)}))}));
 // o que o código cita pelo nome
 for(const [t,L] of [['ITEMS',['tocha','aroeira','flor','tomo']],['TYPES',['ogre','lich','pylon','skel','ghost','voz','vampira','lobisomem','golem']],['STAFFS',['aprendiz','mares']],['OUTFITS',['basica']],['DIFS',['normal']],['BINFO',['ogre','lich']]])for(const k of L)if(!D[t][k])falta(t+'.'+k);
 if(!D.SKL.some(s=>s.id==='base')||!D.ZONES.length||!D.GTALK.length||!D.HTALK.length||!D.QUESTS.length)falta('tabela vazia');
 return D}

const dadosLer=()=>{try{const g=JSON.parse(localStorage.getItem(DKEY));return g&&g.formato===DADOS_FORMATO&&g.versao>DADOS_PACOTE.versao&&g.versao!==+localStorage.getItem(DRUIM)?g:null}catch(e){return null}};
// pacote com defeito: volta para o que veio com o jogo e não baixa essa versão de novo
function dadosRecusa(v){try{localStorage.setItem(DRUIM,v);localStorage.removeItem(DKEY);localStorage.removeItem(DTENTA)}catch(e){}}
let dadosPronto=false; // vira true quando o jogo termina de abrir (game.js)
const D=(()=>{const g=dadosLer();if(g)try{
  // se o jogo não terminou de abrir nas últimas três vezes com este pacote, ele é o suspeito
  const n=+localStorage.getItem(DTENTA)||0;if(n>=3)throw new Error('o jogo não abriu com os dados v'+g.versao);const d=montaDados(g);localStorage.setItem(DTENTA,n+1);return d}
 catch(e){relata(e);dadosRecusa(g.versao)}
 return montaDados(DADOS_PACOTE)})();
// erro antes de o jogo abrir, com dados baixados: tenta de novo. Na terceira vez seguida, a leitura acima recusa o pacote.
addEventListener('error',e=>{if(dadosPronto||!e.error||D.versao===DADOS_PACOTE.versao)return;location.reload()});
function dadosAbriu(){dadosPronto=true;try{localStorage.removeItem(DTENTA)}catch(e){}}

// Desenho, efeito de magia, roupa ou medida de conquista que esta versão do jogo ainda não tem. O pacote espera o jogo atualizar.
function dadosFaltam(N){const f=[];for(const k in N.TYPES)if(!SP[N.TYPES[k].des])f.push('desenho '+N.TYPES[k].des);for(const s of N.SKL)if(!CAST[s.id])f.push('magia '+s.id);
 for(const k in N.CLS)if(!CLSD[k])f.push('classe '+k);for(const a of N.ACH)if(!MEDE[a.med])f.push('medida '+a.med);for(const c of N.CONC)if(c.npc&&!WHO[c.npc]&&!N.NPCS.some(v=>v.id===c.npc))f.push('pessoa '+c.npc);for(const k in N.OUTFITS)if(!OUTFITS[k])f.push('roupa '+k);for(const v of N.NPCS)if(!NPCS.some(w=>w.n===v.n))f.push('aparência '+v.n);return f}

// procura um pacote mais novo; ele vale na próxima vez que o jogo abrir
async function buscaDados(url){try{const r=await fetch(url,{signal:AbortSignal.timeout(15000)});if(!r.ok)return 0;const P=await r.json(),g=dadosLer();
  if(P.formato!==DADOS_FORMATO||!(P.versao>Math.max(D.versao,g?g.versao:0))||P.versao===+localStorage.getItem(DRUIM))return 0;
  let N;try{N=montaDados(P)}catch(e){relata(e);localStorage.setItem(DRUIM,P.versao);return 0}
  const f=dadosFaltam(N);if(f.length){console.warn('Dados v'+P.versao+' pedem um jogo mais novo:',f.join(', '));return 0}
  localStorage.setItem(DKEY,JSON.stringify(P));localStorage.removeItem(DTENTA);return P.versao}catch(e){return 0}}
