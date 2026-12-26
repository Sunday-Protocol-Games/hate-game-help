// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import levels from '../../content/levels/index.js';
import {
  appalled,
  bloodied,
  log as logged,
  notices,
  others,
  served,
  tools,
} from '../../content/words.js';
import { Game } from '../game/game.js';
import { CODE, SUPPLIES, TICK, TICKS_PER_SECOND, TOOL_NAMES } from '../game/rules.js';
import { VisitorLog } from '../log/index.js';
import { Mess } from '../mess/index.js';
import { createPicture } from '../picture/index.js';
import { Sound } from '../sound/index.js';
import { Controls } from './controls.js';

const MOST_TICKS_AT_ONCE = 5;
const MESSAGE_FOR = 3.6; // seconds
const REMARK_AFTER = 1.3;
const ENDS_AFTER = 3.5; // so that whoever has just sat down can be looked at

/**
 * Runs the game. `parts` are the elements that it needs: `screen`, `stick`, `knob`, `fire`, `second`,
 * and `log`, which a screen reader reads out. `onEnd` is told when it's over, and `onPause` when
 * somebody asks for the options.
 */
export class Machine {
  options = {
    interference: false,
    bloody: false,
    helpful: false,
    harmless: false,
    busy: 'quiet',
    runs: false,
  };
  game = null;
  #parts;
  #hooks;
  floor = 0;
  #kit; // what he had when he got out of the elevator, for whoever has to do a floor again
  #sound = new Sound();
  #soundWanted = true;
  #isRunning = false;
  #lastFrameAt = 0;
  #ticksOwed = 0;
  #message = null;
  #remarks = 0;
  #remark = null;
  #overAt = null;
  #calm = matchMedia('(prefers-reduced-motion: reduce)');

  constructor(parts, hooks) {
    this.#parts = parts;
    this.#hooks = hooks;
    this.draw = createPicture(parts.screen);
    this.controls = new Controls(parts, {
      onPress: (control) => this.#press(control),
      isOn: () => this.#isRunning,
      onCheat: (word) => (word === 'supplies' ? this.#openTheCloset() : this.#skip()),
      onMouseFreed: () => this.#isRunning && hooks.onPause(),
      signal: new AbortController().signal,
    });
    this.reset();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.#isRunning) hooks.onPause();
    });
    requestAnimationFrame((now) => this.#runFrame(now));
  }

  /** A new morning. */
  reset() {
    this.#open(0);
  }

  get hasNext() {
    return this.floor + 1 < levels.length;
  }

  /** The next floor, with everything that he's carrying. */
  goDown() {
    this.#open(this.floor + 1, this.game.packUp());
  }

  /** The same floor again, as he was when he came to it. */
  tryAgain() {
    this.#open(this.floor, this.#kit);
  }

