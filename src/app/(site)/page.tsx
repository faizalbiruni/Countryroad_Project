import Link from "next/link";
import {
  ArrowRight,
  Clock3,
  Coffee,
  Cookie,
  Croissant,
  Leaf,
  MapPin,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Store,
} from "lucide-react";
import { getActiveCategories, getFeaturedProducts } from "@/lib/queries";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "@/components/ui/card";
import { ProductCard } from "@/components/site/product-card";
import { ProductImage } from "@/components/site/product-image";

export const dynamic = "force-dynamic";

const categoryIcons: Record<string, React.ReactNode> = {
  coffee: <Coffee className="h-5 w-5" aria-hidden="true" />,
  "non-coffee": <Leaf className="h-5 w-5" aria-hidden="true" />,
  pastry: <Croissant className="h-5 w-5" aria-hidden="true" />,
  snacks: <Cookie className="h-5 w-5" aria-hidden="true" />,
};

const steps = [
  {
    icon: <ShoppingBag className="h-5 w-5" aria-hidden="true" />,
    title: "Pesan dari mana saja",
    text: "Pilih menu, atur varian, lalu tentukan tanggal dan jam pengambilan.",
  },
  {
    icon: <Clock3 className="h-5 w-5" aria-hidden="true" />,
    title: "Kami siapkan pesanan",
    text: "Admin mengonfirmasi dan menyiapkan pesanan sebelum Anda tiba.",
  },
  {
    icon: <QrCode className="h-5 w-5" aria-hidden="true" />,
    title: "Bayar QRIS di kasir",
    text: "Datang ke gerai, tunjukkan nomor pesanan, lalu bayar dengan QRIS.",
  },
  {
    icon: <Coffee className="h-5 w-5" aria-hidden="true" />,
    title: "Ambil & nikmati",
    text: "Pesanan diserahkan setelah pembayaran dicatat. Jeda kecil pun selesai.",
  },
];

