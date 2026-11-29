# Plano de execução para Claude Code
**v0.2 | 29/11/2026**
## Responsabilidades
Diretor criativo (usuário): experiência, aceitação do conceito, alterações de escopo e decisões de licença. Claude: arquiteto, programador, designer visual, autor de conteúdo, QA e integrador. A execução depende das permissões do ambiente. Subagentes são opcionais, não requisito; não pressupor trabalho assíncrono ou acesso a ferramentas pagas.
## Ordem operacional
0. Inspecionar repositório, status, instruções ancestrais, runtime Node e package manager; ler CLAUDE.md e docs referenciados; registrar conflitos. Não substituir outros projetos.
1. Criar plano por gate, contratos TS e estrutura mínima. Engine (F1A): GameState, commands/events, RNG, scheduler, reducer, persistência, invariantes. QA: replay, idempotência, save e schema.
2. Arte/UI (F1B): tokens, protótipo SVG retrato, criatura e cisterna, mapa interativo, screenshot desktop/mobile. Pode ocorrer em paralelo com engine após fixar PlayerView. Não alterar engine para acomodar decoração.
3. F2: criação e sintomas, telas de menu/save, mapa/cena, acessibilidade. F3: implementar Vigília Partida, NPCs, relógio, combate por zonas, três rotas reais, derrota. F4: avaliação determinística, Aspecto/Defeito, Feitiço, retorno Adormecido e final da vertical slice.
4. QA independente quando possível; rodar scripts de lint/typecheck/test/build/e2e, capturar screenshots 1440×900 e 390×844, registrar falhas reais. Corrigir regressões antes de declarar gate concluído. Revisar com o diretor antes de expandir para F5.
## Divisão opcional de agentes
Orquestrador: contratos, integração, decisões e gates; Engine: packages/engine e testes unitários; Conteúdo: packages/content e JSON, sem alterar regras; UI/Arte: apps/web e packages/visual; QA: tests/e2e e relatórios. Cada agente recebe escopo de arquivos e critérios. Não editar mesma interface em paralelo. Se não houver agentes, Claude principal executa na mesma ordem.
## Critérios de entrega
- Nova partida funcional, personagem visual distinto, mapa navegável, ações contextuais, arena visual, três soluções e falha, avaliação, Aspecto e ficha; sem API de imagem ou IA necessária.
- Save/restore, replay, UI adaptável e teclado; nenhum erro crítico nos testes executados.
- README com comandos reais, decisões, limitações, lista de arquivos e evidências de teste; manter documentação sincronizada.
- Não exigir que o usuário programe ou produza sprites. Solicitar ativo externo apenas se uma fase futura explicitamente aprovada exigir; oferecer fallback procedural.
## Prompt inicial sugerido
Leia CLAUDE.md e docs/21-claude-execution.md. Trabalhe somente nesta pasta. Inspecione o projeto e execute F1A e F1B, com testes e protótipo visual original SVG. Integre F2–F4 conforme gates, sem dependência de APIs pagas ou assets externos. Preserve o restante do repositório. Documente resultados e bloqueios reais; não alegue testes não executados. Pare no gate F4 para revisão criativa, sem publicar o jogo.
[Índice](../README.md)
