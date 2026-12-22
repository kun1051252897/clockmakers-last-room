// audio.js — tiny synthesized sounds (WebAudio oscillators, no audio files).
// Everything is lazy and guarded: screenshots and silent browsers never break.

let ctx = null;

function ensureContext() {
  if (ctx) return ctx;
  // Never create a context before a user gesture (autoplay warnings, shot mode).
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return null;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.12) {
  const ac = ensureContext();
  if (!ac) return;
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** Filtered noise burst — metal clunks, soil, paper. */
function noise(start, dur, freq, gain = 0.08, q = 0.8) {
  const ac = ensureContext();
  if (!ac) return;
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const filter = ac.createBiquadFilter(); filter.type = 'bandpass';
  filter.frequency.value = freq; filter.Q.value = q;
  const amp = ac.createGain(); const t0 = ac.currentTime + start;
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0, 0.07, 'triangle', 0.06); },
  pickup() { tone(880, 0, 0.12, 'sine', 0.1); tone(1318, 0.08, 0.16, 'sine', 0.09); tone(1760, 0.15, 0.2, 'sine', 0.05); },
  unlock() {
    noise(0, 0.09, 2400, 0.07, 2); tone(392, 0, 0.14, 'square', 0.05);
    tone(784, 0.1, 0.24, 'triangle', 0.11); tone(1568, 0.1, 0.18, 'sine', 0.035);
  },
  bolt() { noise(0, 0.16, 420, 0.13, 1.2); tone(147, 0.02, 0.34, 'triangle', 0.12); tone(587, 0.16, 0.2, 'sine', 0.05); },
  dig() { noise(0, 0.22, 700, 0.07, 0.6); noise(0.16, 0.2, 520, 0.06, 0.6); },
  page() { noise(0, 0.28, 3200, 0.035, 0.5); },
  tick(high) { noise(0, 0.03, high ? 3400 : 2600, 0.022, 3); },
  denied() { tone(196, 0, 0.18, 'sawtooth', 0.05); tone(185, 0.12, 0.22, 'sawtooth', 0.05); },
  keypad() { tone(1046, 0, 0.06, 'square', 0.04); },
  chime() { [523, 659, 784, 1046].forEach((f, i) => { tone(f, i * 0.16, 0.85, 'sine', 0.1); tone(f * 2, i * 0.16, 0.4, 'sine', 0.028); }); },
  creak() { tone(110, 0, 0.5, 'sawtooth', 0.03); tone(98, 0.18, 0.6, 'sawtooth', 0.03); },
  win() {
    [392, 523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, i * 0.13, 0.9, 'triangle', 0.1));
    [262, 392, 523].forEach((f) => tone(f, 0.55, 1.7, 'sine', 0.045));
    noise(0.1, 0.5, 5200, 0.02, 0.4);
  },
};
