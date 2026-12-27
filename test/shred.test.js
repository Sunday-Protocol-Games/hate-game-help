// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { shredder as signs } from '../content/words.js';
import { eachBlock } from '../src/picture/letters.js';
import { ARRIVES, Feed, FEEDS, LASTS } from '../src/shred/feed.js';
import { shredding } from '../src/sound/shredding.js';

test('the shredder is all the way up before it takes the page, and stays until it has all of it', () => {
  const feed = new Feed();
  assert.deepEqual([feed.risen, feed.fed], [0, 0]);
  let before = 0;
  while (!feed.isGone) {
    feed.step(1 / 60);
    assert.ok(feed.fed >= before, 'nothing comes back out');
    assert.ok(feed.fed - before < 0.03, 'and it never jumps');
    before = feed.fed;
    if (feed.isFeeding) assert.equal(feed.risen, 1);
  }
  assert.equal(feed.fed, 1);
  assert.ok(LASTS < 1.8);
});

test('it is loud for as long as there is paper in it, and then it stops', () => {
  let seed = 11;
  const rate = 22050;
  const sound = shredding(rate, () => (seed = (seed * 16807) % 2147483647) / 2147483647);
  const loudness = (from, to) => {
    const part = sound.slice(Math.round(from * rate), Math.round(to * rate));
    return Math.sqrt(part.reduce((sum, each) => sum + each ** 2, 0) / part.length);
  };
  const paper = loudness(ARRIVES + 0.1, ARRIVES + 0.5);
  assert.ok(paper > 0.1);
  assert.ok(Math.abs(loudness(ARRIVES + 0.5, ARRIVES + FEEDS) / paper - 1) < 0.25, 'steady');
  assert.ok(loudness(sound.length / rate - 0.05, sound.length / rate) < paper * 0.15);
  assert.ok(sound.every((each) => Math.abs(each) <= 1));
});

test('the shredder can say everything that is written for it', () => {
  for (const sign of signs)
    for (const letter of sign.replaceAll(' ', '')) {
      let blocks = 0;
      eachBlock(letter, () => blocks++);
      assert.ok(blocks, `${letter} in ${sign}`);
    }
});
