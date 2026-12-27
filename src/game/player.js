// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { GUARD, HOP, PLAYER, SUPPLIES, TOOLS, TOOL_NAMES } from './rules.js';

const QUICK_TURN = 9; // radians a second, when somebody asks to be faced
const FALLING = 14;
const TILTS = 1.1; // a second, with a key held
const MOST_TILT = 0.55; // about 29 degrees, up or down
const HEAD = 1.7;
const RIDES = 2.1; // times as fast, on the floor buffer

/** The demon at the front desk. */
export class Player {
  radius = PLAYER.radius;
  patience = PLAYER.patience;
  supplies = Object.fromEntries(Object.keys(SUPPLIES).map((name) => [name, 0]));
  tools = new Set(['clipboard', 'bell', 'mop']);
  tool = 'clipboard';
  tilt = 0; // how far up he's looking: meters, for each meter ahead
  waits = 0; // until the tool can be used again
  bellWaits = 0;
  used = 9; // seconds since a tool was
  stamped = 9; // and since the stamp was
  walked = 0;
  pushX = 0;
  pushY = 0;
  speedZ = 0;
  isHopping = false;
  #hopFrom = 0; // how high the floor was
  #lent = 0; // how much of his height is only from a hop, in meters
  #wantsToHop = 0; // seconds more
  hasHardcover = false; // it stops one thing, whatever it is
  hasCrackedTheDesk = false;
  forms = 0; // blank ones
  isRiding = 0; // seconds more
  guardedFor = 0; // seconds that the clipboard has been held up, or 0

  constructor({ x, y, angle }, plan) {
    Object.assign(this, { x, y, angle, plan });
    this.room = plan.roomAt(x, y);
    this.z = this.room.floor;
  }

  get eye() {
    return this.z + PLAYER.eye;
  }

  get labels() {
    return this.supplies.labels;
  }

  get isInTheAir() {
    return this.z > this.room.floor + 0.05;
  }

  /** Thrown, by something of his own. */
  fly(angle, push, up) {
    // The two of them together would get him anywhere, so what the hop gave him is taken off again.
    if (this.isHopping) {
      this.#lent = Math.max(0, this.z - this.#hopFrom);
      this.speedZ = 0;
    }
    this.isHopping = false;
    this.pushX += Math.cos(angle) * push;
    this.pushY += Math.sin(angle) * push;
    this.speedZ = Math.max(this.speedZ, 0) + up;
    this.z += 0.02;
  }

