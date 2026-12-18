import { z } from "zod";
export const MAX_EXPORT_BYTES = 100_000;
const text = (max: number) => z.string().trim().min(1).max(max);
export const skillSchema = z.object({
  name: text(120),
  description: text(4000),
  category: text(80),
  triggers: z.array(text(300)).max(20),
  instructions: z.array(text(2000)).max(40),
  source: text(2000),
  caveats: z.array(text(500)).max(10).optional(),
});
export const exportRequestSchema = z.object({
  skill: skillSchema,
  format: z.enum(["markdown", "zip", "prompt"]),
});
export function formatZodIssues(error: z.ZodError) {
  return error.issues.slice(0, 20).map((issue) => ({
    path: issue.path.join(".") || "(root)",
    message: issue.message,
  }));
}
