// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// Dale's crew. They're subcontractors of Heaven's, and somebody has read the old descriptions of what
// lives up there (the wheels, the eyes, the wings, the four of everything), and then put a hard hat on
// it. Each is 64 squares each way, and stands on its lowest row. None of them was ever human.
//
// The poses are the same as in people.js. Whatever flies uses `left` and `right` to beat its wings.

import { HOST, HOST_FLIES } from './host.js';

const LINE = '#1c1420';
const PLASTER = '#d9d3cd';
const SHADE = '#8f8687';
const DARK = '#5a5058';
const HOT = '#ffb03b';
const ORANGE = '#ff7a1c';
const STRIPE = '#fff3b0';
const GOLD = '#ffd84a';
const RUST = '#8a5a2c';

const halo = (art, x, y, wide = 8, turn = 0.2) =>
  art.within({ x, y, turn }, () => {
    art.oval(0, 0, wide, wide * 0.3, null, '#8a6220', 3);
    art.oval(0, 0, wide, wide * 0.3, null, GOLD, 1.7);
  });

/** Plaster, with cracks in it, and nothing inside. */
function limb(art, path, width, color = PLASTER) {
  art.line(path, LINE, width + 2);
  art.line(path, color, width);
  art.within({ x: width * 0.22, y: 0 }, () => art.line(path, '#00000038', width * 0.5));
}

function eye(art, x, y, size, color = '#4fb3ff') {
  art.oval(x, y, size * 1.35, size, '#fff8e4', LINE, 0.9);
  art.oval(x, y, size * 0.72, size * 0.72, color);
  art.oval(x, y, size * 0.32, size * 0.5, '#0a0510');
}

function boots(art, left, right, spread, color) {
  for (const [side, lift] of [
    [-1, left],
    [1, right],
  ]) {
    const x = 32 + side * spread;
    limb(art, `M${x - side * 2} 42L${x} ${55 + lift}`, 8, '#4a4a5c');
    art.path(`M${x - 6} ${53 + lift}H${x + 6}L${x + 7} ${63 + lift}H${x - 7}Z`, color, LINE, 1.2);
    art.box(x - 5, 59 + lift, 10, 1.6, '#00000050');
  }
}

/** Two blocks of concrete for hands, two more arms to hold the load, and hardly any head. */
function hauler(art, { left, right, isUp, isBack, flinch }) {
  boots(art, left, right, 9, '#6b4a2c');
  for (const side of [-1, 1])
    art.within({ x: 32 + side * 12, y: 17, wide: side, tall: 1 }, () => {
      art.path('M0 0L20 -14L22 -6L17 -4L20 2L14 3L16 9L4 9Z', '#c79b62', LINE, 1.1);
      art.line('M4 2L18 -9M6 6L16 0', RUST, 1);
    });
  art.path('M11 20Q14 10 32 10T53 20L47 43Q32 49 17 43Z', PLASTER, LINE, 1.4);
  art.path('M12 21Q15 12 24 11L26 46L17 43ZM52 21Q49 12 40 11L38 46L47 43Z', ORANGE, LINE, 1);
  art.line('M14 31H25M39 31H50', STRIPE, 3);
  art.line('M29 24L31 30L28 36L33 42M36 20L34 26', SHADE, 1.1);
  art.path('M17 41Q32 48 47 41V45Q32 51 17 45Z', '#4a2f1a', LINE, 1);
  if (isBack) {
    art.path('M18 14H46V40H18Z', ORANGE, LINE, 1);
    art.line('M18 28H46', STRIPE, 4);
  }
  const block = (x, y, turn) =>
    art.within({ x, y, turn }, () => {
      art.path('M-9 -7H9V7H-9Z', '#a7a3a8', LINE, 1.4);
      art.path('M-6 -4H-1V4H-6ZM1 -4H6V4H1Z', '#3a3440');
      art.line('M-8 -6H8', '#dcd8dc', 1.2);
    });
  // The small arms, and then the ones to look out for.
  limb(art, 'M20 27Q17 34 25 36', 4);
  limb(art, 'M44 27Q47 34 39 36', 4);
  const [leftHand, rightHand] = isUp
    ? [
        [15, 4],
        [47, 3],
      ]
    : [
        [6, 43 + left],
        [58, 43 + right],
      ];
  limb(art, `M13 21Q${isUp ? 4 : 3} ${isUp ? 14 : 30} ${leftHand.join(' ')}`, 8);
  limb(art, `M51 21Q${isUp ? 60 : 61} ${isUp ? 14 : 30} ${rightHand.join(' ')}`, 8);
  block(...leftHand, isUp ? -0.3 : 0.1);
  block(...rightHand, isUp ? 0.3 : -0.1);
  art.within({ x: 32, y: 14, turn: flinch ? -0.3 : 0 }, () => {
    art.path('M-6 -1H6V6Q0 9 -6 6Z', PLASTER, LINE, 1.1);
    if (!isBack) {
      art.box(-5, 0.4, 10, 2.6, '#2a0f16');
      for (const x of [-2.6, 2.6]) art.box(x - 1, 0.8, 2, 1.8, HOT);
      art.path('M-4 4.6H4L3 7H-3Z', '#2a0f16');
      art.line('M-2.4 4.8V6.6M0 4.8V6.8M2.4 4.8V6.6', '#fff8e4', 1);
    }
    art.path('M-7 0Q-7 -8 0 -8T7 0Z', '#ffd23c', LINE, 1.1);
    art.path('M-9 -1H9V0.8H-9Z', '#ffd23c', LINE, 0.9);
  });
  halo(art, 32, 3, 8, 0.35);
}

