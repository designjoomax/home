# PRS — Fixs Note

Versi 7.0.0 · 2026-12-17

## Spesifikasi
- Section note untuk berbagai website; tiap website punya isi dan config sendiri. Gratis, vanilla JS, tanpa backend/API key.
- Desain acuan: kartu "Reminders" minimalis (header gradasi, lembar krem menumpuk, checklist bulat, tombol Done dan +), berjajar dan bisa di-swipe.
- Pemilik mengisi teks, warna, dan pengaturan lewat `demo.html`. Semua pengaturan di `CONFIG` (`js/config.js`); fitur baru wajib punya entri config dan kontrol di demo.
- Sinkron ditunda (rencana awal: spreadsheet).

## Struktur
| Berkas | Fungsi |
|---|---|
| `js/config.js` | nilai pengaturan |
| `js/schema.js` | definisi, default, batas, sanitasi pengaturan |
| `js/fixs-note-store.js` | adapter sumber (`inline`, `json`), normalisasi note |
| `js/fixs-note.js`, `css/fixs-note.css` | komponen `<fixs-note>` |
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

## Keputusan teknis
- Pop-up hanya menganimasikan transform/opacity, tanpa blur (skala seragam, tanpa hitung layout per frame).
- Teks dirender sebagai DOM node; data luar disaring; tidak ada eksekusi saat import.
- Perubahan pengunjung disimpan di localStorage, tidak mengubah berkas.
- Sinkron nanti: `FixsNoteStore.register(nama, { load(host) })` + atribut `source`.

## Progres
- 1.0.0 komponen dasar · 2.0.0 config terpusat + panel · 3.0.0 desain kartu baru (6 bentuk sticky lama diganti 3 gaya), editor isi, simpan dua berkas.

- 4.0.0 pop-up morph, progres, klik-untuk-edit, ikon digambar CSS (tidak bergantung font). Diuji di Chromium.

- 5.0.0 animasi diringankan, warna & kontras, sudut per sisi. Urutan muat: config → schema → color → store → komponen.

- 6.0.0 ukuran otomatis/manual, tombol buka/tutup. Terpasang di website user lewat jsDelivr (repo designjoomax/home, `Widgets/Fixs Note/`).

- 7.0.0 warna tombol (`button.color`, `button.textColor`, kosong = otomatis). `?v=N` pada tag skrip diteruskan ke CSS untuk melewati cache browser.

## Pending
- Adapter spreadsheet, lalu tulis/edit dengan kontrol akses.

## Known issues
- Dialog folder asli belum diuji (tes memakai tiruan).
- Belum diuji di Safari/Firefox; sudut squircle hanya di browser yang mendukung `corner-shape`, lainnya sudut bulat biasa.
- Font mengikuti perangkat (SF di Apple, Segoe UI/Inter di lainnya).
- `file://`: fetch `notes.json` gagal (contoh cadangan, satu error konsol).
- Salin butuh HTTPS/localhost. Belum ada tes otomatis di repo.
