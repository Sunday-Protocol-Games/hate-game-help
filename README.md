<p align="center">
  <img src="art/banner.jpg" alt="A rendering made to look like a photograph: the box of H.E.L.P., a Humans &amp; Tax Evasion adventure, stands on a wooden desk beside an old monitor that is showing the game's menu. On its cover, under the words Hell's Entrance and Lobby Personnel and a title whose rusty metal letters are partly filing cabinets, a giant in cracked green armor and a torn safety vest stands on a heap of office furniture, firing an enormous gun. His halo is on fire. Hundreds of screaming demons in shirts and ties climb at him with clipboards, and one of them has just pinned a name badge on him. It says GAIL." width="960">
  <br><sub>There is no box. The game is real, and it is free.</sub>
</p>

# H.E.L.P.

**A Humans & Tax Evasion Adventure**

Hell's Entrance and Lobby Personnel. A very serious man with a very large gun has come to storm the gates of Hell, and
you're the receptionist.

His name is Dale. He's a contractor, he was booked for between eight and noon, and it's eight minutes to eight. The gate was
open. He has kicked it down anyway, and brought a crew. Everybody else is at lunch.

So you do your job. You have a clipboard, a shredder, a floor buffer with somebody else's name on it, and, for emergencies, the
Terms and Conditions. Nobody in it is human, and nobody dies: whoever goes down gets a number, and takes a seat in the
waiting room. It's Hell. That's what happens.

There are three episodes and ten floors, with a branch office on Mars that has never had a visitor, a metal band, and a secret
lunch. Under Options, you can have Heaven take over the special effects. We're sorry about that in advance.

For mature audiences, 18 and up.\*<br>
<sub>\*There is nothing in here that would harm a 13-year-old. They just have not suffered enough to enjoy it.</sub>

