# Game Design Document

**Shadow Slave: Echoes of Fate — v0.2 | 29/11/2026 | Proposta revisada**

## Loop
Preparar → investigar → escolher abordagem → resolver ação → atualizar estado → sofrer consequências → revisar informação → descansar/treinar/explorar. Turnos discretos (ação curta ou intervalo de viagem). A interface mostra apenas o conhecimento adquirido. Não existe XP global.

## Fluxo de partida
1. Criar nome, pronomes, origem, aptidões e três experiências; nenhuma origem concede Rank de Aspecto.
2. Infecção: fadiga crescente, preparação e contato com instituição ou fuga.
3. Primeiro Pesadelo: identidade contextual, recursos limitados e conflito central.
4. Resolver conflito ou morrer. Avaliação por fatos registrados, não por escolha moral única.
5. Voltar Adormecido, receber ficha final, entrar em preparação para o solstício (fim do MVP).
6. Expansões: sobreviver à primeira ida ao Reino dos Sonhos, conquistar acesso a Gateway, Despertar, novas expedições e desafios.

## Estados e ações
Ações: observar, mover, conversar, negociar, atacar, defender, usar item/poder, descansar, fabricar, fugir. Toda ação possui pré-condições, tempo, custo, teste de resolução e consequências. Ações impossíveis são rejeitadas sem avançar relógio. Ações arriscadas válidas consomem tempo mesmo ao falhar.
Estados: saudável, ferido, incapacitado, morto; consciente, dormindo, em Pesadelo; origem e local persistidos separadamente.

## Modos
Padrão: morte encerra trajetória, permite nova partida. Crônica: restauração de checkpoints explicitamente marcada, sem alterar o balanceamento. Opções de acessibilidade não alteram a lógica.

## GDD-01 a 05
GDD-01: criação completa e seed persistida. GDD-02: três abordagens de cenário (investigação, aliança, confronto) com custos. GDD-03: histórico de causalidade. GDD-04: combate e retirada válidos. GDD-05: encerramento de Pesadelo único, atômico e auditável.
Aceite: concluir e perder uma partida; recarregar sem duplicar itens; obter dois Aspectos distintos por ações diferentes; mundo reage a eventos sem depender da missão ativa. Ver [combate](07-combate.md), [narrativa](04-narrativa.md) e [QA](18-qa.md).

## Formato jogável v0.2 — RPG visual de simulação
Single-player web responsivo, perspectiva de cenas 2D e mapa de localidades; sem mundo 3D, sem idle e sem depender de chat de IA. O jogador vê uma cena com posições e figuras estilizadas, examina pontos interativos, seleciona destino ou intenção, conversa e resolve conflitos. Combate usa posições relativas (zonas: próximo, médio, distante), terreno, cobertura, iniciativa e ações por turno, sem exigir sprites animados. O deslocamento entre localidades consome turnos. O painel de narrativa descreve eventos, não é o único meio de interação.
GDD-06: mapa, cena, status e ações interativos desde F2; F3 inclui arena visual por zonas, feedback de acerto/dano e retirada. GDD-07: personagem e NPCs têm identidade visual gerada por seed e equipamento; nenhum asset externo obrigatório. Ver [arte](14-arte.md) e [especificação visual](22-visual-procedural.md).
Exemplo: na cisterna, selecionar o ponto da válvula exibe ação abrir/inspecionar; mover para corredor consome tempo; criatura percebida entra na arena; esconder-se usa cobertura, atacar requer alcance, fugir exige saída disponível. Ao final, uma tela do Feitiço comunica avaliação e consequências. Não confundir figura de cena com posição real livre no mapa.

[Índice](../README.md) · [Fontes e decisões](20-fontes.md)
