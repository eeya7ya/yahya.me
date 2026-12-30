import Deck from "@/components/Deck";
import { loadAchievements, loadProjects, loadRoadmap } from "@/lib/content";
import { loadContent } from "@/lib/settings";
import { pageMeta } from "@/lib/seo";
import { contactQr } from "@/lib/vcard";

export const revalidate = 60;

export function generateMetadata() {
  return pageMeta("home", "en");
}

export default async function Page() {
  const [content, roadmap, achievements, projects] = await Promise.all([
    loadContent(),
    loadRoadmap(),
    loadAchievements(),
    loadProjects(),
  ]);
  return <Deck content={content} qr={contactQr(content)} roadmap={roadmap} achievements={achievements} projects={projects} initialLang="en" />;
}
