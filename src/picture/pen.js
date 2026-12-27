// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { eachBlock, LETTER_WIDTH } from './letters.js';

export const WIDTH = 480;
export const HEIGHT = 270;
export const BAR_HEIGHT = 52;

/** `#rrggbb` as the number that the screen's memory wants, which is backwards. */
export function ink(hex) {
  const value = parseInt(hex.slice(1), 16);
  return ((255 << 24) | ((value & 255) << 16) | (value & 0xff00) | (value >> 16)) >>> 0;
}

/** `light` goes from 0 to 256. Red and blue are done together, because there's room. */
export function shade(color, light) {
  const redAndBlue = (((color & 0xff00ff) * light) >>> 8) & 0xff00ff;
  const green = (((color & 0xff00) * light) >>> 8) & 0xff00;
  return (0xff000000 | redAndBlue | green) >>> 0;
}

/** Marks a color as light itself, so that the dark can't touch it. Every other color is 255 here. */
const GLOWS = 254;

/** The same color in a certain light, whose three parts go from 0 to about 256. */
export function lit(color, red, green, blue) {
  if (color >>> 24 === GLOWS) return (color | 0xff000000) >>> 0;
  const r = ((color & 255) * red) >> 8;
  const g = (((color >> 8) & 255) * green) >> 8;
  const b = (((color >> 16) & 255) * blue) >> 8;
  return (
    (0xff000000 |
      ((b > 255 ? 255 : b) << 16) |
      ((g > 255 ? 255 : g) << 8) |
      (r > 255 ? 255 : r)) >>>
    0
  );
}

/** Whatever is as orange as a coal gives its own light. */
export function withGlow(picture) {
  picture.colors.forEach((color, at) => {
    const [red, green, blue] = [color & 255, (color >> 8) & 255, (color >> 16) & 255];
    if (color && red > 225 && green > 95 && blue < 120 && red - blue > 130)
      picture.colors[at] = ((color & 0xffffff) | (GLOWS << 24)) >>> 0;
  });
  return picture;
}

/** Draws on the screen's memory: 480 by 270 squares, one number for each. */
export class Pen {
  constructor() {
    this.image = new ImageData(WIDTH, HEIGHT);
    this.memory = new Uint32Array(this.image.data.buffer);
  }

  clear(color = '#000000') {
    this.memory.fill(ink(color));
  }

  box(x, y, width, height, color) {
    const value = typeof color === 'number' ? color : ink(color);
    const left = Math.max(0, Math.round(x));
    const right = Math.min(WIDTH, Math.round(x + width));
    const bottom = Math.min(HEIGHT, Math.round(y + height));
    for (let row = Math.max(0, Math.round(y)); row < bottom; row++) {
      this.memory.fill(value, row * WIDTH + left, row * WIDTH + Math.max(left, right));
    }
  }

  /** A panel that is pressed in, or stands out. */
  panel(x, y, width, height, [face, light, dark], pressed = false) {
    this.box(x, y, width, height, pressed ? dark : light);
    this.box(x + 1, y + 1, width - 1, height - 1, pressed ? light : dark);
    this.box(x + 1, y + 1, width - 2, height - 2, face);
  }

  dim(x, y, width, height, light) {
    for (let row = Math.max(0, y); row < Math.min(HEIGHT, y + height); row++) {
      for (let column = Math.max(0, x); column < Math.min(WIDTH, x + width); column++) {
        const at = row * WIDTH + column;
        this.memory[at] = shade(this.memory[at], light);
      }
    }
  }

  /** A box of colored glass. `much` is how much of the color there is, of 256, and the rest is what was there. */
  glaze(x, y, width, height, color, much) {
    const [left, right] = [Math.max(0, Math.round(x)), Math.min(WIDTH, Math.round(x + width))];
    const glass = shade(ink(color), much) & 0xffffff;
    for (let row = Math.max(0, y); row < Math.min(HEIGHT, y + height); row++) {
      for (let at = row * WIDTH + left; at < row * WIDTH + right; at++)
        this.memory[at] = shade(this.memory[at], 256 - much) + glass;
    }
  }

  text(text, x, y, color, size = 1) {
    eachBlock(text, (column, row) => {
      this.box(x + column * size, y + row * size, size, size, color);
    });
  }

  centered(text, y, color, size = 1, middle = WIDTH / 2) {
    this.text(
      text,
      Math.round(middle - ((text.length * LETTER_WIDTH - 1) * size) / 2),
      y,
      color,
      size,
    );
  }

  /** `picture` is what toSquares() returns. */
  picture(picture, x, y, size = 1, light = 256) {
    const { width, height, colors } = picture;
    const left = Math.round(x);
    const top = Math.round(y);
    const across = Math.round(width * size);
    const down = Math.round(height * size);
    for (let row = Math.max(0, -top); row < Math.min(down, HEIGHT - top); row++) {
      const from = Math.floor(row / size) * width;
      for (let column = Math.max(0, -left); column < Math.min(across, WIDTH - left); column++) {
        const color = colors[from + Math.floor(column / size)];
        if (!color) continue;
        this.memory[(top + row) * WIDTH + left + column] =
          light === 256 ? color : shade(color, light);
      }
    }
  }
}
