// audio.js — every sound is synthesised with WebAudio: no audio files,
// nothing to download. A soft pluck for planting, a splash for watering,
// a chime for harvest, and a slow pentatonic garden melody.
let ctx = null;
let musicTimer = null;
let musicStep = 0;

const MELODY = [523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33];

function ensureCtx(muted) {
  if (muted) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, when, dur, type, vol) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(vol, when + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(when);
  osc.stop(when + dur + 0.05);
}

export function playPlant(muted) {
  const ac = ensureCtx(muted);
  if (!ac) return;
  const t = ac.currentTime;
  tone(392.0, t, 0.18, 'triangle', 0.12);
  tone(523.25, t + 0.08, 0.22, 'triangle', 0.1);
}

export function playWater(muted) {
  const ac = ensureCtx(muted);
  if (!ac) return;
  const t = ac.currentTime;
  for (let i = 0; i < 5; i += 1) {
    tone(900 - i * 120, t + i * 0.06, 0.1, 'sine', 0.07);
  }
}

export function playHarvest(muted) {
  const ac = ensureCtx(muted);
  if (!ac) return;
  const t = ac.currentTime;
  tone(659.25, t, 0.15, 'triangle', 0.12);
  tone(783.99, t + 0.09, 0.15, 'triangle', 0.12);
  tone(1046.5, t + 0.18, 0.3, 'triangle', 0.12);
}

export function playCoin(muted) {
  const ac = ensureCtx(muted);
  if (!ac) return;
  const t = ac.currentTime;
  tone(1318.5, t, 0.12, 'sine', 0.08);
  tone(1760.0, t + 0.07, 0.2, 'sine', 0.07);
}

export function playError(muted) {
  const ac = ensureCtx(muted);
  if (!ac) return;
  tone(196.0, ac.currentTime, 0.16, 'square', 0.05);
}

export function startMusic(muted) {
  if (musicTimer) return;
  musicTimer = window.setInterval(() => {
    if (muted) return;
    const ac = ensureCtx(false);
    if (!ac) return;
    const note = MELODY[musicStep % MELODY.length];
    musicStep += 1;
    tone(note, ac.currentTime, 0.9, 'sine', 0.045);
    if (musicStep % 4 === 0) tone(note / 2, ac.currentTime, 1.4, 'sine', 0.03);
  }, 620);
}

export function stopMusic() {
  if (musicTimer) {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }
}
