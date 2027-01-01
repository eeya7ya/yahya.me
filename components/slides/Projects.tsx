"use client";

import { motion } from "framer-motion";
import FieldPanels from "@/components/FieldPanels";
import ViewMoreButton from "@/components/ViewMoreButton";
import { dict, type Lang } from "@/lib/i18n";
import { byField } from "@/lib/projects";
import type { ProjectRow } from "@/lib/schema";
import type { SiteContent } from "@/lib/settings";

export default function Projects({
  lang,
  content,
  items,
}: {
  lang: Lang;
  content: SiteContent;
  items: ProjectRow[];
}) {
  const p = content.projects;
  const title = lang === "ar" ? p.titleAr : p.titleEn;
  const subtitle = lang === "ar" ? p.subtitleAr : p.subtitleEn;
  const page = lang === "ar" ? "/ar/projects" : "/projects";

  return (
    <div className="absolute inset-0 overflow-y-auto overflow-x-hidden no-scrollbar">
      <div className="flex min-h-full flex-col pt-[clamp(4rem,9.4svh,5rem)] pb-11 md:pt-20 md:pb-8 short:pt-10 short:pb-5">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="px-4 pb-[clamp(0.5rem,2svh,1rem)] md:pb-8 short:pb-5 text-center"
        >
          <span className="text-[11px] tracking-[0.3em] uppercase text-brand-600 font-semibold">{subtitle}</span>
          <h2 className="mt-2 text-3xl sm:text-4xl md:text-5xl short:text-4xl font-bold text-ink">{title}</h2>
        </motion.div>

        {items.length === 0 ? (
          <p className="text-center text-sm text-ink-soft">
            {lang === "ar" ? "لا توجد مشاريع بعد." : "No projects yet."}
          </p>
        ) : (
          <>
            <FieldPanels fields={byField(items, lang)} lang={lang} page={page} />
            <div className="mt-[clamp(0.75rem,2svh,1.25rem)] md:mt-8 short:mt-5 flex justify-center">
              <ViewMoreButton href={page} label={dict[lang].ui.viewMore} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
