# CLAUDE.md — Pintu masuk untuk AI

Proyek: **Jadwal Kerja Section** — widget jadwal shift karyawan (vanilla JS, tanpa build) untuk web Joomax. Data dari Google Sheet (CSV publik), konfigurasi lewat `demo.html` yang menghasilkan `js/jadwal-kerja.config.js`. Dipasang di GitHub Pages `designjoomax/home` (folder `Section/Jadwal Kerja/`) lewat jsDelivr.

## 1. Urutan baca (hemat token)

| Kebutuhan | Baca |
|---|---|
| Selalu | file ini, lalu `STATE.md` (kondisi terakhir, masalah, tugas) |
| Mengubah kode / struktur | `ARCHITECTURE.md` (peta kode, alur data, kontrak sheet, keputusan teknis) |
| Memahami tujuan / apakah fitur sudah ada | `PRD.md` (daftar fitur + status + keputusan produk) |
| Tanya "bagaimana cara pakai opsi X" | `README.md` (referensi config untuk pengguna) |
| Riwayat perubahan | `CHANGELOG.md` (jarang perlu) |

Jangan baca `js/jadwal-kerja.js` (~1000 baris, ~98 KB) dan `js/demo.js` (~700 baris, ~72 KB) utuh. Cari bagian lewat `grep -n "// ----" js/jadwal-kerja.js` (komentar header bagian) atau lewat peta di `ARCHITECTURE.md`, lalu `sed -n 'a,bp'`.

## 2. Aturan emas

1. **Jangan merusak fitur yang berjalan.** Semua fitur di `PRD.md` berstatus selesai dan sudah dites; ubah seperlunya, tes ulang (bagian 5).
2. **`js/jadwal-kerja.config.js` milik pengguna** (hasil unduhan demo). Jangan ditimpa, jangan diisi data contoh. Saat memberi zip baru, pertahankan isinya apa adanya.
3. **Tanpa build, tanpa dependensi.** Hanya file statis (`.js`, `.css`, `.html`). Jangan menambah bundler, framework, atau library CDN.
4. **Perubahan config selalu kompatibel mundur.** Opsi baru harus punya nilai bawaan di `DEFAULTS` (`js/jadwal-kerja.js`); demo melengkapi pengaturan tersimpan dengan `fill(DEF(), cfg)`.
5. **Tampilan memakai Shadow DOM.** CSS widget hanya di `css/jadwal-kerja.css`; CSS halaman demo di `css/demo.css`. Sebelum menambah nama class di CSS widget, cek tabrakan dengan class lama (popup paket memakai `.pn .pd .pp .pf` dst; sudah pernah bentrok).
6. **Jangan mengklaim hal yang belum diuji.** Tandai jelas apa yang diuji (headless Chromium) dan apa yang belum (perangkat sentuh nyata, sheet live, deploy GitHub).
7. **Dokumentasi ikut diperbarui** pada setiap perubahan (bagian 6).

## 3. Alur kerja standar

1. **Pulihkan kode.** Sandbox sering reset. Ambil zip terakhir yang dikirim ke pengguna (`/mnt/user-data/outputs/Jadwal_Kerja.zip`) atau zip yang diupload pengguna, ekstrak ke direktori kerja.
2. **Ubah kode** dengan patch kecil. Pola yang dipakai: skrip Python dengan fungsi `sub(s, old, new)` yang `assert s.count(old) == 1` sebelum mengganti.
3. **Cek sintaks:** `node --check js/jadwal-kerja.js && node --check js/demo.js`.
4. **Tes perilaku** di browser headless (bagian 5), termasuk fitur lama yang berdekatan.
5. **Perbarui dokumentasi** (bagian 6).
6. **Kirim:** `rm -f /mnt/user-data/outputs/Jadwal_Kerja.zip` lalu `zip -qr` dari folder induk `Jadwal Kerja`, lalu `present_files`. Hapus zip lama dulu: `zip` menambah ke arsip yang ada sehingga file lama ikut terbawa.
7. **Balas pengguna**: apa yang berubah, cara memakainya, dan hal yang perlu ia lakukan (upload ke GitHub, Ctrl+F5, cache jsDelivr).

## 4. Komunikasi dan preferensi pengguna

- Pengguna berbahasa Indonesia santai (menyapa "bro", memakai "lu/gw"). Balas dalam Bahasa Indonesia yang jelas dan ringkas, tanpa format berlebihan.
- Selalu kirim **file hasil** (zip) lewat `present_files` dan jelaskan perubahan serta langkah deploy. Pengguna menimpa file di folder `Jadwal Kerja` lalu upload ke GitHub.
- Pengguna sering memberi screenshot/video untuk menunjukkan masalah: lihat gambarnya (frame video lewat `ffmpeg`) sebelum menyimpulkan.
- Keputusan UI yang sudah ia tegaskan: tampilan jangan terlalu penuh (filter disembunyikan di balik tombol), pengaturan lewat **unduh file** bukan salin kode, ID/nama/jabatan bisa diatur dari demo. Detail di `PRD.md` bagian 5.
- Pengguna memakai Windows + Chrome + PowerShell, folder lokal `D:\Project\Joomax Company\Website\2027\home-main\Section\Jadwal Kerja`. Sheet berada di akun Google kerja, sedangkan percakapan ini di akun pribadi, jadi AI tidak bisa membuka sheet langsung (lihat jebakan di bawah).

