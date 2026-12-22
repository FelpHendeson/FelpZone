// Crônicas do Herói das Alagoas: menus, interiores, telas, mapa e entradas (teclado, toque, controle).
// Parte do jogo dividido em arquivos (Fase 1, E7). Os arquivos de js/ carregam em ordem no index.html e
// dividem o mesmo escopo global; o game.js, por último, dá a partida.
// ================= menus =================
function fmtTime(s){const m=Math.floor(s/60);return m<60?m+' min':Math.floor(m/60)+' h '+(m%60)+' min'}
function renderTitle(){if(titleView==='login'){renderLogin();return}$('login').hidden=true;$('slotsW').hidden=false;renderAcctBar();$('slots3').classList.remove('pick');$('slots3').innerHTML=[0,1,2].map(i=>{if(precisaAtualizar(i))return atualizaSlot(i);const d=loadSlot(i);const o=OUTFITS[d?d.outfit:'basica'];
return `<div class="sl"><button data-slot="${i}"><img src="${o.img}" alt=""><span>${d?`<b>Espaço ${i+1} · Nível ${d.lvl}</b><small>${esc(o.n)} · ${(DIFS[d.dif]||DIFS.normal).n} · ${d.kills} abates · ${fmtTime(d.time)}${d.hero?' · Herói de Massayo':''}${conflitos[i]?' · dois progressos: toque para escolher':''}</small>`:`<b>Espaço ${i+1} · vazio</b><small>Começar uma nova aventura</small>`}</span></button>${d?`<button class="del" data-del="${i}">Apagar</button>`:''}</div>`}).join('')}
$('slots3').addEventListener('click',e=>{const s=e.target.closest('[data-slot]'),d=e.target.closest('[data-del]');
if(d){if(!d.classList.contains('sure')){d.classList.add('sure');d.textContent='Confirmar?';setTimeout(()=>{if(d.isConnected){d.classList.remove('sure');d.textContent='Apagar'}},3000);return}apagaSlot(+d.dataset.del);renderTitle();return}
const cf=e.target.closest('[data-conf]');if(cf){if(cf.dataset.conf!=='back')resolveConflito(+cf.dataset.for,cf.dataset.conf);renderTitle();return}
if(e.target.closest('[data-atualiza]')){atualizaJogo();return}if(e.target.closest('[data-volta]')){renderTitle();return}
const df=e.target.closest('[data-dif]');if(df){if(df.dataset.dif==='back')renderTitle();else startSlot(+df.dataset.for,df.dataset.dif);return}
if(s)abreSlot(+s.dataset.slot)});
// herói salvo por uma versão mais nova do jogo: não abre aqui, para não perder o que esta versão não conhece
const APK_URL='https://github.com/FelpHendeson/FelpZone/releases/download/maguinho-apk/heroi-das-alagoas.apk';
function atualizaSlot(i){const l=rawSlot(SKEY(i)),d=futuro(l)?l:conflitos[i].data;return `<div class="sl"><button data-slot="${i}"><span><b>Espaço ${i+1} · Nível ${Math.floor(+d.lvl)||1}</b><small>Salvo numa versão mais nova do jogo: toque para atualizar</small></span></button></div>`}
function atualizaPick(){$('slots3').classList.add('pick');$('slots3').innerHTML=`<p class="difh">Este herói foi salvo numa versão mais nova do jogo. Atualize este aparelho para continuar. Seu progresso está guardado.</p><div class="sl"><button data-atualiza><span><b>Atualizar o jogo</b><small>${CAPP?'Baixa o aplicativo novo':'Busca a versão nova e abre de novo'}</small></span></button></div><div class="sl"><button class="ghost" data-volta><span><b>Voltar</b></span></button></div>`}
async function atualizaJogo(){if(CAPP){window.open(APK_URL,'_blank');return}try{const r=await navigator.serviceWorker.getRegistration();if(r)await r.update();const w=r&&(r.installing||r.waiting);if(w)await Promise.race([new Promise(ok=>w.addEventListener('statechange',()=>w.state==='activated'&&ok())),new Promise(ok=>setTimeout(ok,15000))])}catch(e){}location.reload()}
// dois aparelhos avançaram no mesmo herói: mostra os dois e o jogador escolhe
function conflitoPick(i){const c=conflitos[i],q=(d,t)=>`Nível ${d.lvl} · ${d.kills} abates · ${fmtTime(d.time)} · ${d.gold} moedas · salvo em ${new Date(t).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}`,l=loadSlot(i),n=clean(c.data);if(!l||!n){delete conflitos[i];renderTitle();return}
$('slots3').classList.add('pick');$('slots3').innerHTML=`<p class="difh">Este herói avançou em dois aparelhos. Qual progresso você quer manter? O outro será apagado.</p>`+[['aparelho','Deste aparelho',q(l,rawSlot(SKEY(i)).t)],['nuvem','Da nuvem',q(n,c.t)]].map(([k,t,d])=>`<div class="sl"><button data-conf="${k}" data-for="${i}"><span><b>${t}</b><small>${esc(d)}</small></span></button></div>`).join('')+`<div class="sl"><button class="ghost" data-conf="back"><span><b>Decidir depois</b></span></button></div>`}
function difPick(i){$('slots3').classList.add('pick');$('slots3').innerHTML=`<p class="difh">Quanto você quer sofrer? Dá para trocar depois no Menu, aba Jogo.</p>`+Object.entries(DIFS).map(([k,o])=>`<div class="sl"><button data-dif="${k}" data-for="${i}"><span class="difm" style="background:${o.c}"></span><span><b>${o.n}</b><small>${esc(o.d)}</small></span></button></div>`).join('')+`<div class="sl"><button class="ghost" data-dif="back"><span><b>Voltar</b></span></button></div>`}
function startSlot(i,dif){audio();if(touchMode&&!standalone&&!isFull()){try{const d=document.documentElement;(d.requestFullscreen?d.requestFullscreen({navigationUI:'hide'}):Promise.reject()).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape')).catch(()=>{}).finally(()=>setTimeout(fit,300))}catch(e){}}
if(precisaAtualizar(i)){atualizaPick();return}
slotI=i;guardaCopia(i);const d=loadSlot(i),fresh=!d;S=d||newSave();if(!d&&DIFS[dif])S.dif=dif;st={};p=null;newRun();recompute();p.hp=st.maxHp;p.mp=st.maxMp;follow();
$('lvl').textContent=S.lvl;$('kills').textContent=S.kills;hudInfo();survMsg={};survHud();$('title').classList.remove('on');document.body.classList.remove('intitle');state='play';last=performance.now();
if(fresh||S.story===0){save();sceneArrival()}else{banner('De volta a Massayo',objective()||'Nível '+S.lvl);if(S.story===4&&S.bosses.lich)vicT=1}if(S.migr){delete S.migr;banner('Nova constelação de habilidades','Seus pontos antigos voltaram: distribua no Menu');refreshDot();save()}}
function toTitle(){save();const envio=cloudPush(0,null,1);if(updReady){location.reload();return}cut=null;cutCam=null;document.body.classList.remove('incut');$('dlg').classList.remove('on');$('end').classList.remove('on');state='title';document.body.classList.add('intitle');$('gm').classList.remove('on');$('gd').classList.remove('on');$('sh').classList.remove('on');$('pl').classList.remove('on');$('map').classList.remove('on');renderTitle();$('title').classList.add('on');p=null;newRun();bq.length=0;envio.then(syncTitulo)}
let dLoss=0,tab='status',sel='base',tv='map',savedMsg=0,xpWarn=0;
function refreshDot(){const a=S.skillPts>0&&SKL.some(canUp),b=S.attrPts>0;$('mbtn').classList.toggle('dot',a||b);
for(const t of document.querySelectorAll('.tabs [data-tab]'))t.classList.toggle('dot',(t.dataset.tab==='tree'&&a)||(t.dataset.tab==='status'&&b))}
function openMenu(t){if(state!=='play')return;state='menu';atkHeld=false;$('banner').classList.remove('on');bT=0;mouse.down=false;for(const k in keys)keys[k]=0;save();tab=t||tab;renderMenu();$('gm').classList.add('on')}
function closeMenu(){if(state!=='menu')return;state='play';$('gm').classList.remove('on');last=performance.now();save()}
function renderMenu(){for(const b of document.querySelectorAll('.tabs [data-tab]'))b.setAttribute('aria-selected',b.dataset.tab===tab);
for(const [k,id] of [['status','pStatus'],['quest','pQuest'],['tree','pTree'],['ward','pWard'],['diary','pDiary'],['ach','pAch'],['game','pGame']])$(id).classList.toggle('on',k===tab);
({status:renderStatus,quest:renderQuest,tree:renderTree,ward:renderWard,diary:renderDiary,ach:renderAch,game:renderGame})[tab]();refreshDot()}
function renderStatus(){const o=OUTFITS[S.outfit],nx=S.lvl>=MAXL?0:need(S.lvl);const f=(v,d)=>(+v).toFixed(d||0).replace('.',',');
const rows=[['Vida máxima',f(st.maxHp)],['Mana máxima',f(st.maxMp)],['Mana por segundo',f(st.regen,1)],['Dano do ataque',f(st.atk)],['Ataques por segundo',f(1/st.atkCd,1)],['Projéteis',st.atkN],['Velocidade',f(st.spd)],['Recargas',st.cdr?'-'+f(st.cdr*100)+'%':'normais'],['Dano recebido',f(st.dmgTaken*100)+'%'],['Experiência',f(st.xpMul*100)+'%'],['Lume arcano (passiva)',f(lumeR())+' de luz'],['Tochas',(S.inv.tocha||0)+(torchOn()?' · uma acesa':'')]];
for(const id of S.eq)if(id)rows.push([SKM[id].n+' '+lv(id),skInfo(SKM[id],lv(id)).split(' · ')[0]]);
$('pStatus').innerHTML=`<div class="stat">
<div class="card2 port"><img src="${o.img}" alt="O maguinho vestindo ${esc(o.n)}"><b>Nível ${S.lvl}</b><p>${esc(o.n)}</p><div class="xbar"><i style="width:${nx?S.xp/nx*100:100}%"></i></div><p>${nx?S.xp+' / '+nx+' de experiência':'Nível máximo'}</p><p>${S.kills} abates · ${fmtTime(S.time)}</p><p>Ranque ${RANKS[rankOf(S.gp)]} · ${S.gold} moedas · ${S.qd} missões</p><p>${esc(STAFFS[S.staff].n)}${S.art?' · '+esc(ARTS[S.art].n):''}</p><p>Ogro: ${S.bosses.ogre?S.bosses.ogre+'× derrotado':'ainda não'} · Ladislau: ${S.bosses.lich?S.bosses.lich+'× derrotado':'ainda não'}</p></div>
<div class="card2"><h4>Atributos</h4><p class="pts">Pontos para distribuir: <b>${S.attrPts}</b></p>${ATTR.map(a=>`<div class="attr"><div><b>${a.n}</b><span>${a.d}</span></div><em>${S.attr[a.k]}</em><button data-act="attr" data-k="${a.k}" ${S.attrPts?'':'disabled'} aria-label="Mais um ponto em ${a.n}">+</button></div>`).join('')}
<p style="margin:10px 0 0"><button class="ghost sm" data-act="attrReset">Redistribuir pontos</button></p></div>
<div class="card2"><h4>Números do mago</h4><dl class="dl">${rows.map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl></div></div>`}
const ICON={skull:'<path d="M12 3a7 7 0 0 0-7 7c0 2.5 1.3 4 2.5 5v3h9v-3c1.2-1 2.5-2.5 2.5-5a7 7 0 0 0-7-7z"/><path class="s" d="M9 18v3M12 18v3M15 18v3"/>',bow:'<path class="s" d="M7 3c8 3 8 15 0 18M7 3v18M4 12h15M16 9l3 3-3 3"/>',ghost:'<path d="M6 21V10a6 6 0 0 1 12 0v11l-2-2-2 2-2-2-2 2-2-2z"/>',flame:'<path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-3 2-4 2-7 1 1 2 2 2 4 1-3 1-5 1-8z"/>',plus:'<path class="s" d="M12 5v14M5 12h14"/>',fast:'<path class="s" d="M5 6l6 6-6 6M12 6l6 6-6 6"/>',meteor:'<path d="M15 8a5 5 0 1 1-.01 0z"/><path class="s" d="M3 3l7 7M8 3l4 4M3 8l4 4"/>',arrow:'<path class="s" d="M4 12h15M13 6l6 6-6 6"/>',crown:'<path d="M3 18h18l-1.5-10-4.5 4-3-7-3 7-4.5-4z"/>',snow:'<path class="s" d="M12 3v18M4 7.5l16 9M20 7.5l-16 9"/>',ring:'<path class="s" d="M12 4a8 8 0 1 0 .01 0zM12 9a3 3 0 1 0 .01 0z"/>',shield:'<path d="M12 2l8 3v7c0 5-4 8-8 10-4-2-8-5-8-10V5z"/>',clock:'<path class="s" d="M12 3a9 9 0 1 0 .01 0zM12 7v5l4 2"/>',heart:'<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z"/>',star:'<path d="M12 2l2.6 7.2H22l-6 4.6 2.3 7.2L12 16.5 5.7 21 8 13.8 2 9.2h7.4z"/>',drop:'<path d="M12 2s7 8 7 13a7 7 0 0 1-14 0c0-5 7-13 7-13z"/>',bolt:'<path d="M13 2L4 14h7l-2 8 9-12h-7z"/>',wing:'<path class="s" d="M4 18c4-1 8-5 9-12M9 18c3-1 6-4 7-9M14 18c2-1 4-3 5-6"/>',orb:'<path d="M12 5a7 7 0 1 0 .01 0z"/><path class="s" d="M12 1v3M12 20v3M1 12h3M20 12h3"/>',orbs:'<path d="M12 6a6 6 0 1 0 .01 0z"/><path class="s" d="M3 4l3 3M21 4l-3 3M3 20l3-3M21 20l-3-3"/>',cloud:'<path d="M6 13a4 4 0 0 1 1-8 5 5 0 0 1 9 1 3.5 3.5 0 0 1 2 7z"/><path d="M12 13l-3 5h3l-1 5 4-7h-3l1-3z"/>',magnet:'<path d="M5 3h4v9a3 3 0 0 0 6 0V3h4v9a7 7 0 0 1-14 0z"/>'};
const reqOk=s=>!s.req||lv(s.req[0])>=s.req[1];
const canUp=s=>{const L=lv(s.id);return L<MAXSK&&L<lvCap()&&reqOk(s)&&S.lvl>=s.lv&&S.skillPts>=1};
const SKPOS={base:[400,222]};for(const k of 'afgrn'){const a=EL[k].ang,ns=SKL.filter(s=>s.el===k&&!s.root),at=(d,da)=>[400+Math.cos(a+da)*d*1.6,222+Math.sin(a+da)*d];SKPOS[ns[0].id]=at(105,0);SKPOS[ns[1].id]=at(190,-.3);SKPOS[ns[2].id]=at(190,.3)}
const STARS=(()=>{let s=7,o='';const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<90;i++)o+=`<circle cx="${(r()*800).toFixed(0)}" cy="${(r()*440).toFixed(0)}" r="${(.4+r()*1.2).toFixed(1)}" fill="#fff" opacity="${(.15+r()*.4).toFixed(2)}"/>`;return o})();
const GLOW='<defs><filter id="gl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
function pips(L,r){if(L<1)return'';const t=tierOf(L),c=(L-1)%3+1;let o='';for(let i=0;i<c;i++){const a=(-90+(i-(c-1)/2)*32)*Math.PI/180;o+=`<circle class="pip" cx="${(Math.cos(a)*(r+8)).toFixed(1)}" cy="${(Math.sin(a)*(r+8)).toFixed(1)}" r="${r>30?6:3.6}" fill="${TIERC[t]}"/>`}return o}
function node(s,x,y,r,big){const L=lv(s.id),t=tierOf(L),up=canUp(s),cl=L?'got':up?'av':reqOk(s)?'req':'';
return `<g class="nd ${cl}${!big&&sel===s.id?' sel':''}" ${big?'':`data-id="${s.id}" tabindex="0" role="button" aria-label="${esc(s.n)}, nível ${L} de ${MAXSK}"`} transform="translate(${x.toFixed(1)},${y.toFixed(1)})" style="--c:${EL[s.el].c}"><circle class="b" r="${r}"${L?` style="stroke:${TIERC[t]}"`:''}/><circle class="ring" r="${r+6}"/><g transform="scale(${(r/22).toFixed(2)}) translate(-12,-12)">${ICON[s.ic]}</g>${pips(L,r)}${up&&!big?`<g transform="translate(${r*.75},${r*.75})"><circle class="upb" r="7"/><path class="upp" d="M-3.5 0h7M0-3.5v7"/></g>`:''}</g>`}
function renderTree(){if(tv==='det')return renderSkill();
let s=`<div class="cst-h"><p class="pts">Pontos de habilidade: <b>${S.skillPts}</b></p><p class="hint">Toque numa estrela para ver os detalhes. Cada cor de pontinho vale 3 níveis: bronze, prata, ouro e astral.</p><button class="ghost sm" data-act="treeReset">Reiniciar</button></div>
<svg viewBox="0 0 800 440" role="img" aria-label="Constelação de habilidades">${GLOW}${STARS}`;
for(const k of ELS()){const ns=SKL.filter(q=>q.el===k&&!q.root);s+=`<g style="--c:${EL[k].c}">`;
 for(const q of ns){const [x1,y1]=SKPOS[q.req[0]],[x2,y2]=SKPOS[q.id];s+=`<line class="ln${lv(q.id)?' got':''}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`}
 const [lx,ly,an]={a:[16,30,'start'],f:[784,30,'end'],g:[16,428,'start'],r:[784,428,'end'],n:[400,436,'middle']}[k];s+=`<text class="bl" x="${lx}" y="${ly}" style="text-anchor:${an}">${EL[k].n}</text></g>`}
for(const q of SKL){if(q.el==='n'&&!S.nec)continue;const [x,y]=SKPOS[q.id];s+=node(q,x,y,q.root?28:21)}
$('pTree').innerHTML=s+'</svg>'}
const fmt=(v,d)=>(+v).toFixed(d||0).replace('.',',');
function skInfo(s,L){L=Math.max(1,L);const o=[];if(s.id==='base')o.push('Dano '+fmt((8+S.lvl*1.1)*st.pw*(1+.08*(L-1))),fmt(1/(.42*(1-.03*(L-1))),1)+' ataques/s');else if(s.dmg)o.push('Dano '+fmt(dm(L,...s.dmg)));
if(s.id==='escudo')o.push('Absorve '+(30+L*12+S.lvl*3));if(s.id==='pulo')o.push('Distância '+(70+L*3));if(s.cd)o.push('Recarga '+fmt(s.cd(L)*(1-st.cdr),1)+' s');if(s.cost&&s.cost(L))o.push(s.cost(L)+' de mana');return o.join(' · ')}
function renderSkill(){const s=SKM[sel],L=lv(s.id),T=tierOf(L),e=EL[s.el],can=canUp(s),pv=v=>'+'+fmt(v,v%1?1:0)+(s.pas[1][0]==='%'?'':' ')+s.pas[1];
const why=L>=MAXSK?'Nível máximo!':!reqOk(s)?`Precisa de ${SKM[s.req[0]].n} no nível ${s.req[1]}.`:S.lvl<s.lv?`Seu personagem precisa chegar ao nível ${s.lv}.`:L>=lvCap()?`Para passar do nível ${L}, seu personagem precisa chegar ao nível ${TIERL[L/3]}.`:S.skillPts<1?'Faltam pontos de habilidade. Você ganha 1 a cada nível.':L?'Pronta para evoluir.':'Pronta para aprender.';
$('pTree').innerHTML=`<div class="skd" style="--c:${e.c}"><div class="skl"><svg viewBox="-62 -66 124 124" aria-hidden="true">${GLOW}${node(s,0,0,40,1)}</svg>
<p class="pts">Pontos: <b>${S.skillPts}</b></p><button data-act="up" ${can?'':'disabled'}>${L?'Evoluir':'Aprender'} · 1 ponto</button>
${s.root?'':`<div class="eqr"><span>Equipar:</span>${SLOTK.map((k,i)=>`<button class="ghost sm${S.eq[i]===s.id?' on':''}" data-act="eq" data-i="${i}" ${L?'':'disabled'} aria-label="Equipar no ${k}">${k}</button>`).join('')}</div>`}<button class="ghost sm" data-act="back">Voltar à constelação</button></div>
<div class="skr"><h3>${esc(s.n)}</h3><p>${e.n} · nível ${L} de ${MAXSK}${T>=0?' · '+TIERN[T]:''}</p><p class="st">${esc(s.d)}</p>
<p class="st">${L?'Agora: '+skInfo(s,L):'No nível 1: '+skInfo(s,1)}${L&&L<MAXSK?'<br>No nível '+(L+1)+': '+skInfo(s,L+1):''}</p>
<p>Cada nível: ${esc(s.up)}. Passivo: ${pv(s.pas[0])} por nível${L?' (agora '+pv(s.pas[0]*L)+')':''}.</p>
<ul class="mil">${s.tiers.map((t,i)=>`<li class="${T>i?'ok':''}" style="--t:${TIERC[i+1]}"><b>Nível ${i*3+4}</b> ${esc(t)}</li>`).join('')}</ul>
<p class="st">${why}</p></div></div>`}
function renderWard(){const sf=Object.keys(STAFFS).filter(k=>S.own.includes(k)),ar=Object.keys(ARTS).filter(k=>S.own.includes(k));
$('pWard').innerHTML=`<h4 class="wh">Cajados</h4><div class="ward gearw">${sf.map(k=>gearCard('staff',k,STAFFS[k])).join('')}</div><h4 class="wh">Artefatos</h4>${ar.length?`<div class="ward gearw">${ar.map(k=>gearCard('art',k,ARTS[k])).join('')}</div>`:'<p class="ghint">Nenhum artefato ainda. O Empório, no noroeste de Massayo, vende artefatos que dão poder elemental ao Orbe arcano.</p>'}<h4 class="wh">Roupas</h4><div class="ward">${OKEYS.filter(k=>!OUTFITS[k].hide||S.nec).map(k=>{const o=OUTFITS[k],own=S.outfits.includes(k),on=S.outfit===k;
return `<div class="oc${on?' on':''}${own?'':' lk'}" style="--c:${o.c}"><img src="${o.img}" alt="${esc(o.n)}"><b>${esc(o.n)}</b><p>${esc(o.bonus)}</p>${own?`<button class="${on?'ghost ':''}sm" data-act="wear" data-k="${k}" ${on?'disabled':''}>${on?'Vestindo':'Vestir'}</button>`:`<p><b style="color:var(--dim)">Bloqueada</b><br>${esc(o.lock)}</p>`}</div>`}).join('')}</div>`}
function renderGame(){$('pGame').innerHTML=`<div class="gopt"><button data-act="save">${savedMsg>performance.now()?'Jogo salvo':'Salvar agora'}</button><p>O jogo também salva sozinho a cada 20 segundos, ao subir de nível e ao abrir este menu. Espaço ${slotI+1}. ${acct?`Conta ${esc(acct.nome)}: a cópia na nuvem vai a cada 2 minutos${cloudOk?' (último envio às '+new Date(cloudOk).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+')':''}.`:'Jogando offline: o save fica só neste aparelho. Entre numa conta na tela de título para guardar na nuvem.'}</p>
<button class="ghost" id="gSound" data-act="sound">Som: ${muted?'desligado':'ligado'}</button>${standalone?'':`<button class="ghost" id="gFull" data-act="full">${isFull()?'Sair da tela cheia':'Tela cheia'}</button>`}${touchMode&&!padOn?'':`<button class="ghost" data-act="mira">Habilidades: ${quick?'lançar ao apertar':'segurar para mirar'}</button>`}<button class="ghost" data-act="ovol">Volume dos efeitos: ${Math.round(OPC.vol*100)}%</button><button class="ghost" data-act="otre">Tremor da tela: ${OPC.tre?'ligado':'desligado'}</button><button class="ghost" data-act="ofx">Efeitos: ${OPC.fx?'completos':'reduzidos'}</button><button class="ghost" data-act="title">Voltar ao título</button>
<div class="difs"><b>Dificuldade</b><div>${Object.entries(DIFS).map(([k,o])=>`<button class="${S.dif===k?'':'ghost'}" data-act="dif" data-d="${k}">${o.n}</button>`).join('')}</div><p>${esc(DF().d)}</p></div>
<dl class="help">${padOn?PHELP():touchMode?'<dt>Joystick</dt><dd>Encoste o dedo na metade esquerda</dd><dt>Ataque</dt><dd>Segure para atacar o monstro mais perto; arraste o dedo para mirar</dd><dt>Esquiva</dt><dd>Rolamento curto na direção do joystick, invulnerável por um instante</dd><dt>Habilidades</dt><dd>Segure para ver o alcance, arraste para mirar e solte para lançar. Sem arrastar, mira sozinho</dd><dt>Minimapa</dt><dd>Toque para abrir o mapa inteiro</dd><dt>Missões</dt><dd>Toque na lista de objetivos, embaixo das barras, para ver os detalhes</dd><dt>Água e Comer</dt><dd>Botões abaixo das barras de vida e mana</dd>':'<dt>WASD</dt><dd>Andar</dd><dt>Clique</dt><dd>Ataque básico (segure); mira no mouse e mostra o alcance</dd><dt>Shift · botão direito</dt><dd>Esquiva: rolamento curto na direção em que você anda (parado, para longe do perigo), invulnerável por um instante. Sem mana; recarrega em 1 s</dd><dt>Q E R F</dt><dd>'+(quick?'Lança na hora, mirando no mouse':'Segure para ver o alcance e mirar com o mouse, solte para lançar. Clique também lança; botão direito ou Esc cancela a mira')+' (Espaço também usa o F)</dd><dt>M</dt><dd>Mapa e guia de onde achar cada monstro</dd><dt>L</dt><dd>Missões em andamento</dd><dt>B · V</dt><dd>Beber água · Comer</dd><dt>Z · X</dt><dd>Poção de vida · Poção de mana</dd><dt>Espaço</dt><dd>Interagir (perto de portas, quadros e água)</dd><dt>Tab · K · C</dt><dd>Menu · Habilidades · Status</dd>'}<dt>Marca vermelha</dt><dd>Golpe chegando: o monstro pisca e marca o chão. Saia de cima ou esquive; depois do golpe ele fica parado um instante</dd></dl></div>`}
$('gm').addEventListener('click',e=>{const t=e.target.closest('[data-tab],[data-act],[data-s],.nd');if(!t)return;if(t.dataset.s){gearAct(t);renderWard();return}
if(t.dataset.tab){tab=t.dataset.tab;renderMenu();return}
if(t.classList.contains('nd')){sel=t.dataset.id;tv='det';renderTree();return}
const a=t.dataset.act;
if(a==='close')closeMenu();
else if(a==='dif'){if(DIFS[t.dataset.d]&&S.dif!==t.dataset.d){S.dif=t.dataset.d;recompute();save();banner('Dificuldade: '+DF().n,'Vale para os monstros que aparecerem daqui em diante')}renderGame()}
else if(a==='qguide'){setGuide(t.dataset.m);hudInfo();renderQuest()}
else if(a==='ovol'){OPC.vol=OPC.vol>=1?0:Math.round((OPC.vol+.25)*100)/100;opcSave();tone(600,900,.08,'triangle',.04);renderGame()}
else if(a==='otre'){OPC.tre=OPC.tre?0:1;opcSave();renderGame()}
else if(a==='ofx'){OPC.fx=OPC.fx?0:1;opcSave();renderGame()}
else if(a==='mira'){quick=!quick;try{localStorage.setItem('maguinho-mira',quick?'1':'0')}catch(e){}renderGame()}
else if(a==='attr'&&S.attrPts>0){S.attr[t.dataset.k]++;S.attrPts--;recompute();renderStatus();tone(600,900,.08,'triangle',.03)}
else if(a==='attrReset'){for(const k in S.attr){S.attrPts+=S.attr[k];S.attr[k]=0}recompute();renderStatus()}
else if(a==='up'){const s=SKM[sel];if(canUp(s)){const L=lv(s.id)+1;S.sk[s.id]=L;S.skillPts--;tone(500,1400,.35,'triangle',.05);
 if(L===1&&!s.root){const i=S.eq.indexOf(null);if(i>=0)S.eq[i]=s.id;banner('Nova habilidade: '+s.n,i>=0?'Equipada no '+SLOTK[i]:'Equipe nos detalhes da habilidade')}
 else if(L>1&&tierOf(L)>tierOf(L-1))banner(s.n+': '+TIERN[tierOf(L)],s.tiers[tierOf(L)-1]);recompute();renderTree()}}
else if(a==='eq'){const i=+t.dataset.i,j=S.eq.indexOf(sel);if(j===i)S.eq[i]=null;else{if(j>=0)S.eq[j]=S.eq[i];S.eq[i]=sel}recompute();renderTree()}
else if(a==='back'){tv='map';renderTree()}
else if(a==='treeReset'){if(!t.classList.contains('sure')){t.classList.add('sure');t.textContent='Confirmar?';return}for(const id in S.sk)S.skillPts+=S.sk[id]-(id==='base'?1:0);S.sk={base:1};S.eq=[null,null,null,null];cd={};recompute();renderTree()}
else if(a==='wear'){S.outfit=t.dataset.k;recompute();renderWard();tone(700,1100,.15,'triangle',.04)}
else if(a==='save'){const ok=save();savedMsg=ok?performance.now()+1500:0;renderGame();if(!ok)$('pGame').querySelector('[data-act=save]').textContent='Não deu para salvar'}
else if(a==='sound'){setMute(!muted);audio()}
else if(a==='full'){goFull(t=>{closeMenu();banner('Tela cheia indisponível',t)})}
else if(a==='title')toTitle();
refreshDot()});
$('gm').addEventListener('keydown',e=>{const n=e.target.closest&&e.target.closest('.nd');if(n&&(e.key==='Enter'||e.key===' ')){e.preventDefault();sel=n.dataset.id;tv='det';renderTree();const b=document.querySelector('[data-act=up]');if(b)b.focus()}});
$('mbtn').onclick=()=>openMenu();$('qtrack').onclick=()=>openMenu('quest');
$('tSound').onclick=()=>{setMute(!muted);audio()};
// tela cheia: só funciona onde o navegador deixa (iPhone não deixa; lá o jeito é instalar pela tela inicial)
const isFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
const inFrame=(()=>{try{return window.self!==window.top}catch(e){return true}})(),standalone=matchMedia('(display-mode: fullscreen),(display-mode: standalone)').matches||navigator.standalone||!!window.Capacitor;
function fullMsg(){return /iPhone|iPod/.test(navigator.userAgent)?'O iPhone não deixa páginas ficarem em tela cheia. Abra o jogo no Safari e use Compartilhar → Adicionar à Tela de Início: assim ele abre sem a barra do navegador.':inFrame?'Esta página não permite tela cheia. Abra o site do jogo direto no navegador e use Adicionar à tela inicial.':'O navegador recusou a tela cheia. Use o menu do navegador → Adicionar à tela inicial para jogar sem a barra.'}
function goFull(show){const d=document.documentElement,f=d.requestFullscreen||d.webkitRequestFullscreen;if(isFull()){(document.exitFullscreen||document.webkitExitFullscreen).call(document);return}
 const fail=()=>{if(show)show(fullMsg())};if(!f){fail();return}
 try{const r=f.call(d,{navigationUI:'hide'});(r&&r.then?r:Promise.resolve()).then(()=>{try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})}catch(e){}setTimeout(fit,300)}).catch(fail)}catch(e){fail()}}
