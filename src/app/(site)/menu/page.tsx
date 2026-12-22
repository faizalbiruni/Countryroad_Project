import type { Metadata } from "next";
import Link from "next/link";
import { Search, SearchX, X } from "lucide-react";
import { getActiveCategories, getMenuProducts } from "@/lib/queries";
import { ProductCard } from "@/components/site/product-card";
import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Menu Kami",
  description: "Jelajahi menu kopi, non-coffee, pastry, dan camilan COUNTRY ROAD.",
};

type SearchParams = Promise<{ q?: string; category?: string }>;

function buildHref(params: { q?: string; category?: string }): string {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (params.category) search.set("category", params.category);
  const query = search.toString();
  return query ? `/menu?${query}` : "/menu";
}

export default async function MenuPage({ searchParams }: { searchParams: SearchParams }) {
  const { q = "", category = "" } = await searchParams;
  const categories = await getActiveCategories();
  const cleanQuery = q.trim().slice(0, 80);
  const activeCategory = categories.find((item) => item.slug === category);
  const products = await getMenuProducts({ q: cleanQuery, category: activeCategory?.slug ?? "" });

  return (
    <div className="container-page py-9 sm:py-12">
      <div className="max-w-2xl">
        <p className="kicker">Menu kami</p>
        <h1 className="mt-2 text-4xl leading-tight sm:text-5xl">Pilih jeda kamu hari ini.</h1>
        <p className="mt-3 text-[0.95rem] leading-relaxed text-coffee">
          Semua menu dapat dipesan online untuk diambil sendiri di gerai. Pilih kategori atau cari
          nama menu — harga di bawah adalah data demo.
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-border bg-paper p-4 sm:p-5">
        <form action="/menu" method="get" className="flex flex-col gap-2 sm:flex-row" role="search">
          {activeCategory && <input type="hidden" name="category" value={activeCategory.slug} />}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-coffee/70" aria-hidden="true" />
            <label htmlFor="menu-search" className="sr-only">
              Cari menu
            </label>
            <input
              id="menu-search"
              name="q"
              defaultValue={cleanQuery}
              maxLength={80}
              placeholder="Cari kopi, matcha, croissant…"
              className="w-full rounded-xl border border-border bg-cream/40 py-2.5 pl-10 pr-3.5 text-sm placeholder:text-coffee/55 focus:border-coffee focus:outline-none focus:ring-2 focus:ring-coffee/15"
            />
          </div>
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-espresso px-5 text-sm font-medium text-cream transition-colors hover:bg-[#2c201a]"
          >
            Cari menu
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={buildHref({ q: cleanQuery })}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-[0.78rem] font-medium transition-colors",
              !activeCategory
                ? "border-espresso bg-espresso text-cream"
                : "border-border bg-paper text-espresso hover:border-coffee/50",
            )}
          >
            Semua
          </Link>
          {categories.map((item) => (
            <Link
              key={item.id}
              href={buildHref({ q: cleanQuery, category: item.slug })}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-[0.78rem] font-medium transition-colors",
                activeCategory?.slug === item.slug
                  ? "border-espresso bg-espresso text-cream"
                  : "border-border bg-paper text-espresso hover:border-coffee/50",
              )}
            >
              {item.name}
            </Link>
          ))}
          {(cleanQuery || activeCategory) && (
            <Link href="/menu" className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[0.78rem] text-coffee hover:text-espresso">
              <X className="h-3.5 w-3.5" aria-hidden="true" /> Reset
            </Link>
          )}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[0.82rem] text-coffee">
          Menampilkan <strong className="text-espresso">{products.length}</strong> menu
          {activeCategory ? ` kategori ${activeCategory.name}` : ""}
          {cleanQuery ? ` untuk “${cleanQuery}”` : ""}.
        </p>
        <Badge tone="coffee">Harga data demo</Badge>
      </div>

      {products.length > 0 ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <EmptyState
          className="mt-6"
          icon={<SearchX className="h-6 w-6" aria-hidden="true" />}
          title="Menu tidak ditemukan"
          description="Coba kata kunci lain atau lihat semua kategori. Mungkin menu yang kamu cari sedang tidak dijual."
          action={
            <ButtonLink href="/menu" variant="outline">
              Lihat semua menu
            </ButtonLink>
          }
        />
      )}
    </div>
  );
}
