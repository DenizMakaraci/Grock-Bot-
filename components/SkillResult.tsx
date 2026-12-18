"use client";
import { useState } from "react";
import { copyPrompt, exportSkill, ExportClientError } from "@/lib/export-client";
import { useSkillLibrary } from "@/hooks/useSkillLibrary";
import type { Skill } from "@/lib/types";
import { ExportMenu } from "./ExportMenu";
export function SkillResult({ skill, demo, savedId }: { skill: Skill; demo?: boolean; savedId?: string }) {
  const library = useSkillLibrary();
  const [copied, setCopied] = useState(false);
  const [saveNote, setSaveNote] = useState<string | null>(savedId ? "Saved in My Skills." : null);
  const [error, setError] = useState<string | null>(null);
  async function copy() {
    setError(null);
    try {
      const result = await exportSkill(skill, "prompt");
      if (result.kind !== "prompt") return;
      await copyPrompt(result.prompt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch (caught) { setError(caught instanceof ExportClientError ? caught.message : "Copy failed."); }
  }
  function save() {
    const result = library.save(skill, Boolean(demo));
    setSaveNote(result.status === "duplicate" ? "Already in My Skills." : "Saved in My Skills.");
  }
  return (
    <article className="panel rise grid gap-5 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs text-[var(--muted)]">A skill, not a summary{demo ? " · demonstration, video was not transcribed" : ""}</p>
          <h2 className="mt-1 font-serif text-3xl font-medium">{skill.name}</h2>
          <p className="mt-1 text-sm text-[var(--moss)]">{skill.category} · {skill.instructions.length} actionable techniques</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn" type="button" onClick={copy}>{copied ? "Copied!" : "Copy prompt"}</button>
          <ExportMenu skill={skill} />
          <button className="btn btn-ghost" type="button" onClick={save}>{saveNote ? "Saved" : "Save"}</button>
        </div>
      </div>
      {saveNote ? <p className="text-sm text-[var(--moss)]">{saveNote}{saveNote.startsWith("Saved") ? <> · <a className="underline" href="/skills">Open library</a></> : null}</p> : null}
      {error ? <p className="text-sm text-[var(--warn)]">{error}</p> : null}
      <p className="max-w-2xl text-[15px] leading-7">{skill.description}</p>
      <div>
        <h3 className="text-sm text-[var(--muted)]">Use when</h3>
        <ul className="mt-2 grid gap-1 text-sm">{skill.triggers.map((item) => <li key={item}>{item}</li>)}</ul>
      </div>
      <ol className="border-t border-[var(--line)]">{skill.instructions.map((step, index) => <li key={step} className="grid grid-cols-[2rem_1fr] gap-3 border-b border-[var(--line)] py-3 text-sm"><span className="font-mono text-xs text-[var(--muted)]">{String(index + 1).padStart(2, "0")}</span>{step}</li>)}</ol>
      <p className="font-mono text-xs break-all text-[var(--muted)]">Source · {skill.source}</p>
      <p className="text-xs text-[var(--muted)]">Download installs nothing. Import SKILL.md or the zip where the assistant documents it. Otherwise paste the prompt. Pasting does not create permanent memory.</p>
    </article>
  );
}
