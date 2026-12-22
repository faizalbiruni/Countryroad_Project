"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Save, Sparkles, Trash2, Upload } from "lucide-react";
import { apiRequest } from "@/lib/client-api";
import { productInputSchema } from "@/lib/validation";
import { formatIDR } from "@/lib/format";
import { Alert, FormError } from "@/components/ui/alert";
import { Button, ButtonLink } from "@/components/ui/button";
import { CheckboxField, SelectField, TextareaField, TextInput } from "@/components/ui/field";
import { ProductImage } from "@/components/site/product-image";

export type ProductFormInitial = {
  id?: string;
  name: string;
  categoryId: string;
  description: string;
  basePrice: string;
  imageUrl: string;
  availabilityStatus: "available" | "sold_out";
  isActive: boolean;
  isFeatured: boolean;
  hasSize: boolean;
  hasTemperature: boolean;
  hasSugar: boolean;
  largePriceDelta: string;
};

export function ProductForm({
  mode,
  initial,
  categories,
}: {
  mode: "create" | "edit";
  initial: ProductFormInitial;
  categories: Array<{ id: string; name: string; is_active: number }>;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  function update<K extends keyof ProductFormInitial>(key: K, value: ProductFormInitial[K]) {
    setForm((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: "" }));
  }

  async function handleUpload(file: File) {
    setUploading(true);
    setUploadError("");
    const data = new FormData();
    data.append("file", file);

    const result = await apiRequest<{ url: string }>("/api/admin/uploads", {
      method: "POST",
      formData: data,
    });
    setUploading(false);

    if (!result.ok) {
      setUploadError(result.error);
      return;
    }
    update("imageUrl", result.data.url);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFormError("");
    setSuccess("");
    setErrors({});

    const parsed = productInputSchema.safeParse({
      name: form.name,
      categoryId: form.categoryId,
      description: form.description,
      basePrice: form.basePrice,
      imageUrl: form.imageUrl,
      availabilityStatus: form.availabilityStatus,
      isActive: form.isActive,
      isFeatured: form.isFeatured,
      hasSize: form.hasSize,
      hasTemperature: form.hasTemperature,
      hasSugar: form.hasSugar,
      largePriceDelta: form.largePriceDelta || "0",
    });

    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0]?.toString() ?? "form";
        if (!fieldErrors[field]) fieldErrors[field] = issue.message;
      }
      setErrors(fieldErrors);
      setFormError("Periksa kembali data produk yang diisi.");
      return;
    }

    setSaving(true);
    const result =
      mode === "create"
        ? await apiRequest<{ message: string }>("/api/admin/products", {
            method: "POST",
            body: parsed.data,
          })
        : await apiRequest<{ message: string }>(`/api/admin/products/${initial.id}`, {
            method: "PATCH",
            body: parsed.data,
          });
    setSaving(false);

    if (!result.ok) {
      setFormError(result.error);
      if (result.details) setErrors(result.details);
      return;
    }

    setSuccess(result.data.message ?? "Produk berhasil disimpan.");
    router.push("/admin/products");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-5 xl:grid-cols-12 xl:items-start" noValidate>
      <div className="space-y-5 xl:col-span-8">
        {formError && <FormError message={formError} />}

        <section className="rounded-2xl border border-border bg-paper p-5">
          <h2 className="text-lg">Informasi Produk</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <TextInput
              label="Nama produk"
              name="name"
              value={form.name}
              onChange={(event) => update("name", event.target.value)}
              error={errors.name}
              hint="Slug URL dibuat otomatis dari nama produk."
              maxLength={90}
              required
              containerClassName="sm:col-span-2"
            />
            <SelectField
              label="Kategori"
              name="categoryId"
              value={form.categoryId}
              onChange={(event) => update("categoryId", event.target.value)}
              error={errors.categoryId}
              required
            >
              <option value="">Pilih kategori</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                  {category.is_active === 0 ? " (nonaktif)" : ""}
                </option>
              ))}
            </SelectField>
            <TextInput
              label="Harga dasar"
              name="basePrice"
              type="number"
              inputMode="numeric"
              min={1000}
              max={1000000}
              step={500}
              value={form.basePrice}
              onChange={(event) => update("basePrice", event.target.value)}
              error={errors.basePrice}
              hint="Rupiah, tanpa titik. Contoh: 25000"
              required
            />
            <TextareaField
              label="Deskripsi"
              name="description"
              rows={4}
              maxLength={600}
              value={form.description}
              onChange={(event) => update("description", event.target.value)}
              error={errors.description}
              hint={`${form.description.length}/600 karakter.`}
              required
              containerClassName="sm:col-span-2"
            />
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-paper p-5">
          <h2 className="text-lg">Foto Produk</h2>
          <p className="mt-1 text-[0.78rem] leading-relaxed text-coffee">
            Gunakan URL gambar HTTPS atau unggah file JPG/PNG/WEBP/GIF maksimal 2 MB. SVG ditolak
            karena berisiko XSS.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_12rem]">
            <div className="space-y-3">
              <TextInput
                label="URL gambar"
                name="imageUrl"
                placeholder="https://… atau /uploads/…"
                value={form.imageUrl}
                onChange={(event) => update("imageUrl", event.target.value)}
                error={errors.imageUrl}
              />
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="sr-only"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) void handleUpload(file);
                    event.target.value = "";
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  loading={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  icon={<Upload className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  Unggah gambar
                </Button>
                {form.imageUrl && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => update("imageUrl", "")}
                    icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                  >
                    Hapus URL
                  </Button>
                )}
                {uploading && (
                  <span className="inline-flex items-center gap-1.5 text-[0.74rem] text-coffee">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> Mengunggah…
                  </span>
                )}
              </div>
              {uploadError && <Alert variant="error">{uploadError}</Alert>}
            </div>

            <div>
              <p className="text-[0.82rem] font-semibold">Pratinjau</p>
              <div className="mt-1.5 aspect-[4/3] overflow-hidden rounded-xl border border-border bg-[#e9dfcf]">
                <ProductImage src={form.imageUrl || null} alt="Pratinjau foto produk" />
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-paper p-5">
          <h2 className="text-lg">Varian Produk</h2>
          <p className="mt-1 text-[0.78rem] leading-relaxed text-coffee">
            Varian disusun ulang sesuai pilihan di bawah. Riwayat pesanan lama tetap aman karena
            menyimpan snapshot harga.
          </p>

          <div className="mt-4 space-y-3">
            <CheckboxField
              label="Ukuran (Regular / Large)"
              name="hasSize"
              checked={form.hasSize}
              onChange={(event) => update("hasSize", event.target.checked)}
              hint="Large dapat memiliki tambahan harga."
            />
            {form.hasSize && (
              <div className="pl-7">
                <TextInput
                  label="Tambahan harga Large"
                  name="largePriceDelta"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={50000}
                  step={500}
                  value={form.largePriceDelta}
                  onChange={(event) => update("largePriceDelta", event.target.value)}
                  error={errors.largePriceDelta}
                  hint="Rupiah, tanpa titik. Isi 0 bila tanpa tambahan."
                />
              </div>
            )}
            <CheckboxField
              label="Suhu (Hot / Iced)"
              name="hasTemperature"
              checked={form.hasTemperature}
              onChange={(event) => update("hasTemperature", event.target.checked)}
            />
            <CheckboxField
              label="Tingkat gula (Normal / Less Sugar / No Sugar)"
              name="hasSugar"
              checked={form.hasSugar}
              onChange={(event) => update("hasSugar", event.target.checked)}
            />
          </div>
        </section>
      </div>

      <aside className="space-y-4 xl:col-span-4 xl:sticky xl:top-24">
        {success && <Alert variant="success">{success}</Alert>}

        <section className="rounded-2xl border border-border bg-paper p-5">
          <h2 className="text-lg">Publikasi</h2>
          <div className="mt-3 space-y-3">
            <SelectField
              label="Ketersediaan"
              name="availabilityStatus"
              value={form.availabilityStatus}
              onChange={(event) =>
                update("availabilityStatus", event.target.value as ProductFormInitial["availabilityStatus"])
              }
              error={errors.availabilityStatus}
            >
              <option value="available">Tersedia</option>
              <option value="sold_out">Habis / tidak tersedia</option>
            </SelectField>
            <CheckboxField
              label="Aktifkan produk"
              name="isActive"
              checked={form.isActive}
              onChange={(event) => update("isActive", event.target.checked)}
              hint="Produk nonaktif tidak tampil di menu pelanggan."
            />
            <CheckboxField
              label="Tandai sebagai favorit"
              name="isFeatured"
              checked={form.isFeatured}
              onChange={(event) => update("isFeatured", event.target.checked)}
              hint="Favorit tampil di beranda."
            />
          </div>

          <div className="mt-4 rounded-xl bg-cream/60 p-3.5">
            <p className="text-[0.68rem] uppercase tracking-wider text-coffee">Pratinjau harga</p>
            <p className="mt-0.5 font-display text-xl font-semibold tabular-nums">
              {form.basePrice && Number(form.basePrice) >= 0 ? formatIDR(Number(form.basePrice)) : "—"}
            </p>
            {form.hasSize && Number(form.largePriceDelta) > 0 && (
              <p className="text-[0.72rem] text-coffee">
                Large +{formatIDR(Number(form.largePriceDelta))}
              </p>
            )}
          </div>

          <Button
            type="submit"
            size="lg"
            className="mt-4 w-full"
            loading={saving}
            icon={<Save className="h-4 w-4" aria-hidden="true" />}
          >
            {mode === "create" ? "Simpan Produk" : "Simpan Perubahan"}
          </Button>

          <ButtonLink href="/admin/products" variant="ghost" size="sm" className="mt-2 w-full">
            Batal dan kembali
          </ButtonLink>
        </section>

        <div className="rounded-xl border border-border bg-cream/60 p-4">
          <p className="flex items-center gap-1.5 text-[0.74rem] font-semibold">
            <Sparkles className="h-3.5 w-3.5 text-coffee" aria-hidden="true" /> Catatan keamanan
          </p>
          <ul className="mt-2 space-y-1.5 text-[0.7rem] leading-relaxed text-coffee">
            <li className="flex gap-1.5">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-coffee" aria-hidden="true" />
              Semua input divalidasi ulang di server dengan skema yang sama.
            </li>
            <li className="flex gap-1.5">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-coffee" aria-hidden="true" />
              Unggahan diperiksa berdasarkan magic bytes, bukan hanya ekstensi.
            </li>
            <li className="flex gap-1.5">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-coffee" aria-hidden="true" />
              Perubahan produk dicatat pada audit log tanpa data sensitif.
            </li>
          </ul>
        </div>

        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1 text-[0.78rem] text-coffee hover:text-espresso"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Kembali ke daftar produk
        </Link>
      </aside>
    </form>
  );
}
