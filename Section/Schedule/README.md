# Joomax Schedule Section

Section jadwal **pakaian** dan **piket** yang realtime: otomatis mengikuti tanggal hari ini, bisa dilihat per minggu (Senin–Sabtu), datanya dari Google Sheet atau manual. Klik tombol pakaian untuk melihat **popup gambar** contoh pakaiannya.

## Pasang di web (cukup dua baris)

```html
<div id="joomax-schedule"></div>
<script src="https://cdn.jsdelivr.net/gh/designjoomax/home@main/Section/Schedule/schedule.js"></script>
```

Pengaturan (judul, warna, ukuran, jadwal, gambar popup, sumber data) dibaca **otomatis** dari `js/schedule.config.js` di repo, jadi tidak perlu kode panjang di tiap web. Satu pengaturan berlaku untuk semua web yang memanggil script ini.

- Link `.../Schedule/schedule.js` (di folder utama) hanyalah pintu masuk yang memuat `js/schedule.js`. Link langsung `.../Schedule/js/schedule.js` juga bisa dipakai.
- Pakai link **jsDelivr**. Link `github.com` / `raw.githubusercontent.com` tidak bisa dipakai sebagai script.
- Cache jsDelivr: setelah upload, perubahan bisa tertunda beberapa menit. Untuk langsung, ganti `@main` jadi `@<commit-hash>` atau purge cache di jsDelivr.
- Section memakai Shadow DOM, jadi CSS web utama tidak bentrok.
- Override per halaman (opsional): `<div id="joomax-schedule" data-config='{"title":"Jadwal Hari Ini"}'></div>`.
- Pemasangan manual lewat JS tetap bisa: `JoomaxSchedule.init('#el', { ... })`.

## Alur kerja

1. Buka `demo.html` (di folder Schedule), atur tampilan di tab **Umum, Tema, Jadwal, Gambar, Data**. Nyalakan **Edit via klik di preview** untuk langsung membuka pengaturan dengan mengklik judul, tabel, atau kartu di preview.
2. Klik **Unduh paket (.zip)**.
3. Ekstrak, lalu **timpa** ke folder `Section/Schedule` (file `js/schedule.config.js` dan folder `assets/img/`).
4. Upload ke GitHub. Semua web otomatis memakai pengaturan baru.

Tombol lain di demo: **Buka config** (muat `schedule.config.js` yang sudah ada untuk diedit lagi), **Unduh config (.js)** (hanya file pengaturan), dan **Reset**.

## Struktur folder

```
Schedule/
├── README.md
├── schedule.js              pintu masuk (memuat js/schedule.js)
├── index.html               contoh pemakaian (dua baris di atas)
├── demo.html                demo konfigurasi
├── css/
│   ├── schedule.css         tampilan section (boleh diedit)
│   └── demo.css             tampilan halaman demo
├── js/
│   ├── schedule.js          engine
│   ├── schedule.config.js   PENGATURAN (dibuat lewat demo.html)
│   └── demo.js              logika halaman demo
├── assets/
│   └── img/                 gambar popup pakaian (dari paket zip)
└── GoogleSheet/             versi mandiri untuk Google Sheet (Apps Script)
```

Jika sebelumnya file ada di folder utama, **hapus file lama**: `schedule.css`, `demo.css`, `demo.js`. (`schedule.js` di folder utama kini menjadi pintu masuk.)

## Popup gambar pakaian

Tombol pakaian yang punya gambar tampil dengan ikon gambar kecil (plus angka jika gambarnya lebih dari satu); saat diklik muncul popup berisi nama pakaian, tanggal hari itu, dan gambarnya. **Satu pakaian bisa punya banyak gambar**: popup menjadi slider dengan tombol ‹ ›, thumbnail, penghitung ("2 / 5"), keterangan per gambar, geser di HP, dan tombol panah keyboard.

- Atur di demo: tab **Jadwal** > aturan warna (mis. "Bebas Sopan") > **+ Upload gambar** (boleh pilih banyak file sekaligus). Gambar otomatis dikecilkan (maks. 1280px) dan diberi nama `assets/img/<nama-file>.jpg/png/svg`. Tiap gambar bisa diberi keterangan sendiri dan diurutkan dengan ▲ ▼.
- Di config, gambar ada pada aturan warna sebagai daftar `images`:
  ```js
  { match: 'Bebas Sopan', bg: '#a9c9a4', color: '#1f3d1b',
    caption: 'Kaos polos, celana panjang.',                 // keterangan umum (dipakai jika gambar tidak punya keterangan sendiri)
    images: ['assets/img/bebas-1.jpg',
             { src: 'assets/img/bebas-2.jpg', caption: 'Tampak samping' }] }
  ```
  Format lama satu gambar (`image: 'assets/img/x.jpg'`) tetap jalan, dan otomatis diubah jadi `images` saat dibuka di demo.