/** An arm that's a nail gun, and wings that are saw blades. He's considered the quiet one. */
function nailer(art, { left, right, isUp, isBack, flinch }) {
  for (const [x, y, size] of [
    [13, 16, 10],
    [51, 16, 10],
    [16, 31, 6.5],
    [48, 31, 6.5],
  ]) {
    let teeth = '';
    for (let tooth = 0; tooth < 14; tooth++) {
      const [a, b] = [(tooth / 14) * Math.PI * 2, ((tooth + 0.75) / 14) * Math.PI * 2];
      teeth += `${tooth ? 'L' : 'M'}${x + Math.cos(a) * size} ${y + Math.sin(a) * size}L${x + Math.cos(b) * size * 1.22} ${y + Math.sin(b) * size * 1.22}`;
    }
    art.path(`${teeth}Z`, '#aeb6c2', LINE, 1.1);
    art.oval(x, y, size * 0.62, size * 0.62, '#7d8694', '#d5dae1', 0.9);
    art.oval(x, y, 1.8, 1.8, '#2a2430');
  }
  boots(art, left, right, 5.5, '#33465e');
  art.path('M23 20Q32 16 41 20L38 43Q32 46 26 43Z', '#33465e', LINE, 1.2);
  art.path('M24 20L30 19L31 44L26 43ZM40 20L34 19L33 44L38 43Z', ORANGE, LINE, 0.8);
  art.line('M25 32H39', STRIPE, 2.4);
  if (isBack) art.path('M24 20H40L38 42H26Z', ORANGE, LINE, 1);
  limb(art, `M24 23Q17 30 ${isUp ? '26 33' : '20 40'}`, 4.6);
  // The gun is where the other arm stops.
  art.within({ x: 41, y: 24, turn: isUp ? -0.15 : 0.7 }, () => {
    if (isBack) return;
    limb(art, 'M0 0L-1 9', 5.6);
    art.path('M-9 7H7V16H-9Z', '#ffd23c', LINE, 1.2);
    art.path('M-14 9H-9V14H-14Z', '#5d6470', LINE, 1);
    art.path('M-7 16H-2L0 27H-5Z', '#5d6470', LINE, 1);
    art.box(-8, 8, 14, 1.8, '#fff3b0');
    if (isUp) art.oval(-15, 11.5, 3, 3, '#ffe9a0', HOT, 1.6);
  });
  art.within({ x: 32, y: 12, turn: flinch ? -0.35 : 0 }, () => {
    art.path('M-6.5 -7Q0 -11 6.5 -7V5L3 10H-3L-6.5 5Z', '#3b4a5c', LINE, 1.3);
    if (isBack) return;
    art.line('M-6 -6Q0 -9.6 6 -6', '#7d8fa6', 1.2);
    art.line('M-4 -1H4M0 -4.6V6', '#9fe3ff', 2.2);
  });
  halo(art, 32, 0.6 + 2.4, 7, -0.25);
}

