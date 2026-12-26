// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { Plan } from '../world/plan.js';
import { Ways } from '../world/ways.js';
import { angleBetween, Player } from './player.js';
import { FIXES, MORNINGS, PLAYER, TICK, TOOLS } from './rules.js';
import { Worker } from './worker.js';

const KICKS_AT = 3; // seconds
const DALE_WAITS = 40; // reading his work order, unless you come back with the printer first
const DOOR_OPENS = 4; // meters a second
const PICKS_UP = 0.9;
const FLOOD_EVERY = 0.3;

/**
 * One floor of the building, sixty ticks a second. It knows nothing about a screen, a sound or a mess:
 * it says what has happened, in `takeEvents()`, and others see to that. So the two modes can't be
 * different games, and a test plays both to make sure.
 */
export class Game {
  time = 0;
  stage = 'quiet'; // then `kicked`, `dale`, and `done`
  workers = [];
  shots = [];
  things;
  coffees = 0;
  complaints = 0;
  served = 0;
  isOnBreak = false;
  remains = []; // what's left of the crew, where each of them stopped
  lamps = { lobby: 1 };
  busy;
  harmless = false; // nobody hits back
  helpful = false; // the aim helps
  #events = [];
  #seats = 0;
  #seed;
  #floodAt = 0;
  #aim = { person: null, way: null };

  constructor(level, { seed = 7, busy = 'quiet' } = {}) {
    this.level = level;
    this.busy = busy;
    this.#seed = seed;
    this.plan = new Plan(level);
    this.ways = new Ways(this.plan);
    this.player = new Player(level.start, this.plan);
    this.things = level.things.map((thing) => ({ ...thing, z: this.#shelf(thing) }));
    this.dale = new Worker({ kind: 'dale', ...level.dale }, this);
    this.toPlayer = this.ways.flood(this.player);
  }

  get morning() {
    return MORNINGS[this.busy];
  }

  get crewSize() {
    return this.workers.filter(({ isDale }) => !isDale).length;
  }

  /** The same numbers every time, so that a test can play the same game twice. */
  random() {
    this.#seed = (this.#seed * 16807) % 2147483647;
    return this.#seed / 2147483647;
  }

  #shelf({ x, y }) {
    return this.plan.roomAt(x, y)?.floor ?? 0;
  }

  tell(name, about = this.player, more = {}) {
    const { x, y, z } = about;
    this.#events.push({ name, x, y, z, about, ...more });
  }

  takeEvents() {
    const events = this.#events;
    this.#events = [];
    return events;
  }

  get isOver() {
    return this.isOnBreak || this.stage === 'done';
  }

  step(keys) {
    this.time += TICK;
    const { player } = this;
    if (!this.isOnBreak) {
      player.step(keys, TICK, this.#wantsToFace(keys));
      this.#pickUp();
      if (keys.fire && player.isReady) this.#useTool(keys);
    }
    if (this.time > this.#floodAt) {
      this.#floodAt = this.time + FLOOD_EVERY;
      this.toPlayer = this.ways.flood(player);
    }
    for (const worker of this.workers) worker.step(TICK);
    this.#moveShots();
    this.#moveDoors();
    this.#lightLamps();
    this.#tellTheStory();
  }

  // What happens, and when.

  #tellTheStory() {
    if (this.stage === 'quiet' && this.time > KICKS_AT) {
      this.stage = 'kicked';
      this.plan.room('the gate').opening = true;
      this.tell('kicked', { x: 10.5, y: -5, z: 1.5 });
      this.workers.push(this.dale);
      this.#sendCrew(0);
    }
    if (this.stage === 'kicked') {
      const hasPrinter = this.player.tools.has('printer');
      const isBothered = this.dale.patience < this.dale.most;
      if (hasPrinter || isBothered || this.time > DALE_WAITS) {
        this.stage = 'dale';
        this.dale.begin();
        this.tell('daleComes', this.dale);
      }
    }
  }

  #sendCrew(which) {
    for (const one of this.level.crew[which].slice(0, this.morning.crew[which])) {
      const worker = new Worker(one, this);
      worker.begin();
      this.workers.push(worker);
    }
  }

  /** Whenever he succeeds at anything, he finds something else that needs doing. */
  whileHeIsInThere(dale) {
    const fix = FIXES[dale.timesDown - 1];
    this.tell(fix, dale);
    if (fix === 'lights') this.dimmed = true;
    if (fix === 'wall') this.plan.room('the hole in the wall').opening = true;
    if (fix === 'lunch') this.stage = 'done';
    else this.#sendCrew(dale.timesDown);
    return fix;
  }

  /** They were always hollow. */
  leaveRemains({ x, y, z, kind, size, room }) {
    const left = { x, y, z, kind, size, room, isScattered: false };
    this.remains.push(left);
    this.served++;
    return left;
  }

  takeSeat() {
    return this.level.seats[this.#seats++ % this.level.seats.length];
  }

  // The player.

  /** Which way to turn, when somebody asks to face the nearest person, or the way on. */
  #wantsToFace({ face, way }) {
    const { player } = this;
    const to = face ? this.nearest() : way ? this.wayOn() : null;
    return to ? Math.atan2(to.y - player.y, to.x - player.x) : null;
  }

  /** Whether whatever is in hand would land on somebody now, so that the aim can say so. */
  get isOnSomebody() {
    const { reach, cone = 0 } = TOOLS[this.player.tool];
    return this.player.tool !== 'bell' && this.#inFront(reach, cone).length > 0;
  }

  /** The nearest person who could be hit from here. */
  nearest() {
    const { player } = this;
    const from = { x: player.x, y: player.y, z: player.eye };
    return this.workers
      .filter((worker) => worker.isBusy && this.plan.sees(from, worker.chest))
      .sort((a, b) => farFrom(player, a) - farFrom(player, b))[0];
  }

  /** What there is to do next, and where it is. */
  get errand() {
    const printer = this.things.find(({ tool }) => tool);
    if (printer) return { what: 'printer', to: printer };
    const { player } = this;
    if (player.patience < 45) {
      const coffee = this.#closest('coffee');
      if (coffee) return { what: 'coffee', to: coffee };
    }
    if (player.labels === 0) {
      const labels = this.#closest('labels');
      if (labels) return { what: 'labels', to: labels };
    }
    const busy = this.workers.filter(({ isBusy }) => isBusy);
    const [first] = busy.sort((a, b) => farFrom(player, a) - farFrom(player, b));
    return first ? { what: 'person', to: first } : null;
  }

  #closest(kind) {
    const steps = this.toPlayer;
    return this.things
      .filter((thing) => thing.kind === kind && steps[this.ways.cellAt(thing.x, thing.y)] >= 0)
      .sort((a, b) => farFrom(this.player, a) - farFrom(this.player, b))[0];
  }

