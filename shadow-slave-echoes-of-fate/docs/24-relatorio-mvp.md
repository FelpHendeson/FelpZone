# Relatório de entrega — MVP F1A–F4

**Shadow Slave: Echoes of Fate — v0.4 | 29/11/2026 | Para revisão do diretor criativo**

Projeto de fã não oficial. Personagens (Iara, Neral, Tovin, Sela, Dalva), cenário, textos, arte e sons são originais e procedurais; nenhum trecho, personagem ou arte da novel é reproduzido. F5 **não** foi iniciada: aguarda esta revisão.

## Como rodar
```
cd shadow-slave-echoes-of-fate
npm install
npm run dev          # desenvolvimento: http://localhost:5173
npm run check        # conteúdo + lint + typecheck + testes + build
npm run build && npm run preview   # build PWA: http://localhost:4173
npm run e2e          # Playwright (usa Chromium local se existir; PW_CHROMIUM=<caminho> para outro)
SIM_SEEDS=1000 npm test -- packages/engine/test/balance.test.ts   # simulação longa
```
No celular na mesma rede: `npm run preview` e abrir `http://<ip-do-PC>:4173`. Service worker/PWA exigem HTTPS fora de `localhost`, então o modo offline no celular só funciona via HTTPS (não configurado: sem deploy, conforme CLAUDE.md).

## Estrutura
| Pacote | Papel |
|---|---|
| `packages/engine` | Motor puro TS: tick fixo 60 Hz, RNG sfc32 seedado, colisão círculo×grade com sub-passos, combate, IA, cenário, avaliação, PlayerView filtrada, hash, replay, envelope de save. Sem DOM. |
| `packages/content` | Tipos e validador referencial de `data/catalog.json`, `data/maps.json`, `data/vigilia.json`. |
| `packages/visual` | Arte procedural (Canvas 2D → texturas Phaser): tiles, objetos, rig humano articulado, rig do Rastejante, ícones, retratos, manifesto de ativos. |
| `apps/web` | React (HUD, menus, diálogos, touch) + Phaser (mundo) + IndexedDB + PWA (service worker próprio gerado no build). |

Fluxo de dados: `InputAdapter` (teclado/mouse, gamepad, touch) → `InputFrame` por tick → `step()` do motor → `getPlayerView()` → Phaser interpola e desenha; React lê a mesma view a ~10 Hz. Phaser nunca aplica dano nem colisão.

## Fases e critérios de aceite
| Fase | Entregue | Evidência |
|---|---|---|
| F1A | Tick fixo, accumulator limitado a 5 passos e sem backlog, InputFrame/Command/Event, RNG, colisão, scheduler de IA a 10 Hz, save/replay, contratos Phaser/React | `determinism.test.ts`: mesmo hash com mesma seed e entradas; replay reproduz o hash final; 30 e 60 FPS dão estado idêntico no mesmo tick; `serialize/load` continua idêntico |
| F1B | Cena Phaser, rigs, câmera, movimento 8 direções e mira independente, ataques leve e pesado, esquiva com i-frames, bloqueio frontal, Rastejante com telegraph de 650 ms, obstáculos, touch, teclado, gamepad | `combat.test.ts` (16 testes); E2E nas três viewports; medição a 60 fps no Chromium desktop e no mobile emulado |
| F2 | Criação (nome, aparência modular, origem, aptidão, três experiências, modo, seed), sintomas na clínica, seis mapas conectados por portas, HUD, minimapa só do explorado, pausa e lifecycle | E2E `game.spec.ts`, screenshots em `docs/evidencias/screenshots/` |
| F3 | Vigília Partida: quatro NPCs com agenda por utilidade, criatura que caça pelo som, relógio (minutos 6, 12, 18, 24, 30), três rotas, fuga, morte | `routes.test.ts`: as três rotas resolvem jogando apenas por input; testes de morte, colapso e agenda sem jogador |
| F4 | Avaliação (35/20/15/15/15), Aspecto por afinidades, Defeito, retorno Adormecido, ficha do Feitiço, PWA offline, export/import | E2E `platform.spec.ts`: offline após o primeiro carregamento; export no "PC" e import no "celular"; arquivo adulterado rejeitado com caminho `$.hash` |

## Testes executados (resultados reais, 29/11/2026, Windows 11, Node 24.14)
- `npm run check`: conteúdo válido (6 mapas, 24 objetos, 5 NPCs); ESLint 0 problemas; `tsc` strict 0 erros; **Vitest 34/34**; build OK (Phaser num chunk separado de 1,2 MB, 319 KB gzip).
- **Playwright: 13 passaram, 5 foram pulados de propósito** (cenários exclusivos de uma plataforma). Rodou no Chromium 1234 local em 1440×900, 390×844 (toque) e 844×390 (toque). Cobertura:
  - teclado move; joystick de toque move e solta sem deixar input preso;
  - pausa congela os ticks; segundo plano pausa sem recuperar o tempo perdido;
  - sem overflow; HUD dentro da viewport;
  - gamepad simulado (analógico, zona morta, Start, navegação por A, desconexão pausa);
  - offline + IndexedDB;
  - export/import.
