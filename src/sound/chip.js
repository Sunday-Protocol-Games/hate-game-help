// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// A sound card of the early 1990s, or near enough: a few plain voices, and noise for the drums.

const VOLUME = 0.22;
const NOTES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** `A4` is the A that orchestras tune to, `C#5` is a little above it, and `.` is a rest. */
export function frequencyOf(name) {
  const [, letter, sharp, octave] = /^([A-G])(#?)(\d)$/.exec(name);
  const semitones = NOTES[letter] + (sharp ? 1 : 0) + (Number(octave) - 4) * 12 - 9;
  return 440 * 2 ** (semitones / 12);
}

/** Everything here is scheduled, in seconds on the audio clock, and not played at once. */
export class Chip {
  #recordings = new Map();

  constructor(AudioContext) {
    this.audio = new AudioContext();
    this.output = this.#makeOutput();
    this.static = this.#makeStatic();
  }

  /**
   * Cuts off whatever is sounding, or is about to. What comes next has a new way out, so the end of an
   * old note never comes back with it.
   */
  shut() {
    this.output.disconnect();
    this.output = this.#makeOutput();
  }

  #makeOutput() {
    const output = this.audio.createGain();
    output.gain.value = VOLUME;
    output.connect(this.audio.destination);
    return output;
  }

  get now() {
    return this.audio.currentTime;
  }

  /** `to` is a frequency to slide to. `soft` takes the edge off. */
  beep(
    frequency,
    start,
    length,
    loudness = 0.6,
    { to = frequency, wave = 'square', soft = 2600 } = {},
  ) {
    const oscillator = this.audio.createOscillator();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (to !== frequency)
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, to), start + length);

    const filter = this.audio.createBiquadFilter();
    filter.frequency.value = soft;
    oscillator.connect(filter).connect(this.#fade(start, length, loudness));
    oscillator.start(start);
    oscillator.stop(start + length + 0.02);
  }

  /** Something that `make` has worked out, a sample at a time. It's only worked out once. */
  prepare(name, make) {
    if (this.#recordings.has(name)) return;
    const samples = make(this.audio.sampleRate);
    const buffer = this.audio.createBuffer(1, samples.length, this.audio.sampleRate);
    buffer.copyToChannel(samples, 0);
    this.#recordings.set(name, buffer);
  }

  recording(name, make, start, loudness) {
    this.prepare(name, make);
    const source = this.audio.createBufferSource();
    source.buffer = this.#recordings.get(name);
    const volume = this.audio.createGain();
    volume.gain.value = loudness;
    source.connect(volume).connect(this.output);
    source.start(start);
  }

  noise(start, length, loudness = 0.5, { pitch = 2400, wide = 0.7 } = {}) {
    const source = this.audio.createBufferSource();
    source.buffer = this.static;
    source.loop = true;
    const filter = this.audio.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = pitch;
    filter.Q.value = wide;
    source.connect(filter).connect(this.#fade(start, length, loudness));
    source.start(start);
    source.stop(start + length + 0.02);
  }

  /** Quickly up, and then slowly down, as when something is struck. */
  #fade(start, length, loudness) {
    const volume = this.audio.createGain();
    volume.gain.setValueAtTime(0, start);
    volume.gain.linearRampToValueAtTime(loudness, start + 0.006);
    volume.gain.exponentialRampToValueAtTime(Math.max(0.001, loudness * 0.12), start + length);
    volume.gain.linearRampToValueAtTime(0, start + length + 0.015);
    volume.connect(this.output);
    return volume;
  }

  #makeStatic() {
    const { sampleRate } = this.audio;
    const buffer = this.audio.createBuffer(1, sampleRate, sampleRate);
    const samples = buffer.getChannelData(0);
    for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1;
    return buffer;
  }
}
