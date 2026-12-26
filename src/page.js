// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { Machine } from './machine/index.js';
import { Menu } from './menu/index.js';

const find = (selector) => document.querySelector(selector);
const face = find('#face');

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
  { onPause: openMenu, onEnd: showEnd },
);

const menu = new Menu(find('#menu'), {
  begin(busy, byMouse) {
    machine.setOptions({ busy });
    machine.reset();
    play(byMouse);
  },
  next(byMouse) {
    machine.goDown();
    play(byMouse);
  },
  again(byMouse) {
    machine.tryAgain();
    play(byMouse);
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

function play(byMouse) {
  menu.isGoing = true;
  menu.close();
  machine.run();
  face.focus({ preventScroll: true });
  if (byMouse && matchMedia('(pointer: fine)').matches) machine.controls.takeMouse();
}

function openMenu() {
  machine.pause();
  if (!menu.isOpen) menu.open();
}

function showEnd({ isOnBreak, served, crewSize, coffees, complaints, time }, mess) {
  machine.pause();
  const minutes = `${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, '0')}`;
  const rows = [
    ['Served', `${served}/${crewSize}`],
    ['Bothered', complaints],
    ['Coffee', coffees],
    ['Time', minutes],
  ];
  if (mess.interference || mess.bloody) rows.push(['Mess', `${mess.percent}%`]);
  menu.showEnd({ ending: isOnBreak ? 'onBreak' : `floor${machine.floor + 1}`, rows });
}

find('#open-menu').addEventListener('click', openMenu);
menu.open();
