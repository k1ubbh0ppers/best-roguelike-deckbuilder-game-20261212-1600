// LANTERNDEEP card library: 69 original cards across three keepers and the
// shared tide pool. Every card is data; combat.js interprets the effect fields
// (dmg, hits, block, draw, energy, vulnerable, weak, poison, strength, heal,
// aoe, exhaust, retain, discard, gold, thorns, regen, frail, ritual).
'use strict';

const CHARACTERS = [
  {
    id: 'wren', name: 'WREN', title: 'The Wick-Keeper', hp: 74, energy: 3,
    color: '#ffb454', color2: '#ff7847', shape: 'wren',
    passive: 'Kindled: gain 4 Block at the start of every combat.',
    blurb: 'Trims the great lamp each dusk. Burns bright, blocks early, and turns every spark into a plan.',
    starter: ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'guard', 'kindle', 'flare'],
    relic: 'brass-key',
  },
  {
    id: 'mirel', name: 'MIREL', title: 'Captain of the Ebb', hp: 66, energy: 3,
    color: '#4fd8c8', color2: '#2b7fff', shape: 'mirel',
    passive: 'Undertow: the first Attack each turn draws 1 card.',
    blurb: 'Duels the tide itself and usually wins on points. Chains cheap cuts into long, drowning turns.',
    starter: ['cut', 'cut', 'cut', 'cut', 'guard', 'guard', 'guard', 'riptide', 'riptide', 'salt'],
    relic: 'ebb-compass',
  },
  {
    id: 'orin', name: 'ORIN', title: 'The Bellwright', hp: 82, energy: 3,
    color: '#c792ff', color2: '#7b4dff', shape: 'orin',
    passive: 'Deep Toll: Poison you apply lasts 1 extra turn of damage.',
    blurb: 'Casts bells that ring under water. Slow, patient, and absolutely certain the poison will finish it.',
    starter: ['strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'guard', 'venom', 'venom', 'toll'],
    relic: 'sunken-bell',
  },
];

