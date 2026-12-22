# Dados do jogo no banco

Itens, monstros, áreas, caminhos, magias, missões, receitas, moradores, falas, preços e textos ficam no Postgres (Neon), no esquema `jogo`. O jogo não lê o banco direto:

1. As tabelas são o **rascunho**. Mudar uma linha não afeta ninguém.
2. `select jogo.publicar('o que mudou');` confere tudo e gera um **pacote** com número de versão.
3. O jogo baixa o pacote novo de `/api/dados`, guarda no aparelho e carrega na memória. Vale na próxima abertura, ou ao voltar ao título. O APK também recebe, sem instalar de novo.
4. Sem internet, vale o último pacote baixado, ou o que veio com o jogo (`dados/pacote.js`).

## Mudar alguma coisa

No painel da Neon, abra **Tables**, esquema `jogo`, mude as linhas e rode no **SQL Editor**:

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
- Continuam no código: as regras (como o dano é calculado), os efeitos das magias, as lutas dos chefes, as cenas e o desenho do mapa.
- Quando o primeiro id novo é publicado, o save passa ao formato 5 e jogos até a v50 pedem para atualizar, porque apagariam o item novo.

## Para quem programa

- `esquema.sql`: tabelas e funções. Mudou? Escreva a alteração para um banco que já existe (`alter table ... if not exists`) e suba `ESQUEMA` em `api/_dados.js`; ela roda sozinha no primeiro pedido.
- `js/dados.js`: `montaDados` traduz as linhas para as tabelas que as regras usam. Se o pacote mudar de forma que o jogo antigo não entenda, suba `DADOS_FORMATO`, `FORMATO` e o número em `jogo.publicar`.
- `node ferramentas/baixar-dados.mjs` traz a versão publicada para `dados/pacote.js`. Suba o `CACHE` depois.
- Testes: `testes/dados.cjs` (referências) e `testes/banco.cjs` (banco, API e jogo).