/** All that he has ever needed is a clipboard, a tie, and something to shout through. */
function foreman(art, { left, right, isUp, isBack, flinch }) {
  boots(art, left, right, 6, '#2a2430');
  art.path('M20 22Q32 16 44 22L42 44Q32 49 22 44Z', '#f4efe4', LINE, 1.3);
  art.path('M21 22L27 19L28 46L22 44ZM43 22L37 19L36 46L42 44Z', '#c8e02a', LINE, 1);
  art.line('M22 34H28M36 34H42', '#ffffff', 2.6);
  if (isBack) art.path('M22 21H42V44H22Z', '#c8e02a', LINE, 1);
  else art.path('M30.4 20H33.6L35.4 37L32 41L28.6 37Z', '#a01f2c', LINE, 0.9);
  art.path('M21 42Q32 47 43 42V46Q32 51 21 46Z', '#2a2430');
  limb(art, 'M22 25Q12 32 19 39', 5, '#f4efe4');
  art.within({ x: 17, y: 37, turn: -0.25 }, () => {
    art.path('M-6 -7H6V9H-6Z', RUST, LINE, 1);
    art.path('M-4.6 -5H4.6V7.6H-4.6Z', '#fffdf2');
    for (const y of [-2, 1, 4]) art.box(-3, y, 6, 1.1, '#8a1c22');
  });
  limb(art, isUp ? 'M43 25Q56 22 56 10' : 'M43 25Q53 32 48 41', 5, '#f4efe4');
  if (isUp) art.path('M54 10V2H57V10Z', PLASTER, LINE, 1);
  art.within({ x: 32, y: 13, turn: flinch ? 0.4 : 0 }, () => {
    if (isBack) {
      art.path('M-5 -5H5V6H-5Z', '#d8322b', LINE, 1.2);
      return;
    }
    // It's looking straight at you, down the wide end.
    art.oval(0, -1, 13, 11.5, '#d8322b', LINE, 1.5);
    art.oval(0, -1, 10.6, 9.2, '#f4efe4', '#8f1c18', 1.2);
    art.oval(0, -1, 7.4, 6.4, '#8e8690', '#5a5058', 1);
    art.oval(0, -1, 4, 3.4, '#1c1420');
    art.oval(0, -1, 1.5, 1.3, HOT);
    art.line('M-9 -7Q-5 -11 1 -11.4', '#ff9a8a', 1.4);
  });
  halo(art, 32, 1.6, 9, 0);
  if (isUp)
    for (const side of [-1, 1])
      art.line(`M${32 + side * 17} 6Q${32 + side * 21} 12 ${32 + side * 17} 19`, '#fff3cf', 1.8);
}

