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

/** What the other hand has: a rubber stamp, of the size that a whole visitor needs. */
export function stamp(art) {
  art.within({ x: 62, y: 74, turn: 0.16 }, () => {
    art.path('M-6 -4H6L5 -34H-5Z', '#8a4a24', '#3a1c0c', 1.6);
    art.oval(0, -8, 11, 9, '#a85c2e', '#3a1c0c', 1.6);
    art.path('M-20 -32H20L25 -44H-25Z', '#6b3a1c', '#2a1408', 1.6);
    art.path('M-40 -44H40V-60H-40Z', '#a86a36', '#2a1408', 2);
    for (const grain of [-55.5, -50]) art.line(`M-36 ${grain}H36`, '#8a5228', 1);
    art.path('M-40 -60H40V-67H-40Z', '#c8303c', '#4a0c12', 1.6); // the ink is wet
    art.line('M-36 -65H30', '#ff7a72', 1.4);
    art.path('M-23 -56H23V-47H-23Z', '#fffdf2', '#3a1c0c', 1);
    art.words('OFFICIAL', 0, -54, '#8a1c22', 0.72);
    art.within({ wide: -1, tall: 1 }, () => grip(art, 0, 6, 1));
  });
}

/** And what it leaves behind, 112 by 44. */
export function verdict(art, text) {
  const wide = text.length * 6 * 1.55 + 14;
  art.within({ x: 56, y: 22, turn: -0.13 }, () => {
    const box = (out) =>
      `M${-wide / 2 - out} ${-11 - out}H${wide / 2 + out}V${11 + out}H${-wide / 2 - out}Z`;
    art.path(box(1), '#fff3e0', '#c8202e', 3);
    art.path(box(-3), null, '#c8202e', 1.1);
    art.words(text, 0, -5.4, '#c8202e', 1.55);
  });
}

