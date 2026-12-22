// room-scene.js — the clockmaker's workshop as one hand-built SVG scene.
// V3: living light — flickering candle and lamp, drifting dust, swinging
// pendulum, turning gears, twinkling stars. V2: perspective walls, a moonlight shaft from the arched window, candle and
// lamp glow pools, a wall of stopped clocks, wood grain, dust motes and a
// heavy vignette. No images, no fonts, no network: gradients and shapes only.

const TAU = Math.PI * 2;

function polar(cx, cy, r, turns) {
  const a = turns * TAU - Math.PI / 2;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}
const f = (n) => Number(n).toFixed(1);

/** Deterministic pseudo-random in [0,1) so screenshots never change. */
function rnd(seed) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** A clock face with Roman numerals, minute track and stopped hands. */
export function clockFace(cx, cy, r, hour, minute, opts = {}) {
  const rim = opts.rim || 'url(#brassRim)';
  const face = opts.face || 'url(#clockFace)';
  let ticks = '';
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  for (let i = 0; i < 60; i++) {
    const major = i % 5 === 0;
    const [x1, y1] = polar(cx, cy, r * (major ? 0.84 : 0.9), i / 60);
    const [x2, y2] = polar(cx, cy, r * 0.95, i / 60);
    ticks += `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="#5f3f0c" stroke-width="${major ? Math.max(1.6, r * 0.045) : 0.8}" opacity="${major ? 1 : 0.55}"/>`;
  }
  if (r > 30) {
    for (let i = 0; i < 12; i++) {
      const [nx, ny] = polar(cx, cy, r * 0.68, i / 12);
      ticks += `<text x="${f(nx)}" y="${f(ny + r * 0.1)}" font-size="${f(r * 0.23)}" font-weight="bold" fill="#33230c" text-anchor="middle" font-family="Georgia,serif">${numerals[i]}</text>`;
    }
  }
  const [hx, hy] = polar(cx, cy, r * 0.5, ((hour % 12) + minute / 60) / 12);
  const [mx, my] = polar(cx, cy, r * 0.8, minute / 60);
  const [tx, ty] = polar(cx, cy, r * 0.24, minute / 60 + 0.5);
  return `<g>
    <circle cx="${cx}" cy="${cy + r * 0.06}" r="${r}" fill="#000" opacity=".38"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${rim}"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.93}" fill="#2a1a04"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.9}" fill="${face}"/>
    ${ticks}
    <path d="M ${f(cx - r * 0.62)} ${f(cy - r * 0.55)} A ${f(r * 0.82)} ${f(r * 0.82)} 0 0 1 ${f(cx + r * 0.3)} ${f(cy - r * 0.78)}" fill="none" stroke="#fff8e6" stroke-width="${f(r * 0.13)}" opacity=".16" stroke-linecap="round"/>
    <line x1="${f(cx)}" y1="${f(cy)}" x2="${f(hx)}" y2="${f(hy)}" stroke="#1d1003" stroke-width="${Math.max(2.6, r * 0.1)}" stroke-linecap="round"/>
    <line x1="${f(tx)}" y1="${f(ty)}" x2="${f(mx)}" y2="${f(my)}" stroke="#6e4306" stroke-width="${Math.max(2, r * 0.065)}" stroke-linecap="round"/>
    <circle cx="${cx}" cy="${cy}" r="${Math.max(2.8, r * 0.1)}" fill="url(#brassBall)" stroke="#5f3f0c"/>
  </g>`;
}

/** A brass gear with teeth, hub and spokes. */
export function gear(cx, cy, r, teeth = 9, fill = 'url(#brassRim)', rot = 0, cls = '') {
  let path = '';
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * TAU + rot;
    const w = TAU / teeth;
    const pts = [
      [cx + r * Math.cos(a), cy + r * Math.sin(a)],
      [cx + r * 1.24 * Math.cos(a + w * 0.2), cy + r * 1.24 * Math.sin(a + w * 0.2)],
      [cx + r * 1.24 * Math.cos(a + w * 0.52), cy + r * 1.24 * Math.sin(a + w * 0.52)],
      [cx + r * Math.cos(a + w * 0.74), cy + r * Math.sin(a + w * 0.74)],
    ];
    path += (i === 0 ? 'M' : 'L') + pts.map((p) => p.map(f).join(' ')).join(' L') + ' ';
  }
  let spokes = '';
  for (let i = 0; i < 4; i++) {
    const [x, y] = polar(cx, cy, r * 0.72, i / 4 + rot / TAU);
    spokes += `<line x1="${cx}" y1="${cy}" x2="${f(x)}" y2="${f(y)}" stroke="#6b4a1e" stroke-width="${f(r * 0.16)}"/>`;
  }
  return `<g class="${cls}" style="transform-origin:${cx}px ${cy}px">
    <path d="${path}Z" fill="${fill}" stroke="#54380d" stroke-width="1.6"/>
    <circle cx="${cx}" cy="${cy}" r="${f(r * 0.78)}" fill="none" stroke="#6b4a1e" stroke-width="${f(r * 0.1)}" opacity=".65"/>
    ${spokes}
    <circle cx="${cx}" cy="${cy}" r="${f(r * 0.34)}" fill="#2e1c08" stroke="#8a5f16" stroke-width="2"/>
    <circle cx="${cx}" cy="${cy}" r="${f(r * 0.13)}" fill="url(#brassBall)"/>
  </g>`;
}

