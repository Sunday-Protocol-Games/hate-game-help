# How it works

In 1993 a home computer couldn't draw a building in three dimensions, and there was a game in every office that seemed to.
It had stairs, windows, towers, and light that fell off into the dark. This is a guide to how that kind of picture is made,
one narrow strip at a time, and to the parts around it. Everything here is plain JavaScript that you can open and change.

If you have never done anything like this, start with [_Maximum Dentist_](https://github.com/Sunday-Protocol-Games), whose
building is a grid of squares. This one is the next step up: its rooms can be any shape and any height.

<p align="center"><img src="../art/pit.png" alt="A round hall with a pit of fire in it, and an elevator on an island in the middle, seen through an arch" width="720"></p>

## 1. A building made of corners

A room is a list of corners, a floor height and a ceiling height. This is the gate, from
[`content/levels/lobby.js`](../content/levels/lobby.js):

```js
{ name: 'the gate', corners: [[8.5, -5.3], [12.5, -5.3], [12.5, -5], [8.5, -5]], floor: 0, ceiling: 4.2 }
```

Nobody says where the walls are. [`src/world/plan.js`](../src/world/plan.js) works them out: it cuts every room's edge
wherever another room touches it, and then **an edge that belongs to two rooms is an opening, and an edge that belongs to one is
a wall.** That single rule makes doorways, windows, stairs, balconies and pits. A step is a room whose floor is a little higher.
A door is a very thin room whose ceiling comes down to its floor.

Try it: change a `floor` in a level by half a meter, and run the game.

## 2. One strip at a time

The picture is 480 strips wide. For each, [`src/picture/caster.js`](../src/picture/caster.js) sends a line out from the eye
until it meets an edge of the room that you're in.

- If it's a wall, draw it and stop.
- If it's an opening, draw the piece of wall above it (where the next ceiling is lower) and the piece below (where the next floor
  is higher), then **go through, and do the same again from the next room.**

Two numbers, `top` and `bottom`, say how much of the strip is still empty, and they only ever come closer together. When they
meet, that strip is finished, however much building there is behind it. That's why a huge floor costs no more than a small one.

How tall something looks is one division:

```js
const at = MIDDLE - ((ceiling - eye.z) * FOCUS) / far;
```

Twice as far away, half as tall. That's all of perspective.

**The sky** is a ceiling that isn't there. It's painted by direction and not by distance, so it never gets nearer. Two rooms that
are both under the sky have no wall between them up there, or the horizon would have a hole in it.

## 3. Light

[`src/picture/lighting.js`](../src/picture/lighting.js) covers the floor plan in small squares and asks of each lamp and each
square, "can you see each other?" It's slow, so it's done once, and again only when a wall comes down. After that, to light a
square of the picture is to look up one number and multiply.

## 4. Pictures without pictures

But for the logo and the icon, nothing in the game is an image file. The people, the walls and the coffee are functions that draw with
curves, in [`content/art/`](../content/art/). [`src/picture/squares.js`](../src/picture/squares.js) draws each one large, shrinks it to a
few dozen squares, and rounds its brightness to twenty shades. That is what makes it look like 1993.

<p align="center"><img src="../art/crew.png" alt="Twelve enemies in two rows, each with its name: a hauler with concrete blocks for fists, a nailer with saw blades for wings, a hard hat with wings, wheels full of eyes, a sheet of drywall with eyes, a sword with wings, and more" width="720"></p>

It takes a few hundredths of a second to paint somebody, and you'd see the game stop if that happened when he came through the door.
So `View` in [`src/picture/view.js`](../src/picture/view.js) paints the whole cast one at a time while you're still looking around.
We found out by measuring every frame, and not by guessing.

## 5. Finding the way

Everybody in the building knows how to get to you. [`src/world/ways.js`](../src/world/ways.js) lays a grid of half-meter squares over
the floor and _floods_ it from where you stand: your square is 0, its neighbors are 1, theirs are 2. To walk to you from anywhere is
to keep stepping to a smaller number. One flood does for everybody, which is why there can be thirty of them.

The same flood runs the other way for the `G` key, which turns you toward whatever there is to do next.

## 6. The map, and what you've seen

