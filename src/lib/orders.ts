import { ApiError } from "./api";
import { writeAudit } from "./audit";
import { getCartSummary } from "./cart";
import { withTransaction } from "./db";
import { generateOrderNumber, newId } from "./ids";
import {
  getOrderCountForSlot,
  getSlotCapacity,
  getUserOrder,
} from "./queries";
import {
  addDaysISO,
  isPickupInPast,
  isValidISODate,
  isValidTimeHM,
  jakartaTodayISO,
  maxPickupDateISO,
} from "./pickup";
import type { SessionUser } from "./types";
import { formatDateLong, formatIDR } from "./format";

export type CreateOrderInput = {
  pickupDate: string;
  pickupTime: string;
  contactName: string;
  contactPhone: string;
  customerNote?: string;
};

const MAX_PICKUP_DAYS = 14;

export async function validatePickupSelection(pickupDate: string, pickupTime: string): Promise<void> {
  if (!isValidISODate(pickupDate) || !isValidTimeHM(pickupTime)) {
    throw new ApiError(422, "Tanggal atau jam pengambilan tidak valid.", "invalid_pickup");
  }

  const today = jakartaTodayISO();
  const maxDate = maxPickupDateISO(MAX_PICKUP_DAYS);
  if (pickupDate < today) {
    throw new ApiError(422, "Tanggal pengambilan sudah lewat.", "pickup_in_past");
  }
  if (pickupDate > maxDate) {
    throw new ApiError(
      422,
      `Tanggal pengambilan maksimal ${MAX_PICKUP_DAYS} hari ke depan.`,
      "pickup_too_far",
    );
  }

  const capacity = await getSlotCapacity(pickupTime);
  if (capacity === null) {
    throw new ApiError(422, "Slot pengambilan tidak tersedia.", "slot_invalid");
  }

  if (isPickupInPast(pickupDate, pickupTime)) {
    throw new ApiError(422, "Slot pengambilan sudah lewat. Pilih slot lain.", "slot_past");
  }

  const booked = await getOrderCountForSlot(pickupDate, pickupTime);
  if (booked >= capacity) {
    throw new ApiError(409, "Slot pengambilan ini sudah penuh. Pilih slot lain.", "slot_full");
  }
}

async function createUniqueOrderNumber(): Promise<string> {
  // Use global query via db helper through withTransaction isn't needed here; just try a few times.
  const { queryOne } = await import("./db");
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const candidate = generateOrderNumber();
    const exists = await queryOne<{ id: string }>(
      "SELECT id FROM orders WHERE order_number = ?",
      candidate,
    );
    if (!exists) return candidate;
  }
  throw new ApiError(500, "Gagal membuat nomor pesanan. Silakan coba lagi.", "order_number_failed");
}

/**
 * Membuat pesanan dari isi keranjang di server.
 * Harga, subtotal, dan total dihitung ulang dari database (BR-11).
 */
