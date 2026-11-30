# F5 — do Adormecido ao Desperto (v0.5.0)

**30/11/2026 · main · continuação autorizada pelo proprietário após o limite do Claude.**

Base recebida: commits locais `f4fc5f5` (engine/conteúdo) e `0ebd4df` (interface e E2E provisórios), ainda sem push; produção v0.4.5. Escopo e decisões em [31-plano-f5.md](31-plano-f5.md). F6 não iniciada.

## Entrega

- Continuação dos saves anteriores: o antigo fim do MVP reabre a clínica como Adormecido, preservando identidade, Aspecto e itens. Morte não é convertida em vitória.
- Oren, preparação com duas de quatro pastas e confirmação do solstício. Inventário mundano fica guardado na clínica; Memórias, Aspecto e conhecimento atravessam (adaptação de design).
- Cinco áreas conectadas da Bacia dos Sinos: Baixio, Torres, Aqueduto, Ponte e Farol. Neblina, água, abrigo, marcos acústicos, matilha de Sineiros e Rastejante. Ilse pode acompanhar o jogador e morrer; não tem proteção de roteiro.
- Rio pela ponte com prancha ou pelo aqueduto. Portão por contrassenha, protocolo estudado ou testemunho de Ilse. Nenhum bloqueio exige um Aspecto específico.
- Gateway promove o Rank da alma a Desperto uma única vez. Essência, segunda habilidade, retorno à clínica e conclusão persistida do primeiro capítulo. Sequências diferentes da reconstrução histórica do Pesadelo, puláveis e com alternativa estática.
- Visual procedural do Sineiro, tiles/objetos do Reino, onda dos marcos, antecipação em arco e Gateway. Sem assets externos novos.

## Correções na retomada

- A essência desbloqueada estava escondida no HUD mobile pela regra que ocultava a barra de Adormecido. Agora aparece após o Despertar; o HUD é testado com as duas habilidades e interação/consumíveis simultâneos.
- O teste do marco presumiu que sua mensagem permaneceria como último aviso mesmo após o chamado da matilha. Passou a verificar o evento e o aviso correspondente, sem remover a ameaça do cenário.
- O teste de Crônica importava um estado já na Bacia e presumiu ter produzido uma chegada nova. Agora cria checkpoint por uma transição real de área antes da derrota.
- O teste de Roubar a Voz não apontava para ninguém. Agora arrasta o botão da segunda habilidade pelo toque na direção do alvo e exige dois usos e o aviso do Defeito.
- Helpers acompanham a posição atual dos NPCs móveis e permitem percorrer a rota mobile pelo analógico de toque, em vez de chamar um percurso por teclado de teste exclusivamente touch.
- O menu ignorava a morte mais recente ao procurar um save vivo e podia oferecer o manual/checkpoint anterior. Agora escolhe o registro mais recente antes de decidir se pode continuar; o E2E guarda um manual vivo, morre e confere menu/reload sem ressurreição.
- A conclusão do capítulo não mudava a fase e podia esperar 30 s pelo autosave. O evento chapterComplete agora salva imediatamente. A validação lê o registro gravado e recarrega ainda na apresentação para comprovar a persistência sem depender de Salvar e sair.
- Rastro Antigo exige amostras com idade mínima de 25 segundos de simulação. O E2E passou a esperar 30 segundos em ticks, em vez de uma espera curta de relógio que falhava sob carga. Na clínica, deixe os NPCs caminhar antes de usar essa habilidade.

## Como jogar

1. Continue a trajetória da v0.4.5. Na clínica como Adormecido, fale com Oren na sala norte.
2. Estude até duas pastas no arquivo, pratique e deite no leito para o solstício. A confirmação explica o que fica guardado.
3. Na Bacia, procure recursos e abrigo; os marcos orientam, mas atraem criaturas. Ponte e aqueduto oferecem caminhos distintos para o Farol.
4. Convença Brann e atravesse o Gateway. Na clínica, pratique a segunda habilidade com R / Y / botão Desperto, observe a essência e fale com Oren para concluir.
5. O jogo permanece na clínica com conclusão salva. Segundo Pesadelo e F6 ficam para outra entrega.

## Validação

