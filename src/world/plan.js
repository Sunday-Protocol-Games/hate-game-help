// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The building. A room is its corners, a floor and a ceiling, and wherever two rooms share an edge,
// they open into each other. Everything else here answers a question about that.

export const STEP = 0.55; // as high as anybody can step up
export const HEADROOM = 1.8;
const CLOSE = 1e-6;
const FEET = 0.15; // as much room as anybody needs on a stair, however wide he is above it

const key = ([x, y]) => `${x.toFixed(3)},${y.toFixed(3)}`;
const same = (a, b) => key(a) === key(b);

/** Whether the point `p` is on the line from `a` to `b`, and not at an end of it. */
function isBetween(p, a, b) {
  const [across, down] = [b[0] - a[0], b[1] - a[1]];
  const length = Math.hypot(across, down);
  const beside = ((p[0] - a[0]) * down - (p[1] - a[1]) * across) / length;
  const along = ((p[0] - a[0]) * across + (p[1] - a[1]) * down) / length;
  if (!(Math.abs(beside) < 1e-4 && along > 0 && along < length)) return false;
  return !same(p, a) && !same(p, b);
}

function boundsOf(corners) {
  const [xs, ys] = [corners.map(([x]) => x), corners.map(([, y]) => y)];
  return {
    west: Math.min(...xs),
    east: Math.max(...xs),
    north: Math.min(...ys),
    south: Math.max(...ys),
  };
}

const edgesOf = (corners) =>
  corners.map((corner, at) => [corner, corners[(at + 1) % corners.length]]);

export class Plan {
  constructor(level) {
    this.level = level;
    this.gravity = level.gravity ?? 1;
    this.lines = [];
    this.rooms = level.rooms.map((room, index) => ({
      light: 1,
      ...room,
      index,
      look: { ...level.look, ...room.look },
      opensTo: room.ceiling,
      within: boundsOf(room.corners),
      lines: [],
    }));
    for (const room of this.rooms) if (this.#beginsShut(room)) room.ceiling = room.floor;
    this.#join();
    this.extent = this.#measure();
  }

  /** The part of the map that anybody can get to, in meters. The view out of a window goes on for ever. */
  #measure() {
    const inside = this.level.rooms.filter(({ look }) => look?.wall !== 'sky');
    const xs = inside.flatMap(({ corners }) => corners.map(([x]) => x));
    const ys = inside.flatMap(({ corners }) => corners.map(([, y]) => y));
    const [left, top] = [Math.floor(Math.min(...xs)) - 2, Math.floor(Math.min(...ys)) - 1];
    return {
      left,
      top,
      wide: Math.ceil(Math.max(...xs)) + 2 - left,
      tall: Math.ceil(Math.max(...ys)) + 2 - top,
    };
  }

