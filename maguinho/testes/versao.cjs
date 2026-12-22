// Versão do cache: se algum arquivo do jogo mudou desde a main, o CACHE do sw.js tem de subir. Sem isso, quem já
// abriu o jogo continua na versão antiga. Confere também se todo arquivo do jogo está na lista do cache (CORE).
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const {confere,resultado}=require('./lib.cjs');
const RAIZ=path.join(__dirname,'..'),git=(...a)=>execFileSync('git',a,{cwd:RAIZ,encoding:'utf8'}).trim();
const JOGO=['index.html','game.js','manifest.webmanifest','js','dados','sprites','fonts','icons'];
const num=t=>+(/const CACHE = 'maguinho-v(\d+)'/.exec(t)||[])[1],sw=fs.readFileSync(path.join(RAIZ,'sw.js'),'utf8');
// compara com o ponto em que o trabalho saiu da main; na própria main, com o commit anterior
let base=git('merge-base','HEAD','origin/main');if(base===git('rev-parse','HEAD')&&!git('status','--porcelain','--','.'))base=git('rev-parse','HEAD^');
const mudou=git('diff','--name-only','--relative',base,'--',...JOGO).split('\n').filter(Boolean),antes=num(git('show',base+':./sw.js')),agora=num(sw);
confere(agora>0,'sw.js tem a versão do cache (maguinho-v'+agora+')');
confere(+(/const VERSAO=(\d+)/.exec(fs.readFileSync(path.join(RAIZ,'js/erros.js'),'utf8'))||[])[1]===agora,'a VERSAO em js/erros.js é a mesma do cache');
confere(!mudou.length||agora>antes,mudou.length?`${mudou.length} arquivos do jogo mudaram: o cache foi de v${antes} para v${agora}`:'nenhum arquivo do jogo mudou');
const falta=JOGO.flatMap(f=>fs.statSync(path.join(RAIZ,f)).isDirectory()?fs.readdirSync(path.join(RAIZ,f)).map(n=>f+'/'+n):[f]).filter(f=>!sw.includes(`'./${f}'`));
confere(!falta.length,'todos os arquivos do jogo estão no cache offline'+(falta.length?': faltam '+falta.join(', '):''));
process.exit(resultado()?1:0);
