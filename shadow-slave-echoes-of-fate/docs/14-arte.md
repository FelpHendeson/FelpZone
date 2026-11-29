# Art Design Document

**Shadow Slave: Echoes of Fate — v0.3 | 29/11/2026 | Action RPG multiplataforma**

## Identidade
Gravura sombria vetorial/texturas procedurais, top-down oblíqua leve, silhuetas legíveis, materiais envelhecidos, iluminação localizada e névoa. Arte original; não exigir pintura raster especializada nem copiar arte canônica. Retratos complementam personagens animados.
Paleta: #101219 Abismo, #1A1D26 Obsidiana, #E7DFD0 Marfim, #B7A078 Ouro, #44424A Cinzas, #8A9FC8 Essência, #D47B72 Perigo, #55695D Ruínas. Reino Desperto azul aço/âmbar; Sonhos verde salino/bronze; Pesadelos cinza/violeta/vermelho oxidado. Não codificar sinais somente por cor.
ART-01: Claude cria SVG originais, geradores TS de texturas/tiles/partes, rasteriza ou cria texturas Phaser em build/cache. ART-02: rig modular (torso,cabeça,braços,pernas,arma,capa,aura), pivôs estáveis, 8 direções por rotação/espelhamento, idle/walk/sprint/attack/dodge/block/hurt/death, sincronizar actionState. Hitbox lógica separada da arte.
ART-03: tiles 32×32u, pisos/props/colisão separados, seis layouts MVP; ART-04: criaturas com rigs, silhueta e telegraph próprios; Rastejante seis patas e segmentos. ART-05: low reduz luzes/sombras/partículas, preserva todos sinais essenciais; sem shaders obrigatórios.
Entrega: clínica, alojamento, corredor, cisterna, torre, portão; jogador modular, Iara/Neral/Tovin/Sela, Rastejante animado, arma improvisada, oito ícones, HUD/minimapa/Feitiço. Manifesto id, origem, licença, versão, pivô, tamanho. Sem emoji como arte principal. Ver [visual procedural](22-visual-procedural.md).
Aceite: silhuetas distintas, animações coerentes, telegraph legível low/high, screenshots e desempenho mobile/desktop. Nenhuma arte implementada nesta fase.

[Índice](../README.md) · [Fontes e decisões](20-fontes.md)
