# Playtest independente no Work — revisão criativa e QA para F4.1

**29/11/2026 · MVP declarado v0.4.0 · referência de design v0.3**

## Escopo e rastreabilidade

- Alvo jogado: <https://echoes-of-fate-game.vercel.app/>. Título visível: **Echoes of Fate — A Vigília Partida**. A interface não expôs versão/commit; v0.4.0 é a versão declarada pelo projeto, não uma identificação comprovada do bundle servido.
- Fonte de comparação: [GDD v0.3](01-gdd.md), [narrativa](04-narrativa.md), [combate](07-combate.md), [arte](14-arte.md), [UI/UX](15-ui-ux.md) e [cross-platform](23-cross-platform.md). Base local durante a revisão: `a03902d`.
- Execução por agente no navegador interativo do Work, com observação visual e comandos de interface. Não equivale a um playtest humano contínuo nem a uma certificação de dispositivos.
- Sessão nova do Work, sem opção inicial de continuar e sem importar ou acessar o save do usuário. Foram criados apenas personagens QA. Nenhum estado interno foi injetado para vencer a prova.
- Viewports: desktop **1280×720**, retrato **390×844**, paisagem **844×390**. Os controles virtuais foram habilitados em Configurações → Controles de toque → Sempre; redimensionar não prova detecção de dispositivo ou multitouch.
- A primeira tentativa foi exploratória. Na segunda, o mapa do repositório foi consultado para orientar a navegação; a conclusão não foi inteiramente às cegas.
- O playtest não alterou código ou deploy. Este relatório e suas capturas foram publicados posteriormente por solicitação do proprietário.

## Percurso e resultados observados

### Tentativa 1 — confronto e derrota

Personagem **Vigia QA**, seed digitada `F41-QA-2911`, modo **Crônica**, origem **Técnica(o) de bombas**, aptidão **Vigor**, corpo robusto e cabelo longo. Experiências selecionadas: atravessar enchente, cumprir promessa custosa e organizar registros.

Criação → clínica → conversa com Dalva → confirmação no leito → alojamento → livro de distribuição → Tovin → corredor/Neral → portão/marca na trava → cisterna → confronto → morte por sangramento. Foram usadas interações, movimento, ataques leve/pesado, esquiva e pausa. Não foi possível confirmar acertos dos golpes do jogador.

O HUD chegou a mostrar vida **97**, depois **2**, com **6** de sangramento. A pausa preservou o estado observado enquanto menus e configurações eram inspecionados; retomar permitiu que o sangramento encerrasse a trajetória. O botão de retorno de Crônica respondeu **“Nenhum checkpoint disponível.”**, inclusive em nova tentativa de acionamento após fechar o menu de pausa.

### Tentativa 2 — evacuação concluída

Personagem **Vigia QA 2**, mesma seed digitada, origem, aptidão, experiências e modo Crônica; aparência padrão. Evitou a criatura pelo lado direito da cisterna, ofereceu abrigo a Sela e obteve informação sobre o canal. A grade inicialmente exigiu uma alavanca. O personagem voltou à muralha, coletou o pé-de-cabra e abriu a grade.

Entrar no canal sozinho não concluiu: o diálogo explicou que era necessário convencer a responsável pela água a conduzir a evacuação. Depois de registrar o livro e falar com Iara, surgiu o objetivo **“Conduza a evacuação pelo canal antigo.”** Retornar e interagir no canal concluiu a prova.

| Resultado | Valor mostrado |
|---|---|
| Resolução | Evacuação pelo canal antigo da cisterna |
| Nota | 63.8 |
| Objetivo / adaptação / risco / impacto / descoberta | 100% / 50% / 0% / 100% / 25% |
| Sobreviventes declarados pela avaliação | Iara, Neral, Tovin, Sela |
| Rank do personagem | Adormecido |
| Aspecto / Rank do Aspecto | Guardião do Limiar / Desperto |
| Habilidade | Marca do Limiar |
| Defeito | Hospitalidade Maldita |
| Atributo / estilhaços | Resiliente / 0 |

O retorno à clínica e a abertura da ficha foram confirmados. A ficha distinguiu Rank do personagem e do Aspecto, mostrou essência com controle consciente bloqueado, inventário e diário. Q e o botão virtual de habilidade foram acionados, mas o efeito funcional da habilidade **não foi comprovado**. Também não foi observada fisicamente a travessia de cada sobrevivente pelo canal; a lista acima é o resultado declarado pela avaliação.

## Revisão criativa

