# 2. Forma de Trabalhar (regras do agente)

## Contexto
O Felipe delega o trabalho pelo notebook de casa e acompanha de longe. Ele costuma trabalhar com agentes assim: prompts incrementais, revisar o diff, aprovar etapa por etapa.

## Regras
1. Uma etapa por vez. Ao fim de cada marco, PARE, resuma em até 10 linhas e espere o OK do Felipe.
2. Commits pequenos e descritivos. Nunca reescrever histórico.
3. Não apagar arquivos. Se precisar descartar algo, mover para uma pasta `_to_delete/`.
4. Não instalar nada globalmente nem mexer em configurações do sistema. Dependências só no projeto.
5. Nunca digitar senhas, pagar, assinar nada ou alterar configurações de contas. Se uma tela pedir login, CAPTCHA ou verificação, pare e avise.
6. Registrar o andamento na página "Diário de Bordo" (data, o que foi feito, o que falta, dúvidas).
7. Em dúvida de design ou de gosto, perguntar com opções curtas. Em dúvida técnica pequena, decidir e anotar no diário.
8. Se o Notion estiver inacessível, manter o diário em `docs/DIARIO.md` no repositório.
9. Usar apenas esta conta pessoal e este computador para este projeto.

## Geração de imagens no ChatGPT
- Usar o Claude em Chrome na aba do ChatGPT já logado do Felipe. Não mudar nenhuma configuração da conta.
- Gerar em lotes de até 8 imagens, depois pausar e conferir qualidade.
- Se aparecer limite de uso, CAPTCHA ou aviso, parar o lote e anotar no diário.
- Baixar só as imagens geradas por você para este projeto. Salvar em `assets/raw/` e registrar o prompt em `assets/MANIFEST.json`.
- Conferir cada imagem: sem texto ilegível, sem marcas reais, sem personagens conhecidos, sem rostos de pessoas reais.

## Estilo de comunicação com o Felipe
Português do Brasil, direto, sem enrolação. Resumos curtos. Mostrar o que mudou e o que ele precisa decidir.
