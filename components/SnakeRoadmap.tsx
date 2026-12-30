"use client";

// The roadmap as one winding road across the page, like a snake: left to right,
// a bend, right to left, a bend, and so on (mirrored in Arabic). The stops are a
// plain ordered list laid out by the .snake grid in globals.css; the road is
// measured from them and drawn behind.

import { useEffect, useId, useRef, useState, type ReactNode, type RefObject } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { Lang } from "@/lib/i18n";
import type { RoadmapRow } from "@/lib/schema";

const ROAD_WIDTH = 16;
/** How far the road rises between two stops. */
const WAVE = 26;
const DRAW_SECONDS = 1.6;

export default function SnakeRoadmap({
  items,
  lang,
  collapsible = false,
  end,
}: {
  items: RoadmapRow[];
  lang: Lang;
  /** Show only year and title until a stop is clicked. */
  collapsible?: boolean;
  /** Where the road leads after the last stop. Without it the road fades out. */
  end?: ReactNode;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const [openId, setOpenId] = useState<number | null>(null);
  const reduce = useReducedMotion();

  return (
    <div ref={frame} className="snake-frame relative isolate">
      <ol className="snake">
        {items.map((it, i) => {
          // A "|" or "-" between two parts stays at the end of a line.
          const title = (lang === "ar" ? it.titleAr : it.titleEn).replace(/ (?=[|-] )/g, "\u00a0");
          const desc = lang === "ar" ? it.descAr : it.descEn;
          const isOpen = !collapsible || openId === it.id;
          const lastWord = title.trimEnd().lastIndexOf(" ") + 1;
          const heading = (
            <>
              <span className="block text-sm font-semibold text-[var(--color-orange-600)]">{it.year}</span>
              <span className="mt-1 block text-balance text-lg md:text-xl short:text-lg font-semibold leading-snug text-[var(--color-ink)]">
                {title.slice(0, lastWord)}
                {/* Together, so the arrow never drops to a line of its own. */}
                <span className="whitespace-nowrap">
                  {title.slice(lastWord)}
                  {collapsible && desc ? <Chevron up={isOpen} /> : null}
                </span>
              </span>
            </>
          );
          return (
            <motion.li
              key={it.id}
              initial={reduce ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: (i / items.length) * DRAW_SECONDS }}
              className="relative pt-9 pb-12 short:pb-11 text-start"
            >
              <span
                aria-hidden
                data-stop
                className="absolute top-0 start-0 size-4 rounded-full bg-[var(--color-orange-500)] ring-4 ring-[var(--color-cream)]"
              />
              <h3>
                {collapsible && desc ? (
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : it.id)}
                    aria-expanded={isOpen}
                    className="block w-full cursor-pointer rounded-lg text-start transition-opacity hover:opacity-75 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-orange-500)]/50"
                  >
                    {heading}
                  </button>
                ) : (
                  heading
                )}
              </h3>
              <AnimatePresence initial={false}>
                {isOpen && desc ? (
                  <motion.div
                    key="desc"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: reduce ? 0 : 0.25, ease: "easeOut" }}
                    className="overflow-hidden"
                  >
                    <p className="pt-2 text-sm leading-relaxed text-[var(--color-ink-soft)]">{desc}</p>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </motion.li>
          );
        })}
      </ol>
      <div data-end className="flex min-h-10 justify-center">{end}</div>
      <Road frame={frame} count={items.length} rtl={lang === "ar"} fades={!end} />
    </div>
  );
}

