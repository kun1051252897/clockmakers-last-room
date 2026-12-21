// clues.js — the puzzle chain in words: notebook entries and graded hints.
// Every answer is discoverable inside the room; nothing needs guessing.
//   spoon (toolbox) -> dig the fern -> brass key -> cabinet -> ledger
//   ledger + stopped clocks (11:47) -> safe keypad 1147
//   safe -> winding key + brass gear; ledger -> wind grandfather to 6:05
//   grandfather compartment -> iron key
//   door: iron key (I) + painted symbols ☾ ⚙ ★ (II) + brass gear (III)

export const SAFE_CODE = '1147';
export const DIAL_TARGET = { hour: 6, minute: 5 };
export const RING_ANSWER = ['☾', '⚙', '★'];
export const RING_SYMBOLS = ['☀', '☾', '⚙', '★', '♞', '⚓'];

export const NOTES = {
  spoon: '<b>Toolbox:</b> a bent tea spoon. “For the fern,” says the tag.',
  fern: '<b>Fern:</b> something brass glinted in the soil. A key, buried like a seed.',
  ledgerSafe: '<b>Ledger, last page:</b> “Safe keeps the hour we stopped. Four figures, no colon.”',
  clocks: '<b>Wall clocks:</b> every one stopped at <b>11:47</b>. Even the grandfather.',
  painting: '<b>Painting:</b> ☾ moon, ⚙ gear, ★ star — “as painted, so turned.”',
  ledgerClock: '<b>Ledger:</b> “Wind grandfather back to when the shop first opened: <b>6:05</b>.”',
  safe: '<b>Safe:</b> a winding key and a nine-toothed brass gear, wrapped in velvet.',
  compartment: '<b>Grandfather clock:</b> the chime opened a drawer — an iron key inside.',
};

/** Next-step hints, vaguest first within each stage. The stage is derived
 *  from progress so a hint always points at the current frontier. */
export function currentHint(s) {
  const f = s.flags;
  if (!f.toolboxOpen) return ['Search the room. The workbench looks well used.', 'The red toolbox on the bench is not locked.', 'Open the toolbox and take the tea spoon.'];
  if (!f.dugFern) return ['The spoon\u2019s tag mentions the fern.', 'Soil hides things. Dig where the fern grows.', 'Select the spoon, then click the fern.'];
  if (!f.cabinetOpen) return ['A small brass key wants a small brass lock.', 'The cabinet under the bench has a keyhole.', 'Select the brass key, then click the cabinet.'];
  if (!f.safeOpen) return ['The ledger and the clocks agree on a number.', '“The hour we stopped” — look at any clock face.', 'The clocks stopped at 11:47, so the safe code is 1147.'];
  if (!f.clockSet) return ['The winding key fits the grandfather clock.', 'The ledger names the hour the shop first opened.', 'Wind the grandfather clock and set its hands to 6:05.'];
  if (!s.locks.iron || !s.locks.rings || !s.locks.gear) {
    return ['The oak door has three locks, and you hold three answers.',
      'Iron for lock I, the painting for lock II, the gear for lock III.',
      'Use the iron key, turn the rings to ☾ ⚙ ★, then fit the brass gear.'];
  }
  return ['Every lock is open. The door is only a door now.', 'Push.', 'Click the oak door and walk into the dawn.'];
}
