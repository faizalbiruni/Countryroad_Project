# Dokumen Hasil Pengujian Keamanan — COUNTRY ROAD

**Tahap 4 — Pengujian Keamanan**

| Item | Keterangan |
| --- | --- |
| Aplikasi | COUNTRY ROAD — Secure E-Commerce Coffee Shop |
| Lingkungan uji | Windows 11 (10.0.22631), Node.js v25.4.0, Next.js 15.5.29 |
| Mode aplikasi | Production build (`npm run build` + `npm start`) |
| Alamat uji | `http://localhost:3000` |
| Database | `data/countryroad.db` (SQLite, data demo) |
| Akun uji | Admin `adminlog123` / `login123`; pelanggan `customer@countryroad.demo` / `Customer#12345` |
| Tanggal pengujian | 15 Desember 2026 |
| Metode | Pengujian otomatis berbasis HTTP + verifikasi langsung ke database |
| Skrip uji | `scripts/security-test.mjs` (`npm run test:security`) |
| Hasil mentah | `docs/security-test-results.json` |

---

## 1. Ringkasan Hasil

| No | Jenis Pengujian | Jumlah Kasus | Lulus | Gagal |
| --- | --- | ---: | ---: | ---: |
| 1 | Authentication Testing | 4 | 4 | 0 |
| 2 | Authorization Testing | 5 | 5 | 0 |
| 3 | SQL Injection Testing | 4 | 4 | 0 |
| 4 | XSS Testing | 3 | 3 | 0 |
| 5 | CSRF Testing | 5 | 5 | 0 |
| 6 | Session Security | 5 | 5 | 0 |
| 7 | Audit Log Testing | 3 | 3 | 0 |
| 8 | Backup Testing | 4 | 4 | 0 |
| | **Total** | **33** | **33** | **0** |

**Kesimpulan:** seluruh 33 kasus uji **lulus**. Tidak ditemukan kerentanan kritis atau tinggi pada delapan komponen keamanan yang diuji. Dua rekomendasi peningkatan (tingkat rendah) dicatat pada Bagian 5.

> Catatan: pengujian dilakukan terhadap build produksi, sehingga perilaku yang diuji sama dengan aplikasi yang dijalankan dengan `npm start`. Setiap request uji benar-benar dikirim ke server; tidak ada mock.

---

## 2. Rincian Hasil per Kategori

### 2.1 Authentication Testing

| ID | Skenario | Hasil | Status |
| --- | --- | --- | --- |
| T1.1 | Login dengan password salah | HTTP 401 `invalid_credentials`, tidak ada sesi dibuat, pesan generik | ✅ Lulus |
| T1.2 | Login dengan email tidak terdaftar | HTTP 401 dengan pesan **identik** dengan password salah | ✅ Lulus |
| T1.3 | Login admin dengan kredensial benar | HTTP 200, `role=admin`, cookie sesi `HttpOnly; SameSite=lax`, tidak ada kebocoran password/hash | ✅ Lulus |
| T1.4 | 6 percobaan login gagal berturut-turut | 5 kali 401, percobaan ke-6 **429** (rate limit) | ✅ Lulus |

**Analisis:** autentikasi menggunakan hash **scrypt** (N=16384, r=8, p=1) dengan salt acak. Pesan error tidak membedakan “email tidak ada” dan “password salah”, sehingga tidak membantu enumerasi akun. Pembatasan 5 kegagalan per email / 20 per IP dalam 15 menit berjalan dan tercatat di audit log.

**Bukti utama (T1.3):**
```
HTTP 200  role=admin  redirect=/admin
Set-Cookie: Path=/; Expires=...; Max-Age=604800; HttpOnly; SameSite=lax
```

### 2.2 Authorization Testing

