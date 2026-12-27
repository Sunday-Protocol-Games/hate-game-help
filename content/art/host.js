// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// Heaven's own, who come in after the contractors: the swords that were never signed back in, the ones
// who show people to their places, the ones who sing, and two with a clipboard of their own. They're
// hollow too: gold, white enamel, and nobody inside. Each is 64 squares each way: see crew.js.

const LINE = '#1c1420';
const GOLD = '#e8b83a';
const PALE = '#fff0b0';
const DEEP = '#8a5a18';
const WHITE = '#f6f1e6';
const SHADE = '#b9afa6';
const STEEL = '#cfd8e4';
const HOT = '#ffb03b';

/** `beat` is how far a wing is up, from -1 to 1. */
function wing(art, x, y, side, size, beat, color = WHITE) {
  art.within({ x, y, wide: side * size, tall: size, turn: side * beat * 0.35 }, () => {
    art.path(
      'M0 6Q2 -14 22 -20Q20 -14 25 -13Q20 -8 23 -5Q17 -3 18 2Q12 2 12 7Q6 7 4 11Z',
      color,
      LINE,
      1.5,
    );
    art.line('M3 3Q8 -10 20 -15M5 6Q11 -3 19 -7M7 8Q11 3 16 1', SHADE, 1.2);
  });
}

function ring(art, x, y, wide, turn = 0) {
  art.within({ x, y, turn }, () => {
    art.oval(0, 0, wide, wide * 0.28, null, DEEP, 3.4);
    art.oval(0, 0, wide, wide * 0.28, null, '#ffe07a', 1.9);
  });
}

/** An eye, wherever there's room for one. */
function eye(art, x, y, size, color = '#4fb3ff', shut = false) {
  art.oval(x, y, size * 1.4, size, '#fffdf2', LINE, 1);
  if (shut) {
    art.line(`M${x - size * 1.3} ${y}H${x + size * 1.3}`, LINE, 1.6);
    return;
  }
  art.oval(x, y, size * 0.7, size * 0.75, color);
  art.oval(x, y, size * 0.32, size * 0.55, '#0a0510');
}

function blade(art, length, wide = 3) {
  art.path(
    `M${-wide} 0L${-wide * 0.8} ${-length + 5}L0 ${-length}L${wide * 0.8} ${-length + 5}L${wide} 0Z`,
    STEEL,
    LINE,
    1.1,
  );
  art.line(`M0 -2V${-length + 5}`, '#ffffff', 1.1);
}

/** Signed out for the afternoon, a very long time ago. There's a tag on it. */
function sword(art, { left, isUp, isBack, flinch }) {
  const beat = left < 0 ? -1 : 0.6;
  for (const side of [-1, 1]) wing(art, 32 + side * 6, 24, side, 0.95, beat);
  art.within({ x: 32, y: 24, turn: flinch ? 0.5 : isUp ? 0.12 : 0 }, () => {
    // Point down, unless it's coming.
    art.path('M-4.4 0L-3.4 30L0 38L3.4 30L4.4 0Z', STEEL, LINE, 1.4);
    art.line('M-1.6 2L-1 30', '#ffffff', 1.4);
    art.path('M-13 -3H13V2H-13Z', GOLD, LINE, 1.3);
    for (const side of [-1, 1]) art.oval(side * 13, -0.5, 2.8, 3.4, GOLD, LINE, 1.1);
    art.path('M-2.6 -14H2.6V-3H-2.6Z', '#7a1c2a', LINE, 1.1);
    art.oval(0, -16, 4, 4, GOLD, LINE, 1.2);
    if (isBack) return;
    eye(art, 0, 5, 4.6, isUp ? '#ff3a26' : '#4fb3ff', flinch);
    art.path('M9 3L17 7L15 14L7 10Z', '#fffdf2', LINE, 0.9);
    art.line('M10 7L14 9M9 9L13 11', '#8a1c22', 0.9);
  });
  ring(art, 32, 3.4, 8, 0.1);
}

