import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

/**
 * Password hashing dengan scrypt (implementasi bawaan Node.js, tanpa dependensi
 * native tambahan). Format tersimpan:
 *   scrypt$N$r$p$saltHex$hashHex
 *
 * Parameter mengikuti rekomendasi OWASP untuk scrypt (N=2^14, r=8, p=1).
 * Password plaintext TIDAK PERNAH disimpan atau dicatat ke log.
 */
const N = 16384;
const R = 8;
const P = 1;
const KEY_LENGTH = 64;

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, KEY_LENGTH, {
    N,
    r: R,
    p: P,
    maxmem: 128 * N * R * 2,
  });
  return `scrypt$${N}$${R}$${P}$${salt}$${derived.toString("hex")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  try {
    const parts = stored.split("$");
    if (parts.length !== 6) return false;
    const [algorithm, rawN, rawR, rawP, salt, hexHash] = parts;
    if (algorithm !== "scrypt") return false;

    const n = Number(rawN);
    const r = Number(rawR);
    const p = Number(rawP);
    if (!Number.isInteger(n) || !Number.isInteger(r) || !Number.isInteger(p)) {
      return false;
    }

    const expected = Buffer.from(hexHash, "hex");
    const actual = scryptSync(password, salt, expected.length, {
      N: n,
      r,
      p,
      maxmem: 128 * n * r * 2,
    });

    if (expected.length !== actual.length) return false;
    return timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}