  /** The next few steps toward that. */
  wayOn() {
    const { errand, player } = this;
    if (!errand) return null;
    if (farFrom(player, errand.to) < 1.2) return errand.to;
    if (this.#aim.to !== errand.to || this.time > this.#aim.until) {
      this.#aim = { to: errand.to, until: this.time + 0.5, steps: this.ways.flood(errand.to) };
    }
    return this.ways.toward(this.#aim.steps, player, 2);
  }

  #pickUp() {
    const { player } = this;
    this.things = this.things.filter((thing) => {
      if (farFrom(player, thing) > PICKS_UP + (thing.tool ? 0.8 : 0)) return true;
      if (Math.abs(thing.z - player.z) > 1.2) return true;
      if (thing.kind === 'coffee') {
        if (player.patience >= PLAYER.patience) return true;
        player.patience = Math.min(PLAYER.patience, player.patience + PLAYER.coffee);
        this.coffees++;
      }
      if (thing.kind === 'labels')
        player.labels = Math.min(PLAYER.mostLabels, player.labels + PLAYER.roll);
      if (thing.kind === 'printer') {
        player.tools.add('printer');
        player.tool = 'printer';
        player.labels += PLAYER.labels;
      }
      this.tell(`got ${thing.kind}`, thing);
      return false;
    });
  }

