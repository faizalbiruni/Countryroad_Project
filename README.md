# COUNTRY ROAD — Secure E-Commerce Coffee Shop

Aplikasi web kedai kopi **COUNTRY ROAD** dengan pemesanan online dan **ambil sendiri di gerai (self-pickup)**. Pembayaran **hanya QRIS di kasir** dan dicatat oleh admin — tidak ada payment gateway, pengiriman, atau penyimpanan data kartu/QR.

Proyek ini dibuat untuk kebutuhan akademik dan menerapkan delapan komponen keamanan: autentikasi, otorisasi, keamanan database, pencegahan SQL injection, pencegahan XSS, perlindungan CSRF, audit log, serta backup & recovery.

---

## 1. Ringkasan Fitur

### Pelanggan
- Registrasi, login, logout, ubah profil, dan ubah password.
- Melihat menu berdasarkan kategori, mencari menu, dan melihat detail produk beserta varian.
- Keranjang dengan validasi ketersediaan, harga, dan jumlah.
- Checkout self-pickup: pilih tanggal (0–14 hari ke depan) dan slot jam yang masih tersedia.
- Riwayat pesanan aktif & selesai, detail status, pembatalan mandiri selama status masih **Menunggu Konfirmasi**.
- Status pembayaran terpisah: **Belum Dibayar / Sudah Dibayar**.

### Admin
- Dashboard ringkasan pesanan, pendapatan hari ini, slot pickup, dan status backup.
- Kelola pesanan: filter, cari, ubah status sesuai alur yang sah, catat pembayaran QRIS.
- CRUD produk (termasuk unggah gambar tervalidasi) dan pengelolaan kategori.
- Daftar pelanggan beserta ringkasan pesanan (tanpa data sensitif).
- Audit log dengan filter dan paginasi.
- Backup database nyata + panduan restore.

### Alur Status Pesanan
```
pending → confirmed → preparing → ready → completed
   └──────────┴────────────┴─────────┴──→ cancelled
```
Pembayaran QRIS hanya dapat dicatat setelah pesanan berstatus `confirmed`, `preparing`, `ready`, atau `completed`, dan hanya sekali.

---

## 2. Teknologi

| Lapisan | Teknologi |
| --- | --- |
| Framework | Next.js 15.5 (App Router) + React 19 |
| Bahasa | TypeScript |
| Styling | Tailwind CSS v4, tema Rustic Vintage |
| Database | SQLite melalui `node:sqlite` bawaan Node.js |
| Validasi | Zod (dipakai di client dan server) |
| Ikon | lucide-react |
| Autentikasi | Sesi database + cookie HttpOnly |
| Hashing password | `scrypt` (Node.js `crypto`) |

Tidak ada dependency native, sehingga tidak perlu compiler C++ saat instalasi.

---

## 3. Menjalankan Proyek

### Prasyarat
- **Node.js 22.5+** (wajib, karena memakai `node:sqlite`). Proyek diuji pada Node 25.
- npm.

### Langkah
```bash
npm install
cp .env.example .env.local   # Windows: copy .env.example .env.local
npm run dev
```
Buka `http://localhost:3000`.

Database `data/countryroad.db` dibuat otomatis saat pertama kali diakses, termasuk skema dan data demo (akun, 16 produk, 4 kategori, contoh pesanan, slot pickup, audit log, dan riwayat backup).

### Perintah
```bash
npm run dev          # server pengembangan (Turbopack)
npm run dev:webpack  # fallback tanpa Turbopack
npm run clean        # hapus folder .next (mengatasi artefak build campuran)
npm run build        # build produksi (webpack, otomatis clean)
npm run build:turbo  # build produksi dengan Turbopack (lebih cepat, beta)
npm start            # jalankan hasil build
npm run typecheck    # pemeriksaan TypeScript
npm run test:security # uji keamanan otomatis (server harus sedang berjalan)
npm run db:reset     # hapus database lokal; seed ulang otomatis saat aplikasi dijalankan
```

### Akun Demo
| Peran | Username / Email | Password |
| --- | --- | --- |
| Admin | `adminlog123` (atau `admin@countryroad.demo`) | `login123` |
| Pelanggan | `customer@countryroad.demo` | `Customer#12345` |

Admin dapat login memakai username `adminlog123` atau email lamanya. Kredensial ini hanya untuk demo lokal. Ganti/hapus sebelum deployment nyata.

### Environment (opsional)
Salin `.env.example` menjadi `.env.local`.

| Variabel | Default | Keterangan |
| --- | --- | --- |
| `DATABASE_PATH` | `./data/countryroad.db` | Lokasi file SQLite |
| `SESSION_COOKIE_NAME` | `cr_session` | Nama cookie sesi |
| `SESSION_TTL_DAYS` | `7` | Masa berlaku sesi (1–30 hari) |
| `COOKIE_SECURE` | `false` di dev, `true` di produksi | Set `false` hanya untuk pengujian HTTP lokal |

Jangan pernah meng-commit `.env.local`.

