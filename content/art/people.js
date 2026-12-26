// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// Dale and his crew. Each is 64 squares each way, and stands on its lowest row.
//
// The poses: `stand`, `left` and `right` (a step with each foot), `reach` (about to do something),
// `flinch`, `down`, `sit`, and `back`, `backLeft` and `backRight` from behind. Somebody whom Heaven has
// put back together is `wrong`: an arm is where a leg goes, and the helmet is on sideways.
//
// None of them is human. They're hollow, and as white as plaster, and Heaven makes them by the dozen.

const LINE = '#2a2430';
const PLASTER = '#d9d3cd';
const SHADE = '#a59d9c';

const LOOKS = {
  dale: {
    armor: '#6a9c48',
    dark: '#3f6a34',
    trim: '#e2b23c',
    vest: '#f2e234',
    stripe: '#c3ccd2',
    visor: '#f0a52c',
    wide: 1.12,
    halo: ['#e0481a', '#ffd070'], // Heaven's own is fire
  },
  hauler: {
    armor: '#ff8a2a',
    dark: '#c25a10',
    trim: '#ffe066',
    vest: '#ff8a2a',
    stripe: '#fff3b0',
    visor: '#3b4a5c',
    wide: 1.06,
    hat: '#ffd23c',
  },
  nailer: {
    armor: '#4f86c6',
    dark: '#2f5c94',
    trim: '#dfe7ef',
    vest: '#ff8a2a',
    stripe: '#fff3b0',
    visor: '#3b4a5c',
    wide: 0.86,
    hat: '#f4f4f4',
  },
};

function limb(art, path, color, width) {
  art.line(path, LINE, width + 1.8);
  art.line(path, color, width);
}

function leg(art, side, lift, look, wrong) {
  const x = 32 + side * 6.5;
  if (wrong && side < 0) {
    limb(art, `M${x} 41L${x - 2} 55`, PLASTER, 5);
    art.oval(x - 2, 58, 4, 3.4, PLASTER, LINE, 1);
    return;
  }
  limb(art, `M${x} 41L${x + side} ${54 + lift}`, look.dark, 7);
  art.path(
    `M${x - 5} ${52 + lift}H${x + 5}V${57 + lift}L${x + 5 + side} ${62 + lift}H${x - 6 + side}Z`,
    look.armor,
    LINE,
    1,
  );
  art.box(x - 4, 55 + lift, 8, 1.4, look.trim);
}

function arm(art, side, hand, look, wrong) {
  const [x, y] = [32 + side * 12, 25];
  if (wrong && side > 0) {
    limb(art, `M${x} ${y}L${x + 5} ${y + 13}`, look.dark, 6);
    art.path(`M${x} ${y + 12}h10v5l3 4h-12Z`, look.armor, LINE, 1);
    return;
  }
  const elbow = [x + side * 4, (y + hand[1]) / 2 + 3];
  limb(art, `M${x} ${y}Q${elbow[0]} ${elbow[1]} ${hand[0]} ${hand[1]}`, PLASTER, 5.6);
  art.line(`M${x + side} ${y + 3}Q${elbow[0] - 1} ${elbow[1]} ${hand[0]} ${hand[1]}`, SHADE, 1);
  art.oval(hand[0], hand[1], 3.4, 3.2, look.dark, LINE, 0.9);
  art.path(
    `M${x - 6} ${y - 1}Q${x - 5} ${y - 8} ${x + side} ${y - 7.5}Q${x + 6} ${y - 7} ${x + 6} ${y + 1}Q${x} ${y + 4} ${x - 6} ${y - 1}Z`,
    look.armor,
    LINE,
    1,
  );
  art.line(`M${x - 4} ${y - 1}Q${x} ${y + 1.6} ${x + 4} ${y}`, look.trim, 1.2);
}

