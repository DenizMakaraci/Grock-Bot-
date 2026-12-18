export interface Transcript {
  title: string;
  source: string;
  transcript: string;
  language?: string;
  durationSeconds?: number;
}

export interface Skill {
  name: string;
  description: string;
  category: string;
  triggers: string[];
  instructions: string[];
  source: string;
  caveats?: string[];
}

export type ExportFormat = "markdown" | "zip" | "prompt";

export interface ExportRequest {
  skill: Skill;
  format: ExportFormat;
}
