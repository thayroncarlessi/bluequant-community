# Inferência remota com SSH e Ollama

[English guide](#remote-inference-with-ssh-and-ollama)

Na BlueQuant, o Terminal no Mac pode enviar uma pergunta da Annie a um modelo executado em um servidor Ubuntu. O Tailscale conecta as máquinas em uma rede privada. O OpenSSH encaminha a requisição ao Ollama. O servidor executa o modelo e a resposta volta pelo mesmo túnel.

Este laboratório reproduz esse caminho com um cliente Python independente. **A Beta 1 do Community continua usando o llama.cpp local.** O laboratório não altera o aplicativo nem lê a sua carteira. O modelo pequeno é uma escolha didática. A máquina cliente não precisa carregar os pesos.

```mermaid
flowchart LR
    A["Mac / Windows<br/>demo.py · +2.00%"] -->|127.0.0.1 · 18543| B["OpenSSH"]
    B -->|Tailscale| C["Ubuntu · sshd"]
    C -->|127.0.0.1 · 11434| D["Ollama · Qwen3<br/>CPU / GPU"]
    D -.->|SSH · resposta / reply| A
    classDef client fill:#102b40,stroke:#42bbff,color:#ffffff
    classDef transport fill:#382b13,stroke:#f5ad38,color:#ffffff
    classDef server fill:#0c392e,stroke:#39d6a0,color:#ffffff
    class A client
    class B,C transport
    class D server
```

## 1. Prepare o Ubuntu

Use máquinas que você administra. Instale o [Tailscale](https://tailscale.com/kb/1017/install) nas duas e confira se o cliente pode acessar a porta SSH do servidor pela rede privada. Este exemplo usa o [OpenSSH do Ubuntu](https://documentation.ubuntu.com/server/how-to/security/openssh-server/) com uma conta comum e uma chave autorizada. O administrador deve permitir encaminhamento local para `127.0.0.1:11434`. Não é necessário ativar o produto Tailscale SSH.

Instale o [Ollama para Linux](https://docs.ollama.com/linux) e confirme que o serviço está em execução. Mantenha a API [restrita ao próprio servidor](https://docs.ollama.com/faq). Não publique portas no roteador. No terminal do Ubuntu, confira o endereço de escuta e baixe o [modelo do exemplo](https://ollama.com/library/qwen3:0.6b).

```sh
ss -ltn 'sport = :11434'
ollama pull qwen3:0.6b
ollama list
```

A primeira linha deve mostrar `127.0.0.1:11434`. Se aparecer um endereço aberto a todas as interfaces, como `0.0.0.0` ou `[::]`, restrinja o serviço antes de continuar. Sem resultado, confira se o Ollama está ativo.

## 2. Abra o túnel no Mac ou Windows

No primeiro terminal, substitua `user` pela conta do Ubuntu e `ubuntu-lab` pelo [nome privado do servidor](https://tailscale.com/kb/1081/magicdns) ou pelo endereço Tailscale dele. Na primeira conexão, confira a impressão digital da chave do servidor com o administrador antes de aceitar.

```sh
ssh -N -T -o ExitOnForwardFailure=yes -L 127.0.0.1:18543:127.0.0.1:11434 user@ubuntu-lab
```

Deixe a janela aberta. O primeiro `127.0.0.1` é o computador cliente. O segundo é o Ubuntu. A opção [`-L`](https://man.openbsd.org/ssh.1#L) liga a porta local 18543 à porta 11434 no servidor. A conexão pode ficar silenciosa. O próximo passo verifica o serviço.

## 3. Execute o exemplo no cliente

No GitHub, selecione **Code → Download ZIP** e extraia a pasta. Em outro terminal, entre em `examples/remote-llm` dentro da pasta extraída. Use Python 3.9 ou superior. No Windows, troque `python3` por `py -3`.

```sh
python3 demo.py --check
python3 demo.py
```

O primeiro comando consulta a [lista de modelos](https://docs.ollama.com/api/tags) sem iniciar inferência. O segundo calcula a variação de dois preços fictícios, de 100 para 102, e envia a observação à [API de chat](https://docs.ollama.com/api/chat). A saída começa assim.

```text
qwen3:0.6b disponível
DEMO | 100 → 102 | +2.00%
```

A explicação seguinte vem do modelo e pode variar. Confira se ele distingue o retorno observado de uma previsão. O cálculo de 2% é feito pelo cliente. O exemplo não consulta dados de mercado.

## 4. Encerre e confira

O cliente pede ao Ollama para liberar o modelo ao fim da resposta com `keep_alive=0`. Use `ollama ps` no Ubuntu para conferir. Feche o túnel com **Ctrl+C** no primeiro terminal. Enquanto estiver aberto, outros processos locais também podem acessar a porta encaminhada.

- **Porta local ocupada** — confira qual processo usa 18543. Só rode o exemplo quando o seu túnel estiver ativo.
- **Falha no acesso** — confira a conexão do Tailscale, a chave SSH, a permissão de encaminhamento e o serviço no Ubuntu.
- **Modelo ausente** — confira a tag exata em `ollama list` no Ubuntu.
- **Testes sem servidor** — execute `python3 -B -m unittest -v` na pasta do exemplo. Os testes simulam o Ollama.

---

# Remote inference with SSH and Ollama

BlueQuant's internal Mac terminal can send an Annie request to a model running on Ubuntu. Tailscale provides private connectivity. OpenSSH forwards the request to Ollama and carries the reply back. The server handles inference on its CPU or GPU.

**Community Beta 1 uses local llama.cpp.** This standalone Python lab demonstrates the remote connection without changing the desktop app or reading your portfolio. The small model is for demonstration. Only the server needs the model weights.

## 1. Prepare Ubuntu

Use machines you administer. Install [Tailscale](https://tailscale.com/kb/1017/install) on both. Allow the client to reach the server's SSH port over the private network. Use [Ubuntu OpenSSH](https://documentation.ubuntu.com/server/how-to/security/openssh-server/) with a regular user and an authorized key. Local forwarding to `127.0.0.1:11434` must be allowed. The separate Tailscale SSH feature is optional.

Install [Ollama on Linux](https://docs.ollama.com/linux) and confirm it is running. Keep the API [bound to loopback](https://docs.ollama.com/faq). No router port forwarding is needed. Check the listener before downloading the [example model](https://ollama.com/library/qwen3:0.6b).

```sh
ss -ltn 'sport = :11434'
ollama pull qwen3:0.6b
ollama list
```

Expect `127.0.0.1:11434`. If you see `0.0.0.0` or `[::]`, restrict the listener before continuing. If no listener appears, check the service.

## 2. Open the tunnel on macOS or Windows

Replace `user` with the Ubuntu account and `ubuntu-lab` with the server's [private hostname](https://tailscale.com/kb/1081/magicdns) or Tailscale address. Verify the host key fingerprint with the administrator before accepting it on first connection.

```sh
ssh -N -T -o ExitOnForwardFailure=yes -L 127.0.0.1:18543:127.0.0.1:11434 user@ubuntu-lab
```

Keep this terminal open. The first loopback address belongs to the client, the second to Ubuntu. [Local forwarding](https://man.openbsd.org/ssh.1#L) connects client port 18543 to server port 11434. A quiet terminal is expected.

## 3. Run the client

Choose **Code → Download ZIP** on GitHub. Extract the archive and open a second terminal in `examples/remote-llm`. Use Python 3.9 or later. On Windows replace `python3` with `py -3`.

```sh
python3 demo.py --lang en --check
python3 demo.py --lang en
```

The first command [checks the model list](https://docs.ollama.com/api/tags) without loading a model. The second computes a return from two fictional prices and sends the observation to the [chat API](https://docs.ollama.com/api/chat). Expect these first two lines.

```text
qwen3:0.6b available
DEMO | 100 → 102 | +2.00%
```

The response that follows can vary. Check that it distinguishes the observed return from a forecast. The client computes the 2% change. No live market data is involved.

## 4. Close the connection

The client requests model unloading with `keep_alive=0`. Check with `ollama ps` on Ubuntu. Press **Ctrl+C** in the first terminal to close the tunnel. Other local processes can access the forwarded port while it is open.

- **Local port in use** — check what owns port 18543. Run the demo only with your own tunnel active.
- **Connection failed** — check Tailscale connectivity, SSH keys, forwarding permissions and the Ubuntu service.
- **Missing model** — verify the exact tag with `ollama list` on Ubuntu.
- **Offline tests** — run `python3 -B -m unittest -v` in the example folder. These tests simulate Ollama.
