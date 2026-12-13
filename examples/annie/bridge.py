"""BlueQuant Community. Adapted from Annie Alexa–Telegram Starter (MIT)."""
import argparse
import getpass
import hmac
import json
import os
import secrets
from decimal import Decimal
from http.client import HTTPException
from pathlib import Path
from urllib.request import HTTPRedirectHandler, Request, build_opener

SNAPSHOT = Path(__file__).with_name("terminal.json")
HELP = "Você pode pedir o retorno do exemplo ou comparar com o terminal."


def result(compare=False):
    previous, first, latest = map(Decimal, ("100", "110", "121"))
    annual = (latest / previous - 1) * 100
    if not compare:
        return (f"Exemplo fictício. O preço passou de {previous} para {first} e depois "
                f"para {latest}. O retorno no ano foi de {annual:.0f} por cento.")
    try:
        report = json.loads(SNAPSHOT.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        report = None
    if report != {"sample": "bq-win-1.3.0-beta1-ytd", "percent": 10}:
        return "Comparação indisponível. Confira a exportação do exemplo da Beta um."
    return (f"Na simulação, a Beta um para Windows indicou {report['percent']} por cento. "
            f"Usando o fechamento de {previous}, o resultado é {annual:.0f} por cento. "
            "A diferença vem do primeiro pregão.")


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def telegram(method, payload):
    token = os.environ.get("TELEGRAM_BOT_TOKEN", "").strip()
    if not token:
        raise RuntimeError("Token ausente.")
    try:
        req = Request(f"https://api.telegram.org/bot{token}/{method}",
                      data=json.dumps(payload).encode(), headers={"Content-Type": "application/json"})
        with build_opener(NoRedirect()).open(req, timeout=30 if method == "getUpdates" else 3) as res:
            answer = json.load(res)
        if answer.get("ok") is True:
            return answer["result"]
    except (OSError, ValueError, KeyError, AttributeError, HTTPException):
        pass
    # Transport errors can include the bot token in the request URL.
    raise RuntimeError("Falha no Telegram. Confira rede, token, chat e webhook.")


def chat_id():
    chat = os.getenv("TELEGRAM_CHAT_ID", "")
    if not chat.isascii() or not chat.isdigit() or len(chat) > 16 or chat.startswith("0"):
        raise RuntimeError("Configure o ID do chat privado.")
    return chat


def send(text):
    telegram("sendMessage", {"chat_id": chat_id(), "text": text})


def handle_message(msg, pairing=None):
    chat, sender = msg.get("chat", {}), msg.get("from", {})
    if chat.get("type") != "private" or sender.get("is_bot") is not False:
        return None
    uid = sender.get("id")
    if type(uid) is not int or uid <= 0 or uid != chat.get("id"):
        return None
    command = msg.get("text", "").strip()
    if pairing:
        return uid if command == pairing else None
    if str(uid) != os.getenv("TELEGRAM_CHAT_ID"):
        return None
    if command in ("/start", "/help"):
        send("BlueQuant Community · /retorno ou /terminal")
    elif command in ("/retorno", "/terminal"):
        send(result(command == "/terminal"))
    return None


def poll(pair=False):
    if not os.getenv("TELEGRAM_BOT_TOKEN"):
        os.environ["TELEGRAM_BOT_TOKEN"] = getpass.getpass("Token do bot de teste: ")
    pairing = None
    if pair:
        pairing = "/id " + secrets.token_hex(6)
        print("Envie ao bot em conversa privada:", pairing)
    elif not os.getenv("TELEGRAM_CHAT_ID"):
        os.environ["TELEGRAM_CHAT_ID"] = input("ID do chat privado: ").strip()
    if not pair:
        chat_id()
    if telegram("getWebhookInfo", {}).get("url"):
        raise RuntimeError("Bot com webhook ativo. Use um bot de teste separado.")
    offset = 0
    while True:
        updates = telegram("getUpdates", {"offset": offset, "timeout": 20,
                                          "allowed_updates": ["message"]})
        for update in updates:
            offset = update["update_id"] + 1
            uid = handle_message(update.get("message", {}), pairing)
            if uid:
                print("ID privado para uso local:", uid)
                return


def voice(text, end=True):
    return {"version": "1.0", "response": {
        "outputSpeech": {"type": "PlainText", "text": text},
        "shouldEndSession": end,
    }}


def matches(key, actual):
    expected = os.getenv(key, "").strip()
    return bool(expected and isinstance(actual, str) and actual.isascii()
                and expected.isascii() and hmac.compare_digest(expected, actual))


def lambda_handler(event, context):
    """Use only with an Alexa Skills Kit trigger restricted to this skill ID."""
    if not isinstance(event, dict):
        return voice("Pedido indisponível.")
    system = event.get("context", {}).get("System", {})
    if not matches("ALEXA_SKILL_ID", system.get("application", {}).get("applicationId")):
        return voice("Skill não autorizada.")
    request = event.get("request", {})
    kind = request.get("type")
    if kind == "SessionEndedRequest":
        return {"version": "1.0", "response": {}}
    if kind == "LaunchRequest":
        return voice(HELP, False)
    if kind != "IntentRequest":
        return voice("Pedido indisponível.")
    intent = request.get("intent", {}).get("name")
    if intent == "ReturnIntent":
        return voice(result())
    if intent == "CompareIntent":
        return voice(result(True))
    if intent == "ShareIntent":
        if not matches("ALEXA_USER_ID", system.get("user", {}).get("userId")):
            return voice("Envio desativado para esta conta.")
        try:
            send(result())
        except RuntimeError:
            return voice("Não consegui confirmar o envio.")
        return voice("Exemplo enviado ao Telegram.")
    if intent in ("AMAZON.CancelIntent", "AMAZON.StopIntent"):
        return voice("Até logo.")
    return voice(HELP, False)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("mode", choices=["demo", "pair", "telegram"])
    mode = parser.parse_args().mode
    try:
        if mode == "demo":
            print(result())
            print(result(True))
        else:
            poll(mode == "pair")
    except KeyboardInterrupt:
        pass
    except RuntimeError as error:
        raise SystemExit(str(error)) from None
