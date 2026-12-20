import * as THREE from 'three';
import {
  createGroup, addBox, addCylinder, addPlane, addHall, addTower, addPaifang,
  addEnclosure, addPlaque, addStoneLion, addFlagpole, addBanner,
} from './architecture.js';
import { addArchBridge, addWoodBridge } from './bridges.js';
import {
  createCurvedRoofGeometry, createGableRoofGeometry, shapeFromPlan, createFlatShapeGeometry,
  createArchBaseGeometry,
} from './geometry.js';
import { makeBoardTexture } from './textures.js';
import { buildRecentSites } from './recent-architecture.js';

function mark(root, id) {
  root.userData.hotspotId = id;
  root.traverse((o) => { o.userData.hotspotId = id; });
}

function addPaving(parent, x, z, width, depth, m, y = 0.045) {
  addBox(parent, width, 0.045, depth, m.courtyard, x, y, z, { cast: false });
}

function addStairFlight(parent, x, platformEdgeZ, width, height, depth, count, mat, direction = 1) {
  for (let i = 0; i < count; i++) {
    const h = height * (count - i) / count;
    const zz = platformEdgeZ + direction * (i + 0.5) * (depth / count);
    addBox(parent, width * (1 - 0.08 * i / count), h, depth / count + 0.04, mat, x, h / 2, zz, { cast: false });
  }
}

function addKiosk(parent, opts) {
  const { x = 0, z = 0, width = 2.8, depth = 2.8, height = 2.1, roofHeight = 0.82, base = 0.28, ry = 0, materials: m, roofMat, text = null } = opts;
  const g = createGroup(parent, x, 0, z, ry);
  addBox(g, width + 0.7, base, depth + 0.7, m.stone, 0, base / 2, 0, { cast: false });
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addCylinder(g, 0.08, 0.095, height, m.woodRed, sx * width / 2, base + height / 2, sz * depth / 2, { radialSegments: 8 });
    }
  }
  for (const pz of [depth / 2 + 0.06, -depth / 2 - 0.06]) {
    addBox(g, width + 0.2, 0.15, 0.15, m.woodBeam, 0, base + height - 0.1, pz, {});
  }
  for (const px of [width / 2 + 0.06, -width / 2 - 0.06]) {
    addBox(g, 0.15, 0.15, depth + 0.2, m.woodBeam, px, base + height - 0.1, 0, {});
  }
  const roof = new THREE.Mesh(createCurvedRoofGeometry(width + 0.3, depth + 0.3, roofHeight, { overhang: 0.28 }), roofMat ?? m.roof);
  roof.position.y = base + height;
  roof.castShadow = true;
  roof.receiveShadow = true;
  g.add(roof);
  addCylinder(g, 0.03, 0.07, 0.35, m.gold, 0, base + height + roofHeight + 0.16, 0, { radialSegments: 6 });
  if (text) {
    addPlaque(g, text, { x: 0, y: base + height - 0.05, z: depth / 2 + 0.13, w: Math.min(1.8, width * 0.58), h: Math.min(0.9, width * 0.29) });
  }
  return g;
}

function buildFushu(parent, m, treeRequests) {
  const root = new THREE.Group();
  parent.add(root);
  addPaving(root, -55, -33.5, 28.4, 29.6, m);
  addEnclosure(root, {
    x1: -70, x2: -40, z1: -49, z2: -18, height: 1.05, thickness: 0.3,
    gate: { side: 'south', x: -55, width: 3.4 }, materials: m,
  });
  addHall(root, {
    x: -55, z: -18.0, width: 6.6, depth: 2.5, wallHeight: 1.55, baseHeight: 0.26,
    roofHeight: 1.04, materials: m, plaqueText: '庐州府', doors: true, columns: true, stairs: false,
  });
  addPaifang(root, {
    x: -55, z: -16.2, width: 6.2, height: 3.15, bays: 1, columns: 2,
    text: '江北上郡', materials: m,
  });
  addKiosk(root, { x: -55, z: -26.5, width: 2.1, depth: 2.1, height: 2.15, roofHeight: 0.75, materials: m });
  addHall(root, {
    x: -55, z: -23.3, width: 7.2, depth: 2.6, wallHeight: 1.65, baseHeight: 0.3,
    roofHeight: 1.1, materials: m, doors: true, stairs: true,
  });
  addHall(root, {
    x: -55, z: -31.2, width: 14.0, depth: 6.2, wallHeight: 2.25, baseHeight: 0.48,
    roofHeight: 1.6, overhang: 0.72, materials: m, doors: true, lanterns: true,
  });
  addHall(root, {
    x: -55, z: -38.6, width: 11.5, depth: 4.8, wallHeight: 2.0, baseHeight: 0.38,
    roofHeight: 1.35, materials: m, doors: true,
  });
  addHall(root, {
    x: -55, z: -45.5, width: 12.2, depth: 4.1, wallHeight: 1.8, baseHeight: 0.32,
    roofHeight: 1.18, materials: m, doors: true, stairs: false,
  });
  // six offices / wings along the courtyard
  for (const sx of [-1, 1]) {
    addHall(root, {
      x: -55 + sx * 12.1, z: -31.0, width: 17.0, depth: 2.6,
      wallHeight: 1.35, baseHeight: 0.25, roofHeight: 0.9, overhang: 0.35,
      materials: m, doors: false, stairs: false, ry: Math.PI / 2,
      wallMat: m.plasterCool,
    });
  }
  addStoneLion(root, -58.0, -16.5, 0, m);
  addStoneLion(root, -52.0, -16.5, 0, m);
  treeRequests.push(
    { x: -67.2, z: -45.5, kind: 'broad', scale: 1.0 },
    { x: -42.8, z: -45.2, kind: 'broad', scale: 0.9 },
    { x: -67.3, z: -21.0, kind: 'broad', scale: 0.85 },
    { x: -42.7, z: -21.0, kind: 'broad', scale: 0.9 },
  );
  mark(root, 'fushu');
  return root;
}

