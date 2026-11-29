# Art Design Document — v0.2
**Shadow Slave: Echoes of Fate | Direção para Claude Code | 29/11/2026**

## Linguagem: gravura sombria vetorial
Arte 2D autoral de silhuetas geométricas, contornos finos, máscaras, hachuras, névoa, iluminação localizada e contraste de valores. Inspiração em gravuras e manuscritos góticos, não em reproduzir um artista específico. Assumir abstração estilística como identidade. Nada de emoji como arte principal, caixas genéricas substituindo criaturas ou retratos e HUD de dashboard administrativo. Sem exigir pintura digital, 3D, pixel art detalhada ou spritesheets no MVP.

## Paleta base
Fundo #101219, superfícies #1A1D26, texto #E7DFD0, dourado envelhecido #B7A078, borda #44424A, essência #8A9FC8, perigo #D47B72. Reino Desperto: azul aço e âmbar; Sonhos: verde salino e bronze; Pesadelos: cinza, vermelho oxidado e sombras violetas. Estados sempre têm ícone e texto além de cor. Validar contraste efetivo WCAG AA no texto.

## Estratégia de produção
ART-01: Claude cria SVG originais diretamente no código, componentes parametrizados, padrões, gradientes e máscaras; CSS para transições discretas. SVG estático para ilustrações reutilizáveis. Geradores por seed para aparência de NPC, variação de cenário e marcas espirituais. Não presumir geração nativa de ilustrações raster por Claude. Ferramentas externas apenas opcionais, com autorização e licença.
ART-02: cenas em camadas (fundo, arquitetura, objetos interativos, entidades, atmosfera), perspectiva frontal/isométrica simplificada. Mapa em nós, combate por zonas, personagens como bustos/silhuetas distintas; 2D top-down com spritesheets e 4 direções somente se expansão aprovada.
ART-03: retrato modular com rosto, cabelo, olhos, corpo, roupa, arma, ferimentos e aura; proporções e âncoras estáveis. Criaturas têm silhueta própria, olhos, mandíbulas, núcleos/efeitos quando visíveis. Rank não deve ser revelado por ornamento onisciente. Movimento com 2–3 estados CSS/SVG: idle, ação, impacto; redução de movimento.
ART-04: inventário e Feitiço com sigilos, molduras e ícones SVG; UI escura, hierarquia editorial e leitura confortável. Não transformar todo conteúdo em brilho, vinhetas ou sombras ilegíveis.
ART-05: design tokens, gerador determinístico, manifesto de ativos e screenshots como aceite. Ver [especificação visual](22-visual-procedural.md).

## Entrega visual MVP
Cena: clínica, alojamento, corredor, cisterna, torre, portão (seis layouts distintos); retratos: jogador modular, Iara, Neral, Tovin, Sela; Rastejante de Sal em três estados; oito ícones; mapa local; arena; tela do Feitiço; feedback de ferimentos, água e ameaça. Critérios: silhuetas distinguíveis, legibilidade 24px para ícones, sem arte quebrada/overflow, fallback sem filtros, navegação por teclado, versões mobile e desktop. Nenhuma arte gerada nesta fase documental.

[Índice](../README.md) · [Fontes e decisões](20-fontes.md)
