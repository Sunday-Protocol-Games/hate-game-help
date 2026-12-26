// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The mess. Nothing in here changes how the game plays: it's told what has happened, and makes it worse.

const CELL = 0.25;
const MOST = 9000; // bits; the oldest are swept up first
const FALLING = 9;
const FAR = 1e9;

/**
 * What comes out of a contractor. `drag` slows it in the air, `bounce` is how much is left of its speed
 * when it lands, and `lies` is how wide it is on the floor.
 */
export const BITS = {
  screw: {
    colors: ['#c9ced6', '#8e96a3', '#e8c35a'],
    size: 0.045,
    drag: 0.2,
    bounce: 0.45,
    lies: 1,
  },
  sawdust: {
    colors: ['#e3c08a', '#cda468', '#f0d9ac'],
    size: 0.05,
    drag: 2.4,
    bounce: 0,
    lies: 1.6,
  },
  receipt: {
    colors: ['#fffdf4', '#f1efe2', '#ffffff'],
    size: 0.12,
    drag: 3.2,
    bounce: 0,
    lies: 1.3,
    falls: 0.35,
  },
  foam: { colors: ['#ffe27a', '#ffd24a'], size: 0.1, drag: 1.2, bounce: 0.3, lies: 1 },
  sandwich: {
    colors: ['#d79a55', '#7fb04a', '#f3dcae'],
    size: 0.17,
    drag: 0.3,
    bounce: 0.2,
    lies: 1.2,
  },
  dove: { colors: ['#ffffff', '#eef2fb'], size: 0.24, drag: 1, bounce: 0, lies: 1, flies: true },
  paper: {
    colors: ['#fffdf4', '#d8d2c0'],
    size: 0.07,
    drag: 2.6,
    bounce: 0,
    lies: 1.4,
    falls: 0.5,
  },
  splinter: {
    colors: ['#d8c79c', '#b39c6a', '#8f7a4c'],
    size: 0.13,
    drag: 0.4,
    bounce: 0.3,
    lies: 1.4,
  },
  frost: {
    colors: ['#cfe6f2', '#a9cde2', '#86b4d0'],
    size: 0.055,
    drag: 2.6,
    bounce: 0,
    lies: 1.2,
    melts: true,
  },
  ice: { colors: ['#e2f4ff', '#a8dcf6', '#d9d3cd'], size: 0.13, drag: 0.3, bounce: 0.4, lies: 1 },
  paint: {
    colors: ['#e3101c', '#c40a16', '#f42a30'],
    size: 0.1,
    drag: 0.15,
    bounce: 0,
    lies: 3.2,
    sticks: true,
  },
};
const KINDS = Object.keys(BITS);
const LEFTOVERS = ['screw', 'sawdust', 'receipt', 'foam', 'sandwich'];

/** The parts that come off, and come back. */
const PARTS = ['helmet', 'arm', 'arm', 'leg', 'leg', 'vest'];
const APART_FOR = 2.1;
const COMES_BACK = 0.5;
const FOUNTAIN_FOR = 20;

export class Mess {
  count = 0; // the bits that there are now
  dropped = 0; // the bits there have ever been
  mopped = 0;
  parts = [];
  pillars = [];
  fountains = [];
  booms = [];
  shake = 0; // from 0 to 1
  interference = false;
  bloody = false;
  calm = false; // whoever asks for less motion gets it lying down already
  #at = 0;
  #seed = 11;
  #owed = 0;

  constructor(plan) {
    this.plan = plan;
    for (const name of ['x', 'y', 'z', 'speedX', 'speedY', 'speedZ', 'phase'])
      this[name] = new Float32Array(MOST);
    this.kind = new Uint8Array(MOST);
    this.color = new Uint8Array(MOST);
    this.state = new Uint8Array(MOST); // 0 is nothing, 1 is in the air, 2 is lying down, 3 is on a wall
    this.survey();
  }

  random() {
    this.#seed = (this.#seed * 16807) % 2147483647;
    return this.#seed / 2147483647;
  }

  /** How high the floor and the ceiling are everywhere, so that ten thousand screws needn't ask. */
  survey() {
    const { plan } = this;
    const { left, top, wide, tall } = plan.extent;
    [this.left, this.top, this.wide, this.tall] = [left, top, wide / CELL, tall / CELL];
    this.rooms = new Int16Array(this.wide * this.tall).fill(-1);
    for (let cell = 0; cell < this.rooms.length; cell++) {
      const x = this.left + ((cell % this.wide) + 0.5) * CELL;
      const y = this.top + (Math.floor(cell / this.wide) + 0.5) * CELL;
      this.rooms[cell] = plan.roomAt(x, y)?.index ?? -1;
    }
  }

