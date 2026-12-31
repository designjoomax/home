# PRD.md — Jadwal Kerja Section

Status fitur: ✅ selesai dan diuji (headless) · ⚠ selesai dengan catatan (lihat `STATE.md`).

## 1. Tujuan dan konteks

Menampilkan **jadwal shift karyawan Joomax** di web (GitHub Pages `designjoomax/home`) sebagai satu section yang rapi, cepat dibaca di HP, dan otomatis mengikuti **Google Sheet** yang dikelola admin. Pengelola mengatur tampilan dan teks lewat halaman `demo.html` tanpa menyentuh kode, lalu menempelkan satu file konfigurasi.

Pengguna akhir:
- **Karyawan/pengunjung**: melihat jadwal sendiri atau semua orang, mencari nama, melompat ke tanggal tertentu, menyalin ID, melihat paket Verified.
- **Admin/pengelola** (pemilik proyek): mengisi jadwal di Sheet, mengatur tampilan di `demo.html`, mengunggah ke GitHub.

## 2. Ruang lingkup

Di dalam: widget JS/CSS (Shadow DOM), halaman demo konfigurasi, parser Google Sheet CSV, integrasi tombol paket ke Fixs.Arts Checkout (`data/products.json`).
Di luar: backend/server, autentikasi, penyimpanan data di server, penulisan balik ke Sheet, build tool. Repo `fixsarts/checkout` adalah proyek terpisah (hanya satu patch dibuat di sini, lihat `ARCHITECTURE.md`).

## 3. Kebutuhan fungsional

| ID | Fitur | Isi singkat | Status |
|---|---|---|---|
| FR-1 | Jadwal 1 karyawan per minggu | 7 hari, bar shift berwarna (hari berurutan dengan shift sama digabung), hari ini disorot | ✅ |
| FR-2 | Sumber data Google Sheet | CSV publik satu tab, **banyak bulan** dalam satu tab (blok tertumpuk), legenda simbol dari sheet; cadangan salinan tersimpan lalu data manual di config | ✅ |
| FR-3 | Navigasi | Panah minggu lintas bulan, tombol Hari ini, **kalender lompat tanggal** (tahun/bulan/hari), pencarian nama dengan saran, `?nama=` dan ingat karyawan terakhir | ✅ |
| FR-4 | View All | Tampilan Minggu (tabel), Hari, Timeline; ringkasan "Hari ini: X masuk · Y OFF"; filter shift; filter divisi (dari kolom Jabatan); panel filter bisa disembunyikan di balik tombol Filter; bintang (pin) | ⚠ Timeline butuh jam shift (K2) |
| FR-5 | Responsif HP | Lebar kartu < `responsive.breakpoint` (640px): agenda per hari untuk 1 orang, View All per hari dengan akordeon 7 hari per orang | ✅ |
| FR-6 | Label/badge | Beberapa jenis label per karyawan, teks/ikon khusus, on/off per label, urutan; ikon Non Verified; tombol **Get Verified** dengan animasi menarik perhatian (9 gaya, interval bisa diatur) | ✅ |
| FR-7 | Popup paket Verified | Kartu paket (Basic/Premium/Platinum), harga promo dengan **angka berputar** (odometer, interval bisa diatur), harga coret berukuran besar, tombol menuju checkout Fixs.Arts | ✅ (checkout: lihat bagian 6) |
| FR-8 | Warna nama | Warna solid/gradasi/gradasi berjalan, per karyawan | ✅ |
| FR-9 | Info karyawan | Baris **ID** (warna bisa diatur) + tombol salin beranimasi; ukuran huruf nama/ID/jabatan (layar lebar dan HP); **urutan** baris nama/ID/jabatan bisa digeser | ⚠ hanya urutan, bukan posisi bebas (K4) |
| FR-10 | "Sedang bertugas" | Titik hijau jika jam sekarang dalam jam shift hari ini (shift lewat tengah malam didukung) | ⚠ butuh jam shift (K2) |
| FR-11 | Animasi umum | Masuk bertahap, geser ganti minggu, penanda hari meluncur, buka/tutup mulus, FLIP saat filter/cari/pin, skeleton loading; otomatis mati bila perangkat memilih "kurangi gerakan" | ✅ |
| FR-12 | Demo konfigurasi | `demo.html`: 7 tab pengaturan, preview langsung (Penuh/Tablet/HP), **mode edit via klik di preview**, unduh `jadwal-kerja.config.js` / `products.json` / zip, **Buka config** untuk melanjutkan edit, daftar karyawan dari sheet (status Verified, ID), unggah ikon | ✅ |
| FR-13 | Diagnostik data | `?jkdebug=1` menampilkan sumber data + alasan kegagalan; `JadwalKerjaStatus`; peringatan sel tanggal tidak berurutan | ✅ |
| FR-14 | Tema dan teks | Semua warna, font, radius, dan teks antarmuka (termasuk nama hari/bulan) dapat diganti lewat config | ✅ |
| FR-15 | Sembunyikan karyawan | `hiddenPeople`: karyawan tertentu tidak ditampilkan di semua tampilan; diatur lewat saklar on/off per nama di demo (tab Label); data sheet tidak berubah | ✅ |

