# Especificação visual procedural — Action RPG

**Shadow Slave: Echoes of Fate — v0.3 | 29/11/2026 | Action RPG multiplataforma**

## Coordenadas e rigs
Tile lógico 32×32u; posição no chão; profundidade por y do pé; camadas piso/props/atores/efeitos/HUD. Câmera top-down oblíqua, follow e bounds; zoom não altera alcance. Rig humano: torso, cabeça, cabelo, braços/pernas E/D, arma, capa, aura. Pivôs normalizados (ombros ±0,28 da largura; quadril ±0,15); mão na extremidade; altura ~48u, collider inicial raio12 separado. Três corpos/cabelos/peles, roupas de origem, ferimentos. 8 direções, walk/sprint por ciclo, windup/active/recovery por actionState, dodge/block/hurt/death. Transformações futuras rig/collider próprios.
Rastejante: corpo baixo segmentado, seis patas, placas, mandíbulas; passada por fase, antecipação 650ms, investida e recovery; linha de vibração visível sem partículas. Outras espécies ampliam catálogo.
## Pipeline Claude
SVG estático, Canvas textures ou geometria Phaser, atlas/cache por variante; sem reprocessar SVG por frame. Seed visual independente; manifesto id,tipo,origem,licença,versão,pivô,tamanho; sem scripts SVG. Mapas JSON tiles/colisão/interações/entradas/spawns: clínica, alojamento, corredor, cisterna, torre, portão. Props interativos por proximidade, minimapa conhecido.
React/HTML menus e Feitiço, Phaser mundo. Efeitos golpe/poeira/névoa/aura/luz com partículas/padrões; low desliga decoração mantendo sinais; pool/culling. Retrato usa appearanceSeed. DPR limitado, safe areas, overlay DOM touch, sem hover; retrato funcional e paisagem recomendada. Redução de movimento desliga shake/flash decorativo.
Aceite: seis mapas navegáveis, cinco humanos reconhecíveis, inimigo animado, oito ícones, arma visível, ataque/esquiva claros, colisão coerente, HUD não cobre sinal, alvos 30/60 FPS, screenshots desktop/mobile. Sem ativos externos obrigatórios.

[Índice](../README.md) · [Fontes e decisões](20-fontes.md)
