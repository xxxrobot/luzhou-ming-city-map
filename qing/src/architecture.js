import * as THREE from 'three';
import { createCurvedRoofGeometry } from './geometry.js';
import { makeBoardTexture, makeBannerTexture } from './textures.js';

const plaqueCache = new Map();
const bannerCache = new Map();
let bannerCounter = 0;

export function createGroup(parent, x = 0, y = 0, z = 0, ry = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = ry;
  if (parent) parent.add(g);
  return g;
}

export function addBox(parent, w, h, d, mat, x = 0, y = 0, z = 0, opts = {}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.rotation.y = opts.ry ?? 0;
  mesh.castShadow = opts.cast ?? true;
  mesh.receiveShadow = opts.receive ?? true;
  if (opts.name) mesh.name = opts.name;
  parent.add(mesh);
  return mesh;
}

export function addCylinder(parent, rTop, rBottom, h, mat, x = 0, y = 0, z = 0, opts = {}) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, h, opts.radialSegments ?? 8), mat);
  mesh.position.set(x, y, z);
  mesh.rotation.y = opts.ry ?? 0;
  mesh.rotation.z = opts.rz ?? 0;
  mesh.rotation.x = opts.rx ?? 0;
  mesh.castShadow = opts.cast ?? true;
  mesh.receiveShadow = opts.receive ?? true;
  parent.add(mesh);
  return mesh;
}

export function addPlane(parent, w, h, mat, x = 0, y = 0, z = 0, opts = {}) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mesh.position.set(x, y, z);
  mesh.rotation.y = opts.ry ?? 0;
  mesh.rotation.x = opts.rx ?? 0;
  mesh.castShadow = false;
  mesh.receiveShadow = opts.receive ?? false;
  parent.add(mesh);
  return mesh;
}

export function addPlaque(parent, text, opts = {}) {
  const w = opts.w ?? 2.1;
  const h = opts.h ?? w / 2;
  let tex = plaqueCache.get(text);
  if (!tex) {
    tex = makeBoardTexture(text);
    plaqueCache.set(text, tex);
  }
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.55,
    metalness: 0.05,
    emissive: 0x2a1d0c,
    emissiveIntensity: 0.16,
  });
  // Backing board
  addBox(parent, w + 0.12, h + 0.12, 0.08, opts.frameMat ?? new THREE.MeshStandardMaterial({ color: 0x31251b, roughness: 0.8 }), opts.x ?? 0, opts.y ?? 0, (opts.z ?? 0) - 0.045);
  const mesh = addPlane(parent, w, h, mat, opts.x ?? 0, opts.y ?? 0, opts.z ?? 0);
  return mesh;
}

export function addBanner(parent, text, opts = {}) {
  const texture = makeBannerTexture(text, opts.color);
  const mat = new THREE.MeshStandardMaterial({
    map: texture,
    transparent: true,
    alphaTest: 0.45,
    side: THREE.DoubleSide,
    roughness: 0.95,
    color: 0xffffff,
  });
  const mesh = addPlane(parent, opts.w ?? 1.1, opts.h ?? 1.65, mat, opts.x ?? 0, opts.y ?? 0, opts.z ?? 0, { ry: opts.ry ?? 0 });
  mesh.castShadow = true;
  mesh.userData.isBanner = true;
  mesh.userData.bannerPhase = opts.phase ?? (bannerCounter++) * 1.7;
  mesh.userData.bannerBase = mesh.geometry.attributes.position.array.slice();
  return mesh;
}

export function addSteps(parent, opts = {}) {
  const width = opts.width ?? 2.4;
  const depth = opts.depth ?? 1.0;
  const steps = opts.steps ?? 3;
  const stepH = opts.height ?? 0.22;
  const mat = opts.mat;
  const zBase = opts.z ?? 0;
  for (let i = 0; i < steps; i++) {
    const d = depth * (i + 1) / steps;
    addBox(parent, width, stepH, d, mat, opts.x ?? 0, stepH / 2 + (steps - 1 - i) * stepH * 0.0, zBase + d / 2, { cast: true });
  }
  // Simpler visual: a stack of shrinking treads rather than the above overlapping slabs.
  // The first pass above gives a solid block; keep it unobtrusive under the doors.
  void stepH;
}

