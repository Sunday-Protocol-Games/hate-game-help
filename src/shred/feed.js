// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// How long each part takes, in seconds. The sound (src/sound/shredding.js) goes by these too.
export const ARRIVES = 0.24;
export const FEEDS = 1.05;
export const LEAVES = 0.34;
export const LASTS = ARRIVES + FEEDS + LEAVES;

/**
 * What the shredder is doing. It comes up from below, takes the page, and goes. All of these go from 0 to
 * 1: `risen` is how far up the machine is, and `fed` is how much of the page has gone in.
 */
export class Feed {
  time = 0;

  step(seconds) {
    this.time += seconds;
  }

  get risen() {
    if (this.time < ARRIVES) return 1 - (1 - this.time / ARRIVES) ** 3; // quickly, and then it settles
    return 1 - Math.max(0, Math.min(1, (this.time - ARRIVES - FEEDS) / LEAVES)) ** 2;
  }

  /** The knives take hold of it slowly, and after that they only go at one speed. */
  get fed() {
    const part = Math.max(0, Math.min(1, (this.time - ARRIVES) / FEEDS));
    const [grip, speed] = [0.15, 1 / (1 - 0.15 / 2)];
    return part < grip ? (speed * part ** 2) / (2 * grip) : 1 - speed * (1 - part);
  }

  get isFeeding() {
    return this.fed > 0 && this.fed < 1;
  }

  get isGone() {
    return this.time >= LASTS;
  }
}
