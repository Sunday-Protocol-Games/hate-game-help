// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { frequencyOf } from './chip.js';

// Two guitars, a bass, a lead and a drummer, and not one recording of a real one. An electric guitar is
// mostly its amplifier: a plain buzzing wave, turned up until its top is cut off, and then a speaker
// that's too small for it. That's three steps here too: a sawtooth, `tooLoud`, and a few filters.
//
// It's far too much work to do while somebody is playing, so each note is played once, in here, and what
// comes out is kept: see band.js.

const FIFTH = 1.4983;
const MUTED = 0.17; // seconds
const RINGS = 1.7;
const DRUMS = { k: 0.2, s: 0.2, t: 0.24, T: 0.3, h: 0.07, c: 1.15 };

/** Records one note, and resolves to an AudioBuffer. The kinds are `guitar`, `lead` and `drum`. */
export function record(kind, note, sampleRate) {
  const length =
    kind === 'drum' ? DRUMS[note] : kind === 'lead' || note.endsWith('!') ? RINGS : MUTED + 0.05;
  const audio = new OfflineAudioContext(2, Math.ceil(length * sampleRate), sampleRate);
  new Studio(audio)[kind](note);
  return audio.startRendering();
}

class Studio {
  constructor(audio) {
    this.audio = audio;
    this.mix = audio.destination;
    this.static = this.#makeStatic();
  }