function body(art, kind, look, isBack) {
  art.path('M20 21Q32 16 44 21L42 38Q32 43 22 38Z', look.armor, LINE, 1.1);
  art.path('M21 21L28 19.6L29.5 39.6L22 38ZM43 21L36 19.6L34.5 39.6L42 38Z', look.vest, LINE, 0.7);
  if (isBack) art.path('M21 21Q32 17 43 21L42 38Q32 42 22 38Z', look.vest, LINE, 0.8);
  art.line('M21.6 31H42.4', look.stripe, 2.2);
  art.path('M21.5 37.5Q32 42 42.5 37.5V42Q32 46 21.5 42Z', '#7a4a26', LINE, 0.9);
  if (isBack) {
    if (kind === 'dale') art.words('DALE?', 32, 25, '#2a2430', 0.5);
    return;
  }
  art.box(30, 39.6, 4, 3.6, look.trim);
  art.path('M24 41v7h3v-7M38 41l1 8l2.4 -.4l-.6 -8', '#cfd5da', LINE, 0.7);
  if (kind === 'dale') {
    art.line('M29 20L32 30L35 20', '#4f86c6', 1);
    art.path('M29.6 29.4H34.4V35H29.6Z', '#fffdf2', LINE, 0.6);
  }
}

function halo(art, y, bent, look = {}) {
  art.line(`M37 ${y + 7}L38 ${y + 1}`, '#8e96a3', 1.4);
  const [edge, middle] = look.halo ?? ['#8a6220', '#ffd84a'];
  art.within({ x: 32, y, turn: bent }, () => {
    if (look.halo)
      for (let flame = 0; flame < 9; flame++) {
        const x = -9 + flame * 2.25;
        const tall = 2.6 + ((flame * 5) % 4);
        art.path(
          `M${x - 1.8} 0.6Q${x - 1} ${-tall * 0.5} ${x + 0.8} ${-tall}Q${x + 0.6} ${-tall * 0.4} ${x + 1.8} 0.6Z`,
          flame % 2 ? '#ff8a2a' : '#f0601c',
        );
      }
    art.oval(0, 0, 9, 2.6, null, edge, 3.2);
    art.oval(0, 0, 9, 2.6, null, middle, 1.9);
  });
}

function head(art, kind, look, { isBack, flinch, wrong }) {
  const turn = wrong ? 1.35 : flinch ? -0.22 : 0;
  art.within({ x: 32, y: 13, turn }, () => {
    if (kind === 'dale') {
      art.path('M-8 6V-2Q-8 -9.5 0 -9.5T8 -2V6Q0 10 -8 6Z', look.armor, LINE, 1.1);
      art.path('M-1.4 -9.4H1.4V-4H-1.4Z', look.trim);
      if (!isBack) {
        art.path('M-6.4 -3.4H6.4L5.4 2.6H-5.4Z', look.visor, LINE, 1);
        art.line('M-4.6 -1.8H-0.6', '#fff3cf', 1.2);
        for (const x of [-3, 0, 3]) art.box(x - 0.6, 4.2, 1.2, 2.6, look.dark);
      } else art.line('M-5 3H5M-5 0H5', look.dark, 1);
      return;
    }
    art.path('M-6.6 6V-2H6.6V6Q0 9.6 -6.6 6Z', PLASTER, LINE, 1);
    if (!isBack) {
      art.path('M-6 -1.4H6V3H-6Z', look.visor, LINE, 0.9);
      art.line('M-4.4 0H-1', '#aebccd', 1.1);
      if (flinch) art.oval(0, 5.6, 1.7, 1.4, LINE);
      else art.line('M-2.4 5.6H2.4', LINE, 1);
    }
    art.path('M-7.4 -1.6Q-7.4 -9 0 -9T7.4 -1.6Z', look.hat, LINE, 1);
    art.path('M-9 -2.4H9V-0.6H-9Z', look.hat, LINE, 0.8);
    art.box(-1.2, -8.8, 2.4, 6, '#ffffff66');
  });
}