function buildFuxue(parent, m, treeRequests) {
  const root = new THREE.Group();
  parent.add(root);
  addPaving(root, -20, -35.1, 23.8, 31.2, m);
  addEnclosure(root, {
    x1: -33, x2: -7, z1: -52, z2: -18, height: 1.06, thickness: 0.3,
    gate: { side: 'south', x: -20, width: 8.4 }, materials: m,
  });
  addPaifang(root, {
    x: -20, z: -19.2, width: 8.0, height: 3.35, bays: 3, columns: 4,
    text: '棂星门', materials: m,
  });
  // semicircular 泮池, round side toward the south
  const cx = -20, cz = -24.0, rx = 3.15, rz = 2.8;
  const pondPts = [];
  for (let i = 0; i <= 28; i++) {
    const a = Math.PI + (i / 28) * Math.PI; // lower half, bulging south in plan
    pondPts.push({ x: cx + Math.cos(a) * rx, z: cz + Math.sin(a) * rz });
  }
  const pondShape = shapeFromPlan(pondPts);
  const rimShape = shapeFromPlan(pondPts.map((p) => ({ x: cx + (p.x - cx) * 1.12, z: cz + (p.z - cz) * 1.12 })));
  const rim = new THREE.Mesh(createFlatShapeGeometry(rimShape, 0.08, 1 / 8), m.stoneDark);
  rim.receiveShadow = true;
  root.add(rim);
  const pond = new THREE.Mesh(createFlatShapeGeometry(pondShape, 0.115, 1 / 8), m.waterSite);
  pond.receiveShadow = true;
  root.add(pond);
  // a small bridge over the fish pond on the central axis
  addBox(root, 1.15, 0.11, 4.0, m.stoneLight, cx, 0.18, -25.4, { cast: false });
  for (const sx of [-1, 1]) {
    for (const zz of [-26.8, -24.1]) {
      addBox(root, 0.08, 0.34, 0.08, m.stoneLight, cx + sx * 0.56, 0.35, zz, { cast: false });
    }
    addBox(root, 0.06, 0.07, 3.7, m.stoneLight, cx + sx * 0.56, 0.5, -25.4, { cast: false });
  }
  addHall(root, {
    x: -20, z: -28.5, width: 9.4, depth: 2.9, wallHeight: 1.65, baseHeight: 0.32,
    roofHeight: 1.15, materials: m, doors: true, stairs: true,
  });
  addHall(root, {
    x: -20, z: -35.4, width: 14.0, depth: 6.2, wallHeight: 2.55, baseHeight: 0.58,
    roofHeight: 1.95, overhang: 0.8, materials: m, plaqueText: '先师庙', lanterns: true,
  });
  addHall(root, {
    x: -20, z: -42.5, width: 10.5, depth: 4.8, wallHeight: 2.02, baseHeight: 0.4,
    roofHeight: 1.35, materials: m, doors: true,
  });
  addTower(root, {
    x: -20, z: -48.0, width: 8.4, depth: 4.4, stories: 2, storyHeight: 1.25, roofHeight: 0.94,
    materials: m, baseSlab: true, baseMat: m.stone, plaqueText: '尊经阁', doors: false, stairs: false,
    galleryFirst: false,
  });
  // side corridors 东西庑
  for (const sx of [-1, 1]) {
    addHall(root, {
      x: -20 + sx * 10.4, z: -35.2, width: 15.0, depth: 2.45,
      wallHeight: 1.28, baseHeight: 0.22, roofHeight: 0.82, overhang: 0.32,
      materials: m, doors: false, stairs: false, ry: Math.PI / 2, wallMat: m.plasterCool,
    });
  }
  addStoneLion(root, -23.2, -17.0, 0, m);
  addStoneLion(root, -16.8, -17.0, 0, m);
  treeRequests.push(
    { x: -30.7, z: -20.4, kind: 'pine', scale: 1.0 },
    { x: -9.3, z: -20.4, kind: 'pine', scale: 1.0 },
    { x: -30.8, z: -50.2, kind: 'broad', scale: 0.9 },
    { x: -9.2, z: -50.1, kind: 'broad', scale: 0.9 },
    { x: -30.7, z: -42.0, kind: 'broad', scale: 0.8 },
  );
  mark(root, 'fuxue');
  return root;
}

