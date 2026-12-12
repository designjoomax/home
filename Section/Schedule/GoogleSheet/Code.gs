/** Joomax Schedule untuk Google Sheet. Data dibaca langsung dari tab spreadsheet. */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Joomax Schedule')
    .addItem('Tampilkan Schedule', 'showSchedule')
    .addToUi();
}

// Tampil di dalam spreadsheet (jendela melayang, tidak menghalangi sheet)
function showSchedule() {
  const html = page_().setWidth(920).setHeight(640);
  SpreadsheetApp.getUi().showModelessDialog(html, 'Joomax Schedule');
}

// Tampil sebagai halaman web (Deploy > Web app), bisa di-embed lewat iframe
function doGet() {
  return page_()
    .setTitle(CONFIG.title || 'Schedule')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// Menyusun halaman: Page.html + Styles.html + Engine.html (semua ada di project ini, tanpa internet/GitHub)
function page_() { return HtmlService.createTemplateFromFile('Page').evaluate(); }
function include_(name) { return HtmlService.createHtmlOutputFromFile(name).getContent(); }

// Dipanggil oleh Page.html
function getBootstrap() {
  return { config: CONFIG, rows: readRows_() };
}

function readRows_() {
  const ss = SPREADSHEET_ID ? SpreadsheetApp.openById(SPREADSHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
  const sh = SHEET_NAME ? ss.getSheetByName(SHEET_NAME) : ss.getSheets()[0];
  if (!sh) throw new Error('Tab "' + SHEET_NAME + '" tidak ditemukan');
  const v = sh.getDataRange().getDisplayValues();
  if (v.length < 2) return [];
  const head = v[0].map(h => String(h).trim());
  return v.slice(1)
    .filter(r => r.some(c => String(c).trim()))
    .map(r => { const o = {}; head.forEach((h, i) => { if (h) o[h] = String(r[i]).trim(); }); return o; });
}
