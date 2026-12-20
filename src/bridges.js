import * as THREE from 'three';
import { createGroup, addBox, addCylinder } from './architecture.js';

function createArchDeckGeometry(span, width, rise, thickness = 0.15, segments = 22) {
  const pos = [];
  const uv = [];
  const idx = [];
  const halfW = width / 2;
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const z = -span / 2 + span * t;
    const yTop = 0.055 + rise * Math.cos((Math.PI * z) / span);
    const yBot = yTop - thickness;
    pos.push(-halfW, yTop, z, halfW, yTop, z, -halfW, yBot, z, halfW, yBot, z);
    uv.push(0, t, 1, t, 0, t, 1, t);
    if (i < segments) {
      const a = i * 4;
      const b = a + 4;
      // top
      idx.push(a, a + 1, b, a + 1, b + 1, b);
      // bottom
      idx.push(a + 2, b + 2, a + 3, a + 3, b + 2, b + 3);
      // left side
      idx.push(a, b, a + 2, a + 2, b, b + 2);
      // right side
      idx.push(a + 1, a + 3, b + 1, a + 3, b + 3, b + 1);
    }
  }
  // end caps
  const last = segments * 4;
  idx.push(0, 2, 1, 1, 2, 3);
  idx.push(last, last + 1, last + 2, last + 1, last + 3, last + 2);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

function addRailing(parent, span, width, rise, materials, opts = {}) {
  const mat = opts.mat ?? materials.stoneLight;
  const railH = opts.railHeight ?? 0.48;
  const postEvery = opts.postEvery ?? 0.65;
  const halfW = width / 2;
  for (const sx of [-1, 1]) {
    const x = sx * (halfW - 0.04);
    // posts
    const nPosts = Math.max(3, Math.round(span / postEvery));
    for (let i = 0; i <= nPosts; i++) {
      const z = -span / 2 + (i / nPosts) * span;
      const yTop = 0.055 + rise * Math.cos((Math.PI * z) / span);
      addBox(parent, 0.085, railH, 0.085, mat, x, yTop + railH / 2, z, { cast: false });
      addCylinder(parent, 0.045, 0.075, 0.12, mat, x, yTop + railH + 0.08, z, { radialSegments: 6, cast: false });
    }
    // handrail tube
    const pts = [];
    const segs = 24;
    for (let i = 0; i <= segs; i++) {
      const z = -span / 2 + (span * i) / segs;
      const yTop = 0.055 + rise * Math.cos((Math.PI * z) / span);
      pts.push(new THREE.Vector3(x, yTop + railH, z));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.045, 5, false), mat);
    tube.castShadow = true;
    parent.add(tube);
    // lower rail
    const pts2 = pts.map((p) => new THREE.Vector3(p.x, p.y - 0.19, p.z));
    const tube2 = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts2), 24, 0.028, 4, false), mat);
    tube2.castShadow = true;
    parent.add(tube2);
  }
}

/**
 * Stone arch bridge spanning local z.
 */
export function addArchBridge(parent, opts) {
  const { x = 0, y = 0, z = 0, ry = 0, span = 4, width = 1.8, rise = 0.62, thickness = 0.16, arches = 1, materials: m, mat, railMat } = opts;
  const g = createGroup(parent, x, y, z, ry);
  const deckMat = mat ?? m.stoneLight;
  const deck = new THREE.Mesh(createArchDeckGeometry(span, width, rise, thickness), deckMat);
  deck.castShadow = true;
  deck.receiveShadow = true;
  g.add(deck);

  // abutments / end ramps
  for (const sz of [-1, 1]) {
    addBox(g, width + 0.55, 0.36, 0.8, m.stoneDark, 0, 0.15, sz * (span / 2 - 0.25), { cast: true });
    addBox(g, width + 0.2, 0.12, 0.32, m.stoneLight, 0, 0.36, sz * (span / 2 - 0.56), { cast: false });
  }

  // arch ribs and piers
  const archSpan = span / arches;
  for (let i = 0; i < arches; i++) {
    const zc = -span / 2 + archSpan * (i + 0.5);
    const r = archSpan * 0.47;
    const deckY = rise * Math.cos((Math.PI * zc) / span);
    const archH = Math.max(0.18, deckY - 0.08);
    for (const sx of [-1, 1]) {
      const torus = new THREE.Mesh(new THREE.TorusGeometry(r, 0.075, 5, 18, Math.PI), m.stoneDark);
      torus.rotation.y = Math.PI / 2;
      torus.scale.y = archH / r;
      torus.position.set(sx * (width / 2 - 0.045), 0, zc);
      torus.castShadow = true;
      g.add(torus);
    }
    if (i > 0) {
      const pz = -span / 2 + archSpan * i;
      addBox(g, width + 0.16, 0.55, 0.32, m.stoneDark, 0, 0.19, pz, { cast: true });
    }
  }

  addRailing(g, span, width, rise, m, { mat: railMat ?? m.stoneLight });
  return g;
}

