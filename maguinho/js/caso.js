// Crônicas do Herói das Alagoas: investigação (caderno do caso) e cartas que esperam resposta.
// Conclusões, cartas e respostas vêm dos dados (banco/LEIAME.md); aqui ficam as regras. Progresso em S.inq (descrito em mundo.js, inqNova).
const CONC=D.CONC,CONCM=Object.fromEntries(CONC.map(c=>[c.id,c])),CTS=D.CARTAS,CTM=Object.fromEntries(CTS.map(c=>[c.id,c]));
const ENCR={x:720,y:850},CARTA_NV=5,CARTA_MAX=3,CARTA_VOLTA=4; // encruzilhada; nível da primeira carta; cartas esperando; dias até uma carta repetir
// ================= prêmios =================
function inqPremio(r,sec){const L=[];if(r.g>0){ganha(r.g);L.push('+'+r.g+' moedas')}else if(r.g<0){const n=Math.min(S.gold,-r.g);paga(n);L.push('-'+n+' moedas')}
 if(r.sk){S.skillPts+=r.sk;L.push('+'+r.sk+' ponto'+(r.sk>1?'s':'')+' de habilidade')}if(r.it){addItem(r.it[0],r.it[1]);L.push(r.it[1]+' × '+ITEMS[r.it[0]].n)}
 if(r.f){if(r.f>0)ganhaFama(r.f);else S.ord.fama=Math.max(0,S.ord.fama+r.f);L.push((r.f>0?'+':'')+r.f+' de fama')}
 if(r.r){const o=sec&&jurada()||'aven';ganhaResp(o,r.r);L.push((r.r>0?'+':'')+r.r+' de respeito ('+ORGM[o].sh+')')}
 if(r.sus){S.ord.sus=Math.max(0,Math.min(100,S.ord.sus+r.sus));L.push(r.sus>0?'a suspeita cresce':'a suspeita diminui')}if(r.xp){L.push('+'+r.xp+' de experiência');gainXp(r.xp)}return L.join(' · ')}
// ================= escutar atrás da porta =================
const PORTAS=[{x:612,y:622,id:'r_porta'},{x:850,y:330,id:'r_bibl'}];
const escuta=()=>p.agx&&S.story>=2&&isNight()?PORTAS.find(q=>LOREM[q.id]&&!S.lore[q.id]&&dist(p.x,p.y,q.x,q.y)<24):null;
function escuta2(q){play([['n','Você encosta o ouvido na madeira e prende a respiração.'],...LOREM[q.id].x.map(t=>['n',t])],()=>learn(q.id))}
// o retalho do uniforme sai de um esqueleto do cemitério: sempre no furto, às vezes na luta
function casoRetalho(e,certo){if(e.type==='skel'&&e.z&&e.z.id==='cemiterio'&&S.story>=2&&!S.lore.p_tunica&&(certo||R()<.08))learn('p_tunica')}
// ================= caderno do caso =================
let casoSel=[],casoMsg='';
const casoPistas=()=>LORE.filter(q=>/^(pista|pagina|relato|livro)$/.test(q.c)&&S.lore[q.id]),casoAcha=(a,b)=>CONC.find(c=>(c.a===a&&c.b===b)||(c.a===b&&c.b===a));
const casoCertas=()=>CONC.filter(c=>c.ok&&S.inq.c[c.id]===2).length;
function casoLiga(a,b){const c=casoAcha(a,b);if(!c){casoMsg='Você olha de uma para a outra e não acha o fio. Ou não existe, ou passa por outro lugar.';return null}
 if(S.inq.c[c.id]){casoMsg='Isso você já ligou: '+c.t+'.';return c}S.inq.c[c.id]=1;casoMsg='';casoSel=[];banner('Conclusão: '+c.t,c.ir);tone(500,1300,.3,'triangle',.05);hudInfo();save();return c}
