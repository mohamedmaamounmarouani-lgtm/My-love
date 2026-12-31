/* A little universe for my 3inaya. Plain JavaScript, no libraries. */
(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = matchMedia('(max-width: 760px)').matches;
const rand = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = x => x * x * (3 - 2 * x);
const load = src => { const i = new Image(); i.src = 'assets/images/' + src; return i; };
const ready = i => i.complete && i.naturalWidth > 0;

/* ---------- Pictures: each sheet holds the frames of one flower opening ---------- */
const HERO = { img: load('rose-bloom.webp'), n: 36, cols: 6 };
const FULL = load('rose.webp'); // the last frame again, in high resolution
const PETALS = ['petal-red.webp', 'petal-blush.webp'].map(f => ({ img: load(f), n: 24, cols: 12 }));
const FLOWERS = ['red', 'ivory', 'blush', 'wine'].map(c => ({ img: load(`garden-${c}.webp`), n: 16, cols: 8 }));

function frame(ctx, sheet, f, x, y, size) {
  if (!ready(sheet.img)) return;
  const c = sheet.img.naturalWidth / sheet.cols, i = clamp(Math.round(f), 0, sheet.n - 1);
  ctx.drawImage(sheet.img, (i % sheet.cols) * c, (i / sheet.cols | 0) * c, c, c, x, y, size, size);
}
/* Draws a rose at any openness from 0 (bud) to 1 (full), blending two frames */
function drawRose(canvas, t) {
  const ctx = canvas.getContext('2d'), s = canvas.width, f = clamp(t) * (HERO.n - 1), a = Math.floor(f);
  ctx.clearRect(0, 0, s, s); ctx.globalAlpha = 1;
  if (t >= 1 && ready(FULL)) return ctx.drawImage(FULL, 0, 0, s, s);
  frame(ctx, HERO, a, 0, 0, s);
  if (f > a) { ctx.globalAlpha = f - a; frame(ctx, HERO, a + 1, 0, 0, s); ctx.globalAlpha = 1; }
}
function bloomRose(canvas, ms) {
  if (calm) ms = 1;
  let start = 0;
  const go = now => { start ||= now; const t = clamp((now - start) / ms); drawRose(canvas, 1 - Math.pow(1 - t, 1.7)); if (t < 1) requestAnimationFrame(go); };
  const begin = () => requestAnimationFrame(go);
  ready(HERO.img) ? begin() : HERO.img.addEventListener('load', begin, { once: true });
}

/* Soft glowing sprites, painted once and reused */
function sprite(size, paint) { const c = document.createElement('canvas'); c.width = c.height = size; paint(c.getContext('2d'), size); return c; }
const glow = (r, g, b) => sprite(64, (x, s) => { const q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, `rgba(255,250,235,1)`); q.addColorStop(.12, `rgba(${r},${g},${b},.9)`); q.addColorStop(.4, `rgba(${r},${g},${b},.18)`); q.addColorStop(1, `rgba(${r},${g},${b},0)`); x.fillStyle = q; x.fillRect(0, 0, s, s); });
const GOLD = glow(236, 190, 115), WHITE = glow(214, 220, 255);
const heartPath = (x, cx, cy, r) => { x.beginPath(); x.moveTo(cx, cy + r * .95); x.bezierCurveTo(cx - r * 1.65, cy - r * .1, cx - r * .85, cy - r * 1.25, cx, cy - r * .42); x.bezierCurveTo(cx + r * .85, cy - r * 1.25, cx + r * 1.65, cy - r * .1, cx, cy + r * .95); };
const heart = (hi, lo, halo) => sprite(128, x => { const g = x.createRadialGradient(52, 48, 4, 64, 64, 46); g.addColorStop(0, hi); g.addColorStop(1, lo); x.shadowColor = halo; x.shadowBlur = 26; x.fillStyle = g; heartPath(x, 64, 62, 30); x.fill(); x.fill(); });
const HEARTS = [heart('#ff9a9c', '#a80f31', '#ff4d6d'), heart('#ffe3dc', '#e08d8d', '#ffb3ad'), heart('#fff0cc', '#d6a45c', '#ffd58a')];

/* Fits a canvas to its box, with a capped pixel ratio so phones stay fast */
function fit(c, cap = 1.75) { const d = Math.min(devicePixelRatio || 1, cap), r = c.getBoundingClientRect(); c.width = Math.max(1, r.width * d); c.height = Math.max(1, r.height * d); const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); return { x, w: r.width, h: r.height }; }

