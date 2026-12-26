// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { Plan } from '../world/plan.js';
import { Ways } from '../world/ways.js';
import { angleBetween, Player } from './player.js';
import {
  FIRES,
  FIXES,
  GUARD,
  MORNINGS,
  PLAYER,
  DRIES_IN,
  SCALDED,
  STAGGERS,
  SUPPLIES,
  TICK,
  TOOLS,
} from './rules.js';
import { Toolbox } from './toolbox.js';
import { Worker } from './worker.js';

const SAYS_LUNCH_EVERY = 5; // seconds
const KICKS_AT = 3; // seconds
const DALE_WAITS = 40; // reading his work order, unless you come back with the printer first
const DOOR_OPENS = 4; // meters a second
const PICKS_UP = 0.9;
const FLOOD_EVERY = 0.3;
const WAKES_WITHIN = 9; // meters, if they can see you
const CALLS_WITHIN = 1.7; // meters from a NOW SERVING sign
const PLATE_RISES = 1.9; // meters a second
const DROPS = ['coffee', 'paper', 'labels', 'charge'];

/**
 * One floor of the building, sixty ticks a second. It knows nothing about a screen, a sound or a mess:
 * it says what has happened, in `takeEvents()`, and others see to that. So the two modes can't be
 * different games, and a test plays both to make sure.
 */
export class Game {
  time = 0;
  stage = 'quiet'; // then `kicked`, `dale`, `after`, and `done`, in the elevator
  workers = [];
  shots = [];
  things;
  coffees = 0;
  complaints = 0;
  served = 0;
  isOnBreak = false;
  remains = []; // what's left of the crew, where each of them stopped
  lamps = {}; // how bright each lamp with a name is, and how bright it should be: `wanted`
  wanted = {};
  fires = []; // on the floor
  called = 0; // numbers, on a floor that has them
  changes = 0; // how often a wall has come down, for whoever draws the light
  busy;
  harmless = false; // nobody hits back
  helpful = false; // the aim helps
  #events = [];
  #seats = 0;
  #saidLunchAt = -Infinity;
  hasGoneOn = false; // past the closet
  #seed;
  #floodAt = 0;
  #aim = { person: null, way: null };

  #burnsAt = 0;
  #driesAt = 0;

