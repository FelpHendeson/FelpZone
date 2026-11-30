# F4.4 — Campo de testes isolado (v0.4.4)

> Atualização F4.5: o campo passou a demonstrar Linha de Sal, Pegadas Frescas e Engolir o Som; o botão "Apagar mapa conhecido" saiu junto com Memorizar Rota. Ver [relatório 30](30-revisao-f4-5.md).

**29/11/2026 · base: v0.4.3 `4f846e7` · entrega direta na main.**

Pedido do proprietário após a F4.3: permitir testar habilidades e combate sem refazer a campanha, inclusive a proteção da Marca do Limiar contra uma criatura. Área utilitária original [O], fora da narrativa. F5 não iniciada; sua revisão criativa continua pendente.

## Uso

1. No menu principal, abra **Campo de testes**. Não é necessário criar personagem nem usar `?debug=1`.
2. Escolha Guardião do Limiar, Cartógrafo do Eco ou Herdeiro do Vazio. Trocar de Aspecto reinicia a sessão, sem sorteio. O visitante é Adormecido com o Aspecto e Defeito corretos.
3. **Retomar teste** fecha o painel e roda a simulação. Controles normais: WASD/mouse, gamepad ou hub de dois polegares; Q / X / Habilidade usa a habilidade.
4. O selo **CAMPO DE TESTES** ou Pausa → Painel de testes permite reabrir o painel, que pausa tudo. Ficha/inventário continuam disponíveis.
5. **Sair do campo** volta ao menu; **Continuar** mantém a trajetória original. Recarregar a página também descarta o teste.

## O que experimentar

| Cenário | Passos e resultado |
|---|---|
| Marca contra hostil | Do ponto inicial, use Habilidade. Abra painel → Repor e soltar criatura → Retomar. A criatura tenta atravessar a única passagem e fica barrada. Painel → Limpar efeitos → Retomar: ela atravessa e ataca. O jogador atravessa a marca normalmente |
| Memorizar Rota | Escolha Cartógrafo, retome e use Habilidade. O minimapa da área fica completo. Repetir em rota completa é recusado. Apagar mapa conhecido permite repetir após a recarga |
| Sentir Ausência | Escolha Herdeiro do Vazio, retome e use Habilidade. Registro/caixa atrás da parede ao norte ganham percepção e marca no minimapa por 10 s. Não revela criaturas/pessoas. Recarga de 12 s |
| Combate | Saco de treino ao sul; criatura real do outro lado da passagem, inicialmente parada. Treinar ataque analógico, pesado, esquiva, bloqueio e itens rápidos com as regras existentes. Soltar a criatura inicia o confronto |
| Repetição | Recuperar personagem restaura vida/stamina, remove ferimentos e permite voltar após queda. Repor/recolher criatura a restaura e reposiciona. Reiniciar área refaz tudo. Zerar recarga mantém efeitos; Limpar efeitos remove marca/percepção e recarga |

Não há imortalidade automática, dano ampliado ou alteração de alcance/recarga por dispositivo. Ferramentas do painel são intervenções explícitas e exclusivas deste cenário. A área não tem saídas para mapas de campanha. Recolher a criatura é recomendado antes de praticar com o saco de treino; recuperar não a desativa.

## Isolamento e implementação

- Mapa `campo_testes` em `data/maps.json`; fábrica e comandos em `packages/engine/src/testField.ts`. Reutiliza criação/avaliação para construir o visitante e usa habilidades, colisão, combate e IA do jogo. Sem APIs de debug para entrar ou jogar.
- O runtime tem `isTestField`; o estado tem `flags.testField`. `save` recusa se qualquer marcador indicar teste, antes de chamar o armazenamento. Restaurar checkpoint e comandos de campanha são bloqueados. Troca de estado entre runtimes de campanha e laboratório é recusada.
- App recusa importação de estado marcado como teste e import durante o laboratório. Pausa não oferece salvar/exportar/importar. Ficha não oferece encerrar campanha. Autosave por fase, relógio ou segundo plano retorna sem gravação.
- Não altera formato de save nem migra saves existentes. Configurações de áudio/acessibilidade/controles continuam globais; o isolamento refere-se à trajetória e a seus registros/backups.
- Estado atual oficial no [roadmap](19-roadmap.md); instruções para continuidade em [CLAUDE.md](../CLAUDE.md). Não iniciar F5 como consequência desta entrega.

## Validação

