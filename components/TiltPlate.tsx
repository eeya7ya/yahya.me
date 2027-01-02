"use client";

import type { CSSProperties } from "react";
import { motion, useTransform } from "framer-motion";
import Plate from "@/components/Plate";
import RibbonRound from "@/components/RibbonRound";
import type { Lang } from "@/lib/i18n";
import type { MediaItem } from "@/lib/media";
import { useMouseTilt } from "@/lib/useMouseTilt";

/** One plate, as wide as its place allows, that follows the mouse a little. */
export default function TiltPlate({
  media,
  title,
  lang,
  maxHeight = "62svh",
  shape,
  ribbon = false,
  label,
  fade = true,
  onClick,
}: {
  media: MediaItem | undefined;
  title: string;
  lang: Lang;
  maxHeight?: string;
  /** Width over height, to cut the picture to. */
  shape?: number;
  /** The snake goes round it. */
  ribbon?: boolean;
  /** What a click does. */
  label?: string;
  /** Appear slowly. Without it, what holds the plate does that. */
  fade?: boolean;
  onClick?: () => void;
}) {
  const mouse = useMouseTilt();
  const rotateY = useTransform(mouse.x, (v) => (lang === "ar" ? -10 : 10) + v * 6);
  const rotateX = useTransform(mouse.y, (v) => 3 - v * 4);
  const plate = <Plate media={media} title={title} shape={shape} sharp />;
  return (
    <div
      // Seen a little from the side, so that its thickness shows.
      className="[container-type:inline-size]"
      style={{ "--pw": "100cqw", "--ph": `min(${shape ? "1000cqw" : "100cqw"}, ${maxHeight})`, "--edge": "9px" } as CSSProperties}
    >
      <div className="relative isolate mx-auto w-fit [perspective:2200px] [perspective-origin:-40%_35%] rtl:[perspective-origin:140%_35%]">
      {ribbon && <RibbonRound half="behind" />}
      <motion.div
        initial={fade && { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35 }}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      >
        {onClick ? (
          <button
            type="button"
            onClick={onClick}
            aria-label={label}
            style={{ transformStyle: "preserve-3d" }}
            className="block cursor-pointer rounded-xl focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-600"
          >
            {plate}
          </button>
        ) : (
          plate
        )}
      </motion.div>
      {ribbon && <RibbonRound half="before" />}
      </div>
    </div>
  );
}
