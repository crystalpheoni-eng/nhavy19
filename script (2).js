(() => {
  'use strict';

  /* ---------- Event details ---------- */
  const now = new Date();
  let year = now.getFullYear();
  let party = new Date(year, 11, 27, 20, 0, 0);          // Dec 27, 8:00 pm local
  if (now - party > 12 * 3600 * 1000) party = new Date(year + 1, 11, 27, 20, 0, 0);

  /* ---------- Countdown ---------- */
  const el = id => document.getElementById(id);
  const pad = n => String(n).padStart(2, '0');
  function tick() {
    let diff = party - new Date();
    if (diff <= 0) {
      el('countdown').innerHTML = '<div><span>It\'s party time</span></div>';
      return;
    }
    const s = Math.floor(diff / 1000);
    el('cd-d').textContent = Math.floor(s / 86400);
    el('cd-h').textContent = pad(Math.floor(s % 86400 / 3600));
    el('cd-m').textContent = pad(Math.floor(s % 3600 / 60));
    el('cd-s').textContent = pad(s % 60);
  }
  tick();
  setInterval(tick, 1000);

  /* ---------- Add to calendar (.ics download) ---------- */
  el('calLink').addEventListener('click', e => {
    e.preventDefault();
    const fmt = d => d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00';
    const end = new Date(party.getTime() + 4 * 3600 * 1000);
    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'BEGIN:VEVENT',
      'SUMMARY:Nhavy\'s 19th birthday wine night',
      'DTSTART:' + fmt(party), 'DTEND:' + fmt(end),
      'LOCATION:1235 North Wenige Dr',
      'DESCRIPTION:Wine night. Don\'t drive.',
      'END:VEVENT', 'END:VCALENDAR'
    ].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'nhavy-19.ics';
    a.click();
    URL.revokeObjectURL(a.href);
  });

  /* ---------- RSVP list ----------
     Names are saved in this browser's localStorage, so the list is only visible on the device
     that added them. To share one list between all guests, replace load() and save() with
     calls to a backend (Firebase, Supabase, a Google Sheet via Apps Script, etc.). */
  const KEY = 'nhavy19-guests';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const save = list => { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {} };

  let guests = load();
  const listEl = el('guestList'), msg = el('formMsg');

  function render(newName) {
    listEl.innerHTML = '';
    guests.forEach((g, i) => {
      const li = document.createElement('li');
      const name = document.createElement('span');
      name.textContent = g;                               // textContent keeps names safe from HTML injection
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = 'Remove';
      btn.setAttribute('aria-label', 'Remove ' + g + ' from the list');
      btn.addEventListener('click', () => { guests.splice(i, 1); save(guests); render(); });
      if (g !== newName) li.style.animation = 'none';     // only animate the newest entry
      li.append(name, btn);
      listEl.append(li);
    });
    const n = guests.length;
    el('comingCount').textContent = n === 1 ? '1 person so far' : n + ' people so far';
    el('navCount').textContent = n;
    el('emptyMsg').hidden = n > 0;
  }

  el('rsvpForm').addEventListener('submit', e => {
    e.preventDefault();
    const input = el('guestName');
    const name = input.value.trim().replace(/\s+/g, ' ');
    if (!name) { msg.textContent = 'Type your name first.'; input.focus(); return; }
    if (guests.some(g => g.toLowerCase() === name.toLowerCase())) {
      msg.textContent = name + ' is already on the list.'; return;
    }
    guests.push(name);
    save(guests);
    render(name);
    input.value = '';
    msg.textContent = 'You\'re in, ' + name + '. See you on the 27th. Don\'t drive!';
    el('coming').scrollIntoView({ behavior: 'smooth' });
    burst();
  });
  render();

  /* ---------- Snowfall ---------- */
  const canvas = el('snow'), ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W, H, flakes = [], bursting = 0;
  const FLAKE_COLORS = ['#FFFFFF', '#8BA3C5', '#F0ECDD'];

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(W * H / 14000);
    while (flakes.length < count) flakes.push(makeFlake(true));
    flakes.length = Math.min(flakes.length, Math.max(count, 0));
  }
  function makeFlake(anywhere) {
    return {
      x: Math.random() * W, y: anywhere ? Math.random() * H : -10,
      r: Math.random() * 2.6 + .8, v: Math.random() * .8 + .4,
      d: Math.random() * Math.PI * 2, c: FLAKE_COLORS[Math.floor(Math.random() * 3)]
    };
  }
  function burst() { bursting = 120; }                    // extra snow when someone RSVPs
  let mx = .5;
  addEventListener('mousemove', e => { mx = e.clientX / W; });

  function frame() {
    ctx.clearRect(0, 0, W, H);
    const wind = (mx - .5) * 1.2, speed = bursting > 0 ? 3 : 1;
    if (bursting > 0) { bursting--; if (flakes.length < 400) flakes.push(makeFlake(false), makeFlake(false)); }
    for (let i = flakes.length - 1; i >= 0; i--) {
      const f = flakes[i];
      f.d += .01;
      f.y += f.v * speed;
      f.x += Math.sin(f.d) * .5 + wind;
      if (f.y > H + 10 || f.x < -20 || f.x > W + 20) {
        if (flakes.length > Math.round(W * H / 14000)) { flakes.splice(i, 1); continue; }
        Object.assign(f, makeFlake(false));
      }
      ctx.beginPath();
      ctx.fillStyle = f.c;
      ctx.globalAlpha = .45 + f.r / 8;
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
  resize();
  addEventListener('resize', resize);
  if (!reduce) requestAnimationFrame(frame);

  /* ---------- Portrait tilt ---------- */
  const portrait = el('portrait');
  if (!reduce && matchMedia('(hover: hover)').matches) {
    portrait.addEventListener('mousemove', e => {
      const r = portrait.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      portrait.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 6}deg)`;
    });
    portrait.addEventListener('mouseleave', () => { portrait.style.transform = ''; });
  }
})();
