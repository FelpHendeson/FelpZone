# Geral 01 — Sprites

**Pergunta:** que tipos de sprite dá para fazer só com código, sem IA de imagem nem arquivos de fora, e com que qualidade?

## O que tem na página

- **Ícones à mão:** espada, poção, estilhaço de alma, atadura e chave, desenhados como grades de texto (uma letra por pixel, uma paleta por letra).
- **Troca de paleta:** a mesma grade de poção vira vida, essência, antídoto e fôlego; o estilhaço ganha uma versão corrompida.
- **Criatura "Eco":** parado (2 quadros), antecipação do ataque, dano (todo branco) e morte em partículas.
- **Tiles por regra:** grama, calçamento, água em 2 quadros e margem de água, com ruído determinístico.
- **Efeito de corte:** 4 quadros de arco calculado e uma estrela de impacto.
- No topo, as animações rodando; zoom de 2× a 10× e grade de pixels para conferir o desenho.

## Tentativas

A pasta `tentativas/` guarda sprites no formato JSON da skill `pixel-art` (`.claude/skills/pixel-art/`), uma versão por tentativa, para ver a evolução. Revise com:

```bash
node .claude/skills/pixel-art/scripts/px.mjs check  labs/geral/01-sprites/tentativas/heroi-v3.json
node .claude/skills/pixel-art/scripts/px.mjs render labs/geral/01-sprites/tentativas/heroi-v3.json
```

- **Herói 16×24:** v1 (braços invisíveis, cabelo de capacete) → v2 (braços separados, topete) → v3 (pernas com uma linha só de contorno, zero avisos). As lições estão no diário da skill.
- **Herói 32×32:** gerado por `tentativas/heroi32.mjs` com a forja da skill (formas 3D simples → luz, sombra projetada, mechas e contorno seletivo) e retocado à mão. Rode `node labs/geral/01-sprites/tentativas/heroi32.mjs` para regravar o JSON.

- **Protagonista original (26×40), evolução em 4 fases:** `tentativas/protagonista.mjs`, desenhado com o `traco.mjs` da skill (formas planas, tom decidido parte por parte, sombra projetada entre partes, contorno seletivo). Visual próprio: pele morena, cabelo cinza com trancinha, olhos âmbar, essência azul-esverdeada.

## O que testar

1. Os ícones se leem no zoom 2× e 3× (o tamanho real num jogo)?
2. A troca de paleta basta para itens diferentes ou pede mudança de forma?
3. A animação da criatura e o corte têm peso e ritmo?

## Conclusão

Em teste. Primeira versão; a atadura foi refeita como rolo, porque no rascunho parecia uma placa.
