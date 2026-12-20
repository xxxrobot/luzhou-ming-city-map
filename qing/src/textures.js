import * as THREE from 'three';
import { mulberry32, offsetPolygon } from './geometry.js';

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function toTexture(canvas, opts = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = opts.wrapS ?? THREE.RepeatWrapping;
  tex.wrapT = opts.wrapT ?? THREE.RepeatWrapping;
  tex.colorSpace = opts.colorSpace ?? THREE.SRGBColorSpace;
  tex.flipY = opts.flipY ?? true;
  tex.needsUpdate = true;
  return tex;
}

function shadowBlob(ctx, x, y, r, color, alpha = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color.replace('ALPHA', String(alpha)));
  g.addColorStop(1, color.replace('ALPHA', '0'));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function createBrickTexture() {
  const S = 512;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  const rand = mulberry32(118);
  ctx.fillStyle = '#777368';
  ctx.fillRect(0, 0, S, S);
  const rowH = 32;
  const brickW = 64;
  for (let row = 0; row < S / rowH; row++) {
    const y = row * rowH;
    const offset = row % 2 === 0 ? 0 : -brickW / 2;
    for (let x = offset; x < S; x += brickW) {
      const base = 102 + Math.floor(rand() * 28);
      const warm = Math.floor(rand() * 12);
      const r = base + warm;
      const g = base + Math.floor(warm * 0.35);
      const b = base - 8;
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(x + 1.5, y + 1.5, brickW - 3, rowH - 3);
      // subtle bevel
      ctx.fillStyle = 'rgba(255,255,255,0.055)';
      ctx.fillRect(x + 2, y + 2, brickW - 4, 2);
      ctx.fillStyle = 'rgba(20,24,22,0.11)';
      ctx.fillRect(x + 2, y + rowH - 5, brickW - 4, 2.5);
      // chips / speckles
      for (let k = 0; k < 3; k++) {
        const px = x + 4 + rand() * (brickW - 8);
        const py = y + 4 + rand() * (rowH - 8);
        ctx.fillStyle = rand() > 0.45 ? 'rgba(32,32,26,0.12)' : 'rgba(235,223,197,0.10)';
        ctx.beginPath();
        ctx.arc(px, py, 0.8 + rand() * 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  // weather stains
  for (let i = 0; i < 26; i++) {
    shadowBlob(ctx, rand() * S, rand() * S, 20 + rand() * 70, 'rgba(42,55,43,ALPHA)', 0.10 + rand() * 0.10);
  }
  for (let i = 0; i < 12; i++) {
    shadowBlob(ctx, rand() * S, rand() * S, 25 + rand() * 65, 'rgba(226,201,153,ALPHA)', 0.05 + rand() * 0.07);
  }
  return toTexture(c);
}

export function createRoofTexture() {
  const S = 512;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  const rand = mulberry32(53);
  ctx.fillStyle = '#5c6f72';
  ctx.fillRect(0, 0, S, S);
  const colW = 16;
  const rowH = 26;
  for (let x = 0; x < S; x += colW) {
    const shade = 82 + Math.floor(rand() * 24);
    const g = ctx.createLinearGradient(x, 0, x + colW, 0);
    g.addColorStop(0, `rgba(24,32,34,0.55)`);
    g.addColorStop(0.22, `rgba(${shade + 26},${shade + 39},${shade + 43},0.95)`);
    g.addColorStop(0.58, `rgba(${shade + 10},${shade + 24},${shade + 27},0.95)`);
    g.addColorStop(1, `rgba(24,32,34,0.62)`);
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, colW, S);
    ctx.fillStyle = 'rgba(20,28,30,0.32)';
    ctx.fillRect(x, 0, 1.2, S);
  }
  for (let y = 0; y < S; y += rowH) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(S, y);
    ctx.strokeStyle = 'rgba(10,17,18,0.42)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, y + 2);
    ctx.lineTo(S, y + 2);
    ctx.strokeStyle = 'rgba(182,201,194,0.14)';
    ctx.lineWidth = 1;
    ctx.stroke();
    for (let x = 0; x < S; x += colW) {
      ctx.beginPath();
      ctx.arc(x + colW / 2, y, 3.8, 0, Math.PI);
      ctx.strokeStyle = 'rgba(11,19,20,0.35)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }
  for (let i = 0; i < 14; i++) {
    shadowBlob(ctx, rand() * S, rand() * S, 18 + rand() * 50, 'rgba(81,103,78,ALPHA)', 0.08 + rand() * 0.10);
  }
  for (let i = 0; i < 800; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(220,230,216,0.05)' : 'rgba(0,0,0,0.10)';
    ctx.fillRect(rand() * S, rand() * S, 1, 1 + rand() * 2);
  }
  return toTexture(c);
}

export function createRoadTexture() {
  const S = 512;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  const rand = mulberry32(92);
  ctx.fillStyle = '#97886d';
  ctx.fillRect(0, 0, S, S);
  const rowH = 40;
  const brickW = 82;
  for (let row = 0; row < S / rowH + 1; row++) {
    const y = row * rowH;
    const offset = row % 2 ? -brickW / 2 : 0;
    for (let x = offset; x < S; x += brickW) {
      const shade = 166 + Math.floor(rand() * 23);
      ctx.fillStyle = `rgb(${shade + 8},${shade - 3},${shade - 21})`;
      ctx.fillRect(x + 2, y + 2, brickW - 4, rowH - 4);
      ctx.fillStyle = 'rgba(255,247,226,0.10)';
      ctx.fillRect(x + 3, y + 3, brickW - 6, 1.5);
      ctx.fillStyle = 'rgba(58,52,40,0.15)';
      ctx.fillRect(x + 3, y + rowH - 5, brickW - 6, 2);
    }
  }
  for (let i = 0; i < 65; i++) {
    shadowBlob(ctx, rand() * S, rand() * S, 8 + rand() * 30, 'rgba(94,86,67,ALPHA)', 0.12);
  }
  for (let i = 0; i < 1000; i++) {
    ctx.fillStyle = rand() > 0.55 ? 'rgba(255,248,225,0.07)' : 'rgba(42,38,30,0.10)';
    ctx.fillRect(rand() * S, rand() * S, 1 + rand() * 1.5, 1 + rand() * 1.5);
  }
  return toTexture(c);
}

export function createPlasterTexture() {
  const S = 512;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  const rand = mulberry32(41);
  const g = ctx.createLinearGradient(0, 0, 0, S);
  g.addColorStop(0, '#e8dec7');
  g.addColorStop(0.65, '#ddcfb2');
  g.addColorStop(1, '#c2b18e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 36; i++) {
    shadowBlob(ctx, rand() * S, rand() * S, 25 + rand() * 80, 'rgba(120,109,86,ALPHA)', 0.04 + rand() * 0.08);
  }
  for (let i = 0; i < 24; i++) {
    shadowBlob(ctx, rand() * S, rand() * S, 18 + rand() * 50, 'rgba(246,239,217,ALPHA)', 0.08);
  }
  // hairline cracks
  for (let i = 0; i < 8; i++) {
    let x = rand() * S;
    let y = rand() * S;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let k = 0; k < 5; k++) {
      x += (rand() - 0.5) * 26;
      y += rand() * 20;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(88,77,57,0.20)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  // faint lower damp band
  const damp = ctx.createLinearGradient(0, S * 0.7, 0, S);
  damp.addColorStop(0, 'rgba(94,101,76,0)');
  damp.addColorStop(1, 'rgba(77,91,71,0.24)');
  ctx.fillStyle = damp;
  ctx.fillRect(0, 0, S, S);
  return toTexture(c);
}

export function createWoodTexture() {
  const S = 512;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  const rand = mulberry32(7);
  const g = ctx.createLinearGradient(0, 0, 0, S);
  g.addColorStop(0, '#5a3828');
  g.addColorStop(0.5, '#452a1f');
  g.addColorStop(1, '#38221b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  for (let x = 0; x < S; x += 13) {
    ctx.strokeStyle = `rgba(${18 + Math.floor(rand() * 15)},${8 + Math.floor(rand() * 9)},6,${0.14 + rand() * 0.18})`;
    ctx.lineWidth = 1 + rand() * 1.5;
    ctx.beginPath();
    for (let y = 0; y <= S; y += 16) {
      const xx = x + Math.sin(y * 0.025 + x * 0.11) * 3 + (rand() - 0.5) * 2;
      if (y === 0) ctx.moveTo(xx, y);
      else ctx.lineTo(xx, y);
    }
    ctx.stroke();
  }
  for (let i = 0; i < 12; i++) {
    shadowBlob(ctx, rand() * S, rand() * S, 20 + rand() * 50, 'rgba(235,181,119,ALPHA)', 0.04);
  }
  return toTexture(c);
}

export function createLatticeTexture() {
  const S = 256;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, S);
  g.addColorStop(0, '#e8cc91');
  g.addColorStop(0.5, '#d1ad6e');
  g.addColorStop(1, '#b78f55');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  // faint warm glow in the centre
  shadowBlob(ctx, S * 0.5, S * 0.47, S * 0.55, 'rgba(255,224,154,ALPHA)', 0.35);
  ctx.strokeStyle = '#45291c';
  ctx.lineWidth = 7;
  ctx.strokeRect(3.5, 3.5, S - 7, S - 7);
  ctx.lineWidth = 4;
  for (let x = 22; x < S - 8; x += 42) {
    ctx.beginPath();
    ctx.moveTo(x, 7);
    ctx.lineTo(x, S - 7);
    ctx.stroke();
  }
  for (let y = 22; y < S - 8; y += 42) {
    ctx.beginPath();
    ctx.moveTo(7, y);
    ctx.lineTo(S - 7, y);
    ctx.stroke();
  }
  // inner square frames (步步锦-inspired)
  for (let y = 22; y < S - 8; y += 42) {
    for (let x = 22; x < S - 8; x += 42) {
      ctx.strokeStyle = '#5b3422';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 9, y + 9, 24, 24);
      ctx.strokeStyle = '#c99a57';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 13, y + 13, 16, 16);
    }
  }
  ctx.strokeStyle = 'rgba(60,35,23,0.85)';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, S - 8, S - 8);
  return toTexture(c);
}

export function createDoorTexture() {
  const W = 256;
  const H = 512;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  const rand = mulberry32(13);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#9a4630');
  g.addColorStop(0.5, '#7c3325');
  g.addColorStop(1, '#5e261c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x += 42) {
    ctx.strokeStyle = 'rgba(42,14,8,0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let i = 0; i < 120; i++) {
    ctx.fillStyle = 'rgba(245,183,126,0.05)';
    ctx.fillRect(rand() * W, rand() * H, 1, 3 + rand() * 12);
  }
  // gold studs
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 3; col++) {
      const x = 60 + col * 68;
      const y = 70 + row * 86;
      const rg = ctx.createRadialGradient(x - 4, y - 5, 1, x, y, 9);
      rg.addColorStop(0, '#f5d58f');
      rg.addColorStop(0.45, '#c59144');
      rg.addColorStop(1, '#744c21');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.strokeStyle = '#2f1912';
  ctx.lineWidth = 14;
  ctx.strokeRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(226,177,100,0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(12, 12, W - 24, H - 24);
  return toTexture(c);
}

export function createWaterBumpTexture() {
  const S = 512;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(S, S);
  const rand = mulberry32(5);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const u = (x / S) * Math.PI * 2;
      const v = (y / S) * Math.PI * 2;
      const val = 128
        + 34 * Math.sin(3 * u + 2 * v + 0.6)
        + 24 * Math.sin(7 * u - 2.3 * v + 1.4)
        + 18 * Math.sin(11 * u + 4.2 * v + 2.1)
        + 14 * Math.sin(2 * u - 9 * v + 0.2)
        + (rand() - 0.5) * 15;
      const i = (y * S + x) * 4;
      img.data[i] = val;
      img.data[i + 1] = val;
      img.data[i + 2] = val;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = toTexture(c, { colorSpace: THREE.NoColorSpace });
  return tex;
}

export function createGrainPattern() {
  const S = 256;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(S, S);
  const rand = mulberry32(19);
  for (let i = 0; i < S * S; i++) {
    const v = 90 + rand() * 165;
    img.data[i * 4] = v * 0.93;
    img.data[i * 4 + 1] = v * 0.9;
    img.data[i * 4 + 2] = v * 0.8;
    img.data[i * 4 + 3] = Math.floor(rand() * 35);
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

function paintFields(ctx, W, H, world, cityPoly, rand) {
  const { minX, maxX, minZ, maxZ } = world.terrain;
  const w2c = (x, z) => [((x - minX) / (maxX - minX)) * W, ((z - minZ) / (maxZ - minZ)) * H];
  const palette = ['#a6ae86', '#b9bf96', '#c7b889', '#b9aa80', '#9fa880', '#c9be9a', '#aeb38d', '#c2b48a', '#adb59a', '#cbb88f'];
  const wetPalette = ['#95a98d', '#8fa48b', '#a0b294'];
  const xs = [minX];
  let x = minX;
  while (x < maxX) {
    x += 16 + rand() * 18;
    xs.push(Math.min(maxX, x));
  }
  xs[xs.length - 1] = maxX;
  const zs = [minZ];
  let z = minZ;
  while (z < maxZ) {
    z += 14 + rand() * 15;
    zs.push(Math.min(maxZ, z));
  }
  zs[zs.length - 1] = maxZ;

  for (let iz = 0; iz < zs.length - 1; iz++) {
    let ix = 0;
    while (ix < xs.length - 1) {
      let span = 1;
      if (rand() < 0.28 && ix + 2 < xs.length) span = 2;
      const x1 = xs[ix];
      const x2 = xs[Math.min(ix + span, xs.length - 1)];
      const z1 = zs[iz];
      const z2 = zs[iz + 1];
      const [px1, py1] = w2c(x1, z1);
      const [px2, py2] = w2c(x2, z2);
      const wet = rand() < 0.12;
      const color = wet ? wetPalette[Math.floor(rand() * wetPalette.length)] : palette[Math.floor(rand() * palette.length)];
      ctx.fillStyle = color;
      ctx.fillRect(px1 + 1, py1 + 1, px2 - px1 - 2, py2 - py1 - 2);
      // furrows
      const furrowCount = Math.floor((py2 - py1) / 8);
      ctx.save();
      ctx.globalAlpha = 0.16;
      ctx.strokeStyle = rand() > 0.5 ? '#5f6446' : '#f0e4b8';
      ctx.lineWidth = 1;
      for (let k = 0; k <= furrowCount; k++) {
        const yy = py1 + (k / Math.max(1, furrowCount)) * (py2 - py1);
        ctx.beginPath();
        ctx.moveTo(px1 + 3, yy);
        ctx.lineTo(px2 - 3, yy + (rand() - 0.5) * 4);
        ctx.stroke();
      }
      ctx.restore();
      // inner subtle border
      ctx.strokeStyle = 'rgba(47,54,35,0.10)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px1 + 1, py1 + 1, px2 - px1 - 2, py2 - py1 - 2);
      ix += span;
    }
  }
  // soft tree/forest patches in the outskirts
  for (let k = 0; k < 220; k++) {
    const wx = minX + rand() * (maxX - minX);
    const wz = minZ + rand() * (maxZ - minZ);
    // more clusters near edges, away from city
    const edgeBias = Math.max(Math.abs(wx) / 215, Math.abs(wz) / 170);
    if (edgeBias < 0.55 && rand() < 0.75) continue;
    const [px, py] = w2c(wx, wz);
    const r = 10 + rand() * 28;
    shadowBlob(ctx, px, py, r, rand() > 0.4 ? 'rgba(80,103,72,ALPHA)' : 'rgba(110,121,80,ALPHA)', 0.08 + rand() * 0.12);
  }
}

function paintCity(ctx, W, H, world, cityPoly, rand) {
  const { minX, maxX, minZ, maxZ } = world.terrain;
  const w2c = (x, z) => [((x - minX) / (maxX - minX)) * W, ((z - minZ) / (maxZ - minZ)) * H];
  const path = (poly) => {
    poly.forEach((p, i) => {
      const [px, py] = w2c(p.x, p.z);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
  };

  // green belt around the wall & moat
  const belt = offsetPolygon(cityPoly, 16);
  ctx.save();
  ctx.beginPath();
  path(belt);
  ctx.fillStyle = '#8c9a75';
  ctx.fill();
  ctx.restore();

  // city ground
  ctx.save();
  ctx.beginPath();
  path(cityPoly);
  ctx.clip();
  const [ox, oy] = w2c(minX, minZ);
  const [ex, ey] = w2c(maxX, maxZ);
  const grad = ctx.createLinearGradient(ox, 0, ex, 0);
  grad.addColorStop(0, '#d5c6a4');
  grad.addColorStop(0.5, '#cdbc98');
  grad.addColorStop(1, '#c4b38f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // shade the city in gentle patches
  for (let i = 0; i < 150; i++) {
    const wx = -108 + rand() * 218;
    const wz = -92 + rand() * 184;
    const [px, py] = w2c(wx, wz);
    const w = (5 + rand() * 13) / (maxX - minX) * W;
    const h = (4 + rand() * 10) / (maxZ - minZ) * H;
    ctx.fillStyle = rand() > 0.52 ? 'rgba(233,219,185,0.17)' : 'rgba(146,128,96,0.11)';
    ctx.fillRect(px, py, w, h);
  }

  // inferred lane / courtyard pattern (3D roads and houses sit above this)
  ctx.save();
  ctx.globalAlpha = 0.42;
  ctx.strokeStyle = 'rgba(126,111,80,0.45)';
  ctx.lineWidth = 1.1;
  for (let x = -104; x < 106; x += 6.4) {
    const pts = [];
    for (let z = -92; z <= 90; z += 10) {
      const jitter = Math.sin(z * 0.21 + x * 0.37) * 1.6;
      pts.push([x + jitter, z]);
    }
    pts.forEach(([pxw, pzw], i) => {
      const [px, py] = w2c(pxw, pzw);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
  }
  ctx.stroke();
  for (let z = -90; z < 90; z += 7.2) {
    ctx.beginPath();
    for (let x = -106; x <= 106; x += 10) {
      const jitter = Math.sin(x * 0.19 + z * 0.41) * 1.4;
      const [px, py] = w2c(x, z + jitter);
      if (x === -106) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();

  // courtyard / roof-wash stipple
  for (let i = 0; i < 1800; i++) {
    const wx = -102 + rand() * 204;
    const wz = -88 + rand() * 176;
    const [px, py] = w2c(wx, wz);
    const w = 3 + rand() * 8;
    const h = 2 + rand() * 6;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(96,86,66,0.10)' : 'rgba(233,219,190,0.12)';
    ctx.fillRect(px, py, w, h);
  }
  ctx.restore();

  // outer edge line of the city ground
  ctx.save();
  ctx.beginPath();
  path(cityPoly);
  ctx.strokeStyle = 'rgba(74,72,55,0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

export function createTerrainTexture(world, cityPoly) {
  const W = 2048;
  const H = Math.round(W * (world.terrain.maxZ - world.terrain.minZ) / (world.terrain.maxX - world.terrain.minX));
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  const rand = mulberry32(2026);
  const { minX, maxX, minZ, maxZ } = world.terrain;
  const w2c = (x, z) => [((x - minX) / (maxX - minX)) * W, ((z - minZ) / (maxZ - minZ)) * H];

  // warm paper/earth base
  const base = ctx.createLinearGradient(0, 0, W, H);
  base.addColorStop(0, '#c4c4a3');
  base.addColorStop(0.48, '#c5bf9d');
  base.addColorStop(1, '#b4b495');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, W, H);

  paintFields(ctx, W, H, world, cityPoly, rand);

  // larger, soft woodland masses on the western and northern margins
  for (const [cx, cz, rx, rz] of [[-190, -120, 80, 80], [-188, 95, 70, 85], [82, -156, 90, 48], [186, 135, 60, 60]]) {
    const [px, py] = w2c(cx, cz);
    const r = rx / (maxX - minX) * W;
    ctx.save();
    ctx.translate(px, py);
    ctx.scale(1, (rz / rx));
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(105,124,92,0.24)';
    ctx.filter = 'blur(20px)';
    ctx.fill();
    ctx.restore();
  }

  // faint pale paths across fields (external 3D roads sit on top)
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(228,213,173,0.32)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 18; i++) {
    const sx = minX + rand() * (maxX - minX);
    const sz = minZ + rand() * (maxZ - minZ);
    const [px1, py1] = w2c(sx, sz);
    ctx.beginPath();
    ctx.moveTo(px1, py1);
    let x = sx, z = sz;
    for (let k = 0; k < 6; k++) {
      x += (rand() - 0.5) * 45;
      z += 15 + rand() * 24;
      const [px, py] = w2c(x, z);
      ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();

  paintCity(ctx, W, H, world, cityPoly, rand);

  // field boundaries / tiny tree marks near edges
  ctx.save();
  const grain = ctx.createPattern(createGrainPattern(), 'repeat');
  ctx.globalAlpha = 0.24;
  ctx.fillStyle = grain;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  // soft vignette to blend into the diorama plinth
  const vig = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.30, W / 2, H / 2, Math.max(W, H) * 0.72);
  vig.addColorStop(0, 'rgba(38,45,34,0)');
  vig.addColorStop(0.75, 'rgba(38,45,34,0.13)');
  vig.addColorStop(1, 'rgba(30,36,28,0.45)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // darker damp lowlands on the east (the old city slopes west-high to east-low)
  const eastDamp = ctx.createLinearGradient(W * 0.62, 0, W, 0);
  eastDamp.addColorStop(0, 'rgba(74,98,86,0)');
  eastDamp.addColorStop(1, 'rgba(74,98,86,0.16)');
  ctx.fillStyle = eastDamp;
  ctx.fillRect(0, 0, W, H);

  const tex = toTexture(c, { flipY: false });
  tex.anisotropy = 8;
  return tex;
}

export function makeBoardTexture(text, options = {}) {
  const W = 512;
  const H = 256;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  const bg = options.bg ?? ['#21393a', '#122728'];
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, bg[0]);
  g.addColorStop(1, bg[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // gold double border
  const gold = options.gold ?? '#d8b56c';
  ctx.strokeStyle = gold;
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, W - 28, H - 28);
  ctx.strokeStyle = 'rgba(240,214,155,0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(30, 30, W - 60, H - 60);
  // corner dots
  ctx.fillStyle = 'rgba(232,196,119,0.85)';
  for (const [x, y] of [[28, 28], [W - 28, 28], [28, H - 28], [W - 28, H - 28]]) {
    ctx.beginPath();
    ctx.arc(x, y, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  const len = Array.from(text).length;
  const fontSize = options.fontSize ?? Math.min(168, Math.floor(420 / Math.max(1, len)));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${fontSize}px "KaiTi", "STKaiti", "Kaiti SC", "Noto Serif SC", "Songti SC", serif`;
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = options.fg ?? '#e6c27b';
  ctx.fillText(text, W / 2, H / 2 + 2);
  ctx.shadowColor = 'transparent';
  // light glint
  const glint = ctx.createLinearGradient(0, 0, W, H);
  glint.addColorStop(0.3, 'rgba(255,255,255,0)');
  glint.addColorStop(0.5, 'rgba(255,255,255,0.07)');
  glint.addColorStop(0.65, 'rgba(255,255,255,0)');
  ctx.fillStyle = glint;
  ctx.fillRect(0, 0, W, H);
  const tex = toTexture(c, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
  return tex;
}

export function makeBannerTexture(char = '庐', color = '#a43327') {
  const W = 160;
  const H = 240;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, W, H);
  // swallow-tail pennant
  ctx.beginPath();
  ctx.moveTo(8, 8);
  ctx.lineTo(W - 8, 8);
  ctx.lineTo(W - 8, H - 8);
  ctx.lineTo(W * 0.5, H - 54);
  ctx.lineTo(8, H - 8);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = 'rgba(232,195,112,0.85)';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(232,195,112,0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(19, 19, W - 38, H - 38);
  ctx.fillStyle = '#efd69a';
  ctx.font = '700 108px "KaiTi", "STKaiti", "Kaiti SC", "Noto Serif SC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(char, W / 2, H * 0.45);
  const tex = toTexture(c, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
  return tex;
}

export function createAllTextures() {
  return {
    brick: createBrickTexture(),
    roof: createRoofTexture(),
    road: createRoadTexture(),
    plaster: createPlasterTexture(),
    wood: createWoodTexture(),
    lattice: createLatticeTexture(),
    door: createDoorTexture(),
    waterBump: createWaterBumpTexture(),
    grain: createGrainPattern(),
  };
}
