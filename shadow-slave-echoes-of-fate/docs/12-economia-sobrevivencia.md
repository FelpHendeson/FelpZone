# Economia e sobrevivência

**Shadow Slave: Echoes of Fate — v0.3 | 29/11/2026 | Action RPG multiplataforma**

## Recursos
ECO-01: água, alimento, descanso, temperatura, saúde, medicina, ferramentas, moeda local e estilhaços. Necessidades em 0..100; acima de limiar produz efeitos graduais. Não usar fome de personagem como punição por tempo real offline.
ECO-02: tempo ativo avança continuamente; consumo por intervalo e esforço; água/alimento reduzem necessidade, dormir reduz fadiga se local seguro. Ferimentos e doenças têm tratamento específico. Adormecido não pode substituir comida por essência sem regra explícita.
ECO-03: comércio local com estoque e demanda. preço = base * clamp(0,5;3; demanda/max(1,estoque)) * reputação, arredondado em moeda inteira; comprador e vendedor negociam a partir de saldo real. Arbitragem tem transporte, risco e oferta.
ECO-04: fabricação por receitas, ingredientes e ferramentas; falha consome apenas recursos declarados. Carga material limita deslocamento, Memórias seladas não contam como massa física.
ECO-05: abastecimento de cidadela por produção, caravanas e consumo populacional; déficit causa migração, racionamento, preços e conflito. Nenhuma criação arbitrária de recursos, exceto fontes identificadas.
MVP: água, fadiga, ferimento, ferramenta e ração. Após MVP: mercados, fabricação e logística. Aceite: água zero produz risco, não morte instantânea sem duração; saldo/estoque nunca negativos; descanso em combate rejeitado; carregamento persiste.

## Tempo real
Necessidades em segundos/minutos de simulação, nunca por frame ou offline. Sprint e combate aumentam consumo; descanso/viagem longa confirmados avançam scheduler; pausa e background congelam necessidades. Atalhos acessíveis para comer/beber.

[Índice](../README.md) · [Fontes e decisões](20-fontes.md)