| ID | Skenario | Hasil | Status |
| --- | --- | --- | --- |
| T2.1 | Buka `/admin` tanpa login | HTTP 307 → `/login?next=/admin` | ✅ Lulus |
| T2.2 | Akun pelanggan membuka `/admin` | HTTP 200 dengan layar **“Akses ditolak”** dari server | ✅ Lulus |
| T2.3 | `/api/auth/me` tanpa sesi | HTTP 200, `user=null` (tidak ada data identitas) | ✅ Lulus |
| T2.4 | Pelanggan memanggil `PATCH /api/admin/orders/...` | HTTP 403 `forbidden` sebelum data pesanan diproses | ✅ Lulus |
| T2.5 | Pelanggan memanggil `POST /api/admin/backup` | HTTP 403 | ✅ Lulus |

**Analisis:** otorisasi diperiksa **di server** melalui `getSessionUser`, `requireAdmin`, dan `requireCustomer`. Halaman admin dilindungi `src/app/admin/layout.tsx`; route admin memeriksa role sebelum menyentuh data. Menyembunyikan menu di UI bukan satu-satunya kontrol.

### 2.3 SQL Injection Testing

| ID | Skenario / Payload | Hasil | Status |
| --- | --- | --- | --- |
| T3.1 | `' OR '1'='1` pada email login | HTTP 422 `validation_error` (ditolak whitelist karakter) | ✅ Lulus |
| T3.2 | `admin@countryroad.demo'--` | HTTP 422, tidak ada sesi | ✅ Lulus |
| T3.3 | `admin@countryroad.demo--` (lolos validasi) | HTTP 401, bukan login berhasil | ✅ Lulus |
| T3.4 | `%27%20OR%201%3D1%20--` pada `?q=` menu | HTTP 200, tanpa error SQL, hanya menjadi nilai `LIKE` | ✅ Lulus |

**Analisis:** dua lapis pertahanan bekerja. Pertama, Zod membatasi format input login. Kedua — dan yang paling penting — semua query memakai **prepared statement** dengan placeholder `?`; pencarian memakai `LIKE ? ESCAPE '\'`. Tidak ada string SQL yang dirakit dari input pengguna.

### 2.4 XSS Testing

| ID | Skenario / Payload | Hasil | Status |
| --- | --- | --- | --- |
| T4.0 | Header keamanan respons halaman | CSP aktif, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff` | ✅ Lulus |
| T4.1 | `<script>alert(1)</script>` pada `?q=` | Ter-escape menjadi `&lt;script&gt;...`; tag mentah tidak ada | ✅ Lulus |
| T4.2 | `"><img src=x onerror=alert(1)>` | Tidak menjadi elemen HTML; tanda kutip ter-escape | ✅ Lulus |

**Analisis:** React meng-escape seluruh output dan tidak ada `dangerouslySetInnerHTML`. Nilai filter juga dibatasi panjangnya. CSP build produksi:
```
default-src 'self'; script-src 'self' 'unsafe-inline'; frame-ancestors 'none'; ...
```
`'unsafe-inline'` masih diperlukan untuk hydration Next.js dan sudah didokumentasikan sebagai batasan (lihat F-03).

### 2.5 CSRF Testing

| ID | Skenario | Hasil | Status |
| --- | --- | --- | --- |
| T5.1 | `POST /api/auth/login` tanpa token | HTTP 403 `csrf_invalid` | ✅ Lulus |
| T5.2 | `POST /api/cart` tanpa header `X-CSRF-Token` | HTTP 403 `csrf_invalid` | ✅ Lulus |
| T5.3 | Header token berbeda dari cookie | HTTP 403 `csrf_invalid` | ✅ Lulus |
| T5.4 | `Origin: http://evil.example` dengan token valid | HTTP 403 `csrf_origin_mismatch` | ✅ Lulus |
| T5.5 | Permintaan sah dengan token benar | HTTP 200 (tidak diblokir) | ✅ Lulus |

**Analisis:** pola **double-submit cookie** (`cr_csrf` + header) dilengkapi pengikatan token ke sesi (`sessions.csrf_token`) dan pemeriksaan `Origin` terhadap `Host`. Token dari sesi lain ditolak. Semua mutasi (`POST/PATCH/DELETE`) memanggil `assertCsrf`.

### 2.6 Session Security

