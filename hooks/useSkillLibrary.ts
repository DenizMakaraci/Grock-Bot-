"use client";
import { useCallback, useEffect, useState } from "react";
import { deleteSkill, readLibrary, saveSkill, type StoredSkill } from "@/lib/skill-storage";
import type { Skill } from "@/lib/types";
export function useSkillLibrary() {
  const [skills, setSkills] = useState<StoredSkill[]>([]);
  const [ready, setReady] = useState(false);
  const refresh = useCallback(() => setSkills(readLibrary()), []);
  useEffect(() => { refresh(); setReady(true); const onStorage = () => refresh(); window.addEventListener("storage", onStorage); return () => window.removeEventListener("storage", onStorage); }, [refresh]);
  const save = useCallback((skill: Skill, demo: boolean) => { const result = saveSkill(skill, demo); refresh(); return result; }, [refresh]);
  const remove = useCallback((id: string) => { deleteSkill(id); refresh(); }, [refresh]);
  return { skills, ready, save, remove };
}
