import type { Metadata } from "next";
import Link from "next/link";
import { Search, Users, X } from "lucide-react";
import { getCustomers } from "@/lib/queries";
import { formatDateShort, formatDateTime, formatIDR } from "@/lib/format";
import { AdminPageHeader, DemoNote } from "@/components/admin/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Pelanggan" };

type SearchParams = Promise<{ q?: string }>;

export default async function AdminCustomersPage({ searchParams }: { searchParams: SearchParams }) {
  const { q = "" } = await searchParams;
  const query = q.trim().slice(0, 80);
  const customers = await getCustomers(query);

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Relasi"
        title="Pelanggan"
        description="Daftar akun pelanggan beserta ringkasan pesanan dan pembayaran. Password tidak pernah ditampilkan."
        actions={<DemoNote />}
      />

      <form action="/admin/customers" method="get" className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-paper p-3.5">
        <div className="relative min-w-0 flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-coffee/60" aria-hidden="true" />
          <label htmlFor="customer-search" className="sr-only">Cari pelanggan</label>
          <input
            id="customer-search"
            name="q"
            defaultValue={query}
            placeholder="Cari nama, email, atau nomor WhatsApp"
            className="h-10 w-full rounded-lg border border-border bg-cream/30 pl-9 pr-3 text-sm focus:border-coffee focus:outline-none focus:ring-2 focus:ring-coffee/15"
          />
        </div>
        <button type="submit" className="h-10 rounded-lg bg-espresso px-4 text-sm font-medium text-cream hover:bg-[#2c201a]">
          Cari
        </button>
        {query && (
          <Link href="/admin/customers" className="inline-flex h-10 items-center gap-1 rounded-lg px-2 text-[0.78rem] text-coffee hover:text-espresso">
            <X className="h-3.5 w-3.5" aria-hidden="true" /> Reset
          </Link>
        )}
        <span className="ml-auto text-[0.72rem] text-coffee">{customers.length} pelanggan</span>
      </form>

      {customers.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" aria-hidden="true" />}
          title="Tidak ada pelanggan"
          description={query ? "Tidak ada pelanggan yang cocok dengan pencarian." : "Akun pelanggan akan muncul di sini setelah registrasi."}
          action={query ? <ButtonLink href="/admin/customers" variant="outline">Hapus pencarian</ButtonLink> : undefined}
        />
      ) : (
        <>
          <div className="table-scroll hidden overflow-hidden rounded-2xl border border-border bg-paper lg:block">
            <table className="w-full min-w-[820px] text-sm">
              <thead className="bg-cream/60 text-left text-[0.66rem] uppercase tracking-wider text-coffee">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Pelanggan</th>
                  <th scope="col" className="px-3 py-3 font-semibold">WhatsApp</th>
                  <th scope="col" className="px-3 py-3 text-center font-semibold">Pesanan</th>
                  <th scope="col" className="px-3 py-3 text-right font-semibold">Total lunas</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Pesanan terakhir</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Terdaftar</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {customers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-cream/25">
                    <td className="px-4 py-3">
                      <p className="font-medium">{customer.name}</p>
                      <p className="text-[0.7rem] text-coffee">{customer.email}</p>
                    </td>
                    <td className="px-3 py-3 text-[0.8rem]">{customer.phone}</td>
                    <td className="px-3 py-3 text-center tabular-nums">{customer.order_count}</td>
                    <td className="px-3 py-3 text-right font-medium tabular-nums">{formatIDR(customer.paid_total)}</td>
                    <td className="px-3 py-3 text-[0.76rem] text-coffee">
                      {customer.last_order_at ? formatDateTime(customer.last_order_at) : "Belum pernah"}
                    </td>
                    <td className="px-3 py-3 text-[0.76rem] text-coffee">{formatDateShort(customer.created_at.slice(0, 10))}</td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/customers/${customer.id}`}
                        className="inline-flex rounded-full border border-border px-3 py-1 text-[0.72rem] font-medium hover:border-coffee/50"
                      >
                        Detail
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-2.5 lg:hidden">
            {customers.map((customer) => (
              <Link
                key={customer.id}
                href={`/admin/customers/${customer.id}`}
                className="block rounded-xl border border-border bg-paper p-4 hover:border-coffee/40"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium">{customer.name}</p>
                    <p className="truncate text-[0.72rem] text-coffee">{customer.email}</p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold tabular-nums">{formatIDR(customer.paid_total)}</p>
                </div>
                <p className="mt-2 text-[0.72rem] text-coffee">
                  {customer.order_count} pesanan · {customer.phone}
                </p>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
