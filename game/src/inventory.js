// inventory.js — renders the bag, the three-lock checklist, the notebook,
// and the objective + escape-progress readout.
import { ITEMS, state, objective, progress, locksOpen } from './state.js';

const LOCK_ROWS = [
  ['iron', '⚿', 'I · Iron key'],
  ['rings', '☾⚙★', 'II · Symbol rings'],
  ['gear', '⚙', 'III · Gear bolt'],
];

export function renderObjective(objectiveEl, fillEl, lineEl) {
  objectiveEl.innerHTML = objective();
  const pct = progress();
  fillEl.style.width = pct + '%';
  lineEl.textContent = state.won
    ? 'Escape complete — dawn reached.'
    : `Escape progress ${pct}% · locks open ${locksOpen()}/3`;
}

export function renderLocks(el) {
  el.innerHTML = LOCK_ROWS.map(([id, icon, label]) => {
    const open = state.locks[id];
    return `<li class="${open ? 'open' : ''}"><span class="lock-ico">${open ? '✓' : icon}</span>
      <span>${label}</span><span class="lock-state">${open ? 'open' : 'locked'}</span></li>`;
  }).join('');
}

export function renderInventory(el, selectedLine, onSelect) {
  const slots = [];
  for (let i = 0; i < 8; i++) {
    const id = state.inventory[i];
    if (!id) {
      slots.push('<div class="slot" aria-hidden="true"><span class="ico">·</span>empty</div>');
    } else {
      const item = ITEMS[id];
      slots.push(`<button type="button" class="slot ${state.selected === id ? 'selected' : ''}"
        data-item="${id}" title="${item.blurb}"><span class="ico">${item.icon}</span>${item.name}</button>`);
    }
  }
  el.innerHTML = slots.join('');
  el.querySelectorAll('[data-item]').forEach((btn) => {
    btn.addEventListener('click', () => onSelect(btn.dataset.item));
  });
  selectedLine.textContent = state.selected
    ? `Selected: ${ITEMS[state.selected].name} — now click where to use it.`
    : 'Nothing selected. Click an item, then click the room.';
}

export function renderNotebook(el) {
  el.innerHTML = state.notes.length
    ? state.notes.map((n) => `<li>${n}</li>`).join('')
    : '<li class="empty">No clues yet. Search the room — everything you learn is written here.</li>';
  el.scrollTop = el.scrollHeight; // newest clue always in view
}

export function addNote(html) {
  if (!state.notes.includes(html)) state.notes.push(html);
}
