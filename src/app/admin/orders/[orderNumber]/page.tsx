import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Clock3, MapPin, MessageSquare, UserRound } from "lucide-react";
import { getAdminOrder, getOrderHistory, getOrderItems, getPayment } from "@/lib/queries";
import { ADMIN_TRANSITIONS, PAYABLE_STATUSES } from "@/lib/order-status";
import { formatDateLong, formatDateTime, formatIDR } from "@/lib/format";
import { AdminPageHeader } from "@/components/admin/page-header";
import { AdminOrderActions } from "@/components/admin/admin-order-actions";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/ui/status-badge";
import { Badge } from "@/components/ui/badge";
import { OrderTimeline } from "@/components/site/order-timeline";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}): Promise<Metadata> {
  const { orderNumber } = await params;
  return { title: `Admin · ${orderNumber}` };
}

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const order = await getAdminOrder(orderNumber);
  if (!order) notFound();

  const items = await getOrderItems(order.id);
  const payment = await getPayment(order.id);
  const history = await getOrderHistory(order.id);

  return (
    <div className="space-y-5">
      <Link href="/admin/orders" className="inline-flex items-center gap-1 text-[0.8rem] text-coffee hover:text-espresso">
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Kembali ke daftar pesanan
      </Link>

      <AdminPageHeader
        eyebrow="Detail pesanan"
        title={order.order_number}
        description={`Dibuat ${formatDateTime(order.created_at)} WIB oleh ${order.customer_name}.`}
        actions={
          <>
            <OrderStatusBadge status={order.order_status} />
            <PaymentStatusBadge status={order.payment_status} />
          </>
        }
      />

      <div className="grid gap-5 xl:grid-cols-12 xl:items-start">
        <div className="space-y-5 xl:col-span-8">
          <section className="rounded-2xl border border-border bg-paper p-5">
            <h2 className="text-lg">Informasi Pelanggan & Pickup</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-cream/60 p-3.5">
                <p className="flex items-center gap-1.5 text-[0.68rem] uppercase tracking-wider text-coffee">
                  <UserRound className="h-3.5 w-3.5" aria-hidden="true" /> Pelanggan
                </p>
                <p className="mt-1 text-sm font-semibold">{order.customer_name}</p>
                <p className="text-[0.76rem] text-coffee">{order.customer_email}</p>
                <Link href={`/admin/customers/${order.user_id}`} className="mt-1 inline-block text-[0.72rem] font-medium text-coffee underline underline-offset-2">
                  Lihat profil pelanggan
                </Link>
              </div>
              <div className="rounded-xl bg-cream/60 p-3.5">
                <p className="flex items-center gap-1.5 text-[0.68rem] uppercase tracking-wider text-coffee">
                  <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" /> Jadwal pickup
                </p>
                <p className="mt-1 text-sm font-semibold">{formatDateLong(order.pickup_date)}</p>
                <p className="flex items-center gap-1 text-[0.78rem] text-coffee">
                  <Clock3 className="h-3 w-3" aria-hidden="true" /> {order.pickup_time} WIB · Self-pickup
                </p>
              </div>
              <div className="rounded-xl bg-cream/60 p-3.5">
                <p className="text-[0.68rem] uppercase tracking-wider text-coffee">Kontak pesanan</p>
                <p className="mt-1 text-sm font-semibold">{order.contact_name}</p>
                <p className="text-[0.78rem] text-coffee">{order.contact_phone}</p>
              </div>
              <div className="rounded-xl bg-cream/60 p-3.5">
                <p className="text-[0.68rem] uppercase tracking-wider text-coffee">Catatan pelanggan</p>
                <p className="mt-1 text-sm leading-relaxed text-espresso">
                  {order.customer_note ? `“${order.customer_note}”` : "Tidak ada catatan."}
                </p>
              </div>
            </div>
            <p className="mt-3 flex items-start gap-1.5 text-[0.72rem] text-coffee">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Self-pickup di gerai COUNTRY ROAD. Alamat gerai masih placeholder demo.
            </p>
          </section>

          <section className="overflow-hidden rounded-2xl border border-border bg-paper">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <h2 className="text-lg">Rincian Menu</h2>
              <Badge tone="coffee">{order.item_count} item</Badge>
            </div>
            <div className="table-scroll">
              <table className="w-full min-w-[540px] text-sm">
                <thead className="bg-cream/50 text-left text-[0.66rem] uppercase tracking-wider text-coffee">
                  <tr>
                    <th scope="col" className="px-5 py-2.5 font-semibold">Menu</th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">Varian</th>
                    <th scope="col" className="px-3 py-2.5 text-right font-semibold">Harga</th>
                    <th scope="col" className="px-3 py-2.5 text-right font-semibold">Qty</th>
                    <th scope="col" className="px-5 py-2.5 text-right font-semibold">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-5 py-3 font-medium">{item.product_name}</td>
                      <td className="px-3 py-3 text-[0.78rem] text-coffee">{item.options_summary || "—"}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{formatIDR(item.unit_price)}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{item.quantity}</td>
                      <td className="px-5 py-3 text-right font-medium tabular-nums">{formatIDR(item.line_total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between border-t border-border bg-cream/40 px-5 py-3.5">
              <span className="text-sm font-semibold">Total pesanan</span>
              <span className="font-display text-xl font-semibold tabular-nums">{formatIDR(order.total)}</span>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-paper p-5">
            <h2 className="text-lg">Riwayat Status</h2>
            <div className="mt-4">
              <OrderTimeline status={order.order_status} history={history} />
            </div>
            {history.length > 0 && (
              <details className="mt-4 border-t border-border pt-3">
                <summary className="cursor-pointer text-[0.78rem] font-medium text-coffee">Lihat log perubahan status</summary>
                <ul className="mt-2 space-y-1.5 text-[0.74rem] text-coffee">
                  {history.map((entry) => (
                    <li key={entry.id} className="flex flex-wrap gap-x-2">
                      <span className="font-medium text-espresso">{formatDateTime(entry.created_at)}</span>
                      <span>{entry.from_status ?? "baru"} → {entry.to_status}</span>
                      <span>oleh {entry.changed_by_label ?? "sistem"}</span>
                      {entry.note && <span className="italic">“{entry.note}”</span>}
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </section>
        </div>

        <div className="space-y-4 xl:col-span-4 xl:sticky xl:top-24">
          <section className="rounded-2xl border border-border bg-paper p-5">
            <h2 className="text-lg">Aksi Admin</h2>
            <p className="mt-1 text-[0.74rem] leading-relaxed text-coffee">
              Hanya transisi yang sah yang ditampilkan. Setiap perubahan dicatat pada audit log.
            </p>
            <div className="mt-4">
              <AdminOrderActions
                orderNumber={order.order_number}
                status={order.order_status}
                paymentStatus={order.payment_status}
                canRecordPayment={PAYABLE_STATUSES.includes(order.order_status)}
                allowedStatuses={ADMIN_TRANSITIONS[order.order_status] ?? []}
              />
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-paper p-5">
            <h2 className="text-lg">Pembayaran</h2>
            <dl className="mt-3 space-y-2 text-[0.8rem]">
              <div className="flex justify-between gap-3 text-coffee">
                <dt>Metode</dt>
                <dd className="font-medium text-espresso">QRIS di kasir</dd>
              </div>
              <div className="flex justify-between gap-3 text-coffee">
                <dt>Status</dt>
                <dd><PaymentStatusBadge status={order.payment_status} /></dd>
              </div>
              <div className="flex justify-between gap-3 text-coffee">
                <dt>Jumlah</dt>
                <dd className="font-medium tabular-nums text-espresso">{formatIDR(payment?.amount ?? order.total)}</dd>
              </div>
              <div className="flex justify-between gap-3 text-coffee">
                <dt>Waktu bayar</dt>
                <dd className="text-right font-medium text-espresso">{formatDateTime(payment?.paid_at)}</dd>
              </div>
              {payment?.recorded_by_label && (
                <div className="flex justify-between gap-3 text-coffee">
                  <dt>Dicatat oleh</dt>
                  <dd className="font-medium text-espresso">{payment.recorded_by_label}</dd>
                </div>
              )}
            </dl>
            <p className="mt-3 rounded-lg bg-cream/60 p-2.5 text-[0.68rem] leading-relaxed text-coffee">
              Website tidak memproses pembayaran online dan tidak menyimpan kredensial pembayaran.
              Admin hanya mencatat status pembayaran QRIS yang terjadi di kasir.
            </p>
          </section>

          <section className="rounded-2xl border border-border bg-paper p-5">
            <h2 className="flex items-center gap-2 text-lg">
              <MessageSquare className="h-4.5 w-4.5 text-coffee" aria-hidden="true" /> Metadata
            </h2>
            <dl className="mt-3 space-y-1.5 text-[0.74rem] text-coffee">
              <div className="flex justify-between gap-2">
                <dt>Dibuat</dt>
                <dd className="text-right">{formatDateTime(order.created_at)} WIB</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt>Diperbarui</dt>
                <dd className="text-right">{formatDateTime(order.updated_at)} WIB</dd>
              </div>
              {order.cancelled_at && (
                <div className="flex justify-between gap-2">
                  <dt>Dibatalkan</dt>
                  <dd className="text-right">{formatDateTime(order.cancelled_at)} WIB</dd>
                </div>
              )}
            </dl>
            {order.cancel_reason && (
              <p className="mt-2 rounded-lg bg-red-50 p-2.5 text-[0.72rem] text-red-900">{order.cancel_reason}</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