/** Tall, gold, and there is a rope that only he may move. */
function usher(art, { left, right, isUp, isBack, flinch }) {
  for (const side of [-1, 1]) {
    wing(art, 32 + side * 9, 26, side, 1.15, isUp ? 0.9 : 0.1);
    wing(art, 32 + side * 8, 36, side, 0.8, isUp ? -0.4 : -0.9);
  }
  for (const [side, lift] of [
    [-1, left],
    [1, right],
  ])
    art.path(
      `M${32 + side * 5 - 4} 42H${32 + side * 5 + 4}L${32 + side * 6 + 4} ${62 + lift}H${32 + side * 6 - 5}Z`,
      GOLD,
      LINE,
      1.3,
    );
  art.path('M19 22Q32 15 45 22L41 45Q32 49 23 45Z', WHITE, LINE, 1.5);
  art.path('M24 20L32 45L40 20Q32 16 24 20Z', '#8a1c3a', LINE, 1);
  if (isBack) art.path('M20 21Q32 16 44 21L41 45Q32 49 23 45Z', '#8a1c3a', LINE, 1.2);
  else {
    art.path('M26 27H38V35H26Z', '#fffdf2', LINE, 0.9);
    art.words('ROW', 32, 28.8, '#8a1c22', 0.6);
  }
  art.path('M20 41Q32 46 44 41V45Q32 50 20 45Z', GOLD, LINE, 1);
  for (const side of [-1, 1]) art.oval(32 + side * 14, 22, 6, 5, GOLD, LINE, 1.3);
  art.within({ x: isUp ? 49 : 51, y: isUp ? 24 : 40, turn: isUp ? -0.5 : 0.55 }, () => {
    if (isBack) return;
    // It isn't a sword. It's a very large flashlight, and it's on.
    art.path('M-3 0H3V8H-3Z', '#3a3040', LINE, 1);
    art.path('M-4 -4H4L3 1H-3Z', GOLD, LINE, 1);
    art.path('M-4 -4L-8 -26Q0 -31 8 -26L4 -4Z', '#ff9a2a');
    art.path('M-2.6 -4L-4 -22Q0 -25 4 -22L2.6 -4Z', PALE);
  });
  art.within({ x: 32, y: 13, turn: flinch ? -0.3 : 0 }, () => {
    art.path('M-7 6V-3Q-7 -10 0 -11T7 -3V6L0 10Z', GOLD, LINE, 1.4);
    art.path('M-2 -11Q0 -19 9 -17Q4 -14 3 -10Z', '#c8202c', LINE, 1);
    if (isBack) return;
    art.path('M-5 -3H5V0H1.4V8H-1.4V0H-5Z', '#2a0f16');
    for (const side of [-1, 1]) art.box(side * 3 - 1, -2.4, 2, 1.8, isUp ? '#ffffff' : HOT);
  });
  ring(art, 32, 1.6, 9);
}

/** Mostly mouth. It has been holding this note since before there was anybody to hear it. */
function chorister(art, { left, isUp, isBack, flinch }) {
  const beat = left < 0 ? -0.9 : 0.7;
  for (const side of [-1, 1]) {
    wing(art, 32 + side * 12, 30, side, 1, beat);
    wing(art, 32 + side * 11, 42, side, 0.7, -beat);
  }
  art.path('M20 44Q18 58 24 62Q28 58 32 63Q36 58 40 62Q46 58 44 44Z', WHITE, LINE, 1.4);
  art.path('M19 42Q32 50 45 42L43 49Q32 55 21 49Z', '#c8202c', LINE, 1);
  art.within({ x: 32, y: 30, turn: flinch ? 0.35 : 0 }, () => {
    art.oval(0, 0, 14.5, 14.5, WHITE, LINE, 1.6);
    art.path('M5 -13Q15 -8 14 2Q12 12 4 14Q12 2 5 -13Z', '#00000022');
    if (isBack) return;
    for (const [x, y] of [
      [-7, -7],
      [7, -7],
      [0, -11],
    ])
      eye(art, x, y, 2.7, '#8a5ad8', flinch || !isUp);
    const open = isUp ? 9 : 5;
    art.oval(0, 3, isUp ? 8.6 : 7, open, '#2a0a14', LINE, 1.6);
    art.path(
      `M-5 ${3 + open * 0.4}Q0 ${1 + open * 0.2} 5 ${3 + open * 0.4}Q0 ${3 + open} -5 ${3 + open * 0.4}Z`,
      '#d8404c',
    );
    for (let tooth = -2; tooth <= 2; tooth++)
      art.box(tooth * 2.6 - 1, 3 - open * (0.9 - Math.abs(tooth) * 0.13), 2, 2.2, '#fffdf2');
  });
  ring(art, 32, 11, 10, 0.05);
}

