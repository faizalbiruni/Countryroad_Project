import { NextResponse } from "next/server";
import { ApiError, getClientIp, jsonError, readJson } from "@/lib/api";
import { assertCsrf, requireAdmin } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { execute, queryOne } from "@/lib/db";
import { newId } from "@/lib/ids";
import { syncProductOptions, uniqueProductSlug } from "@/lib/product-admin";
import { productInputSchema } from "@/lib/validation";
import type { Category } from "@/lib/types";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  try {
    const admin = await requireAdmin();
    await assertCsrf(request, admin);
    const data = productInputSchema.parse(await readJson(request));

    const category = await queryOne<Category>("SELECT * FROM categories WHERE id = ?", data.categoryId);
    if (!category) {
      throw new ApiError(422, "Kategori tidak ditemukan.", "category_not_found");
    }

    const id = newId();
    const slug = await uniqueProductSlug(data.name);
    const now = new Date().toISOString();

    await execute(
      `INSERT INTO products
        (id, category_id, name, slug, description, base_price, image_url, availability_status,
         is_active, is_featured, has_size, has_temperature, has_sugar, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      data.categoryId,
      data.name,
      slug,
      data.description,
      data.basePrice,
      data.imageUrl || null,
      data.availabilityStatus,
      data.isActive ? 1 : 0,
      data.isFeatured ? 1 : 0,
      data.hasSize ? 1 : 0,
      data.hasTemperature ? 1 : 0,
      data.hasSugar ? 1 : 0,
      now,
      now,
    );

    await syncProductOptions(id, data);

    await writeAudit({
      actorId: admin.id,
      actorLabel: admin.name,
      action: "product_created",
      targetType: "product",
      targetId: data.name,
      result: "success",
      metadata: { category: category.name, price: data.basePrice },
      ip,
    });

    return NextResponse.json({ id, slug, message: "Produk berhasil ditambahkan." }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
