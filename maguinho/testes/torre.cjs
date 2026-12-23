// A torre por dentro (v57): cenários separados, enigma, jardim, chefe do subsolo, base e save. FOTO=/tmp/x grava imagens.
const {servir,abrir,jogar,confere,resultado,chromium,devices}=require('./lib.cjs');
const FOTO=process.env.FOTO,foto=(pg,n)=>FOTO?pg.screenshot({path:`${FOTO}-${n}.png`}):null;
(async()=>{const sv=await servir(),br=await chromium.launch();
try{
 const {pg,erros}=await abrir(br,sv.url),HEROI={lvl:22,story:6,hero:1,nec:1,skillPts:3,ach:{aurv:1,hist2:1},lore:{p_grim:1},sk:{base:8,chamas:10,nova:7,meteoro:5}};
 // save: formato atual, campo novo limpo, save antigo entra sem perder nada
 const s=await pg.evaluate(()=>{const a=newSave(),b=clean({...a,v:5,tor:undefined,gold:77}),c=clean({...a,tor:{v:{salao:1},s:{salao_dorm:50,x:'z'},b:9,f:null},bosses:{...a.bosses,primeiro:-3}});return{v:a.v,b:JSON.stringify(b.tor),g:b.gold,c:JSON.stringify(c.tor),p:c.bosses.primeiro}});
 confere(s.v===9&&s.b==='{"v":{},"s":{},"b":{},"f":{}}'&&s.g===77,'save novo no formato 9; o antigo ganha a torre vazia e mantém o resto');
 confere(/"salao_dorm":50/.test(s.c)&&!/"x"/.test(s.c)&&!s.p,'progresso estragado da torre é limpo ('+s.c+')');
 await jogar(pg,{...HEROI,story:4,hero:0,nec:0},'normal');
 const t=await pg.evaluate(()=>{const o={};S.story=3;closePlace&&0;const h=TORPL.escada();S.story=4;const g=TORPL.escada();o.ini=[(h.match(/data-id/g)||[]).length,(g.match(/data-id="(\w+)"/g)||[]).join()];return o});
 confere(t.ini[0]===0&&t.ini[1]==='data-id="salao"','antes de Ladislau, só o salão dos aprendizes abre');
 // todas as salas e todos os pontos de ação são alcançáveis; ninguém nasce dentro da parede
 await jogar(pg,HEROI,'normal');await pg.evaluate(()=>{cargaMin=0;__g.pause(1)});
 for(const id of ['salao','biblio','ossario','jardim','coracao']){const r=await pg.evaluate(async id=>{const ok=await cenaVai(id),Q=cena,st0=Q.portas.map(d=>d.ab),K=(x,y)=>(x/4|0)+','+(y/4|0),seen=new Set([K(p.x,p.y)]),f=[[p.x,p.y]],anda=()=>{while(f.length){const [x,y]=f.pop();for(const [a,b] of [[4,0],[-4,0],[0,4],[0,-4]]){const k=K(x+a,y+b);if(!seen.has(k)&&!cenaSolid(x+a,y+b)){seen.add(k);f.push([x+a,y+b])}}}};
   anda();const fechadas=Q.salas.filter(q=>![...seen].some(k=>{const [a,b]=k.split(',').map(v=>v*4);return naSala(q,a,b)})).map(q=>q.k).join();for(const d of Q.portas)d.ab=1;f.push([p.x,p.y]);for(const k of [...seen]){const [a,b]=k.split(',').map(v=>v*4);f.push([a+(p.x%4),b+(p.y%4)])}anda();
   const perto=q=>{for(let a=-18;a<=18;a+=4)for(let b=-18;b<=18;b+=4)if(Math.hypot(a,b)<(q.r||20)-1&&seen.has(K(q.x+a,q.y+b)))return 1};
   const o={ok,fechadas,longe:Q.spots.filter(q=>!perto(q)).map(q=>q.a),salas:Q.salas.filter(q=>![...seen].some(k=>{const [a,b]=k.split(',').map(v=>v*4);return naSala(q,a,b)})).map(q=>q.k),presos:en.filter(e=>solidAt(e.x,e.y)).length,mundo:en.filter(e=>!e.z.sala).length,lore:Q.spots.filter(q=>q.lore&&!LOREM[q.lore]).length};Q.portas.forEach((d,i)=>d.ab=st0[i]);__g.draw&&__g.draw();return o},id);
  confere(r.ok&&!r.longe.length&&!r.salas.length&&!r.presos&&!r.mundo&&!r.lore,`${id}: tudo alcançável (fechado no começo: ${r.fechadas||'nada'}) ${JSON.stringify([r.longe,r.salas,r.presos])}`)}
 const passa=`window.passa=(s,f)=>{for(let i=0;i<s*60;i++){if(f&&f(i)===false)return i/60;__g.update(1/60)}return s};window.limpa=k=>{for(const e of en)if(e.z.sala&&e.z.sala.k===k&&!e.dead){e.rev=1;e.hp=0;kill(e)}passa(.1)};window.vai=(x,y)=>{p.x=x;p.y=y;p.inv=1e9};window.usa=a=>{const q=cena.spots.find(q=>q.a.includes(a));vai(q.x,q.y+4);const s=cenaSpot();if(s&&s.a.includes(a)){s.f();return 1}return s&&s.a}`;
 await pg.evaluate(passa);
 // salão: insepulto levanta uma vez; portas abrem com as salas vencidas; baú; volta à vila
 const a=await pg.evaluate(async()=>{const o={};S.tor=newSave().tor;await cenaVai('salao');const e=en.find(e=>e.type==='insepulto');vai(e.z.x,e.z.y);e.hp=0;hurt(e,1,'#fff');o.cai=!e.dead&&e.caido>0;passa(3);o.levanta=!e.dead&&e.hp>1&&!(e.caido>0);hurt(e,9999,'#fff');o.morre=!!e.dead;
  const f=en.find(e=>e.type==='insepulto'&&!e.dead);f.mode='chase';f.burn=2;hurt(f,9999,'#fff');o.fogo=!!f.dead;
  const q=cena.S.dorm,m=en.find(e=>e.z===q.z&&!e.dead);m.mode='idle';vai(cena.S.centro.cx,cena.S.centro.cy);passa(1);o.parede=m.mode==='idle';
  o.antes=cena.portas.map(d=>d.ab).join();limpa('dorm');o.desp=cena.portas[0].ab;for(const k of ['centro','refei','aula'])limpa(k);o.depois=cena.portas.map(d=>d.ab).join();
  const g=S.gold,pv=S.inv.pv2||0;o.bau=usa('baú')===1&&S.gold===g+120&&(S.inv.pv2||0)===pv+2;o.vazio=usa('baú')!==1;
  loot.push({id:'runa',x:p.x+200,y:p.y,t:0});const r=S.inv.runa||0;cenaSai();o.vila=!cena&&p.room==='torre'&&en.length>20&&en.every(e=>!e.z.sala);o.n=[en.length,en.filter(e=>e.z.sala).length,p.room];o.pega=(S.inv.runa||0)>r;
  p.room=0;state='play';await cenaVai('salao');o.limpo=en.length;S.clk+=1500;cenaSai();await cenaVai('salao');o.volta=en.length;o.aberta=cena.portas.map(d=>d.ab).join();return o});
 confere(a.cai&&a.levanta&&a.morre&&a.fogo,'insepulto cai, levanta uma vez, e o fogo impede '+JSON.stringify([a.cai,a.levanta,a.morre,a.fogo]));
 confere(a.parede,'monstro de outra sala não percebe o mago pela parede');
 confere(a.antes==='0,0'&&a.desp&&a.depois==='1,1','portas abrem quando as salas são vencidas');
 confere(a.bau&&a.vazio,'baú abre uma vez só');confere(a.vila&&a.pega,'voltar à vila devolve os monstros do mapa e leva o que ficou no chão '+JSON.stringify([a.vila,a.pega,a.n]));
 confere(a.limpo===0&&a.volta>10&&a.aberta==='1,1','sala vencida fica limpa por um dia; depois os mortos voltam e a porta segue aberta ('+a.limpo+', '+a.volta+')');
 // biblioteca: ordem errada chama grimórios, certa abre o gabinete
 const b=await pg.evaluate(async()=>{const o={};cenaSai();await cenaVai('biblio');limpa('nave');o.preso=!cena.portas[0].ab;const n=en.length;usa('Lua');o.errou=en.length===n+2&&!S.tor.f.pedestais;for(const k of ['Maré','Lua','Osso','Vela'])usa(k);passa(.1);o.abre=!!S.tor.f.pedestais&&!!cena.portas[0].ab;usa('Ler o poema');__g.skip();o.leu=!!S.lore.t_ordem;state='play';return o});
 confere(b.preso&&b.errou&&b.abre,'biblioteca: a ordem errada chama dois grimórios, a certa abre o gabinete '+JSON.stringify(b));confere(b.leu,'o poema entra no diário');
 // jardim: saída errada volta ao começo, quatro certas abrem o caminho
 const j=await pg.evaluate(async()=>{const o={};cenaSai();await cenaVai('jardim');const Q=cena,sai=s=>{limpa('jardim');passa(.1);const [x,y]=[[17*16,3*16],[3*16,13*16+4],[31*16,13*16+4]][s];vai(CEN0+x,y);passa(.05)};o.trava=!Q.portas[0].ab;sai(Q.certa);o.um=Q.volta;sai((Q.certa+1)%3);o.zero=Q.volta;for(let i=0;i<4;i++)sai(Q.certa);o.fim=Q.volta===4&&!!S.tor.f.jardim;vai(CEN0+17*16,3*16);__g.update(1/60);for(let i=0;i<200&&!(cena.id==='coracao'&&state==='play');i++)await new Promise(r=>setTimeout(r,20));o.desce=cena.id;return o});
 confere(j.trava&&j.um===1&&j.zero===0&&j.fim&&j.desce==='coracao','jardim: erra e volta ao começo, quatro certas descem ao coração '+JSON.stringify(j));
 // Tomé: cena, selo com três círculos, exposto, prêmio e base
 const c=await pg.evaluate(async()=>{const o={},q=cena.S.arena,e=en.find(e=>e.type==='primeiro');vai(q.cx,q.y1-40);passa(.1);o.cena=!!cut||state==='cut';__g.skip();if(state==='cut')state='play';passa(.2);o.luta=e.mode==='chase';
  return o});
 const d=await pg.evaluate(async()=>{const o={},q=cena.S.arena;const e=en.find(e=>e.type==='primeiro');e.mode='chase';e.hp=e.max*.6;vai(q.cx,q.cy+90);passa(.3);o.selo=!!e.selo;const h=e.hp;hurt(e,500,'#fff');o.imune=e.hp===h;
  const pisa=()=>{for(const c of e.selo.c.slice()){vai(c.x,c.y);passa(1.2)}};pisa();o.exposto=!e.selo&&e.stun>0;const h1=e.hp;hurt(e,100,'#fff');o.mais=h1-e.hp;passa(6);e.hp=e.max*.3;passa(.3);o.selo2=!!e.selo;o.lacaios=en.filter(m=>m.minion&&!m.dead).length;
  vai(cena.S.ante.cx,cena.S.ante.cy);passa(.3);o.desiste=!e.selo&&e.mode!=='chase';passa(4);o.cura=e.hp===e.max;vai(q.cx,q.cy+90);e.mode='chase';e.q1=e.q2=1;const sk=S.skillPts;e.hp=1;hurt(e,99999,'#fff');o.morto=!!e.dead&&S.bosses.primeiro===1&&S.skillPts>=sk+3&&S.own.includes('tome');passa(3);o.fim=state==='cut'||!!cut;__g.skip();if(state==='cut')state='play';passa(.1);
  cenaSai();const X=ROOMS.torre.spots.filter(s=>s.cond).map(s=>[s.a,!!s.cond()]);o.x=X;o.base=X.every(q=>q[1])&&X.length===5;openPlace('cartas');o.carta=document.getElementById('pl').textContent.includes('Amaro');closePlace();S.clk+=1500;o.cartas=cartasOk().length;openPlace('oficina');o.of=!!document.querySelector('#pl [data-c]');closePlace();save();o.save=JSON.parse(localStorage.getItem('maguinho-slot-0')).tor.f.base>0;return o});
 confere(c.cena&&c.luta,'Tomé fala antes da luta '+JSON.stringify(c));confere(d.selo&&d.imune&&d.exposto,'selo: imune até pisar nos três círculos, depois fica exposto');
 confere(d.mais>=150,'exposto leva mais dano ('+d.mais+' em vez de 100)');confere(d.selo2&&d.lacaios>=3,'segundo selo com aprendizes ('+d.lacaios+')');confere(d.desiste&&d.cura,'sair da arena desfaz o selo e cura '+JSON.stringify([d.desiste,d.cura]));
 confere(d.morto&&d.fim,'vitória dá o cajado, 3 pontos e a cena');confere(d.base&&d.carta&&d.cartas===4&&d.of&&d.save,'a torre vira base: cama, oficina e cartas '+JSON.stringify([d.base,d.carta,d.cartas,d.of,d.save,d.x]));
 // desmaiar dentro da torre acorda na vila
 const m=await pg.evaluate(async()=>{p.room=0;state='play';await cenaVai('ossario');p.inv=0;p.hp=1;hit(9999,'x');passa(12);return{cena:!!cena,hp:p.hp,x:p.x<CENX0,en:en.every(e=>!e.z.sala)}});
 confere(!m.cena&&m.hp>0&&m.x&&m.en,'desmaiar na torre acorda fora dela '+JSON.stringify(m));
 confere(!erros.length,'sem erros na página '+erros.slice(0,3));await pg.close();
 // celular deitado: carregamento de verdade, tela inteira e botão de ação
 const q=await abrir(br,sv.url,{ctx:{...devices['Pixel 5 landscape']}});await jogar(q.pg,HEROI,'normal');
 const w=q.pg.evaluate(()=>cenaVai('salao'));await q.pg.waitForTimeout(450);const l=await q.pg.evaluate(()=>{const c=$('carga'),r=c.getBoundingClientRect(),t=$('cargaT').getBoundingClientRect(),n=$('cargaN').getBoundingClientRect(),i=$('cargaC').getBoundingClientRect();return{on:c.classList.contains('on'),cabe:t.bottom<=r.bottom+1&&n.top>=i.bottom-1&&i.height>60,state,txt:$('cargaT').textContent}});await foto(q.pg,'carga');await w;
 confere(l.on&&l.cabe&&l.state==='carga'&&l.txt.length>20,'celular: tela de carregamento cabe e mostra um trecho da história '+JSON.stringify(l));
 const k=await q.pg.evaluate(()=>{p.y+=6;return{ab:!$('carga').classList.contains('on'),state,spot:cenaSpot()&&cenaSpot().a}});await q.pg.waitForTimeout(700);await foto(q.pg,'salao');confere(k.ab&&k.state==='play'&&/Descer/.test(k.spot),'celular: abre jogando ao lado da escada '+JSON.stringify(k));
 confere(!q.erros.length,'celular sem erros '+q.erros.slice(0,3));
}finally{await br.close();sv.fechar()}process.exit(resultado()?1:0)})().catch(e=>{console.error(e);process.exit(1)});