## 4. Kebutuhan non-fungsional

- **Tanpa build, tanpa dependensi**: file statis, hanya Poppins dari Google Fonts (opsional lewat `theme.fontUrl`).
- **Terisolasi**: Shadow DOM, tidak mengganggu CSS halaman lain.
- **Ringan dan tahan gangguan**: jika sheet gagal, tampilan tetap muncul (salinan tersimpan atau data manual) dan alasannya terlihat lewat `?jkdebug=1`.
- **Aksesibilitas dasar**: tombol berlabel (`aria-label`), fokus keyboard (Enter/Spasi, panah, Esc), `prefers-reduced-motion`.
- **Kompatibel mundur**: opsi config lama tetap berfungsi; opsi baru selalu punya nilai bawaan.
- **Bahasa**: antarmuka Indonesia, seluruh teks dapat diganti.

## 5. Keputusan produk dan alasan

| Keputusan | Alasan (dari pengguna kecuali disebut lain) |
|---|---|
| Pengaturan disimpan sebagai **file** `js/jadwal-kerja.config.js` yang diunduh dari demo (bukan salin kode) | Pengguna ingin menyimpan hasil konfigurasi lalu menimpa file lama; `index.html` tidak perlu diubah lagi |
| Satu tab Sheet berisi **bulan ini + bulan depan**; blok tidak boleh diduplikasi | Cara admin mengisi jadwal ("Banner Jadwal 1 : Bulan Saat ini, Banner Jadwal 2 : Bulan Selanjutnya") |
| Bintang (pin) **hanya per browser** | Agar tampilan orang lain tidak berubah. Pengguna menanyakan apakah bintang tersinkron antar orang; dijelaskan bahwa hanya lokal dan tidak ada permintaan mengubahnya |
| Panel filter (divisi, ringkasan, chip shift) **tersembunyi** di balik tombol Filter | Pengguna: tampilan terlalu penuh |
| Filter divisi dibaca otomatis dari kolom Jabatan (buang "Leader"/"Staff") | Tidak perlu kolom divisi baru di sheet |
| Daftar ID karyawan **diedit lewat demo** dan bawaannya dari Excel pengguna | Pengguna ingin mengelola ID tanpa mengubah kode |
| Menyembunyikan karyawan lewat **saklar sederhana** di demo (bukan menghapus dari sheet) | Pengguna punya daftar nama dan ingin menyembunyikan karyawan tertentu dengan toggle on/off; data dan ID/label tetap utuh bila ditampilkan lagi |
| Hari di luar rentang data tidak ditampilkan/dinonaktifkan; "hari ini" di luar data memilih minggu terdekat | Mencegah tampilan kosong menyesatkan |
| Drag urutan baris (bukan posisi bebas) | Cukup untuk permintaan; posisi bebas rawan rusak di HP (AI menawarkan, pengguna belum meminta) |
| Animasi memakai `transform`/`opacity`, mati pada "kurangi gerakan" | Halus dan aman bagi pengunjung sensitif gerakan |
| Sheet berada di **akun kerja**; AI tidak mengakses langsung | Pengguna membawa file/screenshot, atau memakai Claude akun kerja untuk perbaikan sheet |

## 6. Integrasi eksternal

- **Google Sheet** (CSV publik): kontrak format di `ARCHITECTURE.md` bagian 3.
- **Fixs.Arts Checkout** (`https://fixsarts.github.io/checkout/fa-checkout.js`): tombol paket menjadi `<a data-fa-product data-fa-package>` tanpa harga/URL; harga dibaca dari `data/products.json` yang dibuat demo (tab Paket). Memakai `data-fa-base="/home/Section/Jadwal%20Kerja"` sehingga memerlukan patch path bertingkat di repo checkout (status deploy belum dikonfirmasi, `STATE.md` bagian 4).
- **jsDelivr** (`cdn.jsdelivr.net/gh/designjoomax/home@main/...`): cache hingga ~12 jam; bersihkan lewat `purge.jsdelivr.net` bila perlu.

## 7. Di luar cakupan / belum dilakukan

Pin global, ekspor `.ics`, mode kiosk, rekap bulanan, catatan cuti, PWA, proxy CORS, posisi bebas elemen, ID dari kolom sheet. Semua pernah diusulkan atau dibahas, tidak ada yang disetujui untuk dikerjakan (`STATE.md` bagian 5).
