# World Design Document

**Shadow Slave: Echoes of Fate — v0.3 | 29/11/2026 | Action RPG multiplataforma**

## Estrutura
[C] Reino Desperto e Reino dos Sonhos são planos distintos; Gateway é âncora/saída, Gate é ruptura hostil. [A] mapa macro em grafo de regiões conectado a áreas top-down 2D exploráveis, rotas condicionais, tempo de viagem, risco e clima. Sem mundo contínuo 3D no MVP.

## Regiões originais
- Cinturão de Sal: periferia industrial no Reino Desperto; postos de triagem, abrigos e transporte. Água e energia definem desigualdade.
- Bacia dos Sinos: baixada do Reino dos Sonhos; ruínas de torres ressoam na neblina. Abrigos elevados e marcos acústicos permitem navegação.
- Cidadela do Farol Mudo: assentamento ao redor de Gateway; muralhas, enfermaria, mercado e arquivo. Depende de água e patrulhas.
- Charneca de Vidro: terreno que registra pegadas e reflexos; cruzá-lo revela viajantes a predadores.
- Abismo dos Arquivos: região tardia de acesso condicionado, onde documentos alteram interpretações históricas.

## Regras
WLD-01: cada nó define bioma, saídas, ocupação, ameaças fixas, recursos, visibilidade, tags de clima. WLD-02: viagem avança relógio e consome suprimentos; rotas bloqueadas requerem alternativa. WLD-03: cada facção possui informação própria, não mapa onisciente.
WLD-04: gerar encontros por habitat e horário, nunca por Rank do jogador. Pistas de risco precedem encontros extremos quando plausíveis.
WLD-05: eventos alteram rotas e assentamentos; registrar autor, causa, data e estado anterior.

## Mapa inicial
Cinturão: residência ↔ clínica ↔ terminal ↔ depósito; Pesadelo isolado: alojamento ↔ corredor ↔ cisterna ↔ torre ↔ portão. Após MVP, Bacia ↔ ponte quebrada ↔ Farol Mudo ↔ Charneca. O acesso entre planos segue progressão, nunca uma aresta comum.
Aceite: rota fechada causa desvio; viagem interrompida preserva recursos gastos; local não visitado mantém informação desconhecida.

## Mapas jogáveis
WLD-06: áreas com geometria, colisões, entradas/saídas, interações, spawns, oclusão e navegação. Alojamento, corredor, cisterna, torre e portão ligados fisicamente por portas; mapa macro serve orientação e viagem longa autorizada, não substitui movimento. WLD-07: câmera segue jogador, limites por área, zoom adaptável; NPCs e objetos persistem após transição. Navegação por grid/waypoints. Aceite: paredes sólidas, portas bloqueiam, retorno restaura estado, mapa não revela regiões desconhecidas.

[Índice](../README.md) · [Fontes e decisões](20-fontes.md)
