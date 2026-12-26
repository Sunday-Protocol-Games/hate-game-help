// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// What the lobby is made of: black stone, brass and coals, and then somebody has put an office in it.
// A wall is 64 across and 128 tall, which is 2 meters by 4, and stands on its lowest row. A floor or a
// ceiling is 64 each way. Whatever is as orange as a coal lights itself. `art` is the brush: see
// src/picture/squares.js.

const COAL = '#ff8a2a';

/** Blocks of basalt, each cut by hand, by somebody who had forever. */
function blocks(art, rows, colors, mortar) {
  art.box(0, 0, 64, 128, mortar);
  let y = 0;
  rows.forEach((tall, row) => {
    const wide = row % 2 ? 32 : 21.34;
    for (let x = row % 2 ? -16 : 0; x < 64; x += wide) {
      const color = colors[Math.floor(art.random() * colors.length)];
      for (const off of x < 0 ? [0, 64] : [0]) {
        art.path(
          `M${x + off + 1.2} ${y + 1}h${wide - 2.2}l.6 .8v${tall - 2.4}l-.8 .7h${-(wide - 2.4)}l-.7 -.8v${-(tall - 2.6)}Z`,
          color,
        );
        art.box(x + off + 1.4, y + 1, wide - 3, 0.8, '#ffffff30');
        art.box(x + off + 1.4, y + tall - 1.7, wide - 3, 0.9, '#00000066');
      }
    }
    y += tall;
  });
  art.specks(260, '#00000044', 0.8, 64, 128);
  art.specks(120, '#ffffff18', 0.8, 64, 128);
}

function crack(art, path) {
  art.line(path, '#7a1c08', 2.4);
  art.line(path, COAL, 0.9);
}

const ROWS = [16, 12, 20, 16, 12, 20, 16, 16];