  #open(floor, kit) {
    const level = levels[floor];
    this.floor = floor;
    this.#kit = kit;
    this.game = new Game(level, { busy: this.options.busy, kit });
    this.#sound.learn(Object.values(level.music));
    this.mess = new Mess(this.game.plan);
    this.log = new VisitorLog();
    const opening = floor ? 'arrived' : 'quiet';
    this.#message = { text: notices[opening], until: MESSAGE_FOR * 1.5 };
    if (floor) this.log.lines = [logged[opening]];
    this.#overAt = null;
    this.#remark = null;
    this.setOptions({});
    this.#writeLog();
  }

  /** Any of them can be changed at any time, and none starts the game again. */
  setOptions(changed) {
    Object.assign(this.options, changed);
    const { interference, bloody, helpful, harmless, busy } = this.options;
    Object.assign(this.mess, { interference, bloody });
    Object.assign(this.game, { helpful, harmless, busy });
  }

  run() {
    this.#isRunning = true;
    if (this.#soundWanted) this.#sound.start();
  }

  pause() {
    this.#isRunning = false;
    this.controls.release();
    this.controls.freeMouse();
    this.#sound.stop();
  }

  setSound(on) {
    this.#soundWanted = on;
    if (!on) this.#sound.stop();
    else if (this.#isRunning) this.#sound.start();
  }

  setMusic(on) {
    this.#sound.hasMusic = on;
  }

  /** A sound for the menu, as long as somebody has pressed something and sound is wanted. */
  blip(name) {
    if (this.#soundWanted && navigator.userActivation?.hasBeenActive) this.#sound.blip(name);
  }

  /** Everything, for whoever knows the word. It's in the walkthrough. */
  #openTheCloset() {
    const { player } = this.game;
    for (const tool of TOOL_NAMES) player.tools.add(tool);
    for (const [name, { most }] of Object.entries(SUPPLIES)) player.supplies[name] = most;
    this.#react({ name: 'supplies' });
    this.log.write(logged.supplies);
    this.#writeLog();
  }

  #skip() {
    if (!this.hasNext) return;
    this.goDown();
    this.#say(notices.skipped);
  }

  #press(control) {
    if (control === 'log') {
      this.log.write(this.log.describe(this.game));
      this.#writeLog();
      return false;
    }
    if (control !== 'options') return true;
    this.#hooks.onPause();
    return false;
  }

  /**
   * Screens refresh at different speeds, and the game must not. Each frame adds up the time that has
   * passed, and runs as many ticks as fit in it: usually one, and none or two now and then.
   */
  #runFrame(now) {
    requestAnimationFrame((next) => this.#runFrame(next));
    const elapsed = (now - this.#lastFrameAt) / 1000;
    this.#lastFrameAt = now;
    if (this.#isRunning) {
      this.#ticksOwed = Math.min(MOST_TICKS_AT_ONCE, this.#ticksOwed + elapsed * TICKS_PER_SECOND);
      if (this.#ticksOwed < 1) return;
      for (; this.#ticksOwed >= 1 && this.#isRunning; this.#ticksOwed--) this.#tick();
    }
    this.show();
  }

  show() {
    const { game, mess } = this;
    const isSaid = this.#isRunning && this.#message && game.time < this.#message.until;
    const message = isSaid ? this.#message.text : null;
    this.draw(game, mess, { calm: this.#calm.matches, message });
    setText(this.#parts.fire, tools[game.player.tool]);
    setText(this.#parts.other, others[game.player.tool] ?? 'Nothing');
  }

  #tick() {
    const { game, mess, log } = this;
    const keys = this.controls.read();
    // Shift does whichever of the two isn't usual.
    if (this.options.runs) keys.run = !keys.run;
    game.step(keys);
    const events = game.takeEvents();
    mess.calm = this.#calm.matches;
    mess.hear(events, game.time);
    mess.step(TICK, game.time, game.player);
    for (const event of events) this.#react(event);
    if (this.#remark && game.time > this.#remark.at) {
      this.#say(this.#remark.text);
      this.#remark = null;
    }
    const lines = log.lines;
    log.hear(events, game);
    if (log.lines !== lines) this.#writeLog();
    this.#sound.play(tuneFor(game));
    if (!game.isOver) return;
    this.#overAt ??= game.time + (game.isOnBreak ? 1.2 : ENDS_AFTER);
    if (game.time > this.#overAt) this.#hooks.onEnd(game, mess);
  }

  #react({ name, harm, about }) {
    const { mess, game } = this;
    this.#sound.effect(name === 'hit' && harm > 1 ? 'whack' : name);
    if (name === 'bothered') navigator.vibrate?.(40);
    if (notices[name] && name !== 'blind') this.#say(notices[name]);
    if (name !== 'served') return;
    if (about.isDale) this.#say(about.timesDown < 3 ? notices.daleDown : notices.daleDone);
    else this.#say(served[(game.served - 1) % served.length]);
    if (mess.interference) {
      this.#sound.effect('choir');
      this.#sound.effect('clatter');
    }
    if (mess.bloody) this.#sound.effect('splash');
    if (!mess.interference && !mess.bloody) return;
    const isRed = mess.bloody && (!mess.interference || this.#remarks % 2);
    const remarks = isRed ? bloodied : appalled;
    this.#remark = {
      text: `YOU: ${remarks[Math.floor(this.#remarks / 2) % remarks.length]}`,
      at: game.time + REMARK_AFTER,
    };
    this.#remarks++;
  }

  #say(text) {
    this.#message = { text, until: this.game.time + MESSAGE_FOR };
  }

  #writeLog() {
    const { log } = this.#parts;
    log.replaceChildren(
      ...this.log.lines.map((line) => {
        const item = document.createElement('li');
        item.textContent = line;
        return item;
      }),
    );
    log.scrollTop = log.scrollHeight;
  }
}

function tuneFor({ stage, isOver, level, tools: { codeAt }, time }) {
  if (stage === 'quiet' || isOver) return 'lobby';
  // Nobody plays while the Tax Code is coming down. Then they start again from the top.
  if (
    codeAt !== null &&
    time - codeAt < CODE.waits + CODE.volumes * CODE.every + CODE.indexWaits + 1
  )
    return null;
  return level.music[stage === 'dale' ? 'dale' : 'crew'];
}

/** Writing the same text again would make some screen readers say it again. */
function setText(element, text) {
  if (element.textContent !== text) element.textContent = text;
}
