import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { ensureSchema, getDb } from "@/lib/db";
import { projects } from "@/lib/schema";
import { serializeMedia } from "@/lib/media";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, ctx: Ctx) {
  const db = getDb();
  if (!db) return NextResponse.json({ error: "no_db" }, { status: 500 });
  const { id } = await ctx.params;
  const numId = Number(id);
  if (!Number.isFinite(numId)) return NextResponse.json({ error: "bad_id" }, { status: 400 });

  const body = await req.json();
  const updates = {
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
    await ensureSchema();
    const [updated] = await db.update(projects).set(updates).where(eq(projects.id, numId)).returning();
    if (!updated) return NextResponse.json({ error: "not_found" }, { status: 404 });
    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath("/ar");
    revalidatePath("/ar/projects");
    return NextResponse.json(updated);
  } catch (err) {
    return NextResponse.json({ error: errMsg(err) }, { status: 500 });
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const db = getDb();
  if (!db) return NextResponse.json({ error: "no_db" }, { status: 500 });
  const { id } = await ctx.params;
  const numId = Number(id);
  if (!Number.isFinite(numId)) return NextResponse.json({ error: "bad_id" }, { status: 400 });
  try {
    await ensureSchema();
    await db.delete(projects).where(eq(projects.id, numId));
    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath("/ar");
    revalidatePath("/ar/projects");
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: errMsg(err) }, { status: 500 });
  }
}

function errMsg(err: unknown) {
  return err instanceof Error ? err.message : String(err);
}
