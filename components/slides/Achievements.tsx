"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import CertificateFlow, { CertificateName } from "@/components/CertificateFlow";
import ViewMoreButton from "@/components/ViewMoreButton";
import { dict, type Lang } from "@/lib/i18n";
import type { AchievementRow } from "@/lib/schema";
import type { SiteContent } from "@/lib/settings";

export default function Achievements({
  lang,
  content,
  items,
}: {
  lang: Lang;
  content: SiteContent;
  items: AchievementRow[];
}) {
  const a = content.achievements;
  const title = lang === "ar" ? a.titleAr : a.titleEn;
  const subtitle = lang === "ar" ? a.subtitleAr : a.subtitleEn;
  const page = lang === "ar" ? "/ar/achievements" : "/achievements";
  // The newest stands in front at first.
  const newest = items.length - 1;
  const [front, setFront] = useState(newest);

  return (
    <div className="absolute inset-0 overflow-y-auto overflow-x-hidden no-scrollbar">
      <div className="flex min-h-full flex-col pt-20 pb-16 md:pb-8 short:pt-10 short:pb-5 low:pt-4 low:pb-2">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="px-4 pb-3 md:pb-5 short:pb-3 text-center"
        >
          <span className="text-[11px] tracking-[0.3em] uppercase text-brand-600 font-semibold">{subtitle}</span>
          <h2 className="mt-2 text-3xl sm:text-4xl md:text-5xl short:text-4xl low:mt-0 low:text-2xl font-bold text-ink">{title}</h2>
        </motion.div>

        {items.length === 0 ? (
          <p className="text-center text-sm text-ink-soft">
            {lang === "ar" ? "لا توجد إنجازات بعد." : "No achievements yet."}
          </p>
        ) : (
          <div className="my-auto flex w-full flex-1 flex-col max-md:max-h-[32rem]">
            <CertificateFlow items={items} lang={lang} front={front} onFront={setFront} arrives className="min-h-[13rem] low:min-h-[9rem] max-h-[36rem] flex-1 max-md:max-h-[74vw]" />
            <div className="mt-3 md:mt-5 short:mt-2 low:mt-0">
              <CertificateName items={items} lang={lang} front={front} onFront={setFront} />
            </div>
            <div className="mt-5 md:mt-6 short:mt-3 low:mt-1 flex justify-center">
              <ViewMoreButton
                href={front === newest ? page : `${page}#${items[front].id}`}
                label={dict[lang].ui.viewMore}
                rtl={lang === "ar"}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