function buildChenghuang(parent, m, treeRequests) {
  const root = new THREE.Group();
  parent.add(root);
  addPaving(root, -42, -74.5, 16.5, 20.5, m);
  addEnclosure(root, {
    x1: -51, x2: -33, z1: -85, z2: -64, height: 1.02, thickness: 0.3,
    gate: { side: 'south', x: -42, width: 3.0 }, materials: m,
  });
  addHall(root, {
    x: -42, z: -65.0, width: 6.3, depth: 2.5, wallHeight: 1.55, baseHeight: 0.26,
    roofHeight: 1.04, materials: m, plaqueText: '城隍庙', doors: true, stairs: false,
  });
  addHall(root, {
    x: -42, z: -72.5, width: 10.0, depth: 5.4, wallHeight: 2.2, baseHeight: 0.48,
    roofHeight: 1.52, overhang: 0.7, materials: m, plaqueText: '城隍殿', lanterns: true,
  });
  addTower(root, {
    x: -42, z: -80.6, width: 6.0, depth: 4.3, stories: 2, storyHeight: 1.18, roofHeight: 0.9,
    materials: m, baseSlab: true, baseMat: m.stone, plaqueText: '思惠楼', doors: false, stairs: false,
    galleryFirst: false,
  });
  treeRequests.push(
    { x: -49.3, z: -67.0, kind: 'broad', scale: 0.95 },
    { x: -34.7, z: -67.2, kind: 'broad', scale: 0.9 },
    { x: -49.5, z: -77.4, kind: 'pine', scale: 0.85 },
  );
  mark(root, 'chenghuangmiao');
  return root;
}

function buildXianshu(parent, m, treeRequests) {
  const root = new THREE.Group();
  parent.add(root);
  addPaving(root, -84, -32.5, 19.3, 27.0, m);
  addEnclosure(root, {
    x1: -94, x2: -74, z1: -47, z2: -18, height: 0.98, thickness: 0.28,
    gate: { side: 'south', x: -84, width: 2.7 }, materials: m,
  });
  addHall(root, {
    x: -84, z: -19.0, width: 5.6, depth: 2.3, wallHeight: 1.48, baseHeight: 0.25,
    roofHeight: 0.98, materials: m, plaqueText: '合肥县', doors: true, stairs: false,
  });
  addHall(root, {
    x: -84, z: -27.0, width: 10.0, depth: 5.0, wallHeight: 2.02, baseHeight: 0.42,
    roofHeight: 1.4, materials: m, doors: true,
  });
  addHall(root, {
    x: -84, z: -37.0, width: 8.6, depth: 4.1, wallHeight: 1.8, baseHeight: 0.34,
    roofHeight: 1.2, materials: m, doors: true, stairs: false,
  });
  treeRequests.push(
    { x: -92.0, z: -21.0, kind: 'broad', scale: 0.85 },
    { x: -76.1, z: -21.0, kind: 'broad', scale: 0.85 },
    { x: -92.2, z: -43.8, kind: 'pine', scale: 0.8 },
  );
  mark(root, 'xianshu');
  return root;
}

