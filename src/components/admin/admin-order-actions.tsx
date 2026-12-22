"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CircleDollarSign, Play, ShieldAlert } from "lucide-react";
import { apiRequest } from "@/lib/client-api";
import type { OrderStatus, PaymentStatus } from "@/lib/types";
import { ORDER_STATUS_META } from "@/lib/format";
import { Alert, FormError } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/modal";

type PendingAction =
  | { kind: "status"; status: OrderStatus; label: string }
  | { kind: "payment" }
  | null;

const ACTION_COPY: Record<string, { title: string; description: string; confirm: string }> = {
  confirmed: {
    title: "Konfirmasi pesanan ini?",
    description: "Pesanan akan ditandai Dikonfirmasi dan pelanggan dapat melihat perkembangannya.",
    confirm: "Konfirmasi pesanan",
  },
  preparing: {
    title: "Mulai menyiapkan pesanan?",
    description: "Status berubah menjadi Sedang Disiapkan. Pastikan pesanan sudah dikonfirmasi.",
    confirm: "Mulai siapkan",
  },
  ready: {
    title: "Tandai pesanan siap diambil?",
    description: "Pelanggan akan melihat status Siap Diambil dan dapat datang ke gerai.",
    confirm: "Tandai siap",
  },
  completed: {
    title: "Tandai pesanan selesai?",
    description: "Gunakan setelah pesanan diserahkan kepada pelanggan. Status ini tidak dapat diubah lagi.",
    confirm: "Tandai selesai",
  },
  cancelled: {
    title: "Batalkan pesanan ini?",
    description: "Pesanan akan dibatalkan oleh admin dan dicatat pada audit log. Tindakan ini tidak dapat dibatalkan.",
    confirm: "Batalkan pesanan",
  },
};

export function AdminOrderActions({
  orderNumber,
  status,
  paymentStatus,
  canRecordPayment,
  allowedStatuses,
}: {
  orderNumber: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  canRecordPayment: boolean;
  allowedStatuses: OrderStatus[];
}) {
  const router = useRouter();
  const [pending, setPending] = useState<PendingAction>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const forwardStatuses = allowedStatuses.filter((item) => item !== "cancelled");
  const canCancel = allowedStatuses.includes("cancelled");

  const dialogOpen = pending !== null;
  const actionCopy =
    pending?.kind === "status"
      ? ACTION_COPY[pending.status]
      : pending?.kind === "payment"
        ? {
            title: "Catat pembayaran QRIS sebagai lunas?",
            description:
              "Pastikan pembayaran sudah diterima di kasir. Status pembayaran akan berubah menjadi Sudah Dibayar dan tercatat pada audit log.",
            confirm: "Catat pembayaran",
          }
        : { title: "", description: "", confirm: "" };

  async function handleConfirm() {
    if (!pending) return;
    setLoading(true);
    setError("");

    const body =
      pending.kind === "payment"
        ? { action: "payment", paymentStatus: "paid" }
        : { action: "status", status: pending.kind === "status" ? pending.status : "cancelled" };

    const result = await apiRequest<{ message: string }>(`/api/admin/orders/${encodeURIComponent(orderNumber)}`, {
      method: "PATCH",
      body,
    });

    setLoading(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setFeedback(result.data.message ?? "Pesanan berhasil diperbarui.");
    setPending(null);
    router.refresh();
  }

  return (
    <div className="space-y-3">
      {feedback && <Alert variant="success">{feedback}</Alert>}
      {error && !dialogOpen && <FormError message={error} />}

      {forwardStatuses.length > 0 ? (
        <div className="space-y-2">
          {forwardStatuses.map((next, index) => {
            const copy = ACTION_COPY[next];
            const isFinal = next === "completed";
            return (
              <Button
                key={next}
                onClick={() => {
                  setError("");
                  setPending({ kind: "status", status: next, label: copy?.confirm ?? next });
                }}
                variant={isFinal ? "secondary" : index === 0 ? "primary" : "outline"}
                className="w-full"
                icon={<Play className="h-4 w-4" aria-hidden="true" />}
              >
                {copy?.confirm ?? ORDER_STATUS_META[next].label}
              </Button>
            );
          })}
        </div>
      ) : (
        <p className="rounded-xl border border-border bg-cream/60 p-3 text-[0.76rem] leading-relaxed text-coffee">
          {status === "cancelled"
            ? "Pesanan sudah dibatalkan. Tidak ada aksi status lanjutan."
            : "Pesanan sudah selesai. Tidak ada aksi status lanjutan yang tersedia."}
        </p>
      )}

      <div className="border-t border-border pt-3">
        {paymentStatus === "paid" ? (
          <p className="rounded-xl bg-emerald-50 p-3 text-[0.76rem] text-emerald-900">
            Pembayaran QRIS sudah tercatat lunas.
          </p>
        ) : canRecordPayment ? (
          <Button
            onClick={() => {
              setError("");
              setPending({ kind: "payment" });
            }}
            variant="secondary"
            className="w-full"
            icon={<CircleDollarSign className="h-4 w-4" aria-hidden="true" />}
          >
            Catat Pembayaran QRIS
          </Button>
        ) : (
          <p className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[0.74rem] leading-relaxed text-amber-900">
            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Pembayaran hanya dapat dicatat setelah pesanan dikonfirmasi.
          </p>
        )}
      </div>

      {canCancel && (
        <div className="border-t border-border pt-3">
          <Button
            onClick={() => {
              setError("");
              setPending({ kind: "status", status: "cancelled", label: "Batalkan pesanan" });
            }}
            variant="outline"
            className="w-full text-danger hover:border-danger/40 hover:bg-red-50"
          >
            Batalkan Pesanan
          </Button>
        </div>
      )}

      <ConfirmDialog
        open={dialogOpen}
        onClose={() => setPending(null)}
        onConfirm={handleConfirm}
        title={actionCopy.title}
        description={actionCopy.description}
        confirmLabel={actionCopy.confirm}
        variant={pending?.kind === "status" && pending.status === "cancelled" ? "danger" : "primary"}
        loading={loading}
      >
        <p className="text-sm text-coffee">
          Pesanan: <span className="font-semibold text-espresso">{orderNumber}</span>
        </p>
        <p className="mt-1 text-sm text-coffee">
          Status saat ini: <span className="font-semibold text-espresso">{ORDER_STATUS_META[status].label}</span>
        </p>
        {error && <FormError message={error} className="mt-3" />}
      </ConfirmDialog>
    </div>
  );
}
