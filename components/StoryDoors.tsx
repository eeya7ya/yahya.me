import Link from "next/link";
import LinkArrow from "@/components/LinkArrow";
import Plate from "@/components/Plate";
import { dict, type Lang } from "@/lib/i18n";
import type { StoryDoor } from "@/lib/story";
import css from "./StoryDoors.module.css";

/** Where the story goes on: a plate for each of the other pages. */
export default function StoryDoors({ doors, lang }: { doors: StoryDoor[]; lang: Lang }) {
  const names = dict[lang].nav;
  return (
    <ul className={css.doors}>
      {doors.map((d) => (
        <li key={d.page}>
          <Link href={`${lang === "ar" ? "/ar" : ""}/${d.page}`} prefetch draggable={false} className={`group ${css.door}`}>
            <span className={css.stage}>
              <span className={css.turn}>
                <Plate media={d.media} title={d.plate} />
              </span>
            </span>
            <span className="block">
              <span className="flex items-center gap-2.5 text-xl font-bold text-ink transition-colors group-hover:text-brand-600 md:text-2xl">
                {names[d.page]}
                <span className="transition-transform group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1">
                  <LinkArrow className="size-5 text-brand-600" />
                </span>
              </span>
              <span className="mt-1 block text-ink-soft md:text-lg">{d.line}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
