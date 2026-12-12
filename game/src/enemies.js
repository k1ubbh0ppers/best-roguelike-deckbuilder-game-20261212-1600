// LANTERNDEEP bestiary: 27 original creatures of the flooded lighthouse,
// each with a move pattern the combat engine telegraphs as an intent.
// Move kinds: attack, defend, buff, debuff, summon, curse, heal, charge.
'use strict';

// [id, name, act, tier, hp, shape, color, color2, moves]
const ENEMY_ROWS = [
  ['mop-goblin', 'Mop Goblin', 1, 'normal', 28, 'goblin', '#7ec850', '#3d7a2e', [['attack', 6], ['attack', 8], ['defend', 6]]],
  ['brine-crab', 'Brine Crab', 1, 'normal', 34, 'crab', '#ff7a59', '#b83a26', [['attack', 7], ['defend', 8], ['attack', 9]]],
  ['lantern-moth', 'Lantern Moth', 1, 'normal', 24, 'moth', '#ffd166', '#c98a2d', [['attack', 5], ['debuff', 1], ['attack', 7]]],
  ['bucket-knight', 'Bucket Knight', 1, 'normal', 40, 'knight', '#9fb4c7', '#54677d', [['attack', 8], ['defend', 10], ['attack', 6], ['buff', 2]]],
  ['jelly-warden', 'Jelly Warden', 1, 'normal', 32, 'jelly', '#ff8fd6', '#a04fd8', [['attack', 6], ['debuff', 1], ['attack', 8]]],
  ['gull-pirate', 'Gull Pirate', 1, 'normal', 30, 'gull', '#f2f4f6', '#8a97a5', [['attack', 5], ['attack', 5], ['buff', 2]]],
  ['silt-eel', 'Silt Eel', 1, 'normal', 26, 'eel', '#4fd8c8', '#1f7a6e', [['attack', 9], ['attack', 6], ['defend', 5]]],
  ['bell-rat', 'Bell Rat', 1, 'normal', 22, 'rat', '#b08968', '#6f4f37', [['attack', 4], ['attack', 4], ['summon', 1]]],
  ['tide-squire', 'Tide Squire', 1, 'elite', 62, 'knight', '#4fd8c8', '#1f5f8a', [['attack', 11], ['defend', 12], ['attack', 8], ['buff', 3]]],
  ['mother-of-moths', 'Mother of Moths', 1, 'elite', 58, 'moth', '#ffe29a', '#b8860b', [['summon', 1], ['attack', 10], ['debuff', 2]]],
  ['the-first-keeper', 'The First Keeper', 1, 'boss', 120, 'keeper', '#ffb454', '#8a4b1f', [['attack', 12], ['defend', 14], ['attack', 9], ['buff', 3], ['attack', 16]]],

  ['drowned-diver', 'Drowned Diver', 2, 'normal', 48, 'diver', '#c98a4b', '#6e4a21', [['attack', 10], ['attack', 8], ['defend', 9]]],
  ['glass-shark', 'Glass Shark', 2, 'normal', 44, 'shark', '#a8e6ff', '#3d7ea6', [['attack', 13], ['attack', 9], ['charge', 0]]],
  ['choir-jelly', 'Choir Jelly', 2, 'normal', 42, 'jelly', '#8fd6ff', '#4f6fd8', [['debuff', 2], ['attack', 9], ['heal', 8]]],
  ['anchor-golem', 'Anchor Golem', 2, 'normal', 66, 'golem', '#8a97a5', '#3f4a57', [['attack', 12], ['defend', 14], ['attack', 10]]],
  ['ink-squid', 'Ink Squid', 2, 'normal', 40, 'squid', '#7b4dff', '#3d1f8a', [['attack', 8], ['debuff', 2], ['attack', 11]]],
  ['reef-witch', 'Reef Witch', 2, 'normal', 38, 'witch', '#2ee6a8', '#147a5c', [['curse', 1], ['attack', 9], ['buff', 3]]],
  ['rust-crab', 'Rust Crab', 2, 'normal', 52, 'crab', '#d96c47', '#7a3520', [['defend', 12], ['attack', 12], ['attack', 9]]],
  ['siren-of-stairs', 'Siren of the Stairs', 2, 'elite', 84, 'siren', '#ff8fa3', '#a63d5c', [['attack', 13], ['debuff', 2], ['attack', 10], ['heal', 10]]],
  ['captain-barnacle', 'Captain Barnacle', 2, 'elite', 92, 'captain', '#e0c084', '#8a6a35', [['attack', 14], ['defend', 16], ['buff', 3], ['attack', 11]]],
  ['the-drowned-choir', 'The Drowned Choir', 2, 'boss', 165, 'choir', '#8fd6ff', '#2b3a8a', [['attack', 15], ['summon', 1], ['debuff', 2], ['attack', 12], ['heal', 14]]],

  ['void-angler', 'Void Angler', 3, 'normal', 58, 'angler', '#5c4dff', '#241a6e', [['attack', 15], ['attack', 11], ['debuff', 2]]],
  ['prism-leviathan', 'Prism Leviathan', 3, 'normal', 78, 'leviathan', '#ff8fd6', '#6e2b8a', [['attack', 16], ['defend', 16], ['attack', 13]]],
  ['clockwork-whale', 'Clockwork Whale', 3, 'normal', 84, 'whale', '#c7a24b', '#6e5518', [['charge', 0], ['attack', 20], ['defend', 14]]],
  ['starless-warden', 'Starless Warden', 3, 'elite', 118, 'warden', '#3a3f5c', '#14162b', [['attack', 18], ['buff', 4], ['attack', 14], ['debuff', 2]]],
  ['twin-lanterns', 'The Twin Lanterns', 3, 'elite', 104, 'twin', '#ffd166', '#a63d2b', [['attack', 12], ['attack', 12], ['defend', 18], ['curse', 1]]],
  ['mother-of-tides', 'MOTHER OF TIDES', 3, 'boss', 230, 'mother', '#4fd8c8', '#0f3d5c', [['attack', 18], ['summon', 1], ['attack', 14], ['buff', 4], ['debuff', 2], ['attack', 24]]],
];

