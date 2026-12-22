"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ShieldCheck, UserPlus } from "lucide-react";
import { apiRequest } from "@/lib/client-api";
import { registerSchema } from "@/lib/validation";
import { FormError } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/ui/field";

type RegisterResponse = {
  user: { id: string; name: string; email: string; role: "customer" | "admin" };
  message: string;
};

function passwordStrength(password: string): { score: number; label: string; color: string } {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Za-z]/.test(password) && /[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score, label: "Lemah", color: "bg-red-400" };
  if (score <= 2) return { score, label: "Cukup", color: "bg-amber-400" };
  if (score === 3) return { score, label: "Baik", color: "bg-olive" };
  return { score, label: "Kuat", color: "bg-success" };
}

export function RegisterForm({ next }: { next?: string }) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  const strength = passwordStrength(form.password);

  function update(field: keyof typeof form, value: string) {
    setForm((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: "" }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFormError("");
    setErrors({});

    const parsed = registerSchema.safeParse(form);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0]?.toString() ?? "form";
        if (!fieldErrors[field]) fieldErrors[field] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    setLoading(true);
    const result = await apiRequest<RegisterResponse>("/api/auth/register", {
      method: "POST",
      body: parsed.data,
    });
    setLoading(false);

    if (!result.ok) {
      setFormError(result.error);
      if (result.details) {
        setErrors(result.details);
      }
      return;
    }

    const target = next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/admin")
      ? next
      : "/menu";
    router.push(target);
    router.refresh();
  }

  return (
    <div className="space-y-5">
      {formError && <FormError message={formError} />}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <TextInput
          label="Nama lengkap"
          name="name"
          autoComplete="name"
          placeholder="Nama kamu"
          value={form.name}
          onChange={(event) => update("name", event.target.value)}
          error={errors.name}
          required
        />
        <TextInput
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="nama@email.com"
          value={form.email}
          onChange={(event) => update("email", event.target.value)}
          error={errors.email}
          hint="Email digunakan untuk login dan tidak ditampilkan ke publik."
          required
        />
        <TextInput
          label="Nomor WhatsApp"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="08xx-xxxx-xxxx"
          value={form.phone}
          onChange={(event) => update("phone", event.target.value)}
          error={errors.phone}
          required
        />

        <div className="space-y-1.5">
          <div className="relative">
            <TextInput
              label="Password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Minimal 8 karakter, huruf + angka"
              value={form.password}
              onChange={(event) => update("password", event.target.value)}
              error={errors.password}
              className="pr-11"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-2 top-[1.85rem] flex h-8 w-8 items-center justify-center rounded-full text-coffee hover:bg-cream"
              aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {form.password && (
            <div className="flex items-center gap-2" aria-live="polite">
              <div className="flex flex-1 gap-1">
                {[1, 2, 3, 4].map((bar) => (
                  <span
                    key={bar}
                    className={`h-1.5 flex-1 rounded-full ${bar <= strength.score ? strength.color : "bg-border"}`}
                  />
                ))}
              </div>
              <span className="text-[0.7rem] font-medium text-coffee">Kekuatan: {strength.label}</span>
            </div>
          )}
        </div>

        <TextInput
          label="Konfirmasi password"
          name="confirmPassword"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          placeholder="Ulangi password"
          value={form.confirmPassword}
          onChange={(event) => update("confirmPassword", event.target.value)}
          error={errors.confirmPassword}
          required
        />

        <div className="flex items-start gap-2 rounded-xl border border-border bg-cream/50 p-3 text-[0.74rem] leading-relaxed text-coffee">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Password disimpan dalam bentuk hash, tidak pernah ditampilkan atau dicatat di log.
            Nomor WhatsApp hanya digunakan untuk keperluan pesanan.
          </span>
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full"
          loading={loading}
          icon={<UserPlus className="h-4 w-4" aria-hidden="true" />}
        >
          Buat Akun
        </Button>
      </form>

      <p className="text-center text-sm text-coffee">
        Sudah punya akun?{" "}
        <Link
          href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"}
          className="font-semibold text-espresso underline decoration-border underline-offset-4 hover:text-coffee"
        >
          Masuk di sini
        </Link>
      </p>
    </div>
  );
}
