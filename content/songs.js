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
  swagger: ['k.k....k..kkk...', '....s.......s...', 'c...h...h...h...'],
  swaggerFill: ['k.k....k..kkk.k.', '....s.....s.sTTT', 'c...h...h.......'],
  queue: ['k.k...k.k.k...k.', '........s.......', 'c.......h...h...'],
  toms: ['k...k...k...k...', 't.tT..t.t.tT..TT', 'c...............'],
  blast: ['k.k.k.k.k.k.k.k.', '.s.s.s.s.s.s.s.s', 'c...h...h...h...'],
  skank: ['k...k...k...k.k.', '..s...s...s...s.', 'c...h...h...h...'],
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

// The second floor: the waiting rooms. It isn't fast, because nothing is, down there. It walks, and it
// takes up the whole corridor. The two high notes in it are the chime for the next number.

const number = {
  guitar: bars(
    'D2 . D2 .  - . F2! .  . . D2 D2  G2! . . .',
    'D2 . D2 .  - . F2! .  . . D2 D2  G#2! . G2! .',
    'D2 . D2 .  - . F2! .  . . D2 D2  G2! . . .',
    'A#2! . . .  A2! . . .  G#2! . . .  G2! . F2! .',
  ),
  drums: beats('swagger', 'swagger', 'swagger', 'swaggerFill'),
};

/** Now serving. It isn't you. */
const chime = {
  guitar: bars(
    'D2 - D2 D2  - - . .  D2 - D2 D2  - . F2! .',
    'D2 - D2 D2  - - . .  D2 - D2 D2  - . D#2! .',
    'D2 - D2 D2  - - . .  D2 - D2 D2  - . F2! .',
    'G#2! . . .  - . G2! .  . . F2! .  D#2! . . .',
  ),
  lead: bars(
    '- . . .  A5 . . .  F5 . . .  . . . -',
    '- . . .  A5 . . .  F5 . . .  . . . -',
    '- . . .  A5 . . .  F5 . . .  . . . -',
    'G#5 . . .  . . . .  D5 . . .  . . . -',
  ),
  drums: beats('queue', 'queue', 'queue', 'toms'),
};

/** What they play while you hold. Everybody knows it, and nobody has ever heard the end. */
const pleaseHold = {
  guitar: bars(
    'F2! . F2 F2  F2 . F2 F2  C3! . C3 C3  C3 . C3 C3',
    'D2! . D2 D2  D2 . D2 D2  A#2! . A#2 A#2  A#2 . A#2 A#2',
    'F2! . F2 F2  F2 . F2 F2  A2! . A2 A2  A2 . A2 A2',
    'A#2! . . A#2  C3! . . C3  D3! . . .  C3! . . .',
  ),
  lead: bars(
    'A4 . . C5  . . F5 .  E5 . . .  C5 . . .',
    'D5 . . F5  . . A5 .  G5 . F5 .  D5 . . .',
    'A5 . G5 .  F5 . . C5  E5 . . .  C#5 . . .',
    'D5 . F5 .  E5 . G5 .  F5 . . .  . . . -',
  ),
  drums: beats('gallop', 'gallop', 'gallop', 'swaggerFill'),
};

const holdSolo = {
  guitar: number.guitar,
  lead: bars(
    'D5 . F5 .  G5 . G#5 G5  F5 . D5 .  C5 . D5 .',
    'F5 G5 F5 D5  C5 D5 C5 A4  G4 A4 C5 D5  F5 . G5 .',
    'A5 . . G5  . . F5 .  A5 . . C6  . . A5 .',
    'D6 . . .  C6 . . .  G#5 . . .  G5 . F5 -',
  ),
  drums: beats('gallop', 'gallop', 'gallop', 'toms'),
};

// The third floor: records. Everything on it is filed, at a run.

const filing = {
  guitar: bars(
    'F#2 F#2 F#2 A2!  . F#2 F#2 F#2  G#2! . F#2 F#2  F#2 C3! . B2!',
    'F#2 F#2 F#2 A2!  . F#2 F#2 F#2  G#2! . F#2 F#2  F#2 F2! . .',
    'F#2 F#2 F#2 A2!  . F#2 F#2 F#2  G#2! . F#2 F#2  F#2 C3! . B2!',
    'D3! . C#3! .  C3! . B2! .  A2! . G#2! .  G2! . F2! .',
  ),
  drums: beats('skank', 'skank', 'skank', 'fill'),
};

/** The drawer sticks. */
const drawer = {
  guitar: bars(
    'F#2! . . .  - . F#2 F#2  G2! . . .  - . F#2 F#2',
    'F#2! . . .  - . F#2 F#2  C3! . . .  - . B2! .',
    'F#2! . . .  - . F#2 F#2  G2! . . .  - . F#2 F#2',
    'A2! . . G#2!  . . G2! .  F#2 F#2 F#2 F#2  F#2 F#2 F#2 F#2',
  ),
  drums: beats('half', 'half', 'half', 'double'),
};

/** In triplicate. */
const triplicate = {
  guitar: bars(
    'D2 D2 D2 D2  D2 D2 D2 D2  D2 D2 D2 D2  D2 D2 D2 D2',
    'A2 A2 A2 A2  A2 A2 A2 A2  E2 E2 E2 E2  E2 E2 E2 E2',
    'F#2 F#2 F#2 F#2  F#2 F#2 F#2 F#2  C#3 C#3 C#3 C#3  C#3 C#3 C#3 C#3',
    'B2! . . .  C#3! . . .  D3! . . .  E3! . . .',
  ),
  lead: bars(
    'F#5 . . .  . . E5 .  D5 . . .  A4 . . .',
    'C#5 . . .  . . E5 .  B4 . . .  G#4 . . .',
    'A4 . C#5 .  F#5 . G#5 .  A5 . . .  G#5 . . .',
    'D6 . . .  C#6 . . .  B5 . . .  G#5 . . -',
  ),
  drums: beats('blast', 'blast', 'blast', 'gallop'),
};

const triplicateSolo = {
  ...triplicate,
  lead: bars(
    'F#5 D5 A4 D5  F#5 D5 A4 D5  A5 F#5 D5 F#5  A5 F#5 D5 F#5',
    'E5 C#5 A4 C#5  E5 C#5 A4 C#5  B5 G#5 E5 G#5  B5 G#5 E5 G#5',
    'C#6 A5 F#5 A5  C#6 A5 F#5 A5  C#6 G#5 F5 G#5  C#6 G#5 F5 G#5',
    'D6 . B5 .  E6 . C#6 .  F#6 . . .  G#5 . . -',
  ),
  drums: beats('double', 'double', 'double', 'fill'),
};

const fill = { guitar: bars('- . . .  . . . .  . . . .  . . E2 E2'), drums: beats('fill') };

/**
 * A floor says which of these it wants, in its own file. `loops` is the part that the song goes back to, so that
 * the first one is only heard once.
 */
export default {
  work: {
    step: 60 / 168 / 4,
    loops: 1,
    parts: [fill, work, work, chorus, chorus, breakage, work, chorus],
  },
  waiting: {
    step: 60 / 124 / 4,
    loops: 1,
    parts: [fill, number, number, chime, pleaseHold, number, holdSolo, chime, pleaseHold],
  },
  records: {
    step: 60 / 196 / 4,
    loops: 1,
    parts: [fill, filing, filing, triplicate, drawer, filing, triplicateSolo, triplicate, drawer],
  },
  dale: {
    step: 60 / 176 / 4,
    loops: 2,
    parts: [fill, weight, weight, breakage, chorus, solo, soloAgain, chorus, work],
  },
};
