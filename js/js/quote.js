// Quote form.
// Paste your Google Apps Script web-app URL between the quotes (see README.md, "Quote form").
// While it is empty, the form opens the visitor's email app with everything filled in instead.
const FORM_ENDPOINT = 'https://script.google.com/macros/s/AKfycbxHw-swgAezgPivf4AQY3qQmc9N4LYnq-6bTZRIdkbmpXngpbbK88o3FmUAnnhV1Kt3/exec';
const FALLBACK_EMAIL = 'partyonmass@gmail.com';

(function () {
  const form = document.getElementById('quote-form');
  if (!form) return;
  const status = form.querySelector('.form-status');
  const thanks = document.getElementById('thanks');

  // Pre-select the kind of event when arriving from a home-page card (quote.html?event=Wedding)
  const want = new URLSearchParams(location.search).get('event');
  if (want) {
    const sel = form.elements.eventKind;
    [...sel.options].forEach((o) => { if (o.value === want) sel.value = want; });
  }

  function prettyDate(iso) {
    if (!iso) return '';
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  }
  function prettyTime(t) {
    if (!t) return '';
    const [h, m] = t.split(':').map(Number);
    return ((h + 11) % 12 + 1) + ':' + String(m).padStart(2, '0') + (h < 12 ? ' AM' : ' PM');
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.className = 'form-status';
    if (!form.checkValidity()) {
      form.reportValidity();
      status.textContent = 'Please fill in the starred fields.';
      status.classList.add('err');
      return;
    }
    const fd = new FormData(form);
    if (fd.get('website')) return; // spam trap

    const data = {
      name: fd.get('name').trim(),
      email: fd.get('email').trim(),
      phone: fd.get('phone').trim(),
      bestTimes: fd.get('bestTimes').trim(),
      eventDate: prettyDate(fd.get('eventDate')),
      eventKind: fd.get('eventKind'),
      startTime: prettyTime(fd.get('startTime')),
      endTime: prettyTime(fd.get('endTime')),
      venue: fd.get('venue').trim(),
      services: fd.getAll('services').join(', '),
      heardAbout: fd.get('heardAbout').trim(),
      notes: fd.get('notes').trim(),
    };
    // Shown at the top of Notes in the email and the sheet (no Apps Script change needed)
    if (data.heardAbout) data.notes = 'How they heard about me: ' + data.heardAbout + (data.notes ? '\n\n' + data.notes : '');
    const subject = 'New Request: ' + data.name + ' | ' + data.eventKind + ' | ' + data.eventDate;

    if (!FORM_ENDPOINT) {
      const body = [
        'Name: ' + data.name, 'Email: ' + data.email, 'Phone: ' + data.phone,
        'Best times to reach by phone: ' + data.bestTimes, '',
        'Date of event: ' + data.eventDate, 'Start time: ' + data.startTime, 'End time: ' + data.endTime,
        'Kind of event: ' + data.eventKind, 'Venue: ' + data.venue, 'Services: ' + data.services, '',
        data.notes,
      ].join('\n');
      location.href = 'mailto:' + FALLBACK_EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      status.textContent = 'Your email app should open with your request. Just press send!';
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    status.textContent = 'Sending…';
    try {
      // text/plain keeps this a "simple" request, which Apps Script web apps accept cross-site
      await fetch(FORM_ENDPOINT, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(data),
      });
      form.hidden = true;
      thanks.hidden = false;
      thanks.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (err) {
      btn.disabled = false;
      status.textContent = 'Something went wrong. Please email ' + FALLBACK_EMAIL + ' instead.';
      status.classList.add('err');
    }
  });
})();