/** A cabinet with a drawer for every kind of sword, eight arms, and one pen, on a chain. */
function quartermaster(art, { left, right, isUp, isBack, flinch }) {
  for (const side of [-1, 1])
    wing(art, 32 + side * 12, 24, side, 1.1, isUp ? 0.8 : -0.1, '#e4dccf');
  for (const side of [-1, 1])
    for (let which = 0; which < 4; which++) {
      const lift = isUp ? 0.5 : 0;
      const turn = side * (0.75 + which * 0.36 - lift + (which % 2 ? left : right) * 0.03);
      art.within({ x: 32 + side * 11, y: 25 + which * 4.6, turn }, () => {
        art.line('M0 0V-10', LINE, 5);
        art.line('M0 0V-10', '#8e96a3', 3);
        art.within({ y: -11 }, () => {
          art.path('M-3.6 -1.4H3.6V1.4H-3.6Z', GOLD, LINE, 0.8);
          if (which === 3 && side > 0 && !isBack)
            art.path('M-1.4 0L0 -13L1.4 0Z', '#3f76c4', LINE, 1);
          else blade(art, 15, 1.9);
        });
      });
    }
  for (const [side, lift] of [
    [-1, left],
    [1, right],
  ]) {
    art.path(
      `M${32 + side * 7 - 4} 50H${32 + side * 7 + 4}V${60 + lift}H${32 + side * 7 - 4}Z`,
      '#5d6470',
      LINE,
      1.2,
    );
    art.path(
      `M${32 + side * 8 - 6} ${58 + lift}H${32 + side * 8 + 6}V${63 + lift}H${32 + side * 8 - 6}Z`,
      GOLD,
      LINE,
      1.1,
    );
  }
  art.path('M18 20H46V52H18Z', '#6b4a2c', LINE, 1.7);
  art.path('M40 20H46V52H40Z', '#00000040');
  if (isBack) art.path('M21 23H43V49H21Z', '#4a2f1a', LINE, 1);
  else
    for (let drawer = 0; drawer < 4; drawer++) {
      art.path(`M21 ${23 + drawer * 7}H43V${29 + drawer * 7}H21Z`, '#8a5a2c', LINE, 0.9);
      art.box(29, 25 + drawer * 7, 6, 1.8, GOLD);
    }
  art.within({ x: 32, y: 13, turn: flinch ? 0.3 : 0 }, () => {
    art.path('M-9 7V-2Q-9 -10 0 -10T9 -2V7Z', '#aeb6c2', LINE, 1.5);
    art.path('M-11 -1H11V-4Q0 -13 -11 -4Z', '#33465e', LINE, 1.2);
    art.box(-2, -8, 4, 4, GOLD);
    if (isBack) return;
    art.box(-7, 0, 14, 4.6, '#1c1420');
    for (const x of [-3.6, 0, 3.6]) art.oval(x, 2.3, 1.5, 1.7, isUp ? '#ff3a26' : HOT);
  });
  ring(art, 32, 1.4, 11);
}

