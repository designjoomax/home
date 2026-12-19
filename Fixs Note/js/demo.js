/* Panel kontrol demo.html */
(function () {
  "use strict";
  var S = window.FixsSchema, $ = function (id) { return document.getElementById(id); };
  var Store = window.FixsNoteStore;
  var copyOf = function (o) { return JSON.parse(JSON.stringify(o)); };
  var cfg = S.clean(window.CONFIG);
  var data = null, history = [], pos = 0, saved = "", dir = null;
  var tab = "content", sel = null, editing = true, inkOpen = false;
  var snap = function () { return JSON.stringify({ c: cfg, d: data }); };
  var frame = $("preview"), panel = $("panel");
  var target = location.protocol === "file:" ? "*" : location.origin;

  function h(tag, attrs) {
    var el = document.createElement(tag);
    for (var k in attrs || {}) el.setAttribute(k, attrs[k]);
    for (var i = 2; i < arguments.length; i++) if (arguments[i] != null) el.append(arguments[i]);
    return el;
  }
  function post(msg) { if ($("live").checked && frame.contentWindow) frame.contentWindow.postMessage(msg, target); }
  function push() {
    post({ type: "fixs:config", config: cfg, edit: editing });
    if (data && cfg.sync.mode !== "sheet") post({ type: "fixs:notes", data: data });
    if (sel) post({ type: "fixs:focus", id: sel });
  }
  function status(text) {
    var sample = location.protocol === "file:" && !dir ? "Isi contoh. Hubungkan folder untuk mengedit isi asli" : "";
    $("status").textContent = text || (snap() === saved ? sample || "Tersimpan" : "Belum disimpan");
    $("undo").disabled = pos <= 0;
    $("redo").disabled = pos >= history.length - 1;
  }
  function record() {
    var now = snap();
    if (now !== history[pos]) {
      history = history.slice(0, pos + 1).concat(now).slice(-100);
      pos = history.length - 1;
    }
  }
  function commit() {
    cfg = S.clean(cfg);
    record();
    push(); status();
  }
  function change(fn) { fn(); commit(); build(); }
  function start() { history = [snap()]; pos = 0; saved = history[0]; }
  function travel(d) {
    if (!history[pos + d]) return;
    pos += d;
    var s = JSON.parse(history[pos]); cfg = s.c; data = s.d;
    push(); build(); status();
  }

  // ---- kontrol dari schema ----
  function normHex(v) {
    var m = /^\s*#?([0-9a-f]{3}|[0-9a-f]{6})\s*$/i.exec(v);
    if (!m) return null;
    var x = m[1].length === 3 ? m[1].replace(/./g, "$&$&") : m[1];
    return "#" + x.toLowerCase();
  }
  // Pemilih warna + kode # + pipet. auto=true: boleh kosong (otomatis)
  function colorBox(label, value, fallback, auto, onLive, onDone) {
    var pick = h("input", { type: "color", "aria-label": label });
    var code = h("input", { type: "text", class: "hex", maxlength: "7", spellcheck: "false", "aria-label": "Kode warna " + label, placeholder: auto ? "Otomatis" : "#000000" });
    var reset = null;
    var show = function (v) {
      pick.value = v || fallback; code.value = v ? v.toUpperCase() : "";
      if (reset) reset.setAttribute("aria-pressed", String(!v));
    };
    var box = h("div", { class: "color" }, pick, code);
    pick.addEventListener("input", function () { show(pick.value); onLive(pick.value); push(); status(); });
    pick.addEventListener("change", function () { onLive(pick.value); onDone(); });
    code.addEventListener("input", function () {
      var v = normHex(code.value);
      if (v && code.value.replace("#", "").trim().length === 6) { pick.value = v; onLive(v); push(); status(); }
    });
    code.addEventListener("change", function () {
      var v = normHex(code.value);
      if (!v && !(auto && !code.value.trim())) return show(value);
      value = v || ""; show(value); onLive(value); onDone();
    });
    if (window.EyeDropper) box.append(btn("Pipet", "Ambil warna dari layar", function () {
      new window.EyeDropper().open().then(function (r) { value = r.sRGBHex; show(value); onLive(value); onDone(); }, function () {});
    }, "mini"));
    if (auto) { reset = btn("Auto", label + " otomatis", function () { value = ""; show(""); onLive(""); onDone(); }, "mini"); box.append(reset); }
    show(value);
    return box;
  }

  function control(it) {
    if (it.type === "color" || it.type === "ink") {
      var box = colorBox(it.label, S.get(cfg, it.path), "#2f2008", it.type === "ink",
        function (v) { S.set(cfg, it.path, v); }, commit);
      box.dataset.path = it.path;
      return h("div", { class: "row color-row" }, h("span", null, it.label), box);
    }
    var val = S.get(cfg, it.path), input, out = null;
    if (it.type === "select") {
      input = h("select");
      it.options.forEach(function (o) { input.append(h("option", { value: o[0] }, o[1])); });
      input.value = val;
    } else {
      input = h("input", { type: it.type === "toggle" ? "checkbox" : it.type });
      if (it.type === "text") input.maxLength = it.max || 40;
      if (it.type === "range") {
        ["min", "max", "step"].forEach(function (k) { input.setAttribute(k, it[k]); });
        out = h("output", null, val + it.unit);
      }
      if (it.type === "toggle") input.checked = val; else input.value = val;
    }
    input.dataset.path = it.path;
    var value = function () { return it.type === "toggle" ? input.checked : it.type === "range" ? Number(input.value) : input.value; };
    // "input" = preview langsung, "change" = satu langkah riwayat
    input.addEventListener("input", function () {
      S.set(cfg, it.path, value()); if (out) out.textContent = input.value + it.unit; push(); status();
    });
    input.addEventListener("change", function () {
      S.set(cfg, it.path, value()); commit();
      if (it.path === "layout.cornerLink" || it.path === "layout.sizeMode") build();
    });
    return h("label", { class: "row " + it.type }, h("span", null, it.label), out, input);
  }

  // ---- daftar yang bisa diseret ----
  function sortable(ids, render, done) {
    var ul = h("ul", { class: "sort" });
    ids.forEach(function (id) {
      var grip = h("button", { class: "grip", title: "Seret, atau tekan panah atas/bawah", "aria-label": "Pindahkan" }, "⠿");
      var li = h("li", null, grip);
      li.dataset.id = id;
      render(li, id);
      ul.append(li);
      var finish = function () { done([].map.call(ul.children, function (x) { return x.dataset.id; })); };
      grip.addEventListener("pointerdown", function (e) {
        e.preventDefault();
        li.classList.add("drag");
        var move = function (ev) {
          var others = [].filter.call(ul.children, function (x) { return x !== li; });
          var next = others.find(function (x) { var r = x.getBoundingClientRect(); return ev.clientY < r.top + r.height / 2; });
          if (next !== li.nextElementSibling) ul.insertBefore(li, next || null);
        };
        var up = function () {
          window.removeEventListener("pointermove", move);
          window.removeEventListener("pointerup", up);
          window.removeEventListener("pointercancel", up);
          li.classList.remove("drag");
          finish();
        };
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
        window.addEventListener("pointercancel", up);
      });
      grip.addEventListener("keydown", function (e) {
        var d = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0;
        if (!d) return;
        e.preventDefault();
        var list = [].map.call(ul.children, function (x) { return x.dataset.id; });
        var i = list.indexOf(id), j = i + d;
        if (j < 0 || j >= list.length) return;
        list.splice(j, 0, list.splice(i, 1)[0]);
        done(list);
      });
    });
    return ul;
  }

  function eye(visible, label, fn) {
    var b = h("button", { class: "eye", "aria-pressed": String(visible), "aria-label": label }, visible ? "Tampil" : "Sembunyi");
    b.addEventListener("click", fn);
    return b;
  }

  function blockList() {
    var names = {};
    S.blocks.forEach(function (b) { names[b[0]] = b[1]; });
    return sortable(cfg.layout.blocks, function (li, id) {
      li.append(h("span", null, names[id]));
      if (id === "notes") return;
      var path = "features." + id, on = S.get(cfg, path);
      li.append(eye(on, "Tampilkan " + names[id], function () { change(function () { S.set(cfg, path, !on); }); }));
    }, function (order) { change(function () { cfg.layout.blocks = order; }); });
  }

  // ---- editor isi ----
  var TYPES = [["task", "Tugas"], ["done", "Tugas selesai"], ["text", "Teks"], ["head", "Subjudul"], ["bullet", "Daftar"]];
  var PREFIX = { task: "- [ ] ", done: "- [x] ", text: "", head: "# ", bullet: "- " };
  function split(line) {
    var m;
    if ((m = /^- \[( |x|X)\] (.*)$/.exec(line))) return [m[1] === " " ? "task" : "done", m[2]];
    if ((m = /^- (.*)$/.exec(line))) return ["bullet", m[1]];
    if ((m = /^#{1,3} (.*)$/.exec(line))) return ["head", m[1]];
    return ["text", line];
  }
  function live(input, fn) {
    input.addEventListener("input", function () { fn(input.value); push(); status(); });
    input.addEventListener("change", function () { fn(input.value); commit(); });
    return input;
  }
  function field(label, value, fn, attrs, key) {
    var i = h("input", Object.assign({ type: "text", maxlength: "120" }, attrs || {}));
    if (key) i.dataset.key = key;
    i.value = value;
    return h("label", { class: "field" }, h("span", null, label), live(i, fn));
  }
  function btn(text, label, fn, cls) {
    var b = h("button", { type: "button", "aria-label": label, class: cls || "" }, text);
    b.addEventListener("click", fn);
    return b;
  }
  function uid() { return "note-" + Date.now().toString(36); }

  function noteEditor(note) {
    var box = h("div", { class: "editor" });
    box.append(
      field("Judul kartu", note.title, function (v) {
        note.title = v;
        var el = panel.querySelector('li[data-id="' + CSS.escape(note.id) + '"] .name'); if (el) el.textContent = v || "Tanpa judul";
      }, null, "title"),
      field("Label atas", note.label, function (v) { note.label = v; }, { maxlength: "40" }, "label"),
      field("Jam (ketik now = jam berjalan)", note.time, function (v) { note.time = v; }, { maxlength: "20" }, "time"),
      field("Tayang mulai (kosong = langsung)", note.from || "", function (v) { note.from = /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : ""; }, { type: "date" }, "from"),
      field("Tayang sampai (kosong = tanpa batas)", note.until || "", function (v) { note.until = /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : ""; }, { type: "date" }, "until"));

    var style = Object.prototype.hasOwnProperty.call(cfg.notes.styles, note.id) ? cfg.notes.styles[note.id] : {};
    var swatches = h("div", { class: "swatches", "data-key": "color" });
    var current = style.color || note.color || "yellow";
    var palettes = S.colors.map(function (c) { return { id: c[0], name: c[1], main: cfg.theme.colors[c[0]].main, glow: cfg.theme.colors[c[0]].glow }; }).concat(cfg.theme.custom);
    palettes.forEach(function (pal) {
      var b = btn("", "Warna " + pal.name, function () {
        change(function () { note.color = pal.id; note.main = note.glow = ""; delete cfg.notes.styles[note.id]; });
      });
      b.style.background = "linear-gradient(135deg," + pal.main + "," + pal.glow + ")";
      b.title = pal.name;
      b.setAttribute("aria-pressed", String(!note.main && current === pal.id));
      swatches.append(b);
    });
    var base = palettes.find(function (p) { return p.id === current; }) || palettes[0];
    var mine = { main: note.main || base.main, glow: note.glow || base.glow };
    var custom = function (key, label) {
      return h("div", { class: "row color-row" }, h("span", null, label), colorBox(label, mine[key], mine[key], false, function (v) {
        mine[key] = v; note.main = mine.main; note.glow = mine.glow; delete cfg.notes.styles[note.id];
      }, function () { commit(); build(); }));
    };
    box.append(h("div", { class: "field" }, h("span", null, "Warna kartu"), swatches),
      custom("main", "Warna utama"), custom("glow", "Warna kilau"),
      btn("+ Simpan gradasi ini", "Simpan gradasi", function () {
        change(function () {
          var id = "c" + Date.now().toString(36);
          cfg.theme.custom.push({ id: id, name: "Gradasi " + (cfg.theme.custom.length + 1), main: mine.main, glow: mine.glow });
          note.color = id; note.main = note.glow = ""; delete cfg.notes.styles[note.id];
        });
      }, "wide"));

    var texts = h("details", null, h("summary", null, "Warna teks kartu ini"));
    texts.dataset.name = "ink";
    texts.open = inkOpen;
    texts.addEventListener("toggle", function () { inkOpen = texts.open; });
    [["title", "Judul"], ["sub", "Subjudul"], ["body", "Teks & tugas"], ["label", "Label atas"], ["time", "Jam"], ["button", "Tombol"]].forEach(function (k) {
      texts.append(h("div", { class: "row color-row" }, h("span", null, k[1]), colorBox(k[1], (note.ink || {})[k[0]] || "", "#2f2008", true, function (v) {
        note.ink = Object.assign({}, note.ink);
        if (v) note.ink[k[0]] = v; else delete note.ink[k[0]];
      }, commit)));
    });
    box.append(texts);

    var lines = h("div", { class: "lines" });
    note.body.forEach(function (line, i) {
      var parts = split(line);
      var type = h("select", { "aria-label": "Jenis baris" });
      TYPES.forEach(function (x) { type.append(h("option", { value: x[0] }, x[1])); });
      type.value = parts[0];
      var text = h("input", { type: "text", maxlength: "500", "aria-label": "Isi baris " + (i + 1) });
      text.value = parts[1];
      text.dataset.key = "line:" + i;
      var write = function () { note.body[i] = PREFIX[type.value] + text.value; };
      live(text, write);
      type.addEventListener("change", function () { write(); commit(); });
      text.addEventListener("keydown", function (e) {
        if (e.key !== "Enter") return;
        e.preventDefault();
        change(function () { note.body.splice(i + 1, 0, PREFIX[type.value === "done" ? "task" : type.value]); });
        var next = panel.querySelectorAll(".lines input")[i + 1]; if (next) next.focus();
      });
      var move = function (d) {
        return function () {
          if (i + d < 0 || i + d >= note.body.length) return;
          change(function () { note.body.splice(i + d, 0, note.body.splice(i, 1)[0]); });
        };
      };
      lines.append(h("div", { class: "line" }, type, btn("↑", "Naikkan baris", move(-1)), btn("↓", "Turunkan baris", move(1)),
        btn("×", "Hapus baris", function () { change(function () { note.body.splice(i, 1); }); }), text));
    });
    box.append(h("div", { class: "field" }, h("span", null, "Isi"), lines),
      btn("+ Tambah baris", "Tambah baris", function () {
        change(function () { note.body.push("- [ ] "); });
        var all = panel.querySelectorAll(".lines input"); all[all.length - 1].focus();
      }, "wide"),
      field("Tag (pisahkan koma)", note.tags.join(", "), function (v) {
        note.tags = v.split(",").map(function (x) { return x.trim(); }).filter(Boolean);
      }));
    return box;
  }

  // ---- antrean ajuan hapus dari pengunjung (admin = pemilik yang membuka panel ini) ----
  var queue = { requests: [], warn: "" }, queueEl = null;
  function fillQueue() {
    if (!queueEl) return;
    var box = queueEl;
    box.replaceChildren(h("h4", null, "Ajuan hapus dari pengunjung"));
    if (queue.warn) box.append(h("p", { class: "hint" }, queue.warn));
    if (!queue.requests.length) box.append(h("p", { class: "hint" }, "Belum ada ajuan."));
    queue.requests.forEach(function (r) {
      box.append(h("div", { class: "row" }, h("span", null, r.title + " (" + r.count + " ajuan)"),
        btn("Setujui", "Setujui hapus " + r.title, function () { post({ type: "fixs:crowdAdmin", op: "approve", id: r.id }); }),
        btn("Tolak", "Tolak ajuan " + r.title, function () { post({ type: "fixs:crowdAdmin", op: "reject", id: r.id }); })));
    });
    box.append(btn("Kosongkan semua data pengunjung", "Hapus semua data pengunjung", function () {
      if (window.confirm("Hapus semua baris, coretan, note baru, dan ajuan dari pengunjung?")) post({ type: "fixs:crowdAdmin", op: "wipe", id: "all" });
    }, "mini"));
  }
  function queueBox() {
    queueEl = h("section", { class: "queue" });
    fillQueue();
    post({ type: "fixs:crowd?" });
    return queueEl;
  }
  setInterval(function () { if (tab === "content" && queueEl) post({ type: "fixs:crowd?" }); }, 4000);

  function contentTab() {
    if (cfg.sync.mode === "sheet") return [h("p", { class: "hint" }, "Sumber isi: Google Sheets. Edit isi note langsung di spreadsheet. Panel ini hanya mengatur tampilan."), queueBox()];
    if (!data) return [h("p", { class: "hint" }, "Menunggu isi dari preview...")];
    var top = field("Judul section (tampil bila diaktifkan di Tampilan)", data.title, function (v) { data.title = v; }, { maxlength: "80" }, "section");
    var rank = function (id) { var i = cfg.notes.order.indexOf(id); return i < 0 ? 1e6 : i; };
    var sorted = data.notes.slice().sort(function (a, b) { return (rank(a.id) - rank(b.id)) || (b.pinned - a.pinned); });
    var byId = new Map(sorted.map(function (n) { return [n.id, n]; }));
    if (!byId.has(sel)) sel = sorted.length ? sorted[0].id : null;
    var list = sortable(sorted.map(function (n) { return n.id; }), function (li, id) {
      var hidden = cfg.notes.hidden.indexOf(id) >= 0;
      if (id === sel) li.classList.add("active");
      li.append(btn(byId.get(id).title, "Edit note", function () { sel = id; build(); push(); }, "name"),
        eye(!hidden, "Tampilkan note", function () {
          change(function () {
            cfg.notes.hidden = hidden ? cfg.notes.hidden.filter(function (x) { return x !== id; }) : cfg.notes.hidden.concat(id);
          });
        }));
    }, function (order) { change(function () { cfg.notes.order = order; }); });

    var add = function (note) {
      change(function () {
        data.notes.push(note);
        cfg.notes.order = sorted.map(function (n) { return n.id; }).concat(note.id);
        sel = note.id;
      });
    };
    var actions = h("div", { class: "chips" },
      btn("+ Note baru", "Note baru", function () {
        add(Store.normalize({ notes: [{ id: uid(), title: "Note baru", label: "Pengingat", time: "now", color: "yellow", body: ["- [ ] Tugas pertama"] }] }).notes[0]);
      }));
    var current = byId.get(sel);
    if (current) actions.append(btn("Coret note ini", "Coret note ini di preview", function () { post({ type: "fixs:draw", id: current.id }); }));
    if (current && current.strokes && current.strokes.length) actions.append(btn("Hapus coretan", "Hapus semua coretan note ini", function () { change(function () { current.strokes = []; }); }));
    if (current) actions.append(
      btn("Duplikat", "Duplikat note", function () {
        var c = copyOf(current); c.id = uid(); c.title += " (salinan)";
        add(c);
      }),
      btn("Hapus", "Hapus note", function () {
        change(function () {
          data.notes = data.notes.filter(function (n) { return n.id !== sel; });
          delete cfg.notes.styles[sel];
          sel = null;
        });
      }));
    var out = [top, list, actions];
    if (current) out.push(noteEditor(current));
    out.push(queueBox());
    return out;
  }

  // ---- preset: hanya mengubah nilai yang disebut ----
  var PRESETS = {
    "Sunset (referensi)": { "theme.mode": "light", "theme.paper": "#fdf7ee", "theme.ink": "#2f2008", "font.family": "sans", "layout.shape": "layered", "layout.radius": 40, "layout.cornerLink": true },
    "Gradasi penuh": { "theme.mode": "light", "theme.paper": "#ffffff", "theme.ink": "#1c1917", "font.family": "sans", "layout.shape": "glow", "layout.radius": 36, "layout.cornerLink": true },
    "Gelap": { "theme.mode": "dark", "font.family": "sans", "layout.shape": "layered", "layout.radius": 40, "layout.cornerLink": true },
    "Minimal": { "theme.mode": "light", "theme.paper": "#ffffff", "theme.ink": "#171717", "font.family": "sans", "layout.shape": "minimal", "layout.radius": 20, "layout.cornerLink": true }
  };

  function paletteManager() {
    var d = [];
    cfg.theme.custom.forEach(function (pal) {
      var name = h("input", { type: "text", maxlength: "30", "aria-label": "Nama gradasi" });
      name.value = pal.name;
      name.addEventListener("change", function () { pal.name = name.value; commit(); });
      var dot = h("i", { class: "dotc" });
      var paint = function () { dot.style.background = "linear-gradient(135deg," + pal.main + "," + pal.glow + ")"; };
      paint();
      var part = function (key, label) {
        return h("div", { class: "row color-row" }, h("span", null, label), colorBox(label, pal[key], pal[key], false, function (v) { pal[key] = v; paint(); }, commit));
      };
      d.push(h("div", { class: "palette" }, h("div", { class: "palette-head" }, dot, name, btn("×", "Hapus gradasi " + pal.name, function () {
        change(function () {
          // note yang memakainya tetap berwarna sama
          (data ? data.notes : []).forEach(function (n) { if (n.color === pal.id) { n.main = pal.main; n.glow = pal.glow; n.color = "yellow"; } });
          cfg.theme.custom = cfg.theme.custom.filter(function (p) { return p.id !== pal.id; });
        });
      }, "mini")), part("main", "Utama"), part("glow", "Kilau")));
    });
    d.push(btn("+ Gradasi baru", "Gradasi baru", function () {
      change(function () {
        cfg.theme.custom.push({ id: "c" + Date.now().toString(36), name: "Gradasi " + (cfg.theme.custom.length + 1), main: "#6366f1", glow: "#22d3ee" });
      });
    }, "wide"));
    return d;
  }

  function build() {
    var opened = [].filter.call(panel.querySelectorAll("details"), function (d) { return d.open; }).map(function (d) { return d.dataset.name; });
    var first = !panel.querySelector("details"), scroll = panel.scrollTop;
    var all = [];
    if (tab === "content") all = contentTab();
    else {
      var section = function (name) {
        var d = h("details", null, h("summary", null, name));
        d.dataset.name = name;
        d.open = first ? name === "Preset" || name === "Layout" : opened.indexOf(name) >= 0;
        return d;
      };
      var preset = section("Preset"), chips = h("div", { class: "chips" });
      Object.keys(PRESETS).forEach(function (name) {
        chips.append(btn(name, name, function () {
          change(function () { Object.keys(PRESETS[name]).forEach(function (p) { S.set(cfg, p, PRESETS[name][p]); }); });
        }));
      });
      preset.append(chips);
      all.push(preset);
      S.groups.forEach(function (g) {
        var d = section(g.title);
        g.items.forEach(function (it) {
          var corner = it.path === "layout.radius" ? true : it.path.indexOf("layout.corner.") === 0 ? false : null;
          var auto = cfg.layout.sizeMode === "auto";
          if (it.path === "layout.scale" && auto) return;
          if (it.path === "layout.perView" && !auto) return;
          if (corner === null || corner === cfg.layout.cornerLink) d.append(control(it));
        });
        all.push(d);
      });
      var saved = section("Gradasi tersimpan"); paletteManager().forEach(function (el) { saved.append(el); }); all.splice(3, 0, saved);
      var blocks = section("Urutan bagian"); blocks.append(blockList()); all.push(blocks);
    }
    panel.replaceChildren.apply(panel, all);
    panel.scrollTop = scroll;
  }

  // ---- klik objek di preview ----
  function reveal(el) {
    if (!el) return;
    var d = el.closest("details"); if (d) d.open = true;
    var box = el.closest(".row,.field,.line") || el;
    window.focus();
    box.scrollIntoView({ block: "center", behavior: "smooth" });
    (el.matches("input,select") ? el : el.querySelector("[aria-pressed=true],input[type=text],button,input")).focus({ preventScroll: true });
    box.classList.remove("flash"); void box.offsetWidth; box.classList.add("flash");
  }
  function showTab(name) {
    tab = name;
    $("tabs").querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x.dataset.tab === name)); });
    panel.replaceChildren(); build();
  }
  function jump(pick) {
    if (document.activeElement && document.activeElement !== frame) document.activeElement.blur();
    if (pick.id) sel = pick.id;
    showTab(pick.path ? "look" : "content");
    reveal(panel.querySelector(pick.path ? '[data-path="' + CSS.escape(pick.path) + '"]' : '[data-key="' + CSS.escape(pick.field) + '"]'));
  }

  // ---- berkas ----
  function source() { return "/* Konfigurasi Fixs Note. Ubah lewat demo.html. */\nwindow.CONFIG = " + JSON.stringify(cfg, null, 2) + ";\n"; }
  function download(name, text) {
    var a = h("a", { href: URL.createObjectURL(new Blob([text], { type: "text/plain" })), download: name });
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function markSaved(msg) { saved = snap(); status(msg); }
  // daftar angka (titik coretan) ditulis satu baris supaya berkas tidak membengkak
  function notesText() { return JSON.stringify(data, null, 2).replace(/\[\s*(-?\d+(?:,\s*-?\d+)*)\s*\]/g, function (m, a) { return "[" + a.replace(/\s+/g, "") + "]"; }) + "\n"; }
  function parse(text) {
    var at = text.indexOf("window.CONFIG");
    var from = text.indexOf("{", at < 0 ? 0 : at);
    // Diparse sebagai JSON, tidak pernah dijalankan
    return JSON.parse(text.slice(from, text.lastIndexOf("}") + 1));
  }

  async function fileIn(folder, name) { return (await dir.getDirectoryHandle(folder)).getFileHandle(name); }
  async function connect() {
    if (!window.showDirectoryPicker) return status("Browser ini belum bisa. Pakai Import dan Download");
    try {
      var picked = await window.showDirectoryPicker({ mode: "readwrite" });
      if (snap() !== saved && !confirm("Perubahan yang belum disimpan akan diganti isi folder. Lanjut?")) return;
      dir = picked;
      var c = await (await (await fileIn("js", "config.js")).getFile()).text();
      var n = await (await (await fileIn("json", "notes.json")).getFile()).text();
      cfg = S.clean(parse(c)); data = Store.normalize(JSON.parse(n)); sel = null;
      start(); build(); push(); status("Folder terhubung");
    } catch (e) {
      if (e.name !== "AbortError") { dir = null; status("Folder salah. Pilih folder yang berisi js/ dan json/"); }
    }
  }
  async function write(folder, name, text) {
    var w = await (await fileIn(folder, name)).createWritable();
    await w.write(text);
    await w.close();
  }
  async function save() {
    if (!data) return status("Isi belum termuat");
    if (!window.showDirectoryPicker) {
      download("config.js", source()); download("notes.json", notesText());
      return markSaved("Diunduh. Ganti js/config.js dan json/notes.json");
    }
    if (!dir) {
      try {
        var picked = await window.showDirectoryPicker({ mode: "readwrite" });
        dir = picked;
        await fileIn("js", "config.js"); await fileIn("json", "notes.json");
        if (!confirm("Timpa config.js dan notes.json di folder \"" + dir.name + "\" dengan isi panel ini?")) { dir = null; return; }
      } catch (e) {
        if (e.name !== "AbortError") { dir = null; status("Folder salah. Pilih folder yang berisi js/ dan json/"); }
        return;
      }
    }
    try {
      await write("js", "config.js", source());
      await write("json", "notes.json", notesText());
      markSaved("Tersimpan: config.js dan notes.json");
    } catch (e) { status("Gagal menyimpan, pakai Download"); }
  }

  function onFile(input, fn) {
    input.addEventListener("change", function () {
      var f = input.files[0];
      input.value = "";
      if (f) f.text().then(fn).catch(function () { status("Berkas tidak bisa dibaca"); });
    });
  }
  // Menerima config.js, notes.json, atau hasil Export
  onFile($("import"), function (t) {
    var x = parse(t);
    var c = x.config || (x.theme && x), n = x.data || (Array.isArray(x.notes) && x);
    if (!c && !n) throw new Error("format");
    change(function () {
      if (c) cfg = S.clean(c);
      if (n) { data = Store.normalize(n); sel = null; }
    });
  });

  window.addEventListener("message", function (e) {
    if (e.source !== frame.contentWindow || (target !== "*" && e.origin !== target)) return;
    var m = e.data || {};
    // isi awal diambil dari preview; setelah itu panel yang jadi acuan
    if (!data && m.data && Array.isArray(m.data.notes)) { data = m.data; start(); build(); status(); }
    if (m.type === "fixs:ready") push();
    if (m.type === "fixs:pick" && m.pick) jump(m.pick);
    // coretan yang digambar di preview (mode Edit) disimpan ke note-nya; preview tidak dimuat ulang
    if (m.type === "fixs:strokes" && data) {
      var hit = data.notes.filter(function (x) { return x.id === m.id; })[0];
      if (hit) {
        hit.strokes = Store.normalize({ notes: [{ id: m.id, title: "x", strokes: m.strokes }] }).notes[0].strokes;
        record(); status();
      }
    }
    if (m.type === "fixs:crowd" && m.info) { queue = m.info; fillQueue(); }
  });

  $("save").addEventListener("click", save);
  $("folder").addEventListener("click", connect);
  $("download").addEventListener("click", function () {
    download("config.js", source()); if (data) download("notes.json", notesText());
    markSaved("config.js dan notes.json diunduh");
  });
  $("export").addEventListener("click", function () { download("fixs-note-backup.json", JSON.stringify({ config: cfg, data: data }, null, 2)); });
  $("copy").addEventListener("click", function () {
    var p = navigator.clipboard ? navigator.clipboard.writeText(source()) : Promise.reject();
    p.then(function () { status("Disalin"); }, function () { status("Gagal menyalin"); });
  });
  $("undo").addEventListener("click", function () { travel(-1); });
  $("redo").addEventListener("click", function () { travel(1); });
  $("reset").addEventListener("click", function () { change(function () { var keep = cfg.theme.custom; cfg = S.clean({}); cfg.theme.custom = keep; }); });
  $("openNote").addEventListener("click", function () { post({ type: "fixs:toggle" }); });
  $("live").addEventListener("change", function () {
    frame.parentElement.hidden = !this.checked;
    if (this.checked) push();
  });
  $("mode").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    editing = !!b.dataset.edit;
    this.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    push();
  });
  $("device").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    frame.style.width = b.dataset.w > 0 ? b.dataset.w + "px" : "100%";
    this.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
  });
  $("tabs").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    showTab(b.dataset.tab);
  });
  document.addEventListener("keydown", function (e) {
    if (!(e.ctrlKey || e.metaKey)) return;
    var k = e.key.toLowerCase();
    if (k === "s") { e.preventDefault(); save(); }
    if (k === "z") { e.preventDefault(); travel(e.shiftKey ? 1 : -1); }
    if (k === "y") { e.preventDefault(); travel(1); }
  });
  window.addEventListener("beforeunload", function (e) { if (history.length && snap() !== saved) { e.preventDefault(); e.returnValue = ""; } });

  build(); status();
  // jika preview selesai dimuat lebih dulu
  push();
  frame.addEventListener("load", push);
})();
