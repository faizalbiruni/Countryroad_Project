import { NextResponse } from "next/server";
import { ApiError, jsonError, readJson } from "@/lib/api";
import { assertCsrf, requireCustomer } from "@/lib/auth";
import { addCartItem, getCartSummary, removeCartItem, updateCartItem } from "@/lib/cart";
import { rateLimit } from "@/lib/rate-limit";
import { cartAddSchema, cartRemoveSchema, cartUpdateSchema } from "@/lib/validation";

export async function GET() {
  try {
    const user = await requireCustomer();
    return NextResponse.json({ cart: await getCartSummary(user.id) }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireCustomer();
    await assertCsrf(request, user);

    const limit = rateLimit(`cart:${user.id}`, 60, 60 * 1000);
    if (limit.limited) throw new ApiError(429, "Terlalu banyak permintaan. Coba lagi sebentar.", "rate_limited");

    const data = cartAddSchema.parse(await readJson(request));
    await addCartItem(user.id, data);
    return NextResponse.json({
      cart: await getCartSummary(user.id),
      message: "Produk ditambahkan ke keranjang.",
    });
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireCustomer();
    await assertCsrf(request, user);
    const data = cartUpdateSchema.parse(await readJson(request));
    await updateCartItem(user.id, data.itemId, data.quantity);
    return NextResponse.json({
      cart: await getCartSummary(user.id),
      message: "Keranjang diperbarui.",
    });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await requireCustomer();
    await assertCsrf(request, user);
    const data = cartRemoveSchema.parse(await readJson(request));
    await removeCartItem(user.id, data.itemId);
    return NextResponse.json({
      cart: await getCartSummary(user.id),
      message: "Item dihapus dari keranjang.",
    });
  } catch (error) {
    return jsonError(error);
  }
}