/* ---------- The night sky ---------- */
const sky = $('#sky'); let S, stars, twinkles = [], drift = [], dust = [];
function petal(top) { return { x: rand(-.1, 1), y: top ? -.1 : rand(-.1, 1), z: rand(.45, 1), f: rand(0, 24), vf: rand(.05, .13), p: rand(0, 6), s: Math.random() < .72 ? 0 : 1 }; }
function buildSky() {
  S = fit(sky, 1.5);
  stars = document.createElement('canvas'); stars.width = sky.width; stars.height = sky.height;
  const x = stars.getContext('2d'), n = S.w * S.h / 2300;
  for (let i = 0; i < n; i++) { x.globalAlpha = Math.pow(Math.random(), 2.4) * .85 + .06; x.fillStyle = pick(['#fff', '#ffe9c8', '#ffd9d4', '#dfe4ff']); const r = Math.random() < .06 ? 1.5 : rand(.4, 1); x.beginPath(); x.arc(rand(0, stars.width), rand(0, stars.height), r * sky.width / S.w * .8, 0, 7); x.fill(); }
  twinkles = Array.from({ length: phone ? 14 : 30 }, () => ({ x: rand(0, S.w), y: rand(0, S.h), r: rand(5, 15), p: rand(0, 6), v: rand(.0006, .0018) }));
}
drift = Array.from({ length: phone ? 7 : 13 }, () => petal());
dust = Array.from({ length: phone ? 16 : 34 }, () => ({ x: Math.random(), y: Math.random(), r: rand(3, 10), p: rand(0, 6), v: rand(.006, .02) }));
let last = 0, finaleOn = false;
function skyLoop(now) {
  const dt = Math.min(50, now - last) / 16.7; last = now;
  const { x, w, h } = S;
  x.globalAlpha = 1; x.clearRect(0, 0, w, h); x.drawImage(stars, 0, 0, w, h);
  for (const s of twinkles) { x.globalAlpha = .25 + .75 * Math.pow(Math.sin(now * s.v + s.p), 2); x.drawImage(WHITE, s.x - s.r, s.y - s.r, s.r * 2, s.r * 2); }
  if (!finaleOn) {
    for (const d of dust) { d.y -= d.v / 60 * dt * .6; if (d.y < -.02) { d.y = 1.02; d.x = Math.random(); } x.globalAlpha = .2 + .5 * Math.pow(Math.sin(now * .0009 + d.p), 2); const X = (d.x + Math.sin(now * .0002 + d.p) * .02) * w; x.drawImage(GOLD, X - d.r, d.y * h - d.r, d.r * 2, d.r * 2); }
    drift.forEach((p, i) => { p.y += .0011 * p.z * dt; p.x += (.0004 + Math.sin(now * .0006 + p.p) * .0007) * dt; p.f = (p.f + p.vf * dt) % 24; if (p.y > 1.08 || p.x > 1.1) drift[i] = p = petal(true); const s = 44 * p.z * (phone ? .85 : 1.15); x.globalAlpha = .35 + .6 * p.z; frame(x, PETALS[p.s], Math.floor(p.f), p.x * w, p.y * h, s); });
  }
  if (!calm) requestAnimationFrame(skyLoop);
}
buildSky(); requestAnimationFrame(skyLoop);
if (calm) addEventListener('load', () => requestAnimationFrame(skyLoop));