  /**
   * How high he is, for climbing. A hop doesn't count, or he could get to every ledge without the rope, and
   * the rope would be no use to anybody.
   */
  get footing() {
    return this.isHopping ? Math.min(this.z, this.#hopFrom) : this.z - this.#lent;
  }

  /** Not from the air. But whoever asks a moment before he lands means it. */
  #hop(wants, dt) {
    this.#wantsToHop = wants ? HOP.early : Math.max(0, this.#wantsToHop - dt);
    if (!this.#wantsToHop || this.isInTheAir || this.speedZ > 0 || this.isRiding) return;
    this.#wantsToHop = 0;
    this.isHopping = true;
    this.#hopFrom = this.z;
    this.speedZ = HOP.up;
    this.z += 0.001;
  }

  /** Whatever he has already is never made less. */
  unpack({ tools = [], supplies = {}, patience = 0, tool, ...more } = {}) {
    for (const name of tools) this.tools.add(name);
    for (const [name, has] of Object.entries(supplies))
      this.supplies[name] = Math.max(this.supplies[name], has);
    if (tool) {
      this.patience = patience; // from upstairs
      this.tool = tool;
    } else this.patience = Math.max(this.patience, patience);
    this.forms = Math.max(this.forms, more.forms ?? 0);
    Object.assign(this, {
      hasHardcover: this.hasHardcover || Boolean(more.hasHardcover),
      hasCrackedTheDesk: this.hasCrackedTheDesk || Boolean(more.hasCrackedTheDesk),
    });
  }

  add(supply, amount = SUPPLIES[supply].each) {
    this.supplies[supply] = Math.min(SUPPLIES[supply].most, this.supplies[supply] + amount);
  }

  take(tool) {
    this.tools.add(tool);
    this.tool = tool;
    const { runsOn } = TOOLS[tool];
    if (runsOn) this.add(runsOn, SUPPLIES[runsOn].withTool);
  }

  step(keys, dt, faced) {
    this.waits = Math.max(0, this.waits - dt);
    this.bellWaits = Math.max(0, this.bellWaits - dt);
    this.used += dt;
    this.stamped += dt;
    this.#turn(keys, dt, faced);
    this.guardedFor =
      keys.other && TOOLS[this.tool].guards && this.waits === 0 ? this.guardedFor + dt : 0;
    this.isRiding = Math.max(0, this.isRiding - dt);
    const ahead = this.isRiding ? 1 : (keys.ahead ?? 0);
    const side = keys.side ?? 0;
    const both = Math.max(1, Math.hypot(ahead, side));
    const pace = this.isRiding ? RIDES : this.guardedFor ? GUARD.slows : keys.run ? PLAYER.run : 1;
    const drag = this.isHopping && this.room.look.floor === 'fire' ? HOP.overFire : 1; // he looks down
    const far = (PLAYER.speed * pace * drag * dt) / both;
    const [cos, sin] = [Math.cos(this.angle), Math.sin(this.angle)];
    const [fromX, fromY] = [this.x, this.y];
    this.plan.move(this, (cos * ahead - sin * side) * far, (sin * ahead + cos * side) * far);
    this.walked += Math.hypot(this.x - fromX, this.y - fromY);
    this.#hop(keys.hop, dt);
    this.#fly(dt);
    this.#choose(keys);
  }

  #fly(dt) {
    if (Math.abs(this.pushX) + Math.abs(this.pushY) > 0.05)
      this.plan.move(this, this.pushX * dt, this.pushY * dt);
    const slows = Math.exp((this.isInTheAir ? -1.6 : -7) * dt);
    this.pushX *= slows;
    this.pushY *= slows;
    const { floor, ceiling } = this.room;
    if (this.z < floor && this.speedZ <= 0) {
      this.z = Math.min(floor, this.z + 4 * dt);
      this.isHopping = false;
      this.#lent = 0;
      this.speedZ = 0;
      return;
    }
    if (this.z === floor && this.speedZ <= 0) {
      this.isHopping = false;
      this.#lent = 0;
      return;
    }
    this.speedZ -= FALLING * this.plan.gravity * dt;
    this.z = Math.min(this.z + this.speedZ * dt, Math.max(floor, ceiling - HEAD));
    if (this.z > floor || this.speedZ > 0) return;
    this.z = floor;
    this.speedZ = 0;
  }

  #turn(keys, dt, faced) {
    this.angle += (keys.turn ?? 0) * PLAYER.turn * dt + (keys.look ?? 0);
    const tilt = this.tilt + (keys.tilt ?? 0) + (keys.up ?? 0) * TILTS * dt;
    this.tilt = Math.max(-MOST_TILT, Math.min(MOST_TILT, tilt));
    if (faced === null) return;
    this.tilt -= Math.sign(this.tilt) * Math.min(Math.abs(this.tilt), TILTS * 2 * dt);
    const off = angleBetween(this.angle, faced);
    this.angle += Math.sign(off) * Math.min(Math.abs(off), QUICK_TURN * dt);
  }

  #choose({ tool, next }) {
    if (tool && this.tools.has(tool)) this.tool = tool;
    if (!next) return;
    const has = TOOL_NAMES.filter((name) => this.hasSome(name));
    const step = next < 0 ? has.length - 1 : 1;
    this.tool = has[(Math.max(0, has.indexOf(this.tool)) + step) % has.length];
  }

  /** Whether he has a tool, and anything to put in it. */
  hasSome(tool) {
    const { runsOn } = TOOLS[tool];
    return this.tools.has(tool) && (!runsOn || this.supplies[runsOn] > 0);
  }

  get isReady() {
    return this.tool === 'bell' ? this.bellWaits === 0 : this.waits === 0;
  }

  useTool(wait = TOOLS[this.tool].wait) {
    this.used = 0;
    if (this.tool === 'bell') this.bellWaits = TOOLS.bell.wait;
    this.waits = this.tool === 'bell' ? 0.4 : wait;
  }
}

/** Feet go up a step smoothly, and down one at the speed of falling. */
export function settle(body, dt, gravity = 1) {
  const { floor } = body.room;
  if (body.z <= floor) {
    body.z = Math.min(floor, body.z + 4 * dt);
    body.fall = 0;
  } else {
    body.fall += FALLING * gravity * dt;
    body.z = Math.max(floor, body.z - body.fall * dt);
  }
}

/** The angle from one way to another, the short way round. */
export function angleBetween(from, to) {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}
