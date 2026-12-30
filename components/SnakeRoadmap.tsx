"use client";

// The roadmap as a snake that grows along the career: thin and pale at the first
// stop, wide and strong at the last. SnakeAcross runs over the width of a slide;
// SnakeDown runs down the page, for phones and for the full roadmap page.

import { useId, useLayoutEffect, useRef, useState } from "react";
import { animate, motion, useReducedMotion } from "framer-motion";
import type { Lang } from "@/lib/i18n";
import type { RoadmapRow } from "@/lib/schema";
import { snake, type Point, type Snake } from "@/lib/snake";

const DRAW_SECONDS = 1.8;

type Stop = { x: number; y: number };
type Drawing = Snake & { width: number; height: number; thickest: number; stops: Stop[]; first: number };

function text(it: RoadmapRow, lang: Lang) {
  const title = lang === "ar" ? it.titleAr : it.titleEn;
  return {
    // A "|" or "-" between two parts stays at the end of a line.
    title: title.trim().replace(/ (?=[|-] )/g, "\u00a0"),
    desc: lang === "ar" ? it.descAr : it.descEn,
  };
}

/* ---------------- Across the slide ---------------- */

const FIRST_STOP = 0.11; // of the width
const LAST_STOP = 0.83; // leaves room for the slide rail
const FROM_EDGE = 130; // the first text is centred on its stop and needs this
const TIGHTEST = 125; // between two stops, while they all fit on the slide
const RELAXED = 180; // between two stops, once the snake is longer than the slide
const ABOVE = 36; // from a stop to the text over it
const BELOW = 36;
const FLATTEST = 90;
const RAIL = 100; // the slide rail reaches this far below the middle of the slide
const RAIL_SIDE = 170; // and this far in from its side

export function fitsAcross(width: number, height: number): boolean {
  return width >= 700 && height >= 600;
}

/** Where the stops go, and how long the snake is. Longer than the slide: it scrolls. */
function spread(width: number, count: number) {
  const first = Math.max(FROM_EDGE, width * FIRST_STOP);
  const share = (width * LAST_STOP - first) / Math.max(1, count - 1);
  const gap = share < TIGHTEST ? RELAXED : Math.min(share, width * 0.26);
  const long = gap * (count - 1);
  const start = Math.max(first, (width - long) / 2 - width * 0.03);
  const length = Math.max(width, start + long + width * (1 - LAST_STOP));
  return {
    gap,
    start,
    length,
    // Neighbours sit on opposite sides of the snake, so a text may take two gaps,
    // but the first and the last one must also fit beside the edge.
    label: (i: number) =>
      Math.min(
        340,
        2 * gap - 32,
        i === 0 ? 2 * start - 20 : Infinity,
        i === count - 1 ? 2 * (length - start - long) - 20 : Infinity,
      ),
  };
}

