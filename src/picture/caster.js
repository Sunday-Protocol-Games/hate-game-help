// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { crossing } from '../world/plan.js';
import { BAR_HEIGHT, HEIGHT, lit, WIDTH } from './pen.js';

export const VIEW_HEIGHT = HEIGHT - BAR_HEIGHT;
export const FOCUS = 262; // how far the eye is from the screen, in squares: about 85 degrees across
const MIDDLE = VIEW_HEIGHT / 2;
const TEXELS = 64; // squares of a picture to a meter
const MOST_ROOMS = 40; // that one column looks through
const FADES_AT = 46; // meters
const DARKEST = 0.14;
const NEAREST = 0.001; // to divide by, for an eye that's right on the line between two rooms

/**
 * Draws the building, a column at a time. Each column starts in the room that the eye is in, and draws
 * that room's ceiling and floor as far as its nearest wall. If the wall opens into another room, the
 * column goes on through the opening, and now can only draw inside it. So a step hides what is behind
 * it, a window shows a piece of the lake, and nothing has to be sorted.
 *
 * `depths` keeps how far away every square of the picture is, for whatever is drawn afterward.
 */
export class Caster {
  constructor(memory) {
    this.memory = memory;
    this.depths = new Float32Array(WIDTH * VIEW_HEIGHT);
    this.horizon = MIDDLE; // the row that's as high as the eye
  }

  draw({ rooms }, eye, { lighting, textures, time }) {
    this.lighting = lighting;
    // To look up is to slide everything down. A real head would tilt it as well, and nobody has ever minded.
    this.horizon = MIDDLE + Math.round((eye.tilt ?? 0) * FOCUS);
    const [cos, sin] = [Math.cos(eye.angle), Math.sin(eye.angle)];
    const looks = rooms.map((room) => textures(room));
    this.depths.fill(Infinity);
    for (let column = 0; column < WIDTH; column++) {
      const aside = (column + 0.5 - WIDTH / 2) / FOCUS;
      // One length of this is one meter straight ahead, so a flat wall comes out flat.
      const [across, down] = [cos - sin * aside, sin + cos * aside];
      this.#drawColumn(column, eye, across, down, looks, time);
    }
  }

  #drawColumn(column, eye, across, down, looks, time) {
    let { room } = eye;
    let from = null;
    let passed = 0;
    let [top, bottom] = [0, VIEW_HEIGHT];
    for (let looked = 0; looked < MOST_ROOMS && top < bottom; looked++) {
      let far = Infinity;
      let hit = null;
      for (const line of room.lines) {
        if (line === from) continue;
        const at = crossing(eye.x, eye.y, across, down, line);
        if (at >= passed && at < far) [far, hit] = [at, line];
      }
      if (!hit) return;
      passed = far;
      far = Math.max(NEAREST, far);

      const look = looks[room.index];
      const ceilingAt = this.horizon - ((room.ceiling - eye.z) * FOCUS) / far;
      const floorAt = this.horizon + ((eye.z - room.floor) * FOCUS) / far;
      const wallTop = clamp(Math.ceil(ceilingAt - 0.5), top, bottom);
      const wallBottom = clamp(Math.ceil(floorAt - 0.5), wallTop, bottom);
      const isSky = look.ceiling === look.sky;
      if (isSky) this.#drawSky(column, top, wallTop, eye.angle, look.sky);
      else
        this.#drawFlat(column, top, wallTop, eye, across, down, room.ceiling, look.ceiling, null);
      this.#drawFlat(
        column,
        wallBottom,
        bottom,
        eye,
        across,
        down,
        room.floor,
        look.floor,
        look.flows && [look.flows[0] * time, look.flows[1] * time],
      );
      [top, bottom] = [wallTop, wallBottom];

