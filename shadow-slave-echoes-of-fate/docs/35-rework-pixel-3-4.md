# F5.3: rework visual para pixel art em perspectiva 3/4 (v0.5.3)

**01/12/2026 · main · pedido do proprietário:** "melhore as artes também, personagem, efeitos, golpes… ao invés de um jogo visto de cima, faça um rework para se tornar um top down, algo como estávamos fazendo nos labs."

## Referência
O `labs/basilis` (Labs 02, 04 e 05, do mesmo autor) já define a escola visual: pixel art de RPG top-down da era portátil em perspectiva oblíqua 3/4. As regras são estas:

- tile de 16 × 16 px;
- personagens com 16 × 24 px de corpo, em quadros de 32 × 32;
- quatro direções (a esquerda é a direita espelhada) e animação por estados;
- contorno colorido (nunca preto), luz do alto à esquerda e rampas de 4 tons;
- arma sempre na mão, presa ao ponto `mao-principal`.

Toda a arte é gerada por código, original, sem spritesheets externas nem API de imagem. O contrato de arte do Echoes (procedural, original, sem assets obrigatórios) continua valendo. Mudam a perspectiva e a linguagem: sai o rig vetorial visto do teto, entra a pixel art 3/4.

## O que mudou
A engine (regras, colisão, combate, determinismo) não mudou; tudo é apresentação.

1. **Personagens (`packages/visual/src/pixel/`).** O sistema do Lab 05 foi portado sem alterar a lógica: molde, poses, pontos, manequim, peças, composição, receita e paleta-mestra. Foram necessárias asserções pontuais para o `noUncheckedIndexedAccess` do Echoes.
   - **Adaptador `echoes.ts`:**
     - mapeia a criação do Echoes para a receita do Lab 05 (corpo, cabelo, pele e cor);
     - define a roupa por personagem (jogador, Dalva, Oren, Iara, Neral, Tovin, Sela, Ilse, Brann);
     - desenha as armas do jogo em 16 orientações (cano de ferro com ferrugem, haste de Veyr);
     - monta uma folha final com quatro direções, arma composta e sombra, com filtro nítido.
   - **`PixelHumanRig`:** escolhe o quadro pelo estado autoritativo:

     | Estado da engine | Animação |
     |---|---|
     | morto | morrer |
     | desequilíbrio | levar dano |
     | esquiva | dash |
     | preparação, janela ativa, recuperação | corte, alternando ida e volta |
     | andar ou correr | andar (mais rápido correndo) |
     | parado | parado |

     Pisca em branco ao levar dano. A arma muda com o inventário: cano no Pesadelo, haste na Bacia.
2. **Cenário (`pixel/tiles.ts`).** São 21 tipos de tile por plano (clínica, Pesadelo e Bacia):
   - **piso:** lajes, ladrilhos ou lodo; piso úmido, água e juncos;
   - **paredes:** com topo e **face frontal** quando o chão continua ao sul, o que dá a altura 3/4;
   - **estruturas e móveis:** pilares, caixotes, mesas, camas, abrigo, ponte, vão, grade, portões e entulho.

   As chaves de textura são as mesmas; a cena só passa o tile ao sul de cada parede.
3. **Criaturas (`pixel/creatures.ts`).** Rastejante de Sal, Cria de Sal, Sineiro da Névoa e o saco de treino ganharam folhas próprias com direções e estados (parado, andar, antecipação, golpe, recuperação, dano, morte). O aviso de ataque continua desenhado no chão por cima, em low e high:
   - linha de investida no Rastejante e na Cria;
   - arco de varredura no Sineiro.

## Validação
- **`npm run check`:** aprovado, com 14 mapas, 51 objetos, 8 NPCs, 3 Aspectos, 5 espécies, lint, TypeScript, **114/114 testes de lógica** e build.
- **Testes de navegador:** câmera, F5.2, Campo de testes, habilidades, composição do HUD, combate de toque, F5, rotas F4.1, revisão da Vigília e passagens, com **48 aprovados, 45 pulados por dispositivo e 0 falhas** (13,2 min).
- **Falha que não era do jogo:** numa rodada anterior, o teste do HUD em paisagem estourou o tempo porque um build foi feito enquanto o servidor de preview servia os testes. Isolado, passou em 23 s.
- **Capturas inspecionadas** (`e2e/f52.spec.ts`, em `test-results`): clínica, alojamento, cisterna, baixio, torres, ponte, Farol e uma cena com Sineiros, Rastejante e Cria.
- **Limites:** Chromium/Windows e mobile emulado; não houve aparelho físico, Safari real nem gamepad físico.

