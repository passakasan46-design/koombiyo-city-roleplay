// Renders the four scroll-driven cinematic clips (1280x720, 24fps, H.264) plus posters.
// Usage: node scripts/render-videos.mjs [--stills] [--only=city|street|heli|hustle]

import { createCanvas } from '@napi-rs/canvas';
import ffmpegPath from 'ffmpeg-static';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import path from 'node:path';
import {
  clamp, lerp, invLerp, smooth, easeIn, easeOut, easeInOut, hash, rgba, mix,
  px, pixelDisc, drawCar, drawBus, drawTuk, drawBike, drawHeli, drawGuy, drawPalm,
  makeBuildings, drawBuilding, drawScrollingSkyline, drawLotusTower, drawRain,
  postFx, drawSkyGradient, drawSun,
} from './art-lib.mjs';

const W = 640, H = 360;
const OW = 1280, OH = 720;
const FPS = 24, DUR = 6;
const FRAMES = FPS * DUR;
const root = process.cwd();
const outDir = path.join(root, 'public/assets/videos');
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(path.join(root, 'tmp'), { recursive: true });

const args = process.argv.slice(2);
const STILLS = args.includes('--stills');
const ONLY = (args.find((a) => a.startsWith('--only=')) || '').split('=')[1] || null;

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------
function radial(ctx, cx, cy, r, inner, outer = 'rgba(0,0,0,0)', mode = 'source-over') {
  ctx.save();
  ctx.globalCompositeOperation = mode;
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.restore();
}

function forWrapped(layout, scroll, cb, pad = 80) {
  const span = layout.span;
  const off = ((scroll % span) + span) % span;
  for (const b of layout.list) {
    for (const shift of [0, span, -span]) {
      const x = b.x - off + shift;
      if (x > W + pad || x + b.w < -pad) continue;
      cb({ ...b, x }, b.idx);
    }
  }
}

function makeList(opts) {
  const layout = makeBuildings(opts);
  layout.list = layout.list.map((b, i) => ({ ...b, idx: i }));
  return layout;
}

// ---------------------------------------------------------------------------
// precomputed building layouts
// ---------------------------------------------------------------------------
const cityFar = makeList({ seed: 11, from: -80, to: 780, minW: 22, maxW: 44, minH: 38, maxH: 112, gap: 3 });
const cityMid = makeList({ seed: 19, from: -80, to: 780, minW: 40, maxW: 74, minH: 26, maxH: 52, gap: 5 });
const streetFar = makeList({ seed: 27, from: -70, to: 780, minW: 26, maxW: 48, minH: 46, maxH: 118, gap: 3 });
const streetMid = makeList({ seed: 33, from: -80, to: 800, minW: 46, maxW: 86, minH: 66, maxH: 118, gap: 3 });
const heliFar = makeList({ seed: 43, from: -70, to: 780, minW: 24, maxW: 46, minH: 36, maxH: 98, gap: 3 });
const heliMid = makeList({ seed: 51, from: -80, to: 800, minW: 34, maxW: 66, minH: 58, maxH: 132, gap: 3 });
const hustleFar = makeList({ seed: 61, from: -70, to: 800, minW: 24, maxW: 46, minH: 24, maxH: 78, gap: 3 });
const hustleShops = makeList({ seed: 73, from: -90, to: 820, minW: 54, maxW: 84, minH: 62, maxH: 112, gap: 4 });

