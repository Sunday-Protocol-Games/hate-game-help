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
import { onGlass } from '../picture/letters.js';
import { MAP_SIZES } from '../picture/map.js';
import { Sound } from '../sound/index.js';
import { Controls } from './controls.js';

const MOST_TICKS_AT_ONCE = 5;
const MESSAGE_FOR = 3.6; // seconds
const REMARK_AFTER = 1.3;
const SAVED_AS = 'help: the desk';
const ENDS_AFTER = 3.5; // so that whoever has just sat down can be looked at

/**
 * Runs the game. `parts` are the elements that it needs: `screen`, `stick`, `knob`, `fire`, `second`,
 * `other` if there is one, and `log`, which a screen reader reads out. `onEnd` is told when it's over, `onPause` when somebody
 * asks for the options, and `onMap` when the map is opened or put away. `onMove` is given whatever takes
 * him to another floor, to do when it likes, and nothing moves while `isHeld` says so. All listeners end when
 * `signal` is aborted, and `stop` is for the rest.
 */
export class Runner {
  options = {
    interference: false,
    bloody: false,
    helpful: false,
    harmless: false,
    busy: 'quiet',
    runs: false,
    tilts: true,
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
  #frame = 0;
  #ticksOwed = 0;
  #toLearn = null; // the songs of a floor that has only just been opened
  #message = null;
  #remarks = 0;
  #remark = null;
  #overAt = null;
  #map = MAP_SIZES[0];
  #hasSeenMap = false; // the joke is only funny once
  #calm = matchMedia('(prefers-reduced-motion: reduce)');

  constructor(parts, hooks) {
    this.#parts = parts;
    this.#hooks = hooks;
    this.draw = createPicture(parts.screen);
    this.controls = new Controls(parts, {
      onPress: (control) => this.#press(control),
      isOn: () => this.#isRunning,
      onCheat: (word) => this.#cheat(word),
      onMouseFreed: () => this.#isRunning && hooks.onPause(),
      signal: hooks.signal,
    });
    this.reset();
    const lookAway = () => document.hidden && this.#isRunning && hooks.onPause();
    document.addEventListener('visibilitychange', lookAway, { signal: hooks.signal });
    this.#frame = requestAnimationFrame((now) => this.#runFrame(now));
  }

  /** A new morning. */
  reset(id = levels[0].id) {
    this.#open(find(id));
  }

  get level() {
    return levels[this.floor];
  }

  /** Where this floor goes next, or -1 from the last one. A way out can lead to somewhere of its own. */
  get #next() {
    const to = this.game.exit?.to ?? this.level.next;
    return to ? find(to) : -1;
  }

