# Joomax Jadwal Kerja Section

Section jadwal kerja untuk web Joomax: jadwal per karyawan per minggu dengan shift berupa bar berwarna, daftar semua karyawan (Minggu / Hari / Timeline), tampilan HP khusus, kalender lompat tanggal, label Verified + popup paket, ID karyawan dengan tombol salin. Data dari **Google Sheet** (banyak bulan dalam satu tab) atau diisi manual. Tanpa build dan tanpa dependensi.

Dokumentasi lain: `CLAUDE.md` (pintu masuk AI), `STATE.md` (kondisi terakhir), `PRD.md` (fitur dan keputusan), `ARCHITECTURE.md` (struktur dan cara kerja), `CHANGELOG.md`.

## Mulai cepat

1. Jalankan server lokal di folder ini: `python -m http.server 8000`, lalu buka **`http://localhost:8000/demo.html`**. (Dibuka langsung dari `file://`, browser sering gagal mengambil Google Sheet.)
2. Atur lewat tab **Teks, Tampilan, Nama, Label, Paket, Shift, Data**, atau aktifkan **Edit via klik di preview** lalu klik elemen di preview untuk membuka pengaturannya (matikan untuk mencoba popup dan tombol seperti pengunjung). Preview bisa Penuh / Tablet / HP.
3. Klik **Unduh pengaturan (.js)** (atau **Unduh keduanya (.zip)** untuk pengaturan + `data/products.json`) lalu timpa `js/jadwal-kerja.config.js`. `index.html` tidak perlu diubah. Mau mengedit lagi: **Buka config** lalu pilih `jadwal-kerja.config.js`.
4. Upload folder ke GitHub (`Section/Jadwal Kerja/`).

## Pasang di web

```html
<div id="jadwal-kerja"></div>
<script src="https://cdn.jsdelivr.net/gh/designjoomax/home@main/Section/Jadwal%20Kerja/js/jadwal-kerja.js"></script>
<script src="https://cdn.jsdelivr.net/gh/designjoomax/home@main/Section/Jadwal%20Kerja/js/jadwal-kerja.config.js"></script>
<script>JadwalKerja.init('#jadwal-kerja', window.JADWAL_KERJA_CONFIG || {});</script>
<script src="https://fixsarts.github.io/checkout/fa-checkout.js" data-fa-base="/home/Section/Jadwal%20Kerja" defer></script>
```

- Pakai **jsDelivr** (link `github.com` atau `raw.githubusercontent.com` tidak bisa jadi script). Spasi di nama folder ditulis `%20`.
- CSS (`css/`) dan ikon (`assets/`) dimuat otomatis dari folder yang sama; lokasi CSS bisa diganti lewat `cssUrl`.
- Cache jsDelivr bertahan hingga ±12 jam. Setelah update: buka `https://purge.jsdelivr.net/gh/designjoomax/home@main/Section/Jadwal%20Kerja/js/jadwal-kerja.js` (ulangi untuk file lain), atau ganti `@main` menjadi `@<commit-hash>`.
- Shadow DOM: CSS web utama tidak bentrok. Alternatif tanpa JS: `<div data-jadwal-kerja data-config='{"texts":{"label":"Jadwal"}}'></div>`.
- Tag `fa-checkout` hanya perlu jika popup paket dipakai (lihat bagian Popup paket).

## Data Google Sheet

Satu tab (**Jadwal Kerja**) boleh berisi **beberapa bulan yang ditumpuk ke bawah** (bulan ini, bulan depan, dst). Tiap bulan = satu blok dengan:

- judul bulan (mis. `Desember`) dan/atau sel tanggal (mis. `Jumat, 04 Desember 2026`) untuk membaca bulan dan tahun (blok tanpa keduanya dihitung dari blok sebelumnya);
- header kolom `Nama` atau `Staff`, dan `Jabatan`;
- **baris angka 1 sampai 31** (posisi kolom = tanggal; satu dua sel yang salah angka masih terbaca tetapi memunculkan peringatan);
- satu baris per karyawan, isi sel = **simbol shift**;
- legenda: sel `Keterangan`, lalu simbol + nama shift di sebelahnya (mis. `☀` / `Shift Pagi`). Simbol dicocokkan lewat legenda, lalu `shifts[].symbol/aliases/label`. Simbol yang tidak dikenal tetap tampil abu-abu.

