"use client";
import { useState } from "react";
import { ApiError, generateSkill, type GenerateRequest } from "@/lib/api-client";
import type { Skill } from "@/lib/types";
export const STAGES = ["Processing your content...", "Extracting knowledge...", "Identifying actionable techniques...", "Building your AI skill..."];
export function useSkillGeneration() {
  const [status, setStatus] = useState<"idle" | "running" | "done" | "error">("idle");
  const [stage, setStage] = useState(0);
  const [skill, setSkill] = useState<Skill | null>(null);
  const [demo, setDemo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [last, setLast] = useState<GenerateRequest | null>(null);
  async function run(input: GenerateRequest) {
    if (status === "running") return;
    setLast(input); setStatus("running"); setStage(0); setError(null); setSkill(null);
    try {
      const result = await generateSkill(input, setStage);
      setSkill(result.skill); setDemo(result.demo); setStatus("done");
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Skill generation failed.");
      setStatus("error");
    }
  }
  return { status, stage, skill, demo, error, run, retry: () => last && run(last) };
}
