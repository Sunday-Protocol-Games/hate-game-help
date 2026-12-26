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
  labels: 60, // that come with the printer
  roll: 40, // in a box of them
  mostLabels: 200,
};

export const TOOLS = {
  clipboard: { reach: 2.1, cone: 0.6, harm: 4, push: 7, wait: 0.42 },
  printer: { reach: 24, cone: 0.06, harm: 1, push: 0.8, wait: 0.11, repeats: true },
  bell: { reach: 16, wait: 9 },
  mop: { reach: 2.4, cone: 0.9, harm: 0, push: 3, wait: 0.3, repeats: true },
};
export const TOOL_NAMES = Object.keys(TOOLS);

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
  dale: {
    patience: 48,
    speed: 2.5,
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
 * have, and `rest` how long they wait between one thing and the next. `crew` is how many come each time.
 */
export const MORNINGS = {
  quiet: { harm: 0.5, most: 0.55, rest: 1.7, crew: [2, 1, 1] },
  monday: { harm: 0.95, most: 0.8, rest: 1.15, crew: [2, 2, 1] },
  april: { harm: 1.1, most: 1, rest: 1, crew: [2, 2, 2] },
};

export const LOOKS_AT_BELL = 2.8;
export const BADGES_TO_BLIND = 10;
export const BLIND_FOR = 2.6;
export const DOWN_FOR = 2.8; // the same in both modes, whatever happens to be flying about
export const FIXES = ['lights', 'wall', 'lunch'];
