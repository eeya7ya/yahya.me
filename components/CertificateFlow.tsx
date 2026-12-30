"use client";

// The certificates in a row that never ends, one of them in front. A click on
// another one, the arrow keys, the two buttons or a swipe bring it to the front.

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "framer-motion";
import MediaLightbox from "@/components/MediaLightbox";
import Plate, { plateCss } from "@/components/Plate";
import { parseAchievementMedia } from "@/lib/achievements";
import type { Lang } from "@/lib/i18n";
import type { AchievementRow } from "@/lib/schema";
import { useMouseTilt } from "@/lib/useMouseTilt";
import css from "./CertificateFlow.module.css";

/** So many are drawn on each side of the one in front. */
const SIDE = 4;

const TEXT = {
  en: { all: "Certificates", previous: "Previous certificate", next: "Next certificate", open: "Open" },
  ar: { all: "الشهادات", previous: "الشهادة السابقة", next: "الشهادة التالية", open: "فتح" },
} satisfies Record<Lang, Record<string, string>>;

const wrap = (n: number, length: number) => ((n % length) + length) % length;

export function achievementTitle(row: AchievementRow, lang: Lang) {
  return ((lang === "ar" ? row.titleAr || row.titleEn : row.titleEn || row.titleAr) ?? "").trim();
}

export default function CertificateFlow({
  items,
  lang,
  front,
  onFront,
  arrives = false,
  className = "",
}: {
  items: AchievementRow[];
  lang: Lang;
  /** Which one stands in front. */
  front: number;
  onFront: (index: number) => void;
  /** Flip past a few of them at first. */
  arrives?: boolean;
  className?: string;
}) {
  const t = TEXT[lang];
  const n = items.length;
  const reduce = useReducedMotion();
  const [viewing, setViewing] = useState(false);
  const side = lang === "ar" ? -1 : 1;

  // The place in the row, which keeps counting past the last one, so that the
  // way from the newest to the oldest is one step and not all the way back.
  const place = useMotionValue(arrives && !reduce ? front - Math.min(3, n - 1) : front);
  const goal = useRef(place.get());
  useEffect(() => {
    const ahead = wrap(front - goal.current, n);
    goal.current += ahead > n / 2 ? ahead - n : ahead;
    if (reduce) {
      place.set(goal.current);
      return;
    }
    const run = animate(place, goal.current, { type: "spring", stiffness: 90, damping: 19 });
    return () => run.stop();
  }, [front, n, place, reduce]);

  const step = (by: number) => n > 1 && onFront(wrap(front + by, n));
  const stepRef = useRef(step);
  stepRef.current = step;
  useEffect(() => {
    if (viewing) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      if (e.altKey || e.ctrlKey || e.metaKey || (e.target as Element).closest?.("input, textarea, [role=radiogroup]")) return;
      e.preventDefault();
      stepRef.current((e.key === "ArrowRight" ? 1 : -1) * side);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [viewing, side]);

  // Pulling the row with the mouse or a finger.
  const pull = useRef<{ x: number; from: number; width: number } | null>(null);
  const pulled = useRef(false);
  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    pulled.current = false;
    if (n < 2 || e.button !== 0) return;
    const { clientWidth: w, clientHeight: h } = e.currentTarget;
    pull.current = { x: e.clientX, from: place.get(), width: Math.min(h * 0.8, w * 0.55) };
  };
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pull.current) return;
    const dx = e.clientX - pull.current.x;
    if (!pulled.current) {
      if (Math.abs(dx) < 8) return;
      pulled.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    place.stop();
    place.set(pull.current.from - (dx / pull.current.width) * side);
  };
  const onUp = () => {
    if (!pull.current) return;
    const { from } = pull.current;
    pull.current = null;
    if (!pulled.current) return;
    const now = place.get();
    // A short flick is enough for one step.
    const to = Math.abs(now - from) > 0.15 && Math.round(now) === Math.round(from) ? Math.round(from) + Math.sign(now - from) : Math.round(now);
    goal.current = to;
    if (reduce) place.set(to);
    else animate(place, to, { type: "spring", stiffness: 90, damping: 19 });
    onFront(wrap(to, n));
  };

  const mouse = useMouseTilt();
  const rotateY = useTransform(mouse.x, (v) => v * 7);
  const rotateX = useTransform(mouse.y, (v) => v * -5);

  const shown = items[front];
  return (
    <div role="group" aria-label={t.all} className={`relative ${className}`}>
      <div
        className={css.stage}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onDragStart={(e) => e.preventDefault()}
        onClickCapture={(e) => {
          if (!pulled.current) return;
          pulled.current = false;
          e.stopPropagation();
          e.preventDefault();
        }}
        // A sideways pull is not a swipe to the next slide.
        onTouchEnd={(e) => pulled.current && e.stopPropagation()}
      >
        <motion.div className={css.row} style={{ rotateX, rotateY }}>
          {items.map((item, i) => {
            const ahead = wrap(i - front, n);
            const near = Math.min(ahead, n - ahead) <= SIDE + 1;
            return near ? (
              <Slot key={item.id} item={item} index={i} count={n} place={place} side={side} lang={lang}
                inFront={i === front}
                onPress={() => (i === front ? parseAchievementMedia(item).length > 0 && setViewing(true) : onFront(i))} />
            ) : null;
          })}
        </motion.div>
      </div>

      <MediaLightbox
        open={viewing}
        media={parseAchievementMedia(shown)}
        title={achievementTitle(shown, lang)}
        onClose={() => setViewing(false)}
      />
    </div>
  );
}

