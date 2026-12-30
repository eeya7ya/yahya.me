import type { SiteContent } from "./settings";

export type ContactLink = {
  key: "email" | "linkedin" | "github" | "website";
  href: string;
  /** What the card shows: the address itself, or the name in it. */
  text: string;
};

/** The ways to reach him that are filled in, in the order the card shows them. */
export function contactLinks({ contact }: SiteContent): ContactLink[] {
  const email = contact.email.trim().replace(/^mailto:/i, "");
  const site = (value: string) => {
    const url = value.trim();
    return !url || /^https?:/i.test(url) ? url : `https://${url}`;
  };
  const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/i, "").replace(/[/?#]+$/, "");
  const handle = (url: string) => bare(url).split("/").pop() ?? "";
  const [linkedin, github, website] = [site(contact.linkedin), site(contact.github), site(contact.website)];
  return [
    { key: "email" as const, href: email && `mailto:${email}`, text: email },
    { key: "linkedin" as const, href: linkedin, text: handle(linkedin) },
    { key: "github" as const, href: github, text: handle(github) },
    { key: "website" as const, href: website, text: bare(website) },
  ].filter((l) => l.href);
}
