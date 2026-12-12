// Rendering for LANTERNDEEP: title and keeper select, the branching room
// map, the combat table (hand, energy, intents, piles), rewards, shop,
// campfire, events, treasure and the run summary. Pure DOM, no framework.
'use strict';

function esc(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;');
}

function render() {
  renderTopbar();
  const screen = document.getElementById('screen');
  const builders = {
    title: renderTitle,
    map: renderMapScreen,
    combat: renderCombat,
    reward: renderReward,
    shop: renderShop,
    rest: renderRest,
    event: renderEvent,
    treasure: renderTreasure,
    end: renderEnd,
  };
  screen.innerHTML = (builders[G.screen] || renderTitle)();
  renderOverlay();
  document.getElementById('stage').dataset.screen = G.screen;
  document.getElementById('stage').dataset.act = G.act || 1;
}

function renderTopbar() {
  const bar = document.getElementById('topbar');
  if (G.screen === 'title' || !G.char) {
    bar.innerHTML = '<div class="brand">🏮 LANTERNDEEP</div>' +
      '<div class="top-note">A roguelike deckbuilder below the tide</div>' +
      '<button class="chip-btn" onclick="toggleHelp()">? How to play</button>' +
      '<button class="chip-btn" onclick="toggleMute()">' + (soundOn ? '🔊 Sound' : '🔇 Muted') + '</button>';
    return;
  }
  const hpPct = Math.max(0, Math.round(G.hp / G.maxHp * 100));
  bar.innerHTML =
    '<div class="brand small">🏮 LANTERNDEEP</div>' +
    '<div class="top-stat keeper"><span class="dot" style="background:' + G.char.color + '"></span>' + G.char.name +
    ' <span class="dim">' + G.char.title + '</span></div>' +
    '<div class="top-stat hp">❤ ' + G.hp + ' / ' + G.maxHp +
    '<span class="hpbar"><span style="width:' + hpPct + '%"></span></span></div>' +
    '<div class="top-stat">🪙 ' + G.gold + ' Gold</div>' +
    '<div class="top-stat">🗂 Deck ' + G.deck.length + '</div>' +
    '<div class="top-stat">🧭 Act ' + G.act + ' · Floor ' + G.floor + '</div>' +
    '<div class="top-stat dim">Seed ' + esc(G.seed) + (G.ascension ? ' · Ascension ' + G.ascension : '') + '</div>' +
    '<button class="chip-btn" onclick="toggleDeckView()">Deck</button>' +
    '<button class="chip-btn" onclick="toggleMapView()">🗺 Map <kbd>M</kbd></button>' +
    '<button class="chip-btn" onclick="toggleHelp()">?</button>' +
    '<button class="chip-btn" onclick="toggleMute()">' + (soundOn ? '🔊' : '🔇') + '</button>';
}

function relicBarHtml() {
  if (!G.relics.length) return '';
  return '<div class="relic-bar">' + G.relics.map((id) => {
    const r = RELICS[id];
    return '<span class="relic" title="' + esc(r.name + ': ' + r.text) + '">' + r.icon +
      '<span class="relic-tip"><b>' + esc(r.name) + '</b>' + esc(r.text) + '</span></span>';
  }).join('') + '</div>';
}

function potionBarHtml(inCombat) {
  const slots = [0, 1, 2].map((i) => {
    const id = G.potions[i];
    if (!id) return '<span class="potion empty" title="Empty potion slot">·</span>';
    const p = POTIONS[id];
    const action = inCombat ? ' onclick="usePotion(' + i + ')"' : '';
    return '<button class="potion' + (G.pendingPotion === i ? ' pending' : '') + '"' + action +
      ' title="' + esc(p.name + ': ' + p.text) + '">' + p.icon + '</button>';
  }).join('');
  return '<div class="potion-bar"><span class="bar-label">Potions</span>' + slots + '</div>';
}

