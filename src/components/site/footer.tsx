import Link from "next/link";
import { Clock3, Instagram, Mail, MapPin, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/ui/logo";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border bg-[#efe7d9] paper-grain">
      <div className="container-page py-12 sm:py-14">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Logo variant="horizontal" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-coffee">
              Kedai kopi kecil di tepi jalan pedesaan. Nikmati jeda singkat dengan kopi yang
              diracik perlahan, lalu lanjutkan perjalanan dengan tenang.
            </p>
            <p className="mt-4 font-hand text-2xl text-coffee">Take a break, enjoy the journey.</p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-coffee">Jelajahi</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link href="/menu" className="hover:text-coffee">Menu Kami</Link></li>
              <li><Link href="/about" className="hover:text-coffee">Tentang COUNTRY ROAD</Link></li>
              <li><Link href="/orders" className="hover:text-coffee">Pesanan Saya</Link></li>
              <li><Link href="/login" className="hover:text-coffee">Masuk</Link></li>
              <li><Link href="/register" className="hover:text-coffee">Buat Akun</Link></li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-coffee">Kunjungi Gerai</h3>
            <ul className="mt-4 space-y-3 text-sm text-coffee">
              <li className="flex gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Alamat gerai: <span className="italic">placeholder demo</span> — menunggu data pemilik.</span>
              </li>
              <li className="flex gap-2.5">
                <Clock3 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Jam operasional: contoh 10.00–20.00 WIB (data demo).</span>
              </li>
              <li className="flex gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Kontak layanan: <span className="italic">placeholder demo</span>.</span>
              </li>
              <li className="flex gap-2.5">
                <Instagram className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Sosial media: tautan contoh.</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-border pt-6 text-[0.72rem] text-coffee/85 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} COUNTRY ROAD. Proyek akademik — seluruh menu & harga adalah data demo.</p>
          <p className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Pembayaran hanya QRIS di kasir. Tidak ada pembayaran online.
          </p>
        </div>
      </div>
    </footer>
  );
}
