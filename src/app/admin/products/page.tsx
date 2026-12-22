import type { Metadata } from "next";
import Link from "next/link";
import { Coffee, Plus, Search, X } from "lucide-react";
import { getAdminProducts } from "@/lib/queries";
import { formatIDR } from "@/lib/format";
import { AdminPageHeader, DemoNote } from "@/components/admin/page-header";
import { ProductRowActions } from "@/components/admin/product-row-actions";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ProductImage } from "@/components/site/product-image";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Kelola Produk" };

type SearchParams = Promise<{ q?: string }>;

export default async function AdminProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const { q = "" } = await searchParams;
  const query = q.trim().slice(0, 80);
  const products = await getAdminProducts(query);

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Katalog"
        title="Produk"
        description="Kelola menu, harga, ketersediaan, dan varian produk. Perubahan penting dicatat pada audit log."
        actions={
          <>
            <DemoNote />
            <ButtonLink href="/admin/products/new" size="sm" icon={<Plus className="h-4 w-4" aria-hidden="true" />}>
              Tambah Produk
            </ButtonLink>
          </>
        }
      />

      <form action="/admin/products" method="get" className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-paper p-3.5">
        <div className="relative min-w-0 flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-coffee/60" aria-hidden="true" />
          <label htmlFor="product-search" className="sr-only">Cari produk</label>
          <input
            id="product-search"
            name="q"
            defaultValue={query}
            placeholder="Cari nama produk atau kategori"
            className="h-10 w-full rounded-lg border border-border bg-cream/30 pl-9 pr-3 text-sm focus:border-coffee focus:outline-none focus:ring-2 focus:ring-coffee/15"
          />
        </div>
        <button type="submit" className="h-10 rounded-lg bg-espresso px-4 text-sm font-medium text-cream hover:bg-[#2c201a]">
          Cari
        </button>
        {query && (
          <Link href="/admin/products" className="inline-flex h-10 items-center gap-1 rounded-lg px-2 text-[0.78rem] text-coffee hover:text-espresso">
            <X className="h-3.5 w-3.5" aria-hidden="true" /> Reset
          </Link>
        )}
        <span className="ml-auto text-[0.72rem] text-coffee">{products.length} produk</span>
      </form>

      {products.length === 0 ? (
        <EmptyState
          icon={<Coffee className="h-6 w-6" aria-hidden="true" />}
          title="Belum ada produk"
          description={query ? "Tidak ada produk yang cocok dengan pencarian." : "Tambahkan produk pertama untuk mulai mengisi menu."}
          action={<ButtonLink href="/admin/products/new" variant="outline">Tambah produk</ButtonLink>}
        />
      ) : (
        <>
          <div className="table-scroll hidden overflow-hidden rounded-2xl border border-border bg-paper lg:block">
            <table className="w-full min-w-[820px] text-sm">
              <thead className="bg-cream/60 text-left text-[0.66rem] uppercase tracking-wider text-coffee">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Produk</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Kategori</th>
                  <th scope="col" className="px-3 py-3 text-right font-semibold">Harga</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Varian</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Ketersediaan</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-cream/25">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-border bg-[#e9dfcf]">
                          <ProductImage src={product.image_url} alt={product.name} />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium">{product.name}</p>
                          <p className="text-[0.68rem] text-coffee">/menu/{product.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-[0.8rem] text-coffee">{product.category_name}</td>
                    <td className="px-3 py-3 text-right font-medium tabular-nums">{formatIDR(product.base_price)}</td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-1">
                        {product.has_size === 1 && <Badge tone="neutral">Size</Badge>}
                        {product.has_temperature === 1 && <Badge tone="neutral">Suhu</Badge>}
                        {product.has_sugar === 1 && <Badge tone="neutral">Gula</Badge>}
                        {product.has_size + product.has_temperature + product.has_sugar === 0 && (
                          <span className="text-[0.7rem] text-coffee/70">Tanpa varian</span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <Badge tone={product.availability_status === "available" ? "success" : "danger"}>
                        {product.availability_status === "available" ? "Tersedia" : "Habis"}
                      </Badge>
                    </td>
                    <td className="px-3 py-3">
                      <Badge tone={product.is_active === 1 ? "olive" : "neutral"}>
                        {product.is_active === 1 ? "Aktif" : "Nonaktif"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/admin/products/${product.id}/edit`}
                          className="inline-flex rounded-full border border-border px-3 py-1 text-[0.72rem] font-medium hover:border-coffee/50"
                        >
                          Edit
                        </Link>
                        <ProductRowActions productId={product.id} productName={product.name} isActive={product.is_active === 1} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-2.5 lg:hidden">
            {products.map((product) => (
              <div key={product.id} className="rounded-xl border border-border bg-paper p-3.5">
                <div className="flex gap-3">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-border bg-[#e9dfcf]">
                    <ProductImage src={product.image_url} alt={product.name} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{product.name}</p>
                        <p className="text-[0.7rem] text-coffee">{product.category_name}</p>
                      </div>
                      <p className="shrink-0 text-sm font-semibold tabular-nums">{formatIDR(product.base_price)}</p>
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      <Badge tone={product.is_active === 1 ? "olive" : "neutral"}>
                        {product.is_active === 1 ? "Aktif" : "Nonaktif"}
                      </Badge>
                      <Badge tone={product.availability_status === "available" ? "success" : "danger"}>
                        {product.availability_status === "available" ? "Tersedia" : "Habis"}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="mt-2.5 flex items-center justify-end gap-1.5 border-t border-border pt-2.5">
                  <Link href={`/admin/products/${product.id}/edit`} className="rounded-full border border-border px-3 py-1 text-[0.72rem] font-medium">
                    Edit
                  </Link>
                  <ProductRowActions productId={product.id} productName={product.name} isActive={product.is_active === 1} />
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