// [id, name, cost, type, rarity, keeper, icon, text, effects]
const CARD_ROWS = [
  ['strike', 'Lantern Strike', 1, 'Attack', 'Starter', 'all', 'sword', 'Deal 6 damage.', { dmg: 6 }],
  ['cut', 'Ebb Cut', 0, 'Attack', 'Starter', 'mirel', 'wave', 'Deal 4 damage.', { dmg: 4 }],
  ['guard', 'Bulkhead Guard', 1, 'Skill', 'Starter', 'all', 'shield', 'Gain 5 Block.', { block: 5 }],
  ['kindle', 'Kindle', 1, 'Skill', 'Starter', 'wren', 'flame', 'Gain 6 Block. Draw 1 card.', { block: 6, draw: 1 }],
  ['flare', 'Signal Flare', 1, 'Attack', 'Starter', 'wren', 'flare', 'Deal 8 damage. Apply 1 Vulnerable.', { dmg: 8, vulnerable: 1 }],
  ['riptide', 'Riptide', 1, 'Attack', 'Starter', 'mirel', 'wave', 'Deal 5 damage. Draw 1 card.', { dmg: 5, draw: 1 }],
  ['salt', 'Salt in the Wound', 1, 'Skill', 'Starter', 'mirel', 'salt', 'Apply 2 Weak. Draw 1 card.', { weak: 2, draw: 1 }],
  ['venom', 'Harbour Venom', 1, 'Skill', 'Starter', 'orin', 'venom', 'Apply 4 Poison.', { poison: 4 }],
  ['toll', 'First Toll', 1, 'Attack', 'Starter', 'orin', 'bell', 'Deal 7 damage. Gain 3 Block.', { dmg: 7, block: 3 }],

  ['ember-jab', 'Ember Jab', 0, 'Attack', 'Common', 'wren', 'flame', 'Deal 4 damage. Draw 1 card.', { dmg: 4, draw: 1 }],
  ['oil-slick', 'Oil Slick', 1, 'Skill', 'Common', 'wren', 'oil', 'Apply 2 Weak to ALL enemies.', { weak: 2, aoe: true }],
  ['wick-trim', 'Trim the Wick', 1, 'Skill', 'Common', 'wren', 'flame', 'Gain 8 Block. Exhaust.', { block: 8, exhaust: true }],
  ['bright-idea', 'Bright Idea', 1, 'Skill', 'Common', 'wren', 'bulb', 'Draw 2 cards.', { draw: 2 }],
  ['hot-iron', 'Hot Iron', 1, 'Attack', 'Common', 'wren', 'sword', 'Deal 9 damage.', { dmg: 9 }],
  ['second-dawn', 'Second Dawn', 2, 'Skill', 'Uncommon', 'wren', 'sun', 'Heal 6 HP. Draw 1 card. Exhaust.', { heal: 6, draw: 1, exhaust: true }],
  ['furnace-heart', 'Furnace Heart', 1, 'Power', 'Uncommon', 'wren', 'flame', 'Gain 2 Strength.', { strength: 2 }],
  ['backdraft', 'Backdraft', 2, 'Attack', 'Uncommon', 'wren', 'flare', 'Deal 12 damage to ALL enemies.', { dmg: 12, aoe: true }],
  ['glass-chimney', 'Glass Chimney', 1, 'Skill', 'Uncommon', 'wren', 'shield', 'Gain 7 Block. Retain.', { block: 7, retain: true }],
  ['wildfire', 'Wildfire Wick', 2, 'Attack', 'Rare', 'wren', 'flame', 'Deal 7 damage 3 times.', { dmg: 7, hits: 3 }],
  ['sun-in-a-jar', 'Sun in a Jar', 2, 'Power', 'Rare', 'wren', 'sun', 'Gain 1 Energy each turn. Exhaust.', { ritual: 1, exhaust: true }],
  ['phoenix-oil', 'Phoenix Oil', 1, 'Skill', 'Rare', 'wren', 'oil', 'Heal 10 HP. Exhaust.', { heal: 10, exhaust: true }],

  ['crosscurrent', 'Crosscurrent', 1, 'Attack', 'Common', 'mirel', 'wave', 'Deal 6 damage. Gain 4 Block.', { dmg: 6, block: 4 }],
  ['undertow', 'Undertow Grip', 1, 'Skill', 'Common', 'mirel', 'wave', 'Apply 2 Vulnerable. Draw 1 card.', { vulnerable: 2, draw: 1 }],
  ['foam-step', 'Foam Step', 0, 'Skill', 'Common', 'mirel', 'foam', 'Gain 4 Block. Draw 1 card.', { block: 4, draw: 1 }],
  ['gull-strike', 'Gull Strike', 1, 'Attack', 'Common', 'mirel', 'gull', 'Deal 5 damage twice.', { dmg: 5, hits: 2 }],
  ['net-and-hook', 'Net and Hook', 1, 'Skill', 'Common', 'mirel', 'net', 'Apply 1 Weak and 1 Vulnerable.', { weak: 1, vulnerable: 1 }],
  ['spring-tide', 'Spring Tide', 2, 'Attack', 'Uncommon', 'mirel', 'wave', 'Deal 14 damage. Draw 1 card.', { dmg: 14, draw: 1 }],
  ['captains-orders', "Captain's Orders", 1, 'Skill', 'Uncommon', 'mirel', 'flag', 'Draw 3 cards. Discard 1 card.', { draw: 3, discard: 1 }],
  ['barnacle-coat', 'Barnacle Coat', 1, 'Power', 'Uncommon', 'mirel', 'shell', 'Gain 3 Thorns.', { thorns: 3 }],
  ['maelstrom', 'Maelstrom', 3, 'Attack', 'Rare', 'mirel', 'wave', 'Deal 10 damage to ALL enemies. Draw 2 cards.', { dmg: 10, aoe: true, draw: 2 }],
  ['perfect-ebb', 'The Perfect Ebb', 1, 'Power', 'Rare', 'mirel', 'moon', 'Gain 2 Strength and 2 Dexterity.', { strength: 2, dexterity: 2 }],
  ['drown-the-map', 'Drown the Map', 0, 'Skill', 'Uncommon', 'mirel', 'map', 'Gain 1 Energy. Exhaust.', { energy: 1, exhaust: true }],
  ['harpoon', 'Harpoon Throw', 2, 'Attack', 'Uncommon', 'mirel', 'harpoon', 'Deal 16 damage. Apply 2 Vulnerable.', { dmg: 16, vulnerable: 2 }],

  ['bell-note', 'Bell Note', 0, 'Attack', 'Common', 'orin', 'bell', 'Deal 3 damage. Apply 2 Poison.', { dmg: 3, poison: 2 }],
  ['verdigris', 'Verdigris Veil', 1, 'Skill', 'Common', 'orin', 'shield', 'Gain 6 Block. Apply 2 Poison.', { block: 6, poison: 2 }],
  ['muffled-peal', 'Muffled Peal', 1, 'Skill', 'Common', 'orin', 'bell', 'Apply 2 Weak to ALL enemies.', { weak: 2, aoe: true }],
  ['foundry-slag', 'Foundry Slag', 1, 'Attack', 'Common', 'orin', 'flame', 'Deal 8 damage. Exhaust.', { dmg: 8, exhaust: true }],
  ['resonance', 'Resonance', 1, 'Skill', 'Common', 'orin', 'bell', 'Draw 2 cards. Gain 3 Block.', { draw: 2, block: 3 }],
  ['toxic-choir', 'Toxic Choir', 2, 'Skill', 'Uncommon', 'orin', 'venom', 'Apply 5 Poison to ALL enemies.', { poison: 5, aoe: true }],
  ['iron-lung', 'Iron Lung', 1, 'Power', 'Uncommon', 'orin', 'lung', 'Gain 2 Regeneration.', { regen: 2 }],
  ['cracked-clapper', 'Cracked Clapper', 1, 'Attack', 'Uncommon', 'orin', 'bell', 'Deal 6 damage 2 times.', { dmg: 6, hits: 2 }],
  ['funeral-bell', 'Funeral Bell', 3, 'Attack', 'Rare', 'orin', 'bell', 'Deal 24 damage. Apply 3 Vulnerable.', { dmg: 24, vulnerable: 3 }],
  ['plague-resonator', 'Plague Resonator', 2, 'Power', 'Rare', 'orin', 'venom', 'At turn start, apply 2 Poison to ALL enemies.', { plague: 2 }],
  ['deep-breath', 'Deep Breath', 0, 'Skill', 'Uncommon', 'orin', 'foam', 'Gain 1 Energy. Draw 1 card. Exhaust.', { energy: 1, draw: 1, exhaust: true }],
  ['bronze-skin', 'Bronze Skin', 2, 'Power', 'Uncommon', 'orin', 'shield', 'Gain 2 Dexterity.', { dexterity: 2 }],

  ['boarding-axe', 'Boarding Axe', 1, 'Attack', 'Common', 'all', 'axe', 'Deal 10 damage. Lose 2 HP.', { dmg: 10, selfDmg: 2 }],
  ['tide-shield', 'Tide Shield', 1, 'Skill', 'Common', 'all', 'shield', 'Gain 9 Block.', { block: 9 }],
  ['lookout', 'Lookout Post', 0, 'Skill', 'Common', 'all', 'eye', 'Draw 1 card. Gain 2 Block.', { draw: 1, block: 2 }],
  ['cannonball', 'Cannonball', 2, 'Attack', 'Common', 'all', 'cannon', 'Deal 18 damage.', { dmg: 18 }],
  ['grog', 'Keeper Grog', 0, 'Skill', 'Common', 'all', 'flask', 'Heal 4 HP. Exhaust.', { heal: 4, exhaust: true }],
  ['anchor-drop', 'Anchor Drop', 2, 'Attack', 'Uncommon', 'all', 'anchor', 'Deal 13 damage. Apply 2 Weak.', { dmg: 13, weak: 2 }],
  ['storm-lantern', 'Storm Lantern', 1, 'Skill', 'Uncommon', 'all', 'lantern', 'Gain 5 Block. Draw 2 cards.', { block: 5, draw: 2 }],
  ['lucky-doubloon', 'Lucky Doubloon', 0, 'Skill', 'Uncommon', 'all', 'coin', 'Gain 25 Gold. Exhaust.', { gold: 25, exhaust: true }],
  ['sail-mend', 'Mend the Sail', 1, 'Skill', 'Uncommon', 'all', 'sail', 'Gain 11 Block. Retain.', { block: 11, retain: true }],
  ['broadside', 'Broadside', 2, 'Attack', 'Uncommon', 'all', 'cannon', 'Deal 8 damage to ALL enemies twice.', { dmg: 8, hits: 2, aoe: true }],
  ['second-wind', 'Second Wind', 1, 'Skill', 'Uncommon', 'all', 'foam', 'Gain 1 Energy. Draw 1 card.', { energy: 1, draw: 1 }],
  ['kraken-ink', 'Kraken Ink', 1, 'Skill', 'Uncommon', 'all', 'ink', 'Apply 3 Weak. Exhaust.', { weak: 3, exhaust: true }],
  ['glass-harpoon', 'Glass Harpoon', 1, 'Attack', 'Rare', 'all', 'harpoon', 'Deal 15 damage. Exhaust.', { dmg: 15, exhaust: true }],
  ['heart-of-the-reef', 'Heart of the Reef', 2, 'Power', 'Rare', 'all', 'heart', 'Gain 3 Strength.', { strength: 3 }],
  ['time-and-tide', 'Time and Tide', 0, 'Skill', 'Rare', 'all', 'moon', 'Draw 3 cards. Exhaust.', { draw: 3, exhaust: true }],
  ['leviathan-call', 'Call the Leviathan', 3, 'Attack', 'Rare', 'all', 'wave', 'Deal 30 damage.', { dmg: 30 }],
  ['pharos-beam', 'Pharos Beam', 2, 'Attack', 'Rare', 'all', 'flare', 'Deal 11 damage to ALL. Apply 1 Vulnerable to ALL.', { dmg: 11, aoe: true, vulnerable: 1 }],
  ['soul-anchor', 'Soul Anchor', 1, 'Power', 'Rare', 'all', 'anchor', 'Gain 4 Thorns and 1 Regeneration.', { thorns: 4, regen: 1 }],
  ['drowned-crown', 'Drowned Crown', 2, 'Skill', 'Rare', 'all', 'crown', 'Gain 2 Energy. Lose 3 HP. Exhaust.', { energy: 2, selfDmg: 3, exhaust: true }],
  ['cinder-dance', 'Cinder Dance', 1, 'Attack', 'Uncommon', 'wren', 'flame', 'Deal 4 damage. Gain 1 Energy.', { dmg: 4, energy: 1 }],
  ['tidal-memory', 'Tidal Memory', 1, 'Skill', 'Uncommon', 'mirel', 'moon', 'Draw 2 cards. Gain 4 Block. Retain.', { draw: 2, block: 4, retain: true }],
  ['cathedral-peal', 'Cathedral Peal', 2, 'Attack', 'Uncommon', 'orin', 'bell', 'Deal 9 damage to ALL enemies. Apply 2 Weak to ALL.', { dmg: 9, aoe: true, weak: 2 }],
  ['keepers-oath', "Keeper's Oath", 1, 'Power', 'Rare', 'all', 'lantern', 'Gain 1 Strength, 1 Dexterity and 2 Thorns.', { strength: 1, dexterity: 1, thorns: 2 }],
  ['curse-soggy', 'Soggy Regret', 0, 'Curse', 'Curse', 'all', 'ink', 'Unplayable. Clogs your hand.', { unplayable: true }],
];

