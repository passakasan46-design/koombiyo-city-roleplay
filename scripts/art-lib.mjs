// Shared pixel-art drawing helpers used by the video + vehicle render scripts.

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const invLerp = (a, b, v) => clamp((v - a) / (b - a), 0, 1);
export const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
export const easeIn = (t) => Math.pow(clamp(t, 0, 1), 3);
export const easeInOut = (t) => { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16)];
}
export function mix(a, b, t) {
  const A = hexToRgb(a), B = hexToRgb(b);
  t = clamp(t, 0, 1);
  return `rgb(${Math.round(lerp(A[0], B[0], t))},${Math.round(lerp(A[1], B[1], t))},${Math.round(lerp(A[2], B[2], t))})`;
}
export function rgba(hex, a) {
  const A = hexToRgb(hex);
  return `rgba(${A[0]},${A[1]},${A[2]},${a})`;
}

export function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h));
}

export function pixelDisc(ctx, cx, cy, r, color, step = 4) {
  ctx.fillStyle = color;
  for (let y = -r; y <= r; y += step) {
    const half = Math.sqrt(Math.max(0, r * r - y * y));
    const hw = Math.floor(half / step) * step;
    ctx.fillRect(Math.round(cx - hw), Math.round(cy + y), hw * 2, step);
  }
}

export function drawSprite(ctx, rows, pal, x, y, s, flip = false) {
  const width = Math.max(...rows.map((r) => r.length));
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let c = 0; c < row.length; c++) {
      const col = pal[row[c]];
      if (!col) continue;
      const cc = flip ? width - 1 - c : c;
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(x + cc * s), Math.round(y + r * s), Math.ceil(s), Math.ceil(s));
    }
  }
  return { w: width * s, h: rows.length * s };
}

// ---------------------------------------------------------------------------
// Vehicles (pixel sprites + procedural)
// ---------------------------------------------------------------------------

export const CAR_SPORT = [
  '................................................',
  '..................oooooooooo....................',
  '.................ohhRRRRRRRRoo..................',
  '................ohhRRRRRRRRRRRo.................',
  '....ooooo......oRRwwWWWWwwWWWRRo................',
  '...ohhRRRo.....oRRwWWWWWwWWWWRRRo...............',
  '...oRRRRRRoo..oRRRRRRRRRRRRRRRRRRo..............',
  '..ooRRRRRRRRooohRRRRRRRRRRRRRRRRRRRoo...........',
  '.ohhRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRoo.........',
  '.oyyRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRo.......',
  '.oRRRRRRRRRRRRRRRRrrrrrrrrrrrrRRRRRRRRRRo......',
  '..okkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkko.......',
  '...ootttttttooookkkkkkkkkkkkooooottttttoo.......',
  '....otggggto...................otggggto........',
  '....otgtgtto...................otgtgtto........',
  '....otggggto...................otggggto........',
  '....ottttto.....................ottttto........',
  '.....ooooo.......................ooooo.........',
];

export const CAR_MUSCLE = [
  '....................................................',
  '..............ooooooooooooooo.......................',
  '............oohhRRRRRRRRRRRRRoo.....................',
  '...........ohRRRRRRRRRRRRRRRRRRo....................',
  '..........oRRwwWWWWwwWWWWWWRRRRo....................',
  '.........oRRwWWWWWWwwWWWWWWWRRRRo...................',
  '........oRRRRRRRRRRRRRRRRRRRRRRRRRo.................',
  '...ooooooRRRRRRRRRRRRRRRRRRRRRRRRRRRoooo............',
  '..ohhRRRoRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRoooo........',
  '..oyyRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRo......',
  '..oRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRo.....',
  '..oaRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRo.....',
  '...okkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkko......',
  '....ootttttttoooookkkkkkkkkkkkkkooooottttttttoo.....',
  '.....otggggto......................otggggto........',
  '.....otgtgtto......................otgtgtto........',
  '.....otggggto......................otggggto........',
  '.....ottttto........................ottttto........',
  '......ooooo..........................ooooo.........',
];

export const CAR_SEDAN = [
  '................................................',
  '................ooooooooooo.....................',
  '..............oohhRRRRRRRRRoo...................',
  '.............ohRRRRRRRRRRRRRRo..................',
  '............oRRwwWWWWwwWWWWWRRo.................',
  '...........oRRwWWWWWWwWWWWWWRRRo................',
  '..........oRRRRRRRRRRRRRRRRRRRRRo...............',
  '....ooooo.oRRRRRRRRRRRRRRRRRRRRRRRoooo..........',
  '...ohhRRRoRRRRRRRRRRRRRRRRRRRRRRRRRRRRoo........',
  '..oyyRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRo.......',
  '..oRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRo......',
  '..oaRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRo......',
  '...okkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkko......',
  '....oottttttoooookkkkkkkkkkkkooooottttttoo.......',
  '.....otggggto..................otggggto.........',
  '.....otgtgtto..................otgtgtto.........',
  '.....otggggto..................otggggto.........',
  '.....ottttto....................ottttto.........',
  '......ooooo......................ooooo..........',
];

const CAR_BASE = {
  o: '#160b10', w: '#0d1521', W: '#6fb6e8', g: '#c4cad4', t: '#0b0b10',
  y: '#ffe58a', a: '#ff9a3c',
};
const CAR_PALETTES = {
  sport: { ...CAR_BASE, h: '#ff7078', R: '#e5162b', r: '#8c0b18', k: '#520810' },
  super: { ...CAR_BASE, h: '#ffa07a', R: '#ff1f2f', r: '#a80c17', k: '#3b0710', W: '#a9dcff', o: '#12070b' },
  muscle: { ...CAR_BASE, h: '#8585a0', R: '#30303c', r: '#17171f', k: '#0e0e13', w: '#0a0e15', W: '#5e6b85', y: '#ffd36b' },
  taxi: { ...CAR_BASE, h: '#ff7078', R: '#e5162b', r: '#8c0b18', k: '#520810' },
  police: { ...CAR_BASE, h: '#ffffff', R: '#eceae5', r: '#a8a7ae', k: '#1c1c25', o: '#101017', w: '#0a1522', W: '#7ab9e6' },
};

