# Haoyang · feature/transcription

Start the server from the project directory with Python 3.12 and FFmpeg on PATH.
For local speech recognition on macOS or Linux:

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt -r requirements-local.txt
WHISPER_MODEL=small python -m uvicorn app:app --host 127.0.0.1 --port 8000
```

Open [the transcription form](http://127.0.0.1:8000/transcribe.html).
The first media request downloads the multilingual model. Set WHISPER_MODEL
to a local faster-whisper directory for offline uploads. Alternatively install
only requirements.txt and configure OPENAI_API_KEY in .env. Leave WHISPER_MODEL
empty to send audio to OpenAI. Pasted text only needs requirements.txt.
The original /api/extract skill editor still requires an API key.

## POST /api/transcribe

Use JSON for a URL or text, multipart/form-data for a file. Examples:

```sh
curl http://127.0.0.1:8000/api/transcribe -H 'Content-Type: application/json' \
  -d '{"url":"https://www.instagram.com/reel/Cz_0NzkKkvG/"}'

curl http://127.0.0.1:8000/api/transcribe -F 'file=@lesson.mp4' -F 'title=Negotiation'

curl http://127.0.0.1:8000/api/transcribe -H 'Content-Type: application/json' \
  -d '{"title":"Negotiation","source":"https://instagram.com/reel/example/","transcript":"Ask an open question."}'
```

The last call returns:

```json
{"title":"Negotiation","source":"https://instagram.com/reel/example/","transcript":"Ask an open question."}
```

- Nonblank transcript wins over file, then file (alias video) wins over URL.
  source (alias url) is preserved as metadata, or defaults to pasted-transcript or uploaded-video.
  Only the URL-only path fetches anything from Instagram.
- An explicit title wins. Otherwise use the first caption line or Reel title,
  upload filename stem, or first line of pasted text.
- Public HTTPS Reel links only. The server strips query parameters before
  fetching. No cookies or sign-in. yt-dlp times out after 45 seconds. On 422
  use an authorized upload or paste the transcript with the original source.
- FFmpeg converts the first audio track to 16 kHz mono PCM WAV.
  Media limit 100 MB and 10 minutes of audio (413). No speech or invalid
  input returns 422. Backend errors return 502/503. Errors use a detail field.
- Local single-user server. Restrict incoming body size at the proxy before
  deployment because multipart parsing may spool files before size checks.
  Only process trusted media. Review transcripts for recognition errors.

## Verification

Run `python -m unittest -v` for offline tests and `python smoke_reels.py` for
live tests with the configured backend (API charges may apply). Live media
availability varies. The December 17, 2026 run with multilingual Whisper tiny
returned 200 for both Draw My Science Reels. Hamster (C146-R_q3Ic) returned
849 characters and Ocean pollution (Cz_0NzkKkvG) returned 1,019. These checks
verify source, title and nonempty Arabic text, not word accuracy. The media
and model weights are excluded from the project.

## ReSkill integration (Windows PowerShell)

From the repository root with Python 3.12 and FFmpeg installed:

    Set-Location transcription
    py -3.12 -m venv .venv
    .\.venv\Scripts\python.exe -m pip install -r requirements.txt -r requirements-local.txt
    .\.venv\Scripts\python.exe -m unittest -v
    $env:WHISPER_MODEL = "small"
    .\.venv\Scripts\python.exe -m uvicorn app:app --host 127.0.0.1 --port 8000

Open http://127.0.0.1:8000/transcribe.html to test just this module.
For integration merge the frontend branch with this branch. In a second terminal,
start the team's Next.js app at the repository root. Set NEXT_PUBLIC_RESKILL_MODE=live
and XAI_API_KEY in the frontend server's untracked .env.local before starting.
Never expose the key as a NEXT_PUBLIC variable. The Next.js route forwards file and
URL requests to Python on localhost:8000. For a separate server configure the
server-side TRANSCRIPTION_BASE_URL to its trusted private origin. Keep the Python
service private. Pasted text goes directly from the team UI to /api/generate.
No separate Express server is required for the current feature/frontend branch.
