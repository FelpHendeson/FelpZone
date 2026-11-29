# Relatório F4.1 — consolidação da experiência jogável

**Shadow Slave: Echoes of Fate — v0.4.1 | 29/11/2026 | branch `codex/shadow-slave-playtest-f4-1` | para revisão criativa**

Esta fase responde ao [playtest do Work](25-playtest-work-f4-1.md). A F5 **não** foi iniciada e nada foi mesclado no `main` nem publicado em produção. Todo texto, arte e cena novos são originais, sem conteúdo da novel.

> Registro histórico da entrega do Claude. Posteriormente, o proprietário rejeitou o esquema de controles mobile e autorizou revisão e integração direta na main. A revisão v0.4.2, seus testes e a substituição do layout de três dedos estão em [27-revisao-hud-mobile.md](27-revisao-hud-mobile.md).

## Commits
| Commit | Conteúdo |
|---|---|
| `e4f10b6` | Recuperação de Crônica, minuto terminal, `trajectoryId`, snapshot de save, pathfinding até alvo sólido, diagnóstico opcional |
| `f2963f0` | Treino e dicas, leitura de combate, saídas e legenda, objetivos derivados das pistas, controles de toque, atmosfera, Feitiço narrativo, critério de risco, versão/build |
| (este commit) | Validações E2E (multitouch, duas resoluções, rotação), simulação, capturas e este relatório |

Versão exibida em **Sobre** e na **Pausa**: `0.4.1+<commit>.<data>`. O build também publica `version.json`.

## 1. Recuperação de partida (prioridade máxima)

### QA-F41-01 — Crônica sem checkpoint
**Reprodução:** reproduzido pela UI antes da correção, em `chronicle.spec.ts`. O teste joga até a morte: entra na cisterna e fica no alcance da criatura. Depois de clicar em "Voltar ao último checkpoint", a tela de morte continuava aberta.

**Causas confirmadas no código e corrigidas:**
1. O runtime procurava o evento `checkpoint` na lista de eventos da PlayerView. Essa lista só contém eventos perceptíveis e nunca incluía `checkpoint`, então nada era gravado. Agora o runtime lê o `eventLog` autoritativo do motor por cursor numérico.
2. `writeSave` calculava o hash do estado no momento da chamada. O IndexedDB só clonava o estado depois de abrir o banco, quando o jogo já tinha avançado alguns ticks. Na leitura, o hash não batia, o save era rejeitado e o backup também. Isso afetava qualquer save feito durante o jogo, não só a Crônica. Agora o snapshot é síncrono e acontece antes de qualquer `await`.

**Proteções adicionadas:**
- Cada trajetória tem `trajectoryId` gerado na criação. A restauração recusa checkpoint de outro personagem.
- Saves v0.4 sem esse campo recebem um ID estável no `load`, derivado da seed e do nome, sem alterar os demais dados.
- "Continuar" ignora saves de trajetórias encerradas.
- Os saves existentes continuam legíveis: o formato e o `schemaVersion` não mudaram.

**Regressão pelo caminho real:**
1. Criação em Crônica pela UI.
2. Leito.
3. Alojamento → corredor → cisterna.
4. Morte jogada.
5. Botão de checkpoint.
6. Verificações: a trajetória volta viva, com o mesmo personagem, na entrada da cisterna.
7. Recarregar a página e "Continuar" trazem a mesma trajetória.

Não há checkpoint injetado.

### QA-F41-02 — minuto perdido na morte
O minuto terminal é gravado na morte e exibido no encerramento ("Minuto de cenário: N"). O relógio não volta a correr depois do fim; isso é coberto por teste unitário e pelo E2E.

## 2. Tutorial, orientação e combate
- **Treino prático na clínica**, que é um lugar seguro: um saco de treino que não morre e não conta como ameaça. São seis passos, cada um concluído por ação real: mover, mirar, golpear, esquivar, interagir e ferimentos/fuga. O texto se adapta a teclado, gamepad ou toque. Pode ser recolhido ou pulado, e refeito em Configurações.
- **Dicas únicas no Pesadelo**, sobre:
  - primeira ameaça (som, visão, linha vermelha);
  - primeiro dano;
  - sangramento e onde há bandagens;
  - falta de fôlego;
  - golpe no vazio;
  - braseiros.
- **Orientação:**
  - saídas marcadas no mundo com o nome do destino, e a cisterna aparece como "bloqueada" após a ruptura;
  - saídas no minimapa com forma própria (losango);
  - legenda do minimapa;
  - objetivos derivados **só** das pistas conhecidas; há teste garantindo que nada revela Sela, aprendiz ou chave antes da hora;
  - gaveta de objetivos acessível em retrato e paisagem.
