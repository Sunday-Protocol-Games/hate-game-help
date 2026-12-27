// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Draws a floor in letters, for docs/walkthrough.txt: `node test/guide.js` prints all of them. The test
// beside this draws them again, so that the guide can't be wrong about a floor that has changed.

import { fileURLToPath } from 'node:url';
import levels from '../content/levels/index.js';
import { Game } from '../src/game/game.js';

// A letter is about twice as tall as it is wide, so each stands for a meter across and two down.
const [ACROSS, DOWN] = [1, 2];
const LETTERS = {
  form: 'F',
  hardcover: 'H',
  code: 'C',
  terms: 'T',
  cake: 'K',
  printer: 'P',
  shredder: 'S',
  rope: 'R',
  tube: 'U',
  extinguisher: 'X',
  buffer: 'B',
};

export function mapOf(level) {
  const { plan } = new Game(level);
  const { left, top, wide, tall } = plan.extent;
  const marks = [
    ...level.things.filter(({ kind }) => LETTERS[kind]).map((one) => [one, LETTERS[one.kind]]),
    ...(level.callers ?? []).map((one, index) => [one, String(index + 1)]),
    [level.elevator, '>'],
    [level.start, '@'],
  ];
  const cellOf = ({ x, y }) => [Math.floor((x - left) / ACROSS), Math.floor((y - top) / DOWN)];
  const rows = [];
  for (let row = 0; row * DOWN < tall; row++) {
    let text = '';
    for (let column = 0; column * ACROSS < wide; column++) {
      const mark = marks.findLast(([at]) => cellOf(at).join() === `${column},${row}`);
      const room = plan.roomAt(left + (column + 0.5) * ACROSS, top + (row + 0.5) * DOWN);
      if (mark) text += mark[1];
      else if (!room || room.look.wall.toLowerCase().endsWith('sky')) text += ' ';
      else if (room.kind === 'solid' || room.kind === 'table') text += '#';
      else if (room.look.floor === 'fire') text += '~';
      else if (['door', 'gate', 'patch'].includes(room.kind)) text += '+';
      else text += '.';
    }
    rows.push(text.trimEnd());
  }
  while (!rows[0]) rows.shift();
  while (!rows.at(-1)) rows.pop();
  const indent = Math.min(...rows.filter(Boolean).map((row) => row.search(/\S/)));
  return rows.map((row) => row.slice(indent));
}

if (process.argv[1] === fileURLToPath(import.meta.url))
  for (const level of levels) console.log(`${level.name}\n\n${mapOf(level).join('\n')}\n`);
