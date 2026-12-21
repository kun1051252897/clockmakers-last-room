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

export const sfx = {
  click() { tone(660, 0, 0.07, 'triangle', 0.06); },
  pickup() { tone(880, 0, 0.12, 'sine', 0.1); tone(1318, 0.08, 0.16, 'sine', 0.09); },
  unlock() { tone(392, 0, 0.14, 'square', 0.05); tone(784, 0.1, 0.22, 'triangle', 0.11); },
  denied() { tone(196, 0, 0.18, 'sawtooth', 0.05); tone(185, 0.12, 0.22, 'sawtooth', 0.05); },
  keypad() { tone(1046, 0, 0.06, 'square', 0.04); },
  chime() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.16, 0.7, 'sine', 0.1)); },
  creak() { tone(110, 0, 0.5, 'sawtooth', 0.03); tone(98, 0.18, 0.6, 'sawtooth', 0.03); },
  win() { [392, 523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.13, 0.8, 'triangle', 0.1)); },
};
