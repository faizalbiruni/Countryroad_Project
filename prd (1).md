# Product Requirements Document (PRD)

## COUNTRY ROAD — Secure E-Commerce Coffee Shop System

**Tagline:** *Take a Break, Enjoy the Journey.*  
**Dokumen:** Product Requirements Document  
**Status:** Draft kebutuhan produk  
**Versi:** 1.0  
**Tanggal:** 11 Desember 2026  
**Bahasa produk:** Bahasa Indonesia  
**Platform:** Website responsif, mobile-first  
**Jenis aplikasi:** Online coffee ordering dengan model self-pickup  
**Acuan akademik:** *TUGAS PROJECT KELOMPOK – Mata Kuliah Konsep Keamanan Informasi*, khususnya Tema Secure E-Commerce System dan komponen keamanan wajib.

---

## 1. Ringkasan Produk

COUNTRY ROAD adalah website pemesanan produk coffee shop secara online. Pelanggan dapat melihat menu, memilih varian minuman, memasukkan produk ke keranjang, memilih tanggal dan jam pengambilan, lalu mengirim pesanan. Pesanan diambil sendiri oleh pelanggan di gerai COUNTRY ROAD (*self-pickup*).

Admin mengelola katalog produk, kategori, pesanan, pelanggan, catatan aktivitas, dan informasi backup. Admin perlu mengonfirmasi pesanan sebelum pesanan diproses. Pembayaran dilakukan menggunakan QRIS secara langsung di kasir saat pelanggan datang mengambil pesanan. Website mencatat status pembayaran, tetapi tidak memproses pembayaran QRIS secara online dan tidak menyimpan data kartu atau kredensial pembayaran.

Proyek ini dikembangkan sebagai aplikasi e-commerce sederhana sekaligus media penerapan dan demonstrasi keamanan informasi. Rancangan harus memenuhi kebutuhan fungsional coffee shop dan mendukung delapan komponen keamanan yang diwajibkan dalam tugas mata kuliah.

## 2. Latar Belakang dan Masalah

Pemesanan langsung di gerai dapat membuat pelanggan harus menunggu untuk memilih menu dan menyampaikan pesanan. COUNTRY ROAD menyediakan jalur pemesanan melalui website agar pelanggan dapat memilih produk dan waktu pengambilan sebelum datang ke gerai.

Dari sisi operasional, admin memerlukan satu tempat untuk memantau pesanan dan memperbarui statusnya. Karena aplikasi menyimpan akun, informasi kontak, dan riwayat pesanan, sistem juga harus melindungi kerahasiaan, integritas, dan ketersediaan informasi.

## 3. Tujuan Produk

1. Menyediakan katalog produk COUNTRY ROAD yang dapat diakses melalui ponsel dan desktop.
2. Memungkinkan pelanggan yang sudah login melakukan pemesanan untuk diambil sendiri di gerai.
3. Memungkinkan pelanggan memilih tanggal dan slot waktu pengambilan.
4. Memungkinkan admin mengonfirmasi dan memperbarui status pesanan.
5. Mencatat status pembayaran QRIS yang dilakukan di kasir.
6. Menyediakan pengelolaan produk, kategori, pelanggan, dan aktivitas admin.
7. Menerapkan serta mendemonstrasikan delapan komponen keamanan informasi sesuai ketentuan tugas.
8. Menyediakan dokumentasi dan alur demonstrasi pengujian keamanan menggunakan data simulasi.

## 4. Sasaran dan Ukuran Keberhasilan

### 4.1 Sasaran

- Pelanggan dapat menemukan menu, menambahkan produk ke keranjang, dan menyelesaikan pemesanan tanpa bantuan admin.
- Pelanggan dapat melihat nomor pesanan, tanggal/jam pickup, status pesanan, dan status pembayaran.
- Admin dapat mengelola menu dan memproses pesanan melalui dashboard.
- Pengguna tidak dapat mengakses halaman atau data di luar hak aksesnya.
- Aktivitas keamanan dan perubahan penting dapat ditelusuri melalui audit log.
- Tim dapat menunjukkan bukti pengujian, perbaikan, dan pemulihan backup.

### 4.2 Indikator keberhasilan MVP

- Alur pelanggan dari registrasi/login sampai pesanan berhasil dapat didemonstrasikan.
- Alur admin dari menerima pesanan sampai menandai pesanan selesai dapat didemonstrasikan.
- Setiap delapan komponen keamanan memiliki implementasi dan bukti pengujian.
- Tampilan berjalan baik pada viewport ponsel dan desktop.
- Data contoh yang digunakan untuk demo tidak berisi data pribadi pengguna sungguhan.