/* ---------- Bursts of petals, hearts and light ---------- */
const fx = $('#fx'); let F = fit(fx, 1.5), bits = [], fxOn = false;
function burst(x, y, { petals = 20, hearts = 10, sparks = 26, power = 1, rise = 1 } = {}) {
  const k = calm ? .3 : phone ? .75 : 1, add = (n, kind) => { for (let i = 0; i < n * k; i++) { const a = rand(0, 6.283), v = rand(.8, 7) * power * (kind === 'spark' ? 1.25 : 1); bits.push({ kind, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - rand(1, 4) * rise, f: rand(0, 24), vf: rand(.1, .4), s: kind === 'petal' ? rand(26, 58) : kind === 'heart' ? rand(26, 72) : rand(6, 20), life: 1, d: 1 / (kind === 'spark' ? rand(60, 130) : rand(150, 290)), p: rand(0, 6), img: kind === 'heart' ? pick(HEARTS) : Math.random() < .7 ? 0 : 1 }); } };
  add(petals, 'petal'); add(sparks, 'spark'); add(hearts, 'heart');
  if (bits.length > 420) bits.splice(0, bits.length - 420);
  if (!fxOn) { fxOn = true; fxLast = performance.now(); requestAnimationFrame(fxLoop); }
}
let fxLast = 0;
function fxLoop(now) {
  const dt = clamp((now - fxLast) / 16.7, .2, 3); fxLast = now; const { x, w, h } = F; x.clearRect(0, 0, w, h);
  bits = bits.filter(b => (b.life -= b.d * dt) > 0 && b.y < h + 80);
  for (const b of bits) {
    const drag = Math.pow(.955, dt); b.vx *= drag; b.vy *= drag;
    b.vy += (b.kind === 'petal' ? .075 : b.kind === 'heart' ? -.052 : .012) * dt;
    b.x += (b.vx + Math.sin(now * .002 + b.p) * .7) * dt; b.y += b.vy * dt; b.f = (b.f + b.vf * dt) % 24;
    x.globalAlpha = clamp(b.life * 3) * clamp((1 - b.life) * 14);
    if (b.kind === 'petal') frame(x, PETALS[b.img], Math.floor(b.f), b.x - b.s / 2, b.y - b.s / 2, b.s);
    else { const im = b.kind === 'heart' ? b.img : GOLD; x.drawImage(im, b.x - b.s / 2, b.y - b.s / 2, b.s, b.s); }
  }
  if (bits.length) requestAnimationFrame(fxLoop); else { fxOn = false; x.clearRect(0, 0, w, h); }
}
const from = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

/* ---------- Music ---------- */
const audio = $('#audio'), play = $('#play'), song = $('#song'), ring = $('#ring'), vol = $('#volume');
let fade = 0, ac;
function setPlaying(on) { play.setAttribute('aria-pressed', on); play.setAttribute('aria-label', on ? 'Pause music' : 'Play music'); }
function startMusic() {
  clearInterval(fade); const to = +vol.value; audio.volume = 0;
  audio.play().then(() => { song.textContent = 'For my Nouara'; song.classList.remove('warn'); fade = setInterval(() => { audio.volume = Math.min(to, audio.volume + .03); if (audio.volume >= to) clearInterval(fade); }, 90); })
    .catch(() => setPlaying(false));
}
play.onclick = () => audio.paused ? startMusic() : (clearInterval(fade), audio.pause());
audio.onplay = () => setPlaying(true); audio.onpause = () => setPlaying(false);
audio.ontimeupdate = () => { if (audio.duration) ring.style.strokeDasharray = audio.currentTime / audio.duration * 100 + ' 100'; };
audio.onerror = () => { setPlaying(false); song.textContent = 'Song not found'; song.classList.add('warn'); };
vol.oninput = () => { clearInterval(fade); audio.volume = +vol.value; };
/* A tiny music-box note, in the key of the song, heard only while the music plays */
const NOTES = [587.33, 739.99, 880, 1108.73, 1174.66, 1479.98];
function chime(k = 1) {
  if (audio.paused) return;
  try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
    for (let i = 0; i < k; i++) { const t = ac.currentTime + i * .13, f = k > 1 ? NOTES[i % 6] : pick(NOTES), g = ac.createGain(); g.connect(ac.destination); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.045 * vol.value, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + 1.9); [1, 3.01].forEach((m, j) => { const o = ac.createOscillator(), q = ac.createGain(); q.gain.value = j ? .12 : 1; o.frequency.value = f * m; o.connect(q).connect(g); o.start(t); o.stop(t + 2); }); }
  } catch { /* sound is optional */ }
}

