const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const DEF = () => JSON.parse(JSON.stringify(JoomaxSchedule.defaults));
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); return true; } catch (e) { return false; } };
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const merge = (a, b) => { if (!isObj(a) || !isObj(b)) return b === undefined ? a : b; const o = { ...a }; for (const k in b) o[k] = merge(a[k], b[k]); return o; };
let cfg; try { cfg = JSON.parse(store('jsDemoCfg3')); } catch (e) {}
if (!cfg || !cfg.sections || !cfg.data || !cfg.theme || !cfg.imagePopup) cfg = DEF();
let gallery = {}; try { gallery = JSON.parse(store('jsGallery3')) || {}; } catch (e) {}      // { 'assets/img/x.jpg': 'data:image/jpeg;base64,...' }
let tab = store('jsTab') || 'umum', editOn = store('jsEdit') !== '0', inst, tm, uploadTarget = '';

const get = p => p.split('.').reduce((o, k) => o == null ? o : o[k], cfg);
const set = (p, v) => { const k = p.split('.'), l = k.pop(); k.reduce((o, x) => o[x], cfg)[l] = v; };
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hex = c => /^#[0-9a-f]{6}$/i.test(c || '') ? c : '#333333';
const parseBg = s => { const m = String(s || '').match(/#[0-9a-f]{6}/gi) || [];
  return { g: /gradient/.test(s || ''), m: m.length >= 3, c1: m[0] || '#cccccc', c3: m.length >= 3 ? m[1] : (m[1] || m[0] || '#cccccc'), c2: m.length >= 3 ? m[2] : (m[1] || m[0] || '#cccccc') }; };
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('show'), 2800); };
const imgItem = x => typeof x === 'string' ? { src: x, caption: '' } : { src: (x && x.src) || '', caption: (x && x.caption) || '' };
const ruleImgs = r => { const a = (Array.isArray(r.images) ? r.images : []).slice(); if (r.image) a.unshift(r.image); return a.map(x => imgItem(x).src).filter(Boolean); };
const migrate = () => cfg.sections.forEach(s => (s.rules || []).forEach(r => { if (r.image) { r.images = [r.image].concat(Array.isArray(r.images) ? r.images : []); delete r.image; } }));
migrate();
const kb = d => Math.max(1, Math.round(d.length * 0.75 / 1024));

