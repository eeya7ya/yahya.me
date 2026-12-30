"use client";

import { motion } from "framer-motion";
import { SnakeAcross, SnakeDown, fitsAcross } from "@/components/SnakeRoadmap";
import ViewMoreButton from "@/components/ViewMoreButton";
import { dict, type Lang } from "@/lib/i18n";
import type { RoadmapRow } from "@/lib/schema";
import type { SiteContent } from "@/lib/settings";
import { useSize } from "@/lib/useSize";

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

  const [slide, size] = useSize<HTMLDivElement>();

  return (
    <div ref={slide} className="absolute inset-0 overflow-y-auto overflow-x-hidden no-scrollbar">
      <div className="flex min-h-full flex-col pt-20 pb-16 md:pb-8 short:pt-10 short:pb-5">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="px-4 pb-4 text-center"
        >
          <span className="text-[11px] md:text-xs tracking-[0.3em] uppercase text-brand-600">
            {subtitle}
          </span>
          <h2 className="mt-2 text-3xl sm:text-4xl md:text-5xl short:text-4xl font-bold text-ink">{title}</h2>
        </motion.div>

        {size &&
          (fitsAcross(size.width, size.height) ? (
            <SnakeAcross items={items} lang={lang} width={size.width} slideHeight={size.height} />
          ) : (
            <SnakeDown items={items} lang={lang} brief />
          ))}

        <div className="mt-5 flex justify-center">
          <ViewMoreButton href={`${prefix}/roadmap`} label={viewMore} rtl={lang === "ar"} />
        </div>
      </div>
    </div>
  );
}
