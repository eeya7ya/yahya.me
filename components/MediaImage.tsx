"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/** Shows the first of `sources` that loads, or `fallback` when none does. */
export default function MediaImage({
  sources,
  alt,
  className,
  loading = "eager",
  fallback = null,
  style,
  onShape,
}: {
  sources: string[];
  alt: string;
  className?: string;
  loading?: "eager" | "lazy";
  fallback?: ReactNode;
  style?: CSSProperties;
  /** Told the width of the picture for a height of 1, once it is there. */
  onShape?: (shape: number) => void;
}) {
  const [index, setIndex] = useState(0);
  const ref = useRef<HTMLImageElement>(null);
  const src = sources[index];

  // A picture can fail before React is listening for the error. Asking for it
  // again reports the failure a second time.
  useEffect(() => {
    const img = ref.current;
    if (img && src && img.complete && img.naturalWidth === 0) img.src = src;
  }, [src]);

  if (!src) return <>{fallback}</>;
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      ref={ref}
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      className={className}
      style={style}
      onLoad={onShape && ((e) => onShape(e.currentTarget.naturalWidth / (e.currentTarget.naturalHeight || 1)))}
      onError={() => setIndex((i) => i + 1)}
    />
  );
}
