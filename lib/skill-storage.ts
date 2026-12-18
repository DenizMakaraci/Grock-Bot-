import type { Skill } from "./types";
export interface StoredSkill { id: string; savedAt: string; skill: Skill; demo: boolean }
const KEY = "reskill.skills.v1";
function storage(): Storage | null { return typeof window === "undefined" ? null : window.localStorage; }
export function skillIdentity(skill: Skill) { return `${skill.name.trim().toLowerCase()}::${skill.source.trim()}`; }
export function readLibrary(): StoredSkill[] {
  const store = storage();
  if (!store) return [];
  try {
    const parsed = JSON.parse(store.getItem(KEY) || "[]") as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is StoredSkill => Boolean(item && typeof item === "object" && typeof (item as StoredSkill).id === "string" && (item as StoredSkill).skill?.name));
  } catch { return []; }
}
function write(skills: StoredSkill[]) { storage()?.setItem(KEY, JSON.stringify(skills)); }
export function saveSkill(skill: Skill, demo: boolean): { status: "saved" | "duplicate"; skill: StoredSkill } {
  const skills = readLibrary();
  const existing = skills.find((item) => skillIdentity(item.skill) === skillIdentity(skill));
  if (existing) return { status: "duplicate", skill: existing };
  const stored: StoredSkill = { id: crypto.randomUUID(), savedAt: new Date().toISOString(), skill, demo };
  write([stored, ...skills]);
  return { status: "saved", skill: stored };
}
export function deleteSkill(id: string) { write(readLibrary().filter((item) => item.id !== id)); }
export function getSkill(id: string) { return readLibrary().find((item) => item.id === id) ?? null; }
