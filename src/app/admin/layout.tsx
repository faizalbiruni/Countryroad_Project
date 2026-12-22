import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { AdminShell } from "@/components/admin/admin-shell";
import { Logo } from "@/components/ui/logo";
import { ButtonLink } from "@/components/ui/button";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await cookies();
  const user = await getSessionUser();

  if (!user) redirect("/login?next=/admin");

  if (user.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-border bg-paper p-7 text-center shadow-soft">
          <Logo variant="stacked" href="/" className="justify-center" />
          <span className="mx-auto mt-7 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-danger">
            <ShieldAlert className="h-7 w-7" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-2xl">Akses ditolak</h1>
          <p className="mt-2 text-sm leading-relaxed text-coffee">
            Halaman ini hanya tersedia untuk akun admin. Permintaan Anda ditolak oleh pemeriksaan
            otorisasi di server, bukan hanya oleh tampilan.
          </p>
          <div className="mt-6 flex flex-col gap-2">
            <ButtonLink href="/menu">Kembali ke menu</ButtonLink>
            <ButtonLink href="/" variant="outline">Buka beranda</ButtonLink>
          </div>
          <p className="mt-5 text-[0.7rem] text-coffee/80">
            Jika kamu admin, pastikan login dengan akun yang benar.{" "}
            <Link href="/login" className="underline underline-offset-2">Masuk ulang</Link>
          </p>
        </div>
      </div>
    );
  }

  return <AdminShell user={{ name: user.name, email: user.email }}>{children}</AdminShell>;
}
