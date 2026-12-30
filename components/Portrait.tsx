"use client";

import { useState } from "react";
import { coverUrl, fileUrl } from "@/lib/media";

/** His jacket alone in grey, exactly over the picture it was cut from. */
const JACKET = { photo: "/profile.png", folds: "/profile-jacket.webp" };

const PLACE = "absolute inset-0 size-full object-contain object-bottom";

/**
 * The portrait of the first slide. In the site's own photo the jacket wears the
 * colour of the site, in the deep shade of a real suit (--color-jacket in
 * app/themes.css): the colour is laid over the jacket, and the cloth with its
 * folds over the colour. Another photo stays as it is.
 */
export default function Portrait({ url, name }: { url: string; name: string }) {
  const [src, setSrc] = useState(coverUrl(url, "view") ?? url);
  return (
    <div className="relative isolate size-full">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} onError={() => setSrc(fileUrl(url))} alt={name} className={PLACE} loading="eager" fetchPriority="high" />
      {url === JACKET.photo && (
        <>
          <div
            className="absolute inset-0 bg-jacket [mask-position:bottom] [mask-repeat:no-repeat] [mask-size:contain]"
            style={{ maskImage: `url(${JACKET.folds})` }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={JACKET.folds} alt="" className={`${PLACE} mix-blend-multiply`} loading="eager" fetchPriority="high" />
        </>
      )}
    </div>
  );
}
