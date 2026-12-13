# BlueQuant Community 1.3.0 · Correções em validação

13 de dezembro de 2026 · [English](#english) · [Downloads da Beta 1](../README.md#downloads)

**O retorno anual passou de 10% para 21% no caso de teste.** O ativo fechou o ano anterior a 100, o primeiro pregão a 110 e o seguinte a 121. A Beta 1 calculava apenas a variação de 110 a 121. Com a correção, o terminal usa o fechamento de 100 como base e inclui os dois pregões.

A BlueQuant testou as correções em pacotes locais para a próxima beta. Os downloads públicos continuam na Beta 1. Esta branch contém os testes e os resultados. O código interno e os pacotes revisados permanecem fora da branch.

## Resultados do ZIP para Windows

O [teste público](../tests/market-data.cjs) usa os módulos de cálculo e dados do próprio pacote. Os preços são exemplos controlados. As respostas de mercado e de notícias são simuladas para que o teste funcione offline.

| Caso | Beta 1 pública | Revisão local |
| --- | --- | --- |
| Controle com preço constante | 0% | 0% |
| Acumulado no ano com preços de 100, 110 e 121 | 10% | 21% |
| Histórico sem fechamento do ano anterior | 10% | Indisponível |
| Duas datas com registros repetidos e fora de ordem | 3 registros | 2 fechamentos em ordem |
| Observação de 7 de janeiro às 04h30 UTC em Nova York | 7 de janeiro | 6 de janeiro |
| Cotação de 121 com fechamento anterior de 110 e barra do dia pendente | 21% | 10% |
| Duas leituras de notícias e uma atualização manual | 1 consulta à fonte | 2 consultas à fonte |

### Como reproduzir

1. Baixe o [ZIP oficial da Beta 1](https://github.com/thayroncarlessi/bluequant-community/releases/tag/v1.3.0-windows-beta.1) e confira o SHA-256 conforme o [guia do Windows](../README.md#windows). O teste executa módulos desse arquivo. Use somente um pacote de origem confiável.
2. Extraia o ZIP. Abra um terminal na raiz desta branch com Node.js 24 instalado. Indique a pasta que contém o executável e a pasta `resources`. O teste também roda em macOS e Linux, sem abrir o executável.
3. Execute o comando abaixo, ajustando o caminho se necessário.

```sh
node tests/market-data.cjs "./BlueQuant Community"
```

Na Beta 1, o resultado esperado é **1 aprovação e 6 falhas** com código de saída 1. Na revisão local, **7 aprovações** com código de saída 0. Os casos foram escolhidos para reproduzir falhas conhecidas. Essa proporção não mede a confiabilidade geral do aplicativo.

## Validação das duas plataformas

| Plataforma | Evidência local | Verificação pendente |
| --- | --- | --- |
| macOS Apple Silicon | 157 testes aprovados, incluindo o cálculo anual, as datas de negociação e a validação de preços ajustados. Inicialização conferida no DMG montado. | Primeira abertura em outro Mac. |
| Windows x64 | 14 testes aprovados. No Wine, o executável carregou 53 ativos e passou pelas oito abas. A Annie identificou PETR4 usando Qwen3 8B na CPU. | Windows 11 nativo e aceleração Vulkan. |

Os sete casos públicos cobrem parte das mesmas funções das suítes internas. As contagens são apresentadas separadamente.

Também revisamos a atualização dos gráficos e o tratamento de falhas de conexão no Mac. No Windows, uma busca inválida preserva a lista de ativos e a Annie descarta manchetes de um ativo anterior ao mudar de contexto.

## English

**The year-to-date test now returns 21% instead of 10%.** With a prior year-end close of 100 and two closes of 110 and 121, Beta 1 skipped the first session. The revised build includes it and reports an unavailable value when the previous year's close is missing.

The public downloads are still Beta 1. This branch contains checks and results only. The revised builds and internal application source are outside this repository.

To reproduce the Windows baseline, verify the official ZIP checksum, extract it and run `node tests/market-data.cjs "./BlueQuant Community"` from this branch using Node.js 24. Point the command at the trusted folder containing the executable. It loads the packaged modules with offline fixtures and runs on Windows, macOS or Linux.

The control passes on both builds. Six regression checks fail on Beta 1 and pass on the local candidate. They cover annual returns, missing history, duplicate dates, time zones, pending daily bars and manual news refresh. These targeted checks do not measure overall reliability.

The internal suites passed 157 tests on macOS and 14 for Windows. The Windows executable ran under Wine on CPU. Native Windows 11, Vulkan and installation on a second Mac remain to be verified.
