// Crônicas do Herói das Alagoas: caminhos depois de Ladislau. Fama, respeito, cargos, trabalhos e as quatro ordens secretas.
// Nomes, cargos, trabalhos, preços e cartas vêm dos dados (banco/LEIAME.md); aqui ficam as regras, as cenas e o desenho.
// Progresso no save: S.ord (descrito em mundo.js, ordNova).
const ORGS=D.ORGS,ORGM=Object.fromEntries(ORGS.map(o=>[o.id,o])),FAMAS=D.FAMAS,TRABM=Object.fromEntries(ORGS.flatMap(o=>o.tb.map(q=>[q.id,Object.assign(q,{o:o.id})])));
const MAXT=3,CACA_MAX=3,TRIBUTO=1500; // trabalhos ao mesmo tempo; emboscadas até a trégua; preço da segunda conversa
// ================= fama, respeito e cargo =================
const famaNv=()=>{let i=0;while(FAMAS[i+1]&&S.ord.fama>=FAMAS[i+1].p)i++;return i};
const precoDe=o=>Math.round(o.p*(1-FAMAS[famaNv()].d)); // quem é conhecido paga menos no Empório
function ganhaFama(n){if(!n)return;const a=famaNv();S.ord.fama+=n;const b=famaNv();if(b>a)banner('Sua fama cresceu: '+FAMAS[b].n,FAMAS[b].d?'O Empório faz '+Math.round(FAMAS[b].d*100)+'% de desconto':'')}
const resp=o=>S.ord.r[o]||0,cargoDe=o=>o==='aven'?(S.story>=2?Math.max(1,S.ord.c.aven||0):0):S.ord.c[o]||0,cargoNome=o=>{const c=ORGM[o].cg[cargoDe(o)-1];return c?c.n:''};
const relacao=o=>o==='aven'?(S.story>=2?3:0):S.ord.e[o]||0; // 0 desconhecida, 2 em paz, 3 jurado, 4 inimiga
const jurada=()=>{const o=ORGS.find(o=>o.sec&&S.ord.e[o.id]===3);return o&&o.id}; // só dá para jurar a uma ordem secreta
// vantagem do cargo atual (0 para quem não é membro)
function vant(o){if(!S.ord||relacao(o)!==3||(o==='aven'&&cargoDe(o)<2))return 0;const c=ORGM[o].cg[cargoDe(o)-1];return c?c.v:0}
function ganhaResp(o,n){const O=ORGM[o];S.ord.r[o]=Math.max(-100,Math.min(100,resp(o)+n));
 // a rival só se incomoda se já conhece o herói
 if(n>0&&O.rival&&(relacao(O.rival)===2||relacao(O.rival)===3)){const v=O.rival;S.ord.r[v]=Math.max(-100,resp(v)-Math.ceil(n/2));if(resp(v)<=-60)viraInimiga(v)}}
function viraInimiga(o){delete S.ord.f['pg_'+o];S.ord.e[o]=4;S.ord.c[o]=0;S.ord.w[o]=0;S.ord.r[o]=Math.min(resp(o),-50);S.ord.cz=S.clk+600;for(const k in S.ord.t)if(TRABM[k]&&TRABM[k].o===o&&S.ord.t[k].s===1)delete S.ord.t[k];banner(ORGM[o].n+': agora é inimiga','Cuidado nas estradas');recompute()}
function jura(o){S.ord.e[o]=3;S.ord.c[o]=Math.max(1,S.ord.c[o]||0);recompute();banner('Você jurou lealdade: '+ORGM[o].n,'Cargo: '+cargoNome(o));tone(200,900,.8,'sine',.05);achCheck()}
// os mortos (Coveiro em diante) e os lobos (Batedor em diante) reconhecem o cargo e não atacam primeiro no mapa da vila
const ordManso=e=>!cena&&!e.cacador&&((vant('necro')&&cargoDe('necro')>=2&&/^(skel|ghost|insepulto)$/.test(e.type))||(e.type==='wolf'&&vant('lobo')>0&&cargoDe('lobo')>=2));
function ordCura(e,d){if(p&&!p.dead&&S.ord.e.vamp===3&&isNight()){const v=vant('vamp');if(v)p.hp=Math.min(st.maxHp,p.hp+Math.min(d,Math.max(0,e.hp+d))*v)}}
// ================= trabalhos =================
const trab=id=>S.ord.t[id],trabAtivos=()=>Object.keys(S.ord.t).filter(k=>TRABM[k]&&S.ord.t[k].s===1);
const trabTem=q=>{const a=trab(q.id);return q.t==='kill'?Math.min(q.n,a?a.c:0):Math.min(q.n,tem(q.m))},trabPronto=q=>{const a=trab(q.id);return!!a&&a.s===1&&trabTem(q)>=q.n};
const trabAberto=q=>{const a=trab(q.id),c=cargoDe(q.o);if(a&&a.s===1)return true;if(q.prova)return relacao(q.o)===3&&c===q.cg&&resp(q.o)>=ORGM[q.o].cg[q.cg].r;return c>=q.cg&&famaNv()>=q.fm&&!(a&&a.s===2&&dayOf()<=a.d)};
function ordKill(type){if((type==='skel'||type==='ghost')&&S.ord.f.caca&&S.ord.f.caca<=CACADA&&isNight()){S.ord.f.caca++;const n=S.ord.f.caca-1;if(n===CACADA)banner('Caçada completa','Volte à fogueira de Firmino')}
 for(const k of trabAtivos()){const q=TRABM[k],a=trab(k);if(q.t==='kill'&&q.m===type&&a.c<q.n){a.c++;if(a.c===q.n)banner('Trabalho pronto: '+q.ti,'Volte a falar com '+ORGM[q.o].quem)}}}
function trabPega(q){if(trabAtivos().length>=MAXT){placeMsg='Você já tem '+MAXT+' trabalhos. Termine ou largue um antes.';return}S.ord.t[q.id]={s:1,c:0,d:0};const m=q.t==='kill'?q.m:monOfItem(q.m);if(!guide&&m&&zonesOf(m).length)guide=m;tone(600,900,.1,'triangle',.04)}
function trabEntrega(q){const a=trab(q.id);if(!trabPronto(q))return;if(q.t==='item')tiraItem(q.m,q.n);a.s=2;a.d=dayOf();ganha(q.g);ganhaFama(q.f);ganhaResp(q.o,q.r);tone(700,1600,.4,'triangle',.06);
 if(jurada()===q.o&&/^(necro|vamp)$/.test(q.o)&&!S.ord.f.sabe)S.ord.sus=Math.min(100,S.ord.sus+(isNight()?5:15));
 if(q.prova){S.ord.c[q.o]=q.cg+1;recompute();banner('Novo cargo: '+cargoNome(q.o),ORGM[q.o].cg[q.cg].d);placeMsg='Prova aceita. Você agora é '+cargoNome(q.o)+'.'}else placeMsg=q.ti+': entregue. +'+q.g+' moedas, +'+q.r+' de respeito.';gainXp(q.xp);hudInfo();achCheck()}
const ordHud=()=>trabAtivos().map(k=>{const q=TRABM[k],n=trabTem(q);return `<li class="${n>=q.n?'ok':''}">◆ ${esc(q.ti)} <b>${n}/${q.n}</b></li>`}).join('')+(S.ord.f.caca?`<li class="${S.ord.f.caca>CACADA?'ok':''}">◆ Caçada da matilha <b>${S.ord.f.caca-1}/${CACADA}</b></li>`:'');
const trabMeta=q=>q.t==='kill'?`Derrotar ${q.n} ${MON[q.m][q.n>1?1:0]}`:`Entregar ${q.n} × ${ITEMS[q.m].n}`;
function trabCard(q,longe){const O=ORGM[q.o],a=trab(q.id),on=a&&a.s===1,n=trabTem(q),ok=trabPronto(q),m=q.t==='kill'?q.m:monOfItem(q.m);
 return `<article class="sheet${on?' act':''}${ok?' ok':''}"><i style="--c:${O.c}">${q.prova?'★':'◆'}</i><h4>${esc(q.ti)}</h4>${longe?`<p class="who">${esc(O.n)}</p>`:''}<p>${esc(q.d)}</p><p class="obj">${esc(trabMeta(q))}${on?` · <b>${n}/${q.n}</b>`:''}</p>${m&&!ok?`<p class="wh2">Onde: ${esc(whereOf(m))}</p>`:''}<p class="rw">${coin(q.g)} · ${q.xp} de experiência · ${q.prova?'cargo de '+esc(O.cg[q.cg].n):'+'+q.r+' de respeito'}${q.f?` · +${q.f} de fama`:''}</p>${longe?(ok?`<p class="wh2">Pronto! Volte a falar com ${esc(O.quem)}.</p>`:qGuideBtn(m)):ok?`<button class="sm" data-o="entrega" data-id="${q.id}">Entregar</button>`:on?`<button class="ghost sm" data-o="larga" data-id="${q.id}">Largar</button>`:`<button class="sm" data-o="pega" data-id="${q.id}">${q.prova?'Fazer a prova':'Aceitar'}</button>`}</article>`}
