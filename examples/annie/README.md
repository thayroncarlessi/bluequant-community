# BlueQuant Community · Telegram e Alexa

[English quick start](#english) · [Voltar ao BlueQuant Community](../../README.md)

**Como a mesma série de preços pode produzir 10% e 21%?** Neste laboratório, você consulta o retorno anual por mensagem ou voz. Depois, pode comparar a resposta com o cálculo do módulo distribuído no ZIP do Windows. O exemplo usa preços fictícios e não representa o desempenho de uma carteira.

| Quero experimentar | Telegram | Alexa, depois de abrir a skill |
| --- | --- | --- |
| Calcular o retorno | `/retorno` | “Qual foi o retorno?” |
| Comparar com o pacote Beta 1 | `/terminal` | “Compare com o terminal” |
| Enviar o exemplo para o chat autorizado | — | “Envie o exemplo para o Telegram” |

```mermaid
flowchart LR
    ZIP["ZIP Windows Beta 1"] -->|export.cjs| J["terminal.json opcional"]
    J -. cópia local .-> P["bridge.py no computador"]
    J -. cópia no pacote .-> L["bridge.py na AWS Lambda"]
    T["Chat privado"] <--> B["Telegram Bot API"]
    B <-->|getUpdates e sendMessage| P
    A["Alexa em pt-BR"] <--> S["Custom Skill"]
    S <--> L
    L -->|envio opcional do exemplo| B
```

Os dois canais usam a mesma função de cálculo em ambientes independentes. A Alexa funciona sem manter o computador ligado. O bot precisa do processo local ativo para responder aos comandos. O envio pela Alexa exige configuração adicional e usa apenas o texto fixo do exemplo.

Este adaptador é independente do aplicativo desktop. A conexão com a Beta 1 é uma **exportação pontual**. O exemplo não lê a tela, a carteira, a conversa com a Annie ou o histórico do Telegram. Ele funciona sem modelo de IA, serviços internos, túnel ou porta de entrada no computador.

## 1. Teste local

Baixe os arquivos desta branch em **Code → Download ZIP** ou clone a branch. No terminal, entre na pasta `examples/annie`. Use Python 3.13 com a biblioteca padrão. No Windows, você pode trocar `python3` por `py -3.13`.

```sh
python3 bridge.py demo
python3 -m unittest -v
```

O fechamento anterior era 100. Nos dois pregões seguintes o preço chegou a 110 e depois a 121. O retorno no ano é `(121 / 100 − 1) × 100 = 21%`. Antes da exportação, a segunda linha indica que a comparação está indisponível. Você já pode testar o Telegram ou a Alexa.

## 2. Compare com o terminal, se quiser

1. Baixe o [ZIP Windows x64 da Beta 1](https://github.com/thayroncarlessi/bluequant-community/releases/tag/v1.3.0-windows-beta.1), confira o [SHA-256](../../README.md#windows) e extraia o ZIP. Use somente a distribuição oficial verificada. O script executa um módulo desse pacote.
2. Com Node.js 24, passe o caminho da pasta que contém `resources` e o executável. Isso também funciona no Mac e no Linux. O aplicativo não precisa estar aberto.

```sh
node export.cjs "/caminho/BlueQuant Community"
python3 bridge.py demo
```

O script verifica o hash do módulo da Beta 1 e cria `terminal.json` com o identificador do exemplo e o percentual observado. A Beta 1 começa no primeiro pregão e calcula `(121 / 110 − 1) × 100 = 10%`. A comparação mostra a diferença de base. O importador aceita somente esse caso conhecido. Se a versão mudar, revise o teste antes de adaptar o exportador.

## 3. Telegram

1. Abra o [@BotFather](https://t.me/BotFather), envie `/newbot` e crie um **bot exclusivo de teste**. Guarde o token em local privado. O exemplo usa [getUpdates](https://core.telegram.org/bots/api#getupdates) e interrompe o pareamento ou a leitura se detectar um webhook configurado. Não rode dois leitores no mesmo bot.
2. Execute `python3 bridge.py pair` no computador. Cole o token quando solicitado. O terminal oculta a digitação. Envie o comando temporário exibido, incluindo o código, em uma conversa privada com o novo bot. O terminal mostrará seu ID numérico e encerrará o pareamento. Guarde esse ID.
3. Execute `python3 bridge.py telegram` e informe o token e o ID quando solicitado. Deixe a janela aberta e envie `/start`, `/retorno` e `/terminal` ao bot. Encerre com **Ctrl+C**.
4. O programa aceita comandos apenas do remetente autorizado no próprio chat privado. Grupos, outros remetentes e comandos desconhecidos são ignorados. O envio usa [sendMessage](https://core.telegram.org/bots/api#sendmessage).

Se já houver `TELEGRAM_BOT_TOKEN` ou `TELEGRAM_CHAT_ID` no ambiente, o processo usará esses valores. Comece em um ambiente limpo para evitar usar outro bot. Este exemplo não carrega arquivos `.env`.

## 4. Alexa em português do Brasil

Use uma conta de desenvolvimento da Amazon e uma conta AWS de testes. Confira eventuais custos dos serviços antes de criar recursos.

1. No [console da Alexa](https://developer.amazon.com/alexa/console/ask), crie uma **Custom Skill** em português do Brasil. Escolha hospedar o backend por conta própria e comece com um modelo vazio. Copie o **Skill ID**.
2. No [editor JSON do modelo de interação](https://developer.amazon.com/en-US/docs/alexa/custom-skills/create-the-interaction-model-for-your-skill.html), cole [pt-BR.json](pt-BR.json). Salve e compile o modelo com **Build Model**.
3. Crie o ZIP da função a partir desta pasta. Inclua `terminal.json` somente se realizou a exportação. Os arquivos devem ficar na raiz do ZIP.

```sh
python3 -m zipfile -c skill.zip bridge.py terminal.json
```

Sem a exportação, use `python3 -m zipfile -c skill.zip bridge.py`.

4. Crie uma [função AWS Lambda para a Alexa](https://developer.amazon.com/en-US/docs/alexa/custom-skills/host-a-custom-skill-as-an-aws-lambda-function.html) com Python 3.13, por exemplo em N. Virginia. Envie `skill.zip`, configure o [handler](https://docs.aws.amazon.com/lambda/latest/dg/python-handler.html) como `bridge.lambda_handler` e o tempo limite como 6 segundos. Defina a variável `ALEXA_SKILL_ID` com o Skill ID. O código de cálculo dispensa acesso a outros recursos da conta.
5. Adicione o gatilho **Alexa Skills Kit** com verificação do mesmo Skill ID. Mantenha a função sem URL pública e sem gatilhos irrestritos. Copie o ARN da função. Na skill, selecione **Endpoint → AWS Lambda ARN**, preencha a região padrão e salve.
6. Em **Test → Development**, abra o [Alexa Simulator](https://developer.amazon.com/en-US/docs/alexa/devconsole/alexa-simulator.html), selecione pt-BR e digite “abrir laboratório de mercado”. Depois, “qual foi o retorno?”. A resposta deve mencionar 21 por cento. Reabra a skill antes de cada nova pergunta.

## 5. Da Alexa para o Telegram, opcional

O envio fica desligado por padrão. Teste a voz primeiro. No simulador, habilite **Skill I/O** e localize no JSON de entrada o campo `context.System.user.userId` da sua conta de teste. Esse ID identifica a conta da skill. Outras pessoas com acesso ao mesmo dispositivo podem falar com a skill.

Na Lambda, mantenha `ALEXA_SKILL_ID` e configure as [variáveis protegidas](https://docs.aws.amazon.com/lambda/latest/dg/configuration-envvars.html) abaixo somente para a demonstração. Para uso contínuo, adapte a leitura do token para um gerenciador de segredos.

| Variável | Valor privado |
| --- | --- |
| `ALEXA_USER_ID` | ID da conta da skill obtido no simulador |
| `TELEGRAM_CHAT_ID` | ID do chat privado do passo 3 |
| `TELEGRAM_BOT_TOKEN` | Token do bot de teste que já recebeu `/start` |

A Lambda precisa de saída HTTPS para `api.telegram.org`. Reabra a skill e peça “envie o exemplo para o Telegram”. Confira a mensagem no próprio chat. A skill envia o cálculo de referência de 21% ao destino configurado, sem encaminhar áudio, perguntas ou transcrições. Não use dados reais. A demonstração não implementa deduplicação persistente de pedidos.

## Se algo falhar

| Sintoma | O que verificar |
| --- | --- |
| O bot não responde | Leitor ativo, chat privado, token, ID, ausência de webhook e de um segundo leitor |
| A skill não abre | Idioma pt-BR, modelo compilado, ARN, gatilho, Skill ID e handler |
| Só a Alexa não consegue comparar | Refaça o ZIP da função incluindo `terminal.json` e atualize a Lambda |
| A Alexa não confirma o envio | Conta autorizada, token, ID do chat, saída HTTPS e entrega no Telegram antes de repetir |

Para encerrar o laboratório, pare o processo local, retire o gatilho, exclua os recursos de teste e revogue o token pelo BotFather. Nunca inclua tokens, IDs, eventos completos ou capturas privadas em issues.

## Origem e contribuição

Adaptamos o [Annie Alexa–Telegram Starter](https://github.com/thayroncarlessi/annie-alexa-telegram-starter/tree/4adb41bb191d69d21222d89a7d7675b208dfe9d5) sob [licença MIT](LICENSE). O original ensina a separar a Lambda de um gateway HTTPS. Aqui a Lambda calcula o exemplo diretamente e o bot também recebe comandos. A licença nesta pasta cobre o exemplo de integração. O aplicativo desktop é distribuído separadamente.

Contribuições são bem-vindas. Ao sugerir frases em português ou novos casos de teste, use dados fictícios e informe se testou no simulador ou em um dispositivo físico.

## English

Run `python3 bridge.py demo` and `python3 -m unittest -v` in `examples/annie` with Python 3.13. Both channels use a fictional year-to-date calculation. For an optional comparison, verify and extract the official Windows Beta 1 ZIP, then run `node export.cjs "/path/to/BlueQuant Community"` with Node.js 24. It saves a one-time snapshot of the packaged calculation. There is no live desktop connection.

Use a dedicated Telegram test bot. Run `python3 bridge.py pair`, send the displayed challenge in a private chat and use the returned ID with `python3 bridge.py telegram`. Try `/retorno` and `/terminal`.

For Alexa, import the Brazilian Portuguese interaction model into a custom skill, deploy `bridge.py` with the optional `terminal.json` at the root of the Lambda ZIP and use `bridge.lambda_handler`. Set `ALEXA_SKILL_ID` and restrict the Alexa Skills Kit trigger to that ID. Link the Lambda ARN and test in the simulator. Sharing to Telegram is optional and requires the three additional settings above. The demo sends only the fixed example to one configured private chat.
