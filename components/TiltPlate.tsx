"use client";

import type { CSSProperties } from "react";
import { motion, useTransform } from "framer-motion";
import Plate from "@/components/Plate";
import type { Lang } from "@/lib/i18n";
import type { MediaItem } from "@/lib/media";
import { useMouseTilt } from "@/lib/useMouseTilt";

/** One plate, as wide as its place allows, that follows the mouse a little. */
export default function TiltPlate({
  media,
  title,
  lang,
  maxHeight = "62svh",
  label,
  onClick,
}: {
  media: MediaItem | undefined;
  title: string;
  lang: Lang;
  maxHeight?: string;
  /** What a click does. */
  label?: string;
  onClick?: () => void;
}) {
  const mouse = useMouseTilt();
  const rotateY = useTransform(mouse.x, (v) => (lang === "ar" ? -10 : 10) + v * 6);
  const rotateX = useTransform(mouse.y, (v) => 3 - v * 4);
  const plate = <Plate media={media} title={title} sharp />;
  return (
    <div
      // Seen a little from the side, so that its thickness shows.
      className="[container-type:inline-size] [perspective:2200px] [perspective-origin:-40%_35%] rtl:[perspective-origin:140%_35%]"
      style={{ "--pw": "100cqw", "--ph": `min(100cqw, ${maxHeight})`, "--edge": "9px" } as CSSProperties}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35 }}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="mx-auto w-fit"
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
    </div>
  );
}