| ID | Skenario | Hasil | Status |
| --- | --- | --- | --- |
| T6.1 | Sesi valid membaca identitas | HTTP 200, email admin benar | ✅ Lulus |
| T6.2 | Atribut cookie | `cr_session`: `HttpOnly`, `SameSite=Lax`, `Path=/`, `Max-Age=604800` (7 hari); `cr_csrf` dapat dibaca JS | ✅ Lulus |
| T6.3 | Token sesi diubah/dipalsukan | Tidak dikenali (`user=null`) | ✅ Lulus |
| T6.4 | Sesi kedaluwarsa (disisipkan dengan `expires_at` lampau) | Ditolak dan baris sesi dihapus otomatis | ✅ Lulus |
| T6.5 | Logout | HTTP 200; token lama tidak dikenali lagi dan cookie dihapus | ✅ Lulus |

**Analisis:** database hanya menyimpan **hash SHA-256** dari token sesi; token asli berada di cookie `HttpOnly`. Sesi kedaluwarsa dibersihkan saat diakses dan saat login baru. Logout mencabut sesi di server, bukan sekadar menghapus cookie di browser.

### 2.7 Audit Log Testing

| ID | Skenario | Hasil | Status |
| --- | --- | --- | --- |
| T7.1 | Halaman `/admin/audit` | Menampilkan label **Login gagal, Login berhasil, Logout** | ✅ Lulus |
| T7.2 | Pemeriksaan kebocoran data sensitif | Tidak ada password, hash, atau token sesi di halaman | ✅ Lulus |
| T7.3 | Query langsung `audit_logs` | `login_failure=8`, `login_success=4`, `logout=1` pada jendela uji | ✅ Lulus |

**Analisis:** aktivitas penting tercatat dengan aktor, aksi, hasil, IP, dan metadata yang disanitasi. Kunci metadata yang mengandung `password`, `token`, `secret`, `hash`, `authorization`, `cookie`, atau `session` dibuang sebelum disimpan. Audit log bersifat read-only dari UI admin.

### 2.8 Backup Testing

| ID | Skenario | Hasil | Status |
| --- | --- | --- | --- |
| T8.1 | Menjalankan backup dari panel admin | HTTP 200, contoh file `data/backups/countryroad-backup-20261215T042603.db` (274.432 byte) | ✅ Lulus |
| T8.2 | Simulasi restore dari file backup | `PRAGMA integrity_check = ok`; jumlah `users=4`, `products=16`, `orders=6` sama dengan database aktif | ✅ Lulus |
| T8.3 | Mengunduh file backup lewat browser | HTTP 404 (folder `data/` di luar `public/`) | ✅ Lulus |
| T8.4 | Jejak audit backup | Entri `backup_created` dibuat dan label “Backup dijalankan” tampil | ✅ Lulus |

**Analisis:** backup adalah **salinan file SQLite nyata** setelah `PRAGMA wal_checkpoint(TRUNCATE)`, bukan tombol dekoratif. Restore diuji ke file terpisah (`data/restore-test-*.db`) agar database aktif tidak terganggu. Prosedur restore manual tetap mengikuti README (hentikan server → cadangkan DB aktif → salin backup → hapus `-wal`/`-shm` → jalankan ulang).

---

## 3. Pemetaan ke Indikator Tugas

| Indikator tugas | Kasus uji | Bukti |
| --- | --- | --- |
| 1. Authentication | T1.1–T1.4 | 401 generik, 429 rate limit, cookie HttpOnly |
| 2. Authorization | T2.1–T2.5 | 307 redirect, layar “Akses ditolak”, 403 API |
| 3. SQL Injection | T3.1–T3.4 | 422/401, 200 tanpa error SQL |
| 4. XSS | T4.0–T4.2 | Entitas HTML, CSP, XFO |
| 5. CSRF | T5.1–T5.5 | 403 `csrf_invalid` / `csrf_origin_mismatch` |
| 6. Session Security | T6.1–T6.5 | Atribut cookie, token palsu/kedaluwarsa, logout |
| 7. Audit Log | T7.1–T7.3 | Label UI + baris `audit_logs` |
| 8. Backup | T8.1–T8.4 | File backup, `integrity_check`, 404 unduhan |

---

## 4. Cara Mengulang Pengujian