const CARDS = {};
for (const row of CARD_ROWS) {
  CARDS[row[0]] = {
    id: row[0], name: row[1], cost: row[2], type: row[3], rarity: row[4],
    keeper: row[5], icon: row[6], text: row[7], fx: row[8],
  };
}

function cardDef(instance) {
  const base = CARDS[instance.id];
  if (!instance.up) return base;
  const fx = Object.assign({}, base.fx);
  if (fx.dmg) fx.dmg += 3;
  if (fx.block) fx.block += 3;
  if (fx.poison) fx.poison += 2;
  if (fx.heal) fx.heal += 3;
  if (fx.draw && base.cost >= 1) fx.draw += 1;
  if (fx.vulnerable) fx.vulnerable += 1;
  if (fx.weak) fx.weak += 1;
  if (fx.strength) fx.strength += 1;
  return Object.assign({}, base, {
    name: base.name + '+', fx,
    text: upgradedText(base, fx),
  });
}

function upgradedText(base, fx) {
  const parts = [];
  if (fx.dmg) parts.push('Deal ' + fx.dmg + ' damage' + (fx.hits ? ' ' + fx.hits + ' times' : '') + (fx.aoe ? ' to ALL enemies' : '') + '.');
  if (fx.block) parts.push('Gain ' + fx.block + ' Block.');
  if (fx.poison) parts.push('Apply ' + fx.poison + ' Poison' + (fx.aoe && !fx.dmg ? ' to ALL enemies' : '') + '.');
  if (fx.vulnerable) parts.push('Apply ' + fx.vulnerable + ' Vulnerable' + (fx.aoe ? ' to ALL' : '') + '.');
  if (fx.weak) parts.push('Apply ' + fx.weak + ' Weak' + (fx.aoe ? ' to ALL enemies' : '') + '.');
  if (fx.strength) parts.push('Gain ' + fx.strength + ' Strength.');
  if (fx.dexterity) parts.push('Gain ' + fx.dexterity + ' Dexterity.');
  if (fx.thorns) parts.push('Gain ' + fx.thorns + ' Thorns.');
  if (fx.regen) parts.push('Gain ' + fx.regen + ' Regeneration.');
  if (fx.heal) parts.push('Heal ' + fx.heal + ' HP.');
  if (fx.energy) parts.push('Gain ' + fx.energy + ' Energy.');
  if (fx.draw) parts.push('Draw ' + fx.draw + ' card' + (fx.draw > 1 ? 's' : '') + '.');
  if (fx.discard) parts.push('Discard ' + fx.discard + ' card.');
  if (fx.gold) parts.push('Gain ' + fx.gold + ' Gold.');
  if (fx.selfDmg) parts.push('Lose ' + fx.selfDmg + ' HP.');
  if (fx.retain) parts.push('Retain.');
  if (fx.exhaust) parts.push('Exhaust.');
  return parts.join(' ') || base.text;
}

