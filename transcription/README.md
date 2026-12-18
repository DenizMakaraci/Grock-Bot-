# Reel to Skill

Turn a short tutorial into a transcript and an editable Agent Skills draft.
Run one local Python server. The web UI uses plain JavaScript with no build step.
The optional Chrome extension saves tab audio to a local WebM file.

## Run locally

Use Python 3.11 or 3.12. Install FFmpeg on your PATH for real recordings
(`brew install ffmpeg` on macOS or `sudo apt install ffmpeg` on Ubuntu).
From the unzipped project directory in macOS or Linux:

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m uvicorn app:app --host 127.0.0.1 --port 8000
```

On Windows PowerShell use:

```powershell
py -3.12 -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe -m uvicorn app:app --host 127.0.0.1 --port 8000
```

Open [the local app](http://127.0.0.1:8000). Click **Try a sample**,
edit the draft and download SKILL.md. This uses a fixed example and needs
neither FFmpeg nor an API key.

## Process a recording

1. Copy `.env.example` to `.env` and set OPENAI_API_KEY locally. Restart the server.
   Keep the key out of the browser, extension and Git. Live requests incur API charges.
2. Select an MP4, MOV, WebM, MP3, M4A or WAV with speech, up to 100 MB and 10 minutes.
3. Click **Extract skill**. FFmpeg converts the first audio track to mono WAV.
   The server sends audio to OpenAI for transcription and the transcript to
   the Responses API. Model names are configurable in .env.
4. Compare the steps with the transcript. Check for missing visuals, unsupported
   claims and unsafe instructions. Download both files before closing the page.
5. Put SKILL.md in a folder matching the name in its header, e.g.
   `write-a-brief/SKILL.md`. Follow your agent's instructions for installing
   that folder. Test on a new example before relying on the result.

## Optional Chrome extension and smoke test

1. Visit `chrome://extensions`, turn on Developer mode, click **Load unpacked**
   and select the extracted `extension` directory.
2. Open a tutorial you have permission to record. Pause at the beginning.
3. Click the extension icon. In the new recorder page click **Choose tab**,
   select the tutorial tab and enable tab audio. Leave the recorder open.
4. Play the tutorial with sound, return to the recorder, and click **Stop & save**
   before it loops. Check that tutorial.webm plays locally. The timer stops at
   10 minutes. Chrome requests display sharing but only the audio track is saved.
5. Open the local app and select the downloaded file. Confirm the transcript
   matches the recording. Delete your local download when finished.

The extension does not read cookies or scrape Instagram. There is no automatic
URL ingestion, frame analysis, account system or persistent database. Silent
demonstrations and on-screen prompts need manual review.

## Make this a GitHub template

With Git and the GitHub CLI installed, run these once in the project folder.
Review staged files before committing.

```sh
gh auth login
git init -b main
git add .
git status --short
git commit -m "Start Reel to Skill"
gh repo create reel-to-skill --private --source=. --remote=origin --push
gh repo edit --template
```

Alternatively create an empty repository, push the project, then enable
**Template repository** in repository settings. Choose a license before
distributing it publicly.

## Development

- `app.py` handles raw POST bodies, temporary media, model calls and Markdown rendering.
- `prompt.txt` defines the extraction rules. Keep its fields aligned with the Skill model.
- `web/` contains the editor. `extension/` is a separate Manifest V3 recorder.
- Run `python -m unittest -v` with FFmpeg installed and `node web.test.cjs` with Node 20+.
  Tests use a generated tone, mocked OpenAI requests and a minimal DOM stand-in.
  GitHub Actions runs these checks on pushes and pull requests.

This is a single-user localhost prototype. Temporary server files are removed
after each request. Local downloads remain on disk. Only use trusted media.
Before hosting for others, add authentication, quotas, isolated media processing,
retention controls and explicit consent for third-party processing.

Suggested next change: sample scene changes, attach timestamps, and label
which steps came from visuals. Test with a tutorial whose key setting is never spoken.
