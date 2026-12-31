"use client";

// A photo that runs off the page, with the snake of the roadmap as the edge
// that cuts it. On a wide screen the snake comes down beside the text, on an
// upright one it runs across above the photo.

import { useId, useState } from "react";
import { motion, useReducedMotion, useTransform } from "framer-motion";
import { snake, type Point } from "@/lib/snake";
import { useMouseTilt } from "@/lib/useMouseTilt";
import { useSize } from "@/lib/useSize";
import DeskPhoto, { isDeskPhoto } from "@/components/DeskPhoto";
import MediaImage from "@/components/MediaImage";

type Props = {
  url: string;
  sources: string[];
  alt: string;
  /** The photo is beside the text, not under it. */
  beside: boolean;
  rtl: boolean;
};

/** Beside the text: where the photo begins, as a part of the width. */
const PHOTO_FROM = 0.45;

/** Where the face is in his photo, as parts of its width and height. Another
 *  photo of a person has it near there too. */
const FACE = { x: 0.565, y: 0.2 };

/** How far to move a picture of `size` so that `spot` in it comes to `target`,
 *  while it still covers the box from 0 to `box`. */
function place(size: number, spot: number, target: number, box: number) {
  return Math.min(0, Math.max(box - size, target - spot * size));
}

/** Fills the box it is in. */
export default function PhotoByTheSnake(props: Props) {
  const [box, size] = useSize<HTMLDivElement>();
  return (
    <div ref={box} className="pointer-events-none absolute inset-0 overflow-hidden">
      {size && size.width > 0 && size.height > 0 && <Scene {...props} w={size.width} h={size.height} />}
    </div>
  );
}

function Scene({ url, sources, alt, beside, rtl, w, h }: Props & { w: number; h: number }) {
  const id = useId().replace(/:/g, "");
  const reduce = useReducedMotion();
  const { x, y } = useMouseTilt();
  const photoX = useTransform(x, (v) => v * 16);
  const photoY = useTransform(y, (v) => v * 12);
  // What is far away moves less than he does.
  const viewX = useTransform(x, (v) => v * -13);
  const viewY = useTransform(y, (v) => v * -9);

  const v = (px: number, py: number): Point => ({ x: (rtl ? 1 - px : px) * w, y: py * h, heading: "v" });
  const a = (px: number, py: number): Point => ({ x: (rtl ? 1 - px : px) * w, y: py * h, heading: "h" });
  const points = beside
    ? [v(0.6, -0.12), v(PHOTO_FROM + 0.035, 0.44), v(0.585, 0.83), v(0.56, 1.12)]
    : [a(-0.14, 0.1), a(0.16, 0.19), a(0.6, 0.055), a(1.14, 0.2)];
  const widest = beside ? Math.min(84, w * 0.055) : Math.min(48, w * 0.1);
  const band = snake(points, widest * 0.34, widest);

  // The box of the photo is a little larger than its side of the page: it moves
  // with the mouse. The face stays clear of the snake.
  const [shape, setShape] = useState(1.37);
  const boxW = beside ? w * (1 - PHOTO_FROM) + 20 : w + 40;
  const boxH = beside ? h + 32 : h * 0.96 + 16;
  const imgH = Math.max(boxH, boxW / shape);
  const imgW = imgH * shape;
  const faceAt = beside ? (rtl ? 0.31 : 0.685) * w - (rtl ? -20 : PHOTO_FROM * w) : (rtl ? 0.4 : 0.6) * w + 20;

  // Everything on the photo's side of the middle of the snake.
  const [last, first] = [points[points.length - 1], points[0]];
  const far = rtl ? -0.2 * w : 1.2 * w;
  const side = beside
    ? `${band.spine}L${far} ${last.y}L${far} ${first.y}Z`
    : `${band.spine}L${last.x} ${1.2 * h}L${first.x} ${1.2 * h}Z`;

  return (
    <>
      <motion.div
        className="absolute inset-0"
        style={{ clipPath: `path("${side}")` }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: reduce ? 0 : 0.7, delay: reduce ? 0 : 0.15 }}
      >
        <motion.div
          className={`absolute overflow-hidden ${beside ? "-end-5 -top-4" : "-bottom-4 -left-5"}`}
          style={{ x: photoX, y: photoY, width: boxW, height: boxH }}
          initial={reduce ? false : { scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <div
            className="absolute"
            style={{
              width: imgW,
              height: imgH,
              left: place(imgW, FACE.x, faceAt, boxW),
              top: place(imgH, FACE.y, boxH * (beside ? 0.24 : 0.3), boxH),
            }}
          >
            {isDeskPhoto(url) ? (
              <DeskPhoto alt={alt} view={{ x: viewX, y: viewY, scale: 1.05 }} />
            ) : (
              <MediaImage sources={sources} alt={alt} onShape={setShape} className="size-full" />
            )}
          </div>
        </motion.div>
      </motion.div>

      <svg aria-hidden className="absolute inset-0 size-full" viewBox={`0 0 ${w} ${h}`}>
        <defs>
          <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={first.x} y1={first.y} x2={beside ? first.x : last.x} y2={beside ? last.y : first.y}>
            <stop stopColor="var(--color-snake-1)" />
            <stop offset="0.45" stopColor="var(--color-snake-2)" />
            <stop offset="0.9" stopColor="var(--color-snake-3)" />
          </linearGradient>
          {/* Uncovers it once from its thin end to its wide one. */}
          <mask id={`${id}-m`} maskUnits="userSpaceOnUse" x={-w} y={-h} width={3 * w} height={3 * h}>
            <motion.path
              d={band.spine}
              fill="none"
              stroke="#fff"
              strokeWidth={widest + 12}
              initial={{ pathLength: reduce ? 1 : 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.3, delay: 0.1, ease: [0.45, 0, 0.2, 1] }}
            />
          </mask>
        </defs>
        <path d={band.body} fill={`url(#${id})`} mask={`url(#${id}-m)`} />
      </svg>
    </>
  );
}
