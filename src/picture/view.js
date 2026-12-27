// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { hands, stamp, verdict } from '../../content/art/hands.js';
import { helper, parts, person, pillar } from '../../content/art/people.js';
import { caller, goal, things, volume } from '../../content/art/things.js';
import { banner, ceilings, floors, sign, SKIES, walls } from '../../content/art/walls.js';
import { KIND_LIST } from '../mess/index.js';
import { angleBetween } from '../game/player.js';
import { PEOPLE, SCROLL, STAMP } from '../game/rules.js';
import { verdicts } from '../../content/words.js';
import { Caster, VIEW_HEIGHT } from './caster.js';
import { Lighting } from './lighting.js';
import { ink, WIDTH, withGlow } from './pen.js';
import { createAlbum, toSquares } from './squares.js';

const SIGN_SQUARES = 60; // to a meter
const FINER = 2; // squares in the building for each one that its artist thinks in
const STRIDE = 0.7;
const BOB = 6;
const HAND = 1.55;
/** How long each is seen being used, in seconds. */
const USED_FOR = {
  clipboard: 0.16,
  printer: 0.06,
  shredder: 0.16,
  rope: 0.3,
  tube: 0.14,
  extinguisher: 0.12,
  buffer: 0.1,
  terms: 0.5,
  code: 0.6,
  bell: 0.16,
  mop: 0.14,
};
const STAMP_FOR = 0.42; // seconds
const CENTERED = ['shredder', 'tube', 'buffer', 'terms', 'code'];
const PILLAR_FOR = 2.2;
const SIZES = {
  coffee: 0.5,
  labels: 0.45,
  printer: 0.7,
  fern: 1.5,
  cooler: 1.5,
  brazier: 1.9,
  lamp: 0.6,
  shredder: 0.9,
  rope: 1,
  tube: 0.9,
  extinguisher: 0.8,
  buffer: 1.1,
  terms: 0.8,
  code: 1,
  paper: 0.5,
  mail: 0.5,
  foam: 0.5,
  charge: 0.5,
  nail: 0.34,
  estimate: 0.5,
  violation: 0.55,
  flame: 0.5,
  lift: 3.4,
  hardcover: 0.8,
  form: 0.75,
  cake: 0.8,
  word: 1.5,
  diner: 1.8,
  truck: 3.6,
  sheet: 1.2,
  note: 0.6,
  blade: 0.75,
  bracket: 0.6,
};
const GOAL = 1.7;
const VOLUME = 2.7;
const SINKS = 1.4;
const LAVA = [-0.11, -0.066];
const CALLER = 2.5;
const GUEST = 0.9;
const FIRES_LIT = 8; // that throw light. More of them would be slow, and no brighter
const BOOM_FOR = 0.45;
const RED = ink('#c8303c');
const SHEET = ['#d9ceb2', '#cfc3a4', '#b3a582'].map(ink);
const COLD = [0.6, 0.95, 1.5];
const FAINT = [1.45, 1.25, 0.7];
const PERSON_SQUARES = 32; // to a meter
const BADGE_SPOTS = 14;
const BADGE = { paper: ink('#fffdf2'), top: ink('#3f76c4'), ink: ink('#2a2430') };
const TOO_NEAR = 0.8; // meters; whoever is nearer than this would be the whole picture

const textures = createAlbum((name) => {
  const [kind, which] = name.split(':');
  if (SKIES.includes(which)) return toSquares(256, 128, ceilings[which], { seed: 7, scale: 2 });
  if (kind !== 'wall') {
    const draw = { floor: floors, ceiling: ceilings }[kind][which];
    return withGlow(toSquares(64, 64, draw, { seed: 5, scale: FINER }));
  }
  const wall = withGlow(toSquares(64, 128, walls[which], { seed: 3, scale: FINER }));
  // One door, however wide the doorway is; and plain stone above whatever is at eye level.
  return {
    ...wall,
    fits: ['door', 'hatch'].includes(which),
    above: which === 'hall' ? textures('wall:basalt') : null,
  };
});

