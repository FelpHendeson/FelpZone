# F5.2: experiência Shadow Slave (v0.5.2)

**30/11/2026 · main · pedido do proprietário.** Pedido: melhorar visual, combate, jogabilidade, HUD e história para que o jogo dê a sensação de ser um personagem de Shadow Slave, aproveitando a estrutura "gamificada" da novel. É uma revisão do capítulo existente; a F6 continua sem autorização.

## Entrega 1: a voz do Feitiço, o peso do combate e a atmosfera

### Voz do Feitiço [C: forma · O: texto]
Na novel, o Feitiço comunica fatos da alma do portador em anúncios curtos entre colchetes. Aqui:

- **Anúncios:** os textos são originais, em português, e derivam só de eventos autoritativos da própria trajetória:
  - morte de criatura ("[Você matou uma Besta Adormecida: Rastejante de Sal.]", com Rank e Classe do catálogo);
  - estilhaços, fragmentos de alma e Memória recebidos;
  - Rank Desperto e Gateway atravessado;
  - primeira resposta de cada habilidade;
  - Defeito acionado.
- **Evento novo `creatureSlain`:** emitido na engine só quando o golpe que mata vem do jogador. As regras não mudam.
- **Apresentação:** os anúncios aparecem no topo, acima de diálogos, e não capturam toque. No toque, ficam na coluna central reservada.
- **Ficha:** a seção "Anúncios do Feitiço" monta o histórico a partir da crônica, que é persistida no save.

### Peso do combate (só na apresentação)
A engine continua autoritativa: tempos, dano, colisão e determinismo não mudaram.

- **Rastro do golpe:** desenhado no arco e no alcance reais da arma quando o golpe do jogador entra na janela ativa.
- **Impacto:** zoom curto de câmera somado ao zoom base, além de tremor; ambos mais fortes no pesado.
- **Morte:** a criatura morta pelo jogador se desfaz em partículas de essência que fluem até o personagem.
- **Barra de vida:** aparece sobre criaturas vistas e já feridas, nunca sobre as que só foram ouvidas.
- **Movimento reduzido:** sem zoom e sem partículas em voo.

### Atmosfera
- **Piso:** o Pesadelo deixou de ter borda em cada tile; a grade sumiu. A Bacia passou a ser lodo e terra com pedriscos, sem juntas.
- **Variação de chão por área (seed fixa):** manchas grandes de ferrugem e cinza no Pesadelo, de musgo e lodo na Bacia, e encardido na clínica. Há também uma sombra de contato aos pés das paredes.
- **Partículas por plano:** cinza com brasas raras no Pesadelo, névoa e fiapos na Bacia, poeira na clínica. Há menos no perfil low e ficam paradas com movimento reduzido.
- **Defeito corrigido:** a borracha da iluminação usava a textura da aura, que tem um círculo tracejado, e desenhava anéis no chão (visíveis inclusive nas capturas da F5.1). Agora usa um pincel macio sem contorno.

## Validação
- **`npm run check`:** aprovado, com 14 mapas, 49 objetos, 8 NPCs, 3 Aspectos, 5 espécies, lint, TypeScript, **109/109 testes de lógica** e build.
- **Testes de navegador direcionados:** composição do HUD, câmera, F5.2, passagens e F5, com **19 aprovados e 20 pulados por dispositivo, 0 falhas** (8,4 min).
- **Teste novo `e2e/f52.spec.ts`:**
  - golpe que mata pela interface (mouse), anúncio da morte e do estilhaço, e o histórico na ficha;
  - capturas de atmosfera em sete áreas.
- **Limites:** tudo em Chromium/Windows e mobile emulado; não houve aparelho físico, Safari real nem gamepad físico.

