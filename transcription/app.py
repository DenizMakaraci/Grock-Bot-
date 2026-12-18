"""Single-user, local Reel to Skill server."""
import json
import os
import subprocess
import tempfile
from pathlib import Path

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field, ValidationError
from starlette.concurrency import run_in_threadpool
from starlette.middleware.trustedhost import TrustedHostMiddleware

ROOT = Path(__file__).parent
load_dotenv(ROOT / ".env")
app = FastAPI()
app.add_middleware(TrustedHostMiddleware, allowed_hosts=["127.0.0.1", "localhost", "testserver"])
LIMIT = 100_000_000
API = "https://api.openai.com/v1"


class Skill(BaseModel):
    name: str = Field(pattern=r"^[a-z0-9]+(-[a-z0-9]+)*$", max_length=64)
    description: str = Field(min_length=1, max_length=1024)
    inputs: list[str]
    steps: list[str] = Field(min_length=1)
    checks: list[str]
    gaps: list[str]

    def markdown(self):
        parts = ["---", f"name: {json.dumps(self.name)}",
                 f"description: {json.dumps(self.description)}", "---", ""]
        for label, items in [("Inputs", self.inputs), ("Procedure", self.steps),
                             ("Quality checks", self.checks), ("Needs review", self.gaps)]:
            if items:
                parts.append(f"## {label}\n")
                for i, item in enumerate(items, 1):
                    prefix = f"{i}. " if label == "Procedure" else "- "
                    parts.append(prefix + " ".join(item.split()))
                parts.append("")
        return "\n".join(parts)


@app.get("/api/demo")
def demo():
    skill = Skill(name="write-a-brief", description="Turn project notes into a short creative brief.",
                  inputs=["Project notes"], steps=["Identify the audience and goal.",
                  "List the deliverable and deadline.", "Ask for missing details."],
                  checks=["Check each fact against the notes."], gaps=[])
    return {"transcript": "For a creative brief, start with your notes. Who is it for? "
            "What's the goal? List the deliverable and deadline. Ask about gaps and check "
            "everything against the notes.", "skill": skill.markdown()}


def audio(path):
    # Restrict input demuxers to local media, excluding playlists.
    try:
        result = subprocess.run([
            "ffmpeg", "-nostdin", "-v", "error", "-protocol_whitelist", "file",
            "-format_whitelist", "mov,matroska,webm,mp3,wav", "-i", str(path),
            "-map", "0:a:0", "-t", "601", "-ac", "1", "-ar", "16000",
            "-f", "s16le", "pipe:1"], capture_output=True, timeout=90)
    except FileNotFoundError:
        raise HTTPException(503, "Install FFmpeg and restart the server.")
    except subprocess.TimeoutExpired:
        raise HTTPException(422, "Audio extraction timed out.")
    if result.returncode or not result.stdout:
        raise HTTPException(422, "Choose a valid recording with an audio track.")
    if len(result.stdout) > 600 * 32000:
        raise HTTPException(413, "Trim the recording to 10 minutes or less.")
    import io
    import wave
    buf = io.BytesIO()
    with wave.open(buf, "wb") as stream:
        stream.setparams((1, 2, 16000, 0, "NONE", "NONE"))
        stream.writeframes(result.stdout)
    return buf.getvalue()


def generate(path, key):
    wav = audio(path)
    with httpx.Client(headers={"Authorization": f"Bearer {key}"}, timeout=180) as client:
        try:
            response = client.post(API + "/audio/transcriptions",
                                   files={"file": ("clip.wav", wav, "audio/wav")},
                                   data={"model": os.getenv("TRANSCRIPTION_MODEL", "gpt-transcribe")})
            transcript = response.raise_for_status().json()["text"].strip()
            if not transcript:
                raise HTTPException(422, "No speech detected.")
            response = client.post(API + "/responses", json={
                "model": os.getenv("SKILL_MODEL", "gpt-4.1-mini"), "store": False,
                "instructions": (ROOT / "prompt.txt").read_text(),
                "input": transcript, "text": {"format": {"type": "json_object"}}})
            data = response.raise_for_status().json()
            raw = next(c["text"] for m in data["output"] for c in m.get("content", [])
                       if c["type"] == "output_text")
            obj = json.loads(raw)
            if isinstance(obj, dict) and obj.get("unsuitable"):
                return {"transcript": transcript, "skill": "", "notice": "No repeatable procedure found."}
            skill = Skill.model_validate(obj)
            return {"transcript": transcript, "skill": skill.markdown()}
        except httpx.HTTPStatusError as err:
            raise HTTPException(502, f"OpenAI returned {err.response.status_code}. Check key, quota and model names.")
        except httpx.RequestError:
            raise HTTPException(502, "Could not reach OpenAI. Check your connection.")
        except (ValidationError, ValueError, StopIteration, KeyError, TypeError):
            raise HTTPException(502, "Unexpected model output. Check the model and prompt.")


@app.post("/api/extract")
async def extract(request: Request):
    if request.headers.get("X-Reel-Client") != "web":
        raise HTTPException(403, "Use the local web app.")
    key = os.getenv("OPENAI_API_KEY")
    if not key:
        raise HTTPException(503, "Set OPENAI_API_KEY in .env and restart, or try the sample.")
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / "media"
        with path.open("wb") as out:
            async for chunk in request.stream():
                if out.tell() + len(chunk) > LIMIT:
                    raise HTTPException(413, "File exceeds 100 MB.")
                out.write(chunk)
        return await run_in_threadpool(generate, path, key)


app.mount("/", StaticFiles(directory=ROOT / "web", html=True))
