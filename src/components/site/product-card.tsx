import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import type { ProductWithCategory } from "@/lib/queries";
import { formatIDR } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { ProductImage } from "./product-image";

export function ProductCard({ product }: { product: ProductWithCategory }) {
  const soldOut = product.availability_status !== "available";

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-paper transition-all duration-300 hover:-translate-y-0.5 hover:border-coffee/40 hover:shadow-soft">
      <Link
        href={`/menu/${product.slug}`}
        className="relative block aspect-[4/3] overflow-hidden bg-[#e9dfcf]"
        aria-label={`Lihat detail ${product.name}`}
      >
        <ProductImage
          src={product.image_url}
          alt={product.name}
          className="transition-transform duration-500 group-hover:scale-[1.035]"
        />
        <div className="absolute left-3 top-3 flex gap-1.5">
          <Badge tone="coffee" className="bg-paper/95 backdrop-blur-sm">
            {product.category_name}
          </Badge>
          {product.is_featured === 1 && (
            <Badge tone="olive" className="bg-paper/95 backdrop-blur-sm">
              Favorit
            </Badge>
          )}
        </div>
        {soldOut && (
          <div className="absolute inset-0 flex items-center justify-center bg-espresso/45 backdrop-blur-[1px]">
            <span className="rounded-full bg-paper px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-espresso">
              Sedang Habis
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-[1.08rem] font-semibold leading-snug">
            <Link href={`/menu/${product.slug}`} className="hover:text-coffee">
              {product.name}
            </Link>
          </h3>
          <p className="shrink-0 text-sm font-semibold tabular-nums text-coffee">
            {formatIDR(product.base_price)}
          </p>
        </div>
        <p className="mt-2 line-clamp-2 text-[0.82rem] leading-relaxed text-coffee">
          {product.description}
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <span className="text-[0.72rem] font-medium text-coffee/80">
            {soldOut ? "Tidak dapat dipesan" : product.has_size === 1 ? "Tersedia varian" : "Siap dipesan"}
          </span>
          <Link
            href={`/menu/${product.slug}`}
            className="inline-flex items-center gap-1 rounded-full border border-espresso/15 px-3 py-1.5 text-xs font-semibold transition-colors hover:border-espresso/40 hover:bg-cream"
            aria-label={`Pilih ${product.name}`}
          >
            {soldOut ? "Detail" : "Pilih"}
            {soldOut ? (
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </Link>
        </div>
      </div>
    </article>
  );
}
