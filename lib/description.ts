export type DescriptionPart = { text: string; more: string[] };

/**
 * The parts of a description typed in the admin. "1. Wireless / Wi-Fi planning"
 * on two lines is one numbered part with a line under it; lines without numbers
 * are parts of their own.
 */
export function descriptionParts(text: string): { numbered: boolean; parts: DescriptionPart[] } {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const number = /^[\d\u0660-\u0669]{1,2}\s*[.)\-:]\s+/;
  const numbered = lines.filter((l) => number.test(l)).length > 1;
  const parts: DescriptionPart[] = [];
  for (const line of lines) {
    if (numbered && !number.test(line) && parts.length > 0) parts[parts.length - 1].more.push(line);
    else parts.push({ text: line.replace(numbered ? number : /^[-•*]\s+/, ""), more: [] });
  }
  return { numbered, parts };
}
