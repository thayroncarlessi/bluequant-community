"""Offline tests for the standalone demo. No model or SSH session required."""
import io
import unittest
from contextlib import redirect_stdout
from unittest.mock import patch

import demo


class ExampleTests(unittest.TestCase):
    tags = {"models": [{"name": "qwen3:0.6b"}]}

    @patch("demo.request")
    def test_check_does_not_run_inference(self, request):
        request.return_value = self.tags
        with redirect_stdout(io.StringIO()):
            demo.run("en", True)
        request.assert_called_once_with("tags")

    @patch("demo.request")
    def test_no_automatic_model_fallback(self, request):
        request.return_value = {"models": [{"name": "different"}]}
        with self.assertRaisesRegex(ValueError, "ollama pull"):
            demo.run("pt", False)
        request.assert_called_once_with("tags")

    @patch("demo.request")
    def test_fixed_example_in_both_languages(self, request):
        for lang, word in [("pt", "fictícios"), ("en", "Fictional")]:
            request.side_effect = [self.tags, {"done": True, "message": {"content": "OK"}}]
            with redirect_stdout(io.StringIO()) as output:
                demo.run(lang, False)
            path, payload = request.call_args.args
            self.assertEqual(path, "chat")
            self.assertEqual(payload["model"], "qwen3:0.6b")
            self.assertEqual(payload["keep_alive"], 0)
            self.assertFalse(payload["stream"])
            self.assertEqual(len(payload["messages"]), 1)
            self.assertIn(word, payload["messages"][0]["content"])
            self.assertIn("100 → 102 | +2.00%", payload["messages"][0]["content"])
            self.assertIn("OK", output.getvalue())

    @patch("demo.request")
    def test_rejects_empty_response(self, request):
        request.side_effect = [self.tags, {"done": True, "message": {"content": " "}}]
        with redirect_stdout(io.StringIO()), self.assertRaises(ValueError):
            demo.run("en", False)


if __name__ == "__main__":
    unittest.main()