/** Wood-grain strokes inside a plank rectangle. */
function grain(x, y, w, h, n, seed, vertical = true) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const t = rnd(seed + i);
    const t2 = rnd(seed + 100 + i);
    if (vertical) {
      const gx = x + 4 + t * (w - 8);
      s += `<path d="M${f(gx)} ${y + 4} q ${f((t2 - 0.5) * 9)} ${f(h * 0.33)} ${f((t - 0.5) * 6)} ${f(h * 0.66)} q ${f((0.5 - t2) * 8)} ${f(h * 0.2)} 0 ${f(h - 8)}" fill="none" stroke="#000" stroke-width="1.1" opacity=".16"/>`;
    } else {
      const gy = y + 3 + t * (h - 6);
      s += `<path d="M${x + 4} ${f(gy)} q ${f(w * 0.33)} ${f((t2 - 0.5) * 5)} ${f(w * 0.66)} 0 t ${f(w - 8)} 0" fill="none" stroke="#000" stroke-width="1.1" opacity=".15"/>`;
    }
  }
  return s;
}

/** One of the three padlocks bolted down the oak door. */
function doorLock(cx, cy, open, label) {
  const glow = open
    ? `<circle class="glow-pulse" cx="${cx}" cy="${cy}" r="46" fill="url(#openGlow)"/>
       <path class="sparkle" d="M${cx-34} ${cy-30} l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3Z" fill="#eaffd6"/>
       <path class="sparkle d2" d="M${cx+32} ${cy+18} l2.4 6.4 6.4 2.4 -6.4 2.4 -2.4 6.4 -2.4 -6.4 -6.4 -2.4 6.4 -2.4Z" fill="#fff3d6"/>`
    : `<circle class="glow-pulse slow" cx="${cx}" cy="${cy}" r="40" fill="url(#lockGlow)"/>`;
  const shackle = open
    ? `<path d="M ${cx - 14} ${cy - 6} v-15 a14 14 0 0 1 27 -5" fill="none" stroke="url(#steel)" stroke-width="7" stroke-linecap="round"/>`
    : `<path d="M ${cx - 14} ${cy - 6} v-13 a14 14 0 0 1 28 0 v13" fill="none" stroke="url(#steel)" stroke-width="7"/>`;
  return `<g>${glow}
    <rect x="${cx - 29}" y="${cy - 38}" width="58" height="74" rx="9" fill="#1d1206" stroke="#8a5f16" stroke-width="2"/>
    <circle cx="${cx - 21}" cy="${cy - 30}" r="2.6" fill="#c9962e"/><circle cx="${cx + 21}" cy="${cy - 30}" r="2.6" fill="#c9962e"/>
    <circle cx="${cx - 21}" cy="${cy + 28}" r="2.6" fill="#c9962e"/><circle cx="${cx + 21}" cy="${cy + 28}" r="2.6" fill="#c9962e"/>
    ${shackle}
    <rect x="${cx - 21}" y="${cy - 8}" width="42" height="38" rx="7" fill="${open ? 'url(#openBody)' : 'url(#brassRim)'}" stroke="#3a250d" stroke-width="2"/>
    <rect x="${cx - 21}" y="${cy - 8}" width="42" height="9" rx="4" fill="#fff" opacity=".22"/>
    <circle cx="${cx}" cy="${cy + 7}" r="5.5" fill="#170e05"/>
    <path d="M ${cx - 2.6} ${cy + 7} h5.2 l1.8 13 h-8.8 Z" fill="#170e05"/>
    <text x="${cx}" y="${cy + 52}" font-size="11" letter-spacing="2" fill="${open ? '#c4f09a' : '#f0d49a'}" text-anchor="middle" font-family="Georgia,serif">${label}</text>
  </g>`;
}

/** The safe under the bench: riveted steel, glowing keypad display. */
function safeBox(x, y, w, h, open) {
  let keys = '';
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 3; col++) {
      keys += `<rect x="${f(x + w * 0.6 + col * w * 0.125)}" y="${f(y + h * 0.32 + row * h * 0.155)}" width="${f(w * 0.095)}" height="${f(h * 0.115)}" rx="2.5" fill="url(#steel)" stroke="#14171b" stroke-width=".8"/>`;
    }
  }
  let rivets = '';
  for (const [rx, ry] of [[10, 10], [w - 10, 10], [10, h - 10], [w - 10, h - 10]]) {
    rivets += `<circle cx="${x + rx}" cy="${y + ry}" r="3" fill="#9aa2ab" stroke="#14171b"/>`;
  }
  return `<g>
    <ellipse cx="${x + w / 2}" cy="${y + h + 8}" rx="${w * 0.58}" ry="10" fill="#000" opacity=".45"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="url(#safeSteel)" stroke="#0c0e11" stroke-width="3"/>
    <rect x="${x + 8}" y="${y + 8}" width="${w - 16}" height="${h - 16}" rx="7" fill="${open ? '#0d140c' : 'url(#safeDoor)'}" stroke="#0c0e11" stroke-width="2"/>
    ${open ? `<ellipse cx="${x + w * 0.3}" cy="${y + h * 0.52}" rx="${w * 0.2}" ry="${h * 0.3}" fill="url(#openGlow)"/>
      <text x="${x + w * 0.3}" y="${y + h * 0.6}" font-size="15" fill="#c4f09a" text-anchor="middle" font-family="Georgia,serif" font-style="italic">empty</text>` : ''}
    <g class="${open ? 'wheel-turn' : ''}" style="transform-origin:${x + w * 0.3}px ${y + h * 0.44}px"><circle cx="${x + w * 0.3}" cy="${y + h * 0.44}" r="${w * 0.16}" fill="none" stroke="url(#steel)" stroke-width="6"/>
    <circle cx="${x + w * 0.3}" cy="${y + h * 0.44}" r="5.5" fill="#c8ccd2"/>
    <line x1="${x + w * 0.3}" y1="${y + h * 0.44}" x2="${x + w * 0.3 + w * 0.11}" y2="${y + h * 0.44 - h * 0.11}" stroke="#c8ccd2" stroke-width="4" stroke-linecap="round"/></g>
    <rect x="${x + w * 0.58}" y="${y + h * 0.1}" width="${w * 0.36}" height="${h * 0.15}" rx="3" fill="#04120d" stroke="#1e6a52" stroke-width="1.5"/>
    <text x="${x + w * 0.76}" y="${y + h * 0.215}" font-size="${h * 0.115}" fill="#8ff0d8" text-anchor="middle" font-family="monospace" letter-spacing="3" class="safe-display">${open ? 'OPEN' : '····'}</text>
    ${keys}${rivets}
  </g>`;
}