## 5. Pengguna dan Hak Akses

Aplikasi memiliki dua role utama: **Customer** dan **Admin**. Pengunjung yang belum login boleh melihat halaman publik dan katalog, tetapi wajib membuat akun dan login untuk melakukan pemesanan.

### 5.1 Guest / Pengunjung

- Melihat beranda, informasi brand, dan katalog menu.
- Melihat detail produk.
- Membuka halaman registrasi dan login.
- Tidak dapat membuat pesanan atau melihat data akun/pesanan.

### 5.2 Customer / Pelanggan

- Registrasi, login, dan logout.
- Melihat dan mencari produk.
- Memilih opsi produk yang tersedia.
- Mengelola keranjang.
- Melakukan checkout dan memilih slot pickup.
- Melihat daftar dan detail pesanan miliknya sendiri.
- Membatalkan pesanan yang masih berstatus `Pending`.
- Melihat profil dan mengubah informasi profil yang diizinkan.
- Tidak dapat melihat, mengubah, atau membatalkan pesanan milik customer lain.
- Tidak dapat mengakses dashboard atau fungsi admin.

### 5.3 Admin

- Login dan logout melalui autentikasi yang sama dengan role Admin.
- Mengakses dashboard admin.
- Membuat, melihat, mengubah, dan menonaktifkan produk.
- Mengelola kategori dan opsi produk.
- Melihat daftar pelanggan dan detail yang diperlukan untuk operasional.
- Mengonfirmasi, memproses, dan memperbarui status pesanan.
- Mencatat pembayaran setelah QRIS dibayar langsung di kasir.
- Melihat audit log dan informasi riwayat backup.
- Tidak boleh mengubah atau menghapus audit log melalui antarmuka biasa.

**Ketentuan otorisasi:** pemeriksaan role dan kepemilikan data harus dilakukan di sisi server untuk setiap endpoint/aksi, bukan hanya dengan menyembunyikan tombol di antarmuka.

## 6. Ruang Lingkup Produk

### 6.1 Termasuk MVP

- Website publik dan katalog produk.
- Registrasi, login, logout, dan profil pelanggan.
- Dua role: Customer dan Admin.
- Kategori: Coffee, Non-Coffee, Pastry, dan Snacks/Food.
- Detail produk dan pilihan varian yang relevan.
- Keranjang belanja.
- Checkout dengan pilihan tanggal dan jam pickup.
- Konfirmasi pesanan oleh admin.
- Status pesanan dan status pembayaran.
- Pembatalan oleh customer selama status masih `Pending`.
- Dashboard admin.
- CRUD produk dan pengelolaan kategori.
- Pengelolaan pesanan dan pelanggan.
- Audit log.
- Informasi backup dan prosedur recovery.
- Penerapan dan pengujian delapan komponen keamanan.

### 6.2 Tidak termasuk MVP

- Pengiriman/delivery dan pelacakan kurir.
- Pemesanan dine-in atau reservasi meja.
- Pembayaran online atau integrasi payment gateway.
- Upload bukti transfer.
- Loyalty points, voucher kompleks, atau membership berjenjang.
- Multi-cabang dan multi-gerai.
- Aplikasi Android/iOS native.
- Integrasi WhatsApp atau email otomatis.
- Akuntansi dan penggajian.

## 7. Kebutuhan Fungsional

### FR-01 — Halaman Publik

- Menampilkan brand COUNTRY ROAD, tagline, informasi singkat, dan ajakan melihat menu.
- Menampilkan kategori menu utama.
- Menampilkan produk unggulan dan informasi operasional yang nantinya dapat dikonfigurasi.
- Menyediakan navigasi ke Home, Menu, About, Login, dan Register.
- Tidak menampilkan informasi internal, data pesanan, atau data pelanggan.

### FR-02 — Registrasi dan Autentikasi

- Customer dapat membuat akun menggunakan nama, email, nomor WhatsApp/telepon, dan password.
- Email digunakan sebagai identitas login dan harus unik. Apabila tim memilih nomor telepon sebagai identitas login, keputusan itu harus konsisten di seluruh aplikasi.
- Form login menerima kredensial yang valid dan menampilkan pesan kesalahan umum tanpa membocorkan apakah akun tertentu terdaftar.
- Password disimpan menggunakan password hashing yang sesuai praktik keamanan, bukan plaintext.
- Sistem menyediakan logout dan pengelolaan sesi.
- Sistem membatasi percobaan login berulang.
- UI menyediakan validasi, indikator kekuatan password (bila diimplementasikan), status loading, pesan gagal, dan pesan berhasil.

