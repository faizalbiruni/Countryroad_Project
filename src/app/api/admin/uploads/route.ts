import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { ApiError, getClientIp, jsonError } from "@/lib/api";
import { assertCsrf, requireAdmin } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { randomToken } from "@/lib/ids";
import { rateLimit } from "@/lib/rate-limit";

const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB

type DetectedImage = { extension: string; mime: string };

/**
 * Validasi isi file berdasarkan magic bytes, bukan hanya MIME dari browser.
 * SVG sengaja ditolak karena dapat mengandung script (risiko XSS).
 */
function detectImage(buffer: Buffer): DetectedImage | null {
  if (buffer.length < 12) return null;

  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { extension: "jpg", mime: "image/jpeg" };
  }
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a
  ) {
    return { extension: "png", mime: "image/png" };
  }
  const ascii = buffer.subarray(0, 12).toString("ascii");
  if (ascii.startsWith("GIF87a") || ascii.startsWith("GIF89a")) {
    return { extension: "gif", mime: "image/gif" };
  }
  if (ascii.startsWith("RIFF") && ascii.slice(8, 12) === "WEBP") {
    return { extension: "webp", mime: "image/webp" };
  }
  return null;
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  try {
    const admin = await requireAdmin();
    await assertCsrf(request, admin);

    const limit = rateLimit(`upload:${admin.id}`, 20, 60 * 60 * 1000);
    if (limit.limited) {
      throw new ApiError(429, "Terlalu banyak unggahan. Coba lagi nanti.", "rate_limited");
    }

    const formData = await request.formData();
    const file = formData.get("file");
    if (!file || typeof (file as File).arrayBuffer !== "function") {
      throw new ApiError(400, "File gambar wajib dipilih.", "file_missing");
    }

    const upload = file as File;
    if (upload.size === 0) {
      throw new ApiError(400, "File gambar kosong.", "file_empty");
    }
    if (upload.size > MAX_FILE_BYTES) {
      throw new ApiError(413, "Ukuran gambar maksimal 2 MB.", "file_too_large");
    }

    const buffer = Buffer.from(await upload.arrayBuffer());
    const detected = detectImage(buffer);
    if (!detected) {
      await writeAudit({
        actorId: admin.id,
        actorLabel: admin.name,
        action: "upload_rejected",
        targetType: "upload",
        result: "failure",
        metadata: { reason: "invalid_file_type", declared: upload.type },
        ip,
      });
      throw new ApiError(
        415,
        "Tipe file tidak didukung. Gunakan JPG, PNG, WEBP, atau GIF (maks. 2 MB).",
        "invalid_file_type",
      );
    }

    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    fs.mkdirSync(uploadsDir, { recursive: true });
    const fileName = `product-${Date.now()}-${randomToken(6)}.${detected.extension}`;
    fs.writeFileSync(path.join(uploadsDir, fileName), buffer);

    return NextResponse.json({
      ok: true,
      url: `/uploads/${fileName}`,
      mime: detected.mime,
      size: buffer.length,
    });
  } catch (error) {
    return jsonError(error);
  }
}
