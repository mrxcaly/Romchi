/**
 * Registon Jizzax — arizalarni qabul qiluvchi kichik "server".
 * Google Apps Script'da ishlaydi, mutlaqo bepul.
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
 *  7. Chiqqan Web app URL ni admin panelning "Sozlamalar" bo'limiga qo'ying
 *
 * Kodni o'zgartirsangiz, qaytadan Deploy → Manage deployments → Edit → Deploy qiling.
 */

/* ====== SOZLAMALAR ====== */

// Arizalar ro'yxatini o'qish uchun maxfiy so'z. Uni admin panelga kiritasiz.
var SECRET = 'buni-ozgartiring';

// Telegram xabari kerak bo'lmasa ikkalasini ham bo'sh qoldiring.
var TELEGRAM_TOKEN = '';    // BotFather bergan token
var TELEGRAM_CHAT_ID = '';  // Sizning chat/guruh ID'ingiz

/* ====== ARIZANI QABUL QILISH ====== */

function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents);

    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];

    // Birinchi marta ustun nomlarini yozamiz
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['Sana', 'Ism', 'Telefon', 'Kurs', 'Izoh', 'Til', 'Sahifa']);
      sheet.getRange(1, 1, 1, 7).setFontWeight('bold');
    }

    var date = Utilities.formatDate(new Date(), 'Asia/Tashkent', 'yyyy-MM-dd HH:mm');

    sheet.appendRow([
      date,
      String(body.name || '').slice(0, 120),
      String(body.phone || '').slice(0, 40),
      String(body.course || '').slice(0, 60),
      String(body.note || '').slice(0, 500),
      String(body.lang || ''),
      String(body.page || '').slice(0, 200)
    ]);

    notifyTelegram(body, date);

    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

function notifyTelegram(body, date) {
  if (!TELEGRAM_TOKEN || !TELEGRAM_CHAT_ID) return;

  var text =
    '🔔 Yangi ariza\n\n' +
    '👤 ' + (body.name || '—') + '\n' +
    '📞 ' + (body.phone || '—') + '\n' +
    '📚 ' + (body.course || '—') + '\n' +
    (body.note ? '📝 ' + body.note + '\n' : '') +
    '🕐 ' + date;

  try {
    UrlFetchApp.fetch('https://api.telegram.org/bot' + TELEGRAM_TOKEN + '/sendMessage', {
      method: 'post',
      payload: { chat_id: TELEGRAM_CHAT_ID, text: text },
      muteHttpExceptions: true
    });
  } catch (err) {
    // Telegram ishlamasa ham ariza jadvalga yozilgan bo'ladi
  }
}

/* ====== ARIZALARNI O'QISH (admin panel uchun) ====== */

function doGet(e) {
  var key = (e && e.parameter && e.parameter.key) || '';
  if (key !== SECRET) {
    return json({ error: 'Maxfiy kalit noto‘g‘ri' });
  }

  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return json([]);

  // Oxirgi 300 ta ariza
  var start = Math.max(2, lastRow - 299);
  var values = sheet.getRange(start, 1, lastRow - start + 1, 7).getValues();

  var out = values.map(function (r) {
    return {
      date: String(r[0]),
      name: String(r[1]),
      phone: String(r[2]),
      course: String(r[3]),
      note: String(r[4]),
      lang: String(r[5])
    };
  });

  return json(out);
}

function json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
