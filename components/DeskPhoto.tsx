"use client";

// The photo of him at the desk, cut in two: him with the desk, and behind him a
// window with the power lines outside. The view is a grey picture that takes the
// colour of the site.

import type { CSSProperties } from "react";
import { motion, type MotionStyle } from "framer-motion";
import { fileKey } from "@/lib/media";

const DESK = { photo: "1778850386141-wyue96-1.png", him: "/about-desk.webp" };

/** Only this photo has the two parts. Another one is shown as it is. */
export function isDeskPhoto(url: string): boolean {
  return fileKey(url) === DESK.photo;
}

/** Loads both parts ahead, so that they are there when the page opens. */
export function loadDeskPhoto() {
  for (const src of [DESK.him, "/about-view.webp"]) new Image().src = src;
}

/** Fills the box it is in, or the width it gets from `className`. */
export default function DeskPhoto({ alt, view, className = "size-full", style }: {
  alt: string;
  /** How the view moves by itself. */
  view?: MotionStyle;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <>
      <motion.div aria-hidden className="desk-view absolute inset-0" style={view} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={DESK.him} alt={alt} decoding="async" className={`relative ${className}`} style={style} />
    </>
  );
}
