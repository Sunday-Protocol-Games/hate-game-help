// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { ARRIVES, FEEDS, LASTS } from '../shred/feed.js';

const TAIL = 0.25; // seconds that the motor takes to stop, once it's out of sight
const FREE = 172; // turns a second, with nothing in it
const LOADED = 128; // and with a page in it
const CRACKS = 230; // a second. Paper doesn't tear evenly: it's hundreds of small snaps

/**
 * An office shredder, one sample at a time. Three things make it one. The motor buzzes, and is dragged down
 * as the page goes in, and races again when it's through. The gears whine above it. And the paper is noise,
 * but noise that snaps.
 */
export function shredding(rate, random = Math.random) {
  const sound = new Float32Array(Math.round((LASTS + TAIL) * rate));
  const through = ARRIVES + FEEDS;
  let [turn, speed, snap, low, band, dull] = [0, 0, 0, 0, 0, 0];
  for (let at = 0; at < sound.length; at++) {
    const time = at / rate;
    const isTorn = time > ARRIVES && time < through;
    const wanted = time > through + 0.12 ? 0 : isTorn ? LOADED : FREE;
    speed += ((wanted - speed) * (isTorn ? 9 : wanted ? 16 : 6)) / rate;
    turn += (speed * (1 + 0.012 * Math.sin(time * 71))) / rate;
    const power = Math.min(1, speed / LOADED);

    let buzz = 0;
    for (let over = 1; over <= 7; over++) buzz += Math.sin(turn * over * Math.PI * 2) / over ** 0.8;
    const whine = Math.sin(turn * 9 * Math.PI * 2) * (0.7 + 0.3 * Math.sin(turn * Math.PI));
    const noise = random() * 2 - 1;
    const brushes = noise * (0.4 + 0.6 * Math.abs(Math.sin(turn * Math.PI)));

    if (isTorn && random() < CRACKS / rate) snap = Math.max(snap, 0.25 + random() ** 3);
    snap *= 1 - 190 / rate;
    // Two simple filters: what's left is between about 700 and 5,000 hertz, where paper is.
    low += (noise - low) * Math.min(1, 31000 / rate);
    band += (low - band) * Math.min(1, 4400 / rate);
    const paper = (low - band) * (isTorn ? 0.3 + snap * 1.7 : 0);
    // The whole case shakes, low down, each time that the knives come round.
    dull += (noise * (isTorn ? 1 : 0) - dull) * Math.min(1, 900 / rate);
    const rumble = dull * (1 + Math.sin(turn * Math.PI * 0.5)) * 1.6;

    const all = power * (buzz * 0.17 + whine * 0.07 + brushes * 0.06) + paper + rumble;
    const ends = Math.min(1, at / (0.01 * rate), (sound.length - at) / (0.05 * rate));
    sound[at] = Math.tanh(all * 1.15) * ends;
  }
  return sound;
}
