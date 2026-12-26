// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { eachBlock, LETTER_WIDTH } from './letters.js';

// Every picture in the game is drawn with curves, by the code in content/art/, when it's first needed.
// It's drawn several times too large, shrunk to a few squares, and left with a few shades: about what
// an artist with a small screen and a deadline did by hand.

const DRAWN_AT = 4;
const SHADES = 8; // the step between two shades of a color, out of 255, unless somebody wants fewer
const SOLID = 120;

/** What an artist in content/art/ is given: a canvas, and short ways to say the usual things. */
class Brush {
  constructor(canvas, seed) {
    this.canvas = canvas;
    this.#seed = seed;
  }
  #seed;

  /** The same scratches every time. */
  random() {
    this.#seed = (this.#seed * 16807) % 2147483647;
    return this.#seed / 2147483647;
  }

  /** `path` is written as it is in an SVG. */
  path(path, fill, stroke, width = 1) {
    const { canvas } = this;
    const shape = new Path2D(path);
    if (fill) {
      canvas.fillStyle = fill;
      canvas.fill(shape);
    }
    if (stroke) {
      canvas.strokeStyle = stroke;
      canvas.lineWidth = width;
      canvas.lineJoin = canvas.lineCap = 'round';
      canvas.stroke(shape);
    }
  }

  line(path, stroke, width) {
    this.path(path, null, stroke, width);
  }

  box(x, y, width, height, fill) {
    this.canvas.fillStyle = fill;
    this.canvas.fillRect(x, y, width, height);
  }

  oval(x, y, across, down, fill, stroke, width = 1) {
    this.path(
      `M${x - across} ${y}a${across} ${down} 0 1 0 ${across * 2} 0a${across} ${down} 0 1 0 ${-across * 2} 0Z`,
      fill,
      stroke,
      width,
    );
  }

  /** From the top to the bottom of a box. */
  fade(x, y, width, height, ...colors) {
    const fade = this.canvas.createLinearGradient(0, y, 0, y + height);
    colors.forEach((color, index) => fade.addColorStop(index / (colors.length - 1), color));
    this.box(x, y, width, height, fade);
  }

  /** Dirt, wear and grain. */
  specks(count, color, size = 1, width = 64, height = 64) {
    for (let speck = 0; speck < count; speck++) {
      this.box(this.random() * width, this.random() * height, size, size, color);
    }
  }

  /** In the middle of `x`. */
  words(text, x, y, color, size = 1) {
    const left = x - ((text.length * LETTER_WIDTH - 1) * size) / 2;
    this.canvas.fillStyle = color;
    eachBlock(text, (column, row) => {
      this.canvas.fillRect(left + column * size, y + row * size, size * 1.04, size * 1.04);
    });
  }

  /** Whatever `draw` draws, moved, turned and stretched. */
  within({ x = 0, y = 0, turn = 0, wide = 1, tall = wide }, draw) {
    this.canvas.save();
    this.canvas.translate(x, y);
    this.canvas.rotate(turn);
    this.canvas.scale(wide, tall);
    draw();
    this.canvas.restore();
  }
}

function sheet(width, height) {
  const element = document.createElement('canvas');
  element.width = width;
  element.height = height;
  return element.getContext('2d', { willReadFrequently: true });
}

/**
 * Runs `draw` with a brush, and returns the squares: `{ width, height, colors }`, with one number for
 * each square, and 0 where there is nothing. `scale` makes the same drawing in more or fewer squares.
 */
export function toSquares(width, height, draw, { scale = 1, seed = 1, shades = SHADES } = {}) {
  const across = Math.round(width * scale);
  const down = Math.round(height * scale);
  const large = sheet(across * DRAWN_AT, down * DRAWN_AT);
  large.scale(DRAWN_AT * scale, DRAWN_AT * scale);
  draw(new Brush(large, seed * 7919 + 1));

  const small = sheet(across, down);
  small.imageSmoothingQuality = 'high';
  small.drawImage(large.canvas, 0, 0, across, down);
  const { data } = small.getImageData(0, 0, across, down);
  const colors = new Uint32Array(across * down);
  for (let index = 0; index < colors.length; index++) {
    const [red, green, blue, solid] = data.subarray(index * 4, index * 4 + 4);
    if (solid < SOLID) continue;
    // All three change together. Rounded apart, they would turn a gray wall pink.
    const brightest = Math.max(red, green, blue, 1);
    const change = Math.min(255, Math.round(brightest / shades) * shades) / brightest;
    const [r, g, b] = [red, green, blue].map((value) => Math.round(value * change));
    colors[index] = ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
  }
  return { width: across, height: down, colors };
}

/** Draws each picture the first time that somebody asks for it. */
export function createAlbum(draw) {
  const pictures = new Map();
  return (name) => {
    if (!pictures.has(name)) pictures.set(name, draw(name));
    return pictures.get(name);
  };
}
