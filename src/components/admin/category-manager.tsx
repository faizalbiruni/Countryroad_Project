"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CakeSlice,
  Coffee,
  Cookie,
  Croissant,
  Leaf,
  Pencil,
  Plus,
  CupSoda,
} from "lucide-react";
import type { Category } from "@/lib/types";
import { apiRequest } from "@/lib/client-api";
import { categoryInputSchema } from "@/lib/validation";
import { Alert, FormError } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { CheckboxField, SelectField, TextareaField, TextInput } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";

export type CategoryWithCount = Category & { product_count: number };

export const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  coffee: <Coffee className="h-4 w-4" aria-hidden="true" />,
  leaf: <Leaf className="h-4 w-4" aria-hidden="true" />,
  croissant: <Croissant className="h-4 w-4" aria-hidden="true" />,
  cookie: <Cookie className="h-4 w-4" aria-hidden="true" />,
  cake: <CakeSlice className="h-4 w-4" aria-hidden="true" />,
  "cup-soda": <CupSoda className="h-4 w-4" aria-hidden="true" />,
};

type FormState = {
  id?: string;
  name: string;
  description: string;
  icon: string;
  isActive: boolean;
};

const EMPTY_FORM: FormState = {
  name: "",
  description: "",
  icon: "coffee",
  isActive: true,
};

export function CategoryManager({ categories }: { categories: CategoryWithCount[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");

  const closeModal = useCallback(() => {
    setOpen(false);
    setFormError("");
    setErrors({});
  }, []);

  function openCreate() {
    setForm(EMPTY_FORM);
    setErrors({});
    setFormError("");
    setOpen(true);
  }

  function openEdit(category: CategoryWithCount) {
    setForm({
      id: category.id,
      name: category.name,
      description: category.description ?? "",
      icon: category.icon ?? "coffee",
      isActive: category.is_active === 1,
    });
    setErrors({});
    setFormError("");
    setOpen(true);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFormError("");
    setErrors({});

    const parsed = categoryInputSchema.safeParse({
      name: form.name,
      description: form.description,
      icon: form.icon,
      isActive: form.isActive,
    });

    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0]?.toString() ?? "form";
        if (!fieldErrors[field]) fieldErrors[field] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    setSaving(true);
    const result = form.id
      ? await apiRequest<{ message: string }>(`/api/admin/categories/${form.id}`, {
          method: "PATCH",
          body: parsed.data,
        })
      : await apiRequest<{ message: string }>("/api/admin/categories", {
          method: "POST",
          body: parsed.data,
        });
    setSaving(false);

    if (!result.ok) {
      setFormError(result.error);
      if (result.details) setErrors(result.details);
      return;
    }

    setFeedback(result.data.message ?? "Kategori disimpan.");
    closeModal();
    router.refresh();
  }

  return (
    <div className="space-y-4">
      {feedback && <Alert variant="success">{feedback}</Alert>}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[0.8rem] text-coffee">
          {categories.length} kategori ·{" "}
          {categories.filter((category) => category.is_active === 1).length} aktif
        </p>
        <Button onClick={openCreate} size="sm" icon={<Plus className="h-4 w-4" aria-hidden="true" />}>
          Tambah Kategori
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {categories.map((category) => (
          <div
            key={category.id}
            className="flex flex-col rounded-2xl border border-border bg-paper p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-olive/10 text-olive">
                {CATEGORY_ICONS[category.icon ?? "coffee"] ?? (
                  <Coffee className="h-4 w-4" aria-hidden="true" />
                )}
              </span>
              <div className="flex flex-wrap justify-end gap-1">
                <Badge tone={category.is_active === 1 ? "olive" : "neutral"}>
                  {category.is_active === 1 ? "Aktif" : "Nonaktif"}
                </Badge>
                <Badge tone="coffee">{category.product_count} produk</Badge>
              </div>
            </div>

            <h3 className="mt-3 font-display text-lg font-semibold">{category.name}</h3>
            <p className="mt-0.5 text-[0.7rem] text-coffee/80">/menu?category={category.slug}</p>
            <p className="mt-2 line-clamp-2 min-h-[2.4rem] text-[0.8rem] leading-relaxed text-coffee">
              {category.description || "Belum ada deskripsi."}
            </p>

            <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
              <span className="text-[0.68rem] text-coffee">Urutan {category.sort_order}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => openEdit(category)}
                icon={<Pencil className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Edit
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={open}
        onClose={closeModal}
        title={form.id ? "Edit kategori" : "Tambah kategori"}
        description="Nama kategori digunakan pada filter menu pelanggan. Nonaktifkan kategori hanya jika tidak ada produk aktif di dalamnya."
        footer={
          <>
            <Button variant="outline" onClick={closeModal} disabled={saving}>
              Batal
            </Button>
            <Button type="submit" form="category-form" loading={saving}>
              {form.id ? "Simpan Perubahan" : "Tambah Kategori"}
            </Button>
          </>
        }
      >
        <form id="category-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
          {formError && <FormError message={formError} />}
          <TextInput
            label="Nama kategori"
            name="name"
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            error={errors.name}
            maxLength={40}
            required
          />
          <TextareaField
            label="Deskripsi singkat"
            name="description"
            rows={2}
            maxLength={180}
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
            error={errors.description}
            hint={`${form.description.length}/180 karakter.`}
          />
          <SelectField
            label="Ikon kategori"
            name="icon"
            value={form.icon}
            onChange={(event) => setForm({ ...form, icon: event.target.value })}
            error={errors.icon}
          >
            <option value="coffee">Coffee</option>
            <option value="leaf">Leaf</option>
            <option value="croissant">Croissant</option>
            <option value="cookie">Cookie</option>
            <option value="cake">Cake</option>
            <option value="cup-soda">Cup soda</option>
          </SelectField>
          <CheckboxField
            label="Aktifkan kategori"
            name="isActive"
            checked={form.isActive}
            onChange={(event) => setForm({ ...form, isActive: event.target.checked })}
            hint="Kategori nonaktif menyembunyikan semua produk di dalamnya dari menu."
          />
        </form>
      </Modal>
    </div>
  );
}
