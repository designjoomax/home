/*! Jadwal Kerja Section v1 | pakai: JadwalKerja.init('#el', config) */
(function () {
  'use strict';
  const SRC = (document.currentScript && document.currentScript.src) || '';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
  const merge = (a, b) => { if (!isObj(a) || !isObj(b)) return b === undefined ? a : b; const o = { ...a }; for (const k in b) o[k] = merge(a[k], b[k]); return o; };
  const strip = s => String(s == null ? '' : s).replace(/[\uFE0E\uFE0F\u200B-\u200D\uFEFF]/g, '');   // buang variation selector simbol
  const sym = s => strip(s).trim();
  const nk = s => sym(s).toLowerCase().replace(/\s+/g, ' ');
  const sod = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const WEEK = 604800000, cache = {}, LS = 'jk_';

  const DEFAULTS = {
    texts: {
      label: 'Jadwal Kerja',                 // teks kecil di atas judul
      title: '{MMMM}',                       // judul besar. Token: {MMMM} {MMM} {YYYY}
      searchPlaceholder: 'Cari Nama...',
      viewAll: 'View All',                   // tombol buka daftar semua karyawan
      collapse: 'Collapse',                  // tombol tutup daftar
      noPerson: 'Karyawan tidak ditemukan',
      noData: 'Data jadwal belum tersedia',
      loading: 'Memuat jadwal...',
      todayButton: 'Hari ini',
      todayLabel: 'Hari ini',                // dipakai di ringkasan: "Hari ini: 8 masuk · 2 OFF"
      summary: '{day}: {on} masuk · {off} OFF',   // ringkasan. Token: {day} {on} {off}
      all: 'Semua', allDivisions: 'Semua divisi', viewWeek: 'Minggu', viewDay: 'Hari', viewTimeline: 'Timeline',
      openWeek: 'Lihat jadwal lengkap', pin: 'Sematkan', unpin: 'Lepas sematan', live: 'Sedang bertugas',
      calendar: 'Pilih tanggal', closeCal: 'Tutup', filter: 'Filter', resetFilter: 'Reset filter',
      idLabel: 'ID', copyId: 'Salin ID', copied: 'Tersalin', viewCalendar: 'Lihat Kalender',
      prevWeek: 'Minggu sebelumnya',
      nextWeek: 'Minggu berikutnya',
      emptyDay: '',                          // teks untuk hari tanpa jadwal (kosong = tidak tampil apa-apa)
      dayNames: ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'],
      monthNames: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
    },
    weekStart: 1,                            // 1 = Senin, 0 = Minggu
    dateFormat: '{DD} {MMM}',                // tanggal di bawah nama hari. Token: {DD} {D} {MM} {MMM} {MMMM} {YYYY} {dddd}
    showSearch: true,                        // kotak "Cari Nama"
    showRole: true,                          // tampilkan jabatan
    rolePosition: 'below',                   // posisi jabatan: 'below' = di bawah nama, 'beside' = di samping nama
    showViewAll: true,                       // tombol View All / Collapse (daftar semua karyawan)
    // Daftar semua karyawan (tombol View All). Area daftar bisa di-scroll, header tanggal tetap diam.
    list: {
      startExpanded: false,                  // buka langsung dalam mode daftar
      height: '380px',                       // tinggi area daftar (lebih dari ini bisa di-scroll)
      nameWidth: '240px',                    // lebar kolom nama
      showRole: false,                       // tampilkan jabatan di bawah nama
      showBadges: true,                      // tampilkan ikon label di samping nama
      showUnverified: false,                 // tampilkan juga ikon non-verified (yang belum verified)
      badgeSize: '16px',
      clickName: 'select',                   // klik nama: 'select' = tampilkan karyawan itu, 'expand' = buka jadwal 7 harinya di tempat, 'none' = tidak ngapa-ngapain (di HP otomatis 'expand')
      view: 'auto',                          // tampilan View All: 'auto' (tabel di layar lebar, per hari di HP) | 'week' | 'day' | 'timeline'
      viewSwitch: true,                      // tombol pilihan tampilan (Minggu / Hari / Timeline)
      heightCompact: 'none',                 // tinggi area daftar di HP ('none' = mengikuti halaman, tanpa scroll sendiri)
      barHeight: '34px', barFont: '13px'
    },
    // Warna nama karyawan: solid atau gradasi, gradasi bisa berjalan (animasi). bg kosong = warna teks tema.
    nameStyle: {
      default: { bg: '', animate: false, speed: '3s' },        // untuk semua karyawan
      people: [ { name: 'Fikri Saputra', enabled: true, bg: 'linear-gradient(90deg,#0b1f6e 0%,#4f83f5 100%)', animate: true, speed: '3s' } ]
    },
    // Label di samping nama (centang Verified, dll). Klik ikon untuk memunculkan teksnya.
    badge: {
      enabled: true,                         // saklar utama: false = semua label mati
      size: '20px', gap: '8px',              // ukuran ikon & jarak antar label
      trigger: 'click',                      // teks muncul saat: 'click' | 'hover' | 'always' (selalu tampil) | 'none'
      autoHideMs: 3000,                      // teks otomatis tertutup setelah ... ms (0 = tidak otomatis)
      tipBg: '#111111', tipColor: '#ffffff', // warna balon teks
      verifiedType: 'verified',              // id jenis label yang dianggap "sudah verified"
      // Jenis label (bisa ditambah). icon = lokasi ikon (relatif ke folder jadwal-kerja.js / link penuh / data URI), label = teks saat ikon diklik
      types: [ { id: 'verified', icon: 'assets/icon/Verified.png', label: 'Verified' } ],
      // Untuk yang BELUM verified: ikon non-verified + tombol "Get Verified" (membuka popup paket, lihat "verify")
      unverified: { enabled: true, icon: 'assets/icon/Non Verified.png', label: 'Belum verified',
        button: { enabled: true, text: 'Get Verified', color: '#1b8fe6', bg: '#ffffff', border: '#1b8fe6',
          // Animasi menarik perhatian pada tombol. style: 'mix' (bergantian urut) | 'random' | 'pulse' | 'wiggle' | 'bounce' | 'shake' | 'shine' | 'tada' | 'flip' | 'heartbeat' | 'ripple'
          // interval = detik antar gerakan. styles = daftar gaya yang dipakai oleh 'mix' / 'random' (kosong = semua).
          attention: { enabled: true, style: 'mix', interval: 3, styles: [] } } },
      // Siapa dapat label apa. Nama sama dengan di sheet (huruf besar/kecil bebas). Tidak terdaftar = belum verified.
      // labels: daftar id jenis (urutan = urutan tampil), atau { id, label, icon, enabled } untuk teks/ikon khusus orang itu. enabled:false pada label = disembunyikan; pada orang = semua labelnya mati sementara.
      people: [ { name: 'Fikri Saputra', enabled: true, labels: ['verified'] } ]
    },
    // Popup pilihan paket (dibuka tombol "Get Verified", atau dari script lain: JadwalKerja.openVerify('Nama'))
    verify: {
      enabled: true,
      title: 'Pilih Paket Verified', subtitle: 'Untuk {name}', popularText: 'Populer', closeText: 'Tutup',
      // Tombol paket diarahkan ke Fixs.Arts Checkout (butuh <script src="https://fixsarts.github.io/checkout/fa-checkout.js" defer></script> di halaman,
      // dan Jadwal Kerja/data/products.json). ID produk = checkout.product, ID paket = id paket (plan.id). Boleh diganti per paket: product / package.
      // Jika script checkout tidak dimuat, tombol memakai alur lama (url paket / pesan terima kasih).
      checkout: { enabled: true, product: 'verified-badge', productName: 'Verified Badge', siteName: 'Joomax' },   // productName & siteName hanya dipakai demo untuk membuat products.json
      showNormalPrice: true,                 // harga normal (dicoret) di atas harga promo
      normalPriceSize: '18px',               // ukuran harga normal (dicoret)
      priceAnimation: { enabled: true, interval: 3, duration: 1.2, stagger: 0.12 },   // angka harga promo berputar (number scrolling). interval = detik antar putaran, duration = lama satu putaran (detik), stagger = jeda antar kartu (detik)
      showThumb: true,                       // gambar thumb di atas tiap kartu paket
      uppercaseName: true,                   // nama paket HURUF BESAR
      featureIcon: 'check',                  // ikon bawaan untuk benefit (lihat daftar ikon di demo)
      afterSelect: 'message',                // 'message' = tampilkan pesan terima kasih, 'close' = langsung tutup
      selectedText: 'Terima kasih! Paket {plan} dipilih untuk {name}.',
      // thumb: template ('plan' 'ocean' 'sunset' 'royal' 'mint' 'aurora' 'mono'), atau thumbImage: link / data URI gambar sendiri (menimpa template).
      // features: teks, atau { text, note, icon } (icon = nama ikon, emoji, atau link gambar). url boleh berisi {name} {plan} {id}.
      plans: [
        { id: 'basic', name: 'Basic', normalPrice: 'Rp15.000', price: 'Rp5.000', period: '/ 3 Bulan', desc: 'Pilihan tepat untuk memulai.',
          thumb: 'ocean', thumbImage: '', color: '#1b8fe6', icon: '', popular: false, button: 'Pilih Basic', url: '',
          features: [ { text: 'Verified Badge', icon: 'badge' }, { text: 'Tampilan di Jadwal Kerja', icon: 'layout' } ] },
        { id: 'premium', name: 'Premium', normalPrice: 'Rp30.000', price: 'Rp15.000', period: '/ 3 Bulan', desc: 'Tampil lebih standout dan berbeda.',
          thumb: 'sunset', thumbImage: '', color: '#e8470c', icon: '', popular: true, button: 'Pilih Premium', url: '',
          features: [ { text: 'Verified Badge', icon: 'badge' }, { text: 'Animated Gradient Name', note: 'Efek warna gradient bergerak pada nama', icon: 'wave' }, { text: 'Tampilan di Jadwal Kerja', icon: 'layout' } ] },
        { id: 'platinum', name: 'Platinum', normalPrice: 'Rp50.000', price: 'Rp25.000', period: '/ 1 Tahun', desc: 'Eksklusivitas maksimal untuk profil kamu.',
          thumb: 'royal', thumbImage: '', color: '#6d4aff', icon: '', popular: false, button: 'Pilih Platinum', url: '',
          features: [ { text: 'Verified Badge', icon: 'badge' }, { text: 'Custom Design Badge', icon: 'palette' }, { text: 'Animated Gradient Name', note: 'Efek warna gradient bergerak pada nama', icon: 'wave' }, { text: 'Tampilan di Jadwal Kerja', icon: 'layout' } ] }
      ]
    },
    showTodayButton: true,                   // tombol "Hari ini" saat bukan di minggu ini
    highlightToday: true,                    // tandai tanggal hari ini
    responsive: { breakpoint: 640 },         // lebar kartu (px) di bawah ini = tampilan HP (agenda per hari, View All per hari)
    summary: { enabled: true },              // ringkasan "Hari ini: 8 masuk · 2 OFF" di View All
    filters: { enabled: true, collapsed: true },   // chip filter shift di View All. collapsed: true = filter & ringkasan disembunyikan di balik tombol Filter (klik untuk buka)
    live: { enabled: true },                 // titik hijau "Sedang bertugas" (butuh jam pada shift, mis. time: '07:00-15:00')
    roleFilter: { enabled: true, mode: 'division', stripWords: ['Leader', 'Staff'] },   // chip filter divisi. mode 'division' = buang kata level di depan jabatan ("Staff Admin" jadi "Admin"); 'role' = jabatan lengkap
    idStyle: { enabled: true, color: '#2f8fe6', labelColor: '#6b6b76', copy: true },   // baris "ID : JTI-LDR-002" + tombol salin di tampilan 1 orang
    sizes: { name: 22, id: 16, role: 14, nameCompact: 18, idCompact: 16, roleCompact: 14 },   // ukuran huruf (px) pada tampilan 1 orang. ...Compact = di HP / kartu sempit. Ikon salin ikut mengecil/membesar mengikuti ukuran ID
    hiddenPeople: [],                        // nama karyawan yang disembunyikan dari jadwal (persis seperti di sheet). Diatur lewat saklar di demo.html > tab Label
    infoOrder: ['name', 'id', 'role'],       // urutan baris di bawah jadwal: name (nama + badge), id (ID + tombol salin), role (jabatan). Bisa digeser lewat demo.html
    ids: {                                   // ID karyawan: nama (persis seperti di sheet) -> ID. Dikosongkan = ID disembunyikan. Edit lewat demo.html tab Nama
      'Septian Hari Nugroho': 'JTI-MNG-001',
      'Arnita': 'JTI-LDR-002',
      'Fikri Saputra': 'JTI-CRD-003',
      'Muhammad Fahriza': 'JTI-WRH-004',
      'Nur Alifa Ranita Andriani': 'JTI-ADM-005',
      'Maulida Ayu Pratiwi': 'JTI-CCR-006',
      'Noor Amelia Febrianti': 'JTI-CCR-007',
      'Muhammad Aqli': 'JTI-WRH-008',
      'Mila Kurniati': 'JTI-MRP-009',
      'Kevyn Hidayat': 'JTI-CRD-010',
      'Ayu Lestari': 'OTI-20200317-005',
      'Irawati': 'OTI-20161226-001',
      'Ahmad Jamilurrahman': 'OTI-20190724-003',
      'Rusliana Dewi': 'OTI-20191028-004',
      'Wahidah': 'OTI-20220816-009',
      'Muhammad Helmi Risnawan': 'OTI-20220921-010',
      'Zihan Muzdalifah Akhyari': 'OTI-20250515-021',
      'Muhammad Nabil': 'JTI-WRH-011',
      'Zhakiah Azahra': 'OTI-20260517-022',
      'Sriyati Hilmina': 'OTI-20261126-023',
      'Farrah Ibtisamah': 'OTI-20261207-024'
    },
    pin: { enabled: true },                  // tombol bintang: sematkan karyawan di atas daftar (disimpan di browser)
    animation: { enabled: true, speed: 1, stagger: 28 },   // animasi halus. speed: 1 = normal, 2 = 2x lebih cepat. stagger = jeda antar baris (ms)
    skeleton: true,                          // bayangan abu-abu saat jadwal dimuat
    calendar: { enabled: true },             // klik rentang tanggal untuk lompat ke tahun / bulan / hari mana pun
    mergeSameShift: true,                    // shift sama berurutan digabung jadi 1 bar panjang
    uppercase: true,                         // teks shift huruf besar
    compactLabelChars: 6,                    // bar 1 hari: label lebih dari ... huruf dikecilkan agar muat (label pendek seperti OFF tetap ukuran penuh)
    showTime: false,                         // tampilkan jam (isi "time" pada shift) di dalam bar
    startWeek: 'today',                      // 'today' = buka di minggu ini, 'first' = minggu pertama bulan
    defaultPerson: '',                       // nama yang tampil pertama (kosong = urutan pertama)
    rememberPerson: true,                    // ingat karyawan terakhir yang dipilih di browser
    urlParam: 'nama',                        // contoh: halaman?nama=Fikri langsung menampilkan Fikri
    maxSuggestions: 20,
    cssUrl: '', cssText: '',
    data: {
      source: 'sheet',                       // 'sheet' (Google Sheet) atau 'manual'
      showStatus: false,                     // tampilkan baris kecil "Sumber data: ..." di bawah kartu (untuk cek). Bisa juga dengan menambah ?jkdebug di alamat halaman
      sheetGid: '',                          // opsional: ID tab (angka setelah gid=). Diisi = menggantikan gid di sheetUrl
      sheetUrl: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSUmsrC4CoI2JPKviLCamojF-XzrlSjPotY-JMSBcGomTjeViBxjcpOfUktoKM9Iq_ByiR1GuWF8x-I/pub?gid=575147739&single=true&output=csv',
      refreshMinutes: 15,
      fallbackToManual: true,                // pakai data manual jika sheet gagal dimuat
      layout: { nameColumn: 'Nama', roleColumn: 'Jabatan', legendColumn: 'Keterangan' },
      period: { month: 0, year: 0 },         // 0 = otomatis (dibaca dari tanggal di header sheet, atau bulan sekarang)
      // Data manual. "days" = satu karakter per tanggal (simbol shift), "." = kosong
      manual: { month: 11, year: 2026, people: [
        {"name": "Arnita", "role": "Leader Admin", "days": "✈☀☀☀☾☾☾✈☾☾☾☀☀☀✈☀☀☀☾☾☾✈☾☾☾☀☀☀✈☀"},
        {"name": "Ahmad Jamilurrahman", "role": "Leader Marketplace", "days": "✈☾☾☾☀☀☀✈☀☀☀☾☾☾✈☾☾☾☀☀☀✈☀☀☀☾☾☾✈☾"},
        {"name": "Wahidah", "role": "Leader Warehouse", "days": "✈☀☀☀☾☾☾✈☾☾☾☀☀☀✈☀☀☀☾☾☾✈☾☾☾☀☀☀✈☀"},
        {"name": "Nur Alifa Ranita Andriani", "role": "Staff Admin", "days": "✈☾☾☾☀☀☀✈☀☀☀☾☾☾✈☾☾☾☀☀☀✈☀☀☀☾☾☾✈☾"},
        {"name": "Rusliana Dewi", "role": "Staff Admin", "days": "✈☀☀☀☾☾☾✈☾☾☾☀☀☀✈☀☀☀☾☾☾✈☾☾☾☀☀☀✈☀"},
        {"name": "Irawati", "role": "Staff Marketplace", "days": "✈☾☾☾☀☀☀✈☀☀☀☾☾☾✈☾☾☾☀☀☀✈☀☀☀☾☾☾✈☾"},
        {"name": "Mila Kurniati", "role": "Staff Marketplace", "days": "✈☀☀☀☾☾☾✈☾☾☾☀☀☀✈☀☀☀☾☾☾✈☾☾☾☀☀☀✈☀"},
        {"name": "Fikri Saputra", "role": "Staff Creative Design", "days": "✈☀☀☀☾☾☾✈☾☾☾☾☾☾✈☀☀☀☀☀☀✈☾☾☾☾☾☾✈☀"},
        {"name": "Kevyn Hidayat", "role": "Staff Creative Design", "days": "✈☾☾☾☀☀☀✈☀☀☀☀☀☀✈☾☾☾☾☾☾✈☀☀☀☀☀☀✈☾"},
        {"name": "Muhammad Fahriza", "role": "Staff Warehouse", "days": "✈𖤓𖤓𖤓𖤓𖤓𖤓✈𖤓𖤓𖤓𖤓𖤓𖤓✈𖤓𖤓𖤓𖤓𖤓𖤓✈𖤓𖤓𖤓𖤓𖤓𖤓✈𖤓"},
        {"name": "Muhammad Aqli", "role": "Staff Packing", "days": "✈☀☀☀☾☾☾✈☾☾☾☀☀☀✈☀☀☀☾☾☾✈☾☾☾☀☀☀✈☀"},
        {"name": "Muhammad Helmi Risnawan", "role": "Staff Warehouse", "days": "✈☀☀☀☾☾☾✈☀☾☾☀☀☀✈☾☾☾☀☀☀✈☀☀☀☾☾☾✈☀"},
        {"name": "Muhammad Nabil", "role": "Staff Packing", "days": "✈☾☾☾☀☀☀✈☀☀☀☾☾☾✈☾☾☾☀☀☀✈☀☀☀☾☾☾✈☾"},
        {"name": "Maulida Ayu Pratiwi", "role": "Staff Content Creator", "days": "✈☀☀☀☾☾☾✈☾☾☾☀☀☀✈☀☀☀☾☾☾✈☾☾☾☀☀☀✈☀"},
        {"name": "Noor Amelia Febrianti", "role": "Staff Content Creator", "days": "✈☾☾☾☀☀☀✈☀☀☀☾☾☾✈☾☾☾☀☀☀✈☀☀☀☾☾☾✈☾"},
        {"name": "Zihan Muzdalifah Akhyari", "role": "Staff Content Creator", "days": "✈☾☾☾☀☀☀✈☀☀☀☾☾☾✈☾☾☾☀☀☀✈☀☀☀☾☾☾✈☾"},
        {"name": "Zhakiah Azahra", "role": "Staff Content Creator", "days": "✈☀☀☀☾☾☾✈☾☾☾☀☀☀✈☀☀☀☾☾☾✈☾☾☾☀☀☀✈☀"}
      ] }
    },
    // Jenis shift. symbol/label/aliases dipakai untuk mencocokkan isi sel. "label" = teks yang tampil (bebas diganti).
    shifts: [
      { key: 'pagi', symbol: '☀', label: 'Shift Pagi', aliases: ['Shift Pagi', 'Pagi'], time: '', bg: 'linear-gradient(90deg,#ffb90f 0%,#e8470c 100%)', color: '#ffffff' },
      { key: 'siang', symbol: '☾', label: 'Shift Siang', aliases: ['Shift Siang', 'Siang'], time: '', bg: 'linear-gradient(90deg,#00b4ff 0%,#00246b 100%)', color: '#ffffff' },
      { key: 'full', symbol: '𖤓', label: 'Full Time', aliases: ['Full Time', 'Fulltime'], time: '', bg: 'linear-gradient(90deg,#ffb90f 0%,#f26a0a 50%,#00246b 100%)', color: '#ffffff' },
      { key: 'off', symbol: '✈', label: 'OFF', aliases: ['OFF', 'Libur'], time: '', bg: 'linear-gradient(90deg,#ff0000 0%,#a50000 100%)', color: '#ffffff' }
    ],
    unknownShift: { bg: '#e5e7eb', color: '#333333' },   // untuk simbol yang belum didaftarkan di "shifts"
    theme: {
      font: "'Poppins', sans-serif", fontUrl: 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap',
      text: '#111111', muted: '#8f8f8f', cardBg: '#ffffff', border: '#ececec', accent: '#e8470c',
      radius: '28px', shadow: '0 12px 40px rgba(0,0,0,.08)', maxWidth: '900px',
      barRadius: '14px', barHeight: '48px', barFont: '22px', viewAllBg: '#1d1d1f', viewAllColor: '#ffffff'
    }
  };

  const fmt = (d, f, X) => f.replace(/\{(DD|D|MMMM|MMM|MM|YYYY|dddd)\}/g, (_, t) => {
    const mn = X.monthNames[d.getMonth()];
    return ({ DD: pad(d.getDate()), D: d.getDate(), MM: pad(d.getMonth() + 1), MMM: mn.slice(0, 3), MMMM: mn, YYYY: d.getFullYear(), dddd: X.dayNames[d.getDay()] }[t]);
  });

  // "07:00-15:00" / "07.00 - 15.00" / "7-15" -> { s, e } dalam menit. Jika selesai <= mulai, dianggap lewat tengah malam.
  function parseTime(t) {
    const m = String(t || '').match(/(\d{1,2})(?:[:.](\d{2}))?\s*(?:[-\u2013\u2014]|sampai|s\/d)\s*(\d{1,2})(?:[:.](\d{2}))?/i); if (!m) return null;
    const a = +m[1] * 60 + +(m[2] || 0); let b = +m[3] * 60 + +(m[4] || 0); if (a > 1439 || b > 2400) return null; if (b <= a) b += 1440; return { s: a, e: b };
  }

  // Link CSV final. Kalau data.sheetGid diisi, ia dipakai sebagai gid tab (menggantikan gid di link), jadi cukup tempel link dasar + ID tab.
  function sheetUrlOf(DT) {
    let u = String((DT && DT.sheetUrl) || '').trim(); const g = String((DT && DT.sheetGid) || '').trim().replace(/^#?gid=/, '');
    if (!u || !g) return u;
    u = u.replace(/([?&])gid=[^&#]*&?/, '$1').replace(/[?&]$/, ''); return u + (u.includes('?') ? '&' : '?') + 'gid=' + encodeURIComponent(g);
  }

  function parseMatrix(text) {
    const rows = []; let row = [], cur = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
      else if (c === '"') q = true;
      else if (c === ',') { row.push(cur); cur = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
      else cur += c;
    }
    if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
    return rows.map(r => r.map(x => x.trim()));
  }

  // Membaca tab "Jadwal Kerja". Satu tab boleh berisi BANYAK bulan yang ditumpuk ke bawah (tiap blok punya baris angka 1..31).
  // Per blok: bulan & tahun dibaca dari judul bulan (mis. "Desember") dan tanggal "Rabu, 02 Desember 2026" di header; kalau tidak ada, dihitung dari blok sebelumnya.
  // Legenda simbol dicari di mana saja (kolom "Keterangan"). Baris nama berhenti di baris kosong / footer.
  function parseSheet(rows, user) {
    const C = merge(DEFAULTS, user || {}), L = C.data.layout, MN = C.texts.monthNames;
    const isNum = x => /^\d{1,2}$/.test(String(x || '').trim());
    // baris tanggal 1..31. Toleran: beberapa sel boleh salah angka (mis. rumus keliru), asal panjangnya >= min dan hampir semuanya berurutan. Posisi kolom = tanggal.
    const run = (row, c) => { if (String(row[c] || '').trim() !== '1') return 0; let k = 0, ok = 0; while (k < 31 && isNum(row[c + k])) { if (+row[c + k] === k + 1) ok++; k++; } return ok >= Math.max(2, k - 3) ? k : 0; };
    const scan = (min, maxRow) => { const h = []; rows.forEach((row, r) => { if (r >= maxRow) return; for (let c = 0; c < row.length - 1; c++) { const n = run(row, c); if (n >= min) { h.push({ r, c, n }); break; } } }); return h; };
    const col = i => { let t = ''; for (i++; i > 0; i = Math.floor((i - 1) / 26)) t = String.fromCharCode(65 + (i - 1) % 26) + t; return t; };
    const warnings = [];
    let heads = scan(28, rows.length); if (!heads.length) heads = scan(2, 10).slice(0, 1);
    if (!heads.length) return null;
    const find = (names, upto) => { for (const name of [].concat(names)) { const t = nk(name); if (!t) continue; for (let r = 0; r <= upto; r++) { const c = rows[r].findIndex(x => nk(x) === t); if (c >= 0) return c; } } return -1; };
    let nc = find([L.nameColumn, 'Staff', 'Karyawan', 'Nama Staff'], heads[0].r); if (nc < 0) nc = 1;
    let rc = find(L.roleColumn, heads[0].r); if (rc < 0) rc = nc + 1;
    const dateIn = (r0, r1) => { for (let r = r0; r <= r1; r++) for (const cell of rows[r]) { const m = cell.match(/(\d{1,2})\s+([^\s\d,]+)\s+(\d{4})/);
      if (m) { const i = MN.findIndex(x => nk(x).slice(0, 3) === nk(m[2]).slice(0, 3)); if (i >= 0) return { m: i + 1, y: +m[3], d: new Date(+m[3], i, +m[1]) }; } } return null; };
    const titleIn = (r0, r1) => { for (let r = r0; r <= r1; r++) for (const cell of rows[r]) { if (!cell) continue; const i = MN.findIndex(x => nk(x) === nk(cell)); if (i >= 0) return i + 1; } return 0; };
    const hdrN = [L.nameColumn, 'Staff', 'Karyawan', 'Nama Staff', 'Nama'].map(nk), hdrR = nk(L.roleColumn);   // baris judul kolom = awal blok bulan berikutnya, bukan karyawan
    const months = []; let prev = null, from = 0;
    heads.forEach((h, k) => {
      const dt = dateIn(from, h.r), tm = titleIn(from, h.r); let m = tm || (dt && dt.m) || 0, y = 0;
      if (dt) { y = dt.y; if (tm && tm !== dt.m) y = [dt.y - 1, dt.y, dt.y + 1].reduce((a, c) => Math.abs(new Date(c, tm - 1, 15) - dt.d) < Math.abs(new Date(a, tm - 1, 15) - dt.d) ? c : a); }
      if (!m && prev) m = prev.m % 12 + 1;
      if (m && !y) y = prev ? prev.y + (m <= prev.m ? 1 : 0) : 0;
      const stop = k + 1 < heads.length ? heads[k + 1].r : rows.length, people = []; let miss = 0, last = h.r;
      for (let r = h.r + 1; r < stop; r++) {
        const row = rows[r], name = row[nc] || '', role = row[rc] || '', days = Array.from({ length: h.n }, (_, i) => sym(row[h.c + i]));
        if (hdrN.includes(nk(name)) || (hdrR && nk(role) === hdrR)) break;
        if (name && (role || days.some(v => v && v.length <= 4))) { people.push({ name, role, days }); miss = 0; last = r; }   // sel shift = simbol pendek (teks panjang seperti tanggal bukan shift)
        else if (nc > 0 && /^\d{1,3}$/.test(String(row[nc - 1] || '').trim())) miss = 0;   // baris bernomor tapi kosong = slot cadangan karyawan baru, bukan akhir daftar
        else if (people.length && ++miss >= 3) break;
      }
      for (let i = 0; i < h.n; i++) { const v = rows[h.r][h.c + i]; if (+v !== i + 1) warnings.push('Baris ' + (h.r + 1) + ', kolom ' + col(h.c + i) + ' (blok ' + (MN[m - 1] || '?') + (y ? ' ' + y : '') + '): angka tanggal terbaca "' + v + '", seharusnya ' + (i + 1) + '. Dibaca sebagai tanggal ' + (i + 1) + ' berdasarkan posisi kolom, tapi sebaiknya diperbaiki di sheet.'); }
      months.push({ month: m, year: y, people }); if (m) prev = { m, y };  from = last + 1;
    });
    const legend = {}, lr = rows.findIndex(row => row.some(x => nk(x) === nk(L.legendColumn)));
    if (lr >= 0) {
      const lc = rows[lr].findIndex(x => nk(x) === nk(L.legendColumn));
      for (let r = lr + 1; r < Math.min(rows.length, lr + 16); r++) for (const c of [lc, lc - 1, lc + 1]) {
        if (c < 0) continue; const s = sym(rows[r][c]), l = rows[r][c + 1] || '';
        if (s && l && !/^\d+$/.test(s) && s.length <= 4) { legend[nk(s)] = l; break; }
      }
    }
    const now = new Date(), cur = months.find(m => m.year === now.getFullYear() && m.month === now.getMonth() + 1) || months[0];
    return { months, legend, warnings, month: cur.month, year: cur.year, people: cur.people };   // month/year/people = bulan berjalan (kompatibel dengan demo)
  }

  function fromManual(m) {
    const toDays = d => Array.isArray(d) ? d.map(sym)
      : typeof d === 'string' ? Array.from(strip(d)).map(ch => /[.\s·]/.test(ch) ? '' : ch)
      : isObj(d) ? Object.keys(d).reduce((a, k) => { a[k - 1] = sym(d[k]); return a; }, []) : [];
    const people = (m.people || []).map(p => ({ name: p.name || '', role: p.role || '', days: toDays(p.days) }));
    return { month: +m.month || 0, year: +m.year || 0, legend: {}, people, months: [{ month: +m.month || 0, year: +m.year || 0, people }] };
  }

  // Gabungkan semua bulan jadi satu garis waktu berurutan: days[] diindeks dari tanggal pertama bulan paling awal.
  function unify(ms, legend) {
    ms = ms.slice().sort((a, b) => (a.year * 12 + a.month) - (b.year * 12 + b.month));
    const base = new Date(ms[0].year, ms[0].month - 1, 1), last = ms[ms.length - 1], end = new Date(last.year, last.month, 0), total = Math.round((end - base) / 86400000) + 1;
    const people = [], idx = new Map();
    ms.forEach(m => {
      const off = Math.round((new Date(m.year, m.month - 1, 1) - base) / 86400000), dim = new Date(m.year, m.month, 0).getDate();
      m.people.forEach(p => {
        const k = nk(p.name); let o = idx.get(k); if (!o) { o = { name: p.name, role: p.role, days: new Array(total).fill('') }; idx.set(k, o); people.push(o); }
        if (p.role) o.role = p.role; p.days.forEach((v, i) => { if (i < dim) o.days[off + i] = v; });
      });
    });
    return { people, legend: legend || {}, base, end, months: ms.map(m => ({ year: m.year, month: m.month })) };
  }

  const DIR = SRC.replace(/[^\/?#]*(\?.*)?$/, '');                      // folder tempat jadwal-kerja.js
  const ROOT = DIR.replace(/js\/$/, '');                                 // folder induk (assets/ ada di sini)
  const CSS_DEFAULT = (ROOT !== DIR ? ROOT + 'css/' : DIR) + 'jadwal-kerja.css';
  const iconUrl = u => /^(?:[a-z][a-z0-9+.-]*:|\/)/i.test(u) ? u : ROOT + u;
  const isPath = u => /[\/.]/.test(u) || /^data:/i.test(u);              // bukan path = dianggap emoji / teks
  const seal = c => { const p = []; for (let i = 0; i < 32; i++) { const a = Math.PI * 2 * i / 32 - Math.PI / 2, r = i % 2 ? 9.8 : 11.6; p.push((12 + r * Math.cos(a)).toFixed(2) + ',' + (12 + r * Math.sin(a)).toFixed(2)); }
    return 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><polygon fill="' + c + '" points="' + p.join(' ') + '"/><path d="M7.4 12.3l3.1 3.1 6.1-6.4" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>'); };
  const SEAL = { ok: seal('#1b8fe6'), no: seal('#c9c9c9') };   // ikon cadangan jika file ikon tidak ketemu
  // ikon: file gambar (path / link / data URI) atau emoji
  function iconTag(icon, fb, size, cls) {
    if (icon && !isPath(icon)) return '<span class="emo ' + (cls || '') + '" style="font-size:' + esc(size || '20px') + '">' + esc(icon) + '</span>';
    return '<img class="' + (cls || '') + '" data-fb="' + fb + '" alt="" ' + (size ? 'style="height:' + esc(size) + ';width:' + esc(size) + '" ' : '') + 'src="' + esc(icon ? iconUrl(icon) : SEAL[fb]) + '">';
  }
  function fixImgs(root) { root.querySelectorAll('img[data-fb]').forEach(img => img.addEventListener('error', () => { if (img.dataset.done !== '1') { img.dataset.done = '1'; img.src = SEAL[img.dataset.fb]; } })); }

  // memasang CSS + variabel tema ke shadow root, mengembalikan elemen .w
  function mount(sh, C) {
    const Th = C.theme, B = C.badge || {};
    if (Th.fontUrl && !document.querySelector('link[href="' + Th.fontUrl + '"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = Th.fontUrl; document.head.appendChild(l); }
    const cssUrl = C.cssUrl || CSS_DEFAULT;
    sh.innerHTML = (C.cssText ? '<style>' + C.cssText + '</style>' : '<link rel="stylesheet" href="' + esc(cssUrl) + '">') + '<div class="w" style="visibility:hidden"></div>';
    const box = sh.querySelector('.w'), lk = sh.querySelector('link'), show = () => { box.style.visibility = ''; };
    if (lk) { lk.addEventListener('load', show); lk.addEventListener('error', show); setTimeout(show, 1500); } else show();
    Object.entries({ font: Th.font, text: Th.text, muted: Th.muted, 'card-bg': Th.cardBg, border: Th.border, accent: Th.accent, radius: Th.radius, shadow: Th.shadow,
      'max-width': Th.maxWidth, 'bar-radius': Th.barRadius, 'bar-height': Th.barHeight, 'bar-font': Th.barFont, 'tip-bg': B.tipBg, 'tip-color': B.tipColor, 'badge-gap': B.gap, 'va-bg': Th.viewAllBg, 'va-color': Th.viewAllColor, 'list-bar-height': (C.list || {}).barHeight, 'list-bar-font': (C.list || {}).barFont })
      .forEach(([k, v]) => { if (v != null) box.style.setProperty('--jk-' + k, v); });
    return box;
  }

  // ikon benefit (minimalis, garis): dipakai di popup paket. Nama ikon dipakai di config: features[].icon
  const THUMBS = ['plan', 'ocean', 'sunset', 'royal', 'mint', 'aurora', 'mono'];
  const ICONS = (() => {
    const burst = []; for (let i = 0; i < 24; i++) { const a = Math.PI * 2 * i / 24 - Math.PI / 2, r = i % 2 ? 8.6 : 10.2; burst.push((12 + r * Math.cos(a)).toFixed(2) + ',' + (12 + r * Math.sin(a)).toFixed(2)); }
    return {
      'check': '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
      'check-circle': '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
      'dot': '<circle cx="12" cy="12" r="3.2" fill="currentColor" stroke="none"/>',
      'arrow': '<path d="M5 12h14M13 6l6 6-6 6"/>',
      'badge': '<polygon points="' + burst.join(' ') + '"/><path d="M8.2 12.4l2.7 2.7 5-5.4"/>',
      'star': '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9-4.3-4.1 5.9-.8z"/>',
      'sparkle': '<path d="M12 3c.6 4.2 2.8 6.4 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.6 6.4-2.8 7-7z"/>',
      'shield': '<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6z"/><path d="M9 12l2.2 2.2L15 10"/>',
      'crown': '<path d="M4 18h16M5 18L4 8l5 4 3-6 3 6 5-4-1 10"/>',
      'bolt': '<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>',
      'heart': '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
      'gem': '<path d="M6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18M9 4L7.5 9 12 20M15 4l1.5 5L12 20"/>',
      'palette': '<circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10.5" r="1" fill="currentColor"/><circle cx="12" cy="7.8" r="1" fill="currentColor"/><circle cx="15.5" cy="10.5" r="1" fill="currentColor"/><path d="M9 15.5c1.2 1.2 4.8 1.2 6 0"/>',
      'calendar': '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
      'layout': '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/>',
      'wave': '<path d="M3 9c3-5 6-5 9 0s6 5 9 0"/><path d="M3 16c3-5 6-5 9 0s6 5 9 0"/>',
      'user': '<circle cx="12" cy="8" r="4"/><path d="M4 20c1-4 4-6 8-6s7 2 8 6"/>',
      'eye': '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
      'gift': '<rect x="4" y="9" width="16" height="11" rx="1"/><path d="M12 9v11M4 13h16M12 9c-2-4-6-3-5 0 .5 1.5 3 1 5 0zM12 9c2-4 6-3 5 0-.5 1.5-3 1-5 0z"/>',
      'tag': '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1"/>',
      'lock': '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'
    };
  })();
  // ikon benefit: nama ikon bawaan, emoji, atau link gambar
  function featIcon(icon) {
    const k = String(icon || '').trim();
    if (ICONS[k]) return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + ICONS[k] + '</svg>';
    if (k && isPath(k)) return '<img alt="" src="' + esc(iconUrl(k)) + '">';
    return k ? '<span class="fe">' + esc(k) + '</span>' : '';
  }

  // popup pilihan paket. box = elemen .w tempat popup dipasang
  function openVerifyModal(box, C, name, emitFrom, onClose) {
    const V = C.verify || {}, B = C.badge || {};
    if (V.enabled === false || !(V.plans || []).length) return null;
    const old = box.querySelector('.ov'); if (old) old.remove();
    const vt = (B.types || []).find(t => t.id === B.verifiedType), vIcon = (vt && vt.icon) || '';
    const rep = (t, p, enc) => String(t == null ? '' : t).replace(/\{(name|plan|id)\}/g, (_, k) => { const v = k === 'name' ? (name || '') : p ? (k === 'plan' ? p.name : p.id) : ''; return enc ? encodeURIComponent(v) : v; });
    const ov = document.createElement('div'); ov.className = 'ov'; if (V.normalPriceSize) ov.style.setProperty('--p0s', V.normalPriceSize);
    const co = V.checkout || {}, fa = p => co.enabled !== false && (p.product || co.product) ? { product: p.product || co.product, pkg: p.package || p.id } : null;
    const featHTML = (p, f) => { const o = typeof f === 'string' ? { text: f } : f || {};
      return '<li><span class="fi">' + featIcon(o.icon || p.featureIcon || V.featureIcon || 'check') + '</span><span class="ft">' + esc(o.text) + (o.note ? '<small>' + esc(o.note) + '</small>' : '') + '</span></li>'; };
    const tplThumb = p => '<div class="thumb t-' + (THUMBS.includes(p.thumb) ? p.thumb : 'plan') + '"><i class="c1"></i><i class="c2"></i><span class="emb">' + iconTag(p.icon || vIcon, 'ok', '30px') + '</span></div>';
    const thumbHTML = p => {
      if (V.showThumb === false) return '';
      if (p.thumbImage) return '<img class="thumb-img" data-pid="' + esc(p.id) + '" alt="" decoding="async" src="' + esc(iconUrl(p.thumbImage)) + '">';   // gambar sendiri: ukuran mengikuti proporsi aslinya
      return THUMBS.includes(p.thumb) ? tplThumb(p) : '';
    };
    const STRIP = Array.from({ length: 30 }, (_, i) => '<i>' + (i % 10) + '</i>').join('');
    const priceHTML = t => {                              // tiap digit = gulungan angka 0-9 yang bisa berputar; teks lain (Rp, titik) statis
      const s = String(t == null ? '' : t), total = (s.match(/\d/g) || []).length;
      if (!total || (V.priceAnimation || {}).enabled === false) return '<b>' + esc(s) + '</b>';
      let n = 0; return '<b class="pr" aria-label="' + esc(s) + '">' + Array.from(s).map(ch => /\d/.test(ch)
        ? '<span class="dg" aria-hidden="true"><span class="fin">' + ch + '</span><span class="rl" style="--e:' + (+ch + 10 * (++n === total ? 2 : 1)) + '">' + STRIP + '</span></span>'
        : '<span class="pc" aria-hidden="true">' + esc(ch) + '</span>').join('') + '</b>';
    };
    const planHTML = p => '<div class="plan' + (p.popular ? ' pop' : '') + '" style="--pc:' + esc(p.color || '#1b8fe6') + '">' + (p.popular ? '<span class="ptag">' + esc(V.popularText) + '</span>' : '') + thumbHTML(p) +
      '<div class="pbody"><div class="pn">' + esc(p.name) + '</div>' + (p.desc ? '<p class="pd">' + esc(p.desc) + '</p>' : '') +
      '<div class="ppr">' + (V.showNormalPrice !== false ? (p.normalPrice ? '<s class="p0">' + esc(p.normalPrice) + '</s>' : '<span class="p0">&nbsp;</span>') : '') +
      '<div class="pp">' + priceHTML(p.price) + '<small>' + esc(p.period) + '</small></div></div>' +
      '<ul class="pf">' + (p.features || []).map(f => featHTML(p, f)).join('') + '</ul>' +
      (fa(p) ? '<a class="pb" role="button" tabindex="0" data-plan="' + esc(p.id) + '" data-fa-product="' + esc(fa(p).product) + '" data-fa-package="' + esc(fa(p).pkg) + '">' + esc(p.button || 'Pilih ' + p.name) + '</a>'
        : '<button class="pb" data-plan="' + esc(p.id) + '">' + esc(p.button || 'Pilih ' + p.name) + '</button>') + '</div></div>';
    ov.innerHTML = '<div class="dlg" role="dialog" aria-modal="true" aria-label="' + esc(V.title) + '"><button class="x" data-close aria-label="' + esc(V.closeText) + '">&times;</button>' +
      '<div class="dh"><h3>' + esc(V.title) + '</h3><p>' + esc(rep(V.subtitle)) + '</p></div><div class="plans' + (V.uppercaseName !== false ? ' up' : '') + '">' + V.plans.map(planHTML).join('') + '</div></div>';
    box.appendChild(ov); fixImgs(ov);
    ov.querySelectorAll('img.thumb-img').forEach(img => img.addEventListener('error', () => { const p = V.plans.find(x => x.id === img.dataset.pid); if (p) img.outerHTML = tplThumb(p); }, { once: true }));   // gambar gagal dimuat: pakai thumb template
    let pT = 0, pI = 0;
    const onKey = e => { if (e.key === 'Escape') close(); };
    const close = () => { clearTimeout(pT); clearInterval(pI); document.removeEventListener('keydown', onKey); ov.remove(); if (onClose) onClose(); };
    document.addEventListener('keydown', onKey);
    // number scrolling: angka harga promo berputar dari 0 ke harga, diulang tiap interval detik
    const PA = V.priceAnimation || {}, pdur = Math.max(.3, +PA.duration || 1.2) * 1000, pstag = (PA.stagger != null ? Math.max(0, +PA.stagger) : .12) * 1000;
    const playPrice = () => {
      if (PA.enabled === false || document.hidden || !ov.isConnected || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
      ov.querySelectorAll('.plan').forEach((pl, pi) => pl.querySelectorAll('.pr .rl').forEach((rl, k) => { if (!rl.animate) return;
        const e = +rl.style.getPropertyValue('--e');
        rl.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(' + (-e * 1.1) + 'em)' }], { duration: pdur + k * 90, delay: pi * pstag, easing: 'cubic-bezier(.2,.75,.2,1)' }); }));
    };
    if (PA.enabled !== false) { pT = setTimeout(playPrice, 450); pI = setInterval(playPrice, Math.max(1000, Math.max(+PA.interval || 3, pdur / 1000 + .5 + pstag * 2 / 1000) * 1000)); }
    ov.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('a[data-plan]')) { e.preventDefault(); e.target.click(); } });
    ov.addEventListener('click', e => {
      if (e.target === ov || e.target.closest('[data-close]')) return close();
      const b = e.target.closest('[data-plan]'); if (!b) return;
      const p = V.plans.find(x => x.id === b.dataset.plan); if (!p) return;
      const detail = { plan: p, person: name, source: 'jadwal-kerja' };
      (emitFrom || box).dispatchEvent(new CustomEvent('jadwalkerja:verify', { detail, bubbles: true, composed: true }));
      try { if (typeof V.onSelect === 'function') V.onSelect(detail); } catch (err) { console.error(err); }
      if (b.dataset.faProduct !== undefined && document.querySelector('script[src*="fa-checkout"]')) {   // teruskan ke Fixs.Arts Checkout
        const x = document.createElement('a'); x.hidden = true; x.setAttribute('data-fa-product', b.dataset.faProduct); x.setAttribute('data-fa-package', b.dataset.faPackage);
        document.body.appendChild(x); x.click(); setTimeout(() => x.remove(), 0); return;
      }
      if (p.url) window.open(rep(p.url, p, true), '_blank', 'noopener');
      if (V.afterSelect === 'close') return close();
      ov.querySelector('.dlg').innerHTML = '<button class="x" data-close aria-label="' + esc(V.closeText) + '">&times;</button><div class="done">' + iconTag(p.icon || vIcon, 'ok', '', 'pi') + '<h3>' + esc(p.name) + '</h3><p>' + esc(rep(V.selectedText, p)) + '</p><button class="pb" style="--pc:' + esc(p.color || '#1b8fe6') + '" data-close>' + esc(V.closeText) + '</button></div>'; fixImgs(ov);
    });
    const x = ov.querySelector('.x'); if (x) x.focus();
    return { close };
  }

  // dipanggil dari script lain: JadwalKerja.openVerify('Nama', { verify: { plans: [...] } })
  function openVerify(name, user) {
    const C = merge(DEFAULTS, user || {});
    const host = document.createElement('div'); document.body.appendChild(host);
    const m = openVerifyModal(mount(host.attachShadow({ mode: 'open' }), C), C, name, host, () => host.remove());
    if (!m) host.remove();
    return m;
  }

  function init(root, user) {
    const host = typeof root === 'string' ? document.querySelector(root) : root;
    if (!host) return;
    if (host.__jkDestroy) host.__jkDestroy();
    const C = merge(DEFAULTS, user || {}), X = C.texts, Th = C.theme, DT = C.data;
    const B0 = C.badge || {};                 // kompatibel dengan config lama (badge.icon / badge.label)
    if (B0.icon || B0.label) B0.types = (B0.types || []).map(t => t.id === B0.verifiedType ? Object.assign({}, t, B0.icon ? { icon: B0.icon } : {}, B0.label ? { label: B0.label } : {}) : t);
    const sh = host.shadowRoot || host.attachShadow({ mode: 'open' });
    const box = mount(sh, C), $ = s => sh.querySelector(s);

    const calBtn = () => (C.calendar || {}).enabled === false ? '' : '<button class="cb" type="button" data-cal aria-haspopup="dialog" aria-label="' + esc(X.calendar) + '" title="' + esc(X.calendar) + '"><svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3.5\" y=\"5\" width=\"17\" height=\"15.5\" rx=\"3\"/><path d=\"M3.5 10h17M8 3v4M16 3v4\"/></svg></button>';
    const ORDER = (() => { const A = ['name', 'id', 'role'], o = (Array.isArray(C.infoOrder) ? C.infoOrder : []).filter((x, i, a) => A.includes(x) && a.indexOf(x) === i); return o.concat(A.filter(x => !o.includes(x))); })();
    const GRIP = '<i class="grip" data-grip title="Geser untuk mengubah urutan" aria-hidden="true"></i>';
    const BLK = {
      name: '<div class="nm' + (C.badge && C.badge.trigger === 'hover' ? ' hover' : '') + '" data-blk="name">' + GRIP + '<b id="name"></b><span class="bds" id="bds"></span></div>',
      id: '<div class="pid" id="pid" data-blk="id" hidden></div>',
      role: '<div class="rb" data-blk="role">' + GRIP + '<span id="role" data-edit="rolePosition"></span></div>'
    };
    const whoInner = ORDER.map(k => BLK[k]).join('');
    const calRow = () => (C.calendar || {}).enabled === false ? '' : '<div class="calrow"><button type="button" class="cl-link" data-cal data-edit="texts.viewCalendar">' + esc(X.viewCalendar) + '<i></i></button>' + calBtn() + '</div>';
    box.innerHTML = '<div class="card" id="card"><div class="top"><div class="ttl"><div class="lb" data-edit="texts.label">' + esc(X.label) + '</div><h2 id="title" data-edit="texts.title"></h2></div><div class="tr">' +
      (C.showViewAll ? '<button class="va" id="vall" type="button" data-viewall hidden></button>' : '') +
      (C.showSearch ? '<div class="search" data-edit="texts.searchPlaceholder"><svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' +
        '<input id="q" type="text" placeholder="' + esc(X.searchPlaceholder) + '" autocomplete="off"><div class="sugg" id="sugg" hidden></div></div>' : '') + '</div></div>' +
      '<div id="single"><hr><div class="scroll"><div id="grid" class="grid' + (C.uppercase ? ' up' : '') + '"></div></div>' +
      '<div class="foot"><div class="who ' + (C.rolePosition === 'beside' ? 'beside' : 'below') + '">' + whoInner + '</div><div class="navw"><div class="nav"><button class="tb" id="today" data-today data-edit="texts.todayButton" hidden>' + esc(X.todayButton) + '</button>' +
      '<button id="prev" data-w="-1" aria-label="' + esc(X.prevWeek) + '">&#8249;</button><span class="range" id="range"></span>' +
      '<button id="next" data-w="1" aria-label="' + esc(X.nextWeek) + '">&#8250;</button></div>' + calRow() + '</div></div></div>' +
      '<div class="lv' + (C.uppercase ? ' up' : '') + '" id="lv" hidden><div class="lt" id="lt"></div><div class="ls" id="ls"></div></div><div class="jks" id="jks" hidden></div></div>';

    let tipT; let data = null, w0 = null, nW = 1, wi = 0, pi = 0, dead = false, lastKey = new Date().toDateString(), loaded = false, expanded = !!(C.list && C.list.startExpanded), lq = '';
    const virt = {};
    let cp = false, view = '', selDay = null, flt = '', rflt = '', fopen = false, openRow = -1, animNext = '', lastView = '', lastInd = null, animT = 0;
    const pins = new Set(); try { JSON.parse(localStorage.getItem(LS + 'pins') || '[]').forEach(n => pins.add(nk(n))); } catch (e) {}
    const animOn = () => (C.animation || {}).enabled !== false && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    const spd = () => { const v = +(C.animation || {}).speed; return v > 0 ? v : 1; };
    if ((C.animation || {}).stagger != null) box.style.setProperty('--jk-stg', (+C.animation.stagger || 0) + 'ms');
    box.style.setProperty('--jk-spd', spd());
    { const SZ = C.sizes || {}, px = (v, d) => { v = parseFloat(v); return (v >= 8 && v <= 96 ? v : d) + 'px'; };
      [['name', 22, 18], ['id', 16, 16], ['role', 14, 14]].forEach(([k, d, dm]) => { box.style.setProperty('--fs-' + k, px(SZ[k], d)); box.style.setProperty('--fs-' + k + '-m', px(SZ[k + 'Compact'], dm)); }); }

    function resolve(code) {
      const v = sym(code); if (!v) return null;
      const k = nk(v), match = (s, k2) => [s.key, s.symbol, s.label].concat(s.aliases || []).some(a => a && nk(a) === k2);
      let s = C.shifts.find(x => match(x, k));
      if (!s && data && data.legend[k]) { const lk2 = nk(data.legend[k]); s = C.shifts.find(x => match(x, lk2)); }
      return s || virt[k] || (virt[k] = Object.assign({ key: k, label: (data && data.legend[k]) || v }, C.unknownShift));
    }
    const ws = d => addDays(sod(d), -((d.getDay() - C.weekStart + 7) % 7));
    const todayWeek = () => {                           // minggu hari ini (kalau di luar data: minggu terdekat)
      if (C.startWeek !== 'today') return 0;
      const t = sod(new Date()), c = t < data.base ? data.base : t > data.end ? data.end : t;
      return Math.max(0, Math.min(nW - 1, Math.round((ws(c) - w0) / WEEK)));
    };

    // ---- label / badge ----
    function badgeInfo(name) {
      const B = C.badge || {}; if (!B.enabled) return null;
      const types = B.types || [], o = (B.people || []).find(p => p && nk(p.name) === nk(name));
      const ls = o && o.enabled !== false ? (o.labels || [{ id: B.verifiedType, icon: o.icon, label: o.label }]) : [], items = [];
      let verified = false;
      ls.forEach(l => { const it = typeof l === 'string' ? { id: l } : l, ti = types.findIndex(t => t.id === it.id); if (ti < 0) return;
        if (types[ti].id === B.verifiedType) verified = true;                 // label disembunyikan (enabled:false) tetap dihitung verified
        if (it.enabled === false) return;
        items.push({ ti, icon: it.icon || types[ti].icon, label: it.label || types[ti].label, edit: 'badge.types.' + ti + '.label' }); });
      return { items, verified };
    }
    function hideTip() { clearTimeout(tipT); sh.querySelectorAll('.tip.show').forEach(t => t.classList.remove('show')); }
    function badgeHTML(P, list) {                       // list = tampil di dalam daftar (lebih ringkas)
      const B = C.badge || {}, L = C.list || {}, info = badgeInfo(P.name); if (!info) return '';
      const U = B.unverified || {}, items = info.items.slice(), showU = !info.verified && U.enabled !== false && (!list || L.showUnverified);
      if (showU) items.unshift({ icon: U.icon, label: U.label, un: true, edit: 'badge.unverified.label' });
      const sz = list ? (L.badgeSize || '16px') : (B.size || '20px'), click = B.trigger === 'click', always = !list && B.trigger === 'always';
      let h = items.map(it => '<span class="vbw"><button class="vb" type="button" data-edit="' + esc(it.edit) + '"' + (list ? ' title="' + esc(it.label || '') + '"' : '') + ' aria-label="' + esc(it.label || 'Label') + '">' + iconTag(it.icon, it.un ? 'no' : 'ok', sz) + '</button>' +
        (list ? (click && it.label ? '<span class="tip fx">' + esc(it.label) + '</span>' : '') : '<span class="tip' + (always ? ' inline' : '') + '"' + (!it.label || B.trigger === 'none' ? ' hidden' : '') + '>' + esc(it.label) + '</span>') + '</span>').join('');
      const bt = U.button || {};
      if (!list && showU && bt.enabled !== false && (C.verify || {}).enabled !== false && ((C.verify || {}).plans || []).length)
        h += '<button class="gv" type="button" data-getverified data-edit="badge.unverified.button.text" style="color:' + esc(bt.color) + ';background:' + esc(bt.bg) + ';border-color:' + esc(bt.border) + '">' + esc(bt.text) + '</button>';
      return h;
    }
    function renderBadges(P) { hideTip(); const w = $('#bds'); w.innerHTML = P ? badgeHTML(P, false) : ''; fixImgs(w); }
    const openGV = n => openVerifyModal(box, C, n || (data && data.people[pi] ? data.people[pi].name : ''), host, null);

    // ---- warna nama (solid / gradasi / gradasi berjalan) ----
    function nameStyle(name) {
      const NS = C.nameStyle || {}, o = (NS.people || []).find(p => p && p.enabled !== false && nk(p.name) === nk(name)), st = o || NS.default || {}, bg = st.bg || '';
      if (!bg) return { cls: '', style: '' };
      if (!/gradient/i.test(bg)) return { cls: '', style: 'color:' + bg };
      const cols = bg.match(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/gi) || [];
      if (st.animate && cols.length > 1) return { cls: 'ngr ani', style: 'background-image:linear-gradient(90deg,' + cols.concat(cols[0]).join(',') + ');background-size:200% 100%;animation-duration:' + (st.speed || '3s') };
      return { cls: 'ngr', style: 'background-image:' + bg };
    }

    // ---- minggu: header tanggal + bar shift ----
    function cellsFor(P, start) {
      const out = [];
      for (let i = 0; i < 7; i++) { const d = addDays(start, i), inM = inMonth(d); out.push({ inM, s: inM ? resolve(valAt(P, d)) : null }); }
      return out;
    }
    function headHTML(start, off, today, pickable) {
      let h = '';
      for (let i = 0; i < 7; i++) {
        const d = addDays(start, i), inM = inMonth(d), t = d.getTime();
        h += '<div class="d' + (inM ? '' : ' out') + (C.highlightToday && t === today.getTime() ? ' today' : '') + (pickable && selDay && t === selDay.getTime() ? ' sel' : '') + '" style="grid-column:' + (i + 1 + off) + '"' + (pickable && inM ? ' data-day="' + t + '"' : '') + '><span class="dn" data-edit="texts.dayNames">' +
          esc(X.dayNames[d.getDay()]) + '</span><b class="dt" data-edit="dateFormat">' + esc(fmt(d, C.dateFormat, X)) + '</b></div>';
      }
      return h;
    }
    function barsHTML(cells, start, off, list) {
      let h = '';
      for (let i = 0; i < 7;) {
        const s = cells[i].s;
        if (!s) { if (!list && X.emptyDay && cells[i].inM) h += '<div class="em" style="grid-column:' + (i + 1 + off) + '">' + esc(X.emptyDay) + '</div>'; i++; continue; }
        let j = i; while (C.mergeSameShift && j + 1 < 7 && cells[j + 1].s === s) j++;
        const span = j - i + 1, a = fmt(addDays(start, i), '{DD} {MMM}', X), b = fmt(addDays(start, j), '{DD} {MMM}', X), si = C.shifts.indexOf(s);
        h += '<div class="bar' + (span === 1 && String(s.label).length > C.compactLabelChars ? ' s1' : '') + '" data-edit="' + (si >= 0 ? 'shifts.' + si + '.label' : 'unknownShift.bg') + '" style="grid-column:' + (i + 1 + off) + '/span ' + span + ';--i:' + i +
          ';background:' + esc(s.bg) + ';color:' + esc(s.color) + '" title="' + esc(s.label + (s.time ? ' (' + s.time + ')' : '') + ' · ' + (a === b ? a : a + ' - ' + b)) + '"><span>' + esc(s.label) + '</span>' +
          (!list && C.showTime && s.time ? '<small>' + esc(s.time) + '</small>' : '') + '</div>';
        i = j + 1;
      }
      return h;
    }
    function navHTML(start) {
      return '<button data-w="-1" aria-label="' + esc(X.prevWeek) + '"' + (wi <= 0 ? ' disabled' : '') + '>&#8249;</button><span class="range">' + esc(fmt(start, '{DD} {MMM}', X) + ' - ' + fmt(addDays(start, 6), '{DD} {MMM} {YYYY}', X)) +
        '</span><button data-w="1" aria-label="' + esc(X.nextWeek) + '"' + (wi >= nW - 1 ? ' disabled' : '') + '>&#8250;</button>' + calBtn() + (C.showTodayButton && wi !== todayWeek() ? '<button class="tb" data-today>' + esc(X.todayButton) + '</button>' : '');
    }

    // ---- ID karyawan + tombol salin ----
    const idMap = new Map(Object.entries(C.ids || {}).map(([n, v]) => [nk(n), String(v == null ? '' : v).trim()]));
    const idOf = P => idMap.get(nk(P.name)) || '';
    let lastPid = '';
    const copyIcons = '<svg class="ci" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15"/></svg><svg class="ck" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    function renderId(P) {
      const el = $('#pid'); if (!el) return; const IS = C.idStyle || {}, id = IS.enabled === false ? '' : idOf(P);
      el.hidden = !id; if (!id) { lastPid = ''; return; }
      const sig = nk(P.name) + '|' + id; if (sig === lastPid && el.firstChild) return;
      const changed = lastPid !== ''; lastPid = sig;
      el.style.setProperty('--idc', IS.color || '#2f8fe6'); el.style.setProperty('--idl', IS.labelColor || '#6b6b76');
      el.innerHTML = GRIP + '<span class="idl" data-edit="texts.idLabel">' + esc(X.idLabel) + ' :</span><span class="idv" data-edit="id:' + esc(P.name) + '">' + esc(id) + '</span>' +
        (IS.copy === false ? '' : '<button type="button" class="idc" data-copyid="' + esc(id) + '" aria-label="' + esc(X.copyId) + '" title="' + esc(X.copyId) + '">' + copyIcons + '<span class="idt" role="status">' + esc(X.copied) + '</span></button>');
      if (changed && animOn()) { el.classList.remove('idin'); void el.offsetWidth; el.classList.add('idin'); }
    }
    const copyText = t => {                               // API clipboard dulu; kalau ditolak / tidak ada, pakai cara lama (execCommand)
      const legacy = () => new Promise((res, rej) => { try { const ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-999px;top:0;opacity:0'; document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); ok ? res() : rej(new Error('copy')); } catch (e) { rej(e); } });
      try { if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t).catch(legacy); } catch (e) {}
      return legacy();
    };
    // ---- mode edit: geser baris nama / ID / jabatan untuk mengubah urutan ----
    const docOn = []; let od = null;
    const blkOrder = who => [...who.children].filter(x => x.dataset && x.dataset.blk).map(x => x.dataset.blk);
    const dOn = (t, f) => { document.addEventListener(t, f); docOn.push([t, f]); };
    box.addEventListener('pointerdown', e => {
      const g = e.target.closest && e.target.closest('[data-grip]'); if (!g || !box.classList.contains('edit')) return;
      const blk = g.closest('[data-blk]'); if (!blk) return; e.preventDefault(); e.stopPropagation();
      od = { blk, who: blk.parentElement, pid: e.pointerId, start: blkOrder(blk.parentElement).join() }; blk.classList.add('dragging');
    });
    dOn('pointermove', e => {
      if (!od || e.pointerId !== od.pid) return;
      const sibs = [...od.who.children].filter(x => x.dataset && x.dataset.blk && x !== od.blk && !x.hidden);
      const before = sibs.find(x => { const r = x.getBoundingClientRect(); return e.clientY < r.top + r.height / 2 || (e.clientY < r.bottom && e.clientX < r.left + r.width / 2); });
      if (before) { if (od.blk.nextElementSibling !== before) od.who.insertBefore(od.blk, before); }
      else if (sibs.length && od.blk.previousElementSibling !== sibs[sibs.length - 1]) sibs[sibs.length - 1].after(od.blk);
    });
    const endOd = e => {
      if (!od || e.pointerId !== od.pid) return; const d = od; od = null; d.blk.classList.remove('dragging');
      const o = blkOrder(d.who); if (o.join() !== d.start) { C.infoOrder = o; try { host.dispatchEvent(new CustomEvent('jadwalkerja:reorder', { detail: { order: o }, bubbles: true })); } catch (e2) {} }
    };
    dOn('pointerup', endOd); dOn('pointercancel', endOd);

    // ---- helper v5: HP / hari / filter / pin / live ----
    const trc = new WeakMap(), tr = s => { if (!s) return null; if (!trc.has(s)) trc.set(s, parseTime(s.time)); return trc.get(s); };
    const hasTimes = () => C.shifts.some(s => tr(s));
    const isOff = s => !!s && (s.key === 'off' || nk(s.label) === 'off');
    const divOf = role => {                               // divisi dari jabatan: buang kata level di depan (Leader / Staff)
      const R = C.roleFilter || {}, r = String(role || '').trim(); if (R.mode === 'role') return r;
      const sw = (R.stripWords || []).map(nk), w = r.split(/\s+/); while (w.length > 1 && sw.includes(nk(w[0]))) w.shift(); return w.join(' ');
    };
    const inMonth = d => !!data && d >= data.base && d <= data.end;                   // tanggal ada di rentang data (semua bulan)
    const valAt = (P, d) => P.days[Math.round((sod(d) - data.base) / 86400000)];
    const shiftOn = (P, d) => inMonth(d) ? resolve(valAt(P, d)) : null;
    const shortLbl = s => s.short || String(s.label).replace(/^shift\s+/i, '').slice(0, 5);
    const measure = () => { const w = box.clientWidth, n = w > 0 && w < (+(C.responsive || {}).breakpoint || 640); if (n !== cp) { cp = n; return true; } return false; };
    const curView = () => { let v = view || (C.list || {}).view || 'auto'; if (v === 'timeline') v = 'time'; if (v === 'auto') v = cp ? 'day' : 'week'; if (v === 'time' && !hasTimes()) v = cp ? 'day' : 'week'; return v; };
    function fixSel() {                                   // hari terpilih harus ada di minggu yang tampil dan di dalam bulan
      const start = addDays(w0, wi * 7), t = sod(new Date());
      if (selDay && selDay >= start && selDay <= addDays(start, 6) && inMonth(selDay)) return;
      const days = Array.from({ length: 7 }, (_, i) => addDays(start, i)).filter(inMonth);
      selDay = days.find(d => d.getTime() === t.getTime()) || (selDay && days.find(d => d.getDay() === selDay.getDay())) || days[0] || start;
    }
    function isLive(P) {                                  // sedang bertugas (hanya jika hari terpilih = hari ini dan shift punya jam)
      if ((C.live || {}).enabled === false || !selDay) return false;
      const now = new Date(), t0 = sod(now), nm = now.getHours() * 60 + now.getMinutes();
      if (selDay.getTime() !== t0.getTime()) return false;
      const a = tr(shiftOn(P, t0)); if (a && nm >= a.s && nm < a.e) return true;
      const b = tr(shiftOn(P, addDays(t0, -1))); return !!(b && b.e > 1440 && nm + 1440 < b.e);
    }
    const starSvg = on => '<svg viewBox="0 0 24 24" width="16" height="16" fill="' + (on ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9-4.3-4.1 5.9-.8z"/></svg>';
    const isPinned = i => pins.has(nk(data.people[i].name));
    const pinBtn = i => { if ((C.pin || {}).enabled === false) return ''; const on = isPinned(i), t = on ? X.unpin : X.pin;
      return '<button class="pinb' + (on ? ' on' : '') + '" type="button" data-pin="' + i + '" aria-pressed="' + on + '" title="' + esc(t) + '" aria-label="' + esc(t) + '">' + starSvg(on) + '</button>'; };
    function togglePin(i) { const k = nk(data.people[i].name); pins.has(k) ? pins.delete(k) : pins.add(k); try { localStorage.setItem(LS + 'pins', JSON.stringify([...pins])); } catch (e) {} update(); }
    const pill = (s, cls, tm) => { const si = C.shifts.indexOf(s);
      return '<div class="bar ' + (cls || '') + '" data-edit="' + (si >= 0 ? 'shifts.' + si + '.label' : 'unknownShift.bg') + '" style="background:' + esc(s.bg) + ';color:' + esc(s.color) + '" title="' + esc(s.label + (s.time ? ' (' + s.time + ')' : '')) + '"><span>' + esc(s.label) + '</span>' + (tm && s.time ? '<small>' + esc(s.time) + '</small>' : '') + '</div>'; };
    function nameHTML(o, dayLike) {
      const L = C.list || {}, P = o.p, ns = nameStyle(P.name), bd = L.showBadges !== false ? badgeHTML(P, true) : '', exp = cp || L.clickName === 'expand', pk = !exp && L.clickName !== 'none';
      return pinBtn(o.i) + '<div class="nb"><div class="n1">' + (isLive(P) ? '<i class="lvd" title="' + esc(X.live) + '"></i>' : '') + '<b class="' + ns.cls + '" style="' + esc(ns.style) + '"' + (pk ? ' data-pick="' + o.i + '"' : '') + ' data-edit="person:' + esc(P.name) + '">' + esc(P.name) + '</b>' +
        (bd ? '<span class="bds">' + bd + '</span>' : '') + '</div>' + ((L.showRole || (dayLike && C.showRole !== false)) && P.role ? '<small>' + esc(P.role) + '</small>' : '') + '</div>';
    }
    const emptyHTML = () => '<div class="msg">' + esc(X.noPerson) + '</div>';
    const skeletonHTML = () => (C.skeleton === false || !animOn()) ? '<div class="msg">' + esc(X.loading) + '</div>' : '<div class="sk" aria-label="' + esc(X.loading) + '"><i></i><i></i><i></i><i></i></div>';

    function weekMini(o) {                                // jadwal 7 hari orang itu (dibuka dari baris di mode per hari)
      const start = addDays(w0, wi * 7), today = sod(new Date());
      return '<div class="dd"><div class="wm">' + Array.from({ length: 7 }, (_, k) => { const d = addDays(start, k), s = shiftOn(o.p, d), t = d.getTime();
        return '<div class="wc' + (inMonth(d) ? '' : ' out') + (t === today.getTime() ? ' today' : '') + (selDay && t === selDay.getTime() ? ' sel' : '') + '"><span>' + esc(X.dayNames[d.getDay()].slice(0, 3)) + '</span><b>' + d.getDate() + '</b>' +
          (s ? '<i class="mp" style="background:' + esc(s.bg) + ';color:' + esc(s.color) + '" title="' + esc(s.label) + '">' + esc(shortLbl(s)) + '</i>' : '<i class="mp none">&ndash;</i>') + '</div>'; }).join('') +
        '</div><button class="ow" type="button" data-pick="' + o.i + '">' + esc(X.openWeek) + ' &#8250;</button></div>';
    }
    function dayHTML(rows) {
      const exp = cp || (C.list || {}).clickName === 'expand';
      return '<div class="dl">' + (rows.length ? rows.map((o, n) => { const s = o.s, open = exp && openRow === o.i;
        return '<div class="dw' + (open ? ' open' : '') + '" data-k="' + o.i + '" style="--i:' + Math.min(n, 14) + '"><div class="dr"' + (exp ? ' data-xp="' + o.i + '" role="button" tabindex="0" aria-expanded="' + open + '"' : '') + '><div class="dn1">' + nameHTML(o, true) + '</div>' +
          '<div class="dp">' + (s ? pill(s, '', true) : '<div class="dnone">&ndash;</div>') + '</div>' + (exp ? '<i class="chev"></i>' : '') + '</div>' + (open ? weekMini(o) : '') + '</div>'; }).join('') : emptyHTML()) + '</div>';
    }
    function timelineHTML(rows) {
      const ts = C.shifts.map(tr).filter(Boolean); let mn = Math.min(...ts.map(t => t.s)), mx = Math.max(...ts.map(t => t.e)); mn = Math.floor(mn / 60) * 60; mx = Math.ceil(mx / 60) * 60;
      const n = Math.max(1, (mx - mn) / 60), pos = m => (m - mn) / (mx - mn) * 100;
      let ticks = ''; for (let k = 0; k <= n; k++) ticks += '<span class="tk' + (k === 0 ? ' f' : '') + '" style="left:' + (k / n * 100) + '%">' + pad((mn / 60 + k) % 24) + '</span>';
      const now = new Date(), nm = now.getHours() * 60 + now.getMinutes(); let nl = '';
      if (selDay.getTime() === sod(now).getTime()) { const m = nm >= mn ? nm : nm + 1440; if (m >= mn && m <= mx) nl = '<i class="nowl" style="left:' + pos(m) + '%"></i>'; }
      const cell = o => { const s = o.s; if (!s) return ''; const t = tr(s);
        if (!t) return '<span class="tchip" style="background:' + esc(s.bg) + ';color:' + esc(s.color) + '">' + esc(shortLbl(s)) + '</span>';
        const l = pos(t.s), w = pos(t.e) - l; return '<div class="tbar" style="left:' + l + '%;width:' + w + '%;background:' + esc(s.bg) + ';color:' + esc(s.color) + '" title="' + esc(s.label + ' (' + s.time + ')') + '"><span>' + esc(shortLbl(s)) + '</span><small>' + esc(s.time) + '</small></div>'; };
      return '<div class="tl" style="--n:' + n + '"><div class="tlh"><div class="tlc"></div><div class="tlt">' + ticks + nl + '</div></div>' +
        (rows.length ? rows.map((o, k) => '<div class="tlr" data-k="' + o.i + '" style="--i:' + Math.min(k, 14) + '"><div class="tlc">' + nameHTML(o, true) + '</div><div class="tlt">' + cell(o) + nl + '</div></div>').join('') : emptyHTML()) + '</div>';
    }
    function tableHTML(rows, start, today) {
      return '<div class="li"><div class="lh"><div class="lnav">' + navHTML(start) + '</div>' + headHTML(start, 1, today, true) + '</div>' +
        (rows.length ? rows.map((o, n) => '<div class="lr" data-k="' + o.i + '" style="--i:' + Math.min(n, 14) + '"><div class="ln">' + nameHTML(o, false) + '</div>' + barsHTML(cellsFor(o.p, start), start, 1, true) + '</div>').join('') : emptyHTML()) + '</div>';
    }
    function dayChips(start) {
      const today = sod(new Date()); let h = '<div class="dch"><i class="ind"></i>';
      for (let i = 0; i < 7; i++) { const d = addDays(start, i), t = d.getTime();
        h += '<button type="button" class="dc' + (selDay.getTime() === t ? ' sel' : '') + (t === today.getTime() ? ' today' : '') + '" data-day="' + t + '"' + (inMonth(d) ? '' : ' disabled') + '><span>' + esc(X.dayNames[d.getDay()].slice(0, 3)) + '</span><b>' + d.getDate() + '</b></button>'; }
      return h + '</div>';
    }
    function placeInd() {                                 // penanda hari terpilih meluncur dari posisi sebelumnya
      const ind = $('#lt .ind'), cur = $('#lt .dc.sel'); if (!ind || !cur) { lastInd = null; return; }
      const l = cur.offsetLeft, w = cur.offsetWidth;
      if (lastInd && animOn()) { ind.style.transition = 'none'; ind.style.transform = 'translateX(' + lastInd.l + 'px)'; ind.style.width = lastInd.w + 'px'; void ind.offsetWidth; ind.style.transition = ''; }
      ind.style.transform = 'translateX(' + l + 'px)'; ind.style.width = w + 'px'; lastInd = { l, w };
    }
    function toolbarHTML(start, v, cnt, dv) {
      const L = C.list || {}, views = [['week', X.viewWeek, 'texts.viewWeek'], ['day', X.viewDay, 'texts.viewDay']].concat(hasTimes() ? [['time', X.viewTimeline, 'texts.viewTimeline']] : []);
      const seg = L.viewSwitch !== false && views.length > 1 ? '<div class="seg" role="tablist">' + views.map(a => '<button type="button" role="tab" class="' + (v === a[0] ? 'on' : '') + '" aria-selected="' + (v === a[0]) + '" data-view="' + a[0] + '" data-edit="' + a[2] + '">' + esc(a[1]) + '</button>').join('') + '</div>' : '';
      // isi filter: chip divisi, ringkasan, chip shift
      let fp = '';
      if (dv && dv.list.length > 1) { const dch = (k, l, n, edit) => '<button type="button" class="ch' + (rflt === k ? ' on' : '') + '" data-div="' + esc(k) + '"' + (edit ? ' data-edit="texts.allDivisions"' : '') + '>' + esc(l) + '<i>' + n + '</i></button>';
        fp += '<div class="sr dvr"><div class="chs">' + dch('', X.allDivisions, dv.total, true) + dv.list.map(d => dch(d.k, d.l, dv.n[d.k])).join('') + '</div></div>'; }
      const sOn = (C.summary || {}).enabled !== false, fOn = (C.filters || {}).enabled !== false;
      if (sOn || fOn) {
        const isT = selDay.getTime() === sod(new Date()).getTime(), chip = (k, l, n, bg) => '<button type="button" class="ch' + (flt === k ? ' on' : '') + '" data-f="' + esc(k) + '">' + (bg ? '<span class="sw" style="background:' + esc(bg) + '"></span>' : '') + esc(l) + '<i>' + n + '</i></button>';
        fp += '<div class="sr">' + (sOn ? '<div class="sum" data-edit="texts.summary"><i class="sdot"></i><span>' + esc(String(X.summary).replace(/\{day\}/g, isT ? X.todayLabel : fmt(selDay, '{dddd}, {DD} {MMM}', X)).replace(/\{on\}/g, cnt.on).replace(/\{off\}/g, cnt.off)) + '</span></div>' : '') +
          (fOn ? '<div class="chs">' + chip('', X.all, cnt.all, '') + C.shifts.filter(s => cnt.by[s.key]).map(s => chip(s.key, shortLbl(s), cnt.by[s.key], s.bg)).join('') + '</div>' : '') + '</div>';
      }
      const nAct = (rflt ? 1 : 0) + (flt ? 1 : 0), fold = !!fp && (C.filters || {}).collapsed !== false;   // collapsed: filter disembunyikan di balik tombol Filter
      const fbtn = fold ? '<button type="button" class="fbtn' + (fopen ? ' on' : '') + '" data-ftoggle aria-expanded="' + fopen + '" aria-label="' + esc(X.filter) + '"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h18l-7 8.5V19l-4 2v-7.5z"/></svg><span data-edit="texts.filter">' + esc(X.filter) + '</span>' + (nAct ? '<i class="fbd">' + nAct + '</i>' : '') + '</button>' : '';
      let h = '<div class="lt1"><div class="lt1a">' + seg + fbtn + '</div>' + (v !== 'week' ? '<div class="lnav2">' + navHTML(start) + '</div>' : '') + '</div>';
      if (fp) { const rs = nAct ? '<div class="sr"><button type="button" class="fr" data-freset>' + esc(X.resetFilter) + '</button></div>' : ''; h += fold ? '<div class="fp' + (fopen ? ' open' : '') + '"><div class="fpi">' + fp + rs + '</div></div>' : fp; }
      return h + (v !== 'week' ? dayChips(start) : '');
    }

    // ---- daftar semua karyawan (View All): tampilan minggu (tabel) / hari / timeline ----
    function renderList(start, today) {
      const L = C.list || {}, ls = $('#ls'), lt = $('#lt'), keep = ls.scrollTop, t = nk(lq), v = curView();
      fixSel();
      const all0 = data.people.map((p, i) => ({ p, i, s: shiftOn(p, selDay) })), cnt = { all: 0, on: 0, off: 0, by: {} }, dv = { list: [], n: {}, total: all0.length };
      if ((C.roleFilter || {}).enabled !== false) all0.forEach(o => { const d = divOf(o.p.role), k = nk(d); if (!d) return; if (!dv.n[k]) { dv.n[k] = 0; dv.list.push({ k, l: d }); } dv.n[k]++; });
      if (rflt && !dv.n[rflt]) rflt = '';
      const all = rflt ? all0.filter(o => nk(divOf(o.p.role)) === rflt) : all0;
      all.forEach(o => { if (!o.s) return; cnt.all++; if (isOff(o.s)) cnt.off++; else cnt.on++; cnt.by[o.s.key] = (cnt.by[o.s.key] || 0) + 1; });
      if (flt && !cnt.by[flt]) flt = '';
      const rows = all.filter(o => (!t || nk(o.p.name).includes(t) || nk(o.p.role).includes(t)) && (!flt || (o.s && o.s.key === flt)))
        .map((o, n) => ({ o, n })).sort((a, b) => (isPinned(b.o.i) ? 1 : 0) - (isPinned(a.o.i) ? 1 : 0) || a.n - b.n).map(x => x.o);
      lt.innerHTML = toolbarHTML(start, v, cnt, dv); placeInd();
      ls.innerHTML = v === 'week' ? tableHTML(rows, start, today) : v === 'time' ? timelineHTML(rows) : dayHTML(rows);
      fixImgs(ls); ls.style.maxHeight = cp ? (L.heightCompact || 'none') : (L.height || '380px'); ls.style.setProperty('--lc', cp ? '136px' : (L.nameWidth || '240px')); ls.scrollTop = keep;
      lv_sync(v);
    }
    const lv_sync = v => { const lv = $('#lv'); lv.dataset.v = v; };
    function agendaHTML(P, start, today) {                // HP: jadwal 1 orang per hari, ke bawah
      let h = '';
      for (let i = 0; i < 7; i++) { const d = addDays(start, i), m = inMonth(d), s = m ? resolve(valAt(P, d)) : null; if (!m) continue;   // hari di luar bulan tidak ditampilkan
        h += '<div class="ar' + (m ? '' : ' out') + (C.highlightToday && d.getTime() === today.getTime() ? ' today' : '') + '" style="--i:' + i + '"><div class="ad"><span class="dn" data-edit="texts.dayNames">' + esc(X.dayNames[d.getDay()]) + '</span><b class="dt" data-edit="dateFormat">' + esc(fmt(d, C.dateFormat, X)) + '</b></div>' +
          (s ? pill(s, '', C.showTime) : '<div class="anone">' + (m ? esc(X.emptyDay || '–') : '') + '</div>') + '</div>'; }
      return h;
    }

    // ---- animasi ----
    function snapRows() {
      const ls = $('#ls'); if (!ls || $('#lv').hidden) return null; const top = ls.getBoundingClientRect().top, m = new Map();
      ls.querySelectorAll('[data-k]').forEach(el => m.set(el.dataset.k, el.getBoundingClientRect().top - top)); return m.size ? m : null;
    }
    function play(an, snap, h0, modeChanged, target) {
      if (!animOn()) return;
      const sp = spd(), ease = 'cubic-bezier(.3,.8,.3,1)';
      if (an) { ['in', 'l', 'r', 'dy'].forEach(c => target.classList.remove('a-' + c)); void target.offsetWidth; target.classList.add('a-' + an); clearTimeout(animT); animT = setTimeout(() => target.classList.remove('a-' + an), 1500 / sp); }
      if (snap) {
        const ls = $('#ls'), top = ls.getBoundingClientRect().top;
        ls.querySelectorAll('[data-k]').forEach(el => { const o = snap.get(el.dataset.k), t = el.getBoundingClientRect().top - top;
          if (o == null) el.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260 / sp, easing: ease });
          else if (Math.abs(o - t) > 1) el.animate([{ transform: 'translateY(' + (o - t) + 'px)' }, { transform: 'none' }], { duration: 300 / sp, easing: ease }); });
      }
      if (modeChanged && an === 'in' && h0) {
        const card = $('#card'), h1 = card.offsetHeight;
        if (Math.abs(h1 - h0) > 4 && card.animate) { card.style.overflow = 'hidden'; const a = card.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 340 / sp, easing: ease }); a.onfinish = a.oncancel = () => { card.style.overflow = ''; }; }
      }
    }
    // ---- kalender lompat tanggal: pilih tahun / bulan / hari ----
    let calClose = null;
    function goTo(d) {
      if (!data) return; d = sod(d); if (d < data.base) d = data.base; if (d > data.end) d = data.end;
      const nw = Math.round((ws(d) - w0) / WEEK), old = wi; selDay = d; wi = nw; openRow = -1; animNext = nw > old ? 'r' : nw < old ? 'l' : 'dy'; update();
    }
    function openCal() {
      if ((C.calendar || {}).enabled === false || !data) return;
      if (calClose) { calClose(); return; }
      hideTip(); closeSugg();
      const min = data.base, max = data.end, t0 = sod(new Date()), P = data.people[pi], vs = addDays(w0, wi * 7);
      let foc = expanded && selDay ? selDay : addDays(vs, 3); if (foc < min) foc = min; if (foc > max) foc = max;
      const st = { y: foc.getFullYear(), m: foc.getMonth(), mode: 'day' }, y0 = min.getFullYear(), y1 = max.getFullYear();
      const hasM = (y, m) => new Date(y, m + 1, 0) >= min && new Date(y, m, 1) <= max;
      const ov = document.createElement('div'); ov.className = 'ov cov'; ov.innerHTML = '<div class="cal" role="dialog" aria-modal="true" aria-label="' + esc(X.calendar) + '"></div>';
      box.appendChild(ov); const cal = ov.firstChild;
      const nav = (dir, off) => '<button type="button" class="cl-n" data-cn="' + dir + '"' + (off ? ' disabled' : '') + ' aria-label="' + (dir < 0 ? esc(X.prevWeek) : esc(X.nextWeek)) + '">' + (dir < 0 ? '&#8249;' : '&#8250;') + '</button>';
      function render() {
        let h = '';
        if (st.mode === 'day') {
          const prevOff = !hasM(st.m ? st.y : st.y - 1, (st.m + 11) % 12), nextOff = !hasM(st.m < 11 ? st.y : st.y + 1, (st.m + 1) % 12);
          h += '<div class="cl-h">' + nav(-1, prevOff) + '<button type="button" class="cl-t" data-ct="month">' + esc(X.monthNames[st.m] + ' ' + st.y) + '<i></i></button>' + nav(1, nextOff) + '</div><div class="cl-g">';
          for (let i = 0; i < 7; i++) h += '<span class="cl-w">' + esc(X.dayNames[(C.weekStart + i) % 7].slice(0, 3)) + '</span>';
          const first = new Date(st.y, st.m, 1), g0 = addDays(first, -((first.getDay() - C.weekStart + 7) % 7));
          for (let i = 0; i < 42; i++) {
            const d = addDays(g0, i), t = d.getTime(), ok = d >= min && d <= max, s = !expanded && P && ok ? shiftOn(P, d) : null;
            h += '<button type="button" class="cl-d' + (d.getMonth() !== st.m ? ' oth' : '') + (t === t0.getTime() ? ' today' : '') + (d >= vs && d <= addDays(vs, 6) ? ' wk' : '') + (expanded && selDay && t === selDay.getTime() ? ' sel' : '') + '" data-cd="' + t + '"' + (ok ? '' : ' disabled') + '><span>' + d.getDate() + '</span>' +
              (s ? '<i class="cl-dot" style="background:' + esc(s.bg) + '"></i>' : '') + '</button>';
          }
          h += '</div>';
        } else if (st.mode === 'month') {
          h += '<div class="cl-h">' + nav(-1, st.y <= y0) + '<button type="button" class="cl-t" data-ct="year">' + st.y + '<i></i></button>' + nav(1, st.y >= y1) + '</div><div class="cl-p">';
          for (let m = 0; m < 12; m++) h += '<button type="button" class="cl-m' + (st.y === t0.getFullYear() && m === t0.getMonth() ? ' today' : '') + (st.y === foc.getFullYear() && m === foc.getMonth() ? ' on' : '') + '" data-cm="' + m + '"' + (hasM(st.y, m) ? '' : ' disabled') + '>' + esc(X.monthNames[m].slice(0, 3)) + '</button>';
          h += '</div>';
        } else {
          h += '<div class="cl-h"><span class="cl-t static">' + y0 + ' &ndash; ' + y1 + '</span></div><div class="cl-p">';
          for (let y = y0; y <= y1; y++) h += '<button type="button" class="cl-m' + (y === t0.getFullYear() ? ' today' : '') + (y === st.y ? ' on' : '') + '" data-cy="' + y + '">' + y + '</button>';
          h += '</div>';
        }
        cal.innerHTML = h + '<div class="cl-f"><button type="button" class="cl-b pri" data-cdt>' + esc(X.todayButton) + '</button><button type="button" class="cl-b" data-cclose>' + esc(X.closeCal) + '</button></div>';
      }
      const focusDay = ts => { const el = cal.querySelector(ts ? '[data-cd="' + ts + '"]' : '.cl-d.sel, .cl-d.today:not(:disabled), .cl-d.wk:not(:disabled), .cl-d:not(:disabled):not(.oth)'); if (el && !el.disabled) el.focus({ preventScroll: true }); };
      const onKey = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
      const close = () => { document.removeEventListener('keydown', onKey, true); ov.remove(); calClose = null; const b = box.querySelector('[data-cal]'); if (b) b.focus({ preventScroll: true }); };
      calClose = close; document.addEventListener('keydown', onKey, true);
      ov.addEventListener('click', e => {
        e.stopPropagation(); const t = e.target;
        if (t === ov || t.closest('[data-cclose]')) return close();
        const cn = t.closest('[data-cn]'), ct = t.closest('[data-ct]'), cm = t.closest('[data-cm]'), cy = t.closest('[data-cy]'), cd = t.closest('[data-cd]');
        if (cn && !cn.disabled) { const k = +cn.dataset.cn; if (st.mode === 'day') { st.m += k; if (st.m < 0) { st.m = 11; st.y--; } if (st.m > 11) { st.m = 0; st.y++; } } else st.y += k; render(); }
        else if (ct) { st.mode = ct.dataset.ct; render(); }
        else if (cm && !cm.disabled) { st.m = +cm.dataset.cm; st.mode = 'day'; render(); focusDay(); }
        else if (cy) { st.y = +cy.dataset.cy; st.mode = 'month'; if (!hasM(st.y, st.m)) { const m = [...Array(12).keys()].find(m => hasM(st.y, m)); if (m != null) st.m = m; } render(); }
        else if (cd && !cd.disabled) { close(); goTo(new Date(+cd.dataset.cd)); }
        else if (t.closest('[data-cdt]')) { close(); goTo(new Date()); }
      });
      ov.addEventListener('keydown', e => {                       // panah: pindah hari (Atas/Bawah = 7 hari)
        const cd = e.target.closest && e.target.closest('[data-cd]'), k = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!cd || !k) return;
        e.preventDefault(); const nd = addDays(new Date(+cd.dataset.cd), k); if (nd < min || nd > max) return;
        st.y = nd.getFullYear(); st.m = nd.getMonth(); render(); focusDay(nd.getTime());
      });
      render(); focusDay();
    }
    const go = dir => { wi += dir; animNext = dir > 0 ? 'r' : 'l'; update(); };

    function update() {
      if (dead) return;
      const nameEl = $('#name'), roleEl = $('#role'), grid = $('#grid'), card = $('#card'), single = $('#single'), lv = $('#lv'), va = $('#vall');
      measure(); card.classList.toggle('cp', cp); box.classList.toggle('an', animOn()); grid.classList.toggle('ag', cp);
      if (!data || !data.people.length) {
        $('#title').textContent = ''; single.hidden = false; lv.hidden = true; card.classList.remove('ex'); if (va) va.hidden = true;
        grid.innerHTML = loaded ? '<div class="msg">' + esc(X.noData) + '</div>' : skeletonHTML();
        nameEl.textContent = ''; roleEl.textContent = ''; $('#bds').innerHTML = ''; if ($('#pid')) $('#pid').hidden = true; $('#range').textContent = ''; $('#prev').disabled = $('#next').disabled = true; $('#today').hidden = true; return;
      }
      if (va) { va.hidden = false; va.textContent = expanded ? X.collapse : X.viewAll; }
      wi = Math.max(0, Math.min(nW - 1, wi));
      const P = data.people[pi] || data.people[0], start = addDays(w0, wi * 7), today = sod(new Date());
      $('#title').textContent = fmt(addDays(start, 3), X.title, X);
      const key = expanded ? 'x' + curView() : 's', an = animNext, snap = !an && expanded && key === lastView ? snapRows() : null, h0 = card.offsetHeight; animNext = '';
      card.classList.toggle('ex', expanded); single.hidden = expanded; lv.hidden = !expanded;
      if (expanded) renderList(start, today);
      else {
        grid.innerHTML = cp ? agendaHTML(P, start, today) : headHTML(start, 0, today) + barsHTML(cellsFor(P, start), start, 0, false);
        const ns = nameStyle(P.name);
        nameEl.className = ns.cls; nameEl.style.cssText = ns.style; nameEl.textContent = P.name; nameEl.setAttribute('data-edit', 'person:' + P.name);
        roleEl.textContent = C.showRole ? P.role : ''; renderBadges(P); renderId(P);
        $('#range').textContent = fmt(start, '{DD} {MMM}', X) + ' - ' + fmt(addDays(start, 6), '{DD} {MMM} {YYYY}', X);
        $('#prev').disabled = wi <= 0; $('#next').disabled = wi >= nW - 1; $('#today').hidden = !(C.showTodayButton && wi !== todayWeek());
      }
      const modeChanged = key !== lastView; lastView = key;
      play(an, snap, h0, modeChanged, expanded ? $('#ls') : grid);
    }

    function setData(d) {
      const t = new Date(), p = DT.period || {}, prev = data && data.people[pi] && data.people[pi].name;
      const ms = (d.months && d.months.length ? d.months : [{ month: d.month, year: d.year, people: d.people }]).map(m => Object.assign({}, m));
      if (ms.length === 1) { ms[0].month = +p.month || ms[0].month || t.getMonth() + 1; ms[0].year = +p.year || ms[0].year || t.getFullYear(); }
      else ms.forEach(m => { if (!m.month) m.month = t.getMonth() + 1; if (!m.year) m.year = t.getFullYear(); });
      data = unify(ms, d.legend);
      const hid = new Set((C.hiddenPeople || []).map(nk)); data.all = data.people;   // all = semua nama di sheet; people = yang ditampilkan
      if (hid.size) data.people = data.people.filter(p => !hid.has(nk(p.name)));
      data.hidden = data.all.length - data.people.length;
      w0 = ws(data.base); nW = Math.round((ws(data.end) - w0) / WEEK) + 1;
      if (!loaded || prev == null) {
        let want = ''; try { want = new URLSearchParams(location.search).get(C.urlParam) || ''; } catch (e) {}
        if (!want && C.rememberPerson) try { want = localStorage.getItem(LS + 'person') || ''; } catch (e) {}
        want = want || C.defaultPerson;
        const i = want ? data.people.findIndex(p => nk(p.name).includes(nk(want))) : -1;
        pi = i >= 0 ? i : 0; wi = todayWeek();
      } else { const i = data.people.findIndex(p => p.name === prev); pi = i >= 0 ? i : 0; }
      if (!loaded) animNext = 'in'; loaded = true; update();
    }

    // sumber data yang sedang dipakai: 'sheet' (baru dari Google Sheet) | 'cache' (salinan tersimpan, sheet gagal) | 'manual' (data cadangan di config)
    function setStatus(source, reason, d) {
      const months = d && d.months ? d.months.map(m => (X.monthNames[m.month - 1] || '?').slice(0, 3) + ' ' + m.year).join(', ') : '';
      const n = d && d.n != null ? d.n : null, st = { source, reason: reason || '', months, people: n, names: data ? (data.all || data.people).map(p => ({ name: p.name, role: p.role })) : [], hidden: d && d.hidden || 0, url: sheetUrlOf(DT), time: new Date().toLocaleTimeString(), version: 6 };
      try { window.JadwalKerjaStatus = st; host.dispatchEvent(new CustomEvent('jadwalkerja:status', { detail: st, bubbles: true })); console.info('[Jadwal Kerja v6] Sumber data: ' + source + (months ? ' (' + months + ')' : '') + (reason ? ' | ' + reason : '')); } catch (e) {}
      const el = $('#jks'); if (!el) return;
      const on = (DT.showStatus === true) || /[?&#]jkdebug\b/.test((location.search || '') + (location.hash || ''));
      el.hidden = !on; el.className = 'jks' + (source === 'sheet' ? '' : ' bad');
      el.textContent = source === 'sheet' ? 'Sumber data: Google Sheet (' + months + (n != null ? ', ' + n + ' karyawan' + (st.hidden ? ', ' + st.hidden + ' disembunyikan' : '') : '') + '), dimuat ' + st.time
        : '\u26A0 ' + (source === 'cache' ? 'Sheet gagal dimuat, memakai salinan tersimpan (' + months + ')' : 'Sheet tidak terbaca, memakai data cadangan di config (' + months + ')') + (reason ? '. Alasan: ' + reason : '');
    }
    async function load(force) {
      let d = null, how = '', why = ''; const SU = sheetUrlOf(DT);
      if (DT.source === 'sheet' && SU) {
        try {
          let text; const c = cache[SU];
          if (!force && c && Date.now() - c.t < 15000) text = c.text;
          else {
            const r = await fetch(SU + (SU.includes('?') ? '&' : '?') + 't=' + Date.now());   // GET sederhana tanpa header tambahan (parameter t= menghindari cache)
            if (!r.ok) throw new Error('HTTP ' + r.status); text = await r.text(); cache[SU] = { t: Date.now(), text };
            try { localStorage.setItem(LS + SU, text); } catch (e) {}
          }
          const rows = parseMatrix(text); d = parseSheet(rows, C);
          if (d) how = 'sheet'; else { why = 'link terbaca tapi bukan tab jadwal (tidak ada baris tanggal 1..31). Kolom terbaca: ' + (rows[0] || []).filter(Boolean).slice(0, 6).join(', '); try { console.warn('[Jadwal Kerja] ' + why); host.dispatchEvent(new CustomEvent('jadwalkerja:error', { detail: { reason: 'no-schedule' } })); } catch (e2) {} }
          if (d && d.warnings && d.warnings.length) { try { console.warn('[Jadwal Kerja] Ada yang janggal di sheet:\n' + d.warnings.join('\n')); } catch (e2) {} }
        } catch (e) {
          why = 'gagal mengambil sheet (' + ((e && e.message) || e) + ')' + (location.protocol === 'file:' ? '. Halaman dibuka lewat file://, browser sering memblokir pengambilan data dari file lokal. Buka lewat http://localhost:8000' : '. Cek Console (F12) untuk pesan merah yang lebih rinci');
          try { d = parseSheet(parseMatrix(localStorage.getItem(LS + SU) || ''), C); if (d) how = 'cache'; } catch (e2) {}
        }
        if (d && !(d.months || []).some(m => m.people.length)) { d = null; how = ''; }
      }
      if (!d && (DT.source !== 'sheet' || DT.fallbackToManual)) { d = fromManual(DT.manual || {}); how = 'manual'; if (DT.source !== 'sheet') why = ''; }
      if (dead) return;
      if (d) { setData(d); setStatus(how, why, data && { months: data.months, n: data.people.length, hidden: data.hidden }); } else { loaded = true; update(); setStatus('kosong', why, null); }
    }

    // ---- pencarian nama ----
    const sugg = $('#sugg'), qi = $('#q');
    const found = v => { const t = nk(v); return (data ? data.people.map((p, i) => ({ p, i })) : []).filter(o => !t || nk(o.p.name).includes(t) || nk(o.p.role).includes(t))
      .sort((a, b) => (nk(b.p.name).startsWith(t) ? 1 : 0) - (nk(a.p.name).startsWith(t) ? 1 : 0)).slice(0, C.maxSuggestions); };
    const openSugg = () => { if (!sugg) return; const r = found(qi.value);
      sugg.innerHTML = r.length ? r.map(o => '<button class="sg" data-i="' + o.i + '"><b>' + esc(o.p.name) + '</b><small>' + esc(o.p.role) + '</small></button>').join('') : '<div class="sg none">' + esc(X.noPerson) + '</div>';
      sugg.hidden = false; };
    const closeSugg = () => { if (sugg) sugg.hidden = true; };
    const pick = i => { pi = i; try { if (C.rememberPerson) localStorage.setItem(LS + 'person', data.people[i].name); } catch (e) {} if (qi) { qi.value = ''; qi.blur(); } closeSugg(); animNext = 'in'; update(); };

    const on = [];
    const listen = (t, fn) => { sh.addEventListener(t, fn); on.push([t, fn]); };
    listen('click', e => {
      const pk = e.target.closest('[data-pick]');
      if (pk) { if ((C.list || {}).clickName !== 'none' || pk.classList.contains('ow')) { expanded = false; lq = ''; pick(+pk.dataset.pick); } return; }
      const cc = e.target.closest('[data-copyid]');
      if (cc) { const pidEl = cc.closest('.pid'), done = () => { cc.classList.add('ok'); if (pidEl) pidEl.classList.add('pulse'); clearTimeout(cc._t); cc._t = setTimeout(() => { cc.classList.remove('ok'); if (pidEl) pidEl.classList.remove('pulse'); }, 1800); };
        copyText(cc.dataset.copyid).then(done, () => { try { const r = document.createRange(), v = pidEl && pidEl.querySelector('.idv'); if (v) { r.selectNodeContents(v); const sl = (box.getRootNode().getSelection ? box.getRootNode() : window).getSelection(); sl.removeAllRanges(); sl.addRange(r); } } catch (e2) {} }); return; }
      const cl = e.target.closest('[data-cal]'); if (cl) { openCal(); return; }
      const pn = e.target.closest('[data-pin]'); if (pn) { togglePin(+pn.dataset.pin); return; }
      const ch = e.target.closest('[data-f]'); if (ch) { flt = ch.dataset.f; update(); return; }
      const ft = e.target.closest('[data-ftoggle]'); if (ft) { fopen = !fopen; const fpe = box.querySelector('.fp'); if (fpe) fpe.classList.toggle('open', fopen); ft.classList.toggle('on', fopen); ft.setAttribute('aria-expanded', fopen); return; }
      const fr = e.target.closest('[data-freset]'); if (fr) { rflt = ''; flt = ''; update(); return; }
      const dvc = e.target.closest('[data-div]'); if (dvc) { rflt = dvc.dataset.div; update(); return; }
      const dy = e.target.closest('[data-day]'); if (dy) { if (dy.disabled) return; selDay = sod(new Date(+dy.dataset.day)); animNext = curView() === 'week' ? '' : 'dy'; update(); return; }
      const vw = e.target.closest('[data-view]'); if (vw) { view = vw.dataset.view; openRow = -1; animNext = 'in'; update(); return; }
      const xp = e.target.closest('[data-xp]'); if (xp && !e.target.closest('button, a, .vbw, [data-pick]')) { const i = +xp.dataset.xp; openRow = openRow === i ? -1 : i; update(); return; }
      const b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.viewall !== undefined) { expanded = !expanded; lq = ''; flt = ''; rflt = ''; openRow = -1; animNext = 'in'; if (qi) qi.value = ''; closeSugg(); hideTip(); update(); return; }
      if (b.classList.contains('vb')) {
        const t = b.parentNode.querySelector('.tip');
        if ((C.badge || {}).trigger === 'click' && t && !t.hidden) {
          const open = !t.classList.contains('show'); hideTip();
          if (open) {
            if (t.classList.contains('fx')) { const r = b.getBoundingClientRect(); t.style.left = (r.left + r.width / 2) + 'px'; t.style.top = (r.top - 10) + 'px'; }
            t.classList.add('show'); if (C.badge.autoHideMs > 0) tipT = setTimeout(hideTip, C.badge.autoHideMs);
          }
        }
        return;
      }
      if (b.dataset.getverified !== undefined) { openGV(); return; }
      if (b.dataset.w) go(+b.dataset.w); else if (b.dataset.today !== undefined) { const t = todayWeek(); animNext = t >= wi ? 'r' : 'l'; wi = t; update(); }
    });
    listen('mousedown', e => { const b = e.target.closest('.sg[data-i]'); if (b) { e.preventDefault(); pick(+b.dataset.i); } });
    listen('input', e => { if (e.target.id !== 'q') return; if (expanded) { lq = qi.value; update(); } else openSugg(); });
    listen('focusin', e => { if (e.target.id === 'q' && !expanded) openSugg(); });
    listen('focusout', e => { if (e.target.id === 'q') setTimeout(closeSugg, 150); });
    listen('keydown', e => {
      const xp = e.target.closest && e.target.closest('[data-xp]');
      if (xp && e.target === xp && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const i = +xp.dataset.xp; openRow = openRow === i ? -1 : i; update(); return; }
      if (e.target.id !== 'q') return;
      if (e.key === 'Enter') { const r = found(qi.value); if (r.length) { expanded = false; lq = ''; pick(r[0].i); } } else if (e.key === 'Escape') closeSugg();
    });

    const onDoc = e => { if (e.type === 'keydown' ? e.key === 'Escape' : !e.composedPath().some(n => n.classList && n.classList.contains('vb'))) hideTip(); };
    document.addEventListener('click', onDoc); document.addEventListener('keydown', onDoc);

    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { if (data && measure()) update(); }) : null; if (ro) ro.observe(host);
    load();
    // ---- animasi menarik perhatian pada tombol Get Verified (aktif/mati, gaya, dan jeda diatur lewat config) ----
    const ATTN = ['pulse', 'wiggle', 'bounce', 'shake', 'shine', 'tada', 'flip', 'heartbeat', 'ripple'];
    let atT = 0, atI = 0, atV = true;
    const io = typeof IntersectionObserver === 'function' ? new IntersectionObserver(es => { atV = es[es.length - 1].isIntersecting; }) : null; if (io) io.observe(host);
    function attnTick() {
      if (dead) return;
      const A = (((C.badge || {}).unverified || {}).button || {}).attention || {}, still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (A.enabled !== false && !still && atV && !document.hidden && !box.querySelector('.ov')) {
        const el = box.querySelector('.gv');
        if (el && !el.matches(':hover, :focus-visible')) {
          const list = (Array.isArray(A.styles) ? A.styles : []).filter(x => ATTN.includes(x)), L = list.length ? list : ATTN;
          let st = A.style || 'mix'; if (st === 'mix') st = L[atI++ % L.length]; else if (st === 'random') st = L[Math.floor(Math.random() * L.length)];
          if (!ATTN.includes(st)) st = 'pulse';
          el.removeAttribute('data-fx'); void el.offsetWidth; el.setAttribute('data-fx', st);
          clearTimeout(el._fxT); el._fxT = setTimeout(() => el.removeAttribute('data-fx'), 1400);
        }
      }
      atT = setTimeout(attnTick, Math.max(1000, (+A.interval || 3) * 1000));
    }
    atT = setTimeout(attnTick, 1500);
    const t1 = DT.source === 'sheet' && DT.refreshMinutes > 0 ? setInterval(() => load(true), DT.refreshMinutes * 60000) : 0;
    const t2 = setInterval(() => { const k = new Date().toDateString(); if (k !== lastKey) { lastKey = k; if (data) { wi = todayWeek(); update(); } } }, 30000);
    const destroy = () => { dead = true; clearInterval(t1); clearInterval(t2); clearTimeout(tipT); clearTimeout(animT); clearTimeout(atT); docOn.forEach(([t, f]) => document.removeEventListener(t, f)); if (calClose) calClose(); if (io) io.disconnect(); if (ro) ro.disconnect(); document.removeEventListener('click', onDoc); document.removeEventListener('keydown', onDoc); on.forEach(([t, fn]) => sh.removeEventListener(t, fn)); sh.innerHTML = ''; delete host.__jkDestroy; };
    host.__jkDestroy = destroy;
    return { destroy, reload: () => load(true), openVerify: openGV, setEditMode: on => box.classList.toggle('edit', !!on),
      setExpanded: v => { expanded = !!v; lq = ''; flt = ''; rflt = ''; openRow = -1; if (qi) qi.value = ''; update(); }, isExpanded: () => expanded,
      setView: v => { view = v || ''; openRow = -1; animNext = 'in'; update(); }, getView: () => curView(), goTo: d => goTo(new Date(d)), openCalendar: openCal, reload: () => load(true) };
  }

  window.JadwalKerja = { init, openVerify, defaults: DEFAULTS, parseMatrix, parseSheet, sheetUrl: sheetUrlOf, icons: ICONS, iconSvg: featIcon, thumbs: THUMBS, version: 6 };
  const auto = () => document.querySelectorAll('[data-jadwal-kerja]').forEach(el => {
    let c = {}; try { c = JSON.parse(el.getAttribute('data-config') || '{}'); } catch (e) {}
    init(el, c);
  });
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', auto) : auto();
})();
