import { execute, queryOne } from "./db";

/**
 * Rate limiting.
 * - Percobaan login disimpan di database agar bertahan antar request/instance.
 * - Limiter in-memory dipakai untuk endpoint sensitif lain (register, backup, upload).
 *   Pada deployment multi-instance, ganti dengan Redis/Upstash.
 */

const LOGIN_WINDOW_MINUTES = 15;
const LOGIN_MAX_FAILURES_PER_EMAIL = 5;
const LOGIN_MAX_FAILURES_PER_IP = 20;

export type RateLimitResult = {
  limited: boolean;
  retryAfterSeconds: number;
};

export async function checkLoginRateLimit(email: string, ip: string): Promise<RateLimitResult> {
  const since = new Date(Date.now() - LOGIN_WINDOW_MINUTES * 60 * 1000).toISOString();

  const emailRow = await queryOne<{ count: number | string; oldest: string | null }>(
    `SELECT COUNT(*) AS count, MIN(attempted_at) AS oldest
       FROM login_attempts
      WHERE email = ? AND success = 0 AND attempted_at >= ?`,
    email.toLowerCase(),
    since,
  );

  const ipRow = await queryOne<{ count: number | string }>(
    `SELECT COUNT(*) AS count
       FROM login_attempts
      WHERE ip = ? AND success = 0 AND attempted_at >= ?`,
    ip,
    since,
  );

  const emailCount = Number(emailRow?.count ?? 0);
  const ipCount = Number(ipRow?.count ?? 0);

  if (emailCount >= LOGIN_MAX_FAILURES_PER_EMAIL || ipCount >= LOGIN_MAX_FAILURES_PER_IP) {
    const oldest = emailRow?.oldest ? Date.parse(emailRow.oldest) : Date.now();
    const retryAt = oldest + LOGIN_WINDOW_MINUTES * 60 * 1000;
    return {
      limited: true,
      retryAfterSeconds: Math.max(1, Math.ceil((retryAt - Date.now()) / 1000)),
    };
  }

  return { limited: false, retryAfterSeconds: 0 };
}

export async function recordLoginAttempt(email: string, ip: string, success: boolean): Promise<void> {
  await execute(
    `INSERT INTO login_attempts (email, ip, success, attempted_at) VALUES (?, ?, ?, ?)`,
    email.toLowerCase(),
    ip,
    success ? 1 : 0,
    new Date().toISOString(),
  );

  // Bersihkan data lama agar tabel tidak tumbuh tanpa batas.
  await execute(
    "DELETE FROM login_attempts WHERE attempted_at < ?",
    new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  );
}

export async function clearFailedLoginAttempts(email: string): Promise<void> {
  await execute("DELETE FROM login_attempts WHERE email = ? AND success = 0", email.toLowerCase());
}

type Bucket = { count: number; resetAt: number };

const globalForLimiter = globalThis as unknown as {
  __crRateBuckets?: Map<string, Bucket>;
};

function buckets(): Map<string, Bucket> {
  if (!globalForLimiter.__crRateBuckets) {
    globalForLimiter.__crRateBuckets = new Map();
  }
  return globalForLimiter.__crRateBuckets;
}

export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  const store = buckets();

  if (store.size > 5000) {
    for (const [bucketKey, bucket] of store) {
      if (bucket.resetAt <= now) store.delete(bucketKey);
    }
  }

  const current = store.get(key);
  if (!current || current.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { limited: false, retryAfterSeconds: 0 };
  }

  current.count += 1;
  if (current.count > limit) {
    return {
      limited: true,
      retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }

  return { limited: false, retryAfterSeconds: 0 };
}
