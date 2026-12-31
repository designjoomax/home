# CHANGELOG.md

Tidak ada riwayat git; entri disusun dari pekerjaan di percakapan pengembangan (urut dari terbaru). Format: Ditambah / Diubah / Diperbaiki. Penanda `JadwalKerja.version`: `4` (awal), `5` (tahap 5), `6` (tahap 8; belum dinaikkan untuk tahap 9–12). Tanggal hanya bila diketahui.

## Tahap 12 — Sembunyikan karyawan + dokumentasi handover (Des 2026)

- **Ditambah:** `hiddenPeople` (daftar nama yang disembunyikan dari semua tampilan). Saklar tampil/sembunyikan per nama di demo (tab Label, kartu "Daftar karyawan dari sheet"), tombol "Tampilkan semua", jumlah yang disembunyikan di baris `?jkdebug=1`. Event status kini membawa semua nama (termasuk yang disembunyikan) agar roster demo tetap lengkap.
- **Ditambah:** dokumentasi handover: `CLAUDE.md`, `STATE.md`, `PRD.md`, `ARCHITECTURE.md`, `CHANGELOG.md`; `README.md` ditulis ulang (ringkas, tanpa duplikasi, referensi config per topik).

## Tahap 11 — Info karyawan: ID, ukuran, urutan (Des 2026)

- **Ditambah:** baris **ID** di tampilan 1 orang (`ids`, `idStyle`) dengan tombol salin beranimasi (ikon → centang, balon "Tersalin", teks ID hijau), cadangan `execCommand` bila API clipboard ditolak; daftar ID bawaan dari Excel pengguna (21 ID). Editor ID di demo (tab Nama), klik ID di preview membuka kolom ID-nya.
- **Ditambah:** teks **Lihat Kalender** + ikon kalender di bawah navigasi minggu (tampilan 1 orang); layout footer dua baris di kanan.
- **Ditambah:** `sizes` (ukuran huruf nama/ID/jabatan, layar lebar dan HP; ikon salin ikut ukuran ID) dan `infoOrder` (urutan nama/ID/jabatan) dengan drag & drop di demo dan langsung di preview (mode edit); event `jadwalkerja:reorder`.

## Tahap 10 — Popup paket (Des 2026)

- **Ditambah:** angka harga promo **berputar** (odometer) berulang tiap `verify.priceAnimation.interval` detik (bawaan 3), dengan `duration` dan `stagger`; lebar kolom digit mengikuti angka akhir.
- **Diubah:** harga coret diperbesar dari 12px menjadi 18px bawaan (`verify.normalPriceSize`), garis coret lebih tebal.

## Tahap 9 — Filter dan roster demo (Des 2026)

- **Ditambah:** chip filter **divisi** di View All (`roleFilter`, divisi dari kolom Jabatan, kata "Leader"/"Staff" dibuang).
- **Ditambah:** demo mengikuti nama di sheet: kartu "Daftar karyawan dari sheet" (status Verified per orang, deteksi nama yang sudah tidak ada di sheet, segarkan/hapus), saran nama di kolom isian; widget menambah `inst.reload()` dan event status membawa `names`.
- **Diubah:** chip divisi, ringkasan, dan chip shift **disembunyikan di balik tombol Filter** (`filters.collapsed`, panel beranimasi, badge jumlah filter aktif, Reset filter) karena tampilan dinilai terlalu penuh.
- **Diperbaiki:** ringkasan menampilkan `{day}: {on} masuk · {off} OFF` mentah akibat kesalahan escape regex.

## Tahap 8 — Sumber data dan diagnostik (Des 2026)

