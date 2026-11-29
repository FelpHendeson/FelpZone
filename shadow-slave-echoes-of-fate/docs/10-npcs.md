# Simulação de NPCs

**Shadow Slave: Echoes of Fate — v0.1 | 29/11/2026 | Proposta inicial**

## Estado e agência
NPC-01: cada agente tem id, local, saúde, Rank, capacidades, inventário, vínculos, crenças, objetivos, memória factual e agenda. Não ler estado secreto de outros. Relacionamentos por confiança, medo, dívida, afinidade (−100..100), alterados por eventos.
NPC-02: escolher ação via utilidade = benefício esperado − risco − custo + urgência + compromisso, sujeito a recursos/Defeito/alcance. Empate por RNG estável. Objetivos podem conflitar: sobreviver, manter família, ascender, obter recursos, cumprir promessa.
NPC-03: simulação local por turno, regional em intervalos, distante por eventos agregados. Nenhuma entidade avança duas vezes no mesmo intervalo. Movimentação segue rotas e tempo. NPCs fora da tela podem morrer ou ascender por requisitos reais, não por sorte sem contexto.
NPC-04: jogador não controla aliados; pedidos são negociados. Coorte possui planos, líder por acordo e desentendimentos. NPC pode recusar ou abandonar.
NPC-05: cada rumor mantém origem e confiança; NPC pode mentir, mas o motor não confunde crença com fato. Narrador recebe visão filtrada.
Exemplo: Neral protege muralha enquanto água é crítica; Iara prioriza evacuação. Se jogador nada fizer, ambos agem, e conflito pode piorar. NPC ferido busca cuidado se alcançável. Aceite: ignorar missão não congela relógio; NPC não fala de segredo desconhecido; morte remove agenda; agregado não teletransporta agente.

[Índice](../README.md) · [Fontes e decisões](20-fontes.md)
