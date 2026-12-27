// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// The archives, under the lobby. You come in at the bottom, and it goes up. Dale is with you, and has
// remarks. There are a needle, some thread and a thimble in here somewhere, properly filed.

import {
  block,
  box,
  cut,
  door,
  FIRE,
  GOLD,
  GREEN,
  LAMP,
  light,
  pillar,
  steps,
  WELL_EQUIPPED,
} from './shapes.js';

const LOW = 'the stacks';
const MIDDLE = 'the reading room';
const HIGH = 'the upper stacks';
const DARK = 'miscellaneous';
const [ONE, TWO] = [2.8, 5.6];
const TOP = 11;

export default {
  id: 'archives',
  name: 'THE ARCHIVES',
  next: 'again',
  music: { crew: 'archives' },
  says: {
    arrived: 'The archives. Find a needle, some thread and a thimble. Dale is with you.',
    called: 'Got it. Something upstairs has stopped singing, to listen.',
    allCalled: 'Needle, thread, thimble. Now up to the lobby.',
    unlocked: 'The elevator is unlocked, at the top.',
    goal: 'drawer',
    rooms: {
      [LOW]: 'Dale: “Who put these up? No, don’t tell me. I can see who put these up.”',
      [MIDDLE]: 'PLEASE BE QUIET. They aren’t.',
      [DARK]: 'Dale: “I’ll be honest with you, I don’t like it in here.”',
      [HIGH]: 'Everything that anybody ever asked for, and the reply.',
    },
  },
  bar: { counts: [{ of: 3, label: 'SEWING THINGS' }], goDown: 'UP, TO THE ELEVATOR' },
  start: { x: 3, y: 41, angle: -Math.PI / 2 },
  ally: {
    x: 5,
    y: 41.4,
    says: [
      'Dale: “I’d have done those shelves for half.”',
      'Dale: “That’s not a load-bearing angel.”',
      'Dale: “I said nine. It’s after nine. That’s on them.”',
      'Dale: “Do you validate parking?”',
      'Dale: “You’ve got water damage. I’m not saying it was me.”',
      'Dale: “Payment on completion. I’m such an idiot.”',
    ],
  },
  look: { wall: 'shelves', floor: 'slabs', ceiling: 'vault', riser: 'step' },
  kit: WELL_EQUIPPED,

  rooms: [
    {
      name: 'the freight entrance',
      corners: box(0, 36.4, 7, 43),
      floor: 0,
      ceiling: 3.6,
      look: { wall: 'column', ceiling: 'slats' },
    },
    {
      name: 'an arch',
      corners: box(1.6, 36, 5.4, 36.4),
      floor: 0,
      ceiling: 3.2,
      look: { wall: 'step', upper: 'column' },
    },

    // The bottom: long shelves, with a way around each.
    { name: LOW, corners: box(0, 20, 28, 36), floor: 0, ceiling: TOP, light: 1.45 },
    ...[8, 13, 18, 23].map((x, aisle) =>
      block(
        LOW,
        box(x, aisle % 2 ? 21.8 : 24.4, x + 1.2, aisle % 2 ? 31.4 : 34.2),
        2.6,
        TOP,
        'shelves',
      ),
    ),

    // East and up, to the reading room.
    ...steps(5, 0, ONE, (step) => box(28 + 0.9 * step, 23, 28 + 0.9 * (step + 1), 28), {
      ceiling: TOP,
      look: { floor: 'rug' },
    }),
    {
      name: MIDDLE,
      corners: cut(32.5, 13, 52, 33, 2),
      floor: ONE,
      ceiling: TOP,
      light: 1.5,
      look: { floor: 'rug' },
    },
    ...[18, 23, 28].map((y) =>
      block(MIDDLE, box(39, y - 0.6, 46, y + 0.6), ONE + 0.9, TOP, 'desk'),
    ),
    ...[35.6, 49].flatMap((x) => [17, 29].map((y) => ({ ...pillar(MIDDLE, x, y) }))),

    // North and up again, along the back, over the bottom.
    ...steps(5, ONE, TWO, (step) => box(38, 13 - 0.9 * (step + 1), 43, 13 - 0.9 * step), {
      ceiling: TOP,
      look: { floor: 'rug' },
    }),
    { name: HIGH, corners: box(10, -4, 43, 8.5), floor: TWO, ceiling: TOP + 1.5, light: 1.5 },
    ...[15, 21, 27, 33].map((x, aisle) =>
      block(
        HIGH,
        box(x, aisle % 2 ? -2.2 : 0.2, x + 1.2, aisle % 2 ? 5 : 7),
        TWO + 2.6,
        TOP + 1.5,
        'shelves',
      ),
    ),
    // Straight down from there into the bottom, for whoever is in a hurry.
    {
      name: 'the book drop',
      corners: box(16, 8.5, 22, 20),
      floor: 2.6,
      ceiling: TOP,
      light: 1.5,
      look: { floor: 'slabs', riser: 'cracked' },
    },

    // Off the bottom, in the dark. Dale knows a way through to it, and so does the door.
    door('the door of miscellaneous', box(-0.4, 26, 0, 28.6)),
    {
      name: DARK,
      corners: box(-14, 18, -0.4, 34),
      floor: -0.2,
      ceiling: 4,
      light: 0.95,
      look: { wall: 'drawers', ceiling: 'slats' },
    },
    ...[
      [-4.6, 19.6, -3.6, 25.4],
      [-4.6, 29.2, -3.6, 32.6],
      [-9.6, 19.4, -8.6, 22.6],
      [-9.6, 25.6, -8.6, 32.4],
    ].map((sides) => block(DARK, box(...sides), 1.8, 4, 'drawers')),

    door('the elevator door', box(9.6, 0.4, 10, 3.6), {
      floor: TWO,
      ceiling: TWO + 2.6,
      needs: { called: 3 },
    }),
    {
      name: 'the elevator',
      corners: box(6, 0, 9.6, 4),
      floor: TWO,
      ceiling: TWO + 2.8,
      light: 1.2,
      look: { wall: 'column', floor: 'rug', ceiling: 'slats' },
    },
  ],

  signs: [
    {
      from: [8, 36],
      to: [12, 36],
      heights: [1.4, 3.2],
      lines: ['NOTHING IS LOST', '(ASK AT THE DESK)', 'YOU ARE THE DESK'],
    },
    { from: [0, 22], to: [0, 25.4], heights: [1.4, 3], lines: ['MISCELLANEOUS', 'AND OTHER'] },
    {
      from: [52, 21],
      to: [52, 25],
      heights: [ONE + 1.4, ONE + 3.2],
      lines: ['SHHH', '(THIS MEANS', 'THE CHOIR)'],
    },
    {
      from: [28, 29],
      to: [28, 33],
      heights: [1.4, 3.2],
      lines: ['N: NEEDLES >', 'T: THREAD >', '< THIMBLES: MISC.'],
    },
    {
      from: [10, 4.4],
      to: [10, 7.6],
      heights: [TWO + 1.2, TWO + 3],
      lines: ['ELEVATOR', 'GOES UP', 'FOR ONCE'],
    },
  ],

  lights: [
    light(3, 40, 2.8, 6, LAMP),
    light(4, 28, 3, 8, GREEN, 0.8),
    ...[11.4, 21.4].map((x) => light(x, 28, 5, 9, LAMP, 0.85)),
    light(26.4, 34.4, 2, 7, FIRE),
    light(26, 22, 5, 7, LAMP, 0.7),
    ...[18, 28].map((y) => light(42.5, y, ONE + 2.6, 8, GREEN, 0.9, 'reading')),
    ...[34, 50.6].map((x) => light(x, 23, ONE + 2, 7, FIRE, 0.95)),
    light(40.5, 10.6, 7, 7, LAMP, 0.7),
    ...[12.4, 24, 36].map((x) => light(x, 2.4, TWO + 3.6, 9, LAMP, 0.9)),
    light(19, 14, 6.4, 8, GOLD, 0.8),
    light(-2.2, 27, 3, 6, GREEN, 0.75, 'misc'),
    light(-12, 20, 1.8, 6, FIRE, 0.9),
    light(-12, 31.6, 2.6, 6, GREEN, 0.7, 'misc'),
    light(7.8, 2, TWO + 2, 4, LAMP),
  ],

  things: [
    { kind: 'form', x: 19, y: 12, needsRope: true },
    { kind: 'terms', x: 41.4, y: -2.6, tool: true },
    ...[
      ['labels', 1.4, 35],
      ['paper', 10.6, 22],
      ['coffee', 15.6, 33.8],
      ['foam', 20.6, 22],
      ['labels', 25.8, 30],
      ['coffee', -2, 20],
      ['paper', -6.6, 32.6],
      ['mail', -12.6, 32.6],
      ['labels', 34.2, 26],
      ['coffee', 42.5, 15],
      ['paper', 42.5, 31],
      ['charge', 50.4, 16.4],
      ['mail', 50.4, 29.6],
      ['coffee', 41.6, 7],
      ['labels', 36, 7],
      ['paper', 30.6, -2.6],
      ['coffee', 24.6, 7],
      ['foam', 18.6, -2.6],
      ['labels', 12.4, 7],
    ].map(([kind, x, y]) => ({ kind, x, y })),
  ],
  callers: [
    {
      look: 'spool',
      x: -12.4,
      y: 26,
      dims: 'misc',
      says: 'A thimble, filed under Miscellaneous. It fits.',
      brings: [
        { kind: 'apprentice', x: -6.6, y: 20 },
        { kind: 'apprentice', x: -6.6, y: 31 },
        { kind: 'sword', x: -2, y: 24 },
      ],
    },
    {
      look: 'spool',
      x: 50,
      y: 23,
      dims: 'reading',
      says: 'Thread, filed under T. It’s velvet red. She kept the rest of the spool.',
      brings: [
        { kind: 'usher', x: 35, y: 20 },
        { kind: 'chorister', x: 42, y: 16 },
        { kind: 'chorister', x: 42, y: 30 },
      ],
    },
    {
      look: 'spool',
      x: 24.6,
      y: 2,
      says: 'A needle, filed under N. In all of this. Dale is impressed.',
      brings: [
        { kind: 'usher', x: 13, y: 2 },
        { kind: 'sword', x: 30.6, y: 2 },
        { kind: 'chorister', x: 37, y: 2 },
      ],
    },
  ],
  lastCall: [
    { kind: 'usher', x: 12.4, y: 5 },
    { kind: 'sword', x: 12.4, y: -2 },
    { kind: 'chorister', x: 18.6, y: 4 },
  ],
  furniture: [
    { kind: 'brazier', x: 26.4, y: 34.4 },
    { kind: 'brazier', x: -12, y: 20 },
    ...[34, 50.6].map((x) => ({ kind: 'brazier', x, y: 21 })),
    ...[18, 23, 28].map((y) => ({ kind: 'lamp', x: 42.5, y, z: ONE + 0.9 })),
    { kind: 'cooler', x: 6, y: 42 },
    { kind: 'fern', x: 11, y: -3.2 },
  ],
  posts: [
    { x: 19, y: 19 },
    { x: 19, y: 9.4 },
    { x: 27, y: 24 },
    { x: 34, y: 29.6 },
  ],
  seats: [
    [38, 16],
    [47.4, 20],
    [38, 25.6],
    [47.4, 25.6],
  ].map(([x, y]) => ({ x, y })),
  later: [
    { kind: 'sword', x: 11, y: 28, wakes: LOW },
    { kind: 'usher', x: 21, y: 30, wakes: LOW },
    { kind: 'chorister', x: 26, y: 25, wakes: LOW },
    { kind: 'apprentice', x: -6.6, y: 24, wakes: DARK },
    { kind: 'apprentice', x: -11.4, y: 24, wakes: DARK },
    { kind: 'inspector', x: -6.6, y: 28, wakes: DARK },
    { kind: 'chorister', x: 48.4, y: 20.4, wakes: MIDDLE },
    { kind: 'chorister', x: 48.4, y: 25.6, wakes: MIDDLE },
    { kind: 'usher', x: 42, y: 20.4, wakes: MIDDLE },
    { kind: 'usher', x: 24.6, y: 5, wakes: HIGH },
    { kind: 'chorister', x: 30.6, y: 3, wakes: HIGH },
    { kind: 'sword', x: 36, y: 0, wakes: HIGH },
    { kind: 'sword', x: 15.6, y: 24, wakes: LOW },
    { kind: 'drywaller', x: -2, y: 31, wakes: DARK },
    { kind: 'sword', x: 38, y: 25.6, wakes: MIDDLE },
    { kind: 'usher', x: 18.6, y: 2, wakes: HIGH },
  ],
  elevator: { x: 7.8, y: 2 },
};
