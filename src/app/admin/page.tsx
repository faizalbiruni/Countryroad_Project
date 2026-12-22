import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CircleDollarSign,
  DatabaseBackup,
  PackageCheck,
  ReceiptText,
  Timer,
  TriangleAlert,
  Users,
} from "lucide-react";
import { getDashboardStats, getBackupRecords, getRecentOrders, getPickupSlotAvailability } from "@/lib/queries";
import { formatDateTime, formatIDR } from "@/lib/format";
import { jakartaTodayISO } from "@/lib/pickup";
import { AdminPageHeader, DemoNote } from "@/components/admin/page-header";
import { StatCard } from "@/components/admin/stat-card";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/ui/status-badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const stats = await getDashboardStats();
  const recent = await getRecentOrders(6);
  const backups = await getBackupRecords(1);
  const lastBackup = backups[0];
  const today = jakartaTodayISO();
  const slots = await getPickupSlotAvailability(today);
  const totalSlots = slots.reduce((sum, slot) => sum + slot.capacity, 0);
  const bookedSlots = slots.reduce((sum, slot) => sum + slot.booked, 0);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Dashboard"
        title="Selamat datang di panel admin"
        description="Ringkasan operasional hari ini. Semua angka berasal dari data demo pada database lokal."
        actions={
          <>
            <DemoNote />
            <ButtonLink href="/admin/orders" size="sm" icon={<ReceiptText className="h-4 w-4" aria-hidden="true" />}>
              Kelola pesanan
            </ButtonLink>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Pesanan hari ini" value={stats.ordersToday} icon={<CalendarClock className="h-4 w-4" />} href="/admin/orders" hint="Berdasarkan tanggal dibuat" />
        <StatCard label="Menunggu konfirmasi" value={stats.pending} tone="warning" icon={<TriangleAlert className="h-4 w-4" />} href="/admin/orders?status=pending" hint="Perlu ditindaklanjuti" />
        <StatCard label="Sedang disiapkan" value={stats.preparing} tone="info" icon={<Timer className="h-4 w-4" />} href="/admin/orders?status=preparing" />
        <StatCard label="Siap diambil" value={stats.ready} tone="success" icon={<PackageCheck className="h-4 w-4" />} href="/admin/orders?status=ready" />
        <StatCard label="Selesai hari ini" value={stats.completed} icon={<PackageCheck className="h-4 w-4" />} href="/admin/orders?status=completed" />
        <StatCard label="Pendapatan hari ini" value={formatIDR(stats.revenueToday)} tone="success" icon={<CircleDollarSign className="h-4 w-4" />} hint="Hanya pembayaran tercatat lunas" />
      </div>

      <div className="grid gap-5 xl:grid-cols-12">
        <section className="overflow-hidden rounded-2xl border border-border bg-paper xl:col-span-8">
          <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
            <div>
              <h2 className="text-lg">Pesanan terbaru</h2>
              <p className="text-[0.74rem] text-coffee">Enam pesanan terakhir yang masuk.</p>
            </div>
            <Link href="/admin/orders" className="inline-flex items-center gap-1 text-[0.78rem] font-medium text-coffee hover:text-espresso">
              Semua pesanan <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {recent.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-coffee">Belum ada pesanan.</p>
          ) : (
            <>
              <div className="table-scroll hidden md:block">
                <table className="w-full min-w-[640px] text-sm">
                  <thead className="bg-cream/60 text-left text-[0.68rem] uppercase tracking-wider text-coffee">
                    <tr>
                      <th scope="col" className="px-5 py-2.5 font-semibold">Pesanan</th>
                      <th scope="col" className="px-3 py-2.5 font-semibold">Pelanggan</th>
                      <th scope="col" className="px-3 py-2.5 font-semibold">Pickup</th>
                      <th scope="col" className="px-3 py-2.5 text-right font-semibold">Total</th>
                      <th scope="col" className="px-3 py-2.5 font-semibold">Status</th>
                      <th scope="col" className="px-5 py-2.5 font-semibold">Bayar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {recent.map((order) => (
                      <tr key={order.id} className="hover:bg-cream/30">
                        <td className="px-5 py-3">
                          <Link href={`/admin/orders/${order.order_number}`} className="font-medium hover:text-coffee">
                            {order.order_number}
                          </Link>
                          <p className="text-[0.68rem] text-coffee">{formatDateTime(order.created_at)}</p>
                        </td>
                        <td className="px-3 py-3">{order.customer_name}</td>
                        <td className="px-3 py-3 text-[0.78rem] text-coffee">
                          {order.pickup_date} · {order.pickup_time}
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
                {recent.map((order) => (
                  <li key={order.id} className="px-4 py-3">
                    <Link href={`/admin/orders/${order.order_number}`} className="block">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-medium">{order.order_number}</p>
                        <p className="text-sm font-semibold tabular-nums">{formatIDR(order.total)}</p>
                      </div>
                      <p className="mt-0.5 text-[0.74rem] text-coffee">{order.customer_name} · {order.pickup_date} {order.pickup_time}</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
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

        <div className="space-y-4 xl:col-span-4">
          <Card className="p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg">Kesehatan backup</h2>
              <DatabaseBackup className="h-4.5 w-4.5 text-coffee" aria-hidden="true" />
            </div>
            {lastBackup ? (
              <>
                <p className="mt-3 text-sm font-semibold">
                  {lastBackup.status === "success" ? "Backup terakhir berhasil" : "Backup terakhir gagal"}
                </p>
                <p className="mt-0.5 text-[0.76rem] text-coffee">{formatDateTime(lastBackup.backup_time)} WIB</p>
                <p className="mt-2 break-all rounded-lg bg-cream/60 px-2.5 py-1.5 text-[0.68rem] text-coffee">
                  {lastBackup.storage_reference ?? "Tidak ada referensi penyimpanan"}
                </p>
                {lastBackup.notes && (
                  <p className="mt-2 text-[0.72rem] leading-relaxed text-coffee">
                    Catatan: {lastBackup.notes}
                  </p>
                )}
              </>
            ) : (
              <p className="mt-3 text-sm text-coffee">Belum ada catatan backup.</p>
            )}
            <Link href="/admin/backup" className="mt-3 inline-flex items-center gap-1 text-[0.78rem] font-medium text-coffee hover:text-espresso">
              Buka Backup & Recovery <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </Card>

          <Card className="p-5">
            <h2 className="text-lg">Slot pickup hari ini</h2>
            <p className="mt-1 text-[0.76rem] text-coffee">
              {bookedSlots} dari {totalSlots} kapasitas terpakai ({slots.length} slot).
            </p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-cream">
              <div
                className="h-full rounded-full bg-olive"
                style={{ width: `${totalSlots > 0 ? Math.min(100, Math.round((bookedSlots / totalSlots) * 100)) : 0}%` }}
              />
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {slots.slice(0, 6).map((slot) => (
                <span key={slot.time} className="rounded-full border border-border px-2 py-0.5 text-[0.66rem] text-coffee">
                  {slot.time} · {slot.remaining} sisa
                </span>
              ))}
            </div>
            <p className="mt-3 text-[0.68rem] text-coffee/80">Berdasarkan tanggal operasional {today} (WIB).</p>
          </Card>

          <Card className="p-5">
            <h2 className="text-lg">Akses cepat</h2>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {[
                { href: "/admin/products", label: "Produk", icon: <ReceiptText className="h-3.5 w-3.5" /> },
                { href: "/admin/categories", label: "Kategori", icon: <ReceiptText className="h-3.5 w-3.5" /> },
                { href: "/admin/customers", label: "Pelanggan", icon: <Users className="h-3.5 w-3.5" /> },
                { href: "/admin/audit", label: "Audit Log", icon: <ReceiptText className="h-3.5 w-3.5" /> },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-2 rounded-lg border border-border px-3 py-2.5 text-[0.78rem] font-medium transition-colors hover:border-coffee/50 hover:bg-cream/40"
                >
                  {item.icon}
                  {item.label}
                </Link>
              ))}
            </div>
            <p className="mt-3 text-[0.7rem] text-coffee">
              {stats.activeCustomers} pelanggan aktif · {stats.activeProducts} produk aktif.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