/**
 * Draw a pixel car. (x, y) is top-left of the 1 unit grid. `s` = logical px per unit.
 * opts.phase: wheel phase (0..1) — only used by procedural types.
 * opts.lights: 'on' | 'off'; opts.flash: number 0..1 for police lightbar.
 */
export function drawCar(ctx, kind, x, y, s, opts = {}) {
  const rows = kind === 'muscle' ? CAR_MUSCLE : kind === 'sport' || kind === 'super' ? CAR_SPORT : CAR_SEDAN;
  const pal = CAR_PALETTES[kind] || CAR_PALETTES.sport;
  const width = Math.max(...rows.map((r) => r.length));
  if (kind === 'super') {
    // big rear wing + gold pinstripe
    px(ctx, x, y + 1.4 * s, 12 * s, 1.2 * s, '#12080c');
    px(ctx, x + 1.5 * s, y + 0.6 * s, 10 * s, 1.1 * s, '#ff1f2f');
    px(ctx, x + 0.6 * s, y + 1.8 * s, 2.2 * s, 4.4 * s, '#12080c');
    px(ctx, x + 9.4 * s, y + 1.8 * s, 2.2 * s, 4.4 * s, '#12080c');
  }
  drawSprite(ctx, rows, pal, x, y, s);
  if (kind === 'muscle') {
    px(ctx, x + 7 * s, y + 8.8 * s, 43 * s, 1.1 * s, '#ff2438');
    px(ctx, x + 8.4 * s, y + 9.9 * s, 41 * s, 0.6 * s, '#a80c17');
    px(ctx, x + 7 * s, y + 10.5 * s, 43 * s, 0.35 * s, '#ff7078');
  }
  if (kind === 'super') {
    px(ctx, x + 15 * s, y + 9.2 * s, 24 * s, 0.85 * s, '#ffc94a');
  }
  if (kind === 'taxi') {
    // roof sign
    px(ctx, x + 20 * s, y - 2.4 * s, 11 * s, 3 * s, '#140b10');
    px(ctx, x + 21 * s, y - 1.6 * s, 9 * s, 1.5 * s, '#ffd23f');
    px(ctx, x + 23 * s, y - 1.2 * s, 2 * s, 0.8 * s, '#140b10');
    px(ctx, x + 26 * s, y - 1.2 * s, 2 * s, 0.8 * s, '#140b10');
    // door stripe
    px(ctx, x + 14.5 * s, y + 11.6 * s, 0.8 * s, 1.6 * s, '#140b10');
    px(ctx, x + 15.3 * s, y + 9.4 * s, 0.9 * s, 2.3 * s, '#140b10');
    px(ctx, x + 35.5 * s, y + 9.4 * s, 0.9 * s, 2.3 * s, '#140b10');
  }
  if (kind === 'police') {
    const f = opts.flash ?? 0.5;
    px(ctx, x + 19 * s, y - 1.9 * s, 10 * s, 2.4 * s, '#0d0d13');
    px(ctx, x + 20 * s, y - 1.4 * s, 4 * s, 1.4 * s, f > 0.5 ? '#ff2c3c' : '#5a0c14');
    px(ctx, x + 24 * s, y - 1.4 * s, 4 * s, 1.4 * s, f > 0.5 ? '#1e3a6a' : '#3f8cff');
    // black door panel
    px(ctx, x + 13.5 * s, y + 8.4 * s, 21 * s, 2.9 * s, '#1c1c25');
    px(ctx, x + 14.3 * s, y + 8.9 * s, 7 * s, 1.8 * s, '#f1efe9');
    px(ctx, x + 26.3 * s, y + 8.9 * s, 7 * s, 1.8 * s, '#f1efe9');
    // push bar
    px(ctx, x + 45.5 * s, y + 8.4 * s, 1.4 * s, 3.4 * s, '#0d0d13');
  }
  return { w: width * s, h: rows.length * s };
}

export function drawWheel(ctx, cx, cy, r, s, phase = 0, rim = '#c4cad4') {
  pixelDisc(ctx, cx, cy, r, '#0b0b10', s);
  pixelDisc(ctx, cx, cy, r * 0.62, '#26262e', s);
  const a = phase * Math.PI * 2;
  px(ctx, cx - r * 0.12, cy - r * 0.62, r * 0.24, r * 1.24, rim);
  px(ctx, cx - r * 0.62, cy - r * 0.12, r * 1.24, r * 0.24, rim);
  if (Math.cos(a) > 0) px(ctx, cx - r * 0.5 * Math.abs(Math.cos(a)), cy - r * 0.5 * Math.abs(Math.cos(a)), r * Math.abs(Math.cos(a)), r * Math.abs(Math.cos(a)), '#8d94a1');
}

