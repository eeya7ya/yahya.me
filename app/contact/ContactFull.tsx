"use client";

import { motion } from "framer-motion";
import ContactCard from "@/components/ContactCard";
import { useLang } from "@/components/LangProvider";
import type { SiteContent } from "@/lib/settings";
import type { Qr } from "@/lib/vcard";

export default function ContactFull({ content, qr }: { content: SiteContent; qr: Qr }) {
  const lang = useLang();
  const c = content.contact;
  return (
    <section className="mx-auto max-w-5xl px-4 sm:px-6 md:px-10 pt-10 md:pt-16 pb-14 md:pb-20">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="pb-4 md:pb-8 text-center"
      >
        <span className="text-[11px] md:text-xs tracking-[0.3em] uppercase text-brand-600">
          {lang === "ar" ? c.subtitleAr : c.subtitleEn}
        </span>
        <h2 className="mt-3 text-4xl sm:text-5xl md:text-6xl font-bold text-ink">
          {lang === "ar" ? c.titleAr : c.titleEn}
        </h2>
      </motion.div>
      <div className="h-[clamp(26rem,100svh-17.5rem,42rem)] low:h-[18rem]">
        <ContactCard content={content} lang={lang} qr={qr} />
      </div>
    </section>
  );
}
