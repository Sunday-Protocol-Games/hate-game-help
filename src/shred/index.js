// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { shredder as signs } from '../../content/words.js';
import { eachBlock, LETTER_WIDTH } from '../picture/letters.js';
import { Feed } from './feed.js';
import { photograph } from './photo.js';
import { Window } from './window.js';

const QUICK = 30; // milliseconds. A frame that's quicker than this has nothing left to paint
const WAITS = 600; // for two of those, at the most
const SQUARES = 480; // across, the same as the game's own picture
const SLOT = 0.6; // how far down the screen the slot is
const PAGE = 400; // squares across, once it's a sheet of paper
const MARGIN = 5;
const CASE = { left: 14, wide: 452, head: 34 };
const GLASS = { left: 34, wide: 412, foot: 16 }; // and `foot` is how much of the case is below it
const COLORS = {
  edge: '#0a0510',
  case: '#a89a82',
  light: '#d3c7ab',
  dark: '#6f6456',
  paper: '#ece2ca',
  shade: '#b9ad95',
  brass: '#ffb03b',
  go: '#8be07a',
};

/** Whatever is on the screen has been dealt with, so it's shredded, and the next thing is behind it. */
export class Shredder {
  #view;
  #root;
  #seen;
  #sheet = document.createElement('canvas');
  #photo = null;
  #window = null;
  #feed = null;
  #sign = '';
  #used = 0;
  #at = 0;
  #calm = matchMedia('(prefers-reduced-motion: reduce)');

  /** It covers `view`, and goes into `root`. `seen` returns the elements that can be seen there. */
  constructor(view, root, seen) {
    this.#view = view;
    this.#root = root;
    this.#seen = seen;
    this.#sheet.id = 'shred';
    this.#sheet.setAttribute('aria-hidden', 'true');
  }

  get isRunning() {
    return this.#feed !== null;
  }

