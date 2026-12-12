// LANTERNDEEP run flow: title, keeper select, room entry, rewards, shop,
// campfire, events, act transitions, keyboard play and screenshot staging
// (?shot=battle|map|reward|boss) used to photograph the real game.
'use strict';

const G = {
  screen: 'title',
  overlay: null,
  pickMode: null,
  selectedChar: 0,
  ascension: 0,
  seed: randomSeedWord(),
  char: null,
  hp: 0, maxHp: 0, gold: 0,
  deck: [], relics: [], potions: [],
  act: 1, floor: 0, map: null, currentNodeId: null,
  combat: null, reward: null, shop: null, event: null, treasure: null,
  pendingPotion: -1,
  won: false,
  stats: { kills: 0, cardsPlayed: 0, damage: 0 },
};

function chooseChar(index) {
  G.selectedChar = index;
  Sfx.click();
  render();
}

function bumpAscension(delta) {
  G.ascension = Math.max(0, Math.min(10, G.ascension + delta));
  Sfx.click();
  render();
}

function startRun() {
  const input = document.getElementById('seed-input');
  if (input && input.value.trim()) G.seed = input.value.trim().toUpperCase();
  seedRng(G.seed);
  const ch = CHARACTERS[G.selectedChar];
  G.char = ch;
  G.maxHp = ch.hp;
  G.hp = ch.hp;
  G.gold = 99;
  G.deck = ch.starter.map((id) => ({ id, up: false }));
  G.relics = [ch.relic];
  G.potions = [rollPotion()];
  G.act = 1;
  G.floor = 0;
  G.currentNodeId = null;
  G.combat = null;
  G.won = false;
  G.stats = { kills: 0, cardsPlayed: 0, damage: 0 };
  G.map = generateActMap(1);
  G.screen = 'map';
  Sfx.bell();
  toast('Act I — choose your first room, ' + ch.name + '.');
  render();
}

function enterNode(id) {
  const node = findNode(G.map, id);
  if (!node || !node.available) return;
  markVisited(G.map, node);
  G.currentNodeId = id;
  G.floor = node.floor + 1;
  Sfx.click();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(rollEncounter(G.act, node.type, G.floor), node.type);
  } else if (node.type === 'shop') {
    openShop();
  } else if (node.type === 'rest') {
    G.screen = 'rest';
    render();
  } else if (node.type === 'event') {
    G.event = pickOne(EVENTS);
    G.screen = 'event';
    render();
  } else if (node.type === 'treasure') {
    G.treasure = {
      gold: rngInt(40, 90),
      relic: rng() < 0.75 ? (rollRelic(G.relics) || {}).id : null,
      potion: rng() < 0.5 ? rollPotion() : null,
    };
    G.screen = 'treasure';
    render();
  }
}

function onCombatWon(tier) {
  if (hasRelic('copper-kettle')) G.hp = Math.min(G.maxHp, G.hp + 6);
  let gold = tier === 'boss' ? rngInt(90, 130) : tier === 'elite' ? rngInt(45, 70) : rngInt(14, 30);
  if (tier === 'elite' && hasRelic('tide-pearl')) gold += 15;
  const relic = (tier === 'elite' || tier === 'boss') ? (rollRelic(G.relics) || {}).id : null;
  const potion = rng() < 0.4 && G.potions.length < 3 ? rollPotion() : null;
  G.gold += gold;
  if (relic) gainRelic(relic);
  if (potion) G.potions.push(potion);
  G.reward = {
    tier, gold, relic, potion,
    cards: rollRewardCards(G.char.id, hasRelic('pharos-lens') ? 4 : 3),
  };
  G.screen = 'reward';
  Sfx.victory();
  render();
}

function gainRelic(id) {
  if (!id || G.relics.includes(id)) return;
  G.relics.push(id);
  if (id === 'salt-heart') { G.maxHp += 12; G.hp += 12; }
  toast('Relic gained: ' + RELICS[id].name);
}

function pickRewardCard(index) {
  const card = G.reward.cards[index];
  if (hasRelic('ember-egg')) card.up = true;
  G.deck.push(card);
  toast(cardDef(card).name + ' added to your deck.');
  Sfx.gold();
  afterReward();
}

function skipReward() {
  afterReward();
}