/** What's left when all that somebody ever does is wear the hat. It screams the whole time. */
function apprentice(art, { left, isUp, isBack, flinch }) {
  const beat = left < 0 ? -0.55 : 0.3;
  for (const side of [-1, 1])
    art.within({ x: 32 + side * 13, y: 32, wide: side, tall: 1, turn: side * beat }, () => {
      art.path(
        'M-2 3Q3 -13 18 -14Q16 -9 19 -8Q15 -4 17 -2Q12 1 13 4Q7 4 6 8Q1 9 -2 3Z',
        '#efe9dc',
        LINE,
        1.3,
      );
      art.line('M2 1Q7 -8 16 -11M4 4Q9 -2 15 -4', SHADE, 1.1);
    });
  for (const [x, y] of [
    [26, 58],
    [33, 62],
    [38, 57],
  ])
    art.path(
      `M${x - 3} ${y - 8}Q${x} ${y + 4} ${x + 3} ${y - 8}Z`,
      x === 33 ? '#ffd070' : '#ff6a1c',
    );
  art.within({ x: 32, y: 36, turn: flinch ? 0.5 : 0 }, () => {
    art.path('M-14 -3Q-16 13 -7 18Q0 21 7 18Q16 13 14 -3Z', PLASTER, LINE, 1.5);
    art.path('M4 -3H14Q16 13 7 18Q3 19 1 19Q9 10 4 -3Z', '#00000030');
    if (!isBack) {
      for (const side of [-1, 1]) {
        art.path(
          `M${side * 2.4} -1L${side * 11} -4L${side * 10} 4L${side * 4} 5Z`,
          '#2a0f16',
          LINE,
          0.8,
        );
        art.oval(side * 6.8, 0.8, 2.2, 2, isUp ? '#fff6cf' : HOT);
      }
      const open = isUp ? 13 : 8;
      art.path(`M-8.4 7H8.4L6 ${7 + open}H-6Z`, '#2a0a10', LINE, 1.1);
      for (let tooth = -3; tooth <= 3; tooth++) {
        art.path(`M${tooth * 2.3 - 1.1} 7H${tooth * 2.3 + 1.1}L${tooth * 2.3} 10.4Z`, '#fff8e4');
        art.path(
          `M${tooth * 1.7 - 0.9} ${7 + open}H${tooth * 1.7 + 0.9}L${tooth * 1.7} ${4 + open}Z`,
          '#fff8e4',
        );
      }
    }
    art.path('M-14.5 -3Q-15 -19 0 -19T14.5 -3Z', '#4fae4a', LINE, 1.4);
    art.path('M-18 -5H18V-1.4H-18Z', '#4fae4a', LINE, 1.2);
    art.path('M-3 -19H3V-6H-3Z', '#8fdc7a');
    if (!isBack) art.words('NEW', 0, -12.4, '#fffdf2', 0.8);
  });
  halo(art, 32, 9, 9, 0.2);
}

/** Wheels within wheels, and the rims full of eyes. It's here about the wiring. */
function inspector(art, { left, isUp, isBack, flinch }) {
  const beat = left < 0 ? -0.3 : 0.25;
  for (const side of [-1, 1])
    for (const [y, size] of [
      [18, 1],
      [38, 0.75],
    ])
      art.within({ x: 32 + side * 15, y, wide: side * size, tall: size, turn: side * beat }, () => {
        art.path(
          'M-3 5Q4 -14 20 -15Q18 -9 21 -7Q16 -4 18 -1Q12 2 13 6Q5 7 -3 5Z',
          '#fffdf2',
          LINE,
          1.4,
        );
        art.line('M2 1Q8 -9 17 -12M4 4Q10 -2 16 -4', '#b8a98a', 1.2);
      });
  const wheel = (turn, wide, tall, eyes) =>
    art.within({ x: 32, y: 30, turn }, () => {
      art.oval(0, 0, wide, tall, null, LINE, 7);
      art.oval(0, 0, wide, tall, null, '#c98f24', 5);
      art.oval(0, 0, wide - 1, tall - 1, null, '#ffe07a', 1.4);
      for (let at = 0; at < eyes; at++) {
        const angle = (at / eyes) * Math.PI * 2 + 0.3;
        eye(
          art,
          Math.cos(angle) * wide,
          Math.sin(angle) * tall,
          2.2,
          at % 2 ? '#c8202c' : '#4fb3ff',
        );
      }
    });
  wheel(0.75, 24, 9, 8);
  wheel(-0.75, 24, 9, 8);
  art.oval(32, 30, 12.5, 12, isBack ? '#e8dcc4' : '#fff8e4', LINE, 1.6);
  if (!isBack) {
    art.line(
      'M21 27Q25 26 27 28M22 35Q26 34 27 32M42 25Q39 26 38 28M43 34Q39 34 38 32',
      '#d8322b',
      1,
    );
    const look = flinch ? -3 : 0;
    art.oval(32 + look, 30, 6.6, 6.6, isUp ? '#ff5a26' : '#d99a1c', LINE, 1);
    art.oval(32 + look, 30, isUp ? 1.6 : 3, 4.8, '#0a0510');
    art.oval(30 + look, 27.6, 1.5, 1.5, '#ffffff');
    if (flinch) art.path('M20 26Q32 12 44 26Q32 24 20 26Z', '#c98f24', LINE, 1);
  }
  art.path('M20 19Q21 8 32 8T44 19Q32 14 20 19Z', '#f4f4f4', LINE, 1.3);
  art.path('M17 20Q32 13 47 20L46 22.6Q32 16 18 22.6Z', '#f4f4f4', LINE, 1);
  halo(art, 32, 5, 9, 0);
  art.line('M32 42V48', '#8e96a3', 1.4);
  art.path('M26 48H38V62H26Z', RUST, LINE, 1.2);
  art.path('M27.6 50H36.4V60.6H27.6Z', '#fffdf2');
  art.line('M29 53H35M29 56H35', '#8a1c22', 1.1);
  art.words('X', 34.6, 56.4, '#d8322b', 0.7);
}