### Tips performa di Windows
`next dev` memakai Turbopack agar compile halaman berikutnya jauh lebih cepat. Jika mesin terasa lambat saat compile pertama, lihat `docs/OPTIMASI-PERFORMA.md` — penyebab umumnya CPU/RAM terbatas dan Windows Defender yang memindai `node_modules`. Untuk presentasi, jalankan mode produksi:

```powershell
npm run build
npm start
```

---

## 4. Struktur Direktori

```
src/
  app/
    (site)/            Halaman publik & pelanggan
      page.tsx         Beranda
      about/           Tentang
      menu/            Daftar menu + detail produk
      login, register
      cart, checkout
      orders/          Riwayat + detail pesanan
      profile/         Profil & keamanan akun
    admin/             Panel admin (dilindungi layout)
      orders/, products/, categories/, customers/, audit/, backup/
    api/               Route handler backend
      auth/, cart/, orders/, pickup-slots/, profile/
      admin/           products, categories, orders, uploads, backup
  components/
    ui/                Design system (button, field, modal, badge, dll.)
    site/              Header, footer, kartu produk, form, timeline
    admin/             Shell admin, tabel aksi, form produk, backup
  lib/
    db.ts              Koneksi SQLite + helper prepared statement
    schema.ts          Skema tabel + CHECK constraint
    seed.ts            Data demo
    auth.ts            Sesi, role, CSRF
    password.ts        Hash & verifikasi scrypt
    validation.ts      Skema Zod untuk semua mutasi
    queries.ts         Query baca
    cart.ts, orders.ts Logika keranjang & pesanan di server
    order-status.ts    Transisi status yang sah
    audit.ts           Penulisan audit log + sanitasi metadata
    rate-limit.ts      Rate limit login & endpoint sensitif
    backup.ts          Backup file SQLite
    format.ts          Format IDR, tanggal, label status
    pickup.ts          Waktu Asia/Jakarta + slot pickup
scripts/
  reset-db.mjs         Reset database lokal
  clean-next.mjs       Hapus folder .next (build bersih)
  security-test.mjs    Uji keamanan otomatis (8 kategori)
data/                  Database & folder backup (gitignored)
public/uploads/        Gambar unggahan (gitignored)
docs/                  Dokumen hasil pengujian & catatan performa
```

---

## 5. Implementasi Keamanan

### 5.1 Autentikasi
- Password di-hash dengan **scrypt** + salt acak per pengguna (`lib/password.ts`). Password asli tidak pernah disimpan, ditampilkan, atau dicatat di log.
- Sesi disimpan di tabel `sessions`; yang disimpan hanya **hash SHA-256** dari token. Token asli dikirim ke browser melalui cookie `HttpOnly`, `SameSite=Lax`, `Secure` di produksi.
- Sesi kedaluwarsa otomatis (default 7 hari); sesi kedaluwarsa dibersihkan saat login.
- Login divalidasi server, pesan error tidak membocorkan apakah email terdaftar.
- Ganti password mencabut seluruh sesi lain milik pengguna.

### 5.2 Otorisasi
- Pemeriksaan role dilakukan **di server** pada setiap route handler melalui `requireUser`, `requireAdmin`, dan `requireCustomer`.
- Halaman admin dilindungi di `app/admin/layout.tsx`; pengguna non-admin mendapat layar "Akses ditolak".
- Data pelanggan diambil dengan filter `user_id` pada query, sehingga pelanggan tidak dapat membuka pesanan milik orang lain meskipun menebak nomor pesanan.
- Aksi admin (ubah status, catat pembayaran, kelola produk) selalu memeriksa role dan transisi yang sah di server.

### 5.3 Keamanan Database
- SQLite dengan `PRAGMA foreign_keys = ON`, `journal_mode = WAL`, dan `busy_timeout`.
- Integritas dijaga `CHECK` constraint untuk status, role, jumlah, harga, dan pembayaran.
- Akses data terpusat di `lib/db.ts`; tidak ada string SQL yang dibangun dari input pengguna tanpa placeholder.

### 5.4 Pencegahan SQL Injection
- Semua query memakai **prepared statement** dengan parameter `?`.
- Pola pencarian memakai `LIKE ? ESCAPE '\'` dengan escape karakter `%`, `_`, dan `\`.
- Input yang tidak dapat diparameterisasi (mis. batas paginasi) di-cast dan di-clamp ke angka.

### 5.5 Pencegahan XSS
- React meng-escape semua output; tidak ada `dangerouslySetInnerHTML`.
- Input divalidasi dan dibatasi panjangnya di server (Zod).
- URL gambar hanya menerima `https://` atau `/uploads/…`; unggahan diperiksa lewat **magic bytes** (JPG/PNG/WEBP/GIF). **SVG ditolak** karena dapat memuat script.
- Content-Security-Policy, `X-Content-Type-Options: nosniff`, dan `X-Frame-Options: DENY` dipasang di `next.config.ts`.
- Catatan: CSP menggunakan `'unsafe-inline'` untuk script karena kebutuhan hydration inline Next.js; untuk produksi lanjutan dapat ditingkatkan menjadi nonce berbasis middleware.

