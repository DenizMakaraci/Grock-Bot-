"use client";
import { Navbar } from "@/components/Navbar";
import { SkillLibrary } from "@/components/SkillLibrary";
export default function SkillsPage() {
  return <><Navbar current="library" /><main className="mx-auto max-w-5xl px-4 py-8"><SkillLibrary /></main></>;
}