export const walls = {
  basalt(art) {
    blocks(art, ROWS, ['#4d4658', '#574f63', '#443e50', '#5f566a'], '#17131f');
  },
  cracked(art) {
    walls.basalt(art);
    crack(art, 'M20 128L23 116L18 106L25 94L22 88');
    crack(art, 'M23 116L31 111L34 104');
  },
  /** The same wall, down where people are: brass, and something carved, for them to wait beside. */
  hall(art) {
    blocks(art, ROWS, ['#4d4658', '#574f63', '#443e50', '#5f566a'], '#17131f');
    art.box(0, 88, 64, 3, '#a87632');
    art.box(0, 88, 64, 0.9, '#f0c878');
    art.box(0, 91, 64, 1.4, '#3a2410');
    for (const x of [16, 48]) {
      art.path(
        `M${x - 11} 124V104Q${x - 11} 95 ${x} 94Q${x + 11} 95 ${x + 11} 104V124Z`,
        '#231d2d',
        '#75697f',
        1.2,
      );
      art.path(
        `M${x - 4} 118Q${x - 8} 110 ${x} 101Q${x + 8} 110 ${x + 4} 118Q${x} 122 ${x - 4} 118Z`,
        '#6b2413',
        '#a8431c',
        0.9,
      );
      art.path(`M${x - 1.6} 117Q${x - 3} 112 ${x} 107Q${x + 3} 112 ${x + 1.6} 117Z`, COAL);
    }
    art.box(0, 125, 64, 3, '#15111b');
  },
  /** Tiles, up to where a hand can reach, in the green that's supposed to keep people calm. */
  tiles(art) {
    blocks(art, ROWS, ['#4d4a50', '#575458', '#45434a', '#5d5a60'], '#17131f');
    art.box(0, 66, 64, 62, '#1c2622');
    for (let y = 70; y < 122; y += 8)
      for (let x = 0; x < 64; x += 8) {
        const color = ['#5c7a66', '#64846f', '#54705e', '#6d8c76'][Math.floor(art.random() * 4)];
        art.box(x + 0.5, y + 0.5, 7, 7, color);
        art.box(x + 0.8, y + 0.8, 6.2, 0.9, '#ffffff38');
      }
    art.box(0, 66, 64, 4, '#a87632');
    art.box(0, 66, 64, 1, '#f0c878');
    art.box(0, 122, 64, 6, '#2a2028');
    art.line('M18 82L23 90L20 97', '#22302a', 0.9);
    art.specks(200, '#00000038', 0.8, 64, 128);
  },
  /** For people who are important, and have been told so for some time. */
  velvet(art) {
    art.box(0, 0, 64, 128, '#4a0f22');
    for (let x = 0; x < 64; x += 8) {
      art.box(x, 0, 3, 128, '#5f1730');
      art.box(x + 3, 0, 1, 128, '#7c2440');
      art.box(x + 6.4, 0, 1.6, 128, '#2c0814');
    }
    for (const y of [20, 62])
      for (const x of [16, 48])
        art.path(
          `M${x} ${y - 9}L${x + 6} ${y}L${x} ${y + 9}L${x - 6} ${y}Z`,
          '#8a5a2a',
          '#e8c35a',
          0.9,
        );
    art.box(0, 92, 64, 36, '#2a1016');
    art.box(0, 90, 64, 3, '#a87632');
    art.box(0, 90, 64, 0.9, '#f0c878');
    for (const x of [4, 36]) art.path(`M${x} 98H${x + 24}V122H${x}Z`, '#3a161f', '#7a4a24', 1.2);
    art.specks(300, '#00000040', 0.9, 64, 128);
  },
  rock(art) {
    art.fade(0, 0, 64, 128, '#1d1424', '#3a2030');
    for (let stone = 0; stone < 40; stone++) {
      const [x, y] = [art.random() * 64, art.random() * 128];
      art.path(
        `M${x} ${y}l${6 + art.random() * 9} -5l7 6l-6 8l-11 1Z`,
        stone % 2 ? '#4a2a3c88' : '#54303a99',
        '#120b18',
        0.8,
      );
    }
    crack(art, 'M10 128L14 104L8 90L17 70L13 52');
    crack(art, 'M46 128L42 112L51 98');
  },
  step(art) {
    art.box(0, 0, 64, 128, '#4a4254');
    for (let y = 128; y > 0; y -= 7.04) {
      art.box(0, y - 7.04, 64, 1.5, '#c99a4c');
      art.box(0, y - 5.5, 64, 0.8, '#1d1826');
      art.box(0, y - 1, 64, 1, '#1d1826');
    }
  },
  desk(art) {
    art.fade(0, 0, 64, 128, '#4a1f1c', '#32120f');
    for (let x = 0; x < 64; x += 21.34) {
      art.path(`M${x + 2.4} 100h16.6v22h-16.6Z`, '#5e2822', '#1c0907', 1.2);
      art.path(`M${x + 5} 102.6h11.4v16.8h-11.4Z`, null, '#c99a4c', 0.8);
      art.oval(x + 10.7, 111, 2.6, 3.4, '#c99a4c', '#3a2410', 0.6);
    }
    art.box(0, 94, 64, 3.4, '#c99a4c');
    art.box(0, 94, 64, 0.9, '#ffe0a0');
    art.box(0, 123, 64, 5, '#1c0907');
  },
  column(art) {
    art.fade(0, 0, 64, 128, '#6d6478', '#5a5166');
    for (let x = 0; x < 64; x += 8) {
      art.box(x, 0, 2.4, 128, '#2b2536');
      art.box(x + 2.4, 0, 1, 128, '#8e8499');
    }
    art.box(0, 104, 64, 24, '#4a4254');
    art.box(0, 104, 64, 2.4, '#c99a4c');
    art.box(0, 119, 64, 9, '#2b2536');
    art.box(0, 119, 64, 1, '#8e8499');
  },
  /** The color was chosen by a committee. It's the only beige thing in Hell. */
  gate(art) {
    art.fade(0, 0, 64, 128, '#ecdcb0', '#cdb987');
    for (const x of [2, 34]) {
      art.path(`M${x} 6H${x + 28}V68H${x}ZM${x} 76H${x + 28}V120H${x}Z`, '#dccb9c', '#8f7d52', 1.5);
    }
    art.box(0, 0, 1, 128, '#6d5c3a');
    art.oval(29, 72, 1.8, 1.8, '#c99a4c', '#3a2410', 0.6);
    art.words('PULL', 47, 60, '#6d5c3a', 0.9);
  },
  door(art) {
    art.fade(0, 0, 64, 128, '#3b2a36', '#2a1d28');
    for (let x = 0; x < 64; x += 10.67) art.box(x, 40, 0.9, 88, '#150e15');
    for (const y of [50, 84, 116]) {
      art.box(0, y, 64, 5, '#8f6a34');
      art.box(0, y, 64, 1, '#e0b060');
      for (let x = 4; x < 64; x += 8) art.oval(x, y + 2.8, 1, 1, '#ffe0a0', '#3a2410', 0.4);
    }
    art.box(14, 62, 36, 14, '#e8dcc0');
    art.box(14, 62, 36, 0.8, '#ffffff');
    art.words('STAFF', 32, 65.4, '#7a1c18', 1.05);
    art.oval(56, 96, 2.8, 2.8, null, '#e0b060', 1.4);
  },
  broken(art) {
    blocks(art, ROWS, ['#3a3344', '#332d3c'], '#0d0a12');
  },
  drawers(art) {
    art.box(0, 0, 64, 128, '#1a1620');
    for (let row = 0; row < 8; row++) {
      for (let column = 0; column < 4; column++) {
        const [x, y] = [column * 16, row * 16];
        art.path(
          `M${x + 1} ${y + 1}h14v14h-14Z`,
          (row + column) % 3 ? '#453d50' : '#3c3546',
          '#0d0a12',
          0.7,
        );
        art.box(x + 1.4, y + 1.4, 13, 0.8, '#837793');
        art.box(x + 4, y + 4, 8, 3.6, '#e2cf9c');
        art.box(x + 5, y + 5.4, 5 - (column % 2), 0.7, '#4a3a2a');
        art.oval(x + 8, y + 11.4, 2.4, 1.1, null, '#d9a24a', 0.9);
      }
    }
  },
};

