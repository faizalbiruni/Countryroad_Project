import { NextResponse } from "next/server";
import { ApiError, getClientIp, jsonError, readJson } from "@/lib/api";
import { assertCsrf, requireAdmin } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { execute, queryOne } from "@/lib/db";
import { syncProductOptions } from "@/lib/product-admin";
import { productInputSchema } from "@/lib/validation";
import type { Category, Product } from "@/lib/types";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const ip = getClientIp(request);
  try {
    const admin = await requireAdmin();
    await assertCsrf(request, admin);
    const { id } = await params;

    const product = await queryOne<Product>("SELECT * FROM products WHERE id = ?", id);
    if (!product) {
      throw new ApiError(404, "Produk tidak ditemukan.", "product_not_found");
    }

    const data = productInputSchema.parse(await readJson(request));
    const category = await queryOne<Category>("SELECT * FROM categories WHERE id = ?", data.categoryId);
    if (!category) {
      throw new ApiError(422, "Kategori tidak ditemukan.", "category_not_found");
    }

    await execute(
      `UPDATE products
          SET category_id = ?, name = ?, description = ?, base_price = ?, image_url = ?,
              availability_status = ?, is_active = ?, is_featured = ?, has_size = ?,
              has_temperature = ?, has_sugar = ?, updated_at = ?
        WHERE id = ?`,
      data.categoryId,
      data.name,
      data.description,
      data.basePrice,
      data.imageUrl || null,
      data.availabilityStatus,
      data.isActive ? 1 : 0,
      data.isFeatured ? 1 : 0,
      data.hasSize ? 1 : 0,
      data.hasTemperature ? 1 : 0,
      data.hasSugar ? 1 : 0,
      new Date().toISOString(),
      id,
    );

    await syncProductOptions(id, data);

    await writeAudit({
      actorId: admin.id,
      actorLabel: admin.name,
      action: "product_updated",
      targetType: "product",
      targetId: data.name,
      result: "success",
      metadata: {
        is_active: data.isActive,
        availability: data.availabilityStatus,
        price: data.basePrice,
      },
      ip,
    });

    return NextResponse.json({ id, message: "Produk berhasil diperbarui." });
  } catch (error) {
    return jsonError(error);
  }
}
