// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { record } from './studio.js';

const VOLUME = 0.17; // under the effects, which matter more
const STEPS_IN_BAR = 16;
const LETS_GO = 0.006; // seconds, for a hand to stop a string

/** Plays the songs in content/songs.js, out of notes that studio.js has recorded. */
export class Band {
  #recorded = new Map();
  #ringing = {};

  /** `audio` may be a live context, or one that writes to a file. */
  constructor(audio, destination) {
    this.audio = audio;
    // Holds the whole band together, as the last machine in a studio does.
    this.mix = audio.createDynamicsCompressor();
    this.mix.threshold.value = -14;
    this.mix.ratio.value = 5;
    this.mix.attack.value = 0.004;
    this.mix.release.value = 0.12;
    this.output = audio.createGain();
    this.output.gain.value = VOLUME;
    this.mix.connect(this.output).connect(destination);
    this.echo = this.#makeEcho();
  }

  /**
   * Records every note of the songs, in the order that they're needed. Whatever isn't ready when its
   * turn comes is left out, and nobody waits for it.
   */
  async prepare(songs) {
    for (const [kind, note] of songs.flatMap((song) => [...notesIn(song)])) {
      const name = `${kind} ${note}`;
      if (this.#recorded.has(name)) continue;
      this.#recorded.set(name, null);
      this.#recorded.set(name, await record(kind, note, this.audio.sampleRate));
    }
  }

  /** At once, in the middle of a note, and the echo too. */
  silence(isSilent) {
    this.output.gain.cancelScheduledValues(0);
    this.output.gain.value = isSilent ? 0 : VOLUME;
  }

  /** Whatever is ringing stops, because another song is about to start. */
  hush(time) {
    for (const stop of Object.values(this.#ringing)) stop?.(time);
    this.#ringing = {};
  }

  /** `step` counts from the start of the song, for ever. */
  playStep(song, step, time) {
    const { part, bar, at } = placeOf(song, step);
    this.#string('guitar', part.guitar[bar][at], time);
    this.#string('lead', part.lead?.[bar][at] ?? '-', time);
    for (const line of part.drums[bar]) if (line[at] !== '.') this.#play('drum', line[at], time);
  }

  #string(kind, note, time) {
    if (note === '.') return;
    this.#ringing[kind]?.(time);
    this.#ringing[kind] = note === '-' ? null : this.#play(kind, note, time);
  }

  /** Returns how to stop it. */
  #play(kind, note, time) {
    const buffer = this.#recorded.get(`${kind} ${note}`);
    if (!buffer) return null;
    const source = this.audio.createBufferSource();
    source.buffer = buffer;
    const volume = this.audio.createGain();
    source.connect(volume).connect(this.mix);
    if (kind === 'lead') volume.connect(this.echo);
    source.start(time);
    return (at) => {
      volume.gain.setTargetAtTime(0, at, LETS_GO);
      source.stop(at + LETS_GO * 10);
    };
  }

  #makeEcho() {
    const delay = this.audio.createDelay(1);
    delay.delayTime.value = 0.268;
    const again = this.audio.createGain();
    again.gain.value = 0.3;
    delay.connect(again).connect(this.mix);
    again.connect(delay);
    return delay;
  }
}

function* notesIn({ parts }) {
  for (const { guitar, lead = [], drums } of parts) {
    for (const note of new Set(drums.flat().join(''))) if (note !== '.') yield ['drum', note];
    for (const note of new Set(guitar.flat())) if (!'.-'.includes(note)) yield ['guitar', note];
    for (const note of new Set(lead.flat())) if (!'.-'.includes(note)) yield ['lead', note];
  }
}

/** Where a step is: which part of the song, which bar of it, and how far along. */
export function placeOf({ parts, loops }, step) {
  const lengths = parts.map(({ guitar }) => guitar.length);
  const total = lengths.reduce((sum, length) => sum + length, 0);
  const before = lengths.slice(0, loops).reduce((sum, length) => sum + length, 0);
  let bar = Math.floor(step / STEPS_IN_BAR);
  if (bar >= total) bar = before + ((bar - before) % (total - before));
  let index = 0;
  while (bar >= lengths[index]) bar -= lengths[index++];
  return { part: parts[index], bar, at: step % STEPS_IN_BAR };
}
