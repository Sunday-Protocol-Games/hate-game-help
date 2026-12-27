// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { map as words } from '../../content/words.js';
import { STEP } from '../world/plan.js';
import { VIEW_HEIGHT } from './caster.js';
import { onGlass } from './letters.js';
import { ink, WIDTH } from './pen.js';

export const MAP_SIZES = ['off', 'near', 'all'];

const NEAR = 8; // squares to a meter
// How much of the light is left in the picture behind it, and how solid its floors are, both of 256. He
// walks with the near one open, so more of the picture comes through that.
const GLASS = { near: { behind: 168, floor: 104 }, all: { behind: 112, floor: 140 } };
const MARGIN = 24;
const EDGE = '#0a0510';
const PALE = '#fff3d8';
const COLORS = {
  floor: '#2c1d36',
  fire: '#64200e',
  wall: '#ffb03b',
  ledge: '#b0713a',
  step: '#65496b',
  door: '#5fc6de',
  locked: '#ff5a4a',
  way: '#8be07a',
  goal: '#fff3d8',
  done: '#8a7890',
};
const DOORS = ['door', 'gate'];

/**
 * The floor, as far as he has seen it, on glass: the picture shows through, so that he can walk with it
 * open. `size` is one of MAP_SIZES: `near` goes along with him, and `all` is the whole floor.
 */
export function drawMap(pen, game, size) {
  const { plan, chart, player, ally } = game;
  const { behind, floor } = GLASS[size];
  pen.dim(0, 0, WIDTH, VIEW_HEIGHT, behind);
  const { left, top, wide, tall } = plan.extent;
  const scale =
    size === 'near'
      ? NEAR
      : Math.min(NEAR, (WIDTH - MARGIN) / wide, (VIEW_HEIGHT - MARGIN * 2) / tall);
  const middle = size === 'near' ? player : { x: left + wide / 2, y: top + tall / 2 };
  const at = (x, y) => [
    Math.round(WIDTH / 2 + (x - middle.x) * scale),
    Math.round(VIEW_HEIGHT / 2 + (y - middle.y) * scale),
  ];

  for (const room of plan.rooms) {
    const isSeen = room.lines.some((line) => chart.hasSeen(line));
    if (chart.rooms.has(room.index)) fill(pen, room, at, floor);
    else if (isSeen && (room.look.floor === 'fire' || DOORS.includes(room.kind)))
      fill(pen, room, at, floor);
  }
  const seen = plan.lines
    .map((line) => ({ line, kind: chart.hasSeen(line) && kindOf(line, plan) }))
    .filter(({ kind }) => kind);
  // Every line has a shadow, or a yellow one would be lost in front of a fire.
  for (const [off, color] of [[1, EDGE], [0]])
    for (const { line, kind } of seen) {
      const ends = [at(line.ax, line.ay), at(line.bx, line.by)];
      const [from, to] = ends.map(([x, y]) => [x + off, y + off]);
      stroke(pen, from, to, color ?? COLORS[kind]);
    }

  for (const { name, x, y, isDone, isWay } of game.places) {
    if (!chart.marks.has(name)) continue;
    const [across, down] = at(x, y);
    pen.box(across - 3, down - 3, 7, 7, EDGE);
    if (isWay) pen.box(across - 2, down - 2, 5, 5, COLORS.way);
    else if (isDone) pen.box(across - 1, down - 1, 3, 3, COLORS.done);
    else pen.box(across - 2, down - 2, 5, 5, COLORS.goal);
  }
  if (ally) arrow(pen, at(ally.x, ally.y), ally.angle, COLORS.way);
  arrow(pen, at(player.x, player.y), player.angle, PALE);

  write(pen, onGlass(game.level.name), 6, 6, COLORS.wall);
  write(pen, words.title, 6, 17, PALE);
  const here = WIDTH - 6 - words.here.length * 6;
  write(pen, words.here, here, 6, PALE);
  arrow(pen, [here - 9, 9], -Math.PI / 2, PALE);
}

function write(pen, text, x, y, color) {
  pen.text(text, x + 1, y + 1, EDGE);
  pen.text(text, x, y, color);
}

function colorOf({ kind, isShut, look }) {
  if (DOORS.includes(kind)) return isShut ? COLORS.locked : COLORS.door;
  return look.floor === 'fire' ? COLORS.fire : COLORS.floor;
}

const isSky = ({ look }) => look.wall === look.sky;

/** What a line is to somebody on foot, or null if he wouldn't notice it. */
function kindOf(line, plan) {
  const [a, b] = line.rooms;
  if (line.wall) return isSky(a) ? 'ledge' : 'wall';
  if (DOORS.includes(a.kind) || DOORS.includes(b.kind)) return null; // it's filled in instead
  if (a.kind === 'solid' || b.kind === 'solid') return 'wall';
  const { floor, ceiling } = plan.opening(line);
  // A wall that somebody could knock down looks like any other, until somebody does.
  if (ceiling <= floor) return 'wall';
  if (isSky(a) || isSky(b)) return 'ledge';
  const rise = Math.abs(a.floor - b.floor);
  if (rise > STEP) return 'ledge';
  return rise > 0.01 ? 'step' : null;
}

/** A row at a time. The walls that a row crosses, from left to right, are where the room starts and stops. */
function fill(pen, room, at, much) {
  const { lines } = room;
  const color = colorOf(room);
  const edges = lines.map(({ ax, ay, bx, by }) => [...at(ax, ay), ...at(bx, by)]);
  const rows = edges.flatMap(([, ay, , by]) => [ay, by]);
  const last = Math.min(VIEW_HEIGHT, Math.max(...rows) + 1);
  for (let row = Math.max(0, Math.min(...rows)); row < last; row++) {
    const y = row + 0.5;
    const stops = edges
      .filter(([, ay, , by]) => ay > y !== by > y)
      .map(([ax, ay, bx, by]) => ax + ((y - ay) / (by - ay)) * (bx - ax))
      .sort((a, b) => a - b);
    for (let stop = 0; stop + 1 < stops.length; stop += 2)
      pen.glaze(stops[stop], row, stops[stop + 1] - stops[stop], 1, color, much);
  }
}

function stroke(pen, [fromX, fromY], [toX, toY], color) {
  const value = ink(color); // once, and not for every square of the line
  const steps = Math.max(1, Math.abs(toX - fromX), Math.abs(toY - fromY));
  for (let step = 0; step <= steps; step++) {
    const y = Math.round(fromY + ((toY - fromY) * step) / steps);
    if (y < VIEW_HEIGHT) pen.box(fromX + ((toX - fromX) * step) / steps, y, 1, 1, value);
  }
}

/** Seven squares long, and it points where he's looking. */
function arrow(pen, [x, y], angle, color) {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const to = (ahead, aside) => [
    Math.round(x + cos * ahead - sin * aside),
    Math.round(y + sin * ahead + cos * aside),
  ];
  for (const [paint, more] of [
    [EDGE, 1.5],
    [color, 0],
  ])
    for (let back = -3 - more; back <= 5 + more; back += 0.5)
      for (let aside = -4; aside <= 4; aside += 0.5)
        if (Math.abs(aside) <= (5 + more - back) * 0.42 + more * 0.4) {
          const [across, down] = to(back, aside);
          if (down < VIEW_HEIGHT) pen.box(across, down, 1, 1, paint);
        }
}