function renderTitle() {
  const keepers = CHARACTERS.map((ch, i) =>
    '<button class="keeper-card' + (G.selectedChar === i ? ' chosen' : '') + '" onclick="chooseChar(' + i + ')" ' +
    'style="--c1:' + ch.color + ';--c2:' + ch.color2 + '">' +
    '<div class="keeper-art">' + keeperArt(ch.shape, ch.color, ch.color2) + '</div>' +
    '<div class="keeper-name">' + ch.name + '</div>' +
    '<div class="keeper-title">' + ch.title + '</div>' +
    '<div class="keeper-hp">❤ ' + ch.hp + ' HP · ⚡ ' + ch.energy + ' Energy</div>' +
    '<p>' + ch.blurb + '</p>' +
    '<div class="keeper-passive">' + ch.passive + '</div>' +
    '<div class="keeper-relic">' + RELICS[ch.relic].icon + ' Starts with ' + RELICS[ch.relic].name + '</div>' +
    '</button>').join('');
  return '<section class="title-screen">' +
    '<div class="title-lamp">🏮</div>' +
    '<h1>LANTERN<span>DEEP</span></h1>' +
    '<p class="tagline">The lighthouse flooded from the inside. Descend three acts, build a deck ' +
    'from 69 cards, read every enemy intent, and put out the Mother of Tides.</p>' +
    '<div class="keeper-row">' + keepers + '</div>' +
    '<div class="title-controls">' +
    '<label>Ascension <button class="mini" onclick="bumpAscension(-1)">−</button>' +
    '<b id="asc-value">' + G.ascension + '</b>' +
    '<button class="mini" onclick="bumpAscension(1)">+</button></label>' +
    '<label>Seed <input id="seed-input" value="' + esc(G.seed) + '" maxlength="18"></label>' +
    '<button class="big-btn" onclick="startRun()">▼ BEGIN THE DESCENT</button>' +
    '</div>' +
    '<p class="title-foot">3 keepers · 69 cards · 27 creatures · 18 relics · 3 acts · ' +
    'Keyboard: 1–9 select card · E end turn · M map · H help</p>' +
    '</section>';
}

function mapSvgHtml(map, interactive) {
  const edges = mapEdges(map).map((e) =>
    '<line x1="' + e.from.x + '" y1="' + e.from.y + '" x2="' + e.to.x + '" y2="' + e.to.y + '"' +
    ' class="map-edge' + (e.lit ? ' lit' : '') + '"/>').join('');
  const nodes = [];
  map.floors.forEach((row) => row.forEach((node) => {
    const cls = ['map-node', node.type,
      node.visited ? 'visited' : '',
      node.available ? 'available' : '',
      G.currentNodeId === node.id ? 'current' : ''].join(' ');
    const click = interactive && node.available ? ' onclick="enterNode(\'' + node.id + '\')"' : '';
    nodes.push('<g class="' + cls + '"' + click + ' transform="translate(' + node.x + ',' + node.y + ')">' +
      '<circle r="' + (node.type === 'boss' ? 30 : 21) + '"/>' +
      '<text y="7">' + nodeIcon(node.type) + '</text>' +
      '<title>' + nodeLabel(node.type) + ' — floor ' + (node.floor + 1) + '</title></g>');
  }));
  return '<svg class="map-svg" viewBox="0 0 760 560">' + edges + nodes.join('') + '</svg>';
}

