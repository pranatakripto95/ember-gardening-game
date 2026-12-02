// Ember Garden — all sound is synthesized live with WebAudio. No audio files,
// no network. Music is a gentle pentatonic loop; effects are short blips.
let ctx = null;
let musicTimer = null;
let muted = false;
let musicOn = false;

function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, dur, type, vol, when = 0, slideTo = 0) {
  const c = ac(); if (!c || muted) return;
  const t0 = c.currentTime + when;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(c.destination);
  o.start(t0); o.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol, freq) {
  const c = ac(); if (!c || muted) return;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq;
  const g = c.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(c.destination);
  src.start();
}

export const sfx = {
  unlock() { ac(); },
  plant() { tone(420, 0.12, 'sine', 0.18, 0, 640); tone(840, 0.08, 'sine', 0.08, 0.05); },
  water() { noiseBurst(0.35, 0.22, 1800); tone(300, 0.25, 'sine', 0.06, 0, 180); },
  harvest() { tone(660, 0.1, 'triangle', 0.2); tone(880, 0.12, 'triangle', 0.2, 0.08); tone(1320, 0.16, 'triangle', 0.16, 0.16); },
  coin() { tone(990, 0.09, 'square', 0.08); tone(1320, 0.14, 'square', 0.08, 0.07); },
  weed() { noiseBurst(0.15, 0.18, 900); },
  pest() { tone(180, 0.2, 'sawtooth', 0.1, 0, 90); },
  error() { tone(160, 0.15, 'square', 0.1, 0, 110); },
  quest() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.16, i * 0.09)); },
  season() { [392, 523, 659].forEach((f, i) => tone(f, 0.25, 'sine', 0.14, i * 0.12)); },
  click() { tone(700, 0.05, 'sine', 0.1); },
};

const MELODY = [523, 587, 659, 784, 880, 784, 659, 587, 523, 440, 523, 659];
let step = 0;
export function startMusic() {
  if (musicOn || muted) return;
  musicOn = true;
  musicTimer = window.setInterval(() => {
    if (muted) return;
    const f = MELODY[step % MELODY.length];
    tone(f, 0.5, 'sine', 0.05);
    if (step % 4 === 0) tone(f / 2, 0.9, 'triangle', 0.035);
    step++;
  }, 420);
}
export function stopMusic() { musicOn = false; if (musicTimer) { clearInterval(musicTimer); musicTimer = null; } }
export function toggleMute() {
  muted = !muted;
  if (muted) stopMusic(); else startMusic();
  return muted;
}
export function isMuted() { return muted; }
