import { NextResponse } from "next/server";
import { ApiError, getClientIp, jsonError, readJson } from "@/lib/api";
import { assertCsrf, requireCustomer } from "@/lib/auth";
import { createOrder } from "@/lib/orders";
import { rateLimit } from "@/lib/rate-limit";
import { orderCreateSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  try {
    const user = await requireCustomer();
    await assertCsrf(request, user);

    const limit = rateLimit(`order:${user.id}`, 10, 60 * 1000);
    if (limit.limited) {
      throw new ApiError(429, "Terlalu banyak percobaan pemesanan. Tunggu sebentar.", "rate_limited");
    }

    const data = orderCreateSchema.parse(await readJson(request));
    const result = await createOrder(user, data, ip);

    return NextResponse.json(
      {
        orderNumber: result.orderNumber,
        total: result.total,
        message: "Pesanan berhasil dibuat. Menunggu konfirmasi admin.",
      },
      { status: 201 },
    );
  } catch (error) {
    return jsonError(error);
  }
}
