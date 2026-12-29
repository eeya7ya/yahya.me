import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { asc } from "drizzle-orm";
import { ensureSchema, getDb } from "@/lib/db";
import { projects } from "@/lib/schema";
import { serializeMedia } from "@/lib/media";

export const runtime = "nodejs";

export async function GET() {
  const db = getDb();
  if (!db) return NextResponse.json({ error: "no_db" }, { status: 500 });
  try {
    await ensureSchema();
    const rows = await db.select().from(projects).orderBy(asc(projects.sortOrder));
    return NextResponse.json(rows);
  } catch (err) {
    return NextResponse.json({ error: errMsg(err) }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const db = getDb();
  if (!db) return NextResponse.json({ error: "no_db" }, { status: 500 });
  try {
    await ensureSchema();
  } catch (err) {
    return NextResponse.json({ error: errMsg(err) }, { status: 500 });
  }
  const body = await req.json();
  const row = {
    year: String(body.year ?? ""),
    titleAr: String(body.titleAr ?? ""),
    titleEn: String(body.titleEn ?? ""),
    descAr: String(body.descAr ?? ""),
    descEn: String(body.descEn ?? ""),
    field: String(body.field ?? ""),
    media: serializeMedia(body.media),
    sortOrder: Number.isFinite(body.sortOrder) ? Number(body.sortOrder) : 0,
  };
  try {
    const [created] = await db.insert(projects).values(row).returning();
    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath("/ar");
    revalidatePath("/ar/projects");
    return NextResponse.json(created);
  } catch (err) {
    return NextResponse.json({ error: errMsg(err) }, { status: 500 });
  }
}

function errMsg(err: unknown) {
  return err instanceof Error ? err.message : String(err);
}
