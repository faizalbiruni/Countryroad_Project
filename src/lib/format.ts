import type { OrderStatus, PaymentStatus } from "./types";

export function formatIDR(amount: number): string {
  const formatted = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
  return formatted.replace("Rp ", "Rp");
}

export function formatDateLong(iso: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}

export function formatDateShort(iso: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(new Date(iso));
}

export function formatTimeHM(time: string): string {
  return `${time} WIB`;
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; tone: string; description: string; step: number }
> = {
  pending: {
    label: "Menunggu Konfirmasi",
    tone: "border-amber-300 bg-amber-50 text-amber-900",
    description: "Pesanan sudah masuk dan menunggu konfirmasi admin.",
    step: 0,
  },
  confirmed: {
    label: "Dikonfirmasi",
    tone: "border-sky-300 bg-sky-50 text-sky-900",
    description: "Admin telah menerima pesanan Anda.",
    step: 1,
  },
  preparing: {
    label: "Sedang Disiapkan",
    tone: "border-orange-300 bg-orange-50 text-orange-900",
    description: "Pesanan sedang disiapkan di gerai.",
    step: 2,
  },
  ready: {
    label: "Siap Diambil",
    tone: "border-emerald-300 bg-emerald-50 text-emerald-900",
    description: "Pesanan siap diambil di gerai COUNTRY ROAD.",
    step: 3,
  },
  completed: {
    label: "Selesai",
    tone: "border-stone-300 bg-stone-100 text-stone-800",
    description: "Pesanan telah diambil dan selesai.",
    step: 4,
  },
  cancelled: {
    label: "Dibatalkan",
    tone: "border-red-300 bg-red-50 text-red-900",
    description: "Pesanan dibatalkan.",
    step: -1,
  },
};

export const PAYMENT_STATUS_META: Record<PaymentStatus, { label: string; tone: string }> = {
  unpaid: {
    label: "Belum Dibayar",
    tone: "border-amber-300 bg-amber-50 text-amber-900",
  },
  paid: {
    label: "Sudah Dibayar",
    tone: "border-emerald-300 bg-emerald-50 text-emerald-900",
  },
};

export const ORDER_STATUS_FLOW: OrderStatus[] = [
  "pending",
  "confirmed",
  "preparing",
  "ready",
  "completed",
];

export const ACTIVE_ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "preparing",
  "ready",
];

export function statusTone(status: OrderStatus): string {
  return ORDER_STATUS_META[status]?.tone ?? "border-stone-300 bg-stone-100 text-stone-700";
}
