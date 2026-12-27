// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// The mail room, which is as far down as Hell's own building goes. There's a sorting hall with the lake
// of fire running under it, and belts across that. Three levers stop the mail, one in each wing. Then
// the dock door opens, and Dale is behind it, and this time he has brought the rest of his crew.

import { block, box, cut, door, FIRE, GREEN, LAMP, light, pillar, steps } from './shapes.js';

const HALL = 'the sorting hall';
const WEST = 'the dead letter office';
const EAST = 'the returns cage';
const UP = 'the mezzanine';
const DOCK = 'the loading dock';
const [NORTH, SOUTH] = [0.4, 20.4];
const HIGH = 2.6;

const river = (west, east) =>
  [
    [NORTH, 4],
    [6.5, 14],
    [16.5, SOUTH],
  ].map(([north, south]) => ({
    name: 'the river of fire',
    corners: box(west, north, east, south),
    floor: -2.4,
    ceiling: 8,
    light: 1.7,
    look: { wall: 'rock', floor: 'fire', riser: 'rock' },
  }));
const belt = (corners, across, down, more = {}) => ({
  name: 'a belt',
  corners,
  floor: 0,
  ceiling: 8,
  belt: [across, down],
  ...more,
  look: { floor: 'belt', riser: 'gate', ...more.look },
});

