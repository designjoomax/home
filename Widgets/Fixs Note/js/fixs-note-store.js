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
          label: str(n.label, 40),
          time: str(n.time, 20),
          main: hex(n.main),
          glow: hex(n.glow),
          pinned: n.pinned === true,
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
      var src = host.getAttribute("src");
      if (!src) throw new Error("Atribut src belum diisi");
      return fetch(src, { cache: "no-cache" }).then(function (r) {
        if (!r.ok) throw new Error("Gagal memuat " + src + " (" + r.status + ")");
        return r.json();
      });
    }
  };
})();
