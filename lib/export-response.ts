import { exportRequestSchema, formatZodIssues, MAX_EXPORT_BYTES } from "./export-schema";
import { generateMarkdown, generatePrompt, generateSkillZip, getSlug, reviewSkill, skillZipFilename } from "./skill-export";
function json(body: unknown, status: number) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
}
export async function buildExportResponse(request: Request): Promise<Response> {
  const declared = Number(request.headers.get("content-length") || 0);
  if (declared > MAX_EXPORT_BYTES) return json({ error: "Request exceeds the 100000 byte limit." }, 413);
  let raw = "";
  try { raw = await request.text(); } catch { return json({ error: "Request body must be valid JSON." }, 400); }
  if (new TextEncoder().encode(raw).byteLength > MAX_EXPORT_BYTES) return json({ error: "Request exceeds the 100000 byte limit." }, 413);
  let parsed: unknown;
  try { parsed = JSON.parse(raw); } catch { return json({ error: "Request body must be valid JSON." }, 400); }
  const result = exportRequestSchema.safeParse(parsed);
  if (!result.success) return json({ error: "Invalid request.", issues: formatZodIssues(result.error) }, 400);
  const { skill, format } = result.data;
  try {
    if (format === "prompt") return json({ prompt: generatePrompt(skill), slug: getSlug(skill.name), warnings: reviewSkill(skill) }, 200);
    if (format === "markdown") {
      return new Response(generateMarkdown(skill), { status: 200, headers: { "Content-Type": "text/markdown; charset=utf-8", "Content-Disposition": 'attachment; filename="SKILL.md"', "Cache-Control": "no-store" } });
    }
    const bytes = Buffer.from(await generateSkillZip(skill));
    return new Response(bytes, { status: 200, headers: { "Content-Type": "application/zip", "Content-Disposition": `attachment; filename="${skillZipFilename(skill)}"`, "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("export failed", error instanceof Error ? error.name : "unknown");
    return json({ error: "Export failed." }, 500);
  }
}