| Área | Observação | Direção recomendada |
|---|---|---|
| Menu/criação | Fluxo claro, retrato e efeitos de origem/aptidão; limite de três experiências aplicado. Aparência alternada por botões. | Tornar opções visuais mais descobríveis, com indicação das alternativas. |
| Introdução | Entrada direta na clínica; sintomas explicados por Dalva e pelo leito. | Apresentar febre, vozes e perda de controle por eventos breves e originais, preservando acessibilidade. |
| Exploração | Câmera e mapas conectados funcionaram; camas, caixas, pilares e NPCs impediram passagem. | Dar identidade a salas e conexões; reduzir deslocamentos vazios e destacar saídas por elementos do cenário. |
| Interações | Abrigar Sela abriu informação; ferramenta abriu a grade; Iara tornou fuga em evacuação. | Preservar causalidade e ampliar clareza das consequências sem transformar investigação em roteiro obrigatório. |
| Tutorial | Não apareceu tutorial prático inicial; controles estão em Sobre. | Ensinar movimento, mira, interação, esquiva, ferimentos e fuga em situações seguras, com alternativas para touch/gamepad. |
| Combate | Perseguição, sinal de ataque, dano, sangramento e esquiva observados; acertos do jogador não confirmados. | Validar alcance, antecipação, contato, recuperação e feedback com jogador humano contínuo antes de rebalancear dano. |
| Arte/atmosfera | Objetos e criatura reconhecíveis; paleta coerente, mas pisos e salas repetitivos. | Criar marcos visuais, luz localizada e sinais ambientais da crise, mantendo arte procedural original e perfis low/high. |
| HUD/ficha | Rank e Aspecto separados; Aspecto inicialmente desconhecido; minimapa sem legenda. | Melhorar orientação, legibilidade e acesso a objetivos em mobile. |
| Feitiço | Avaliação legível e causalidade sugerida, mas apresentação numérica domina. | Acrescentar interpretação narrativa original ligada a ações concretas, mantendo detalhes numéricos acessíveis. |

A sensação de Shadow Slave apareceu sobretudo na vulnerabilidade, na observação, na confiança dos NPCs e no poder acompanhado de restrição. A apresentação sensorial ainda não tem o mesmo peso dos sistemas. Não copiar cenas, textos ou arte da obra original.

## Achados reproduzíveis e prioridades

### QA-F41-01 — P1 — Crônica sem checkpoint recuperável

**Reprodução:** criar trajetória em Crônica → entrar no Pesadelo → atravessar alojamento/corredor/portão/cisterna → morrer por sangramento → clicar em **Voltar ao último checkpoint (Crônica)**.

**Obtido:** aviso **“Nenhum checkpoint disponível.”**; nova tentativa do botão repetiu o aviso. **Esperado:** restaurar checkpoint válido conforme a promessa da criação (“a cada transição de área”).

**Aceite F4.1:** reproduzir e localizar a causa, sem assumir que é apenas IndexedDB; testar fluxo real UI → eventos → persistência → leitura → restauração. Verificar transições e início da prova, morte, reload, mais de uma trajetória no mesmo perfil e erros de storage. Não recuperar checkpoint de outro personagem nem sobrescrever saves existentes. Teste de regressão precisa usar o caminho real de recuperação, não inserir um checkpoint artificial e chamar apenas a engine.

![Aviso de checkpoint indisponível](evidencias/playtest-work-2026-11-29/qa-checkpoint-indisponivel.jpg)

### QA-F41-02 — P2 — Minuto do cenário perdido na morte

**Reprodução:** morrer durante o Pesadelo. Na tentativa observada, o HUD indicava minuto **4**, enquanto o encerramento mostrou **“Minuto de cenário: —”**.

**Aceite:** preservar o minuto terminal no resultado da trajetória e na persistência correspondente, sem reativar o relógio após o fim.

### QA-F41-03 — P2 — Botão virtual Atacar deformado

**Reprodução:** Configurações → Controles de toque → Sempre → jogo em **390×844** ou **844×390**.

**Obtido:** botão Atacar alongado verticalmente, destoando dos demais. **Aceite:** proporções intencionais e consistentes, alvos mínimos de 48 CSS px, sem sobreposição com ações essenciais e com área útil para o mundo. Validar com habilidade desbloqueada, item rápido, HUD escalado e troca de orientação. A captura de morte também registra o layout, mas não prova que os controles aceitam input após morrer.

### UX-F41-04 — P2 — Orientação insuficiente

Depois de investigar, o objetivo pode reduzir-se a **“Resolva o cerco antes do colapso.”** Saídas não têm identificação clara e o minimapa usa quadrados sem legenda. Em retrato, os objetivos não apareceram no HUD observado, embora estivessem na ficha.

**Aceite:** próximos passos derivados do conhecimento adquirido, identificação de conexões e acesso claro aos objetivos nas duas orientações, sem revelar pistas desconhecidas.

### UX-F41-05 — P2 — Tutorial e leitura do combate

