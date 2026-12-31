"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { flushSync } from "react-dom";
import Description from "@/components/Description";
import { useLang } from "@/components/LangProvider";
import MediaImage from "@/components/MediaImage";
import MediaLightbox from "@/components/MediaLightbox";
import PageTitle from "@/components/PageTitle";
import TiltPlate from "@/components/TiltPlate";
import type { Lang } from "@/lib/i18n";
import { pictures, type MediaItem } from "@/lib/media";
import { byField, fieldCover, largestField, parseProjectMedia, projectTitle, type Field } from "@/lib/projects";
import type { ProjectRow } from "@/lib/schema";
import type { SiteContent } from "@/lib/settings";

const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

export default function ProjectsFull({
  content,
  items,
}: {
  content: SiteContent;
  items: ProjectRow[];
}) {
  const lang = useLang();
  const p = content.projects;
  const fields = byField(items, lang);
  const [fieldId, setFieldId] = useState(() => (fields.length > 0 ? largestField(fields).id : ""));
  const field = fields.find((f) => f.id === fieldId) ?? fields[0];

  // The address names the open field: /projects#teaching
  useBeforePaint(() => {
    const read = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (id) setFieldId(id);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const pick = (id: string) => {
    setFieldId(id);
    window.history.replaceState(null, "", `#${id}`);
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:px-10 md:py-14">
      <PageTitle title={lang === "ar" ? p.titleAr : p.titleEn} subtitle={lang === "ar" ? p.subtitleAr : p.subtitleEn} />

      {!field ? (
        <p className="mt-10 text-center text-sm text-ink-soft">
          {lang === "ar" ? "لا توجد مشاريع بعد." : "No projects yet."}
        </p>
      ) : (
        <>
          <nav aria-label={lang === "ar" ? "المجالات" : "Fields"} className="mt-7 flex flex-wrap gap-2 md:mt-9 md:gap-2.5">
            {fields.map((f) => (
              <FieldButton key={f.id} field={f} current={f === field} onClick={() => pick(f.id)} />
            ))}
          </nav>
          <Showcase key={field.id} field={field} lang={lang} />
        </>
      )}
    </section>
  );
}

function FieldButton({ field, current, onClick }: { field: Field; current: boolean; onClick: () => void }) {
  const cover = fieldCover(field);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={current}
      className={`group relative h-16 min-w-0 flex-[1_1_9.5rem] cursor-pointer overflow-hidden rounded-2xl bg-deep text-start text-white transition-shadow focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-600 md:h-24 md:flex-[1_1_11rem] ${
        current ? "ring-3 ring-brand-500" : ""
      }`}
    >
      {cover && (
        <MediaImage sources={pictures(cover, "card")} alt="" className="absolute inset-0 size-full object-cover object-top" />
      )}
      {/* Dark enough under the name for any picture; its top shows through. */}
      <span className="absolute inset-0 bg-gradient-to-t from-deep from-45% to-deep/55" />
      <span className={`absolute inset-0 bg-deep transition-opacity duration-300 ${current ? "opacity-0" : "opacity-45 group-hover:opacity-0"}`} />
      <span className="absolute inset-0 flex items-end justify-between gap-2 px-3.5 pb-2.5 md:px-4 md:pb-3.5">
        <span dir="auto" className="line-clamp-2 min-w-0 text-sm font-semibold leading-tight md:line-clamp-3 md:text-base">{field.name}</span>
        <span className="shrink-0 text-sm tabular-nums">{field.items.length}</span>
      </span>
    </button>
  );
}

/** The projects of one field by name; the open one shows its picture and text. */
function Showcase({ field, lang }: { field: Field; lang: Lang }) {
  const rows = [...field.items].reverse(); // the newest first
  const [openId, setOpenId] = useState(rows[0].id);
  const [viewer, setViewer] = useState<{ row: ProjectRow; start: number } | null>(null);
  const open = rows.find((r) => r.id === openId) ?? rows[0];
  const view = (row: ProjectRow, start = 0) => parseProjectMedia(row).length > 0 && setViewer({ row, start });

  return (
    <div className="mt-8 md:mt-12 lg:grid lg:grid-cols-[1.35fr_1fr] lg:gap-14">
      {/* On a wide screen the picture stands beside the names. */}
      <div className="hidden lg:block">
        <div className="sticky top-24">
          <Picture row={open} lang={lang} onView={(start) => view(open, start)} />
        </div>
      </div>

      <ul className="border-t border-brand-300/50">
        {rows.map((row) => (
          <Entry key={row.id} row={row} lang={lang} open={row === open} onOpen={() => setOpenId(row.id)} onView={(start) => view(row, start)} />
        ))}
      </ul>

      <MediaLightbox
        open={viewer !== null}
        media={viewer ? parseProjectMedia(viewer.row) : []}
        startIndex={viewer?.start}
        title={viewer ? projectTitle(viewer.row, lang) : undefined}
        onClose={() => setViewer(null)}
      />
    </div>
  );
}

function Entry({
  row,
  lang,
  open,
  onOpen,
  onView,
}: {
  row: ProjectRow;
  lang: Lang;
  open: boolean;
  onOpen: () => void;
  onView: (start: number) => void;
}) {
  const media = parseProjectMedia(row);
  const text = (lang === "ar" ? row.descAr || row.descEn : row.descEn || row.descAr) ?? "";
  return (
    <li className="border-b border-brand-300/50">
      <h3>
        <button
          type="button"
          onClick={(e) => {
            // The one that closes above must not pull this name away.
            const name = e.currentTarget;
            const before = name.getBoundingClientRect().top;
            flushSync(onOpen);
            window.scrollBy({ top: name.getBoundingClientRect().top - before, behavior: "instant" });
          }}
          aria-expanded={open}
          className={`flex min-h-14 w-full cursor-pointer items-baseline justify-between gap-4 py-3.5 text-start transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${
            open ? "text-ink" : "text-ink-soft hover:text-brand-600"
          }`}
        >
          <span dir="auto" className={`min-w-0 text-balance leading-snug ${open ? "text-xl font-bold md:text-2xl" : "text-lg font-medium"}`}>
            {projectTitle(row, lang)}
          </span>
          {row.year && <span dir="ltr" className={`shrink-0 text-sm tabular-nums ${open ? "font-semibold text-brand-600" : ""}`}>{row.year}</span>}
        </button>
      </h3>
      <div
        inert={!open}
        className={`grid ${
          open
            ? "grid-rows-[1fr] opacity-100 transition-[grid-template-rows,opacity] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="pb-6">
            <div className="pb-5 lg:hidden">
              <Picture row={row} lang={lang} onView={onView} lazy={!open} />
            </div>
            <Description text={text} />
            {media.length > 0 && (
              <button
                type="button"
                onClick={() => onView(0)}
                className="mt-5 inline-flex min-h-11 cursor-pointer items-center rounded-full bg-brand-500 px-5 text-sm font-semibold text-on-brand transition-colors hover:bg-brand-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
              >
                {openLabel(media[0], lang)}
              </button>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}

function openLabel(media: MediaItem, lang: Lang) {
  if (media.type === "pdf") return lang === "ar" ? "افتح الملف" : "Open the document";
  if (media.type === "video") return lang === "ar" ? "شاهد الفيديو" : "Watch the video";
  return lang === "ar" ? "كبّر الصورة" : "Enlarge the picture";
}

/** The picture of a project as a plate, and its other files under it. */
function Picture({ row, lang, onView, lazy = false }: { row: ProjectRow; lang: Lang; onView: (start: number) => void; lazy?: boolean }) {
  const media = parseProjectMedia(row);
  const title = projectTitle(row, lang);
  return (
    <div>
      {!lazy && (
        <TiltPlate
          key={row.id}
          media={media[0]}
          title={title}
          lang={lang}
          label={media.length > 0 ? `${openLabel(media[0], lang)}: ${title}` : undefined}
          onClick={media.length > 0 ? () => onView(0) : undefined}
        />
      )}
      {media.length > 1 && (
        <ul className="mt-5 flex flex-wrap justify-center gap-2.5">
          {media.map((m, i) => (
            <li key={m.url}>
              <button
                type="button"
                onClick={() => onView(i)}
                aria-label={`${openLabel(m, lang)} ${i + 1}`}
                className="block h-16 cursor-pointer overflow-hidden rounded-md ring-1 ring-ink/15 transition-shadow hover:ring-2 hover:ring-brand-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
              >
                <MediaImage
                  sources={pictures(m, "card")}
                  alt=""
                  className="h-full w-auto bg-white"
                  fallback={<span className="grid h-full w-20 place-items-center bg-deep text-sm text-white">{i + 1}</span>}
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
