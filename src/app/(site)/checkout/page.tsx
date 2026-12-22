import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getCartSummary } from "@/lib/cart";
import { pickupDateOptions } from "@/lib/pickup";
import { CheckoutForm } from "@/components/site/checkout-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Pilih jadwal self-pickup dan konfirmasi pesanan COUNTRY ROAD.",
};

export default async function CheckoutPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/checkout");
  if (user.role !== "customer") redirect("/admin");

  const cart = await getCartSummary(user.id);
  if (cart.items.length === 0) redirect("/cart");

  const dates = pickupDateOptions(14);
  const defaultDate = dates[1]?.iso ?? dates[0]!.iso;

  return (
    <div className="container-page py-9 sm:py-12">
      <p className="kicker">Checkout</p>
      <h1 className="mt-2 text-4xl leading-tight sm:text-5xl">Atur waktu pengambilan.</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-coffee">
        Pesanan akan disiapkan setelah dikonfirmasi admin. Datang ke gerai pada slot yang dipilih,
        bayar QRIS di kasir, lalu ambil pesananmu.
      </p>

      {cart.hasUnavailable && (
        <div className="mt-4 max-w-3xl rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-900">
          Ada item yang tidak tersedia di keranjang. Kembali ke keranjang untuk memperbaikinya.
        </div>
      )}

      <div className="mt-7">
        <CheckoutForm
          cart={cart}
          customer={{ name: user.name, email: user.email, phone: user.phone }}
          dates={dates}
          defaultDate={defaultDate}
        />
      </div>
    </div>
  );
}