const tHint=t=>{$('tHint').textContent=t;$('tHint').hidden=false};
$('tFull').onclick=()=>goFull(tHint);if(standalone)$('tFull').hidden=true;
for(const ev of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(ev,()=>{const t=isFull()?'Sair da tela cheia':'Tela cheia';$('tFull').textContent=t;const g=$('gFull');if(g)g.textContent=t;setTimeout(fit,200)});
// ================= interiores: guilda, empório, hospedaria, biblioteca e torre em ruínas =================
// Cada interior fica desenhado no bg, numa faixa abaixo do mapa (y > WH), no seu próprio retângulo. Só se entra pela porta.
// p.room guarda a chave do interior (guild, loja, inn, bib, torre); a câmera fica presa no retângulo e o resto vira breu.
const RY=WH+18,ROOMS={
 guild:{r:GR,n:'Guilda de Aventureiros',out:[806,422]},
 loja:{r:{x:560,y:RY,w:300,h:200},n:'Empório do Velho Tibúrcio',out:[612,422]},
 inn:{r:{x:920,y:RY,w:300,h:200},n:'Hospedaria Maré Mansa',out:[612,632]},
 bib:{r:{x:-300,y:RY,w:300,h:200},n:'Biblioteca de Massayo',out:[850,334]},
 torre:{r:{x:1280,y:RY,w:300,h:200},n:'Ruínas da torre de Ladislau',out:[TWR.x+40,TWR.y-58],dk:.5}};
for(const k in ROOMS){const q=ROOMS[k],r=q.r;Object.assign(q,{k,F:r.y+52,DX:r.x+r.w/2,furn:[],npc:[],spots:[],lights:[]})}
const RM=()=>ROOMS[p.room]||ROOMS.guild;
const rmk=(w,h,f)=>{const c=mk(w,h);f(c.getContext('2d'));return c};
function radd(Q,img,x,y,sw,sh,k){const o={img,x,y,k:'g-'+k};props.push(o);Q.furn.push(o);if(sw)solids.push({x:x-sw/2,y:y-sh,w:sw,h:sh});return o}
const RGBC={};const rgb=c=>RGBC[c]||(RGBC[c]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)));
// pinta o retângulo inteiro do interior (piso, parede do fundo, paredes dos lados e da frente com a porta) de uma vez, com ImageData
function hall(Q,floor,wall){const {x:X,y:Y,w:Wd,h:Hd}=Q.r,F=Q.F,DX=Q.DX,b=bg.getContext('2d'),im=b.createImageData(Wd,Hd),D=im.data;
 for(let j=0;j<Hd;j++)for(let i=0;i<Wd;i++){const x=X+i,y=Y+j;let c;
  if(i<8||i>=Wd-8)c=(i===7||i===Wd-8)&&y>=F?'#4a2f1d':'#2e1f16';
  else if(j>=Hd-8)c=Math.abs(x-DX)<14?(j<Hd-6?'#e9d9a8':'#c8b27a'):j===Hd-8?'#4a2f1d':'#2e1f16';
  else if(y<F)c=wall(x,y,y-Y,F-y);else c=floor(x,y,y-F);
  const v=rgb(c),k=(j*Wd+i)*4;D[k]=v[0];D[k+1]=v[1];D[k+2]=v[2];D[k+3]=255}
 b.setTransform(1,0,0,1,0,0);b.putImageData(im,X+OX,Y+OY);b.setTransform(1,0,0,1,OX,OY);
 const P=(x,y,w,h,c)=>{b.fillStyle=c;b.fillRect(x,y,w,h)};
 P(DX-16,Y+Hd-10,2,10,'#3a2416');P(DX+14,Y+Hd-10,2,10,'#3a2416');P(DX-11,Y+Hd-18,22,8,'#6b3a2a');for(let x=DX-10;x<DX+11;x+=2)P(x,Y+Hd-17,1,6,'#8a4f3a');
 solids.push({x:X,y:Y,w:Wd,h:F-Y+2},{x:X,y:Y,w:10,h:Hd},{x:X+Wd-10,y:Y,w:10,h:Hd},{x:X,y:Y+Hd-8,w:DX-14-X,h:8},{x:DX+14,y:Y+Hd-8,w:X+Wd-DX-14,h:8});return P}
// pisos e paredes
const flWood=(a,b2)=>(x,y,dy)=>{const row=dy/6|0,j=(row*37)%29,seam=dy%6===0,joint=(x+j*3)%42===0;return seam||joint?'#4e3220':hash2(x>>1,y)<.05?'#6e4729':row%2?a:b2};
const flTile=(a,b2,ln)=>(x,y,dy)=>{const tx=(x>>3),ty=(dy>>3);return x%8===0||dy%8===0?ln:(tx+ty)%2?a:hash2(x>>1,y>>1)<.06?ln:b2};
const wlPlank=(c1,c2,trim)=>(x,y,dy,up)=>up<=9?(up===9?'#a47a52':up<=2?'#2e1c10':'#5c3b1e'):dy<5?(dy<2?'#2a1d14':'#4a2f1d'):x%16===0?c2:hash2(x>>2,y>>2)<.1?c2:c1;
const wlStone=(c1,c2,m)=>(x,y,dy,up)=>{if(dy<5)return dy<2?'#1c1520':'#2e2636';const r=dy/7|0,mort=dy%7===0||(x+(r%2)*9)%18===0;return mort?m:hash2(x>>2,y>>2)<.15?c2:c1};
// ---- móveis em pixel ----
function shelfImg(w,h,sd,dark){return rmk(w,h,q=>{q.fillStyle=dark?'#2a1a10':'#3a2416';q.fillRect(0,0,w,h);q.fillStyle=dark?'#4a2f1d':'#5c3b1e';q.fillRect(2,2,w-4,h-4);
 const rows=Math.max(1,(h-4)/9|0);for(let r=0;r<rows;r++){q.fillStyle=dark?'#2a1a10':'#3a2416';q.fillRect(2,10+r*9,w-4,2);let x=3;while(x<w-4){const k=(sd*7+x*13+r*31)%11,bw=k%3?2:3,bh=7-((k+r)%3);if(k===5){x+=3;continue}
  q.fillStyle=['#8a1c1c','#1c4f8a','#2b8a3e','#c9a227','#6b4a2b','#5f3dc4','#a5552a','#495057'][(k+r*3+sd)%8];q.fillRect(x,3+r*9+(7-bh),bw,bh);q.fillStyle='#ffffff30';q.fillRect(x,3+r*9+(7-bh),1,bh);x+=bw+((k%4)?0:1)}}})}
const deskImg=(w,c1,c2)=>rmk(w,16,q=>{q.fillStyle='#2e1c10';q.fillRect(1,6,w-2,10);q.fillStyle=c1;q.fillRect(0,4,w,6);q.fillStyle=c2;q.fillRect(0,4,w,1);q.fillStyle='#3a2416';q.fillRect(2,10,2,6);q.fillRect(w-4,10,2,6)});
const candle=(q,x,y)=>{q.fillStyle='#f1e3c4';q.fillRect(x,y,2,4);q.fillStyle='#ffd43b';q.fillRect(x,y-2,2,2);q.fillStyle='#fff3bf';q.fillRect(x,y-2,1,1)};
const BARREL=rmk(10,12,q=>{q.fillStyle='#7a4f2a';q.fillRect(0,1,10,11);q.fillStyle='#9c6b3d';q.fillRect(1,0,8,12);q.fillStyle='#3a2416';q.fillRect(0,3,10,1);q.fillRect(0,9,10,1)});
const TABLE=rmk(26,18,q=>{q.fillStyle='#3a2416';q.fillRect(11,8,4,10);q.fillStyle='#6b4a2b';q.beginPath();q.ellipse(13,7,13,6,0,0,7);q.fill();q.fillStyle='#8d6440';q.beginPath();q.ellipse(13,6,12,4.5,0,0,7);q.fill();q.fillStyle='#c9a227';q.fillRect(6,3,3,3);q.fillStyle='#fff3bf';q.fillRect(6,3,3,1);q.fillStyle='#a47a52';q.fillRect(17,4,4,3)});
const STOOL=rmk(8,7,q=>{q.fillStyle='#3a2416';q.fillRect(1,3,1,4);q.fillRect(6,3,1,4);q.fillStyle='#8d6440';q.fillRect(0,1,8,3);q.fillStyle='#a47a52';q.fillRect(0,1,8,1)});
// ---- gente dos interiores: roupas novas recoloridas e acessórios (espada, escudo, arco, cajado...) desenhados por cima ----
Object.assign(VARS,{16:[4,(h,s,v)=>RED(h,s)?[212,.12,Math.min(1,v*1.25)]:null],17:[1,(h,s,v)=>h>=60&&h<=170&&s>.2?[195,s*.35,Math.min(1,v*1.25)]:null],18:[4,(h,s,v)=>RED(h,s)?[150,s*.5,v*.38]:null],
 19:[0,(h,s,v)=>h>=18&&h<=40&&s>.75&&v>.7?[95,s*.7,v*.8]:null],20:[0,(h,s,v)=>h>=18&&h<=40&&s>.75&&v>.7?[268,s*.6,v*.7]:null],21:[4,(h,s,v)=>RED(h,s)?[28,s*.55,v*.6]:null],22:[3,(h,s,v)=>h>=190&&h<=250&&s>.2?[22,s*.55,v*.8]:null],
 23:[0,(h,s,v)=>h>=18&&h<=40&&s>.75&&v>.7?[205,s*.8,v*.85]:null],24:[1,(h,s,v)=>h>=60&&h<=170&&s>.2?[285,s*.55,v*.8]:null],25:[2,(h,s,v)=>h>=250&&h<=320&&s>.2?[8,s*.9,v*.9]:null]});
function vGear(v,d,im){const h=im.height,g=v.gear,P=(x,y,w,hh,c)=>{cx.fillStyle=c;cx.fillRect(x,y,w,hh)},back=d==='u';
 if(g==='espada'||g==='guerreiro'){P(5,-12,1,8,'#ced4da');P(5,-12,1,1,'#fff');P(4,-13,3,1,'#c9a227');P(5,-15,1,2,'#6b4a2b')}
 if(g==='guerreiro'){if(back){P(-4,-h+9,8,9,'#1c4f8a');P(-3,-h+10,6,7,'#2f6fb3');P(-1,-h+12,2,3,'#ffd43b')}else{P(-10,-17,5,8,'#3a2416');P(-9,-16,3,6,'#1c4f8a');P(-8,-14,1,2,'#ffd43b')}}
 if(g==='arco'){for(let i=0;i<13;i++){const x=(back?0:-7)+Math.round(Math.sin(i/12*Math.PI)*3);P(x,-h+7+i,1,1,'#8d6440')}P(back?2:-5,-h+7,1,13,'#e9ecef')}
 if(g==='cajado'){P(7,-h+3,1,h-3,'#6b4a2b');P(6,-h+1,3,3,v.gem||'#74c0fc');P(6,-h+1,1,1,'#fff')}
 if(g==='adaga'){P(-6,-11,1,4,'#ced4da');P(-7,-12,3,1,'#495057')}
 if(g==='viola'&&!back){P(-3,-13,7,6,'#8a4f2a');P(-2,-12,5,4,'#a5552a');P(0,-11,1,1,'#2a1a10');P(3,-19,1,7,'#5c3b1e');P(3,-20,2,1,'#3a2416')}
 if(g==='livro'&&!back){P(-6,-14,5,4,'#8a1c1c');P(-5,-14,3,1,'#f3e4c3')}
 if(g==='avental'&&!back){P(-3,-13,6,8,'#f1e3c4');P(-3,-13,6,1,'#c9b48f')}}
// a Capitã Iracema: armadura de placas, capa vermelha, tabardo azul da guilda e a espada na cintura (desenho novo, 18×28)
const CAPI=spr(["......oooooo......",".....oHHhhHHo.....","....oHHhHHHHHo....","....oHhHHHHHHo....","....oHSHHHHSHo....","....oHSSSSSSHo....","....oSoSSSSoSo....","....oSSSSSSrSo....",".....oSSssSSoHo...","......oossooHho...",
 "..ooWWWoYYoWWWHo..",".oCWMMMoBBoMMMHHo.",".oCmMMmoBYoMmmHCo.",".oCoomoBBYBomooCo.",".oCoSoBBYBBBoSoCo.",".oCoSoBBBBBBoSoCo.",".ocoSoyYYYYyoSoco.",".ocooobBBMBboYYYo.",".occoobBBMBbooMoo.","..ocoobBBBBbo.Mo..","..ocoobbBbbbo.Mo..","..oocobbobbbo.oo..",
 "....ooLLooLLo.....","....oLLLooLLLo....","....oLLloolLLo....","....oLLloolLLo....","....ollloollllo...",".....oooo.oooo...."],
 {o:'#1a1016',H:'#2b2230',h:'#5a4a62',S:'#c98a5a',s:'#9a5f3a',r:'#e8b48a',W:'#e6ecf2',M:'#a9b4c2',m:'#646f82',B:'#2f6fb3',b:'#1c4072',Y:'#f2c14e',y:'#a8742a',C:'#b0343c',c:'#6e1f2c',L:'#6b4528',l:'#3a2418'});
function rnpc(Q,o){o.room=Q.k;Q.npc.push(o);WHO[o.id]=[o.nm,o.col];return o}
function npcTalk(v){if(v.f){v.f();return}
 if(v.first&&v.lore&&!S.lore[v.lore]&&(!v.need||v.need())){play(v.first.map(t=>Array.isArray(t)?t:[v.id,t]),()=>learn(v.lore));return}
 const pool=S.hero&&v.htk?v.htk:v.tk;v.li=((v.li??R()*pool.length|0)+1)%pool.length;const t=pool[v.li];play(Array.isArray(t)?t:[[v.id,t]])}