```powershell
# 1. Build produksi dan jalankan server
npm run build
npm start

# 2. Di terminal lain, jalankan seluruh pengujian
npm run test:security

# Opsional: arahkan ke alamat lain
$env:TEST_BASE_URL="http://localhost:3000"; npm run test:security
```

Hasil ringkas muncul di terminal; hasil lengkap ditulis ke `docs/security-test-results.json`.

---

## 5. Temuan dan Rekomendasi

Kredensial demo yang dipakai pada pengujian adalah `adminlog123` / `login123` (sesuai README dan tombol akun demo). Tidak ada temuan kritis atau tinggi.

| Kode | Tingkat | Temuan | Status / Rekomendasi |
| --- | --- | --- | --- |
| F-01 | Rendah | Kegagalan CSRF belum ditulis ke `audit_logs`, padahal label `csrf_failed` sudah tersedia dan README menyebutkannya. | Tambahkan `writeAudit({ action: "csrf_failed", ... })` di `assertCsrf` (dengan pembatasan laju agar tidak membanjiri log). |
| F-02 | Rendah (deployment) | `getClientIp` mempercayai `X-Forwarded-For` dari klien. Bila aplikasi diekspos langsung tanpa proxy tepercaya, penyerang dapat memalsukan IP untuk menghindari batas 20 kegagalan/IP (batas 5 per email tetap berlaku). | Percayai header tersebut hanya di belakang reverse proxy tepercaya, atau gunakan IP dari platform hosting. |
| F-03 | Diterima | CSP memakai `'unsafe-inline'` untuk script karena kebutuhan hydration Next.js. | Untuk produksi lanjutan, gunakan nonce berbasis middleware dan hapus `'unsafe-inline'`. |
| F-04 | Catatan desain | `GET /api/auth/me` mengembalikan HTTP 200 `{ "user": null }` saat tanpa sesi, bukan 401. | Tidak membocorkan data. Bila ingin lebih eksplisit, kembalikan 401 pada klien API. |

Tidak ada temuan yang memungkinkan bypass autentikasi, eskalasi hak akses, eksekusi SQL, eksekusi JavaScript, pemalsuan permintaan lintas situs, atau pembacaan file backup.

---

## 6. Daftar Tangkapan Layar yang Disarankan

Ambil tangkapan layar berikut sebagai lampiran laporan (semua dapat dilakukan di browser):

1. **Login gagal** — buka `/login`, masukkan password salah, tangkap pesan merah “Email/username atau password tidak valid.”
2. **Akses ditolak** — login sebagai `customer@countryroad.demo`, lalu buka `/admin`, tangkap layar “Akses ditolak”.
3. **SQL Injection** — buka `/login`, isi email `' OR '1'='1`, tangkap pesan validasi. Untuk bukti HTTP, buka DevTools → Network dan tunjukkan status 422.
4. **XSS** — buka `/menu?q=%3Cscript%3Ealert(1)%3C%2Fscript%3E`; payload tampil sebagai teks, bukan dialog. Tidak ada pop-up.
5. **CSRF** — login sebagai pelanggan, buka DevTools Console, jalankan:
   ```js
   await fetch("/api/cart", {
     method: "POST",
     headers: { "Content-Type": "application/json" },
     body: JSON.stringify({ productId: "x", quantity: 1 })
   }).then(async r => console.log(r.status, await r.json()));
   ```
   Tangkap hasil `403 csrf_invalid`.
6. **Session** — DevTools → Application → Cookies: tunjukkan `cr_session` ber-flag `HttpOnly` dan `SameSite=Lax`. Lalu logout dan buka `/profile`; tangkap pengalihan ke halaman login.
7. **Audit Log** — buka `/admin/audit`, tangkap entri “Login gagal”, “Login berhasil”, “Logout”, dan “Backup dijalankan”.
8. **Backup** — buka `/admin/backup`, jalankan backup, tangkap riwayat backup dan pesan sukses. (File fisik ada di `data/backups/`.)

> Bukti tambahan tanpa screenshot tersedia di `docs/security-test-results.json` (status, kode respons, dan nilai yang diperiksa untuk setiap kasus).
