import type { Skill } from "./types";
export const EXAMPLE_SKILLS: Skill[] = [
  { name: "Strategic Negotiation", description: "Prepare a negotiation by naming the outcome, the walk-away point, and a trade.", category: "Communication", triggers: ["Preparing for a negotiation", "Discussing compensation"], instructions: ["Write the outcome you want and the point where you will walk away.", "Ask what constraint the other person is working under.", "Repeat that constraint before you propose anything.", "Offer a trade, not only a different number.", "Revise the trade if they name a new constraint."], source: "demo://example/strategic-negotiation" },
  { name: "Deep Work", description: "Protect one uninterrupted block and finish a single outcome inside it.", category: "Productivity", triggers: ["Planning a focused work session"], instructions: ["Choose one outcome for the block.", "Remove notifications until that outcome is done.", "Stop when the block ends and note what is left.", "Schedule the next block before leaving the desk."], source: "demo://example/deep-work" },
  { name: "Effective Learning", description: "Study by recalling an idea before rereading the notes.", category: "Education", triggers: ["Reviewing material after a lesson"], instructions: ["Close the notes.", "Write what you remember.", "Check the notes and fill only the gaps.", "Explain the idea in one concrete example.", "Schedule the next recall before you stop.", "Leave the source attached to the notes."], source: "demo://example/effective-learning" },
  { name: "Code Review", description: "Review a change from the behavior first, then the risk, then the style.", category: "Programming", triggers: ["Reviewing a pull request"], instructions: ["Restate what the change is supposed to do.", "Run or trace the path that proves it.", "Name the risk if that path is wrong.", "Comment on structure only after behavior is clear.", "Ask for a test when the risk is unproven."], source: "demo://example/code-review" },
];
export function mockSkillFor(seed: string): Skill {
  const index = Math.abs(Array.from(seed).reduce((sum, char) => sum + char.charCodeAt(0), 0)) % EXAMPLE_SKILLS.length;
  const base = EXAMPLE_SKILLS[index];
  return { ...base, triggers: [...base.triggers], instructions: [...base.instructions], source: "demo://not-transcribed" };
}
