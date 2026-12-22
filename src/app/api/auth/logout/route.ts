import { NextResponse } from "next/server";
import { getClientIp, jsonError } from "@/lib/api";
import { assertCsrf, clearSessionCookies, getSessionUser, revokeCurrentSession } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  try {
    const user = await getSessionUser();
    await assertCsrf(request, user);

    if (user) {
      await revokeCurrentSession();
      await writeAudit({
        actorId: user.id,
        actorLabel: user.name,
        action: "logout",
        targetType: "session",
        result: "success",
        ip,
      });
    }

    const response = NextResponse.json({ ok: true, message: "Anda telah keluar." });
    clearSessionCookies(response);
    return response;
  } catch (error) {
    return jsonError(error);
  }
}