function buildWeiOffice(parent, m, treeRequests, plazaGroup) {
  const root = new THREE.Group();
  root.position.set(-49.7, 0, -31.5);
  parent.add(root);
  // 万历《庐州府治之图》把庐州卫列在西北官署带中：庐州府东、府学西。
  // 院落按图收紧，避免与府署、府学相叠；厅舍的宏大规模只在卡片中说明。
  addPaving(root, 0, 0, 6.8, 16.8, m);
  addEnclosure(root, {
    x1: -3.4, x2: 3.4, z1: -8.4, z2: 8.4, height: 0.94, thickness: 0.26,
    gate: { side: 'south', x: 0, width: 1.9 }, materials: m,
  });
  addHall(root, {
    x: 0, z: -4.25, width: 4.8, depth: 3.1, wallHeight: 2.0, baseHeight: 0.38,
    roofHeight: 1.28, overhang: 0.42, materials: m, plaqueText: '庐州卫',
    doors: true, columns: true, lanterns: true,
  });
  addHall(root, {
    x: 0, z: 1.6, width: 3.6, depth: 2.0, wallHeight: 1.35, baseHeight: 0.24,
    roofHeight: 0.9, materials: m, doors: true, stairs: false, columns: true,
  });
  addHall(root, {
    x: 0, z: -7.0, width: 4.2, depth: 1.75, wallHeight: 1.45, baseHeight: 0.26,
    roofHeight: 0.95, overhang: 0.3, materials: m, doors: false, stairs: false,
  });
  addFlagpole(root, { x: -2.7, z: 6.8, height: 3.1, text: '卫', color: '#3d5b58', materials: m });
  addFlagpole(root, { x: 2.7, z: 6.8, height: 3.1, text: '卫', color: '#3d5b58', materials: m });
  treeRequests.push({ x: -2.7, z: 4.2, kind: 'broad', scale: 0.62 });
  mark(root, 'lvzhouwei');

  // drill ground
  const ground = new THREE.Group();
  plazaGroup.add(ground);
  addBox(ground, 27.2, 0.045, 11.8, m.earth, -24, 0.03, 19, { cast: false });
  addHall(ground, {
    x: -24, z: 22.4, width: 7.4, depth: 3.2, wallHeight: 1.55, baseHeight: 0.3,
    roofHeight: 1.0, materials: m, doors: true, stairs: true, columns: true,
  });
  const targetMats = [
    new THREE.MeshStandardMaterial({ color: 0xb73f30, roughness: 0.8 }),
    new THREE.MeshStandardMaterial({ color: 0xdfcda0, roughness: 0.85 }),
    new THREE.MeshStandardMaterial({ color: 0x3f6a62, roughness: 0.85 }),
  ];
  for (let i = -1; i <= 1; i++) {
    const tx = -24 + i * 4.2;
    const tz = 15.6;
    addBox(ground, 0.1, 1.25, 0.1, m.woodDark, tx, 0.62, tz, { cast: false });
    for (let k = 0; k < 3; k++) {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.42 - k * 0.12, 0.42 - k * 0.12, 0.045, 18), targetMats[k]);
      disc.rotation.x = Math.PI / 2;
      disc.position.set(tx, 1.36, tz - 0.055 - k * 0.005);
      disc.castShadow = true;
      ground.add(disc);
    }
  }
  for (const sx of [-1, 1]) {
    addFlagpole(ground, { x: -24 + sx * 12.0, z: 23.6, height: 3.4, text: '武', color: '#3d5b58', materials: m });
  }
  // 清《合肥县傅郭城图》在拱辰桥西南标有"教场"，移置于城西北
  ground.position.set(8, 0, -99);
  mark(ground, 'jiaochang');
  return root;
}

function buildChayuan(parent, m) {
  const root = new THREE.Group();
  root.position.set(-15.95, 0, -31.95);
  parent.add(root);
  addPaving(root, 0, 0, 16.5, 21.3, m);
  // 万历府治图在府学东并列“西察院、公馆、东察院”三题；以三座窄院合为一组示意。
  const courts = [
    { x: -5.5, plaque: '西察院' },
    { x: 0, plaque: '公馆' },
    { x: 5.5, plaque: '东察院' },
  ];
  for (const court of courts) {
    const dx = court.x;
    addPaving(root, dx, 0, 4.8, 20.8, m);
    addEnclosure(root, {
      x1: dx - 2.4, x2: dx + 2.4, z1: -10.4, z2: 10.4,
      height: 0.9, thickness: 0.23, gate: { side: 'south', x: dx, width: 1.2 }, materials: m,
    });
    addHall(root, {
      x: dx, z: 7.5, width: 3.4, depth: 1.7, wallHeight: 1.2, baseHeight: 0.22,
      roofHeight: 0.75, overhang: 0.3, materials: m, plaqueText: court.plaque,
      doors: true, stairs: false, columns: true,
    });
    addHall(root, {
      x: dx, z: -0.8, width: 4.0, depth: 2.2, wallHeight: 1.7, baseHeight: 0.32,
      roofHeight: 1.0, overhang: 0.32, materials: m, doors: true, stairs: false, columns: true,
    });
    addHall(root, {
      x: dx, z: -7.3, width: 3.6, depth: 1.8, wallHeight: 1.25, baseHeight: 0.24,
      roofHeight: 0.8, overhang: 0.26, materials: m, doors: false, stairs: false,
    });
  }
  mark(root, 'chayuan');
  return root;
}

