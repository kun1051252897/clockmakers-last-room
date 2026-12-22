// main.js — wires the room together: hotspots, puzzle logic, timer, hints,
// start/help/win screens, and keyboard play. The chain it enforces:
// spoon -> fern -> brass key -> cabinet ledger -> safe 1147 ->
// winding key + gear -> grandfather 6:05 -> iron key -> three door locks.
import { state, resetState, has, give, take, score, formatTime, locksOpen, ITEMS } from './state.js';
import { NOTES, SAFE_CODE, DIAL_TARGET, RING_ANSWER, currentHint } from './clues.js';
import { renderRoom } from './room-scene.js';
import { renderLocks, renderInventory, renderNotebook, renderObjective, addNote } from './inventory.js';
import { keypadPanel, dialPanel, doorPanel, readingPanel, pressKey } from './puzzles.js';
import { shotMode, applyShot } from './shots.js';
import { sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const els = {
  room: $('roomArt'), hotspots: $('hotspots'), overlay: $('overlay'),
  message: $('message'), toast: $('toast'), timer: $('timer'),
  score: $('score'), hintCount: $('hintCount'), locks: $('lockList'),
  inventory: $('inventory'), selected: $('selectedLine'), notebook: $('notebook'),
  objective: $('objective'), progressFill: $('progressFill'), progressLine: $('progressLine'), fx: $('fx'),
};

let openPanel = null; // 'keypad' | 'dial' | 'door' | 'reading' | 'start' | 'help' | 'win'
let toastTimer = 0;

function say(text) {
  els.message.textContent = text;
  els.message.classList.remove('msg-fresh');
  void els.message.offsetWidth;
  els.message.classList.add('msg-fresh');
}

/** Golden particle burst at a point in the room (percent coordinates). */
function burst(xPct, yPct, count = 26) {
  if (!els.fx || document.body.classList.contains('shot')) return;
  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.className = 'particle' + (i % 3 === 0 ? ' round' : '');
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
    const dist = 46 + Math.random() * 96;
    el.style.left = xPct + '%';
    el.style.top = yPct + '%';
    el.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
    el.style.setProperty('--dy', Math.sin(angle) * dist - 34 + 'px');
    el.style.setProperty('--rot', (Math.random() * 320 - 160) + 'deg');
    el.style.animationDelay = (Math.random() * 0.12) + 's';
    els.fx.appendChild(el);
    setTimeout(() => el.remove(), 1400);
  }
}

/* The grandfather clock ticks once wound — soft, alternating, alive. */
let tickTimer = 0;
let tickHigh = false;
function syncTicking() {
  const shouldTick = state.flags.clockWound && !state.won && state.started;
  if (shouldTick && !tickTimer) {
    tickTimer = setInterval(() => { tickHigh = !tickHigh; sfx.tick(tickHigh); }, 1000);
  } else if (!shouldTick && tickTimer) {
    clearInterval(tickTimer);
    tickTimer = 0;
  }
}

function toast(text) {
  els.toast.textContent = text;
  els.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove('show'), 2400);
}

function refresh() {
  els.room.innerHTML = renderRoom(state);
  renderLocks(els.locks);
  renderInventory(els.inventory, els.selected, selectItem);
  renderNotebook(els.notebook);
  renderObjective(els.objective, els.progressFill, els.progressLine);
  els.timer.textContent = formatTime(state.seconds);
  els.score.textContent = String(score());
  els.hintCount.textContent = String(state.hintsUsed);
  markDoneHotspots();
  syncTicking();
}

function selectItem(id) {
  state.selected = state.selected === id ? null : id;
  sfx.click();
  if (state.selected) say(`${ITEMS[id].name} — ${ITEMS[id].blurb}`);
  refresh();
}

/* ---------------- overlays ---------------- */

function showPanel(name, panel) {
  openPanel = name;
  els.overlay.hidden = false;
  els.overlay.innerHTML = panel.html;
  panel.bind(els.overlay, () => showPanel(name, rebuildPanel(name)));
}