function addTreadSteps(parent, x, z, width, height, count, mat) {
  for (let i = 0; i < count; i++) {
    const h = height * (i + 1) / count;
    const w = width * (1 - 0.12 * (count - 1 - i) / count);
    const d = 0.42;
    addBox(parent, w, h, d, mat, x, h / 2, z + i * d, { cast: false, receive: true });
  }
}

function addWindowBand(parent, opts) {
  const { width, height, y, z, x = 0, bays, mat, doors = false, doorMat, spacing = 0 } = opts;
  const usable = width - 0.6;
  const bayCount = bays ?? Math.max(1, Math.round(usable / 1.9));
  const panelW = Math.max(0.45, usable / bayCount - 0.16);
  const panelH = height * 0.68;
  for (let i = 0; i < bayCount; i++) {
    const px = -usable / 2 + panelW / 2 + 0.08 + i * (usable / bayCount);
    const centerBay = i === Math.floor(bayCount / 2);
    const isDoor = doors && bayCount >= 2 && centerBay;
    addPlane(parent, panelW, isDoor ? panelH * 1.05 : panelH, isDoor ? doorMat : mat, x + px, y, z, {});
  }
  void spacing;
}

/** General single-eave hall. Local +z is the front (south-facing by default). */
export function addHall(parent, opts) {
  const {
    x = 0, z = 0, ry = 0,
    width = 6, depth = 4, wallHeight = 1.9, baseHeight = 0.32, roofHeight = 1.45, overhang = 0.6,
    wallMat, roofMat, baseMat = opts.materials?.stoneLight,
    roofTrimMat = opts.materials?.roofSolid,
    columns = true,
    plaqueText = null,
    doors = true,
    stairs = true,
    lanterns = false,
  } = opts;
  const m = opts.materials;
  const g = createGroup(parent, x, 0, z, ry);

  const bodyW = width - 0.8;
  const bodyD = depth - 0.55;
  if (baseMat) addBox(g, width + 0.9, baseHeight, depth + 0.9, baseMat, 0, baseHeight / 2, 0, { cast: false });
  if (stairs) addTreadSteps(g, 0, depth / 2 + baseHeight * 0.2, Math.min(3.1, width * 0.52), baseHeight, 3, baseMat ?? m.stone);

  const yBody = baseHeight + wallHeight / 2;
  addBox(g, bodyW, wallHeight, bodyD, wallMat ?? m.plaster, 0, yBody, 0, {});
  // timber beam ring under the eaves
  const beamY = baseHeight + wallHeight - 0.12;
  addBox(g, width - 0.25, 0.18, 0.16, m.woodBeam, 0, beamY, depth / 2 - 0.07, {});
  addBox(g, width - 0.25, 0.18, 0.16, m.woodBeam, 0, beamY, -depth / 2 + 0.07, {});
  addBox(g, 0.16, 0.18, depth - 0.25, m.woodBeam, width / 2 - 0.07, beamY, 0, {});
  addBox(g, 0.16, 0.18, depth - 0.25, m.woodBeam, -width / 2 + 0.07, beamY, 0, {});

  if (columns) {
    const nFront = Math.max(2, Math.round(width / 2.3) + 1);
    for (let i = 0; i < nFront; i++) {
      const px = -width / 2 + 0.25 + (i / (nFront - 1)) * (width - 0.5);
      for (const pz of [depth / 2, -depth / 2]) {
        addCylinder(g, 0.085, 0.1, wallHeight, m.woodRed, px, baseHeight + wallHeight / 2, pz, { radialSegments: 8 });
        // a simple bracket block under the eave
        addBox(g, 0.2, 0.12, 0.26, m.beamTeal, px, baseHeight + wallHeight - 0.06, pz + Math.sign(pz) * 0.05, { cast: false });
      }
    }
    const nSide = Math.max(2, Math.round(depth / 2.1) + 1);
    for (let i = 0; i < nSide; i++) {
      const pz = -depth / 2 + 0.3 + (i / (nSide - 1)) * (depth - 0.6);
      for (const px of [width / 2, -width / 2]) {
        addCylinder(g, 0.085, 0.1, wallHeight, m.woodRed, px, baseHeight + wallHeight / 2, pz, { radialSegments: 8 });
      }
    }
  }

  if (doors) {
    addWindowBand(g, {
      width: bodyW, height: wallHeight, y: baseHeight + wallHeight * 0.53,
      z: bodyD / 2 + 0.019, mat: m.lattice, doors: true, doorMat: m.door,
    });
    addWindowBand(g, {
      width: bodyW, height: wallHeight, y: baseHeight + wallHeight * 0.53,
      z: -bodyD / 2 - 0.019, mat: m.lattice, doors: false,
    });
    // side windows
    const sidePanelW = bodyD * 0.48;
    addPlane(g, sidePanelW, wallHeight * 0.55, m.lattice, bodyW / 2 + 0.012, baseHeight + wallHeight * 0.55, 0, { ry: Math.PI / 2 });
    addPlane(g, sidePanelW, wallHeight * 0.55, m.lattice, -bodyW / 2 - 0.012, baseHeight + wallHeight * 0.55, 0, { ry: -Math.PI / 2 });
  }

  const roofGeo = createCurvedRoofGeometry(width, depth, roofHeight, { overhang });
  const roof = new THREE.Mesh(roofGeo, roofMat ?? m.roof);
  roof.position.y = baseHeight + wallHeight;
  roof.castShadow = true;
  roof.receiveShadow = true;
  g.add(roof);

  // ridge and end ornaments
  const ridgeLen = Math.max(0.45, width - depth);
  addBox(g, ridgeLen, 0.13, 0.13, roofTrimMat, 0, baseHeight + wallHeight + roofHeight + 0.03, 0, { cast: false });
  if (ridgeLen > 0.7) {
    for (const sx of [-1, 1]) {
      addCylinder(g, 0.04, 0.075, 0.32, m.gold, sx * ridgeLen / 2, baseHeight + wallHeight + roofHeight + 0.19, 0, { radialSegments: 6 });
    }
  } else {
    addCylinder(g, 0.035, 0.08, 0.42, m.gold, 0, baseHeight + wallHeight + roofHeight + 0.23, 0, { radialSegments: 6 });
  }

  if (plaqueText) {
    addPlaque(g, plaqueText, {
      x: 0, y: baseHeight + wallHeight - 0.24, z: depth / 2 + 0.14,
      w: Math.min(2.1, width * 0.3), h: Math.min(1.05, width * 0.15),
    });
  }

  if (lanterns) {
    for (const sx of [-1, 1]) {
      addLantern(g, sx * (width / 2 - 0.75), baseHeight + 0.1, depth / 2 + 0.42);
    }
  }
  return g;
}

