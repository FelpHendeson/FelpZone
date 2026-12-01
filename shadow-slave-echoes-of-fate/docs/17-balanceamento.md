# Balanceamento e parâmetros

**Shadow Slave: Echoes of Fate — v0.3 | 29/11/2026 | Action RPG multiplataforma**

## Escala de poder [A]
R(r)=2,5^(r−1) para r=1..7; C(c)=1+0,35*(c−1)+0,08*(c−1)^2. Ameaça estimada R*C*habilidades*contexto; nunca scaling. Humano comum base 0,55 de Adormecido. Não multiplicar todos eixos físicos por R.
BAL-01: dano=max(0,potência*R*qualidade*modificadores−proteção); contato por hitbox, não chance universal. Exemplo 12*1*1−5=7. Variação seedada ±10% opcional após contato. Stamina 100, regen 15/s após 700ms; mover 110u/s, sprint 165; leve 180/100/260ms custo12; pesado 400/140/500ms custo25; esquiva 220ms custo20, i-frame100ms central. Converter a ticks. Ver [combate](07-combate.md).
BAL-02 essência 100*R*núcleos como proposta, controle por Rank; saturação inicial 1000 por núcleo não regra universal; drops Memória 0,08/Eco 0,005 por espécie, sem reroll por reload.
BAL-03 distribuição Aspectos 48%,27%,14%,7%,3%,0,9%,0,1%, condicionada a candidatos; Rank alto não garante dano. Defeito deve permitir ao menos uma rota.
BAL-04 simular mil seeds/headless e playtest: sobrevivência, estratégias, causas de morte, consumo, hit rate e latência por input. Meta inicial 30–70% conclusão, duas rotas usadas, sem softlock. Comparar PC/touch/gamepad sem alterar stats por plataforma. BAL-05 FPS/qualidade não alteram velocidades, cooldown, drops ou relógio. Telegraph não depende só de áudio.
BAL-06 (F4.5, substitui F4.3; `ABILITY_RULES`): cast 0,5 s; Linha de Sal alcance 3 tiles, duração 45 s, recarga 3 s; Pegadas Frescas raio 7 tiles, rastros de 2–25 s, exibição 10 s, amostra a cada 0,5 s, recarga 8 s; Engolir o Som 6 s, recarga 15 s. Custo 0 no Rank 1. Revisar em playtest.
BAL-07 (F4.5) Rastejante de Sal: proteção 2 → 7 só de frente; juntas (por trás) sem proteção e ×1,5; pesado desequilibra (450 ms) só na recuperação ou pelas juntas fora da investida; antecipação 650 ms comprometida. Tabela antes/depois em [combate](07-combate.md#rastejante-de-sal--revisão-f45).
BAL-08 (F4.5) Avaliação: pesos e limiares em [narrativa](04-narrativa.md#primeiro-pesadelo-entrada-saída-e-avaliação--f45); nenhum termo depende de repetição de ação.
Aceite: monotonicidade básica, probabilidades válidas, sem overflow, contatos consistentes a 30/60 FPS, pausa sem exploits.

[Índice](../README.md) · [Fontes e decisões](20-fontes.md)

## Parâmetros F5 [A]
F5 em dream.ts: estudo limitado a duas pastas; essência máxima 60, regeneração +1/90 ticks ativos (1,5 s); prancha 4 s e ruído 300; marco 0,7 s e ruído 420. Habilidade 2 em abilities.ts: Ouvir a Linha custo 8, Rastro Antigo custo 8, Roubar a Voz custo 10; este alcança 5 tiles, dura 6 s, recarrega em 12 s e avisa o Defeito um uso antes do limiar 3. Nenhum desses números é cânone. IA/combate específicos em dreamAi.ts, catalog.json e combat.ts. Relatório [32](32-relatorio-f5.md).

## F5.1 — primeira calibragem da Vigília ampliada
Rastejante novo: 100 PV (antes 70), proteção 7 e dano 18. Duas crias opcionais dividem atenção na Casa das Bombas. Não há scaling por jogador/dispositivo. Suprimentos, fogo, sino, fôlego e ferimentos importam; resolver por diálogo/evacuação continua possível. Nenhuma duração mínima artificial foi adicionada.
Sonda headless de 24 sementes/4 estratégias: 6/6 evacuações, 6/6 negociações, 2/6 confrontos sem preparação garantida, 0/6 passivas; 10 mortes. São resultados de um bot específico, não taxa esperada de jogadores nem validação de diversão. A rota dedicada de confronto passou após levar bandagens/cantil e reservar fôlego. O teste histórico F4.5 usa fixture de 70 PV e sem as crias, preservando a regressão dos saves antigos; rotas atuais usam o conteúdo ampliado. Playtest humano ainda necessário para ajustar dificuldade e ritmo.
