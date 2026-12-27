// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import levels from '../content/levels/index.js';
import level from '../content/levels/lobby.js';
import { endings, how, pages, refusals, startOver, sticker } from '../content/menu.js';
import songs from '../content/songs.js';
import * as words from '../content/words.js';
import { Game } from '../src/game/game.js';
import { hasLetter, onGlass } from '../src/picture/letters.js';
import { placeOf } from '../src/sound/band.js';
import { frequencyOf } from '../src/sound/chip.js';
import { Plan } from '../src/world/plan.js';
import { Ways } from '../src/world/ways.js';
import { sighted } from './bots.js';

for (const floor of levels) {
  test(`${floor.id}: no wall has more than two sides, and no two rooms overlap`, () => {
    const { lines, rooms, extent } = new Plan(floor);
    for (const line of lines) assert.ok(line.rooms.length <= 2, JSON.stringify([line.ax, line.ay]));
    const { left, top, wide, tall } = extent;
    for (let x = left + 0.07; x < left + wide; x += 0.5) {
      for (let y = top + 0.07; y < top + tall; y += 0.5) {
        const here = rooms.filter((room) => {
          let odd = false;
          for (const { ax, ay, bx, by } of room.lines)
            if (ay > y !== by > y && x < ax + ((y - ay) / (by - ay)) * (bx - ax)) odd = !odd;
          return odd;
        });
        assert.ok(
          here.length <= 1,
          `${x},${y} is in ${here.map(({ name }) => name).join(' and ')}`,
        );
      }
    }
  });

  test(`${floor.id}: everything in it can be got to, and every sign hangs on a wall`, () => {
    const { plan, ways } = new Game(floor);
    // As it is when everything has been done: every door unlocked, every wall down, every bridge up.
    for (const room of plan.rooms) {
      room.isShut = false;
      if (room.kind === 'patch') room.ceiling = room.opensTo;
      if (room.kind === 'plate') Object.assign(room, { isUp: true, floor: room.risesTo });
    }
    ways.survey();
    const steps = ways.flood(floor.start);
    const { things, seats, callers = [], later = [], lastCall = [], boss, exits } = floor;
    const called = callers.flatMap(({ brings = [] }) => brings);
    const fixed = boss ? [boss, ...boss.fixes.flatMap(({ brings = [] }) => brings)] : [];
    for (const one of [...things, ...seats, ...callers, ...later, ...lastCall, ...called, ...fixed])
      assert.equal(steps[ways.cellAt(one.x, one.y)] >= 0, !one.needsRope, JSON.stringify(one));
    if (exits?.length !== 0) assert.ok(steps[ways.cellAt(floor.elevator.x, floor.elevator.y)] >= 0);
    for (const { room, to } of exits ?? []) {
      assert.ok(plan.room(room), room);
      if (to) assert.ok(levels.some(({ id }) => id === to));
    }
    for (const name of Object.keys(floor.says?.rooms ?? {})) assert.ok(plan.room(name), name);
    for (const one of [...later, ...callers])
      if (one.wakes) assert.ok(plan.room(one.wakes), one.wakes);
    for (const sign of floor.signs)
      assert.ok(
        plan.lines.some((line) => line.sign === sign),
        sign.lines[0],
      );
  });
}

test('the story goes from the first floor to the last, and every floor has an ending', () => {
  const went = [];
  for (let id = levels[0].id; id; id = levels.find((one) => one.id === id).next) {
    assert.ok(!went.includes(id), id);
    went.push(id);
  }
  // All of them but the secret one.
  assert.equal(went.length, levels.length - 1);
  for (const { id, next } of levels) {
    assert.ok(endings[id], id);
    assert.equal(
      endings[id][2].some(([does]) => does === 'next'),
      Boolean(next),
      id,
    );
  }
  for (const [id] of pages.episodes.items) assert.ok(went.includes(id), id);
});

test('everything can be walked to, once the closet is open', () => {
  const plan = new Plan(level);
  const ways = new Ways(plan);
  const steps = () => ways.flood(level.start);
  const all = [...level.things, ...level.seats, level.dale, ...level.crew.flat(), ...level.later];
  const reached = (steps, { x, y }) => steps[ways.cellAt(x, y)] >= 0;
  const inCloset = ({ x, y }) => plan.roomAt(x, y).name === 'the supply closet';
  const before = steps();
  for (const one of [...level.things, ...level.seats])
    assert.equal(reached(before, one), !inCloset(one) && !one.isPastTheCloset, JSON.stringify(one));
  assert.ok(!reached(before, level.elevator));
  const hole = plan.room('the hole in the wall');
  hole.ceiling = hole.opensTo;
  ways.survey();
  const after = steps();
  for (const one of all) assert.equal(reached(after, one), !one.needsRope, JSON.stringify(one));
  assert.ok(reached(after, level.elevator));
});

