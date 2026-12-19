/* Fixs Note - hitung kontras (rumus WCAG) dan sesuaikan warna teks */
(function () {
  "use strict";
  var rgb = function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); };
  var hex = function (c) { return "#" + c.map(function (v) { return ("0" + Math.round(v).toString(16)).slice(-2); }).join(""); };
  var mix = function (a, b, t) { var y = rgb(b); return hex(rgb(a).map(function (v, i) { return v * t + y[i] * (1 - t); })); };
  var lum = function (h) {
    var c = rgb(h).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  var ratio = function (a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  var worst = function (fg, bgs) { return Math.min.apply(null, bgs.map(function (b) { return ratio(fg, b); })); };

  // Geser warna ke hitam/putih sesedikit mungkin sampai terbaca di semua latar
  function ensure(fg, bgs, target) {
    if (worst(fg, bgs) >= target) return fg;
    var ends = ["#000000", "#ffffff"].sort(function (a, b) { return worst(b, bgs) - worst(a, bgs); });
    for (var t = 0.9; t > 0; t -= 0.1) {
      var c = mix(fg, ends[0], t);
      if (worst(c, bgs) >= target) return c;
    }
    return ends[0];
  }
  window.FixsColor = { mix: mix, ratio: ratio, lum: lum, ensure: ensure };
})();