/* ---------- The opening ---------- */
const intro = $('#intro'), stage = $('#introStage'), introRose = $('#introRose'), main = $('#main');
main.inert = true;
let timers = [], staged = false;
const at = (ms, fn) => timers.push(setTimeout(fn, calm ? Math.min(ms, 50) : ms));
function showStage(fast) {
  if (staged) return; staged = true; timers.forEach(clearTimeout); timers = [];
  $('#introLines').classList.add('out'); $('#skipIntro').hidden = true;
  at(fast ? 200 : 1300, () => { stage.classList.add('on'); bloomRose(introRose, fast ? 2200 : 5600); });
  at(fast ? 700 : 3400, () => $('#introTitle').classList.add('in'));
  at(fast ? 1000 : 4400, () => burst(...from(introRose), { petals: 26, hearts: 6, sparks: 46, power: 1.15, rise: .6 }));
  at(fast ? 1300 : 6000, () => $('#introTo').classList.add('in'));
}
$$('#introLines p').forEach((p, i) => at(900 + i * 1900 + (i === 3 ? 700 : 0), () => p.classList.add('in')));
at(11200, () => showStage(false));
$('#skipIntro').onclick = () => showStage(true);
$('#enter').onclick = () => {
  if ($('#withMusic').checked) startMusic();
  $('#enter').disabled = true;
  burst(...from(introRose), { petals: 70, hearts: 16, sparks: 80, power: 2.4 });
  intro.classList.add('leaving');
  const wait = calm ? 60 : 1500;
  setTimeout(() => $('#veil').classList.add('on'), wait - (calm ? 30 : 100));
  setTimeout(() => {
    intro.remove(); document.body.classList.remove('intro-open'); main.inert = false; scrollTo({ top: 0, behavior: 'instant' });
    $('#veil').classList.add('off'); $('#veil').classList.remove('on'); begin();
  }, wait + (calm ? 0 : 1150));
};
$('#again').onclick = () => { scrollTo({ top: 0, behavior: 'instant' }); location.reload(); };
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

/* ---------- Menu ---------- */
const menu = $('#menu');
$('#menuBtn').onclick = () => menu.showModal();
$('#menuClose').onclick = () => menu.close();
$$('#menu a, #secretLink').forEach(a => a.onclick = e => { e.preventDefault(); if (menu.open) menu.close(); $(a.getAttribute('href')).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); });

/* ---------- Everything that waits for her to arrive ---------- */
function watch(els, fn, opt = { threshold: .25 }, once = true) { const io = new IntersectionObserver(es => es.forEach(e => { if (once) { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); } } else fn(e.target, e.isIntersecting); }), opt); els.forEach(e => io.observe(e)); }
function begin() {
  watch($$('.rise'), e => e.classList.add('in'), { threshold: .15, rootMargin: '0px 0px -8% 0px' });
  $$('.nl').forEach((l, i) => setTimeout(() => l.classList.add('in'), calm ? 0 : 900 + i * 1500));
  $$('.vine canvas').forEach(c => drawRose(c, 0));
  letterSetup(); gardenSetup(); yearSetup();
  watch([$('#finale')], playFinale, { threshold: .55 });
  watch([$('#finale')], (e, on) => { finaleOn = on; document.body.classList.toggle('finale-dark', on); }, { threshold: .5 }, false);
  scrolled(); addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(scrolled); } }, { passive: true });
}

/* The vine grows, and its four roses open, as she scrolls */
let tick = false, lastY = 0; const vine = $('#vine'), stem = $('#stemPath'), vineRoses = $$('.vine canvas');
function scrolled() {
  tick = false; const moved = scrollY - lastY; if (Math.abs(moved) > 6) { document.body.classList.toggle('reading', moved > 0 && scrollY > 120); lastY = scrollY; }
  const H = innerHeight, r = vine.getBoundingClientRect();
  document.body.classList.toggle('scrolled', scrollY > H * .5);
  if (r.top < H && r.bottom > -H) {
    stem.style.strokeDashoffset = 1 - clamp((H * .78 - r.top) / r.height);
    vineRoses.forEach(c => { const b = c.getBoundingClientRect(), t = calm ? 1 : ease(clamp((H * .97 - b.top) / (H * .62))); if (Math.abs((c.t ?? -1) - t) > .004) { c.t = t; drawRose(c, t); } });
  }
}

/* ---------- The storybook ---------- */
const leaves = $$('.leaf'), book = $('#book'), next = $('#nextPage'), prev = $('#prevPage'); let page = 0;
function turnTo(p) {
  p = clamp(p, 0, leaves.length - 1); if (p !== page) chime(); page = p;
  leaves.forEach((l, i) => { l.classList.toggle('turned', i < p); l.style.setProperty('--z', i < p ? i + 1 : leaves.length * 2 - i); l.firstElementChild.setAttribute('aria-hidden', i !== p); });
  prev.disabled = p === 0; next.textContent = p === leaves.length - 1 ? 'Read it again' : 'Turn the page';
}
const forward = () => turnTo(page === leaves.length - 1 ? 0 : page + 1);
turnTo(0); next.onclick = forward; prev.onclick = () => turnTo(page - 1);
let downX = null, swiped = false;
book.onpointerdown = e => { downX = e.clientX; swiped = false; };
book.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - downX; if (Math.abs(d) > 45) { swiped = true; turnTo(page + (d < 0 ? 1 : -1)); } }, { passive: true });
book.onclick = e => { if (swiped) return; const r = book.getBoundingClientRect(); (e.clientX - r.left) / r.width < .3 ? turnTo(page - 1) : page < leaves.length - 1 && forward(); };
book.onkeydown = e => { if (e.key === 'ArrowRight') turnTo(page + 1); if (e.key === 'ArrowLeft') turnTo(page - 1); };