test('the window is only for looking', () => {
  const ways = new Ways(new Plan(level));
  assert.equal(ways.flood(level.start)[ways.cellAt(24, 8)] ?? -1, -1);
});

test('every letter on the glass is one that we can draw', () => {
  const { notices, appalled, bloodied, served, bar } = words;
  const signs = levels.flatMap(({ signs, name }) => [
    name,
    ...signs.flatMap(({ lines, then }) => [...lines, ...(then?.lines ?? [])]),
  ]);
  const spoken = levels.flatMap(
    ({ says = {}, bar: own = {}, callers = [], boss, exits, rooms }) => [
      ...Object.values(says).flatMap((one) => (typeof one === 'string' ? one : Object.values(one))),
      ...[own.goDown ?? '', own.working ?? '', ...(own.counts ?? []).map(({ label }) => label)],
      ...[...callers, ...(boss?.fixes ?? []), ...(exits ?? []), ...rooms].map(
        (one) => one.says ?? '',
      ),
    ],
  );
  const menu = [
    ...Object.values(pages).flatMap(({ title = '', items = [] }) => [
      title,
      ...items.map((item) => item[1]),
    ]),
    ...Object.values(endings).map(([title]) => title),
  ].map((text) => text.toUpperCase().replaceAll('’', "'"));
  for (const text of [
    ...Object.values(notices),
    ...appalled,
    ...bloodied,
    ...served,
    ...Object.values(bar).flatMap((one) => (typeof one === 'string' ? one : Object.values(one))),
    ...spoken.map(onGlass),
    ...menu,
    ...signs,
  ])
    for (const letter of text) assert.ok(hasLetter(letter), `${letter} in ${text}`);
});

test('the page has nothing to say that its font has no letter for', () => {
  const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
  const spare = '’‘“”—–'; // tools/font.py uses another letter for each
  const page = [...read('index.html').matchAll(/>([^<]+)/g)]
    .map(([, text]) => text)
    .join('')
    .replaceAll('&amp;', '&');
  const everything = [...Object.values(words), pages, how, refusals, endings, sticker, startOver];
  for (const letter of new Set((JSON.stringify(everything) + page).toUpperCase()))
    assert.ok(hasLetter(letter) || spare.includes(letter) || /[\s[\]{}\\◀▶]/.test(letter), letter);
});

test('no lamp goes from light to dark and back more than three times a second', () => {
  const game = new Game(level, { seed: 3 });
  let [turns, was, rising, lowest] = [0, game.lamps.lobby, null, 1];
  while (!game.isOver && game.time < 400) {
    game.step(sighted(game));
    const now = game.lamps.lobby;
    if (now !== was) {
      if (rising !== null && now > was !== rising) turns++;
      rising = now > was;
    }
    [was, lowest] = [now, Math.min(lowest, now)];
  }
  assert.ok(lowest < 0.5, 'Dale has been at the lights');
  assert.ok(turns / game.time < 3, `${turns} in ${game.time} seconds`);
});

test('a floor asks for songs that exist', () => {
  for (const { music } of levels)
    for (const name of Object.values(music)) assert.ok(songs[name], name);
});

test('every bar of every song has sixteen steps, and notes that exist', () => {
  for (const [name, song] of Object.entries(songs)) {
    for (const { guitar, lead = [], drums } of song.parts) {
      assert.equal(guitar.length, drums.length, name);
      for (const bar of [...guitar, ...lead]) {
        assert.equal(bar.length, 16, `${name}: ${bar.join(' ')}`);
        for (const note of bar)
          if (!'.-'.includes(note)) assert.ok(frequencyOf(note.replace('!', '')) > 60);
      }
      for (const line of drums.flat()) assert.match(line, /^[ksthTc.]{16}$/);
    }
    const bars = song.parts.reduce((sum, { guitar }) => sum + guitar.length, 0);
    assert.equal(
      placeOf(song, bars * 16).part,
      song.parts[song.loops],
      'it goes back to where it should',
    );
  }
});
