import { cookies } from "next/headers";
import { getSessionUser } from "@/lib/auth";
import { getCartCount } from "@/lib/queries";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  // Membaca cookie membuat layout ini dinamis (tidak di-cache lintas pengguna).
  await cookies();
  const user = await getSessionUser();
  const cartCount = user?.role === "customer" ? await getCartCount(user.id) : 0;

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-espresso focus:px-4 focus:py-2 focus:text-cream"
      >
        Lewati ke konten utama
      </a>
      <SiteHeader
        user={
          user
            ? { id: user.id, name: user.name, email: user.email, role: user.role }
            : null
        }
        cartCount={cartCount}
      />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
