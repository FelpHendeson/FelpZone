# Technical Design Document

**Shadow Slave: Echoes of Fate — v0.2 | 29/11/2026 | Proposta revisada**

## Arquitetura proposta (ADR-01)
TypeScript, engine determinística independente da UI, app web local-first (Vite + React), IndexedDB para save; sem servidor ou API paga no MVP. Renderização 2D desde o MVP: React + SVG para cenas, retratos e mapa, CSS para transições, DOM acessível para interações e arena por zonas. Consome PlayerView e não reimplementa regras. Canvas/Phaser apenas se protótipo futuro justificar. Monorepo interno packages/engine, packages/content, apps/web, tests. Stack é recomendação, não instalação.
## Contratos
GameState: schemaVersion, seed, rngState, tick, playerId, entities, locations, factions, inventory, quests, knowledge, eventLog. Command: id, actorId, type, payload, expectedRevision. Event: id, tick, type, actorId, data, causeId. Reducer puro aplica eventos; engine resolve comando e retorna {state, events, errors}. UI recebe PlayerView redigida por conhecimento, não GameState bruto.
TDD-01: validate → resolve → apply → persist atomicamente. IDs únicos, revisão monotônica, idempotência de comando. RNG seeded serializado; não usar Math.random ou Date.now para decisão. TDD-02: scheduler avança simulação por tick, com budget de eventos; ordenação estável por id. TDD-03: snapshot + log; salvar versão e hash do catálogo; migração explícita, backup anterior; erro de save não altera estado confirmado.
TDD-04: conteúdo JSON validado por JSON Schema, referências cruzadas e enum de ranks; regras de efeito em registry tipado, jamais executar strings de código vindas do conteúdo. TDD-05: IA narrativa opcional apenas verbaliza eventos ou propõe comandos; engine valida tudo, sem chave no cliente; modo offline funciona integralmente.
## Interfaces
createGame(config, seed); dispatch(command); getPlayerView(); serialize(); load(snapshot); simulateUntil(tick). Testar funções puras com Vitest; testes de UI com Playwright quando houver app. Privacidade: nenhum dado pessoal exigido, telemetria opt-in futura. Sem multiplayer ou servidor autoritativo nesta fase.
Aceite: replay tem hash idêntico; reload não reexecuta recompensa; conteúdo inválido rejeitado com caminho; schema migration preserva inventário; UI não recebe segredos; tempo offline não muda mundo.

## Pipeline para Claude Code
packages/visual (ou módulo equivalente) exporta renderPortrait(appearanceSeed, equipment, state), renderCreature(species, seed), SceneView, MapView e EncounterView. Funções visuais determinísticas usam RNG próprio, nunca RNG da simulação. Variantes por parâmetros tipados; não injetar SVG arbitrário de catálogo. Tokens em CSS e paletas centralizadas. Scripts geram SVGs estáticos quando necessário; manifesto com id, versão, origem e licença. Usar Playwright para screenshots de 390×844 e 1440×900, testar overflow, contraste, estados e navegação; não afirmar revisão visual sem evidência. Ferramentas do Claude dependem de permissões, ambiente e dependências disponíveis. Sem API externa obrigatória. Ver [execução](21-claude-execution.md).

[Índice](../README.md) · [Fontes e decisões](20-fontes.md)
