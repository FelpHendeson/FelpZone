# Shadow Slave: Echoes of Fate

Projeto FelpZone de RPG single-player, simulação narrativa e sobrevivência, inspirado em Shadow Slave de Guiltythree. **Projeto de fã não oficial; sem licença presumida, sem jogo implementado.** Título e design provisórios.

## Objetivo
Viver uma existência própria, do humano infectado ao Divino, sem protagonismo garantido. O MVP termina ao retornar do Primeiro Pesadelo como Adormecido. O mundo não escala ao jogador e NPCs têm agência.

## Documentação v0.2
- [00 — Visão e contrato criativo](docs/00-visao.md)
- [01 — Game Design Document](docs/01-gdd.md)
- [02 — World Design Document](docs/02-mundo.md)
- [03 — Bíblia de Lore](docs/03-lore-bible.md)
- [04 — Narrative Design Document](docs/04-narrativa.md)
- [05 — Aspectos, Defeitos, Atributos e Legados](docs/05-aspectos.md)
- [06 — Progressão e Ascensão](docs/06-progressao.md)
- [07 — Sistema de Combate](docs/07-combate.md)
- [08 — Bestiário](docs/08-bestiario.md)
- [09 — Memórias, Ecos e inventário](docs/09-memorias-ecos.md)
- [10 — Simulação de NPCs](docs/10-npcs.md)
- [11 — Facções, Cidadelas e Domínios](docs/11-faccoes-dominios.md)
- [12 — Economia e sobrevivência](docs/12-economia-sobrevivencia.md)
- [13 — Technical Design Document](docs/13-tdd.md)
- [14 — Art Design Document](docs/14-arte.md)
- [15 — UI/UX Design](docs/15-ui-ux.md)
- [16 — Audio Design Document](docs/16-audio.md)
- [17 — Balanceamento e parâmetros](docs/17-balanceamento.md)
- [18 — Plano de qualidade e testes](docs/18-qa.md)
- [19 — Roadmap e entregas](docs/19-roadmap.md)
- [20 — Fontes, proveniência e decisões pendentes](docs/20-fontes.md)

- [21 — Execução pelo Claude Code](docs/21-claude-execution.md)
- [22 — Especificação visual procedural](docs/22-visual-procedural.md)

## Desenvolvimento
Claude Code é o executor técnico e artístico; o proprietário é diretor criativo. Começar por [CLAUDE.md](CLAUDE.md) e [plano de execução](docs/21-claude-execution.md). O MVP é um RPG web 2D visual, narrativo e tático, com mapas de nós e cenas SVG em camadas; não é idle nem chat puro. Sem depender de spritesheets externas, APIs de geração de imagem ou serviços pagos. A exploração top-down livre é expansão opcional, não pré-requisito. A versão 0.2 é documentação, não um jogo já construído.

## Dados de conteúdo
- [Catálogo JSON](data/catalog.json) — amostra original de conteúdo para a engine futura.
- [JSON Schema](data/catalog.schema.json) — contrato estrutural.
- [Regras de validação](data/README.md).

## Ordem de leitura
Visão → Lore → GDD → Progressão → Aspectos → Narrativa → TDD → QA → Roadmap. O restante detalha sistemas. Todas as regras numéricas são propostas a testar. Cânone [C], interpretação [I], original [O], adaptação [A], extrapolação [E]; ver fontes. A documentação não reproduz o enredo nem assegura permissão para distribuir uma adaptação. Não contém código do jogo.
