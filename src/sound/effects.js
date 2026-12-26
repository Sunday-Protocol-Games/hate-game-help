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
  nail(chip, time) {
    chip.noise(time, 0.05, 1.2, { pitch: 2600 });
    chip.beep(420, time, 0.07, 0.6, { to: 120 });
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
