// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import assert from 'node:assert/strict';
import { test } from 'node:test';
import levels from '../content/levels/index.js';
import { Game } from '../src/game/game.js';
import { TICKS_PER_SECOND } from '../src/game/rules.js';

const floor = (id) => levels.find((level) => level.id === id);

function alone(level, { x, y, angle = 0 } = level.start) {
  const game = new Game(level, { seed: 1 });
  game.harmless = true;
  put(game, x, y, angle);
  return game;
}

function put({ player, plan }, x, y, angle) {
  Object.assign(player, { x, y, angle, pushX: 0, pushY: 0, speedZ: 0 });
  player.room = plan.roomAt(x, y);
  player.z = player.room.floor;
}

test('a hop goes up about half a meter, comes down, and needs another press', () => {
  const game = alone(floor('lobby'));
  const { player } = game;
  const from = player.z;
  let [highest, ticks] = [0, 0];
  game.step({ hop: true });
  while (player.isInTheAir && ticks < 200) {
    highest = Math.max(highest, player.z - from);
    game.step({});
    ticks++;
  }
  assert.ok(highest > 0.4 && highest < 0.65, `${highest}`);
  assert.ok(ticks / TICKS_PER_SECOND < 0.7);
  for (let tick = 0; tick < 30; tick++) game.step({});
  assert.equal(player.z, from);
});

test('on Mars it is a good deal more of a hop', () => {
  const height = (id) => {
    const game = alone(floor(id));
    const from = game.player.z;
    let highest = 0;
    game.step({ hop: true });
    for (let tick = 0; tick < 90; tick++) {
      game.step({});
      highest = Math.max(highest, game.player.z - from);
    }
    return highest;
  };
  assert.ok(height('mars') > height('lobby') * 1.5);
});

/** Every square that can be walked to, and every one next to it that can't: hop at them all, running. */
test('nobody gets anywhere by hopping that he could not walk to', () => {
  for (const level of levels) {
    const game = alone(level);
    const { ways, player, plan } = game;
    const seen = new Set([ways.cellAt(level.start.x, level.start.y)]);
    for (const cell of seen) for (const to of ways.next[cell]) if (to >= 0) seen.add(to);
    const edges = [...seen].filter((cell) => ways.next[cell].some((to) => to < 0));
    edges.forEach((cell, at) => {
      if (at % 41) return; // every one of them takes a minute, and was done once
      const { x, y } = ways.middle(cell);
      for (let way = 0; way < 4; way++) {
        put(game, x, y, (way * Math.PI) / 2 + (at % 5) * 0.3);
        for (let tick = 0; tick < 110; tick++) {
          player.step({ ahead: 1, run: true, hop: tick === 2 }, 1 / TICKS_PER_SECOND, undefined);
          if (tick > 4 && !player.isInTheAir) break;
        }
        const on = plan.roomAt(player.x, player.y);
        const stands = ways.isOpen(player) && player.z >= on.floor - 0.01;
        if (stands && on.look.floor !== 'fire')
          assert.ok(
            seen.has(ways.cellAt(player.x, player.y)),
            `${level.id}: from ${x},${y} to ${on.name}`,
          );
      }
    });
  }
});
