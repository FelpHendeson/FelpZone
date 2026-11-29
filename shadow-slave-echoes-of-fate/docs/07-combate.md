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
## Input/aceite
F4.2 mobile: movimento + ataque analógico com dois polegares. Toque inicia básico, segurar repete na soma dos ticks da arma; arrastar mira. Pesado confirma ao soltar e pode cancelar por ×. A adaptação ocorre no InputAdapter, sem alterar custos/hitboxes/tempos da engine. Setor de preview usa estes mesmos parâmetros; detalhes em [UI/UX](15-ui-ux.md).

Teclado/mouse, touch multitouch, gamepad convergem a Move/Aim/Attack/Dodge/Block/Skill/Interact. Pausa congela IA, timers e projéteis. Contato fora de alcance não causa dano; uma instância não repete hit; esquiva não atravessa parede; bloqueio traseiro falha; loot único; replay por tick; lógica igual a 30/60 FPS render; touch completa combate e fuga. Ver [balanceamento](17-balanceamento.md) e [cross-platform](23-cross-platform.md).

[Índice](../README.md) · [Fontes e decisões](20-fontes.md)