function casoFecha(c){S.inq.c[c.id]=2;const t=inqPremio(c.r);banner(c.ok?'Confirmado: '+c.t:'Palpite errado: '+c.t,t);hudInfo();achCheck();save()}
// devolve true quando a pessoa é quem confirma uma conclusão
function casoFala(v){const c=CONC.find(c=>c.npc===v.id&&S.inq.c[c.id]===1);if(!c)return false;v.hold=3;play(c.fala,()=>casoFecha(c));return true}
function casoHtml(){if(S.story<2)return'';const L=casoPistas(),F=CONC.filter(c=>S.inq.c[c.id]),n=casoCertas(),t=CONC.filter(c=>c.ok).length;
 return `<h4 class="wh dcat"><span>Caderno do caso</span><span>${n}/${t} confirmadas</span></h4><p class="ghint">Escolha duas pistas que você acha que são do mesmo fio e toque em Ligar. Depois, leve a conclusão a quem pode confirmar. Nem toda ligação que parece certa é verdade.</p>`+
 (L.length<2?'<p class="ghint">Junte pelo menos duas pistas para começar.</p>':`<div class="cad">${L.map(q=>`<button class="sm${casoSel.includes(q.id)?' on':''}" style="--c:${LCC[q.c]}" data-cad="${q.id}" aria-pressed="${casoSel.includes(q.id)}">${esc(q.t)}</button>`).join('')}</div><p class="cadl"><button data-cadl ${casoSel.length===2?'':'disabled'}>Ligar</button><span>${casoMsg?esc(casoMsg):casoSel.length===1?'Escolha mais uma.':casoSel.length===2?'Prontas para ligar.':''}</span></p>`)+
 (F.length?`<div class="board">${F.map(c=>{const f=S.inq.c[c.id]===2;return `<article class="sheet${f?c.ok?' ok':'':' act'}"><i style="--c:${f?c.ok?'#8ce99a':'#868e96':'#ffd43b'}">${f?c.ok?'✓':'✕':'?'}</i><h4>${esc(c.t)}</h4><p class="who">${esc(LOREM[c.a].t)} + ${esc(LOREM[c.b].t)}</p><p>${esc(c.d)}</p><p class="obj">${f?c.ok?'Confirmada.':'Era um palpite errado.':esc(c.ir)+'.'}</p></article>`}).join('')}</div>`:'')}
$('pDiary').addEventListener('click',ev=>{const t=ev.target.closest('[data-cad],[data-cadl]');if(!t)return;if(t.dataset.cad){const id=t.dataset.cad;casoMsg='';casoSel=casoSel.includes(id)?casoSel.filter(q=>q!==id):[...casoSel,id].slice(-2);tone(500,620,.05,'triangle',.02)}else if(casoSel.length===2)casoLiga(...casoSel);
 const pg=$('pDiary'),y=pg.scrollTop;renderDiary();pg.scrollTop=y});
// ================= cartas =================
const cartaVale=c=>{const j=jurada(),o=S.inq,l=o.l[c.id];if(l===1||(l===2&&!(c.rep&&dayOf()>=(o.t[c.id]||0)+CARTA_VOLTA)))return false;return(!c.cls||c.cls===S.cls)&&(!c.sec||!!j&&cargoDe(j)>=c.cg)&&famaNv()>=c.fm&&S.ord.sus>=c.sus&&(!c.heroi||!!S.hero)};
const cartasEspera=()=>CTS.filter(c=>S.inq.l[c.id]===1);
// uma por dia, no máximo três esperando; as que só chegam uma vez passam na frente
function cartaChega(){const o=S.inq;if(S.story<2||S.lvl<CARTA_NV||o.d>=dayOf())return;o.d=dayOf();if(o.e||cartasEspera().length>=CARTA_MAX)return;let L=CTS.filter(cartaVale);const u=L.filter(c=>!c.rep);if(u.length&&R()<.75)L=u;if(!L.length)return;
 const c=L[R()*L.length|0];o.l[c.id]=1;banner('Chegou uma carta para você','Leia na hospedaria, em casa ou na torre')}
