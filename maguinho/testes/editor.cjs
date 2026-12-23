// Tela de edição dos dados (editor.html): só o dono entra; mudar, criar, duplicar, apagar, publicar, descartar e voltar atrás.
// Usa a API de verdade. Precisa de TESTE_DATABASE_URL, como o nuvem.cjs, e apaga e recria o esquema jogo.
const http=require('http'),path=require('path'),{pathToFileURL}=require('url');
const {servir,confere,resultado,chromium}=require('./lib.cjs');
const DB=process.env.TESTE_DATABASE_URL;
if(!DB){console.log('  pulado: defina TESTE_DATABASE_URL para testar a tela de edição');process.exit(process.env.CI?1:0)}
if(!/@(localhost|127\.0\.0\.1)[:/]/.test(DB)){console.error('Use só um banco local de teste.');process.exit(1)}
process.env.DATABASE_URL=DB;const API=f=>import(pathToFileURL(path.join(__dirname,'../api',f)));
(async()=>{const est=await servir(),M={conta:await API('conta.js'),editor:await API('editor.js'),dados:await API('dados.js')},{sql}=await API('_db.js');await sql`drop schema if exists jogo cascade`;globalThis.DADOS_PACOTE.versao=1; // as contas abaixo partem da versão 1
 const sv=http.createServer(async(q,r)=>{const m=/^\/api\/(\w+)/.exec(q.url);if(m&&!M[m[1]]){r.writeHead(404);return r.end('{}')}
  if(!m){const x=await fetch(est.url+q.url);r.writeHead(x.status,{'content-type':x.headers.get('content-type')||''});return r.end(Buffer.from(await x.arrayBuffer()))}
  const b=[];for await(const c of q)b.push(c);const s=await M[m[1]][q.method](new Request('http://localhost'+q.url,{method:q.method,headers:q.headers,body:b.length?Buffer.concat(b):undefined}));r.writeHead(s.status,Object.fromEntries(s.headers));r.end(await s.text())});
 await new Promise(ok=>sv.listen(0,'127.0.0.1',ok));const U='http://127.0.0.1:'+sv.address().port,br=await chromium.launch(),erros=[];
 const cria=async u=>(await(await fetch(U+'/api/conta',{method:'POST',headers:{'x-forwarded-for':u},body:JSON.stringify({acao:'criar',usuario:u,senha:'senha123'})})).json()).token;
 const E=(tk,corpo)=>fetch(U+'/api/editor',{method:corpo?'POST':'GET',headers:tk?{Authorization:'Bearer '+tk}:{},body:corpo&&JSON.stringify(corpo)});
 const pub=async()=>(await fetch(U+'/api/dados')).json();
 try{const id=Date.now()%1e8,dono='Dono'+id,tk=await cria(dono),outro=await cria('outro'+id);
  // ---- acesso
  delete process.env.DONO_CONTA;confere((await E(tk)).status===403,'sem dono definido, ninguém entra');
  process.env.DONO_CONTA=dono;confere((await E()).status===401&&(await E('x'.repeat(43))).status===401,'sem entrar na conta, não abre');
  confere((await E(outro)).status===403&&(await E(outro,{acao:'publicar'})).status===403,'outra conta não lê nem publica');
  confere((await E(tk)).status===200,'o dono entra');
  process.env.DONO_CONTA='livre'+id;const semDona=await(await E()).json(),pega=await cria('Livre'+id);process.env.DONO_CONTA=dono;confere(/ainda não existe/.test(semDona.erro)&&!pega,'o nome da conta dona fica reservado se ela ainda não existe');
  // ---- API: nomes de tabela e campo vêm de quem chama
  const ruim=async c=>{const r=await E(tk,c);return [r.status,(await r.json()).erro||'']};
  const T=[{acao:'salvar',tabela:'pacotes',linha:{versao:9}},{acao:'salvar',tabela:'codigo',linha:{}},{acao:'salvar',tabela:'itens"; drop table contas; --',linha:{}},{acao:'apagar',tabela:'__proto__',chave:{}},{acao:'apagar',tabela:'itens'},{acao:'voltar',versao:'1'},{acao:'x'}];
  const rs=[];for(const t of T)rs.push((await ruim(t))[0]);confere(rs.every(s=>s===400),'tabela, versão ou ação desconhecida é recusada ('+rs+')');
  const falta=await ruim({acao:'salvar',tabela:'itens',nova:true,linha:{id:'pedra',tipo:'material',cor:'#112233'}});confere(falta[0]===400&&/Falta preencher "nome"/.test(falta[1]),'diz qual campo falta');
  const usado=await ruim({acao:'salvar',tabela:'monstros',linha:(await(await E(tk)).json()).tabelas.monstros.find(m=>m.id==='slime'),filhos:{monstro_itens:[{item:'nao_existe',chance:.5}]}});
  confere(usado[0]===400&&/não existe/.test(usado[1])&&(await sql`select count(*)::int n from jogo.monstro_itens where monstro='slime'`)[0].n===2,'erro no meio desfaz tudo ('+usado[1].slice(0,70)+')');
  // abrir e salvar sem mexer não muda nada, em nenhuma tabela
  const cx=await br.newContext({viewport:{width:1280,height:800}}),pg=await cx.newPage();pg.on('pageerror',e=>erros.push(e.message));pg.on('dialog',d=>d.accept());
  await pg.goto(U+'/editor.html');await pg.fill('#u',dono);await pg.fill('#s','senha123');await pg.click('#entrar button');await pg.waitForSelector('nav button');
  const abas=await pg.locator('nav button').count(),aviso=()=>pg.textContent('#aviso'),salva=async()=>{await pg.evaluate(()=>{document.getElementById('aviso').textContent=''});await pg.click('#ficha .a .p');await pg.waitForFunction(()=>document.getElementById('aviso').textContent);return aviso()};
  const sem=[];for(let i=0;i<abas;i++){const b=pg.locator('nav button').nth(i),n=await b.textContent();await b.click();await pg.locator('#itens button').first().click();const a=await salva();if(!/Salvo/.test(a)||!/Tudo publicado/.test(await pg.textContent('#sit')))sem.push(n+': '+a+' '+JSON.stringify(await pg.evaluate(()=>E.mudancas)))}
  confere(!sem.length,`abrir e salvar sem mexer não muda nada nas ${abas} tabelas`+(sem.length?': '+sem.join(' | '):''));
  const vai=async(t,l)=>{await pg.click(`nav button:text-is("${t}")`);await pg.fill('#busca',l);await pg.locator('#itens button').first().click()};
  // ---- mudar um número e criar um item
  await vai('Itens','osso');confere(await pg.isDisabled('[data-c=id]'),'o id de uma linha que existe não muda');await pg.fill('[data-c=valor_venda]','99');await salva();
  confere(/1 mudança/.test(await pg.textContent('#sit')),'a mudança aparece como rascunho');confere((await pub()).tabelas.itens.find(i=>i.id==='osso').valor_venda!==99,'o rascunho não chega aos jogadores');
  await pg.click('#bN');await pg.fill('[data-c=id]','escama');await pg.fill('[data-c=nome]','Escama <b>azul</b>');await pg.selectOption('[data-c=tipo]','material');await pg.fill('[data-c=cor]','#3355FF');await pg.fill('[data-c=valor_venda]','12');confere(/Salvo/.test(await salva()),'cria um item');
  // monstro novo a partir de outro, com a lista do que solta
  await vai('Monstros','slime');await pg.click('text=Duplicar');await pg.fill('[data-c=id]','slime_azul');await pg.fill('[data-c=nome]','Slime azul');await pg.fill('[data-c=bestiario_ordem]','95');await pg.fill('[data-c=vida]','77');
  await pg.click('text=Adicionar');const ult=pg.locator('.tb tbody tr').last();await ult.locator('[data-c=item]').selectOption('escama');await ult.locator('[data-c=chance]').fill('0,5');await ult.locator('[data-c=quantidade]').fill('2');const d=await salva();
  const solta=await sql`select item, chance::float c, quantidade q from jogo.monstro_itens where monstro='slime_azul' order by ordem`;confere(/Salvo/.test(d)&&solta.length===3&&solta[2].item==='escama'&&solta[2].c===.5&&solta[2].q===2,'duplica o slime e acrescenta uma queda ('+d+')');
  await pg.fill('[data-c=vida]','abc');confere(/precisa ser um número/.test(await salva()),'avisa quando não é número');await pg.fill('[data-c=vida]','77');await salva();
  // ---- publicar
  await pg.click('#bP');const lista=await pg.textContent('#dlg');confere(/Valor de venda/.test(lista)&&/Slime azul \(novo\)|Slime azul/.test(lista)&&lista.includes('<b>azul</b>'),'antes de publicar, mostra o que mudou, sem interpretar o texto como HTML');
  if(process.env.FOTO)await pg.screenshot({path:process.env.FOTO+'-publicar.png'});
  await pg.fill('#dlg input','slime azul');await pg.click('#dlg .p');await pg.waitForFunction(()=>/Tudo publicado \(versão 2/.test(document.getElementById('sit').textContent));const p2=await pub();
  confere(p2.versao===2&&p2.save===globalThis.DADOS_PACOTE.save&&p2.tabelas.itens.find(i=>i.id==='osso').valor_venda===99&&p2.tabelas.monstros.some(m=>m.id==='slime_azul'),'publica a versão 2 com tudo');
  await vai('Monstros','slime_azul');if(process.env.FOTO)await pg.screenshot({path:process.env.FOTO+'-ficha.png'});
  await pg.click('text=Apagar');await pg.waitForFunction(()=>/não pode ser apagado/.test(document.getElementById('aviso').textContent));confere(true,'o que já foi publicado não pode ser apagado');
  // erro que só a publicação pega
  await vai('Monstros','slime_azul');await pg.fill('[data-c=bestiario_ordem]','');await salva();await vai('Áreas','pantano');await pg.selectOption('[data-c=monstro_noite]','slime_azul');await salva();await pg.click('#bP');await pg.click('#dlg .p');await pg.waitForFunction(()=>/Não publiquei/.test(document.getElementById('aviso').textContent));
  confere((await pub()).versao===2,'publicação com defeito explica o motivo e não sai');
  await pg.click('#bP');await pg.click('#dlg >> text=Descartar mudanças');await pg.waitForFunction(()=>/Tudo publicado/.test(document.getElementById('sit').textContent));confere((await sql`select bestiario_ordem b from jogo.monstros where id='slime_azul'`)[0].b===95,'descartar devolve o rascunho ao que está publicado');
  await pg.click('#bV');await pg.locator('#dlg >> text=Voltar a esta').click();await pg.waitForFunction(()=>/Versão 3 publicada/.test(document.getElementById('aviso').textContent));const p3=await pub();
  confere(p3.versao===3&&!p3.tabelas.itens.some(i=>i.id==='escama')&&(await sql`select 1 from jogo.itens where id='escama'`).length===1,'voltar troca o que os jogadores recebem e mantém o rascunho');
  // ---- sair, voltar e celular
  await pg.reload();await pg.waitForSelector('nav button');confere(true,'recarregar a página mantém a entrada');
  await pg.setViewportSize({width:390,height:844});await vai('Itens','osso');const larg=await pg.evaluate(()=>[document.documentElement.scrollWidth,innerWidth,getComputedStyle(document.getElementById('lista')).display]);confere(larg[0]<=larg[1]&&larg[2]==='none','no celular a ficha ocupa a tela, sem rolar para o lado ('+larg+')');if(process.env.FOTO)await pg.screenshot({path:process.env.FOTO+'-celular.png'});
  await pg.click('#voltaL');await pg.click('#bS');await pg.waitForSelector('#entrar:not([hidden])');await pg.waitForTimeout(200);confere((await E(await pg.evaluate(()=>localStorage.getItem('maguinho-editor')))).status===401,'sair fecha a sessão');
  confere(!erros.length,'sem erros na página'+(erros.length?': '+erros[0]:''));
 }finally{await br.close();sv.close();est.fechar();await sql`drop schema if exists jogo cascade`;await sql.end()}
 process.exit(resultado()?1:0)})().catch(e=>{console.error(e);process.exit(1)});
