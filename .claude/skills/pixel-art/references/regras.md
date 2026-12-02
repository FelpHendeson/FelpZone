# Regras para criar

Cada regra tem o porquê. Números são pontos de partida, não lei: confirme olhando em 1× e 2×.

## Tamanho e leitura

- **Escolha o menor tamanho que lê.** Ícone 16×16; personagem 16×24 a 24×32; chefe 32×32 a 64×64. Por quê: cada pixel a mais é mais decisão e mais quadro de animação.
- **Teste em 1×.** Se a silhueta não diz o que é em 1×, falhou; conserte a forma, não o detalhe. Por quê: no jogo o sprite aparece pequeno e em movimento.
- **Exagere proporções.** Cabeça grande (1/3 a 1/2 da altura em personagens pequenos), mãos e armas maiores que o real. Por quê: a leitura vem da forma, e partes pequenas somem.
- **Contraste alto só no foco** (rosto, arma, ponto fraco). Por quê: o olho vai para o maior contraste.

## Linhas

- **Degraus regulares.** Uma linha inclinada usa segmentos de comprimento constante ou que mudam aos poucos: 1-1-1 (45°), 2-2-2, 3-3-3, ou 1-2-3-4 numa curva. Por quê: degraus irregulares (2-1-3-1) viram "serrote" (jaggies).
- **Curvas: os segmentos crescem ou diminuem em ordem** (1,1,2,3,4 … 4,3,2,1,1). Nunca 2,1,2. Por quê: a curva parece amassada.
- **Linhas de 1 px conectadas pela diagonal**, não pelo lado. Um canto em L (pixel sobrando na dobra) engrossa a linha. A ferramenta acusa como "canto em L".
- **Nada de bloco 2×2 de contorno.** Por quê: o contorno fica grosso e borrado.

## Clusters

- **Pinte em grupos (clusters)** de 3+ pixels da mesma cor com forma clara. Por quê: pixels soltos viram ruído e "piscam" na animação.
- **Pixel isolado só de propósito:** brilho de olho, faísca, estrela.

## Cor

- **Paleta pequena:** 3–5 tons por material, ≤ 15 cores visíveis por sprite (limite do GBA: paleta de 16 com a transparente). Reaproveite tons entre materiais (o tom escuro do couro pode ser o escuro da madeira).
- **Rampa = escuro → claro com desvio de matiz.** Sombra puxa para o frio (azul/roxo), luz para o quente (amarelo/laranja). Valores de partida no OKLCh da ferramenta: degrau de luminosidade ΔL 8–15 entre tons; matiz girando 10–30° ao longo da rampa; saturação maior no meio e menor nas pontas. Por quê: escurecer só com preto (ou clarear só com branco) deixa a cor lamacenta.
- **Sombra não é preto.** O tom mais escuro de uma rampa ainda tem matiz.
- **Cor saturada só em acento** (olho, joia, magia). Por quê: saturação em tudo vira barulho.
- **Fundo conta:** o sprite precisa ler sobre o fundo real do jogo. A folha da ferramenta mostra escuro e claro.

## Luz e sombreado

- **Uma luz só, sempre igual** (padrão: cima-esquerda, um pouco à frente). Por quê: luz trocada entre partes destrói o volume.
- **Sombreado descreve a forma**, não acompanha o contorno. Evite **pillow shading** (escuro na borda inteira, claro no centro). Por quê: parece almofada, sem luz.
- **Terminador nítido:** a passagem luz→sombra é uma linha decidida, com no máximo 1 tom de transição.
- **Sem faixas (banding):** duas corridas de tons vizinhos com pontas alinhadas fazem um "degrau" falso. Desencontre as pontas. A ferramenta acusa.
- **Brilho especular** só em material duro (metal, vidro, olho), 1–3 pixels.
- **Luz de ambiente/reflexo** (rim light) em 1 px do lado da sombra deixa o volume redondo; use com cuidado.

## Contorno

- **Escolha um tipo e mantenha no conjunto:**
  - **Preto/escuro único:** máximo contraste, lê em qualquer fundo. Bom para personagem de jogo em cenário variado.
  - **Sel-out (contorno seletivo):** o contorno é um tom mais escuro do material que ele envolve, mais escuro no lado da sombra e mais claro (ou ausente) no lado da luz. Visual mais macio, estilo GBA tardio. Teste no fundo mais escuro possível.
- **Contorno escurece contra o fundo e contra o objeto.** Se some em algum fundo, escureça ali.
- **Linhas internas** com o tom um pouco mais escuro da área, não preto. Linha interna pode ser quebrada (só perto da sombra); o olho completa.
- **Entre duas partes:** a linha tem a cor da parte mais próxima do observador.
- **Sem contorno embaixo onde toca o chão**, ou use a sombra no chão. Por quê: contorno preto na base faz o sprite flutuar.

## Anti-aliasing (AA) manual

- **Pouco e só por dentro.** AA na borda externa vira halo em outro fundo. Em sprite ≤ 16 px quase sempre dispensa.
- **Tom do AA pela luminosidade percebida**, não média RGB: o pixel de AA fica no meio do caminho em L entre as duas cores.
- **Degrau longo pede AA mais longo:** 2–3 pixels em degrade no segmento, não um pixel solto em cada degrau.
- **Linha interna quebrada** às vezes substitui AA sem cor nova.

## Pontilhado (dithering)

- **Pouco e com função dupla** (degradê + textura: pedra, tecido grosso, céu). Em superfície lisa fica feio.
- **Padrão xadrez 50%** entre dois tons vizinhos de uma rampa; nunca entre cores distantes.
- **Em sprite animado pontilhado pisca.** Evite em personagens; use em cenário.

