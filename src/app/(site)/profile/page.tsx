import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { ProfileClient } from "@/components/site/profile-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Profil Saya",
  description: "Kelola profil dan keamanan akun COUNTRY ROAD.",
};

export default async function ProfilePage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/profile");
  if (user.role !== "customer") redirect("/admin");

  return (
    <div className="container-page py-9 sm:py-12">
      <p className="kicker">Akun saya</p>
      <h1 className="mt-2 text-4xl leading-tight sm:text-5xl">Profil & keamanan.</h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-coffee">
        Perbarui informasi kontak dan kelola password akunmu. Data sensitif tidak pernah
        ditampilkan pada halaman ini.
      </p>

      <div className="mt-7">
        <ProfileClient user={{ name: user.name, email: user.email, phone: user.phone }} />
      </div>
    </div>
  );
}
