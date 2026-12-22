import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarDays, ChevronRight, Clock3, Package, ShoppingBag } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { getUserOrders } from "@/lib/queries";
import { formatDateShort, formatDateTime, formatIDR } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/ui/status-badge";
import { ProductImage } from "@/components/site/product-image";
import { queryAll } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pesanan Saya",
  description: "Lihat dan kelola pesanan COUNTRY ROAD milikmu.",
};

type SearchParams = Promise<{ tab?: string }>;

type OrderThumb = { order_id: string; image_url: string | null; product_name: string };

export default async function MyOrdersPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/orders");
  if (user.role !== "customer") redirect("/admin/orders");

  const { tab } = await searchParams;
  const scope = tab === "history" ? "history" : "active";
  const orders = await getUserOrders(user.id, scope);

  const orderIds = orders.map((order) => order.id);
  const thumbs =
    orderIds.length > 0
      ? await queryAll<OrderThumb>(
          `SELECT DISTINCT ON (oi.order_id) oi.order_id, p.image_url, oi.product_name
             FROM order_items oi
             LEFT JOIN products p ON p.id = oi.product_id
            WHERE oi.order_id IN (${orderIds.map(() => "?").join(",")})
            ORDER BY oi.order_id, oi.id ASC`,
          ...orderIds,
        )
      : [];
  const thumbMap = new Map(thumbs.map((thumb) => [thumb.order_id, thumb]));

  return (
    <div className="container-page py-9 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kicker">Pesanan saya</p>
          <h1 className="mt-2 text-4xl leading-tight sm:text-5xl">Jejak jeda kamu.</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-coffee">
            Pantau status pesanan dan status pembayaran. Pesanan aktif dapat dibatalkan selama masih
            menunggu konfirmasi.
          </p>
        </div>
        <ButtonLink href="/menu" icon={<ShoppingBag className="h-4 w-4" aria-hidden="true" />}>
          Pesan lagi
        </ButtonLink>
      </div>

      <div className="mt-7 inline-flex rounded-full border border-border bg-paper p-1">
        {[
          { key: "active", label: "Aktif" },
          { key: "history", label: "Riwayat" },
        ].map((item) => (
          <Link
            key={item.key}
            href={item.key === "active" ? "/orders" : "/orders?tab=history"}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
              scope === item.key ? "bg-espresso text-cream" : "text-coffee hover:text-espresso",
            )}
          >
            {item.label}
          </Link>
        ))}
      </div>

      {orders.length === 0 ? (
        <EmptyState
          className="mt-6"
          icon={<Package className="h-6 w-6" aria-hidden="true" />}
          title={scope === "active" ? "Belum ada pesanan aktif" : "Belum ada riwayat pesanan"}
          description={
            scope === "active"
              ? "Saat kamu membuat pesanan, statusnya akan muncul di sini sampai pesanan selesai atau dibatalkan."
              : "Pesanan yang selesai atau dibatalkan akan tersimpan di tab riwayat."
          }
          action={
            <ButtonLink href="/menu" variant="outline">
              Mulai dari menu
            </ButtonLink>
          }
        />
      ) : (
        <div className="mt-5 space-y-3">
          {orders.map((order) => {
            const thumb = thumbMap.get(order.id);
            return (
              <Link
                key={order.id}
                href={`/orders/${order.order_number}`}
                className="group flex flex-col gap-3 rounded-2xl border border-border bg-paper p-4 transition-colors hover:border-coffee/40 sm:flex-row sm:items-center sm:gap-4"
              >
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-border bg-[#e9dfcf]">
                  <ProductImage src={thumb?.image_url ?? null} alt={thumb?.product_name ?? "Pesanan"} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-display text-[1.02rem] font-semibold">{order.order_number}</p>
                    <OrderStatusBadge status={order.order_status} />
                    <PaymentStatusBadge status={order.payment_status} />
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.76rem] text-coffee">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatDateShort(order.pickup_date)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                      {order.pickup_time} WIB
                    </span>
                    <span>Dibuat {formatDateTime(order.created_at)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-1">
                  <div className="text-right">
                    <p className="text-[0.68rem] uppercase tracking-wider text-coffee">{order.item_count} item</p>
                    <p className="font-semibold tabular-nums">{formatIDR(order.total)}</p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-coffee/60 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
