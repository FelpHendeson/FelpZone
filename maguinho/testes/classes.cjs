// Classes (v60): troca na vila sem perder a constelação, ataque e recurso de cada uma, as 16 habilidades, saves antigos e equilíbrio.
// FOTO=/tmp/x grava imagens. LUTA=1 mostra a luta do robô contra bandos e o Ogro.
const {servir,abrir,jogar,confere,resultado,chromium}=require('./lib.cjs');
const CL=['espadachim','cavaleiro','assassino','arqueiro'];
(async()=>{const sv=await servir(),br=await chromium.launch();
try{
 const {pg,erros}=await abrir(br,sv.url);
 const foto=async n=>{if(process.env.FOTO)await pg.screenshot({path:process.env.FOTO+'-'+n+'.png'})};
 // saves
 const v=await pg.evaluate(()=>{const s=newSave();delete s.cls;delete s.cla;Object.assign(s,{v:7,lvl:12,story:3,skillPts:2,sk:{base:4,chamas:3,nova:2},eq:['chamas','nova',null,null],bas:'f'});const d=clean(s),r=clean({...s,v:8,cls:'zzz'}),m=clean({...s,v:8,cls:'cavaleiro'});
  return {cls:d.cls,sk:d.sk.chamas,bas:d.bas,v:d.v,ruim:r.cls,mist:[m.cls,m.skillPts,m.sk.chamas||0,m.eq[0]],cla:clean({...s,v:8,cls:'mago',cla:{arqueiro:{sk:{base:2,tripla:99,chamas:3},eq:['tripla','chamas',null,null],ram:{tripla:'a',x:'b'}},nada:{}}}).cla}});
 confere(v.cls==='mago'&&v.sk===3&&v.bas==='f'&&v.v===9,'save antigo abre como mago, com tudo no lugar');
 confere(v.ruim==='mago'&&v.mist.join()==='cavaleiro,7,0,','classe desconhecida vira mago, e magia de outra classe volta em pontos ('+v.mist+')');
 confere(JSON.stringify(v.cla)==='{"arqueiro":{"sk":{"base":2,"tripla":12},"eq":["tripla",null,null,null],"ram":{"tripla":"a"},"bas":"q"}}','constelação guardada é conferida ao abrir');
 await jogar(pg,{lvl:14,story:4,skillPts:6,sk:{base:4,chamas:3,nova:2},eq:['chamas','nova',null,null],bas:'f'},'normal');
 // troca pela tela
 const t=await pg.evaluate(()=>{const o={},total=()=>S.skillPts+Object.values(S.sk).reduce((a,b)=>a+b,0);p.x=FX;p.y=FY+40;en.length=0;const n0=total();openMenu('status');const b=k=>document.querySelector(`[data-act=cls][data-k=${k}]`);b('cavaleiro').click();o.foi=[S.cls,st.bk,S.skillPts,total()===n0,Object.keys(S.sk).join()];
  tab='tree';tv='map';renderMenu();o.nos=[...document.querySelectorAll('#pTree .nd')].map(n=>n.dataset.id).join();sel='escudada';tv='det';S.sk.base=2;S.skillPts--;renderTree();document.querySelector('[data-act=up]').click();o.eq=S.eq[0];
  save();const d=loadSlot(0);o.salvo=[d.cls,d.sk.escudada,d.cla.mago.sk.chamas,d.cla.mago.eq[0]].join();tab='status';renderMenu();b('mago').click();o.volta=[S.cls,S.sk.chamas,S.eq[0],S.bas,total()===n0].join();b('cavaleiro').click();o.volta2=[S.sk.escudada,S.eq[0]].join();
  tab='ward';renderMenu();o.arma=document.querySelector('#pWard .gear b').textContent;closeMenu();const z=ZONES.find(z=>z.id==='pantano');p.x=z.x;p.y=z.y;o.fora=[trocaClasse('mago'),S.cls].join();o.fala=chama2('Alto lá, mago. Diga, mago?');return o});
 confere(t.foi.join()==='cavaleiro,c,14,true,base','a troca devolve todos os pontos ('+t.foi+')');
 confere(t.nos.split(',').sort().join()==='abalo,base,escudada,estandarte,muralha','a constelação mostra só as estrelas da classe ('+t.nos+')');
 confere(t.eq==='escudada'&&t.salvo==='cavaleiro,1,3,chamas'&&t.volta==='mago,3,chamas,f,true'&&t.volta2==='1,escudada','cada classe guarda a sua constelação, no jogo e no save ('+[t.eq,t.salvo,t.volta,t.volta2].join(' | ')+')');
 confere(t.arma==='Gládio de aprendiz'&&t.fala==='Alto lá, cavaleiro. Diga, cavaleiro?','a arma e as conversas acompanham a classe ('+t.arma+' / '+t.fala+')');
 confere(t.fora==='false,cavaleiro','fora da vila não dá para trocar');
 // golpes
 const g=await pg.evaluate(()=>{const CL2=['espadachim','cavaleiro','assassino','arqueiro'];__g.pause(1);const o={},z=ZONES.find(z=>z.id==='pantano');S.nec=0;S.lvl=25;
  const arma=(c,L=4,ram={})=>{S.cls=c;S.sk={base:L};for(const s of SKL)if(s.el===CLS[c].el&&!s.root)S.sk[s.id]=L;S.ram=ram;S.bas=CLS[c].el;S.circ={};recompute();en.length=pr.length=zs.length=0;ep.length=0;p.dom=[];cd={};clsZera();p.dg=null;p.x=z.x;p.y=z.y;p.hp=st.maxHp;p.mp=st.maxMp;p.inv=0;p.sh=0;time+=5};
  const bicho=(dx,dy=0,hp=1e6)=>{const e=spawn(z,'slime',p.x+dx,p.y+dy);e.hp=e.max=hp;e.mode='chase';e.acd=99;return e},roda=(s,f)=>{for(let i=0;i<s*60;i++){if(f)f();p.mp=st.maxMp;update(1/60)}},usa=(id,dx=1,dy=0)=>{const x=p.x;mouse.x=p.x+dx*60-cam.x;mouse.y=p.y-8+dy*60-cam.y;cd={};tryCast(id,{x:dx,y:dy})},perdeu=e=>e.max-e.hp;
  // ataque básico: alcance, arco e recurso
  arma('espadachim');let a=bicho(24),b=bicho(-24),l=bicho(80);usa('base');o.arco=[perdeu(a)>0,perdeu(b)===0,perdeu(l)===0,p.rec>0].join();const r0=p.rec;p.inv=0;p.hp=st.maxHp;hit(10,'golpe',p.x+5,p.y);o.ritmo=p.rec<r0;
  arma('cavaleiro');a=bicho(24);p.rec=100;usa('base');o.guarda=[a.tonto>0,p.rec===0].join();
  arma('assassino');a=bicho(20);usa('base');const f1=perdeu(a);a.hp=a.max;a.tonto=2;usa('base');const f2=perdeu(a);a.tonto=0;p.rec=100;a.hp=a.max;usa('base');o.costas=[(f2/f1).toFixed(1),(perdeu(a)/f1).toFixed(1),p.rec===0].join();
  arma('arqueiro');p.rec=0;p.moving=0;roda(1.5);const fo=p.rec;keys.d=1;roda(.5);keys.d=0;o.foco=[fo>40,p.rec<fo].join();a=bicho(100);usa('base');roda(.6,()=>{a.x=p.x+100;a.y=p.y});o.flecha=perdeu(a)>0;
  // habilidades
  arma('espadachim');a=bicho(30);let x0=p.x;usa('corte');o.corte=[p.x-x0>50,perdeu(a)>0].join();
  arma('espadachim');a=bicho(20);usa('contra');const h=p.hp;hit(20,'golpe',a.x,a.y);o.contra=[p.hp===h,perdeu(a)>0,!p.contra].join();
  arma('espadachim');a=bicho(20);b=bicho(-20);usa('danca');roda(.6);o.danca=perdeu(a)>0&&perdeu(b)>0;
  arma('espadachim',10);S.circ={e:5};a=bicho(40);usa('mil');roda(1);p.hp=st.maxHp;hit(50,'golpe',a.x,a.y);o.mil=[perdeu(a)>0,p.hp===st.maxHp].join();
  arma('cavaleiro');a=bicho(30);x0=p.x;usa('escudada');o.escudada=[p.x-x0>40,a.tonto>0].join();
  arma('cavaleiro');usa('muralha');p.inv=0;hit(100,'golpe',p.x+9,p.y);const d1=st.maxHp-p.hp;arma('cavaleiro');hit(100,'golpe',p.x+9,p.y);o.muralha=d1<(st.maxHp-p.hp)*.35;
  arma('cavaleiro');a=bicho(30);b=bicho(-40);usa('abalo');o.abalo=a.tonto>0&&b.tonto>0;
  arma('cavaleiro',10);S.circ={c:5};a=bicho(30);usa('estandarte');roda(.6);p.inv=0;p.hp=st.maxHp;hit(100,'golpe',p.x+9,p.y);o.estandarte=[perdeu(a)>0,!!domEm('estandarte')].join();
  arma('assassino');a=bicho(80);usa('passo');o.passo=[p.x>a.x,perdeu(a)>0].join();
  arma('assassino');a=bicho(50);usa('adagas');roda(.4,()=>{a.x=p.x+50;a.y=p.y});o.adagas=!!a.vn;const q0=perdeu(a);roda(1);o.veneno=perdeu(a)>q0;
  arma('assassino');a=bicho(50);usa('fumaca');roda(1.5);const longe=p.hp===st.maxHp;o.fumaca=[p.invis>0,longe].join();usa('base');o.sai=!(p.invis>0);
  arma('assassino',10);S.circ={s:5};a=bicho(60,0,4e3);usa('sentenca');roda(1.6);o.sentenca=[a.dead===1,!p.sent].join();
  arma('arqueiro');a=bicho(90);usa('tripla');roda(.5,()=>{a.x=p.x+90;a.y=p.y});o.tripla=perdeu(a)>0;
  arma('arqueiro');mouse.x=p.x+40-cam.x;mouse.y=p.y-cam.y;cd={};tryCast('armadilha');roda(.6);a=bicho(40);roda(.1,()=>{a.x=p.trap[0]?p.trap[0].x:a.x;a.y=p.trap[0]?p.trap[0].y:a.y});o.armadilha=[a.tonto>0,p.trap.length].join();
  arma('arqueiro');a=bicho(60);b=bicho(110);p.rec=100;usa('perfura');roda(.5,()=>{a.x=p.x+60;b.x=p.x+110;a.y=b.y=p.y});o.perfura=perdeu(a)>0&&perdeu(b)>0;
  arma('arqueiro',10);S.circ={q:5};a=bicho(50);usa('chuva',.33);roda(1,()=>{a.x=zs[0]?zs[0].x:a.x;a.y=zs[0]?zs[0].y:a.y});o.chuva=perdeu(a)>0;
  // esquiva do 3º círculo e presença do 5º
  o.esq=CL2.map(c=>{arma(c,7);S.circ={[CLS[c].el]:3};recompute();dodge();return p.rec>0||p.sh>0}).join();p.dg=null;
  // todas as ramificações, nos dois lados e em todos os níveis, sem erro
  for(const c of CL2)for(const L of [4,7,10])for(const r of 'ab')for(const s of SKL.filter(s=>s.el===CLS[c].el&&!s.root)){arma(c,L,{[s.id]:r});S.circ={[CLS[c].el]:5};bicho(30);bicho(50,10,60);usa(s.id);roda(.4);draw();if(s.id==='passo')usa('passo');if(c==='espadachim')usa('base')}
  arma('espadachim',10);S.ram={mil:'b'};usa('mil');roda(3.5);o.limpo=!p.mil;return o}).catch(e=>({erro:String(e)}));
 if(g.erro)console.log(g.erro);
 confere(g.arco==='true,true,true,true'&&g.ritmo,'espadachim: o corte pega só a frente, enche o Ritmo e apanhar derruba ('+g.arco+')');
 confere(g.guarda==='true,true','cavaleiro: com a Guarda cheia o golpe atordoa e gasta tudo');
 confere(g.costas==='2.0,3.0,true'||g.costas==='1.6,3.0,true','assassino: pelas costas e com a Sombra o dano sobe ('+g.costas+')');
 confere(g.foco==='true,true'&&g.flecha,'arqueiro: o Foco sobe parado, cai andando, e a flecha acerta longe');
 const sk={corte:'true,true',contra:'true,true,true',danca:true,mil:'true,true',escudada:'true,true',muralha:true,abalo:true,estandarte:'true,true',passo:'true,true',adagas:true,veneno:true,fumaca:'true,true',sai:true,sentenca:'true,true',tripla:true,armadilha:'true,0',perfura:true,chuva:true};
 for(const k in sk)if(g[k]!==sk[k])console.log('       '+k+': '+g[k]+' (esperado '+sk[k]+')');
 confere(Object.keys(sk).every(k=>g[k]===sk[k]),'as 16 habilidades fazem o que o texto promete');
 confere(g.esq==='true,true,true,true'&&g.limpo,'a esquiva do 3º círculo ajuda cada recurso ('+g.esq+')');
 // equilíbrio: dano por segundo parado, contra um alvo e contra quatro
 const eq=await pg.evaluate(()=>{const z=ZONES.find(z=>z.id==='pantano'),R={};const lut=(c,b,L,pos)=>{S.cls=c;S.lvl=20;S.sk={base:L};if(c==='mago')S.sk.chamas=L;S.ram={};S.circ={[b]:4};S.bas=b;recompute();en.length=pr.length=zs.length=0;p.dom=[];cd={};clsZera();const f=pos.map(([x,y])=>{const e=spawn(z,'slime',z.x+x,z.y+y);e.hp=e.max=1e7;return e});let t=0;
   while(t<8){p.x=z.x;p.y=z.y;p.hp=st.maxHp;p.inv=9;f.forEach((e,i)=>{e.x=z.x+pos[i][0];e.y=z.y+pos[i][1];e.kx=e.ky=0;e.mode='chase';e.atk=null});mouse.x=z.x+60-cam.x;mouse.y=z.y-8-cam.y;tryCast('base',{x:1,y:0});update(1/60);t+=1/60}return f.reduce((a,e)=>a+1e7-e.hp,0)/8};
  const g4=[[24,0],[26,14],[26,-14],[-20,8]];for(const [c,b] of [['mago','f'],['espadachim','e'],['cavaleiro','c'],['assassino','s'],['arqueiro','q']]){const o=[lut(c,b,2,[g4[0]]),lut(c,b,10,[g4[0]]),lut(c,b,10,g4)];o.push(st.maxHp/st.dmgTaken);R[c]=o.map(Math.round)}return R});
 for(const k in eq)console.log('       '+k.padEnd(11)+'1 alvo no 1º círculo '+eq[k][0]+', no 4º '+eq[k][1]+', quatro alvos '+eq[k][2]+' | aguenta '+eq[k][3]);
 const m=eq.mago;confere(CL.every(c=>eq[c][1]/m[1]>.8&&eq[c][1]/m[1]<2&&eq[c][2]/m[2]<2.6),'nenhuma classe fica muito abaixo nem muito acima do mago');
 confere(eq.cavaleiro[3]>eq.espadachim[3]&&eq.espadachim[3]>eq.assassino[3]&&eq.assassino[3]>eq.arqueiro[3],'quem luta de perto aguenta mais, na ordem certa');
 if(process.env.LUTA){const L=await pg.evaluate(()=>{const luta=(c,b,tipo,n,lvl)=>{S.cls=c;S.lvl=lvl;const L=Math.min(9,lvl>>1);S.sk={base:4};const ids=SKL.filter(s=>s.el===b&&!s.root&&!s.ci).map(s=>s.id);for(const i of ids)S.sk[i]=4;S.ram={};S.circ={[b]:2};S.bas=b;S.attr={pow:0,vit:0,wis:0,agi:0};recompute();const y=ZONES.find(q=>q.id==='pantano'),z=ZONES.find(q=>q.type===tipo)||{id:'x',n:'x',x:y.x,y:y.y,rx:900,ry:900,r:900,lv:lvl,ag:900,nests:[],max:0,type:tipo};en.length=pr.length=zs.length=ep.length=0;mets.length=0;p.dom=[];cd={};clsZera();p.dead=0;p.x=z.x;p.y=z.y+40;p.hp=st.maxHp;p.mp=st.maxMp;p.inv=0;for(let i=0;i<n;i++){const e=spawn(z,tipo,z.x+i*18-n*9,z.y-40);e.mode='chase'}const alvos=en.slice();hitLog={};let t=0;const perto=['e','c','s'].includes(b);
    while(t<90&&!p.dead&&alvos.some(e=>!e.dead)){const e=nearest(p.x,p.y,400);for(const k of 'wasd')keys[k]=0;if(e){const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy),q=perto?(d>26?1:0):d<70?-1:d>130?1:0;if(q){if(dx*q>4)keys.d=1;if(dx*q<-4)keys.a=1;if(dy*q>4)keys.s=1;if(dy*q<-4)keys.w=1}if(alvos.some(o=>!o.dead&&o.atk&&o.atk.ph==='w'&&o.atk.t>o.atk.w-.12&&dist(o.atk.x,o.atk.y,p.x,p.y)<o.atk.S.r+8)&&!(cd.dodge>0))dodge();follow();mouse.x=e.x-cam.x;mouse.y=ecy(e)-cam.y;for(const i of ids)if(!(cd[i]>0)&&d<(perto?70:150)&&p.mp>30)tryCast(i,{x:dx/d,y:dy/d});tryCast('base',{x:dx/d,y:dy/d})}update(1/60);en=en.filter(e=>alvos.includes(e)||e.minion);t+=1/60}
    for(const k of 'wasd')keys[k]=0;const v=Math.round(p.hp/st.maxHp*100),fim=p.dead?'caiu':'venceu';p.dead=0;return fim+' '+t.toFixed(0)+' s, '+v+'% de vida'};
   const o=[];for(const [c,b] of [['mago','f'],['mago','r'],['espadachim','e'],['cavaleiro','c'],['assassino','s'],['arqueiro','q']])o.push(c+' '+b+': lobos '+luta(c,b,'wolf',4,8)+' | esqueletos '+luta(c,b,'skel',4,10)+' | Ogro '+luta(c,b,'ogre',1,13));return o});for(const l of L)console.log('       '+l)}
 // celular: a escolha cabe na tela
 const {pg:c,erros:e2}=await abrir(br,sv.url,{ctx:{viewport:{width:740,height:360},hasTouch:true,isMobile:true}});await jogar(c,{lvl:14,story:4,skillPts:6,cls:'arqueiro',sk:{base:4,tripla:4},eq:['tripla',null,null,null]},'normal');
 const cab=await c.evaluate(()=>{p.x=FX;p.y=FY+40;openMenu('status');const s=document.querySelector('.clsc').getBoundingClientRect(),b=[...document.querySelectorAll('[data-act=cls]')];return b.length===5&&b.every(q=>{const r=q.getBoundingClientRect(),t=q.querySelector('span');return r.left>=s.left&&r.right<=s.right+1&&r.height>=40&&t.scrollWidth<=t.clientWidth+1})});confere(cab,'no celular, as cinco classes cabem na tela');
 if(process.env.FOTO)await c.screenshot({path:process.env.FOTO+'-celular.png'});await c.evaluate(()=>closeMenu());await c.waitForTimeout(400);if(process.env.FOTO)await c.screenshot({path:process.env.FOTO+'-celular-jogo.png'});
 confere(await c.evaluate(()=>!$('rcB').hidden&&$('rcT').textContent==='Foco'),'a barra do recurso aparece no celular');
 confere(!erros.length&&!e2.length,'sem erros na página'+([...erros,...e2].length?': '+[...erros,...e2][0]:''));
}finally{await br.close();sv.fechar()}
process.exit(resultado()?1:0)})().catch(e=>{console.error(e);process.exit(1)});