export const hands = {
  clipboard(art, used) {
    art.within(used ? { x: 61, y: 60, turn: -0.75 } : { x: 66, y: 74, turn: 0.14 }, () => {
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
  /** It takes a whole ream, and it was never meant to be picked up. */
  shredder(art, used) {
    const kick = used ? 7 : 0;
    art.within({ y: kick }, () => {
      if (used) {
        for (let strip = 0; strip < 13; strip++) {
          const x = 34 + strip * 4.4;
          art.line(
            `M${x} 34Q${x + (x - 60) * 0.3} 18 ${x + (x - 60) * 0.8} ${4 + (strip % 3) * 5}`,
            strip % 2 ? '#fffdf2' : '#d8d2c0',
            2.6,
          );
        }
        art.oval(60, 33, 30, 7, '#ffb03b');
        art.oval(60, 34, 22, 4.4, '#fff6cf');
      }
      art.path('M24 38L30 32H90L96 38L100 96H20Z', '#4a4a5c', '#14101c', 2);
      art.path('M30 32H90L94 40H26Z', '#6e6e84', '#14101c', 1.4);
      art.path('M34 34.4H86L88 38.4H32Z', '#0a0510', '#a7a3b8', 1);
      for (let tooth = 0; tooth < 13; tooth++)
        art.path(`M${34.4 + tooth * 4} 34.4h3.4l-1.7 3.4Z`, tooth % 2 ? '#dfe4ec' : '#9aa3b0');
      for (const x of [28, 84]) {
        art.path(`M${x} 44h8v36h-8Z`, '#c99a4c', '#14101c', 1.3);
        art.line(`M${x + 2} 46v32`, '#ffe0a0', 1.4);
      }
      art.path('M42 46H78V60H42Z', '#1c1420', '#8e96a3', 1.4);
      art.words('SECRET', 60, 49.6, '#ff5a3a', 0.9);
      art.oval(47, 66, 2.4, 2.4, used ? '#ff5a3a' : '#6fd84a', '#14101c', 0.8);
      art.path('M56 64H76V67H56Z', '#2a2430');
      grip(art, 62, 84);
    });
  },
  /** Brass, with a hook, off the end of a line that somebody cut in. */
  rope(art, used) {
    art.within(used ? { x: 0, y: -8 } : {}, () => {
      if (used) art.line('M60 40Q60 22 60 2', '#a01f2c', 7);
      else {
        art.line('M52 60Q24 66 26 84T52 92', '#5e0f18', 9);
        art.line('M52 60Q24 66 26 84T52 92', '#a01f2c', 6);
        art.line('M50 58Q24 64 24 82', '#d8505c', 1.6);
      }
      art.path('M50 40H70V84H50Z', '#c99a4c', '#3a240c', 1.6);
      art.line('M54 42V82', '#ffe9b0', 3);
      art.line('M66 42V82', '#7a5420', 2);
      art.path('M46 36H74V44H46Z', '#e8c35a', '#3a240c', 1.5);
      art.path('M46 76H74V82H46Z', '#e8c35a', '#3a240c', 1.3);
      if (!used) {
        art.line('M60 36V26Q60 14 70 14Q80 14 80 24Q80 30 74 31', '#3a240c', 7);
        art.line('M60 36V26Q60 14 70 14Q80 14 80 24Q80 30 74 31', '#e8c35a', 4.4);
      }
      grip(art, 60, 80);
    });
  },
  tube(art, used) {
    const kick = used ? 9 : 0;
    art.within({ y: kick }, () => {
      art.path('M30 100L40 34H80L90 100Z', '#b98a42', '#2c1a08', 2);
      art.path('M36 100L44.6 34H52L46 100Z', '#ffe0a0');
      art.path('M74 34H80L90 100H82Z', '#6b4a22');
      for (const y of [48, 70]) {
        art.path(
          `M${37 - (y - 48) * 0.14} ${y}H${83 + (y - 48) * 0.14}V${y + 7}H${36 - (y - 48) * 0.14}Z`,
          '#e8c35a',
          '#2c1a08',
          1.3,
        );
        for (const x of [42, 60, 78]) art.oval(x, y + 3.5, 1.4, 1.4, '#6b4a22');
      }
      art.oval(60, 32, 24, 9.4, '#e8c35a', '#2c1a08', 2);
      art.oval(60, 32, 18, 6.6, used ? '#fff0b0' : '#0a0510', '#6b4a22', 1.4);
      if (used) {
        art.oval(60, 24, 15, 10, '#ff9a2a');
        art.oval(60, 24, 8, 6, '#fff6cf');
      } else {
        art.path('M50 33Q50 26 60 26T70 33Q60 38 50 33Z', '#d8322b', '#2c1a08', 1);
        art.line('M54 30Q58 28 63 28.4', '#ff9a8a', 1.4);
      }
      art.path('M48 54H72V64H48Z', '#fffdf2', '#2c1a08', 1);
      art.words('URGENT', 60, 56, '#a01f2c', 0.62);
      grip(art, 74, 86, 0.95);
    });
  },
  extinguisher(art, used) {
    if (used) {
      art.path('M42 30Q28 8 34 0H72Q80 10 60 32Z', '#e8f7ff');
      art.path('M46 28Q38 10 44 0H62Q66 12 57 30Z', '#ffffff');
    }
    art.path('M46 100V58Q46 44 64 44T82 58V100Z', '#c8202c', '#2c0608', 2);
    art.path('M50 100V60Q50 50 58 48V100Z', '#ff6a5a');
    art.path('M74 50Q80 54 80 62V100H74Z', '#7a0f18');
    art.path('M56 36H72V46H56Z', '#3a3a48', '#14101c', 1.4);
    art.path('M44 26L52 24L60 36L56 42Z', '#1c1420', '#5d6470', 1.4);
    art.path('M66 34L88 24L90 29L70 40Z', '#5d6470', '#14101c', 1.3);
    art.oval(74, 42, 4, 4, '#fffdf2', '#14101c', 1);
    art.line('M74 42L76 39.6', '#d8322b', 1.1);
    art.path('M52 66H77V84H52Z', '#fffdf2', '#2c0608', 1);
    art.words('FOR', 64.5, 68, '#c8202c', 0.7);
    art.words('GUESTS', 64.5, 75.6, '#c8202c', 0.6);
    grip(art, 80, 88, 0.95);
  },
  buffer(art, used) {
    const shake = used ? 1.6 : 0;
    art.within({ x: shake }, () => {
      art.line('M34 96L50 44M86 96L70 44', '#2a2430', 8);
      art.line('M34 96L50 44M86 96L70 44', '#8e96a3', 4.6);
      art.path('M26 40Q28 20 60 20T94 40L98 50H22Z', '#e8b83a', '#2c1a08', 2);
      art.path('M32 36Q36 24 58 23.6', null, '#fff3b0', 2.6);
      art.path('M48 26H72V36H48Z', '#1c1420', '#8a6430', 1.3);
      art.words('5 HP', 60, 28, '#ff9a3a', 0.76);
      art.path('M16 49H104L100 58H20Z', '#5d6470', '#14101c', 1.6);
      for (let brush = 0; brush < 22; brush++)
        art.line(
          `M${20 + brush * 3.8} 57L${17 + brush * 4 + (used ? (brush % 3) * 2 - 2 : 0)} 67`,
          brush % 2 ? '#d8322b' : '#8f1c18',
          3,
        );
      art.path('M28 88H92V96H28Z', '#2a2430', '#8e96a3', 1.2);
    });
    grip(art, 34, 84, 0.86);
    art.within({ x: 120, wide: -1, tall: 1 }, () => grip(art, 34, 84, 0.86));
  },
  /** The rest of it's on the floor behind. */
  terms(art, used) {
    art.path('M30 40H90V100H30Z', '#f6eedd', '#5a4a30', 1.6);
    for (let row = 0; row < 11; row++)
      art.line(`M35 ${52 + row * 4}H${84 - ((row * 7) % 13)}`, '#8a8270', 1.3);
    art.oval(60, 38, 34, 12, '#e6dabc', '#5a4a30', 1.8);
    art.oval(60, 38, 24, 8, '#f6eedd', '#a8976c', 1.1);
    art.oval(60, 38, 14, 4.6, '#e6dabc', '#a8976c', 1.1);
    art.oval(60, 38, 5, 1.8, '#5a4a30');
    art.path('M38 58H82V68H38Z', '#8a1c22', '#3a0a0e', 1);
    art.words('I AGREE', 60, 59.8, '#fff3d8', 0.86);
    if (used) art.path('M34 34L20 0H100L86 34Q60 24 34 34Z', '#fffdf2', '#5a4a30', 1.4);
    grip(art, 38, 86, 0.86);
    art.within({ x: 120, wide: -1, tall: 1 }, () => grip(art, 38, 86, 0.86));
  },
  /** A bell-push on a cushion. */
  code(art, used) {
    art.path(
      'M22 74Q20 60 36 62Q60 56 84 62Q100 60 98 74Q102 92 84 90Q60 96 36 90Q18 92 22 74Z',
      '#7a1030',
      '#2c0612',
      2,
    );
    art.path('M30 70Q46 63 70 64', null, '#c8406a', 2.6);
    for (const x of [24, 96]) art.oval(x, 78, 4, 4, '#e8c35a', '#3a240c', 1.2);
    art.oval(60, 68, 22, 8, '#c99a4c', '#3a240c', 1.6);
    art.oval(60, 65, 17, 6, '#e8c35a', '#3a240c', 1.3);
    art.oval(60, used ? 64 : 60, 8, 4.4, '#d8322b', '#2c0608', 1.4);
    art.oval(57, used ? 63 : 58.6, 3, 1.2, '#ff9a8a');
    art.within({ x: 60, y: used ? 40 : 28 }, () => {
      art.path('M-6 -30H7L6 8Q5 16 0 18Q-5 16 -5 8Z', SKIN, LINE, 1.6);
      art.path('M-3.6 10L0 22L3.6 10Z', '#2a2430', LINE, 0.8);
      art.path('M-12 -40H14V-18H-12Z', WOOL, '#6d5c3a', 1.4);
    });
  },
};