export default async function HomePage() {
  const featured = await getFeaturedProducts(4);
  const categories = await getActiveCategories();

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden paper-grain">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-border/60 sm:h-96 sm:w-96"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-32 bottom-0 h-64 w-64 rounded-full bg-[#e8ddcc]/60 blur-3xl"
          aria-hidden="true"
        />

        <div className="container-page grid items-center gap-10 py-12 lg:grid-cols-12 lg:gap-14 lg:py-20">
          <div className="relative z-10 lg:col-span-6">
            <p className="kicker">Coffee shop · Online order, pick up at store</p>
            <h1 className="mt-4 font-display text-[2.55rem] font-semibold leading-[1.04] tracking-tight sm:text-6xl">
              Take a break,
              <br />
              <span className="font-normal italic text-coffee">enjoy the journey.</span>
            </h1>
            <p className="mt-5 max-w-xl text-[0.98rem] leading-relaxed text-coffee sm:text-base">
              COUNTRY ROAD adalah jeda hangat di tepi jalan pedesaan. Pesan kopi, pastry, dan
              camilan favoritmu secara online, lalu ambil sendiri di gerai pada jam yang kamu pilih.
            </p>

            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
              <ButtonLink href="/menu" size="lg" icon={<Coffee className="h-4 w-4" aria-hidden="true" />}>
                Lihat Menu Kami
              </ButtonLink>
              <ButtonLink href="/menu" variant="outline" size="lg" icon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}>
                Pesan Sekarang
              </ButtonLink>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.78rem] font-medium text-coffee">
              <span className="inline-flex items-center gap-1.5">
                <Store className="h-3.5 w-3.5" aria-hidden="true" /> Ambil sendiri di gerai
              </span>
              <span className="inline-flex items-center gap-1.5">
                <QrCode className="h-3.5 w-3.5" aria-hidden="true" /> QRIS di kasir
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Tanpa pembayaran online
              </span>
            </div>
          </div>

          <div className="relative lg:col-span-6">
            <div className="relative ml-auto aspect-[4/3] w-full max-w-xl overflow-hidden rounded-[1.75rem] border border-border bg-[#e9dfcf] shadow-soft sm:aspect-[5/4]">
              <ProductImage
                src="https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1400&q=80"
                alt="Secangkir kopi hangat di atas meja kayu"
                priority
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-espresso/70 to-transparent p-5 pt-14">
                <p className="font-hand text-2xl text-cream">A quiet stop along the road.</p>
              </div>
            </div>

            <div className="absolute -bottom-6 left-0 hidden w-44 overflow-hidden rounded-2xl border-4 border-paper shadow-soft sm:block">
              <div className="aspect-square bg-[#e9dfcf]">
                <ProductImage
                  src="https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=500&q=80"
                  alt="Croissant mentega yang baru dipanggang"
                />
              </div>
            </div>

            <div className="absolute -right-2 top-4 rotate-6 rounded-full border border-border bg-paper px-4 py-2 text-center shadow-soft sm:-right-4">
              <p className="font-display text-[0.66rem] font-semibold uppercase tracking-[0.18em]">Freshly brewed</p>
              <p className="font-hand text-lg leading-tight text-coffee">setiap hari</p>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="container-page py-12 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            eyebrow="Pilih suasana"
            title="Dari secangkir kopi sampai camilan"
            description="Empat kategori sederhana — semua tersedia untuk dipesan online dan diambil di gerai."
          />
          <ButtonLink href="/menu" variant="ghost" size="sm" icon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}>
            Semua menu
          </ButtonLink>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/menu?category=${encodeURIComponent(category.slug)}`}
              className="group flex flex-col rounded-2xl border border-border bg-paper p-4 transition-all hover:-translate-y-0.5 hover:border-coffee/40 hover:shadow-soft sm:p-5"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-olive/10 text-olive">
                {categoryIcons[category.slug] ?? <Coffee className="h-5 w-5" aria-hidden="true" />}
              </span>
              <span className="mt-4 font-display text-lg font-semibold">{category.name}</span>
              <span className="mt-1 line-clamp-2 text-[0.78rem] leading-relaxed text-coffee">
                {category.description}
              </span>
              <span className="mt-4 inline-flex items-center gap-1 text-[0.72rem] font-semibold uppercase tracking-wider text-coffee">
                Jelajahi <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED */}
      <section className="container-page pb-14 sm:pb-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            eyebrow="Favorit pengunjung"
            title="Menu yang menemani perjalanan"
            description="Pilihan menu contoh dari dapur COUNTRY ROAD. Harga adalah data demo yang dapat diubah admin."
          />
          <Badge tone="coffee">Data demo</Badge>
        </div>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-espresso paper-grain text-cream">
        <div className="container-page py-14 sm:py-18">
          <div className="max-w-2xl">
            <p className="kicker text-[#c9b9a5]">Cara kerja self-pickup</p>
            <h2 className="mt-2 text-3xl leading-tight text-cream sm:text-4xl">
              Pesan online, ambil di gerai.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-cream/70">
              Tidak ada pengiriman dan tidak ada pembayaran online. Semua pesanan diambil sendiri
              di gerai COUNTRY ROAD dan dibayar dengan QRIS di kasir.
            </p>
          </div>

          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <div key={step.title} className="relative rounded-2xl border border-cream/12 bg-cream/[0.04] p-5">
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-terracotta/20 text-[#e9b396]">
                    {step.icon}
                  </span>
                  <span className="font-display text-2xl text-cream/25">0{index + 1}</span>
                </div>
                <h3 className="mt-4 text-base font-semibold text-cream">{step.title}</h3>
                <p className="mt-1.5 text-[0.8rem] leading-relaxed text-cream/65">{step.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3 text-[0.76rem] text-cream/65">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/15 px-3 py-1.5">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> Alamat gerai: placeholder demo
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/15 px-3 py-1.5">
              <Clock3 className="h-3.5 w-3.5" aria-hidden="true" /> Jam operasional: contoh 10.00–20.00 WIB
            </span>
          </div>
        </div>
      </section>

      {/* ABOUT STRIP */}
      <section className="container-page py-14 sm:py-20">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-[#e9dfcf] shadow-soft">
              <ProductImage
                src="https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=80"
                alt="Suasana kedai kopi dengan pencahayaan hangat"
              />
            </div>
          </div>
          <div className="lg:col-span-7 lg:pl-6">
            <p className="kicker">Tentang COUNTRY ROAD</p>
            <h2 className="mt-2 max-w-xl text-3xl leading-tight sm:text-4xl">
              Tempat singgah yang dibuat perlahan, seperti perjalanan darat yang menyenangkan.
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-coffee">
              Kami percaya jeda singkat itu penting. Karena itu setiap minuman diracik dengan
              tenang, setiap pastry dipanggang pagi hari, dan setiap pesanan disiapkan untuk
              diambil tepat waktu. Tidak perlu terburu-buru.
            </p>
            <div className="mt-6 flex flex-wrap gap-6">
              <div>
                <p className="font-display text-2xl">4</p>
                <p className="text-[0.72rem] uppercase tracking-wider text-coffee">Kategori menu</p>
              </div>
              <div>
                <p className="font-display text-2xl">100%</p>
                <p className="text-[0.72rem] uppercase tracking-wider text-coffee">Self-pickup</p>
              </div>
              <div>
                <p className="font-display text-2xl">QRIS</p>
                <p className="text-[0.72rem] uppercase tracking-wider text-coffee">Bayar di kasir</p>
              </div>
            </div>
            <div className="mt-7">
              <ButtonLink href="/about" variant="outline" icon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}>
                Kenali kami lebih dekat
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