const ordQuest=()=>{const L=trabAtivos();return L.length?`<h4 class="wh">Trabalhos das organizações</h4><div class="board">${L.map(k=>trabCard(TRABM[k],1)).join('')}</div>`:''};
// ================= tela de quem atende por uma organização =================
let orgSel='aven';
const barraResp=o=>{const v=resp(o);return `<div class="rbar" role="img" aria-label="Respeito ${v}"><i style="left:${v<0?50+v/2:50}%;width:${Math.abs(v)/2}%;--c:${v<0?'#c92a2a':ORGM[o].c}"></i></div>`};
function abreOrg(o){orgSel=o;openPlace('org')}
TORPL.org=()=>{const O=ORGM[orgSel],o=O.id,c=cargoDe(o),e=relacao(o),px=O.cg[c],j=jurada(),L=O.tb.filter(trabAberto);
 let h=`<div class="rk orgk" style="--c:${O.c}"><div><p>${esc(O.n)}</p><p>"${esc(O.lema)}"</p><p>${e===3?'Cargo: <b>'+esc(cargoNome(o))+'</b> · '+esc(O.cg[c-1].d):'Em paz, sem juramento'}</p>${barraResp(o)}<p>Respeito: ${resp(o)}${px&&e===3?` · ${esc(px.n)} pede ${px.r}`:''}</p></div><p class="gold">${coin(S.gold)}</p></div>`;
 if(O.sec&&e===2)h+=j?`<p class="ghint">Você já jurou a outra ordem. Quem jura a duas acaba sem nenhuma.</p>`:resp(o)>=O.cg[0].r?`<p><button data-o="jura">Jurar lealdade</button> <span class="ghint">Só dá para jurar a uma ordem secreta.${O.rival?' '+esc(ORGM[O.rival].sh)+' não vão gostar.':''}</span></p>`:`<p class="ghint">Para jurar lealdade, chegue a ${O.cg[0].r} de respeito.</p>`;
 h+=L.length?`<h4 class="wh">Trabalhos · ${trabAtivos().length} de ${MAXT}</h4><div class="board">${L.map(q=>trabCard(q)).join('')}</div>`:`<p class="ghint">Nada para hoje. Volte amanhã.</p>`;
 if(px&&e===3&&resp(o)<px.r)h+=`<p class="ghint">A prova de ${esc(px.n)} abre com ${px.r} de respeito.</p>`;
 const f=O.tb.filter(q=>!q.prova&&c>=q.cg&&famaNv()<q.fm).length;if(f)h+=`<p class="ghint">Mais fama abre outros trabalhos aqui.</p>`;
 if(O.sec&&e===3)h+=`<p><button class="ghost sm" data-o="sai">Desfazer o juramento</button></p>`;return h};
$('pl').addEventListener('click',ev=>{const t=ev.target.closest('[data-o]');if(!t||place!=='org')return;const q=TRABM[t.dataset.id],a=t.dataset.o;placeMsg='';
 if(a==='pega')trabPega(q);else if(a==='entrega')trabEntrega(q);else if(a==='larga')delete S.ord.t[q.id];
 else if(a==='jura'&&!jurada()&&relacao(orgSel)===2)jura(orgSel);
 else if(a==='sai'&&relacao(orgSel)===3){const o=orgSel;closePlace();cenaOrd([[ORGQ[o],'Juramento não é porta de venda, mago. Entra e sai quem quer, mas o sino toca.'],{esc:[['Ficar',()=>[[ORGQ[o],'Foi o que eu pensei.']]],['Sair assim mesmo',()=>{S.ord.e[o]=2;S.ord.c[o]=0;S.ord.r[o]=Math.min(resp(o),0);recompute();return[[ORGQ[o],'Então saia pela frente. Com o respeito de quem está de fora.']]}]]}]);return}
 hudInfo();renderPlace();save()});
// ================= aba Caminhos do menu =================
const ENC={necro:'vz',vamp:'le',lobo:'fi',cons:'an'},ORGQ={...ENC,aven:'ir',magos:'amaro'};
function renderPaths(){const f=famaNv(),F=FAMAS[f],nx=FAMAS[f+1];let h=`<div class="dcase"><h4>Fama: ${esc(F.n)}</h4><p>${nx?`${S.ord.fama} de ${nx.p} pontos para "${esc(nx.n)}"`:'Não há quem não conheça você.'}${F.d?` · ${Math.round(F.d*100)}% de desconto no Empório`:''}</p>${qBar(nx?S.ord.fama-F.p:1,nx?nx.p-F.p:1)}</div>`;
 if(S.ord.sus>0)h+=`<div class="dcase"><h4>Suspeita da guilda: ${S.ord.sus}%</h4><p>Trabalhos da ordem entregues de dia chamam atenção. À noite, bem menos. Cai um pouco a cada dia.</p>${qBar(S.ord.sus,100)}</div>`;
 h+=S.hero?(S.ord.ini?'':'<p class="ghint">A Capitã Iracema quer falar com você na guilda.</p>'):'<p class="ghint">Há quem observe a vila de longe. Resolva o mistério da torre primeiro.</p>';
 h+=`<div class="board orgs">${ORGS.map(o=>{const e=relacao(o.id),c=cargoDe(o.id),sabe=!o.sec||e||(S.ord.ini&&ordSabe(o.id));
  if(!sabe)return `<article class="sheet hi"><i>?</i><h4>???</h4><p>Uma das cartas sem remetente. Quando você souber mais, aparece aqui.</p></article>`;
  const est=e===4?'Inimiga':e===3?(c?cargoNome(o.id):'Membro'):e===2?'Em paz':'Ainda não se conhecem';
  return `<article class="sheet${e===3?' ok':''}"><i style="--c:${o.c}">${e===4?'✕':e===3?'✓':'◆'}</i><h4>${esc(o.n)}</h4><p class="who">${esc(est)}</p><p>${esc(o.d)}</p>${e?barraResp(o.id)+`<p class="obj">Respeito: ${resp(o.id)}</p>`:''}${e===3&&c?`<p class="rw">${esc(o.cg[c-1].d)}</p>`:''}<p class="wh2">${e===4?((S.ord.w[o.id]||0)>=CACA_MAX?'Propuseram uma trégua. '+esc(o.onde)+'.':'Manda gente atrás de você fora da vila. Emboscadas vencidas: '+(S.ord.w[o.id]||0)+' de '+CACA_MAX+'.'):esc(o.onde)+'.'}</p>${e===3?`<ol class="qsteps">${o.cg.map((g,i)=>`<li class="${i<c?'ok':i===c?'on':''}">${i<c?'✓':i===c?'➜':'·'} ${esc(g.n)}</li>`).join('')}</ol>`:''}</article>`}).join('')}</div>`;
 $('pPaths').innerHTML=h}