const ENEMIES = {};
for (const row of ENEMY_ROWS) {
  ENEMIES[row[0]] = {
    id: row[0], name: row[1], act: row[2], tier: row[3], hp: row[4],
    shape: row[5], color: row[6], color2: row[7],
    moves: row[8].map((m) => ({ kind: m[0], value: m[1] })),
  };
}

function enemiesForAct(act, tier) {
  return ENEMY_ROWS.map((r) => ENEMIES[r[0]]).filter((e) => e.act === act && e.tier === tier);
}

function makeEnemy(id, ascension) {
  const def = ENEMIES[id];
  const hp = Math.round(def.hp * (1 + ascension * 0.06) * (0.92 + rng() * 0.16));
  return {
    id, def, name: def.name, hp, maxHp: hp, block: 0,
    vulnerable: 0, weak: 0, poison: 0, strength: 0,
    moveIndex: Math.floor(rng() * def.moves.length),
    intent: null, flash: 0, dead: false,
  };
}

function rollIntent(enemy) {
  const move = enemy.def.moves[enemy.moveIndex % enemy.def.moves.length];
  enemy.moveIndex += 1;
  let value = move.value;
  if (move.kind === 'attack') value += enemy.strength;
  enemy.intent = { kind: move.kind, value };
  return enemy.intent;
}

function intentLabel(intent) {
  if (!intent) return '?';
  switch (intent.kind) {
    case 'attack': return '⚔ ' + intent.value;
    case 'defend': return '🛡 ' + intent.value;
    case 'buff': return '⬆ +' + intent.value + ' STR';
    case 'debuff': return '▼ Weak ' + intent.value;
    case 'summon': return '✦ Summon';
    case 'curse': return '☠ Curse';
    case 'heal': return '✚ Heal ' + intent.value;
    case 'charge': return '◉ Charging…';
    default: return intent.kind;
  }
}

function intentHint(intent) {
  if (!intent) return '';
  switch (intent.kind) {
    case 'attack': return 'Will attack for ' + intent.value;
    case 'defend': return 'Will gain ' + intent.value + ' Block';
    case 'buff': return 'Will gain Strength';
    case 'debuff': return 'Will weaken you';
    case 'summon': return 'Will call a friend';
    case 'curse': return 'Will add a Curse to your deck';
    case 'heal': return 'Will heal itself';
    case 'charge': return 'Gathering strength…';
    default: return '';
  }
}

const ENCOUNTERS = {
  1: [['brine-crab'], ['mop-goblin', 'lantern-moth'], ['bucket-knight'], ['jelly-warden', 'bell-rat'], ['gull-pirate', 'gull-pirate'], ['silt-eel', 'lantern-moth']],
  2: [['drowned-diver'], ['glass-shark', 'ink-squid'], ['anchor-golem'], ['choir-jelly', 'reef-witch'], ['rust-crab', 'ink-squid']],
  3: [['void-angler', 'ink-squid'], ['prism-leviathan'], ['clockwork-whale'], ['void-angler', 'void-angler']],
};

function rollEncounter(act, tier, floor) {
  if (tier === 'boss') return [enemiesForAct(act, 'boss')[0].id];
  if (tier === 'elite') {
    const elites = enemiesForAct(act, 'elite');
    return [elites[Math.floor(rng() * elites.length)].id];
  }
  const table = ENCOUNTERS[act] || ENCOUNTERS[1];
  const pick = table[Math.floor(rng() * table.length)];
  if (floor <= 2) return [pick[0]];
  return pick.slice();
}
