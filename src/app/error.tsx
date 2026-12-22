"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Hanya catat pesan generik + digest. Jangan pernah mencetak data sensitif pengguna.
    console.error("[app] kesalahan tak terduga:", error.digest ?? "tanpa digest");
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-border bg-paper p-7 text-center shadow-soft">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-700">
          <AlertTriangle className="h-7 w-7" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-2xl">Terjadi gangguan kecil</h1>
        <p className="mt-2 text-sm leading-relaxed text-coffee">
          Halaman tidak dapat dimuat saat ini. Coba muat ulang. Jika masih gagal, kembali ke
          beranda dan lanjutkan dari sana.
        </p>
        {error.digest && (
          <p className="mt-3 rounded-lg bg-cream/70 px-3 py-2 font-mono text-[0.7rem] text-coffee">
            Kode: {error.digest}
          </p>
        )}
        <div className="mt-6 flex flex-col gap-2">
          <Button onClick={reset} icon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}>
            Coba lagi
          </Button>
          <Link
            href="/"
            className="rounded-full border border-espresso/25 px-5 py-2.5 text-sm font-medium hover:border-espresso/50 hover:bg-espresso/5"
          >
            Buka beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