// o que já se sabe de cada ordem antes de conhecê-la
const ordSabe=o=>o==='necro'?!!S.lore.c_ordem:o==='vamp'?famaNv()>=2:true;
// ================= cartas e relatórios =================
function ordCartas(){if(!S.hero)return[];const o=S.ord,L=[['c_hospedes',1]];if(o.ini){L.push(['c_cons',1],['c_lobo',1],['c_magos',1]);if(famaNv()>=2)L.push(['c_vamp',1])}if(ORGS.some(q=>S.ord.e[q.id]===4&&(o.w[q.id]||0)>=CACA_MAX)||S.lore.c_tregua)L.push(['c_tregua',1]);return L.filter(([id])=>LOREM[id])}
// do terceiro cargo em diante há alguém abaixo de você, que manda contas a cada dois dias
const REL=['"Tudo em ordem por aqui. Segue a sua parte do que entrou esta semana."','"Dois novatos brigaram e um aprendeu. Segue a sua parte. Marquei com o contato no lugar de sempre."','"Perguntaram por você numa cidade grande. Respondi que você não existe. Segue a sua parte."'];
const relatos=()=>ORGS.filter(o=>relacao(o.id)===3&&cargoDe(o.id)>=3&&dayOf()>=(S.ord.f['rel_'+o.id]||0)+2);
const relatosHtml=()=>{const L=relatos();return L.length?`<h4 class="wh">Relatórios</h4><div class="inv">${L.map(o=>`<div class="it"><i style="--c:${o.c}"></i><div><b>${esc(o.n)}</b><small>de alguém que responde a você</small></div><button class="sm" data-rel="${o.id}">Ler</button></div>`).join('')}</div>`:''};
$('pl').addEventListener('click',ev=>{const t=ev.target.closest('[data-rel]');if(!t)return;const o=ORGM[t.dataset.rel];if(!relatos().includes(o))return;const g=120*cargoDe(o.id);S.ord.f['rel_'+o.id]=dayOf();ganha(g);closePlace();WHO.lv=['Relatório: '+o.n,o.c];play([['lv',REL[dayOf()%REL.length]],['n','Junto da carta vêm '+g+' moedas.']],()=>hudInfo())});
// ================= conversas na guilda =================
// devolve true quando a fala é dos caminhos; senão a conversa segue como sempre
function ordFala(v){if(v.id==='ir'&&S.hero){if(!S.ord.ini){play([['ir','Fecha a porta. A Hospedaria Maré Mansa está cheia, e o Seu Damião não sabe o nome de ninguém.'],['ir','Um pedreiro armou tenda perto da sua torre. Tem fogueira acesa toda noite perto da Mata dos Lobos. E uma carruagem sem brasão anda rondando o portão norte.'],['ir','Todos eles perguntam a mesma coisa: quem derrubou Ladislau, e como.'],['eu','(Três cartas sem remetente. Cova, vinho e cachorro molhado.)'],['ir','Não são gente ruim, necessariamente. São gente antiga. Com esse tipo se conversa com calma: uma palavra errada, e não tem ranque que segure.'],['ir','E você cresceu. Quem trabalha comigo de verdade ganha mais que ranque: ganha cargo. Fale comigo quando quiser serviço. O Amaro também tem uma proposta.']],()=>{S.ord.ini=1;S.ord.sd=dayOf();hudInfo();banner('Novos caminhos','Veja quem está atrás de você em Menu > Caminhos');save()});return true}
  if(S.ord.sus>=60){suspeita();return true}
  if(!S.lore.r_ira)return false;return conversa(v,'aven','Pedir serviço à capitã')}
 if(v.id==='amaro'&&S.hero&&S.ord.ini){if(!relacao('magos')){play([['amaro','A Guilda de Magos escreveu. Querem me ouvir, e querem você matriculado.'],['amaro','Eu sei, papelada. Mas eles têm exames, títulos, gente que lê o que você escreve. Eu quase esqueci como era bom.'],{esc:[['Aceitar a matrícula',()=>{S.ord.e.magos=3;S.ord.c.magos=1;recompute();return[['amaro','Aprendiz, então! Não ria, todo mundo começa aí. Eu recomecei semana passada.']]}],['Agora não',()=>[['amaro','Sem pressa. O formulário tem duzentos anos, aguenta mais um pouco.']]]]}],()=>{if(relacao('magos')===3)banner('Guilda de Magos: Aprendiz','Peça trabalho ao Amaro, na guilda');hudInfo();achCheck()});return true}return conversa(v,'magos','Pedir trabalho da Guilda de Magos')}
 return false}
function conversa(v,o,t){let abre=0;play([[v.id,o==='aven'?'Diga, mago. Serviço ou conversa?':'Veio pelo trabalho ou pela companhia?'],{esc:[[t,()=>{abre=1}],['Só conversar',()=>{const L=v.htk&&S.hero?v.htk:v.tk;v.li=((v.li??-1)+1)%L.length;return[Array.isArray(L[v.li])?L[v.li]:[v.id,L[v.li]]]}]]}],()=>{if(abre)abreOrg(o)});return true}
// vida dupla: a capitã junta as pontas
function suspeita(){const j=jurada()||'necro',risco=S.ord.sus>=85;play([['ir','Senta. Isso não é bronca, ainda.'],['ir','Você some, volta com ouro que não é meu e com cheiro que não é da estrada. Com quem você anda, mago?'],{esc:[
 ['Contar a verdade',()=>{S.ord.sus=0;ganhaResp('aven',-10);S.ord.f.sabe=1;return resp('aven')>=20?[['ir',ORGM[j].n+'. Hum. Eu conheci um deles, faz tempo. Pagou a conta e não matou ninguém.'],['ir','Não gosto. Mas você contou olhando para mim. Isso eu guardo, e o resto também.']]:[['ir','Preferia ter ouvido isso antes, e de graça. Vai ter que me mostrar de que lado você está.']]}],
 ['Mentir: "caçando sozinho"',()=>{if(risco){ganhaResp('aven',-40);S.ord.sus=40;return[['ir','O Zuza seguiu você ontem. Eu queria só ouvir da sua boca.'],['ir','Meu respeito você perdeu. O livro da guilda ainda tem o seu nome. Por enquanto.']]}S.ord.sus=30;return[['ir','Sozinho. Sei. Então cuide das suas costas, já que ninguém mais está cuidando.']]}]]}],()=>{hudInfo();save()})}
// ================= quem espera do lado de fora =================
Object.assign(VARS,{26:[2,(h,s,v)=>h>=250&&h<=320&&s>.2?[150,s*.6,v*.55]:null],27:[2,(h,s,v)=>h>=250&&h<=320&&s>.2?[350,Math.min(1,s*1.1),v*.72]:null],28:[4,(h,s,v)=>RED(h,s)?[24,s*.4,v*.45]:null],29:[3,(h,s,v)=>h>=190&&h<=250&&s>.2?[34,s*.7,Math.min(1,v*1.15)]:null]});
const GENTE={necro:{n:26,gear:'cajado',gem:'#69db7c'},vamp:{n:27},lobo:{n:28},cons:{n:29,gear:'livro'}};for(const o in GENTE){Object.assign(GENTE[o],{id:ENC[o],dir:'d',sh:WHO[ENC[o]][0].split(',')[0],col:ORGM[o].c});vImgOf(GENTE[o].n)}
const VIS={vamp:{x:672,y:236},lobo:{x:300,y:860},cons:{x:1360,y:40}};
const visAqui=o=>{const e=relacao(o);if(!S.hero||!S.ord.ini||(e===4&&(S.ord.w[o]||0)<CACA_MAX))return false;return o==='cons'?!isNight():isNight()&&(o!=='vamp'||e>0||famaNv()>=2)};
const CARRO=rmk(46,34,q=>{const P=(x,y,w,h,c)=>{q.fillStyle=c;q.fillRect(x,y,w,h)};P(6,3,30,20,'#120c16');P(8,1,26,3,'#120c16');P(7,4,28,17,'#2b1a2c');P(7,4,28,3,'#43273f');P(9,2,24,2,'#43273f');P(12,8,8,8,'#120c16');P(13,9,6,6,'#ffcf7a');P(13,9,6,2,'#fff0c2');P(23,7,10,14,'#120c16');P(24,8,8,12,'#3a2238');P(30,14,1,2,'#c9a227');P(7,20,28,1,'#c9a227');P(36,15,9,3,'#5c3b1e');P(2,8,4,6,'#120c16');P(3,9,2,4,'#ffd43b');
 for(const x of [10,30]){for(let a=0;a<24;a++){const t=a/24*6.283;P(x+Math.cos(t)*6|0,26+Math.sin(t)*6|0,2,2,'#120c16')}for(let a=0;a<6;a++){const t=a/6*6.283;P(x+Math.cos(t)*3|0,26+Math.sin(t)*3|0,1,1,'#7a5434')}P(x,26,2,2,'#c9a227')}}),
 TENDA=rmk(44,36,q=>{for(let i=0;i<30;i++){const w=4+i*1.3|0;q.fillStyle='#241a12';q.fillRect(22-w/2-1|0,4+i,w+2,1);q.fillStyle=i%9<2?'#a9855a':'#cfae7c';q.fillRect(22-w/2|0,4+i,w,1);q.fillStyle='#8f6d45';q.fillRect(22+w/4|0,4+i,w/4|0,1)}for(let i=0;i<18;i++){const w=1+i*.7|0;q.fillStyle='#1c130c';q.fillRect(22-w/2|0,16+i,w,1)}q.fillStyle='#5c3b1e';q.fillRect(21,0,2,5);q.fillStyle='#ffd8a8';q.fillRect(23,0,6,3)}),
 LENHA=rmk(20,9,q=>{q.fillStyle='#17120d';q.fillRect(1,3,18,5);q.fillStyle='#6b4a2b';q.fillRect(2,4,12,2);q.fillRect(6,6,12,1);q.fillStyle='#8d6440';q.fillRect(2,4,12,1);q.fillStyle='#868e96';for(const x of [0,5,11,17])q.fillRect(x,7,3,2)});