// ===========================================================================
// SCENE 1 — CITY (dusk-to-night flyover of Colombo-inspired coast)
// ===========================================================================
function sceneCity(ctx, t, p) {
  const dark = smooth(invLerp(0.1, 1, p)) * 0.5;
  const z = lerp(1.05, 1.11, smooth(p));
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.scale(z, z);
  ctx.translate(-W / 2 + lerp(6, -6, p), -H / 2);

  // sky
  drawSkyGradient(ctx, [
    [0, mix('#1a0a2a', '#0e0718', dark)],
    [0.3, mix('#571233', '#35102a', dark)],
    [0.52, mix('#b0242f', '#751b2c', dark)],
    [0.66, mix('#ff5f35', '#bd3a30', dark)],
    [0.76, mix('#ffb257', '#d8663f', dark)],
    [1, '#1b0a12'],
  ], W + 120, H + 80);
  ctx.translate(-60, -40);
  // re-extend sky into overscan
  px(ctx, -80, -40, 800, 90, mix('#1a0a2a', '#0e0718', dark));

  // sun
  const sunX = 452 - p * 26, sunY = lerp(150, 204, smooth(p));
  radial(ctx, sunX, sunY, 230, `rgba(255,150,70,${0.5 - dark * 0.25})`);
  radial(ctx, sunX, sunY, 110, 'rgba(255,205,120,0.55)');
  drawSun(ctx, sunX, sunY, 46, ['#fff0b6', '#ffd27a', '#ffa352', '#ff7a3f', '#f2573a'], 4);
  // sun slice lines (retro)
  ctx.fillStyle = 'rgba(255,120,70,0.35)';
  for (let i = 0; i < 4; i++) ctx.fillRect(sunX - 40, sunY + 14 + i * 9, 80, 2.5);

  // clouds
  for (let i = 0; i < 6; i++) {
    const cw = 90 + hash(i * 3.1) * 110;
    const cx = ((i * 143 + 20 - p * (22 + i * 5)) % 860 + 860) % 860 - 110;
    const cy = 40 + (i % 4) * 27 + hash(i) * 10;
    px(ctx, cx, cy, cw, 6, `rgba(52,16,42,${0.55 + dark * 0.2})`);
    px(ctx, cx + cw * 0.18, cy - 6, cw * 0.55, 6, `rgba(72,20,48,${0.5 + dark * 0.15})`);
    px(ctx, cx + cw * 0.1, cy + 6, cw * 0.45, 4, `rgba(40,12,34,0.55)`);
    px(ctx, cx + cw * 0.5, cy - 2, cw * 0.32, 5, `rgba(255,110,80,${0.14})`);
  }

  // birds
  for (let i = 0; i < 4; i++) {
    const bx = 620 - ((p * (240 + i * 40) + i * 150) % 820);
    const by = 66 + i * 15 + Math.sin(t * 2 + i) * 5;
    const flap = Math.sin(t * 7 + i * 2) > 0 ? 0 : 3;
    px(ctx, bx, by + flap, 4, 2, '#1c0c18');
    px(ctx, bx - 4, by + 2 - flap, 4, 2, '#1c0c18');
    px(ctx, bx + 4, by + 2 - flap, 4, 2, '#1c0c18');
  }

  // far skyline
  drawScrollingSkyline(ctx, cityFar, 232, 18 + p * 24, {
    color: mix('#43162b', '#1b0c1d', dark), color2: mix('#2c0f22', '#120813', dark), rim: 'rgba(255,125,90,0.35)',
    win: '#ffd27a', win2: '#ff9a4a', lit: lerp(0.1, 0.34, p), t, alpha: 0.96, minAlpha: 0.25,
    winW: 3, winH: 3, gapX: 4, gapY: 4, padX: 5, padY: 8, flicker: 0.02,
  });

  // lotus tower
  const lotX = 522 - p * 8, lotBase = 234, lotS = 2.25;
  radial(ctx, lotX, lotBase - 36 * lotS, 62, 'rgba(255,70,165,0.30)');
  drawLotusTower(ctx, lotX, lotBase, lotS, t);

  // sea
  const sea = ctx.createLinearGradient(0, 232, 0, 272);
  sea.addColorStop(0, mix('#5d1a2c', '#2a0e1e', dark));
  sea.addColorStop(0.4, mix('#37101f', '#190a14', dark));
  sea.addColorStop(1, '#0f0710');
  ctx.fillStyle = sea;
  ctx.fillRect(-40, 232, 740, 46);
  // horizon glow line
  px(ctx, -40, 231, 740, 1.4, 'rgba(255,160,95,0.45)');
  // sun reflection dashes
  for (let i = 0; i < 17; i++) {
    const yy = 234 + i * 1.8;
    const wob = Math.sin(t * 2.6 + i * 1.3) * (5 + i * 1.3);
    const ww = 54 - i * 2.3 + Math.sin(t * 3.4 + i) * 6;
    px(ctx, sunX - ww / 2 + wob, yy, Math.max(4, ww), 1.5, `rgba(255,${Math.round(170 - i * 4)},90,${0.62 - i * 0.03})`);
  }
  for (let i = 0; i < 12; i++) {
    const xx = ((hash(i * 3.7) * 700 + t * (6 + hash(i) * 8)) % 700) - 30;
    px(ctx, xx, 236 + hash(i * 1.3) * 28, 8 + hash(i * 5) * 14, 1.2, 'rgba(255,130,100,0.22)');
  }

  // harbour cranes & containers (left, port)
  ctx.save();
  ctx.translate(-p * 8, 0);
  for (let c = 0; c < 3; c++) {
    const cx = 26 + c * 46;
    const ink = '#180b15', ink2 = '#25111e';
    px(ctx, cx, 196, 4, 44, ink);
    px(ctx, cx - 8, 236, 22, 4, ink);
    // boom
    for (let k = 0; k < 24; k++) px(ctx, cx + k * 1.8, 196 - k * 1.1, 4, 3, k % 6 === 0 ? ink2 : ink);
    px(ctx, cx - 2, 188, 8, 8, ink2);
    // cables
    px(ctx, cx + 16, 200, 1, 22, ink); px(ctx, cx + 30, 190, 1, 28, ink);
    px(ctx, cx + 16, 222, 8, 5, '#3a1a26');
    // beacon
    if (Math.sin(t * 5 + c * 2) > 0.3) px(ctx, cx + 1, 192, 2, 2, '#ff4a5a');
  }
  for (let c = 0; c < 7; c++) {
    const cols = ['#3a1a26', '#1e2c3a', '#3d2c1d', '#2b1a2f', '#402028'];
    px(ctx, 8 + c * 17, 244 - (c % 3) * 5, 15, 5, cols[c % cols.length]);
    px(ctx, 10 + c * 17, 244 - (c % 3) * 5, 11, 1, 'rgba(255,255,255,0.08)');
  }
  ctx.restore();

  // low waterfront buildings on the right (Galle Face-ish hotels)
  drawScrollingSkyline(ctx, cityMid, 278, 40 + p * 36, {
    color: mix('#2a1120', '#150b16', dark), color2: '#0f0811', rim: 'rgba(255,140,95,0.28)',
    win: '#ffd58a', win2: '#ff9b55', lit: lerp(0.18, 0.42, p), t, winW: 4, winH: 4, gapX: 4, gapY: 4, padX: 6, padY: 7,
  });

  // promenade rail
  px(ctx, -40, 260, 740, 3, '#2a1420');
  px(ctx, -40, 260, 740, 1, 'rgba(255,140,95,0.35)');
  for (let x = -40 + ((p * 44) % 14); x < 700; x += 14) px(ctx, x, 254, 1.6, 7, '#2a1420');

  // road
  const road = ctx.createLinearGradient(0, 263, 0, 360);
  road.addColorStop(0, '#21101b');
  road.addColorStop(0.4, '#190c15');
  road.addColorStop(1, '#0c070c');
  ctx.fillStyle = road;
  ctx.fillRect(-80, 263, 820, 240);
  px(ctx, -80, 263, 820, 1.6, 'rgba(255,150,100,0.35)');
  // kerb dashes
  for (let x = -40 - ((p * 70) % 26); x < 700; x += 26) px(ctx, x, 267, 15, 2, 'rgba(255,190,150,0.35)');
  // lane dashes
  for (let x = -40 - ((p * 150) % 74); x < 720; x += 74) px(ctx, x, 316, 34, 3, 'rgba(255,235,215,0.42)');
  for (let x = -40 - ((p * 260) % 110); x < 720; x += 110) px(ctx, x, 348, 52, 4, 'rgba(255,225,200,0.28)');
  // warm road sheen
  radial(ctx, 440, 300, 130, 'rgba(255,120,70,0.13)', 'rgba(255,120,70,0)', 'lighter');

  // palms along the promenade
  const palmWrap = 250;
  for (let i = 0; i < 5; i++) {
    const baseX = i * 160 + 30;
    const x = ((baseX - 30 - p * 40) % palmWrap + palmWrap) % palmWrap - 10;
    drawPalm(ctx, x, 266, 2.15, { color: '#100a12', rim: 'rgba(255,120,80,0.35)', frond: '#0e1312', frondRim: 'rgba(255,130,80,0.25)', t, wind: 0.8, lean: i % 2 ? 1 : -1 });
  }
  // street lamps
  for (let i = 0; i < 3; i++) {
    const x = ((i * 230 + 120 - p * 60) % 690 + 690) % 690 - 40;
    px(ctx, x, 198, 3, 68, '#130b13');
    px(ctx, x, 198, 12, 2.4, '#130b13');
    px(ctx, x + 8, 200, 7, 3.4, '#ffd98a');
    radial(ctx, x + 12, 204, 34, 'rgba(255,215,140,0.32)', 'rgba(255,215,140,0)', 'lighter');
  }

  // red city bus driving along the road (left -> right)
  const busS = 2.25;
  const busX = -190 + p * 930;
  const busY = 331 - 22.4 * busS;
  // bus shadow
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(busX + 10, 331, 67 * busS - 24, 7);
  // headlight glow ahead
  radial(ctx, busX + 67 * busS + 26, busY + 18 * busS, 58, 'rgba(255,220,150,0.35)', 'rgba(255,220,150,0)', 'lighter');
  // headlight beam on road
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const hb = ctx.createLinearGradient(busX + 64 * busS, 0, busX + 64 * busS + 100, 0);
  hb.addColorStop(0, 'rgba(255,225,160,0.26)');
  hb.addColorStop(1, 'rgba(255,225,160,0)');
  ctx.fillStyle = hb;
  ctx.beginPath();
  ctx.moveTo(busX + 63 * busS, busY + 16 * busS);
  ctx.lineTo(busX + 63 * busS + 106, busY + 7 * busS);
  ctx.lineTo(busX + 63 * busS + 106, busY + 27 * busS);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  const busBob = Math.sin(t * 14) * 0.7;
  drawBus(ctx, busX, busY + busBob, busS, { phase: p * 5.2 });
  // warm rim on bus roof
  px(ctx, busX + 5 * busS, busY + busBob + 1 * busS, 54 * busS, 1.2, 'rgba(255,190,130,0.35)');

  // slow passing car (behind bus lane, far)
  // (simple pixel silhouette)
  const carX2 = 690 - p * 500;
  drawCar(ctx, 'muscle', carX2, 282, 1.25, {});
  radial(ctx, carX2 - 6, 298, 26, 'rgba(255,50,60,0.28)', 'rgba(255,50,60,0)', 'lighter');

  // foreground foliage corners
  radial(ctx, 540, 360, 260, 'rgba(8,5,9,0.62)');
  drawPalm(ctx, -16, 26, 4.4, { crownOnly: true, color: '#070509', frond: '#08070b', frondRim: 'rgba(255,110,70,0.2)', t, wind: 1.1 });
  drawPalm(ctx, 660, 30, 4.0, { crownOnly: true, color: '#070509', frond: '#08070b', frondRim: 'rgba(255,110,70,0.16)', t: t + 2, wind: 1.1 });

  // floating embers / dust
  for (let i = 0; i < 18; i++) {
    const x = ((hash(i * 4.1) * 700 + t * (8 + hash(i) * 14)) % 700) - 30;
    const y = 120 + hash(i * 7.3) * 220 - ((t * (6 + hash(i * 2)) + i * 10) % 40);
    px(ctx, x, y, 2, 2, `rgba(255,170,110,${0.12 + hash(i * 1.7) * 0.2})`);
  }

  ctx.restore();
  postFx(ctx, t, { w: W, h: H, vignette: 0.6, grain: 0.05, scan: 0.05, tint: '#ffeee2', seed: 3 });
}

// ===========================================================================
// SCENE 2 — STREET (night drift chase)
// ===========================================================================
const NEON = ['#ff2c3f', '#ff4fa3', '#ffb347', '#f4ece6', '#ff2438', '#ff7a5c'];

function drawNeon(ctx, x, y, w, h, color, t, kind = 0) {
  const flick = hash(Math.floor(t * 13) + x * 0.31) > 0.92 ? 0.4 : 1;
  ctx.save();
  ctx.globalAlpha = flick;
  ctx.fillStyle = rgba(color, 0.08); ctx.fillRect(x - 16, y - 13, w + 32, h + 26);
  ctx.fillStyle = rgba(color, 0.16); ctx.fillRect(x - 8, y - 7, w + 16, h + 14);
  px(ctx, x, y, w, h, '#140a12');
  px(ctx, x + 2, y + 2, w - 4, 1.6, color);
  px(ctx, x + 2, y + h - 3.6, w - 4, 1.6, color);
  px(ctx, x + 2, y + 2, 1.6, h - 4, color);
  px(ctx, x + w - 3.6, y + 2, 1.6, h - 4, color);
  const n = Math.max(1, Math.floor((w - 10) / 8));
  for (let i = 0; i < n; i++) {
    const hx = x + 6 + i * 8;
    if (kind === 0) {
      px(ctx, hx, y + 5, 4.4, 2, color); px(ctx, hx + 1, y + 8, 2.4, h - 13, color);
    } else if (kind === 1) {
      px(ctx, hx, y + 5, 5, h - 11, rgba(color, 0.9)); px(ctx, hx + 1, y + 7, 3, h - 15, '#150a12');
    } else {
      px(ctx, hx + 1.5, y + 5, 2, h - 11, color); px(ctx, hx - 0.5, y + 9, 6, 2, color);
    }
  }
  ctx.restore();
}

