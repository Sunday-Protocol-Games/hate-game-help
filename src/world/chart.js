// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { crossing } from './plan.js';

const RAYS = 48;
const WIDE = 0.92; // how far to each side of straight ahead, in meters for each meter: what the screen shows
const MOST_ROOMS = 40;
const GOLDEN = 0.618034;
const NOTICES_WITHIN = 30; // meters

/**
 * What he has seen of a building, for the map. Lines are kept by their number in the plan, so that what
 * was learned before a break is still known after it.
 *
 * It finds things out as the picture does (see src/picture/caster.js), with fewer columns, and without
 * drawing any of them. A map that was filled in by the picture would have been less work, but then a game
 * without a picture would play differently, and the tests are games without a picture.
 */
export class Chart {
  #turn = 0;

  constructor(plan, { lines = [], rooms = [], marks = [] } = {}) {
    this.plan = plan;
    this.lines = new Set(lines);
    this.rooms = new Set(rooms); // that he has been in
    this.marks = new Set(marks); // the names of whatever else he has noticed
    this.numbers = new Map(plan.lines.map((line, number) => [line, number]));
  }

  hasSeen(line) {
    return this.lines.has(this.numbers.get(line));
  }

  /** `places` are what there is to notice: each has a name, and an x, a y and a z. */
  look({ x, y, eye, angle, room }, places = []) {
    this.rooms.add(room.index);
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    // Each time, the rays go between the ones before. In a second, there are no gaps.
    this.#turn = (this.#turn + GOLDEN) % 1;
    for (let ray = 0; ray < RAYS; ray++) {
      const aside = (((ray + this.#turn) / RAYS) * 2 - 1) * WIDE;
      this.#follow({ x, y, eye, room }, cos - sin * aside, sin + cos * aside);
    }
    for (const { name, ...place } of places) {
      if (this.marks.has(name)) continue;
      const [across, down] = [place.x - x, place.y - y];
      const ahead = across * cos + down * sin;
      if (ahead < 0 || ahead > NOTICES_WITHIN) continue;
      if (Math.abs(down * cos - across * sin) > ahead * WIDE) continue;
      if (this.plan.sees({ x, y, z: eye }, { ...place, z: place.z + 1 })) this.marks.add(name);
    }
  }

  /**
   * One ray, from room to room. `low` and `high` are the slopes that he can still see between: a step
   * raises the one, a doorway lowers the other, and when they meet, there's no more to see.
   */
  #follow({ x, y, eye, room }, across, down) {
    let from = null;
    let passed = 0;
    let [low, high] = [-Infinity, Infinity];
    for (let looked = 0; looked < MOST_ROOMS; looked++) {
      let [far, hit] = [Infinity, null];
      for (const line of room.lines) {
        if (line === from) continue;
        const at = crossing(x, y, across, down, line);
        if (at >= passed && at < far) [far, hit] = [at, line];
      }
      if (!hit) return;
      this.lines.add(this.numbers.get(hit));
      if (hit.wall) return;
      const next = hit.rooms[0] === room ? hit.rooms[1] : hit.rooms[0];
      const { floor, ceiling } = this.plan.opening(hit);
      const near = Math.max(0.001, far); // he may be standing right on the line
      low = Math.max(low, (floor - eye) / near);
      high = Math.min(high, (ceiling - eye) / near);
      if (low >= high) return;
      [room, from, passed] = [next, hit, far];
    }
  }

  /** For whoever knows the word. */
  showAll(places = []) {
    for (const number of this.numbers.values()) this.lines.add(number);
    for (const { index } of this.plan.rooms) this.rooms.add(index);
    for (const { name } of places) this.marks.add(name);
  }
}
