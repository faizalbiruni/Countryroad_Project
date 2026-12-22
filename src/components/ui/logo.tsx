import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={cn("h-11 w-11", className)}
    >
      <circle cx="24" cy="24" r="22.5" stroke="currentColor" strokeWidth="1.2" />
      <circle
        cx="24"
        cy="24"
        r="19"
        stroke="currentColor"
        strokeWidth="0.6"
        strokeDasharray="1 3"
        opacity="0.7"
      />
      <path
        d="M8.5 31.5c5.8-4.6 9.4-3.4 13.8-.4 4.4 3 8.6 4 14.2-.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path d="M18.2 33.4h11.6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.75" />
      <path
        d="M17.4 15.2h11v6.4a5.5 5.5 0 0 1-11 0v-6.4Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M28.4 17.2h2a2.7 2.7 0 0 1 0 5.4h-2"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M20.4 12c-.8-1 .8-1.8 0-2.9M23.4 12c-.8-1 .8-1.8 0-2.9M26.4 12c-.8-1 .8-1.8 0-2.9"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.8"
      />
    </svg>
  );
}

export function Logo({
  className,
  variant = "horizontal",
  href = "/",
}: {
  className?: string;
  variant?: "horizontal" | "stacked" | "mark";
  href?: string | null;
}) {
  const content = (
    <span
      className={cn(
        "inline-flex items-center gap-3 text-espresso",
        variant === "stacked" && "flex-col gap-2 text-center",
        className,
      )}
    >
      <LogoMark className="h-11 w-11 shrink-0 text-coffee" />
      {variant !== "mark" && (
        <span className={cn("flex flex-col", variant === "stacked" && "items-center")}>
          <span className="font-display text-[1.05rem] font-semibold uppercase leading-none tracking-[0.18em]">
            Country Road
          </span>
          <span className="mt-1.5 text-[0.58rem] font-medium uppercase tracking-[0.22em] text-coffee">
            Take a Break, Enjoy the Journey
          </span>
        </span>
      )}
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} aria-label="COUNTRY ROAD — beranda" className="group">
      {content}
    </Link>
  );
}
