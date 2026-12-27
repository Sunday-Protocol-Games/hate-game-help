// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// The waiting rooms, one floor down. A round hall goes around a pit, and in the middle of the pit, where
// everybody can see it, is the elevator. There are four rooms to wait in. Call the number in each, and
// a piece of the bridge comes up.
//
// The hall has eight sides, so everything here is measured from one of them: `on(side, x, y)` is `x`
// meters along that side from its middle, and `y` meters from the middle of the pit. Side 0 is south,
// and they go around clockwise: 2 is west, 4 is north, and 6 is east.

const MIDDLE = 20;
const [ISLAND, PIT, HALL] = [2.6, 8, 12]; // how far each of them goes from the middle, in meters
const DOOR = 0.4;
const SLANT = Math.tan(Math.PI / 8);

const on = (side, x, y) => {
  const turn = (side * Math.PI) / 4;
  return [
    MIDDLE + x * Math.cos(turn) - y * Math.sin(turn),
    MIDDLE + x * Math.sin(turn) + y * Math.cos(turn),
  ];
};
const box = (side, left, near, right, far) =>
  [
    [left, near],
    [right, near],
    [right, far],
    [left, far],
  ].map(([x, y]) => on(side, x, y));
const at = (side, x, y, more = {}) => {
  const [east, south] = on(side, x, y);
  return { x: east, y: south, ...more };
};

const SIDES = [0, 1, 2, 3, 4, 5, 6, 7];
/** Where two sides of a ring meet. Each corner is worked out once, so that both have the same one. */
const cornersOf = (far) => SIDES.map((side) => on(side, -far * SLANT, far));
const [island, pit, hall] = [ISLAND, PIT, HALL].map(cornersOf);
const next = (side) => (side + 7) % 8;

const PLATES = 4;
const plate = (which) => PIT - ((PIT - ISLAND) * which) / PLATES;
const BRIDGE = ISLAND * SLANT; // half as wide as it is

const HOLD = { side: 2, name: 'the hold room' };
const VIP = { side: 3, name: 'the V.I.P. room' };
const WITHOUT = { side: 5, name: 'the room for those without an appointment' };
const WITH = { side: 6, name: 'the room for those with an appointment' };

const pitLook = { wall: 'rock', floor: 'fire', ceiling: 'sky', riser: 'rock' };
const plateLook = { wall: 'rock', floor: 'stone', ceiling: 'sky', riser: 'rock' };
const PIT_IS = { floor: -2.4, ceiling: 13, light: 1.7 };

/** A door in the middle of a side, and the room behind it. */
const waitingRoom = ({ side, name }, { floor = 0, ceiling = 4.6, light = 1, look }) => [
  {
    name: `the door of ${name}`,
    kind: 'door',
    corners: box(side, -1.2, HALL, 1.2, HALL + DOOR),
    floor: 0,
    ceiling: 2.6,
    look: { upper: 'door', wall: 'step' },
  },
  {
    name,
    corners: [
      [-4.6, 12.4],
      [4.6, 12.4],
      [6, 16],
      [6, 22],
      [-6, 22],
      [-6, 16],
    ].map(([x, y]) => on(side, x, y)),
    floor,
    ceiling,
    light,
    look,
  },
];

/** A way from one waiting room to the next, for whoever thinks that the other line is moving. */
const passage = (from, to) => ({
  name: 'the shortcut',
  corners: [on(from, -6, 18.4), on(from, -6, 20.4), on(to, 6, 20.4), on(to, 6, 18.4)],
  floor: 0,
  ceiling: 2.7,
  look: { ceiling: 'slats', wall: 'step', riser: 'step' },
});

const bench = ({ side, name }, left, near, right, far, floor) => ({
  name: 'a bench',
  kind: 'table',
  inside: name,
  corners: box(side, left, near, right, far),
  floor,
  ceiling: 4.6,
  look: { floor: 'counter', riser: 'desk' },
});
const post = ({ side, name }, x, y) => ({
  name: 'a pillar',
  kind: 'solid',
  inside: name,
  corners: box(side, x - 0.45, y - 0.45, x + 0.45, y + 0.45),
  floor: 0,
  ceiling: 0,
  look: { upper: 'column' },
});