### FR-03 — Katalog, Pencarian, dan Detail Produk

Kategori awal:
- Coffee
- Non-Coffee
- Pastry
- Snacks / Makanan Ringan (contoh: French Fries)

Setiap produk dapat menampilkan nama, foto, deskripsi, kategori, harga, ketersediaan, dan pilihan varian jika relevan.

Pencarian dan filter kategori disediakan pada halaman menu. Input pencarian harus diproses secara aman di backend.

### FR-04 — Varian Produk

Pilihan varian yang didukung secara konseptual:
- **Size:** misalnya Regular dan Large.
- **Temperature:** Hot dan Iced, hanya untuk produk yang relevan.
- **Sugar Level:** Normal, Less Sugar, dan No Sugar, hanya untuk produk yang relevan.

Admin dapat menentukan varian mana yang berlaku pada suatu produk. Harga tambahan untuk size atau opsi tertentu dapat dikonfigurasi jika diperlukan. UI tidak boleh menampilkan opsi yang tidak relevan dengan produk.

### FR-05 — Keranjang

- Customer yang sudah login dapat menambahkan produk ke keranjang.
- Customer dapat mengubah kuantitas dan menghapus item.
- Keranjang menampilkan produk, pilihan varian, harga satuan, subtotal item, dan total sementara.
- Harga final harus dihitung ulang dan divalidasi oleh server saat checkout; jangan mempercayai nilai harga dari browser.
- Produk tidak tersedia atau nonaktif tidak dapat dipesan.

### FR-06 — Checkout dan Self-Pickup

- Checkout hanya dapat dilakukan oleh customer yang sudah login.
- Customer mengonfirmasi item, kuantitas, varian, jumlah pembayaran, nama/kontak, tanggal pickup, dan slot jam pickup.
- Model pemenuhan pesanan hanya **Self-Pickup / Ambil Sendiri di Gerai COUNTRY ROAD**.
- Customer wajib memilih tanggal dan jam pickup yang tersedia.
- Pilihan tanggal/jam berasal dari jadwal operasional yang dikonfigurasi sistem/admin.
- Sistem harus menolak slot yang sudah tidak tersedia atau telah lewat.
- Sistem harus mencegah pemesanan ganda yang melampaui kapasitas slot apabila fitur kapasitas slot diaktifkan.
- Informasi lokasi gerai dan jam operasional ditampilkan, tetapi detail final menunggu data pemilik proyek.
- Sebelum mengirim pesanan, customer melihat ringkasan dan mengonfirmasi pesanan.

### FR-07 — Pembayaran

- Metode pembayaran pada MVP adalah **QRIS di kasir saat pengambilan**.
- Website tidak memproses pembayaran QRIS secara online dan tidak meminta customer mengunggah bukti transfer.
- Pada saat pesanan dibuat, status pembayaran default adalah `Unpaid`.
- Setelah customer membayar QRIS di kasir, admin memperbarui status menjadi `Paid`.
- UI menampilkan metode pembayaran, status pembayaran, dan waktu pencatatan pembayaran bila tersedia.
- Hanya Admin yang berwenang mengubah status pembayaran.
- Perubahan status pembayaran harus tercatat pada audit log.

### FR-08 — Status dan Riwayat Pesanan

Status pesanan yang digunakan:
1. `Pending` — pesanan baru masuk dan menunggu konfirmasi admin.
2. `Confirmed` — pesanan telah diterima admin.
3. `Preparing` — pesanan sedang disiapkan.
4. `Ready for Pickup` — pesanan siap diambil.
5. `Completed` — pesanan telah diambil dan proses selesai.
6. `Cancelled` — pesanan dibatalkan.

Aturan:
- Admin mengonfirmasi pesanan sebelum proses persiapan.
- Customer hanya dapat membatalkan pesanan ketika masih `Pending`.
- Setelah status berubah dari `Pending`, pembatalan melalui customer tidak tersedia. Perubahan khusus oleh admin harus mengikuti kebijakan operasional dan dicatat.
- Customer hanya dapat melihat pesanan miliknya.
- Setiap perubahan status mencatat aktor dan waktu perubahan.

### FR-09 — Dashboard Admin

Menampilkan ringkasan:
- Jumlah pesanan hari ini.
- Pesanan menunggu konfirmasi.
- Pesanan sedang disiapkan.
- Pesanan siap diambil.
- Pesanan selesai.
- Ringkasan nilai pesanan/penjualan berdasarkan data simulasi atau transaksi tercatat.

