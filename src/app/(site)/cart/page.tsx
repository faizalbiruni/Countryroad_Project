import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getCartSummary } from "@/lib/cart";
import { CartClient } from "@/components/site/cart-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Keranjang",
  description: "Periksa item keranjang COUNTRY ROAD sebelum checkout.",
};

export default async function CartPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/cart");
  if (user.role !== "customer") redirect("/admin");

  const cart = await getCartSummary(user.id);

  return (
    <div className="container-page py-9 sm:py-12">
      <p className="kicker">Keranjang</p>
      <h1 className="mt-2 text-4xl leading-tight sm:text-5xl">Siap untuk jeda ini?</h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-coffee">
        Periksa kembali pesananmu, lalu pilih tanggal dan jam pengambilan di langkah berikutnya.
      </p>

      <div className="mt-7">
        <CartClient initialCart={cart} />
      </div>
    </div>
  );
}