function rebuildPanel(name) {
  if (name === 'keypad') return keypadPanel(onSafeCode, closePanel);
  if (name === 'dial') return dialPanel(onDial, closePanel);
  if (name === 'door') return doorPanel(doorActions, closePanel);
  return readingPanel('◷', '…', '', closePanel);
}

function closePanel() {
  openPanel = null;
  els.overlay.hidden = true;
  els.overlay.innerHTML = '';
  refresh();
}

function openKeypad() {
  if (state.flags.safeOpen) {
    say('The safe stands open, velvet lining empty. The winding key and gear are yours.');
    return;
  }
  showPanel('keypad', keypadPanel(onSafeCode, closePanel));
}

function onSafeCode(code, root) {
  if (code === SAFE_CODE) {
    state.flags.safeOpen = true;
    give('windingKey');
    give('brassGear');
    addNote(NOTES.safe);
    sfx.unlock(); sfx.bolt();
    closePanel();
    burst(52, 72, 34);
    toast('✦ Safe open — winding key + brass gear!');
    say('1147. The safe sighs open: a butterfly winding key and a nine-toothed brass gear in velvet.');
  } else {
    sfx.denied();
    const card = root.querySelector('.card');
    card.classList.remove('shake');
    void card.offsetWidth;
    card.classList.add('shake');
    say(`“${code}” — the keypad buzzes red. The hour we stopped, four figures, no colon.`);
    showPanel('keypad', keypadPanel(onSafeCode, closePanel));
  }
  refresh();
}

function openDial() {
  if (state.flags.clockSet) {
    say('The grandfather clock ticks on at 6:05, drawer open, iron key taken.');
    return;
  }
  if (!state.flags.clockWound && has('windingKey')) {
    state.flags.clockWound = true;
    sfx.creak();
    toast('✦ Wound! The pendulum swings again.');
    say('The winding key turns with a ratchet sigh. Now set the hands — the ledger named the hour.');
  }
  showPanel('dial', dialPanel(onDial, closePanel));
  refresh();
}

function onDial(action) {
  if (action === 'unwound') {
    sfx.denied();
    say('The hands will not move. This clock needs winding first — with what?');
    return;
  }
  if (state.dial.hour === DIAL_TARGET.hour && state.dial.minute === DIAL_TARGET.minute) {
    state.flags.clockSet = true;
    give('ironKey');
    addNote(NOTES.compartment);
    sfx.chime();
    closePanel();
    burst(69, 42, 36);
    toast('✦ Six-oh-five! A drawer springs open — iron key!');
    say('The chime rolls through the workshop and a drawer in the clock\u2019s base springs open: a cold iron key.');
  } else {
    sfx.denied();
    say(`It chimes ${state.dial.hour}:${String(state.dial.minute).padStart(2, '0')} and nothing answers. “Back to when the shop first opened,” the ledger said.`);
  }
  refresh();
}

const doorActions = {
  iron() {
    if (!has('ironKey')) {
      sfx.denied();
      say('A heavy iron keyhole. You have no key that fits — yet. Something in this room keeps one.');
      return;
    }
    state.locks.iron = true;
    take('ironKey');
    sfx.unlock(); sfx.bolt(); burst(88, 34, 30);
    toast('✦ Lock I open!');
    say('The iron key turns with a deep clunk. One lock down, two to go.');
    showPanel('door', doorPanel(doorActions, closePanel));
    refresh();
    maybeEscape();
  },
  rings() {
    if (state.rings.join() === RING_ANSWER.join()) {
      state.locks.rings = true;
      sfx.unlock(); sfx.bolt(); burst(88, 58, 30);
      toast('✦ Lock II open — ☾ ⚙ ★!');
      say('Moon, gear, star. The rings align and the second bolt slides back.');
      maybeEscape();
    }
    showPanel('door', doorPanel(doorActions, closePanel));
    refresh();
  },
  gear() {
    if (!has('brassGear')) {
      sfx.denied();
      say('A toothed socket, gear-shaped. The missing gear is locked away somewhere safe.');
      return;
    }
    state.locks.gear = true;
    take('brassGear');
    sfx.unlock(); sfx.bolt(); burst(88, 80, 30);
    toast('✦ Lock III open!');
    say('The brass gear meshes tooth for tooth. The last bolt draws back with a clockwork purr.');
    showPanel('door', doorPanel(doorActions, closePanel));
    refresh();
    maybeEscape();
  },
};

