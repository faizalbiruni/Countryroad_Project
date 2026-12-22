import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AuthShell } from "@/components/site/auth-shell";
import { RegisterForm } from "@/components/site/register-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Daftar",
  description: "Buat akun COUNTRY ROAD untuk memesan menu secara online.",
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getSessionUser();
  if (user) redirect(user.role === "admin" ? "/admin" : "/menu");

  const { next } = await searchParams;

  return (
    <AuthShell
      title="Buat akun baru."
      subtitle="Satu akun untuk melihat riwayat pesanan, mengelola profil, dan memesan menu COUNTRY ROAD."
      asideTitle="Sebuah jeda kecil dimulai dari sini."
      asideText="Daftar sekali, pesan kapan saja. Semua pesanan diambil sendiri di gerai dan dibayar dengan QRIS di kasir."
    >
      <RegisterForm next={next} />
    </AuthShell>
  );
}
