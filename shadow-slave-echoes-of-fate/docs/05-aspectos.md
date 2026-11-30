# Aspectos, Defeitos, Atributos e Legados

**Shadow Slave: Echoes of Fate — v0.3 | 29/11/2026 | Action RPG multiplataforma**

## Modelo
[C] Aspecto é especialização sobrenatural individual, com habilidades e Defeito; Atributos são traços passivos. [A] catálogo modular: afinidades, gatilhos, ações permitidas, custos, alcance, duração, condições, contra-jogo, Rank do Aspecto separado do Rank da alma. Durante a prova há identidade contextual e traços iniciais; recompensa final fixa Aspecto e Defeito.
ASP-01: pontuar afinidades por origem (máx. 20%), ações do Pesadelo (mín. 60%) e eventos (até 20%); escolher candidatos compatíveis por distribuição seedada. Rank alto não é prêmio garantido. ASP-02: liberar habilidade conforme Rank da alma, nunca pelo Rank do Aspecto sozinho.
ASP-03: Defeito precisa ser validado antes de ação; efeitos automáticos passam pelo mesmo motor. Jamais punir leitura, acessibilidade ou ações reais do usuário. Nenhum Defeito torna o cenário inevitavelmente impossível: oferecer ao menos uma alternativa de custo.
ASP-04: Legados exigem descoberta e domínio específico, não um contador de XP; recompensa e condição independentes. Nome Verdadeiro é excepcional, sem direito automático.
ASP-05: múltiplos núcleos são exceção explícita, desligada no MVP; Aspecto Divino não significa alma Divina.

## Exemplos (O)
Guardião do Limiar (Desperto): Adormecido — criar marca protetora em passagem; Desperto — sentir violação; Ascendente — interpor barreira; Transcendente — forma de sentinela; Supremo — refúgio juramentado (E). Defeito Hospitalidade Maldita: não pode ferir diretamente pessoa acolhida voluntariamente até encerrar acolhimento conforme regra.
Cartógrafo do Eco (Ascendente): memorizar rota por ressonância; ouvir trajetos recentes; ocultar trilha; forma de explorador espectral; domínio de caminhos (E). Defeito Fome de Segredos: não descansa enquanto questão vinculada estiver sem resposta; pode renunciar formalmente à investigação pagando custo de essência quando habilitada.
Herdeiro do Vazio (Sagrado): detectar ausências, suprimir presença, abrir fenda curta, transformação, autoridade de isolamento (E). Defeito Vínculos Efêmeros: usos profundos degradam lembranças de vínculos afetados, com limiar e aviso explícitos.
Legado Guardião: proteger três passagens sob ameaças distintas e descobrir significado de acolhimento; desbloqueia marca de abrigo duradoura. Não conceder automaticamente por Rank.
Aceite: mesma seed/histórico gera mesmo resultado; tentativa proibida não consome recursos; efeitos de memória não apagam logs objetivos; poderes sem essência suficiente falham antes de execução.

## Habilidades Rank 1 implementadas — F4.3 (v0.4.3)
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
