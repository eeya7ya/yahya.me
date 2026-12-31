"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { dict, langFromPath, type Lang } from "@/lib/i18n";
import { useHtmlLang } from "@/components/LangProvider";
import { isDeskPhoto, loadDeskPhoto } from "@/components/DeskPhoto";
import ThemePicker from "@/components/ThemePicker";
import { titleFor } from "@/lib/seo";
import Hero from "./slides/Hero";
import About from "./slides/About";
import Roadmap from "./slides/Roadmap";
import Achievements from "./slides/Achievements";
import Projects from "./slides/Projects";
import Contact from "./slides/Contact";
import type { RoadmapRow, AchievementRow, ProjectRow } from "@/lib/schema";
import type { SiteContent } from "@/lib/settings";
import type { Qr } from "@/lib/vcard";

type Props = {
  content: SiteContent;
  /** The code on the back of the contact card. */
  qr: Qr;
  roadmap: RoadmapRow[];
  achievements: AchievementRow[];
  projects: ProjectRow[];
  initialLang?: Lang;
};

const WHEEL_LOCK_MS = 700;
const TOUCH_THRESHOLD = 50;
/** Achievements and projects: their pictures reach up to the side rail, so the rail names them only on hover. */
const WIDE_SLIDES = [3, 4];

// Find the nearest vertically-scrollable ancestor of an event target, so the
// deck can let a tall slide scroll its own content instead of immediately
// hijacking the gesture for slide navigation.
function scrollableAncestor(target: EventTarget | null): HTMLElement | null {
  let el = target instanceof Node ? (target as HTMLElement) : null;
  while (el && el !== document.body) {
    if (el.nodeType === 1) {
      const oy = getComputedStyle(el).overflowY;
      if ((oy === "auto" || oy === "scroll") && el.scrollHeight > el.clientHeight + 1) {
        return el;
      }
    }
    el = el.parentElement;
  }
  return null;
}

/** While a picture is open over the slides, they stay where they are. */
function viewerOpen(): boolean {
  return document.querySelector('[aria-modal="true"]') !== null;
}