function renderMapScreen() {
  const actInfo = ACT_NAMES[G.act - 1];
  const legend = ['battle', 'elite', 'rest', 'shop', 'event', 'treasure', 'boss']
    .map((t) => '<span class="legend-item">' + nodeIcon(t) + ' ' + nodeLabel(t) + '</span>').join('');
  return '<section class="map-screen">' +
    '<div class="map-main">' +
    '<h2>' + actInfo.name + '</h2><p class="act-sub">' + actInfo.sub + '</p>' +
    mapSvgHtml(G.map, true) +
    '<div class="map-legend">' + legend + '</div>' +
    '</div>' +
    '<aside class="map-side">' +
    '<h3>Your run</h3>' +
    '<div class="side-keeper">' + keeperArt(G.char.shape, G.char.color, G.char.color2) + '</div>' +
    '<div class="side-line">❤ <b>' + G.hp + ' / ' + G.maxHp + '</b> HP</div>' +
    '<div class="side-line">🪙 <b>' + G.gold + '</b> Gold</div>' +
    '<div class="side-line">🗂 <b>' + G.deck.length + '</b> cards in deck</div>' +
    '<div class="side-line">💀 <b>' + G.stats.kills + '</b> creatures extinguished</div>' +
    relicBarHtml() + potionBarHtml(false) +
    '<p class="side-hint">Choose a glowing room. Every path ends at the ' +
    (G.act === 3 ? 'Mother of Tides.' : 'act boss — beat it to descend.') + '</p>' +
    '<button class="ghost-btn" onclick="toggleDeckView()">View deck (' + G.deck.length + ')</button>' +
    '</aside></section>';
}

function statusPipsHtml(unit) {
  const pips = [];
  if (unit.block > 0) pips.push('<span class="pip block">🛡 ' + unit.block + '</span>');
  if (unit.strength > 0) pips.push('<span class="pip str">💪 +' + unit.strength + '</span>');
  if (unit.vulnerable > 0) pips.push('<span class="pip vuln">🎯 Vuln ' + unit.vulnerable + '</span>');
  if (unit.weak > 0) pips.push('<span class="pip weak">▼ Weak ' + unit.weak + '</span>');
  if (unit.poison > 0) pips.push('<span class="pip poison">☠ Poison ' + unit.poison + '</span>');
  return pips.length ? '<div class="pips">' + pips.join('') + '</div>' : '';
}

function enemyHtml(enemy, index) {
  const c = G.combat;
  const hpPct = Math.max(0, Math.round(enemy.hp / enemy.maxHp * 100));
  const targeting = c.selected >= 0 && cardNeedsTarget(c.hand[c.selected]) || G.pendingPotion >= 0;
  const boss = enemy.def.tier === 'boss';
  return '<div class="enemy' + (boss ? ' boss' : '') + (enemy.dead ? ' dead' : '') +
    (targeting && !enemy.dead ? ' targetable' : '') + '" onclick="clickEnemy(' + index + ')">' +
    '<div class="intent intent-' + (enemy.intent ? enemy.intent.kind : 'attack') + '" title="' +
    esc(intentHint(enemy.intent)) + '">' + intentLabel(enemy.intent) + '</div>' +
    '<div class="enemy-art">' + creatureArt(enemy.def.shape, enemy.def.color, enemy.def.color2) + '</div>' +
    '<div class="enemy-name">' + esc(enemy.name) + (enemy.def.tier === 'elite' ? ' <span class="elite-tag">ELITE</span>' : '') + '</div>' +
    '<div class="enemy-hp"><span style="width:' + hpPct + '%"></span><b>' + enemy.hp + ' / ' + enemy.maxHp + '</b></div>' +
    statusPipsHtml(enemy) +
    floatersHtml(enemy.name) +
    '</div>';
}

function floatersHtml(target) {
  const now = Date.now();
  return G.combat.floaters
    .filter((f) => f.target === target && now - f.born < 1150)
    .map((f, i) => '<span class="floater ' + f.kind + '" style="--i:' + i + '">' + esc(f.text) + '</span>')
    .join('');
}