// ================= diário do aventureiro: livros, pistas, páginas e conversas =================
const LORE=[
// livros da biblioteca (estantes)
{id:'b_fund',c:'livro',t:'Crônica da fundação de Massayo',o:'Uma estante da biblioteca',x:['"Massayo nasceu de pescadores e salineiros que ergueram casas de taipa entre o mar e a lagoa."','"Os antigos diziam maçayó: o que tapa o alagadiço. Do nome do brejo veio o nome da vila."','"O primeiro senhor da terra foi Dom Teotônio, que fincou a paliçada no ano em que os mortos andaram."']},
{id:'b_teo',c:'livro',t:'Dom Teotônio, o Senhor das Runas',o:'Uma estante da biblioteca',x:['"Avô do atual Dom Aurélio, Teotônio partiu moço para estudar nas academias arcanas de além-mar."','"Voltou mestre das runas de selagem, coisa rara nas Alagoas. Dizia que magia boa é a que tranca, não a que queima."','"Foi o único em toda a província a dominar o Selo das Sete Voltas, que prende uma alma sem matá-la."']},
{id:'b_lad',c:'livro',t:'Ladislau do Jaraguá',o:'Uma estante da biblioteca',x:['"Nascido no porto do Jaraguá, Ladislau lia aos três anos e conjurava aos nove. Ganhou de presente a velha torre do nordeste."','"Prodígio e vaidoso, tinha um só medo: morrer. Gastou a vida tentando escrever o fim da morte."','"Ladislau virou necromante: chamava os ossos do cemitério e os fantasmas da cripta para lutar por ele."','"De seus estudos nasceu o Grimório das Marés Mortas, que nenhum mago decente deveria abrir."']},
{id:'b_noite',c:'livro',t:'A Noite dos Mortos Andantes',o:'Uma estante da biblioteca',x:['"Há sessenta anos, os mortos do cemitério se levantaram e bateram nas portas de Massayo."','"Não era castigo do céu: era Ladislau, testando no povo a sua magia de voltar da cova."','"Dom Teotônio subiu sozinho à torre. Desceu ao amanhecer, de cabelo branco, e nunca mais falou daquela noite."']},
{id:'b_selo',c:'livro',t:'Tratado dos selos de alma',o:'Uma estante da biblioteca',x:['"Um selo de alma não mata: prende. O espírito selado se esconde no objeto que mais amou em vida: um anel, um cajado, um livro."','"Quem toca o objeto e lê o que nele está escrito abre uma porta por dentro."','"Por isso a regra mais antiga dos magos: nunca leia em voz alta um grimório selado."']},
{id:'b_frag',c:'livro',t:'O selo partido',o:'Uma estante da biblioteca',x:['"Para que ninguém abrisse a torre, Dom Teotônio partiu a chave do selo em fragmentos e os espalhou."','"Um deles, contam os caçadores, foi engolido pelo Ogro do covil ao sul, que gosta de pedra brilhante."','"O selo também escondia a torre dos olhos do povo: por sessenta anos, ninguém viu torre nenhuma no nordeste, e ela virou conto de avó."','"Sem a chave inteira, o selo racha com o tempo. Quando a magia enfraquece, a torre volta a aparecer. E por rachadura pequena passa gente pequena."']},
{id:'b_guilda',c:'livro',t:'Livro de registros da Guilda',o:'Uma estante da biblioteca',x:['"Amaro Cavalcante, mago, ranque B. Bom de fogo, ruim de paciência. Fala em ser o maior mago das Alagoas."','"Última anotação, com a letra da Capitã Iracema: saiu sozinho para investigar as luzes roxas na torre. Não voltou."','"Recompensa da guilda para quem trouxer notícias: em aberto."']},
{id:'b_cordel',c:'livro',t:'Cordel do mago que não queria morrer',o:'Uma estante da biblioteca',x:['"Lá na torre do nordeste / morava um mago vaidoso / que de medo do coveiro / ficou ruim e ambicioso."','"Mas Dom Teotônio veio / com sete voltas de runa / e trancou o tal Ladislau / sem ouro e sem fortuna."','"Cuidado, menino curioso / com livro velho e fechado: / quem lê o que não devia / acaba sendo lido ao lado."']},
{id:'b_bichos',c:'livro',t:'Bestiário de bolso do Seu Bartolomeu',o:'Uma estante da biblioteca',x:['"Slime não tem osso, mas tem raiva. Brota das poças de lodo do pântano a leste."','"Morcego dorme de dia nas cavernas do paredão e sai em bando quando escurece."','"Lobo só caça à noite. Fogo espanta, tocha salva."']},
{id:'b_atlas',c:'livro',t:'Atlas das Alagoas',o:'Uma estante da biblioteca',x:['"Entre o mar de águas mornas e as lagoas Mundaú e Manguaba fica a terra de Massayo."','"Ao norte, o paredão de pedra e suas cavernas. A leste, o rio e o pântano. A oeste, o cemitério velho."','"No canto nordeste, só mato. (Na margem, a lápis, letra nova: a torre apareceu de novo este ano.)"']},
{id:'b_estrelas',c:'livro',t:'As constelações arcanas',o:'Uma estante da biblioteca',x:['"Todo mago carrega um céu por dentro. No centro, o Orbe arcano; em volta, as estrelas do fogo, do gelo e do raio."','"Quem acende uma estrela nova aprende um poder. Quem acende todas, dizem, conversa com o céu."']},
{id:'b_receitas',c:'livro',t:'Receitas da Maré Mansa',o:'Uma estante da biblioteca',x:['"Sururu ao coco: lave bem o sururu, refogue no coentro e na cebola, e só depois o leite de coco."','"Na margem, a letra da Dona Socorro: o Amaro comia dois pratos. Disse que ia pagar quando voltasse da torre."']},
// pistas dos interiores
{id:'p_teo',c:'pista',t:'O retrato de Dom Teotônio',o:'Na biblioteca',x:['Um homem de cabelo branco, de bengala de runas na mão. Na moldura, gravado: "O que se tranca com amor não se abre com vaidade."']},
{id:'p_recibo',c:'pista',t:'O recibo do Empório',o:'Com o Velho Tibúrcio, no Empório',x:['Recibo do Empório: "Uma lente de ler runas apagadas, um pé de cabra e duas velas de sebo. Comprador: Amaro Cavalcante. Pago em núcleos de cristal."']},
{id:'p_quarto',c:'pista',t:'O bilhete do quarto 3',o:'Na hospedaria',x:['Preso na porta do quarto 3, um bilhete amassado:','"Dona Socorro, guarde minhas coisas. Vou até a torre ver essas luzes. Se for o que eu penso, volto rico e famoso. Pago o sururu na volta. Amaro."']},
{id:'p_grim',c:'pista',t:'O Grimório das Marés Mortas',o:'Nas ruínas da torre',x:['O livro está aberto, mas as páginas estão em branco. Quando você chega perto, letras roxas sobem do papel como fumaça:','"Leitor... todo leitor é uma porta. Abra-se para mim."','Você fecha o livro depressa. O couro está quente, como se respirasse.']},
{id:'p_mochila',c:'pista',t:'A mochila de Amaro',o:'Nas ruínas da torre',x:['Uma mochila de couro com a insígnia da guilda, ranque B. Dentro: a lente de ler runas, duas velas pela metade e um pé de cabra torto.','Ele entrou pela rachadura do selo. Foi a lente que leu o grimório para ele. Ao lado, o cajado velho de Amaro, largado: ele trocou pelo cajado de Ladislau.']},
{id:'p_marcas',c:'pista',t:'Riscos na parede',o:'Nas ruínas da torre',x:['Riscados na pedra, com a ponta de alguma coisa, centenas de vezes:','"EU NÃO SOU ELE. EU NÃO SOU ELE. MEU NOME É AMARO."']},
{id:'p_lad',c:'pista',t:'O retrato de Ladislau',o:'Nas ruínas da torre',x:['O quadro de um homem jovem de olhos fundos, com o porto do Jaraguá ao fundo. Alguém arranhou o rosto dele com raiva.','Embaixo, uma placa de bronze: "Ladislau do Jaraguá, que não aceitou o fim."']},
// páginas do diário de Amaro, espalhadas pelo mundo
{id:'pg1',c:'pagina',t:'Página 1 do diário de Amaro',o:'Na beira do Pântano dos Slimes',x:['"Dia 1. A capitã não me deixou ir. Fui assim mesmo. As luzes roxas vêm da torre, tenho certeza. Daqui do pântano dá para ver."']},
{id:'pg2',c:'pagina',t:'Página 2 do diário de Amaro',o:'Perto das Cavernas dos Morcegos',x:['"Dia 3. Contornei o paredão. O selo da torre está rachado no pé da escada: dá para passar de lado, se a gente prender a respiração."']},
{id:'pg3',c:'pagina',t:'Página 3 do diário de Amaro',o:'No Cemitério Velho',x:['"Dia 5. Toda vez que a torre brilha, as covas daqui se mexem. É a mesma magia. O livro da biblioteca tinha razão."']},
{id:'pg4',c:'pagina',t:'Página 4 do diário de Amaro',o:'No Bosque dos Cogumelos',x:['"Dia 7. Entrei. Tem um livro aberto no meio da sala, e as letras só aparecem com a lente. Ele sabia o meu nome antes de eu dizer."']},
{id:'pg5',c:'pagina',t:'Página 5 do diário de Amaro',o:'Na Mata dos Lobos',x:['"Dia 9. Leio toda noite. Achei o cajado e o amuleto dele num baú e coloquei os dois. Ouço uma voz velha que me promete o que eu quiser. Acho que já não quero ir embora."']},
{id:'pg6',c:'pagina',t:'Última página do diário de Amaro',o:'Nas ruínas da torre',x:['"Dia... não sei. Ele diz que eu sou o corpo e ele é o nome. Às vezes eu acordo com as mãos brilhando roxo."','"Se alguém achar isto: o mago da torre não sou eu. Não me mate. Me tire daqui."']},
// conversas que ficam anotadas
{id:'r_ira',c:'relato',t:'A Capitã Iracema sobre Amaro',o:'Converse com a Capitã Iracema',x:['Amaro é o mago mais talentoso que a guilda já registrou, e o mais teimoso. A capitã proibiu a ida dele à torre. Ele foi mesmo assim.']},
{id:'r_cic',c:'relato',t:'Cícero, o parceiro de Amaro',o:'Converse com os aventureiros da guilda',x:['Cícero Machado fez dupla com Amaro por cinco anos. Conta que, nas últimas semanas, Amaro só falava de um livro "que ensina a não morrer".']},
{id:'r_cant',c:'relato',t:'A moda do Zé Cantador',o:'Ouça o violeiro da hospedaria',x:['Na hospedaria, o Zé Cantador canta que Dom Teotônio não matou Ladislau: só trancou. "Quem tranca guarda, e o que se guarda um dia volta."']},
{id:'r_bene',c:'relato',t:'Dona Benedita lembra de Amaro',o:'Converse com a bibliotecária',x:['A bibliotecária conta que Amaro passou dias lendo o tratado dos selos de alma e o livro de Ladislau, e saiu sem devolver a lente de leitura que pegou emprestada.']},
{id:'r_aur',c:'relato',t:'Dom Aurélio e o avô',o:'Converse com Dom Aurélio na vila',x:['Dom Aurélio guarda a bengala de runas do avô, Dom Teotônio. Diz que o velho, já no leito de morte, repetia: "o selo aguenta enquanto ninguém ler o livro".']}];
const LOREM=Object.fromEntries(LORE.map(l=>[l.id,l])),LCAT={livro:'Livros da biblioteca',pista:'Pistas',pagina:'Páginas do diário de Amaro',relato:'Conversas'},LCC={livro:'#e9d9a8',pista:'#ffd43b',pagina:'#d0bfff',relato:'#8ce99a'};
function learn(id){if(!S.lore||S.lore[id]||!LOREM[id])return;S.lore[id]=1;const L=LOREM[id],n=LORE.filter(q=>q.c===L.c&&S.lore[q.id]).length,t=LORE.filter(q=>q.c===L.c).length;
 banner('Anotado no diário: '+L.t,LCAT[L.c]+' '+n+'/'+t+' · Menu > Diário');tone(900,1300,.15,'triangle',.04);achCheck();save()}
function readLore(id,who){const L=LOREM[id];if(!L)return;WHO.lv=[who||L.t,LCC[L.c]];play(L.x.map(t=>['lv',t]),()=>learn(id))}
// páginas do diário de Amaro espalhadas pelo mapa: brilham no chão até alguém pegar
const PAGES=[{id:'pg1',x:1312,y:500},{id:'pg2',x:470,y:-96},{id:'pg3',x:-24,y:540},{id:'pg4',x:30,y:-24},{id:'pg5',x:40,y:1040}];
function pageSpot(){for(const q of PAGES)if(!S.lore[q.id]&&dist(p.x,p.y,q.x,q.y)<16)return{n:'Página',a:'Ler a página rasgada',f:()=>readLore(q.id)};return null}
function drawPages(){for(const q of PAGES){if(S.lore[q.id]||!vis(q.x,q.y,10))continue;const b=Math.sin(time*3+q.x)*1|0;cx.fillStyle='#0005';cx.fillRect(q.x-3,q.y+1,7,1);
 cx.fillStyle='#f3e4c3';cx.fillRect(q.x-3,q.y-5+b,6,6);cx.fillStyle='#c9b48f';cx.fillRect(q.x+2,q.y-5+b,1,6);cx.fillStyle='#6b4a2b';cx.fillRect(q.x-2,q.y-3+b,4,1);cx.fillRect(q.x-2,q.y-1+b,3,1);
 const k=(time*.8+q.x*.01)%1;cx.globalAlpha=(1-k)*.8;cx.strokeStyle='#d0bfff';cx.lineWidth=1;cx.beginPath();cx.ellipse(q.x,q.y-2,3+k*7,2+k*4,0,0,7);cx.stroke();cx.globalAlpha=1;
 if((time*2+q.y|0)%3===0){cx.fillStyle='#fff';cx.fillRect(q.x+3,q.y-8+b,1,1)}}}
// ================= conquistas: marcos do jogador, com prêmio =================
// p: progresso [atual, meta]; r: prêmio (g moedas, sk pontos de habilidade, at pontos de atributo, it [item, qtd])
const nLore=c=>LORE.filter(q=>q.c===c&&S.lore[q.id]).length,tLore=c=>LORE.filter(q=>q.c===c).length;
const ACH=[
{id:'abate1',n:'Primeira vitória',d:'Derrote o seu primeiro monstro.',p:()=>[S.kills,1],r:{g:10}},
{id:'guilda',n:'Nome no livro',d:'Registre-se na Guilda de Aventureiros.',p:()=>[S.story>=2?1:0,1],r:{g:30}},
{id:'abate100',n:'Caçador de Massayo',d:'Derrote 100 monstros.',p:()=>[S.kills,100],r:{it:['pv1',3]}},
{id:'abate500',n:'Terror da mata',d:'Derrote 500 monstros.',p:()=>[S.kills,500],r:{sk:1}},
{id:'nivel10',n:'Aprendiz não mais',d:'Chegue ao nível 10.',p:()=>[S.lvl,10],r:{g:200}},
{id:'nivel20',n:'Mago de verdade',d:'Chegue ao nível 20.',p:()=>[S.lvl,20],r:{at:2}},
{id:'ogro',n:'Barriga do Ogro',d:'Derrote o Ogro do covil e recupere o fragmento do selo.',p:()=>[S.bosses.ogre?1:0,1],r:{g:250}},
{id:'heroi',n:'Herói das Alagoas',d:'Arranque Ladislau do corpo de Amaro.',p:()=>[S.hero?1:0,1],r:{sk:2}},
{id:'ritual',n:'Quem tranca guarda',d:'Derrote Ladislau 3 vezes.',p:()=>[S.bosses.lich,3],r:{g:1500}},
{id:'ranqueC',n:'Ranque C',d:'Alcance o ranque C na guilda.',p:()=>[rankOf(S.gp),3],r:{g:150}},
{id:'ranqueA',n:'Ranque A',d:'Alcance o ranque A na guilda.',p:()=>[rankOf(S.gp),5],r:{sk:1}},
{id:'missoes',n:'Mão na massa',d:'Conclua 10 missões da guilda.',p:()=>[S.qd,10],r:{g:200}},
{id:'vizinho',n:'Bom vizinho',d:'Atenda 5 pedidos dos moradores.',p:()=>[NQ.filter(q=>nqS(q.id)&&nqS(q.id).s===2).length,5],r:{it:['cuscuz',3]}},
{id:'leitor',n:'Rato de biblioteca',d:'Leia 6 livros da biblioteca.',p:()=>[nLore('livro'),6],r:{at:1}},
{id:'sabio',n:'Biblioteca inteira',d:'Leia todos os livros da biblioteca.',p:()=>[nLore('livro'),tLore('livro')],r:{sk:1}},
{id:'paginas',n:'Nas pegadas de Amaro',d:'Ache todas as páginas do diário de Amaro.',p:()=>[nLore('pagina'),tLore('pagina')],r:{g:400}},
{id:'misterio',n:'Investigador',d:'Encontre todas as pistas e ouça todas as conversas sobre o caso.',p:()=>[nLore('pista')+nLore('relato'),tLore('pista')+tLore('relato')],r:{it:['pm2',3]}},
{id:'bestiario',n:'Conheço essa fera',d:'Veja todas as criaturas do bestiário.',p:()=>[Object.keys(S.bs).length,Object.keys(BINFO).length],r:{g:300}},
{id:'explorar',n:'Pé na estrada',d:'Visite todos os habitats em volta de Massayo.',p:()=>[Object.keys(S.zv).length,ZONES.length+NZONES.length],r:{g:150}},
{id:'coruja',n:'Coruja',d:'Esteja fora da muralha à meia-noite.',p:()=>[S.ach.coruja?1:0,1],r:{it:['tocha',3]}},
{id:'casa',n:'Lar, doce lar',d:'Compre a casa de Massayo.',p:()=>[S.house,1],r:{it:['tapioca',5]}},
{id:'rico',n:'Bolso cheio',d:'Junte 3000 moedas.',p:()=>[S.gold,3000],r:{at:1}}];
const ACHM=Object.fromEntries(ACH.map(a=>[a.id,a]));
const rwTxt=r=>[r.g?r.g+' moedas':'',r.sk?'+'+r.sk+' ponto'+(r.sk>1?'s':'')+' de habilidade':'',r.at?'+'+r.at+' ponto'+(r.at>1?'s':'')+' de atributo':'',r.it?r.it[1]+' × '+ITEMS[r.it[0]].n:''].filter(Boolean).join(' · ');
let achT=0;
function achGive(a){S.ach[a.id]=1;const r=a.r;if(r.g)ganha(r.g);if(r.sk)S.skillPts+=r.sk;if(r.at)S.attrPts+=r.at;if(r.it)addItem(r.it[0],r.it[1]);banner('Conquista: '+a.n,'Prêmio: '+rwTxt(r));tone(660,1320,.35,'triangle',.06);setTimeout(()=>tone(990,1980,.3,'triangle',.05),160);hudInfo();refreshDot()}
function achCheck(){if(!S||!S.ach||state==='title')return;for(const a of ACH){if(S.ach[a.id])continue;const [c,m]=a.p();if(c>=m)achGive(a)}}
function achTick(dt){achT-=dt;if(achT>0)return;achT=1;if(!p.room){const z=zoneAt(p.x,p.y)||NZONES.find(q=>zd(q,p.x,p.y)<1);if(z&&!S.zv[z.n])S.zv[z.n]=1;
 if(!S.ach.coruja&&!inTown(p.x,p.y)&&(S.clk%1440)<30&&!p.dead)achGive(ACHM.coruja)}achCheck()}
