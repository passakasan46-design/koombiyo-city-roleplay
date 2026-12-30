import sharp from 'sharp';
import { createCanvas, loadImage, GlobalFonts } from '@napi-rs/canvas';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const src = path.join(root, 'assets-src/logo-original.png');
const pub = path.join(root, 'public');
const logoSrc = path.join(pub, 'logo.png');

// ---------------------------------------------------------------------------
// 1. Cut the white background out of the supplied logo (flood fill from edges
//    so the white shirt + white lettering inside the mark stay opaque).
// ---------------------------------------------------------------------------
{
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const isWhite = (i) => {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    return Math.min(r, g, b) > 222 && Math.max(r, g, b) - Math.min(r, g, b) < 34;
  };
  const removed = new Uint8Array(W * H);
  const queue = [];
  const push = (x, y) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const p = y * W + x;
    if (removed[p]) return;
    if (!isWhite(p * 4)) return;
    removed[p] = 1;
    queue.push(p);
  };
  for (let x = 0; x < W; x++) { push(x, 0); push(x, H - 1); }
  for (let y = 0; y < H; y++) { push(0, y); push(W - 1, y); }
  for (let head = 0; head < queue.length; head++) {
    const p = queue[head];
    const x = p % W, y = (p / W) | 0;
    push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1);
  }
  for (let p = 0; p < W * H; p++) {
    if (removed[p]) data[p * 4 + 3] = 0;
  }
  // Feather the anti-aliased rim that touches removed pixels.
  const alphaCopy = new Uint8Array(W * H);
  for (let p = 0; p < W * H; p++) alphaCopy[p] = data[p * 4 + 3];
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const p = y * W + x;
      if (removed[p]) continue;
      if (!(removed[p - 1] || removed[p + 1] || removed[p - W] || removed[p + W])) continue;
      const i = p * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const mn = Math.min(r, g, b);
      const chroma = Math.max(r, g, b) - mn;
      if (mn > 196 && chroma < 48) {
        // whiten -> transparent; keep dark outlines fully opaque
        const t = Math.min(1, Math.max(0, (mn - 196) / 48));
        data[i + 3] = Math.round(255 * (1 - t));
        // de-fringe: pull colour toward the darker neighbours
        data[i] = Math.round(r * (1 - t * 0.35));
        data[i + 1] = Math.round(g * (1 - t * 0.35));
        data[i + 2] = Math.round(b * (1 - t * 0.35));
      }
    }
  }
  // Trim to the visible bounding box with a small margin, then pad to square.
  let minX = W, minY = H, maxX = 0, maxY = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (data[(y * W + x) * 4 + 3] > 12) {
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
  }
  const pad = 14;
  minX = Math.max(0, minX - pad); minY = Math.max(0, minY - pad);
  maxX = Math.min(W - 1, maxX + pad); maxY = Math.min(H - 1, maxY + pad);
  const cw = maxX - minX + 1, ch = maxY - minY + 1;
  const side = Math.max(cw, ch);
  const out = Buffer.alloc(side * side * 4);
  const ox = ((side - cw) / 2) | 0, oy = ((side - ch) / 2) | 0;
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const s = ((y + minY) * W + (x + minX)) * 4;
      const d = ((y + oy) * side + (x + ox)) * 4;
      out[d] = data[s]; out[d + 1] = data[s + 1]; out[d + 2] = data[s + 2]; out[d + 3] = data[s + 3];
    }
  }
  await sharp(out, { raw: { width: side, height: side, channels: 4 } })
    .resize(900, 900, { kernel: 'lanczos3' })
    .png({ compressionLevel: 9, palette: true, quality: 92, effort: 10 })
    .toFile(logoSrc);
  console.log('logo.png cutout written', side);
}

