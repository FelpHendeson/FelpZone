// Crônicas do Herói das Alagoas: um mago pequeno chega a Massayo (pasta e saves seguem com o nome maguinho).
// O jogo está dividido em js/erros.js, js/mundo.js, js/combate.js, js/monstros.js, js/laco.js e js/interface.js,
// carregados antes deste arquivo; aqui só começa a partida.
// ================= início =================
setMute(muted);recompute();newRun();renderTitle();requestAnimationFrame(loop);
// dados: o pacote em uso abriu bem; procura um mais novo no banco, que vale ao voltar ao título ou na próxima abertura
setTimeout(()=>{dadosAbriu();buscaDados(API+'dados').then(v=>{if(v)updReady=true})},500);
