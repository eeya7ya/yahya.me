import { descriptionParts } from "@/lib/description";

/** A description as it was typed in the admin: one paragraph, or a list. */
export default function Description({ text, className = "" }: { text: string; className?: string }) {
  const { numbered, parts } = descriptionParts(text);
  if (parts.length === 0) return null;
  const look = `text-[15px] md:text-base leading-relaxed text-ink-soft ${className}`;
  if (parts.length === 1) return <p className={look}>{parts[0].text}</p>;
  const List = numbered ? "ol" : "ul";
  return (
    <List className={`space-y-1.5 ps-6 marker:text-brand-600 ${numbered ? "list-decimal" : "list-disc"} ${look}`}>
      {parts.map((part, i) => (
        <li key={i} className="ps-1">
          <span className={part.more.length > 0 ? "font-medium text-ink" : ""}>{part.text}</span>
          {part.more.map((line, k) => (
            <span key={k} className="block">
              {line}
            </span>
          ))}
        </li>
      ))}
    </List>
  );
}