const inqCartas=()=>{const L=cartasEspera();return L.length?`<h4 class="wh">Esperam resposta</h4><div class="inv">${L.map(c=>`<div class="it"><i style="--c:${c.c}"></i><div><b>${esc(c.t)}</b><small>${esc(c.de)}</small></div><button class="sm" data-cart="${c.id}">Ler</button></div>`).join('')}</div>`:''};
$('pl').addEventListener('click',ev=>{const t=ev.target.closest('[data-cart]'),c=t&&CTM[t.dataset.cart];if(!c||S.inq.l[c.id]!==1)return;closePlace();cartaLe(c)});
function cartaFim(c){S.inq.l[c.id]=2;S.inq.t[c.id]=dayOf()}
function cartaLe(c){WHO.lv=[c.de,c.c];let fim=null;const usa=o=>()=>{
  if(o.ex)return[['n',o.x],{esc:lista2(o)}];
  if(o.enc&&S.inq.e)return[['n','Um encontro de cada vez. Você guarda a carta para depois.']];
  if(!o.enc&&o.r.g<0&&S.gold<-o.r.g)return[['n','Você conta as moedas e não chega. Melhor guardar a carta.']];
  cartaFim(c);if(o.enc)S.inq.e=[c.id,o.n];else fim=()=>{const t=inqPremio(o.r,c.sec);if(t)banner('Resposta enviada',t)};return[['n',o.x]]};
 const lista2=x=>[...c.op.filter(o=>o!==x).map(o=>[o.t,usa(o)]),['Guardar para depois',()=>null]];
 play([...c.x.map(t=>['lv',t]),{esc:lista2(null)}],()=>{if(fim)fim();hudInfo();achCheck()})}
// ================= encontros na encruzilhada =================
let encT=0,encLuta=false; // luta de um encontro em andamento
const encAtual=()=>{const e=S.inq.e,c=e&&CTM[e[0]],o=c&&c.op.find(o=>o.n===e[1]&&o.enc);return o?{c,o}:null};
const encAqui=()=>!encLuta&&isNight()&&encAtual();
function encontra(){const q=encAqui();if(!q)return;const{c,o}=q;WHO.lv=[c.de,c.c];play(o.fala,()=>{if(o.enc==='emboscada')encEmbosca(o);else encFim(q)})}
function encFim({c,o}){S.inq.e=null;encLuta=false;banner('Encontro: '+c.t,inqPremio(o.r,c.sec));hudInfo();achCheck();save()}
function encEmbosca(o){const z={id:'encontro',n:'Encruzilhada',x:p.x,y:p.y,rx:300,ry:300,r:300,lv:S.lvl+1,ag:420,nests:[],type:o.m};let k=0;for(let i=0;i<o.q;i++)for(let t=0;t<6;t++){const a=i/o.q*6.28+t*.5,x=p.x+Math.cos(a)*105,y=p.y+Math.sin(a)*80;if(solidAt(x,y)||inTown(x,y))continue;const e=spawn(z,o.m,x,y);e.carta=1;e.hm=[x,y];e.mode='chase';burst(x,y-6,TYPES[o.m].col,14,45);k++;break}
 encLuta=k>0;if(k){banner('Era uma emboscada!','Vença todos, ou fuja para a vila');shake=4;tone(160,90,.5,'sawtooth',.05)}}
function casoMorto(e){casoRetalho(e);if(!e.carta||en.some(q=>!q.dead&&q.carta))return;const q=encAtual();encLuta=false;if(q)encFim(q)}
function casoTick(dt){if((encT-=dt)>0)return;encT=1;if(encLuta){const L=en.filter(e=>e.carta);if(!L.length||p.dead||p.room||cena||inTown(p.x,p.y)||L.every(e=>dist(e.x,e.y,p.x,p.y)>420)){en=en.filter(e=>!e.carta);encLuta=false;if(S.inq.e&&!p.dead)banner('Você escapou','A encruzilhada continua lá, para outra noite')}return}
 if(state==='play'&&!p.dead&&!cena)cartaChega()}