/* Each line of verse becomes its own block, so long lines wrap neatly */
$$('#hand p, .front p, .vow p').forEach(p => { if (!p.querySelector('br')) return; const lines = [[]]; [...p.childNodes].forEach(n => n.nodeName === 'BR' ? lines.push([]) : lines[lines.length - 1].push(n)); p.replaceChildren(...lines.map(l => { const s = document.createElement('span'); s.className = 'ln'; s.append(...l); return s; })); });

/* ---------- The letter writes itself, word by word ---------- */
function letterSetup() {
  const hand = $('#hand'), all = $('#showLetter');
  if (calm) { all.hidden = true; return; }
  $$('#hand .ln').forEach(p => { [...p.childNodes].forEach(n => { if (n.nodeType !== 3) return; const f = document.createDocumentFragment(); n.textContent.split(/(\s+)/).forEach(w => { if (!w.trim()) { if (w) f.append(' '); return; } const s = document.createElement('span'); s.className = 'w'; s.textContent = w; f.append(s); }); n.replaceWith(f); }); });
  hand.classList.add('wait'); let free = 0;
  watch($$('#hand p'), p => {
    let t = Math.max(0, free - performance.now()) + 350;
    p.querySelectorAll('.w').forEach(w => { const d = 90 + w.textContent.length * 42; w.style.setProperty('--d', d + 'ms'); w.style.setProperty('--t', t + 'ms'); t += d + (/[.,]$/.test(w.textContent) ? 260 : 45); });
    free = performance.now() + t; p.classList.add('go');
    if (!p.nextElementSibling) setTimeout(() => { all.hidden = true; }, t);
  }, { threshold: .2, rootMargin: '0px 0px -8% 0px' });
  all.onclick = () => { hand.classList.add('now'); all.hidden = true; };
}

