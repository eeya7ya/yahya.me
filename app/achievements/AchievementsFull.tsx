"use client";

import { useEffect, useRef, useState } from "react";
import CertificateFlow, { CertificateName, achievementTitle } from "@/components/CertificateFlow";
import Description from "@/components/Description";
import { useLang } from "@/components/LangProvider";
import MediaImage from "@/components/MediaImage";
import PageTitle from "@/components/PageTitle";
import { PlateRibbon } from "@/components/Plate";
import { parseAchievementMedia } from "@/lib/achievements";
import type { Lang } from "@/lib/i18n";
import { pictures } from "@/lib/media";
import type { AchievementRow } from "@/lib/schema";
import type { SiteContent } from "@/lib/settings";

export default function AchievementsFull({
  content,
  items,
}: {
  content: SiteContent;
  items: AchievementRow[];
}) {
  const lang = useLang();
  const a = content.achievements;
  const [front, setFront] = useState(items.length - 1);
  const top = useRef<HTMLDivElement>(null);

  // The slide sends the one that stood in front there: /achievements#14
  useEffect(() => {
    const asked = items.findIndex((item) => `#${item.id}` === window.location.hash);
    if (asked >= 0) setFront(asked);
  }, [items]);

  const bring = (index: number) => {
    setFront(index);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    top.current?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  };

  return (
    <section className="py-10 md:py-14 overflow-x-clip">
      <PageTitle title={lang === "ar" ? a.titleAr : a.titleEn} subtitle={lang === "ar" ? a.subtitleAr : a.subtitleEn} />

      {items.length === 0 ? (
        <p className="mt-10 text-center text-sm text-ink-soft">
          {lang === "ar" ? "لا توجد إنجازات بعد." : "No achievements yet."}
        </p>
      ) : (
        <>
          <div ref={top} className="scroll-mt-28 pt-4 md:scroll-mt-18 md:pt-6">
            <CertificateFlow items={items} lang={lang} front={front} onFront={setFront} className="h-[clamp(14rem,44svh,30rem)]" />
          </div>
          <div className="mt-4 md:mt-6">
            <CertificateName items={items} lang={lang} front={front} onFront={setFront} />
          </div>
          {/* All texts share one place, so that the page keeps its height. */}
          <div className="mx-auto mt-4 grid max-w-2xl px-5 md:mt-5">
            {items.map((item, i) => (
              <div key={item.id} className={`[grid-area:1/1] transition-opacity duration-300 ${i === front ? "" : "invisible opacity-0"}`}>
                <Description text={(lang === "ar" ? item.descAr : item.descEn) ?? ""} />
              </div>
            ))}
          </div>
          {items.length > 1 && <Overview items={items} lang={lang} front={front} onPick={bring} />}
        </>
      )}
    </section>
  );
}

/** All of them, small and whole, the newest first. */
function Overview({
  items,
  lang,
  front,
  onPick,
}: {
  items: AchievementRow[];
  lang: Lang;
  front: number;
  onPick: (index: number) => void;
}) {
  return (
    <div className="mx-auto mt-8 max-w-6xl px-4 sm:px-6 md:mt-12 md:px-10">
      <h3 className="text-xl font-bold text-ink md:text-2xl">{lang === "ar" ? "كل الشهادات" : "All certificates"}</h3>
      <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:mt-6 md:grid-cols-4 md:gap-x-6 lg:grid-cols-5">
        {items.map((item, i) => (
          <li key={item.id} style={{ order: items.length - i }}>
            <Small item={item} lang={lang} current={i === front} onClick={() => onPick(i)} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function Small({ item, lang, current, onClick }: { item: AchievementRow; lang: Lang; current: boolean; onClick: () => void }) {
  const cover = parseAchievementMedia(item)[0];
  const frame = `rounded-md transition-shadow ${current ? "ring-3 ring-brand-500" : "ring-1 ring-ink/10 group-hover:ring-3 group-hover:ring-brand-300"}`;
  return (
    <button type="button" onClick={onClick} aria-current={current ? "true" : undefined} className="group block w-full cursor-pointer text-start focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600">
      <span className="flex h-28 items-end md:h-32">
        <MediaImage
          sources={cover ? pictures(cover, "card") : []}
          alt=""
          loading="lazy"
          className={`max-h-full max-w-full bg-white ${frame}`}
          fallback={<PlateRibbon className={`h-full w-full max-w-44 bg-deep ${frame}`} />}
        />
      </span>
      <span className="mt-3 block text-xs font-semibold tabular-nums text-brand-600">{item.year}</span>
      <span className={`mt-0.5 block text-sm font-medium leading-snug transition-colors group-hover:text-brand-600 ${current ? "text-brand-600" : "text-ink"}`}>
        {achievementTitle(item, lang)}
      </span>
    </button>
  );
}
