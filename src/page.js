// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { Machine } from './machine/index.js';

const find = (selector) => document.querySelector(selector);
const mapButton = find('#open-map');

const machine = new Machine({
  screen: find('#screen'),
  face: find('#face'),
  stick: find('#stick'),
  knob: find('#knob'),
  fire: find('#fire'),
  second: find('#second'),
  other: find('#other'),
  map: mapButton,
  options: find('#open-menu'),
  status: find('#log ol'),
  onMenu(isOpen) {
    find('main').classList.toggle('waiting', isOpen);
    mapButton.disabled = isOpen;
  },
  onMap: (isOpen) => mapButton.setAttribute('aria-pressed', String(isOpen)),
  onLog: (isShown) => find('#log').classList.toggle('shown', isShown),
});
void machine.power(true);

addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !event.repeat && machine.menu()) event.preventDefault();
});
