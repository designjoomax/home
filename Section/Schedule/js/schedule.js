/*! Joomax Schedule Section v3 | cukup: elemen div id="joomax-schedule" + satu tag script ke schedule.js (pengaturan dibaca dari js/schedule.config.js) */
(function () {
  'use strict';
  const SRC = (document.currentScript && document.currentScript.src) || '';
  const DIR = SRC.replace(/[^\/?#]*(\?.*)?$/, '');                    // folder tempat schedule.js (js/)
  const ROOT = DIR.replace(/js\/$/, '');                               // folder induk (css/ dan assets/ ada di sini)
  const CSS_DEFAULT = (ROOT !== DIR ? ROOT + 'css/' : DIR) + 'schedule.css';
  const MONTHS = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  const DAYS = ['Minggu','Senin','Selasa','Rabu','Kamis',"Jum'at",'Sabtu'];
  const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const pad = n => String(n).padStart(2, '0');
  const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
  const merge = (a, b) => { if (!isObj(a) || !isObj(b)) return b === undefined ? a : b; const o = { ...a }; for (const k in b) o[k] = merge(a[k], b[k]); return o; };
  const cache = {}, LS = 'joomax_sched_';

  const DEFAULTS = {
    title: 'Schedule',
    showDate: true,                    // tampilkan tanggal hari yang dipilih
    dateFormat: '{DD}, {MMMM} {YYYY}', // token: {DD} {D} {MM} {MMM} {MMMM} {YYYY} {dddd}
    showNav: true,                     // navigasi minggu sebelumnya / selanjutnya
    maxWeeksBack: 0,                   // boleh mundur berapa minggu
    maxWeeksAhead: 8,                  // boleh maju berapa minggu
    showDayDate: true,                 // tanggal kecil di bawah nama hari
    cssText: '',                       // opsional: isi CSS langsung (dipakai versi Google Sheet mandiri)
    cssUrl: '',                        // opsional: link schedule.css kustom (default: satu folder dengan schedule.js)
    dayTabs: 'auto',                   // tab pilih hari: 'auto' (muncul jika tidak ada tabel) | true | false
    labels: { prevWeek: 'Minggu sebelumnya', nextWeek: 'Minggu selanjutnya', backToToday: 'Hari ini', today: 'Hari ini', closeImage: 'Tutup', imageMissing: 'Gambar belum tersedia', prevImage: 'Gambar sebelumnya', nextImage: 'Gambar selanjutnya' },
    // Klik tombol pakaian di tabel -> popup gambar. Isi "images" pada aturan warna: daftar gambar (bisa banyak), tiap item berupa lokasi atau { src, caption }.
    // Contoh: images: ['assets/img/a.jpg', { src: 'assets/img/b.jpg', caption: 'Tampak samping' }]. (Format lama "image" satu gambar tetap didukung.)
    imagePopup: { title: '{value}', subtitle: '{dddd}, {DD} {MMMM} {YYYY}', showHint: true },   // showHint: ikon gambar kecil di tombol
    data: {
      source: 'sheet',                 // 'sheet' atau 'manual'
      sheetUrl: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSUmsrC4CoI2JPKviLCamojF-XzrlSjPotY-JMSBcGomTjeViBxjcpOfUktoKM9Iq_ByiR1GuWF8x-I/pub?gid=710934169&single=true&output=csv',
      refreshMinutes: 15,
      fallbackToManual: true,
      dayColumn: 'Hari',
      days: ['Senin','Selasa','Rabu','Kamis',"Jum'at",'Sabtu'],
      manualRows: [
        { Hari: 'Senin',  Pakaian: 'PDH JOOMAX',        'Piket Sampah': 'Nabil',   'Piket Toilet Lt. 2': 'Wahidah', 'Piket Toilet Lt. 3': 'Zihan' },
        { Hari: 'Selasa', Pakaian: 'Bebas Sopan',       'Piket Sampah': 'Fikri',   'Piket Toilet Lt. 2': 'Alifa',   'Piket Toilet Lt. 3': 'Ayu' },
        { Hari: 'Rabu',   Pakaian: 'Kaos Usams',        'Piket Sampah': 'Aqli',    'Piket Toilet Lt. 2': 'Ira',     'Piket Toilet Lt. 3': 'Febri' },
        { Hari: 'Kamis',  Pakaian: 'PDH JOOMAX',        'Piket Sampah': 'Helmi',   'Piket Toilet Lt. 2': 'Dewi',    'Piket Toilet Lt. 3': 'Arnita' },
        { Hari: "Jum'at", Pakaian: 'Batik, Sasirangan', 'Piket Sampah': 'Fahriza', 'Piket Toilet Lt. 2': 'Mila',    'Piket Toilet Lt. 3': 'Zahro' },
        { Hari: 'Sabtu',  Pakaian: 'Bebas Sopan',       'Piket Sampah': 'Kevyn',   'Piket Toilet Lt. 2': 'Jamil',   'Piket Toilet Lt. 3': 'Zhakiah' }
      ]
    },
    theme: {
      font: "'Poppins', sans-serif",
      fontUrl: 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap',
      text: '#111111', muted: '#9a9a9a', cardBg: '#ffffff', cardBorder: '#efefef',
      highlight: '#51677d14', radius: '28px', maxWidth: '900px', scale: 1,   // scale: 1 = bawaan, 1.15 = 15% lebih besar
      shadow: '0 8px 30px rgba(0,0,0,.07)'
    },
    // type 'table' = tabel seminggu | type 'duty' = kartu petugas di hari yang dipilih
    sections: [
      { type: 'table', label: 'Jadwal', title: 'Pakaian', column: 'Pakaian',
        defaultStyle: { bg: '#e5e7eb', color: '#333333' },
        rules: [
          { match: 'PDH', bg: '#51677d', color: '#ffffff' },
          { match: 'Bebas Sopan', bg: '#a9c9a4', color: '#1f3d1b' },
          { match: 'Kaos', bg: '#8a9bb0', color: '#ffffff' },
          { match: 'Batik', bg: '#e58150', color: '#ffffff' }
        ] },
      { type: 'duty', label: 'Piket', title: 'Sampah', column: 'Piket Sampah', style: { bg: '#51677d', color: '#ffffff' }, people: {} },
      { type: 'duty', label: 'Piket', title: 'Toilet lt.2', column: 'Piket Toilet Lt. 2', style: { bg: '#e58150', color: '#ffffff' }, people: {} },
      { type: 'duty', label: 'Piket', title: 'Toilet lt.3', column: 'Piket Toilet Lt. 3', style: { bg: 'linear-gradient(90deg,#ffd9dc,#ffa9ad)', color: '#ff1744' }, people: {} }
    ]
  };

  function parseCSV(text) {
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
    const head = (rows.shift() || []).map(h => h.trim());
    return rows.filter(r => r.some(x => x.trim())).map(r => { const o = {}; head.forEach((h, i) => o[h] = (r[i] || '').trim()); return o; });
  }

  const fmt = (d, f) => f.replace(/\{(DD|D|MMMM|MMM|MM|YYYY|dddd)\}/g, (_, t) => ({
    DD: pad(d.getDate()), D: d.getDate(), MM: pad(d.getMonth() + 1), MMM: MONTHS[d.getMonth()].slice(0, 3),
    MMMM: MONTHS[d.getMonth()], YYYY: d.getFullYear(), dddd: DAYS[d.getDay()]
  }[t]));

  function init(root, user) {
    const host = typeof root === 'string' ? document.querySelector(root) : root;
    if (!host) return;
    if (host.__jsDestroy) host.__jsDestroy();
    const C = merge(DEFAULTS, user || {}), T = C.theme, D = C.data, L = C.labels;
    if (T.fontUrl && !document.querySelector('link[href="' + T.fontUrl + '"]')) {
      const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = T.fontUrl; document.head.appendChild(l);
    }
    const sh = host.shadowRoot || host.attachShadow({ mode: 'open' });
    const cssUrl = C.cssUrl || CSS_DEFAULT;
    sh.innerHTML = (C.cssText ? '<style>' + C.cssText + '</style>' : '<link rel="stylesheet" href="' + esc(cssUrl) + '">') + '<div class="w" style="visibility:hidden"></div>';
    const box = sh.querySelector('.w'), lk = sh.querySelector('link');
    const show = () => { box.style.visibility = ''; };
    if (lk) { lk.addEventListener('load', show); lk.addEventListener('error', show); setTimeout(show, 1500); } else show();
    Object.entries({ font: T.font, text: T.text, muted: T.muted, 'card-bg': T.cardBg, border: T.cardBorder, highlight: T.highlight, radius: T.radius, 'max-width': T.maxWidth, shadow: T.shadow, scale: T.scale })
      .forEach(([k, v]) => box.style.setProperty('--js-' + k, v));
    const days = D.days, hasSun = days.some(d => norm(d) === 'minggu');
    let rows = [], week = 0, dead = false, lastKey = new Date().toDateString();
    const todayName = () => days.find(d => norm(d) === norm(DAYS[new Date().getDay()])) || days[0];
    let sel = todayName();
    const byDay = () => { const m = {}; rows.forEach(r => m[norm(r[D.dayColumn])] = r); return m; };
    const dateOf = (dn, w) => {
      const d = new Date(); d.setHours(0, 0, 0, 0);
      if (!d.getDay() && !hasSun) d.setDate(d.getDate() + 1);       // hari Minggu -> tampilkan minggu depan
      const idx = DAYS.findIndex(x => norm(x) === norm(dn));
      d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + w * 7 + ((idx + 6) % 7));
      return d;
    };
    const pill = s => 'background:' + s.bg + ';color:' + s.color;
    const imgsOf = r => { const a = (Array.isArray(r.images) ? r.images : []).slice(); if (r.image) a.unshift(r.image);
      return a.map(x => typeof x === 'string' ? { src: x } : x).filter((x, k, all) => x && x.src && all.findIndex(y => y && y.src === x.src) === k); };
    const assetUrl = u => (C.assetMap && C.assetMap[u]) || (/^(?:[a-z][a-z0-9+.-]*:|\/)/i.test(u) ? u : ROOT + u);   // assetMap: hanya dipakai demo (pratinjau gambar sebelum diupload)

    function render() {
      if (dead) return;
      const hasT = C.sections.some(s => s.type === 'table');
      const sd = dateOf(sel, week), row = byDay()[norm(sel)] || {};
      const range = fmt(dateOf(days[0], week), '{DD} {MMM}') + ' – ' + fmt(dateOf(days[days.length - 1], week), '{DD} {MMM} {YYYY}');
      let h = '<div class="head"><div class="tw"><h2 data-edit="title">' + esc(C.title) + '</h2>' +
        (C.showDate ? '<span class="sep">|</span><span class="date" data-edit="dateFormat">' + esc(fmt(sd, C.dateFormat)) + '</span>' : '') + '</div>';
      if (C.showNav) h += '<div class="nav"><button data-w="-1" aria-label="' + esc(L.prevWeek) + '"' + (week <= -C.maxWeeksBack ? ' disabled' : '') + '>&#8249;</button>' +
        '<span class="chip">' + esc(range) + '</span>' +
        '<button data-w="1" aria-label="' + esc(L.nextWeek) + '"' + (week >= C.maxWeeksAhead ? ' disabled' : '') + '>&#8250;</button>' +
        (week !== 0 || norm(sel) !== norm(todayName()) ? '<button class="rs" data-w="0">' + esc(L.backToToday) + '</button>' : '') + '</div>';
      h += '</div>';
      const dayBtn = (dn, cls) => {
        const d = dateOf(dn, week), tdy = d.toDateString() === new Date().toDateString();
        return '<button class="' + cls + (norm(dn) === norm(sel) ? ' on' : '') + (tdy ? ' td' : '') + '" data-day="' + esc(dn) + '"' + (cls === 'dh' ? ' data-edit="data.days"' : '') + '>' + esc(dn) +
          (C.showDayDate ? '<small>' + fmt(d, '{DD} {MMM}') + '</small>' : '') + '</button>';
      };
      if (C.dayTabs === true || (C.dayTabs === 'auto' && !hasT)) h += '<div class="tabs">' + days.map(d => dayBtn(d, 'tab')).join('') + '</div>';

      C.sections.forEach((s, si) => {
        if (s.type !== 'table') return;
        h += '<div class="card wide"><div class="lb" data-edit="sections.' + si + '.label">' + esc(s.label) + '</div><div class="ct" data-edit="sections.' + si + '.title">' + esc(s.title) + '</div><div class="tbl">' +
          days.map(dn => {
            const v = (byDay()[norm(dn)] || {})[s.column] || '';
            const ri = (s.rules || []).findIndex(r => r.match && v.toLowerCase().includes(String(r.match).toLowerCase())), rule = ri >= 0 ? s.rules[ri] : null, st = rule || s.defaultStyle;
            const ed = ' data-edit="sections.' + si + (rule ? '.rules.' + ri : '.defaultStyle') + '"';
            let cell = '<span class="em">-</span>';
            const ims = rule ? imgsOf(rule) : [];
            if (v && ims.length) cell = '<button type="button" class="pl pb" data-si="' + si + '" data-ri="' + ri + '" data-val="' + esc(v) + '" data-dn="' + esc(dn) + '"' + ed + ' style="' + pill(st) + '">' + esc(v) +
              (C.imagePopup.showHint !== false ? '<svg class="ih" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 18l5-5 4 4 3-3 4 4"/></svg>' + (ims.length > 1 ? '<b class="cn">' + ims.length + '</b>' : '') : '') + '</button>';
            else if (v) cell = '<span class="pl"' + ed + ' style="' + pill(st) + '">' + esc(v) + '</span>';
            return '<div class="col' + (norm(dn) === norm(sel) ? ' on' : '') + '">' + dayBtn(dn, 'dh') + '<div class="cell">' + cell + '</div></div>';
          }).join('') + '</div></div>';
      });
      const duties = C.sections.map((s, i) => [s, i]).filter(a => a[0].type === 'duty');
      if (duties.length) h += '<div class="duties">' + duties.map(([s, si]) => {
        const p = row[s.column] || '', st = (s.people && s.people[p]) || s.style;
        return '<div class="card"><div class="lb" data-edit="sections.' + si + '.label">' + esc(s.label) + '</div><div class="ct" data-edit="sections.' + si + '.title">' + esc(s.title) + '</div><div class="pr" data-edit="sections.' + si + '.style" style="' + pill(st) + '">' + (p ? esc(p) : '-') + '</div></div>';
      }).join('') + '</div>';
      box.innerHTML = h;
      if (imgOv) box.appendChild(imgOv);          // popup gambar tetap terbuka saat render ulang
    }


    // ---- popup gambar pakaian ----
    let imgOv = null, imgGo = null;
    const onKey = e => { if (e.key === 'Escape') closeImg(); else if (imgGo && e.key === 'ArrowRight') imgGo(1); else if (imgGo && e.key === 'ArrowLeft') imgGo(-1); };
    function closeImg() { if (imgOv) { imgOv.remove(); imgOv = null; } imgGo = null; document.removeEventListener('keydown', onKey); }
    function openImg(b) {
      closeImg();
      const s = C.sections[+b.dataset.si], rule = s && s.rules && s.rules[+b.dataset.ri], list = rule ? imgsOf(rule) : [];
      if (!list.length) return;
      const IP = C.imagePopup, d = dateOf(b.dataset.dn, week), title = String(IP.title).replace(/\{value\}/g, b.dataset.val), n = list.length;
      let i = 0;
      imgOv = document.createElement('div'); imgOv.className = 'ov';
      imgOv.innerHTML = '<div class="imgdlg" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><button class="x" data-close aria-label="' + esc(L.closeImage) + '">&times;</button>' +
        '<div class="ih2"><h3>' + esc(title) + '</h3><p class="sub">' + esc(fmt(d, IP.subtitle)) + '</p></div>' +
        '<div class="ib"><div class="im"></div>' + (n > 1 ? '<button type="button" class="nv pv" data-go="-1" aria-label="' + esc(L.prevImage) + '">&#8249;</button><button type="button" class="nv nx" data-go="1" aria-label="' + esc(L.nextImage) + '">&#8250;</button><span class="ct2"></span>' : '') + '</div>' +
        (n > 1 ? '<div class="ths">' + list.map((x, k) => '<button type="button" data-to="' + k + '" aria-label="' + (k + 1) + '"><img alt="" src="' + esc(assetUrl(x.src)) + '"></button>').join('') + '</div>' : '') +
        '<p class="cap" hidden></p></div>';
      const im = imgOv.querySelector('.im'), cap = imgOv.querySelector('.cap');
      const show = k => {
        i = (k + n) % n; const it = list[i];
        im.innerHTML = '<img alt="' + esc(title) + '" src="' + esc(assetUrl(it.src)) + '">';
        im.querySelector('img').addEventListener('error', e => { e.target.parentNode.innerHTML = '<div class="imiss">' + esc(L.imageMissing) + '</div>'; });
        const c = it.caption || rule.caption || ''; cap.textContent = c; cap.hidden = !c;
        const ct = imgOv.querySelector('.ct2'); if (ct) ct.textContent = (i + 1) + ' / ' + n;
        imgOv.querySelectorAll('.ths button').forEach((t, k2) => t.classList.toggle('on', k2 === i));
        const on = imgOv.querySelector('.ths .on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'center' });
      };
      imgGo = dlt => show(i + dlt);
      imgOv.addEventListener('click', e => {
        if (e.target === imgOv || e.target.closest('[data-close]')) return closeImg();
        const g = e.target.closest('[data-go]'), t = e.target.closest('[data-to]');
        if (g) show(i + +g.dataset.go); else if (t) show(+t.dataset.to);
      });
      let x0 = null;                                     // geser di HP
      imgOv.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
      imgOv.addEventListener('touchend', e => { if (x0 == null || n < 2) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1)); }, { passive: true });
      show(0);
      box.appendChild(imgOv); document.addEventListener('keydown', onKey); imgOv.querySelector('.x').focus();
    }

    const onClick = e => {
      const b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.ri !== undefined) { openImg(b); return; }
      if (b.dataset.w !== undefined) {
        const v = +b.dataset.w;
        if (v === 0) { week = 0; sel = todayName(); } else week = Math.max(-C.maxWeeksBack, Math.min(C.maxWeeksAhead, week + v));
        render();
      } else if (b.dataset.day) { sel = b.dataset.day; render(); }
    };
    sh.addEventListener('click', onClick);

    async function load(force) {
      let ok = false;
      if (D.source === 'sheet' && D.sheetUrl) {
        try {
          const c = cache[D.sheetUrl];
          if (!force && c && Date.now() - c.t < 15000) rows = c.r;
          else {
            const r = await fetch(D.sheetUrl + (D.sheetUrl.includes('?') ? '&' : '?') + 't=' + Date.now(), { cache: 'no-store' });
            if (!r.ok) throw 0;
            rows = parseCSV(await r.text()); cache[D.sheetUrl] = { t: Date.now(), r: rows };
            try { localStorage.setItem(LS + D.sheetUrl, JSON.stringify(rows)); } catch (e) {}
          }
          ok = rows.length > 0;
        } catch (e) { try { const c = JSON.parse(localStorage.getItem(LS + D.sheetUrl)); if (c && c.length) { rows = c; ok = true; } } catch (e2) {} }
      }
      if (!ok && (D.source !== 'sheet' || D.fallbackToManual)) rows = D.manualRows || [];
      render();
    }
    load();
    const t1 = D.source === 'sheet' && D.refreshMinutes > 0 ? setInterval(() => load(true), D.refreshMinutes * 60000) : 0;
    const t2 = setInterval(() => { const k = new Date().toDateString(); if (k !== lastKey) { lastKey = k; week = 0; sel = todayName(); render(); } }, 30000);

    const destroy = () => { dead = true; clearInterval(t1); clearInterval(t2); sh.removeEventListener('click', onClick); closeImg(); sh.innerHTML = ''; delete host.__jsDestroy; };
    host.__jsDestroy = destroy;
    return { destroy, setEditMode: on => box.classList.toggle('edit', !!on) };
  }

  window.JoomaxSchedule = { init, defaults: DEFAULTS, parseCSV, version: 3 };

  // ---- pemasangan otomatis: elemen div id="joomax-schedule" + tag script ke schedule.js ----
  // Pengaturan dibaca dari js/schedule.config.js (dibuat lewat demo.html). Prioritas: bawaan < schedule.config.js < data-config pada elemen.
  function loadConfig(cb) {
    if (window.SCHEDULE_CONFIG || !DIR) return cb(window.SCHEDULE_CONFIG || {});
    const sc = document.createElement('script'); sc.src = DIR + 'schedule.config.js';
    sc.onload = () => cb(window.SCHEDULE_CONFIG || {}); sc.onerror = () => cb({});
    document.head.appendChild(sc);
  }
  const auto = () => {
    const els = document.querySelectorAll('#joomax-schedule, [data-joomax-schedule]');
    if (!els.length) return;
    loadConfig(base => els.forEach(el => {
      let c = {}; try { c = JSON.parse(el.getAttribute('data-config') || '{}'); } catch (e) {}
      init(el, merge(base, c));
    }));
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', auto) : auto();
})();