  /** `E2` has a hand on the strings, and `E2!` is a whole chord that rings. */
  guitar(note) {
    const isOpen = note.endsWith('!');
    const root = frequencyOf(note.replace('!', ''));
    const chord = isOpen ? [1, FIFTH, 2] : [1, FIFTH];
    const length = isOpen ? 0 : MUTED;
    // The same part, played twice, and never quite the same: one on the left, and one on the right.
    const left = this.#makeAmp(26, -0.75, 0.3, 4600);
    const right = this.#makeAmp(30, 0.75, 0.3, 4100);
    this.#string(
      left,
      chord.map((up) => root * up * 1.0023),
      0,
      length,
    );
    this.#string(
      right,
      chord.map((up) => root * up * 0.9974),
      0.007,
      length,
    );
    this.#string(this.#makeAmp(5, 0, 0.42, 1300), [root / 2, root], 0, length);
  }

  lead(note) {
    const frequency = frequencyOf(note);
    this.#string(this.#makeAmp(16, 0.08, 0.27, 5200), [frequency, frequency * 1.004], 0, 0, 0.011);
  }

  /**
   * Strings, struck together. With a `length` the hand is on them: they're dull, and soon over.
   * Without one they ring. `shake` is what a finger does to a long note.
   */
  #string(amp, frequencies, time, length, shake = 0) {
    const { audio } = this;
    const volume = audio.createGain();
    const tone = audio.createBiquadFilter();
    tone.connect(volume).connect(amp);
    volume.gain.setValueAtTime(0, time);
    volume.gain.linearRampToValueAtTime(1 / frequencies.length, time + 0.003);
    tone.frequency.setValueAtTime(length ? 2600 : 5200, time);
    if (length) {
      tone.frequency.exponentialRampToValueAtTime(260, time + length);
      volume.gain.exponentialRampToValueAtTime(0.012, time + length);
    } else volume.gain.setTargetAtTime(0.16, time + 0.15, 1.2);

    const strings = frequencies.map((frequency) => {
      const string = audio.createOscillator();
      string.type = 'sawtooth';
      string.frequency.value = frequency;
      string.connect(tone);
      string.start(time);
      return string;
    });
    if (shake) {
      const finger = audio.createOscillator();
      const far = audio.createGain();
      finger.frequency.value = 5.8;
      far.gain.setValueAtTime(0, time);
      far.gain.setValueAtTime(0, time + 0.16);
      far.gain.linearRampToValueAtTime(frequencies[0] * shake, time + 0.4);
      finger.connect(far);
      for (const string of strings) far.connect(string.frequency);
      finger.start(time);
      strings.push(finger);
    }
  }

  /** `drive` is how far too loud it is. */
  #makeAmp(drive, side, volume, bright) {
    const { audio } = this;
    const filter = (type, frequency, gain = 0, sharp = 0.7) => {
      const made = audio.createBiquadFilter();
      made.type = type;
      made.frequency.value = frequency;
      made.gain.value = gain;
      made.Q.value = sharp;
      return made;
    };
    const amp = audio.createWaveShaper();
    amp.curve = tooLoud(drive);
    amp.oversample = '4x';
    const out = audio.createGain();
    out.gain.value = volume;
    const pan = audio.createStereoPanner();
    pan.pan.value = side;
    // The speaker: no air at the bottom, a thump, a scoop out of the middle, a bite, and no top.
    const speaker = [
      filter('highpass', side ? 85 : 38),
      filter('peaking', 120, side ? 5 : 2),
      filter('peaking', 620, side ? -5 : 0, 0.9),
      filter('peaking', 2500, side ? 5 : 2, 1),
      filter('lowpass', bright),
      filter('lowpass', bright * 1.2),
    ];
    [amp, ...speaker, out, pan, this.mix].reduce((from, to) => from.connect(to));
    return amp;
  }

  drum(what, time = 0) {
    if (what === 'k') {
      this.#thump(time, 155, 46, 0.17, 1.15);
      this.#hiss(time, 0.012, 0.75, 'highpass', 3200);
    } else if (what === 's') {
      this.#thump(time, 260, 175, 0.09, 0.6);
      this.#hiss(time, 0.17, 0.75, 'bandpass', 2300, 0.5);
      this.#hiss(time, 0.06, 0.5, 'highpass', 5200);
    } else if (what === 't') this.#thump(time, 210, 120, 0.2, 0.9);
    else if (what === 'T') this.#thump(time, 140, 72, 0.26, 1);
    else if (what === 'h') this.#hiss(time, 0.045, 0.24, 'highpass', 8200);
    else if (what === 'c') {
      this.#hiss(time, 1.1, 0.34, 'highpass', 4800);
      this.#hiss(time, 0.25, 0.25, 'bandpass', 6800, 1.4);
    }
  }

  #thump(time, from, to, length, loudness) {
    const { audio } = this;
    const skin = audio.createOscillator();
    skin.frequency.setValueAtTime(from, time);
    skin.frequency.exponentialRampToValueAtTime(to, time + length * 0.45);
    skin.connect(this.#struck(time, length, loudness));
    skin.start(time);
    skin.stop(time + length + 0.02);
  }

  #hiss(time, length, loudness, type, pitch, sharp = 0.7) {
    const source = this.audio.createBufferSource();
    source.buffer = this.static;
    const filter = this.audio.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = pitch;
    filter.Q.value = sharp;
    source.connect(filter).connect(this.#struck(time, length, loudness));
    source.start(time, Math.random());
    source.stop(time + length + 0.02);
  }

  #struck(time, length, loudness) {
    const volume = this.audio.createGain();
    volume.gain.setValueAtTime(loudness, time);
    volume.gain.exponentialRampToValueAtTime(0.001, time + length);
    volume.connect(this.mix);
    return volume;
  }

  #makeStatic() {
    const { sampleRate } = this.audio;
    const buffer = this.audio.createBuffer(1, sampleRate * 2.5, sampleRate);
    const samples = buffer.getChannelData(0);
    for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1;
    return buffer;
  }
}

/** What an amplifier does to a wave that's too large for it: the top and the bottom are squashed. */
function tooLoud(drive) {
  const curve = new Float32Array(2049);
  for (let index = 0; index < curve.length; index++) {
    const wave = index / 1024 - 1;
    curve[index] = Math.tanh(wave * drive + 0.12) - Math.tanh(0.12);
  }
  return curve;
}
