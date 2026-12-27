// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { Chart } from '../world/chart.js';
import { Plan } from '../world/plan.js';
import { Ways } from '../world/ways.js';
import { Ally } from './ally.js';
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
const ARRIVES_APART = 1.1; // meters, from anybody else
const SITS_APART = 0.95;
const DOOR_OPENS = 4; // meters a second
const PICKS_UP = 0.9;
const FLOOD_EVERY = 0.3;
const LOOKS_EVERY = 0.1;
const WAKES_WITHIN = 9; // meters, if they can see you
const CALLS_WITHIN = 1.7; // meters from a NOW SERVING sign
const WORKS_WITHIN = 2.4; // meters from something that takes a while, so that there's room to fight
const PLATE_RISES = 1.9; // meters a second
const PRESENTS_WITHIN = 2.3; // meters, to hand somebody a form
const READS_FOR = 4.5; // seconds. He reads the brackets too
const FORM_STOPS_HIM = 5;
const BELT_LIFT = 0.1; // meters off a belt, and it has let go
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
  exit = null; // the way that he left by: see `exits` in a level
  boss = null; // whoever gets up again. In the lobby, and usually, that's Dale
  ally = null;
  #entered = new Set(); // rooms where something has been said
  #readAt = null;
  busy;
  harmless = false; // nobody hits back
  helpful = false; // the aim helps
  #events = [];
  #seats = 0;
  #saidLunchAt = -Infinity;
  #hasStamped = false; // with the second button, which is still down
  hasGoneOn = false; // past the closet
  #seed;
  #floodAt = 0;
  #aim = { person: null, way: null };

  #looksAt = 0; // around, for the map
  #burnsAt = 0;
  #driesAt = 0;

  /** `kit` is what the demon has when he comes out of the elevator: see `packUp`. */
  constructor(level, { seed = 7, busy = 'quiet', kit, chart } = {}) {
    this.level = level;
    this.busy = busy;
    this.#seed = seed;
    this.plan = new Plan(level);
    for (const room of this.plan.rooms) if (room.needs && room.kind !== 'patch') room.isShut = true;
    this.ways = new Ways(this.plan);
    this.chart = new Chart(this.plan, chart);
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
    const boss = level.boss ?? (level.dale && { kind: 'dale', ...level.dale });
    if (boss) this.boss = new Worker(boss, this);
    if (level.ally) this.ally = new Ally(level.ally, this);
    this.tools = new Toolbox(this);
    this.safe = { ...level.start };
    this.toPlayer = this.ways.flood(this.player);
    if (!level.dale) this.#findTheCrew(kit);
  }

  get dale() {
    return this.boss?.isDale ? this.boss : null;
  }

  /** Whether there's somebody here who gets up again, and will. */
  get isBossHere() {
    const { boss } = this;
    return Boolean(
      boss && this.workers.includes(boss) && !this.isBossBeaten && boss.mood !== 'waiting',
    );
  }

  get isBossBeaten() {
    return this.boss?.mood === 'seated';
  }

  /** Whether the archangel has the form in his hand. Everybody waits to see what he'll do. */
  get isReading() {
    return this.#readAt !== null;
  }

  /** How often he has to go down before he stays there. */
  get bossTimes() {
    return this.level.boss?.fixes.length ?? FIXES.length;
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
      forms: player.forms,
      cameThrough: tools.volumes.length > 0, // the floor, that is
    };
  }

  /** On a floor without Dale, they're all here from the start. */
  #findTheCrew(kit) {
    this.stage = 'after';
    this.#bring(this.level.later ?? [], false);
    // The Tax Code is so heavy that it goes through.
    if (kit?.cameThrough) this.tools.landOn(this.workers.slice(0, 4));
  }

  /** As many of them as the morning has. */
  #bring(crew, isAwake) {
    for (const one of crew.slice(0, Math.ceil(crew.length * this.morning.later))) {
      const worker = this.#arrive(one);
      if (isAwake) worker.begin();
      this.workers.push(worker);
      if (this.tools.codeAt !== null) worker.crush();
    }
  }

  get morning() {
    return MORNINGS[this.busy];
  }

  get crewSize() {
    return this.workers.filter(({ isBoss }) => !isBoss).length;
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
    this.#events.push({ name, x, y, z, about, says: this.level.says?.[name], ...more });
  }

  /**
   * The stamp has a key of its own. And when somebody frozen is within reach, the second button is the
   * stamp too, until it's let go, or the rest of the tank would go off a moment later.
   */
  #wantsToStamp({ stamp, other }) {
    const isForHim = Boolean(other && this.tools.frozenInReach);
    this.#hasStamped = isForHim || Boolean(other && this.#hasStamped);
    return stamp || isForHim;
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
      if (this.#wantsToStamp(keys)) this.tools.stamp();
      if (player.isReady) {
        if (keys.fire && !player.guardedFor) this.tools.use(keys);
        else if (keys.other && !this.#hasStamped) this.tools.useOther(keys);
      }
    }
    if (this.time > this.#floodAt) {
      this.#floodAt = this.time + FLOOD_EVERY;
      this.toPlayer = this.ways.flood(player);
    }
    if (this.time > this.#looksAt) {
      this.#looksAt = this.time + LOOKS_EVERY;
      this.chart.look(player, this.places);
    }
    for (const worker of this.workers) worker.step(TICK);
    this.ally?.step(TICK);
    this.#ride();
    this.tools.step();
    this.#wakeCrew();
    this.#callNumbers();
    this.#unlock();
    this.#expectTheBoss();
    this.#leave();
    this.#mindTheLake();
    this.#burn();
    this.#moveShots();
    this.#moveDoors();
    this.#lightLamps();
    this.#tellTheStory();
  }

  /** What a map would have on it: whatever there is to do, and the ways out. */
  get places() {
    const { callers, openCallers, level } = this;
    const goals = callers
      .map((one, number) => ({ one, name: `goal ${number}` }))
      .filter(({ one }) => !one.isHidden || one.isCalled || openCallers.includes(one))
      .map(({ one: { x, y, z, isCalled }, name }) => ({ name, x, y, z, isDone: isCalled }));
    const { x, y } = level.elevator;
    return [...goals, { name: 'way out', x, y, z: this.#shelf({ x, y }), isWay: true }];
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
      const isBothered = this.dale.mood !== 'waiting';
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
      if (worker.mood !== 'waiting' || worker.isBoss) continue;
      const isNear = farFrom(worker, player) < WAKES_WITHIN && this.plan.sees(eye, worker.chest);
      if (isNear || worker.wakes === player.room.name) worker.begin();
    }
    if (player.room.name === this.level.wayOn) this.hasGoneOn = true;
    const says = this.level.says?.rooms?.[player.room.name];
    if (!says || this.#entered.has(says)) return;
    this.#entered.add(says);
    this.tell('noticed', player, { says });
  }

  #leave() {
    if (this.stage !== 'after' || this.isOnBreak) return;
    const { exits = [{ room: 'the elevator' }] } = this.level;
    this.exit = exits.find(({ room }) => room === this.player.room.name) ?? null;
    if (!this.exit) return;
    this.stage = 'done';
    this.tell('elevator', this.player, this.exit.says ? { says: this.exit.says } : {});
  }

  /** Belts carry whoever stands on them, and a vent throws them at the ceiling. */
  #ride() {
    for (const one of [this.player, ...this.workers]) {
      const { belt, lifts, floor } = one.room;
      if ((!belt && !lifts) || one.mood === 'seated' || one.floats || one.z > floor + BELT_LIFT)
        continue;
      if (belt) this.plan.move(one, belt[0] * TICK, belt[1] * TICK);
      else if (one === this.player && one.speedZ <= 0) {
        one.fly(one.angle, 0, lifts);
        this.tell('lifted');
      }
    }
  }

  /** A door that needs something opens for good once it has it, and so does a wall that has Dale. */
  #unlock() {
    for (const room of this.plan.rooms) {
      const { needs, kind } = room;
      if (!needs || room.isUnlocked) continue;
      if (this.called < (needs.called ?? 0) || (needs.boss && !this.isBossBeaten)) continue;
      room.isUnlocked = true;
      const [x, y] = middleOf(room);
      if (kind !== 'door') room.opening = true;
      if (kind !== 'patch') {
        room.isShut = false;
        this.ways.survey();
      }
      this.tell('unlocked', { x, y, z: room.floor + 1 }, room.says ? { says: room.says } : {});
    }
  }

  /** He turns up when enough has been done, or when somebody walks in on him. */
  #expectTheBoss() {
    const { boss, level, player } = this;
    if (!level.boss || this.stage !== 'after') return;
    if (!this.workers.includes(boss)) {
      const { called, room } = level.boss.comes;
      if (room ? player.room.name !== room : this.called < called) return;
      this.workers.push(boss);
      boss.begin();
      this.tell('bossComes', boss);
      if (this.tools.codeAt !== null) boss.crush();
    }
    if (!boss.isUntouchable) return;
    if (this.#readAt === null) {
      if (this.called < this.callers.length || farFrom(boss, player) > PRESENTS_WITHIN) return;
      this.#readAt = this.time;
      boss.read();
      this.shots = [];
      this.tell('presented', boss);
      for (const worker of this.workers) if (worker !== boss) worker.stop();
    } else if (this.time > this.#readAt + READS_FOR) {
      this.stage = 'done';
      this.tell('signed', boss);
    }
  }

  /** What can be done now. Some things can only be done after others. */
  get openCallers() {
    return this.callers.filter(({ isCalled, after = 0 }) => !isCalled && this.called >= after);
  }

  /**
   * What there is to do on a floor: numbers to call, levers to pull, a word to sew back on. Walk up to
   * one, and it's done, or it `takes` some seconds of standing there. Something opens, and somebody hears.
   */
  #callNumbers() {
    const { player } = this;
    this.working = null;
    for (const caller of this.openCallers) {
      const near = caller.takes ? WORKS_WITHIN : CALLS_WITHIN;
      if (farFrom(caller, player) > near || Math.abs(caller.z - player.z) > 1.3) continue;
      if (caller.takes) {
        this.working = caller;
        if (!caller.part) this.tell('working', caller);
        caller.part = Math.min(1, (caller.part ?? 0) + TICK / caller.takes);
        if (caller.part < 1) continue;
      }
      caller.isCalled = true;
      const plate = this.plan.rooms.find(({ kind, isUp }) => kind === 'plate' && !isUp);
      if (plate) plate.isUp = true;
      caller.number = ++this.called;
      if (caller.dims) this.wanted[caller.dims] = 0.12;
      this.tell('called', caller, caller.says ? { says: caller.says } : {});
      this.#bring(caller.brings ?? [], true);
      if (this.called < this.callers.length) continue;
      this.#bring(this.level.lastCall ?? [], true);
      this.tell('allCalled');
    }
    if (this.working?.isCalled) this.working = null;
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
      const worker = this.#arrive(one);
      worker.begin();
      this.workers.push(worker);
    }
  }

  /** Whenever he succeeds at anything, he finds something else that needs doing. */
  whileHeIsInThere(dale) {
    if (this.level.boss) return this.#fixSomething(dale);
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

  /** The same, on any floor but the lobby, where it's written down in the level. */
  #fixSomething(boss) {
    const { fixes } = this.level.boss;
    const { says, dims, brings = [] } = fixes[Math.min(boss.timesDown, fixes.length) - 1];
    this.tell('fix', boss, { says });
    if (dims) this.wanted[dims] = 0.25;
    this.#bring(brings, true);
    return boss.timesDown >= fixes.length ? 'lunch' : 'fix';
  }

  /** They were always hollow. */
  leaveRemains({ x, y, z, kind, size, room }) {
    const left = { x, y, z, kind, size, room, isScattered: false };
    this.remains.push(left);
    this.served++;
    return left;
  }

  /** A chair, or when they're all taken, some of the floor beside one. */
  takeSeat() {
    const { seats } = this.level;
    const number = this.#seats++;
    const seat = seats[number % seats.length];
    if (number < seats.length) return seat;
    const seated = this.workers.filter(({ mood }) => mood === 'seated');
    return this.#roomBeside(seat, SITS_APART, [...seated, ...seats]);
  }

  /** Somebody new, where the level says, or as near to it as there's room. */
  #arrive(one) {
    const others = this.workers.filter(({ mood }) => mood !== 'seated' && mood !== 'down');
    return new Worker({ ...one, ...this.#roomBeside(one, ARRIVES_APART, others) }, this);
  }

  /** The place itself if it's free, and otherwise around and around it, in the same room, until one is. */
  #roomBeside({ x, y }, apart, others) {
    const { plan, ways } = this;
    const room = plan.roomAt(x, y);
    const isFree = (at) => others.every((other) => farFrom(at, other) >= apart);
    if (isFree({ x, y })) return { x, y };
    for (let turn = 1; turn < 160; turn++) {
      const far = 0.42 * Math.sqrt(turn) * apart;
      const at = { x: x + Math.cos(turn * 2.4) * far, y: y + Math.sin(turn * 2.4) * far };
      if (plan.roomAt(at.x, at.y) === room && ways.isOpen(at) && isFree(at)) return at;
    }
    return { x, y };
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

  /** The nearest person who could be hit from here, and would mind. */
  nearest() {
    const { player } = this;
    const from = { x: player.x, y: player.y, z: player.eye };
    return this.workers
      .filter((one) => one.isBusy && !one.isUntouchable && this.plan.sees(from, one.chest))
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
    const busy = this.workers.filter(
      (one) => one.isBusy && !one.isUntouchable && this.#canGetTo(one),
    );
    const [first] = busy.sort((a, b) => farFrom(player, a) - farFrom(player, b));
    if (first) return { what: 'person', to: first };
    if (this.stage !== 'after') return null;
    const waiting = this.workers.filter((one) => one.mood === 'waiting' && one.holdsTheLift);
    const inTheWay = waiting.sort((a, b) => farFrom(player, a) - farFrom(player, b))[0];
    if (inTheWay) return { what: 'person', to: inTheWay };
    if (this.isBossHere && this.boss.isUntouchable && !this.openCallers.length)
      return { what: 'form', to: this.boss };
    const [caller] = this.openCallers
      .filter((one) => this.#canGetTo(one))
      .sort((a, b) => this.#stepsTo(a) - this.#stepsTo(b));
    if (caller) return { what: 'number', to: caller };
    const { boss, level } = this;
    if (level.boss && !this.isBossBeaten && !this.workers.includes(boss))
      return { what: 'person', to: boss };
    return { what: 'elevator', to: level.elevator };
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
      if (thing.kind === 'form') player.forms++;
      if (thing.kind === 'cake') player.patience = PLAYER.patience;
      if (thing.tool) player.take(thing.kind);
      else if (SUPPLIES[thing.kind]) {
        if (player.supplies[thing.kind] >= SUPPLIES[thing.kind].most) return true;
        player.add(thing.kind);
      }
      this.tell(`got ${thing.kind}`, thing, thing.says ? { says: thing.says } : {});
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
        if (!worker.canBeHit) return false;
        const far = farFrom(player, worker);
        const to = Math.atan2(worker.y - player.y, worker.x - player.x);
        const off = Math.abs(angleBetween(player.angle, to)) - Math.atan2(worker.broad, far);
        return far - worker.broad <= reach && off <= cone && plan.sees(from, worker.chest);
      })
      .sort((a, b) => farFrom(player, a) - farFrom(player, b));
  }

  /** Nothing can be done to somebody who is at lunch, so say so, now and then. */
  mindHisLunch() {
    const { dale, ally, player } = this;
    if (ally && this.time > this.#saidLunchAt + SAYS_LUNCH_EVERY && !this.isOnSomebody) {
      const off = angleBetween(player.angle, Math.atan2(ally.y - player.y, ally.x - player.x));
      if (farFrom(ally, player) < 9 && Math.abs(off) < 0.2) {
        this.#saidLunchAt = this.time;
        this.tell('ours', ally);
      }
    }
    if (dale?.mood !== 'seated' || this.time < this.#saidLunchAt + SAYS_LUNCH_EVERY) return;
    const off = angleBetween(player.angle, Math.atan2(dale.y - player.y, dale.x - player.x));
    if (farFrom(dale, player) > 12 || Math.abs(off) > 0.25) return;
    this.#saidLunchAt = this.time;
    this.tell('atLunch', dale);
  }

  /** Somebody has got on your nerves. */
  bother(harm, by) {
    const { player } = this;
    if (this.isOver || this.harmless || this.isReading) return;
    // He can't pass a blank form without stopping to see whether it's filled in.
    if (by.isUntouchable && player.forms > 0) {
      player.forms--;
      by.stun(FORM_STOPS_HIM);
      this.tell('blankForm', by);
      return;
    }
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

  /** Somebody on our side, at somebody who isn't. */
  shootFor(from, to, harm) {
    const [x, y, z] = [from.x, from.y, from.z + from.size * 0.5];
    const far = Math.max(1, Math.hypot(to.x - x, to.y - y));
    const speed = 13;
    this.shots.push({
      kind: 'estimate',
      x,
      y,
      z,
      speedX: ((to.x - x) / far) * speed,
      speedY: ((to.y - y) / far) * speed,
      speedZ: ((to.chest.z - z) / far) * speed,
      harm,
      left: 45,
      isOurs: true,
      ours: harm,
      from: { x, y },
    });
    this.tell('estimate', from);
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
        hit?.take(shot.ours ?? 6, 6, shot.from ?? player);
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
      return shot.z > -9 && farFrom(player, shot) < 45;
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
  #isUnlocked({ locked, isShut }) {
    if (isShut) return false;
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
