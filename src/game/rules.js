// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The numbers. Distances are in meters, and times in seconds.

export const TICKS_PER_SECOND = 60;
export const TICK = 1 / TICKS_PER_SECOND;

export const PLAYER = {
  radius: 0.32,
  eye: 1.55,
  speed: 5.4,
  run: 1.6, // times as fast
  turn: 2.7,
  patience: 100,
  coffee: 30,
};

/** A hop is for feeling better, and for stepping over a fire. `early` is how long before he lands he may ask. */
export const HOP = { up: 3.9, early: 0.14, overFire: 0.35 };

/**
 * `reach` is how far, `cone` how wide (radians to each side), `wait` how long until it can be used
 * again, and `runsOn` what it needs. `other` is the second use: see src/game/toolbox.js.
 */
export const TOOLS = {
  clipboard: { reach: 2.2, cone: 0.6, harm: 4, push: 7, wait: 0.36, guards: true },
  printer: {
    reach: 24,
    cone: 0.06,
    harm: 1,
    push: 0.8,
    wait: 0.11,
    repeats: true,
    runsOn: 'labels',
    other: { name: 'roll', reach: 10, cone: 0.42, harm: 3, push: 4, wait: 1.5, costs: 15 },
  },
  shredder: {
    reach: 13,
    cone: 0.2,
    harm: 15,
    push: 12,
    wait: 0.85,
    runsOn: 'paper',
    other: {
      name: 'bothHoppers',
      reach: 14,
      cone: 0.34,
      harm: 28,
      push: 20,
      wait: 1.5,
      costs: 2,
      back: 11,
      up: 3.2,
    },
  },
  rope: {
    reach: 17,
    cone: 0.1,
    wait: 0.7,
    other: { name: 'ropeAcross', wait: 0.9, most: 2, ahead: 1.6, wide: 5, harm: 4, stuns: 2.2 },
  },
  tube: {
    speed: 17,
    wait: 0.8,
    runsOn: 'mail',
    other: { name: 'sticky', speed: 14, wait: 0.5, costs: 1 },
  },
  extinguisher: {
    reach: 6.5,
    cone: 0.32,
    chill: 1,
    push: 0.7,
    wait: 0.07,
    repeats: true,
    runsOn: 'foam',
    other: {
      name: 'wholeTank',
      reach: 8,
      cone: 0.7,
      chill: 8,
      push: 15,
      wait: 1.2,
      costs: 40,
      back: 15,
      up: 5.5,
    },
  },
  buffer: {
    reach: 2.1,
    cone: 0.75,
    harm: 2,
    push: 0.5,
    wait: 0.1,
    repeats: true,
    runsOn: 'charge',
    other: { name: 'ride', reach: 1.5, harm: 8, push: 16, wait: 0.1, costs: 1 },
  },
  terms: { reach: 26, cone: 0.12, wait: 1.6, runsOn: 'terms' },
  code: { reach: Infinity, wait: 9, runsOn: 'code' },
  bell: { reach: 16, wait: 9 },
  mop: { reach: 2.4, cone: 0.9, push: 3, wait: 0.3, repeats: true },
};
export const TOOL_NAMES = Object.keys(TOOLS);

/** The keys 1 to 9, and 0. The bell has a key of its own, because there's never time to look for it. */
export const TOOL_KEYS = TOOL_NAMES.filter((name) => name !== 'bell');

/** How much of each thing there can be, and how much is in one of whatever it comes in. */
export const SUPPLIES = {
  labels: { most: 200, each: 40, withTool: 60 },
  paper: { most: 40, each: 6, withTool: 10 },
  mail: { most: 30, each: 5, withTool: 8 },
  foam: { most: 200, each: 60, withTool: 100 },
  charge: { most: 200, each: 60, withTool: 120 },
  terms: { most: 1, each: 1, withTool: 1 },
  code: { most: 1, each: 1, withTool: 1 },
};

/** The rubber stamp is in the other hand, so it can be used whatever is in this one, and at any time. */
export const STAMP = { reach: 3.2, cone: 0.6, harm: 5, push: 17, wait: 0.7, dries: 1.1 };
export const GUARD = { turnsBack: 0.4, leaves: 0.25, wide: 1.1, stuns: 1.4, slows: 0.55 };
export const BLAST = { reach: 3.6, harm: 18, push: 14, up: 10 };
export const HOOK = { speed: 15, lifts: 11, most: 1.4, stuns: 1.1 };
export const SCROLL = { speed: 24, long: 26, wide: 5.5, harm: 60, stays: 2.5 };
export const CODE = { volumes: 14, waits: 2.2, every: 0.34, indexWaits: 1.6, falls: 20 };

/** Who's nearly finished: he stands there, and a clipboard settles it. */
export const STAGGERS = { below: 0.34, seconds: 2.4, calms: 10 };
/** How Dale fights: he circles, at a part of his speed, and for some seconds in every few he charges. */
export const CHARGES = { every: 7, seconds: 3, circles: 0.6 };
export const FREEZES = { at: 9, seconds: 3.6, thaws: 3, shattersFrom: 3 };
/** What a flame leaves on the floor. `reach` is how far a flame flies. */
export const FIRES = { lasts: 4, most: 24, wide: 0.6, harm: 3, every: 0.6, reach: 7.5 };
export const SCALDED = 14; // what it takes out of you to fall in the lake
export const DRIES_IN = 5; // seconds. Whoever falls in again before that has been through enough