Footer, judul, dan catatan di sheet diabaikan; baris karyawan kosong yang masih bernomor dianggap slot cadangan (karyawan baru bisa diisi kapan saja). Nama harus sama di sheet, label, pin, ID, dan daftar sembunyi.

**Publish:** buka tab **Jadwal Kerja**, lalu *File, Share, Publish to web*, pilih tab itu (bukan "Entire document") dan format **CSV**, centang *Automatically republish*, salin link. Link yang benar memuat `gid=ANGKA`; link tanpa `gid` mengambil tab pertama. Alternatif: tempel link dasar di `data.sheetUrl` dan isi `data.sheetGid` (angka setelah `#gid=` di alamat sheet).

Jika data tidak sesuai, buka halaman dengan `?jkdebug=1`: muncul baris **Sumber data** (abu-abu = Google Sheet beserta bulan, jumlah karyawan, dan jumlah yang disembunyikan; oranye = salinan tersimpan atau data cadangan lengkap dengan alasan). Di Console: `JadwalKerjaStatus` dan `JadwalKerja.version`.

## Konfigurasi

Semua opsional; yang tidak ditulis memakai bawaan. Daftar lengkap dengan komentar ada di `DEFAULTS` pada `js/jadwal-kerja.js`; demo menghasilkan file config berisi **hanya selisih dari bawaan**.

### Tampilan umum

| Opsi | Bawaan | Keterangan |
|---|---|---|
| `texts` | | Semua teks antarmuka; token `{MMMM} {MMM} {YYYY}` di `title`; `dayNames` (mulai Minggu), `monthNames` |
| `theme` | | `font`, `fontUrl`, `text`, `muted`, `cardBg`, `border`, `accent`, `radius`, `shadow`, `maxWidth`, `barRadius`, `barHeight`, `barFont`, `viewAllBg`, `viewAllColor` |
| `weekStart` | `1` | `1` Senin, `0` Minggu |
| `dateFormat` | `'{DD} {MMM}'` | Token `{DD} {D} {MM} {MMM} {MMMM} {YYYY} {dddd}` |
| `showSearch` `showRole` `showViewAll` `showTodayButton` `highlightToday` | `true` | Saklar elemen |
| `rolePosition` | `'below'` | Jabatan `'below'` atau `'beside'` nama |
| `mergeSameShift` `uppercase` | `true` | Gabung shift berurutan; teks shift huruf besar |
| `compactLabelChars` | `6` | Label 1 hari lebih panjang dikecilkan (`99` = tidak pernah) |
| `showTime` | `false` | Tampilkan `shifts[].time` di dalam bar |
| `startWeek` | `'today'` | `'today'` atau `'first'` (minggu pertama data) |
| `defaultPerson` `rememberPerson` `urlParam` | `''` `true` `'nama'` | Karyawan awal; ingat pilihan terakhir; `halaman?nama=Fikri` |
| `data` | | `source` (`sheet`/`manual`), `sheetUrl`, `sheetGid`, `refreshMinutes` (15), `fallbackToManual`, `layout` (nama kolom), `period` (paksa bulan/tahun, hanya data 1 bulan), `manual`, `showStatus` |
| `shifts` | | Jenis shift: `key, symbol, label, aliases[], time, bg (solid/gradasi), color`. Array: tulis **seluruh daftar** bila diubah |
| `nameStyle` | | `default` dan `people[]`: `{ name, enabled, bg (solid/gradasi), animate, speed }` (gradasi berjalan; mati pada "kurangi gerakan") |

Data manual (`data.manual`): `{ month, year, people: [{ name, role, days: '✈☀☀…' }] }`, satu karakter per tanggal, `.` = kosong. Paling mudah lewat demo: sumber **Manual**, atau **Muat data dari Google Sheet ke tabel** lalu edit.

### Sembunyikan karyawan

`hiddenPeople: ['Nama persis di sheet', ...]` menyembunyikan karyawan dari **semua** tampilan (1 orang, View All, pencarian, filter, ringkasan). Nama dibandingkan tanpa membedakan huruf besar-kecil dan spasi ganda. Data di sheet tidak berubah; ID, label, dan pin tetap tersimpan sehingga muncul kembali saat ditampilkan lagi.

Cara termudah: demo, tab **Label**, kartu **Daftar karyawan dari sheet**, geser saklar di kiri nama (mati = disembunyikan). Tombol **Tampilkan semua** mengembalikan semuanya. Jumlah yang disembunyikan terlihat di baris `?jkdebug=1`. Jika semua disembunyikan, tampil "Data jadwal belum tersedia".

