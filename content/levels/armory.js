// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// The armory: one long nave, with a sword on every peg. They were signed out for the Battle of the Step,
// and never signed back in. Sign them in, on all three sheets, and the quartermaster will want to see
// whoever is responsible. He has the word, and it's behind his counter.

import {
  block,
  box,
  cut,
  door,
  FIRE,
  GOLD,
  light,
  pillar,
  steps,
  WELL_EQUIPPED,
  WHITE,
} from './shapes.js';

const NAVE = 'the nave';
const WEST = 'the west arm';
const EAST = 'the east arm';
const LOFT = 'the loft';
const COUNTER = 'the counter';
const TOP = 11;

export default {
  id: 'armory',
  name: 'THE ARMORY',
  next: 'archives',
  gravity: 0.45,
  music: { crew: 'armory', dale: 'step' },
  says: {
    arrived: 'The armory. Four hundred thousand swords. Sign them back in: three sheets.',
    called: 'Signed in. Some of them don’t want to be.',
    allCalled: 'They are all signed in. The counter is open, at the far end.',
    unlocked: 'Next.',
    bossComes: 'The quartermaster: “These were due back in the beginning.”',
    bossDown: 'The quartermaster is looking for another pen.',
    bossDone: 'The quartermaster has closed the window.',
    goal: 'signing sheet',
    wayOut: 'store behind the counter',
    rooms: {
      [NAVE]: 'It’s kept very clean. Every one of them has a tag with your address on it.',
      [LOFT]: 'From up here they look like a crowd that’s waiting for something.',
      [COUNTER]: 'PLEASE HAVE YOUR SWORD READY.',
    },
  },
  bar: { counts: [{ of: 3, label: 'SHEETS SIGNED' }], goDown: 'THE WORD IS BEHIND THE COUNTER' },
  start: { x: 8, y: -4, angle: Math.PI / 2 },
  look: { wall: 'swords', floor: 'marble', ceiling: 'vault', riser: 'step' },
  kit: WELL_EQUIPPED,

  rooms: [
    {
      name: 'the porch',
      corners: box(5, -6, 11, -0.4),
      floor: 0,
      ceiling: 4,
      look: { wall: 'marble', ceiling: 'slats' },
    },
    {
      name: 'the arch',
      corners: box(6, -0.4, 10, 0),
      floor: 0,
      ceiling: 3.4,
      look: { wall: 'step', upper: 'marble' },
    },
    { name: NAVE, corners: box(0, 0, 16, 42), floor: 0, ceiling: TOP, light: 1.6 },
    ...[7, 14, 27, 34].flatMap((y) => [
      block(NAVE, box(3.4, y, 5.8, y + 2.6), 2.4, TOP, 'swords'),
      block(NAVE, box(10.2, y, 12.6, y + 2.6), 2.4, TOP, 'swords'),
    ]),
    // A run of steps in the crossing, for no reason but that it's a nave.
    ...[0, 1].map((step) => ({
      name: `the crossing, step ${step + 1}`,
      inside: step ? 'the crossing, step 1' : NAVE,
      corners: cut(3 + step, 19 + step * 0.7, 13 - step, 25 - step * 0.7, 1.2),
      floor: 0.4 * (step + 1),
      ceiling: TOP,
      light: 1.6,
      look: { floor: 'rug' },
    })),

    { name: WEST, corners: box(-15, 17, 0, 27), floor: 0, ceiling: 7, light: 1.5 },
    ...[-4, -10].flatMap((x) => [19.4, 24.6].map((y) => pillar(WEST, x, y, 'marble', 0.6))),
    { name: EAST, corners: box(16, 17, 31, 27), floor: 0, ceiling: 7, light: 1.5 },
    ...[
      [18.6, 19, 21, 20.2],
      [18.6, 23.8, 21, 25],
      [24, 19, 26.4, 20.2],
      [24, 23.8, 26.4, 25],
    ].map((sides) => block(EAST, box(...sides), 2.2, 7, 'swords')),

    // The loft is over the west side: up some steps from the west arm.
    ...steps(5, 0, 2.8, (step) => box(-14, 17 - 0.8 * (step + 1), -10, 17 - 0.8 * step), {
      ceiling: 7.5,
    }),
    {
      name: LOFT,
      corners: box(-14, 3, 0, 13),
      floor: 2.8,
      ceiling: 7.5,
      light: 1.6,
      look: { wall: 'marble', floor: 'rug' },
    },
    ...[-10, -5].map((x) => pillar(LOFT, x, 8, 'marble', 0.5)),

    door('the counter’s door', box(6, 42, 10, 42.4), {
      ceiling: 3.6,
      needs: { called: 3 },
      look: { upper: 'gate' },
    }),
    { name: COUNTER, corners: cut(-6, 42.4, 22, 64, 6), floor: 0, ceiling: 10, light: 1.2 },
    ...[1, 15].flatMap((x) => [49, 57].map((y) => pillar(COUNTER, x, y, 'marble', 0.8))),
    ...[
      [6, 50, 10, 51],
      [6, 56, 10, 57],
    ].map((sides) => block(COUNTER, box(...sides), 1.1, 10, 'desk')),
    door('the store’s door', box(6.6, 64, 9.4, 64.4), {
      needs: { boss: true },
      says: 'The store behind the counter is open.',
      look: { upper: 'door', wall: 'step' },
    }),
    {
      name: 'the store behind the counter',
      corners: box(5, 64.4, 11, 70),
      floor: 0,
      ceiling: 4,
      light: 1.6,
      look: { wall: 'velvet', floor: 'rug' },
    },
  ],

  signs: [
    { from: [1, 0], to: [5, 0], heights: [2, 4], lines: ['SWORDS', 'ONE EACH', 'BRING IT BACK'] },
    {
      from: [11, 0],
      to: [15, 0],
      heights: [2, 4],
      lines: ['SIGNED OUT', '400,000', 'SIGNED IN: 0'],
    },
    {
      from: [-15, 20],
      to: [-15, 24],
      heights: [3, 4.8],
      lines: ['LATE RETURNS', 'WILL BE FROWNED AT'],
    },
    { from: [31, 20], to: [31, 24], heights: [3, 4.8], lines: ['IN CASE OF PEACE', 'BREAK GLASS'] },
    {
      from: [1, 42],
      to: [5, 42],
      heights: [1.6, 3.6],
      lines: ['COUNTER', 'SIGN ALL 3 SHEETS', 'FIRST'],
    },
    {
      from: [11, 42],
      to: [15, 42],
      heights: [1.6, 3.6],
      lines: ['THE BATTLE OF', 'THE STEP', 'WAS POSTPONED'],
    },
    {
      from: [0, 64],
      to: [5, 64],
      heights: [2, 4],
      lines: ['LOST PROPERTY', '1 WORD', '(OBSERVED)'],
    },
  ],

  lights: [
    light(8, -3, 3, 6, GOLD),
    ...[4, 11, 18, 26, 33, 39].map((y) => light(8, y, 6.4, 9, WHITE, 0.8)),
    ...[1.2, 14.8].flatMap((x) => [5, 31].map((y) => light(x, y, 2, 7, FIRE, 0.9))),
    light(-7, 22, 5, 9, GOLD, 0.85, 'west'),
    light(-13.4, 25.4, 2, 6, FIRE),
    light(23, 22, 5, 9, GOLD, 0.85, 'east'),
    light(29.4, 18.4, 2, 6, FIRE),
    light(-7, 8, 6.2, 9, GOLD, 0.95),
    light(-12, 15, 5.4, 6, GOLD, 0.7),
    ...[-3, 19].flatMap((x) => [48, 58].map((y) => light(x, y, 2.4, 8, FIRE, 0.95, 'counter'))),
    light(8, 53.5, 7, 12, WHITE, 0.95),
    light(8, 67, 3, 6, GOLD, 1),
  ],

  things: [
    { kind: 'terms', x: -12.6, y: 4.4, tool: true },
    { kind: 'form', x: 29.6, y: 25.6 },
    ...[
      ['labels', 1.4, 2],
      ['coffee', 14.6, 2],
      ['paper', 8, 8],
      ['labels', 1.4, 17],
      ['foam', 14.6, 17],
      ['coffee', 1.4, 29],
      ['paper', 14.6, 29],
      ['mail', 1.4, 40.4],
      ['charge', 14.6, 40.4],
      ['coffee', -7, 25.8],
      ['paper', -7, 18.2],
      ['labels', 22.6, 18.2],
      ['coffee', 22.6, 25.8],
      ['mail', 29.6, 18.4],
      ['coffee', -1.4, 4.4],
      ['labels', -1.4, 11.6],
      ['paper', -7.4, 4.4],
      ['labels', 2, 44],
      ['paper', 14, 44],
      ['coffee', -4.4, 53],
      ['coffee', 20.4, 53],
      ['mail', 2, 62],
      ['foam', 14, 62],
      ['charge', 8, 60],
    ].map(([kind, x, y]) => ({ kind, x, y })),
  ],
  callers: [
    {
      look: 'ledger',
      x: -13.4,
      y: 22,
      dims: 'west',
      brings: [
        { kind: 'sword', x: -7, y: 19 },
        { kind: 'sword', x: -7, y: 25 },
        { kind: 'usher', x: -2, y: 22 },
      ],
    },
    {
      look: 'ledger',
      x: 29.4,
      y: 22,
      dims: 'east',
      brings: [
        { kind: 'sword', x: 22.4, y: 22 },
        { kind: 'sword', x: 18, y: 18.4 },
        { kind: 'drywaller', x: 17.6, y: 22 },
        { kind: 'nailer', x: 27.6, y: 18.4 },
      ],
    },
    {
      look: 'ledger',
      x: -7.4,
      y: 5,
      brings: [
        { kind: 'chorister', x: -3, y: 11 },
        { kind: 'sword', x: -12, y: 11 },
        { kind: 'usher', x: -12, y: 8 },
      ],
    },
  ],
  boss: {
    kind: 'quartermaster',
    x: 8,
    y: 61,
    comes: { room: COUNTER },
    fixes: [
      {
        says: 'The quartermaster rings for some help.',
        dims: 'counter',
        brings: [
          { kind: 'sword', x: -2, y: 53 },
          { kind: 'sword', x: 18, y: 53 },
          { kind: 'sword', x: 8, y: 46 },
        ],
      },
      {
        says: 'The quartermaster has found another pen.',
        brings: [
          { kind: 'usher', x: 1, y: 60 },
          { kind: 'usher', x: 15, y: 60 },
          { kind: 'chorister', x: 8, y: 47 },
        ],
      },
      { says: 'BACK IN 5 MINUTES, it says. He’s not coming out again.' },
    ],
  },
  furniture: [
    ...[1.2, 14.8].flatMap((x) => [5, 31].map((y) => ({ kind: 'brazier', x, y }))),
    { kind: 'brazier', x: -13.4, y: 25.4 },
    { kind: 'brazier', x: 29.4, y: 18.4 },
    ...[-3, 19].flatMap((x) => [48, 58].map((y) => ({ kind: 'brazier', x, y, lamp: 'counter' }))),
    { kind: 'word', x: 8, y: 68.6 },
    { kind: 'fern', x: 5.8, y: 69.4 },
    { kind: 'fern', x: 10.2, y: 69.4 },
  ],
  posts: [
    { x: -1, y: 8 },
    { x: 15, y: 22 },
    { x: 1, y: 22 },
    { x: 1.6, y: 53 },
    { x: 14.4, y: 53 },
  ],
  seats: [
    [2, 11],
    [14, 11],
    [2, 38],
    [14, 38],
  ].map(([x, y]) => ({ x, y })),
  later: [
    { kind: 'sword', x: 8, y: 10, wakes: NAVE },
    { kind: 'sword', x: 8, y: 16.6, wakes: NAVE },
    { kind: 'usher', x: 8, y: 22 },
    { kind: 'chorister', x: 8, y: 30 },
    { kind: 'drywaller', x: -7, y: 22, wakes: WEST },
    { kind: 'sword', x: -12, y: 19, wakes: WEST },
    { kind: 'nailer', x: 27.6, y: 25.6, wakes: EAST },
    { kind: 'sword', x: 27.6, y: 19, wakes: EAST },
    { kind: 'usher', x: -7, y: 10.6, wakes: LOFT },
    { kind: 'chorister', x: -3, y: 5, wakes: LOFT },
    { kind: 'foreman', x: 8, y: 39 },
    { kind: 'sword', x: 8, y: 33 },
    { kind: 'chorister', x: 28, y: 22, wakes: EAST },
    { kind: 'welder', x: -12, y: 25, wakes: WEST },
    { kind: 'usher', x: 8, y: 37 },
    { kind: 'sword', x: -12, y: 6, wakes: LOFT },
  ],
  exits: [{ room: 'the store behind the counter', says: '(OBSERVED). You’ve got it.' }],
  elevator: { x: 8, y: 67.4 },
};