export const floors = {
  /** Polished, once a week, by the one with the mop. */
  slabs(art) {
    art.box(0, 0, 64, 64, '#120e18');
    for (const [x, y] of [
      [0, 0],
      [32, 32],
      [32, 0],
      [0, 32],
    ]) {
      const isDark = (x + y) % 64 === 0;
      art.box(x + 0.5, y + 0.5, 31, 31, isDark ? '#39323f' : '#5d5262');
      art.line(`M${x + 1} ${y + 31}V${y + 1}H${x + 31}`, isDark ? '#5b5163' : '#85788a', 0.7);
      for (let vein = 0; vein < 3; vein++) {
        const at = art.random() * 26 + 3;
        art.line(
          `M${x + at} ${y + 2}Q${x + 30 - at} ${y + 16} ${x + at * 0.7 + 4} ${y + 30}`,
          isDark ? '#4d4456' : '#6f6374',
          0.6,
        );
      }
    }
    art.path(
      'M32 27L37 32L32 37L27 32ZM0 -5L5 0L0 5L-5 0ZM64 -5L69 0L64 5L59 0ZM0 59L5 64L0 69L-5 64ZM64 59L69 64L64 69L59 64Z',
      '#b98a42',
      '#3a2410',
      0.6,
    );
  },
  lino(art) {
    for (let y = 0; y < 64; y += 16)
      for (let x = 0; x < 64; x += 16) {
        art.box(x, y, 16, 16, (x + y) % 32 ? '#6a7268' : '#3c4742');
        art.box(x, y, 16, 0.7, '#ffffff1c');
      }
    art.path('M6 40Q20 30 36 37T60 30', null, '#1a181c55', 2);
    art.specks(420, '#00000040', 0.9);
    art.specks(160, '#ffffff20', 0.8);
  },
  rug(art) {
    art.box(0, 0, 64, 64, '#6d1420');
    for (let x = 0; x < 64; x += 32)
      for (let y = 0; y < 64; y += 32) {
        art.path(
          `M${x + 16} ${y + 2}L${x + 30} ${y + 16}L${x + 16} ${y + 30}L${x + 2} ${y + 16}Z`,
          '#8a1c2a',
          '#c99a4c',
          1,
        );
        art.path(
          `M${x + 16} ${y + 9}Q${x + 23} ${y + 15} ${x + 19} ${y + 22}Q${x + 16} ${y + 25} ${x + 13} ${y + 22}Q${x + 9} ${y + 15} ${x + 16} ${y + 9}Z`,
          '#c99a4c',
        );
      }
    art.specks(500, '#3a081044', 0.8);
  },
  mat(art) {
    art.box(0, 0, 64, 64, '#2a2430');
    for (let y = 0; y < 64; y += 3.2) art.box(0, y, 64, 1.2, '#474050');
    art.words('WIPE', 32, 20, '#c99a4c', 2);
    art.words('HOOVES', 32, 38, '#c99a4c', 1.5);
  },
  stone(art) {
    art.box(0, 0, 64, 64, '#150d18');
    for (let y = 0; y < 64; y += 16)
      for (let x = -16; x < 64; x += 32)
        art.path(
          `M${x + (y % 32 ? 16 : 0) + 1} ${y + 1}h29v13h-29Z`,
          y % 32 ? '#4a3344' : '#523a4a',
          '#2a1a28',
          1,
        );
    crack(art, 'M0 47L18 44L30 50L47 46L64 47');
  },
  counter(art) {
    art.box(0, 0, 64, 64, '#6d2f26');
    for (let y = 0; y < 64; y += 4)
      art.line(`M0 ${y}Q32 ${y + 4 - art.random() * 8} 64 ${y}`, '#4a1c17', 0.9);
  },
  fire(art) {
    art.box(0, 0, 64, 64, '#ff7a20');
    for (let blob = 0; blob < 26; blob++) {
      const [x, y, size] = [art.random() * 64, art.random() * 64, 3 + art.random() * 7];
      const color = ['#ffc04a', '#8f2412', '#c93a10', '#5e1710'][blob % 4];
      for (const offX of [-64, 0, 64])
        for (const offY of [-64, 0, 64]) art.oval(x + offX, y + offY, size, size * 0.6, color);
    }
  },
};

