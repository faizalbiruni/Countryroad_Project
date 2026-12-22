import { NextResponse } from "next/server";
import { ApiError, getClientIp, jsonError, readJson } from "@/lib/api";
import { assertCsrf, requireUser, sha256 } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { execute, queryOne } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { passwordChangeSchema } from "@/lib/validation";
import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/lib/auth";

export async function PATCH(request: Request) {
  const ip = getClientIp(request);
  try {
    const user = await requireUser();
    await assertCsrf(request, user);
    const data = passwordChangeSchema.parse(await readJson(request));

    const row = await queryOne<{ password_hash: string }>(
      "SELECT password_hash FROM users WHERE id = ?",
      user.id,
    );
    if (!row || !verifyPassword(data.currentPassword, row.password_hash)) {
      throw new ApiError(401, "Password saat ini tidak sesuai.", "invalid_current_password");
    }

    await execute(
      "UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?",
      hashPassword(data.newPassword),
      new Date().toISOString(),
      user.id,
    );

    // Cabut sesi lain; sesi saat ini tetap aktif.
    const store = await cookies();
    const rawToken = store.get(SESSION_COOKIE)?.value;
    if (rawToken) {
      await execute(
        "DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?",
        user.id,
        sha256(rawToken),
      );
    }

    await writeAudit({
      actorId: user.id,
      actorLabel: user.name,
      action: "password_changed",
      targetType: "user",
      targetId: user.id,
      result: "success",
      metadata: { other_sessions_revoked: true },
      ip,
    });

    return NextResponse.json({ ok: true, message: "Password berhasil diubah." });
  } catch (error) {
    return jsonError(error);
  }
}
