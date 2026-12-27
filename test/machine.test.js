// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Machine } from '../src/machine/index.js';

// A console runs several games, and asks the same few things of each. Losing one would break it there, not here.
test('a console can ask the machine for everything that it asks of the other games', () => {
  for (const name of ['power', 'pause', 'setSound', 'setGlass', 'menu', 'stop'])
    assert.equal(typeof Machine.prototype[name], 'function', name);
});

test('the menu brings its own styles, because a console doesn’t have the page’s', () => {
  const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
  assert.ok(existsSync(new URL('../src/menu/menu.css', import.meta.url)));
  assert.match(read('src/menu/menu.css'), /^:host \{\n {2}all: initial;/m);
  assert.doesNotMatch(read('style.css'), /#menu|#shred/);
});
