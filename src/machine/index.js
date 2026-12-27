// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { Menu } from '../menu/index.js';
import { Shredder } from '../shred/index.js';
import { Runner } from './runner.js';

const MENU_STYLE = new URL('../menu/menu.css', import.meta.url).href;
const LETTERS = new URL('../../content/fonts/desk.woff2', import.meta.url).href;
const SAME_PRESS = 300; // milliseconds. The Escape that gave the mouse back isn't also for the menu

/**
 * The whole game, for whoever has a canvas to put it on: its own page (src/page.js), or a console with other games
 * on it, which switches this on and off, and asks it to wait. Everything it adds goes away again with `stop`.
 *
 * `screen` is the canvas, and the element around it is what the menu fills. `stick`, `knob`, `fire` and `second`
 * are for thumbs, and so are `other`, `map` and `options`, which can be left out. A screen reader reads `status`.
 * `face` is what has the keyboard's attention during play. `onMenu` and `onMap` are told what is open, and `onLog`
 * whether the visitor log should be seen. Without `onLog`, the menu doesn't offer it.
 */
export class Machine {
  #parts;
  #runner;
  #menu;
  #shredder;
  #layer = document.createElement('div');
  #ready;
  #letters = new FontFace('Front Desk', `url("${LETTERS}")`);
  #ending = new AbortController();
  #isOn = false;
  #isHeld = false;
  #goesOn = false; // whether he was at the desk when somebody asked for a pause
  #hasSound;
  #wantsSound = true; // what the game's own menu says
  #mouseLostAt = -Infinity;

