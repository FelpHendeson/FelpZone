# Narrative Design Document

**Shadow Slave: Echoes of Fate — v0.3 | 29/11/2026 | Action RPG multiplataforma**

## Campanha original: O silêncio das torres
Ato I — sobrevivente: infecção e prova da Vigília Partida. Ato II — exílio: primeira jornada na Bacia e acesso a um Gateway. Ato III — coorte: expedições, alianças e crise do Farol. Ato IV — sucessão: descobrir registros de Veyr e decidir se os refúgios devem obedecer a um único comando. Ato V — domínio: política, autoridade e dilemas da ascensão. Atos posteriores são propostas, não scripts implementados.

## Primeiro Pesadelo: A Vigília Partida (O)
Você desperta como ajudante de manutenção de um refúgio isolado. A cisterna esvazia; uma evacuação é anunciada, mas alguém selou o portão. Uma criatura caça ao som. Conflito central: romper a situação de cerco e definir o destino do refúgio antes do colapso.
NPCs: Iara, responsável pela água (quer evacuar); Neral, capitão (quer manter muralhas); Tovin, aprendiz (esconde a chave); Sela, refugiada (conhece canal antigo). Todos possuem motivos e podem morrer.
Pistas: livro de distribuição, marca de ferramenta na trava, pegadas perto do canal, registro de toques. Relógio: minuto de cenário 6 patrulha, 12 água crítica, 18 ataque, 24 ruptura estrutural; 1 minuto de cenário = 30 segundos ativos (proposta). Intervenções podem cancelar/reagendar eventos; pausa não conta.
Resoluções: abrir rota de evacuação pela cisterna com evidências; organizar resistência e derrotar/afastar criatura; negociar rendição de comando e abrir portão com distração. Cada estratégia demanda recursos e escolhas. Sobrevivência sem resolver o cerco não conclui a prova. Morte encerra.

## Avaliação (A)
Registrar resolução, sobreviventes, risco enfrentado, adaptação, evidências, promessas e recursos. Nota = 35% objetivo + 20% adaptação + 15% risco + 15% impacto + 15% descoberta, cada dimensão normalizada. Não confundir nota com mérito moral; nenhuma morte dá bônus automático. Afinidades derivadas do histórico, não de texto livre.
Exemplo de diálogo original: Iara: “A água acaba antes do amanhecer. Se você pretende esperar ordens, escolha onde quer ser enterrado.” Respostas livres são mapeadas a intenções válidas; confirmação antes de ato irreversível.
NAR-01: eventos com precondições e efeitos; NAR-02: objetivo verificável; NAR-03: narrativa não altera fatos; NAR-04: avaliação reproduzível. Aceite: três caminhos de solução, um fracasso, retorno único.

