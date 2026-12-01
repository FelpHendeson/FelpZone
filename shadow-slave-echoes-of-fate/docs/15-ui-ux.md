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
- (F4.5: nomes e efeitos atuais em [Aspectos](05-aspectos.md#identidade-revisada--f45-v045).) Habilidade desbloqueada ocupa seu botão no arco, com confirmação/cancelamento. As habilidades Rank 1 são contextuais (ver [Aspectos](05-aspectos.md)): soltar confirma, arrastar até × cancela sem usar nem iniciar recarga; não há setor/preview de alcance. Não inventar projétil/cone de dano. Novas habilidades devem declarar sua geometria real antes de receber preview próprio.
- F4.3 — feedback de habilidade: chip no painel de estado com nome, tecla (Q/X; oculta no toque), estado (pronta/recompondo) e dica de contexto ("passagem ao alcance", "aproxime-se de uma porta", "rota já fixada"); barra de recarga no chip e varredura no botão **Habilidade**. Uso válido mostra mensagem azul (não vermelha) com o efeito; rejeição mostra o motivo (recarga, sem passagem, rota já fixada, essência bloqueada). No mundo: marca azul com runa no piso da passagem (low e high) e anéis nos objetos percebidos, estáticos com redução de movimento; no minimapa, barra/quadrado vazado azul-claro (forma, não só cor). Objetivo do Adormecido e dica única explicam onde/como usar por dispositivo.
- Apenas um gesto possui a mira por vez; movimento e defesa/esquiva usam pointers independentes. Soltar, pausar, abrir modal/ficha, blur, rotação, morte e esconder controles zeram input transitório. Input não vai para o save.
- Ícones próprios + rótulos, alvos ≥48 CSS px, retrato/paisagem e modo canhoto. Em telas estreitas/baixas a escala dos controles é limitada para caber; a escala do texto continua independente. Zoom em retrato recorta o mundo em vez de miniaturizar todo o mapa, preservando regras e unidades.

Aceite específico: mover/mirar/atacar com **dois dedos**, repetição sem acelerar a arma, direção ao confirmar, cancelar sem ação fantasma, nenhum alvo sobreposto/fora da viewport em 360×640, 390×844, 844×390 e 640×360; revalidar com habilidade e itens rápidos. Emulação não certifica aparelho real. Ver [relatório v0.4.2](27-revisao-hud-mobile.md).

## Composição do HUD de toque — F4.5
Evidência que motivou: capturas do celular do proprietário (paisagem ~800×380 CSS): Bandagem sobre as barras, Correr dentro do painel de estado, Interagir sobre os botões superiores, habilidade encostada no minimapa. A causa era o posicionamento absoluto ancorado à base com medidas de retrato; o teste anterior só comparava controles entre si.

Contrato (`apps/web/src/hud-layout.css`), por zonas e com composição própria para retrato e paisagem:
- Faixa superior: estado compacto à esquerda (nome + sede/fadiga numa linha, vida, stamina; essência e chip da habilidade saem do HUD de toque — ficha e botão os mostram); minimapa compacto à direita com espaço reservado; ficha/pausa/objetivos em área própria (à esquerda do minimapa em paisagem; abaixo dele em retrato).
- Polegar esquerdo: movimento; Correr ao lado (paisagem) ou acima (retrato); itens rápidos em linha acima do Correr, nunca sobre o estado.
- Polegar direito: ataque analógico (tocar/segurar/arrastar, setor real) com pesado, esquiva, bloqueio e habilidade em arco; cancelar (×) à esquerda do arco, longe do minimapa. Botão da habilidade mostra o nome dela e a recarga.
- Interação: pílula "Interagir · alvo" junto ao arco (ao lado em paisagem, acima em retrato); o aviso de interação separado deixa de existir no toque.
- Coluna central: avisos, dicas, faixa de área, objetivos e tutorial só entre a faixa superior e os controles; centro livre para personagem, inimigos e antecipações.
- Uma única escala (`--s`, limitada por orientação/altura) para arco, analógico e faixas reservadas. Safe areas, modo canhoto espelhado, alvos ≥ 48 CSS px.
- Aceite: `e2e/hud-composition.spec.ts` no pior caso (habilidade + recarga, dois itens, interação, ameaça, mensagem) em 360×640, 390×844, 394×876, 412×915, 640×360, 800×380, 844×390, 915×412, escalas 0,8/1/1,4 e canhoto, verificando controles × controles, × barras/minimapa/itens, textos × controles e saída da tela; gaveta de objetivos aberta também.

## Visibilidade e câmera — F4.5
- Visto × ouvido: a view diferencia `perception: 'seen' | 'heard'`. Visto = parte do corpo em linha de visão (centro ou bordas) até 600 px, ou a ≤ 60 px. Ouvido = só uma onda sonora no ponto aproximado (meio tile), sem corpo, nome, aparência ou intenção. Grade de barras fechada não bloqueia a visão (portão maciço, paredes, pilares e entulho bloqueiam).
- Personagens entram (≈ 0,26 s) e saem (≈ 0,32 s) do campo de visão com transição, sumindo **na última posição vista** — nenhuma posição nova é revelada.
- Câmera: canvas reavaliado em resize/orientationchange/visualViewport/ResizeObserver; vinheta e iluminação fixas na tela compensam o zoom da câmera (antes escalavam em torno do centro); aberturas de luz desenhadas depois do movimento da câmera. Fora do mapa há uma borda de sombra explícita, não um vazio.

## Campo de testes — F4.4
Menu → Campo de testes abre uma sessão temporária, com painel inicialmente aberto e simulação pausada. Seleção explícita dos três Aspectos; trocar de Aspecto reinicia o cenário. Comandos: reiniciar, recuperar, repor/soltar ou recolher criatura, zerar recarga, limpar efeitos e apagar mapa conhecido. Retomar aplica as regras normais de combate/habilidades. Selo **CAMPO DE TESTES** reabre o painel; Pausa também oferece esse acesso. Queda abre recuperação, nunca morte da campanha. Ficha e inventário continuam disponíveis, sem Encerrar sessão de campanha. Autosave, salvar, exportar, importar e checkpoint da campanha não operam nesse runtime; sair/recarregar descarta a sessão. HUD de dois polegares preservado; selo não ocupa controles nas quatro viewports alvo. O painel rola em telas menores, com botões ≥48 CSS px. Contrato e roteiro em [29](29-campo-testes.md).

[Índice](../README.md) · [Fontes e decisões](20-fontes.md)

## F5 — Reino dos Sonhos e Desperto
Travessia do solstício, Despertar e conclusão têm sequências próprias, puláveis e estáticas com movimento reduzido; não reproduzem a entrada histórica do Pesadelo. HUD/ficha distinguem Adormecido e Desperto. A essência desbloqueada aparece também no HUD mobile. Segunda habilidade: R no teclado, Y no gamepad, botão Desperto no arco de toque com nome/recarga, confirmar ao soltar e cancelar no ×. O arco cresce e a área reservada para interação acompanha; validar as duas habilidades com consumíveis, interação e escalas/canhoto nas oito dimensões da F4.5. Ver [32](32-relatorio-f5.md).

## F5.1 — diálogo, foco e mira
Modal bloqueia bindings de gameplay: Espaço, Enter e Tab operam os controles nativos; Tab fica no diálogo e Esc fecha/cancela sem abrir outro painel por trás. Gamepad navega somente o diálogo superior. Fala e respostas têm rolagem independente; fechar fica no cabeçalho. Em paisagem curta, fala e respostas ocupam duas colunas. Repetição de Enter/Espaço não avança respostas em cadeia. Inspeção e diálogo usam retratos do catálogo completo, incluindo NPCs F5.
Mouse só mira após entrar no canvas: não há alvo fantasma no canto na entrada. Retícula de contraste no ponto real, tamanho em pixels de tela, destaque apenas para criatura vista e setor sutil do alcance corpo a corpo. A retícula distante não é promessa de alcance à distância; o setor permanece junto ao corpo. Toque mantém ataque analógico, alcance e cancelamento. Ver testes vigilia-revision.spec.ts e HUD geométrico.

Foco inicial na ficha fica em Fechar. Um botão de gamepad mantido durante o fechamento não reabre a interação; um analógico estático não toma a mira de uma atividade nova do mouse. O A usado para abrir diálogo não seleciona também sua primeira resposta.
