// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { TOOL_KEYS } from '../game/rules.js';

// Every way to say the same few things: keys, a mouse, a stick on the screen, and two buttons.

const HELD = {
  arrowup: 'ahead',
  w: 'ahead',
  arrowdown: 'back',
  s: 'back',
  arrowleft: 'left',
  arrowright: 'right',
  a: 'sideLeft',
  d: 'sideRight',
  ',': 'sideLeft',
  '.': 'sideRight',
  ' ': 'hop',
  enter: 'fire',
  shift: 'run',
  pageup: 'up',
  pagedown: 'down',
  t: 'face', // turns you to the nearest person
  g: 'way', // turns you to the way on
  f: 'other', // the tool's second use
  e: 'stamp',
};
const PRESSED = { q: 'next', b: 'bell', l: 'log', m: 'map', o: 'options', escape: 'options' };
/** They're in the walkthrough, and nowhere else. None can have an O or a Q in it: those do something. */
export const CHEATS = ['supplies', 'basement', 'feast', 'blueprint'];
const WHEEL_WAITS = 90; // milliseconds, because one push of a wheel is often reported as several
// With Shift held, a 1 is a ! and a comma is a <. The place of the key on the board doesn't change.
const PLACES = { Comma: ',', Period: '.' };

const DEAD_ZONE = 0.09; // how far a thumb may be from the middle of the stick, and mean nothing
const FULL_LEAN = 0.32;
const RUNS_FROM = 0.42; // near the edge
const MOUSE_TURN = 0.0024; // radians for each pixel
const THUMB_AIM = 0.05; // how much a thumb is forgiven

/**
 * `onPress` is told about each press, and may return false to keep it from the game. Nothing is heard
 * unless `isOn`, so that a page of options has its own keys. All listeners end when `signal` is aborted.
 */
export class Controls {
  #held = {};
  #tapped = {};
  #tool = null;
  #lean = { x: 0, y: 0 };
  #look = 0;
  #tilt = 0;
  #thumb = false;
  #isAtEdge = false;

  #wheel = 0;
  #wheeledAt = 0;
  #typed = '';

  constructor(
    { screen, stick, knob, fire, second, other },
    { onPress, isOn, onMouseFreed, onCheat, signal },
  ) {
    Object.assign(this, { screen, stick, knob, onPress, isOn, onCheat, signal });
    this.#listenToKeys();
    this.#listenToMouse(onMouseFreed);
    this.#listenToStick();
    this.#listenToButton(fire, 'fire');
    this.#listenToButton(second, 'next');
    this.#listenToButton(other, 'other');
  }

