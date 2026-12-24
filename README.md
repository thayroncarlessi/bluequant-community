# BlueQuant Community

> **O BlueQuant Community é uma demonstração pública de parte do terminal usado pela BlueQuant.** A edição reúne exemplos de monitoramento de mercado, pesquisa quantitativa e análise com a Annie local. A versão completa, os dados privados e as integrações internas da BlueQuant ficam fora desta distribuição.

## Como a Annie testa uma carteira virtual

Na BlueQuant, a Annie registra suas previsões antes de conhecer os resultados. Depois, simulamos a mesma carteira com e sem uma revisão independente de risco. **Quando a revisão reduz as perdas, quanto do ganho conseguimos preservar?**

```mermaid
flowchart TD
    A["Dados de mercado"] --> B["Annie"]
    B --> C["Previsões e grau de confiança"]
    C --> D["Proposta de carteira"]
    D --> E{"Gestor de risco independente"}

    E --> F["Oscilações de cada ativo"]
    E --> G["Ativos que se movem juntos"]
    E --> H["Concentração da carteira"]
    E --> I["Risco de perdas extremas"]
    E --> J["Proteção contra quedas"]

    F --> K["Carteira revisada"]
    G --> K
    H --> K
    I --> K
    J --> K

    K --> L["Simulação da carteira"]
    L --> M["Registro e comparação dos resultados"]
    M --> N["Memória de erros da Annie"]
    N --> C

    style B fill:#173b65,stroke:#58baf4,color:#ffffff
    style E fill:#e89519,stroke:#ffbe52,color:#000000
    style K fill:#008064,stroke:#37cda8,color:#ffffff
    style N fill:#6238a5,stroke:#bca2ef,color:#ffffff
```

Este estudo faz parte do terminal interno da BlueQuant. A versão Community disponível para download oferece uma demonstração de outros recursos.

## Downloads

