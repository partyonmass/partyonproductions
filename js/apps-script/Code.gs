/**
 * Party On Productions — quote form receiver.
 * A standalone Apps Script project (script.google.com) owned by partyonmass@gmail.com.
 * Each submission: adds a row to the "Quote Requests (website)" sheet and emails NOTIFY_EMAIL.
 */
const NOTIFY_EMAIL = 'partyonmass@gmail.com';
const SHEET_ID = '1AXtbz5p3nO2ewK6P02UAkeoLbCpNQmgBfP5yjbKoIZw';
const HEADERS = ['Received', 'Name', 'Email', 'Phone', 'Date of Event', 'Start time', 'End time',
  'Kind of event', 'Venue', 'Services', 'Best times to reach by phone', 'Notes'];

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const clean = (v) => String(v || '').slice(0, 2000);

  const sheet = SpreadsheetApp.openById(SHEET_ID).getSheets()[0];
  if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);
  sheet.appendRow([new Date(), clean(d.name), clean(d.email), "'" + clean(d.phone), clean(d.eventDate),
    clean(d.startTime), clean(d.endTime), clean(d.eventKind), clean(d.venue), clean(d.services),
    clean(d.bestTimes), clean(d.notes)]);

  const subject = 'New Request: ' + clean(d.name) + ' | ' + clean(d.eventKind) + ' | ' + clean(d.eventDate);
  const body = [
    'Name: ' + clean(d.name),
    'Email: ' + clean(d.email),
    'Phone: ' + clean(d.phone),
    'Best times to reach by phone: ' + clean(d.bestTimes),
    '',
    'Date of event: ' + clean(d.eventDate),
    'Start time: ' + clean(d.startTime),
    'End time: ' + clean(d.endTime),
    'Kind of event: ' + clean(d.eventKind),
    'Venue: ' + clean(d.venue),
    'Services: ' + clean(d.services),
    '',
    'Notes: ' + clean(d.notes),
  ].join('\n');

  const options = {};
  if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clean(d.email))) options.replyTo = clean(d.email);
  MailApp.sendEmail(NOTIFY_EMAIL, subject, body, options);

  return ContentService.createTextOutput('ok');
}