  /** `kit` is what the demon has when he comes out of the elevator: see `packUp`. */
  constructor(level, { seed = 7, busy = 'quiet', kit } = {}) {
    this.level = level;
    this.busy = busy;
    this.#seed = seed;
    this.plan = new Plan(level);
    this.ways = new Ways(this.plan);
    this.player = new Player(level.start, this.plan);
    this.player.unpack(kit);
    this.player.unpack(level.kit);
    // A second rope would be no use to anybody.
    const isSpare = ({ kind, tool }) => tool && !TOOLS[kind].runsOn && this.player.tools.has(kind);
    this.things = level.things
      .filter((thing) => !isSpare(thing))
      .map((thing) => ({ ...thing, z: this.#shelf(thing) }));
    this.callers = (level.callers ?? []).map((one) => ({
      ...one,
      z: this.#shelf(one),
      isCalled: false,
    }));
    for (const { lamp } of level.lights) if (lamp) this.lamps[lamp] = this.wanted[lamp] = 1;
    this.posts = (level.posts ?? []).map((post) => ({ ...post, z: this.#shelf(post) }));
    this.dale = level.dale ? new Worker({ kind: 'dale', ...level.dale }, this) : null;
    this.tools = new Toolbox(this);
    this.safe = { ...level.start };
    this.toPlayer = this.ways.flood(this.player);
    if (!level.dale) this.#findTheCrew(kit);
  }

  /** What goes down in the elevator with him. */
  packUp() {
    const { player, tools } = this;
    return {
      tools: [...player.tools],
      supplies: { ...player.supplies },
      patience: player.patience,
      tool: player.tool,
      hasHardcover: player.hasHardcover,
      hasCrackedTheDesk: player.hasCrackedTheDesk,
      cameThrough: tools.volumes.length > 0, // the floor, that is
    };
  }

  /** On a floor without Dale, they're all here from the start. */
  #findTheCrew(kit) {
    this.stage = 'after';
    this.#bring(this.level.later, false);
    // The Tax Code is so heavy that it goes through.
    if (kit?.cameThrough) this.tools.landOn(this.workers.slice(0, 4));
  }

  /** As many of them as the morning has. */
  #bring(crew, isAwake) {
    for (const one of crew.slice(0, Math.ceil(crew.length * this.morning.later))) {
      const worker = new Worker(one, this);
      if (isAwake) worker.begin();
      this.workers.push(worker);
      if (this.tools.codeAt !== null) worker.crush();
    }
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
      if (keys.bell && player.bellWaits === 0) this.#ring();
      if (player.isReady) {
        if (keys.fire && !player.guardedFor) this.tools.use(keys);
        else if (keys.other) this.tools.useOther(keys);
      }
    }
    if (this.time > this.#floodAt) {
      this.#floodAt = this.time + FLOOD_EVERY;
      this.toPlayer = this.ways.flood(player);
    }
    for (const worker of this.workers) worker.step(TICK);
    this.tools.step();
    this.#wakeCrew();
    this.#callNumbers();
    this.#mindTheLake();
    this.#burn();
    this.#moveShots();
    this.#moveDoors();
    this.#lightLamps();
    this.#tellTheStory();
  }

  // What happens, and when.

  #tellTheStory() {
    if (!this.dale) return;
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

  /** The rest of them have been at work in there all along, and haven't heard. */
  #wakeCrew() {
    if (this.stage !== 'after') return;
    const { player } = this;
    const eye = { x: player.x, y: player.y, z: player.eye };
    for (const worker of this.workers) {
      if (worker.mood !== 'waiting' || worker.isDale) continue;
      const isNear = farFrom(worker, player) < WAKES_WITHIN && this.plan.sees(eye, worker.chest);
      if (isNear || worker.wakes === player.room.name) worker.begin();
    }
    if (player.room.name === this.level.wayOn) this.hasGoneOn = true;
    if (player.room.name === 'the elevator' && !this.isOnBreak) {
      this.stage = 'done';
      this.tell('elevator');
    }
  }

  /** Now serving. A piece of the bridge comes up, and somebody has heard. */
  #callNumbers() {
    const { player } = this;
    for (const caller of this.callers) {
      if (caller.isCalled || farFrom(caller, player) > CALLS_WITHIN) continue;
      caller.isCalled = true;
      const [plate] = this.plan.rooms.filter(({ kind, isUp }) => kind === 'plate' && !isUp);
      plate.isUp = true;
      caller.number = ++this.called;
      if (caller.dims) this.wanted[caller.dims] = 0.12;
      this.tell('called', caller);
      this.#bring(caller.brings, true);
      if (this.called < this.callers.length) continue;
      this.#bring(this.level.lastCall, true);
      this.tell('allCalled');
    }
  }

  /** A fire on the floor. If there are too many, the oldest has burned long enough. */
  light({ x, y }) {
    const room = this.plan.roomAt(x, y);
    if (!room || isLake(room) || room.kind === 'solid') return;
    // One fire is enough for any place. It only burns longer.
    const same = this.fires.find((one) => farFrom(one, { x, y }) < FIRES.wide);
    if (same) {
      same.until = this.time + FIRES.lasts;
      return;
    }
    const fire = { x, y, z: room.floor, until: this.time + FIRES.lasts };
    this.fires = [...this.fires, fire].slice(-FIRES.most);
  }

  #burn() {
    const { player, time } = this;
    this.fires = this.fires.filter(({ until }) => time < until);
    if (time < this.#burnsAt || player.isInTheAir) return;
    const fire = this.fires.find(
      (one) => farFrom(one, player) < FIRES.wide && Math.abs(one.z - player.z) < 0.6,
    );
    if (!fire) return;
    this.#burnsAt = time + FIRES.every;
    this.bother(FIRES.harm, { ...fire, isFire: true });
  }

  /** It's rather a nice lake, and nobody is meant to be in it. */
  #mindTheLake() {
    const { player } = this;
    if (isLake(player.room)) {
      if (player.z > player.room.floor + 0.1) return;
      Object.assign(player, { x: this.safe.x, y: this.safe.y, pushX: 0, pushY: 0, speedZ: 0 });
      player.room = this.plan.roomAt(player.x, player.y);
      player.z = player.room.floor;
      const { pit } = this.level;
      if (!this.harmless && this.time > this.#driesAt)
        player.patience = Math.max(1, player.patience - (pit ? pit.harm : SCALDED));
      this.#driesAt = this.time + DRIES_IN;
      this.tell(pit ? 'fellIn' : 'scalded');
    } else if (!player.isInTheAir && this.ways.isOpen(player))
      this.safe = { x: player.x, y: player.y };
    for (const worker of this.workers)
      if (
        worker.isBusy &&
        !worker.floats &&
        isLake(worker.room) &&
        worker.z < worker.room.floor + 0.1
      )
        worker.sink();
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
    if (fix === 'lights') this.wanted.lobby = 0.25;
    // The Tax Code can send him straight to lunch, and there has to be a way on then too.
    if (fix === 'wall' || fix === 'lunch') this.plan.room('the hole in the wall').opening = true;
    if (fix === 'lunch') {
      this.stage = 'after';
      this.#bring(this.level.later, false);
      this.tell('after');
    } else this.#sendCrew(dale.timesDown);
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
    if (reach === Infinity || this.player.tool === 'bell') return false;
    if (this.player.tool === 'rope' && this.postAhead(reach, cone)) return true;
    return this.inFront(reach ?? 20, cone || 0.05).length > 0;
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
    const { player } = this;
    const tool = this.things.find((thing) => thing.tool && this.#canGetTo(thing));
    if (tool) return { what: tool.kind, to: tool };
    if (player.patience < 50) {
      const coffee = this.#closest('coffee');
      if (coffee) return { what: 'coffee', to: coffee };
    }
    if (player.labels === 0 && player.supplies.paper === 0) {
      const more = this.#closest('labels') ?? this.#closest('paper');
      if (more) return { what: more.kind, to: more };
    }
    // Not whoever is on an island, or up on something. They can be seen, and that's all.
    const busy = this.workers.filter((one) => one.isBusy && this.#canGetTo(one));
    const [first] = busy.sort((a, b) => farFrom(player, a) - farFrom(player, b));
    if (first) return { what: 'person', to: first };
    if (this.stage !== 'after') return null;
    const waiting = this.workers.filter((one) => one.mood === 'waiting' && one.holdsTheLift);
    const inTheWay = waiting.sort((a, b) => farFrom(player, a) - farFrom(player, b))[0];
    if (inTheWay) return { what: 'person', to: inTheWay };
    const [caller] = this.callers
      .filter((one) => !one.isCalled)
      .sort((a, b) => this.#stepsTo(a) - this.#stepsTo(b));
    if (caller) return { what: 'number', to: caller };
    return { what: 'elevator', to: this.level.elevator };
  }

  /** On foot, that is, and without going through a door that Dale has a chair against. */
  #canGetTo({ x, y, needsRope, isPastTheCloset }) {
    if (needsRope || (isPastTheCloset && this.stage !== 'after')) return false;
    return this.#stepsTo({ x, y }) >= 0;
  }

  #stepsTo({ x, y }) {
    return this.toPlayer[this.ways.cellAt(x, y)] ?? -1;
  }

  #closest(kind) {
    return this.things
      .filter((thing) => thing.kind === kind && this.#canGetTo(thing))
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
      if (thing.kind === 'hardcover') player.hasHardcover = true;
      if (thing.tool) player.take(thing.kind);
      else if (SUPPLIES[thing.kind]) {
        if (player.supplies[thing.kind] >= SUPPLIES[thing.kind].most) return true;
        player.add(thing.kind);
      }
      this.tell(`got ${thing.kind}`, thing);
      return false;
    });
  }

