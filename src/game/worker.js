// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { angleBetween, settle } from './player.js';
import {
  BADGES_TO_BLIND,
  BLIND_FOR,
  CHARGES,
  DOWN_FOR,
  FREEZES,
  HURRIED,
  LOOKS_AT_BELL,
  PEOPLE,
  STAGGERS,
} from './rules.js';

const FLINCH = 0.3;
const THINKS_EVERY = 0.35;
const TURNS = 7;
const FIXES_FOR = 2.4;

/**
 * Dale, or one of his crew. `mood` is what he's doing:
 *
 * `waiting` outside, `hunting`, `windup` before he does something, `flinching`, `looking` at the bell,
 * `blind` with badges, `frozen`, `staggered` (nearly finished), `down`, `fixing` (only Dale), and
 * `seated`.
 */
export class Worker {
  badges = 0; // stuck on him now
  walked = 0;
  fall = 0;
  mood = 'waiting';
  until = 0; // when the mood is over
  rested = 0;
  pushX = 0;
  pushY = 0;
  timesDown = 0;
  chill = 0;
  hasStaggered = false;
  #thinksAt = 0;
  #goal = null;
  #side = 1;
  #burnsAt = 1;

  /** `wakes` is the room that somebody has to come into before he does anything. */
  constructor({ kind, x, y, wakes, holdsTheLift }, game) {
    Object.assign(this, { kind, x, y, wakes, holdsTheLift, game, ...PEOPLE[kind] });
    this.patience = Math.ceil(this.patience * game.morning.most);
    this.most = this.patience;
    this.angle = Math.PI / 2;
    this.room = game.plan.roomAt(x, y);
    this.z = this.room.floor;
  }

  get isDale() {
    return this.kind === 'dale';
  }

  /** Whether hitting him would do anything. */
  get isBusy() {
    return !['waiting', 'down', 'fixing', 'seated'].includes(this.mood);
  }

  /** The same, and whoever is waiting in another room counts too. */
  get canBeHit() {
    return this.isBusy || (this.mood === 'waiting' && !this.isDale);
  }

  get canBeCrushed() {
    return this.mood !== 'seated' && (this.mood !== 'down' || this.isDale);
  }

  /** How far from his middle a badge still lands on him: as wide as he looks. */
  get broad() {
    return this.size * 0.36;
  }

  get chest() {
    return { x: this.x, y: this.y, z: this.z + this.size * 0.6 + (this.floats ?? 0) };
  }

  begin() {
    if (this.mood === 'waiting') this.#be('hunting');
  }