**Versão 1.3.0 · Beta 1 · Interface em português** · [English](#english)

| Sistema | Aplicativo | Integridade | Instalação |
| --- | --- | --- | --- |
| macOS 14 ou posterior · Apple Silicon | [**Baixar DMG · 8,4 MiB**](https://github.com/thayroncarlessi/bluequant-community/releases/download/v1.3.0-macos-beta.1/BlueQuant-Community-1.3.0-macOS-arm64-beta.1.dmg) | [SHA-256](https://github.com/thayroncarlessi/bluequant-community/releases/download/v1.3.0-macos-beta.1/BlueQuant-Community-1.3.0-macOS-arm64-beta.1.dmg.sha256) | [Guia para Mac](#macos) |
| Windows 11 · x64 | [**Baixar ZIP · 187 MiB**](https://github.com/thayroncarlessi/bluequant-community/releases/download/v1.3.0-windows-beta.1/BlueQuant-Community-1.3.0-Windows-x64-teste.zip) | [SHA-256](https://github.com/thayroncarlessi/bluequant-community/releases/download/v1.3.0-windows-beta.1/BlueQuant-Community-1.3.0-Windows-x64-teste.zip.sha256) | [Guia para Windows](#windows) |

Escolha o DMG ou ZIP da tabela. Os arquivos **Source code** gerados pelo GitHub contêm os arquivos deste repositório. O modelo de IA é opcional e vem em um download separado.

[Notas para Mac](https://github.com/thayroncarlessi/bluequant-community/releases/tag/v1.3.0-macos-beta.1) · [Notas para Windows](https://github.com/thayroncarlessi/bluequant-community/releases/tag/v1.3.0-windows-beta.1) · [Relatar um problema](https://github.com/thayroncarlessi/bluequant-community/issues/new)

## Como testar

### macOS

1. No menu Apple (), abra **Sobre Este Mac**. Confira se o Mac tem chip Apple Silicon e macOS 14 Sonoma ou posterior. Esta versão não é compatível com Macs Intel.
2. Baixe o DMG e o arquivo SHA-256 na tabela acima. Confira a integridade do DMG antes de abrir.
3. Abra o DMG no Finder, arraste **BlueQuant Community** para **Aplicativos** e ejete a imagem. Abra o aplicativo pela pasta **Aplicativos**.
4. Esta beta tem assinatura local de teste, sem Developer ID e sem notarização da Apple. Se o aviso disser que o desenvolvedor não pôde ser verificado, prossiga apenas se você confiar na origem e tiver conferido o arquivo. Após a tentativa de abertura, vá a **Ajustes do Sistema → Privacidade e Segurança**, localize **BlueQuant Community** e, se disponível, escolha **Abrir Mesmo Assim**. Confirme a abertura.
5. Se o macOS indicar malware, dano ou adulteração, ou se o hash divergir, **interrompa a instalação**. Mantenha o Gatekeeper ativo. Se a opção de abertura estiver indisponível, consulte o [guia da Apple](https://support.apple.com/pt-br/102445) ou o administrador do Mac.

**Como conferir o DMG** — Salve os dois arquivos na pasta Downloads, mantendo os nomes originais. Abra o Terminal do Mac e execute os comandos abaixo. Prossiga somente se o resultado terminar em `OK`.

```sh
cd ~/Downloads
shasum -a 256 -c "BlueQuant-Community-1.3.0-macOS-arm64-beta.1.dmg.sha256"
```

A conferência verifica se o arquivo corresponde à cópia publicada. Ela não certifica a identidade do desenvolvedor. Alguns cálculos do módulo de risco soberano dependem de Python 3.

### Windows

1. Baixe o ZIP para Windows 11 x64 e o arquivo SHA-256.
2. Na pasta de download, abra o PowerShell e execute o comando abaixo. Compare o valor com o arquivo SHA-256. Se forem diferentes, interrompa a instalação.
3. Extraia a pasta inteira e abra **BlueQuant Community.exe**. Mantenha as DLLs e as pastas `resources` e `locales` ao lado do executável. Esta versão portátil ainda não tem assinatura digital. Mantenha as proteções do Windows ativas.
4. Pressione **Ctrl K**, procure `PETR4` ou `VALE3` e pressione Enter. **Ctrl 1** a **Ctrl 8** alternam entre as áreas.

```powershell
Get-FileHash -Algorithm SHA256 .\BlueQuant-Community-1.3.0-Windows-x64-teste.zip
```

## Laboratório aberto · Telegram e Alexa

Como dois cálculos de retorno podem dar 10% e 21% para os mesmos preços? [Monte o bot e a skill da Alexa](examples/annie/README.md) para investigar a diferença. O exemplo usa dados fictícios e permite comparar o resultado com o módulo do ZIP Windows Beta 1.

O mesmo código Python roda no computador para o Telegram e na AWS Lambda para a Alexa. A comparação com o terminal usa uma exportação pontual. Você pode testar cada canal separadamente.

```mermaid
flowchart TD
    A["BlueQuant Community"] -->|Exportação opcional| B["Cálculo da Beta 1 · terminal.json"]
    B --> C["Annie · Adaptador Python"]
    C --> D["Bot do Telegram"]
    C --> E["AWS Lambda"]
    D <--> F["Chat privado"]
    E <--> G["Amazon Alexa"]
    G <--> H["Consulta e resposta por voz"]
    E -. Envio opcional do exemplo .-> D

    style A fill:#115293,stroke:#398CDD,color:#FFFFFF
    style B fill:#34495E,stroke:#7693AE,color:#FFFFFF
    style C fill:#6936AA,stroke:#A87FE1,color:#FFFFFF
    style D fill:#006EAA,stroke:#35ACED,color:#FFFFFF
    style E fill:#A64900,stroke:#FA9C36,color:#FFFFFF
    style F fill:#006EAA,stroke:#35ACED,color:#FFFFFF
    style G fill:#006B80,stroke:#42B9D0,color:#FFFFFF
    style H fill:#17653D,stroke:#42BD79,color:#FFFFFF
```

[Ver o fluxo técnico e configurar os dois canais](examples/annie/README.md)

## Annie no seu computador

Abra **IA Local → Ativar Annie**. O [llama.cpp](https://github.com/ggml-org/llama.cpp) acompanha o aplicativo. Na primeira ativação, o terminal escolhe um modelo Qwen3 pela RAM instalada e baixa o arquivo do Hugging Face. Você pode retomar um download interrompido. O aplicativo confere o SHA-256 antes de carregar o modelo.

| RAM instalada | Qwen3 GGUF | Transferência inicial |
| --- | --- | ---: |
| 8 a 11 GB | 1.7B Q8_0 | 1,83 GB |
| 12 a 23 GB | 4B Q4_K_M | 2,50 GB |
| 24 GB ou mais | 8B Q4_K_M | 5,03 GB |

Abaixo de 8 GB, a IA fica desativada. Reserve até 6,1 GB livres para o modelo e os arquivos temporários.

- **Mac** — Use **Desativar Annie** para liberar a memória e manter o modelo no disco.
- **Windows** — O motor tenta usar Vulkan e recorre à CPU se a inicialização falhar. Para reservar a GPU, selecione **Só CPU** antes de ativar. Use **Descarregar** para liberar a memória.

A IA também libera a memória após cinco minutos de inatividade. Depois do download, a inferência funciona offline. Cotações, notícias e séries econômicas consultam provedores externos que podem receber símbolos e termos de pesquisa. No Windows, a pesquisa opcional no chat envia até 240 caracteres da pergunta ao Google Notícias. Evite dados confidenciais. Confira as datas e os cálculos antes de usar os resultados.

## Contribua com os testes

No Mac, verificamos a integridade do pacote e a inicialização do executável em Apple Silicon. A autorização de abertura em outros Macs depende das políticas locais. Testamos o executável Windows x64 via Wine. A validação em Windows nativo e GPUs Vulkan continua em aberto.

Ao [abrir uma issue](https://github.com/thayroncarlessi/bluequant-community/issues/new), informe o sistema e a versão, o processador, a RAM, a GPU, os passos para reproduzir e o resultado observado. Oculte dados pessoais, saldos, credenciais e chaves de API.

## English

**BlueQuant Community is a public demo of selected features from the terminal BlueQuant uses internally.** The full terminal, private data and internal integrations remain with BlueQuant.

[Annie’s research workflow](#como-a-annie-testa-uma-carteira-virtual) shows how we record forecasts, compare virtual portfolios with and without an independent risk review, and learn from mistakes. This study runs in BlueQuant’s internal terminal and is outside the scope of the Community beta.

[**Download macOS beta**](https://github.com/thayroncarlessi/bluequant-community/releases/download/v1.3.0-macos-beta.1/BlueQuant-Community-1.3.0-macOS-arm64-beta.1.dmg) · [Mac SHA-256](https://github.com/thayroncarlessi/bluequant-community/releases/download/v1.3.0-macos-beta.1/BlueQuant-Community-1.3.0-macOS-arm64-beta.1.dmg.sha256) · [**Download Windows beta**](https://github.com/thayroncarlessi/bluequant-community/releases/download/v1.3.0-windows-beta.1/BlueQuant-Community-1.3.0-Windows-x64-teste.zip) · [Windows SHA-256](https://github.com/thayroncarlessi/bluequant-community/releases/download/v1.3.0-windows-beta.1/BlueQuant-Community-1.3.0-Windows-x64-teste.zip.sha256) · [Report a problem](https://github.com/thayroncarlessi/bluequant-community/issues/new)

The interface is in Brazilian Portuguese. Verify the checksum before installing.

- **Mac** — Requires Apple Silicon and macOS 14 or later. Open the DMG, drag BlueQuant Community to Applications, eject the disk image and launch the app from Applications. This beta is locally signed and has no Apple notarization. If the only warning concerns an unidentified developer, verify the source and consult [Apple’s guidance](https://support.apple.com/en-us/102445). Stop if the checksum differs or macOS reports malware or damage.
- **Windows** — Extract the full ZIP on Windows 11 x64 and run **BlueQuant Community.exe**. This unsigned beta was tested under Wine. Native Windows and Vulkan testing is pending.

Open **IA Local → Ativar Annie** to download a Qwen3 model for local inference. Market data and news require network access and may send search terms to external providers.

### Community lab · Telegram and Alexa

[Build a private Telegram bot and a Brazilian Portuguese Alexa skill](examples/annie/README.md#english) to compare two return calculations using fictional prices. This standalone example includes an optional one-time export from the Windows Beta 1 package.
