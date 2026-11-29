# Audio Design Document

**Shadow Slave: Echoes of Fate — v0.3 | 29/11/2026 | Proposta inicial**

## Identidade
Silêncio, ruídos ambientais e tensão crescente. Música mínima: drones discretos, cordas texturais, percussão esparsa. Reino Desperto com ventilação e rádio; Bacia com vento e metal; Pesadelo com goteira e sino. Não usar músicas da adaptação ou da comunidade sem licença.
AUD-01: camadas ambiente/música/SFX/UI independentes; volume e mute separados. AUD-02: gatilhos orientados por eventos (ameaça percebida, ferimento, descoberta, ascensão). Não antecipar inimigo que personagem desconhece. AUD-03: sinais relevantes têm equivalentes visuais/textuais; nenhum puzzle depende só de audição. AUD-04: evitar picos sonoros e repetição por spam de eventos; cooldown e fade. MVP funciona sem áudio.
Catálogo inicial: chuva industrial, goteira, passos pedra, trinco, sino distante, criatura raspando, transição Feitiço, sucesso e falha. Formatos OGG/WAV conforme plataforma, metadados de licença.
Aceite: mute não impede progresso, volume persistido, repetição não empilha 20 instâncias, alerta não revela estado secreto.

## Action e mobile
Telegraphs, passos, impacto e esquiva sincronizados com eventos lógicos. Limitar vozes simultâneas e cooldown. Desbloquear áudio por gesto; pausar áudio e loops ao suspender. Vibração opcional conforme plataforma, nunca sinal único. Sempre alternativa visual.

[Índice](../README.md) · [Fontes e decisões](20-fontes.md)
