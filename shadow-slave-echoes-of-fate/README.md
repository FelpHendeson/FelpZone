# Shadow Slave: Echoes of Fate

Projeto FelpZone de RPG single-player, simulação narrativa e sobrevivência, inspirado em Shadow Slave de Guiltythree. **Projeto de fã não oficial; sem licença presumida.** MVP F1A–F4 implementado. **Versão atual: v0.4.5 (revisão F4.5)** — HUD de toque recomposto para retrato e paisagem a partir das capturas do celular do proprietário; faixa escura corrigida (canvas e iluminação acompanham rotação e zoom); personagens visíveis/ouvidos de forma coerente; entrada do Pesadelo com o tempo em reverso e saída pelo espaço intermediário do Feitiço; avaliação pelo desvio do curso histórico; Aspectos revistos (Sentinela de Sal, Batedor de Rastros, Ladrão de Ruído); duelo com a criatura que exige ler a investida; diálogos reescritos — ver [relatório mais recente](docs/30-revisao-f4-5.md). Jogo publicado: https://echoes-of-fate-game.vercel.app (versão servida em `/version.json`). **F5 continua aguardando aprovação criativa**; estado e pendências em [roadmap](docs/19-roadmap.md#estado-atual).

**Correções após a revisão F4.5:** Engolir o Som filtra os passos antes da percepção da criatura; a mira assistida considera apenas criaturas vistas. Regressões e validação em [relatório 30](docs/30-revisao-f4-5.md#correções-de-percepção-após-a-revisão).

**Para testar:** menu → **Campo de testes**. Escolha o Aspecto e retome. Use Q / X no gamepad / Habilidade no toque. O painel permite soltar uma criatura, recuperar o personagem, zerar recarga e reiniciar; ele pausa a simulação. Guardião começa ao alcance da passagem: grave a marca, solte a criatura e observe a barreira. A sessão é descartada ao sair ou recarregar, sem autosave/import/export; a trajetória continua disponível em **Continuar**.

## Objetivo
Viver uma existência própria, do humano infectado ao Divino, sem protagonismo garantido. O MVP termina ao retornar do Primeiro Pesadelo como Adormecido. O mundo não escala ao jogador e NPCs têm agência.

## Documentação v0.3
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

- [23 — Cross-platform, controles e distribuição](docs/23-cross-platform.md)
- [24 — Relatório de entrega do MVP (F1A–F4)](docs/24-relatorio-mvp.md)
- [25 — Playtest independente no Work e prioridades F4.1](docs/25-playtest-work-f4-1.md)
- [26 — Relatório F4.1: consolidação da experiência jogável](docs/26-relatorio-f4-1.md)
- [27 — Revisão do Claude e novo HUD mobile v0.4.2](docs/27-revisao-hud-mobile.md)
- [28 — Relatório F4.3: habilidades funcionais v0.4.3](docs/28-relatorio-f4-3-habilidades.md)
- [29 — Campo de testes isolado v0.4.4 (F4.4)](docs/29-campo-testes.md)
- [30 — Revisão F4.5 antes da F5 (v0.4.5)](docs/30-revisao-f4-5.md)

## Desenvolvimento
Claude Code é o executor técnico e artístico; o proprietário é diretor criativo. Começar por [CLAUDE.md](CLAUDE.md) e [plano de execução](docs/21-claude-execution.md). O MVP é um **Action RPG 2D top-down em tempo real**, com movimentação livre, combate, sobrevivência e simulação narrativa. Phaser 3 + TypeScript + React/Vite. PC (Windows, macOS, Linux), Android e iOS via web/PWA; teclado/mouse, toque e gamepad compatível. Uma base de código, sem assets externos ou APIs pagas obrigatórias. Empacotamento nativo opcional.

```
npm install
npm run dev      # http://localhost:5173
npm run check    # conteúdo, lint, typecheck, testes, build
npm run e2e      # Playwright
```

## Dados de conteúdo
- [Catálogo JSON](data/catalog.json) — amostra original de conteúdo para a engine futura.
- [JSON Schema](data/catalog.schema.json) — contrato estrutural.
- [Regras de validação](data/README.md).

## Ordem de leitura
Visão → Lore → GDD → Progressão → Aspectos → Narrativa → TDD → QA → Roadmap. O restante detalha sistemas. Todas as regras numéricas são propostas a testar. Cânone [C], interpretação [I], original [O], adaptação [A], extrapolação [E]; ver fontes. A documentação não reproduz o enredo nem assegura permissão para distribuir uma adaptação. Não contém código do jogo.
