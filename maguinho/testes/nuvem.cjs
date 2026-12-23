// Contas e nuvem: roda a API de verdade (api/*.js) com um Postgres de teste e simula dois aparelhos, rede lenta e falhas.
// Precisa de um banco VAZIO de teste em TESTE_DATABASE_URL (veja o LEIAME.md). Sem ele, o teste é pulado; no GitHub ele é obrigatório.
const http=require('http'),path=require('path'),{pathToFileURL}=require('url');
const {servir,confere,resultado,chromium}=require('./lib.cjs');
const DB=process.env.TESTE_DATABASE_URL;
if(!DB){console.log('  pulado: defina TESTE_DATABASE_URL para testar contas e nuvem');process.exit(process.env.CI?1:0)}
if(!/@(localhost|127\.0\.0\.1)[:/]/.test(DB)){console.error('Use só um banco local de teste.');process.exit(1)}
process.env.DATABASE_URL=DB;
const API=f=>import(pathToFileURL(path.join(__dirname,'../api',f)));
const sessao=pg=>pg.evaluate(()=>acct.token);
(async()=>{const est=await servir(),M={conta:await API('conta.js'),saves:await API('saves.js'),erros:await API('erros.js')},{sql}=await API('_db.js'),ctl={espera:0,trava:null,falha:''};
// junta o jogo (estático) e a API no mesmo endereço, como na Vercel
const sv=http.createServer(async(q,r)=>{const m=/^\/api\/(\w+)/.exec(q.url);
 if(m&&!M[m[1]]){r.writeHead(404);return r.end("{}")}
 if(!m){const x=await fetch(est.url+q.url);r.writeHead(x.status,{'content-type':x.headers.get('content-type')||''});r.end(Buffer.from(await x.arrayBuffer()));return}
 const b=[];for await(const c of q)b.push(c);if(ctl.espera)await new Promise(k=>setTimeout(k,ctl.espera));if(ctl.trava)await ctl.trava;
 try{if(ctl.falha===q.method)throw 0;const s=await M[m[1]][q.method](new Request('http://localhost'+q.url,{method:q.method,headers:q.headers,body:b.length?Buffer.concat(b):undefined}));r.writeHead(s.status,Object.fromEntries(s.headers));r.end(await s.text())}
 catch(e){if(e)console.error(e);r.writeHead(503);r.end('{}')}});
await new Promise(ok=>sv.listen(0,'127.0.0.1',ok));const U='http://127.0.0.1:'+sv.address().port;const br=await chromium.launch(),erros=[];
const abre=async pg=>{await pg.goto(U+'/?debug');await pg.waitForFunction(()=>window.__g)},parado=pg=>pg.waitForFunction(()=>!syncando);
const aparelho=async()=>{const c=await br.newContext({viewport:{width:960,height:540}}),pg=await c.newPage();pg.on('pageerror',e=>erros.push(e.message));await abre(pg);return pg};
const guardei=async pg=>{const c=await pg.textContent('#lgCod');await pg.click('[data-l=pronto]');return c};let codigo='';
const entra=async(pg,u,b)=>{await pg.fill('#lgU',u);await pg.fill('#lgP','senha123');await pg.click(`[data-l=${b}]`);if(b==='criar'){await pg.waitForSelector('#lgCod');codigo=await guardei(pg)}await pg.waitForFunction(()=>titleView==='slots'&&!loginBusy)};
const toca=async pg=>{await pg.click('[data-slot="0"]');await pg.waitForFunction(()=>state!=='title'||document.querySelector('[data-conf]'),null,{timeout:9000})};
const jogo=(pg,o)=>pg.evaluate(o=>{__g.skip();state='play';Object.assign(S,o);cloudAt=0;save()},o);
const sai=async pg=>{await pg.evaluate(()=>toTitle());await pg.waitForTimeout(150);await parado(pg)};
const local=pg=>pg.evaluate(()=>{const s=loadSlot(0);return s&&s.lvl+'/'+s.gold});
const nuvem=async pg=>{const j=await(await fetch(U+'/api/saves',{headers:{Authorization:'Bearer '+await sessao(pg)}})).json();const s=j.slots.find(s=>s.slot===0);return s?s.data.lvl+'/'+s.data.gold:null};
const ate=async(f,v)=>{let x;for(let i=0;i<40;i++){x=await f();if(x===v)return x;await new Promise(k=>setTimeout(k,50))}return x};
try{const u='t'+Date.now()%1e9,A=await aparelho();
 await A.evaluate(()=>localStorage.setItem('maguinho-slot-0',JSON.stringify({...newSave(),lvl:4,story:2,gold:10})));
 await entra(A,u,'criar');confere(await nuvem(A)==='4/10','conta nova leva o herói do aparelho para a nuvem');
 const B=await aparelho();await entra(B,u,'entrar');confere(await local(B)==='4/10','entrar em outro aparelho traz o herói');
 await toca(A);await jogo(A,{lvl:5,gold:50});await A.evaluate(()=>{S.lvl=6;S.gold=555;toTitle()});
 confere(await ate(()=>nuvem(A),'6/555')==='6/555','voltar ao título envia o último progresso na hora');
 // rede lenta: B tem o save velho e toca no herói antes de a nuvem responder
 ctl.espera=1200;await abre(B);await toca(B);const lento=await B.evaluate(()=>S.lvl+'/'+S.gold);ctl.espera=0;
 confere(lento==='6/555','com rede lenta, tocar logo no herói abre o progresso da nuvem ('+lento+')');
 // rede tão lenta que passa da espera: joga o save daqui, mas a nuvem não é sobrescrita
 await jogo(B,{lvl:15,gold:9000});await sai(B);
 let solta;ctl.trava=new Promise(k=>solta=k);await abre(A);await toca(A);ctl.trava=null; // o pedido da abertura fica preso até solta()
 const velho=await A.evaluate(()=>S.lvl);await jogo(A,{gold:111});await A.waitForTimeout(300);
 confere(velho===6&&await nuvem(A)==='15/9000','sem resposta em 4 s o jogo abre, e o save velho não apaga o novo da nuvem');
 solta();await parado(A);confere(await A.evaluate(()=>S.gold)===111,'sincronização atrasada não troca o save que está sendo jogado');
 await sai(A);confere(/dois progressos/.test(await A.textContent('#slots3')),'o título avisa que há dois progressos');
 await toca(A);await A.click('[data-conf=nuvem]');confere(await local(A)==='15/9000','escolher "da nuvem" traz o progresso mais avançado');
 // conflito resolvido a favor do aparelho
 await toca(A);await jogo(A,{lvl:16,gold:1});await sai(A);await B.evaluate(()=>{const s=JSON.parse(localStorage.getItem(SKEY(0)));s.gold=7;s.t=novaVersao(0);localStorage.setItem(SKEY(0),JSON.stringify(s))});
 await abre(B);await parado(B);await toca(B);await B.click('[data-conf=aparelho]');await parado(B);confere(await ate(()=>nuvem(B),'15/7')==='15/7','escolher "deste aparelho" envia o progresso dele');
 // relógio adiantado: o save seguinte continua valendo
 await toca(B);await B.evaluate(()=>{const f=Date.now;Date.now=()=>f()+864e5;__g.skip();state='play';S.gold=70;cloudAt=0;save();Date.now=f});await B.waitForTimeout(300);await jogo(B,{gold:8888});
 confere(await ate(()=>nuvem(B),'15/8888')==='15/8888','relógio adiantado não trava os próximos saves');
 // resposta perdida: o servidor gravou, mas o aparelho não soube. Não pode virar conflito.
 await B.evaluate(async()=>{const o={...S,gold:9001,t:novaVersao(0)},k=MKEY(0),m=lerMeta(k),base=m.v.slice();m.v.push(o.t);gravaMeta(k,m);await api('saves',{method:'POST',body:JSON.stringify({slot:0,t:o.t,data:o,base})})});
 await jogo(B,{gold:9002});confere(await ate(()=>nuvem(B),'15/9002')==='15/9002','resposta perdida do servidor não vira conflito');
 // apagar com o servidor falhando
 await sai(B);ctl.falha='DELETE';await B.click('[data-del="0"]');await B.click('[data-del="0"]');await B.waitForTimeout(300);ctl.falha='';await abre(B);await parado(B);
 confere(await local(B)===null&&await nuvem(B)===null,'herói apagado com o servidor fora do ar não volta');
 // API
 const H={Authorization:'Bearer '+await sessao(B),'Content-Type':'application/json'},P=(m,q,b)=>fetch(U+'/api/saves'+q,{method:m,headers:H,body:b&&JSON.stringify(b)});
 await P('POST','',{slot:0,t:100,data:{lvl:3}});await P('POST','',{slot:0,t:50,data:{lvl:1}});
 confere((await(await P('GET','')).json()).slots[0].lvl===3,'versões antigas do jogo continuam salvando pela regra antiga');
 confere((await P('DELETE','')).status===400&&(await P('DELETE','?slot=')).status===400&&(await(await P('GET','')).json()).slots.length===1,'apagar sem dizer o espaço é recusado');
 confere((await P('POST','',{slot:0,t:9,data:{},base:['1);drop']})).status===400,'versões inválidas são recusadas');
 // formato mais novo na nuvem: jogo antigo não substitui, e este jogo pede para atualizar sem perder nada
 const v6={v:99,lvl:30,gold:5,inv:{item_do_futuro:1}},naNuvem=async()=>(await(await P('GET','')).json()).slots.find(s=>s.slot===0).data;
 await P('POST','',{slot:0,t:200,data:v6,base:[100]});const velhoT=await(await P('POST','',{slot:0,t:300,data:{v:4,lvl:30}})).json(),velhoB=await(await P('POST','',{slot:0,t:301,data:{v:4,lvl:30},base:[200]})).json();
 confere(!velhoT.guardado&&!velhoB.guardado&&velhoB.conflito&&(await naNuvem()).inv.item_do_futuro===1,'save de formato antigo não substitui um mais novo na nuvem');
 await B.evaluate(()=>{localStorage.removeItem(SKEY(0));localStorage.removeItem(MKEY(0))});await abre(B);await parado(B);await B.click('[data-slot="0"]');await B.waitForSelector('[data-atualiza]');
 confere(await B.evaluate(()=>state==='title'&&rawSlot(SKEY(0)).inv.item_do_futuro===1),'herói de versão mais nova desce inteiro e pede para atualizar');
 // o outro aparelho atualizou no meio da partida deste: o progresso daqui não sobe por cima, e o título avisa
 await P('DELETE','?slot=0');await B.evaluate(()=>{localStorage.removeItem(SKEY(0));localStorage.removeItem(MKEY(0))});await abre(B);await parado(B);await B.evaluate(()=>{startSlot(0,'normal')});await jogo(B,{gold:3});await ate(()=>nuvem(B),'1/3');
 const t0=(await(await P('GET','')).json()).slots[0].t;await P('POST','',{slot:0,t:t0+1e6,data:v6,base:[t0]});await jogo(B,{gold:4});await sai(B);
 confere((await naNuvem()).v===99&&/versão mais nova/.test(await B.textContent('#slots3')),'aparelho desatualizado no meio da partida não apaga o progresso novo');
 await sql`delete from limites`; // rodar de novo dentro da mesma hora não herda os limites da vez anterior
 // contas: código de recuperação, limites e validade do login
 const C=async(o,ip='1.1.1.1')=>{const r=await fetch(U+'/api/conta',{method:'POST',headers:{'x-forwarded-for':ip},body:JSON.stringify(o)});return{s:r.status,...await r.json()}},vale=async t=>(await fetch(U+'/api/conta',{headers:{Authorization:'Bearer '+t}})).status===200;
 const tkA=await sessao(A);confere(/^[A-Z2-9]{4}(-[A-Z2-9]{4}){2}$/.test(codigo),'conta nova mostra o código de recuperação');
 confere((await C({acao:'recuperar',usuario:u,codigo:'AAAA-AAAA-AAAA',senha:'outra123'})).s===401,'código errado não troca a senha');
 for(let i=0;i<10;i++)await C({acao:'entrar',usuario:u,senha:'errada1'});confere((await C({acao:'entrar',usuario:u,senha:'senha123'},'2.2.2.2')).s===429,'10 senhas erradas bloqueiam a conta');
 const D=await aparelho();await D.fill('#lgU',u);await D.click('[data-l=esqueci]');await D.fill('#lgC',codigo.toLowerCase().replace(/-/g,' '));await D.fill('#lgP','nova1234');await D.click('[data-l=recuperar]');await D.waitForSelector('#lgCod');const cod2=await guardei(D);
 confere(cod2!==codigo&&await vale(await sessao(D))&&!await vale(tkA),'o código troca a senha mesmo com a conta bloqueada, e os outros aparelhos saem');
 confere((await C({acao:'recuperar',usuario:u,codigo,senha:'maisuma1'})).s===401&&(await C({acao:'entrar',usuario:u,senha:'senha123'})).s===401&&(await C({acao:'entrar',usuario:u,senha:'nova1234'})).s===200,'o código usado e a senha antiga não valem mais');
 await D.click('[data-a=cod]');await D.fill('#lgP','errada12');await D.click('[data-l=codigo]');await D.waitForSelector('#lgM.err');const naoSaiu=await D.evaluate(()=>!acctOff);await D.fill('#lgP','nova1234');await D.click('[data-l=codigo]');await D.waitForSelector('#lgCod');const cod3=await guardei(D);
 confere(naoSaiu&&cod3!==cod2&&(await C({acao:'recuperar',usuario:u,codigo:cod2,senha:'maisuma1'})).s===401,'gerar outro código pede a senha e cancela o anterior');
 await sql`update contas set rec_hash = null, rec_salt = null where usuario = ${u}`;const antiga=await C({acao:'entrar',usuario:u,senha:'nova1234'});confere(antiga.semCodigo===true&&(await C({acao:'recuperar',usuario:u,codigo:'',senha:'maisuma1'})).s===401,'conta antiga, sem código, entra normalmente e é avisada');
 const r1=[];for(let i=0;i<12;i++)r1.push((await C({acao:'criar',usuario:u+'x'+i,senha:'senha123'},'3.3.3.3')).s);confere(r1.filter(s=>s===200).length===10&&r1[11]===429&&(await C({acao:'criar',usuario:u+'y',senha:'senha123'},'4.4.4.4')).s===200,'no máximo 10 contas por hora na mesma rede');
 for(let i=0;i<40;i++)await C({acao:'entrar',usuario:u+'x'+i%10,senha:'errada1'},'5.5.5.5');confere((await C({acao:'entrar',usuario:u+'y',senha:'senha123'},'5.5.5.5')).s===429&&(await C({acao:'entrar',usuario:u+'y',senha:'senha123'},'6.6.6.6')).s===200,'senhas erradas em várias contas bloqueiam a rede, não as outras');
 let certas=0;for(let i=0;i<45;i++)certas+=(await C({acao:'entrar',usuario:u+'y',senha:'senha123'},'7.7.7.7')).s===200;const [ap]=await sql`select count(*)::int as n from sessoes s join contas c on c.id = s.conta where c.usuario = ${u+'y'}`;confere(certas===45&&ap.n===10,'entrar com a senha certa não gasta o limite, e a conta guarda só 10 aparelhos');
 const tk=await sessao(D);await sql`update sessoes set usado = now() - interval '89 days'`;const v89=await vale(tk);await sql`update sessoes set usado = now() - interval '91 days'`;confere(v89&&!await vale(tk),'o login vence depois de 90 dias sem uso');
 // falhas do jogo
 const E=(o,ip='8.8.8.8')=>fetch(U+'/api/erros',{method:'POST',headers:{'x-forwarded-for':ip},body:JSON.stringify(o)}),f0={versao:50,onde:'js/laco.js:'+(Date.now()%1e6)+':5',tipo:'TypeError',msg:'<b>x</b>',pilha:'p'};
 const log=console.error,vistos=[];console.error=(...a)=>vistos.push(a.join(' '));await E(f0);await E(f0);await E({versao:'x'});console.error=log;const lista=(await(await fetch(U+'/api/erros')).json()).erros,minha=lista.filter(x=>x.onde===f0.onde);
 confere(minha.length===1&&minha[0].qtd===2&&minha[0].msg===undefined&&vistos.length===1,'falha repetida soma na mesma linha, vai uma vez para o log, e a lista pública não mostra textos');
 const r2=[];for(let i=0;i<35;i++)r2.push((await E(f0)).status);confere(r2[34]===429,'avisos de falha têm limite por rede');
 confere(!erros.length,'sem erros na página'+(erros.length?': '+erros[0]:''));
}finally{await br.close();sv.close();est.fechar();await sql.end()}
process.exit(resultado()?1:0)})().catch(e=>{console.error(e);process.exit(1)});
