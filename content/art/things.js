// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// What stands about, and what flies. 64 squares each way, on the lowest row.

const LINE = '#2a2430';

export const things = {
  coffee(art) {
    art.path('M20 34H44L41 63H23Z', '#fbf5e2', LINE, 1.4);
    art.path('M18 29H46V35H18Z', '#6b4a2c', LINE, 1.4);
    art.path('M21.6 43H42.4L41.4 54H22.6Z', '#c0563c');
    art.words('HELP', 32, 45, '#fff3d8', 0.8);
    art.line('M27 25Q23 20 27 15T27 6M36 25Q32 20 36 15T36 6', '#ffffff', 1.6);
  },
  labels(art) {
    art.oval(32, 47, 19, 15, '#fffdf2', LINE, 1.5);
    art.oval(32, 47, 8, 6.4, '#c79b62', LINE, 1.4);
    art.path('M46 56L60 59V63H40Z', '#fffdf2', LINE, 1.2);
    art.box(44, 58.6, 13, 2, '#3f76c4');
  },
  printer(art) {
    art.path('M10 36H54V62H10Z', '#e4dcc4', LINE, 1.6);
    art.path('M14 26H50L54 36H10Z', '#c9bf9f', LINE, 1.6);
    art.path('M18 44H46V52H18Z', '#4a4436', LINE, 1);
    art.path('M20 47H44V60H20Z', '#fffdf2', LINE, 1);
    art.box(20, 47, 24, 4, '#3f76c4');
    art.words('GAIL', 32, 52.4, '#2a2430', 0.8);
    art.oval(48.6, 40, 1.7, 1.7, '#6fd84a');
  },
  fern(art) {
    art.path('M22 46H42L39 63H25Z', '#c0563c', LINE, 1.2);
    art.box(20.6, 43, 22.8, 4.4, '#d97a5c');
    for (let leaf = 0; leaf < 13; leaf++) {
      const lean = (leaf - 6) / 6;
      const top = 8 + Math.abs(lean) * 18;
      const path = `M32 45Q${32 + lean * 10} ${top} ${32 + lean * 27} ${top + 10}`;
      art.line(path, '#2f6b34', 3.6);
      art.line(path, leaf % 2 ? '#5fae50' : '#4a9444', 2);
    }
  },
  cooler(art) {
    art.path('M22 30H42V63H22Z', '#efe8d4', LINE, 1.2);
    art.path('M23 28Q20 8 25 5H39Q44 8 41 28Z', '#9fd0ea', LINE, 1.2);
    art.path('M22.6 18Q32 21 41.4 18L41 28H23Z', '#6cb2dc');
    art.box(27, 36, 3, 4, '#d8322b');
    art.box(34, 36, 3, 4, '#3f76c4');
    art.box(25, 42, 14, 2, '#8a8270');
  },
  chair(art) {
    art.path('M17 34H47V38H17ZM19 38H22V63H19ZM42 38H45V63H42Z', '#5d6470', LINE, 1);
    art.path('M17 14H47V36H17Z', '#c0563c', LINE, 1.1);
  },
  /** What it burns is mostly correspondence. */
  brazier(art) {
    art.path('M31 40H33L40 63H36L32 46L28 63H24Z', '#3a3040', LINE, 1.2);
    art.path('M12 28H52Q50 42 32 43Q14 42 12 28Z', '#5a4c60', LINE, 1.4);
    art.box(11, 26, 42, 3.4, '#c99a4c');
    art.path(
      'M15 27Q12 14 21 9Q21 16 26 17Q25 6 34 0Q33 9 40 13Q43 10 42 6Q52 14 49 27Z',
      '#d8401a',
    );
    art.path('M20 27Q18 19 24 16Q27 21 30 17Q30 10 35 7Q35 14 40 18Q44 21 44 27Z', '#ff8a2a');
    art.path('M26 27Q25 22 29 20Q32 23 34 16Q39 21 38 27Z', '#ffd070');
  },
  /** The one kind of light in Hell that somebody had to requisition. */
  lamp(art) {
    art.path('M22 58H42V63H22Z', '#c99a4c', LINE, 1.2);
    art.path('M30.6 36H33.4V58H30.6Z', '#c99a4c', LINE, 0.8);
    art.path('M10 36Q14 20 32 20T54 36Z', '#2f8a56', LINE, 1.4);
    art.path('M13 36H51V39H13Z', '#ffe9a0');
    art.line('M18 31Q22 24 32 23.4', '#8fe0ae', 1.6);
  },
  nail(art) {
    art.path('M28 26H36V34H28Z', '#f4f7fb', LINE, 1.4);
    art.path('M20 16H44V24H20Z', '#d5dae1', LINE, 1.6);
    art.path('M29 34H35L32 52Z', '#aeb6c2', LINE, 1.4);
  },
  estimate(art) {
    art.path('M8 14H56V52H8Z', '#fffdf2', '#8a1c22', 2.4);
    art.words('ESTIMATE', 32, 18, '#8a1c22', 0.9);
    art.line('M13 30H36M13 36H32', '#8a93a0', 1.6);
    art.words('$$$', 44, 36, '#2a2430', 1.2);
  },
  bell(art) {
    art.path('M12 56H52V62H12Z', '#6b4a2c', LINE, 1.4);
    art.path('M15 55Q16 30 32 30T49 55Z', '#e8c35a', LINE, 1.5);
    art.oval(32, 27, 4, 3.4, '#c9ced6', LINE, 1.2);
    art.line('M21 48Q23 37 30 35', '#fff3cf', 2);
  },
  shredder(art) {
    art.path('M12 32H52L56 63H8Z', '#4a4a5c', LINE, 1.6);
    art.path('M14 28H50L52 34H12Z', '#6e6e84', LINE, 1.4);
    art.path('M18 30H46V32H18Z', '#0a0510');
    for (let strip = 0; strip < 7; strip++)
      art.line(`M${20 + strip * 4} 29V${20 + (strip % 3) * 2}`, '#fffdf2', 2.4);
    art.path('M18 40H46V50H18Z', '#1c1420', '#8e96a3', 1.2);
    art.words('SECRET', 32, 42, '#ff5a3a', 0.7);
  },
  rope(art) {
    art.path('M18 60H46V63H18Z', '#8a6430', LINE, 1.2);
    art.path('M29 26H35V60H29Z', '#e8c35a', LINE, 1.3);
    art.oval(32, 23, 5, 5, '#ffe0a0', LINE, 1.3);
    art.line('M33 30Q56 34 52 48T36 54', '#5e0f18', 6);
    art.line('M33 30Q56 34 52 48T36 54', '#d8404c', 3.8);
  },
  tube(art) {
    art.within({ x: 32, y: 48, turn: 1.35 }, () => {
      art.path('M-8 -26H8V24H-8Z', '#c99a4c', LINE, 1.6);
      art.line('M-4 -24V22', '#ffe9b0', 3);
      art.path('M-10 -28H10V-20H-10ZM-10 8H10V14H-10Z', '#e8c35a', LINE, 1.3);
    });
  },
  extinguisher(art) {
    art.path('M22 63V32Q22 24 32 24T42 32V63Z', '#c8202c', LINE, 1.5);
    art.line('M26 34V60', '#ff7a6a', 3);
    art.path('M28 16H37V24H28Z', '#5d6470', LINE, 1.2);
    art.line('M28 19Q16 20 17 36', LINE, 3.4);
    art.path('M26 40H38V52H26Z', '#fffdf2', LINE, 0.9);
  },
  buffer(art) {
    art.line('M46 8L36 38', LINE, 6);
    art.line('M46 8L36 38', '#8e96a3', 3.6);
    art.line('M40 8H54', '#2a2430', 5);
    art.path('M12 52Q12 36 32 36T52 52Z', '#e8b83a', LINE, 1.6);
    art.path('M8 52H56V56H8Z', '#5d6470', LINE, 1.2);
    art.box(11, 56, 42, 7, '#a01f2c');
  },
  terms(art) {
    art.path('M12 34H52V62H12Z', '#f6eedd', LINE, 1.4);
    for (let row = 0; row < 5; row++)
      art.line(`M17 ${42 + row * 4}H${46 - row * 2}`, '#8a8270', 1.4);
    art.oval(32, 34, 21, 7, '#e6dabc', LINE, 1.4);
    art.oval(32, 34, 9, 3, '#f6eedd', '#a8976c', 1);
    for (const x of [6, 58]) art.line(`M${x} 26L${x < 32 ? x + 5 : x - 5} 30`, '#ffe07a', 2.4);
    art.line('M32 14V22', '#ffe07a', 2.4);
  },
  code(art) {
    art.path('M10 48H54V63H10Z', '#6b4a2c', LINE, 1.5);
    art.path('M12 48Q12 38 32 40T52 48Z', '#a01f48', LINE, 1.3);
    art.oval(32, 40, 10, 3.6, '#e8c35a', LINE, 1.2);
    art.oval(32, 37, 5, 3.2, '#ff4a36', LINE, 1.1);
    art.path('M14 46Q12 12 32 12T50 46Z', '#bfe6ff30', '#dff4ff', 1.5);
    art.words('IN CASE', 32, 52, '#ffe0a0', 0.72);
  },
  paper(art) {
    art.path('M8 40H56V62H8Z', '#c79b62', LINE, 1.6);
    art.path('M11 34H53V42H11Z', '#fffdf2', LINE, 1.2);
    art.line('M13 37H51M13 39.6H51', '#c8c0a8', 1);
    art.path('M20 46H44V56H20Z', '#d8322b');
    art.words('PAPER', 32, 48.4, '#fff3d8', 0.62);
  },
  mail(art) {
    for (const [x, y] of [
      [14, 44],
      [26, 40],
      [38, 44],
    ]) {
      art.path(
        `M${x} ${y + 4}Q${x} ${y} ${x + 6} ${y}T${x + 12} ${y + 4}V62H${x}Z`,
        '#c99a4c',
        LINE,
        1.3,
      );
      art.box(x + 2, y + 8, 8, 6, '#d8322b');
    }
  },
  foam(art) {
    art.path('M20 34H44V62H20Z', '#3f76c4', LINE, 1.5);
    art.path('M26 26H38V34H26Z', '#d5dae1', LINE, 1.2);
    art.words('FOAM', 32, 44, '#ffffff', 0.86);
  },
  charge(art) {
    art.path('M14 34H50V62H14Z', '#2a2a3a', LINE, 1.6);
    art.path('M18 28H26V34H18ZM38 28H46V34H38Z', '#c99a4c', LINE, 1.1);
    art.path('M34 36L24 50H31L28 60L40 46H33Z', '#ffe05a');
  },
  /** Something for a rope to hold on to. */
  post(art) {
    art.path('M18 58H46V63H18Z', '#8a6430', LINE, 1.4);
    art.path('M28 20H36V58H28Z', '#e8c35a', LINE, 1.4);
    art.line('M30.4 22V56', '#fff3cf', 1.8);
    art.oval(32, 14, 8, 8, '#ffd84a', LINE, 1.5);
    art.oval(29.4, 11.4, 2.4, 2, '#fffbe0');
    art.oval(32, 30, 7.4, 3, null, LINE, 3.6);
    art.oval(32, 30, 7.4, 3, null, '#ffd84a', 2);
  },
  canister(art) {
    art.path('M16 24Q16 16 32 16T48 24V48Q48 56 32 56T16 48Z', '#c99a4c', LINE, 2);
    art.path('M16 30H48V42H16Z', '#d8322b', LINE, 1.4);
    art.line('M21 22V50', '#ffe9b0', 3);
    art.words('!', 32, 32, '#fff3d8', 1.2);
  },
  boom(art) {
    art.oval(32, 34, 30, 28, '#e0481a');
    for (let lump = 0; lump < 9; lump++)
      art.oval(
        32 + Math.cos(lump * 0.7) * 23,
        34 + Math.sin(lump * 0.7) * 21,
        8,
        8,
        lump % 2 ? '#ff7a22' : '#c8381a',
      );
    art.oval(32, 35, 21, 19, '#ffa02a');
    art.oval(32, 36, 12, 11, '#fff0a8');
  },
  violation(art) {
    art.path('M6 10H58V56H6Z', '#ffd84a', '#5a3a08', 2.6);
    art.path('M10 14H54V26H10Z', '#c8202c');
    art.words('NO', 32, 16, '#ffffff', 1.1);
    art.path('M20 32L44 50M44 32L20 50', null, '#c8202c', 5);
  },
  /** It's blank. Nobody has ever needed it. */
  form(art) {
    for (const [x, y] of [
      [8, 22],
      [56, 22],
      [32, 8],
    ])
      art.line(`M${x} ${y}L${x + (32 - x) * 0.18} ${y + 4}`, '#ffe07a', 2.4);
    art.within({ x: 32, y: 40, turn: 0.08 }, () => {
      art.path('M-15 -23H15V23H-15Z', '#fffdf2', LINE, 1.6);
      art.box(-15, -23, 30, 7, '#8a1c22');
      art.words('FORM', 0, -21.6, '#fffdf2', 0.8);
      for (const y of [-10, -3, 4, 11]) {
        art.path(`M-11 ${y}h4v4h-4Z`, null, LINE, 1);
        art.line(`M-4 ${y + 2}H11`, '#c8c0b0', 1.2);
      }
    });
  },
  cake(art) {
    art.path('M8 50H56V62H8Z', '#8e96a3', LINE, 1.4);
    art.path('M12 32H52V52H12Z', '#f6e8dc', LINE, 1.6);
    art.box(12, 40, 40, 4, '#c8202c');
    art.path('M12 32Q15 40 18 33Q22 41 26 33Q30 41 34 33Q38 41 42 33Q46 41 52 32Z', '#ff9ab0');
    for (const x of [20, 32, 44]) {
      art.box(x - 1, 22, 2.4, 10, '#fffdf2');
      art.path(`M${x - 2} 22Q${x} 12 ${x + 2} 22Z`, '#ffb03b');
    }
    art.words('EXT', 32, 45, '#8a1c22', 0.7);
  },
  /** Something with horns, who's at lunch, and will be until it's over. */
  diner(art) {
    art.path('M17 24H47V56H17Z', '#6b1a24', LINE, 1.2);
    art.path('M20 42Q20 30 32 30T44 42V58H20Z', '#4a6a8a', LINE, 1.4);
    art.path('M25 18Q22 8 26 5Q28 11 30 13M39 18Q42 8 38 5Q36 11 34 13', '#f0dcb0', LINE, 1.4);
    art.oval(32, 21, 9, 9, '#c8323a', LINE, 1.5);
    art.path('M24 14L31 0L39 13Q32 10 24 14Z', '#e8c35a', LINE, 1.2);
    for (const x of [28.6, 35.4]) art.oval(x, 20, 1.8, 2, '#fffbe0', LINE, 0.8);
    art.path('M27 25Q32 30 37 25Z', '#fffdf2', LINE, 0.9);
    art.path('M6 48H58V54H6ZM10 54H14V63H10ZM50 54H54V63H50Z', '#fffdf2', LINE, 1.2);
    art.oval(24, 47, 6, 2.4, '#d5dae1', LINE, 0.8);
    art.path('M20 46Q24 40 28 46Z', '#c98a4a', LINE, 0.8);
    art.path('M42 48V41H47V48Z', '#ffcf5a', LINE, 0.9);
  },
  /** JUDGMENT is on the side of it, and DAY, and there's a gap. */
  truck(art) {
    art.path('M4 14H42V52H4Z', '#fffdf2', LINE, 1.6);
    art.path('M42 26H54L61 38V52H42Z', '#6a9c48', LINE, 1.6);
    art.path('M46 29H53L58 38H46Z', '#bfe6ff', LINE, 1.1);
    art.words('DALE', 23, 20, '#8a1c22', 1.1);
    art.words('AND CREW', 23, 31, '#2a2430', 0.62);
    art.words('EST. 9 AM', 23, 38, '#2a2430', 0.56);
    art.box(4, 44, 38, 3, '#e2b23c');
    for (const x of [14, 34, 51]) {
      art.oval(x, 54, 7, 7, '#2a2430', LINE, 1.2);
      art.oval(x, 54, 3, 3, '#aeb6c2');
    }
    art.line('M6 10H46M6 13H46', '#c79b62', 2);
  },
  /** The word itself, folded over the back of a chair, with the brackets. */
  word(art) {
    for (const [x, y] of [
      [4, 16],
      [60, 16],
      [32, 4],
    ])
      art.line(`M${x} ${y}L${x + (32 - x) * 0.2} ${y + 5}`, '#ffe07a', 2.4);
    art.path('M2 26Q17 22 32 26T62 26V46Q47 42 32 46T2 46Z', '#8a1c22', LINE, 1.6);
    art.path('M4 28.6Q17 25 32 28.6T60 28.6', null, '#e8c35a', 1.2);
    art.words('(OBSERVED)', 32, 32, '#ffe9b0', 0.92);
    for (const x of [6, 58]) art.line(`M${x} 46V58`, '#e8c35a', 1.8);
  },
  note(art) {
    art.oval(20, 48, 11, 8.6, '#fff0b0', '#8a5a18', 2.4);
    art.path('M27 47V12H31V47Z', '#fff0b0', '#8a5a18', 1.6);
    art.path('M29 12Q46 14 50 32Q42 22 30 24Z', '#fff0b0', '#8a5a18', 1.8);
  },
  blade(art) {
    art.within({ x: 32, y: 32, turn: 1.2 }, () => {
      art.path('M-5 14L-4 -22L0 -30L4 -22L5 14Z', '#dfe8f4', LINE, 2);
      art.line('M-1 12V-22', '#ffffff', 2);
      art.path('M-13 14H13V19H-13Z', '#e8b83a', LINE, 1.6);
      art.path('M-3 19H3V29H-3Z', '#7a1c2a', LINE, 1.4);
    });
  },
  /** In case of doubt, he brackets it. */
  bracket(art) {
    art.words('(', 20, 14, '#8a5a18', 6);
    art.words(')', 44, 14, '#8a5a18', 6);
    art.words('(', 20, 13, '#fff0b0', 5.4);
    art.words(')', 44, 13, '#fff0b0', 5.4);
  },
  sheet(art) {
    art.path('M6 10L50 6L58 54L12 60Z', '#d8d2c4', LINE, 2);
  },
  /** The only way down. The sign has always been lit. */
  lift(art) {
    art.path('M10 14H54V63H10Z', '#3a3440', LINE, 1.6);
    art.path('M14 18H31V63H14ZM33 18H50V63H33Z', '#8e96a3', LINE, 1.2);
    for (const x of [18, 22, 26, 37, 41, 45]) art.line(`M${x} 21V60`, '#5d6470', 1.2);
    art.path('M12 16H52', null, '#e8c35a', 1.6);
    art.path('M8 2H56V14H8Z', '#120c16', '#e8c35a', 1.4);
    art.words('ELEVATOR', 32, 5.4, '#7dff8a', 0.95);
    art.path('M27 52H37L32 59Z', '#ff8a2a', LINE, 1);
  },
  /** On the floor, or on its way there. */
  flame(art) {
    art.path(
      'M12 62Q2 44 16 32Q17 41 23 42Q17 22 34 4Q33 20 43 27Q48 32 47 40Q53 38 53 30Q64 48 52 62Z',
      '#e0481a',
    );
    art.path('M18 62Q12 48 23 42Q26 48 30 46Q26 32 36 22Q37 34 44 41Q50 52 46 62Z', '#ff8a22');
    art.path('M25 62Q22 53 32 44Q42 53 39 62Z', '#ffe08a');
  },
  /** It stops one of anything. */
  hardcover(art) {
    for (const [x, y] of [
      [6, 20],
      [58, 20],
      [32, 6],
    ])
      art.line(`M${x} ${y}L${x + (32 - x) * 0.2} ${y + 5}`, '#ffe07a', 2.4);
    art.path('M12 18L50 14L54 18V58L16 62L12 58Z', '#2a0a12', LINE, 1.6);
    art.path('M50 16L54 19V57L50 55Z', '#f0e4c4', LINE, 0.8);
    art.path('M12 18L50 14V54L12 58Z', '#8a1c22', LINE, 1.6);
    art.path('M15 21L47 17.6V51L15 54.6Z', null, '#e8c35a', 1.2);
    art.words('HUMANS &', 31, 22, '#ffe0a0', 0.62);
    art.words('TAX', 31, 29, '#ffe0a0', 0.9);
    art.words('EVASION', 31, 37, '#ffe0a0', 0.66);
    art.path('M26 48L31 43L36 48Z', '#ff8a2a');
  },
  /** Over Dale, so that nobody goes on shooting at him. */
  lunch(art) {
    art.path('M4 18H60V46H4Z', '#fffdf2', LINE, 2);
    art.path('M4 18H60V25H4Z', '#3f9a4a');
    art.words('AT LUNCH', 32, 31, '#1c1420', 0.95);
    art.path('M28 46H36L32 54Z', '#fffdf2', LINE, 1.4);
  },
  /** Around somebody's head. */
  dizzy(art) {
    for (let star = 0; star < 5; star++) {
      const [x, y] = [32 + Math.cos(star * 1.257) * 22, 34 + Math.sin(star * 1.257) * 9];
      art.path(
        `M${x} ${y - 7}L${x + 2} ${y - 2}H${x + 7}L${x + 3} ${y + 1}L${x + 4.6} ${y + 6}L${x} ${y + 3}L${x - 4.6} ${y + 6}L${x - 3} ${y + 1}L${x - 7} ${y - 2}H${x - 2}Z`,
        '#ffe05a',
        '#5a3a08',
        1.2,
      );
    }
  },
};

