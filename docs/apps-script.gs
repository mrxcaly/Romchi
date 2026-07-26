/**
 * Registon Jizzax — arizalar va davomat uchun kichik "server".
 * Google Apps Script'da ishlaydi, mutlaqo bepul.
 *
 * Ma'lumotlar sizning Google jadvalingizda saqlanadi — u YOPIQ,
 * faqat siz va siz ruxsat bergan odamlar ko'radi.
 * O'quvchilarning suratlari saytga yoki GitHub'ga chiqmaydi.
 *
 * O'RNATISH:
 *  1. sheets.new — yangi Google jadval yarating
 *  2. Kengaytmalar (Extensions) → Apps Script
 *  3. Ochilgan oynadagi kodni o'chirib, shu faylning butun mazmunini qo'ying
 *  4. Pastdagi SECRET ni o'zingiznikiga almashtiring
 *  5. Telegram xabari kerak bo'lsa TELEGRAM_TOKEN va TELEGRAM_CHAT_ID ni to'ldiring
 *  6. Deploy → New deployment → Web app
 *       Execute as:      Me
 *       Who has access:  Anyone
 *  7. Chiqqan Web app URL ni:
 *       - admin paneldagi "Sozlamalar → Arizalar havolasi" ga
 *       - davomat.html sahifasidagi "Tizim havolasi" ga qo'ying
 *
 * Kodni o'zgartirsangiz: Deploy → Manage deployments → Edit → Deploy.
 */

/* ====== SOZLAMALAR ====== */

// Maxfiy kalit. Uni admin panelga va davomat sahifasiga kiritasiz.
// Uzun va tasodifiy bo'lsin, masalan: "Rj-2026-x8Kd3pQm"
var SECRET = 'buni-ozgartiring';

// Telegram xabari kerak bo'lmasa ikkalasini ham bo'sh qoldiring.
var TELEGRAM_TOKEN = '';
var TELEGRAM_CHAT_ID = '';

var TZ = 'Asia/Tashkent';

/* ====== YOZISH (POST) ====== */

function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents);
    var action = body.action || 'lead';

    // Ariza saytdagi ochiq formadan keladi — kalit talab qilinmaydi.
    if (action === 'lead') return saveLead(body);

    // Qolgan amallar faqat maxfiy kalit bilan.
    if (body.key !== SECRET) return json({ error: 'Maxfiy kalit noto‘g‘ri' });

    if (action === 'addStudent')    return addStudent(body);
    if (action === 'deleteStudent') return deleteStudent(body);
    if (action === 'mark')          return mark(body);

    return json({ error: 'Noma’lum amal: ' + action });
  } catch (err) {
    return json({ error: String(err) });
  }
}

/* ====== O'QISH (GET) ====== */

function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.key !== SECRET) return json({ error: 'Maxfiy kalit noto‘g‘ri' });

  var action = p.action || 'leads';

  if (action === 'leads')      return json(readLeads());
  if (action === 'students')   return json(readStudents());
  if (action === 'attendance') return json(readAttendance(p.date));

  return json({ error: 'Noma’lum amal: ' + action });
}

/* ====== ARIZALAR ====== */

function saveLead(body) {
  var sheet = sheetOf('Arizalar', ['Sana', 'Ism', 'Telefon', 'Kurs', 'Izoh', 'Til', 'Sahifa']);
  var date = now();

  sheet.appendRow([
    date,
    cut(body.name, 120),
    cut(body.phone, 40),
    cut(body.course, 60),
    cut(body.note, 500),
    cut(body.lang, 10),
    cut(body.page, 200)
  ]);

  telegram(
    '🔔 Yangi ariza\n\n' +
    '👤 ' + (body.name || '—') + '\n' +
    '📞 ' + (body.phone || '—') + '\n' +
    '📚 ' + (body.course || '—') + '\n' +
    (body.note ? '📝 ' + body.note + '\n' : '') +
    '🕐 ' + date
  );

  return json({ ok: true });
}

function readLeads() {
  var sheet = sheetOf('Arizalar', ['Sana', 'Ism', 'Telefon', 'Kurs', 'Izoh', 'Til', 'Sahifa']);
  var last = sheet.getLastRow();
  if (last < 2) return [];

  var start = Math.max(2, last - 299);
  return sheet.getRange(start, 1, last - start + 1, 7).getValues().map(function (r) {
    return { date: String(r[0]), name: String(r[1]), phone: String(r[2]),
             course: String(r[3]), note: String(r[4]), lang: String(r[5]) };
  });
}

