/* Penghubung index.html dengan panel demo.html (hanya aktif di dalam iframe) */
(function () {
  "use strict";
  var note = document.getElementById("note");
  var theme = function (c) { document.documentElement.setAttribute("data-theme", window.FixsSchema.clean(c).theme.mode); };
  theme(window.CONFIG);
  if (window.parent === window) return;
  var local = location.protocol === "file:";
  var send = function (msg) { window.parent.postMessage(msg, local ? "*" : location.origin); };
  window.addEventListener("message", function (e) {
    if (e.source !== window.parent || (!local && e.origin !== location.origin)) return;
    var m = e.data || {};
    if (m.type === "fixs:config") { theme(m.config); note.editing = !!m.edit; note.config = m.config; }
    if (m.type === "fixs:toggle") note.toggle(!note.open);
    if (m.type === "fixs:notes") note.notes = window.FixsNoteStore.normalize(m.data);
    if (m.type === "fixs:focus") note.focusNote(m.id);
    if (m.type === "fixs:draw") note.ownerDraw(m.id);
    if (m.type === "fixs:crowd?") send({ type: "fixs:crowd", info: note.crowdInfo() });
    if (m.type === "fixs:crowdAdmin") { note.crowdAdmin(m.op, m.id); send({ type: "fixs:crowd", info: note.crowdInfo() }); }
  });
  note.addEventListener("fixs-note:pick", function (e) { send({ type: "fixs:pick", pick: e.detail }); });
  note.addEventListener("fixs-note:strokes", function (e) { send({ type: "fixs:strokes", id: e.detail.id, strokes: e.detail.strokes }); });
  note.addEventListener("fixs-note:data", function (e) { send({ type: "fixs:data", data: e.detail }); });
  send({ type: "fixs:ready", data: note.data || null });
})();
