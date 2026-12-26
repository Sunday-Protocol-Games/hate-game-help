// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { STEP, crossing } from './plan.js';

const CELL = 0.5; // meters
const LONGEST_DROP = 1.7;
const ROOM_TO_STAND = 0.3;
const WAYS = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
  [1, 1],
  [-1, 1],
  [-1, -1],
  [1, -1],
];

/**
 * How to get from anywhere to anywhere. The building is covered in small squares, and each knows which
 * of its eight neighbors somebody could walk to. A flood from the place that's wanted then says how
 * many steps away every square is, and to get there is to keep going down.
 */
export class Ways {
  constructor(plan) {
    this.plan = plan;
    const xs = plan.lines.flatMap(({ ax, bx }) => [ax, bx]).filter((x) => x < 40);
    const ys = plan.lines.flatMap(({ ay, by }) => [ay, by]).filter((y) => y > -20 && y < 60);
    this.left = Math.min(...xs);
    this.top = Math.min(...ys);
    this.wide = Math.ceil((Math.max(...xs) - this.left) / CELL);
    this.tall = Math.ceil((Math.max(...ys) - this.top) / CELL);
    this.survey();
  }

  /** Has to be done again when a wall comes down. A door doesn't count, because they all open. */
  survey() {
    const { plan, wide, tall } = this;
    const near = this.#linesNear();
    this.floors = new Float32Array(wide * tall).fill(NaN);
    for (let cell = 0; cell < wide * tall; cell++) {
      const { x, y } = this.middle(cell);
      const room = plan.roomAt(x, y);
      if (!room || room.kind === 'table' || room.look.floor === 'fire') continue;
      const tight = near[cell].some(
        (line) => plan.stops(line, room.floor, true) && distanceTo(line, x, y) < ROOM_TO_STAND,
      );
      if (!tight) this.floors[cell] = room.floor;
    }
    this.next = Array.from(this.floors, (_, cell) =>
      WAYS.map(([across, down], way) => {
        const to = this.#beside(cell, across, down);
        if (to < 0 || !this.#canWalk(cell, to, near[cell])) return -1;
        if (way < 4) return to;
        const corners = [this.#beside(cell, across, 0), this.#beside(cell, 0, down)];
        return corners.every((corner) => this.#canWalk(cell, corner, near[cell])) ? to : -1;
      }),
    );
    this.from = this.floors.length ? Array.from(this.floors, () => []) : [];
    this.next.forEach((all, cell) => all.forEach((to) => to >= 0 && this.from[to].push(cell)));
  }

  #beside(cell, across, down) {
    const x = (cell % this.wide) + across;
    const y = Math.floor(cell / this.wide) + down;
    return x < 0 || y < 0 || x >= this.wide || y >= this.tall ? -1 : y * this.wide + x;
  }

  /** The walls and edges that are close enough to each square to matter to it. */
  #linesNear() {
    const near = Array.from({ length: this.wide * this.tall }, () => []);
    const at = (value, from) => Math.floor((value - from) / CELL);
    for (const line of this.plan.lines) {
      const [left, right] = [Math.min(line.ax, line.bx), Math.max(line.ax, line.bx)];
      const [top, bottom] = [Math.min(line.ay, line.by), Math.max(line.ay, line.by)];
      const lastRow = Math.min(this.tall - 1, at(bottom, this.top) + 1);
      const lastColumn = Math.min(this.wide - 1, at(right, this.left) + 1);
      for (let row = Math.max(0, at(top, this.top) - 1); row <= lastRow; row++)
        for (let column = Math.max(0, at(left, this.left) - 1); column <= lastColumn; column++)
          near[row * this.wide + column].push(line);
    }
    return near;
  }

  /** Whether somebody could stand exactly here, and not only near it. */
  isOpen({ x, y }) {
    const [column, row] = [Math.floor((x - this.left) / CELL), Math.floor((y - this.top) / CELL)];
    const cell = this.#beside(row * this.wide + column, 0, 0);
    return cell >= 0 && !Number.isNaN(this.floors[cell]);
  }

  #canWalk(from, to, near) {
    const rise = this.floors[to] - this.floors[from];
    if (!(rise <= STEP && rise >= -LONGEST_DROP)) return false; // NaN, where nobody can stand, is neither
    const [a, b] = [this.middle(from), this.middle(to)];
    return !near.some(
      (line) =>
        crossing(a.x, a.y, b.x - a.x, b.y - a.y, line) >= 0 &&
        crossing(a.x, a.y, b.x - a.x, b.y - a.y, line) <= 1 &&
        this.plan.stops(line, Math.max(this.floors[from], this.floors[to] - STEP), true),
    );
  }

  middle(cell) {
    return {
      x: this.left + ((cell % this.wide) + 0.5) * CELL,
      y: this.top + (Math.floor(cell / this.wide) + 0.5) * CELL,
    };
  }

  /** The nearest square to a point where somebody can stand. */
  cellAt(x, y) {
    let best = -1;
    let nearest = Infinity;
    const [column, row] = [Math.floor((x - this.left) / CELL), Math.floor((y - this.top) / CELL)];
    for (let down = -2; down <= 2; down++) {
      for (let across = -2; across <= 2; across++) {
        const cell = this.#beside(row * this.wide + column, across, down);
        if (cell < 0 || Number.isNaN(this.floors[cell])) continue;
        const middle = this.middle(cell);
        const far = Math.hypot(middle.x - x, middle.y - y);
        if (far < nearest) [best, nearest] = [cell, far];
      }
    }
    return best;
  }

  /** How many steps every square is from a point. */
  flood({ x, y }) {
    const steps = new Int32Array(this.floors.length).fill(-1);
    const start = this.cellAt(x, y);
    if (start < 0) return steps;
    steps[start] = 0;
    const queue = [start];
    for (let at = 0; at < queue.length; at++) {
      for (const cell of this.from[queue[at]]) {
        if (steps[cell] >= 0) continue;
        steps[cell] = steps[queue[at]] + 1;
        queue.push(cell);
      }
    }
    return steps;
  }

  /** Where to walk next, `ahead` squares on, toward wherever `steps` was flooded from. */
  toward(steps, { x, y }, ahead = 1) {
    let cell = this.cellAt(x, y);
    for (let step = 0; step < ahead && cell >= 0; step++) {
      const lower = this.next[cell].filter(
        (to) => to >= 0 && steps[to] >= 0 && steps[to] < steps[cell],
      );
      if (!lower.length) break;
      cell = lower.reduce((best, to) => (steps[to] < steps[best] ? to : best));
    }
    return cell < 0 ? { x, y } : this.middle(cell);
  }
}

function distanceTo({ ax, ay, bx, by, length }, x, y) {
  const along = ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / length ** 2;
  const at = Math.max(0, Math.min(1, along));
  return Math.hypot(x - ax - at * (bx - ax), y - ay - at * (by - ay));
}
