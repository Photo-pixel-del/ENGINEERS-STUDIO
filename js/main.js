// ---------- mobile nav ----------
const burger = document.querySelector('.burger');
if (burger) burger.addEventListener('click', () => document.querySelector('.nav-links').classList.toggle('open'));

// ---------- auto-hide flash messages ----------
setTimeout(() => document.querySelectorAll('.flash').forEach(f => {
  f.style.transition = '.5s'; f.style.opacity = 0; setTimeout(() => f.remove(), 500);
}), 5500);

// ---------- lightbox ----------
(function () {
  const shots = [...document.querySelectorAll('.shot[data-src]')];
  if (!shots.length) return;
  const lb = document.createElement('div');
  lb.className = 'lightbox';
  lb.innerHTML = '<button class="lb-btn lb-close" aria-label="Close">&times;</button><button class="lb-btn lb-prev" aria-label="Previous">&#8249;</button><img alt=""><button class="lb-btn lb-next" aria-label="Next">&#8250;</button><div class="cap"></div>';
  document.body.appendChild(lb);
  const img = lb.querySelector('img'), cap = lb.querySelector('.cap');
  let i = 0;
  const show = n => { i = (n + shots.length) % shots.length; img.src = shots[i].dataset.src; cap.textContent = shots[i].dataset.title; };
  shots.forEach((s, n) => s.addEventListener('click', () => { show(n); lb.classList.add('open'); }));
  lb.querySelector('.lb-close').onclick = () => lb.classList.remove('open');
  lb.querySelector('.lb-prev').onclick = e => { e.stopPropagation(); show(i - 1); };
  lb.querySelector('.lb-next').onclick = e => { e.stopPropagation(); show(i + 1); };
  lb.addEventListener('click', e => { if (e.target === lb) lb.classList.remove('open'); });
  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') lb.classList.remove('open');
    if (e.key === 'ArrowLeft') show(i - 1);
    if (e.key === 'ArrowRight') show(i + 1);
  });
})();

// ---------- booking: live slot availability ----------
(function () {
  const dateInput = document.getElementById('event_date');
  const box = document.getElementById('slots');
  if (!dateInput || !box) return;
  const hidden = document.getElementById('event_time');
  const note = document.getElementById('slot-note');
  dateInput.min = new Date().toISOString().slice(0, 10);

  async function load() {
    hidden.value = '';
    if (!dateInput.value) { box.innerHTML = ''; note.textContent = 'Pick a date to see available times.'; return; }
    note.textContent = 'Checking availability…';
    try {
      const r = await fetch('/api/availability?date=' + encodeURIComponent(dateInput.value));
      const d = await r.json();
      box.innerHTML = '';
      if (d.blocked) { note.textContent = 'Not available: ' + (d.reason || 'studio closed') + '. Please choose another date.'; return; }
      const free = d.slots.filter(s => s.available).length;
      note.textContent = free ? free + ' time slot(s) available' : 'Fully booked that day. Please choose another date.';
      d.slots.forEach(s => {
        const el = document.createElement('div');
        el.className = 'slot' + (s.available ? '' : ' off');
        el.textContent = s.label;
        if (s.available) el.onclick = () => {
          box.querySelectorAll('.slot').forEach(x => x.classList.remove('sel'));
          el.classList.add('sel'); hidden.value = s.time;
        };
        box.appendChild(el);
      });
      const pre = box.dataset.selected;
      if (pre) { [...box.children].forEach(el => { if (el.textContent === pre && !el.classList.contains('off')) el.click(); }); box.dataset.selected = ''; }
    } catch (e) { note.textContent = 'Could not check availability. Please try again.'; }
  }
  dateInput.addEventListener('change', load);
  if (dateInput.value) load();

  const form = document.getElementById('booking-form');
  form.addEventListener('submit', e => {
    if (!hidden.value) { e.preventDefault(); note.textContent = 'Please select a time slot.'; note.style.color = '#b3372f'; box.scrollIntoView({behavior: 'smooth', block: 'center'}); }
  });
})();

// ---------- confirm dialogs ----------
document.querySelectorAll('form[data-confirm]').forEach(f =>
  f.addEventListener('submit', e => { if (!confirm(f.dataset.confirm)) e.preventDefault(); }));