      const along = Math.hypot(eye.x + across * far - hit.ax, eye.y + down * far - hit.ay);
      // Pictures go from left to right, whichever way the line was drawn.
      const isLeftToRight =
        (hit.ax - eye.x) * (hit.by - eye.y) > (hit.ay - eye.y) * (hit.bx - eye.x);
      const slant = 0.72 + 0.28 * Math.abs((hit.bx - hit.ax) / hit.length);
      const wall = {
        column,
        far,
        along,
        isLeftToRight,
        line: hit,
        eye,
        room,
        slant,
        x: eye.x + across * (far - 0.12),
        y: eye.y + down * (far - 0.12),
      };
      const next = hit.rooms[0] === room ? hit.rooms[1] : hit.rooms[0];
      if (!next && look.wall === look.sky)
        return this.#drawSky(column, top, bottom, eye.angle, look.sky);
      if (!next) {
        this.#drawWall(wall, top, bottom, look.wall, room.floor);
        return;
      }
      const nextLook = looks[next.index];
      if (next.ceiling < room.ceiling) {
        const at = this.horizon - ((next.ceiling - eye.z) * FOCUS) / far;
        const end = clamp(Math.ceil(at - 0.5), top, bottom);
        // Two rooms that are both under the sky have no wall between them up there.
        if (isSky && nextLook.ceiling === nextLook.sky)
          this.#drawSky(column, top, end, eye.angle, look.sky);
        else
          this.#drawWall(
            wall,
            top,
            end,
            nextLook.upper ?? look.wall,
            nextLook.upper ? next.ceiling : room.floor,
            look.wall,
          );
        top = end;
      }
      if (next.floor > room.floor) {
        const at = this.horizon + ((eye.z - next.floor) * FOCUS) / far;
        const start = clamp(Math.ceil(at - 0.5), top, bottom);
        this.#drawWall(wall, start, bottom, nextLook.riser, room.floor);
        bottom = start;
      }
      room = next;
      from = hit;
    }
  }

  #drawWall(
    { column, far, along, isLeftToRight, line, eye, room, slant, x, y },
    top,
    bottom,
    texture,
    foot,
    over,
  ) {
    const { memory, depths } = this;
    const { width, height, colors } = texture;
    const { now } = this.lighting;
    const here = this.lighting.at(x, y);
    const near = faded(far) * slant;
    const [red, green, blue] = [now[here] * near, now[here + 1] * near, now[here + 2] * near];
    const fromLeft = isLeftToRight ? along : line.length - along;
    const across = texture.fits
      ? Math.min(width - 1, Math.floor((fromLeft / line.length) * width))
      : Math.floor(fromLeft * TEXELS) % width;
    const rise = far / FOCUS;
    const { sign } = line;
    // There's one door, however high the wall over it is, and then there's only the wall.
    const plain = texture.fits && over ? over : (texture.above ?? texture);
    const acrossPlain = texture.fits ? Math.floor(fromLeft * TEXELS) % plain.width : across;
    for (let row = top; row < bottom; row++) {
      const z = eye.z + (this.horizon - row - 0.5) * rise;
      let color = 0;
      let isBanner = false;
      if (sign && room.look.wall && z > sign.heights[0] && z < sign.heights[1])
        [color, isBanner] = [this.#signAt(line, along, z, room), Boolean(sign.isBanner)];
      if (!color) {
        // A picture is 4 meters tall. Above that comes another, or the same again.
        const up = Math.max(0, Math.floor((z - foot) * TEXELS));
        color =
          up < height
            ? colors[(height - 1 - up) * width + across]
            : plain.colors[(plain.height - 1 - (up % plain.height)) * plain.width + acrossPlain];
      }
      const at = row * WIDTH + column;
      // Heaven sees to it that its own things can be read.
      if (isBanner) {
        memory[at] = color;
        depths[at] = far;
        continue;
      }
      // The lamps are low, and a high wall goes up into the dark, unless it's out of doors by day.
      const high = room.isInDaylight
        ? 1.1
        : Math.max(0.2, Math.min(1.1, 1.3 - (z - room.floor) * 0.15));
      memory[at] = lit(color, red * high, green * high, blue * high);
      depths[at] = far;
    }
  }

  /** A line may run either way, and a sign has to be read from inside the room. */
  #signAt({ ax, ay, bx, by, sign }, along, z, { corners }) {
    const { picture, heights } = sign;
    const [fromX, fromY] = sign.from;
    const length = Math.hypot(bx - ax, by - ay);
    const x = ax + ((bx - ax) / length) * along;
    const y = ay + ((by - ay) / length) * along;
    const wide = Math.hypot(sign.to[0] - fromX, sign.to[1] - fromY);
    let across = Math.hypot(x - fromX, y - fromY) / wide;
    sign.turned ??= isMirrored(sign, corners);
    if (sign.turned) across = 1 - across;
    const column = Math.min(picture.width - 1, Math.floor(across * picture.width));
    const row = Math.min(
      picture.height - 1,
      Math.floor(((heights[1] - z) / (heights[1] - heights[0])) * picture.height),
    );
    return picture.colors[row * picture.width + column];
  }

  /** A floor or a ceiling. How far away a square of it is depends only on its row. */
  #drawFlat(column, top, bottom, eye, across, down, height, { width, colors }, gone) {
    const { memory, depths } = this;
    const { now } = this.lighting;
    const drop = (eye.z - height) * FOCUS;
    const dim = height > eye.z ? Math.max(0.25, 1 - (height - eye.z) * 0.13) : 1;
    const [goneX, goneY] = gone ? [gone[0] * TEXELS, gone[1] * TEXELS] : [0, 0];
    // A belt's picture has arrows that point east, so it's turned whichever way the belt goes.
    const last = width - 1; // these pictures are 128 squares wide, so this is a quick remainder
    for (let row = top; row < bottom; row++) {
      const far = drop / (row + 0.5 - this.horizon);
      const x = Math.floor((eye.x + across * far) * TEXELS - goneX) & last;
      const y = Math.floor((eye.y + down * far) * TEXELS - goneY) & last;
      const at = row * WIDTH + column;
      const here = this.lighting.at(eye.x + across * far, eye.y + down * far);
      const near = faded(far) * dim;
      memory[at] = lit(
        colors[y * width + x],
        now[here] * near,
        now[here + 1] * near,
        now[here + 2] * near,
      );
      depths[at] = far;
    }
  }

  #drawSky(column, top, bottom, angle, { width, height, colors }) {
    const turned = angle + Math.atan((column - WIDTH / 2) / FOCUS);
    const x = Math.floor((((turned / (Math.PI * 2)) % 1) + 1) * width * 2) % width;
    // Over the top of the picture is the picture again, upside down.
    const up = MIDDLE - this.horizon;
    for (let row = top; row < bottom; row++) {
      this.memory[row * WIDTH + column] =
        colors[
          Math.min(height - 1, Math.floor((Math.abs(row + up) * height) / MIDDLE / 1.15)) * width +
            x
        ];
    }
  }

  /** Where something in the building is on the screen: across, down, and how far away. */
  place(eye, x, y, z) {
    const [offX, offY] = [x - eye.x, y - eye.y];
    const [cos, sin] = [Math.cos(eye.angle), Math.sin(eye.angle)];
    const far = offX * cos + offY * sin;
    if (far < 0.12) return null;
    const scale = FOCUS / far;
    return {
      x: WIDTH / 2 + (offY * cos - offX * sin) * scale,
      y: this.horizon + (eye.z - z) * scale,
      far,
      scale,
    };
  }

  /**
   * Somebody or something flat that always faces the eye, and stands on its lowest row. `glow` is how
   * much of it is let through, for whatever is made of light.
   */
  drawStanding(eye, { x, y, z, size, picture, bright = 0, glow = 0, turn = 0, tint }) {
    const at = this.place(eye, x, y, z);
    if (!at) return;
    const { width, height, colors } = picture;
    const tall = size * at.scale;
    const wide = (tall * width) / height;
    const [left, top] = [at.x - wide / 2, at.y - tall];
    if (turn) return this.#drawTurned(at, picture, tall, this.#lightOn(x, y, at.far), turn);
    const [red, green, blue] = (
      bright ? [bright, bright, bright] : this.#lightOn(x, y, at.far)
    ).map((part, which) => Math.min(256, tint ? part * tint[which] : part));
    const near = at.far - 0.25; // so that feet aren't lost in the floor that they stand on
    const right = Math.min(WIDTH, Math.ceil(left + wide));
    const bottom = Math.min(VIEW_HEIGHT, Math.ceil(top + tall));
    for (let row = Math.max(0, Math.floor(top)); row < bottom; row++) {
      const from = Math.floor(((row + 0.5 - top) / tall) * height);
      if (from < 0 || from >= height) continue;
      for (let column = Math.max(0, Math.floor(left)); column < right; column++) {
        const square = row * WIDTH + column;
        if (near > this.depths[square]) continue;
        const over = Math.floor(((column + 0.5 - left) / wide) * width);
        if (over < 0 || over >= width) continue;
        const color = colors[from * width + over];
        if (!color) continue;
        this.memory[square] = glow
          ? brighten(this.memory[square], color, glow)
          : lit(color, red, green, blue);
        if (!glow) this.depths[square] = near;
      }
    }
  }

  /** Somebody in the dark can still be made out, or it would only be unfair. */
  #lightOn(x, y, far) {
    const { now } = this.lighting;
    const here = this.lighting.at(x, y);
    return [0, 1, 2].map((part) => (now[here + part] * 1.15 + 74) * faded(far));
  }

  #drawTurned(at, { width, height, colors }, tall, [red, green, blue], turn) {
    const half = Math.ceil((tall * Math.hypot(1, width / height)) / 2);
    const [middleX, middleY] = [at.x, at.y - tall / 2];
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    for (
      let row = Math.max(0, Math.floor(middleY - half));
      row < Math.min(VIEW_HEIGHT, middleY + half);
      row++
    ) {
      for (
        let column = Math.max(0, Math.floor(middleX - half));
        column < Math.min(WIDTH, middleX + half);
        column++
      ) {
        const square = row * WIDTH + column;
        if (at.far - 0.25 > this.depths[square]) continue;
        const [x, y] = [column - middleX, row - middleY];
        const over = Math.floor(((x * cos + y * sin) / tall) * height + width / 2);
        const from = Math.floor(((y * cos - x * sin) / tall) * height + height / 2);
        if (over < 0 || from < 0 || over >= width || from >= height) continue;
        const color = colors[from * width + over];
        if (color) this.memory[square] = lit(color, red, green, blue);
      }
    }
  }

  /** One bit of a mess. What lies on the floor is seen from above, so it's wide and thin. */
  drawBit(eye, x, y, z, size, color, lying, drips) {
    const at = this.place(eye, x, y, z);
    if (!at || at.far < 0.7) return; // nothing gets on the lens
    const wide = Math.max(1, size * at.scale);
    const seen = lying ? Math.min(0.9, Math.abs(eye.z - z) / at.far) : drips ? 3 : 1;
    const tall = Math.max(1, wide * seen);
    const left = Math.round(at.x - wide / 2);
    const top = Math.round(at.y - tall / 2);
    const value = lit(color, ...this.#lightOn(x, y, at.far));
    const near = at.far - 0.2 - (lying || drips ? size : 0);
    for (let row = Math.max(0, top); row < Math.min(VIEW_HEIGHT, top + tall); row++) {
      for (let column = Math.max(0, left); column < Math.min(WIDTH, left + wide); column++) {
        const square = row * WIDTH + column;
        if (near <= this.depths[square]) this.memory[square] = value;
      }
    }
  }
}

function faded(far) {
  return Math.max(DARKEST, 1 - far / FADES_AT);
}

function brighten(under, color, glow) {
  let mixed = 255 << 24;
  for (let part = 0; part < 24; part += 8) {
    const sum = ((under >>> part) & 255) + ((color >>> part) & 255) * glow;
    mixed |= Math.min(255, sum) << part;
  }
  return mixed >>> 0;
}

/** From inside a room, left to right along a wall can be from its first corner to its second, or not. */
function isMirrored({ from, to }, corners) {
  const inside = corners
    .reduce(([x, y], corner) => [x + corner[0], y + corner[1]], [0, 0])
    .map((sum) => sum / corners.length);
  const turn =
    (to[0] - from[0]) * (inside[1] - from[1]) - (to[1] - from[1]) * (inside[0] - from[0]);
  return turn < 0;
}

function clamp(value, least, most) {
  return Math.max(least, Math.min(most, value));
}
