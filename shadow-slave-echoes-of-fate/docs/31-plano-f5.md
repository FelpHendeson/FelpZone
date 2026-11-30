# Plano da F5 — do Adormecido ao Desperto

**Shadow Slave: Echoes of Fate — v0.5.0 | 30/11/2026 | autorização explícita do proprietário para a F5**

O proprietário autorizou a F5 completa, substituindo o bloqueio "não iniciar F5 sem aprovação". A F6 continua bloqueada. Relatório de entrega: [32](32-relatorio-f5.md).

## Fluxo
Clínica como Adormecido (preparação) → sono do solstício (travessia explícita) → **Bacia dos Sinos** no Reino dos Sonhos (cinco áreas conectadas) → Portão do **Farol Mudo** → **Gateway** → Despertar na clínica → treino com essência e segunda habilidade → conclusão do capítulo, persistida.

## Cânone verificado (compêndio *The Nightmare Spell*, Webnovel, lido em 30/11/2026)
- [C] Adormecidos não têm ligação com o Reino dos Sonhos e são levados para lá no **dia do solstício de inverno**.
- [C] Do Reino dos Sonhos só se volta pelos portais chamados **Gateways**; ao voltar pela primeira vez, a pessoa se torna **Desperta**: o núcleo sobe de Rank, o Aspecto ganha a **segunda habilidade** e ela passa a perceber e usar a **essência**.
- [C] Gateway é âncora de entrada e ponto de saída, e não deve ser confundido com Gate, a ruptura que solta criaturas no mundo real quando uma Semente de Pesadelo amadurece. **Cidadela** é uma fortaleza humana construída em volta de um Gateway conquistado.
- [C] Despertos entram no Reino em espírito, perto do Gateway em que se ancoraram; só Mestres atravessam fisicamente.
- Não confirmado: se objetos mundanos atravessam na primeira jornada. Decisão [A]: atravessam só corpo, roupa, Aspecto, Memórias e conhecimento; o inventário material fica guardado na clínica e volta no Despertar.

## Decisões de design
1. **Continuidade.** Os saves continuam com schema 1; os campos novos são opcionais. Saves de qualquer versão passam pela função `upgradeState` ao carregar. Uma trajetória encerrada pelo antigo botão "fim do MVP" (`mvpComplete`, sem morte) é reaberta como Adormecido na clínica. A morte (`playerDead`/`deathCause`) nunca é reaberta.
2. **Preparação sem espera vazia.** Na clínica, o Desperto Oren, da Diretoria de Triagem, explica o solstício. Antes dele há tempo para estudar **duas de quatro pastas**:
   - marcos acústicos;
   - bestiário da Bacia;
   - croqui da Bacia;
   - protocolo do Farol.

   Cada estudo é uma ação longa confirmada. Também é possível praticar a habilidade. Deitar no leito confirma a travessia.
3. **Travessia distinta do Pesadelo.** Na travessia não há reconstrução do passado, papel, avaliação nem relógio de colapso. O jogador chega como ele mesmo, com o próprio nome. A sequência `travessia` mostra queda sem fios e neblina. No Reino dos Sonhos a morte é real (modo Padrão) e a Crônica salva checkpoints nos abrigos.
4. **Bacia dos Sinos** (realm `sonhos`, neblina que reduz a visão de todos):

   | Área | Função |
   |---|---|
   | Baixio dos Juncos | chegada; água de chuva; raízes de junco; marco acústico |
   | Campo das Torres | abrigo elevado (descanso e checkpoint); Ilse, Adormecida ferida; prancha; marco |
   | Aqueduto de Veyr | rota alternativa, escura e estreita; Rastejante de Sal |
   | Ponte Quebrada | rota principal; vão que exige a prancha; matilha de Sineiros |
   | Portão do Farol Mudo | margem leste; portão vigiado pelo Vigia Brann; Gateway |

   **Marcos acústicos:** tocar um marco mostra a direção do próximo (onda visível, não só som), mas o barulho atrai criaturas.
5. **Bloqueios obrigatórios têm alternativas** e nenhum exige um Aspecto específico:
   - **Vão do rio:** atravessar pela ponte com a prancha ou pelo aqueduto.
   - **Portão do Farol:** entrar com a contrassenha gravada num marco, com o testemunho da Ilse viva ou com o protocolo estudado na clínica.
6. **Utilidade dos Aspectos:**
   - **Linha de Sal:** bloqueia as passagens estreitas da ponte e do aqueduto.
   - **Pegadas Frescas:** mostra a ronda da matilha, o trajeto do Rastejante e por onde a Ilse foi.
   - **Engolir o Som:** permite passar em silêncio pelas criaturas que caçam pelo som.
7. **Criaturas** (força fixa, sem escalonamento):
   - **Sineiro da Névoa** [O]: Besta Adormecida, 1 núcleo. Caça pelo som e enxerga pouco na névoa. Ao detectar uma presa, chama a matilha. Golpe em varredura com antecipação longa e visível (a cabeça de sino brilha e vibra, e o arco aparece no chão).
   - **Rastejante de Sal**: espécie já existente, agora no aqueduto.

   O Vigia Oco é apenas citado, como origem dos sinais falsos; não há confronto com ele.
8. **Gateway e Despertar.** Interagir com a âncora pede confirmação. `crossGateway` é uma transação única, protegida por flag e por fase, e é ela que promove o Rank da alma para 2. Recarregar o jogo, importar o save ou repetir o comando não promove de novo. A sequência `despertar` só apresenta o resultado.
9. **Desperto:**
   - **Essência:** reserva de 60, regenera em tempo ativo e enche no descanso.
   - **Segunda habilidade** (tecla R, botão Y ou "Desperto" no arco de toque), com o custo do catálogo:

     | Habilidade | Custo | Efeito |
     |---|---|---|
     | Ouvir a Linha | 8 | avisa quando alguém cruza a sua Linha de Sal, mesmo fora de vista |
     | Rastro Antigo | 8 | lê rastros de até 10 min |
     | Roubar a Voz | 10 | cala o som de um alvo e impede que ele chame outros; aciona o Defeito *Vozes que se Apagam*, com limiar e aviso antes |

   Antes do Despertar, essas habilidades são recusadas sem custo. Na clínica, o Oren propõe um treino prático; ao final, o capítulo é concluído e o estado fica gravado.

## Critérios de aceite
- Um save da v0.4.5, inclusive um encerrado pelo antigo "fim do MVP", continua jogável; um save com morte continua encerrado.
- A jornada completa pode ser jogada pela interface, sem atalhos de diagnóstico, em desktop e em mobile emulado.
- Os três Aspectos concluem a jornada, e cada bloqueio obrigatório tem pelo menos duas soluções que não dependem de Aspecto.
- Essência e segunda habilidade ficam bloqueadas antes do Despertar e disponíveis depois. A promoção acontece uma única vez.
- Save/load e export/import funcionam na preparação, no Reino, depois do Gateway e na conclusão. Pausa e segundo plano não avançam o jogo. O Campo de testes continua isolado.
- `npm run check`, o E2E dirigido e as capturas foram executados e registrados no relatório 32.
