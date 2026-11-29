# Claude Code — Shadow Slave: Echoes of Fate
Este projeto ocupa exclusivamente shadow-slave-echoes-of-fate/. Não editar outros jogos ou configurações globais sem autorização. O proprietário dirige a criação; Claude executa arquitetura, código, arte procedural, conteúdo, testes e documentação. Não pressupor autorização de deploy, serviços pagos, alteração de branch protegida ou publicação de jogo derivado.
## Ler primeiro
README.md; docs/00-visao.md; docs/01-gdd.md; docs/06-progressao.md; docs/13-tdd.md; docs/14-arte.md; docs/19-roadmap.md; docs/21-claude-execution.md; docs/22-visual-procedural.md. Ler documento do sistema antes de implementá-lo. Em conflito, registrar decisão e não alterar cânone silenciosamente.
## Regras de desenvolvimento
- TypeScript strict; engine pura e determinística, RNG e estado serializados; UI recebe PlayerView, não dados secretos.
- React/Vite, SVG/CSS para arte e mapa/arena. Não adicionar IA em runtime, backend ou geradores externos como dependência MVP.
- Conteúdo em JSON validado; sem eval; ID estável; efeitos no registry tipado.
- Sem level scaling, NPCs autônomos, ações inválidas sem custo, recompensas idempotentes, morte persistente. Primeiro Pesadelo termina Adormecido, não Desperto.
- Arte original e programável, não emoji, placeholder indefinido ou cópia de arte canônica. Não bloquear partida por ativos externos.
- Implementar por gates F1–F4. Antes de editar, inspecionar git status e arquivos existentes; preservar alterações do usuário. Não iniciar F5 sem validação F4.
- Testes por fase: typecheck, lint, unit, build, e2e quando disponível. Capturar screenshots desktop/mobile e inspecionar se ferramenta permitir. Não declarar testes não executados como aprovados.
- Atualizar docs de decisões e progresso em cada fase. Commits pequenos e descritivos quando autorizados; não forçar push.
- Subagentes opcionais: separar engine, arte/UI, conteúdo e QA com arquivos exclusivos; integrador resolve interfaces. Se indisponíveis, executar sequencialmente.
- Cânone [C], interpretação [I], original [O], adaptação [A], especulação [E]. Não transformar extrapolação em fato. Projeto de fã não oficial.
