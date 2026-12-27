// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import assert from 'node:assert/strict';
import { test } from 'node:test';
import level from '../content/levels/lobby.js';
import { Game } from '../src/game/game.js';
import { CODE, STAMP, SUPPLIES, TICKS_PER_SECOND, TOOL_NAMES, TOOLS } from '../src/game/rules.js';
import { Worker } from '../src/game/worker.js';
import { sighted } from './bots.js';

/** A game with everything in hand, and only these people in it, a few meters in front of the desk. */
function room(tool, ...people) {
  const game = new Game(level, { seed: 1 });
  const { player } = game;
  for (const name of TOOL_NAMES) player.tools.add(name);
  for (const [name, { most }] of Object.entries(SUPPLIES)) player.supplies[name] = most;
  player.tool = tool;
  put(game, 14, 6, Math.PI / 2);
  game.workers.length = 0;
  for (const [kind, ahead, aside = 0] of people)
    game.workers.push(new Worker({ kind, x: 14 + aside, y: 6 + ahead }, game));
  return game;
}

function put({ player, plan }, x, y, angle) {
  Object.assign(player, { x, y, angle });
  player.room = plan.roomAt(x, y);
  player.z = player.room.floor;
}

function run(game, seconds, keys = {}) {
  for (let tick = 0; tick < seconds * TICKS_PER_SECOND; tick++) game.step(keys);
  return game;
}

const once = (game, keys, seconds) => {
  game.step(keys);
  return run(game, seconds);
};

test('the shredder is worst up close', () => {
  const [near, far] = [2, 9].map((ahead) => {
    const game = room('shredder', ['dale', ahead]);
    const [{ patience }] = game.workers;
    game.step({ fire: true });
    return patience - game.workers[0].patience;
  });
  assert.ok(near > far * 2, `${near} at 2 meters, and ${far} at 9`);
});

test('the rope brings a small one here, and takes the demon to a post', () => {
  const game = room('rope', ['nailer', 6]);
  once(game, { fire: true }, 0.6);
  const [{ x, y }] = game.workers;
  assert.ok(Math.hypot(x - game.player.x, y - game.player.y) < 2.4);
});

test('the ledge and the island can both be reached with the rope', () => {
  for (const [place, x, y, post] of [
    ['the ledge', 15.5, 30, level.posts[0]],
    ['the island', 9.4, 38, level.posts[1]],
  ]) {
    const game = room('rope');
    game.stage = 'after';
    put(game, x, y, Math.atan2(post.y - y, post.x - x));
    once(game, { fire: true }, 1.5);
    assert.equal(game.player.room.name, place);
  }
});

test('a rope across a door trips whoever comes through it, once', () => {
  const game = room('rope', ['hauler', 7]);
  game.step({ other: true });
  assert.equal(game.tools.ropes.length, 1);
  run(game, 4);
  assert.equal(game.tools.ropes.length, 0);
});

test('a canister hurts them and only throws the demon', () => {
  const game = room('tube', ['nailer', 3]);
  const [target] = game.workers;
  const { patience } = target;
  once(game, { fire: true }, 0.4);
  assert.ok(target.patience < patience || target.mood === 'down');
  assert.equal(game.player.patience, 100);
});

test('a canister that waits, waits for the bell', () => {
  const game = room('tube');
  once(game, { other: true }, 2);
  assert.equal(game.tools.canisters.length, 1);
  once(game, { bell: true }, 0.1);
  assert.equal(game.tools.canisters.length, 0);
});

test('the extinguisher freezes, and then one knock does it', () => {
  const game = room('extinguisher', ['hauler', 2]);
  const [target] = game.workers;
  run(game, 1.2, { fire: true });
  assert.equal(target.mood, 'frozen');
  game.player.tool = 'clipboard';
  target.x = game.player.x;
  target.y = game.player.y + 1.4;
  run(game, 0.5, { fire: true });
  assert.ok(['down', 'seated'].includes(target.mood), target.mood);
});

test('the buffer goes through somebody, and the terms go through everybody', () => {
  const buffer = room('buffer', ['nailer', 1.5]);
  run(buffer, 2.5, { fire: true, forward: 1 });
  assert.ok(['down', 'seated'].includes(buffer.workers[0].mood));
  const terms = room('terms', ['nailer', 3], ['nailer', 5, 0.5], ['apprentice', 7]);
  once(terms, { fire: true }, 1.5);
  for (const one of terms.workers) assert.ok(['down', 'seated'].includes(one.mood), one.mood);
});

test('a clipboard held up at the right moment sends a nail back', () => {
  const game = room('clipboard', ['nailer', 8]);
  const seen = new Set();
  for (let tick = 0; tick < 12 * TICKS_PER_SECOND && !seen.has('turnedBack'); tick++) {
    const isComing = game.shots.some(
      ({ x, y }) => Math.hypot(x - game.player.x, y - game.player.y) < 2,
    );
    game.step({ face: true, other: isComing });
    for (const { name } of game.takeEvents()) seen.add(name);
  }
  assert.ok(seen.has('turnedBack'), [...seen].join(', '));
});

