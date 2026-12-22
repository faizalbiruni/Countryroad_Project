import Link from "next/link";
import type { Metadata } from "next";
import { Compass, Home } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Halaman Tidak Ditemukan" };

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-border bg-paper p-7 text-center shadow-soft">
        <Logo variant="stacked" className="justify-center" />
        <span className="mx-auto mt-7 flex h-14 w-14 items-center justify-center rounded-full bg-cream text-coffee">
          <Compass className="h-7 w-7" aria-hidden="true" />
        </span>
        <p className="mt-4 font-display text-4xl">404</p>
        <h1 className="mt-1 text-2xl">Halaman tidak ditemukan</h1>
        <p className="mt-2 text-sm leading-relaxed text-coffee">
          Tautan yang kamu buka mungkin sudah dipindahkan atau tidak pernah ada. Mari kembali ke
          jalan yang familiar.
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <ButtonLink href="/" icon={<Home className="h-4 w-4" aria-hidden="true" />}>
            Kembali ke beranda
          </ButtonLink>
          <ButtonLink href="/menu" variant="outline">
            Lihat menu kami
          </ButtonLink>
        </div>
        <p className="mt-5 text-[0.7rem] text-coffee/80">
          Butuh bantuan?{" "}
          <Link href="/about" className="underline underline-offset-2">
            Pelajari COUNTRY ROAD
          </Link>
        </p>
      </div>
    </div>
  );
}
