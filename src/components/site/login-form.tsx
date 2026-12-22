"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, Eye, EyeOff, LogIn, ShieldCheck } from "lucide-react";
import { apiRequest } from "@/lib/client-api";
import { Alert, FormError } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/ui/field";

type LoginResponse = {
  user: { id: string; name: string; email: string; role: "customer" | "admin" };
  redirectTo: string;
  message?: string;
};

const DEMO_ACCOUNTS = [
  { label: "Customer demo", email: "customer@countryroad.demo", password: "Customer#12345" },
  { label: "Admin demo", email: "adminlog123", password: "login123" },
];

function safeNextTarget(next: string | undefined, role: "customer" | "admin"): string {
  const candidate = next && next.startsWith("/") && !next.startsWith("//") ? next : null;
  if (role === "admin") {
    return candidate?.startsWith("/admin") ? candidate : "/admin";
  }
  return candidate && !candidate.startsWith("/admin") ? candidate : "/menu";
}

export function LoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [rateLimited, setRateLimited] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setRateLimited(false);
    setLoading(true);

    const result = await apiRequest<LoginResponse>("/api/auth/login", {
      method: "POST",
      body: { email, password },
    });
    setLoading(false);

    if (!result.ok) {
      setError(result.error);
      setRateLimited(result.status === 429 || result.code === "rate_limited");
      return;
    }

    router.push(safeNextTarget(next, result.data.user.role));
    router.refresh();
  }

  function fillDemo(account: (typeof DEMO_ACCOUNTS)[number]) {
    setEmail(account.email);
    setPassword(account.password);
    setError("");
  }

  return (
    <div className="space-y-5">
      {rateLimited && (
        <Alert variant="warning" title="Percobaan login dibatasi">
          Demi keamanan, percobaan login dibatasi sementara setelah beberapa kali gagal. Tunggu
          beberapa menit, lalu coba lagi.
        </Alert>
      )}
      {!rateLimited && error && <FormError message={error} />}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <TextInput
          label="Email atau Username"
          name="email"
          type="text"
          autoComplete="username"
          placeholder="nama@email.com atau username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <div className="space-y-1.5">
          <div className="relative">
            <TextInput
              label="Password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Masukkan password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              className="pr-11"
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
          <p className="text-[0.74rem] text-coffee">
            Pemulihan password belum tersedia pada versi MVP ini.
          </p>
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full"
          loading={loading}
          icon={<LogIn className="h-4 w-4" aria-hidden="true" />}
        >
          Masuk
        </Button>
      </form>

      <p className="text-center text-sm text-coffee">
        Belum punya akun?{" "}
        <Link
          href={next ? `/register?next=${encodeURIComponent(next)}` : "/register"}
          className="font-semibold text-espresso underline decoration-border underline-offset-4 hover:text-coffee"
        >
          Daftar sekarang
        </Link>
      </p>

      <div className="rounded-xl border border-dashed border-border bg-cream/50 p-3.5">
        <p className="flex items-center gap-1.5 text-[0.72rem] font-semibold uppercase tracking-wider text-coffee">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Akun demo untuk pengujian
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {DEMO_ACCOUNTS.map((account) => (
            <button
              key={account.email}
              type="button"
              onClick={() => fillDemo(account)}
              className="rounded-full border border-border bg-paper px-3 py-1.5 text-[0.74rem] font-medium transition-colors hover:border-coffee/50"
            >
              {account.label}
            </button>
          ))}
        </div>
        <p className="mt-2 flex items-start gap-1.5 text-[0.7rem] leading-relaxed text-coffee/80">
          <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
          Kredensial demo hanya untuk lingkungan lokal. Jangan gunakan untuk data nyata.
        </p>
      </div>
    </div>
  );
}
