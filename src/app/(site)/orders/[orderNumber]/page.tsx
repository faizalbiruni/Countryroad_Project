import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  MessageSquare,
  QrCode,
  ShieldCheck,
  Store,
  UserRound,
} from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import {
  getOrderHistory,
  getOrderItems,
  getPayment,
  getUserOrder,
} from "@/lib/queries";
import { formatDateLong, formatDateTime, formatIDR } from "@/lib/format";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/ui/status-badge";
import { OrderTimeline } from "@/components/site/order-timeline";
import { CancelOrderButton } from "@/components/site/cancel-order-button";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}): Promise<Metadata> {
  const { orderNumber } = await params;
  return { title: `Pesanan ${orderNumber}` };
}

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  const user = await getSessionUser();
  const { orderNumber } = await params;
  if (!user) redirect(`/login?next=${encodeURIComponent(`/orders/${orderNumber}`)}`);
  if (user.role === "admin") redirect(`/admin/orders/${encodeURIComponent(orderNumber)}`);

  const order = await getUserOrder(user.id, orderNumber);
  if (!order) notFound();

  const { created } = await searchParams;
  const items = await getOrderItems(order.id);
  const payment = await getPayment(order.id);
  const history = await getOrderHistory(order.id);

  return (
    <div className="container-page py-9 sm:py-12">
      <nav className="text-[0.78rem] text-coffee" aria-label="Breadcrumb">
        <Link href="/orders" className="inline-flex items-center gap-1 hover:text-espresso">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Pesanan Saya
        </Link>
        <span className="mx-2">/</span>
        <span className="text-espresso">{order.order_number}</span>
      </nav>

      {created === "1" && (
        <Alert variant="success" title="Pesanan berhasil dibuat" className="mt-4">
          Nomor pesananmu <strong>{order.order_number}</strong>. Status awal{" "}
          <strong>Menunggu Konfirmasi</strong> dan pembayaran <strong>Belum Dibayar</strong>. Tunggu
          konfirmasi admin, lalu ambil pesanan di gerai dan bayar QRIS di kasir.
        </Alert>
      )}

      <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="kicker">Detail pesanan</p>
          <div className="mt-1 flex flex-wrap items-center gap-2.5">
            <h1 className="text-3xl leading-tight sm:text-4xl">{order.order_number}</h1>
            <OrderStatusBadge status={order.order_status} />
            <PaymentStatusBadge status={order.payment_status} />
          </div>
          <p className="mt-2 text-[0.78rem] text-coffee">
            Dibuat {formatDateTime(order.created_at)} WIB · {order.item_count} item
          </p>
        </div>
        {order.order_status === "pending" ? (
          <CancelOrderButton orderNumber={order.order_number} />
        ) : order.order_status !== "cancelled" ? (
          <p className="max-w-xs rounded-xl border border-border bg-paper px-3.5 py-2.5 text-[0.74rem] leading-relaxed text-coffee">
            Pesanan sudah diproses. Pembatalan mandiri hanya tersedia saat status masih Menunggu
            Konfirmasi. Hubungi admin bila ada kendala.
          </p>
        ) : null}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-12 lg:items-start">
        <div className="space-y-5 lg:col-span-7">
          {/* Pickup */}
          <section className="rounded-2xl border border-border bg-paper p-5">
            <h2 className="flex items-center gap-2 text-lg">
              <Store className="h-4.5 w-4.5 text-coffee" aria-hidden="true" /> Pengambilan Self-Pickup
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-cream/60 p-3.5">
                <p className="flex items-center gap-1.5 text-[0.7rem] uppercase tracking-wider text-coffee">
                  <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" /> Tanggal
                </p>
                <p className="mt-1 text-sm font-semibold">{formatDateLong(order.pickup_date)}</p>
              </div>
              <div className="rounded-xl bg-cream/60 p-3.5">
                <p className="flex items-center gap-1.5 text-[0.7rem] uppercase tracking-wider text-coffee">
                  <Clock3 className="h-3.5 w-3.5" aria-hidden="true" /> Jam
                </p>
                <p className="mt-1 text-sm font-semibold">{order.pickup_time} WIB</p>
              </div>
            </div>
            <p className="mt-3 flex items-start gap-1.5 text-[0.74rem] leading-relaxed text-coffee">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Gerai COUNTRY ROAD — alamat masih placeholder demo. Tunjukkan nomor pesanan kepada
              kasir saat tiba.
            </p>
          </section>

          {/* Items */}
          <section className="overflow-hidden rounded-2xl border border-border bg-paper">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-lg">Rincian Menu</h2>
            </div>
            <ul className="divide-y divide-border/70">
              {items.map((item) => (
                <li key={item.id} className="flex items-start justify-between gap-3 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">
                      <span className="text-coffee">{item.quantity}×</span> {item.product_name}
                    </p>
                    {item.options_summary && (
                      <p className="mt-0.5 text-[0.74rem] text-coffee">{item.options_summary}</p>
                    )}
                    <p className="mt-0.5 text-[0.7rem] text-coffee/80">
                      {formatIDR(item.unit_price)} / item
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold tabular-nums">{formatIDR(item.line_total)}</p>
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-between border-t border-border bg-cream/40 px-5 py-3.5">
              <span className="text-sm font-semibold">Total</span>
              <span className="font-display text-xl font-semibold tabular-nums">{formatIDR(order.total)}</span>
            </div>
          </section>

          {/* Notes */}
          {(order.customer_note || order.cancel_reason) && (
            <section className="rounded-2xl border border-border bg-paper p-5">
              <h2 className="flex items-center gap-2 text-lg">
                <MessageSquare className="h-4.5 w-4.5 text-coffee" aria-hidden="true" /> Catatan
              </h2>
              {order.customer_note && (
                <p className="mt-2 text-sm leading-relaxed text-coffee">“{order.customer_note}”</p>
              )}
              {order.cancel_reason && (
                <p className="mt-2 rounded-xl bg-red-50 p-3 text-sm text-red-900">{order.cancel_reason}</p>
              )}
            </section>
          )}

          {/* Timeline */}
          <section className="rounded-2xl border border-border bg-paper p-5">
            <h2 className="text-lg">Status Pesanan</h2>
            <p className="mt-1 text-[0.78rem] text-coffee">
              Perubahan status dicatat beserta waktu dan pelakunya.
            </p>
            <div className="mt-4">
              <OrderTimeline status={order.order_status} history={history} />
            </div>
          </section>
        </div>

        <div className="space-y-5 lg:col-span-5">
          {/* Payment */}
          <section className="rounded-2xl border border-border bg-paper p-5">
            <h2 className="flex items-center gap-2 text-lg">
              <QrCode className="h-4.5 w-4.5 text-coffee" aria-hidden="true" /> Pembayaran
            </h2>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Badge tone="coffee">QRIS di Kasir</Badge>
              <PaymentStatusBadge status={order.payment_status} />
            </div>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-3 text-coffee">
                <dt>Metode</dt>
                <dd className="font-medium text-espresso">QRIS (di kasir)</dd>
              </div>
              <div className="flex justify-between gap-3 text-coffee">
                <dt>Jumlah</dt>
                <dd className="font-medium tabular-nums text-espresso">{formatIDR(payment?.amount ?? order.total)}</dd>
              </div>
              <div className="flex justify-between gap-3 text-coffee">
                <dt>Waktu bayar</dt>
                <dd className="font-medium text-espresso">{formatDateTime(payment?.paid_at)}</dd>
              </div>
              {payment?.recorded_by_label && (
                <div className="flex justify-between gap-3 text-coffee">
                  <dt>Dicatat oleh</dt>
                  <dd className="font-medium text-espresso">{payment.recorded_by_label}</dd>
                </div>
              )}
            </dl>
            <p className="mt-3 rounded-xl bg-cream/60 p-3 text-[0.72rem] leading-relaxed text-coffee">
              {order.payment_status === "paid"
                ? "Pembayaran telah diterima di kasir dan dicatat oleh admin."
                : "Belum ada pembayaran online. Bayar QRIS di kasir saat mengambil pesanan."}
            </p>
          </section>

          {/* Contact */}
          <section className="rounded-2xl border border-border bg-paper p-5">
            <h2 className="flex items-center gap-2 text-lg">
              <UserRound className="h-4.5 w-4.5 text-coffee" aria-hidden="true" /> Informasi Kontak
            </h2>
            <p className="mt-3 text-sm font-medium">{order.contact_name}</p>
            <p className="text-[0.82rem] text-coffee">{order.contact_phone}</p>
            <p className="text-[0.82rem] text-coffee">{order.customer_email}</p>
          </section>

          <section className="rounded-xl border border-border bg-cream/60 p-4">
            <p className="flex items-start gap-2 text-[0.74rem] leading-relaxed text-coffee">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              Pesanan ini hanya dapat dilihat oleh akunmu. Data pembayaran sensitif tidak disimpan
              di website — pembayaran QRIS dilakukan langsung di kasir.
            </p>
          </section>

          <div className="flex flex-col gap-2">
            <ButtonLink href="/orders" variant="outline" className="w-full">
              Kembali ke daftar pesanan
            </ButtonLink>
            {order.order_status === "completed" && (
              <ButtonLink href="/menu" className="w-full" icon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}>
                Pesan lagi
              </ButtonLink>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
