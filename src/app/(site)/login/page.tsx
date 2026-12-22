import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AuthShell } from "@/components/site/auth-shell";
import { LoginForm } from "@/components/site/login-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke akun COUNTRY ROAD untuk mulai memesan.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getSessionUser();
  if (user) redirect(user.role === "admin" ? "/admin" : "/menu");

  const { next } = await searchParams;

  return (
    <AuthShell
      title="Selamat datang kembali."
      subtitle="Masuk untuk memesan menu favoritmu dan memilih waktu pengambilan di gerai."
      asideTitle="Pesan lebih dulu, ambil saat tiba."
      asideText="Pesananmu disiapkan sebelum kamu datang. Cukup tunjukkan nomor pesanan, bayar QRIS di kasir, lalu lanjutkan perjalanan."
    >
      <LoginForm next={next} />
      <p className="mt-5 text-center text-[0.72rem] text-coffee/80">
        Dengan masuk, kamu menyetujui penggunaan data untuk keperluan pesanan.{" "}
        <Link href="/about" className="underline underline-offset-2">
          Pelajari
        </Link>
      </p>
    </AuthShell>
  );
}
