import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock3, PackageCheck, QrCode } from "lucide-react";
import { getMenuProducts, getProductBySlug } from "@/lib/queries";
import { getSessionUser } from "@/lib/auth";
import { formatIDR } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { ProductImage } from "@/components/site/product-image";
import { ProductCard } from "@/components/site/product-card";
import { AddToCartForm, type FormOption } from "@/components/site/add-to-cart-form";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  return {
    title: product?.name ?? "Detail Menu",
    description: product?.description,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const user = await getSessionUser();
  const options = product.options ?? [];
  const toFormOptions = (type: "size" | "temperature" | "sugar"): FormOption[] =>
    options
      .filter((option) => option.option_type === type && option.is_active === 1)
      .map((option) => ({ name: option.option_name, priceDelta: option.price_delta }));

  const related = (await getMenuProducts({ category: product.category_slug ?? "" }))
    .filter((item) => item.id !== product.id)
    .slice(0, 3);

  return (
    <div className="container-page py-8 sm:py-12">
      <nav className="text-[0.78rem] text-coffee" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-espresso">Beranda</Link>
        <span className="mx-2">/</span>
        <Link href="/menu" className="hover:text-espresso">Menu</Link>
        <span className="mx-2">/</span>
        <span className="text-espresso">{product.name}</span>
      </nav>

      <div className="mt-5 grid gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-[#e9dfcf] shadow-soft sm:aspect-[5/4]">
            <ProductImage src={product.image_url} alt={product.name} priority />
            {product.availability_status !== "available" && (
              <div className="absolute inset-0 flex items-center justify-center bg-espresso/45">
                <span className="rounded-full bg-paper px-4 py-1.5 text-xs font-semibold uppercase tracking-wider">
                  Sedang Habis
                </span>
              </div>
            )}
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
            {[
              { icon: <PackageCheck className="h-4 w-4" aria-hidden="true" />, label: "Self-pickup" },
              { icon: <QrCode className="h-4 w-4" aria-hidden="true" />, label: "QRIS kasir" },
              { icon: <Clock3 className="h-4 w-4" aria-hidden="true" />, label: "Slot pilihan" },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-border bg-paper px-2 py-2.5 text-[0.7rem] font-medium text-coffee">
                <span className="mx-auto mb-1 flex w-fit text-espresso">{item.icon}</span>
                {item.label}
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="coffee">{product.category_name}</Badge>
            {product.is_featured === 1 && <Badge tone="olive">Favorit</Badge>}
            <Badge tone={product.availability_status === "available" ? "success" : "danger"}>
              {product.availability_status === "available" ? "Tersedia" : "Tidak tersedia"}
            </Badge>
          </div>

          <h1 className="mt-3 text-4xl leading-tight sm:text-5xl">{product.name}</h1>
          <p className="mt-2 font-display text-xl text-coffee">{formatIDR(product.base_price)}</p>
          <p className="mt-4 text-[0.95rem] leading-relaxed text-coffee">{product.description}</p>

          <div className="mt-6 rounded-2xl border border-border bg-paper p-5">
            <AddToCartForm
              product={{
                id: product.id,
                name: product.name,
                basePrice: product.base_price,
                available: product.availability_status === "available",
                options: {
                  size: toFormOptions("size"),
                  temperature: toFormOptions("temperature"),
                  sugar: toFormOptions("sugar"),
                },
              }}
              isAuthenticated={Boolean(user)}
              isCustomer={user?.role === "customer"}
              isAdmin={user?.role === "admin"}
              loginHref={`/login?next=${encodeURIComponent(`/menu/${product.slug}`)}`}
            />
          </div>

          <div className="mt-4 flex items-center justify-between gap-3 text-[0.78rem] text-coffee">
            <Link href="/menu" className="inline-flex items-center gap-1.5 hover:text-espresso">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Kembali ke menu
            </Link>
            <Link href="/cart" className="hover:text-espresso">Lihat keranjang</Link>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="text-2xl">Menu lain di kategori {product.category_name}</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
