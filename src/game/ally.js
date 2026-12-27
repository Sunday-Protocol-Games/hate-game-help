// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { angleBetween, settle } from './player.js';
import { PEOPLE } from './rules.js';

const FOLLOWS_FROM = 3.6; // meters
const SHOOTS_WITHIN = 14;
const RESTS = 2.6;
const AIMS_FOR = 0.35;
const TURNS = 6;
const LOST_AT = 26; // meters, or somewhere that he can't walk from
const LOST_FOR = 2.5; // seconds
const TALKS_EVERY = 24;
const HARM = 3;

/**
 * Dale, once he has read the rest of his work order. He goes where you go, and shoots estimates at
 * whoever is there. Nothing hurts him, nothing thanks him, and he has a remark about the shelves.
 */
export class Ally {
  kind = 'dale';
  look = 'dale';
  mood = 'hunting';
  walked = 0;
  fall = 0;
  badges = 1;
  chill = 0;
  angle = Math.PI / 2;
  #readyAt = 1;
  #aimsUntil = 0;
  #target = null;
  #lost = 0;
  #saysAt = TALKS_EVERY / 2;
  #said = 0;

  constructor({ x, y, says = [] }, game) {
    const { size, radius, speed } = PEOPLE.dale;
    Object.assign(this, { x, y, says, game, size, radius, speed: speed * 1.9 });
    this.room = game.plan.roomAt(x, y);
    this.z = this.room.floor;
  }

  get chest() {
    return { x: this.x, y: this.y, z: this.z + this.size * 0.6 };
  }

  step(dt) {
    const { game } = this;
    const { player } = game;
    const far = Math.hypot(player.x - this.x, player.y - this.y);
    if (this.#target) this.#aim(dt);
    else {
      this.#target = game.time > this.#readyAt && !game.isReading ? this.#nearest() : null;
      if (this.#target) this.#aimsUntil = game.time + AIMS_FOR;
      else if (far > FOLLOWS_FROM) this.#follow(dt);
    }
    this.mood = this.#target ? 'windup' : 'hunting';
    const isLost = far > LOST_AT || game.toPlayer[game.ways.cellAt(this.x, this.y)] === -1;
    this.#lost = isLost ? this.#lost + dt : 0;
    if (this.#lost > LOST_FOR) this.#catchUp();
    if (!this.#target && game.time > this.#saysAt) this.#talk();
    settle(this, dt, game.plan.gravity);
  }

  #nearest() {
    const { workers, plan } = this.game;
    const far = (one) => Math.hypot(one.x - this.x, one.y - this.y);
    return (
      workers
        .filter((one) => one.isBusy && !one.isUntouchable && far(one) < SHOOTS_WITHIN)
        .sort((a, b) => far(a) - far(b))
        .find((one) => plan.sees(this.chest, one.chest)) ?? null
    );
  }

  #aim(dt) {
    const { game } = this;
    this.#face(this.#target, dt);
    if (game.time < this.#aimsUntil) return;
    game.shootFor(this, this.#target, HARM);
    this.#target = null;
    this.#readyAt = game.time + RESTS;
  }

  #follow(dt) {
    const { game } = this;
    const to = game.ways.toward(game.toPlayer, this, 2);
    this.#face(to, dt);
    const [x, y] = [this.x, this.y];
    game.plan.move(
      this,
      Math.cos(this.angle) * this.speed * dt,
      Math.sin(this.angle) * this.speed * dt,
    );
    this.walked += Math.hypot(this.x - x, this.y - y);
  }

  /** Nobody ever sees how he does it. */
  #catchUp() {
    const { game } = this;
    const at = game.somewhereNear(game.player, 2, 5);
    if (!game.ways.isOpen(at) || game.toPlayer[game.ways.cellAt(at.x, at.y)] < 0) return;
    Object.assign(this, { x: at.x, y: at.y, room: game.plan.roomAt(at.x, at.y) });
    this.z = this.room.floor;
    this.#lost = 0;
  }

  #talk() {
    const { game, says } = this;
    this.#saysAt = game.time + TALKS_EVERY;
    if (says.length) game.tell('ally', this, { says: says[this.#said++ % says.length] });
  }

  #face({ x, y }, dt) {
    const off = angleBetween(this.angle, Math.atan2(y - this.y, x - this.x));
    this.angle += Math.sign(off) * Math.min(Math.abs(off), TURNS * dt);
  }
}
