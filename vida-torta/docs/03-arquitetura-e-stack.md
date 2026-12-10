# 3. Arquitetura e Stack

## Stack
- Next.js (App Router) + TypeScript.
- Estado do jogo: Zustand. Save em localStorage no MVP.
- Validação dos dados de conteúdo: Zod.
- Testes: Vitest (motor de eventos deve ter testes).
- Estilo: CSS Modules ou Tailwind, o que o repositório já usar.
- Deploy: Vercel (M5).
- API Node/TS e save na nuvem: só depois do M5, se o Felipe quiser.

## Onde fica o código
- Monorepo FelpZone (GitHub FelpHendeson/FelpZone). Decisão do Felipe em 2026-12-10: dentro do monorepo.
- Pasta efetiva: `vida-torta/` na raiz do monorepo (a spec dizia `apps/vida-torta/`, mas o README do FelpZone manda uma pasta por ideia na raiz e o repo não tem `apps/`). Ver Diário de Bordo.

## Estrutura sugerida
```
vida-torta/
  docs/            (cópia da spec e DIARIO.md)
  CLAUDE.md        (regras curtas apontando para docs/)
  src/
    engine/        (motor puro, sem React: sorteio, condições, efeitos)
    content/       (JSON: eventos, carreiras, nomes, finais)
    state/         (store Zustand + save/load)
    ui/            (telas e componentes)
  assets/
    raw/           (saída crua do gerador de imagens)
    processed/     (recortadas, redimensionadas)
    MANIFEST.json  (arquivo, prompt, data, status)
  tests/
```

## Princípios
- O motor (`engine/`) é TypeScript puro e testável, sem importar React.
- Aleatoriedade com semente (seed) para reproduzir bugs e testar.
- Conteúdo em dados, validado por schema ao iniciar. Evento inválido deve falhar no teste, não em produção.
- Mobile-first: tela de 360 px de largura é a referência.