function rewardPool(keeperId) {
  return CARD_ROWS
    .map((r) => CARDS[r[0]])
    .filter((c) => (c.keeper === keeperId || c.keeper === 'all') && c.rarity !== 'Starter' && c.rarity !== 'Curse');
}

function rollRewardCards(keeperId, count) {
  const pool = rewardPool(keeperId);
  const picked = [];
  const seen = new Set();
  let guard = 0;
  while (picked.length < count && guard++ < 200) {
    const roll = rng();
    const rarity = roll < 0.55 ? 'Common' : roll < 0.88 ? 'Uncommon' : 'Rare';
    const tier = pool.filter((c) => c.rarity === rarity && !seen.has(c.id));
    if (!tier.length) continue;
    const card = tier[Math.floor(rng() * tier.length)];
    seen.add(card.id);
    picked.push({ id: card.id, up: false });
  }
  return picked;
}

const KEYWORDS = [
  ['Vulnerable', 'takes 50% more damage from Attacks'],
  ['Weak', 'deals 25% less damage'],
  ['Poison', 'loses HP each turn, then Poison drops by 1'],
  ['Block', 'absorbs damage; clears at your turn start'],
  ['Strength', '+1 damage per Attack hit'],
  ['Dexterity', '+1 Block from cards'],
  ['Exhaust', 'removed for the rest of the combat'],
  ['Retain', 'stays in hand at end of turn'],
  ['Thorns', 'attackers take damage back'],
  ['Regeneration', 'heals HP each turn'],
];
