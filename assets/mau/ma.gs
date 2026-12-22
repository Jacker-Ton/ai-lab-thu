const TEN_SHEET = 'Đơn';

function doPost(e) {
  const khoa = PropertiesService.getScriptProperties().getProperty('KHOA_WEBHOOK');
  try {
    const d = JSON.parse(e.postData.contents);
    if (!khoa || d.khoa !== khoa) return traLoi({ ok: false, loi: 'Sai khoá' });
    const thieu = ['khach', 'sdt', 'mon', 'so_luong'].filter(k => !d[k]);
    if (thieu.length) return traLoi({ ok: false, loi: 'Thiếu: ' + thieu.join(', ') });
    const tep = SpreadsheetApp.getActive();
    const sh = tep.getSheetByName(TEN_SHEET) || tep.insertSheet(TEN_SHEET);
    const dong = [[new Date().toISOString(), d.khach, d.sdt, d.mon, d.so_luong].map(chuAnToan)];
    sh.getRange(sh.getLastRow() + 1, 1, 1, 5).setNumberFormat('@').setValues(dong);
    return traLoi({ ok: true });
  } catch (loi) {
    return traLoi({ ok: false, loi: String(loi) });
  }
}

// Đổi thành chữ, và chặn ô bắt đầu bằng = + - @ để Sheet không hiểu là công thức
function chuAnToan(x) {
  const s = String(x);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function traLoi(o) {
  return ContentService.createTextOutput(JSON.stringify(o))
    .setMimeType(ContentService.MimeType.JSON);
}