test('the whole Tax Code leaves nobody standing, and never touches the demon', () => {
  const game = room('code', ['hauler', 5], ['inspector', 9], ['apprentice', 4, 3], ['foreman', 8]);
  once(game, { fire: true }, CODE.waits - 0.5);
  assert.equal(game.tools.volumes.length, 0, 'it is very quiet first');
  game.player.patience = 100;
  run(game, 1);
  run(game, CODE.volumes * CODE.every + CODE.indexWaits + 1.5);
  assert.equal(game.tools.volumes.length, CODE.volumes + 1);
  assert.ok(game.player.hasCrackedTheDesk);
  for (const one of game.workers) assert.ok(['down', 'seated'].includes(one.mood), one.mood);
});

test('a tool with nothing in it hands over to the clipboard', () => {
  for (const tool of TOOL_NAMES.filter((name) => TOOLS[name].runsOn)) {
    const game = room(tool);
    game.player.supplies[TOOLS[tool].runsOn] = 0;
    game.step({ fire: true });
    assert.equal(game.player.tool, 'clipboard', tool);
  }
});

test('there is always a way on, even if the Tax Code lands on Dale at once', () => {
  for (const at of [2, 6, 12]) {
    const game = new Game(level, { seed: 2 });
    run(game, at);
    game.player.tools.add('code');
    game.player.supplies.code = 1;
    game.step({ tool: 'code', fire: true });
    for (let tick = 0; tick < 90 * TICKS_PER_SECOND && game.stage !== 'done'; tick++) {
      if (tick < 1200) game.player.patience = 100;
      game.step(tick < 1200 ? {} : sighted(game));
    }
    assert.equal(game.stage, 'done', `the Code at ${at} seconds`);
  }
});

test('a tool used on Dale at lunch says why nothing happens', () => {
  const game = room('clipboard', ['dale', 3]);
  [game.boss] = game.workers;
  game.dale.mood = 'seated';
  game.step({ fire: true });
  assert.ok(game.takeEvents().some(({ name }) => name === 'atLunch'));
});

test('he can look up and down, but not over backward, and turning to somebody levels his head', () => {
  const game = new Game(level);
  for (let tick = 0; tick < 120; tick++) game.step({ up: 1 });
  assert.ok(game.player.tilt > 0.4 && game.player.tilt < 0.7);
  for (let tick = 0; tick < 240; tick++) game.step({ up: -1 });
  assert.ok(game.player.tilt < -0.4 && game.player.tilt > -0.7);
  for (let tick = 0; tick < 60; tick++) game.step({ way: true });
  assert.equal(game.player.tilt, 0);
});

test('a canister goes where he looks: into the floor, or up to the ceiling', () => {
  for (const [tilt, isLower] of [
    [-0.5, true],
    [0.5, false],
  ]) {
    const game = new Game(level);
    game.player.take('tube');
    game.player.tilt = tilt;
    const from = game.tools.hand.z;
    game.step({ fire: true });
    const [canister] = game.tools.canisters;
    let last = canister.z;
    for (let tick = 0; tick < 240 && game.tools.canisters.length; tick++) {
      last = canister.z;
      game.step({});
    }
    assert.equal(game.tools.canisters.length, 0, 'it has gone off');
    assert.equal(last < from, isLower);
  }
});

test('the stamp is for whoever is frozen, on the second button, and the tank waits', () => {
  const game = room('extinguisher', ['hauler', 2]);
  const [hauler] = game.workers;
  const events = [];
  const hold = (keys, seconds) => {
    for (let tick = 0; tick < seconds * TICKS_PER_SECOND; tick++) {
      game.step(keys);
      events.push(...game.takeEvents().map(({ name }) => name));
    }
  };
  game.harmless = true;
  while (hauler.mood !== 'frozen' && game.time < 5) hold({ fire: true }, 0.05);
  assert.equal(hauler.mood, 'frozen');
  const { foam } = game.player.supplies;
  hold({ other: true }, 1.5);
  assert.ok(events.includes('shattered'));
  assert.equal(hauler.patience, 0);
  assert.equal(
    game.player.supplies.foam,
    foam,
    'the button is still down, and nothing else went off',
  );
  assert.equal(game.player.tool, 'extinguisher');
  hold({}, 0.1);
  hold({ other: true }, 0.1);
  assert.ok(game.player.supplies.foam < foam, 'and now it is the whole tank again');
});

test('the stamp has a key too: anybody near is hurt and sent back, whatever is in the other hand', () => {
  const game = room('printer', ['foreman', 2], ['foreman', 9]);
  const [near, far] = game.workers;
  game.harmless = true;
  const { y } = near;
  once(game, { stamp: true }, 0.4);
  assert.equal(near.patience, near.most - STAMP.harm);
  assert.ok(near.y > y + 0.5);
  assert.equal(far.patience, far.most);
  assert.equal(game.tools.prints.length, 1);
  run(game, STAMP.dries);
  assert.equal(game.tools.prints.length, 0);
});