/** NOW SERVING. `number` is the one that was called here, or 0 if nobody has been. */
export function caller(art, number) {
  art.path('M22 60H42V63H22Z', '#5d6470', LINE, 1.3);
  art.path('M29 34H35V60H29Z', '#8e96a3', LINE, 1.3);
  art.path('M6 4H58V36H6Z', '#2a2430', LINE, 2);
  art.path('M8.4 6.4H55.6V33.6H8.4Z', '#120c16', '#c99a4c', 1.4);
  art.words('NOW SERVING', 32, 9, '#fff3d8', 0.7);
  art.words(number ? String(number) : '--', 32, 17, number ? '#7dff8a' : '#ff5a3a', 2);
  art.path('M24 40H40V48H24Z', '#d8322b', LINE, 1.2);
  art.words('TAKE', 32, 42, '#fff3d8', 0.6);
}

/**
 * What else there is to walk up to. Each is drawn before and after, and says which it is without
 * anybody having to tell its colors apart.
 */
const goals = {
  lever(art, isDone) {
    art.path('M14 40H50V63H14Z', '#5d6470', LINE, 1.6);
    art.path('M18 46H46V58H18Z', '#fffdf2', LINE, 1);
    art.words(isDone ? 'OPEN' : 'SHUT', 32, 49, isDone ? '#2f7a3a' : '#a01f2c', 0.9);
    art.within({ x: 32, y: 41, turn: isDone ? 0.85 : -0.85 }, () => {
      art.path('M-2.6 0V-28H2.6V0Z', '#aeb6c2', LINE, 1.4);
      art.oval(0, -30, 6, 6, isDone ? '#6fd84a' : '#d8322b', LINE, 1.5);
    });
    art.oval(32, 41, 6, 4, '#2a2430');
  },
  book(art, isDone) {
    art.path('M26 34H38L42 63H22Z', '#6b4a2c', LINE, 1.5);
    art.path('M6 24L32 30L58 24V36L32 42L6 36Z', '#8a1c22', LINE, 1.6);
    art.path('M9 20Q22 18 32 26Q42 18 55 20V32Q42 30 32 38Q22 30 9 32Z', '#fffdf2', LINE, 1.3);
    art.line('M32 26V38', LINE, 1);
    art.line('M13 24Q21 23 28 28M13 28Q21 27 28 32', '#c8c0b0', 1.2);
    if (isDone) art.line('M36 31Q39 24 41 28T45 25T49 28T53 24', '#3f4ac4', 1.8);
    else art.words('X', 38, 26, '#a01f2c', 0.8);
    art.path('M8 8H56V17H8Z', '#e9dfc6', LINE, 1.1);
    art.words(isDone ? 'THANK YOU' : 'SIGN HERE', 32, 10, '#8a1018', 0.72);
  },
  crate(art, isDone) {
    art.path('M8 30H56V63H8Z', '#b98a52', LINE, 1.8);
    art.path('M8 30H56V36H8Z', '#8a5a2c', LINE, 1);
    art.line('M20 36V63M44 36V63', '#8a5a2c', 2);
    art.path('M22 42H42V55H22Z', '#fffdf2', LINE, 1);
    art.words('HOLY', 32, 44, '#8a1c22', 0.7);
    if (isDone) {
      art.path('M6 30L14 8L60 14L56 30Z', '#1c1420', LINE, 1.4);
      art.within({ x: 8, y: 29, turn: -0.9 }, () =>
        art.path('M0 -4H46V2H0Z', '#b98a52', LINE, 1.5),
      );
      for (const x of [22, 32, 42])
        art.path(`M${x - 5} 30Q${x} 18 ${x + 5} 30Z`, '#fffdf2', LINE, 0.9);
    } else {
      art.path('M27 26H37V35H27Z', '#e8c35a', LINE, 1.2);
      art.oval(32, 26, 4, 5, null, LINE, 2.6);
    }
  },
  ledger(art, isDone) {
    art.path('M12 38H52V63H12Z', '#4a2f1a', LINE, 1.6);
    art.path('M9 32H55V39H9Z', '#8a5a2c', LINE, 1.4);
    art.within({ x: 32, y: 24, turn: -0.05 }, () => {
      art.path('M-20 -13H20V9H-20Z', '#fffdf2', LINE, 1.4);
      art.words('SWORDS', 0, -11, '#8a1018', 0.8);
      art.words(isDone ? 'IN' : 'OUT', 0, -3, isDone ? '#2f7a3a' : '#a01f2c', 1.3);
    });
    art.line('M52 30L60 14', LINE, 4);
    art.line('M52 30L60 14', '#e8c35a', 2.4);
  },
  spool(art, isDone) {
    art.path('M16 48H48V63H16Z', '#5a3820', LINE, 1.6);
    art.path('M20 52H44V59H20Z', '#8a5a2c', LINE, 1);
    if (isDone) {
      art.words('TAKEN', 32, 53, '#ffe0a0', 0.66);
      return;
    }
    art.path('M20 18H44V23H20ZM20 41H44V46H20Z', '#e8c35a', LINE, 1.4);
    art.path('M23 23H41V41H23Z', '#c8202c', LINE, 1.2);
    for (let turn = 0; turn < 5; turn++)
      art.line(`M23 ${26 + turn * 3.4}L41 ${25 + turn * 3.4}`, '#ff8a7a', 1);
    art.line('M46 6L30 34', LINE, 3.4);
    art.line('M46 6L30 34', '#f4f7fb', 2);
  },
  bell(art, isDone) {
    art.path('M28 30H36V63H28Z', '#c99a4c', LINE, 1.4);
    art.path('M18 59H46V63H18Z', '#8a6430', LINE, 1.3);
    art.path('M14 30Q15 8 32 8T50 30L54 34H10Z', isDone ? '#8a7a5a' : '#ffd84a', LINE, 1.7);
    art.oval(32, 36, 4, 3.4, '#8a5a18', LINE, 1.1);
    if (isDone) {
      art.path('M12 18H52V28H12Z', '#fffdf2', LINE, 1.1);
      art.words('QUIET', 32, 20, '#8a1018', 0.86);
    } else art.line('M20 26Q21 14 30 12', '#fff8d8', 2.4);
  },
  /** One end of a seam, before and after. */
  stitch(art, isDone) {
    art.path('M30 20H34V63H30Z', '#8a6430', LINE, 1.2);
    art.path('M22 60H42V63H22Z', '#8a6430', LINE, 1.2);
    art.path('M4 8H60V34H4Z', '#8a1c22', LINE, 1.6);
    art.path('M6.4 10.4H57.6V31.6H6.4Z', null, '#e8c35a', 1);
    if (isDone)
      for (let x = 10; x < 56; x += 7)
        art.line(`M${x} 17L${x + 4} 25M${x + 4} 17L${x} 25`, '#ffe9b0', 2);
    else {
      art.line('M9 21H55', '#ffe9b066', 1.2);
      art.line('M44 6L32 24', '#f4f7fb', 2.4);
    }
  },
  /** For making a form there has never been. */
  press(art, isDone) {
    art.path('M10 44H54V63H10Z', '#4a4a5c', LINE, 1.6);
    art.path('M14 38H50V45H14Z', '#8e96a3', LINE, 1.3);
    art.path('M18 32H46V39H18Z', '#fffdf2', LINE, 1.1);
    art.path('M28 8H36V28H28Z', '#aeb6c2', LINE, 1.3);
    art.path(isDone ? 'M18 26H46V33H18Z' : 'M18 16H46V23H18Z', '#d8322b', LINE, 1.4);
    art.path('M20 4H44V9H20Z', '#2a2430', LINE, 1.1);
    art.words(isDone ? 'DONE' : 'READY', 32, 50, isDone ? '#7dff8a' : '#ffb03b', 0.8);
  },
};
export function goal(art, look, isDone) {
  goals[look](art, isDone);
}

const ROMAN = [
  '',
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
  'VII',
  'VIII',
  'IX',
  'X',
  'XI',
  'XII',
  'XIII',
  'XIV',
];

/** One volume of the Tax Code, on its end. Number 0 is the index, and it's thicker. */
export function volume(art, number) {
  art.path('M8 4H50L58 9V63H8Z', '#2a0a12', '#0d0408', 1.6);
  art.path('M50 6L57 10V60L50 62Z', '#f0e4c4', '#0d0408', 1);
  for (let page = 0; page < 5; page++) art.line(`M${51.4 + page * 1.2} 8V61`, '#b8a878', 0.6);
  art.path('M8 4H50V63H8Z', number ? '#7a1420' : '#1f3a6b', '#0d0408', 1.6);
  for (const y of [9, 17, 50, 57]) art.box(8, y, 42, 2, '#e8c35a');
  art.box(9, 5, 2.4, 57, '#ffffff30');
  if (number) {
    art.words('THE CODE', 29, 23, '#ffe0a0', 0.7);
    art.words(ROMAN[number], 29, 34, '#ffe0a0', number === 8 || number === 13 ? 1.2 : 1.6);
  } else art.words('INDEX', 29, 32, '#ffe0a0', 1.1);
}
