"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Shows the first of `sources` that loads, or `fallback` when none does. */
export default function MediaImage({
  sources,
  alt,
  className,
  loading = "eager",
  fallback = null,
}: {
  sources: string[];
  alt: string;
  className?: string;
  loading?: "eager" | "lazy";
  fallback?: ReactNode;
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
      onError={() => setIndex((i) => i + 1)}
    />
  );
}