- `npm run check`: passou (7 mapas válidos, lint, TypeScript, **61/61 testes**, build). Seis testes novos cobrem isolamento de runtime, três Aspectos, IA barrada/liberada, recuperação, reset de efeitos/mapa e ausência de loot de campanha.
- Playwright completo (63 execuções, 6,1 min): **33 aprovados, 29 pulados por escopo e 1 falha no teste novo**. Falha de sincronização do E2E ao clicar Continuar e ler o diagnóstico antes de o Phaser montá-lo; saves/backups já haviam sido comparados e preservados. Corrigida com espera explícita pelo carregamento, como nos helpers existentes. **Reexecução de `test-field.spec.ts`: 4 aprovados, 5 pulados, 0 falhas (42,3 s)**, incluindo o caso que havia falhado. Não houve alteração adicional no jogo para essa correção do teste. Resultado consolidado: os 30 cenários anteriores + os 4 novos passaram; nenhuma falha pendente. Não houve segunda execução integral dos 63 casos após o ajuste da espera.
- Regressão da campanha: os **30 cenários executáveis anteriores** passaram, incluindo evacuação e negociação completas, avaliação/ficha, Crônica/checkpoints, habilidades/duração/recusas/cancelamento, controles de dois polegares, background, offline e export/import. Os 29 pulados são 24 anteriores + 5 do campo (desktop em mobile, toque em desktop), sem pular falhas.
- Inspeção manual no navegador Work, localhost: entrada pelo menu, marca na passagem, liberação da criatura, deslocamento até o saco de treino, ataque básico segurado e ficha. Feedback observado no saco: dano **11**, consumo de stamina e golpes sucessivos; ficha com Aspecto/Defeito corretos e sem botão de fim da campanha. Retorno ao menu manteve a trajetória anterior em Continuar. Isso é teste conduzido pelo agente, não aprovação humana ou teste físico mobile.
- A revisão encontrou e corrigiu o fechamento da inspeção dos registros: o laboratório bloqueia comandos narrativos, portanto o botão Fechar usa `closeModal`, sem liberar `dialogChoice` de campanha. O E2E abre e fecha esse objeto pela UI.

Novos testes: `packages/engine/test/test-field.test.ts`, `apps/web/src/runtime/testField.test.ts`, `apps/web/e2e/test-field.spec.ts`. E2E controla botões/teclas/toque reais e lê o diagnóstico apenas para conferir estado. Compara o conteúdo completo de todos os registros IndexedDB de saves/backups antes/depois, incluindo queda/recuperação, saída, reload e retorno à trajetória original.

## Capturas

Chromium, build de produção local. Capturas mobile são emulação, não aparelhos físicos. Seleção em [evidencias/f4-4](evidencias/f4-4/): [painel desktop](evidencias/f4-4/desktop-painel.png), [criatura barrada](evidencias/f4-4/desktop-criatura-barrada.png), [marca removida](evidencias/f4-4/desktop-sem-barreira.png), [percepção](evidencias/f4-4/desktop-ausencia.png), [360×640](evidencias/f4-4/mobile-retrato-390-360x640.png), [844×390](evidencias/f4-4/mobile-paisagem-844-844x390.png), [painel 640×360](evidencias/f4-4/mobile-paisagem-844-640x360-painel.png).

![Criatura impedida de atravessar a passagem marcada](evidencias/f4-4/desktop-criatura-barrada.png)

## Publicação

- Implementação, testes, documentação e capturas enviados diretamente à main no commit **`6be7c57`**. Deploy automático existente da Vercel, sem mudança de infraestrutura.
- Deploy `dpl_F69RT7AZP9ER7oaG6U2pU8dLJUDq` confirmado **READY**, target production, repo FelpHendeson/FelpZone, branch main e SHA `6be7c57b62d16e34d642787797eea7ca64efdd98`, com alias `echoes-of-fate-game.vercel.app`.
- Endpoint público `/version.json` respondeu HTTP 200 com build **`0.4.4+6be7c57.2026-11-30`**. A data é UTC; a validação ocorreu em 29/11 no fuso de Fortaleza. O campo `version` do endpoint é hash de cache; a versão do jogo está em `build`.
- Conferência no navegador Work da mesma build publicada, usando seu hostname imutável para uma origem sem save prévio: menu → Campo → Retomar → Q gravou a Marca do Limiar; reabertura do painel e saída para menu sem surgir Continuar. O hostname imutável exigiu acesso temporário da conta Vercel conectada; nenhum dado da campanha de produção foi importado ou alterado.
- A origem pública já aberta no navegador ainda servia a versão anterior pelo service worker. Para receber a atualização sem mexer nos dados: fechar todas as abas/janelas/PWA do jogo e reabrir; ou usar o botão de atualização na Pausa de uma partida quando disponível. Não é necessário apagar os dados do navegador. Essa conferência não alterou o mecanismo de atualização existente.
- Este registro de publicação é uma atualização documental posterior ao commit de implementação; próximos builds da main podem ter outro SHA mantendo v0.4.4 e o mesmo código jogável.

## Limites e próxima etapa

- Chromium no Windows e emulação mobile; Android/iOS físicos, Safari real e gamepad físico continuam não validados.
- Área pequena e estática, com um tipo de criatura e um saco de treino. Não é editor de mapas, benchmark de multidões, menu de cheats na campanha ou implementação de habilidades Rank ≥2.
- Não substitui playtest completo do Primeiro Pesadelo. As rotas da campanha permanecem na suíte de regressão.
- Próxima etapa: proprietário testar F4.1–F4.4 e aprovar/ajustar controles, atmosfera e adaptações das habilidades; F5 depende de autorização explícita.
