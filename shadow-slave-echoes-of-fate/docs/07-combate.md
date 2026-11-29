# Sistema de Combate

**Shadow Slave: Echoes of Fate — v0.1 | 29/11/2026 | Proposta inicial**

## Resolução por turnos
COM-01: declarar intenção, validar alvo/alcance/Defeito/custo, calcular iniciativa, resolver, aplicar efeitos, avançar tempo e emitir eventos. NPCs usam a mesma resolução. Uma ação principal e deslocamento curto por turno; reação só quando disponível. Armas têm alcance, tipo, integridade; terreno e cobertura importam.
COM-02: acerto = clamp(0,05; 0,95; 0,65 + 0,04*(perícia atacante - defesa alvo) + modificadores). Rolagem seedada. Dano = max(0, potência*coefRank*qualidade - proteção efetiva); dano zero pode degradar equipamento. Fórmulas iniciais em [balanceamento](17-balanceamento.md).
COM-03: vitalidade e ferimentos localizados coexistem: leve, grave, crítico; sangramento por turno, mobilidade comprometida, incapacitação. Morte quando vitalidade zero sem salvamento previsto. Cura não restaura automaticamente membro perdido.
COM-04: ocultação, emboscada, fuga, rendição, cobertura e negociação são ações de primeira classe. Fuga depende de rota, velocidade e perseguição; sucesso não reseta inimigo.
COM-05: defesa contra essência e efeitos mentais/alma possui resistência separada. Imunidades devem ter origem e pista; não há acerto mínimo para alvos logicamente inalcançáveis.
COM-06: encontros não balanceiam para o jogador. Sinalizar ameaça observada, não Rank exato sem conhecimento.
Exemplo: ajudante usa ruído para atrair predador ao corredor, fecha trava, perde ferramenta e ganha tempo; se trava falhar, criatura conserva posição e alvo. Aceite: ataque inválido não gasta turno, ataque válido frustrado gasta; ferimentos persistem; fuga mantém inimigo e tempo; replay idêntico.

[Índice](../README.md) · [Fontes e decisões](20-fontes.md)
