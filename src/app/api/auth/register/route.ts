import { NextResponse } from "next/server";
import { ApiError, getClientIp, jsonError, readJson } from "@/lib/api";
import { applySessionCookies, assertCsrf, createSession } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { execute, queryOne } from "@/lib/db";
import { newId } from "@/lib/ids";
import { hashPassword } from "@/lib/password";
import { rateLimit } from "@/lib/rate-limit";
import { registerSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  try {
    const current = await assertCsrf(request);
    if (current) {
      throw new ApiError(409, "Anda sudah masuk. Logout terlebih dahulu untuk membuat akun baru.", "already_authenticated");
    }

    const limit = rateLimit(`register:${ip}`, 5, 60 * 60 * 1000);
    if (limit.limited) {
      await writeAudit({
        actorLabel: "Pendaftaran",
        action: "rate_limited",
        targetType: "auth",
        result: "failure",
        metadata: { scope: "register" },
        ip,
      });
      throw new ApiError(
        429,
        "Terlalu banyak percobaan pendaftaran. Silakan coba lagi nanti.",
        "rate_limited",
      );
    }

    const data = registerSchema.parse(await readJson(request));
    const email = data.email.toLowerCase();

    const existing = await queryOne<{ id: string }>("SELECT id FROM users WHERE email = ?", email);
    if (existing) {
      throw new ApiError(409, "Email sudah terdaftar. Silakan login.", "email_exists");
    }

    const userId = newId();
    const now = new Date().toISOString();

    await execute(
      `INSERT INTO users (id, name, email, phone, password_hash, role, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'customer', 'active', ?, ?)`,
      userId,
      data.name,
      email,
      data.phone,
      hashPassword(data.password),
      now,
      now,
    );

    await writeAudit({
      actorId: userId,
      actorLabel: data.name,
      action: "register",
      targetType: "user",
      targetId: userId,
      result: "success",
      metadata: { role: "customer" },
      ip,
    });

    const session = await createSession(userId, request);
    const response = NextResponse.json(
      {
        user: { id: userId, name: data.name, email, phone: data.phone, role: "customer" },
        message: "Akun berhasil dibuat. Selamat datang di COUNTRY ROAD.",
      },
      { status: 201 },
    );
    applySessionCookies(response, session);
    return response;
  } catch (error) {
    return jsonError(error);
  }
}
