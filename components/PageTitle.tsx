/** The heading of a page behind "View more", as on its slide. */
export default function PageTitle({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="px-4 text-center">
      <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-600">{subtitle}</span>
      <h2 className="mt-2 text-3xl font-bold text-ink sm:text-4xl md:text-5xl">{title}</h2>
    </div>
  );
}
