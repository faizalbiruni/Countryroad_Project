"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Ban } from "lucide-react";
import { apiRequest } from "@/lib/client-api";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/modal";

export function CancelOrderButton({ orderNumber }: { orderNumber: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function handleCancel() {
    setLoading(true);
    setError("");
    const result = await apiRequest(`/api/orders/${encodeURIComponent(orderNumber)}/cancel`, {
      method: "POST",
      body: {},
    });
    setLoading(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setOpen(false);
    setDone(true);
    router.refresh();
  }

  if (done) {
    return (
      <Alert variant="success" title="Pesanan dibatalkan">
        Pesanan {orderNumber} telah dibatalkan. Kamu dapat membuat pesanan baru kapan saja.
      </Alert>
    );
  }

  return (
    <>
      {error && !open && (
        <Alert variant="error" className="mb-3">
          {error}
        </Alert>
      )}
      <Button
        variant="outline"
        size="md"
        onClick={() => setOpen(true)}
        icon={<Ban className="h-4 w-4" aria-hidden="true" />}
        className="text-danger hover:border-danger/40 hover:bg-red-50"
      >
        Batalkan Pesanan
      </Button>

      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={handleCancel}
        title="Batalkan pesanan ini?"
        description="Pesanan hanya dapat dibatalkan selama status masih Menunggu Konfirmasi. Tindakan ini tidak dapat dibatalkan."
        confirmLabel="Ya, batalkan pesanan"
        cancelLabel="Kembali"
        variant="danger"
        loading={loading}
      >
        <p className="text-sm text-coffee">
          Nomor pesanan: <span className="font-semibold text-espresso">{orderNumber}</span>
        </p>
        {error && <Alert variant="error" className="mt-3">{error}</Alert>}
      </ConfirmDialog>
    </>
  );
}
