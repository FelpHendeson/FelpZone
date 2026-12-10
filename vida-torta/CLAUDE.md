# Vida Torta — regras curtas para agentes

Simulador de vida em texto, original. A spec completa está em `docs/` (comece por `docs/00-indice.md`; fonte da verdade é o Notion).

- Leia `docs/02-forma-de-trabalhar.md` antes de agir: uma etapa por vez, parar para aprovação ao fim de cada marco, nunca apagar arquivos (mover para `_to_delete/`), nunca digitar senhas nem alterar contas.
- Motor em `src/engine/` é TypeScript puro (sem React), com seed e testes. Conteúdo em `src/content/` (dados validados por Zod).
- Originalidade total: nada de textos, nomes ou arte de outros jogos; nenhum prompt de imagem cita jogos, marcas ou artistas.
- Mobile-first (360 px). Português do Brasil, direto.
- Antes de concluir: `npm test`, `npm run lint`, `npm run typecheck`.
