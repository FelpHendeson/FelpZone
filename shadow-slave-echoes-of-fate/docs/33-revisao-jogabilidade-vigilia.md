# F5.1 — fluidez de controle e revisão da Vigília (v0.5.1)

**30/11/2026 · main · pedido do proprietário após jogar a F5.** Revisão do capítulo existente; F6 não iniciada.

## Problemas e alterações

| Relato | Causa observada | Alteração |
|---|---|---|
| Personagem plantado enquanto bate, sobretudo junto a paredes | Locomoção só nos estados idle/move/sprint/block; o ataque básico repetido podia ocupar todas as janelas | Movimento a 70% no leve e 35% no pesado, com colisão e deslizamento preservados; esquiva interrompe preparação do leve ou recuperação, sem cancelar contato/pesado preparado |
| Modais/teclado inconsistentes | Bindings de jogo interceptavam Espaço/Tab; navegação de gamepad consultava controles fora do diálogo; pausa/ficha podiam aparecer sobre conversa ainda renderizada | Gameplay bloqueado pelo modal, teclado nativo e foco contido, Esc fecha sem empilhar pausa, navegação no diálogo superior, fechar no cabeçalho, texto/respostas com rolagem própria; duas colunas em paisagem curta |
| Cursor de mira pouco claro | Indicador curto só junto ao corpo e ponteiro inicial podia ser interpretado como mira no canto | Retícula no ponto real do mouse com contraste e escala de tela; setor de alcance junto ao corpo; mouse só mira após entrar no canvas; destaque de alvo só se visto |
| Pesadelo curto e um confronto simples | 70 PV no caçador e avaliação imediata ao matar/afastar | Novas provas: 100 PV, mesma proteção/dano, duas Crias de Sal em área opcional, investigação/reparo da água e último trecho jogável antes da avaliação |
| Falas artificiais | Exposição genérica, pistas entre parênteses e muitas frases de efeito | Reescrita dos NPCs da Vigília e de Dalva/Oren/Ilse/Brann: motivo pessoal, ação concreta, voz própria e orientação prática distribuída entre diálogo, objetos e HUD |

A mira não aumenta alcance nem revela posições ocultas. A esquiva mantém custo único e colisão; stagger ainda interrompe o personagem. Tempos de arma e fôlego não foram reduzidos para permitir repetição sem escolha.

## Trama e locais

**Casa das Bombas**, ao sul do corredor: a bomba funciona, mas o dreno de limpeza ficou aberto na troca de turno. Há ferramentas na bancada, um livro de serviço, duas crias e bandagens. Fechar a roda leva 3 segundos ruidosos; dano pode interromper a tarefa. O reparo retém a água, oferece um cantil, restitui duas cotas ao barril e evita a crise do minuto 12. Iara reconhece isso. O livro é evidência alternativa para a evacuação. A oficina pode ser investigada ou enfrentada; não exige matar crias e não bloqueia a rota de negociação.

**Estrada sob a Muralha**: as três resoluções levam a um último trecho jogável. A travessia até lá é elidida. Só NPCs vivos aparecem; os mortos continuam mortos. Há falas específicas para reparo da bomba, rendição do capitão e promessa ao aprendiz, além de água/ataduras para tratar a saída. O cerco para de contar, mas ferimentos e necessidades continuam. A avaliação começa ao interagir com o marco a leste e confirmar a partida, uma única vez. Não há duração mínima artificial.

A preparação e o retorno na clínica também foram reescritos. Oren deixou de recitar teclas nas falas; instruções permanecem no HUD/tutorial. Ilse pede que respeitem seu ritmo; Brann tem um motivo concreto para desconfiar de vozes na neblina.

## Cânone e adaptação

