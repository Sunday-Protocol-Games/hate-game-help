// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { shredder as signs } from '../../content/words.js';
import { eachBlock, LETTER_WIDTH } from '../picture/letters.js';
import { photograph } from './photo.js';
import { Strips, TALL } from './strips.js';

const ACROSS = 40; // strips
const LONGEST_FRAME = 1 / 30; // a new floor takes a moment to paint, and the shredder waits for it
const SQUARES = 480; // across, the same as the game's own picture
const THICKEST = 27; // squares, or it would fill a telephone that's held upright
const TOOTH = 6;
const COLORS = {
  edge: '#0a0510',
  case: '#4a4358',
  light: '#7d7590',
  dark: '#2b2536',
  steel: '#c9c4d4',
  brass: '#ffb03b',
  back: '#e6dcc4', // paper, on the side that nobody printed on
  backInShade: '#bdb199',
};

/** Whatever is on the screen has been dealt with, so it's shredded, and the next thing is behind it. */
export class Shredder {
  #view;
  #sheet = document.createElement('canvas');
  #photo = null;
  #strips = null;
  #sign = '';
  #used = 0;
  #at = 0;
  #calm = matchMedia('(prefers-reduced-motion: reduce)');

  constructor(view) {
    this.#view = view;
    this.#sheet.id = 'shred';
    this.#sheet.setAttribute('aria-hidden', 'true');
  }

  get isRunning() {
    return this.#strips !== null;
  }

  /** `change` puts the next thing on the screen, at once. For whoever asks for less motion, that's all. */
  over(change) {
    this.stop();
    if (this.#calm.matches || document.hidden) {
      change();
      return;
    }
    this.#photo = photograph(this.#view, Math.min(2, devicePixelRatio));
    this.#sheet.width = this.#photo.width;
    this.#sheet.height = this.#photo.height;
    this.#strips = new Strips(ACROSS);
    this.#sign = signs[this.#used++ % signs.length];
    this.#draw();
    this.#view.append(this.#sheet);
    change();
    this.#at = performance.now();
    requestAnimationFrame(this.#runFrame);
  }

  stop() {
    this.#strips = null;
    this.#photo = null;
    this.#sheet.remove();
  }

  #runFrame = (now) => {
    if (!this.#strips) return;
    this.#strips.step(Math.max(0, Math.min(LONGEST_FRAME, (now - this.#at) / 1000)));
    this.#at = now;
    if (this.#strips.isGone) {
      this.stop();
      return;
    }
    this.#draw();
    requestAnimationFrame(this.#runFrame);
  };

  #draw() {
    const { width, height } = this.#sheet;
    const pen = this.#sheet.getContext('2d');
    const { cut, falling } = this.#strips;
    pen.clearRect(0, 0, width, height);
    for (const strip of falling) this.#drawStrip(pen, strip);
    const whole = Math.round(Math.min(1, cut) * height);
    if (whole > 0) pen.drawImage(this.#photo, 0, 0, width, whole, 0, 0, width, whole);
    this.#drawMachine(pen, cut * height);
  }

  /** A strip that turns is drawn narrower, down to nothing, and then it's the back that widens. */
  #drawStrip(pen, { column, top, bottom, down, across, turn }) {
    const { width, height } = this.#sheet;
    const wide = width / ACROSS;
    const [from, tall] = [top * height, (bottom - top) * height];
    const facing = Math.cos(turn);
    const shown = Math.max(1, wide * 0.92 * Math.abs(facing));
    const x = (column + 0.5) * wide + across * height - shown / 2;
    const y = from + down * height;
    if (facing > 0) {
      pen.drawImage(this.#photo, column * wide, from, wide, tall, x, y, shown, tall);
      return;
    }
    pen.fillStyle = COLORS.back;
    pen.fillRect(x, y, shown, tall);
    pen.fillStyle = COLORS.backInShade;
    pen.fillRect(x, y, shown * 0.25, tall);
  }

  /** In the same big squares as the rest of the game. */
  #drawMachine(pen, middle) {
    const { width, height } = this.#sheet;
    const square = width / SQUARES;
    const tall = Math.min(THICKEST, Math.ceil((TALL * height) / square));
    pen.save();
    pen.translate(0, Math.round(middle / square - tall / 2) * square);
    pen.scale(square, square);
    const box = (color, x, y, wide, high) => {
      pen.fillStyle = COLORS[color];
      pen.fillRect(x, y, wide, high);
    };
    box('edge', 0, 0, SQUARES, tall);
    box('case', 0, 1, SQUARES, tall - 5);
    box('light', 0, 1, SQUARES, 2);
    box('dark', 0, tall - 7, SQUARES, 3);
    // Two rows of knives, which pass each other.
    const along = Math.floor(this.#strips.time * 60) % (TOOTH * 2);
    for (let x = -TOOTH * 2; x < SQUARES; x += TOOTH * 2) {
      box('steel', x + along, tall - 4, TOOTH, 3);
      box('light', x + TOOTH * 2 - along, tall - 1, TOOTH, 2);
    }
    const left = Math.round((SQUARES - this.#sign.length * LETTER_WIDTH) / 2);
    const top = Math.round((tall - 5 - 7) / 2) + 1;
    box('edge', left - 6, top - 3, this.#sign.length * LETTER_WIDTH + 11, 13);
    eachBlock(this.#sign, (x, y) => box('brass', left + x, top + y, 1, 1));
    pen.restore();
  }
}
