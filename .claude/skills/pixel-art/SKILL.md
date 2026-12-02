---
name: pixel-art
description: Desenhar, revisar e animar sprites de pixel art como código (grade de texto + paleta), no estilo de jogos de GBA/SNES. Use sempre que for criar ou corrigir um sprite, ícone, tile, efeito ou animação em pixel art, em qualquer projeto do FelpZone (labs, Echoes of Fate, Basilis), ou quando o usuário pedir sprites. Traz regras de forma, cor e animação, uma ferramenta que renderiza e aponta problemas, e o diário do que já funcionou ou falhou.
---

# Pixel art como código

Sprites são desenhados como **grade de texto** (uma letra por pixel) com **paleta por letra**, renderizados e revisados em ciclos. Sem IA de imagem e sem assets externos: a qualidade vem de regras + revisão visual. Esta skill é construída por tentativa e erro: toda lição nova vai para `references/aprendizados.md`.

## Fluxo (siga na ordem)

1. **Briefing em uma linha:** o que é, tamanho (16×16 ícone/tile, 16×24 ou 24×32 personagem, 32×32+ chefe), vista (frente, 3/4 de cima, lado), fundo onde vai aparecer, direção da luz (padrão: cima-esquerda).
2. **Paleta primeiro.** Monte as rampas antes de desenhar (ver `references/regras.md` › Cor). 3–5 tons por material, desvio de matiz, ≤ 15 cores visíveis por sprite. Declare `ramps` no JSON.
3. **Silhueta.** Desenhe só a forma com uma cor. Ela tem que dizer o que é em 1× sem nenhum detalhe. Se não disser, mude a pose/proporção, não acrescente detalhe.
4. **Volumes grandes:** luz, sombra própria e terminador com a cor base, em blocos (clusters). Nada de detalhe ainda.
5. **Contorno:** escolha o tipo (ver regras › Contorno). Limpe degraus: linhas com segmentos regulares, sem cantos em L, sem blocos 2×2 de contorno.
6. **Detalhe e acento:** só onde o olho deve ir (rosto, arma, ponto de magia). Brilho especular com moderação.
7. **Revisar com a ferramenta** (abaixo) e **olhar a imagem** com Read. Corrija os avisos ou justifique-os. Repita até a folha parecer boa em 1× e 2×.
8. **Animar** só depois do quadro-chave aprovado (ver `references/animacao.md`).
9. **Registrar a lição** em `references/aprendizados.md` se algo falhou ou funcionou de um jeito não óbvio.

## Ferramenta

```bash
node .claude/skills/pixel-art/scripts/px.mjs check  sprite.json   # problemas com nome e posição
node .claude/skills/pixel-art/scripts/px.mjs render sprite.json   # folha PNG ao lado do JSON
```

Formato do JSON (letras livres; `.` e espaço são transparentes):

```json
{ "name": "pocao",
  "palette": { "o": "#2a1d2e", "r": "#c0392b", "R": "#7b1f24" },
  "outline": ["o"],
  "ramps": [["R", "r"]],
  "frames": [{ "name": "parado", "ms": 400, "rows": ["....", ".oo.", "orRo", ".oo."] }] }
```

A folha mostra cada quadro em: **1× fundo escuro · 2× escuro · 2× claro · silhueta · 8× com grade**, e o ciclo inteiro em 3× na última linha. Leia a folha **sempre** (Read no PNG); a ferramenta não vê estética, só erros mecânicos:

| Verificação | O que pega |
| --- | --- |
| tamanho e paleta | linhas tortas, quadros de tamanho diferente, letra sem cor, cor sem uso, cores quase iguais, > 15 cores |
| órfãos | pixels sem vizinho da mesma cor (ruído) |
| contorno | blocos 2×2 ("doubles") e cantos em L removíveis |
| faixas | corridas de mesmo comprimento alinhadas entre tons da mesma rampa (banding, pillow shading) |
| contraste | cores vizinhas que viram uma só em 1× |
| rampas | degrau de luminosidade pequeno, rampa sem desvio de matiz (usa OKLCh) |
| animação | pixels trocados entre quadros (0 = quadro repetido, alto demais = pulo) e duração do ciclo |

### Rampas e forja

- `node .claude/skills/pixel-art/scripts/px.mjs ramp '#d89a6e' 5` — gera uma rampa a partir do tom do meio (sombra gira para o roxo, luz para o amarelo, saturação no pico no meio). Use em vez de escolher cores no olho.
- `scripts/forja.mjs` — **bloco 3D simples → grade**: monte o sprite com elipsoides, cilindros e polígonos em ordem de trás para a frente; ela aplica luz quase binária, sombra projetada de 1 px, linha interna entre partes, mechas radiais no cabelo e contorno seletivo. O resultado é o **ponto de partida**: retoque olhos, boca, mechas e brilhos com `marca(x, y, letra)` e revise com `px.mjs`. Exemplo completo: `labs/geral/01-sprites/tentativas/heroi32.mjs`.
- `scripts/traco.mjs` — **desenho por formas planas, sem luz automática**: `poli` (forma cheia), `lado` (faixa de luz ou sombra num lado da forma), `sombra` (sombra projetada de uma parte da frente na de trás), `linha`, `carimbo` (grade colada) e `contornar` (contorno com sel-out). Você decide cada tom; resultado mais limpo e menos "boneco de borracha" que a forja. Exemplo: `labs/geral/01-sprites/tentativas/protagonista.mjs`.
- Use a forja para personagens e criaturas de 24 px ou mais; ícones e tiles pequenos saem melhores direto na grade à mão.

## Referências (carregue só a que precisa)

- `references/regras.md` — **criar**: forma, linha, cor, contorno, sombreado, AA, pontilhado, leitura.
- `references/animacao.md` — **animar**: quadros e tempos por ação, antecipação, smear, sub-pixel, impacto.
- `references/diagnostico.md` — **corrigir**: sintoma → causa → conserto.
- `references/aprendizados.md` — **diário** das tentativas: leia antes de começar um sprite de um tipo já tentado.

## Onde usar no FelpZone

- Labs: `labs/geral/01-sprites/` é a bancada de testes (sprites em `sprites.ts`, mesmo formato de grade).
- Echoes of Fate: arte em `shadow-slave-echoes-of-fate/packages/visual/src/pixel/` (16 px de arte = 32 unidades de mundo). Regras do projeto valem: arte original, procedural, sem assets externos, engine intocada.
- Nunca copiar sprites de jogos existentes; inspiração de estilo (GBA, SNES) é permitida, cópia de personagens/arte não.
