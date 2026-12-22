import { NextResponse } from "next/server";
import { z } from "zod";
import { ApiError, getClientIp, jsonError, readJson } from "@/lib/api";
import { assertCsrf, requireAdmin } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { execute, queryOne } from "@/lib/db";
import type { Product } from "@/lib/types";

const schema = z
  .object({
    isActive: z.boolean().optional(),
    availabilityStatus: z.enum(["available", "sold_out"]).optional(),
  })
  .refine((data) => data.isActive !== undefined || data.availabilityStatus !== undefined, {
    message: "Tidak ada perubahan yang dikirim.",
  });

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

    const data = schema.parse(await readJson(request));
    const now = new Date().toISOString();

    await execute(
      `UPDATE products
          SET is_active = COALESCE(?, is_active),
              availability_status = COALESCE(?, availability_status),
              updated_at = ?
        WHERE id = ?`,
      data.isActive === undefined ? null : data.isActive ? 1 : 0,
      data.availabilityStatus ?? null,
      now,
      id,
    );

    await writeAudit({
      actorId: admin.id,
      actorLabel: admin.name,
      action: "product_updated",
      targetType: "product",
      targetId: product.name,
      result: "success",
      metadata: {
        is_active: data.isActive ?? Boolean(product.is_active),
        availability: data.availabilityStatus ?? product.availability_status,
      },
      ip,
    });

    return NextResponse.json({ ok: true, message: "Status produk diperbarui." });
  } catch (error) {
    return jsonError(error);
  }
}
