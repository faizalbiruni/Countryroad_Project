import { NextResponse } from "next/server";
import { ApiError, getClientIp, jsonError, readJson } from "@/lib/api";
import { applySessionCookies, assertCsrf, createSession } from "@/lib/auth";
import { maskEmail, writeAudit } from "@/lib/audit";
import { queryOne } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { checkLoginRateLimit, clearFailedLoginAttempts, recordLoginAttempt } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validation";
import type { Role, UserStatus } from "@/lib/types";

/** Hash dummy agar waktu verifikasi serupa saat email tidak terdaftar. */
const DUMMY_HASH = hashPassword("countryroad-dummy-password-9f3a");

type LoginRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  password_hash: string;
  role: Role;
  status: UserStatus;
};

export async function POST(request: Request) {
  const ip = getClientIp(request);
  let attemptedEmail = "";
  try {
    await assertCsrf(request, null);

    const data = loginSchema.parse(await readJson(request));
    attemptedEmail = data.email.toLowerCase();

    const limit = await checkLoginRateLimit(attemptedEmail, ip);
    if (limit.limited) {
      await writeAudit({
        actorLabel: maskEmail(attemptedEmail),
        action: "rate_limited",
        targetType: "session",
        result: "failure",
        metadata: { scope: "login", retry_after_seconds: limit.retryAfterSeconds },
        ip,
      });
      throw new ApiError(
        429,
        `Terlalu banyak percobaan login. Coba lagi dalam ${Math.ceil(limit.retryAfterSeconds / 60)} menit.`,
        "rate_limited",
      );
    }

    const user = await queryOne<LoginRow>(
      `SELECT id, name, email, phone, password_hash, role, status
         FROM users WHERE email = ? OR username = ?`,
      attemptedEmail,
      attemptedEmail,
    );

    // Selalu lakukan verifikasi (dummy bila user tidak ada) untuk mengurangi timing leak.
    const passwordValid = verifyPassword(data.password, user?.password_hash ?? DUMMY_HASH);

    if (!user || !passwordValid) {
      await recordLoginAttempt(attemptedEmail, ip, false);
      await writeAudit({
        actorLabel: maskEmail(attemptedEmail),
        action: "login_failure",
        targetType: "session",
        result: "failure",
        metadata: { reason: "invalid_credentials" },
        ip,
      });
      throw new ApiError(401, "Email/username atau password tidak valid.", "invalid_credentials");
    }

    if (user.status !== "active") {
      await recordLoginAttempt(attemptedEmail, ip, false);
      throw new ApiError(
        403,
        "Akun Anda tidak aktif. Hubungi admin COUNTRY ROAD.",
        "account_disabled",
      );
    }

    await recordLoginAttempt(attemptedEmail, ip, true);
    await clearFailedLoginAttempts(attemptedEmail);

    const session = await createSession(user.id, request);
    await writeAudit({
      actorId: user.id,
      actorLabel: user.name,
      action: "login_success",
      targetType: "session",
      result: "success",
      metadata: { role: user.role },
      ip,
    });

    const response = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
      redirectTo: user.role === "admin" ? "/admin" : "/menu",
    });
    applySessionCookies(response, session);
    return response;
  } catch (error) {
    return jsonError(error);
  }
}
