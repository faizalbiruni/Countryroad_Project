import type { OrderStatus } from "./types";

/** Transisi status yang sah. Divalidasi ulang di server pada setiap aksi admin. */
export const ADMIN_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["preparing", "cancelled"],
  preparing: ["ready", "cancelled"],
  ready: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

export const TRANSITION_LABELS: Record<string, string> = {
  confirmed: "Konfirmasi Pesanan",
  preparing: "Mulai Siapkan",
  ready: "Tandai Siap Diambil",
  completed: "Tandai Selesai",
  cancelled: "Batalkan Pesanan",
};

export const PAYABLE_STATUSES: OrderStatus[] = ["confirmed", "preparing", "ready", "completed"];