/** `far` is how near somebody wants to be before he does anything. */
export const PEOPLE = {
  hauler: {
    patience: 11,
    speed: 3,
    radius: 0.4,
    size: 2.1,
    far: 1.5,
    windup: 0.5,
    rest: 1.2,
    harm: 9,
  },
  nailer: {
    patience: 8,
    speed: 2.5,
    radius: 0.34,
    size: 1.9,
    far: 11,
    windup: 0.6,
    rest: 1.5,
    harm: 5,
    shots: 1,
    shot: 'nail',
    shotSpeed: 10,
  },
  /** A hard hat with somebody's face in it, and wings. Quick, and never only one. */
  apprentice: {
    patience: 5,
    speed: 4.3,
    radius: 0.28,
    size: 1.15,
    floats: 0.75,
    far: 1.35,
    windup: 0.42,
    rest: 0.9,
    harm: 4,
  },
  /** Wheels within wheels, full of eyes, as in the book. It has found some violations. */
  inspector: {
    patience: 13,
    speed: 1.7,
    radius: 0.5,
    size: 2,
    floats: 0.7,
    far: 13,
    windup: 0.9,
    rest: 2.2,
    harm: 6,
    shots: 5,
    shot: 'violation',
    shotSpeed: 5.5,
  },
  /** A gas bottle, with somebody's halo for a burner. The floor burns wherever he has been. */
  welder: {
    patience: 13,
    speed: 1.9,
    radius: 0.44,
    size: 2.15,
    far: 6.5,
    windup: 0.8,
    rest: 1.9,
    harm: 3,
    shots: 5,
    fan: 0.07, // between one and the next, in radians
    shot: 'flame',
    shotSpeed: 6.5,
    burns: 1.5, // a fire every so many meters
    takesCold: 2.2, // times as well as anybody else
  },
  /** Has never been seen to do anything. Everybody near him does it faster. */
  foreman: {
    patience: 16,
    speed: 2.7,
    radius: 0.38,
    size: 2.15,
    far: 0,
    keeps: 7,
    windup: 1,
    rest: 9,
    harm: 0,
    hurries: 9,
  },
  /** He brings his own wall. Nothing gets through it from in front until it breaks. */
  drywaller: {
    patience: 10,
    speed: 2.2,
    radius: 0.42,
    size: 2.1,
    far: 1.6,
    windup: 0.55,
    rest: 1.3,
    harm: 9,
    shield: 18,
    without: 'unsheeted',
  },
  /** It was signed out in good faith, and has been waiting ever since. */
  sword: {
    patience: 5,
    speed: 4.6,
    radius: 0.26,
    size: 1.5,
    floats: 0.8,
    far: 5.5,
    windup: 0.5,
    rest: 1.4,
    harm: 6,
    dashes: 12,
  },
  /** Shows people to their places, at a run. */
  usher: {
    patience: 18,
    speed: 2.9,
    radius: 0.44,
    size: 2.4,
    far: 7,
    windup: 0.75,
    rest: 1.7,
    harm: 11,
    dashes: 15,
  },
  /** Sings. Every note is held for as long as it takes. */
  chorister: {
    patience: 9,
    speed: 2.3,
    radius: 0.36,
    size: 1.6,
    floats: 0.9,
    far: 14,
    keeps: 5,
    windup: 0.7,
    rest: 1.9,
    harm: 5,
    shots: 3,
    fan: 0.3,
    shot: 'note',
    shotSpeed: 5,
  },
  /** Four hundred thousand swords, and a signature for each. */
  quartermaster: {
    boss: true,
    patience: 58,
    speed: 2.7,
    radius: 0.6,
    size: 3,
    far: 13,
    windup: 0.8,
    rest: 1.3,
    harm: 9,
    shots: 5,
    fan: 0.2,
    shot: 'blade',
    shotSpeed: 8,
  },
  /** Nothing can be done to him. He would only make a note of it. */
  archangel: {
    boss: true,
    isUntouchable: true,
    patience: 99,
    speed: 2.2,
    radius: 0.55,
    size: 3.3,
    far: 12,
    windup: 0.9,
    rest: 2.1,
    harm: 9,
    shots: 3,
    fan: 0.24,
    shot: 'bracket',
    shotSpeed: 6.5,
  },
  dale: {
    boss: true,
    patience: 48,
    speed: 2.2,
    radius: 0.5,
    size: 2.6,
    far: 12,
    windup: 0.75,
    rest: 1.4,
    harm: 8,
    shots: 3,
    shot: 'estimate',
    shotSpeed: 7.5,
  },
};

/**
 * How busy the morning is. `harm` is how much each thing bothers you, `most` how much patience they
 * have, and `rest` how long they wait between one thing and the next. `crew` is how many come each time, and `later` how
 * much of the rest of the crew has turned up.
 */
export const MORNINGS = {
  quiet: { harm: 0.5, most: 0.55, rest: 1.7, crew: [2, 1, 1], later: 0.65 },
  monday: { harm: 0.95, most: 0.8, rest: 1.15, crew: [2, 2, 1], later: 0.85 },
  april: { harm: 1.1, most: 1, rest: 1, crew: [2, 2, 2], later: 1 },
};

export const LOOKS_AT_BELL = 2.8;
export const BADGES_TO_BLIND = 10;
export const BLIND_FOR = 2.6;
export const DOWN_FOR = 2.8; // the same in both modes, whatever happens to be flying about
export const FIXES = ['lights', 'wall', 'lunch'];
export const HURRIED = { speed: 1.4, rest: 0.6 };
