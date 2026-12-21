// puzzles.js — the close-up puzzle panels: safe keypad, grandfather-clock
// dial, and the oak door's three locks. Each builder returns HTML and binds
// its own controls, calling back into main.js when a puzzle is solved.
import { state, has } from './state.js';
import { RING_SYMBOLS } from './clues.js';
import { sfx } from './audio.js';

function closeRow(label = 'Step back') {
  return `<div class="btn-row"><button type="button" class="plain-btn" data-close>${label} (Esc)</button></div>`;
}

/** Safe keypad: four figures, no colon. Keyboard digits work too. */
export function keypadPanel(onCode, onClose) {
  const shown = (state.keypad + '····').slice(0, 4);
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫']
    .map((k) => `<button type="button" data-key="${k}">${k}</button>`).join('');
  return {
    html: `<div class="card" role="dialog" aria-label="Safe keypad">
      <span class="big-ico">🔐</span>
      <h3>The safe — keypad lock</h3>
      <p>Four figures, no colon. The ledger said the safe
         <em>“keeps the hour we stopped.”</em></p>
      <div class="keypad-display" id="keypadDisplay">${shown}</div>
      <div class="keypad">${keys}</div>
      ${closeRow()}
    </div>`,
    bind(root) {
      root.querySelectorAll('[data-key]').forEach((btn) => {
        btn.addEventListener('click', () => pressKey(btn.dataset.key, root, onCode));
      });
      root.querySelector('[data-close]').addEventListener('click', onClose);
    },
  };
}

export function pressKey(key, root, onCode) {
  sfx.keypad();
  if (key === 'C') state.keypad = '';
  else if (key === '⌫') state.keypad = state.keypad.slice(0, -1);
  else if (state.keypad.length < 4) state.keypad += key;
  const display = root.querySelector('#keypadDisplay');
  if (display) display.textContent = (state.keypad + '····').slice(0, 4);
  if (state.keypad.length === 4) {
    const code = state.keypad;
    state.keypad = '';
    onCode(code, root);
  }
}

/** Grandfather-clock dial: wind it, then set the hands. */
export function dialPanel(onSet, onClose) {
  const { hour, minute } = state.dial;
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
    .map((n, i) => {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const x = 50 + 40 * Math.cos(a);
      const y = 50 + 40 * Math.sin(a);
      return `<span class="numeral" style="left:${x}%;top:${y}%">${n}</span>`;
    }).join('');
  const hourDeg = ((hour % 12) + minute / 60) * 30;
  const minuteDeg = minute * 6;
  const wound = state.flags.clockWound;
  return {
    html: `<div class="card" role="dialog" aria-label="Grandfather clock dial">
      <span class="big-ico">🕰️</span>
      <h3>The grandfather clock</h3>
      <p>${wound
        ? 'Wound and ticking for the first time in years. Set the hands to the hour the shop first opened.'
        : 'Stopped at 11:47 like all the rest. It needs winding before the hands will move.'}</p>
      <div class="dial-face">${numerals}
        <div class="hand hour" style="transform:rotate(${hourDeg}deg)"></div>
        <div class="hand minute" style="transform:rotate(${minuteDeg}deg)"></div>
        <div class="dial-pin"></div>
      </div>
      <div class="dial-time">${hour}:${String(minute).padStart(2, '0')}</div>
      <div class="stepper-row">
        <button type="button" data-step="h-1">− 1 hour</button>
        <button type="button" data-step="m-10">− 10 min</button>
        <button type="button" data-step="m-1">− 1 min</button>
        <button type="button" data-step="m+1">+ 1 min</button>
        <button type="button" data-step="m+10">+ 10 min</button>
        <button type="button" data-step="h+1">+ 1 hour</button>
      </div>
      <div class="btn-row">
        <button type="button" class="big-btn" data-chime>🔔 Let it chime</button>
        <button type="button" class="plain-btn" data-close>Step back (Esc)</button>
      </div>
    </div>`,
    bind(root, rerender) {
      root.querySelectorAll('[data-step]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (!state.flags.clockWound) { onSet('unwound', root); return; }
          const [unit, delta] = [btn.dataset.step[0], parseInt(btn.dataset.step.slice(1), 10)];
          if (unit === 'h') state.dial.hour = ((state.dial.hour - 1 + delta + 12) % 12) + 1;
          else {
            state.dial.minute = (state.dial.minute + delta + 60) % 60;
          }
          sfx.click();
          rerender();
        });
      });
      root.querySelector('[data-chime]').addEventListener('click', () => onSet('chime', root));
      root.querySelector('[data-close]').addEventListener('click', onClose);
    },
  };
}