/** Flat wooden bridge (used for the Weiwu gate outwork bridge). */
export function addWoodBridge(parent, opts) {
  const { x = 0, y = 0, z = 0, ry = 0, span = 6, width = 2.6, materials: m, rise = 0.22 } = opts;
  const g = createGroup(parent, x, y, z, ry);
  const segs = 7;
  // slight camber from planks
  for (let i = 0; i < segs; i++) {
    const zc = -span / 2 + (i + 0.5) * span / segs;
    const deckY = 0.08 + rise * Math.cos((Math.PI * zc) / span);
    addBox(g, width, 0.11, span / segs - 0.025, m.woodDark, 0, deckY, zc, { cast: true });
  }
  // bearers / trestles
  for (const sz of [-1, 1]) {
    for (const sx of [-1, 1]) {
      addCylinder(g, 0.085, 0.1, 0.65, m.woodDark, sx * (width / 2 - 0.22), 0.22, sz * span * 0.25, { radialSegments: 8 });
    }
  }
  for (const sx of [-1, 1]) {
    const x = sx * (width / 2 - 0.06);
    for (let i = 0; i <= 7; i++) {
      const zz = -span / 2 + (i / 7) * span;
      addBox(g, 0.075, 0.6, 0.075, m.woodDark, x, 0.28 + 0.09, zz, { cast: false });
    }
    const pts = [];
    for (let i = 0; i <= 16; i++) {
      const zz = -span / 2 + (i / 16) * span;
      pts.push(new THREE.Vector3(x, 0.08 + rise * Math.cos((Math.PI * zz) / span) + 0.58, zz));
    }
    const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.045, 5, false), m.woodDark);
    rail.castShadow = true;
    g.add(rail);
  }
  return g;
}

/** A small pontoon bridge made of boats and planks. */
export function addPontoonBridge(parent, opts) {
  const { x = 0, y = 0, z = 0, ry = 0, span = 4, width = 1.5, materials: m } = opts;
  const g = createGroup(parent, x, y, z, ry);
  const boatSpacing = 0.72;
  const n = Math.max(3, Math.ceil(span / boatSpacing));
  for (let i = 0; i < n; i++) {
    const zz = -span / 2 + (i + 0.5) * span / n;
    // shallow wooden punt
    addBox(g, width * 0.62, 0.14, 0.5, m.wood, 0, 0.06, zz, { cast: false });
    addBox(g, width * 0.46, 0.08, 0.34, m.woodDeepRed, 0, 0.14, zz + 0.03, { cast: false });
    for (const sx of [-1, 1]) {
      addBox(g, 0.07, 0.14, 0.6, m.woodDark, sx * width * 0.32, 0.16, zz, { cast: false });
    }
  }
  // continuous planks
  addBox(g, width, 0.08, span + 0.3, m.woodBeam, 0, 0.25, 0, { cast: true });
  // side ropes / rails
  for (const sx of [-1, 1]) {
    addBox(g, 0.035, 0.035, span + 0.3, m.woodDark, sx * width * 0.46, 0.68, 0, { cast: false });
    for (let i = 0; i <= 4; i++) {
      addBox(g, 0.035, 0.5, 0.035, m.woodDark, sx * width * 0.46, 0.43, -span / 2 + i * span / 4, { cast: false });
    }
  }
  return g;
}

export function addBellPavilion(parent, opts) {
  const { x = 0, y = 0, z = 0, materials: m } = opts;
  const g = createGroup(parent, x, y, z, 0);
  addBox(g, 2.0, 0.16, 2.0, m.stoneDark, 0, 0.08, 0, { cast: false });
  for (const px of [-0.75, 0.75]) {
    for (const pz of [-0.75, 0.75]) {
      addCylinder(g, 0.07, 0.085, 1.8, m.woodRed, px, 1.0, pz, { radialSegments: 8 });
    }
  }
  addBox(g, 1.8, 0.12, 0.12, m.woodBeam, 0, 1.85, 0.75, {});
  addBox(g, 1.8, 0.12, 0.12, m.woodBeam, 0, 1.85, -0.75, {});
  addBox(g, 0.12, 0.12, 1.8, m.woodBeam, 0.75, 1.85, 0, {});
  addBox(g, 0.12, 0.12, 1.8, m.woodBeam, -0.75, 1.85, 0, {});
  return g;
}