export default function Deck({ content, qr, roadmap, achievements, projects, initialLang = "en" }: Props) {
  // The URL is the single source of truth for the language — no second copy in
  // component state to drift out of sync, so back/forward and a shared link always
  // agree with what is on screen.
  const pathname = usePathname();
  const lang: Lang = pathname ? langFromPath(pathname) : initialLang;

  const toggleLang = useCallback(() => {
    const next: Lang = lang === "ar" ? "en" : "ar";
    // Deliberately the native History API and not router.replace(): "/" and "/ar"
    // are separate route segments, so a router navigation would refetch the
    // sibling route and remount this whole deck — the page visibly rendering a
    // second time, and the current slide thrown away with it. Next.js folds
    // pushState/replaceState into its own router state, so this re-renders the
    // deck in place (usePathname updates) with no request and no remount.
    window.history.replaceState(null, "", next === "ar" ? "/ar" : "/");
  }, [lang]);
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const lockRef = useRef(false);
  const touchStartY = useRef<number | null>(null);
  const touchScroller = useRef<HTMLElement | null>(null);
  const touchStartScrollTop = useRef(0);
  const t = dict[lang];

  const slides: ReactNode[] = [
    <Hero key="hero" lang={lang} t={t} content={content} onNext={() => go(1)} />,
    <About key="about" lang={lang} content={content} />,
    <Roadmap key="roadmap" lang={lang} content={content} items={roadmap} />,
    <Achievements key="ach" lang={lang} content={content} items={achievements} />,
    <Projects key="projects" lang={lang} content={content} items={projects} />,
    <Contact key="contact" lang={lang} content={content} qr={qr} />,
  ];

  const go = useCallback(
    (delta: number) => {
      if (lockRef.current) return;
      setIndex((prev) => {
        const next = Math.min(slides.length - 1, Math.max(0, prev + delta));
        if (next === prev) return prev;
        setDirection(delta);
        lockRef.current = true;
        setTimeout(() => (lockRef.current = false), WHEEL_LOCK_MS);
        return next;
      });
    },
    [slides.length],
  );

  // keep <html dir> + lang in sync (before paint, so the copy never shows in the
  // wrong direction/font for a frame)
  useHtmlLang(lang);

  // The toggle no longer navigates, so Next's metadata doesn't re-run — keep the
  // tab title in the active language ourselves.
  useEffect(() => {
    document.title = titleFor("home", lang);
  }, [lang]);

  // The next slide has a large photo: load it once this one is done.
  const aboutPhoto = content.about.media?.[0]?.url;
  useEffect(() => {
    if (!aboutPhoto || !isDeskPhoto(aboutPhoto)) return;
    const timer = setTimeout(loadDeskPhoto, 1500);
    return () => clearTimeout(timer);
  }, [aboutPhoto]);

  // lock viewport scroll only while the deck is mounted
  useEffect(() => {
    const html = document.documentElement;
    html.classList.add("deck-locked");
    return () => html.classList.remove("deck-locked");
  }, []);

  // wheel + keyboard navigation
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 8 || viewerOpen()) return;
      // If the hovered slide can still scroll in this direction, let it —
      // only flip to the next/prev slide once it hits the scroll boundary.
      const scroller = scrollableAncestor(e.target);
      if (scroller) {
        const down = e.deltaY > 0;
        const atTop = scroller.scrollTop <= 0;
        const atBottom = Math.ceil(scroller.scrollTop + scroller.clientHeight) >= scroller.scrollHeight;
        if ((down && !atBottom) || (!down && !atTop)) return;
      }
      e.preventDefault();
      go(e.deltaY > 0 ? 1 : -1);
    };
    const onKey = (e: KeyboardEvent) => {
      if (viewerOpen()) return;
      // Space presses the button or link that has the focus.
      if (e.key === " " && (e.target as Element).closest?.("button, a, [role=button]")) return;
      if (["ArrowDown", "PageDown", " "].includes(e.key)) { e.preventDefault(); go(1); }
      else if (["ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); go(-1); }
      else if (e.key === "Home") { e.preventDefault(); setIndex(0); }
      else if (e.key === "End") { e.preventDefault(); setIndex(slides.length - 1); }
    };
    const onTouchStart = (e: TouchEvent) => {
      if (viewerOpen()) return;
      touchStartY.current = e.touches[0].clientY;
      touchScroller.current = scrollableAncestor(e.target);
      touchStartScrollTop.current = touchScroller.current?.scrollTop ?? 0;
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (touchStartY.current === null) return;
      const dy = touchStartY.current - e.changedTouches[0].clientY;
      // If the swipe scrolled the slide's own content, don't also navigate —
      // navigation only kicks in when the content had nowhere left to scroll.
      const scroller = touchScroller.current;
      const scrolled = scroller ? Math.abs(scroller.scrollTop - touchStartScrollTop.current) > 2 : false;
      if (!scrolled && Math.abs(dy) > TOUCH_THRESHOLD) go(dy > 0 ? 1 : -1);
      touchStartY.current = null;
      touchScroller.current = null;
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [go, slides.length]);

  const navLabels = [t.nav.home, t.nav.about, t.nav.roadmap, t.nav.achievements, t.nav.projects, t.nav.contact];

  // On the about slide the dots of the side rail lie on his photo.
  const overPhoto = index === 1 && Boolean(aboutPhoto);

  return (
    <main className="fixed inset-0 overflow-hidden">
      {/* Top bar */}
      <header className="absolute top-0 inset-x-0 z-40 flex items-center justify-between px-6 md:px-10 py-5">
        <button
          onClick={() => setIndex(0)}
          className="text-sm md:text-base font-medium tracking-wide text-ink/80 hover:text-brand-600 transition"
        >
          {lang === "ar" ? "يحيى خالد" : "Yahya Khaled"}
        </button>
        <div className="flex items-center gap-2">
          <ThemePicker lang={lang} />
          <button
            onClick={toggleLang}
            aria-label="Toggle language"
            className="size-10 rounded-full border border-brand-300/60 bg-surface text-sm font-semibold text-brand-600 hover:bg-brand-50 transition"
          >
            {t.ui.switchLang}
          </button>
        </div>
      </header>

      {/* Slide */}
      <AnimatePresence mode="wait" custom={direction}>
        <motion.section
          key={index}
          custom={direction}
          initial={{ y: direction > 0 ? "8%" : "-8%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: direction > 0 ? "-8%" : "8%", opacity: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          {slides[index]}
        </motion.section>
      </AnimatePresence>

      {/* Side rail — modular dots threaded by a vertical guide (desktop only) */}
      <nav
        className={`hidden md:block absolute top-1/2 -translate-y-1/2 z-30 ${lang === "ar" ? "md:left-6" : "md:right-6"}`}
        aria-label="Slide navigation"
      >
        <div
          className={`relative flex flex-col items-center gap-6 rounded-full px-2 py-4 transition-colors duration-300 ${
            overPhoto ? "bg-surface" : ""
          }`}
        >
          {/* vertical thread connecting the dots */}
          <span
            aria-hidden
            className="absolute inset-y-3 left-1/2 -translate-x-1/2 w-px bg-gradient-to-b from-brand-300/0 via-ink/15 to-brand-300/0"
          />
          {navLabels.map((label, i) => {
            const active = i === index;
            return (
              <button
                key={label}
                onClick={() => { setDirection(i > index ? 1 : -1); setIndex(i); }}
                aria-label={label}
                aria-current={active ? "true" : undefined}
                className="group relative flex items-center after:absolute after:-inset-2"
              >
                {/* dot marker */}
                <span
                  className={`relative z-10 block rounded-full transition-all duration-300 ${
                    active
                      ? "size-2.5 bg-brand-500 ring-4 ring-brand-500/15 scale-110"
                      : "size-2 bg-ink/30 group-hover:bg-brand-400 group-hover:scale-110"
                  }`}
                />
                {/* label chip — appears for active, fades in on hover otherwise */}
                <span
                  className={`pointer-events-none absolute ${
                    lang === "ar" ? "left-6" : "right-6"
                  } whitespace-nowrap rounded-full border px-3 py-1 text-[11px] tracking-[0.18em] uppercase transition-all duration-300 ${
                    active && !WIDE_SLIDES.includes(i)
                      ? "opacity-100 border-brand-300/60 bg-surface text-brand-600"
                      : "opacity-0 border-brand-300/60 bg-surface text-ink-soft group-hover:opacity-100"
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Mobile-only: horizontal dot indicator */}
      <nav
        // Only the dots take presses: a button may lie behind the rest.
        className="pointer-events-none md:hidden absolute bottom-4 inset-x-0 z-30 flex items-center justify-center"
        aria-label="Slide navigation"
      >
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface/80 backdrop-blur border border-brand-300/50 shadow-sm">
          {navLabels.map((label, i) => {
            const active = i === index;
            return (
              <button
                key={label}
                onClick={() => { setDirection(i > index ? 1 : -1); setIndex(i); }}
                aria-label={label}
                aria-current={active ? "true" : undefined}
                className={`pointer-events-auto rounded-full transition-all duration-300 ${
                  active
                    ? "w-5 h-1.5 bg-brand-500"
                    : "size-1.5 bg-ink/25"
                }`}
              />
            );
          })}
        </div>
      </nav>
    </main>
  );
}
