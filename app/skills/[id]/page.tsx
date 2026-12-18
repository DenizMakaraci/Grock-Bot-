"use client";
import { use, useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { SkillResult } from "@/components/SkillResult";
import { getSkill, type StoredSkill } from "@/lib/skill-storage";
export default function SavedSkillPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [stored, setStored] = useState<StoredSkill | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => { setStored(getSkill(id)); setReady(true); }, [id]);
  return <><Navbar current="library" /><main className="mx-auto grid max-w-5xl gap-4 px-4 py-8">{!ready ? <p>Loading skill...</p> : stored ? <SkillResult skill={stored.skill} demo={stored.demo} savedId={stored.id} /> : <div className="panel p-6"><p>That skill is not in this browser.</p><a className="underline" href="/skills">Back to My Skills</a></div>}</main></>;
}
