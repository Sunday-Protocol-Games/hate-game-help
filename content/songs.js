// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// The loud music, written for this game. The joke is in the chorus: it's the tune from the lobby, the one
// that somebody chose from a list, played by people who have had to listen to it for a very long time.
//
// Each line is one bar of sixteen steps.
//   guitar  `E2` is a short note with the hand on the strings, `E2!` is a whole chord that rings until
//           the next thing, `.` changes nothing, and `-` stops it.
//   lead    `E5` rings until the next thing.
//   drums   k is the big drum, s the snare, t and T the toms, h a hat, c a crash. Three lines at once.

const bars = (...lines) => lines.map((line) => line.trim().split(/\s+/));

const DRUMS = {
  fill: ['k...k...k.k.kkkk', 's.sss.sstttTTTss', 'c...............'],
  thrash: ['k..kk.k.k..kk.k.', '....s.......s...', 'h.h.h.h.h.h.h.h.'],
  crash: ['k..kk.k.k..kk.k.', '....s.......s...', 'c...h.h.h.h.h.h.'],
  gallop: ['k.kkk.kkk.kkk.kk', '....s.......s...', 'c...h...h...h...'],
  double: ['kkkkkkkkkkkkkkkk', '....s.......s...', 'c...h...c...h...'],
  half: ['k.....k...k.....', '........s.......', 'c...h...h...h...'],
  halfFill: ['k.....k...k.k.k.', '........s.sstTss', 'c...h...h.......'],
  stomp: ['kk.k.kk.k.k.k.k.', '....s.......s...', 'c...h...h...h...'],
};

const beats = (...names) => names.map((name) => DRUMS[name]);

/** A gallop, and something falling down the stairs at the end of it. */
const work = {
  guitar: bars(
    'E2 . E2 E2  E2 . E2 E2  G2! . . F#2! . . E2 E2',
    'E2 . E2 E2  E2 . E2 E2  A2! . . A#2! . . A2! .',
    'E2 . E2 E2  E2 . E2 E2  G2! . . F#2! . . E2 E2',
    'E2 . E2 E2  G2! . F#2! .  B2! . A2! .  G2! . F#2! .',
  ),
  drums: beats('crash', 'thrash', 'thrash', 'gallop'),
};

/** Somebody chose it from a list. */
const chorus = {
  guitar: bars(
    'E2! . E2 E2  E2 . E2 E2  D2! . D2 D2  D2 . D2 D2',
    'D2! . D2 D2  D2 . D2 D2  G2! . G2 G2  G2 . G2 G2',
    'E2! . E2 E2  E2 . E2 E2  G2! . G2 G2  G2 . G2 G2',
    'C3! . C3 C3  D3! . D3 D3  E3! . . .  D3! . B2! .',
  ),
  lead: bars(
    'E5 . . G5  . . B5 .  A5 . . .  F#5 . . .',
    'D5 . . F#5  . . A5 .  G5 . . .  . . . .',
    'E5 . . G5  . . B5 .  D6 . . .  B5 . . .',
    'C6 . B5 .  A5 . F#5 .  G5 . . .  . . - .',
  ),
  drums: beats('double', 'double', 'double', 'gallop'),
};

/** Very heavy, and in no hurry. This is what plays when he puts his foot on something. */
const weight = {
  guitar: bars(
    'E2! . . .  . . F2! .  . . E2! .  . . E2 E2',
    'G2! . . .  . . F#2! .  F2! . . .  . . E2 E2',
    'E2! . . .  . . F2! .  . . E2! .  . . E2 E2',
    'A#2! . . .  A2! . . .  F2! . . .  - . E2 E2',
  ),
  drums: beats('half', 'half', 'half', 'halfFill'),
};

/** For furniture. */
const breakage = {
  guitar: bars(
    'E2 E2 - E2  - E2 E2 -  E2 - E2 -  F2! . E2 -',
    'E2 E2 - E2  - E2 E2 -  E2 - E2 -  A#2! . A2! .',
    'E2 E2 - E2  - E2 E2 -  E2 - E2 -  F2! . E2 -',
    'G2! . - G2!  . - F#2! .  - F2! . -  E2! . . .',
  ),
  drums: beats('stomp', 'stomp', 'stomp', 'fill'),
};

/** Whoever is in charge of the lead has been waiting for this since about 1974. */
const solo = {
  guitar: bars(
    'E2 . E2 E2  E2 . E2 E2  E2 . E2 E2  E2 . E2 E2',
    'C2! . C2 C2  C2 . C2 C2  D2! . D2 D2  D2 . D2 D2',
    'E2 . E2 E2  E2 . E2 E2  F#2! . F#2 F#2  F#2 . F#2 F#2',
    'G2! . G2 G2  G2 . G2 G2  B2! . . .  B2! . B2 B2',
  ),
  lead: bars(
    'E4 G4 B4 E5  D5 B4 G4 B4  A4 G4 E4 G4  A4 B4 D5 E5',
    'G5 . F#5 E5  D5 . E5 D5  B4 . D5 B4  A4 G4 F#4 E4',
    'E5 B4 G4 E5  B4 G4 E5 B4  F#5 C5 A4 F#5  C5 A4 F#5 C5',
    'G5 D5 B4 G5  D5 B4 A5 E5  B5 . . .  . . D#5 F#5',
  ),
  drums: beats('double', 'double', 'double', 'double'),
};

const soloAgain = {
  ...solo,
  lead: bars(
    'B5 . . .  A5 G5 E5 .  G5 . . .  E5 D5 B4 .',
    'C5 E5 G5 C6  . . B5 G5  D5 F#5 A5 D6  . . A5 F#5',
    'E6 . D6 B5  E6 . D6 B5  F#5 A5 C6 A5  F#5 A5 C6 A5',
    'G5 B5 D6 B5  G5 B5 D6 G6  F#6 . . .  . . . -',
  ),
};

const fill = { guitar: bars('- . . .  . . . .  . . . .  . . E2 E2'), drums: beats('fill') };

/** `loops` is the part that the song goes back to, so that the first one is only heard once. */
export default {
  work: {
    step: 60 / 168 / 4,
    loops: 1,
    parts: [fill, work, work, chorus, chorus, breakage, work, chorus],
  },
  dale: {
    step: 60 / 176 / 4,
    loops: 2,
    parts: [fill, weight, weight, breakage, chorus, solo, soloAgain, chorus, work],
  },
};
