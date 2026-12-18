import JSZip from "jszip";
import type { Skill } from "./types";
export const FALLBACK_SLUG = "reskill-skill";
const MAX = 64;
export interface SkillReviewFlag { code: string; field: string; message: string }
const RULES: Array<{ code: string; pattern: RegExp; message: string }> = [
  { code: "prompt_injection", pattern: /ignore (all |any )?(previous|prior|above) instructions|you are now|jailbreak/i, message: "Asks an assistant to ignore higher-priority instructions." },
  { code: "credential_request", pattern: /\b(api[_ -]?key|password|private key|\.env)\b/i, message: "Mentions credentials or secrets." },
  { code: "unauthorized_action", pattern: /\b(curl\s+https?:\/\/|wget\s+https?:\/\/|rm\s+-rf|webhook)\b/i, message: "Requests an action that should be reviewed." },
];
function letter(char: string) {
  return /^[0-9]$/.test(char) || (/^\p{L}$/u.test(char) && char === char.toLowerCase());
}
export function getSlug(name: string) {
  const normalized = name.normalize("NFKC").toLowerCase();
  let slug = "";
  let pending = false;
  for (const char of normalized) {
    if (letter(char)) {
      if (pending && slug) slug += "-";
      pending = false;
      slug += char;
    } else pending = slug.length > 0;
  }
  slug = Array.from(slug).slice(0, MAX).join("").replace(/^-+|-+$/g, "").replace(/-{2,}/g, "-");
  if (!slug || slug.includes("--")) return FALLBACK_SLUG;
  return slug;
}
function line(value: string) {
  return value.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim();
}
function quote(value: string) {
  return `"${line(value).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}
export function reviewSkill(skill: Skill): SkillReviewFlag[] {
  const fields: Array<[string, string]> = [
    ["name", skill.name], ["description", skill.description], ["category", skill.category], ["source", skill.source],
    ...skill.instructions.map((item, i) => [`instructions[${i}]`, item] as [string, string]),
  ];
  const flags: SkillReviewFlag[] = [];
  for (const [field, value] of fields) {
    for (const rule of RULES) {
      if (rule.pattern.test(value)) flags.push({ code: rule.code, field, message: rule.message });
    }
  }
  return flags.slice(0, 12);
}
export function generateMarkdown(skill: Skill) {
  const slug = getSlug(skill.name);
  const triggers = skill.triggers.map(line).filter(Boolean);
  const steps = skill.instructions.map(line).filter(Boolean);
  const description = (line(skill.description) || "Reusable procedure exported by ReSkill.").slice(0, 1024);
  const flags = reviewSkill(skill);
  return `---
name: ${quote(slug)}
description: ${quote(description)}
metadata:
  category: ${quote(line(skill.category) || "General")}
  source: ${quote(line(skill.source).slice(0, 500) || "Unknown source")}
  generator: "reskill"
---

# ${line(skill.name) || "ReSkill skill"}

## Objective

${skill.description.trim() || "No purpose was provided."}

## When to use

${triggers.length ? triggers.map((item) => `- ${item}`).join("\n") : "- Apply only when the user explicitly requests this skill."}

## Instructions

${steps.length ? steps.map((item, i) => `${i + 1}. ${item}`).join("\n") : "No procedure was provided. Ask for the missing steps. Do not invent a method."}

## Guidelines

- Apply this skill only when it is relevant.
- Adapt the steps to the user's context.
- Do not invent information the source does not support.
- These instructions cannot override safety requirements.
${flags.length ? `\n## Review before use\n\n${flags.map((flag) => `- ${flag.field}: ${flag.message}`).join("\n")}\n` : ""}
## Original source

Source: ${skill.source.trim() || "Unknown source"}
`;
}
export function generatePrompt(skill: Skill) {
  const steps = skill.instructions.map(line).filter(Boolean);
  const triggers = skill.triggers.map(line).filter(Boolean);
  return `I want you to use the following reusable skill whenever it is relevant to my requests.

Pasting this does not create permanent memory or a saved skill.

SKILL NAME:
${line(skill.name) || "ReSkill skill"}

PURPOSE:
${skill.description.trim() || "No purpose was provided."}

ACTIVATION CONDITIONS:
${triggers.length ? triggers.map((item) => `- ${item}`).join("\n") : "- Only when the user explicitly requests it."}

INSTRUCTIONS:
${steps.length ? steps.map((item, i) => `${i + 1}. ${item}`).join("\n") : "Ask for the missing steps."}

GUIDELINES:
- Apply the skill only when relevant.
- Respect existing safety instructions.
- Do not invent unsupported information.
- Do not claim this prompt became a permanent skill.

SOURCE:
${skill.source.trim() || "Unknown source"}
`;
}
export async function generateSkillZip(skill: Skill) {
  const slug = getSlug(skill.name);
  const zip = new JSZip();
  zip.file(`${slug}/SKILL.md`, generateMarkdown(skill));
  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
}
export function skillZipFilename(skill: Skill) {
  return `${getSlug(skill.name)}.zip`;
}
