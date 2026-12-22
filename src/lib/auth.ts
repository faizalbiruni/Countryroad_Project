import { createHash, timingSafeEqual } from "node:crypto";
import type { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { queryOne, execute } from "./db";
import { newId, randomToken } from "./ids";
import { ApiError, getClientIp, getUserAgent } from "./api";
import type { Role, SessionUser, UserStatus } from "./types";

export const SESSION_COOKIE = process.env.SESSION_COOKIE_NAME?.trim() || "cr_session";
export const CSRF_COOKIE = "cr_csrf";

const SESSION_TTL_DAYS = Math.min(
  30,
  Math.max(1, Number(process.env.SESSION_TTL_DAYS ?? 7) || 7),
);
export const SESSION_TTL_SECONDS = SESSION_TTL_DAYS * 24 * 60 * 60;
const COOKIE_SECURE =
  process.env.COOKIE_SECURE === "true" ||
  (process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE !== "false");

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

type SessionRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  status: UserStatus;
  csrf_token: string;
  expires_at: string;
};

/**
 * Mengambil user dari cookie sesi. Pemeriksaan dilakukan di server
 * (bukan berdasarkan data yang dikirim browser).
 */
export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const rawToken = store.get(SESSION_COOKIE)?.value;
  if (!rawToken || rawToken.length < 20) return null;

  const tokenHash = sha256(rawToken);
  const row = await queryOne<SessionRow>(
    `SELECT u.id, u.name, u.email, u.phone, u.role, u.status,
            s.csrf_token, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ?`,
    tokenHash,
  );

  if (!row) return null;

  if (Date.parse(row.expires_at) <= Date.now()) {
    await execute("DELETE FROM sessions WHERE token_hash = ?", tokenHash);
    return null;
  }

  if (row.status !== "active") return null;

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    status: row.status,
    csrfToken: row.csrf_token,
  };
}

/** Untuk route handler: wajib login. */
export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) {
    throw new ApiError(401, "Sesi Anda telah berakhir. Silakan login kembali.", "unauthenticated");
  }
  return user;
}

/** Untuk route handler: wajib role admin. */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== "admin") {
    throw new ApiError(403, "Anda tidak memiliki izin untuk mengakses halaman ini.", "forbidden");
  }
  return user;
}

/** Untuk route handler: hanya customer yang boleh membuat pesanan. */
export async function requireCustomer(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== "customer") {
    throw new ApiError(403, "Hanya akun pelanggan yang dapat membuat pesanan.", "forbidden");
  }
  return user;
}

export type CreatedSession = { token: string; csrfToken: string };

/** Membuat sesi baru; token asli hanya dikirim ke browser, hash yang disimpan. */
export async function createSession(userId: string, request: Request): Promise<CreatedSession> {
  const token = randomToken(32);
  const csrfToken = randomToken(24);
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_TTL_SECONDS * 1000);

  await execute(
    `INSERT INTO sessions (id, user_id, token_hash, csrf_token, ip, user_agent, created_at, expires_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    newId(),
    userId,
    sha256(token),
    csrfToken,
    getClientIp(request),
    getUserAgent(request),
    now.toISOString(),
    expires.toISOString(),
  );

  await execute("DELETE FROM sessions WHERE expires_at <= ?", now.toISOString());

  return { token, csrfToken };
}

export function sessionCookie(token: string) {
  return {
    name: SESSION_COOKIE,
    value: token,
    options: {
      httpOnly: true,
      sameSite: "lax" as const,
      secure: COOKIE_SECURE,
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    },
  };
}

export function csrfCookie(token: string) {
  return {
    name: CSRF_COOKIE,
    value: token,
    options: {
      httpOnly: false, // harus dapat dibaca JS untuk double-submit token
      sameSite: "lax" as const,
      secure: COOKIE_SECURE,
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    },
  };
}

export function applySessionCookies(response: NextResponse, session: CreatedSession) {
  const sessionSpec = sessionCookie(session.token);
  const csrfSpec = csrfCookie(session.csrfToken);
  response.cookies.set(sessionSpec.name, sessionSpec.value, sessionSpec.options);
  response.cookies.set(csrfSpec.name, csrfSpec.value, csrfSpec.options);
}

export function clearSessionCookies(response: NextResponse) {
  const base = { path: "/", maxAge: 0, sameSite: "lax" as const, secure: COOKIE_SECURE };
  response.cookies.set(SESSION_COOKIE, "", { ...base, httpOnly: true });
  response.cookies.set(CSRF_COOKIE, "", { ...base, httpOnly: false });
}

export async function revokeCurrentSession(): Promise<void> {
  const store = await cookies();
  const rawToken = store.get(SESSION_COOKIE)?.value;
  if (!rawToken) return;
  await execute("DELETE FROM sessions WHERE token_hash = ?", sha256(rawToken));
}

/** Verifikasi token CSRF (double-submit cookie + token terikat sesi). */
export async function assertCsrf(request: Request, session?: SessionUser | null): Promise<SessionUser | null> {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) {
        throw new ApiError(403, "Permintaan dari situs lain ditolak.", "csrf_origin_mismatch");
      }
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(403, "Origin permintaan tidak valid.", "csrf_origin_mismatch");
    }
  }

  const headerToken = request.headers.get("x-csrf-token") ?? "";
  const store = await cookies();
  const cookieToken = store.get(CSRF_COOKIE)?.value ?? "";

  if (!headerToken || !cookieToken || !safeEqual(headerToken, cookieToken)) {
    throw new ApiError(
      403,
      "Validasi keamanan permintaan gagal. Muat ulang halaman lalu coba lagi.",
      "csrf_invalid",
    );
  }

  const user = session === undefined ? await getSessionUser() : session;
  if (user && !safeEqual(headerToken, user.csrfToken)) {
    throw new ApiError(
      403,
      "Token keamanan sesi tidak cocok. Muat ulang halaman lalu coba lagi.",
      "csrf_invalid",
    );
  }

  return user;
}
