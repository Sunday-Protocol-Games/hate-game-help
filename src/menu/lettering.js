// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { eachBlock, LETTER_WIDTH } from '../picture/letters.js';
import { ink } from '../picture/pen.js';
import { toSquares } from '../picture/squares.js';

// The menu's letters are the game's own, five blocks by seven, made twice as large and cut from hot
// metal. They're pictures, so the words themselves go beside them, where only a screen reader looks.

const EDGE = ink('#140508');
const METALS = {
  fire: ['#ffe28a', '#ffb03b', '#f0701f', '#c23a16', '#8f2412'],
  brass: ['#fffbe0', '#ffe9a0', '#ffcf6a', '#e0a040', '#a87632'],
  blood: ['#e02a2a', '#c8141e', '#b00d18', '#980a14', '#7a0810'],
};

/** Writes `text` in `element`, one picture for each word, so that long lines can still be broken. */
export function letter(element, text, metal = 'fire') {
  const words = document.createElement('span');
  words.className = 'unseen';
  words.textContent = text;
  const pictures = text
    .toUpperCase()
    .replaceAll('’', "'")
    .split(' ')
    .map((word) => {
      const canvas = cast(word, METALS[metal]);
      canvas.setAttribute('aria-hidden', 'true');
      return canvas;
    });
  element.replaceChildren(words, ...pictures);
}

function cast(word, metal) {
  const across = word.length * LETTER_WIDTH + 1;
  const small = grid(across, 9);
  eachBlock(word, (column, row) => (small.on[(row + 1) * across + column + 1] = 1));
  const { width, height, has } = twiceAsLarge(small);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.style.aspectRatio = `${width} / ${height}`;
  const context = canvas.getContext('2d');
  const image = context.createImageData(width, height);
  const colors = new Uint32Array(image.data.buffer);
  const shades = metal.map(ink);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const at = y * width + x;
      if (has(x, y)) {
        // Lit from above: the top of each stroke is a shade lighter, and the bottom a shade darker.
        const down = Math.floor(((y - 2) / (height - 4)) * 3) + 1;
        const lean = !has(x, y - 1) ? -1 : !has(x, y + 1) ? 1 : 0;
        colors[at] = shades[Math.max(0, Math.min(4, down + lean))];
      } else if (hasNear(has, x, y)) colors[at] = EDGE;
    }
  }
  context.putImageData(image, 0, 0);
  return canvas;
}

function grid(width, height) {
  const on = new Uint8Array(width * height);
  const has = (x, y) => (x >= 0 && y >= 0 && x < width && y < height ? on[y * width + x] : 0);
  return { width, height, on, has };
}

/**
 * Each block becomes four, and the step between two that only touch at a corner is filled in, as if by
 * hand. Nothing is taken away: a D without its corners is an O.
 */
function twiceAsLarge({ width, height, has }) {
  const large = grid(width * 2, height * 2);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const [here, up, down, left, right] = [
        has(x, y),
        has(x, y - 1),
        has(x, y + 1),
        has(x - 1, y),
        has(x + 1, y),
      ];
      const isPlain = up === down || left === right;
      const corners = [
        [0, 0, left === up, up],
        [1, 0, up === right, right],
        [0, 1, down === left, left],
        [1, 1, right === down, down],
      ];
      for (const [offX, offY, isCorner, color] of corners)
        large.on[(y * 2 + offY) * large.width + x * 2 + offX] =
          here || (!isPlain && isCorner ? color : 0);
    }
  }
  return large;
}

function hasNear(has, x, y) {
  for (let offY = -1; offY <= 1; offY++)
    for (let offX = -1; offX <= 1; offX++) if (has(x + offX, y + offY)) return true;
  return false;
}

/** One of the drawings in content/art/pointer.js, on a canvas of its own. */
export function drawing(width, height, draw, scale) {
  const squares = toSquares(width, height, draw, { scale });
  const canvas = document.createElement('canvas');
  Object.assign(canvas, { width: squares.width, height: squares.height });
  canvas.setAttribute('aria-hidden', 'true');
  const image = new ImageData(new Uint8ClampedArray(squares.colors.buffer), squares.width);
  canvas.getContext('2d').putImageData(image, 0, 0);
  return canvas;
}
