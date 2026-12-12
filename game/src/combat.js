// Combat engine for LANTERNDEEP: draw/discard/exhaust piles, energy, block,
// status effects (Vulnerable, Weak, Poison, Strength, Dexterity, Thorns,
// Regeneration), telegraphed enemy intents and the full turn cycle.
'use strict';

function hasRelic(id) {
  return G.relics.includes(id);
}

function startCombat(enemyIds, tier) {
  const enemies = enemyIds.map((id) => makeEnemy(id, G.ascension));
  enemies.forEach(rollIntent);
  G.combat = {
    tier,
    enemies,
    hand: [],
    drawPile: shuffleInPlace(G.deck.map((c) => ({ id: c.id, up: c.up }))),
    discardPile: [],
    exhaustPile: [],
    energy: G.char.energy,
    maxEnergy: G.char.energy,
    block: 0,
    strength: 0,
    dexterity: 0,
    thorns: 0,
    regen: 0,
    turn: 1,
    selected: -1,
    busy: false,
    attacksThisTurn: 0,
    cardsPlayed: 0,
    firstCardFree: hasRelic('gull-feather'),
    log: ['The ' + enemies.map((e) => e.name).join(' and ') + ' block the stairs!'],
    floaters: [],
  };
  if (G.char.id === 'wren' || hasRelic('brass-key')) G.combat.block += 4;
  if (hasRelic('iron-anchor')) G.combat.block += 8;
  if (hasRelic('storm-glass')) G.combat.strength += 1;
  if (hasRelic('mother-pearl')) { G.combat.strength += 1; G.combat.dexterity += 1; }
  if (hasRelic('mirror-shard')) G.combat.thorns += 3;
  if (hasRelic('whale-song')) G.combat.regen += 1;
  if (hasRelic('captain-hat')) G.combat.energy += 1;
  drawCards(5 + (hasRelic('keeper-lantern') ? 1 : 0));
  G.screen = 'combat';
  Sfx.bell();
  render();
}

function drawCards(count) {
  const c = G.combat;
  for (let i = 0; i < count; i++) {
    if (c.hand.length >= 10) return;
    if (!c.drawPile.length) {
      if (!c.discardPile.length) return;
      c.drawPile = shuffleInPlace(c.discardPile);
      c.discardPile = [];
      logCombat('Discard pile shuffled into the deck.');
    }
    c.hand.push(c.drawPile.pop());
  }
  Sfx.draw();
}

function logCombat(text) {
  G.combat.log.unshift(text);
  G.combat.log = G.combat.log.slice(0, 5);
}

function addFloater(target, text, kind) {
  G.combat.floaters.push({ target, text, kind: kind || 'dmg', born: Date.now() });
  setTimeout(() => { if (G.combat) render(); }, 1150);
}

function effectiveCost(instance) {
  const c = G.combat;
  if (c && c.firstCardFree && c.cardsPlayed === 0) return 0;
  return cardDef(instance).cost;
}

function cardNeedsTarget(instance) {
  const fx = cardDef(instance).fx;
  return Boolean((fx.dmg || fx.poison || fx.vulnerable || fx.weak) && !fx.aoe);
}

function canPlay(instance) {
  const def = cardDef(instance);
  if (def.fx.unplayable) return false;
  return effectiveCost(instance) <= G.combat.energy && !G.combat.busy;
}