/** Light from one side and from below, as in a place that's lit by a lake. */
function inFirelight(draw, width = 64, height = 64) {
  return (art) => {
    draw(art);
    const { canvas } = art;
    canvas.save();
    canvas.globalCompositeOperation = 'source-atop';
    const across = canvas.createLinearGradient(width * 0.2, 0, width * 0.8, 0);
    across.addColorStop(0, '#0c041cb8');
    across.addColorStop(0.45, '#0c041c30');
    across.addColorStop(0.72, '#ffb06000');
    across.addColorStop(1, '#ffb05a60');
    canvas.fillStyle = across;
    canvas.fillRect(0, 0, width, height);
    const down = canvas.createLinearGradient(0, 0, 0, height);
    down.addColorStop(0, '#ffe8c01c');
    down.addColorStop(0.5, '#00000000');
    down.addColorStop(1, '#0a021666');
    canvas.fillStyle = down;
    canvas.fillRect(0, 0, width, height);
    canvas.restore();
  };
}

/** Dust and scratches, only where something is already drawn. It's what keeps them from being toys. */
function grime(art) {
  const { canvas } = art;
  canvas.save();
  canvas.globalCompositeOperation = 'source-atop';
  art.specks(420, '#1a0a1450', 1.5);
  art.specks(160, '#ffffff38', 1.4);
  canvas.restore();
}

const people = createAlbum((name) => {
  const [kind, pose, wrong] = name.split(':');
  const draw = (art) => {
    person(art, kind, pose, Boolean(wrong));
    grime(art);
  };
  // As many squares to a meter for everybody, and few enough to count.
  const scale = ((PEOPLE[kind] ?? PEOPLE.drywaller).size * PERSON_SQUARES) / 64;
  return toSquares(64, 64, inFirelight(draw), { scale, seed: 3, shades: 20 });
});
const pieces = createAlbum((name) => {
  const [part, kind] = name.split(':');
  return toSquares(
    64,
    64,
    inFirelight((art) => parts[part](art, kind)),
    { scale: 1.6 },
  );
});
const standing = createAlbum((name) => {
  const [kind, number, isDone] = name.split(':');
  const numbered = { volume, caller }[kind];
  const draw =
    kind === 'goal'
      ? (art) => goal(art, number, isDone === 'done')
      : numbered
        ? (art) => numbered(art, Number(number))
        : things[kind];
  return withGlow(toSquares(64, 64, inFirelight(draw), { scale: 1.2, shades: 16 }));
});
const held = createAlbum((name) => {
  const [tool, used] = name.split(':');
  return toSquares(
    120,
    96,
    inFirelight((art) => hands[tool](art, Boolean(used)), 120, 96),
    { scale: HAND },
  );
});
const stamps = createAlbum((name) =>
  name === 'hand'
    ? toSquares(120, 96, inFirelight(stamp, 120, 96), { scale: HAND })
    : toSquares(112, 44, (art) => verdict(art, name), { scale: 1.6 }),
);
const light = createAlbum((name) =>
  name === 'pillar'
    ? toSquares(32, 64, pillar, { scale: 2 })
    : toSquares(64, 64, helper, { scale: 2 }),
);
const bits = KIND_LIST.map((bit) => ({ ...bit, inks: bit.colors.map(ink) }));

const POSES = [
  'stand',
  'left',
  'right',
  'reach',
  'flinch',
  'down',
  'sit',
  'back',
  'backLeft',
  'backRight',
];

/** Which texture is on each part of a room. */
function namesOf({ wall, floor, ceiling, upper, riser }) {
  const sky = SKIES.find((one) => one === ceiling || one === wall) ?? 'sky';
  return {
    wall: `${SKIES.includes(wall) ? 'ceiling' : 'wall'}:${wall}`,
    floor: `floor:${floor}`,
    ceiling: `ceiling:${ceiling}`,
    upper: upper && `wall:${upper}`,
    riser: `wall:${riser}`,
    sky: `ceiling:${sky}`,
  };
}

