/* Joomax Schedule - pintu masuk. Memuat engine di js/schedule.js dari folder yang sama dengan file ini.
   Pemasangan di web cukup:
     <div id="joomax-schedule"></div>
     <script src=".../Section/Schedule/schedule.js"></script>  */
(function () {
  var s = document.currentScript, base = s && s.src ? s.src.replace(/[^\/?#]*(\?.*)?$/, '') : '';
  var e = document.createElement('script'); e.src = base + 'js/schedule.js'; document.head.appendChild(e);
})();
