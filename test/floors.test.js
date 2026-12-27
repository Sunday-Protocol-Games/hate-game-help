// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import assert from 'node:assert/strict';
import { test } from 'node:test';
import levels from '../content/levels/index.js';
import { Game } from '../src/game/game.js';
import { VisitorLog } from '../src/log/index.js';
import { listening, play, sighted } from './bots.js';

const floor = (id) => levels.find((level) => level.id === id);
const stand = (game, { x, y }, seconds) => {
  const { player, plan } = game;
  Object.assign(player, { x, y, room: plan.roomAt(x, y) });
  player.z = player.room.floor;
  for (let tick = 0; tick < seconds * 60; tick++) game.step({});
};
const alone = (game) => {
  game.workers.length = 0;
  game.harmless = true;
  return game;
};

for (const { id } of levels.slice(2)) {
  test(`${id}: can be finished by looking, on a Monday`, () => {
    // On a Monday anybody can have bad luck, so he may come back twice.
    const ends = [];
    for (const seed of [2, 3, 4]) {
      const game = play(new Game(floor(id), { busy: 'monday', seed }), sighted);
      ends.push(`${game.stage} ${game.time} ${game.player.room.name}`);
      if (game.stage === 'done') return;
    }
    assert.fail(ends.join(', '));
  });

  test(`${id}: can be finished by listening`, () => {
    const game = play(new Game(floor(id), { seed: 3 }), listening, { log: new VisitorLog() });
    assert.equal(game.stage, 'done', `${game.time} ${game.player.room.name}`);
  });
}

test('a belt takes whoever stands on it for a ride', () => {
  const game = alone(new Game(floor('mail')));
  stand(game, { x: 11.5, y: 5.2 }, 1);
  assert.ok(game.player.x < 10.3, String(game.player.x));
});

test('on Mars, a vent throws you up onto the rim, if you lean the right way', () => {
  const game = alone(new Game(floor('mars')));
  const vent = game.plan.rooms.find(({ lifts }) => lifts);
  const middle = vent.corners.reduce(
    ([x, y], corner) => [x + corner[0] / 4, y + corner[1] / 4],
    [0, 0],
  );
  stand(game, { x: middle[0], y: middle[1] }, 0);
  game.player.angle = Math.atan2(middle[1], middle[0]);
  for (let tick = 0; tick < 240 && game.player.room.name !== 'the rim'; tick++)
    game.step({ ahead: 1 });
  assert.equal(game.player.room.name, 'the rim');
});

test('a door that needs three levers stays shut for two', () => {
  const game = alone(new Game(floor('mail')));
  const door = game.plan.room('the dock door');
  for (const lever of game.level.callers) {
    assert.ok(door.isShut);
    stand(game, lever, 0.1);
    alone(game);
  }
  assert.ok(!door.isShut);
  stand(game, { x: 20, y: 19.4 }, 1.5);
  assert.equal(door.ceiling, door.opensTo);
});

test('a sheet of drywall stops what comes from in front, and not from behind', () => {
  const game = alone(new Game(floor('mail')));
  const one = floor('mail').later.find(({ kind }) => kind === 'drywaller');
  const other = new Game({ ...floor('mail'), later: [one, one] });
  const [worker] = other.workers;
  const from = (side) => ({
    x: worker.x + Math.cos(worker.angle) * side,
    y: worker.y + Math.sin(worker.angle) * side,
  });
  const was = worker.patience;
  worker.take(5, 0, from(2));
  assert.equal(worker.patience, was);
  assert.equal(worker.look, 'drywaller');
  worker.take(99, 0, from(2));
  assert.equal(worker.patience, was, 'the sheet broke, and that was all');
  assert.equal(worker.look, 'unsheeted');
  worker.take(1, 0, from(2));
  assert.ok(worker.patience < was);
  assert.ok(game);
});

test('the archangel can only be stopped with paperwork', () => {
  const game = alone(new Game(floor('step')));
  const { player, callers, boss } = game;
  // A press can't be used before the sewing is done.
  stand(game, callers[4], 4);
  assert.equal(game.called, 0);
  for (const stitch of callers.slice(0, 4)) {
    stand(game, stitch, 2);
    assert.ok(!stitch.isCalled, 'it takes a moment');
    stand(game, stitch, 3);
    assert.ok(stitch.isCalled);
    game.workers = game.workers.filter((one) => one === boss);
  }
  assert.ok(game.workers.includes(boss));
  const { patience } = boss;
  boss.take(999, 5, player);
  boss.crush();
  assert.equal(boss.patience, patience);
  assert.notEqual(boss.mood, 'seated');
  // He can't pass a blank form.
  game.harmless = false;
  player.forms = 1;
  player.hasHardcover = false;
  const before = player.patience;
  game.bother(10, boss);
  assert.deepEqual([player.patience, player.forms, boss.mood], [before, 0, 'flinching']);
  game.harmless = true;
  for (const press of callers.slice(4)) {
    stand(game, press, 3.5);
    game.workers = [boss];
  }
  stand(game, { x: boss.x, y: boss.y + 1 }, 8);
  assert.equal(game.stage, 'done');
});

test('nobody can push the archangel off the step for good', () => {
  const game = alone(new Game(floor('step')));
  const { boss } = game;
  game.workers.push(boss);
  boss.sink();
  assert.equal(boss.timesDown, 0);
  assert.equal(boss.room.name, 'the step');
});

test('Dale keeps up, and is some use', () => {
  const game = new Game(floor('archives'), { seed: 4 });
  game.harmless = true;
  let served = 0;
  // Nobody touches anything but the stick: whoever goes down, Dale saw to.
  for (let tick = 0; tick < 60 * 60; tick++) {
    game.step({ way: true, ahead: 0.5 });
    served = game.served;
  }
  assert.ok(served > 0, 'he hit somebody');
  assert.ok(Math.hypot(game.ally.x - game.player.x, game.ally.y - game.player.y) < 27);
});

test('the feast is up a wall, and comes back down to the mail room', () => {
  const game = alone(new Game(floor('waiting')));
  const { corners } = game.plan.room('the dumbwaiter');
  const [x, y] = [0, 1].map((axis) => corners.reduce((sum, corner) => sum + corner[axis] / 4, 0));
  stand(game, { x, y }, 0.1);
  assert.equal(game.stage, 'done');
  assert.equal(game.exit.to, 'feast');
  assert.equal(floor('feast').exits[0].to, 'mail');
});
