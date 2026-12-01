# Cross-platform, controles e distribuição

**Shadow Slave: Echoes of Fate — v0.3 | 29/11/2026 | Action RPG multiplataforma**

## Plataformas
Uma engine e conteúdo compartilhados. Desktop Windows/macOS/Linux via navegador; Android e iOS/iPadOS via navegador mobile/PWA onde suportado. Web/PWA é entrega inicial, não APK/IPA/Steam. Empacotamento futuro opcional (Capacitor mobile, Tauri/Electron desktop) após avaliar custos, assinatura e lojas.
| Ambiente | Input | Validação alvo |
|---|---|---|
| PC | teclado/mouse, gamepad compatível | Chromium/Firefox/Safari conforme OS |
| Android | multitouch, gamepad opcional | Chrome real + emulação |
| iOS/iPadOS | multitouch, gamepad opcional | Safari real + emulação |
Detectar capacidades; não pressupor instalação, fullscreen, vibração, gamepad ou persistência universal. Mobile sem periféricos deve concluir MVP.
## Input e layout
InputAdapter: move, aim, attackLight/Heavy, block,dodge,sprint,interact,skill1–4,memory1–4,pause,inventory,map,spell. Vetores normalizados, deadzone 0,15 ajustável, remapeamento, mouse/stick/touch e assistência opcional; multitouch pointer IDs, capture/cancel, limpar held no blur/desconexão. Mesmas regras. Botões ≥48 CSS px, escala e mão dominante opcional. PC alvo 1280×720, mobile 360×640 até tablets, paisagem recomendada, retrato funcional. Safe areas, dynamic viewport, aspect preservado, zoom sem alterar alcance. Menus scrolláveis/acessíveis; resize não reinicia jogo.
## Performance e lifecycle
Atualização F4.2: mobile deve mover/mirar/atacar com dois polegares; mira integrada ao botão de ataque, ações em arco e cancelamento por arraste. Preview usa geometria real de combate; direção manual não sofre snap da assistência. Resize/blur/modal limpam captura e repetição; não reiniciar trajetória. Em retrato estreito e paisagem baixa, escala dos controles limitada para manter alvos ≥48 px sem sobreposição. Contrato completo em [UI/UX](15-ui-ux.md). F4.3: habilidade Rank 1 usa a mesma entrada `skill1` em todos os dispositivos (Q, X/Quadrado, botão Habilidade com confirmar ao soltar/cancelar no ×); layout revalidado com habilidade + itens rápidos nas quatro viewports ([relatório 28](28-relatorio-f4-3-habilidades.md)).

Alvo 60 FPS desktop/mobile intermediário, 30 FPS low; lógica fixa 60Hz. Estresse inicial 20 agentes locais; não garantia universal. DPR 1–2, atlas/cache, culling/pool, partículas/luz limitadas, Canvas fallback. Background/blur pausa motor, áudio, inputs; salvar checkpoint seguro, retomar explicitamente. Sem catch-up offline. Context loss pausa e reconstrói visual do snapshot.
## Saves
F4.5: composição de toque refeita por zonas, separada para retrato e paisagem (ver [UI/UX](15-ui-ux.md#composição-do-hud-de-toque--f45)); canvas acompanha rotação, barras do sistema e visualViewport; camadas fixas sem zoom indevido. Dimensões cobertas por emulação: 360×640, 390×844, 394×876, 412×915, 640×360, 800×380, 844×390, 915×412. Dispositivo físico testado pelo proprietário (capturas da v0.4.4); a v0.4.5 ainda **não** foi testada em aparelho físico.

F4.4: **Campo de testes** disponível no mesmo menu em todos os dispositivos, sem depender de modo diagnóstico. O cenário usa a mesma engine e o mesmo hub mobile, com painel scrollável e sessão só em memória. Não chama persistência de saves, não restaura checkpoints, não exporta/importa e não promove seu estado a campanha. Preferências de áudio/acessibilidade/controles continuam globais. Descartar o campo não apaga a trajetória. Ver [relatório 29](29-campo-testes.md).

IndexedDB por origem e perfil. Export JSON versionado via download/share suportado; import file input, validar schema, tamanho inicial 10 MiB, versão, IDs, integridade; preview e confirmação, backup/rollback. Portabilidade manual PC↔mobile, não cloud sync. Browser/OS pode limpar armazenamento; orientar export periódico. Cloud saves/autenticação expansão autorizada.
## PWA
Manifest nome/ícones gerados/start_url relativo/display standalone/theme; service worker assets versionados, offline após primeira visita/cache bem-sucedido. HTTPS/localhost; instalar não é obrigatório. Indicar offline/update, ativar update em menu seguro após save, preservar migrações. Testar cold start offline, reload, versão e falha de storage. Áudio desbloqueado por gesto.
## Aceite
XP-01 mesma build web; XP-02 conclusão touch e teclado; XP-03 gamepad compatível; XP-04 portrait/landscape sem input preso; XP-05 offline após cache; XP-06 export/import; XP-07 pause/background; XP-08 FPS por perfil; XP-09 sem serviços pagos; XP-10 registrar testes reais e lacunas (não certificado sem teste). Ver [QA](18-qa.md).

[Índice](../README.md) · [Fontes e decisões](20-fontes.md)

## F5 — paridade
Fases dream e desperto usam LIVE_PHASES no runtime, input, áudio e cena. Segunda habilidade R/Y/Desperto; ações/custos iguais em todos os dispositivos. HUD mobile mostra essência desbloqueada e reserva o arco ampliado. Checkpoints Crônica abrangem Reino dos Sonhos e abrigo. Saves schema 1 continuam válidos com campos novos opcionais; upgradeState reabre apenas conclusão antiga do MVP. Morte mais recente impede Continuar em slots antigos. Configurações e Campo de testes mantêm seus contratos. Hardware real continua pendente; ver [32](32-relatorio-f5.md).

## F5.1 — fluidez e diálogo
Mesmo movimento durante ataque/cancelamento de esquiva em teclado, toque e gamepad (engine única). Modais retêm foco e não capturam Espaço/Tab como comandos de combate. Layout de fala/respostas adapta-se a paisagem curta, mantendo alvos de 48 px. Retícula de mouse só no canvas e independente do zoom. Validação via Chromium/Playwright em desktop e mobile emulado; não certifica hardware Android/iOS, Safari ou gamepad físico.
