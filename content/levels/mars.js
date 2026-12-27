// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// Hell's branch on Mars. The rent was low, and nobody has ever come in, so nothing here has ever been
// used. There's less than half as much weight as at home: whoever is thrown takes a while to land. A
// yard with a rim around it has the office's domes on four sides, and each dome has a visitors' book.

import { block, box, door, GREEN, LAMP, light, WELL_EQUIPPED, WHITE } from './shapes.js';

const YARD = 'the yard';
const RECEPTION = 'the reception';
const GROW = 'the greenhouse';
const MESS = 'the canteen';
const VIEW = 'the viewing lounge';
const WIDE = 12; // from the middle of the yard to each side of it
const SLANT = Math.tan(Math.PI / 8);
const SIDES = [0, 1, 2, 3, 4, 5, 6, 7];

// Side 0 is south, and they go around clockwise, as they do in the waiting rooms.
const on = (side, x, y) => {
  const turn = (side * Math.PI) / 4;
  return [x * Math.cos(turn) - y * Math.sin(turn), x * Math.sin(turn) + y * Math.cos(turn)];
};
const at = (side, x, y, more = {}) => {
  const [east, south] = on(side, x, y);
  return { x: east, y: south, ...more };
};
const turned = (side, west, near, east, far) =>
  box(west, near, east, far).map(([x, y]) => on(side, x, y));

const inside = { wall: 'panel', floor: 'deck', ceiling: 'slats', riser: 'panel' };
const hatch = (side, near, wide = 1.2, more = {}) =>
  door('a hatch', turned(side, -wide, near, wide, near + 0.4), {
    ...more,
    look: { ...inside, upper: 'hatch' },
  });

const dome = (side, name, more = {}) => [
  hatch(side, WIDE),
  {
    name: 'a tube',
    corners: turned(side, -1.4, WIDE + 0.4, 1.4, 17),
    floor: 0,
    ceiling: 2.8,
    look: inside,
  },
  {
    name,
    corners: [
      [-2.4, 17],
      [2.4, 17],
      [6.4, 21],
      [6.4, 27],
      [2.4, 31],
      [-2.4, 31],
      [-6.4, 27],
      [-6.4, 21],
    ].map(([x, y]) => on(side, x, y)),
    floor: 0,
    ceiling: 5.6,
    light: 1.15,
    ...more,
    look: { ...inside, ...more.look },
  },
];

/** Up on the rim. A vent will throw you there, and so will a rope. */
const ledge = (side) => ({
  name: 'the rim',
  corners: turned(side, -3.4, WIDE, 3.4, 16),
  floor: 3.2,
  ceiling: 16,
  light: 1.8,
  isInDaylight: true,
  look: { wall: 'redrock', floor: 'regolith', ceiling: 'marsSky', riser: 'redrock' },
});