/** Arched moonlit window: rooftops, lit windows, curtains, the cat. */
function windowScene() {
  let stars = '';
  for (let i = 0; i < 42; i++) {
    const x = 52 + rnd(i * 3 + 1) * 164;
    const y = 58 + rnd(i * 3 + 2) * 230;
    const r = 0.8 + rnd(i * 3 + 3) * 1.7;
    stars += `<circle class="twinkle" style="animation-delay:${f(rnd(i+21)*3)}s" cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#e8f4ff" opacity="${f(0.35 + rnd(i + 9) * 0.6)}"/>`;
  }
  let lit = '';
  const wins = [[76, 300], [104, 316], [150, 306], [186, 318], [124, 330], [200, 296]];
  wins.forEach(([x, y], i) => { lit += `<rect class="${i === 2 ? 'win-flicker' : ''}" x="${x}" y="${y}" width="8" height="10" fill="#ffca6a" opacity=".92"/>`; });
  return `<g>
    <path d="M30 356 V118 Q30 40 132 40 Q234 40 234 118 V356 Z" fill="#241505"/>
    <path d="M42 350 V122 Q42 52 132 52 Q222 52 222 122 V350 Z" fill="url(#nightSky)"/>
    ${stars}
    <circle cx="176" cy="112" r="46" fill="url(#moonGlow)"/>
    <circle cx="176" cy="112" r="27" fill="#f7efD6"/>
    <circle cx="166" cy="104" r="5" fill="#ddd2b2" opacity=".7"/><circle cx="186" cy="122" r="4" fill="#ddd2b2" opacity=".6"/>
    <circle cx="163" cy="101" r="23" fill="#10283f" opacity=".92"/>
    <g class="cloud-drift" fill="#cfe8ff" opacity=".16"><ellipse cx="92" cy="128" rx="46" ry="11"/><ellipse cx="120" cy="118" rx="34" ry="9"/></g>
    <g class="cloud-drift slow" fill="#cfe8ff" opacity=".12"><ellipse cx="196" cy="196" rx="40" ry="9"/><ellipse cx="222" cy="188" rx="26" ry="7"/></g>
    <path class="shooting-star" d="M70 84 L118 62" stroke="#fff8e6" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M42 312 L84 272 L118 300 L152 274 L188 298 L222 278 L222 350 L42 350 Z" fill="#081826"/>
    <path d="M42 332 L96 300 L140 326 L186 304 L222 326 L222 350 L42 350 Z" fill="#050f18"/>
    ${lit}
    <path d="M132 52 V350 M42 196 H222 M52 122 Q132 88 212 122" stroke="#241505" stroke-width="8" fill="none"/>
    <path d="M30 356 V104 Q34 52 84 42 C66 140 64 250 82 356 Z" fill="url(#curtain)"/>
    <path d="M234 356 V104 Q230 52 180 42 C198 140 200 250 182 356 Z" fill="url(#curtain)"/>
    <path d="M48 90 C40 180 42 270 56 348 M216 90 C224 180 222 270 208 348" stroke="#93313c" stroke-width="5" fill="none" opacity=".8"/>
    <path d="M66 356 q-2 -14 10 -16 l-6 16 Z M198 356 q2 -14 -10 -16 l6 16 Z" fill="#d9a441"/>
    <rect x="20" y="352" width="224" height="15" rx="4" fill="#3a2008"/>
    <rect x="20" y="352" width="224" height="5" rx="2" fill="#6b4a1e"/>
    <path d="M100 352 q2 -24 20 -27 q2 -11 13 -11 q10 0 11 11 q15 4 13 27 Z" fill="#04090f"/>
    <path class="cat-tail" style="transform-origin:156px 350px" d="M156 350 q24 2 27 -20" stroke="#04090f" stroke-width="7" fill="none" stroke-linecap="round"/>
    <g class="cat-eyes" style="transform-origin:132px 324px"><circle cx="126" cy="324" r="2.6" fill="#ffd97a"/><circle cx="138" cy="324" r="2.6" fill="#ffd97a"/></g>
  </g>`;
}

