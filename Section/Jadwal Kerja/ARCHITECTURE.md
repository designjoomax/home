# ARCHITECTURE.md — Struktur dan cara kerja

## 1. Ringkasan teknis

Vanilla JS (ES2020), satu IIFE, tanpa build dan tanpa dependensi runtime. UI di **Shadow DOM** (CSS dimuat dari file). Satu global: `window.JadwalKerja`. Tidak ada server; data dari Google Sheet CSV publik diambil dengan `fetch` di browser.

## 2. Struktur folder

```
Jadwal Kerja/                 (repo: designjoomax/home → Section/Jadwal Kerja/)
├── CLAUDE.md STATE.md PRD.md ARCHITECTURE.md README.md CHANGELOG.md   dokumentasi
├── index.html                contoh pemakaian: memuat js, config, lalu init; tag fa-checkout
├── demo.html                 halaman konfigurasi (memuat css/demo.css, js/demo.js, js/jadwal-kerja.js)
├── css/jadwal-kerja.css      CSS widget (452 baris), dimuat ke dalam Shadow DOM
├── css/demo.css              CSS halaman demo
├── js/jadwal-kerja.js        widget (1017 baris, ~98 KB)
├── js/jadwal-kerja.config.js MILIK PENGGUNA: window.JADWAL_KERJA_CONFIG = { ...selisih dari bawaan }
├── js/demo.js                logika demo (700 baris, ~72 KB)
├── data/products.json        katalog harga untuk Fixs.Arts Checkout (dihasilkan demo)
└── assets/icon/*.png  assets/thumb/*.png   ikon label dan gambar kartu paket
```

Path aset dihitung otomatis dari lokasi `jadwal-kerja.js` (`document.currentScript.src` → `ROOT`); `cssUrl` dapat menimpanya. `cssText` memasukkan CSS langsung.

## 3. Kontrak data Google Sheet

Satu tab (**Jadwal Kerja**, `gid=575147739`) diterbitkan via *Publish to web → CSV*. Parser (`parseSheet`) **tidak bergantung pada posisi sel**; ia mencari:

| Elemen | Cara dikenali |
|---|---|
| Baris tanggal tiap bulan (blok) | Baris yang punya deretan sel `1,2,3…` sepanjang ≥ 28 sel (toleran: maksimal ~3 sel salah angka; selebihnya diberi peringatan). Posisi kolom = tanggal. Tiap baris seperti itu = satu blok bulan |
| Bulan dan tahun blok | Sel yang persis berisi nama bulan (mis. `Desember`) **dan/atau** teks tanggal `dd Bulan yyyy` (mis. `Jumat, 04 Desember 2026`) di antara akhir blok sebelumnya dan baris tanggal. Bila keduanya ada tapi berbeda bulan, dipilih tahun terdekat. Bila tidak ada, dihitung dari blok sebelumnya (Desember → Januari naik tahun) |
| Kolom nama / jabatan | Header `Nama` (`data.layout.nameColumn`), atau `Staff`/`Karyawan`/`Nama Staff`; jabatan = `Jabatan` (`roleColumn`). Cadangan: kolom B dan C |
| Baris karyawan | Setelah baris tanggal: baris dengan nama **dan** (jabatan atau simbol shift ≤ 4 karakter). Baris bernomor di kolom sebelum nama tetapi kosong = slot cadangan (dilewati). Berhenti setelah 3 baris non-karyawan beruntun atau saat bertemu baris judul kolom / blok berikutnya |
| Legenda simbol | Sel `Keterangan` (`legendColumn`) di mana saja; 16 baris di bawahnya: simbol di kolom itu (atau ±1), nama shift di kolom sebelahnya. Nama dipetakan ke shift lewat `shifts[].aliases` |
| Sel shift | `sym()` membersihkan variation selector (`U+FE0E/FE0F`) lalu dicocokkan ke legenda, lalu ke `shifts[].symbol/aliases` |

Format sheet saat ini (perkiraan, boleh bergeser): judul bulan di kolom B (baris 6), sel tanggal `AA6` (`=TODAY()`) dan untuk blok bulan depan `=EOMONTH(TODAY();0)+1`, header `No/Staff/Jabatan` (baris 8), huruf hari (9), angka 1–31 di `D10:AH10`, karyawan mulai baris 11, legenda di sekitar `AJ12:AK16`, footer (Contact us, dst) diabaikan. Nama karyawan dalam sheet adalah kunci pencocokan untuk label, pin, dan ID.