function Slot({
  item,
  index,
  count,
  place,
  side,
  lang,
  inFront,
  onPress,
}: {
  item: AchievementRow;
  index: number;
  count: number;
  place: MotionValue<number>;
  side: number;
  lang: Lang;
  inFront: boolean;
  onPress: () => void;
}) {
  const media = parseAchievementMedia(item);
  const title = achievementTitle(item, lang);

  // How far it stands from the front: 0 in front, -1 and 1 beside it.
  const away = useTransform(place, (p) => {
    const ahead = wrap(index - p, count);
    return ahead > count / 2 ? ahead - count : ahead;
  });
  const transform = useTransform(away, (d) => {
    const first = Math.min(Math.abs(d), 1);
    const rest = Math.max(Math.abs(d) - 1, 0);
    const to = Math.sign(d) * side;
    return (
      `translateX(calc(var(--pw) * ${(to * (first * 0.72 + rest * 0.26)).toFixed(4)})) ` +
      `translateZ(calc(var(--pw) * ${(-first * 0.42 - rest * 0.1).toFixed(4)})) ` +
      `rotateY(${(-to * first * 54).toFixed(2)}deg)`
    );
  });
  // Where the row closes, one goes out on one side and comes in on the other.
  const last = Math.min(SIDE, (count - 1) / 2);
  const opacity = useTransform(away, (d) => Math.min(1, Math.max(0, 1 - (Math.abs(d) - last) / 0.45)));
  const veil = useTransform(away, (d) => Math.min(0.8, Math.min(Math.abs(d), 1) * 0.3 + Math.max(Math.abs(d) - 1, 0) * 0.17));

  return (
    <motion.div className={css.slot} style={{ transform, opacity }}>
      <button
        type="button"
        tabIndex={inFront ? 0 : -1}
        aria-label={inFront && media.length > 0 ? `${TEXT[lang].open}: ${title}` : title}
        aria-current={inFront ? "true" : undefined}
        onClick={onPress}
        className={css.press}
      >
        <Plate media={media[0]} title={title} sharp={inFront}>
          {media.length > 1 && inFront && (
            <span dir="ltr" className="absolute bottom-2 right-2 rounded-full bg-black/65 px-2 py-0.5 text-xs text-white">
              +{media.length - 1}
            </span>
          )}
          <motion.span className={plateCss.veil} style={{ opacity: veil }} />
        </Plate>
      </button>
    </motion.div>
  );
}

/** The name of the one in front, between the two buttons. */
export function CertificateName({
  items,
  lang,
  front,
  onFront,
}: {
  items: AchievementRow[];
  lang: Lang;
  front: number;
  onFront: (index: number) => void;
}) {
  const t = TEXT[lang];
  const n = items.length;
  const arrow = (by: number, label: string) => (
    <button
      type="button"
      aria-label={label}
      onClick={() => onFront(wrap(front + by, n))}
      className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-brand-300/60 bg-surface/70 text-brand-600 transition-colors hover:border-brand-500 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
    >
      <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`size-5 rtl:-scale-x-100 ${by < 0 ? "-scale-x-100 rtl:scale-x-100" : ""}`}>
        <path d="m9 5 7 7-7 7" />
      </svg>
    </button>
  );
  return (
    <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-3 px-4 md:gap-6">
      {n > 1 && arrow(-1, t.previous)}
      <div aria-live="polite" className="grid min-w-0 flex-1 items-center text-center">
        {items.map((item, i) => (
          <div key={item.id} className={`[grid-area:1/1] transition-opacity duration-300 ${i === front ? "" : "invisible opacity-0"}`}>
            <p className="text-sm font-semibold tabular-nums text-brand-600">{item.year}</p>
            <h3 className="mt-0.5 text-balance text-lg font-semibold leading-snug text-ink md:text-2xl">{achievementTitle(item, lang)}</h3>
          </div>
        ))}
      </div>
      {n > 1 && arrow(1, t.next)}
    </div>
  );
}