function openDoor() {
  if (locksOpen() === 3) { win(); return; }
  showPanel('door', doorPanel(doorActions, closePanel));
}

function maybeEscape() {
  if (locksOpen() === 3 && !state.won) {
    setTimeout(win, 650);
  }
}

function win() {
  state.won = true;
  sfx.win();
  burst(50, 38, 60); setTimeout(() => burst(30, 30, 36), 320); setTimeout(() => burst(70, 30, 36), 620);
  const stars = score() >= 850 ? '★★★' : score() >= 600 ? '★★☆' : '★☆☆';
  openPanel = 'win';
  els.overlay.hidden = false;
  els.overlay.innerHTML = `<div class="card win-card" role="dialog" aria-label="You escaped">
    <div class="dawn-art"><div class="rays"></div><div class="sun"></div><span class="bird" style="top:16px">⌒⌒</span><span class="bird" style="top:34px;animation-delay:2.4s;font-size:13px">⌒⌒</span><div class="hills"></div></div>
    <h2>You escaped the last room!</h2>
    <div class="stars">${stars}</div>
    <p>The oak door swings wide. Behind you, every clock in the workshop
       starts ticking at once — 6:05, opening time, and the street beyond
       is washed in first light.</p>
    <div class="score-grid">
      <div><span>Time</span><strong>${formatTime(state.seconds)}</strong></div>
      <div><span>Hints</span><strong>${state.hintsUsed}</strong></div>
      <div><span>Score</span><strong>${score()}</strong></div>
    </div>
    <p class="small">Spoon, soil, ledger, keypad, winding key, painted rings —
       every clue was hiding in plain sight.</p>
    <div class="btn-row"><button type="button" class="big-btn" id="againBtn">↻ Play again</button></div>
  </div>`;
  $('againBtn').addEventListener('click', () => window.location.reload());
  say('Dawn. Fresh air. The clockmaker\u2019s last room keeps its secrets no longer.');
  refresh();
}

/* ---------------- room hotspots ---------------- */

const HOTSPOTS = [
  { id: 'window', label: 'Window — moonlit rooftops', x: 3, y: 6, w: 21, h: 46 },
  { id: 'clocks', label: 'Wall clocks — all stopped', x: 27, y: 2, w: 27, h: 17 },
  { id: 'painting', label: 'Painting — ☾ ⚙ ★', x: 26, y: 26, w: 22, h: 24 },
  { id: 'toolbox', label: 'Toolbox', x: 40, y: 55, w: 11, h: 9 },
  { id: 'fern', label: 'Fern — something glints', x: 9, y: 56, w: 13, h: 34 },
  { id: 'cabinet', label: 'Cabinet', x: 26, y: 66, w: 17, h: 12 },
  { id: 'safe', label: 'Safe — keypad', x: 45, y: 66, w: 14, h: 16 },
  { id: 'grandfather', label: 'Grandfather clock', x: 63, y: 10, w: 12, h: 70 },
  { id: 'door', label: 'Oak door — three locks', x: 79, y: 8, w: 20, h: 76 },
];

function buildHotspots() {
  els.hotspots.innerHTML = HOTSPOTS.map((h) =>
    `<button type="button" class="hotspot" data-hot="${h.id}" aria-label="${h.label}"
      style="left:${h.x}%;top:${h.y}%;width:${h.w}%;height:${h.h}%">
      <span class="dot"></span><span class="tag">${h.label}</span></button>`).join('');
  els.hotspots.querySelectorAll('[data-hot]').forEach((btn) => {
    btn.addEventListener('click', () => onHotspot(btn.dataset.hot));
  });
}

