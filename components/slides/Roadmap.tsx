"use client";

import { motion } from "framer-motion";
import SnakeRoadmap from "@/components/SnakeRoadmap";
import ViewMoreButton from "@/components/ViewMoreButton";
import { dict, type Lang } from "@/lib/i18n";
import type { RoadmapRow } from "@/lib/schema";
import type { SiteContent } from "@/lib/settings";

export default function Roadmap({
  lang,
  content,
  items,
}: {
  lang: Lang;
  content: SiteContent;
  items: RoadmapRow[];
}) {
  const r = content.roadmap;
  const title = lang === "ar" ? r.titleAr : r.titleEn;
  const subtitle = lang === "ar" ? r.subtitleAr : r.subtitleEn;
  const viewMore = dict[lang].ui.viewMore;
  const prefix = lang === "ar" ? "/ar" : "";

  return (
    <div className="absolute inset-0 overflow-y-auto no-scrollbar flex flex-col items-center px-4 sm:px-6 md:px-44 pt-20 pb-20 short:pt-10 short:pb-5">
      {/* Side padding: room for the slide rail and its label. Auto margins, not
          justify-center, so an opened stop never pushes the title out of reach. */}
      <div className="w-full max-w-[1500px] md:my-auto">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-14 md:mb-16 short:mb-11 text-center"
        >
          <span className="text-[11px] md:text-xs tracking-[0.3em] uppercase text-[var(--color-orange-600)]">
            {subtitle}
          </span>
          <h2 className="mt-2 text-3xl sm:text-4xl md:text-5xl short:text-4xl font-bold text-[var(--color-ink)]">{title}</h2>
        </motion.div>

        <SnakeRoadmap
          items={items}
          lang={lang}
          collapsible
          end={<ViewMoreButton href={`${prefix}/roadmap`} label={viewMore} rtl={lang === "ar"} />}
        />
      </div>
    </div>
  );
}
