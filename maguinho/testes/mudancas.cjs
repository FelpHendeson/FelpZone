// Dados que mudam junto com o jogo (banco/mudancas/): o banco que já existe recebe os textos novos sem perder o que foi editado
// pela tela, e sem publicar um rascunho que o dono não terminou. Precisa de TESTE_DATABASE_URL, como o banco.cjs.
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const {confere,resultado}=require('./lib.cjs');
const DB=process.env.TESTE_DATABASE_URL,RAIZ=path.join(__dirname,'..');
if(!DB){console.log('  pulado: defina TESTE_DATABASE_URL para testar as mudanças no banco');process.exit(process.env.CI?1:0)}
if(!/@(localhost|127\.0\.0\.1)[:/]/.test(DB)){console.error('Use só um banco local de teste.');process.exit(1)}
process.env.DATABASE_URL=DB;const mod=f=>import(pathToFileURL(path.join(RAIZ,f)).href.replace('%3F','?'));
const copia=o=>JSON.parse(JSON.stringify(o)),ordena=o=>JSON.stringify(o,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort()):v);
(async()=>{const {sql}=await mod('api/_db.js'),{semear}=await mod('api/_dados.js'),B=globalThis.DADOS_PACOTE;await sql`set client_min_messages to warning`;
 // o banco de antes: os dados de hoje com todas as mudanças desfeitas, da última para a primeira
 const dir=path.join(RAIZ,'banco/mudancas'),ns=fs.readdirSync(dir).map(f=>parseInt(f)).sort((a,b)=>b-a),arq=n=>JSON.parse(fs.readFileSync(path.join(dir,n+'.json'),'utf8')),le=n=>arq(n).mudancas,velho=copia(B.tabelas);
 for(const n of ns)for(const q of arq(n).novas||[])velho[q.tabela]=velho[q.tabela].filter(l=>JSON.stringify(l)!==JSON.stringify(q.linha));
 for(const n of ns)for(const m of le(n)){const l=velho[m.tabela].find(l=>Object.keys(m.chave).every(k=>l[k]===m.chave[k]));if(m.de===null)delete l[m.campo];else l[m.campo]=m.de}
 const antigo=async()=>{await sql`drop schema if exists jogo cascade`;await sql.unsafe(fs.readFileSync(path.join(RAIZ,'banco/esquema.sql'),'utf8'));await semear(sql,velho);await sql`select jogo.publicar('antigo')`;await sql`insert into jogo.esquema (versao) values (1)`};
 let vez=0;const abre=async()=>{const m=await import(pathToFileURL(path.join(RAIZ,'api/_dados.js')).href+'?'+ ++vez);await m.setupDados();return m.pacoteAtual()}; // módulo novo: como uma função que acabou de subir
 try{await antigo();
  process.env.VERCEL='1';process.env.VERCEL_ENV='preview';confere((await abre()).versao===1,'a prévia da Vercel não mexe no banco');delete process.env.VERCEL_ENV;confere((await abre()).versao===1,'nem um servidor que não sabe se é prévia');process.env.VERCEL_ENV='production';
  const [p,q]=await Promise.all([abre(),abre()]);confere(p.versao===B.versao&&q.versao===B.versao&&ordena(p.tabelas)===ordena(B.tabelas),'banco sem edição fica igual aos dados que vêm com o jogo (versão '+p.versao+')');
  confere(/Nada mudou/.test((await sql`select jogo.publicar('x') t`)[0].t),'o rascunho também recebe os textos novos');
  confere((await abre()).versao===B.versao&&(await sql`select count(*)::int n from jogo.pacotes`)[0].n===2,'abrir de novo não publica outra vez');
  // com edições do dono: uma publicada (num campo que o jogo também mudou) e uma ainda no rascunho
  await antigo();await sql`update jogo.regras set valor=1234 where id='preco_casa'`;await sql`update jogo.personagens set nome='Gente daqui' where id='po'`;await sql`select jogo.publicar('do dono')`;await sql`update jogo.itens set valor_venda=77 where id='osso'`;
  const e=await abre(),acha=(t,id)=>e.tabelas[t].find(l=>l.id===id);
  confere(acha('regras','preco_casa').valor===1234&&acha('personagens','po').nome==='Gente daqui','o que o dono editou continua');
  confere(acha('diario','b_fund').titulo===B.tabelas.diario.find(l=>l.id==='b_fund').titulo,'o resto recebe os textos novos');
  confere(acha('itens','osso').valor_venda!==77&&(await sql`select valor_venda v from jogo.itens where id='osso'`)[0].v===77,'rascunho não terminado não é publicado nem perdido');
  confere(e.versao>B.versao,'com edição do dono, o número passa do que vem com o jogo ('+e.versao+' > '+B.versao+'), e o jogo baixa');
 }finally{await sql`drop schema if exists jogo cascade`;await sql.end()}
 process.exit(resultado()?1:0)})().catch(e=>{console.error(e);process.exit(1)});
