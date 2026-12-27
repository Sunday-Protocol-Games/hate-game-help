// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// Under the Mars office. Heaven has been renting the basement, and digging. It's one great hole with
// terraces, and rooms off it. There are four crates to open, and the last has only a packing slip in it.

import {
  block,
  box,
  cut,
  door,
  FIRE,
  GOLD,
  GREEN,
  light,
  pillar,
  steps,
  WELL_EQUIPPED,
} from './shapes.js';

const DIG = 'the dig';
const STORE = 'the storeroom';
const CHOIR = 'the practice room';
const CHAPEL = 'the chapel';
const DEEP = 'the bottom of the dig';
const HIGH = 9;
const terrace = (step) => (step ? `terrace ${step}` : DIG);
const [WEST, NORTH, EAST, SOUTH] = [0, 0, 36, 30];

export default {
  id: 'sublet',
  name: 'THE SUBLET',
  next: 'armory',
  gravity: 0.45,
  music: { crew: 'sublet' },
  says: {
    arrived: 'The basement. The tenants have been digging. See what’s in the four crates.',
    allCalled: 'That’s all four. Something has unlocked itself, to the south.',
    unlocked: 'The door in the south wall is open. It’s very quiet in there.',
    goal: 'crate',
    wayOut: 'door to the armory',
    rooms: {
      [STORE]: 'Doves, brackets, hymnals. Nothing that anybody would worry about.',
      [CHOIR]: 'They’ve been practicing. They’ve got good.',
      [CHAPEL]: 'It’s spotless. They’ve taken their shoes off at the door.',
      [DEEP]: 'Radio: “They always pay on time. That should have told us.”',
    },
  },
  bar: { counts: [{ of: 4, label: 'CRATES OPENED' }], goDown: 'THE DOOR IN THE SOUTH WALL' },
  start: { x: 18, y: -5, angle: Math.PI / 2 },
  look: { wall: 'redrock', floor: 'regolith', ceiling: 'vault', riser: 'redrock' },
  kit: WELL_EQUIPPED,

  rooms: [
    {
      name: 'the foot of the stairs',
      corners: box(15.4, -7, 20.6, -0.4),
      floor: 0.4,
      ceiling: 3.6,
      look: { wall: 'panel', floor: 'deck', ceiling: 'slats' },
    },
    {
      name: 'a doorway',
      corners: box(16.4, -0.4, 19.6, 0),
      floor: 0.4,
      ceiling: 3.2,
      look: { wall: 'step', upper: 'redrock' },
    },

    {
      name: terrace(0),
      corners: cut(WEST, NORTH, EAST, SOUTH, 4),
      floor: 0,
      ceiling: HIGH,
      light: 2.7,
    },
    ...[1, 2, 3, 4, 5].map((step) => ({
      name: step === 5 ? DEEP : terrace(step),
      inside: terrace(step - 1),
      corners: cut(
        WEST + 3 + step * 1.9,
        NORTH + 3 + step * 1.5,
        EAST - 3 - step * 1.9,
        SOUTH - 3 - step * 1.5,
        3,
      ),
      floor: -0.5 * step,
      ceiling: HIGH,
      light: 2.7,
    })),
    ...[
      [5, 8],
      [31, 8],
      [5, 22],
      [31, 22],
    ].map(([x, y]) => pillar(DIG, x < 18 ? x - 2.6 : x + 2.6, y, 'crates', 0.7)),

    // West: everything that came in the lease.
    door('the storeroom door', box(-0.4, 13.6, 0, 16.4)),
    {
      name: STORE,
      corners: box(-15, 7, -0.4, 23),
      floor: 0,
      ceiling: 5,
      light: 1.3,
      look: { wall: 'crates', floor: 'deck', ceiling: 'slats' },
    },
    ...[
      [-4.4, 9, -2.6, 12],
      [-4.4, 18, -2.6, 21],
      [-9, 8.6, -7, 13],
      [-9, 17, -7, 21.4],
      [-12.8, 12.6, -11, 17.4],
    ].map((sides, which) => block(STORE, box(...sides), which % 2 ? 1.2 : 2.2, 5, 'crates')),

    // East: a room with very good acoustics.
    door('the practice room door', box(36, 13.6, 36.4, 16.4)),
    {
      name: CHOIR,
      corners: cut(36.4, 7, 50, 23, 0.6),
      floor: 0,
      ceiling: 6.5,
      light: 1.1,
      look: { wall: 'velvet', floor: 'rug', riser: 'step' },
    },
    ...[0, 1, 2].map((step) => ({
      name: `riser ${step + 1}`,
      inside: step ? `riser ${step}` : CHOIR,
      corners: box(43 + step * 1.5, 8.6 + step * 0.3, 49 - step * 0.2, 21.4 - step * 0.3),
      floor: 0.45 * (step + 1),
      ceiling: 6.5,
      look: { wall: 'velvet', floor: 'rug', riser: 'step' },
    })),

    // North, beside the stairs, and up: where they've been praying for more room.
    ...steps(3, 0, 1.6, (step) => box(27, -0.8 * (step + 1), 31, -0.8 * step), {
      ceiling: 6,
      look: { wall: 'marble', floor: 'marble' },
    }),
    {
      name: CHAPEL,
      corners: box(23, -13, 35, -2.4),
      floor: 1.6,
      ceiling: 7.6,
      light: 1.25,
      look: { wall: 'marble', floor: 'marble', riser: 'step' },
    },
    ...[
      [25.6, -5.4],
      [32.4, -5.4],
      [25.6, -9],
      [32.4, -9],
    ].map(([x, y]) => pillar(CHAPEL, x, y, 'marble')),

    // A shelf in the west wall of the stairs' side. It can be seen from the top terrace.
    {
      name: 'the ledge',
      corners: box(4.6, -4, 11, 0),
      floor: 3.4,
      ceiling: 7,
      light: 2.7,
      look: { riser: 'cracked' },
    },

    // South.
    door('the armory door', box(16, 30, 20, 30.4), {
      ceiling: 3.4,
      needs: { called: 4 },
      look: { upper: 'gate' },
    }),
    {
      name: 'the armory steps',
      corners: box(15, 30.4, 21, 35),
      floor: -0.3,
      ceiling: 4,
      light: 1.3,
      look: { wall: 'marble', floor: 'marble' },
    },
  ],

  signs: [
    {
      from: [21, 0],
      to: [26, 0],
      heights: [1.4, 3.2],
      lines: ['TENANTS ARE ASKED', 'NOT TO DIG', '(TOO LATE)'],
    },
    {
      from: [11.4, 0],
      to: [15.6, 0],
      heights: [1.4, 3.2],
      lines: ['REHEARSAL ROOM >', 'DOVES (4) >'],
    },
    {
      from: [-15, 13],
      to: [-15, 17],
      heights: [1.8, 3.4],
      lines: ['HANDLE WITH CARE', 'ESPECIALLY', 'THE BRACKETS'],
    },
    {
      from: [50, 12.6],
      to: [50, 17.4],
      heights: [3, 4.8],
      lines: ['TODAY: "LOUDER"', 'TOMORROW: "LOUDER"'],
    },
    {
      from: [27, -13],
      to: [31, -13],
      heights: [4, 5.8],
      lines: ['PLEASE TAKE OFF', 'YOUR SHOES', 'OR HOOVES'],
    },
    {
      from: [21, 30],
      to: [25, 30],
      heights: [1.4, 3.2],
      lines: ['NOTHING IN HERE', '(NOT DOVES)'],
    },
  ],

  lights: [
    light(18, -4, 2.8, 6, GREEN),
    ...[3.4, 32.6].flatMap((x) => [5, 25].map((y) => light(x, y, 2.6, 9, FIRE, 0.95))),
    light(18, 15, 4.6, 13, [1, 0.6, 0.35], 0.85, 'dig'),
    light(18, 3, 4, 8, FIRE, 0.75),
    light(18, 27, 4, 8, FIRE, 0.75),
    light(-3.4, 15, 3.8, 7, GREEN, 0.85, 'store'),
    light(-10, 10, 3.8, 7, GREEN, 0.85, 'store'),
    light(-13.6, 19, 2.4, 7, FIRE),
    ...[10, 20].map((y) => light(39, y, 3.4, 8, [1, 0.6, 0.4])),
    light(48, 15, 4.6, 8, GOLD, 0.9),
    ...[-4.4, -11].map((y) => light(29, y, 5.4, 8, GOLD, 0.95)),
    light(7.8, -2, 6, 6, GOLD, 0.9),
    light(18, 33, 3, 5, GOLD, 0.9),
  ],

  things: [
    { kind: 'code', x: 47.8, y: 9.6, tool: true },
    { kind: 'form', x: 24, y: -12 },
    { kind: 'hardcover', x: 7.8, y: -2.4, needsRope: true },
    { kind: 'terms', x: 9.6, y: -2.4, tool: true, needsRope: true },
    { kind: 'coffee', x: 6, y: -2.4, needsRope: true },
    ...[
      ['labels', 14, 1.6],
      ['coffee', 24, 1.6],
      ['paper', 2.6, 15],
      ['foam', 33.4, 12],
      ['labels', 33.4, 18],
      ['coffee', 5, 26.6],
      ['mail', 31, 26.6],
      ['paper', 14, 15],
      ['labels', 22, 15],
      ['coffee', -5.8, 8.4],
      ['paper', -5.8, 21.6],
      ['mail', -14, 8.2],
      ['labels', -14, 21.8],
      ['coffee', 37.6, 9],
      ['paper', 37.6, 21],
      ['charge', 41.4, 8.4],
      ['foam', 41.4, 21.6],
      ['coffee', 34, -4],
      ['labels', 24, -4],
      ['mail', 34, -12],
      ['coffee', 12, 28.4],
      ['paper', 24, 28.4],
    ].map(([kind, x, y]) => ({ kind, x, y })),
  ],
  callers: [
    {
      look: 'crate',
      x: -13.8,
      y: 15,
      dims: 'store',
      says: 'DOVES. They’re fine. They’re asleep.',
      brings: [
        { kind: 'apprentice', x: -5.8, y: 10 },
        { kind: 'apprentice', x: -5.8, y: 20 },
        { kind: 'sword', x: -2, y: 15 },
      ],
    },
    {
      look: 'crate',
      x: 47.6,
      y: 15,
      says: 'HYMNALS (LOUD). You close the lid again.',
      brings: [
        { kind: 'chorister', x: 40, y: 9.6 },
        { kind: 'chorister', x: 40, y: 20.4 },
        { kind: 'drywaller', x: 38, y: 15 },
      ],
    },
    {
      look: 'crate',
      x: 29,
      y: -11.4,
      says: 'BRACKETS. Four gross, assorted. Only one pair is missing.',
      brings: [
        { kind: 'usher', x: 29, y: -4 },
        { kind: 'sword', x: 25, y: -7 },
        { kind: 'sword', x: 33, y: -7 },
      ],
    },
    {
      look: 'crate',
      x: 18,
      y: 15,
      says: 'Only a packing slip. SWORDS, 400,000. SIGNED OUT. That’s all it says.',
      dims: 'dig',
      brings: [
        { kind: 'sword', x: 8, y: 15 },
        { kind: 'sword', x: 28, y: 15 },
        { kind: 'usher', x: 18, y: 4 },
        { kind: 'welder', x: 18, y: 26 },
      ],
    },
  ],
  lastCall: [
    { kind: 'sword', x: 14, y: 27 },
    { kind: 'sword', x: 22, y: 27 },
    { kind: 'usher', x: 18, y: 27.6 },
  ],
  furniture: [
    ...[3.4, 32.6].flatMap((x) => [5, 25].map((y) => ({ kind: 'brazier', x, y }))),
    { kind: 'brazier', x: -13.6, y: 19 },
    { kind: 'cooler', x: 19.8, y: -6.2 },
    { kind: 'fern', x: 24, y: -3.2 },
    { kind: 'fern', x: 34, y: -3.2 },
  ],
  posts: [
    { x: 7.8, y: -1 },
    { x: 2, y: 13 },
    { x: 34, y: 17 },
    { x: 18, y: 24.8 },
  ],
  seats: [
    [16, 2],
    [20, 2],
    [2, 18],
    [34, 10],
  ].map(([x, y]) => ({ x, y })),
  later: [
    { kind: 'hauler', x: 18, y: 10, wakes: DIG },
    { kind: 'nailer', x: 6, y: 15, wakes: DIG },
    { kind: 'chorister', x: 30, y: 15, wakes: DIG },
    { kind: 'drywaller', x: -10, y: 15, wakes: STORE },
    { kind: 'apprentice', x: -5.8, y: 14, wakes: STORE },
    { kind: 'apprentice', x: -10, y: 21, wakes: STORE },
    { kind: 'chorister', x: 46, y: 12, wakes: CHOIR },
    { kind: 'chorister', x: 46, y: 18, wakes: CHOIR },
    { kind: 'usher', x: 29, y: -7, wakes: CHAPEL },
    { kind: 'foreman', x: 18, y: 19, wakes: DIG },
    { kind: 'sword', x: 24, y: 20, wakes: DEEP },
    { kind: 'sword', x: 12, y: 20, wakes: DEEP },
    { kind: 'welder', x: -10, y: 9, wakes: STORE },
    { kind: 'chorister', x: 47, y: 15, wakes: CHOIR },
    { kind: 'inspector', x: 18, y: 22, wakes: DIG },
    { kind: 'chorister', x: 29, y: -10, wakes: CHAPEL },
  ],
  exits: [{ room: 'the armory steps', says: 'It isn’t doves.' }],
  elevator: { x: 18, y: 33 },
};