/** Red Colombo-style city bus. (x, y) top-left; s px per unit; design size 68 x 30 units. */
export function drawBus(ctx, x, y, s, opts = {}) {
  const P = (u, v, w, h, c) => px(ctx, x + u * s, y + v * s, w * s, h * s, c);
  const O = '#160b10', R = '#e5162b', H = '#ff6b6b', r = '#9b0d1a', K = '#4a0810', Y = '#ffd35a', W = '#ffb347';
  // body silhouette
  P(4, 1, 58, 2, O);
  P(2, 3, 62, 20, O);
  P(4, 2, 56, 2, H);
  P(3, 4, 60, 18, R);
  P(3, 19, 60, 3, r);
  P(60, 6, 4, 16, R);
  P(63, 8, 2, 12, r);
  // roof detail
  P(8, 0.6, 20, 1.4, '#2a0b12');
  P(10, 0.2, 16, 0.9, '#ff8a5b');
  // route board above windshield
  P(53, 2, 12, 3.4, '#1b0a10');
  P(54, 2.6, 2.2, 2.2, W); P(57, 2.6, 2.2, 2.2, W); P(60, 2.6, 2.2, 2.2, W); P(62.2, 2.6, 1.6, 2.2, Y);
  // side windows
  const winW = 6.4, gap = 1.5;
  for (let i = 0; i < 7; i++) {
    const u = 6.5 + i * (winW + gap);
    P(u - 0.5, 5.2, winW + 1, 6.6, O);
    P(u, 5.8, winW, 5.4, '#101a27');
    P(u, 5.8, winW, 1.3, '#3b6485');
    P(u + 1, 6.2, 2, 1, '#8ec9ee');
    P(u + winW - 2, 8, 1.4, 1.2, '#2c4d6b');
    // tiny passenger silhouettes
    if (i % 2 === 0) P(u + 2.2, 9, 2.2, 2.2, '#1c2c3d');
    if (i % 3 === 1) P(u + 3.8, 9.2, 1.8, 2, '#24374a');
  }
  // front windshield + door
  P(58.2, 5.2, 6.4, 7.4, O);
  P(59, 5.8, 4.8, 6, '#18324a');
  P(59.4, 6.2, 2.2, 1.4, '#8ec9ee');
  P(55.6, 12.4, 1.2, 8, O);
  P(57, 5.4, 1.4, 12.6, r);
  // cream stripe
  P(3, 12.8, 60, 1.9, Y);
  P(3, 14.7, 60, 0.6, K);
  // skirt + wheel arches
  P(3, 21.6, 62, 1.6, O);
  const wheels = [14.5, 51];
  for (const wx of wheels) {
    P(wx - 5.6, 19.4, 11.2, 3.2, O);
    px(ctx, x + wx * s, y + 21.4 * s, 0, 0, O);
    drawWheel(ctx, x + wx * s, y + 22.4 * s, 4.6 * s, Math.max(2, s * 1.1), opts.phase ?? 0, '#d2d6de');
    // hub cap
    P(wx - 1, 21.4, 2, 2, '#e7e9ee');
  }
  // bumper + lights
  P(61, 20.2, 5, 2, '#2b2b34');
  P(63.6, 16.4, 2, 2.2, '#ffe58a');
  P(64, 15.8, 2.4, 0.8, '#ff9a3c');
  P(1.4, 14.6, 2, 2.6, '#ff9a3c');
  P(1, 20.2, 4, 2, '#2b2b34');
  // black side decal slash
  P(34, 16.6, 9, 1, K);
  P(37, 17.6, 7, 1, K);
  // mirror
  P(60.4, 10.6, 2.4, 1.6, O);
  P(61, 11, 1.4, 0.8, H);
}

/** Colombo three-wheeler (tuk tuk). Design size 36 x 30 units. */
export function drawTuk(ctx, x, y, s, opts = {}) {
  const P = (u, v, w, h, c) => px(ctx, x + u * s, y + v * s, w * s, h * s, c);
  const O = '#150b10', R = '#e5162b', H = '#ff6b6b', r = '#920c19', Y = '#ffd35a', K = '#111118';
  // roof (black canopy with yellow rim)
  P(3, 3, 24, 2, O);
  P(2, 5, 27, 3, K);
  P(4, 2, 21, 1.4, '#34343f');
  P(2, 7.6, 27, 1, Y);
  // rear / side body
  P(3, 9, 21, 12, O);
  P(4, 9.6, 19, 11, R);
  P(4, 10, 19, 1.4, H);
  P(4, 17, 19, 3.4, r);
  P(5, 20.2, 19, 1.4, O);
  // open cabin
  P(7, 10, 12, 6.6, K);
  P(8.2, 10.4, 9.6, 5.8, '#1c1c26');
  P(9, 13.6, 4.2, 2.8, '#2a2a36');
  P(13.8, 12.4, 2.6, 4, '#3b3b49');
  // front pillar + windshield
  P(21, 8.6, 4, 11, O);
  P(22, 9.4, 4.8, 9, O);
  P(23, 10.2, 3.4, 7.4, '#19324a');
  P(23.4, 10.6, 1.8, 1.4, '#8ec9ee');
  // front nose
  P(25.6, 13, 6.4, 7.6, O);
  P(26, 13.6, 5.4, 6.6, R);
  P(26.4, 14, 4.4, 1.2, H);
  P(26, 18.4, 5.6, 1.8, r);
  P(29.4, 15.6, 2.6, 2.4, '#ffe58a');
  P(28, 20, 5.6, 1.6, '#2b2b34');
  P(31, 18.6, 1.2, 2, '#ff9a3c');
  P(2.4, 16.4, 1.6, 2.4, '#ff9a3c');
  // back mudguard + wheels
  P(5, 19.6, 12, 2.4, '#1c1c24');
  drawWheel(ctx, x + 11 * s, y + 24 * s, 4.2 * s, Math.max(2, s * 1.08), opts.phase ?? 0, '#d2d6de');
  P(27, 19, 6.4, 2.2, '#1c1c24');
  drawWheel(ctx, x + 27.4 * s, y + 24.6 * s, 3.8 * s, Math.max(2, s * 0.95), (opts.phase ?? 0) * 1.3, '#d2d6de');
  // exhaust + roof handle
  P(2.2, 21, 3.8, 1.2, '#8d94a1');
  P(5.8, 21.4, 1.4, 1, '#2b2b34');
  // side mirror
  P(22, 11.4, 2, 1.6, O);
  P(22.4, 11.8, 1.2, 0.8, H);
}