Dashboard juga menyediakan tautan cepat ke Orders, Products, Categories, Customers, Audit Log, dan Backup Overview.

### FR-10 — Product Management

- Admin dapat menambah produk.
- Admin dapat mengubah nama, deskripsi, kategori, harga, foto, ketersediaan, dan opsi varian.
- Admin dapat menonaktifkan produk yang tidak dijual.
- Admin dapat melihat daftar dan detail produk.
- Aksi tambah, ubah, dan nonaktifkan produk harus divalidasi dan dicatat.

### FR-11 — Category Management

- Admin dapat menambah, mengubah, dan menonaktifkan kategori.
- Kategori awal: Coffee, Non-Coffee, Pastry, Snacks.
- Kategori yang masih dipakai produk tidak boleh dihapus sembarangan; gunakan penonaktifan atau aturan relasi yang aman.

### FR-12 — Order Management

- Admin dapat melihat daftar pesanan, mencari berdasarkan nomor pesanan/nama, dan memfilter berdasarkan status/tanggal.
- Admin dapat membuka detail pesanan, termasuk customer, item, varian, total, pickup slot, dan status pembayaran.
- Admin dapat memperbarui status pesanan sesuai alur yang diizinkan.
- Admin dapat mencatat pembayaran QRIS di kasir.
- Setiap aksi penting dicatat dalam audit log.

### FR-13 — Customer Management

- Admin dapat melihat daftar pelanggan dan data yang diperlukan untuk pelayanan pesanan.
- Admin dapat membuka detail pelanggan dan riwayat pesanannya sesuai kebutuhan operasional.
- Password hash, token sesi, dan rahasia autentikasi tidak pernah ditampilkan.
- UI admin tidak menyediakan akses untuk membaca password pengguna.

### FR-14 — Audit Log dan Security Activity

- Menampilkan aktivitas login berhasil/gagal, logout, perubahan produk/kategori, perubahan status pesanan, perubahan status pembayaran, dan aktivitas admin penting.
- Setiap catatan memuat waktu, aktor, jenis aktivitas, objek yang terdampak, dan ringkasan hasil.
- Audit log bersifat read-only melalui UI normal.
- Password, token autentikasi, session ID, secret, dan data sensitif tidak boleh dicatat.
- Tersedia filter berdasarkan waktu, aktor, dan jenis aktivitas.

### FR-15 — Backup & Recovery Overview

- Dashboard admin dapat menampilkan status backup terakhir, waktu backup, hasil backup, dan catatan pemulihan (jika ada).
- Proses backup dan restore merupakan fungsi backend/infrastruktur, bukan sekadar tombol dekoratif.
- Restore harus melalui prosedur terkontrol dengan otorisasi yang kuat, pencatatan, dan konfirmasi eksplisit.
- Untuk MVP, UI dapat menampilkan informasi status backup dan riwayat simulasi; implementasi aktual wajib dijelaskan dalam dokumentasi teknis.

## 8. Aturan Bisnis

| ID | Aturan |
|---|---|
| BR-01 | Pengunjung boleh melihat katalog, tetapi harus login untuk membuat pesanan. |
| BR-02 | Hanya role Customer yang dapat membuat pesanan pelanggan. |
| BR-03 | Hanya role Admin yang dapat mengelola produk, kategori, pesanan, status pembayaran, dan audit log. |
| BR-04 | Model pengambilan adalah self-pickup; tidak ada pilihan delivery. |
| BR-05 | Customer wajib memilih tanggal dan slot waktu pickup yang tersedia. |
| BR-06 | Pesanan baru berstatus `Pending` setelah berhasil disimpan. |
| BR-07 | Admin harus mengonfirmasi pesanan sebelum status `Preparing`. |
| BR-08 | Customer hanya dapat membatalkan pesanan berstatus `Pending`. |
| BR-09 | Status pembayaran awal adalah `Unpaid`. |
| BR-10 | Pembayaran dilakukan melalui QRIS di kasir; Admin mencatat status `Paid` setelah pembayaran diterima. |
| BR-11 | Harga, subtotal, diskon (jika kelak ada), dan total dihitung/ divalidasi di server. |
| BR-12 | Customer hanya dapat mengakses data profil dan pesanan miliknya sendiri. |
| BR-13 | Setiap perubahan penting harus memiliki catatan audit. |
| BR-14 | Data contoh pada prototype dan pengujian adalah data dummy. |

## 9. Sitemap / Struktur Halaman

### 9.1 Area Publik dan Customer

