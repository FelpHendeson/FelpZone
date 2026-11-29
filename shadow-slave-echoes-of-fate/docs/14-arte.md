# Art Design Document

**Shadow Slave: Echoes of Fate — v0.1 | 29/11/2026 | Proposta inicial**

## Direção visual
Fantasia sombria em ruínas, contrastes de luz limitada e silhuetas legíveis. Reino Desperto: cinza industrial, âmbar de emergência, azul frio. Reino dos Sonhos: pedra, sal, neblina e verde apagado. Pesadelo inicial: cisterna úmida e sinos de bronze. Evitar copiar arte oficial ou designs de personagens.
ART-01: MVP textual com ilustrações originais opcionais e ícones simples; sem depender de geração de imagens a cada ação. ART-02: futura visão 2D top-down, tiles 32×32, personagem base 32×48, escala 2x/3x por nearest-neighbor; proposta sujeita a protótipo. Sprites modulares de corpo, cabelo, rosto, roupa, equipamento; âncoras por frame.
ART-03: quatro direções, idle 4 frames, walk 6, attack 6, hurt 2; atlas PNG RGBA, metadados de frame, pivô e licença. Sem texto em sprite. Priorizar contraste e reconhecimento sem depender de cor.
## Lista MVP
Ícones: núcleo, essência, ferimento, água, ração, ferramenta, Memória, perigo. Ilustrações: corredor, cisterna, torre, portão, Rastejante de Sal, três NPCs. Cada ativo tem id, origem, licença, dimensão, versão.
Aceite: ícone distinguível em 24 px, transparência correta, sem clipping, texto alternativo útil; qualquer ativo sem direitos claros fica bloqueado.

[Índice](../README.md) · [Fontes e decisões](20-fontes.md)
