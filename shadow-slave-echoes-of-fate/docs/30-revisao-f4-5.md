# F4.5 — Revisão antes da F5 (v0.4.5)

**30/11/2026 · base: v0.4.4 (`6be7c57`, publicação `de61853`) · entrega direta na `main` · F5 não iniciada**

O proprietário jogou a v0.4.4 num celular físico, gostou da base e apontou problemas de composição do HUD, faixa escura, personagens que somem, apresentação do Pesadelo, avaliação, identidade dos Aspectos, combate fácil e falas artificiais. As duas capturas do celular foram tratadas como evidência real e prevaleceram sobre a conclusão anterior de que "o layout passou".

| Captura do proprietário (v0.4.4) | Mesma situação na v0.4.5 (emulação 800×380 / 412×915) |
|---|---|
| ![paisagem v0.4.4](evidencias/f4-5/proprietario-paisagem-v044.jpg) | ![paisagem v0.4.5](evidencias/f4-5/800x380.png) |
| ![retrato v0.4.4](evidencias/f4-5/proprietario-retrato-v044.jpg) | ![retrato v0.4.5](evidencias/f4-5/412x915.png) |

## 1. HUD de toque recomposto
**Causa:** itens rápidos, Correr e Interagir eram posicionados a partir da base com medidas pensadas para retrato. Em paisagem baixa (o celular tinha ~800×380 CSS) eles subiam sobre as barras, o painel de estado e os botões superiores. O teste da F4.2 comparava só controles entre si, nunca controles contra barras, minimapa e textos.

**Mudança:** composição por zonas, própria para retrato e para paisagem (`apps/web/src/hud-layout.css`), substituindo os blocos de media query remendados:
- **Faixa superior:** estado compacto à esquerda (nome, sede/fadiga, vida, stamina), minimapa compacto à direita e ficha, pausa e objetivos em área própria.
- **Polegar esquerdo:** movimento, Correr e itens rápidos.
- **Polegar direito:** ataque analógico com pesado, esquiva, bloqueio e habilidade em arco; o cancelar (×) fica à esquerda do arco.
- **Interagir:** virou uma pílula junto ao arco, com o nome do alvo.
- **Textos:** avisos, dicas e gavetas ficam só na coluna central, acima dos controles.
- **Escala:** uma única escala para controles e faixas reservadas, com modo canhoto espelhado.

