import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, Filter, Search, X } from "lucide-react";
import { getAdminOrders } from "@/lib/queries";
import { ORDER_STATUS_META, formatDateShort, formatDateTime, formatIDR } from "@/lib/format";
import { AdminPageHeader, DemoNote } from "@/components/admin/page-header";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/ui/status-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Kelola Pesanan" };

type SearchParams = Promise<{ q?: string; status?: string; payment?: string; date?: string }>;

const STATUS_OPTIONS = ["pending", "confirmed", "preparing", "ready", "completed", "cancelled"] as const;

export default async function AdminOrdersPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const filters = {
    q: (params.q ?? "").trim().slice(0, 80),
    status: params.status && STATUS_OPTIONS.includes(params.status as (typeof STATUS_OPTIONS)[number]) ? params.status : "",
    payment: params.payment === "paid" || params.payment === "unpaid" ? params.payment : "",
    date: params.date && /^\d{4}-\d{2}-\d{2}$/.test(params.date) ? params.date : "",
  };
  const orders = await getAdminOrders(filters);
  const hasFilters = Boolean(filters.q || filters.status || filters.payment || filters.date);

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Operasional"
        title="Pesanan"
        description="Cari pesanan, periksa detail pickup, lalu perbarui status sesuai alur yang diizinkan."
        actions={<DemoNote />}
      />

      <form action="/admin/orders" method="get" className="rounded-2xl border border-border bg-paper p-4">
        <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-5">
          <div className="relative xl:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-coffee/60" aria-hidden="true" />
            <label htmlFor="order-search" className="sr-only">Cari nomor pesanan atau pelanggan</label>
            <input
              id="order-search"
              name="q"
              defaultValue={filters.q}
              placeholder="Cari nomor pesanan / nama / email"
              className="h-10 w-full rounded-lg border border-border bg-cream/30 pl-9 pr-3 text-sm focus:border-coffee focus:outline-none focus:ring-2 focus:ring-coffee/15"
            />
          </div>
          <div>
            <label htmlFor="order-status" className="sr-only">Status pesanan</label>
            <select
              id="order-status"
              name="status"
              defaultValue={filters.status}
              className="h-10 w-full rounded-lg border border-border bg-cream/30 px-2.5 text-sm focus:border-coffee focus:outline-none"
            >
              <option value="">Semua status</option>
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>{ORDER_STATUS_META[status].label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="order-payment" className="sr-only">Status pembayaran</label>
            <select
              id="order-payment"
              name="payment"
              defaultValue={filters.payment}
              className="h-10 w-full rounded-lg border border-border bg-cream/30 px-2.5 text-sm focus:border-coffee focus:outline-none"
            >
              <option value="">Semua pembayaran</option>
              <option value="unpaid">Belum Dibayar</option>
              <option value="paid">Sudah Dibayar</option>
            </select>
          </div>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <CalendarDays className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-coffee/60" aria-hidden="true" />
              <label htmlFor="order-date" className="sr-only">Tanggal pickup</label>
              <input
                id="order-date"
                type="date"
                name="date"
                defaultValue={filters.date}
                className="h-10 w-full rounded-lg border border-border bg-cream/30 pl-8 pr-1.5 text-[0.76rem] focus:border-coffee focus:outline-none"
              />
            </div>
            <button type="submit" className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-espresso px-3.5 text-sm font-medium text-cream hover:bg-[#2c201a]">
              <Filter className="h-3.5 w-3.5" aria-hidden="true" /> Filter
            </button>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[0.72rem] text-coffee">
            Menampilkan {orders.length} pesanan{hasFilters ? " sesuai filter" : ""}.
          </p>
          {hasFilters && (
            <Link href="/admin/orders" className="inline-flex items-center gap-1 text-[0.74rem] text-coffee hover:text-espresso">
              <X className="h-3.5 w-3.5" aria-hidden="true" /> Reset filter
            </Link>
          )}
        </div>
      </form>

      {orders.length === 0 ? (
        <EmptyState
          icon={<Search className="h-6 w-6" aria-hidden="true" />}
          title="Tidak ada pesanan"
          description={hasFilters ? "Tidak ada pesanan yang cocok dengan filter saat ini." : "Pesanan baru akan muncul di sini setelah pelanggan checkout."}
          action={hasFilters ? <ButtonLink href="/admin/orders" variant="outline">Hapus filter</ButtonLink> : undefined}
        />
      ) : (
        <>
          <div className="table-scroll hidden overflow-hidden rounded-2xl border border-border bg-paper lg:block">
            <table className="w-full min-w-[880px] text-sm">
              <thead className="bg-cream/60 text-left text-[0.66rem] uppercase tracking-wider text-coffee">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Pesanan</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Pelanggan</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Pickup</th>
                  <th scope="col" className="px-3 py-3 text-right font-semibold">Total</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Pembayaran</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-cream/25">
                    <td className="px-4 py-3">
                      <Link href={`/admin/orders/${order.order_number}`} className="font-medium hover:text-coffee">
                        {order.order_number}
                      </Link>
                      <p className="text-[0.68rem] text-coffee">{formatDateTime(order.created_at)}</p>
                    </td>
                    <td className="px-3 py-3">
                      <p>{order.customer_name}</p>
                      <p className="text-[0.68rem] text-coffee">{order.customer_email}</p>
                    </td>
                    <td className="px-3 py-3 text-[0.78rem] text-coffee">
                      <p className="font-medium text-espresso">{formatDateShort(order.pickup_date)}</p>
                      <p>{order.pickup_time} WIB</p>
                    </td>
                    <td className="px-3 py-3 text-right font-medium tabular-nums">{formatIDR(order.total)}</td>
                    <td className="px-3 py-3"><OrderStatusBadge status={order.order_status} showIcon={false} /></td>
                    <td className="px-3 py-3"><PaymentStatusBadge status={order.payment_status} /></td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/orders/${order.order_number}`}
                        className="inline-flex rounded-full border border-border px-3 py-1 text-[0.72rem] font-medium hover:border-coffee/50"
                      >
                        Kelola
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-2.5 lg:hidden">
            {orders.map((order) => (
              <Link
                key={order.id}
                href={`/admin/orders/${order.order_number}`}
                className={cn(
                  "block rounded-xl border border-border bg-paper p-4 transition-colors hover:border-coffee/40",
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium">{order.order_number}</p>
                    <p className="text-[0.7rem] text-coffee">{order.customer_name} · {formatDateTime(order.created_at)}</p>
                  </div>
                  <p className="font-semibold tabular-nums">{formatIDR(order.total)}</p>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <OrderStatusBadge status={order.order_status} showIcon={false} />
                  <PaymentStatusBadge status={order.payment_status} />
                </div>
                <p className="mt-2 text-[0.72rem] text-coffee">
                  Pickup {formatDateShort(order.pickup_date)} · {order.pickup_time} WIB
                </p>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
