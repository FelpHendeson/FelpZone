# Simulação de NPCs

**Shadow Slave: Echoes of Fate — v0.3 | 29/11/2026 | Action RPG multiplataforma**

## Estado e agência
NPC-01: cada agente tem id, local, saúde, Rank, capacidades, inventário, vínculos, crenças, objetivos, memória factual e agenda. Não ler estado secreto de outros. Relacionamentos por confiança, medo, dívida, afinidade (−100..100), alterados por eventos.
NPC-02: escolher ação via utilidade = benefício esperado − risco − custo + urgência + compromisso, sujeito a recursos/Defeito/alcance. Empate por RNG estável. Objetivos podem conflitar: sobreviver, manter família, ascender, obter recursos, cumprir promessa.
NPC-03: simulação local por ticks fixos; decisões de IA em frequência menor (5–10 Hz proposta), regional por tempo ativo, distante por eventos agregados. Nenhuma entidade avança duas vezes no mesmo intervalo. Movimentação segue rotas e tempo. NPCs fora da tela podem morrer ou ascender por requisitos reais, não por sorte sem contexto.
NPC-04: jogador não controla aliados; pedidos são negociados. Coorte possui planos, líder por acordo e desentendimentos. NPC pode recusar ou abandonar.
NPC-05: cada rumor mantém origem e confiança; NPC pode mentir, mas o motor não confunde crença com fato. Narrador recebe visão filtrada.
Exemplo: Neral protege muralha enquanto água é crítica; Iara prioriza evacuação. Se jogador nada fizer, ambos agem, e conflito pode piorar. NPC ferido busca cuidado se alcançável. Aceite: ignorar missão não congela relógio; NPC não fala de segredo desconhecido; morte remove agenda; agregado não teletransporta agente.

NPC-06: pathfinding grid/waypoints, percepção por alcance/oclusão/ruído; índice espacial e orçamento. NPC distante sem física ativa mantém agenda, local e estado. Materialização em posição livre; pausa/background congelam relógio; nenhuma percepção através de parede.

[Índice](../README.md) · [Fontes e decisões](20-fontes.md)