function buildXianxue(parent, m, treeRequests) {
  const root = new THREE.Group();
  root.position.set(22.6, 0, -4.0);
  parent.add(root);
  addPaving(root, 0, 0, 13.0, 14.4, m);
  addEnclosure(root, {
    x1: -6.2, x2: 6.2, z1: -7.0, z2: 7.0, height: 1.0, thickness: 0.26,
    gate: { side: 'south', x: 0, width: 2.6 }, materials: m,
  });
  addPaifang(root, {
    x: 0, z: 5.65, width: 4.8, height: 2.75, bays: 3, columns: 4,
    text: '棂星门', materials: m,
  });
  // 小泮池：半月形，圆侧朝北，与府学文庙的泮池同制而缩小。
  const cx = 0, cz = 4.0, rx = 2.05, rz = 1.55;
  const pondPts = [];
  for (let i = 0; i <= 24; i++) {
    const a = Math.PI + (i / 24) * Math.PI;
    pondPts.push({ x: cx + Math.cos(a) * rx, z: cz + Math.sin(a) * rz });
  }
  const pondShape = shapeFromPlan(pondPts);
  const rimShape = shapeFromPlan(pondPts.map((p) => ({ x: cx + (p.x - cx) * 1.12, z: cz + (p.z - cz) * 1.12 })));
  const rim = new THREE.Mesh(createFlatShapeGeometry(rimShape, 0.08, 1 / 8), m.stoneDark);
  rim.receiveShadow = true;
  root.add(rim);
  const pond = new THREE.Mesh(createFlatShapeGeometry(pondShape, 0.115, 1 / 8), m.waterSite);
  pond.receiveShadow = true;
  root.add(pond);
  addBox(root, 0.9, 0.1, 2.6, m.stoneLight, cx, 0.18, 3.7, { cast: false });
  addHall(root, {
    x: 0, z: 1.1, width: 4.6, depth: 2.0, wallHeight: 1.35, baseHeight: 0.24,
    roofHeight: 0.9, materials: m, plaqueText: '合肥县学', doors: true, stairs: true, columns: true,
  });
  addHall(root, {
    x: 0, z: -2.2, width: 7.4, depth: 2.8, wallHeight: 1.9, baseHeight: 0.4,
    roofHeight: 1.2, overhang: 0.55, materials: m, plaqueText: '明伦堂', lanterns: true,
  });
  addTower(root, {
    x: 0, z: -5.45, width: 5.0, depth: 2.7, stories: 2, storyHeight: 1.05, roofHeight: 0.82,
    materials: m, baseSlab: true, baseMat: m.stone, plaqueText: '尊经阁', doors: false, stairs: false,
    galleryFirst: false,
  });
  for (const sx of [-1, 1]) {
    addHall(root, {
      x: sx * 4.6, z: -1.9, width: 6.2, depth: 1.65, wallHeight: 1.0, baseHeight: 0.18,
      roofHeight: 0.65, overhang: 0.24, materials: m, doors: false, stairs: false,
      ry: Math.PI / 2, wallMat: m.plasterCool,
    });
  }
  addStoneLion(root, -1.75, 6.45, 0, m);
  addStoneLion(root, 1.75, 6.45, 0, m);
  treeRequests.push(
    { x: 22.6 - 5.2, z: -4.0 + 3.25, kind: 'pine', scale: 0.72 },
    { x: 22.6 + 5.2, z: -4.0 + 3.25, kind: 'pine', scale: 0.72 },
  );
  mark(root, 'xianxue');
  return root;
}

