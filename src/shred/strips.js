// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

const CLIMBS_FOR = 0.8; // seconds, from the foot of the picture to the top
export const TALL = 0.1; // how much of the picture the machine hides, which is where the cutting is done
const [SHORTEST, LONGEST] = [0.16, 0.34]; // of a strip, in heights of the picture
const PULL = 3.4; // heights, for each second, for each second
const DRIFTS = 0.09; // heights a second, at the most, to either side
const TURNS = 9; // how quickly a strip turns over, at the most

/**
 * How a picture is shredded. The machine climbs it from the foot to the top. Above the knives, it's still a
 * picture. Below them, it's in strips, and each hangs there until the knives have passed the top of it, and
 * then it falls, and drifts, and turns over.
 *
 * Everything is measured in heights of the picture: 0 is the top, and 1 is the foot. This knows nothing
 * about a screen, so a test can shred without one.
 */
export class Strips {
  time = 0;

  /** `count` is how many strips there are across. No two are cut off at the same places. */
  constructor(count, random = Math.random) {
    this.all = [];
    for (let column = 0; column < count; column++) {
      let bottom = 1;
      while (bottom > 0) {
        const top = Math.max(0, bottom - SHORTEST - random() * (LONGEST - SHORTEST));
        const [drift, turns] = [(random() * 2 - 1) * DRIFTS, (random() * 2 - 1) * TURNS];
        this.all.push({ column, top, bottom, drift, turns });
        bottom = top;
      }
    }
  }

  /** Where the knives are. They start below the picture, and stop above it. */
  get cut() {
    return 1 + TALL - (this.time / CLIMBS_FOR) * (1 + TALL * 2);
  }

  step(seconds) {
    this.time += seconds;
  }

  /**
   * Every strip below the knives. `down` and `across` are how far it has gone, and `turn` is how far
   * round, where half a turn shows the back of it.
   */
  get falling() {
    const { cut } = this;
    return this.all
      .filter(({ bottom }) => bottom > cut)
      .map((strip) => {
        const loose = Math.max(0, ((strip.top - cut) / (1 + TALL * 2)) * CLIMBS_FOR);
        return {
          ...strip,
          top: Math.max(strip.top, cut),
          down: (PULL * loose ** 2) / 2,
          across: strip.drift * loose,
          turn: strip.turns * loose,
        };
      })
      .filter(({ top, down }) => top + down < 1);
  }

  get isGone() {
    return this.cut < -TALL && this.falling.length === 0;
  }
}