function playCard(handIndex, targetIndex) {
  const c = G.combat;
  const instance = c.hand[handIndex];
  if (!instance || !canPlay(instance)) return false;
  const def = cardDef(instance);
  const fx = def.fx;
  const living = c.enemies.filter((e) => !e.dead);
  if (cardNeedsTarget(instance)) {
    const target = c.enemies[targetIndex];
    if (!target || target.dead) return false;
  }
  c.energy -= effectiveCost(instance);
  c.hand.splice(handIndex, 1);
  c.selected = -1;
  c.cardsPlayed += 1;
  G.stats.cardsPlayed += 1;
  Sfx.playCard();
  logCombat('You play ' + def.name + '.');

  const targets = fx.aoe ? living : [c.enemies[targetIndex]].filter(Boolean);
  if (fx.dmg) {
    let multiplier = 1;
    if (def.type === 'Attack') {
      c.attacksThisTurn += 1;
      if (hasRelic('void-inkwell') && G.stats.cardsPlayed % 3 === 0) multiplier = 2;
    }
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) {
      targets.forEach((enemy) => {
        let amount = (fx.dmg + c.strength) * multiplier;
        if (c.weak > 0) amount = Math.floor(amount * 0.75);
        if (enemy.vulnerable > 0) amount = Math.floor(amount * 1.5);
        damageEnemy(enemy, amount, def.name);
      });
    }
    Sfx.attack();
  }
  targets.forEach((enemy) => {
    if (enemy.dead) return;
    if (fx.vulnerable) enemy.vulnerable += fx.vulnerable;
    if (fx.weak) enemy.weak += fx.weak;
    if (fx.poison) {
      enemy.poison += fx.poison;
      addFloater(enemy.name, '☠ +' + fx.poison, 'poison');
      Sfx.poison();
    }
  });
  if (fx.block) {
    c.block += fx.block + c.dexterity;
    addFloater('player', '🛡 +' + (fx.block + c.dexterity), 'block');
    Sfx.block();
  }
  if (fx.strength) { c.strength += fx.strength; Sfx.buff(); }
  if (fx.dexterity) { c.dexterity += fx.dexterity; Sfx.buff(); }
  if (fx.thorns) c.thorns += fx.thorns;
  if (fx.regen) c.regen += fx.regen;
  if (fx.plague) c.plague = (c.plague || 0) + fx.plague;
  if (fx.ritual) { c.maxEnergy += fx.ritual; c.energy += fx.ritual; Sfx.buff(); }
  if (fx.energy) c.energy += fx.energy;
  if (fx.heal) healPlayer(fx.heal);
  if (fx.gold) { G.gold += fx.gold; Sfx.gold(); }
  if (fx.selfDmg) damagePlayer(fx.selfDmg, true);
  if (fx.draw) drawCards(fx.draw);
  if (fx.discard && c.hand.length) {
    const dropped = c.hand.splice(Math.floor(rng() * c.hand.length), 1)[0];
    c.discardPile.push(dropped);
    logCombat('Discarded ' + cardDef(dropped).name + '.');
  }
  if (def.type === 'Attack' && c.attacksThisTurn === 1 && (G.char.id === 'mirel' || hasRelic('ebb-compass'))) {
    drawCards(1);
    logCombat('Undertow: you draw a card.');
  }

  if (fx.exhaust) c.exhaustPile.push(instance);
  else c.discardPile.push(instance);

  render();
  checkCombatEnd();
  return true;
}

function damageEnemy(enemy, amount, source) {
  if (enemy.dead) return;
  let remaining = amount;
  if (enemy.block > 0) {
    const absorbed = Math.min(enemy.block, remaining);
    enemy.block -= absorbed;
    remaining -= absorbed;
  }
  enemy.hp -= remaining;
  enemy.flash = Date.now();
  G.stats.damage += remaining;
  addFloater(enemy.name, remaining > 0 ? '-' + remaining : 'Blocked', remaining > 0 ? 'dmg' : 'block');
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    enemy.dead = true;
    G.stats.kills += 1;
    logCombat(enemy.name + ' is extinguished!');
    Sfx.death();
  }
}

function damagePlayer(amount, ignoreBlock) {
  const c = G.combat;
  let remaining = amount;
  if (!ignoreBlock && c && c.block > 0) {
    const absorbed = Math.min(c.block, remaining);
    c.block -= absorbed;
    remaining -= absorbed;
  }
  if (remaining > 0) {
    G.hp -= remaining;
    addFloater('player', '-' + remaining, 'hurt');
    Sfx.hurt();
  } else if (c) {
    addFloater('player', 'Blocked', 'block');
    Sfx.block();
  }
  if (G.hp <= 0) {
    G.hp = 0;
    onRunLost();
  }
}

function healPlayer(amount) {
  G.hp = Math.min(G.maxHp, G.hp + amount);
  if (G.combat) addFloater('player', '✚ +' + amount, 'heal');
  Sfx.heal();
}

function usePotion(index, targetIndex) {
  const id = G.potions[index];
  if (!id || !G.combat || G.combat.busy) return;
  const potion = POTIONS[id];
  const fx = potion.fx;
  if ((fx.dmg || fx.poison) && (targetIndex === undefined || !G.combat.enemies[targetIndex] || G.combat.enemies[targetIndex].dead)) {
    G.pendingPotion = index;
    toast('Choose a target for ' + potion.name);
    render();
    return;
  }
  G.potions.splice(index, 1);
  G.pendingPotion = -1;
  const enemy = G.combat.enemies[targetIndex];
  if (fx.dmg && enemy) damageEnemy(enemy, fx.dmg, potion.name);
  if (fx.poison && enemy) enemy.poison += fx.poison;
  if (fx.block) G.combat.block += fx.block;
  if (fx.energy) G.combat.energy += fx.energy;
  if (fx.heal) healPlayer(fx.heal);
  if (fx.strength) G.combat.strength += fx.strength;
  logCombat('You drink ' + potion.name + '.');
  Sfx.buff();
  render();
  checkCombatEnd();
}