function buildZhenhuailou(parent, m, treeRequests) {
  const root = new THREE.Group();
  parent.add(root);
  const g = createGroup(root, 15, 0, -20.0, 0);
  const W = 14.0, H = 2.35, D = 8.4;
  const archW = 3.5, spring = 1.28;
  const baseGeometry = createArchBaseGeometry(W, H, D, archW, spring);
  const base = new THREE.Mesh(baseGeometry, m.brickGate);
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);
  addBox(g, W + 0.5, 0.18, D + 0.5, m.stoneDark, 0, 0.09, 0, { cast: false });
  addBox(g, W + 0.26, 0.16, D + 0.26, m.stoneLight, 0, H + 0.08, 0, { cast: false });
  const r = archW / 2;
  for (const sz of [-1, 1]) {
    const zz = sz * (D / 2 + 0.025);
    const arc = new THREE.Mesh(new THREE.TorusGeometry(r, 0.08, 5, 22, Math.PI), m.stoneLight);
    arc.position.set(0, spring, zz);
    arc.rotation.y = sz === 1 ? 0 : Math.PI;
    arc.castShadow = true;
    g.add(arc);
    for (const sx of [-1, 1]) {
      addBox(g, 0.17, spring, 0.2, m.stoneLight, sx * r, spring / 2, zz, { cast: false });
    }
  }
  addBox(g, archW + 0.35, 0.11, D + 0.12, m.stoneDark, 0, 0.06, 0, { cast: false });
  addTower(g, {
    x: 0, z: 0, baseY: H, width: 10.4, depth: 5.3, stories: 3,
    storyHeight: 1.3, roofHeight: 1.22, materials: m, wallMat: m.plasterWarm,
    roofMat: m.roof, baseMat: m.stone, plaqueText: '镇淮楼', doors: false,
    stairs: false, lanterns: true,
  });
  treeRequests.push(
    { x: 4.2, z: -28.8, kind: 'broad', scale: 0.85 },
    { x: 25.8, z: -29.0, kind: 'broad', scale: 0.8 },
  );
  mark(root, 'zhenhuailou');
  return root;
}

function buildSipailou(parent, m, treeRequests) {
  const root = new THREE.Group();
  parent.add(root);
  const g = createGroup(root, 15, 0, 30, 0);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addBox(g, 0.86, 1.36, 0.86, m.stoneDark, sx * 1.66, 0.68, sz * 1.66, { cast: true });
      addBox(g, 0.94, 0.12, 0.94, m.stoneLight, sx * 1.66, 1.42, sz * 1.66, { cast: false });
    }
  }
  for (const sz of [-1, 1]) {
    addBox(g, 4.1, 0.2, 0.76, m.stoneLight, 0, 1.5, sz * 1.66, { cast: false });
  }
  for (const sx of [-1, 1]) {
    addBox(g, 0.76, 0.2, 4.1, m.stoneLight, sx * 1.66, 1.5, 0, { cast: false });
  }
  addBox(g, 4.36, 0.2, 4.36, m.stoneLight, 0, 1.7, 0, { cast: false });
  addTower(g, {
    x: 0, z: 0, baseY: 1.8, width: 4.0, depth: 4.0, stories: 2,
    storyHeight: 1.05, roofHeight: 0.92, materials: m, wallMat: m.plasterCool,
    roofMat: m.roof, baseMat: m.stone, plaqueText: '四牌楼', doors: false,
    stairs: false, galleryFirst: false,
  });
  treeRequests.push(
    { x: 8.5, z: 38.5, kind: 'broad', scale: 0.8 },
  );
  mark(root, 'sipailou');
  return root;
}

function buildMarket(parent, m) {
  const root = new THREE.Group();
  parent.add(root);
  const rand = (() => {
    let s = 202603;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  })();
  const cloths = [m.cloth, m.clothOchre, m.clothBlue, m.clothCream];
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 8; i++) {
      const x = 6.0 + i * 2.42 + (row === 1 ? 0.6 : 0);
      const z = row === 0 ? -50.6 : -45.4;
      const g = createGroup(root, x, 0, z, (rand() - 0.5) * 0.15);
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          addCylinder(g, 0.035, 0.05, 0.85, m.woodDark, sx * 0.48, 0.425, sz * 0.32, { radialSegments: 5 });
        }
      }
      addBox(g, 1.04, 0.1, 0.72, m.woodBeam, 0, 0.5, 0, { cast: true });
      const canopy = new THREE.Mesh(createGableRoofGeometry(1.15, 0.88, 0.2, 0.06), cloths[(i + row) % cloths.length]);
      canopy.position.set(0, 0.84, 0);
      canopy.castShadow = true;
      g.add(canopy);
      for (let k = 0; k < 3; k++) {
        const colors = [0xb66a45, 0x6f8c56, 0xc3a154, 0x8d5f45, 0x516b72];
        const mat = new THREE.MeshStandardMaterial({ color: colors[Math.floor(rand() * colors.length)], roughness: 0.9 });
        addBox(g, 0.16 + rand() * 0.12, 0.1 + rand() * 0.08, 0.18, mat, -0.3 + rand() * 0.6, 0.59 + rand() * 0.05, -0.15 + rand() * 0.3, { cast: false });
      }
    }
  }
  addBanner(root, '酒', { x: 4.7, y: 2.3, z: -54.9, w: 0.65, h: 0.98, color: '#7f2e26' });
  addBanner(root, '茶', { x: 25.2, y: 2.3, z: -54.9, w: 0.65, h: 0.98, color: '#315d61' });
  mark(root, 'shizi');
  return root;
}

