// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { pointer } from '../../content/art/pointer.js';
import { endings, how, pages, refusals, startOver, sticker } from '../../content/menu.js';
import { drawing, letter } from './lettering.js';

const LOGO = new URL('../../content/art/logo.png', import.meta.url).href;
/** The floor that each begins on: its `id`. */
const EPISODES = pages.episodes.items.map(([does]) => does);
const LEADS_TO = ['options', 'how', 'order', 'credits'];
const SWITCHES = [
  'interference',
  'runs',
  'tilts',
  'helpful',
  'harmless',
  'log',
  'sound',
  'music',
  'bloody',
];

/**
 * The menu, which stands in front of the game while it waits. `hooks` are what it can ask for:
 * `begin(busy, byMouse, episode)`, `back(byMouse)`, `change(name, isOn)`, `blip(name)`, and `saved()`, which
 * says what there is to carry on with.
 *
 * Every item is a button, so a mouse, a thumb, Tab and a screen reader all work as they do anywhere.
 * The arrows and the hand are for everybody who remembers menus like this one.
 */
export class Menu {
  #element;
  #hooks;
  #page = null;
  #current = null; // the item that the hand points at
  #left;
  #buttons;
  #hand = drawing(44, 24, pointer, 1);
  #settings = { sound: true, music: true, tilts: true };
  #refused = 0;
  #under = 'main'; // where a page goes back to
  isGoing = false; // whether there's a morning to go back to