## Tiles

- **Teste repetido 3×3** (a borda tem que encaixar). Ruído determinístico (hash por x,y), nunca aleatório por quadro.
- **Detalhe do tile mais calmo que o personagem** (menos contraste, menos saturação). Por quê: o personagem tem que saltar do fundo.

## Nível GBA (rodada 2 da pesquisa)

Regras concretas dos tutoriais de retrato de Fire Emblem (GBA) e do Pixelblog (Slynyrd). Use quando "correto" não basta e o sprite precisa ficar rico.

**Tamanho e tons andam juntos** (é o que mais limita a riqueza):

| Tela | Tons por material | Olho | Contorno |
| --- | --- | --- | --- |
| 16 px | 2 (base + sombra) | 1×1 ou 1×2 | preto/escuro simples |
| 24–32 px | 3 (luz + base + sombra) | 2×2 com 1 px de brilho | sel-out começa a valer |
| 48 px | 3–4 | 3×3 com pupila/íris/pálpebra | sel-out + AA |
| 64 px+ | 4–5 | completo | idem |

- **Personagem com cara e detalhe pede 32×32.** Em 16×24 dá para ficar correto, não rico.
- **Paleta GBA de retrato:** 16 cores com transparente e contorno; **5 tons de pele** é o padrão; 3 materiais × 3 tons como base; materiais muito escuros (cabelo preto) usam 2 tons + o contorno como terceiro.
- **O contorno é a cor mais escura do sprite.** Nada mais escuro que ele (a ferramenta acusa).
- **Rampa no estilo Slynyrd:** comece pelo tom do meio (o mais saturado), gire o matiz ~20° por degrau (máximo), luminosidade subindo sempre sem tocar 0 nem 100, saturação no pico no meio e caindo nas pontas. Use `px.mjs ramp <#base>`.
- **Para onde gira o matiz:** sombras vão para o **roxo**; amarelo e laranja escurecem passando por laranja → vermelho; verde e azul escurecem por azul-petróleo → azul. Luzes se afastam do roxo.
- **Rampas compartilham tons:** o escuro do cabelo pode ser o do couro; louro pode pegar as sombras da pele.
- **Sombreado quase binário:** cada forma tem o tom principal no lado da luz e o segundo no da sombra, sem degradê. **Leve o tom principal até a borda do lado iluminado** (é o que mata o pillow shading). Dentro da sombra, tudo desce um tom.
- **Sombra projetada** sob saliências (franja na testa, cabelo na nuca, gola, cachecol no peito): um tom abaixo, faixa de 1 px.
- **Linhas e curvas com só dois comprimentos de degrau**, que diferem em 1 (2-1-2-1 ou 3-2-3-2). Espada e acabamento retos ficam melhor com uma curva mínima.
- **AA é a técnica que mais pesa nesse estilo:** 1–2 px por canto, nunca mais; tom mais escuro "puxa" a borda para dentro (molda a curva sem mexer no contorno). AA que copia o degrau do contorno = faixa; tire pixels.
- **Cabelo:** curvas por degraus na silhueta de cima, **mechas sombreadas como triângulos**, **ponta de mecha com 1 px**, linha escura entre mechas, não fio por fio (fio é mais fino que um pixel).
- **Sel-out em 4 passos:** (1) contorno escuro em volta; (2) do lado da luz troque pelo tom escuro do material; (3) mantenha o escuro onde encosta no fundo do lado da sombra/embaixo; (4) opcional: 1 px de meio-tom entre contorno e corpo.
- **Materiais:** pele = sombra macia, quente, brilho sutil; metal = contraste alto, brilho de 1–2 px nítido, reflexo na sombra; pano = sombra que segue a dobra, quase sem brilho; gema = brilho quase branco e cor saturada.
- **Ordem de construção:** rosto/cabeça primeiro (é o foco e define a escala) → cabelo → pescoço e ombros → tronco → maiores detalhes (capa) → detalhes que quebram a silhueta (acabamentos).

## Fontes

Regras resumidas de: [Androidarts — Pixel art tutorial](https://www.androidarts.com/pixtut/pixelart.htm), [Pixel Parmesan — Anti-aliasing fundamentals](https://pixelparmesan.com/anti-aliasing-fundamentals-for-pixel-artists), [Lospec — Pixel art outlines, part 2](https://lospec.com/articles/pixel-art-outlines-part-2-using-color), [rh-reborn — GBA palettes](https://rh-reborn.github.io/gba-and-ds-rom-hacking-guide/palettes-and-colours.html). Rodada 2: [Slynyrd — Pixelblog 1, Color Palettes](https://www.slynyrd.com/blog/2018/1/10/pixelblog-1-color-palettes), [Slynyrd — Pixelblog 6, Light and Shadow](https://www.slynyrd.com/blog/2018/6/15/pixelblog-6-light-and-shadow), [Slynyrd — Pixelblog 22, Top Down Character Sprites](https://www.slynyrd.com/blog/2019/10/21/pixelblog-22-top-down-character-sprites), [Slynyrd — Pixelblog 55, Top Down Character Animation](https://slynyrd.com/blog/2025/3/24/pixelblog-55-top-down-character-animation), [BuskHusker — GBA Portraiting Tutorials](https://feuniverse.us/t/buskhuskers-gba-portraiting-tutorials/10927), [Pixnote — Characters](https://pixnote.net/en/learn/character), [Pixnote — Shading](https://pixnote.net/en/learn/shading). Os números de rampa (ΔL, graus de matiz) da ferramenta são valores de partida nossos, calibrados por tentativa.