Detalhes do contrato em [UI/UX](15-ui-ux.md#composição-do-hud-de-toque--f45).

## 2. Faixa escura e câmera — causas confirmadas
Reproduzido medindo o estado da câmera após rotação/redimensionamento (`e2e/camera.spec.ts`):
1. **Canvas atrasado:** o canvas do Phaser (`Scale.RESIZE`) mantinha o tamanho da orientação anterior. Em 360×640 o canvas ainda tinha 844×390; em 640×360, 360×640, deixando uma faixa sem render. **Correção:** o tamanho é reavaliado em `resize`, `orientationchange`, `visualViewport` e `ResizeObserver`.
2. **Zoom em camadas fixas:** a vinheta e a textura de iluminação, fixas na tela, recebiam o zoom da câmera em torno do centro. Com zoom < 1 a vinheta virava um anel escuro dentro da tela; com zoom > 1 as aberturas de luz saíam de cima do personagem. **Correção:** `pinToScreen` compensa escala e posição.
3. **Luz atrasada:** as aberturas de luz eram desenhadas antes de a câmera se mover no quadro. **Correção:** agora são desenhadas depois.

Além disso, a área fora do mapa ganhou uma borda de sombra explícita, para que se leia como "fora das muralhas" e não como defeito. A atmosfera foi mantida: a escuridão do Pesadelo continua.

## 3. Personagens que somem
A regra de distância e linha de visão era a causa principal, somada a três incoerências:
- a grade de barras fechada bloqueava a visão;
- a visão era testada só até o centro do corpo, então quem estava meio para fora de uma porta sumia;
- o personagem saía da tela no mesmo quadro em que saía do alcance.

Agora:
- **Visão:** basta ver parte do corpo, com alcance de 600 px.
- **Grade:** não bloqueia a visão.
- **Transição:** quem entra no campo de visão aparece gradualmente. Quem sai some na **última posição vista**, sem revelar posição nova.
- **Só ouvido:** é desenhado como onda sonora no ponto aproximado, sem corpo, nome ou intenção.

## 4. Entrada e saída do Primeiro Pesadelo
Fontes primárias verificadas (cap. 15, cap. 23, compêndio), listadas em [20 — Fontes](20-fontes.md#fontes-primárias-verificadas--f45). Sequências originais, documentadas em [Narrativa](04-narrativa.md#primeiro-pesadelo-entrada-saída-e-avaliação--f45):
- **Entrada:** a sequência segue esta ordem:
  1. Primeiro Pesadelo.
  2. Tempo em reverso: os anos regridem até "esta noite", a poeira sobe e o mundo sai do sépia.
  3. O lugar e a noite histórica.
  4. Pistas do papel de ajudante de manutenção.
  5. "Assumir o controle".
- **Saída:** a sequência segue esta ordem:
  1. Fim da prova.
  2. Vazio estrelado tecido por fios prateados.
  3. Relato breve em terceira pessoa.
  4. Feitos.
  5. Avaliação final.
  6. Dádiva: Rank, Aspecto, habilidade, Defeito, atributos.
  7. "Acordar na clínica".
- **Pular e acessibilidade:** as duas podem ser puladas. Com movimento reduzido, os quadros são estáticos e o avanço é manual.
- **Mundo pausado:** sem dano nem relógio durante as sequências. Recarregar no meio reapresenta a sequência sem duplicar avaliação, Aspecto ou Rank.

Não há cena, personagem nem frase copiada da novel. O papel, o lugar e as pessoas são da Vigília Partida.

## 5. Avaliação do Feitiço
O modelo anterior (soma ponderada de objetivo, adaptação, risco, sobreviventes e descoberta) foi substituído pelo **desvio do curso histórico esperado**. Sem o jogador, o portão continua selado, ninguém descobre quem o selou e a vigília cai no minuto 30 sem sobreviventes.

Cada fato que contradiz esse curso é um desvio com peso fixo:

| Desvio | Peso |
|---|---|
| Cerco rompido | 3 |
| Cada pessoa viva | 1,5 |
| Verdade do selo | 1 |
| Caçador abatido ou afugentado | 1 |
| Resolvido antes da sede | 0,5 |
| Promessas cumpridas | até 1 |

- **Veredito:** comum, notável, excelente ou gloriosa.
- **Nota máxima:** salvar todos e resolver resulta em *excelente*; matar o monstro e resolver resulta em *comum*.
- **Repetição:** repetir golpes, esquivas, conversas ou exposição ao perigo não altera nada (há teste dedicado).
- **Apresentação:** a tela mostra o relato e o veredito; os números ficam numa seção recolhida.

**Cânone × adaptação:**
- Só *glorious* está confirmado (cap. 15).
- "Excellent", citado por wikis no cap. 743, não pôde ser confirmado porque o texto primário estava bloqueado. "Extraordinary" só aparece como título de capítulo, e "common" não foi encontrado.
- A escala e a fórmula são adaptação deste jogo.
- O veredito **não** decide o Rank do Aspecto (decisão pendente do proprietário).

## 6. Aspectos revistos
A revisão é conceitual, não troca de rótulos. Os IDs foram mantidos, então nenhuma trajetória é ressorteada:

| Aspecto | Habilidade de Adormecido | Efeito |
|---|---|---|
| **Sentinela de Sal** | **Linha de Sal** | Barreira de 45 s numa porta estreita contra criaturas hostis |
| **Batedor de Rastros** | **Pegadas Frescas** | Rastros de 2 a 25 s atrás, com direção, nunca a posição atual nem a identidade |
| **Ladrão de Ruído** | **Engolir o Som** | 6 s sem ruído ao andar; quebra ao correr, atacar ou ser ferido |

- **Defeito renomeado:** "Vozes que se Apagam" substitui "Vínculos Efêmeros", com a mesma regra.
- **Ficha:** separa natureza (texto evocativo), uso e limites.
- **Saves antigos:** a marca antiga vira Linha de Sal com prazo; a percepção antiga é descartada.
- **Clínica:** a Dalva faz rondas no Adormecido, então há passos para ler na clínica.
- **Campo de testes:** demonstra as três habilidades.

Detalhes em [Aspectos](05-aspectos.md#identidade-revisada--f45-v045).

## 7. Combate contra a criatura
Medido por simulação antes de mexer em números (`combat-f45.test.ts`, seeds 1 a 3):

| Estratégia | Antes | Depois |
|---|---|---|
| Ficar parado | morre em ~15 s | morre |
| Segurar o básico de frente | vence em 6,9 s com 41 de vida (4 golpes recebidos) | **perde** (criatura com 30 de 70) |
| Repetir o pesado | **vence em 3,5 s sem dano** (cancelava todas as investidas) | vence por pouco (3 de vida, 6 golpes, ferimentos) |
| Esquivar no fim da antecipação e punir na recuperação | — | vence com 50–77 de vida (2–3 golpes) |

- **Causa:** o pesado cancelava a antecipação de 650 ms da investida.
- **Correção:**
  - a antecipação passou a ser comprometida;
  - o pesado só desequilibra na recuperação (850 ms) ou pelas juntas;
  - a carapaça (proteção 7) protege só de frente, e as juntas recebem ×1,5.
- **Mantidos:** vida, dano, velocidade, alternativas narrativas e regras iguais em todos os dispositivos.
- **Campo de testes:** usa a mesma criatura e as mesmas regras.

## 8. Textos
- **Falas:** reescritas para cada NPC falar do que sabe, quer e teme. Iara conta copos, Neral defende a muralha por medo, Tovin tem medo do capitão, Sela desconfia e Dalva é prática. A informação necessária para as três rotas foi preservada.
- **Pistas:** encurtadas e concretas.
- **Voz do Feitiço:** em colchetes, curta e impessoal.
- **Fim da versão:** a clínica fechada agora tem razão no mundo — "observação até o solstício" — e uma nova fala da Dalva explica que esta versão termina ali e aponta o Campo de testes. Os objetivos e a tela final também.
- **Nomes dos NPCs:** mantidos (fica para decisão do proprietário).

## Validação
Resultados reais (Windows, Node 24, Chromium do Playwright, build de produção via `vite preview`):

- **`npm run check`: aprovado.** Conteúdo válido (7 mapas, 24 objetos, 5 NPCs, 3 Aspectos), lint, TypeScript, **75/75 testes em 12 arquivos** e build. Testes novos:
  - `combat-f45.test.ts`: duelo por estratégia e determinismo.
  - `appraisal.test.ts`: curso esperado, a nota máxima não é automática, repetição não conta, limiares, avaliação única.
  - `abilities.test.ts` reescrito: as três habilidades, recusas sem custo, save da F4.3 → Linha de Sal, save sem `abilities`, criatura que não ouve em silêncio.
  - `test-field.test.ts` atualizado.
- **Rota de confronto:** `routes.test.ts` falhou depois da mudança do duelo, como esperado. O bot de teste vencia repetindo o pesado, que era o defeito. O bot passou a esquivar no último terço da antecipação e a punir na recuperação; a regra do jogo não foi afrouxada para isso.
- **`npm run e2e` completo:** 78 execuções (26 cenários × 3 projetos) em 8,4 min, com **41 aprovados, 35 pulados e 2 falhas**.
  - **Causa das 2 falhas:** `ENOSPC: no space left on device` ao gravar capturas (`hud-composition` e `test-field` mobile, paisagem). Foi falta de espaço no disco do computador (0 MB livres), não defeito do jogo nem do teste.
  - **Correção:** apagados só artefatos regeneráveis dos testes (`test-results`, perfil temporário do Chromium, cache de transformação) e reexecutados os dois specs nos dois perfis mobile: **4 aprovados, 0 falhas**. As passagens também foram reexecutadas para gerar evidências: **5 aprovados**.
  - **Consolidado:** nenhuma falha de produto pendente. Não houve uma segunda execução integral dos 78 casos depois da limpeza.
- **Falhas de teste corrigidas no caminho** (o jogo não precisou mudar):
  - seletor ambíguo ("Rank do Aspecto" aparece duas vezes);
  - fixture do HUD que usava o antigo Cartógrafo (agora Engolir o Som, usável em qualquer ponto);
  - tolerância de ±1 px na cobertura da iluminação.
- **Defeitos do produto encontrados e corrigidos pelos novos testes:**
  - temporizador das passagens reiniciado a cada nova renderização (a sequência não avançava);
  - escala do arco diferente da escala das faixas reservadas (Bloquear × Interagir em 360×640 canhoto).
- **Pulados (35), todos por escopo:**
  - 22 testes de toque não rodam no desktop e testes de teclado não rodam no mobile (habilidades, câmera, HUD, gestos, Campo mobile);
  - 6 rotas longas executam uma vez (Crônica, evacuação e negociação);
  - 3 capturas opcionais;
  - 4 casos redundantes de plataforma (gamepad, offline, export/import).
- **Cobertura nova:**
  - HUD no pior caso em 8 dimensões, escalas 0,8/1/1,4 e canhoto;
  - gaveta de objetivos aberta;
  - rotação com canvas, luz e vinheta;
  - entrada e saída puláveis, reload no meio sem duplicar nada, movimento reduzido estático;
  - Linha de Sal com export/import entre contextos;
  - Pegadas Frescas com a ronda da Dalva;
  - silêncio quebrado ao correr;
  - Campo de testes com as três habilidades e comparação integral do IndexedDB antes/depois.
- **Regressão mantida:** evacuação e negociação completas pela UI (agora com as passagens), Crônica/checkpoint, dois polegares e cancelamento, segundo plano sem catch-up, offline + IndexedDB, export PC → import celular, gamepad simulado.

Capturas (emulação Chromium) em [evidencias/f4-5](evidencias/f4-5/):
- **HUD:** [360×640](evidencias/f4-5/360x640.png), [640×360](evidencias/f4-5/640x360.png), [844×390 canhoto](evidencias/f4-5/844x390-canhoto.png), [Campo 640×360](evidencias/f4-5/mobile-paisagem-844-640x360-painel.png).
- **Entrada:** [tempo em reverso](evidencias/f4-5/desktop-1280-entrada-tempo-reverso.png), [papel](evidencias/f4-5/desktop-1280-entrada-papel.png).
- **Saída:** [vazio](evidencias/f4-5/mobile-paisagem-844-saida-vazio.png), [veredito](evidencias/f4-5/desktop-1280-saida-veredito.png), [dádiva](evidencias/f4-5/desktop-1280-saida-dadiva.png).

## Publicação
- **Commits na `main`:** push normal, sem branch, PR ou force push:
  - `78c05bb`: HUD, câmera, visibilidade e duelo;
  - `420923a`: Aspectos;
  - `cf2d018`: passagens, avaliação, falas e versão;
  - `ce830e4`: documentação e evidências;
  - `cb2193f`: textos do Campo e legenda do mapa, que estavam desatualizados e foram encontrados ao abrir a versão publicada.
- **Deploy automático da Vercel:** `/version.json` respondeu `0.4.5+ce830e4.2026-11-30` e, depois da correção, **`0.4.5+cb2193f.2026-11-30`** (data UTC).
- **Versão publicada aberta no navegador:**
  - o menu mostra o Campo de testes;
  - o Campo lista Sentinela de Sal, Batedor de Rastros e Ladrão de Ruído;
  - objetivos e legenda estão atualizados;
  - o bundle contém o código das passagens e das novas habilidades.
- **Service worker:** só o cache do navegador do agente foi limpo. No seu celular, se a versão antiga aparecer, feche todas as abas ou o app do jogo e abra de novo; não é preciso apagar dados.
- **v0.4.5 está publicada.** Commits posteriores só de documentação disparam novo build com outro hash e o mesmo código jogável.

## Correções de percepção após a revisão

**30/11/2026 · mesma versão v0.4.5 · F5 não iniciada.**

A revisão do código identificou dois defeitos de integração, reproduzidos antes das correções:

- **Engolir o Som:** o ruído era zerado depois que a IA já o consultara. A criatura podia iniciar a investida contra o jogador andando pelas costas, apesar de o estado final indicar ruído zero. Agora o filtro roda antes da percepção; a verificação após o combate continua encerrando o silêncio por dano no mesmo tick. Corrida e expiração restauram a audição, e a visão não é suprimida.
- **Mira assistida:** a lista de alvos incluía criaturas apenas ouvidas. Agora `GameRuntime.frame()` seleciona somente criaturas vivas vistas, sem usar a posição aproximada dos sons como alvo.

**Regressões:** o teste de silêncio anterior posicionava o jogador a 140 px, fora dos 70 px de ruído dos passos, e verificava apenas o modo `hunt`, embora a criatura pudesse passar imediatamente para `telegraph`. O novo teste usa distância de 60 px, decisão real da IA e verifica a aquisição do alvo. Inclui controles sem habilidade, correndo, após expiração e à vista, além de dano com encerramento único. O teste do runtime usa o adaptador real para confirmar os casos ouvido/visto/morto.

**Validação local das correções:** `npm run check` passou (conteúdo, lint, TypeScript, **83 testes** e build). Playwright executado com `npm run e2e -w @eof/web -- --project=desktop-1280 --project=mobile-paisagem-844 abilities.spec.ts test-field.spec.ts mobile-combat.spec.ts`: **10 passaram e 10 foram pulados pelas condições de plataforma**. Cobertura: três habilidades, export/import, laboratório sem alterar saves/backups, rejeição de import de laboratório, ataque de toque, cancelamento, pausa, rotação, escalas e modo canhoto. Chromium em Windows com mobile emulado; sem nova validação em aparelho físico.

**Publicação confirmada:** commit `935df37` enviado à `main` por push normal, incluindo código, regressões, README, instruções do projeto, QA e roadmap. A Vercel concluiu o deploy de produção como **READY**, com o domínio principal associado. Em 30/11/2026, `/version.json?release=935df37` respondeu HTTP 200 com `build: 0.4.5+935df37.2026-11-30` e `version: a3c51d29c0af`. O campo `build` identifica o commit; `version` é o identificador do cache. Este registro de confirmação é uma alteração apenas de documentação; seu deploy pode apresentar outro hash mantendo as mesmas correções.

## Limitações
- **Aparelho físico:** sem celular físico, Safari real ou gamepad físico nesta entrega. Todas as capturas da v0.4.5 são emulação Chromium; a ergonomia física do novo HUD precisa do teste do proprietário.
- **Dimensões estimadas:** as dimensões CSS das capturas do proprietário foram estimadas pela escala dos elementos (paisagem ~800×380, retrato ~394×876); as dimensões exatas do aparelho são desconhecidas.
- **Linha de Sal:** a barreira só é exercitada contra hostis no Campo de testes; não há criatura hostil na clínica.
- **Pegadas Frescas:** na clínica, depende da ronda da Dalva.

## Pontos para o proprietário antes da F5
1. Identidade dos três Aspectos e nomes (Sentinela de Sal, Batedor de Rastros, Ladrão de Ruído; habilidades e Defeito renomeado).
2. Escala e pesos da avaliação; uso de rótulos próprios além de "gloriosa"; se o veredito deve ou não influenciar o potencial do Aspecto.
3. Dificuldade do duelo (repetir o pesado ainda vence por pouco, com ferimentos).
4. Tom das novas falas e se os nomes dos NPCs devem mudar.
5. HUD de toque no seu celular, em retrato e paisagem.
6. Liberação da F5.

[Índice](../README.md) · [Roadmap e estado atual](19-roadmap.md) · [Relatório anterior (F4.4)](29-campo-testes.md)