/** The oak door close-up: iron key, symbol rings, gear bolt. */
export function doorPanel(actions, onClose) {
  const L = state.locks;
  const rings = state.rings.map((sym, i) =>
    `<button type="button" class="ring-btn" data-ring="${i}" aria-label="Symbol ring ${i + 1}: ${sym}. Click to turn.">${sym}</button>`).join('');
  return {
    html: `<div class="card door-card" role="dialog" aria-label="The oak door and its three locks">
      <h3>🚪 The oak door — three locks</h3>
      <p>Iron, symbols, and clockwork. The clockmaker trusted all three.</p>
      <div class="lock-row">
        <div class="lock-box ${L.iron ? 'open' : ''}">
          <span class="lock-ico">${L.iron ? '🔓' : '🔒'}</span>
          <h4>Lock I · Iron key</h4>
          <p>${L.iron ? 'Turned with a deep, satisfied clunk.' : 'A cold iron keyhole, cut for a heavy key.'}</p>
          <span class="state">${L.iron ? 'open' : 'locked'}</span>
          ${L.iron ? '' : `<br><button type="button" class="big-btn" data-act="iron">${has('ironKey') ? '🗝️ Turn the iron key' : 'Try the keyhole'}</button>`}
        </div>
        <div class="lock-box ${L.rings ? 'open' : ''}">
          <span class="lock-ico">${L.rings ? '🔓' : '☾⚙★'}</span>
          <h4>Lock II · Symbol rings</h4>
          <p>${L.rings ? 'Moon, gear, star — as painted, so turned.' : 'Three brass rings. Click to turn each symbol.'}</p>
          <div class="rings">${rings}</div>
          <span class="state">${L.rings ? 'open' : 'locked'}</span>
        </div>
        <div class="lock-box ${L.gear ? 'open' : ''}">
          <span class="lock-ico">${L.gear ? '🔓' : '⚙️'}</span>
          <h4>Lock III · Gear bolt</h4>
          <p>${L.gear ? 'The gear meshes; the bolt slides home.' : 'A toothed socket. A gear is missing here.'}</p>
          <span class="state">${L.gear ? 'open' : 'locked'}</span>
          ${L.gear ? '' : `<br><button type="button" class="big-btn" data-act="gear">${has('brassGear') ? '⚙️ Fit the brass gear' : 'Inspect the socket'}</button>`}
        </div>
      </div>
      ${closeRow()}
    </div>`,
    bind(root) {
      root.querySelectorAll('[data-ring]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (state.locks.rings) return;
          const i = Number(btn.dataset.ring);
          const next = (RING_SYMBOLS.indexOf(state.rings[i]) + 1) % RING_SYMBOLS.length;
          state.rings[i] = RING_SYMBOLS[next];
          sfx.click();
          actions.rings();
        });
      });
      const iron = root.querySelector('[data-act="iron"]');
      if (iron) iron.addEventListener('click', () => actions.iron(root));
      const gearBtn = root.querySelector('[data-act="gear"]');
      if (gearBtn) gearBtn.addEventListener('click', () => actions.gear(root));
      root.querySelector('[data-close]').addEventListener('click', onClose);
    },
  };
}

/** A readable close-up: painting, ledger, note. */
export function readingPanel(icon, title, bodyHtml, onClose) {
  return {
    html: `<div class="card" role="dialog" aria-label="${title}">
      <span class="big-ico">${icon}</span>
      <h3>${title}</h3>
      ${bodyHtml}
      ${closeRow('Put it down')}
    </div>`,
    bind(root) {
      root.querySelector('[data-close]').addEventListener('click', onClose);
    },
  };
}
