// state.js — one mutable game state, item catalogue (hand-drawn SVG icons),
// scoring, and the escape-progress / objective readout for the sidebar.

const svg = (inner) =>
  `<svg viewBox="0 0 40 40" aria-hidden="true">${inner}</svg>`;

const keyIcon = (bow, shaft) => svg(
  `<circle cx="13" cy="13" r="7.5" fill="none" stroke="${bow}" stroke-width="3.4"/>
   <line x1="18" y1="18" x2="33" y2="33" stroke="${shaft}" stroke-width="3.6" stroke-linecap="round"/>
   <line x1="27" y1="27" x2="32" y2="22" stroke="${shaft}" stroke-width="3.2" stroke-linecap="round"/>
   <line x1="31" y1="31" x2="36" y2="26" stroke="${shaft}" stroke-width="3.2" stroke-linecap="round"/>`);

export const ITEMS = {
  spoon: {
    icon: svg(`<ellipse cx="13" cy="11" rx="7" ry="9" transform="rotate(-38 13 11)" fill="#dfe6ec" stroke="#8a929b" stroke-width="1.6"/>
      <line x1="18" y1="17" x2="33" y2="33" stroke="#c8ccd2" stroke-width="3.6" stroke-linecap="round"/>`),
    name: 'Tea spoon', blurb: 'A bent silver tea spoon from the toolbox. Good for digging, stirring, escaping.',
  },
  brassKey: {
    icon: keyIcon('#ffd97a', '#d9a441'),
    name: 'Brass key', blurb: 'Small, warm from the soil. It smells faintly of fern.',
  },
  ledger: {
    icon: svg(`<path d="M20 9 C15 5 8 5 5 7 V31 C8 29 15 29 20 33 C25 29 32 29 35 31 V7 C32 5 25 5 20 9 Z"
      fill="#e9d5a8" stroke="#8a5f16" stroke-width="2"/>
      <line x1="20" y1="9" x2="20" y2="33" stroke="#8a5f16" stroke-width="2"/>
      <path d="M9 13 h7 M9 18 h7 M9 23 h5 M24 13 h7 M24 18 h7 M24 23 h5" stroke="#7a5a28" stroke-width="2"/>`),
    name: 'Ledger', blurb: 'The clockmaker\u2019s day-book. The last page is written in a hurry.',
  },
  windingKey: {
    icon: svg(`<path d="M20 20 C10 8 3 12 5 19 C7 26 15 25 20 20 C25 25 33 26 35 19 C37 12 30 8 20 20 Z"
      fill="none" stroke="#ffd97a" stroke-width="3.2"/>
      <line x1="20" y1="20" x2="20" y2="34" stroke="#d9a441" stroke-width="4" stroke-linecap="round"/>
      <rect x="16.5" y="31" width="7" height="5" fill="#8a5f16"/>`),
    name: 'Winding key', blurb: 'A butterfly winding key, heavy as a promise.',
  },
  brassGear: {
    icon: svg(`<g fill="#d9a441" stroke="#6b4a1e" stroke-width="1.4">
      ${[0, 40, 80, 120, 160, 200, 240, 280, 320].map((a) =>
        `<rect x="17.4" y="2.5" width="5.2" height="8" rx="1.6" transform="rotate(${a} 20 20)"/>`).join('')}
      </g><circle cx="20" cy="20" r="12.5" fill="#c9962e" stroke="#6b4a1e" stroke-width="1.6"/>
      <circle cx="20" cy="20" r="5.4" fill="#241708" stroke="#8a5f16" stroke-width="1.6"/>`),
    name: 'Brass gear', blurb: 'Nine teeth, one chipped. It belongs in a mechanism, not a drawer.',
  },
  ironKey: {
    icon: keyIcon('#c8ccd2', '#9aa2ab'),
    name: 'Iron key', blurb: 'Cold iron, cut for the top lock of the oak door.',
  },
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

/** Milestones along the escape chain, for the progress bar. */
const MILESTONES = [
  (s) => s.flags.toolboxOpen,
  (s) => s.flags.dugFern,
  (s) => s.flags.cabinetOpen,
  (s) => s.flags.safeOpen,
  (s) => s.flags.clockSet,
  (s) => s.locks.iron,
  (s) => s.locks.rings,
  (s) => s.locks.gear,
];

export function progress() {
  const done = MILESTONES.filter((m) => m(state)).length;
  return Math.round((done / MILESTONES.length) * 100);
}

/** The current frontier, phrased as an objective (never the answer). */
export function objective() {
  const f = state.flags;
  if (state.won) return 'Dawn. You are out.';
  if (!f.toolboxOpen) return 'Search the workshop — the <b>workbench</b> looks well used.';
  if (!f.dugFern) return 'Something glints in the <b>fern\u2019s soil</b>. Dig.';
  if (!f.cabinetOpen) return 'A small brass key wants the <b>cabinet\u2019s</b> small brass lock.';
  if (!f.safeOpen) return 'The ledger and the stopped clocks agree: open the <b>safe</b>.';
  if (!f.clockSet) return 'Wind the <b>grandfather clock</b> back to opening time.';
  if (locksOpen() < 3) return `Undo the oak door\u2019s locks — <b>${locksOpen()} of 3</b> open.`;
  return 'Every lock is open. Push the door.';
}
