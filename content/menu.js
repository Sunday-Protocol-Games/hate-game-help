// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// Every page of the menu. An item is [what it does, what it says, the small print]: see
// src/menu/index.js, where the first of the three is looked up.

export const pages = {
  main: {
    items: [
      [
        'back',
        'Back to the desk',
        'They are exactly where you left them. They would not hear of moving.',
      ],
      ['carry', 'Carry on', 'Everything you had is where you put it down, by the door of'],
      ['begin', 'Open the desk', 'It is eight minutes to eight. Nobody is booked until noon.'],
      ['options', 'Options', 'How visitors are received, and reasonable accommodations.'],
      ['how', 'How to do this', 'The whole of your training.'],
      ['home', 'Go home', 'Your shift ends at five.'],
    ],
  },
  episodes: {
    title: 'Which episode?',
    items: [
      [
        'lobby',
        '1. Between eight and noon',
        'The desk, the waiting rooms and the mail room. Start here.',
      ],
      ['mars', '2. The Mars office', 'The rent was low. Nobody has ever come in.'],
      ['archives', '3. No form for going home', 'Up through your own building, with angels in it.'],
    ],
  },
  busy: {
    title: 'How busy is it?',
    items: [
      ['quiet', 'A quiet morning', 'They come in twos, and wait their turn. Start here.'],
      ['monday', 'A Monday', 'Nobody has slept, and everybody has a question.'],
      ['april', 'The 14th of April', 'It is due tomorrow. All of it.'],
    ],
  },
  options: {
    title: 'Options',
    items: [
      [
        'interference',
        'Angelic interference',
        'The same game, and Heaven is helping. It’s a great deal.',
      ],
      ['runs', 'Always run', 'Hold Shift to walk, for once.'],
      [
        'tilts',
        'Look up and down',
        'With the mouse, or Page Up and Page Down. Off, it only turns you.',
      ],
      ['helpful', 'Helpful aim', 'The badges find their own way.'],
      ['harmless', 'Nobody hits back', 'They only stand too close.'],
      ['log', 'Visitor log', 'What’s happening, in words. A screen reader gets it either way.'],
      ['sound', 'Sound', 'All of it, music too.'],
      [
        'music',
        'Music',
        'The lobby music is a legal requirement. The other music is a response to it.',
      ],
      [
        'bloody',
        'Bloody mode',
        'Staff notice: we did not add this one. It was here on Monday. It doesn’t come off.',
      ],
    ],
  },
  how: { title: 'How to do this' },
  // The first of three advertisements, and the only one that asks for anything. It's a joke about the
  // games that gave one episode of three away. All three of these are free, and it has to say so.
  order: {
    title: 'Order now!!!',
    text: [
      'YOU’VE JUST PLAYED THE FREE EPISODE!!! Would you like TWO MORE? With MARS? With an ARMORY? With SEVERAL KINDS OF ANGEL??? Then have your credit card ready, because...',
      '...they’re free as well. They’re the next thing on the menu. We’ve been asked to fill the whole screen, and there’s a good deal of it left.',
      'So: there’s a book. It’s called Humans & Tax Evasion, it’s a tabletop roleplaying game in which demons play humans, and this game takes place in one chapter of it. You’ll find it at humansandtaxevasion.com. Operators are standing by. They’ve been told that they may sit.',
    ],
    items: [['next', 'The free one, please', 'Both of the other two. Mars is first.']],
  },
  credits: {
    title: 'Who did this',
    text: [
      'Published by MINE, Malebolge Interactive Entertainment. Developed by Good With Computers. Paid for, in theory, by IOU, Infernal Obligations Unlimited. None of those exist.',
      'H.E.L.P. is a Humans & Tax Evasion Adventure by David Singer and Sunday Protocol Games, who do. AI tools were used in making it.',
      'The desk: you. The contractor: Dale. The seamstress: she went home at five, as anybody should. No visitor was turned away. Copyright 2027 Sunday Protocol Games.',
      'For mature audiences, 18 and up.* *There is nothing in here that would harm a 13-year-old. They just have not suffered enough to enjoy it.',
    ],
    items: [['begin', 'Another morning', 'It is always eight minutes to eight.']],
  },
  end: {
    items: [
      ['begin', 'Another morning', 'It is always eight minutes to eight.'],
      ['options', 'Options', 'Perhaps it was the lighting.'],
    ],
  },
};

/** What "Open the desk" is called when it's open already. */
export const startOver = 'Start the day over';

/** Heaven's, not ours. It's stuck on. */
export const sticker = 'We noticed yours was missing!! You’re welcome. — Heaven';

