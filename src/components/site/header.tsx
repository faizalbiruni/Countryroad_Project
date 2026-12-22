"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu as MenuIcon,
  Package,
  ShoppingBag,
  UserRound,
  X,
} from "lucide-react";
import { apiRequest } from "@/lib/client-api";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/logo";
import { ButtonLink } from "@/components/ui/button";

export type HeaderUser = {
  id: string;
  name: string;
  email: string;
  role: "customer" | "admin";
} | null;

const customerLinks = [
  { href: "/menu", label: "Menu" },
  { href: "/about", label: "Tentang" },
  { href: "/orders", label: "Pesanan Saya" },
];

export function SiteHeader({ user, cartCount }: { user: HeaderUser; cartCount: number }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setUserOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  async function handleLogout() {
    setLoggingOut(true);
    const result = await apiRequest("/api/auth/logout", { method: "POST" });
    setLoggingOut(false);
    if (result.ok) {
      router.push("/");
      router.refresh();
    }
  }

  const initials = user?.name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const navLinks = user?.role === "admin" ? [{ href: "/menu", label: "Menu" }, { href: "/about", label: "Tentang" }] : customerLinks;

  return (
    <header className="sticky top-0 z-40">
      <div className="hidden bg-espresso px-4 py-1.5 text-center text-[0.68rem] font-medium uppercase tracking-[0.18em] text-cream/90 sm:block">
        Ambil sendiri di gerai · Pembayaran QRIS di kasir
      </div>
      <div className="border-b border-border/80 bg-cream/90 backdrop-blur-md">
        <div className="container-page flex h-[4.4rem] items-center justify-between gap-4">
          <Logo />

          <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-full px-3.5 py-2 text-sm font-medium text-espresso/80 transition-colors hover:bg-espresso/5 hover:text-espresso",
                  pathname === link.href && "bg-espresso/5 text-espresso",
                )}
              >
                {link.label}
              </Link>
            ))}
            {user?.role === "admin" && (
              <Link href="/admin" className="rounded-full px-3.5 py-2 text-sm font-medium text-espresso/80 hover:bg-espresso/5">
                Dashboard
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <Link
              href="/cart"
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-espresso transition-colors hover:bg-espresso/5"
              aria-label={`Keranjang${cartCount > 0 ? `, ${cartCount} item` : ""}`}
            >
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-terracotta px-1 text-[0.62rem] font-bold text-white">
                  {cartCount > 20 ? "20+" : cartCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="relative hidden sm:block" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setUserOpen((open) => !open)}
                  className="flex items-center gap-2 rounded-full border border-border bg-paper py-1 pl-1 pr-2.5 text-sm transition-colors hover:border-coffee/40"
                  aria-expanded={userOpen}
                  aria-haspopup="menu"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-olive text-[0.72rem] font-semibold text-cream">
                    {initials || "CR"}
                  </span>
                  <span className="max-w-28 truncate font-medium">{user.name.split(" ")[0]}</span>
                  <ChevronDown className={cn("h-4 w-4 text-coffee transition-transform", userOpen && "rotate-180")} aria-hidden="true" />
                </button>

                {userOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-border bg-paper p-1.5 shadow-soft"
                  >
                    <div className="border-b border-border/70 px-2.5 pb-2 pt-1.5">
                      <p className="truncate text-sm font-semibold">{user.name}</p>
                      <p className="truncate text-[0.72rem] text-coffee">{user.email}</p>
                    </div>
                    {user.role === "customer" && (
                      <>
                        <MenuLink href="/profile" icon={<UserRound className="h-4 w-4" />} label="Profil Saya" />
                        <MenuLink href="/orders" icon={<Package className="h-4 w-4" />} label="Pesanan Saya" />
                      </>
                    )}
                    {user.role === "admin" && (
                      <MenuLink href="/admin" icon={<LayoutDashboard className="h-4 w-4" />} label="Dashboard Admin" />
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={loggingOut}
                      role="menuitem"
                      className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-danger transition-colors hover:bg-red-50 disabled:opacity-60"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      {loggingOut ? "Keluar…" : "Keluar"}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden items-center gap-1.5 sm:flex">
                <Link
                  href="/login"
                  className="flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium text-espresso hover:bg-espresso/5"
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" /> Masuk
                </Link>
                <ButtonLink href="/register" size="sm" variant="primary">
                  Daftar
                </ButtonLink>
              </div>
            )}

            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-full text-espresso transition-colors hover:bg-espresso/5 md:hidden"
              onClick={() => setMobileOpen((open) => !open)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div id="mobile-nav" className="border-t border-border/80 bg-paper md:hidden">
            <nav className="container-page flex flex-col py-3" aria-label="Navigasi seluler">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-lg px-2 py-2.5 text-sm font-medium hover:bg-cream"
                >
                  {link.label}
                </Link>
              ))}
              {user?.role === "admin" && (
                <Link href="/admin" className="rounded-lg px-2 py-2.5 text-sm font-medium hover:bg-cream">
                  Dashboard Admin
                </Link>
              )}
              {user ? (
                <>
                  {user.role === "customer" && (
                    <Link href="/profile" className="rounded-lg px-2 py-2.5 text-sm font-medium hover:bg-cream">
                      Profil Saya
                    </Link>
                  )}
                  <div className="mt-2 border-t border-border/70 pt-3">
                    <p className="px-2 text-[0.72rem] text-coffee">Masuk sebagai {user.email}</p>
                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="mt-1 flex items-center gap-2 rounded-lg px-2 py-2.5 text-sm font-medium text-danger hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" /> {loggingOut ? "Keluar…" : "Keluar"}
                    </button>
                  </div>
                </>
              ) : (
                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border/70 pt-3">
                  <ButtonLink href="/login" variant="outline" size="md">
                    Masuk
                  </ButtonLink>
                  <ButtonLink href="/register" size="md">
                    Daftar
                  </ButtonLink>
                </div>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}

function MenuLink({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <Link
      href={href}
      role="menuitem"
      className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-espresso transition-colors hover:bg-cream"
    >
      {icon}
      {label}
    </Link>
  );
}
