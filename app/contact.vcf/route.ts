import { loadContent } from "@/lib/settings";
import { contactFile } from "@/lib/vcard";

// Built on request: the details in the database are not there while the site is built.
export const dynamic = "force-dynamic";

export async function GET() {
  return new Response(contactFile(await loadContent()), {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": 'attachment; filename="Yahya-Khaled.vcf"',
    },
  });
}