1. Home
2. About COUNTRY ROAD
3. Menu / Product Catalog
4. Product Detail
5. Register
6. Login
7. Cart
8. Checkout — informasi pickup dan ringkasan pesanan
9. Order Success / Order Confirmation
10. My Orders
11. Order Detail / Order Tracking
12. Customer Profile

### 9.2 Area Admin

1. Admin Login (dapat menggunakan halaman login yang sama dengan pengalihan berdasarkan role)
2. Admin Dashboard
3. Orders List
4. Order Detail
5. Products List
6. Add Product
7. Edit Product
8. Categories Management
9. Customers List
10. Customer Detail
11. Audit Log / Security Activity
12. Backup & Recovery Overview

## 10. Persyaratan UI/UX dan Brand

### 10.1 Arah visual

- Tema: **Rustic Vintage**.
- Karakter: hangat, natural, akrab, sedikit klasik, tetapi tetap rapi dan modern.
- Tagline: **Take a Break, Enjoy the Journey.**
- Gunakan foto produk kopi, pastry, dan makanan ringan dengan pencahayaan hangat.
- Gunakan tekstur kertas/kraft atau grain secara halus; jangan sampai mengurangi keterbacaan.
- Gunakan ornamen garis, badge, atau ilustrasi yang terinspirasi perjalanan/jalan pedesaan secara hemat.

### 10.2 Konsep logo

Logo belum tersedia. Buat konsep logo sederhana berupa emblem/ikon yang menggabungkan cangkir kopi dan jalan berkelok menuju horizon. Gunakan wordmark serif “COUNTRY ROAD” dan tagline. Siapkan variasi horizontal, stacked, dan ikon kecil/favicon. Logo harus tetap terbaca dalam ukuran kecil dan satu warna.

### 10.3 Palet warna awal

Token berikut merupakan rekomendasi desain awal dan dapat disempurnakan pada design system:

| Token | Warna | Penggunaan |
|---|---|---|
| `color-cream` | `#F4EFE5` | Latar utama |
| `color-paper` | `#FFFCF6` | Card dan surface |
| `color-espresso` | `#3A2B24` | Teks utama / heading |
| `color-coffee` | `#795B45` | Aksen cokelat |
| `color-olive` | `#68704F` | Aksen brand / tombol sekunder |
| `color-terracotta` | `#B66C4E` | Aksen hangat |
| `color-border` | `#DED4C6` | Border dan divider |
| `color-success` | `#3F7654` | Status berhasil |
| `color-warning` | `#A66B2C` | Status menunggu |
| `color-danger` | `#A4473D` | Error dan pembatalan |

Pastikan kontras teks dan kontrol memadai. Warna status harus tetap dibedakan dengan label teks/icon, bukan warna saja.

### 10.4 Tipografi

- Display/heading: serif seperti **Playfair Display** atau alternatif serif sejenis.
- Body/UI: sans-serif seperti **Inter** atau **DM Sans**.
- Gunakan ukuran body yang nyaman di layar ponsel.
- Hindari terlalu banyak font dekoratif pada elemen form/dashboard.

### 10.5 Layout dan responsivitas

- Mobile-first; desain awal pada lebar sekitar 390 px.
- Adaptif ke tablet dan desktop.
- Navigasi mobile sederhana; gunakan bottom navigation atau menu yang sesuai.
- Dashboard admin desktop dapat menggunakan sidebar, sedangkan mobile memakai drawer/menu ringkas.
- Tabel admin pada mobile harus berubah menjadi card/list atau mendukung scroll yang jelas.
- Tombol utama dan input harus mudah disentuh.

### 10.6 Keadaan antarmuka yang wajib dirancang

- Default, hover, focus, active, disabled.
- Loading/skeleton.
- Empty state (keranjang kosong, belum ada pesanan, hasil pencarian kosong).
- Error dan success feedback.
- Form validation dan field helper text.
- Konfirmasi sebelum aksi berisiko.
- Pesanan berhasil dibuat.
- Pickup slot penuh/tidak tersedia.
- Produk habis/tidak aktif.
- Session expired dan perlu login kembali.
- Unauthorized/akses ditolak.
- Login gagal dan pembatasan percobaan login.
- Pembatalan pesanan berhasil/gagal.

## 11. Kebutuhan Keamanan Wajib

Bagian ini mengikuti delapan komponen yang diminta pada dokumen tugas mata kuliah. UI membantu memperlihatkan status dan umpan balik, tetapi keamanan sesungguhnya harus diterapkan pada backend/serverless functions dan database.

### SEC-01 — Authentication