function addLantern(parent, x, y, z) {
  const mat = new THREE.MeshStandardMaterial({
    color: 0xb53827,
    emissive: 0xec7737,
    emissiveIntensity: 0.5,
    roughness: 0.64,
  });
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.125, 10, 8), mat);
  sphere.scale.y = 1.25;
  sphere.position.set(x, y, z);
  parent.add(sphere);
  addCylinder(parent, 0.035, 0.035, 0.16, new THREE.MeshStandardMaterial({ color: 0x2e1c14, roughness: 0.9 }), x, y + 0.18, z, { cast: false });
  addBox(parent, 0.06, 0.16, 0.06, new THREE.MeshStandardMaterial({ color: 0xc99c45, roughness: 0.6 }), x, y - 0.2, z, { cast: false });
}

/**
 * Multi-storey tower. The first storey starts at baseY. Used for corner towers,
 * gate towers and free-standing pavilions.
 */
export function addTower(parent, opts) {
  const {
    x = 0, z = 0, ry = 0, baseY = 0,
    width = 6, depth = 4, stories = 2,
    storyHeight = 1.7, roofHeight = 1.3,
    wallMat, roofMat, baseMat, columnMat, plaqueText,
    stairs = false,
    doors = true,
    overhang = 0.55,
    lanterns = false,
    baseSlab = false,
  } = opts;
  const m = opts.materials;
  const g = createGroup(parent, x, baseY, z, ry);
  const firstDepth = depth;
  if (baseSlab) addBox(g, width + 0.6, 0.18, depth + 0.6, baseMat ?? m.stone, 0, 0.09, 0, {});
  if (stairs && baseMat) addTreadSteps(g, 0, depth / 2 + 0.2, Math.min(2.6, width * 0.5), 0.24, 3, baseMat);

  let y = 0.18;
  let fw = width;
  let fd = depth;
  for (let i = 0; i < stories; i++) {
    const fh = storyHeight * (i === 0 ? 1 : 0.9);
    const bodyW = fw - 0.45;
    const bodyD = fd - 0.4;
    addBox(g, bodyW, fh, bodyD, wallMat ?? m.plasterCool, 0, y + fh / 2, 0, {});
    // gallery slab and railing for upper stories / around first floor
    if (i > 0 || opts.galleryFirst !== false) {
      addBox(g, fw + 0.2, 0.12, fd + 0.2, m.woodDark, 0, y + 0.06, 0, { cast: false });
      // four low railings
      const railY = y + 0.24;
      for (const pz of [fd / 2 + 0.07, -fd / 2 - 0.07]) {
        addBox(g, fw + 0.16, 0.08, 0.06, m.woodRed, 0, railY + 0.16, pz, { cast: false });
        addBox(g, fw + 0.16, 0.06, 0.06, m.woodRed, 0, railY, pz, { cast: false });
      }
      for (const px of [fw / 2 + 0.07, -fw / 2 - 0.07]) {
        addBox(g, 0.06, 0.08, fd + 0.16, m.woodRed, px, railY + 0.16, 0, { cast: false });
        addBox(g, 0.06, 0.06, fd + 0.16, m.woodRed, px, railY, 0, { cast: false });
      }
    }
    // corner and intermediate columns
    const nFront = Math.max(2, Math.round(fw / 2.1) + 1);
    for (let k = 0; k < nFront; k++) {
      const px = -fw / 2 + 0.15 + (k / (nFront - 1)) * (fw - 0.3);
      for (const pz of [fd / 2 - 0.12, -fd / 2 + 0.12]) {
        addCylinder(g, 0.08, 0.092, fh, columnMat ?? m.woodRed, px, y + fh / 2, pz, { radialSegments: 8 });
      }
    }
    // beams
    addBox(g, fw - 0.18, 0.16, 0.14, m.woodBeam, 0, y + fh - 0.11, fd / 2 - 0.06, {});
    addBox(g, fw - 0.18, 0.16, 0.14, m.woodBeam, 0, y + fh - 0.11, -fd / 2 + 0.06, {});
    addWindowBand(g, {
      width: bodyW, height: fh, y: y + fh * 0.53, z: bodyD / 2 + 0.018,
      mat: m.lattice, doors: doors && i === 0, doorMat: m.door,
    });
    addWindowBand(g, {
      width: bodyW, height: fh, y: y + fh * 0.53, z: -bodyD / 2 - 0.018,
      mat: m.lattice, doors: false,
    });
    // narrow side windows
    addPlane(g, bodyD * 0.35, fh * 0.48, m.lattice, bodyW / 2 + 0.012, y + fh * 0.54, 0, { ry: Math.PI / 2 });
    addPlane(g, bodyD * 0.35, fh * 0.48, m.lattice, -bodyW / 2 - 0.012, y + fh * 0.54, 0, { ry: -Math.PI / 2 });

    if (i < stories - 1) {
      const skirt = new THREE.Mesh(createCurvedRoofGeometry(fw + 0.2, fd + 0.2, roofHeight * 0.78, { overhang: overhang * 0.85 }), roofMat ?? m.roof);
      skirt.position.y = y + fh;
      skirt.castShadow = true;
      skirt.receiveShadow = true;
      g.add(skirt);
      y += fh + 0.2;
      fw *= 0.82;
      fd *= 0.82;
    } else {
      const topRoof = new THREE.Mesh(createCurvedRoofGeometry(fw, fd, roofHeight, { overhang }), roofMat ?? m.roof);
      topRoof.position.y = y + fh;
      topRoof.castShadow = true;
      topRoof.receiveShadow = true;
      g.add(topRoof);
      const ridgeLen = Math.max(0.35, fw - fd);
      addBox(g, ridgeLen, 0.12, 0.12, m.roofSolid, 0, y + fh + roofHeight + 0.025, 0, { cast: false });
      addCylinder(g, 0.035, 0.08, 0.4, m.gold, 0, y + fh + roofHeight + 0.24, 0, { radialSegments: 6 });
      y += fh + roofHeight;
    }
  }
  if (plaqueText) {
    addPlaque(g, plaqueText, {
      x: 0, y: storyHeight - 0.18, z: firstDepth / 2 + 0.06,
      w: Math.min(2.2, width * 0.28), h: Math.min(1.1, width * 0.14),
    });
  }
  if (lanterns) {
    for (const sx of [-1, 1]) {
      addLantern(g, sx * (width / 2 - 0.4), 0.45, depth / 2 + 0.45);
    }
  }
  g.userData.height = y;
  return g;
}