/** The archangel with the clipboard. There has never been anything in the box marked OTHER. */
function archangel(art, { left, right, isUp, isBack, flinch }) {
  for (const side of [-1, 1]) {
    wing(art, 32 + side * 7, 22, side, 1.28, isUp ? 0.5 : 0.1, '#fffdf2');
    wing(art, 32 + side * 7, 32, side, 1.15, isUp ? -0.2 : -0.6, '#fffdf2');
    wing(art, 32 + side * 6, 42, side, 0.85, isUp ? -0.9 : -1.3, '#fffdf2');
  }
  for (const side of [-1, 1])
    for (const [x, y] of [
      [19, 13],
      [20, 27],
    ])
      eye(art, 32 + side * x, y, 1.8, '#d99a1c', flinch);
  art.path(
    `M23 24L18 ${61 + left}Q25 ${64 + left} 32 61Q39 ${64 + right} 46 ${61 + right}L41 24Z`,
    '#fffdf2',
    LINE,
    1.5,
  );
  art.line('M27 30L24 59M32 32V59M37 30L40 59', '#c9bfae', 1.3);
  art.path('M22 21Q32 16 42 21L41 34Q32 38 23 34Z', GOLD, LINE, 1.3);
  if (!isBack) {
    art.path('M30 20H34L36 41L32 45L28 41Z', '#3f76c4', LINE, 0.9);
    art.path('M34.6 25H40V32H34.6Z', '#fffdf2', LINE, 0.8);
  }
  art.line('M23 24Q15 33 22 39', LINE, 6);
  art.line('M23 24Q15 33 22 39', '#fffdf2', 4);
  art.within({ x: 22, y: 38, turn: -0.18 }, () => {
    if (isBack) return;
    art.path('M-7 -9H7V10H-7Z', '#8a5a2c', LINE, 1.2);
    art.path('M-5.4 -6.6H5.4V8.6H-5.4Z', '#fffdf2');
    art.path('M-3 -10.6H3V-7H-3Z', '#aeb6c2', LINE, 0.8);
    for (const y of [-4, 0, 4]) {
      art.path(`M-4.2 ${y}h2.4v2.4h-2.4Z`, null, '#8a1c22', 0.8);
      art.line(`M-0.6 ${y + 1.2}H4`, '#8a93a0', 0.9);
    }
  });
  const arm = isUp ? 'M41 24Q51 22 52 11' : 'M41 24Q49 32 42 38';
  art.line(arm, LINE, 6);
  art.line(arm, '#fffdf2', 4);
  art.within({ x: isUp ? 52 : 41, y: isUp ? 9 : 38, turn: isUp ? 0.2 : -0.9 }, () => {
    art.path('M-1.5 6L-1.2 -8L0 -11L1.2 -8L1.5 6Z', '#ffe07a', LINE, 0.9);
  });
  art.within({ x: 32, y: 12, turn: flinch ? 0.18 : 0 }, () => {
    // No face. There's a light where one would be, and spectacles in front of it.
    art.path('M-7 7V-3Q-6 -10 0 -10T7 -3V7Q0 11 -7 7Z', GOLD, LINE, 1.4);
    if (isBack) return;
    art.path('M-5 6V-2Q-4 -7 0 -7T5 -2V6Q0 8.6 -5 6Z', PALE);
    for (const side of [-1, 1]) art.oval(side * 2.8, 0, 2.3, 2, '#ffffff', LINE, 1);
    art.line('M-0.6 0H0.6', LINE, 1);
    art.line(isUp ? 'M-2 5.4Q0 4 2 5.4' : 'M-2 5H2', LINE, 1);
  });
  ring(art, 32, 0.8 + 1.4, 12);
  ring(art, 32, 0.8 + 1.4, 7);
}

export const HOST = { sword, usher, chorister, quartermaster, archangel };
export const HOST_FLIES = ['sword', 'chorister'];