/** The painting in an ornate gilt frame — three glowing symbols. */
function painting() {
  return `<g>
    <rect x="258" y="192" width="204" height="158" rx="8" fill="#000" opacity=".4"/>
    <rect x="254" y="186" width="204" height="158" rx="8" fill="url(#giltFrame)"/>
    <rect x="264" y="196" width="184" height="138" fill="#3a250d"/>
    <rect x="270" y="202" width="172" height="126" fill="url(#paintSky)"/>
    <circle cx="312" cy="242" r="30" fill="url(#moonGlow)"/>
    <circle cx="312" cy="242" r="16" fill="#f7efd6"/><circle cx="304" cy="236" r="13" fill="#1d3d55"/>
    ${gear(356, 246, 16, 8, 'url(#brassRim)', 0.3, 'spin-slow')}
    <circle class="glow-pulse slow" cx="402" cy="240" r="26" fill="url(#lockGlow)"/>
    <path d="M402 216 l7 17 18 2 -13 12 4 18 -16 -9 -16 9 4 -18 -13 -12 18 -2 Z" fill="#ffd97a" stroke="#8a5f16" stroke-width="1.6"/>
    <path d="M270 328 L318 284 L360 314 L398 288 L442 322 L442 328 Z" fill="#12291b"/>
    <path d="M270 328 L318 284 L342 302 L306 328 Z" fill="#1a3a26"/>
    <text class="symbol-glow" x="312" y="310" font-size="26" fill="#e8f4ff" text-anchor="middle">☾</text>
    <text class="symbol-glow d2" x="356" y="312" font-size="24" fill="#ffd97a" text-anchor="middle">⚙</text>
    <text class="symbol-glow d3" x="402" y="310" font-size="24" fill="#ffe9bb" text-anchor="middle">★</text>
    <rect x="270" y="202" width="172" height="126" fill="url(#canvasSheen)"/>
    <g fill="#f0cd7e"><circle cx="262" cy="194" r="5"/><circle cx="450" cy="194" r="5"/><circle cx="262" cy="336" r="5"/><circle cx="450" cy="336" r="5"/></g>
    <rect x="330" y="348" width="108" height="18" rx="3" fill="#1d1206" stroke="#8a5f16"/>
    <text x="384" y="361" font-size="11.5" fill="#f0d49a" text-anchor="middle" font-family="Georgia,serif" font-style="italic">“as painted, so turned”</text>
  </g>`;
}

/** Grandfather clock: arched hood, columns, glass pendulum case. */
function grandfatherClock(wound, set) {
  const swing = 0;
  return `<g>
    <ellipse cx="666" cy="572" rx="74" ry="13" fill="#000" opacity=".5"/>
    <rect x="608" y="96" width="116" height="470" rx="12" fill="url(#darkOak)" stroke="#120a02" stroke-width="3"/>
    ${grain(612, 100, 108, 460, 7, 41)}
    <path d="M598 108 Q666 34 734 108 L734 122 L598 122 Z" fill="url(#darkOak)" stroke="#120a02" stroke-width="3"/>
    <circle cx="666" cy="58" r="10" fill="url(#brassBall)" stroke="#5f3f0c"/>
    <path d="M630 104 a36 20 0 0 1 72 0 Z" fill="#10283f" stroke="#8a5f16" stroke-width="2"/>
    <circle cx="652" cy="94" r="6" fill="#f7efd6"/><circle cx="648" cy="92" r="5" fill="#10283f"/>
    <circle cx="678" cy="90" r="1.8" fill="#e8f4ff"/><circle cx="690" cy="97" r="1.4" fill="#e8f4ff"/>
    <circle cx="612" cy="96" r="7" fill="url(#brassBall)"/><circle cx="720" cy="96" r="7" fill="url(#brassBall)"/>
    <rect x="618" y="120" width="12" height="430" rx="6" fill="#573716"/><rect x="702" y="120" width="12" height="430" rx="6" fill="#573716"/>
    ${clockFace(666, 176, 44, set ? 6 : 11, set ? 5 : 47)}
    <rect x="632" y="236" width="68" height="252" rx="32" fill="#0a0703" stroke="#8a5f16" stroke-width="3"/>
    <rect x="640" y="256" width="11" height="128" rx="5" fill="url(#brassRim)"/><rect x="681" y="256" width="11" height="128" rx="5" fill="url(#brassRim)"/>
    <g class="${wound ? 'pendulum' : ''}" style="transform-origin:666px 246px">
      <line x1="666" y1="246" x2="666" y2="424" stroke="#d9a441" stroke-width="4"/>
      <circle cx="666" cy="442" r="22" fill="url(#brassBall)" stroke="#5f3f0c" stroke-width="2"/>
      <circle cx="658" cy="434" r="6" fill="#fff3d6" opacity=".8"/>
    </g>
    <path d="M642 252 L664 252 L648 470 L638 470 Z" fill="#cfe8ff" opacity=".09"/>
    <rect x="622" y="496" width="88" height="46" rx="6" fill="#241505" stroke="#8a5f16" stroke-width="2"/>
    ${set ? '<rect x="630" y="504" width="72" height="30" rx="4" fill="#0d140c"/><text x="666" y="525" font-size="13" fill="#c4f09a" text-anchor="middle" font-family="Georgia,serif" font-style="italic">drawer open</text>'
      : '<circle cx="666" cy="519" r="6" fill="url(#brassBall)"/>'}
    <rect x="600" y="546" width="132" height="18" rx="5" fill="#1d1003"/>
  </g>`;
}