## Primeiro Pesadelo: entrada, saída e avaliação — F4.5
**Referências primárias verificadas** (Webnovel, Guiltythree): cap. 23 *Dreams and Nightmares* — personagens suspeitam que as ilusões dos Pesadelos sejam réplicas de eventos passados reconstruídos "das profundezas do tempo"; Sunny lembra que o tempo parecia correr ao contrário no início do seu Pesadelo e se pergunta como as coisas terminariam sem ele. Cap. 15 *Shadow Slave* — após a prova, um espaço entre sonho e realidade (vazio estrelado tecido por fios prateados); o Feitiço anuncia o fim da prova, faz um relato curto em terceira pessoa, lista feitos e dá a avaliação final (a palavra usada é *glorious*), e só então vêm dádiva, Nome Verdadeiro e Aspecto. Compêndio *The Nightmare Spell* — conflitos centrais "believed to be" reconstruções da história antiga do Reino dos Sonhos. Detalhes e limites das fontes em [20](20-fontes.md#fontes-primárias-verificadas--f45).

**Entrada [O sobre C]:** sequência pulável — "Primeiro Pesadelo" → reconstrução com o tempo em reverso (anos regredindo até "esta noite", poeira subindo, mundo saindo do sépia) → o lugar e a noite histórica → pistas do papel (cano, argolas das bombas, ninguém sabe o seu nome) → transição explícita "Assumir o controle". Mundo pausado durante toda a sequência (modal `sequence: 'entrada'`): sem dano, sem relógio; recarregar reapresenta a sequência do começo. Movimento reduzido: quadros estáticos com avanço manual.

**Saída [O sobre C]:** fase de avaliação apresentada como espaço intermediário (vazio estrelado com fios, arte procedural original): fim da prova → "o Feitiço avalia" → relato breve → feitos (desvios) → avaliação final → dádiva (Rank, Aspecto, habilidade, Defeito, atributos, estilhaços) → "Acordar na clínica". Números ficam numa seção recolhida de desenvolvimento. A avaliação é calculada uma única vez em `finishNightmare`; pular, fechar ou recarregar não duplica nada.

**Avaliação pelo desvio do curso esperado [A]:**
- Curso histórico esperado sem o jogador: o portão continua selado, ninguém descobre quem o selou, a água acaba (min 12), o caçador da cisterna sai (min 18), a passagem desaba (min 24) e a vigília cai no minuto 30 — ninguém sai.
- Desvios (fatos da partida, pesos fixos): cerco rompido 3; cada pessoa viva 1,5 (máx. 6); verdade do selo devolvida a quem o ordenou 1; caçador abatido ou afugentado 1; resolvido antes da crise da água 0,5; promessas cumpridas 0,5 cada (máx. 1). Máximo 12,5.
- Veredito: comum < 4,5 ≤ notável < 7,5 ≤ excelente < 10,5 ≤ gloriosa. Salvar todos + resolver = 9 (excelente); matar o monstro e resolver = 4 (comum): nenhuma ação isolada dá a nota máxima.
- Nada conta repetição de golpes, esquivas, conversas ou tempo exposto ao perigo (teste dedicado). O atributo "Esquivo" agora exige 3 golpes realmente evitados por esquiva, não 10 esquivas quaisquer.
- Relação com Aspecto: o veredito **não** decide o Rank do Aspecto nem concede recompensas excepcionais; o Aspecto continua vindo das afinidades do que foi feito (ASP-01) com a distribuição BAL-03. No cap. 15, Sunny apenas *acredita* que uma boa avaliação melhora suas chances de evolução — não há mecanismo confirmado. Decisão pendente do proprietário.
- Termos: só *glorious* está confirmado em fonte primária (cap. 15). "Comum", "notável" e "excelente" são rótulos deste jogo; wikis de fãs citam *excellent* no cap. 743, mas o texto primário estava bloqueado na consulta — não tratado como cânone.

## Integração action
Pistas em objetos físicos, interação por proximidade, NPCs se deslocam e criatura percebe ruído/visão. Diálogo e inspeção detalhada pausam. Fuga não reinicia cenário. Avaliação por consequências simuladas, não velocidade de leitura ou dispositivo.

[Índice](../README.md) · [Fontes e decisões](20-fontes.md)

## F5.1 — revisão da Vigília e das vozes
Pedido do proprietário em 30/11/2026: corrigir rigidez de controle/diálogo e dar mais trama, lugares e consequências ao Primeiro Pesadelo. Revisão do capítulo existente, sem iniciar F6. Novas provas começam com a Casa das Bombas, ao sul do corredor: duas Crias de Sal, bancada com pé-de-cabra, livro de serviço e comporta que pode ser fechada em 3 s ruidosos. Reparar retém a água, fornece um cantil e evita a crise do minuto 12; Iara reconhece o reparo. O livro é uma evidência alternativa para a evacuação. Nem reparar nem matar crias é obrigatório para todas as resoluções.
Romper o cerco abre a Estrada sob a Muralha, com quem ainda estava vivo, água e ataduras. A travessia do refúgio até a estrada é elidida; o jogador retoma o controle para conversar e seguir ao marco leste. Nenhum morto retorna. A avaliação só começa ao confirmar a partida no marco. O relógio do cerco para; ferimentos e necessidades continuam. Saves que já estavam no Pesadelo antes desta revisão conservam o percurso e a resolução antigos.
Direção de escrita: personagens falam do que veem, querem ou evitam; gestos pontuais, respostas concretas e vozes distintas. Iara controla água, Neral teme repetir uma perda, Tovin teme ser culpado, Sela negocia confiança. A estrada reconhece reparo, rendição e promessa. Dalva acolhe o retorno; Oren orienta sem recitar controles; Ilse pede que o jogador respeite sua perna; Brann tem um motivo para desconfiar. Textos locais e originais, sem LLM em runtime. Conhecimento necessário às rotas permanece nas opções, objetos, diário e HUD.
Base conceitual: capítulos 15/23 e compêndio oficial reconsultados; humanos, monstros e conflito central cabem no Pesadelo, sem impor um único combate. A Vigília, seus fatos, falas, mapas e parâmetros são criação/adaptação do jogo, não reprodução da trama de Sunny. Relatório [33](33-revisao-jogabilidade-vigilia.md).
