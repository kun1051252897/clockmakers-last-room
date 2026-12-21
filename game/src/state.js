// state.js — one mutable game state, plus the item catalogue and scoring.

export const ITEMS = {
  spoon: { icon: '🥄', name: 'Tea spoon', blurb: 'A bent silver tea spoon from the toolbox. Good for digging, stirring, escaping.' },
  brassKey: { icon: '🗝️', name: 'Brass key', blurb: 'Small, warm from the soil. It smells faintly of fern.' },
  ledger: { icon: '📖', name: 'Ledger', blurb: 'The clockmaker\u2019s day-book. The last page is written in a hurry.' },
  windingKey: { icon: '🔑', name: 'Winding key', blurb: 'A butterfly winding key, heavy as a promise.' },
  brassGear: { icon: '⚙️', name: 'Brass gear', blurb: 'Nine teeth, one chipped. It belongs in a mechanism, not a drawer.' },
  ironKey: { icon: '🗝️', name: 'Iron key', blurb: 'Cold iron, cut for the top lock of the oak door.' },
};

export function freshState() {
  return {
    started: false,
    won: false,
    seconds: 0,
    hintsUsed: 0,
    hintTier: 0,
    selected: null,
    inventory: [],
    notes: [],
    flags: {
      toolboxOpen: false, dugFern: false, cabinetOpen: false, ledgerRead: false,
      paintingSeen: false, safeOpen: false, clockWound: false, clockSet: false,
    },
    locks: { iron: false, rings: false, gear: false },
    rings: ['☀', '☀', '☀'],
    keypad: '',
    dial: { hour: 11, minute: 47 },
  };
}

export const state = freshState();

export function resetState() {
  Object.assign(state, freshState());
}

export function has(itemId) { return state.inventory.includes(itemId); }

export function give(itemId) {
  if (!has(itemId)) state.inventory.push(itemId);
}

export function take(itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selected === itemId) state.selected = null;
}

/** Score: 1200 to start, a point a second, 60 a hint, never below 50. */
export function score() {
  return Math.max(50, 1200 - state.seconds - state.hintsUsed * 60);
}

export function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

export function locksOpen() {
  return [state.locks.iron, state.locks.rings, state.locks.gear].filter(Boolean).length;
}