- Gambar yang sudah ada di folder bisa langsung ditulis lokasinya (**+ Isi lokasi manual**), tanpa upload ulang.
- Aturan warna dicocokkan lewat kata kunci pada teks pakaian, jadi satu daftar gambar berlaku untuk semua hari dengan pakaian yang sama.
- Tutup dengan tombol ×, klik di luar, atau tekan Esc. Jika satu gambar tidak ketemu, muncul pesan "Gambar belum tersedia" dan gambar lain tetap bisa dibuka.
- Teks popup: `imagePopup.title` (`{value}` = teks pakaian), `imagePopup.subtitle` (token tanggal), ikon kecil `imagePopup.showHint`; teks tombol di `labels.prevImage` / `labels.nextImage` / `labels.closeImage`.

## Ukuran

Lebar bawaan **900px** (sama dengan section Jadwal Kerja) dan huruf, tabel, kartu, serta tombol dibuat lebih besar. Atur lewat `theme.scale` (1 = bawaan, 1.15 = 15% lebih besar) dan `theme.maxWidth`. Dua-duanya ada di tab **Tema** pada demo.

## Format data (Google Sheet)

Baris pertama = nama kolom, satu baris = satu hari.

| Hari | Pakaian | Piket Sampah | Piket Toilet Lt. 2 | Piket Toilet Lt. 3 |
|---|---|---|---|---|
| Senin | PDH JOOMAX | Nabil | Wahidah | Zihan |
| Selasa | Bebas Sopan | Fikri | Alifa | Ayu |

Tab "Schedule" dipublikasikan sebagai CSV: **File > Share > Publish to web** > pilih tab **Schedule** > format **CSV**. Link bawaan di `data.sheetUrl` sudah memakai `gid=710934169` (tab Schedule). Nama kolom harus sama persis dengan `column` pada tiap jadwal. Penulisan hari tidak peka huruf besar/kecil dan tanda baca (`Jum'at` = `Jumat`).

## Konfigurasi

Semua opsi opsional; yang tidak ditulis memakai bawaan di `js/schedule.js`. Disimpan di `js/schedule.config.js` sebagai `window.SCHEDULE_CONFIG = { ... }`.

| Opsi | Bawaan | Keterangan |
|---|---|---|
| `title` | `'Schedule'` | Judul section |
| `showDate` / `dateFormat` | `true` / `'{DD}, {MMMM} {YYYY}'` | Tampil/sembunyikan tanggal; token `{DD} {D} {MM} {MMM} {MMMM} {YYYY} {dddd}` |
| `showNav`, `maxWeeksBack`, `maxWeeksAhead` | `true`, `0`, `8` | Navigasi minggu dan batasnya |
| `showDayDate`, `dayTabs` | `true`, `'auto'` | Tanggal kecil di bawah hari; tab pilih hari (`'auto'`, `true`, `false`) |
| `labels` | | `prevWeek`, `nextWeek`, `backToToday`, `closeImage`, `imageMissing`, `prevImage`, `nextImage` |
| `imagePopup` | | `title`, `subtitle`, `showHint` |
| `data` | | `source` (`'sheet'`/`'manual'`), `sheetUrl`, `refreshMinutes`, `fallbackToManual`, `dayColumn`, `days`, `manualRows` |
| `theme` | | `font`, `fontUrl`, `text`, `muted`, `cardBg`, `cardBorder`, `highlight`, `radius`, `maxWidth`, `shadow`, `scale` |
| `sections` | | Daftar jadwal (di bawah) |
| `cssUrl`, `cssText` | | CSS kustom (jarang perlu) |

**Jenis jadwal (`sections`)**

```js
{ type: 'table', label: 'Jadwal', title: 'Pakaian', column: 'Pakaian',          // tabel seminggu
  defaultStyle: { bg: '#e5e7eb', color: '#333' },
  rules: [ { match: 'PDH', bg: '#51677d', color: '#fff' },
           { match: 'Bebas Sopan', bg: '#a9c9a4', color: '#1f3d1b', images: ['assets/img/bebas-1.jpg', 'assets/img/bebas-2.jpg'], caption: '...' } ] }
{ type: 'duty', label: 'Piket', title: 'Sampah', column: 'Piket Sampah',        // kartu petugas
  style: { bg: '#51677d', color: '#fff' }, people: { Helmi: { bg: '#000', color: '#fff' } } }
```