/** Far too much of it. It's connected to a small compressor, and says TRADE USE ONLY. */
function gun(art, kind, x, y, up) {
  art.within({ x, y, turn: up ? -0.12 : 0.34 }, () => {
    if (kind === 'dale') {
      art.path('M-17 -5H9V6H-17Z', '#8e96a3', LINE, 1.1);
      art.path('M-17 -5H9V-2.6H-17Z', '#c9ced6');
      for (const row of [-3.4, 0.6, 4.4])
        art.path(`M-25 ${row - 1.4}H-17V${row + 1.4}H-25Z`, '#5d6470', LINE, 0.8);
      art.path('M-12 6H-3V14H-12Z', '#e2b23c', LINE, 1);
      art.path('M9 -4L17 -2V4L9 5Z', '#5d6470', LINE, 1);
      art.oval(-5, 0.6, 3, 3, '#d8322b', LINE, 0.8);
      art.path('M-9 -9H2V-5H-9Z', '#5d6470', LINE, 0.8);
    } else {
      art.path('M-9 -3.6H5V1.6H-9Z', '#ffd23c', LINE, 1);
      art.path('M-12 -2H-9V0.6H-12Z', '#5d6470', LINE, 0.7);
      art.path('M-6 1.6H-2.4L-1 9H-5Z', '#5d6470', LINE, 0.8);
      art.path('M1 1.6H5V8H2Z', '#2a2430', LINE, 0.7);
    }
  });
}

function hammer(art, x, y, up) {
  art.within({ x, y, turn: up ? 0.2 : 0.62 }, () => {
    art.path('M-1.4 6H1.4V-17H-1.4Z', '#a9713c', LINE, 0.8);
    art.path('M-7 -23H7V-15.6H-7Z', '#8e96a3', LINE, 1);
    art.box(-6, -22, 12, 1.6, '#d5dae1');
  });
}

function lying(art, kind, look) {
  art.within({ x: 3, y: 79, turn: -Math.PI / 2, wide: 0.9 }, () => {
    for (const side of [-1, 1]) leg(art, side, 0, look);
    body(art, kind, look, false);
    arm(art, -1, [12, 14], look);
    arm(art, 1, [52, 15], look);
    head(art, kind, look, { flinch: true });
  });
}

function sitting(art, kind, look, wrong) {
  art.path('M17 34H47V38H17ZM19 38H22V63H19ZM42 38H45V63H42Z', '#5d6470', LINE, 1);
  art.path('M17 14H47V36H17Z', '#c0563c', LINE, 1.1);
  art.within({ y: 7 }, () => {
    body(art, kind, look, false);
    for (const side of [-1, 1]) {
      limb(art, `M${32 + side * 6} 41L${32 + side * 9} 45V52`, look.dark, 7);
      art.path(`M${28 + side * 9} 50h9v6h-9Z`, look.armor, LINE, 1);
    }
    arm(art, -1, [26, 36], look);
    arm(art, 1, [38, 36], look, wrong);
    head(art, kind, look, { wrong });
    halo(art, 1.5, kind === 'dale' ? 0 : 0.3, look);
  });
  if (kind === 'dale') {
    art.path('M22 45H42V54H22Z', '#d8322b', LINE, 1);
    art.path('M27 45V42H37V45', null, LINE, 1.4);
    art.path('M25 41H36L34 45H26Z', '#f3dcae', '#8a5a2c', 0.8);
    art.line('M25.6 43H35', '#7fb04a', 1.2);
  } else {
    art.path('M24 38H40V50H24Z', '#fffdf2', LINE, 0.9);
    art.line('M26.4 41.6H37.6M26.4 44.4H37.6M26.4 47.2H33', '#8a93a0', 0.9);
  }
}

