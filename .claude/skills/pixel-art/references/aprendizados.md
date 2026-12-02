# Diário de tentativas

Uma entrada por tentativa que ensinou algo. Formato: **o que**, **o que deu errado ou certo**, **regra que fica**. A mais recente no topo.

## 2026-12-02 — Protagonista original 26×40, evolução em 4 fases (`tentativas/protagonista.mjs`)

- **Pedido do dono:** o herói 32×32 da forja ficou "cringe" (cabeção, cores de brinquedo, cara de boneco de borracha). Pediu um personagem de uma novel; recusado por ser personagem protegido, feito um protagonista original do jogo no lugar.
- **O que mudou o resultado:** proporção adulta (~3,6 cabeças, 26×40), paleta escura e dessaturada, 3/4 em vez de frente, desenho por formas planas com o tom decidido à mão (`traco.mjs`) em vez de luz automática.
- **Passada 1:** braço de perto fundido no tronco, tronco quadrado, fase 3 marrom sobre marrom (pele, couro e calça viraram uma massa).
- **Passada 2:** `sombra()` projeta o braço e a perna de perto nas partes de trás; tronco mais estreito; gibão azul-escuro contra pele morena e bronze.
- **Regras que ficam:** (1) "fofo" vem de cabeça grande + cor saturada + volume redondo: para sério, cabeça ≤ 1/3,5 da altura e paleta dessaturada; (2) cada fase/roupa precisa de um material que contraste em matiz com a pele (azul/verde contra pele quente); (3) parte da frente sempre projeta 1 px de sombra na de trás; (4) arma longa na diagonal atrás do corpo dá silhueta forte de graça.

## 2026-12-02 — Herói 32×32 pela forja (`tentativas/heroi32.mjs`)

- **Pedido do dono:** o herói 16×24 ficou "simples demais". Causa: 16×24 só comporta 2 tons por material e olho de 1 px; riqueza pede 32 px (tabela em regras › Nível GBA).
- **Passada 1:** rosto sujo (sombra projetada da franja + linha interna escurecendo a pele duas vezes), franja serrilhada virou manchas, tronco em elipsoide fez anéis de luz (listras), boneco atarracado.
- **Passada 2:** linha interna só dos lados e embaixo (em cima quem manda é a sombra projetada, 1 px direto acima); tronco como cilindro vertical (luz em faixas verticais, como pano); franja com mechas de 3–4 px; pernas mais longas.
- **Passada 3:** mechas radiais a partir do topo da cabeça (22 na volta) → o cabelo deixou de ser bola lisa.
- **Regras que ficam:** (1) tronco/braço/perna = cilindro, não elipsoide; (2) nunca duas regras escurecendo o mesmo pixel; (3) cabelo sem mechas parece capacete ou bola, em qualquer tamanho; (4) o lado da sombra do rosto com 2 tons escuros fica pesado: no máximo 1 coluna do tom mais escuro.

## 2026-12-02 — Herói 16×24 parado (lab Geral 01, `tentativas/heroi-v1..v3`)

- **v1:** lia como pessoa, mas o tronco era um bloco azul (braços invisíveis) e o cabelo um capacete liso. Respirar descendo o corpo todo trocou 99 pixels: pesado demais.
- **v2:** braços separados do tronco por uma linha do tom escuro do próprio material no lado da luz e contorno no lado da sombra; mãos de 2 px acima do cinto; topete de 2 px e mecha solta quebram a silhueta. A ferramenta pegou pernas coladas (contorno duplo entre elas).
- **v3:** uma linha de contorno só entre as pernas e sem os cantos da base. Zero avisos.
- **Regras que ficam:** (1) braço em personagem pequeno = 2 px de largura, separado por tom escuro, não por preto dos dois lados; (2) respiração: só cabeça e ombros descem 1 px (~67 px trocados), pernas paradas; (3) cabelo precisa de 1–2 pontas fora do oval para não virar capacete; (4) a rampa de pele `#8e4f44 → #d18e68 → #f4c9a0` (matiz 31→50→65) funciona bem; o azul `#253366 → #3e64b0 → #79aee0` também.
- **Ferramenta:** o 8× precisa de fundo médio (o contorno escuro sumia no fundo escuro); pixel de sombra colado em outro tom da mesma rampa não é órfão.

## 2026-12-02 — Atadura (ícone 16×16, lab Geral 01)

- **Errado:** primeira versão era um retângulo bege com cruz vermelha: leu como placa/cartaz, não como atadura.
- **Melhorou:** refeita como rolo de lado (espiral na ponta + tira solta). Lê como rolo, mas a espiral em 16 px ficou parecendo letra "e".
- **Regra:** objeto pequeno precisa do traço que só ele tem, desenhado grande. Espiral em ≤ 16 px vira letra; prefira 1 anel + sombra interna.

## 2026-11 — Rastejante (criatura do Echoes of Fate)

- **Errado:** 1ª versão parecia caixote; 2ª, bola listrada (listras paralelas = banding).
- **Certo:** carapaça larga e baixa com juntas escuras e espinha, olhos vermelhos saturados como único acento, perna articulada clara contrastando com o corpo.
- **Regra:** criatura lê pela silhueta das patas e pela cor do olho; listras de segmentos precisam variar de largura.

## 2026-11 — Números de dano (Echoes of Fate)

- **Certo:** fonte 3×5 com contorno escuro e linha de baixo sombreada lê bem sobre qualquer fundo em 2×.
- **Errado:** arredondar a posição a cada quadro travou o movimento de subida.
- **Regra:** arredonde só na hora de desenhar a câmera/sprite, nunca o estado de movimento.

## 2026-11 — Água com margens (Echoes of Fate)

- **Certo:** máscara de 4 bits (N/L/S/O) escolhe a margem; 2 quadros de onda a 520 ms deslocando 1 px bastam para parecer viva.
- **Regra:** tile animado: 2 quadros, deslocamento de 1 px, ruído por hash fixo (não por quadro).
