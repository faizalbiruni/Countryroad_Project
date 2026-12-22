import type { Metadata } from "next";
import Link from "next/link";
import { Coffee, Heart, Leaf, MapPin, QrCode, Store } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { ProductImage } from "@/components/site/product-image";

export const metadata: Metadata = {
  title: "Tentang Kami",
  description: "Cerita, nilai, dan cara kerja self-pickup COUNTRY ROAD.",
};

export default function AboutPage() {
  return (
    <div className="container-page py-10 sm:py-14">
      <nav className="text-[0.78rem] text-coffee" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-espresso">Beranda</Link>
        <span className="mx-2">/</span>
        <span className="text-espresso">Tentang</span>
      </nav>

      <div className="mt-6 grid items-center gap-9 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="kicker">Cerita kami</p>
          <h1 className="mt-3 max-w-xl text-4xl leading-[1.08] sm:text-5xl">
            Sebuah jeda kecil di tepi <span className="italic text-coffee">jalan pedesaan.</span>
          </h1>
          <p className="mt-5 max-w-xl text-[0.95rem] leading-relaxed text-coffee">
            COUNTRY ROAD dimulai dari ide sederhana: perjalanan yang baik selalu punya tempat
            berhenti yang hangat. Kami membuat kedai kopi yang terasa seperti ruang tamu — kayu,
            kertas kraft, cahaya sore, dan aroma kopi yang tidak terburu-buru.
          </p>
          <p className="mt-4 max-w-xl text-[0.95rem] leading-relaxed text-coffee">
            Lewat website ini, kamu bisa memesan lebih dulu dan memilih waktu pengambilan. Saat
            tiba di gerai, pesanan sudah siap dan kamu hanya perlu membayar QRIS di kasir.
          </p>
        </div>
        <div className="lg:col-span-6">
          <div className="aspect-[5/4] overflow-hidden rounded-[1.75rem] border border-border bg-[#e9dfcf] shadow-soft">
            <ProductImage
              src="https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=1400&q=80"
              alt="Interior kedai kopi dengan meja kayu"
              priority
            />
          </div>
        </div>
      </div>

      <section className="mt-14 grid gap-4 sm:grid-cols-3">
        {[
          {
            icon: <Coffee className="h-5 w-5" aria-hidden="true" />,
            title: "Diracik perlahan",
            text: "Kopi diseduh sesuai pesanan, bukan disiapkan jauh sebelumnya.",
          },
          {
            icon: <Leaf className="h-5 w-5" aria-hidden="true" />,
            title: "Bahan yang jujur",
            text: "Menu sederhana dengan bahan yang jelas dan pilihan varian secukupnya.",
          },
          {
            icon: <Heart className="h-5 w-5" aria-hidden="true" />,
            title: "Ramah untuk singgah",
            text: "Suasana tenang untuk berhenti sebentar sebelum melanjutkan perjalanan.",
          },
        ].map((item) => (
          <div key={item.title} className="rounded-2xl border border-border bg-paper p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-olive/10 text-olive">
              {item.icon}
            </span>
            <h2 className="mt-4 text-lg">{item.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-coffee">{item.text}</p>
          </div>
        ))}
      </section>

      <section className="mt-12 overflow-hidden rounded-2xl border border-border bg-paper">
        <div className="grid lg:grid-cols-12">
          <div className="p-6 sm:p-8 lg:col-span-7">
            <p className="kicker">Informasi gerai</p>
            <h2 className="mt-2 text-2xl">Ambil sendiri, bayar di kasir</h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-coffee">
              Model layanan kami adalah <strong>self-pickup</strong>. Tidak ada pengiriman, kurir,
              atau pembayaran online. Detail alamat dan jam operasional di bawah masih berupa
              placeholder demo dan akan diperbarui oleh pemilik proyek.
            </p>
            <ul className="mt-5 space-y-3 text-sm">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-coffee" aria-hidden="true" />
                <span>Alamat gerai: <em>placeholder demo</em> — belum diisi.</span>
              </li>
              <li className="flex gap-3">
                <Store className="mt-0.5 h-4 w-4 shrink-0 text-coffee" aria-hidden="true" />
                <span>Metode: ambil sendiri di gerai COUNTRY ROAD.</span>
              </li>
              <li className="flex gap-3">
                <QrCode className="mt-0.5 h-4 w-4 shrink-0 text-coffee" aria-hidden="true" />
                <span>Pembayaran: QRIS di kasir saat pengambilan.</span>
              </li>
            </ul>
          </div>
          <div className="flex flex-col justify-center gap-3 bg-cream/60 p-6 sm:p-8 lg:col-span-5">
            <p className="font-hand text-2xl text-coffee">Siap untuk berhenti sebentar?</p>
            <ButtonLink href="/menu" size="lg">Lihat Menu</ButtonLink>
            <ButtonLink href="/register" variant="outline" size="lg">Buat Akun</ButtonLink>
          </div>
        </div>
      </section>
    </div>
  );
}
