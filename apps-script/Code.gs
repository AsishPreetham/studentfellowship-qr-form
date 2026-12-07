/**
 * Student Fellowship QR Form — Google Apps Script backend.
 *
 * Paste this into Extensions → Apps Script of your Google Sheet, then
 * Deploy → New deployment → Web app (Execute as: Me, Who has access: Anyone).
 *
 * Every form submission is appended as a new row in the "Responses" tab.
 * Columns are created automatically from the form's field names, so you can
 * add or remove fields in index.html without touching this script.
 */

const SHEET_NAME = 'Responses';
const REQUIRED_FIELDS = ['First Name', 'Last Name', 'Phone', 'Interested in Future Events'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);

    const data = Object.assign({}, (e && e.parameter) || {});

    // Honeypot: real users never fill this hidden field; bots often do.
    if (data.website) return json({ ok: true });
    delete data.website;

    for (const field of REQUIRED_FIELDS) {
      if (!String(data[field] || '').trim()) {
        return json({ ok: false, error: 'Missing required field: ' + field });
      }
    }

    const sheet = getSheet();
    const headers = ensureHeaders(sheet, Object.keys(data));
    const row = headers.map(function (h) {
      if (h === 'Timestamp') return new Date();
      return sanitize(data[h]);
    });
    sheet.appendRow(row);

    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Visiting the web app URL in a browser shows this — handy to confirm the deploy works.
function doGet() {
  return json({ ok: true, message: 'Student Fellowship form endpoint is running.' });
}

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
}

/** Make sure the header row has Timestamp plus every submitted field; returns the full header list. */
function ensureHeaders(sheet, fields) {
  let headers = [];
  if (sheet.getLastRow() > 0) {
    headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String);
  }
  if (headers.indexOf('Timestamp') === -1) headers.unshift('Timestamp');
  fields.forEach(function (f) {
    if (headers.indexOf(f) === -1) headers.push(f);
  });
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
  sheet.setFrozenRows(1);
  return headers;
}

/**
 * Store values as plain text: stops "=HYPERLINK(...)" from running as a formula,
 * and keeps phone numbers like "09876..." or "+91..." exactly as typed.
 */
function sanitize(value) {
  const s = value == null ? '' : String(value).trim();
  return /^[=+\-@0-9]/.test(s) ? "'" + s : s;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
