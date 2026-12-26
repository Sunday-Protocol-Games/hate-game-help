// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { angleBetween } from '../src/game/player.js';

/** Plays the game with what a person would see: it turns no faster than one, and aims a little badly. */
export function sighted(game) {
  const { player } = game;
  const person = game.nearest();
  const far = person ? Math.hypot(person.x - player.x, person.y - player.y) : Infinity;
  const keys = { ahead: 0, side: 0, turn: 0 };
  const wantsCoffee = game.errand?.what === 'coffee';
  const canFight = !wantsCoffee && person && (far < 2 || (canShoot(player, far) && far < 12));
  const to = canFight ? person : game.wayOn();
  if (!to) return keys;
  const off = angleBetween(player.angle, Math.atan2(to.y - player.y, to.x - player.x));
  keys.turn = Math.max(-1, Math.min(1, off * 5));
  if (canFight) {
    keys.tool = person.mood === 'frozen' && far < 2.2 ? 'clipboard' : toolFor(player, far);
    if (far > 6) keys.bell = true;
    keys.fire = Math.abs(off) < 0.12;
    keys.side = Math.sin(game.time * 1.7) > 0 ? 1 : -1;
  } else if (Math.abs(off) < 0.7) keys.ahead = 1;
  return keys;
}

/** Plays only with what the visitor log says, and the two keys that turn you by themselves. */
export function listening(game, log) {
  const { person, labels, paper, busy, bell, wantsCoffee } = log.sense(game);
  if (busy) return {};
  if (person && bell) return { bell: true };
  if (person && !wantsCoffee && (person.steps < 5 || labels > 0)) {
    const tool = paper > 0 && person.steps < 6 ? 'shredder' : labels > 0 ? 'printer' : 'clipboard';
    return { face: true, fire: person.isAhead, tool };
  }
  return { way: true, ahead: 1 };
}

const canShoot = ({ supplies }, far) => supplies.labels > 0 || (supplies.paper > 0 && far < 5);
const toolFor = ({ supplies }, far) =>
  supplies.paper > 0 && far < 5 ? 'shredder' : supplies.labels > 0 ? 'printer' : 'clipboard';

export function play(game, bot, { most = 400, log } = {}) {
  while (!game.isOver && game.time < most) {
    game.step(bot(game, log));
    log?.hear(game.takeEvents(), game);
  }
  return game;
}

/**
 * Somebody who doesn't play many of these: notices things late, turns slowly, aims at a shoulder as
 * often as a chest, stands still to do it, and has forgotten about the bell.
 */
export function clumsy(game) {
  const { player, time } = game;
  const [person, keys] = [game.nearest(), { ahead: 0, turn: 0 }];
  const far = person ? Math.hypot(person.x - player.x, person.y - player.y) : Infinity;
  const canFight = person && (far < 2.4 || (canShoot(player, far) && far < 14));
  const to = canFight ? person : game.wayOn();
  if (!to) return keys;
  const misses = canFight
    ? (Math.sin(time * 1.9) * 0.55 + Math.sin(time * 4.3) * 0.25) / Math.max(1, far)
    : 0;
  const off = angleBetween(player.angle, Math.atan2(to.y - player.y, to.x - player.x) + misses);
  keys.turn = Math.max(-0.6, Math.min(0.6, off * 3));
  if (canFight) {
    keys.tool = toolFor(player, far);
    keys.fire = Math.abs(off) < 0.25 && Math.floor(time * 1.3) % 3 > 0;
  } else if (Math.abs(off) < 0.8) keys.ahead = 0.85;
  return keys;
}