- `npm run check`: conteúdo válido (12 mapas, 43 objetos, 8 NPCs, 3 Aspectos, 4 espécies), lint, TypeScript, **99/99 testes de lógica**, build v0.5.0. Os 16 testes da engine F5 incluem as alternativas de percurso/portão, utilidade dos Aspectos, escolta de Ilse, promoção idempotente, essência, Defeito, determinismo, morte e compatibilidade.
- Suíte completa `npm run e2e` com reporters list/json: **50 aprovados, 46 pulados por escopo, 0 falhas, 0 flaky**, em 13,4 min. São 32 cenários × 3 projetos; os pulos delimitam testes de teclado, toque, cenários longos por dispositivo e capturas opcionais, não encobrem falhas. Resultado por cenário em [e2e-resumo.json](evidencias/f5/e2e-resumo.json).
- Desktop: jornada contínua a partir do fim do MVP antigo, preparação e travessia, ponte/protocolo, Gateway, treino de Ouvir a Linha, conclusão gravada imediatamente, reload ainda na apresentação e retomada. Export/import efetivo tanto no Reino dos Sonhos quanto depois do Despertar; Rastro Antigo usado pela interface. Morte Padrão continua encerrada mesmo com manual vivo mais antigo e reload; Crônica restaura checkpoint criado por transição real.
- Mobile: percurso do início da Bacia pelo aqueduto até o Gateway com analógico e interação por toque; contrassenha e habilidade de silêncio. Retrato usa Roubar a Voz duas vezes, com mira arrastada e aviso do Defeito. Preparação/conclusão contínuas foram automatizadas no desktop; não houve campanha inteira desde criação exclusivamente por toque em aparelho físico.
- HUD do Adormecido e Desperto: 360×640, 390×844, 394×876, 412×915, 640×360, 800×380, 844×390 e 915×412, escalas e canhoto, duas habilidades/essência/interação/consumíveis. Alvos ≥48 CSS px e testes de sobreposição; regressões de rotação, iluminação, multitouch, pausa, offline, Campo de testes e apresentações também passaram.
- A primeira rodada identificou esperas/seletores e precondições incorretos nos E2E recebidos; após os ajustes, a suíte integral acima terminou verde. Rastro Antigo falhou uma vez pela espera em relógio sob carga; a reexecução integral usa idade em ticks e passou.

## Capturas

Seleção em [evidencias/f5](evidencias/f5/): [preparação](evidencias/f5/desktop-1280-clinica-preparacao.png), [travessia](evidencias/f5/desktop-1280-travessia.png), [ponte](evidencias/f5/desktop-1280-ponte-prancha.png), [Gateway](evidencias/f5/desktop-1280-farol-gateway.png), [Despertar](evidencias/f5/desktop-1280-despertar.png), [conclusão](evidencias/f5/desktop-1280-conclusao.png), [aqueduto por toque](evidencias/f5/mobile-paisagem-844-aqueduto-silencio.png), [segunda habilidade em retrato](evidencias/f5/mobile-retrato-390-desperto-retrato.png) e [HUD 640×360](evidencias/f5/f5-mobile-retrato-390-640x360.png). Inspeção visual confirmou prancha sobre o vão, Gateway visível e telas de transição/conclusão legíveis. Emulação não certifica ergonomia física.

## Limites

- Testes de navegador em Chromium no Windows, desktop e mobile emulado. Não certifica Android/iOS físicos, Safari real ou gamepad físico.
- O navegador interativo do Work estava indisponível nesta conversa (inventário sem navegadores). Validação por Playwright e inspeção visual das capturas; não foi feito novo playtest manual no Work.
- O percurso e criaturas são originais; números de essência, recarga, mochila guardada, dificuldade e rotas são adaptações. Não representam fórmulas canônicas.
- Campo de testes continua isolado da campanha e limitado ao treino do Adormecido; a segunda habilidade é treinada na clínica após o Gateway.
- A promessa narrativa de voltar ao Reino a cada sono não abre um ciclo repetível nesta versão: o capítulo termina na clínica. F6 não está implementada.

## Publicação

- Código e validação publicados diretamente na **main**, sem branch adicional: commits recebidos `f4fc5f5` e `0ebd4df`, concluídos pelo commit [`7804095`](https://github.com/FelpHendeson/FelpZone/commit/7804095abe04ac596c4605c9083b1a402e332054).
- Deploy automático de produção **READY**: `dpl_HVKYRwLXzpeYk2Y3NUJPJ9ogXsUJ`, a partir de `7804095abe04ac596c4605c9083b1a402e332054`. Em 30/11/2026, [version.json](https://echoes-of-fate-game.vercel.app/version.json) retornou HTTP 200 e `build: 0.5.0+7804095.2026-11-30`.
- Smoke na [produção pública](https://echoes-of-fate-game.vercel.app), usando `EOF_BASE_URL`: **1 aprovado, 0 falhas**, 37,2 s. Pela interface, importou um save sintético do Desperto, esperou rastros envelhecerem, executou Rastro Antigo, verificou consumo de essência e exportou/reimportou o save sem repetir a promoção de Rank. Contexto Playwright novo e isolado; nenhum save do usuário foi acessado.
- [Captura da produção](evidencias/f5/producao/desktop-1280-desperto-rastro-antigo.png) e [resultado do smoke](evidencias/f5/producao/smoke-resumo.json). A captura foi inspecionada: mensagem da habilidade, essência em 52/60 e dois indicadores de habilidade visíveis.
- Este registro de publicação segue em commit de documentação posterior, também na main. O hash em produção pode mudar com esse commit sem mudar o código jogável validado. F5 concluída e publicada; próxima ação é o playtest do proprietário. F6 exige novo pedido.