function afterReward() {
  const tier = G.reward.tier;
  G.reward = null;
  if (tier === 'boss') {
    if (G.act >= 3) {
      G.won = true;
      G.screen = 'end';
      Sfx.victory();
      render();
      return;
    }
    G.act += 1;
    G.floor = 0;
    G.currentNodeId = null;
    G.map = generateActMap(G.act);
    G.hp = Math.min(G.maxHp, G.hp + Math.round(G.maxHp * 0.25));
    toast(ACT_NAMES[G.act - 1].name + ' — the stairs continue down.');
    Sfx.bell();
  }
  G.screen = 'map';
  render();
}

function onRunLost() {
  G.won = false;
  G.combat = null;
  G.screen = 'end';
  Sfx.defeat();
  render();
}

function backToTitle() {
  G.screen = 'title';
  G.char = null;
  G.seed = randomSeedWord();
  render();
}

function leaveRoom() {
  G.screen = 'map';
  Sfx.click();
  render();
}

function openShop() {
  const cards = rollRewardCards(G.char.id, 5).map((card) => ({
    card,
    price: CARDS[card.id].rarity === 'Rare' ? 175 : CARDS[card.id].rarity === 'Uncommon' ? 95 : 55,
    sold: false,
  }));
  G.shop = {
    cards,
    relic: (rollRelic(G.relics) || {}).id || null,
    relicSold: false,
    potion: rollPotion(),
    potionSold: false,
    removed: false,
  };
  G.screen = 'shop';
  Sfx.gold();
  render();
}

function buyShopCard(index) {
  const item = G.shop.cards[index];
  const price = shopPrice(item.price);
  if (item.sold || G.gold < price) return;
  G.gold -= price;
  item.sold = true;
  if (hasRelic('ember-egg')) item.card.up = true;
  G.deck.push(item.card);
  toast(cardDef(item.card).name + ' added to your deck.');
  Sfx.gold();
  render();
}

function buyShopRelic() {
  const price = shopPrice(150);
  if (G.shop.relicSold || G.gold < price) return;
  G.gold -= price;
  G.shop.relicSold = true;
  gainRelic(G.shop.relic);
  Sfx.gold();
  render();
}

function buyShopPotion() {
  const price = shopPrice(50);
  if (G.shop.potionSold || G.gold < price || G.potions.length >= 3) return;
  G.gold -= price;
  G.shop.potionSold = true;
  G.potions.push(G.shop.potion);
  Sfx.gold();
  render();
}

function startRemoveCard() {
  if (G.gold < shopPrice(75)) return;
  G.pickMode = 'remove';
  G.overlay = 'pick-card';
  render();
}

function startUpgradeCard() {
  G.pickMode = 'upgrade';
  G.overlay = 'pick-card';
  render();
}

function pickDeckCard(index) {
  const card = G.deck[index];
  if (G.pickMode === 'remove') {
    G.gold -= shopPrice(75);
    G.shop.removed = true;
    G.deck.splice(index, 1);
    toast(cardDef(card).name + ' burned away.');
  } else {
    card.up = true;
    toast(cardDef(card).name + ' forged brighter.');
    G.overlay = null;
    Sfx.buff();
    leaveRoom();
    return;
  }
  G.overlay = null;
  Sfx.gold();
  render();
}

function restHeal() {
  healPlayer(Math.round(G.maxHp * 0.3));
  leaveRoom();
}

function claimTreasure() {
  G.gold += G.treasure.gold;
  if (G.treasure.relic) gainRelic(G.treasure.relic);
  if (G.treasure.potion && G.potions.length < 3) G.potions.push(G.treasure.potion);
  Sfx.gold();
  leaveRoom();
}