// ---------------------------------------------------------------------------
// 2. App icons + favicon + OG image
// ---------------------------------------------------------------------------
const logoBuf = await sharp(logoSrc).resize(430, 430).png().toBuffer();
const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512">
  <defs>
    <radialGradient id="g" cx="50%" cy="42%" r="70%">
      <stop offset="0" stop-color="#3a0a10"/>
      <stop offset="0.55" stop-color="#14070a"/>
      <stop offset="1" stop-color="#07070a"/>
    </radialGradient>
    <linearGradient id="r" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ff3347"/><stop offset="1" stop-color="#a40816"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="512" height="512" rx="108" fill="url(#g)"/>
  <rect x="10" y="10" width="492" height="492" rx="100" fill="none" stroke="url(#r)" stroke-width="10"/>
  <rect x="26" y="26" width="460" height="460" rx="86" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="2"/>
</svg>`;
const iconBase = await sharp(Buffer.from(iconSvg))
  .composite([{ input: logoBuf, top: 46, left: 41 }])
  .png()
  .toBuffer();
for (const [name, size] of [['icon-512.png', 512], ['icon-192.png', 192], ['apple-touch-icon.png', 180]]) {
  await sharp(iconBase).resize(size, size).png().toFile(path.join(pub, name));
}
for (const [name, size] of [['favicon-32.png', 32], ['favicon-48.png', 48]]) {
  await sharp(iconBase).resize(size, size).png().toFile(path.join(pub, name));
}
fs.copyFileSync(path.join(pub, 'favicon-48.png'), path.join(pub, 'favicon.ico'));
console.log('icons written');

// OG image (1200x630)
{
  const W = 1200, H = 630;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#08080b'); bg.addColorStop(0.55, '#12060a'); bg.addColorStop(1, '#2a060c');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  // grid
  ctx.strokeStyle = 'rgba(255,255,255,.045)'; ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  // red diagonal slashes
  ctx.save(); ctx.translate(760, 0); ctx.rotate(0.32);
  ctx.fillStyle = 'rgba(255,36,56,.16)'; ctx.fillRect(-40, -200, 70, 1100);
  ctx.fillStyle = 'rgba(255,36,56,.28)'; ctx.fillRect(52, -200, 22, 1100);
  ctx.restore();
  const glow = ctx.createRadialGradient(900, 330, 20, 900, 330, 360);
  glow.addColorStop(0, 'rgba(255,36,56,.45)'); glow.addColorStop(1, 'rgba(255,36,56,0)');
  ctx.fillStyle = glow; ctx.fillRect(540, 0, 660, H);
  const logo = await loadImage(logoSrc);
  ctx.drawImage(logo, 660, 70, 490, 490);
  try { GlobalFonts.registerFromPath('C:/Windows/Fonts/ariblk.ttf', 'ArialBlackK'); } catch {}
  ctx.fillStyle = '#f3efe6';
  ctx.font = '132px ArialBlackK, "Arial Black", sans-serif';
  ctx.fillText('KOOMBIYO', -6, 220);
  ctx.fillStyle = '#ff2438';
  ctx.fillText('CITY', -6, 348);
  ctx.font = '700 31px Arial, sans-serif';
  ctx.fillStyle = 'rgba(243,239,230,.85)';
  ctx.fillText('R O L E P L A Y   S E R V E R', 4, 402);
  ctx.fillStyle = '#ff2438'; ctx.fillRect(4, 428, 90, 5);
  ctx.font = 'italic 700 38px Arial, sans-serif';
  ctx.fillStyle = '#f3efe6';
  ctx.fillText('Live the Colombo Life...', 4, 486);
  ctx.font = '700 22px Arial, sans-serif';
  ctx.fillStyle = 'rgba(243,239,230,.62)';
  ctx.fillText('GTA V-INSPIRED MINECRAFT ROLEPLAY  •  CUSTOM COLOMBO MAP', 4, 556);
  await sharp(canvas.toBuffer('image/png')).jpeg({ quality: 88 }).toFile(path.join(pub, 'og-image.jpg'));
  console.log('og-image.jpg written');
}
