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
const ELBOWS = 0.23; // of how big somebody is: as near as he likes anybody to stand
const MAKES_ROOM = 60; // a second. How quickly two people who are too close stop being
const GIVES_UP_AFTER = 1.2; // seconds of walking, and getting nowhere
const GOES_AROUND = 0.7;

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
  #footing = null; // the last place where he could stand
  #from = { x: 0, y: 0, at: 0 };
  #around = { until: 0, turn: 0 };

  /** `wakes` is the room that somebody has to come into before he does anything. */
  constructor({ kind, x, y, wakes, holdsTheLift }, game) {
    Object.assign(this, { kind, x, y, wakes, holdsTheLift, game, ...PEOPLE[kind] });
    this.patience = Math.ceil(this.patience * game.morning.most);
    this.most = this.patience;
    this.home = { x, y };
    this.angle = Math.PI / 2;
    this.room = game.plan.roomAt(x, y);
    this.z = this.room.floor;
  }

  get isDale() {
    return this.kind === 'dale';
  }

  /** Whoever gets up again. */
  get isBoss() {
    return this.boss === true;
  }

  /** What he looks like now, which for whoever carries a sheet of drywall depends on the sheet. */
  get look() {
    return this.shield === 0 ? this.without : this.kind;
  }

  /** He has been handed something, and it's filled in. */
  read() {
    this.#be('looking');
  }

  /** It's over, and somebody has told him. */
  stop() {
    if (this.isBusy) this.#be('looking');
  }

  /**
   * Whether hitting him would do anything. As long as he's on his feet, it does. There was a time when a boss who
   * was fixing something couldn't be hit, and it looked as if he had stopped being possible to beat.
   */
  get isBusy() {
    return !['waiting', 'down', 'seated'].includes(this.mood);
  }

  /** The same, and whoever is waiting in another room counts too. */
  get canBeHit() {
    return this.isBusy || this.mood === 'waiting';
  }

  get canBeCrushed() {
    return this.mood !== 'seated' && (this.mood !== 'down' || this.isBoss);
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
    const heavy = this.isBoss ? 0.35 : 1;
    this.pushX += Math.cos(away) * push * heavy;
    this.pushY += Math.sin(away) * push * heavy;
  }

  /** Can't do anything for a moment. */
  stun(seconds) {
    if (this.isBusy && this.mood !== 'frozen') this.#be('flinching', seconds);
  }

  cool(chill) {
    if (!this.canBeHit || this.isUntouchable || this.mood === 'frozen') return;
    this.chill += this.isBoss ? chill / 3 : chill * (this.takesCold ?? 1);
    if (this.chill < FREEZES.at) return;
    this.chill = 0;
    this.#be('frozen', this.isBoss ? FREEZES.seconds / 2 : FREEZES.seconds);
    this.game.tell('frozen', this);
  }

  /** There's nothing that he can do about a book of that size. */
  crush() {
    if (!this.canBeCrushed || this.isUntouchable) return;
    if (this.isBoss) {
      const { bossTimes } = this.game;
      this.timesDown = this.mood === 'down' ? bossTimes : bossTimes - 1;
    }
    if (this.mood !== 'down') this.#goDown();
  }

  /** A sheet of drywall stops anything from in front, until it doesn't. */
  #isBehindIt(harm, from) {
    if (!this.shield || this.mood === 'frozen' || !this.canBeHit) return false;
    const at = Math.atan2(from.y - this.y, from.x - this.x);
    if (Math.abs(angleBetween(this.angle, at)) > 1.1) return false;
    this.shield = Math.max(0, this.shield - harm);
    this.game.tell(this.shield ? 'sheet' : 'sheetBroken', this);
    if (this.mood === 'waiting') this.#be('hunting');
    return true;
  }

  take(harm, push, from) {
    if (this.isUntouchable) {
      this.game.tell('noted', this);
      return;
    }
    if (this.#isBehindIt(harm, from)) return;
    this.shove(push, from);
    if (this.mood === 'frozen' && harm >= FREEZES.shattersFrom) {
      harm = this.isBoss ? harm + 12 : 99;
      this.until = 0;
      this.game.tell('shattered', this);
    }
    const surprised = this.mood === 'looking';
    this.patience -= surprised ? harm * 2 : harm;
    this.game.tell('hit', this, { harm, surprised });
    if (this.patience <= 0) this.#goDown();
    else if (
      !this.isBoss &&
      !this.hasStaggered &&
      this.patience <= Math.max(1, this.most * STAGGERS.below)
    ) {
      this.hasStaggered = true;
      this.#be('staggered', STAGGERS.seconds);
      this.game.tell('staggered', this);
    } else if (this.mood === 'frozen' || this.mood === 'staggered') return;
    else if (this.mood === 'waiting') this.#be('hunting');
    else if (harm > 1 && this.mood !== 'blind') this.#be('flinching', this.isBoss ? 0.15 : FLINCH);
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
    // Whoever is in charge has a way of being back where he was, and dry, before anybody can say so.
    if (this.isBoss) {
      const { x, y } = this.home;
      Object.assign(this, { x, y, pushX: 0, pushY: 0, fall: 0, room: this.game.plan.roomAt(x, y) });
      this.z = this.room.floor;
      return;
    }
    this.#goDown();
    if (this.remains) this.remains.isScattered = true;
    this.game.tell('sunk', this);
  }

  #goDown() {
    this.patience = 0;
    this.timesDown++;
    this.#be('down', DOWN_FOR);
    if (!this.isBoss) this.remains = this.game.leaveRemains(this);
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
    // Whoever floats stays level over a lake. At the bottom he would never find a way up again.
    const isOverLake = this.floats && this.room.look.floor === 'fire' && this.z > this.room.floor;
    if (game.tools.line?.to !== this && !isOverLake) settle(this, dt, game.plan.gravity);
  }

  /** What comes after a mood that has run out. */
  #moveOn() {
    const { game, mood } = this;
    if (mood === 'windup' && this.dashes && this.#isFarOff()) return this.#dash();
    if (mood === 'windup' || mood === 'dashing') {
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
      if (!this.isBoss) {
        // This is Hell. Whoever dies comes to the front desk, and he's at it already.
        const { x, y } = game.takeSeat();
        Object.assign(this, { x, y, room: game.plan.roomAt(x, y) });
        this.z = this.room.floor;
        game.tell('seated', this);
        return this.#be('seated');
      }
      const fix = game.whileHeIsInThere(this);
      if (fix !== 'lunch') this.patience = this.most;
      return this.#be(
        fix === 'lunch' ? 'seated' : 'fixing',
        fix === 'lunch' ? Infinity : FIXES_FOR,
      );
    }
    this.#be('hunting');
  }

  #hunt(dt) {
    const { game } = this;
    const { player } = game;
    const far = Math.hypot(player.x - this.x, player.y - this.y);
    const sees =
      far < 16 && game.plan.sees(this.chest, { x: player.x, y: player.y, z: player.eye });
    if (this.keeps && sees && far < this.keeps) return this.#backAway(player, dt);
    if (sees && far < this.far && game.time > this.rested && !game.harmless) {
      this.#be('windup', this.windup);
      game.tell('windup', this);
      return;
    }
    const wanted = this.keeps ? this.keeps + 1.5 : this.shots && !this.#isCharging ? 4.5 : 1.1;
    if (sees && far < wanted)
      return this.isBoss && far > 1.1 ? this.#circle(player, dt) : this.#face(player, dt);
    if (game.time > this.#thinksAt) {
      this.#thinksAt = game.time + THINKS_EVERY;
      const isNear = sees && far < 3 && Math.abs(player.z - this.z) < 0.3;
      this.#goal = isNear ? player : this.#wayTo(player);
    }
    this.#walkTo(this.#goal, dt);
  }

  /**
   * Dale stands off and shoots for a while, and then he comes and sees to it himself. If he only stood
   * off, somebody with nothing but a clipboard could never reach him.
   */
  get #isCharging() {
    return this.isBoss && this.game.time % CHARGES.every > CHARGES.every - CHARGES.seconds;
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

  #isFarOff() {
    const { player } = this.game;
    return Math.hypot(player.x - this.x, player.y - this.y) > 1.7;
  }

  /** Straight at wherever the player is now. Whoever steps aside is missed. */
  #dash() {
    this.pushX += Math.cos(this.angle) * this.dashes;
    this.pushY += Math.sin(this.angle) * this.dashes;
    this.game.tell('dash', this);
    this.#be('dashing', 0.42);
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

  /** Whoever has drifted out over a lake goes back to where the floor was, and on from there. */
  #wayTo(player) {
    const { ways, toPlayer } = this.game;
    if (ways.isOpen(this)) this.#footing = { x: this.x, y: this.y };
    else if (this.floats && this.#footing) return this.#footing;
    else if (this.floats && ways.cellAt(this.x, this.y) < 0) return player;
    return ways.toward(toPlayer, this, 2);
  }

  /** If he has been walking and is still here, he tries it a little to one side, and then to the other. */
  #isBlocked(dt) {
    const { time } = this.game;
    if (time < this.#around.until) return true;
    if (this.#from.at === 0 || Math.hypot(this.x - this.#from.x, this.y - this.#from.y) > 0.35)
      this.#from = { x: this.x, y: this.y, at: dt };
    else this.#from.at += dt;
    if (this.#from.at < GIVES_UP_AFTER) return false;
    this.#from.at = 0;
    this.#side *= -1;
    this.#around = { until: time + GOES_AROUND, turn: this.#side * (1 + this.game.random() * 0.9) };
    return true;
  }

  #walkTo(goal, dt) {
    if (!goal) return;
    if (this.#isBlocked(dt)) {
      const to = Math.atan2(goal.y - this.y, goal.x - this.x) + this.#around.turn;
      this.#face({ x: this.x + Math.cos(to), y: this.y + Math.sin(to) }, dt);
      this.#go(this.speed, dt);
      return;
    }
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

  get elbows() {
    return Math.max(this.radius, this.size * ELBOWS);
  }

  /** Nobody stands inside anybody else. Each of the two sees to half of it. */
  #makeRoom(dt) {
    const { workers, plan } = this.game;
    let [across, down] = [0, 0];
    for (const other of workers) {
      if (other === this || other.mood === 'seated' || other.mood === 'down') continue;
      let [x, y] = [this.x - other.x, this.y - other.y];
      const wanted = this.elbows + other.elbows;
      if (Math.abs(x) >= wanted || Math.abs(y) >= wanted) continue;
      let far = Math.hypot(x, y);
      if (far >= wanted) continue;
      if (far < 0.01) {
        // Exactly the same place has no way out of it, so each picks one: whoever came first goes one way.
        const first = workers.indexOf(this) < workers.indexOf(other) ? 1 : -1;
        [x, y, far] = [first, 0.3 * first, Math.hypot(1, 0.3)];
      }
      const part = ((wanted - Math.min(far, wanted)) / far) * Math.min(0.5, MAKES_ROOM * dt * 0.5);
      across += x * part;
      down += y * part;
    }
    const most = 6 * dt;
    const much = Math.hypot(across, down);
    if (much < 1e-4) return;
    const less = Math.min(1, most / much);
    plan.move(this, across * less, down * less);
  }

  /** Being pushed. */
  #slide(dt) {
    if (this.mood === 'seated') return;
    if (this.mood !== 'down' && this.mood !== 'waiting') this.#makeRoom(dt);
    if (Math.abs(this.pushX) + Math.abs(this.pushY) > 0.05) {
      const cap = this.mood === 'dashing' ? this.dashes : 9;
      const most = cap / Math.max(cap, Math.hypot(this.pushX, this.pushY));
      this.game.plan.move(this, this.pushX * most * dt, this.pushY * most * dt);
    }
    const slows = Math.exp((this.mood === 'dashing' ? -1.5 : -6) * dt);
    this.pushX *= slows;
    this.pushY *= slows;
  }
}
