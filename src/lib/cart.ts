import { ApiError } from "./api";
import { execute } from "./db";
import { getProductById, getCartRows, type CartLine, type CartSummary, type ProductWithCategory } from "./queries";
import { getProductOptions } from "./queries";
import type { ProductOption } from "./types";
import { newId } from "./ids";

export type SelectionInput = {
  size?: string | null;
  temperature?: string | null;
  sugar?: string | null;
};

export type ResolvedSelection = {
  size: string;
  temperature: string;
  sugar: string;
  labels: string[];
  unitPrice: number;
};

const OPTION_ORDER = ["size", "temperature", "sugar"] as const;

/**
 * Memvalidasi pilihan varian terhadap konfigurasi produk di database.
 * Harga TIDAK PERNAH diambil dari browser — hanya base_price + price_delta
 * dari database yang dihitung di server.
 */
export function resolveSelection(
  product: ProductWithCategory,
  options: ProductOption[],
  input: SelectionInput,
):
  | { ok: true; value: ResolvedSelection }
  | { ok: false; message: string } {
  const selected: Record<string, string> = {
    size: (input.size ?? "").trim(),
    temperature: (input.temperature ?? "").trim(),
    sugar: (input.sugar ?? "").trim(),
  };

  const flags: Record<string, number> = {
    size: product.has_size,
    temperature: product.has_temperature,
    sugar: product.has_sugar,
  };

  const labels: string[] = [];
  let unitPrice = product.base_price;

  for (const type of OPTION_ORDER) {
    const available = options.filter((option) => option.option_type === type && option.is_active === 1);
    const value = selected[type];

    if (!flags[type]) {
      if (value) {
        return { ok: false, message: "Produk ini tidak memiliki pilihan varian tersebut." };
      }
      continue;
    }

    if (!value) {
      return { ok: false, message: "Silakan pilih varian produk terlebih dahulu." };
    }

    const match = available.find((option) => option.option_name === value);
    if (!match) {
      return { ok: false, message: "Pilihan varian tidak valid atau sudah tidak tersedia." };
    }

    labels.push(match.option_name);
    unitPrice += match.price_delta;
  }

  return {
    ok: true,
    value: {
      size: flags.size ? selected.size : "",
      temperature: flags.temperature ? selected.temperature : "",
      sugar: flags.sugar ? selected.sugar : "",
      labels,
      unitPrice,
    },
  };
}

export async function addCartItem(
  userId: string,
  input: { productId: string; size?: string | null; temperature?: string | null; sugar?: string | null; quantity: number },
): Promise<void> {
  const product = await getProductById(input.productId);
  if (!product || product.is_active !== 1) {
    throw new ApiError(404, "Produk tidak ditemukan atau sudah tidak dijual.", "product_unavailable");
  }
  if (product.availability_status !== "available") {
    throw new ApiError(409, "Produk ini sedang tidak tersedia.", "product_sold_out");
  }

  const resolved = resolveSelection(product, product.options ?? [], input);
  if (!resolved.ok) {
    throw new ApiError(422, resolved.message, "invalid_option");
  }

  const now = new Date().toISOString();
  await execute(
    `INSERT INTO cart_items (id, user_id, product_id, size, temperature, sugar, quantity, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (user_id, product_id, size, temperature, sugar)
     DO UPDATE SET quantity = MIN(20, cart_items.quantity + excluded.quantity), updated_at = excluded.updated_at`,
    newId(),
    userId,
    product.id,
    resolved.value.size,
    resolved.value.temperature,
    resolved.value.sugar,
    input.quantity,
    now,
    now,
  );
}

export async function updateCartItem(userId: string, itemId: string, quantity: number): Promise<void> {
  const result = await execute(
    "UPDATE cart_items SET quantity = ?, updated_at = ? WHERE id = ? AND user_id = ?",
    quantity,
    new Date().toISOString(),
    itemId,
    userId,
  );
  if (result.changes === 0) {
    throw new ApiError(404, "Item keranjang tidak ditemukan.", "cart_item_not_found");
  }
}

export async function removeCartItem(userId: string, itemId: string): Promise<void> {
  const result = await execute("DELETE FROM cart_items WHERE id = ? AND user_id = ?", itemId, userId);
  if (result.changes === 0) {
    throw new ApiError(404, "Item keranjang tidak ditemukan.", "cart_item_not_found");
  }
}

/** Ringkasan keranjang + harga yang dihitung ulang dari data server. */
export async function getCartSummary(userId: string): Promise<CartSummary> {
  const rows = await getCartRows(userId);
  const items: CartLine[] = [];
  for (const row of rows) {
    const product = await getProductById(row.product_id);
    let unitPrice = row.base_price;
    let optionsLabel = "";
    let isAvailable = true;
    let unavailableReason: string | null = null;

    if (!product || product.is_active !== 1) {
      isAvailable = false;
      unavailableReason = "Produk sudah tidak dijual.";
    } else if (product.availability_status !== "available") {
      isAvailable = false;
      unavailableReason = "Produk sedang tidak tersedia.";
    } else {
      const resolved = resolveSelection(product, await getProductOptions(product.id), {
        size: row.size,
        temperature: row.temperature,
        sugar: row.sugar,
      });
      if (!resolved.ok) {
        isAvailable = false;
        unavailableReason = resolved.message;
      } else {
        unitPrice = resolved.value.unitPrice;
        optionsLabel = resolved.value.labels.join(" • ");
      }
    }

    if (!optionsLabel && isAvailable) {
      optionsLabel = [row.size, row.temperature, row.sugar].filter(Boolean).join(" • ");
    }

    items.push({
      ...row,
      unit_price: unitPrice,
      line_total: unitPrice * row.quantity,
      options_label: optionsLabel,
      is_available: isAvailable,
      unavailable_reason: unavailableReason,
    });
  }

  return {
    items,
    subtotal: items.reduce((sum, item) => sum + item.line_total, 0),
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    hasUnavailable: items.some((item) => !item.is_available),
  };
}
