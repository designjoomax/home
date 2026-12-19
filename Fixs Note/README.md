# Fixs Note

Section note bergaya kartu minimalis (header gradasi, checklist, swipe) untuk dipasang di website mana pun. HTML/CSS/JS murni, tanpa dependensi.

## Mengisi dan mengatur
1. Buka `demo.html` di Chrome/Edge.
2. Klik **Hubungkan folder**, pilih folder project (yang berisi `js/` dan `json/`).
3. Tab **Isi**: tambah/duplikat/hapus note, judul, label, jam, warna, baris isi, urutan.
   Tab **Tampilan**: preset, warna, font, layout, animasi, fitur, teks tombol.
Di preview, mode **Edit** membuat tiap objek bisa diklik untuk langsung mengatur bagian itu. Pakai **Coba** untuk mencoba pop-up dan checklist.

4. Klik **Simpan** (menulis `js/config.js` dan `json/notes.json`), lalu upload keduanya.

Browser lain: pakai **Import** untuk memuat berkas dan **Download** untuk mengunduhnya.

## Pasang di website
Salin `css/fixs-note.css`, `json/notes.json`, dan `js/{config,schema,fixs-note-color,fixs-note-store,fixs-note}.js` (folder `css/` dan `js/` bersebelahan):
```html
<script src="js/config.js" defer></script>
<script src="js/schema.js" defer></script>
<script src="js/fixs-note-color.js" defer></script>
<script src="js/fixs-note-store.js" defer></script>
<script src="js/fixs-note.js" defer></script>
<fixs-note src="json/notes.json"></fixs-note>
```

## Sinkron lewat Google Sheets
1. Buat Sheet dengan kolom `id, title, label, time, color, tags, pinned, from, until, body` (contoh: `json/contoh-sheet.csv`). Isi `body` dipisah ` | `. Tanggal `from`/`until` format `2026-12-31`.
2. File > Bagikan > Publikasikan ke web > pilih sheet > format CSV, salin link.
3. Di `demo.html` > Tampilan > Sinkron isi: pilih Google Sheets, tempel link. Simpan, upload `config.js`.
Google menyegarkan data publik tiap beberapa menit.

## Fitur pengunjung (publik, tanpa login)
Tersimpan di perangkat pengunjung sampai Firebase disambungkan. Diatur di Tampilan > Pengunjung.
- Di kartu depan hanya tombol **+**. Klik note untuk membuka pop-up bergaya Keep.
- Di pop-up: pin pribadi, edit/coret/hapus **baris buatannya sendiri**, dan bar bawah (gambar bebas, warna note buatan sendiri, salin, urungkan/ulangi, menu titik tiga, Tutup).
- Kartu **Note baru** di ujung deretan: pengunjung membuat note yang langsung tayang.
- Menu titik tiga > **Ajukan hapus note** (note tidak langsung hilang). Pemilik menyetujui di `demo.html` > Isi > Ajuan hapus.
- Draft aturan Firestore: `json/firestore.rules` (belum diuji).

## Coretan pemilik (tersimpan di notes.json)
Di `demo.html` > Isi, pilih note, klik **Coret note ini**. Gambar di pop-up lalu **Simpan**: coretan ikut `notes.json` dan terlihat oleh semua pengunjung. Ikon penghapus di bar menghapus coretan yang tersentuh. Tombol ajaib (bintang) di baris warna pena merapikan garis lurus, lingkaran, dan lengkung. Coretan yang digambar lewat mode **Coba** adalah coretan pengunjung dan hanya tersimpan di browser itu.

## Fitur lain
- Angka tugas belum selesai di tombol Note.
- Link `halaman.html#note=id-note` membuka note itu langsung.
- Jadwal tayang per note (`from`/`until`).

## Penting
- Centang dan **Selesai** hanya tersimpan di browser pengunjung. Baris tambahan, coretan, dan note baru saat ini juga hanya di perangkatnya. Tombol bisa dimatikan di Tampilan > Fitur.
- Isi JSON bisa dibaca publik. Jangan simpan rahasia.
- Lewat `file://`, halaman menampilkan contoh cadangan sampai folder dihubungkan.