/* ---------- The garden ---------- */
const WHISPERS = ['This one is for your smile.', 'This one is for your patience.', 'For the way you say my name.', 'For every day you stayed.', 'For your beautiful heart.', 'Because you crossed my mind.', 'For tomorrow morning.', 'For the laugh I love most.', 'For all you carry so quietly.', 'Bloom, my Nouara.', 'For no reason at all.', 'For the years ahead.', 'This one was already yours.', 'For your hand in mine.'];
let G, back, plants = [], flies = [], seen = false, wIndex = rand(0, 14) | 0;
const gc = $('#gardenCanvas'), whisper = $('#whisper');
const LEAF = sprite(64, x => { const g = x.createLinearGradient(0, 0, 64, 64); g.addColorStop(0, '#5d7a48'); g.addColorStop(1, '#1b2c18'); x.fillStyle = g; x.beginPath(); x.moveTo(2, 32); x.quadraticCurveTo(26, 4, 62, 30); x.quadraticCurveTo(30, 56, 2, 32); x.fill(); x.strokeStyle = '#8fa06a88'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(2, 32); x.quadraticCurveTo(30, 30, 60, 30); x.stroke(); });
const horizon = () => G.h * .56;
function gardenBack() {
  G = fit(gc, 1.75); back = document.createElement('canvas'); back.width = gc.width; back.height = gc.height;
  const x = back.getContext('2d'), d = gc.width / G.w, { w, h } = G; x.scale(d, d);
  let g = x.createLinearGradient(0, h * .2, 0, h * .62); g.addColorStop(0, 'rgba(51,6,15,0)'); g.addColorStop(1, 'rgba(122,28,50,.72)'); x.fillStyle = g; x.fillRect(0, 0, w, h * .7);
  g = x.createRadialGradient(w * .5, h * .55, 0, w * .5, h * .55, Math.max(w * .5, 300)); g.addColorStop(0, 'rgba(236,180,120,.34)'); g.addColorStop(1, 'rgba(236,180,120,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  [[.55, '#3a0a19', 26, 1.1], [.6, '#23070f', 20, 2.3], [.68, '#160509', 14, 4]].forEach(([y, c, a, k]) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= w; i += 8) x.lineTo(i, h * y + Math.sin(i / w * 5 * k + k) * a * .7 + Math.sin(i / 90 + k * 3) * a * .3); x.lineTo(w, h); x.fill(); });
  for (let i = 0; i < w * 1.1; i++) { const y = rand(.6, 1.04), k = (y - .5) * 2; x.strokeStyle = `rgba(${30 + 50 * k * Math.random()},${28 + 44 * k * Math.random()},${22 + 12 * k},.75)`; x.lineWidth = .6 + k; const X = rand(0, w), Y = y * h, L = (8 + 30 * Math.random()) * k; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X, Y - L * .6, X + rand(-9, 9) * k, Y - L); x.stroke(); }
}
function plant(px, py, delay = 0) {
  const h = G.h, y = clamp(py, h * .63, h * .985), k = .42 + (y / h - .6) * 1.75, small = G.w < 700 ? .82 : 1;
  plants.push({ x: px, y, size: rand(120, 175) * k * small, len: rand(95, 190) * k * small, bend: rand(-26, 26) * k, sheet: pick(FLOWERS), born: performance.now() + (calm ? -9e3 : delay), p: rand(0, 6), side: pick([-1, 1]), max: rand(12.5, 15.4) });
  plants.sort((a, b) => a.y - b.y); if (plants.length > 64) plants.splice(plants.indexOf(plants.reduce((a, b) => a.born < b.born ? a : b)), 1);
}
function gardenLoop(now) {
  if (!seen) return; const { x, w, h } = G; x.globalAlpha = 1; x.clearRect(0, 0, w, h); x.drawImage(back, 0, 0, w, h);
  for (const p of plants) {
    const a = (now - p.born) / 1000; if (a < 0) continue;
    const grow = ease(clamp(a / 1.5)), sway = Math.sin(now * .0009 + p.p + p.x * .01) * 4 * (p.size / 120), hx = p.x + (p.bend + sway) * grow, hy = p.y - p.len * grow, mx = p.x - p.bend * .3 * grow, my = p.y - p.len * .5 * grow;
    x.strokeStyle = '#2c4026'; x.lineWidth = Math.max(1.4, p.size * .028); x.lineCap = 'round'; x.beginPath(); x.moveTo(p.x, p.y); x.quadraticCurveTo(mx, my, hx, hy); x.stroke();
    const lf = ease(clamp((a - .7) / 1.1)) * p.size * .36;
    if (lf > 1) [[.34, p.side], [.58, -p.side]].forEach(([t, s]) => { const u = 1 - t, X = u * u * p.x + 2 * u * t * mx + t * t * hx, Y = u * u * p.y + 2 * u * t * my + t * t * hy; x.save(); x.translate(X, Y); x.scale(s, 1); x.rotate(-.55); x.drawImage(LEAF, 0, -lf / 2, lf, lf); x.restore(); });
    const b = clamp((a - 1) / 2.4), s = p.size * (.45 + .55 * ease(clamp(a / 2.2)));
    if (a > .35) { x.globalAlpha = clamp((a - .35) * 3); frame(x, p.sheet, (1 - Math.pow(1 - b, 1.8)) * p.max, hx - s / 2, hy - s * .62, s); x.globalAlpha = 1; }
  }
  for (const f of flies) { const X = (f.x + Math.sin(now * .0003 * f.v + f.p) * .05) * w, Y = (f.y + Math.cos(now * .0004 * f.v + f.p) * .04) * h; x.globalAlpha = Math.pow(Math.sin(now * .001 * f.v + f.p), 2) * .9; x.drawImage(GOLD, X - f.r, Y - f.r, f.r * 2, f.r * 2); }
  if (calm) return; requestAnimationFrame(gardenLoop);
}
function say(text, x, y) {
  whisper.textContent = text; whisper.classList.remove('show'); const r = whisper.getBoundingClientRect(), W = $('#garden').clientWidth, wd = whisper.offsetWidth;
  whisper.style.transform = `translate(${clamp(x - wd / 2, 14, W - wd - 14)}px,${Math.max(80, y)}px)`; void whisper.offsetWidth; whisper.classList.add('show');
}
function gardenSetup() {
  gardenBack(); flies = Array.from({ length: phone ? 16 : 30 }, () => ({ x: Math.random(), y: rand(.45, .95), r: rand(4, 11), p: rand(0, 6), v: rand(.5, 1.4) }));
  [[.14, .78], [.86, .74], [.7, .9]].forEach(([a, b], i) => plant(a * G.w, b * G.h, 600 * i));
  watch([$('#garden')], (e, on) => { if (on && !seen) { seen = true; requestAnimationFrame(gardenLoop); } else if (!on) seen = false; }, { threshold: 0 }, false);
  const redraw = () => calm && requestAnimationFrame(gardenLoop);
  gc.onclick = e => {
    const r = gc.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; plant(x, y + 40); const p = plants.reduce((a, b) => a.born > b.born ? a : b);
    const top = p.y - p.len; burst(e.clientX, r.top + top, { petals: 4, hearts: 3, sparks: 14, power: .55 });
    say(WHISPERS[wIndex++ % WHISPERS.length], x, top - p.size * .75 - 20); chime(); redraw();
  };
  $('#bloom').onclick = () => {
    const n = phone ? 24 : 40;
    for (let i = 0; i < n; i++) { const u = (i + rand(.1, .9)) / n; plant(u * G.w, rand(.62, .985) * G.h, Math.abs(u - .5) * 2600 + rand(0, 700)); }
    const r = gc.getBoundingClientRect();
    [0, 900, 1900].forEach((ms, i) => setTimeout(() => burst(r.left + r.width * [.5, .22, .78][i], r.top + r.height * .68, { petals: 16, hearts: 9, sparks: 34, power: 1.5, rise: 1.5 }), calm ? 0 : ms));
    say('All of it is yours.', G.w / 2, G.h * .47); chime(6); redraw();
  };
}