## Publicação
- Push normal na `main`: [e8018af](https://github.com/FelpHendeson/FelpZone/commit/e8018af) (voz do Feitiço e peso do combate) e [d4917dc](https://github.com/FelpHendeson/FelpZone/commit/d4917dc) (atmosfera e documentação).
- Deploy automático da Vercel conferido: `/version.json` respondeu `0.5.2+d4917dc.2026-12-01`, e o bundle publicado contém o código novo. Não houve smoke de navegador contra a produção nesta entrega.

## Entrega 2: história
- **Quem ficou do lado de fora [O]** (`packages/engine/src/story.ts`). As experiências da criação definem um vínculo, por prioridade estável:

  | Experiência | Vínculo |
  |---|---|
  | Criou irmãos | Nico, o irmão mais novo |
  | Cumpriu uma promessa | Rena |
  | Atravessou a enchente | Tula, a balseira |
  | Conhece os telhados | Pipo |
  | Organizou registros | Aurélio, o arquivista |
  | Não ser notada na fila | Mara |

  O vínculo aparece em quatro momentos:
  - **Abertura:** é a última imagem antes de apagar.
  - **Clínica:** depois do Pesadelo, há um bilhete na clínica, também em saves antigos.
  - **Bacia:** no primeiro descanso do abrigo, uma lembrança da voz dele.
  - **Conclusão:** "Lá fora, Nico espera."

  O Defeito "Vozes que se Apagam" apaga primeiro essa voz, e a conclusão registra a perda.
- **A Vigília existiu [C base · O texto]:**
  - No Campo das Torres, a "Pedra dos nomes" traz o registro histórico (selada na noite dos três toques; ninguém atravessou o portão) e o contrasta com quem o jogador salvou na prova.
  - O Feitiço anuncia "[Você encontrou um vestígio da sua prova: A Vigília Partida.]" uma única vez.
  - O Brann ganha uma fala sobre as torres seladas no Silêncio Longo.
  - Jornadas já em curso recebem a pedra ao carregar.
- **Abertura do Pesadelo:** "[Aspirante.] [O Feitiço do Pesadelo reconhece a sua alma. A Primeira Prova vai começar.]" (texto original).
- **Testes de navegador:** passagens, F5, F5.2, revisão da Vigília e rotas F4.1, com **23 aprovados, 25 pulados por dispositivo e 0 falhas** (11,3 min).
- **Testes:** `packages/engine/test/story.test.ts` com 5 casos (vínculo, abertura, bilhete em save antigo, pedra/vestígio/Brann, lembrança única, Defeito/conclusão). `npm run check`: **114/114 testes de lógica**, conteúdo com 51 objetos, lint, TypeScript e build.

## Publicação da entrega 2
- [489dead](https://github.com/FelpHendeson/FelpZone/commit/489dead) na `main`. `/version.json` respondeu `0.5.2+489dead.2026-12-01`, e o bundle publicado contém a trama nova.

## Entrega 3: paredes, névoa, abrigo e runas
- **Paredes com altura aparente:** face frontal sombreada, com juntas, nas paredes que dão para o piso ao sul (vista 3/4).
- **Névoa da Bacia:** bancos densos ancorados no mundo que deslizam devagar (parados com movimento reduzido), em vez de um véu uniforme. O véu base ficou mais leve (0,42).
- **Abrigo elevado:** pedra clara com borda própria (aresta clara em cima, sombra de queda ao sul e a leste).
- **Defeito corrigido:** `noiseRect` só aceita cor hexadecimal, e a cor clareada chegava como `rgb()`; a plataforma saía preta.
- **Registro do Feitiço:** a ficha abre com um bloco de runas (Nome, Nome Verdadeiro, Rank, Alma, Memórias, Ecos, Atributos, Aspecto, Habilidades, Defeito). A forma é inspirada na novel [C]; os textos são originais. O que ainda não foi concedido aparece como traço.
- **Validação:** `npm run check` com **114/114 testes de lógica**. Testes de navegador (composição do HUD, câmera, F5.2, F5, habilidades e Campo de testes): **21 aprovados, 27 pulados por dispositivo e 0 falhas** (8,3 min).
- **Vocabulário:** o Rank zero passa a se chamar "Aspirante" no HUD e na ficha.

## Publicação da entrega 3
- [cc92ecf](https://github.com/FelpHendeson/FelpZone/commit/cc92ecf): `/version.json` respondeu `0.5.2+cc92ecf.2026-12-01`.

## Entrega 4: tela de criação
Pedido do proprietário a partir de uma captura do celular: a criação parecia um formulário.
- **Ficha de triagem do Cinturão de Sal:** névoa e glifos discretos ao fundo, título "Nova trajetória" com a linha "Quem você era antes do Feitiço".
- **Aparência:** retrato de 160 px ao lado do nome, que virou um campo sublinhado. Corpo e cabelo usam setas ‹ › (alvos de 44 px); pele e cor do cabelo usam amostras de cor clicáveis (radios acessíveis).
- **Etapas numeradas em cartões:** 1 Ofício, 2 O que o corpo aguenta, 3 Três lembranças e 4 Como a morte funciona. A seed fica em "Opções avançadas".
- **Lembranças e vínculo:** ao escolher as lembranças aparece "Quem fica do lado de fora: Nico, seu irmão mais novo", ligando a criação à trama pessoal (`bondForExperiences`).
- **Barra fixa embaixo:** Voltar, o que falta ("Escolha mais 2 lembranças") e Começar.
- **Validação:** `npm run check` com 114/114 testes de lógica. Testes de navegador (F5.2, rotas F4.1, Crônica, fluxo geral e revisão da Vigília): **25 aprovados, 14 pulados por dispositivo e 0 falhas** (6,6 min).
- **Testes:** os caminhos de teste continuam os de um jogador. O utilitário dos testes abre "Opções avançadas" para preencher a seed. Há capturas da tela em retrato, paisagem e desktop (`e2e/f52.spec.ts`).

## Publicação da entrega 4
- [80ab1c9](https://github.com/FelpHendeson/FelpZone/commit/80ab1c9): `/version.json` respondeu `0.5.2+80ab1c9.2026-12-01`.

## Próximas entregas desta revisão (planejadas, não feitas)
- Personagens maiores e mais detalhados na tela; animações de golpe dos rigs.
