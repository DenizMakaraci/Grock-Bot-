"use client";

import { FileText, Link2, Upload, X } from "lucide-react";
import { useState } from "react";
import { formatBytes, isInstagramReelUrl, validateVideoFile } from "@/lib/instagram";
import { STAGES, useSkillGeneration } from "@/hooks/useSkillGeneration";
import { getAppMode } from "@/lib/config";
import { SkillResult } from "./SkillResult";

type Method = "reel" | "upload" | "transcript";

export function SkillGenerator() {
  const [method, setMethod] = useState<Method>("reel");
  const [url, setUrl] = useState("");
  const [transcript, setTranscript] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const generation = useSkillGeneration();
  const demo = getAppMode() === "mock";

  function submit() {
    setFieldError(null);
    if (method === "reel") {
      if (!isInstagramReelUrl(url)) {
        setFieldError("Use a full Instagram Reel link, such as https://www.instagram.com/reel/…");
        return;
      }
      void generation.run({ kind: "url", url: url.trim() });
      return;
    }
    if (method === "upload") {
      if (!file) { setFieldError("Choose a video first."); return; }
      const problem = validateVideoFile(file);
      if (problem) { setFieldError(problem); return; }
      void generation.run({ kind: "file", file });
      return;
    }
    const text = transcript.trim();
    if (text.length < 40) { setFieldError("Paste at least a short transcript."); return; }
    void generation.run({ kind: "transcript", transcript: text });
  }

  async function pasteUrl() {
    try { setUrl(await navigator.clipboard.readText()); } catch { setFieldError("Clipboard access was blocked."); }
  }

  return (
    <div className="grid gap-8">
      <header className="grid max-w-2xl gap-3">
        <p className="text-sm text-[var(--muted)]">Stop saving. Start applying.</p>
        <h1 className="font-serif text-4xl leading-[1.05] font-medium tracking-tight sm:text-5xl">Turn any educational video into a reusable AI skill.</h1>
      </header>
      <section className="panel rise">
        <div className="grid border-b border-[var(--line)] sm:grid-cols-3" role="tablist" aria-label="Input method">
          {([["reel", "Instagram Reel", Link2], ["upload", "Upload video", Upload], ["transcript", "Paste transcript", FileText]] as const).map(([id, label, Icon]) => (
            <button key={id} role="tab" aria-selected={method === id} className={`flex min-h-11 items-center gap-2 px-4 py-3 text-left text-sm ${method === id ? "bg-[var(--paper)] text-[var(--ink)]" : "text-[var(--muted)]"}`} onClick={() => { setMethod(id); setFieldError(null); }} type="button">
              <Icon size={16} aria-hidden /> {label}
            </button>
          ))}
        </div>
        <div className="grid gap-3 p-4">
          {method === "reel" ? (
            <div className="flex gap-2">
              <label className="sr-only" htmlFor="reel-url">Instagram Reel URL</label>
              <input id="reel-url" className="min-h-11 w-full bg-transparent text-[15px] outline-none" placeholder="Paste an Instagram Reel URL..." value={url} onChange={(event) => setUrl(event.target.value)} />
              {url ? <button className="btn btn-ghost" type="button" onClick={() => setUrl("")} aria-label="Clear URL"><X size={16} /></button> : <button className="btn btn-ghost" type="button" onClick={pasteUrl}>Paste</button>}
            </div>
          ) : null}
          {method === "upload" ? (
            <label className="grid min-h-28 cursor-pointer place-items-center border border-dashed border-[var(--line)] px-4 py-6 text-center text-sm" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); const next = event.dataTransfer.files[0]; if (next) setFile(next); }}>
              <input className="sr-only" type="file" accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm" onChange={(event) => setFile(event.target.files?.[0] ?? null)} />
              {file ? <span>{file.name} · {formatBytes(file.size)} <button className="underline" type="button" onClick={(event) => { event.preventDefault(); setFile(null); }}>Remove</button></span> : <span>Drop an MP4, MOV, or WebM here, or choose a file. Up to 100 MB.</span>}
            </label>
          ) : null}
          {method === "transcript" ? (
            <div>
              <label className="sr-only" htmlFor="transcript">Transcript</label>
              <textarea id="transcript" className="min-h-40 w-full resize-y bg-transparent text-[15px] leading-7 outline-none" placeholder="Paste the transcript..." maxLength={12000} value={transcript} onChange={(event) => setTranscript(event.target.value)} />
              <div className="flex justify-between text-xs text-[var(--muted)]"><button type="button" className="underline" onClick={() => setTranscript("")}>Clear</button><span>{transcript.length}/12000</span></div>
            </div>
          ) : null}
          <p className="text-xs text-[var(--muted)]">{demo ? "Demo mode simulates progress and does not transcribe the video." : "Live mode sends the transcript to Grok. A video is transcribed only if that service is connected."}</p>
          {fieldError ? <p className="text-sm text-[var(--warn)]" role="alert">{fieldError}</p> : null}
          <button className="btn w-full sm:w-fit" type="button" disabled={generation.status === "running"} onClick={submit}>{generation.status === "running" ? "Generating..." : "Generate Skill ✨"}</button>
        </div>
      </section>
      {generation.status === "running" ? (
        <ol className="panel grid gap-2 p-4" aria-live="polite">
          {STAGES.map((label, index) => <li key={label} className={index === generation.stage ? "text-[var(--moss)]" : "text-[var(--muted)]"}>{index <= generation.stage ? "●" : "○"} {label}{demo ? " (simulated)" : ""}</li>)}
        </ol>
      ) : null}
      {generation.status === "error" ? (
        <div className="panel grid gap-3 p-4" role="alert">
          <p>{generation.error}</p>
          <button className="btn btn-ghost w-fit" type="button" onClick={() => void generation.retry()}>Retry</button>
        </div>
      ) : null}
      {generation.skill ? <SkillResult skill={generation.skill} demo={generation.demo} /> : null}
    </div>
  );
}
