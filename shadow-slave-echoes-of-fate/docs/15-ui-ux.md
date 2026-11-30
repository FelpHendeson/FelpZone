# UI/UX, HUD e controles

**Shadow Slave: Echoes of Fate — contrato atualizado v0.4.2 | 29/11/2026 | Action RPG multiplataforma**

## Fluxo e HUD
Menu → criação → sintomas → exploração top-down → diálogos/combate → avaliação/Feitiço → retorno Adormecido. Tela principal mundo jogável; menus e diálogos pausam. HUD vida, stamina, essência quando disponível, ferimentos/necessidades, habilidades, Memórias, minimapa conhecido, interação e pausa. Desktop viewport amplo, mobile safe areas, joystick esquerdo, mira/ação direita, botões ≥48 CSS px. Paisagem recomendada, retrato jogável, sem bloqueio de orientação.
| Ação | PC | Gamepad | Touch |
|---|---|---|---|
| Mover | WASD/setas | stick E | joystick E |
| Mirar | mouse | stick D | arrastar o próprio botão Atacar/Pesado; assistência no toque rápido |
| Ataque leve | clique E | RT/R2 | toque = golpe; segurar = repetir; arraste = direção |
| Pesado/bloqueio | clique D/Ctrl | LT/L2 ou LB/L1 | Pesado ao soltar; Bloquear segurado |
| Esquiva | Espaço | B/Círculo | esquiva |
| Sprint | Shift | L3 | alternância |
| Interagir | E | A/Cruz | contextual |
| Habilidades | Q/R/F/C | X/Y + modificador | botões ao redor do ataque; confirmar ao soltar |
| Memórias | 1–4 | D-pad/radial | slots/radial |
| Feitiço/inventário | Tab/I | View/menu | ícones |
| Pausa | Esc | Start | pausa |
Remapeamento, deadzone, fallback gamepad desconhecido, touch simultâneo, cancel/blur limpa inputs. Mira assistida opcional sem atravessar paredes.
UX-01 custos conhecidos e confirmação irreversível; UX-02 ficha separa Ranks, oculta informações desconhecidas; UX-03 ameaças/diário; UX-04 contraste AA, texto escalável, redução de movimento, feedback visual/sonoro; UX-05 save/erros claros; UX-06 pausa total e retorno explícito; UX-07 safe areas, viewport dinâmico, sem scroll/zoom acidental na arena (permitir zoom em menus de texto); UX-08 sem hover obrigatório. Ver [cross-platform](23-cross-platform.md).
Aceite: concluir MVP por touch e teclado; gamepad navega quando disponível; orientação preserva save; sem overflow 390×844/844×390; pause congela ataques.

## Hub de combate mobile — decisão do proprietário, F4.2
Referência de ergonomia: jogos mobile com dois polegares (MOBA/FPS). Arte e implementação originais; não reproduzir identidade visual de outro jogo. Movimento à esquerda; **o ataque básico é o analógico de mira à direita**, com pesado, esquiva, bloqueio e habilidade desbloqueada em arco. Não exigir um terceiro dedo ou manter um analógico de mira separado. Interagir é contextual; correr fica junto ao movimento; HUD compacto, minimapa conhecido e botões de ficha/pausa/objetivos nas bordas.

- Básico inicia no toque; segurado repete somente na cadência dos tempos atuais da arma. Arrastar muda a direção. Soltar para; um golpe já iniciado termina normalmente. Arrastar até × interrompe a repetição futura, sem desfazer dano/custo já aplicado.
- Pesado mira antes de iniciar; soltar confirma uma vez. Arrastar até × ou receber pointercancel/capture perdida cancela sem disparar. Toque rápido usa a direção/assistência disponível. Assistência nunca substitui direção manual arrastada.
- Setor azul e círculo no mundo usam o alcance e arco de COMBAT, em unidades de mundo: não ampliar hitbox, atravessar parede ou inventar alcance por dispositivo. Preview existe antes da confirmação do pesado e enquanto o básico está segurado; setores de preparação/contato continuam separados.
- Habilidade desbloqueada ocupa seu botão no arco, com confirmação/cancelamento. As habilidades Rank 1 são contextuais (ver [Aspectos](05-aspectos.md)): soltar confirma, arrastar até × cancela sem usar nem iniciar recarga; não há setor/preview de alcance. Não inventar projétil/cone de dano. Novas habilidades devem declarar sua geometria real antes de receber preview próprio.
- F4.3 — feedback de habilidade: chip no painel de estado com nome, tecla (Q/X; oculta no toque), estado (pronta/recompondo) e dica de contexto ("passagem ao alcance", "aproxime-se de uma porta", "rota já fixada"); barra de recarga no chip e varredura no botão **Habilidade**. Uso válido mostra mensagem azul (não vermelha) com o efeito; rejeição mostra o motivo (recarga, sem passagem, rota já fixada, essência bloqueada). No mundo: marca azul com runa no piso da passagem (low e high) e anéis nos objetos percebidos, estáticos com redução de movimento; no minimapa, barra/quadrado vazado azul-claro (forma, não só cor). Objetivo do Adormecido e dica única explicam onde/como usar por dispositivo.
- Apenas um gesto possui a mira por vez; movimento e defesa/esquiva usam pointers independentes. Soltar, pausar, abrir modal/ficha, blur, rotação, morte e esconder controles zeram input transitório. Input não vai para o save.
- Ícones próprios + rótulos, alvos ≥48 CSS px, retrato/paisagem e modo canhoto. Em telas estreitas/baixas a escala dos controles é limitada para caber; a escala do texto continua independente. Zoom em retrato recorta o mundo em vez de miniaturizar todo o mapa, preservando regras e unidades.

Aceite específico: mover/mirar/atacar com **dois dedos**, repetição sem acelerar a arma, direção ao confirmar, cancelar sem ação fantasma, nenhum alvo sobreposto/fora da viewport em 360×640, 390×844, 844×390 e 640×360; revalidar com habilidade e itens rápidos. Emulação não certifica aparelho real. Ver [relatório v0.4.2](27-revisao-hud-mobile.md).

## Campo de testes — F4.4
Menu → Campo de testes abre uma sessão temporária, com painel inicialmente aberto e simulação pausada. Seleção explícita dos três Aspectos; trocar de Aspecto reinicia o cenário. Comandos: reiniciar, recuperar, repor/soltar ou recolher criatura, zerar recarga, limpar efeitos e apagar mapa conhecido. Retomar aplica as regras normais de combate/habilidades. Selo **CAMPO DE TESTES** reabre o painel; Pausa também oferece esse acesso. Queda abre recuperação, nunca morte da campanha. Ficha e inventário continuam disponíveis, sem Encerrar sessão de campanha. Autosave, salvar, exportar, importar e checkpoint da campanha não operam nesse runtime; sair/recarregar descarta a sessão. HUD de dois polegares preservado; selo não ocupa controles nas quatro viewports alvo. O painel rola em telas menores, com botões ≥48 CSS px. Contrato e roteiro em [29](29-campo-testes.md).

[Índice](../README.md) · [Fontes e decisões](20-fontes.md)
