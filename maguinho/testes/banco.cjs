// Dados do jogo no banco: cria e preenche as tabelas, publica versões novas com conferência, volta atrás, e o jogo de verdade baixa,
// usa, guarda para jogar sem internet e recusa pacote ruim. Precisa de TESTE_DATABASE_URL, como o nuvem.cjs.
const http=require('http'),fs=require('fs'),os=require('os'),path=require('path'),{pathToFileURL}=require('url'),{execFileSync}=require('child_process');
const {servir,confere,resultado,chromium}=require('./lib.cjs');
const DB=process.env.TESTE_DATABASE_URL,RAIZ=path.join(__dirname,'..');
if(!DB){console.log('  pulado: defina TESTE_DATABASE_URL para testar os dados no banco');process.exit(process.env.CI?1:0)}
if(!/@(localhost|127\.0\.0\.1)[:/]/.test(DB)){console.error('Use só um banco local de teste.');process.exit(1)}
process.env.DATABASE_URL=DB;const mod=f=>import(pathToFileURL(path.join(RAIZ,f)));
(async()=>{const {sql}=await mod('api/_db.js');await sql`set client_min_messages to warning`;await sql`drop schema if exists jogo cascade`;
 const API=await mod('api/dados.js');globalThis.DADOS_PACOTE.versao=1; // as contas abaixo partem da versão 1, qualquer que seja a do pacote que vem com o jogo
 const pede=()=>API.GET(new Request('http://localhost/api/dados')),publica=async()=>(await sql`select jogo.publicar('teste') t`)[0].t;
 const erro=async f=>{try{await f();return ''}catch(e){return e.message}};
 // rascunho com erro: tenta publicar e desfaz
 const recusa=f=>erro(()=>sql.begin(async t=>{await f(t);await t`select jogo.publicar('ruim')`}));
 // ---- banco e API
 const duas=await Promise.all([pede(),pede()]),p1=await duas[0].json();
 confere(duas.every(r=>r.status===200)&&p1.versao===1&&p1.formato===1,'o primeiro pedido cria as tabelas e publica a versão 1');
 const {tabelas:orig,save,save:SV}=globalThis.DADOS_PACOTE,ordena=o=>JSON.stringify(o,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort()):v);
 confere(ordena(p1.tabelas)===ordena(orig)&&p1.save===save,'o banco devolve os mesmos dados que vieram com o jogo');
 confere(/s-maxage/.test(duas[0].headers.get('cache-control'))&&duas[0].headers.get('access-control-allow-origin')==='*','a resposta fica no cache da Vercel e o APK pode ler');
 confere(/Nada mudou/.test(await publica())&&(await(await pede()).json()).versao===1,'publicar sem mudança não cria versão');
 confere(/foreign key/.test(await erro(()=>sql`insert into jogo.monstro_itens (monstro,item,chance) values ('slime','nao_existe',.5)`)),'o banco recusa item que não existe');
 confere(/check constraint/.test(await erro(()=>sql`update jogo.itens set valor_venda=-1 where id='osso'`)),'o banco recusa valor negativo');
 const R={
  'monstro com desenho que o jogo não tem':[t=>t`update jogo.monstros set desenho='dragao' where id='slime'`,/desenho dragao/],
  'magia sem efeito programado':[t=>t`insert into jogo.magias select (jsonb_populate_record(m, '{"id":"cometa"}')).* from jogo.magias m where id='meteoro'`,/magia cometa/],
  'conquista com medida desconhecida':[t=>t`update jogo.conquistas set medida='voos' where ordem=(select min(ordem) from jogo.conquistas)`,/medida voos/],
  'receita sem ingrediente':[t=>t`delete from jogo.receita_itens where receita='pv1'`,/receita pv1/],
  'missão apagada (está nos saves)':[t=>t`delete from jogo.missoes where id='q2'`,/q2 sumiu/],
  'regra zerada':[t=>t`update jogo.regras set valor=0 where id='nivel_maximo'`,/nivel_maximo/]};
 for(const [n,[f,re]] of Object.entries(R)){const e=await recusa(f);confere(re.test(e),'não publica '+n+(re.test(e)?'':': '+(e||'publicou')))}
 confere((await sql`select count(*)::int n from jogo.pacotes`)[0].n===1,'nada do que foi recusado chegou aos jogadores');
 // só números: save continua no formato 4
 await sql`update jogo.itens set valor_venda=99 where id='osso'`;await publica();const p2=await(await pede()).json();
 confere(p2.versao===2&&p2.save===save&&p2.tabelas.itens.find(i=>i.id==='osso').valor_venda===99,'mudar um número publica a versão 2 e o save não muda de formato');
 // ---- jogo
 const est=await servir(),ctl={corpo:null,fora:false},br=await chromium.launch(),erros=[];
 const sv=http.createServer(async(q,r)=>{if(q.url.startsWith('/api/dados')){if(ctl.fora){r.writeHead(503);return r.end('{}')}r.writeHead(200,{'content-type':'application/json'});return r.end(ctl.corpo||await(await pede()).text())}
  const x=await fetch(est.url+q.url),t=Buffer.from(await x.arrayBuffer());r.writeHead(x.status,{'content-type':x.headers.get('content-type')||''});r.end(q.url.startsWith('/dados/pacote.js')?String(t).replace(/"versao":\d+/,'"versao":1'):t)});
 await new Promise(ok=>sv.listen(0,'127.0.0.1',ok));const U='http://127.0.0.1:'+sv.address().port;
 const aparelho=async()=>{const c=await br.newContext({viewport:{width:960,height:540}}),pg=await c.newPage();pg.on('pageerror',e=>erros.push(e.message));await pg.addInitScript(()=>{if(!localStorage.getItem('maguinho-offline'))localStorage.setItem('maguinho-offline','1')});return pg};
 const abre=async(pg,o='')=>{await pg.goto(U+'/?debug'+o);await pg.waitForFunction(()=>window.__g&&dadosPronto)};
 const baixou=(pg,v)=>pg.waitForFunction(v=>{const g=dadosLer();return g&&g.versao===v},v,{timeout:8000}).then(()=>true,()=>false);
 try{const pg=await aparelho();await abre(pg);const de=await pg.evaluate(()=>[D.versao,ITEMS.osso.v]);
  confere(de[0]===1&&await baixou(pg,2),'o jogo abre com os dados que vieram com ele e baixa a versão 2');
  await pg.evaluate(()=>{startSlot(0,'normal');__g.skip();state='play';toTitle()});await pg.waitForFunction(()=>window.__g&&typeof dadosPronto!=='undefined'&&dadosPronto&&D.versao===2,null,{timeout:8000});
  confere(await pg.evaluate(()=>ITEMS.osso.v)===99,'ao voltar ao título o jogo passa a usar a versão nova');
  // conteúdo novo, só pelo banco: item, monstro com desenho emprestado, queda, missão, receita e habitat
  await sql`insert into jogo.itens (id,nome,tipo,cor,valor_venda) values ('escama','Escama de teste','material','#112233',12)`;
  await sql`insert into jogo.monstros select (jsonb_populate_record(m, '{"id":"slime_azul","nome":"Slime azul","plural":"slimes azuis","vida":77,"cor":"#3355ff","bestiario_ordem":95}')).* from jogo.monstros m where id='slime'`;
  await sql`insert into jogo.monstro_itens (monstro,item,chance,quantidade) values ('slime_azul','escama',1,3)`;
  await sql`insert into jogo.missoes (id,ordem,ranque,entregar,quantidade,ouro,xp,pontos,titulo,descricao) values ('q_escama',5,0,'escama',2,40,10,5,'Escamas','Traga escamas.')`;
  await sql`update jogo.areas set monstro_noite='slime_azul' where id='pantano'`;
  const msg=await publica(),p3=await(await pede()).json();confere(/Versão 3/.test(msg)&&p3.save===SV,'conteúdo novo publica a versão 3 e o save segue o do jogo');
  await abre(pg);await baixou(pg,3);await abre(pg);
  const n=await pg.evaluate(()=>{startSlot(0,'normal');__g.skip();state='play';__g.pause(1);en.length=0;const z=ZONES.find(z=>z.id==='pantano'),e=spawn(z,'slime_azul',p.x+30,p.y);const o={v:D.versao,hp:e.max>=77,img:!!SP.slime_azul&&!!SP.slime_azulF};draw&&draw();
   S.q=[{id:'q_escama',c:0}];loot.length=0;dropLoot(e);o.cai=loot.filter(l=>l.id==='escama').length;addItem('escama',2);openGuild('counter');renderQuest();o.missao=document.getElementById('pQuest').textContent.includes('Escamas');
   const b=document.createElement('button');b.dataset.g='turn';b.dataset.id='q_escama';document.getElementById('gd').append(b);b.click();o.pagou=S.gold;closeGuild();addItem('escama',4);S.own.push('aprendiz');S.q=[{id:'q_escama',c:0}];save();o.sv=JSON.parse(localStorage.getItem(SKEY(0))).v;__g.pause(0);return o});
  confere(n.v===3&&n.hp&&n.img&&n.cai===3,'monstro criado no banco nasce, tem desenho e solta o item novo ('+JSON.stringify(n)+')');
  confere(n.missao&&n.pagou>=40,'missão criada no banco aparece e paga');confere(n.sv===SV,'o save fica no formato do jogo');
  // sem internet
  ctl.fora=true;await abre(pg);confere(await pg.evaluate(()=>D.versao===3&&loadSlot(0).inv.escama===4),'sem o servidor, o jogo continua com os dados baixados');
  // o mesmo save num aparelho que ainda não baixou os dados: nada some
  const s=await pg.evaluate(()=>localStorage.getItem(SKEY(0))),p2g=await aparelho();await abre(p2g);
  const f=await p2g.evaluate(s=>{localStorage.setItem(SKEY(0),s);startSlot(0);__g.skip();state='play';addItem('osso',1);save();const d=JSON.parse(localStorage.getItem(SKEY(0)));return {v:D.versao,sv:d.v,inv:d.inv.escama,fora:d.fora}},s);
  confere(f.v===1&&f.sv===SV&&!f.inv&&f.fora.inv.escama===4&&f.fora.q[0].id==='q_escama','aparelho com dados antigos guarda o que não conhece ('+JSON.stringify(f.fora)+')');
  ctl.fora=false;await abre(p2g);await baixou(p2g,3);await abre(p2g);const g=await p2g.evaluate(()=>{const s=loadSlot(0);return [s.inv.escama,s.q.map(q=>q.id).join(),'fora' in s,s.inv.osso]});
  confere(g[0]===4&&g[1]==='q_escama'&&!g[2]&&g[3]>=1,'com os dados novos, tudo volta para a bolsa ('+g+')');
  // pacotes ruins
  const ruim=(m,v)=>{const x=JSON.parse(JSON.stringify(p3));x.versao=v;m(x.tabelas,x);return JSON.stringify(x)};
  ctl.corpo=ruim(t=>{t.itens=t.itens.filter(i=>i.id!=='tocha')},4);await abre(pg);await pg.waitForFunction(()=>localStorage.getItem(DRUIM)==='4',null,{timeout:8000});await abre(pg);
  confere(await pg.evaluate(()=>D.versao)===3,'pacote quebrado é recusado e o jogo fica com o anterior');
  ctl.corpo=ruim(t=>{t.monstros[0].desenho='dragao'},5);await abre(pg);await pg.waitForTimeout(1200);await abre(pg);
  const esp=await pg.evaluate(()=>[D.versao,localStorage.getItem(DRUIM)].join());confere(esp==='3,4','pacote que pede um jogo mais novo espera a atualização ('+esp+')'+(erros.length?erros.join(' | '):''));
  // pacote que passa na conferência mas derruba a abertura: o jogo descarta e abre com o que veio com ele
  await pg.evaluate(x=>{const o=JSON.parse(x);localStorage.setItem(DKEY,x)},ruim(t=>{t.monstros[0].desenho='dragao'},6));ctl.fora=true;erros.length=0;await abre(pg);
  confere(await pg.evaluate(()=>D.versao===1&&localStorage.getItem(DRUIM)==='6'&&state==='title'),'dados que derrubam a abertura são descartados e o jogo abre');erros.length=0;
  // volta atrás no banco
  ctl.fora=false;ctl.corpo=null;await sql`select jogo.voltar(2)`;const p4=await(await pede()).json();confere(p4.versao===4&&p4.save===SV&&!p4.tabelas.itens.some(i=>i.id==='escama'),'voltar republica a versão anterior como a mais nova');
  // ferramenta que atualiza o pacote do repositório, numa cópia
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'mag-'));for(const d of ['dados','ferramentas'])fs.cpSync(path.join(RAIZ,d),path.join(tmp,d),{recursive:true});{const a=path.join(tmp,'dados/pacote.js');fs.writeFileSync(a,fs.readFileSync(a,'utf8').replace(/"versao":\d+/,'"versao":1'))} // como no começo: a conta parte da versão 1
  fs.writeFileSync(path.join(tmp,'package.json'),'{"type":"module"}');fs.writeFileSync(path.join(tmp,'p.json'),JSON.stringify(p3));
  execFileSync(process.execPath,[path.join(tmp,'ferramentas/baixar-dados.mjs'),path.join(tmp,'p.json')]);const novo=fs.readFileSync(path.join(tmp,'dados/pacote.js'),'utf8');fs.rmSync(tmp,{recursive:true});
  confere(/"versao":3/.test(novo)&&novo.includes('slime_azul'),'a ferramenta grava a versão publicada em dados/pacote.js');
  confere(!erros.length,'sem erros na página'+(erros.length?': '+erros.slice(0,3).join(' | '):''));
 }finally{await br.close();sv.close();est.fechar();await sql`drop schema if exists jogo cascade`;await sql.end()}
 process.exit(resultado()?1:0)})().catch(e=>{console.error(e);process.exit(1)});
