import { Navbar } from "@/components/Navbar";
import { SkillGenerator } from "@/components/SkillGenerator";
export default function Home() {
  return <><Navbar current="create" /><main className="mx-auto grid max-w-5xl gap-8 px-4 py-8"><SkillGenerator /></main></>;
}
