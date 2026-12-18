import { getAppMode } from "@/lib/config";
import { Logo } from "./Logo";
export function Navbar({ current }: { current: "create" | "library" }) {
  const item = (active: boolean) => active ? "text-[var(--ink)]" : "text-[var(--muted)] hover:text-[var(--ink)]";
  return <header className="border-b border-[var(--line)]"><div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3"><Logo /><nav className="flex items-center gap-4 text-sm"><a className={item(current === "create")} href="/">Create</a><a className={item(current === "library")} href="/skills">My Skills</a>{getAppMode() === "mock" ? <span className="hidden text-xs text-[var(--muted)] sm:inline">Demo mode</span> : <span className="hidden text-xs text-[var(--moss)] sm:inline">Live</span>}</nav></div></header>;
}
