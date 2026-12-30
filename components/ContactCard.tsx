"use client";

// His business card: a thick card with the snake of the roadmap on it, which
// follows the mouse and turns over to a code that saves him in a phone.

import { useEffect, useId, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode, type Ref } from "react";
import { flushSync } from "react-dom";
import { motion, useReducedMotion, useSpring, useTransform, type MotionValue } from "framer-motion";
import { dict, type Lang } from "@/lib/i18n";
import { coverUrl, fileUrl } from "@/lib/media";
import type { SiteContent } from "@/lib/settings";
import { snake, type Point } from "@/lib/snake";
import { contactLinks, type ContactLink } from "@/lib/contact-links";
import type { Qr } from "@/lib/vcard";
import css from "./ContactCard.module.css";

/** The photo without a background, whose head stands out above the card. */
const CUTOUT = "/profile.png";

/** So many letters fit beside the photo; a longer address gets smaller. */
const FITS = 24;

const SHEETS = [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75];

const TEXT = {
  en: {
    toBack: "QR code",
    toFront: "Turn back",
    scan: "Scan it to save my contact",
    how: "Point your phone's camera at the code.",
    copy: "Copy the email address",
    copied: "Copied",
    save: "Save my contact",
    write: "Send an email",
  },
  ar: {
    toBack: "رمز QR",
    toFront: "الوجه الأول",
    scan: "امسح الرمز لحفظ بياناتي",
    how: "وجّه كاميرا هاتفك نحو الرمز.",
    copy: "نسخ البريد الإلكتروني",
    copied: "تم النسخ",
    save: "احفظ بياناتي",
    write: "أرسل بريداً",
  },
} satisfies Record<Lang, Record<string, string>>;

const h = (x: number, y: number): Point => ({ x, y, heading: "h" });
/** It leaves one side at the height where it comes back on the other. */
const SNAKES = {
  wide: {
    box: "0 0 540 308",
    front: snake([h(-20, 168), h(120, 126), h(256, 172), h(415, 70), h(560, 150)], 9, 44).body,
    back: snake([h(-20, 150), h(170, 60), h(390, 118), h(560, 66)], 44, 9).body,
  },
  tall: {
    box: "0 0 330 500",
    front: snake([h(-20, 230), h(95, 110), h(235, 250), h(350, 90)], 14, 40).body,
    back: snake([h(-20, 90), h(110, 200), h(230, 60), h(350, 230)], 40, 14).body,
  },
};

type Props = { content: SiteContent; lang: Lang; qr: Qr };

/** The card, as large as the height it is given allows, with its two buttons. */
export default function ContactCard({ content, lang, qr }: Props) {
  const email = contactLinks(content).find((l) => l.key === "email");
  const button =
    "inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-full px-4 min-[22.5rem]:px-5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600";
  return (
    <div className="flex h-full flex-col gap-5 md:gap-8 short:gap-5 low:flex-row low:gap-6">
      <motion.div
        className={`${css.stage} min-h-0 min-w-0 flex-1`}
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <Card content={content} lang={lang} qr={qr} />
      </motion.div>
      <div className="relative z-10 flex justify-center gap-2.5 low:flex-col">
        <a href="/contact.vcf" download="Yahya-Khaled.vcf" className={`${button} bg-brand-500 text-on-brand hover:bg-brand-600`}>
          {TEXT[lang].save}
        </a>
        {email && (
          <a href={email.href} className={`${button} border border-brand-300/60 bg-surface/70 text-brand-600 hover:bg-brand-50`}>
            {TEXT[lang].write}
          </a>
        )}
      </div>
    </div>
  );
}