function cardHtml(instance, handIndex) {
  const def = cardDef(instance);
  const c = G.combat;
  const inHand = handIndex !== undefined && handIndex >= 0;
  const cost = inHand && c ? effectiveCost(instance) : def.cost;
  const playable = inHand && c ? canPlay(instance) : true;
  const selected = inHand && c && c.selected === handIndex;
  const keeperColor = def.keeper === 'all' ? '#8a97a5'
    : CHARACTERS.find((ch) => ch.id === def.keeper).color;
  const click = inHand ? ' onclick="selectCard(' + handIndex + ')"' : '';
  return '<div class="card rarity-' + def.rarity.toLowerCase() + ' type-' + def.type.toLowerCase() +
    (playable ? '' : ' unplayable') + (selected ? ' selected' : '') + '"' + click +
    ' style="--kc:' + keeperColor + '">' +
    '<div class="card-cost">' + (def.fx.unplayable ? '✕' : cost) + '</div>' +
    '<div class="card-name">' + esc(def.name) + '</div>' +
    '<div class="card-art">' + cardIcon(def.icon) + '</div>' +
    '<div class="card-type">' + def.type + ' · ' + def.rarity + '</div>' +
    '<div class="card-text">' + esc(def.text) + '</div>' +
    (inHand ? '<div class="card-key">' + (handIndex + 1) + '</div>' : '') +
    '</div>';
}

function renderCombat() {
  const c = G.combat;
  if (!c) return renderMapScreen();
  const energyPips = [];
  for (let i = 0; i < c.maxEnergy; i++) {
    energyPips.push('<span class="energy-pip' + (i < c.energy ? ' full' : '') + '">⚡</span>');
  }
  const playerPips = [];
  if (c.block > 0) playerPips.push('<span class="pip block">🛡 ' + c.block + ' Block</span>');
  if (c.strength > 0) playerPips.push('<span class="pip str">💪 +' + c.strength + ' Strength</span>');
  if (c.dexterity > 0) playerPips.push('<span class="pip str">🤸 +' + c.dexterity + ' Dexterity</span>');
  if (c.thorns > 0) playerPips.push('<span class="pip thorns">🌵 ' + c.thorns + ' Thorns</span>');
  if (c.regen > 0) playerPips.push('<span class="pip heal">✚ ' + c.regen + ' Regen</span>');
  if (c.weak > 0) playerPips.push('<span class="pip weak">▼ Weak ' + c.weak + '</span>');
  const hpPct = Math.max(0, Math.round(G.hp / G.maxHp * 100));
  const hint = c.busy ? 'Enemy turn…'
    : G.pendingPotion >= 0 ? 'Click an enemy to throw the potion'
    : c.selected >= 0 && cardNeedsTarget(c.hand[c.selected]) ? 'Click an enemy to strike — or click the card again to cancel'
    : 'Click a card to play it · keys 1–' + Math.min(9, c.hand.length) + ' select · E ends turn';
  return '<section class="combat-screen">' +
    '<div class="combat-top">' +
    relicBarHtml() +
    '<div class="combat-title">' + (c.tier === 'boss' ? '👑 BOSS' : c.tier === 'elite' ? '💀 ELITE' : '⚔ BATTLE') +
    ' · Act ' + G.act + ' Floor ' + G.floor + ' · Turn ' + c.turn + '</div>' +
    potionBarHtml(true) +
    '</div>' +
    '<div class="arena">' +
    '<div class="player-side">' +
    '<div class="player-art">' + keeperArt(G.char.shape, G.char.color, G.char.color2) + floatersHtml('player') + '</div>' +
    '<div class="player-name">' + G.char.name + '</div>' +
    '<div class="enemy-hp player-hp"><span style="width:' + hpPct + '%"></span><b>❤ ' + G.hp + ' / ' + G.maxHp + '</b></div>' +
    '<div class="pips">' + playerPips.join('') + '</div>' +
    '<div class="energy-box"><div class="energy-num">⚡ ' + c.energy + ' / ' + c.maxEnergy + '</div>' +
    '<div class="energy-pips">' + energyPips.join('') + '</div><div class="energy-label">ENERGY</div></div>' +
    '</div>' +
    '<div class="enemy-row">' + c.enemies.map(enemyHtml).join('') + '</div>' +
    '</div>' +
    '<div class="combat-log">' + c.log.map((l) => '<div>' + esc(l) + '</div>').join('') + '</div>' +
    '<div class="hand-row">' +
    '<div class="pile draw-pile" title="Draw pile"><div class="pile-cards">🂠</div><b>' + c.drawPile.length + '</b><span>Draw</span></div>' +
    '<div class="hand">' + c.hand.map((inst, i) => cardHtml(inst, i)).join('') + '</div>' +
    '<div class="pile-stack">' +
    '<div class="pile" title="Discard pile"><div class="pile-cards">🗑</div><b>' + c.discardPile.length + '</b><span>Discard</span></div>' +
    '<div class="pile" title="Exhaust pile"><div class="pile-cards">🔥</div><b>' + c.exhaustPile.length + '</b><span>Exhaust</span></div>' +
    '</div>' +
    '<button class="end-turn" onclick="endTurn()" ' + (c.busy ? 'disabled' : '') + '>END<br>TURN <kbd>E</kbd></button>' +
    '</div>' +
    '<div class="combat-hint">' + hint + '</div>' +
    '</section>';
}

