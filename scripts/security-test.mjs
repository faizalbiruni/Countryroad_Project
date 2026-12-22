#!/usr/bin/env node
/**
 * Uji keamanan otomatis COUNTRY ROAD — Tahap 4.
 *
 * Menjalankan 8 kategori pengujian terhadap aplikasi yang sedang berjalan:
 *   1. Authentication        5. CSRF
 *   2. Authorization         6. Session Security
 *   3. SQL Injection         7. Audit Log
 *   4. XSS                   8. Backup & Recovery
 *
 * Cara pakai:
 *   1) npm run build && npm start   (atau npm run dev)
 *   2) npm run test:security
 *
 * Hasil tercetak di terminal dan disimpan ke docs/security-test-results.json.
 * Skrip ini MENULIS ke database demo (sesi, audit log, backup, keranjang uji)
 * dan membersihkan kembali data sementara yang dibuatnya.
 */
import { DatabaseSync } from "node:sqlite";
import { createHash, randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE = (process.env.TEST_BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const DB_PATH = path.isAbsolute(process.env.DATABASE_PATH ?? "")
  ? process.env.DATABASE_PATH
  : path.resolve(ROOT, process.env.DATABASE_PATH ?? "data/countryroad.db");

const ADMIN = { email: "admin@countryroad.demo", password: "login123" };
const CUSTOMER = { email: "customer@countryroad.demo", password: "Customer#12345" };
// IP unik per run agar rate limit per-IP tidak terbawa dari pengujian sebelumnya.
// (Aplikasi membaca X-Forwarded-For pada getClientIp.)
const TEST_IP = `198.51.100.${Math.floor(Math.random() * 200) + 10}`;

const results = [];
const startedAt = new Date();
const stamp = startedAt.toISOString().replace(/[-:]/g, "").replace(/\..+/, "");

function record(category, id, name, expected, actual, pass, evidence = "") {
  results.push({ id, category, name, expected, actual, pass, evidence });
  console.log(`${pass ? "PASS" : "FAIL"}  ${id}  [${category}] ${name}`);
  console.log(`      harapan: ${expected}`);
  console.log(`      hasil  : ${actual}`);
  if (evidence) console.log(`      bukti  : ${evidence}`);
}

const db = new DatabaseSync(DB_PATH);
db.exec("PRAGMA busy_timeout = 5000;");

function dbGet(sql, ...params) {
  return db.prepare(sql).get(...params);
}

function count(table) {
  return dbGet(`SELECT COUNT(*) AS n FROM ${table}`).n;
}

class Jar {
  constructor(initial = {}) {
    this.cookies = new Map(Object.entries(initial));
  }
  absorb(response) {
    const list = response.headers.getSetCookie?.() ?? [];
    for (const raw of list) {
      const [pair, ...attrs] = raw.split(";");
      const eq = pair.indexOf("=");
      if (eq < 0) continue;
      const name = pair.slice(0, eq).trim();
      const value = pair.slice(eq + 1).trim();
      const cleared = value === "" || attrs.some((a) => /max-age\s*=\s*0/i.test(a));
      if (cleared) this.cookies.delete(name);
      else this.cookies.set(name, value);
    }
  }
  header() {
    return [...this.cookies].map(([k, v]) => `${k}=${v}`).join("; ");
  }
  clone() {
    return new Jar(Object.fromEntries(this.cookies));
  }
  get(name) {
    return this.cookies.get(name);
  }
}

async function req(jar, method, urlPath, options = {}) {
  const headers = { ...(options.headers ?? {}) };
  headers["X-Forwarded-For"] = TEST_IP;
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  const cookie = jar?.header();
  if (cookie) headers.Cookie = cookie;
  if (options.csrf) headers["X-CSRF-Token"] = options.csrf;

  const response = await fetch(BASE + urlPath, {
    method,
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    redirect: "manual",
  });
  jar?.absorb(response);
  const text = await response.text();
  return {
    status: response.status,
    headers: response.headers,
    setCookies: response.headers.getSetCookie?.() ?? [],
    location: response.headers.get("location"),
    text,
    json: () => {
      try {
        return JSON.parse(text);
      } catch {
        return null;
      }
    },
  };
}

async function csrf(jar) {
  const res = await req(jar, "GET", "/api/csrf");
  return res.json()?.csrfToken ?? "";
}

async function login(jar, email, password) {
  const token = await csrf(jar);
  return req(jar, "POST", "/api/auth/login", { body: { email, password }, csrf: token });
}

function hasAll(haystack, needles) {
  return needles.every((needle) => haystack.includes(needle));
}

async function main() {
  console.log(`\nUji keamanan COUNTRY ROAD — ${BASE}\nDatabase: ${DB_PATH}\n`);

  const adminUser = dbGet("SELECT id FROM users WHERE role = 'admin' LIMIT 1");
  const customerUser = dbGet("SELECT id FROM users WHERE role = 'customer' ORDER BY created_at LIMIT 1");
  const product = dbGet(
    `SELECT id FROM products
      WHERE is_active = 1 AND availability_status = 'available'
        AND has_size = 0 AND has_temperature = 0 AND has_sugar = 0
      LIMIT 1`,
  );
  if (!adminUser || !customerUser || !product) {
    throw new Error("Data seed tidak lengkap. Jalankan ulang aplikasi agar seed dibuat.");
  }

  /* ------------------------------------------------------------------ */
  /* 0. Header keamanan (pendukung XSS & session)                        */
  /* ------------------------------------------------------------------ */
  const home = await req(new Jar(), "GET", "/");
  const csp = home.headers.get("content-security-policy") ?? "";
  record(
    "XSS",
    "T4.0",
    "Header keamanan pada respons halaman",
    "CSP, X-Frame-Options DENY, dan nosniff aktif",
    `HTTP ${home.status}; CSP ${csp ? "ada" : "tidak ada"}; XFO=${home.headers.get("x-frame-options")}; nosniff=${home.headers.get("x-content-type-options")}`,
    home.status === 200 &&
      csp.includes("default-src 'self'") &&
      home.headers.get("x-frame-options") === "DENY" &&
      home.headers.get("x-content-type-options") === "nosniff",
    `script-src: ${csp.split(";").find((part) => part.trim().startsWith("script-src"))?.trim() ?? "-"}`,
  );

  /* ------------------------------------------------------------------ */
  /* 1. Authentication Testing                                           */
  /* ------------------------------------------------------------------ */
  {
    const jar = new Jar();
    const res = await login(jar, `uji.salah.${stamp}@contoh.test`, "PasswordSalah#1");
    const body = res.json();
    record(
      "Authentication",
      "T1.1",
      "Login dengan password salah",
      "Ditolak 401 dengan pesan generik, tidak ada sesi dibuat",
      `HTTP ${res.status}, code=${body?.code ?? "-"}, sesi=${jar.get("cr_session") ? "dibuat" : "tidak dibuat"}`,
      res.status === 401 && body?.code === "invalid_credentials" && !jar.get("cr_session"),
      `pesan: ${body?.error ?? "-"}`,
    );
  }

  {
    const jar = new Jar();
    const res = await login(jar, "tidak.ada@countryroad.demo", "Salah#12345");
    const body = res.json();
    record(
      "Authentication",
      "T1.2",
      "Login dengan email tidak terdaftar",
      "Pesan sama dengan password salah (tidak membocorkan keberadaan akun)",
      `HTTP ${res.status}, pesan: ${body?.error ?? "-"}`,
      res.status === 401 && body?.error === "Email/username atau password tidak valid.",
    );
  }

  {
    const jar = new Jar();
    const res = await login(jar, ADMIN.email, ADMIN.password);
    const body = res.json();
    const sessionCookie = res.setCookies.find((c) => c.startsWith("cr_session=")) ?? "";
    const secureFlags = /HttpOnly/i.test(sessionCookie) && /SameSite=Lax/i.test(sessionCookie);
    record(
      "Authentication",
      "T1.3",
      "Login admin dengan kredensial benar",
      "200, role=admin, cookie sesi HttpOnly + SameSite=Lax, tanpa kebocoran password",
      `HTTP ${res.status}, role=${body?.user?.role ?? "-"}, redirect=${body?.redirectTo ?? "-"}, HttpOnly/SameSite=${secureFlags ? "ya" : "tidak"}`,
      res.status === 200 &&
        body?.user?.role === "admin" &&
        body?.redirectTo === "/admin" &&
        Boolean(jar.get("cr_session")) &&
        secureFlags &&
        !res.text.includes(ADMIN.password) &&
        !res.text.includes("password_hash") &&
        !res.text.includes("scrypt"),
      `Set-Cookie: ${sessionCookie.split(";").slice(1).join(";").trim()}`,
    );
  }

  {
    // Batas 5 kegagalan per email / 15 menit. Percobaan ke-6 harus 429.
    const jar = new Jar();
    const email = `uji.ratelimit.${stamp}@contoh.test`;
    const statuses = [];
    for (let i = 0; i < 6; i += 1) {
      const res = await login(jar, email, "Salah#12345");
      statuses.push(res.status);
    }
    record(
      "Authentication",
      "T1.4",
      "Rate limit percobaan login berulang",
      "Percobaan ke-6 dibalas 429 (maks. 5 kegagalan per email / 15 menit)",
      `Urutan status: ${statuses.join(", ")}`,
      statuses.slice(0, 5).every((s) => s === 401) && statuses[5] === 429,
    );
  }

  /* ------------------------------------------------------------------ */
  /* 2. Authorization Testing                                            */
  /* ------------------------------------------------------------------ */
  const anon = new Jar();
  {
    const res = await req(anon, "GET", "/admin");
    record(
      "Authorization",
      "T2.1",
      "Akses /admin tanpa login",
      "Dialihkan 307 ke /login?next=/admin",
      `HTTP ${res.status}, Location=${res.location ?? "-"}`,
      res.status === 307 && (res.location ?? "").includes("/login?next=/admin"),
    );
  }

  const custJar = new Jar();
  const customerLogin = await login(custJar, CUSTOMER.email, CUSTOMER.password);
  const customerBody = customerLogin.json();
  const customerCsrf = await csrf(custJar);
  {
    const res = await req(custJar, "GET", "/admin");
    const denied = res.text.includes("Akses ditolak");
    record(
      "Authorization",
      "T2.2",
      "Akun pelanggan membuka halaman /admin",
      "Ditolak oleh pemeriksaan role di server (layar 'Akses ditolak')",
      `HTTP ${res.status}, layar penolakan=${denied ? "ya" : "tidak"}`,
      customerBody?.user?.role === "customer" && res.status === 200 && denied,
      "Halaman penolakan dirender server; bukan sekadar menyembunyikan menu.",
    );
  }

  {
    const res = await req(new Jar(), "GET", "/api/auth/me");
    const body = res.json();
    record(
      "Authorization",
      "T2.3",
      "Endpoint identitas tanpa sesi",
      "200 dengan user=null (tidak ada data identitas yang dikembalikan)",
      `HTTP ${res.status}, user=${body?.user === null ? "null" : "ADA"}`,
      res.status === 200 && body?.user === null,
    );
  }

  {
    const res = await req(custJar, "PATCH", "/api/admin/orders/CR-TEST-0000", {
      body: { action: "status", status: "confirmed" },
      csrf: customerCsrf,
    });
    const body = res.json();
    record(
      "Authorization",
      "T2.4",
      "Pelanggan memanggil API ubah status pesanan",
      "Ditolak 403 forbidden sebelum data pesanan diproses",
      `HTTP ${res.status}, code=${body?.code ?? "-"}`,
      res.status === 403 && body?.code === "forbidden",
    );
  }

  {
    const res = await req(custJar, "POST", "/api/admin/backup", { body: { note: "uji" }, csrf: customerCsrf });
    record(
      "Authorization",
      "T2.5",
      "Pelanggan memanggil API backup database",
      "Ditolak 403",
      `HTTP ${res.status}`,
      res.status === 403,
    );
  }

  /* ------------------------------------------------------------------ */
  /* 3. SQL Injection Testing                                            */
  /* ------------------------------------------------------------------ */
  {
    const jar = new Jar();
    const payload = "' OR '1'='1";
    const res = await login(jar, payload, "apa-saja");
    const body = res.json();
    record(
      "SQL Injection",
      "T3.1",
      "Payload SQL pada field login",
      "Ditolak validasi (422), bukan error SQL / bukan login berhasil",
      `HTTP ${res.status}, code=${body?.code ?? "-"}, sesi=${jar.get("cr_session") ? "dibuat" : "tidak"}`,
      res.status === 422 && body?.code === "validation_error" && !jar.get("cr_session"),
      `payload: ${payload}`,
    );
  }

  {
    const jar = new Jar();
    const payload = "admin@countryroad.demo'--";
    const res = await login(jar, payload, "apa-saja");
    record(
      "SQL Injection",
      "T3.2",
      "Komentar SQL untuk melewati autentikasi",
      "Ditolak 422 karena karakter kutip di luar whitelist input",
      `HTTP ${res.status}, sesi=${jar.get("cr_session") ? "dibuat" : "tidak"}`,
      res.status === 422 && !jar.get("cr_session"),
      `payload: ${payload}`,
    );
  }

  {
    // Payload hanya huruf/angka/titik/@/+/- tetap sampai ke query, tetapi prepared statement menjadikannya string biasa.
    const jar = new Jar();
    const res = await login(jar, "admin@countryroad.demo--", "apa-saja");
    record(
      "SQL Injection",
      "T3.3",
      "Payload tanpa karakter terlarang (lolos validasi)",
      "Tidak berhasil login (401); seluruh query memakai prepared statement",
      `HTTP ${res.status}, sesi=${jar.get("cr_session") ? "dibuat" : "tidak"}`,
      res.status === 401 && !jar.get("cr_session"),
    );
  }

  {
    const payload = "%27%20OR%201%3D1%20--";
    const res = await req(new Jar(), "GET", `/menu?q=${payload}`);
    record(
      "SQL Injection",
      "T3.4",
      "Payload SQL pada parameter pencarian menu",
      "Halaman 200 tanpa error SQL; input hanya menjadi nilai LIKE",
      `HTTP ${res.status}, error SQL=${/SQLITE|syntax error|internal_error/i.test(res.text) ? "terdeteksi" : "tidak"}`,
      res.status === 200 && !/SQLITE|syntax error/i.test(res.text),
      "Query memakai LIKE ? ESCAPE '\\' dan parameter terikat.",
    );
  }

  /* ------------------------------------------------------------------ */
  /* 4. XSS Testing                                                      */
  /* ------------------------------------------------------------------ */
  {
    const payload = "<script>alert(1)</script>";
    const res = await req(new Jar(), "GET", `/menu?q=${encodeURIComponent(payload)}`);
    const escaped = res.text.includes("&lt;script&gt;alert(1)&lt;/script&gt;");
    const raw = res.text.includes(payload);
    record(
      "XSS",
      "T4.1",
      "Payload <script> pada parameter pencarian",
      "Di-escape menjadi entitas HTML; tidak ada tag script mentah",
      `escaped=${escaped ? "ya" : "tidak"}, tag mentah=${raw ? "ADA" : "tidak"}`,
      res.status === 200 && escaped && !raw,
      "React meng-escape output; tidak ada dangerouslySetInnerHTML.",
    );
  }

  {
    const payload = '"><img src=x onerror=alert(1)>';
    const res = await req(new Jar(), "GET", `/menu?q=${encodeURIComponent(payload)}`);
    const raw = res.text.includes("<img src=x onerror=alert(1)>");
    record(
      "XSS",
      "T4.2",
      "Payload HTML event handler pada pencarian",
      "Tidak dirender sebagai elemen HTML",
      `tag mentah=${raw ? "ADA" : "tidak"}, tanda kutip ter-escape=${res.text.includes("&quot;") ? "ya" : "tidak"}`,
      res.status === 200 && !raw,
    );
  }

  /* ------------------------------------------------------------------ */
  /* 5. CSRF Testing                                                     */
  /* ------------------------------------------------------------------ */
  {
    const res = await req(new Jar(), "POST", "/api/auth/login", {
      body: { email: ADMIN.email, password: ADMIN.password },
    });
    const body = res.json();
    record(
      "CSRF",
      "T5.1",
      "POST login tanpa token CSRF",
      "Ditolak 403 csrf_invalid",
      `HTTP ${res.status}, code=${body?.code ?? "-"}`,
      res.status === 403 && body?.code === "csrf_invalid",
    );
  }

  {
    const res = await req(custJar, "POST", "/api/cart", {
      body: { productId: product.id, quantity: 1 },
    });
    const body = res.json();
    record(
      "CSRF",
      "T5.2",
      "POST ubah data tanpa header X-CSRF-Token",
      "Ditolak 403 csrf_invalid",
      `HTTP ${res.status}, code=${body?.code ?? "-"}`,
      res.status === 403 && body?.code === "csrf_invalid",
    );
  }

  {
    const res = await req(custJar, "POST", "/api/cart", {
      body: { productId: product.id, quantity: 1 },
      csrf: "token-palsu-tidak-cocok",
    });
    const body = res.json();
    record(
      "CSRF",
      "T5.3",
      "Header token tidak sama dengan cookie",
      "Ditolak 403 csrf_invalid",
      `HTTP ${res.status}, code=${body?.code ?? "-"}`,
      res.status === 403 && body?.code === "csrf_invalid",
    );
  }

  {
    const res = await req(custJar, "POST", "/api/cart", {
      body: { productId: product.id, quantity: 1 },
      csrf: customerCsrf,
      headers: { Origin: "http://evil.example" },
    });
    const body = res.json();
    record(
      "CSRF",
      "T5.4",
      "Origin situs lain dengan token valid",
      "Ditolak 403 csrf_origin_mismatch",
      `HTTP ${res.status}, code=${body?.code ?? "-"}`,
      res.status === 403 && body?.code === "csrf_origin_mismatch",
    );
  }

  let addedItemId = null;
  {
    const res = await req(custJar, "POST", "/api/cart", {
      body: { productId: product.id, quantity: 1 },
      csrf: customerCsrf,
    });
    const body = res.json();
    addedItemId = body?.cart?.items?.[0]?.id ?? null;
    record(
      "CSRF",
      "T5.5",
      "Permintaan sah dengan token CSRF yang benar",
      "Diterima (200) — membuktikan token valid tidak diblokir",
      `HTTP ${res.status}, item=${addedItemId ?? "-"}`,
      res.status === 200 && Boolean(addedItemId),
    );
  }

  if (addedItemId) {
    await req(custJar, "DELETE", "/api/cart", {
      body: { itemId: addedItemId },
      csrf: customerCsrf,
    });
  }

  /* ------------------------------------------------------------------ */
  /* 6. Session Security                                                 */
  /* ------------------------------------------------------------------ */
  const adminJar = new Jar();
  const adminLogin = await login(adminJar, ADMIN.email, ADMIN.password);
  const adminCsrf = await csrf(adminJar);

  {
    const res = await req(adminJar, "GET", "/api/auth/me");
    const body = res.json();
    record(
      "Session Security",
      "T6.1",
      "Sesi valid dapat membaca identitas sendiri",
      "200 dengan email admin",
      `HTTP ${res.status}, email=${body?.user?.email ?? "-"}`,
      res.status === 200 && body?.user?.email === ADMIN.email,
    );
  }

  {
    const sessionCookie = adminLogin.setCookies.find((c) => c.startsWith("cr_session=")) ?? "";
    const csrfCookie = adminLogin.setCookies.find((c) => c.startsWith("cr_csrf=")) ?? "";
    const ok =
      /HttpOnly/i.test(sessionCookie) &&
      /SameSite=Lax/i.test(sessionCookie) &&
      /Path=\//i.test(sessionCookie) &&
      /Max-Age=604800/i.test(sessionCookie) &&
      !/HttpOnly/i.test(csrfCookie);
    record(
      "Session Security",
      "T6.2",
      "Atribut cookie sesi",
      "cr_session HttpOnly + SameSite=Lax + Path=/ + Max-Age 7 hari; cr_csrf dapat dibaca JS",
      `cr_session: ${sessionCookie.split(";").slice(1).join(";").trim()}; cr_csrf HttpOnly=${/HttpOnly/i.test(csrfCookie) ? "ya" : "tidak"}`,
      ok,
    );
  }

  {
    const token = adminJar.get("cr_session") ?? "";
    const tampered = new Jar({ cr_session: `${token.slice(0, -4)}beef` });
    const res = await req(tampered, "GET", "/api/auth/me");
    const body = res.json();
    record(
      "Session Security",
      "T6.3",
      "Cookie sesi dipalsukan / diubah",
      "Tidak dikenali: user=null karena hash token tidak ada di database",
      `HTTP ${res.status}, user=${body?.user === null ? "null" : "ADA"}`,
      res.status === 200 && body?.user === null,
    );
  }

  {
    const rawToken = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(rawToken).digest("hex");
    const past = new Date(Date.now() - 60_000).toISOString();
    db.prepare(
      `INSERT INTO sessions (id, user_id, token_hash, csrf_token, ip, user_agent, created_at, expires_at)
       VALUES (?, ?, ?, ?, '127.0.0.1', 'security-test', ?, ?)`,
    ).run(
      `uji-expired-${stamp}`,
      adminUser.id,
      tokenHash,
      randomBytes(24).toString("hex"),
      new Date(Date.now() - 120_000).toISOString(),
      past,
    );
    const expiredJar = new Jar({ cr_session: rawToken });
    const res = await req(expiredJar, "GET", "/api/auth/me");
    const body = res.json();
    const remaining = dbGet("SELECT COUNT(*) AS n FROM sessions WHERE id = ?", `uji-expired-${stamp}`).n;
    record(
      "Session Security",
      "T6.4",
      "Sesi kedaluwarsa",
      "Tidak dikenali (user=null) dan baris sesi kedaluwarsa dihapus otomatis",
      `HTTP ${res.status}, user=${body?.user === null ? "null" : "ADA"}, baris tersisa=${remaining}`,
      res.status === 200 && body?.user === null && remaining === 0,
    );
  }

  {
    const before = adminJar.clone();
    const logout = await req(adminJar, "POST", "/api/auth/logout", { csrf: adminCsrf });
    const after = await req(before, "GET", "/api/auth/me");
    const afterBody = after.json();
    record(
      "Session Security",
      "T6.5",
      "Logout mencabut sesi di server",
      "Logout 200; token lama tidak dikenali lagi (user=null) dan cookie dihapus",
      `logout=${logout.status}, token lama user=${afterBody?.user === null ? "null" : "ADA"}, cookie dihapus=${adminJar.get("cr_session") ? "tidak" : "ya"}`,
      logout.status === 200 && afterBody?.user === null && !adminJar.get("cr_session"),
    );
  }

  /* ------------------------------------------------------------------ */
  /* 7. Audit Log Testing                                                */
  /* ------------------------------------------------------------------ */
  // Login ulang karena sesi admin sudah di-logout pada T6.5.
  const auditJar = new Jar();
  await login(auditJar, ADMIN.email, ADMIN.password);

  {
    const res = await req(auditJar, "GET", "/admin/audit");
    const labels = ["Login gagal", "Login berhasil", "Logout"];
    const found = labels.filter((label) => res.text.includes(label));
    const leaked = [ADMIN.password, "password_hash", "cr_session"].filter((value) => res.text.includes(value));
    record(
      "Audit Log",
      "T7.1",
      "Aktivitas penting tercatat dan dapat dibaca admin",
      "Login gagal/berhasil dan logout tampil di halaman audit",
      `HTTP ${res.status}, label ditemukan: ${found.join(", ") || "-"}`,
      res.status === 200 && found.length >= 3,
    );
    record(
      "Audit Log",
      "T7.2",
      "Audit log tidak membocorkan data sensitif",
      "Tidak memuat password, hash, atau token sesi",
      `kebocoran terdeteksi: ${leaked.join(", ") || "tidak ada"}`,
      leaked.length === 0,
    );
  }

  {
    const rows = db
      .prepare(
        `SELECT action, COUNT(*) AS n FROM audit_logs
          WHERE created_at >= ?
          GROUP BY action ORDER BY n DESC`,
      )
      .all(startedAt.toISOString());
    const map = Object.fromEntries(rows.map((row) => [row.action, row.n]));
    const expected = ["login_failure", "login_success", "logout"];
    record(
      "Audit Log",
      "T7.3",
      "Pemeriksaan langsung tabel audit_logs",
      "Aksi uji tercatat: login_failure, login_success, logout",
      expected.map((action) => `${action}=${map[action] ?? 0}`).join(", "),
      expected.every((action) => (map[action] ?? 0) >= 1),
    );
  }

  /* ------------------------------------------------------------------ */
  /* 8. Backup Testing                                                   */
  /* ------------------------------------------------------------------ */
  {
    const before = {
      users: count("users"),
      products: count("products"),
      orders: count("orders"),
      audit: count("audit_logs"),
    };
    const res = await req(auditJar, "POST", "/api/admin/backup", {
      body: { note: `Uji keamanan Tahap 4 (${stamp})` },
      csrf: await csrf(auditJar),
    });
    const body = res.json();
    const reference = body?.record?.storage_reference ?? "";
    const filePath = reference ? path.resolve(ROOT, reference) : "";
    const exists = filePath ? fs.existsSync(filePath) : false;
    const size = exists ? fs.statSync(filePath).size : 0;

    record(
      "Backup",
      "T8.1",
      "Menjalankan backup dari panel admin",
      "200, file backup dibuat di data/backups dengan ukuran wajar",
      `HTTP ${res.status}, file=${reference || "-"}, ukuran=${size} byte`,
      res.status === 200 && Boolean(reference) && exists && size > 1024,
    );

    let restoreOk = false;
    let restoreDetail = "tidak dijalankan";
    if (exists) {
      const restorePath = path.join(ROOT, "data", `restore-test-${stamp}.db`);
      try {
        fs.copyFileSync(filePath, restorePath);
        const restored = new DatabaseSync(restorePath, { readOnly: true });
        const integrity = restored.prepare("PRAGMA integrity_check").get();
        const integrityValue = Object.values(integrity ?? {})[0];
        const restoredCounts = {
          users: restored.prepare("SELECT COUNT(*) AS n FROM users").get().n,
          products: restored.prepare("SELECT COUNT(*) AS n FROM products").get().n,
          orders: restored.prepare("SELECT COUNT(*) AS n FROM orders").get().n,
          audit: restored.prepare("SELECT COUNT(*) AS n FROM audit_logs").get().n,
        };
        restored.close();
        restoreOk =
          integrityValue === "ok" &&
          restoredCounts.users === before.users &&
          restoredCounts.products === before.products &&
          restoredCounts.orders === before.orders;
        restoreDetail = `integrity=${integrityValue}, users=${restoredCounts.users}, products=${restoredCounts.products}, orders=${restoredCounts.orders}`;
      } catch (error) {
        restoreDetail = `gagal: ${error.message}`;
      } finally {
        for (const suffix of ["", "-wal", "-shm"]) {
          const leftover = restorePath + suffix;
          if (fs.existsSync(leftover)) fs.rmSync(leftover, { force: true });
        }
      }
    }

    record(
      "Backup",
      "T8.2",
      "Simulasi pemulihan (restore) dari file backup",
      "File backup dapat dibuka, integrity_check=ok, jumlah data sama dengan database aktif",
      restoreDetail,
      restoreOk,
      "Restore diuji ke file terpisah (data/restore-test-*.db) agar database aktif tidak terganggu.",
    );

    const download = reference ? await req(new Jar(), "GET", `/${reference}`) : { status: 0 };
    record(
      "Backup",
      "T8.3",
      "File backup tidak dapat diunduh lewat browser",
      "404 (folder data di luar public)",
      `HTTP ${download.status}`,
      Boolean(reference) && download.status === 404,
    );

    const auditRes = await req(auditJar, "GET", "/admin/audit");
    const backupAudit = dbGet(
      "SELECT COUNT(*) AS n FROM audit_logs WHERE action = 'backup_created' AND created_at >= ?",
      startedAt.toISOString(),
    ).n;
    record(
      "Backup",
      "T8.4",
      "Backup tercatat pada audit log",
      "Entri backup_created dibuat dan label 'Backup dijalankan' tampil di UI audit",
      `entri baru=${backupAudit}, label UI=${auditRes.text.includes("Backup dijalankan") ? "ya" : "tidak"}`,
      backupAudit >= 1 && auditRes.text.includes("Backup dijalankan"),
    );
  }

  /* ------------------------------------------------------------------ */
  /* Ringkasan                                                           */
  /* ------------------------------------------------------------------ */
  const passed = results.filter((r) => r.pass).length;
  const failed = results.length - passed;
  const summary = {
    baseUrl: BASE,
    database: DB_PATH,
    startedAt: startedAt.toISOString(),
    finishedAt: new Date().toISOString(),
    node: process.version,
    total: results.length,
    passed,
    failed,
    results,
  };

  const outDir = path.join(ROOT, "docs");
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, "security-test-results.json");
  fs.writeFileSync(outFile, JSON.stringify(summary, null, 2), "utf8");

  console.log(`\n===== RINGKASAN =====`);
  console.log(`Total: ${results.length} | Lulus: ${passed} | Gagal: ${failed}`);
  console.log(`Hasil JSON: ${outFile}`);
  db.close();
  process.exitCode = failed === 0 ? 0 : 1;
}

main().catch((error) => {
  console.error("Pengujian gagal dijalankan:", error);
  db.close();
  process.exitCode = 2;
});
