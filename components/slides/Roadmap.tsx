"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { SnakeAcross, SnakeDown, fitsAcross } from "@/components/SnakeRoadmap";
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

  const slide = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  useLayoutEffect(() => {
    const el = slide.current;
    if (!el) return;
    const update = () => setSize({ width: el.clientWidth, height: el.clientHeight });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={slide} className="absolute inset-0 overflow-y-auto overflow-x-hidden no-scrollbar">
      <div className="flex min-h-full flex-col pt-20 pb-16 md:pb-8 short:pt-10 short:pb-5">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="px-4 pb-4 text-center"
        >
          <span className="text-[11px] md:text-xs tracking-[0.3em] uppercase text-[var(--color-orange-600)]">
            {subtitle}
          </span>
          <h2 className="mt-2 text-3xl sm:text-4xl md:text-5xl short:text-4xl font-bold text-[var(--color-ink)]">{title}</h2>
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
