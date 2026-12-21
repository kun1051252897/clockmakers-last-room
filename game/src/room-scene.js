// room-scene.js — the whole workshop drawn as one hand-built SVG scene.
// Lamplight amber on the bench, moonlit teal at the window, dark oak and brass
// everywhere else. No images, no fonts, no network: gradients and shapes only.

const TAU = Math.PI * 2;

function polar(cx, cy, r, turns) {
  const a = turns * TAU - Math.PI / 2;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

/** A clock face with Roman numerals and two hands stopped at hour:minute. */
export function clockFace(cx, cy, r, hour, minute, opts = {}) {
  const rim = opts.rim || '#8a5f16';
  const face = opts.face || '#f2e3c2';
  let ticks = '';
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  for (let i = 0; i < 12; i++) {
    const [x1, y1] = polar(cx, cy, r * 0.86, i / 12);
    const [x2, y2] = polar(cx, cy, r * 0.94, i / 12);
    ticks += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#5f3f0c" stroke-width="${Math.max(1.4, r * 0.035)}"/>`;
    if (r > 34) {
      const [nx, ny] = polar(cx, cy, r * 0.7, i / 12);
      ticks += `<text x="${nx}" y="${ny + r * 0.09}" font-size="${r * 0.21}" font-weight="bold" fill="#3a2a10" text-anchor="middle" font-family="Georgia,serif">${numerals[i]}</text>`;
    }
  }
  const [hx, hy] = polar(cx, cy, r * 0.52, ((hour % 12) + minute / 60) / 12);
  const [mx, my] = polar(cx, cy, r * 0.78, minute / 60);
  return `<g>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${rim}"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.92}" fill="${face}"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.92}" fill="url(#faceShade)"/>
    ${ticks}
    <line x1="${cx}" y1="${cy}" x2="${hx}" y2="${hy}" stroke="#2a1a04" stroke-width="${Math.max(2.4, r * 0.09)}" stroke-linecap="round"/>
    <line x1="${cx}" y1="${cy}" x2="${mx}" y2="${my}" stroke="#7a4d08" stroke-width="${Math.max(1.8, r * 0.06)}" stroke-linecap="round"/>
    <circle cx="${cx}" cy="${cy}" r="${Math.max(2.6, r * 0.09)}" fill="#8a5f16"/>
  </g>`;
}

/** A brass gear with rectangular teeth, for the bench and the door mechanism. */
export function gear(cx, cy, r, teeth = 9, fill = '#c9962e') {
  let path = '';
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * TAU;
    const w = TAU / teeth;
    const pts = [
      [cx + r * Math.cos(a), cy + r * Math.sin(a)],
      [cx + r * 1.22 * Math.cos(a + w * 0.22), cy + r * 1.22 * Math.sin(a + w * 0.22)],
      [cx + r * 1.22 * Math.cos(a + w * 0.5), cy + r * 1.22 * Math.sin(a + w * 0.5)],
      [cx + r * Math.cos(a + w * 0.72), cy + r * Math.sin(a + w * 0.72)],
    ];
    path += (i === 0 ? 'M' : 'L') + pts.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join(' L') + ' ';
  }
  return `<path d="${path}Z" fill="${fill}" stroke="#6b4a1e" stroke-width="1.6"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.42}" fill="#3a250d" stroke="#6b4a1e" stroke-width="2"/>`;
}

/** One of the three padlocks bolted down the oak door. */
function doorLock(cx, cy, open, label) {
  const body = open ? '#7d9b4a' : '#b98a2e';
  const shackle = open
    ? `<path d="M ${cx - 13} ${cy - 8} v-14 a13 13 0 0 1 25 -4" fill="none" stroke="#c8ccd2" stroke-width="6" stroke-linecap="round"/>`
    : `<path d="M ${cx - 13} ${cy - 8} v-12 a13 13 0 0 1 26 0 v12" fill="none" stroke="#c8ccd2" stroke-width="6"/>`;
  return `<g>
    <rect x="${cx - 26}" y="${cy - 34}" width="52" height="66" rx="8" fill="#2e1c08" stroke="#6b4a1e" stroke-width="2"/>
    ${shackle}
    <rect x="${cx - 19}" y="${cy - 10}" width="38" height="34" rx="6" fill="${body}" stroke="#5f3f0c" stroke-width="2"/>
    <circle cx="${cx}" cy="${cy + 4}" r="5" fill="#2a1a04"/>
    <rect x="${cx - 2}" y="${cy + 4}" width="4" height="10" fill="#2a1a04"/>
    <text x="${cx}" y="${cy + 47}" font-size="11" letter-spacing="1.5" fill="${open ? '#b8e986' : '#e8c98a'}" text-anchor="middle" font-family="Georgia,serif">${label}</text>
  </g>`;
}

