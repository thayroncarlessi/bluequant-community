"""Standalone Ollama example. Only the bundled fictional observation is sent."""
import argparse
from decimal import Decimal
import json
from urllib.error import HTTPError, URLError
from urllib.request import HTTPRedirectHandler, ProxyHandler, Request, build_opener

BASE = "http://127.0.0.1:18543/api/"
MODEL = "qwen3:0.6b"


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def request(path, body=None):
    data = json.dumps(body).encode("utf-8") if body is not None else None
    req = Request(BASE + path, data=data, headers={"Content-Type": "application/json"})
    # Keep requests on the local forwarded port, including on machines with a proxy.
    with build_opener(ProxyHandler({}), NoRedirect()).open(req, timeout=120) as response:
        return json.load(response)


def run(lang, check_only):
    pt = lang == "pt"
    models = request("tags").get("models", [])
    if not any(item.get("name") == MODEL for item in models):
        raise ValueError(("Modelo ausente. No Ubuntu, execute " if pt else
                          "Model missing. On Ubuntu run ") + "ollama pull " + MODEL)
    print(MODEL + (" disponível" if pt else " available"))
    if check_only:
        return
    before, after = Decimal("100"), Decimal("102")
    change = (after - before) * 100 / before
    observation = f"DEMO | {before} → {after} | {change:+.2f}%"
    print(observation)
    prompt = ("Dados fictícios. Em duas frases em português, descreva a variação "
              "observada e explique por que dois preços não bastam para prever o próximo. "
              if pt else
              "Fictional data. In two sentences in English, describe the observed change "
              "and explain why two prices cannot predict the next one. ")
    result = request("chat", {
        "model": MODEL, "stream": False, "think": False, "keep_alive": 0,
        "options": {"temperature": 0, "num_predict": 160},
        "messages": [{"role": "user", "content": prompt + observation}],
    })
    content = result.get("message", {}).get("content", "")
    if not isinstance(content, str) or not content.strip() or not result.get("done"):
        raise ValueError("Resposta incompleta." if pt else "Incomplete response.")
    print(content.strip())


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--lang", choices=["pt", "en"], default="pt")
    parser.add_argument("--check", action="store_true", help="Check the model without loading it")
    args = parser.parse_args()
    try:
        run(args.lang, args.check)
    except HTTPError as exc:
        raise SystemExit(f"HTTP {exc.code} · Ollama")
    except (URLError, OSError):
        raise SystemExit("Confira o túnel SSH e o Ollama." if args.lang == "pt"
                         else "Check the SSH tunnel and Ollama.")
    except (json.JSONDecodeError, AttributeError, TypeError):
        raise SystemExit("Resposta inválida." if args.lang == "pt" else "Invalid response.")
    except ValueError as exc:
        raise SystemExit(str(exc))
