"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, LogIn, ShoppingBag } from "lucide-react";
import { apiRequest, firstError } from "@/lib/client-api";
import { formatIDR } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Alert } from "@/components/ui/alert";
import { Button, ButtonLink } from "@/components/ui/button";
import { QuantityStepper } from "@/components/ui/quantity-stepper";

export type FormOption = { name: string; priceDelta: number };
export type FormProduct = {
  id: string;
  name: string;
  basePrice: number;
  available: boolean;
  options: {
    size: FormOption[];
    temperature: FormOption[];
    sugar: FormOption[];
  };
};

const GROUP_LABELS: Record<"size" | "temperature" | "sugar", string> = {
  size: "Ukuran",
  temperature: "Suhu",
  sugar: "Tingkat Gula",
};

const GROUP_KEYS = ["size", "temperature", "sugar"] as const;

export function AddToCartForm({
  product,
  isCustomer,
  isAuthenticated,
  isAdmin,
  loginHref,
}: {
  product: FormProduct;
  isCustomer: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  loginHref: string;
}) {
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [selected, setSelected] = useState<Record<string, string>>({
    size: "",
    temperature: "",
    sugar: "",
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const groups = GROUP_KEYS.map((key) => ({ key, label: GROUP_LABELS[key], options: product.options[key] })).filter(
    (group) => group.options.length > 0,
  );

  const unitPrice = useMemo(() => {
    let price = product.basePrice;
    for (const group of groups) {
      const option = group.options.find((item) => item.name === selected[group.key]);
      if (option) price += option.priceDelta;
    }
    return price;
  }, [groups, product.basePrice, selected]);

  const total = unitPrice * quantity;

  function validate(): boolean {
    const errors: Record<string, string> = {};
    for (const group of groups) {
      if (!selected[group.key]) {
        errors[group.key] = `Silakan pilih ${group.label.toLowerCase()} terlebih dahulu.`;
      }
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFormError("");
    setSuccess("");

    if (!validate()) {
      setFormError("Lengkapi pilihan varian terlebih dahulu.");
      return;
    }

    setLoading(true);
    const result = await apiRequest<{ message?: string }>("/api/cart", {
      method: "POST",
      body: {
        productId: product.id,
        size: selected.size || null,
        temperature: selected.temperature || null,
        sugar: selected.sugar || null,
        quantity,
      },
    });
    setLoading(false);

    if (!result.ok) {
      setFormError(result.error);
      if (result.details) {
        setFieldErrors((previous) => ({
          ...previous,
          ...(firstError(result.details, "size") ? { size: firstError(result.details, "size")! } : {}),
        }));
      }
      if (result.status === 401) {
        router.push(loginHref);
      }
      return;
    }

    setSuccess("Berhasil ditambahkan ke keranjang.");
    router.refresh();
  }

  if (!product.available) {
    return (
      <div className="space-y-4">
        <Alert variant="warning" title="Menu sedang tidak tersedia">
          Produk ini sedang habis atau dinonaktifkan. Silakan pilih menu lain terlebih dahulu.
        </Alert>
        <ButtonLink href="/menu" variant="outline" className="w-full">
          Kembali ke menu
        </ButtonLink>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="space-y-4">
        <Alert variant="info" title="Masuk dulu untuk memesan">
          Pengunjung dapat melihat menu, tetapi perlu akun untuk menambahkan produk ke keranjang.
        </Alert>
        <ButtonLink
          href={loginHref}
          size="lg"
          className="w-full"
          icon={<LogIn className="h-4 w-4" aria-hidden="true" />}
        >
          Masuk untuk memesan
        </ButtonLink>
        <p className="text-center text-xs text-coffee">
          Belum punya akun?{" "}
          <Link href="/register" className="font-semibold underline decoration-border underline-offset-4 hover:text-espresso">
            Daftar gratis
          </Link>
        </p>
      </div>
    );
  }

  if (isAdmin || !isCustomer) {
    return (
      <Alert variant="info" title="Akun admin">
        Akun admin tidak dapat membuat pesanan pelanggan. Gunakan akun customer untuk mencoba alur pemesanan.
      </Alert>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {groups.map((group) => (
        <fieldset key={group.key} className="space-y-2">
          <legend className="text-[0.82rem] font-semibold">
            {group.label} <span className="text-danger" aria-hidden="true">*</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {group.options.map((option) => {
              const checked = selected[group.key] === option.name;
              return (
                <label
                  key={`${group.key}-${option.name}`}
                  className={cn(
                    "cursor-pointer rounded-full border px-3.5 py-2 text-[0.82rem] font-medium transition-colors",
                    checked
                      ? "border-espresso bg-espresso text-cream"
                      : "border-border bg-paper text-espresso hover:border-coffee/60",
                    fieldErrors[group.key] && !checked && "border-red-300",
                  )}
                >
                  <input
                    type="radio"
                    name={`${product.id}-${group.key}`}
                    value={option.name}
                    checked={checked}
                    onChange={() => {
                      setSelected((previous) => ({ ...previous, [group.key]: option.name }));
                      setFieldErrors((previous) => ({ ...previous, [group.key]: "" }));
                    }}
                    className="sr-only"
                  />
                  {option.name}
                  {option.priceDelta > 0 && (
                    <span className={cn("ml-1.5 text-[0.72rem]", checked ? "text-cream/80" : "text-coffee")}>
                      +{formatIDR(option.priceDelta)}
                    </span>
                  )}
                </label>
              );
            })}
          </div>
          {fieldErrors[group.key] && (
            <p role="alert" className="text-[0.76rem] font-medium text-danger">
              {fieldErrors[group.key]}
            </p>
          )}
        </fieldset>
      ))}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-cream/50 px-3.5 py-3">
        <div>
          <p className="text-[0.72rem] uppercase tracking-wider text-coffee">Jumlah</p>
          <QuantityStepper value={quantity} onChange={setQuantity} />
        </div>
        <div className="text-right">
          <p className="text-[0.72rem] uppercase tracking-wider text-coffee">Total sementara</p>
          <p className="font-display text-2xl font-semibold tabular-nums">{formatIDR(total)}</p>
          <p className="text-[0.68rem] text-coffee">{formatIDR(unitPrice)} / item</p>
        </div>
      </div>

      {formError && <Alert variant="error">{formError}</Alert>}
      {success && (
        <Alert variant="success" title={success}>
          <Link href="/cart" className="font-semibold underline underline-offset-2">
            Lihat keranjang
          </Link>{" "}
          atau lanjut memilih menu lain.
        </Alert>
      )}

      <Button
        type="submit"
        size="lg"
        className="w-full"
        loading={loading}
        icon={<ShoppingBag className="h-4 w-4" aria-hidden="true" />}
      >
        {success ? "Tambah lagi ke keranjang" : "Tambah ke Keranjang"}
      </Button>

      <p className="flex items-start gap-2 text-[0.72rem] leading-relaxed text-coffee">
        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Harga final dihitung ulang di server saat checkout. Pembayaran dilakukan QRIS di kasir.
      </p>
    </form>
  );
}
