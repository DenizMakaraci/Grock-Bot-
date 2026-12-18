import os
import subprocess
import unittest
from pathlib import Path
from unittest.mock import patch

import httpx
from fastapi.testclient import TestClient
from app import app

client = TestClient(app)
endpoint = "/api/transcribe"
url = "https://www.instagram.com/reel/C146-R_q3Ic/"


def video():
    return subprocess.check_output([
        "ffmpeg", "-v", "error", "-f", "lavfi", "-i", "color=size=64x64:duration=1",
        "-f", "lavfi", "-i", "sine=duration=1", "-c:v", "mpeg4", "-c:a", "aac",
        "-movflags", "frag_keyframe+empty_moov", "-f", "mp4", "pipe:1"])


class TranscribeTests(unittest.TestCase):
    @patch.dict(os.environ, OPENAI_API_KEY="", WHISPER_MODEL="")
    @patch("transcription.download")
    def test_text_first(self, fetch):
        data = dict(title="Negotiation", source=url, transcript="Ask an open question.")
        self.assertEqual(client.post(endpoint, json=data).json(), data)
        fetch.assert_not_called()

    def test_no_content(self):
        self.assertEqual(client.post(endpoint, json={"transcript": " "}).status_code, 422)

    @patch("transcription.subprocess.run")
    def test_invalid_host(self, run):
        for value in ("https://instagram.com.example.com/reel/abcde/",
                      "http://localhost/reel/abcde/", "https://instagram.com@evil.com/reel/abcde/"):
            self.assertEqual(client.post(endpoint, json={"url": value}).status_code, 422)
        run.assert_not_called()

    @patch("transcription.subprocess.run", side_effect=subprocess.TimeoutExpired("yt-dlp", 45))
    def test_inaccessible(self, run):
        res = client.post(endpoint, json={"url": url + "?igsh=tracking"})
        self.assertEqual(res.status_code, 422)
        self.assertIn("Upload", res.json()["detail"])
        self.assertEqual(run.call_args.args[0][-1], url)

    @patch.dict(os.environ, OPENAI_API_KEY="fake", WHISPER_MODEL="")
    @patch("transcription.httpx.post")
    def test_upload(self, api):
        api.return_value = httpx.Response(200, json={"text": "  Hello  "},
                                          request=httpx.Request("POST", "https://example.org"))
        res = client.post(endpoint, files={"file": ("lesson.mp4", video())}, data={"source": url})
        self.assertEqual(res.json(), dict(title="lesson", source=url, transcript="Hello"))
        self.assertEqual(api.call_args.kwargs["files"]["file"][1][:4], b"RIFF")

    @patch("transcription.recognize", return_value="Lesson content")
    def test_url(self, recognize):
        media = video()

        def fake_download(source, path):
            Path(path).write_bytes(media)
            return "Science"

        with patch("transcription.download", fake_download):
            res = client.post(endpoint, json={"url": url})
        self.assertEqual(res.json(), dict(title="Science", source=url, transcript="Lesson content"))

    def test_bad_file(self):
        res = client.post(endpoint, files={"video": ("bad.mp4", b"invalid")})
        self.assertEqual(res.status_code, 422)

    def test_pasted_source(self):
        res = client.post(endpoint, json={"transcript": "Ask a question."})
        self.assertEqual(res.json()["source"], "pasted-transcript")

    @patch("transcription.recognize", return_value="Ask a question.")
    def test_upload_source(self, recognize):
        res = client.post(endpoint, files={"file": ("lesson.mp4", video())})
        self.assertEqual(res.json()["source"], "uploaded-video")
