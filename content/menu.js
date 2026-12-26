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
      ['begin', 'Open the desk', 'It is eight minutes to eight. Nobody is booked until noon.'],
      ['options', 'Options', 'How visitors are received, and reasonable accommodations.'],
      ['how', 'How to do this', 'The whole of your training.'],
      ['home', 'Go home', 'Your shift ends at five.'],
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
export const how = {
  keys: [
    ['W A S D', 'Walk. The arrows walk and turn'],
    ['Shift', 'Run. In the lobby, if you must'],
    ['Mouse', 'Turn, and use the tool. Click the picture first'],
    ['Space', 'Use the tool'],
    ['F', 'Its second use. Or the other mouse button'],
    ['1 to 0, Q', 'Another tool. Or the wheel'],
    ['B', 'Ring the bell. They all look'],
    ['T', 'Turn to the nearest person'],
    ['G', 'Turn to the way on'],
    ['L', 'Write down who is here'],
    ['Escape', 'This menu'],
  ],
  thumbs: [
    ['Stick', 'Walk and turn. Push it to the edge to run'],
    ['Red button', 'Use the tool'],
    ['Orange button', 'Its second use'],
    ['Yellow button', 'Another tool'],
    ['Menu', 'This menu'],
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
  floor1: [
    'Dale is at lunch',
    'He left his work order on the desk: HELL. CLEAR OUT. REMOVE SIGN. 1 EA. You have worked here since the Fall, and you don’t know what sign he means. The rest of his crew went down to the waiting rooms.',
    [['next', 'Going down', 'You take everything with you. Nobody has signed for it.']],
  ],
  floor2: [
    'All numbers called',
    'Nobody in those rooms has ever been called before. Some of them cried. The next floor is the mail room, and it isn’t built yet.',
  ],
  onBreak: [
    'Back in 5 minutes',
    'Your patience is gone. The sign is on the desk, and you’re out on the steps.',
    [['again', 'Back from break', 'This floor again, with what you came to it with.']],
  ],
};
