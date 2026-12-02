# Diagnóstico: sintoma → causa → conserto

| Sintoma | Causa provável | Conserto |
| --- | --- | --- |
| Não dá para saber o que é em 1× | silhueta fraca ou detalhe demais | refaça a silhueta numa cor só; exagere a parte que identifica (lâmina, orelha, chapéu); tire detalhe interno |
| Parece outro objeto (a atadura virou placa) | forma genérica (retângulo/círculo) sem traço próprio | ache o traço que só aquele objeto tem (rolo = espiral na ponta + tira solta) e desenhe isso grande |
| Parece caixote ou bola listrada | volumes sem terminador, listras paralelas | uma luz só, terminador nítido, quebre listras com formas irregulares |
| Cores lamacentas, sem vida | rampa feita só escurecendo/clareando | desvio de matiz: sombra fria, luz quente; ver `check` das rampas |
| Brilha demais, cansa o olho | saturação e contraste em tudo | dessature o grosso, guarde saturação para 1–2 acentos |
| Parece almofada (pillow shading) | sombra acompanhando o contorno todo | defina a luz; sombra num lado só, terminador decidido |
| Degraus falsos no sombreado (banding) | corridas paralelas com pontas alinhadas | desencontre as pontas; varie o comprimento |
| Contorno grosso e sujo | blocos 2×2, cantos em L | tire o pixel do canto; ligue pela diagonal |
| Linha em serrote (jaggies) | degraus irregulares (2-1-3-1) | refaça com degraus constantes ou que crescem em ordem |
| Ruído, "chuvisco" | pixels órfãos, pontilhado em superfície lisa | junte em clusters; tire o pontilhado |
| Some no fundo escuro | contorno/sombra perto da cor do fundo | contorno mais escuro que o fundo; rim light de 1 px no lado da sombra |
| Halo claro em volta num fundo diferente | AA na borda externa | AA só por dentro da silhueta |
| Duas partes viram uma em 1× | cores vizinhas com luminosidade parecida | aumente ΔL entre elas ou ponha linha interna |
| Sprite "ferve" na animação | volume muda entre quadros, órfãos piscando | conte pixels por parte; limpe órfãos antes de animar |
| Golpe sem peso | sem antecipação, impacto não segura | contramovimento antes, smear no meio, segure o contato 120–200 ms |
| Animação travada/robótica | tempos iguais em todos os quadros | espaçamento desigual: lento-rápido-parado-lento |
| Personagem flutua | contorno escuro na base, sem sombra no chão | tire o contorno de baixo ou ponha sombra elíptica no chão |
| Tile mostra a grade quando repetido | borda que não encaixa, ruído alinhado à borda | teste 3×3; ruído por hash que cruza a borda |
