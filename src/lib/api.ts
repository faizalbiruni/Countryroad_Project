import { NextResponse } from "next/server";
import { ZodError } from "zod";

export class ApiError extends Error {
  status: number;
  code: string;
  details?: Record<string, string>;

  constructor(status: number, message: string, code = "request_error", details?: Record<string, string>) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function jsonError(error: unknown): NextResponse {
  if (error instanceof ApiError) {
    return NextResponse.json(
      { error: error.message, code: error.code, details: error.details ?? null },
      { status: error.status },
    );
  }

  if (error instanceof ZodError) {
    const details: Record<string, string> = {};
    for (const issue of error.issues) {
      const key = issue.path.join(".") || "form";
      if (!details[key]) details[key] = issue.message;
    }
    return NextResponse.json(
      {
        error: "Data yang dikirim belum valid. Periksa kembali isian Anda.",
        code: "validation_error",
        details,
      },
      { status: 422 },
    );
  }

  // Jangan pernah mengirim stack trace / detail internal ke client.
  console.error("[api] unhandled error:", error);
  return NextResponse.json(
    {
      error: "Terjadi kesalahan pada server. Silakan coba lagi beberapa saat lagi.",
      code: "internal_error",
    },
    { status: 500 },
  );
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim().slice(0, 60);
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim().slice(0, 60);
  return "127.0.0.1";
}

export function getUserAgent(request: Request): string {
  return (request.headers.get("user-agent") ?? "unknown").slice(0, 200);
}

export async function readJson(request: Request): Promise<unknown> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    throw new ApiError(415, "Format permintaan tidak didukung.", "unsupported_media_type");
  }
  const text = await request.text();
  if (text.length > 100_000) {
    throw new ApiError(413, "Data yang dikirim terlalu besar.", "payload_too_large");
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new ApiError(400, "Format JSON tidak valid.", "invalid_json");
  }
}