/** What the rooms of a floor are covered with, by the names that `textures` knows. */
function wallsOf({ rooms, look }) {
  const names = rooms.flatMap((room) => Object.values(namesOf({ ...look, ...room.look })));
  return [...new Set(names.filter(Boolean))].map((name) => () => textures(name));
}

/** Everybody who could turn up on a floor, and whatever they'd do. */
function castOf({ crew = [], later = [], callers = [], lastCall = [], boss, dale, ally }) {
  const all = [
    ...crew.flat(),
    ...later,
    ...callers.flatMap(({ brings = [] }) => brings),
    ...lastCall,
    ...(boss?.fixes ?? []).flatMap(({ brings = [] }) => brings),
    ...(boss ? [boss] : []),
    ...(dale || ally ? [{ kind: 'dale' }] : []),
  ];
  const kinds = new Set(all.flatMap(({ kind }) => [kind, PEOPLE[kind].without ?? kind]));
  const shots = new Set([...kinds].map((kind) => PEOPLE[kind]?.shot).filter(Boolean));
  return [
    ...[...kinds].flatMap((kind) => POSES.map((pose) => () => people(`${kind}:${pose}`))),
    ...[...shots, 'dizzy', 'boom', 'flame'].map((name) => () => standing(name)),
  ];
}

/** What the demon sees. */
export class View {
  #looks = new WeakMap();
  #level = null;
  #toPaint = [];
  #coming = null; // the floor after this one, once there's time for it

  constructor(pen) {
    this.pen = pen;
    this.caster = new Caster(pen.memory);
  }

  draw(game, mess, { calm, coming }) {
    const { player, plan, time } = game;
    // Whatever is heavy enough can be felt through the floor.
    const shaken = calm ? 0 : Math.sin(time * 47) * mess.shake * 0.06;
    const eye = {
      x: player.x,
      y: player.y,
      z: player.eye + shaken,
      angle: player.angle,
      tilt: player.tilt,
      room: player.room,
    };
    this.#paintAhead(game.level, coming);
    this.#light(game, mess);
    this.#hangSigns(plan, game.called);
    this.caster.draw(plan, eye, {
      lighting: this.lighting,
      textures: (room) => this.#lookOf(room),
      time: calm ? 0 : time,
    });
    this.#drawEverybody(game, mess, eye);
    this.#drawTools(game, eye);
    this.#drawMess(game, mess, eye);
    this.#drawPillars(mess, time, eye, calm);
    this.#drawPrints(game, eye);
    this.#drawHand(player, calm);
    this.#drawStamp(player);
  }

