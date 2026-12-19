/* Fixs Note - sumber data. Tambah adapter baru di sini tanpa mengubah tampilan. */
(function () {
  "use strict";
  var adapters = {};
  var str = function (v, max) { return typeof v === "string" ? v.slice(0, max) : ""; };

  function normalize(data) {
    var list = data && Array.isArray(data.notes) ? data.notes : [];
    var seen = {};
    return {
      title: str(data && data.title, 80) || "Catatan",
      notes: list.filter(function (n) { return n && typeof n === "object"; }).map(function (n, i) {
        var id = str(n.id, 64) || "note-" + (i + 1);
        var hex = function (v) { return /^#[0-9a-f]{6}$/i.test(v) ? v : ""; };
        while (seen[id]) id += "-" + (i + 1);
        seen[id] = true;
        var body = Array.isArray(n.body) ? n.body : String(n.body || "").split("\n");
        return {
          id: id,
          title: str(n.title, 120) || "Tanpa judul",
          body: body.map(function (l) { return str(l, 2000); }),
          tags: (Array.isArray(n.tags) ? n.tags : []).map(function (t) { return str(t, 30); }).filter(Boolean),
          color: /^(yellow|green|blue|pink|purple|gray|c[a-z0-9]{1,20})$/.test(n.color) ? n.color : "",
          ink: ["title", "sub", "body", "label", "time", "button"].reduce(function (o, k) { var v = hex(n.ink && n.ink[k]); if (v) o[k] = v; return o; }, {}),
          from: /^\d{4}-\d{2}-\d{2}$/.test(n.from) ? n.from : "",
          until: /^\d{4}-\d{2}-\d{2}$/.test(n.until) ? n.until : "",
          label: str(n.label, 40),
          time: str(n.time, 20),
          main: hex(n.main),
          glow: hex(n.glow),
          pinned: n.pinned === true,
          strokes: (Array.isArray(n.strokes) ? n.strokes : []).slice(0, 200).map(function (k, j) {
            var pts = (Array.isArray(k && k.p) ? k.p : []).slice(0, 500).map(function (v, i) { return Math.max(0, Math.min(i % 2 ? 1700 : 1000, Math.round(Number(v) || 0))); });
            return { id: /^[\w-]{1,20}$/.test(k && k.id) ? k.id : "s" + j, c: hex(k && k.c) || "#e11d48", p: pts.slice(0, pts.length - (pts.length % 2)) };
          }).filter(function (k) { return k.p.length >= 4; }),
          updated: str(n.updated, 30)
        };
      })
    };
  }

  window.FixsNoteStore = {
    normalize: normalize,
    register: function (name, adapter) { adapters[name] = adapter; },
    load: function (name, host) {
      var a = adapters[name];
      if (!a) return Promise.reject(new Error('Sumber "' + name + '" tidak dikenal'));
      return Promise.resolve().then(function () { return a.load(host); }).then(normalize);
    }
  };

  // CSV sederhana (kutip ganda, koma, baris baru di dalam sel)
  function csv(text) {
    var rows = [], row = [], cur = "", q = false, i, c;
    text = text.replace(/^\uFEFF/, "");
    for (i = 0; i < text.length; i++) {
      c = text[i];
      if (q) {
        if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; }
        else if (c === '"') q = false;
        else cur += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(cur); cur = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(cur); cur = ""; rows.push(row); row = [];
      } else cur += c;
    }
    if (cur || row.length) { row.push(cur); rows.push(row); }
    return rows;
  }
  var ALIAS = { judul: "title", isi: "body", tag: "tags", mulai: "from", sampai: "until", warna: "color", jam: "time", semat: "pinned" };
  function fromRows(rows) {
    var head = (rows[0] || []).map(function (x) { x = x.trim().toLowerCase(); return ALIAS[x] || x; });
    var notes = rows.slice(1).map(function (r) {
      var o = {};
      head.forEach(function (k, i) { o[k] = (r[i] || "").trim(); });
      return o;
    }).filter(function (o) { return o.title || o.body; }).map(function (o, i) {
      return {
        id: (o.id || o.title || "note-" + (i + 1)).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "note-" + (i + 1),
        title: o.title, label: o.label, time: o.time, color: o.color, from: o.from, until: o.until,
        tags: (o.tags || "").split(",").map(function (t) { return t.trim(); }).filter(Boolean),
        pinned: /^(true|ya|yes|1|x)$/i.test(o.pinned || ""),
        body: (o.body || "").split(/\r?\n|\s\|\s/)
      };
    });
    return { notes: notes };
  }
  function sheetUrl(u) {
    var m = /^https:\/\/docs\.google\.com\/spreadsheets\/d\/([\w-]+)\/(?:edit|view)/.exec(u);
    return m && m[1] !== "e" ? "https://docs.google.com/spreadsheets/d/" + m[1] + "/gviz/tq?tqx=out:csv" : u;
  }

  // Data dari Google Sheets (CSV). Gagal/offline: pakai salinan terakhir yang berhasil.
  adapters.sheet = {
    load: function (host) {
      var url = host.srcUrl();
      if (!/^(https:\/\/|http:\/\/localhost)/.test(url)) throw new Error("Alamat spreadsheet belum diisi atau bukan https");
      var key = "fixs-note:sheet:" + url;
      return fetch(sheetUrl(url), { cache: "no-cache" }).then(function (r) {
        if (!r.ok) throw new Error("Spreadsheet tidak bisa dibuka (" + r.status + "). Pastikan sudah dipublikasikan");
        return r.text();
      }).then(function (t) {
        var data = fromRows(csv(t));
        try { localStorage.setItem(key, JSON.stringify(data)); } catch (e) {}
        return data;
      }).catch(function (e) {
        var old = null;
        try { old = JSON.parse(localStorage.getItem(key)); } catch (x) {}
        if (old) return old;
        throw e;
      });
    }
  };

  // Data ditulis langsung di HTML (jalan juga lewat file://)
  adapters.inline = {
    load: function (host) {
      var el = host.querySelector('script[type="application/json"]');
      if (!el) throw new Error("Blok JSON tidak ditemukan");
      return JSON.parse(el.textContent);
    }
  };

  // Data dari berkas JSON (butuh server/hosting)
  adapters.json = {
    load: function (host) {
      var src = host.srcUrl ? host.srcUrl() : host.getAttribute("src");
      if (!src) throw new Error("Atribut src belum diisi");
      return fetch(src, { cache: "no-cache" }).then(function (r) {
        if (!r.ok) throw new Error("Gagal memuat " + src + " (" + r.status + ")");
        return r.json();
      });
    }
  };
})();