export function addPaifang(parent, opts) {
  const {
    x = 0, z = 0, ry = 0, width = 8, height = 3.4, bays = 3,
    columns = 4, roof = true, text = null, materials: m,
    postMat, roofMat, roofHeight = 0.34, beams = 2,
  } = opts;
  const g = createGroup(parent, x, 0, z, ry);
  const cols = columns ?? bays + 1;
  const spacing = width / Math.max(1, cols - 1);
  for (let i = 0; i < cols; i++) {
    const px = -width / 2 + i * spacing;
    const isOuter = i === 0 || i === cols - 1;
    addBox(g, 0.34, 0.28, 0.34, m.stone, px, 0.14, 0, { cast: false });
    if (isOuter) {
      addCylinder(g, 0.095, 0.12, height, postMat ?? m.woodRed, px, height / 2, 0, { radialSegments: 10 });
    } else {
      addCylinder(g, 0.075, 0.1, height * 0.88, postMat ?? m.woodRed, px, height * 0.44, 0, { radialSegments: 8 });
    }
  }
  for (let b = 0; b < beams; b++) {
    const by = height * (0.72 + b * 0.15);
    addBox(g, width + 0.4, 0.16, 0.18, m.woodBeam, 0, by, 0, {});
  }
  addBox(g, width + 0.2, 0.2, 0.22, m.beamTeal, 0, height * 0.95, 0, {});
  if (roof) {
    for (let b = 0; b < bays; b++) {
      const bx = -width / 2 + spacing * (b + 0.5);
      const isCenter = bays % 2 === 1 && b === Math.floor(bays / 2);
      const rw = spacing * (isCenter ? 1.0 : 0.88);
      const mesh = new THREE.Mesh(createCurvedRoofGeometry(rw, 0.8, isCenter ? roofHeight * 1.2 : roofHeight, { overhang: 0.2 }), roofMat ?? m.roof);
      mesh.position.set(bx, height + 0.02 + (isCenter ? 0.08 : 0), 0);
      mesh.castShadow = true;
      g.add(mesh);
    }
  }
  if (text) {
    addPlaque(g, text, { x: 0, y: height * 0.76, z: 0.16, w: Math.min(2.1, width * 0.28), h: Math.min(1.05, width * 0.14) });
  }
  return g;
}