  /**
   * `change` puts the next thing on the screen, at once. For whoever asks for less motion, that's all.
   *
   * To paint a new floor takes a moment, and to wake the sound takes another. So the old picture stays where it
   * is until both are done, and only then does `cue` start the sound, and say in how many milliseconds it will be
   * heard. After that the picture goes by the clock. If a frame is late it skips, as the sound can't wait for it.
   */
  over(change, cue) {
    this.stop();
    if (this.#calm.matches || document.hidden) {
      change();
      return;
    }
    this.#photo = photograph(this.#view, this.#seen(), Math.min(2, devicePixelRatio));
    this.#sheet.width = this.#photo.width;
    this.#sheet.height = this.#photo.height;
    const tall = (SQUARES * this.#photo.height) / this.#photo.width;
    const high = Math.max(20, Math.round(tall * (1 - SLOT)) - CASE.head - GLASS.foot);
    this.#window = new Window(this.#photo, { wide: GLASS.wide, high, across: SQUARES, tall });
    this.#feed = new Feed();
    this.#sign = signs[this.#used++ % signs.length];
    this.#draw();
    this.#root.append(this.#sheet);
    change();
    void this.#begin(this.#feed, cue);
  }

  async #begin(feed, cue) {
    await untilQuick();
    if (this.#feed !== feed) return;
    const wait = await cue();
    if (this.#feed !== feed) return;
    this.#at = performance.now() + wait;
    requestAnimationFrame(this.#runFrame);
  }

  stop() {
    this.#feed = null;
    this.#photo = null;
    this.#window = null;
    this.#sheet.remove();
  }

  #runFrame = (now) => {
    if (!this.#feed) return;
    this.#feed.step(Math.max(0, (now - this.#at) / 1000));
    this.#at = Math.max(this.#at, now);
    if (this.#feed.isGone) {
      this.stop();
      return;
    }
    this.#draw();
    requestAnimationFrame(this.#runFrame);
  };

  /** Everything is measured in the game's big squares, from the top left. */
  #draw() {
    const { width, height } = this.#sheet;
    const pen = this.#sheet.getContext('2d');
    const { risen, fed, time, isFeeding } = this.#feed;
    const square = width / SQUARES;
    const tall = height / square;
    const slot = tall * SLOT;
    // It shakes, a square at a time, for as long as it has something in its teeth.
    const shake = isFeeding ? Math.round(Math.sin(time * 70) * 0.8) : 0;
    const top = Math.round(tall - (tall - slot) * risen) + shake;
    const gone = slot * fed;

    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, width, height);
    pen.setTransform(square, 0, 0, square, 0, 0);
    pen.imageSmoothingEnabled = false;
    const box = (color, x, y, wide, high) => {
      pen.fillStyle = COLORS[color];
      pen.fillRect(x, y, wide, high);
    };

    // The far side of the slot, then the page, and then the near side, so that it goes in between them.
    box('edge', CASE.left + 8, top - 5, CASE.wide - 16, 8);
    box('dark', CASE.left + 9, top - 4, CASE.wide - 18, 6);
    if (fed < 1) this.#drawPage(pen, box, { top, gone, tall, risen });
    this.#drawCase(box, top, tall);
    this.#window.draw(gone, slot);
    pen.drawImage(this.#window.canvas, GLASS.left, top + CASE.head + 5);
    this.#drawKnives(box, top + CASE.head + 5, time);
    this.#drawFront(box, top);
  }

  /** The old screen gets narrower as the machine comes up, and that is what makes a page of it. */
  #drawPage(pen, box, { top, gone, tall, risen }) {
    const wide = Math.round(SQUARES - (SQUARES - PAGE) * (this.#feed.fed ? 1 : risen));
    const left = (SQUARES - wide) / 2;
    const margin = wide === SQUARES ? 0 : MARGIN;
    pen.save();
    pen.beginPath();
    pen.rect(0, 0, SQUARES, top + 3);
    pen.clip();
    if (margin) {
      box('edge', left - margin - 1, gone - 1, wide + margin * 2 + 2, tall);
      box('paper', left - margin, gone, wide + margin * 2, tall);
    }
    pen.drawImage(this.#photo, left, gone + margin, wide, tall - margin);
    pen.restore();
  }

  #drawCase(box, top, tall) {
    const { left, wide, head } = CASE;
    const high = tall - top + 4;
    box('edge', left - 1, top + 2, wide + 2, high);
    box('case', left, top + 3, wide, high);
    box('light', left, top + 3, wide, 2);
    box('light', left, top + 3, 2, high);
    box('dark', left + wide - 3, top + 5, 3, high);
    box('dark', left, top + head, wide, 2);
    box('edge', GLASS.left - 2, top + head + 3, GLASS.wide + 4, this.#window.high + 4);
  }

  /** At the top of the window, turning towards each other. And a shine on the glass. */
  #drawKnives(box, top, time) {
    const along = Math.floor(time * 50) % 4;
    for (let x = 0; x < GLASS.wide - 8; x += 8)
      box((x / 8) % 2 ? 'shade' : 'dark', GLASS.left + x + along, top, 5, 3);
    box('light', GLASS.left + 6, top + 8, 2, this.#window.high - 24);
  }

  #drawFront(box, top) {
    const { left, wide } = CASE;
    const long = this.#sign.length * LETTER_WIDTH;
    const [x, y] = [Math.round((SQUARES - long) / 2), top + 15];
    box('edge', x - 7, y - 4, long + 13, 15);
    eachBlock(this.#sign, (across, down) => box('brass', x + across, y + down, 1, 1));
    const lamp = left + wide - 26;
    box('edge', lamp - 1, y, 9, 9);
    box(this.#feed.isFeeding ? 'go' : 'dark', lamp, y + 1, 7, 7);
    box('edge', left + 16, y - 1, 21, 11);
    box('dark', left + 17, y, 19, 9);
    box('light', left + 27, y + 1, 8, 7); // the switch, which is on
  }
}

/** Two quick frames, one after another, or long enough. */
async function untilQuick() {
  const from = performance.now();
  let [before, quick] = [from, 0];
  while (quick < 2 && before - from < WAITS) {
    await new Promise((resolve) => requestAnimationFrame(resolve));
    const now = performance.now();
    quick = now - before < QUICK ? quick + 1 : 0;
    before = now;
  }
}
