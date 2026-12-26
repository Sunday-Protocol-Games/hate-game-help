// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

/** The hand that points at things, 44 by 24. Its claws are filed. */
export function pointer(art) {
  art.path('M1 5H12V21H1Z', '#c9b88e', '#4a3a20', 1.4);
  for (const y of [9, 13, 17]) art.line(`M2.5 ${y}H10.5`, '#a08c5e', 1);
  art.path('M12 6Q17 2 23 5H37Q40 8 37 11H27V19Q24 23 18 22L12 20Z', '#c8473a', '#2c0b0c', 1.5);
  art.path('M36 5.4L43 8L36 10.6Z', '#2a1c26', '#2c0b0c', 0.8);
  art.line('M26 14.6H19M25.4 18H19', '#7a1f1c', 1.2);
  art.path('M17 6Q21 1 25 2Q28 4 24 7L20 10Z', '#d9604c', '#2c0b0c', 1.2);
}
