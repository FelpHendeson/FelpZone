# Testes do Maguinho

Scripts em Node que abrem o jogo num Chromium sem janela (Playwright). Não há etapa de build: o jogo é servido direto desta pasta.
Esta pasta não vai para o deploy (está no `.vercelignore`).

## Preparar (uma vez)

```
npm i -g playwright
npx playwright install chromium
```

Os testes `nuvem`, `banco`, `mudancas` e `editor` precisam de um Postgres local só para testes (sem ele, são pulados; o `banco`, o `mudancas` e o `editor` apagam e recriam o esquema `jogo`, então não rode dois deles juntos). Rode `npm ci` na pasta `maguinho/` e aponte o banco:

```
TESTE_DATABASE_URL=postgres://usuario:senha@127.0.0.1/banco node testes/nuvem.cjs
```

## No GitHub

Todos os testes, menos o de desempenho (a máquina do GitHub varia demais), rodam a cada push que mexe no jogo
(`.github/workflows/maguinho-testes.yml`). O APK só é gerado e publicado se eles passarem. A Vercel publica a main
mesmo se eles falharem, então confira o resultado no pull request antes de mesclar.

## Rodar

Da pasta `maguinho/`:

| Comando | O que confere |
| --- | --- |
| `node testes/todos.cjs` | tudo abaixo, em sequência |
| `node testes/abertura.cjs` | abre no PC, no celular e com controle simulado; partida começa; menus, mapa e aviso de recarga |
| `node testes/dados.cjs` | todo item, monstro, missão, receita e morador citado existe; nenhum código repetido; ouro e bolsa só mudam por `paga`, `ganha`, `addItem` e `tiraItem` |
| `node testes/banco.cjs` | dados do jogo no banco (`banco/LEIAME.md`): criar, publicar, recusar o que está errado e voltar atrás; o jogo baixa, usa sem internet, recusa pacote ruim e não perde item que ainda não conhece |
| `node testes/mudancas.cjs` | os textos e números novos que vêm com uma versão do jogo (`banco/mudancas/`) chegam ao banco que já existe sem apagar o que foi editado pela tela, e a prévia da Vercel não mexe no banco |
| `node testes/editor.cjs` | tela de edição dos dados: só o dono entra; salvar sem mexer não muda nada; criar, duplicar, publicar, descartar e voltar atrás |
| `node testes/versao.cjs` | a versão do cache (`CACHE` no `sw.js`) subiu se algum arquivo do jogo mudou, e é igual à `VERSAO` de `js/erros.js` |
| `node testes/falhas.cjs` | erro passageiro não para a partida; erro que se repete salva e mostra o aviso; "Jogo salvo" só aparece se salvou; a falha é enviada sem dados da conta |
| `node testes/nuvem.cjs` | contas e saves na nuvem com a API de verdade: dois aparelhos, rede lenta, conflito, relógio errado, formato mais novo e apagar com falha; código de recuperação, limites, validade do login e registro de falhas |
| `node testes/saves.cjs` | saves da versão 2, 3, 4 e atual abrem e não perdem nada ao salvar de novo; save de versão mais nova pede atualização; save ilegível abre pela cópia |
| `node testes/esquiva.cjs` | esquiva no teclado, toque e controle |
| `node testes/combate.cjs` | golpes anunciados, contato fraco, recuo e clarão ao levar dano, opções de conforto |
| `node testes/magias.cjs` | ataque básico de cada elemento, círculos, esquiva do 3º círculo, equilíbrio de dano, tela de escolha e save antigo |
| `node testes/ramos.cjs` | ramificações das magias (efeito, equilíbrio, custo, save) e reações entre fogo, gelo e raio |
| `node testes/circulos.cjs` | prova para romper o círculo, 5º círculo e as magias dele |
| `node testes/torre.cjs` | a torre por dentro: carregamento, salas alcançáveis, portas, baús, enigma, jardim, chefe do subsolo, base, desmaio e save |
| `node testes/ordens.cjs` | os caminhos: fama, respeito, cargos, trabalhos, os quatro encontros com todas as respostas, duelo, fim de jogo, emboscadas, trégua e save |
| `node testes/lugares.cjs` | vila e mata como dois cenários: os quatro portões, quem fica ativo em cada lado, câmera, monstros guardados, interiores, torre e desmaio |
| `node testes/furtivo.cjs` | furtividade: abaixar, suspeita por visão e barulho, capim, noite e tocha, golpe de surpresa, pedra, furto e controles |
| `node testes/caso.cjs` | caderno do caso (escutar portas, ligar pistas, confirmar) e cartas (condições, respostas, encontros e emboscadas) |
| `node testes/anima.cjs` | desenhos e animações (rosto igual nos passos, pernas alternadas, mago e monstros com passo próprio, medidas de luta iguais, construções no lugar, poses do golpe, respirar, piscar, morte e desmaio) |
| `node testes/classes.cjs` | classes: troca na vila, constelação guardada por classe, recurso e ataque de cada uma, as 16 habilidades e equilíbrio com o mago (`LUTA=1` põe um robô para lutar) |
| `node testes/interface.cjs` | números nas barras de vida e mana, aviso de vida baixa e comparação de cajados na loja |
| `node testes/organizacao.cjs` | os arquivos do jogo (js/ e game.js) carregam em ordem, estão no cache offline e no APK; o jogo abre sem internet; a API nunca vem do cache; limite de partículas |
| `node testes/ia.cjs` | monstros contornam paredes, alertam o grupo, morcego bate e foge, cogumelo fica no ninho, monstros e invocações se enfrentam |
| `node testes/chefes.cjs [ogro\|ladislau] [vezes]` | robô luta contra os chefes com 4 construções nas 4 dificuldades, esquivando dos golpes anunciados, e imprime a tabela (contato deve ficar abaixo de 30% do dano). `SEM_ESQUIVA=1` desliga a esquiva do robô; `FONTES=1` mostra o dano por origem |
| `node testes/economia.cjs [dificuldade]` | robô caça 3 min em cada habitat no nível certo e mede abates, experiência e ouro por minuto, tempo sem mana, vida perdida e desmaios. `SEM_ESQUIVA=1` desliga a esquiva |
| `node testes/desempenho.cjs` | quadros por segundo com a CPU 6× mais lenta, tela de celular |

## Ganchos de teste no jogo

Com `?debug` na URL o jogo expõe `window.__g` (estado, `update`, `tryCast`, `spawn`, `pause`, `setHitLog`...).
`__g.pause(true)` para o laço do jogo para os testes chamarem `__g.update(1/60)` na mão, bem mais rápido que o tempo real.
`__g.setHitLog({})` soma o dano que o mago recebe por origem (`contato`, `golpe`, `projetil`, `area`, `onda`).

## Falhas registradas

O jogo avisa sozinho as falhas em `/api/erros`. O GET desse endereço lista onde, em que versão e quantas vezes cada uma
aconteceu. A mensagem e a pilha ficam na tabela `erros` do banco e, na primeira vez, no log da Vercel (`Falha no jogo`).