### 5.6 Perlindungan CSRF
- Pola **double-submit cookie**: cookie `cr_csrf` (dapat dibaca JS) + header `X-CSRF-Token`.
- Token juga **terikat pada sesi** (`sessions.csrf_token`), sehingga token dari sesi lain ditolak.
- Header `Origin` diverifikasi terhadap `Host`.
- Semua request perubahan data (`POST/PATCH/DELETE`) memanggil `assertCsrf`.

### 5.7 Audit Log
- Aktivitas penting dicatat: login sukses/gagal, logout, registrasi, perubahan profil/password, pembuatan pesanan, perubahan status, pencatatan pembayaran, pembatalan, CRUD produk/kategori, backup, upload ditolak, CSRF gagal, dan rate limit.
- Metadata disanitasi: kunci yang mengandung `password`, `token`, `secret`, `hash`, `authorization`, `cookie`, atau `session` dibuang.
- Audit log hanya dapat dibaca dari UI admin (read-only), dengan filter dan paginasi.

### 5.8 Backup & Recovery
- Backup nyata: `PRAGMA wal_checkpoint(TRUNCATE)` lalu menyalin file SQLite ke `data/backups/` dengan nama unik.
- Ukuran file diverifikasi; keberhasilan/gagal dicatat di `backup_records` dan audit log.
- Dibatasi 3 backup per jam per akun admin.
- File backup tidak dapat diunduh dari browser.
- Prosedur restore ada di halaman **Admin → Backup & Recovery** dan di bawah ini.

### 5.9 Rate Limiting
- Login: maksimal **5 kegagalan per email / 15 menit** dan **20 kegagalan per IP / 15 menit** (disimpan di database).
- Registrasi, pembuatan pesanan, upload, dan backup memakai limiter in-memory.
- Untuk deployment multi-instance, ganti limiter in-memory dengan Redis/Upstash.

---

## 6. Backup & Restore Manual

**Backup** dapat dijalankan dari panel admin. File tersimpan di `data/backups/`.

**Restore** (lakukan saat aplikasi berhenti):
1. Hentikan server aplikasi.
2. Cadangkan database aktif: salin `data/countryroad.db` ke lokasi aman.
3. Salin file backup yang dipilih menimpa database aktif:
   ```powershell
   Copy-Item data/backups/nama-file.db data/countryroad.db
   ```
4. Hapus `data/countryroad.db-wal` dan `data/countryroad.db-shm` bila ada.
5. Jalankan aplikasi kembali dan periksa login admin, menu, serta pesanan.
6. Catat pemulihan pada log operasional internal.

> Folder backup berisi data pribadi. Pada produksi gunakan storage terlindungi dan terenkripsi, serta jangan commit file `.db` ke repositori.

---

## 7. Pengujian Manual Singkat

Uji keamanan otomatis (33 kasus, 8 kategori) dapat dijalankan dengan:

```powershell
npm start
npm run test:security
```

Hasil lengkap ada di `docs/HASIL-PENGUJIAN-KEAMANAN.md` dan `docs/security-test-results.json`.

Langkah manual:

1. **Registrasi & login** — buat akun baru, pastikan password lemah ditolak dan email duplikat ditolak.
2. **Alur pelanggan** — tambah menu ke keranjang → checkout → pilih slot → buat pesanan → cek status awal `pending` & `unpaid`.
3. **Pembatalan** — batalkan pesanan saat masih `pending`; tombol hilang setelah dikonfirmasi admin.
4. **Alur admin** — login admin → konfirmasi → siapkan → siap diambil → catat QRIS → selesai.
5. **Otorisasi** — buka `/admin` dengan akun pelanggan (harus ditolak), dan buka `/orders/<nomor-milik-orang-lain>` (harus 404).
6. **CSRF** — kirim `POST /api/cart` tanpa header `X-CSRF-Token` (harus 403).
7. **Rate limit** — lakukan 6 login gagal berturut-turut (harus 429).
8. **Upload** — unggah file `.svg` atau file non-gambar (harus 415).
9. **Audit** — periksa halaman admin audit setelah aktivitas di atas.
10. **Backup** — jalankan backup, pastikan muncul di riwayat dan tidak tersedia tautan unduhan.

Contoh uji CSRF dengan curl:
```bash
curl -i -X POST http://localhost:3000/api/cart \
  -H "Content-Type: application/json" \
  -d "{\"productId\":\"x\",\"quantity\":1}"
```

---

## 8. Batasan Versi Demo

- Alamat gerai, jam operasional, kontak, dan sosial media masih **placeholder** dan perlu diisi pemilik.
- Tidak ada pengiriman, pembayaran online, atau pemrosesan QR di website.
- Pemulihan password mandiri belum tersedia.
- Gambar contoh memakai URL Unsplash dan dapat diganti melalui unggahan admin.
- Data seed adalah fiktif dan hanya untuk demonstrasi.

---

## 9. Lisensi & Catatan Akademik

Proyek ini disusun untuk keperluan pembelajaran. Seluruh merek, menu, harga, dan data pelanggan adalah contoh. Sebelum digunakan secara komersial, lakukan audit keamanan independen, gunakan HTTPS, ganti kredensial demo, dan pindahkan rate limiter ke penyimpanan terpusat.