export function person(art, kind, pose, wrong) {
  const look = LOOKS[kind];
  const isBack = pose.startsWith('back');
  const foot = pose.replace(/^back/, '').toLowerCase();
  const [left, right] = { left: [-3.4, 0.6], right: [0.6, -3.4] }[foot] ?? [0, 0];
  const isUp = pose === 'reach';
  art.within(
    { x: 32 - 32 * look.wide * 0.94, y: 64 - 64 * 0.94, wide: look.wide * 0.94, tall: 0.94 },
    () => {
      if (pose === 'down') return lying(art, kind, look);
      if (pose === 'sit') return sitting(art, kind, look, wrong);
      leg(art, -1, left, look, wrong);
      leg(art, 1, right, look);
      const carries = () => {
        if (kind === 'hauler') hammer(art, isUp ? 47 : 45, isUp ? 23 : 38, isUp);
        else gun(art, kind, kind === 'dale' ? 33 : 34, isUp ? 29 : 36, isUp);
      };
      if (isBack) carries();
      body(art, kind, look, isBack);
      if (kind === 'hauler') {
        if (!isBack) carries();
        arm(art, -1, isUp ? [44, 15] : [18, 40], look);
        arm(art, 1, isUp ? [49, 18] : [46, 38], look, wrong);
      } else {
        if (!isBack) carries();
        arm(art, -1, isBack ? [24, 36] : [23, isUp ? 31 : 40], look);
        arm(art, 1, isBack ? [40, 36] : [39, isUp ? 30 : 37], look, wrong);
      }
      head(art, kind, look, { isBack, flinch: pose === 'flinch', wrong });
      halo(art, kind === 'dale' ? 1.8 : 2.6, kind === 'dale' ? 0 : 0.3, look);
    },
  );
}

/** What flies off, and is put back on more or less. */
export const parts = {
  helmet: (art, kind) => art.within({ y: 19 }, () => head(art, kind, LOOKS[kind], {})),
  arm: (art, kind) => art.within({ x: -10, y: 6 }, () => arm(art, 1, [47, 40], LOOKS[kind])),
  leg: (art, kind) => art.within({ x: -6, y: -20 }, () => leg(art, 1, 0, LOOKS[kind])),
  vest: (art, kind) => art.within({ y: 2 }, () => body(art, kind, LOOKS[kind], false)),
};

/** The angel who helps. It is so pleased. */
export function helper(art) {
  for (const side of [-1, 1])
    art.within({ x: 32 + side * 6, y: 32, wide: side, tall: 1 }, () => {
      art.path('M0 0Q10 -18 24 -16Q26 -4 20 6Q14 16 0 11Z', '#ffffff', '#c7a84a', 1.1);
      art.line('M6 1Q14 -7 23 -7M7 6Q14 1 21 0', '#c7a84a', 1);
    });
  art.path('M24 28Q32 23 40 28L44 58Q32 63 20 58Z', '#fffdf2', '#c7a84a', 1);
  art.oval(32, 19, 7, 7.6, '#ffe3c4', '#a5703c', 0.9);
  art.path('M25 17Q24 9 32 9.6T39 17Q35 12.6 32 13T25 17Z', '#ffd84a', '#a5703c', 0.7);
  for (const x of [29.2, 34.8])
    art.line(`M${x - 1.4} 18.6Q${x} 16.6 ${x + 1.4} 18.6`, '#5a3a24', 1);
  art.path('M28.4 21H35.6Q34 25 32 25T28.4 21Z', '#ffffff', '#a5303c', 0.8);
  art.line('M39 32Q48 30 48 22', '#fffdf2', 5);
  art.path('M45 21V13.6Q47 12.4 48 14.6V17.6H52V23H46Z', '#ffe3c4', '#a5703c', 0.8);
  art.oval(32, 5.4, 8, 2.2, null, '#ffd84a', 1.8);
}

/** Light, coming down. It's drawn on top of whatever is there, so black is nothing at all. */
export function pillar(art) {
  const { canvas } = art;
  const fade = canvas.createLinearGradient(0, 0, 32, 0);
  for (const [at, color] of [
    [0, '#000000'],
    [0.3, '#8a5a10'],
    [0.5, '#fff0b0'],
    [0.7, '#8a5a10'],
    [1, '#000000'],
  ])
    fade.addColorStop(at, color);
  art.box(0, 0, 32, 64, fade);
}