### Tampilan 1 orang

- **Baris info** di bawah jadwal: nama (+ badge), **ID**, jabatan. `infoOrder` (bawaan `['name','id','role']`) mengatur urutan; `sizes` mengatur ukuran huruf dalam px: `name` 22, `id` 16, `role` 14 untuk layar lebar, dan `nameCompact` 18, `idCompact` 16, `roleCompact` 14 untuk HP. Ikon salin ikut ukuran ID.
- **ID**: `ids: { 'Nama persis': 'JTI-LDR-002' }` (bawaan sudah berisi daftar ID; nilai kosong menyembunyikan). `idStyle: { enabled, color, labelColor, copy }`. Klik tombol salin: ikon jadi centang, balon "Tersalin", teks ID hijau sebentar. Teks: `texts.idLabel`, `copyId`, `copied`.
- Di demo (tab **Nama**): tabel ID per nama (nama dari sheet otomatis muncul), warna ID, dan kartu **Ukuran & urutan teks** (geser titik-titik atau pakai panah atas/bawah; di mode edit juga bisa digeser langsung di preview).
- **Kalender**: ikon kalender atau teks **Lihat Kalender**, lalu pilih hari, atau klik judul bulan lalu tahun. Tanggal di luar data dinonaktifkan; titik warna per tanggal menunjukkan shift orang itu. Panah untuk pindah hari, Esc menutup. `calendar: { enabled }`, `texts.viewCalendar`.

### Daftar semua karyawan (View All)

Tombol **View All** / **Collapse**. Tiga tampilan, dipilih lewat tombol di kiri atas (atau `list.view`: `'auto'` (tabel di layar lebar, per hari di HP), `'week'`, `'day'`, `'timeline'`; `list.viewSwitch` menampilkan tombolnya):

- **Minggu**: tabel semua karyawan; klik tanggal untuk memilih hari.
- **Hari**: pilih hari dari chip Sen sampai Min; di HP ketuk baris untuk membuka jadwal 7 hari orang itu (`list.clickName`: `'select'`, `'expand'`, `'none'`).
- **Timeline**: bar per jam; garis merah = sekarang. Muncul hanya jika `shifts[].time` terisi (`'07:00-15:00'`).
- **Tombol Filter** (`filters: { enabled, collapsed }`; `collapsed: false` menampilkan semuanya langsung): membuka chip **divisi** (`roleFilter: { enabled, mode: 'division'|'role', stripWords: ['Leader','Staff'] }`, divisi diambil dari kolom Jabatan), ringkasan "Hari ini: X masuk · Y OFF" (`summary.enabled`), dan chip **shift**. Angka di tombol = jumlah filter aktif.
- **Sedang bertugas**: titik hijau bila jam sekarang masuk jam shift (`live.enabled`, butuh `time`).
- **Bintang (pin)**: karyawan ditandai naik ke atas; tersimpan **di browser masing-masing pengunjung** (tidak tersinkron antar orang; `pin.enabled`).
- `list`: `startExpanded`, `height` (`'380px'`), `heightCompact` (`'none'`), `nameWidth`, `showRole`, `showBadges`, `showUnverified`, `badgeSize`, `barHeight`, `barFont`.
- `responsive: { breakpoint: 640 }`: lebar kartu di bawah ini = mode HP (agenda per hari, View All per hari).

### Label dan Get Verified (`badge`)

Ikon di samping nama; klik memunculkan teks (`trigger`: `'click'|'hover'|'always'|'none'`). Satu karyawan boleh punya beberapa label. Struktur: `types[]` (`id, icon, label`), `verifiedType`, `people[]` (`{ name, enabled, labels: ['verified', { id, label, icon, enabled }] }`; `enabled: false` pada label = disembunyikan tetapi tetap dihitung verified), `unverified` (`enabled, icon, label, button`). Yang tidak terdaftar dianggap belum verified: ikon non-verified + tombol **Get Verified**. `icon` boleh lokasi file, link, data URI, atau emoji; demo menyediakan **Upload**. Di demo, tab **Label**, geser titik-titik untuk mengubah urutan label dan saklar untuk menyembunyikan label.