- **Leitura de combate:**
  - retícula de mira sempre visível;
  - arco de alcance usando os mesmos raio e ângulo da engine: contorno crescente na preparação, setor preenchido na janela ativa;
  - feedback distinto por resultado:
    - acerto: número claro e faísca;
    - erro: "errou" na ponta do alcance;
    - bloqueio: "bloqueado" e faísca dourada;
    - dano recebido: número vermelho e borda vermelha, estática com redução de movimento;
  - sinais essenciais visíveis também em "low".
- **Dificuldade não alterada:** dano, tempos e IA da criatura continuam os mesmos.

## 3. Cross-platform
- **Toque:**
  - "Atacar" é um círculo de 80 px, ou 68 px em paisagem baixa;
  - grade de ações de 52–56 px;
  - mira fora dos botões;
  - layouts próprios para retrato estreito e paisagem;
  - modo canhoto espelha tudo.
- **Verificações automáticas** nos testes de toque e rotação, com habilidade desbloqueada e itens rápidos visíveis:
  - todo alvo visível ≥ 48 CSS px nos dois eixos;
  - nenhum par de controles de toque sobreposto.
- **Multitouch real de navegador:** eventos de toque via CDP com três dedos ao mesmo tempo (mover, mirar e atacar). Confirmado que o movimento, a mira independente e o ataque acontecem juntos, e que soltar não deixa input preso. Rodou em 390×844 e 844×390. É emulação, não aparelho físico.
- **Troca de orientação** 844×390 → 390×844 com o Adormecido em jogo: a trajetória, a fase e o tick são preservados, e os alvos continuam válidos.
- **Robustez:** o Phaser só inicia com o contêiner visível. Antes, uma aba oculta dava tela preta (erro WebGL de framebuffer incompleto, observado no painel do navegador).

## 4. Atmosfera e identidade
- **Clínica:** a introdução dos sintomas passou a ser uma cena curta que pausa o mundo. Depois vêm sussurros em momentos crescentes e uma febre nas bordas da tela.
- **Transições:** véu escuro na passagem para o Pesadelo e no retorno.
- **Áreas:** ao entrar em cada uma, uma faixa com nome e uma frase de ambientação.
- **Iluminação localizada** (perfil high): a escuridão abre em volta do personagem e dos braseiros acesos. Ela se intensifica e fica avermelhada nos minutos 18 e 24, como sinal da crise. O perfil low mantém só a vinheta, e os sinais de jogo continuam iguais.
- **Feitiço:**
  - a avaliação abre com "O Feitiço registra:", frases originais presas a fatos da partida (resolução, pistas, abrigo a Sela, promessa a Tovin, sino, braseiros, exposição, mortes);
  - os números ficam em "Detalhes";
  - "Rank do personagem" e "Rank do Aspecto (potencial, não o seu Rank)" aparecem rotulados separadamente.
- **Causalidade preservada:** confiança → informação → ferramenta → resolução. As três rotas continuam verificadas pela engine (`routes.test.ts`) e duas delas pela UI.

## 5. Avaliação e acabamento

### Critério de risco (DESIGN-F41-06)
O 0% da evacuação vinha de a fórmula antiga contar apenas três coisas:
- dano recebido;
- golpes dados;
- a criatura à solta.

Entrar na cisterna sob ameaça percebida e escapar sem ser tocado valia zero. Isso foi confirmado lendo a fórmula e com teste.

**Novo critério: exposição, não dano.**
- 60%: tempo com ameaça percebida (satura em 90 s);
- 30%: ações concluídas sob ameaça (satura em 4);
- 10%: golpes desferidos (satura em 6).

**Dano recebido não entra.** Um teste confirma que somar 90 de dano não altera o risco. Com 100 seeds e bots ([dados](evidencias/f4-1/simulacao-100-f41.json)), o risco médio separa as estratégias:

| Estratégia | Conclusão | Risco médio | Nota média |
|---|---|---|---|
| Confronto | 44% | 0,245 | 58,7 |
| Evacuação | 100% | 0,016 | 70,3 |
| Negociação | 100% | 0,004 | 70,8 |
| Passiva | 0% | — | — |

Os bots de evacuação e negociação usam o sino como distração na maioria das seeds, por isso quase não ficam expostos. Uma evacuação sem distração, que entra na cisterna com a criatura presente, gera risco > 0 (teste em `f41.test.ts`). A conclusão geral ficou em 61%, dentro da meta de 30–70% da doc 17; não houve rebalanceamento.

