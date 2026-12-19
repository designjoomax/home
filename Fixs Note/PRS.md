# PRS — Fixs Note

Versi 9.2.2 · 2026-12-19

## Spesifikasi
- Section note untuk berbagai website; tiap website punya isi dan config sendiri. Gratis, vanilla JS, tanpa backend/API key.
- Desain acuan: kartu "Reminders" minimalis (header gradasi, lembar krem menumpuk, checklist bulat, tombol Done dan +), berjajar dan bisa di-swipe.
- Pemilik mengisi teks, warna, dan pengaturan lewat `demo.html`. Semua pengaturan di `CONFIG` (`js/config.js`); fitur baru wajib punya entri config dan kontrol di demo.
- Isi pemilik: `notes.json` atau Google Sheets (baca saja). Lapisan pengunjung publik (tanpa login): tambah/edit/coret/hapus baris sendiri, gambar bebas, note baru, ajuan hapus note. Sekarang tersimpan di perangkat; jalur bersama = Firebase (belum tersambung).

## Struktur
| Berkas | Fungsi |
|---|---|
| `js/config.js` | nilai pengaturan |
| `js/schema.js` | definisi, default, batas, sanitasi pengaturan |
| `js/fixs-note-store.js` | adapter sumber (`inline`, `json`), normalisasi note |
| `js/fixs-note.js`, `css/fixs-note.css` | komponen `<fixs-note>` |
| `js/fixs-note-crowd.js` | lapisan pengunjung: `apply()` (satu aturan semua perubahan), penyimpanan lokal, ID anonim. Dimuat otomatis oleh `fixs-note.js`, tanpa tag skrip baru |
| `json/firestore.rules` | DRAFT aturan Firestore untuk mode firebase (belum diuji) |
| `js/preview.js` | jembatan index ⇄ demo (postMessage) |
| `js/demo.js`, `css/demo.css` | panel Isi dan Tampilan |
| `json/notes.json` | isi; contoh cadangan di `index.html` |

## Data note
`id, label, time ("now" = jam berjalan), title, color (palet), main/glow (warna khusus), body[] (- [ ], - [x], -, #, teks), tags[], pinned`.

## Cara kerja
Muat: config → schema → store → komponen. Demo mengambil isi awal dari preview, lalu jadi sumber acuan dan mengirim config + note ke iframe. Simpan lewat File System Access API (folder) ke dua berkas; fallback download.

## Fitur
3 gaya kartu (Lapis, Gradasi penuh, Minimal), 6 palet, mode terang/gelap, swipe/grid, tiga posisi, Selesai, tambah tugas pengunjung, editor isi, urut/sembunyikan, undo/redo, preset, preview perangkat, import/export.

- Klik note: pop-up `<dialog>` yang morph (posisi, ukuran, huruf) dari titik tengah note dan kembali ke sana; bisa pindah note (tombol, panah, geser).
- Progres checklist per kartu.
- Demo mode Edit: klik objek di preview membuka dan menyorot pengaturannya; mode Coba berperilaku seperti pengunjung.
- Config baru: `features.expand`, `features.popNav`, `features.progress`, `animation.popSpeed`, `animation.bounce`.

- Warna: kode #hex + pipet, gradasi tersimpan (`theme.custom`, `note.color` = id), warna teks global (`theme.text.*`) dan per note (`note.ink`), kontras otomatis WCAG (`theme.autoContrast`, `theme.contrast`; logika di `js/fixs-note-color.js`).
- Sudut: satu nilai atau per sisi (`layout.cornerLink`, `layout.radius`, `layout.corner.*`).

- Mode `toggle` (default): tombol ikon "Note" membuka/menutup section dengan animasi (`button.style/align/startOpen`, `text.open`).
- Ukuran: `layout.sizeMode` auto (skala dari lebar wadah, `layout.perView`) atau manual (`layout.scale`), plus `layout.maxWidth`. Semua dimensi kartu dikali variabel CSS `--k`.