// ================= salão da guilda (o primeiro interior) =================
const GX=GR.x,GY=GR.y,GW=GR.w,GH=GR.h,GF=GY+52,GDX=GX+GW/2; // GF: onde começa o piso; GDX: meio da porta
const RFURN=ROOMS.guild.furn;let roomT=0;
function buildRoom(){const b=bg.getContext('2d');b.setTransform(1,0,0,1,OX,OY);const P=(x,y,w,h,c)=>{b.fillStyle=c;b.fillRect(x,y,w,h)};
 P(WX0,WH,CW,RH,'#07060a');
 for(let y=GF;y<GY+GH-8;y++){const row=(y-GF)/6|0,j=(row*37)%29;for(let x=GX+8;x<GX+GW-8;x++){const seam=(y-GF)%6===0,joint=(x-GX+j*3)%42===0;b.fillStyle=seam||joint?'#4e3220':(row%2?'#80542f':'#8a5c35');if(!seam&&!joint&&hash2(x>>1,y)<.05)b.fillStyle='#6e4729';b.fillRect(x,y,1,1)}}
 // parede do fundo: pedra, rodapé de madeira e viga
 for(let y=GY;y<GF;y++)for(let x=GX;x<GX+GW;x++){const r=(y-GY)/7|0,mortar=(y-GY)%7===0||(x+(r%2)*9)%18===0;let c=mortar?'#4e453f':hash2(x>>2,y>>2)<.15?'#776b61':'#6d6259';if(y<GY+5)c=y<GY+2?'#2a1d14':'#4a2f1d';if(y>=GF-9)c=y===GF-9?'#a47a52':y>=GF-2?'#2e1c10':'#5c3b1e';b.fillStyle=c;b.fillRect(x,y,1,1)}
 for(let x=GX+20;x<GX+GW-10;x+=46){P(x,GY,4,GF-GY-9,'#3a2416');P(x,GY,1,GF-GY-9,'#5c3b1e')}
 // paredes dos lados e da frente (com a porta)
 for(const x0 of [GX,GX+GW-8]){P(x0,GY,8,GH,'#2e1f16');P(x0+(x0===GX?7:0),GF,1,GH-52,'#4a2f1d')}
 P(GX,GY+GH-8,GW,8,'#2e1f16');P(GX,GY+GH-8,GW,1,'#4a2f1d');P(GDX-14,GY+GH-8,28,8,'#c8b27a');P(GDX-14,GY+GH-8,28,2,'#e9d9a8');P(GDX-16,GY+GH-10,2,10,'#3a2416');P(GDX+14,GY+GH-10,2,10,'#3a2416');
 P(GDX-11,GY+GH-18,22,8,'#6b3a2a');for(let x=GDX-10;x<GDX+11;x+=2)P(x,GY+GH-17,1,6,'#8a4f3a');
 // tapete
 const tx=GDX-26,ty=GY+96;P(tx,ty,52,84,'#c9a227');P(tx+2,ty+2,48,80,'#7a1f1f');P(tx+5,ty+5,42,74,'#8a2a22');for(let y=ty+9;y<ty+78;y+=10)for(let x=tx+9;x<tx+46;x+=10){P(x+2,y,2,1,'#c9a227');P(x+1,y+1,4,1,'#c9a227');P(x+2,y+2,2,1,'#c9a227')}
 // janela, quadro de missões, estandarte, mural dos ranques, lareira
 const win=x=>{P(x-1,GY+10,18,17,'#3a2416');P(x,GY+11,16,15,'#ffe8a8');P(x,GY+11,16,6,'#fff3bf');P(x+7,GY+11,2,15,'#3a2416');P(x,GY+17,16,2,'#3a2416');P(x-2,GY+26,20,2,'#5c3b1e')};win(GX+40);
 P(GX+76,GY+9,40,26,'#3a2416');P(GX+78,GY+11,36,22,'#a0703f');for(const [x,y,c] of [[81,13,'#f3e4c3'],[89,15,'#fff3bf'],[98,12,'#f3e4c3'],[106,15,'#ffe8cc'],[83,22,'#fff3bf'],[93,23,'#f3e4c3'],[103,22,'#ffe8cc']]){P(GX+x,GY+y,6,7,c);P(GX+x+2,GY+y,2,1,'#c92a2a');P(GX+x+1,GY+y+3,4,1,'#8a7f72');P(GX+x+1,GY+y+5,3,1,'#8a7f72')}
 P(GDX-10,GY+5,20,2,'#3a2416');P(GDX-9,GY+7,18,26,'#1c4f8a');P(GDX-9,GY+7,2,26,'#2b5c8a');for(let i=0;i<5;i++)P(GDX-9+i*2,GY+33+i,18-i*4,1,'#1c4f8a');P(GDX-5,GY+12,10,9,'#c92a2a');P(GDX-4,GY+21,8,2,'#c92a2a');P(GDX-3,GY+23,6,1,'#c92a2a');P(GDX-1,GY+13,2,8,'#ffd43b');P(GDX-3,GY+15,6,2,'#ffd43b');
 P(GX+186,GY+11,30,22,'#5c3b1e');P(GX+188,GY+13,26,18,'#2b2118');RANKC.forEach((c,i)=>{P(GX+190+(i%4)*6,GY+15+(i/4|0)*8,4,5,c)});
 P(GX+234,GY+6,40,GF-GY-6,'#5c5650');for(let y=GY+6;y<GF;y+=5)for(let x=GX+234+((y/5|0)%2)*4;x<GX+274;x+=8)P(x,y,7,4,'#6f6860');P(GX+232,GY+16,44,4,'#3a2416');P(GX+242,GY+26,24,GF-GY-26,'#1a120c');P(GX+244,GF-4,20,4,'#2a1d14');
 // móveis com profundidade: viram props (o mago passa na frente e atrás) e travam o caminho
 const F=(w,h,f)=>{const c=mk(w,h);f(c.getContext('2d'));return c},add=(img,x,y,sw,sh,k)=>{const o={img,x,y,k:'g-'+k};props.push(o);RFURN.push(o);solids.push({x:x-sw/2,y:y-sh,w:sw,h:sh})};
 add(F(24,40,q=>{q.fillStyle='#3a2416';q.fillRect(0,0,24,40);q.fillStyle='#5c3b1e';q.fillRect(2,2,20,36);for(let r=0;r<4;r++){q.fillStyle='#3a2416';q.fillRect(2,10+r*9,20,2);for(let i=0;i<9;i++){q.fillStyle=['#8a1c1c','#1c4f8a','#2b8a3e','#c9a227','#6b4a2b','#5f3dc4'][(i+r*2)%6];q.fillRect(3+i*2,3+r*9,2,7-((i+r)%3))}}}),GX+22,GF+4,22,6,'estante');
 add(F(14,24,q=>{q.fillStyle='#3a2416';q.fillRect(6,8,2,16);q.fillRect(3,22,8,2);q.fillStyle='#5c3b1e';q.fillRect(1,5,12,5);q.fillStyle='#f3e4c3';q.fillRect(1,2,6,4);q.fillRect(7,2,6,4);q.fillStyle='#8a7f72';q.fillRect(2,3,4,1);q.fillRect(8,3,4,1);q.fillRect(2,4,3,1);q.fillStyle='#c92a2a';q.fillRect(7,2,1,6)}),GX+46,GF+26,8,4,'atril');
 add(F(36,20,q=>{q.fillStyle='#3a2416';q.fillRect(2,8,3,12);q.fillRect(31,8,3,12);q.fillStyle='#6b4a2b';q.fillRect(0,6,36,5);q.fillStyle='#8d6440';q.fillRect(0,6,36,1);for(const [x,c,h] of [[3,'#ff6b6b',5],[8,'#4dabf7',4],[13,'#69db7c',6],[19,'#b197fc',4],[25,'#ffd43b',5]]){q.fillStyle='#e9ecef';q.fillRect(x,6-h,3,h);q.fillStyle=c;q.fillRect(x,8-h,3,h-2)}q.fillStyle='#868e96';q.fillRect(29,2,5,4)}),GX+40,GY+128,34,6,'alquimia');
 add(F(20,16,q=>{q.fillStyle='#212529';q.beginPath();q.ellipse(10,10,9,6,0,0,7);q.fill();q.fillStyle='#343a40';q.fillRect(2,6,16,2);q.fillStyle='#2b8a3e';q.beginPath();q.ellipse(10,6,7,2,0,0,7);q.fill();q.fillStyle='#ff6b1a';q.fillRect(6,14,8,2)}),GX+24,GY+150,16,6,'caldeirao');
 add(F(90,20,q=>{q.fillStyle='#4a2f1d';q.fillRect(0,4,90,16);q.fillStyle='#6b4a2b';q.fillRect(0,4,90,4);q.fillStyle='#8d6440';q.fillRect(0,4,90,1);q.fillStyle='#3a2416';for(let x=10;x<90;x+=20)q.fillRect(x,8,1,12);q.fillStyle='#ffd43b';q.fillRect(14,2,3,2);q.fillRect(16,1,2,1);q.fillStyle='#e9ecef';q.fillRect(60,1,10,3);q.fillStyle='#8a7f72';q.fillRect(61,2,8,1);q.fillStyle='#66d9e8';q.fillRect(40,1,2,3);q.fillStyle='#9775fa';q.fillRect(44,2,2,2)}),GX+246,GY+94,88,10,'balcao');
 const table=F(26,18,q=>{q.fillStyle='#3a2416';q.fillRect(11,8,4,10);q.fillStyle='#6b4a2b';q.beginPath();q.ellipse(13,7,13,6,0,0,7);q.fill();q.fillStyle='#8d6440';q.beginPath();q.ellipse(13,6,12,4.5,0,0,7);q.fill();q.fillStyle='#c9a227';q.fillRect(6,3,3,3);q.fillStyle='#fff3bf';q.fillRect(6,3,3,1);q.fillStyle='#a47a52';q.fillRect(17,4,4,3)});
 add(table,GX+110,GY+150,22,6,'mesa');add(table,GX+196,GY+164,22,6,'mesa');
 const barrel=F(10,12,q=>{q.fillStyle='#7a4f2a';q.fillRect(0,1,10,11);q.fillStyle='#9c6b3d';q.fillRect(1,0,8,12);q.fillStyle='#3a2416';q.fillRect(0,3,10,1);q.fillRect(0,9,10,1)});
 add(barrel,GX+280,GY+150,8,4,'barril');add(barrel,GX+272,GY+160,8,4,'barril');add(barrel,GX+282,GY+170,8,4,'barril');
 // mesa de guerra da capitã, com o mapa de Massayo aberto
 add(F(34,18,q=>{q.fillStyle='#3a2416';q.fillRect(3,9,3,9);q.fillRect(28,9,3,9);q.fillStyle='#6b4a2b';q.fillRect(0,5,34,6);q.fillStyle='#8d6440';q.fillRect(0,5,34,1);q.fillStyle='#e9d9a8';q.fillRect(4,2,26,6);q.fillStyle='#c9b48f';q.fillRect(4,7,26,1);
  q.fillStyle='#4dabf7';q.fillRect(20,3,2,4);q.fillStyle='#2b8a3e';q.fillRect(7,3,6,2);q.fillStyle='#8a1c1c';q.fillRect(26,2,2,2);q.fillStyle='#212529';q.fillRect(14,4,2,2);q.fillStyle='#ffd43b';q.fillRect(10,2,1,3)}),GX+150,GY+76,32,6,'mesa-guerra');
 // paredes como sólidos
 solids.push({x:GX,y:GY,w:GW,h:GF-GY+2},{x:GX,y:GY,w:10,h:GH},{x:GX+GW-10,y:GY,w:10,h:GH},{x:GX,y:GY+GH-8,w:GDX-14-GX,h:8},{x:GDX+14,y:GY+GH-8,w:GX+GW-GDX-14,h:8})}
buildRoom();
{const Q=ROOMS.guild;
 Q.spots.push({x:GX+96,y:GF+8,a:'Ver o quadro de missões',f:()=>openGuild('board')},{x:GX+201,y:GF+8,a:'Ver os ranques',f:()=>openGuild('rank')},{x:GX+40,y:GY+136,a:'Usar a bancada de alquimia',f:()=>openGuild('alch')},{x:GX+46,y:GF+32,a:'Ler o bestiário',f:()=>openMap('best')},
  {x:GX+246,y:GY+104,a:'Falar com a Quitéria (balcão)',f:()=>openGuild('counter')},{x:GX+254,y:GF+10,a:'Aquecer-se na lareira',f:()=>{say(p.x,p.y-24,'que quentinho…','#ffa94d');S.son=Math.min(100,S.son+2);survHud()}},
  {x:GX+150,y:GY+84,a:'Olhar o mapa da mesa de guerra',f:()=>play([['n','No mapa de Massayo, a capitã marcou com alfinete vermelho a torre a nordeste. Ao lado, escrito a carvão: "Amaro: dia 9 sem notícia".']])});
 rnpc(Q,{id:'qt',nm:'Quitéria, escrivã da guilda',sh:'Quitéria',n:13,col:'#a5d8ff',x:GX+246,y:GY+82,dir:'d',a:'Falar com a Quitéria (balcão)',f:()=>openGuild('counter')});
 rnpc(Q,{id:'ir',nm:'Capitã Iracema, mestra da guilda',sh:'Capitã Iracema',n:'cap',im:CAPI,col:'#74c0fc',x:GX+164,y:GY+96,a:'Falar com a Capitã Iracema',lore:'r_ira',need:()=>S.story>=2,
  first:['Você quer saber do Amaro? Então escute, que eu só conto uma vez.','Talento ele tinha de sobra. Juízo, não. Eu proibi a ida dele à torre, e ele foi mesmo assim, de madrugada, sem avisar ninguém.','Comecei a contar os dias no mapa da mesa. Se você achar qualquer coisa dele, uma página, um bilhete, me traga. Ninguém da minha guilda fica para trás.'],
  tk:['Postura, aventureiro. Monstro sente medo de longe.','Ranque não se compra no balcão: se ganha no quadro de missões.','Pegue missões do seu tamanho. Um ranque acima, no máximo. Coragem demais enche cemitério.','A biblioteca aqui do lado tem o livro de registros da guilda. Inclusive o do Amaro.','Tem página do diário do Amaro espalhada por aí. Os bichos arrastam tudo o que acham.'],
  htk:['O Amaro está se recuperando aqui na guilda. Graças a você, o mapa da mesa ficou sem alfinete vermelho.','Você trouxe de volta um dos meus. Enquanto eu for capitã, aqui é a sua casa.','O espírito de Ladislau se esconde no círculo da torre. Se for chamar ele de novo, vá preparado.']});
 rnpc(Q,{id:'lia',nm:'Lia, espadachim de ranque C',sh:'Lia',n:14,col:'#63e6be',x:GX+96,y:GY+152,dir:'r',gear:'espada',a:'Conversar com Lia',tk:['Os slimes não aparecem do nada, sabia? Eles brotam dos poços de lodo do pântano. Fique longe das poças se não quiser ser cercado.','Cogumelo que anda nasce nos anéis de cogumelo do bosque roxo. Se vir um anel brilhando, prepare a área.','A Capitã me promoveu ao ranque C mês passado. Ainda estou comemorando.','De noite eu não saio da muralha sem uma tocha. Aprendi do jeito difícil.']});
 rnpc(Q,{id:'barto',nm:'Bartô, arqueiro de ranque D',sh:'Bartô',n:15,col:'#8ce99a',x:GX+212,y:GY+166,dir:'l',gear:'arco',a:'Conversar com Bartô',tk:['Os morcegos dormem nas cavernas do paredão, ao norte. De dia só uns poucos vigiam as bocas. De noite… saem todos de uma vez.','Os lobos fazem toca debaixo das pedras da mata a sudoeste. Vi as tocas de longe: ossos pra todo lado.','A cripta do cemitério fica escura de dia. Quando o sol cai, é dela que saem os fantasmas.','Anoto tudo no bestiário ali do atril. Mate o bastante de uma criatura e você aprende onde bater.','Achei um papel rasgado perto das cavernas, com a letra do Amaro. O vento levou antes que eu lesse. Deve estar por lá ainda.']});
 rnpc(Q,{id:'cic',nm:'Cícero Machado, guerreiro de ranque B',sh:'Cícero',n:16,col:'#ced4da',x:GX+120,y:GY+112,dir:'d',gear:'guerreiro',a:'Conversar com Cícero',lore:'r_cic',need:()=>S.story>=2,
  first:['Cinco anos fazendo dupla com o Amaro. Eu no escudo, ele no fogo. Ninguém derrubava a gente.','Nas últimas semanas ele mudou. Só falava de um livro que "ensina a não morrer". Passava a noite na biblioteca.','Se ele estiver vivo, está naquela torre. E se não for mais ele lá dentro... eu não sei se consigo levantar o escudo contra o meu parceiro.'],
  tk:['Escudo na frente, mago atrás. É assim que se volta inteiro.','O Ogro do covil investe em linha reta. Sai de lado e ele dá com a cara na pedra.','Ranque B não é só força. É saber a hora de voltar para casa.'],htk:['Você trouxe o Amaro de volta. Eu devo a minha vida a você, mago. Literalmente: era a vida do meu parceiro.','O Amaro ainda acorda de noite falando sozinho. Mas acorda como ele mesmo. Isso basta.']});
 rnpc(Q,{id:'graca',nm:'Graça, curandeira de ranque D',sh:'Graça',n:17,col:'#fff3bf',x:GX+184,y:GY+166,dir:'r',gear:'cajado',gem:'#fff3bf',a:'Conversar com Graça',tk:['Aroeira fecha ferida, flor-da-lua devolve a mana. A bancada de alquimia está aí do lado, não tem desculpa.','Poção boa é poção tomada antes de precisar. Depois é tarde.','Já curei a Capitã três vezes. Ela diz que foi arranhão. Não foi.'],htk:['Cuidei do Amaro a semana toda. O corpo sara rápido. A cabeça demora mais.']});
 rnpc(Q,{id:'zuza',nm:'Zuza, batedor de ranque E',sh:'Zuza',n:18,col:'#69db7c',x:GX+268,y:GY+136,dir:'l',gear:'adaga',a:'Conversar com Zuza',tk:['Psiu. Dizem que o Velho Tibúrcio vendeu umas coisas estranhas pro Amaro antes dele sumir. Pergunte lá no Empório.','A Dona Socorro guardou o quarto do Amaro na hospedaria. Ninguém mexe lá desde então.','Na biblioteca tem um retrato do Dom Teotônio que dá arrepio. Parece que o velho olha pra gente.','Fantasma não gosta de luz. Mas também não gosta de gente. Então...'],htk:['Eu sabia que o Amaro estava vivo! Apostei dez moedas com o Bartô. Ele ainda não pagou.']});
 rnpc(Q,{id:'tonico',nm:'Tonico, novato de ranque F',sh:'Tonico',n:19,col:'#a9e34b',x:GX+124,y:GY+152,dir:'l',gear:'espada',a:'Conversar com Tonico',tk:['Também sou ranque F! A gente devia formar uma dupla. Eu seguro a espada... de madeira, mas seguro.','A Capitã me olhou feio só porque eu chamei ela de "tia". Nunca mais.','Um dia vou ter o meu nome no mural dos ranques. Você vai ver!'],htk:['Você é o meu herói! Quer dizer... depois da Capitã. Não conta pra ela.']});
 rnpc(Q,{id:'amaro',nm:'Amaro Cavalcante, mago de ranque B',sh:'Amaro',n:20,col:'#d0bfff',x:GX+64,y:GY+170,dir:'r',gear:'cajado',gem:'#9775fa',a:'Conversar com Amaro',cond:()=>S.hero,
  tk:['Eu li o que não devia. Achei que era mais esperto que o livro. Não era.','Lembro de pedaços: a voz dele, as mãos brilhando, o cemitério tremendo. E da sua magia batendo no escudo. Obrigado.','A Capitã me deu bronca por três dias seguidos. Eu mereci cada palavra.','Se for ao círculo da torre chamar Ladislau, não escute o que ele diz. Ele sabe mentir com a nossa voz.','Se estudar o grimório, use só as invocações. Ossos e fantasmas obedecem a quem chama. A última página, nunca.']})}
function drawGuild(){const t=time,fx=GX+254,fy=GF-6;
 for(let i=0;i<7;i++){const k=(t*1.6+i/7)%1,x=fx-8+((i*5)%16)+Math.sin(t*6+i)*1.5,y=fy-k*16;cx.fillStyle=k<.3?'#fff3bf':k<.6?'#ffd43b':'#ff6b1a';cx.globalAlpha=1-k;cx.fillRect(x|0,y|0,k<.5?3:2,k<.5?3:2)}cx.globalAlpha=1;cx.fillStyle='#3a2416';cx.fillRect(fx-9,fy+1,18,2);
 for(let i=0;i<3;i++){const k=(t*.8+i/3)%1;cx.fillStyle='#8ce99a';cx.globalAlpha=1-k;cx.fillRect(GX+21+i*3,GY+141-k*8|0,1,1)}cx.globalAlpha=1;
 if(S.bosses.ogre){const x=GX+246,y=GY+30;cx.fillStyle='#3a2416';cx.fillRect(x-1,y-2,18,3);cx.fillStyle='#ffd43b';cx.fillRect(x,y-8,3,6);cx.fillRect(x+13,y-8,3,6);cx.fillStyle='#e9c46a';cx.fillRect(x+1,y-11,2,3);cx.fillRect(x+14,y-11,2,3)}
 if(S.bosses.lich){const x=GX+134,y=GY+14;cx.fillStyle='#2b1d4a';cx.fillRect(x,y,8,10);cx.fillStyle='#b197fc';cx.fillRect(x+1,y+1,6,8);cx.fillStyle='#ffd43b';cx.fillRect(x+3,y+3,2,4)}
 if(!S.hero&&S.story>=2&&(t*2|0)%2){cx.fillStyle='#e03131';cx.fillRect(GX+163,GY+71,2,2)}}
ROOMS.guild.draw=drawGuild;
// ================= Empório do Velho Tibúrcio =================
{const Q=ROOMS.loja,{x:X,y:Y,w:Wd,h:Hd}=Q.r,F=Q.F,P=hall(Q,flTile('#9c5a3c','#a8653f','#6e3b26'),wlPlank('#5a4632','#4a3826'));
 // prateleira de cajados na parede e o letreiro
 P(X+14,Y+12,120,30,'#3a2416');P(X+16,Y+14,116,26,'#2a1d14');for(let i=0;i<9;i++){const x=X+22+i*12,c=['#8d6440','#5c3b1e','#c9a227','#495057','#3b5bdb'][i%5],g=['#74c0fc','#ff6b6b','#ffd43b','#b197fc','#69db7c'][i%5];P(x,Y+18,2,20,c);P(x-1,Y+16,4,3,g);P(x-1,Y+16,1,1,'#fff')}
 P(X+156,Y+8,64,14,'#5c3b1e');P(X+158,Y+10,60,10,'#c9a227');b2txt(X+188,Y+18,'EMPÓRIO','#3a2416');
 for(const x of [X+236,X+262])win2(P,x,Y+10);
 // balcão, vitrine de artefatos, bola de cristal, barris e caixote
 radd(Q,rmk(120,20,q=>{q.fillStyle='#4a2f1d';q.fillRect(0,4,120,16);q.fillStyle='#6b4a2b';q.fillRect(0,4,120,4);q.fillStyle='#8d6440';q.fillRect(0,4,120,1);q.fillStyle='#3a2416';for(let x=12;x<120;x+=24)q.fillRect(x,8,1,12);
  q.fillStyle='#ffd43b';q.fillRect(20,1,4,3);q.fillRect(26,2,3,2);q.fillStyle='#868e96';q.fillRect(56,0,8,4);q.fillStyle='#ced4da';q.fillRect(55,0,10,1);q.fillStyle='#e9d9a8';q.fillRect(90,1,10,3);q.fillStyle='#8a7f72';q.fillRect(91,2,8,1)}),X+150,F+46,118,10,'balcao-loja');
 radd(Q,rmk(44,22,q=>{q.fillStyle='#3a2416';q.fillRect(0,6,44,16);q.fillStyle='#a5d8ff55';q.fillRect(2,0,40,10);q.fillStyle='#e7f5ff';q.fillRect(2,0,40,1);q.fillStyle='#5c3b1e';q.fillRect(0,9,44,3);
  for(const [x,c] of [[8,'#ff6b6b'],[18,'#74c0fc'],[28,'#ffe066'],[37,'#d0bfff']]){q.fillStyle=c;q.fillRect(x-2,4,4,4);q.fillStyle='#fff';q.fillRect(x-2,4,1,1)}}),X+50,F+92,42,8,'vitrine');
 radd(Q,rmk(14,22,q=>{q.fillStyle='#3a2416';q.fillRect(5,10,4,12);q.fillRect(2,20,10,2);q.fillStyle='#9775fa';q.beginPath();q.arc(7,6,6,0,7);q.fill();q.fillStyle='#d0bfff';q.fillRect(4,2,3,3);q.fillStyle='#fff';q.fillRect(4,2,1,1)}),X+250,F+96,8,4,'bola-cristal');
 radd(Q,BARREL,X+28,F+130,8,4,'barril');radd(Q,BARREL,X+38,F+136,8,4,'barril');radd(Q,rmk(14,12,q=>{q.fillStyle='#8d6440';q.fillRect(0,0,14,12);q.fillStyle='#6b4a2b';q.fillRect(0,0,14,1);q.fillRect(0,11,14,1);q.fillRect(0,0,1,12);q.fillRect(13,0,1,12);q.fillRect(1,5,12,1)}),X+270,F+136,12,4,'caixote');
 Q.lights.push({x:X+250,y:F+86,r:22,c:'#9775fa'},{x:X+50,y:F+80,r:18});
 Q.spots.push({x:X+150,y:F+56,a:'Ver os cajados no balcão',f:()=>{stab='staff';openShop()}},{x:X+50,y:F+100,a:'Ver a vitrine de artefatos',f:()=>{stab='art';openShop()}},
  {x:X+250,y:F+104,a:'Olhar a bola de cristal',f:()=>play([['n',S.hero?'Na bola de cristal, uma luz roxa pisca no círculo da torre, paciente como quem espera.':'Na bola de cristal, por um instante, você vê um rapaz de túnica roxa lendo um livro no escuro. Ele levanta os olhos e sorri com a boca de outra pessoa.']])});
 rnpc(Q,{id:'tib',nm:'Velho Tibúrcio, dono do Empório',sh:'Tibúrcio',n:21,col:'#d0bfff',x:X+150,y:F+30,dir:'d',a:'Falar com o Velho Tibúrcio',lore:'p_recibo',need:()=>S.story>=2,
  first:['O Amaro? Ah, freguês bom, pagava em núcleo de cristal. Deixe ver... guardei o recibo da última compra dele.',['n','Tibúrcio tira um papel amarelado da gaveta.'],'Uma lente de ler runas apagadas. Coisa fina, de antes do Dom Teotônio. Eu perguntei para que ele queria. Ele só riu e disse "para ler o que ninguém lê".','Se eu soubesse, não tinha vendido.'],
  tk:['Cajado bom é como sapato: tem que caber na mão de quem usa.','Artefato é coisa séria. Um de cada vez no peito, senão a magia briga com ela mesma.','Quando o ranque sobe, a vitrine abre. Regra da casa, e regra da Capitã.','Tenho cajado de carvalho, de cristal, rúnico... e um estelar que eu nem sei de onde veio.'],
  htk:['O Herói de Massayo no meu Empório! Vou pendurar um retrato seu atrás do balcão.','Joguei fora todas as lentes de ler runas que sobraram. Nunca mais vendo uma.']})}
