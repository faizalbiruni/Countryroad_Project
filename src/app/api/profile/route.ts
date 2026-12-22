import { NextResponse } from "next/server";
import { getClientIp, jsonError, readJson } from "@/lib/api";
import { assertCsrf, requireUser } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { execute } from "@/lib/db";
import { profileSchema } from "@/lib/validation";

export async function PATCH(request: Request) {
  const ip = getClientIp(request);
  try {
    const user = await requireUser();
    await assertCsrf(request, user);
    const data = profileSchema.parse(await readJson(request));

    await execute(
      "UPDATE users SET name = ?, phone = ?, updated_at = ? WHERE id = ?",
      data.name,
      data.phone,
      new Date().toISOString(),
      user.id,
    );

    await writeAudit({
      actorId: user.id,
      actorLabel: data.name,
      action: "profile_updated",
      targetType: "user",
      targetId: user.id,
      result: "success",
      metadata: { fields: ["name", "phone"] },
      ip,
    });

    return NextResponse.json({
      user: { ...user, name: data.name, phone: data.phone },
      message: "Profil berhasil diperbarui.",
    });
  } catch (error) {
    return jsonError(error);
  }
}

export async function GET() {
  try {
    const user = await requireUser();
    return NextResponse.json({
      user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role },
    });
  } catch (error) {
    return jsonError(error);
  }
}