  /** The next floor, with everything that he's carrying. */
  goDown() {
    if (this.#next >= 0) this.#open(this.#next, this.game.packUp());
  }

  /** What was going on when somebody last closed the page: `{ floor, busy }`, or null. */
  get saved() {
    const kept = read();
    return kept && find(kept.id) > 0 ? { name: levels[find(kept.id)].name, busy: kept.busy } : null;
  }

  carryOn() {
    const { id, busy, kit } = read();
    this.setOptions({ busy });
    this.#open(find(id), kit);
  }

  /** The same floor again, as he was when he came to it. */
  tryAgain() {
    this.#open(this.floor, this.#kit, this.game.chart);
  }

  #open(floor, kit, chart) {
    const level = levels[floor];
    this.floor = floor;
    this.#kit = kit;
    // The first floor has nothing to remember, and whoever looks in mustn't lose what he had.
    if (floor > 0) keep({ id: level.id, busy: this.options.busy, kit });
    this.game = new Game(level, { busy: this.options.busy, kit, chart });
    this.#showMap(MAP_SIZES[0]);
    this.#toLearn = Object.values(level.music);
    this.mess = new Mess(this.game.plan);
    this.log = new VisitorLog();
    const { arrived } = level.says ?? {};
    this.#message = { text: onGlass(arrived) ?? notices.quiet, until: MESSAGE_FOR * 1.5 };
    if (arrived) this.log.lines = [arrived];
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
    // There's time now for the songs of the floor after this one.
    const songs = [this.level, levels[this.#next]].flatMap((one) =>
      Object.values(one?.music ?? {}),
    );
    this.#toLearn = [...new Set(songs)];
  }

  stop() {
    this.pause();
    cancelAnimationFrame(this.#frame);
    this.#sound.close();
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

  /** The same, for something that has to be seen as it's heard. Returns in how many milliseconds it will be. */
  async cue(name) {
    if (!this.#soundWanted || !navigator.userActivation?.hasBeenActive) return 0;
    return this.#sound.cue(name);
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

  #cheat(word) {
    const { game } = this;
    if (word === 'supplies') return this.#openTheCloset();
    if (word === 'blueprint') {
      game.chart.showAll(game.places);
      this.#say(notices.blueprint);
      if (this.#map === 'off') this.#showMap('all');
      return;
    }
    const to = word === 'feast' ? 'feast' : this.level.next;
    if (!to) return;
    this.#hooks.onMove(() => {
      this.#open(find(to), game.packUp());
      this.#say(notices.skipped);
    });
  }

  /** Off, close up, the whole floor, and off again. */
  turnMap() {
    if (!this.#isRunning) return;
    const next = MAP_SIZES[(MAP_SIZES.indexOf(this.#map) + 1) % MAP_SIZES.length];
    this.#showMap(next);
    if (next !== 'near') return;
    if (!this.#hasSeenMap) this.#say(notices.map);
    this.#hasSeenMap = true;
    this.log.write(logged.map);
    this.#writeLog();
  }

  #showMap(size) {
    this.#map = size;
    this.#hooks.onMap(size !== 'off');
  }

  #press(control) {
    if (control === 'log') {
      this.log.write(this.log.describe(this.game));
      this.#writeLog();
      return false;
    }
    if (control === 'map') {
      this.turnMap();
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
    this.#frame = requestAnimationFrame((next) => this.#runFrame(next));
    const elapsed = (now - this.#lastFrameAt) / 1000;
    this.#lastFrameAt = now;
    // Nothing moves behind the shredder, so there's no need to draw it again, and the shredder needs the time.
    if (this.#hooks.isHeld()) {
      this.#ticksOwed = 0;
      return;
    }
    if (this.#toLearn) this.#sound.learn(this.#toLearn);
    this.#toLearn = null;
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
    // To be painted ahead of time, while somebody reads the menu.
    const coming = this.#isRunning ? null : levels[this.#next];
    this.draw(game, mess, { calm: this.#calm.matches, message, map: this.#map, coming });
    setText(this.#parts.fire, tools[game.player.tool]);
    const second = game.tools.frozenInReach ? 'stamp' : game.player.tool;
    if (this.#parts.other) setText(this.#parts.other, others[second] ?? 'Nothing');
  }

  #tick() {
    const { game, mess, log } = this;
    const keys = this.controls.read();
    // Shift does whichever of the two isn't usual.
    if (this.options.runs) keys.run = !keys.run;
    if (!this.options.tilts) {
      game.player.tilt = 0;
      Object.assign(keys, { tilt: 0, up: 0 });
    }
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

  #react({ name, harm, about, says }) {
    const { mess, game } = this;
    this.#sound.effect(name === 'hit' && harm > 1 ? 'whack' : name);
    if (name === 'bothered') navigator.vibrate?.(40);
    if (says) this.#say(onGlass(says));
    else if (notices[name] && name !== 'blind') this.#say(notices[name]);
    if (name !== 'served') return;
    if (about.isBoss) {
      const { bossDown, bossDone } = this.level.says ?? {};
      const isDone = about.timesDown >= game.bossTimes;
      if (isDone) this.#say(onGlass(bossDone) ?? notices.daleDone);
      else this.#say(onGlass(bossDown) ?? notices.daleDown);
    } else if (!says) this.#say(served[(game.served - 1) % served.length]);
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

function tuneFor({ stage, isOver, level, tools: { codeAt }, time, isBossHere }) {
  if (stage === 'quiet' || isOver) return 'lobby';
  // Nobody plays while the Tax Code is coming down. Then they start again from the top.
  if (
    codeAt !== null &&
    time - codeAt < CODE.waits + CODE.volumes * CODE.every + CODE.indexWaits + 1
  )
    return null;
  return (isBossHere && level.music.dale) || level.music.crew;
}

const find = (id) => levels.findIndex((level) => level.id === id);

/**
 * The floor that somebody is on, and what he came to it with. It stays in this browser, and it's sent
 * nowhere. A browser may refuse, and then there's only nothing to go back to.
 */
function keep(state) {
  try {
    localStorage.setItem(SAVED_AS, JSON.stringify(state));
  } catch {
    // Private windows, mostly.
  }
}

function read() {
  try {
    return JSON.parse(localStorage.getItem(SAVED_AS));
  } catch {
    return null;
  }
}

/** Writing the same text again would make some screen readers say it again. */
function setText(element, text) {
  if (element.textContent !== text) element.textContent = text;
}