function fogo(x,y){for(let i=0;i<9;i++){const k=(time*1.7+i/9)%1,a=x-4+((i*5)%9)+Math.sin(time*7+i)*1.5;cx.globalAlpha=1-k;cx.fillStyle=k<.3?'#fff3bf':k<.6?'#ffd43b':'#ff6b1a';const s=k<.5?3:2;cx.fillRect(a|0,y-k*15|0,s,s)}cx.globalAlpha=1}
function visitaDesenha(list){if(!p||state==='title')return;for(const o in VIS){const q=VIS[o];if(!vis(q.x,q.y,50)||!visAqui(o))continue;
 if(o==='vamp')list.push({img:CARRO,x:q.x,y:q.y,k:'bicho'});else{if(o==='cons')list.push({img:TENDA,x:q.x-26,y:q.y-4,k:'bicho'});else list.push({img:LENHA,x:q.x-20,y:q.y+4,k:'bicho'});const v=GENTE[o];v.x=q.x;v.y=q.y;list.push({vil:vImgOf(v.n),x:q.x,y:q.y,v})}}}
function visitaMarca(){if(!p)return;for(const o in VIS){const q=VIS[o];if(!vis(q.x,q.y,50)||!visAqui(o))continue;if(o==='lobo')fogo(q.x-20,q.y);if(relacao(o)<2||relacao(o)===4||ORGM[o].tb.some(trabPronto)){const y=q.y-34+Math.sin(time*4)*2,m=ORGM[o].tb.some(trabPronto)?'✓':'!';cx.font='700 11px "Pixelify Sans",sans-serif';cx.textAlign='center';cx.fillStyle='#000';cx.fillText(m,q.x+1,y+1);cx.fillStyle='#ffd43b';cx.fillText(m,q.x,y);cx.font='600 8px "Pixelify Sans",sans-serif'}}}
function visitaLuz(){if(!p||nightK()<.1)return;for(const o in VIS)if(vis(VIS[o].x,VIS[o].y,80)&&visAqui(o))light(VIS[o].x-(o==='lobo'?20:0),VIS[o].y-10,o==='lobo'?70+Math.sin(time*9)*3:44,.9)}
function visitaSpot(){for(const o in VIS){const q=VIS[o];if(dist(p.x,p.y,q.x,q.y)<28&&visAqui(o))return o==='vamp'?{n:'Carruagem',a:relacao(o)>=2&&relacao(o)<4?'Visitar Dona Leocádia':'Entrar na carruagem',f:()=>cenaVai('casarao')}:{n:GENTE[o].sh,a:'Falar com '+GENTE[o].sh,f:()=>visita(o)}}return null}
{const Q=ROOMS.torre,r=Q.r;rnpc(Q,{...GENTE.necro,nm:WHO.vz[0],x:r.x+90,y:Q.F+110,a:'Falar com Perpétua',cond:()=>S.ord.e.necro===2||S.ord.e.necro===3,f:()=>abreOrg('necro')})}
// ================= encontros =================
// Antes de cada encontro o jogo guarda uma cópia do herói. Uma palavra errada na hora errada vira luta contra alguém muito
// mais forte (duelo); perder é fim de jogo, e a partida volta para essa cópia.
let ordCopia=null,ordDepois=null,dueloAt=null;
function cenaOrd(L,fim){ordDepois=null;play(L,()=>{const f=ordDepois;ordDepois=null;hudInfo();if(f)f();else if(fim)fim()})}
function encontro(o,L,fim){ordCopia={s:JSON.stringify(S),x:cenaFora?cenaFora[0]:p.x,y:cenaFora?cenaFora[1]:p.y,torre:o==='necro'};cenaOrd(L,fim)}
const deslize=(o,...L)=>{ordDepois=()=>duelo(o);return[...L,{fn:()=>{shake=6;tone(90,40,.8,'sawtooth',.06)}}]};
// segunda conversa (depois da trégua): o que antes só pegava mal agora também é deslize
const ruim=(o,seg,...L)=>seg?deslize(o,...L,[ENC[o],'Eu avisei que a segunda conversa seria mais difícil.']):L;
function visita(o){const e=relacao(o);if(e===4){S.ord.f['pg_'+o]?ENCONTRO[o](1):tregua(o);return}if(e===2||e===3){abreOrg(o);return}ENCONTRO[o](0)}
function tregua(o){const w=ENC[o];cenaOrd([[w,'Você ainda anda. Isso já responde a metade das minhas perguntas.'],[w,'A outra metade custa '+TRIBUTO+' moedas. Depois, a gente conversa como se fosse a primeira vez. Só que eu vou ouvir com mais atenção.'],{esc:[['Pagar '+TRIBUTO+' moedas',()=>{if(!paga(TRIBUTO))return[[w,'Isso não é '+TRIBUTO+'. Volte quando for.']];S.ord.f['pg_'+o]=1;ordDepois=()=>{hudInfo();ENCONTRO[o](1)};return[[w,'Contado. Recomecemos.']]}],['Ir embora',()=>[[w,'A oferta fica de pé. Eu também.']]]]}])}
// fecha um encontro que terminou em paz
function emPazCom(o,pts,seg){delete S.ord.f['pg_'+o];S.ord.e[o]=2;S.ord.w[o]=0;S.ord.r[o]=0;const r=Math.max(0,(pts>=4?25:pts>=2?12:4)-(seg?6:0));ganhaResp(o,r);S.ord.f['enc_'+o]=1;tone(400,900,.5,'triangle',.05);banner(ORGM[o].n+': em paz',pts>=4?'Gostaram de você. Respeito +'+r:'Ainda estão medindo você. Respeito +'+r);hudInfo();save()}
const CACADA=6;
const temTratoComMortos=()=>!!(S.nec||S.ord.e.necro===2||S.ord.e.necro===3||S.staff==='mares'||S.art==='necro'||S.outfit==='necro');
// Marca do Fundador: quanto o herói se parece com o que a Ordem espera do herdeiro. Três ou mais: é o escolhido.
const marca=()=>(S.nec?2:0)+(SKM.esqueletos&&circOf('n')>=2?1:0)+(S.staff==='mares'||S.staff==='tome'||S.art==='necro'?1:0)+(S.lvl>=25?1:0);
const ENCONTRO={
 // jantar na Casa de Penedo: modos, discrição e um segredo que não se diz em voz alta
 vamp(seg){let n=0;const Q=cena,viu=k=>Q&&Q.viu&&Q.viu[k],mais=(v,...L)=>{n+=v;return L};
  encontro('vamp',[['le','Enfim, o herói. Sente-se. Mandei abrir um vinho que quase ninguém vivo provou.'],{esc:[
    ['Brindar e só molhar os lábios',()=>mais(2,['le','Prudente e educado. Já jantei com duques que não eram nenhum dos dois.'])],
    ['Beber de uma vez',()=>mais(1,['n','É doce, grosso, e deixa gosto de moeda na boca.'],['le','Que apetite. A juventude é uma coisa linda de se ver.'])],
    ['Perguntar o que tem no vinho',()=>ruim('vamp',seg,['le','Uvas, meu caro. Não se pergunta a receita antes de elogiar o prato.'])]]},
   ['le','Conheci Teotônio Martins. Por retrato, claro. Dizem que a família guarda um segredo feio sobre ele. O senhor saberia?'],{esc:[
    ['"O segredo é dos Martins, não meu."',()=>mais(2,['le','Ah. Então dá para lhe contar coisas. Isso vale mais que magia.'])],
    ['"Por que a senhora quer saber?"',()=>mais(1,['le','Curiosidade. Na minha idade, é o que sobra.'])],
    ['Contar o que Dom Aurélio disse',()=>ruim('vamp',seg,['le','Tão fácil. Amanhã, em outra mesa, o segredo servido será o meu.'])]]},
   ...(viu('espelho')||viu('retrato')?[['le','Notei que o senhor andou olhando a casa. Alguma coisa lhe chamou a atenção?']]:[['le','O senhor está calado. Alguma coisa nesta casa lhe chama a atenção?']]),{esc:[
    ...(viu('retrato')?[['"O retrato. A semelhança de família é notável."',()=>mais(3,['n','Ela demora um instante a mais do que devia para sorrir.'],['le','Notável. Que palavra bem escolhida. O senhor tem futuro.'])]]:[]),
    ['"Os móveis. São de muito bom gosto."',()=>mais(2,['le','São de família. Tudo aqui é de família.'])],
    ['"A senhora não tem reflexo. É vampira."',()=>deslize('vamp',['n','Os talheres param. As velas também: a chama fica imóvel, como pintada.'],['le','Que pena. O senhor ia tão bem.'],['le','Trezentos anos de boas maneiras, e basta uma frase para eu lembrar que também tenho fome.'])],
    ['Erguer o cajado, por garantia',()=>ruim('vamp',seg,['le','À mesa? Guarde isso. Vou fingir que foi a luz.'])]]},
   ['le','A Casa de Penedo gosta de ter amigos em lugares pequenos. Há trabalho, há ouro, e há noites compridas. Pense nisso.']],()=>emPazCom('vamp',n,seg))},
 // fogueira da matilha: caçar, dividir e não mentir
 lobo(seg){const c=S.ord.f.caca||0,w='fi';let n=0;const mais=(v,...L)=>{n+=v;return L};
  if(!c){cenaOrd([[w,'Chegou. Senta do lado do vento, para eu sentir quem é você.'],[w,'A gente não conversa com quem nunca caçou junto. Tem morto andando nas nossas trilhas, e carne que não apodrece não é caça, é desaforo.'],[w,'Derrube '+CACADA+' deles hoje de noite, no cemitério. Esqueleto ou fantasma. Depois volte, que tem comida.']],()=>{S.ord.f.caca=1;if(seg)S.ord.f.caca2=1;if(!guide)guide='skel';hudInfo();banner('A caçada da matilha','Derrote '+CACADA+' mortos no cemitério, de noite');save()});return}
  if(c<=CACADA){cenaOrd([[w,'Ainda faltam '+(CACADA+1-c)+'. A noite é comprida, mas não é infinita.']]);return}
  seg=S.ord.f.caca2?1:0;const trato=temTratoComMortos();
  encontro('lobo',[[w,'Caçou limpo. Eu ouvi daqui.'],['n','Há um javali na brasa e nove pessoas em volta dela. Todas olham para a faca que Firmino põe na sua mão.'],[w,'Quem caça, corta. Pode servir.'],{esc:[
    ['Servir primeiro a mais velha',()=>mais(2,['n','A velha recebe o pedaço e bate duas vezes no chão com a bengala. Em volta, os ombros descem.'],[w,'Alguém criou você direito.'])],
    ['Cortar em partes iguais',()=>mais(1,[w,'Justo. Um pouco frio, mas justo.'])],
    ['Ficar com o melhor pedaço',()=>ruim('lobo',seg,[w,'Hum. Lobo que come primeiro come sozinho. Vou achar que é costume da capital.'])]]},
   [w,'Agora o que importa. Você cheira a cova. Tem trato com necromante?'],{esc:trato?[
    ['"Tenho. Uso o que aprendi, e não escondo."',()=>mais(3,['n','Ninguém se mexe por um tempo comprido.'],[w,'Eu já sabia. Queria saber se você ia me contar.'])],
    ['"Isso é assunto meu."',()=>ruim('lobo',seg,[w,'É. Mas quando o assunto fede assim, vira de todo mundo.'])],
    ['"Nunca cheguei perto de um."',()=>deslize('lobo',['n','A fogueira estala. Nove cabeças se erguem ao mesmo tempo.'],[w,'Ladislau matou o avô do meu avô, e disse isso mesmo, com essa mesma cara.'],[w,'Mentira tem cheiro, mago. É o pior de todos.'])]]:[
    ['"Só para derrubar um."',()=>mais(3,[w,'Então é o cheiro dele que você traz. Esse eu aguento.'])],
    ['"Não, e não quero ter."',()=>mais(2,[w,'É verdade. Dá para sentir.'])],
    ['Fingir que tem, para impressionar',()=>deslize('lobo',['n','A fogueira estala. Nove cabeças se erguem ao mesmo tempo.'],[w,'Mentira tem cheiro, mago. E você mentiu justo sobre quem matou a minha gente.'])]]},
   [w,'A matilha não assina papel. Se quiser andar com a gente, a fogueira está sempre aqui. De noite.']],()=>{S.ord.f.caca=0;S.ord.f.caca2=0;emPazCom('lobo',n,seg)})},
 // tenda dos Construtores: vender ou não as medidas, e resistir à planta aberta na mesa
 cons(seg){const w='an';let n=0;const mais=(v,...L)=>{n+=v;return L};
  encontro('cons',[[w,'O proprietário! Entre, não pise na linha. Doze passos por fora, trinta por dentro. O senhor dorme bem lá?'],[w,'Eu compro medidas. Seiscentas moedas pela torre inteira. O que me diz?'],{esc:[
    ['Vender todas as medidas (600)',()=>{ganha(600);S.ord.f.planta=2;if(relacao('necro')===2||relacao('necro')===3)ganhaResp('necro',-15);return mais(2,[w,'Negócio fechado. O ouro está aqui, e a trena já saiu da bolsa.'])}],
    ['Vender só o salão e a biblioteca (300)',()=>{ganha(300);S.ord.f.planta=1;return mais(1,[w,'Metade. Então a outra metade é a que interessa. Obrigado por me dizer isso também.'])}],
    ['"A torre não está à venda."',()=>mais(1,[w,'Resposta de dono. Não gosto, mas é a certa.'])]]},
   ['n','Anselmo sai para buscar tinta. Na mesa, uma planta ficou aberta: a torre, desenhada antes de ela existir.'],{esc:[
    ['Esperar sem tocar em nada',()=>mais(2,[w,'Demorei de propósito. O senhor passou.'],[w,'Aquela planta é falsa, aliás. A verdadeira eu nunca deixo na mesa.'])],
    ['Espiar de longe',()=>ruim('cons',seg,['n','Num canto da planta há uma assinatura: "T. Martins".'],[w,'Gostou do traço? Curiosidade eu entendo. Só não chegue mais perto.'])],
    ['Guardar a planta na bolsa',()=>[[w,'Voltei. Curioso: a mesa está mais leve.'],{esc:[
      ['Devolver e pedir desculpa',()=>ruim('cons',seg,[w,'Hum. Quem devolve ainda tem conserto. Mas eu anoto tudo, e anotei isso.'])],
      ['"Que planta?"',()=>deslize('cons',[w,'Que pena. Eu ia lhe mostrar a verdadeira.'],['n','Ele bate três vezes no chão com o prumo. Do lado de fora, uma pilha de pedras se levanta.'])]]}]]]},
   [w,'Tenho obra para quem sabe ficar quieto e carregar peso. Apareça de dia. De noite eu durmo, como as pedras.']],()=>emPazCom('cons',n,seg))},
 // a vela na janela: escolhido ou assassino, conforme a Marca do Fundador
 necro(seg){const w='vz',m=marca(),outra=jurada();const escolhido=m>=3;
  encontro('necro',[['n','A chama não treme. Depois de um tempo, alguém sobe a escada sem fazer barulho nos degraus que rangem.'],[w,'Perpétua. Voz dos Mortos. Eles me pediram para vir ver o seu rosto.'],...(escolhido?[
    ['n','Lá embaixo, no salão, alguma coisa se ajoelha. Muitas coisas.'],[w,'Você leu o livro e não enlouqueceu. Venceu o Fundador e não ficou com o lugar dele. Os mortos têm um nome para isso.'],[w,'Escolhido. A Ordem está sem cabeça há duzentos anos. A cadeira é sua, se quiser aprender a sentar nela.'],{esc:[
     ['Aceitar a herança',()=>{delete S.ord.f.pg_necro;S.ord.e.necro=2;S.ord.w.necro=0;S.ord.r.necro=0;ganhaResp('necro',seg?20:30);if(outra)return[[w,'Mas você já jurou a outros. Desfaça isso primeiro. Os mortos esperam, é o que eles fazem.']];ordDepois=()=>{jura('necro');save()};return[[w,'Então comece de baixo, como Teotônio começou. Iniciado. Quem manda precisa saber cavar.']]}],
     ['Pedir tempo para pensar',()=>{ordDepois=()=>emPazCom('necro',4,seg);return[[w,'Tempo é o que mais temos. Fico no salão de entrada, se não se importa. Não ocupo espaço.']]}],
     ['Recusar',()=>{S.ord.f.racha=1;S.ord.cz=S.clk+600;ordDepois=()=>{emPazCom('necro',0,seg);banner('A Ordem se dividiu','Um ramo dela vai cobrar a recusa nas estradas')};return[[w,'Metade de nós vai respeitar isso. Eu sou dessa metade.'],[w,'A outra metade já está descendo a estrada.']]}],
     ['"Ladislau tinha razão em tudo."',()=>deslize('necro',['n','O frio sobe os degraus todos de uma vez.'],[w,'Trinta e um aprendizes. Eu falo com cada um deles, toda noite.'],[w,'Eles me pediram para ver o seu rosto. Agora me pedem outra coisa.'])]]}]:[
    [w,'Você matou o Fundador. Não vim por vingança: ele merecia. Vim saber por que você o matou.'],{esc:[
     ['Contar a verdade, com Tomé e tudo',()=>{ordDepois=()=>{viraInimiga('necro');S.ord.w.necro=1;S.ord.r.necro=-20;save()};return[[w,'Palavra bonita. Alguns de nós vão acreditar. Os que não acreditam já estão a caminho.'],[w,'Para eles você é o assassino. Aguente, e a gente conversa de novo. Quem sabe até lá você já leu o livro.']]}],
     ['"Ele já estava morto quando cheguei."',()=>deslize('necro',[w,'Eu sou a Voz dos Mortos, mago. Você acha mesmo que ele não me contou?'],['n','As sombras do observatório se descolam das paredes.'])],
     ['Erguer o cajado',()=>deslize('necro',[w,'Essa também é uma resposta.'])]]}])])}};
