import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Mail, Phone, ReceiptText, ShieldCheck, Wallet } from "lucide-react";
import { getCustomerById, getUserOrders } from "@/lib/queries";
import { formatDateShort, formatDateTime, formatIDR } from "@/lib/format";
import { AdminPageHeader } from "@/components/admin/page-header";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/ui/status-badge";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const customer = await getCustomerById(id);
  return { title: customer ? `Pelanggan · ${customer.name}` : "Detail Pelanggan" };
}

export default async function AdminCustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const customer = await getCustomerById(id);
  if (!customer) notFound();

  const orders = await getUserOrders(customer.id, "all");

  return (
    <div className="space-y-5">
      <Link href="/admin/customers" className="inline-flex items-center gap-1 text-[0.8rem] text-coffee hover:text-espresso">
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Kembali ke daftar pelanggan
      </Link>

      <AdminPageHeader
        eyebrow="Detail pelanggan"
        title={customer.name}
        description={`Terdaftar ${formatDateTime(customer.created_at)} WIB · ${customer.order_count} pesanan.`}
        actions={
          <Badge tone={customer.status === "active" ? "success" : "danger"}>
            {customer.status === "active" ? "Akun aktif" : "Akun nonaktif"}
          </Badge>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-border bg-paper p-4">
          <p className="flex items-center gap-1.5 text-[0.68rem] uppercase tracking-wider text-coffee">
            <Mail className="h-3.5 w-3.5" aria-hidden="true" /> Email
          </p>
          <p className="mt-1 break-all text-sm font-medium">{customer.email}</p>
        </div>
        <div className="rounded-xl border border-border bg-paper p-4">
          <p className="flex items-center gap-1.5 text-[0.68rem] uppercase tracking-wider text-coffee">
            <Phone className="h-3.5 w-3.5" aria-hidden="true" /> WhatsApp
          </p>
          <p className="mt-1 text-sm font-medium">{customer.phone}</p>
        </div>
        <div className="rounded-xl border border-border bg-paper p-4">
          <p className="flex items-center gap-1.5 text-[0.68rem] uppercase tracking-wider text-coffee">
            <ReceiptText className="h-3.5 w-3.5" aria-hidden="true" /> Total pesanan
          </p>
          <p className="mt-1 font-display text-xl font-semibold tabular-nums">{customer.order_count}</p>
          <p className="text-[0.68rem] text-coffee">
            Terakhir {customer.last_order_at ? formatDateTime(customer.last_order_at) : "—"}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-paper p-4">
          <p className="flex items-center gap-1.5 text-[0.68rem] uppercase tracking-wider text-coffee">
            <Wallet className="h-3.5 w-3.5" aria-hidden="true" /> Total lunas
          </p>
          <p className="mt-1 font-display text-xl font-semibold tabular-nums">{formatIDR(customer.paid_total)}</p>
          <p className="text-[0.68rem] text-coffee">Hanya pembayaran tercatat paid</p>
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-border bg-paper">
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
          <div>
            <h2 className="text-lg">Riwayat pesanan</h2>
            <p className="text-[0.74rem] text-coffee">Semua pesanan milik pelanggan ini, terbaru lebih dulu.</p>
          </div>
          <Badge tone="coffee">{orders.length} pesanan</Badge>
        </div>

        {orders.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-coffee">Pelanggan ini belum pernah membuat pesanan.</p>
        ) : (
          <>
            <div className="table-scroll hidden md:block">
              <table className="w-full min-w-[720px] text-sm">
                <thead className="bg-cream/50 text-left text-[0.66rem] uppercase tracking-wider text-coffee">
                  <tr>
                    <th scope="col" className="px-5 py-2.5 font-semibold">Pesanan</th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">Pickup</th>
                    <th scope="col" className="px-3 py-2.5 text-right font-semibold">Total</th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">Status</th>
                    <th scope="col" className="px-5 py-2.5 font-semibold">Pembayaran</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-cream/25">
                      <td className="px-5 py-3">
                        <Link href={`/admin/orders/${order.order_number}`} className="font-medium hover:text-coffee">
                          {order.order_number}
                        </Link>
                        <p className="text-[0.68rem] text-coffee">{formatDateTime(order.created_at)}</p>
                      </td>
                      <td className="px-3 py-3 text-[0.78rem] text-coffee">
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays className="h-3 w-3" aria-hidden="true" />
                          {formatDateShort(order.pickup_date)} · {order.pickup_time}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right font-medium tabular-nums">{formatIDR(order.total)}</td>
                      <td className="px-3 py-3"><OrderStatusBadge status={order.order_status} showIcon={false} /></td>
                      <td className="px-5 py-3"><PaymentStatusBadge status={order.payment_status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-border/70 md:hidden">
              {orders.map((order) => (
                <li key={order.id}>
                  <Link href={`/admin/orders/${order.order_number}`} className="block px-4 py-3 hover:bg-cream/30">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium">{order.order_number}</p>
                      <p className="text-sm font-semibold tabular-nums">{formatIDR(order.total)}</p>
                    </div>
                    <p className="mt-0.5 text-[0.72rem] text-coffee">
                      {formatDateShort(order.pickup_date)} · {order.pickup_time} WIB
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <OrderStatusBadge status={order.order_status} showIcon={false} />
                      <PaymentStatusBadge status={order.payment_status} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <div className="flex items-start gap-2 rounded-xl border border-border bg-cream/60 p-4 text-[0.74rem] leading-relaxed text-coffee">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          Halaman ini tidak menampilkan hash password, token sesi, atau data pembayaran sensitif.
          Data kontak hanya digunakan untuk keperluan pesanan.
        </span>
      </div>
    </div>
  );
}
