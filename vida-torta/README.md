# Vida Torta (título provisório)

Simulador de vida em texto, original, no estilo "escolhas por ano". Humor ácido e sombrio-cômico, mundo próprio.

## Estado atual
M0 a M5 aprovados. M6 (bugs, gênero nos textos, economia, causas de morte e teste de simulação em massa) concluído e aguardando aprovação. Roadmap em [`docs/07-roadmap-e-marcos.md`](docs/07-roadmap-e-marcos.md).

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

## Como jogar (M1 e M2)
Crie um personagem (nome e país fictício), clique em "Começar a vida" e a cada ano escolha como reagir aos eventos. A vida termina com um resumo e uma frase final. O progresso fica salvo no navegador (localStorage).

## Deploy
Projeto `vida-torta` na Vercel, com raiz em `vida-torta/`. Cada push na `main` gera deploy de produção: https://vida-torta.vercel.app

## Estrutura
`src/engine` (motor puro), `src/content` (dados), `src/state` (store e save), `src/ui` (telas), `assets/` (imagens cruas, processadas e manifesto), `docs/` (spec).

## Próximos passos
Ver o roadmap; cada marco termina com aprovação do Felipe.
