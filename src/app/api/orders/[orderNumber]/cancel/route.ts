import { NextResponse } from "next/server";
import { getClientIp, jsonError } from "@/lib/api";
import { assertCsrf, requireCustomer } from "@/lib/auth";
import { cancelOrderByCustomer } from "@/lib/orders";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ orderNumber: string }> },
) {
  const ip = getClientIp(request);
  try {
    const user = await requireCustomer();
    await assertCsrf(request, user);
    const { orderNumber } = await params;
    await cancelOrderByCustomer(user, orderNumber, ip);
    return NextResponse.json({
      message: "Pesanan berhasil dibatalkan.",
      orderNumber,
    });
  } catch (error) {
    return jsonError(error);
  }
}
