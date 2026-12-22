"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ShoppingBag, Trash2, TriangleAlert } from "lucide-react";
import type { CartSummary } from "@/lib/queries";
import { apiRequest } from "@/lib/client-api";
import { formatIDR } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Alert } from "@/components/ui/alert";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { ProductImage } from "@/components/site/product-image";

export function CartClient({ initialCart }: { initialCart: CartSummary }) {
  const router = useRouter();
  const [cart, setCart] = useState(initialCart);
  const [busyItem, setBusyItem] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function updateQuantity(itemId: string, quantity: number) {
    setBusyItem(itemId);
    setError("");
    const result = await apiRequest<{ cart: CartSummary }>("/api/cart", {
      method: "PATCH",
      body: { itemId, quantity },
    });
    setBusyItem(null);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setCart(result.data.cart);
    router.refresh();
  }

  async function removeItem(itemId: string) {
    setBusyItem(itemId);
    setError("");
    const result = await apiRequest<{ cart: CartSummary }>("/api/cart", {
      method: "DELETE",
      body: { itemId },
    });
    setBusyItem(null);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setCart(result.data.cart);
    router.refresh();
  }

  if (cart.items.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingBag className="h-6 w-6" aria-hidden="true" />}
        title="Keranjangmu masih kosong"
        description="Belum ada menu yang dipilih. Mulai dari kopi favorit atau lihat seluruh menu kami."
        action={
          <ButtonLink href="/menu" icon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}>
            Jelajahi menu
          </ButtonLink>
        }
      />
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
      <div className="space-y-3 lg:col-span-8">
        {cart.hasUnavailable && (
          <Alert variant="warning" title="Ada item yang tidak tersedia">
            Hapus item bertanda tidak tersedia sebelum melanjutkan ke checkout.
          </Alert>
        )}
        {error && <Alert variant="error">{error}</Alert>}

        {cart.items.map((item) => (
          <div
            key={item.id}
            className={cn(
              "flex gap-3 rounded-2xl border bg-paper p-3 sm:gap-4 sm:p-4",
              item.is_available ? "border-border" : "border-red-300 bg-red-50/40",
            )}
          >
            <Link
              href={`/menu/${item.slug}`}
              className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-border bg-[#e9dfcf] sm:h-24 sm:w-24"
            >
              <ProductImage src={item.image_url} alt={item.name} />
            </Link>

            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[0.68rem] font-medium uppercase tracking-wider text-coffee">
                    {item.category_name}
                  </p>
                  <Link href={`/menu/${item.slug}`} className="font-display text-[1.02rem] font-semibold leading-snug hover:text-coffee">
                    {item.name}
                  </Link>
                  {item.options_label && (
                    <p className="mt-0.5 text-[0.76rem] text-coffee">{item.options_label}</p>
                  )}
                  <p className="mt-1 text-[0.78rem] text-coffee">{formatIDR(item.unit_price)} / item</p>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  disabled={busyItem === item.id}
                  className="rounded-full p-2 text-coffee transition-colors hover:bg-red-50 hover:text-danger disabled:opacity-50"
                  aria-label={`Hapus ${item.name} dari keranjang`}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {!item.is_available && item.unavailable_reason && (
                <p className="mt-2 flex items-center gap-1.5 text-[0.74rem] font-medium text-danger">
                  <TriangleAlert className="h-3.5 w-3.5" aria-hidden="true" />
                  {item.unavailable_reason}
                </p>
              )}

              <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-3">
                <QuantityStepper
                  value={item.quantity}
                  onChange={(quantity) => updateQuantity(item.id, quantity)}
                  disabled={busyItem === item.id || !item.is_available}
                  size="sm"
                />
                <p className="text-sm font-semibold tabular-nums">{formatIDR(item.line_total)}</p>
              </div>
            </div>
          </div>
        ))}

        <div className="pt-1">
          <ButtonLink href="/menu" variant="ghost" size="sm">
            Lanjut belanja
          </ButtonLink>
        </div>
      </div>

      <aside className="lg:col-span-4 lg:sticky lg:top-28">
        <div className="rounded-2xl border border-border bg-paper p-5">
          <h2 className="text-lg">Ringkasan Keranjang</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex items-center justify-between gap-3 text-coffee">
              <dt>Jumlah item</dt>
              <dd className="tabular-nums">{cart.itemCount}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 text-coffee">
              <dt>Subtotal</dt>
              <dd className="tabular-nums">{formatIDR(cart.subtotal)}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-border pt-3 font-semibold">
              <dt>Total sementara</dt>
              <dd className="text-lg tabular-nums">{formatIDR(cart.subtotal)}</dd>
            </div>
          </dl>

          <p className="mt-3 text-[0.72rem] leading-relaxed text-coffee">
            Harga final divalidasi ulang di server saat checkout. Pembayaran QRIS dilakukan di kasir
            saat pengambilan.
          </p>

          {cart.hasUnavailable ? (
            <Button className="mt-4 w-full" disabled>
              Perbaiki item terlebih dahulu
            </Button>
          ) : (
            <ButtonLink
              href="/checkout"
              size="lg"
              className="mt-4 w-full"
              icon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              Lanjut ke Checkout
            </ButtonLink>
          )}

          <div className="mt-4 flex items-start gap-2 rounded-xl bg-cream/70 p-3 text-[0.72rem] leading-relaxed text-coffee">
            <ShoppingBag className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Pesanan hanya dapat diambil sendiri di gerai COUNTRY ROAD.</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
