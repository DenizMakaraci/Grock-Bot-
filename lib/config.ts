export type AppMode = "mock" | "live";

/** Demo generation is the default. Live mode never falls back to demo results. */
export function getAppMode(): AppMode {
  return process.env.NEXT_PUBLIC_RESKILL_MODE === "live" ? "live" : "mock";
}