Reconsultados na publicação oficial: [capítulo 15](https://www.webnovel.com/book/22196546206090805/59929756203806543), [capítulo 23](https://www.webnovel.com/book/22196546206090805/60110342667163249) e [compêndio](https://www.webnovel.com/book/shadow-slave_22196546206090805/the-nightmare-spell_62497733776301988). A prova contém humanos, criaturas e um conflito central; a suspeita de reconstrução histórica e a avaliação intermediária fundamentam a estrutura. O capítulo 15 relata vários oponentes na prova de Sunny. Não há justificativa para limitar este jogo a um único inimigo dentro do Pesadelo.

Vigília, oficina, estrada, crias, falas, estatísticas e consequências são originais/adaptações deste jogo [O/A]. Não se copiou o enredo ou diálogo da novel. Os rótulos/fórmula de avaliação permanecem a adaptação documentada na F4.5.

## Saves e isolamento

- A flag opcional `vigiliaExpanded` é definida ao começar uma prova nesta versão. Saves já dentro do Pesadelo conservam sua criatura e o encerramento anterior; não recebem inimigos, aumento retroativo de PV ou etapa obrigatória nova.
- Saves antigos ainda nos sintomas recebem os objetos da oficina/estrada ao iniciar a prova nova; a ferramenta não coletada vai para a bancada. A regressão específica passou junto com os outros sete casos de mobilidade/Vigília.
- Trajetórias já no Adormecido/Reino dos Sonhos/Desperto continuam. Nada reinicia o capítulo nem revive mortos. F5/Gateway/essência permanecem.
- Testes usam contextos Playwright isolados e saves sintéticos. Nenhum save pessoal foi lido, substituído ou migrado por estes testes.
- Para jogar a Vigília nova, exporte seu save atual antes de iniciar outra trajetória: o jogo mantém um perfil de campanha. O Campo de testes continua temporário e não testa a história inteira.

## Validação

- `npm run check`: conteúdo (14 mapas, 49 objetos, 8 NPCs, 3 Aspectos, 5 espécies), lint, TypeScript, **109/109 testes de lógica** e build v0.5.1 aprovados.
- Rodada direcionada de navegador: **9 aprovados, 9 pulados por dispositivo, zero falhas**, em 3,9 min. Incluiu evacuação, negociação, oficina, movimento/retícula, teclado de diálogo e multitouch.
- Suíte completa: **55 aprovados, 50 pulados por escopo, 0 falhas, 0 flaky**, em 13,3 min (35 cenários × 3 projetos). [Resultado por cenário](evidencias/f5-1/e2e-resumo.json).
- Depois dessa rodada, a revisão de foco/animação e a conferência no Work motivaram uma rodada adicional de controles. Ela revelou 2 falhas: cursor que não assumia o mouse e conversa que voltava a abrir. A correção registra o estado atual dos botões ao limpar o input; botão mantido não vira novo pressionamento após fechar modal. Só atividade nova do gamepad assume a indicação de dispositivo; um analógico estático não rouba a mira. Fixtures de teclado isolam a API física de gamepad e o caso específico usa um gamepad simulado. A rodada de diagnóstico posterior passou (14 aprovados, 4 pulados). Os cenários de menu/criação/offline também foram isolados de entrada física externa: apenas o caso explícito de Gamepad API utiliza seu simulador.
- **Rodada final de controles: 26 aprovados, 13 pulados por escopo, 0 falhas, 0 flaky**, em 2,7 min. Inclui as três resoluções, analógico de ataque, dois dedos, cancelamento, rotação, escalas/canhoto, Espaço/Tab/Esc, A mantido na abertura e no fechamento de diálogo, movimento durante golpe, mouse, oficina, pausa/background, offline e portabilidade. [Resultado final](evidencias/f5-1/controles-resumo.json).
- O bot de combate antigo tinha um falso positivo: devolvia sucesso quando a fase terminava, mesmo se o jogador morresse com a criatura viva. Agora exige a morte da criatura. A rota dedicada recolhe suprimentos e usa itens por comando real; a simulação geral continua podendo falhar.
- Sonda de balanceamento (24 sementes, bot específico): evacuação 6/6, negociação 6/6, confronto 2/6, passivo 0/6. Não representa taxa de vitória humana. A regressão histórica do duelo usa fixture de 70 PV e sem as crias para conservar o contrato F4.5; rotas atuais usam 100 PV e conteúdo ampliado.

## Capturas e limites

Capturas de diálogo em desktop/retrato/paisagem, retícula e oficina em [evidencias/f5-1](evidencias/f5-1/). Inspeção visual inicial confirmou fechar acessível, texto/respostas legíveis e retícula/alcance distintos.

Validação em Chromium no Windows e mobile emulado; não houve teste em Android/iOS físicos, Safari real ou gamepad físico. A sensação de naturalidade das falas e o ritmo/dificuldade ainda precisam da revisão do proprietário. O navegador Work ficou disponível na retomada: houve conferência manual assistida da criação, clínica, ataque/deslocamento, pausa e ficha em http://127.0.0.1:4174, origem separada da produção. A ficha passou a receber foco no botão Fechar. Não houve campanha inteira manual nem validação de combate prolongado no Work; as rotas completas foram automatizadas.

## Publicação

- Publicação diretamente na **main**: [a05aa6b](https://github.com/FelpHendeson/FelpZone/commit/a05aa6b86c8a9f29568f2242c827af28b96f6e2b) (revisão completa) e [95358f3](https://github.com/FelpHendeson/FelpZone/commit/95358f31f3043ee609913dfbf865765be3591101) (save ainda nos sintomas). O primeiro deploy foi cancelado ainda na fila para incluir esse ajuste antes da publicação.
- Deploy final de código **READY**, produção/main: `dpl_AfEs7YM7s3XEqmJzv6LneHUzjHpC`. [version.json](https://echoes-of-fate-game.vercel.app/version.json) respondeu HTTP 200 e `0.5.1+95358f3.2026-12-01` (data UTC do build; publicação em 30/11 no fuso do proprietário).
- **Smoke público: 4 aprovados, 0 falhas, 0 flaky**, 1,9 min: criação e evacuação pela oficina/cisterna até a estrada, avaliação e ficha; teclado/foco/fechamento e A mantido no diálogo; movimento atacando/retícula; livro/ferramenta da oficina. Tudo por UI, em contextos isolados, sem acesso ao save pessoal. [Resultado](evidencias/f5-1/producao/smoke-resumo.json).
- Capturas inspecionadas da produção: [estrada com sobreviventes](evidencias/f5-1/producao/depois-desktop-1280-estrada.png), [avaliação](evidencias/f5-1/producao/depois-desktop-1280-avaliacao.png), [ficha](evidencias/f5-1/producao/depois-desktop-1280-ficha-adormecido.png), [mira](evidencias/f5-1/producao/desktop-mira-alcance.png) e [oficina](evidencias/f5-1/producao/desktop-oficina-livro.png). Os locais usam o kit procedural atual; a estrada ainda não tem uma direção de arte exclusiva de exterior.
- Este registro segue em commit posterior de documentação/evidências; o hash de produção pode mudar com ele sem mudar o código jogável validado. **F5.1 concluída e publicada.** Próxima ação: revisão do proprietário das falas, ritmo e controles no aparelho físico. F6 não iniciada.
