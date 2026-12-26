#!/usr/bin/env python3
# Copyright 2027 Sunday Protocol Games
# SPDX-License-Identifier: Apache-2.0
"""Makes content/fonts/desk.woff2 out of the letters in src/picture/letters.js.

The game draws those letters itself. The page around it needs them as well, for its small print, and there
they have to stay words: to be read out, selected and made larger. So they are made into a font. Run this
only when a letter changes; the game doesn't need it. It needs fontTools and brotli:

    python3 tools/font.py
"""
import re
from pathlib import Path

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

ROOT = Path(__file__).resolve().parent.parent
BLOCK = 50  # units to half a block, so that a letter is 14 of these tall
EM = 20 * BLOCK
SAME = {"’": "'", "‘": "'", "“": '"', "”": '"', "—": "-", "–": "-"}


def read_letters():
    source = (ROOT / "src/picture/letters.js").read_text()
    table = source[source.index("const LETTERS") : source.index("};")]
    found = re.findall(r"""(?:'((?:\\.|[^'\\]))'|"(.)"|\b(\w)): '([0-9A-F]{14})'""", table)
    return {(a or b or c)[-1]: rows for a, b, c, rows in found}


def blocks(rows):
    grid = [int(rows[at : at + 2], 16) for at in range(0, 14, 2)]
    on = {(x, y) for y in range(7) for x in range(5) if grid[y] & (16 >> x)}
    left = min(x for x, _ in on)
    return {(x - left, y) for x, y in on}, max(x for x, _ in on) - left + 1


def twice_as_large(on):
    """The same rounding as in src/menu/lettering.js."""
    large = set()
    for y in range(-1, 8):
        for x in range(-1, 6):
            up, down = (x, y - 1) in on, (x, y + 1) in on
            left, right = (x - 1, y) in on, (x + 1, y) in on
            is_plain = up == down or left == right
            for off_x, off_y, fills in (
                (0, 0, left and up), (1, 0, up and right), (0, 1, down and left), (1, 1, right and down),
            ):
                if (x, y) in on or (fills and not is_plain):
                    large.add((x * 2 + off_x, y * 2 + off_y))
    return large


def draw(squares):
    pen = TTGlyphPen(None)
    for y in sorted({y for _, y in squares}):
        row = sorted(x for x, at in squares if at == y)
        while row:
            start = end = row.pop(0)
            while row and row[0] == end + 1:
                end = row.pop(0)
            box = (start * BLOCK, (13 - y) * BLOCK, (end + 1) * BLOCK, (14 - y) * BLOCK)
            pen.moveTo((box[0], box[1]))
            for point in ((box[0], box[3]), (box[2], box[3]), (box[2], box[1])):
                pen.lineTo(point)
            pen.closePath()
    return pen.glyph()


def main():
    letters = read_letters()
    glyphs = {".notdef": draw({(x, y) for x in range(8) for y in range(14)}), "space": draw(set())}
    widths, names = {".notdef": (10 * BLOCK, 0), "space": (7 * BLOCK, 0)}, {32: "space", 160: "space"}
    for letter, rows in letters.items():
        name = f"uni{ord(letter):04X}"
        on, wide = blocks(rows)
        glyphs[name] = draw(twice_as_large(on))
        widths[name] = ((wide * 2 + 2) * BLOCK, 0)
        for same in {letter, letter.lower(), *(k for k, v in SAME.items() if v == letter)}:
            names[ord(same)] = name
    font = FontBuilder(EM, isTTF=True)
    font.setupGlyphOrder(list(glyphs))
    font.setupCharacterMap(names)
    font.setupGlyf(glyphs)
    font.setupHorizontalMetrics(widths)
    font.setupHorizontalHeader(ascent=16 * BLOCK, descent=-4 * BLOCK)
    font.setupNameTable({"familyName": "Front Desk", "styleName": "Regular", "copyright": "Copyright 2027 Sunday Protocol Games"})
    font.setupOS2(sTypoAscender=16 * BLOCK, sTypoDescender=-4 * BLOCK, usWinAscent=16 * BLOCK, usWinDescent=4 * BLOCK)
    font.setupPost()
    font.font.flavor = "woff2"
    font.save(ROOT / "content/fonts/desk.woff2")
    print(f"{len(letters)} letters")


main()
