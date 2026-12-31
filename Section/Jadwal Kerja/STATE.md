# STATE.md — Kondisi terakhir proyek

Diperbarui: 2026-12-31. Perbarui file ini di setiap akhir sesi. Sesi terakhir: menyiapkan dokumentasi handover, lalu (atas permintaan pengguna) menambah fitur **sembunyikan karyawan** (`hiddenPeople`). Tidak ada tugas aktif sesudahnya.

## 1. Ringkasan

- Semua fitur di `PRD.md` sudah dibuat dan lolos tes headless (Chromium, data sheet disimulasikan). Tidak ada pekerjaan setengah jadi di kode.
- Penanda versi kode `JadwalKerja.version = 6`. Fitur setelah versi 6 (filter divisi, tombol Filter, harga berputar, ID + salin, "Lihat Kalender", ukuran huruf + urutan baris, sembunyikan karyawan) belum menaikkan angka itu. Komentar baris pertama `js/jadwal-kerja.js` masih tertulis `v1` (usang, abaikan).
- Konfigurasi aktif pengguna: `js/jadwal-kerja.config.js` hanya berisi `badge.unverified.button.attention.style = "ripple"`. Selebihnya memakai nilai bawaan.
- Sheet sumber data: tab **Jadwal Kerja** (`gid=575147739`), berisi blok Desember 2026 (bulan ini) dan Januari 2027 (bulan depan), 20 slot karyawan (slot 19 dan 20 kosong, disiapkan untuk karyawan baru). Pengguna sudah memperbaiki sel tanggal E10 dan peringatan validasi data "Tidak valid" di sheet.

## 2. Verifikasi

| Sudah diuji (headless Chromium; desktop 1000px dan HP 390px) | Belum diuji / belum terkonfirmasi |
|---|---|
| Parser sheet pada CSV asli milik pengguna (2 bulan, 18 orang) dan replika (3 bulan, 20 slot, footer, legenda) | Sheet **live** terbaru (20 slot) dibaca dari link publish: hanya direplikasi; salinan yang bisa diambil AI usang |
| Navigasi minggu lintas bulan, kalender lompat tanggal, View All 3 tampilan, filter, pin, popup paket, ID + salin, drag urutan, demo (unduh, roster, ID) | Perangkat **sentuh nyata** (drag urutan/label, salin di HP, saklar sembunyikan karyawan di HP) |
| Salin clipboard (localhost dan `file://`); sembunyikan karyawan (widget: 1 orang, View All, pencarian, filter, semua disembunyikan; demo: saklar, tampilkan semua, ekspor) | Kesan visual kehalusan animasi (angka berputar, gerak Get Verified) oleh manusia |
| Pengambilan sheet gagal ditangani (cadangan + alasan di `#jks`) | Deploy GitHub Pages/jsDelivr versi terbaru |
| | Checkout memakai `data-fa-base` bertingkat (butuh patch `checkout-main` terpasang di `fixsarts/checkout`) |

## 3. Masalah dan keterbatasan yang diketahui