/** Sport motorcycle. Design size 42 x 24 units. */
export function drawBike(ctx, x, y, s, opts = {}) {
  const P = (u, v, w, h, c) => px(ctx, x + u * s, y + v * s, w * s, h * s, c);
  const O = '#150b10', R = '#e5162b', H = '#ff6b6b', r = '#8f0c19', Y = '#ffd35a', K = '#15151c';
  // wheels
  drawWheel(ctx, x + 8 * s, y + 16.6 * s, 5.6 * s, Math.max(2.4, s * 1.25), opts.phase ?? 0, '#d2d6de');
  drawWheel(ctx, x + 33.6 * s, y + 16.6 * s, 5.6 * s, Math.max(2.4, s * 1.25), opts.phase ?? 0, '#d2d6de');
  // swingarm + exhaust
  P(10, 15.2, 20, 2, '#26262f');
  P(13, 13.2, 15, 2, '#8d94a1');
  P(27, 12.6, 4, 3.4, '#c4cad4');
  P(29.4, 12, 2.2, 4.4, '#5b6170');
  // engine
  P(15, 12, 10, 5.4, K);
  P(17, 12.6, 6, 1.2, '#3a3a46');
  P(16.6, 14.6, 5, 1.4, '#2f2f3a');
  // fairing / body
  P(11, 8.6, 15, 5, O);
  P(12, 7.4, 14, 5.4, R);
  P(12.6, 7.8, 12, 1.3, H);
  P(21.6, 7.8, 9, 5.2, O);
  P(22.4, 8.2, 8, 4.4, R);
  P(23, 8.6, 6, 1.1, H);
  P(25.4, 9.6, 4.6, 2.4, r);
  P(18.4, 12.2, 6.6, 1.8, r);
  // windscreen
  P(28, 3.4, 5.4, 4.8, O);
  P(28.6, 3.8, 4.2, 3.8, '#1a3752');
  P(29, 4.2, 2, 1.3, '#8ec9ee');
  // nose + headlight
  P(30, 7.4, 5.4, 4.4, O);
  P(30.6, 7.8, 4.2, 3.4, R);
  P(32.6, 8.6, 2.8, 1.8, '#ffe58a');
  P(33.8, 10.2, 2.4, 1, '#ff9a3c');
  // seat + tail
  P(8.2, 7.2, 10, 2.8, K);
  P(8, 6.6, 6, 1.4, '#30303b');
  P(5.2, 5.4, 6, 3, O);
  P(5.8, 5.8, 5, 2.2, R);
  P(5.4, 8.2, 2.8, 1.2, '#ff3b47');
  // handlebars + mirror
  P(27.6, 4.6, 4, 1.4, K);
  P(30, 2.6, 2.2, 2.4, O);
  P(30.4, 2.9, 1.4, 1.6, '#3a3a46');
  // front fender
  P(29.6, 10.4, 8.4, 1.6, O);
  P(30.4, 10.6, 6.8, 1.1, R);
  // rear fender
  P(4, 9.6, 7, 1.4, O);
}