/* ---------- pembangun form ---------- */
const inp = (p, label, t = 'text', extra = '') => `<label>${label}<input type="${t}" data-p="${p}" data-t="${t}" ${extra} value="${esc(get(p))}"></label>`;
const chk = (p, label) => `<label class="chk"><input type="checkbox" data-p="${p}" data-t="b" ${get(p) ? 'checked' : ''}>${label}</label>`;
const col = (p, label, hl) => `<label>${label}<input type="color" data-p="${p}" data-t="${hl ? 'hl' : 'c'}" value="${hex(String(get(p)).slice(0, 7))}"></label>`;
const list = (p, label) => `<label>${label}<input type="text" data-p="${p}" data-t="list" value="${esc((get(p) || []).join(', '))}"></label>`;
const sel = (p, label, opts, t = 'text') => `<label>${label}<select data-p="${p}" data-t="${t}">${opts.map(o => `<option value="${esc(o[0])}" ${String(get(p)) === String(o[0]) ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select></label>`;
const st = p => { const o = get(p), b = parseBg(o.bg);
  return `<div class="st" data-st="${p}"><label>Warna<input type="color" data-k="c1" value="${b.c1}"></label>
  <label class="chk"><input type="checkbox" data-k="g" ${b.g ? 'checked' : ''}>Gradasi</label>
  <span data-k="gw" style="${b.g ? '' : 'display:none'}"><input type="color" data-k="c2" value="${b.c2}"><label class="chk"><input type="checkbox" data-k="m" ${b.m ? 'checked' : ''}>Tengah</label><input type="color" data-k="c3" value="${b.c3}" style="${b.m ? '' : 'display:none'}"></span>
  <label>Teks<input type="color" data-k="tc" value="${hex(o.color)}"></label></div>`; };
const imgSrc = v => gallery[v] || v;
const imgList = (i, j) => { const r = cfg.sections[i].rules[j], arr = Array.isArray(r.images) ? r.images : [];
  return `<div class="fld"><span class="fl">Gambar popup (bisa lebih dari satu)</span>` + arr.map((x0, k) => { const x = imgItem(x0), id = `${i}.${j}.${k}`;
    return `<div class="irow"><span class="th">${x.src ? `<img class="icp" src="${esc(imgSrc(x.src))}" alt="">` : ''}</span><div class="ii"><input type="text" data-ip="${id}" data-ik="src" list="imgs" placeholder="assets/img/nama.jpg" value="${esc(x.src)}"><input type="text" data-ip="${id}" data-ik="caption" placeholder="Keterangan gambar ini (opsional)" value="${esc(x.caption)}"></div>
      <div class="ia"><button type="button" class="mini" data-mvimg="${id},-1" ${k === 0 ? 'disabled' : ''}>▲</button><button type="button" class="mini" data-mvimg="${id},1" ${k === arr.length - 1 ? 'disabled' : ''}>▼</button><button type="button" class="mini" data-delimgrow="${id}">×</button></div></div>`; }).join('') +
    `<div class="add"><button type="button" data-addimg="${i}.${j}">+ Upload gambar (bisa pilih banyak)</button><button type="button" data-addimgpath="${i}.${j}">+ Isi lokasi manual</button></div></div>`; };
function setImgField(i, j, k, key, v) { const arr = cfg.sections[i].rules[j].images, cur = imgItem(arr[k]); cur[key] = key === 'src' ? v.trim() : v; arr[k] = cur.caption ? { src: cur.src, caption: cur.caption } : cur.src; }

/* ---------- isi tiap tab ---------- */
const tUmum = () => `
  ${inp('title', 'Judul section')}${chk('showDate', 'Tampilkan tanggal')}${inp('dateFormat', 'Format tanggal ({DD} {MMM} {MMMM} {YYYY} {dddd})')}
  ${chk('showNav', 'Tombol minggu sebelumnya / selanjutnya')}${chk('showDayDate', 'Tanggal kecil di bawah nama hari')}
  <div class="row2">${inp('maxWeeksBack', 'Boleh mundur (minggu)', 'number', 'min="0"')}${inp('maxWeeksAhead', 'Boleh maju (minggu)', 'number', 'min="0"')}</div>
  ${sel('dayTabs', 'Tab pilih hari', [['auto', 'Otomatis'], ['true', 'Selalu tampil'], ['false', 'Sembunyikan']], 'tabs')}
  <div class="card2"><h4>Teks tombol</h4>${inp('labels.prevWeek', 'Minggu sebelumnya')}${inp('labels.nextWeek', 'Minggu selanjutnya')}${inp('labels.backToToday', 'Kembali ke hari ini')}</div>
  <div class="card2"><h4>Popup gambar</h4>
    ${inp('imagePopup.title', 'Judul ({value} = teks tombol)')}${inp('imagePopup.subtitle', 'Sub judul (token tanggal)')}${chk('imagePopup.showHint', 'Ikon gambar kecil di tombol')}
    <div class="row2">${inp('labels.closeImage', 'Teks tutup')}${inp('labels.imageMissing', 'Teks gambar tidak ada')}</div></div>`;

const tTema = () => `
  <div class="card2"><h4>Ukuran</h4>
    <div class="row2">${inp('theme.scale', 'Skala (1 = bawaan, 1.15 = 15% lebih besar)', 'number', 'min="0.6" max="2" step="0.05"')}${inp('theme.maxWidth', 'Lebar maksimal')}</div>
    <p class="hint">Tabel, kartu, huruf, dan tombol ikut membesar sesuai skala. Lebar 900px sama dengan section Jadwal Kerja.</p></div>
  <div class="card2"><h4>Warna</h4>
    <div class="row3">${col('theme.text', 'Teks')}${col('theme.muted', 'Teks redup')}${col('theme.cardBg', 'Latar kartu')}${col('theme.cardBorder', 'Garis kartu')}${col('theme.highlight', 'Highlight hari', 1)}</div></div>
  <div class="card2"><h4>Lainnya</h4>${inp('theme.radius', 'Radius sudut')}${inp('theme.font', 'Font (CSS)')}${inp('theme.shadow', 'Bayangan kartu')}</div>`;

const secHTML = (s, i) => { const P = k => `sections.${i}.${k}`, n = cfg.sections.length;
  const head = `<div class="ih"><b>${s.type === 'table' ? 'Tabel mingguan' : 'Kartu piket'}: ${esc(s.title)}</b><span><button class="mini" data-mv="${i},-1" ${i === 0 ? 'disabled' : ''}>▲</button> <button class="mini" data-mv="${i},1" ${i === n - 1 ? 'disabled' : ''}>▼</button> <button class="mini" data-del="${i}">Hapus</button></span></div>
    <div class="row2">${inp(P('label'), 'Label kecil')}${inp(P('title'), 'Judul')}</div>${inp(P('column'), 'Nama kolom data (sama dengan header sheet)', 'text', 'list="cols"')}`;
  if (s.type === 'duty') return `<div class="card2">${head}<h5>Warna kartu</h5>${st(P('style'))}</div>`;
  return `<div class="card2">${head}<h5>Warna default</h5>${st(P('defaultStyle'))}<h5>Aturan warna (jika teks mengandung kata kunci) + gambar popup</h5>` +
    (s.rules || []).map((r, j) => `<div class="item"><div class="ih">${inp(P(`rules.${j}.match`), 'Kata kunci')}<button class="mini" data-delrule="${i},${j}">Hapus</button></div>${st(P(`rules.${j}`))}
      ${imgList(i, j)}${inp(P(`rules.${j}.caption`), 'Keterangan umum (dipakai jika gambar tidak punya keterangan sendiri)')}</div>`).join('') +
    `<button data-addrule="${i}">+ Aturan warna</button></div>`; };
const tJadwal = () => `${cfg.sections.map(secHTML).join('')}<div class="add"><button data-addtable>+ Tabel mingguan (mis. Pakaian)</button><button data-addduty>+ Kartu piket</button></div>`;

const usedBy = path => { const u = []; cfg.sections.forEach(s => (s.rules || []).forEach(r => { if (ruleImgs(r).includes(path)) u.push(`${s.title} › ${r.match}`); })); return u; };
const tGambar = () => { const keys = Object.keys(gallery); return `
  <div class="card2"><h4>Galeri gambar popup</h4>
    <p class="hint">Upload di sini atau langsung dari tab Jadwal. Gambar otomatis dikecilkan (maks. 1280px). Saat klik <b>Unduh paket (.zip)</b>, gambar yang dipakai masuk ke folder <code>assets/img/</code> di dalam zip, siap ditimpa ke folder Schedule.</p>
    <div class="add"><button data-upload="gallery">+ Upload gambar</button></div></div>
  ${keys.length ? keys.map(k => { const u = usedBy(k); return `<div class="gal"><div class="gt" style="background-image:url('${esc(gallery[k])}')"></div><div><b>${esc(k)}</b><small>${kb(gallery[k])} KB · ${u.length ? 'dipakai di: ' + esc(u.join(', ')) : 'belum dipakai di aturan mana pun'}</small></div>
      <div class="ga"><button class="mini" data-dlimg="${esc(k)}">Unduh</button><button class="mini" data-delimg="${esc(k)}">Hapus</button></div></div>`; }).join('') : '<p class="hint">Belum ada gambar.</p>'}`; };

const allCols = () => { const s = [cfg.data.dayColumn]; (cfg.data.manualRows || []).forEach(r => Object.keys(r).forEach(k => !s.includes(k) && s.push(k))); cfg.sections.forEach(x => x.column && !s.includes(x.column) && s.push(x.column)); return s; };
const ensureCols = () => { const c = allCols(); (cfg.data.manualRows || []).forEach(r => c.forEach(k => { if (!(k in r)) r[k] = ''; })); };
const tData = () => { const d = cfg.data, SY = d.source === 'sheet'; return `
  <div class="card2"><h4>Sumber data</h4>${sel('data.source', 'Sumber', [['sheet', 'Google Sheet'], ['manual', 'Manual (tabel di bawah)']])}
  ${SY ? inp('data.sheetUrl', 'Link CSV tab "Schedule"') + inp('data.refreshMinutes', 'Refresh tiap (menit)', 'number', 'min="0"') + chk('data.fallbackToManual', 'Pakai data manual jika sheet gagal') : ''}
  ${inp('data.dayColumn', 'Nama kolom hari')}${list('data.days', 'Urutan hari (pisah koma)')}</div>
  <div class="card2"><h4>Data manual</h4><div class="hint" id="gridnote"></div>
  <div class="add"><button data-loadsheet>Muat data dari Google Sheet ke tabel</button></div><div id="grid"></div></div>`; };

const TABS = [['umum', 'Umum', tUmum], ['tema', 'Tema', tTema], ['jadwal', 'Jadwal', tJadwal], ['gambar', 'Gambar', tGambar], ['data', 'Data', tData]];
function setTab(t) { tab = t; store('jsTab', t); $$('[data-tab]').forEach(s => { s.hidden = s.dataset.tab !== t; }); $$('[data-tab-btn]').forEach(b => b.classList.toggle('on', b.dataset.tabBtn === t)); }
function renderPanel() {
  migrate();
  const keep = $('#panel').scrollTop;
  $('#tabs').innerHTML = TABS.map(t => `<button data-tab-btn="${t[0]}">${t[1]}</button>`).join('');
  $('#panel').innerHTML = TABS.map(t => `<section data-tab="${t[0]}">${t[2]()}</section>`).join('') +
    `<datalist id="imgs">${Object.keys(gallery).map(k => `<option value="${esc(k)}">`).join('')}</datalist><datalist id="cols">${allCols().map(c => `<option value="${esc(c)}">`).join('')}</datalist>`;
  setTab(tab); renderGrid(); $('#panel').scrollTop = keep;
}
function renderGrid() {
  if (!$('#grid')) return; ensureCols(); const c = allCols(), rows = cfg.data.manualRows || [];
  $('#grid').innerHTML = '<div class="gscroll"><table class="mg"><thead><tr>' + c.map(x => `<th>${esc(x)}</th>`).join('') + '<th></th></tr></thead><tbody>' +
    rows.map((r, i) => '<tr>' + c.map(k => `<td><input type="text" data-r="${i}" data-c="${esc(k)}" value="${esc(r[k])}"></td>`).join('') + `<td><button class="mini" data-delrow="${i}">×</button></td></tr>`).join('') +
    '</tbody></table></div><div class="add"><button data-addrow>+ Baris (hari)</button><input type="text" id="newcol" placeholder="Nama kolom baru" style="width:160px;margin:0"><button data-addcol>+ Kolom</button></div>';
  $('#gridnote').textContent = cfg.data.source === 'sheet' ? 'Sumber sekarang Google Sheet, jadi preview mengikuti sheet. Tabel ini dipakai jika sumber = Manual (atau jika sheet gagal dimuat).' : 'Sumber Manual: ubah tabel ini, preview langsung berubah.';
}

/* ---------- output: config, kode, preview ---------- */
const diff = (d, c) => { if (Array.isArray(c) || !c || typeof c !== 'object') return JSON.stringify(d) === JSON.stringify(c) ? undefined : c;
  const o = {}; for (const k in c) { const r = diff(d && d[k], c[k]); if (r !== undefined) o[k] = r; } return Object.keys(o).length ? o : undefined; };
const cleanCfg = () => { const c = JSON.parse(JSON.stringify(cfg)); delete c.assetMap; if (c.data.source === 'sheet' && !c.data.fallbackToManual) delete c.data.manualRows; return c; };
const configText = () => '/* Joomax Schedule - pengaturan. Dibuat oleh demo.html. Timpa file ini di js/schedule.config.js */\nwindow.SCHEDULE_CONFIG = ' + JSON.stringify(diff(JoomaxSchedule.defaults, cleanCfg()) || {}, null, 2) + ';\n';
function upd() {
  store('jsDemoCfg3', JSON.stringify(cfg));
  $('#out').value = `<div id="joomax-schedule"></div>\n<script src="${$('#src').value}"><\/script>`;
  const g = cleanCfg(); ['manualRows', 'sheetUrl', 'source', 'fallbackToManual'].forEach(k => delete g.data[k]);
  $('#out2').value = 'const CONFIG = ' + JSON.stringify(diff(JoomaxSchedule.defaults, g) || {}, null, 2) + ';';
  clearTimeout(tm);
  tm = setTimeout(() => { inst && inst.destroy(); $('#pv').innerHTML = ''; const d = document.createElement('div'); $('#pv').appendChild(d);
    const pc = JSON.parse(JSON.stringify(cfg)); pc.assetMap = gallery; inst = JoomaxSchedule.init(d, pc); inst.setEditMode(editOn); }, 250);
}
function syncEdit() { $('#edit').checked = editOn; $('#hint').textContent = editOn ? 'Mode edit aktif: klik judul, tabel, kartu, atau tombol di preview untuk membuka pengaturannya. Matikan untuk mencoba popup gambar seperti pengunjung.' : 'Mode edit mati: preview berfungsi seperti di web asli (coba klik tombol pakaian yang punya gambar).'; inst && inst.setEditMode(editOn); }

/* ---------- gambar: proses, galeri, zip ---------- */
function processImage(file, max = 1280) {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onerror = () => rej(new Error('Gagal membaca file'));
    fr.onload = () => {
      if (file.type === 'image/svg+xml') return res({ url: fr.result, ext: 'svg' });
      const img = new Image(); img.onerror = () => rej(new Error('Gambar tidak bisa dibaca'));
      img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas'), png = file.type === 'image/png';
        c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
        const x = c.getContext('2d'); if (!png) { x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); } x.drawImage(img, 0, 0, c.width, c.height);
        res({ url: c.toDataURL(png ? 'image/png' : 'image/jpeg', 0.86), ext: png ? 'png' : 'jpg' }); };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}
function addToGallery(file, r) {
  const base = (file.name.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'gambar');
  let path = `assets/img/${base}.${r.ext}`, n = 2; while (gallery[path] && gallery[path] !== r.url) path = `assets/img/${base}-${n++}.${r.ext}`;
  gallery[path] = r.url; if (!store('jsGallery3', JSON.stringify(gallery))) toast('Penyimpanan browser penuh: unduh zip sekarang agar gambar tidak hilang saat halaman ditutup.');
  return path;
}
const dataToBytes = u => { const b = atob(u.split(',')[1] || ''), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
const svgToBytes = u => /;base64,/.test(u) ? dataToBytes(u) : new TextEncoder().encode(decodeURIComponent(u.split(',').slice(1).join(',')));
const imgBytes = u => /^data:image\/svg/.test(u) && !/;base64,/.test(u) ? svgToBytes(u) : dataToBytes(u);
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = u8 => { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function makeZip(files) {                                   // zip sederhana (tanpa kompresi), nama file UTF-8
  const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
  const u16 = n => [n & 255, (n >> 8) & 255], u32 = n => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255];
  files.forEach(f => {
    const nm = enc.encode(f.name), crc = crc32(f.data), sz = f.data.length;
    const lh = new Uint8Array([0x50, 0x4b, 3, 4, 20, 0, 0, 8, 0, 0, 0, 0, 33, 0, ...u32(crc), ...u32(sz), ...u32(sz), ...u16(nm.length), 0, 0]);
    parts.push(lh, nm, f.data);
    cen.push(new Uint8Array([0x50, 0x4b, 1, 2, 20, 0, 20, 0, 0, 8, 0, 0, 0, 0, 33, 0, ...u32(crc), ...u32(sz), ...u32(sz), ...u16(nm.length), 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ...u32(off)]), nm);
    off += lh.length + nm.length + sz;
  });
  const cdSize = cen.reduce((a, b) => a + b.length, 0), end = new Uint8Array([0x50, 0x4b, 5, 6, 0, 0, 0, 0, ...u16(files.length), ...u16(files.length), ...u32(cdSize), ...u32(off), 0, 0]);
  return new Blob([...parts, ...cen, end], { type: 'application/zip' });
}
function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
function packageFiles() {
  const used = new Set(); cfg.sections.forEach(s => (s.rules || []).forEach(r => { ruleImgs(r).forEach(p => { if (gallery[p]) used.add(p); }); }));
  return [{ name: 'js/schedule.config.js', data: new TextEncoder().encode(configText()) }].concat([...used].map(p => ({ name: p, data: imgBytes(gallery[p]) })));
}

/* ---------- edit via klik di preview ---------- */
function focusPath(p) {
  let el = $(`#panel [data-p="${p}"]`) || $(`#panel [data-p^="${p}."]`), box = null;
  if (!el) { const g = $(`#panel [data-st="${p}"]`); if (g) { el = g.querySelector('input'); box = g; } }
  if (!el) { toast('Pengaturan untuk bagian ini belum ada di panel.'); return; }
  setTab(el.closest('[data-tab]').dataset.tab);
  el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.focus({ preventScroll: true }); if (el.type === 'text') el.select();
  const b = box || el.closest('label') || el; b.classList.remove('flash'); void b.offsetWidth; b.classList.add('flash'); setTimeout(() => b.classList.remove('flash'), 1600);
}
$('#pv').addEventListener('click', e => {
  if (!editOn) return;
  const t = e.composedPath().find(n => n.dataset && n.dataset.edit); if (!t) return;
  e.preventDefault(); e.stopPropagation(); focusPath(t.dataset.edit);
}, true);

