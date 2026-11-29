# Revisão do Claude e novo HUD mobile — v0.4.2

**29/11/2026 · F4.2 · trabalho direto na main, conforme pedido do proprietário**

## Revisão da entrega anterior

Foram revisados os três commits do Claude (`e4f10b6`, `f2963f0`, `6afbda3`), o código, o relatório 26 e o HUD no navegador interativo do Work. Na chegada desta revisão, origin/main estava em `53af072`; a F4.1 estava apenas em `codex/shadow-slave-playtest-f4-1`. O histórico foi integrado por fast-forward à main, preservando o trabalho e os commits originais.

**Aproveitado:** snapshot síncrono antes de abrir IndexedDB, consumo de eventos autoritativos para checkpoints, proteção por trajetória, minuto terminal, tutorial, objetivos derivados das pistas, Feitiço narrativo e sinais de combate. A correção de checkpoint é coerente com as causas descritas no código; a regressão completa pela interface continua obrigatória.

**Rejeitado na revisão criativa:** a F4.1 resolveu a deformação do botão, mas manteve movimento + analógico de mira + ataque separados. Passar um teste de três dedos não atende à ergonomia de dois polegares solicitada. O proprietário pediu ataque analógico e habilidades em um hub comum aos jogos mobile. Essa decisão substitui o layout anterior do relatório 26.

![HUD anterior do Claude](evidencias/f4-2/antes-hud-paisagem.jpg)

## Implementação

- Analógico de movimento à esquerda; botão de ataque básico maior à direita, que também recebe o arraste de mira. Nenhum terceiro analógico.
- Toque inicia um básico; segurar repete na soma dos tempos de preparação/contato/recuperação da arma existente. Não há mudança de dano, stamina, i-frames ou dificuldade da engine.
- Arrastar direciona o ataque, move o núcleo visual do botão e exibe círculo e setor azul com raio/ângulo de `COMBAT`. O preview é desenhado a cada frame, inclusive antes de confirmar o pesado, nos perfis low e high. Um golpe já comprometido mantém as regras de direção/recuperação da engine.
- Assistência continua disponível no toque rápido; não redireciona uma mira manual arrastada.
- Pesado e habilidade desbloqueada ocupam o arco de ações com esquiva e bloqueio. Pesado/habilidade confirmam ao soltar; arrastar até ×, pointercancel e perda de captura cancelam a confirmação. No básico, × interrompe repetição futura; não desfaz golpe iniciado.
- A habilidade atual continua contextual: Marca do Limiar não ganhou projétil ou cone de dano fictício. O botão e seu cancelamento estão preparados; geometria de futuras habilidades precisa refletir a regra real.
- Interação contextual e corrida junto ao movimento. Ícones SVG próprios e rótulos; foco/acionamento de botões por teclado preservados.
- Limpeza de movimento, mira, fila, repetição e corrida ao pausar, abrir ficha/modal, perder foco, girar a tela, morrer ou esconder controles. Gestos têm donos por pointerId; pointerup tardio não ressuscita gesto cancelado.
- HUD compacto nas bordas: vida/stamina/necessidades, minimapa, ficha, pausa e objetivos. Legenda também acessível na gaveta de objetivos. Centro livre para o mundo; safe areas e modo canhoto preservados.
- Câmera em retrato aproxima o campo de jogo, em vez de reduzir todo o mapa à largura da tela. Colisões, alcance e velocidades continuam em unidades da engine.
- Removidas as regras de toque da F4.1 que conflitavam com o novo layout. Capturas de regressão passam a ir para test-results, preservando as evidências históricas.
- Versão externa atualizada para 0.4.2, incluindo o lockfile raiz. Sem mudança de schema/content version do save.

## Contrato e validação

Contrato atualizado em [UI/UX](15-ui-ux.md), [cross-platform](23-cross-platform.md), [QA](18-qa.md), roadmap e CLAUDE.md. F5 não iniciada. A preferência de trabalhar diretamente na main está registrada para evitar novas branches por padrão.

Testes novos:

1. Cinco testes do InputAdapter: cadência, parar ao soltar, direção independente sem snap, assistência em toque rápido, confirmação de direção ao soltar e reset de lifecycle (alguns cenários agrupados).
2. Navegador Chromium com toque via CDP, em retrato e paisagem: dois dedos para movimento/ataque, repetição e preview, pesado sem custo durante mira, cancelar sem atacar, confirmação dirigida, pointercancel, pausa e rotação.
3. Geometria em 360×640, 390×844, 844×390 e 640×360, escalas 0,8/1/1,4 e modo canhoto: alvos de pelo menos 48 CSS px, sem sobreposição entre controles nem saída da viewport. Em telas pequenas, escala dos controles é limitada para manter ergonomia.
4. Regressão F4.1 inclui habilidade desbloqueada, itens rápidos, rotação e duas resoluções por interface; a navegação das rotas longas usa teclado com leitura diagnóstica, não constitui conclusão integral por toque.

Resultados reais nesta revisão: `npm run check` passou (conteúdo válido, lint, TypeScript, **46/46 testes**, build). `npm run e2e` passou com **26 aprovados, 19 pulados por escopo, 0 falhas**, em 6 minutos. Incluiu morte/recuperação/reload de Crônica, evacuação, negociação, controle simulado, offline, export/import, background e os gestos novos. Os 19 pulados: 3 capturas opcionais; 2 repetições de Crônica; 2 de evacuação; 2 de negociação; 1 multitouch desktop; 4 gestos/layout mobile no desktop; 2 gamepad mobile; 1 offline redundante; 2 export/import redundantes. Capturas de gestos são de emulação Chromium; capturas JPG de inspeção manual do agente são do navegador do Work.

Após o acabamento de acessibilidade e legenda, check completo novamente aprovado. Regressão dirigida adicional do pesado/cancelamento/teclado: **2 aprovados, 1 pulado (desktop)**. Segurar Espaço no botão Bloquear ativa defesa; usar Espaço no botão Atacar não vaza para o atalho de esquiva.

## Evidências

- [HUD final paisagem](evidencias/f4-2/depois-hud-paisagem.jpg)
- [HUD final retrato e câmera aproximada](evidencias/f4-2/depois-hud-retrato.jpg)
- [Mira ativa em paisagem — gesto de dois dedos](evidencias/f4-2/mobile-paisagem-844-mira-ativa.png)
- [Mira ativa em retrato — gesto de dois dedos](evidencias/f4-2/mobile-retrato-390-mira-ativa.png)
- [Adormecido com botão de habilidade desbloqueado](evidencias/f4-2/adormecido-habilidade.png)

![Setor real durante ataque analógico](evidencias/f4-2/mobile-paisagem-844-mira-ativa.png)

## Limitações

Nenhum Android/iPhone físico, Safari real, gamepad físico ou playtest humano contínuo foi realizado nesta revisão. Não certificar ergonomia física, áudio ou desempenho sustentado de aparelho com base em emulação. A leitura de `castSkill1` confirma que `memorize_route` altera o mapa explorado, enquanto `mark_passage` e `sense_absence` ainda apenas emitem `abilityUsed` e iniciam o estado de cast; não há efeito adicional implementado. Essa lacuna da entrega anterior está registrada: esta revisão muda a entrada da habilidade, não cria regras novas de Aspecto. Não foram redesenhados arte de personagens, catálogo de Aspectos ou campanha.

[Índice](../README.md) · [Playtest original](25-playtest-work-f4-1.md) · [Entrega anterior do Claude](26-relatorio-f4-1.md)