/** Blocky attack helicopter facing LEFT. Design size 76 x 34 units. */
export function drawHeli(ctx, x, y, s, opts = {}) {
  const P = (u, v, w, h, c) => px(ctx, x + u * s, y + v * s, w * s, h * s, c);
  const O = '#0d0b11', K = '#1c1c25', K2 = '#2b2b36', H = '#4a4a58', R = '#e5162b', r = '#920c19', G = '#7fbbe0';
  const ph = opts.rotorPhase ?? 0;
  const t = opts.time ?? 0;
  // tail boom
  P(42, 13, 27, 4, O);
  P(43, 13.6, 26, 1.4, K2);
  P(43, 15.4, 26, 1.1, R);
  P(44, 16.4, 25, 0.9, r);
  // tail fin
  P(64, 6, 5, 11, O);
  P(64.8, 6.8, 3.4, 9.4, K);
  P(65.2, 7.4, 2.6, 2.2, R);
  P(65.6, 10, 1.8, 4.6, K2);
  // horizontal stabilizer
  P(57, 11.2, 8, 1.4, K);
  // tail rotor
  const tr = 4.8;
  const c = Math.cos(ph * Math.PI), sn = Math.sin(ph * Math.PI);
  P(68.4 + c * tr - 0.7, 10.2 + sn * tr - 0.7, 1.4, 1.4, '#4a4a58');
  P(68.4 - c * tr - 0.7, 10.2 - sn * tr - 0.7, 1.4, 1.4, '#4a4a58');
  P(67.8, 9.6, 1.2, 1.2, '#0b0b10');
  // fuselage (stepped)
  P(14, 7.6, 28, 15, O);
  P(18, 5.8, 20, 2.4, O);
  P(9, 10, 34, 11.2, O);
  P(6, 11.6, 4, 7.6, O);
  // body fills
  P(13, 8.2, 28, 13.6, K);
  P(18.4, 6.4, 18.4, 2.2, K2);
  P(10, 10.6, 31, 9.8, K);
  P(7, 12.2, 4, 6.2, K);
  P(13.4, 8.4, 27, 1.4, H);
  // red livery
  P(15, 17.4, 29, 2.2, R);
  P(15, 19.6, 29, 0.9, r);
  P(9, 15.8, 7.4, 1.6, R);
  P(9.4, 14.4, 3.4, 1.2, R);
  // belly
  P(15, 21.2, 24, 1.4, O);
  P(20, 22, 13, 1.2, K2);
  // cockpit glass (nose left)
  P(7.4, 11.2, 12, 5.8, O);
  P(8.2, 11.8, 10.4, 4.4, G);
  P(9, 12.2, 6, 1.4, '#d9f1ff');
  P(8.2, 15, 10.4, 1.2, '#3f7ea8');
  P(13.4, 11.8, 1.2, 4.4, K);
  // side door + window
  P(21, 11.4, 14.4, 6.4, K2);
  P(22, 12, 5.4, 3.8, '#162738');
  P(22.4, 12.4, 2.6, 1.1, '#86c3e8');
  P(29, 12, 5.4, 3.8, '#162738');
  P(29.4, 12.4, 2.6, 1.1, '#86c3e8');
  P(20, 11, 1.2, 7, O);
  P(27.4, 11, 1, 7, O);
  P(35.4, 11, 1, 7, O);
  // door handle
  P(26.6, 15.2, 2, 0.9, '#c4cad4');
  // engine housing
  P(38, 7.4, 10, 5.6, O);
  P(38.6, 8, 8.8, 4.4, K2);
  P(39.4, 9.4, 7, 0.8, O);
  P(39.4, 11, 7, 0.8, O);
  // mast
  P(27, 3.6, 3.6, 3.4, O);
  P(27.8, 4, 2, 2.8, K2);
  P(26, 3, 6.4, 1.3, K2);
  // skids
  P(15, 29.4, 27, 1.6, O);
  P(17, 29.6, 23, 0.8, K2);
  P(19, 24.6, 1.4, 5, O);
  P(36, 24.6, 1.4, 5, O);
  P(32, 26.4, 6.4, 1, K2);
  // front landing light
  P(8.4, 22.4, 3.2, 1.6, opts.searchlight ? '#fff2b0' : '#5a5540');
  if (opts.searchlight) {
    P(7.6, 23.6, 5, 1.4, '#ffd35a');
    px(ctx, x + 9.8 * s, y + 24 * s, 0, 0, '#fff');
  }
  // main rotor (top) — horizontal sweeps
  const hubX = x + 29 * s, hubY = y + 2.6 * s;
  ctx.save();
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = '#cfd6e4';
  ctx.beginPath();
  ctx.ellipse(hubX, hubY, 39 * s, 3.1 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  const sweep = Math.abs(Math.cos(ph * Math.PI));
  P(29 - 39 * (0.45 + 0.55 * sweep), 2.1, 78 * (0.45 + 0.55 * sweep), 1.2, 'rgba(15,14,20,0.9)');
  P(29 - 36, 2.6, 72, 0.6, 'rgba(60,60,72,0.8)');
  const sweep2 = Math.abs(Math.sin(ph * Math.PI));
  P(29 - 8 - 28 * sweep2, 1.6, 16 + 56 * sweep2, 0.7, 'rgba(15,14,20,0.55)');
  // nav lights
  const blink = Math.sin(t * 9) > 0.2;
  if (blink) {
    P(67.4, 6.2, 1.8, 1.8, '#ff3347');
    P(27, 22.8, 1.8, 1.4, '#ffd35a');
  }
  const strobe = (t * 1.7) % 1 < 0.12;
  if (strobe) {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fillRect(x + 40 * s, y + 13 * s, 2 * s, 2 * s);
    ctx.fillStyle = 'rgba(255,60,80,0.35)';
    ctx.fillRect(x + 34 * s, y + 7 * s, 14 * s, 12 * s);
  }
}

// ---------------------------------------------------------------------------
// Blocky character (feet at x, y; s = logical px per unit; ~29 units tall)
// ---------------------------------------------------------------------------

export function drawGuy(ctx, x, y, s, opts = {}) {
  const {
    shirt = '#f1ede4', shirtShade = '#c9c2b4', pants = '#18181f', pantsShade = '#0e0e13',
    skin = '#c98a58', skinShade = '#a56b3f', hair = '#231914', shoes = '#0c0c10',
    glasses = true, beard = true, walk = 0, pose = 'idle', facing = 1, bob = 0, alpha = 1,
    lean = 0, hideLegs = false, tie = false, jacket = null,
  } = opts;
  const O = '#1a0c10';
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.scale(facing * s, s);
  ctx.translate(0, bob);
  const R = (rx, ry, rw, rh, c) => { ctx.fillStyle = c; ctx.fillRect(rx, ry, rw, rh); };
  const part = (rx, ry, rw, rh, c) => { R(rx - 0.55, ry - 0.55, rw + 1.1, rh + 1.1, O); R(rx, ry, rw, rh, c); };

  const sw = Math.sin(walk) * 2.4;
  const cw = Math.cos(walk) * 2.4;

  // Legs
  if (!hideLegs) {
    const liftL = walk ? Math.max(0, cw) * 1.3 : 0;
    const liftR = walk ? Math.max(0, -cw) * 1.3 : 0;
    // left leg (back)
    part(-4.1 + (walk ? sw : 0), -10 - liftL * 0.2, 3.5, 9 - liftL * 0.0, pants);
    R(-4.1 + (walk ? sw : 0), -3.4, 3.5, 1.6, pantsShade);
    part(-4.4 + (walk ? sw : 0) + 0.3, -1.6 - liftL, 4.4, 1.9, shoes);
    // right leg (front)
    part(0.6 + (walk ? -sw : 0), -10, 3.5, 9, pants);
    R(0.6 + (walk ? -sw : 0), -3.4, 3.5, 1.6, pantsShade);
    part(0.3 + (walk ? -sw : 0) + 0.3, -1.6 - liftR, 4.4, 1.9, shoes);
  }

  // Torso (lean shifts upper body)
  const lx = lean;
  // back arm
  const armSwing = walk ? -sw : 0;
  ctx.save();
  ctx.translate(-4.7 + lx, -19.2);
  let backArmAngle = armSwing * 0.09;
  if (pose === 'lean') backArmAngle = 0.9;
  ctx.rotate(backArmAngle);
  R(-0.2, -0.6, 3.2, 9.8, O);
  R(0.3, 0, 2.2, 8.8, shirtShade);
  R(0.3, 8, 2.2, 1.6, skinShade);
  ctx.restore();

  if (jacket) {
    part(-4.8 + lx, -20.2, 9.6, 10.6, jacket);
    // inner shirt
    R(-1.2 + lx, -19.8, 2.6, 9.8, shirt);
  } else {
    part(-4.8 + lx, -20.2, 9.6, 10.4, shirt);
    R(1.6 + lx, -19.4, 2.6, 9.2, shirtShade);
    R(-4.4 + lx, -10.6, 9.2, 1.1, pants);
    // collar
    R(-1.5 + lx, -20.4, 3, 2.2, O);
    R(-0.9 + lx, -20.1, 1.8, 2.8, skin);
    if (tie) R(-0.5 + lx, -19.6, 1, 4.4, '#e5162b');
    if (jacket) {
      R(-4.8 + lx, -16.5, 9.6, 0.6, '#0e0e14');
    }
  }
  // shirt fold
  R(-3.8 + lx, -13.2, 2.8, 0.6, jacket ? '#0e0e14' : shirtShade);

  // Head
  const hx = lx * 1.15;
  part(-4.3 + hx, -28.4, 8.8, 8.6, skin);
  // neck shadow
  R(-2.2 + hx, -20.6, 4.4, 1.2, skinShade);
  // hair
  R(-4.9 + hx, -29.7, 10, 3.2, O);
  R(-4.5 + hx, -29.3, 9.2, 2.4, hair);
  R(-5.1 + hx, -28.2, 2.1, 5.6, hair);
  R(-3.8 + hx, -29.9, 3.2, 1.4, '#3a2c22');
  R(3.1 + hx, -28.4, 1.4, 2.6, hair);
  // sideburn
  R(-3.2 + hx, -26.2, 1.2, 2.6, hair);
  if (beard) {
    R(-3.6 + hx, -22.9, 7.4, 2.7, O);
    R(-2.8 + hx, -22.6, 6.2, 2.1, hair);
    R(-0.4 + hx, -22.2, 3, 0.9, skinShade);
  }
  if (glasses) {
    R(-3.9 + hx, -26.3, 7.8, 2.1, '#101015');
    R(-3.4 + hx, -26.0, 2.6, 1.5, '#1b2433');
    R(0.9 + hx, -26.0, 2.6, 1.5, '#1b2433');
    R(-2.9 + hx, -25.9, 1.1, 0.6, '#8ec9ee');
    R(1.4 + hx, -25.9, 1.1, 0.6, '#8ec9ee');
  } else {
    R(-2.7 + hx, -25.9, 1.4, 1.2, '#16100f');
    R(1.4 + hx, -25.9, 1.4, 1.2, '#16100f');
  }
  // ear
  R(-4.7 + hx, -25.2, 1.2, 1.8, skinShade);

  // Front arm
  ctx.save();
  let frontAngle = walk ? sw * 0.09 : 0.06;
  if (pose === 'reach' || pose === 'carry') frontAngle = -1.28;
  if (pose === 'lean') frontAngle = -0.75;
  ctx.translate(4.7 + lx, -19.2);
  ctx.rotate(frontAngle);
  R(-0.2, -0.6, 3.2, 9.8, O);
  R(0.3, 0, 2.2, 8.8, jacket ? jacket : shirt);
  R(0.3, 7.8, 2.3, 1.8, skin);
  ctx.restore();

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Environment helpers
// ---------------------------------------------------------------------------

export function drawPalm(ctx, x, baseY, s, opts = {}) {
  const { color = '#0b0a10', rim = null, frond = '#0d1512', frondRim = null, lean = 1, t = 0, wind = 1, crownOnly = false } = opts;
  ctx.save();
  // trunk
  if (!crownOnly) {
    const segs = 6;
    let tx = x, ty = baseY;
    for (let i = 0; i < segs; i++) {
      const w = (3.6 - i * 0.25) * s;
      const h = 5.4 * s;
      ty -= h;
      tx += lean * (0.55 + i * 0.16) * s;
      px(ctx, tx - w / 2, ty, w, h + 1, color);
      if (rim) px(ctx, tx - w / 2, ty, Math.max(1, w * 0.28), h, rim);
      px(ctx, tx - w / 2 + 0.5 * s, ty + h - 1.2 * s, w - 1 * s, 0.9 * s, 'rgba(0,0,0,0.35)');
    }
  }
  const cx = crownOnly ? x : x + lean * (0.55 * 6 + 0.16 * 15) * s;
  const cy = crownOnly ? baseY : baseY - 6 * 5.4 * s;
  const baseAngles = [-2.75, -2.2, -1.6, -1.0, -0.45, 0.12, 0.72];
  for (let i = 0; i < baseAngles.length; i++) {
    const a = baseAngles[i] + Math.sin(t * 1.4 + i * 0.8) * 0.07 * wind;
    const len = (i === 3 || i === 2 ? 15 : 12.5) * s;
    const droop = (0.55 + (i % 3) * 0.1) * s * (i === 2 || i === 3 ? 1.15 : 1);
    const steps = 9;
    for (let k = 1; k <= steps; k++) {
      const tt = k / steps;
      const fx = cx + Math.cos(a) * len * tt + Math.sin(t * 1.7 + i + tt * 3) * 0.5 * s * tt * wind;
      const fy = cy + Math.sin(a) * len * tt * 0.55 + droop * tt * tt * 2.3;
      const w = (1.6 + 1.6 * Math.sin(Math.PI * tt)) * s;
      px(ctx, fx - w / 2, fy - w / 2, w, w, frond);
      if (frondRim && k < 7) px(ctx, fx - w / 2, fy - w / 2, w, Math.max(1, w * 0.28), frondRim);
    }
  }
  px(ctx, cx - 1.6 * s, cy - 1.6 * s, 3.2 * s, 3.2 * s, color);
  ctx.restore();
}

export function makeBuildings({ seed = 1, from = -40, to = 720, minW = 26, maxW = 52, minH = 40, maxH = 130, gap = 4 }) {
  const rnd = mulberry32(seed);
  const list = [];
  let x = from;
  while (x < to) {
    const w = Math.round(lerp(minW, maxW, rnd()));
    const h = Math.round(lerp(minH, maxH, Math.pow(rnd(), 1.4)));
    list.push({
      x, w, h,
      seed: Math.floor(rnd() * 100000),
      roof: Math.floor(rnd() * 4),
      cols: Math.max(2, Math.floor((w - 8) / 8)),
      rows: Math.max(2, Math.floor((h - 10) / 10)),
      step: rnd(),
    });
    x += w + Math.round(lerp(1, gap, rnd()));
  }
  return { list, span: x - from };
}

export function drawBuilding(ctx, b, baseY, scroll, opts = {}) {
  const {
    color = '#1a0f1a', color2 = '#22121c', rim = null, win = '#ffd166', win2 = '#ff8a3d',
    lit = 0.32, t = 0, winW = 4, winH = 4, gapX = 4, gapY = 5, padX = 5, padY = 8, alpha = 1, minAlpha = 0.25,
    flicker = 0.015, scrollSpan = null,
  } = opts;
  let x = b.x - (scrollSpan ? ((scroll % scrollSpan) + scrollSpan) % scrollSpan : scroll);
  if (scrollSpan) {
    // handled by caller via multiple draws; here single draw
  }
  const y = baseY - b.h;
  ctx.save();
  ctx.globalAlpha *= alpha;
  px(ctx, x, y, b.w, b.h, color);
  // side shade + roof rim
  px(ctx, x + b.w - 4, y, 4, b.h, color2);
  if (rim) px(ctx, x, y, b.w, 1.5, rim);
  // rooftop details
  if (b.roof === 0) {
    px(ctx, x + Math.round(b.w * 0.3), y - 8, 2, 8, color);
    px(ctx, x + Math.round(b.w * 0.3) - 2, y - 9, 6, 2, rim || color2);
  } else if (b.roof === 1) {
    px(ctx, x + 5, y - 4, 10, 4, color2);
    px(ctx, x + 7, y - 6, 6, 2, color);
  } else if (b.roof === 2) {
    px(ctx, x + Math.round(b.w * 0.5) - 4, y - 3, 8, 3, color2);
    px(ctx, x + Math.round(b.w * 0.5), y - 10, 1.5, 8, rim || color2);
  }
  // windows
  const totalW = b.cols * winW + (b.cols - 1) * gapX;
  const startX = x + Math.round((b.w - totalW) / 2);
  for (let r = 0; r < b.rows; r++) {
    for (let c = 0; c < b.cols; c++) {
      const hv = hash(b.seed + r * 19.3 + c * 7.7);
      const isLit = hv < lit;
      if (isLit) {
        const flick = hash(b.seed + r * 3.1 + c * 13.7) < flicker ? (Math.sin(t * 9 + b.seed + c) > 0.6 ? 0.25 : 1) : 1;
        ctx.globalAlpha = alpha * flick;
        px(ctx, startX + c * (winW + gapX), y + padY + r * (winH + gapY), winW, winH, hash(hv * 99) > 0.72 ? win2 : win);
      } else {
        ctx.globalAlpha = alpha * minAlpha;
        px(ctx, startX + c * (winW + gapX), y + padY + r * (winH + gapY), winW, winH, '#3a2233');
      }
    }
  }
  ctx.restore();
  return { x, y, w: b.w, h: b.h };
}

/** Draw a building at wrapped x using scroll + span. */
export function drawScrollingSkyline(ctx, layout, baseY, scroll, opts = {}) {
  const span = layout.span;
  const off = ((scroll % span) + span) % span;
  let maxTop = baseY;
  for (const b of layout.list) {
    for (const shift of [0, span, -span]) {
      const x = b.x - off + shift;
      if (x > 700 || x + b.w < -60) continue;
      const bb = { ...b, x };
      const res = drawBuilding(ctx, bb, baseY, 0, opts);
      if (res.y < maxTop) maxTop = res.y;
    }
  }
  return maxTop;
}

export function drawLotusTower(ctx, x, baseY, s, t = 0, opts = {}) {
  // stylised Lotus Tower (Colombo): stem + magenta lotus bulb + spire
  const P = (u, v, w, h, c) => px(ctx, x + u * s, baseY - v * s - h * s, w * s, h * s, c);
  // v measured upward from base in units
  // stem
  P(-1.6, 0, 3.2, 24, '#191c24');
  P(-1.1, 0, 1.2, 24, '#2f7a65');
  P(-0.4, 0, 0.7, 24, '#48b58f');
  P(-2.4, 0, 1.2, 24, '#0f1117');
  // observation deck ring
  P(-4.2, 24, 8.4, 2.2, '#231a2d');
  P(-4.6, 25, 9.2, 1.2, '#ff5fa2');
  P(-3.8, 25.6, 7.6, 0.7, '#ffb3d9');
  // lotus bulb (stacked blocks tapering upward)
  const rows = [
    [-5.4, 27, 10.8, 2.4, '#7a1a66'], [-6.2, 29, 12.4, 2.6, '#a32183'], [-6.6, 31.2, 13.2, 2.6, '#d12f9a'],
    [-6.2, 33.4, 12.4, 2.4, '#ff58b0'], [-5.4, 35.4, 10.8, 2.2, '#ff7cc2'], [-4.2, 37.2, 8.4, 2, '#ffa0d2'],
    [-2.8, 38.8, 5.6, 1.8, '#ff7cc2'], [-1.4, 40.2, 2.8, 1.6, '#ffa0d2'],
  ];
  for (const [u, v, w, h, c] of rows) P(u, v, w, h, c);
  // lattice shading
  for (let i = 0; i < 6; i++) {
    P(-5.2 + i * 2, 29.4, 0.7, 7.5, 'rgba(50,8,48,0.55)');
    P(-4 + i * 1.9, 31.2, 0.6, 5.4, 'rgba(50,8,48,0.35)');
  }
  P(-6.2, 30.8, 12.4, 0.6, '#ffd0ea');
  P(2.2, 29.4, 2.6, 7.2, 'rgba(40,8,44,0.5)');
  // spire
  P(-0.7, 41.6, 1.4, 7, '#e8e2ee');
  P(-1.3, 43, 2.6, 1.2, '#ff3347');
  P(-0.4, 48.6, 0.8, 3.2, '#ffffff');
  // beacon
  const b = 0.55 + 0.45 * Math.sin(t * 4);
  P(-1.2, 51.4, 2.4, 1.2, `rgba(255,60,80,${0.35 + b * 0.65})`);
  P(-0.4, 51.8, 0.8, 0.8, '#fff2f2');
}

export function drawRain(ctx, t, opts = {}) {
  const { count = 110, speed = 620, slant = -0.28, color = 'rgba(190,205,235,0.28)', len = 9, seed = 1, w = 640, h = 360, minY = 0, maxY = h } = opts;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    const r1 = hash(seed + i * 3.3), r2 = hash(seed + i * 9.1 + 4.2), r3 = hash(seed + i * 5.7 + 9.4);
    const sp = speed * (0.7 + r3 * 0.6);
    const range = maxY - minY;
    const y = minY + (((r2 * range + t * sp) % range) + range) % range;
    const x = ((r1 * (w + 120) + t * sp * slant) % (w + 120) + (w + 120)) % (w + 120) - 60;
    const l = len * (0.6 + r3 * 0.8);
    ctx.moveTo(x, y);
    ctx.lineTo(x + l * slant, y + l);
  }
  ctx.stroke();
  ctx.restore();
}

export function drawParticles(ctx, particles, t) {
  for (const p of particles) {
    const age = t - p.start;
    if (age < 0 || age > p.life) continue;
    const k = age / p.life;
    const x = p.x + p.vx * age + (p.curve ? Math.sin(age * 4 + p.phase) * p.curve : 0);
    const y = p.y + p.vy * age + 0.5 * (p.g || 0) * age * age;
    const size = p.size * (p.grow ? 1 + k * p.grow : 1) * (1 - k * 0.55);
    ctx.globalAlpha = p.alpha * (1 - k) * Math.min(1, age * 10);
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.round(x - size / 2), Math.round(y - size / 2), Math.ceil(size), Math.ceil(size));
  }
  ctx.globalAlpha = 1;
}