/* ---------- event panel ---------- */
$('#tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab-btn]'); if (b) setTab(b.dataset.tabBtn); });
$('#panel').addEventListener('input', e => {
  const t = e.target, p = t.dataset.p, k = t.dataset.k;
  if (p) {
    const ty = t.dataset.t; let v = t.value;
    if (ty === 'b') v = t.checked; else if (ty === 'n' || ty === 'number') v = +v;
    else if (ty === 'hl') v = v + '14'; else if (ty === 'list') v = v.split(',').map(x => x.trim()).filter(Boolean);
    else if (ty === 'tabs') v = v === 'auto' ? 'auto' : v === 'true';
    set(p, v);
    const f = t.closest('.icf'); if (f) f.querySelector('.th').innerHTML = v ? `<img class="icp" src="${esc(imgSrc(v))}" alt="">` : '';
  } else if (k) {
    const g = t.closest('.st'), o = get(g.dataset.st), q = x => g.querySelector(`[data-k="${x}"]`);
    const c1 = q('c1').value, c2 = q('c2').value, c3 = q('c3').value, gr = q('g').checked, mid = q('m').checked;
    q('gw').style.display = gr ? '' : 'none'; q('c3').style.display = mid ? '' : 'none';
    o.bg = !gr ? c1 : mid ? `linear-gradient(90deg,${c1} 0%,${c3} 50%,${c2} 100%)` : `linear-gradient(90deg,${c1} 0%,${c2} 100%)`; o.color = q('tc').value;
  } else if (t.dataset.ip !== undefined) {
    const [i, j, k] = t.dataset.ip.split('.').map(Number); setImgField(i, j, k, t.dataset.ik, t.value);
    if (t.dataset.ik === 'src') t.closest('.irow').querySelector('.th').innerHTML = t.value.trim() ? `<img class="icp" src="${esc(imgSrc(t.value.trim()))}" alt="">` : '';
  } else if (t.dataset.r !== undefined) cfg.data.manualRows[+t.dataset.r][t.dataset.c] = t.value;
  else return;
  upd();
});
$('#panel').addEventListener('change', e => {
  const p = e.target.dataset.p;
  if (p === 'data.source') { renderPanel(); upd(); }
  else if (p && (/^sections\.\d+\.(title|column)$/.test(p) || /\.match$/.test(p))) { renderPanel(); }
  else if (p && /^data\.(dayColumn|days)$/.test(p)) renderGrid();
});
$('#panel').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const D = b.dataset, S = cfg.sections, R = cfg.data.manualRows;
  if (D.upload) { uploadTarget = D.upload; $('#file').click(); return; }
  if (D.dlimg) { const p = D.dlimg; download(new Blob([imgBytes(gallery[p])]), p.split('/').pop()); return; }
  if (D.loadsheet !== undefined) { loadSheet(); return; }
  if (D.del !== undefined) S.splice(+D.del, 1);
  else if (D.mv !== undefined) { const [i, d] = D.mv.split(',').map(Number); [S[i], S[i + d]] = [S[i + d], S[i]]; }
  else if (D.addtable !== undefined) S.push({ type: 'table', label: 'Jadwal', title: 'Jadwal Baru', column: '', defaultStyle: { bg: '#e5e7eb', color: '#333333' }, rules: [] });
  else if (D.addduty !== undefined) S.push({ type: 'duty', label: 'Piket', title: 'Piket Baru', column: '', style: { bg: '#51677d', color: '#ffffff' }, people: {} });
  else if (D.addrule !== undefined) S[+D.addrule].rules.push({ match: '', bg: '#cccccc', color: '#111111' });
  else if (D.delrule !== undefined) { const [i, j] = D.delrule.split(',').map(Number); S[i].rules.splice(j, 1); }
  else if (D.addimg !== undefined) { uploadTarget = 'imgs:' + D.addimg; $('#file').click(); return; }
  else if (D.addimgpath !== undefined) { const [i, j] = D.addimgpath.split('.').map(Number), r = S[i].rules[j]; r.images = r.images || []; r.images.push(''); }
  else if (D.mvimg !== undefined) { const [id, d] = D.mvimg.split(','), [i, j, k] = id.split('.').map(Number), a = S[i].rules[j].images; [a[k], a[k + +d]] = [a[k + +d], a[k]]; }
  else if (D.delimgrow !== undefined) { const [i, j, k] = D.delimgrow.split('.').map(Number); S[i].rules[j].images.splice(k, 1); }
  else if (D.delimg !== undefined) { delete gallery[D.delimg]; store('jsGallery3', JSON.stringify(gallery)); S.forEach(s => (s.rules || []).forEach(r => { if (Array.isArray(r.images)) r.images = r.images.filter(x => imgItem(x).src !== D.delimg); })); }
  else if (D.addrow !== undefined) { const r = {}; allCols().forEach(c => r[c] = ''); R.push(r); renderGrid(); upd(); return; }
  else if (D.delrow !== undefined) { R.splice(+D.delrow, 1); renderGrid(); upd(); return; }
  else if (D.addcol !== undefined) { const n = $('#newcol').value.trim(); if (n && !allCols().includes(n)) { R.forEach(r => r[n] = ''); renderGrid(); upd(); } return; }
  else return;
  renderPanel(); upd();
});
async function loadSheet() {
  try {
    const u = cfg.data.sheetUrl, r = await fetch(u + (u.includes('?') ? '&' : '?') + 't=' + Date.now()); if (!r.ok) throw 0;
    const rows = JoomaxSchedule.parseCSV(await r.text()); if (!rows.length) throw 0;
    cfg.data.manualRows = rows; renderGrid(); upd(); $('#gridnote').textContent = 'Data dari Google Sheet berhasil dimuat ke tabel.';
  } catch (e) { $('#gridnote').textContent = 'Gagal memuat sheet. Cek link dan pastikan tab sudah Publish to web (CSV).'; }
}