function buildMingjiao(parent, m, treeRequests) {
  const root = new THREE.Group();
  // 给城东北的逍遥津留出水域与北岸空间；明教寺整体向南微移
  root.position.z = 2.4;
  parent.add(root);
  addPaving(root, 56, -69.8, 22.8, 19.2, m);
  addEnclosure(root, {
    x1: 44.5, x2: 67.5, z1: -79.5, z2: -60.5, height: 1.02, thickness: 0.3,
    gate: { side: 'south', x: 56, width: 3.4 }, materials: m,
  });
  addHall(root, {
    x: 56, z: -61.8, width: 7.0, depth: 2.8, wallHeight: 1.62, baseHeight: 0.28,
    roofHeight: 1.1, materials: m, plaqueText: '明教寺', doors: true, stairs: true,
  });
  addHall(root, {
    x: 56, z: -67.3, width: 8.0, depth: 3.0, wallHeight: 1.68, baseHeight: 0.32,
    roofHeight: 1.1, materials: m, doors: true, stairs: true,
  });
  // 教弩台 platform
  addBox(root, 16.2, 1.15, 8.0, m.brickGate, 56, 0.575, -73.8, { cast: true });
  addBox(root, 16.4, 0.12, 8.2, m.stoneLight, 56, 1.2, -73.8, { cast: false });
  addStairFlight(root, 56, -69.8, 3.2, 1.2, 1.5, 4, m.stoneLight, 1);
  // low stone railing around the platform
  for (const sx of [-1, 1]) {
    addBox(root, 0.16, 0.5, 8.0, m.stone, 56 + sx * 8.0, 1.49, -73.8, { cast: false });
  }
  addBox(root, 16.2, 0.5, 0.16, m.stone, 56, 1.49, -77.8, { cast: false });
  const top = createGroup(root, 0, 1.21, 0, 0);
  addHall(top, {
    x: 56, z: -73.8, width: 11.0, depth: 5.5, wallHeight: 2.2, baseHeight: 0.22,
    roofHeight: 1.62, overhang: 0.75, materials: m, plaqueText: '大雄宝殿', doors: true,
    stairs: false, lanterns: true,
  });
  treeRequests.push(
    { x: 46.9, z: -62.4, kind: 'pine', scale: 1.08 },
    { x: 65.1, z: -62.4, kind: 'pine', scale: 1.08 },
    { x: 46.7, z: -74.2, kind: 'pine', scale: 0.95 },
    { x: 65.3, z: -74.2, kind: 'pine', scale: 0.95 },
    { x: 52.0, z: -56.4, kind: 'broad', scale: 0.85 },
  );
  mark(root, 'mingjiao');
  return root;
}

function buildBaogongci(parent, m, treeRequests, lakeInfo) {
  const y0 = lakeInfo.islands.baogong.y;
  const [cx, cz] = lakeInfo.islands.baogong.center;
  const root = new THREE.Group();
  root.position.y = y0;
  parent.add(root);
  addPaving(root, cx, cz + 0.2, 13.0, 8.0, m);
  addEnclosure(root, {
    x1: cx - 6.2, x2: cx + 6.2, z1: cz - 3.6, z2: cz + 4.0, height: 0.86, thickness: 0.24,
    gate: { side: 'south', x: cx, width: 2.6 }, materials: m,
  });
  addHall(root, {
    x: cx, z: cz + 2.4, width: 5.2, depth: 2.1, wallHeight: 1.28, baseHeight: 0.22,
    roofHeight: 0.86, materials: m, plaqueText: '包公书院', doors: true, stairs: false,
  });
  addHall(root, {
    x: cx, z: cz - 0.5, width: 8.6, depth: 4.2, wallHeight: 1.88, baseHeight: 0.36,
    roofHeight: 1.28, materials: m, plaqueText: '庐阳正气', doors: true, lanterns: true,
  });
  treeRequests.push(
    { x: cx - 5.5, z: cz - 2.5, kind: 'willow', scale: 0.95, y: y0 + 0.02 },
    { x: cx + 5.7, z: cz - 2.7, kind: 'willow', scale: 0.9, y: y0 + 0.02 },
    { x: cx - 5.1, z: cz + 3.1, kind: 'willow', scale: 0.85, y: y0 + 0.02 },
    { x: cx + 5.4, z: cz + 3.0, kind: 'willow', scale: 0.9, y: y0 + 0.02 },
  );
  // bridge from the island's south gate to the southern bank
  addArchBridge(parent, {
    x: cx, z: cz + 7.3, y: 0.06, span: 6.4, width: 1.5, rise: 0.58, arches: 1,
    materials: m, mat: m.stoneLight,
  });
  mark(root, 'baogongci');
  return root;
}

