# UI/UX, HUD e controles

**Shadow Slave: Echoes of Fate — v0.3 | 29/11/2026 | Action RPG multiplataforma**

## Fluxo e HUD
Menu → criação → sintomas → exploração top-down → diálogos/combate → avaliação/Feitiço → retorno Adormecido. Tela principal mundo jogável; menus e diálogos pausam. HUD vida, stamina, essência quando disponível, ferimentos/necessidades, habilidades, Memórias, minimapa conhecido, interação e pausa. Desktop viewport amplo, mobile safe areas, joystick esquerdo, mira/ação direita, botões ≥48 CSS px. Paisagem recomendada, retrato jogável, sem bloqueio de orientação.
| Ação | PC | Gamepad | Touch |
|---|---|---|---|
| Mover | WASD/setas | stick E | joystick E |
| Mirar | mouse | stick D | arrastar direita/assistência |
| Ataque leve | clique E | RT/R2 | ataque |
| Pesado/bloqueio | clique D/Ctrl | LT/L2 ou LB/L1 | botões |
| Esquiva | Espaço | B/Círculo | esquiva |
| Sprint | Shift | L3 | alternância |
| Interagir | E | A/Cruz | contextual |
| Habilidades | Q/R/F/C | X/Y + modificador | slots/radial |
| Memórias | 1–4 | D-pad/radial | slots/radial |
| Feitiço/inventário | Tab/I | View/menu | ícones |
| Pausa | Esc | Start | pausa |
Remapeamento, deadzone, fallback gamepad desconhecido, touch simultâneo, cancel/blur limpa inputs. Mira assistida opcional sem atravessar paredes.
UX-01 custos conhecidos e confirmação irreversível; UX-02 ficha separa Ranks, oculta informações desconhecidas; UX-03 ameaças/diário; UX-04 contraste AA, texto escalável, redução de movimento, feedback visual/sonoro; UX-05 save/erros claros; UX-06 pausa total e retorno explícito; UX-07 safe areas, viewport dinâmico, sem scroll/zoom acidental na arena (permitir zoom em menus de texto); UX-08 sem hover obrigatório. Ver [cross-platform](23-cross-platform.md).
Aceite: concluir MVP por touch e teclado; gamepad navega quando disponível; orientação preserva save; sem overflow 390×844/844×390; pause congela ataques.

[Índice](../README.md) · [Fontes e decisões](20-fontes.md)