/* ---------- bar atas & berkas ---------- */
$('#file').addEventListener('change', async e => {
  const files = [...e.target.files]; e.target.value = ''; if (!files.length) return;
  const paths = [];
  for (const f of files) { try { paths.push(addToGallery(f, await processImage(f))); } catch (err) { toast((f.name || 'gambar') + ': ' + (err.message || 'upload gagal')); } }
  if (!paths.length) return;
  if (uploadTarget.startsWith('imgs:')) { const [i, j] = uploadTarget.slice(5).split('.').map(Number), r = cfg.sections[i].rules[j]; r.images = r.images || []; paths.forEach(p => { if (!r.images.some(x => imgItem(x).src === p)) r.images.push(p); }); }
  renderPanel(); upd(); toast(paths.length === 1 ? `Gambar tersimpan sebagai ${paths[0]}` : `${paths.length} gambar ditambahkan`);
});
$('#open').onclick = () => $('#cfgfile').click();
$('#cfgfile').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { const t = await f.text(), o = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); cfg = merge(DEF(), o); migrate(); renderPanel(); upd(); toast('Config dimuat. Gambar yang sudah ada di folder assets/img tetap dipakai lewat lokasinya.'); }
  catch (err) { toast('File config tidak bisa dibaca.'); }
});
$('#dlcfg').onclick = () => download(new Blob([configText()], { type: 'text/javascript' }), 'schedule.config.js');
$('#dlzip').onclick = () => { const f = packageFiles(); download(makeZip(f), 'schedule-update.zip'); toast(`Zip berisi ${f.length} file (config + ${f.length - 1} gambar). Ekstrak lalu timpa ke folder Schedule.`); };
$('#src').addEventListener('input', upd);
$('#edit').addEventListener('change', e => { editOn = e.target.checked; store('jsEdit', editOn ? '1' : '0'); syncEdit(); });
$('#wd').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('#wd button').forEach(x => x.classList.toggle('on', x === b)); $('#pvin').style.maxWidth = b.dataset.w; });
const copyBtn = (btn, area) => { $(btn).onclick = () => { const o = $(area), b = $(btn), t = b.textContent; o.select(); (navigator.clipboard ? navigator.clipboard.writeText(o.value) : Promise.reject()).catch(() => document.execCommand('copy')); b.textContent = 'Tersalin!'; setTimeout(() => b.textContent = t, 1500); }; };
copyBtn('#copy', '#out'); copyBtn('#copy2', '#out2');
$('#reset').onclick = () => { cfg = DEF(); renderPanel(); upd(); toast('Pengaturan dikembalikan ke bawaan.'); };
renderPanel(); syncEdit(); upd();