- 8.0.0: jarak tombol (`button.gap`), angka tugas di tombol (`features.badge`), link `#note=id` (`features.deepLink`, alamat ikut berubah saat pop-up dibuka), jadwal tayang per note (`from`/`until`, `features.schedule`, diabaikan di mode Edit demo), sinkron Google Sheets (`sync.mode`, `sync.url`).
- Sheets: adapter `sheet` membaca CSV publik, kolom `id,title,label,time,color,tags,pinned,from,until,body` (alias Indonesia: judul, isi, tag, mulai, sampai, warna, jam, semat); isi baris dipisah ` | ` atau baris baru; link edit biasa diubah ke format gviz; salinan terakhir disimpan untuk offline; bila gagal dan ada atribut `src`, jatuh ke notes.json. Contoh: `json/contoh-sheet.csv`.

## Keputusan teknis
- Pop-up hanya menganimasikan transform/opacity, tanpa blur (skala seragam, tanpa hitung layout per frame).
- Teks dirender sebagai DOM node; data luar disaring; tidak ada eksekusi saat import.
- Pin = pribadi (localStorage `fixs-note:pins:*`), tidak mengubah note orang lain.
- Perubahan pengunjung disimpan di localStorage, tidak mengubah berkas.
- Pengunjung tidak login. Identitas = ID acak per perangkat (`fixs-note:uid`). "Baris milik sendiri" dicek lewat `by`. Admin = pemilik lewat panel demo (antrean ajuan hapus: Setujui/Tolak). Di mode lokal persetujuan hanya berlaku di browser itu; efek bersama baru ada setelah Firebase tersambung (admin via claim).
- Semua perubahan pengunjung berupa op (`addLine, editLine, strikeLine, delLine, addStroke, delStroke, clearStrokes, addNote, reqDelete, cancelReq, approve, reject, wipe`) lewat `FixsCrowd.apply`. Firebase nanti cukup mengganti penyimpanan; aturan yang sama harus ditulis ulang di Security Rules.
- Coretan disimpan sebagai titik 0-1000 (ikut ukuran kartu), maks 250 titik/coretan, 40/orang, 150/note. Hapus note utuh tidak langsung: hanya ajuan.
- Centang tugas tetap pribadi (localStorage), bukan data bersama.
- Sinkron nanti: `FixsNoteStore.register(nama, { load(host) })` + atribut `source`.

## Progres
- 1.0.0 komponen dasar · 2.0.0 config terpusat + panel · 3.0.0 desain kartu baru (6 bentuk sticky lama diganti 3 gaya), editor isi, simpan dua berkas.

- 4.0.0 pop-up morph, progres, klik-untuk-edit, ikon digambar CSS (tidak bergantung font). Diuji di Chromium.

- 5.0.0 animasi diringankan, warna & kontras, sudut per sisi. Urutan muat: config → schema → color → store → komponen.

- 6.0.0 ukuran otomatis/manual, tombol buka/tutup. Terpasang di website user lewat jsDelivr (repo designjoomax/home, `Widgets/Fixs Note/`).

- 7.0.0 warna tombol (`button.color`, `button.textColor`, kosong = otomatis). `?v=N` pada tag skrip diteruskan ke CSS untuk melewati cache browser.

- 8.0.0 fitur di atas. Diuji dengan CSV lokal; belum diuji ke Google Sheets sungguhan.

- 9.0.0 lapisan pengunjung (config grup "Pengunjung": `crowd.*`), tombol salin jadi ikon, antrean ajuan hapus di demo. Diuji di Chromium dengan penyimpanan lokal (dua tab, dua ID). Firebase belum ditulis.

- 9.1.0 tampilan depan hanya tombol +; ikon lain pindah ke pop-up. Pop-up bergaya Google Keep: pin di judul (pribadi, `bar.pin`), "Diedit hh.mm" (`bar.edited`), bar bawah: pena (+ pilihan warna), warna note (hanya note buatan sendiri, `bar.palette`), salin (`bar.copy`), urungkan/ulangi coretan, menu titik tiga (`bar.more`: salin link, hapus coretanku, ajukan hapus note), tombol Tutup. `features.copy` dihapus, diganti `bar.copy`. Bug: drag mouse untuk menyeleksi teks di pop-up memindahkan note; sekarang swipe pindah note hanya untuk sentuhan (horizontal dominan, tanpa seleksi teks), mouse memakai panah/keyboard. Ikon edit/coret/hapus baris milik sendiri hanya tampil di pop-up.
- Kontrol (`.head,.add,.acts,.pin,.keep-bar`) berada di atas lapisan gambar (z-index 4) agar tetap bisa diklik saat menggambar.