export function addEnclosure(parent, opts) {
  const { x1, x2, z1, z2, height = 1.0, thickness = 0.24, gate, materials: m, mat, capMat } = opts;
  const g = new THREE.Group();
  parent.add(g);
  const centerX = (x1 + x2) / 2;
  const centerZ = (z1 + z2) / 2;
  const width = x2 - x1;
  const depth = z2 - z1;
  const wallMat = mat ?? m.plaster;
  const cap = capMat ?? m.roofSolid;
  const addWall = (cx, cz, w, d) => {
    addBox(g, w, height, d, wallMat, cx, height / 2, cz, { cast: true });
    addBox(g, w + 0.08, 0.09, d + 0.14, cap, cx, height + 0.045, cz, { cast: false });
    addBox(g, w + 0.24, 0.22, d + 0.3, m.stone, cx, 0.11, cz, { cast: false });
  };
  const gateSide = gate?.side ?? 'south';
  const gateWidth = gate?.width ?? 1.8;
  const gateX = gate?.x ?? centerX;
  if (gateSide === 'south') {
    const left = gateX - gateWidth / 2 - x1;
    const right = x2 - (gateX + gateWidth / 2);
    if (left > 0.2) addWall(x1 + left / 2, z2, left, thickness);
    if (right > 0.2) addWall(gateX + gateWidth / 2 + right / 2, z2, right, thickness);
  } else {
    addWall(centerX, z2, width, thickness);
  }
  if (gateSide === 'north') {
    const left = gateX - gateWidth / 2 - x1;
    const right = x2 - (gateX + gateWidth / 2);
    if (left > 0.2) addWall(x1 + left / 2, z1, left, thickness);
    if (right > 0.2) addWall(gateX + gateWidth / 2 + right / 2, z1, right, thickness);
  } else {
    addWall(centerX, z1, width, thickness);
  }
  if (gateSide === 'east') {
    const top = gate?.z - gateWidth / 2 - z1;
    const bottom = z2 - (gate.z + gateWidth / 2);
    if (top > 0.2) addWall(x2, z1 + top / 2, thickness, top);
    if (bottom > 0.2) addWall(x2, gate.z + gateWidth / 2 + bottom / 2, thickness, bottom);
  } else {
    addWall(x2, centerZ, thickness, depth);
  }
  if (gateSide === 'west') {
    const top = gate.z - gateWidth / 2 - z1;
    const bottom = z2 - (gate.z + gateWidth / 2);
    if (top > 0.2) addWall(x1, z1 + top / 2, thickness, top);
    if (bottom > 0.2) addWall(x1, gate.z + gateWidth / 2 + bottom / 2, thickness, bottom);
  } else {
    addWall(x1, centerZ, thickness, depth);
  }
  g.userData.bounds = { x1, x2, z1, z2 };
  return g;
}

