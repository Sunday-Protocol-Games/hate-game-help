// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// The music, written for this game. A tune is played a step at a time, and `step` is how many seconds
// one takes. `C#5` is a note, `.` is a rest, and a line ends where a bar does.

const notes = (...bars) => bars.join(' ').trim().split(/\s+/);

export default {
  /** The lobby, before eight. Somebody chose it from a list. */
  lobby: {
    step: 0.17,
    lead: notes(
      'E4 . . G4 . . B4 .  A4 . . . F#4 . . .',
      'D4 . . F#4 . . A4 .  G4 . . . . . . .',
      'E4 . . G4 . . B4 .  D5 . . . B4 . . .',
      'C5 . B4 . A4 . F#4 .  G4 . . . . . . .',
    ),
    bass: notes(
      'E2 . . B2 . . E3 .  D2 . . A2 . . D3 .',
      'D2 . . A2 . . D3 .  G2 . . D3 . . G2 .',
      'E2 . . B2 . . E3 .  G2 . . D3 . . G2 .',
      'C2 . . G2 . . D2 .  G2 . . D3 . . . .',
    ),
    drums: 'k..h..s.k..h..s.',
  },
};
