// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// The front of the desk, along the bottom of the picture: black stone, brass, and a coal or two.
// Whoever is at the desk looks out of an arch in the middle, and the horns don't quite fit.

const STONE = ['#3d3648', '#463e52', '#38313f', '#4b4358'];
const BRASS = '#c99a4c';
const BRIGHT = '#ffe0a0';
const DEEP = '#0d0912';
const SKIN = '#c8473a';
const DEEPER = '#8f2a24';
const LINE = '#2c0b0c';
const HORN = '#e0cba0';
const WOOL = '#c9b88e';

/** A brass frame with a dark hole in it, for a number to burn in. */
function well(art, x, y, width, height) {
  art.path(
    `M${x + 4} ${y}H${x + width - 4}L${x + width} ${y + 4}V${y + height - 4}L${x + width - 4} ${y + height}H${x + 4}L${x} ${y + height - 4}V${y + 4}Z`,
    '#8a6430',
    DEEP,
    1.4,
  );
  art.line(`M${x + 1.4} ${y + 4.4}L${x + 4.4} ${y + 1.4}H${x + width - 4.4}`, BRIGHT, 0.9);
  art.path(
    `M${x + 5} ${y + 3}H${x + width - 5}L${x + width - 3} ${y + 5}V${y + height - 5}L${x + width - 5} ${y + height - 3}H${x + 5}L${x + 3} ${y + height - 5}V${y + 5}Z`,
    '#1a1019',
    DEEP,
    1,
  );
  art.fade(x + 4, y + height * 0.55, width - 8, height * 0.45 - 4, '#1a1019', '#3f1410');
}

/** 480 by 52. `wells` is where the numbers go, and `arch` where the face does. */
export function desk(art, wells, arch) {
  art.box(0, 0, 480, 52, '#17121d');
  for (const [row, tall] of [17, 17, 18].entries()) {
    const y = row * 17;
    for (let x = row % 2 ? -22 : 0; x < 480; x += 44) {
      art.box(x + 0.8, y + 0.8, 42.4, tall - 1.6, STONE[Math.floor(art.random() * 4)]);
      art.box(x + 0.8, y + 0.8, 42.4, 1, '#ffffff2c');
      art.box(x + 0.8, y + tall - 2, 42.4, 1.2, '#00000070');
    }
  }
  art.specks(700, '#00000050', 1, 480, 52);
  art.specks(260, '#ffffff16', 1, 480, 52);
  art.box(0, 0, 480, 4, '#8a6430');
  art.box(0, 0, 480, 1.2, BRIGHT);
  art.box(0, 4, 480, 1.4, DEEP);
  art.box(0, 50, 480, 2, '#6b4a22');
  for (const [x, y, width, height] of wells) well(art, x, y, width, height);
  for (const x of [5, 475]) for (const y of [10, 45]) art.oval(x, y, 1.8, 1.8, BRASS, DEEP, 0.7);
  const [left, width] = arch;
  art.box(left - 5, 0, width + 10, 52, DEEP);
}

/** The arch, 72 by 68, which stands higher than the desk does. */
export function niche(art) {
  art.path('M2 68V26Q2 3 36 3T70 26V68Z', '#8a6430', DEEP, 1.8);
  art.line('M4.4 66V26Q5 5.6 36 5.4', BRIGHT, 1.3);
  art.path('M8 68V27Q8 9 36 9T64 27V68Z', '#1a0d14', DEEP, 1.4);
  const { canvas } = art;
  const glow = canvas.createRadialGradient(36, 60, 4, 36, 50, 38);
  glow.addColorStop(0, '#ff7a22');
  glow.addColorStop(0.5, '#9a2c12');
  glow.addColorStop(1, '#2a0f16');
  canvas.fillStyle = glow;
  canvas.fill(new Path2D('M9 68V27Q9 10 36 10T63 27V68Z'));
  art.path('M31 1H41L39.5 11H32.5Z', BRASS, DEEP, 1);
}

const EYES = { fine: 0, tired: 2.4, bad: 4.2, gone: 9 };

/**
 * Whoever is at the desk, 72 by 68. The moods: `fine`, `tired`, `bad`, `gone`, `bothered` and
 * `appalled`. `glance` is -1, 0 or 1, and the head goes a little way with it.
 */
