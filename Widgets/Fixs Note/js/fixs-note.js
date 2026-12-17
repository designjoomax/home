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
  function plain(n) { return n.title + "\n\n" + n.body.join("\n"); }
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
        this.shadowRoot.addEventListener("click", (e) => { if (this.editing) this.pick(e); }, true);
      }
      this.cfg = this.cfg || Schema.clean(window.CONFIG);
      this.q = ""; this.tag = ""; this.open = this.cfg.layout.mode === "toggle" && this.cfg.button.startOpen;
      this.scheme = window.matchMedia("(prefers-color-scheme: dark)");
      this.onScheme = this.onScheme || (() => { if (this.cfg.theme.mode === "auto") this.render(); });
      this.scheme.addEventListener("change", this.onScheme);
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => this.load(), { once: true });
      } else this.load();
    }
    disconnectedCallback() { if (this.watch) this.watch.disconnect(); clearInterval(this.timer); this.dropPop(); this.scheme.removeEventListener("change", this.onScheme); }
    attributeChangedCallback(name, old, val) { if (this.shadowRoot && old !== val) this.load(); }

    set config(c) { this.cfg = Schema.clean(c); if (this.shadowRoot) this.render(); }
    get config() { return this.cfg; }
    // Dipakai demo.html untuk melihat isi berkas pilihan
    set notes(data) { this.ticket = (this.ticket || 0) + 1; this.data = data; this.error = ""; this.render(); this.announce(); }

    announce() { this.dispatchEvent(new CustomEvent("fixs-note:data", { bubbles: true, detail: this.data })); }

    load() {
      var source = this.getAttribute("source") || (this.getAttribute("src") ? "json" : "inline");
      var ticket = (this.ticket = (this.ticket || 0) + 1);
      var done = (d, sample) => {
        if (ticket !== this.ticket) return;
        this.data = d; this.sample = sample; this.error = ""; this.render(); this.announce();
      };
      var fail = (e) => { if (ticket === this.ticket) { this.error = e.message; this.render(); } };
      this.data = null; this.error = ""; this.render();
      return window.FixsNoteStore.load(source, this).then((d) => done(d, false), (e) => {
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

    visibleNotes() {
      var n = this.cfg.notes, q = this.q.trim().toLowerCase();
      var rank = (id) => { var i = n.order.indexOf(id); return i < 0 ? 1e6 : i; };
      return this.data.notes
        .filter((x) => n.hidden.indexOf(x.id) < 0 && (!this.tag || x.tags.indexOf(this.tag) >= 0) &&
          (!q || (plain(x) + " " + x.tags.join(" ")).toLowerCase().indexOf(q) >= 0))
        .sort((a, b) => (rank(a.id) - rank(b.id)) || (b.pinned - a.pinned));
    }

    render() {
      var c = this.cfg, f = c.features, mode = c.layout.mode, root = this.shadowRoot;
      var st = this.style;
      this.setAttribute("data-mode", mode);
      st.maxWidth = c.layout.maxWidth ? c.layout.maxWidth + "px" : "";
      st.marginInline = c.layout.maxWidth ? "auto" : "";
      var bg = c.button.color || c.theme.accent, fg = c.button.textColor || "#ffffff";
      st.setProperty("--btn-bg", bg);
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
      (this.data ? this.data.notes : []).forEach((n) => n.tags.forEach((t) => { if (all.indexOf(t) < 0) all.push(t); }));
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

      this.fab = null;
      if (mode !== "inline") {
        var style = c.button.style;
        this.fab = button("fab " + mode, c.text.open || "Catatan", null, () => this.toggle(!this.open));
        if (style !== "text" && mode !== "panel") this.fab.append(icon());
        if (style !== "icon" || mode === "panel") this.fab.append(h("span", null, c.text.open));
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
      if (!list.length) return t.append(h("p", { class: "info" }, "Tidak ada catatan."));
      list.forEach((n, i) => {
        t.append(this.card(n, i));
        this.dots.append(button("dot", "Ke note " + (i + 1), "", () => this.go(i)));
      });
      t.scrollLeft = 0;
      this.sync();
    }

    card(note, i) {
      var c = this.cfg, f = c.features, style = c.notes.styles[note.id] || {};
      var color = style.color || note.color || "yellow";
      var key = "fixs-note:" + location.pathname + ":" + (this.getAttribute("src") || this.id) + ":" + note.id;
      var saved = read(key);
      var ticks = saved.ticks || {}, mine = Array.isArray(saved.added) ? saved.added : [];
      var store = () => write(key, { ticks: ticks, added: mine });
      var body = h("div", { class: "body" }), ul = null;

      var tally = () => {};
      var task = (text, on, change, remove, idx) => {
        if (!ul) body.append((ul = h("ul")));
        var box = h("input", { type: "checkbox" });
        box.checked = on;
        box.disabled = !f.checklist;
        box.addEventListener("change", () => { change(box.checked); tally(); });
        var li = h("li", idx == null ? { class: "check" } : { class: "check", "data-line": idx }, h("label", null, box, h("span", null, inline(text))));
        if (remove) li.append(button("del", "Hapus tugas", "×", () => { li.remove(); remove(); tally(); }));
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
      var own = (t) => task(t.text, t.done === true, (v) => { t.done = v; store(); }, () => { mine.splice(mine.indexOf(t), 1); store(); });
      if (f.add) mine.forEach(own);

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

      var sheet = h("div", { class: "sheet" }, h("h3", null, note.title));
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
      if (f.copy) {
        var btn = button("copy", "Salin note", "Salin", () => {
          var p = navigator.clipboard ? navigator.clipboard.writeText(plain(note)) : Promise.reject();
          p.then(() => "Tersalin", () => "Gagal").then((s) => {
            btn.textContent = s;
            setTimeout(() => { btn.textContent = "Salin"; }, 1500);
          });
        });
        foot.append(btn);
      }
      if (f.noteTags || f.copy) sheet.append(foot);

      if (f.add) {
        var field = h("input", { class: "new", type: "text", maxlength: "200", placeholder: c.text.add, "aria-label": c.text.add });
        field.hidden = true;
        var commit = () => {
          var v = field.value.trim();
          field.value = ""; field.hidden = true;
          if (!v) return;
          var t = { text: v, done: false };
          mine.push(t); store(); own(t); tally();
          body.scrollTop = body.scrollHeight;
        };
        field.addEventListener("keydown", (e) => {
          if (e.key === "Enter") commit();
          if (e.key === "Escape") { e.stopPropagation(); field.value = ""; field.hidden = true; }
        });
        field.addEventListener("blur", commit);
        sheet.append(field, button("add", "Tambah tugas", "", () => { field.hidden = false; field.focus(); }));
      }

      var look = this.paint(note, color, style);
      var vars = look.vars;
      var el = h("article", { class: "note " + c.layout.shape + (f.add ? " has-add" : ""), style: vars + ";--i:" + Math.min(i, 8) }, head, sheet);
      el.dataset.id = note.id;
      el.dataset.tick = look.tick;
      if (f.expand) {
        el.tabIndex = 0;
        el.setAttribute("aria-label", "Perbesar note " + note.title);
        el.addEventListener("click", (e) => { if (!e.target.closest("button,input,label,a")) this.expand(note.id); });
        el.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target === el) this.expand(note.id); });
      }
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
      var vw = document.documentElement.clientWidth, vh = window.innerHeight;
      var src = this.cardOf(this.pop.id);
      var w = src.offsetWidth, hh = src.offsetHeight;
      var s = Math.min(1.45 / (this.k || 1), (vw - 24) / w, (vh - 24) / hh);
      Object.assign(card.style, {
        width: w + "px", height: hh + "px", left: (vw - w) / 2 + "px", top: (vh - hh) / 2 + "px",
        transform: "scale(" + s + ")"
      });
      return { vw: vw, vh: vh };
    }
    offset(el, view) {
      var c = this.centerOf(el);
      return "translate(" + (c.x - view.vw / 2) + "px," + (c.y - view.vh / 2) + "px) scale(1)";
    }
    bigCard(id) {
      var list = this.visibleNotes(), i = list.findIndex((n) => n.id === id);
      var el = this.card(list[i], i);
      el.removeAttribute("tabindex");
      el.classList.add("big");
      return el;
    }
    expand(id) {
      if (this.pop || !this.cardOf(id)) return;
      var source = this.cardOf(id);
      var shade = h("div", { class: "shade" });
      var dialog = h("dialog", { class: "pop", "aria-label": "Note diperbesar" }, shade);
      var close = button("round close-pop", "Tutup", "", () => this.collapse());
      dialog.append(close);
      var pop = this.pop = { id: id, dialog: dialog, shade: shade };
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
      var x = null;
      dialog.addEventListener("pointerdown", (e) => { x = e.clientX; });
      dialog.addEventListener("pointerup", (e) => {
        if (x !== null && this.cfg.features.popNav && Math.abs(e.clientX - x) > 60) this.turn(e.clientX < x ? 1 : -1);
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
      var view = { vw: document.documentElement.clientWidth, vh: window.innerHeight };
      var to = this.offset(source, view);
      pop.shade.animate([{ opacity: 1 }, { opacity: 0 }], { duration: opt.duration, fill: "forwards" });
      pop.dialog.querySelectorAll(".round").forEach((b) => { b.style.visibility = "hidden"; });
      var anim = pop.card.animate([{ transform: now }, { transform: to }], Object.assign(opt, { fill: "forwards" }));
      anim.finished.then(() => {
        if (this.pop !== pop) return;
        this.dropPop();
        source.style.visibility = "";
        source.focus({ preventScroll: true });
      }, () => {});
    }
    dropPop() {
      var pop = this.pop;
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
        [".copy", { path: "features.copy" }], ["input[type=search]", { path: "text.search" }], [".tags", { path: "features.tags" }],
        [".fab", { path: "text.open" }], [".box>h2", { field: "section" }]];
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
