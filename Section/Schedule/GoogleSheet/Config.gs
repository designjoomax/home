/**
 * CONFIG tampilan section (sama dengan config di demo.html).
 * Cara cepat: di demo.html atur dulu, lalu salin kotak
 * "Untuk Google Sheet (Apps Script)" dan tempel menggantikan isi CONFIG di bawah.
 * Data (nama pakaian & petugas) TIDAK ditulis di sini, tapi dibaca dari tab di spreadsheet.
 */

// Nama tab yang berisi data. Kosongkan ('') untuk memakai tab paling kiri.
const SHEET_NAME = '';

// Wajib diisi HANYA jika script dipakai sebagai Web App (lihat README).
// ID = bagian panjang di link sheet: docs.google.com/spreadsheets/d/<ID>/edit
const SPREADSHEET_ID = '';

const CONFIG = {
  "title": "Schedule",
  "showDate": true,
  "dateFormat": "{DD}, {MMMM} {YYYY}",
  "showNav": true,
  "maxWeeksBack": 0,
  "maxWeeksAhead": 8,
  "showDayDate": true,
  "cssText": "",
  "cssUrl": "",
  "dayTabs": "auto",
  "labels": {
    "prevWeek": "Minggu sebelumnya",
    "nextWeek": "Minggu selanjutnya",
    "backToToday": "Hari ini",
    "today": "Hari ini",
    "closeImage": "Tutup",
    "imageMissing": "Gambar belum tersedia"
  },
  "imagePopup": {
    "title": "{value}",
    "subtitle": "{dddd}, {DD} {MMMM} {YYYY}",
    "showHint": true
  },
  "data": {
    "refreshMinutes": 15,
    "dayColumn": "Hari",
    "days": [
      "Senin",
      "Selasa",
      "Rabu",
      "Kamis",
      "Jum'at",
      "Sabtu"
    ]
  },
  "theme": {
    "font": "'Poppins', sans-serif",
    "fontUrl": "https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap",
    "text": "#111111",
    "muted": "#9a9a9a",
    "cardBg": "#ffffff",
    "cardBorder": "#efefef",
    "highlight": "#51677d14",
    "radius": "28px",
    "maxWidth": "900px",
    "scale": 1,
    "shadow": "0 8px 30px rgba(0,0,0,.07)"
  },
  "sections": [
    {
      "type": "table",
      "label": "Jadwal",
      "title": "Pakaian",
      "column": "Pakaian",
      "defaultStyle": {
        "bg": "#e5e7eb",
        "color": "#333333"
      },
      "rules": [
        {
          "match": "PDH",
          "bg": "#51677d",
          "color": "#ffffff"
        },
        {
          "match": "Bebas Sopan",
          "bg": "#a9c9a4",
          "color": "#1f3d1b"
        },
        {
          "match": "Kaos",
          "bg": "#8a9bb0",
          "color": "#ffffff"
        },
        {
          "match": "Batik",
          "bg": "#e58150",
          "color": "#ffffff"
        }
      ]
    },
    {
      "type": "duty",
      "label": "Piket",
      "title": "Sampah",
      "column": "Piket Sampah",
      "style": {
        "bg": "#51677d",
        "color": "#ffffff"
      },
      "people": {}
    },
    {
      "type": "duty",
      "label": "Piket",
      "title": "Toilet lt.2",
      "column": "Piket Toilet Lt. 2",
      "style": {
        "bg": "#e58150",
        "color": "#ffffff"
      },
      "people": {}
    },
    {
      "type": "duty",
      "label": "Piket",
      "title": "Toilet lt.3",
      "column": "Piket Toilet Lt. 3",
      "style": {
        "bg": "linear-gradient(90deg,#ffd9dc,#ffa9ad)",
        "color": "#ff1744"
      },
      "people": {}
    }
  ]
};
