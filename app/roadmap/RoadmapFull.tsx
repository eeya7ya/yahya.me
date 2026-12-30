"use client";

import { motion } from "framer-motion";
import { useLang } from "@/components/LangProvider";
import { SnakeDown } from "@/components/SnakeRoadmap";
import type { RoadmapRow } from "@/lib/schema";
import type { SiteContent } from "@/lib/settings";

export default function RoadmapFull({
  content,
  items,
}: {
  content: SiteContent;
  items: RoadmapRow[];
}) {
  const lang = useLang();
  const r = content.roadmap;
  const title = lang === "ar" ? r.titleAr : r.titleEn;
  const subtitle = lang === "ar" ? r.subtitleAr : r.subtitleEn;

  return (
    <section className="py-12 md:py-20">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="px-4 text-center"
      >
        <span className="text-[11px] md:text-xs tracking-[0.3em] uppercase text-[var(--color-orange-600)]">{subtitle}</span>
        <h2 className="mt-2 text-3xl sm:text-4xl md:text-5xl font-bold text-[var(--color-ink)]">{title}</h2>
      </motion.div>

      <SnakeDown items={items} lang={lang} />
    </section>
  );
}
