import { execute, queryOne } from "./db";
import { newId, slugify } from "./ids";

export type ProductOptionFlags = {
  hasSize: boolean;
  hasTemperature: boolean;
  hasSugar: boolean;
  largePriceDelta: number;
};

export async function uniqueProductSlug(name: string, excludeId?: string): Promise<string> {
  const base = slugify(name);
  let candidate = base;
  let counter = 1;
  while (true) {
    const row = excludeId
      ? await queryOne<{ id: string }>("SELECT id FROM products WHERE slug = ? AND id <> ?", candidate, excludeId)
      : await queryOne<{ id: string }>("SELECT id FROM products WHERE slug = ?", candidate);
    if (!row) return candidate;
    counter += 1;
    candidate = `${base}-${counter}`;
  }
}

export async function uniqueCategorySlug(name: string, excludeId?: string): Promise<string> {
  const base = slugify(name);
  let candidate = base;
  let counter = 1;
  while (true) {
    const row = excludeId
      ? await queryOne<{ id: string }>("SELECT id FROM categories WHERE slug = ? AND id <> ?", candidate, excludeId)
      : await queryOne<{ id: string }>("SELECT id FROM categories WHERE slug = ?", candidate);
    if (!row) return candidate;
    counter += 1;
    candidate = `${base}-${counter}`;
  }
}

/**
 * Menyusun ulang pilihan varian produk sesuai flag dari admin.
 * Riwayat order tetap aman karena order_items menyimpan snapshot.
 */
export async function syncProductOptions(productId: string, flags: ProductOptionFlags): Promise<void> {
  await execute("DELETE FROM product_options WHERE product_id = ?", productId);

  const insert = async (type: string, optionName: string, delta: number, isDefault: boolean, sort: number) => {
    await execute(
      `INSERT INTO product_options
        (id, product_id, option_type, option_name, price_delta, is_default, is_active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, 1, ?)`,
      newId(),
      productId,
      type,
      optionName,
      delta,
      isDefault ? 1 : 0,
      sort,
    );
  };

  if (flags.hasSize) {
    await insert("size", "Regular", 0, true, 0);
    await insert("size", "Large", Math.max(0, flags.largePriceDelta), false, 1);
  }
  if (flags.hasTemperature) {
    await insert("temperature", "Hot", 0, true, 0);
    await insert("temperature", "Iced", 0, false, 1);
  }
  if (flags.hasSugar) {
    await insert("sugar", "Normal", 0, true, 0);
    await insert("sugar", "Less Sugar", 0, false, 1);
    await insert("sugar", "No Sugar", 0, false, 2);
  }
}