ROOMS.loja.draw=()=>{const Q=ROOMS.loja,{x:X}=Q.r;if((time*3|0)%4===0){cx.fillStyle='#fff';cx.fillRect(X+246,Q.F+76,1,1)}};
// ================= Hospedaria Maré Mansa =================
{const Q=ROOMS.inn,{x:X,y:Y,w:Wd,h:Hd}=Q.r,F=Q.F,P=hall(Q,flWood('#80542f','#8a5c35'),(x,y,dy,up)=>up<=9?(up===9?'#a47a52':up<=2?'#2e1c10':'#5c3b1e'):dy<5?(dy<2?'#2a1d14':'#4a2f1d'):(x%40<4)?'#5c3b1e':hash2(x>>2,y>>2)<.08?'#c9b896':'#d8c9a8');
 // lareira, escada para os quartos, porta do quarto 3, prateleira de garrafas e o quadro de peixe
 P(X+132,Y+4,40,F-Y-4,'#5c5650');for(let y=Y+4;y<F;y+=5)for(let x=X+132+((y/5|0)%2)*4;x<X+172;x+=8)P(x,y,7,4,'#6f6860');P(X+140,Y+24,24,F-Y-24,'#1a120c');P(X+142,F-4,20,4,'#2a1d14');
 for(let i=0;i<8;i++){P(X+14+i*6,F-6-i*5,14,3,'#8d6440');P(X+14+i*6,F-6-i*5,14,1,'#a47a52')}P(X+60,Y+8,18,F-Y-8-9,'#3a2416');P(X+62,Y+10,14,F-Y-12-9,'#6b4a2b');P(X+73,Y+26,2,2,'#ffd43b');P(X+63,Y+12,12,6,'#e9d9a8');b2txt(X+69,Y+17,'3','#3a2416');
 P(X+196,Y+12,90,4,'#5c3b1e');P(X+196,Y+24,90,4,'#5c3b1e');for(let i=0;i<14;i++){const c=['#2b8a3e','#8a1c1c','#c9a227','#495057','#a5552a'][i%5];P(X+200+i*6,Y+5+(i%2),3,7-(i%2),c);P(X+200+i*6,Y+17,3,7,['#e9d9a8','#ffd43b','#2b8a3e'][i%3])}
 P(X+94,Y+14,28,14,'#5c3b1e');P(X+96,Y+16,24,10,'#74c0fc');P(X+100,Y+19,14,4,'#adb5bd');P(X+113,Y+20,3,2,'#adb5bd');P(X+102,Y+20,1,1,'#212529');
 radd(Q,rmk(96,20,q=>{q.fillStyle='#4a2f1d';q.fillRect(0,4,96,16);q.fillStyle='#6b4a2b';q.fillRect(0,4,96,4);q.fillStyle='#8d6440';q.fillRect(0,4,96,1);q.fillStyle='#3a2416';for(let x=12;x<96;x+=24)q.fillRect(x,8,1,12);
  for(const x of [10,30,62,80]){q.fillStyle='#e9ecef';q.fillRect(x,0,3,4);q.fillStyle='#c9a227';q.fillRect(x,1,3,2)}}),X+240,F+40,94,10,'balcao-bar');
 for(const [x,y] of [[X+70,F+80],[X+150,F+96],[X+92,F+126]]){radd(Q,TABLE,x,y,22,6,'mesa');radd(Q,STOOL,x-16,y+4,6,3,'banco');radd(Q,STOOL,x+16,y+4,6,3,'banco')}
 radd(Q,BARREL,X+276,F+126,8,4,'barril');radd(Q,BARREL,X+266,F+134,8,4,'barril');radd(Q,STOOL,X+30,F+120,6,3,'banco');
 Q.lights.push({x:X+152,y:F-8,r:44,c:'#ff922b'},{x:X+70,y:F+70,r:16},{x:X+150,y:F+86,r:16},{x:X+92,y:F+116,r:16});
 Q.spots.push({x:X+240,y:F+50,a:'Pedir no balcão',f:()=>openPlace('inn')},{x:X+40,y:F+8,a:'Subir para os quartos',f:()=>openPlace('inn')},{x:X+152,y:F+8,a:'Aquecer-se na lareira',f:()=>{say(p.x,p.y-24,'cheirinho de sururu…','#ffa94d');S.son=Math.min(100,S.son+2);survHud()}},
  {x:X+69,y:F+8,a:'Ver a porta do quarto 3',f:()=>S.story>=2?readLore('p_quarto'):play([['n','Uma porta trancada, com o número 3 pintado à mão.']])});
 rnpc(Q,{id:'dam',nm:'Seu Damião, dono da Maré Mansa',sh:'Seu Damião',n:22,col:'#ffa94d',x:X+240,y:F+26,dir:'d',gear:'avental',a:'Falar com Seu Damião',f:()=>openPlace('inn')});
 rnpc(Q,{id:'cant',nm:'Zé Cantador, violeiro',sh:'Zé Cantador',n:23,col:'#74c0fc',x:X+30,y:F+116,dir:'r',gear:'viola',a:'Ouvir o Zé Cantador',lore:'r_cant',
  first:['Senta aí, que eu canto uma moda velha, do tempo do meu avô.','♪ Dom Teotônio subiu a torre / com a bengala de runa na mão / não matou o tal Ladislau / trancou ele no próprio porão ♪','♪ Quem tranca guarda, quem guarda espera / e o que se espera um dia vem / cuidado, moço, com livro velho / que livro velho lê a gente também ♪','Bonita, né? A minha avó dizia que não era moda. Era aviso.'],
  tk:['♪ Ô Massayo de pescador / de sururu e de maré mansa / quem chega aqui de chapéu pontudo / sai daqui com nome e lembrança ♪','Toco xote, baião e martelo agalopado. Só não toco à meia-noite: dá azar.','Essa viola era do meu pai. Ainda tem a marca do dente da cabra do Seu Zé.'],
  htk:['♪ Veio um mago pequenino / de chapéu e de coragem / tirou o moço da torre / e o fantasma da viagem ♪ Já estou compondo a sua, viu?']});
 rnpc(Q,{id:'nena',nm:'Nena, caçadora de ranque C',sh:'Nena',n:25,col:'#ff8787',x:X+150,y:F+90,dir:'d',gear:'arco',a:'Conversar com Nena',tk:['Voltei agora do pântano. Achei um papel boiando perto da margem oeste, com letra de gente estudada. Deixei lá, estava molhado.','O sururu daqui é o melhor das Alagoas. Não conte pra ninguém de Jaraguá.','Lobo grande anda em matilha. Se ouvir mais de um uivo, volte.'],htk:['Bebo à saúde do herói! E do Amaro, que voltou mais magro que vara de pescar.']})}
ROOMS.inn.draw=()=>{const Q=ROOMS.inn,{x:X}=Q.r,fx=X+152,fy=Q.F-6;for(let i=0;i<7;i++){const k=(time*1.6+i/7)%1,x=fx-8+((i*5)%16)+Math.sin(time*6+i)*1.5,y=fy-k*16;cx.fillStyle=k<.3?'#fff3bf':k<.6?'#ffd43b':'#ff6b1a';cx.globalAlpha=1-k;cx.fillRect(x|0,y|0,k<.5?3:2,k<.5?3:2)}cx.globalAlpha=1;
 const c=ROOMS.inn.npc.find(v=>v.id==='cant');if(c&&(time*1.5|0)%3===0){cx.fillStyle='#ffd43b';const k=time*1.5%1;cx.globalAlpha=1-k;cx.fillRect(c.x+6+k*4|0,c.y-30-k*8|0,2,3);cx.fillRect(c.x+8+k*4|0,c.y-31-k*8|0,1,2);cx.globalAlpha=1}};
// ================= Biblioteca de Massayo: estantes que se leem, como nos jogos antigos =================
// Fica no prédio de pedra ao lado da guilda (onde era a 4ª casa do norte). Cada estante guarda um livro do diário.
{const Q=ROOMS.bib,{x:X,y:Y,w:Wd,h:Hd}=Q.r,F=Q.F,P=hall(Q,flTile('#5c3b25','#66432a','#3f2817'),(x,y,dy,up)=>up<=9?(up===9?'#c9a227':up<=2?'#2e1c10':'#4a2f1d'):dy<5?(dy<2?'#2a1d14':'#4a2f1d'):(x%12===0)?'#5a1f24':hash2(x>>2,y>>2)<.1?'#5a1f24':'#6e2a2a');
 const BK=LORE.filter(l=>l.c==='livro').map(l=>l.id);let bi=0;
 // estantes na parede do fundo (4) e o retrato de Dom Teotônio no meio
 for(const x of [X+30,X+78,X+222,X+270]){const sh=shelfImg(40,F-Y-10,bi+3,1);const b=bg.getContext('2d');b.drawImage(sh,x-20,Y+8);Q.spots.push({x,y:F+8,a:'Ler a estante',bk:BK[bi],f:(id=>()=>readLore(id))(BK[bi])});bi++}
 P(X+132,Y+8,36,34,'#c9a227');P(X+134,Y+10,32,30,'#3a2416');P(X+136,Y+12,28,26,'#5c4a3a');P(X+144,Y+15,12,10,'#e0c4a0');P(X+142,Y+13,16,4,'#f1f3f5');P(X+146,Y+18,2,1,'#212529');P(X+152,Y+18,2,1,'#212529');P(X+140,Y+25,20,13,'#1c4f8a');P(X+148,Y+26,4,12,'#ffd43b');P(X+158,Y+22,2,16,'#868e96');P(X+157,Y+20,4,3,'#9775fa');
 Q.spots.push({x:X+150,y:F+8,a:'Olhar o retrato de Dom Teotônio',f:()=>readLore('p_teo')});
 // duas fileiras de estantes no meio do salão (o corredor do centro leva à porta)
 for(const yy of [F+44,F+86])for(const x of [X+44,X+96,X+204,X+256]){const id=BK[bi++];radd(Q,shelfImg(40,30,bi*5),x,yy,40,6,'estante');if(id)Q.spots.push({x,y:yy+8,a:'Ler a estante',bk:id,f:()=>readLore(id)})}
 // mesa da bibliotecária, mesa de leitura com vela e o globo
 radd(Q,rmk(40,18,q=>{q.drawImage(deskImg(40,'#6b4a2b','#8d6440'),0,2);q.fillStyle='#e9d9a8';q.fillRect(6,2,10,4);q.fillStyle='#8a7f72';q.fillRect(7,3,8,1);q.fillStyle='#8a1c1c';q.fillRect(22,1,6,5);q.fillStyle='#1c4f8a';q.fillRect(23,0,6,5);candle(q,33,2)}),X+60,F+128,38,6,'mesa-bib');
 radd(Q,rmk(36,16,q=>{q.drawImage(deskImg(36,'#5c3b1e','#7a5434'),0,0);q.fillStyle='#f3e4c3';q.fillRect(8,1,12,4);q.fillStyle='#c9b48f';q.fillRect(14,1,1,4);candle(q,26,1)}),X+228,F+128,34,6,'mesa-leitura');
 radd(Q,rmk(14,22,q=>{q.fillStyle='#3a2416';q.fillRect(6,12,2,8);q.fillRect(2,20,10,2);q.fillStyle='#c9a227';q.fillRect(1,5,1,8);q.fillStyle='#1c7ed6';q.beginPath();q.arc(7,7,6,0,7);q.fill();q.fillStyle='#51cf66';q.fillRect(3,4,4,3);q.fillRect(8,8,3,3);q.fillStyle='#fff';q.fillRect(4,3,1,1)}),X+272,F+134,8,4,'globo');
 Q.lights.push({x:X+93,y:F+112,r:22},{x:X+254,y:F+114,r:22},{x:X+150,y:F-12,r:26});
 Q.spots.push({x:X+272,y:F+140,a:'Girar o globo',f:()=>play([['n','O globo gira devagar. Alguém desenhou à mão, bem pequenininho, onde fica Massayo: entre o mar e a lagoa.']])});
 rnpc(Q,{id:'bene',nm:'Dona Benedita, bibliotecária',sh:'Dona Benedita',n:24,col:'#e599f7',x:X+60,y:F+120,dir:'d',gear:'livro',a:'Falar com Dona Benedita',lore:'r_bene',need:()=>S.story>=2,
  first:['Psiu, fale baixo. Os livros estão dormindo.','O rapaz da guilda, o Amaro? Passou dias sentado naquela mesa ali. Leu o tratado dos selos de alma de cabo a rabo, e depois o livro do Ladislau.','Levou emprestada a lente de ler runas do Dom Teotônio e nunca devolveu. Se encontrar, me traga. E traga ele também, de orelha puxada.'],
  tk:['Cada estante tem um livro que vale a pena. Chegue perto e leia: o que você aprender fica anotado no seu diário.','O Dom Teotônio doou a biblioteca inteira à vila. Dizia que livro trancado é pior que porta trancada.','Silêncio na biblioteca, por favor. Até para heróis.','Os livros de magia ficam na fileira de cima. Os de receita, onde dá para alcançar.'],
  htk:['O Amaro devolveu a lente. Com um bilhete de desculpas e uma tapioca. Aceitei as duas.']})}
ROOMS.bib.draw=()=>{const Q=ROOMS.bib;for(const s of Q.spots)if(s.bk&&!S.lore[s.bk]&&(time*1.4+s.x*.07)%2<.5){cx.fillStyle='#ffd43b';cx.fillRect(s.x-1,s.y-30,2,2);cx.fillStyle='#fff3bf';cx.fillRect(s.x,s.y-31,1,1)}};
// ================= ruínas da torre de Ladislau =================
{const Q=ROOMS.torre,{x:X,y:Y,w:Wd,h:Hd}=Q.r,F=Q.F,P=hall(Q,(x,y,dy)=>{const cr=hash2(x>>4,y>>4)<.22&&(((x-2*y)%23+23)%23===0||((x+y)%31===0&&hash2(x>>4,y>>4)<.1)),r=Math.hypot(x-(X+150),(y-(F+70))*1.6);
  if(r>54&&r<57||r>40&&r<42)return '#5f3dc4';if(cr)return '#1e1a26';const tx=(x>>4),ty=(dy>>3);return x%16===0||dy%8===0?'#2a2433':(tx+ty)%3?'#4a4458':hash2(tx,ty)<.3?'#3e3a4c':'#544e64'},wlStone('#3a3346','#463e54','#241f2c'));
 // janelas quebradas, o retrato de Ladislau e os riscos na parede
 for(const x of [X+40,X+250]){P(x,Y+10,14,20,'#1a1424');P(x+1,Y+11,12,18,'#2b1d4a');P(x+3,Y+14,2,2,'#e9ecef');P(x+8,Y+20,1,1,'#e9ecef')}
 P(X+76,Y+8,30,36,'#6b4a2b');P(X+78,Y+10,26,32,'#2b2233');P(X+84,Y+14,14,12,'#c9a27a');P(X+82,Y+12,18,5,'#212529');P(X+86,Y+18,2,2,'#5f3dc4');P(X+94,Y+18,2,2,'#5f3dc4');P(X+82,Y+26,18,16,'#5f3dc4');for(let i=0;i<5;i++)P(X+83+i*3,Y+15+i*2,1,6,'#e9ecef');
 for(let i=0;i<9;i++)P(X+196+(i*7)%40,Y+12+(i*5)%30,6,1,'#868e96');
 // atril do grimório no meio do círculo, mochila de Amaro, entulho e estantes tombadas
 radd(Q,rmk(18,26,q=>{q.fillStyle='#2a1d14';q.fillRect(7,10,4,14);q.fillRect(3,23,12,3);q.fillStyle='#3a2416';q.fillRect(1,7,16,5);q.fillStyle='#2b1d4a';q.fillRect(1,2,8,6);q.fillRect(9,2,8,6);q.fillStyle='#b197fc';q.fillRect(2,3,6,1);q.fillRect(10,3,6,1);q.fillRect(2,5,5,1);q.fillRect(10,5,5,1);q.fillStyle='#e599f7';q.fillRect(8,1,2,7)}),X+150,F+72,10,4,'grimorio');
 radd(Q,rmk(14,11,q=>{q.fillStyle='#5c3b1e';q.fillRect(1,2,12,9);q.fillStyle='#7a5434';q.fillRect(2,3,10,5);q.fillStyle='#3a2416';q.fillRect(4,0,6,3);q.fillStyle='#1c4f8a';q.fillRect(5,5,4,3);q.fillStyle='#ffa94d';q.fillRect(6,6,2,1)}),X+66,F+112,12,4,'mochila');
 for(const [x,y,w] of [[X+36,F+40,30],[X+250,F+70,26],[X+220,F+130,22],[X+40,F+136,18]])radd(Q,rmk(w,10,q=>{for(let i=0;i<w;i+=3){q.fillStyle=['#8a83a3','#6b6580','#a49dbd'][i%3];q.fillRect(i,4+(i*7)%4,4,6-(i*7)%4)}}),x,y,w-4,4,'entulho');
 radd(Q,rmk(34,14,q=>{q.fillStyle='#2a1a10';q.fillRect(0,4,34,10);q.fillStyle='#4a2f1d';q.fillRect(1,5,32,8);for(let i=0;i<8;i++){q.fillStyle=['#5f3dc4','#2b1d4a','#495057'][i%3];q.fillRect(3+i*4,1+(i%2),3,4)}}),X+262,F+112,32,6,'estante-caida');
 Q.lights.push({x:X+150,y:F+60,r:46,c:'#9775fa'},{x:X+66,y:F+104,r:14});
 Q.spots.push({x:X+150,y:F+80,a:'Olhar o grimório',f:()=>{if(S.hero&&!S.nec){studyGrimoire();return}if(S.lore.p_grim){play([['n','O grimório continua fechado. Melhor deixar assim.']]);return}WHO.lv=['O Grimório das Marés Mortas',LCC.pista];play([...LOREM.p_grim.x.map(t=>['lv',t]),['mv',S.hero?'Você... o aprendiz. Eu lembro do seu rosto. Volte ao círculo quando quiser morrer.':'Mais um leitor... que delícia. O rapaz já está quase gasto. Venha me ver no círculo, aprendiz.']],()=>learn('p_grim'))}},
  {x:X+66,y:F+120,a:'Revirar a mochila',f:()=>readLore('p_mochila')},{x:X+215,y:F+8,a:'Ler os riscos na parede',f:()=>readLore('p_marcas')},{x:X+91,y:F+8,a:'Olhar o retrato',f:()=>readLore('p_lad')},
  {x:X+84,y:F+124,a:'Pegar o papel no chão',cond:()=>!S.lore.pg6,f:()=>readLore('pg6')},{x:X+250,y:F+12,a:'Pegar o cajado de Ladislau',cond:()=>S.hero&&!S.own.includes('mares'),f:takeStaff})}
ROOMS.torre.draw=()=>{const Q=ROOMS.torre,{x:X}=Q.r;for(let i=0;i<8;i++){const k=(time*.35+i/8)%1,a=i*.785+time*.4;cx.fillStyle=i%2?'#b197fc':'#e599f7';cx.globalAlpha=Math.sin(k*3.14)*.8;cx.fillRect(X+150+Math.cos(a)*44|0,Q.F+70+Math.sin(a)*28-k*14|0,1,1)}cx.globalAlpha=1;
 if(S.hero&&!S.own.includes('mares')){const x=X+250,y=Q.F+4;cx.fillStyle='#2b2233';cx.fillRect(x,y-30,2,30);cx.fillStyle='#1a1424';cx.fillRect(x+1,y-30,1,30);cx.fillStyle='#69db7c';cx.fillRect(x-1,y-35,4,5);cx.fillStyle='#d3f9d8';cx.fillRect(x,y-34,1,1);if((time*3|0)%2){cx.fillStyle='#69db7c';cx.fillRect(x+3,y-38,1,1)}}
 if(S.hero&&!S.nec&&(time*2|0)%2){cx.fillStyle='#69db7c';cx.fillRect(X+149,Q.F+40,2,2)}
 if(!S.lore.pg6){const b=Math.sin(time*3)*1|0;cx.fillStyle='#f3e4c3';cx.fillRect(X+81,Q.F+118+b,6,5);cx.fillStyle='#6b4a2b';cx.fillRect(X+82,Q.F+120+b,4,1)}};
// ---- texto curto em pixel (letreiros) ----
function b2txt(x,y,t,c){const b=bg.getContext('2d');b.font='600 8px "Pixelify Sans",sans-serif';b.textAlign='center';b.fillStyle=c;b.fillText(t,x,y)}
function win2(P,x,y){P(x-1,y,18,17,'#3a2416');P(x,y+1,16,15,'#ffe8a8');P(x,y+1,16,6,'#fff3bf');P(x+7,y+1,2,15,'#3a2416');P(x,y+7,16,2,'#3a2416');P(x-2,y+16,20,2,'#5c3b1e')}
// ---- entrar, sair, o que dá para fazer e quem está lá dentro ----
function roomSpot(){const Q=RM(),r=Q.r;if(p.y>r.y+r.h-18&&Math.abs(p.x-Q.DX)<16)return{n:'Porta',a:'Sair',f:exitRoom};
 const L=Q.spots.filter(s=>!s.cond||s.cond());for(const v of Q.npc)if(!v.cond||v.cond())L.push({x:v.x,y:v.y+6,a:v.a,v,f:()=>npcTalk(v)});
 let b=null,bd=20;for(const q of L){const d=dist(p.x,p.y,q.x,q.y);if(d<bd){bd=d;b=q}}return b}
function roomActors(list){for(const v of RM().npc){if(v.cond&&!v.cond())continue;const im=v.im||VIMG[v.n]||vImgOf(v.n);list.push({vil:im,x:v.x,y:v.y,v})}}
function drawRoom(){roomT+=1/60;const Q=RM();if(Q.draw)Q.draw();
 if(spot&&spot.v){const v=spot.v,im=v.im||VIMG[v.n],top=v.y-(im?im.height:20)-4;cx.font='600 8px "Pixelify Sans",sans-serif';cx.textAlign='center';cx.fillStyle='#000';cx.fillText(v.sh,v.x+1,top+1);cx.fillStyle=v.col;cx.fillText(v.sh,v.x,top)}}
