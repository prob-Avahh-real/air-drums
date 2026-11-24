import { PADS, KITS } from './kits.js';
import { AudioEngine } from './audio-engine.js';
import { WearableInput } from './wearable-input.js';

const $ = (id) => document.getElementById(id);

const audio = new AudioEngine();
const state = {
  kitIndex: 0,
  padIndex: 0,
  muted: false,
};

function currentKit() {
  return KITS[state.kitIndex];
}

function currentPad() {
  return PADS[state.padIndex];
}

function wrap(i, n) {
  return ((i % n) + n) % n;
}

function showToast(msg) {
  const el = $('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('show'), 1200);
}

function haptic(ms = 14) {
  try {
    if (navigator.vibrate) navigator.vibrate(ms);
  } catch {
    /* ignore */
  }
}

function applyKitTheme() {
  const kit = currentKit();
  document.documentElement.style.setProperty('--kit', kit.color);
  audio.setProfile(kit.profile);
}

function render() {
  const kit = currentKit();
  const pad = currentPad();
  applyKitTheme();

  $('kit-name').textContent = kit.label;
  $('pad-name').textContent = pad.label;
  $('pad-hint').textContent = `${pad.short} · ${state.padIndex + 1} / ${PADS.length}`;

  const grid = $('pad-grid');
  grid.innerHTML = PADS.map(
    (p, i) => `
    <button type="button" class="pad-btn ${i === state.padIndex ? 'active' : ''}" data-i="${i}" data-id="${p.id}">
      <span class="pad-short">${p.short}</span>
      <span class="pad-label">${p.label}</span>
    </button>`
  ).join('');

  const kits = $('kit-tabs');
  kits.innerHTML = KITS.map(
    (k, i) => `
    <button type="button" class="kit-tab ${i === state.kitIndex ? 'active' : ''}" data-i="${i}">
      ${k.label}
    </button>`
  ).join('');

  $('mute-btn').classList.toggle('on', state.muted);
  $('mute-btn').textContent = state.muted ? '已静音' : '静音';

  const visual = $('drum-visual');
  visual.dataset.pad = pad.id;
  visual.classList.remove('hit');
}

async function playHit(padId, detail = {}) {
  await audio.ensure();
  await audio.hit(padId, detail);
  haptic(padId === 'kick' ? 22 : 12);

  const visual = $('drum-visual');
  visual.classList.remove('hit');
  void visual.offsetWidth;
  visual.classList.add('hit');
  visual.dataset.pad = padId;
  $('ripple').classList.remove('go');
  void $('ripple').offsetWidth;
  $('ripple').classList.add('go');

  const pad = PADS.find((p) => p.id === padId);
  showToast(`🥁 ${pad ? pad.label : padId}`);

  // Flash matching pad button
  const btn = document.querySelector(`.pad-btn[data-id="${padId}"]`);
  if (btn) {
    btn.classList.add('flash');
    setTimeout(() => btn.classList.remove('flash'), 180);
  }
}

function setMuted(muted) {
  state.muted = muted;
  audio.setMuted(muted);
  render();
  showToast(muted ? '已静音' : '取消静音');
}

function selectPad(i) {
  state.padIndex = wrap(i, PADS.length);
  render();
  haptic(8);
}

function selectKit(i) {
  state.kitIndex = wrap(i, KITS.length);
  render();
  showToast(`鼓组 · ${currentKit().label}`);
}

function handleGesture(gesture, detail) {
  switch (gesture) {
    case 'prev_pad':
      selectPad(state.padIndex - 1);
      break;
    case 'next_pad':
      selectPad(state.padIndex + 1);
      break;
    case 'prev_kit':
      selectKit(state.kitIndex - 1);
      break;
    case 'next_kit':
      selectKit(state.kitIndex + 1);
      break;
    case 'hit':
      playHit(currentPad().id, detail || { velocity: 0.85 });
      break;
    case 'hit_kick':
      playHit('kick', detail || { velocity: 0.95 });
      break;
    case 'hit_pad': {
      const padId = detail?.padId || currentPad().id;
      const pi = PADS.findIndex((p) => p.id === padId);
      if (pi >= 0) state.padIndex = pi;
      playHit(padId, detail || { velocity: 0.85 });
      render();
      break;
    }
    case 'toggle_mute':
      setMuted(!state.muted);
      break;
    default:
      break;
  }
}

const wearable = new WearableInput({
  onGesture: handleGesture,
  onBadge: (kind, text, active) => {
    const el = $(`${kind}-badge`);
    if (!el) return;
    el.textContent = text;
    el.classList.toggle('active', active);
  },
});

function bindUi() {
  $('pad-grid').addEventListener('click', (e) => {
    const btn = e.target.closest('.pad-btn');
    if (!btn) return;
    const i = Number(btn.dataset.i);
    selectPad(i);
    playHit(PADS[i].id, { velocity: 0.9 });
  });

  $('kit-tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('.kit-tab');
    if (!btn) return;
    selectKit(Number(btn.dataset.i));
  });

  $('hit-btn').addEventListener('click', () => {
    playHit(currentPad().id, { velocity: 0.95 });
  });

  $('kick-btn').addEventListener('click', () => {
    playHit('kick', { velocity: 1.0 });
  });

  $('mute-btn').addEventListener('click', () => setMuted(!state.muted));

  // Keyboard fallback for desktop preview
  window.addEventListener('keydown', (e) => {
    if (e.key === ' ') {
      e.preventDefault();
      playHit(currentPad().id, { velocity: 0.9 });
    } else if (e.key === 'ArrowLeft') selectPad(state.padIndex - 1);
    else if (e.key === 'ArrowRight') selectPad(state.padIndex + 1);
    else if (e.key === 'ArrowUp') selectKit(state.kitIndex - 1);
    else if (e.key === 'ArrowDown') selectKit(state.kitIndex + 1);
    else if (e.key === 'k' || e.key === 'K') playHit('kick', { velocity: 1.0 });
    else if (e.key === 'm' || e.key === 'M') setMuted(!state.muted);
    else if (e.key >= '1' && e.key <= '6') {
      const i = Number(e.key) - 1;
      selectPad(i);
      playHit(PADS[i].id, { velocity: 0.9 });
    }
  });
}

render();
bindUi();
wearable.setupRing();
wearable.setupCane();

document.body.addEventListener(
  'pointerdown',
  () => {
    audio.ensure();
  },
  { once: true }
);
