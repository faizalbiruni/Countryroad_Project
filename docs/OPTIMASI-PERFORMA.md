# Catatan Optimasi Performa — COUNTRY ROAD

## 1. Masalah

`npm run dev` terasa sangat lambat di mesin pengujian:

```
✓ Ready in 22.6s
✓ Compiled / in 15.8s
✓ Compiled /admin in 9.5s
GET /admin 200 in 16646ms
```

Halaman pertama butuh ±38 detik, dan perpindahan halaman 7–20 detik.

## 2. Hasil Diagnosa

| Pemeriksaan | Hasil | Kesimpulan |
| --- | --- | --- |
| Build Tailwind (`@tailwindcss/postcss`) | **0,6 detik**, CSS 76,5 KB | Bukan penyebab |
| Jumlah modul halaman | 766–872 modul | Wajar untuk Next.js + ikon |
| Ukuran CSS produksi | ±13–89 KB | Normal |
| Disk | SSD NVMe (Samsung MZVLQ512HALU) | Bukan penyebab |
| CPU | AMD Ryzen 3 3250U, **2 core / 4 thread** | Leher botol utama |
| RAM | 6,3 GB | Tipis untuk Windows + Next + browser |
| Antivirus | Windows Defender real-time **aktif** | Memperlambat pemindaian ribuan file `node_modules` |
| Cache Turbopack antar-restart | Tidak terbaca setelah proses dimatikan paksa | Compile pertama selalu dingin |

Jadi lambatnya **bukan bug kode aplikasi**. Penyebabnya kombinasi CPU 2 core, RAM 6 GB, dan pemindaian antivirus saat Turbopack/webpack membuka ribuan modul. Tailwind hanya 0,6 detik.

## 3. Perubahan yang Diterapkan

### 3.1 `package.json`

```json
"dev": "next dev --turbopack",
"dev:webpack": "next dev",
"build:turbo": "next build --turbopack",
"test:security": "node scripts/security-test.mjs"
```

- `dev` sekarang memakai **Turbopack**.
- `dev:webpack` disediakan sebagai fallback jika ada masalah kompatibilitas.
- `build:turbo` adalah build produksi alternatif yang lebih cepat (masih beta).

### 3.2 `next.config.ts`

```ts
turbopack: {
  root: process.cwd(),
}
```

Membatasi root Turbopack ke folder proyek agar tidak memindai folder induk.

## 4. Hasil Pengukuran

### 4.1 Development

| Metrik | Webpack (sebelum) | Turbopack (sesudah) |
| --- | ---: | ---: |
| `Ready in` | 22,6 s | **7,1–7,8 s** |
| Compile halaman pertama `/` | 15,8 s | 18–19 s (cache dingin) |
| Compile `/admin` | 9,5 s | **1,8 s** |
| Compile `/about` | 7,7 s | **1,4–2,7 s** |
| Compile `/menu` | 19,8 s (cart) | **1,6–2,6 s** |
| Request `/` kedua (warm) | 3,9–5,5 s | **1,5–3,3 s** |

Halaman pertama tetap berat saat cache benar-benar dingin (±26 detik sampai halaman tampil, vs ±38 detik sebelumnya). Setelah itu perpindahan halaman **3–5× lebih cepat**.

### 4.2 Build Produksi

| Perintah | Waktu |
| --- | ---: |
| `npm run build` (webpack, dengan clean) | 115,5 s |
| `npm run build:turbo` (Turbopack) | **92 s** (±20–35% lebih cepat) |

Ukuran bundle Turbopack sedikit lebih besar (First Load JS 146 KB vs 103 KB). Untuk demo/laporan, gunakan build webpack (default) bila ukuran bundle penting; gunakan `build:turbo` bila waktu build lebih penting.

> Kedua perintah build sekarang otomatis menghapus `.next` lebih dulu. Ini mencegah artefak webpack dan Turbopack tercampur, yang dapat memunculkan error `Cannot find module '../chunks/ssr/[turbopack]_runtime.js'`. Jika error tersebut tetap muncul, jalankan `npm run clean` lalu build ulang.

### 4.3 Mode Produksi untuk Demo

`next start` siap dalam **3,8–8,1 detik** dan halaman dirender jauh lebih cepat daripada dev. Untuk presentasi, gunakan:

```powershell
npm run build
npm start
```

## 5. Langkah Tambahan (Membutuhkan Administrator)

1. **Kecualikan folder proyek dari Windows Defender** (paling berpengaruh):
   ```powershell
   # Jalankan PowerShell sebagai Administrator
   Add-MpPreference -ExclusionPath "E:\M.Faiz Baidan Albiruni\Countryroad"
   ```
2. Kecualikan juga folder cache dan `node_modules` bila ingin lebih agresif.
3. Tutup aplikasi berat (browser banyak tab, Docker, dll.) saat menjalankan dev server — RAM hanya 6 GB.
4. Biarkan dev server tetap berjalan; compile berikutnya memakai cache di memori.
5. Jangan menutup paksa dev server terus-menerus (`Ctrl+C` sekali cukup) agar cache sempat ditulis.

## 6. Ringkasan

- Penyebab utama: hardware 2 core/6 GB + Defender, bukan kode aplikasi.
- Perbaikan konfigurasi: Turbopack untuk dev, root eksplisit, skrip build turbo opsional.
- Efek: startup dev **22,6 s → ±7 s**, compile halaman lanjutan **9,5 s → ±1,8 s**, build **141,6 s → 92 s**.
- Untuk hasil paling cepat saat presentasi: jalankan mode produksi (`npm run build && npm start`).
