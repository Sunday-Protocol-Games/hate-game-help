// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { PLAYER, TOOLS, TOOL_NAMES } from './rules.js';

const QUICK_TURN = 9; // radians a second, when somebody asks to be faced
const FALLING = 14;

/** The demon at the front desk. */
export class Player {
  radius = PLAYER.radius;
  patience = PLAYER.patience;
  labels = 0;
  tools = new Set(['clipboard', 'bell', 'mop']);
  tool = 'clipboard';
  waits = 0; // until the tool can be used again
  bellWaits = 0;
  used = 9; // seconds since a tool was
  walked = 0;
  fall = 0;

  constructor({ x, y, angle }, plan) {
    Object.assign(this, { x, y, angle, plan });
    this.room = plan.roomAt(x, y);
    this.z = this.room.floor;
  }

  get eye() {
    return this.z + PLAYER.eye;
  }

  step(keys, dt, faced) {
    this.waits = Math.max(0, this.waits - dt);
    this.bellWaits = Math.max(0, this.bellWaits - dt);
    this.used += dt;
    this.#turn(keys, dt, faced);
    const [ahead, side] = [keys.ahead ?? 0, keys.side ?? 0];
    const both = Math.max(1, Math.hypot(ahead, side));
    const far = (PLAYER.speed * (keys.run ? PLAYER.run : 1) * dt) / both;
    const [cos, sin] = [Math.cos(this.angle), Math.sin(this.angle)];
    const [fromX, fromY] = [this.x, this.y];
    this.plan.move(this, (cos * ahead - sin * side) * far, (sin * ahead + cos * side) * far);
    this.walked += Math.hypot(this.x - fromX, this.y - fromY);
    settle(this, dt);
    this.#choose(keys);
  }

  #turn(keys, dt, faced) {
    this.angle += (keys.turn ?? 0) * PLAYER.turn * dt + (keys.look ?? 0);
    if (faced === null) return;
    const off = angleBetween(this.angle, faced);
    this.angle += Math.sign(off) * Math.min(Math.abs(off), QUICK_TURN * dt);
  }

  #choose({ tool, next }) {
    if (tool && this.tools.has(tool)) this.tool = tool;
    if (!next) return;
    const has = TOOL_NAMES.filter((name) => this.tools.has(name));
    this.tool = has[(has.indexOf(this.tool) + 1) % has.length];
  }

  get isReady() {
    return this.tool === 'bell' ? this.bellWaits === 0 : this.waits === 0;
  }

  useTool() {
    this.used = 0;
    if (this.tool === 'bell') this.bellWaits = TOOLS.bell.wait;
    this.waits = this.tool === 'bell' ? 0.4 : TOOLS[this.tool].wait;
  }
}

/** Feet go up a step smoothly, and down one at the speed of falling. */
export function settle(body, dt) {
  const { floor } = body.room;
  if (body.z <= floor) {
    body.z = Math.min(floor, body.z + 4 * dt);
    body.fall = 0;
  } else {
    body.fall += FALLING * dt;
    body.z = Math.max(floor, body.z - body.fall * dt);
  }
}

/** The angle from one way to another, the short way round. */
export function angleBetween(from, to) {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}
