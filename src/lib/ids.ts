import { randomBytes, randomUUID } from "node:crypto";

/** ID acak (UUID v4) untuk primary key. */
export function newId(): string {
  return randomUUID();
}

/** Token acak kriptografis, aman untuk sesi/CSRF. */
export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

/** Nomor pesanan yang mudah dibaca: CR-YYYYMMDD-XXXX. */
export function generateOrderNumber(now = new Date()): string {
  const jakarta = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  const y = jakarta.getUTCFullYear();
  const m = String(jakarta.getUTCMonth() + 1).padStart(2, "0");
  const d = String(jakarta.getUTCDate()).padStart(2, "0");
  const suffix = randomBytes(3).toString("hex").toUpperCase();
  return `CR-${y}${m}${d}-${suffix}`;
}

/** Slug URL yang aman (huruf kecil, angka, tanda hubung). */
export function slugify(value: string): string {
  const base = value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
  return base || `item-${randomBytes(3).toString("hex")}`;
}