function roomMask(){const r=RM().r;cx.fillStyle='#07060a';const x0=cam.x-8,y0=cam.y-8,x1=cam.x+W+8,y1=cam.y+H+8;cx.fillRect(x0,y0,x1-x0,r.y-y0);cx.fillRect(x0,r.y+r.h,x1-x0,y1-r.y-r.h);cx.fillRect(x0,r.y,r.x-x0,r.h);cx.fillRect(r.x+r.w,r.y,x1-r.x-r.w,r.h)}
function roomLights(){if(p&&!p.room)for(const q of PAGES)if(!S.lore[q.id])light(q.x,q.y-3,12,.6);if(!p||!p.room)return;for(const l of RM().lights)light(l.x,l.y,l.r+Math.sin(time*5+l.x)*1.5,.85)}
let roomFade=0;
function enterRoom(k){if(state!=='play'||!ROOMS[k])return;const Q=ROOMS[k];al=[];p.room=k;p.x=Q.DX;p.y=Q.r.y+Q.r.h-22;p.dir='u';p.dy=-1;p.dx=0;for(const e of en)if(e.mode==='chase')e.mode='ret';roomFade=.35;follow();tone(300,500,.15,'triangle',.03);
 if(k==='guild'&&S.story<2)setTimeout(()=>{if(p.room==='guild'&&state==='play')sceneGuild()},450);
 if(k==='torre'&&!S.lore.p_grim)setTimeout(()=>{if(p.room==='torre'&&state==='play')play([['n','Cheiro de vela velha e de mar parado. Runas roxas correm pelo chão rachado e se juntam em volta de um livro aberto.'],['eu','(Alguém morou aqui faz pouco tempo...)']])},450);
 if(k==='bib'&&!S.ach.bibv){S.ach.bibv=1;setTimeout(()=>{if(p.room==='bib'&&state==='play')banner('Biblioteca de Massayo','Chegue perto das estantes e aperte para ler')},400)}}
function exitRoom(){const o=RM().out;p.room=0;p.x=o[0];p.y=o[1];p.dir='d';p.dy=1;roomFade=.35;follow();tone(500,300,.15,'triangle',.03);save()}
const enterGuild=()=>enterRoom('guild'),exitGuild=exitRoom;
function towerDoor(){if(S.story<4){play([['n','Runas roxas cobrem a porta da torre. Sem quebrar a barreira, ninguém entra.']]);return}if(en.some(e=>e.type==='lich'&&e.mode==='chase')){banner('Agora não dá!','O mago está atacando você');return}enterRoom('torre')}
// ================= tela da guilda =================
function openGuild(t){if(state!=='play')return;state='guild';atkHeld=false;mouse.down=false;for(const k in keys)keys[k]=0;joy.x=joy.y=0;$('banner').classList.remove('on');bT=0;gtab=t||gtab;renderGuild();$('gd').classList.add('on');tone(500,700,.12,'triangle',.03)}
function closeGuild(){if(state!=='guild')return;state='play';$('gd').classList.remove('on');last=performance.now();save()}
const coin=v=>`<span class="coin">${v}</span>`;
function rankCard(){const r=rankOf(S.gp),nx=RANKGP[r+1];return `<div class="rk"><b style="--c:${RANKC[r]}">${RANKS[r]}</b><div><p>Ranque de aventureiro</p><div class="xbar"><i style="width:${nx?(S.gp-RANKGP[r])/(nx-RANKGP[r])*100:100}%"></i></div><p>${nx?`${S.gp} / ${nx} pontos de guilda para o ranque ${RANKS[r+1]}`:'Ranque máximo!'}</p></div><p class="gold">${coin(S.gold)}</p></div>`}
function renderGuild(){for(const b of document.querySelectorAll('[data-gtab]'))b.setAttribute('aria-selected',b.dataset.gtab===gtab);
const el=$('gPane'),r=rankOf(S.gp);
if(gtab==='board'){const act=id=>S.q.find(a=>a.id===id);
 el.innerHTML=rankCard()+`<p class="ghint">Missões ativas: <b>${S.q.length} de ${MAXQ}</b>. Você pode pegar missões do seu ranque ou de um acima. Para entregar, volte aqui com a missão pronta.</p><div class="board">${QUESTS.map(q=>{const a=act(q.id),hi=q.r>r+1,h=a?qHave(a):0,ok=a&&qReady(a);
 let btn;if(ok)btn=`<button class="sm" data-g="turn" data-id="${q.id}">Entregar</button>`;else if(a)btn=`<span style="display:flex;gap:6px;flex-wrap:wrap;margin-top:auto"><button class="sm" data-g="guide" data-id="${q.id}">${guide===questMon(q)?'Guiando':'Guiar'}</button><button class="ghost sm" data-g="drop" data-id="${q.id}">Desistir</button></span>`;else if(hi)btn=`<button class="ghost sm" disabled>Ranque ${RANKS[q.r]} necessário</button>`;else btn=`<button class="sm" data-g="take" data-id="${q.id}" ${S.q.length>=MAXQ?'disabled':''}>Aceitar</button>`;
 return `<article class="sheet${a?' act':''}${hi?' hi':''}${ok?' ok':''}"><i style="--c:${RANKC[q.r]}">${RANKS[q.r]}</i><h4>${esc(q.ti)}</h4><p>${esc(q.d)}</p><p class="obj">${qGoal(q)}${a?` · <b>${h}/${q.n}</b>`:''}</p><p class="wh2">Onde: ${esc(whereOf(questMon(q)))}</p><p class="rw">${coin(q.g)} · ${q.xp} de experiência · ${q.gp} pontos de guilda</p>${btn}</article>`}).join('')}</div>`}
else if(gtab==='alch'){el.innerHTML=rankCard()+`<p class="ghint">A bancada de alquimia da guilda fica à disposição dos aventureiros. Pare o ponteiro na faixa verde 3 vezes: acertando todas, sai em dobro. Para cozinhar, compre uma casa.</p>`+craftHtml(['alq'])}
else if(gtab==='counter'){const ids=Object.keys(ITEMS).filter(k=>S.inv[k]>0),nuc=ids.filter(k=>ITEMS[k].nuc).reduce((a,k)=>a+S.inv[k]*ITEMS[k].v,0),need=new Set(S.q.map(a=>QM[a.id]).filter(q=>q.t==='item').map(q=>q.m));
 el.innerHTML=rankCard()+`<p class="ghint">A atendente compra núcleos de cristal e partes de monstro. Dica: entregar partes numa missão rende bem mais do que vender avulso.</p>
 <p><button class="sm" data-g="sellnuc" ${nuc?'':'disabled'}>Vender todos os núcleos por ${nuc} moedas</button></p>
 ${ids.length?`<div class="inv">${ids.map(k=>{const it=ITEMS[k];return `<div class="it"><i style="--c:${it.c}" class="${it.nuc?'nuc':''}"></i><div><b>${esc(it.n)}</b><small>× ${S.inv[k]} · ${it.v} moedas cada${need.has(k)?' · <em>usado numa missão ativa</em>':''}</small></div><button class="ghost sm" data-g="sell1" data-id="${k}">Vender 1</button><button class="ghost sm" data-g="sellall" data-id="${k}">Todos</button></div>`}).join('')}</div>`:'<p class="ghint">Sua bolsa está vazia. Derrote monstros para juntar núcleos e partes.</p>'}`}
else{el.innerHTML=rankCard()+`<div class="ranks">${RANKS.map((k,i)=>`<div class="${i<=r?'on':''}"><b style="--c:${RANKC[i]}">${k}</b><small>${RANKGP[i]} pontos</small></div>`).join('')}</div><p class="ghint">Cada missão concluída dá pontos de guilda. Ranques mais altos liberam missões mais perigosas e mais bem pagas. Missões concluídas: ${S.qd}.</p>`}}
const vende=(id,n)=>tiraItem(id,n)&&(ganha(n*ITEMS[id].v),true);
$('gd').addEventListener('click',e=>{const t=e.target.closest('[data-gtab],[data-g]');if(!t)return;if(t.dataset.gtab){gtab=t.dataset.gtab;renderGuild();return}
const a=t.dataset.g,id=t.dataset.id;
if(a==='close'){closeGuild();return}
if(a==='take'&&S.q.length<MAXQ&&!S.q.some(x=>x.id===id)){S.q.push({id,c:0});tone(600,900,.1,'triangle',.04);if(!guide)guide=questMon(QM[id])}
else if(a==='guide'){const m=questMon(QM[id]);guide=guide===m?null:m}
else if(a==='drop'){S.q=S.q.filter(x=>x.id!==id)}
else if(a==='turn'){const x=S.q.find(x=>x.id===id),q=QM[id];if(x&&qReady(x)){if(q.t==='item')tiraItem(q.m,q.n);S.q=S.q.filter(y=>y!==x);const r0=rankOf(S.gp);ganha(q.g);S.gp+=q.gp;S.qd++;gainXp(q.xp);tone(700,1600,.4,'triangle',.06);
 const r1=rankOf(S.gp);if(r1>r0)banner('Novo ranque: '+RANKS[r1]+'!','A guilda reconhece seu trabalho');else banner('Missão concluída!','+'+q.g+' moedas')}}
else if(a==='sellnuc'){for(const k in ITEMS)if(ITEMS[k].nuc)vende(k,tem(k));tone(1200,1800,.15,'triangle',.04)}
else if(a==='sell1'||a==='sellall'){if(vende(id,a==='sell1'?1:tem(id)))tone(1200,1800,.1,'triangle',.04)}
renderGuild();hudInfo();save()});
function hudInfo(){$('gold').textContent=S.gold;$('clock').textContent=clockTxt();$('clock').classList.toggle('nt',isNight());const q=$('qtrack'),ob=objective();const gz=guideZone();q.innerHTML=(ob?`<li class="obj">★ ${esc(ob)}</li>`:'')+nqHud()+(gz?`<li class="obj">➜ ${esc(gz.n)} (${dirOf(gz.x,gz.y,p.x,p.y)})</li>`:'')+S.q.map(a=>{const Q=QM[a.id],h=qHave(a);return `<li class="${h>=Q.n?'ok':''}">${esc(Q.ti)} <b>${h}/${Q.n}</b></li>`}).join('')}
// ================= tela de missões em andamento (aba Missões do menu, tecla L) =================
const CAP1=[[1,'A chegada','Entre na Guilda de Aventureiros, no nordeste de Massayo, e conheça o quadro de missões.'],[2,'O chamado do prefeito','O prefeito Belarmino quer falar com você na praça, no centro da vila.'],[3,'O Ogro do covil','Um fragmento do selo da torre está com o Ogro, no covil ao sul da cidade. Derrote-o e leve o fragmento ao prefeito.'],[4,'A torre de Ladislau','A barreira da torre caiu. Vá à torre a nordeste e enfrente o mago no círculo de runas. Antes, vale entrar nas ruínas da torre e procurar pistas sobre Amaro.']];
const AREAN={casa:'em casa',praca:'na praça',taverna:'na hospedaria',roca:'no roçado',galinhas:'no galinheiro',currais:'nos currais',forja:'na forja',bancaJ:'na banca da feira',bancaM:'na banca de frutas',rio:'na beira do rio',jardim:'no jardim do solar',canteiro:'no canteiro',ronda:'fazendo a ronda',guarda:'de guarda'};
const qBar=(h,n)=>`<span class="qb"><span style="width:${Math.min(100,h/n*100)}%"></span></span>`;
function qGuideBtn(m){return m&&zonesOf(m).length?`<button class="sm${guide===m?'':' ghost'}" data-act="qguide" data-m="${m}">${guide===m?'Guiando':'Guiar até lá'}</button>`:''}
function nqGoal(q){return q.t==='kill'?`Derrotar ${q.n} ${MON[q.m][1]}`:q.t==='item'?`Entregar ${q.n} × ${ITEMS[q.m].n}`:q.t==='find'?'Achar a bola e devolver':'Falar com o guarda de cada portão'}
function renderQuest(){const s=S.story,cur=s===0?1:s===5?4:s,hero=s>=6,act=NQ.filter(q=>nqS(q.id)&&nqS(q.id).s===1),open=NQ.filter(nqOpen).length,nqd=NQ.filter(q=>nqS(q.id)&&nqS(q.id).s===2).length;
let h=`<p class="ghint">Missões ativas: <b>${(hero?0:1)+S.q.length+act.length}</b> · Concluídas: <b>${S.qd}</b> da guilda e <b>${nqd}</b> pedidos de moradores. Toque em <b>Guiar</b> para seguir a seta amarela.</p>`;
h+=`<h4 class="wh">História · Capítulo 1</h4><article class="sheet story act${hero?' ok':''}"><i>★</i><h4>${hero?'Herói de Massayo':esc(CAP1[cur-1][1])}</h4><p>${hero?'Ladislau foi arrancado do corpo de Amaro e Massayo voltou a dormir em paz. O capítulo 1 está completo.':esc(CAP1[cur-1][2])}</p>${hero?'':`<p class="obj">${esc(objective())}</p>`}
<ol class="qsteps">${CAP1.map(([k,t])=>`<li class="${hero||cur>k?'ok':cur===k?'on':''}">${hero||cur>k?'✓':cur===k?'➜':'·'} ${cur>=k||hero?esc(t):'???'}</li>`).join('')}</ol>${!hero&&s===3&&!S.frag?qGuideBtn('ogre'):''}${!hero&&s===4?qGuideBtn('lich'):''}</article>`;
if(S.story>=2){const ci=caseInfo();h+=`<h4 class="wh">Investigação · O sumiço de Amaro</h4><article class="sheet story act${S.hero?' ok':''}"><i>?</i><h4>O mistério da torre</h4><p>${esc(ci.tip)}</p><p class="obj">Pistas no diário: <b>${ci.c}/${ci.t}</b></p>${qBar(ci.c,ci.t)}</article>`}
h+=`<h4 class="wh">Guilda de Aventureiros</h4>`+(S.q.length?`<div class="board">${S.q.map(a=>{const q=QM[a.id],n=qHave(a),ok=qReady(a);
 return `<article class="sheet act${ok?' ok':''}"><i style="--c:${RANKC[q.r]}">${RANKS[q.r]}</i><h4>${esc(q.ti)}</h4><p>${esc(q.d)}</p><p class="obj">${qGoal(q)} · <b>${n}/${q.n}</b></p>${qBar(n,q.n)}
 <p class="wh2">${ok?'Pronta! Entregue no quadro de missões da guilda, no nordeste de Massayo.':'Onde: '+esc(whereOf(questMon(q)))}</p><p class="rw">${coin(q.g)} · ${q.xp} de experiência · ${q.gp} pontos de guilda</p>${ok?'':qGuideBtn(questMon(q))}</article>`}).join('')}</div>`
 :`<p class="ghint">Nenhuma missão da guilda agora. Pegue até ${MAXQ} no quadro de missões, no nordeste de Massayo.</p>`);
h+=`<h4 class="wh">Pedidos dos moradores</h4>`+(act.length?`<div class="board">${act.map(q=>{const v=NPCS.find(x=>x.id===q.who),n=nqHave(q),ok=nqReady(q),m=q.t==='kill'?q.m:q.t==='item'?monOfItem(q.m):null;
 return `<article class="sheet act${ok?' ok':''}"><i style="--c:${v.col}">✦</i><h4>${esc(q.ti)}</h4><p class="who">Pedido de ${esc(v.nm)}</p><p>“${esc(q.ask[q.ask.length-1])}”</p><p class="obj">${nqGoal(q)} · <b>${n}/${q.n}</b></p>${qBar(n,q.n)}
 <p class="wh2">${ok?`Pronto! Volte a falar com ${esc(v.sh)}, que agora está ${AREAN[vSched(v)]||'pela vila'}.`:esc(q.wait)}</p><p class="rw">${coin(q.g)} · ${q.xp} de experiência${q.it?' · '+q.it[1]+' × '+esc(ITEMS[q.it[0]].n):''}</p>${ok?'':qGuideBtn(m)}</article>`}).join('')}</div>`
 :`<p class="ghint">Nenhum pedido aceito.${open?` ${open===1?'Um morador tem':open+' moradores têm'} pedidos para você: procure o <b>!</b> amarelo sobre a cabeça deles na vila.`:''}</p>`);
$('pQuest').innerHTML=h}
// ================= diário do aventureiro e conquistas (abas do menu) =================
function caseInfo(){const c=['pista','pagina','relato'].reduce((a,k)=>a+nLore(k),0),t=['pista','pagina','relato'].reduce((a,k)=>a+tLore(k),0);
 const tip=S.hero?'Caso encerrado: Amaro foi salvo e o espírito de Ladislau se escondeu no círculo da torre.':S.story<2?'Registre-se na guilda para começar a investigar.':
  !S.lore.r_ira?'Fale com a Capitã Iracema, na guilda.':!S.lore.p_quarto?'O quarto de Amaro na hospedaria ainda guarda alguma coisa.':!S.lore.p_recibo?'O Velho Tibúrcio, no Empório, vendeu algo a Amaro.':!S.lore.r_bene?'A bibliotecária lembra de Amaro.':nLore('pagina')<4?'Páginas do diário de Amaro se espalharam pelos habitats em volta de Massayo. Procure papéis brilhando no chão.':S.story<4?'A resposta está dentro da torre. A barreira precisa cair primeiro.':!S.lore.p_marcas?'Entre nas ruínas da torre e procure pistas antes de enfrentar o mago.':'Você já sabe o bastante. Enfrente o mago no círculo da torre.';
 return {c,t,tip}}
function renderDiary(){const ci=caseInfo();let h=`<div class="dcase"><h4>O mistério da torre · ${ci.c}/${ci.t} pistas</h4><p>${esc(ci.tip)}</p></div>`;
 for(const cat of ['pista','pagina','relato','livro']){const L=LORE.filter(q=>q.c===cat);h+=`<h4 class="wh dcat"><span>${LCAT[cat]}</span><span>${L.filter(q=>S.lore[q.id]).length}/${L.length}</span></h4><div class="lore">`+
  L.map(q=>S.lore[q.id]?`<details style="--c:${LCC[cat]}"><summary>${esc(q.t)}</summary>${q.x.map(t=>`<p>${esc(t)}</p>`).join('')}</details>`:`<div class="unk">??? · ${esc(q.o)}</div>`).join('')+`</div>`}
 $('pDiary').innerHTML=h}
function renderAch(){const n=ACH.filter(a=>S.ach[a.id]).length;
 $('pAch').innerHTML=`<p class="ghint">Conquistas: <b>${n}/${ACH.length}</b>. Cada marco dá um prêmio na hora em que acontece.</p><div class="ach">${ACH.map(a=>{const ok=S.ach[a.id],[c,m]=a.p(),k=Math.min(c,m);
  return `<article class="${ok?'ok':'lk'}"><i>${ok?'✓':'★'}</i><h4>${esc(a.n)}</h4><p>${esc(a.d)}</p>${ok?'':m>1?`<p>${k}/${m}</p>${qBar(k,m)}`:''}<p class="rw">Prêmio: ${esc(rwTxt(a.r))}</p></article>`}).join('')}</div>`}
// ================= tela da loja =================
let stab='staff';
function openShop(){if(state!=='play')return;state='shop';atkHeld=false;mouse.down=false;for(const k in keys)keys[k]=0;joy.x=joy.y=0;$('banner').classList.remove('on');bT=0;renderShop();$('sh').classList.add('on');tone(500,700,.12,'triangle',.03)}
function closeShop(){if(state!=='shop')return;state='play';$('sh').classList.remove('on');last=performance.now();save()}
// compara com o cajado equipado: verde melhora, vermelho piora
function staffCmp(o){const c=STAFFS[S.staff]||STAFFS.aprendiz,L=[['dmg','% de dano',100],['mp',' de mana',1],['cdr','% de recarga',100],['rg','% na volta da mana',100],['nec','% nas invocações',100]].map(([k,t,m])=>{const d=Math.round(((o[k]||0)-(c[k]||0))*m);const v=k==='cdr'?-d:d;return d?`<span class="${d>0?'up':'dn'}">${v>0?'+':''}${v}${t}</span>`:''}).filter(Boolean);
 return `<p class="cmp">Comparado ao seu: ${L.length?L.join(' · '):'igual'}</p>`}