function buildXiaoyaojin(parent, m, treeRequests, lakeInfo) {
  const island = lakeInfo.islands.xiaoyao;
  const y0 = island.y;
  const [cx, cz] = island.center;
  const root = new THREE.Group();
  root.position.y = y0;
  parent.add(root);
  addBox(root, 6.4, 0.16, 3.6, m.courtyard, cx, 0.08, cz, { cast: false });
  addKiosk(root, {
    x: cx, z: cz, width: 3.0, depth: 2.6, height: 2.0, roofHeight: 0.84,
    base: 0.27, materials: m, text: '逍遥津',
  });
  // a low dry-stone edging around the island pavilion
  for (const sx of [-1, 1]) {
    addBox(root, 0.16, 0.3, 3.0, m.stone, cx + sx * 3.1, 0.15, cz, { cast: false });
  }
  treeRequests.push(
    { x: cx - 3.1, z: cz + 1.4, kind: 'willow', scale: 0.82, y: y0 + 0.02 },
    { x: cx + 3.2, z: cz - 1.2, kind: 'willow', scale: 0.78, y: y0 + 0.02 },
    { x: cx - 1.9, z: cz - 1.5, kind: 'willow', scale: 0.72, y: y0 + 0.02 },
    { x: cx + 1.7, z: cz + 1.5, kind: 'broad', scale: 0.78, y: y0 + 0.02 },
  );
  addWoodBridge(parent, {
    x: cx, z: cz + 3.7, y: 0.06, span: 3.4, width: 1.35, rise: 0.2, materials: m,
  });
  mark(root, 'xiaoyaojin');
  return root;
}

function buildHamlets() {
  // returned as positions for settlement.js
  return [
    { x: -170, z: 108, count: 11, seed: 31, scale: 1.0 },
    { x: 154, z: 102, count: 10, seed: 32, scale: 0.95 },
    { x: -146, z: -122, count: 10, seed: 33, scale: 0.95 },
    { x: 56, z: 146, count: 9, seed: 34, scale: 0.9 },
    { x: -196, z: 22, count: 7, seed: 35, scale: 0.85 },
  ];
}

export function buildSites({ sitesGroup, housesGroup, lakeInfo, materials: m }) {
  const treeRequests = [];
  const roots = {};
  // 万历图校正：把旧版中占地较宽的府署、县署、府学收拢成官署带，
  // 并同步搬运各院已登记的树位；y 不变。roots 仍是带 hotspotId 的顶层组。
  const placeScaled = (root, start, oldCx, oldCz, newCx, newCz, sx, sz) => {
    for (let i = start; i < treeRequests.length; i++) {
      const t = treeRequests[i];
      t.x = newCx + sx * (t.x - oldCx);
      t.z = newCz + sz * (t.z - oldCz);
    }
    root.scale.set(sx, 1, sz);
    root.position.x = newCx - sx * oldCx;
    root.position.z = newCz - sz * oldCz;
    return root;
  };
  const w = buildWeiOffice(sitesGroup, m, treeRequests, sitesGroup);
  roots.lvzhouwei = w;
  let start = treeRequests.length;
  roots.fushu = placeScaled(buildFushu(sitesGroup, m, treeRequests), start, -55, -33.5, -65.5, -33.5, 0.8, 0.88);
  start = treeRequests.length;
  roots.fuxue = placeScaled(buildFuxue(sitesGroup, m, treeRequests), start, -20, -35.0, -35.5, -33.5, 0.8, 0.87);
  roots.chayuan = buildChayuan(sitesGroup, m);
  buildChenghuang(sitesGroup, m, treeRequests);
  start = treeRequests.length;
  roots.xianshu = placeScaled(buildXianshu(sitesGroup, m, treeRequests), start, -84, -32.5, -89, -32.5, 0.78, 0.9);
  roots.xianxue = buildXianxue(sitesGroup, m, treeRequests);
  buildZhenhuailou(sitesGroup, m, treeRequests);
  buildSipailou(sitesGroup, m, treeRequests);
  buildMarket(housesGroup, m);
  buildMingjiao(sitesGroup, m, treeRequests);
  buildBaogongci(sitesGroup, m, treeRequests, lakeInfo);
  buildXiaoyaojin(sitesGroup, m, treeRequests, lakeInfo);
  // 2026-12-19 清晰校读版后续：补建寺观、祠祀、仓廪、公廨与城外坛祠。
  Object.assign(roots, buildRecentSites(sitesGroup, m, treeRequests));
  const hamlets = buildHamlets();
  return { treeRequests, roots, hamlets };
}
