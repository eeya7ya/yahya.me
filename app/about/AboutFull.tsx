"use client";

import Link from "next/link";
import MediaImage from "@/components/MediaImage";
import ResumeDropdown from "@/components/ResumeDropdown";
import TiltPlate from "@/components/TiltPlate";
import { useLang } from "@/components/LangProvider";
import { dict } from "@/lib/i18n";
import { fileUrl, pictures, type MediaItem } from "@/lib/media";
import type { SiteContent } from "@/lib/settings";

export default function AboutFull({ content }: { content: SiteContent }) {
  const lang = useLang();
  const a = content.about;
  const title = lang === "ar" ? a.titleAr : a.titleEn;
  const body = lang === "ar" ? a.bodyAr : a.bodyEn;
  const values = lang === "ar" ? a.valuesAr : a.valuesEn;
  const media: MediaItem[] = a.media ?? [];
  // The first picture stands beside the text, the others follow below.
  const lead = media[0]?.type === "image" ? media[0] : undefined;
  const others = lead ? media.slice(1) : media;

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:px-10 md:py-16">
      <div className={lead ? "grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16" : "max-w-3xl"}>
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-600">{title}</span>
          <h2 className="mt-2 text-balance text-3xl font-bold leading-[1.15] text-ink sm:text-4xl md:text-5xl rtl:leading-[1.35]">
            {lang === "ar" ? "قصة قصيرة عنّي." : "A short story about me."}
          </h2>
          <p className="mt-5 whitespace-pre-line text-base leading-[1.8] text-ink-soft md:mt-6 md:text-lg">{body}</p>
          <ul className="mt-6 flex flex-wrap gap-2.5">
            {values.map((v) => (
              <li key={v} className="rounded-full border border-brand-300/60 bg-surface/60 px-4 py-1.5 text-sm font-medium text-brand-600">
                {v}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <ResumeDropdown lang={lang} resumes={content.resumes} />
            <Link
              href={lang === "ar" ? "/ar/contact" : "/contact"}
              className="inline-flex min-h-10 items-center rounded-full border border-brand-300/60 bg-surface/60 px-5 text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
            >
              {dict[lang].nav.contact}
            </Link>
          </div>
        </div>
        {lead && (
          <figure>
            <TiltPlate media={lead} title={lead.caption ?? ""} lang={lang} maxHeight="72svh" />
            {lead.caption && <figcaption className="mt-5 text-center text-sm text-ink-soft">{lead.caption}</figcaption>}
          </figure>
        )}
      </div>

      {others.length > 0 && (
        <div className="mt-12 grid gap-5 sm:grid-cols-2 md:mt-16">
          {others.map((m) => (
            <figure key={m.url} className="overflow-hidden rounded-2xl bg-surface/70">
              {m.type === "video" ? (
                // eslint-disable-next-line jsx-a11y/media-has-caption
                <video src={fileUrl(m.url)} poster={pictures(m, "view")[0]} controls className="aspect-video w-full bg-black" />
              ) : (
                <MediaImage sources={pictures(m, "view")} alt={m.caption ?? ""} loading="lazy" className="w-full" />
              )}
              {m.caption && <figcaption className="px-4 py-3 text-sm text-ink-soft">{m.caption}</figcaption>}
            </figure>
          ))}
        </div>
      )}
    </section>
  );
}
