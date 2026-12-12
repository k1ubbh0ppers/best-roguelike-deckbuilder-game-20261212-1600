// LANTERNDEEP relics, potions, shop stock and event rooms. Relic effects are
// checked by id in combat.js and main.js so each one changes how a run plays.
'use strict';

const RELIC_ROWS = [
  ['brass-key', 'Brass Wick-Key', '🗝', 'Start each combat with 4 Block.'],
  ['ebb-compass', 'Ebb Compass', '🧭', 'First Attack each turn draws 1 card.'],
  ['sunken-bell', 'Sunken Bell', '🔔', 'Your Poison ticks for +1 damage.'],
  ['copper-kettle', 'Copper Kettle', '🫖', 'Heal 6 HP after every combat.'],
  ['storm-glass', 'Storm Glass', '🌦', 'Start each combat with 1 Strength.'],
  ['tide-pearl', 'Tide Pearl', '🦪', 'Gain 15 Gold after every elite.'],
  ['keeper-lantern', "Keeper's Lantern", '🏮', 'Draw 1 extra card on turn 1.'],
  ['iron-anchor', 'Pocket Anchor', '⚓', 'Start each combat with 8 Block.'],
  ['gull-feather', 'Gull Feather', '🪶', 'Your first card each combat costs 0.'],
  ['salt-heart', 'Salt Heart', '🧂', 'Gain +12 Max HP.'],
  ['mirror-shard', 'Mirror Shard', '🪞', 'Start each combat with 3 Thorns.'],
  ['drowned-coin', 'Drowned Coin', '🪙', 'Shop prices are 25% cheaper.'],
  ['pharos-lens', 'Pharos Lens', '🔭', 'Card rewards offer 4 choices.'],
  ['ember-egg', 'Ember Egg', '🥚', 'Cards you gain are upgraded.'],
  ['whale-song', 'Whale Song Shell', '🐚', 'Start each combat with 1 Regeneration.'],
  ['captain-hat', "Captain's Hat", '🎩', 'Gain 1 extra Energy on turn 1.'],
  ['void-inkwell', 'Void Inkwell', '🖋', 'Every 3rd Attack deals double damage.'],
  ['mother-pearl', 'Mother Pearl', '🌕', 'Gain 1 Strength and 1 Dexterity each combat.'],
];

const RELICS = {};
for (const row of RELIC_ROWS) RELICS[row[0]] = { id: row[0], name: row[1], icon: row[2], text: row[3] };

function rollRelic(owned) {
  const pool = RELIC_ROWS.map((r) => RELICS[r[0]]).filter((r) => !owned.includes(r.id));
  if (!pool.length) return null;
  return pool[Math.floor(rng() * pool.length)];
}

const POTION_ROWS = [
  ['fire-potion', 'Ember Flask', '🧪', 'Deal 20 damage to an enemy.', { dmg: 20 }],
  ['block-potion', 'Brine Shield', '🫧', 'Gain 12 Block.', { block: 12 }],
  ['energy-potion', 'Lightning in a Bottle', '⚡', 'Gain 2 Energy.', { energy: 2 }],
  ['heal-potion', 'Keeper Tonic', '🍶', 'Heal 12 HP.', { heal: 12 }],
  ['poison-potion', 'Venom Vial', '☠', 'Apply 8 Poison to an enemy.', { poison: 8 }],
  ['strength-potion', 'Whalebone Brew', '🦴', 'Gain 2 Strength.', { strength: 2 }],
];

const POTIONS = {};
for (const row of POTION_ROWS) POTIONS[row[0]] = { id: row[0], name: row[1], icon: row[2], text: row[3], fx: row[4] };

function rollPotion() {
  return POTION_ROWS[Math.floor(rng() * POTION_ROWS.length)][0];
}

const EVENTS = [
  {
    id: 'singing-well', icon: '🕳', title: 'The Singing Well',
    text: 'A well in the stairwell hums a tune you almost remember. Something glints far below.',
    choices: [
      { label: 'Climb down', hint: 'Lose 6 HP, gain a Relic', apply: 'well-relic' },
      { label: 'Drop a coin', hint: 'Pay 30 Gold, heal 14 HP', apply: 'well-heal' },
      { label: 'Walk away', hint: 'Nothing happens', apply: 'nothing' },
    ],
  },
  {
    id: 'ghost-ferryman', icon: '⛵', title: 'The Ghost Ferryman',
    text: 'He rows in circles on dry stone. "One fare," he says. "Cards, coin, or courage."',
    choices: [
      { label: 'Pay with a card', hint: 'Remove a card from your deck', apply: 'ferry-remove' },
      { label: 'Pay 50 Gold', hint: 'Gain a rare card', apply: 'ferry-rare' },
      { label: 'Refuse the fare', hint: 'Fight an elite!', apply: 'ferry-fight' },
    ],
  },
  {
    id: 'flooded-library', icon: '📚', title: 'The Flooded Library',
    text: 'Books float spine-up like patient fish. One of them is still dry, and still warm.',
    choices: [
      { label: 'Read the warm book', hint: 'Upgrade 2 random cards', apply: 'library-upgrade' },
      { label: 'Take the dry pages', hint: 'Gain 60 Gold', apply: 'library-gold' },
      { label: 'Leave it be', hint: 'Heal 8 HP', apply: 'library-heal' },
    ],
  },
  {
    id: 'altar-of-ebb', icon: '🌊', title: 'Altar of the Ebb',
    text: 'The altar drinks light. The tide outside pauses, politely, to watch what you do.',
    choices: [
      { label: 'Offer blood', hint: 'Lose 8 HP, gain 2 Strength relic', apply: 'altar-relic' },
      { label: 'Offer gold', hint: 'Pay 40 Gold, gain a Potion + heal 10', apply: 'altar-potion' },
      { label: 'Bow and leave', hint: 'Nothing happens', apply: 'nothing' },
    ],
  },
  {
    id: 'trapped-moth', icon: '🦋', title: 'A Trapped Lantern Moth',
    text: 'Its wings beat against a jar. It looks at you the way all small bright things do.',
    choices: [
      { label: 'Set it free', hint: 'It upgrades a card for you', apply: 'moth-upgrade' },
      { label: 'Keep the jar', hint: 'Gain a Potion', apply: 'moth-potion' },
      { label: 'Shake the jar', hint: 'Gain 35 Gold, take a Curse', apply: 'moth-curse' },
    ],
  },
];

const ACT_NAMES = [
  { act: 1, name: 'ACT I — THE LAMP ROOM', sub: 'Where the light is kept, and things gather to it.' },
  { act: 2, name: 'ACT II — THE DROWNED STAIRS', sub: 'Every step down is a step the sea already took.' },
  { act: 3, name: 'ACT III — BELOW THE TIDE', sub: 'The lamp was never for the ships. It was a warning.' },
];
