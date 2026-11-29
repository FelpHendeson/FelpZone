# Claude Code — Echoes of Fate v0.4.2 (contrato base v0.3)
Trabalhe exclusivamente em shadow-slave-echoes-of-fate/. Usuário dirige a criação; Claude executa arquitetura, código, arte procedural, conteúdo, QA e integração. Preserve outros projetos e alterações existentes. Não pressupor autorização de deploy, serviços pagos ou lojas.
## Leitura
README.md, docs/00-visao.md, docs/01-gdd.md, docs/06-progressao.md, docs/07-combate.md, docs/13-tdd.md, docs/14-arte.md, docs/15-ui-ux.md, docs/19-roadmap.md, docs/21-claude-execution.md, docs/22-visual-procedural.md, docs/23-cross-platform.md. Ler documentos específicos do sistema. v0.3 substitui decisões anteriores incompatíveis.
## Estado e comandos
v0.4.2: MVP F1A–F4 + consolidação F4.1 + revisão do HUD mobile (docs/27-revisao-hud-mobile.md). F5 bloqueada até revisão criativa. Handle window.__eof só com ?debug=1 ou Diagnóstico (E2E usa ?debug=1). `npm run check` (conteúdo+lint+typecheck+vitest+build), `npm run e2e` (Playwright). Pacotes: packages/engine, packages/content, packages/visual, apps/web.
## Preferência do proprietário
Trabalhar diretamente na `main`, preservar alterações existentes, commits e push normais (sem force push); não criar branches/PRs salvo novo pedido. Push da pasta do jogo na main aciona deploy automático na Vercel. Revisão/correção e publicação desta F4.2 foram autorizadas; não presumir autorização para expansões futuras.
## Regras
- Action RPG 2D top-down real-time: movimento livre, câmera, colisão, ataque, esquiva, exploração; sem turnos, arena por zonas, idle ou chat puro.
- Phaser 3 + TS strict, React/Vite, engine fixed 60 Hz, RNG seedado, input abstrato, colisão/dano autoritativos na engine, Phaser renderiza snapshots, UI recebe PlayerView filtrada.
- Cross-platform: PC Windows/macOS/Linux, Android/iOS web/PWA; teclado/mouse, touch multitouch e gamepad quando suportado. Paisagem recomendada, retrato funcional. Offline após cache inicial, IndexedDB e export/import de saves. Sem sync presumido.
- Mobile usa dois polegares: movimento à esquerda; ataque básico analógico à direita, com arraste para direção e setor de alcance real. Pesado/habilidade em arco, confirmação ao soltar e cancelamento; não reintroduzir analógico de mira separado ou layout que exija três dedos para mover/mirar/atacar. Ver docs/15-ui-ux.md.
- Arte original modular SVG/texturas/rigs articulados, animação procedural, perfis low/high, sem API de imagem ou spritesheets externas obrigatórias.
- NPCs autônomos, sem level scaling, Defeitos validados, loot idempotente, morte persistente, Primeiro Pesadelo termina Adormecido. Pausa e background congelam simulação; nada de progresso offline.
- F1A/F1B contratos e protótipo action com touch; F2–F4 vertical slice. Não avançar F5 sem revisão criativa. Testar lint/typecheck/unit/build/e2e, screenshots desktop/mobile, dispositivos reais quando disponíveis; registrar resultados reais e lacunas.
- Subagentes opcionais: engine, gameplay, arte/UI, conteúdo, QA; escopos separados. Inspecionar git status antes de editar. Commits pequenos quando autorizados, sem force push.
- JSON validado, handlers tipados sem eval. [C] cânone, [I] interpretação, [O] original, [A] adaptação, [E] especulação. Projeto de fã não oficial.
