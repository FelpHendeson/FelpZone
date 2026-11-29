# Technical Design Document

**Shadow Slave: Echoes of Fate — v0.3 | 29/11/2026 | Action RPG multiplataforma**

## Arquitetura
TypeScript strict, Phaser 3 (Canvas/WebGL, câmera, cenas, animação, input), React/Vite (HUD, menus, diálogos acessíveis), IndexedDB, PWA offline-first após cache inicial. Uma base desktop/mobile. Sem backend, IA runtime, API paga ou login obrigatório. Estrutura proposta packages/engine, packages/content, packages/visual, apps/web, tests. Escolher versões compatíveis e lockfile após inspeção do ambiente.
## Contratos
GameState: schemaVersion,contentVersion,seed,rngState,tick,revision,entities,locations,inventory,factions,quests,knowledge,eventLog. Entidade: posição, direção, velocidade, collider, actionState, timers, atributos, recursos. InputFrame: tick,actorId,moveX/Y,aimX/Y,pressed/held/released,sequence. Command: id,actorId,type,payload,expectedRevision. Event: id,tick,type,actorId,data,causeId. PlayerView filtrada. Phaser interpola snapshots; React atualiza seletores em frequência menor.
TDD-01: fixed dt 1/60, accumulator limitado, máximo 5 steps/frame, degradação de render em overload, nunca variar dt nem simular backlog perdido. Pausa limpa accumulator/input; blur/visibilitychange suspende, retorno explícito. RNG separado visual/lógico; ordem estável, quantização quando necessária. Testar replay entre runtimes, não prometer igualdade bit a bit sem validação.
TDD-02: colisão/dano exclusivamente engine (grid/AABB/círculos, índice espacial, swept collision); Phaser apresenta, sem dupla física autoritativa. IA 5–10Hz, scheduler por intervalos. InputAdapter teclado/mouse, touch pointer IDs e gamepad, deadzone e fallback.
TDD-03: comandos idempotentes, save snapshot+log atômico, versão/hash, backup e migração. Export/import JSON validado, limite de tamanho, preview/confirmação. Saves locais por origem, sem sync automático. Service worker cache versionado; ativar atualização em menu seguro.
TDD-04: JSON Schema, referências, handlers tipados, sem eval. TDD-05: IA opcional futura, nunca determina fatos. TDD-06: adaptadores lifecycle, input, viewport, áudio, storage, export; lidar com contexto gráfico perdido.
## Desempenho e testes
Alvo 60 FPS desktop e mobile intermediário; 30 FPS low, lógica fixa. DPR 1–2, atlas/cache, culling, pool, partículas limitadas; fallback Canvas sem shader essencial. Audio unlock por gesto. Vitest engine/replay; Playwright desktop/mobile emulado; dispositivos reais Android/iOS e gamepad quando disponíveis. Não declarar compatibilidade sem evidência. PWA HTTPS/localhost. Interfaces createGame(config,seed), step(inputFrame), dispatch(command), getPlayerView(), serialize(), load(snapshot), pause/resume. Ver [plataformas](23-cross-platform.md).
Aceite: mesma lógica com 30/60 FPS, save sem duplicação, pausa sem avanço, controle touch e teclado completam a rota, segredo ausente de PlayerView.

[Índice](../README.md) · [Fontes e decisões](20-fontes.md)