**Animasi tombol Get Verified** (`badge.unverified.button.attention`): `{ enabled: true, style: 'mix', interval: 3, styles: [] }`. `style`: `mix` (bergantian), `random`, atau satu gaya: `pulse wiggle bounce shake shine tada flip heartbeat ripple`. `interval` dalam detik (minimal 1). Berhenti saat popup terbuka, tab tidak aktif, atau "kurangi gerakan".

### Popup paket (`verify`)

Kartu harga: thumb, harga normal dicoret, **harga promo dengan angka berputar**, benefit, tombol pilih.

| Opsi | Bawaan | Keterangan |
|---|---|---|
| `enabled` `title` `subtitle` (`{name}`) `popularText` `closeText` | | Teks dan saklar |
| `showNormalPrice` `normalPriceSize` | `true` `'18px'` | Harga coret dan ukurannya |
| `priceAnimation` | `{ enabled: true, interval: 3, duration: 1.2, stagger: 0.12 }` | Angka harga promo berputar tiap `interval` detik; `duration` lama putaran; `stagger` jeda antar kartu (detik) |
| `showThumb` `uppercaseName` `featureIcon` | | Thumb, nama paket HURUF BESAR, ikon benefit bawaan |
| `afterSelect` `selectedText` | `'message'` | `'message'` atau `'close'` setelah memilih |
| `plans[]` | | `id, name, color, popular, normalPrice, price, period, desc, thumb (plan, ocean, sunset, royal, mint, aurora, mono), thumbImage, icon, features[] (string atau {text, note, icon}), button, url ({name} {plan} {id}), product, package` |

Ikon benefit: `check check-circle dot arrow badge star sparkle shield crown bolt heart gem palette calendar layout wave user eye gift tag lock`, emoji, atau link gambar. Gambar thumb sendiri tampil dengan proporsi aslinya (rasio sama antar paket, ekspor 2x).

**Fixs.Arts Checkout**: tombol paket menjadi `<a data-fa-product data-fa-package>`; kliknya diteruskan otomatis ke `fa-checkout.js` (jika script ada; jika tidak, memakai `url` atau pesan terima kasih). Katalog harga: `data/products.json` (dibuat demo, tab **Paket**; `price` = harga promo, bilangan bulat). Config: `verify.checkout: { enabled, product, productName, siteName }`; ID produk/paket hanya huruf kecil, angka, `-` (maks. 40). `data-fa-base="/home/Section/Jadwal%20Kerja"` membuat checkout membaca katalog dari folder ini dan **memerlukan versi checkout yang mendukung path bertingkat** (lihat `ARCHITECTURE.md` bagian 7).

Dari script lain: `JadwalKerja.openVerify('Nama', { verify: { plans: [...] } })`; event `jadwalkerja:verify` (`e.detail.plan`, `e.detail.person`); callback `verify.onSelect`.

### Animasi

`animation: { enabled: true, speed: 1, stagger: 28 }` (speed 2 = dua kali lebih cepat; stagger = jeda antar baris, ms), `skeleton: true` (bayangan abu-abu saat memuat). Semua otomatis mati pada pengunjung yang memilih "kurangi gerakan".

## Masalah umum

| Masalah | Solusi |
|---|---|
| Data selalu lama / hanya satu bulan | Buka `?jkdebug=1` untuk melihat sumber dan alasan. Pastikan link memuat `gid` tab Jadwal Kerja (bukan tab pertama) dan jangan dibuka lewat `file://` (pakai `http://localhost:8000`) |
| "Data jadwal belum tersedia" | `sheetUrl` salah, tab belum dipublish, atau semua karyawan disembunyikan |
| Shift abu-abu | Simbol belum ada di legenda sheet atau `shifts` |
| Bulan salah | Pastikan judul bulan/tanggal di tiap blok; atau paksa `data.period` (hanya untuk data 1 bulan) |
| Karyawan baru tidak muncul | Isi nama **dan** jabatan atau jadwal; pastikan tidak ada di `hiddenPeople`; nama sama dengan label/ID |
| Timeline / "Sedang bertugas" tidak muncul | Isi `shifts[].time` (`07:00-15:00`) |
| Ikon label tidak muncul / tampilan polos | Folder `assets/` dan `css/` harus ikut diupload sejajar dengan `js/`; atau isi `cssUrl` / link ikon penuh |
| Tampilan tidak berubah setelah update | Cache jsDelivr (lihat Pasang di web) dan Ctrl+F5 |
| Checkout: "Alamat website tidak valid" | Repo `fixsarts/checkout` belum memakai versi yang mendukung path bertingkat |
