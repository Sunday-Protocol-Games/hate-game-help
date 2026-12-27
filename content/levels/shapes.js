// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// The shapes that floors are made of. Everything is in meters: x goes east, and y goes south.

/** The corners of a plain room, from its west and north sides to its east and south ones. */
export const box = (west, north, east, south) => [
  [west, north],
  [east, north],
  [east, south],
  [west, south],
];

/** A square with its corners cut off, so that nobody can be stuck in one. `cut` is how much. */
export const cut = (west, north, east, south, by) => [
  [west + by, north],
  [east - by, north],
  [east, north + by],
  [east, south - by],
  [east - by, south],
  [west + by, south],
  [west, south - by],
  [west, north + by],
];

export const pillar = (inside, x, y, look = 'column', wide = 0.45) => ({
  name: 'a pillar',
  kind: 'solid',
  inside,
  corners: box(x - wide, y - wide, x + wide, y + wide),
  floor: 0,
  ceiling: 0,
  look: { upper: look },
});

/** Something that nobody can walk through, and that can be seen over if it's low enough. */
export const block = (inside, corners, top, ceiling, riser, floor = 'counter') => ({
  name: 'a shelf',
  kind: 'solid',
  inside,
  corners,
  floor: top,
  ceiling,
  look: { floor, riser },
});

export const door = (name, corners, more = {}) => ({
  name,
  kind: 'door',
  corners,
  floor: 0,
  ceiling: 2.6,
  ...more,
  look: { upper: 'door', wall: 'step', ...more.look },
});

/** Steps between two heights. `at(step)` gives the corners of each, from 0. */
export const steps = (many, from, to, at, more = {}) =>
  Array.from({ length: many }, (_, step) => ({
    name: 'the stairs',
    corners: at(step),
    floor: from + ((to - from) * (step + 1)) / (many + 1),
    ...more,
    look: { floor: 'slabs', riser: 'step', ...more.look },
  }));

export const FIRE = [1, 0.5, 0.18];
export const LAMP = [1, 0.8, 0.5];
export const GREEN = [0.5, 0.9, 0.55];
export const WHITE = [0.9, 0.92, 1];
export const GOLD = [1, 0.85, 0.5];

export const light = (x, y, z, reach, color, power = 0.9, lamp) => ({
  x,
  y,
  z,
  reach,
  color,
  power,
  lamp,
});

/** What nobody can be expected to go on without, from the second episode. */
export const WELL_EQUIPPED = {
  tools: ['printer', 'shredder', 'rope', 'tube', 'extinguisher', 'buffer'],
  supplies: { labels: 100, paper: 14, mail: 8, foam: 80, charge: 80 },
  patience: 85,
};
