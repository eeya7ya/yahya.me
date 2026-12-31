"use client";

import { motion } from "framer-motion";
import { dict, type Lang } from "@/lib/i18n";
import type { SiteContent } from "@/lib/settings";
import { pictures } from "@/lib/media";
import { firstSentence } from "@/lib/story";
import { useSize } from "@/lib/useSize";
import PhotoByTheSnake from "@/components/PhotoByTheSnake";
import ViewMoreButton from "@/components/ViewMoreButton";
import ResumeDropdown from "@/components/ResumeDropdown";
import Values from "@/components/Values";

export default function About({ lang, content }: { lang: Lang; content: SiteContent }) {
  const a = content.about;
  const isRtl = lang === "ar";
  const title = isRtl ? a.titleAr : a.titleEn;
  // Only how the text begins. All of it is on the about page.
  const [opening] = firstSentence(isRtl ? a.bodyAr : a.bodyEn);
  const values = isRtl ? a.valuesAr : a.valuesEn;
  const prefix = isRtl ? "/ar" : "";
  const media = a.media?.[0];
  const name = isRtl ? content.hero.nameAr : content.hero.nameEn;

  const [slide, size] = useSize<HTMLDivElement>();
  const beside = !size || (size.width >= 640 && size.width > size.height * 0.95);

  const photo = media && (
    <PhotoByTheSnake
      key={`${beside}-${lang}`}
      url={media.url}
      sources={media.type === "image" ? pictures(media, "view") : pictures(media, "view").slice(0, 1)}
      alt={media.caption || name}
      beside={beside}
      rtl={isRtl}
    />
  );

  return (
    <div ref={slide} className="absolute inset-0 overflow-y-auto overflow-x-hidden no-scrollbar">
      {size && (
        <div className={`relative flex min-h-full ${beside ? "items-center" : "flex-col"}`}>
          {beside && photo}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className={
              beside
                ? `relative ${media ? "w-[42%]" : "mx-auto w-full max-w-3xl text-center"} py-20 ps-6 md:ps-12 lg:ps-20 low:pt-16 low:pb-6`
                : "relative px-6 pt-24"
            }
          >
            <span className="text-[11px] uppercase tracking-[0.3em] text-brand-600 md:text-xs">
              {isRtl ? "قصة قصيرة عنّي" : "A short story about me"}
            </span>
            <h2 className="mt-2 text-3xl font-bold text-ink sm:text-4xl md:text-5xl 2xl:text-6xl short:text-4xl low:mt-1 low:text-3xl">{title}</h2>
            <p className="mt-4 text-pretty text-lg leading-relaxed text-ink md:mt-6 md:text-xl lg:text-2xl lg:leading-[1.55] 2xl:text-3xl 2xl:leading-[1.5] short:text-lg low:mt-2 low:text-base low:leading-normal">
              {opening}
            </p>
            <div className="mt-5 md:mt-7 low:hidden">
              <Values values={values} />
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3 md:mt-9 low:mt-4">
              <ViewMoreButton href={`${prefix}/about`} label={dict[lang].ui.viewMore} />
              <ResumeDropdown lang={lang} resumes={content.resumes} variant="outline" />
            </div>
          </motion.div>
          {!beside && media && <div className="relative mt-2 min-h-[40svh] flex-1">{photo}</div>}
        </div>
      )}
    </div>
  );
}