function chooseEvent(index) {
  const choice = G.event.choices[index];
  const apply = choice.apply;
  if (apply === 'well-relic') {
    G.hp = Math.max(1, G.hp - 6);
    gainRelic((rollRelic(G.relics) || {}).id);
  } else if (apply === 'well-heal') {
    if (G.gold < 30) { toast('Not enough gold.'); return; }
    G.gold -= 30; healPlayer(14);
  } else if (apply === 'ferry-remove') {
    G.pickMode = 'remove';
    G.shop = { removed: false };
    G.overlay = 'pick-card';
    G.screen = 'map';
    render();
    return;
  } else if (apply === 'ferry-rare') {
    if (G.gold < 50) { toast('Not enough gold.'); return; }
    G.gold -= 50;
    const rares = rewardPool(G.char.id).filter((c) => c.rarity === 'Rare');
    const card = { id: pickOne(rares).id, up: false };
    G.deck.push(card);
    toast(cardDef(card).name + ' added to your deck.');
  } else if (apply === 'ferry-fight') {
    startCombat(rollEncounter(G.act, 'elite', G.floor), 'elite');
    return;
  } else if (apply === 'library-upgrade') {
    const pool = G.deck.filter((c) => !c.up);
    shuffleInPlace(pool).slice(0, 2).forEach((c) => { c.up = true; });
    toast('Two cards burn brighter.');
  } else if (apply === 'library-gold') {
    G.gold += 60; Sfx.gold();
  } else if (apply === 'library-heal') {
    healPlayer(8);
  } else if (apply === 'altar-relic') {
    G.hp = Math.max(1, G.hp - 8);
    gainRelic((rollRelic(G.relics) || {}).id);
  } else if (apply === 'altar-potion') {
    if (G.gold < 40) { toast('Not enough gold.'); return; }
    G.gold -= 40;
    if (G.potions.length < 3) G.potions.push(rollPotion());
    healPlayer(10);
  } else if (apply === 'moth-upgrade') {
    const pool = G.deck.filter((c) => !c.up);
    if (pool.length) pickOne(pool).up = true;
    toast('The moth circles once, and a card glows.');
  } else if (apply === 'moth-potion') {
    if (G.potions.length < 3) G.potions.push(rollPotion());
  } else if (apply === 'moth-curse') {
    G.gold += 35;
    G.deck.push({ id: 'curse-soggy', up: false });
    Sfx.gold();
  }
  leaveRoom();
}

function selectCard(index) {
  const c = G.combat;
  if (!c || c.busy) return;
  const instance = c.hand[index];
  if (!instance) return;
  if (!canPlay(instance)) {
    toast(cardDef(instance).fx.unplayable ? 'That card cannot be played.' : 'Not enough Energy.');
    return;
  }
  if (cardNeedsTarget(instance)) {
    c.selected = c.selected === index ? -1 : index;
    Sfx.click();
    render();
    return;
  }
  playCard(index, -1);
}

function clickEnemy(index) {
  const c = G.combat;
  if (!c) return;
  if (G.pendingPotion >= 0) {
    usePotion(G.pendingPotion, index);
    return;
  }
  if (c.selected >= 0) playCard(c.selected, index);
}

function toggleHelp() { G.overlay = G.overlay === 'help' ? null : 'help'; render(); }
function toggleDeckView() { if (G.char) { G.overlay = G.overlay === 'deck' ? null : 'deck'; render(); } }
function toggleMapView() { if (G.char && G.map) { G.overlay = G.overlay === 'map' ? null : 'map'; render(); } }
function closeOverlay() { G.overlay = null; render(); }
function toggleMute() { toggleSound(); render(); }

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'escape') { closeOverlay(); return; }
  if (event.target && event.target.tagName === 'INPUT') return;
  if (key === 'h') { toggleHelp(); return; }
  if (key === 'm') { toggleMapView(); return; }
  if (G.screen === 'combat' && G.combat && !G.overlay) {
    if (key === 'e') { endTurn(); return; }
    const num = parseInt(key, 10);
    if (num >= 1 && num <= 9) {
      const index = num - 1;
      if (G.combat.selected === index && cardNeedsTarget(G.combat.hand[index])) {
        const first = G.combat.enemies.findIndex((e) => !e.dead);
        if (first >= 0) playCard(index, first);
      } else {
        selectCard(index);
      }
    }
  }
  if (G.screen === 'title' && key === 'enter') startRun();
});