/** The safe under the bench, its keypad readable even at contact-sheet size. */
function safeBox(x, y, w, h, open) {
  let keys = '';
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 3; col++) {
      keys += `<rect x="${x + w * 0.58 + col * w * 0.13}" y="${y + h * 0.3 + row * h * 0.16}" width="${w * 0.1}" height="${h * 0.12}" rx="2.5" fill="#d8dde3" stroke="#555b63"/>`;
    }
  }
  return `<g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#33383f" stroke="#14171b" stroke-width="3"/>
    <rect x="${x + 7}" y="${y + 7}" width="${w - 14}" height="${h - 14}" rx="6" fill="${open ? '#10160f' : '#3d434b'}" stroke="#14171b" stroke-width="2"/>
    ${open ? '<text x="' + (x + w * 0.3) + '" y="' + (y + h * 0.62) + '" font-size="30" text-anchor="middle">🗝️</text>' : ''}
    <circle cx="${x + w * 0.3}" cy="${y + h * 0.42}" r="${w * 0.15}" fill="none" stroke="#c8ccd2" stroke-width="5"/>
    <circle cx="${x + w * 0.3}" cy="${y + h * 0.42}" r="5" fill="#c8ccd2"/>
    <rect x="${x + w * 0.56}" y="${y + h * 0.1}" width="${w * 0.38}" height="${h * 0.14}" rx="3" fill="#06140f" stroke="#1e4a3c" stroke-width="1.5"/>
    <text x="${x + w * 0.75}" y="${y + h * 0.21}" font-size="${h * 0.11}" fill="#7fd4c9" text-anchor="middle" font-family="monospace" letter-spacing="3">${open ? 'OPEN' : '····'}</text>
    ${keys}
    <text x="${x + w / 2}" y="${y + h + 17}" font-size="12" letter-spacing="3" fill="#e8c98a" text-anchor="middle" font-family="Georgia,serif">SAFE · KEYPAD</text>
  </g>`;
}

/** Moonlit window with curtains, rooftops and a cat silhouette on the sill. */
function windowScene() {
  let stars = '';
  const starPts = [[70, 95], [120, 75], [175, 105], [95, 150], [200, 70], [150, 180], [65, 205], [205, 150], [115, 235], [185, 225]];
  for (const [x, y] of starPts) stars += `<circle cx="${x}" cy="${y}" r="2" fill="#dfeeff" opacity=".85"/>`;
  return `<g>
    <rect x="34" y="46" width="196" height="306" rx="8" fill="#3a250d"/>
    <rect x="46" y="58" width="172" height="282" fill="url(#nightSky)"/>
    ${stars}
    <circle cx="168" cy="112" r="30" fill="#f4ecd2"/>
    <circle cx="156" cy="102" r="26" fill="#16324a" opacity=".88"/>
    <path d="M46 300 L96 258 L140 292 L178 264 L218 296 L218 340 L46 340 Z" fill="#0b1c2a"/>
    <rect x="86" y="296" width="9" height="11" fill="#ffca6a"/><rect x="160" y="290" width="9" height="11" fill="#ffca6a"/>
    <line x1="132" y1="58" x2="132" y2="340" stroke="#3a250d" stroke-width="9"/>
    <line x1="46" y1="198" x2="218" y2="198" stroke="#3a250d" stroke-width="9"/>
    <path d="M34 46 h52 c-14 90 -14 190 4 306 h-56 Z" fill="#5c1f24" opacity=".94"/>
    <path d="M230 46 h-52 c14 90 14 190 -4 306 h56 Z" fill="#5c1f24" opacity=".94"/>
    <path d="M52 60 c-8 90 -8 190 2 278 M212 60 c8 90 8 190 -2 278" stroke="#7d2b32" stroke-width="5" fill="none"/>
    <rect x="26" y="350" width="212" height="14" rx="4" fill="#4a2f0e"/>
    <path d="M96 350 q4 -22 20 -24 q3 -10 13 -9 q9 1 10 10 q14 3 12 23 Z" fill="#0a0f14"/>
    <path d="M150 348 q20 2 22 -16" stroke="#0a0f14" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="122" cy="322" r="2.4" fill="#ffd97a"/><circle cx="133" cy="322" r="2.4" fill="#ffd97a"/>
  </g>`;
}

