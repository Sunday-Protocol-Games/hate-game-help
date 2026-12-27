// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// The step. All of Heaven is here, in tune. First the word has to be sewn back on: four stitches, along
// the front of the building. Then the archangel comes up the hill, and nothing can be done to him, and
// he can't go home, because there has never been a form for that. There are three presses in the yard.

import { block, box, FIRE, GOLD, light, WELL_EQUIPPED, WHITE } from './shapes.js';

const STEP = 'the step';
const BANNER = 'the porch';
const SKY = 17;
const [WEST, EAST, SOUTH] = [0, 44, 30];

export default {
  id: 'step',
  name: 'THE STEP',
  music: { crew: 'step', dale: 'step' },
  pit: { harm: 6 },
  says: {
    arrived: 'The step. Sew the word back on: four stitches, along the front wall.',
    called: 'One stitch. They’re holding the note until you’ve finished.',
    allCalled: 'That’s the form: GOING HOME, 1 EA. Walk up to the archangel, and hand it to him.',
    working: 'Hold still. It takes a moment.',
    bossComes: 'The archangel is here. He can’t go home. There has never been a form for it.',
    presented: 'He’s reading it. He’s reading the brackets.',
    signed: 'He has checked the box.',
    fellIn: 'You were off the edge of the step. There’s a lake. You know the one.',
    goal: 'stitch or press',
    rooms: {
      'the gate': 'Dale: “You sew. I’ll hold the door. It’s what I should have been doing.”',
    },
  },
  bar: {
    counts: [
      { of: 4, label: 'STITCHES' },
      { of: 3, label: 'MAKING A FORM' },
    ],
    goDown: 'HAND HIM THE FORM',
    working: 'HOLD STILL',
  },
  start: { x: 22, y: -3.6, angle: Math.PI / 2 },
  ally: {
    x: 20.6,
    y: -4,
    says: [
      'Dale: “Nobody comes through this door without a badge!”',
      'Dale: “How’s the sewing? No rush. Some rush.”',
      'Dale: “I’ve worked for worse. No, I haven’t.”',
      'Dale: “Tell them I said nine to five!”',
    ],
  },
  look: { wall: 'basalt', floor: 'stone', ceiling: 'heavenSky', riser: 'step' },
  kit: {
    ...WELL_EQUIPPED,
    supplies: { labels: 140, paper: 20, mail: 12, foam: 120, charge: 120 },
    patience: 100,
  },

  rooms: [
    {
      name: 'the entrance',
      corners: box(18.6, -6, 25.4, -0.4),
      floor: 0.4,
      ceiling: 5,
      look: { wall: 'hall', floor: 'mat', ceiling: 'vault' },
    },
    {
      name: 'the gate',
      corners: box(20, -0.4, 24, 0),
      floor: 0.4,
      ceiling: 4.2,
      look: { wall: 'step', upper: 'gate', ceiling: 'vault' },
    },
    // A long porch along the front, a step up from the yard. The banner is over it.
    {
      name: BANNER,
      corners: box(WEST, 0, EAST, 5),
      floor: 0.4,
      ceiling: SKY,
      isInDaylight: true,
      light: 2.1,
    },
    {
      name: STEP,
      isOutside: true,
      corners: box(WEST, 5, EAST, SOUTH),
      floor: 0,
      ceiling: SKY,
      isInDaylight: true,
      light: 2.1,
    },
    // They hold nothing up, and stop short: a taller one would only be cut off by the sky.
    ...[4, 13, 31, 40].map((x) =>
      block(BANNER, box(x - 0.5, 3.4, x + 0.5, 4.4), 5, SKY, 'column', 'stone'),
    ),
    // What's left of the last time.
    ...[
      [8, 11, 11, 12.4, 1.4],
      [33, 11, 36, 12.4, 1.4],
      [20, 14, 24, 15.6, 2.2],
      [7, 21, 8.6, 24, 2.2],
      [35.4, 21, 37, 24, 2.2],
      [19, 23.4, 25, 24.6, 1.4],
    ].map(([west, north, east, south, top]) =>
      block(STEP, box(west, north, east, south), top, SKY, 'cracked', 'stone'),
    ),
    // The edge of the step, and what's under it.
    ...[
      box(WEST - 40, SOUTH, EAST + 40, SOUTH + 44),
      box(WEST - 40, -6, WEST, SOUTH),
      box(EAST, -6, EAST + 40, SOUTH),
    ].map((corners) => ({
      name: 'the lake below',
      corners,
      floor: -7,
      ceiling: SKY,
      light: 100,
      look: { wall: 'heavenSky', floor: 'fire', riser: 'rock' },
    })),
  ],

  signs: [
    {
      from: [6, 0],
      to: [19, 0],
      heights: [5.2, 8.4],
      lines: ['JUDGMENT DAY'],
      isBanner: true,
    },
    {
      from: [25, 0],
      to: [38, 0],
      heights: [5.2, 8.4],
      lines: [''],
      isBanner: true,
      then: { called: 4, lines: ['(OBSERVED)'] },
    },
    { from: [1, 0], to: [5, 0], heights: [1.6, 3.4], lines: ['PLEASE', 'WIPE YOUR FEET'] },
  ],

  lights: [
    light(22, -3, 3, 6, FIRE),
    // On the banner, which has to be read from anywhere.
    ...[8, 13, 18, 27, 32, 37].map((x) => light(x, 2.4, 6.8, 8, WHITE, 1.3)),
    ...[4, 16, 28, 40].map((x) => light(x, 2, 4, 9, GOLD, 0.95)),
    ...[8, 36].flatMap((x) => [9, 26].map((y) => light(x, y, 2, 9, FIRE, 0.85))),
    ...[14, 30].map((x) => light(x, 18, 9, 14, WHITE, 0.9)),
  ],

  things: [
    { kind: 'hardcover', x: 22, y: 21 },
    { kind: 'terms', x: 22, y: 18, tool: true },
    { kind: 'form', x: 1.6, y: 27.6 },
    { kind: 'form', x: 42.4, y: 27.6 },
    ...[
      ['coffee', 1.4, 1.4],
      ['labels', 8.4, 1.2],
      ['paper', 15.6, 3.8],
      ['paper', 28.4, 3.8],
      ['labels', 35.6, 1.2],
      ['coffee', 42.6, 1.4],
      ['coffee', 9.4, 14],
      ['coffee', 34.6, 14],
      ['mail', 22, 12.4],
      ['labels', 14, 17],
      ['labels', 30, 17],
      ['foam', 5, 18],
      ['charge', 39, 18],
      ['coffee', 22, 26.4],
      ['paper', 12, 27],
      ['paper', 32, 27],
      ['coffee', 5.4, 22.4],
      ['coffee', 38.6, 22.4],
    ].map(([kind, x, y]) => ({ kind, x, y })),
  ],
  callers: [
    ...[
      [
        27,
        [
          ['usher', 22, 8],
          ['sword', 30, 9],
        ],
      ],
      [
        18,
        [
          ['chorister', 14, 9],
          ['drywaller', 18, 10],
          ['sword', 10, 9],
        ],
      ],
      [
        36.6,
        [
          ['usher', 32, 9],
          ['chorister', 39, 9],
          ['sword', 42, 8],
        ],
      ],
      [
        7.4,
        [
          ['usher', 9, 9],
          ['sword', 4, 9],
          ['sword', 14, 8],
        ],
      ],
    ].map(([x, brings], round) => ({
      look: 'stitch',
      x,
      y: 1.5,
      takes: 4,
      ...(round === 3 && {
        says: 'JUDGMENT DAY (OBSERVED). That’s the last stitch. The singing has stopped.',
      }),
      brings: brings.map(([kind, east, south]) => ({ kind, x: east, y: south })),
    })),
    ...[
      [
        4.4,
        13.4,
        'A blank form, squared up. This one is going to be for something.',
        [['sword', 10, 17]],
      ],
      [
        39.6,
        13.4,
        'You type GOING HOME, and underneath, 1 EA.',
        [
          ['chorister', 34, 18],
          ['sword', 30, 14],
        ],
      ],
      [
        22,
        28.2,
        'You add a box. You add brackets around it, because you know who it’s for.',
        [
          ['usher', 14, 25],
          ['sword', 30, 25],
        ],
      ],
    ].map(([x, y, says, brings]) => ({
      look: 'press',
      x,
      y,
      after: 4,
      isHidden: true,
      takes: 3,
      says,
      brings: brings.map(([kind, east, south]) => ({ kind, x: east, y: south })),
    })),
  ],
  boss: { kind: 'archangel', x: 22, y: 19.4, comes: { called: 4 }, fixes: [{}] },
  furniture: [
    ...[8, 36].flatMap((x) => [9, 26].map((y) => ({ kind: 'brazier', x, y }))),
    { kind: 'fern', x: 19.2, y: -1 },
    { kind: 'fern', x: 24.8, y: -1 },
  ],
  posts: [
    { x: 1, y: 10 },
    { x: 43, y: 10 },
    { x: 10, y: 28 },
    { x: 34, y: 28 },
  ],
  seats: [
    [17, 3],
    [27, 3],
  ].map(([x, y]) => ({ x, y })),
  later: [
    { kind: 'chorister', x: 14, y: 14, wakes: BANNER },
    { kind: 'chorister', x: 30, y: 14, wakes: BANNER },
    { kind: 'usher', x: 22, y: 11, wakes: BANNER },
    { kind: 'sword', x: 12, y: 20, wakes: BANNER },
    { kind: 'sword', x: 32, y: 20, wakes: BANNER },
    { kind: 'chorister', x: 22, y: 26.4, wakes: STEP },
  ],
  exits: [],
  elevator: { x: 22, y: 19.4 },
};