// a vela: só depois de ler a carta da Ordem, e só de noite
const velaPode=()=>!!S.lore.c_ordem&&(relacao('necro')===0||(relacao('necro')===4&&(S.ord.w.necro||0)>=CACA_MAX));
function acendeVela(){if(!isNight()){play([['eu','(De dia ninguém veria a chama. Volto à noite.)']]);return}const Q=cena;if(Q){Q.vela=1;luz(Q,p.x,p.y-20,40)}tone(500,700,.5,'sine',.04);visita('necro')}
// ================= duelo: quem desliza luta com alguém muito acima do seu nível =================
const DUELO={necro:'voz',vamp:'vampira',lobo:'lobisomem',cons:'golem'};
function duelo(o){viraInimiga(o);S.ord.f.caca=0;dueloAt={o,c:ordCopia};if(o==='vamp'&&cena&&cena.id==='casarao'){dueloPoe(cena.S.salao);return}
 cenaVai('clareira').then(ok=>{if(!ok&&dueloAt)dueloAt=null})}
function dueloPoe(q){const o=dueloAt.o,t=DUELO[o],e=spawn(q.z,t,q.cx,q.cy-30),f=Math.max(.35,1+.075*(S.lvl-20));e.hm=[q.cx,q.cy-30];e.max=e.hp=e.max*f;e.dmg*=Math.max(.6,1+.02*(S.lvl-20));e.duelo=o;e.cd=1.6;e.mode='chase';dueloAt.e=e;if(cena.anfitria){cena.props=cena.props.filter(a=>a!==cena.anfitria);cena.anfitria=null}p.inv=Math.max(p.inv,1.5);burst(e.x,ecy(e),ORGM[o].c,60,110,1);shake=8;banner(TYPES[t].boss,'Muito acima do seu nível. Fugir também é saída')}
function venceuDuelo(e){const o=e.duelo;ep=[];ebombs=[];for(const m of en)if(m.minion&&!m.dead){m.dead=1;burst(m.x,ecy(m),'#ced4da',10,40)}dueloAt=null;S.ord.f['v_'+o]=1;S.ord.w[o]=1;ganhaFama(40);addItem('nuc4',2);S.skillPts++;shake=9;
 if(cena)cena.fim=1.6;hudInfo();refreshDot();save()}