function markDoneHotspots() {
  const done = {
    toolbox: state.flags.toolboxOpen, fern: state.flags.dugFern,
    cabinet: state.flags.cabinetOpen, safe: state.flags.safeOpen,
    grandfather: state.flags.clockSet, door: locksOpen() === 3,
    painting: state.flags.paintingSeen, clocks: state.flags.ledgerRead,
  };
  els.hotspots.querySelectorAll('[data-hot]').forEach((btn) => {
    btn.classList.toggle('done', Boolean(done[btn.dataset.hot]));
  });
}

function onHotspot(id) {
  if (!state.started || state.won) return;
  const sel = state.selected;
  sfx.click();
  switch (id) {
    case 'window':
      say('Moonlit rooftops, a cat on the sill, and no way down. The door it is.');
      break;
    case 'clocks':
      addNote(NOTES.clocks);
      say('Three clocks, one verdict: every hand stopped at 11:47. That number feels like a key.');
      break;
    case 'painting':
      state.flags.paintingSeen = true;
      addNote(NOTES.painting);
      showPanel('reading', readingPanel('☾⚙★', '“As painted, so turned”',
        `<p style="font-size:44px;letter-spacing:18px;text-indent:18px">☾ ⚙ ★</p>
         <p>A moon, a gear and a star over painted rooftops. Someone loved
            this order enough to frame it — and to engrave the same three
            symbols on the door.</p>`, closePanel));
      say('Moon, gear, star — in that order. Noted.');
      break;
    case 'toolbox':
      if (!state.flags.toolboxOpen) {
        state.flags.toolboxOpen = true;
        give('spoon');
        addNote(NOTES.spoon);
        sfx.pickup(); burst(45, 59, 20);
        toast('✦ Got the tea spoon!');
        say('Inside the toolbox: one bent silver tea spoon, tagged “for the fern”.');
      } else say('The toolbox holds only screws and good intentions now.');
      break;
    case 'fern':
      if (state.flags.dugFern) { say('Freshly dug soil, and a fern that will forgive you. Eventually.'); break; }
      if (sel === 'spoon') {
        state.flags.dugFern = true;
        give('brassKey');
        addNote(NOTES.fern);
        sfx.dig(); sfx.pickup(); burst(16, 76, 24);
        toast('✦ Buried brass key!');
        say('The spoon turns the soil and strikes brass: a small key, buried like a seed.');
      } else {
        say(has('spoon')
          ? 'Something glints in the fern\u2019s soil. Select the spoon and dig.'
          : 'Something glints in the fern\u2019s soil, just out of fingertip reach. You need a digging tool.');
      }
      break;
    case 'cabinet':
      if (state.flags.cabinetOpen) { readLedger(); break; }
      if (sel === 'brassKey') {
        state.flags.cabinetOpen = true;
        give('ledger');
        sfx.unlock(); burst(34, 72, 22);
        toast('✦ The clockmaker\u2019s ledger!');
        readLedger();
      } else {
        say(has('brassKey')
          ? 'A small brass lock. Select the brass key, then click the cabinet.'
          : 'The cabinet is locked with a small brass lock. Its key is… planted somewhere.');
      }
      break;
    case 'safe':
      openKeypad();
      break;
    case 'grandfather':
      openDial();
      break;
    case 'door':
      if (sel === 'ironKey' || sel === 'brassGear') {
        openDoor();
        say('The door close-up shows all three locks. Use what you hold.');
      } else openDoor();
      break;
    default:
      break;
  }
  refresh();
}

function readLedger() {
  sfx.page();
  state.flags.ledgerRead = true;
  addNote(NOTES.ledgerSafe);
  addNote(NOTES.ledgerClock);
  showPanel('reading', readingPanel('✎', 'The ledger — last page',
    `<p style="font-style:italic">“Safe keeps the hour we stopped. Four figures, no colon.”</p>
     <p style="font-style:italic">“If the door ever traps a friend: wind grandfather
        back to when the shop first opened — <b>6:05</b> — and mind the painting.”</p>
     <p class="small">Both clues copied into your notebook.</p>`, closePanel));
  say('The ledger names two numbers: the stopped hour for the safe, and 6:05 for the grandfather clock.');
}

