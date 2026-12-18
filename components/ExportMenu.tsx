"use client";
import { useState } from "react";
import { downloadExportFile, exportSkill, ExportClientError } from "@/lib/export-client";
import type { Skill } from "@/lib/types";
export function ExportMenu({ skill }: { skill: Skill }) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  async function download(format: "markdown" | "zip") {
    setNote(null);
    try {
      const result = await exportSkill(skill, format);
      if (result.kind === "file") { downloadExportFile(result); setNote(result.filename); }
    } catch (error) {
      setNote(error instanceof ExportClientError ? error.message : "Download failed.");
    } finally { setOpen(false); }
  }
  return (
    <div className="relative">
      <button className="btn btn-ghost" type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)}>Download</button>
      {open ? <div role="menu" className="absolute right-0 z-10 mt-1 min-w-40 border border-[var(--line)] bg-[var(--sheet)] p-1 text-sm"><button className="block w-full px-3 py-2 text-left" type="button" onClick={() => download("markdown")}>SKILL.md</button><button className="block w-full px-3 py-2 text-left" type="button" onClick={() => download("zip")}>ZIP package</button></div> : null}
      {note ? <p className="mt-2 text-xs text-[var(--muted)]">{note}</p> : null}
    </div>
  );
}
