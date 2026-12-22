"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 20,
  disabled = false,
  size = "md",
}: {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
  size?: "sm" | "md";
}) {
  const decrease = () => onChange(Math.max(min, value - 1));
  const increase = () => onChange(Math.min(max, value + 1));

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border border-border bg-paper",
        size === "sm" ? "h-9" : "h-11",
      )}
    >
      <button
        type="button"
        onClick={decrease}
        disabled={disabled || value <= min}
        className={cn(
          "flex items-center justify-center rounded-l-full text-espresso transition-colors hover:bg-cream disabled:opacity-35",
          size === "sm" ? "h-9 w-9" : "h-11 w-11",
        )}
        aria-label="Kurangi jumlah"
      >
        <Minus className="h-4 w-4" aria-hidden="true" />
      </button>
      <span
        className={cn(
          "min-w-8 border-x border-border text-center text-sm font-semibold tabular-nums",
          size === "sm" ? "leading-9" : "leading-11",
        )}
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        onClick={increase}
        disabled={disabled || value >= max}
        className={cn(
          "flex items-center justify-center rounded-r-full text-espresso transition-colors hover:bg-cream disabled:opacity-35",
          size === "sm" ? "h-9 w-9" : "h-11 w-11",
        )}
        aria-label="Tambah jumlah"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
