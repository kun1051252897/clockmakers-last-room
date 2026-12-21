// shots.js — deterministic screenshot states (?shot=cover|play|puzzle|end).
// Each preset is a real mid-game state rendered by the same code players use,
// with the timer frozen and animations stilled so captures are reproducible.
import { state, give } from './state.js';
import { NOTES } from './clues.js';
import { addNote } from './inventory.js';

export function shotMode() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  return ['cover', 'play', 'puzzle', 'end'].includes(shot) ? shot : null;
}

/** Mid-game: spoon used, brass key found, ledger read, safe still shut. */
function midGame() {
  state.started = true;
  state.seconds = 277;
  give('spoon'); give('brassKey'); give('ledger');
  state.flags.toolboxOpen = true;
  state.flags.dugFern = true;
  state.flags.cabinetOpen = true;
  state.flags.ledgerRead = true;
  state.flags.paintingSeen = true;
  addNote(NOTES.spoon);
  addNote(NOTES.fern);
  addNote(NOTES.clocks);
  addNote(NOTES.ledgerSafe);
  addNote(NOTES.painting);
}

/** Late game: safe open, clock wound, iron lock already turned. */
function lateGame() {
  midGame();
  state.seconds = 486;
  give('windingKey'); give('brassGear'); // iron key already spent on Lock I
  state.flags.safeOpen = true;
  state.flags.clockWound = true;
  state.flags.clockSet = true;
  state.locks.iron = true;
  state.rings = ['☾', '⚙', '☀'];
  addNote(NOTES.safe);
  addNote(NOTES.ledgerClock);
  addNote(NOTES.compartment);
}

export function applyShot(shot, ui) {
  document.body.classList.add('shot');
  if (shot === 'cover') {
    midGame();
    ui.say('The ledger and the stopped clocks agree: the safe keeps the hour 11:47.');
    ui.refresh();
  } else if (shot === 'play') {
    midGame();
    state.keypad = '11';
    ui.refresh();
    ui.openKeypad();
    ui.say('Four figures, no colon — the hour every clock stopped.');
  } else if (shot === 'puzzle') {
    lateGame();
    ui.refresh();
    ui.openDoor();
    ui.say('Lock I is open. Turn the rings as the painting shows: ☾ ⚙ ★.');
  } else if (shot === 'end') {
    lateGame();
    state.seconds = 402;
    state.hintsUsed = 1;
    state.locks.rings = true;
    state.locks.gear = true;
    state.rings = ['☾', '⚙', '★'];
    ui.refresh();
    ui.win();
  }
}
