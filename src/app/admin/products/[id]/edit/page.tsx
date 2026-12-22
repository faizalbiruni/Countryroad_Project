import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { getAllCategories, getProductById } from "@/lib/queries";
import { AdminPageHeader } from "@/components/admin/page-header";
import { ProductForm } from "@/components/admin/product-form";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id);
  return { title: product ? `Edit · ${product.name}` : "Edit Produk" };
}

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) notFound();

  const categories = await getAllCategories();
  const largeOption = product.options?.find(
    (option) => option.option_type === "size" && option.option_name === "Large",
  );

  return (
    <div className="space-y-5">
      <Link
        href="/admin/products"
        className="inline-flex items-center gap-1 text-[0.8rem] text-coffee hover:text-espresso"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Kembali ke daftar produk
      </Link>

      <AdminPageHeader
        eyebrow="Katalog"
        title={`Edit ${product.name}`}
        description="Perubahan harga dan ketersediaan langsung berlaku untuk pesanan baru. Pesanan lama tetap memakai snapshot."
        actions={
          <Link
            href={`/menu/${product.slug}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-[0.76rem] font-medium hover:border-coffee/50"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /> Lihat di situs
          </Link>
        }
      />

      <ProductForm
        mode="edit"
        categories={categories.map((category) => ({
          id: category.id,
          name: category.name,
          is_active: category.is_active,
        }))}
        initial={{
          id: product.id,
          name: product.name,
          categoryId: product.category_id,
          description: product.description,
          basePrice: String(product.base_price),
          imageUrl: product.image_url ?? "",
          availabilityStatus: product.availability_status,
          isActive: product.is_active === 1,
          isFeatured: product.is_featured === 1,
          hasSize: product.has_size === 1,
          hasTemperature: product.has_temperature === 1,
          hasSugar: product.has_sugar === 1,
          largePriceDelta: String(largeOption?.price_delta ?? 0),
        }}
      />
    </div>
  );
}
