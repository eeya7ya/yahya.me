"use client";

// Behind the hero: the snake of the roadmap and the contact card. It comes in
// under the name, climbs behind him and leaves the page above the side dots.

import { useId } from "react";
import { motion, useReducedMotion, useTransform } from "framer-motion";
import { snake, type Point } from "@/lib/snake";
import { useMouseTilt } from "@/lib/useMouseTilt";

const h = (x: number, y: number): Point => ({ x, y, heading: "h" });

const SHAPES = [
  { box: "0 0 1600 900", show: "hidden md:landscape:block", widest: 190, ...snake([h(-120, 862), h(640, 826), h(1250, 185), h(1760, 245)], 10, 170) },
  { box: "0 0 768 1024", show: "hidden md:portrait:block", widest: 130, ...snake([h(-60, 960), h(300, 910), h(650, 330), h(840, 350)], 10, 110) },
  // On a phone he stands under the text, and the snake stays below it too.
  { box: "0 0 390 844", show: "md:hidden", widest: 90, top: true, ...snake([h(-40, 742), h(90, 700), h(300, 470), h(440, 520)], 14, 78) },
];

export default function HeroSnake() {
  const id = useId().replace(/:/g, "");
  const reduce = useReducedMotion();
  const { x } = useMouseTilt();
  const shift = useTransform(x, (v) => v * -14);
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden rtl:-scale-x-100">
      <motion.div className="absolute inset-y-0 -inset-x-4" style={{ x: shift }}>
        {SHAPES.map((s, i) => (
          <svg key={i} className={`size-full ${s.show}`} viewBox={s.box} preserveAspectRatio={"top" in s ? "xMidYMin slice" : "xMidYMid slice"}>
            <defs>
              <linearGradient id={`${id}-${i}`}>
                <stop stopColor="var(--color-snake-1)" />
                <stop offset="0.45" stopColor="var(--color-snake-2)" />
                <stop offset="0.85" stopColor="var(--color-snake-3)" />
              </linearGradient>
              {/* Uncovers it once from its thin end to its wide one. */}
              <mask id={`${id}-m${i}`} maskUnits="userSpaceOnUse" x="-200" y="-200" width="2200" height="1400">
                <motion.path
                  d={s.spine}
                  fill="none"
                  stroke="#fff"
                  strokeWidth={s.widest}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: reduce ? 0 : 1.6, delay: reduce ? 0 : 0.25, ease: [0.45, 0, 0.2, 1] }}
                />
              </mask>
            </defs>
            <path d={s.body} fill={`url(#${id}-${i})`} mask={`url(#${id}-m${i})`} />
          </svg>
        ))}
      </motion.div>
    </div>
  );
}
