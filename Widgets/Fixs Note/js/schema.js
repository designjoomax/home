/* Daftar semua pengaturan: default, batas, dan kontrolnya di demo.html.
   Fitur baru: tambahkan satu baris di sini + nilainya di config.js. */
(function () {
  "use strict";
  var T = function (path, label, def) { return { path: path, label: label, def: def, type: "toggle" }; };
  var C = function (path, label, def) { return { path: path, label: label, def: def, type: "color" }; };
  var R = function (path, label, def, min, max, step, unit) { return { path: path, label: label, def: def, type: "range", min: min, max: max, step: step, unit: unit }; };
  var S = function (path, label, def, opts) { return { path: path, label: label, def: def, type: "select", options: opts }; };

  var SHAPES = [["layered", "Lapis"], ["glow", "Gradasi penuh"], ["minimal", "Minimal"]];
  var COLORS = [["yellow", "Sunset"], ["green", "Mint"], ["blue", "Langit"], ["pink", "Rose"], ["purple", "Lavender"], ["gray", "Grafit"]];
  var X = function (path, label, def, max) { return { path: path, label: label, def: def, type: "text", max: max }; };
  var PAL = { yellow: ["#fca934", "#fde23c"], green: ["#4fd1a5", "#c6f36b"], blue: ["#5aa9ff", "#7ef0ea"], pink: ["#ff7fa5", "#ffc46b"], purple: ["#a78bfa", "#f5a8e8"], gray: ["#a8a29e", "#e7e5e4"] };

  var K = function (path, label) { return { path: path, label: label, def: "", type: "ink" }; };
  var groups = [
    { title: "Tema", items: [
      S("theme.mode", "Mode", "light", [["auto", "Ikut perangkat"], ["light", "Terang"], ["dark", "Gelap"]]),
      C("theme.paper", "Kertas (terang)", "#fdf7ee"),
      C("theme.ink", "Teks (terang)", "#2f2008"),
      C("theme.paperDark", "Kertas (gelap)", "#1f1d1a"),
      C("theme.inkDark", "Teks (gelap)", "#f6efe3"),
      C("theme.accent", "Warna aksen", "#2f2008")
    ] },
    { title: "Warna teks", items: [
      T("theme.autoContrast", "Sesuaikan kontras otomatis", true),
      R("theme.contrast", "Target kontras", 4.5, 3, 7, 0.5, ":1"),
      K("theme.text.title", "Judul"), K("theme.text.sub", "Subjudul"), K("theme.text.body", "Teks & tugas"),
      K("theme.text.label", "Label atas"), K("theme.text.time", "Jam"), K("theme.text.button", "Tombol")
    ] },
    { title: "Palet warna", items: [].concat.apply([], COLORS.map(function (c) {
      return [C("theme.colors." + c[0] + ".main", c[1] + " utama", PAL[c[0]][0]), C("theme.colors." + c[0] + ".glow", c[1] + " kilau", PAL[c[0]][1])];
    })) },
    { title: "Font", items: [
      S("font.family", "Jenis", "sans", [["sans", "Sans"], ["serif", "Serif"], ["mono", "Mono"], ["hand", "Tulisan tangan"]]),
      R("font.size", "Ukuran", 15, 12, 20, 1, "px")
    ] },
    { title: "Layout", items: [
      S("layout.mode", "Posisi", "toggle", [["toggle", "Tombol buka/tutup"], ["inline", "Selalu tampil"], ["floating", "Melayang"], ["panel", "Panel samping"]]),
      S("layout.sizeMode", "Ukuran", "auto", [["auto", "Otomatis"], ["manual", "Manual"]]),
      R("layout.perView", "Kartu per layar", 3, 1, 5, 1, ""),
      R("layout.scale", "Skala", 75, 50, 130, 5, "%"),
      R("layout.maxWidth", "Lebar maksimal (0 = penuh)", 0, 0, 1400, 20, "px"),
      S("layout.arrange", "Susunan", "row", [["row", "Berbaris (swipe)"], ["grid", "Grid"]]),
      S("layout.shape", "Gaya kartu", "layered", SHAPES),
      R("layout.width", "Lebar kartu", 340, 240, 460, 10, "px"),
      R("layout.height", "Tinggi kartu", 410, 260, 560, 10, "px"),
      R("layout.gap", "Jarak", 20, 8, 48, 2, "px")
    ] },
    { title: "Tombol Note", items: [
      R("button.gap", "Jarak ke bingkai", 16, 0, 48, 2, "px"),
      S("button.style", "Isi tombol", "both", [["both", "Ikon + teks"], ["icon", "Ikon saja"], ["text", "Teks saja"]]),
      S("button.align", "Posisi tombol", "center", [["flex-start", "Kiri"], ["center", "Tengah"], ["flex-end", "Kanan"]]),
      T("button.startOpen", "Terbuka dari awal", false),
      { path: "button.color", label: "Warna tombol", def: "", type: "ink" },
      { path: "button.textColor", label: "Warna teks & ikon", def: "", type: "ink" }
    ] },
    { title: "Sinkron isi", items: [
      S("sync.mode", "Sumber isi", "json", [["json", "Berkas notes.json"], ["sheet", "Google Sheets (CSV)"]]),
      X("sync.url", "Alamat CSV / link Sheets", "", 400)
    ] },
    { title: "Sudut", items: [
      T("layout.cornerLink", "Samakan 4 sudut", true),
      R("layout.radius", "Semua sudut", 40, 0, 64, 2, "px"),
      R("layout.corner.tl", "Kiri atas", 40, 0, 64, 2, "px"),
      R("layout.corner.tr", "Kanan atas", 40, 0, 64, 2, "px"),
      R("layout.corner.br", "Kanan bawah", 40, 0, 64, 2, "px"),
      R("layout.corner.bl", "Kiri bawah", 40, 0, 64, 2, "px")
    ] },
    { title: "Animasi", items: [
      T("animation.enabled", "Animasi", true),
      T("animation.hover", "Angkat saat disorot", true),
      R("animation.speed", "Durasi", 350, 100, 900, 50, "ms"),
      R("animation.popSpeed", "Durasi pop-up", 340, 200, 900, 20, "ms"),
      R("animation.bounce", "Pantulan pop-up", 8, 0, 50, 2, "%"),
      T("animation.autoplay", "Geser otomatis", false),
      R("animation.interval", "Jeda geser", 4, 2, 10, 1, "dtk")
    ] },
    { title: "Fitur", items: [
      T("features.expand", "Klik note untuk perbesar", true),
      T("features.popNav", "Pindah note di pop-up", true),
      T("features.progress", "Progres checklist", true),
      T("features.badge", "Angka tugas di tombol Note", true),
      T("features.deepLink", "Link langsung ke note (#note=id)", true),
      T("features.schedule", "Jadwal tayang (mulai/sampai)", true),
      T("features.frame", "Bingkai section", false),
      T("features.title", "Judul section", false),
      T("features.search", "Pencarian", false),
      T("features.tags", "Filter tag", false),
      T("features.arrows", "Tombol panah", true),
      T("features.dots", "Titik penunjuk", true),
      T("features.drag", "Geser pakai mouse", true),
      T("features.label", "Label kartu", true),
      T("features.time", "Jam di kartu", true),
      T("features.done", "Tombol Selesai", true),
      T("features.add", "Tombol tambah tugas", true),
      T("features.checklist", "Checklist bisa dicentang", true),
      T("features.noteTags", "Tag di kartu", false)
    ] },
    { title: "Bar pop-up (gaya Keep)", items: [
      T("bar.copy", "Ikon salin", true),
      T("bar.pin", "Ikon pin (pribadi)", true),
      T("bar.palette", "Ikon warna (note buatan sendiri)", true),
      T("bar.more", "Menu titik tiga", true),
      T("bar.edited", "Waktu \"Diedit\"", true)
    ] },
    { title: "Pengunjung", items: [
      S("crowd.mode", "Penyimpanan", "local", [["local", "Di perangkat ini"], ["firebase", "Firebase (bersama, belum tersambung)"]]),
      T("crowd.edit", "Edit, coret, hapus baris sendiri", true),
      T("crowd.strike", "Coret teks (baris sendiri)", true),
      T("crowd.doodle", "Gambar bebas di pop-up", true),
      T("crowd.assist", "Tombol rapikan coretan (lurus, halus, lingkaran)", true),
      T("crowd.newNote", "Pengunjung bisa buat note baru", true),
      T("crowd.requestDelete", "Ajukan hapus note ke admin", true),
      R("crowd.maxLen", "Maks. huruf per baris", 200, 40, 500, 10, ""),
      R("crowd.maxLines", "Maks. baris pengunjung per note", 30, 5, 100, 5, ""),
      X("crowd.room", "Nama ruang data (kosong = otomatis)", "", 60),
      X("crowd.projectId", "Firebase projectId", "", 80),
      X("crowd.apiKey", "Firebase apiKey", "", 100)
    ] },
    { title: "Teks tombol", items: [
      X("text.done", "Selesai", "Selesai"),
      X("text.add", "Isian tugas baru", "Tugas baru"),
      X("text.search", "Isian cari", "Cari catatan"),
      X("text.open", "Tombol buka", "Note")
    ] }
  ];

  var ITEMS = [].concat.apply([], groups.map(function (g) { return g.items; }));
  var BLOCKS = [["title", "Judul"], ["search", "Pencarian"], ["tags", "Filter tag"], ["notes", "Deretan note"], ["dots", "Titik penunjuk"]];
  var has = function (list, v) { return list.some(function (o) { return o[0] === v; }); };
  var obj = function (v) { return v && typeof v === "object" && !Array.isArray(v) ? v : {}; };

  function get(o, path) { return path.split(".").reduce(function (a, k) { return obj(a)[k]; }, o); }
  function set(o, path, v) {
    var keys = path.split("."), last = keys.pop();
    keys.reduce(function (a, k) { return a[k] || (a[k] = {}); }, o)[last] = v;
  }

  // Nilai apa pun dari luar (file, import, postMessage) disaring di sini.
  function clean(raw) {
    var out = {};
    ITEMS.forEach(function (it) {
      var v = get(raw, it.path), ok = false;
      if (it.type === "text") {
        ok = typeof v === "string";
        if (ok) v = v.slice(0, it.max || 40);
        if (ok && it.path === "sync.url" && !/^(https:\/\/\S*|http:\/\/localhost\S*)?$/.test(v)) v = "";
      }
      if (it.type === "toggle") ok = typeof v === "boolean";
      if (it.type === "color") ok = typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);
      if (it.type === "ink") ok = v === "" || (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v));
      if (it.type === "select") ok = has(it.options, v);
      if (it.type === "range") { ok = typeof v === "number" && isFinite(v); if (ok) v = Math.min(it.max, Math.max(it.min, v)); }
      set(out, it.path, ok ? v : it.def);
    });
    var ids = function (v) {
      return (Array.isArray(v) ? v : []).filter(function (x, i, a) { return typeof x === "string" && a.indexOf(x) === i; });
    };
    var order = ids(obj(raw && raw.layout).blocks).filter(function (b) { return has(BLOCKS, b); });
    BLOCKS.forEach(function (b) { if (order.indexOf(b[0]) < 0) order.push(b[0]); });
    out.layout.blocks = order;
    var custom = obj(raw && raw.theme).custom, seen = {};
    out.theme.custom = (Array.isArray(custom) ? custom : []).filter(function (p) {
      var ok = p && /^c[a-z0-9]{1,20}$/.test(p.id) && !seen[p.id] && /^#[0-9a-f]{6}$/i.test(p.main) && /^#[0-9a-f]{6}$/i.test(p.glow);
      if (ok) seen[p.id] = true;
      return ok;
    }).slice(0, 40).map(function (p) { return { id: p.id, name: String(p.name || "Gradasi").slice(0, 30), main: p.main, glow: p.glow }; });
    var n = obj(raw && raw.notes), styles = {};
    Object.keys(obj(n.styles)).forEach(function (id) {
      var s = obj(n.styles[id]), keep = {};
      if (has(SHAPES, s.shape)) keep.shape = s.shape;
      if (has(COLORS, s.color)) keep.color = s.color;
      if (id !== "__proto__" && Object.keys(keep).length) styles[id] = keep;
    });
    out.notes = { order: ids(n.order), hidden: ids(n.hidden), styles: styles };
    return out;
  }

  window.FixsSchema = { groups: groups, items: ITEMS, shapes: SHAPES, colors: COLORS, blocks: BLOCKS, get: get, set: set, clean: clean };
})();
