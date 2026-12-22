import { NextResponse } from "next/server";
import { ApiError, getClientIp, jsonError, readJson } from "@/lib/api";
import { assertCsrf, requireAdmin } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { withTransaction } from "@/lib/db";
import { newId } from "@/lib/ids";
import { ADMIN_TRANSITIONS, PAYABLE_STATUSES, TRANSITION_LABELS } from "@/lib/order-status";
import { getAdminOrder, getPayment } from "@/lib/queries";
import { orderUpdateSchema } from "@/lib/validation";
import { ORDER_STATUS_META } from "@/lib/format";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ orderNumber: string }> },
) {
  const ip = getClientIp(request);
  try {
    const admin = await requireAdmin();
    await assertCsrf(request, admin);
    const { orderNumber } = await params;

    const order = await getAdminOrder(orderNumber);
    if (!order) {
      throw new ApiError(404, "Pesanan tidak ditemukan.", "order_not_found");
    }

    const data = orderUpdateSchema.parse(await readJson(request));
    let message = "Pesanan diperbarui.";

    if (data.action === "status") {
      const allowed = ADMIN_TRANSITIONS[order.order_status] ?? [];
      if (!allowed.includes(data.status)) {
        throw new ApiError(
          409,
          `Status tidak dapat diubah dari "${ORDER_STATUS_META[order.order_status].label}" ke "${ORDER_STATUS_META[data.status].label}".`,
          "invalid_transition",
        );
      }

      await withTransaction(async (tx) => {
        const now = new Date().toISOString();
        const isCancelled = data.status === "cancelled";
        const updated = await tx.execute(
          `UPDATE orders
              SET order_status = ?, updated_at = ?,
                  cancelled_at = CASE WHEN ? = 1 THEN ? ELSE cancelled_at END,
                  cancel_reason = CASE WHEN ? = 1 THEN ? ELSE cancel_reason END
            WHERE id = ? AND order_status = ?`,
          data.status,
          now,
          isCancelled ? 1 : 0,
          isCancelled ? now : null,
          isCancelled ? 1 : 0,
          isCancelled ? data.note || "Dibatalkan oleh admin." : null,
          order.id,
          order.order_status,
        );

        if (updated.changes === 0) {
          throw new ApiError(409, "Status pesanan sudah berubah. Muat ulang halaman.", "status_changed");
        }

        await tx.execute(
          `INSERT INTO order_status_history
            (id, order_id, from_status, to_status, changed_by, changed_by_label, note, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          newId(),
          order.id,
          order.order_status,
          data.status,
          admin.id,
          admin.name,
          data.note || null,
          now,
        );

        await writeAudit({
          actorId: admin.id,
          actorLabel: admin.name,
          action: "order_status_updated",
          targetType: "order",
          targetId: orderNumber,
          result: "success",
          metadata: { from: order.order_status, to: data.status },
          ip,
        });
      });

      message = `Status pesanan diubah: ${TRANSITION_LABELS[data.status] ?? data.status}.`;
    } else {
      if (order.payment_status === "paid") {
        throw new ApiError(409, "Pembayaran pesanan ini sudah tercatat lunas.", "already_paid");
      }
      if (!PAYABLE_STATUSES.includes(order.order_status)) {
        throw new ApiError(
          409,
          "Pembayaran hanya dapat dicatat setelah pesanan dikonfirmasi.",
          "payment_not_allowed",
        );
      }

      const payment = await getPayment(order.id);
      if (!payment) {
        throw new ApiError(404, "Data pembayaran tidak ditemukan.", "payment_not_found");
      }

      await withTransaction(async (tx) => {
        const now = new Date().toISOString();
        const updated = await tx.execute(
          `UPDATE payments
              SET payment_status = 'paid', paid_at = ?, recorded_by = ?, updated_at = ?
            WHERE order_id = ? AND payment_status = 'unpaid'`,
          now,
          admin.id,
          now,
          order.id,
        );

        if (updated.changes === 0) {
          throw new ApiError(409, "Pembayaran sudah tercatat oleh proses lain.", "already_paid");
        }

        await writeAudit({
          actorId: admin.id,
          actorLabel: admin.name,
          action: "payment_recorded",
          targetType: "order",
          targetId: orderNumber,
          result: "success",
          metadata: {
            method: "QRIS",
            payment_status: "paid",
            amount: payment.amount,
            note: data.note || null,
          },
          ip,
        });
      });

      message = "Pembayaran QRIS berhasil dicatat sebagai Sudah Dibayar.";
    }

    return NextResponse.json({ ok: true, message });
  } catch (error) {
    return jsonError(error);
  }
}