## 4. Alur data dan model internal

```
init(host, cfg) → merge(DEFAULTS, cfg) = C → mount Shadow DOM + CSS → load()
load(): fetch(sheetUrlOf(C.data)+'&t=…') → parseMatrix (CSV→baris) → parseSheet → {months[], legend, warnings}
        gagal → localStorage 'jk_<url>' (cache) → gagal → fromManual(C.data.manual) [jika fallbackToManual]
setData(d): unify(months) → data = {people[{name,role,days[]}], base, end, months[], legend}
        lalu hiddenPeople disaring: data.all = semua nama sheet, data.people = yang ditampilkan, data.hidden = selisihnya
        w0 = awal minggu(base), nW = jumlah minggu sampai end; setStatus() → #jks, event, window.JadwalKerjaStatus
update(): satu fungsi render (idempoten): view orang (grid/agenda) ATAU View All (week|day|time)
```

- **`days[]` diindeks dari tanggal `base`** (hari pertama bulan paling awal): satu garis waktu lintas bulan; `valAt(P,d)`, `inMonth(d)` (= dalam rentang data), `shiftOn(P,d)`.
- `resolve(symbol)` → objek shift (dari legenda → alias → simbol); simbol tak dikenal → shift "tak dikenal" (`unknownShift`).
- Bar shift: hari berurutan bershift sama digabung (`mergeSameShift`) di `barsHTML`.
- State UI di closure `init`: `wi` (minggu), `pi` (orang), `expanded`, `view`, `selDay`, `flt`/`rflt` (filter shift/divisi), `fopen` (panel filter), `openRow`, `cp` (mode sempit), `lq` (pencarian), `pins`, `animNext`.
- **Mode sempit** (`cp`): `ResizeObserver` pada host; lebar `.w` < `responsive.breakpoint` (640) → kelas `.cp` pada kartu; `view:'auto'` memilih `day` di HP, `week` di layar lebar.
- **Animasi**: `box.an` (aktif jika `animation.enabled` dan bukan `prefers-reduced-motion`), kelas sementara `a-in/a-l/a-r/a-dy` pada kontainer yang dirender; FLIP via WAAPI untuk baris (`snapRows` + `play`); kecepatan lewat `--jk-spd`.

## 5. Peta kode `js/jadwal-kerja.js` (cari dengan `grep -n "// ----"`)

Tingkat modul: `isObj`, `merge`, `strip`/`sym` (buang variation selector), `nk` (normalisasi nama: huruf kecil, spasi rapi), `fmt` (format tanggal), `parseTime`, `sheetUrlOf`, `parseMatrix` (CSV), `parseSheet`, `fromManual`, `unify`, **`DEFAULTS`** (semua opsi berkomentar), `mount`, `init`.

Di dalam `init` (urut dari atas): util tanggal; kerangka HTML (`BLK`/`ORDER` untuk urutan nama/ID/jabatan, `calRow`); status data; `resolve`/`cellsFor`/`barsHTML`/`headHTML`; label dan badge (`badgeHTML`, tooltip); `openGV` (popup paket: `planHTML`, `priceHTML` odometer, jembatan ke checkout); ID + salin (`renderId`, `copyText`); drag urutan mode edit; helper v5 (`divOf`, `isLive`, pin, `nameHTML`, `dayHTML`, `timelineHTML`, `tableHTML`, `toolbarHTML`, `renderList`); kalender (`openCal`, `goTo`); animasi (`snapRows`, `play`); `update`; `setStatus` dan `load`; pencarian dan saran; event; animasi Get Verified (`attnTick`); timer refresh; API.

CSS `css/jadwal-kerja.css`: bagian kartu/grid/bar/label/popup (awal), lalu blok bertanda `/* ===== ... ===== */` (v5: HP, tampilan hari, timeline, filter, kalender, animasi Get Verified, tombol Filter, ID, ukuran/urutan). Variabel CSS: `--jk-*` (tema), `--fs-*` (ukuran huruf), `--jk-spd/--jk-stg` (animasi), `--p0s` (harga coret), `--idc/--idl` (warna ID).

## 6. Konfigurasi

`C = merge(DEFAULTS, user)`: objek digabung rekursif, **array dan nilai primitif menggantikan seluruhnya**. Kunci tingkat atas (lihat `DEFAULTS` untuk nilai dan komentar):