const VENCEU={necro:['vz','Os mortos estão discutindo se você ganhou ou se eu deixei. Vou embora antes que decidam.'],vamp:['le','Trezentos anos, e o senhor me rasga o vestido. Isto não termina aqui. Mas termina hoje.'],lobo:['fi','Chega. Você luta como quem não mente. Pena que mentiu antes.'],cons:['an','Era um bom guarda. Quatro toneladas. O senhor me deve uma pedreira.']};
function dueloFoge(){dueloAt=null;cenaSai();banner('Você escapou','Mas eles não vão esquecer');save()}
function dueloPerdeu(){const o=dueloAt.o;ep=[];ebombs=[];p.hp=0;p.dead=1e9;for(const k in keys)keys[k]=0;joy.x=joy.y=0;atkHeld=false;mouse.down=false;$('caiuS').textContent=({necro:'Os mortos aprenderam mais um nome.',vamp:'A mesa foi posta para um a menos.',lobo:'Ao amanhecer, só restou a fogueira.',cons:'A torre ganhou uma pedra nova no alicerce.'})[o];$('banner').classList.remove('on');bT=0;bq.length=0;state='end';endAt=performance.now();$('caiu').classList.add('on');tone(300,40,1.4,'sawtooth',.06)}
// volta ao herói de antes do encontro, no lugar em que ele estava
function dueloVolta(){const c=dueloAt&&dueloAt.c;$('caiu').classList.remove('on');dueloAt=null;const v=c&&clean(JSON.parse(c.s));if(v)S=v;p.dead=0;p.inv=1.5;st={};recompute();p.hp=st.maxHp;p.mp=st.maxMp;state='play';last=performance.now();cenaFora=c&&!c.torre?[c.x,c.y]:null;if(cena)cenaSai();$('lvl').textContent=S.lvl;$('kills').textContent=S.kills;hudInfo();survHud();refreshDot();banner('De volta ao momento antes do encontro','Desta vez, escolha as palavras com calma');save()}
$('caiuB').onclick=()=>dueloVolta();
// ---- como cada um luta ----
const leque=(e,n,ab,v,dmg,col,o)=>{const a0=Math.atan2(p.y-7-ecy(e),p.x-e.x);for(let i=0;i<n;i++){const a=a0+(i-(n-1)/2)*ab;ep.push({x:e.x,y:ecy(e),vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:3.4,dmg:dmg*lvF(e),col,r:3,...o})}};
const chama=(e,t,n)=>{const q=e.z.sala;for(let i=0;i<n;i++){const a=R()*6.28,m=spawn(e.z,t,q.cx+Math.cos(a)*90,q.cy+Math.sin(a)*50);m.minion=1;m.rev=1;m.mode='chase';burst(m.x,m.y-6,e.col,14,40)}};
const perto2=(e,k)=>{if(e.hp/e.max<k&&!e['f'+k]){e['f'+k]=1;return true}return false};
Object.assign(TORAI,{
 // Perpétua: orbes que seguem, covas no chão e os aprendizes que ainda a ouvem
 voz(e,dt,dx,dy,d,vx,vy,s){if(d<75){vx*=-.6;vy*=-.6}if(perto2(e,.66))chama(e,'insepulto',3);if(perto2(e,.33))chama(e,'insepulto',4);e.cd-=dt;if(e.cd<=0){e.cd=2.3;e.twR=22;e.twT=.6;e.twC='#69db7c';tell(e,.6,()=>{leque(e,3,.5,80,20,'#8ce99a',{home:1});tone(300,160,.2,'triangle',.04)})}
  e.cv=(e.cv??3)-dt;if(e.cv<=0){e.cv=5;for(let i=0;i<6;i++)ebombs.push({x:p.x+(i?R()*140-70:0),y:p.y+(i?R()*90-45:0),t:1.1+i*.12,max:1.1+i*.12,r:18,dmg:24})}return[vx,vy,s]},
 // Leocádia: some em névoa, aparece de lado e abre um leque; perto dela, a sua vida vira a dela
 vampira(e,dt,dx,dy,d,vx,vy,s){const q=e.z.sala;if(perto2(e,.5))chama(e,'bat',6);e.cv=(e.cv??3.2)-dt;if(e.cv<=0&&!(e.tw>0)){e.cv=e.hp/e.max<.5?3:4.2;burst(e.x,ecy(e),'#a61e4d',30,70,.6);for(let i=0;i<10;i++){const a=R()*6.28,x=p.x+Math.cos(a)*62,y=p.y+Math.sin(a)*44;if(!solidAt(x,y)&&naSala(q,x,y,-14)){e.x=x;e.y=y;break}}burst(e.x,ecy(e),'#e03131',30,70,.6);e.cd=.1;tone(700,200,.25,'sine',.04)}
  e.cd-=dt;if(e.cd<=0){e.cd=2.2;e.twR=20;e.twT=.5;e.twC='#ff6b6b';tell(e,.5,()=>{leque(e,e.hp/e.max<.5?7:5,.22,105,21,'#ff6b6b');tone(520,240,.18,'triangle',.04)})}if(d<30)e.hp=Math.min(e.max,e.hp+e.max*.006*dt);return[vx,vy,s]},
 // Firmino: investidas em sequência e um uivo que chama a matilha
 lobisomem(e,dt,dx,dy,d,vx,vy,s){if(perto2(e,.7)||perto2(e,.35)){banner('Firmino uivou','A matilha chegou');chama(e,'wolf',3);tone(300,700,.9,'sine',.05)}
  if(e.bote){const b=e.bote;b.t-=dt;if(b.pre>0){b.pre-=dt;if(b.pre<=0){const l=Math.hypot(dx,dy)||1;b.vx=dx/l;b.vy=dy/l;b.t=.34;tone(200,90,.2,'sawtooth',.04)}return[0,0,0]}if(b.t<=0){if(--b.n>0){b.pre=.34;e.twR=16;e.twT=.34;e.twC='#ffa94d';tell(e,.34,()=>{})}else{e.bote=null;e.stunL=1.3}return[0,0,0]}if(d<e.r+9)hit(e.dmg,'golpe',e.x,e.y);return[b.vx,b.vy,235]}
  if(e.stunL>0){e.stunL-=dt;return[vx,vy,s*.35]}e.cd-=dt;if(e.cd<=0&&d<230){e.cd=3;const n=e.hp/e.max<.5?3:2;e.bote={n,pre:.5,t:9,vx:0,vy:0};e.twR=18;e.twT=.5;e.twC='#ffa94d';tell(e,.5,()=>{})}return[vx,vy,s]},
 // guarda de pedra: lento, com pancadas que abrem anéis no chão
 golem(e,dt,dx,dy,d,vx,vy,s){e.cd-=dt;const f=e.hp/e.max<.5;if(e.cd<=0){e.cd=f?2.6:3.4;e.twR=48;e.twT=.8;e.twC='#ffd8a8';tell(e,.8,()=>{shake=7;tone(110,40,.5,'sawtooth',.06);const m=f?18:13,a0=R()*6.28;for(let i=0;i<m;i++){const a=a0+i/m*6.28;ep.push({x:e.x,y:ecy(e),vx:Math.cos(a)*68,vy:Math.sin(a)*68,life:4,dmg:20*lvF(e),col:'#ffd8a8',r:3})}if(d<56)hit(e.dmg,'golpe',e.x,e.y)})}
  e.cv=(e.cv??4)-dt;if(e.cv<=0){e.cv=f?3.6:5;const a=Math.atan2(p.y-e.y,p.x-e.x);for(let i=1;i<=7;i++)ebombs.push({x:e.x+Math.cos(a)*i*26,y:e.y+Math.sin(a)*i*26,t:.6+i*.12,max:.6+i*.12,r:17,dmg:28})}return[vx,vy,s]}});