  /** Heaven's help lights the whole hall, and so does whatever Dale fires. */
  #light({ plan, level, lamps, shots, fires, changes, time }, mess) {
    if (this.lighting?.plan !== plan) {
      this.lighting = new Lighting(plan, level.lights);
      this.changes = 0;
    }
    if (this.changes !== changes) {
      this.changes = changes;
      this.lighting.survey();
    }
    const pillars = mess.pillars
      .map(({ x, y, at }) => ({
        x,
        y,
        reach: 7,
        color: [1, 0.85, 0.5],
        power: glowOf(time - at) * 1.3,
      }))
      .filter(({ power }) => power > 0);
    const flying = shots.map(({ x, y }) => ({
      x,
      y,
      reach: 1.8,
      color: [1, 0.75, 0.45],
      power: 0.6,
    }));
    const booms = mess.booms.map(({ x, y, at }) => ({
      x,
      y,
      reach: 6,
      color: [1, 0.55, 0.2],
      power: 0.9 * Math.max(0, 1 - (time - at) / BOOM_FOR),
    }));
    const burning = fires.slice(-FIRES_LIT).map(({ x, y, until }) => ({
      x,
      y,
      reach: 2.6,
      color: [1, 0.45, 0.14],
      power: 0.5 * Math.min(1, until - time),
    }));
    this.lighting.update(lamps, [...pillars, ...flying, ...booms, ...burning]);
  }

  /**
   * To paint somebody takes a few hundredths of a second, which can be seen if it's done when he comes
   * through the door. So they're painted one at a time, from the moment that the floor begins.
   */
  #paintAhead(level, coming) {
    if (level !== this.#level) [this.#level, this.#toPaint] = [level, castOf(level)];
    if (!this.#toPaint.length && coming && coming !== this.#coming) {
      this.#coming = coming;
      this.#toPaint = [...wallsOf(coming), ...castOf(coming)];
    }
    this.#toPaint.shift()?.();
  }

  /** Paints each sign once, and again if there's something to `then` add to it. */
  #hangSigns({ lines }, called = 0) {
    for (const { sign: one } of lines) {
      if (!one) continue;
      const words = one.then && called >= one.then.called ? one.then.lines : one.lines;
      if (one.painted === words) continue;
      one.painted = words;
      const wide = Math.round(
        Math.hypot(one.to[0] - one.from[0], one.to[1] - one.from[1]) * SIGN_SQUARES,
      );
      const tall = Math.round((one.heights[1] - one.heights[0]) * SIGN_SQUARES);
      one.picture = toSquares(wide, tall, (art) =>
        (one.isBanner ? banner : sign)(art, words, wide, tall),
      );
    }
  }

  #lookOf(room) {
    if (!this.#looks.has(room)) {
      const names = namesOf(room.look);
      const look = Object.entries(names).map(([part, name]) => [part, name && textures(name)]);
      const { floor } = room.look;
      this.#looks.set(room, {
        ...Object.fromEntries(look),
        // How fast the floor goes by, in meters a second. A belt's arrows point along it.
        flows: room.belt ?? (floor === 'fire' ? LAVA : null),
      });
    }
    return this.#looks.get(room);
  }

  #drawEverybody(game, mess, eye) {
    const { level, plan, things: left, shots, workers, remains, lamps, time } = game;
    const all = [];
    const add = (one) => all.push({ z: plan.roomAt(one.x, one.y)?.floor ?? 0, ...one });
    for (const { kind, lamp, ...at } of level.furniture)
      if (!lamp || lamps[lamp] > 0.5) add({ ...at, picture: standing(kind), size: SIZES[kind] });
      else add({ ...at, picture: standing(kind), size: SIZES[kind], bright: 90 });
    for (const seat of level.seats)
      if (!workers.some(({ mood, x, y }) => mood === 'seated' && x === seat.x && y === seat.y))
        add({ ...seat, picture: standing('chair'), size: 1.5 });
    for (const { x, y, z, kind } of left)
      add({ x, y, z, picture: standing(kind), size: SIZES[kind] });
    for (const { x, y, z, kind } of shots)
      add({
        x,
        y,
        z: z - 0.2,
        picture: standing(kind),
        size: SIZES[kind],
        bright: 256,
      });
    for (const { x, y, kind } of level.guests ?? [])
      add({ x, y, size: PEOPLE[kind].size * GUEST, picture: people(`${kind}:sit`) });
    for (const one of game.callers) {
      const { x, y, z, look, number = 0, isCalled, isHidden } = one;
      if (isHidden && !game.openCallers.includes(one) && !isCalled) continue;
      const name = look ? `goal:${look}${isCalled ? ':done' : ''}` : `caller:${number}`;
      add({ x, y, z, picture: standing(name), size: look ? GOAL : CALLER, bright: 230 });
    }
    // A fire grows, and dies down, and doesn't flicker.
    for (const { x, y, z, until } of game.fires) {
      const size = Math.min(1, (until - time) * 1.2) * (0.6 + Math.sin(time * 5 + x * 3) * 0.08);
      add({ x, y, z, picture: standing('flame'), size, bright: 256 });
    }
    for (const { x, y, z } of game.posts) add({ x, y, z, picture: standing('post'), size: 1.15 });
    for (const { x, y, z } of game.tools.canisters)
      add({ x, y, z: z - 0.17, picture: standing('canister'), size: 0.36, bright: 230 });
    // They're heavy enough to go some way into the floor, and then you can see over them.
    for (const { x, y, z, number, hasLanded } of game.tools.volumes)
      add({
        x,
        y,
        z: hasLanded ? z - SINKS : z,
        picture: standing(`volume:${number}`),
        size: VOLUME,
      });
    for (const { x, y, z, at } of mess.booms) {
      const age = (time - at) / BOOM_FOR;
      const size = 1.2 + age * 2.6;
      if (age < 1)
        add({ x, y, z: z - size / 2, picture: standing('boom'), size, glow: 0.95 * (1 - age) });
    }
    for (const { x, y, z, kind, size, isScattered } of remains)
      if (!isScattered)
        add({ x, y, z, size, picture: people(`${PEOPLE[kind].without ?? kind}:down`) });
    if (game.ally) add(this.#person(game.ally, eye, time));
    for (const worker of workers) {
      const isRemains = worker.remains && worker.mood === 'down';
      if (worker.isApart || isRemains) continue;
      const one = this.#person(worker, eye, time);
      add(one);
      if (worker.isDale && worker.mood === 'seated')
        add({
          x: one.x,
          y: one.y,
          z: one.z + 1.85,
          picture: standing('lunch'),
          size: 1,
          bright: 240,
        });
      if (worker.mood !== 'staggered') continue;
      const nearer = {
        x: worker.x + (eye.x - worker.x) * 0.02,
        y: worker.y + (eye.y - worker.y) * 0.02,
      };
      add({
        ...nearer,
        z: one.z + worker.size * 0.86,
        picture: standing('dizzy'),
        size: 0.8,
        bright: 256,
      });
    }
    for (const { x, y, z, part, about, turn } of mess.parts)
      add({
        x,
        y,
        z: z - about.size * 0.35,
        picture: pieces(`${part}:${about.kind}`),
        size: about.size * 0.8,
        turn,
      });

    const far = ({ x, y }) => (x - eye.x) ** 2 + (y - eye.y) ** 2;
    all.sort((a, b) => far(b) - far(a));
    for (const one of all) {
      if (far(one) < TOO_NEAR ** 2) continue;
      this.caster.drawStanding(eye, one);
      if (one.badges) this.#drawBadges(eye, one);
    }
  }

  #person(worker, eye, time) {
    const { x, y, look: kind, mood, size, walked, isWrong, floats = 0 } = worker;
    // Whatever flies goes up and down a little, unless it has been stopped.
    const isUp = floats && !['down', 'seated'].includes(mood);
    const z =
      worker.z + (isUp ? floats + (mood === 'frozen' ? 0 : Math.sin(time * 2.4 + x) * 0.1) : 0);
    const toEye = Math.atan2(eye.y - y, eye.x - x);
    const isAway = Math.abs(angleBetween(worker.angle, toEye)) > 1.75;
    const beat = floats ? time * 5 : walked / STRIDE;
    const foot = Math.floor(beat) % 2 ? 'left' : 'right';
    let pose =
      {
        waiting: 'stand',
        looking: 'stand',
        windup: 'reach',
        dashing: 'reach',
        flinching: 'flinch',
        down: 'down',
        seated: 'sit',
        fixing: 'reach',
        frozen: 'flinch',
        staggered: 'flinch',
      }[mood] ?? foot;
    if (mood === 'blind') pose = Math.floor(time * 2) % 2 ? 'flinch' : foot;
    if (isAway && !['down', 'seated'].includes(mood))
      pose = pose === 'left' ? 'backLeft' : pose === 'right' ? 'backRight' : 'back';
    return {
      x,
      y,
      z,
      size,
      picture: people(`${kind}:${pose}${isWrong ? ':wrong' : ''}`),
      tint: mood === 'frozen' || worker.chill > 3 ? COLD : mood === 'staggered' ? FAINT : null,
      badges: mood === 'down' ? 0 : worker.badges,
      isAway,
    };
  }

  /** The badges that are stuck on somebody. The first is on his chest, and the rest are wherever. */
  #drawBadges(eye, { x, y, z, size, badges }) {
    const { caster, pen } = this;
    for (let badge = 0; badge < Math.min(badges, BADGE_SPOTS); badge++) {
      const up = badge ? 0.34 + ((badge * 37) % 53) / 100 : 0.55;
      const beside = badge ? (((badge * 53) % 40) / 100 - 0.2) * size * 0.8 : 0.1;
      const at = caster.place(eye, x, y, z + size * up);
      if (!at) return;
      const wide = Math.max(2, 0.26 * at.scale);
      const tall = Math.max(2, 0.17 * at.scale);
      const left = Math.round(at.x + beside * at.scale - wide / 2);
      const top = Math.round(at.y - tall / 2);
      for (let row = Math.max(0, top); row < Math.min(VIEW_HEIGHT, top + tall); row++) {
        const down = (row - top) / tall;
        for (let column = Math.max(0, left); column < Math.min(WIDTH, left + wide); column++) {
          const square = row * WIDTH + column;
          if (at.far - 0.3 > caster.depths[square]) continue;
          const over = (column - left) / wide;
          const isInk =
            down > 0.55 && down < 0.8 && over > 0.15 && over < 0.85 && Math.floor(over * 11) % 3;
          pen.memory[square] = down < 0.36 ? BADGE.top : isInk ? BADGE.ink : BADGE.paper;
        }
      }
    }
  }

  /** Ropes, and a very long document. */
  #drawTools({ tools, player, plan }, eye) {
    const thread = (from, to, size) => {
      const far = Math.hypot(to.x - from.x, to.y - from.y);
      const knots = Math.max(1, Math.ceil(far / 0.09));
      for (let knot = 0; knot <= knots; knot++) {
        const [x, y, z] = ['x', 'y', 'z'].map(
          (way) => from[way] + ((to[way] - from[way]) * knot) / knots,
        );
        this.caster.drawBit(eye, x, y, z, size, RED, false, false);
      }
    };
    for (const { ends, z } of tools.ropes) thread({ ...ends[0], z }, { ...ends[1], z }, 0.1);
    if (tools.line) {
      const { to } = tools.line;
      const side = player.angle + Math.PI / 2;
      const hand = {
        x: player.x + Math.cos(side) * 0.3,
        y: player.y + Math.sin(side) * 0.3,
        z: player.eye - 0.4,
      };
      thread(hand, { x: to.x, y: to.y, z: to.chest?.z ?? to.z + 0.8 }, 0.08);
    }
    for (const { x, y, angle, far } of tools.scrolls) {
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      for (let ahead = 0.6; ahead < Math.min(far, SCROLL.long); ahead += 0.4) {
        for (let beside = -SCROLL.wide / 2; beside <= SCROLL.wide / 2; beside += 0.4) {
          const at = { x: x + cos * ahead - sin * beside, y: y + sin * ahead + cos * beside };
          const room = plan.roomAt(at.x, at.y);
          if (!room || room.look.floor === 'fire') continue;
          const row = Math.round(ahead / 0.4) % 3;
          this.caster.drawBit(eye, at.x, at.y, room.floor + 0.02, 0.44, SHEET[row], true, false);
        }
      }
    }
  }

  #drawMess(game, mess, eye) {
    mess.forEach((at, kind, isLying, drips) => {
      const bit = bits[kind];
      const [x, y, z] = [mess.x[at], mess.y[at], mess.z[at]];
      const flaps = bit.flies ? 0.6 + 0.4 * Math.sin(game.time * 14 + mess.phase[at]) : 1;
      const size = bit.size * (isLying ? bit.lies : drips ? 1.4 : flaps);
      this.caster.drawBit(eye, x, y, z + 0.01, size, bit.inks[mess.color[at]], isLying, drips);
    });
  }

  /** It fades in and out once, slowly, and never flashes. */
  #drawPillars(mess, time, eye, calm) {
    for (const { x, y, z, at } of mess.pillars) {
      const glow = glowOf(time - at) * 0.9;
      if (glow <= 0) continue;
      const wave = calm ? 0 : Math.sin((time - at) * 4) * 0.06;
      this.caster.drawStanding(eye, { x, y, z, size: 9, picture: light('pillar'), glow });
      this.caster.drawStanding(eye, {
        x,
        y,
        z: z + 2.2 + wave,
        size: 1.5,
        picture: light('helper'),
        bright: 256,
      });
    }
  }

  /** Each hangs in the air for a moment, after whoever it was about has gone. */
  #drawPrints({ tools, time }, eye) {
    for (const { x, y, z, number, at } of tools.prints) {
      const age = (time - at) / STAMP.dries;
      const picture = stamps(verdicts[number % verdicts.length]);
      // Never so near that it can't be read, nor so low that the bar is in front of it.
      const far = Math.hypot(x - eye.x, y - eye.y);
      const size = Math.min(0.62, far * 0.26) * (age < 0.1 ? 1.5 - age * 5 : 1); // it comes down on him
      const middle = Math.max(z, eye.z + (eye.tilt - 0.06) * far);
      const up = middle - size / 2 + Math.max(0, age - 0.4) * far * 0.25;
      this.caster.drawStanding(eye, { x, y, z: up, size, picture, bright: 256 });
    }
  }

  /** In from the left, down, and away again. `STAMP_FOR` is how long that takes. */
  #drawStamp({ stamped }) {
    if (stamped >= STAMP_FOR) return;
    const picture = stamps('hand');
    const part = stamped / STAMP_FOR;
    const away = part < 0.2 ? 1 - part / 0.2 : Math.max(0, (part - 0.5) / 0.5);
    const x = WIDTH / 2 - picture.width / 2 - 12 - away * 190;
    const y = VIEW_HEIGHT - picture.height + 8 + away * (part < 0.2 ? 10 : 90);
    this.pen.picture(picture, x, y);
  }

  #drawHand(player, calm) {
    const picture = held(player.used < USED_FOR[player.tool] ? `${player.tool}:used` : player.tool);
    const raised = player.guardedFor ? Math.min(1, player.guardedFor / 0.1) : 0;
    const swing = calm ? 0 : BOB;
    const x =
      WIDTH / 2 -
      picture.width / 2 +
      62 * (1 - raised) * (CENTERED.includes(player.tool) ? 0 : 1) +
      Math.sin(player.walked * 2) * swing;
    const y =
      VIEW_HEIGHT -
      picture.height +
      14 +
      Math.abs(Math.cos(player.walked * 2)) * swing -
      raised * 26;
    this.pen.picture(picture, x, y);
  }

  /** A small cross, which turns gold when somebody is in it. */
  drawAim(isOnSomebody) {
    const { memory } = this.pen;
    const middle = (VIEW_HEIGHT / 2) * WIDTH + WIDTH / 2;
    const color = ink(isOnSomebody ? '#ffd23c' : '#fff3d8');
    for (const off of isOnSomebody ? [3, 4, 5, 6] : [3, 4])
      for (const at of [-off, off, -off * WIDTH, off * WIDTH]) memory[middle + at] = color;
  }
}

function glowOf(age) {
  return age > PILLAR_FOR ? 0 : Math.sin((age / PILLAR_FOR) * Math.PI);
}