// Screenshot staging: builds a real mid-run state through the same code
// paths a player uses, so photographs show the genuine game.
function stageShot(name) {
  seedRng('LANTERN-7');
  G.selectedChar = 0;
  const ch = CHARACTERS[0];
  G.char = ch;
  G.maxHp = 86;
  G.hp = 63;
  G.gold = 187;
  G.ascension = 2;
  G.seed = 'LANTERN-7';
  G.deck = ['strike', 'strike', 'guard', 'guard', 'kindle', 'flare', 'ember-jab', 'hot-iron',
    'furnace-heart', 'backdraft', 'storm-lantern', 'wildfire', 'glass-chimney', 'bright-idea',
    'anchor-drop', 'second-wind', 'tide-shield', 'oil-slick'].map((id, i) => ({ id, up: i % 5 === 3 }));
  G.relics = ['brass-key', 'keeper-lantern', 'storm-glass', 'copper-kettle', 'pharos-lens'];
  G.potions = ['fire-potion', 'block-potion'];
  G.act = 2;
  G.floor = 5;
  G.stats = { kills: 14, cardsPlayed: 96, damage: 812 };
  G.map = generateActMap(2);
  // Walk a plausible path so the map shows visited and available rooms.
  let node = G.map.floors[0][1];
  for (let f = 0; f < 4; f++) {
    markVisited(G.map, node);
    G.currentNodeId = node.id;
    const nextId = node.next[Math.min(1, node.next.length - 1)];
    node = findNode(G.map, nextId);
  }
  if (name === 'map') {
    G.screen = 'map';
    render();
    return;
  }
  if (name === 'reward') {
    G.reward = {
      tier: 'elite', gold: 58, relic: 'ember-egg', potion: 'energy-potion',
      cards: [{ id: 'wildfire', up: false }, { id: 'sun-in-a-jar', up: false }, { id: 'pharos-beam', up: false }, { id: 'glass-chimney', up: true }],
    };
    G.screen = 'reward';
    render();
    return;
  }
  if (name === 'boss') {
    G.act = 3;
    G.floor = 9;
    G.hp = 41;
    G.map = generateActMap(3);
    startCombat(['mother-of-tides', 'void-angler', 'ink-squid'], 'boss');
    G.combat.enemies[1].hp = 39;
    G.combat.enemies[1].intent = { kind: 'attack', value: 15 };
    G.combat.enemies[2].hp = 27;
    G.combat.enemies[2].intent = { kind: 'curse', value: 1 };
    G.combat.enemies[2].poison = 3;
    const boss = G.combat.enemies[0];
    boss.hp = 168;
    boss.intent = { kind: 'attack', value: 18 };
    boss.vulnerable = 2;
    boss.poison = 6;
    G.combat.hand = [
      { id: 'wildfire', up: true }, { id: 'glass-chimney', up: true },
      { id: 'furnace-heart', up: false }, { id: 'backdraft', up: false },
      { id: 'second-dawn', up: false },
    ];
    G.combat.energy = 3;
    G.combat.block = 9;
    G.combat.strength = 3;
    G.combat.turn = 4;
    G.combat.log = ['MOTHER OF TIDES attacks for 18 next.', 'You play Signal Flare+.', '— Turn 4: your move. —'];
    render();
    return;
  }
  // Default: the cover battle, mid-fight against three creatures.
  startCombat(['drowned-diver', 'ink-squid', 'choir-jelly'], 'elite');
  const c = G.combat;
  c.enemies[0].hp = 31;
  c.enemies[0].intent = { kind: 'attack', value: 10 };
  c.enemies[0].vulnerable = 2;
  c.enemies[1].hp = 24;
  c.enemies[1].intent = { kind: 'debuff', value: 2 };
  c.enemies[1].poison = 4;
  c.enemies[2].hp = 38;
  c.enemies[2].intent = { kind: 'heal', value: 8 };
  c.enemies[2].block = 6;
  c.hand = [
    { id: 'wildfire', up: true }, { id: 'storm-lantern', up: false },
    { id: 'flare', up: true }, { id: 'glass-chimney', up: false },
    { id: 'backdraft', up: false },
  ];
  c.energy = 3;
  c.block = 7;
  c.strength = 2;
  c.turn = 3;
  c.selected = 0;
  c.drawPile = c.drawPile.slice(0, 7);
  c.discardPile = [{ id: 'strike', up: false }, { id: 'guard', up: false }, { id: 'kindle', up: false }, { id: 'ember-jab', up: false }];
  c.exhaustPile = [{ id: 'wick-trim', up: false }, { id: 'grog', up: false }];
  c.log = ['Ink Squid dims your lantern (Weak 1).', 'You play Furnace Heart.', '— Turn 3: your move. —'];
  render();
}

function boot() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) {
    stageShot(shot);
  } else {
    render();
  }
}

boot();