`bg` boleh warna solid atau gradasi (`linear-gradient(90deg,#ffd9dc,#ffa9ad)`). Menambah jadwal baru: tambah kolom di sheet, lalu tambah satu item di `sections` (di demo: tombol **+ Tabel mingguan** / **+ Kartu piket**).

## Cara kerja tampilan

- Saat dibuka menampilkan hari ini; hari Minggu (tidak ada di data) menampilkan minggu depan.
- Tombol ‹ › pindah minggu, **Hari ini** kembali; klik nama hari untuk melihat petugas hari itu.
- Berganti otomatis lewat tengah malam. Data sheet di-refresh tiap 15 menit dan disimpan di cache browser sebagai cadangan.

## Pakai langsung di Google Sheet (mandiri, tanpa GitHub)

Section yang sama bisa tampil **di dalam spreadsheet** lewat menu. Semua file (script + CSS) ditanam di project Apps Script, jadi
**tidak perlu GitHub, jsDelivr, ataupun "Publish to web"**. Data dibaca langsung dari tab sheet.

**Pemasangan (sekali saja)**

1. Buka Google Sheet → **Extensions → Apps Script**.
2. Buat file-file berikut dan salin isinya dari folder `GoogleSheet/` (tipe file: `.gs` = Script, `.html` = HTML, nama tanpa ekstensi):

   | Nama di Apps Script | Isi dari | Tipe |
   |---|---|---|
   | `Code` | `Code.gs` (ganti isi bawaan) | Script |
   | `Config` | `Config.gs` | Script |
   | `Page` | `Page.html` | HTML |
   | `Styles` | `Styles.html` | HTML |
   | `Engine` | `Engine.html` | HTML |

3. (Opsional) Project Settings → centang *Show "appsscript.json" manifest file*, lalu isi dengan `appsscript.json`.
4. Di `Config.gs`, isi `SHEET_NAME` kalau datanya bukan di tab paling kiri.
5. Simpan, refresh Google Sheet → muncul menu **Joomax Schedule → Tampilkan Schedule**. Izinkan akses saat pertama kali.

Format tab data sama seperti di atas (baris 1 = nama kolom). Tampilan ikut berubah saat data di sheet berubah (refresh sesuai `data.refreshMinutes`) dan berganti hari otomatis.

**Mengubah warna / teks / jadwal**: atur di `demo.html`, salin kotak **Untuk Google Sheet (Apps Script)**, lalu tempel menggantikan `CONFIG` di `Config.gs`.
Mau ubah tampilan lebih jauh? Edit CSS di `Styles.html`.

**Sebagai halaman web (embed di website)**

1. Di `Config.gs`, isi `SPREADSHEET_ID` (bagian panjang di link sheet).
2. **Deploy → New deployment → Web app** → *Execute as: Me*, *Who has access: Anyone*.
3. Salin URL `/exec`, lalu embed:
   `<iframe src="URL_EXEC" style="width:100%;height:640px;border:0"></iframe>`

Catatan: setelah mengubah kode, buat **New version** pada deployment agar Web App ikut berubah.

**Kalau `schedule.js` / `schedule.css` diupdate:** `Engine.html` dan `Styles.html` adalah salinannya (dibungkus tag `<script>`). Salin ulang isinya agar versi Google Sheet ikut terbaru.

Catatan: di versi Google Sheet tidak ada folder `assets/`, jadi gambar popup pakaian harus memakai **link penuh** (`https://...`) pada `image`.

## Masalah umum

| Masalah | Solusi |
|---|---|
| Pengaturan baru tidak muncul di web | Cache jsDelivr: tunggu beberapa menit, atau pakai `@commit-hash` / purge cache |
| Tampil dengan pengaturan bawaan | `js/schedule.config.js` belum ikut diupload, atau salah folder (harus di `js/`) |
| Tampilan polos tanpa gaya | `css/schedule.css` tidak ikut diupload (harus di folder `css/` sejajar dengan `js/`) |
| Popup: "Gambar belum tersedia" | File di `assets/img/` belum diupload atau nama/lokasinya beda dengan isi `images` |
| Data tidak muncul | Link CSV salah / tab belum dipublikasikan; nama kolom tidak sama dengan `column` |
| Kartu piket menampilkan "-" | Nama kolom di config tidak sama dengan header sheet |