| # | Hal | Dampak / catatan |
|---|---|---|
| K1 | Dibuka dari `file://`, pengambilan sheet gagal (`Failed to fetch`) di komputer pengguna; lewat `http://localhost:8000` berhasil | Penyebab pasti belum dipastikan. Widget menampilkan alasan + saran (lihat `#jks`). Solusi cadangan yang pernah ditawarkan, belum dibuat: Cloudflare Worker sebagai proxy CORS |
| K2 | `shifts[].time` (jam shift) masih kosong | Tampilan **Timeline** dan titik "Sedang bertugas" otomatis tidak muncul sampai jam diisi (format `07:00-15:00`) |
| K3 | ID karyawan disimpan di `DEFAULTS.ids` di JS (publik di GitHub). Rizki Ramadhan tanpa ID. Septian Hari Nugroho, Ayu Lestari, dan sebagian lain ada di daftar ID tapi tidak ada di sheet | Baris ID tersembunyi bagi yang tidak punya ID; demo menandai ID "tidak ada di sheet". Kecocokan memakai nama persis (tidak peka huruf besar, spasi dirapikan) |
| K4 | Drag urutan hanya mengubah **urutan baris** (nama, ID, jabatan), bukan posisi bebas (x/y) | Posisi jabatan di samping nama memakai `rolePosition` yang sudah ada. Posisi bebas pernah ditawarkan, belum diminta |
| K5 | Bintang (pin) tersimpan di `localStorage` per browser/perangkat/alamat | Disengaja; tidak tersinkron antar pengguna (lihat `PRD.md`). Pin global untuk semua orang belum ada |
| K6 | Aturan format bersyarat "Bulan ini" di sheet memakai rentang `D10:AH28,AE45:AH62` dengan rumus yang membaca `$AA$6` | Kolom 28–31 blok Januari ikut menyala kuning saat tanggal hari ini 28–31. Pengguna belum mengonfirmasi memperbaikinya. Hanya kosmetik di sheet; tidak memengaruhi widget |
| K7 | Parser menganggap baris karyawan = ada nama dan (jabatan **atau** simbol shift) | Karyawan baru yang baru diisi namanya saja tidak muncul sampai jabatan/jadwal diisi |
| K8 | Header 1–31 di sheet yang salah satu selnya keliru masih terbaca (toleran), tetapi memunculkan peringatan | Peringatan di Console dan di pesan demo "Muat dari sheet" |
| K9 | `hiddenPeople` mencocokkan nama (huruf kecil, spasi rapi); jika semua disembunyikan tampil pesan umum "Data jadwal belum tersedia" | Nama di daftar sembunyi yang sudah tidak ada di sheet ditandai di roster demo dan bisa dibersihkan |

## 4. Tindakan yang menunggu pengguna (status tidak diketahui AI)

- Mengunggah `checkout-main.zip` hasil patch ke repo `fixsarts/checkout` (tanpa itu `data-fa-base="/home/Section/Jadwal%20Kerja"` ditolak: "Alamat website tidak valid"). Detail patch di `ARCHITECTURE.md` bagian 7.
- Menimpa `js/jadwal-kerja.js`, `css/jadwal-kerja.css`, dan file lain terbaru di GitHub; menghapus 4 file duplikat lama di root folder `Section/Jadwal Kerja/` (`demo.css`, `demo.js`, `jadwal-kerja.css`, `jadwal-kerja.js`); membersihkan cache jsDelivr (`purge.jsdelivr.net`).
- Mengisi jam shift (opsional, untuk Timeline dan "Sedang bertugas").

## 5. Tugas berikutnya

Tidak ada tugas aktif. Tunggu permintaan pengguna. Jika diminta lanjut, ide yang pernah diusulkan AI (**belum disetujui**, jangan dikerjakan tanpa diminta):

- Ekspor jadwal pribadi ke kalender HP (`.ics`; butuh `shifts[].time`).
- Penanda "jadwal berubah" sejak kunjungan terakhir.
- Mode TV/kiosk (`?kiosk=1`), rekap bulanan + peringatan jumlah minimum per shift.
- Apps Script di sheet untuk menyamakan simbol saat paste.
- Catatan cuti/izin lewat tab tambahan, PWA offline, pin global, posisi bebas elemen info, ID dari kolom sheet (bukan JS).
- Catatan: `rememberPerson` dan `?nama=` (tautan langsung) **sudah ada** sejak sebelum percakapan ini (lihat README).

## 6. Artefak di luar zip proyek

- `checkout-main.zip` (di folder keluaran): salinan repo `fixsarts/checkout` dengan patch validasi path. Dikerjakan di sini karena pengguna adalah pemilik repo itu.
- `Paket_Perbaikan_Spreadsheet.zip`: instruksi untuk Claude akun kerja memperbaiki validasi data sheet. **Sudah selesai** (pengguna melaporkan sheet diperbaiki); tidak diperlukan lagi.
