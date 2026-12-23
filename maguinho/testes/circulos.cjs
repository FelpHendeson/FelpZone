// Prova para romper o círculo, 5º círculo e magias dele (v56). FOTO=/tmp/x grava imagens.
const {servir,abrir,jogar,confere,resultado,chromium}=require('./lib.cjs');
(async()=>{const sv=await servir(),br=await chromium.launch();
try{
 const {pg,erros}=await abrir(br,sv.url);
 const v=await pg.evaluate(()=>{const f=(sk,o)=>{const s={...newSave(),lvl:30,hero:1,story:6,sk:{base:1,...sk},...o};if(!('circ'in(o||{})))delete s.circ;return clean(s).circ};return JSON.stringify([f({chamas:10,nova:4}),f({chamas:10},{circ:{}}),f({chamas:10},{circ:{f:9,g:'x',zz:3}}),f({esqueletos:7},{nec:0})])});
 confere(v==='[{"g":2,"f":4},{},{"f":5},{}]'||v==='[{"f":4,"g":2},{},{"f":5},{}]','save antigo mantém os círculos que já tinha, sem prova ('+v+')');
 await jogar(pg,{lvl:25,story:6,hero:1,nec:1,skillPts:30,sk:{base:4,chamas:4}},'normal');
 const r=await pg.evaluate(()=>{__g.pause(1);const o={},z=ZONES.find(z=>z.id==='pantano'),vai=()=>{p.x=z.x;p.y=z.y;p.dead=0;p.room=0;p.dg=null;p.inv=0;S.hun=S.sed=S.son=100;p.hp=st.maxHp;p.mp=st.maxMp},passa=(s,f)=>{for(let i=0;i<s*60;i++){if(f)f(i);__g.update(1/60)}};
  // prova
  S.sk={base:4,chamas:4};S.circ={};S.bas='f';recompute();o.pronto=[circOf('f'),circPronto('f'),st.ci].join();
  p.x=FX;p.y=FY;provaIni('f');o.vila=!p.prova;
  vai();en.length=0;provaIni('f');o.comeca=!!p.prova;const xp0=S.xp,g0=S.gold;passa(1);o.ecos=en.filter(e=>e.eco).length;
  p.inv=0;hit(99999,'x');__g.update(1/60);o.perde=!p.prova&&!p.dead&&p.hp>0&&S.xp===xp0&&S.gold===g0&&!S.circ.f&&!en.some(e=>e.eco&&!e.dead);
  vai();provaIni('f');p.x+=400;__g.update(1/60);o.longe=!p.prova;
  vai();provaIni('f');p.prova.t=.01;__g.update(1/60);o.tempo=!p.prova&&!S.circ.f;
  // vence de verdade, só com o ataque básico e parado: mede o tempo
  const luta=(k,sk,c,lvl)=>{S.lvl=lvl;S.sk={base:4,...sk};S.circ=c>2?{[k]:c-1}:{};S.bas=k;S.attr.pow=lvl;recompute();vai();en.length=0;provaIni(k);if(!p.prova)return'não começou';const lim=p.prova.max;let t=0,dano=0;while(p.prova&&t<lim+1){p.inv=0;const h=p.hp;const q=nearest(p.x,p.y,170);if(q){mouse.x=q.x-cam.x;mouse.y=ecy(q)-cam.y;tryCast('base')}__g.update(1/60);if(p.hp<h)dano+=h-p.hp;p.hp=st.maxHp;t+=1/60}return (S.circ[k]===c?'venceu ':'perdeu ')+Math.round(t)+'/'+lim+' s, dano '+Math.round(dano/st.maxHp*100)+'%'};
  const U={a:'misseis',f:'chamas',g:'nova',r:'raio',n:'esqueletos'};o.luta={};for(const k in U)o.luta[k]=[luta(k,{[U[k]]:4},2,8),luta(k,{[U[k]]:7},3,14),luta(k,{[U[k]]:10},4,20),luta(k,{[U[k]]:10},5,25)];
  // 5º círculo e magias
  S.lvl=25;S.sk={base:4,chamas:10};S.circ={f:4};S.skillPts=9;S.bas='f';recompute();const s=SKM.sol;o.trava=!canUp(s)&&circPronto('f')===5;S.lvl=24;o.nivel=circPronto('f')===0;S.lvl=25;S.circ.f=5;recompute();o.abre=canUp(s)&&st.ci===5||[lv('chamas'),circOf('f'),lvCap()].join();
  const NU={dominio:'pulo',sol:'chamas',inverno:'nova',tempestade:'raio',cortejo:'esqueletos'};
  const prep=(id,q,L=4,pos=[[40,0],[-40,10],[60,20]],b='a')=>{S.sk={base:4};for(const m of SKL)if(!m.root)S.sk[m.id]=10;S.sk[id]=L;S.circ={a:5,f:5,g:5,r:5,n:5};S.ram=q?{[id]:q}:{};S.bas=b;S.eq=[id,null,null,null];recompute();vai();en.length=pr.length=ep.length=zs.length=al.length=bolts.length=0;cd={};p.dom=[];p.veloz=0;p.mp=st.maxMp;return pos.map(([x,y])=>{const e=spawn(z,'slime',p.x+x,p.y+y);e.hp=e.max=1e6;e.p0=[x,y];return e})};
  const preso=f=>()=>{p.inv=9;p.bn=0;for(const e of f){e.x=p.x+e.p0[0];e.y=p.y+e.p0[1];e.kx=e.ky=0;e.mode='idle';e.atk=null}},tot=f=>Math.round(f.reduce((a,e)=>a+1e6-e.hp,0));
  o.dano={};for(const id of ['sol','inverno','tempestade','cortejo'])o.dano[id]=['','a','b'].map(q=>{const f=prep(id,q);tryCast(id);passa(13,preso(f));return tot(f)});
  {const f=prep('meteoro','',10);for(let i=0;i<4;i++){cd={};p.mp=999;aim.x=f[0].x;tryCast('meteoro',{x:.27,y:0});passa(3,preso(f))}o.dano.meteoro4=tot(f)}
  {prep('sol','a',4,[]);tryCast('sol');const x=p.dom[0].x;p.x+=50;passa(.1);o.parado=p.dom[0].x===x;prep('sol','b',4,[]);tryCast('sol');p.x+=50;passa(.1);o.segue=p.dom[0].x===p.x}
  {prep('dominio','',4,[]);tryCast('dominio');const c=[domCusto()];p.x+=300;c.push(domCusto());prep('dominio','a',4,[]);tryCast('dominio');c.push(domCusto());o.custo=c.join()==='0.5,1,0'||c.join();prep('dominio','b',4,[]);tryCast('dominio');ep.push({x:p.x+30,y:p.y,vx:0,vy:0,life:3,dmg:9});__g.update(1/60);o.silencio=!ep.length}
  {const f=prep('inverno','b',4,[[40,0]]);f[0].boss='x';tryCast('inverno');passa(.2,preso(f));o.peso=f[0].slow>0&&f[0].fragil>time}
  {prep('tempestade','b',4,[]);tryCast('tempestade');o.veloz=p.veloz>0;passa(9);o.passou=!(p.veloz>0)&&!p.dom.length}
  {prep('cortejo','b',4,[]);tryCast('cortejo');o.rei=al.some(a=>a.type==='ogro')&&!al.some(a=>a.type==='sk')&&cortMul()===1.3}
  // o chão reage
  o.chao={};for(const k of 'afgrn'){const f=prep('sol','',4,[[30,0]],k);circ5T=0;p.mp=10;p.hp=50;f[0].mode='chase';circ5Tick(.1);o.chao[k]=k==='a'?p.mp>10:k==='g'?f[0].slow>0:f[0].hp<1e6}
  // reiniciar a constelação não apaga a prova
  S.sk={base:1};recompute();const c0=circOf('f');S.sk.chamas=4;o.reinicia=c0===0&&circOf('f')===2;
  S.sk={base:1,sol:3};S.circ={f:5};save();const d=loadSlot(0);o.salva=d.v===9&&d.circ.f===5&&d.sk.sol===3;
  return o});
 console.log('       provas, parado e só com o ataque básico (2º a 5º): '+Object.entries(r.luta).map(([k,v])=>'\n         '+k+': '+v.join(' | ')).join(''));console.log('       dano em 3 alvos (sem / A / B): '+JSON.stringify(r.dano));
 const {luta,dano,chao,pronto,ecos,...b}=r;
 confere(pronto==='1,2,1'&&ecos>=2,'subir de cor deixa o círculo pronto, sem abrir ('+pronto+', '+ecos+' ecos)');
 confere(Object.values(luta).flat().every(t=>/^venceu/.test(t)),'todas as provas dão para vencer no tempo');
 confere(['sol','inverno','tempestade','cortejo'].every(k=>Math.min(...dano[k])>0&&Math.max(...dano[k])<dano[k][0]*2.4),'as magias do 5º círculo causam dano e nenhuma ramificação dispara');
 const nao=Object.keys(b).filter(k=>b[k]!==true);confere(!nao.length,'regras da prova e das magias ('+Object.keys(b).length+')'+(nao.length?': falhou '+nao.map(k=>k+'='+b[k]):''));
 confere(Object.values(chao).every(Boolean),'no 5º círculo o chão reage em cada elemento '+JSON.stringify(chao));
 // menu
 const m=await pg.evaluate(()=>{__g.pause(0);en.length=0;const z=ZONES.find(z=>z.id==='pantano');p.x=FX;p.y=FY;p.dead=0;S.sk={base:4,chamas:10,nova:4};S.circ={f:4};S.skillPts=5;recompute();state='play';openMenu('tree');tv='map';renderTree();const q=[...document.querySelectorAll('[data-act=prova]')],n=q.length;q[0].click();const na=q[0].textContent,s1=state;return[n,na,s1]});
 confere(m[0]===3&&/vila/.test(m[1])&&m[2]==='menu','o menu oferece a prova e, na vila, pede para sair ('+m+')');
 if(process.env.FOTO){const F=process.env.FOTO;await pg.evaluate(()=>{renderTree()});await pg.waitForTimeout(200);await pg.screenshot({path:F+'-menu.png'});
  await pg.evaluate(()=>{const z=ZONES.find(z=>z.id==='pantano');closeMenu();p.x=z.x;p.y=z.y;S.clk=720;S.bas='f';recompute();provaIni('f')});await pg.waitForTimeout(1900);await pg.screenshot({path:F+'-prova.png'});
  for(const [id,k] of [['sol','f'],['inverno','g'],['tempestade','r'],['dominio','a'],['cortejo','n']]){await pg.evaluate(([id,k])=>{p.prova=null;en=en.filter(e=>!e.eco);p.dom=[];al.length=0;bq.length=0;S.sk={base:4,chamas:10,nova:10,misseis:10,raio:10,esqueletos:10,[id]:4};S.circ={a:5,f:5,g:5,r:5,n:5};S.ram=id==='cortejo'?{cortejo:'b'}:{};S.bas=k;recompute();p.hp=st.maxHp;p.mp=st.maxMp;p.inv=0;cd={};const z=ZONES.find(z=>z.id==='pantano');p.x=z.x;p.y=z.y;tryCast(id)},[id,k]);await pg.waitForTimeout(1300);await pg.screenshot({path:F+'-'+id+'.png'})}}
 // celular
 const {pg:cel}=await abrir(br,sv.url,{ctx:{viewport:{width:740,height:360},hasTouch:true,isMobile:true}});await jogar(cel,{lvl:25,story:6,hero:1,nec:1,skillPts:9,sk:{base:4,chamas:10,nova:4,raio:4,misseis:4,pulo:4,esqueletos:4},circ:{f:4}},'normal');
 const t=await cel.evaluate(()=>{openMenu('tree');tv='map';renderTree();const s=document.querySelector('#pTree>svg').getBoundingClientRect(),b=[...document.querySelectorAll('[data-act=prova]')].map(x=>x.getBoundingClientRect());return[Math.round(s.height),b.length,b.every(x=>x.right<=innerWidth&&x.left>=0&&x.height>=32)]});if(process.env.FOTO)await cel.screenshot({path:process.env.FOTO+'-celular.png'});
 confere(t[1]===5&&t[2]&&t[0]>130,'no celular, os botões da prova cabem e a constelação continua visível ('+t+')');
 confere(!erros.length,'sem erros na página'+(erros.length?': '+erros.slice(0,3):''));
}finally{await br.close();sv.fechar()}
process.exit(resultado()?1:0)})().catch(e=>{console.error(e);process.exit(1)});
