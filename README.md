# H.E.L.P.

**A Humans & Tax Evasion Adventure**

Hell's Entrance and Lobby Personnel. A very serious man with a very large gun has come to storm the gates of Hell, and
you're the receptionist.

**These are the first two floors of the first episode.** It isn't finished.

## Run it

You need [Node.js](https://nodejs.org) 22 or later. There is nothing to install.

```shell
npm run dev      # in a browser, at http://localhost:4400/
npm test
npm run build    # writes dist/, which any web server can serve
```

## Play it

W A S D to walk, Shift to run, the mouse to turn, a click or the space bar to use the tool. The other
mouse button, or F, is the tool's second use: every weapon has one but the last two. The wheel or the numbers change the tool,
and B rings the bell. The rest is under _How to do this_, in the menu.

## Read it

| Folder         | What's in it                                                                   |
| -------------- | ------------------------------------------------------------------------------ |
| `src/world/`   | The building: rooms that open into each other, and how to walk through it      |
| `src/game/`    | The rules, sixty ticks a second. They know nothing about a screen              |
| `src/mess/`    | What comes out of a contractor. It can't change how the game plays             |
| `src/log/`     | The visitor log: the game in words, for playing without the picture            |
| `src/picture/` | Draws it all, 480 squares by 270, with real lamps. `caster.js` is the new part |
| `src/machine/` | The keys, the mouse, the stick, and the loop                                   |
| `src/menu/`    | The menu, which is made of buttons, and its letters                            |
| `src/sound/`   | A sound card for the effects, and a metal band that records itself on the spot |
| `content/`     | The floors, the writing, the figures and the music                             |
| `test/`        | Bots play it: one sees, one only has the log, and one is clumsy                |