- Login dan logout.
- Validasi kredensial.
- Password hashing dengan algoritma password hashing yang sesuai.
- Rate limiting/pembatasan percobaan login.
- Session management yang aman.
- Cookie sesi menggunakan konfigurasi aman jika autentikasi berbasis cookie digunakan.

### SEC-02 — Authorization

- Minimal dua role: Customer dan Admin.
- Hak akses berbeda untuk tiap role.
- Pemeriksaan role dilakukan di sisi server.
- Pemeriksaan kepemilikan data untuk order/customer dilakukan di sisi server.
- Akses tanpa izin ditolak dan tidak membocorkan data.

### SEC-03 — Database Security

- Gunakan prepared statement/parameterized query atau ORM yang aman.
- Validasi input di sisi server.
- Password tidak disimpan plaintext.
- Batasi data sensitif yang disimpan dan ditampilkan.
- Gunakan kredensial database dengan prinsip least privilege.
- Simpan secret dalam environment variables/secret manager, bukan source code.

### SEC-04 — SQL Injection Prevention

- Semua query yang menerima input menggunakan parameterisasi.
- Uji form login dan pencarian menu menggunakan payload pengujian yang aman pada lingkungan milik kelompok.
- Dokumentasikan perbedaan pola query rentan dan pola query yang aman tanpa mengekspos sistem pihak lain.

### SEC-05 — XSS Prevention

- Lakukan output encoding sesuai konteks.
- Validasi input pengguna di server.
- Hindari rendering HTML mentah dari input pengguna.
- Pertimbangkan Content Security Policy sebagai pertahanan tambahan.
- Uji kolom input yang relevan menggunakan payload XSS tidak berbahaya di lingkungan uji.

### SEC-06 — CSRF Protection

- Gunakan CSRF token untuk request perubahan data apabila arsitektur autentikasi menggunakan cookie/session yang rentan CSRF.
- Validasi token di server.
- Tolak request perubahan tanpa token valid.
- Terapkan SameSite cookie sebagai pertahanan tambahan, bukan pengganti semua kontrol CSRF.

### SEC-07 — Security Monitoring & Audit Log

- Catat login berhasil/gagal, logout, perubahan produk/kategori, perubahan status order, dan status pembayaran.
- Catat waktu, aktor, jenis aktivitas, objek, dan hasil.
- Jangan mencatat password, token, secret, atau session ID.
- Log penting harus dilindungi dari perubahan oleh user biasa dan tidak dapat diedit melalui UI normal.

### SEC-08 — Backup & Recovery

- Sediakan proses backup database yang dapat dijalankan dan didokumentasikan.
- Simpan backup pada lokasi yang terlindungi dengan akses terbatas.
- Gunakan enkripsi saat penyimpanan/transfer jika didukung oleh infrastruktur.
- Tetapkan retensi backup.
- Lakukan simulasi restore menggunakan data dummy.
- Catat waktu, hasil, dan pelaksana backup/restore.

### 11.9 Kontrol tambahan yang dianjurkan

- HTTPS/TLS pada deployment.
- Security headers.
- Pesan error aman dan tidak menampilkan stack trace/secret.
- Validasi dan sanitasi upload gambar produk, termasuk tipe dan ukuran file.
- Rate limiting untuk endpoint sensitif.
- Dependency update dan pemeriksaan secret.
- Backup dan restore diuji, bukan hanya diklaim tersedia.

## 12. CIA Triad dan Aset Informasi

| Prinsip | Aset / Risiko | Kontrol yang direncanakan |
|---|---|---|
| Confidentiality | Kredensial, profil pelanggan, riwayat order, dashboard admin | Hashing password, autentikasi, otorisasi server-side, pembatasan akses database |
| Integrity | Harga produk, detail order, status order, status pembayaran, audit log | Validasi server-side, parameterized query, pembatasan role, audit trail |
| Availability | Website, database, katalog, layanan pemesanan | Backup, recovery, error handling, pemantauan, rate limiting |

## 13. Model Data Awal / Entitas ERD

Skema berikut adalah rancangan konseptual untuk membantu pembuatan ERD. Kolom, tipe data, indeks, dan foreign key final ditentukan saat perancangan teknis.

| Entitas | Atribut penting (konseptual) |
|---|---|
| `users` | id, name, email, phone, password_hash, role, status, created_at |
| `categories` | id, name, slug, is_active |
| `products` | id, category_id, name, description, base_price, image_url, availability_status |
| `product_options` | id, product_id, option_type, option_name, price_delta, is_active |
| `orders` | id, order_number, user_id, pickup_date, pickup_time, order_status, subtotal, total, customer_note, created_at |
| `order_items` | id, order_id, product_id, product_name_snapshot, selected_options_snapshot, unit_price_snapshot, quantity, line_total |
| `payments` | id, order_id, method, payment_status, amount, paid_at, recorded_by |
| `audit_logs` | id, actor_user_id, action, target_type, target_id, result, created_at, safe_metadata |
| `backup_records` | id, backup_time, status, storage_reference, initiated_by, notes |