  #be(mood, seconds = Infinity) {
    this.mood = mood;
    this.until = this.game.time + seconds;
  }

  shove(push, from) {
    const away = Math.atan2(this.y - from.y, this.x - from.x);
    const heavy = this.isDale ? 0.35 : 1;
    this.pushX += Math.cos(away) * push * heavy;
    this.pushY += Math.sin(away) * push * heavy;
  }

  /** Can't do anything for a moment. */
  stun(seconds) {
    if (this.isBusy && this.mood !== 'frozen') this.#be('flinching', seconds);
  }

  cool(chill) {
    if (!this.canBeHit || this.mood === 'frozen') return;
    this.chill += this.isDale ? chill / 3 : chill * (this.takesCold ?? 1);
    if (this.chill < FREEZES.at) return;
    this.chill = 0;
    this.#be('frozen', this.isDale ? FREEZES.seconds / 2 : FREEZES.seconds);
    this.game.tell('frozen', this);
  }

  /** There's nothing that he can do about a book of that size. */
  crush() {
    if (!this.canBeCrushed) return;
    if (this.isDale) this.timesDown = this.mood === 'down' ? 3 : 2;
    if (this.mood !== 'down') this.#goDown();
  }

  take(harm, push, from) {
    this.shove(push, from);
    if (this.mood === 'frozen' && harm >= FREEZES.shattersFrom) {
      harm = this.isDale ? harm + 12 : 99;
      this.until = 0;
      this.game.tell('shattered', this);
    }
    const surprised = this.mood === 'looking';
    this.patience -= surprised ? harm * 2 : harm;
    this.game.tell('hit', this, { harm, surprised });
    if (this.patience <= 0) this.#goDown();
    else if (
      !this.isDale &&
      !this.hasStaggered &&
      this.patience <= Math.max(1, this.most * STAGGERS.below)
    ) {
      this.hasStaggered = true;
      this.#be('staggered', STAGGERS.seconds);
      this.game.tell('staggered', this);
    } else if (this.mood === 'frozen' || this.mood === 'staggered') return;
    else if (this.mood === 'waiting') this.#be('hunting');
    else if (harm > 1 && this.mood !== 'blind') this.#be('flinching', this.isDale ? 0.15 : FLINCH);
  }

  wearBadge() {
    this.badges++;
    if (this.badges < BADGES_TO_BLIND || !this.isBusy || ['blind', 'frozen'].includes(this.mood))
      return;
    this.#be('blind', BLIND_FOR);
    this.game.tell('blind', this);
  }

  hearBell() {
    if (!this.isBusy || ['blind', 'frozen', 'staggered'].includes(this.mood)) return;
    this.#be('looking', LOOKS_AT_BELL);
  }

  /** He went into the lake of fire. He'll be along. */
  sink() {
    this.#goDown();
    if (this.remains) this.remains.isScattered = true;
    this.game.tell('sunk', this);
  }

  #goDown() {
    this.patience = 0;
    this.timesDown++;
    this.#be('down', DOWN_FOR);
    if (!this.isDale) this.remains = this.game.leaveRemains(this);
    this.game.tell('served', this);
  }

  step(dt) {
    const { game } = this;
    this.chill = Math.max(0, this.chill - FREEZES.thaws * dt);
    this.#slide(dt);
    if (game.time >= this.until) this.#moveOn();
    if (this.mood === 'hunting') this.#hunt(dt);
    if (this.mood === 'windup') this.#face(game.player, dt);
    if (this.mood === 'looking') this.#face(game.level.start, dt);
    if (this.mood === 'blind') this.#wander(dt);
    if (this.burns && this.isBusy && this.walked > this.#burnsAt) {
      this.#burnsAt = this.walked + this.burns;
      game.light(this);
    }
    if (this.game.tools.line?.to !== this) settle(this, dt);
  }

  /** What comes after a mood that has run out. */
  #moveOn() {
    const { game, mood } = this;
    if (mood === 'windup') {
      this.#act();
      this.rested =
        game.time +
        this.rest *
          game.morning.rest *
          (0.8 + game.random() * 0.5) *
          (this.isHurried ? HURRIED.rest : 1);
    }
    if (mood === 'blind') this.badges = 0;
    if (mood === 'down') {
      this.badges = Math.min(this.badges, 3);
      if (!this.isDale) {
        // This is Hell. Whoever dies comes to the front desk, and he's at it already.
        const { x, y } = game.takeSeat();
        Object.assign(this, { x, y, room: game.plan.roomAt(x, y) });
        this.z = this.room.floor;
        game.tell('seated', this);
        return this.#be('seated');
      }
      const fix = game.whileHeIsInThere(this);
      return this.#be(
        fix === 'lunch' ? 'seated' : 'fixing',
        fix === 'lunch' ? Infinity : FIXES_FOR,
      );
    }
    if (mood === 'fixing') this.patience = this.most;
    this.#be('hunting');
  }

  #hunt(dt) {
    const { game } = this;
    const { player } = game;
    const far = Math.hypot(player.x - this.x, player.y - this.y);
    const sees =
      far < 16 && game.plan.sees(this.chest, { x: player.x, y: player.y, z: player.eye });
    if (this.hurries && sees && far < this.keeps) return this.#backAway(player, dt);
    if (sees && far < this.far && game.time > this.rested && !game.harmless) {
      this.#be('windup', this.windup);
      game.tell('windup', this);
      return;
    }
    const wanted = this.keeps ? this.keeps + 1.5 : this.shots && !this.#isCharging ? 4.5 : 1.1;
    if (sees && far < wanted)
      return this.isDale && far > 1.1 ? this.#circle(player, dt) : this.#face(player, dt);
    if (game.time > this.#thinksAt) {
      this.#thinksAt = game.time + THINKS_EVERY;
      const isNear = sees && far < 3 && Math.abs(player.z - this.z) < 0.3;
      this.#goal = isNear ? player : game.ways.toward(game.toPlayer, this, 2);
    }
    this.#walkTo(this.#goal, dt);
  }

  /**
   * Dale stands off and shoots for a while, and then he comes and sees to it himself. If he only stood
   * off, somebody with nothing but a clipboard could never reach him.
   */
  get #isCharging() {
    return this.isDale && this.game.time % CHARGES.every > CHARGES.every - CHARGES.seconds;
  }

  /** Around the player, facing in. If something is in the way, he goes around the other way. */
  #circle(player, dt) {
    this.#face(player, dt);
    const across = Math.atan2(this.y - player.y, this.x - player.x) + (Math.PI / 2) * this.#side;
    const [x, y] = [this.x, this.y];
    const far = this.speed * CHARGES.circles * dt;
    this.game.plan.move(this, Math.cos(across) * far, Math.sin(across) * far);
    const went = Math.hypot(this.x - x, this.y - y);
    this.walked += went;
    if (went < far * 0.4) this.#side *= -1;
  }

  /** Somebody has to supervise, and it's best done from the other side of the room. */
  #backAway(player, dt) {
    this.#face(player, dt);
    const away = Math.atan2(this.y - player.y, this.x - player.x);
    const far = this.speed * dt;
    this.game.plan.move(this, Math.cos(away) * far, Math.sin(away) * far);
    this.walked += far;
  }

  get isHurried() {
    return this.game.workers.some(
      (one) =>
        one.hurries &&
        one !== this &&
        one.isBusy &&
        Math.hypot(one.x - this.x, one.y - this.y) < one.hurries,
    );
  }

  #act() {
    const { game } = this;
    const { player } = game;
    const far = Math.hypot(player.x - this.x, player.y - this.y);
    if (far < 1.9 && !(this.shots && this.kind === 'nailer')) {
      if (game.plan.sees(this.chest, { x: player.x, y: player.y, z: player.eye }))
        game.bother(this.harm, this);
      return;
    }
    if (this.shots) game.shoot(this);
  }

  #wander(dt) {
    this.angle += Math.sin(this.game.time * 3 + this.x) * 3 * dt;
    this.#go(this.speed * 0.6, dt);
  }

  #walkTo(goal, dt) {
    if (!goal) return;
    this.#face(goal, dt);
    const off = Math.abs(angleBetween(this.angle, Math.atan2(goal.y - this.y, goal.x - this.x)));
    if (off < 1) this.#go(this.speed * (this.isHurried ? HURRIED.speed : 1), dt);
  }

  #go(speed, dt) {
    const [x, y] = [this.x, this.y];
    this.game.plan.move(this, Math.cos(this.angle) * speed * dt, Math.sin(this.angle) * speed * dt);
    this.walked += Math.hypot(this.x - x, this.y - y);
  }

  #face({ x, y }, dt) {
    const off = angleBetween(this.angle, Math.atan2(y - this.y, x - this.x));
    this.angle += Math.sign(off) * Math.min(Math.abs(off), TURNS * dt);
  }

  /** Being pushed, and not standing inside anybody else. */
  #slide(dt) {
    if (this.mood === 'seated') return;
    for (const other of this.game.workers) {
      if (other === this || other.mood === 'seated' || other.mood === 'down') continue;
      const [x, y] = [this.x - other.x, this.y - other.y];
      const [far, wanted] = [Math.hypot(x, y) || 0.01, this.radius + other.radius];
      if (far < wanted) {
        this.pushX += (x / far) * (wanted - far) * 12 * dt * 10;
        this.pushY += (y / far) * (wanted - far) * 12 * dt * 10;
      }
    }
    if (Math.abs(this.pushX) + Math.abs(this.pushY) > 0.05) {
      const most = 9 / Math.max(9, Math.hypot(this.pushX, this.pushY));
      this.game.plan.move(this, this.pushX * most * dt, this.pushY * most * dt);
    }
    const slows = Math.exp(-6 * dt);
    this.pushX *= slows;
    this.pushY *= slows;
  }
}
