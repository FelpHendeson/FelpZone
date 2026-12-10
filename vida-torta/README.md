# Vida Torta (título provisório)

Simulador de vida em texto, original, no estilo "escolhas por ano". Humor ácido e sombrio-cômico, mundo próprio.

## Estado atual
M0 (setup) concluído. Próximo: M1 (loop de envelhecer um ano). Roadmap em [`docs/07-roadmap-e-marcos.md`](docs/07-roadmap-e-marcos.md).

## Tecnologia
Next.js (App Router) + TypeScript, Zustand, Zod, Vitest, CSS Modules.

## Como executar
```bash
npm install
npm run dev        # http://localhost:3000
npm test
npm run lint
npm run typecheck
```

## Estrutura
`src/engine` (motor puro), `src/content` (dados), `src/state` (store e save), `src/ui` (telas), `assets/` (imagens cruas, processadas e manifesto), `docs/` (spec).

## Próximos passos
Ver o roadmap; cada marco termina com aprovação do Felipe.
