// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import assert from 'node:assert/strict';
import { test } from 'node:test';
import levels from '../content/levels/index.js';
import { Game } from '../src/game/game.js';
import { Chart } from '../src/world/chart.js';
import { sighted } from './bots.js';

const floor = (id) => levels.find((level) => level.id === id);
const share = ({ chart, plan }) => chart.lines.size / plan.lines.length;

test('the map begins with what he can see from where he stands, and fills in as he goes', () => {
  const game = new Game(floor('mars'));
  for (let tick = 0; tick < 60; tick++) game.step({});
  const atFirst = share(game);
  assert.ok(atFirst > 0 && atFirst < 0.15, `${atFirst}`);
  while (!game.isOver && game.time < 150) game.step(sighted(game));
  assert.equal(game.stage, 'done');
  assert.ok(share(game) > 0.6, `${share(game)}`);
  assert.ok(
    game.places.every(({ name }) => game.chart.marks.has(name)),
    'he did it all, so it is there',
  );
});

test('nobody can stand anywhere that he sees nothing from, not even right on a threshold', () => {
  for (const level of levels) {
    const { plan } = new Game(level);
    for (const line of plan.lines) {
      if (line.wall || plan.stops(line, line.rooms[0].floor)) continue; // where he can't be
      const [x, y] = [(line.ax + line.bx) / 2, (line.ay + line.by) / 2];
      for (const off of [1e-9, 1e-5, 4e-4, 2e-3]) {
        // Off to one side of the line, and not along it.
        const [east, south] = [
          (line.by - line.ay) / line.length,
          (line.ax - line.bx) / line.length,
        ];
        const eye = { x: x + east * off, y: y + south * off, eye: 1.5 };
        eye.room = plan.roomAt(eye.x, eye.y);
        // Nobody can be inside a pillar, or a shut door.
        if (!eye.room || eye.room.ceiling - eye.room.floor < 1.8 || eye.room.floor > 1) continue;
        for (const angle of [0.1, 1.7, 3.3, 4.9]) {
          const chart = new Chart(plan);
          chart.look({ ...eye, angle });
          assert.ok(chart.lines.size > 0, `${level.id}: ${eye.room.name} at ${x}, ${y}`);
        }
      }
    }
  }
});

test('no doorway has the sky for a ceiling, or the wall over it would be sky as well', () => {
  for (const level of levels)
    for (const { name, kind, look } of new Game(level).plan.rooms)
      if (['door', 'gate', 'patch'].includes(kind))
        assert.ok(!/sky/i.test(look.ceiling), `${level.id}: ${name}`);
});

test('a shut door hides what is behind it, and so does a wall that somebody will knock down', () => {
  const game = new Game(floor('lobby'));
  // He looks all the way round, before anybody comes.
  for (let tick = 0; tick < 90; tick++) game.step({ turn: 1 });
  const closet = game.plan.rooms.find(({ kind }) => kind === 'patch');
  const beyond = closet.lines
    .flatMap(({ rooms }) => rooms)
    .filter((room) => room !== closet && room.lines.some((line) => game.chart.hasSeen(line)));
  assert.ok(beyond.length <= 1, beyond.map(({ name }) => name).join());
  assert.ok(!game.chart.marks.has('way out'));
});

test('a floor that is done again remembers its map, and a new one has none', () => {
  const game = new Game(floor('sublet'));
  for (let tick = 0; tick < 60; tick++) game.step({});
  const again = new Game(floor('sublet'), { chart: game.chart });
  assert.deepEqual([...again.chart.lines], [...game.chart.lines]);
  assert.ok(again.plan.lines.some((line) => again.chart.hasSeen(line)));
  assert.equal(new Chart(game.plan).lines.size, 0);
});

test('looking at the map changes nothing else', () => {
  const [plain, known] = [new Game(floor('mars')), new Game(floor('mars'))];
  known.chart.showAll(known.places);
  for (const game of [plain, known]) while (game.time < 20) game.step(sighted(game));
  assert.deepEqual([known.player.x, known.player.y], [plain.player.x, plain.player.y]);
  assert.equal(known.served, plain.served);
});
