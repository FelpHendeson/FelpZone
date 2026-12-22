# Testes do Maguinho

Scripts em Node que abrem o jogo num Chromium sem janela (Playwright). Não há etapa de build: o jogo é servido direto desta pasta.
Esta pasta não vai para o deploy (está no `.vercelignore`).

## Preparar (uma vez)

```
npm i -g playwright
npx playwright install chromium
```

## Rodar

Da pasta `maguinho/`:

| Comando | O que confere |
| --- | --- |
| `node testes/todos.cjs` | tudo abaixo, em sequência |
| `node testes/abertura.cjs` | abre no PC, no celular e com controle simulado; partida começa; menus, mapa e aviso de recarga |
| `node testes/saves.cjs` | saves da versão 2, 3, 4 e atual abrem e não perdem nada ao salvar de novo |
| `node testes/esquiva.cjs` | esquiva no teclado, toque e controle |
| `node testes/combate.cjs` | golpes anunciados, contato fraco, recuo e clarão ao levar dano, opções de conforto |
| `node testes/interface.cjs` | números nas barras de vida e mana, aviso de vida baixa e comparação de cajados na loja |
| `node testes/organizacao.cjs` | os arquivos do jogo (js/ e game.js) carregam em ordem, estão no cache offline e no APK; o jogo abre sem internet; limite de partículas |
| `node testes/ia.cjs` | monstros contornam paredes, alertam o grupo, morcego bate e foge, cogumelo fica no ninho, monstros e invocações se enfrentam |
| `node testes/chefes.cjs [ogro\|ladislau] [vezes]` | robô luta contra os chefes com 4 construções nas 4 dificuldades, esquivando dos golpes anunciados, e imprime a tabela (contato deve ficar abaixo de 30% do dano). `SEM_ESQUIVA=1` desliga a esquiva do robô; `FONTES=1` mostra o dano por origem |
| `node testes/economia.cjs [dificuldade]` | robô caça 3 min em cada habitat no nível certo e mede abates, experiência e ouro por minuto, tempo sem mana, vida perdida e desmaios. `SEM_ESQUIVA=1` desliga a esquiva |
| `node testes/desempenho.cjs` | quadros por segundo com a CPU 6× mais lenta, tela de celular |

## Ganchos de teste no jogo

Com `?debug` na URL o jogo expõe `window.__g` (estado, `update`, `tryCast`, `spawn`, `pause`, `setHitLog`...).
`__g.pause(true)` para o laço do jogo para os testes chamarem `__g.update(1/60)` na mão, bem mais rápido que o tempo real.
`__g.setHitLog({})` soma o dano que o mago recebe por origem (`contato`, `golpe`, `projetil`, `area`, `onda`).
