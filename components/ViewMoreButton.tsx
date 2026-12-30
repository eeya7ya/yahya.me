"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import LinkArrow from "@/components/LinkArrow";

type Props = {
  href: string;
  label: string;
};

/**
 * The way from a slide to its full page.
 *
 * One press must always open it. So the link itself never changes its size
 * (only the pill drawn inside it does), it reaches a little past the pill, it
 * cannot be dragged off by a hand that slips, and the page behind it is loaded
 * while the button is on screen.
 */
export default function ViewMoreButton({ href, label }: Props) {
  const reduce = useReducedMotion();
  return (
    <Link
      href={href}
      prefetch
      draggable={false}
      className="group relative inline-flex select-none rounded-full after:absolute after:-inset-2 after:rounded-full focus-visible:outline-none"
    >
      <span className="cta-glow relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-brand-500 px-5 py-2.5 text-sm font-semibold text-on-brand transition duration-200 group-hover:scale-[1.045] group-hover:bg-brand-600 group-active:scale-100 group-focus-visible:ring-2 group-focus-visible:ring-brand-600 group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-cream">
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-0 motion-reduce:hidden"
          style={{
            backgroundImage:
              "linear-gradient(110deg, transparent 35%, color-mix(in srgb, var(--color-on-brand) 45%, transparent) 50%, transparent 65%)",
          }}
          initial={{ x: "-130%" }}
          animate={{ x: "130%" }}
          transition={{ duration: 1.05, repeat: Infinity, repeatDelay: 2.4, ease: "easeInOut" }}
        />
        <span className="relative">{label}</span>
        <motion.span
          className="relative rtl:-scale-x-100"
          animate={reduce ? undefined : { x: [0, 4, 0] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
        >
          <LinkArrow className="size-4" />
        </motion.span>
      </span>
    </Link>
  );
}
