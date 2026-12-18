import { getAppMode } from "./config";
import { mockSkillFor } from "./mock-skills";
import type { Skill, Transcript } from "./types";
export class ApiError extends Error { status: number; constructor(message: string, status: number) { super(message); this.name = "ApiError"; this.status = status; } }
export type GenerateRequest = { kind: "url"; url: string } | { kind: "file"; file: File } | { kind: "transcript"; transcript: string };
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
async function readError(response: Response, fallback: string) {
  try { const data = await response.json(); if (typeof data?.error === "string") return data.error; } catch { /* ignore */ }
  if (response.status === 404) return fallback;
  return `${fallback} (${response.status}).`;
}
export async function generateSkill(input: GenerateRequest, onStage: (index: number) => void): Promise<{ skill: Skill; demo: boolean }> {
  if (getAppMode() === "mock") {
    for (let stage = 0; stage < 4; stage += 1) { onStage(stage); await wait(420); }
    const seed = input.kind === "url" ? input.url : input.kind === "file" ? input.file.name : input.transcript;
    return { skill: mockSkillFor(seed), demo: true };
  }
  onStage(0);
  let transcript: Transcript;
  if (input.kind === "transcript") {
    transcript = { title: "Pasted transcript", source: "pasted-transcript", transcript: input.transcript };
  } else if (input.kind === "url") {
    const response = await fetch("/api/transcribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: input.url }) });
    if (!response.ok) throw new ApiError(await readError(response, "Video transcription is not connected yet. Paste a transcript, or use demo mode."), response.status);
    transcript = await response.json();
  } else {
    const body = new FormData();
    body.set("file", input.file);
    const response = await fetch("/api/transcribe", { method: "POST", body });
    if (!response.ok) throw new ApiError(await readError(response, "Video transcription is not connected yet. Paste a transcript, or use demo mode."), response.status);
    transcript = await response.json();
  }
  onStage(2);
  const response = await fetch("/api/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ transcript: transcript.transcript, source: transcript.source, title: transcript.title }) });
  if (!response.ok) throw new ApiError(await readError(response, "Skill generation failed."), response.status);
  onStage(3);
  const skill = await response.json() as Skill;
  return { skill, demo: false };
}