`texts{33}` teks UI · `theme{15}` tema · `data{9}` (`source`, `sheetUrl`, `sheetGid`, `refreshMinutes`, `fallbackToManual`, `layout`, `period`, `manual`, `showStatus`) · `shifts[]` (`key,symbol,label,aliases,time,bg,color`) · `unknownShift` · `nameStyle{default,people}` · `badge{…}` (`types`, `people`, `unverified.button.attention`) · `verify{15}` (popup paket: `plans[]`, `checkout`, `priceAnimation`, `normalPriceSize`) · `list{13}` (View All) · `responsive` `summary` `filters{enabled,collapsed}` `live` `pin` `roleFilter` · `idStyle` `ids` `sizes` `infoOrder` `hiddenPeople` · `animation` `skeleton` `calendar` · navigasi: `startWeek` `defaultPerson` `rememberPerson` `urlParam` `showSearch` `showViewAll` `showTodayButton` `highlightToday` `weekStart` `dateFormat` · tampilan: `showRole` `rolePosition` `uppercase` `mergeSameShift` `showTime` `compactLabelChars` · `cssUrl` `cssText`.

File config pengguna dimuat sebagai `<script>` lebih dulu (`window.JADWAL_KERJA_CONFIG`) lalu `index.html` memanggil `JadwalKerja.init('#jadwal-kerja', window.JADWAL_KERJA_CONFIG || {})`. Auto-init alternatif: elemen `[data-jadwal-kerja]`.

## 7. Integrasi Fixs.Arts Checkout

- Tombol paket di popup dirender sebagai `<a data-fa-product data-fa-package>` (tanpa href, ID website, atau harga). Klik di Shadow DOM tidak terbaca skrip checkout (hanya mendeteksi klik di dokumen), maka widget membuat `<a hidden data-fa-product…>` di `document.body` dan mengkliknya (hanya bila skrip `fa-checkout` ada; jika tidak, memakai alur lama: URL atau pesan terima kasih). Event `jadwalkerja:verify` tetap dikirim sebelum itu.
- Harga dari `data/products.json` (`{version, currency:'IDR', siteName, products:{id:{name, packages:{id:{name, price(int)}}}}}`), dibuat demo (`buildProducts()` dari `verify.plans` + `verify.checkout`). ID produk/paket: huruf kecil, angka, `-`, maks. 40 karakter.
- `fa-checkout.js` membaca `<base>/data/products.json` dengan `base = origin + path pertama` (nama repo) secara bawaan; `data-fa-base` menimpanya. **Patch di repo checkout** (`js/catalog.js`, regex validasi `pathname`): dulu hanya `/nama` satu segmen; sekarang boleh bertingkat `/home/Section/Jadwal%20Kerja` (huruf, angka, `. _ -`, `%20`; segmen titik ditolak). Bundel `js/app.bundle.js`, `js/demo.bundle.js` dibangun ulang lewat `tools/build-demo.py`; komentar contoh ditambah di `fa-checkout.js`. Origin tetap harus ada di `config/sites.json` (`allowedOrigins`: `fixsarts.github.io`, `designjoomax.github.io`). Hasil patch ada di `checkout-main.zip` (di luar zip proyek).
- `index.html` memakai `data-fa-base="/home/Section/Jadwal%20Kerja"`, sehingga katalog dibaca dari `Jadwal Kerja/data/products.json`.

## 8. Demo (`demo.html` + `js/demo.js`)

- State `cfg` (disimpan di `localStorage` `jkDemoCfg4`, dilengkapi default baru lewat `fill(DEF(), cfg)`; `diff()` untuk ekspor ada di demo, bukan di widget); `DEF()` = klon `JadwalKerja.defaults`; helper input `inp/chk/sel/col/list` dengan atribut `data-p="path.ke.kunci"` dan `data-t` (tipe); satu handler `input` generik menulis ke `cfg` lewat `set()` (membuat objek perantara bila perlu) lalu `upd()`.
- `renderPanel()` membuat 7 tab (`tTeks, tTampilan, tNama, tLabel, tPaket, tShift, tData`) dari template string. `upd()` (debounce 250 ms) menginisialisasi ulang preview dari `pvCfg()` (gambar upload diganti data URI via `ASSETS`; `data.showStatus` dipaksa `true`).
- **Mode edit**: elemen widget bertanda `data-edit="path"`; klik di preview memanggil `focusPath(path)` (path khusus: `person:NAMA`, `id:NAMA`) yang berpindah tab dan memfokus input. Event dari widget: `jadwalkerja:status` (roster nama), `jadwalkerja:reorder` (urutan baris).
- **Ekspor**: `buildConfigFile()` = `window.JADWAL_KERJA_CONFIG = diff(DEFAULTS, cfg)`; `buildProducts()`; zip tanpa kompresi buatan sendiri (`makeZip`, CRC32) berisi `Jadwal Kerja/js/jadwal-kerja.config.js` dan `Jadwal Kerja/data/products.json`. **Impor**: `readConfig` membaca `JADWAL_KERJA_CONFIG`, JSON mentah, atau `JadwalKerja.init(…)` lama.
- Roster dari sheet: `spNames()` (dari event status, memakai `data.all` sehingga nama yang disembunyikan tetap terdaftar; disimpan `jkDemoSheetPeople`), kartu "Daftar karyawan dari sheet" (saklar tampil/sembunyikan → `cfg.hiddenPeople`, status Verified/Belum), tabel ID, "Muat data dari Google Sheet ke tabel" (`loadSheet`).
- `localStorage` demo: `jkDemoCfg4`, `jkDemoAssets`, `jkDemoSheetPeople`, `jkTab`, `jkEdit`.

