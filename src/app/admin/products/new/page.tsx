import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getAllCategories } from "@/lib/queries";
import { AdminPageHeader, DemoNote } from "@/components/admin/page-header";
import { ProductForm } from "@/components/admin/product-form";
import { Alert } from "@/components/ui/alert";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Tambah Produk" };

export default async function NewProductPage() {
  const categories = await getAllCategories();
  const activeCategories = categories.filter((category) => category.is_active === 1);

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
        title="Tambah produk baru"
        description="Lengkapi informasi menu. Data akan divalidasi ulang di server sebelum disimpan."
        actions={<DemoNote />}
      />

      {activeCategories.length === 0 ? (
        <Alert variant="warning" title="Belum ada kategori aktif">
          Buat atau aktifkan kategori terlebih dahulu di{" "}
          <Link href="/admin/categories" className="font-semibold underline underline-offset-2">
            halaman kategori
          </Link>
          .
        </Alert>
      ) : (
        <ProductForm
          mode="create"
          categories={categories.map((category) => ({
            id: category.id,
            name: category.name,
            is_active: category.is_active,
          }))}
          initial={{
            name: "",
            categoryId: activeCategories[0]?.id ?? "",
            description: "",
            basePrice: "",
            imageUrl: "",
            availabilityStatus: "available",
            isActive: true,
            isFeatured: false,
            hasSize: false,
            hasTemperature: false,
            hasSugar: false,
            largePriceDelta: "0",
          }}
        />
      )}
    </div>
  );
}
