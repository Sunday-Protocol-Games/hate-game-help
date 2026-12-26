// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { crossing } from '../world/plan.js';

const COARSE = 0.25; // meters; the lamps are worked out this finely
const FINE = 2; // and smoothed to twice that
const HANGS = 2.3; // how high a lamp is above its floor, unless it says otherwise

/**
 * How light it is everywhere, in three colors. Each lamp is worked out once, square by square, with a
 * straight line to see whether a wall is in the way: that's what makes a doorway throw its shape on the
 * floor. After that, to light a stone or a face is only to look it up.
 */
export class Lighting {
  #groups = new Map(); // each lamp's name, and what it lights
  #still; // everything together, without whatever moves
  #was = '';

  constructor(plan, lights) {
    this.plan = plan;
    this.lights = lights;
    const { left, top, wide, tall } = plan.extent;
    [this.left, this.top] = [left, top];
    [this.wide, this.tall] = [wide / COARSE, tall / COARSE];
    this.across = this.wide * FINE;
    this.#still = new Float32Array(this.wide * this.tall * FINE * FINE * 3);
    this.now = new Float32Array(this.#still.length);
    this.survey();
  }

  /** Has to be done again when a wall comes down. */
  survey() {
    const { plan } = this;
    const rooms = Array.from({ length: this.wide * this.tall }, (_, cell) =>
      plan.roomAt(
        this.left + ((cell % this.wide) + 0.5) * COARSE,
        this.top + (Math.floor(cell / this.wide) + 0.5) * COARSE,
      ),
    );
    this.#groups = new Map([['', this.#dark(rooms)]]);
    for (const light of this.lights) {
      const name = light.lamp ?? '';
      if (!this.#groups.has(name))
        this.#groups.set(name, new Float32Array(this.wide * this.tall * 3));
      this.#shine(light, rooms, this.#groups.get(name));
    }
    this.#was = '';
  }

  /** What there is when no lamp is lit: a little, and it's violet. */
  #dark(rooms) {
    const map = new Float32Array(this.wide * this.tall * 3);
    rooms.forEach((room, cell) => {
      const some = room?.light ?? 0.3;
      map.set([0.27 * some, 0.21 * some, 0.38 * some], cell * 3);
    });
    return map;
  }

  #shine({ x, y, z, reach, color, power = 1 }, rooms, map) {
    const { plan } = this;
    const from = { x, y, z: z ?? (plan.roomAt(x, y)?.floor ?? 0) + HANGS };
    const near = plan.lines.filter((line) => crossesNear(line, x, y, reach));
    const [firstX, lastX] = [x - reach, x + reach].map((at) =>
      Math.floor((at - this.left) / COARSE),
    );
    const [firstY, lastY] = [y - reach, y + reach].map((at) =>
      Math.floor((at - this.top) / COARSE),
    );
    for (let row = Math.max(0, firstY); row <= Math.min(this.tall - 1, lastY); row++) {
      for (let column = Math.max(0, firstX); column <= Math.min(this.wide - 1, lastX); column++) {
        const room = rooms[row * this.wide + column];
        if (!room) continue;
        const to = {
          x: this.left + (column + 0.5) * COARSE,
          y: this.top + (row + 0.5) * COARSE,
          z: room.floor + 0.9,
        };
        const far = Math.hypot(to.x - x, to.y - y) / reach;
        if (far >= 1 || isHidden(plan, near, from, to)) continue;
        const bright = (1 - far * far) ** 2 * power;
        for (let part = 0; part < 3; part++)
          map[(row * this.wide + column) * 3 + part] += color[part] * bright;
      }
    }
  }

  /** `lamps` says how bright each named lamp is now. `moving` are lights that are only there a moment. */
  update(lamps, moving) {
    const is = [...this.#groups.keys()].map((name) => (lamps[name] ?? 1).toFixed(2)).join();
    if (is !== this.#was) {
      this.#was = is;
      this.#smooth(lamps);
    }
    this.now.set(this.#still);
    for (const { x, y, reach, color, power } of moving) {
      const cells = Math.ceil((reach / COARSE) * FINE);
      const [middleX, middleY] = [
        Math.floor(((x - this.left) / COARSE) * FINE),
        Math.floor(((y - this.top) / COARSE) * FINE),
      ];
      for (let down = -cells; down <= cells; down++) {
        for (let over = -cells; over <= cells; over++) {
          const far = Math.hypot(over, down) / cells;
          const at = ((middleY + down) * this.across + middleX + over) * 3;
          if (far >= 1 || at < 0 || at >= this.now.length) continue;
          for (let part = 0; part < 3; part++)
            this.now[at + part] += color[part] * power * (1 - far * far) ** 2;
        }
      }
    }
  }

  #smooth(lamps) {
    const sum = new Float32Array(this.wide * this.tall * 3);
    for (const [name, map] of this.#groups) {
      const bright = name ? (lamps[name] ?? 1) : 1;
      for (let at = 0; at < sum.length; at++) sum[at] += map[at] * bright;
    }
    for (let row = 0; row < this.tall * FINE; row++) {
      for (let column = 0; column < this.across; column++) {
        const [x, y] = [(column + 0.5) / FINE - 0.5, (row + 0.5) / FINE - 0.5];
        const [x0, y0] = [Math.max(0, Math.floor(x)), Math.max(0, Math.floor(y))];
        const [x1, y1] = [Math.min(this.wide - 1, x0 + 1), Math.min(this.tall - 1, y0 + 1)];
        const [overX, overY] = [Math.max(0, x - x0), Math.max(0, y - y0)];
        for (let part = 0; part < 3; part++) {
          const get = (cx, cy) => sum[(cy * this.wide + cx) * 3 + part];
          const top = get(x0, y0) * (1 - overX) + get(x1, y0) * overX;
          const bottom = get(x0, y1) * (1 - overX) + get(x1, y1) * overX;
          this.#still[(row * this.across + column) * 3 + part] =
            gentle(top * (1 - overY) + bottom * overY) * 256;
        }
      }
    }
  }

  /** Where in `now` the light at a point is. */
  at(x, y) {
    const column = ((x - this.left) * (FINE / COARSE)) | 0;
    const row = ((y - this.top) * (FINE / COARSE)) | 0;
    const inside = column >= 0 && row >= 0 && column < this.across && row < this.tall * FINE;
    return inside ? (row * this.across + column) * 3 : 0;
  }
}

/** Two lamps together are brighter than one, and never white. */
function gentle(bright) {
  return bright < 0.6 ? bright : 0.6 + (1 - Math.exp(-(bright - 0.6) * 1.4)) * 0.45;
}

function crossesNear({ ax, ay, bx, by, length }, x, y, reach) {
  const along = Math.max(
    0,
    Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / length ** 2),
  );
  return Math.hypot(x - ax - along * (bx - ax), y - ay - along * (by - ay)) < reach;
}

function isHidden(plan, lines, from, to) {
  const [across, down] = [to.x - from.x, to.y - from.y];
  return lines.some((line) => {
    const at = crossing(from.x, from.y, across, down, line);
    if (at < 0 || at > 1) return false;
    if (line.wall) return true;
    const z = from.z + (to.z - from.z) * at;
    const { floor, ceiling } = plan.opening(line);
    return z < floor || z > ceiling;
  });
}
