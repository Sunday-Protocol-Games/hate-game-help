// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// The Feast of the Extension. This is where everybody is. Nobody here will help, and there's cake.
// The way in is a dumbwaiter, off the box seat in the waiting rooms.

import { block, box, cut, door, FIRE, light, LAMP, pillar } from './shapes.js';

const HALL = 'the banqueting hall';
const TABLES = [4, 9, 14];

export default {
  id: 'feast',
  name: 'THE FEAST OF THE EXTENSION',
  next: 'mail',
  music: { crew: 'feast' },
  says: {
    arrived: 'The Feast of the Extension. So this is where everybody is.',
    wayOut: 'service elevator',
    atLunch: 'He’s at lunch.',
    rooms: { [HALL]: 'Everybody waves. Nobody gets up.' },
  },
  bar: { goDown: 'EVERYBODY IS AT LUNCH' },
  start: { x: 12, y: -2.6, angle: Math.PI / 2 },
  look: { wall: 'velvet', floor: 'rug', ceiling: 'vault', riser: 'step' },
  rooms: [
    {
      name: 'the dumbwaiter',
      corners: box(10.8, -4, 13.2, -0.4),
      floor: 0,
      ceiling: 2.5,
      look: { wall: 'column' },
    },
    door('the serving hatch', box(11, -0.4, 13, 0)),
    { name: HALL, corners: cut(0, 0, 24, 22, 3), floor: 0, ceiling: 7, light: 1.9 },
    ...TABLES.map((y) => block(HALL, box(5, y, 19, y + 1.2), 0.9, 7, 'velvet', 'counter')),
    ...[3, 21].flatMap((x) => [6.5, 15.5].map((y) => pillar(HALL, x, y))),
    door('the service elevator’s door', box(11, 22, 13, 22.4)),
    {
      name: 'the service elevator',
      corners: box(10.6, 22.4, 13.4, 25),
      floor: 0,
      ceiling: 2.6,
      look: { wall: 'column' },
    },
  ],
  signs: [
    {
      from: [15, 0],
      to: [20, 0],
      heights: [2, 4],
      lines: ['FEAST OF THE', 'EXTENSION', 'YOU HAVE MORE TIME'],
    },
    {
      from: [4, 0],
      to: [9, 0],
      heights: [2, 4],
      lines: ['CONGRATULATIONS', 'TO EVERYBODY', 'WHO WAITED'],
    },
    {
      from: [15, 22],
      to: [19, 22],
      heights: [1.6, 3.2],
      lines: ['HELP YOURSELF', 'NOT "H.E.L.P."', 'IT IS BUSY'],
    },
    {
      from: [24, 9],
      to: [24, 13],
      heights: [1.6, 3.2],
      lines: ['TODAY: CASSEROLE', 'TOMORROW: CASSEROLE'],
    },
  ],
  lights: [
    ...[4, 20].flatMap((x) => [2.5, 11, 19.5].map((y) => light(x, y, 2.4, 8, FIRE))),
    ...TABLES.map((y) => light(12, y + 0.6, 3.6, 7, LAMP, 0.8)),
    light(12, -2, 2, 4, LAMP),
    light(12, 23.6, 2, 4, LAMP),
  ],
  things: [
    { kind: 'cake', x: 12, y: 7.4 },
    { kind: 'form', x: 21.4, y: 11 },
    { kind: 'terms', x: 2.6, y: 11, tool: true },
    ...[
      ['coffee', 12, 2],
      ['paper', 8, 7.4],
      ['mail', 16, 7.4],
      ['labels', 8, 12.4],
      ['charge', 16, 12.4],
      ['foam', 12, 12.4],
      ['coffee', 10, 17.4],
      ['paper', 14, 17.4],
    ].map(([kind, x, y]) => ({ kind, x, y })),
  ],
  furniture: [
    ...TABLES.flatMap((y) =>
      [6.4, 9.2, 12, 14.8, 17.6].map((x, seat) => ({
        kind: 'diner',
        x: x + (seat % 2) * 0.3,
        y: y - 0.55,
      })),
    ),
    ...[4, 20].flatMap((x) => [2.5, 19.5].map((y) => ({ kind: 'brazier', x, y }))),
    { kind: 'fern', x: 9.6, y: 21.2 },
    { kind: 'fern', x: 14.4, y: 21.2 },
  ],
  seats: [{ x: 21, y: 17 }],
  exits: [{ room: 'the service elevator', to: 'mail', says: 'Going down, with cake.' }],
  elevator: { x: 12, y: 23.8 },
};