  get #mouseTurns() {
    return document.pointerLockElement === this.screen;
  }

  /** What is down now, and whatever went down and up again since the last time this was called. */
  read() {
    const down = (name) => (this.#held[name] || this.#tapped[name] ? 1 : 0);
    const keys = {
      ahead: clamp(down('ahead') - down('back') - this.#lean.y),
      turn: clamp(down('right') - down('left') + this.#lean.x),
      side: clamp(down('sideRight') - down('sideLeft')),
      look: this.#look,
      tilt: this.#tilt,
      up: down('up') - down('down'),
      run: Boolean(down('run')) || (Math.hypot(this.#lean.x, this.#lean.y) > 0 && this.#isAtEdge),
      fire: Boolean(down('fire')),
      other: Boolean(down('other')),
      stamp: Boolean(down('stamp')),
      hop: Boolean(this.#tapped.hop), // once for each press
      bell: Boolean(this.#tapped.bell),
      next: this.#wheel || (this.#tapped.next ? 1 : 0),
      tool: this.#tool,
      forgiving: this.#thumb ? THUMB_AIM : 0,
      face: Boolean(down('face')),
      way: Boolean(down('way')),
    };
    this.#tapped = {};
    this.#tool = null;
    this.#look = 0;
    this.#tilt = 0;
    this.#wheel = 0;
    return keys;
  }

  release() {
    this.#held = {};
    this.#tapped = {};
    this.#lean = { x: 0, y: 0 };
    this.#look = 0;
    this.#tilt = 0;
  }

  /** Some browsers refuse, and then the keys still work. */
  takeMouse() {
    if (!this.#mouseTurns) void Promise.resolve(this.screen.requestPointerLock?.()).catch(() => {});
  }

  freeMouse() {
    if (this.#mouseTurns) document.exitPointerLock();
  }

  #press(control) {
    if (this.onPress(control) === false) return;
    this.#held[control] = true;
    this.#tapped[control] = true;
  }

  #on(target, types, listener) {
    for (const type of types) target.addEventListener(type, listener, { signal: this.signal });
  }

  #listenToKeys() {
    this.#on(window, ['keydown'], (event) => {
      if (!this.isOn() || event.ctrlKey || event.metaKey || event.altKey) return;
      const key = nameOf(event);
      // On a button or a link, the space bar and the enter key already have a job.
      if ((key === ' ' || key === 'enter') && event.target.closest?.('button, a')) return;
      const control = HELD[key] ?? PRESSED[key];
      this.#listenForCheats(key);
      const digit = Number(event.code.replace('Digit', ''));
      const tool = TOOL_KEYS[(digit + 9) % 10];
      if (tool) this.#tool = tool;
      if (!control) return;
      event.preventDefault();
      if (event.repeat) return;
      this.#thumb = false;
      this.#press(control);
    });
    this.#on(window, ['keyup'], (event) => {
      this.#held[HELD[nameOf(event)]] = false;
    });
    // A key let go in another window is never reported here.
    this.#on(window, ['blur'], () => this.release());
  }

  #listenForCheats(key) {
    this.#typed = (this.#typed + key).slice(-12);
    const cheat = CHEATS.find((word) => this.#typed.endsWith(word));
    if (!cheat) return;
    this.#typed = '';
    this.onCheat(cheat);
  }

  /** A click on the glass lets the mouse turn him, until Escape. */
  #listenToMouse(onMouseFreed) {
    const { screen } = this;
    this.#on(screen, ['pointerdown'], (event) => {
      if (!this.isOn()) return;
      if (event.pointerType === 'mouse' && !this.#mouseTurns) {
        this.takeMouse();
        return;
      }
      if (event.button === 0) this.#press('fire');
      if (event.button === 1) this.#press('stamp');
      if (event.button === 2) this.#press('other');
    });
    this.#on(document, ['pointerlockchange'], () => {
      if (!this.#mouseTurns) onMouseFreed();
    });
    this.#on(window, ['pointerup', 'pointercancel'], (event) => {
      if (event.target !== screen) return;
      // -1 is all of them: the browser has taken the pointer away.
      const isUp = (button) => event.button === button || event.button < 0;
      if (isUp(0)) this.#held.fire = false;
      if (isUp(1)) this.#held.stamp = false;
      if (isUp(2)) this.#held.other = false;
    });
    this.#on(window, ['wheel'], (event) => {
      if (!this.#mouseTurns || event.timeStamp - this.#wheeledAt < WHEEL_WAITS) return;
      this.#wheeledAt = event.timeStamp;
      this.#wheel = Math.sign(event.deltaY);
    });
    this.#on(window, ['mousemove'], (event) => {
      if (!this.#mouseTurns) return;
      this.#look += event.movementX * MOUSE_TURN;
      this.#tilt -= event.movementY * MOUSE_TURN;
    });
    this.#on(screen, ['contextmenu'], (event) => event.preventDefault());
  }

  #listenToStick() {
    const { stick } = this;
    let thumb = null;
    this.#on(stick, ['pointerdown'], (event) => {
      event.preventDefault();
      thumb = event.pointerId;
      this.#thumb = true;
      stick.setPointerCapture(thumb);
      this.#leanTo(event);
    });
    this.#on(stick, ['pointermove'], (event) => {
      if (event.pointerId === thumb) this.#leanTo(event);
    });
    this.#on(stick, ['pointerup', 'pointercancel'], (event) => {
      if (event.pointerId !== thumb) return;
      thumb = null;
      this.#lean = { x: 0, y: 0 };
      this.knob.style.translate = '';
    });
    this.#on(stick, ['contextmenu'], (event) => event.preventDefault());
  }

  /** The farther it leans, the faster it goes. */
  #leanTo(event) {
    const box = this.stick.getBoundingClientRect();
    const x = (event.clientX - box.x) / box.width - 0.5;
    const y = (event.clientY - box.y) / box.height - 0.5;
    const amount = (far) => {
      const past = Math.max(0, Math.abs(far) - DEAD_ZONE) / (FULL_LEAN - DEAD_ZONE);
      return Math.sign(far) * Math.min(1, past);
    };
    this.#lean = { x: amount(x), y: amount(y) };
    this.#isAtEdge = Math.abs(y) > RUNS_FROM;

    const across = Math.max(-0.3, Math.min(0.3, x)) * box.width;
    const down = Math.max(-0.3, Math.min(0.3, y)) * box.height;
    this.knob.style.translate = `${across}px ${down}px`;
  }

  #listenToButton(button, control) {
    this.#on(button, ['pointerdown'], (event) => {
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      this.#thumb = true;
      this.#press(control);
    });
    this.#on(button, ['pointerup', 'pointercancel'], () => {
      this.#held[control] = false;
    });
    this.#on(button, ['click'], (event) => {
      // A pointer has been dealt with above. A click without one comes from a keyboard or a switch.
      if (event.detail !== 0) return;
      this.#press(control);
      this.#held[control] = false;
    });
    this.#on(button, ['contextmenu'], (event) => event.preventDefault());
  }
}

function nameOf({ key, code }) {
  return PLACES[code] ?? key.toLowerCase();
}

function clamp(value) {
  return Math.max(-1, Math.min(1, value));
}
