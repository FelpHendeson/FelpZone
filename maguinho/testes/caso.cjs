// Investigação e cartas (v61): escutar portas, ligar pistas no caderno, confirmar, vigiar a torre, cartas com condição, encontros,
// emboscadas e o save no formato 9.
const {servir,abrir,jogar,confere,resultado,chromium}=require('./lib.cjs');
(async()=>{const sv=await servir(),br=await chromium.launch();
try{
 const {pg,erros}=await abrir(br,sv.url);
 const s=await pg.evaluate(()=>{const n=newSave(),v=newSave();delete v.inq;v.v=8;v.gold=77;const a=clean(v),b=clean({...n,inq:{c:{sempre:2,'x y':1,erro_tib:9},l:{bento:1,zzz:2},t:{bento:3},d:4,e:['admira',2,9],f:-3}}),c=clean({...n,inq:'lixo'});return{v:n.v,a:JSON.stringify(a.inq),g:a.gold,b:JSON.stringify(b.inq),c:JSON.stringify(c.inq)}});
 const VAZIO='{"c":{},"l":{},"t":{},"d":0,"e":null,"f":0}';
 confere(s.v===9&&s.a===VAZIO&&s.g===77&&s.c===VAZIO,'save novo no formato 9; o antigo ganha o caderno vazio e mantém o resto');
 confere(s.b==='{"c":{"sempre":2,"erro_tib":2},"l":{"bento":1,"zzz":2},"t":{"bento":3},"d":4,"e":["admira",2],"f":0}','o caderno é conferido ao abrir '+s.b);
 await jogar(pg,{lvl:14,story:4,clk:720,gold:500,sk:{base:4},ach:{cls1:1,hist2:1}},'normal');
 await pg.evaluate(()=>{__g.pause(1);escMin=0;window.passa=s=>{for(let i=0;i<s*60;i++)update(1/60)};window.vai=(x,y)=>{p.x=x;p.y=y;p.hp=st.maxHp;p.inv=1;if(cut)__g.skip();update(1/60)};
  // responde a conversa: em cada escolha, a opção que contém o texto da vez
  window.fala=R=>{let k=0,n=0;const t=[];while(cut&&n++<200){if(cut.esc){const i=cut.esc.findIndex(e=>R[k]&&e[0].includes(R[k]));k++;t.push(cut.esc.map(e=>e[0]).join('/'));cutEscolhe(i<0?cut.esc.length-1:i)}else{const q=cut.steps[cut.i];if(Array.isArray(q))t.push(q.join('|'));nextCut()}}return t.join(' ¦ ')}});
 const l=await pg.evaluate(()=>{const K=(x,y)=>(x/6|0)+','+(y/6|0),seen=new Set([K(p.x,p.y)]),f=[[p.x,p.y]];while(f.length){const [x,y]=f.pop();for(const [a,b] of [[6,0],[-6,0],[0,6],[0,-6]]){const X=x+a,Y=y+b,k=K(X,Y);if(seen.has(k)||X<WX0||X>WW||Y<WY0||Y>WH||solidAt(X,Y))continue;seen.add(k);f.push([X,Y])}}const T=[['encruzilhada',ENCR.x,ENCR.y],...CONC.filter(c=>c.at).map(c=>[c.id,...c.at])];return T.filter(([n,x,y])=>![0,6,-6].some(a=>[0,6,-6].some(b=>seen.has(K(x+a,y+b))))).map(q=>q[0])});
 confere(!l.length,'a encruzilhada e o barranco são alcançáveis a pé '+l.join());
 // ---- dados ----
 const d=await pg.evaluate(()=>{const quem=new Set([...Object.keys(WHO),'lv']),r=[];for(const c of CONC){for(const [w] of c.fala)if(!quem.has(w))r.push(c.id+':'+w);if(!LOREM[c.a]||!LOREM[c.b])r.push(c.id)}for(const c of CTS){if(!c.op.length)r.push(c.id);for(const o of c.op)for(const [w] of o.fala)if(!quem.has(w))r.push(c.id+':'+w)}return{r,n:[CONC.filter(c=>c.ok).length,CONC.filter(c=>!c.ok).length,CTS.length],cls:Object.keys(CLS).filter(k=>!CTS.some(c=>c.cls===k))}});
 confere(!d.r.length&&d.n.join()==='4,2,10'&&!d.cls.length,'quatro conclusões certas, duas erradas, e carta própria para cada classe '+JSON.stringify(d));
 // ---- caderno ----
 const e=await pg.evaluate(()=>{const o={};S.clk=1380;vai(612,622);o.dePe=spot.a;p.agx=1;update(1/60);o.abaixado=spot.a;spot.f();o.conta=/desviava daquele mato/.test(fala([]));o.sabe=S.lore.r_porta;S.clk=720;vai(850,330);p.agx=1;update(1/60);o.dia=/Escutar/.test(spot.a);p.agx=0;
  S.lore.b_atlas=S.lore.p_recibo=S.lore.r_cant=S.lore.p_teo=1;openMenu('diary');const b=id=>document.querySelector(`#pDiary [data-cad=${id}]`),liga=()=>document.querySelector('#pDiary [data-cadl]');if(!b('b_atlas')){tab='diary';renderDiary()}
  b('b_atlas').click();o.uma=liga().disabled;b('p_teo').click();liga().click();o.nada=[Object.keys(S.inq.c).length,/não acha o fio/.test($('pDiary').textContent)].join();b('p_teo').click();if(!casoSel.includes('b_atlas'))b('b_atlas').click();b('r_porta').click();liga().click();o.liga=S.inq.c.sempre;o.hud=/barranco/.test($('qtrack').textContent);
  casoLiga('r_cant','p_recibo');o.err=S.inq.c.erro_tib;closeMenu();
  const c=CONCM.sempre;vai(...c.at);o.vdia=!!spot&&spot.a==='Vigiar';S.clk=1380;en=[];update(1/60);const sp=S.skillPts;o.vnoite=spot&&spot.a;spot.f();fala([]);o.fim=[S.inq.c.sempre,S.skillPts>sp,casoCertas()].join();
  const v=ROOMS.loja.npc.find(v=>v.id==='tib'),r=S.inv.caju||0;npcTalk(v);o.tib=/caixote/.test(fala([]));o.tibf=[S.inq.c.erro_tib,(S.inv.caju||0)-r,casoCertas()].join();
  S.lore.p_lad=1;casoLiga('p_lad','p_teo');const g=S.gold;talkNpc(vils.find(v=>v.id==='aurelio'));o.aur=/vergonha vira herança/.test(fala([]));o.ouro=S.gold-g;
  S.lore.b_noite=S.lore.p_tunica=S.lore.pg2=1;casoLiga('b_noite','p_tunica');casoLiga('p_recibo','pg2');talkNpc(vils.find(v=>v.id==='aurelio'));fala([]);const ap=S.attrPts;npcTalk(ROOMS.guild.npc.find(v=>v.id==='ir'));fala([]);o.tudo=[casoCertas(),S.attrPts-ap,S.ach.deduz].join();return o});
 confere(e.dePe==='Entrar na hospedaria'&&e.abaixado==='Escutar atrás da porta'&&e.conta&&e.sabe===1&&!e.dia,'à noite, abaixado, dá para escutar atrás da porta '+JSON.stringify([e.dePe,e.abaixado,e.dia]));
 confere(e.uma&&e.nada==='0,true'&&e.liga===1&&e.hud,'o caderno liga duas pistas, e avisa quando não há fio '+JSON.stringify([e.uma,e.nada,e.liga,e.hud]));
 confere(!e.vdia&&e.vnoite==='Vigiar'&&e.fim==='2,true,1','a vigia só acontece de noite e confirma a conclusão '+JSON.stringify([e.vdia,e.vnoite,e.fim]));
 confere(e.err===1&&e.tib&&e.tibf==='2,1,1','o palpite errado leva a outra cena e não conta como confirmado '+JSON.stringify([e.tib,e.tibf]));
 confere(e.aur&&e.ouro===400&&e.tudo==='4,2,1','Dom Aurélio e a capitã confirmam o resto, e as quatro dão a conquista '+JSON.stringify([e.ouro,e.tudo]));
 // ---- cartas ----
 const c=await pg.evaluate(()=>{const o={},zera=()=>{S.inq.l={};S.inq.t={};S.inq.e=null;S.inq.d=0;encLuta=false;S.ord=ordNova();S.cls='mago'},pode=()=>CTS.filter(cartaVale).map(c=>c.id).join();zera();S.hero=0;o.basico=pode();S.cls='assassino';o.assassino=pode();S.cls='mago';S.ord.fama=400;o.fama=pode();S.ord.fama=0;S.ord.sus=40;o.sus=pode();S.ord.sus=0;S.hero=1;S.ord.e.necro=3;S.ord.c.necro=2;o.cargo2=/subordinado/.test(pode());S.ord.c.necro=3;o.cargo3=/subordinado/.test(pode());S.hero=0;
  zera();S.clk=1440*3+600;encT=0;cut=null;state='play';vai(700,500);passa(1.1);o.um=cartasEspera().length;passa(2);o.mesmo=cartasEspera().length;for(let i=0;i<6;i++){S.clk+=1440;passa(1.1)}o.max=cartasEspera().length;
  zera();S.lvl=4;S.clk+=1440;passa(1.1);o.cedo=cartasEspera().length;S.lvl=14;
  zera();S.inq.d=999;S.inq.l.bento=1;openPlace('inn');const b=document.querySelector('#plPane [data-cart=bento]');o.inn=!!b;const f=S.ord.fama;b.click();o.guarda=/Guardar para depois/.test(fala(['Guardar']));o.g2=S.inq.l.bento;cartaLe(CTM.bento);fala(['mesmo com medo']);o.resp=[S.inq.l.bento,S.ord.fama-f].join();
  // sem dinheiro não paga; repete depois de quatro dias
  S.ord.sus=50;S.gold=10;cartaLe(CTM.bilhete);fala(['Pagar']);o.pobre=[S.inq.l.bilhete||0,S.gold,S.ord.sus].join();S.gold=500;cartaLe(CTM.bilhete);fala(['Pagar']);o.paga=[S.gold,S.ord.sus].join();S.ord.sus=50;const v1=cartaVale(CTM.bilhete);S.clk+=1440*4;o.volta=[v1,cartaVale(CTM.bilhete),cartaVale(CTM.bento)].join();
  // carta falsa: examinar mostra a pista e volta às opções; o encontro é só à noite; a emboscada paga quando todos caem
  zera();S.inq.d=999;S.lvl=14;cartaLe(CTM.admira);const t=fala(['Examinar','Ir ao encontro']);o.lacre=/cera preta/.test(t)&&(t.match(/Examinar/g)||[]).length===1;o.marcado=JSON.stringify(S.inq.e);cartaLe(CTM.bento);S.inq.l={};S.inq.l.meianoite=1;fala([]);
  cartaLe(CTM.meianoite);fala(['Ir sozinho']);o.umso=[S.inq.l.meianoite,S.inq.e[0]].join();S.clk=1440*9+720;en=[];vai(ENCR.x,ENCR.y);o.dia=!!spot&&/encontro/.test(spot.a);S.clk=1440*9+1380;update(1/60);o.noite=spot&&spot.a;const x0=S.gold;spot.f();fala([]);o.lobos=en.filter(e=>e.carta).length;
  // fugir para a vila encerra e deixa tentar de novo
  vai(700,500);passa(1.1);o.fuga=[en.filter(e=>e.carta).length,!!S.inq.e].join();vai(ENCR.x,ENCR.y);spot.f();fala([]);for(const e of [...en])if(e.carta){e.hp=0;kill(e)}o.vence=[S.inq.e,S.gold-x0].join();
  zera();S.cls='assassino';S.inq.e=['meianoite',1];update(1/60);const x1=S.gold;spot.f();o.conv=/difícil de contar/.test(fala([]));o.convf=[S.inq.e,S.gold-x1].join();S.cls='mago';
  zera();S.inq.e=['naoexiste',1];casoHud();update(1/60);o.estranho=true;return o});
 confere(c.basico==='bento,academia'&&c.assassino==='bento,meianoite'&&/admira/.test(c.fama)&&/bilhete/.test(c.sus)&&!c.cargo2&&c.cargo3,'as cartas dependem de classe, fama, suspeita e cargo '+JSON.stringify([c.basico,c.assassino,c.fama,c.sus,c.cargo2,c.cargo3]));
 confere(c.um===1&&c.mesmo===1&&c.max<=3&&c.cedo===0,'chega uma por dia, no máximo três esperando, a partir do nível 5 '+JSON.stringify([c.um,c.mesmo,c.max,c.cedo]));
 confere(c.inn&&c.guarda&&c.g2===1&&c.resp==='2,6','lê na hospedaria, guarda para depois e responde '+JSON.stringify([c.inn,c.guarda,c.g2,c.resp]));
 confere(c.pobre==='0,10,50'&&c.paga==='300,20'&&c.volta==='false,true,false','pagar cobra de verdade, e só algumas voltam '+JSON.stringify([c.pobre,c.paga,c.volta]));
 confere(c.lacre&&c.marcado==='["admira",2]'&&c.umso==='1,admira'&&!c.dia&&c.noite==='Ir ao encontro','examinar o lacre dá a dica, e o encontro é um só, de noite '+JSON.stringify([c.lacre,c.marcado,c.umso,c.dia,c.noite]));
 confere(c.lobos===5&&c.fuga==='0,true'&&/^,3[23]0$/.test(c.vence)&&c.conv&&c.convf===',260'&&c.estranho,'emboscada: fugir deixa tentar de novo, vencer paga; conversa também paga '+JSON.stringify([c.lobos,c.fuga,c.vence,c.convf]));
 confere(!erros.length,'sem erros na página '+erros.join(' | '));
}finally{await br.close();sv.fechar()}
process.exit(resultado()?1:0)})().catch(e=>{console.error(e);process.exit(1)});