/** The painting: three symbols in a row — a clue hiding in plain sight. */
function painting() {
  return `<g>
    <rect x="262" y="196" width="196" height="150" rx="6" fill="#8a5f16"/>
    <rect x="272" y="206" width="176" height="130" fill="url(#paintSky)"/>
    <circle cx="316" cy="248" r="17" fill="#f4ecd2"/><circle cx="308" cy="242" r="14" fill="#274b63"/>
    ${gear(360, 252, 17, 8, '#d9a441')}
    <path d="M404 226 l6 15 16 2 -12 11 3 16 -13 -8 -13 8 3 -16 -12 -11 16 -2 Z" fill="#ffd97a" stroke="#8a5f16"/>
    <path d="M272 336 L322 292 L366 322 L404 296 L448 330 L448 336 Z" fill="#17301f"/>
    <text x="316" y="312" font-size="25" fill="#dfeeff" text-anchor="middle">☾</text>
    <text x="360" y="314" font-size="23" fill="#ffd97a" text-anchor="middle">⚙</text>
    <text x="404" y="312" font-size="23" fill="#ffe9bb" text-anchor="middle">★</text>
    <rect x="306" y="350" width="108" height="17" rx="3" fill="#2e1c08" stroke="#6b4a1e"/>
    <text x="360" y="363" font-size="11.5" fill="#e8c98a" text-anchor="middle" font-family="Georgia,serif" font-style="italic">“as painted, so turned”</text>
  </g>`;
}

/** Grandfather clock with a glass pendulum case. */
function grandfatherClock(wound) {
  return `<g>
    <rect x="614" y="78" width="104" height="478" rx="10" fill="#3a2008" stroke="#1d1003" stroke-width="3"/>
    <path d="M606 92 Q666 38 726 92 L726 104 L606 104 Z" fill="#4a2a0c" stroke="#1d1003" stroke-width="3"/>
    ${clockFace(666, 168, 42, wound ? 6 : 11, wound ? 5 : 47)}
    <rect x="632" y="228" width="68" height="252" rx="30" fill="#120d06" stroke="#6b4a1e" stroke-width="3"/>
    <line x1="666" y1="240" x2="${wound ? 690 : 666}" y2="420" stroke="#c9962e" stroke-width="4"/>
    <circle cx="${wound ? 693 : 666}" cy="438" r="21" fill="url(#brassBall)" stroke="#6b4a1e" stroke-width="2"/>
    <rect x="640" y="252" width="10" height="120" rx="5" fill="#8a5f16"/><rect x="682" y="252" width="10" height="120" rx="5" fill="#8a5f16"/>
    <rect x="624" y="492" width="84" height="42" rx="5" fill="#2e1c08" stroke="#6b4a1e" stroke-width="2"/>
    <circle cx="666" cy="513" r="6" fill="#d9a441"/>
    <text x="666" y="576" font-size="12" letter-spacing="2" fill="#e8c98a" text-anchor="middle" font-family="Georgia,serif">GRANDFATHER CLOCK</text>
  </g>`;
}

/** The oak door with its three locks, dawn leaking under the sill when open. */
function oakDoor(locks) {
  let planks = '';
  for (let i = 0; i < 4; i++) {
    planks += `<rect x="${776 + i * 38}" y="86" width="35" height="470" fill="${i % 2 ? '#4c2f12' : '#573716'}" stroke="#2a1a04" stroke-width="2"/>`;
  }
  return `<g>
    <rect x="758" y="62" width="188" height="510" rx="10" fill="#2e1c08"/>
    ${planks}
    <rect x="776" y="120" width="152" height="150" fill="none" stroke="#2a1a04" stroke-width="4"/>
    <rect x="776" y="400" width="152" height="130" fill="none" stroke="#2a1a04" stroke-width="4"/>
    <rect x="770" y="300" width="164" height="16" fill="#33383f"/><rect x="770" y="316" width="164" height="8" fill="#22262c"/>
    ${doorLock(852, 168, locks[0], locks[0] ? 'I · OPEN' : 'LOCK I')}
    ${doorLock(852, 268, locks[1], locks[1] ? 'II · OPEN' : 'LOCK II')}
    ${doorLock(852, 452, locks[2], locks[2] ? 'III · OPEN' : 'LOCK III')}
    <circle cx="796" cy="360" r="13" fill="none" stroke="#d9a441" stroke-width="6"/>
    <text x="852" y="600" font-size="13" letter-spacing="3" fill="#ffe9bb" text-anchor="middle" font-family="Georgia,serif">THE OAK DOOR</text>
  </g>`;
}

