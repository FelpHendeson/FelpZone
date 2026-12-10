# 6. Assets e Prompts de Imagem

## Direção de arte
Ilustração 2D, contornos grossos escuros, cores chapadas com sombra simples, paleta limitada (5 a 7 cores por imagem), tom sombrio-cômico. Personagens estilizados, sem realismo fotográfico. Nada de pixel art neste projeto, para diferenciar dos outros jogos do FelpZone.

## Regras
- Tudo original. Nenhum prompt cita jogos, filmes, marcas, artistas vivos ou personagens existentes.
- Sem texto dentro das imagens (o texto vem do jogo).
- Pedir fundo liso de uma cor só (verde #00FF00) para facilitar o recorte. O recorte é feito depois por script local.
- Um conceito por imagem, enquadramento centralizado e margem em volta.

## Prefixo padrão (colar no começo de todo prompt)
"Ilustração 2D original, contornos grossos escuros, cores chapadas com sombra simples, paleta limitada, humor sombrio e ácido, sem texto, sem marcas, fundo liso verde #00FF00, objeto centralizado com margem."

## Lote 1 (M3)
Retratos de personagem, 5 estágios x 2 variações (8 imagens por vez):
- retrato-bebe-a/b: bebê rechonchudo com expressão desconfiada.
- retrato-crianca-a/b: criança com mochila grande demais.
- retrato-adolescente-a/b: adolescente de capuz, olhar entediado.
- retrato-adulto-a/b: adulto de roupa social amassada, olheiras.
- retrato-idoso-a/b: idoso de bengala e sorriso sarcástico.

Ícones de atributo (6 imagens, quadrado, objeto único): saude (coração remendado), felicidade (sorriso torto), inteligencia (cérebro com óculos), aparencia (espelho rachado), carisma (microfone velho), dinheiro (carteira magra).

Cabeçalhos de evento (16:9, cena sem personagens conhecidos): escola, trabalho, hospital, festa, rua à noite, tribunal, casa, viagem.

## Processamento local
1. Salvar a imagem crua em `assets/raw/<nome>.png`.
2. Remover o fundo verde (chroma key) com script (Python + Pillow/rembg ou ImageMagick) e salvar em `assets/processed/`.
3. Redimensionar: retratos 512x512, ícones 128x128, cabeçalhos 1280x720. Exportar também .webp.
4. Registrar em `assets/MANIFEST.json`: arquivo, prompt usado, data, status (rascunho, aprovado, refazer).

## Aprovação
Depois de cada lote, montar uma folha de contato (todas as imagens numa grade) e mostrar ao Felipe. Só integrar ao jogo o que ele aprovar.
