import type { CSSProperties } from 'react';

interface Pattern {
  colors: Record<string, string>;
  rows: string[];
}

const W = {
  o: '#0d1016',
  M: '#c9d0dc',
  m: '#8e97a6',
  d: '#5f6878',
  B: '#c98a3c',
  b: '#8a5520',
  Y: '#ffc94a',
  R: '#ff2438',
};

export const PIXEL_PATTERNS: Record<string, Pattern> = {
  // ------------------------------------------------------------------ items
  emerald: {
    colors: { o: '#0a3b22', L: '#35d96e', h: '#b6ffd4', D: '#14934a' },
    rows: [
      '................',
      '......oooo......',
      '....ooLLLLoo....',
      '...oLLhhLLLLo...',
      '..oLLhhLLLLLLo..',
      '..oLhhLLLLLLLo..',
      '.oLLhLLLLDDDLLo.',
      '.oLLLLLLDDDDDLo.',
      '.oLLLLLDDDDDDLo.',
      '.oLLLLDDDDDDDLo.',
      '..oLLDDDDDDDDo..',
      '..oDDDDDDDDDDo..',
      '...oDDDDDDDDo...',
      '....ooDDDDoo....',
      '......oooo......',
      '................',
    ],
  },
  diamond: {
    colors: { o: '#0a3348', L: '#69e0ff', h: '#ffffff', D: '#1f9bd8' },
    rows: [
      '................',
      '.....oooooo.....',
      '...ooLLLLLLoo...',
      '..oLhhLLLLLLLo..',
      '.oLhhLLLLLLLLLo.',
      '.oLhLLLLDDDDDDo.',
      '.oLLLLLDDDDDDDo.',
      '..oLLLDDDDDDDo..',
      '...oDDDDDDDDo...',
      '....oDDDDDDo....',
      '.....oDDDDo.....',
      '......oDDo......',
      '.......oo.......',
      '................',
      '................',
      '................',
    ],
  },
  sword: {
    colors: { o: '#0a2630', L: '#8fe9ff', b: '#3fb6e0', B: '#d9f7ff', G: '#e6b94c', H: '#7a4a22' },
    rows: [
      '.......oo.......',
      '......oLLo......',
      '......oLLo......',
      '......oLLo......',
      '......oLLo......',
      '......oLLo......',
      '......oLLo......',
      '......oLbo......',
      '....ooBBBBoo....',
      '...oGGGGGGGGo...',
      '......oHHo......',
      '......oHHo......',
      '.....oGGGGo.....',
      '......oooo......',
      '................',
      '................',
    ],
  },
  pickaxe: {
    colors: { o: '#0e1a22', B: '#cfd6e0', m: '#8e97a6', H: '#8a5520', h: '#b87a3a' },
    rows: [
      '................',
      '....oooooooo....',
      '...oBBBBBBBBo...',
      '..oBBo....oBBo..',
      '..oBo......oBo..',
      '..oo........oo..',
      '.......oo.......',
      '......oHho......',
      '.....oHho.......',
      '....oHho........',
      '...oHho.........',
      '..oHho..........',
      '.oHho...........',
      '..oo............',
      '................',
      '................',
    ],
  },
  crown: {
    colors: { o: '#4a2a05', Y: '#ffcf4a', B: '#d98a1f', R: '#ff3347', b: '#4ad4ff' },
    rows: [
      '................',
      '..oo...oo...oo..',
      '.oYYo.oYYo.oYYo.',
      '.oYYo.oYYo.oYYo.',
      '.oYYYYYYYYYYYYo.',
      '.oYYYYYRRYYYYYo.',
      '.oYYYYYRRYYYYYo.',
      '.oYYYYYYYYYYYYo.',
      '.oYbYYYYYYYYbYo.',
      '.oBBBBBBBBBBBBo.',
      '.oooooooooooooo.',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  skull: {
    colors: { o: '#17151c', W: '#f3efe6', S: '#b8b2a6' },
    rows: [
      '................',
      '....oooooooo....',
      '..ooWWWWWWWWoo..',
      '.oWWWWWWWWWWWWo.',
      '.oWWWWWWWWWWWWo.',
      '.oWWooWWWWooWWo.',
      '.oWWooWWWWooWWo.',
      '.oWWWWWooWWWWWo.',
      '.oWWWWWWWWWWWWo.',
      '..oWWWWWWWWWWo..',
      '..oWWWWWWWWWWo..',
      '..oWWooWWooWWo..',
      '...oooooooooo...',
      '................',
      '................',
      '................',
    ],
  },
  star: {
    colors: { o: '#5a3b05', Y: '#ffc94a' },
    rows: [
      '.......oo.......',
      '......oYYo......',
      '......oYYo......',
      '.....oYYYYo.....',
      '.....oYYYYo.....',
      'oooooYYYYYYooooo',
      'oYYYYYYYYYYYYYYo',
      '.oYYYYYYYYYYYYo.',
      '..oYYYYYYYYYYo..',
      '..oYYYYYYYYYYo..',
      '.oYYYYYooYYYYYo.',
      '.oYYYYo..oYYYYo.',
      'oYYYYo....oYYYYo',
      'oYYYo......oYYYo',
      'oooo........oooo',
      '................',
    ],
  },
  heart: {
    colors: { o: '#4a0810', R: '#ff3347', h: '#ffb3bb' },
    rows: [
      '................',
      '..oooo....oooo..',
      '.oRRRRo..oRRRRo.',
      'oRRhRRRooRRRRRRo',
      'oRRhRRRRRRRRRRRo',
      'oRRRRRRRRRRRRRRo',
      '.oRRRRRRRRRRRRo.',
      '..oRRRRRRRRRRo..',
      '...oRRRRRRRRo...',
      '....oRRRRRRo....',
      '.....oRRRRo.....',
      '......oRRo......',
      '.......oo.......',
      '................',
      '................',
      '................',
    ],
  },
  chest: {
    colors: { o: '#241105', B: '#d0903f', D: '#a0682c', K: '#6d4218', Y: '#ffd84a', k: '#5a3410' },
    rows: [
      '................',
      '..oooooooooooo..',
      '..oBBBBBBBBBBo..',
      '..oBBBBBBBBBBo..',
      '..oBBBBBBBBBBo..',
      '..oKKKKKKKKKKo..',
      '..oDDDDDDDDDDo..',
      '..oDDDDYYDDDDo..',
      '..oDDDDYkDDDDo..',
      '..oDDDDDDDDDDo..',
      '..oDDDDDDDDDDo..',
      '..oKKKKKKKKKKo..',
      '..oooooooooooo..',
      '................',
      '................',
      '................',
    ],
  },
  compass: {
    colors: { o: '#3a3f4a', S: '#aab2c0', D: '#7b8494', R: '#ff2438', W: '#f3efe6' },
    rows: [
      '................',
      '....oooooooo....',
      '..ooSSSSSSSSoo..',
      '.oSSSSSSSSSSSSo.',
      '.oSSSSSSSSSSSSo.',
      'oSSSSSSSSSSSSSSo',
      'oSSSSSSSSSRSSSSo',
      'oSSSSSSSSRRSSSSo',
      'oSSSSSSSWWSSSSSo',
      'oSSSSSSWWSSSSSSo',
      'oSSSSSSSSSSSSSSo',
      '.oSSSSSSSSSSSSo.',
      '.oSSSSSSSSSSSSo.',
      '..ooSSSSSSSSoo..',
      '....oooooooo....',
      '................',
    ],
  },
  coin: {
    colors: { o: '#5a3a05', Y: '#ffc94a', h: '#fff0b3', D: '#e0a12a' },
    rows: [
      '................',
      '....oooooooo....',
      '..ooYYYYYYYYoo..',
      '.oYYYhhYYYYYYYo.',
      'oYYYhhYYYYYYYYYo',
      'oYYYYYYYYYYYYYYo',
      'oYYYYYDDDDYYYYYo',
      'oYYYYYDDDDYYYYYo',
      'oYYYYYDDDDYYYYYo',
      'oYYYYYDDDDYYYYYo',
      'oYYYYYYYYYYYYYYo',
      'oYYYYYYYYYYYYYYo',
      '.oYYYYYYYYYYYYo.',
      '..ooYYYYYYYYoo..',
      '....oooooooo....',
      '................',
    ],
  },
  book: {
    colors: { o: '#2a0a0d', R: '#c8202f', Y: '#ffc94a', W: '#f3efe6' },
    rows: [
      '................',
      '..oooooooooooo..',
      '..oRRRRRRRRRWo..',
      '..oRRYYYYRRRWo..',
      '..oRRRRRRRRRWo..',
      '..oRRRRRRRRRWo..',
      '..oRRRRRRRRRWo..',
      '..oRRYYYYRRRWo..',
      '..oRRRRRRRRRWo..',
      '..oRRRRRRRRRWo..',
      '..oRRRRRRRRRWo..',
      '..oRRRRRRRRRWo..',
      '..oooooooooooo..',
      '................',
      '................',
      '................',
    ],
  },
  map: {
    colors: { o: '#2a1505', G: '#3c8a4a', B: '#2a6fb0', R: '#ff3347' },
    rows: [
      '................',
      '..oooooooooooo..',
      '..oGGGBGGGBGGo..',
      '..oGGGBGGGBGGo..',
      '..oGGGBGGGBGGo..',
      '..oGGGRGGGGGGo..',
      '..oGGGRGGGGGGo..',
      '..oGGGRRRRRGGo..',
      '..oGGGGGGGRGGo..',
      '..oGGGBGGGRGGo..',
      '..oGGGBGGGRGGo..',
      '..oGGGBGGGGGGo..',
      '..oooooooooooo..',
      '................',
      '................',
      '................',
    ],
  },
  clock: {
    colors: { o: '#20242c', W: '#f3efe6', k: '#17151c' },
    rows: [
      '................',
      '....oooooooo....',
      '..ooWWWWWWWWoo..',
      '.oWWWWWWWWWWWWo.',
      '.oWWWWWkkWWWWWo.',
      '.oWWWWWkkWWWWWo.',
      '.oWWWWWkkWWWWWo.',
      '.oWWWWWkkkkkWWo.',
      '.oWWWWWWWWWWWWo.',
      '.oWWWWWWWWWWWWo.',
      '.oWWWWWWWWWWWWo.',
      '.oWWWWWWWWWWWWo.',
      '..ooWWWWWWWWoo..',
      '....oooooooo....',
      '................',
      '................',
    ],
  },
  arrow: {
    colors: { A: '#ffffff' },
    rows: [
      '................',
      '................',
      '................',
      '........AA......',
      '........AAAA....',
      '........AAAAAA..',
      '........AAAAAAAA',
      'AAAAAAAAAAAAAAAA',
      'AAAAAAAAAAAAAAAA',
      '........AAAAAAAA',
      '........AAAAAA..',
      '........AAAA....',
      '........AA......',
      '................',
      '................',
      '................',
    ],
  },

  // ---------------------------------------------------------------- weapons
  pistol: {
    colors: W,
    rows: [
      '........................',
      '..ooooooooooooooooooo...',
      '..oMmmmmmmmmmmmmmmmMo...',
      '..oMmmmmmmmmmmmmmmmMo...',
      '..ooooooooooooooooooo...',
      '.....oMmo..ooo..........',
      '.....oMmo.o..o..........',
      '.....oMmo..ooo..........',
      '.....oMdo...............',
      '.....oMdo...............',
      '.....oooo...............',
      '........................',
    ],
  },
  smg: {
    colors: W,
    rows: [
      '........................',
      '.........ooo............',
      '...ooooooooooooooo......',
      '...oMMMMMMMMMMMMMoo.....',
      '...oMmmmmmmmmmmmmMMMmo..',
      '...oMmmmmmmmmmmmmooo....',
      '...oooooooooooooo.......',
      '.....oMMo..oMmo.........',
      '.....oMMo..oMmo.........',
      '.....oMdo...oMmo........',
      '.....oooo...oMmo........',
      '.............oo.........',
    ],
  },
  rifle: {
    colors: W,
    rows: [
      '........................',
      '........................',
      '......................oo',
      '.....ooooooooooooooooooo',
      'oBBBBBoMmmmmmmmmmmmmMMMo',
      'oBBBBBommmmmmmmmmmmmmmmo',
      '.......ooooooooooooo....',
      '.......oBBo..oMmo.......',
      '.......oBBo...oMmo......',
      '.......oBBo...oMmo......',
      '.......oooo...oMmo......',
      '...............oo.......',
    ],
  },
  sniper: {
    colors: W,
    rows: [
      '........................',
      '....oooooooo............',
      '...oBBBBBBBBo...........',
      '...oBBBBBBBBo...........',
      '..oooooooooooooooooooooo',
      '..oMmmmmmmmmmmmmmmmmMmmo',
      'oBBBBooooooooooooooo....',
      'oBBBBooMmo.......oo...oo',
      'oBBBBooMdo.......oo...oo',
      'ooooooooooo......oo...oo',
      '........................',
      '........................',
    ],
  },
  machete: {
    colors: { o: '#1c1f26', B: '#e6edf5', h: '#ffffff', b: '#9aa5b5', H: '#8a5520' },
    rows: [
      '.....oooooo.....',
      '....oBBBBBBo....',
      '....ohBBBBBo....',
      '....ohBBBBBo....',
      '....oBBBBBBo....',
      '....oBBBBBBo....',
      '....oBBBBBBo....',
      '....oBBBBbBo....',
      '....oBBBbbBo....',
      '...oooooooooo...',
      '......ohHo......',
      '......ohHo......',
      '......oHHo......',
      '......oooo......',
      '................',
      '................',
    ],
  },
  grenade: {
    colors: { o: '#12200f', G: '#4e7a35', g: '#355a24', h: '#86b85c', Y: '#b9c0cc' },
    rows: [
      '.......oo.......',
      '......oooo......',
      '.....oYYYYo.....',
      '....oGGGGGGo....',
      '...oGGhhGGGGo...',
      '...oGhhGGGGGo...',
      '...oGGGGGGGGo...',
      '...oGgGGGGggo...',
      '...oggggggggo...',
      '....oggggggo....',
      '.....oooooo.....',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  },
};

export type PixelIconName = keyof typeof PIXEL_PATTERNS;

interface Rect {
  x: number;
  y: number;
  w: number;
  c: string;
}

const rectCache = new Map<string, { w: number; h: number; rects: Rect[] }>();

function build(name: PixelIconName) {
  const cached = rectCache.get(name);
  if (cached) return cached;
  const p = PIXEL_PATTERNS[name];
  const w = Math.max(...p.rows.map((r) => r.length));
  const h = p.rows.length;
  const rects: Rect[] = [];
  p.rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      const color = p.colors[ch];
      if (!color) {
        x++;
        continue;
      }
      let run = 1;
      while (x + run < row.length && row[x + run] === ch) run++;
      rects.push({ x, y, w: run, c: color });
      x += run;
    }
  });
  const built = { w, h, rects };
  rectCache.set(name, built);
  return built;
}

export function PixelIcon({
  name,
  size = 28,
  className,
  style,
}: {
  name: PixelIconName;
  size?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const { w, h, rects } = build(name);
  const height = Math.max(1, Math.round((size * h) / w));
  return (
    <svg
      className={className}
      style={style}
      width={size}
      height={height}
      viewBox={`0 0 ${w} ${h}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={1} fill={r.c} />
      ))}
    </svg>
  );
}