/* ---------- 365 reasons: a heart with one light for every day ---------- */
const hc = $('#heart365'), hx = hc.getContext('2d'), R = window.REASONS || [], KEY = 'our-2027-reasons';
const lights = (() => { // find the spacing that places exactly 365 lights inside a heart
  const inside = (x, y) => Math.pow(x * x + y * y - 1, 3) - x * x * y * y * y < 0; let best = [];
  for (let s = .17; s > .08; s -= .0005) { const a = []; for (let r = 0, y = 1.3; y > -1.1; y -= s * .866, r++) for (let x = -1.3 + (r % 2) * s / 2; x < 1.3; x += s) if (inside(x, y)) a.push([x, y]); if (a.length >= 365) { best = a; break; } }
  const cx = best.reduce((m, p) => m + p[0], 0) / best.length; best.sort((a, b) => Math.hypot(a[0] - cx, a[1] - .15) - Math.hypot(b[0] - cx, b[1] - .15));
  return best.slice(0, 365).map(([x, y]) => [400 + (x - cx) * 322, 395 - y * 312]);
})();
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
let order, given = 0;
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.order) && s.order.length === R.length && new Set(s.order).size === R.length && s.order.every(i => i in R)) { order = s.order; given = clamp(s.given | 0, 0, R.length); } } catch { /* private browsing: start fresh */ }
order ||= [...shuffle([...Array(Math.max(0, R.length - 2)).keys()]), R.length - 2, R.length - 1].filter(i => i >= 0);
const spots = [...lights.keys()].sort((a, b) => (a * 137.5 % 365) - (b * 137.5 % 365)); // lights scatter evenly
function drawHeart(pop = 0) {
  hx.clearRect(0, 0, 800, 740); const lit = given >= R.length ? 365 : given;
  spots.forEach((i, n) => { const [x, y] = lights[i]; if (n < lit) { const r = 21 + (n === lit - 1 ? pop * 62 : 0); hx.drawImage(GOLD, x - r, y - r, r * 2, r * 2); } else { hx.fillStyle = 'rgba(248,205,196,.34)'; hx.beginPath(); hx.arc(x, y, 3.6, 0, 7); hx.fill(); } });
}
const count = () => { $('#count').textContent = given === 0 ? '365 lights are waiting for you.' : given >= R.length ? 'All 365 lights are lit. The whole heart is yours.' : `${given} of ${R.length} lights are lit.`; };
drawHeart(); count();
$('#giveReason').onclick = () => {
  if (given >= R.length) { given = 0; order = [...shuffle(order.slice(0, -2)), ...order.slice(-2)]; }
  const el = $('#reason'); el.textContent = R[order[given++]]; el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); count(); chime();
  try { localStorage.setItem(KEY, JSON.stringify({ order, given })); } catch { /* fine without it */ }
  const [lx, ly] = lights[spots[given - 1]], r = hc.getBoundingClientRect();
  burst(r.left + lx / 800 * r.width, r.top + ly / 740 * r.height, { petals: 0, hearts: given >= R.length ? 40 : 2, sparks: given >= R.length ? 90 : 9, power: given >= R.length ? 2 : .4 });
  if (calm) return drawHeart(); const t0 = performance.now(), my = given;
  (function pop(now) { const t = clamp((now - t0) / 900); if (my !== given) return; drawHeart(Math.sin((1 - t) * 1.57)); if (t < 1) requestAnimationFrame(pop); })(t0);
};