- 9.2.0 coretan pemilik: di `demo.html` > Isi, tombol "Coret note ini" membuka note di preview dalam mode coretan pemilik (`ownerDraw`, `ownerMode`). Hasil disimpan di `note.strokes` (titik 0-1000, maks 200 coretan x 500 angka) ke `notes.json`, tampil untuk semua pengunjung, ikut undo/redo demo. Coretan pengunjung tetap terpisah (lapisan pengunjung). Di mode Edit klik kartu = menuju pengaturan, jadi pop-up coretan dibuka lewat tombol itu.
- Rapikan coretan (`crowd.assist`, tombol ajaib di baris warna pena, pilihan diingat di `fixs-note:assist`): garis hampir lurus jadi lurus (dan datar/tegak bila selisih <5 derajat), bentuk tertutup mirip elips/lingkaran jadi bentuk rapi, selain itu getaran dihaluskan (rata-rata 3 titik, 3 kali, ujung tetap). Tampilan coretan memakai kurva kuadratik lewat titik tengah. Diterapkan saat pena diangkat.
- notesText() menulis daftar angka satu baris agar `notes.json` tidak membengkak.

- 9.2.1 perbaikan mode gambar: baris warna pena + tombol rapikan dipindah ke kotak kecil (titik warna di bar) sehingga bar tetap satu baris dan area isi tidak menyusut; roda mouse tetap menggulir isi saat pena aktif (sentuhan: matikan pena untuk menggulir); kartu pop-up boleh setinggi 1,4x ukuran kartu (maks. tinggi layar) agar isi dan coretan lebih lega. Koordinat coretan relatif ke kartu, bukan ke isi yang digulir.

- 9.2.2 koordinat coretan diubah: lebar kartu = 1000 satuan, sumbu y memakai skala yang sama dari atas (maks 1700), jadi coretan jatuh di tempat yang sama pada kartu kecil dan pop-up yang lebih tinggi (diuji: selisih <0,1% lebar kartu). Coretan versi 9.2.0/9.2.1 yang sudah tersimpan akan bergeser (dulu y relatif tinggi kartu); gambar ulang. Penghapus coretan: tombol penghapus di bar (aktif bersama mode gambar), geser menyentuh coretan = coretan itu terhapus (coretan pemilik di mode "Coret note ini"; pengunjung hanya coretannya sendiri). Lapisan: `.ink` (div, menangkap pointer) berisi svg viewBox 1000x1700.

## Pending
- Sambungkan Firebase: Auth anonim + Firestore (`rooms/{room}/lines|strokes|notes|requests`), polling hanya saat note dibuka, uji Security Rules. Admin lewat claim.
- Urutan otomatis: note bertanggal "Hari ini" naik ke depan, yang lewat dipudarkan; titik merah/denyut untuk note baru sejak kunjungan terakhir.
- Moderasi spam publik (batas per perangkat hanya di klien; server wajib lewat Rules/App Check).
- Ide berikutnya: preset tema, pemutar warna dari warna brand, salin config antar website, swipe-bawah tutup pop-up, mode fokus, konfeti saat selesai.

## Known issues
- Dialog folder asli belum diuji (tes memakai tiruan).
- Belum diuji di Safari/Firefox; sudut squircle hanya di browser yang mendukung `corner-shape`, lainnya sudut bulat biasa.
- Font mengikuti perangkat (SF di Apple, Segoe UI/Inter di lainnya).
- `file://`: fetch `notes.json` gagal (contoh cadangan, satu error konsol).
- Mode gambar: lapisan coretan menutupi kartu, matikan pena untuk memakai tombol lain. Ajuan hapus/persetujuan belum bersama sebelum Firebase.
- Salin butuh HTTPS/localhost. Belum ada tes otomatis di repo.
