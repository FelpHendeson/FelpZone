# Roadmap e entregas

**Shadow Slave: Echoes of Fate — v0.2 | 29/11/2026 | Proposta revisada**

## Fases
| Fase | Entrega | Gate de saída |
|---|---|---|
| F0 | documentação e catálogos | revisão criativa, fontes e IDs coerentes |
| F1 | engine e persistência | QA-01,05,06,11,13,14 |
| F2 | criação, infecção, cena SVG e mapa | fluxo completo, visual e acessível |
| F3 | Pesadelo Vigília Partida e arena visual | 3 rotas, morte, NPCs e combate por zonas |
| F4 | avaliação, Aspectos, ficha | QA-03,04,07,16; retorno Adormecido |
| F5 | solstício, Bacia e Gateway | transição Desperto, âncora e mapa |
| F6 | coortes, facções, comércio, 2º Pesadelo | Ascendente e trânsito físico |
| F7 | 3º Pesadelo e transformação | Transcendente funcional |
| F8 | domínios, vontade, Supremacia | oposição e sustentação reais |
| F9 | Sagrado e Divino | revisão do cânone, axiomas limitados |
| F10 | expansão visual opcional e polimento | paridade das regras, acessibilidade |
Dependências: F0→F1→F2→F3→F4; arte e áudio podem avançar em paralelo sem bloquear regras; F5–F9 sequenciais na progressão. Arte procedural MVP integra F2–F4; F10 pode começar protótipo após F4; nenhuma obrigação de concluir todos os Ranks antes de testar.
## Backlog imediato
EP-01 estado e reducer; EP-02 RNG e replay; EP-03 conteúdo/schema; EP-04 criação e sintomas; EP-05 grafo de cenário; EP-06 combate e NPC; EP-07 avaliação e Aspecto; EP-08 save/UX; EP-09 testes e playtest. Cada história precisa de requisito, caso de teste e resultado reproduzível.
## Riscos
Escopo enorme: entregar vertical slice. Cânone em evolução: registrar fonte e versão, não inventar como fato. IP: decisão de licença antes de distribuição. Sistemas emergentes: testes de propriedade. IA: opcional, sem custo obrigatório. Balanceamento tardio: prototipar axiomas antes de produzir conteúdo.
Sem estimativa de calendário sem capacidade da equipe; nenhuma fase marcada concluída além da elaboração documental inicial.

## Execução por Claude
F1A: engine, contratos e testes; F1B: protótipo de tokens, retrato e cena SVG em paralelo após contrato PlayerView. F2–F4: integrar arte e regras, capturar screenshots e executar testes antes de avançar. F4 deve permitir uma partida completa sem ativos externos. O Claude implementa, testa e documenta; diretor criativo revisa decisões de escopo. Não avançar automaticamente para F5 sem gate F4. Ver [plano de execução](21-claude-execution.md).

[Índice](../README.md) · [Fontes e decisões](20-fontes.md)