/** Workbench: lamp glow, toolbox, ledger, loose gears, drawers. */
function workbench() {
  return `<g>
    <ellipse cx="330" cy="430" rx="240" ry="150" fill="url(#lampGlow)"/>
    <rect x="238" y="452" width="356" height="20" rx="5" fill="#5c3a14" stroke="#2a1a04" stroke-width="2"/>
    <rect x="252" y="472" width="26" height="96" fill="#3a2008"/><rect x="548" y="472" width="26" height="96" fill="#3a2008"/>
    <path d="M258 452 l30 -84 h15 l-18 84 Z" fill="#26303a"/>
    <path d="M262 374 l66 -22 12 34 -66 18 Z" fill="#1e4a3c" stroke="#0f2c22" stroke-width="2"/>
    <path d="M274 394 l54 -14 -5 12 -46 10 Z" fill="#ffca6a" opacity=".85"/>
    <circle cx="312" cy="398" r="15" fill="#ffe6a8"/>
    <ellipse cx="322" cy="406" rx="110" ry="64" fill="url(#lampGlow)"/>
    <rect x="392" y="414" width="92" height="38" rx="6" fill="#7d2b32" stroke="#47151a" stroke-width="2"/>
    <path d="M418 414 a20 14 0 0 1 40 0" fill="none" stroke="#333" stroke-width="5"/>
    <rect x="428" y="428" width="20" height="13" rx="3" fill="#d9a441"/>
    <g transform="rotate(-5 530 432)">
      <rect x="496" y="412" width="72" height="42" rx="4" fill="#e9d5a8" stroke="#8a5f16" stroke-width="2"/>
      <line x1="532" y1="412" x2="532" y2="454" stroke="#8a5f16" stroke-width="2"/>
      <path d="M504 424 h20 M504 433 h20 M504 442 h14 M540 424 h20 M540 433 h20 M540 442 h14" stroke="#7a5a28" stroke-width="2.4"/>
    </g>
    ${gear(300, 440, 13, 8)}${gear(336, 446, 9, 8, '#b98a2e')}
    <rect x="262" y="486" width="150" height="66" rx="6" fill="#4a2a0c" stroke="#2a1a04" stroke-width="2"/>
    <line x1="262" y1="519" x2="412" y2="519" stroke="#2a1a04" stroke-width="3"/>
    <circle cx="337" cy="503" r="6" fill="#d9a441"/><circle cx="337" cy="536" r="6" fill="#d9a441"/>
    <text x="337" y="572" font-size="11" letter-spacing="2" fill="#e8c98a" text-anchor="middle" font-family="Georgia,serif">CABINET</text>
  </g>`;
}

/** Potted plant on a stool — something glints in the soil. */
function plant() {
  let leaves = '';
  const leaf = (x, y, len, rot, c) =>
    `<path d="M0 0 Q ${len * 0.5} ${-len * 0.22} ${len} 0 Q ${len * 0.5} ${len * 0.22} 0 0" fill="${c}" transform="translate(${x} ${y}) rotate(${rot})"/>`;
  leaves += leaf(150, 486, 86, -128, '#2e6b3e') + leaf(154, 486, 92, -52, '#357a46')
    + leaf(152, 488, 96, -90, '#2e6b3e') + leaf(148, 488, 74, -162, '#265733')
    + leaf(156, 488, 74, -18, '#265733') + leaf(152, 486, 80, -70, '#3f8a52')
    + leaf(152, 486, 80, -110, '#357a46');
  return `<g>
    <rect x="104" y="548" width="100" height="14" rx="4" fill="#4a2a0c"/>
    <rect x="116" y="562" width="12" height="52" fill="#3a2008"/><rect x="180" y="562" width="12" height="52" fill="#3a2008"/>
    ${leaves}
    <path d="M112 492 h84 l-10 58 h-64 Z" fill="#9a4a26" stroke="#5f2a12" stroke-width="2"/>
    <rect x="106" y="480" width="96" height="18" rx="5" fill="#b35a30" stroke="#5f2a12" stroke-width="2"/>
    <ellipse cx="154" cy="486" rx="40" ry="7" fill="#2e1c08"/>
    <circle cx="172" cy="483" r="3.4" fill="#ffd97a"/>
    <text x="154" y="642" font-size="11" letter-spacing="2" fill="#e8c98a" text-anchor="middle" font-family="Georgia,serif">FERN</text>
  </g>`;
}

