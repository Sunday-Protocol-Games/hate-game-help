// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// Everything that anybody says, apart from the signs, which are in content/levels/.

/** At the top of the screen, when something happens. */
export const notices = {
  quiet: 'IT IS EIGHT MINUTES TO EIGHT. NOBODY IS BOOKED UNTIL NOON.',
  kicked: 'HE HAS KICKED DOWN THE GATE. IT WAS OPEN.',
  daleDown: 'DALE IS DOWN. HE IS PAID BY THE JOB, SO HE WILL BE BACK UP.',
  daleComes: 'DALE: I GOT A WORK ORDER. IT SAYS "HELL. CLEAR OUT. 1 EA."',
  lights: "DALE: WHILE I'M IN HERE... WHO DID THESE LIGHTS?",
  wall: "DALE: WHILE I'M IN HERE... THIS WALL'S GOT TO GO.",
  daleDone: "DALE IS DOWN, AND THIS TIME HE ISN'T GETTING UP.",
  atLunch: 'HE IS AT LUNCH. NOTHING CAN BE DONE TO HIM NOW. GO THROUGH THE CLOSET.',
  lunch: "DALE: WHILE I'M IN HERE... THAT'S MY LUNCH.",
  after: 'THE REST OF HIS CREW ARE BEHIND THE CLOSET. SO IS THE ELEVATOR.',
  elevator: 'GOING DOWN.',
  arrived: 'THE WAITING ROOMS. CALL ALL FOUR NUMBERS, AND THE BRIDGE COMES UP.',
  called: 'NOW SERVING. A PIECE OF THE BRIDGE COMES UP, AND SOMEBODY HEARD.',
  allCalled: 'THE BRIDGE IS UP. SO IS EVERYBODY ELSE.',
  stopped: 'THE HARDCOVER STOPPED IT.',
  skipped: 'THE NEXT FLOOR, WITHOUT WAITING FOR THE ELEVATOR.',
  'got hardcover': 'THE HARDCOVER.',
  'got printer': 'THE BADGE PRINTER. IT HAS NEVER SPELLED ANYTHING RIGHT.',
  'got shredder': 'THE SHREDDER. A YEAR OF CONFIDENTIAL DOCUMENTS, ALL AT ONCE.',
  'got rope': 'THE QUEUE ROPE. NOBODY CUTS IN LINE. SECOND USE: ACROSS A DOOR.',
  'got tube': 'THE PNEUMATIC TUBE. URGENT MAIL. SECOND USE: IT WAITS FOR THE BELL.',
  'got extinguisher': 'THE EXTINGUISHER. FREEZE HIM, THEN USE THE CLIPBOARD.',
  'got buffer': 'THE FLOOR BUFFER. HOLD ON.',
  'got terms': 'THE TERMS AND CONDITIONS. NOBODY HAS EVER GOT TO THE END.',
  'got code': 'THE WHOLE CODE. IN CASE OF EVERYTHING.',
  'got paper': 'PAPER, FOR THE SHREDDER.',
  'got mail': 'MAIL. ALL OF IT URGENT.',
  'got foam': 'FOAM.',
  'got charge': 'A BATTERY, FOR THE BUFFER.',
  code: 'YOU HAVE ASKED FOR THE TAX CODE. PLEASE STAND BY.',
  index: 'AND THE INDEX.',
  turnedBack: 'RETURNED TO SENDER.',
  settled: 'SETTLED. THAT FELT GOOD.',
  sunk: 'NO SWIMMING.',
  scalded: 'YOU FELL IN THE LAKE. THERE IS A SIGN.',
  fellIn: 'THAT IS THE PIT. THE BRIDGE COMES UP WHEN NUMBERS ARE CALLED.',
  frozen: 'HE IS FROZEN. ONE KNOCK WILL DO IT.',
  supplies: 'EVERYTHING IN THE CLOSET. SOMEBODY WILL HAVE TO SIGN FOR IT.',
  'got labels': 'A ROLL OF LABELS.',
  'got coffee': 'COFFEE. YOU CAN DO THIS. YOU HAVE DONE THIS SINCE THE FALL.',
  empty: 'IT IS EMPTY. THERE IS ALWAYS THE CLIPBOARD.',
  bell: 'DING. EVERYBODY LOOKS AT THE DESK.',
  blind: "HE CAN'T SEE FOR BADGES.",
};

/** Said by the demon, when Heaven helps. */
export const appalled = [
  'OH, NO.',
  "THAT'S NOT NECESSARY.",
  'I JUST MOPPED.',
  'I HAD THAT.',
  'HE WAS ABOUT TO SIGN IN.',
  'PLEASE STOP HELPING.',
  'IS THAT A LADDER?',
];
export const bloodied = [
  "IT ISN'T EVEN HIS. HE'S HOLLOW.",
  'WHERE IS IT COMING FROM?',
  'THAT WAS A NEW CARPET.',
  "SIR. SIR, YOU'RE DRIPPING.",
  "HE SAYS HE'S FINE.",
];
export const served = [
  'HE IS DEAD. HE IS NOW IN THE WAITING ROOM.',
  'NOW SERVING NUMBER 2. HE DIED ONCE ALREADY TODAY.',
  'DEAD. PLEASE FILL IN THE FORM.',
  'THIS IS HELL, SIR. THIS IS WHERE YOU COME.',
  'HE IS DEAD, AND WOULD LIKE TO SPEAK TO SOMEBODY.',
  'DEAD. HE HAS TAKEN A NUMBER.',
];

