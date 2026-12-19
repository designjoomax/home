/* Fixs Note - tampilan <fixs-note>. Muat setelah config.js, schema.js, fixs-note-store.js */
(function () {
  "use strict";
  var me = document.currentScript;
  var CSS_URL = me ? new URL("../css/fixs-note.css", me.src).href + new URL(me.src).search : "css/fixs-note.css";
  var Schema = window.FixsSchema;
  var Color = window.FixsColor;
  function icon() {
    var ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg"), path = document.createElementNS(ns, "path");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    path.setAttribute("d", "M6 3h12a3 3 0 0 1 3 3v8l-7 7H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3zM14 21v-4a3 3 0 0 1 3-3h4M7.5 8h9M7.5 12h5");
    svg.append(path);
    return svg;
  }
  var ICONS = {
    copy: "M9 9h10a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V11a2 2 0 0 1 2-2zM5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1",
    check: "M5 12.500l4.500 4.500L19 7.500",
    x: "M6 6l12 12M18 6L6 18",
    pen: "M4 20l4-1 10.500-10.500a2.100 2.100 0 0 0-3-3L5 16l-1 4z",
    strike: "M4 12h16M16 6.500C15.500 5.200 14 4.500 12 4.500c-2.500 0-4 1.200-4 3 0 1.200.8 2 2.500 2.600M8 17.500c.8 1.300 2.300 2 4.200 2 2.500 0 4.300-1.200 4.300-3.200 0-.9-.4-1.600-1-2.100",
    trash: "M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3",
    scribble: "M3 17c3-6 5 2 8-4s4-6 5-2 3 4 5-2",
    eraser: "M20 20H9l-5-5a2 2 0 0 1 0-2.800l9.500-9.500a2 2 0 0 1 2.800 0l5.200 5.200a2 2 0 0 1 0 2.800L13 19.500M7 11l6 6",
    wand: "M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800L12 3zM19 16l.8 2.200L22 19l-2.200.8L19 22l-.8-2.200L16 19l2.200-.8L19 16z",
    undo: "M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3",
    redo: "M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3",
    pin: "M12 17v5M9 3h6l-1 6 3 3v2H7v-2l3-3-1-6z",
    palette: "M12 3a9 9 0 1 0 0 18c1.400 0 2-1 1.600-2-.4-1.200.2-2.500 1.600-2.500H17a4 4 0 0 0 4-4C21 6.500 17 3 12 3zM7.500 11.500h.01M10 7.500h.01M14.500 7.500h.01",
    more: "M12 5h.01M12 12h.01M12 19h.01",
    link: "M10 14a4 4 0 0 0 5.500 0l3-3a4 4 0 0 0-5.500-5.500L11.500 7M14 10a4 4 0 0 0-5.500 0l-3 3a4 4 0 0 0 5.500 5.500L12.500 17"
  };
  function ico(name) {
    var ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg"), path = document.createElementNS(ns, "path");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", "ic");
    svg.setAttribute("aria-hidden", "true");
    path.setAttribute("d", ICONS[name]);
    svg.append(path);
    return svg;
  }
  var INK_H = 1700; // batas tinggi coretan (satuan lebar kartu)
  // ---- Coretan: path halus + bantuan rapikan (garis lurus, lengkung halus, lingkaran) ----
  var pairs = function (p) { var o = []; for (var i = 0; i + 1 < p.length; i += 2) o.push([p[i], p[i + 1]]); return o; };
  var flat = function (pts) { return pts.reduce(function (a, q) { a.push(Math.round(q[0]), Math.round(q[1])); return a; }, []); };
  var gap = function (a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  // kurva kuadratik lewat titik tengah: lengkungan mulus walau titiknya kasar
  function pathOf(p) {
    var q = pairs(p), n = q.length;
    if (!n) return "";
    var d = "M" + q[0][0] + " " + q[0][1];
    if (n < 3) return d + (n === 2 ? "L" + q[1][0] + " " + q[1][1] : "l.1 .1");
    for (var i = 1; i < n - 1; i++) d += "Q" + q[i][0] + " " + q[i][1] + " " + (q[i][0] + q[i + 1][0]) / 2 + " " + (q[i][1] + q[i + 1][1]) / 2;
    return d + "L" + q[n - 1][0] + " " + q[n - 1][1];
  }
  function segDist(q, a, b) {
    var dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy;
    var t = l ? Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / l)) : 0;
    return gap(q, [a[0] + t * dx, a[1] + t * dy]);
  }
  function assist(p) {
    var pts = pairs(p), n = pts.length;
    if (n < 4) return p;
    var len = 0, i;
    for (i = 1; i < n; i++) len += gap(pts[i - 1], pts[i]);
    var a = pts[0], z = pts[n - 1], chord = gap(a, z);
    // 1. garis lurus: semua titik dekat garis a-z
    if (chord > 40 && chord / len > 0.88) {
      var dev = 0;
      pts.forEach(function (q) { dev = Math.max(dev, Math.abs((z[0] - a[0]) * (a[1] - q[1]) - (a[0] - q[0]) * (z[1] - a[1])) / chord); });
      if (dev < Math.max(10, chord * 0.07)) {
        var ang = Math.atan2(z[1] - a[1], z[0] - a[0]) * 180 / Math.PI, m = ((ang % 180) + 180) % 180, e = [a.slice(), z.slice()];
        if (m < 5 || m > 175) e[0][1] = e[1][1] = (a[1] + z[1]) / 2;       // datar
        else if (Math.abs(m - 90) < 5) e[0][0] = e[1][0] = (a[0] + z[0]) / 2; // tegak
        return flat(e);
      }
    }
    // 2. bentuk tertutup mendekati elips/lingkaran
    if (len > 220 && chord < len * 0.22) {
      var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      pts.forEach(function (q) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); });
      var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2, ry = (y1 - y0) / 2;
      if (rx > 25 && ry > 25) {
        var off = 0, worst = 0;
        pts.forEach(function (q) { var r = Math.hypot((q[0] - cx) / rx, (q[1] - cy) / ry); off += Math.abs(r - 1); worst = Math.max(worst, Math.abs(r - 1)); });
        if (off / n < 0.12 && worst < 0.35) {
          if (Math.abs(rx - ry) / Math.max(rx, ry) < 0.14) rx = ry = (rx + ry) / 2;
          var o = [];
          for (i = 0; i <= 48; i++) o.push([cx + rx * Math.cos(i / 48 * 2 * Math.PI), cy + ry * Math.sin(i / 48 * 2 * Math.PI)]);
          return flat(o);
        }
      }
    }
    // 3. selain itu: haluskan getaran tangan (ujung tetap)
    var sm = pts;
    for (var pass = 0; pass < 3; pass++) {
      var nx = [sm[0]];
      for (i = 1; i < sm.length - 1; i++) nx.push([(sm[i - 1][0] + 2 * sm[i][0] + sm[i + 1][0]) / 4, (sm[i - 1][1] + 2 * sm[i][1] + sm[i + 1][1]) / 4]);
      nx.push(sm[sm.length - 1]);
      sm = nx;
    }
    return flat(sm);
  }
  function iconBtn(cls, label, name, fn) {
    var b = h("button", { type: "button", class: "ib " + cls, "aria-label": label, title: label }, ico(name));
    b.addEventListener("click", fn);
    return b;
  }
  // Muat lapisan pengunjung sekali saja, dari folder yang sama dengan skrip ini
  var crowdLoad = null;
  function loadCrowd() {
    if (window.FixsCrowd) return Promise.resolve();
    return crowdLoad || (crowdLoad = new Promise(function (done) {
      var tag = document.createElement("script");
      tag.src = me ? new URL("fixs-note-crowd.js", me.src).href + new URL(me.src).search : "js/fixs-note-crowd.js";
      tag.onload = tag.onerror = function () { done(); };
      document.head.append(tag);
    }));
  }
  var FONTS = {
    sans: '-apple-system,BlinkMacSystemFont,Inter,"Segoe UI",system-ui,sans-serif',
    serif: 'Georgia,"Times New Roman",serif',
    mono: 'ui-monospace,Consolas,Menlo,monospace',
    hand: '"Segoe Print","Bradley Hand","Comic Sans MS",cursive'
  };

  function h(tag, attrs) {
    var el = document.createElement(tag);
    for (var k in attrs || {}) el.setAttribute(k, attrs[k]);
    for (var i = 2; i < arguments.length; i++) if (arguments[i] != null) el.append(arguments[i]);
    return el;
  }
  function button(cls, label, text, fn) {
    var b = h("button", { type: "button", class: cls, "aria-label": label }, text);
    b.addEventListener("click", fn);
    return b;
  }

  // Format ringan: **tebal**, *miring*, [teks](https://...). Tanpa innerHTML.
  function inline(text) {
    var out = document.createDocumentFragment(), last = 0, m;
    var re = /\*\*([^*]+)\*\*|\*([^*]+)\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+)\)/g;
    while ((m = re.exec(text))) {
      out.append(text.slice(last, m.index));
      if (m[1]) out.append(h("strong", null, m[1]));
      else if (m[2]) out.append(h("em", null, m[2]));
      else out.append(h("a", { href: m[4], target: "_blank", rel: "noopener noreferrer" }, m[3]));
      last = re.lastIndex;
    }
    out.append(text.slice(last));
    return out;
  }
  function read(key) { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch (e) { return {}; } }
  function write(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} }
  function plain(n, extra) { return n.title + "\n\n" + n.body.concat((extra || []).map(function (l) { return "- " + l.text; })).join("\n"); }
  var clock = function () { var d = new Date(); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
  setInterval(function () {
    document.querySelectorAll("fixs-note").forEach(function (n) {
      if (n.shadowRoot) n.shadowRoot.querySelectorAll("time[data-now]").forEach(function (t) { t.textContent = clock(); });
    });
  }, 15000);
  var reduced = function () { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; };

  class FixsNote extends HTMLElement {
    static get observedAttributes() { return ["src", "source"]; }

    connectedCallback() {
      if (!this.shadowRoot) {
        this.attachShadow({ mode: "open" });
        this.shadowRoot.addEventListener("keydown", (e) => { if (e.key === "Escape" && !this.pop) this.toggle(false); });
        this.shadowRoot.addEventListener("click", (e) => { if (this.editing && !e.target.closest(".pop")) this.pick(e); }, true);
      }
      this.cfg = this.cfg || Schema.clean(window.CONFIG);
      this.q = ""; this.tag = ""; this.open = this.cfg.layout.mode === "toggle" && this.cfg.button.startOpen;
      this.scheme = window.matchMedia("(prefers-color-scheme: dark)");
      this.onScheme = this.onScheme || (() => { if (this.cfg.theme.mode === "auto") this.render(); });
      this.scheme.addEventListener("change", this.onScheme);
      this.onHash = this.onHash || (() => this.deepLink());
      window.addEventListener("hashchange", this.onHash);
      loadCrowd().then(() => { if (this.isConnected && this.data && !this.crowd) this.render(); });
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => this.load(), { once: true });
      } else this.load();
    }
    disconnectedCallback() { if (this.watch) this.watch.disconnect(); clearInterval(this.timer); this.dropPop(); this.scheme.removeEventListener("change", this.onScheme); window.removeEventListener("hashchange", this.onHash); clearTimeout(this.soon); }
    attributeChangedCallback(name, old, val) { if (this.shadowRoot && old !== val) this.load(); }

    srcKey() { return this.cfg.sync.mode + "|" + this.cfg.sync.url; }
    srcUrl() { return this.cfg.sync.mode === "sheet" && this.cfg.sync.url ? this.cfg.sync.url : this.getAttribute("src") || ""; }
    set config(c) {
      var before = this.cfg ? this.srcKey() : null;
      this.cfg = Schema.clean(c);
      if (!this.shadowRoot) return;
      if (before !== this.srcKey()) { this.render(); clearTimeout(this.soon); this.soon = setTimeout(() => this.load(), 600); }
      else this.render();
    }
    get config() { return this.cfg; }
    // Dipakai demo.html untuk melihat isi berkas pilihan
    set notes(data) { this.ticket = (this.ticket || 0) + 1; this.data = data; this.error = ""; this.render(); this.announce(); }

    announce() { this.dispatchEvent(new CustomEvent("fixs-note:data", { bubbles: true, detail: this.data })); }

    load() {
      var source = this.getAttribute("source") || (this.cfg.sync.mode === "sheet" && this.cfg.sync.url ? "sheet" : this.getAttribute("src") ? "json" : "inline");
      var ticket = (this.ticket = (this.ticket || 0) + 1);
      var done = (d, sample) => {
        if (ticket !== this.ticket) return;
        this.data = d; this.sample = sample; this.error = ""; this.render(); this.announce(); this.deepLink();
      };
      var fail = (e) => { if (ticket === this.ticket) { this.error = e.message; this.render(); } };
      this.data = null; this.error = ""; this.render();
      return window.FixsNoteStore.load(source, this).then((d) => done(d, false), (e) => {
        if (source === "sheet" && this.getAttribute("src")) return window.FixsNoteStore.load("json", this).then((d) => done(d, false), fail);
        // file:// tidak bisa fetch: pakai contoh yang ditulis di HTML
        if (location.protocol === "file:" && this.querySelector('script[type="application/json"]')) {
          return window.FixsNoteStore.load("inline", this).then((d) => done(d, true), fail);
        }
        fail(e);
      });
    }

    toggle(open) {
      var mode = this.cfg.layout.mode;
      if (mode === "inline" || !this.holder) return;
      this.open = open;
      this.holder.classList.toggle("open", open);
      this.holder.inert = !open;
      this.fab.setAttribute("aria-expanded", String(open));
      if (mode === "toggle") {
        if (open) { this.track.classList.remove("enter"); void this.track.offsetWidth; this.track.classList.add("enter"); this.sync(); }
        else if (this.holder.contains(this.shadowRoot.activeElement)) this.fab.focus({ preventScroll: true });
      } else if (open) { this.box.querySelector(".close").focus(); this.sync(); }
    }

    // Jadwal tayang: tanggal lokal YYYY-MM-DD; diabaikan saat mengedit di demo
    scheduled(n) {
      if (!this.cfg.features.schedule || this.editing) return true;
      var d = new Date(), today = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      return (!n.from || today >= n.from) && (!n.until || today <= n.until);
    }
    keyOf(note) { return "fixs-note:" + location.pathname + ":" + (this.getAttribute("src") || this.id) + ":" + note.id; }
    // Jumlah tugas belum selesai (termasuk tugas tambahan pengunjung)
    badge() {
      var el = this.badgeEl;
      if (!el || !this.data) return;
      var f = this.cfg.features, n = this.cfg.notes, count = 0;
      this.allNotes().forEach((note) => {
        if (n.hidden.indexOf(note.id) >= 0 || !this.scheduled(note)) return;
        var saved = read(this.keyOf(note)), ticks = saved.ticks || {};
        note.body.forEach((line, idx) => {
          var m = /^- \[( |x|X)\] (.*)$/.exec(line);
          if (!m) return;
          var k = idx + ":" + m[2];
          if (!(f.checklist && k in ticks ? ticks[k] : m[1] !== " ")) count++;
        });
        if (this.crowd) this.crowd.lines(note.id).forEach((l) => { if (!l.strike && !ticks["c:" + l.id]) count++; });
      });
      el.textContent = count > 99 ? "99+" : String(count);
      el.hidden = count === 0;
    }
    // Buka note dari alamat #note=id
    deepLink() {
      var f = this.cfg.features, m = /^#note=([\w.-]+)$/.exec(location.hash);
      if (!f.deepLink || this.editing || !m || !this.data || this.pop) return;
      var id = decodeURIComponent(m[1]), mode = this.cfg.layout.mode;
      if (!this.visibleNotes().some((x) => x.id === id)) return;
      if (mode !== "inline" && !this.open) this.toggle(true);
      setTimeout(() => {
        if (!this.cardOf(id) || this.pop) return;
        this.focusNote(id);
        this.expand(id);
      }, mode === "inline" ? 0 : this.cfg.animation.speed + 80);
    }
    setHash(id) {
      if (!this.cfg.features.deepLink || this.editing) return;
      var url = location.pathname + location.search + (id ? "#note=" + encodeURIComponent(id) : "");
      try { history.replaceState(null, "", url); } catch (e) {}
    }

    // Note dari pemilik + note buatan pengunjung
    allNotes() {
      var base = this.data ? this.data.notes : [], cr = this.crowd;
      if (!cr) return base;
      var mine = cr.notes().map((x) => ({ id: x.id, title: x.title, body: [], tags: [], color: x.color, ink: {}, from: "", until: "", label: "Dari pengunjung", time: "", main: "", glow: "", pinned: false, updated: "", community: true }));
      return base.filter((x) => !cr.removed(x.id)).concat(mine);
    }
    ensureCrowd() {
      var c = this.cfg.crowd, key = [c.mode, c.room, c.projectId].join("|");
      if (!window.FixsCrowd) return;
      if (this.crowd && this.crowdKey === key) return;
      this.crowdKey = key;
      this.crowd = window.FixsCrowd.open(c, () => this.crowdChanged());
    }
    crowdChanged() {
      if (!this.track || this.shadowRoot.activeElement && this.shadowRoot.activeElement.matches("input")) return;
      if (this.pop) this.redraw(this.pop.id); else this.renderList();
      this.badge();
    }
    say(msg) {
      var old = this.shadowRoot.querySelector(".toast");
      if (old) old.remove();
      var t = h("div", { class: "toast", role: "status" }, msg);
      (this.pop ? this.pop.dialog : this.shadowRoot).append(t);
      setTimeout(() => t.remove(), 2200);
    }
    // Gambar ulang satu note (dan versi pop-up-nya) setelah datanya berubah
    redraw(id) {
      var list = this.visibleNotes(), i = list.findIndex((n) => n.id === id);
      if (i < 0) { this.collapseNow(); this.renderList(); this.badge(); return; }
      this.track.classList.remove("enter");
      var old = this.cardOf(id), pop = this.pop;
      if (old) {
        var el = this.card(list[i], i);
        if (pop && pop.id === id) el.style.visibility = "hidden";
        old.replaceWith(el);
      }
      if (pop && pop.id === id && !pop.closing) {
        var keep = pop.card.querySelector(".body"), top = keep ? keep.scrollTop : 0;
        var next = this.bigCard(id);
        this.place(next);
        pop.card.replaceWith(next);
        pop.card = next;
        var body = next.querySelector(".body");
        if (body) body.scrollTop = top;
      }
      this.badge();
    }
    collapseNow() { if (this.pop) { this.dropPop(); this.setHash(null); } }
    crowdInfo() {
      var cr = this.crowd;
      if (!cr || !this.data) return { requests: [], warn: "" };
      var all = this.allNotes();
      return { warn: cr.warn, requests: cr.requests().map((r) => {
        var n = all.find((x) => x.id === r.note);
        return { id: r.note, count: r.count, title: n ? n.title : r.note };
      }) };
    }
    crowdAdmin(op, id) {
      if (!this.crowd) return;
      this.crowd.run({ t: op, note: id }, true);
      if (this.track) { this.renderList(); this.badge(); }
    }

    visibleNotes() {
      var n = this.cfg.notes, q = this.q.trim().toLowerCase();
      var rank = (id) => { var i = n.order.indexOf(id); return i < 0 ? 1e6 : i; };
      var pins = this.pins(), pv = (x) => pins.indexOf(x.id) >= 0 ? 1 : 0;
      return this.allNotes()
        .filter((x) => n.hidden.indexOf(x.id) < 0 && this.scheduled(x) && (!this.tag || x.tags.indexOf(this.tag) >= 0) &&
          (!q || (plain(x, this.crowd ? this.crowd.lines(x.id) : []) + " " + x.tags.join(" ")).toLowerCase().indexOf(q) >= 0))
        .sort((a, b) => (pv(b) - pv(a)) || (rank(a.id) - rank(b.id)) || (b.pinned - a.pinned));
    }

    render() {
      var c = this.cfg, f = c.features, mode = c.layout.mode, root = this.shadowRoot;
      var st = this.style;
      this.setAttribute("data-mode", mode);
      st.maxWidth = c.layout.maxWidth ? c.layout.maxWidth + "px" : "";
      st.marginInline = c.layout.maxWidth ? "auto" : "";
      var bg = c.button.color || c.theme.accent, fg = c.button.textColor || "#ffffff";
      st.setProperty("--btn-bg", bg);
      st.setProperty("--btn-gap", c.button.gap + "px");
      st.setProperty("--btn-fg", c.theme.autoContrast ? Color.ensure(fg, [bg], c.theme.contrast) : fg);
      this.setAttribute("data-theme", c.theme.mode);
      this.toggleAttribute("data-still", !c.animation.enabled);
      this.toggleAttribute("data-hover", c.animation.enabled && c.animation.hover);
      st.setProperty("--fn-accent", c.theme.accent);
      st.setProperty("--fn-font", FONTS[c.font.family]);
      st.setProperty("--fn-size", c.font.size + "px");
      st.setProperty("--fn-w", c.layout.width + "px");
      st.setProperty("--fn-h", c.layout.height + "px");
      st.setProperty("--fn-gap", c.layout.gap + "px");
      st.setProperty("--fn-speed", c.animation.speed + "ms");
      ["tl", "tr", "br", "bl"].forEach((k) => st.setProperty("--r-" + k, (c.layout.cornerLink ? c.layout.radius : c.layout.corner[k]) + "px"));
      ["paper", "ink", "paperDark", "inkDark"].forEach((k) => st.setProperty("--fn-" + k, c.theme[k]));
      this.ensureCrowd();
      var keep = this.track ? this.current() : null;
      this.dropPop();
      this.toggleAttribute("data-edit", !!this.editing);

      var search = h("input", { type: "search", placeholder: c.text.search, "aria-label": c.text.search });
      search.value = this.q;
      search.addEventListener("input", () => { this.q = search.value; this.renderList(); });
      this.track = h("div", { class: "track " + c.layout.arrange, tabindex: "0", role: "group", "aria-label": "Daftar note" });
      this.dots = h("div", { class: "dots" });
      var rail = h("div", { class: "rail" }, this.track);
      if (f.arrows && c.layout.arrange === "row") {
        rail.append(button("arrow prev", "Sebelumnya", "", () => this.step(-1)),
                    button("arrow next", "Berikutnya", "", () => this.step(1)));
      }
      var tags = h("div", { class: "tags" });
      var all = [];
      (this.data ? this.allNotes() : []).forEach((n) => n.tags.forEach((t) => { if (all.indexOf(t) < 0) all.push(t); }));
      if (all.length) [""].concat(all).forEach((t) => {
        var b = button("tag", t || "Semua", t || "Semua", () => {
          this.tag = t;
          tags.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
          this.renderList();
        });
        b.setAttribute("aria-pressed", String(this.tag === t));
        tags.append(b);
      });
      if (!f.tags) this.tag = "";
      if (!f.search) this.q = "";

      var parts = {
        title: f.title ? h("h2", null, this.data ? this.data.title : "Catatan") : null,
        search: f.search ? search : null,
        tags: f.tags ? tags : null,
        notes: rail,
        dots: f.dots && c.layout.arrange === "row" ? this.dots : null
      };
      this.box = h("section", { class: "box " + mode + (f.frame || mode === "floating" || mode === "panel" ? " framed" : ""), "aria-label": "Catatan" });
      if (mode === "floating" || mode === "panel") this.box.append(button("close", "Tutup", "✕", () => this.toggle(false)));
      c.layout.blocks.forEach((k) => { if (parts[k]) this.box.append(parts[k]); });
      if (this.sample) this.box.append(h("p", { class: "info" }, "Contoh isi. notes.json terbaca setelah di-hosting."));

      // holder = elemen yang dibuka/ditutup
      var holder = mode === "toggle" ? h("div", { class: "fold" }, h("div", { class: "fold-in" }, this.box)) : this.box;
      this.holder = holder;
      var link = h("link", { rel: "stylesheet", href: CSS_URL });
      link.addEventListener("load", () => {
        if (!this.holder) return;
        this.holder.style.display = "";
        this.fit();
        if (this.want) this.focusNote(this.want, true);
        this.sync();
      });
      var old = root.querySelector("link");
      if (old) root.replaceChildren(old, holder);
      else { holder.style.display = "none"; root.replaceChildren(link, holder); }

      this.fab = null; this.badgeEl = null;
      if (mode !== "inline") {
        var style = c.button.style;
        this.fab = button("fab " + mode, c.text.open || "Catatan", null, () => this.toggle(!this.open));
        if (style !== "text" && mode !== "panel") this.fab.append(icon());
        if (style !== "icon" || mode === "panel") this.fab.append(h("span", null, c.text.open));
        this.badgeEl = f.badge ? h("b", { class: "badge", hidden: "" }) : null;
        if (this.badgeEl) this.fab.append(this.badgeEl);
        this.fab.setAttribute("aria-expanded", String(this.open));
        if (mode === "toggle") {
          this.fab.style.alignSelf = c.button.align;
          root.insertBefore(h("div", { class: "bar", style: "justify-content:" + c.button.align }, this.fab), holder);
        } else root.append(this.fab);
        holder.classList.toggle("open", this.open);
        holder.inert = !this.open;
      }

      this.track.addEventListener("scroll", () => this.sync(), { passive: true });
      this.track.addEventListener("keydown", (e) => {
        if (e.target !== this.track) return;
        if (e.key === "ArrowRight") { e.preventDefault(); this.step(1); }
        if (e.key === "ArrowLeft") { e.preventDefault(); this.step(-1); }
      });
      if (f.drag && c.layout.arrange === "row") this.dragScroll(this.track);
      this.renderList();
      this.badge();
      this.fit();
      if (keep) this.focusNote(keep, true);
      this.autoplay();
      if (this.watch) this.watch.disconnect();
      var width = 0;
      this.watch = new ResizeObserver((entries) => {
        var w = Math.round(entries[0].contentRect.width);
        if (w !== width) { width = w; this.fit(); this.sync(); }
      });
      this.watch.observe(this.track);
    }

    renderList() {
      var t = this.track;
      t.replaceChildren();
      this.dots.replaceChildren();
      if (this.error) return t.append(h("p", { class: "info", role: "alert" }, this.error));
      if (!this.data) return t.append(h("p", { class: "info" }, "Memuat..."));
      var list = this.visibleNotes();
      t.classList.toggle("enter", !this.entered);
      this.entered = true;
      var ghost = this.crowd && this.cfg.crowd.newNote && this.cfg.features.add && !this.q.trim() && !this.tag;
      if (!list.length && !ghost) return t.append(h("p", { class: "info" }, "Tidak ada catatan."));
      list.forEach((n, i) => {
        t.append(this.card(n, i));
        this.dots.append(button("dot", "Ke note " + (i + 1), "", () => this.go(i)));
      });
      if (ghost) {
        t.append(this.fresh(list.length));
        this.dots.append(button("dot", "Note baru", "", () => this.go(list.length)));
      }
      t.scrollLeft = 0;
      this.sync();
    }

    card(note, i, big) {
      var c = this.cfg, f = c.features, style = c.notes.styles[note.id] || {};
      var color = style.color || note.color || "yellow";
      var key = this.keyOf(note);
      var saved = read(key), cr = this.crowd, cf = c.crowd, nid = note.id;
      var ticks = saved.ticks || {};
      var store = () => write(key, { ticks: ticks });
      // tugas tambahan versi lama (tersimpan di perangkat) dipindah ke lapisan pengunjung
      if (cr && Array.isArray(saved.added) && saved.added.length) {
        saved.added.forEach((t) => { if (t && t.text) cr.run({ t: "addLine", note: nid, text: String(t.text) }); });
        saved.added = []; store();
      }
      var lines = cr ? cr.lines(nid) : [];
      var strokes = this.strokesOf(note);
      var canAdd = f.add && !!cr;
      var body = h("div", { class: "body" }), ul = null;

      var tally = () => {};
      var task = (text, on, change, remove, idx) => {
        if (!ul) body.append((ul = h("ul")));
        var box = h("input", { type: "checkbox" });
        box.checked = on;
        box.disabled = !f.checklist;
        box.addEventListener("change", () => { change(box.checked); tally(); this.badge(); });
        var li = h("li", idx == null ? { class: "check" } : { class: "check", "data-line": idx }, h("label", null, box, h("span", null, inline(text))));
        if (remove) li.append(button("del", "Hapus tugas", "×", () => { li.remove(); remove(); tally(); this.badge(); }));
        ul.append(li);
      };
      note.body.forEach((line, idx) => {
        var check = /^- \[( |x|X)\] (.*)$/.exec(line);
        if (check) {
          var k = idx + ":" + check[2];
          return task(check[2], f.checklist && k in ticks ? ticks[k] : check[1] !== " ", (v) => { ticks[k] = v; store(); }, null, idx);
        }
        var item = /^- (.*)$/.exec(line);
        if (item) {
          if (!ul) body.append((ul = h("ul")));
          return ul.append(h("li", { class: "bullet", "data-line": idx }, inline(item[1])));
        }
        ul = null;
        var head = /^#{1,3} (.*)$/.exec(line);
        if (head) body.append(h("h4", { "data-line": idx }, inline(head[1])));
        else if (line.trim()) body.append(h("p", { "data-line": idx }, inline(line)));
      });
      var editLine = (li, l) => {
        var done = false, inp = h("input", { type: "text", class: "edit", maxlength: String(cr.limits.maxLen), "aria-label": "Edit baris" });
        inp.value = l.text;
        li.replaceChildren(inp);
        inp.focus(); inp.select();
        var finish = (save) => {
          if (done) return;
          done = true;
          var v = inp.value.trim();
          if (save && v && v !== l.text) this.runOp({ t: "editLine", note: nid, id: l.id, text: v }); else this.redraw(nid);
        };
        inp.addEventListener("keydown", (e) => {
          if (e.key === "Enter") finish(true);
          if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); finish(false); }
        });
        inp.addEventListener("blur", () => finish(true));
      };
      lines.forEach((l) => {
        if (!ul) body.append((ul = h("ul")));
        var k = "c:" + l.id, box = h("input", { type: "checkbox" });
        box.checked = !!ticks[k];
        box.disabled = !f.checklist;
        box.addEventListener("change", () => { ticks[k] = box.checked; store(); tally(); this.badge(); });
        var li = h("li", { class: "check crowd", "data-crowd": l.id }, h("label", null, box, h("span", l.strike ? { class: "struck" } : null, inline(l.text))));
        if (cf.edit && l.by === cr.uid) {
          var acts = h("span", { class: "acts" }, iconBtn("a-edit", "Edit baris", "pen", () => editLine(li, l)));
          if (cf.strike) acts.append(iconBtn("a-strike", l.strike ? "Batalkan coretan" : "Coret baris", "strike", () => this.runOp({ t: "strikeLine", note: nid, id: l.id, on: !l.strike })));
          acts.append(iconBtn("a-del", "Hapus baris", "trash", () => this.runOp({ t: "delLine", note: nid, id: l.id })));
          li.append(acts);
        }
        ul.append(li);
      });

      var head = h("div", { class: "head" });
      var info = h("div", { class: "info-head" });
      if (f.label && note.label) info.append(h("span", { class: "label" }, note.label));
      if (f.time && note.time) info.append(h("time", note.time === "now" ? { "data-now": "" } : {}, note.time === "now" ? clock() : note.time));
      head.append(info);
      if (f.done && f.checklist) head.append(button("done", c.text.done, c.text.done, () => {
        var boxes = [...body.querySelectorAll("input")];
        var all = boxes.every((b) => b.checked);
        boxes.forEach((b) => { if (b.checked === all) { b.checked = !all; b.dispatchEvent(new Event("change")); } });
      }));

      var pinned = this.pinned(nid);
      var titleRow = h("div", { class: "title-row" }, h("h3", null, note.title));
      if (big && c.bar.pin) titleRow.append(iconBtn("pin" + (pinned ? " on" : ""), pinned ? "Lepas pin" : "Pin note (hanya untukmu)", "pin", () => this.togglePin(nid)));
      else if (pinned) titleRow.append(h("span", { class: "pinmark" }, ico("pin")));
      var sheet = h("div", { class: "sheet" }, titleRow);
      if (f.progress) {
        var fill = h("i"), count = h("span");
        var bar = h("div", { class: "progress" }, h("div", null, fill), count);
        tally = () => {
          var all = body.querySelectorAll("input"), n = body.querySelectorAll("input:checked").length;
          bar.hidden = !all.length;
          fill.style.width = (all.length ? (n / all.length) * 100 : 0) + "%";
          count.textContent = n + "/" + all.length;
        };
        tally();
        sheet.append(bar);
      }
      sheet.append(body);
      var meta = h("div", { class: "meta" });
      if (f.noteTags) note.tags.forEach((x) => meta.append(h("span", null, "#" + x)));
      var foot = h("footer", null, meta);
      if (big) {
        var last = this.lastEdit(lines, strokes);
        if (this.ownerMode) foot.append(h("span", { class: "edited owner" }, "Coretan pemilik, ikut tersimpan"));
        else if (c.bar.edited && last) foot.append(h("span", { class: "edited" }, "Diedit " + last));
        if (cr && cf.requestDelete && cr.requested(nid)) foot.append(h("span", { class: "pending" }, "Diajukan hapus"));
        if (foot.children.length) sheet.append(foot);
      } else if (f.noteTags && meta.children.length) sheet.append(foot);

      if (canAdd) {
        var field = h("input", { class: "new", type: "text", maxlength: "200", placeholder: c.text.add, "aria-label": c.text.add });
        field.hidden = true;
        var commit = () => {
          var v = field.value.trim();
          field.value = ""; field.hidden = true;
          if (v) this.runOp({ t: "addLine", note: nid, text: v }, true);
        };
        field.addEventListener("keydown", (e) => {
          if (e.key === "Enter") commit();
          if (e.key === "Escape") { e.stopPropagation(); e.preventDefault(); field.value = ""; field.hidden = true; }
        });
        field.addEventListener("blur", commit);
        sheet.append(field, button("add", "Tambah tugas", "", () => { field.hidden = false; field.focus(); }));
      }

      if (big) sheet.append(this.keepBar(note));
      var look = this.paint(note, color, style);
      var vars = look.vars;
      var el = h("article", { class: "note " + c.layout.shape + (canAdd ? " has-add" : ""), style: vars + ";--i:" + Math.min(i, 8) }, head, sheet);
      el.dataset.id = note.id;
      el.dataset.tick = look.tick;
      if ((cr && cf.doodle) || strokes.length) el.append(this.inkLayer(strokes));
      if (f.expand) {
        el.tabIndex = 0;
        el.setAttribute("aria-label", "Perbesar note " + note.title);
        el.addEventListener("click", (e) => { if (!e.target.closest("button,input,label,a")) this.expand(note.id); });
        el.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target === el) this.expand(note.id); });
      }
      return el;
    }

    // Jalankan perubahan pengunjung; hasilnya langsung digambar ulang
    // Saat mode Edit di demo, coretan milik note itu sendiri (ikut tersimpan di notes.json)
    ownerNote(id) { return this.ownerMode && this.data ? this.data.notes.filter((n) => n.id === id)[0] || null : null; }
    // Dipanggil demo.html: buka note dalam mode coretan pemilik (disimpan ke notes.json)
    ownerDraw(id) {
      if (!this.data || !this.data.notes.some((n) => n.id === id)) return;
      this.dropPop();
      this.ownerMode = true;
      var wait = 0;
      if (this.cfg.layout.mode !== "inline" && !this.open) { this.toggle(true); wait = this.cfg.animation.speed + 80; }
      setTimeout(() => {
        if (!this.cardOf(id)) { this.ownerMode = false; return; }
        this.focusNote(id);
        this.expand(id);
        if (this.pop) { this.pop.draw = true; this.redraw(id); }
      }, wait);
    }
    ownerStroke(op, n) {
      var list = n.strokes = n.strokes || [];
      if (op.t === "addStroke") {
        if (list.length >= 200) { this.say("Batas coretan tercapai"); return false; }
        list.push({ id: "s" + Math.random().toString(36).slice(2, 8), c: op.c, p: op.p.slice(0, 500) });
      } else if (op.t === "delStroke") n.strokes = list.filter((x) => x.id !== op.id);
      else n.strokes = [];
      this.dispatchEvent(new CustomEvent("fixs-note:strokes", { bubbles: true, detail: { id: n.id, strokes: n.strokes } }));
      this.redraw(n.id);
      return true;
    }
    runOp(op, bottom) {
      var own = /Stroke/.test(op.t) || op.t === "clearStrokes" ? this.ownerNote(op.note) : null;
      if (own) return this.ownerStroke(op, own);
      var why = this.crowd ? this.crowd.run(op) : "Belum siap";
      if (why) { this.say(why); return false; }
      this.redraw(op.note);
      if (bottom) {
        var cards = [this.cardOf(op.note), this.pop && this.pop.id === op.note ? this.pop.card : null];
        cards.forEach((c) => { var b = c && c.querySelector(".body"); if (b) b.scrollTop = b.scrollHeight; });
      }
      return true;
    }
    // Lapisan coretan: koordinat 0-1000 supaya ikut ukuran kartu
    strokesOf(note) {
      return (note.strokes || []).map((x) => ({ id: x.id, c: x.c, p: x.p, by: "owner" })).concat(this.crowd ? this.crowd.strokes(note.id) : []);
    }
    // Lapisan coretan. Satuan: lebar kartu = 1000, sumbu y memakai skala yang sama dan dihitung dari atas,
    // jadi coretan jatuh di tempat yang sama pada kartu kecil dan pop-up yang lebih tinggi.
    inkLayer(strokes) {
      var ns = "http://www.w3.org/2000/svg", box = h("div", { class: "ink" }), svg = document.createElementNS(ns, "svg");
      svg.setAttribute("viewBox", "0 0 1000 " + INK_H);
      svg.setAttribute("aria-hidden", "true");
      strokes.forEach((x) => { var path = this.stroke(x.p, x.c); path.dataset.sid = x.id; svg.append(path); });
      box.append(svg);
      return box;
    }
    stroke(p, color) {
      var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", pathOf(p));
      path.setAttribute("stroke", color);
      return path;
    }
    // Aktifkan menggambar di kartu pop-up
    arm(el, id) {
      var box = el.querySelector(".ink"), pop = this.pop;
      if (!box) return;
      var svg = box.firstChild;
      box.classList.add("live");
      box.classList.toggle("erase", !!pop.erase);
      var pts = null, live = null, hit = null;
      var at = (e) => {
        var r = svg.getBoundingClientRect();
        return [Math.max(0, Math.min(1000, Math.round((e.clientX - r.left) / r.width * 1000))), Math.max(0, Math.min(INK_H, Math.round((e.clientY - r.top) / r.width * 1000)))];
      };
      // penghapus: coretan yang tersentuh ikut terhapus (hanya milik sendiri)
      var mineList = () => {
        var note = this.data && this.data.notes.concat(this.allNotes()).filter((n) => n.id === id)[0];
        var own = !!this.ownerNote(id), uid = this.crowd && this.crowd.uid;
        return note ? this.strokesOf(note).filter((x) => own ? x.by === "owner" : x.by === uid) : [];
      };
      var touch = (q) => {
        mineList().forEach((x) => {
          if (hit.has(x.id)) return;
          var near = x.p.length === 2 && gap([x.p[0], x.p[1]], q) < 22;
          for (var i = 2; i < x.p.length && !near; i += 2) near = segDist(q, [x.p[i - 2], x.p[i - 1]], [x.p[i], x.p[i + 1]]) < 22;
          if (!near) return;
          hit.add(x.id);
          var el2 = svg.querySelector('[data-sid="' + x.id + '"]');
          if (el2) el2.classList.add("gone");
        });
      };
      box.addEventListener("pointerdown", (e) => {
        if (e.button > 0) return;
        e.preventDefault(); e.stopPropagation();
        box.setPointerCapture(e.pointerId);
        pts = at(e);
        if (pop.erase) { hit = new Set(); touch(pts); return; }
        live = this.stroke(pts.concat(pts), pop.pen);
        svg.append(live);
      });
      box.addEventListener("pointermove", (e) => {
        if (!pts) return;
        if (pop.erase) { touch(at(e)); return; }
        if (pts.length >= 500) return;
        var q = at(e), n = pts.length;
        if (Math.abs(q[0] - pts[n - 2]) + Math.abs(q[1] - pts[n - 1]) < 4) return;
        pts.push(q[0], q[1]);
        live.setAttribute("d", pathOf(pts));
      });
      var end = () => {
        if (!pts) return;
        var p = pts; pts = null;
        if (pop.erase) {
          var ids = Array.from(hit); hit = null;
          if (ids.length) { pop.redo = []; this.removeStrokes(id, ids); }
          return;
        }
        if (p.length === 2) p = p.concat(p);
        else if (pop.assist) p = assist(p);
        pop.redo = [];
        this.runOp({ t: "addStroke", note: id, c: pop.pen, p: p });
      };
      // roda mouse tetap menggulir isi note saat mode gambar
      box.addEventListener("wheel", (e) => {
        var b = el.querySelector(".body");
        if (b && b.scrollHeight > b.clientHeight) { b.scrollTop += e.deltaY; e.preventDefault(); }
      }, { passive: false });
      box.addEventListener("pointerup", end);
      box.addEventListener("pointercancel", end);
    }
    removeStrokes(nid, ids) {
      var own = this.ownerNote(nid);
      if (own) {
        own.strokes = (own.strokes || []).filter((x) => ids.indexOf(x.id) < 0);
        this.dispatchEvent(new CustomEvent("fixs-note:strokes", { bubbles: true, detail: { id: nid, strokes: own.strokes } }));
      } else if (this.crowd) ids.forEach((sid) => this.crowd.run({ t: "delStroke", note: nid, id: sid }));
      this.redraw(nid);
    }
    lastEdit(lines, strokes) {
      var t = 0;
      lines.concat(strokes).forEach((x) => { if (x.at > t) t = x.at; });
      if (!t) return "";
      var d = new Date(t);
      return d.toDateString() === new Date().toDateString()
        ? d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
        : d.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
    }
    // Pin bersifat pribadi (tersimpan di perangkat), tidak mengubah note untuk orang lain
    pinKey() { return "fixs-note:pins:" + location.pathname + ":" + (this.getAttribute("src") || this.id); }
    pins() { var v = read(this.pinKey()); return Array.isArray(v.ids) ? v.ids : []; }
    pinned(id) { return this.pins().indexOf(id) >= 0; }
    togglePin(id) {
      var p = this.pins(), i = p.indexOf(id);
      if (i < 0) p.push(id); else p.splice(i, 1);
      write(this.pinKey(), { ids: p });
      this.track.classList.remove("enter");
      this.renderList();
      this.focusNote(id);
      this.redraw(id);
    }
    // Kotak kecil (menu / warna) di atas bar bawah pop-up
    popover(anchor, build) {
      var was = false;
      anchor.addEventListener("pointerdown", () => { was = !!anchor.closest(".sheet").querySelector(".menu"); });
      anchor.addEventListener("click", () => {
        var host = anchor.closest(".sheet"), old = host.querySelector(".menu");
        if (was) { was = false; return; }
        if (old) old.remove();
        var m = h("div", { class: "menu", role: "menu" });
        build(m, () => m.remove());
        host.append(m);
        var first = m.querySelector("button");
        if (first) first.focus();
        m.addEventListener("focusout", (e) => { if (!m.contains(e.relatedTarget)) setTimeout(() => m.remove(), 0); });
        m.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); m.remove(); anchor.focus(); } });
      });
    }
    item(name, text, fn) {
      var b = h("button", { type: "button", class: "mi", role: "menuitem" }, ico(name), h("span", null, text));
      b.addEventListener("click", fn);
      return b;
    }
    // Bar bawah di pop-up, mirip Google Keep
    keepBar(note) {
      var c = this.cfg, cr = this.crowd, pop = this.pop, cf = c.crowd, nid = note.id;
      var bar = h("div", { class: "keep-bar" }), left = h("div", { class: "keep-l" }), penRow = null;
      var owner = this.ownerNote(nid);
      var mine = owner ? (owner.strokes || []) : cr ? cr.strokes(nid).filter((x) => x.by === cr.uid) : [];
      var canDraw = !!owner || (cr && cf.doodle);
      if (canDraw) {
        var pen = iconBtn("t-pen", "Pena", "scribble", () => {
          if (pop.draw && !pop.erase) pop.draw = false; else { pop.draw = true; pop.erase = false; }
          this.redraw(nid);
        });
        pen.setAttribute("aria-pressed", String(!!pop.draw && !pop.erase));
        left.append(pen);
        var era = iconBtn("t-erase", "Penghapus coretan", "eraser", () => {
          if (pop.draw && pop.erase) pop.erase = false; else { pop.draw = true; pop.erase = true; }
          this.redraw(nid);
        });
        era.setAttribute("aria-pressed", String(!!pop.draw && !!pop.erase));
        left.append(era);
        if (pop.draw && !pop.erase) {
          // warna pena dan tombol rapikan ada di kotak kecil, supaya bar tetap satu baris dan area isi tidak menyusut
          var ink = h("button", { type: "button", class: "ib t-ink", "aria-label": "Warna pena dan rapikan", title: "Warna pena dan rapikan" }, h("span", { class: "dot", style: "--pc:" + pop.pen }));
          this.popover(ink, (m) => {
            m.classList.add("pensmenu");
            var colors = h("span", { class: "pens" });
            cr.pens.forEach((col) => {
              var b = h("button", { type: "button", class: "pen", "aria-label": "Warna pena " + col, "aria-pressed": String(col === pop.pen), style: "--pc:" + col });
              b.addEventListener("click", () => {
                pop.pen = col;
                ink.firstChild.style.setProperty("--pc", col);
                colors.querySelectorAll(".pen").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
              });
              colors.append(b);
            });
            m.append(colors);
            if (cf.assist) {
              var wand = iconBtn("assist", "Rapikan otomatis: garis lurus, lengkung halus, lingkaran", "wand", () => {
                pop.assist = !pop.assist;
                wand.setAttribute("aria-pressed", String(pop.assist));
                write("fixs-note:assist", { on: pop.assist });
              });
              wand.setAttribute("aria-pressed", String(!!pop.assist));
              m.append(wand);
            }
          });
          left.append(ink);
        }
      }
      var own = cr && cr.notes().some((x) => x.id === nid && x.by === cr.uid);
      if (own && c.bar.palette) {
        var pal = iconBtn("t-color", "Warna note", "palette", () => {});
        this.popover(pal, (m, close) => {
          m.classList.add("swatches");
          Schema.colors.forEach((k) => {
            var sw = h("button", { type: "button", class: "swatch", "aria-label": "Warna " + k[1], "aria-pressed": String(note.color === k[0]), style: "--sw:linear-gradient(135deg," + c.theme.colors[k[0]].main + "," + c.theme.colors[k[0]].glow + ")" });
            sw.addEventListener("click", () => this.runOp({ t: "setColor", note: nid, color: k[0] }));
            m.append(sw);
          });
        });
        left.append(pal);
      }
      if (c.bar.copy) {
        var cp = iconBtn("copy", "Salin isi note", "copy", () => {
          var text = plain(note, cr ? cr.lines(nid) : []);
          var p = navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject();
          p.then(() => "check", () => "x").then((n) => {
            cp.replaceChildren(ico(n));
            cp.setAttribute("aria-label", n === "check" ? "Tersalin" : "Gagal menyalin");
            setTimeout(() => { cp.replaceChildren(ico("copy")); cp.setAttribute("aria-label", "Salin isi note"); }, 1500);
          });
        });
        left.append(cp);
      }
      if (canDraw) {
        var undo = iconBtn("t-undo", "Urungkan coretan", "undo", () => {
          var last = mine[mine.length - 1];
          if (!last) return;
          (pop.redo = pop.redo || []).push({ c: last.c, p: last.p });
          this.runOp({ t: "delStroke", note: nid, id: last.id });
        });
        undo.disabled = !mine.length;
        var redo = iconBtn("t-redo", "Ulangi coretan", "redo", () => {
          var r = (pop.redo || []).pop();
          if (r) this.runOp({ t: "addStroke", note: nid, c: r.c, p: r.p });
        });
        redo.disabled = !(pop.redo && pop.redo.length);
        left.append(undo, redo);
      }
      if (c.bar.more) {
        var more = iconBtn("t-more", "Opsi lain", "more", () => {});
        this.popover(more, (m, close) => {
          if (c.features.deepLink) m.append(this.item("link", "Salin link note", () => {
            var url = location.origin + location.pathname + location.search + "#note=" + encodeURIComponent(nid);
            (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => this.say("Link tersalin"), () => this.say("Gagal menyalin"));
            close();
          }));
          if (canDraw && mine.length) m.append(this.item("scribble", owner ? "Hapus semua coretan" : "Hapus coretanku", () => { close(); this.runOp({ t: "clearStrokes", note: nid }); }));
          if (cr && cf.requestDelete) {
            var asked = cr.requested(nid), sure = false;
            var del = this.item(asked ? "undo" : "trash", asked ? "Batalkan ajuan hapus" : "Ajukan hapus note", () => {
              if (asked) { close(); this.runOp({ t: "cancelReq", note: nid }); return; }
              if (!sure) { sure = true; del.querySelector("span").textContent = "Yakin? Klik lagi"; del.classList.add("sure"); return; }
              close();
              this.runOp({ t: "reqDelete", note: nid });
            });
            m.append(del);
          }
          if (!m.children.length) m.append(h("p", { class: "info" }, "Tidak ada opsi."));
        });
        left.append(more);
      }
      bar.append(left, button("keep-close", "Tutup", "Tutup", () => this.collapse()));
      return bar;
    }
    // Kartu "Note baru" di ujung deretan
    fresh() {
      var cr = this.crowd, c = this.cfg;
      var el = h("article", { class: "note fresh", style: "--i:8" });
      var idle = () => {
        el.replaceChildren(h("div", { class: "fresh-in" }, h("span", { class: "plus", "aria-hidden": "true" }), h("strong", null, "Note baru"), h("small", null, "Tulis catatanmu, langsung tayang")));
        el.tabIndex = 0;
        el.setAttribute("role", "button");
        el.setAttribute("aria-label", "Buat note baru");
      };
      var form = () => {
        var title = h("input", { type: "text", maxlength: "60", placeholder: "Judul", "aria-label": "Judul note baru" });
        var first = h("input", { type: "text", maxlength: String(cr.limits.maxLen), placeholder: "Isi pertama (boleh kosong)", "aria-label": "Isi pertama" });
        var color = "yellow", sw = h("div", { class: "swatches" });
        Schema.colors.forEach((k) => {
          var b = h("button", { type: "button", class: "swatch", "aria-label": "Warna " + k[1], "aria-pressed": String(k[0] === color), style: "--sw:linear-gradient(135deg," + c.theme.colors[k[0]].main + "," + c.theme.colors[k[0]].glow + ")" });
          b.addEventListener("click", () => { color = k[0]; sw.querySelectorAll(".swatch").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); });
          sw.append(b);
        });
        var f = h("form", { class: "fresh-form" }, title, first, sw,
          h("div", { class: "row" }, button("ok", "Terbitkan", "Terbitkan", () => f.requestSubmit()), button("no", "Batal", "Batal", () => { idle(); })));
        f.addEventListener("submit", (e) => {
          e.preventDefault();
          if (!title.value.trim()) { this.say("Judul wajib diisi"); title.focus(); return; }
          var id = "u-" + Math.random().toString(36).slice(2, 10);
          var why = cr.run({ t: "addNote", id: id, title: title.value, color: color });
          if (why) { this.say(why); return; }
          if (first.value.trim()) cr.run({ t: "addLine", note: id, text: first.value });
          this.renderList();
          this.badge();
          this.focusNote(id);
        });
        f.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); idle(); el.focus(); } });
        el.removeAttribute("role"); el.removeAttribute("tabindex"); el.removeAttribute("aria-label");
        el.replaceChildren(f);
        title.focus();
      };
      idle();
      el.addEventListener("click", () => { if (el.getAttribute("role") === "button") form(); });
      el.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target === el) { e.preventDefault(); form(); } });
      return el;
    }

    isDark() {
      var m = this.cfg.theme.mode;
      return m === "dark" || (m === "auto" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    }
    // Warna kartu + warna teks (otomatis disesuaikan dengan latarnya)
    paint(note, color, style) {
      var th = this.cfg.theme;
      var pal = th.custom.find((p) => p.id === color) || th.colors[color] || th.colors.yellow;
      var main = note.main && !style.color ? note.main : pal.main;
      var glow = note.glow && !style.color ? note.glow : pal.glow;
      var dark = this.isDark(), paper = dark ? th.paperDark : th.paper, ink = dark ? th.inkDark : th.ink;
      var shape = this.cfg.layout.shape;
      var sheet = shape === "glow" ? [Color.mix(paper, main, 0.72), Color.mix(paper, glow, 0.72)] : [paper];
      // kilau putih di kiri dibuat tipis untuk warna gelap agar teks tetap terbaca
      var hi = Color.mix(main, "#ffffff", Color.lum(main) > 0.25 ? 0.3 : 0.85);
      var head = shape === "minimal" ? [paper] : [main, glow, hi];
      var headInk = shape === "minimal" ? ink : "#3a2405";
      // teks gelap tidak terbaca di gradasi gelap: pakai putih, bukan abu-abu
      if (th.autoContrast && shape !== "minimal" && Color.ensure(headInk, head, th.contrast) !== headInk) headInk = "#ffffff";
      var fix = (key, base, bgs) => {
        var want = (note.ink && note.ink[key]) || th.text[key] || base;
        return th.autoContrast ? Color.ensure(want, bgs, th.contrast) : want;
      };
      var body = fix("body", ink, sheet);
      // tugas belum dicentang dibuat lebih pudar, tetap dalam batas kontras
      var dim = Color.mix(body, sheet[0], th.autoContrast ? 0.68 : 0.5);
      if (th.autoContrast) dim = Color.ensure(dim, sheet, th.contrast);
      var label = fix("label", headInk, head);
      var timeBase = Color.mix(headInk, head[0], 0.72);
      var button = fix("button", headInk, shape === "minimal" ? [Color.mix(main, paper, 0.22)] : head.map((b) => Color.mix("#ffffff", b, 0.3)));
      var plus = fix("button", ink, [Color.mix(paper, "#ffffff", 0.85)]);
      var v = {
        "--main": main, "--glow": glow, "--hi": hi, "--t-title": fix("title", ink, sheet), "--t-sub": fix("sub", ink, sheet),
        "--t-body": body, "--t-dim": dim, "--t-label": label, "--t-time": fix("time", timeBase, head),
        "--t-button": button, "--t-plus": plus
      };
      return {
        vars: Object.keys(v).map((k) => k + ":" + v[k]).join(";"),
        tick: Color.lum(body) > 0.35 ? "dark" : "light"
      };
    }

    current() {
      var cards = this.track.querySelectorAll(".note");
      var el = cards[this.index()];
      return el && this.track.scrollLeft > 1 ? el.dataset.id : null;
    }
    focusNote(id, instant) {
      this.want = id;
      var cards = [...this.track.querySelectorAll(".note")];
      var el = cards.find((x) => x.dataset.id === id);
      if (!el) return;
      this.track.scrollTo({ left: el.offsetLeft - cards[0].offsetLeft, behavior: "instant" });
      this.sync();
    }

    // Skala kartu: otomatis mengikuti lebar tempatnya, atau manual
    fit() {
      var l = this.cfg.layout, k = l.scale / 100;
      if (l.sizeMode === "auto") {
        var room = this.track.clientWidth - 12;
        if (room <= 0) return;
        var per = l.mode === "floating" || l.mode === "panel" ? 1.1 : room < 520 ? 1.15 : l.perView;
        k = Math.min(1.1, Math.max(0.55, room / (per * l.width + (per - 1) * l.gap)));
      }
      this.k = Math.floor(k * 1000) / 1000;
      this.style.setProperty("--k", this.k);
    }

    // Pop-up: morph dari posisi note ke tengah layar, lalu kembali
    cardOf(id) { return [...this.track.querySelectorAll(".note")].find((x) => x.dataset.id === id); }
    spring() {
      var a = this.cfg.animation;
      return {
        duration: a.enabled && !reduced() ? a.popSpeed : 0,
        easing: "cubic-bezier(.3," + (1 + a.bounce / 100) + ",.4,1)"
      };
    }
    // Hanya transform & opacity yang dianimasikan: tanpa hitung ulang layout per frame
    centerOf(el) {
      var r = el.getBoundingClientRect();
      var lift = parseFloat((getComputedStyle(el).translate || "").split(" ")[1]) || 0;
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 - lift };
    }
    place(card) {
      var view = this.view();
      var src = this.cardOf(this.pop.id);
      var w = src.offsetWidth, hh = src.offsetHeight;
      var s = Math.min(1.45 / (this.k || 1), (view.vw - 24) / w, (view.vh - 24 - view.rs) / hh);
      // kartu pop-up boleh lebih tinggi (maks. 1,4x) supaya isi dan coretan lebih lega
      var tall = Math.max(hh, Math.min(hh * 1.4, (view.vh - 24 - view.rs) / s));
      Object.assign(card.style, {
        width: w + "px", height: tall + "px", left: (view.vw - w) / 2 + "px", top: view.cy - tall / 2 + "px",
        transform: "scale(" + s + ")"
      });
      return view;
    }
    // Ruang layar pop-up; bila ada bar alat gambar, kartu digeser naik sedikit
    view() {
      var vw = document.documentElement.clientWidth, vh = window.innerHeight, rs = 0;
      return { vw: vw, vh: vh, rs: rs, cy: (vh - rs) / 2 };
    }
    offset(el, view) {
      var c = this.centerOf(el);
      return "translate(" + (c.x - view.vw / 2) + "px," + (c.y - view.cy) + "px) scale(1)";
    }
    bigCard(id) {
      var list = this.visibleNotes(), i = list.findIndex((n) => n.id === id);
      var el = this.card(list[i], i, true);
      el.removeAttribute("tabindex");
      el.classList.add("big");
      if (this.pop && this.pop.draw) this.arm(el, id);
      return el;
    }
    expand(id) {
      if (this.pop || !this.cardOf(id)) return;
      var source = this.cardOf(id);
      var shade = h("div", { class: "shade" });
      var dialog = h("dialog", { class: "pop", "aria-label": "Note diperbesar" }, shade);
      var close = button("round close-pop", "Tutup", "", () => this.collapse());
      dialog.append(close);
      var pop = this.pop = { id: id, dialog: dialog, shade: shade, draw: false, assist: this.cfg.crowd.assist && read("fixs-note:assist").on !== false, pen: this.crowd ? this.crowd.pens[0] : "#e11d48" };
      if (this.cfg.features.popNav && this.visibleNotes().length > 1) {
        dialog.append(button("round prev", "Note sebelumnya", "", () => this.turn(-1)),
                      button("round next", "Note berikutnya", "", () => this.turn(1)));
      }
      pop.card = this.bigCard(id);
      dialog.append(pop.card);
      shade.addEventListener("click", () => this.collapse());
      dialog.addEventListener("cancel", (e) => { e.preventDefault(); this.collapse(); });
      dialog.addEventListener("keydown", (e) => {
        if (e.target.matches("input") || !this.cfg.features.popNav) return;
        if (e.key === "ArrowLeft") this.turn(-1);
        if (e.key === "ArrowRight") this.turn(1);
      });
      // Swipe pindah note hanya untuk sentuhan. Mouse (drag untuk seleksi teks) tidak memindahkan note.
      var x = null;
      dialog.addEventListener("pointerdown", (e) => { x = e.pointerType === "touch" ? { x: e.clientX, y: e.clientY } : null; });
      dialog.addEventListener("pointerup", (e) => {
        var dx = x ? e.clientX - x.x : 0, dy = x ? e.clientY - x.y : 0;
        if (x && this.cfg.features.popNav && !pop.draw && Math.abs(dx) > 60 && Math.abs(dx) > 1.5 * Math.abs(dy) && !String(window.getSelection()).trim()) this.turn(dx < 0 ? 1 : -1);
        x = null;
      });
      this.shadowRoot.append(dialog);
      dialog.showModal();
      close.focus({ preventScroll: true });
      var view = this.place(pop.card), opt = this.spring();
      var from = this.offset(source, view);
      source.style.visibility = "hidden";
      pop.card.animate([{ transform: from }, { transform: pop.card.style.transform }], opt);
      shade.animate([{ opacity: 0 }, { opacity: 1 }], { duration: opt.duration * 0.7, easing: "ease-out" });
      pop.resize = () => this.place(pop.card);
      window.addEventListener("resize", pop.resize);
      this.setHash(id);
    }
    // Perbarui kartu asli (centang/tugas bisa berubah di pop-up)
    refresh(id) {
      var old = this.cardOf(id);
      if (!old) return null;
      var list = this.visibleNotes(), i = list.findIndex((n) => n.id === id);
      var el = this.card(list[i], i);
      old.replaceWith(el);
      return el;
    }
    turn(d) {
      var pop = this.pop;
      if (!pop || pop.closing) return;
      var list = this.visibleNotes();
      var i = (list.findIndex((n) => n.id === pop.id) + d + list.length) % list.length;
      var shown = this.refresh(pop.id);
      if (shown) shown.style.visibility = "";
      pop.id = list[i].id;
      this.setHash(pop.id);
      this.track.classList.remove("enter");
      this.focusNote(pop.id);
      this.cardOf(pop.id).style.visibility = "hidden";
      var next = this.bigCard(pop.id);
      this.place(next);
      pop.card.replaceWith(next);
      pop.card = next;
      next.animate([{ opacity: 0, transform: "translateX(" + d * 40 + "px) " + next.style.transform }, { opacity: 1, transform: next.style.transform }], this.spring());
    }
    collapse() {
      var pop = this.pop;
      if (!pop || pop.closing) return;
      pop.closing = true;
      var now = getComputedStyle(pop.card).transform;
      var source = this.refresh(pop.id);
      if (!source) return this.dropPop();
      this.track.classList.remove("enter");
      source.style.visibility = "hidden";
      var opt = this.spring();
      opt.duration *= 0.85;
      // pantulan kecil saat kembali agar mendarat halus
      opt.easing = "cubic-bezier(.3," + (1 + this.cfg.animation.bounce / 300) + ",.4,1)";
      var view = this.view();
      var to = this.offset(source, view);
      pop.shade.animate([{ opacity: 1 }, { opacity: 0 }], { duration: opt.duration, fill: "forwards" });
      pop.dialog.querySelectorAll(".round").forEach((b) => { b.style.visibility = "hidden"; });
      var anim = pop.card.animate([{ transform: now }, { transform: to }], Object.assign(opt, { fill: "forwards" }));
      anim.finished.then(() => {
        if (this.pop !== pop) return;
        this.dropPop();
        this.setHash(null);
        source.style.visibility = "";
        source.focus({ preventScroll: true });
      }, () => {});
    }
    dropPop() {
      var pop = this.pop;
      this.ownerMode = false;
      if (!pop) return;
      this.pop = null;
      window.removeEventListener("resize", pop.resize);
      if (pop.dialog.open) pop.dialog.close();
      pop.dialog.remove();
      if (this.track) this.track.querySelectorAll(".note").forEach((n) => { n.style.visibility = ""; });
    }

    // Mode edit (hanya dipakai demo.html): klik objek = buka pengaturannya
    pick(e) {
      var t = e.target;
      if (t.closest(".arrow,.dot,.fab.toggle")) return;
      var note = t.closest(".note"), line = t.closest("[data-line]");
      var map = [[".done", { path: "text.done" }], [".add", { path: "features.add" }], [".progress", { path: "features.progress" }],
        [".copy", { path: "bar.copy" }], ["input[type=search]", { path: "text.search" }], [".tags", { path: "features.tags" }],
        [".fab", { path: "text.open" }], [".fresh", { path: "crowd.newNote" }], [".acts", { path: "crowd.edit" }], [".t-pen", { path: "crowd.doodle" }], [".pin", { path: "bar.pin" }], [".edited", { path: "bar.edited" }], [".t-more", { path: "bar.more" }], [".box>h2", { field: "section" }]];
      var hit = map.find((m) => t.closest(m[0]));
      var found = hit ? Object.assign({}, hit[1]) : null;
      if (!found && note) {
        found = { field: "title" };
        if (line) found.field = "line:" + line.dataset.line;
        else if (t.closest(".label")) found.field = "label";
        else if (t.closest("time")) found.field = "time";
        else if (t.closest(".head")) found.field = "color";
        else if (!t.closest("h3")) found = { path: "theme.paper" };
      }
      if (!found) return;
      e.preventDefault();
      e.stopPropagation();
      if (note) found.id = note.dataset.id;
      this.dispatchEvent(new CustomEvent("fixs-note:pick", { bubbles: true, detail: found }));
    }

    // Geser & titik penunjuk
    index() {
      var cards = [...this.track.querySelectorAll(".note")];
      if (!cards.length) return 0;
      if (this.track.scrollLeft >= this.track.scrollWidth - this.track.clientWidth - 2) return cards.length - 1;
      var x = this.track.scrollLeft + cards[0].offsetLeft, best = 0;
      cards.forEach((el, i) => { if (Math.abs(el.offsetLeft - x) < Math.abs(cards[best].offsetLeft - x)) best = i; });
      return best;
    }
    go(i) {
      var cards = this.track.querySelectorAll(".note");
      if (!cards[i]) return;
      this.track.scrollTo({ left: cards[i].offsetLeft - cards[0].offsetLeft, behavior: this.cfg.animation.enabled && !reduced() ? "smooth" : "auto" });
    }
    step(d) {
      var n = this.track.querySelectorAll(".note").length;
      this.go(Math.max(0, Math.min(n - 1, this.index() + d)));
    }
    sync() {
      if (!this.track) return;
      var i = this.track.scrollLeft < 2 ? 0 : this.index();
      this.dots.querySelectorAll(".dot").forEach((d, k) => d.setAttribute("aria-current", String(k === i)));
      var fits = this.track.scrollWidth <= this.track.clientWidth + 2;
      this.box.classList.toggle("fits", fits);
    }
    // Sentuh sudah bisa swipe bawaan; ini untuk mouse
    dragScroll(t) {
      var x = 0, from = 0, moved = false, down = false;
      t.addEventListener("pointerdown", (e) => {
        if (e.pointerType !== "mouse" || e.button !== 0 || e.target.closest("a,button,input,label")) return;
        down = true; moved = false; x = e.clientX; from = t.scrollLeft;
      });
      t.addEventListener("pointermove", (e) => {
        if (!down) return;
        if (!moved && Math.abs(e.clientX - x) < 5) return;
        if (!moved) { moved = true; t.setPointerCapture(e.pointerId); t.classList.add("dragging"); }
        t.scrollLeft = from - (e.clientX - x);
      });
      var up = () => {
        if (!down) return;
        down = false;
        if (moved) { var i = this.index(); t.classList.remove("dragging"); this.go(i); }
      };
      t.addEventListener("pointerup", up);
      t.addEventListener("pointercancel", up);
    }
    autoplay() {
      clearInterval(this.timer);
      var a = this.cfg.animation;
      if (!a.enabled || !a.autoplay || this.cfg.layout.arrange !== "row" || reduced()) return;
      this.timer = setInterval(() => {
        if (document.hidden || this.pop || this.editing || (this.cfg.layout.mode === "toggle" && !this.open) || this.matches(":hover") || this.shadowRoot.activeElement) return;
        var n = this.track.querySelectorAll(".note").length, i = this.index();
        this.go(i >= n - 1 ? 0 : i + 1);
      }, a.interval * 1000);
    }
  }

  if (!customElements.get("fixs-note")) customElements.define("fixs-note", FixsNote);
})();