export function face(art, mood, glance = 0) {
  const lean = mood === 'gone' ? 3 : 0;
  // The cardigan. It's cold in the lobby, for Hell.
  art.path('M14 68Q16 57 28 55H44Q56 57 58 68Z', WOOL, '#4a3a20', 1.2);
  art.path('M28 55L36 66L44 55L41 52H31Z', '#f6eedd', '#4a3a20', 1);
  for (const x of [19, 23, 49, 53]) art.line(`M${x} 60V68`, '#a08c5e', 0.9);
  art.within({ x: glance * 1.6, y: lean }, () => {
    for (const side of [-1, 1])
      art.within({ x: 36, wide: side, tall: 1 }, () => {
        art.path('M10 17Q20 15 21 5Q22 -1 17 -5Q28 -2 28 9Q27 22 15 25Z', HORN, LINE, 1.3);
        art.path('M10 17Q20 15 21 5Q22 -1 17 -5Q24 1 23 8Q22 17 12 20Z', '#fff0cc88');
        art.line('M16 16L19.5 21.4M19.6 12L25.4 16M21.4 7L27.6 9', '#8f754a', 1);
        art.path('M16 27L27 20L23 34L16 37Z', SKIN, LINE, 1.2);
        art.path('M17.6 28.6L23.6 24.4L21 32L17.6 34Z', DEEPER);
      });
    art.path(
      'M18.5 28Q18 12 36 12T53.5 28Q54 40 49 47Q43 55.5 36 56Q29 55.5 23 47Q18 40 18.5 28Z',
      SKIN,
      LINE,
      1.5,
    );
    art.path('M20 32Q20 42 25 47.6Q30 53.6 36 54V56Q29 55.5 23 47Q18 40 18.5 28Z', '#6b1a1c99');
    art.path('M46 40Q50 40 51 34Q51.6 43 45.5 49Z', '#ff9a5a88');
    art.path(
      'M18 28Q16 11 30 10Q36 7 43 10Q56 12 54 28Q50 20 43 19Q38 22 31 18.6Q22 20 18 28Z',
      '#2b1720',
      LINE,
      1.1,
    );
    art.line('M24 15Q30 11.6 36 12.6M41 12Q47 13 50 18', '#6b4454', 1.2);
    eyes(art, mood, glance);
    art.path('M34 35.5Q32.6 40.6 34 41.6Q36 43 38 41.6Q39.4 40.6 38 35.5', '#d9604c', DEEPER, 0.9);
    mouth(art, mood);
  });
}

function eyes(art, mood, glance) {
  const wide = mood === 'appalled' ? 1.8 : mood === 'bothered' ? 0.8 : 0;
  const lid = EYES[mood] ?? 0;
  for (const side of [-1, 1]) {
    const x = 36 + side * 8.6;
    art.oval(x, 31, 5.6, 4.6 + wide, '#fff8e4', LINE, 0.8);
    if (lid < 9) {
      const size = mood === 'appalled' ? 1.5 : 2.5;
      art.oval(x + glance * 2.4, 31.4, size, size, '#e09a1c', LINE, 0.6);
      art.oval(x + glance * 2.4, 31.4, size * 0.44, size * 0.8, '#1a0a0c');
    }
    if (lid)
      art.path(
        `M${x - 6} 31Q${x - 5} 25.6 ${x} 25.6T${x + 6} 31L${x + 5.6} ${26 + lid}H${x - 5.6}Z`,
        '#b03c32',
        LINE,
        0.8,
      );
    art.oval(x, 31.4, 7.6, 7, '#ffffff14', BRASS, 1.5);
    art.line(`M${x - 4.6} 27.4Q${x - 3} 25.6 ${x - 0.6} 25.4`, '#ffffff', 1);
    const [inner, outer] = {
      bothered: [24.6, 19.6],
      appalled: [18, 21],
      bad: [21, 24],
      tired: [21.4, 22.6],
    }[mood] ?? [21.6, 21];
    art.line(`M${36 + side * 3.6} ${inner}L${36 + side * 14} ${outer}`, '#2b1720', 2.4);
  }
  art.line('M34.6 30.6Q36 29.4 37.4 30.6', BRASS, 1.5);
}

function mouth(art, mood) {
  if (mood === 'appalled') {
    art.oval(36, 48.4, 4.2, 4.6, '#2c0b0c', LINE, 1);
    art.path('M32.8 46.4H39.2L38 48H34Z', '#fff8e4');
    art.path('M33.6 51Q36 48.8 38.4 51Q36 53.6 33.6 51Z', '#e0705a');
  } else if (mood === 'bothered') {
    art.path('M28.6 45.4H43.4L42 50.6H30Z', '#fff8e4', LINE, 1.1);
    art.line('M29.4 48H42.6M32 45.6V50.4M36 45.6V50.4M40 45.6V50.4', '#8a7a62', 0.7);
  } else if (mood === 'fine') {
    art.path('M28.4 45Q36 51.6 43.6 45Q36 47.6 28.4 45Z', '#fff8e4', LINE, 1.2);
  } else art.line(mood === 'tired' ? 'M30 47.6H42' : 'M30 49Q36 45 42 49', LINE, 1.7);
}

const STROKES = {
  0: 'M5 5H11V19H5Z',
  1: 'M5 7L9 4.6V19.4M5 19.4H13',
  2: 'M4.6 5H11.4V11.6L4.6 19H12',
  3: 'M4.6 5H11.4V19H4.6M6.6 12H11',
  4: 'M4.6 4.6V13H12M10 8V19.6',
  5: 'M11.8 5H5V11.4H11.2V19H4.6',
  6: 'M11 5H5V19H11.2V12H5',
  7: 'M4.6 5H11.6L7.6 19.6',
  8: 'M5 5H11V19H5ZM5 12H11',
  9: 'M11 12H5V5H11V19H5',
  '%': 'M12 5L4.6 19M4.8 6.2H5.2M11 18H11.4',
};

