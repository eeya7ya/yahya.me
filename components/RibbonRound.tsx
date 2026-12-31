"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { snake } from "@/lib/snake";

/** In a box of 600 by 400 that covers the picture: in from the side of the page,
 *  behind the picture, round its lower corner and out again in front of it. */
const TURN = { x: -30, y: 285 };
const RIBBON = snake(
  [
    { x: 1700, y: 60, heading: "h" },
    { x: 760, y: 70, heading: "h" },
    { ...TURN, heading: "v" },
    { x: 210, y: 428, heading: "h" },
    { x: 1700, y: 500, heading: "h" },
  ],
  10,
  92,
);

/**
 * The snake going round a picture. One half lies behind the picture and the
 * other in front of it; they meet where the ribbon turns, beside the picture.
 */
export default function RibbonRound({ half }: { half: "behind" | "before" }) {
  const id = useId().replace(/:/g, "");
  const reduce = useReducedMotion();
  const area = half === "behind" ? { y: -400, height: 400 + TURN.y + 0.5 } : { y: TURN.y, height: 1000 };
  return (
    <svg
      aria-hidden
      viewBox="0 0 600 400"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute inset-0 size-full overflow-visible rtl:-scale-x-100 ${half === "behind" ? "-z-10" : "z-10"}`}
    >
      <defs>
        <linearGradient id={`${id}-c`} gradientUnits="userSpaceOnUse" x1="0" y1="60" x2="0" y2="470">
          <stop stopColor="var(--color-snake-1)" />
          <stop offset="0.6" stopColor="var(--color-snake-2)" />
          <stop offset="1" stopColor="var(--color-snake-3)" />
        </linearGradient>
        <clipPath id={`${id}-a`}>
          <rect x="-200" width="2100" {...area} />
        </clipPath>
        <mask id={`${id}-m`} maskUnits="userSpaceOnUse" x="-200" y="-200" width="2100" height="1000">
          <motion.path
            d={RIBBON.spine}
            fill="none"
            stroke="#fff"
            strokeWidth="110"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: reduce ? 0 : 1.8, delay: reduce ? 0 : 0.2, ease: [0.45, 0, 0.2, 1] }}
          />
        </mask>
      </defs>
      <g clipPath={`url(#${id}-a)`}>
        <path d={RIBBON.body} fill={`url(#${id}-c)`} mask={`url(#${id}-m)`} />
      </g>
    </svg>
  );
}