Catatan rancangan:
- `role` pada `users` dibatasi ke `customer` dan `admin` untuk MVP.
- Data order menyimpan snapshot nama produk, varian, dan harga saat transaksi agar perubahan katalog tidak mengubah riwayat lama.
- Status login gagal dapat dicatat di audit log atau tabel khusus `login_attempts`, tergantung implementasi rate limiter.
- Konfigurasi jam operasional dan kapasitas slot pickup dapat disimpan di tabel konfigurasi atau layanan terpisah. Detail jadwal belum ditentukan.
- Jangan menyimpan nomor kartu atau data rahasia pembayaran QRIS; pembayaran hanya dicatat sebagai status QRIS dibayar di kasir.

## 14. Persyaratan Non-Fungsional

- **Usability:** alur pemesanan sederhana, label jelas, dan minim langkah yang tidak diperlukan.
- **Responsive:** mobile-first dan dapat digunakan pada desktop.
- **Accessibility:** kontras warna, label form, fokus keyboard, ukuran target sentuh, dan pesan validasi jelas.
- **Performance:** gambar dioptimalkan dan halaman inti tidak memuat aset berlebihan.
- **Security:** kontrol pada Bagian 11 diterapkan di backend dan database.
- **Maintainability:** komponen UI konsisten dan tipe data TypeScript jelas.
- **Localization:** Bahasa Indonesia, format mata uang Rupiah (IDR), dan zona waktu operasional Asia/Jakarta.
- **Reliability:** validasi server-side, penanganan kegagalan yang aman, serta backup dan restore yang teruji.

## 15. Batasan Teknologi dan Deployment

- Bahasa implementasi yang direncanakan: **TypeScript**.
- Arsitektur deployment: **serverless**.
- Target hosting: **Netlify atau Vercel**; pilihan final belum ditentukan.
- Google Stitch digunakan hanya sebagai referensi desain UI/UX dan prototype, bukan sebagai backend/frontend produksi.
- Framework frontend, database provider, autentikasi, dan layanan penyimpanan gambar belum diputuskan. Rancangan UI harus netral terhadap pilihan vendor tersebut.
- Backend serverless functions tetap wajib menerapkan otorisasi, validasi, proteksi CSRF yang relevan, rate limiting, audit logging, dan akses database aman.
- Jangan menaruh secret atau kredensial database pada client-side bundle.

## 16. Acceptance Criteria

### Customer
- [ ] Guest dapat melihat katalog tetapi diarahkan login ketika ingin melakukan pemesanan.
- [ ] Customer dapat registrasi, login, dan logout.
- [ ] Customer dapat memilih kategori dan melihat detail produk.
- [ ] Customer dapat memilih varian yang relevan untuk produk.
- [ ] Customer dapat mengubah isi keranjang dan melihat total.
- [ ] Customer dapat memilih tanggal dan jam pickup yang tersedia.
- [ ] Customer dapat mengirim pesanan dan menerima nomor pesanan.
- [ ] Pesanan tampil dengan status awal `Pending` dan pembayaran `Unpaid`.
- [ ] Customer dapat melihat pesanan miliknya dan tidak dapat melihat pesanan orang lain.
- [ ] Customer hanya dapat membatalkan pesanan `Pending`.

### Admin
- [ ] Admin dapat login dan membuka dashboard.
- [ ] Admin dapat mengelola produk dan kategori.
- [ ] Admin dapat melihat pesanan dan detail pickup.
- [ ] Admin dapat mengubah status pesanan sesuai alur.
- [ ] Admin dapat mencatat pembayaran QRIS di kasir menjadi `Paid`.
- [ ] Admin dapat melihat daftar pelanggan tanpa melihat password/token.
- [ ] Admin dapat melihat audit log dan informasi backup.

### Security
- [ ] Password tersimpan dalam bentuk hash.
- [ ] Rate limiting login berfungsi.
- [ ] Otorisasi role dan kepemilikan data diperiksa di server.
- [ ] Query menggunakan parameterisasi/ORM aman.
- [ ] Uji SQL Injection pada login dan pencarian didokumentasikan.
- [ ] Output encoding dan pencegahan XSS diterapkan dan diuji.
- [ ] CSRF protection diterapkan sesuai pola autentikasi dan diuji.
- [ ] Aktivitas penting dicatat tanpa membocorkan secret.
- [ ] Backup dan restore diuji menggunakan data dummy.
- [ ] Pengujian ulang setelah perbaikan didokumentasikan.