/** A bottle of gas on legs. The halo isn't his: it's a burner, and it was on somebody. */
function welder(art, { left, right, isUp, isBack, flinch }) {
  for (const side of [-1, 1])
    art.within({ x: 32 + side * 12, y: 24, wide: side, tall: 1 }, () => {
      // Wings, cut out of sheet metal, by him.
      art.path('M0 4L8 -14L24 -16L20 -8L26 -6L18 0L22 5L11 6L10 12L0 14Z', '#76808e', LINE, 1.3);
      art.line('M4 4L19 -11M5 8L18 -2', '#c2cad6', 1.1);
      art.line('M20 -8L18 0', '#ff8a2a', 1.4);
    });
  boots(art, left, right, 6.5, '#4a3a30');
  art.path('M19 21Q19 12 32 12T45 21V46Q45 51 32 51T19 46Z', '#c8571c', LINE, 1.6);
  art.path('M37 13Q45 15 45 21V46Q45 50 37 51Z', '#00000038');
  art.line('M23 20V46', '#ffa45a', 2.4);
  for (const y of [22, 44]) art.box(19, y, 26, 2.4, '#4a2010');
  if (isBack) {
    art.path('M25 27H39V41H25Z', '#fffdf2', LINE, 1.1);
    art.words('GAS', 32, 31.4, '#c8202c', 0.8);
  } else {
    // Two gauges, and a grille. He's reading high.
    for (const side of [-1, 1]) {
      const [x, y] = [32 + side * 6.4, 29];
      art.oval(x, y, 5, 5, '#fffdf2', LINE, 1.3);
      art.path(`M${x} ${y}L${x + 3} ${y - 3}`, null, '#c8202c', 1.4);
      art.oval(x, y, 1.2, 1.2, '#1c1420');
      if (flinch) art.box(x - 5, y - 5, 10, 5, '#8a3a12');
    }
    art.path('M24 37H40V42H24Z', '#1c1420', LINE, 1);
    for (let bar = 0; bar < 5; bar++) art.line(`M${26 + bar * 3} 37V42`, '#ff9a3a', 1.2);
  }
  limb(art, 'M20 27Q9 32 15 42', 5, '#5a5058');
  art.line('M40 48Q58 54 55 38', '#1c1420', 3);
  limb(art, isUp ? 'M44 27Q54 26 50 30' : 'M44 27Q55 31 51 40', 5, '#5a5058');
  art.within({ x: 50, y: isUp ? 30 : 41, turn: isUp ? 0.2 : 0.9 }, () => {
    if (isBack) return;
    art.path('M-4 -3H5V3H-4Z', '#e8c35a', LINE, 1.1);
    art.path('M-15 -1.6H-4V1.6H-15Z', '#8e96a3', LINE, 1);
    if (isUp) {
      art.path('M-15 -4Q-30 -5 -34 0Q-30 5 -15 4Z', '#ff7a1c');
      art.path('M-15 -2Q-24 -2.6 -27 0Q-24 2.6 -15 2Z', '#fff0a8');
    } else art.path('M-15 -1.6L-20 0L-15 1.6Z', '#6fd0ff');
  });
  art.path('M28 8H36V13H28Z', '#e8c35a', LINE, 1.2);
  art.line('M32 8V5', '#8e96a3', 2.4);
  for (let flame = -3; flame <= 3; flame++)
    art.path(
      `M${32 + flame * 3.4 - 1.8} 5Q${32 + flame * 3.4} ${-3 + Math.abs(flame)} ${32 + flame * 3.4 + 1.8} 5Z`,
      flame % 2 ? '#ff9a2a' : '#ffd070',
    );
  halo(art, 32, 5, 11, 0);
}

