// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { drawBar } from './bar.js';
import { VIEW_HEIGHT } from './caster.js';
import { drawMap } from './map.js';
import { HEIGHT, Pen, WIDTH } from './pen.js';
import { View } from './view.js';

const EDGE_FOR = 0.4;

/** Makes `canvas` the size of the picture, and returns a function that draws the game on it. */
export function createPicture(canvas) {
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext('2d', { alpha: false });
  const pen = new Pen();
  const view = new View(pen);

  return (game, mess, { calm, message, map = 'off', coming }) => {
    view.draw(game, mess, { calm, coming });
    if (map === 'off') view.drawAim(game.isOnSomebody);
    else drawMap(pen, game, map);
    drawEdge(pen, game);
    drawBar(pen, game, mess, message);
    context.putImageData(pen.image, 0, 0);
  };
}

/** An edge on the side that it came from. It fades, and never flashes. */
function drawEdge(pen, { bothered, time }) {
  if (!bothered || time - bothered.at > EDGE_FOR) return;
  const width = Math.round(14 * (1 - (time - bothered.at) / EDGE_FOR));
  if (bothered.side < 0.3) pen.box(0, 0, width, VIEW_HEIGHT, '#a5222c');
  if (bothered.side > -0.3) pen.box(WIDTH - width, 0, width, VIEW_HEIGHT, '#a5222c');
}
