"use client";
import { useMemo, useState } from "react";
import { useSkillLibrary } from "@/hooks/useSkillLibrary";
import { EXAMPLE_SKILLS } from "@/lib/mock-skills";
import { saveSkill } from "@/lib/skill-storage";
import type { Skill } from "@/lib/types";
function Card({ skill, href, meta, onDelete }: { skill: Skill; href?: string; meta: string; onDelete?: () => void }) {
  return <article className="panel grid gap-3 p-4"><div><p className="text-xs text-[var(--muted)]">{skill.category} · {skill.instructions.length} actionable techniques</p><h2 className="mt-1 font-serif text-2xl">{skill.name}</h2><p className="mt-2 text-sm leading-6">{skill.description}</p><p className="mt-2 text-xs text-[var(--muted)]">{meta}</p></div><div className="flex gap-3 text-sm">{href ? <a className="underline" href={href}>Open</a> : null}{onDelete ? <button className="text-[var(--warn)]" type="button" onClick={onDelete}>Delete</button> : null}</div></article>;
}
export function SkillLibrary() {
  const { skills, ready, remove } = useSkillLibrary();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const categories = ["All", ...new Set(skills.map((item) => item.skill.category))];
  const visible = useMemo(() => skills.filter((item) => {
    const haystack = `${item.skill.name} ${item.skill.description}`.toLowerCase();
    return haystack.includes(query.trim().toLowerCase()) && (category === "All" || item.skill.category === category);
  }), [skills, query, category]);
  return <div className="grid gap-8"><header className="grid gap-2"><h1 className="font-serif text-4xl font-medium">My Skills</h1><p className="text-sm text-[var(--muted)]">Saved on this browser. Videos and transcripts are not stored.</p></header><div className="flex flex-col gap-2 sm:flex-row"><label className="sr-only" htmlFor="search">Search skills</label><input id="search" className="panel min-h-11 px-3" placeholder="Search by name" value={query} onChange={(event) => setQuery(event.target.value)} /><select className="panel min-h-11 px-3" aria-label="Filter by category" value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></div>{!ready ? <p>Loading library...</p> : visible.length === 0 ? <div className="panel grid gap-3 p-6"><h2 className="font-serif text-2xl">No saved skills{query || category !== "All" ? " match" : " yet"}.</h2><a className="btn w-fit" href="/">Generate a skill</a></div> : <div className="grid gap-3 md:grid-cols-2">{visible.map((item) => <Card key={item.id} skill={item.skill} href={`/skills/${item.id}`} meta={`${new Date(item.savedAt).toLocaleDateString()} ${item.demo ? "· demo" : ""}`} onDelete={() => remove(item.id)} />)}</div>}<section className="grid gap-3"><h2 className="text-sm text-[var(--muted)]">Examples, not your saved skills</h2><div className="grid gap-3 md:grid-cols-2">{EXAMPLE_SKILLS.map((skill) => <article key={skill.source} className="panel grid gap-3 p-4"><h3 className="font-serif text-2xl">{skill.name}</h3><p className="text-xs text-[var(--muted)]">{skill.category} · {skill.instructions.length} actionable techniques · example</p><p className="text-sm">{skill.description}</p><button className="btn btn-ghost w-fit" type="button" onClick={() => { saveSkill(skill, true); window.location.href = "/skills"; }}>Save example</button></article>)}</div></section></div>;
}
