'use strict';
// Booking requests: nothing is booked or charged. The request is emailed to reception through FormSubmit,
// or opened as a WhatsApp message. Prices and room types come from prices.js.
const BOOKING_EMAIL = 'embassylodge786@gmail.com';
const FORM_ENDPOINT = 'https://formsubmit.co/ajax/' + BOOKING_EMAIL;
const PHONE = '923028508850';
const MAX_NIGHTS = 30;
const MAX_ROOMS = 4;
const $ = id => document.getElementById(id);
$('year').textContent = new Date().getFullYear();

// Analytics only if the visitor already allowed it on the home page. No personal details are sent.
function track(name, placement) {
  let ok = false; try { ok = localStorage.getItem('embassy-analytics') === 'yes'; } catch {}
  if (ok && typeof window.gtag === 'function') window.gtag('event', name, { placement, transport_type:'beacon' });
}
(function startAnalytics(){
  let ok = false; try { ok = localStorage.getItem('embassy-analytics') === 'yes'; } catch {}
  if (!ok) return;
  const GA_ID = 'G-K84HNTXJLX';
  window.dataLayer = window.dataLayer || []; window.gtag = function(){ window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', GA_ID, { page_location: location.origin + location.pathname, allow_google_signals:false, allow_ad_personalization_signals:false });
  const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID; document.head.appendChild(s);
})();

// Room cards
const pick = $('room-pick');
ROOMS.forEach((room, i) => {
  const label = document.createElement('label');
  label.className = 'room-option';
  const strip = room.photos.map(([file, alt]) => `<img loading="lazy" src="assets/park-road/${file}.webp" alt="${alt}">`).join('');
  const from = room.minRooms ? stayPrice(room.minRooms, room.minRooms) : stayPrice(1, 1);
  label.innerHTML = `<input type="radio" name="room" value="${room.id}">
    <div class="room-photos">${strip}</div>
    <div class="room-option-body">
      <h3>${room.name}</h3>
      <p class="room-facts">${room.beds} · up to ${room.max} guests${room.minRooms ? ' across both rooms' : ''}</p>
      <p class="fine">${room.note}</p>
      <p class="room-from">From <strong>${pkr(from)}</strong> / night</p>
    </div>`;
  pick.append(label);
});
const params = new URLSearchParams(location.search);
const preset = ROOMS.find(r => r.id === params.get('room'));
if (preset) pick.querySelector(`input[value="${preset.id}"]`).checked = true;

// Dates
const pad = n => String(n).padStart(2, '0');
const isoDate = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = new Date(); today.setHours(0,0,0,0);
const maxDate = new Date(today); maxDate.setFullYear(maxDate.getFullYear() + 1);
$('checkin').min = isoDate(today); $('checkin').max = isoDate(maxDate); $('checkin').value = isoDate(today);
for (let n = 1; n <= MAX_NIGHTS; n++) $('nights').add(new Option(n === 1 ? '1 night' : `${n} nights`, n));

const selectedRoom = () => { const r = pick.querySelector('input[name="room"]:checked'); return r ? ROOMS.find(x => x.id === r.value) : null; };
const niceDate = iso => { const [y,m,d] = iso.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-GB', { weekday:'short', day:'numeric', month:'short', year:'numeric' }); };

// Rooms and guests depend on the room type chosen.
function fillSelect(sel, from, to, word, keep) {
  sel.replaceChildren();
  for (let n = from; n <= to; n++) sel.add(new Option(`${n} ${word}${n === 1 ? '' : 's'}`, n));
  sel.value = String(Math.min(Math.max(keep || from, from), to));
}
function refreshOptions() {
  const room = selectedRoom();
  const keepRooms = Number($('rooms').value) || 1, keepGuests = Number($('guests').value) || 2;
  if (!room) { fillSelect($('rooms'), 1, MAX_ROOMS, 'room', keepRooms); fillSelect($('guests'), 1, 2 * MAX_ROOMS, 'guest', keepGuests); return; }
  if (room.minRooms) {
    // Connecting rooms are booked as one pair.
    fillSelect($('rooms'), 2, 2, 'room', 2); $('rooms').disabled = true;
    fillSelect($('guests'), 2, room.max, 'guest', keepGuests);
  } else {
    $('rooms').disabled = false;
    fillSelect($('rooms'), 1, Math.min(MAX_ROOMS, room.count), 'room', keepRooms);
    fillSelect($('guests'), 1, room.max * Number($('rooms').value), 'guest', keepGuests);
  }
}
function update() {
  const room = selectedRoom();
  const nights = Number($('nights').value), guests = Number($('guests').value), rooms = Number($('rooms').value);
  if (!room) { $('summary-line').textContent = 'Choose a room to see the price.'; $('summary-price').textContent = ''; $('capacity-note').textContent = ''; updateWhatsApp(); return; }
  const perNight = stayPrice(rooms, guests);
  $('summary-line').textContent = `${room.name} · ${rooms} room${rooms > 1 ? 's' : ''} · ${guests} guest${guests > 1 ? 's' : ''} · ${nights} night${nights > 1 ? 's' : ''}${$('checkin').value ? ' from ' + niceDate($('checkin').value) : ''}`;
  $('summary-price').innerHTML = `About <strong>${pkr(perNight * nights)}</strong> <span>(${pkr(perNight)} / night)</span>`;
  $('capacity-note').textContent = room.max > 2 && !room.minRooms
    ? `Up to ${room.max} guests per room, including an extra mattress. Children sharing existing bedding stay free.`
    : room.minRooms ? 'Connecting rooms are two rooms with a door between them.' : 'Up to 2 guests per room. Children sharing existing bedding stay free.';
  updateWhatsApp();
}
function requestText() {
  const room = selectedRoom();
  const lines = ['Hello Embassy Lodge, I would like to request a booking (EL-WEB):'];
  if (room) lines.push(`Room: ${room.name} × ${$('rooms').value}`);
  if ($('checkin').value) lines.push(`Check-in: ${niceDate($('checkin').value)}, ${$('nights').value} night(s)`);
  lines.push(`Guests: ${$('guests').value}`);
  if ($('name').value.trim()) lines.push(`Name: ${$('name').value.trim()}`);
  if ($('note').value.trim()) lines.push(`Note: ${$('note').value.trim()}`);
  return lines.join('\n');
}
function updateWhatsApp() { $('wa-send').href = `https://wa.me/${PHONE}?text=${encodeURIComponent(requestText())}`; }

pick.addEventListener('change', () => { refreshOptions(); update(); $('form-error').hidden = true; });
$('rooms').addEventListener('change', () => { refreshOptions(); update(); });
['checkin','nights','guests','name','note'].forEach(id => $(id).addEventListener('input', update));
refreshOptions(); update();
$('wa-send').addEventListener('click', () => track('booking_whatsapp', 'book'));

// Send
function showError(msg, field) { $('form-error').textContent = msg; $('form-error').hidden = false; if (field) field.focus(); }
$('book-form').addEventListener('submit', async event => {
  event.preventDefault();
  $('form-error').hidden = true;
  const room = selectedRoom();
  if (!room) { showError('Please choose a room.', pick.querySelector('input')); return; }
  if (!$('checkin').value || $('checkin').value < $('checkin').min || $('checkin').value > $('checkin').max) { showError('Please choose a check-in date from today onwards.', $('checkin')); return; }
  if ($('name').value.trim().length < 2) { showError('Please enter your name.', $('name')); return; }
  if ($('phone').value.replace(/\D/g, '').length < 10) { showError('Please enter a phone number we can reach you on.', $('phone')); return; }
  if ($('email').value && !$('email').checkValidity()) { showError('That email address doesn’t look right. You can leave it empty.', $('email')); return; }
  if ($('website-field').value) return; // spam trap

  const nights = Number($('nights').value), guests = Number($('guests').value), rooms = Number($('rooms').value);
  const out = new Date($('checkin').value + 'T00:00'); out.setDate(out.getDate() + nights);
  const data = {
    _subject: `Booking request: ${room.name}, ${niceDate($('checkin').value)}, ${nights} night${nights > 1 ? 's' : ''}`,
    _template: 'table',
    _captcha: 'false',
    'Room type': room.name,
    'Rooms': rooms,
    'Guests': guests,
    'Check-in': niceDate($('checkin').value),
    'Check-out': niceDate(isoDate(out)),
    'Nights': nights,
    'Estimate shown': pkr(stayPrice(rooms, guests) * nights),
    'Name': $('name').value.trim(),
    'Phone': $('phone').value.trim(),
    'Email': $('email').value.trim() || '(not given)',
    'Note': $('note').value.trim() || '(none)',
    'Sent from': 'embassylodge.com booking page'
  };
  if ($('email').value.trim()) data._replyto = $('email').value.trim();

  const btn = $('send'); btn.disabled = true; btn.textContent = 'Sending…';
  try {
    // Give up after 20 seconds so the guest is never left on "Sending…".
    const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), 20000);
    const res = await fetch(FORM_ENDPOINT, { method:'POST', headers:{ 'Content-Type':'application/json', Accept:'application/json' }, body: JSON.stringify(data), signal: ctrl.signal });
    clearTimeout(timer);
    const json = await res.json().catch(() => ({}));
    if (!res.ok || String(json.success) !== 'true') throw new Error(json.message || 'not sent');
    track('booking_request_sent', 'book');
    $('book-form').hidden = true;
    $('sent-text').textContent = `We’ve received your request for ${rooms > 1 ? rooms + ' rooms' : 'a ' + room.name.toLowerCase()} from ${niceDate($('checkin').value)}. Reception will contact you on ${$('phone').value.trim()} to confirm.`;
    $('sent').hidden = false; $('sent').focus(); window.scrollTo({ top: 0 });
  } catch (e) {
    track('booking_request_failed', 'book');
    console.warn('Booking request not sent:', e && e.message);
    showError('Sorry, your request couldn’t be sent just now. Please use “Send on WhatsApp instead” below, or call +92 302 8508850.');
    btn.disabled = false; btn.textContent = 'Send booking request';
  }
});
