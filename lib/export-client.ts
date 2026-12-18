import type { ExportFormat, Skill } from "./types";
export class ExportClientError extends Error {
  status: number;
  constructor(message: string, status: number) { super(message); this.name = "ExportClientError"; this.status = status; }
}
export function filenameFromContentDisposition(header: string | null) {
  if (!header) return null;
  const quoted = header.match(/filename="([^"]+)"/i);
  return quoted?.[1] ?? null;
}
export async function exportSkill(skill: Skill, format: ExportFormat) {
  const response = await fetch("/api/export", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ skill, format }) });
  if (!response.ok) {
    let message = `Export failed (${response.status}).`;
    try { const data = await response.json(); if (data?.error) message = data.error; } catch { /* keep status */ }
    throw new ExportClientError(message, response.status);
  }
  if (format === "prompt") {
    const data = await response.json();
    if (!data.prompt) throw new ExportClientError("Export response did not include a prompt.", response.status);
    return { kind: "prompt" as const, prompt: data.prompt as string, warnings: data.warnings ?? [] };
  }
  const blob = await response.blob();
  const filename = filenameFromContentDisposition(response.headers.get("Content-Disposition")) ?? (format === "zip" ? "skill.zip" : "SKILL.md");
  return { kind: "file" as const, blob, filename };
}
export function downloadExportFile(file: { blob: Blob; filename: string }) {
  const url = URL.createObjectURL(file.blob);
  const anchor = document.createElement("a");
  anchor.href = url; anchor.download = file.filename;
  document.body.appendChild(anchor); anchor.click(); anchor.remove();
  URL.revokeObjectURL(url);
}
export async function copyPrompt(prompt: string) { await navigator.clipboard.writeText(prompt); }
