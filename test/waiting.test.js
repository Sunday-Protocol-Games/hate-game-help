// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import levels from '../content/levels/index.js';
import { Game } from '../src/game/game.js';
import { Plan } from '../src/world/plan.js';
import { clumsy, listening, sighted } from './bots.js';
import { VisitorLog } from '../src/log/index.js';

const [lobby, waiting] = levels;

function play(game, bot, most = 300) {
  const log = new VisitorLog();
  while (!game.isOver && game.time < most) {
    game.step(bot(game, log));
    log.hear(game.takeEvents(), game);
  }
  return game;
}

/** Stands at each sign in turn, with nobody about. */
function callAll(game) {
  for (const caller of game.callers) {
    Object.assign(game.player, {
      x: caller.x,
      y: caller.y,
      room: game.plan.roomAt(caller.x, caller.y),
    });
    game.workers.length = 0;
    game.step({});
  }
}

test('no line has more than two rooms, and every sign hangs on a wall', () => {
  const plan = new Plan(waiting);
  for (const { rooms } of plan.lines) assert.ok(rooms.length <= 2 && rooms[0] !== rooms[1]);
  for (const sign of waiting.signs)
    assert.ok(
      plan.lines.some((line) => line.sign === sign),
      sign.lines.join(' '),
    );
});

test('everything can be walked to, except what needs the rope or the bridge', () => {
  const game = new Game(waiting);
  const canReach = ({ x, y }) => game.toPlayer[game.ways.cellAt(x, y)] >= 0;
  for (const thing of waiting.things)
    assert.equal(canReach(thing), !thing.needsRope, `${thing.kind} at ${thing.x}, ${thing.y}`);
  for (const caller of waiting.callers) {
    assert.ok(canReach(caller));
    for (const one of caller.brings) assert.ok(canReach(one), one.kind);
  }
  for (const one of [...waiting.lastCall, ...waiting.seats]) assert.ok(canReach(one));
  assert.ok(!canReach(waiting.elevator));
});

test('each number brings up a piece of the bridge, and four of them reach the elevator', () => {
  const game = new Game(waiting);
  callAll(game);
  assert.equal(game.called, 4);
  Object.assign(game.player, {
    ...waiting.start,
    room: game.plan.roomAt(waiting.start.x, waiting.start.y),
  });
  for (let tick = 0; tick < 240; tick++) {
    game.workers.length = 0;
    game.step({});
  }
  const plates = game.plan.rooms.filter(({ kind }) => kind === 'plate');
  assert.deepEqual(
    plates.map(({ floor }) => floor),
    [0, 0, 0, 0],
  );
  const { x, y } = waiting.elevator;
  assert.ok(game.toPlayer[game.ways.cellAt(x, y)] >= 0);
});

test('whoever plays by eye, by ear or badly gets to the elevator on a quiet morning', () => {
  for (const bot of [sighted, listening, clumsy]) {
    const game = play(new Game(waiting, { seed: 2 }), bot);
    assert.equal(game.stage, 'done', bot.name);
    assert.equal(game.called, 4);
  }
});

test('what he carries goes down with him, and nothing is ever made less', () => {
  const upstairs = play(new Game(lobby, { seed: 3 }), sighted);
  const kit = upstairs.packUp();
  const { player } = new Game(waiting, { kit });
  for (const tool of kit.tools) assert.ok(player.tools.has(tool), tool);
  for (const [name, has] of Object.entries(kit.supplies))
    assert.ok(player.supplies[name] >= has, name);
  assert.ok(player.patience >= waiting.kit.patience);
});

test('the hardcover stops one thing, and only one', () => {
  const game = new Game(waiting);
  game.player.hasHardcover = true;
  const before = game.player.patience;
  const by = { x: game.player.x, y: game.player.y - 1 };
  game.bother(9, by);
  assert.equal(game.player.patience, before);
  game.bother(9, by);
  assert.ok(game.player.patience < before);
});

test('there are never too many fires, and they all go out', () => {
  const game = new Game(waiting);
  const { x, y } = waiting.start;
  for (let many = 0; many < 200; many++)
    game.light({ x: x + (many % 9) * 0.3, y: y - (many % 7) * 0.3 });
  assert.ok(game.fires.length > 1 && game.fires.length <= 24);
  game.workers.length = 0;
  for (let tick = 0; tick < 60 * 5; tick++) game.step({});
  assert.equal(game.fires.length, 0);
});

test('the rope gets him up to the box seat, and the hardcover is there', () => {
  const [post] = waiting.posts;
  for (const away of [2.5, 3.8]) {
    const game = new Game(waiting);
    game.workers.length = 0;
    const { player } = game;
    Object.assign(player, { x: post.x, y: post.y + away, angle: -Math.PI / 2, tool: 'rope' });
    player.room = game.plan.roomAt(player.x, player.y);
    game.step({ fire: true });
    for (let tick = 0; tick < 90; tick++) game.step({});
    assert.equal(player.room.name, 'the box seat', `from ${away} meters`);
    for (let tick = 0; tick < 60; tick++) game.step({ ahead: 1 });
    assert.ok(player.hasHardcover);
  }
});

test('walking straight into the pit, over and over, only costs something once', () => {
  const game = new Game(waiting);
  const before = game.player.patience;
  for (let tick = 0; tick < 60 * 9; tick++) {
    game.workers.length = 0;
    game.step({ ahead: 1 });
  }
  assert.equal(game.player.patience, before - waiting.pit.harm);
});
