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

## Penting
- Centang, **Selesai**, dan tugas dari tombol **+** milik pengunjung hanya tersimpan di browsernya sendiri. Tombol bisa dimatikan di Tampilan > Fitur.
- Isi JSON bisa dibaca publik. Jangan simpan rahasia.
- Lewat `file://`, halaman menampilkan contoh cadangan sampai folder dihubungkan.
