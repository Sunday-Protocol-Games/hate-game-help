// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { ink } from '../picture/pen.js';

const RIBBON = 8; // squares from one to the next
const [PAPER, SHADE, DARK, DEEP] = ['#ece2ca', '#b9ad95', '#6f6456', '#17111c'].map(ink);
const FULL = 0.42; // of the window, once the whole page is in it
const CURLS_IN_ROW = 5.4;

/**
 * What can be seen through the window in the front: the page, coming out of the knives in ribbons, and the
 * heap that they land on. It's drawn a square at a time into a small picture, as the game itself is.
 */
export class Window {
  canvas = document.createElement('canvas');
  #image;
  #squares;
  #print;
  #scale;

  /** `tall` is how tall the screen is, in squares, and `across` how wide. */
  constructor(photo, { wide, high, across, tall }) {
    Object.assign(this, { wide, high, tall });
    Object.assign(this.canvas, { width: wide, height: high });
    this.#image = new ImageData(wide, high);
    this.#squares = new Uint32Array(this.#image.data.buffer);
    // A small copy of the page, to look up what was printed on each ribbon.
    const small = document.createElement('canvas');
    Object.assign(small, { width: across, height: Math.ceil(tall) });
    const pen = small.getContext('2d', { willReadFrequently: true });
    pen.drawImage(photo, 0, 0, small.width, small.height);
    this.#print = new Uint32Array(pen.getImageData(0, 0, across, small.height).data.buffer);
    this.#scale = across / wide;
    this.across = across;
  }

  /** `gone` is how much of the page has been through the knives, in squares, out of `slot`. */
  draw(gone, slot) {
    this.#squares.fill(DEEP);
    for (let left = 0; left < this.wide; left += RIBBON) this.#ribbon(left, gone, slot);
    this.#heap(Math.min(1, gone / slot) * this.high * FULL);
    this.canvas.getContext('2d').putImageData(this.#image, 0, 0);
  }

  /** What went in last is at the top, so it comes out in the order that it went in, and bends. */
  #ribbon(left, gone, slot) {
    const loose = Math.sin(left * 1.61) * 43758.5;
    const own = loose - Math.floor(loose); // a number of its own, and the same one in every frame
    const isBack = own > 0.76; // some of them have their backs to us
    const reach = Math.min(gone * (0.92 + own * 0.16), this.high);
    for (let down = 0; down < reach; down++) {
      const sway = Math.sin((gone - down) * 0.07 + own * 6.3) * Math.min(6, down * 0.12);
      const from = Math.round(left + sway);
      const row = Math.floor(slot - gone + down) * this.across;
      this.#set(from, down, PAPER);
      for (let x = 1; x < RIBBON - 2; x++) {
        const printed = this.#print[row + Math.floor((left + x) * this.#scale)];
        this.#set(from + x, down, isBack || printed === undefined ? PAPER : printed);
      }
      this.#set(from + RIBBON - 2, down, SHADE);
    }
  }

  #heap(heap) {
    const curls = Math.round((heap / 4) * (this.wide / CURLS_IN_ROW / 4));
    for (let curl = 0; curl < curls; curl++) {
      const own = (curl * 0.618034) % 1;
      const layer = (curl / curls) * heap;
      const bump = Math.sin(own * Math.PI) * 9 + Math.sin(curl * 2.3) * 3;
      const [x, y] = [Math.floor(own * (this.wide - 12)), Math.floor(this.high - layer - bump)];
      const long = 5 + (curl % 5) * 3;
      const color = curl % 3 ? PAPER : SHADE;
      for (let along = 0; along < long; along++) {
        const bend = Math.round(Math.sin((along / long) * Math.PI) * (2 + (curl % 3)));
        this.#set(x + along, y - bend, color);
        this.#set(x + along, y - bend + 1, color);
        this.#set(x + along, y - bend + 2, DARK);
      }
    }
  }

  #set(x, y, color) {
    if (x >= 0 && x < this.wide && y >= 0 && y < this.high)
      this.#squares[y * this.wide + x] = color;
  }
}
