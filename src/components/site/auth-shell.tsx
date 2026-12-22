import type { ReactNode } from "react";
import { Logo } from "@/components/ui/logo";
import { ProductImage } from "@/components/site/product-image";

export function AuthShell({
  title,
  subtitle,
  children,
  asideTitle,
  asideText,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  asideTitle: string;
  asideText: string;
}) {
  return (
    <div className="container-page py-8 sm:py-12">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[1.75rem] border border-border bg-paper shadow-soft lg:grid-cols-2">
        <div className="p-6 sm:p-9">
          <Logo />
          <div className="mt-8">
            <h1 className="text-3xl leading-tight sm:text-4xl">{title}</h1>
            <p className="mt-2 text-sm leading-relaxed text-coffee">{subtitle}</p>
          </div>
          <div className="mt-6">{children}</div>
        </div>

        <div className="relative hidden min-h-[34rem] overflow-hidden lg:block">
          <ProductImage
            src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80"
            alt="Kopi hangat di meja kayu"
            className="absolute inset-0"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-espresso/90 via-espresso/35 to-espresso/10" />
          <div className="absolute inset-x-0 bottom-0 p-8 text-cream">
            <p className="kicker text-cream/60">COUNTRY ROAD</p>
            <p className="mt-3 font-display text-2xl leading-snug">{asideTitle}</p>
            <p className="mt-2 text-sm leading-relaxed text-cream/75">{asideText}</p>
            <p className="mt-6 font-hand text-2xl text-cream/80">Take a break, enjoy the journey.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
