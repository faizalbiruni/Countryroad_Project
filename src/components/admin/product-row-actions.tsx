"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PauseCircle, PlayCircle } from "lucide-react";
import { apiRequest } from "@/lib/client-api";
import { Alert, FormError } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/modal";

export function ProductRowActions({
  productId,
  productName,
  isActive,
}: {
  productId: string;
  productName: string;
  isActive: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  async function handleToggle() {
    setLoading(true);
    setError("");
    const result = await apiRequest<{ message: string }>(`/api/admin/products/${productId}/status`, {
      method: "PATCH",
      body: { isActive: !isActive },
    });
    setLoading(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setOpen(false);
    setFeedback(result.data.message);
    router.refresh();
  }

  return (
    <>
      {feedback && <Alert variant="success" className="mb-2 text-[0.72rem]">{feedback}</Alert>}
      {error && !open && <FormError message={error} className="mb-2" />}
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        icon={
          isActive ? (
            <PauseCircle className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
          )
        }
      >
        {isActive ? "Nonaktifkan" : "Aktifkan"}
      </Button>

      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={handleToggle}
        title={isActive ? "Nonaktifkan produk ini?" : "Aktifkan produk ini?"}
        description={
          isActive
            ? "Produk tidak akan tampil di menu pelanggan dan tidak dapat dipesan. Riwayat pesanan lama tetap aman."
            : "Produk akan kembali tampil di menu jika kategorinya juga aktif."
        }
        confirmLabel={isActive ? "Nonaktifkan" : "Aktifkan"}
        variant={isActive ? "danger" : "primary"}
        loading={loading}
      >
        <p className="text-sm text-coffee">
          Produk: <span className="font-semibold text-espresso">{productName}</span>
        </p>
        {error && <FormError message={error} className="mt-3" />}
      </ConfirmDialog>
    </>
  );
}