/** Four legs, because it's a trestle, and a bucket for a head. He walks behind a sheet of it. */
function drywaller(art, about) {
  unsheeted(art, about);
  if (about.isBack) return;
  const { isUp, flinch, left } = about;
  art.within(
    { x: 32, y: 36 + (isUp ? -5 : left * 0.3), turn: flinch ? 0.16 : isUp ? -0.12 : 0 },
    () => {
      art.path('M-21 -25L20 -27L22 24L-20 26Z', '#d8d2c4', LINE, 1.8);
      art.path('M-21 -25L20 -27L20.4 -23L-20.6 -21Z', '#f2ede2');
      art.path('M-20.4 -4L21 -5.4V-1L-20.2 1Z', '#efe6cf', '#b8ad98', 0.8);
      for (const [x, y] of [
        [-16, -17],
        [16, -18],
        [-15, 18],
        [17, 17],
        [-16, 8],
        [17, -9],
      ])
        art.oval(x, y, 1.4, 1.4, '#8e8690');
      // The holes are for looking through. He has made two, and one of them is wrong.
      art.oval(-6, -13, 4, 3, '#1c1420', '#a59d8e', 1.2);
      art.oval(7, -12, 3.4, 3.4, '#1c1420', '#a59d8e', 1.2);
      art.oval(-6, -13, 1.5, 1.5, HOT);
      art.oval(7, -12, 1.5, 1.5, HOT);
      art.words('THIS SIDE', 0, 6, '#8a1c22', 0.8);
      art.words('OUT', 0, 13, '#8a1c22', 0.8);
      for (const side of [-1, 1]) art.path(`M${side * 21 - 4} -2h8v7h-8Z`, PLASTER, LINE, 1.1);
    },
  );
}

/** The same, once it has been broken. He's rather lost without it. */
function unsheeted(art, { left, right, isUp, isBack, flinch }) {
  for (const [x, lift] of [
    [-13, left],
    [-5, right],
    [5, left],
    [13, right],
  ])
    limb(art, `M${32 + x * 0.6} 40L${32 + x} ${61 + lift * 0.7}`, 4, '#c79b62');
  for (const side of [-1, 1])
    art.within({ x: 32 + side * 10, y: 22, wide: side, tall: 1 }, () => {
      art.path('M0 0L18 -13L23 -6L9 8Z', '#aeb6c2', LINE, 1.2); // two trowels
      art.line('M3 0L19 -9', '#e6ebf2', 1.2);
    });
  art.path('M18 20Q32 14 46 20L43 42Q32 47 21 42Z', '#e9e4da', LINE, 1.4);
  art.path('M21 20L27 18L28 44L22 42ZM43 20L37 18L36 44L42 42Z', ORANGE, LINE, 0.9);
  if (isBack) art.path('M21 19H43V42H22Z', ORANGE, LINE, 1);
  art.line('M22 32H42', STRIPE, 2.6);
  limb(art, isUp ? 'M19 24Q8 16 14 6' : 'M19 24Q10 32 13 42', 5.6);
  limb(art, isUp ? 'M45 24Q56 16 50 6' : 'M45 24Q54 32 51 42', 5.6);
  art.within({ x: 32, y: 13, turn: flinch ? -0.4 : 0 }, () => {
    art.path('M-8 -8H8L6.4 8H-6.4Z', '#f4f4f4', LINE, 1.4);
    art.path('M-9 -9H9V-6H-9Z', '#cfd5da', LINE, 1);
    art.path('M-8 -6Q-6 -1 -4 -6T0 -6T4 -5T8 -6', '#fffdf2', '#c8c0b0', 0.8);
    if (isBack) return;
    for (const side of [-1, 1]) art.oval(side * 3, 0.6, 1.7, 1.9, '#1c1420');
    for (const side of [-1, 1]) art.oval(side * 3, 0.6, 0.8, 0.9, HOT);
    art.line('M-3 5.4Q0 3.6 3 5.4', LINE, 1.1);
  });
  halo(art, 32, 2.4, 9, 0.3);
}

