# Regras para animar

Desenhe primeiro os **quadros-chave** (poses extremas), aprove-os parados, depois os intermediários. Poucos quadros bons valem mais que muitos fracos.

## Quadros e tempos de partida

Jogo a 60 fps; a animação não precisa ter 60 quadros. Valores em ms por quadro.

| Ação | Quadros | Tempo por quadro | Notas |
| --- | --- | --- | --- |
| Parado (respirar) | 2–4 | 300–500 | corpo sobe/desce 1 px; acessório (capa, cabelo) atrasa 1 quadro |
| Andar | 4–6 | 100–150 | contato um pouco mais longo (~120); no contato o corpo desce 1 px, na passagem sobe 1 px |
| Correr | 6–8 | 60–100 | inclinação para frente; tecido em quadros mais rápidos que as pernas |
| Ataque | 4–6 | variável | ver abaixo |
| Dano | 2–3 | pose de recuo ~100, depois 1–2 de volta | quadro branco ou piscando 1–2 quadros (palpite nosso, sem fonte) |
| Morte | 4–6 | 80–120, último quadro parado | (palpite nosso, sem fonte) |

## Ataque: o ritmo é tudo

Espaçamento desigual: **lento na preparação, rapidíssimo no golpe, parado no impacto, lento na volta.**

Receita de 5 quadros (ms): **antecipação 80–170 (segurar a pose pronta) · lançamento 30–50 (smear) · impacto 120–200 (segurar) · continuação 100 · volta 120.**

Referência de GBA (Fire Emblem, convertido de quadros a 60 fps): preparação com seguradas curtas (~50 ms cada), **pose pronta segurada ~170 ms**, golpe em 1–2 quadros de ~17–33 ms, contato segurado ≥ 130 ms.

- **Antecipação obrigatória:** um quadro de contramovimento (recua antes de avançar). Sem ela o golpe "teletransporta".
- **Smear no quadro rápido:** uma pose esticada/borrada que desenha o caminho (arco da arma vira faixa), 1–2 quadros, sem contorno nítido. Só na parte rápida; na volta lenta não.
- **Impacto segurado** (hitstop): o quadro de contato fica parado mais tempo; faísca de 2 quadros e poeira de 3 são efeitos à parte.
- **Ultrapassar e voltar:** a pose final passa 1 px do lugar e volta (dá peso).

## Movimento secundário

- Tecido, cabelo, ombreiras e caudas **reagem 1 quadro depois** do corpo e assentam devagar.
- Em corrida, o tecido pode mudar a cada quadro mesmo quando as pernas seguram: lê como passo pesado.

## Esticar e achatar em baixa resolução

- Sprite de ~14 px de altura: no agachamento 12–13 px e 1 px mais largo; no impulso 15–16 px e 1 px mais estreito. O volume se mantém.

## Sub-pixel (movimento de meio pixel)

Pixel não fica entre duas casas. Para andar "meio pixel": no quadro intermediário pinte as duas casas com um tom intermediário (o pixel fica "largo"), no seguinte ele já está na casa nova. Faça por região de cor, tirando e pondo pixels de borda aos poucos. Bom para respiração, olhos, cabelo; mantenha contorno e detalhes-chave nítidos.

## Consistência entre quadros

- **Volume constante:** conte os pixels da cabeça/torso entre quadros; variação grande = sprite "fervendo".
- **Pixels órfãos e pontilhado piscam** em animação: limpe antes de animar.
- A ferramenta mostra os pixels trocados entre quadros: 0 = quadro repetido (corte ou segure com `ms`); um salto muito maior que os outros = pulo na animação.

## Fontes

[Sprite-AI — Animation principles](https://www.sprite-ai.art/guides/animation-principles) (números de partida), [Lost Worlds — Fire Emblem animation](https://lost-worlds.neocities.org/blog/2024/10/20/fire-emblem-animation/) (tempos reais de GBA), [Tiny Warrior Games — Sub-pixel animation](https://tinywarriorgames.com/?p=434), [Wikipedia — Smear frame](https://en.wikipedia.org/wiki/Smear_frame).
