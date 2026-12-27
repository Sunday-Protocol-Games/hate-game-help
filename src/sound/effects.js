// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

/** A sound for each event in the game. Every one is given the chip and the time to start. */
export const effects = {
  move(chip, time) {
    chip.beep(170, time, 0.05, 0.4, { to: 120, wave: 'triangle' });
  },
  choose(chip, time) {
    chip.beep(110, time, 0.16, 0.9, { to: 55, wave: 'triangle' });
    chip.noise(time, 0.07, 0.6, { pitch: 900 });
  },

  clipboard(chip, time) {
    chip.noise(time, 0.09, 0.5, { pitch: 1100 });
  },
  whack(chip, time) {
    chip.beep(150, time, 0.16, 1.3, { to: 42, wave: 'triangle' });
    chip.noise(time, 0.1, 1.5, { pitch: 850 });
    chip.noise(time + 0.05, 0.16, 0.7, { pitch: 320 });
  },
  printer(chip, time) {
    chip.beep(980, time, 0.035, 0.35, { to: 620 });
    chip.noise(time, 0.05, 0.7, { pitch: 3600 });
  },
  badge(chip, time) {
    chip.noise(time + 0.03, 0.04, 0.9, { pitch: 1400 });
    chip.beep(210, time + 0.03, 0.06, 0.5, { to: 120, wave: 'triangle' });
  },
  roll(chip, time) {
    for (let badge = 0; badge < 12; badge++) effects.printer(chip, time + badge * 0.03);
    chip.beep(300, time + 0.36, 0.5, 0.6, { to: 60, wave: 'sawtooth', soft: 1200 });
  },
  shredder(chip, time) {
    chip.beep(120, time, 0.3, 2, { to: 30, wave: 'triangle' });
    chip.noise(time, 0.09, 2.2, { pitch: 1300 });
    chip.noise(time + 0.03, 0.34, 1.5, { pitch: 480 });
    for (let turn = 0; turn < 3; turn++)
      chip.noise(time + 0.42 + turn * 0.09, 0.05, 0.8, { pitch: 2100 });
  },
  bothHoppers(chip, time) {
    effects.shredder(chip, time);
    chip.beep(80, time, 0.6, 2.2, { to: 22, wave: 'triangle' });
    chip.noise(time + 0.05, 0.6, 1.8, { pitch: 300 });
  },
  rope(chip, time) {
    chip.noise(time, 0.16, 1, { pitch: 2400, wide: 1.6 });
    chip.beep(240, time, 0.16, 0.6, { to: 900, wave: 'triangle' });
  },
  ropeAcross(chip, time) {
    for (const [index, note] of [392, 523].entries())
      chip.beep(note, time + index * 0.09, 0.14, 0.8, { wave: 'triangle' });
  },
  tripped(chip, time) {
    chip.beep(330, time, 0.12, 1, { to: 110, wave: 'triangle' });
    chip.noise(time + 0.18, 0.2, 1.6, { pitch: 300 });
  },
  tube(chip, time) {
    chip.beep(70, time, 0.22, 1.8, { to: 210, wave: 'triangle' });
    chip.noise(time, 0.25, 1.4, { pitch: 900, wide: 1.8 });
  },
  sticky(chip, time) {
    effects.tube(chip, time);
  },
  stuck(chip, time) {
    chip.beep(880, time, 0.05, 0.6);
    chip.beep(1175, time + 0.09, 0.07, 0.6);
  },
  boom(chip, time) {
    chip.beep(95, time, 0.7, 2.6, { to: 20, wave: 'triangle' });
    chip.noise(time, 0.12, 2.4, { pitch: 900 });
    chip.noise(time + 0.04, 0.8, 2.2, { pitch: 220 });
  },
  extinguisher(chip, time) {
    chip.noise(time, 0.1, 0.8, { pitch: 5200, wide: 1.8 });
  },
  wholeTank(chip, time) {
    chip.noise(time, 0.8, 1.8, { pitch: 3400, wide: 1.8 });
    chip.beep(60, time, 0.5, 1.4, { to: 180, wave: 'triangle' });
  },
  frozen(chip, time) {
    for (const [index, note] of [1568, 2093, 2637].entries())
      chip.beep(note, time + index * 0.05, 0.3, 0.4, { wave: 'triangle' });
  },
  shattered(chip, time) {
    for (let bit = 0; bit < 9; bit++)
      chip.noise(time + bit * 0.035, 0.06, 1.1, { pitch: 3000 + ((bit * 1337) % 4000) });
    chip.beep(140, time, 0.2, 1.6, { to: 40, wave: 'triangle' });
  },
  buffer(chip, time) {
    chip.beep(92, time, 0.12, 0.9, { to: 104, wave: 'sawtooth', soft: 700 });
    chip.noise(time, 0.1, 0.5, { pitch: 420 });
  },
  ride(chip, time) {
    chip.beep(130, time, 0.12, 1, { to: 150, wave: 'sawtooth', soft: 900 });
  },
  terms(chip, time) {
    chip.noise(time, 1.1, 1.8, { pitch: 1500, wide: 1.8 });
    chip.beep(55, time, 1.2, 2, { to: 28, wave: 'triangle' });
    for (const note of [131, 196, 262])
      chip.beep(note, time, 1.1, 0.6, { wave: 'sawtooth', soft: 900 });
  },
  code(chip, time) {
    chip.beep(1047, time, 1.6, 0.5, { wave: 'triangle' });
  },
  volume(chip, time) {
    chip.beep(75, time, 0.9, 3, { to: 18, wave: 'triangle' });
    chip.noise(time, 0.5, 2.6, { pitch: 180 });
    chip.noise(time, 0.05, 2, { pitch: 1200 });
  },
  index(chip, time) {
    effects.volume(chip, time);
    chip.beep(50, time, 1.8, 3, { to: 14, wave: 'triangle' });
  },
  turnedBack(chip, time) {
    chip.beep(1320, time, 0.3, 0.9, { to: 1760, wave: 'triangle' });
    chip.noise(time, 0.05, 1.8, { pitch: 2800 });
  },
  blocked(chip, time) {
    chip.noise(time, 0.08, 1.4, { pitch: 700 });
  },
  staggered(chip, time) {
    chip.beep(520, time, 0.22, 0.5, { to: 260, wave: 'triangle' });
  },
  settled(chip, time) {
    for (const [index, note] of [523, 659, 988].entries())
      chip.beep(note, time + index * 0.05, 0.16, 0.6, { wave: 'triangle' });
  },
  sunk(chip, time) {
    chip.noise(time, 0.9, 1.4, { pitch: 600, wide: 1.8 });
  },
  fellIn(chip, time) {
    effects.scalded(chip, time);
  },
  scalded(chip, time) {
    chip.noise(time, 0.6, 1.4, { pitch: 1600 });
    chip.beep(300, time, 0.4, 0.9, { to: 700, wave: 'sawtooth', soft: 1200 });
  },
  violation(chip, time) {
    chip.beep(740, time, 0.09, 0.8, { to: 560 });
    chip.beep(740, time + 0.12, 0.09, 0.8, { to: 560 });
  },
  elevator(chip, time) {
    chip.beep(1319, time, 0.5, 0.6, { wave: 'triangle' });
    chip.beep(1047, time + 0.3, 0.9, 0.6, { wave: 'triangle' });
  },
  supplies(chip, time) {
    effects['got printer'](chip, time);
  },
  bell(chip, time) {
    chip.beep(2093, time, 1.3, 0.7, { wave: 'triangle', soft: 9000 });
    chip.beep(4186, time, 0.7, 0.25, { wave: 'triangle', soft: 9000 });
  },
  mop(chip, time) {
    chip.noise(time, 0.2, 0.5, { pitch: 500, wide: 1.8 });
  },
  empty(chip, time) {
    chip.beep(160, time, 0.12, 0.6);
    chip.beep(130, time + 0.14, 0.2, 0.6);
  },

  kicked(chip, time) {
    chip.beep(90, time, 0.5, 1.6, { to: 28, wave: 'triangle' });
    chip.noise(time, 0.45, 1.8, { pitch: 420 });
    for (let bit = 0; bit < 6; bit++)
      chip.noise(time + 0.3 + bit * 0.09, 0.05, 0.6, { pitch: 900 + bit * 200 });
  },
  door(chip, time) {
    chip.noise(time, 0.24, 0.35, { pitch: 500, wide: 1.4 });
  },
  flame(chip, time) {
    chip.noise(time, 0.55, 1.5, { pitch: 800, wide: 1.8 });
    chip.beep(70, time, 0.4, 0.9, { to: 130, wave: 'triangle' });
  },
  /** Two notes, that everybody who has ever waited for anything knows. */
  called(chip, time) {
    chip.beep(880, time, 0.5, 1, { wave: 'triangle' });
    chip.beep(698, time + 0.32, 0.8, 1, { wave: 'triangle' });
    chip.noise(time + 0.7, 1.6, 1.2, { pitch: 160 });
    chip.beep(44, time + 0.7, 1.6, 1.6, { to: 62, wave: 'triangle' });
  },
  allCalled(chip, time) {
    for (const [index, note] of [220, 208, 196, 147].entries())
      chip.beep(note, time + 1 + index * 0.22, 0.5, 1, { wave: 'sawtooth', soft: 1100 });
  },
  stopped(chip, time) {
    chip.noise(time, 0.06, 2, { pitch: 500 });
    chip.beep(160, time, 0.25, 1.8, { to: 60, wave: 'triangle' });
  },
  'got hardcover'(chip, time) {
    for (const [index, note] of [392, 523, 659, 784, 1047].entries())
      chip.beep(note, time + index * 0.07, 0.3, 0.7, { wave: 'triangle' });
  },
  'got buffer'(chip, time) {
    effects['got printer'](chip, time);
  },
  nail(chip, time) {
    chip.noise(time, 0.05, 1.2, { pitch: 2600 });
    chip.beep(420, time, 0.07, 0.6, { to: 120 });
  },
  /** A sword, going by. */
  blade(chip, time) {
    chip.noise(time, 0.14, 0.7, { pitch: 4200 });
    chip.beep(1800, time, 0.16, 0.3, { to: 900, wave: 'triangle' });
  },
  dash(chip, time) {
    chip.noise(time, 0.3, 0.9, { pitch: 1500, wide: 0.8 });
  },
  /** An alto, and somebody who thinks that they're one. */
  note(chip, time) {
    chip.beep(622, time, 0.4, 0.4, { wave: 'triangle', soft: 1800 });
    chip.beep(631, time, 0.4, 0.3, { wave: 'sawtooth', soft: 900 });
  },
  bracket(chip, time) {
    for (const at of [0, 0.09])
      chip.beep(880, time + at, 0.07, 0.5, { to: 440, wave: 'square', soft: 1600 });
  },
  sheet(chip, time) {
    chip.noise(time, 0.07, 1.1, { pitch: 420 });
  },
  sheetBroken(chip, time) {
    chip.noise(time, 0.4, 1.5, { pitch: 500 });
    for (let bit = 0; bit < 6; bit++)
      chip.noise(time + 0.1 + bit * 0.05, 0.04, 0.6, { pitch: 900 + bit * 210 });
  },
  /** The whole screen, running into the drain. */
  /**
   * The office shredder, as long as the knives take to climb the screen (src/shred/strips.js). The motor
   * winds up, and is dragged down when the paper reaches it. Then come the knives, and last the paper, landing.
   */
  shred(chip, time) {
    for (const apart of [1, 1.012]) {
      chip.beep(48 * apart, time, 0.12, 0.8, { to: 118, wave: 'sawtooth', soft: 700 });
      // Every sound here fades, and a motor doesn't, so it's a new one before the last has gone.
      for (let turn = 0; turn < 7; turn++)
        chip.beep((116 - turn * 3) * apart, time + 0.1 + turn * 0.11, 0.2, 0.7, {
          wave: 'sawtooth',
          soft: 640,
        });
      chip.beep(96 * apart, time + 0.84, 0.5, 0.5, { to: 34, wave: 'sawtooth', soft: 420 });
    }
    for (let bite = 0; bite < 22; bite++) {
      const at = time + 0.1 + bite * 0.034;
      chip.noise(at, 0.03, bite % 3 ? 0.9 : 1.4, { pitch: 1500 + (bite % 4) * 420, wide: 1.1 });
    }
    for (const at of [0.88, 0.97, 1.03, 1.14, 1.27])
      chip.noise(time + at, 0.07, 0.3, { pitch: 4200, wide: 0.8 });
  },
  unlocked(chip, time) {
    chip.noise(time, 0.05, 1, { pitch: 1800 });
    chip.beep(90, time + 0.1, 0.5, 1.1, { to: 60, wave: 'sawtooth', soft: 500 });
  },
  noted(chip, time) {
    for (const at of [0, 0.06, 0.12]) chip.noise(time + at, 0.03, 0.5, { pitch: 3400 });
  },
  blankForm(chip, time) {
    effects.noted(chip, time);
    chip.beep(330, time + 0.2, 0.3, 0.4, { to: 392, wave: 'triangle' });
  },
  lifted(chip, time) {
    chip.noise(time, 0.7, 1, { pitch: 900, wide: 0.6 });
    chip.beep(160, time, 0.6, 0.5, { to: 520, wave: 'triangle' });
  },
  working(chip, time) {
    chip.beep(520, time, 0.08, 0.35, { wave: 'triangle' });
  },
  bossComes(chip, time) {
    effects.choir(chip, time);
  },
  presented(chip, time) {
    for (let page = 0; page < 5; page++) chip.noise(time + page * 0.7, 0.12, 0.5, { pitch: 2600 });
  },
  /** He checks the box. It's a small sound, and it's all of them. */
  signed(chip, time) {
    chip.noise(time, 0.05, 0.9, { pitch: 3000 });
    chip.noise(time + 0.12, 0.09, 0.9, { pitch: 2400 });
    for (const [index, note] of [262, 330, 392, 523, 659, 784, 1047].entries())
      chip.beep(note, time + 0.5 + index * 0.09, 1.8, 0.4, { wave: 'triangle' });
  },
  'got form'(chip, time) {
    chip.noise(time, 0.08, 0.6, { pitch: 2800 });
    for (const [index, note] of [523, 784].entries())
      chip.beep(note, time + 0.08 + index * 0.1, 0.18, 0.45, { wave: 'triangle' });
  },
  'got cake'(chip, time) {
    effects.lunch(chip, time);
  },
  estimate(chip, time) {
    chip.beep(110, time, 0.3, 1.2, { to: 48, wave: 'sawtooth', soft: 900 });
    chip.noise(time, 0.24, 1.2, { pitch: 700 });
  },
  windup(chip, time) {
    chip.beep(300, time, 0.18, 0.35, { to: 520, wave: 'triangle' });
  },
  bothered(chip, time) {
    chip.beep(190, time, 0.18, 0.9, { to: 95, wave: 'sawtooth', soft: 1200 });
    chip.noise(time, 0.08, 0.6, { pitch: 600 });
  },
  blind(chip, time) {
    for (let step = 0; step < 4; step++)
      chip.beep(500 - step * 70, time + step * 0.09, 0.09, 0.4, { wave: 'triangle' });
  },
  served(chip, time) {
    chip.beep(120, time, 0.35, 1.4, { to: 34, wave: 'triangle' });
    chip.noise(time, 0.2, 1.2, { pitch: 380 });
    for (const [index, note] of [784, 1047].entries())
      chip.beep(note, time + 0.5 + index * 0.16, 0.24, 0.4, { wave: 'triangle' });
  },
  /** A choir. They'd been waiting for this. */
  choir(chip, time) {
    for (const [index, note] of [262, 330, 392, 523, 659, 784].entries()) {
      chip.beep(note, time + index * 0.03, 2, 0.34, { wave: 'triangle', soft: 1500 });
      chip.beep(note * 1.006, time + index * 0.03, 2, 0.2, { wave: 'sawtooth', soft: 700 });
    }
    chip.noise(time, 0.9, 1.6, { pitch: 260 });
    chip.beep(70, time, 0.8, 1.6, { to: 26, wave: 'triangle' });
  },
  /** Everything that was in him, landing. */
  clatter(chip, time) {
    for (let bit = 0; bit < 16; bit++)
      chip.noise(time + 0.4 + bit * 0.06, 0.03, 0.5, { pitch: 1500 + ((bit * 977) % 4200) });
  },
  splash(chip, time) {
    for (let bit = 0; bit < 7; bit++)
      chip.noise(time + bit * 0.08, 0.13, 0.7, { pitch: 340 + ((bit * 211) % 500), wide: 1.5 });
  },
  lights(chip, time) {
    chip.beep(880, time, 0.8, 0.6, { to: 55, wave: 'sawtooth', soft: 1400 });
  },
  wall(chip, time) {
    effects.kicked(chip, time);
  },
  lunch(chip, time) {
    for (const [index, note] of [523, 659, 784, 1047].entries())
      chip.beep(note, time + index * 0.13, 0.26, 0.5, { wave: 'triangle' });
  },
  'got printer'(chip, time) {
    chip.noise(time, 0.06, 1, { pitch: 2600 });
    for (const [index, note] of [330, 440, 659].entries())
      chip.beep(note, time + 0.08 + index * 0.1, 0.2, 0.55, { wave: 'sawtooth' });
  },
  'got shredder'(chip, time) {
    effects['got printer'](chip, time);
  },
  'got rope'(chip, time) {
    effects['got printer'](chip, time);
  },
  'got tube'(chip, time) {
    effects['got printer'](chip, time);
  },
  'got extinguisher'(chip, time) {
    effects['got printer'](chip, time);
  },
  'got terms'(chip, time) {
    effects['got printer'](chip, time);
  },
  'got paper'(chip, time) {
    effects['got labels'](chip, time);
  },
  'got charge'(chip, time) {
    effects['got labels'](chip, time);
  },
  'got labels'(chip, time) {
    chip.beep(587, time, 0.06, 0.5);
    chip.beep(880, time + 0.06, 0.1, 0.5);
  },
  'got coffee'(chip, time) {
    for (const [index, note] of [392, 494, 587].entries())
      chip.beep(note, time + index * 0.08, 0.14, 0.45, { wave: 'triangle' });
  },
  break(chip, time) {
    chip.beep(220, time, 1.4, 0.7, { to: 70, wave: 'triangle' });
  },
};