export default {
  id: 'mars',
  name: 'THE MARS OFFICE',
  next: 'sublet',
  gravity: 0.45,
  music: { crew: 'mars' },
  says: {
    arrived: 'The Mars office. Sign all three visitors’ books, and the basement opens.',
    called: 'You have signed the visitors’ book. You are on the first line.',
    allCalled: 'All three are signed. The basement is unlocked, off the reception.',
    unlocked: 'The basement is open.',
    lifted: 'Up you go.',
    goal: 'visitors’ book',
    wayOut: 'way to the basement',
    rooms: {
      [YARD]: 'Radio: “Hello? Is somebody there? We’ve been holding since 1974.”',
      [RECEPTION]: 'It’s your desk. They sent the same one. It still has the plastic on.',
      [GROW]: 'The ferns are doing very well. It’s only the people who never came.',
      [MESS]: 'Lunch was laid for forty. It was laid some time ago.',
      [VIEW]: 'You can see your house from here. It’s on fire, which is normal.',
      'the rim': 'Everybody ought to see it once. Nobody has.',
    },
  },
  bar: { counts: [{ of: 3, label: 'BOOKS SIGNED' }], goDown: 'DOWN TO THE BASEMENT' },
  start: at(0, 0, 25.6, { angle: -Math.PI / 2 }),
  look: { wall: 'redrock', floor: 'regolith', ceiling: 'marsSky', riser: 'redrock' },
  kit: WELL_EQUIPPED,

  rooms: [
    {
      name: YARD,
      corners: SIDES.map((side) => on(side, -WIDE * SLANT, WIDE)),
      floor: 0,
      ceiling: 16,
      light: 1.8,
      isInDaylight: true,
    },
    // Rocks, for getting behind.
    ...[
      [1, 0, 6.4, 1.5],
      [3, -0.6, 7, 2.2],
      [5, 0.4, 6.2, 1.5],
      [7, 0, 6.8, 2.2],
    ].map(([side, x, y, top]) =>
      block(
        YARD,
        [
          [-1.4, -0.7],
          [0.3, -1.2],
          [1.5, -0.3],
          [1, 1],
          [-0.8, 1.2],
        ].map(([dx, dy]) => on(side, x + dx, y + dy)),
        top,
        16,
        'redrock',
        'regolith',
      ),
    ),
    {
      name: 'the crater',
      inside: YARD,
      corners: SIDES.map((side) => on(side, -2.6 * SLANT, 2.6)),
      floor: -0.5,
      ceiling: 16,
      light: 1.4,
    },
    ...[3, 5].map((side) => ({
      name: 'a vent',
      inside: YARD,
      corners: turned(side, -1, 9, 1, 10.8),
      floor: 0.1,
      ceiling: 16,
      light: 1.6,
      lifts: 7.4,
      look: { floor: 'vent', riser: 'gate' },
    })),
    ledge(3),
    ledge(5),

    hatch(0, WIDE, 1.6),
    {
      name: RECEPTION,
      corners: turned(0, -7, WIDE + 0.4, 7, 22),
      floor: 0,
      ceiling: 4.4,
      light: 1.15,
      look: inside,
    },
    {
      name: 'the other desk',
      kind: 'table',
      inside: RECEPTION,
      corners: [
        [-3.5, 18.6],
        [-2.3, 17],
        [2.3, 17],
        [3.5, 18.6],
        [2.7, 18.6],
        [1.9, 17.7],
        [-1.9, 17.7],
        [-2.7, 18.6],
      ].map(([x, y]) => on(0, x, y)),
      floor: 1.05,
      ceiling: 4.4,
      look: { floor: 'counter', riser: 'desk' },
    },
    hatch(0, 22, 1.4),
    {
      name: 'the airlock',
      corners: turned(0, -2.4, 22.4, 2.4, 27),
      floor: 0,
      ceiling: 3.2,
      look: inside,
    },
    door('the basement door', turned(0, 7, 15.4, 7.4, 17.8), {
      needs: { called: 3 },
      look: { ...inside, upper: 'hatch' },
    }),
    {
      name: 'the basement stairs',
      corners: turned(0, 7.4, 14.4, 11, 18.8),
      floor: -0.4,
      ceiling: 2.6,
      light: 0.7,
      look: { wall: 'redrock', floor: 'slabs', ceiling: 'slats', riser: 'step' },
    },

    ...dome(2, GROW, { light: 1.3 }),
    ...[-3.6, 0, 3.6].map((x) =>
      block(GROW, turned(2, x - 0.7, 21.6, x + 0.7, 26), 0.8, 5.6, 'crates', 'mat'),
    ),
    ...dome(4, MESS),
    ...[21, 25].flatMap((y) => [
      block(MESS, turned(4, -4.6, y, -1.4, y + 1), 0.9, 5.6, 'panel'),
      block(MESS, turned(4, 1.4, y, 4.6, y + 1), 0.9, 5.6, 'panel'),
    ]),
    ...dome(6, VIEW, { ceiling: 9, look: { wall: 'marsSky', ceiling: 'marsSky', riser: 'panel' } }),
    ...[
      [-3, 23],
      [3, 23],
      [0, 26],
    ].map(([x, y]) =>
      block(VIEW, turned(6, x - 0.8, y - 0.5, x + 0.8, y + 0.5), 0.6, 9, 'velvet', 'rug'),
    ),
  ],

  signs: [
    {
      from: on(1, -2.4, WIDE),
      to: on(1, 2.4, WIDE),
      heights: [1.4, 3.4],
      lines: ['HELL', 'MARS BRANCH', 'PLEASE COME IN'],
    },
    {
      from: on(7, -2.4, WIDE),
      to: on(7, 2.4, WIDE),
      heights: [1.4, 3.4],
      lines: ['FOR RENT', '(BASEMENT)', '- LET -'],
    },
    {
      from: on(0, -7, 14),
      to: on(0, -7, 18),
      heights: [1.4, 3],
      lines: ['VISITORS TODAY: 0', 'VISITORS: 0'],
    },
    {
      from: on(0, -6.4, 22),
      to: on(0, -2.4, 22),
      heights: [1.4, 3],
      lines: ['H.E.L.P.', 'IS 140 MILLION', 'MILES AWAY'],
    },
    {
      from: on(0, 2.4, 22),
      to: on(0, 6.4, 22),
      heights: [1.4, 3],
      lines: ['BASEMENT >', 'TENANTS ONLY', 'PRAISE BE'],
    },
    {
      from: on(2, -2.2, 31),
      to: on(2, 2.2, 31),
      heights: [2.4, 4],
      lines: ['DO NOT WATER', 'THE STAFF'],
    },
    {
      from: on(4, -2.2, 31),
      to: on(4, 2.2, 31),
      heights: [2.4, 4],
      lines: ['TODAY:', 'DUST', 'WITH A SIDE'],
    },
  ],

  lights: [
    light(0, 0, 6, 13, [1, 0.7, 0.45], 0.85),
    ...[1, 3, 5, 7].map((side) =>
      at(side, 0, 9.4, { z: 2.6, reach: 8, color: [1, 0.55, 0.28], power: 0.8 }),
    ),
    at(0, -4, 15, { z: 3.6, reach: 7, color: WHITE, power: 0.85 }),
    at(0, 4, 19.6, { z: 3.6, reach: 7, color: WHITE, power: 0.85 }),
    at(0, 0, 24.8, { z: 2.8, reach: 5, color: LAMP, power: 0.9 }),
    at(0, 9, 16.6, { z: 1.6, reach: 4, color: [1, 0.3, 0.16], power: 0.9 }),
    ...[2, 4, 6].map((side) => at(side, 0, 14.6, { z: 2.4, reach: 4, color: WHITE, power: 0.7 })),
    at(2, 0, 21, { z: 4.4, reach: 8, color: GREEN, power: 0.9, lamp: 'grow' }),
    at(2, 0, 28.6, { z: 3.4, reach: 7, color: GREEN, power: 0.9 }),
    at(4, 0, 20, { z: 4.4, reach: 7, color: WHITE, power: 0.8, lamp: 'mess' }),
    at(4, 0, 27.6, { z: 4.4, reach: 7, color: LAMP, power: 0.8 }),
    at(6, 0, 20, { z: 4, reach: 7, color: LAMP, power: 0.8 }),
    at(6, 0, 28, { z: 4, reach: 7, color: [1, 0.55, 0.28], power: 0.8 }),
  ],

  things: [
    at(3, 0, 14.6, { kind: 'form', needsRope: true }),
    at(5, 0, 14.6, { kind: 'terms', tool: true, needsRope: true }),
    at(3, 2.4, 14.4, { kind: 'coffee', needsRope: true }),
    at(5, 2.4, 14.4, { kind: 'mail', needsRope: true }),
    ...[
      ['coffee', 0, -6, 20.6],
      ['labels', 0, 6, 20.6],
      ['paper', 0, -6, 13.6],
      ['labels', 1, 3, 10.6],
      ['coffee', 7, 3, 10.6],
      ['foam', 3, -3.6, 10],
      ['paper', 5, 3.6, 10],
      ['coffee', 2, 5.4, 24],
      ['paper', 2, -5.4, 24],
      ['charge', 2, 1.8, 28.8],
      ['mail', 4, -5.4, 23.4],
      ['coffee', 4, 5.4, 27],
      ['labels', 4, 0, 23],
      ['coffee', 6, -5.4, 25],
      ['paper', 6, 5.4, 25],
      ['foam', 6, 1.8, 29],
      ['labels', 6, -1.8, 29],
    ].map(([kind, side, x, y]) => at(side, x, y, { kind })),
  ],
  callers: [
    at(2, 0, 28.6, {
      look: 'book',
      dims: 'grow',
      brings: [
        at(2, -4.6, 19.8, { kind: 'apprentice' }),
        at(2, 4.6, 19.8, { kind: 'apprentice' }),
        at(2, 0, 19, { kind: 'drywaller' }),
      ],
    }),
    at(4, 0, 28.6, {
      look: 'book',
      dims: 'mess',
      brings: [
        at(4, 0, 19, { kind: 'welder' }),
        at(3, 0, 5, { kind: 'nailer' }),
        at(5, 0, 5, { kind: 'hauler' }),
      ],
    }),
    at(6, 0, 28.8, {
      look: 'book',
      says: 'You sign the book. Something that isn’t a visitor has noticed.',
      brings: [
        at(6, -4, 21, { kind: 'sword' }),
        at(6, 4, 21, { kind: 'sword' }),
        at(6, 0, 19, { kind: 'inspector' }),
      ],
    }),
  ],
  lastCall: [
    at(0, -5, 14, { kind: 'sword' }),
    at(0, 5, 14, { kind: 'sword' }),
    at(0, 0, 14, { kind: 'foreman' }),
    at(1, 0, 3.4, { kind: 'drywaller' }),
  ],
  furniture: [
    at(0, 0, 16.6, { kind: 'fern' }),
    at(0, -6.2, 21.2, { kind: 'cooler' }),
    at(0, -2, 26, { kind: 'cooler' }),
    ...[-3.6, 0, 3.6].flatMap((x) =>
      [22.4, 23.8, 25.2].map((y) => at(2, x, y, { kind: 'fern', z: 0.8 })),
    ),
    at(4, 5, 21, { kind: 'cooler' }),
    at(6, -5, 28, { kind: 'fern' }),
    at(6, 5, 28, { kind: 'fern' }),
    at(1, -3.4, 10.4, { kind: 'truck' }),
  ],
  posts: [at(3, -2, 13), at(5, -2, 13), at(1, 3.4, 11), at(7, -3.4, 11)],
  seats: [at(0, -5, 18), at(0, -5, 16), at(0, 5, 18), at(4, 0, 22), at(4, 0, 26)],
  later: [
    at(4, -1.6, 7.6, { kind: 'hauler', wakes: YARD }),
    at(2, 0, 8, { kind: 'drywaller', wakes: YARD }),
    at(6, 0, 8, { kind: 'nailer', wakes: YARD }),
    at(2, 2, 27.4, { kind: 'apprentice', wakes: GROW }),
    at(2, -2, 27.4, { kind: 'apprentice', wakes: GROW }),
    at(4, 0, 27.4, { kind: 'welder', wakes: MESS }),
    at(4, -4, 27.4, { kind: 'nailer', wakes: MESS }),
    at(6, 3, 25, { kind: 'inspector', wakes: VIEW }),
    at(6, -3, 25.4, { kind: 'hauler', wakes: VIEW }),
    at(6, 0, 29.4, { kind: 'sword', wakes: VIEW }),
    at(4, 3, 7.6, { kind: 'nailer', wakes: YARD }),
    at(2, 5, 27, { kind: 'foreman', wakes: GROW }),
    at(4, 4, 27.4, { kind: 'drywaller', wakes: MESS }),
    at(3, 0, 5, { kind: 'inspector', wakes: YARD }),
    at(6, 5, 21.6, { kind: 'sword', wakes: VIEW }),
    at(2, 5, 21, { kind: 'apprentice', wakes: GROW }),
  ],
  exits: [{ room: 'the basement stairs', says: 'Down to the basement. It’s singing.' }],
  elevator: at(0, 9.4, 16.6),
};
