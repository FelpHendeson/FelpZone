# Aspectos, Defeitos, Atributos e Legados

**Shadow Slave: Echoes of Fate — v0.3 | 29/11/2026 | Action RPG multiplataforma**

## Modelo
[C] Aspecto é especialização sobrenatural individual, com habilidades e Defeito; Atributos são traços passivos. [A] catálogo modular: afinidades, gatilhos, ações permitidas, custos, alcance, duração, condições, contra-jogo, Rank do Aspecto separado do Rank da alma. Durante a prova há identidade contextual e traços iniciais; recompensa final fixa Aspecto e Defeito.
ASP-01: pontuar afinidades por origem (máx. 20%), ações do Pesadelo (mín. 60%) e eventos (até 20%); escolher candidatos compatíveis por distribuição seedada. Rank alto não é prêmio garantido. ASP-02: liberar habilidade conforme Rank da alma, nunca pelo Rank do Aspecto sozinho.
ASP-03: Defeito precisa ser validado antes de ação; efeitos automáticos passam pelo mesmo motor. Jamais punir leitura, acessibilidade ou ações reais do usuário. Nenhum Defeito torna o cenário inevitavelmente impossível: oferecer ao menos uma alternativa de custo.
ASP-04: Legados exigem descoberta e domínio específico, não um contador de XP; recompensa e condição independentes. Nome Verdadeiro é excepcional, sem direito automático.
ASP-05: múltiplos núcleos são exceção explícita, desligada no MVP; Aspecto Divino não significa alma Divina.

## Exemplos (O)
> F4.5: as três identidades abaixo foram **substituídas** (ver "Identidade revisada — F4.5"). O texto original fica como registro do contrato v0.3.

Guardião do Limiar (Desperto): Adormecido — criar marca protetora em passagem; Desperto — sentir violação; Ascendente — interpor barreira; Transcendente — forma de sentinela; Supremo — refúgio juramentado (E). Defeito Hospitalidade Maldita: não pode ferir diretamente pessoa acolhida voluntariamente até encerrar acolhimento conforme regra.
Cartógrafo do Eco (Ascendente): memorizar rota por ressonância; ouvir trajetos recentes; ocultar trilha; forma de explorador espectral; domínio de caminhos (E). Defeito Fome de Segredos: não descansa enquanto questão vinculada estiver sem resposta; pode renunciar formalmente à investigação pagando custo de essência quando habilitada.
Herdeiro do Vazio (Sagrado): detectar ausências, suprimir presença, abrir fenda curta, transformação, autoridade de isolamento (E). Defeito Vínculos Efêmeros: usos profundos degradam lembranças de vínculos afetados, com limiar e aviso explícitos.
Legado Guardião: proteger três passagens sob ameaças distintas e descobrir significado de acolhimento; desbloqueia marca de abrigo duradoura. Não conceder automaticamente por Rank.
Aceite: mesma seed/histórico gera mesmo resultado; tentativa proibida não consome recursos; efeitos de memória não apagam logs objetivos; poderes sem essência suficiente falham antes de execução.

## Identidade revisada — F4.5 (v0.4.5)
O proprietário não aprovou a identidade da F4.3 (especialmente "Cartógrafo do Eco / Memorizar Rota": revelar o mapa parecia ferramenta de interface, não poder de personagem). A crítica é à solução e à identidade, não ao tema memória/orientação. Revisão conceitual [O], mantendo **os mesmos IDs** (`asp_guardiao`, `asp_cartografo`, `asp_vazio`) para que nenhuma trajetória seja ressorteada:

| ID | Aspecto (Rank do Aspecto) | Quem é | Habilidade de Adormecido | Limites | Expansão (não implementada) | Defeito |
|---|---|---|---|---|---|---|
| asp_guardiao | **Sentinela de Sal** (Desperto) | quem guardou portas tempo demais e sabe traçar limites que o perigo respeita | **Linha de Sal**: risca sal numa porta/passagem estreita a até 3 passos; criaturas hostis não cruzam | dura 45 s; uma linha por vez; só passagens; não fere; recarga 3 s | Ouvir a Linha → Muro de Sal → Forma de Sentinela → Refúgio Jurado [E] | Hospitalidade Maldita |
| asp_cartografo | **Batedor de Rastros** (Ascendente) | lê o chão como quem lê um registro | **Pegadas Frescas**: mostra por 10 s rastros de pessoas e criaturas a até 7 passos, de 2 a 25 s atrás, com direção | nunca a posição atual; sem nome/identidade; recusa se não houver rastro; recarga 8 s | Rastro Antigo (horas) [E] | Fome de Segredos |
| asp_vazio | **Ladrão de Ruído** (Sagrado) | guarda o próprio barulho como um fôlego | **Engolir o Som**: por 6 s, andar/parar/bloquear não fazem ruído (quem caça pela vibração não ouve) | visão continua valendo; correr, atacar, esquivar, interagir ou ser ferido quebram; recarga 15 s | Roubar a Voz (calar som alheio) → isolamento [E] | **Vozes que se Apagam** (antes "Vínculos Efêmeros"; mesma regra: calar vozes alheias, a partir do Desperto, apaga a lembrança da voz de vínculos, com limiar e aviso; engolir o próprio som não aciona) |

Texto evocativo (curto) e instrução prática ficam separados na ficha (Natureza / Habilidade / Limites). Nenhuma habilidade concede controle consciente de essência ao Adormecido; custo > 0 continua recusado antes do cast.