/** What the printer makes of the name on the work order. */
export const badges = {
  dale: ['GAIL', 'KALE', 'VALE', 'DAVE', 'DOLE', 'BALE', 'DAIL', 'DALLAS'],
  hauler: ['VISTOR', 'GARRY', 'CARRY', 'LARRY', 'HARRY?'],
  nailer: ['KEN', 'KEVEN', 'CALVIN', 'KELVIN', 'NAIL'],
  apprentice: ['HAT'],
  foreman: ['BOSS?'],
  inspector: ['EYES'],
  welder: ['WELDON', 'MELTIN', 'BURT'],
};

export const names = {
  dale: 'Dale',
  hauler: 'a hauler',
  nailer: 'a nailer',
  apprentice: 'a flying hard hat',
  foreman: 'the foreman',
  inspector: 'an inspector',
  welder: 'a welder',
};
export const tools = {
  clipboard: 'Clipboard',
  printer: 'Badge printer',
  bell: 'Bell',
  mop: 'Mop',
  shredder: 'Shredder',
  rope: 'Queue rope',
  tube: 'Mail tube',
  extinguisher: 'Extinguisher',
  buffer: 'Floor buffer',
  terms: 'Terms',
  code: 'The Code',
};

/** What the second button does with each. Whatever isn't here has no second use. */
export const others = {
  clipboard: 'Hold it up',
  printer: 'Whole roll',
  shredder: 'Both hoppers',
  rope: 'Across a door',
  tube: 'Wait for the bell',
  extinguisher: 'Whole tank',
  buffer: 'Ride it',
};
export const bar = {
  serving: 'NOW SERVING',
  goDown: 'THE BRIDGE IS UP. TAKE THE ELEVATOR',
  beaten: 'DALE IS BEATEN, AND AT LUNCH',
  wayOn: 'THE WAY ON: THROUGH THE CLOSET, IN THE SOUTH WALL',
  patience: 'PATIENCE',
  labels: 'LABELS',
  paper: 'PAPER',
  mail: 'MAIL',
  foam: 'FOAM',
  charge: 'BATTERY',
  terms: 'TERMS',
  code: 'THE CODE',
  tools: 'TOOLS',
  served: 'SERVED',
  mess: 'MESS',
};

/** What the visitor log writes down. */
export const log = {
  start:
    'You are at the front desk of Hell, facing the gate. The waiting area is to the west, and the back office is through the door in the southeast. It is quiet.',
  kicked:
    'A crash. Somebody has kicked in the gate. Two of a crew are coming in, and Dale is behind them.',
  daleComes: 'Dale is coming in. He says that he has a work order.',
  lights:
    'Dale gets up, and does something to the lights. The lobby is darker. More of his crew come in.',
  wall: 'Dale gets up, and knocks a hole in the lobby’s south wall. There is a closet behind it, with coffee. More of his crew come in.',
  lunch: 'Dale is beaten. He sits down where he is, and has his lunch.',
  atLunch: 'Dale is at lunch, and nothing can be done to him. The way on is through the closet.',
  'got printer': 'You have the badge printer, and sixty labels.',
  'got labels': 'Labels. Forty more.',
  'got coffee': 'Coffee. You feel more patient.',
  empty: 'It’s empty, and you have the clipboard.',
  after:
    'The rest of Dale’s crew are farther in: through the hole in the lobby’s south wall, and the closet behind it. The elevator is past them.',
  elevator: 'You are in the elevator, and it is going down.',
  arrived:
    'The waiting rooms. A round hall goes around a pit of fire, and the elevator is on an island in the middle. There are four rooms. Walk up to the sign at the back of each to call its number, and a piece of the bridge comes up.',
  called: 'The number changes. A piece of the bridge comes up, and somebody has heard it.',
  allCalled:
    'That was the last number. The bridge is up, and so is everybody else. The elevator is in the middle.',
  stopped: 'The hardcover stops it.',
  skipped: 'The next floor.',
  'got hardcover': 'You have the hardcover. It stops one thing, whatever it is.',
  'got shredder': 'You have the shredder. It’s for whoever is close.',
  'got rope':
    'You have the queue rope. It brings somebody small to you, and you to a brass post. Its second use is to stretch it across a door.',
  'got tube': 'You have the pneumatic tube. It sends mail that explodes.',
  'got extinguisher':
    'You have the extinguisher. It freezes whoever is close, and one knock with the clipboard does the rest.',
  'got buffer': 'You have the floor buffer.',
  'got terms': 'You have the Terms and Conditions. They go off once, down the whole room.',
  'got code': 'You have the whole of the Tax Code, for once.',
  'got paper': 'Paper, for the shredder.',
  'got mail': 'Mail.',
  'got foam': 'Foam, for the extinguisher.',
  'got charge': 'A battery, for the buffer.',
  turnedBack: 'You turn it back with the clipboard.',
  scalded: 'You have fallen in the lake of fire, and are back where you were.',
  fellIn:
    'You have fallen in the pit, and are back where you were. The bridge isn’t up yet, or you missed it.',
  code: 'You have sent for the whole of the Tax Code. It is very quiet.',
  index: 'The index lands. Nobody else on this floor is standing.',
  supplies: 'You have everything in the supply closet.',
  bell: 'Ding. Everybody looks at the desk.',
  break: 'Your patience is gone. The sign is up: back in five minutes.',
};
