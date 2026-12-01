# Sistema de combate em tempo real

**Shadow Slave: Echoes of Fate — v0.3 | 29/11/2026 | Action RPG multiplataforma**

## Contrato
COM-01: simulação fixed 60 Hz, render independente. Input por tick; validar equipamento, estado, Defeito, recursos. Movimento normalizado, mira independente, colisões sólidas. Estados Idle/Move/Sprint → Windup → Active → Recovery; Dodge, Block, Stagger, Cast, Interact, Dead. Buffer inicial 100 ms, interrupção por stagger conforme vulnerabilidade. Custo cobrado uma vez no início válido. Instância de golpe atinge cada alvo uma vez, salvo multi-hit explícito. Projétil com swept collision.
COM-02: acerto por contato hitbox/hurtbox, não rolagem universal. Dano=max(0,potência*coefRank*qualidade*modificadores−proteção). Resistências espiritual e mental separadas, imunidade sem dano mínimo.
COM-03: vida, ferimentos leve/grave/crítico e sangramento por segundos ativos. Stamina governa ataque/esquiva/sprint, essência governa habilidades quando permitida. Morte terminal padrão.
COM-04: esquiva desloca e tem i-frames, paredes continuam sólidas; bloqueio exige equipamento, arco frontal e stamina; quebra de guarda quando esgotada. Parry opcional posterior. Fuga física mantém estado.
COM-05: IA usa percepção, navegação, windup e mesmas restrições; sem ler input ou scaling. Assistência de mira opcional, cone limitado, sem atravessar paredes.
COM-06: colisão autoritativa na engine (círculos/AABB, hitbox orientada), Phaser apresenta snapshots sem aplicar dano duplicado. Contatos ordenados por tick/id.
## Parâmetros provisórios
Leve 180/100/260ms, stamina 12, alcance 48u, arco 100°; pesado 400/140/500ms, custo 25, alcance 58u; esquiva 220ms, i-frames 100ms centrais, custo 20, distância 64u; bloqueio arco 110°; regen 15/s após 700ms; mover 110u/s, sprint 165u/s. Converter tempos a ticks com arredondamento documentado; calibrar. Primeiro Pesadelo usa arma improvisada; combate não é única solução.
## Rastejante de Sal — revisão F4.5
Reprodução em simulação headless (`packages/engine/test/combat-f45.test.ts`, entrada por InputFrame, 3 seeds) antes de mexer em números:
- Causa principal: o **pesado desequilibrava a criatura durante a antecipação** (windup 650 ms > windup do pesado 400 ms) e cancelava a investida. Repetir o pesado vencia em 3,5 s **sem receber dano** (0 golpes em 4 investidas iniciadas). Segurar o básico de frente vencia em 6,9 s trocando golpes.
- Correção (sem aumentar vida nem dano): a antecipação é **comprometida** (golpe frontal não cancela); o pesado só desequilibra na **recuperação** após a investida (850 ms, janela de punição) ou pelas **juntas** (por trás). A carapaça (proteção 7) protege de frente; pelas juntas não protege e o golpe vale 1,5×. Vida 70, dano 18 e velocidade mantidos; sem scaling e sem parâmetros por dispositivo.
- Depois: repetir pesado de frente vence por pouco (3 de vida restante, 6 golpes recebidos, ferimentos); segurar o básico de frente perde; ficar parado perde; **esquivar no último terço da antecipação e punir na recuperação** vence com 50–77 de vida. A criatura continua rastreando nos primeiros 2/3 da antecipação — esquivar cedo não adianta.
- Distração (sino), luz (braseiros), fuga e resoluções narrativas continuam valendo; matar a criatura não é obrigatório. O Campo de testes usa a mesma criatura (mesmo perfil e regras).

## Input/aceite
F4.2 mobile: movimento + ataque analógico com dois polegares. Toque inicia básico, segurar repete na soma dos ticks da arma; arrastar mira. Pesado confirma ao soltar e pode cancelar por ×. A adaptação ocorre no InputAdapter, sem alterar custos/hitboxes/tempos da engine. Setor de preview usa estes mesmos parâmetros; detalhes em [UI/UX](15-ui-ux.md).

Teclado/mouse, touch multitouch, gamepad convergem a Move/Aim/Attack/Dodge/Block/Skill/Interact. Pausa congela IA, timers e projéteis. Contato fora de alcance não causa dano; uma instância não repete hit; esquiva não atravessa parede; bloqueio traseiro falha; loot único; replay por tick; lógica igual a 30/60 FPS render; touch completa combate e fuga. Ver [balanceamento](17-balanceamento.md) e [cross-platform](23-cross-platform.md).

[Índice](../README.md) · [Fontes e decisões](20-fontes.md)

## F5 — criaturas por espécie
Tempos, alcance, dano e raio de contato vêm do perfil da espécie. O Rastejante preserva seu duelo F4.5. Sineiro da Névoa usa varredura em arco, antecipação visual e chamada da matilha; território, som, névoa e abrigo influem na perseguição. Sem scaling e sem estatísticas diferentes por dispositivo. As habilidades Rank 1 continuam úteis na travessia; a segunda exige Despertar/essência. Ver [31](31-plano-f5.md).

## F5.1 — atacar sem ficar plantado
Durante preparação, contato e recuperação, o jogador se desloca a 70% do passo no leve e 35% no pesado. Colisão e deslizamento por paredes continuam autoritativos; o estado do ataque não é convertido em movimento nem há hits extras. Mira gira na recuperação, mas fica comprometida no contato. A esquiva pode cancelar a preparação do leve e a recuperação de ambos; não cancela contato nem preparação do pesado. Custo único e validação de fôlego preservados. Stagger continua prendendo por sua duração própria.
Novas Vigílias: Rastejante com 100 PV, proteção 7, dano 18 e perfil de investida anterior. Crias da oficina: 32 PV, proteção 1, raio 11, movimento 95 u/s, antecipação 550 ms, contato 120 ms, recuperação 750 ms, alcance 50 e dano 11. Território fixo e percepção por som/visão; podem ser evitadas. Campo de testes e criaturas já gravadas continuam com seus valores. A rota de confronto automatizada agora recolhe suprimentos e trata ferimentos; matar o caçador abre a estrada, sem avaliação instantânea.
