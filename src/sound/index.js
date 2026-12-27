// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import songs from '../../content/songs.js';
import tunes from '../../content/tunes.js';
import { Band } from './band.js';
import { Chip, frequencyOf } from './chip.js';
import { effects } from './effects.js';
import { shredding } from './shredding.js';

const SOON = 0.05;
const LOOK_AHEAD = 0.14;
const CHECK_EVERY = 40; // milliseconds
const WAKES_WITHIN = 300; // the same
const MOST_LATENCY = 0.35; // seconds. Headphones without a wire can be a quarter of one behind

const DRUMS = {
  k: (chip, time) => chip.beep(130, time, 0.11, 0.9, { to: 42, wave: 'triangle' }),
  s: (chip, time) => chip.noise(time, 0.09, 0.42, { pitch: 1700 }),
  h: (chip, time) => chip.noise(time, 0.025, 0.2, { pitch: 7000 }),
};
const VOICES = {
  lead: { loud: 0.3, long: 0.95, wave: 'square', soft: 2200 },
  second: { loud: 0.2, long: 0.9, wave: 'triangle', soft: 3000 },
  bass: { loud: 0.42, long: 0.8, wave: 'sawtooth', soft: 520 },
};

/** The music and the effects. Until `start` is called, which needs a key press or a tap, it is silent. */
export class Sound {
  #names = [];
  #chip = null;
  #band = null;
  hasMusic = true;
  #playing = false;
  #timer = 0;
  #tune = null;
  #step = 0;
  #nextStepAt = 0;

  /** The songs of a floor, by name: the band only learns what it's going to play. */
  learn(names) {
    this.#names = names;
    void this.#band?.prepare(names.map((name) => songs[name]));
  }

  start() {
    if (!this.#makeChip()) return;
    void this.#chip.audio.resume();
    this.#band.silence(false);
    this.#playing = true;
    this.#nextStepAt = this.#chip.now + SOON;
    clearInterval(this.#timer);
    this.#timer = setInterval(() => this.#playAhead(), CHECK_EVERY);
  }

  #makeChip() {
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!this.#chip && AudioContext) {
      this.#chip = new Chip(AudioContext);
      this.#band = new Band(this.#chip.audio, this.#chip.audio.destination);
      void this.#band.prepare(this.#names.map((name) => songs[name]));
      setTimeout(() => this.#chip.prepare('shred', shredding)); // now, and not when it's wanted
    }
    return this.#chip;
  }

  /**
   * To suspend the sound card isn't enough: the menu wakes it for its own small noises, and whatever was in
   * the middle of playing would go on under them.
   */
  stop() {
    this.#playing = false;
    clearInterval(this.#timer);
    if (this.#chip) {
      this.#band.hush(this.#chip.now);
      this.#band.silence(true);
      this.#chip.shut();
    }
    this.pause();
  }

  close() {
    this.stop();
    void this.#chip?.audio.close();
  }

  pause() {
    void this.#chip?.audio.suspend();
  }

  resume() {
    if (this.#playing && this.#chip.audio.state === 'suspended') void this.#chip.audio.resume();
  }

  /** `name` is a tune in content/tunes.js, or null for none. A tune already playing goes on. */
  play(name) {
    if (this.#tune === name) return;
    this.#tune = name;
    this.#step = 0;
    this.#band?.hush(this.#chip.now);
    if (this.#chip) this.#nextStepAt = this.#chip.now + SOON;
  }

  /** While the game waits, and the music with it. */
  blip(name) {
    if (!this.#makeChip()) return;
    void this.#chip.audio.resume();
    effects[name]?.(this.#chip, this.#chip.now + 0.02);
  }

  /** A blip that something on the screen goes along with. Returns in how many milliseconds it will be heard. */
  async cue(name) {
    if (!this.#makeChip()) return 0;
    const { audio } = this.#chip;
    const tooLate = new Promise((resolve) => setTimeout(resolve, WAKES_WITHIN));
    await Promise.race([audio.resume().catch(() => {}), tooLate]);
    if (audio.state !== 'running') return 0; // better silent than late
    effects[name](this.#chip, this.#chip.now + SOON);
    return Math.min(MOST_LATENCY, SOON + (audio.outputLatency || 0)) * 1000;
  }

  effect(name) {
    if (this.#playing) effects[name]?.(this.#chip, this.#chip.now + 0.005);
  }

  /**
   * Timers in a browser are often late, and an ear notices. So this runs more often than it has to,
   * and hands the notes of the next moment to the audio clock, which is never late.
   */
  #playAhead() {
    const song = songs[this.#tune];
    const tune = song ?? tunes[this.#tune];
    if (!tune || !this.hasMusic) return;
    const { now } = this.#chip;
    if (this.#nextStepAt < now - 0.3) this.#nextStepAt = now + SOON;
    while (this.#nextStepAt < now + LOOK_AHEAD) {
      if (tune.once && this.#step >= tune.lead.length) return;
      if (song) this.#band.playStep(song, this.#step, this.#nextStepAt);
      else this.#playStep(tune);
      this.#nextStepAt += tune.step;
      this.#step++;
    }
  }

  #playStep(tune) {
    const time = this.#nextStepAt;
    for (const [voice, { loud, long, wave, soft }] of Object.entries(VOICES)) {
      const notes = tune[voice];
      const note = notes?.[this.#step % notes.length];
      if (!note || note === '.') continue;
      this.#chip.beep(frequencyOf(note), time, tune.step * long * (tune.slow ?? 1), loud, {
        wave,
        soft,
      });
    }
    DRUMS[tune.drums?.[this.#step % tune.drums.length]]?.(this.#chip, time);
  }
}
