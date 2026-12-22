import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  icon,
  href,
  tone = "default",
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: ReactNode;
  href?: string;
  tone?: "default" | "warning" | "success" | "info" | "danger";
}) {
  const tones = {
    default: "bg-cream text-coffee",
    warning: "bg-amber-50 text-amber-800",
    success: "bg-emerald-50 text-emerald-800",
    info: "bg-sky-50 text-sky-800",
    danger: "bg-red-50 text-red-800",
  };

  const content = (
    <div className="flex h-full flex-col rounded-xl border border-border bg-paper p-4 transition-colors hover:border-coffee/40">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[0.68rem] font-semibold uppercase tracking-wider text-coffee">{label}</p>
        {icon && (
          <span className={cn("flex h-8 w-8 items-center justify-center rounded-full", tones[tone])}>
            {icon}
          </span>
        )}
      </div>
      <p className="mt-2 font-display text-2xl font-semibold tabular-nums">{value}</p>
      <div className="mt-auto flex items-end justify-between gap-2 pt-1">
        {hint && <p className="text-[0.68rem] text-coffee/80">{hint}</p>}
        {href && <ArrowUpRight className="h-3.5 w-3.5 text-coffee/60" aria-hidden="true" />}
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block h-full">
        {content}
      </Link>
    );
  }
  return content;
}