- **Ditambah:** `?jkdebug=1` / `data.showStatus` (baris Sumber data), `window.JadwalKerjaStatus`, event `jadwalkerja:status`, pesan alasan gagal (termasuk saran localhost untuk `file://`); `JadwalKerja.version = 6`.
- **Ditambah:** `data.sheetGid`; deteksi "bukan tab jadwal" di widget dan di tombol "Muat data dari Google Sheet" demo.
- **Diubah:** pengambilan sheet menjadi GET sederhana tanpa header tambahan; parser menoleransi baris angka tanggal yang salah satu selnya keliru (+ peringatan), baris bernomor kosong = slot cadangan, simbol shift harus pendek, baris judul kolom mengakhiri blok. Menangani sheet 20 slot dengan slot kosong.
- **Diperbaiki:** tabrakan nama class `.pd`/`.pn` dengan popup paket (jadi `.sdot`/`.pinb`); tombol navigasi `‹` terlihat pudar dan teks rentang tanggal ikut bergaya tombol.
- **Diperbaiki:** kasus nyata blok Desember tidak terbaca karena sel E10 bernilai `1` (Januari tampil sebagai Desember).

## Tahap 7 — Multi-bulan, kalender, animasi Get Verified (Des 2026)

- **Ditambah:** parser **banyak bulan** dalam satu tab (blok tertumpuk, bulan/tahun dari judul + tanggal, legenda dicari di mana saja, header `Staff`), model data satu garis waktu lintas bulan, navigasi minggu lintas bulan.
- **Ditambah:** **kalender lompat tanggal** (hari/bulan/tahun, bottom sheet di HP, navigasi keyboard).
- **Ditambah:** animasi tombol **Get Verified** (`attention`: 9 gaya, `mix`/`random`, interval bisa diatur, mati saat popup/tab tidak aktif/"kurangi gerakan").

## Tahap 6 — Format file konfigurasi dan struktur folder

- **Diubah:** demo menghasilkan **file pengaturan** `js/jadwal-kerja.config.js` (`window.JADWAL_KERJA_CONFIG`, hanya selisih dari bawaan) menggantikan "salin kode"; tombol Unduh pengaturan / products.json / zip, **Buka config** untuk impor; `index.html` memuat file config. Bagian label: tombol Upload lebih jelas, drag & drop urutan label, saklar on/off per label (widget: `enabled:false` = disembunyikan tetap dihitung verified).
- **Diperbaiki:** tab menu kiri demo hilang saat klik "edit via preview" (scroll hanya di panel, kontainer `overflow: clip`).
- **Diubah:** struktur folder dirapikan: 4 file duplikat lama di root (`demo.css/.js`, `jadwal-kerja.css/.js`) dihapus; semua di bawah `css/ js/ data/ assets/`.

## Tahap 5 — Versi 5: HP, tampilan hari/timeline, animasi

- **Ditambah:** mode HP (`responsive.breakpoint`, agenda per hari, View All per hari dengan akordeon), pilihan tampilan Minggu/Hari/Timeline, ringkasan + chip filter shift, "Sedang bertugas", bintang (pin) per browser, animasi umum (masuk bertahap, geser minggu, FLIP, skeleton), `reduced-motion`. `JadwalKerja.version = 5`.

## Tahap 2–4 — Checkout dan lokasi `products.json`

- **Ditambah:** integrasi Fixs.Arts Checkout (tombol paket `data-fa-product`/`data-fa-package`, katalog `data/products.json`, jembatan klik dari Shadow DOM, kartu pengaturan di demo). Dikerjakan sebelum percakapan ini (dilaporkan pengguna).
- **Dicoba lalu dibatalkan:** memindahkan `products.json` ke dalam folder `Jadwal Kerja` ditolak checkout (base hanya satu segmen path).
- **Diubah (repo `fixsarts/checkout`, di luar proyek ini):** `js/catalog.js` menerima `data-fa-base` bertingkat (`/home/Section/Jadwal%20Kerja`); bundel dibangun ulang; hasil di `checkout-main.zip`. `index.html` memakai `data-fa-base` tersebut dan katalog dibaca dari `Jadwal Kerja/data/products.json`.

## Tahap 1 — Keadaan awal (sebelum percakapan ini)

Widget dengan data Google Sheet satu bulan, jadwal per minggu, View All tabel, nama berwarna/gradasi, label/badge Verified, popup paket, data manual, demo konfigurasi dengan tombol "Salin kode", `rememberPerson` dan `?nama=`.