/** The oak door: stone arch, iron bands, three glowing locks, dawn light. */
function oakDoor(locks) {
  const openCount = locks.filter(Boolean).length;
  let planks = '';
  for (let i = 0; i < 5; i++) {
    planks += `<rect x="${772 + i * 32}" y="92" width="30" height="462" fill="${i % 2 ? '#4c2f12' : '#5a3a18'}" stroke="#1d1003" stroke-width="2"/>`;
    planks += grain(772 + i * 32, 96, 30, 454, 3, 60 + i * 7);
  }
  let rivets = '';
  for (const y of [142, 302, 462]) {
    for (let i = 0; i < 6; i++) rivets += `<circle cx="${784 + i * 29}" cy="${y}" r="3.4" fill="#9aa2ab" stroke="#14171b"/>`;
  }
  const dawn = openCount === 3
    ? `<path d="M772 554 L932 554 L960 720 L700 720 Z" fill="url(#dawnSpill)"/>
       <rect x="772" y="92" width="160" height="462" fill="url(#dawnDoor)" opacity=".55"/>
       <g class="dawn-rays" fill="#ffe9bb"><path d="M852 320 L700 720 L770 720Z" opacity=".14"/><path d="M852 320 L850 720 L920 720Z" opacity=".18"/><path d="M852 320 L960 620 L960 720Z" opacity=".12"/></g>`
    : `<rect class="light-leak" x="772" y="548" width="160" height="${3 + openCount * 2}" fill="#ffd97a" opacity="${0.25 + openCount * 0.22}"/>`;
  return `<g>
    <path d="M748 572 V150 Q748 56 852 56 Q956 56 956 150 V572 Z" fill="#241a10"/>
    <path d="M760 572 V152 Q760 68 852 68 Q944 68 944 152 V572 Z" fill="#170e05"/>
    ${planks}
    <rect x="772" y="132" width="160" height="20" fill="url(#ironBand)"/>
    <rect x="772" y="292" width="160" height="20" fill="url(#ironBand)"/>
    <rect x="772" y="452" width="160" height="20" fill="url(#ironBand)"/>
    ${rivets}
    ${dawn}
    ${doorLock(852, 216, locks[0], locks[0] ? 'I · OPEN' : 'LOCK I')}
    ${doorLock(852, 376, locks[1], locks[1] ? 'II · OPEN' : 'LOCK II')}
    ${doorLock(852, 514, locks[2], locks[2] ? 'III · OPEN' : 'LOCK III')}
    <g fill="#14171b" stroke="#4a5058"><rect x="766" y="168" width="16" height="34" rx="3"/><rect x="766" y="330" width="16" height="34" rx="3"/><rect x="766" y="486" width="16" height="34" rx="3"/></g>
    <circle cx="796" cy="376" r="14" fill="none" stroke="url(#brassRim)" stroke-width="6"/>
    <circle cx="796" cy="360" r="5" fill="#8a5f16"/>
  </g>`;
}

/** Workbench: lamp cone, toolbox, ledger, tools, candle, drawers. */
function workbench() {
  return `<g>
    <ellipse cx="412" cy="584" rx="230" ry="20" fill="#000" opacity=".45"/>
    <path class="lamp-flicker" d="M300 392 L150 560 L560 560 L356 392 Z" fill="url(#lampCone)"/>
    <rect x="232" y="452" width="368" height="22" rx="6" fill="url(#benchTop)" stroke="#1d1003" stroke-width="2"/>
    ${grain(236, 454, 360, 18, 4, 81, false)}
    <rect x="248" y="474" width="28" height="100" fill="#2e1c08"/><rect x="550" y="474" width="28" height="100" fill="#2e1c08"/>
    <rect x="248" y="540" width="330" height="14" fill="#241505"/>
    <path d="M262 452 l26 -78 h14 l-14 78 Z" fill="#1c242e"/>
    <path d="M256 382 l74 -26 14 38 -74 20 Z" fill="#14402f" stroke="#0a241a" stroke-width="2"/>
    <path d="M268 400 l60 -16 -6 13 -50 11 Z" fill="#ffca6a"/>
    <circle cx="312" cy="402" r="17" fill="#ffe6a8"/>
    <circle class="lamp-flicker" cx="312" cy="402" r="44" fill="url(#lampGlow)"/>
    <rect x="394" y="412" width="96" height="40" rx="7" fill="url(#toolboxRed)" stroke="#380f14" stroke-width="2"/>
    <path d="M420 412 a22 15 0 0 1 44 0" fill="none" stroke="#22262c" stroke-width="6"/>
    <rect x="430" y="427" width="24" height="15" rx="3" fill="url(#brassRim)" stroke="#5f3f0c"/>
    <g transform="rotate(-5 534 432)">
      <rect x="498" y="410" width="76" height="44" rx="4" fill="#e9d5a8" stroke="#8a5f16" stroke-width="2"/>
      <line x1="536" y1="410" x2="536" y2="454" stroke="#8a5f16" stroke-width="2"/>
      <path d="M506 422 h22 M506 432 h22 M506 442 h15 M544 422 h22 M544 432 h22 M544 442 h15" stroke="#7a5a28" stroke-width="2.4"/>
    </g>
    ${gear(348, 438, 14, 9, 'url(#brassRim)', 0.4, 'spin-slow')}${gear(378, 446, 9, 8, 'url(#brassRim)', 1.1, 'spin-rev')}
    <g stroke="#c8ccd2" stroke-width="3.4" stroke-linecap="round">
      <line x1="330" y1="452" x2="366" y2="446"/><line x1="352" y1="452" x2="384" y2="440"/>
    </g>
    <g><rect x="584" y="428" width="24" height="24" rx="4" fill="#7d2430" stroke="#47151d" stroke-width="2"/>
    <path d="M608 434 q12 6 0 13" fill="none" stroke="#7d2430" stroke-width="4"/>
    <path class="steam" d="M592 424 q-4 -10 2 -18 q5 -7 1 -14" fill="none" stroke="#e8f4ff" stroke-width="2.6" stroke-linecap="round"/>
    <path class="steam d2" d="M601 424 q4 -9 -1 -16 q-4 -7 1 -13" fill="none" stroke="#e8f4ff" stroke-width="2.2" stroke-linecap="round"/></g>
    <rect x="258" y="486" width="156" height="70" rx="7" fill="url(#darkOak)" stroke="#170e05" stroke-width="2"/>
    <line x1="258" y1="521" x2="414" y2="521" stroke="#170e05" stroke-width="3"/>
    <rect x="268" y="494" width="136" height="20" rx="4" fill="none" stroke="#6b4a1e" stroke-width="1.6"/>
    <rect x="268" y="529" width="136" height="20" rx="4" fill="none" stroke="#6b4a1e" stroke-width="1.6"/>
    <circle cx="336" cy="504" r="6" fill="url(#brassBall)"/><circle cx="336" cy="539" r="6" fill="url(#brassBall)"/>
  </g>`;
}