function Chevron({ up }: { up: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      className={`ms-2 inline-block size-4 align-[-0.1em] text-[var(--color-orange-500)] transition-transform duration-200 ${up ? "rotate-180" : ""}`}
    >
      <path d="M3.5 6 8 10.5 12.5 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

type Shape = {
  width: number;
  height: number;
  road: string;
  /** The last run, from the bend to the end of the road. */
  finish: { from: number; to: number; y: number };
};

function Road({
  frame,
  count,
  rtl,
  fades,
}: {
  frame: RefObject<HTMLDivElement | null>;
  count: number;
  rtl: boolean;
  fades: boolean;
}) {
  const [shape, setShape] = useState<Shape | null>(null);
  const reduce = useReducedMotion();
  const id = useId().replace(/:/g, "");

  // Measured again when the page gets another width or a stop opens.
  useEffect(() => {
    const box = frame.current;
    if (!box) return;
    const update = () => setShape(measure(box, rtl));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(box);
    return () => observer.disconnect();
  }, [frame, count, rtl]);

  if (!shape) return null;
  const { width, height, road, finish } = shape;
  const area = { maskUnits: "userSpaceOnUse", x: 0, y: -WAVE - ROAD_WIDTH, width, height: height + WAVE + ROAD_WIDTH } as const;

  return (
    <svg
      aria-hidden
      width={width}
      height={height}
      fill="none"
      className="pointer-events-none absolute left-0 top-0 -z-10 overflow-visible"
    >
      <defs>
        <mask id={`${id}-drawn`} {...area}>
          <motion.path
            d={road}
            stroke="#fff"
            strokeWidth={ROAD_WIDTH + 2}
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: DRAW_SECONDS, ease: "easeInOut" }}
          />
        </mask>
        <linearGradient id={`${id}-fade`} gradientUnits="userSpaceOnUse" x1={finish.from} x2={finish.to} y1={0} y2={0}>
          <stop stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask id={`${id}-faded`} {...area}>
          <rect x={0} y={area.y} width={width} height={area.height} fill="#fff" />
          {fades && (
            <rect x={0} y={finish.y - WAVE - ROAD_WIDTH} width={width} height={WAVE + ROAD_WIDTH * 2} fill={`url(#${id}-fade)`} />
          )}
        </mask>
      </defs>
      <g mask={`url(#${id}-faded)`}>
        <g mask={`url(#${id}-drawn)`}>
          <path d={road} stroke="var(--color-orange-100)" strokeWidth={ROAD_WIDTH} />
          <path d={road} stroke="var(--color-orange-500)" strokeWidth={2} strokeDasharray="8 10" />
        </g>
      </g>
    </svg>
  );
}

// offsetLeft/offsetTop, not getBoundingClientRect: the stops slide in, and their
// movement must not bend the road.
function measure(frame: HTMLElement, rtl: boolean): Shape | null {
  const list = frame.querySelector<HTMLElement>(".snake");
  const end = frame.querySelector<HTMLElement>("[data-end]");
  if (!list || !end) return null;
  const points = Array.from(list.children).flatMap((li) => {
    const dot = li.querySelector<HTMLElement>("[data-stop]");
    if (!(li instanceof HTMLElement) || !dot) return [];
    return {
      x: li.offsetLeft + dot.offsetLeft + dot.offsetWidth / 2,
      y: li.offsetTop + dot.offsetTop + dot.offsetHeight / 2,
    };
  });
  if (!points.length) return null;
  const width = frame.offsetWidth;
  const goal = { x: width / 2, y: end.offsetTop + end.offsetHeight / 2 };
  points.push(goal);

  const inset = ROAD_WIDTH / 2;
  // The bends live in the list's side padding, so they never reach the text.
  const room = parseFloat(getComputedStyle(list).paddingLeft) - inset;

  let direction = rtl ? -1 : 1;
  let { x, y } = points[0];
  let turn = x;
  let road = `M${x} ${y}`;
  // One wave: up and back down. It starts and ends level, so it joins the stops
  // and the bends without a corner.
  const run = (to: number) => {
    const half = (to - x) / 2;
    const top = y - Math.min(WAVE, Math.abs(half) * 0.2);
    const ease = half * 0.3642;
    road +=
      `C${x + ease} ${y} ${x + half - ease} ${top} ${x + half} ${top}` +
      `S${to - ease} ${y} ${to} ${y}`;
    x = to;
  };
  for (const next of points.slice(1)) {
    if (next.y !== y) {
      const r = Math.min((next.y - y) / 2, room);
      const side = direction > 0 ? width - inset : inset;
      const sweep = direction > 0 ? 1 : 0;
      turn = side - direction * r;
      run(turn);
      road += `A${r} ${r} 0 0 ${sweep} ${side} ${y + r}V${next.y - r}A${r} ${r} 0 0 ${sweep} ${turn} ${next.y}`;
      y = next.y;
      direction = -direction;
    }
    run(next.x);
  }
  return { width, height: frame.offsetHeight, road, finish: { from: turn, to: goal.x, y: goal.y } };
}