function Card({ content, lang, qr }: Props) {
  const [turned, setTurned] = useState(false);
  const reduce = useReducedMotion();
  const rtl = lang === "ar";
  const t = TEXT[lang];
  const links = contactLinks(content);
  const name = rtl ? content.hero.nameAr : content.hero.nameEn;
  const role = rtl ? content.hero.roleAr : content.hero.roleEn;

  // Where the mouse is: -1 to 1 from side to side, and from top to bottom.
  const x = useSpring(0, { stiffness: 120, damping: 18 });
  const y = useSpring(0, { stiffness: 120, damping: 18 });
  useEffect(() => {
    if (reduce) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x.set((e.clientX / window.innerWidth) * 2 - 1);
      y.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [reduce, x, y]);
  const rest = rtl ? 7 : -7;
  const rotateY = useTransform(x, (v) => rest + v * 9);
  const rotateX = useTransform(y, (v) => 4 - v * 7);
  const photoX = useTransform(x, (v) => v * -7);

  const turn = (e: MouseEvent) => {
    // Links and buttons on the card do their own thing, and text can be selected.
    if ((e.target as Element).closest("a, button") || window.getSelection()?.toString()) return;
    setTurned((now) => !now);
  };
  // The side that turns away can no longer hold the focus: it goes along.
  const toBack = useRef<HTMLButtonElement>(null);
  const toFront = useRef<HTMLButtonElement>(null);
  const press = (back: boolean) => {
    flushSync(() => setTurned(back));
    (back ? toFront : toBack).current?.focus({ preventScroll: true });
  };

  return (
    <motion.div
      className={css.card}
      style={{ rotateX, rotateY, rotateZ: rtl ? 1.2 : -1.2, "--rows": links.length } as CSSProperties & Record<string, unknown>}
      onClick={turn}
    >
      <motion.div
        className={`${css.turn} cursor-pointer`}
        initial={{ rotateY: rtl ? 180 : -180 }}
        animate={{ rotateY: turned ? 180 : 0 }}
        transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 70, damping: 15 }}
      >
        {SHEETS.map((z) => (
          <div
            key={z}
            aria-hidden
            className={css.sheet}
            style={{
              transform: `translateZ(calc(var(--edge) * ${z}))`,
              boxShadow: z === -1 ? "0 2.6em 3em -1.6em rgb(0 0 0 / 0.45)" : undefined,
            }}
          />
        ))}

        <div className={`${css.side} ${css.front}`} inert={turned}>
          <Paper side="front" />
          <Photo url={content.photoUrl} x={photoX} />
          <div className={css.who}>
            <p className={css.name}>{name}</p>
            <p className={css.role}>{role}</p>
          </div>
          <ul className={css.links}>
            {links.map((l) => (
              <Row key={l.key} link={l} lang={lang} />
            ))}
          </ul>
          <Flip ref={toBack} label={t.toBack} onClick={() => press(true)}>
            <path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM18 18h3v3h-3z" />
          </Flip>
        </div>

        <div className={`${css.side} ${css.back}`} inert={!turned}>
          <Paper side="back" />
          <div className={css.code}>
            <svg viewBox={`0 0 ${qr.size} ${qr.size}`} shapeRendering="crispEdges" role="img" aria-label={t.scan} className="block size-full">
              <path d={qr.path} fill="#111" />
            </svg>
          </div>
          <div className={css.scan}>
            <p>{t.scan}</p>
            <p>{t.how}</p>
          </div>
          <Flip ref={toFront} label={t.toFront} onClick={() => press(false)}>
            <path d="M4 9h11a5 5 0 0 1 0 10h-4M8 5 4 9l4 4" />
          </Flip>
        </div>
      </motion.div>
    </motion.div>
  );
}

function Paper({ side }: { side: "front" | "back" }) {
  const id = useId().replace(/:/g, "");
  return (
    <div aria-hidden className={css.paper}>
      {(["wide", "tall"] as const).map((shape) => (
        <svg key={shape} className={css[shape]} viewBox={SNAKES[shape].box} preserveAspectRatio="none">
          <defs>
            <linearGradient id={`${id}-${shape}`} x1={side === "front" ? 0 : 1} x2={side === "front" ? 1 : 0} y1="0" y2="0">
              <stop stopColor="var(--color-snake-1)" />
              <stop offset="0.55" stopColor="var(--color-snake-2)" />
              <stop offset="1" stopColor="var(--color-snake-3)" />
            </linearGradient>
          </defs>
          <path d={SNAKES[shape][side]} fill={`url(#${id}-${shape})`} />
        </svg>
      ))}
    </div>
  );
}