/** Candle on the shelf + books, jars, pocket watches. */
function shelfClutter() {
  const book = (x, h, c) => `<rect x="${x}" y="${202 - h}" width="14" height="${h}" rx="2" fill="${c}" stroke="#120a02"/>
    <line x1="${x + 2}" y1="${202 - h + 7}" x2="${x + 12}" y2="${202 - h + 7}" stroke="#d9a441" stroke-width="1.6"/>`;
  return `<g>
    ${book(484, 46, '#5c1f24')}${book(500, 54, '#14402f')}${book(516, 42, '#1d3d55')}${book(532, 50, '#6b4a1e')}${book(548, 38, '#3d2a4a')}
    <rect x="574" y="164" width="27" height="38" rx="6" fill="#9fd8d2" opacity=".4" stroke="#7fd4c9"/>
    ${gear(587, 184, 9, 8, 'url(#brassRim)', 0, 'spin-slow')}
    <rect x="466" y="202" width="150" height="12" rx="3" fill="#3a2008"/>
    <rect x="466" y="202" width="150" height="4" rx="2" fill="#6b4a1e"/>
    <circle class="candle-flicker" cx="452" cy="168" r="34" fill="url(#candleGlow)"/>
    <rect x="446" y="176" width="12" height="26" rx="3" fill="#f0dfba"/>
    <path class="flame" style="transform-origin:452px 174px" d="M452 156 q7 10 0 18 q-7 -8 0 -18" fill="#ffca6a"/>
    <circle cx="452" cy="166" r="3.4" fill="#fff3d6"/>
    <path d="M452 202 v-4" stroke="#3a2a10" stroke-width="2"/>
    <g class="watch-sway" style="transform-origin:640px 214px">
      <path d="M640 214 q-3 26 0 44" fill="none" stroke="#d9a441" stroke-width="2" stroke-dasharray="3 3"/>
      <circle cx="640" cy="272" r="15" fill="url(#brassRim)" stroke="#5f3f0c" stroke-width="2"/>
      <circle cx="640" cy="272" r="11.5" fill="#f8eed4"/>
      <line x1="640" y1="272" x2="640" y2="264" stroke="#1d1003" stroke-width="2"/>
      <line x1="640" y1="272" x2="646" y2="276" stroke="#6e4306" stroke-width="1.8"/>
    </g>
  </g>`;
}

/** Lush fern on a stool — something glints in the soil. */
function plant() {
  let leaves = '';
  const leaf = (len, rot, c) =>
    `<path d="M0 0 Q ${len * 0.5} ${-len * 0.26} ${len} 0 Q ${len * 0.5} ${len * 0.2} 0 0" fill="${c}" transform="translate(154 492) rotate(${rot})"/>`;
  const specs = [[96, -132, '#1f5230'], [104, -48, '#2e6b3e'], [110, -90, '#265733'], [84, -166, '#173d24'],
    [84, -14, '#173d24'], [92, -68, '#357a46'], [92, -112, '#2e6b3e'], [76, -84, '#3f8a52'], [70, -58, '#357a46']];
  for (const [l, r, c] of specs) leaves += leaf(l, r, c);
  return `<g>
    <ellipse cx="154" cy="624" rx="76" ry="12" fill="#000" opacity=".5"/>
    <rect x="100" y="552" width="108" height="15" rx="4" fill="#3a2008"/>
    <rect x="112" y="567" width="13" height="54" fill="#2e1c08"/><rect x="183" y="567" width="13" height="54" fill="#2e1c08"/>
    <g class="fern-sway" style="transform-origin:154px 492px">${leaves}</g>
    <path d="M110 496 h88 l-11 60 h-66 Z" fill="url(#terracotta)" stroke="#471f0d" stroke-width="2"/>
    <rect x="103" y="484" width="102" height="19" rx="6" fill="#b35a30" stroke="#471f0d" stroke-width="2"/>
    <ellipse cx="154" cy="490" rx="43" ry="7" fill="#1d1003"/>
    <circle cx="174" cy="487" r="4" fill="#ffd97a"/><circle class="glow-pulse" cx="174" cy="487" r="9" fill="url(#lockGlow)"/><path class="sparkle" d="M174 474 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2Z" fill="#fff3d6"/>
  </g>`;
}

