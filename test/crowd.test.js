// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// What goes wrong when there are a lot of them, all of which did.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import levels from '../content/levels/index.js';
import { Game } from '../src/game/game.js';
import { sighted } from './bots.js';

const floor = (id) => levels.find((level) => level.id === id);
const apart = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/** Somebody who sets everything off, one after another, and does nothing about any of it. */
function setOffEverything(level, seconds) {
  const game = new Game(level, { seed: 3, busy: 'april' });
  game.harmless = true;
  const { player } = game;
  for (const { x, y } of level.callers) {
    Object.assign(player, { x, y, room: game.plan.roomAt(x, y) });
    player.z = player.room.floor;
    for (let tick = 0; tick < 60 * seconds; tick++) game.step({});
  }
  return game;
}

test('whoever arrives has a place of his own, even if two were told to stand in the same one', () => {
  const level = floor('mars');
  const [first] = level.callers;
  const same = { kind: 'hauler', x: first.brings[0].x, y: first.brings[0].y };
  const callers = [{ ...first, brings: Array(6).fill(same) }, ...level.callers.slice(1)];
  const game = new Game({ ...level, later: [], callers }, { busy: 'april' });
  const { player } = game;
  Object.assign(player, { x: first.x, y: first.y, room: game.plan.roomAt(first.x, first.y) });
  player.z = player.room.floor;
  game.step({});
  const crew = game.workers;
  assert.equal(crew.length, 6);
  crew.forEach((one, at) =>
    crew
      .slice(0, at)
      .forEach((other) => assert.ok(apart(one, other) > 0.9, `${apart(one, other)}`)),
  );
});

test('they all come, up the stairs too, and nobody is left walking on the spot', () => {
  const game = setOffEverything(floor('waiting'), 12);
  const { player } = game;
  const hunting = game.workers.filter(({ mood }) => mood !== 'waiting' && mood !== 'seated');
  assert.ok(hunting.length > 15);
  const before = new Map(hunting.map((one) => [one, { x: one.x, y: one.y }]));
  for (let tick = 0; tick < 60 * 6; tick++) game.step({});
  const stuck = hunting.filter(
    (one) => apart(one, player) > 12 && apart(one, before.get(one)) < 0.5,
  );
  assert.deepEqual(
    stuck.map(({ kind, room }) => `${kind} in ${room.name}`),
    [],
  );
});

test('nobody sits on anybody, however few chairs there are', () => {
  const game = new Game(floor('sublet'), { seed: 2, busy: 'april' });
  game.harmless = true;
  while (!game.isOver && game.time < 150) game.step(sighted(game));
  const seated = game.workers.filter(({ mood }) => mood === 'seated');
  assert.ok(seated.length > game.level.seats.length);
  seated.forEach((one, at) =>
    seated.slice(0, at).forEach((other) => assert.ok(apart(one, other) > 0.5)),
  );
});

test('a boss who is on his feet can always be hurt, while he is fixing something too', () => {
  for (const id of ['mail', 'armory']) {
    const game = new Game(floor(id), { seed: 4 });
    const { boss, player } = game;
    game.harmless = true;
    game.workers.push(boss);
    boss.begin();
    boss.take(999, 0, player);
    while (boss.mood === 'down') game.step({});
    assert.equal(boss.mood, 'fixing');
    assert.ok(boss.canBeHit);
    assert.equal(boss.patience, boss.most);
    boss.take(5, 0, player);
    assert.equal(boss.patience, boss.most - 5);
    while (boss.mood === 'fixing') game.step({});
    assert.equal(boss.patience, boss.most - 5, 'and it stays done');
  }
});

test('Dale can be hurt at the gate too, by anything, and that is when he begins', () => {
  const game = new Game(floor('lobby'), { seed: 1 });
  game.harmless = true;
  while (game.stage !== 'kicked') game.step({});
  const { dale } = game;
  assert.equal(dale.mood, 'waiting');
  assert.ok(dale.canBeHit);
  dale.take(5, 0, game.player);
  game.step({});
  assert.equal(game.stage, 'dale');
  assert.equal(dale.patience, dale.most - 5);
});