function gearCard(kind,id,o,shop){const own=S.own.includes(id),on=kind==='staff'?S.staff===id:S.art===id,r=rankOf(S.gp),lockR=o.r>r,lockB=o.boss&&!S.bosses[o.boss],poor=S.gold<o.p;
let b;if(own)b=`<button class="${on?'ghost ':''}sm" data-s="${on&&kind==='art'?'unequip':'equip'}" data-kind="${kind}" data-id="${id}" ${on&&kind==='staff'?'disabled':''}>${on?(kind==='art'?'Tirar':'Equipado'):'Equipar'}</button>`;
else if(!shop)return'';
else if(lockB)b=`<button class="ghost sm" disabled>Derrote o Ogro antes</button>`;else if(lockR)b=`<button class="ghost sm" disabled>Ranque ${RANKS[o.r]} necessário</button>`;
else b=`<button class="sm" data-s="buy" data-kind="${kind}" data-id="${id}" ${poor?'disabled':''}>Comprar · ${o.p}</button>`;
return `<div class="oc gear${on?' on':''}" style="--c:${o.c||o.gem}"><img src="${o.img}" alt=""><b>${esc(o.n)}</b><p>${esc(o.d)}</p>${kind==='staff'&&!on?staffCmp(o):''}${!own&&shop?`<p class="price">${coin(o.p)}${o.r?` · ranque ${RANKS[o.r]}`:''}</p>`:''}${b}</div>`}
function renderShop(){for(const b of document.querySelectorAll('[data-stab]'))b.setAttribute('aria-selected',b.dataset.stab===stab);
const L=(stab==='staff'?Object.entries(STAFFS).filter(([k])=>k!=='aprendiz'||S.own.includes(k)):Object.entries(ARTS)).filter(([k,o])=>!o.hide);
$('sPane').innerHTML=`<div class="rk"><div><p>Empório do Velho Tibúrcio</p><p>"Cajados e artefatos para todo aventureiro, ${stab==='staff'?'cada um com sua madeira e sua pedra':'mas só um artefato por vez no peito'}."</p></div><p class="gold">${coin(S.gold)}</p></div><div class="ward gearw">${L.map(([k,o])=>gearCard(stab,k,o,1)).join('')}</div>`}
function gearAct(t){const a=t.dataset.s,id=t.dataset.id,kind=t.dataset.kind,o=kind==='staff'?STAFFS[id]:ARTS[id];if(!a||!o)return false;
if(a==='buy'&&!S.own.includes(id)&&o.r<=rankOf(S.gp)&&!(o.boss&&!S.bosses[o.boss])&&paga(o.p)){S.own.push(id);if(kind==='staff')S.staff=id;else S.art=id;banner('Comprou: '+o.n,'Já está equipado');tone(800,1600,.3,'triangle',.05)}
else if(a==='equip'&&S.own.includes(id)){if(kind==='staff')S.staff=id;else S.art=id;tone(700,1100,.15,'triangle',.04)}
else if(a==='unequip')S.art=null;
recompute();hudInfo();save();return true}
$('sh').addEventListener('click',e=>{const t=e.target.closest('[data-stab],[data-s],[data-shx]');if(!t)return;if(t.dataset.shx!==undefined){closeShop();return}if(t.dataset.stab){stab=t.dataset.stab;renderShop();return}if(gearAct(t))renderShop()});
// ================= minimapa e mapa =================
const mmc=$('mm'),mmg=mmc.getContext('2d'),mapc=$('mapc'),mpg=mapc.getContext('2d');
function minimap(){if(p.room)return;const w=mmc.width,h=mmc.height,s=4,vw=w*s,vh=h*s,x0=Math.max(WX0,Math.min(WW-vw,p.x-vw/2)),y0=Math.max(WY0,Math.min(WH-vh,p.y-vh/2)),X=x=>(x-x0)/s,Y=y=>(y-y0)/s;
mmg.imageSmoothingEnabled=false;mmg.drawImage(bg,x0+OX,y0+OY,vw,vh,0,0,w,h);mmg.fillStyle='#0003';mmg.fillRect(0,0,w,h);
mmg.fillStyle='#17301f80';for(const o of props)if(o.x>x0&&o.x<x0+vw&&o.y>y0&&o.y<y0+vh)mmg.fillRect(X(o.x)-1|0,Y(o.y)-2|0,2,2);
mmg.fillStyle='#ffd43b';for(const v of vils)if(!v.inside)mmg.fillRect(X(v.x)|0,Y(v.y)|0,1,1);
for(const e of en){const x=X(e.x),y=Y(e.y);if(x<0||y<0||x>w||y>h)continue;mmg.fillStyle=e.boss?'#ff8787':e.mode==='chase'?'#ff5c5c':'#c0505099';const z=e.boss?3:2;mmg.fillRect(x-z/2|0,y-z/2|0,z,z)}
const a=Math.atan2(p.dy,p.dx),px=X(p.x),py=Y(p.y);mmg.fillStyle='#fff';mmg.beginPath();mmg.moveTo(px+Math.cos(a)*4,py+Math.sin(a)*4);mmg.lineTo(px+Math.cos(a+2.4)*3,py+Math.sin(a+2.4)*3);mmg.lineTo(px+Math.cos(a-2.4)*3,py+Math.sin(a-2.4)*3);mmg.fill()}
// contorno do habitat (onde zd = 1), para o mapa
function zoutline(z){if(z._ol)return z._ol;const P=[];for(let i=0;i<64;i++){const a=i/64*6.28;let lo=0,hi=2;for(let k=0;k<14;k++){const t=(lo+hi)/2;zd(z,z.x+Math.cos(a)*t*z.rx,z.y+Math.sin(a)*t*z.ry)<1?lo=t:hi=t}P.push([z.x+Math.cos(a)*lo*z.rx,z.y+Math.sin(a)*lo*z.ry])}return z._ol=P}
// mapa (M): limpo de propósito. Só o essencial: habitats (contorno, nome, nível e um monstro), os lugares
// principais de Massayo, chefes vivos, a linha do guia e você. Ninhos só aparecem no habitat destacado pelo bestiário.
function drawMap(){const c=mpg,s=mapc.width/CW,X=x=>(x+OX)*s,Y=y=>(y+OY)*s;c.imageSmoothingEnabled=false;c.drawImage(bg,0,0,CW,CH,0,0,mapc.width,mapc.height);c.fillStyle='#0003';c.fillRect(0,0,mapc.width,mapc.height);
c.fillStyle='#08180c99';for(const o of props)if(o.k&&o.k.startsWith('arvore')){c.beginPath();c.arc(X(o.x),Y(o.y-8),4,0,7);c.fill()}
c.textAlign='center';
const F=(w,px)=>c.font=w+' '+px+'px "Pixelify Sans",sans-serif';
const lab=(t,x,y,col)=>{c.fillStyle='#000c';c.fillText(t,x+1,y+1);c.fillStyle=col;c.fillText(t,x,y)};
const outl=z=>{const P=zoutline(z);c.beginPath();P.forEach(([x,y],i)=>i?c.lineTo(X(x),Y(y)):c.moveTo(X(x),Y(y)));c.closePath()};
c.lineWidth=2;
for(const z of ZONES){const lk=z.lock&&S.story<4;c.strokeStyle=lk?'#9775fa':'#ffffff38';c.setLineDash(lk?[5,4]:[]);outl(z);c.stroke();c.setLineDash([])}
for(const z of NZONES){c.strokeStyle='#74c0fc55';c.setLineDash([3,4]);outl(z);c.stroke();c.setLineDash([])}
c.strokeStyle='#ffd43b88';c.strokeRect(X(TOWN.x),Y(TOWN.y),TOWN.w*s,TOWN.h*s);
// destaque do bestiário: contorno amarelo e os ninhos daquele monstro
for(const z of [...ZONES,...NZONES]){const ty=[z.type,z.nt].filter(Boolean);if(!(mapHL&&ty.includes(mapHL)))continue;c.strokeStyle='#ffd43b';c.lineWidth=4;outl(z);c.stroke();c.lineWidth=2;
 for(const n of z.nests||[]){c.fillStyle='#000';c.beginPath();c.arc(X(n[0]),Y(n[1]),4,0,7);c.fill();c.fillStyle=TYPES[z.type].col;c.beginPath();c.arc(X(n[0]),Y(n[1]),2.5,0,7);c.fill()}}
// habitats: um ícone por monstro, nome e nível
for(const z of [...ZONES,...NZONES]){const ty=[z.type,z.nt].filter(Boolean),x=X(z.x),y=Y(z.y),lk=z.lock&&S.story<4;
 ty.forEach((t,i)=>{const im=SP[t],k=Math.min(2.4,28/Math.max(im.width,im.height));c.drawImage(im,(x-(ty.length-1)*15+i*30-im.width*k/2)|0,(y-20-im.height*k)|0,im.width*k|0,im.height*k|0)});
 F(600,19);lab(z.n,x,y-4,z.night?'#a5d8ff':z.lv>S.lvl+2?'#ff8787':'#f3ead3');F(400,15);lab(z.night?'lobos, só à noite':'nível '+z.lv+(lk?' · trancado':''),x,y+14,'#a9b8b0')}
// Massayo: só os lugares que o jogador procura
F(700,24);lab('Massayo',X(TOWN.x+TOWN.w/2),Y(TOWN.y)+26,'#ffd43b');F(600,15);
for(const [t,x,y,col] of [['Guilda',806,350,'#74c0fc'],['Empório',612,350,'#d0bfff'],['Hospedaria',612,560,'#ffa94d'],['Biblioteca',850,262,'#e599f7'],[S.house?'Sua casa':'Casa à venda',828,560,'#8ce99a'],['Prefeito',MAYOR.x,MAYOR.y-20,'#ffd43b']])lab(t,X(x),Y(y),col);
for(const e of en)if(e.boss){c.fillStyle='#ff8787';c.beginPath();c.arc(X(e.x),Y(e.y),4,0,7);c.fill()}
const gz=guideZone();if(gz){c.strokeStyle='#ffd43b';c.setLineDash([6,5]);c.lineWidth=2;c.beginPath();c.moveTo(X(p.x),Y(p.y));c.lineTo(X(gz.x),Y(gz.y));c.stroke();c.setLineDash([])}
const px=X(p.room?RM().out[0]:p.x),py=Y(p.room?RM().out[1]:p.y);c.fillStyle='#fff';c.strokeStyle='#000';c.lineWidth=2;c.beginPath();c.arc(px,py,6,0,7);c.fill();c.stroke();F(600,17);lab('Você',px,py-10,'#fff')}
function openMap(t){if(state!=='play')return;state='map';atkHeld=false;mouse.down=false;aimInd=null;pend=null;for(const k in keys)keys[k]=0;joy.x=joy.y=0;mapTab(t||'map');$('map').classList.add('on')}
function mapTab(t){mtab=t;for(const b of document.querySelectorAll('[data-mt]'))b.setAttribute('aria-selected',b.dataset.mt===t);$('map').classList.toggle('bv',t==='best');if(t==='best')renderBest();else drawMap()}
// ================= guia: onde achar cada monstro =================
let mtab='map',mapHL=null,guide=null;
const BTYPES=['slime','bat','wolf','skel','ghost','mush','ogre','lich'];
const BINFO={slime:['De dia e de noite','Lentos e fracos, bons para começar. Pulam em quem chega perto.'],
bat:['Sempre, e mais numerosos à noite','Rápidos e voadores. Fique em movimento e atire primeiro.'],
wolf:['Só à noite (das 19h às 6h)','Correm muito. A Nova de gelo e o Manto da Geada ajudam a segurá-los.'],
skel:['De dia (à noite dão lugar aos fantasmas)','Atiram ossos de longe. Desvie andando de lado.'],
ghost:['Só à noite, no lugar dos esqueletos','Atravessam o cemitério flutuando. Deixam ectoplasma.'],
mush:['De dia e de noite','Resistentes e batem forte. Mantenha distância e use área.'],
ogre:['Sempre; volta 1 minuto depois de derrotado','Chefe com 3 fases: investida, ondas de choque e pedras. Leve poções.'],
lich:['Depois que a barreira cai na história; depois, pelo ritual da torre','O chefe final. Quebre os cristais que dão escudo a ele.']};
const DIRS=['leste','sudeste','sul','sudoeste','oeste','noroeste','norte','nordeste'];
const dirOf=(x,y,x0=720,y0=480)=>DIRS[((Math.round(Math.atan2(y-y0,x-x0)/(Math.PI/4))%8)+8)%8];
const zonesOf=t=>[...ZONES,...NZONES].filter(z=>z.type===t||z.nt===t);
const whereOf=t=>zonesOf(t).map(z=>z.n+', a '+dirOf(z.x,z.y)+' de Massayo').join(' · ');
const monOfItem=id=>Object.keys(DROP).find(k=>DROP[k][1]===id);
const questMon=q=>q.t==='kill'?q.m:monOfItem(q.m);
function guideZone(){if(!guide||!p)return null;let b=null,bd=1e9;for(const z of zonesOf(guide)){const d=dist(p.x,p.y,z.x,z.y);if(d<bd){bd=d;b=z}}return b}
function setGuide(t){guide=guide===t?null:t;if(guide){const z=guideZone();banner('Guia: '+z.n,'Siga a seta amarela até '+MON[t][1])}hudInfo();if(state==='map'&&mtab==='best')renderBest()}
function guideTick(){const z=guideZone();if(z&&zd(z,p.x,p.y)<.6){banner('Você chegou: '+z.n,MON[guide][1].replace(/^./,c=>c.toUpperCase())+' por perto. Guia desligado.');guide=null;hudInfo()}}
function drawGuide(){const z=guideZone();if(!z||p.dead||p.room)return;const a=Math.atan2(z.y-(p.y-8),z.x-p.x),r=20+Math.sin(time*5)*1.5,x=p.x+Math.cos(a)*r,y=p.y-8+Math.sin(a)*r*.8;
cx.save();cx.translate(x,y);cx.rotate(a);cx.fillStyle='#000a';cx.beginPath();cx.moveTo(6,1);cx.lineTo(-3,-4);cx.lineTo(-1,1);cx.lineTo(-3,6);cx.fill();cx.fillStyle='#ffd43b';cx.beginPath();cx.moveTo(5,0);cx.lineTo(-3,-4);cx.lineTo(-1,0);cx.lineTo(-3,4);cx.fill();cx.restore()}
// ================= bestiário: fichas que se completam com os abates =================
const BK=[1,10,25],BKN=['Ficha','Estudo','Caçador'];
const BLORE={slime:'Gosmas vivas que brotam dos poços de lodo do pântano, do outro lado da ponte. Quanto mais chove, mais lodo, e mais slimes. Os pescadores odeiam: grudam nas redes.',
bat:'Vivem nas cavernas do paredão ao norte. De dia a colônia dorme lá dentro e só uns poucos rondam a boca das cavernas; quando escurece, saem todos para caçar.',
wolf:'Lobos sombrios que cavam tocas debaixo das pedras da mata a sudoeste, entre as ruínas antigas. Dormem de dia e caçam em bando à noite.',
skel:'Os mortos do Cemitério Velho, enterrados antes de existir a paliçada. Levantam das covas abertas e atiram os próprios ossos em quem perturba o seu descanso.',
ghost:'Almas sem descanso que saem da cripta do cemitério quando o sol se põe e somem com a primeira luz da manhã.',
mush:'Cogumelos que andam. Nascem nos anéis de cogumelos do bosque a noroeste, onde a terra é roxa e as luzinhas nunca apagam. Os esporos ardem na pele.',
ogre:'Um ogro enorme mora numa caverna ao sul, cercado pelos ossos de quem tentou expulsá-lo. Guardava um fragmento do antigo selo da torre.',
lich:'Ladislau do Jaraguá, o Arquimago, mago de Massayo selado há sessenta anos, voltou na pele de outro. Se trancou na torre a nordeste atrás de uma barreira arcana. Cristais e servos do além o protegem.'};
const BNEST={slime:'poços de lodo',bat:'cavernas do paredão',wolf:'tocas debaixo das pedras',skel:'covas abertas',ghost:'cripta',mush:'anéis de cogumelos',ogre:'caverna do covil',lich:'alto da torre'};
const bName=t=>TYPES[t].boss||MON[t][0].replace(/^./,c=>c.toUpperCase());
function bestKill(t){if(!BINFO[t])return;S.bs[t]=1;const n=S.bk[t]=(S.bk[t]||0)+1,i=BK.indexOf(n);if(i<0)return;
 banner(i===0?'Bestiário: ficha de '+bName(t):i===1?'Bestiário: estudo de '+bName(t):'Caçador de '+MON[t][1],i===0?'Vida, dano e o que deixa já estão anotados':i===1?'Hábitos e fraquezas anotados':'+10% de dano contra '+MON[t][1]);tone(600,1200,.25,'triangle',.04)}
const BIMG={},BSIL={};
function renderBest(){const seen=BTYPES.filter(t=>S.bs[t]).length,full=BTYPES.filter(t=>(S.bk[t]||0)>=BK[2]).length;
 $('best').innerHTML=`<p class="ghint" style="grid-column:1/-1;margin:0">Criaturas vistas: <b>${seen}/${BTYPES.length}</b> · caçador de <b>${full}</b>. Cada ficha se completa com abates: 1 (ficha), 10 (estudo) e 25 (caçador, +10% de dano contra eles). <b>Guiar até lá</b> liga uma seta amarela em volta do mago.</p>`+BTYPES.map(t=>{const T=TYPES[t],zs=zonesOf(t),lv=Math.min(...zs.map(z=>z.lv)),d=DROP[t],[when,tip]=BINFO[t],lk=t==='lich'&&S.story<4,k=S.bk[t]||0,sn=S.bs[t]||k>0;
 BIMG[t]=BIMG[t]||big(SP[t]);if(!sn)BSIL[t]=BSIL[t]||big(tint(SP[t],'#3d5250',1));
 const nx=BK.find(v=>k<v),st=BK.filter(v=>k>=v).length,bar=nx?`<div class="xbar bk"><i style="width:${k/nx*100}%"></i></div><small>${k} abates · próximo: ${BKN[BK.indexOf(nx)].toLowerCase()} com ${nx}</small>`:`<small>${k} abates · caçador: +10% de dano</small>`;
 if(!sn)return `<article class="bst un"><img src="${BSIL[t]}" alt=""><h4>???<small>nível ${lv}</small></h4><dl><dt>Rumor</dt><dd>${esc(whereOf(t))}</dd></dl><p class="tip">Ainda não encontrado. Chegue perto para anotar no bestiário.</p><div class="bb"><button class="sm" data-bg="${t}">${guide===t?'Parar guia':'Guiar até lá'}</button></div></article>`;
 return `<article class="bst${guide===t?' on':''}" style="--c:${T.col}"><img src="${BIMG[t]}" alt=""><h4>${esc(bName(t))}<small>nível ${lv}${lv>S.lvl+2?' · perigoso':''}${st?' · '+BKN[st-1]:''}</small></h4>
 <dl><dt>Onde</dt><dd>${esc(whereOf(t))}</dd><dt>Ninho</dt><dd>${esc(BNEST[t])}</dd><dt>Quando</dt><dd>${esc(when)}${lk?' · ainda trancado':''}</dd>${st>=1?`<dt>Força</dt><dd>${T.hp} de vida · ${T.dmg} de dano · ${T.xp} de experiência</dd><dt>Deixa</dt><dd>${esc(ITEMS[d[0]].n)} e ${esc(ITEMS[d[1]].n.toLowerCase())}</dd>`:''}</dl>
 <p class="tip">${esc(BLORE[t])}</p>${st>=2?`<p class="tip"><b>Dica:</b> ${esc(tip)}</p>`:''}<div class="bk">${bar}</div><div class="bb"><button class="sm" data-bg="${t}">${guide===t?'Parar guia':'Guiar até lá'}</button><button class="ghost sm" data-bm="${t}">Ver no mapa</button></div></article>`}).join('')}