function renderReward() {
  const r = G.reward;
  const cards = r.cards.map((inst, i) =>
    '<div class="reward-card" onclick="pickRewardCard(' + i + ')">' + cardHtml(inst) + '</div>').join('');
  return '<section class="panel-screen">' +
    '<h2>' + (r.tier === 'boss' ? '👑 BOSS EXTINGUISHED' : '⚔ VICTORY') + '</h2>' +
    '<p class="panel-sub">The stairs are quiet again. Spoils: <b>🪙 ' + r.gold + ' Gold</b>' +
    (r.relic ? ' · ' + RELICS[r.relic].icon + ' <b>' + RELICS[r.relic].name + '</b> (' + RELICS[r.relic].text + ')' : '') +
    (r.potion ? ' · ' + POTIONS[r.potion].icon + ' <b>' + POTIONS[r.potion].name + '</b>' : '') + '</p>' +
    '<h3 class="choose">Choose 1 card to add to your deck (' + G.deck.length + ' cards)</h3>' +
    '<div class="reward-row">' + cards + '</div>' +
    '<div class="reward-foot">' + relicBarHtml() + potionBarHtml(false) +
    '<span>Deck ' + G.deck.length + ' cards · ❤ ' + G.hp + ' / ' + G.maxHp + ' · 🪙 ' + G.gold + ' Gold · Act ' + G.act + ' Floor ' + G.floor + '</span></div>' +
    '<button class="ghost-btn" onclick="skipReward()">Skip — keep the deck lean</button>' +
    '</section>';
}

function shopPrice(base) {
  return hasRelic('drowned-coin') ? Math.round(base * 0.75) : base;
}

function renderShop() {
  const s = G.shop;
  const cards = s.cards.map((item, i) => {
    const price = shopPrice(item.price);
    return '<div class="shop-item' + (item.sold ? ' sold' : '') + '">' + cardHtml(item.card) +
      '<button class="buy-btn" ' + (item.sold || G.gold < price ? 'disabled' : '') +
      ' onclick="buyShopCard(' + i + ')">' + (item.sold ? 'SOLD' : '🪙 ' + price) + '</button></div>';
  }).join('');
  const relic = s.relic ? '<div class="shop-item wide' + (s.relicSold ? ' sold' : '') + '">' +
    '<div class="shop-relic">' + RELICS[s.relic].icon + '</div><b>' + RELICS[s.relic].name + '</b>' +
    '<p>' + RELICS[s.relic].text + '</p>' +
    '<button class="buy-btn" ' + (s.relicSold || G.gold < shopPrice(150) ? 'disabled' : '') +
    ' onclick="buyShopRelic()">' + (s.relicSold ? 'SOLD' : '🪙 ' + shopPrice(150)) + '</button></div>' : '';
  const potion = '<div class="shop-item wide' + (s.potionSold ? ' sold' : '') + '">' +
    '<div class="shop-relic">' + POTIONS[s.potion].icon + '</div><b>' + POTIONS[s.potion].name + '</b>' +
    '<p>' + POTIONS[s.potion].text + '</p>' +
    '<button class="buy-btn" ' + (s.potionSold || G.gold < shopPrice(50) || G.potions.length >= 3 ? 'disabled' : '') +
    ' onclick="buyShopPotion()">' + (s.potionSold ? 'SOLD' : '🪙 ' + shopPrice(50)) + '</button></div>';
  const remove = '<div class="shop-item wide' + (s.removed ? ' sold' : '') + '">' +
    '<div class="shop-relic">✂</div><b>Card Removal</b><p>The keeper burns one card from your deck.</p>' +
    '<button class="buy-btn" ' + (s.removed || G.gold < shopPrice(75) ? 'disabled' : '') +
    ' onclick="startRemoveCard()">' + (s.removed ? 'DONE' : '🪙 ' + shopPrice(75)) + '</button></div>';
  return '<section class="panel-screen shop-screen">' +
    '<h2>🛒 THE DROWNED MARKET</h2>' +
    '<p class="panel-sub">"Everything washed up, everything must go." You carry <b>🪙 ' + G.gold + ' Gold</b>.</p>' +
    '<div class="shop-row">' + cards + '</div>' +
    '<div class="shop-row small">' + relic + potion + remove + '</div>' +
    '<button class="big-btn" onclick="leaveRoom()">Leave the shop →</button>' +
    '</section>';
}

