import { headers } from "next/headers";
import ViewMoreButton from "@/components/ViewMoreButton";
import { langFromPath } from "@/lib/i18n";

export default async function NotFound() {
  const ar = langFromPath((await headers()).get("x-pathname") ?? "/") === "ar";
  return (
    <main className="grid min-h-full place-items-center px-6 text-center text-ink">
      <div>
        <h1 className="text-3xl md:text-5xl font-bold">{ar ? "هذه الصفحة غير موجودة" : "This page does not exist"}</h1>
        <p className="mt-4 mb-8 text-ink-soft">
          {ar ? "ربما تغيّر الرابط أو كُتب بشكل خاطئ." : "The link may have changed, or it was typed wrong."}
        </p>
        <ViewMoreButton href={ar ? "/ar" : "/"} label={ar ? "الصفحة الرئيسية" : "Go to the home page"} rtl={ar} />
      </div>
    </main>
  );
}
