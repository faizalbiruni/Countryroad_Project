import { NextResponse } from "next/server";
import { getClientIp, jsonError, readJson } from "@/lib/api";
import { assertCsrf, requireAdmin } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { execute } from "@/lib/db";
import { newId } from "@/lib/ids";
import { uniqueCategorySlug } from "@/lib/product-admin";
import { categoryInputSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  try {
    const admin = await requireAdmin();
    await assertCsrf(request, admin);
    const data = categoryInputSchema.parse(await readJson(request));

    const id = newId();
    const now = new Date().toISOString();
    const slug = await uniqueCategorySlug(data.name);

    await execute(
      `INSERT INTO categories (id, name, slug, description, icon, is_active, sort_order, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, (SELECT COALESCE(MAX(sort_order), 0) + 1 FROM categories), ?, ?)`,
      id,
      data.name,
      slug,
      data.description || null,
      data.icon || "coffee",
      data.isActive ? 1 : 0,
      now,
      now,
    );

    await writeAudit({
      actorId: admin.id,
      actorLabel: admin.name,
      action: "category_created",
      targetType: "category",
      targetId: data.name,
      result: "success",
      ip,
    });

    return NextResponse.json({ id, slug, message: "Kategori berhasil ditambahkan." }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
