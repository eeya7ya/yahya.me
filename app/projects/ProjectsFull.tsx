"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Description from "@/components/Description";
import { useLang } from "@/components/LangProvider";
import MediaImage from "@/components/MediaImage";
import MediaLightbox from "@/components/MediaLightbox";
import PageTitle from "@/components/PageTitle";
import TiltPlate from "@/components/TiltPlate";
import type { Lang } from "@/lib/i18n";
import { pictures, type MediaItem } from "@/lib/media";
import { byField, fieldCover, parseProjectMedia, projectTitle, type Field } from "@/lib/projects";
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
  const [fieldId, setFieldId] = useState(fields[0]?.id ?? "");
  const field = fields.find((f) => f.id === fieldId) ?? fields[0];

  // The address names the open field: /projects#teaching
  const [address, setAddress] = useState("");
  useBeforePaint(() => {
    const read = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id) return;
      setAddress(id);
      setFieldId(id);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  // A field with fewer projects must not pull the page up under the mouse.
  const page = useRef<HTMLElement>(null);
  const [floor, setFloor] = useState(0);
  const pick = (id: string) => {
    if (page.current) setFloor(window.innerHeight - page.current.getBoundingClientRect().top);
    setFieldId(id);
    window.history.replaceState(null, "", `#${id}`);
  };

  return (
    <section ref={page} style={{ minHeight: floor || undefined }} className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:px-10 md:py-14">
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
          <Showcase key={address} field={field} lang={lang} />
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
      className={`group relative h-18 min-w-0 flex-[1_1_9.5rem] cursor-pointer overflow-hidden rounded-2xl bg-deep text-start text-white transition-shadow focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-600 md:h-24 md:flex-[1_1_30%] xl:flex-[1_1_8.5rem] ${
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
        <span dir="auto" className="line-clamp-3 min-w-0 text-sm font-semibold leading-tight md:line-clamp-4 md:text-base xl:text-[15px]">{field.name}</span>
        <span className="shrink-0 text-sm tabular-nums">{field.items.length}</span>
      </span>
    </button>
  );
}

const CALM = "duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";

/** The projects of one field by name; the open one shows its picture and text. */
function Showcase({ field, lang }: { field: Field; lang: Lang }) {
  const rows = [...field.items].reverse(); // the newest first
  const [openId, setOpenId] = useState(rows[0].id);
  const [viewer, setViewer] = useState<{ row: ProjectRow; start: number } | null>(null);
  // The file that shows, for a project with several.
  const [files, setFiles] = useState<Record<number, number>>({});
  const wanted = rows.find((r) => r.id === openId) ?? rows[0];
  // On a slow line the text does not wait for long, and the picture before it stays.
  const shown = useLoaded(wanted, 6000);
  const ready = useLoaded(wanted, 500);
  const open = rows.includes(ready) ? ready : wanted;

  const picture = (row: ProjectRow, lazy = false) => (
    <Picture
      row={row}
      lang={lang}
      at={files[row.id] ?? 0}
      onPick={(i) => setFiles({ ...files, [row.id]: i })}
      onView={(start) => setViewer({ row, start })}
      lazy={lazy}
    />
  );

  return (
    // The names stay where they are while a text closes above them: no scroll anchoring.
    <div className="mt-8 [overflow-anchor:none] md:mt-12 lg:grid lg:grid-cols-[1.35fr_1fr] lg:gap-14">
      {/* On a wide screen the picture stands beside the names. */}
      <div className="hidden lg:block">
        <div className="sticky top-24 grid">
          <AnimatePresence initial={false}>
            <motion.div
              key={shown.id}
              className="min-w-0 [grid-area:1/1]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.3 } }}
              exit={{ opacity: 0, pointerEvents: "none", transition: { duration: 0.2, delay: 0.1 } }}
            >
              {picture(shown)}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <ul className="border-t border-brand-300/50">
        {rows.map((row) => (
          <Entry
            key={row.id}
            row={row}
            lang={lang}
            open={row.id === open.id}
            wanted={row.id === wanted.id}
            onOpen={() => setOpenId(row.id)}
            onView={() => setViewer({ row, start: files[row.id] ?? 0 })}
            file={parseProjectMedia(row)[files[row.id] ?? 0]}
            picture={picture}
          />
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

const firstPicture = (row: ProjectRow) => {
  const first = parseProjectMedia(row)[0];
  return first && pictures(first, "card")[0];
};

/** Fetches the picture of a project before it is asked for. */
function fetchPicture(row: ProjectRow) {
  const src = firstPicture(row);
  if (src) new Image().src = src;
}

/** Follows `row` once its picture is there, or after `patience` milliseconds. */
function useLoaded(row: ProjectRow, patience: number): ProjectRow {
  const [shown, setShown] = useState(row);
  useEffect(() => {
    let wanted = true;
    const show = () => wanted && setShown(row);
    const src = firstPicture(row);
    const img = new Image();
    if (src) img.src = src;
    if (src) img.decode().then(show, show);
    else show();
    const late = setTimeout(show, patience);
    return () => {
      wanted = false;
      clearTimeout(late);
    };
  }, [row, patience]);
  return shown.id === row.id ? row : shown;
}

/** While the texts open and close, keeps a name from sliding away under the header. */
function keepInView(name: HTMLElement) {
  const end = performance.now() + 600;
  const look = () => {
    const header = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
    const hidden = name.getBoundingClientRect().top - header;
    if (hidden < 0) window.scrollBy({ top: hidden, behavior: "instant" });
    if (performance.now() < end) requestAnimationFrame(look);
  };
  look();
}

function Entry({
  row,
  lang,
  open,
  wanted,
  file,
  picture,
  onOpen,
  onView,
}: {
  row: ProjectRow;
  lang: Lang;
  open: boolean;
  /** Pressed, and open as soon as its picture is there. */
  wanted: boolean;
  /** The file that shows. */
  file: MediaItem | undefined;
  picture: (row: ProjectRow, lazy: boolean) => ReactNode;
  onOpen: () => void;
  onView: () => void;
}) {
  const name = useRef<HTMLButtonElement>(null);
  const pressed = useRef(false);
  useEffect(() => {
    if (open && pressed.current && name.current) keepInView(name.current);
    pressed.current = false;
  }, [open]);
  // Once open, its picture stays: the text closes without a jump.
  const [seen, setSeen] = useState(open);
  if (open && !seen) setSeen(true);
  const text = (lang === "ar" ? row.descAr || row.descEn : row.descEn || row.descAr) ?? "";
  return (
    <li className="border-b border-brand-300/50">
      <h3>
        <button
          ref={name}
          type="button"
          onPointerEnter={() => fetchPicture(row)}
          onFocus={() => fetchPicture(row)}
          onClick={() => {
            pressed.current = true;
            onOpen();
          }}
          aria-expanded={open}
          className={`flex min-h-14 w-full cursor-pointer items-baseline justify-between gap-4 py-3.5 text-start transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${
            wanted ? "text-ink" : "text-ink-soft hover:text-brand-600"
          }`}
        >
          <span
            dir="auto"
            className={`min-w-0 text-balance leading-snug transition-[font-size] ${CALM} ${open ? "text-xl font-bold md:text-2xl" : "text-lg font-medium"}`}
          >
            {projectTitle(row, lang)}
          </span>
          {row.year && <span dir="ltr" className={`shrink-0 text-sm tabular-nums ${open ? "font-semibold text-brand-600" : ""}`}>{row.year}</span>}
        </button>
      </h3>
      <div
        inert={!open}
        className={`grid transition-[grid-template-rows,opacity] ${CALM} ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="pb-6">
            <div className="pb-5 lg:hidden">{picture(row, !seen)}</div>
            <Description text={text} />
            {file && (
              <button
                type="button"
                onClick={onView}
                className="mt-5 inline-flex min-h-11 cursor-pointer items-center rounded-full bg-brand-500 px-5 text-sm font-semibold text-on-brand transition-colors hover:bg-brand-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
              >
                {openLabel(file, lang)}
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

/**
 * The picture of a project as a plate. With several files, all of them lie in
 * one place and the small pictures under it choose the one that shows.
 */
function Picture({
  row,
  lang,
  at,
  onPick,
  onView,
  lazy,
}: {
  row: ProjectRow;
  lang: Lang;
  at: number;
  onPick: (index: number) => void;
  onView: (index: number) => void;
  lazy: boolean;
}) {
  const media = parseProjectMedia(row);
  const title = projectTitle(row, lang);
  if (lazy) return null;
  if (media.length === 0) return <TiltPlate media={undefined} title={title} lang={lang} fade={false} />;
  return (
    <div>
      <div className="grid items-center">
        {media.map((m, i) => (
          <div
            key={m.url}
            inert={i !== at}
            className={`min-w-0 transition-opacity duration-300 [grid-area:1/1] ${i === at ? "" : "opacity-0"}`}
          >
            <TiltPlate
              media={m}
              title={title}
              lang={lang}
              // Room for the small pictures on the same screen.
              maxHeight={media.length > 1 ? "46svh" : undefined}
              fade={false}
              label={`${openLabel(m, lang)}: ${title}`}
              onClick={() => onView(i)}
            />
          </div>
        ))}
      </div>
      {media.length > 1 && (
        <ul className="mt-5 flex flex-wrap justify-center gap-2.5">
          {media.map((m, i) => (
            <li key={m.url}>
              <button
                type="button"
                onClick={() => onPick(i)}
                aria-pressed={i === at}
                aria-label={lang === "ar" ? `اعرض الملف ${i + 1}` : `Show file ${i + 1}`}
                className={`block h-16 cursor-pointer overflow-hidden rounded-md transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${
                  i === at ? "ring-3 ring-brand-500" : "ring-1 ring-ink/15 hover:ring-2 hover:ring-brand-500"
                }`}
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
