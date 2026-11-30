# Relatório F4.3 — habilidades Rank 1 funcionais (v0.4.3)

> Registro histórico. Na F4.5 (v0.4.5) o proprietário rejeitou a identidade destas habilidades; Marca do Limiar, Memorizar Rota e Sentir Ausência foram substituídas por Linha de Sal, Pegadas Frescas e Engolir o Som, com os mesmos IDs de Aspecto. Ver [relatório 30](30-revisao-f4-5.md).

**Shadow Slave: Echoes of Fate — v0.4.3 | 29/11/2026 | trabalho direto na `main`**

Projeto de fã não oficial. Esta entrega completa as habilidades que o catálogo já prometia ao Adormecido. F5 **não** foi iniciada e continua bloqueada até revisão criativa.

## Ponto de partida

- Referência: v0.4.2, commit `7a9f036` (F4.2, HUD mobile de dois polegares). Nenhum commit posterior na `main`; nenhuma branch remota continha trabalho desta etapa (as branches `claude/*`, `day3-*`, `docs/*` e `feat/ui-redesign` são de outros projetos/etapas e não foram tocadas).
- Pendência confirmada no relatório 27: em `castSkill1`, só `memorize_route` tinha efeito; `mark_passage` e `sense_absence` apenas emitiam `abilityUsed` e iniciavam o cast.

## O que mudou

### Regras (engine)
- Novo módulo `packages/engine/src/abilities.ts` substitui o `castSkill1` antigo. Validação antes do cast: Rank da alma ≥ 1 → Aspecto concedido → ator livre → recarga → custo (Adormecido não controla essência) → alvo. Toda rejeição emite `actionRejected` com motivo e não consome tempo, recarga ou efeito.
- **Marca do Limiar** (Guardião): grava a marca na passagem mais próxima (até 3 tiles). Passagens = portas declaradas em `maps.json → passages` (nova chave opcional, validada sobre piso; a clínica tem a *Porta da sala norte*) + saídas do mapa. A marca **impede criaturas hostis de atravessar** (colisão autoritativa via `ward.ts`, aplicada a movimento, investida, esquiva e recuo de criaturas); pessoas, jogador e boneco de treino passam; quem já está sobre a marca pode sair. Uma marca por vez; nova substitui. Recarga 2 s.
- **Memorizar Rota** (Cartógrafo): completa o mapa conhecido da área; repetir numa área já completa é rejeitado sem cast. Recarga 2 s.
- **Sentir Ausência** (Herdeiro do Vazio): raio de 8 tiles através de paredes; revela no mapa os lugares vazios (piso livre) e sinaliza objetos fora da linha de visão por 10 s. Não revela pessoas/criaturas. Recarga 12 s.
- `PlayerView` ganhou `ability` (nome, recarga 0..1, dica de contexto) e `abilityFx` (marcas e percepções do mapa atual) — só o que o personagem fez/percebeu.
- Objetivos do Adormecido agora dizem onde/como usar a habilidade do Aspecto sorteado e refletem a marca ativa.
- Estado salvo no campo opcional `GameState.abilities`. `schemaVersion` inalterado; saves v0.4.2 carregam sem migração.

### Interface
- Chip de habilidade no painel de estado (nome, tecla Q/X, pronta/recompondo, dica, barra de recarga); no toque a tecla é omitida.
- Botão **Habilidade** do arco mobile mostra varredura de recarga; confirmação ao soltar e cancelamento no × preservados (contrato F4.2 intacto: dois polegares, sem analógico de mira separado).
- Mensagens: uso válido em azul com o efeito (“Marca do Limiar gravada: Porta da sala norte…”); rejeições com motivo (recarga, sem passagem, rota já fixada, essência bloqueada) em vez de “Ação indisponível”.
- Mundo: marca azul com runa no piso (low e high), rótulo; anéis e rótulos sobre objetos percebidos, estáticos com redução de movimento. Minimapa: barra/quadrado vazado azul-claro e legenda.
- Dica única do Adormecido por efeito e dispositivo (teclado, gamepad, toque).

### Infraestrutura de teste
- Imports JSON do pacote de conteúdo usam `with { type: 'json' }`, permitindo que o Playwright gere saves com o próprio engine e os importe pela UI.
- `mobile-combat.spec.ts` gravava capturas em `docs/evidencias/f4-2`, sobrescrevendo evidência histórica a cada execução; agora grava em `test-results/` (o relatório 27 já previa isso).

