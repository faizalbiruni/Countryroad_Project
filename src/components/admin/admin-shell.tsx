"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Coffee,
  DatabaseBackup,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  ReceiptText,
  ScrollText,
  Tags,
  Users,
  X,
} from "lucide-react";
import { apiRequest } from "@/lib/client-api";
import { cn } from "@/lib/utils";
import { LogoMark } from "@/components/ui/logo";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Pesanan", icon: ReceiptText },
  { href: "/admin/products", label: "Produk", icon: Coffee },
  { href: "/admin/categories", label: "Kategori", icon: Tags },
  { href: "/admin/customers", label: "Pelanggan", icon: Users },
  { href: "/admin/audit", label: "Audit Log", icon: ScrollText },
  { href: "/admin/backup", label: "Backup & Recovery", icon: DatabaseBackup },
];

export function AdminShell({
  user,
  children,
}: {
  user: { name: string; email: string };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  async function handleLogout() {
    setLoggingOut(true);
    const result = await apiRequest("/api/auth/logout", { method: "POST" });
    setLoggingOut(false);
    if (result.ok) {
      router.push("/");
      router.refresh();
    }
  }

  function isActive(href: string, exact?: boolean) {
    return exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
  }

  const initials = user.name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const sidebarContent = (
    <div className="flex h-full flex-col bg-espresso text-cream">
      <div className="flex items-center gap-2.5 border-b border-cream/10 px-5 py-5">
        <LogoMark className="h-9 w-9 text-cream" />
        <div>
          <p className="font-display text-[0.9rem] font-semibold uppercase tracking-[0.16em]">Country Road</p>
          <p className="text-[0.6rem] uppercase tracking-[0.22em] text-cream/50">Admin Panel</p>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4 thin-scrollbar" aria-label="Navigasi admin">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href, item.exact);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-cream/10 text-cream"
                  : "text-cream/60 hover:bg-cream/5 hover:text-cream",
              )}
              aria-current={active ? "page" : undefined}
            >
              <Icon className="h-4.5 w-4.5" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-cream/10 p-3">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-cream/60 transition-colors hover:bg-cream/5 hover:text-cream"
        >
          <ExternalLink className="h-4 w-4" aria-hidden="true" /> Lihat situs publik
        </Link>
        <div className="mt-2 flex items-center gap-2.5 rounded-lg bg-cream/5 px-3 py-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-olive text-[0.7rem] font-semibold">
            {initials || "AD"}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[0.78rem] font-medium">{user.name}</p>
            <p className="truncate text-[0.62rem] text-cream/50">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="rounded-full p-1.5 text-cream/60 transition-colors hover:bg-cream/10 hover:text-cream disabled:opacity-50"
            aria-label="Keluar dari akun admin"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="admin-shell min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{sidebarContent}</aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-espresso/50"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div className="relative h-full w-72 max-w-[85vw]">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="absolute right-3 top-4 z-10 rounded-full bg-cream/10 p-1.5 text-cream"
              aria-label="Tutup menu admin"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-border bg-paper/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-espresso lg:hidden"
              aria-label="Buka menu admin"
              aria-expanded={drawerOpen}
            >
              <MenuIcon className="h-5 w-5" aria-hidden="true" />
            </button>
            <div>
              <p className="text-[0.66rem] font-medium uppercase tracking-[0.18em] text-coffee">Panel Admin</p>
              <p className="text-sm font-semibold">COUNTRY ROAD</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="hidden items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-[0.76rem] font-medium text-espresso hover:border-coffee/50 sm:inline-flex"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /> Situs publik
            </Link>
            <span className="hidden text-[0.74rem] text-coffee sm:inline">{user.name}</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-espresso text-[0.7rem] font-semibold text-cream">
              {initials || "AD"}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex h-9 w-9 items-center justify-center rounded-full text-coffee transition-colors hover:bg-red-50 hover:text-danger disabled:opacity-50"
              aria-label="Keluar"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-[1300px] px-4 py-6 sm:px-6 sm:py-8">{children}</main>
      </div>
    </div>
  );
}