  #beginsShut({ kind }) {
    return kind === 'door' || kind === 'gate' || kind === 'patch';
  }

  /**
   * Cuts every edge wherever a corner of another room touches it. After that, an edge that two rooms
   * share is the same edge in both, and is one line with a room on each side.
   */
  #join() {
    const signs = this.level.signs ?? [];
    const points = [
      ...this.rooms.flatMap(({ corners }) => corners),
      ...signs.flatMap(({ from, to }) => [from, to]),
    ];
    const found = new Map();
    for (const room of this.rooms) {
      const within = this.rooms.filter(({ inside }) => inside === room.name);
      for (const [a, b] of [room, ...within].flatMap(({ corners }) => edgesOf(corners))) {
        const from = ([x, y]) => Math.hypot(x - a[0], y - a[1]);
        const cuts = points
          .filter((point) => isBetween(point, a, b))
          .sort((p, q) => from(p) - from(q));
        const stops = [a, ...cuts, b].filter((stop, at, all) => !at || !same(stop, all[at - 1]));
        for (let at = 0; at + 1 < stops.length; at++)
          this.#addLine(found, room, stops[at], stops[at + 1]);
      }
    }
    for (const line of this.lines) {
      line.sign = signs.find(({ from, to }) => {
        const on = (p) => same(p, from) || same(p, to) || isBetween(p, from, to);
        return on([line.ax, line.ay]) && on([line.bx, line.by]);
      });
      line.wall = line.rooms.length === 1;
    }
  }

  #addLine(found, room, a, b) {
    const name = [key(a), key(b)].sort().join(' ');
    let line = found.get(name);
    if (!line) {
      const [ax, ay, bx, by] = [...a, ...b];
      const length = Math.hypot(bx - ax, by - ay);
      line = { ax, ay, bx, by, length, rooms: [] };
      found.set(name, line);
      this.lines.push(line);
    }
    line.rooms.push(room);
    room.lines.push(line);
  }

  room(name) {
    return this.rooms.find((room) => room.name === name);
  }

  /** The room that a point is in, by counting how many of its walls are to the east: odd is inside. */
  roomAt(x, y) {
    return this.rooms.find((room) => {
      const { west, east, north, south } = room.within;
      if (x < west || x > east || y < north || y > south) return false; // most of them, and at once
      let odd = false;
      for (const { ax, ay, bx, by } of room.lines) {
        if (ay > y !== by > y && x < ax + ((y - ay) / (by - ay)) * (bx - ax)) odd = !odd;
      }
      return odd;
    });
  }

  /** The opening that a line leaves: the higher of its two floors, and the lower of its ceilings. */
  opening({ rooms: [a, b] }, doorsOpen = false) {
    const top = (room) =>
      doorsOpen && !room.isShut && (room.kind === 'door' || room.kind === 'gate')
        ? room.opensTo
        : room.ceiling;
    return { floor: Math.max(a.floor, b.floor), ceiling: Math.min(top(a), top(b)) };
  }

  /** Whether somebody whose feet are at `z` is stopped by a line. */
  stops(line, z, doorsOpen) {
    if (line.wall) return true;
    const { floor, ceiling } = this.opening(line, doorsOpen);
    return floor - z > STEP || ceiling - Math.max(z, floor) < HEADROOM;
  }

  /**
   * Whether a line is only the stair after the next one. Somebody wide, on the first stair, would
   * otherwise be stopped by the second, and stand there for the rest of the day.
   */
  #isNextStair(line, z) {
    if (line.wall) return false;
    const { floor, ceiling } = this.opening(line);
    const lower = Math.min(...line.rooms.map((room) => room.floor));
    const isBeyondOne = lower > z + CLOSE && lower - z <= STEP && floor - lower <= STEP;
    return isBeyondOne && ceiling - floor >= HEADROOM;
  }

  /** Moves somebody, who is as wide as twice `radius`, and slides along whatever is in the way. */
  move(body, across, down) {
    const z = body.footing ?? body.z;
    body.x += across;
    body.y += down;
    for (let again = 0; again < 3; again++) {
      let touched = false;
      for (const line of this.lines) {
        const { ax, ay, bx, by, length } = line;
        const along = ((body.x - ax) * (bx - ax) + (body.y - ay) * (by - ay)) / length ** 2;
        const at = Math.max(0, Math.min(1, along));
        const [offX, offY] = [body.x - ax - at * (bx - ax), body.y - ay - at * (by - ay)];
        const far = Math.hypot(offX, offY);
        const radius = this.#isNextStair(line, z) ? FEET : body.radius;
        if (far >= radius || far < CLOSE || !this.stops(line, z)) continue;
        body.x += (offX / far) * (radius - far);
        body.y += (offY / far) * (radius - far);
        touched = true;
      }
      if (!touched) break;
    }
    body.room = this.roomAt(body.x, body.y) ?? body.room;
  }

  /**
   * How far something gets from `a` to `b`, from 0 to 1, before a wall, a floor or a ceiling is in the
   * way. Both are points in the air, with an x, a y and a z.
   */
  reach(a, b) {
    let nearest = 1;
    const [across, down] = [b.x - a.x, b.y - a.y];
    for (const line of this.lines) {
      const at = crossing(a.x, a.y, across, down, line);
      if (at < 0 || at >= nearest) continue;
      if (!line.wall) {
        const z = a.z + (b.z - a.z) * at;
        const { floor, ceiling } = this.opening(line);
        if (z > floor && z < ceiling) continue;
      }
      nearest = at;
    }
    return nearest;
  }

  sees(a, b) {
    return this.reach(a, b) === 1;
  }
}

/** Where a path that starts at x, y crosses a line, in lengths of the path, or -1 if it doesn't. */
export function crossing(x, y, across, down, { ax, ay, bx, by }) {
  const [wide, tall] = [bx - ax, by - ay];
  const slant = across * tall - down * wide;
  if (Math.abs(slant) < 1e-12) return -1;
  const at = ((ax - x) * tall - (ay - y) * wide) / slant;
  const along = ((ax - x) * down - (ay - y) * across) / slant;
  return at >= 0 && along >= -CLOSE && along <= 1 + CLOSE ? at : -1;
}