  constructor({ sound = true, face, onMenu, onMap, onLog, ...parts }) {
    this.#parts = { ...parts, face: face ?? parts.screen, onMenu, onLog };
    this.#hasSound = sound;
    const { screen } = parts;
    screen.style.imageRendering = 'pixelated';
    parts.second.textContent = 'Next tool';

    const element = this.#addLayer();
    const root = this.#layer.shadowRoot;
    this.#shredder = new Shredder(this.#layer, root, () => [
      screen,
      ...root.querySelectorAll('#menu, #menu *'),
    ]);
    this.#runner = new Runner(
      { ...parts, log: parts.status },
      {
        onPause: () => this.#openMenu(),
        onEnd: (...result) => this.#shredTo(() => this.#showEnd(...result)),
        onMove: (change) => this.#shredTo(change),
        onMap: (isOpen) => onMap?.(isOpen),
        isHeld: () => this.#isHeld || this.#shredder.isRunning,
        signal: this.#ending.signal,
      },
    );
    this.#runner.setSound(sound);
    this.#menu = new Menu(element, this.#hooksOfMenu(), {
      hasLog: Boolean(onLog),
      buttons: face ? null : { other: parts.other, map: parts.map, options: parts.options },
    });
    this.#listen();
  }

  /** On is the menu, once its letters are here. Off is only silence: `stop` is what takes it all away. */
  async power(on) {
    if (!on) {
      this.#isOn = false;
      this.#runner.pause();
      return;
    }
    await this.#ready;
    if (this.#ending.signal.aborted) return;
    this.#isOn = true;
    this.#menu.open();
    this.#parts.onMenu?.(true);
  }

  /** Holds everything where it is, for somebody else's menu. It never opens or closes the game's own. */
  pause(on) {
    if (on === this.#isHeld) return;
    this.#isHeld = on;
    if (on) {
      this.#goesOn = this.#isOn && !this.#menu.isOpen;
      this.#shredder.stop();
      this.#runner.pause();
    } else if (this.#goesOn && this.#isOn) this.#runner.run();
  }

  setSound(on) {
    this.#hasSound = on;
    this.#runner.setSound(on && this.#wantsSound);
  }

  /** There's no old glass in front of this one, so there's nothing to take away. */
  setGlass() {}

  /**
   * What Escape is for: it opens the menu, goes back a page, or goes back to the desk. False if there was
   * nowhere to go, and then the press is free for whoever is asking.
   */
  menu() {
    if (!this.#isOn || this.#isHeld) return false;
    if (performance.now() - this.#mouseLostAt < SAME_PRESS) return true;
    if (this.#shredder.isRunning) return true;
    if (this.#menu.isOpen) return this.#menu.goUp();
    this.#openMenu();
    return true;
  }

  turnMap() {
    this.#runner.turnMap();
    this.#parts.face.focus({ preventScroll: true });
  }

  stop() {
    if (this.#ending.signal.aborted) return;
    this.#isOn = false;
    this.#ending.abort();
    this.#shredder.stop();
    this.#runner.stop();
    this.#layer.remove();
    document.fonts.delete(this.#letters);
    this.#parts.screen.style.imageRendering = '';
  }

  /** In a shadow root the page's styles can't reach the menu, and the menu's can't reach the page. */
  #addLayer() {
    const root = this.#layer.attachShadow({ mode: 'open' });
    const style = Object.assign(document.createElement('link'), {
      rel: 'stylesheet',
      href: MENU_STYLE,
    });
    const element = document.createElement('section');
    element.id = 'menu';
    element.hidden = true;
    element.setAttribute('aria-labelledby', 'menu-title');
    const isStyled = new Promise((resolve, reject) => {
      style.onload = resolve;
      style.onerror = () => reject(new Error('The menu has lost its styles'));
    });
    document.fonts.add(this.#letters);
    // Without its letters it can still be read.
    this.#ready = Promise.all([isStyled, this.#letters.load().catch(() => {})]);
    this.#ready.catch(() => {}); // `power` is who tells
    root.append(style, element);
    this.#parts.screen.after(this.#layer);
    return element;
  }

  #hooksOfMenu() {
    const start = (change) => (byMouse) =>
      this.#shredTo(() => {
        change();
        this.#play(byMouse);
      });
    const runner = this.#runner;
    return {
      begin: (busy, byMouse, episode) =>
        start(() => {
          runner.setOptions({ busy });
          runner.reset(episode);
        })(byMouse),
      carry: start(() => runner.carryOn()),
      next: start(() => runner.goDown()),
      again: start(() => runner.tryAgain()),
      back: (byMouse) => this.#play(byMouse),
      saved: () => runner.saved,
      change: (name, isOn) => this.#change(name, isOn),
      blip: (name) => runner.blip(name),
    };
  }

  #change(name, isOn) {
    if (name === 'sound') {
      this.#wantsSound = isOn;
      this.#runner.setSound(isOn && this.#hasSound);
    } else if (name === 'music') this.#runner.setMusic(isOn);
    else if (name === 'log') this.#parts.onLog(isOn);
    else this.#runner.setOptions({ [name]: isOn });
    this.#runner.show();
  }

  /** From one thing to another. Going back to the desk, or to a page of the menu, only takes a moment. */
  #shredTo(change) {
    const changeAndPaint = () => {
      change();
      this.#runner.show();
    };
    this.#shredder.over(changeAndPaint, () => this.#runner.cue('shred'));
  }

  #play(byMouse) {
    const { face, screen, onMenu } = this.#parts;
    this.#menu.isGoing = true;
    this.#menu.close();
    onMenu?.(false);
    this.#runner.run();
    if (face !== screen)
      face.setAttribute(
        'aria-label',
        `${this.#runner.level.name}. Press L for what is around you.`,
      );
    face.focus({ preventScroll: true });
    if (byMouse && matchMedia('(pointer: fine)').matches) this.#runner.controls.takeMouse();
  }

  #openMenu() {
    this.#shredder.stop();
    this.#runner.pause();
    if (!this.#menu.isOpen) this.#menu.open();
    this.#parts.onMenu?.(true);
  }

  #showEnd({ isOnBreak, served, crewSize, coffees, complaints, time, player }, mess) {
    this.#runner.pause();
    const minutes = `${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, '0')}`;
    const rows = [
      ['Served', `${served}/${crewSize}`],
      ['Bothered', complaints],
      ['Coffee', coffees],
      ['Time', minutes],
    ];
    if (player.forms) rows.push(['Blank forms', player.forms]);
    if (mess.interference || mess.bloody) rows.push(['Mess', `${mess.percent}%`]);
    this.#menu.showEnd({ ending: isOnBreak ? 'onBreak' : this.#runner.level.id, rows });
    this.#parts.onMenu?.(true);
  }

  #listen() {
    const { signal } = this.#ending;
    const { face, map, options, screen } = this.#parts;
    map?.addEventListener('click', () => this.turnMap(), { signal });
    options?.addEventListener('click', () => !this.#menu.isOpen && this.menu(), { signal });
    // Whoever gives the keyboard back to the picture means the game, and that may be showing its menu.
    for (const element of new Set([face, screen]))
      element.addEventListener('focus', () => this.#menu.isOpen && this.#menu.focus(), { signal });
    document.addEventListener(
      'pointerlockchange',
      () => {
        if (!document.pointerLockElement) this.#mouseLostAt = performance.now();
      },
      { signal },
    );
    addEventListener('keydown', (event) => this.#hear(event), { capture: true, signal });
  }

  /** The menu hears its own keys. This is for those that it shouldn't have, and those that missed it. */
  #hear(event) {
    if (!this.#isOn || this.#isHeld || !this.#menu.isOpen) return;
    const isChoice = event.key === ' ' || event.key === 'Enter';
    // Whoever was still using a tool when the floor ended would choose the first thing on the page.
    const isLeftOver = isChoice && (this.#shredder.isRunning || event.repeat);
    const isElsewhere =
      !event.composedPath().includes(this.#layer) && !event.target.closest?.('button, a, input');
    if (!isLeftOver && !(isElsewhere && this.#menu.hear(event))) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}