export default {
  id: 'mail',
  name: 'THE MAIL ROOM',
  next: 'mars',
  music: { crew: 'records', dale: 'dale' },
  pit: { harm: 6 },
  says: {
    arrived: 'The mail room. Three levers stop the mail. Then the dock opens.',
    called: 'That stops one of the belts, and somebody heard it stop.',
    allCalled: 'The mail has stopped. The dock door is open, to the south.',
    unlocked: 'The dock door is open.',
    bossComes: 'Dale: “I’m going to need you to sign for this.”',
    bossDown: 'Dale is getting up. He has remembered something.',
    bossDone: 'Dale is having the other half of his lunch.',
    atLunch: 'Dale is at lunch. The way out is the bay door, to the south.',
    fellIn: 'You were in the river of fire. It’s only warm if you’re from here.',
    goal: 'lever',
    wayOut: 'bay door',
    rooms: {
      [WEST]: 'Dead letters. Some of them are only resting.',
      [EAST]: 'Returned to sender. The sender lives here.',
      [UP]: 'The mezzanine. Supervisors used to stand here and look disappointed.',
      [DOCK]: 'Radio: “Is the ladder up yet? Keep them busy, Dale.”',
    },
  },
  bar: { counts: [{ of: 3, label: 'LEVERS' }], goDown: 'OUT BY THE BAY DOOR' },
  start: { x: 20, y: -4.4, angle: Math.PI / 2 },
  look: { wall: 'pigeonholes', floor: 'slabs', ceiling: 'vault', riser: 'step' },
  kit: {
    tools: ['printer', 'shredder', 'rope', 'extinguisher', 'tube', 'buffer'],
    supplies: { labels: 90, paper: 12, mail: 6, foam: 60, charge: 60 },
    patience: 80,
  },

  rooms: [
    {
      name: 'the landing',
      corners: box(17, -6, 23, 0),
      floor: 0,
      ceiling: 3.4,
      look: { wall: 'column', floor: 'rug', ceiling: 'slats' },
    },
    {
      name: 'the landing’s arch',
      corners: box(18, 0, 22, NORTH),
      floor: 0,
      ceiling: 3.2,
      look: { wall: 'step', upper: 'column' },
    },

    // The hall, from west to east: a platform, fire, the middle, fire, and a platform.
    { name: HALL, corners: box(0, NORTH, 9, SOUTH), floor: 0, ceiling: 8, light: 1.75 },
    ...river(9, 14),
    {
      name: 'the middle of the sorting hall',
      corners: box(14, NORTH, 26, SOUTH),
      floor: 0,
      ceiling: 8,
      light: 1.75,
    },
    ...river(26, 31),
    { name: HALL, corners: box(31, NORTH, 40, SOUTH), floor: 0, ceiling: 8, light: 1.75 },
    belt(box(9, 4, 14, 6.5), -1.6, 0),
    belt(box(9, 14, 14, 16.5), 1.6, 0),
    belt(box(26, 4, 31, 6.5), 1.6, 0),
    belt(box(26, 14, 31, 16.5), -1.6, 0),
    block('the middle of the sorting hall', box(18, 7, 22, 8.6), 2.4, 8, 'pigeonholes'),
    block('the middle of the sorting hall', box(18, 11.6, 22, 13.2), 2.4, 8, 'pigeonholes'),
    ...[
      [16, 3.6],
      [24, 3.6],
      [16, 17],
      [24, 17],
    ].map(([x, y]) => pillar('the middle of the sorting hall', x, y)),

    // West: whatever can't be delivered.
    door('the door of the dead letter office', box(-0.4, 8.6, 0, 11)),
    {
      name: WEST,
      corners: box(-15, 2, -0.4, 18),
      floor: -0.3,
      ceiling: 4.4,
      light: 1.1,
      look: { wall: 'drawers', ceiling: 'slats' },
    },
    ...[-12, -8.4, -4.8].map((x, aisle) =>
      block(
        WEST,
        box(x, aisle % 2 ? 2.8 : 5, x + 1, aisle % 2 ? 14.6 : 17.2),
        1.9,
        4.4,
        'pigeonholes',
      ),
    ),

    // East: whatever has come back.
    door('the door of the returns cage', box(40, 8.6, 40.4, 11)),
    {
      name: EAST,
      corners: box(40.4, 2, 54, 18),
      floor: 0,
      ceiling: 5,
      look: { wall: 'crates', ceiling: 'slats' },
    },
    ...[
      [43.4, 4.6, 45.4, 6.6, 1.1],
      [43.4, 13, 45.4, 15.6, 2],
      [47.4, 8.4, 49.4, 11.4, 2],
      [49.8, 3.6, 51.8, 5.4, 1.1],
      [49.6, 14, 51.4, 15.8, 1.1],
    ].map(([west, north, east, south, top]) =>
      block(EAST, box(west, north, east, south), top, 5, 'crates', 'counter'),
    ),

    // Up, over the river.
    ...steps(5, 0, HIGH, (step) => box(33, NORTH - 0.8 * (step + 1), 38, NORTH - 0.8 * step), {
      ceiling: 8,
      look: { wall: 'cracked' },
    }),
    {
      name: UP,
      corners: [
        [26, -10],
        [38, -10],
        [38, NORTH - 4],
        [33, NORTH - 4],
        [33, NORTH],
        [26, NORTH],
      ],
      floor: HIGH,
      ceiling: 8,
      light: 1.75,
      look: { wall: 'hall', floor: 'rug', riser: 'cracked' },
    },

    // South: the dock.
    door('the dock door', box(18, SOUTH, 22, SOUTH + 0.4), { ceiling: 3.6, needs: { called: 3 } }),
    {
      name: DOCK,
      corners: cut(6, SOUTH + 0.4, 34, 37, 3),
      floor: 0,
      ceiling: 9,
      light: 1.7,
      look: { wall: 'basalt', riser: 'step' },
    },
    ...[12, 28].flatMap((x) => [25.4, 32].map((y) => pillar(DOCK, x, y, 'column', 0.7))),
    { ...belt(box(16.4, 27, 23.6, 30), 1.4, 0, { ceiling: 9 }), inside: DOCK },
    block(DOCK, box(8, 27.4, 9.6, 30), 1.3, 9, 'crates'),
    block(DOCK, box(30.4, 27.4, 32, 30), 1.3, 9, 'crates'),
    door('the bay door', box(18, 37, 22, 37.4), {
      ceiling: 3.6,
      needs: { boss: true },
      says: 'The bay door is open.',
      look: { upper: 'gate' },
    }),
    {
      name: 'the ladder outside',
      corners: box(10, 37.4, 30, 50),
      floor: 0,
      ceiling: 12,
      light: 1.5,
      look: { wall: 'rock', floor: 'stone', ceiling: 'sky' },
    },
  ],

  signs: [
    { from: [15, NORTH], to: [17.8, NORTH], heights: [1.3, 2.9], lines: ['SORT BY', 'REGRET'] },
    {
      from: [22.2, NORTH],
      to: [25.4, NORTH],
      heights: [1.3, 2.9],
      lines: ['BELTS', 'DO NOT STOP', 'NOR DO WE'],
    },
    { from: [0, 4], to: [0, 7.6], heights: [1.3, 2.9], lines: ['DEAD LETTERS', 'KNOCK LOUDLY'] },
    { from: [40, 4], to: [40, 7.6], heights: [1.3, 2.9], lines: ['RETURNS', 'NOBODY DOES'] },
    {
      from: [14.2, SOUTH],
      to: [17.6, SOUTH],
      heights: [1.3, 2.9],
      lines: ['LOADING DOCK', 'STOP THE MAIL', 'FIRST (3 LEVERS)'],
    },
    {
      from: [-15, 8],
      to: [-15, 12],
      heights: [1.6, 3.2],
      lines: ['OCCUPANT', 'PLEASE COLLECT', 'YOUR 9,000 LETTERS'],
    },
    {
      from: [28, -10],
      to: [32, -10],
      heights: [HIGH + 1.4, HIGH + 3],
      lines: ['DAYS SINCE LAST', 'INCIDENT: YES'],
    },
    {
      from: [12, 37],
      to: [16.6, 37],
      heights: [1.4, 3],
      lines: ['OUTGOING', 'IS A STATE', 'OF MIND'],
    },
  ],

  lights: [
    light(20, -3, 2.6, 6, LAMP),
    ...[11.5, 28.5].flatMap((x) =>
      [2.4, 10.2, 18.4].map((y) => light(x, y, 0.8, 8, [1, 0.4, 0.12], 0.75)),
    ),
    light(20, 4.4, 5, 8, LAMP, 0.8),
    light(20, 16, 5, 8, LAMP, 0.8),
    ...[1.2, 38.8].flatMap((x) => [2, 18.8].map((y) => light(x, y, 1.6, 7, FIRE))),
    light(-6, 10, 3.6, 8, GREEN, 0.8, 'dead'),
    light(-13.4, 10, 2.4, 6, FIRE),
    light(47, 6, 4, 8, LAMP, 0.85),
    light(47, 14, 4, 8, LAMP, 0.85),
    light(52.6, 10, 2, 5, FIRE),
    light(30, -7, HIGH + 3, 8, LAMP, 0.9),
    ...[12, 28].flatMap((x) => [23, 34.6].map((y) => light(x, y, 2, 8, FIRE, 0.95, 'dock'))),
    light(20, 28.5, 6, 9, [0.9, 0.7, 0.6], 0.8, 'dock'),
    light(20, 41, 4, 9, [1, 0.3, 0.16], 0.8),
  ],

  things: [
    { kind: 'code', x: 28, y: -8.4, tool: true },
    { kind: 'form', x: -13.8, y: 3.2 },
    ...[
      ['labels', 15, 10],
      ['coffee', 25, 10],
      ['paper', 20, 10],
      ['labels', 1.4, 10],
      ['foam', 4, 19],
      ['coffee', -14, 16.8],
      ['paper', -6.4, 3],
      ['mail', -10, 16],
      ['charge', 38.6, 4],
      ['labels', 42, 16.8],
      ['coffee', 52.8, 3.2],
      ['mail', 48.4, 13],
      ['coffee', 36, -8.8],
      ['paper', 27.2, -1],
      ['foam', 36.6, 19],
      ['labels', 14, 22.4],
      ['paper', 26, 22.4],
      ['coffee', 8.4, 24.6],
      ['coffee', 31.6, 24.6],
      ['mail', 8.4, 33.4],
      ['charge', 31.6, 33.4],
      ['labels', 14, 35.8],
      ['paper', 26, 35.8],
    ].map(([kind, x, y]) => ({ kind, x, y })),
  ],
  callers: [
    {
      look: 'lever',
      x: -13.6,
      y: 10,
      dims: 'dead',
      says: 'The first lever. Something in the dark has stopped sorting itself.',
      brings: [
        { kind: 'apprentice', x: -7, y: 16 },
        { kind: 'apprentice', x: -3, y: 4 },
        { kind: 'hauler', x: -2.6, y: 10 },
      ],
    },
    {
      look: 'lever',
      x: 52.4,
      y: 10,
      brings: [
        { kind: 'drywaller', x: 42, y: 9.8 },
        { kind: 'nailer', x: 46.4, y: 4 },
        { kind: 'welder', x: 46.4, y: 16.4 },
      ],
    },
    {
      look: 'lever',
      x: 30,
      y: -8.6,
      brings: [
        { kind: 'inspector', x: 32.6, y: 2 },
        { kind: 'nailer', x: 35.4, y: -6 },
        { kind: 'hauler', x: 34, y: -8 },
      ],
    },
  ],
  boss: {
    kind: 'dale',
    x: 20,
    y: 34,
    comes: { room: DOCK },
    fixes: [
      {
        says: 'Dale does something to the lights. Again.',
        dims: 'dock',
        brings: [
          { kind: 'hauler', x: 9, y: 26 },
          { kind: 'nailer', x: 31, y: 26 },
          { kind: 'apprentice', x: 20, y: 35 },
        ],
      },
      {
        says: 'Dale puts up a partition. It’s got legs.',
        brings: [
          { kind: 'drywaller', x: 14, y: 34 },
          { kind: 'welder', x: 26, y: 34 },
          { kind: 'drywaller', x: 26, y: 24 },
        ],
      },
      { says: 'Dale sits down. Outside, somebody folds up a ladder.' },
    ],
  },
  furniture: [
    ...[1.2, 38.8].flatMap((x) => [2, 18.8].map((y) => ({ kind: 'brazier', x, y }))),
    ...[12, 28].flatMap((x) => [22, 35.8].map((y) => ({ kind: 'brazier', x, y, lamp: 'dock' }))),
    { kind: 'brazier', x: -13.4, y: 13 },
    { kind: 'cooler', x: 16, y: 20 },
    { kind: 'fern', x: 17.6, y: -5.4 },
    { kind: 'fern', x: 22.4, y: -5.4 },
    { kind: 'truck', x: 24, y: 45 },
  ],
  posts: [
    { x: 27, y: -0.4 },
    { x: 1, y: 13 },
    { x: 39, y: 13 },
    { x: 10, y: 36 },
    { x: 30, y: 36 },
  ],
  seats: [
    [3, 5],
    [3, 7],
    [37, 6],
    [37, 8],
    [2, 15],
    [38, 15],
  ].map(([x, y]) => ({ x, y })),
  later: [
    { kind: 'hauler', x: 20, y: 5.6, wakes: 'the middle of the sorting hall' },
    { kind: 'nailer', x: 4, y: 10, wakes: 'the middle of the sorting hall' },
    { kind: 'drywaller', x: 36, y: 10, wakes: 'the middle of the sorting hall' },
    { kind: 'apprentice', x: -7, y: 8, wakes: WEST },
    { kind: 'apprentice', x: -7, y: 13, wakes: WEST },
    { kind: 'welder', x: -14, y: 5, wakes: WEST },
    { kind: 'foreman', x: 51, y: 9, wakes: EAST },
    { kind: 'hauler', x: 47, y: 13, wakes: EAST },
    { kind: 'nailer', x: 52, y: 13, wakes: EAST },
    { kind: 'inspector', x: 34, y: -7, wakes: UP },
    { kind: 'nailer', x: 28, y: -4, wakes: UP },
    { kind: 'hauler', x: 20, y: 18, wakes: 'the middle of the sorting hall' },
    { kind: 'apprentice', x: -11, y: 3.6, wakes: WEST },
    { kind: 'drywaller', x: 47, y: 7, wakes: EAST },
    { kind: 'welder', x: 5, y: 17, wakes: HALL },
    { kind: 'nailer', x: 35, y: 17, wakes: HALL },
  ],
  exits: [{ room: 'the ladder outside', says: 'The word is on the truck.' }],
  elevator: { x: 20, y: 40 },
};
