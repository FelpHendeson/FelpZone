// Ataque básico por elemento e círculos (v54): o que abre cada um, o que muda na luta e no corpo do mago, e saves antigos.
// FOTO=/tmp/x grava imagens.
const {servir,abrir,jogar,confere,resultado,chromium}=require('./lib.cjs');
(async()=>{const sv=await servir(),br=await chromium.launch();
try{
 const {pg,erros}=await abrir(br,sv.url);
 const foto=async n=>{if(process.env.FOTO)await pg.screenshot({path:process.env.FOTO+'-'+n+'.png'})};
 // herói de antes da v54: sem o campo novo, continua no Orbe
 const v=await pg.evaluate(()=>{const s=newSave();delete s.bas;Object.assign(s,{lvl:9,story:6,hero:1,gold:55,sk:{base:4,pulo:2,chamas:3},eq:['chamas','pulo',null,null]});localStorage.setItem(SKEY(0),JSON.stringify(s));const d=loadSlot(0);return [d.bas,d.lvl,d.gold,d.sk.chamas,d.eq[0],clean({...s,bas:'zzz'}).bas,clean({...s,bas:'g'}).bas]});
 confere(v.join()==='a,9,55,3,chamas,a,g','save antigo abre no Orbe arcano, sem perder nada ('+v+')');
 await jogar(pg,{lvl:20,story:6,hero:1,nec:1,skillPts:30,sk:{base:4,pulo:2,chamas:2},eq:[null,null,null,null]},'normal');
 const r=await pg.evaluate(()=>{__g.pause(1);const o={};
  const usa=k=>{S.bas=k;recompute();return st.bk};
  o.abre=[usa('a'),usa('f'),usa('g'),usa('r')].join('');
  S.circ={a:4,f:4,g:4,r:4,n:4};S.sk={base:4,chamas:2,nova:2,raio:2,esqueletos:2};o.todos='afgrn'.split('').map(usa).join('');
  const z=ZONES.find(z=>z.id==='pantano');
  // luta parada: dano por segundo contra um alvo só, a 60 px, sem mexer no monstro
  const dps=(k,sk,ax,extra=[])=>{S.sk=sk;usa(k);S.art=null;recompute();en.length=0;pr.length=0;zs.length=0;cd={};p.x=z.x;p.y=z.y;p.hp=st.maxHp;const f=[[60,0],...extra].map(([dx,dy])=>{const e=spawn(z,'slime',p.x+dx,p.y+dy);e.hp=e.max=1e6;return e});
   let t=0;while(t<8){p.mp=st.maxMp;p.inv=9;f.forEach((e,i)=>{const [dx,dy]=[[60,0],...extra][i];e.x=p.x+dx;e.y=p.y+dy;e.kx=e.ky=0;e.mode='idle';e.atk=null});aimA=null;atkV={x:1,y:0};mouse.down=false;tryCast('base',atkV);__g.update(1/60);t+=1/60}atkV=null;return f.map(e=>(1e6-e.hp)/8)};
  const s1={base:1,chamas:1,nova:1,raio:1,esqueletos:1},s4={base:10,meteoro:10,chamas:10,nova:10,raio:10,esqueletos:10};
  o.d1={};o.d4={};o.grupo={};for(const k of 'afgrn'){o.d1[k]=dps(k,s1)[0];o.d4[k]=dps(k,s4)[0];o.grupo[k]=dps(k,s4,0,[[70,12],[72,-12]]).reduce((a,b)=>a+b,0)}
  // efeitos
  const um=(k,sk,hp)=>{S.sk=sk;usa(k);en.length=0;pr.length=0;cd={};p.x=z.x;p.y=z.y;p.mp=10;const e=spawn(z,'slime',p.x+40,p.y);e.hp=e.max=hp;tryCast('base',{x:1,y:0});for(let i=0;i<60&&!e.dead;i++){p.mp=Math.min(p.mp,10);e.x=p.x+40;e.y=p.y;__g.update(1/60);if(e.burn||e.slow)break}return e};
  o.fogo=um('f',s1,1e5).burn>0;o.gelo=um('g',s1,1e5).slow>0;const m0=10;um('n',s1,1);o.alma=p.mp>m0;
  S.sk=s1;usa('r');en.length=0;bolts.length=0;cd={};const longe=spawn(z,'slime',p.x+160,p.y);longe.hp=1e5;const h=longe.hp;tryCast('base',{x:1,y:0});o.raioLonge=longe.hp===h;const a=spawn(z,'slime',p.x+60,p.y),b=spawn(z,'slime',p.x+90,p.y);a.hp=b.hp=1e5;cd={};tryCast('base',{x:1,y:0});o.raioPula=a.hp<1e5&&b.hp<1e5;
  // círculos seguem a melhor magia do elemento
  o.circ=[1,4,7,10].map(L=>{S.sk={base:1,meteoro:L,chamas:1};usa('f');return st.ci}).join('');
  // esquiva do 3º círculo
  const esq=(k,L)=>{S.sk={base:L,chamas:L,nova:L,raio:L,esqueletos:L};usa(k);en.length=0;zs.length=0;cd={};p.dg=null;p.x=FX+60;p.y=FY+40;p.mp=5;keys.d=1;const e=spawn(z,'slime',p.x+15,p.y+5);e.hp=e.max=1e5;e.slow=0;const x0=p.x,mp=p.mp;p.hp=st.maxHp*.5;const hp=p.hp;dodge();const g=e.slow,mm=p.mp-mp,vv=p.hp-hp,vx=p.dg.vx;for(let i=0;i<20;i++){e.x=x0+15;__g.update(1/60)}keys.d=0;return {fogo:zs.length,gelo:g>0,mana:mm>0,vida:vv>0,vx}};
  o.e2=['f','g','a','n'].map(k=>{const q=esq(k,4);return +!!(q.fogo||q.gelo||q.mana||q.vida)}).join('');o.e3=[esq('f',7).fogo>0,esq('g',7).gelo,esq('a',7).mana,esq('n',7).vida,esq('r',7).vx>esq('r',4).vx*1.3];
  en.length=0;S.sk={base:1};recompute();o.volta=st.bk;S.bas='f';save();o.salvo=loadSlot(0).bas;return o});
 confere(r.abre==='afaa','só abre o ataque do elemento que já tem magia ('+r.abre+')');
 confere(r.todos==='afgrn','com uma magia de cada, os cinco abrem ('+r.todos+')');
 confere(r.fogo&&r.gelo&&r.alma,'fogo queima, gelo deixa lento, a alma do fogo-fátuo devolve mana');
 confere(r.raioLonge&&r.raioPula,'a Faísca não alcança longe e pula para o segundo monstro');
 const f=o=>Object.entries(o).map(([k,v])=>k+' '+v.toFixed(1)).join(', '),faixa=o=>{const v=Object.values(o);return Math.max(...v)/Math.min(...v)};
 console.log('       dano/s no 1º círculo: '+f(r.d1)+' | no 4º: '+f(r.d4)+' | grupo de 3: '+f(r.grupo));
 confere(faixa(r.d1)<1.6&&faixa(r.d4)<1.9,'nenhum ataque básico domina contra um alvo só ('+faixa(r.d1).toFixed(2)+'x e '+faixa(r.d4).toFixed(2)+'x)');
 confere(r.circ==='1234','o círculo segue a melhor magia do elemento ('+r.circ+')');
 confere(r.e2==='0000'&&r.e3.every(Boolean),'a esquiva muda a partir do 3º círculo ('+r.e2+' / '+r.e3+')');
 confere(r.volta==='a'&&r.salvo==='f','reiniciar a constelação volta ao Orbe e guarda a escolha');
 // pela tela: aprender abre o ataque, escolher troca, subir de círculo mostra a cena
 const u=await pg.evaluate(()=>{S.sk={base:2,chamas:3};S.circ={};S.skillPts=5;S.bas='a';recompute();__g.pause(0);state='play';openMenu('tree');sel='base';tv='det';renderTree();const q=k=>document.querySelector('[data-act=bas][data-k='+k+']'),o=[q('g').disabled,q('f').disabled];q('f').click();o.push(st.bk,q('f').getAttribute('aria-pressed'));sel='chamas';renderTree();document.querySelector('[data-act=up]').click();o.push(st.ci,!!p.brk);p.prova={k:'f',c:circPronto('f')};provaFim(true);o.push(st.ci,!!p.brk);return o});
 confere(u.join()==='true,false,f,true,1,false,2,true','a tela troca o ataque básico e a cena do círculo espera a prova ('+u+')');
 await pg.evaluate(()=>{sel='base';renderTree()});await pg.waitForTimeout(200);await foto('menu');
 await pg.evaluate(()=>closeMenu());await pg.waitForTimeout(500);await foto('sobe');await pg.waitForTimeout(1500);
 confere(await pg.evaluate(()=>!p.brk),'a cena do círculo termina sozinha');
 if(process.env.FOTO)for(const k of 'afgrn')for(const L of [4,7,10]){await pg.evaluate(([k,L])=>{S.sk={base:L,chamas:L,nova:L,raio:L,esqueletos:L};S.bas=k;S.circ={a:4,f:4,g:4,r:4,n:4};recompute();p.dir='d';p.face=1;p.inv=0;S.clk=720;bq.length=0;const z=ZONES.find(z=>z.id==='pantano');p.x=z.x-120;p.y=z.y;en.length=0;pr.length=0;txt.length=0;fx.pu.length=0;for(const q of parts)q.life=0;p.brk=null;props.length=0;const e=spawn(z,'slime',p.x+55,p.y);e.hp=e.max=1e6;cd={};aim.x=p.x+55;tryCast('base')},[k,L]);await pg.waitForTimeout(120);const c=await pg.evaluate(()=>{const c=document.querySelector('canvas').getBoundingClientRect();return [c.x+(p.x-cam.x)*c.width/W,c.y+(p.y-cam.y)*c.height/H]});await pg.screenshot({path:`${process.env.FOTO}-${k}${L}.png`,clip:{x:c[0]-65,y:c[1]-80,width:200,height:110}})}
 // a tela cabe no celular
 const {pg:m,erros:e2}=await abrir(br,sv.url,{ctx:{viewport:{width:740,height:360},hasTouch:true,isMobile:true}});await jogar(m,{lvl:20,story:6,hero:1,nec:1,sk:{base:4,chamas:4,nova:1,raio:1,esqueletos:1},bas:'f'},'normal');
 const c=await m.evaluate(()=>{openMenu('tree');sel='base';tv='det';renderTree();const s=document.querySelector('.skr').getBoundingClientRect();return [...document.querySelectorAll('.bas button')].every(b=>{const q=b.getBoundingClientRect();return q.left>=s.left-1&&q.right<=s.right+1&&q.height>=33})});confere(c,'no celular, os botões do ataque básico cabem na tela');
 if(process.env.FOTO)await m.screenshot({path:process.env.FOTO+'-celular.png'});
 confere(!erros.length&&!e2.length,'sem erros na página'+([...erros,...e2].length?': '+[...erros,...e2][0]:''));
}finally{await br.close();sv.fechar()}
process.exit(resultado()?1:0)})().catch(e=>{console.error(e);process.exit(1)});