### Diagnóstico e depuração
- **Contador de FPS:** escondido por padrão; aparece em Configurações → Diagnóstico.
- **`window.__eof`:** só existe com `?debug=1` ou Diagnóstico ligado. Antes ficava sempre exposto, como apontado no relatório 24. O handle dá leitura de estado e pathfinding para QA/E2E. Num jogo single-player, sem servidor, ele permite no máximo alterar a própria partida.

### Rank
Rank do personagem e Rank do Aspecto continuam separados na avaliação, na ficha e no HUD.

## Testes executados (resultados reais, 29/11/2026, Windows 11, Node 24.14, Chromium 1234 local)
- `npm run check`: conteúdo válido (6 mapas, 24 objetos, 5 NPCs), ESLint 0, `tsc` strict 0, **Vitest 41/41**, build OK.
- `npm run e2e`: **18 passaram, 15 pulados de propósito, 0 falhas**. [Log completo](evidencias/f4-1/e2e-resultado.txt). Os pulados e seus motivos:
  - `capture.spec` (×3): só gera capturas quando `CAPTURE_TAG` está definido;
  - Crônica e evacuação (×2 cada): rota longa executada uma vez, no desktop;
  - negociação (×2): executada uma vez, em paisagem;
  - multitouch (×1): o desktop não tem toque;
  - gamepad (×2): cenário de desktop;
  - offline (×1): um cenário mobile basta;
  - export/import (×2): o par PC→celular roda uma vez.
- **Revalidado após a mudança de persistência:**
  - pausa e segundo plano sem recuperar o tempo perdido;
  - offline após o cache, com save no IndexedDB, reload e "Continuar";
  - export no "PC" e import no "celular", com arquivo adulterado rejeitado em `$.hash`;
  - gamepad simulado (analógico, zona morta, Start, navegação por A, desconexão);
  - persistência da Crônica com reload.
- **Pela UI, sem injetar estado para vencer:**
  - evacuação (teclado, 1280×720);
  - negociação (paisagem 844×390 com controles de toque ligados; movimento e interação por teclado; troca para retrato no fim);
  - derrota jogada e recuperação de Crônica.

  O bot de UI usa apenas teclas, movimento do mouse e cliques. Ele lê o estado só para decidir a direção, como alguém olhando a tela.
- **Capturas antes/depois** com o mesmo roteiro, nas três viewports (`antes-*` é o build v0.4 de `53af072`):
  - menu, clínica, transição, alojamento, ficha e pausa;
  - mais cisterna, avaliação, ficha Adormecido, habilidade, multitouch, rotação, morte com minuto e Crônica recuperada.

  Pasta: [evidencias/f4-1](evidencias/f4-1/). As capturas do `game.spec` agora vão para `evidencias/f4-1/e2e/`; as capturas originais do v0.4 em `evidencias/screenshots/` foram preservadas.
- **Distinção das fontes de evidência:**
  - testes de engine: Vitest;
  - automação de navegador: Playwright em Chromium emulando desktop e mobile;
  - observação do agente: capturas e o erro WebGL no painel oculto.

  **Nenhum playtest humano nem dispositivo físico** foi feito nesta fase.

## Não validado
- Android, iPhone/iPad, Safari, Firefox, macOS e Linux reais.
- Controle físico (só a Gamepad API simulada).
- Toque em tela física (multitouch só via CDP).
- Instalação PWA no celular.
- Áudio.
- Desempenho sustentado em hardware mobile.
- Perda de contexto WebGL forçada.
- Efeito funcional da Marca do Limiar além do evento.
- Rota de confronto pela UI. A engine a valida, mas a UI só a cobre na derrota.

## Riscos restantes
- **Bot de UI:** depende do handle de diagnóstico. Se o pathfinding mudar, os testes longos precisam de manutenção.
- **Iluminação high:** usa um RenderTexture por frame. No desktop emulado ficou em ~60 fps, mas falta medir em aparelho fraco; o low existe como saída.
- **Saves v0.4 na mesma origem:** recebem ID derivado. Dois personagens antigos com a mesma seed e o mesmo nome receberiam o mesmo ID (improvável; documentado).
- **Exposição do jogo:** o `main` ainda publica automaticamente na Vercel. Esta branch não foi mesclada.

[Índice](../README.md) · [Playtest F4.1](25-playtest-work-f4-1.md) · [Relatório MVP](24-relatorio-mvp.md)
