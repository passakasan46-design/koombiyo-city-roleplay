// Dev-only preview: validates pixel pattern widths and renders a contact sheet.
// Usage: node scripts/preview-icons.mjs
import { createCanvas } from '@napi-rs/canvas';
import fs from 'node:fs';
import path from 'node:path';

const src = fs.readFileSync('src/components/PixelIcon.tsx', 'utf8');
const start = src.indexOf('const W = {');
const end = src.indexOf('export type PixelIconName');
const block = src.slice(start, end);

// Turn the TS object literal into evaluable JS (it is plain data + one const).
const paletteMatch = block.match(/const W = \{[\s\S]*?\};/);
const palette = paletteMatch ? paletteMatch[0] : '';
const patternsSrc = block.slice(block.indexOf('{', block.indexOf('PIXEL_PATTERNS')), block.lastIndexOf('};') + 1);
const PIXEL_PATTERNS = new Function(`${palette}\nreturn (${patternsSrc});`)();

const names = Object.keys(PIXEL_PATTERNS);
let problems = 0;
for (const name of names) {
  const p = PIXEL_PATTERNS[name];
  const widths = [...new Set(p.rows.map((r) => r.length))];
  const expectedRows = name === 'pistol' || name === 'smg' || name === 'rifle' || name === 'sniper' ? 12 : 16;
  if (widths.length > 1 || p.rows.length !== expectedRows) {
    problems++;
    console.log(`\n[${name}] rows=${p.rows.length} (expected ${expectedRows}) widths=${widths.join(',')}`);
    p.rows.forEach((r, i) => console.log(String(i).padStart(2, '0'), r.length, r));
  }
}

const cell = 120;
const cols = 7;
const rows = Math.ceil(names.length / cols);
const canvas = createCanvas(cols * cell, rows * (cell + 24));
const ctx = canvas.getContext('2d');
ctx.fillStyle = '#0d0d12';
ctx.fillRect(0, 0, canvas.width, canvas.height);
names.forEach((name, i) => {
  const p = PIXEL_PATTERNS[name];
  const w = Math.max(...p.rows.map((r) => r.length));
  const h = p.rows.length;
  const cx = (i % cols) * cell;
  const cy = Math.floor(i / cols) * (cell + 24);
  const scale = Math.floor((cell - 20) / Math.max(w, h * (w / h)));
  const px = Math.floor((cell - w * scale) / 2);
  const py = Math.floor((cell - h * scale) / 2);
  p.rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      const color = p.colors[ch];
      if (!color) return;
      ctx.fillStyle = color;
      ctx.fillRect(cx + px + x * scale, cy + py + y * scale, scale, scale);
    });
  });
  ctx.fillStyle = '#f3efe6';
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(name, cx + cell / 2, cy + cell + 16);
});
fs.mkdirSync('tmp', { recursive: true });
fs.writeFileSync('tmp/icons-sheet.png', canvas.toBuffer('image/png'));
console.log(problems ? `\n${problems} pattern(s) need attention` : '\nAll patterns valid');
console.log('sheet -> tmp/icons-sheet.png');
