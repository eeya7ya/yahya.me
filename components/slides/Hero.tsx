"use client";

import { motion } from "framer-motion";
import type { Lang, Dict } from "@/lib/i18n";
import { dict } from "@/lib/i18n";
import type { SiteContent } from "@/lib/settings";
import ResumeDropdown from "@/components/ResumeDropdown";
import HeroSnake from "@/components/HeroSnake";
import Portrait from "@/components/Portrait";

type Props = {
  lang: Lang;
  t: Dict[Lang];
  content: SiteContent;
  onNext: () => void;
};

export default function Hero({ lang, t, content, onNext }: Props) {
  const h = content.hero;
  const photoUrl = content.photoUrl;
  const greeting = lang === "ar" ? h.greetingAr : h.greetingEn;
  const name = lang === "ar" ? h.nameAr : h.nameEn;
  const role = lang === "ar" ? h.roleAr : h.roleEn;
  // What he mainly does, and after a bar what comes second.
  const [tagline, second] = (lang === "ar" ? h.taglineAr : h.taglineEn).split("|").map((s) => s.trim());
  const cta = lang === "ar" ? h.ctaAr : h.ctaEn;
  const site = dict[lang].hero.site;
  void t;

  const isRtl = lang === "ar";

  return (
    <div className="absolute inset-0">
      <HeroSnake />

      {/* Photo — full-bleed background layer, sits BEHIND the text */}
      <motion.div
        aria-hidden
        initial={{ scale: 1.04, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        className={`absolute inset-x-0 bottom-0 h-[55%] md:inset-y-0 md:h-auto ${isRtl ? "md:left-0" : "md:right-0"} md:inset-x-auto md:w-[58%] lg:w-[52%] z-0 pointer-events-none`}
      >
        <Portrait url={photoUrl} name={name} />
      </motion.div>

      {/* Name + tagline, sits ABOVE the photo */}
      <div className="relative z-10 flex h-full flex-col justify-start md:justify-center pt-24 pb-[45%] px-6 sm:px-8 md:px-16 lg:px-24 md:py-20 md:pb-20 md:pt-20 md:max-w-[60%] short:pt-16 short:pb-8 low:justify-center low:max-w-[60%] low:pt-12 low:pb-4">
        <motion.span
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.6 }}
          className="text-sm sm:text-base md:text-xl lg:text-2xl short:text-lg low:text-sm text-brand-600 tracking-widest uppercase"
        >
          {greeting}
        </motion.span>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.7 }}
          className={`mt-3 text-5xl sm:text-6xl md:text-8xl lg:text-9xl short:text-8xl low:mt-1 low:text-5xl font-bold text-ink ${
            isRtl ? "leading-[1.35] pb-1" : "leading-[1.05]"
          }`}
        >
          {name}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="mt-4 text-lg sm:text-xl md:text-2xl lg:text-3xl short:text-2xl low:mt-2 low:text-lg text-ink-soft"
        >
          {role}
        </motion.p>

        {/* Tagline chip — dot sits flush against the chip */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.6 }}
          className="mt-6 md:mt-10 short:mt-6 low:mt-3 flex items-center gap-2"
        >
          <span aria-hidden className="size-2.5 shrink-0 rounded-full bg-brand-500 ring-4 ring-brand-600/15" />
          <span className="rounded-full border border-brand-300/60 bg-surface/60 backdrop-blur px-3 py-1 md:px-4 md:py-1.5 text-sm sm:text-base md:text-lg low:text-sm font-semibold tracking-wide text-brand-600">
            {tagline}
          </span>
        </motion.div>
        {second && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.75, duration: 0.5 }}
            className="mt-2.5 ps-5 text-xs text-ink-soft sm:text-sm md:text-base low:mt-1.5 low:text-xs"
          >
            {second}
          </motion.p>
        )}

        {/* Résumé download dropdown */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          className="mt-6 low:mt-3 self-start"
        >
          <ResumeDropdown lang={lang} resumes={content.resumes} variant="solid" />
        </motion.div>

        {/* Site / handle */}
        <motion.a
          href="https://eSpark.dev"
          target="_blank"
          rel="noreferrer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.5 }}
          className="mt-5 low:mt-2 inline-flex items-center gap-2 self-start text-xs md:text-sm text-ink-soft hover:text-brand-600 transition"
        >
          <span aria-hidden className="size-1.5 rounded-full bg-brand-500/70" />
          <span className="tracking-wide">{site}</span>
          <span aria-hidden>↗</span>
        </motion.a>
      </div>

      {/* Floating CTA — sits at the bottom, horizontally centered between text and image */}
      <motion.button
        onClick={onNext}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.5 }}
        className="group absolute bottom-10 left-1/2 z-20 hidden -translate-x-1/2 cursor-pointer items-center gap-2 rounded-full border border-brand-300/60 bg-surface/90 py-2 ps-5 pe-4 text-sm font-semibold text-brand-600 transition-colors hover:border-brand-500 hover:bg-brand-50 md:inline-flex short:bottom-5 low:hidden"
      >
        <span>{cta}</span>
        <span aria-hidden className="transition-transform group-hover:translate-y-0.5">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-4 text-brand-600"
          >
            <path d="M12 5v14" />
            <path d="m19 12-7 7-7-7" />
          </svg>
        </span>
      </motion.button>
    </div>
  );
}