function renderRest() {
  const heal = Math.round(G.maxHp * 0.3);
  const upgradable = G.deck.filter((c) => !c.up && CARDS[c.id].type !== 'Curse');
  return '<section class="panel-screen">' +
    '<div class="panel-icon">🔥</div><h2>CAMPFIRE</h2>' +
    '<p class="panel-sub">A dry landing, a small fire, the sea holding its breath below. ' +
    'You are at <b>❤ ' + G.hp + ' / ' + G.maxHp + '</b>.</p>' +
    '<div class="choice-row">' +
    '<button class="choice-card" onclick="restHeal()"><span>🛏</span><b>Rest</b><p>Heal ' + heal + ' HP (30% of max).</p></button>' +
    '<button class="choice-card" onclick="startUpgradeCard()" ' + (upgradable.length ? '' : 'disabled') +
    '><span>🔨</span><b>Forge</b><p>Upgrade a card in your deck (' + upgradable.length + ' upgradable).</p></button>' +
    '</div></section>';
}

function renderEvent() {
  const ev = G.event;
  const choices = ev.choices.map((ch, i) =>
    '<button class="choice-card wide-choice" onclick="chooseEvent(' + i + ')"><b>' + esc(ch.label) +
    '</b><p>' + esc(ch.hint) + '</p></button>').join('');
  return '<section class="panel-screen">' +
    '<div class="panel-icon">' + ev.icon + '</div><h2>' + esc(ev.title.toUpperCase()) + '</h2>' +
    '<p class="panel-sub story">' + esc(ev.text) + '</p>' +
    '<div class="choice-col">' + choices + '</div></section>';
}

function renderTreasure() {
  const t = G.treasure;
  return '<section class="panel-screen">' +
    '<div class="panel-icon">🎁</div><h2>TREASURE</h2>' +
    '<p class="panel-sub">A chest the tide forgot. Inside: <b>🪙 ' + t.gold + ' Gold</b>' +
    (t.relic ? ' and ' + RELICS[t.relic].icon + ' <b>' + RELICS[t.relic].name + '</b> — ' + RELICS[t.relic].text : '') +
    (t.potion ? ' and ' + POTIONS[t.potion].icon + ' <b>' + POTIONS[t.potion].name + '</b>' : '') + '.</p>' +
    '<button class="big-btn" onclick="claimTreasure()">Take it all →</button></section>';
}

