import json
import os
import subprocess
import unittest
from unittest.mock import patch

import httpx
from fastapi.testclient import TestClient

import app

headers = {"X-Reel-Client": "web"}
client = TestClient(app.app)


class TestApp(unittest.TestCase):
    def test_demo(self):
        self.assertIn("## Procedure", client.get("/api/demo").json()["skill"])

    def test_guard(self):
        self.assertEqual(client.post("/api/extract").status_code, 403)

    @patch.dict(os.environ, OPENAI_API_KEY="")
    def test_missing_key(self):
        self.assertEqual(client.post("/api/extract", headers=headers).status_code, 503)

    @patch.dict(os.environ, OPENAI_API_KEY="fake")
    def test_invalid_media(self):
        self.assertEqual(client.post("/api/extract", headers=headers, content=b"bad").status_code, 422)

    @patch.dict(os.environ, OPENAI_API_KEY="fake")
    def test_pipeline(self):
        def reply(req):
            if req.url.path.endswith("transcriptions"):
                self.assertIn(b"RIFF", req.content)
                return httpx.Response(200, json={"text": "Write a brief."})
            self.assertEqual(json.loads(req.content)["input"], "Write a brief.")
            result = dict(name="brief", description="Write briefs", inputs=[],
                          steps=["Write a brief."], checks=[], gaps=[])
            content = [{"type": "output_text", "text": json.dumps(result)}]
            return httpx.Response(200, json={"output": [{"content": content}]})

        media = subprocess.check_output(["ffmpeg", "-v", "error", "-f", "lavfi",
                                         "-i", "sine=duration=1", "-f", "webm", "pipe:1"])
        fake = httpx.Client(transport=httpx.MockTransport(reply))
        with patch("app.httpx.Client", return_value=fake):
            res = client.post("/api/extract", headers=headers, content=media)
        self.assertEqual(res.status_code, 200, res.text)
        self.assertIn("1. Write a brief.", res.json()["skill"])
