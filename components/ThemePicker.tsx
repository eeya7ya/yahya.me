"use client";

import { useEffect, useId, useRef, useState } from "react";
import { LOOK_COOKIE, MODES, THEMES, lookCookie, parseLook, type Look } from "@/lib/theme";
import type { Lang } from "@/lib/i18n";

const LABELS = {
  button: { en: "Colours", ar: "الألوان" },
  mode: { en: "Light or dark", ar: "فاتح أو داكن" },
  theme: { en: "Colour", ar: "اللون" },
};

function savedLook(): Look {
  return parseLook(document.cookie.match(new RegExp(`(?:^|; )${LOOK_COOKIE}=([^;]*)`))?.[1]);
}

function show({ theme, mode }: Look, fade = false) {
  const { dataset } = document.documentElement;
  if (dataset.theme === theme && dataset.mode === mode) return;
  const change = () => {
    dataset.theme = theme;
    dataset.mode = mode;
  };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!fade || still || !document.startViewTransition) return change();
  // A second quick choice cuts the first fade short, which is fine.
  document.startViewTransition(change).ready.catch(() => {});
}

/** The round button in the header: light or dark, and one of six colours. */
export default function ThemePicker({ lang }: { lang: Lang }) {
  const [open, setOpen] = useState(false);
  const [look, setLook] = useState<Look>(parseLook(null));
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();

  // Follow a choice made in another tab.
  useEffect(() => {
    const follow = () => {
      if (document.visibilityState !== "visible") return;
      setLook(savedLook());
      show(savedLook());
    };
    follow();
    document.addEventListener("visibilitychange", follow);
    return () => document.removeEventListener("visibilitychange", follow);
  }, []);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const choose = (part: Partial<Look>) => {
    const next = { ...look, ...part };
    setLook(next);
    document.cookie = lookCookie(next);
    show(next, true);
  };

  return (
    <div ref={box} className="relative">
      <button
        ref={button}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={LABELS.button[lang]}
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        className="size-10 grid place-items-center rounded-full border border-brand-300/60 bg-surface/70 backdrop-blur hover:bg-brand-50 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
      >
        <span
          aria-hidden
          className="size-5 rounded-full border border-ink/25 bg-[linear-gradient(90deg,var(--color-brand-500)_50%,var(--color-ink)_50%)]"
        />
      </button>

      {open && (
        // The slide deck turns slides on arrow keys, the wheel and swipes: not from in here.
        <div
          id={`${id}-panel`}
          onKeyDown={(e) => e.key !== "Escape" && e.stopPropagation()}
          onWheel={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          onTouchEnd={(e) => e.stopPropagation()}
          className="absolute end-0 top-full mt-2 w-64 rounded-2xl border border-brand-300/60 bg-surface p-3 text-ink shadow-[0_24px_50px_-20px_rgb(0_0_0/0.45)]"
        >
          <fieldset>
            <legend className="sr-only">{LABELS.mode[lang]}</legend>
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-brand-50 p-1">
              {MODES.map((m) => (
                <label
                  key={m.id}
                  className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg text-sm font-medium text-ink-soft transition has-checked:bg-brand-500 has-checked:font-semibold has-checked:text-on-brand has-focus-visible:ring-2 has-focus-visible:ring-ink"
                >
                  <input
                    type="radio"
                    name={`${id}-mode`}
                    checked={look.mode === m.id}
                    onChange={() => choose({ mode: m.id })}
                    className="sr-only"
                  />
                  <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4">
                    {m.id === "light" ? (
                      <>
                        <circle cx="12" cy="12" r="4" />
                        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                      </>
                    ) : (
                      <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
                    )}
                  </svg>
                  {m[lang]}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-3">
            <legend className="sr-only">{LABELS.theme[lang]}</legend>
            <div className="grid grid-cols-3 gap-2">
              {THEMES.map((t) => (
                <label
                  key={t.id}
                  className="group cursor-pointer rounded-xl p-1 text-center text-xs text-ink-soft has-checked:font-semibold has-checked:text-ink"
                >
                  <input
                    type="radio"
                    name={`${id}-theme`}
                    checked={look.theme === t.id}
                    onChange={() => choose({ theme: t.id })}
                    className="peer sr-only"
                  />
                  {/* A small page in that colour. */}
                  <span
                    data-theme={t.id}
                    className="relative mb-1.5 flex h-12 items-center justify-center overflow-hidden rounded-lg border border-brand-300/60 bg-cream outline-offset-2 transition peer-checked:outline-2 peer-checked:outline-brand-500 peer-focus-visible:outline-2 peer-focus-visible:outline-brand-500 group-hover:border-brand-500"
                  >
                    <span className="size-6 rounded-full bg-brand-500" />
                    <span className="absolute inset-x-0 bottom-0 h-1.5 bg-brand-300" />
                  </span>
                  {t[lang]}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      )}
    </div>
  );
}