export function postFx(ctx, t, opts = {}) {
  const { w = 640, h = 360, vignette = 0.62, grain = 0.05, scan = 0.06, tint = null, seed = 7 } = opts;
  // colour grade tint
  if (tint) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
  // vignette
  const g = ctx.createRadialGradient(w / 2, h * 0.52, h * 0.25, w / 2, h * 0.52, w * 0.72);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(0.62, `rgba(0,0,0,${vignette * 0.35})`);
  g.addColorStop(1, `rgba(0,0,0,${vignette})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // scanlines
  if (scan > 0) {
    ctx.fillStyle = `rgba(0,0,0,${scan})`;
    for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 2);
  }
  // film grain (blocky)
  if (grain > 0) {
    const frame = Math.floor(t * 24);
    const rnd = mulberry32(seed * 977 + frame * 131);
    ctx.fillStyle = `rgba(255,255,255,${grain * 0.55})`;
    for (let i = 0; i < 260; i++) {
      const x = Math.floor(rnd() * w), y = Math.floor(rnd() * h);
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.fillStyle = `rgba(0,0,0,${grain})`;
    for (let i = 0; i < 180; i++) {
      const x = Math.floor(rnd() * w), y = Math.floor(rnd() * h);
      ctx.fillRect(x, y, 2, 2);
    }
  }
}

export function drawSkyGradient(ctx, stops, w = 640, h = 360) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  for (const [p, c] of stops) g.addColorStop(p, c);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function drawSun(ctx, cx, cy, r, colors, step = 5) {
  // blocky sunset sun with concentric bands
  const bands = colors.length;
  for (let b = 0; b < bands; b++) {
    const rr = r * (1 - b * 0.16);
    pixelDisc(ctx, cx, cy, rr, colors[b], step + b);
  }
}