// ================= cenários: casarão de Penedo e clareira =================
const fimDuelo=(Q,dt)=>{if(Q.fim>0&&state==='play'&&(Q.fim-=dt)<=0){Q.fim=0;Q.acabou=1;const o=Object.keys(DUELO).find(o=>o===Q.duelo);play([VENCEU[o]],()=>{cenaSai();banner('Você venceu, e fez um inimigo','+1 ponto de habilidade e 2 núcleos de chefe');save()})}};
const QUADRO=(w2,h2,c1,c2)=>rmk(w2,h2,q=>{q.fillStyle='#120a0e';q.fillRect(0,0,w2,h2);q.fillStyle='#c9a227';q.fillRect(1,1,w2-2,h2-2);q.fillStyle=c1;q.fillRect(3,3,w2-6,h2-6);q.fillStyle='#f0d2b6';q.fillRect(w2/2-2|0,6,5,6);q.fillStyle=c2;q.fillRect(w2/2-5|0,12,11,h2-15);q.fillRect(w2/2-3|0,4,7,3)});
CENAS.casarao={fora:1,n:'Casarão de Penedo',sub:'Algumas horas de estrada, com as cortinas fechadas',nivel:1,lv:22,w:32,h:28,dk:.5,amb:'#ff8787',
 trechos:['A carruagem não tem cocheiro. Você só repara nisso na chegada.','Todas as janelas do casarão estão acesas. Nenhuma tem gente.','No caminho, um lobo correu ao lado da carruagem por um tempo e depois desistiu.'],
 pinta:{chao:(x,y)=>{const t=((x>>4)+(y>>4))&1;return (x&15)===0||(y&15)===0?'#2a1418':hash2(x>>1,y>>1)<.04?'#5a2a30':t?'#6a3238':'#4a2228'},parede:(x,y,dy,up)=>up<=2?'#120a0e':up===3?'#c9a227':dy<3?'#120a0e':y%12===0?'#2c1016':x%14===0?'#5c1f2a':'#451822',topo:['#1a0d12','#5c1f2a']},
 salas:[['vest','Vestíbulo',11,20,10,6],['salao','Salão de jantar',4,5,24,12]],corredores:[[15,17,2,3]],portas:[],entradas:{ini:[16,24,'u']},
 mobilia(Q){const s=Q.S,q=s.salao,v=s.vest;escada(Q,v.cx,v.y1-12,0,'Voltar para a vila','Saída',()=>{if(dueloAt)dueloFoge();else cenaSai()});
  Q.viu={};for(const x of [-56,56])brasa(Q,v.cx+x,v.y0+22);for(const x of [-168,168])brasa(Q,q.cx+x,q.y0+26);
  const olha=(k,x,y,a,n,...L)=>Q.spots.push({x,y,a,n,mapa:'#ffc9c9',cond:()=>!dueloAt&&!relacao('vamp'),f:()=>play(L,()=>{Q.viu[k]=1})});
  cadd(Q,QUADRO(26,30,'#3a1c30','#7a1f3a'),q.cx-90,q.y0-2);cadd(Q,QUADRO(22,26,'#1c2a3a','#22405c'),q.cx-54,q.y0-4);olha('retrato',q.cx-90,q.y0+12,'Olhar o retrato','Retrato',['n','Uma dama de vestido vinho, sentada nesta mesma mesa. A placa diz: "Leocádia, 1597".'],['eu','(Mesmo nome. Mesmo queixo. Mesma pulseira.)']);
  cadd(Q,rmk(24,34,g=>{g.fillStyle='#120a0e';g.fillRect(0,0,24,34);g.fillStyle='#c9a227';g.fillRect(1,1,22,3);g.fillStyle='#2b2b35';g.fillRect(2,4,20,29);g.fillStyle='#3c3c48';for(let i=0;i<4;i++)g.fillRect(4+i*5,4,2,29);g.fillStyle='#1b1b22';for(let i=0;i<4;i++)g.fillRect(6+i*5,4,1,29)}),q.cx+90,q.y0);olha('espelho',q.cx+90,q.y0+12,'Olhar o espelho coberto','Espelho',['n','Um pano preto cobre o espelho inteiro. Não há luto na casa.'],['eu','(Alguém não quer que eu veja alguma coisa. Ou que eu não veja.)']);
  cadd(Q,rmk(112,26,g=>{g.fillStyle='#120a0e';g.fillRect(0,4,112,14);g.fillRect(4,18,5,8);g.fillRect(103,18,5,8);g.fillStyle='#f3e3d3';g.fillRect(1,5,110,10);g.fillStyle='#d9bfae';g.fillRect(1,13,110,3);for(let i=0;i<5;i++){const x=9+i*22;g.fillStyle='#c9a227';g.fillRect(x,7,9,4);g.fillStyle='#fff';g.fillRect(x+1,7,7,3);g.fillStyle='#a61e4d';g.fillRect(x+12,5,2,4)}candle(g,31,3);candle(g,55,2);candle(g,79,3)}),q.cx,q.cy-14,110,12);luz(Q,q.cx,q.cy-30,96);
  for(const x of [-110,-70,70,110])cadd(Q,PILAR,q.cx+x*1.3,q.cy+44,14,6);
  Q.anfitria=null;if(!dueloAt){Q.anfitria=cadd(Q,vImgOf(27),q.cx,q.cy-34,8,4);Q.spots.push({x:q.cx,y:q.cy+4,r:30,a:'Falar com Dona Leocádia',n:'Dona Leocádia',mapa:'#ff8787',cond:()=>!dueloAt&&!!Q.anfitria,f:()=>visita('vamp')})}Q.duelo='vamp'},
 tick:fimDuelo,
 quadro(g,w,h,P){for(let y=0;y<h;y+=2)P(0,y,w,2,['#150a14','#22101d','#331727','#471f2f'][Math.min(3,y/h*4|0)]);P(w-66,14,26,26,'#f3d9c9');P(w-62,12,18,30,'#f3d9c9');P(0,h-26,w,26,'#0d070b');const X=w/2|0;P(X-78,46,156,h-70,'#1d1018');P(X-84,40,168,8,'#2c1822');P(X-16,24,32,24,'#1d1018');P(X-20,20,40,6,'#2c1822');for(let j=0;j<2;j++)for(let i=0;i<8;i++)if(!(j&&(i===3||i===4))){P(X-70+i*19,54+j*22,9,13,'#ffcf7a');P(X-66+i*19,54+j*22,1,13,'#7a3a2a')}P(X-7,80,14,h-104,'#0d070b');for(const x of [30,58,w-90])for(let i=0;i<18;i++)P(x-i/3|0,h-50+i,1+i/1.5|0,1,'#0d070b')}};