A few dozen times in each second, [`src/world/chart.js`](../src/world/chart.js) sends out rays just as the picture does, and
draws nothing. It only writes down which walls they met. The map (`M`) is those walls, from above, and a closed door hides whatever is
behind it for the same reason that it does in the picture: the ray stopped.

The rays are far enough apart to miss a pillar. So each time, they start a little to one side of where they last did, and in a second
they've been everywhere.

## 7. What an enemy is

Every enemy in [`src/game/worker.js`](../src/game/worker.js) is the same class, and each has a _mood_: `hunting`, `windup`,
`flinching`, `frozen`, `staggered`. What makes a hauler different from a choir is a row of numbers in
[`src/game/rules.js`](../src/game/rules.js):

```js
hauler: { patience: 11, speed: 3, far: 1.5, windup: 0.5, harm: 10 }
```

`windup` matters most. It's how long he takes to swing after you can see that he's going to. It's the difference between a hard game
and an unfair one.

## 8. The rules know nothing about the screen

`src/game/` never mentions a picture, a sound or a key. It says what has happened, as a list of events, sixty times a second, and
others see to the rest. That one decision pays for itself several times over:

- **Tests can play the game.** [`test/bots.js`](../test/bots.js) has one player who sees, one who only reads the log, and one who is
  clumsy. They finish every floor in a second or two, every time anything changes.
- **It can be played without the picture.** [`src/log/`](../src/log/) turns the same events into sentences for a screen reader.
- **The gore can't change the game.** Angelic Interference and Bloody Mode only listen to the events. A test plays both, and fails if
  anything comes out differently.

## 9. A band that isn't there

There are no sound files either. [`content/songs.js`](../content/songs.js) is written like this, sixteen steps to a bar, and `!`
means to let it ring:

```js
'E2 E2 E3! E2  E2 D3! E2 E2  C3! . A#2! .  B2! . C3! .';
```

[`src/sound/`](../src/sound/) plucks a string for each note by filling a short loop with noise and averaging it as it goes round,
which is an old trick, and sounds like steel. Then it does it twice, a little apart, one for each ear, and overloads the lot.

## 10. A screen that is shredded

When you go from one thing to the next, the old picture has been dealt with, so it goes through the office shredder. A web page can't take
a photograph of itself, so [`src/shred/photo.js`](../src/shred/photo.js) draws it again, from where the browser says that everything is.

[`src/shred/feed.js`](../src/shred/feed.js) knows only two things: how far up the machine is, and how much of the page has gone in. The
rest follows. A ribbon that's hanging in the window was, a moment ago, a piece of the page, and to know which piece you only have to
go back up:

```js
const row = slot - gone + down;
```

If a frame is late, the page doesn't wait: it goes by the clock, and skips. A picture may skip, and nobody minds. A sound can't, so
whatever has to match a sound goes by the time and never by counting frames.

The sound, in [`src/sound/shredding.js`](../src/sound/shredding.js), is made from the same numbers, so both last as long. Listen for the motor: it's
dragged down when the paper arrives, and races when it's gone. Leave that out, and it's only a buzz. The paper is noise, but a steady noise
sounds like rain. Paper snaps, so it's hundreds of small snaps in each second, and no two are as loud.

If your computer is set to show less motion, nothing is shredded, and the next thing is just there.

## 11. One game, two homes

The game runs on its own page, and it can also run on a console with other games, which gives it a canvas and a few buttons. Both use
the same [`src/machine/index.js`](../src/machine/index.js): switch it on, ask it to wait, and take it away. A game that is taken away has
to leave nothing behind, so every listener is given the same `AbortSignal`, and one `abort()` ends them all.

The menu is made of real buttons, so a screen reader can use it, but then a strange page's styles could reach them too. It lives in a
_shadow root_, which is a small page inside the page: styles don't get in, and don't get out.

## Make your own floor

1. Copy [`content/levels/feast.js`](../content/levels/feast.js), which is the smallest.
2. Add it to [`content/levels/index.js`](../content/levels/index.js), and name it as some other floor's `next`.
3. Give it an ending in [`content/menu.js`](../content/menu.js).
4. Run `npm test`. It says if two rooms overlap, if something can't be reached, if a sign has a letter that we can't draw, and if the
   bots couldn't finish it.

The floors that we wrote aren't licensed, and everything that reads them is: see [LICENSE.md](../LICENSE.md).