  /** `buttons` are those that a thumb has, if the page isn't the game's own. */
  constructor(element, hooks, { hasLog, buttons }) {
    this.#element = element;
    this.#hooks = hooks;
    this.#left = hasLog ? [] : ['log'];
    this.#buttons = buttons;
    this.#hand.className = 'hand';
    element.addEventListener('keydown', (event) => {
      if (!this.#walk(event)) return;
      event.preventDefault();
      event.stopPropagation();
    });
    // A mouse only has to pass over an item, as the arrows do.
    element.addEventListener('pointermove', ({ target, pointerType }) => {
      const item = target.closest('.item');
      if (item && pointerType === 'mouse' && item !== element.getRootNode().activeElement)
        item.focus();
    });
    element.addEventListener('focusin', ({ target }) => this.#pointAt(target));
  }

  get isOpen() {
    return !this.#element.hidden;
  }

  close() {
    this.#element.hidden = true;
  }

  focus() {
    this.#current?.focus({ preventScroll: true });
  }

  /** `result` is only for the page at the end: see `showEnd`. */
  open(page = 'main', { on, result } = {}) {
    if (page === 'main' || page === 'end') this.#under = page;
    this.#page = page;
    const element = this.#element;
    element.hidden = false;
    element.dataset.page = page;
    element.replaceChildren(...this.#heading(page, result), ...this.#body(page, result));
    const items = this.#items();
    (items.find(({ dataset }) => dataset.does === on) ?? items[0]).focus({ preventScroll: true });
    element.scrollTop = 0;
  }

  /** `ending` is the name of one in content/menu.js, which also says what can be done next. */
  showEnd({ ending, rows }) {
    this.isGoing = false;
    this.#lastResult = { ending: endings[ending], rows };
    this.open('end');
  }
  #lastResult = null;

  #items() {
    return [...this.#element.querySelectorAll('.item')];
  }

  #heading(page) {
    const title = make('h2', { id: 'menu-title' });
    if (page === 'main') {
      title.append(
        make('img', { className: 'logo', src: LOGO, alt: 'H.E.L.P.', width: 336, height: 184 }),
      );
      return [
        title,
        make('p', { className: 'full', textContent: 'Hell’s Entrance and Lobby Personnel' }),
      ];
    }
    letter(title, page === 'end' ? this.#lastResult.ending[0] : pages[page].title, 'brass');
    return [title];
  }

  #body(page) {
    const list = make('ul');
    const first = page === 'end' ? (this.#lastResult.ending[2] ?? []) : [];
    const wanted = [...first, ...(pages[page].items ?? [])].filter(
      ([does]) =>
        !this.#left.includes(does) &&
        (does !== 'back' || this.isGoing) &&
        (does !== 'carry' || (!this.isGoing && this.#hooks.saved())),
    );
    for (const [does, says, hint] of wanted)
      list.append(this.#item(does, does === 'begin' && this.isGoing ? startOver : says, hint));
    if (page !== 'main' && page !== 'end') list.append(this.#item('up', 'Back', ''));
    this.#hint = make('p', { className: 'hint', id: 'menu-hint' });
    this.#hint.setAttribute('role', 'status');
    const before =
      { how: () => [listOfKeys(this.#buttons)], end: () => tally(this.#lastResult) }[page]?.() ??
      (pages[page].text ?? []).map((textContent) => make('p', { className: 'full', textContent }));
    return [...before, list, this.#hint];
  }
  #hint = null;

  #item(does, says, hint) {
    const row = make('li');
    const button = make('button', { type: 'button', className: 'item' });
    const name = make('span', { className: 'name' });
    button.dataset.does = does;
    button.dataset.hint = does === 'carry' ? `${hint} ${titled(this.#hooks.saved().name)}.` : hint;
    letter(name, says, does === 'bloody' ? 'blood' : 'fire');
    button.append(name);
    if (does === 'bloody') {
      button.classList.add('sticker');
      name.append(make('small', { textContent: sticker }));
    }
    if (SWITCHES.includes(does)) {
      button.setAttribute('role', 'switch');
      button.append(make('span', { className: 'value' }));
      this.#show(button);
    }
    button.addEventListener('click', (event) => this.#do(does, button, event.detail > 0));
    row.append(button);
    return row;
  }

  /** A switch says ON or OFF to the eye, and is checked or not to a screen reader. */
  #show(button) {
    const isOn = Boolean(this.#settings[button.dataset.does]);
    button.setAttribute('aria-checked', String(isOn));
    const value = button.querySelector('.value');
    value.setAttribute('aria-hidden', 'true');
    letter(
      value,
      isOn ? 'On' : 'Off',
      button.dataset.does === 'bloody' ? 'blood' : isOn ? 'brass' : 'fire',
    );
  }

  #pointAt(item) {
    if (!item.classList.contains('item')) return;
    this.#current = item;
    item.prepend(this.#hand);
    this.#hint.textContent = item.dataset.hint;
    this.#hooks.blip('move');
  }

  #do(does, button, byMouse) {
    this.#hooks.blip('choose');
    if (SWITCHES.includes(does)) {
      this.#settings[does] = !this.#settings[does];
      this.#show(button);
      this.#hooks.change(does, this.#settings[does]);
    } else if (does === 'begin') this.open('episodes');
    else if (EPISODES.includes(does)) {
      this.#episode = does;
      this.open('busy');
    } else if (LEADS_TO.includes(does)) this.open(does);
    else if (does === 'up') this.goUp();
    else if (does === 'home') this.#hint.textContent = refusals[this.#refused++ % refusals.length];
    else if (['back', 'next', 'again', 'carry'].includes(does)) this.#hooks[does](byMouse);
    else this.#hooks.begin(does, byMouse, this.#episode);
  }
  #episode = EPISODES[0];

  /** A page back, or back to the desk. False if this is as far back as it goes. */
  goUp() {
    if (this.#page === 'busy') this.open('episodes', { on: this.#episode });
    else if (this.#page !== this.#under) {
      const from = this.#page === 'episodes' ? 'begin' : this.#page;
      this.open(this.#under, { on: from });
    } else if (this.isGoing) this.#hooks.back(false);
    else return false;
    return true;
  }

  /** A key that was pressed somewhere else, such as a button of a controller. Says if it was for the menu. */
  hear(event) {
    if (this.#walk(event)) return true;
    if (event.key !== ' ' && event.key !== 'Enter') return false;
    this.#current?.click();
    return true;
  }

  #walk(event) {
    if (event.ctrlKey || event.metaKey || event.altKey) return false;
    const items = this.#items();
    const button = this.#current;
    const at = items.indexOf(button);
    const step = { ArrowDown: 1, ArrowUp: -1, KeyS: 1, KeyW: -1 }[event.code];
    if (step) items[(at + step + items.length) % items.length].focus();
    else if (event.code === 'ArrowLeft' || event.code === 'ArrowRight') {
      if (button?.getAttribute('role') !== 'switch') return false;
      const wants = event.code === 'ArrowRight';
      if ((button.getAttribute('aria-checked') === 'true') !== wants) button.click();
    } else if (event.code === 'Backspace') {
      if (!event.repeat) this.goUp();
    } else return false;
    return true;
  }
}

function listOfKeys(buttons) {
  const list = make('dl', { className: 'keys' });
  const isThumbs = matchMedia('(pointer: coarse)').matches;
  const keys = !isThumbs
    ? how.keys
    : buttons
      ? how.glass.filter(([, , needs]) => !needs || buttons[needs])
      : how.thumbs;
  for (const [key, does] of keys)
    list.append(make('dt', { textContent: key }), make('dd', { textContent: does }));
  return list;
}

function tally({ ending, rows }) {
  const list = make('dl', { className: 'tally' });
  for (const [name, value] of rows) {
    const [term, detail] = [make('dt'), make('dd')];
    letter(term, name);
    letter(detail, String(value), 'brass');
    list.append(term, detail);
  }
  return [make('p', { className: 'full', textContent: ending[1] }), list];
}

/** THE MAIL ROOM, as it would be in a sentence. */
function titled(name) {
  return name.toLowerCase().replace(/\bmars\b/, 'Mars');
}

function make(tag, properties = {}) {
  return Object.assign(document.createElement(tag), properties);
}
