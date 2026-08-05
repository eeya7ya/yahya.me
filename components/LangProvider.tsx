"use client";

import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useState } from "react";
import type { Lang } from "@/lib/i18n";

type Ctx = { lang: Lang; setLang: (l: Lang) => void };
const LangCtx = createContext<Ctx | null>(null);

// Layout effects don't run on the server; fall back to useEffect there so SSR
// doesn't warn.
const useIsoLayoutEffect = typeof document !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Keep <html lang/dir> — and with it the Arabic font, which globals.css keys off
 * html[dir] — in step with the active language.
 *
 * This has to be a *layout* effect: it runs before the browser paints, so the
 * attributes land in the same frame as the translated markup. With a plain
 * effect the new copy paints once in the previous direction and font and only
 * then flips, which is what made a language change look like two renders.
 */
export function useHtmlLang(lang: Lang) {
  useIsoLayoutEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);
}

export function LangProvider({
  children,
  initialLang = "en",
}: {
  children: React.ReactNode;
  initialLang?: Lang;
}) {
  const [lang, setLang] = useState<Lang>(initialLang);

  // Re-sync if the URL-derived initialLang changes (e.g. on client-side navigation
  // between EN and AR routes within the same provider lifetime).
  useEffect(() => {
    setLang(initialLang);
  }, [initialLang]);

  // Belt-and-suspenders: the server already renders <html lang/dir>, but the root
  // layout is not re-rendered on client-side navigation between the EN and AR
  // routes, so the attributes are corrected here instead.
  useHtmlLang(lang);

  const value = useMemo(() => ({ lang, setLang }), [lang]);
  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>;
}

export function useLang(): Lang {
  const ctx = useContext(LangCtx);
  return ctx?.lang ?? "en";
}

export function useLangCtx(): Ctx {
  const ctx = useContext(LangCtx);
  if (!ctx) throw new Error("useLangCtx must be used inside <LangProvider>");
  return ctx;
}
