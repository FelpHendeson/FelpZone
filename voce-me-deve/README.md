# Você Me Deve

App para anotar o que um deve ao outro, num grupo compartilhado: o casal, a família ou os amigos.
Vale dinheiro ("R$ 50 do lanche") e também favores ("um almoço", "um abraço", "uma saída ao shopping").

![Grupo](docs/telas/2-grupo.png)

## Como funciona

- **Conta com usuário e senha.** Depois de entrar com senha, o app oferece ativar a **entrada com digital,
  rosto ou PIN** do aparelho (passkeys/WebAuthn). Nas próximas vezes, um toque basta.
- **Grupos com convite.** Quem cria o grupo manda um link ou código. Quem recebe cria a conta (ou entra) e já
  cai no grupo. Uma pessoa pode estar em vários grupos.
- **Dívidas.** Qualquer pessoa do grupo anota, escolhendo **quem deve** e **a quem é devido**. Cada dívida guarda
  o tipo (dinheiro, comida, carinho, passeio, favor, outro), a descrição, o valor (se for dinheiro), uma
  observação, quem anotou e a **data de criação**.
- **Nada se apaga.** Uma dívida nunca é apagada nem editada. Ela só pode:
  - ser **paga**, registrando como: *conforme o prometido* ou *em troca de outra coisa* (dizendo o quê);
  - ser **cancelada**, com o motivo em texto livre.
- **Só quem tem a receber** pode marcar como paga ou cancelar.
- Cada mudança fica num **histórico** com data e autor.

Essas regras valem no próprio banco (gatilhos em `src/lib/schema.ts`): mesmo um erro no código do app não
consegue apagar uma dívida, alterar o que foi combinado, encerrar duas vezes ou deixar outra pessoa encerrar.

| Início | Nova dívida | Pagando | Paga |
| --- | --- | --- | --- |
| ![](docs/telas/1-inicio.png) | ![](docs/telas/3-nova-divida.png) | ![](docs/telas/5-pagando.png) | ![](docs/telas/4-divida-paga.png) |

## Tecnologia

- Next.js 16 (App Router, Server Actions), sem framework de CSS. Pensado para celular e instalável
  como app (PWA: "Adicionar à tela inicial").
- Postgres. Em desenvolvimento, sem configurar nada, usa o **PGlite** (Postgres embutido, gravado em
  `.data/`). Em produção, usa `DATABASE_URL`: hoje um Prisma Postgres (driver `pg`); se
  o endereço for do Neon, usa o driver HTTP do Neon.
- Passkeys com `@simplewebauthn/server` e `@simplewebauthn/browser`.
- Senhas com `scrypt` (do próprio Node), sessões em cookie `httpOnly` com o token guardado em hash.

## Rodar

```bash
npm install
npm run dev          # http://localhost:3000
```

Pela configuração do FelpZone (`.claude/launch.json`), o app sobe na porta 5177.

A entrada com digital funciona em `localhost` e em HTTPS. Para testar no celular, use o endereço publicado
(HTTPS): pelo IP da rede local (`http://192.168...`) o navegador não libera passkeys.

## Testes

```bash
npm test             # regras e travas do banco (Vitest + PGlite em memória)
npm run typecheck
npm run lint
npx playwright test  # fluxo completo com duas pessoas e digital (autenticador virtual)
```

O teste de ponta a ponta usa o servidor da porta 5177 (ou sobe um). Para usar um Chromium já instalado
de outra versão do Playwright: `PW_CHROMIUM_PATH=caminho/do/chrome.exe`.

## Publicar na Vercel

1. Importe o repositório com **Root Directory** `voce-me-deve`.
2. Adicione um banco Postgres pela Marketplace (Prisma Postgres ou Neon). Ele cria `DATABASE_URL`.
3. Publique. As tabelas são criadas sozinhas no primeiro acesso.

## Próximos passos possíveis

- Dívida dividida entre várias pessoas ("os três me devem a pizza").
- Avisos no celular quando alguém anota uma dívida para você.
- Sair de um grupo e trocar o código de convite.
- Limite de tentativas de senha.