/** Render the full room for the given lock/wound/safe state. */
export function renderRoom(state) {
  const locks = [state.locks.iron, state.locks.rings, state.locks.gear];
  let floorLines = '';
  for (let i = 0; i < 11; i++) {
    floorLines += `<line x1="${i * 108 - 80}" y1="720" x2="${300 + i * 40}" y2="566" stroke="#170e05" stroke-width="3"/>`;
  }
  for (let i = 0; i < 4; i++) {
    floorLines += `<line x1="0" y1="${592 + i * 36}" x2="960" y2="${592 + i * 36}" stroke="#170e05" stroke-width="2" opacity=".55"/>`;
  }
  let motes = '';
  for (let i = 0; i < 46; i++) {
    const x = 60 + rnd(i * 5 + 1) * 840;
    const y = 50 + rnd(i * 5 + 2) * 500;
    motes += `<circle class="mote" style="animation-delay:${f(rnd(i+31)*9)}s;animation-duration:${f(7+rnd(i+41)*7)}s" cx="${f(x)}" cy="${f(y)}" r="${f(0.9 + rnd(i + 3) * 1.8)}" fill="#ffe6a8" opacity="${f(0.14 + rnd(i + 7) * 0.4)}"/>`;
  }
  let rugDiamonds = '';
  for (let i = 0; i < 9; i++) {
    const x = 250 + i * 55;
    rugDiamonds += `<path d="M${x} 648 l13 12 l-13 12 l-13 -12 Z" fill="none" stroke="#d9a441" stroke-width="2" opacity=".75"/>`;
  }
  return `<svg viewBox="0 26 960 634" preserveAspectRatio="xMidYMid slice" role="img"
      aria-label="A lamplit clockmaker workshop at midnight: moonlit arched window, a wall of clocks stopped at 11:47, a gilt painting of three symbols, a safe with a keypad, a grandfather clock, and an oak door with three glowing locks.">
    <defs>
      <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#1d3d47"/><stop offset=".5" stop-color="#24352e"/><stop offset="1" stop-color="#33240f"/>
      </linearGradient>
      <pattern id="wallpaper" width="46" height="46" patternUnits="userSpaceOnUse">
        <path d="M23 4 L42 23 L23 42 L4 23 Z" fill="none" stroke="#d9a441" stroke-width="1" opacity=".13"/>
        <circle cx="23" cy="23" r="2.2" fill="#d9a441" opacity=".16"/>
      </pattern>
      <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#081e36"/><stop offset=".65" stop-color="#14405e"/><stop offset="1" stop-color="#2a5a74"/>
      </linearGradient>
      <linearGradient id="paintSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#16324a"/><stop offset=".6" stop-color="#274b63"/><stop offset="1" stop-color="#8a5f16"/>
      </linearGradient>
      <linearGradient id="canvasSheen" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity=".14"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/>
      </linearGradient>
      <radialGradient id="lampGlow"><stop offset="0" stop-color="#ffca6a" stop-opacity=".6"/><stop offset="1" stop-color="#ffca6a" stop-opacity="0"/></radialGradient>
      <radialGradient id="candleGlow"><stop offset="0" stop-color="#ffb84d" stop-opacity=".75"/><stop offset="1" stop-color="#ffb84d" stop-opacity="0"/></radialGradient>
      <radialGradient id="moonGlow"><stop offset="0" stop-color="#cfe8ff" stop-opacity=".55"/><stop offset="1" stop-color="#cfe8ff" stop-opacity="0"/></radialGradient>
      <radialGradient id="lockGlow"><stop offset="0" stop-color="#ffd97a" stop-opacity=".34"/><stop offset="1" stop-color="#ffd97a" stop-opacity="0"/></radialGradient>
      <radialGradient id="openGlow"><stop offset="0" stop-color="#9be15d" stop-opacity=".4"/><stop offset="1" stop-color="#9be15d" stop-opacity="0"/></radialGradient>
      <linearGradient id="lampCone" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffca6a" stop-opacity=".3"/><stop offset="1" stop-color="#ffca6a" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="moonShaft" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#bfe0ff" stop-opacity=".3"/><stop offset="1" stop-color="#bfe0ff" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="dawnSpill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffd97a" stop-opacity=".65"/><stop offset="1" stop-color="#ffd97a" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="dawnDoor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffe9bb"/><stop offset="1" stop-color="#ff9a4d"/>
      </linearGradient>
      <radialGradient id="clockFace"><stop offset="0" stop-color="#f8eed4"/><stop offset=".75" stop-color="#efdcb4"/><stop offset="1" stop-color="#cdb083"/></radialGradient>
      <linearGradient id="brassRim" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffe6a8"/><stop offset=".45" stop-color="#d9a441"/><stop offset="1" stop-color="#8a5f16"/>
      </linearGradient>
      <radialGradient id="brassBall"><stop offset="0" stop-color="#fff3d6"/><stop offset=".55" stop-color="#e8b84d"/><stop offset="1" stop-color="#7a4d08"/></radialGradient>
      <linearGradient id="giltFrame" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#f0cd7e"/><stop offset=".5" stop-color="#a8741f"/><stop offset="1" stop-color="#6e4306"/>
      </linearGradient>
      <linearGradient id="steel" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#eef1f4"/><stop offset=".5" stop-color="#aab2bb"/><stop offset="1" stop-color="#6e767f"/>
      </linearGradient>
      <linearGradient id="ironBand" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#4a5058"/><stop offset=".5" stop-color="#262b31"/><stop offset="1" stop-color="#14171b"/>
      </linearGradient>
      <linearGradient id="safeSteel" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#4a5158"/><stop offset="1" stop-color="#22262c"/>
      </linearGradient>
      <linearGradient id="safeDoor" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#454c54"/><stop offset="1" stop-color="#2b3037"/>
      </linearGradient>
      <linearGradient id="openBody" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#c4f09a"/><stop offset="1" stop-color="#5d7a2e"/>
      </linearGradient>
      <linearGradient id="darkOak" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#4c2f12"/><stop offset=".5" stop-color="#3a2008"/><stop offset="1" stop-color="#2a1806"/>
      </linearGradient>
      <linearGradient id="benchTop" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#7a5222"/><stop offset="1" stop-color="#4c2f12"/>
      </linearGradient>
      <linearGradient id="toolboxRed" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#9a343f"/><stop offset="1" stop-color="#5c1f24"/>
      </linearGradient>
      <linearGradient id="terracotta" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#b35a30"/><stop offset="1" stop-color="#7a3a1c"/>
      </linearGradient>
      <linearGradient id="curtain" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#47151d"/><stop offset=".55" stop-color="#7d2430"/><stop offset="1" stop-color="#47151d"/>
      </linearGradient>
      <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#54360f"/><stop offset="1" stop-color="#1d1003"/>
      </linearGradient>
      <radialGradient id="vignette" cx=".5" cy=".46" r=".78">
        <stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".62"/>
      </radialGradient>
      <filter id="grainF"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7"/>
        <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .5 0"/></filter>
    </defs>

    <rect width="960" height="720" fill="url(#wall)"/>
    <rect width="960" height="566" fill="url(#wallpaper)"/>
    <path d="M0 0 H120 L196 566 H0 Z" fill="#0d1c22" opacity=".55"/>
    <path d="M960 0 H852 L800 566 H960 Z" fill="#120c05" opacity=".5"/>
    <rect width="960" height="34" fill="#120a02"/>
    <rect x="150" y="0" width="26" height="40" fill="#241505"/><rect x="470" y="0" width="26" height="40" fill="#241505"/><rect x="740" y="0" width="26" height="40" fill="#241505"/>
    <rect x="0" y="512" width="960" height="54" fill="#2a1a08"/>
    <rect x="0" y="512" width="960" height="7" fill="#6b4a1e"/>
    <path d="M0 540 H960" stroke="#170e05" stroke-width="3"/>
    <rect x="0" y="566" width="960" height="154" fill="url(#floor)"/>
    ${floorLines}
    <ellipse cx="480" cy="662" rx="318" ry="48" fill="#47151d"/>
    <ellipse cx="480" cy="662" rx="318" ry="48" fill="none" stroke="#d9a441" stroke-width="2.4"/>
    <ellipse cx="480" cy="662" rx="282" ry="40" fill="#5c1f24"/>
    <ellipse cx="480" cy="662" rx="282" ry="40" fill="none" stroke="#d9a441" stroke-width="2" stroke-dasharray="12 8"/>
    ${rugDiamonds}
    <path class="shaft-shimmer" d="M70 120 L230 90 L560 566 L250 600 Z" fill="url(#moonShaft)"/>
    <ellipse cx="420" cy="586" rx="190" ry="26" fill="#bfe0ff" opacity=".1"/>

    ${windowScene()}

    ${gear(258, 92, 26, 10, 'url(#brassRim)', 0.2, 'spin-slow')}
    ${gear(636, 84, 20, 9, 'url(#brassRim)', 0.9, 'spin-rev')}
    ${clockFace(316, 84, 37, 11, 47)}
    ${clockFace(402, 70, 28, 11, 47, { rim: '#5c1f24' })}
    ${clockFace(486, 88, 41, 11, 47)}
    ${clockFace(574, 66, 24, 11, 47, { rim: '#14402f' })}
    <g stroke="#8a5f16" stroke-width="2"><line x1="262" y1="34" x2="262" y2="66"/><line x1="700" y1="34" x2="700" y2="72"/></g>
    ${clockFace(262, 84, 17, 11, 47)}
    ${clockFace(700, 92, 19, 11, 47)}
    <rect x="306" y="132" width="196" height="22" rx="4" fill="#170e05" stroke="#8a5f16"/>
    <text x="404" y="147" font-size="13" fill="#f0d49a" text-anchor="middle" font-family="Georgia,serif" font-style="italic">every clock stopped at 11:47</text>

    ${shelfClutter()}
    ${painting()}
    ${grandfatherClock(state.flags.clockWound, state.flags.clockSet)}
    ${oakDoor(locks)}
    ${workbench()}
    ${safeBox(438, 484, 132, 94, state.flags.safeOpen)}
    ${plant()}

    <g class="chandelier-sway" style="transform-origin:560px 34px">
      <line x1="560" y1="34" x2="560" y2="58" stroke="#120a02" stroke-width="4"/>
      <path d="M524 92 L560 54 L596 92 Z" fill="#14402f" stroke="#0a241a" stroke-width="2"/>
      <circle cx="560" cy="98" r="12" fill="#ffe6a8"/>
      <ellipse class="lamp-flicker" cx="560" cy="116" rx="150" ry="92" fill="url(#lampGlow)"/>
    </g>
    <g stroke="#e8f4ff" fill="none" opacity=".28">
      <path d="M0 34 L86 34 M0 34 L62 78 M0 34 L0 104 M14 34 Q40 52 58 44 M6 62 Q34 72 44 62 M2 88 Q22 90 30 80"/>
    </g>
    <ellipse cx="330" cy="606" rx="170" ry="24" fill="#ffca6a" opacity=".08"/>
    <ellipse cx="852" cy="596" rx="110" ry="20" fill="#ffd97a" opacity=".1"/>
    <g><rect x="614" y="548" width="52" height="13" rx="3" fill="#5c1f24" stroke="#120a02"/>
    <rect x="620" y="535" width="44" height="13" rx="3" fill="#14402f" stroke="#120a02"/>
    <rect x="626" y="522" width="36" height="13" rx="3" fill="#1d3d55" stroke="#120a02"/>
    <line x1="620" y1="554" x2="660" y2="554" stroke="#d9a441" stroke-width="1.6"/></g>
    ${motes}
    <rect width="960" height="720" filter="url(#grainF)" opacity=".07"/>
    <rect width="960" height="720" fill="url(#vignette)"/>
  </svg>`;
}
