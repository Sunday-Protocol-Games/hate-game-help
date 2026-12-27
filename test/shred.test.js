// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { shredder as signs } from '../content/words.js';
import { eachBlock } from '../src/picture/letters.js';
import { Strips } from '../src/shred/strips.js';

const COUNT = 40;

function shredder() {
  let seed = 11;
  return new Strips(COUNT, () => (seed = (seed * 16807) % 2147483647) / 2147483647);
}

test('the strips are the whole picture, once, before any of it is cut', () => {
  const { all, falling } = shredder();
  assert.equal(falling.length, 0);
  for (let column = 0; column < COUNT; column++) {
    const strips = all.filter((strip) => strip.column === column);
    assert.equal(strips[0].bottom, 1);
    assert.equal(strips.at(-1).top, 0);
    strips.slice(1).forEach(({ bottom }, at) => assert.equal(bottom, strips[at].top));
  }
});

test('nothing falls until the knives have passed it, and nothing falls up', () => {
  const strips = shredder();
  const before = new Map();
  while (!strips.isGone && strips.time < 5) {
    strips.step(1 / 60);
    for (const { column, bottom, top, down } of strips.falling) {
      if (top === strips.cut) assert.equal(down, 0, 'it is still held');
      const name = `${column} ${bottom}`;
      assert.ok(down >= (before.get(name) ?? 0));
      before.set(name, down);
    }
  }
  assert.equal(before.size, strips.all.length, 'every one of them was seen');
  assert.ok(strips.time < 1.7, `${strips.time}`);
});

test('the shredder can say everything that is written for it', () => {
  for (const sign of signs)
    for (const letter of sign.replaceAll(' ', '')) {
      let blocks = 0;
      eachBlock(letter, () => blocks++);
      assert.ok(blocks, `${letter} in ${sign}`);
    }
});