/** With whatever is under the thumb or the fingers. */
/** `glass` is for a console, whose buttons are only outlines. The third of each is a button that it may not have. */
export const how = {
  keys: [
    ['W A S D', 'Walk. The arrows walk and turn'],
    ['Shift', 'Run. In the lobby, if you must'],
    ['Mouse', 'Look, and use the tool. Click the picture first'],
    ['Space', 'Hop'],
    ['Enter', 'Use the tool, without a mouse'],
    ['F', 'Its second use. Or the other mouse button'],
    ['E', 'Rubber stamp. Shoves him back, and shatters him if he’s frozen'],
    ['1 to 0, Q', 'Another tool. Or the wheel'],
    ['B', 'Ring the bell. They all look'],
    ['T', 'Turn to the nearest person'],
    ['G', 'Turn to the way on'],
    ['M', 'The map, as far as you’ve seen. Again for all of it'],
    ['L', 'Write down who is here'],
    ['Escape', 'This menu'],
  ],
  thumbs: [
    ['Stick', 'Walk and turn. Push it to the edge to run'],
    ['Red button', 'Use the tool'],
    ['Orange button', 'Its second use. If he’s frozen, it shatters him'],
    ['Yellow button', 'Another tool'],
    ['Map', 'As far as you’ve seen. Again for all of it'],
    ['Menu', 'This menu'],
  ],
  glass: [
    ['Stick', 'Walk and turn. Push it to the edge to run'],
    ['Your tool', 'The button with its name on it uses it'],
    ['Next tool', 'Another tool'],
    ['The third', 'Its second use. If he’s frozen, it shatters him', 'other'],
    ['Map', 'As far as you’ve seen. Again for all of it', 'map'],
    ['Options', 'This menu', 'options'],
  ],
};

/** For whoever asks to go home. It never works, and there's always a reason. */
export const refusals = [
  'There is no form for that.',
  'Your relief is running late. They were due in 1974.',
  'Who would watch the desk?',
  'You live here.',
  'Request received. Requests are read on the day after never.',
  'You have 0 vacation days, and owe 2.',
];

/** What the page at the end of a floor says: a title, a few words, and what to do next, first. */
export const endings = {
  lobby: [
    'Dale is at lunch',
    'He left his work order on the desk: HELL. CLEAR OUT. REMOVE SIGN. 1 EA. You have worked here since the Fall, and you don’t know what sign he means. The rest of his crew went down to the waiting rooms.',
    [['next', 'Going down', 'You take everything with you. Nobody has signed for it.']],
  ],
  waiting: [
    'All numbers called',
    'Nobody in those rooms has ever been called before. Some of them cried. Dale has finished his lunch, and gone down to the mail room for a ladder. Whatever the sign is, it must be a high one.',
    [['next', 'Going down', 'The mail room. Mind the belts.']],
  ],
  feast: [
    'The Feast of the Extension',
    'Everybody who works here was at lunch the whole time. They were glad to see you, and nobody got up. Somebody has put the rest of the cake in a napkin for you.',
    [['next', 'Back to work', 'The mail room, by the ordinary way.']],
  ],
  mail: [
    'The ladder outside',
    'Dale was never the job. While you were seeing to him, his crew were outside on a ladder, over the gate, where the banner is. It says JUDGMENT DAY. It used to say JUDGMENT DAY (OBSERVED), and that one word is the only reason that there has been a Tuesday since. It’s on the back of the truck. Every clock in the building has stopped.',
    [
      ['next', 'After that truck', 'Its next stop is on the side of it: MARS.'],
      ['order', 'An important message', 'It has a border and everything.'],
    ],
  ],
  mars: [
    'Signed in',
    'You are the first three visitors that the Mars office has had. The truck is parked round the back, and it’s empty. Something is singing in the basement, which Hell doesn’t have here. Somebody has been subletting.',
    [['next', 'Down to the basement', 'Bring a light. Bring everything.']],
  ],
  sublet: [
    'It wasn’t doves',
    'Four crates: one of doves, one of brackets, one of hymnals marked LOUD, and one with only a packing slip. SWORDS, 400,000. SIGNED OUT FOR: THE BATTLE OF THE STEP. SIGNED IN: and then nothing. They were never sent back. They are through that door.',
    [['next', 'The armory', 'You could knock. It’s your building.']],
  ],
  armory: [
    'You have the word',
    '(OBSERVED). It’s velvet, it has both its brackets, and somebody has been using it as a cushion. Dale is sitting outside on the truck with the rest of his work order, which he has never read before. PAYMENT ON COMPLETION OF THE WORLD. He has read it four times. He asks you who, exactly, would be left to pay him.',
    [['next', 'Home', 'Dale is driving.']],
  ],
  archives: [
    'Needle, thread and thimble',
    'They were filed under N, T and Miscellaneous. You can hear singing through the ceiling, and it’s in tune, which has only happened once before. Dale says that he could have built those shelves for half.',
    [['next', 'Up to the lobby', 'Your lobby.']],
  ],
  again: [
    'Nobody at the desk',
    'It’s two minutes to noon. All of Heaven is on the step with four hundred thousand hymnals, and the banner over your gate says JUDGMENT DAY. An archangel is coming up the hill with a clipboard. You have worked here a long time, and you know a man who is looking for a box to check.',
    [['next', 'Out on the step', 'The door sticks. Push.']],
  ],
  step: [
    'Noon',
    'He read it, brackets and all. He turned it over, in case there was a back. Then he checked the box, and all of Heaven went home, because there was a form for it. The clocks have started. Dale has been given a plate of casserole. He sat down in the waiting area, looked at the clipboard for some time, and signed in.',
    [['credits', 'Who did this?', 'Names. Some of them are real.']],
  ],
  onBreak: [
    'Back in 5 minutes',
    'Your patience is gone. The sign is on the desk, and you’re out on the steps.',
    [['again', 'Back from break', 'This floor again, with what you came to it with.']],
  ],
};