function renderEnd() {
  const won = G.won;
  return '<section class="panel-screen end-screen">' +
    '<div class="panel-icon">' + (won ? '🏮' : '🌊') + '</div>' +
    '<h2>' + (won ? 'THE LAMP BURNS ON' : 'THE TIDE TAKES ANOTHER') + '</h2>' +
    '<p class="panel-sub story">' + (won
      ? 'The Mother of Tides sinks, and for the first time in a hundred years the light reaches the ships. You did that, keeper.'
      : 'Your lantern gutters on floor ' + G.floor + ' of Act ' + G.act + '. The stairs keep your name, and wait for the next keeper.') + '</p>' +
    '<div class="end-stats">' +
    '<div><b>' + G.stats.kills + '</b><span>creatures extinguished</span></div>' +
    '<div><b>' + G.stats.cardsPlayed + '</b><span>cards played</span></div>' +
    '<div><b>' + G.stats.damage + '</b><span>damage dealt</span></div>' +
    '<div><b>' + G.deck.length + '</b><span>cards in final deck</span></div>' +
    '<div><b>' + G.relics.length + '</b><span>relics carried</span></div>' +
    '<div><b>' + G.gold + '</b><span>gold unspent</span></div>' +
    '</div>' +
    '<div class="end-deck">' + G.deck.map((c) => cardHtml(c)).join('') + '</div>' +
    '<button class="big-btn" onclick="backToTitle()">↺ New descent</button></section>';
}

function renderOverlay() {
  const el = document.getElementById('overlay');
  if (!G.overlay) { el.innerHTML = ''; el.className = ''; return; }
  el.className = 'open';
  if (G.overlay === 'help') {
    el.innerHTML = '<div class="overlay-card"><button class="overlay-close" onclick="closeOverlay()">✕</button>' +
      '<h2>How to keep the lamp</h2>' +
      '<p>Each turn you draw 5 cards and get <b>⚡ Energy</b> to spend. Enemies telegraph their ' +
      '<b>intent</b> above their heads — plan around it. Win battles to add cards, cross the ' +
      '<b>room map</b>, beat each act boss, and descend to the Mother of Tides.</p>' +
      '<div class="keyword-grid">' + KEYWORDS.map((k) =>
        '<div><b>' + k[0] + '</b><span>' + k[1] + '</span></div>').join('') + '</div>' +
      '<p class="keys">Keys: <kbd>1–9</kbd> select card · <kbd>E</kbd> end turn · ' +
      '<kbd>M</kbd> map · <kbd>H</kbd> help · <kbd>Esc</kbd> close</p></div>';
    return;
  }
  if (G.overlay === 'deck') {
    const sorted = G.deck.slice().sort((a, b) => CARDS[a.id].cost - CARDS[b.id].cost || a.id.localeCompare(b.id));
    el.innerHTML = '<div class="overlay-card wide"><button class="overlay-close" onclick="closeOverlay()">✕</button>' +
      '<h2>Your deck — ' + G.deck.length + ' cards</h2>' +
      '<div class="deck-grid">' + sorted.map((c) => cardHtml(c)).join('') + '</div></div>';
    return;
  }
  if (G.overlay === 'map') {
    el.innerHTML = '<div class="overlay-card wide"><button class="overlay-close" onclick="closeOverlay()">✕</button>' +
      '<h2>' + ACT_NAMES[G.act - 1].name + '</h2>' + mapSvgHtml(G.map, false) + '</div>';
    return;
  }
  if (G.overlay === 'pick-card') {
    const mode = G.pickMode;
    const title = mode === 'upgrade' ? 'Choose a card to upgrade' : 'Choose a card to remove';
    const list = G.deck.map((inst, i) => {
      const ok = mode === 'remove' || (!inst.up && CARDS[inst.id].type !== 'Curse');
      return '<div class="pick-item' + (ok ? '' : ' dimmed') + '"' +
        (ok ? ' onclick="pickDeckCard(' + i + ')"' : '') + '>' + cardHtml(inst) + '</div>';
    }).join('');
    el.innerHTML = '<div class="overlay-card wide"><button class="overlay-close" onclick="closeOverlay()">✕</button>' +
      '<h2>' + title + '</h2><div class="deck-grid">' + list + '</div></div>';
  }
}

let toastTimer = null;
function toast(text) {
  const el = document.getElementById('toast');
  el.textContent = text;
  el.className = 'show';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.className = ''; }, 2600);
}
