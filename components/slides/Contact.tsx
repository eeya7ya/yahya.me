"use client";

import { motion } from "framer-motion";
import ContactCard from "@/components/ContactCard";
import type { Lang } from "@/lib/i18n";
import type { SiteContent } from "@/lib/settings";
import type { Qr } from "@/lib/vcard";

export default function Contact({ lang, content, qr }: { lang: Lang; content: SiteContent; qr: Qr }) {
  const c = content.contact;
  return (
    <div className="absolute inset-0 flex flex-col px-4 sm:px-8 md:px-24 pt-20 pb-14 md:pb-14 short:pt-10 short:pb-7 low:pt-16 low:pb-12">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="pb-3 md:pb-6 short:pb-2 text-center low:sr-only"
      >
        <span className="text-[11px] tracking-[0.3em] uppercase text-brand-600 font-semibold">
          {lang === "ar" ? c.subtitleAr : c.subtitleEn}
        </span>
        <h2 className="mt-2 text-3xl sm:text-4xl md:text-5xl short:text-4xl font-bold text-ink">
          {lang === "ar" ? c.titleAr : c.titleEn}
        </h2>
      </motion.div>
      <div className="min-h-0 flex-1">
        <ContactCard content={content} lang={lang} qr={qr} />
      </div>
    </div>
  );
}
