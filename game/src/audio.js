// Synthesised sound for LANTERNDEEP: every effect is a few WebAudio
// oscillators shaped by an envelope. No audio files, no network.
'use strict';

let audioCtx = null;
let soundOn = true;

function ensureAudio() {
  if (!soundOn) return null;
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(freq, dur, type, gain, slideTo, delay) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const t0 = ctx.currentTime + (delay || 0);
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain || 0.08, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, gain, delay) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const t0 = ctx.currentTime + (delay || 0);
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  const amp = ctx.createGain();
  amp.gain.value = gain || 0.06;
  src.connect(filter).connect(amp).connect(ctx.destination);
  src.start(t0);
}

const Sfx = {
  click() { tone(660, 0.06, 'triangle', 0.05); },
  draw() { noiseBurst(0.08, 0.03); tone(520, 0.07, 'sine', 0.03, 760); },
  playCard() { tone(440, 0.1, 'triangle', 0.06, 660); noiseBurst(0.05, 0.04); },
  attack() { noiseBurst(0.14, 0.09); tone(180, 0.16, 'sawtooth', 0.05, 70); },
  heavyHit() { noiseBurst(0.25, 0.13); tone(110, 0.3, 'sawtooth', 0.08, 45); },
  block() { tone(300, 0.12, 'square', 0.035, 220); },
  hurt() { tone(220, 0.18, 'sawtooth', 0.06, 110); },
  poison() { tone(880, 0.2, 'sine', 0.04, 440); tone(1174, 0.18, 'sine', 0.03, 587, 0.08); },
  buff() { tone(523, 0.12, 'triangle', 0.05); tone(784, 0.16, 'triangle', 0.05, null, 0.09); },
  heal() { tone(659, 0.16, 'sine', 0.05); tone(988, 0.22, 'sine', 0.04, null, 0.1); },
  gold() { tone(1318, 0.09, 'square', 0.03); tone(1760, 0.14, 'square', 0.03, null, 0.07); },
  death() { tone(392, 0.35, 'triangle', 0.07, 98); noiseBurst(0.3, 0.05, 0.05); },
  victory() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, 'triangle', 0.06, null, i * 0.13)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, 'triangle', 0.06, null, i * 0.16)); },
  bell() { tone(784, 0.7, 'sine', 0.07); tone(1174, 0.5, 'sine', 0.03); tone(1568, 0.35, 'sine', 0.02); },
  endTurn() { tone(392, 0.1, 'triangle', 0.05, 294); },
};

function toggleSound() {
  soundOn = !soundOn;
  return soundOn;
}
