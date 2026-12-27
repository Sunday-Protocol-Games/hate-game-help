// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { log as words, names, tools, verdicts } from '../../content/words.js';
import { angleBetween } from '../game/player.js';

const STEPS_IN_METER = 1.3;
const AHEAD = 0.15;
const LONGEST = 12; // lines
const KEEPS_QUIET = 1.5; // seconds between two lines that say the same

/**
 * The visitor log: what a receptionist would write down about whoever is in the building. It's how to
 * play without the picture, so it may never leave out anything that matters, and never go on.
 */
export class VisitorLog {
  lines = [];
  #saidAt = new Map();

  constructor() {
    this.write(words.start);
  }

  write(line) {
    this.lines = [...this.lines, line].slice(-LONGEST);
  }

  #writeNow(line, time) {
    if (time - (this.#saidAt.get(line) ?? -99) < KEEPS_QUIET) return;
    this.#saidAt.set(line, time);
    this.write(line);
  }

  hear(events, game) {
    const { player, time } = game;
    for (const { name, about, says, number } of events) {
      if (name === 'stamped')
        this.#writeNow(
          `You stamp ${names[about.kind]}: ${verdicts[number % verdicts.length]}.`,
          time,
        );
      if (says ?? words[name]) this.#writeNow(says ?? words[name], time);
      if (name === 'windup')
        this.#writeNow(
          `${capital(names[about.kind])} is about to do something, ${whereIs(about, player)}.`,
          time,
        );
      if (name === 'staggered' || name === 'frozen')
        this.#writeNow(
          `${capital(names[about.kind])} ${name === 'frozen' ? 'is frozen' : 'is nearly finished'}, ${whereIs(about, player)}. ${name === 'frozen' ? 'The stamp, E, would do it.' : 'The clipboard would do it.'}`,
          time,
        );
      if (name === 'blind')
        this.#writeNow(`${capital(names[about.kind])} can’t see for badges.`, time);
      if (name === 'served')
        this.#writeNow(
          about.isBoss
            ? `${capital(names[about.kind])} is down.${about.timesDown < game.bossTimes ? ' And is getting up.' : ''}`
            : `${capital(names[about.kind])} is dead, and has appeared in the waiting area to fill in a form about it.`,
          time,
        );
      if (name === 'bothered' && !game.isOnBreak)
        this.#writeNow(`That got on your nerves. Patience, ${Math.ceil(player.patience)}.`, time);
    }
  }

  /** The same as `describe`, for a program: it's what the listening bot in test/bots.js plays with. */
  sense(game) {
    const { player } = game;
    const person = game.nearest();
    const errand = game.errand;
    return {
      labels: player.labels,
      paper: player.supplies.paper,
      busy: !errand,
      bell: player.bellWaits === 0,
      wantsCoffee: errand?.what === 'coffee',
      person: person && {
        steps: stepsTo(person, player),
        isAhead: Math.abs(offBy(person, player)) < AHEAD,
      },
    };
  }

  /** Who is here, where, and what there is to do next. */
  describe(game) {
    const { player, workers } = game;
    const { says = {} } = game.level;
    const here = workers.filter((worker) => {
      const eye = { x: player.x, y: player.y, z: player.eye };
      return worker.isBusy && game.plan.sees(eye, worker.chest);
    });
    const said = [`You are ${player.room.isOutside ? 'on' : 'in'} ${player.room.name}.`];
    if (game.working)
      said.push(
        `You can do it from here. Stay: it’s ${Math.floor((game.working.part ?? 0) * 100)} percent done.`,
      );
    for (const worker of here.sort((a, b) => stepsTo(a, player) - stepsTo(b, player)))
      said.push(`${capital(names[worker.kind])}, ${whereIs(worker, player)}.`);
    if (!here.length) said.push('Nobody you can see needs help.');
    const { errand } = game;
    if (errand) {
      const what =
        {
          coffee: 'The nearest coffee is',
          labels: 'The nearest labels are',
          paper: 'The nearest paper is',
          person: 'The next visitor is',
          terms: 'The Terms and Conditions are',
          number: `The nearest ${says.goal ?? 'number to call'} is`,
          form: 'The archangel is waiting for his form. Walk up to him. He is',
          elevator: `The ${says.wayOut ?? 'elevator'} is`,
        }[errand.what] ?? `The ${(tools[errand.what] ?? errand.what).toLowerCase()} is`;
      const way = game.wayOn();
      said.push(
        `${what} ${stepsTo(errand.to, player)} steps away as the crow flies. The way there starts ${side(offBy(way, player))}.`,
      );
    }
    const seated = workers.filter(({ mood }) => mood === 'seated').length;
    if (seated) said.push(`${seated} in the waiting area.`);
    if (game.callers.length) said.push(`Done here, ${game.called} of ${game.callers.length}.`);
    if (player.forms) said.push(`Blank forms, ${player.forms}.`);
    const { paper } = player.supplies;
    said.push(
      `Patience, ${Math.ceil(player.patience)}. Labels, ${player.labels}.${paper ? ` Paper, ${paper}.` : ''}`,
    );
    return said.join(' ');
  }
}

function offBy(to, { x, y, angle }) {
  return angleBetween(angle, Math.atan2(to.y - y, to.x - x));
}

function stepsTo(to, { x, y }) {
  return Math.max(1, Math.round(Math.hypot(to.x - x, to.y - y) * STEPS_IN_METER));
}

function side(off) {
  const [far, way] = [Math.abs(off), off < 0 ? 'left' : 'right'];
  if (far < 0.35) return 'straight ahead';
  if (far < 1.1) return `ahead, to the ${way}`;
  if (far < 2.1) return `to your ${way}`;
  return far < 2.8 ? `behind you, to the ${way}` : 'behind you';
}

function whereIs(to, player) {
  const steps = stepsTo(to, player);
  return `${steps} ${steps === 1 ? 'step' : 'steps'} away, ${side(offBy(to, player))}`;
}

function capital(text) {
  return text[0].toUpperCase() + text.slice(1);
}