export async function createOrder(
  user: SessionUser,
  input: CreateOrderInput,
  ip: string,
): Promise<{ orderNumber: string; total: number }> {
  await validatePickupSelection(input.pickupDate, input.pickupTime);

  const summary = await getCartSummary(user.id);
  if (summary.items.length === 0) {
    throw new ApiError(400, "Keranjang Anda kosong.", "cart_empty");
  }
  if (summary.hasUnavailable) {
    const unavailable = summary.items.find((item) => !item.is_available);
    throw new ApiError(
      409,
      `Produk "${unavailable?.name ?? "tertentu"}" tidak tersedia. Hapus atau ganti item tersebut terlebih dahulu.`,
      "item_unavailable",
    );
  }

  return await withTransaction(async (tx) => {
    // Cek ulang kapasitas di dalam transaksi untuk mencegah pemesanan ganda.
    await validatePickupSelection(input.pickupDate, input.pickupTime);

    const orderId = newId();
    const orderNumber = await createUniqueOrderNumber();
    const now = new Date().toISOString();
    const note = (input.customerNote ?? "").trim();

    await tx.execute(
      `INSERT INTO orders
        (id, order_number, user_id, pickup_date, pickup_time, order_status, subtotal, total,
         customer_note, contact_name, contact_phone, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?)`,
      orderId,
      orderNumber,
      user.id,
      input.pickupDate,
      input.pickupTime,
      summary.subtotal,
      summary.subtotal,
      note,
      input.contactName,
      input.contactPhone,
      now,
      now,
    );

    for (const item of summary.items) {
      await tx.execute(
        `INSERT INTO order_items
          (id, order_id, product_id, product_name, options_summary, unit_price, quantity, line_total)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        newId(),
        orderId,
        item.product_id,
        item.name,
        item.options_label,
        item.unit_price,
        item.quantity,
        item.line_total,
      );
    }

    await tx.execute(
      `INSERT INTO payments (id, order_id, method, payment_status, amount, paid_at, recorded_by, created_at, updated_at)
       VALUES (?, ?, 'QRIS', 'unpaid', ?, NULL, NULL, ?, ?)`,
      newId(),
      orderId,
      summary.subtotal,
      now,
      now,
    );

    await tx.execute(
      `INSERT INTO order_status_history (id, order_id, from_status, to_status, changed_by, changed_by_label, note, created_at)
       VALUES (?, ?, NULL, 'pending', ?, ?, 'Pesanan dibuat pelanggan.', ?)`,
      newId(),
      orderId,
      user.id,
      user.name,
      now,
    );

    await tx.execute("DELETE FROM cart_items WHERE user_id = ?", user.id);

    await writeAudit({
      actorId: user.id,
      actorLabel: user.name,
      action: "order_created",
      targetType: "order",
      targetId: orderNumber,
      result: "success",
      metadata: {
        total: summary.subtotal,
        pickup_date: input.pickupDate,
        pickup_time: input.pickupTime,
        items: summary.itemCount,
      },
      ip,
    });

    return { orderNumber, total: summary.subtotal };
  });
}

export async function cancelOrderByCustomer(
  user: SessionUser,
  orderNumber: string,
  ip: string,
): Promise<void> {
  const order = await getUserOrder(user.id, orderNumber);
  if (!order) {
    // Jangan membocorkan apakah pesanan milik pengguna lain ada.
    throw new ApiError(404, "Pesanan tidak ditemukan.", "order_not_found");
  }
  if (order.order_status !== "pending") {
    throw new ApiError(
      409,
      "Pesanan hanya dapat dibatalkan selama status masih Menunggu Konfirmasi.",
      "cancel_not_allowed",
    );
  }

  await withTransaction(async (tx) => {
    const now = new Date().toISOString();
    const updated = await tx.execute(
      `UPDATE orders
          SET order_status = 'cancelled', cancelled_at = ?, cancel_reason = 'Dibatalkan oleh pelanggan.',
              updated_at = ?
        WHERE id = ? AND user_id = ? AND order_status = 'pending'`,
      now,
      now,
      order.id,
      user.id,
    );
    if (updated.changes === 0) {
      throw new ApiError(409, "Status pesanan sudah berubah. Muat ulang halaman.", "status_changed");
    }

    await tx.execute(
      `INSERT INTO order_status_history (id, order_id, from_status, to_status, changed_by, changed_by_label, note, created_at)
       VALUES (?, ?, 'pending', 'cancelled', ?, ?, 'Dibatalkan oleh pelanggan.', ?)`,
      newId(),
      order.id,
      user.id,
      user.name,
      now,
    );

    await writeAudit({
      actorId: user.id,
      actorLabel: user.name,
      action: "order_cancelled",
      targetType: "order",
      targetId: orderNumber,
      result: "success",
      metadata: { by: "customer" },
      ip,
    });
  });
}

export function describeOrderForAudit(orderNumber: string, total: number): string {
  return `${orderNumber} (${formatIDR(total)})`;
}

export function pickupSummary(pickupDate: string, pickupTime: string): string {
  return `${formatDateLong(pickupDate)} • ${pickupTime} WIB`;
}

export function defaultPickupDate(): string {
  return addDaysISO(jakartaTodayISO(), 1);
}