## Publicação
- [024c23b](https://github.com/FelpHendeson/FelpZone/commit/024c23b) na `main`. `/version.json` respondeu `0.5.3+024c23b.2026-12-02` (data UTC do build).

## O que ainda falta neste rework
- Nada do escopo original do rework fica pendente depois da F5.7. Possíveis próximos passos: escala inteira também abaixo de zoom 1 (telas muito pequenas) e números de dano para palavras ("errou", "bloqueado").

## F5.4: leitura do combate e HUD após o playtest (v0.5.4)
**01/12/2026 · pedido do proprietário:** "teste o jogo você mesmo agora e avalie", seguido de "pode aplicar" para os itens 1 e 2 da avaliação.

**Playtest em produção (v0.5.3).** Foi jogado pela interface, com teclado e mouse em 1280 × 720, de "Nova trajetória" até a luta na cisterna. Também foi jogado com toque em celular deitado (844 × 390) até o alojamento.

- **FPS:** de 52 a 60.
- **Luta (jogador automático simples):** o jogador morreu com o Rastejante em 80/100, depois de 9 golpes dados e 7 recebidos.
- **Problemas de leitura encontrados:**
  - dicas com botão "Entendi" no topo da tela em plena luta ("Golpe no vazio", "Sem fôlego");
  - aviso vermelho do Rastejante por baixo do círculo e do arco de mira do mouse, que eram grandes e claros;
  - o arco do mouse continuava seguindo o cursor com o golpe já travado e discordava do setor real;
  - painel de objetivos fixo, cobrindo "Ameaça percebida", com a legenda do mapa sempre aberta.

**O que mudou** (só apresentação; a engine não mudou):

1. **Dicas em fila (`Coach.tsx`).** Durante uma ameaça ou um golpe do jogador só aparece a dica de ameaça (por 6 s). As demais esperam a calma. Uma dica aberta sai da frente quando a luta começa e some sozinha em 8 s.
2. **Objetivos (`Hud.tsx`).** O painel some enquanto houver ameaça percebida e volta depois. A legenda do minimapa ficou recolhida em "Legenda do mapa".
3. **Mira do mouse (`sceneFx.ts`).** Agora mostra só a borda do alcance real e a ponta, discretas, sem o círculo completo. Com o golpe travado (janela ativa, recuperação, esquiva ou desequilíbrio), não desenha a mira livre. O toque mantém a prévia completa.
4. **Aviso de ataque das criaturas (`pixel/creatures.ts`).** Saiu do container do corpo e foi para uma camada própria (`TELE_DEPTH`), acima de personagens e da mira do jogador. Ganhou uma sombra escura com a mesma forma, para contrastar com chão claro ou escuro. Some junto quando a criatura sai de vista.

**Testado e desfeito.** A recuperação de fôlego mais rápida (15 → 22/s) quebrou dois contratos de equilíbrio: a repetição de pesado do `combat-f45.test.ts` e a rota 2 do `routes.test.ts`. Foi desfeita. O custo de fôlego continua como na F4.5 e só deve mudar junto com uma revisão do duelo.

**Validação F5.4.**
- `npm run check`: aprovado, com 114/114 testes de lógica, lint, TypeScript e build.
- Suíte de navegador completa: 62 aprovados, 61 pulados por dispositivo (inclui o playtest de produção, que só roda com `PLAYTEST_URL`) e 0 falhas, em 16,3 min. A composição do HUD em retrato e em paisagem passou.

**Publicação F5.4.** [670a8ce](https://github.com/FelpHendeson/FelpZone/commit/670a8ce) na `main`; `/version.json` respondeu `0.5.4+670a8ce.2026-12-02`.

## F5.5: objetos, golpes e cisterna em pixel art (v0.5.5)
**01/12/2026 · pedido do proprietário:** "pode fazer", para jogar de novo em produção e seguir com o item 3 da avaliação.

**Conferência da v0.5.4 em produção.** O aviso de ataque fica por cima do jogador e da mira, e os objetivos somem com a ameaça. O FPS ficou em 60. A luta automática terminou de novo com a morte do jogador (Rastejante com 68/100 de vida, 12 golpes dados e 7 recebidos).

**Problemas novos vistos:**
- **Legenda do minimapa:** mostrava bolinhas de 36 px. A regra `.sw` da tela de criação (F5.2) vazava para a legenda e agora está restrita a `.swatches .sw`.
- **Rastejante:** lia como um caixote listrado.

**O que mudou** (só apresentação; a engine não mudou):

1. **Objetos (`pixel/objects.ts`).** Os 20 objetos interativos foram para pixel 3/4 em 16 × 16 px de arte, com filtro nítido:
   - barril e braseiro (apagado e aceso) em pé; antes, vistos do teto, liam como ralos;
   - cartaz, pista, item (saco) e leito de observação com prancheta;
   - saída do canal, sino, marco de Veyr, escada do abrigo, Gateway, arquivo, bomba d'água, saída do Pesadelo, grade e portão.

   O brilho em cruz continua marcando o que se pega ou lê, e a seta marca as saídas. O desenho vetorial antigo dos objetos saiu de `textures.ts`.
2. **Água.** Tile `wateredge`: a água com terra firme ao norte ganha uma borda de pedra e uma faixa de sombra (desnível 3/4). `tileKey` recebe `above`. A ondulação tem um ponto de brilho por tile, para separar água de chão no escuro.
3. **Golpe e impacto (`combatFeel.ts`, `sceneFx.ts`).**
   - O rastro virou uma meia-lua de quadrados de 2 unidades (1 px de arte) no arco real: ponta varrendo, borda clara, cauda pontilhada. Fica dourada no pesado.
   - A faísca virou uma estrela de quatro pontas com lascas em oito direções. Com redução de movimento fica só a estrela.
   - A essência absorvida também virou quadrados.
4. **Rastejante e Cria (`pixel/creatures.ts`).**
   - Carapaça larga e baixa em três placas, com juntas escuras e espinha clara.
   - Patas articuladas e claras, que antes sumiam no chão.
   - Olhos vermelhos e mandíbulas curvas que abrem na antecipação.
   - Dorso corcunda de lado e ferrão de costas.

**Capturas inspecionadas:**
- `f5-2`: clínica, cisterna, Baixio com Sineiros, Rastejante e Cria;
- `playtest`: golpe leve e pesado no saco de treino, com rastro e estrela; aviso de ataque e cisterna.

**Validação F5.5.**
- `npm run check`: aprovado, com 114/114 testes de lógica, lint, TypeScript e build.
- Suíte de navegador completa: 62 aprovados, 61 pulados por dispositivo e 0 falhas, em 16,1 min.

**Publicação F5.5.** [2986aef](https://github.com/FelpHendeson/FelpZone/commit/2986aef) na `main`; `/version.json` respondeu `0.5.5+2986aef.2026-12-02`.

## F5.6: Sineiro e números de dano em pixel (v0.5.6)
**02/12/2026 · pedido do proprietário:** "pode seguir", para os pendentes Sineiro e números de dano.

1. **Sineiro (`pixel/creatures.ts`).** O tronco fino de 6 px virou um manto curvado em trapézio: 8 px nos ombros, 14 px na barra esfarrapada, com dobras e luz à esquerda.
   - A cabeça de sino ficou maior, com argola, rachadura e badalo.
   - Os braços ganharam 2 px de espessura e garras claras de três dedos.
   - Os estados (parado, antecipação com braços erguidos e brilho, golpe varrido, morte) e o arco de aviso no chão não mudaram.
2. **Números de dano (`sceneFx.ts`, `pixelNumber`).** Fonte própria de 3 × 5 px de arte, com contorno escuro de 1 px e a fileira de baixo sombreada. A textura é gerada uma vez por valor e cor, com filtro nítido e 1 px de arte = 2 unidades.
   - Cores: dano no jogador em vermelho, no alvo em marfim, golpe pesado em ouro.
   - Nascem acima da cabeça dos humanos e acima do corpo das criaturas.
   - Os rótulos "errou", "bloqueado" e "esquivou" continuam em texto, porque são palavras.

**Validação F5.6.** Capturas inspecionadas:
- Baixio com dois Sineiros, Rastejante e Cria;
- clínica com golpes no saco de treino;
- luta na cisterna, com o número de dano no jogador.

Um playtest local falhou uma vez sem mensagem, no caminho do jogador automático, e passou ao repetir.

**Suíte F5.6.**
- `npm run check`: aprovado, com 114/114 testes de lógica.
- Suíte de navegador completa: 60 aprovados, 61 pulados e 2 que não passaram na rodada de 24,6 min. A rodada foi lenta, com a máquina sob carga.
- **Jornada F5 no desktop:** o jogador automático, que anda em tempo real, morreu para os Sineiros no Campo das Torres. Isolada, passou 2 de 2 na v0.5.6 e 1 de 1 na v0.5.5. Instabilidade de tempo real, não regressão (a engine não mudou).
- **Composição do HUD em paisagem:** isolada, passou 2 de 2.

**Publicação F5.6.** [3a64177](https://github.com/FelpHendeson/FelpZone/commit/3a64177) na `main`; `/version.json` respondeu `0.5.6+3a64177.2026-12-02`.

## F5.7: água com margens e animação, câmera em escala inteira (v0.5.7)
**02/12/2026 · pedido do proprietário:** "pode seguir", para os dois itens restantes do rework.

1. **Água por máscara de margens (`pixel/tiles.ts`, `drawPxWater`).**
   - Cada tile `~` olha os quatro vizinhos. Ponte de tábuas (`=`) e vão (`X`) contam como água; qualquer outro vizinho é terra firme.
   - Norte: coroamento de pedra e sombra caindo na água (o desnível 3/4).
   - Leste/oeste: meio-fio lateral com sombra para dentro.
   - Sul: lábio fino e claro.
   - São 16 máscaras × 4 variações × 2 quadros por plano. A chave é `waterKey`, e o antigo tile `wateredge` (só borda norte, F5.5) foi substituído.
2. **Água animada (`WorldScene`).** A ondulação desliza 1 px entre dois quadros, trocados a cada 520 ms em todos os tiles de água do mapa. Com redução de movimento, a água fica parada.
3. **Câmera em escala inteira (`WorldScene.layoutCamera`).**
   - Como 1 px de arte = 2 unidades, o zoom é arredondado para baixo em múltiplos de 0,5, e cada pixel de arte ocupa um número inteiro de pixels de tela.
   - Exemplos: 1280 × 720 continua com zoom 2 (4 px de tela por pixel de arte); paisagem 844 × 390 vai de 1,08 para 1; retrato 390 × 844 continua com 1,5.
   - Abaixo de 1 não há múltiplo útil, e o zoom fica como estava.
   - O impacto de golpe ainda soma um zoom curto, que sai da escala inteira por um instante.
4. **Rolagem subpixel.** A câmera segue o personagem numa posição contínua, mas a rolagem aplicada é arredondada ao pixel de tela. A pixel art não "nada" entre pixels, e o movimento continua suave. O tremor de impacto entra antes do arredondamento.

**Capturas inspecionadas:** cisterna (margens norte, leste e oeste), Ponte Quebrada (margens laterais e da ponte) e as demais áreas do `f52.spec.ts`. As provas de câmera (`camera.spec.ts`) passaram nos três dispositivos.

**Validação F5.7.**
- `npm run check`: aprovado, com 114/114 testes de lógica, lint, TypeScript e build.
- Suíte de navegador completa: 62 aprovados, 61 pulados por dispositivo e 0 falhas, em 14,9 min.

**Publicação F5.7.** [e64f31d](https://github.com/FelpHendeson/FelpZone/commit/e64f31d) na `main`; `/version.json` respondeu `0.5.7+e64f31d.2026-12-02`.
