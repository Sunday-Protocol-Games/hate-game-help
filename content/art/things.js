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
};