export default {
  name: 'THE WAITING ROOMS',
  id: 'waiting',
  next: 'mail',
  music: { crew: 'waiting' },
  says: {
    arrived: 'The waiting rooms. Call all four numbers, and the bridge comes up.',
    called: 'Now serving. A piece of the bridge comes up, and somebody heard.',
    allCalled: 'The bridge is up. So is everybody else.',
    goal: 'number to call',
    rooms: {
      'the V.I.P. room': 'Very Inconvenienced Persons. They’ve been waiting longer, and it shows.',
      'the hold room': 'Radio: your call is important. So is everybody’s.',
      'the box seat': 'The box seat. Best view of the line in the house.',
    },
  },
  pit: { harm: 6 }, // it's right in front of him, so falling in costs less than the lake does
  start: at(0, 0, 16.4, { angle: -Math.PI / 2 }),
  look: { wall: 'hall', floor: 'slabs', ceiling: 'vault', riser: 'rock' },
  /** Nobody can be expected to do this floor with less. */
  kit: {
    tools: ['printer', 'shredder', 'rope'],
    supplies: { labels: 80, paper: 12 },
    patience: 80,
  },

  rooms: [
    {
      name: 'the landing',
      corners: box(0, -2.6, HALL + DOOR, 2.6, 18),
      floor: 0,
      ceiling: 3.4,
      look: { wall: 'column', floor: 'rug', ceiling: 'slats' },
    },
    // No door here: the first thing that anybody sees is the elevator, and that he can't get to it.
    {
      name: 'the landing’s arch',
      corners: box(0, -2, HALL, 2, HALL + DOOR),
      floor: 0,
      ceiling: 3.2,
      look: { wall: 'step', upper: 'column' },
    },
    ...SIDES.map((side) => ({
      name: 'the round hall',
      corners: [hall[side], hall[next(side)], pit[next(side)], pit[side]],
      floor: 0,
      ceiling: 7,
      light: 1.35,
    })),
    ...SIDES.slice(1).map((side) => ({
      name: 'the pit',
      corners: [pit[side], pit[next(side)], island[next(side)], island[side]],
      ...PIT_IS,
      look: pitLook,
    })),
    ...[-1, 1].map((way) => ({
      name: 'the pit',
      corners: [
        on(0, way * PIT * SLANT, PIT),
        on(0, way * BRIDGE, PIT),
        on(0, way * BRIDGE, ISLAND),
      ],
      ...PIT_IS,
      look: pitLook,
    })),
    // Under the fire, until somebody's number is called.
    ...Array.from({ length: PLATES }, (_, which) => ({
      name: 'the bridge',
      kind: 'plate',
      corners: [
        on(0, -BRIDGE, plate(which)),
        on(0, BRIDGE, plate(which)),
        on(0, BRIDGE, plate(which + 1)),
        on(0, -BRIDGE, plate(which + 1)),
      ],
      ...PIT_IS,
      floor: PIT_IS.floor + 0.3,
      risesTo: 0,
      look: plateLook,
    })),
    { name: 'the island', corners: island, floor: 0, ceiling: 13, light: 1.5, look: plateLook },
    {
      name: 'the elevator',
      inside: 'the island',
      corners: box(0, -1.1, -1.1, 1.1, 1.1),
      floor: 0.3,
      ceiling: 13,
      light: 1.8,
      look: { ...plateLook, floor: 'rug', riser: 'step' },
    },

    // 1. Your call is important.
    ...waitingRoom(HOLD, {
      look: { wall: 'tiles', floor: 'lino', ceiling: 'slats', riser: 'step' },
    }),
    ...[
      [-3, 16],
      [3, 16],
      [-3, 19.4],
      [3, 19.4],
    ].map(([x, y]) => post(HOLD, x, y)),

    // 2. Very Inconvenienced Persons, who are waiting higher up.
    ...waitingRoom(VIP, {
      ceiling: 5.6,
      look: { wall: 'velvet', floor: 'rug', ceiling: 'vault', riser: 'step' },
    }),
    ...[0, 1, 2].map((step) => ({
      name: step === 2 ? 'the dais' : `the dais, step ${step + 1}`,
      inside: step ? `the dais, step ${step}` : VIP.name,
      corners: box(
        VIP.side,
        -4.6 + step * 0.45,
        16.9 + step * 0.45,
        4.6 - step * 0.45,
        21.6 - step * 0.2,
      ),
      floor: 0.45 * (step + 1),
      ceiling: 5.6,
      look: { wall: 'velvet', floor: 'rug', riser: 'step' },
    })),

    // 3. Whoever has no appointment waits in the dark, among the filing.
    ...waitingRoom(WITHOUT, {
      floor: -0.45,
      light: 0.75,
      look: { wall: 'drawers', floor: 'slabs', ceiling: 'slats', riser: 'step' },
    }),
    ...[
      [-4.2, 15.6, -1.6, 16.4],
      [1.2, 14.9, 2, 17.6],
      [-3.4, 18.2, -2.6, 20.6],
      [1, 19.2, 4, 20],
    ].map((sides) => ({
      name: 'a shelf',
      kind: 'solid',
      inside: WITHOUT.name,
      corners: box(WITHOUT.side, ...sides),
      floor: 1.7,
      ceiling: 4.6,
      look: { floor: 'counter', riser: 'drawers' },
    })),

    // 4. And whoever has one waits on a bench.
    ...waitingRoom(WITH, {
      look: { wall: 'tiles', floor: 'lino', ceiling: 'slats', riser: 'step' },
    }),
    ...[15.4, 17.4, 19.4].flatMap((y) => [
      bench(WITH, -4.4, y, -1.1, y + 0.6, 0.5),
      bench(WITH, 1.1, y, 4.4, y + 0.6, 0.5),
    ]),

    passage(HOLD.side, VIP.side),
    passage(WITHOUT.side, WITH.side),

    // Up in the north wall. Everybody can see it, and only a rope can get there.
    {
      name: 'the box seat',
      corners: box(4, -2.4, HALL, 2.4, 15.4),
      floor: 3,
      ceiling: 6.4,
      light: 1.3,
      look: { wall: 'velvet', floor: 'rug', riser: 'cracked' },
    },
    // Behind it, for the plates. It goes to wherever the plates are.
    {
      name: 'the dumbwaiter',
      corners: box(4, -1, 15.4, 1, 17),
      floor: 3,
      ceiling: 5.2,
      light: 1.2,
      look: { wall: 'column', floor: 'mat', ceiling: 'slats' },
    },
  ],
  exits: [
    { room: 'the elevator' },
    { room: 'the dumbwaiter', to: 'feast', says: 'Room service. It’s going up.' },
  ],

  signs: [
    {
      from: on(4, 1.1, 15.4),
      to: on(4, 2.3, 15.4),
      heights: [4.2, 5.2],
      lines: ['CATERING', 'STAFF ONLY'],
    },
    ...[
      [HOLD, ['PLEASE HOLD']],
      [VIP, ['V.I.P.', 'VERY INCONVENIENCED', 'PERSONS']],
      [WITHOUT, ['WITHOUT AN', 'APPOINTMENT']],
      [WITH, ['WITH AN', 'APPOINTMENT']],
    ].map(([{ side }, lines]) => ({
      from: on(side, 1.7, HALL),
      to: on(side, 4.3, HALL),
      heights: [1.4, 2.6],
      lines,
    })),
    {
      from: on(1, -2, HALL),
      to: on(1, 2, HALL),
      heights: [1.3, 2.9],
      lines: ['PLEASE WAIT HERE', 'TO BE TOLD', 'WHERE TO WAIT'],
    },
    {
      from: on(7, -2, HALL),
      to: on(7, 2, HALL),
      heights: [1.3, 2.9],
      lines: ['ELEVATOR', 'FOR CALLED NUMBERS', 'ONLY'],
    },
    {
      from: on(HOLD.side, -2, 22),
      to: on(HOLD.side, 2, 22),
      heights: [2.4, 3.8],
      lines: ['YOU ARE NUMBER', '1 IN THE QUEUE', '(IT IS A LONG 1)'],
    },
    {
      from: on(WITHOUT.side, -2, 22),
      to: on(WITHOUT.side, 2, 22),
      heights: [2, 3.4],
      lines: ['DID YOU HAVE', 'AN APPOINTMENT', 'TO SEE THIS SIGN'],
    },
    // The one advertisement on this floor: see "The advertisements" in the plan.
    {
      from: on(WITH.side, -4.4, 22),
      to: on(WITH.side, -1.6, 22),
      heights: [1.2, 3.4],
      lines: ['HUMANS &', 'TAX EVASION', '', 'THE BOOK', 'OF ALL THIS'],
    },
    {
      from: on(WITH.side, 1.6, 22),
      to: on(WITH.side, 4.4, 22),
      heights: [1.4, 2.8],
      lines: ['SOMEBODY WILL BE', 'WITH YOU', 'IN THE END'],
    },
  ],

  lights: [
    at(0, 0, 15.4, { z: 2.6, reach: 6, color: [1, 0.78, 0.45], power: 0.9 }),
    // The fire in the pit, and then whatever stands around it.
    ...SIDES.map((side) =>
      at(side, 0, 6.4, { z: 1, reach: 8.5, color: [1, 0.4, 0.12], power: 0.55 }),
    ),
    at(0, 0, 0, { z: 3.4, reach: 6, color: [1, 0.85, 0.6], power: 0.9 }),
    ...[1, 7].map((side) => at(side, 0, 11.2, { reach: 6, color: [1, 0.5, 0.18], power: 0.9 })),
    ...[
      [-3.6, 13.4],
      [4.8, 20.8],
    ].map(([x, y]) => at(HOLD.side, x, y, { reach: 7, color: [1, 0.5, 0.18], power: 0.9 })),
    at(HOLD.side, 0, 17.6, { z: 4, reach: 7, color: [0.5, 0.9, 0.55], power: 0.6 }),
    ...[-5, 5].map((x) => at(VIP.side, x, 20.6, { reach: 7, color: [1, 0.55, 0.22], power: 0.95 })),
    at(VIP.side, 0, 15.4, { z: 4.6, reach: 7, color: [1, 0.72, 0.5], power: 0.8 }),
    at(WITHOUT.side, 0, 17, {
      z: 3.8,
      reach: 8.5,
      color: [0.5, 0.9, 0.55],
      power: 0.85,
      lamp: 'without',
    }),
    at(WITHOUT.side, 0, 21, { z: 1.5, reach: 4, color: [1, 0.3, 0.16], power: 0.9 }),
    at(WITH.side, 0, 15, { z: 3.8, reach: 7.5, color: [0.95, 0.9, 0.7], power: 0.75 }),
    at(WITH.side, 0, 20, { z: 3.8, reach: 7.5, color: [0.95, 0.9, 0.7], power: 0.75 }),
    at(4, 0, 13.8, { z: 5.4, reach: 6, color: [1, 0.78, 0.45], power: 0.95 }),
  ],

  things: [
    at(HOLD.side, -3.6, 14.4, { kind: 'extinguisher', tool: true }),
    at(VIP.side, 0, 18.7, { kind: 'buffer', tool: true }),
    at(WITH.side, 3.4, 14, { kind: 'tube', tool: true }),
    at(1, 2.6, 11.2, { kind: 'coffee' }),
    at(7, -2.6, 11.2, { kind: 'labels' }),
    at(HOLD.side, 5.2, 16.6, { kind: 'coffee' }),
    at(HOLD.side, -5.2, 21.2, { kind: 'foam' }),
    at(HOLD.side, 4.6, 21.2, { kind: 'paper' }),
    at(VIP.side, -5.2, 21.2, { kind: 'coffee' }),
    at(VIP.side, 5.3, 16.6, { kind: 'labels' }),
    at(VIP.side, 3.4, 13.6, { kind: 'paper' }),
    at(WITHOUT.side, -5, 21, { kind: 'coffee' }),
    at(WITHOUT.side, 5, 21.2, { kind: 'labels' }),
    at(WITHOUT.side, 4.4, 15.4, { kind: 'paper' }),
    at(WITH.side, -5.3, 16.6, { kind: 'mail' }),
    at(WITH.side, 5.3, 21.2, { kind: 'coffee' }),
    at(WITH.side, -5.3, 21.2, { kind: 'labels' }),
    at(4, 0, 14.2, { kind: 'hardcover', needsRope: true }),
    at(WITHOUT.side, 5.2, 18.6, { kind: 'form' }),
    at(4, 1.6, 14.4, { kind: 'terms', tool: true, needsRope: true }),
    at(4, -1.6, 14.4, { kind: 'coffee', needsRope: true }),
  ],

  /** NOW SERVING. Walk up to one, and the number changes, and somebody hears it: `brings`. */
  callers: [
    at(HOLD.side, 0, 21, {
      brings: [
        at(2, 0, 10.6, { kind: 'welder' }),
        at(3, 0, 10, { kind: 'hauler' }),
        at(1, 0, 10, { kind: 'nailer' }),
      ],
    }),
    at(VIP.side, 0, 20.7, {
      brings: [
        at(3, 0, 10.6, { kind: 'hauler' }),
        at(4, 0, 10, { kind: 'nailer' }),
        at(2, 0, 10, { kind: 'hauler' }),
      ],
    }),
    at(WITHOUT.side, 0, 21, {
      dims: 'without',
      brings: [
        at(5, -1, 10.6, { kind: 'apprentice' }),
        at(5, 1, 10.6, { kind: 'apprentice' }),
        at(4, 0, 10, { kind: 'apprentice' }),
        at(6, 0, 10, { kind: 'apprentice' }),
      ],
    }),
    at(WITH.side, 0, 21, {
      brings: [
        at(6, 0, 10.6, { kind: 'nailer' }),
        at(7, 0, 10, { kind: 'welder' }),
        at(5, 0, 10, { kind: 'nailer' }),
      ],
    }),
  ],
  /** When the last piece of the bridge is up, whoever is left has noticed. */
  lastCall: [
    at(1, 0, 10.4, { kind: 'hauler' }),
    at(7, 0, 10.4, { kind: 'hauler' }),
    at(2, 0, 10.4, { kind: 'foreman' }),
    at(6, 0, 10.4, { kind: 'welder' }),
  ],

  furniture: [
    at(0, 0, -0.7, { kind: 'lift' }),
    ...[1, 7].map((side) => at(side, 0, 11.2, { kind: 'brazier' })),
    at(HOLD.side, -3.6, 13.4, { kind: 'brazier' }),
    at(HOLD.side, 4.8, 20.8, { kind: 'brazier' }),
    ...[-5, 5].map((x) => at(VIP.side, x, 20.6, { kind: 'brazier' })),
    at(WITH.side, -4.2, 13.4, { kind: 'cooler' }),
    at(WITH.side, 4.4, 13.2, { kind: 'fern' }),
    at(0, -2, 17.4, { kind: 'fern' }),
    at(0, 2, 17.4, { kind: 'fern' }),
    at(4, -3.6, 11.4, { kind: 'fern' }),
    at(4, 3.6, 11.4, { kind: 'fern' }),
    at(VIP.side, -3.6, 13.6, { kind: 'cooler' }),
  ],
  posts: [at(4, 0, 12.4), at(1, -3.6, 11), at(7, 3.6, 11), at(VIP.side, 2.8, 18.2)],

  /** They died upstairs. They have a number now, and they look up when you come in. */
  guests: [
    at(WITH.side, -3.6, 16.7, { kind: 'hauler' }),
    at(WITH.side, -2, 16.7, { kind: 'nailer' }),
    at(WITH.side, 2.2, 18.7, { kind: 'apprentice' }),
    at(WITH.side, 3.8, 18.7, { kind: 'hauler' }),
    at(WITH.side, -2.8, 20.8, { kind: 'foreman' }),
    at(VIP.side, -5.2, 18.4, { kind: 'inspector' }),
    at(HOLD.side, -5.2, 18, { kind: 'nailer' }),
  ],
  seats: [
    ...[-3.6, -2, 2, 3.6].flatMap((x) => [at(WITH.side, x, 14.9), at(WITH.side, x, 18.6)]),
    ...[-3.4, 3.4].map((x) => at(WITH.side, x, 16.7)),
    ...[13.6, 14.4].map((y) => at(HOLD.side, 3.6, y)),
    ...[-2, -0.8, 0.8, 2].map((x) => at(HOLD.side, x, 13.2)),
    ...[-2, 2].map((x) => at(VIP.side, x, 13.2)),
    ...[-5.2, 5.2].map((x) => at(WITHOUT.side, x, 17.4)),
  ],

  /** Who's already down here. The first of them come even on a quiet morning. */
  later: [
    at(3, 0, 10, { kind: 'hauler', wakes: 'the round hall' }),
    at(HOLD.side, 0, 18.6, { kind: 'welder', wakes: HOLD.name }),
    at(VIP.side, 0, 19.6, { kind: 'foreman', wakes: VIP.name }),
    at(VIP.side, -2.4, 19.4, { kind: 'nailer', wakes: VIP.name }),
    at(WITHOUT.side, -1, 19.4, { kind: 'apprentice', wakes: WITHOUT.name }),
    at(WITHOUT.side, 0.2, 18, { kind: 'apprentice', wakes: WITHOUT.name }),
    at(WITHOUT.side, 4.8, 18, { kind: 'apprentice', wakes: WITHOUT.name }),
    at(WITH.side, 0, 18.8, { kind: 'hauler', wakes: WITH.name }),
    at(WITH.side, 5.2, 19, { kind: 'nailer', wakes: WITH.name }),
    at(4, 0, 2, { kind: 'inspector', wakes: 'the round hall' }),
    at(VIP.side, 2.4, 19.4, { kind: 'nailer', wakes: VIP.name }),
    at(5, 0, 10, { kind: 'nailer', wakes: 'the round hall' }),
    at(WITHOUT.side, -4.6, 18.6, { kind: 'apprentice', wakes: WITHOUT.name }),
    at(HOLD.side, 1.6, 20, { kind: 'hauler', wakes: HOLD.name }),
    at(HOLD.side, -1.4, 17.4, { kind: 'welder', wakes: HOLD.name }),
    at(WITH.side, -5.2, 18.8, { kind: 'welder', wakes: WITH.name }),
  ],
  elevator: at(0, 0, 0),
};