const ARVN=sd=>rmk(34,46,q=>{q.fillStyle='#0b120d';q.fillRect(14,26,7,20);q.fillStyle='#3b2a1c';q.fillRect(15,27,5,18);for(let i=0;i<60;i++){const a=(i*2.4+sd),r=(i%15),x=17+Math.cos(a)*r,y=15+Math.sin(a)*r*.85;q.fillStyle=['#0f2018','#17352a','#1f4a38'][(i+sd)%3];q.fillRect(x-3|0,y-2|0,6,5)}});
CENAS.clareira={fora:1,n:'Clareira',sub:'Longe da vila, e de qualquer ajuda',nivel:1,lv:22,w:34,h:26,dk:.46,amb:'#a5d8c0',
 trechos:['Algumas conversas só têm uma frase errada. Foi essa.','Fugir também conta como sobreviver.','Ninguém na vila vai ouvir. É por isso que eles escolheram este lugar.'],
 pinta:{chao:(x,y)=>{const n=hash2(x>>2,y>>2);return n<.12?'#2a4a34':n<.2?'#1d3626':hash2(x,y)<.02?'#4d7a52':'#234030'},parede:(x,y,dy,up)=>hash2(x>>2,y>>1)<.4?'#12261b':'#0c1a13',topo:['#0a1510','#16301f']},
 salas:[['arena','Clareira',4,4,26,18]],corredores:[],portas:[],entradas:{ini:[17,20,'u']},
 mobilia(Q){const q=Q.S.arena;Q.duelo=dueloAt&&dueloAt.o;for(let i=0;i<15;i++){cadd(Q,ARVN(i),q.x0+8+i*28.5,q.y0+6+(i%3)*4,8,4)}for(let i=0;i<8;i++){cadd(Q,ARVN(i+4),q.x0+6+(i%2)*6,q.y0+44+i*30,8,4);cadd(Q,ARVN(i+9),q.x1-8-(i%2)*6,q.y0+44+i*30,8,4)}
  for(const [x,y] of [[0,0],[-150,-60],[150,-60],[-150,70],[150,70]])luz(Q,q.cx+x,q.cy+y,x?70:120,.75);
  Q.spots.push({x:q.cx,y:q.y1-8,r:22,a:'Fugir pela trilha',n:'Trilha',mapa:'#8ce99a',f:()=>dueloAt?dueloFoge():cenaSai()});for(let i=0;i<6;i++)Q.P(q.cx-12+i%2*4,q.y1-18+i*3,20,3,'#5a4a32')},
 chega(Q){if(dueloAt)dueloPoe(Q.S.arena)},tick:fimDuelo,
 quadro(g,w,h,P){for(let y=0;y<h;y+=2)P(0,y,w,2,['#0a1418','#0f1f22','#15302c','#1b3f34'][Math.min(3,y/h*4|0)]);P(44,14,24,24,'#e9f5ee');P(40,18,32,16,'#e9f5ee');P(0,h-24,w,24,'#08100c');for(let k=0;k<16;k++){const x=k*21+(k*13)%9,t=34+(k*29)%34;for(let i=0;i<h-t;i++)P(x-(i%16)/2|0,t+i,1+i%16,1,k%2?'#08100c':'#0d1a14')}P(w/2-2|0,h-36,2,2,'#ff6b6b');P(w/2+4|0,h-36,2,2,'#ff6b6b')}};
// ================= emboscadas =================
// Uma ordem inimiga manda gente atrás do herói fora da vila, cada vez mais forte. Depois da terceira, propõe trégua.
const CACADOR={necro:['insepulto','arcanista'],vamp:['ghost','bat'],lobo:['wolf'],cons:['skel','colosso']};
const cacam=()=>ORGS.filter(o=>o.sec&&((S.ord.e[o.id]===4&&(S.ord.w[o.id]||0)<CACA_MAX)||(o.id==='necro'&&S.ord.f.racha===1&&(S.ord.w.necro||0)<CACA_MAX))).map(o=>o.id);
function emboscada(o){const w=S.ord.w[o]||0,n=2+w,T=CACADOR[o],z={id:'emboscada',n:'Emboscada',x:p.x,y:p.y,rx:300,ry:300,r:300,lv:S.lvl+1+w*2,ag:420,nests:[],type:T[0]};let k=0;
 for(let i=0;i<n;i++){const a=i/n*6.28+R(),x=p.x+Math.cos(a)*120,y=p.y+Math.sin(a)*90;if(solidAt(x,y)||isWater(x,y)||inTown(x,y))continue;const e=spawn(z,T[i%T.length],x,y);e.cacador=o;e.hm=[x,y];e.mode='chase';burst(x,y-6,ORGM[o].c,16,50);k++}
 S.ord.cz=S.clk+(k?1440:60);if(k){banner('Emboscada!',ORGM[o].n+' encontrou você');shake=4;tone(160,90,.5,'sawtooth',.05)}}
function cacadorCaiu(e){const o=e.cacador;if(en.some(q=>!q.dead&&q.cacador===o))return;S.ord.w[o]=(S.ord.w[o]||0)+1;ganha(80+S.ord.w[o]*60);ganhaFama(6);const fim=S.ord.w[o]>=CACA_MAX;if(fim&&o==='necro'&&S.ord.f.racha===1)S.ord.f.racha=2;
 banner('Emboscada vencida',fim?(relacao(o)===4?'Eles querem conversar. Veja em Menu > Caminhos':'O ramo rebelde desistiu'):'Outra virá. '+S.ord.w[o]+' de '+CACA_MAX);hudInfo()}
let ordT=0;
function ordTick(dt){if((ordT-=dt)>0)return;ordT=1;const d=dayOf();if(S.ord.sd<d){if(S.ord.sd)S.ord.sus=Math.max(0,S.ord.sus-4*(d-S.ord.sd));S.ord.sd=d}
 if(cena||p.dead)return;const L=en.filter(e=>e.cacador);if(L.length){if(p.room||inTown(p.x,p.y)||L.every(e=>dist(e.x,e.y,p.x,p.y)>420)){en=en.filter(e=>!e.cacador);S.ord.cz=S.clk+600}return}
 if(!S.hero||p.room||p.prova||state!=='play'||inTown(p.x,p.y)||S.clk<S.ord.cz||en.some(e=>e.boss&&e.mode==='chase')||en.filter(e=>e.mode==='chase').length>2)return;const C=cacam();if(C.length)emboscada(C[R()*C.length|0])}