## 17. Risiko, Asumsi, dan Hal yang Belum Diputuskan

| Item | Status / tindak lanjut |
|---|---|
| Logo | Belum ada; buat konsep emblem cangkir kopi + jalan menuju horizon dan wordmark COUNTRY ROAD. |
| Menu dan harga asli | Belum tersedia; gunakan data dummy yang diberi label contoh pada prototype. |
| Foto produk resmi | Belum tersedia; gunakan foto placeholder berkualitas dan konsisten. |
| Alamat gerai | Belum diberikan; gunakan placeholder, jangan mengarang alamat. |
| Jam operasional | Belum ditentukan; slot pickup di prototype diberi contoh dan ditandai sebagai data demo. |
| Kapasitas slot pickup | Belum ditentukan; tunjukkan state slot tersedia/tidak tersedia, kapasitas final menunggu keputusan. |
| Framework TypeScript | Belum diputuskan. |
| Database provider | Belum diputuskan. |
| Pilihan Netlify atau Vercel | Belum diputuskan. |
| Detail QRIS | Pembayaran dilakukan di kasir; tidak ada integrasi gateway pada MVP. |
| Kebijakan pembatalan | Customer hanya dapat membatalkan saat `Pending`; aturan refund tidak diperlukan pada MVP karena pembayaran dilakukan di kasir. |
| Kontak layanan pelanggan | Belum diberikan; gunakan placeholder. |

## 18. Rekomendasi Pembagian Tugas Kelompok

Sesuaikan dengan jumlah anggota (4–5 orang) sesuai dokumen tugas:

| Peran | Tanggung jawab |
|---|---|
| Project Leader | Koordinasi, integrasi, dan kesiapan demo |
| System Analyst | Analisis kebutuhan, use case, ERD, dan ancaman |
| Web Developer | Implementasi UI dan alur pemesanan menggunakan TypeScript |
| Security Engineer | Implementasi delapan komponen keamanan dan pengujian |
| Documentation & Tester | Test case, screenshot bukti, laporan, dan video demo |

Pada kelompok beranggotakan empat orang, dokumentasi dapat digabung dengan System Analyst.

## 19. Skenario Demo Produk

1. Pengunjung membuka halaman Home dan katalog.
2. Pengunjung mencoba checkout dan diarahkan untuk login.
3. Customer membuat akun dan login.
4. Customer memilih produk Coffee, Non-Coffee, Pastry, atau Snacks.
5. Customer memilih size/temperature/sugar level jika tersedia.
6. Customer mengelola keranjang dan memilih tanggal/jam pickup.
7. Customer mengirim pesanan dan melihat nomor pesanan dengan status `Pending` dan pembayaran `Unpaid`.
8. Admin login, melihat pesanan, lalu mengonfirmasi dan memperbarui status menjadi `Preparing`.
9. Admin mengubah status menjadi `Ready for Pickup`.
10. Customer datang ke gerai; pembayaran dilakukan menggunakan QRIS di kasir.
11. Admin mencatat status pembayaran `Paid` dan menandai pesanan `Completed` setelah pesanan diambil.
12. Kelompok menunjukkan audit log, skenario uji keamanan, dan simulasi backup/recovery.

## 20. Referensi Kebutuhan Akademik

PRD ini disusun dengan mengacu pada dokumen *TUGAS PROJECT KELOMPOK – Mata Kuliah Konsep Keamanan Informasi*:

- Halaman 1–2: tema Secure Web Application Development and Information Security Assessment, tujuan pembelajaran, dan tema Secure E-Commerce System.
- Halaman 2–4: delapan komponen keamanan wajib (Authentication, Authorization, Database Security, SQL Injection Prevention, XSS Prevention, CSRF Protection, Security Monitoring & Audit Log, Backup & Recovery).
- Halaman 4–6: tahapan analisis kebutuhan, perancangan, implementasi, pengujian, dan evaluasi.
- Halaman 6–8: dokumen yang dikumpulkan, pembagian tugas kelompok, rubrik, serta pertanyaan presentasi.
- Halaman 9: etika pengujian, penggunaan data simulasi, dan batasan pengujian hanya pada aplikasi sendiri/lingkungan berizin.

---

**Akhir dokumen PRD — COUNTRY ROAD**
