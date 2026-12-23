// Roda todos os testes do Maguinho em sequência. Uso: node testes/todos.cjs
const {spawnSync}=require('child_process'),path=require('path');
const T=['versao','dados','banco','mudancas','editor','abertura','saves','historia','falhas','nuvem','esquiva','combate','magias','ramos','circulos','torre','ordens','lugares','classes','furtivo','caso','interface','anima','organizacao','ia','chefes','economia','desempenho'];let ruins=[];
for(const t of T){spawnSync('sleep',['2']); // deixa o navegador do teste anterior fechar (o de desempenho é sensível)
console.log(`\n=== ${t} ===`);const r=spawnSync(process.execPath,[path.join(__dirname,t+'.cjs')],{stdio:'inherit'});if(r.status!==0)ruins.push(t)}
console.log(ruins.length?`\nFalharam: ${ruins.join(', ')}`:'\nTodos os testes passaram.');process.exit(ruins.length?1:0);
