# BlueQuant Community

**Windows x64 · 1.3.0 beta 1 · Interface em português**

[**Baixar para Windows (ZIP · 187 MiB)**](https://github.com/thayroncarlessi/bluequant-community/releases/download/v1.3.0-windows-beta.1/BlueQuant-Community-1.3.0-Windows-x64-teste.zip) · [SHA-256](https://github.com/thayroncarlessi/bluequant-community/releases/download/v1.3.0-windows-beta.1/BlueQuant-Community-1.3.0-Windows-x64-teste.zip.sha256) · [Notas da versão](https://github.com/thayroncarlessi/bluequant-community/releases/tag/v1.3.0-windows-beta.1) · [Relatar problema](https://github.com/thayroncarlessi/bluequant-community/issues/new)

O BlueQuant reúne monitoramento de mercado, pesquisa quantitativa e análise de renda fixa em um terminal para desktop. A Annie usa o [llama.cpp](https://github.com/ggml-org/llama.cpp) integrado para executar um modelo Qwen3 no computador do usuário.

## Como testar

1. Use um PC com Windows 11 x64 atualizado. Baixe o ZIP pelo link acima. Os arquivos **Source code** gerados pelo GitHub contêm a documentação deste repositório.
2. Confira o SHA-256. Esta versão portátil ainda não tem assinatura digital e pode gerar um alerta do Windows. Mantenha as proteções do sistema ativadas.
3. Extraia a pasta inteira e abra **BlueQuant Community.exe**. Mantenha as DLLs e as pastas `resources` e `locales` ao lado do executável.
4. Pressione **Ctrl K**, procure `PETR4` ou `VALE3` e pressione Enter. **Ctrl 1** a **Ctrl 8** alternam entre as áreas.
5. Para experimentar a IA, abra **IA Local → Ativar Annie**. Para reservar a GPU, marque **Só CPU** antes de ativar.

<details>
<summary>Conferir a integridade do ZIP com o PowerShell</summary>

Na pasta do download, execute o comando abaixo e compare o valor com o [arquivo SHA-256](https://github.com/thayroncarlessi/bluequant-community/releases/download/v1.3.0-windows-beta.1/BlueQuant-Community-1.3.0-Windows-x64-teste.zip.sha256).

```powershell
Get-FileHash -Algorithm SHA256 .\BlueQuant-Community-1.3.0-Windows-x64-teste.zip
```

A conferência detecta alterações no arquivo. A identidade do editor ainda não foi certificada por assinatura digital.

</details>

## Annie no seu computador

O primeiro uso baixa o modelo do Hugging Face. O aplicativo seleciona a variante pela RAM instalada, permite retomar o download e verifica a integridade do modelo antes de carregá-lo.

| RAM instalada | Qwen3 GGUF | Transferência inicial |
| --- | --- | ---: |
| 8 a 11 GB | 1.7B Q8_0 | 1,83 GB |
| 12 a 23 GB | 4B Q4_K_M | 2,50 GB |
| 24 GB ou mais | 8B Q4_K_M | 5,03 GB |

Abaixo de 8 GB, a IA fica desativada. Reserve até 6,1 GB livres para a transferência e o modelo. O motor tenta usar Vulkan e recorre à CPU se a inicialização falhar. O botão **Descarregar** libera a memória e mantém o arquivo no disco. A IA também é descarregada após cinco minutos sem uso.

A inferência funciona offline após o download. Cotações, notícias e séries econômicas usam provedores externos e podem enviar códigos de ativos e termos de busca. A pesquisa opcional no chat envia até 240 caracteres da pergunta ao Google Notícias. Confira a data das séries e valide os cálculos. A IA pode errar.

## Contribua com os testes

A equipe testou o executável x64 via Wine. A validação em PCs com Windows nativo e GPUs Vulkan continua em aberto. Ao [abrir uma issue](https://github.com/thayroncarlessi/bluequant-community/issues/new), informe a versão do Windows, CPU, RAM, GPU, modo de execução da Annie, passos para reproduzir e resultado observado. Oculte dados pessoais, saldos, credenciais e chaves de API.

---

## English

[**Download Windows x64 beta**](https://github.com/thayroncarlessi/bluequant-community/releases/download/v1.3.0-windows-beta.1/BlueQuant-Community-1.3.0-Windows-x64-teste.zip) · [Verify SHA-256](https://github.com/thayroncarlessi/bluequant-community/releases/download/v1.3.0-windows-beta.1/BlueQuant-Community-1.3.0-Windows-x64-teste.zip.sha256) · [Report a problem](https://github.com/thayroncarlessi/bluequant-community/issues/new)

BlueQuant Community combines market monitoring, quantitative research, backtesting, yield curves and macroeconomic indicators. The desktop interface is in Brazilian Portuguese. This repository distributes portable builds and collects feedback.

Extract the entire ZIP on Windows 11 x64 and run **BlueQuant Community.exe**. This beta is unsigned and was tested under Wine. Native Windows and Vulkan testing is pending. Keep Windows protection enabled.

For optional local AI, open **IA Local → Ativar Annie**. The first activation downloads a RAM-appropriate Qwen3 model. Select **Só CPU** to reserve the GPU. Inference runs locally without Ollama or a paid AI account. Market data and news require network access. Optional web search sends up to 240 characters of your question to Google News.
