import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const badgeBase =
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[0.72rem] font-semibold leading-5 whitespace-nowrap";

const badgeVariants = {
  neutral: "border-border bg-cream text-espresso",
  olive: "border-olive/30 bg-olive/10 text-[#4c5338]",
  coffee: "border-coffee/30 bg-coffee/10 text-coffee",
  success: "border-emerald-300 bg-emerald-50 text-emerald-900",
  warning: "border-amber-300 bg-amber-50 text-amber-900",
  danger: "border-red-300 bg-red-50 text-red-900",
  info: "border-sky-300 bg-sky-50 text-sky-900",
} as const;

export type BadgeTone = keyof typeof badgeVariants;

export function Badge({
  children,
  tone = "neutral",
  className,
  icon,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
  icon?: ReactNode;
}) {
  return (
    <span className={cn(badgeBase, badgeVariants[tone], className)}>
      {icon}
      {children}
    </span>
  );
}

export function Dot({ className }: { className?: string }) {
  return <span className={cn("inline-block h-1.5 w-1.5 rounded-full bg-current", className)} aria-hidden="true" />;
}
