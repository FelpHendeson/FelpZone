# Roadmap e entregas

**Shadow Slave: Echoes of Fate — v0.3 | 29/11/2026 | Action RPG multiplataforma**

| Fase | Entrega | Gate |
|---|---|---|
| F0 | docs v0.3 | revisão |
| F1A | engine fixed tick, input, save, colisão | replay e invariantes |
| F1B | protótipo Phaser action e arte procedural | mover, mirar, atacar, esquivar, câmera, touch |
| F2 | criação, sintomas, seis mapas, HUD | PC/mobile jogáveis |
| F3 | Vigília Partida, NPCs, combate | três rotas, fuga, morte |
| F4 | avaliação, Aspecto, Feitiço, PWA e saves | MVP/offline/portabilidade |
| F4.1 | checkpoints, tutorial, orientação, atmosfera, Feitiço | regressão; relatório 26 |
| F4.2 | revisão do HUD: ataque analógico, setor real e ações em arco | dois polegares, cancelamento e regressão; relatório 27 |
| F4.3 | habilidades Rank 1 funcionais (Marca do Limiar, Memorizar Rota, Sentir Ausência), feedback, tutorial e saves | efeito observável, rejeição/cancelamento sem custo, saves v0.4.2, regressão; relatório 28 |
| F4.4 | Campo de testes isolado: três Aspectos, criatura, passagem e treino | campanha intacta, barreira contra IA real, recuperação e mobile; relatório 29 |
| F5 | solstício, Bacia, Gateway | Desperto |
| F6 | coortes/facções/comércio/2º Pesadelo | Ascendente |
| F7 | 3º Pesadelo/transformação | Transcendente |
| F8 | autoridade/domínios | Supremo |
| F9 | Sagrado/Divino | revisão cânone, axiomas limitados |
| F10 | expansão, otimização, wrapper opcional | paridade |
F1A fixa contratos, F1B paralelo após snapshot/input; F2–F4 integram touch/gamepad desde início. F5+ após revisão F4. F10 não é início de arte 2D.
Backlog EP-01 estado/tick, EP-02 input/replay, EP-03 colisão/navegação, EP-04 rig/mapas, EP-05 criação/sintomas, EP-06 combate/NPC, EP-07 avaliação, EP-08 HUD/PWA/saves, EP-09 QA/playtest.
Riscos: escopo/performance (áreas conectadas, low), touch (protótipo cedo), determinismo (fixed tick), iOS/storage (teste real/export), IP (autorização distribuição), cânone tardio (extrapolação). Sem estimativa inventada. Ver [execução](21-claude-execution.md).

## Estado atual (29/11/2026)
| Pergunta | Resposta |
|---|---|
| Versão implementada | **v0.4.4** (F4.4, Campo de testes) na `main`, commit de implementação `6be7c57` |
| Versão publicada | **v0.4.4** em https://echoes-of-fate-game.vercel.app, confirmada por `/version.json` (`0.4.4+6be7c57.2026-11-30`, data UTC do build) e inspeção do Campo na build publicada; ver [relatório 29](29-campo-testes.md#publicação) |
| Etapa | **F4.4 concluída e publicada**. Aguardando revisão criativa do proprietário. O campo torna a barreira testável sem iniciar F5 |
| Concluído | F1A–F4 (MVP), F4.1 (consolidação), F4.2 (HUD mobile de dois polegares), F4.3 (habilidades Rank 1 com efeito real), F4.4 (Campo de testes isolado) |
| Incompleto / não validado | aparelhos físicos Android/iOS, Safari real, gamepad físico, playtest humano contínuo e por toque do MVP inteiro; habilidades de Rank ≥ 2; Aspectos de Rank 1 no catálogo (Herdeiro do Vazio, Rank 6, é raríssimo) |
| Próxima etapa | revisão criativa do proprietário sobre F4.1–F4.4 (tom, arte, controles e regras das habilidades), usando o Campo de testes → só então F5 |
| Depende do proprietário | aprovar ou ajustar as adaptações [A] das habilidades ([Aspectos](05-aspectos.md)); liberar F5; autorizar distribuição (IP) |

Gate da F5: revisão criativa explícita. Nenhuma tarefa de F5 (solstício, Bacia, Gateway, Desperto) foi iniciada. Histórico de entregas: [MVP](24-relatorio-mvp.md) · [F4.1](26-relatorio-f4-1.md) · [F4.2](27-revisao-hud-mobile.md) · [F4.3](28-relatorio-f4-3-habilidades.md) · [F4.4](29-campo-testes.md).

[Índice](../README.md) · [Fontes e decisões](20-fontes.md)
