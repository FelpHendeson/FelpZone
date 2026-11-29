# Balanceamento e parâmetros

**Shadow Slave: Echoes of Fate — v0.1 | 29/11/2026 | Proposta inicial**

## Modelo inicial (A)
Rank ordinal r=1..7, coeficiente base R(r)=2,5^(r−1), ajustável após testes. Classe c=1..7, fator de ameaça C(c)=1+0,35*(c−1)+0,08*(c−1)^2. Ameaça estimada = R*C*potência de habilidades*vantagem contextual. Não usar para gerar nível do inimigo. Humano comum possui base 0,55 relativa a Adormecido, com variação por treino.
Acerto e dano seguem [combate](07-combate.md); proteção depende de Rank/tipo e condição. Exemplo: arma 12, R=1, qualidade 1, proteção 5 → 7 de dano. Variação seedada limitada ±10%. Dano de alma não é HP físico.
BAL-01: capacidade de essência proposta 100*R*núcleos; recuperação por ação/repouso e restrição de Rank. Fragmentos: saturação inicial 1000 por núcleo como parâmetro, não regra universal da novel. Loot inicial: chance Memória 0,08, Eco 0,005, ajustadas por espécie; recompensa uma vez por evento. Não prometer drop.
BAL-02: distribuição Aspectos proposta (1–7): 48%, 27%, 14%, 7%, 3%, 0,9%, 0,1%, condicionada a candidatos compatíveis. Ranks altos não garantem mais dano. Pesos provisórios, normalizar após filtros. Nenhum reroll gratuito em modo padrão.
BAL-03: rodar simulações de mil seeds por cenário após engine, medir sobrevivência, estratégias, consumo, causas de morte, distribuição de poderes, duração. Metas iniciais de playtest: 30–70% conclusão em primeiras partidas, pelo menos duas rotas usadas, ausência de softlock sistêmico. Alterar parâmetros por versão, não por player.
Aceite: monotonicidade básica de ameaça, clamp de probabilidades, sem overflow nos Ranks tardios, nenhum Defeito impossível para todas as rotas.

[Índice](../README.md) · [Fontes e decisões](20-fontes.md)
