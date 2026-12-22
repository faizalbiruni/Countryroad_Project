"use client";

import { useState } from "react";
import { Coffee, ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Gambar produk dengan fallback lokal (tanpa dangerouslySetInnerHTML).
 * URL gambar divalidasi di server; di sini hanya menampilkan sebagai <img>.
 */
export function ProductImage({
  src,
  alt,
  className,
  fallbackClassName,
  priority = false,
}: {
  src: string | null | undefined;
  alt: string;
  className?: string;
  fallbackClassName?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={cn(
          "flex h-full w-full flex-col items-center justify-center gap-2 bg-[#e9dfcf] text-coffee/60 paper-grain",
          fallbackClassName,
          className,
        )}
        role="img"
        aria-label={`${alt} — gambar contoh tidak tersedia`}
      >
        <Coffee className="h-9 w-9" aria-hidden="true" />
        <span className="flex items-center gap-1 text-[0.68rem] uppercase tracking-wider">
          <ImageOff className="h-3 w-3" aria-hidden="true" /> Foto contoh
        </span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
      className={cn("h-full w-full object-cover", className)}
    />
  );
}
