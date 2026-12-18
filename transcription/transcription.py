"""Inputs for POST /api/transcribe. No skill generation or Instagram credentials."""
import io
import json
import os
import re
import subprocess
import sys
import tempfile
import wave
from functools import lru_cache
from pathlib import Path
from urllib.parse import urlsplit

import httpx
from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel
from starlette.concurrency import run_in_threadpool
from starlette.datastructures import UploadFile

router = APIRouter()
LIMIT = 100_000_000
FALLBACK = "Upload the video or paste its transcript."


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
    buf = io.BytesIO()
    with wave.open(buf, "wb") as stream:
        stream.setparams((1, 2, 16000, 0, "NONE", "NONE"))
        stream.writeframes(result.stdout)
    return buf.getvalue()


class Result(BaseModel):
    title: str
    source: str
    transcript: str


def reel_url(value):
    if not re.fullmatch(r"https://(?:(?:www|m)\.)?instagram\.com/reel/[A-Za-z0-9_-]{5,32}/?(?:[?#][^\s]*)?", value):
        raise HTTPException(422, "Use an HTTPS Instagram Reel URL. " + FALLBACK)
    code = urlsplit(value).path.split("/")[2]
    return f"https://www.instagram.com/reel/{code}/"


def download(url, path):
    # Fixed extractor, no user config, credentials, playlists or shell.
    command = [sys.executable, "-m", "yt_dlp", "--ignore-config", "--no-playlist",
               "--compat-options", "no-certifi", "--use-extractors", "Instagram",
               "--socket-timeout", "8", "--retries", "0", "--extractor-retries", "0",
               "--max-filesize", str(LIMIT), "-f", "bestaudio/best", "--no-simulate",
               "--print", "%(description,title)j", "-o", str(path), reel_url(url)]
    try:
        proc = subprocess.run(command, capture_output=True, timeout=45, check=True)
        if not path.exists() or not 0 < path.stat().st_size <= LIMIT:
            raise ValueError()
        title = json.loads(proc.stdout)
        return title.strip().partition("\n")[0][:200].strip() if isinstance(title, str) else ""
    except (subprocess.SubprocessError, OSError, ValueError):
        raise HTTPException(422, "Instagram media unavailable. " + FALLBACK)


@lru_cache(maxsize=1)
def local_model(name):
    from faster_whisper import WhisperModel
    return WhisperModel(name, device="cpu", compute_type="int8", cpu_threads=2)


def recognize(wav):
    model = os.getenv("WHISPER_MODEL")
    if model:
        try:
            import numpy as np
            with wave.open(io.BytesIO(wav)) as stream:
                samples = np.frombuffer(stream.readframes(stream.getnframes()), dtype="<i2")
            segments, _ = local_model(model).transcribe(samples.astype(np.float32) / 32768, beam_size=3)
            text = " ".join(s.text.strip() for s in segments)
        except Exception as exc:
            raise HTTPException(503, "Check local Whisper installation and model, or paste text.") from exc
    else:
        key = os.getenv("OPENAI_API_KEY")
        if not key:
            raise HTTPException(503, "Configure WHISPER_MODEL or OPENAI_API_KEY, or paste text.")
        try:
            response = httpx.post("https://api.openai.com/v1/audio/transcriptions",
                                  headers={"Authorization": f"Bearer {key}"},
                                  files={"file": ("clip.wav", wav, "audio/wav")},
                                  data={"model": os.getenv("TRANSCRIPTION_MODEL", "gpt-transcribe")},
                                  timeout=180)
            text = response.raise_for_status().json()["text"]
        except (httpx.HTTPError, KeyError, TypeError, ValueError) as exc:
            raise HTTPException(502, "Transcription failed. Check API settings or paste text.") from exc
    if not isinstance(text, str) or not text.strip():
        raise HTTPException(422, "No speech detected. Paste a transcript.")
    return text.strip()


def process(fields):
    def field(name):
        value = fields.get(name, "")
        if not isinstance(value, str):
            raise HTTPException(422, f"{name} must be text.")
        return value.strip()

    title = field("title")
    source = field("source") or field("url")
    text = field("transcript")
    if text:
        return Result(title=title or text.splitlines()[0][:100], source=source or "pasted-transcript", transcript=text)
    upload = fields.get("file") or fields.get("video")
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / "media"
        if isinstance(upload, UploadFile):
            source = source or "uploaded-video"
            title = title or Path(upload.filename or "").stem
            with path.open("wb") as out:
                while chunk := upload.file.read(1024 * 1024):
                    if out.tell() + len(chunk) > LIMIT:
                        raise HTTPException(413, "File exceeds 100 MB.")
                    out.write(chunk)
        elif source:
            metadata = download(source, path)
            title = title or metadata
        else:
            raise HTTPException(422, "Provide url, file or transcript.")
        text = recognize(audio(path))
        return Result(title=title or text[:100], source=source or "pasted-transcript", transcript=text)


@router.post("/api/transcribe", response_model=Result)
async def transcribe(request: Request):
    """Accept JSON {url} or {transcript}, or multipart file. Optional title and source."""
    origin = request.headers.get("origin")
    if origin and origin != str(request.base_url).rstrip("/"):
        raise HTTPException(403, "Cross-origin requests disabled.")
    kind = request.headers.get("content-type", "").partition(";")[0].lower()
    if kind == "application/json":
        try:
            data = await request.json()
        except ValueError:
            raise HTTPException(400, "Invalid JSON.")
        if not isinstance(data, dict):
            raise HTTPException(422, "Expected a JSON object.")
        return await run_in_threadpool(process, data)
    if kind == "multipart/form-data":
        async with request.form(max_files=1, max_fields=8) as form:
            return await run_in_threadpool(process, form)
    raise HTTPException(415, "Send JSON or multipart/form-data.")
