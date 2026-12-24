"""Offline contract tests. All Telegram transport is mocked."""
import json
import os
import unittest
from pathlib import Path
from unittest.mock import patch

import bridge


def message(command):
    return {"chat": {"id": 42, "type": "private"}, "from": {"id": 42, "is_bot": False},
            "text": command}


def event(intent, user="demo"):
    return {"context": {"System": {"application": {"applicationId": "skill"},
                                   "user": {"userId": user}}},
            "request": {"type": "IntentRequest", "intent": {"name": intent}}}


def ask(intent, user="demo"):
    return bridge.lambda_handler(event(intent, user), None)["response"]["outputSpeech"]["text"]


class TransportTest(unittest.TestCase):
    @patch.dict(os.environ, {"TELEGRAM_BOT_TOKEN": "fake", "TELEGRAM_CHAT_ID": "42"}, clear=True)
    @patch.object(bridge, "build_opener")
    def test_post_only_fixed_result(self, opener):
        client = opener.return_value
        client.open.return_value.__enter__.return_value.read.return_value = b'{"ok":true,"result":{}}'
        bridge.handle_message(message("/retorno"))
        req = client.open.call_args.args[0]
        self.assertEqual(req.get_method(), "POST")
        self.assertEqual(req.full_url, "https://api.telegram.org/botfake/sendMessage")
        self.assertEqual(json.loads(req.data), {"text": bridge.result(), "chat_id": "42"})

    @patch.dict(os.environ, {"TELEGRAM_BOT_TOKEN": "fake"}, clear=True)
    @patch.object(bridge, "build_opener")
    def test_transport_error_redacted(self, opener):
        opener.return_value.open.side_effect = OSError("private url botfake")
        with self.assertRaises(RuntimeError) as caught:
            bridge.telegram("getWebhookInfo", {})
        self.assertNotIn("botfake", str(caught.exception))


class BridgeTest(unittest.TestCase):
    def setUp(self):
        env = patch.dict(os.environ, {"ALEXA_SKILL_ID": "skill", "TELEGRAM_CHAT_ID": "42",
                                      "TELEGRAM_BOT_TOKEN": "fake"}, clear=True)
        env.start()
        self.addCleanup(env.stop)
        api = patch.object(bridge, "telegram")
        self.api = api.start()
        self.addCleanup(api.stop)

    def test_model(self):
        model = json.loads(Path(__file__).with_name("pt-BR.json").read_text(encoding="utf-8"))
        names = {i["name"] for i in model["interactionModel"]["languageModel"]["intents"]}
        self.assertTrue({"ReturnIntent", "CompareIntent", "ShareIntent"} <= names)

    def test_same_answer(self):
        bridge.handle_message(message("/retorno"))
        text = ask("ReturnIntent")
        self.assertIn("21 por cento", text)
        self.api.assert_called_once_with("sendMessage", {"chat_id": "42", "text": text})

    def test_export(self):
        report = '{"sample":"bq-win-1.3.0-beta1-ytd","percent":10}'
        with patch.object(Path, "read_text", return_value=report):
            bridge.handle_message(message("/terminal"))
            text = ask("CompareIntent")
            self.assertIn("10 por cento", text)
            self.assertIn("21 por cento", text)
            self.assertEqual(text, self.api.call_args.args[1]["text"])

    def test_missing_or_untrusted_export(self):
        for error in (FileNotFoundError(), ValueError()):
            with patch.object(Path, "read_text", side_effect=error):
                self.assertIn("indisponível", ask("CompareIntent"))
        with patch.object(Path, "read_text", return_value='{"message":"private"}'):
            self.assertIn("indisponível", ask("CompareIntent"))

    def test_private_chat_only(self):
        for field, value in [("chat", {"id": 42, "type": "group"}),
                             ("from", {"id": 44, "is_bot": False}),
                             ("from", {"id": 42, "is_bot": True}),
                             ("text", "/retorno outra coisa")]:
            bridge.handle_message({**message("/retorno"), field: value})
        os.environ["TELEGRAM_CHAT_ID"] = "44"
        bridge.handle_message(message("/retorno"))
        self.api.assert_not_called()

    def test_pairing_challenge(self):
        self.assertIsNone(bridge.handle_message(message("/id x"), "/id y"))
        self.assertEqual(bridge.handle_message(message("/id x"), "/id x"), 42)
        self.api.assert_not_called()

    def test_poll_offset(self):
        self.api.side_effect = [{}, [{"update_id": 100, "message": message("/retorno")}],
                                {}, KeyboardInterrupt()]
        with self.assertRaises(KeyboardInterrupt):
            bridge.poll()
        self.assertEqual(self.api.call_args.args[1]["offset"], 101)

    def test_webhook_preserved(self):
        self.api.return_value = {"url": "https://example.org"}
        with self.assertRaises(RuntimeError):
            bridge.poll()
        self.api.assert_called_once_with("getWebhookInfo", {})

    def test_wrong_skill_or_missing_id(self):
        os.environ["ALEXA_USER_ID"] = "demo"
        for skill in ("", "another"):
            os.environ["ALEXA_SKILL_ID"] = skill
            self.assertIn("não autorizada", ask("ShareIntent"))
        self.api.assert_not_called()

    def test_share_requires_opt_in(self):
        self.assertIn("desativado", ask("ShareIntent"))
        os.environ["ALEXA_USER_ID"] = "demo"
        self.assertIn("desativado", ask("ShareIntent", "different"))
        ask("UnknownIntent")
        self.api.assert_not_called()
        self.assertIn("enviado", ask("ShareIntent"))
        self.api.assert_called_once_with("sendMessage", {"chat_id": "42", "text": bridge.result()})

    def test_delivery_error_is_not_success(self):
        os.environ["ALEXA_USER_ID"] = "demo"
        self.api.side_effect = RuntimeError("private")
        self.assertEqual(ask("ShareIntent"), "Não consegui confirmar o envio.")

    def test_lifecycle(self):
        e = event("ShareIntent")
        e["request"]["type"] = "LaunchRequest"
        self.assertFalse(bridge.lambda_handler(e, None)["response"]["shouldEndSession"])
        e["request"]["type"] = "SessionEndedRequest"
        self.assertEqual(bridge.lambda_handler(e, None)["response"], {})
        self.api.assert_not_called()


if __name__ == "__main__":
    unittest.main()
