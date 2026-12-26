// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { desk, digit, face, icons, niche } from '../../content/art/bar.js';
import { bar as words } from '../../content/words.js';
import { TOOL_NAMES, TOOLS } from '../game/rules.js';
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

  number(pen, LABELS, words.labels, String(player.labels), player.labels <= 10);
  gauge(pen, LABELS, player.labels / 200, player.labels > 10 ? '#ffb03b' : LOW);

  pen.picture(art('niche'), ARCH[0], top - ARCH_RISES);
  pen.picture(art(`face:${moodOf(game, mess).join(':')}`), ARCH[0], top - ARCH_RISES);

  drawTools(pen, player, top);
  drawCounts(pen, game, mess, top);
  drawDale(pen, game);
  if (!message) return;
  const lines = wrap(message, LETTERS_IN_LINE);
  lines.forEach((line, at) => centered(pen, line, 44 + at * LINE, PALE));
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

function drawTools(pen, player, barTop) {
  const [x, y, width] = TOOL_CASE;
  const top = barTop + y;
  pen.centered(words.tools, top + 5, PALE, 1, x + width / 2);
  TOOL_NAMES.forEach((tool, slot) => {
    const left = x + 5 + slot * 25;
    const isNow = tool === player.tool;
    pen.box(left, top + 14, 23, 22, isNow ? BRASS : '#0d0912');
    pen.box(left + 1, top + 15, 21, 20, isNow ? '#7a3a1c' : '#2b2230');
    if (!player.tools.has(tool)) return;
    pen.picture(art(`icon:${tool}`), left + 1, top + 14, 1, isNow ? 256 : 150);
    if (tool === 'bell' && player.bellWaits > 0)
      pen.box(left + 1, top + 33, 21 * (1 - player.bellWaits / TOOLS.bell.wait), 2, BRASS);
    pen.text(String(slot + 1), left + 2, top + 16, EDGE);
    pen.text(String(slot + 1), left + 1, top + 15, isNow ? PALE : '#b9a9b0');
  });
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

function drawDale(pen, { stage, dale }) {
  if (stage !== 'dale') return;
  centered(pen, 'DALE', 10, PALE);
  pen.box(WIDTH / 2 - 81, 20, 162, 6, EDGE);
  pen.box(WIDTH / 2 - 80, 21, 160, 4, '#3a2a3a');
  pen.box(WIDTH / 2 - 80, 21, Math.max(0, (160 * dale.patience) / dale.most), 4, BRASS);
  for (let time = 0; time < 3; time++)
    pen.box(WIDTH / 2 - 14 + time * 10, 29, 7, 3, time < dale.timesDown ? '#5a4458' : BRASS);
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
