// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import level from '../content/levels/lobby.js';
import { endings, how, pages, refusals, startOver, sticker } from '../content/menu.js';
import songs from '../content/songs.js';
import * as words from '../content/words.js';
import { Game } from '../src/game/game.js';
import { hasLetter } from '../src/picture/letters.js';
import { placeOf } from '../src/sound/band.js';
import { frequencyOf } from '../src/sound/chip.js';
import { Plan } from '../src/world/plan.js';
import { Ways } from '../src/world/ways.js';
import { sighted } from './bots.js';

test('no wall has more than two sides, and no two rooms overlap', () => {
  const { lines, rooms } = new Plan(level);
  for (const line of lines) assert.ok(line.rooms.length <= 2, JSON.stringify([line.ax, line.ay]));
  for (let x = -7.93; x < 31; x += 0.5) {
    for (let y = -11.93; y < 28; y += 0.5) {
      const here = rooms.filter((room) => {
        let odd = false;
        for (const { ax, ay, bx, by } of room.lines)
          if (ay > y !== by > y && x < ax + ((y - ay) / (by - ay)) * (bx - ax)) odd = !odd;
        return odd;
      });
      assert.ok(here.length <= 1, `${x},${y} is in ${here.map(({ name }) => name).join(' and ')}`);
    }
  }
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
  const signs = level.signs.flatMap(({ lines }) => lines);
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
    ...Object.values(bar),
    ...menu,
    ...signs,
  ])
    for (const letter of text) assert.ok(hasLetter(letter), `${letter} in ${text}`);
});

test('the page has nothing to say that its font has no letter for', () => {
  const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
  const spare = '’‘“”—–'; // tools/font.py uses another letter for each
  const page = read('index.html')
    .replace(/<[^>]*>/g, '')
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
  for (const name of Object.values(level.music)) assert.ok(songs[name], name);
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
