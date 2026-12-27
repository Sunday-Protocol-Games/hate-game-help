// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// The lobby again, from the other end. It's the same building, and nearly the same rooms: they're taken
// from lobby.js, and only what has happened to them since is written here.

import lobby from './lobby.js';
import { FIRE, GOLD, light, WELL_EQUIPPED } from './shapes.js';

const HALL = 'the elevator hall';
const RECORDS = 'the records hall';
const GALLERY = 'the gallery';

/** What's different: a door that was locked isn't, and the hole in the wall has had time to settle. */
const since = {
  'the hole in the wall': { kind: undefined },
  'the closet’s back door': { locked: undefined },
  'the elevator door': { locked: undefined },
  'the gate': { needs: { called: 3 } },
  'the step outside': { light: 2, look: { wall: 'rock', floor: 'stone', ceiling: 'heavenSky' } },
};

export default {
  ...lobby,
  id: 'again',
  name: 'THE LOBBY, AGAIN',
  next: 'step',
  wayOn: undefined,
  dale: undefined,
  crew: undefined,
  music: { crew: 'again' },
  says: {
    arrived: 'Your lobby. They’ve put choir stands in it. Stop all three, and get to the gate.',
    called: 'That one has stopped. It’s nearly quiet enough to think.',
    allCalled: 'Quiet. Now the gate, on the north side of the lobby.',
    unlocked: 'The gate is opening.',
    goal: 'choir bell',
    wayOut: 'gate',
    rooms: {
      'the back office': 'They’ve been through your drawers. They’ve alphabetized them.',
      'the lobby': 'Your desk. Somebody has moved your chair.',
      'the waiting area': 'Everybody you’ve ever served is still in here, filling in the form.',
      [GALLERY]: 'Dale: “I did this wall. I’d like it noted that I did this wall.”',
    },
  },
  bar: { counts: [{ of: 3, label: 'CHOIRS STOPPED' }], goDown: 'OUT BY THE GATE' },
  start: { x: 10, y: 56.8, angle: -Math.PI / 2 },
  ally: {
    x: 9.2,
    y: 57.2,
    says: [
      'Dale: “I remember this place. It was open.”',
      'Dale: “Nice lobby. Was it always this much on fire?”',
      'Dale: “I’ll do you a price on the gate.”',
      'Dale: “They’re not even wearing hard hats.”',
      'Dale: “Is there any of that casserole left?”',
    ],
  },
  kit: WELL_EQUIPPED,
  rooms: lobby.rooms.map((room) => ({ ...room, ...since[room.name] })),
  signs: [
    ...lobby.signs.filter(
      ({ lines }) => !['OUR MISSION', 'IT WAS OPEN'].some((text) => lines.includes(text)),
    ),
    {
      from: [14, 0],
      to: [17, 0],
      heights: [1.4, 2.8],
      lines: ['UNDER NEW', 'MANAGEMENT', 'PRAISE BE'],
    },
    { from: [13, -4], to: [13, -1.4], heights: [1.3, 2.7], lines: ['THE END', 'IS THIS WAY'] },
  ],
  lights: [
    ...lobby.lights,
    light(10, 45.6, 3, 7, GOLD, 0.9, 'hall'),
    light(10.4, 28.4, 3, 7, GOLD, 0.9, 'records'),
    light(-3, 12.6, 4, 7, GOLD, 0.9, 'gallery'),
    light(10.5, -2, 3, 7, GOLD, 1),
    light(6, 13, 2.4, 6, FIRE, 0.7),
  ],
  things: [
    { kind: 'code', x: 25.7, y: 23.8, tool: true },
    { kind: 'hardcover', x: 17.6, y: 25.2, needsRope: true },
    { kind: 'form', x: 3.4, y: 38, needsRope: true },
    { kind: 'form', x: 28.8, y: 20.2 },
    { kind: 'terms', x: 5.2, y: 5.4, tool: true },
    { kind: 'coffee', x: 17.6, y: 30, needsRope: true },
    ...[
      ['coffee', 4.4, 49],
      ['paper', 15.6, 49],
      ['labels', 5, 45],
      ['coffee', 15.4, 53],
      ['foam', 10, 34.4],
      ['paper', 2, 31.9],
      ['coffee', 2, 21],
      ['labels', 12.6, 20.4],
      ['labels', 9.4, 31.8],
      ['mail', 17.8, 32],
      ['coffee', 12.3, 17.9],
      ['paper', 9, 17.8],
      ['coffee', 28.6, 25.8],
      ['labels', 21.4, 25.6],
      ['coffee', -4.9, 6.2],
      ['charge', -4.9, 12.9],
      ['labels', 17.8, 1.6],
      ['paper', 2.4, 1.4],
      ['coffee', 1.6, 11],
    ].map(([kind, x, y]) => ({ kind, x, y })),
  ],
  callers: [
    {
      look: 'bell',
      x: 10,
      y: 45.4,
      dims: 'hall',
      brings: [
        { kind: 'usher', x: 10, y: 36 },
        { kind: 'sword', x: 6, y: 44.6 },
        { kind: 'sword', x: 14, y: 44.6 },
      ],
    },
    {
      look: 'bell',
      x: 10.4,
      y: 28.4,
      dims: 'records',
      brings: [
        { kind: 'usher', x: 3, y: 23 },
        { kind: 'chorister', x: 16, y: 21 },
        { kind: 'drywaller', x: 10.4, y: 21 },
      ],
    },
    {
      look: 'bell',
      x: -3,
      y: 12.6,
      dims: 'gallery',
      brings: [
        { kind: 'sword', x: 5, y: 9.6 },
        { kind: 'usher', x: 10, y: 6 },
        { kind: 'chorister', x: 14, y: 8 },
        { kind: 'sword', x: 17, y: 8 },
      ],
    },
  ],
  lastCall: [
    { kind: 'usher', x: 10.5, y: 3 },
    { kind: 'usher', x: 14, y: 4 },
    { kind: 'chorister', x: 6, y: 1.6 },
    { kind: 'sword', x: 10.5, y: -3 },
  ],
  later: [
    { kind: 'chorister', x: 6, y: 49, wakes: HALL },
    { kind: 'chorister', x: 14, y: 49, wakes: HALL },
    { kind: 'usher', x: 10, y: 48, wakes: HALL },
    { kind: 'sword', x: 10, y: 39, wakes: 'the bridge' },
    { kind: 'usher', x: 7, y: 27, wakes: RECORDS },
    { kind: 'sword', x: 13, y: 30, wakes: RECORDS },
    { kind: 'chorister', x: 10.4, y: 22, wakes: RECORDS },
    { kind: 'chorister', x: 4, y: 11, wakes: 'the lobby' },
    { kind: 'usher', x: 14, y: 6, wakes: 'the lobby' },
    { kind: 'sword', x: 10.5, y: 5, wakes: 'the lobby' },
    { kind: 'usher', x: 24, y: 25.6, wakes: 'the back office' },
    { kind: 'sword', x: 9, y: 36, wakes: 'the bridge' },
    { kind: 'inspector', x: 17, y: 12, wakes: 'the lobby' },
    { kind: 'chorister', x: -4, y: 9, wakes: GALLERY },
    { kind: 'usher', x: 5, y: 32, wakes: RECORDS },
    { kind: 'sword', x: 3, y: 13, wakes: 'the lobby' },
  ],
  exits: [{ room: 'the step outside', says: 'Out on the step.' }],
  elevator: { x: 10.5, y: -8 },
};
