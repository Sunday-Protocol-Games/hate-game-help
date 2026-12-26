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
  lunch: "DALE: WHILE I'M IN HERE... THAT'S MY LUNCH.",
  'got printer': 'THE BADGE PRINTER. IT HAS NEVER SPELLED ANYTHING RIGHT.',
  'got labels': 'A ROLL OF LABELS.',
  'got coffee': 'COFFEE. YOU CAN DO THIS. YOU HAVE DONE THIS SINCE THE FALL.',
  empty: 'OUT OF LABELS. THERE IS ALWAYS THE CLIPBOARD.',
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
};

export const names = { dale: 'Dale', hauler: 'a hauler', nailer: 'a man with a nail gun' };
export const tools = {
  clipboard: 'Clipboard',
  printer: 'Badge printer',
  bell: 'Bell',
  mop: 'Mop',
};
export const bar = {
  patience: 'PATIENCE',
  labels: 'LABELS',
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
  lunch: 'Dale sits down where he is. It is his lunch.',
  'got printer': 'You have the badge printer, and sixty labels.',
  'got labels': 'Labels. Forty more.',
  'got coffee': 'Coffee. You feel more patient.',
  empty: 'You are out of labels, and have the clipboard.',
  bell: 'Ding. Everybody looks at the desk.',
  break: 'Your patience is gone. The sign is up: back in five minutes.',
};