/* ---------- 2026 becomes 2027 ---------- */
function yearSetup() {
  watch([$('#turn')], t => { t.classList.add('go'); setTimeout(() => { const [x, y] = from(t); if (y > -200 && y < innerHeight + 200) { burst(x, y, { petals: 14, hearts: 4, sparks: 70, power: 1.8 }); chime(6); } }, calm ? 0 : 3300); }, { threshold: .7 });
  watch($$('#moreList li'), (li, on) => li.classList.toggle('lit', on), { rootMargin: '-34% 0px -34% 0px' }, false);
}

/* ---------- The final scene ---------- */
function finalStars() {
  const c = $('#finalStars'), { x, w, h } = fit(c, 1.5), n = phone ? 170 : 420, st = Array.from({ length: n }, () => ({ x: rand(0, w), y: rand(0, h), r: Math.random() < .1 ? rand(5, 13) : rand(1.6, 4), t: rand(0, 9000), p: rand(0, 6) }));
  const t0 = performance.now() - (calm ? 2e4 : 0); let on = true; watch([c], (e, v) => { if (v && !on) { on = true; requestAnimationFrame(go); } else if (!v) on = false; }, { threshold: 0 }, false);
  function go(now) { x.clearRect(0, 0, w, h); for (const s of st) { const a = clamp((now - t0 - s.t) / 2500); if (!a) continue; x.globalAlpha = a * (.45 + .55 * Math.sin(now * .0011 + s.p) ** 2); x.drawImage(s.p > 4.5 ? GOLD : WHITE, s.x - s.r, s.y - s.r, s.r * 2, s.r * 2); } if (on && !calm) requestAnimationFrame(go); }
  requestAnimationFrame(go);
}
function playFinale() {
  finalStars(); drawRose($('#finalRose'), 0); const cues = $$('.cue'), k = calm ? .02 : 1; let t = 2600 * k;
  setTimeout(() => bloomRose($('#finalRose'), 17000), 1800 * k);
  cues.forEach(c => { const hold = (c.classList.contains('long') ? 4600 : 2100) * (calm ? .4 : 1); setTimeout(() => c.classList.add('in'), t); t += hold + 900 * k; setTimeout(() => c.classList.remove('in'), t); t += 800 * k; });
  const end = [...$$('.titles span'), $('.wish'), $('.breath'), $('#kiss')];
  end.forEach((e, i) => setTimeout(() => { e.classList.add('in'); if (i === 2) burst(...from($('#finalRose')), { petals: 34, hearts: 8, sparks: 50, power: 1.7 }); if (e.id === 'kiss') $('#ending').classList.add('done'); }, t + (i * 1300 + (i > 2 ? 900 : 0)) * k));
}
$('#kiss').onclick = e => {
  const [x, y] = from(e.currentTarget); chime(6);
  burst(x, y, { petals: 46, hearts: 60, sparks: 60, power: 2.7, rise: 2 });
  if (!calm) [350, 800].forEach((ms, i) => setTimeout(() => burst(innerWidth * (i ? .8 : .2), innerHeight * .8, { petals: 22, hearts: 26, sparks: 24, power: 2, rise: 2.4 }), ms));
  $('#secret').hidden = false; $('#secretLink').hidden = false;
};

/* ---------- The secret envelope ---------- */
$('#envelope').onclick = e => {
  $('#envWrap').classList.add('opened'); e.currentTarget.setAttribute('aria-expanded', 'true'); $('#secretNote').hidden = false; chime(6);
  burst(...from(e.currentTarget), { petals: 26, hearts: 12, sparks: 60, power: 1.5 });
  setTimeout(() => { e.target.closest('button').disabled = true; }, 900);
};

/* Redraw when the phone is rotated (but not when its address bar slides) */
let lastW = innerWidth;
addEventListener('resize', () => { F = fit(fx, 1.5); if (innerWidth === lastW && Math.abs(innerHeight - S.h) < 130) return; const old = G; lastW = innerWidth; buildSky(); if (old) { gardenBack(); plants.forEach(p => { p.x *= G.w / old.w; p.y *= G.h / old.h; }); } });
})();
