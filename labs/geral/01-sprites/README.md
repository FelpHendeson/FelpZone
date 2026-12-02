# Geral 01 — Sprites

**Pergunta:** que tipos de sprite dá para fazer só com código, sem IA de imagem nem arquivos de fora, e com que qualidade?

## O que tem na página

- **Ícones à mão:** espada, poção, estilhaço de alma, atadura e chave, desenhados como grades de texto (uma letra por pixel, uma paleta por letra).
- **Troca de paleta:** a mesma grade de poção vira vida, essência, antídoto e fôlego; o estilhaço ganha uma versão corrompida.
- **Criatura "Eco":** parado (2 quadros), antecipação do ataque, dano (todo branco) e morte em partículas.
- **Tiles por regra:** grama, calçamento, água em 2 quadros e margem de água, com ruído determinístico.
- **Efeito de corte:** 4 quadros de arco calculado e uma estrela de impacto.
- No topo, as animações rodando; zoom de 2× a 10× e grade de pixels para conferir o desenho.

## O que testar

1. Os ícones se leem no zoom 2× e 3× (o tamanho real num jogo)?
2. A troca de paleta basta para itens diferentes ou pede mudança de forma?
3. A animação da criatura e o corte têm peso e ritmo?

## Conclusão

Em teste. Primeira versão; a atadura foi refeita como rolo, porque no rascunho parecia uma placa.
