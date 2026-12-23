# Dados do jogo no banco

Itens, monstros, áreas, caminhos, magias, missões, receitas, moradores, falas, preços e textos ficam no Postgres (Neon), no esquema `jogo`. O jogo não lê o banco direto:

1. As tabelas são o **rascunho**. Mudar uma linha não afeta ninguém.
2. `select jogo.publicar('o que mudou');` confere tudo e gera um **pacote** com número de versão.
3. O jogo baixa o pacote novo de `/api/dados`, guarda no aparelho e carrega na memória. Vale na próxima abertura, ou ao voltar ao título. O APK também recebe, sem instalar de novo.
4. Sem internet, vale o último pacote baixado, ou o que veio com o jogo (`dados/pacote.js`).

## Mudar alguma coisa

Abra [maguinho.vercel.app/editor.html](https://maguinho.vercel.app/editor.html) e entre com a conta do jogo que é dona da tela.

1. Escolha a tabela e a linha, mude os campos e toque em **Salvar no rascunho**. Para criar algo parecido com o que existe, use **Duplicar**.
2. Toque em **Publicar**. A tela mostra tudo o que mudou antes de confirmar.
3. Em **Versões**, dá para voltar os jogadores a uma versão anterior.

A dona é a conta cujo nome está na variável `DONO_CONTA` do projeto na Vercel. Trocar a variável exige publicar o site de novo.

### Direto no banco

O mesmo pode ser feito no painel da Neon: em **Tables**, esquema `jogo`, mude as linhas e rode no **SQL Editor**:

```sql
select jogo.publicar('osso mais caro');
```

Se algo estiver errado, a resposta diz o quê e nada é publicado. Para desfazer uma publicação (as tabelas do rascunho não mudam):

```sql
select versao, nota, criado from jogo.pacotes order by versao desc;
select jogo.voltar(3);
```

Exemplo de item novo que o slime solta:

```sql
insert into jogo.itens (id, nome, tipo, cor, valor_venda) values ('escama', 'Escama', 'material', '#4dabf7', 12);
insert into jogo.monstro_itens (monstro, item, chance) values ('slime', 'escama', 0.2);
select jogo.publicar('escama de slime');
```

## Regras

- O **id** fica nos saves. Nunca mude nem apague um id já publicado (a publicação recusa). O nome pode mudar à vontade.
- `ordem` é a posição nas listas do jogo.
- Monstro novo usa o desenho de um que existe (`desenho`), e pode ter outra cor de partícula, tamanho, vida e golpe.
- O que depende do programa está em `jogo.codigo`: desenhos, efeitos das magias, roupas, chefes, terreno das áreas e medidas das conquistas. Para usar algo fora dessa lista, primeiro o jogo precisa ganhar o código e a linha em `jogo.codigo`. Um jogo antigo que receber um pacote assim continua com o anterior até atualizar.
- Continuam no código: as regras (como o dano é calculado), os efeitos das magias, as lutas dos chefes, as cenas e o desenho do mapa. Os cenários separados (os andares da torre, em `js/torre.js`) também: salas, portas e quais monstros ficam em cada uma.
- As guildas e as ordens (`js/ordens.js`) têm os textos e os números no banco: `jogo.famas` (níveis e desconto), `jogo.organizacoes`, `jogo.cargos` (respeito pedido e valor da vantagem) e `jogo.trabalhos` (alvo, quantidade e prêmio). O que cada vantagem faz, as conversas e os duelos ficam no código. Organização nova precisa antes da linha em `jogo.codigo`.
- O caderno do caso e as cartas (`js/caso.js`) têm tudo no banco: `jogo.conclusoes` (as duas pistas, quem confirma, a cena e o prêmio), `jogo.cartas` (quem recebe) e `jogo.carta_opcoes` (respostas, efeitos e encontros). Cada linha de fala é `quem|texto`. Os números da furtividade ficam em `FUR`, no `js/furtivo.js`.
- Quando o primeiro id novo é publicado, o save passa ao formato 5 e jogos até a v50 pedem para atualizar, porque apagariam o item novo.

## Para quem programa

- `esquema.sql`: tabelas e funções. Mudou? Escreva a alteração para um banco que já existe (`alter table ... if not exists`) e suba `ESQUEMA` em `api/_dados.js`; ela roda sozinha no primeiro pedido.
- `mudancas/<n>.json`: o que uma versão do jogo muda em dados que já estão no banco (textos, números). Mude `dados/pacote.js`, suba a `versao` dele, rode `ferramentas/gerar-mudanca.mjs` e suba `ESQUEMA` para o mesmo número. Na primeira abertura depois de publicar o site, a API insere as linhas novas e troca só os campos que ainda estão como antes (o que foi editado pela tela fica) e publica o pacote. A prévia da Vercel usa o mesmo banco e não faz isso.
- `js/dados.js`: `montaDados` traduz as linhas para as tabelas que as regras usam. Se o pacote mudar de forma que o jogo antigo não entenda, suba `DADOS_FORMATO`, `FORMATO` e o número em `jogo.publicar`.
- `editor.html` e `api/editor.js`: a tela de edição. Os campos vêm das tabelas; os nomes que aparecem estão em `CAMPOS` e `NOMES`.
- `node ferramentas/baixar-dados.mjs` traz a versão publicada para `dados/pacote.js`. Suba o `CACHE` depois.
- Testes: `testes/dados.cjs` (referências), `testes/banco.cjs` (banco, API e jogo) e `testes/editor.cjs` (tela de edição).
