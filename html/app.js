const root = document.getElementById('root');
const demo = document.getElementById('demo');
const titleEl = document.getElementById('title');
const subtitleEl = document.getElementById('subtitle');

const timingEl = document.getElementById('timing');
const goodZoneEl = document.getElementById('goodZone');
const markerEl = document.getElementById('marker');
const hintSpace1 = document.getElementById('hintSpace1');

const seqEl = document.getElementById('sequence');
const seqGrid = document.getElementById('seqGrid');
const seqHint = document.getElementById('seqHint');

const typingEl = document.getElementById('typing');
const codeEl = document.getElementById('code');
const codeInput = document.getElementById('codeInput');

const patEl = document.getElementById('pattern');
const patGrid = document.getElementById('patGrid');
const patHint = document.getElementById('patHint');

const dialEl = document.getElementById('dial');
const dialNeedle = document.getElementById('dialNeedle');
const dialZone = document.getElementById('dialZone');
const hintSpace2 = document.getElementById('hintSpace2');

let state = null;
let raf = 0;
let timer = 0;
let L = {};

function show() { root.classList.remove('hidden'); }
function hide() { root.classList.add('hidden'); }
function post(name, payload) {
  if (typeof GetParentResourceName !== 'function') return;
  fetch(`https://${GetParentResourceName()}/${name}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=UTF-8' },
    body: JSON.stringify(payload || {}),
  }).catch(() => {});
}

function closeAll() {
  timingEl.classList.add('hidden');
  seqEl.classList.add('hidden');
  typingEl.classList.add('hidden');
  patEl.classList.add('hidden');
  dialEl.classList.add('hidden');
}

function finish(success) {
  cancelAnimationFrame(raf);
  raf = 0;
  clearTimeout(timer);
  timer = 0;
  post('nd_lib_finish', { success: !!success });
}

function cancel() {
  cancelAnimationFrame(raf);
  raf = 0;
  clearTimeout(timer);
  timer = 0;
  post('nd_lib_cancel', {});
}

function t(key, fallback) {
  return (L && L[key]) || fallback || key;
}

function openDemoMenu() {
  if (!demo) return;
  demo.classList.remove('hidden');
  root.classList.add('hidden');

  const btns = demo.querySelectorAll('[data-demo]');
  btns.forEach((b) => {
    b.addEventListener('click', () => {
      const type = b.getAttribute('data-demo');
      const opts = {
        timing: { timeMs: 8000, speed: 1.15, zones: 2 },
        sequence: { timeMs: 9000, length: 5 },
        typing: { timeMs: 9000, chars: 10 },
        pattern: { timeMs: 9000, size: 3 },
        dial: { timeMs: 9000, difficulty: 3 },
      }[type] || {};

      open({
        type,
        opts,
        locale: {
          global_title: 'Minigame',
          global_cancel: 'Press ESC to cancel',
          key_space: 'SPACE',
          timing_title: 'Timing',
          timing_sub: 'Hit SPACE inside the zone',
          sequence_title: 'Sequence',
          sequence_sub: 'Memorize then repeat',
          watch: 'Watch…',
          your_turn: 'Your turn',
          typing_title: 'Typing',
          typing_sub: 'Type the code fast',
          pattern_title: 'Pattern',
          pattern_sub: 'Repeat the pattern',
          dial_title: 'Dial',
          dial_sub: 'Hit SPACE in the safe arc',
        }
      });
    });
  });
}

function randInt(lo, hi) {
  return Math.floor(Math.random() * (hi - lo + 1)) + lo;
}

// --- TIMING BAR ---
function startTiming(opts) {
  timingEl.classList.remove('hidden');
  const speed = Number(opts?.speed || 1.0);
  const timeMs = Number(opts?.timeMs || 8000);
  const zones = Math.max(1, Math.min(3, Number(opts?.zones || 1)));

  titleEl.textContent = t('timing_title', 'Timing');
  subtitleEl.textContent = t('timing_sub', 'Hit SPACE inside the zone');
  if (hintSpace1) hintSpace1.textContent = t('key_space', 'SPACE');

  const zoneW = zones === 1 ? 0.22 : zones === 2 ? 0.16 : 0.12;
  const zoneX = Math.random() * (1.0 - zoneW);
  goodZoneEl.style.left = `${zoneX * 100}%`;
  goodZoneEl.style.width = `${zoneW * 100}%`;

  let x = 0.02;
  let dir = 1;
  const start = performance.now();

  function tick(now) {
    const t = (now - start) / 1000;
    const step = (0.7 + t * 0.05) * speed;
    x += dir * step * 0.012;
    if (x >= 0.98) { x = 0.98; dir = -1; }
    if (x <= 0.02) { x = 0.02; dir = 1; }
    markerEl.style.left = `${x * 100}%`;
    raf = requestAnimationFrame(tick);
  }
  raf = requestAnimationFrame(tick);

  timer = setTimeout(() => finish(false), timeMs);

  function onKey(e) {
    if (e.code === 'Space') {
      e.preventDefault();
      window.removeEventListener('keydown', onKey, true);
      const ok = x >= zoneX && x <= (zoneX + zoneW);
      finish(ok);
    }
  }
  window.addEventListener('keydown', onKey, true);
}

// --- SEQUENCE (watch then click) ---
function buildGrid(container, onClick) {
  container.innerHTML = '';
  for (let i = 0; i < 9; i++) {
    const c = document.createElement('div');
    c.className = 'cell';
    c.dataset.i = String(i);
    c.addEventListener('click', () => onClick(i, c));
    container.appendChild(c);
  }
}

function flashCell(el, cls, ms = 220) {
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), ms);
}

function startSequence(opts) {
  seqEl.classList.remove('hidden');
  titleEl.textContent = t('sequence_title', 'Sequence');
  subtitleEl.textContent = t('sequence_sub', 'Memorize then repeat');

  const len = Math.max(3, Math.min(8, Number(opts?.length || 5)));
  const timeMs = Number(opts?.timeMs || 9000);
  const seq = Array.from({ length: len }, () => randInt(0, 8));
  let pos = 0;
  let input = false;

  buildGrid(seqGrid, (i, el) => {
    if (!input) return;
    const ok = i === seq[pos];
    flashCell(el, ok ? 'ok' : 'bad', 180);
    if (!ok) return finish(false);
    pos++;
    if (pos >= seq.length) return finish(true);
  });

  const cells = [...seqGrid.querySelectorAll('.cell')];
  seqHint.textContent = t('watch', 'Watch…');

  let step = 0;
  function play() {
    if (step >= seq.length) {
      input = true;
      seqHint.textContent = t('your_turn', 'Your turn');
      timer = setTimeout(() => finish(false), timeMs);
      return;
    }
    flashCell(cells[seq[step]], 'flash', 260);
    step++;
    setTimeout(play, 420);
  }
  play();
}

// --- TYPING CODE ---
function startTyping(opts) {
  typingEl.classList.remove('hidden');
  titleEl.textContent = t('typing_title', 'Typing');
  subtitleEl.textContent = t('typing_sub', 'Type the code fast');

  const chars = Math.max(6, Math.min(14, Number(opts?.chars || 10)));
  const timeMs = Number(opts?.timeMs || 9000);
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < chars; i++) code += alphabet[randInt(0, alphabet.length - 1)];
  codeEl.textContent = code;
  codeInput.value = '';
  codeInput.focus();

  timer = setTimeout(() => finish(false), timeMs);
  function onInput() {
    const v = (codeInput.value || '').toUpperCase();
    if (v === code) {
      codeInput.removeEventListener('input', onInput);
      finish(true);
    }
  }
  codeInput.addEventListener('input', onInput);
}

// --- PATTERN (random pattern flash then repeat) ---
function startPattern(opts) {
  patEl.classList.remove('hidden');
  titleEl.textContent = t('pattern_title', 'Pattern');
  subtitleEl.textContent = t('pattern_sub', 'Repeat the pattern');

  const size = Math.max(3, Math.min(4, Number(opts?.size || 3)));
  const timeMs = Number(opts?.timeMs || 9000);
  patGrid.style.gridTemplateColumns = `repeat(${size}, 1fr)`;

  const total = size * size;
  const seqLen = Math.max(4, Math.min(8, size + 3));
  const seq = Array.from({ length: seqLen }, () => randInt(0, total - 1));
  let pos = 0;
  let input = false;

  buildGrid(patGrid, (i, el) => {
    if (!input) return;
    const ok = i === seq[pos];
    flashCell(el, ok ? 'ok' : 'bad', 160);
    if (!ok) return finish(false);
    pos++;
    if (pos >= seq.length) return finish(true);
  });

  const cells = [...patGrid.querySelectorAll('.cell')];
  patHint.textContent = t('watch', 'Watch…');
  let step = 0;
  function play() {
    if (step >= seq.length) {
      input = true;
      patHint.textContent = t('your_turn', 'Your turn');
      timer = setTimeout(() => finish(false), timeMs);
      return;
    }
    flashCell(cells[seq[step]], 'flash', 240);
    step++;
    setTimeout(play, 380);
  }
  play();
}

// --- DIAL (hit in zone) ---
function startDial(opts) {
  dialEl.classList.remove('hidden');
  titleEl.textContent = t('dial_title', 'Dial');
  subtitleEl.textContent = t('dial_sub', 'Hit SPACE in the safe arc');
  if (hintSpace2) hintSpace2.textContent = t('key_space', 'SPACE');

  const difficulty = Math.max(1, Math.min(5, Number(opts?.difficulty || 3)));
  const timeMs = Number(opts?.timeMs || 9000);
  const zoneSize = 48 - difficulty * 6; // degrees
  const zoneStart = randInt(0, 360 - zoneSize);
  dialZone.style.background = `conic-gradient(from 0deg,
    rgba(37,212,138,0) 0deg,
    rgba(37,212,138,0) ${zoneStart}deg,
    rgba(37,212,138,.35) ${zoneStart}deg,
    rgba(37,212,138,.35) ${zoneStart + zoneSize}deg,
    rgba(37,212,138,0) ${zoneStart + zoneSize}deg)`;

  let ang = 0;
  let vel = 220 + difficulty * 60; // deg/sec
  const start = performance.now();
  function tick(now) {
    const dt = (now - start) / 1000;
    ang = (dt * vel) % 360;
    dialNeedle.style.transform = `translate(-50%,-92%) rotate(${ang}deg)`;
    raf = requestAnimationFrame(tick);
  }
  raf = requestAnimationFrame(tick);
  timer = setTimeout(() => finish(false), timeMs);

  function onKey(e) {
    if (e.code === 'Space') {
      e.preventDefault();
      window.removeEventListener('keydown', onKey, true);
      const inZone = ang >= zoneStart && ang <= (zoneStart + zoneSize);
      finish(inZone);
    }
  }
  window.addEventListener('keydown', onKey, true);
}

function open(payload) {
  state = payload || {};
  L = payload?.locale || {};
  closeAll();
  show();
  if (demo) demo.classList.add('hidden');

  titleEl.textContent = t('global_title', 'Minigame');
  subtitleEl.textContent = t('global_cancel', 'Press ESC to cancel');

  const type = String(payload?.type || 'timing');
  const opts = payload?.opts || {};

  if (type === 'sequence') startSequence(opts);
  else if (type === 'typing') startTyping(opts);
  else if (type === 'pattern') startPattern(opts);
  else if (type === 'dial') startDial(opts);
  else startTiming(opts);
}

window.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.action === 'open') open(data.payload);
  if (data.action === 'close') { hide(); closeAll(); }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') cancel();
}, true);

// If opened in a normal browser (no FiveM NUI bridge), show demo menu.
if (typeof GetParentResourceName !== 'function') {
  openDemoMenu();
}