function sceneStreet(ctx, t, p) {
  const shakeK = smooth(invLerp(0.08, 0.3, p)) * (0.55 + 0.45 * Math.sin(p * 15));
  ctx.save();
  ctx.translate(Math.sin(t * 71) * shakeK * 1.8, Math.cos(t * 59) * shakeK * 1.1);

  // sky
  drawSkyGradient(ctx, [[0, '#07060d'], [0.42, '#150a17'], [0.68, '#2c0c1c'], [0.82, '#551021'], [1, '#1b0a13']], W + 40, H + 20);

  // far skyline
  drawScrollingSkyline(ctx, streetFar, 266, 30 + p * 120, {
    color: '#120b19', color2: '#1b0d1d', rim: '#3a1829', win: '#ffd27a', win2: '#ff6a8a', lit: 0.24, t,
    winW: 3, winH: 3, gapX: 4, gapY: 4, padX: 5, padY: 8, alpha: 0.95, flicker: 0.03,
  });
  // horizon haze
  const haze = ctx.createLinearGradient(0, 140, 0, 268);
  haze.addColorStop(0, 'rgba(90,20,45,0)');
  haze.addColorStop(1, 'rgba(140,30,60,0.32)');
  ctx.fillStyle = haze; ctx.fillRect(-20, 140, 700, 130);

  // mid shopfronts + neon
  const scrollMid = 60 + p * 430;
  const reflections = [];
  forWrapped(streetMid, scrollMid, (b, i) => {
    drawBuilding(ctx, b, 266, 0, {
      color: '#180d17', color2: '#24101d', rim: '#4a1c2e', win: '#ffd58a', win2: '#ff8a5c',
      lit: 0.36, t, winW: 6, winH: 6, gapX: 5, gapY: 6, padX: 7, padY: 9, flicker: 0.03,
    });
    const color = NEON[b.idx % NEON.length];
    // neon signs
    if (b.idx % 2 === 0) {
      const sw = Math.min(b.w - 18, 42), sx = b.x + 8, sy = 266 - b.h + 16 + (b.idx % 3) * 14;
      drawNeon(ctx, sx, sy, sw, 17, color, t, b.idx % 3);
      reflections.push({ x: sx + sw / 2, w: sw, color, k: 0.7 });
    } else {
      const sw = b.w - 16, sx = b.x + 8, sy = 266 - 48;
      drawNeon(ctx, sx, sy, sw, 12, color, t, 2);
      reflections.push({ x: sx + sw / 2, w: sw, color, k: 0.9 });
    }
    // vertical blade sign
    if (b.idx % 3 === 1) {
      const color2 = NEON[(b.idx + 2) % NEON.length];
      drawNeon(ctx, b.x + b.w - 13, 266 - b.h + 26, 9, 40, color2, t, 1);
      reflections.push({ x: b.x + b.w - 8, w: 14, color: color2, k: 0.5 });
    }
    // storefront awning + lit doorway
    px(ctx, b.x + 4, 258, b.w - 8, 8, '#2a1420');
    px(ctx, b.x + 4, 258, b.w - 8, 2, color);
    for (let k = 0; k < (b.w - 8) / 8; k++) px(ctx, b.x + 4 + k * 8, 260, 4, 4, 'rgba(0,0,0,0.25)');
    const doorX = b.x + Math.round(b.w * 0.32);
    px(ctx, doorX - 2, 270, 22, 10, rgba(color, 0.5));
    px(ctx, doorX + 1, 271, 16, 9, '#ffe6b0');
  });

  // sidewalk + road
  const road = ctx.createLinearGradient(0, 270, 0, 360);
  road.addColorStop(0, '#1c1622');
  road.addColorStop(0.25, '#13111a');
  road.addColorStop(1, '#09080d');
  ctx.fillStyle = road;
  ctx.fillRect(-20, 270, 700, 100);
  // kerb
  px(ctx, -20, 262, 700, 5, '#261b2a');
  px(ctx, -20, 262, 700, 1.6, '#5a3c56');
  for (let x = -20 - ((t * 430) % 40); x < 680; x += 40) px(ctx, x, 264, 22, 1.4, 'rgba(255,255,255,0.14)');

  // wet neon reflections on road
  for (const r of reflections) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 7; k++) {
      const yy = 286 + k * 9 + ((Math.floor(t * 9) + k) % 2) * 1.5;
      const wob = Math.sin(t * 5 + k * 1.7 + r.x) * 3;
      ctx.fillStyle = rgba(r.color, 0.13 * r.k * (1 - k * 0.1));
      ctx.fillRect(r.x - r.w * 0.28 + wob, yy, r.w * 0.56, 3);
    }
    ctx.restore();
  }
  // lane dashes
  for (let x = -100 - ((t * 520) % 90); x < 700; x += 90) {
    px(ctx, x, 300, 36, 3, 'rgba(240,230,225,0.28)');
    px(ctx, x, 332, 44, 3.6, 'rgba(240,230,225,0.42)');
    px(ctx, x, 354, 52, 4, 'rgba(240,230,225,0.25)');
  }

  // street lamps
  for (let i = 0; i < 4; i++) {
    const span = 500;
    const x = ((i * 165 + 40 - t * 430) % span + span) % span - 80;
    px(ctx, x, 150, 3, 118, '#0e0b12');
    px(ctx, x, 150, 15, 2.4, '#0e0b12');
    px(ctx, x + 11, 152, 9, 4, '#ffe9a8');
    radial(ctx, x + 15, 156, 40, 'rgba(255,225,160,0.38)', 'rgba(255,225,160,0)', 'lighter');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const cone = ctx.createLinearGradient(x + 15, 156, x + 15, 300);
    cone.addColorStop(0, 'rgba(255,225,160,0.16)');
    cone.addColorStop(1, 'rgba(255,225,160,0)');
    ctx.fillStyle = cone;
    ctx.beginPath(); ctx.moveTo(x + 10, 156); ctx.lineTo(x + 20, 156); ctx.lineTo(x + 85, 300); ctx.lineTo(x - 55, 300); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // police presence creeping in from behind
  const policeK = smooth(invLerp(0.42, 0.7, p));
  const sirenOn = Math.sin(t * 23) > 0;
  if (policeK > 0) {
    const gx = 46 + policeK * 60;
    radial(ctx, gx, 228, 150, rgba(sirenOn ? '#ff1f3d' : '#2f7bff', 0.26 * policeK), 'rgba(0,0,0,0)', 'lighter');
    radial(ctx, gx + 46, 238, 110, rgba(sirenOn ? '#2f7bff' : '#ff1f3d', 0.16 * policeK), 'rgba(0,0,0,0)', 'lighter');
  }

  // wet sheen highlight
  radial(ctx, 330, 322, 220, 'rgba(255,90,110,0.07)', 'rgba(0,0,0,0)', 'lighter');

  // runners (foot chase, early)
  for (let i = 0; i < 2; i++) {
    let rx = 690 - p * 1480 + i * 52;
    if (rx > -60 && rx < 700) {
      const bob = Math.abs(Math.sin(t * 15 + i * 2)) * 2.5;
      drawGuy(ctx, rx, 322, 2.75, {
        facing: -1, walk: t * 15 + i * 2.2, bob, shirt: i === 0 ? '#f1ede4' : '#e0d8ca',
        shirtShade: i === 0 ? '#c9c2b4' : '#bab1a0', pants: '#17171e',
        skin: i === 0 ? '#c98a58' : '#a86f45', hair: '#231914', glasses: false, beard: i === 0,
      });
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(rx - 12, 322, 24, 3);
    }
  }

  // police car (small, far lane)
  if (p > 0.44) {
    const pcx = -70 + (p - 0.44) * 330;
    drawCar(ctx, 'police', pcx, 249, 2.05, { flash: sirenOn ? 0.95 : 0.1 });
    radial(ctx, pcx + 46, 242, 26, rgba(sirenOn ? '#ff2038' : '#3f8cff', 0.55), 'rgba(0,0,0,0)', 'lighter');
  }

  // --- hero sports car ---
  const s = 3.45;
  const carX = (pp) => 214 + easeInOut(pp) * 86 + Math.sin(pp * 8.2) * 11 + Math.sin(pp * 19) * 1.6;
  const cx = carX(p);
  const cyGrid = 287.2 + Math.sin(t * 12) * 1.2;
  const carAngle = Math.sin(p * 8.8 + 0.35) * 0.062 - 0.02;
  const carCx = cx + 48 * s / 2, carCy = cyGrid + 9.2 * s;
  const rearXAt = (pp) => carX(pp) + 24;

  // smoke behind car
  for (let k = 0; k < 20; k++) {
    const cyc = p * 2.1 + k / 20;
    const u = cyc % 1;
    const p0 = Math.max(0, p - u / 2.1);
    const px0 = rearXAt(p0) + 2;
    const x = px0 - u * 82 - (k % 3) * 4;
    const y = 340 - u * 38 - (k % 4) * 4 + Math.sin(u * 9 + k) * 4;
    const size = 5 + u * 17;
    ctx.fillStyle = `rgba(196,184,208,${(1 - u) * 0.30 * smooth(invLerp(0, 0.06, p))})`;
    ctx.fillRect(Math.round(x - size / 2), Math.round(y - size / 2), Math.ceil(size), Math.ceil(size));
  }
  // road shadow
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(cx + 84, 342, 88, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // red reflection of car on wet road
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const refl = ctx.createLinearGradient(0, 340, 0, 360);
  refl.addColorStop(0, 'rgba(255,40,60,0.22)');
  refl.addColorStop(1, 'rgba(255,40,60,0)');
  ctx.fillStyle = refl;
  ctx.fillRect(cx + 8, 340, 48 * s - 16, 20);
  ctx.restore();

  // headlight beam
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const hx1 = cx + 43 * s, hy1 = cyGrid + 9.6 * s;
  const beam = ctx.createLinearGradient(hx1, hy1, hx1 + 230, hy1 + 6);
  beam.addColorStop(0, 'rgba(255,236,170,0.36)');
  beam.addColorStop(1, 'rgba(255,236,170,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(hx1, hy1 - 5);
  ctx.lineTo(hx1 + 240, hy1 - 46);
  ctx.lineTo(hx1 + 240, hy1 + 62);
  ctx.lineTo(hx1, hy1 + 9);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // car body
  ctx.save();
  ctx.translate(carCx, carCy);
  ctx.rotate(carAngle);
  ctx.translate(-carCx, -carCy);
  drawCar(ctx, 'sport', cx, cyGrid, s, {});
  ctx.restore();

  // headlight + tail glow
  radial(ctx, cx + 46 * s, cyGrid + 9.3 * s, 30, 'rgba(255,236,170,0.65)', 'rgba(255,236,170,0)', 'lighter');
  radial(ctx, cx + 1.4 * s, cyGrid + 9.2 * s, 24, 'rgba(255,60,50,0.55)', 'rgba(255,60,50,0)', 'lighter');

  // smoke in front (light layer)
  for (let k = 0; k < 8; k++) {
    const cyc = p * 2.4 + k / 8 + 0.4;
    const u = cyc % 1;
    const x = carX(Math.max(0, p - u / 2.4)) + 18 - u * 50 + (k % 2) * 10;
    const y = 343 + (k % 3) * 4 - u * 12;
    const size = 4 + u * 12;
    ctx.fillStyle = `rgba(220,210,230,${(1 - u) * 0.14})`;
    ctx.fillRect(x - size / 2, y - size / 2, size, size);
  }

  // sparks from rear wheel
  for (let k = 0; k < 16; k++) {
    const cyc = p * 3.6 + k / 16;
    const u = cyc % 1;
    const p0 = Math.max(0, p - u / 3.6);
    const ox = rearXAt(p0) + 4, oy = 339;
    const vx = -(70 + hash(k * 3.1) * 150), vy = -(70 + hash(k * 7.7) * 130);
    const x = ox + vx * u * 0.24;
    const y = oy + vy * u * 0.24 + 300 * u * u * 0.24;
    const size = 2 + (k % 2);
    px(ctx, x, y, size, size, k % 3 === 0 ? '#fff0a8' : k % 3 === 1 ? '#ffb347' : '#ff5a3d');
  }

  // speed lines
  for (let k = 0; k < 26; k++) {
    const y = 40 + hash(k * 7.31) * 300;
    const len = 26 + hash(k * 2.17) * 95;
    const sp = 0.8 + hash(k * 4.1) * 0.7;
    const x = 760 - ((p * 1350 * sp + hash(k * 5.7) * 960) % 960);
    px(ctx, x, y, len, k % 5 === 0 ? 2 : 1.2, `rgba(255,${k % 4 === 0 ? 150 : 220},${k % 4 === 0 ? 160 : 230},${0.07 + hash(k) * 0.12})`);
  }

  // rain
  drawRain(ctx, t, { count: 120, speed: 640, slant: -0.3, color: 'rgba(200,210,240,0.20)', len: 10, seed: 11 });
  // splashes on road
  for (let k = 0; k < 22; k++) {
    const cyc = (t * (1.8 + hash(k) * 1.2) + hash(k * 3.3)) % 1;
    const x = hash(k * 9.1) * 660 - 10;
    const y = 286 + hash(k * 4.7) * 68;
    px(ctx, x - cyc * 3, y - cyc * 2, 2, 1, `rgba(220,230,255,${(1 - cyc) * 0.35})`);
    px(ctx, x + cyc * 3, y - cyc * 2, 2, 1, `rgba(220,230,255,${(1 - cyc) * 0.35})`);
  }

  // foreground vignette bits
  px(ctx, -20, 356, 700, 6, 'rgba(0,0,0,0.55)');

  ctx.restore();
  postFx(ctx, t, { w: W, h: H, vignette: 0.66, grain: 0.06, scan: 0.055, tint: '#ffe6eb', seed: 9 });
}

// ===========================================================================
// SCENE 3 — HELI (night rooftop overwatch)
// ===========================================================================
function sceneHeli(ctx, t, p) {
  ctx.save();
  const z = lerp(1.025, 1.065, smooth(p));
  ctx.translate(W / 2, H / 2);
  ctx.scale(z, z);
  ctx.translate(-W / 2 + lerp(5, -5, smooth(p)), -H / 2);

  // sky
  drawSkyGradient(ctx, [[0, '#05050b'], [0.4, '#100812'], [0.66, '#2c0d18'], [0.86, '#57141f'], [1, '#240a12']], W + 80, H + 40);
  radial(ctx, 320, 300, 300, 'rgba(255,46,70,0.22)');
  // moon
  const moonX = 528 - p * 16, moonY = 70;
  radial(ctx, moonX, moonY, 110, 'rgba(255,120,130,0.22)');
  pixelDisc(ctx, moonX, moonY, 32, '#f5d6c6', 4);
  px(ctx, moonX - 12, moonY - 12, 9, 7, '#eab8a8'); px(ctx, moonX + 8, moonY - 2, 12, 9, '#eab8a8'); px(ctx, moonX - 10, moonY + 10, 7, 6, '#eab8a8'); px(ctx, moonX + 12, moonY - 14, 5, 4, '#fbe6da');
  // moon shadow bite
  pixelDisc(ctx, moonX + 18, moonY - 8, 26, 'rgba(16,8,18,0.92)', 4);
  // clouds
  for (let i = 0; i < 6; i++) {
    const cw = 100 + hash(i * 2.3) * 120;
    const cx = ((i * 140 + 30 - p * (18 + i * 4) - t * 3) % 860 + 860) % 860 - 110;
    const cy = 52 + (i % 4) * 26 + hash(i) * 8;
    px(ctx, cx, cy, cw, 7, 'rgba(34,11,24,0.88)');
    px(ctx, cx + cw * 0.2, cy - 6, cw * 0.55, 6, 'rgba(48,14,30,0.8)');
    px(ctx, cx + cw * 0.15, cy + 7, cw * 0.5, 5, 'rgba(26,9,20,0.85)');
    px(ctx, cx + cw * 0.45, cy - 3, cw * 0.3, 4, 'rgba(255,110,130,0.1)');
  }

  // far + mid skyline
  drawScrollingSkyline(ctx, heliFar, 304, 14 + p * 38, {
    color: '#140c17', color2: '#1c0e1b', rim: '#3a1626', win: '#ffcf7a', win2: '#ff6b5e', lit: 0.24, t,
    winW: 3, winH: 3, gapX: 4, gapY: 4, padX: 5, padY: 8, alpha: 0.94, flicker: 0.03,
  });
  // red rooftop beacons far
  for (let i = 0; i < 7; i++) {
    const bx = ((i * 97 + 40 - p * 38) % 660 + 660) % 660 - 10;
    const by = 212 + (i % 3) * 14;
    if (Math.sin(t * 4.5 + i * 1.9) > 0.2) px(ctx, bx, by, 2, 2, '#ff4055');
  }
  drawScrollingSkyline(ctx, heliMid, 318, 26 + p * 68, {
    color: '#0e0a12', color2: '#170c16', rim: '#4a1b2a', win: '#ffd68a', win2: '#ff8a4a', lit: 0.36, t,
    winW: 5, winH: 5, gapX: 4, gapY: 6, padX: 6, padY: 9, flicker: 0.025,
  });
  // one big neon billboard on mid layer
  {
    const bx = ((360 - (p * 68 + 26)) % 760 + 760) % 760 - 60;
    drawNeon(ctx, bx, 214, 44, 14, '#ff2c3f', t, 0);
  }
  // horizon red haze
  const hz = ctx.createLinearGradient(0, 200, 0, 320);
  hz.addColorStop(0, 'rgba(255,40,70,0)');
  hz.addColorStop(1, 'rgba(255,40,70,0.2)');
  ctx.fillStyle = hz; ctx.fillRect(-20, 200, 700, 130);

  // back rain
  drawRain(ctx, t, { count: 75, speed: 470, slant: -0.36, color: 'rgba(215,205,235,0.18)', len: 8, seed: 21 });

  // ---------------- rooftop ----------------
  // parapet behind roof
  px(ctx, -40, 292, 720, 14, '#1d111c');
  px(ctx, -40, 292, 720, 2.4, '#4b2a3c');
  px(ctx, -40, 296, 720, 1.2, 'rgba(255,120,110,0.25)');
  // stairwell block (right)
  px(ctx, 566, 244, 120, 52, '#150d17');
  px(ctx, 566, 244, 120, 3, '#3c2134');
  px(ctx, 566, 244, 3, 52, '#2b1727');
  px(ctx, 592, 262, 22, 34, '#0d0810');
  px(ctx, 594, 264, 18, 30, '#1e1220');
  px(ctx, 602, 280, 2, 3, '#ffd35a');
  px(ctx, 628, 252, 38, 14, '#1f1220');
  px(ctx, 630, 254, 34, 10, '#120b13');
  // glowing red sign on stairwell
  px(ctx, 632, 256, 30, 2, '#ff3347'); px(ctx, 632, 260, 16, 2, '#ff7a6e');
  radial(ctx, 647, 258, 40, 'rgba(255,50,70,0.28)', 'rgba(255,50,70,0)', 'lighter');
  // AC units + water tank + antenna (left)
  px(ctx, 92, 270, 40, 24, '#1c1220'); px(ctx, 92, 270, 40, 2.4, '#40263a'); px(ctx, 96, 276, 14, 12, '#0f0a12'); px(ctx, 100, 279, 6, 6, '#2b1d2c'); px(ctx, 116, 278, 10, 8, '#281a29');
  px(ctx, 458, 282, 42, 12, '#1e1322'); px(ctx, 458, 282, 42, 2, '#3e2538'); px(ctx, 464, 286, 12, 5, '#0e0910'); px(ctx, 482, 286, 12, 5, '#0e0910');
  // antenna with red tip
  px(ctx, 64, 228, 3, 66, '#231522'); px(ctx, 56, 242, 19, 2, '#231522'); px(ctx, 54, 252, 14, 2, '#231522');
  if (Math.sin(t * 5.5) > 0.1) { px(ctx, 62, 225, 6, 4, '#ff3d52'); radial(ctx, 65, 227, 18, 'rgba(255,60,80,0.5)', 'rgba(255,60,80,0)', 'lighter'); }

  // roof floor
  const roof = ctx.createLinearGradient(0, 305, 0, 360);
  roof.addColorStop(0, '#171019');
  roof.addColorStop(1, '#0b080e');
  ctx.fillStyle = roof; ctx.fillRect(-40, 305, 720, 60);
  px(ctx, -40, 305, 720, 2.4, '#3a2333');
  for (let x = -30; x < 700; x += 38) px(ctx, x, 307, 1.2, 56, 'rgba(0,0,0,0.35)');
  for (let y = 322; y < 362; y += 18) px(ctx, -40, y, 720, 1.2, 'rgba(0,0,0,0.22)');

  // helipad (perspective trapezoid)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(256, 311); ctx.lineTo(470, 311); ctx.lineTo(506, 347); ctx.lineTo(220, 347); ctx.closePath();
  ctx.fillStyle = '#1a131b'; ctx.fill();
  ctx.strokeStyle = '#e9b84a'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.restore();
  // dashed outline
  ctx.save();
  ctx.setLineDash([10, 7]); ctx.strokeStyle = 'rgba(255,225,160,0.5)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(268, 317); ctx.lineTo(458, 317); ctx.lineTo(486, 341); ctx.lineTo(238, 341); ctx.closePath(); ctx.stroke();
  ctx.restore();
  // H marking
  const HX = 341, HY = 316;
  radial(ctx, HX + 21, HY + 14, 60, 'rgba(255,220,150,0.18)', 'rgba(255,220,150,0)', 'lighter');
  px(ctx, HX - 2, HY, 10, 24, '#f1e8dc'); px(ctx, HX + 34, HY, 10, 24, '#f1e8dc'); px(ctx, HX + 6, HY + 8, 30, 8, '#f1e8dc');
  px(ctx, HX - 2, HY + 24, 56, 2, 'rgba(0,0,0,0.45)');
  // pad edge lights
  const padLights = [[256, 309], [334, 309], [412, 309], [470, 309], [226, 346], [338, 346], [448, 346], [504, 346]];
  padLights.forEach(([lx, ly], i) => {
    const on = Math.sin(t * 4 + i * 0.9) > -0.2;
    px(ctx, lx - 2, ly - 2, 4, 4, on ? '#ffd56a' : '#5a4526');
    if (on) radial(ctx, lx, ly, 11, 'rgba(255,210,110,0.42)', 'rgba(255,210,110,0)', 'lighter');
  });

  // flare smoke + glow (right side of roof)
  const flareX = 522, flareY = 319;
  for (let k = 0; k < 16; k++) {
    const cyc = t * 0.62 + k / 16;
    const u = cyc % 1;
    const x = flareX + Math.sin(u * 5 + k * 1.3) * 10 - u * 58;
    const y = flareY - 8 - u * 118;
    const size = 5 + u * 22;
    ctx.fillStyle = `rgba(${k % 2 ? 186 : 122},${k % 2 ? 74 : 40},${k % 2 ? 86 : 52},${(1 - u) * 0.34})`;
    ctx.fillRect(x - size / 2, y - size / 2, size, size);
  }
  const flarePulse = 0.75 + 0.25 * Math.sin(t * 18);
  radial(ctx, flareX, flareY, 95 * flarePulse, 'rgba(255,50,60,0.5)', 'rgba(255,50,60,0)', 'lighter');
  radial(ctx, flareX, flareY, 36, 'rgba(255,170,140,0.75)', 'rgba(255,60,60,0)', 'lighter');
  px(ctx, flareX - 2, flareY - 10, 4, 14, '#ff6a5c');
  px(ctx, flareX - 1, flareY - 14, 2, 6, '#fff0d8');
  // flare sparks
  for (let k = 0; k < 12; k++) {
    const cyc = t * 1.9 + k / 12;
    const u = cyc % 1;
    const x = flareX + Math.cos(k * 2.3) * (6 + u * 42);
    const y = flareY - 8 - u * 44 + Math.sin(u * 4 + k) * 8 + 26 * u * u;
    px(ctx, x, y, 2, 2, k % 2 ? '#ffb347' : '#ff5a45');
  }

  // lookout figures
  const figureBob = Math.sin(t * 2) * 0.8;
  drawGuy(ctx, 172, 341, 2.8, { facing: 1, bob: figureBob, jacket: '#15151d', shirt: '#f1ede4', shirtShade: '#c9c2b4', pants: '#15151d', tie: true, glasses: false, beard: true, skin: '#b97a4c' });
  drawGuy(ctx, 209, 345, 2.8, { facing: 1, bob: -figureBob, jacket: '#221c28', shirt: '#f1ede4', shirtShade: '#c9c2b4', pants: '#1b1720', tie: true, glasses: true, beard: false, skin: '#d19562', pose: 'idle' });
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(172, 343, 20, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(209, 347, 20, 4, 0, 0, Math.PI * 2); ctx.fill();
  // briefcase resting by the second figure
  px(ctx, 226, 322, 15, 12, '#150c10'); px(ctx, 227, 323, 13, 10, '#8a5a2a'); px(ctx, 229, 320, 9, 2, '#150c10'); px(ctx, 231, 326, 2.6, 2.6, '#ffd35a'); px(ctx, 235.4, 326, 2.6, 2.6, '#ffd35a');

  // ---------------- helicopter + searchlight ----------------
  const enter = easeOut(invLerp(0, 0.36, p));
  const hs = 2.55;
  const heliX = lerp(716, 322, enter) + Math.sin(t * 1.15) * 15 * enter + smooth(invLerp(0.82, 1, p)) * -12;
  const heliY = lerp(64, 102, enter) + Math.sin(t * 2.05) * 6.5 * enter - smooth(invLerp(0.82, 1, p)) * 8;
  // searchlight target sweeps over pad & figures
  const txp = 288 + Math.sin(t * 1.05 - 0.7) * 96 + 16;
  const typ = 324 + Math.sin(t * 1.9) * 5;
  const ox = heliX + 10.5 * hs, oy = heliY + 24.5 * hs;
  const dx = txp - ox, dy = typ - oy;
  const dl = Math.hypot(dx, dy) || 1;
  const nx = -dy / dl, ny = dx / dl;
  const beamAlpha = (0.55 + 0.45 * enter) * (0.86 + 0.14 * Math.sin(t * 7));
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const bg = ctx.createLinearGradient(ox, oy, txp, typ + 40);
  bg.addColorStop(0, `rgba(255,244,205,${0.4 * beamAlpha})`);
  bg.addColorStop(0.55, `rgba(255,232,175,${0.2 * beamAlpha})`);
  bg.addColorStop(1, 'rgba(255,225,160,0.03)');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(ox - nx * 5, oy - ny * 5);
  ctx.lineTo(txp - nx * 46, typ - ny * 46);
  ctx.lineTo(txp + dx * 0.32 - nx * 72, typ + dy * 0.32 - ny * 72);
  ctx.lineTo(txp + dx * 0.32 + nx * 72, typ + dy * 0.32 + ny * 72);
  ctx.lineTo(txp + nx * 46, typ + ny * 46);
  ctx.lineTo(ox + nx * 5, oy + ny * 5);
  ctx.closePath();
  ctx.fill();
  // hot core
  const cg = ctx.createLinearGradient(ox, oy, txp, typ);
  cg.addColorStop(0, `rgba(255,250,225,${0.26 * beamAlpha})`);
  cg.addColorStop(1, 'rgba(255,250,225,0)');
  ctx.fillStyle = cg;
  ctx.beginPath(); ctx.moveTo(ox - 3, oy); ctx.lineTo(txp - 16, typ - 4); ctx.lineTo(txp + 16, typ + 4); ctx.lineTo(ox + 3, oy); ctx.closePath(); ctx.fill();
  // light pool on roof
  radial(ctx, txp, typ, 86, `rgba(255,240,195,${0.34 * beamAlpha})`, 'rgba(255,240,195,0)');
  ctx.restore();

  // wind streaks
  for (let k = 0; k < 12; k++) {
    const y = 24 + hash(k * 5.1) * 250;
    const len = 16 + hash(k * 2.3) * 30;
    const sp = 0.7 + hash(k * 3.7) * 0.7;
    const x = 690 - ((p * 520 * sp + hash(k * 8.1) * 760) % 760);
    px(ctx, x, y, len, 1.3, `rgba(230,220,240,${0.06 + hash(k) * 0.08})`);
  }

  drawHeli(ctx, heliX, heliY, hs, { rotorPhase: t * 6.5, time: t, searchlight: true });
  // nose lamp bloom
  radial(ctx, heliX + 9.6 * hs, heliY + 24.6 * hs, 22, 'rgba(255,244,200,0.85)', 'rgba(255,244,200,0)', 'lighter');
  // red beacon glow at tail
  const blink = Math.sin(t * 9) > 0.2 ? 1 : 0.2;
  radial(ctx, heliX + 67 * hs, heliY + 8.5 * hs, 26, `rgba(255,50,70,${0.5 * blink})`, 'rgba(255,50,70,0)', 'lighter');
  // rotor motion arcs
  ctx.save();
  ctx.globalAlpha = 0.2;
  ctx.strokeStyle = '#d9d3e6'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.ellipse(heliX + 29 * hs, heliY + 2.6 * hs, 39 * hs, 3.2 * hs, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();

  // foreground rain
  drawRain(ctx, t, { count: 60, speed: 760, slant: -0.4, color: 'rgba(215,205,235,0.17)', len: 12, seed: 29 });
  // embers
  for (let i = 0; i < 14; i++) {
    const x = ((hash(i * 4.3) * 700 + t * (10 + hash(i) * 16)) % 700) - 30;
    const y = 150 + hash(i * 7.9) * 190 - ((t * (8 + hash(i * 2)) + i * 9) % 36);
    px(ctx, x, y, 2, 2, `rgba(255,150,100,${0.12 + hash(i * 1.3) * 0.22})`);
  }

  ctx.restore();
  postFx(ctx, t, { w: W, h: H, vignette: 0.68, grain: 0.055, scan: 0.055, tint: '#ffe8ea', seed: 13 });
}

// ===========================================================================
// SCENE 4 — HUSTLE (golden-hour briefcase handoff + taxi getaway)
// ===========================================================================
const SHOP_TONES = [
  { c: '#7c3534', c2: '#57242a', rim: '#ffb26e' },
  { c: '#8b5137', c2: '#5f3327', rim: '#ffc07a' },
  { c: '#5d2f45', c2: '#3f1f33', rim: '#ff9e78' },
  { c: '#a3462f', c2: '#6f2d25', rim: '#ffc47e' },
  { c: '#4d3d56', c2: '#342a3d', rim: '#ff9a80' },
  { c: '#b65a3c', c2: '#7c3a2c', rim: '#ffcf8d' },
];

function drawBriefcase(ctx, x, y, s, glint = 0) {
  const O = '#1a0d08';
  px(ctx, x + 2 * s, y - 1.4 * s, 4 * s, 1.8 * s, O);
  px(ctx, x, y, 8 * s, 6 * s, O);
  px(ctx, x + 0.6 * s, y + 0.6 * s, 6.8 * s, 4.8 * s, '#9a5f2a');
  px(ctx, x + 0.6 * s, y + 0.6 * s, 6.8 * s, 1.2 * s, '#c98a45');
  px(ctx, x + 0.6 * s, y + 4.4 * s, 6.8 * s, 1 * s, '#6e3f1c');
  px(ctx, x + 1.8 * s, y + 1.7 * s, 1.2 * s, 1.4 * s, '#ffd35a');
  px(ctx, x + 5 * s, y + 1.7 * s, 1.2 * s, 1.4 * s, '#ffd35a');
  if (glint > 0) {
    const gl = glint;
    radial(ctx, x + 4 * s, y + 2.5 * s, 26 * gl, `rgba(255,225,140,${0.75 * gl})`, 'rgba(255,225,140,0)', 'lighter');
    px(ctx, x + (4 - 7 * gl) * s, y + 2.4 * s, 14 * gl * s, 1.4, '#fff6cf');
    px(ctx, x + 4 * s - 0.7, y + (2.4 - 7 * gl) * s, 1.4, 14 * gl * s, '#fff6cf');
  }
}

function sceneHustle(ctx, t, p) {
  const bg = easeIn(invLerp(3.62, 6, t)) * 660; // background scroll during getaway
  const moveK = smooth(invLerp(3.7, 4.6, t));
  const shake = moveK * 1.0;
  ctx.save();
  ctx.translate(Math.sin(t * 67) * shake, Math.cos(t * 53) * shake * 0.6);
  const z = lerp(1.0, 1.032, smooth(p));
  ctx.translate(W / 2, H / 2);
  ctx.scale(z, z);
  ctx.translate(-W / 2, -H / 2);

  // sky
  drawSkyGradient(ctx, [[0, '#1d0f2f'], [0.28, '#4a1732'], [0.52, '#9e2b33'], [0.72, '#e6532f'], [0.86, '#ffa64f'], [1, '#ffd184']], W + 100, H + 60);
  // sun + glow
  const sunX = 474 - bg * 0.06, sunY = 148 + p * 8;
  radial(ctx, sunX, sunY, 250, 'rgba(255,178,86,0.55)');
  radial(ctx, sunX, sunY, 120, 'rgba(255,225,150,0.55)');
  drawSun(ctx, sunX, sunY, 52, ['#fff6cf', '#ffe596', '#ffc05c', '#ff9542', '#ff7038'], 5);
  // sun rays (slow)
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++) {
    const a = -2.6 + i * 0.36 + Math.sin(t * 0.35 + i) * 0.02;
    const len = 620;
    ctx.fillStyle = 'rgba(255,180,90,0.055)';
    ctx.beginPath();
    ctx.moveTo(sunX, sunY);
    ctx.lineTo(sunX + Math.cos(a - 0.035) * len, sunY + Math.sin(a - 0.035) * len);
    ctx.lineTo(sunX + Math.cos(a + 0.035) * len, sunY + Math.sin(a + 0.035) * len);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // warm clouds
  for (let i = 0; i < 5; i++) {
    const cw = 100 + hash(i * 1.9) * 100;
    const cx = ((i * 150 + 10 - bg * 0.05 - t * 3) % 860 + 860) % 860 - 110;
    const cy = 34 + (i % 3) * 24;
    px(ctx, cx, cy, cw, 6, 'rgba(72,20,46,0.72)');
    px(ctx, cx + cw * 0.18, cy - 5, cw * 0.52, 5, 'rgba(104,28,46,0.66)');
    px(ctx, cx + cw * 0.12, cy + 6, cw * 0.45, 4, 'rgba(58,16,38,0.62)');
    px(ctx, cx + cw * 0.5, cy + 1, cw * 0.3, 3, 'rgba(255,170,100,0.35)');
  }
  // birds
  for (let i = 0; i < 3; i++) {
    const bx = 600 - bg * 0.12 - i * 38 - ((t * 10) % 60);
    const by = 84 + i * 16 + Math.sin(t * 2 + i) * 4;
    const flap = Math.sin(t * 6 + i * 2) > 0 ? 0 : 2;
    px(ctx, bx, by + flap, 3.4, 1.8, '#2a1020'); px(ctx, bx - 3.4, by + 1.6 - flap, 3.4, 1.8, '#2a1020'); px(ctx, bx + 3.4, by + 1.6 - flap, 3.4, 1.8, '#2a1020');
  }

  // far skyline (hazy)
  drawScrollingSkyline(ctx, hustleFar, 258, 14 + bg * 0.16, {
    color: '#8e3b3a', color2: '#753036', rim: 'rgba(255,190,110,0.55)', win: '#ffe4a6', win2: '#ffc070',
    lit: 0.16, t, winW: 3, winH: 3, gapX: 4, gapY: 4, padX: 5, padY: 8, alpha: 0.86, minAlpha: 0.3, flicker: 0.01,
  });

  // warm haze in front of far skyline
  const hz = ctx.createLinearGradient(0, 180, 0, 292);
  hz.addColorStop(0, 'rgba(255,140,70,0)');
  hz.addColorStop(1, 'rgba(255,150,80,0.26)');
  ctx.fillStyle = hz; ctx.fillRect(-20, 180, 700, 112);

  // ---------------- shop-house row ----------------
  const scrollShops = 0 + bg * 0.92;
  forWrapped(hustleShops, scrollShops, (b, i) => {
    const tone = SHOP_TONES[b.idx % SHOP_TONES.length];
    const top = 288 - b.h;
    // building body
    px(ctx, b.x, top, b.w, b.h, tone.c);
    px(ctx, b.x + b.w - 8, top, 8, b.h, tone.c2);
    px(ctx, b.x, top, b.w, 3, tone.rim);
    px(ctx, b.x, top, 3, b.h, 'rgba(255,220,170,0.25)');
    // windows
    const cols = Math.max(2, Math.floor((b.w - 12) / 17));
    const rows = Math.max(2, Math.floor((b.h - 42) / 20));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const wx = b.x + 8 + c * ((b.w - 12) / cols);
        const wy = top + 10 + r * 19;
        px(ctx, wx - 1, wy - 1, 11, 14, 'rgba(30,12,18,0.9)');
        const litW = hash(b.seed + r * 7.3 + c * 3.1) > 0.35;
        px(ctx, wx, wy, 9, 12, litW ? (hash(b.seed + c) > 0.6 ? '#ffd98a' : '#ffb964') : '#2a1a26');
        px(ctx, wx, wy, 9, 2, 'rgba(255,255,255,0.25)');
        px(ctx, wx, wy + 6, 9, 1, 'rgba(40,20,24,0.55)');
        // shutters on some
        if (!litW && hash(b.seed + r * 2 + c) > 0.5) { px(ctx, wx, wy + 2, 9, 1, '#4a2d3a'); px(ctx, wx, wy + 5, 9, 1, '#4a2d3a'); px(ctx, wx, wy + 8, 9, 1, '#4a2d3a'); }
      }
    }
    // balcony on some buildings
    if (b.idx % 2 === 0) {
      const by = top + 10 + Math.floor(rows * 0.5) * 19 + 15;
      px(ctx, b.x - 3, by, b.w + 6, 3.4, '#2a151f');
      px(ctx, b.x - 3, by, b.w + 6, 1.2, tone.rim);
      for (let k = 0; k < b.w / 7; k++) px(ctx, b.x + k * 7, by - 7, 1.6, 7, '#291520');
      px(ctx, b.x, by - 8, b.w, 1.6, '#3a1d29');
    }
    // ground floor: awning + shop front
    const awY = 288 - 30;
    for (let k = 0; k < (b.w - 4) / 9; k++) px(ctx, b.x + 2 + k * 9, awY, 9, 7, k % 2 ? '#f0dfc0' : '#b5282f');
    px(ctx, b.x + 2, awY, b.w - 4, 1.6, tone.rim);
    px(ctx, b.x + 2, awY + 7, b.w - 4, 3, 'rgba(20,8,14,0.55)');
    px(ctx, b.x + 6, awY + 10, b.w - 16, 20, '#1c0f18');
    px(ctx, b.x + 9, awY + 12, b.w - 30, 16, '#ffcf7a');
    px(ctx, b.x + 9, awY + 12, b.w - 30, 3, '#fff0c2');
    px(ctx, b.x + b.w - 20, awY + 12, 10, 17, '#2a1622');
    // hanging sign
    if (b.idx % 3 === 0) {
      px(ctx, b.x + 8, top + 6, 22, 8, '#24121c');
      px(ctx, b.x + 9, top + 7, 20, 6, tone.rim);
      px(ctx, b.x + 11, top + 9, 3, 2, '#24121c'); px(ctx, b.x + 16, top + 9, 4, 2, '#24121c'); px(ctx, b.x + 22, top + 9, 3, 2, '#24121c');
    }
  });

  // mid palms
  const palmSpan = 230;
  for (let i = 0; i < 5; i++) {
    const pxp = ((i * 175 + 60 - bg * 0.92) % palmSpan + palmSpan) % palmSpan - 40;
    drawPalm(ctx, pxp, 290, 2.05, { color: '#22101a', rim: '#ff9455', frond: '#1c1018', frondRim: '#ff844f', t, wind: 1.0, lean: i % 2 ? 1 : -1 });
  }

  // sidewalk/kerb + road
  px(ctx, -30, 282, 700, 10, '#452b35');
  px(ctx, -30, 282, 700, 1.8, '#7d4c46');
  const road = ctx.createLinearGradient(0, 292, 0, 360);
  road.addColorStop(0, '#2c1a22');
  road.addColorStop(0.45, '#1f131a');
  road.addColorStop(1, '#100a0f');
  ctx.fillStyle = road; ctx.fillRect(-30, 292, 700, 80);
  px(ctx, -30, 292, 700, 2, 'rgba(255,160,95,0.28)');
  // sun sheen on the asphalt (soft, low-alpha bands)
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 5; k++) {
    const yy = 303 + k * 10;
    const ww = 96 + k * 26 + Math.sin(t * 2.2 + k) * 12;
    px(ctx, sunX - ww / 2 - bg * 0.18 + Math.sin(t * 2.8 + k * 1.4) * 7, yy, ww, 5, `rgba(255,155,80,${0.055 - k * 0.006})`);
  }
  ctx.restore();
  // lane dashes
  for (let x = -50 - (bg % 100); x < 720; x += 100) px(ctx, x, 336, 48, 4, 'rgba(255,220,160,0.34)');

  // ---------------- taxi + characters ----------------
  const sCar = 3.1;
  const carMove = easeIn(invLerp(3.6, 6.0, t));
  const carX = 104 + carMove * 300;
  const carBounce = t > 3.55 ? Math.sin(t * 36) * 1.3 * (1 - carMove * 0.55) : 0;
  const carY = 349 - 17 * sCar + carBounce;
  const carW = 48 * sCar;
  const carAccelShake = t > 3.5 && t < 4.4 ? 1 : 0;

  // car shadow
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath(); ctx.ellipse(carX + carW * 0.52, 350, carW * 0.52, 7, 0, 0, Math.PI * 2); ctx.fill();

  // exhaust smoke while pulling away (behind car)
  for (let k = 0; k < 18; k++) {
    const age = t - 3.5 - k * 0.06;
    if (age <= 0 || age > 0.7) continue;
    const u = age / 0.7;
    const x = carX + 2 - u * 96 - k * 1.6 + Math.sin(u * 8 + k) * 4;
    const y = 344 - u * 30 - (k % 3) * 3;
    const size = 6 + u * 18;
    ctx.fillStyle = `rgba(238,206,176,${(1 - u) * 0.34})`;
    ctx.fillRect(x - size / 2, y - size / 2, size, size);
  }

  // headlight beam
  if (t > 3.45) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const hx = carX + 44 * sCar, hy = carY + 9.4 * sCar;
    const beam = ctx.createLinearGradient(hx, hy, hx + 220, hy);
    beam.addColorStop(0, `rgba(255,238,180,${0.34 + 0.1 * carMove})`);
    beam.addColorStop(1, 'rgba(255,238,180,0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(hx, hy - 5); ctx.lineTo(hx + 220, hy - 36); ctx.lineTo(hx + 220, hy + 50); ctx.lineTo(hx, hy + 9); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // taxi
  drawCar(ctx, 'taxi', carX, carY, sCar, {});
  const headK = t > 3.4 ? 1 : 0.32;
  radial(ctx, carX + 45 * sCar, carY + 9.3 * sCar, 26, `rgba(255,238,180,${0.55 * headK})`, 'rgba(255,238,180,0)', 'lighter');
  // red tail glow
  radial(ctx, carX + 1.5 * sCar, carY + 9.3 * sCar, 20, `rgba(255,60,50,${0.42 * headK})`, 'rgba(255,60,50,0)', 'lighter');

  // character timeline
  const feetY = 350;
  const sg = 3.0;
  const A_X = 104 + 166;
  const A_x = A_X;
  const bEnter = invLerp(0.45, 2.05, t);
  const bWalking = t > 0.45 && t < 2.05;
  const B_end = A_X + 86;
  let B_x = lerp(690, B_end, easeOut(bEnter));
  const moving = t > 3.5 && t < 5.2; // armed stage
  // briefcase transfer
  const handK = smooth(invLerp(2.35, 2.95, t));
  // hop-in
  let hop = 0;
  let gone = false;
  let aX = A_x, bX = B_x, aY = feetY, bY = feetY;
  if (t > 3.02) {
    const k = easeInOut(invLerp(3.02, 3.58, t));
    aX = lerp(A_x, carX + 92, k);
    bX = lerp(B_end, carX + 104, easeInOut(invLerp(3.06, 3.62, t)));
    hop = Math.sin(clamp(invLerp(3.02, 3.62, t), 0, 1) * Math.PI);
    aY = feetY - hop * 24;
    bY = feetY - hop * 20;
    if (t > 3.6) gone = true;
  }
  if (!gone) {
    const alphaOut = 1 - smooth(invLerp(3.5, 3.62, t));
    const aPose = t > 2.2 && t < 3.12 ? 'reach' : 'idle';
    const bPose = t > 2.18 && t < 3.0 ? 'carry' : 'idle';
    const facingA = t > 2.95 ? -1 : 1;
    // shadows
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath(); ctx.ellipse(aX, feetY + 1, 22, 4.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(bX, feetY + 1, 22, 4.4, 0, 0, Math.PI * 2); ctx.fill();
    // character B (dark shirt, khaki pants, briefcase)
    drawGuy(ctx, bX, bY, sg, {
      facing: t > 3.0 ? -1 : -1, walk: bWalking ? t * 11.5 : 0, pose: t < 2.05 ? 'idle' : bPose,
      bob: bWalking ? Math.abs(Math.sin(t * 11.5)) * -1.8 : Math.sin(t * 2.1 + 1) * 0.7,
      shirt: '#2b3247', shirtShade: '#1c2234', pants: '#b28a5a', pantsShade: '#8d6b43', skin: '#a86f45', skinShade: '#875634',
      hair: '#1a1210', glasses: false, beard: true, alpha: alphaOut, facing: -1,
    });
    // character A (white shirt, sunglasses)
    drawGuy(ctx, aX, aY, sg, {
      facing: facingA, pose: t > 3.02 ? 'idle' : aPose, bob: t > 3.02 ? 0 : Math.sin(t * 2.2) * 0.8,
      shirt: '#f2eee4', shirtShade: '#cbc3b3', pants: '#18181f', pantsShade: '#0d0d12', skin: '#c98a58', skinShade: '#a56b3f',
      hair: '#231914', glasses: true, beard: true, alpha: alphaOut, lean: (!t || t < 2.1) ? 0.6 : 0,
    });
    // briefcase
    const glintIn = invLerp(2.82, 3.02, t), glintOut = invLerp(3.2, 3.42, t);
    const glint = t >= 2.82 && t < 3.02 ? Math.sin(clamp(glintIn, 0, 1) * Math.PI) : (t >= 3.02 && t < 3.42 ? (1 - glintOut) : 0);
    const bHand = { x: bX - 24, y: bY - 46 + (bWalking ? Math.sin(t * 11.5) * 5 : 0) };
    const aHand = { x: aX + (facingA === 1 ? 24 : -24), y: aY - 47 };
    const cxp = lerp(bHand.x, aHand.x, handK), cyp = lerp(bHand.y, aHand.y, handK) - Math.sin(handK * Math.PI) * 4;
    drawBriefcase(ctx, cxp, cyp, 2.7, glint * 1.2);
  }

  // speed lines / dust during getaway
  if (t > 3.65) {
    const k = smooth(invLerp(3.65, 4.3, t));
    for (let i = 0; i < 22; i++) {
      const y = 296 + hash(i * 4.7) * 62;
      const len = 26 + hash(i * 2.2) * 80;
      const sp = 0.8 + hash(i * 6.1) * 0.6;
      const x = 720 - ((bg * 1.35 * sp + hash(i * 8.3) * 880) % 880);
      px(ctx, x, y, len, 1.6, `rgba(255,225,185,${0.08 + hash(i) * 0.13 * k})`);
    }
    // dust kicked up
    for (let k2 = 0; k2 < 12; k2++) {
      const age = (t * 1.8 + k2 / 12) % 1;
      const x = carX - 6 - age * 70 - k2 * 2;
      const y = 344 - age * 16 + (k2 % 3) * 3;
      const size = 4 + age * 12;
      ctx.fillStyle = `rgba(255,196,140,${(1 - age) * 0.26 * k})`;
      ctx.fillRect(x - size / 2, y - size / 2, size, size);
    }
  }

  // floating golden dust motes
  for (let i = 0; i < 22; i++) {
    const x = ((hash(i * 4.1) * 700 - bg * 0.4 + t * (6 + hash(i) * 10)) % 700 + 700) % 700 - 30;
    const y = 80 + hash(i * 7.3) * 250 - ((t * (5 + hash(i * 2)) + i * 9) % 34);
    px(ctx, x, y, 2, 2, `rgba(255,214,150,${0.14 + hash(i * 1.7) * 0.22})`);
  }

  // foreground palm canopy (top-left) + sweeping palm during pan
  drawPalm(ctx, -18, 22, 4.6, { crownOnly: true, color: '#120a12', frond: '#170d13', frondRim: 'rgba(255,150,90,0.4)', t, wind: 1.2 });
  drawPalm(ctx, 675 - bg * 1.16, 36, 4.0, { crownOnly: true, color: '#100910', frond: '#150c12', frondRim: 'rgba(255,150,90,0.32)', t: t + 1.4, wind: 1.2 });
  // bottom foreground road edge
  px(ctx, -30, 358, 700, 6, 'rgba(8,5,8,0.7)');

  ctx.restore();
  postFx(ctx, t, { w: W, h: H, vignette: 0.56, grain: 0.055, scan: 0.05, tint: '#fff0dc', seed: 17 });
}

// ===========================================================================
// scenes registry + rendering
// ===========================================================================
const SCENES = {
  city: { fn: sceneCity, stillAt: 1.4, label: 'koombiyo-city-skyline' },
  street: { fn: sceneStreet, stillAt: 2.2, label: 'koombiyo-street-heat' },
  heli: { fn: sceneHeli, stillAt: 2.8, label: 'koombiyo-heli-overwatch' },
  hustle: { fn: sceneHustle, stillAt: 2.75, label: 'koombiyo-hustle' },
};

async function renderStills(names) {
  for (const key of names) {
    const { fn, stillAt } = SCENES[key];
    const times = [1.5, stillAt, 4.9];
    for (const tt of times) {
      const logical = createCanvas(W, H);
      const lctx = logical.getContext('2d');
      fn(lctx, tt, tt / DUR);
      const out = createCanvas(OW, OH);
      const octx = out.getContext('2d');
      octx.imageSmoothingEnabled = false;
      octx.drawImage(logical, 0, 0, OW, OH);
      const file = path.join(root, `tmp/frame-${key}-${String(tt).replace('.', '_')}.jpg`);
      await fs.promises.writeFile(file, out.toBuffer('image/jpeg', 88));
    }
    console.log(`stills written for ${key}`);
  }
}

async function renderVideo(key) {
  const { fn, stillAt, label } = SCENES[key];
  const logical = createCanvas(W, H);
  const lctx = logical.getContext('2d');
  const out = createCanvas(OW, OH);
  const octx = out.getContext('2d');
  const outPath = path.join(outDir, `${key}.mp4`);
  const posterFrame = Math.round(stillAt * FPS);
  const posterPath = path.join(outDir, `${key}.jpg`);
  const ff = spawn(ffmpegPath, [
    '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${OW}x${OH}`, '-r', String(FPS), '-i', '-',
    '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '23', '-pix_fmt', 'yuv420p',
    '-g', '12', '-keyint_min', '12', '-sc_threshold', '0', '-movflags', '+faststart', '-profile:v', 'main',
    outPath,
  ], { stdio: ['pipe', 'ignore', 'pipe'] });
  let err = '';
  ff.stderr.on('data', (d) => { err += d.toString(); });
  const started = Date.now();
  for (let f = 0; f < FRAMES; f++) {
    const t = f / FPS;
    const p = f / (FRAMES - 1);
    lctx.save();
    lctx.clearRect(0, 0, W, H);
    fn(lctx, t, p);
    lctx.restore();
    octx.imageSmoothingEnabled = false;
    octx.clearRect(0, 0, OW, OH);
    octx.drawImage(logical, 0, 0, OW, OH);
    const img = octx.getImageData(0, 0, OW, OH);
    if (f === posterFrame) {
      await fs.promises.writeFile(posterPath, out.toBuffer('image/jpeg', 88));
    }
    const buf = Buffer.from(img.data.buffer, img.data.byteOffset, img.data.byteLength);
    if (!ff.stdin.write(buf)) await once(ff.stdin, 'drain');
  }
  ff.stdin.end();
  const [code] = await once(ff, 'close');
  if (code !== 0) throw new Error(`ffmpeg failed for ${key}: ${err.slice(-600)}`);
  const size = fs.statSync(outPath).size;
  console.log(`${label}: ${key}.mp4 rendered in ${((Date.now() - started) / 1000).toFixed(1)}s (${(size / 1024).toFixed(0)} KB)`);
}

const keys = ONLY ? [ONLY] : Object.keys(SCENES);
if (STILLS) {
  await renderStills(keys);
} else {
  for (const key of keys) {
    await renderVideo(key);
  }
}
