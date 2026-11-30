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
| F5 | solstício, Bacia, Gateway | Desperto |
| F6 | coortes/facções/comércio/2º Pesadelo | Ascendente |
| F7 | 3º Pesadelo/transformação | Transcendente |
| F8 | autoridade/domínios | Supremo |
| F9 | Sagrado/Divino | revisão cânone, axiomas limitados |
| F10 | expansão, otimização, wrapper opcional | paridade |
F1A fixa contratos, F1B paralelo após snapshot/input; F2–F4 integram touch/gamepad desde início. F5+ após revisão F4. F10 não é início de arte 2D.
Backlog EP-01 estado/tick, EP-02 input/replay, EP-03 colisão/navegação, EP-04 rig/mapas, EP-05 criação/sintomas, EP-06 combate/NPC, EP-07 avaliação, EP-08 HUD/PWA/saves, EP-09 QA/playtest.
Riscos: escopo/performance (áreas conectadas, low), touch (protótipo cedo), determinismo (fixed tick), iOS/storage (teste real/export), IP (autorização distribuição), cânone tardio (extrapolação). Sem estimativa inventada. Ver [execução](21-claude-execution.md).

## Estado atual
Atualizado em 30/11/2026.

| Pergunta | Resposta |
|---|---|
| Versão implementada | **v0.4.5** (F4.5) na `main` |
| Correções após a revisão | **Publicadas no commit `935df37`**: ruído de Engolir o Som filtrado antes da percepção da IA (com quebra por dano preservada); mira assistida considera apenas criaturas vistas. Regressões e resultados registrados no [relatório 30](30-revisao-f4-5.md#correções-de-percepção-após-a-revisão) |
| Versão publicada | **v0.4.5** em https://echoes-of-fate-game.vercel.app — correções confirmadas em `/version.json`: `0.4.5+935df37.2026-11-30`; deploy de produção `READY`. Commits posteriores apenas de documentação podem mudar o hash sem alterar o código jogável; ver [relatório 30](30-revisao-f4-5.md#correções-de-percepção-após-a-revisão) |
| Etapa | **F4.5 concluída** (revisão antes da F5). Aguardando avaliação do proprietário |
| Concluído | F1A–F4 (MVP), F4.1, F4.2, F4.3, F4.4 e F4.5 (HUD de toque por zonas, câmera/iluminação, visibilidade, passagens do Pesadelo, avaliação por desvio, Aspectos revistos, duelo, diálogos) |
| Dispositivos testados | Chromium no Windows (desktop e emulação mobile em 8 dimensões). O proprietário testou a **v0.4.4** num celular físico (capturas); a **v0.4.5 não foi testada em aparelho físico**, Safari real nem gamepad físico |
| Incompleto / não validado | ergonomia física do novo HUD; playtest humano contínuo; habilidades de Rank ≥ 2; Aspectos de Rank 1 no catálogo; nomes dos NPCs mantidos (só falas reescritas) |
| Próxima etapa | proprietário jogar a v0.4.5 no celular e avaliar os pontos do [relatório 30](30-revisao-f4-5.md#pontos-para-o-proprietário-antes-da-f5) → só então F5 |
| Depende do proprietário | identidade dos Aspectos, escala e pesos da avaliação, relação avaliação × potencial, dificuldade do duelo, tom das falas, liberar F5, autorizar distribuição (IP) |

Gate da F5: revisão criativa explícita. Nenhuma tarefa de F5 (solstício, Bacia, Gateway, Desperto) foi iniciada. Histórico de entregas: [MVP](24-relatorio-mvp.md) · [F4.1](26-relatorio-f4-1.md) · [F4.2](27-revisao-hud-mobile.md) · [F4.3](28-relatorio-f4-3-habilidades.md) · [F4.4](29-campo-testes.md) · [F4.5](30-revisao-f4-5.md).

[Índice](../README.md) · [Fontes e decisões](20-fontes.md)
