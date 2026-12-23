// Crônicas do Herói das Alagoas: versão do jogo, endereço da API e aviso automático de falhas.
// Carrega antes de todos, para pegar também erro na abertura dos outros arquivos.
const VERSAO=66; // sobe junto com o CACHE do sw.js (testes/versao.cjs confere)
const CAPP=!!window.Capacitor||(location.protocol==='https:'&&location.hostname==='localhost'),API=CAPP?'https://maguinho.vercel.app/api/':'/api/';
// Cada falha diferente é enviada uma vez por abertura do jogo, no máximo 5. Sem internet, fica guardada e vai depois.
// Vai só o erro, a versão e o modelo do aparelho: nada da conta nem do save.
const ERRK='maguinho-erros',errVistos=new Set();let errEnviando=0;
const semConta=t=>String(t||'').replace(/maguinho-c-\w+/gi,'maguinho-c-*').split(location.origin+'/').join('');
function errFila(){try{const l=JSON.parse(localStorage.getItem(ERRK));return Array.isArray(l)?l:[]}catch(e){return[]}}
function errGuarda(l){try{l.length?localStorage.setItem(ERRK,JSON.stringify(l.slice(-5))):localStorage.removeItem(ERRK)}catch(e){}}
function relata(e){try{const er=e instanceof Error||(e&&e.stack)?e:{name:'Error',message:String(e)},pilha=semConta(er.stack).slice(0,2000);
 const m=/((?:js\/)?[a-z]+\.js)(?:\?[^:]*)?:(\d+):(\d+)/.exec(pilha),onde=m?m[1]+':'+m[2]+':'+m[3]:'?',msg=semConta(er.message).slice(0,300),k=onde+msg;
 if(errVistos.has(k)||errVistos.size>=5)return;errVistos.add(k);
 const l=errFila();l.push({versao:VERSAO,onde,tipo:String(er.name||'Error'),msg,pilha,aparelho:navigator.userAgent.slice(0,200)});errGuarda(l);errEnvia()}catch(x){}}
async function errEnvia(){if(errEnviando||!navigator.onLine)return;errEnviando=1;
 try{for(let l=errFila();l.length;l=errFila()){const r=await fetch(API+'erros',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(l[0]),keepalive:true});
  if(r.status===429||r.status>=500)break;const n=errFila();n.shift();errGuarda(n)}}catch(e){}finally{errEnviando=0}}
addEventListener('error',e=>{if(e.error&&(!e.filename||e.filename.startsWith(location.origin)))relata(e.error)});
addEventListener('unhandledrejection',e=>relata(e.reason));
addEventListener('online',errEnvia);addEventListener('load',errEnvia);
