// Seeded randomness for LANTERNDEEP: one mulberry32 stream per run, so a
// seed typed on the title screen replays the same map, rewards and intents.
'use strict';

let rngState = 1;

function seedRng(seed) {
  let h = 2166136261;
  const text = String(seed);
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  rngState = h >>> 0 || 1;
}

function rng() {
  rngState = (rngState + 0x6d2b79f5) >>> 0;
  let t = rngState;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function rngInt(min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

function shuffleInPlace(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = list[i];
    list[i] = list[j];
    list[j] = tmp;
  }
  return list;
}

function pickOne(list) {
  return list[Math.floor(rng() * list.length)];
}

function randomSeedWord() {
  const parts = ['EMBER', 'TIDE', 'BELL', 'WICK', 'REEF', 'GULL', 'SALT', 'LAMP'];
  return pickOne(parts) + '-' + Math.floor(100 + Math.random() * 900);
}