  #useTool({ forgiving = 0 }) {
    const { player } = this;
    const tool = TOOLS[player.tool];
    if (player.tool === 'printer' && player.labels < 1) {
      player.tool = 'clipboard';
      this.tell('empty');
      return;
    }
    player.useTool();
    this.tell(player.tool);
    if (player.tool === 'bell') {
      for (const worker of this.workers)
        if (farFrom(player, worker) < tool.reach) worker.hearBell();
      return;
    }
    const isPrinter = player.tool === 'printer';
    if (isPrinter) player.labels--;
    const cone = tool.cone + (isPrinter ? forgiving + (this.helpful ? 0.16 : 0) : 0);
    const [target] = this.#inFront(tool.reach, cone);
    if (!target) return;
    if (isPrinter) {
      this.tell('badge', target);
      target.wearBadge();
    }
    if (tool.harm) target.take(tool.harm, tool.push, player);
    else {
      const away = Math.atan2(target.y - player.y, target.x - player.x);
      target.pushX += Math.cos(away) * tool.push;
      target.pushY += Math.sin(away) * tool.push;
    }
  }

  #inFront(reach, cone) {
    const { player, plan } = this;
    const from = { x: player.x, y: player.y, z: player.eye };
    return this.workers
      .filter((worker) => {
        if (!worker.isBusy && !(worker.isDale && worker.mood === 'waiting')) return false;
        const far = farFrom(player, worker);
        const to = Math.atan2(worker.y - player.y, worker.x - player.x);
        const off = Math.abs(angleBetween(player.angle, to)) - Math.atan2(worker.broad, far);
        return far - worker.broad <= reach && off <= cone && plan.sees(from, worker.chest);
      })
      .sort((a, b) => farFrom(player, a) - farFrom(player, b));
  }

  /** Somebody has got on your nerves. */
  bother(harm, by) {
    const { player } = this;
    if (this.isOver || this.harmless) return;
    player.patience = Math.max(0, player.patience - harm * this.morning.harm);
    this.complaints++;
    const from = Math.atan2(by.y - player.y, by.x - player.x);
    this.tell('bothered');
    this.bothered = { side: Math.sin(angleBetween(player.angle, from)), at: this.time };
    if (player.patience > 0) return;
    this.isOnBreak = true;
    this.tell('break');
  }

  // Everything that moves by itself.

  shoot({ x, y, z, size, shots, shot, shotSpeed, harm }) {
    const { player } = this;
    const at = Math.atan2(player.y - y, player.x - x);
    const from = z + size * 0.5;
    const rise = (player.eye - 0.3 - from) / Math.max(1, Math.hypot(player.x - x, player.y - y));
    for (let one = 0; one < shots; one++) {
      const angle = at + (one - (shots - 1) / 2) * 0.17;
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      this.shots.push({
        kind: shot,
        x: x + cos * 0.6,
        y: y + sin * 0.6,
        z: from,
        speedX: cos * shotSpeed,
        speedY: sin * shotSpeed,
        speedZ: rise * shotSpeed,
        harm,
      });
    }
    this.tell(shot, { x, y, z });
  }

  #moveShots() {
    const { player, plan } = this;
    this.shots = this.shots.filter((shot) => {
      const to = {
        x: shot.x + shot.speedX * TICK,
        y: shot.y + shot.speedY * TICK,
        z: shot.z + shot.speedZ * TICK,
      };
      if (plan.reach(shot, to) < 1) {
        this.tell('missed', shot, { kind: shot.kind });
        return false;
      }
      Object.assign(shot, to);
      const beside = farFrom(player, shot) < player.radius + 0.18;
      if (beside && shot.z > player.z && shot.z < player.eye + 0.3) {
        this.bother(shot.harm, { x: shot.x - shot.speedX, y: shot.y - shot.speedY });
        return false;
      }
      return shot.z > -4 && farFrom(player, shot) < 45;
    });
  }

  /** Doors open for anybody who walks up to one. This is an office. */
  #moveDoors() {
    for (const room of this.plan.rooms) {
      if (room.kind === 'door') {
        const [x, y] = middleOf(room);
        const wanted = [this.player, ...this.workers].some((one) => farFrom(one, { x, y }) < 2.3);
        if (wanted !== Boolean(room.opening)) this.tell('door', { x, y, z: 1 });
        room.opening = wanted;
      } else if (room.kind !== 'gate' && room.kind !== 'patch') continue;
      const was = room.ceiling;
      const to = room.opening ? room.opensTo : room.floor;
      const far = (room.kind === 'door' ? DOOR_OPENS : 9) * TICK;
      room.ceiling += Math.sign(to - was) * Math.min(Math.abs(to - was), far);
      if (room.kind === 'patch' && was < to && room.ceiling === to) this.ways.survey();
    }
  }

  /** When Dale has seen to the lights, they go down slowly. */
  #lightLamps() {
    const { lamps } = this;
    const wanted = this.dimmed ? 0.25 : 1;
    const off = wanted - lamps.lobby;
    lamps.lobby += Math.sign(off) * Math.min(Math.abs(off), TICK * 0.7);
  }
}

export function farFrom(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function middleOf({ corners }) {
  const total = corners.reduce(([x, y], corner) => [x + corner[0], y + corner[1]], [0, 0]);
  return total.map((sum) => sum / corners.length);
}