- **Simulação headless (BAL-04), 24 seeds × 4 estratégias de bot:**
  - conclusão geral de 62,5% (a meta da doc é 30–70%);
  - evacuação 100%, negociação 100%, confronto 50%, passivo 0% (nunca conclui, como exigido);
  - causas de morte: desidratação, sangramento e criatura.

  Com 100 seeds: conclusão de 60%; evacuação 100%, negociação 100%, confronto 40%, passivo 0%; 40 mortes (20 por desidratação, 11 por sangramento, 9 pela criatura). O confronto é a rota mais arriscada, como pretendido. A bateria de 1000 seeds não foi executada. Os dados estão em `docs/evidencias/simulacao-24.json` e `simulacao-100.json`.
- Smoke manual no navegador embutido: criação → clínica → leito → Pesadelo → telegraph e investida acertando, sem erros de console.

## Não validado (lacunas honestas)
- **Nenhum dispositivo real**: Android, iPhone/iPad, Safari, Firefox, macOS e Linux não foram testados. Só Chromium desktop e emulação mobile. Pela regra QA da doc, contam como "não validado".
- **Gamepad físico**: só a API simulada. Mapeamento "standard"; controles fora do padrão usam os eixos 0–3 como fallback, sem teste.
- **iOS**: a persistência do IndexedDB e a instalação PWA no Safari não foram verificadas. O export manual é a garantia.
- **Partida completa manual por toque**: as três rotas foram provadas pelo bot via `InputFrame`, e o caminho toque→`InputFrame` foi provado no E2E. Uma pessoa ainda não jogou o MVP inteiro no celular.
- **Perda de contexto WebGL**: o jogo pausa e reconstrói o mapa no evento. Não foi forçada em teste.
- **Áudio**: sintetizado e sem teste automatizado. O jogo funciona mudo.
- **Playtest com cinco jogadores** (doc 00): não feito.

## Decisões tomadas (para aprovar ou reverter)
1. **[A] Minuto 30 = desabamento final.** O relógio da doc terminava no minuto 24 (ruptura). Acrescentei um aviso no minuto 22 e a morte por desabamento no minuto 30, para "sobreviver sem resolver não conclui" ter fim definido.
2. **[A] Ruptura do minuto 24 bloqueia a passagem corredor↔cisterna.** Quem estiver na cisterna só sai pelo canal, se a grade estiver aberta. É uma consequência real, com aviso prévio.
3. **[A] Três rotas concretizadas:**
   - **Evacuação:** livro e/ou pegadas e Sela → convencer Iara (exige 2 evidências ou confiança) → forçar a grade com o pé-de-cabra → entrar no canal.
   - **Confronto:** matar a criatura, ou afastá-la com ≤35% de vida perto de braseiro aceso. Neral luta junto se convencido.
   - **Negociação:** marca na trava + registro de toques → Tovin entrega a chave → Neral cede o comando → sino distrai a criatura por 40 s → abrir o portão.
4. **[A] Fugir sozinho pelo canal não conta** como resolução; o jogo explica o motivo.
5. **[A] Números:**
   - vida da criatura 70, proteção 2, juntas ×1,5 pelas costas;
   - humano com coeficiente 0,55;
   - sede +0,2/s (dobra após o minuto 12);
   - os demais valores seguem a doc 17.
6. **Aspecto:** sorteio seedado ponderado por afinidade × distribuição de Rank (BAL-03), condicionado aos três Aspectos do catálogo. Como o catálogo tem Aspectos de Rank 2, 3 e 6, o Herdeiro do Vazio (Sagrado) é raríssimo. O catálogo precisa de Aspectos de Rank 1 antes de F5.
7. **Modo Crônica:** checkpoint automático a cada troca de área.
8. **Teclas:** clique direito = pesado; Ctrl = bloqueio. A tabela da doc 15 era ambígua.
9. **Service worker escrito à mão** (sem Workbox) para não ter dependência extra. Atualização só pelo menu de pausa, depois de salvar.
10. **Handle de depuração `window.__eof`** (runtime e game) exposto no build, usado pelos E2E. *Revisado na F4.1: só existe com `?debug=1` ou Diagnóstico ligado ([26](26-relatorio-f4-1.md)).*
11. **Commits:** nada foi commitado. O CLAUDE.md pede commits só quando autorizados.

## Riscos e próximos passos sugeridos
- Revisão criativa do tom dos diálogos, da direção de arte (rigs top-down puros e paleta) e das três rotas.
- Testar em Android e iPhone reais via HTTPS (por exemplo, um túnel local ou um deploy privado autorizado).
- Questão de IP (P-04 da doc 20): distribuição pública continua dependendo de autorização ou de migração para IP própria.
- F5 (solstício, Bacia, Gateway → Desperto) só após aprovação.

[Índice](../README.md) · [Fontes e decisões](20-fontes.md)

## Deploy
Projeto Vercel `echoes-of-fate-game`, ligado a `FelpHendeson/FelpZone` (raiz `shadow-slave-echoes-of-fate/`). Todo push no `main` que altere a pasta do jogo gera deploy de produção automaticamente; commits que só mexem em outros projetos do repositório são ignorados (`git diff --quiet HEAD^ HEAD -- .`). Build, saída e headers do PWA em `vercel.json`. A proteção de deploy da Vercel do time continua ativa por padrão.
