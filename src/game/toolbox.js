// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { BLAST, CODE, HOOK, SCROLL, STAMP, TICK, TOOLS } from './rules.js';

const TURNED_BACK = 1.6; // times as fast as it came
const HAND = 0.35; // meters below the eye, which is where everything is thrown from

/**
 * What each tool does. `use` is the first button and `useOther` the second, and `step` looks after
 * whatever is still in the air: a canister, a hook, a rope across a door, and the Tax Code.
 */
const MEANT = { reach: 24, cone: 0.08 };

export class Toolbox {
  canisters = [];
  ropes = [];
  scrolls = [];
  volumes = [];
  prints = []; // what the stamp has said, and where: { x, y, z, number, at }
  line = null; // the rope while it's out: { to, isPulling, until }
  codeAt = null;
  #sent = 0;
  #stamps = 0;

  constructor(game) {
    this.game = game;
  }

  get player() {
    return this.game.player;
  }

  get hand() {
    const { x, y, eye } = this.player;
    return { x, y, z: eye - HAND };
  }

  /** Whether there's enough of whatever a tool runs on. If not, there's always the clipboard. */
  #spend(tool, amount = 1) {
    const { player, game } = this;
    const { runsOn } = TOOLS[tool];
    if (!runsOn) return true;
    if (player.supplies[runsOn] < 1) {
      player.tool = 'clipboard';
      game.tell('empty');
      return false;
    }
    player.supplies[runsOn] = Math.max(0, player.supplies[runsOn] - amount);
    return true;
  }

  use(keys) {
    const { player, game } = this;
    const { tool } = player;
    if (!this.#spend(tool)) return;
    player.useTool();
    game.mindHisLunch();
    game.tell(tool);
    this[tool](TOOLS[tool], keys);
  }

  useOther(keys) {
    const { player, game } = this;
    const { tool } = player;
    const { other } = TOOLS[tool];
    if (!other || !this.#spend(tool, other.costs)) return;
    player.useTool(other.wait);
    game.tell(other.name);
    this[other.name](other, keys);
  }

  /** Somebody who's frozen, and near enough to stamp. */
  get frozenInReach() {
    const { workers } = this.game;
    if (!workers.some(({ mood }) => mood === 'frozen')) return undefined;
    return this.game.inFront(STAMP.reach, STAMP.cone).find(({ mood }) => mood === 'frozen');
  }

  /**
   * As a kick is in other games: quick, close, always there, and it sends him back where he came from. But
   * this is an office. Whoever is frozen comes first, because one knock breaks him.
   */
  stamp() {
    const { game, player } = this;
    if (player.stamped < STAMP.wait) return;
    player.stamped = 0;
    game.tell('stamp');
    const target = this.frozenInReach ?? game.inFront(STAMP.reach, STAMP.cone)[0];
    if (!target) return;
    const { x, y, z } = target.chest;
    const near = 0.3 / Math.max(0.3, Math.hypot(player.x - x, player.y - y)); // in front of him
    const number = this.#stamps++;
    this.prints.push({
      x: x + (player.x - x) * near,
      y: y + (player.y - y) * near,
      z,
      number,
      at: game.time,
    });
    game.tell('stamped', target, { number });
    target.take(STAMP.harm, STAMP.push, player);
  }

  // One for each tool, and one for its second use.

  clipboard({ reach, cone, harm, push }) {
    const [target] = this.game.inFront(reach, cone);
    if (!target) return;
    if (target.mood === 'staggered') {
      this.game.calmDown(target);
      target.take(99, push, this.player);
    } else target.take(harm, push, this.player);
  }

  printer({ reach, cone, harm, push }, { forgiving = 0 }) {
    const [target] = this.game.inFront(reach, cone + forgiving + (this.game.helpful ? 0.16 : 0));
    if (target) this.#badge(target, harm, push);
  }

  #badge(target, harm, push) {
    this.game.tell('badge', target);
    target.wearBadge();
    target.take(harm, push, this.player);
  }

  /** The whole roll at once, over everybody. */
  roll({ reach, cone, harm, push }) {
    for (const target of this.game.inFront(reach, cone)) {
      for (let badge = 0; badge < 9; badge++) target.wearBadge();
      this.#badge(target, harm, push);
    }
  }

  /** The nearer, the worse: at arm's length it's all of it. */
  shredder({ reach, cone, harm, push }) {
    const { game, player } = this;
    for (const target of game.inFront(reach, cone + (game.helpful ? 0.12 : 0))) {
      const near = 1 - Math.hypot(target.x - player.x, target.y - player.y) / (reach * 1.15);
      target.take(Math.max(2, Math.round(harm * near)), push * near, player);
    }
  }

  bothHoppers(how) {
    this.shredder(how);
    this.player.fly(this.player.angle + Math.PI, how.back, how.up);
  }

  rope({ reach, cone }) {
    const { game, player } = this;
    const [target] = game.inFront(reach, cone);
    const post = game.postAhead(reach, cone);
    const far = (one) => Math.hypot(one.x - player.x, one.y - player.y);
    const to = target && (!post || far(target) < far(post)) ? target : post;
    if (!to) return;
    // A small one comes to you, and you go to a big one, or to a post.
    this.line = { to, isPulling: to === target && !target.isBoss, until: game.time + HOOK.most };
  }

  /** From wall to wall, at the height of a shin. */
  ropeAcross({ most, ahead, wide }) {
    const { game, player } = this;
    const { x, y, angle } = player;
    const z = player.z + 0.35;
    const from = { x, y, z };
    const to = { x: x + Math.cos(angle) * ahead, y: y + Math.sin(angle) * ahead, z };
    const part = Math.max(0, game.plan.reach(from, to) - 0.1);
    const middle = { x: x + (to.x - x) * part, y: y + (to.y - y) * part, z };
    const ends = [-1, 1].map((side) => {
      const end = {
        x: middle.x - Math.sin(angle) * side * wide,
        y: middle.y + Math.cos(angle) * side * wide,
        z,
      };
      const reach = game.plan.reach(middle, end);
      return {
        x: middle.x + (end.x - middle.x) * reach,
        y: middle.y + (end.y - middle.y) * reach,
      };
    });
    this.ropes = [...this.ropes, { ends, z }].slice(-most);
  }

  tube(how) {
    this.#throwCanister(how, false);
  }

  sticky(how) {
    this.#throwCanister(how, true);
  }

  /** It goes where he's looking. If somebody is there, whoever threw it meant them, whatever their height. */
  #throwCanister({ speed }, sticks) {
    const { angle, tilt } = this.player;
    const [target] = tilt ? this.game.inFront(MEANT.reach, MEANT.cone) : [];
    const rise = target
      ? (target.chest.z - this.hand.z) / Math.max(1, farFrom(target, this.player))
      : tilt;
    this.canisters.push({
      ...this.hand,
      speedX: Math.cos(angle) * speed,
      speedY: Math.sin(angle) * speed,
      speedZ: rise * speed,
      sticks,
      isStuck: false,
    });
  }

  extinguisher({ reach, cone, chill, push }) {
    for (const target of this.game.inFront(reach, cone)) {
      target.cool(chill);
      target.shove(push, this.player);
    }
    this.game.putOut(reach);
  }

  /** The whole tank. He goes one way, and everybody else the other. */
  wholeTank({ reach, cone, chill, push, back, up }) {
    this.extinguisher({ reach, cone, chill, push });
    this.player.fly(this.player.angle + Math.PI, back, up);
  }

  buffer({ reach, cone, harm, push }) {
    const { game, player } = this;
    for (const target of game.inFront(reach, cone)) {
      target.take(harm, push, player);
      if (target.mood === 'down') game.dropSomething(target);
    }
  }

  ride({ reach, harm, push }) {
    this.player.isRiding = 0.2; // seconds more
    for (const target of this.game.inFront(reach, 1.2)) {
      if (target.mood === 'flinching') continue;
      target.take(harm, push, this.player);
    }
  }

  /** It unrolls. Whoever it passes under has agreed. */
  terms() {
    const { x, y, z, angle } = this.player;
    this.scrolls.push({ x, y, z, angle, far: 0, signed: new Set() });
  }

  code() {
    this.codeAt = this.game.time;
    this.#sent = 0;
  }

  bell({ reach }) {
    const { game, player } = this;
    for (const worker of game.workers)
      if (Math.hypot(worker.x - player.x, worker.y - player.y) < reach) worker.hearBell();
    for (const canister of this.canisters) if (canister.isStuck) canister.isDue = true;
  }

  mop({ reach, cone, push }) {
    for (const target of this.game.inFront(reach, cone).slice(0, 1))
      target.shove(push, this.player);
  }

  // Whatever is still going on.

  step() {
    if (this.prints.length)
      this.prints = this.prints.filter(({ at }) => this.game.time < at + STAMP.dries);
    this.#moveCanisters();
    this.#pullLine();
    this.#trip();
    this.#unroll();
    this.#throwTheCode();
  }

  #moveCanisters() {
    const { game } = this;
    const { plan } = game;
    this.canisters = this.canisters.filter((one) => {
      if (one.isDue) return this.#blowUp(one);
      if (one.isStuck) return true;
      const to = {
        x: one.x + one.speedX * TICK,
        y: one.y + one.speedY * TICK,
        z: one.z + one.speedZ * TICK,
      };
      const { floor, ceiling } = plan.roomAt(to.x, to.y) ?? { floor: -Infinity, ceiling: Infinity };
      // The plan only knows about walls, so the floor and the ceiling are looked at here.
      const part = to.z <= floor || to.z >= ceiling ? 0.3 : plan.reach(one, to);
      if (part < 1) {
        const near = Math.max(0, part - 0.3);
        one.x += (to.x - one.x) * near;
        one.y += (to.y - one.y) * near;
        if (!one.sticks) return this.#blowUp(one);
        one.isStuck = true;
        game.tell('stuck', one);
        return true;
      }
      Object.assign(one, to);
      const hit = game.workers.some(
        (worker) =>
          worker.canBeHit &&
          Math.hypot(worker.x - one.x, worker.y - one.y) < worker.broad + 0.15 &&
          one.z < worker.z + worker.size &&
          one.z > worker.z,
      );
      return hit
        ? this.#blowUp(one)
        : Math.hypot(one.x - game.player.x, one.y - game.player.y) < 60;
    });
  }

  /** It never hurts whoever sent it, and throws them just as far. That's worth knowing. */
  #blowUp(at) {
    const { game } = this;
    const { reach, harm, push, up } = BLAST;
    game.tell('boom', { x: at.x, y: at.y, z: at.z });
    for (const worker of game.workers) {
      const far = Math.hypot(worker.x - at.x, worker.y - at.y);
      if (!worker.canBeHit || far > reach || !game.plan.sees(at, worker.chest)) continue;
      worker.take(Math.ceil(harm * (1 - far / (reach * 1.2))), push, at);
    }
    const { player } = game;
    const far = Math.hypot(player.x - at.x, player.y - at.y);
    if (far < reach) {
      const near = 1 - far / (reach * 1.3);
      player.fly(Math.atan2(player.y - at.y, player.x - at.x), push * near, up * near);
    }
    return false;
  }

  #pullLine() {
    const { game, line, player } = this;
    if (!line) return;
    const { to, isPulling } = line;
    const [mover, goal] = isPulling ? [to, player] : [player, to];
    const [x, y] = [goal.x - mover.x, goal.y - mover.y];
    const far = Math.hypot(x, y);
    // A post is on something, and letting go before that would be a short trip.
    const isThere = goal.stun || isPulling ? far < 1.5 : far < 0.3;
    if (isThere || game.time > line.until || (isPulling && to.mood === 'down')) {
      this.line = null;
      if (isPulling) to.stun?.(HOOK.stuns);
      else if (to.stun) to.stun(HOOK.stuns / 2);
      return;
    }
    if (isPulling) to.stun(0.2);
    const step = Math.min(far, HOOK.speed * TICK);
    // Up first, so that whoever is on the end of it clears the edge.
    const rise = goal.z + 0.25 - mover.z;
    mover.z += Math.sign(rise) * Math.min(Math.abs(rise), HOOK.lifts * TICK);
    mover.fall = 0;
    if (!isPulling) player.speedZ = 0;
    game.plan.move(mover, (x / far) * step, (y / far) * step);
  }

  #trip() {
    const { harm, stuns } = TOOLS.rope.other;
    this.ropes = this.ropes.filter((rope) => {
      const who = this.game.workers.find(
        (worker) =>
          worker.canBeHit &&
          Math.abs(worker.z - rope.z) < 0.7 &&
          fromLine(rope.ends, worker) < worker.radius,
      );
      if (!who) return true;
      this.game.tell('tripped', who);
      who.take(harm, 0, this.player);
      who.stun(stuns);
      return false;
    });
  }

  #unroll() {
    const { game } = this;
    this.scrolls = this.scrolls.filter((scroll) => {
      scroll.far += SCROLL.speed * TICK;
      const [cos, sin] = [Math.cos(scroll.angle), Math.sin(scroll.angle)];
      for (const worker of game.workers) {
        if (!worker.canBeHit || scroll.signed.has(worker)) continue;
        const [x, y] = [worker.x - scroll.x, worker.y - scroll.y];
        const ahead = x * cos + y * sin;
        if (ahead < 0 || ahead > Math.min(scroll.far, SCROLL.long)) continue;
        if (Math.abs(y * cos - x * sin) > SCROLL.wide / 2 + worker.radius) continue;
        scroll.signed.add(worker);
        worker.take(SCROLL.harm, 6, this.player);
      }
      return scroll.far < SCROLL.long + SCROLL.speed * SCROLL.stays;
    });
  }

  /** What came through the ceiling, before he got here. */
  landOn(crew) {
    crew.forEach((who, index) => {
      const { x, y } = who;
      const { floor } = who.room;
      this.volumes.push({ x, y, z: floor, floor, who, number: index * 3 + 2, hasLanded: true });
      who.crush();
    });
  }

  /** Fourteen volumes and an index. There's nobody that it isn't for. */
  #throwTheCode() {
    const { game, codeAt } = this;
    for (const volume of this.volumes) if (!volume.hasLanded) this.#drop(volume);
    if (codeAt === null || this.#sent > CODE.volumes) return;
    const isIndex = this.#sent === CODE.volumes;
    const due = CODE.waits + this.#sent * CODE.every + (isIndex ? CODE.indexWaits : 0);
    if (game.time - codeAt < due) return;
    this.#sent++;
    const under = this.volumes.map(({ who }) => who);
    const who = game.workers.find((worker) => worker.canBeCrushed && !under.includes(worker));
    const at = who ?? game.somewhereNear(this.player, 3, 9);
    const { floor, ceiling } = game.plan.roomAt(at.x, at.y);
    this.volumes.push({
      x: at.x,
      y: at.y,
      z: Math.min(ceiling, floor + 9),
      floor,
      who,
      number: isIndex ? 0 : this.#sent,
      hasLanded: false,
    });
  }

  #drop(volume) {
    volume.z -= CODE.falls * TICK;
    if (volume.z > volume.floor) return;
    volume.z = volume.floor;
    volume.hasLanded = true;
    volume.who?.crush();
    this.game.tell(volume.number ? 'volume' : 'index', { ...volume });
    if (!volume.number) this.player.hasCrackedTheDesk = true;
  }

  /** Something of theirs has been met with a clipboard at exactly the right moment. */
  turnBack(shot) {
    const [target] = this.game.inFront(24, 0.5);
    const speed = Math.hypot(shot.speedX, shot.speedY) * TURNED_BACK;
    const angle = target
      ? Math.atan2(target.y - shot.y, target.x - shot.x)
      : Math.atan2(-shot.speedY, -shot.speedX);
    const far = target ? Math.hypot(target.x - shot.x, target.y - shot.y) : 1;
    shot.speedX = Math.cos(angle) * speed;
    shot.speedY = Math.sin(angle) * speed;
    shot.speedZ = target ? ((target.chest.z - shot.z) / far) * speed : 0;
    shot.isOurs = true;
  }
}

function fromLine([a, b], { x, y }) {
  const [across, down] = [b.x - a.x, b.y - a.y];
  const length = across ** 2 + down ** 2 || 1;
  const along = Math.max(0, Math.min(1, ((x - a.x) * across + (y - a.y) * down) / length));
  return Math.hypot(x - a.x - along * across, y - a.y - along * down);
}
