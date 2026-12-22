import { NextResponse } from "next/server";
import { ApiError, getClientIp, jsonError, readJson } from "@/lib/api";
import { assertCsrf, requireAdmin } from "@/lib/auth";
import { runDatabaseBackup } from "@/lib/backup";
import { rateLimit } from "@/lib/rate-limit";
import { backupRequestSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  try {
    const admin = await requireAdmin();
    await assertCsrf(request, admin);

    const limit = rateLimit(`backup:${admin.id}`, 3, 60 * 60 * 1000);
    if (limit.limited) {
      throw new ApiError(429, "Batas backup tercapai (maks. 3 kali per jam).", "rate_limited");
    }

    const data = backupRequestSchema.parse(await readJson(request));
    const record = await runDatabaseBackup(admin, data.note, ip);

    return NextResponse.json({ ok: true, record, message: "Backup database berhasil dijalankan." });
  } catch (error) {
    return jsonError(error);
  }
}