$('map').addEventListener('click',e=>{const t=e.target.closest('[data-mt],[data-bg],[data-bm]');if(!t)return;if(t.dataset.mt){mapHL=null;mapTab(t.dataset.mt);return}
if(t.dataset.bm){mapHL=t.dataset.bm;mapTab('map');return}if(t.dataset.bg){setGuide(t.dataset.bg);if(guide)closeMap()}});
function closeMap(){if(state!=='map')return;state='play';mapHL=null;$('map').classList.remove('on');last=performance.now()}
$('mmb').onclick=()=>openMap();$('act').onclick=()=>interact();$('mapx').onclick=()=>closeMap();
// ================= teclado e mouse =================
addEventListener('keydown',e=>{const k=e.key.toLowerCase();
if(state==='menu'){if(k==='escape'||k==='tab'){e.preventDefault();if(tab==='tree'&&tv==='det'&&k==='escape'){tv='map';renderTree()}else closeMenu()}return}
if(state==='sleep')return;
if(state==='cut'){if(k===' '||k==='enter'||k==='e'){e.preventDefault();if(!e.repeat)advCut()}return}
if(state==='end'){if(k===' '||k==='enter'){e.preventDefault();if(!e.repeat&&performance.now()-endAt>1500)$('endC').click()}return}
if(state==='craft'){if(k===' '||k==='enter'){e.preventDefault();if(!e.repeat)mgHit()}return}
if(state==='place'){if(k==='escape'||k==='tab'||k===' '){e.preventDefault();closePlace()}return}
if(state==='shop'){if(k==='escape'||k==='tab'||k===' '){e.preventDefault();closeShop()}return}
if(state==='guild'){if(k==='escape'||k==='tab'||k===' '){e.preventDefault();closeGuild()}return}
if(state==='map'){if(k==='escape'||k==='m'||k==='j'||k==='tab'){e.preventDefault();closeMap()}return}
if(state!=='play')return;
if(k==='escape'&&pend){pend=null;return}
if(k==='tab'||k==='escape'||k==='p'){e.preventDefault();openMenu(k==='tab'?'status':tab);return}
if(k==='k'){tv='map';openMenu('tree');return}if(k==='b'){drink();return}if(k==='z'){usePot('v');return}if(k==='x'){usePot('m');return}if(k==='v'){eat();return}if(k==='t'){toggleTorch();return}if(k==='m'){openMap();return}if(k==='j'){openMap('best');return}if(k==='c'){openMenu('status');return}if(k==='l'){openMenu('quest');return}
if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();
if((k===' '||k==='enter')&&spot){e.preventDefault();if(!e.repeat)interact();return}
if(k==='shift'){if(!e.repeat)dodge();return}
if(e.repeat)return;keys[k]=1;const si={q:0,e:1,r:2,f:3,' ':3,'1':0,'2':1,'3':2,'4':3}[k];if(si!==undefined){const id=S.eq[si];if(quick||!id||!lv(id))tryCast(id);else pend={k,id}}});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys[k]=0;if(pend&&pend.k===k){const id=pend.id;pend=null;tryCast(id)}});
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;mouse.down=false;atkHeld=false;pend=null;atkV=null;aimInd=null;if(state==='play')openMenu()});
addEventListener('pagehide',()=>save()); // o visibilitychange (salvar e enviar) está junto da nuvem, em mundo.js
const toL=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}};
cv.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;Object.assign(mouse,toL(e))});
cv.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;audio();Object.assign(mouse,toL(e));if(pend){const id=pend.id;pend=null;if(e.button===0)tryCast(id);return}if(e.button===2&&state==='play'){dodge();return}if(e.button===0)mouse.down=true});
addEventListener('pointerup',e=>{if(e.pointerType!=='touch')mouse.down=false});
cv.addEventListener('contextmenu',e=>e.preventDefault());
// ================= toque =================
const jz=$('jzone'),jb=$('joy'),kn=$('knob');let jid=null,jc=null;
function jmove(e){const R0=jb.offsetWidth/2;let dx=(e.clientX-jc.x)/R0,dy=(e.clientY-jc.y)/R0;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}joy.x=Math.abs(dx)<.12?0:dx;joy.y=Math.abs(dy)<.12?0:dy;kn.style.transform=`translate(calc(-50% + ${dx*R0*.62}px),calc(-50% + ${dy*R0*.62}px))`}
jz.addEventListener('pointerdown',e=>{if(jid!==null)return;e.preventDefault();{const r=$('qtrack').getBoundingClientRect();if(r.height&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){openMenu('quest');return}}audio();jid=e.pointerId;jz.setPointerCapture(jid);const r=jz.getBoundingClientRect();jb.style.left=(e.clientX-r.left)+'px';jb.style.top=(e.clientY-r.top)+'px';jb.classList.add('act');jc={x:e.clientX,y:e.clientY};jmove(e)});
jz.addEventListener('pointermove',e=>{if(e.pointerId===jid)jmove(e)});
const jend=e=>{if(e.pointerId!==jid)return;jid=null;joy.x=joy.y=0;kn.style.transform='';jb.style.left=jb.style.top='';jb.classList.remove('act')};jz.addEventListener('pointerup',jend);jz.addEventListener('pointercancel',jend);
const drags={};
for(const b of TBS){const k=b.dataset.k;
if(k==='dg'){b.addEventListener('pointerdown',e=>{e.preventDefault();audio();b.classList.add('on');dodge()});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>b.classList.remove('on'));continue}
b.addEventListener('pointerdown',e=>{e.preventDefault();audio();b.setPointerCapture(e.pointerId);b.classList.add('on');const id=k==='fb'?'base':S.eq[+k],s=id&&SKM[id];drags[e.pointerId]={x0:e.clientX,y0:e.clientY,v:null,s,id};if(k==='fb'){atkHeld=true;atkV=null}if(s&&lv(id))aimInd={id,v:null}});
b.addEventListener('pointermove',e=>{const d=drags[e.pointerId];if(!d||!d.s)return;const dx=e.clientX-d.x0,dy=e.clientY-d.y0,l=Math.hypot(dx,dy);d.v=l<14?null:{x:dx/l*Math.min(1,l/90),y:dy/l*Math.min(1,l/90)};if(k==='fb')atkV=d.v;if(aimInd&&aimInd.id===d.id)aimInd.v=d.v});
const up=(e,cast)=>{b.classList.remove('on');const d=drags[e.pointerId];delete drags[e.pointerId];if(aimInd&&d&&aimInd.id===d.id)aimInd=null;if(k==='fb'){atkHeld=false;atkV=null;return}if(!d||!cast||!d.s)return;tryCast(d.id,d.v||undefined)};
b.addEventListener('pointerup',e=>up(e,true));b.addEventListener('pointercancel',e=>up(e,false));b.addEventListener('lostpointercapture',()=>{if(k==='fb'){atkHeld=false;atkV=null;if(aimInd&&aimInd.id==='base')aimInd=null;b.classList.remove('on')}})}
for(const ev of ['touchmove','gesturestart'])document.addEventListener(ev,e=>{if(touchMode&&state==='play')e.preventDefault()},{passive:false});
// ================= controle (joystick / gamepad) =================
// Mapeamento padrão (Xbox, PlayStation, genéricos): analógico esquerdo/direcional anda, direito mira e atira,
// A interage ou ataca, X Y B RB habilidades, gatilhos poções. Nos menus: direcional move o foco, A confirma, B volta, LB/RB trocam de aba.
const PLX={A:'A',B:'B',X:'X',Y:'Y',LB:'LB',RB:'RB',LT:'LT',RT:'RT',START:'Start',SEL:'Select',L3:'L3',R3:'R3'},PLS={A:'✕',B:'○',X:'□',Y:'△',LB:'L1',RB:'R1',LT:'L2',RT:'R2',START:'Options',SEL:'Share',L3:'L3',R3:'R3'};
let padKind='x',padName='';
const PL=()=>padKind==='ps'?PLS:PLX;
function padInfo(g){const id=g&&g.id||'';padKind=/playstation|dualshock|dualsense|054c|ps[345]|^wireless controller$/i.test(id.trim())?'ps':'x';padName=id.replace(/\s*\(.*$/,'').replace(/^[0-9a-f]{4}-[0-9a-f]{4}-/i,'').trim()||'Controle'}
const PHELP=()=>{const L=PL();return `<dt>Analógico esquerdo · direcional</dt><dd>Andar</dd><dt>Analógico direito</dt><dd>Mirar; empurrado até o fim, ataca na direção</dd><dt>${L.A}</dt><dd>Interagir perto de portas, quadros e água; longe deles, ataque básico (segure) no monstro mais perto</dd><dt>${L.B}</dt><dd>Esquiva: rolamento curto na direção em que você anda, invulnerável por um instante</dd><dt>${L.X} · ${L.Y} · ${L.LB} · ${L.RB}</dt><dd>Habilidades 1 a 4: segure para ver o alcance, mire com o analógico direito e solte para lançar</dd><dt>${L.LT} · ${L.RT}</dt><dd>Poção de vida · Poção de mana</dd><dt>${L.L3} · ${L.R3}</dt><dd>Beber água · Comer</dd><dt>${L.START} · ${L.SEL}</dt><dd>Menu · Mapa (segure ${L.SEL} para a tocha)</dd><dt>Nos menus</dt><dd>Direcional escolhe, ${L.A} confirma, ${L.B} volta, ${L.LB} e ${L.RB} trocam de aba, analógico direito rola a tela</dd>`}
let padSel=0,padOn=false,padPrev=[],padMv=0,padRs=0,padNav={d:null,t:0},padFoc=null,padFC=null,padSk={},padASp=0,padAOn=0,padT=0;
const PB={A:0,B:1,X:2,Y:3,LB:4,RB:5,LT:6,RT:7,SEL:8,START:9,L3:10,R3:11,UP:12,DOWN:13,LEFT:14,RIGHT:15},PSK={2:0,3:1,4:2,5:3};
const PCOV={title:'title',menu:'gm',guild:'gd',shop:'sh',place:'pl',map:'map'};
const PSEL='button,a[href],input,select,textarea,[tabindex]:not([tabindex="-1"]),.nd,[data-slot],[data-del],[data-a],[data-c],[data-dif],[data-p],[data-s],[data-bg],[data-bm]';
function padSet(on){if(padOn===on)return;padOn=on;document.body.classList.toggle('gp',on);renderSlots();if(!on){padFocus(null);padSk={};aimInd=null;atkV=null}if(state==='menu'&&tab==='game')renderGame()}
function padKey(k){dispatchEvent(new KeyboardEvent('keydown',{key:k}));dispatchEvent(new KeyboardEvent('keyup',{key:k}))}
function padStick(x,y,dz){const l=Math.hypot(x,y);if(l<dz)return null;const m=Math.min(1,(l-dz)/(1-dz));return{x:x/l*m,y:y/l*m}}
// no APK o Android lê o controle e manda aqui (o WebView não tem Gamepad API para Bluetooth); "lt" guarda apertos rápidos entre dois quadros
let NPAD=null;
window.__np=d=>{if(!d){const had=!!NPAD;NPAD=null;if(had)dispatchEvent(new Event('gamepaddisconnected'));return}
 if(!NPAD)NPAD={id:d.id||'Controle',connected:true,mapping:'standard',native:1,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0})),lt:[]};
 NPAD.id=d.id||NPAD.id;d.b.forEach((v,i)=>{const B=NPAD.buttons[i];if(!B)return;if(v>.5&&!B.pressed)NPAD.lt[i]=1;B.value=v;B.pressed=v>.5});NPAD.axes=d.a.slice(0,4)};
// vários "controles" no PC (volante, headset, controle virtual da Steam...): prefere o de mapeamento padrão e o usado por último
function padGet(){if(NPAD)return NPAD;const gs=navigator.getGamepads?navigator.getGamepads():[];let b=null;
 for(const g of gs){if(!g||!g.connected)continue;if(!b||(g.mapping==='standard')>(b.mapping==='standard')||((g.mapping==='standard')===(b.mapping==='standard')&&g.timestamp>b.timestamp))b=g}return b}
// calibração: na primeira leitura de cada controle guarda o repouso. Eixo parado longe do centro (gatilho que descansa em -1,
// eixo quebrado) é ignorado; botão já apertado ao conectar só vale depois de soltar; desvio pequeno do analógico é descontado.
let padCal=null;
function padCalib(g){const k=g.index+'|'+g.id;if(!padCal||padCal.k!==k){padCal={k,base:[...g.axes].map(v=>Math.abs(v)>.3?null:v),stuck:g.buttons.map(b=>b.pressed||b.value>.5)};padPrev=[]}return padCal}
// foco dos menus: anda pelos botões visíveis da tela aberta, pelo lado mais perto
function padCands(root){const out=[];for(const el of root.querySelectorAll(PSEL)){if(el.disabled||el.closest('[hidden]'))continue;const r=el.getBoundingClientRect();if(r.width<2||r.height<2)continue;out.push(el)}return out}
function padFocus(el){if(padFoc)padFoc.classList.remove('gpf');padFoc=el;if(!el)return;el.classList.add('gpf');const r=el.getBoundingClientRect();padFC={x:r.left+r.width/2,y:r.top+r.height/2};
 if(!el.matches('input,textarea,select'))try{el.focus({preventScroll:true})}catch(e){}el.scrollIntoView({block:'nearest',inline:'nearest'})}
function padRoot(){const id=PCOV[state];return id?$(id):null}
function padEnsure(root){if(padFoc&&padFoc.isConnected&&root.contains(padFoc)&&padFoc.getBoundingClientRect().width>1)return;const c=padCands(root);if(!c.length){padFocus(null);return}
 let b=null;if(padFC){let bd=1e9;for(const el of c){const r=el.getBoundingClientRect(),d=Math.hypot(r.left+r.width/2-padFC.x,r.top+r.height/2-padFC.y);if(d<bd){bd=d;b=el}}}
 if(!b){const nds=c.filter(el=>el.matches('.nd')),pn=root.querySelector('.pane.on');if(nds.length&&pn){const R=pn.getBoundingClientRect();let bd=1e9;for(const el of nds){const r=el.getBoundingClientRect(),d=Math.hypot(r.left+r.width/2-R.left-R.width/2,r.top+r.height/2-R.top-R.height/2);if(d<bd){bd=d;b=el}}}}
 if(!b)b=c.find(el=>el.closest('.pane.on,#slots3,#login')&&!el.matches('input'))||c.find(el=>el.getAttribute('aria-selected')==='true')||c.find(el=>!el.closest('.tabs,.mtabs')&&!el.matches('input'))||c[0];padFocus(b)}
function padMove(root,dx,dy){padEnsure(root);if(!padFoc)return;const r0=padFoc.getBoundingClientRect(),cx0=r0.left+r0.width/2,cy0=r0.top+r0.height/2;let b=null,bs=1e9;
 for(const el of padCands(root)){if(el===padFoc||el.contains(padFoc)||padFoc.contains(el))continue;const r=el.getBoundingClientRect(),ex=r.left+r.width/2,ey=r.top+r.height/2;
  const pa=dx?(ex-cx0)*dx:(ey-cy0)*dy;if(pa<=2)continue;
  const gap=Math.max(0,dx?(dx>0?r.left-r0.right:r0.left-r.right):(dy>0?r.top-r0.bottom:r0.top-r.bottom)),
   se=dx?Math.max(0,r.top-r0.bottom,r0.top-r.bottom):Math.max(0,r.left-r0.right,r0.left-r.right);
  const s=gap+se*2.5+pa*.05;if(s<bs){bs=s;b=el}}
 if(b)padFocus(b);else{const sc=padScrollBox(padFoc);if(sc&&dy)sc.scrollBy({top:dy*80})}}
function padScrollBox(el){for(let e=el;e&&e!==document.body;e=e.parentElement){const s=getComputedStyle(e);if(/(auto|scroll)/.test(s.overflowY)&&e.scrollHeight>e.clientHeight+2)return e}return null}
function padTab(root,d){const tabs=[...root.querySelectorAll('[role=tab]')].filter(t=>!t.classList.contains('x')&&t.getBoundingClientRect().width>1);if(tabs.length<2)return;
 let i=tabs.findIndex(t=>t.getAttribute('aria-selected')==='true');i=(i+d+tabs.length)%tabs.length;tabs[i].click();tone(500,700,.06,'triangle',.02);padFocus(null);padFC=null;requestAnimationFrame(()=>{if(padOn&&padRoot()===root)padEnsure(root)})}
function padPress(el){if(!el)return;if(el.matches('input,textarea,select')){el.focus();return}const r=el.getBoundingClientRect();padFC={x:r.left+r.width/2,y:r.top+r.height/2};el.click()}
function padPoll(dt){const g=padGet();if(!g){if(padOn)padSet(false);padPrev=[];return}
 const C=padCalib(g),bt=g.buttons.map((b,i)=>{const on=b.pressed||b.value>.5||!!(g.lt&&g.lt[i]);if(C.stuck[i]){if(!on)C.stuck[i]=false;return false}return on});if(g.lt)g.lt=[];
 const ax=[0,1,2,3].map(i=>{const b=C.base[i],v=g.axes[i];return b==null||v==null?0:Math.max(-1,Math.min(1,v-b))}),dn=i=>bt[i]&&!padPrev[i],upB=i=>!bt[i]&&padPrev[i];
 const L=padStick(ax[0],ax[1],.24),Rs=padStick(ax[2],ax[3],.28);
 const dp={x:(bt[PB.RIGHT]?1:0)-(bt[PB.LEFT]?1:0),y:(bt[PB.DOWN]?1:0)-(bt[PB.UP]?1:0)};
 const big=v=>v&&Math.hypot(v.x,v.y)>.5,act=bt.some((v,i)=>v&&!padPrev[i])||(padOn&&bt.some(Boolean))||big(L)||big(Rs);if(act)padT=performance.now();if(!padOn&&act){padSet(true);popPad(g)}else if(bt.some((v,i)=>v&&!padPrev[i]))inPopTouch();
 if(!padOn){padPrev=bt;return}
 if(state==='play'&&p){
  // andar
  let mx=dp.x||(L?L.x:0),my=dp.y||(L?L.y:0);if(mx||my){joy.x=mx;joy.y=my;padMv=1}else if(padMv){joy.x=joy.y=0;padMv=0}
  // mira e ataque básico pelo analógico direito
  if(Rs){atkV={x:Rs.x,y:Rs.y};padRs=1;if(aimInd)aimInd.v=atkV}else if(padRs){atkV=null;padRs=0;if(aimInd)aimInd.v=null}
  if(dn(PB.A)&&spot){padASp=1;interact()}if(!bt[PB.A])padASp=0;
  const fire=(bt[PB.A]&&!padASp)||(Rs&&Math.hypot(Rs.x,Rs.y)>.75&&!aimInd);
  if(fire&&!padAOn){atkHeld=true;padAOn=1}else if(!fire&&padAOn){atkHeld=false;padAOn=0}
  // habilidades: segura para ver o alcance e mirar com o analógico direito, solta para lançar
  for(const b in PSK){const id=S.eq[PSK[b]];if(dn(b)){if(!id)continue;if(quick||!lv(id)||!SKM[id])tryCast(id,atkV||undefined);else{padSk[b]=id;aimInd={id,v:atkV}}}
   else if(upB(b)&&padSk[b]){const sid=padSk[b];delete padSk[b];const v=aimInd&&aimInd.id===sid?aimInd.v:atkV;if(aimInd&&aimInd.id===sid)aimInd=null;tryCast(sid,v||undefined)}}
  if(dn(PB.B))dodge();if(dn(PB.LT))usePot('v');if(dn(PB.RT))usePot('m');if(dn(PB.L3))drink();if(dn(PB.R3))eat();
  // Select: tocar abre o mapa, segurar meio segundo acende ou apaga a tocha
  if(dn(PB.SEL))padSel=performance.now();else if(bt[PB.SEL]&&padSel&&performance.now()-padSel>450){padSel=0;toggleTorch()}else if(upB(PB.SEL)&&padSel){padSel=0;padStop();openMap()}
  if(dn(PB.START)){padStop();openMenu(tab)}
 }else if(PCOV[state]){const root=padRoot();
  if(state==='map'&&(dn(PB.SEL)||dn(PB.START))){closeMap()}
  else if(state==='menu'&&dn(PB.START)){closeMenu()}
  else{const v=dp.x||dp.y?dp:L?(Math.abs(L.x)>Math.abs(L.y)?{x:Math.sign(L.x),y:0}:{x:0,y:Math.sign(L.y)}):null,key=v&&v.x+','+v.y;
   if(!v)padNav.d=null;else if(key!==padNav.d){padNav.d=key;padNav.t=.38;padMove(root,v.x,v.y)}else if((padNav.t-=dt)<=0){padNav.t=.11;padMove(root,v.x,v.y)}
   if(Rs){const sc=padScrollBox(padFoc||root.querySelector('.pane.on')||root);if(sc)sc.scrollBy({top:Rs.y*700*dt})}
   if(dn(PB.A)){padEnsure(root);padPress(padFoc)}
   if(dn(PB.B)){if(state!=='title')padKey('Escape');else if(document.activeElement&&document.activeElement.matches('input'))document.activeElement.blur()}
   if(dn(PB.LB))padTab(root,-1);if(dn(PB.RB))padTab(root,1);
   if(PCOV[state]&&padRoot()===root)padEnsure(root)}
 }else if(state==='cut'||state==='end'||state==='craft'){if(dn(PB.A)||(state==='cut'&&dn(PB.B)))padKey(' ')}
 if(state!=='play'){if(padMv){joy.x=joy.y=0;padMv=0}padSk={};if(padAOn){atkHeld=false;padAOn=0}}
 if(!PCOV[state]&&padFoc)padFocus(null);
 padPrev=bt}
function padStop(){padSk={};aimInd=null;if(padAOn){atkHeld=false;padAOn=0}if(padMv){joy.x=joy.y=0;padMv=0}}
// aviso (pop-up) quando o jogo percebe um controle ou o teclado
let inMode=null,popT=null,popAt=0,padSeen='';
const KSVG='<svg viewBox="0 0 64 40" aria-hidden="true"><rect x="2" y="6" width="60" height="30" rx="5" fill="#2a170b"/><g fill="#f3e3bd">'+[0,1,2,3,4,5,6,7,8].map(i=>`<rect x="${7+i*6}" y="11" width="4.5" height="5" rx="1"/>`).join('')+[0,1,2,3,4,5,6,7].map(i=>`<rect x="${10+i*6}" y="19" width="4.5" height="5" rx="1"/>`).join('')+'<rect x="17" y="27" width="30" height="5" rx="1"/></g></svg>';
const GSVG='<svg viewBox="0 0 64 40" aria-hidden="true"><path d="M14 8h36c7 0 11 6 12 14l1 7c1 6-6 9-10 4l-5-6H16l-5 6c-4 5-11 2-10-4l1-7C3 14 7 8 14 8z" fill="#2a170b"/><g fill="#f3e3bd"><rect x="13" y="15" width="3.5" height="11" rx="1"/><rect x="9.25" y="18.75" width="11" height="3.5" rx="1"/><circle cx="48" cy="15.5" r="2.4"/><circle cx="48" cy="25.5" r="2.4"/><circle cx="43" cy="20.5" r="2.4"/><circle cx="53" cy="20.5" r="2.4"/><circle cx="25" cy="27" r="3.4"/><circle cx="39" cy="27" r="3.4"/></g></svg>';
function inPop(kind,title,sub,rows,foot){const el=$('inpop');el.className='inpop on '+kind;
 el.innerHTML=`<div class="ipi">${kind==='kb'?KSVG:GSVG}</div><div class="ipt"><b>${esc(title)}</b>${sub?`<small>${esc(sub)}</small>`:''}${rows?`<dl>${rows.map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`:''}${foot?`<p>${esc(foot)}</p>`:''}</div>`;
 popAt=performance.now();clearTimeout(popT);popT=setTimeout(inPopOff,rows?7000:3500);tone(700,1100,.12,'triangle',.03)}
function inPopOff(){clearTimeout(popT);const el=$('inpop');if(el)el.classList.remove('on')}
function inPopTouch(){if(performance.now()-popAt>900)inPopOff()}
$('inpop').addEventListener('pointerdown',e=>{e.stopPropagation();inPopOff()});
function popPad(g){padInfo(g);const L=PL(),k=g&&g.id||'?';if(inMode==='pad'&&padSeen===k)return;inMode='pad';padSeen=k;
 inPop('gp','Controle conectado',padName+(padKind==='ps'?' · botões de PlayStation':''),[['Analógicos','andar e mirar'],[L.A,'interagir ou atacar'],[L.B,'esquiva'],[`${L.X} ${L.Y} ${L.LB} ${L.RB}`,'habilidades'],[`${L.LT} ${L.RT}`,'poções'],[L.START,'menu (lista completa em Jogo)']],'Aperte qualquer botão para continuar')}
function popKb(){if(inMode==='kb')return;inMode='kb';
 inPop('kb','Teclado em uso',touchMode?'Os botões de toque continuam na tela':'',[['WASD','andar'],['Clique','atacar e mirar'],['Shift','esquiva'],['Q E R F','habilidades'],['Espaço','interagir'],['Tab','menu (lista completa em Jogo)']],'Aperte qualquer tecla para continuar')}
addEventListener('gamepadconnected',e=>popPad(e.gamepad));
addEventListener('gamepaddisconnected',()=>{if(!padGet()){padSet(false);if(inMode==='pad'){inMode=null;padSeen='';inPop('gp','Controle desconectado','Use o teclado, o mouse ou a tela de toque')}}});
const padIdle=()=>performance.now()-padT>600;
addEventListener('keydown',e=>{if(!e.isTrusted)return;if(padOn&&padIdle())padSet(false);inPopTouch();if(!padOn&&!(e.target&&e.target.matches&&e.target.matches('input,textarea'))&&!/^(Unidentified|Gamepad)/.test(e.key))popKb()},true);
{let mx0=0,my0=0;addEventListener('pointermove',e=>{if(!padOn)return;if(!padIdle())return;if(e.pointerType==='touch'){padSet(false);return}if(Math.abs(e.screenX-mx0)+Math.abs(e.screenY-my0)>12&&(mx0||my0))padSet(false);mx0=e.screenX;my0=e.screenY},true);
addEventListener('pointerdown',e=>{if(!e.isTrusted)return;if(padOn&&padIdle())padSet(false);if(!padOn&&e.pointerType==='touch')inMode='touch'},true)}
// versão nova do jogo: o service worker novo assume e a página recarrega no título (no meio da partida, espera voltar ao título)
let updReady=false;
try{if('serviceWorker' in navigator&&location.protocol==='https:'&&!CAPP&&!/claude/.test(location.hostname)){const had=!!navigator.serviceWorker.controller;
navigator.serviceWorker.register('sw.js').then(r=>{document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})})}).catch(()=>{});
navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!had||updReady)return;updReady=true;if(state==='title')location.reload()})}}catch(e){}
$('frame').addEventListener('pointerdown',e=>{if(state!=='cut')return;e.preventDefault();e.stopPropagation();advCut()},true);
if(/[?&]debug\b/.test(location.search))window.__g={solids,AIP,ALT,openShop,get gems(){return gems},get loot(){return loot},get p(){return p},get S(){return S},get en(){return en},get state(){return state},get vils(){return vils},talkNpc,findPath,VAREAS,VHOMES,RONDA,NPCS,PL:PLANTS,talkMayor,sceneVictory,spawn,Z:ZONES,enterGuild,exitGuild,openMap,startSlot,follow,enterRoom,get al(){return al},tryCast,recompute,renderMenu:()=>0,solidAt,PAGES,exitRoom,ROOMS,learn,readLore,towerDoor,get spotv(){return spot},skip(){let n=0;while(cut&&n++<30){cut.i=cut.steps.length-1;nextCut()}},get W(){return W},get cam(){return cam},get spot(){return spot},get props(){return props},studyGrimoire,kill,
 update,hit,usePot,burst,OPC,PMAX,PMAX_LEVE,get parts(){return parts},mouse,aim,joy,keys,lvM,get st(){return st},get cd(){return cd},get cam(){return cam},get ep(){return ep},get ebombs(){return ebombs},get waves(){return waves},setState(v){state=v},setHitLog(o){hitLog=o},pause(v){tPause=!!v;last=performance.now()},newSave,clean,TYPES,DIFS,get time(){return time}};// só para testes