/** Books and jars on the shelf under the small clocks. */
function shelfClutter() {
  const book = (x, h, c) => `<rect x="${x}" y="${196 - h}" width="13" height="${h}" rx="2" fill="${c}" stroke="#1d1003"/>`;
  return `<g>
    ${book(486, 44, '#5c1f24')}${book(501, 50, '#1e4a3c')}${book(516, 40, '#274b63')}${book(531, 47, '#6b4a1e')}
    <rect x="556" y="158" width="26" height="38" rx="5" fill="#9fd8d2" opacity=".45" stroke="#7fd4c9"/>
    ${gear(569, 178, 9, 8)}
    <rect x="470" y="196" width="128" height="12" rx="3" fill="#4a2a0c"/>
  </g>`;
}

/** Render the full room for the given lock/wound/safe state. */
export function renderRoom(state) {
  const locks = [state.locks.iron, state.locks.rings, state.locks.gear];
  let planks = '';
  for (let i = 0; i < 9; i++) {
    planks += `<line x1="${i * 120 - 60}" y1="720" x2="${330 + i * 42}" y2="566" stroke="#241505" stroke-width="3"/>`;
  }
  let motes = '';
  const motePts = [[300, 300], [420, 250], [520, 330], [640, 300], [380, 380], [700, 420], [250, 180], [560, 160]];
  for (const [x, y] of motePts) motes += `<circle cx="${x}" cy="${y}" r="2.2" fill="#ffe6a8" opacity=".5"/>`;
  return `<svg viewBox="0 0 960 720" preserveAspectRatio="xMidYMid slice" role="img"
      aria-label="A lamplit clockmaker workshop: moonlit window, stopped clocks, a painting of three symbols, a safe with a keypad, and an oak door with three locks.">
    <defs>
      <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#274b57"/><stop offset=".55" stop-color="#2c3a33"/><stop offset="1" stop-color="#3a2a16"/>
      </linearGradient>
      <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0d2c47"/><stop offset="1" stop-color="#2a5a74"/>
      </linearGradient>
      <linearGradient id="paintSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#274b63"/><stop offset="1" stop-color="#7a5a28"/>
      </linearGradient>
      <radialGradient id="lampGlow"><stop offset="0" stop-color="#ffca6a" stop-opacity=".55"/><stop offset="1" stop-color="#ffca6a" stop-opacity="0"/></radialGradient>
      <radialGradient id="faceShade"><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#7a5a28" stop-opacity=".35"/></radialGradient>
      <radialGradient id="brassBall"><stop offset="0" stop-color="#ffe6a8"/><stop offset="1" stop-color="#8a5f16"/></radialGradient>
      <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#4c2f12"/><stop offset="1" stop-color="#241505"/>
      </linearGradient>
    </defs>
    <rect width="960" height="720" fill="url(#wall)"/>
    <path d="M0 120 H960 M0 380 H960" stroke="#1c2a2c" stroke-width="3" opacity=".6"/>
    <rect x="0" y="520" width="960" height="52" fill="#33200d"/>
    <rect x="0" y="520" width="960" height="7" fill="#573716"/>
    <rect x="0" y="566" width="960" height="154" fill="url(#floor)"/>
    ${planks}
    <ellipse cx="470" cy="660" rx="300" ry="46" fill="#5c1f24"/>
    <ellipse cx="470" cy="660" rx="262" ry="36" fill="none" stroke="#d9a441" stroke-width="3" stroke-dasharray="10 7"/>
    <ellipse cx="470" cy="660" rx="180" ry="24" fill="#6e2730"/>
    <line x1="560" y1="0" x2="560" y2="52" stroke="#1d1003" stroke-width="4"/>
    <path d="M528 84 L560 48 L592 84 Z" fill="#1e4a3c" stroke="#0f2c22" stroke-width="2"/>
    <circle cx="560" cy="90" r="11" fill="#ffe6a8"/>
    <ellipse cx="560" cy="104" rx="120" ry="74" fill="url(#lampGlow)"/>
    ${windowScene()}
    ${clockFace(300, 74, 34, 11, 47)}${clockFace(392, 66, 27, 11, 47, { rim: '#5c1f24' })}${clockFace(478, 78, 38, 11, 47)}
    <text x="392" y="128" font-size="12.5" fill="#dfeeff" text-anchor="middle" font-family="Georgia,serif" font-style="italic">every clock stopped at 11:47</text>
    ${shelfClutter()}
    ${painting()}
    ${grandfatherClock(state.flags.clockWound)}
    ${oakDoor(locks)}
    ${workbench()}
    ${safeBox(438, 484, 128, 92, state.flags.safeOpen)}
    ${plant()}
    ${motes}
    <rect width="960" height="720" fill="none" stroke="#120b04" stroke-width="26" opacity=".55"/>
  </svg>`;
}