## 9. API, event, penyimpanan widget

- `JadwalKerja.init(target, cfg)` → `{destroy, reload, openVerify, setEditMode, setExpanded, isExpanded, setView, getView, goTo, openCalendar}`; `JadwalKerja.{openVerify, defaults, parseMatrix, parseSheet, sheetUrl, icons, iconSvg, thumbs, version}`.
- Event (bubbles): `jadwalkerja:verify` (pilih paket), `:status` (sumber data + `names`), `:error` (`no-schedule`), `:reorder`. Global debug: `window.JadwalKerjaStatus`. URL: `?jkdebug` menampilkan baris sumber data.
- `localStorage`: `jk_person` (karyawan terakhir), `jk_pins` (bintang), `jk_<url sheet>` (salinan CSV terakhir).

## 10. Deploy

GitHub Pages dari repo `designjoomax/home`; produksi memuat dari jsDelivr `@main` (cache ±12 jam; `purge.jsdelivr.net` untuk membersihkan). Lokal: `python -m http.server 8000` di folder proyek, buka `http://localhost:8000/demo.html` (lihat K1 di `STATE.md` untuk `file://`).

## 11. Keputusan teknis dan alasan

| Keputusan | Alasan |
|---|---|
| Parser berbasis pencarian pola, bukan posisi sel | Sheet sering diedit (baris ditambah, blok bergeser) |
| Toleransi baris angka tanggal | Satu sel salah (E10 = 1) pernah membuat blok Desember hilang dan Januari tampil sebagai Desember |
| Legenda dari sheet mengalahkan simbol bawaan | Simbol baru (mis. ❅/𖤓) tidak perlu mengubah config |
| Semua bulan digabung ke satu garis waktu | Navigasi minggu dan kalender lintas bulan tanpa percabangan khusus |
| Fallback berlapis (sheet → salinan → manual) + status terlihat | Tampilan tidak kosong, tetapi data lama tidak boleh tersamar (`#jks`) |
| Config = selisih dari bawaan, file `.js` global | Ringkas, kompatibel mundur, ditempel tanpa mengubah HTML |
| Shadow DOM + kelas `.cp` berbasis lebar kartu (bukan media query viewport) | Widget bisa ditaruh di kolom sempit di halaman mana pun |
| Panel filter memakai `grid-template-rows 0fr→1fr` | Animasi tinggi mulus tanpa JS ukur tinggi |
| Odometer harga: kolom digit selebar angka akhir, `overflow-y: clip` | Tidak ada celah "Rp1 5.000"; digit lain boleh meluber horizontal saat berputar |
| Salin ID: API clipboard, cadangan `execCommand` | `file://` dan permission bisa menolak API clipboard |
| Urutan baris info = urutan DOM saat render (bukan CSS `order`) | Drag di mode edit cukup memindahkan node dan melaporkan urutan |
| Karyawan disembunyikan **setelah** `unify` (indeks `people` sudah final), bukan saat parsing | Pin, ID, label, dan indeks UI semuanya memakai `data.people`; `data.all` tetap tersedia untuk roster dan status |

## 12. Konvensi

Komentar dan teks UI Bahasa Indonesia; opsi baru wajib masuk `DEFAULTS` dengan komentar; nama class CSS baru dicek bentrok dengan class lama; elemen yang bisa diedit lewat preview diberi `data-edit`; jangan menaruh data pengguna di `DEFAULTS` selain `ids` (sudah disengaja).
