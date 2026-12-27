// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { desk, digit, face, icons, niche } from '../../content/art/bar.js';
import { bar as words } from '../../content/words.js';
import { SUPPLIES, TOOL_KEYS, TOOLS } from '../game/rules.js';
import { VIEW_HEIGHT } from './caster.js';
import { wrap } from './letters.js';
import { BAR_HEIGHT, WIDTH } from './pen.js';
import { createAlbum, toSquares } from './squares.js';

const BRASS = '#ffcf7a';
const PALE = '#fff3d8';
const LOW = '#ff6a4a';
const EDGE = '#0a0510';
const LINE = 16;
const LETTERS_IN_LINE = 58;

// Each is [x, y, width, height], counted from the top of the bar. The face is between the second and
// the third.
const PATIENCE = [12, 8, 88, 40];
const LABELS = [106, 8, 90, 40];
const TOOL_CASE = [284, 8, 108, 40];
const COUNTS = [398, 8, 70, 40];
const ARCH = [204, 72];
const ARCH_RISES = 16; // above the bar, so that there's room for the horns

const DIGIT_WIDTH = 15;
const DIGITS_FROM_TOP = 19;
const REACTS_FOR = 0.7;
const APPALLED_FOR = 1.8;
const GLANCES_EVERY = 2.6;

/** Patience is all that there is between the front desk and the public, and it shows. */
const MOODS = [
  [0, 'gone'],
  [30, 'bad'],
  [60, 'tired'],
  [Infinity, 'fine'],
];

const art = createAlbum((name) => {
  const [kind, which, more] = name.split(':');
  if (kind === 'desk')
    return toSquares(WIDTH, BAR_HEIGHT, (brush) =>
      desk(brush, [PATIENCE, LABELS, TOOL_CASE, COUNTS], ARCH),
    );
  if (kind === 'niche') return toSquares(72, 68, niche);
  if (kind === 'face') return toSquares(72, 68, (brush) => face(brush, which, Number(more)));
  if (kind === 'icon') return toSquares(24, 24, icons[which], { scale: 0.9 });
  return toSquares(16, 24, (brush) => digit(brush, which, more === 'low'));
});

export function moodOf({ player, bothered, time }, mess) {
  const left = Math.max(0, Math.ceil(player.patience));
  const calm = MOODS.find(([most]) => left <= most)[1];
  if (calm === 'gone') return [calm, 0];
  if (bothered && time - bothered.at < REACTS_FOR)
    return ['bothered', Math.round(Math.max(-1, Math.min(1, bothered.side * 1.5)))];
  if (mess.pillars.some(({ at }) => time - at < APPALLED_FOR)) return ['appalled', 0];
  return [calm, [0, -1, 0, 1][Math.floor(time / GLANCES_EVERY) % 4]];
}

/** What there is to know, along the bottom, where the desk would be. */
export function drawBar(pen, game, mess, message) {
  const { player } = game;
  const top = VIEW_HEIGHT;
  pen.picture(art('desk'), 0, top);

  const left = Math.max(0, Math.ceil(player.patience));
  number(pen, PATIENCE, words.patience, `${left}%`, left <= 30);
  gauge(pen, PATIENCE, player.patience / 100, left > 30 ? '#ffb03b' : LOW);

  // Whatever the tool in hand runs on, and labels if it runs on nothing.
  const supply = TOOLS[player.tool].runsOn ?? 'labels';
  const [has, { most }] = [player.supplies[supply], SUPPLIES[supply]];
  const isLow = has <= most / 20;
  number(pen, LABELS, words[supply], String(Math.floor(has)), isLow);
  gauge(pen, LABELS, has / most, isLow ? LOW : '#ffb03b');

  pen.picture(art('niche'), ARCH[0], top - ARCH_RISES);
  pen.picture(art(`face:${moodOf(game, mess).join(':')}`), ARCH[0], top - ARCH_RISES);

  drawTools(pen, player, top);
  drawCounts(pen, game, mess, top);
  drawDale(pen, game);
  if (player.hasCrackedTheDesk) drawCrack(pen, top);
  if (player.forms) tag(pen, `${words.forms} ${player.forms}`, 4);
  if (player.hasHardcover) tag(pen, words.hardcover, WIDTH - 4 - words.hardcover.length * 6);
  if (!message) return;
  const lines = wrap(message, LETTERS_IN_LINE);
  lines.forEach((line, at) => centered(pen, line, 44 + at * LINE, PALE));
}

/** Something that he's carrying and can't use yet, in small letters above the bar. */
function tag(pen, text, x) {
  const y = VIEW_HEIGHT - 11;
  pen.box(x - 2, y - 2, text.length * 6 + 3, 11, EDGE);
  pen.text(text, x, y, BRASS);
}

function number(pen, [x, y, width], label, digits, isLow) {
  const top = VIEW_HEIGHT + y;
  pen.centered(label, top + 5, PALE, 1, x + width / 2);
  const start = Math.round(x + width / 2 - (digits.length * DIGIT_WIDTH) / 2);
  [...digits].forEach((which, at) =>
    pen.picture(
      art(`digit:${which}:${isLow ? 'low' : ''}`),
      start + at * DIGIT_WIDTH,
      VIEW_HEIGHT + DIGITS_FROM_TOP,
      0.88,
    ),
  );
}

/** Hot metal, in a groove at the foot of the well. */
function gauge(pen, [x, y, width, height], part, color) {
  const top = VIEW_HEIGHT + y + height - 7;
  pen.box(x + 8, top, width - 16, 3, EDGE);
  pen.box(x + 8, top, (width - 16) * Math.max(0, Math.min(1, part)), 3, color);
}

