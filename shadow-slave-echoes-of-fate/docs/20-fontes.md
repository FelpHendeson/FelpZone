# Fontes, proveniência e decisões pendentes

**Shadow Slave: Echoes of Fate — v0.3 | 29/11/2026 | Proposta revisada**

## Referências
- Primária: Guiltythree, [Shadow Slave — The Nightmare Spell, capítulo auxiliar](https://www.webnovel.com/book/shadow-slave_22196546206090805/the-nightmare-spell_62497733776301988), consultado 2026-11-29. Fundamenta os conceitos básicos, hierarquia e etapas até Santo.
- Primária: [página oficial da novel](https://www.webnovel.com/book/22196546206090805).
- Secundárias, não equivalem ao texto oficial: [Awakened Ranks](https://shadowslave.fandom.com/wiki/Category%3AAwakened_Ranks), [Aspect](https://shadowslave.fandom.com/wiki/Aspect), [Nightmare Spell Path](https://shadowslave.fandom.com/wiki/Nightmare_Spell_Path). Consultadas como orientação de pesquisa; verificar capítulos oficiais para regras tardias e exceções.
## Decisões
D-01 single-player narrativo; D-02 sem level scaling; D-03 cenário e personagens originais; D-04 engine determinística e IA opcional; D-05 MVP termina Adormecido; D-06 propostas tardias explicitamente especulativas; D-07 sem serviços pagos; D-08 morte padrão encerra trajetória; modo Crônica alternativa.
## Glossário
Gate = ruptura hostil; Gateway = portal de retorno/âncora; Rank = qualidade do núcleo; Classe = quantidade; Tier = categoria de Memória; estilhaço = item físico; fragmento = unidade de saturação proposta; essência = energia espiritual.
## Fontes primárias verificadas — F4.5
Consulta em 30/11/2026, na Webnovel (site oficial de publicação), por leitura direta; resultados de busca na Webnovel também incluem fanfics, que foram descartadas. Wikis só serviram para localizar capítulos.
- [Cap. 15 — Shadow Slave](https://www.webnovel.com/book/22196546206090805/59929756203806543) [C]: espaço entre sonho e realidade (vazio estrelado, fios prateados como uma rede); ordem: avaliação em preparo → recompensa independente da avaliação → fim da prova → relato curto em 3ª pessoa → lista de feitos → "final appraisal: glorious" com comentário → dádiva, Nome Verdadeiro, evolução do Aspecto. Lista as sete classificações de Rank. Sunny supõe (não confirma) que a avaliação aumenta chances de evolução do Aspecto.
- [Cap. 23 — Dreams and Nightmares](https://www.webnovel.com/book/22196546206090805/60110342667163249) [C/I]: personagens *suspeitam* que as ilusões dos Pesadelos sejam réplicas de eventos passados reconstruídos; Sunny lembra o tempo correndo ao contrário no início do seu Pesadelo e pergunta como a história terminaria sem ele; Pesadelos "regidos por justiça" quanto ao Rank dos oponentes.
- [Compêndio — The Nightmare Spell](https://www.webnovel.com/book/shadow-slave_22196546206090805/the-nightmare-spell_62497733776301988) [C]: conflitos centrais *believed to be* reconstruções da história antiga; Adormecidos (Sleepers) percebem núcleos da alma, não essência; Despertos percebem essência e ganham a segunda habilidade.
- [Cap. 743 — Appraisal](https://www.webnovel.com/book/shadow-slave_22196546206090805/appraisal_68930988121574702): só o trecho inicial estava acessível (resto bloqueado). A avaliação "excellent" citada por wikis **não foi confirmada**. "Extraordinary" só apareceu como título de capítulo (696, *Extraordinary Rock*), não como avaliação. "Common" não foi encontrado.
- Decisão D-18 (F4.5): o jogo não apresenta uma escala canônica completa. Usa "gloriosa" (confirmada) e rótulos próprios marcados [A] para os demais níveis; textos do Feitiço são originais, sem copiar frases da novel. A fórmula numérica é adaptação deste jogo.

## Pendências
P-01 verificar capítulos primários sobre Supremacia, Sacralidade, Divindade e ascensão natural; P-02 confirmar todas as exceções de múltiplos núcleos e restrições de Memórias; P-03 validar tradução pt-BR dos termos; P-04 decidir licença ou migração para IP própria; P-05 calibrar números com protótipo; P-06 validar direção gráfica vetorial por protótipo. Nenhum documento confirma eventos futuros da novel ou reproduz seus capítulos.
A marca [C] vale para conceitos explicitamente apoiados pelo compêndio, [I] para interpretação/fonte secundária, [O] para criação, [A] para mecanismo de jogo, [E] para extrapolação. Todos os números, personagens e cenários deste projeto são propostas de design salvo indicação contrária.

## Decisões v0.2
D-09: usuário definiu Claude como executor de desenvolvimento; assumir Claude Code como ambiente de trabalho, confirmar permissões e ferramentas no início. D-10 (histórico, substituído por D-13): direção vetorial com top-down opcional. D-11: não exigir geração externa de imagens. D-12 (histórico, substituído por D-13): combate por zonas. D-09 decorre do pedido do proprietário; D-10 a D-12 são decisões de design propostas para viabilizar execução autônoma.
Referências de capacidade: [Claude Code — visão geral](https://code.claude.com/docs/en/overview), [como funciona](https://code.claude.com/docs/en/how-claude-code-works), [Claude pode produzir imagens?](https://support.claude.com/pt/articles/9002504-claude-pode-produzir-imagens). Anthropic distingue visuais HTML/SVG de geração nativa de fotos/ilustrações. Não pressupor acesso a ferramentas opcionais.

## Decisões v0.3 vigentes
D-13: usuário escolheu Action RPG real-time; movimento livre top-down substitui D-10/D-12. D-14: cross-platform obrigatório; proposta PWA PC/Android/iOS com teclado/mouse/touch/gamepad, offline e saves exportáveis. D-15: Phaser 3 + TS/React/Vite, fixed tick, arte procedural. D-16: áreas conectadas; D-17: wrapper nativo, cloud saves e lojas opcionais pós-MVP. D-14 a D-17 são decisões técnicas propostas, não suporte certificado. Referências técnicas: [Phaser](https://docs.phaser.io/), [PWA](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps), [Gamepad API](https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API), [Pointer Events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events).

[Índice](../README.md) · [Fontes e decisões](20-fontes.md)

## F5 — fontes e decisões (30/11/2026)
Compêndio oficial The Nightmare Spell (mesmo endereço primário acima): solstício de inverno, retorno por Gateway, Despertar, segunda habilidade e essência; distinção Gate/Gateway e Cidadela. A Bacia, seus NPCs e Sineiros são originais [O]. Mochila guardada na clínica, limitação de estudos, parâmetros de combate/essência, marcos e rotas são adaptações [A], não regras confirmadas da novel. Detalhes e autorização da F5 em [31](31-plano-f5.md); execução/validação em [32](32-relatorio-f5.md). F6 requer novo pedido.

## F5.1 — nova consulta das fontes primárias
Em 30/11/2026 foram reabertos os capítulos oficiais [15](https://www.webnovel.com/book/22196546206090805/59929756203806543), [23](https://www.webnovel.com/book/22196546206090805/60110342667163249) e o [compêndio](https://www.webnovel.com/book/shadow-slave_22196546206090805/the-nightmare-spell_62497733776301988). Fundamentam prova com conflito central, humanos/criaturas, suspeita de reconstrução histórica e avaliação intermediária por feitos. O cap. 15 lista vários oponentes no Primeiro Pesadelo de Sunny. A criatura única mencionada no cap. 23 refere-se à que pode cruzar para a realidade quando o infectado fracassa; não é limite de inimigos dentro da prova. A ampliação da Vigília e os diálogos são originais [O]; consequências, números, suprimentos e elipse até a estrada são adaptações [A]. Não se copiou cena ou diálogo da novel.

## F5.2: voz do Feitiço e trama pessoal
- [C] Forma: o Feitiço comunica fatos da alma em anúncios curtos entre colchetes (capítulo 15; compêndio). Os textos do jogo são originais, em português; nenhum anúncio da novel é reproduzido.
- [C] Pesadelos são tidos como reconstruções da história do Reino dos Sonhos (compêndio). [O] A pedra da Vigília no Campo das Torres é uma criação deste jogo apoiada nisso: o registro histórico diz que ninguém saiu, em contraste com a prova do jogador.
- [O] Os vínculos da criação (Nico, Rena, Tula, Pipo, Aurélio e Mara), o bilhete, a lembrança no abrigo e a conclusão pessoal são originais.