/** A number, 16 by 24, cast in brass and still hot. `isLow` is hotter. */
export function digit(art, which, isLow) {
  const { canvas } = art;
  const heat = canvas.createLinearGradient(0, 3, 0, 21);
  const colors = isLow ? ['#ffb08a', '#ff4a26', '#a01410'] : ['#fff6cf', '#ffc04a', '#c8581a'];
  colors.forEach((color, at) => heat.addColorStop(at / 2, color));
  art.within({ x: 0.8, y: 1.4 }, () => art.line(STROKES[which], '#000000', 5.4));
  art.line(STROKES[which], '#3a0f0a', 5.2);
  art.line(STROKES[which], heat, 3.4);
}

/** The tools, 24 by 24. */
export const icons = {
  clipboard(art) {
    art.within({ x: 12, y: 12, turn: 0.16 }, () => {
      art.path('M-7 -8H7V10H-7Z', '#a06a3a', DEEP, 1);
      art.path('M-5 -5.6H5V8H-5Z', '#fffdf2');
      for (const y of [-2, 1, 4]) art.box(-3.4, y, 6.8, 1.2, '#7a8a9a');
      art.path('M-3 -10.4H3V-6H-3Z', '#d5dae1', DEEP, 0.8);
    });
  },
  printer(art) {
    art.path('M7 2H17V9H7Z', '#fffdf2', DEEP, 0.8);
    art.box(7.4, 2.4, 9.2, 2.4, '#3f76c4');
    art.path('M4 8H20L22 21H2Z', '#e4dcc4', DEEP, 1);
    art.path('M7 11H17V16H7Z', '#27402a', DEEP, 0.8);
    art.box(8.6, 12.8, 6.6, 1.4, '#8dff6a');
  },
  bell(art) {
    art.path('M3 18Q4 7 12 7T21 18Z', '#e8c35a', DEEP, 1);
    art.line('M6.6 15Q7.6 10.4 11 9.8', '#fff6d8', 1.5);
    art.path('M2 18H22V21.4H2Z', '#7a4a26', DEEP, 0.9);
    art.oval(12, 5, 2, 2, '#d5dae1', DEEP, 0.8);
  },
  mop(art) {
    art.line('M19 2L11 13', '#c79b62', 2);
    for (let string = 0; string < 5; string++)
      art.line(
        `M11 12Q${7 + string} 15 ${3 + string * 3.2} ${20 + (string % 2) * 1.6}`,
        string % 2 ? '#fffdf2' : '#cfc6ac',
        2.6,
      );
    art.line('M8 10.6L13.6 14.6', '#8e96a3', 2.6);
  },
  shredder(art) {
    art.path('M4 6H20L22 21H2Z', '#6e6e84', DEEP, 1);
    art.path('M5 6H19V9H5Z', '#0a0510');
    for (let strip = 0; strip < 5; strip++) art.line(`M${6 + strip * 3} 6V1.6`, '#fffdf2', 1.8);
    art.box(6, 12, 12, 5, '#d8322b');
  },
  rope(art) {
    art.line('M6 20Q4 10 12 11T18 4', '#d8404c', 3.6);
    art.line('M18 5Q22 2 21 7Q20 10 17 9', '#e8c35a', 2);
    art.path('M3 17H9V22H3Z', '#e8c35a', DEEP, 0.9);
  },
  tube(art) {
    art.within({ x: 12, y: 12, turn: 0.7 }, () => {
      art.path('M-4 -9H4V10H-4Z', '#c99a4c', DEEP, 1);
      art.path('M-5.4 -10H5.4V-6H-5.4Z', '#ffe0a0', DEEP, 0.8);
      art.oval(0, -10, 3.4, 2.4, '#d8322b');
    });
  },
  extinguisher(art) {
    art.path('M8 22V10Q8 6 13 6T18 10V22Z', '#d8322b', DEEP, 1);
    art.path('M10 2H16V6H10Z', '#8e96a3', DEEP, 0.8);
    art.line('M10 4Q4 5 4 11', '#2b1720', 2);
    art.box(10, 12, 6, 5, '#fffdf2');
  },
  buffer(art) {
    art.line('M20 2L13 12', '#8e96a3', 2.4);
    art.path('M4 16Q4 10 12 10T20 16Z', '#e8b83a', DEEP, 1);
    art.box(2, 16, 20, 5, '#d8322b');
  },
  terms(art) {
    art.path('M5 5H19V20H5Z', '#f6eedd', DEEP, 1);
    for (const y of [9, 12, 15]) art.box(7, y, 9, 1.2, '#8a8270');
    art.oval(12, 4.6, 7.4, 2.8, '#d8caa0', DEEP, 0.9);
  },
  code(art) {
    art.path('M3 14Q12 10 21 14L20 21H4Z', '#a01f48', DEEP, 1);
    art.oval(12, 13, 6.4, 2.6, '#e8c35a', DEEP, 0.9);
    art.oval(12, 10.6, 3.2, 2.2, '#ff4a36', DEEP, 0.8);
  },
};