const FIGURES = {
  hauler,
  nailer,
  foreman,
  apprentice,
  inspector,
  welder,
  drywaller,
  unsheeted,
  ...HOST,
};
const FLIES = ['apprentice', 'inspector', ...HOST_FLIES];
export const CREW = Object.keys(FIGURES);

export function crewMember(art, kind, pose) {
  const draw = FIGURES[kind];
  const isBack = pose.startsWith('back');
  const foot = pose.replace(/^back/, '').toLowerCase();
  const [left, right] = { left: [-4, 0], right: [0, -4] }[foot] ?? [0, 0];
  if (pose === 'down') {
    // Whatever it was made of, it has stopped.
    art.within({ x: 2, y: 78, turn: -Math.PI / 2, wide: 0.86 }, () =>
      draw(art, { left: 0, right: 0, flinch: true }),
    );
    return;
  }
  if (pose === 'sit') {
    art.path('M17 34H47V38H17ZM19 38H22V63H19ZM42 38H45V63H42Z', '#5d6470', LINE, 1);
    art.path('M17 14H47V36H17Z', '#c0563c', LINE, 1.1);
    const size = FLIES.includes(kind) ? 0.62 : 0.8;
    art.within({ x: 32 - 32 * size, y: FLIES.includes(kind) ? 4 : 8, wide: size }, () =>
      draw(art, { left: 0, right: 0 }),
    );
    art.path('M22 40H42V54H22Z', '#fffdf2', LINE, 1);
    art.line('M25 44H39M25 47H39M25 50H33', '#8a93a0', 1);
    return;
  }
  draw(art, { left, right, isUp: pose === 'reach', isBack, flinch: pose === 'flinch' });
}

/** What comes off, if Heaven helps. */
export const crewParts = {
  helmet: (art, kind) =>
    art.within({ y: 16 }, () => {
      const color =
        {
          usher: '#e8b83a',
          quartermaster: '#33465e',
          hauler: '#ffd23c',
          apprentice: '#4fae4a',
          foreman: '#d8322b',
          welder: '#c8571c',
        }[kind] ?? '#f4f4f4';
      art.path('M18 32Q18 14 32 14T46 32Z', color, LINE, 1.4);
      art.path('M13 31H51V35H13Z', color, LINE, 1.2);
    }),
  arm: (art, kind) => {
    if (kind === 'inspector') return eye(art, 32, 32, 11);
    limb(art, 'M20 18Q36 24 40 44', 9);
    if (kind === 'hauler') art.path('M30 40H52V56H30Z', '#a7a3a8', LINE, 1.4);
    return undefined;
  },
  leg: (art, kind) => {
    if (kind === 'inspector') return art.line('M14 44Q32 8 50 44', '#e0a83a', 6);
    limb(art, 'M30 14L32 42', 9, '#4a4a5c');
    art.path('M24 40H40L44 54H24Z', '#6b4a2c', LINE, 1.3);
    return undefined;
  },
  vest: (art) => {
    art.path('M18 16L30 14L31 50L20 48ZM46 16L34 14L33 50L44 48Z', ORANGE, LINE, 1.2);
    art.line('M19 34H30M34 34H45', STRIPE, 4);
  },
};
