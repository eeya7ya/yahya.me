"use client";

import Link from "next/link";
import MediaImage from "@/components/MediaImage";
import ResumeDropdown from "@/components/ResumeDropdown";
import StoryDoors from "@/components/StoryDoors";
import TiltPlate from "@/components/TiltPlate";
import Values from "@/components/Values";
import { useLang } from "@/components/LangProvider";
import { dict } from "@/lib/i18n";
import { fileUrl, pictures, type MediaItem } from "@/lib/media";
import type { SiteContent } from "@/lib/settings";
import { firstSentence, type StoryDoor } from "@/lib/story";

export default function AboutFull({ content, doors }: { content: SiteContent; doors: StoryDoor[] }) {
  const lang = useLang();
  const a = content.about;
  const title = lang === "ar" ? a.titleAr : a.titleEn;
  const body = lang === "ar" ? a.bodyAr : a.bodyEn;
  const values = lang === "ar" ? a.valuesAr : a.valuesEn;
  const [first, rest] = firstSentence(body);
  const media: MediaItem[] = a.media ?? [];
  // The first picture stands beside the text, the others follow below.
  const lead = media[0]?.type === "image" ? media[0] : undefined;
  const others = lead ? media.slice(1) : media;

  return (
    // Only the sides are cut: the snake leaves the page there.
    <section className="overflow-x-clip">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:px-10 md:py-16">
        <div
          className={
            lead
              ? "grid gap-x-16 xl:gap-x-20 lg:grid-cols-[1fr_1.15fr] lg:grid-rows-[1fr_auto_auto_1fr]"
              : "max-w-3xl"
          }
        >
          <div className="lg:row-start-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-600">{title}</span>
            <h2 className="mt-2 text-balance text-3xl font-bold leading-[1.15] text-ink sm:text-4xl md:text-5xl rtl:leading-[1.35]">
              {lang === "ar" ? "قصة قصيرة عنّي." : "A short story about me."}
            </h2>
          </div>
          {lead && (
            <figure className="my-8 pb-[14%] lg:col-start-2 lg:row-span-4 lg:row-start-1 lg:my-0 lg:self-center lg:pb-14">
              <TiltPlate media={lead} title={lead.caption ?? ""} lang={lang} maxHeight="72svh" ribbon />
              {lead.caption && <figcaption className="mt-5 text-center text-sm text-ink-soft">{lead.caption}</figcaption>}
            </figure>
          )}
          <div className="lg:row-start-3 lg:mt-6">
            <p className={`text-lg font-medium leading-[1.6] text-ink md:text-xl rtl:leading-[1.8] ${lead ? "" : "mt-6"}`}>{first}</p>
            {rest && <p className="mt-4 whitespace-pre-line leading-[1.8] text-ink-soft">{rest}</p>}
            <div className="mt-7">
              <Values values={values} />
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ResumeDropdown lang={lang} resumes={content.resumes} />
              <Link
                href={lang === "ar" ? "/ar/contact" : "/contact"}
                prefetch
                draggable={false}
                className="inline-flex min-h-10 items-center rounded-full border border-brand-300/60 bg-surface/60 px-5 text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
              >
                {dict[lang].nav.contact}
              </Link>
            </div>
          </div>
        </div>

        {doors.length > 0 && (
          <div className="mt-16 md:mt-24">
            <h3 className="mb-8 text-2xl font-bold text-ink md:mb-10 md:text-3xl">
              {lang === "ar" ? "وللقصة بقية" : "The story goes on"}
            </h3>
            <StoryDoors doors={doors} lang={lang} />
          </div>
        )}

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
      </div>
    </section>
  );
}
