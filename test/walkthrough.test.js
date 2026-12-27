// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// A guide that is wrong is worse than none, so docs/walkthrough.txt is checked against the game.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import levels from '../content/levels/index.js';
import { BLAST, PEOPLE, PLAYER, SCROLL, STAGGERS, STAMP, TOOLS } from '../src/game/rules.js';
import { mapOf } from './guide.js';

const read = (file) => readFileSync(new URL(`../docs/${file}`, import.meta.url), 'utf8');
const guide = read('walkthrough.txt');
const floor = (id) => levels.find((level) => level.id === id);

for (const level of levels)
  test(`the walkthrough has the right map of ${level.name.toLowerCase()}`, () => {
    const map = mapOf(level).map((row) => `    ${row}`.trimEnd());
    assert.ok(guide.includes(map.join('\n')), `the guide should have:\n${map.join('\n')}`);
  });

test('the walkthrough is right about every visitor and every tool', () => {
  for (const [kind, { patience, isUntouchable }] of Object.entries(PEOPLE)) {
    const name = kind[0].toUpperCase() + kind.slice(1);
    assert.match(
      guide,
      new RegExp(`^      ${name} +${isUntouchable ? '-' : patience}  `, 'm'),
      kind,
    );
  }
  assert.match(
    guide,
    new RegExp(
      `It takes\\s+${STAMP.harm}, reaches a little over ${Math.floor(STAMP.reach)} meters`,
    ),
  );
  assert.ok(guide.includes(`Break the sheet (${PEOPLE.drywaller.shield})`));
  for (const [key, name, harm] of [
    [1, 'Clipboard', TOOLS.clipboard.harm],
    [2, 'Badge printer', TOOLS.printer.harm],
    [3, 'Shredder', TOOLS.shredder.harm],
    [5, 'Pneumatic tube', BLAST.harm],
    [7, 'Floor buffer', TOOLS.buffer.harm],
    [8, 'Terms and Conditions', SCROLL.harm],
  ])
    assert.match(guide, new RegExp(`^       ${key}   ${name} +${harm}  `, 'm'), name);
});

test('the walkthrough is right about patience, forms, stitches and presses', () => {
  assert.ok(guide.includes(`You have ${PLAYER.patience}.`));
  assert.ok(guide.includes(`coffee gives you ${PLAYER.coffee}.`));
  assert.ok(guide.includes(`the clipboard, gives you ${STAGGERS.calms}.`));
  const forms = levels.flatMap(({ things }) => things.filter(({ kind }) => kind === 'form'));
  assert.ok(guide.includes(`There are ${forms.length}, on the ten floors.`));
  assert.equal(levels.length, 10);
  const seconds = floor('step').callers.map(({ takes }) => takes);
  assert.deepEqual(seconds, [4, 4, 4, 4, 3, 3, 3]);
  for (const id of ['mail', 'armory']) assert.equal(floor(id).boss.fixes.length, 3);
});

test('the walkthrough and the list have every cheat code', () => {
  const source = readFileSync(new URL('../src/machine/controls.js', import.meta.url), 'utf8');
  const codes = [.../CHEATS = \[(.*)\]/.exec(source)[1].matchAll(/'(\w+)'/g)].map(
    ([, code]) => code,
  );
  assert.ok(codes.length > 0);
  for (const code of codes) {
    assert.match(guide, new RegExp(`^    ${code.toUpperCase()} \\.`, 'm'));
    assert.ok(read('cheat-codes.md').includes(`\`${code.toUpperCase()}\``));
  }
});

test('the walkthrough is plain text, 79 columns wide', () => {
  for (const line of guide.split('\n')) {
    assert.ok(line.length <= 79, line);
    assert.match(line, /^[ -~]*$/);
  }
});
