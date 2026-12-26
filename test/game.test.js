// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import assert from 'node:assert/strict';
import { test } from 'node:test';
import level from '../content/levels/lobby.js';
import { Game } from '../src/game/game.js';
import { VisitorLog } from '../src/log/index.js';
import { Mess } from '../src/mess/index.js';
import { clumsy, listening, play, sighted } from './bots.js';

const SEEDS = Array.from({ length: 12 }, (_, index) => index + 1);

test('somebody who can see finishes the room', () => {
  for (const seed of SEEDS) {
    const game = play(new Game(level, { seed }), sighted);
    assert.equal(game.stage, 'done', `seed ${seed}, after ${game.time} seconds`);
  }
});

test('somebody who only has the visitor log finishes it too', () => {
  for (const seed of SEEDS) {
    const game = play(new Game(level, { seed }), listening, { log: new VisitorLog() });
    assert.equal(game.stage, 'done', `seed ${seed}, after ${game.time} seconds`);
  }
});

test('somebody who is no good at these finishes a quiet morning, with patience to spare', () => {
  for (const seed of SEEDS) {
    const game = play(new Game(level, { seed }), clumsy);
    assert.equal(game.stage, 'done', `seed ${seed}, after ${game.time} seconds`);
    assert.ok(game.player.patience > 40, `seed ${seed} has ${game.player.patience} left`);
  }
});

test('whoever dies stays dead, and is in the waiting room', () => {
  const game = play(new Game(level, { seed: 3 }), sighted);
  const crew = game.workers.filter(({ isDale }) => !isDale);
  assert.equal(game.remains.length, game.served);
  for (const one of crew.filter(({ remains }) => remains))
    assert.ok(['down', 'seated'].includes(one.mood));
});

test('whoever does nothing runs out of patience, unless nobody hits back', () => {
  const nothing = () => ({});
  assert.ok(play(new Game(level), nothing).isOnBreak);
  const game = new Game(level);
  game.harmless = true;
  play(game, nothing, { most: 120 });
  assert.equal(game.player.patience, 100);
});

/** Everything that could be different, if a mode could change the game. */
function playIn(mode, seed) {
  const game = new Game(level, { seed });
  const mess = Object.assign(new Mess(game.plan), mode);
  const story = [];
  while (!game.isOver && game.time < 300) {
    game.step(sighted(game));
    const events = game.takeEvents();
    story.push(
      ...events.map(
        ({ name, x, y }) => `${game.time.toFixed(2)} ${name} ${x.toFixed(3)} ${y.toFixed(3)}`,
      ),
    );
    mess.hear(events, game.time);
    mess.step(1 / 60, game.time, game.player);
  }
  return { story: story.join('\n'), mess };
}

test('the modes are the same game, whatever comes out of anybody', () => {
  const policy = playIn({}, 5);
  for (const mode of [
    { interference: true },
    { bloody: true },
    { interference: true, bloody: true },
    { interference: true, calm: true },
  ]) {
    const other = playIn(mode, 5);
    assert.equal(other.story, policy.story, JSON.stringify(mode));
    assert.ok(
      other.mess.percent > 100 && other.mess.percent > policy.mess.percent * 3,
      JSON.stringify(mode),
    );
    assert.ok(
      other.mess.parts.every(({ about }) => !about.isDale),
      'Dale is put back together',
    );
  }
});

test('nobody is red unless Bloody Mode is on', () => {
  const { mess } = playIn({ interference: true }, 2);
  mess.forEach((at, kind) => assert.notEqual(kind, 8));
});

test('whoever asks for less motion sees nothing fly', () => {
  const { mess } = playIn({ interference: true, bloody: true, calm: true }, 4);
  mess.forEach((at) => assert.notEqual(mess.state[at], 1));
});

test('the bell is heard, and a badge too many can’t be seen past', () => {
  const game = new Game(level);
  while (!game.nearest()) game.step({ way: false });
  const person = game.nearest();
  person.hearBell();
  assert.equal(person.mood, 'looking');
  for (let badge = 0; badge < 10; badge++) person.wearBadge();
  assert.equal(person.mood, 'blind');
});

test('the visitor log says who is here, and never more than it should', () => {
  const [game, log] = [new Game(level), new VisitorLog()];
  while (game.time < 6) {
    game.step({});
    log.hear(game.takeEvents(), game);
  }
  const said = log.describe(game);
  assert.match(said, /You are in the lobby\./);
  assert.match(said, /badge printer is \d+ steps/);
  assert.ok(said.length < 420, said);
  assert.ok(log.lines.length <= 12);
});

test('whoever runs gets farther, and still not through a wall', () => {
  const far = (keys) => {
    const game = new Game(level);
    const { x, y } = game.player;
    for (let tick = 0; tick < 60; tick++) game.step(keys);
    return Math.hypot(game.player.x - x, game.player.y - y);
  };
  const [walked, ran] = [far({ side: 1 }), far({ side: 1, run: true })];
  assert.ok(ran >= walked, `${ran} and ${walked}`);
  const game = new Game(level);
  for (let tick = 0; tick < 60 * 40; tick++) {
    game.step({ ahead: 1, run: true, turn: Math.sin(tick / 90) });
    assert.ok(game.plan.roomAt(game.player.x, game.player.y), 'he is somewhere in the building');
  }
});

test('Dale never stands still where a clipboard can’t reach him', () => {
  const game = new Game(level, { seed: 4 });
  let [still, most, nearest] = [0, 0, Infinity];
  while (game.time < 60) {
    game.player.patience = 100;
    const { x, y } = game.dale;
    game.step({ face: true });
    if (game.dale.mood !== 'hunting') continue;
    const isStill = Math.hypot(game.dale.x - x, game.dale.y - y) < 0.0005;
    const far = Math.hypot(game.dale.x - game.player.x, game.dale.y - game.player.y);
    still = isStill && far > 2.2 ? still + 1 / 60 : 0;
    most = Math.max(most, still);
    nearest = Math.min(nearest, far);
  }
  assert.ok(most < 1, `he stood for ${most} seconds`);
  assert.ok(nearest < 2, `he never came nearer than ${nearest} meters`);
});