export const ceilings = {
  vault(art) {
    art.box(0, 0, 64, 64, '#2b2536');
    art.box(6, 6, 52, 52, '#1a1622');
    art.path('M6 6H58L52 12H12ZM6 6V58L12 52V12Z', '#51485e');
    art.path('M58 58H6L12 52H52ZM58 58V6L52 12V52Z', '#15111b');
    art.oval(32, 32, 9, 9, '#2b2536', '#a87632', 1.4);
    art.oval(32, 32, 3, 3, '#a87632');
  },
  slats(art) {
    art.box(0, 0, 64, 64, '#1f1a28');
    for (let y = 0; y < 64; y += 16) {
      art.box(0, y, 64, 9, '#3b3346');
      art.box(0, y, 64, 1, '#6a5f78');
    }
  },
  /** Twice around, over the lake. It's a pleasant evening. It always is. */
  sky(art) {
    art.fade(0, 0, 256, 128, '#12081c', '#2c0e2c', '#7a1f28', '#ff8f3a');
    for (let star = 0; star < 90; star++)
      art.box(art.random() * 256, art.random() * 50, 0.8, 0.8, '#ffe0c088');
    for (let cloud = 0; cloud < 26; cloud++) {
      const [x, y] = [art.random() * 256, 34 + art.random() * 62];
      const [wide, tall] = [18 + art.random() * 24, 1.5 + art.random() * 4];
      for (const off of [0, -256, 256])
        art.oval(x + off, y, wide, tall, cloud % 2 ? '#ff9a4a3a' : '#1d0a2099');
    }
    for (const [color, base, rough] of [
      ['#5e1a28', 98, 21],
      ['#2a0e1c', 106, 13],
    ]) {
      let peak = `M0 128V${base}`;
      for (let x = 8; x <= 256; x += 8)
        peak += `L${x} ${x === 256 ? base : base - 6 + ((x * 7) % rough)}`;
      art.path(`${peak}V128Z`, color);
    }
    // The other eight circles, with their lights on.
    for (let tower = 0; tower < 11; tower++) {
      const [x, tall] = [12 + tower * 23, 9 + ((tower * 13) % 17)];
      art.path(`M${x} 112V${108 - tall}l2.4 -5l2.4 5V112Z`, '#1a0814');
      for (let floor = 0; floor < tall / 4; floor++)
        art.box(x + 1.7, 104 - floor * 4, 1.4, 1.4, '#ffb04a');
    }
  },
};

/** A sign from the print shop, taped to a wall that is ten thousand years old. */
export function sign(art, lines, width, height) {
  art.box(1, 1, width - 2, height - 2, '#e9dfc6');
  art.box(1, 1, width - 2, 2, '#fffaf0');
  for (const x of [0, width - 16]) art.box(x, 0, 16, 6, '#c9bb93');
  const longest = Math.max(...lines.map((line) => line.length));
  const size = Math.min(2.6, (width - 14) / (longest * 6));
  const tall = 11 * size;
  const top = (height - lines.length * tall) / 2 + size * 2;
  lines.forEach((line, at) =>
    art.words(line, width / 2, top + at * tall, at ? '#3a2a20' : '#8a1018', size),
  );
}