/* ---------------- start / help / hints ---------------- */

function showStart() {
  openPanel = 'start';
  els.overlay.hidden = false;
  els.overlay.innerHTML = `<div class="card" role="dialog" aria-label="Start">
    <span class="big-ico">◷</span>
    <h2>The Clockmaker's Last Room</h2>
    <p>Midnight. The workshop door clicks shut behind you, and every clock
       on the wall has stopped at <b>11:47</b>.</p>
    <p>Search the room, follow the clues hiding in plain sight, and undo
       the oak door's <b>three locks</b> — iron, symbols, and clockwork —
       before the score ticks away.</p>
    <ul>
      <li>Click glowing points to search; click an item, then where to use it.</li>
      <li>Every clue you find is written into the notebook.</li>
      <li>Hints get more specific — and cost 60 points each.</li>
      <li>Esc closes panels · H asks for a hint · digits work on the keypad.</li>
    </ul>
    <div class="btn-row">
      <button type="button" class="big-btn" id="startBtn">Begin the escape</button>
    </div>
  </div>`;
  $('startBtn').addEventListener('click', () => {
    state.started = true;
    sfx.creak();
    closePanel();
    say('The door clicks shut behind you. Somewhere, a clock that should tick… doesn\u2019t.');
  });
}

function showHelp() {
  const wasStarted = state.started;
  openPanel = 'help';
  els.overlay.hidden = false;
  els.overlay.innerHTML = `<div class="card" role="dialog" aria-label="Help">
    <span class="big-ico">⚿</span>
    <h3>How to escape</h3>
    <ul>
      <li>Click the pulsing points in the room to search and inspect.</li>
      <li>To use an item: click it in the inventory, then click its target.</li>
      <li>The notebook records every clue — codes are never guessed, only found.</li>
      <li>The door panel (click the oak door) holds all three locks.</li>
      <li>Score: 1200, minus a point a second, minus 60 per hint.</li>
    </ul>
    <div class="btn-row"><button type="button" class="big-btn" id="helpClose">${wasStarted ? 'Back to the room' : 'Begin the escape'}</button></div>
  </div>`;
  $('helpClose').addEventListener('click', () => {
    state.started = true;
    closePanel();
  });
}

function askHint() {
  if (!state.started || state.won) return;
  const tiers = currentHint(state);
  const tier = Math.min(state.hintTier, tiers.length - 1);
  state.hintTier += 1;
  state.hintsUsed += 1;
  sfx.click();
  toast('✦ ' + tiers[tier]);
  say('Hint: ' + tiers[tier]);
  refresh();
}

/* ---------------- boot ---------------- */

function boot() {
  resetState();
  buildHotspots();
  $('hintBtn').addEventListener('click', askHint);
  $('helpBtn').addEventListener('click', showHelp);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && openPanel && openPanel !== 'start' && openPanel !== 'win') closePanel();
    else if ((event.key === 'h' || event.key === 'H') && !openPanel) askHint();
    else if (openPanel === 'keypad' && /^[0-9]$/.test(event.key)) {
      pressKey(event.key, els.overlay, onSafeCode);
    } else if (openPanel === 'keypad' && event.key === 'Backspace') {
      pressKey('⌫', els.overlay, onSafeCode);
    }
  });
  const shot = shotMode();
  refresh();
  if (shot) {
    applyShot(shot, { say, refresh, openKeypad, openDoor, win });
    refresh();
  } else {
    showStart();
    setInterval(() => {
      if (state.started && !state.won) {
        state.seconds += 1;
        els.timer.textContent = formatTime(state.seconds);
        els.score.textContent = String(score());
      }
    }, 1000);
  }
}

boot();