/** The one in hand, and a number for each of the others: lit if there's something in it. */
function drawTools(pen, player, barTop) {
  const [x, y, width] = TOOL_CASE;
  const top = barTop + y;
  pen.centered(words.tools, top + 5, PALE, 1, x + width / 2);
  pen.box(x + 5, top + 14, 23, 22, BRASS);
  pen.box(x + 6, top + 15, 21, 20, '#7a3a1c');
  pen.picture(art(`icon:${player.tool}`), x + 6, top + 14);
  TOOL_KEYS.forEach((tool, slot) => {
    const left = x + 31 + (slot % 5) * 14.6;
    const down = top + 14 + Math.floor(slot / 5) * 11.4;
    const isNow = tool === player.tool;
    pen.box(left, down, 13, 10, isNow ? BRASS : '#0d0912');
    if (!player.tools.has(tool)) return;
    const color = isNow ? EDGE : player.hasSome(tool) ? BRASS : '#7a6470';
    pen.text(String((slot + 1) % 10), left + 4, down + 2, color);
  });
  // The bell has a key of its own, and takes a while to be worth ringing again.
  const rung = 1 - player.bellWaits / TOOLS.bell.wait;
  pen.box(x + 5, top + 37, (width - 10) * rung, 1, rung === 1 ? BRASS : '#7a6470');
}

/** What happens to a desk when an index lands: down, across, and forked, as far as it goes each time. */
const CRACKS = [
  [
    [196, 0],
    [190, 9],
    [178, 13],
    [171, 24],
    [152, 29],
    [143, 41],
    [128, 52],
  ],
  [
    [171, 24],
    [160, 19],
    [139, 21],
    [118, 15],
    [104, 20],
  ],
  [
    [152, 29],
    [156, 40],
    [168, 52],
  ],
  [
    [284, 0],
    [291, 11],
    [287, 20],
    [303, 31],
    [300, 52],
  ],
  [
    [303, 31],
    [327, 35],
    [344, 44],
    [371, 43],
  ],
];

function drawCrack(pen, top) {
  for (const crack of CRACKS)
    for (let bend = 1; bend < crack.length; bend++) {
      const [[fromX, fromY], [toX, toY]] = [crack[bend - 1], crack[bend]];
      const steps = Math.max(Math.abs(toX - fromX), Math.abs(toY - fromY));
      for (let step = 0; step < steps; step++) {
        const x = Math.round(fromX + ((toX - fromX) * step) / steps);
        const y = top + Math.round(fromY + ((toY - fromY) * step) / steps);
        if (y < top + BAR_HEIGHT - 1) {
          pen.box(x, y + 1, 2, 1, '#8a6a4a');
          pen.box(x, y, 2, 1, '#050208');
        }
      }
    }
}

function drawCounts(pen, game, mess, barTop) {
  const [x, y, width] = COUNTS;
  const middle = x + width / 2;
  const hasMess = mess.interference || mess.bloody;
  const top = barTop + y;
  pen.centered(words.served, top + 5, PALE, 1, middle);
  pen.centered(String(game.served), top + (hasMess ? 13 : 17), BRASS, hasMess ? 1 : 2, middle);
  if (!hasMess) return;
  pen.centered(words.mess, top + 21, PALE, 1, middle);
  pen.centered(`${mess.percent}%`, top + 29, LOW, 1, middle);
}

/** What there is to do here, and how he's taking it, whoever he is. */
function drawDale(pen, game) {
  const { stage, boss, hasGoneOn, callers, called, level, working } = game;
  const { bar = {} } = level;
  const showsHim = stage === 'dale' || (level.boss && game.isBossHere && !boss.isUntouchable);
  if (showsHim) {
    centered(pen, words.bosses[boss.kind], 10, PALE);
    pen.box(WIDTH / 2 - 81, 20, 162, 6, EDGE);
    pen.box(WIDTH / 2 - 80, 21, 160, 4, '#3a2a3a');
    pen.box(WIDTH / 2 - 80, 21, Math.max(0, (160 * boss.patience) / boss.most), 4, BRASS);
    for (let time = 0; time < game.bossTimes; time++)
      pen.box(WIDTH / 2 - 14 + time * 10, 29, 7, 3, time < boss.timesDown ? '#5a4458' : BRASS);
  } else if (callers.length) {
    // One list of things to do can come after another, and each is counted by itself.
    const lists = bar.counts ?? [{ of: callers.length, label: words.serving }];
    let before = 0;
    const list = lists.find(({ of }) => called < (before += of));
    const text = list ? `${list.label} ${called - before + list.of}/${list.of}` : bar.goDown;
    centered(pen, text ?? words.goDown, 10, BRASS);
  } else if (level.dale && stage === 'after' && !hasGoneOn) {
    centered(pen, words.beaten, 10, BRASS);
    centered(pen, words.wayOn, 21, PALE);
  } else if (bar.goDown) centered(pen, bar.goDown, 10, BRASS);
  if (!working?.part) return;
  centered(pen, bar.working ?? words.working, showsHim ? 36 : 21, PALE);
  const top = showsHim ? 46 : 31;
  pen.box(WIDTH / 2 - 61, top, 122, 7, EDGE);
  pen.box(WIDTH / 2 - 60, top + 1, 120 * working.part, 5, BRASS);
}

/** Letters over the hall have a dark edge, so that they can be read against a fire. */
function centered(pen, text, y, color) {
  for (const [offX, offY] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
    [1, 1],
  ])
    pen.centered(text, y + offY, EDGE, 1, WIDTH / 2 + offX);
  pen.centered(text, y, color);
}
