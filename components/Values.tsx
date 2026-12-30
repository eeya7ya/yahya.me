/** What he stands for, as beads in the colour of the snake. */
export default function Values({ values }: { values: string[] }) {
  return (
    <ul className="flex flex-wrap gap-x-7 gap-y-2.5">
      {values.map((v) => (
        <li key={v} className="flex items-center gap-2.5 text-base font-semibold text-ink md:text-lg">
          <span aria-hidden className="size-2.5 rounded-full bg-brand-500 ring-4 ring-brand-500/20" />
          {v}
        </li>
      ))}
    </ul>
  );
}
