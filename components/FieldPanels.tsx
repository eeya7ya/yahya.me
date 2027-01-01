"use client";

import { useRef, useState, type PointerEvent } from "react";
import Link from "next/link";
import LinkArrow from "@/components/LinkArrow";
import MediaImage from "@/components/MediaImage";
import { PlateRibbon } from "@/components/Plate";
import type { Lang } from "@/lib/i18n";
import { pictures } from "@/lib/media";
import { countProjects, fieldCover, projectTitle, type Field } from "@/lib/projects";
import { useSize } from "@/lib/useSize";

/**
 * One picture panel per field of work, side by side. The panel under the mouse
 * opens wide, and a click leads to its projects. A finger opens a panel with the
 * first press and goes to its projects with the second. On a phone, or when there
 * are too many to stand side by side, they lie under each other.
 */

const NARROWEST = 76; // a closed panel standing
const GAP = 10;
const OPEN_SHARE = 0.5; // of the row
const OPEN_LEAST = 300;
const LYING = 768; // max-w-3xl

export default function FieldPanels({ fields, lang, page }: { fields: Field[]; lang: Lang; page: string }) {
  const [row, size] = useSize<HTMLDivElement>();
  const [openId, setOpenId] = useState(fields[0].id);
  const width = size?.width ?? 0;
  const closed = fields.length - 1;
  const openWidth = closed ? Math.max(OPEN_LEAST, Math.round(width * OPEN_SHARE)) : width;
  const standing = width >= 560 && openWidth + closed * (NARROWEST + GAP) <= width;

  return (
    <div className="flex flex-1 flex-col px-4 md:px-[4.5rem]">
      {/* Measured here: the panels are narrower when they lie. */}
      <div ref={row} />
      <div
        className={
          standing
            ? "flex min-h-[18rem] max-h-[36rem] flex-1 gap-2.5"
            : "mx-auto flex w-full max-w-3xl flex-1 flex-col gap-2"
        }
      >
        {size &&
          fields.map((field) => (
            <Panel
              key={field.id}
              field={field}
              lang={lang}
              href={`${page}#${field.id}`}
              open={field.id === openId}
              onOpen={() => setOpenId(field.id)}
              standing={standing}
              openWidth={standing ? openWidth : Math.min(width, LYING)}
            />
          ))}
      </div>
    </div>
  );
}

function Panel({
  field,
  lang,
  href,
  open,
  onOpen,
  standing,
  openWidth,
}: {
  field: Field;
  lang: Lang;
  href: string;
  open: boolean;
  onOpen: () => void;
  standing: boolean;
  openWidth: number;
}) {
  // The panels slide while the mouse travels over them, so the one that was
  // pressed may have moved away before the button is let go, and the browser
  // then reports no click. It was meant all the same.
  const clicked = useRef(false);
  const finger = useRef(false);
  const press = (e: PointerEvent<HTMLAnchorElement>) => {
    finger.current = e.pointerType !== "mouse";
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const { currentTarget: link, clientX, clientY } = e;
    clicked.current = false;
    const release = (up: globalThis.PointerEvent) => {
      if (Math.hypot(up.clientX - clientX, up.clientY - clientY) > 12) return;
      setTimeout(() => clicked.current || link.click());
    };
    window.addEventListener("pointerup", release, { once: true });
  };

  const count = countProjects(field.items.length, lang);
  const newestTitle = projectTitle(field.items[field.items.length - 1], lang);
  const cover = fieldCover(field);

  const size = standing
    ? open ? `0 0 ${openWidth}px` : "1 1 0px"
    : open ? "1 0 clamp(8.5rem, 21svh, 13rem)" : "0 0 clamp(2.75rem, 6.7svh, 3.75rem)";

  return (
    <Link
      href={href}
      prefetch
      draggable={false}
      aria-label={`${field.name}, ${count}`}
      onPointerEnter={(e) => e.pointerType === "mouse" && onOpen()}
      onFocus={(e) => e.currentTarget.matches(":focus-visible") && onOpen()}
      // Not earlier than the click: the panels would move away under the finger.
      onClick={(e) => {
        clicked.current = true;
        if (finger.current && !open) e.preventDefault();
        finger.current = false;
        onOpen();
      }}
      onPointerDown={press}
      style={{ flex: size }}
      className="group relative block min-w-0 overflow-hidden rounded-2xl bg-deep text-white transition-[flex] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
    >
      {/* As wide as an open panel from the start: opening uncovers the picture instead of stretching it. */}
      {cover && (
        <span className={`absolute inset-y-0 left-1/2 -translate-x-1/2 transition-[filter] duration-500 ${open ? "" : "blur-[3px]"}`}
          style={{ width: openWidth }}>
          <MediaImage
            sources={pictures(cover, "card")}
            alt=""
            className={`size-full bg-white object-cover ${cover.type === "pdf" ? "object-top" : ""}`}
          />
        </span>
      )}
      {!cover && <PlateRibbon className="absolute inset-x-0 top-[12%] h-3/5 w-full" />}
      <span
        className={`absolute inset-0 bg-deep transition-opacity duration-500 ${open ? "opacity-0" : "opacity-80"}`}
      />

      {/* Closed: the name alone, standing or lying. */}
      <span
        className={`absolute flex transition-opacity duration-300 ${open ? "opacity-0" : "opacity-100 delay-150"} ${
          standing
            ? "inset-0 items-end justify-center pb-5 pt-5"
            : "inset-0 items-center justify-between gap-4 px-5"
        }`}
      >
        <span
          dir="auto"
          className={`font-semibold leading-tight ${
            standing ? "max-h-full rotate-180 text-lg [writing-mode:vertical-rl]" : "min-w-0 line-clamp-2 text-[15px] sm:text-base"
          }`}
        >
          {field.name}
        </span>
        {!standing && (
          <span className="flex shrink-0 items-center gap-2.5 text-sm tabular-nums">
            {field.items.length}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" className="size-4">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </span>
        )}
      </span>

      {/* Open: the name, how many, and the newest one. */}
      <span
        className={`absolute bottom-0 start-0 bg-gradient-to-t from-deep from-55% to-transparent px-5 pb-4 pt-14 text-start transition-opacity duration-300 md:px-6 md:pb-5 ${
          open ? "opacity-100 delay-150" : "opacity-0"
        }`}
        style={{ width: openWidth }}
      >
        <span className="block text-balance text-xl font-bold leading-tight md:text-3xl">{field.name}</span>
        <span className="mt-1.5 flex items-center justify-between gap-4 text-sm md:text-base">
          <span className="min-w-0 truncate">
            {count}
            {field.items.length > 1 && (lang === "ar" ? `، أحدثها: ${newestTitle}` : `, newest: ${newestTitle}`)}
          </span>
          <span className="shrink-0 transition-transform group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1">
            <LinkArrow className="size-5" />
          </span>
        </span>
      </span>
    </Link>
  );
}
