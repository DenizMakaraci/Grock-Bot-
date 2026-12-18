"""Opt-in test. Uses the configured transcription backend and two public Reels."""
from fastapi.testclient import TestClient
from app import app

if __name__ == "__main__":
    with TestClient(app) as client:
        for code in ("C146-R_q3Ic", "Cz_0NzkKkvG"):
            url = f"https://www.instagram.com/reel/{code}/"
            result = client.post("/api/transcribe", json={"url": url})
            data = result.json()
            print(code, result.status_code, data.get("title"), len(data.get("transcript", "")),
                  data.get("detail", data.get("transcript", "")[:60]), flush=True)
            assert result.status_code == 200 and data["source"] == url
            assert data["title"] and data["transcript"].strip()