function endTurn() {
  const c = G.combat;
  if (!c || c.busy) return;
  c.busy = true;
  c.selected = -1;
  Sfx.endTurn();
  const kept = [];
  c.hand.forEach((instance) => {
    if (cardDef(instance).fx.retain) kept.push(instance);
    else c.discardPile.push(instance);
  });
  c.hand = kept;
  render();
  setTimeout(enemyTurn, 420);
}

function enemyTurn() {
  const c = G.combat;
  if (!c) return;
  const acting = c.enemies.filter((e) => !e.dead);
  let step = 0;
  function next() {
    if (G.hp <= 0) return;
    if (step >= acting.length) { startPlayerTurn(); return; }
    const enemy = acting[step++];
    if (!enemy.dead) resolveIntent(enemy);
    render();
    if (checkCombatEnd()) return;
    setTimeout(next, 520);
  }
  next();
}

function resolveIntent(enemy) {
  const c = G.combat;
  const intent = enemy.intent || { kind: 'attack', value: 5 };
  enemy.block = 0;
  switch (intent.kind) {
    case 'attack': {
      let amount = intent.value;
      if (enemy.weak > 0) amount = Math.floor(amount * 0.75);
      logCombat(enemy.name + ' attacks for ' + amount + '.');
      damagePlayer(amount);
      if (c.thorns > 0 && !enemy.dead) damageEnemy(enemy, c.thorns, 'Thorns');
      Sfx.attack();
      break;
    }
    case 'defend':
      enemy.block += intent.value;
      logCombat(enemy.name + ' braces behind ' + intent.value + ' Block.');
      Sfx.block();
      break;
    case 'buff':
      enemy.strength += intent.value;
      logCombat(enemy.name + ' grows stronger (+' + intent.value + ' Strength).');
      Sfx.buff();
      break;
    case 'debuff':
      c.weak = (c.weak || 0) + intent.value;
      logCombat(enemy.name + ' dims your lantern (Weak ' + intent.value + ').');
      Sfx.poison();
      break;
    case 'summon': {
      const pool = enemiesForAct(G.act, 'normal');
      const friend = makeEnemy(pickOne(pool).id, G.ascension);
      friend.hp = Math.round(friend.hp * 0.6);
      friend.maxHp = friend.hp;
      rollIntent(friend);
      c.enemies.push(friend);
      logCombat(enemy.name + ' calls a ' + friend.name + '!');
      Sfx.bell();
      break;
    }
    case 'curse':
      G.deck.push({ id: 'curse-soggy', up: false });
      c.discardPile.push({ id: 'curse-soggy', up: false });
      logCombat(enemy.name + ' slips a Soggy Regret into your deck!');
      Sfx.poison();
      break;
    case 'heal':
      enemy.hp = Math.min(enemy.maxHp, enemy.hp + intent.value);
      addFloater(enemy.name, '✚ +' + intent.value, 'heal');
      logCombat(enemy.name + ' mends itself.');
      Sfx.heal();
      break;
    case 'charge':
      enemy.strength += 4;
      logCombat(enemy.name + ' is charging something terrible…');
      Sfx.buff();
      break;
    default:
      break;
  }
  rollIntent(enemy);
}

function startPlayerTurn() {
  const c = G.combat;
  if (!c || G.hp <= 0) return;
  // Poison ticks at the start of your turn.
  c.enemies.forEach((enemy) => {
    if (!enemy.dead && enemy.poison > 0) {
      const tick = enemy.poison + (hasRelic('sunken-bell') ? 1 : 0);
      enemy.hp -= tick;
      addFloater(enemy.name, '☠ -' + tick, 'poison');
      logCombat(enemy.name + ' takes ' + tick + ' Poison damage.');
      enemy.poison = Math.max(0, enemy.poison - 1);
      if (enemy.hp <= 0) {
        enemy.hp = 0;
        enemy.dead = true;
        G.stats.kills += 1;
        Sfx.death();
      }
    }
    if (enemy.vulnerable > 0) enemy.vulnerable -= 1;
    if (enemy.weak > 0) enemy.weak -= 1;
  });
  if (c.plague) {
    c.enemies.forEach((e) => { if (!e.dead) e.poison += c.plague; });
  }
  c.turn += 1;
  c.block = 0;
  c.energy = c.maxEnergy;
  c.attacksThisTurn = 0;
  c.busy = false;
  if (c.regen > 0) healPlayer(c.regen);
  drawCards(5);
  logCombat('— Turn ' + c.turn + ': your move. —');
  render();
  checkCombatEnd();
}

function checkCombatEnd() {
  const c = G.combat;
  if (!c) return false;
  if (G.hp <= 0) return true;
  if (c.enemies.every((e) => e.dead)) {
    const tier = c.tier;
    G.combat = null;
    onCombatWon(tier);
    return true;
  }
  return false;
}
