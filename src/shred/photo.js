// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

/**
 * A picture of `elements`, as they are now, in the place that `view` takes up: the game, and the menu if it's open. A page can't take a photograph of
 * itself, so this draws it again, from where the browser says that everything is. It knows about canvases,
 * pictures, plain backgrounds and words, and nothing else here can be seen.
 */
export function photograph(view, elements, scale) {
  const frame = view.getBoundingClientRect();
  const photo = document.createElement('canvas');
  photo.width = Math.max(1, Math.round(frame.width * scale));
  photo.height = Math.max(1, Math.round(frame.height * scale));
  const pen = photo.getContext('2d', { alpha: false });
  pen.scale(scale, scale);
  pen.translate(-frame.x, -frame.y);
  pen.imageSmoothingEnabled = false;
  pen.fillStyle = '#0a0610';
  pen.fillRect(frame.x, frame.y, frame.width, frame.height);

  for (const element of elements) {
    const box = element.getBoundingClientRect();
    if (box.width < 2 || box.height < 2) continue; // hidden, or only there for a screen reader
    if (element.matches('canvas, img')) pen.drawImage(element, box.x, box.y, box.width, box.height);
    else if (element.id === 'menu') darken(pen, box);
    else write(pen, element);
  }
  return photo;
}

/** What menu.css has behind the menu. */
function darken(pen, { x, y, width, height }) {
  pen.save();
  pen.translate(x + width * 0.5, y + height * 0.45);
  pen.scale(width * 0.707, height * 0.778);
  const shade = pen.createRadialGradient(0, 0, 0, 0, 0, 1);
  shade.addColorStop(0, '#0a0610b8');
  shade.addColorStop(1, '#0a0610ee');
  pen.fillStyle = shade;
  pen.fillRect(-1, -1, 2, 2);
  pen.restore();
}

/** The words that are directly in an element, one at a time, because only the browser knows where a line ends. */
function write(pen, element) {
  const range = document.createRange();
  for (const node of element.childNodes) {
    if (node.nodeType !== Node.TEXT_NODE || !node.data.trim()) continue;
    const { font, color } = getComputedStyle(element);
    Object.assign(pen, { font, fillStyle: color, textBaseline: 'middle' });
    for (const { 0: word, index } of node.data.matchAll(/\S+/g)) {
      range.setStart(node, index);
      range.setEnd(node, index + word.length);
      const { x, y, height } = range.getBoundingClientRect();
      pen.fillText(word, x, y + height / 2);
    }
  }
}
