"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useLang } from "@/components/LangProvider";
import type { ProjectRow } from "@/lib/schema";
import type { SiteContent } from "@/lib/settings";
import { byField, countProjects, parseProjectMedia, type ProjectMedia } from "@/lib/projects";
import MediaLightbox from "@/components/MediaLightbox";
import MediaImage from "@/components/MediaImage";
import PdfCoverPlaceholder from "@/components/PdfCoverPlaceholder";
import { pictures } from "@/lib/media";
import VideoCover from "@/components/VideoCover";

export default function ProjectsFull({
  content,
  items,
}: {
  content: SiteContent;
  items: ProjectRow[];
}) {
  const lang = useLang();
  const p = content.projects;
  const title = lang === "ar" ? p.titleAr : p.titleEn;
  const subtitle = lang === "ar" ? p.subtitleAr : p.subtitleEn;
  const fields = byField(items, lang);

  // Coming from the home page with /projects#field: the slide deck is still
  // locking the page when the router tries to scroll, so go there once more.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const frame = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 md:px-10 py-12 md:py-24">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8 md:mb-12 text-center"
      >
        <span className="text-[11px] tracking-[0.3em] uppercase text-brand-600 font-semibold">{subtitle}</span>
        <h2 className="mt-2 text-3xl sm:text-4xl md:text-5xl font-bold text-ink leading-[1.2]">{title}</h2>
      </motion.div>

      {items.length === 0 ? (
        <p className="text-center text-sm text-ink-soft">
          {lang === "ar" ? "لا توجد مشاريع بعد." : "No projects yet."}
        </p>
      ) : (
        <>
          {/* All fields at a glance; a tap jumps to one. */}
          <nav
            aria-label={lang === "ar" ? "المجالات" : "Fields"}
            className="mb-10 md:mb-14 flex flex-wrap justify-center gap-2"
          >
            {fields.map((field) => (
              <a
                key={field.id}
                href={`#${field.id}`}
                className="rounded-3xl border border-brand-300/60 bg-surface/70 px-4 py-2 text-center text-sm font-medium text-ink hover:border-brand-500 hover:text-brand-600 transition"
              >
                {field.name} <span className="ms-1 text-brand-600 tabular-nums">{field.items.length}</span>
              </a>
            ))}
          </nav>
          <div className="space-y-14 md:space-y-20">
            {fields.map((field) => (
              <section key={field.id} id={field.id} aria-labelledby={`${field.id}-name`} className="scroll-mt-32 md:scroll-mt-24">
                <div className="mb-5 md:mb-6 flex items-baseline justify-between gap-4 border-b border-brand-300/60 pb-3">
                  <h3 id={`${field.id}-name`} className="text-xl sm:text-2xl md:text-3xl font-bold text-ink">
                    {field.name}
                  </h3>
                  <span className="shrink-0 text-sm text-ink-soft">{countProjects(field.items.length, lang)}</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">
                  {field.items.map((it) => (
                    <ProjectCard key={it.id} row={it} lang={lang} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function ProjectCard({
  row,
  lang,
}: {
  row: ProjectRow;
  lang: "ar" | "en";
}) {
  const t = lang === "ar" ? row.titleAr : row.titleEn;
  const d = lang === "ar" ? row.descAr : row.descEn;
  const media = parseProjectMedia(row);
  const cover: ProjectMedia | undefined = media[0];
  const hasMedia = Boolean(cover);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxStart, setLightboxStart] = useState(0);

  const openAt = (i: number) => {
    setLightboxStart(i);
    setLightboxOpen(true);
  };

  return (
    <>
      <article
        onClick={() => {
          if (hasMedia) openAt(0);
        }}
        role={hasMedia ? "button" : undefined}
        tabIndex={hasMedia ? 0 : undefined}
        onKeyDown={(e) => {
          if (!hasMedia) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openAt(0);
          }
        }}
        className={`group relative flex flex-col overflow-hidden rounded-3xl border border-brand-300/40 bg-surface/75 backdrop-blur-sm hover:border-brand-500 hover:shadow-[0_24px_60px_-25px_var(--glow)] transition ${hasMedia ? "cursor-pointer" : ""}`}
      >
        {hasMedia && cover && (
          <div className="relative w-full aspect-[16/9] bg-gradient-to-br from-brand-50 via-surface to-brand-100/60 overflow-hidden">
            {cover.type === "video" ? (
              <VideoCover url={cover.url} />
            ) : (
              <MediaImage
                sources={pictures(cover, "card")}
                alt={t}
                className={`absolute inset-0 size-full object-cover ${cover.type === "pdf" ? "object-top" : ""} transition-transform duration-700 group-hover:scale-[1.04]`}
                fallback={<PdfCoverPlaceholder url={cover.url} />}
              />
            )}
            {cover.type === "pdf" && (
              <span className="absolute bottom-3 left-3 rounded-full bg-brand-500 text-on-brand text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 shadow">PDF</span>
            )}
            {media.length > 1 && (
              <span dir="ltr" className="absolute bottom-3 right-3 rounded-full bg-black/55 text-white text-[11px] px-2 py-0.5 backdrop-blur-sm">
                +{media.length - 1}
              </span>
            )}
            {row.year && (
              <span className="absolute top-3 left-3 rounded-full bg-surface/85 backdrop-blur px-2.5 py-1 text-[11px] font-semibold tracking-wide text-brand-600 border border-brand-300/60">
                {row.year}
              </span>
            )}
          </div>
        )}

        {media.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar px-4 pt-3">
            {media.map((m, idx) => (
              <button
                key={`${m.url}-${idx}`}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openAt(idx);
                }}
                aria-label={`Open media ${idx + 1}`}
                className="relative shrink-0 size-14 rounded-lg overflow-hidden border border-brand-300/50 opacity-80 hover:opacity-100 hover:border-brand-500 transition"
              >
                <MediaImage
                  sources={pictures(m, "card")}
                  alt=""
                  className="absolute inset-0 size-full object-cover"
                  fallback={
                    <span className="absolute inset-0 grid place-items-center bg-black text-white text-base">
                      {m.type === "video" ? "▶" : "📄"}
                    </span>
                  }
                />
              </button>
            ))}
          </div>
        )}

        <div className="flex items-start gap-3 md:gap-4 p-4 sm:p-5 md:p-7">
          <div className="flex-1 min-w-0">
            {!hasMedia && row.year && (
              <span className="text-[11px] font-semibold tracking-wide text-brand-600">{row.year}</span>
            )}
            <h4 className={`${hasMedia ? "" : "mt-1"} text-lg sm:text-xl md:text-2xl font-semibold text-ink leading-snug`}>
              {t}
            </h4>
            {d && (
              <p className="mt-1.5 md:mt-2 text-sm md:text-[15px] leading-relaxed text-ink-soft">
                {d}
              </p>
            )}
          </div>
        </div>
      </article>

      <MediaLightbox
        open={lightboxOpen}
        media={media}
        startIndex={lightboxStart}
        title={t}
        onClose={() => setLightboxOpen(false)}
      />
    </>
  );
}