export function addStoneLion(parent, x, z, ry = 0, materials) {
  const g = createGroup(parent, x, 0, z, ry);
  const m = materials.stoneLight;
  addBox(g, 0.46, 0.22, 0.62, materials.stoneDark, 0, 0.11, 0, {});
  addBox(g, 0.38, 0.52, 0.32, m, 0, 0.48, -0.02, {});
  addBox(g, 0.3, 0.3, 0.28, m, 0, 0.89, 0.05, {});
  for (const sx of [-1, 1]) {
    addBox(g, 0.11, 0.18, 0.14, m, sx * 0.22, 0.78, 0.08, {});
    addCylinder(g, 0.045, 0.06, 0.25, m, sx * 0.15, 1.13, 0.02, { radialSegments: 6 });
  }
  addBox(g, 0.18, 0.12, 0.16, m, 0, 1.02, 0.2, {});
}

export function addFlagpole(parent, opts) {
  const { x = 0, z = 0, y = 0, height = 4.4, text = '庐', color, materials: m, ry = 0 } = opts;
  const g = createGroup(parent, x, y, z, ry);
  addBox(g, 0.42, 0.24, 0.42, m.stone, 0, 0.12, 0, { cast: false });
  addCylinder(g, 0.045, 0.065, height, m.woodDark, 0, height / 2, 0, { radialSegments: 8 });
  addBox(g, 0.8, 0.06, 0.06, m.woodDark, 0.34, height - 0.2, 0, { cast: false });
  if (text) {
    addBanner(g, text, {
      x: 0.62, y: height - 0.92, z: 0.01, w: 0.9, h: 1.35, color,
    });
  }
  return g;
}

export function addPondHalfDisc(parent, opts) {
  const { x = 0, z = 0, radius = 4, height = 0.08, mat } = opts;
  const shape = new THREE.Shape();
  shape.absarc(0, 0, radius, Math.PI, 0, false);
  shape.lineTo(0, 0);
  shape.closePath();
  const geo = new THREE.ShapeGeometry(shape);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, height, z);
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