  #ring() {
    const { player } = this;
    player.bellWaits = TOOLS.bell.wait;
    this.tell('bell');
    this.tools.bell(TOOLS.bell);
  }

  /** Settling somebody with a clipboard is good for the nerves. */
  calmDown(worker) {
    const { player } = this;
    player.patience = Math.min(PLAYER.patience, player.patience + STAGGERS.calms);
    this.tell('settled', worker);
  }

  dropSomething({ x, y, z }) {
    const kind = DROPS[Math.floor(this.random() * DROPS.length)];
    this.things.push({ kind, x, y, z });
  }

  /** A brass post that a rope could be hooked to, nearest to where he's looking. */
  postAhead(reach, cone) {
    const { player, plan } = this;
    const from = { x: player.x, y: player.y, z: player.eye };
    return this.posts
      .filter((post) => {
        const far = farFrom(player, post);
        const off = angleBetween(player.angle, Math.atan2(post.y - player.y, post.x - player.x));
        if (far > reach || far < 1.5 || Math.abs(off) > cone + 0.3 / far) return false;
        return plan.sees(from, { x: post.x, y: post.y, z: post.z + 0.9 });
      })
      .sort((a, b) => farFrom(player, a) - farFrom(player, b))[0];
  }

  /** Somewhere to stand that's between `least` and `most` meters from somebody. */
  somewhereNear({ x, y }, least, most) {
    for (let again = 0; again < 20; again++) {
      const angle = this.random() * Math.PI * 2;
      const far = least + this.random() * (most - least);
      const at = { x: x + Math.cos(angle) * far, y: y + Math.sin(angle) * far };
      const room = this.plan.roomAt(at.x, at.y);
      if (room && room.ceiling - room.floor > 2) return at;
    }
    return this.level.start;
  }

  /** A burst from the extinguisher takes whatever is flying at him out of the air. */
  putOut(reach) {
    const { player } = this;
    const isMissed = (one) => {
      const off = angleBetween(player.angle, Math.atan2(one.y - player.y, one.x - player.x));
      return one.isOurs || farFrom(player, one) > reach || Math.abs(off) > 0.4;
    };
    this.shots = this.shots.filter(isMissed);
    this.fires = this.fires.filter(isMissed);
  }

  inFront(reach, cone) {
    const { player, plan } = this;
    const from = { x: player.x, y: player.y, z: player.eye };
    return this.workers
      .filter((worker) => {
        if (!worker.canBeHit && !(worker.isDale && worker.mood === 'waiting')) return false;
        const far = farFrom(player, worker);
        const to = Math.atan2(worker.y - player.y, worker.x - player.x);
        const off = Math.abs(angleBetween(player.angle, to)) - Math.atan2(worker.broad, far);
        return far - worker.broad <= reach && off <= cone && plan.sees(from, worker.chest);
      })
      .sort((a, b) => farFrom(player, a) - farFrom(player, b));
  }

  /** Nothing can be done to somebody who is at lunch, so say so, now and then. */
  mindHisLunch() {
    const { dale, player } = this;
    if (dale?.mood !== 'seated' || this.time < this.#saidLunchAt + SAYS_LUNCH_EVERY) return;
    const off = angleBetween(player.angle, Math.atan2(dale.y - player.y, dale.x - player.x));
    if (farFrom(dale, player) > 12 || Math.abs(off) > 0.25) return;
    this.#saidLunchAt = this.time;
    this.tell('atLunch', dale);
  }

  /** Somebody has got on your nerves. */
  bother(harm, by) {
    const { player } = this;
    if (this.isOver || this.harmless) return;
    const from = Math.atan2(by.y - player.y, by.x - player.x);
    if (player.hasHardcover) {
      player.hasHardcover = false;
      this.tell('stopped');
      return;
    }
    const isMet = player.guardedFor && !by.isFire;
    if (isMet && Math.abs(angleBetween(player.angle, from)) < GUARD.wide) {
      if (player.guardedFor < GUARD.turnsBack) {
        by.stun?.(GUARD.stuns);
        this.tell('turnedBack');
        return;
      }
      harm *= GUARD.leaves;
      this.tell('blocked');
    }
    player.patience = Math.max(0, player.patience - harm * this.morning.harm);
    this.complaints++;
    this.tell('bothered');
    this.bothered = { side: Math.sin(angleBetween(player.angle, from)), at: this.time };
    if (player.patience > 0) return;
    this.isOnBreak = true;
    this.tell('break');
  }

  // Everything that moves by itself.

  shoot({ x, y, z, size, shots, shot, shotSpeed, harm, fan = 0.17 }) {
    const { player } = this;
    const at = Math.atan2(player.y - y, player.x - x);
    const from = z + size * 0.5;
    const rise = (player.eye - 0.3 - from) / Math.max(1, Math.hypot(player.x - x, player.y - y));
    for (let one = 0; one < shots; one++) {
      const angle = at + (one - (shots - 1) / 2) * fan;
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
        left: shot === 'flame' ? FIRES.reach : 45, // meters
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
      shot.left -= Math.hypot(shot.speedX, shot.speedY) * TICK;
      if (shot.kind === 'flame' && (shot.left < 0 || plan.reach(shot, to) < 1)) {
        this.light(shot);
        return false;
      }
      if (plan.reach(shot, to) < 1) {
        this.tell('missed', shot, { kind: shot.kind });
        return false;
      }
      Object.assign(shot, to);
      if (shot.isOurs) {
        const hit = this.workers.find(
          (one) =>
            one.canBeHit &&
            farFrom(one, shot) < one.broad &&
            Math.abs(shot.z - one.chest.z) < one.size * 0.6,
        );
        hit?.take(6, 6, player);
        return !hit && farFrom(player, shot) < 45;
      }
      const beside = farFrom(player, shot) < player.radius + 0.18;
      if (beside && shot.z > player.z && shot.z < player.eye + 0.3) {
        const by = { x: shot.x - shot.speedX, y: shot.y - shot.speedY };
        const from = Math.atan2(by.y - player.y, by.x - player.x);
        const isMet = Math.abs(angleBetween(player.angle, from)) < GUARD.wide;
        if (isMet && player.guardedFor && player.guardedFor < GUARD.turnsBack) {
          this.tools.turnBack(shot);
          this.tell('turnedBack');
          return true;
        }
        this.bother(shot.harm, by);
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
        const wanted =
          this.#isUnlocked(room) &&
          [this.player, ...this.workers].some((one) => farFrom(one, { x, y }) < 2.3);
        if (wanted !== Boolean(room.opening)) this.tell('door', { x, y, z: 1 });
        room.opening = wanted;
      } else if (room.kind === 'plate') {
        if (!room.isUp || room.floor === room.risesTo) continue;
        room.floor = Math.min(room.risesTo, room.floor + PLATE_RISES * TICK);
        if (room.floor === room.risesTo) this.ways.survey();
        continue;
      } else if (room.kind !== 'gate' && room.kind !== 'patch') continue;
      const was = room.ceiling;
      const to = room.opening ? room.opensTo : room.floor;
      const far = (room.kind === 'door' ? DOOR_OPENS : 9) * TICK;
      room.ceiling += Math.sign(to - was) * Math.min(Math.abs(to - was), far);
      if (room.kind !== 'patch' || was >= to || room.ceiling !== to) continue;
      this.ways.survey();
      this.changes++;
    }
  }

  /** The closet's back door is Dale's until lunch, and the elevator is the crew's until they're done. */
  #isUnlocked({ locked }) {
    if (!locked) return true;
    if (this.stage !== 'after') return this.stage === 'done';
    if (locked === 'dale') return true;
    return !this.workers.some(
      (one) => one.holdsTheLift && one.mood !== 'seated' && one.mood !== 'down',
    );
  }

  /** When Dale has seen to the lights, or somebody has called a number, they go down slowly. */
  #lightLamps() {
    const { lamps, wanted } = this;
    for (const name of Object.keys(lamps)) {
      const off = wanted[name] - lamps[name];
      lamps[name] += Math.sign(off) * Math.min(Math.abs(off), TICK * 0.7);
    }
  }
}

export function farFrom(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** A piece of the bridge that's still under the fire is only the bottom of the pit. */
function isLake({ look, kind, isUp }) {
  return look.floor === 'fire' || (kind === 'plate' && !isUp);
}

function middleOf({ corners }) {
  const total = corners.reduce(([x, y], corner) => [x + corner[0], y + corner[1]], [0, 0]);
  return total.map((sum) => sum / corners.length);
}
