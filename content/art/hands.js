// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// The demon's own hand, and what is in it. 120 by 96 squares, standing on the bottom of the picture.
// `used` is true for the moment that it's used.

const SKIN = '#c8473a';
const DARK = '#7a1f1c';
const WOOL = '#c9b88e';
const LINE = '#4a1512';

/** From behind, closed around something. The claws are filed, for the keyboard. */
function grip(art, x, y, size = 1) {
  art.within({ x, y, wide: size }, () => {
    art.path('M-14 16H16L26 70H-12Z', WOOL, '#6d5c3a', 1.4);
    for (let row = 24; row < 66; row += 7)
      art.line(`M${-13 + row * 0.02} ${row}H${15 + row * 0.14}`, '#ab996c', 1.2);
    art.path('M-14 13H16L18 22H-14Z', '#e0d2ac', '#6d5c3a', 1.2);
    art.path('M-11 15Q-16 4 -15 -8Q-14 -13 -8 -13H10Q16 -13 16 -7Q17 5 12 15Z', SKIN, LINE, 1.4);
    for (let finger = 0; finger < 4; finger++) {
      const left = -14 + finger * 7.6;
      art.path(`M${left} -7v-5q0 -4 3.7 -4t3.7 4v5`, SKIN, LINE, 1.2);
      art.path(`M${left + 1.6} -14.6L${left + 3.7} -20L${left + 5.8} -14.6Z`, '#2a2430', LINE, 0.7);
    }
    art.line('M-4 -3L-3 5M4 -3L4 5', DARK, 1.1);
    art.path('M-10 11Q-19 7 -20 -3Q-21 -11 -17 -12Q-13 -12 -13 -6Q-12 0 -7 4Z', SKIN, LINE, 1.3);
  });
}

export const hands = {
  clipboard(art, used) {
    art.within(used ? { x: 44, y: 58, turn: -0.75 } : { x: 66, y: 74, turn: 0.14 }, () => {
      art.path('M-24 -62H24V6H-24Z', '#8a5c34', '#4a2a14', 2);
      art.path('M-20 -56H20V2H-20Z', '#fffdf2', '#b8ac90', 1);
      art.words('VISITORS', 0, -47, '#8a1c22', 0.72);
      for (let row = 0; row < 5; row++) art.line(`M-16 ${-34 + row * 7}H16`, '#9aa3ad', 1);
      art.words('DALE', -6, -40.4, '#2f5c94', 0.7);
      art.path('M-9 -67H9V-58H-9Z', '#c9ced6', '#5d6470', 1.4);
      grip(art, 1, 8, 0.95);
    });
  },
  printer(art, used) {
    const kick = used ? 5 : 0;
    art.path(`M38 ${86 + kick}L43 ${38 + kick}H81L86 ${86 + kick}Z`, '#e4dcc4', '#5d563f', 1.8);
    art.path(`M43 ${38 + kick}L48 ${26 + kick}H76L81 ${38 + kick}Z`, '#c9bf9f', '#5d563f', 1.6);
    art.path(`M50 ${25 + kick}H74V${31 + kick}H50Z`, '#3a3528', '#2a2430', 1);
    art.path(`M52 ${44 + kick}H72V${54 + kick}H52Z`, '#27402a', '#2a2430', 1.2);
    art.words('HELLO', 62, 46 + kick, '#8dff6a', 0.6);
    art.oval(76, 60 + kick, 2, 2, used ? '#ffb03b' : '#6fd84a', '#2a2430', 0.8);
    if (used) {
      art.path('M50 10H74V27H50Z', '#fffdf2', '#5d6470', 1.2);
      art.box(50, 10, 24, 6, '#3f76c4');
      art.box(54, 19.6, 16, 2.4, '#2a2430');
    }
    grip(art, 63, 82 + kick);
  },
  bell(art, used) {
    const down = used ? 5 : 0;
    art.path('M30 88H90V96H30Z', '#6b4a2c', '#2a2430', 1.6);
    art.path('M34 87Q35 54 60 54T86 87Z', '#e8c35a', '#6b4d0c', 1.8);
    art.line('M42 80Q44 64 55 60', '#fff3cf', 2.6);
    art.oval(60, 51 + down, 5, 4, '#c9ced6', '#2a2430', 1.4);
    art.within({ x: 74, y: 28 + down, turn: 0.5 }, () => {
      art.path('M-6 26L-5 4Q-4 -2 0 -2T5 4L7 16', SKIN, LINE, 1.4);
      art.path('M-7 27L-3.6 18H1Z', '#2a2430', LINE, 0.7);
      art.path('M-4 -2H26L60 -26V12L30 22H4Z', SKIN, LINE, 1.4);
      art.path('M34 -10L70 -34V12L42 20Z', WOOL, '#6d5c3a', 1.4);
    });
  },
  mop(art, used) {
    art.within(used ? { x: 40, y: 70, turn: -0.5 } : { x: 66, y: 78, turn: -0.16 }, () => {
      art.path('M-2.6 20H2.6V-52H-2.6Z', '#c79b62', '#6b4a2c', 1.2);
      art.path('M-11 -58H11V-50H-11Z', '#8e96a3', '#2a2430', 1.4);
      for (let string = 0; string < 9; string++) {
        const x = -10 + string * 2.5;
        art.line(
          `M${x} -57Q${x * 1.5} -66 ${x * 1.9 + (string % 2) * 2} -74`,
          string % 2 ? '#e9e2cf' : '#cfc6ac',
          3.4,
        );
      }
      grip(art, 0, 6, 0.95);
    });
  },
};