Compatibilidade de saves: o Aspecto concedido continua o mesmo (mesmo ID); o efeito vem do catálogo atual (IDs da F4.3 `mark_passage/memorize_route/sense_absence` mapeados em `LEGACY_EFFECTS`). Uma Marca do Limiar ativa num save da F4.3 vira Linha de Sal com prazo de 45 s a partir do carregamento; a percepção antiga (`sensed`) é descartada. Testado em `abilities.test.ts`.

Adaptações [A] a revisar pelo proprietário: duração/recarga/raio; Dalva passou a fazer rondas no Adormecido para que haja passos a ler na clínica; a escala Sagrado do Ladrão de Ruído continua rara no sorteio (BAL-03).

## Habilidades Rank 1 — F4.3 (v0.4.3, histórico, substituído pela F4.5)
Estado real do código (`packages/engine/src/abilities.ts`). Usáveis só como Adormecido (Rank da alma 1, fase pós-Pesadelo), pela entrada `skill1` (Q, X/Quadrado ou botão **Habilidade** no arco mobile). Nenhuma tem projétil, cone de dano ou preview de alcance: são contextuais.

Validação, nesta ordem, sempre **antes** de iniciar o cast: Rank da alma ≥ 1 → Aspecto concedido → ator livre (parado/andando) → recarga → custo (Adormecido não controla essência: custo > 0 é rejeitado) → alvo válido. Rejeição emite `actionRejected` com motivo e não consome tempo, recarga nem recurso. Execução válida: cast de 0,5 s (30 ticks), recarga própria, evento `abilityUsed` na Crônica.

| Habilidade (Aspecto) | Efeito implementado | Recarga | Rejeições próprias |
|---|---|---|---|
| Marca do Limiar (Guardião) | Grava uma marca na passagem mais próxima a até 3 tiles (portas declaradas em `maps.json → passages` e saídas do mapa). **Criaturas hostis não atravessam a marca**; pessoas, jogador e boneco de treino passam. Quem já está sobre a marca pode sair. Uma marca por vez; nova marca substitui a anterior. Persiste no save. | 2 s | `sem_passagem` |
| Memorizar Rota (Cartógrafo) | Completa o mapa conhecido da área atual (inclusive onde não se passou). | 2 s | `rota_memorizada` (área já completa) |
| Sentir Ausência (Herdeiro do Vazio) | Raio de 8 tiles, através de paredes: revela no mapa os **lugares vazios** (piso livre) e sinaliza **objetos fora da linha de visão** por 10 s (mundo + minimapa). Não revela pessoas nem criaturas. | 12 s | — |

Adaptações [A] desta entrega (menor solução coerente; revisar na revisão criativa):
- "Passagem" = porta/limiar declarado no conteúdo ou saída física; a clínica tem uma (Porta da sala norte). O efeito protetor de Rank 1 foi definido como barreira contra criaturas hostis, sem dano nem alarme — "sentir violação" continua sendo a habilidade de Desperto.
- Sentir Ausência interpreta "objetos ocultos" como objetos fora de vista (o MVP não tem objetos ocultos por regra) e "lugares vazios" como piso livre no raio. Não é uso "profundo": o Defeito Vínculos Efêmeros não é acionado em Rank 1.
- Defeitos Hospitalidade Maldita e Fome de Segredos não interagem com estas habilidades no Adormecido (não há acolhimento nem descanso fora do Pesadelo nesta fase); continuam documentados para fases seguintes.
- Recargas, raio e alcance são valores iniciais de balanceamento ([17](17-balanceamento.md)), definidos em `ABILITY_RULES`.
- Habilidades de Rank ≥ 2 (sentir violação, ouvir trajetos, suprimir presença…) não foram implementadas: dependem de controle de essência (Desperto, F5+).

Compatibilidade: o estado fica no campo opcional `GameState.abilities`; saves v0.4.2 (sem o campo) carregam sem migração e o `schemaVersion` não mudou.

F4.4: os três Aspectos podem ser escolhidos no **Campo de testes**, pelo menu, sem sorteio ou conclusão do Pesadelo. A passagem do campo permite experimentar a Marca contra uma criatura com a mesma IA/colisão da campanha. Recarga, cast, dano e Defeitos continuam reais; recuperar/zerar/reiniciar são comandos explícitos do painel isolado. Nenhum Aspecto, item ou resultado do campo é transferido à trajetória. Ver [relatório 29](29-campo-testes.md).

## Habilidades action
Definir inputSlot, windupMs, activeMs, recoveryMs, cooldownMs, custo, alcance, alvo e efeito. Validar Defeito na intenção e na aplicação, inclusive AoE/Eco. Custo cobrado no início da ação válida; interrupção posterior não reembolsa automaticamente. Passivas reagem a eventos; transformação muda rig e colisão conforme regra.

[Índice](../README.md) · [Fontes e decisões](20-fontes.md)

## F5 — segunda habilidade do Desperto
Após atravessar o Gateway, Rank da alma 2 libera a segunda habilidade: Ouvir a Linha (Sentinela de Sal, custo 8), Rastro Antigo (Batedor de Rastros, custo 8) ou Roubar a Voz (Ladrão de Ruído, custo 10). Validação antes do efeito: Rank, Aspecto, ator livre, recarga, essência e alvo; recusa não cobra custo. Roubar a Voz tem antecipação do Defeito no segundo uso e esquece uma voz querida no terceiro; não apaga fatos do diário. Valores e efeitos são adaptações [A]. Os IDs antigos dos Aspectos continuam válidos nos saves. Ver [plano 31](31-plano-f5.md) e [relatório 32](32-relatorio-f5.md).
