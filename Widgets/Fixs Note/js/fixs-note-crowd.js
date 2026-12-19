/* Fixs Note - lapisan pengunjung: baris tambahan, coretan, note baru, ajuan hapus.
   Semua perubahan berupa "op" yang divalidasi satu aturan (apply). Penyimpanan bisa diganti:
   local = di perangkat ini, firebase = bersama (belum tersambung, lihat PRS.md). */
(function () {
  "use strict";
  var KEY = "fixs-note:uid";
  var PENS = ["#e11d48", "#f59e0b", "#16a34a", "#2563eb", "#111827"];
  var MAX = { points: 250, strokes: 40, strokesAll: 150, notes: 60, title: 60 };

  var rid = function () { return Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4); };
  var str = function (v, n) { return typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, n) : ""; };
  var blank = function () { return { notes: [], lines: {}, strokes: {}, requests: {}, removed: [] }; };

  // Identitas anonim per perangkat (tanpa login)
  function who() {
    try {
      var v = localStorage.getItem(KEY);
      if (!/^u[a-z0-9]{6,20}$/.test(v || "")) { v = "u" + rid(); localStorage.setItem(KEY, v); }
      return v;
    } catch (e) { return "u" + rid(); }
  }

  // Aturan tunggal. Mengubah state, mengembalikan "" bila berhasil atau alasan penolakan.
  function apply(s, op, by, lim, admin) {
    var n = op.note, list = n && (s.lines[n] = s.lines[n] || []), find = function (id) { return list.filter(function (l) { return l.id === id; })[0]; };
    var known = function (id) { return s.notes.some(function (x) { return x.id === id; }) || typeof id === "string"; };
    if (op.t === "wipe") { if (!admin) return "Bukan admin"; Object.assign(s, blank()); return ""; }
    if (op.t !== "addNote" && !(typeof n === "string" && /^[\w.-]{1,64}$/.test(n))) return "Note tidak valid";
    if (op.t === "addLine") {
      var text = str(op.text, lim.maxLen);
      if (!text) return "Kosong";
      if (list.length >= lim.maxLines) return "Batas baris tercapai";
      list.push({ id: op.id || rid(), text: text, strike: false, by: by, at: Date.now() });
      return "";
    }
    if (op.t === "editLine" || op.t === "strikeLine" || op.t === "delLine") {
      var l = find(op.id);
      if (!l) return "Baris tidak ada";
      if (l.by !== by && !admin) return "Bukan baris milikmu";
      if (op.t === "editLine") { var t = str(op.text, lim.maxLen); if (!t) return "Kosong"; l.text = t; l.at = Date.now(); }
      if (op.t === "strikeLine") { l.strike = !!op.on; l.at = Date.now(); }
      if (op.t === "delLine") list.splice(list.indexOf(l), 1);
      return "";
    }
    if (op.t === "addStroke") {
      var all = s.strokes[n] = s.strokes[n] || [];
      var p = Array.isArray(op.p) ? op.p.slice(0, MAX.points * 2).map(function (v, i) { return Math.max(0, Math.min(i % 2 ? 1700 : 1000, Math.round(Number(v) || 0))); }) : [];
      if (p.length < 4) return "Coretan terlalu pendek";
      if (all.length >= MAX.strokesAll || all.filter(function (x) { return x.by === by; }).length >= MAX.strokes) return "Batas coretan tercapai";
      all.push({ id: op.id || rid(), c: PENS.indexOf(op.c) >= 0 ? op.c : PENS[0], p: p, by: by, at: Date.now() });
      return "";
    }
    if (op.t === "delStroke" || op.t === "clearStrokes") {
      var st = s.strokes[n] || [];
      s.strokes[n] = st.filter(function (x) { return !(x.by === by || admin) || (op.t === "delStroke" && x.id !== op.id); });
      return "";
    }
    if (op.t === "addNote") {
      var title = str(op.title, MAX.title);
      if (!title) return "Judul kosong";
      if (s.notes.length >= MAX.notes) return "Batas note tercapai";
      s.notes.push({ id: /^u-[a-z0-9]{4,20}$/.test(op.id) ? op.id : "u-" + rid(), title: title, color: /^(yellow|green|blue|pink|purple|gray)$/.test(op.color) ? op.color : "yellow", by: by, at: Date.now() });
      return "";
    }
    if (op.t === "setColor") {
      var own = s.notes.filter(function (x) { return x.id === n; })[0];
      if (!own) return "Note tidak ada";
      if (own.by !== by && !admin) return "Bukan note milikmu";
      if (!/^(yellow|green|blue|pink|purple|gray)$/.test(op.color)) return "Warna tidak dikenal";
      own.color = op.color;
      return "";
    }
    if (op.t === "reqDelete") { var r = s.requests[n] = s.requests[n] || []; if (r.indexOf(by) < 0) r.push(by); return ""; }
    if (op.t === "cancelReq") { s.requests[n] = (s.requests[n] || []).filter(function (x) { return x !== by; }); if (!s.requests[n].length) delete s.requests[n]; return ""; }
    if (op.t === "approve" || op.t === "reject") {
      if (!admin) return "Bukan admin";
      delete s.requests[n];
      if (op.t === "approve") {
        var mine = s.notes.some(function (x) { return x.id === n; });
        s.notes = s.notes.filter(function (x) { return x.id !== n; });
        delete s.lines[n]; delete s.strokes[n];
        if (!mine && s.removed.indexOf(n) < 0) s.removed.push(n);
      }
      return "";
    }
    return "Perintah tidak dikenal";
  }

  // Penyimpanan di perangkat ini. Antar tab disinkronkan lewat event "storage".
  function local(room, changed) {
    var key = "fixs-note:crowd:" + room, cache = null;
    var read = function () {
      try { var v = JSON.parse(localStorage.getItem(key)); if (v && typeof v === "object") return Object.assign(blank(), v); } catch (e) {}
      return blank();
    };
    window.addEventListener("storage", function (e) { if (e.key === key) { cache = read(); changed(); } });
    return {
      mode: "local",
      state: function () { return cache || (cache = read()); },
      commit: function () { try { localStorage.setItem(key, JSON.stringify(cache)); } catch (e) {} }
    };
  }

  // Firebase belum disambungkan: jatuh ke penyimpanan lokal dan memberi tahu alasannya.
  function open(cfg, changed) {
    var room = String(cfg.room || location.origin + location.pathname).slice(0, 120);
    var store = local(room, function () { changed("remote"); });
    var api = {
      uid: who(),
      mode: store.mode,
      warn: cfg.mode === "firebase" ? "Firebase belum tersambung, data disimpan di perangkat ini saja." : "",
      pens: PENS,
      limits: { maxLen: cfg.maxLen, maxLines: cfg.maxLines },
      lines: function (n) { return (store.state().lines[n] || []).slice(); },
      strokes: function (n) { return (store.state().strokes[n] || []).slice(); },
      notes: function () { return store.state().notes.slice(); },
      removed: function (n) { return store.state().removed.indexOf(n) >= 0; },
      requested: function (n) { return (store.state().requests[n] || []).indexOf(api.uid) >= 0; },
      requests: function () { var r = store.state().requests; return Object.keys(r).map(function (n) { return { note: n, count: r[n].length }; }); },
      // op -> "" bila berhasil, atau alasan penolakan
      run: function (op, admin) {
        var s = store.state(), why = apply(s, op, api.uid, api.limits, admin === true);
        if (!why) store.commit();
        return why;
      }
    };
    if (cfg.mode === "firebase") console.warn("[fixs-note] " + api.warn);
    return api;
  }

  window.FixsCrowd = { open: open, apply: apply, pens: PENS, blank: blank };
})();