It's one of the games of the tabletop roleplaying game
[Humans & Tax Evasion](https://humansandtaxevasion.com)™, in which demons play humans.

<p align="center">
  <img src="art/desk.png" alt="Behind the front desk of Hell, with a shredder in hand. An angel with concrete blocks for fists and one with saw blades for wings are on their way over. The sign on the wall says OUR MISSION: WARMTH" width="470">
  <img src="art/mail.png" alt="Dale, in green armor with a ring of fire over his helmet, stands between an angel in a safety vest and a walking sheet of drywall. A badge printer that says HELLO is pointed at him" width="470">
  <img src="art/mars.png" alt="The surface of Mars, under a dark red sky. Three contractors with wings come at a fire extinguisher that says FOR GUESTS" width="470">
  <img src="art/armory.png" alt="Heaven's armory: a cathedral with swords on every wall. The quartermaster, a filing cabinet with wings made of swords, is behind his counter. In front of it is a floor buffer with a gauge that says 5 HP" width="470">
</p>

## The visitors

<p align="center">
  <img src="art/crew.png" alt="Twelve enemies, each over its name: hauler, nailer, apprentice, inspector, welder, foreman, drywaller, sword, usher, chorister, quartermaster and Dale. Among them are a hard hat with wings, a set of golden wheels with one enormous eye, and an angel who is mostly a filing cabinet" width="940">
</p>

They're drawn by code, like everything else in the game. The [walkthrough](docs/walkthrough.txt) says what to do about each of
them. It has a map of every floor, too, and gives everything away.

## The manual

<p align="center">
  <img src="art/manual-war.jpg" alt="Two pages of the manual, The Book of the Desk: demons hold the burning gate of Hell with an overturned buffet table, and the whole host of Heaven comes down out of the mountains toward them in ranks" width="940">
  <img src="art/manual-pages.jpg" alt="Three more pages: a seamstress on a kitchen chair mends an enormous banner while an archangel watches; the clipboard and the rubber stamp; and two of the visitors, the welder and the foreman" width="940">
</p>

There's a [manual](manual/help-manual.pdf), as there used to be one in the box: sixty pages, with the whole story in it, what
every tool does, and a map across the middle. There's a [booklet](manual/help-manual-booklet.pdf) too, to print, fold and staple. When a game could hold
only a few words, the rest of its world was printed on paper, and you read it in the back of the car on the way home. Two parts of
this one are sealed until you've played that far.

## Run it

You need [Node.js](https://nodejs.org) 22 or later. There is nothing to install.

```shell
npm run dev      # in a browser, at http://localhost:4400/
npm test
npm run build    # writes dist/, which any web server can serve
```

Walk with W A S D, turn and look up and down with the mouse, hold Shift to run, hop with Space, and click. The other mouse button is each tool's second use, and `E` is the rubber stamp. M is the map. If you're
lost, hold G and W. The rest is under _How to do this_, in the menu. It plays by touch as well.

## Read it

The code is meant to be read. It's plain JavaScript with no game engine, no framework and no packages, and the comments say why
and not only what. If you've ever wondered how a computer in 1993 drew a building with stairs, windows and a lake in it,
[How it works](docs/how-it-works.md) explains it from the beginning: a wall is one division.

| If you want to know            | Read                                                                     |
| ------------------------------ | ------------------------------------------------------------------------ |
| How the building is drawn      | [`src/picture/caster.js`](src/picture/caster.js)                         |
| How a list of corners is a map | [`src/world/plan.js`](src/world/plan.js)                                 |
| How they all find you          | [`src/world/ways.js`](src/world/ways.js)                                 |
| How a map fills itself in      | [`src/world/chart.js`](src/world/chart.js)                               |
| How to shred a screen          | [`src/shred/window.js`](src/shred/window.js)                             |
| What makes a fight fair        | [`src/game/rules.js`](src/game/rules.js), which is mostly numbers        |
| How to play a guitar with math | [`src/sound/`](src/sound/)                                               |
| How to make pictures with code | [`content/art/`](content/art/)                                           |
| How to test a whole game       | [`test/bots.js`](test/bots.js), who finish every floor and complain less |

| Folder         | What's in it                                                                   |
| -------------- | ------------------------------------------------------------------------------ |
| `src/world/`   | The building: rooms that open into each other, and how to walk through it      |
| `src/game/`    | The rules, sixty ticks a second. They know nothing about a screen              |
| `src/mess/`    | What comes out of a contractor. It can't change how the game plays             |
| `src/log/`     | The visitor log: the game in words, for playing without the picture            |
| `src/shred/`   | What happens to the screen between one thing and the next                      |
| `src/picture/` | Draws it all, 480 squares by 270, with real lamps                              |
| `src/machine/` | The keys, the mouse, the stick, the loop, and the way to switch it all on      |
| `src/menu/`    | The menu, which is made of buttons, and its letters                            |
| `src/sound/`   | A sound card for the effects, and a metal band that records itself on the spot |
| `content/`     | The floors, the writing, the figures and the music                             |
| `manual/`      | The printed manual, to read or to fold                                         |
| `test/`        | Bots play it: one sees, one only has the log, and one is clumsy                |

## Make your own

Change one number first. In [`src/game/rules.js`](src/game/rules.js), give the hauler a `speed` of 9, and run it. Then
make a floor: [How it works](docs/how-it-works.md#make-your-own-floor) says how, and `npm test` tells you what you forgot.

## Playing it without the picture

The game can be played by ear, with a screen reader. The visitor log says who is near and in which direction, and T and G turn you
toward them, and toward whatever there is to do. One of the bots in the tests plays with nothing but the log, and it has to finish
every floor. No person who uses a screen reader has tried it yet, so if you do,
[tell us how it went](https://github.com/Sunday-Protocol-Games/.github/blob/main/SUPPORT.md).

## Privacy and security

The game has no accounts, no server and no trackers, and it sends nothing. Your options, and the floor that you're on, are kept in
your own browser.

Each change is tested. To report a problem, see the
[security policy](https://github.com/Sunday-Protocol-Games/.github/blob/main/SECURITY.md).

## License

The code is under the [Apache License 2.0](LICENSE-APACHE-2.0.txt). The writing, pictures, music, names and
characters are not licensed. [LICENSE.md](LICENSE.md) says which files are which.

AI tools helped to make the code and the pictures, under a human's direction.

---

<p align="center">
  <a href="https://humansandtaxevasion.com"><picture>
    <source media="(prefers-color-scheme: dark)" srcset="art/hte-initials-on-dark.svg">
    <img src="art/hte-initials-on-light.svg" alt="Humans &amp; Tax Evasion" height="90">
  </picture></a>
  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
  <a href="https://github.com/Sunday-Protocol-Games"><picture>
    <source media="(prefers-color-scheme: dark)" srcset="art/spg-full-light-ink.svg">
    <img src="art/spg-full-dark-ink.svg" alt="Sunday Protocol Games" height="90">
  </picture></a>
</p>

<p align="center"><sub>Sunday Protocol Games™ and Humans &amp; Tax Evasion™ are trademarks of their owner.</sub></p>