/* ====== O'QUVCHILAR ====== */

var STUDENT_COLS = ['ID', 'Ism', 'Guruh', 'Telefon', 'Izoh', 'Surat', 'Yuz belgilari', 'Rozilik', 'Qo‘shilgan'];

function addStudent(body) {
  if (!body.consent) return json({ error: 'Ota-onaning roziligi tasdiqlanmagan' });

  var sheet = sheetOf('Oquvchilar', STUDENT_COLS);
  var id = 'ST' + Date.now();

  sheet.appendRow([
    id,
    cut(body.name, 120),
    cut(body.group, 120),
    cut(body.phone, 40),
    cut(body.note, 300),
    cut(body.photo, 49000),
    JSON.stringify(body.descriptor || []),
    'ha',
    now()
  ]);

  return json({ ok: true, id: id });
}

function deleteStudent(body) {
  var sheet = sheetOf('Oquvchilar', STUDENT_COLS);
  var last = sheet.getLastRow();

  for (var i = 2; i <= last; i++) {
    if (String(sheet.getRange(i, 1).getValue()) === String(body.id)) {
      sheet.deleteRow(i);
      return json({ ok: true });
    }
  }
  return json({ error: 'O‘quvchi topilmadi' });
}

function readStudents() {
  var sheet = sheetOf('Oquvchilar', STUDENT_COLS);
  var last = sheet.getLastRow();
  if (last < 2) return [];

  return sheet.getRange(2, 1, last - 1, STUDENT_COLS.length).getValues().map(function (r) {
    return {
      id: String(r[0]), name: String(r[1]), group: String(r[2]),
      phone: String(r[3]), note: String(r[4]),
      photo: String(r[5]), descriptor: String(r[6])
    };
  });
}

/* ====== DAVOMAT ====== */

var ATT_COLS = ['Sana', 'O‘quvchi ID', 'Ism', 'Guruh', 'Holat', 'Vaqt', 'Usul'];

function mark(body) {
  var sheet = sheetOf('Davomat', ATT_COLS);
  var date = String(body.date || '').slice(0, 10);
  var id = String(body.id);

  var student = null;
  readStudents().forEach(function (s) { if (s.id === id) student = s; });

  var last = sheet.getLastRow();
  var time = Utilities.formatDate(new Date(), TZ, 'HH:mm');

  // Shu sana va shu o'quvchi uchun yozuv bormi?
  if (last >= 2) {
    var rows = sheet.getRange(2, 1, last - 1, 2).getValues();
    for (var i = 0; i < rows.length; i++) {
      if (String(rows[i][0]).slice(0, 10) === date && String(rows[i][1]) === id) {
        sheet.getRange(i + 2, 5, 1, 3).setValues([[body.status, time, body.method || '']]);
        return json({ ok: true, updated: true });
      }
    }
  }

  sheet.appendRow([
    date, id,
    student ? student.name : '',
    student ? student.group : '',
    body.status || 'keldi',
    time,
    body.method || ''
  ]);

  return json({ ok: true });
}

function readAttendance(date) {
  var sheet = sheetOf('Davomat', ATT_COLS);
  var last = sheet.getLastRow();
  if (last < 2) return [];

  date = String(date || '').slice(0, 10);

  return sheet.getRange(2, 1, last - 1, ATT_COLS.length).getValues()
    .filter(function (r) { return !date || String(r[0]).slice(0, 10) === date; })
    .map(function (r) {
      return { date: String(r[0]).slice(0, 10), id: String(r[1]), name: String(r[2]),
               group: String(r[3]), status: String(r[4]), time: String(r[5]), method: String(r[6]) };
    });
}

/* ====== YORDAMCHILAR ====== */

function sheetOf(name, headers) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(name);

  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function now() {
  return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm');
}

function cut(v, n) {
  return String(v == null ? '' : v).slice(0, n);
}

function telegram(text) {
  if (!TELEGRAM_TOKEN || !TELEGRAM_CHAT_ID) return;
  try {
    UrlFetchApp.fetch('https://api.telegram.org/bot' + TELEGRAM_TOKEN + '/sendMessage', {
      method: 'post',
      payload: { chat_id: TELEGRAM_CHAT_ID, text: text },
      muteHttpExceptions: true
    });
  } catch (err) {
    // Telegram ishlamasa ham ma'lumot jadvalga yozilgan bo'ladi
  }
}

function json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