export function SnakeAcross({
  items,
  lang,
  width,
  slideHeight,
}: {
  items: RoadmapRow[];
  lang: Lang;
  width: number;
  slideHeight: number;
}) {
  const rtl = lang === "ar";
  const frame = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [drawing, setDrawing] = useState<(Drawing & { needed: number }) | null>(null);
  const [more, setMore] = useState({ left: false, right: false });
  const reduce = useReducedMotion();

  const { gap, start, length, label } = spread(width, items.length);
  const scrolls = length > width + 1;
  const seconds = DRAW_SECONDS * Math.min(2.5, length / width);
  // The last stop is always a low one: its text stays clear of the slide rail.
  const isHigh = (i: number) => (items.length - 1 - i) % 2 === 1;

  useLayoutEffect(() => {
    const box = frame.current;
    if (!box) return;
    const labels = Array.from(box.querySelectorAll<HTMLElement>("[data-label]"));
    const high = (i: number) => (labels.length - 1 - i) % 2 === 1;
    const update = () => {
      const tallest = (side: boolean) =>
        Math.max(0, ...labels.filter((_, i) => high(i) === side).map((l) => l.offsetHeight));
      const needed = tallest(true) + ABOVE + FLATTEST + BELOW + tallest(false);
      const height = Math.max(box.clientHeight, needed);
      const top = tallest(true) + ABOVE;
      const room = height - tallest(false) - BELOW - top;
      const swing = Math.min(room, gap * 0.85, 300);
      const thickest = Math.min(42, width * 0.03, swing * 0.2);
      // In the middle of its room, or lower where it would run into the rail.
      const underRail = slideHeight / 2 + RAIL + thickest / 2 - box.offsetTop;
      const lower = Math.min(top + room, Math.max(top + (room + swing) / 2, underRail));
      const upper = lower - swing;

      const mirror = (x: number) => (rtl ? length - x : x);
      const stops = labels.map((_, i) => ({ x: mirror(start + gap * i), y: high(i) ? upper : lower }));
      const points: Point[] = [
        { x: mirror(-40), y: high(0) ? upper + swing * 0.55 : lower - swing * 0.55, heading: "h" },
        ...stops.map((s) => ({ ...s, heading: "h" as const })),
        { x: mirror(length + 40), y: lower + 26, heading: "h" },
      ];
      setDrawing({ ...snake(points, thickest / 4, thickest), width: length, height, thickest, stops, first: 1, needed });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(box);
    labels.forEach((l) => observer.observe(l));
    return () => observer.disconnect();
  }, [width, slideHeight, rtl, items, gap, start, length]);

  // A snake longer than the slide: follow its head while it is drawn, and come to
  // rest at the latest stop.
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const look = () => {
      const left = el.scrollLeft;
      const next = { left: left > 4, right: left < el.scrollWidth - el.clientWidth - 4 };
      setMore((now) => (now.left === next.left && now.right === next.right ? now : next));
    };
    const follow = (progress: number) => {
      const seen = Math.min(Math.max(progress * length - width * 0.75, 0), length - width);
      el.scrollLeft = rtl ? length - width - seen : seen;
    };
    look();
    if (!scrolls) return;
    el.addEventListener("scroll", look, { passive: true });
    let stop = () => {};
    if (reduce) follow(1.5);
    else {
      follow(0);
      const run = animate(0, 1.1, { duration: seconds * 1.1, ease: "linear", onUpdate: follow });
      stop = () => run.stop();
    }
    const taken = ["pointerdown", "wheel", "keydown"] as const;
    taken.forEach((e) => window.addEventListener(e, stop, { passive: true }));
    look();
    return () => {
      stop();
      el.removeEventListener("scroll", look);
      taken.forEach((e) => window.removeEventListener(e, stop));
    };
  }, [scrolls, length, width, rtl, reduce, seconds]);

  const middle = drawing ? drawing.stops.reduce((sum, s) => sum + s.y, 0) / Math.max(1, drawing.stops.length) : 0;
  // Fades out where it goes on, and before it reaches the slide rail.
  const hidden = (side: "left" | "right") => (more[side] && (side === "right") !== rtl ? RAIL_SIDE : 0);
  const clear = (side: "left" | "right") => (more[side] ? hidden(side) + 130 : 0);
  const mask = `linear-gradient(to right, transparent ${hidden("left")}px, #000 ${clear("left")}px, #000 calc(100% - ${clear("right")}px), transparent calc(100% - ${hidden("right")}px))`;

  return (
    <div ref={frame} className="relative flex-1" style={{ minHeight: drawing?.needed }}>
      <div
        ref={scroller}
        dir="ltr"
        className="no-scrollbar absolute inset-0 overflow-x-auto overflow-y-hidden"
        style={more.left || more.right ? { maskImage: mask, WebkitMaskImage: mask } : undefined}
      >
        <div className="relative h-full overflow-hidden" style={{ width: length }}>
          {drawing && <SnakeDrawing drawing={drawing} rtl={rtl} seconds={seconds} />}
          <ol dir={rtl ? "rtl" : "ltr"}>
            {items.map((it, i) => {
              const { title } = text(it, lang);
              const stop = drawing?.stops[i];
              const high = isHigh(i);
              return (
                <li key={it.id} className="absolute" style={{ left: stop?.x ?? 0, top: stop?.y ?? 0 }}>
                  <motion.div
                    initial={reduce ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5, delay: (i / items.length) * seconds }}
                  >
                    <div
                      data-label
                      className="absolute left-0 -translate-x-1/2 text-center"
                      style={{ width: label(i), [high ? "bottom" : "top"]: high ? ABOVE : BELOW }}
                    >
                      <span className="block text-sm font-semibold text-[var(--color-orange-600)]">{it.year}</span>
                      <h3 className="mt-0.5 text-balance break-words text-lg lg:text-xl short:text-lg font-semibold leading-snug text-[var(--color-ink)]">
                        {title}
                      </h3>
                    </div>
                  </motion.div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {(["left", "right"] as const).map((side) =>
        more[side] ? (
          <button
            key={side}
            type="button"
            onClick={() => scroller.current?.scrollBy({ left: (side === "left" ? -0.6 : 0.6) * width, behavior: reduce ? "auto" : "smooth" })}
            aria-label={(side === "left") !== rtl ? EARLIER[lang] : LATER[lang]}
            className="absolute z-10 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-[var(--color-orange-300)]/60 bg-white text-[var(--color-orange-600)] shadow-md transition hover:bg-[var(--color-orange-50)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-orange-500)]/60"
            style={{ top: middle, [side]: (side === "right") !== rtl ? RAIL_SIDE + 6 : 24 }}
          >
            <svg aria-hidden viewBox="0 0 16 16" className={`size-5 ${side === "left" ? "rotate-180" : ""}`}>
              <path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        ) : null,
      )}
    </div>
  );
}

const EARLIER: Record<Lang, string> = { en: "Earlier stops", ar: "المحطات السابقة" };
const LATER: Record<Lang, string> = { en: "Later stops", ar: "المحطات التالية" };

/* ---------------- Down the page ---------------- */

const EDGE = 30; // how close the snake comes to the side of a phone

export function SnakeDown({
  items,
  lang,
  brief = false,
}: {
  items: RoadmapRow[];
  lang: Lang;
  /** Only year and title, in one column. */
  brief?: boolean;
}) {
  const rtl = lang === "ar";
  const frame = useRef<HTMLDivElement>(null);
  const [drawing, setDrawing] = useState<Drawing | null>(null);
  const reduce = useReducedMotion();

  useLayoutEffect(() => {
    const box = frame.current;
    if (!box) return;
    const update = () => setDrawing(drawDown(box, rtl));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(box);
    return () => observer.disconnect();
  }, [rtl, brief, items]);

  // On a wide page the texts take turns on both sides of the snake.
  const sides = brief ? ["", ""] : ["snake-end", "snake-start"];

  return (
    <div ref={frame} className="relative overflow-x-clip">
      {drawing && <SnakeDrawing drawing={drawing} rtl={rtl} down />}
      <ol className={`mx-auto max-w-6xl pt-14 pb-[5.5rem] ${brief ? "" : "lg:pt-28 lg:pb-32"}`}>
        {items.map((it, i) => {
          const { title, desc } = text(it, lang);
          return (
            <li key={it.id} className={`snake-row relative ps-[8.5rem] pe-5 pb-12 last:pb-0 ${sides[i % 2]}`}>
              <span aria-hidden data-stop className="absolute top-2.5 start-[6.25rem] size-0" />
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: 0.1 }}
                className="break-words text-start"
              >
                <span className="block text-sm font-semibold text-[var(--color-orange-600)]">{it.year}</span>
                <h3 className="mt-0.5 text-balance text-lg md:text-xl font-semibold leading-snug text-[var(--color-ink)]">
                  {title}
                </h3>
                {!brief && desc && (
                  <p className="pt-2 text-sm leading-relaxed text-[var(--color-ink-soft)]">{desc}</p>
                )}
              </motion.div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function drawDown(box: HTMLElement, rtl: boolean): Drawing | null {
  const width = box.offsetWidth;
  const height = box.offsetHeight;
  // offsetLeft/offsetTop, so that the texts sliding in do not bend the snake.
  const stops = Array.from(box.querySelectorAll<HTMLElement>("[data-stop]")).map((dot) => {
    const row = dot.offsetParent as HTMLElement;
    return { x: row.offsetLeft + dot.offsetLeft, y: row.offsetTop + dot.offsetTop };
  });
  if (!stops.length) return null;

  const xs = stops.map((s) => s.x);
  const bothSides = Math.max(...xs) - Math.min(...xs) > 1;
  const [near, far] = bothSides
    ? [Math.min(...xs), Math.max(...xs)]
    : [rtl ? width - EDGE : EDGE, xs[0]];
  const other = (x: number) => (Math.abs(x - near) < 1 ? far : near);

  const points: Point[] = [
    { x: rtl ? width + 30 : -30, y: stops[0].y - (bothSides ? 70 : 52), heading: "h" },
    { ...stops[0], heading: "v" },
  ];
  // From side to side: once or twice, and more often past a long text.
  const swing = (from: Stop, to: Stop, least: number) => {
    const wanted = (to.y - from.y) / (bothSides ? 190 : 120);
    const crossings = least + 2 * Math.max(0, Math.floor((wanted - least) / 2));
    let x = from.x;
    for (let k = 1; k < crossings; k++) {
      x = other(x);
      points.push({ x, y: from.y + ((to.y - from.y) * k) / crossings, heading: "v" });
    }
    points.push({ ...to, heading: "v" });
  };
  for (let i = 1; i < stops.length; i++) {
    const [from, to] = [stops[i - 1], stops[i]];
    swing(from, to, Math.abs(from.x - to.x) > 1 ? 1 : 2);
  }
  // Down past the last text, then out under it over the width of the page.
  const last = stops[stops.length - 1];
  const end = height - 24;
  swing(last, { x: other(last.x), y: end - (bothSides ? 120 : 78) }, 1);
  points.push({ x: rtl ? -30 : width + 30, y: end, heading: "h" });

  const thickest = bothSides ? 40 : 26;
  const shape = snake(points, thickest / 4, thickest);
  const progress = stops.map((s) => shape.progress[points.findIndex((p) => p.x === s.x && p.y === s.y)]);
  return { ...shape, progress, width, height, thickest, stops, first: 0 };
}

/* ---------------- The snake itself ---------------- */

function SnakeDrawing({
  drawing,
  rtl,
  down = false,
  seconds = DRAW_SECONDS,
}: {
  drawing: Drawing;
  rtl: boolean;
  down?: boolean;
  seconds?: number;
}) {
  const { body, spine, progress, width, height, thickest, stops, first } = drawing;
  const reduce = useReducedMotion();
  const id = useId().replace(/:/g, "");
  const along = down
    ? { x1: 0, y1: 0, x2: 0, y2: height }
    : { x1: rtl ? width : 0, y1: 0, x2: rtl ? 0 : width, y2: 0 };

  return (
    <svg
      aria-hidden
      width={width}
      height={height}
      className="pointer-events-none absolute left-0 top-0 overflow-visible"
    >
      <defs>
        <linearGradient id={`${id}-skin`} gradientUnits="userSpaceOnUse" {...along}>
          <stop stopColor="#ffd7a6" />
          <stop offset="0.55" stopColor="#f79a3e" />
          <stop offset="1" stopColor="#e0721a" />
        </linearGradient>
        <mask id={`${id}-drawn`} maskUnits="userSpaceOnUse" x={-60} y={-60} width={width + 120} height={height + 120}>
          <motion.path
            d={spine}
            fill="none"
            stroke="#fff"
            strokeWidth={thickest + 6}
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: seconds, ease: "linear" }}
          />
        </mask>
      </defs>
      <path d={body} fill={`url(#${id}-skin)`} mask={`url(#${id}-drawn)`} />
      {stops.map((stop, i) => {
        const along = progress[i + first];
        const r = thickest * (0.24 + 0.22 * along);
        return (
          <g key={i} transform={`translate(${stop.x} ${stop.y})`}>
            <motion.g
              initial={reduce ? false : { scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.3, delay: along * seconds }}
            >
              <circle r={r * 1.38} fill="var(--color-cream)" />
              <circle r={r} fill="var(--color-orange-600)" />
              <circle r={r * 0.42} fill="var(--color-cream)" />
            </motion.g>
          </g>
        );
      })}
    </svg>
  );
}