  #roomAt(x, y) {
    const column = Math.floor((x - this.left) / CELL);
    const row = Math.floor((y - this.top) / CELL);
    if (column < 0 || row < 0 || column >= this.wide || row >= this.tall) return undefined;
    return this.plan.rooms[this.rooms[row * this.wide + column]];
  }

  /** Which room is there, by its number, or -1. */
  roomIndex(x, y) {
    return this.#roomAt(x, y)?.index ?? -1;
  }

  add(kind, { x, y, z }, speed, up = speed, spread = 0.15) {
    const at = this.#at;
    this.#at = (at + 1) % MOST;
    const angle = this.random() * Math.PI * 2;
    const fast = speed * Math.sqrt(this.random());
    this.x[at] = x + (this.random() - 0.5) * spread;
    this.y[at] = y + (this.random() - 0.5) * spread;
    this.z[at] = z + (this.random() - 0.5) * spread;
    this.speedX[at] = Math.cos(angle) * fast;
    this.speedY[at] = Math.sin(angle) * fast;
    this.speedZ[at] = up * (0.5 + this.random() * 0.7);
    this.phase[at] = this.random() * 6;
    this.kind[at] = KINDS.indexOf(kind);
    this.color[at] = Math.floor(this.random() * BITS[kind].colors.length);
    this.state[at] = 1;
    if (!BITS[kind].melts) this.dropped++;
    if (this.calm) this.#layDown(at);
  }

  /** Where it would have ended up. */
  #layDown(at) {
    for (let far = 0.5; far > 0; far -= 0.1) {
      const x = this.x[at] + this.speedX[at] * far;
      const y = this.y[at] + this.speedY[at] * far;
      const room = this.#roomAt(x, y);
      if (!room || room.ceiling - room.floor < 0.3) continue;
      if (
        this.plan.reach(
          { x: this.x[at], y: this.y[at], z: this.z[at] },
          { x, y, z: room.floor + 0.3 },
        ) < 1
      )
        continue;
      [this.x[at], this.y[at], this.z[at], this.state[at]] = [x, y, room.floor, 2];
      return;
    }
    this.state[at] = 0;
  }

  #burst(count, from, speed, up) {
    for (let bit = 0; bit < count; bit++)
      this.add(LEFTOVERS[Math.floor(this.random() ** 1.5 * LEFTOVERS.length)], from, speed, up);
  }

  #paint(count, from, speed, up) {
    for (let drop = 0; drop < count; drop++) this.add('paint', from, speed, up);
  }

  hear(events, time) {
    for (const event of events) this.#hearOne(event, time);
  }

  #hearOne({ name, x, y, z, about, harm }, time) {
    const chest = about?.chest;
    if (name === 'kicked')
      for (let bit = 0; bit < 60; bit++)
        this.add('splinter', { x: 8.7 + this.random() * 3.6, y: -4.7, z: this.random() * 3 }, 4, 3);
    if (name === 'wall')
      for (let bit = 0; bit < 80; bit++)
        this.add(
          'splinter',
          { x: 9.6 + this.random() * 1.8, y: 15.8, z: this.random() * 2.5 },
          3,
          2,
        );
    if (name === 'boom') {
      this.booms.push({ x, y, z, at: time });
      this.shake = Math.max(this.shake, 0.6);
      for (let bit = 0; bit < 70; bit++) this.add('paper', { x, y, z }, 6, 4);
    }
    if (name === 'volume' || name === 'index') {
      this.shake = 1;
      for (let bit = 0; bit < 50; bit++) this.add('sawdust', { x, y, z: z + 0.2 }, 5, 2.5);
      for (let bit = 0; bit < 24; bit++) this.add('paper', { x, y, z: z + 1 }, 4, 4);
    }
    if (name === 'shredder' || name === 'bothHoppers')
      this.#shred(about, name === 'shredder' ? 45 : 90);
    if (name === 'extinguisher') this.#spray('frost', about, 5, 9);
    if (name === 'wholeTank') this.#spray('frost', about, 130, 11);
    if (name === 'shattered') for (let bit = 0; bit < 60; bit++) this.add('ice', chest, 4, 4);
    if (name === 'missed') this.add('paper', { x, y, z }, 0.5, 0.5);
    if (name === 'mop') this.wantsMopping = true;
    if (name === 'hit') {
      if (this.interference) this.#burst(harm > 1 ? 26 : 7, chest, 3.5, 4);
      else for (let bit = 0; bit < Math.min(3, harm); bit++) this.add('paper', chest, 1.5, 2);
      if (this.bloody) this.#paint(harm > 1 ? 110 : 26, chest, 3, 4.5);
    }
    if (name === 'served') {
      if (this.interference) this.#helpFromAbove(about, chest, time);
      if (this.bloody) {
        this.#paint(900, chest, 7.5, 7);
        this.fountains.push({ about, until: time + FOUNTAIN_FOR });
      }
    }
  }

  #shred(player, count) {
    this.shake = Math.max(this.shake, count / 200);
    this.#spray('paper', player, count, 13);
  }

  /** Ahead, from the hands of whoever is holding it. */
  #spray(kind, { x, y, eye, angle }, count, speed) {
    const from = { x: x + Math.cos(angle) * 0.8, y: y + Math.sin(angle) * 0.8, z: eye - 0.35 };
    for (let bit = 0; bit < count; bit++) {
      const at = this.#at;
      this.add(kind, from, 0.1, 1, 0.1);
      if (this.state[at] !== 1) continue;
      const off = angle + (this.random() - 0.5) * 0.7;
      const fast = speed * (0.4 + this.random() * 0.7);
      this.speedX[at] = Math.cos(off) * fast;
      this.speedY[at] = Math.sin(off) * fast;
      this.speedZ[at] = (this.random() - 0.35) * 3;
    }
  }

  /** The demon had this in hand. */
  #helpFromAbove(about, chest, time) {
    this.pillars.push({ x: about.x, y: about.y, z: about.z, at: time });
    this.#burst(420, chest, 6.5, 8);
    for (let dove = 0; dove < 14; dove++) this.add('dove', chest, 2, 3);
    // Dale is put back together. His crew stay where they fell, and turn up in the waiting room.
    const stays = about.remains;
    if (stays) stays.isScattered = true;
    else about.isApart = true;
    about.isWrong = true;
    for (const part of PARTS) {
      const angle = this.random() * Math.PI * 2;
      const far = this.calm ? 0 : 3 + this.random() * 5;
      this.parts.push({
        part,
        about,
        stays: Boolean(stays),
        at: time,
        turn: this.random() * 6,
        ...chest,
        speedX: Math.cos(angle) * far,
        speedY: Math.sin(angle) * far,
        speedZ: this.calm ? 0 : 4 + this.random() * 5,
      });
    }
  }

  step(dt, time, player) {
    this.#gush(dt, time);
    this.#moveParts(dt, time);
    this.pillars = this.pillars.filter(({ at }) => time - at < 3);
    this.booms = this.booms.filter(({ at }) => time - at < 1);
    this.shake = Math.max(0, this.shake - dt * 2.4);
    if (this.wantsMopping) this.#mop(player);
    this.wantsMopping = false;
    this.count = 0;
    for (let at = 0; at < MOST; at++) {
      if (this.state[at]) this.count++;
      if (this.state[at] === 1) this.#moveBit(at, dt, time);
    }
  }

  #moveBit(at, dt, time) {
    const { x, y, z, speedX, speedY, speedZ } = this;
    const bit = BITS[KINDS[this.kind[at]]];
    const slows = Math.exp(-bit.drag * dt);
    speedX[at] *= slows;
    speedY[at] *= slows;
    if (bit.flies) {
      const turn = time * 1.4 + this.phase[at];
      speedX[at] += Math.cos(turn) * 4 * dt;
      speedY[at] += Math.sin(turn) * 4 * dt;
      speedZ[at] += (1.5 + Math.sin(turn * 0.6) - speedZ[at]) * 2 * dt;
    } else {
      speedZ[at] = Math.max(speedZ[at] - FALLING * dt, bit.falls ? -bit.falls * 3 : -30);
    }
    const [toX, toY] = [x[at] + speedX[at] * dt, y[at] + speedY[at] * dt];
    const room = this.#roomAt(toX, toY);
    if (!room || z[at] < room.floor - 0.15 || z[at] > room.ceiling + 0.05) {
      // It has met a wall. Paint stays there, and everything else falls down.
      if (bit.sticks) {
        this.state[at] = 3;
        return;
      }
      speedX[at] *= -0.3;
      speedY[at] *= -0.3;
      z[at] += Math.min(0, speedZ[at]) * dt;
      const here = this.#roomAt(x[at], y[at]);
      if (!here || z[at] < here.floor) this.#land(at, here, bit);
      return;
    }
    [x[at], y[at]] = [toX, toY];
    z[at] += speedZ[at] * dt;
    if (z[at] > room.ceiling - 0.05 && room.look.ceiling !== 'sky') {
      z[at] = room.ceiling - 0.05;
      speedZ[at] = bit.flies ? -0.6 : -0.4;
    }
    if (bit.flies && z[at] < room.floor + 0.6) speedZ[at] = 1.5;
    else if (z[at] <= room.floor) this.#land(at, room, bit);
  }

  #land(at, room, bit) {
    if (room?.look.floor === 'fire' || !room) {
      this.state[at] = 0;
      return;
    }
    if (bit.melts) {
      this.state[at] = 0;
      return;
    }
    this.z[at] = room.floor;
    if (bit.bounce && this.speedZ[at] < -1.2) {
      this.speedZ[at] *= -bit.bounce;
      this.speedX[at] *= 0.6;
      this.speedY[at] *= 0.6;
    } else this.state[at] = 2;
  }

  /** It goes on while he walks to his seat, and while he fills in the form. */
  #gush(dt, time) {
    this.fountains = this.fountains.filter(({ until }) => time < until && this.bloody);
    this.#owed += dt * 260;
    const drops = Math.floor(this.#owed);
    this.#owed -= drops;
    for (const { about } of this.fountains) {
      const from = {
        x: about.x,
        y: about.y,
        z: about.z + about.size * (about.mood === 'down' ? 0.3 : 0.8),
      };
      for (let drop = 0; drop < drops; drop++) this.add('paint', from, 1.1, 9.2, 0.12);
    }
  }

  #moveParts(dt, time) {
    for (const part of this.parts) {
      const age = time - part.at;
      if (part.stays && age > 4) continue;
      const home = part.about.chest;
      if (age > APART_FOR && !part.stays) {
        const back = Math.min(1, (dt / COMES_BACK) * 5);
        for (const way of ['x', 'y', 'z']) part[way] += (home[way] - part[way]) * back;
        continue;
      }
      part.speedZ -= FALLING * dt;
      if (!this.calm) part.turn += dt * 7;
      const room = this.#roomAt(part.x + part.speedX * dt, part.y + part.speedY * dt);
      if (!room || part.z < room.floor - 0.1 || part.z > room.ceiling) {
        part.speedX *= -0.6;
        part.speedY *= -0.6;
      } else {
        part.x += part.speedX * dt;
        part.y += part.speedY * dt;
      }
      part.z += part.speedZ * dt;
      const floor = this.#roomAt(part.x, part.y)?.floor ?? 0;
      if (part.z < floor + 0.15) {
        part.z = floor + 0.15;
        part.speedZ = Math.abs(part.speedZ) * 0.45;
        part.speedX *= 0.6;
        part.speedY *= 0.6;
      }
    }
    this.parts = this.parts.filter((part) => {
      if (part.stays) return true;
      const isBack = time - part.at > APART_FOR + COMES_BACK;
      if (isBack) part.about.isApart = false;
      return !isBack;
    });
  }

  #mop({ x, y, angle }) {
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    for (let at = 0; at < MOST; at++) {
      if (this.state[at] < 2) continue;
      const [across, down] = [this.x[at] - x, this.y[at] - y];
      const ahead = across * cos + down * sin;
      const beside = Math.abs(down * cos - across * sin);
      if (ahead < -0.2 || ahead > 2.6 || beside > 1.1) continue;
      this.state[at] = 0;
      this.mopped++;
    }
  }

  /** Over 100 as soon as anything has happened, which is the joke. */
  get percent() {
    const left = this.count ? this.dropped - this.mopped : 0;
    return Math.max(0, Math.round(left / 4));
  }

  forEach(draw) {
    for (let at = 0; at < MOST; at++)
      if (this.state[at]) draw(at, this.kind[at], this.state[at] === 2, this.state[at] === 3);
  }

  nearestBit({ x, y }) {
    let nearest = FAR;
    for (let at = 0; at < MOST; at++)
      if (this.state[at] === 2)
        nearest = Math.min(nearest, Math.hypot(this.x[at] - x, this.y[at] - y));
    return nearest;
  }
}

export const KIND_LIST = KINDS.map((name) => BITS[name]);