Adaptações de design [A] (menor solução coerente, a revisar): ver [Aspectos § Habilidades Rank 1](05-aspectos.md#habilidades-rank-1-implementadas--f43-v043).

## Como testar no jogo
1. Conclua o Primeiro Pesadelo (qualquer rota) e desperte como Adormecido — ou importe um save desse ponto.
2. Abra a ficha (estrela) para ver o Aspecto. O chip “Habilidade” no canto superior esquerdo diz se ela está pronta e o que fazer.
3. **Guardião:** do ponto inicial a porta ao norte do salão está ao alcance — Q (teclado), X (gamepad) ou segurar/soltar **Habilidade** (toque). A marca aparece no piso e no minimapa. Afaste-se para o sul e tente de novo: “Nenhuma passagem ao alcance”. Use logo em seguida: “recompondo”.
4. **Cartógrafo:** Q completa o minimapa da clínica; repetir avisa que a rota já está fixada.
5. **Herdeiro do Vazio:** vá para a direita do salão (abaixo da sala norte) e use: o cartaz atrás da parede ganha um anel e o mapa revela a sala; some após 10 s.
6. No toque, arraste **Habilidade** até × e solte: nada acontece e não há recarga.

## Validação
Resultados reais desta entrega (Windows, Node 24, Chromium do Playwright, build de produção via `vite preview`):

- `npm run check`: conteúdo válido (6 mapas, 24 objetos, 5 NPCs, 3 Aspectos), lint, TypeScript, **55/55 testes** (46 anteriores + 9 novos em `abilities.test.ts`), build.
- Testes de unidade novos cobrem: marca gravada/recarga/persistência no save; rejeição por recarga e por falta de passagem sem cast, recarga ou alteração; criatura bloqueada pela marca e liberada sem ela, pessoa atravessa, criatura sobre a marca sai; rota completa e rejeição ao repetir; Sentir Ausência só sinaliza objetos fora de vista e no raio, revela piso, não revela pessoas, expira em 10 s e a recarga termina em 12 s; custo de essência > 0 falha antes do cast; save sem `abilities` (formato v0.4.2) passa no envelope, carrega e usa a habilidade; determinismo por hash; fora do Adormecido nada acontece.
- `npm run e2e` (54 execuções = 18 cenários × 3 projetos): **30 aprovados, 24 pulados por escopo, 0 falhas**, 5,5 min. Novos em `abilities.spec.ts`:
  - desktop: Q durante a pausa não executa nem dispara ao retomar; marca gravada com mensagem; recarga rejeitada sem alterar a recarga; longe da porta “Nenhuma passagem ao alcance” sem uso; **export → import** em outro contexto (390×844, toque) preserva a marca; Memorizar Rota completa o mapa e rejeita repetição; Sentir Ausência sinaliza o cartaz atrás da parede e a percepção some quando o tick passa do fim.
  - mobile retrato 390 e paisagem 844 (toque via CDP): arrastar **Habilidade** até × e soltar não usa, não inicia recarga e não registra na Crônica; tocar e soltar grava a marca e mostra recarga no botão; item rápido (Cantil) funciona com a habilidade desbloqueada; alvos ≥ 48 CSS px, sem sobreposição nem saída da tela com habilidade + dois itens rápidos em **360×640, 390×844, 844×390 e 640×360**.
  - Todos os saves usados nesses testes são gerados pelo engine sem o campo `abilities`, ou seja, no formato v0.4.2 — cobrem compatibilidade.
- Regressões da suíte anterior aprovadas na mesma execução: Crônica (morte após transição restaura checkpoint), evacuação e negociação completas pela UI (esta com toque, Adormecido, botão Habilidade e rotação), multitouch e gestos do HUD F4.2, background sem catch-up, offline + IndexedDB, export/import PC→celular, gamepad simulado.
- 24 pulados, todos por escopo do projeto (nenhum por falha): 5 da spec nova (toque no desktop = 1; os dois cenários de teclado nos dois mobiles = 4) + os mesmos 19 da v0.4.2 (3 capturas opcionais; 2 Crônica e 2 evacuação — rota longa só no desktop; 2 negociação — só paisagem; 1 multitouch desktop; 4 gestos/layout mobile no desktop; 2 gamepad mobile; 1 offline redundante; 2 export/import redundantes).
- Capturas (emulação Chromium, não aparelho): [evidencias/f4-3](evidencias/f4-3/) — [marca no desktop](evidencias/f4-3/desktop-marca-do-limiar.png), [rota](evidencias/f4-3/desktop-memorizar-rota.png), [ausência](evidencias/f4-3/desktop-sentir-ausencia.png), [toque retrato](evidencias/f4-3/mobile-retrato-390-habilidade-marca.png), [toque paisagem](evidencias/f4-3/mobile-paisagem-844-habilidade-marca.png) e as quatro resoluções por projeto.

![Marca do Limiar no retrato 360×640](evidencias/f4-3/mobile-retrato-390-360x640-adormecido.png)

## Publicação
- Commits na `main`: `366822e` (código e testes) e `d99166b` (documentação e evidências), enviados com push normal (`7a9f036..d99166b`), sem branch, PR ou force push.
- Deploy automático da Vercel verificado em produção: `https://echoes-of-fate-game.vercel.app/version.json` passou a responder `{"build":"0.4.3+d99166b.2026-11-29"}`, e o bundle servido (`assets/index-*.js`) contém o código das habilidades. Ou seja: **v0.4.3 está publicada**.
- Commits posteriores a `d99166b` que só registram esta seção de publicação também disparam deploy; o build servido passa a trazer o hash do commit mais recente, com o mesmo código de jogo.

## Limitações e pendências
- Sem aparelho físico Android/iOS, Safari real, gamepad físico ou playtest humano contínuo nesta entrega; capturas mobile são emulação Chromium. Não certificam ergonomia, áudio ou desempenho reais.
- Na entrega F4.3 não havia criatura hostil na clínica: a barreira era provada por teste de engine e visível no mundo, sem encontro jogável. **Atualização F4.4:** o [Campo de testes](29-campo-testes.md) oferece esse encontro fora da campanha, sem precisar iniciar F5. A clínica continua sem hostis.
- Adaptações [A] de regra (passagem, barreira, “ausência”) aguardam aprovação do proprietário.
- Habilidades de Rank ≥ 2 não implementadas (dependem de controle de essência, Desperto).
- O catálogo ainda não tem Aspectos de Rank 1; o Herdeiro do Vazio (Rank 6) é raríssimo no sorteio (já registrado no relatório 24).
- O teste de Sentir Ausência em E2E usa importação de save, não a rota completa pela UI (as rotas completas seguem cobertas por `f41.spec.ts`).

## Próxima etapa
Revisão criativa do proprietário sobre F4.1–F4.3 (inclusive as adaptações das habilidades). Só depois dela F5 (solstício, Bacia, Gateway, Desperto) pode começar.

[Índice](../README.md) · [Roadmap e estado atual](19-roadmap.md) · [Revisão anterior (F4.2)](27-revisao-hud-mobile.md)
