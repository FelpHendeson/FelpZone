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
| F4.5 | revisão antes da F5: HUD de toque por zonas, faixa escura/câmera, visibilidade, entrada/saída do Pesadelo, avaliação por desvio histórico, Aspectos revistos, duelo, diálogos | capturas do celular reproduzidas; pior caso do HUD; fontes primárias; relatório 30 |
| F4.4 | Campo de testes isolado: três Aspectos, criatura, passagem e treino | campanha intacta, barreira contra IA real, recuperação e mobile; relatório 29 |
| F5 | preparação, solstício, Bacia dos Sinos, Gateway, essência/segunda habilidade e conclusão | Desperto; plano 31 e relatório 32 |
| F5.1 | fluidez de combate/mira/diálogos, Casa das Bombas, crias e estrada final da Vigília | rotas, saves legados, QA desktop/mobile; relatório 33 |
| F6 | coortes/facções/comércio/2º Pesadelo | Ascendente |
| F7 | 3º Pesadelo/transformação | Transcendente |
| F8 | autoridade/domínios | Supremo |
| F9 | Sagrado/Divino | revisão cânone, axiomas limitados |
| F10 | expansão, otimização, wrapper opcional | paridade |
F1A fixa contratos, F1B paralelo após snapshot/input; F2–F4 integram touch/gamepad desde início. F5 autorizada, validada e publicada; F6+ após nova revisão. F10 não é início de arte 2D.
Backlog EP-01 estado/tick, EP-02 input/replay, EP-03 colisão/navegação, EP-04 rig/mapas, EP-05 criação/sintomas, EP-06 combate/NPC, EP-07 avaliação, EP-08 HUD/PWA/saves, EP-09 QA/playtest.
Riscos: escopo/performance (áreas conectadas, low), touch (protótipo cedo), determinismo (fixed tick), iOS/storage (teste real/export), IP (autorização distribuição), cânone tardio (extrapolação). Sem estimativa inventada. Ver [execução](21-claude-execution.md).

## Estado atual
Atualizado em 01/12/2026.

| Pergunta | Resposta |
|---|---|
| Versão implementada | **v0.5.7: F5.7, água com margens e animação, câmera em escala inteira** sobre a **F5.6, Sineiro e números de dano em pixel**, sobre a **F5.5, objetos, golpes e cisterna em pixel art** (20 objetos 3/4, rastro e faísca em pixel, borda da água, Rastejante redesenhado) sobre a F5.4 (leitura do combate e HUD) e o rework 3/4 da F5.3 |
| Correções após a revisão | **Publicadas no commit `935df37`**: ruído de Engolir o Som filtrado antes da percepção da IA (com quebra por dano preservada); mira assistida considera apenas criaturas vistas. Regressões e resultados registrados no [relatório 30](30-revisao-f4-5.md#correções-de-percepção-após-a-revisão) |
| Versão publicada | **v0.5.7** em https://echoes-of-fate-game.vercel.app — `/version.json`: `0.5.7+e64f31d.2026-12-02` (água com margens e animação, câmera em escala inteira) |
| Etapa | **F5.7: rework pixel 3/4 completo** ([relatório 35](35-rework-pixel-3-4.md#f57-água-com-margens-e-animação-câmera-em-escala-inteira-v057)); revisão do fôlego no duelo exige rever os contratos da F4.5. F6 não iniciada |
| Concluído | F1A–F4, revisões F4.1–F4.5 e F5 (solstício, Bacia, Gateway, Desperto, essência/segunda habilidade e conclusão salva), revisão F5.1 de controles e Vigília; relatórios 32/33 |
| Dispositivos testados | Chromium no Windows, desktop e emulação mobile em 8 dimensões. Não certificada em Android/iOS físicos, Safari real ou gamepad físico. Work: conferência curta de criação/clínica/combate/pausa/ficha em origem local isolada; campanhas completas automatizadas |
| Incompleto / não validado | Android/iOS físicos, Safari real, gamepad físico e ergonomia física da F5; F6/Segundo Pesadelo não implementados |
| Próxima etapa | playtest do proprietário das falas, ritmo e controles da F5.1 no aparelho físico; F6 exige novo pedido |
| Depende do proprietário | revisão criativa da Bacia e do Despertar, teste em aparelho físico; autorizar F6 e distribuição (IP) |

O proprietário autorizou a F5, substituindo o gate anterior (ver plano 31). F6 continua bloqueada. Histórico de entregas: [MVP](24-relatorio-mvp.md) · [F4.1](26-relatorio-f4-1.md) · [F4.2](27-revisao-hud-mobile.md) · [F4.3](28-relatorio-f4-3-habilidades.md) · [F4.4](29-campo-testes.md) · [F4.5](30-revisao-f4-5.md) · [F5](32-relatorio-f5.md) · [F5.1](33-revisao-jogabilidade-vigilia.md) · [F5.2](34-revisao-f5-2-experiencia.md) · [F5.3](35-rework-pixel-3-4.md).

[Índice](../README.md) · [Fontes e decisões](20-fontes.md)
