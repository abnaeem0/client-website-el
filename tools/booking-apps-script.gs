// Embassy Lodge booking requests -> Google Sheet + email.
// Paste into Extensions > Apps Script of a Google Sheet owned by embassylodge786@gmail.com,
// then Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
const NOTIFY = 'embassylodge786@gmail.com';
const SHEET_NAME = 'Requests';
const FIELDS = ['Room type','Rooms','Guests','Check-in','Check-out','Nights','Estimate shown','Name','Phone','Email','Note'];

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (d._honey) return reply({ success: true });            // spam trap
    const text = f => String(d[f] == null ? '' : d[f]).slice(0, 500);
    const values = FIELDS.map(text);
    if (!values[7] || !values[8]) return reply({ success: false, message: 'missing name or phone' });

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) sheet.appendRow(['Received'].concat(FIELDS, ['Status']));
    // Stop anything typed by a guest from running as a spreadsheet formula.
    const safe = values.map(v => /^[=+\-@]/.test(v) ? "'" + v : v);
    sheet.appendRow([new Date()].concat(safe, ['New']));

    const body = FIELDS.map((f, i) => f + ': ' + values[i]).join('\n') +
      '\n\nThis is a request only; please contact the guest to confirm.\nAll requests: ' + ss.getUrl();
    const options = { name: 'Embassy Lodge website' };
    if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(values[9])) options.replyTo = values[9];
    MailApp.sendEmail(NOTIFY, 'Booking request: ' + values[0] + ', ' + values[3] + ' (' + values[7] + ')', body, options);
    return reply({ success: true });
  } catch (err) {
    return reply({ success: false, message: String(err) });
  }
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