## 5. Verifikasi

Playwright (Python) dan Chromium tersedia di sandbox. Skrip tes **tidak tersimpan** di repo; tulis ulang sesuai kebutuhan. Pola yang terbukti:

```python
from playwright.sync_api import sync_playwright
from datetime import datetime
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1000, 'height': 900})
    pg.route('**/pub*', lambda r: r.fulfill(status=200, content_type='text/csv',
             headers={'access-control-allow-origin': '*'}, body=open('sheet.csv', encoding='utf-8').read()))
    pg.clock.set_fixed_time(datetime(2026, 12, 21, 10, 30))        # tanggal tetap
    pg.goto('file:///.../Jadwal%20Kerja/index.html?jkdebug=1')
    pg.evaluate("JadwalKerja.init('#jadwal-kerja', {data:{source:'sheet', sheetUrl:'https://x.test/pub?gid=1&output=csv', fallbackToManual:false}})")
    # shadow root: document.querySelector('#jadwal-kerja').shadowRoot ; Playwright selector '#jadwal-kerja .idc' menembus shadow
```

- Pakai `viewport 390` + `is_mobile=True` untuk mode HP (`.cp`).
- Untuk fitur yang butuh klik pengguna sungguhan (salin clipboard) pakai `pg.click`, bukan `element.click()` via evaluate.
- Server lokal: `nohup python3 -m http.server PORT &` lalu simpan PID untuk `kill $PID`. **Jangan** `pkill -f "http.server"` dalam perintah yang sama (membunuh shell sendiri).
- Daftar cek regresi minimal: sumber data (`#jks` dengan `?jkdebug=1`), minggu/kalender, View All (Minggu/Hari/Timeline), filter divisi + tombol Filter, pin, popup paket (3 kartu, angka berputar), ID + salin, drag urutan, sembunyikan karyawan (`hiddenPeople`), demo (unduh config, roster + saklar, ID).

## 6. Memelihara dokumentasi

Satu sumber kebenaran per topik; jangan menyalin antar file.

| Perubahan | Perbarui |
|---|---|
| Selesai fitur / bug / tugas | `STATE.md` (+ `CHANGELOG.md`) |
| Fitur baru atau diubah | `PRD.md` (baris fitur + status), `README.md` (opsi config untuk pengguna), `CHANGELOG.md` |
| Struktur kode, alur data, kontrak sheet, keputusan teknis | `ARCHITECTURE.md` |
| Aturan kerja atau jebakan baru | file ini |

Naikkan `JadwalKerja.version` (di `window.JadwalKerja = {...}` pada akhir `js/jadwal-kerja.js`) dan catat di `CHANGELOG.md` saat merilis fitur; saat ini penanda masih `6` meski ada fitur sesudahnya (lihat `STATE.md`).

## 7. Jebakan yang sudah pernah terjadi

- **Sandbox reset** di tengah sesi; tes dan direktori kerja hilang. Selalu pulihkan dari zip terakhir.
- **Link publish Sheet lewat `web_fetch` adalah salinan lama** (bertanggal 7 Nov 2026) dan hanya bisa mengambil URL yang pengguna tulis di pesan. Jangan jadikan acuan data terbaru; minta pengguna mengunggah CSV, atau uji dengan replika CSV (`page.route`).
- **Link `pub?output=csv` tanpa `gid`** mengambil tab pertama sheet (tab piket), bukan tab jadwal. Gunakan `gid=575147739` atau isi `data.sheetGid`.
- **`file://` gagal mengambil sheet** (`Failed to fetch`) di komputer pengguna, sedangkan lewat `http://localhost:8000` berhasil. Penyebab pastinya belum dipastikan; gunakan server lokal untuk uji.
- **Escape di skrip patch:** isi regex JavaScript di dalam string Python non-raw perlu `\\d`/`\\{`; heredoc `<<'EOF'` tidak meng-escape apa pun. Satu bug nyata muncul karena `\\{day\\}` tertulis di file JS (ringkasan tampil `{day}` mentah). Periksa hasil patch di file.
- **Output `grep` menampilkan tanda kutip ter-escape** (`\"`); isi file sebenarnya memakai kutip biasa.
- **Class CSS bentrok** (`.pd`, `.pn` dipakai popup paket) pernah merusak tampilan popup. Jalankan pemeriksaan tabrakan class (bandingkan selector lama vs baru) saat menambah CSS.
- **Perintah gabungan panjang bisa time-out**; pecah menjadi beberapa panggilan.
