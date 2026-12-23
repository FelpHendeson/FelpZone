// Ramificações das magias e reações entre elementos (v55). FOTO=/tmp/x grava imagens.
const {servir,abrir,jogar,confere,resultado,chromium}=require('./lib.cjs');
(async()=>{const sv=await servir(),br=await chromium.launch();
try{
 const {pg,erros}=await abrir(br,sv.url);
 const v=await pg.evaluate(()=>{const s=newSave();delete s.ram;s.sk={base:4,nova:4};const a=clean(s).ram,b=clean({...s,ram:{nova:'b',base:'a',lixo:'a',raio:'z'}}).ram;return JSON.stringify([a,b])});
 confere(v==='[{},{"nova":"b"}]','save antigo abre sem ramificação e valor estranho é ignorado ('+v+')');
 await jogar(pg,{lvl:20,story:6,hero:1,nec:1,gold:200,sk:{base:4}},'normal');
 const r=await pg.evaluate(()=>{__g.pause(1);const o={dano:{},ef:{}},z=ZONES.find(z=>z.id==='pantano'),IDS=SKL.filter(s=>!s.root&&!s.ci).map(s=>s.id);
  const P0=[[45,0],[60,14],[60,-14],[75,0]];
  const prep=(id,q,L=7,pos=P0)=>{S.sk={base:4};for(const i of IDS)S.sk[i]=1;S.sk[id]=L;S.ram=q?{[id]:q}:{};S.art=null;S.outfit='basica';S.bas='a';recompute();en.length=pr.length=zs.length=orbs.length=storms.length=mets.length=al.length=0;cd={};p.volta=p.eco=p.chain2=null;p.aura=0;p.auX=0;p.sh=0;p.dg=null;p.x=z.x;p.y=z.y;p.hp=st.maxHp;p.mp=st.maxMp;p.dead=0;S.hun=S.sed=S.son=100;
   return pos.map(([dx,dy])=>{const e=spawn(z,'slime',p.x+dx,p.y+dy);e.hp=e.max=1e6;e.r=6;e.p0=[dx,dy];return e})};
  const roda=(f,s,preso=1)=>{for(let i=0;i<s*60;i++){p.inv=9;if(preso)for(const e of f){e.x=p.x+e.p0[0];e.y=p.y+e.p0[1];e.kx=e.ky=0}for(const e of f){e.mode='idle';e.atk=null}__g.update(1/60)}};
  const lanca=id=>{const a=reach(id);tryCast(id,a.k==='pt'?{x:.4,y:0}:{x:1,y:0})};
  const tot=f=>f.reduce((a,e)=>a+1e6-e.hp,0);
  for(const id of IDS){if(['pulo','escudo','contra','muralha','fumaca'].includes(id))continue;o.dano[id]=['','a','b'].map(q=>{let t=0;for(let k=0;k<3;k++){const f=prep(id,q,7,id==='aura'||id==='granizo'||id==='danca'?[[28,0],[33,12],[33,-12],[40,0]]:id==='adagas'?[[45,0],[45,8],[-45,0],[0,45]]:P0);lanca(id);roda(f,id==='aura'?8:['esqueletos','arqueiros','fantasmas'].includes(id)?9:5);t+=tot(f)/3}return Math.round(t)})}
  const E=o.ef;
  // antes da Prata a escolha não vale
  prep('nova','a',3);E.bronze=ramo('nova')==='';
  // pulo: volta ao ponto de partida e a recarga cheia vem depois
  prep('pulo','b',4,[]);const x0=p.x;p.x=FX+60;p.y=FY+40;const a0=p.x;tryCast('pulo',{x:1,y:0});const a1=p.x,c1=cd.pulo;roda([],.5);tryCast('pulo',{x:1,y:0});E.volta=a1>a0+20&&Math.abs(p.x-a0)<1&&c1<.5&&cd.pulo>1&&!p.volta;
  prep('pulo','b',4,[]);p.x=FX+60;p.y=FY+40;tryCast('pulo',{x:1,y:0});roda([],3.1);E.expira=!p.volta;
  {const f=prep('pulo','a',4,[[8,0]]);tryCast('pulo',{x:1,y:0});E.corte=tot(f)>0}
  // escudo
  {const f=prep('escudo','a',4,[[80,0]]);tryCast('escudo');shBreak();E.estilhaco=tot(f)>0;prep('escudo','b',4,[]);tryCast('escudo');p.mp=10;p.inv=0;hit(20,'x');E.refluxo=p.mp>10}
  {const f=prep('nova','b');lanca('nova');roda(f,.1);const d1=tot(f);roda(f,1);E.eco=tot(f)>d1*1.3}
  {const f=prep('esfera','a',4,[[60,20]]);lanca('esfera');const e=f[0],y0=e.y;let m=0;for(let i=0;i<60;i++){e.mode='idle';e.tx=e.x;e.ty=e.y;p.inv=9;__g.update(1/60);m=Math.max(m,Math.abs(e.y-y0))}E.ima=m>5}
  {prep('granizo','a',4,[]);lanca('granizo');p.x+=30;__g.update(1/60);E.nevasca=zs[0]&&zs[0].x===p.x}
  {const f=prep('fantasmas','b',4,[[30,0]]);lanca('fantasmas');let s=0;for(let i=0;i<240;i++){f[0].x=p.x+30;f[0].y=p.y;p.inv=9;__g.update(1/60);if(f[0].fz>0)s=1}E.susto=!!s}
  {prep('arqueiros','b',4,[]);lanca('arqueiros');E.gelada=al.every(a=>a.gelo===1)}
  // reações
  const re=(pre,col)=>{const f=prep('nova','',4,[[40,0],[60,0]]),[a,b]=f;pre(a);pre(b);a.rea=0;const h=[a.hp,b.hp];hurt(a,100,col);const d=[h[0]-a.hp,h[1]-b.hp];const h2=a.hp;pre(a);hurt(a,100,col);return [...d,h2-a.hp].map(Math.round).join('/')};
  const frio=e=>e.slow=2,fogo=e=>{e.burn=2;e.bd=1};E.re=[re(frio,'#ff6b1a'),re(fogo,'#74c0fc'),re(frio,'#ffe066'),re(fogo,'#ffe066'),re(()=>0,'#ffe066')].join(' ');
  return o});
 console.log('       dano em 4 alvos (sem / A / B): '+Object.entries(r.dano).map(([k,v])=>k+' '+v.join('/')).join(', '));
 const ruim=Object.entries(r.dano).filter(([k,[n,a,b]])=>Math.max(a,b)>n*2.4||Math.min(a,b)<n*.4||!(n>0));
 confere(!ruim.length,'nenhuma ramificação dispara nem fica inútil'+(ruim.length?': '+ruim.map(x=>x[0]):''));
 const {re,...ef}=r.ef,nao=Object.keys(ef).filter(k=>!ef[k]);confere(!nao.length,'efeitos próprios funcionam ('+Object.keys(ef).length+')'+(nao.length?': falhou '+nao:''));
 confere(re==='160/0/100 160/0/100 100/60/100 130/70/100 100/0/100','reações: choque térmico, condução e sobrecarga, uma por vez em cada monstro ('+re+')');
 const u=await pg.evaluate(()=>{__g.pause(0);en.length=0;S.sk={base:4,chamas:4};S.ram={};S.gold=200;recompute();state='play';openMenu('tree');sel='chamas';tv='det';renderTree();const q=k=>document.querySelector('[data-act=ram][data-k='+k+']'),o=[];q('a').click();o.push(S.ram.chamas,S.gold);q('b').click();o.push(S.ram.chamas,S.gold,q('a').disabled);save();o.push(loadSlot(0).ram.chamas);return o});
 confere(u.join()==='a,200,b,50,true,b','a primeira escolha é de graça, trocar custa moedas e fica salvo ('+u+')');
 if(process.env.FOTO){await pg.waitForTimeout(200);await pg.screenshot({path:process.env.FOTO+'-pc.png'})}
 const {pg:m,erros:e2}=await abrir(br,sv.url,{ctx:{viewport:{width:740,height:360},hasTouch:true,isMobile:true}});await jogar(m,{lvl:20,story:6,hero:1,nec:1,sk:{base:4,misseis:4,pulo:3}},'normal');
 confere(await m.evaluate(()=>{openMenu('tree');sel='misseis';tv='det';renderTree();const s=document.querySelector('.skr').getBoundingClientRect();return [...document.querySelectorAll('.ram button')].every(b=>{const q=b.getBoundingClientRect();return q.left>=s.left-1&&q.right<=s.right+1&&q.height>=33})}),'no celular, as ramificações cabem na tela');
 if(process.env.FOTO)await m.screenshot({path:process.env.FOTO+'-celular.png'});
 confere(!erros.length&&!e2.length,'sem erros na página'+([...erros,...e2].length?': '+[...erros,...e2][0]:''));
}finally{await br.close();sv.fechar()}
process.exit(resultado()?1:0)})().catch(e=>{console.error(e);process.exit(1)});