// ================= no mapa =================
const vigias=()=>CONC.filter(c=>c.at&&S.inq.c[c.id]===1);
function casoSpot(){const q=escuta();if(q)return{n:'Porta',a:'Escutar atrás da porta',f:()=>escuta2(q)};if(encAqui()&&dist(p.x,p.y,ENCR.x,ENCR.y)<26)return{n:'Encruzilhada',a:'Ir ao encontro',f:encontra};
 if(isNight()&&!en.some(e=>e.mode==='chase'))for(const c of vigias())if(dist(p.x,p.y,...c.at)<26)return{n:'Vigia',a:'Vigiar',f:()=>play(c.fala,()=>casoFecha(c))};return null}
const PLACA=rmk(26,34,q=>{const P=(x,y,w,h,c)=>{q.fillStyle=c;q.fillRect(x,y,w,h)};P(12,6,4,28,'#1c130c');P(13,7,2,26,'#7a5434');P(13,7,1,26,'#9c7048');P(3,8,18,7,'#1c130c');P(1,10,2,3,'#1c130c');P(4,9,16,5,'#a9855a');P(4,9,16,1,'#cfae7c');P(2,11,2,1,'#a9855a');P(6,11,10,1,'#5c3b1e');P(6,18,18,7,'#1c130c');P(24,20,2,3,'#1c130c');P(7,19,16,5,'#8f6d45');P(7,19,16,1,'#b8935f');P(23,21,2,1,'#8f6d45');P(10,21,9,1,'#4a2f1a')});
// quem espera na encruzilhada: um vulto de capa e capuz, igual para todos
const VULTO=rmk(18,28,q=>{const P=(x,y,w,h,c)=>{q.fillStyle=c;q.fillRect(x,y,w,h)};P(6,0,6,1,'#120e16');P(4,1,10,9,'#120e16');P(3,3,12,7,'#120e16');P(5,1,8,2,'#5b4a63');P(4,3,10,6,'#43364c');P(4,3,2,5,'#5b4a63');P(6,4,6,5,'#1a1320');P(7,6,1,1,'#ffe0a8');P(10,6,1,1,'#ffe0a8');
 P(2,10,14,16,'#120e16');P(1,13,16,12,'#120e16');P(3,10,12,15,'#43364c');P(2,14,14,10,'#43364c');P(3,11,3,13,'#5b4a63');P(12,13,3,11,'#33293b');P(8,10,2,15,'#2a2131');P(7,10,4,2,'#c9a227');P(4,25,4,2,'#120e16');P(10,25,4,2,'#120e16');P(5,25,3,1,'#5c3b1e');P(10,25,3,1,'#5c3b1e')});
function casoDesenha(L){if(!p||state==='title')return;if(vis(ENCR.x,ENCR.y,40)){L.push({img:PLACA,x:ENCR.x-18,y:ENCR.y-8,k:'bicho'});if(encAqui())L.push({img:VULTO,x:ENCR.x+4,y:ENCR.y-6,k:'bicho'})}}
function casoMarca(){if(!p||state==='title')return;const M=(x,y)=>{if(!vis(x,y,20))return;y+=Math.sin(time*4)*2;cx.textAlign='center';cx.font='700 11px "Pixelify Sans",sans-serif';cx.fillStyle='#000';cx.fillText('!',x+1,y+1);cx.fillStyle='#ffd43b';cx.fillText('!',x,y);cx.font='600 8px "Pixelify Sans",sans-serif'};
 if(encAqui())M(ENCR.x+4,ENCR.y-38);for(const c of vigias())if(isNight())M(c.at[0],c.at[1]-10)}
function casoLuz(){if(p&&encAqui()&&vis(ENCR.x,ENCR.y,60))light(ENCR.x+4,ENCR.y-14,46+Math.sin(time*6)*2,.85)}
// pontos para o mapa e o minimapa: [x, y, nome]
const casoPontos=()=>[...(encAtual()?[[ENCR.x,ENCR.y,'Encontro, à noite']]:[]),...vigias().map(c=>[...c.at,'Vigia, à noite'])];
const casoHud=()=>(encAtual()?'<li>◆ Encontro na encruzilhada ao sul, à noite</li>':'')+CONC.filter(c=>S.inq.c[c.id]===1).map(c=>`<li>◆ ${esc(c.ir)}</li>`).join('');
