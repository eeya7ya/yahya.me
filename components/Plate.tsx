"use client";

// A picture as a thick plate in the colour of the site, like the contact card:
// the certificates and the projects stand on these.

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import DeskPhoto, { isDeskPhoto } from "@/components/DeskPhoto";
import MediaImage from "@/components/MediaImage";
import VideoCover from "@/components/VideoCover";
import { pictures, type MediaItem } from "@/lib/media";
import { snake } from "@/lib/snake";
import css from "./Plate.module.css";

const SHEETS = [-1, -0.5, 0, 0.5];

const RIBBON = snake(
  [
    { x: -20, y: 150, heading: "h" },
    { x: 150, y: 70, heading: "h" },
    { x: 300, y: 130, heading: "h" },
    { x: 446, y: 50, heading: "h" },
  ],
  8,
  36,
).body;

export default function Plate({
  media,
  title,
  sharp = false,
  shape,
  children,
}: {
  media: MediaItem | undefined;
  title: string;
  /** Load the large picture too, once the small one is there. */
  sharp?: boolean;
  /** Width over height, to cut the picture to; without it the picture stays whole. */
  shape?: number;
  /** Lies on top of the picture. */
  children?: ReactNode;
}) {
  const drawn = (
    <div className={css.drawn}>
      <PlateRibbon />
      <p>{title}</p>
    </div>
  );
  return (
    <div className={css.plate}>
      {SHEETS.map((z) => (
        <div
          key={z}
          aria-hidden
          className={css.sheet}
          style={{
            transform: `translateZ(calc(var(--edge, 5px) * ${z}))`,
            boxShadow: z === -1 ? "0 1.6rem 2.2rem -1.2rem rgb(0 0 0 / 0.45)" : undefined,
          }}
        />
      ))}
      <div className={css.face}>
        {!media ? (
          drawn
        ) : isDeskPhoto(media.url) && !shape ? (
          <DeskPhoto alt={title} className="" />
        ) : media.type === "video" ? (
          <div className={css.wide}>
            <VideoCover url={media.url} />
          </div>
        ) : shape ? (
          <div className={css.cut} style={{ "--shape": shape } as CSSProperties}>
            <MediaImage sources={pictures(media, "view")} alt={title} />
          </div>
        ) : (
          <>
            <MediaImage sources={pictures(media, "card")} alt={title} fallback={drawn} />
            {sharp && <Sharp url={pictures(media, "view")[0]} />}
          </>
        )}
        {children}
      </div>
    </div>
  );
}

/** The snake on a plate that has no picture. */
export function PlateRibbon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 426 300" preserveAspectRatio="none" className={className}>
      <path d={RIBBON} fill="var(--color-snake-3)" />
    </svg>
  );
}

/** The large picture over the small one, on screens that can show the difference. */
function Sharp({ url }: { url: string }) {
  const [src, setSrc] = useState<string>();
  useEffect(() => {
    if (window.devicePixelRatio < 1.3 && window.innerWidth < 1700) return;
    const img = new Image();
    let wanted = true;
    // Not while the plates are still moving.
    const timer = setTimeout(() => {
      img.onload = () => wanted && setSrc(url);
      img.src = url;
    }, 500);
    return () => {
      wanted = false;
      clearTimeout(timer);
    };
  }, [url]);
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src} alt="" className={css.sharp} /> : null;
}

export { css as plateCss };
