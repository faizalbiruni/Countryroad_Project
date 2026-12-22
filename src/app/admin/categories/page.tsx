import type { Metadata } from "next";
import { getAllCategories } from "@/lib/queries";
import { AdminPageHeader, DemoNote } from "@/components/admin/page-header";
import { CategoryManager } from "@/components/admin/category-manager";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Kelola Kategori" };

export default async function AdminCategoriesPage() {
  const categories = await getAllCategories();

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Katalog"
        title="Kategori"
        description="Kelola pengelompokan menu. Kategori nonaktif tidak tampil di situs publik."
        actions={<DemoNote />}
      />
      <CategoryManager categories={categories} />
    </div>
  );
}
