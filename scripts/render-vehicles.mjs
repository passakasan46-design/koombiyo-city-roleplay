import { createCanvas } from '@napi-rs/canvas';
import fs from 'node:fs';
import path from 'node:path';
import { drawCar, drawBus, drawTuk, drawBike, drawHeli, postFx, drawSkyGradient } from './art-lib.mjs';

const root = process.cwd();
const outDir = path.join(root, 'public/assets/vehicles');
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(path.join(root, 'tmp'), { recursive: true });

const LW = 400, LH = 260;

const shots = {
  sport: (ctx) => drawCar(ctx, 'sport', 56, 112, 6.2, {}),
  super: (ctx) => drawCar(ctx, 'super', 56, 112, 6.2, {}),
  muscle: (ctx) => drawCar(ctx, 'muscle', 50, 112, 5.9, {}),
  taxi: (ctx) => drawCar(ctx, 'taxi', 56, 114, 6.2, {}),
  police: (ctx) => drawCar(ctx, 'police', 56, 114, 6.2, { flash: 0.9 }),
  bus: (ctx) => drawBus(ctx, 42, 64, 4.7, { phase: 0.18 }),
  tuk: (ctx) => drawTuk(ctx, 66, 8, 7.9, { phase: 0.1 }),
  bike: (ctx) => drawBike(ctx, 38, 32, 7.9, { phase: 0.12 }),
  heli: (ctx) => drawHeli(ctx, 16, 44, 4.95, { rotorPhase: 0.12, time: 0.3, searchlight: true }),
};

function renderOne(name, fn) {
  const lc = createCanvas(LW, LH);
  const lctx = lc.getContext('2d');
  fn(lctx);
  const out = createCanvas(800, 520);
  const octx = out.getContext('2d');
  octx.imageSmoothingEnabled = false;
  octx.drawImage(lc, 0, 0, 800, 520);
  return out;
}

const files = ['sport', 'super', 'muscle', 'bus', 'tuk', 'bike', 'heli', 'police'];
for (const name of files) {
  const c = renderOne(name, shots[name]);
  await fs.promises.writeFile(path.join(outDir, `${name}.png`), c.toBuffer('image/png'));
}

// contact sheet for review
const sheet = createCanvas(1600, 1040);
const sctx = sheet.getContext('2d');
drawSkyGradient(sctx, [[0, '#0d0a10'], [1, '#151018']], 1600, 1040);
for (let i = 0; i < files.length; i++) {
  const name = files[i];
  const c = renderOne(name, shots[name]);
  const col = i % 4, row = Math.floor(i / 4);
  const x = col * 400, y = row * 260;
  sctx.fillStyle = 'rgba(255,36,56,0.06)';
  sctx.fillRect(x + 10, y + 10, 380, 240);
  sctx.drawImage(c, x, y, 400, 260);
  sctx.fillStyle = '#ff2438';
  sctx.font = 'bold 16px Arial';
  sctx.fillText(name.toUpperCase(), x + 18, y + 28);
}
await fs.promises.writeFile(path.join(root, 'tmp/vehicles-sheet.png'), sheet.toBuffer('image/png'));
console.log('vehicles rendered:', files.join(', '));
