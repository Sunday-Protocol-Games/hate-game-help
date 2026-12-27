// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { Machine } from './machine/index.js';
import { Menu } from './menu/index.js';
import { Shredder } from './shred/index.js';

const find = (selector) => document.querySelector(selector);
const face = find('#face');
const mapButton = find('#open-map');
const shredder = new Shredder(find('.view'));

const machine = new Machine(
  {
    screen: find('#screen'),
    stick: find('#stick'),
    knob: find('#knob'),
    fire: find('#fire'),
    second: find('#second'),
    other: find('#other'),
    log: find('#log ol'),
  },
  {
    onPause: openMenu,
    onEnd: (...result) => shredTo(() => showEnd(...result)),
    onMove: shredTo,
    onMap: (isOpen) => mapButton.setAttribute('aria-pressed', String(isOpen)),
    isHeld: () => shredder.isRunning,
  },
);

const menu = new Menu(find('#menu'), {
  begin(busy, byMouse, episode) {
    shredTo(() => {
      machine.setOptions({ busy });
      machine.reset(episode);
      play(byMouse);
    });
  },
  saved: () => machine.saved,
  carry(byMouse) {
    shredTo(() => {
      machine.carryOn();
      play(byMouse);
    });
  },
  next(byMouse) {
    shredTo(() => {
      machine.goDown();
      play(byMouse);
    });
  },
  again(byMouse) {
    shredTo(() => {
      machine.tryAgain();
      play(byMouse);
    });
  },
  back: play,
  change(name, isOn) {
    if (name === 'sound') machine.setSound(isOn);
    else if (name === 'music') machine.setMusic(isOn);
    else if (name === 'log') find('#log').classList.toggle('shown', isOn);
    else machine.setOptions({ [name]: isOn });
    machine.show();
  },
  blip: (name) => machine.blip(name),
});

/** From one thing to another. Going back to the desk, or to a page of the menu, only takes a moment. */
function shredTo(change) {
  const changeAndPaint = () => {
    change();
    machine.show();
  };
  shredder.over(changeAndPaint, () => machine.cue('shred'));
}

function play(byMouse) {
  mapButton.disabled = false;
  menu.isGoing = true;
  menu.close();
  machine.run();
  face.setAttribute('aria-label', `${machine.level.name}. Press L for what is around you.`);
  face.focus({ preventScroll: true });
  if (byMouse && matchMedia('(pointer: fine)').matches) machine.controls.takeMouse();
}

function openMenu() {
  shredder.stop();
  mapButton.disabled = true;
  machine.pause();
  if (!menu.isOpen) menu.open();
}

function showEnd({ isOnBreak, served, crewSize, coffees, complaints, time, player }, mess) {
  machine.pause();
  mapButton.disabled = true;
  const minutes = `${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, '0')}`;
  const rows = [
    ['Served', `${served}/${crewSize}`],
    ['Bothered', complaints],
    ['Coffee', coffees],
    ['Time', minutes],
  ];
  if (player.forms) rows.push(['Blank forms', player.forms]);
  if (mess.interference || mess.bloody) rows.push(['Mess', `${mess.percent}%`]);
  menu.showEnd({ ending: isOnBreak ? 'onBreak' : machine.level.id, rows });
}

find('#open-menu').addEventListener('click', openMenu);
mapButton.addEventListener('click', () => {
  machine.turnMap();
  face.focus({ preventScroll: true });
});
// Whoever was still using a tool when the floor ended would choose the first thing on the page.
addEventListener(
  'keydown',
  (event) => {
    if (
      !(shredder.isRunning || event.repeat) ||
      !menu.isOpen ||
      ![' ', 'Enter'].includes(event.key)
    )
      return;
    event.preventDefault();
    event.stopPropagation();
  },
  { capture: true },
);
menu.open();
