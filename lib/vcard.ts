import { encode } from "uqr";
import { contactLinks } from "./contact-links";
import { CONTACT_PHOTO } from "./contact-photo";
import { SITE_URL } from "./seo";
import type { SiteContent } from "./settings";

const escape = (text: string) => text.trim().replace(/([\\,;])/g, "\\$1").replace(/\r?\n/g, "\\n");

/** A line may hold 75 bytes; the rest goes on after a line break and a space. */
const fold = (line: string) => line.replace(/(.{74})(?=.)/g, "$1\r\n ");

function vcard(content: SiteContent, extra: string[] = []): string {
  const name = content.hero.nameEn.trim();
  const [last, ...first] = name.split(/\s+/).reverse();
  const email = contactLinks(content).find((l) => l.key === "email");
  return [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${escape(last)};${escape(first.reverse().join(" "))};;;`,
    `FN:${escape(name)}`,
    `TITLE:${escape(content.hero.roleEn)}`,
    ...(email ? [`EMAIL:${email.text}`] : []),
    `URL:${SITE_URL}`,
    ...extra,
    "END:VCARD",
    "",
  ].join("\r\n");
}

/** The file behind "Save my contact", with his photo and every link. */
export function contactFile(content: SiteContent): string {
  const links = contactLinks(content).filter((l) => l.key !== "email");
  return vcard(content, [
    ...links.flatMap((l, i) => [
      `item${i + 1}.URL:${l.href}`,
      `item${i + 1}.X-ABLabel:${{ linkedin: "LinkedIn", github: "GitHub", website: l.text }[l.key as "github"]}`,
    ]),
    fold(`PHOTO;ENCODING=b;TYPE=JPEG:${CONTACT_PHOTO}`),
  ]);
}

export type Qr = { size: number; path: string };

/** The code on the back of the card: a phone that scans it offers to save him. */
export function contactQr(content: SiteContent): Qr {
  const { data, size } = encode(vcard(content).trimEnd(), { ecc: "L", border: 0 });
  let path = "";
  data.forEach((row, y) => {
    for (let x = 0; x < size; x++) {
      const from = x;
      while (row[x]) x++;
      if (x > from) path += `M${from} ${y}h${x - from}v1h-${x - from}z`;
    }
  });
  return { size, path };
}