function Photo({ url, x }: { url: string; x: MotionValue<number> }) {
  const [src, setSrc] = useState(coverUrl(url, "view") ?? url);
  return (
    <div className={`${css.photo} ${url === CUTOUT ? "" : css.plain}`}>
      <motion.img src={src} onError={() => setSrc(fileUrl(url))} alt="" draggable={false} style={{ x }} />
    </div>
  );
}

const ICONS: Record<ContactLink["key"], ReactNode> = {
  email: <path d="M3.5 5.5h17v13h-17zM4 6l8 6.5L20 6" />,
  linkedin: <path d="M5 9.5V19M5 5v.01M10 19V9.5M10 14c0-3 2-4.5 4.5-4.5S19 11 19 14v5" />,
  github: <path d="M9 19c-4 1.3-4-2-6-2.5M15 21v-3.3c0-1 .1-1.4-.5-2 2.9-.3 5.5-1.4 5.5-6a4.7 4.7 0 0 0-1.3-3.2 4.4 4.4 0 0 0-.1-3.2s-1-.3-3.6 1.3a12.3 12.3 0 0 0-6 0C6.4 3 5.4 3.3 5.4 3.3a4.4 4.4 0 0 0-.1 3.2A4.7 4.7 0 0 0 4 9.7c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />,
  website: <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 2.6 3.6 5.6 3.6 9S15 18.4 12 21M12 3c-3 2.6-3.6 5.6-3.6 9S9 18.4 12 21" />,
};

function Row({ link, lang }: { link: ContactLink; lang: Lang }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);
  const t = TEXT[lang];

  return (
    <li className="flex items-center whitespace-nowrap">
      <a
        href={link.href}
        target={link.key === "email" ? undefined : "_blank"}
        rel="noreferrer"
        aria-label={`${dict[lang].contact[link.key]}: ${link.text}`}
        className="flex h-full items-center gap-[0.7em] rounded-full px-[0.7em] font-medium transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-on-deep"
      >
        <Icon className="size-[1.25em] text-on-deep">{ICONS[link.key]}</Icon>
        <span dir="ltr" style={{ fontSize: `${Math.min(1, FITS / link.text.length)}em` }}>
          {link.text}
        </span>
      </a>
      {link.key === "email" && (
        <button
          type="button"
          onClick={() => navigator.clipboard?.writeText(link.text).then(() => setCopied(true), () => {})}
          aria-label={t.copy}
          className="flex h-full cursor-pointer items-center gap-[0.4em] rounded-full px-[0.7em] text-on-deep transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-on-deep"
        >
          <Icon className="size-[1.1em]">
            {copied ? <path d="m4 12.5 5 5L20 6.5" /> : <path d="M9 9h11v11H9zM15 9V4H4v11h5" />}
          </Icon>
          <span aria-live="polite" className={copied ? "text-[0.8em] font-medium" : "sr-only"}>
            {copied ? t.copied : ""}
          </span>
        </button>
      )}
    </li>
  );
}

function Flip({
  ref,
  label,
  onClick,
  children,
}: {
  ref: Ref<HTMLButtonElement>;
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      className={`${css.flip} inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-white/25 bg-deep/80 px-3.5 text-[13px] font-semibold text-white transition-colors hover:border-white/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-deep`}
    >
      <Icon className="size-4">{children}</Icon>
      <span>{label}</span>
    </button>
  );
}

function Icon({ className, children }: { className: string; children: ReactNode }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`}
    >
      {children}
    </svg>
  );
}
