# 5. Sistemas do Jogo

## Personagem
- Nome, país fictício, ano de nascimento fictício, 5 atributos (0 a 100), dinheiro, flags, relações, carreira atual, histórico.
- Atributos iniciais sorteados com faixa 30 a 80, com 1 traço positivo e 1 negativo.

## Estágios
Bebê (0-2), criança (3-11), adolescente (12-17), adulto (18-64), idoso (65+). Cada estágio libera categorias de eventos e ações.

## Escola (M2)
Etapas: fundamental, médio, superior opcional. Desempenho depende de inteligência e escolhas. Notas viram uma flag de formação que abre carreiras.

## Carreira e dinheiro (M2)
- Carreiras em arquivo de dados: id, nome, requisito de formação, salário base por nível, eventos próprios.
- Promoção e demissão por desempenho e eventos.
- Custos anuais simples (moradia, vida). Dinheiro negativo gera eventos de aperto.

## Relacionamentos (M2)
- Família (sorteada no nascimento), amigos, parceiro(a), filhos.
- Cada pessoa: nome, papel, valor de relação 0 a 100, 1 traço.
- Eventos podem pedir relação mínima com alguém.

## Morte e finais
- Morte por evento, doença, acidente ou velhice (probabilidade cresce com idade e cai com saúde).
- Tela final: resumo (idade, causa, patrimônio, momentos marcantes) e uma frase final ácida.

## Conquistas (M4)
Lista simples em dados, desbloqueadas por flags e marcos. Guardadas no save global (fora da vida atual).

## Ideias para depois, não implementar sem aprovação
Eventos sazonais, desafios diários, cosméticos, modo história com mundo do FelpZone.
