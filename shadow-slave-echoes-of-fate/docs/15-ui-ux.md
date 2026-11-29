# UI/UX Design

**Shadow Slave: Echoes of Fate — v0.2 | 29/11/2026 | Proposta revisada**

## Fluxo
Menu → nova partida/continuar → criação → sintomas → cenário → registro do Feitiço → encerramento da prova. Telas de jogo: narrativa central, contexto de local, ações, status, inventário, diário e mapa de nós conhecidos. Mobile responsivo, desktop com painel lateral; não abrir três modais para ação comum.
UX-01: exibir intenção e custo conhecido antes de confirmar ação irreversível; ocultar informações não descobertas. Separar texto narrativo de mudanças mecânicas e rumos de combate. UX-02: registro da alma com nome, Rank da alma, Rank do Aspecto, Defeito, núcleos, habilidades, Atributos, fragmentos, Memórias e Ecos; indisponível enquanto não revelado. Nome Verdadeiro pode estar ausente.
UX-03: alertas de ameaça por sinais observados, não onisciência. Histórico inclui escolhas e consequência; diário separa evidência, hipótese e rumor.
UX-04: teclado, foco visível, contraste WCAG AA como meta, tamanhos de texto, redução de movimento, sem temporizadores reais obrigatórios. Alternativas a informação por cor e som.
UX-05: ações livres são opcionais e traduzidas em comandos disponíveis; entrada não executa automaticamente atos ambíguos. Save claro, mensagem de erro acionável, modo Crônica sinalizado.
Aceite: jogador conclui prova por teclado; leitor de tela anuncia mudanças relevantes; informação desconhecida não vaza; tentativa inválida explica motivo; retomar partida restaura tela correta.

## Layout visual v0.2
Desktop: cabeçalho com turno e local; área central de cena SVG com hotspots acessíveis; painel lateral de ações e personagem; abas inferiores ou laterais para mapa, diário, inventário e Feitiço. Mobile: cena 16:10 adaptável, status compacto, ações em lista, navegação inferior; não esconder informações críticas atrás de hover. Arena: três zonas com atores, cobertura, intenção e fila de turnos; log e feedback visuais sem animação bloqueante. Ficha do Feitiço como página própria, tipografia serifada nos títulos, corpo legível, fundo discreto. Estados vazios têm orientação contextual. Não usar chat como interface principal. Ver [visual procedural](22-visual-procedural.md).

[Índice](../README.md) · [Fontes e decisões](20-fontes.md)
