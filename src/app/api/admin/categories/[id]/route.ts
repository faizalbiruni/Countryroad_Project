import { NextResponse } from "next/server";
import { ApiError, getClientIp, jsonError, readJson } from "@/lib/api";
import { assertCsrf, requireAdmin } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { execute, queryOne } from "@/lib/db";
import { categoryInputSchema } from "@/lib/validation";
import type { Category } from "@/lib/types";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const ip = getClientIp(request);
  try {
    const admin = await requireAdmin();
    await assertCsrf(request, admin);
    const { id } = await params;

    const category = await queryOne<Category>("SELECT * FROM categories WHERE id = ?", id);
    if (!category) {
      throw new ApiError(404, "Kategori tidak ditemukan.", "category_not_found");
    }

    const data = categoryInputSchema.parse(await readJson(request));

    if (!data.isActive) {
      const activeProducts = await queryOne<{ count: number }>(
        "SELECT COUNT(*) AS count FROM products WHERE category_id = ? AND is_active = 1",
        id,
      );
      const count = Number(activeProducts?.count ?? 0);
      if (count > 0) {
        throw new ApiError(
          409,
          `Kategori masih digunakan oleh ${count} produk aktif. Nonaktifkan atau pindahkan produk tersebut terlebih dahulu.`,
          "category_in_use",
        );
      }
    }

    await execute(
      `UPDATE categories SET name = ?, description = ?, icon = ?, is_active = ?, updated_at = ?
        WHERE id = ?`,
      data.name,
      data.description || null,
      data.icon || "coffee",
      data.isActive ? 1 : 0,
      new Date().toISOString(),
      id,
    );

    await writeAudit({
      actorId: admin.id,
      actorLabel: admin.name,
      action: "category_updated",
      targetType: "category",
      targetId: data.name,
      result: "success",
      metadata: { is_active: data.isActive },
      ip,
    });

    return NextResponse.json({ id, message: "Kategori berhasil diperbarui." });
  } catch (error) {
    return jsonError(error);
  }
}
