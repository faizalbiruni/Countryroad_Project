"use client";

export type ApiResult<T> =
  | { ok: true; status: number; data: T }
  | {
      ok: false;
      status: number;
      error: string;
      code?: string;
      details?: Record<string, string> | null;
    };

export function readCookie(cookieName: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${cookieName}=`));
  return match ? decodeURIComponent(match.slice(cookieName.length + 1)) : null;
}

/** Pastikan cookie CSRF tersedia sebelum request perubahan data. */
export async function ensureCsrfToken(): Promise<string> {
  const existing = readCookie("cr_csrf");
  if (existing) return existing;

  const response = await fetch("/api/csrf", {
    method: "GET",
    credentials: "same-origin",
    cache: "no-store",
  });
  if (!response.ok) {
    return "";
  }
  const data = (await response.json().catch(() => null)) as { csrfToken?: string } | null;
  return data?.csrfToken ?? readCookie("cr_csrf") ?? "";
}

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  formData?: FormData;
};

/** Fetch JSON + header CSRF. Tidak melempar error agar mudah ditangani form. */
export async function apiRequest<T>(
  url: string,
  options: RequestOptions = {},
): Promise<ApiResult<T>> {
  const method = options.method ?? (options.body || options.formData ? "POST" : "GET");
  const headers: Record<string, string> = { Accept: "application/json" };

  if (method !== "GET") {
    const csrf = await ensureCsrfToken();
    if (csrf) headers["X-CSRF-Token"] = csrf;
  }

  let body: BodyInit | undefined;
  if (options.formData) {
    body = options.formData;
  } else if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(options.body);
  }

  try {
    const response = await fetch(url, {
      method,
      headers,
      body,
      credentials: "same-origin",
      cache: "no-store",
    });

    const payload = (await response.json().catch(() => null)) as
      | (Record<string, unknown> & {
          error?: string;
          code?: string;
          details?: Record<string, string> | null;
        })
      | null;

    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        error: payload?.error ?? "Permintaan gagal. Silakan coba lagi.",
        code: payload?.code,
        details: payload?.details ?? null,
      };
    }

    return { ok: true, status: response.status, data: (payload ?? {}) as T };
  } catch {
    return {
      ok: false,
      status: 0,
      error: "Tidak dapat terhubung ke server. Periksa koneksi Anda.",
      code: "network_error",
    };
  }
}

export function firstError(details: Record<string, string> | null | undefined, field: string): string | undefined {
  return details?.[field];
}