**Aceite:** prática inicial de movimento/mira/ataque/esquiva/interação; explicação acionável de sangramento e tratamento; feedback distinto para golpe acertado, bloqueado, fora de alcance e personagem ferido. Manter sinais essenciais em low e com redução de movimento. O teste automatizado intermitente não justifica sozinho reduzir a dificuldade ou concluir que ataque/mira estão quebrados.

### DESIGN-F41-06 — P2 — Critério de risco precisa de revisão

A conclusão atribuiu **0% de risco** mesmo com exploração da cisterna sob **“Ameaça percebida”**. Isso é uma questão de design, não um erro matemático comprovado. **Aceite:** documentar o critério, comparar estratégias e garantir que receber dano ou ficar sangrando de propósito não seja a forma preferencial de melhorar a nota. Preservar determinismo e não confundir nota com mérito moral.

### UX-F41-07 — P3 — Apresentação técnica e rastreabilidade

Contador de FPS visível durante a partida; avaliação usa linguagem como “consequências simuladas”; menu não identifica versão/commit. **Aceite:** diagnóstico opcional, identidade verificável em Sobre e narrativa do Feitiço baseada em fatos da partida. Revisar também a exposição de depuração apontada em [24-relatorio-mvp.md](24-relatorio-mvp.md), distinguindo-a do que foi comprovado visualmente neste playtest.

## Comparação com o GDD e gate F4.1

| Contrato | Evidência deste playtest |
|---|---|
| Criação → prova → avaliação → retorno Adormecido → ficha | Confirmado em uma rota. |
| Exploração física, áreas conectadas e interações causais | Confirmado no percurso descrito; não auditou todas as colisões. |
| Duas abordagens concluídas | Não atingido: apenas evacuação concluída. |
| Crônica/checkpoints | Falha observada; exige correção e regressão. |
| Combate e fuga | Encontro, derrota, esquiva e evasão observados; vitória e precisão do combate não comprovadas. |
| HUD responsivo | Parcial: ficha adapta e rola; controles deformados e objetivos pouco acessíveis em retrato. |
| Partida completa por touch | Não comprovada; viewport e botões não substituem multitouch real. |
| Offline, portabilidade e gamepad | Não validados nesta revisão. |

**Ordem F4.1:** recuperação de partida → tutorial/combate/orientação → controles mobile → atmosfera e apresentação do Feitiço. Não iniciar F5 antes de nova revisão criativa. O catálogo de Aspectos pode ser revisto após a consolidação, sem presumir autorização para uma expansão ampla.

Além dos critérios por achado, a entrega F4.1 deve:

1. Executar `npm run check` e `npm run e2e`, registrando resultados reais, falhas e testes pulados com motivos.
2. Demonstrar pelo menos duas resoluções pela interface, além de derrota e recuperação de Crônica, sem alterar estado interno para produzir o resultado.
3. Validar teclado/mouse e multitouch simultâneo; testar Android/iOS e controle físico quando houver acesso, marcando ausências como **não validado**.
4. Revalidar pausa/background, export/import, offline e preservação de saves existentes, particularmente se a correção mudar persistência.
5. Capturar antes/depois em 1280×720, 390×844 e 844×390; incluir combate, HUD, menus e ficha, com versão identificável.
6. Publicar relatório que separe testes de engine, automação de navegador, observações do agente e playtests humanos/dispositivos reais.

## Limitações

Não foram validados: vitória por confronto/negociação; bloqueio eficaz; i-frames; precisão de mira, hitboxes ou timing; efeito funcional de Marca do Limiar; outros Aspectos/Defeitos; desfechos tardios do cerco; áudio; gamepad físico; dispositivos reais; Safari/Firefox; funcionamento offline; export/import; desempenho sustentado. Valores próximos de 60 FPS apareceram no contador, mas não constituem benchmark. O console consultado não retornou erros/avisos capturados naquele momento; isso não exclui falhas silenciosas.

## Capturas originais

- [Avaliação após evacuação](evidencias/playtest-work-2026-11-29/qa-avaliacao-feitico.jpg)
- [Falha do checkpoint](evidencias/playtest-work-2026-11-29/qa-checkpoint-indisponivel.jpg)
- [Ficha desktop](evidencias/playtest-work-2026-11-29/qa-ficha-desktop.jpg)
- [Ficha mobile retrato](evidencias/playtest-work-2026-11-29/qa-ficha-mobile-retrato.jpg)
- [Derrota em mobile retrato](evidencias/playtest-work-2026-11-29/qa-mobile-derrota.jpg)
- [Arena mobile paisagem, com habilidade e item rápido](evidencias/playtest-work-2026-11-29/qa-mobile-paisagem.jpg)

[Índice](../README.md) · [Relatório original de implementação](24-relatorio-mvp.md)
