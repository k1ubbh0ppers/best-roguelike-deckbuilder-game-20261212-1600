// Branching room map for LANTERNDEEP: each act is a ladder of floors with
// 2-4 rooms per floor, wired so every room can reach the boss at the top.
// Room types mix battles, elites, campfires, shops, mysteries and treasure.
'use strict';

const MAP_FLOORS = 8;

function generateActMap(act) {
  const floors = [];
  for (let f = 0; f < MAP_FLOORS; f++) {
    const count = f === 0 ? 3 : rngInt(2, 4);
    const row = [];
    for (let i = 0; i < count; i++) {
      row.push({
        id: act + '-' + f + '-' + i,
        act, floor: f, index: i,
        type: rollRoomType(f),
        x: 0, y: 0, next: [], visited: false, available: f === 0,
      });
    }
    floors.push(row);
  }
  // Guarantee the act has its landmarks whatever the dice said.
  floors[3][0].type = 'elite';
  floors[5][floors[5].length - 1].type = 'shop';
  floors[6][0].type = 'rest';
  floors[4][floors[4].length - 1].type = 'treasure';
  floors[2][floors[2].length - 1].type = 'event';
  floors[MAP_FLOORS - 1].forEach((n) => { if (n.type === 'elite') n.type = 'rest'; });

  const boss = {
    id: act + '-boss', act, floor: MAP_FLOORS, index: 0, type: 'boss',
    x: 0, y: 0, next: [], visited: false, available: false,
  };
  floors.push([boss]);

  for (let f = 0; f < MAP_FLOORS; f++) {
    const row = floors[f];
    const above = floors[f + 1];
    row.forEach((node, i) => {
      const span = above.length;
      const centre = Math.round((i + 0.5) / row.length * span - 0.5);
      const targets = new Set();
      targets.add(Math.max(0, Math.min(span - 1, centre)));
      if (rng() < 0.65) targets.add(Math.max(0, Math.min(span - 1, centre + (rng() < 0.5 ? -1 : 1))));
      node.next = Array.from(targets).sort((a, b) => a - b).map((j) => above[j].id);
    });
    // Every room above must be reachable from somewhere below.
    above.forEach((node, j) => {
      if (!row.some((n) => n.next.includes(node.id))) {
        const donor = row[Math.min(row.length - 1, Math.floor(j / above.length * row.length))];
        donor.next.push(node.id);
        donor.next = Array.from(new Set(donor.next));
      }
    });
  }

  layoutActMap(floors);
  return { act, floors, bossId: boss.id };
}

function rollRoomType(floor) {
  if (floor === 0) return 'battle';
  const roll = rng();
  if (floor >= 3 && roll < 0.13) return 'elite';
  if (roll < 0.62) return 'battle';
  if (roll < 0.74) return 'event';
  if (roll < 0.85) return 'rest';
  if (roll < 0.93) return 'shop';
  return 'treasure';
}

function layoutActMap(floors) {
  const width = 760;
  const height = 560;
  floors.forEach((row, f) => {
    row.forEach((node, i) => {
      const spread = row.length === 1 ? 0.5 : 0.14 + 0.72 * (i / (row.length - 1));
      node.x = Math.round(width * spread + (f % 2 ? 14 : -14));
      node.y = Math.round(height - 44 - f * ((height - 96) / MAP_FLOORS));
    });
  });
}

function findNode(map, id) {
  for (const row of map.floors) {
    for (const node of row) if (node.id === id) return node;
  }
  return null;
}

function markVisited(map, node) {
  node.visited = true;
  node.available = false;
  for (const row of map.floors) {
    for (const n of row) if (n.floor === node.floor) n.available = false;
  }
  node.next.forEach((id) => {
    const next = findNode(map, id);
    if (next) next.available = true;
  });
}

function mapEdges(map) {
  const edges = [];
  for (const row of map.floors) {
    for (const node of row) {
      node.next.forEach((id) => {
        const target = findNode(map, id);
        if (target) edges.push({ from: node, to: target, lit: node.visited && (target.available || target.visited) });
      });
    }
  }
  return edges;
}
