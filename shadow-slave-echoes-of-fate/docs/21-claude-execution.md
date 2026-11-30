# Plano de execução para Claude Code

**Shadow Slave: Echoes of Fate — v0.3 | 29/11/2026 | Action RPG multiplataforma**

Usuário diretor criativo; Claude arquiteto/programador/designer visual/conteúdo/QA/integrador. Não exigir que usuário programe ou produza sprites. Agentes opcionais conforme ambiente.
0. Inspecionar git status, instruções, Node/package manager, ferramentas; preservar outros projetos; ler CLAUDE.md e docs.
F1A: motor fixed tick, InputFrame, eventos, RNG, colisão, scheduler, save/replay; contratos Phaser/React.
F1B: sala Phaser action, rig, câmera, movimento/mira/ataque/esquiva, Rastejante, obstáculos, telegraph, touch multitouch, teclado e gamepad; medir performance, screenshots.
F2 criação/sintomas, mapas físicos conectados, HUD/menus, pause/lifecycle. F3 Vigília Partida, IA, três rotas, relógio, fuga e morte. F4 avaliação/Aspecto/Feitiço/Adormecido, PWA offline e export/import. F5 autorizada em 30/11/2026: preparação, solstício, Bacia, Gateway e Desperto (plano 31, relatório 32). Não avançar F6 sem novo pedido.
Agentes opcionais: orquestrador contratos; engine packages/engine; gameplay cenas/input; visual packages/visual e HUD; conteúdo packages/content; QA tests. Escopos exclusivos, integração explícita; se indisponíveis executar sequencialmente.
Entrega: partida real-time completa, touch e desktop, gamepad compatível, sem ativos externos obrigatórios. Testar lint/typecheck/unit/build/e2e, screenshots 1440×900,390×844,844×390, dispositivos reais quando possível; marcar lacunas. Documentar comandos, decisões, bloqueios e evidências. Sem deploy público ou serviços pagos presumidos.
## Prompt de início
Leia CLAUDE.md e docs v0.3. Execute F1A/F1B como Action RPG 2D top-down real-time cross-platform, Phaser 3, TS/React/Vite, fixed tick, rigs/texturas procedurais, teclado/mouse/touch/gamepad. Prove movimento, combate, colisão, esquiva e pausa. Avance F2–F4 por gates, PWA e save portátil, testes e screenshots. Preserve demais projetos; sem API paga/asset externo obrigatório. Pare em F4 para revisão.

[Índice](../README.md) · [Fontes e decisões](20-fontes.md)
