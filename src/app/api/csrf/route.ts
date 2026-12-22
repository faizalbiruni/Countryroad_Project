import { NextResponse } from "next/server";
import { randomToken } from "@/lib/ids";
import { getSessionUser, CSRF_COOKIE, csrfCookie } from "@/lib/auth";

/** Mengeluarkan token CSRF untuk form (double-submit cookie). */
export async function GET() {
  const user = await getSessionUser();
  const token = user?.csrfToken ?? randomToken(24);
  const spec = csrfCookie(token);

  const response = NextResponse.json({ csrfToken: token });
  response.cookies.set(CSRF_COOKIE, token, spec.options);
  response.headers.set("Cache-Control", "no-store");
  return response;
}
