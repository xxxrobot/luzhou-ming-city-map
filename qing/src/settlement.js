import * as THREE from 'three';
import {
  mulberry32, pointInPolygon, distanceToPolygonEdge, distanceToPolyline, createGableRoofGeometry,
  samplePolyline, TAU,
} from './geometry.js';
import {
  CITY_RING, ROADS, EXTERNAL_ROADS, SITE_AREAS, WATERWAYS, LAKES, MOAT, WORLD,
} from './layout.js';
import { computeCityFrames } from './fortifications.js';
import { addBox, addCylinder, createGroup } from './architecture.js';

const ALL_LAKES = [LAKES.xiaoyao, LAKES.jindouwei, LAKES.baogong, LAKES.fangshengchi];
// 南淝河在环内借北、东护城河而过；城外只剩上游入濠和下游出濠两段。
const FEISHUI_REACHES = [WATERWAYS.feishuiUpstream, WATERWAYS.feishuiDownstream];
// WATERWAYS 存的是 [x,z] 数组，而 geometry.distanceToPolyline 面向 {x,z} 点对象；
// 这里用数组版本量取平面水线，避免城外民居、树木、草垛误生到新河道中。
function distanceToPlanLine(x, z, points) {
  let min = Infinity;
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, az] = points[i];
    const [bx, bz] = points[i + 1];
    const vx = bx - ax;
    const vz = bz - az;
    const len2 = vx * vx + vz * vz;
    const t = len2 > 0 ? Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / len2)) : 0;
    const d = Math.hypot(x - (ax + vx * t), z - (az + vz * t));
    if (d < min) min = d;
  }
  return min;
}
const nearFeishui = (x, z, distance) => FEISHUI_REACHES.some((reach) => distanceToPlanLine(x, z, reach) < distance);

class SpatialHash {
  constructor(cell) {
    this.cell = cell;
    this.map = new Map();
  }
  key(cx, cz) {
    return `${cx}:${cz}`;
  }
  add(x, z, item = true) {
    const cx = Math.floor(x / this.cell);
    const cz = Math.floor(z / this.cell);
    const k = this.key(cx, cz);
    if (!this.map.has(k)) this.map.set(k, []);
    this.map.get(k).push({ x, z, item });
  }
  near(x, z, radius) {
    const r = Math.ceil(radius / this.cell);
    const cx = Math.floor(x / this.cell);
    const cz = Math.floor(z / this.cell);
    const out = [];
    for (let ix = cx - r; ix <= cx + r; ix++) {
      for (let iz = cz - r; iz <= cz + r; iz++) {
        const arr = this.map.get(this.key(ix, iz));
        if (arr) out.push(...arr);
      }
    }
    return out;
  }
}

function insideCity(x, z, margin = 2.4) {
  if (!pointInPolygon(x, z, CITY_RING)) return false;
  return distanceToPolygonEdge(x, z, CITY_RING) > margin;
}

function inSite(x, z, margin = 0.85) {
  for (const a of SITE_AREAS) {
    if (x > a.x1 - margin && x < a.x2 + margin && z > a.z1 - margin && z < a.z2 + margin) return true;
  }
  return false;
}

function nearRoad(x, z, extra = 0.7) {
  for (const road of ROADS) {
    if (distanceToPolyline(x, z, road.points) < road.width / 2 + extra) return true;
  }
  return false;
}

function nearExternalRoad(x, z, extra = 2.8) {
  for (const road of EXTERNAL_ROADS) {
    if (distanceToPolyline(x, z, road.points) < road.width / 2 + extra) return true;
  }
  return false;
}

function insideRoundedWorld(x, z, margin = 8, world = WORLD.terrain) {
  const hw = (world.maxX - world.minX) / 2 - margin;
  const hh = (world.maxZ - world.minZ) / 2 - margin;
  const r = world.radius - margin;
  const ax = Math.abs(x);
  const az = Math.abs(z);
  if (ax > hw || az > hh) return false;
  if (ax > hw - r && az > hh - r) {
    return Math.hypot(ax - (hw - r), az - (hh - r)) <= r;
  }
  return true;
}

function inEllipse(x, z, center, radii, factor = 1) {
  const dx = (x - center[0]) / (radii[0] * factor);
  const dz = (z - center[1]) / (radii[1] * factor);
  return dx * dx + dz * dz < 1;
}

function choose(list, r) {
  return list[Math.floor(r * list.length) % list.length];
}

function makeHouseArrays(houses, rng, roofMat, bodyMat) {
  const bodyGeo = new THREE.BoxGeometry(1, 1, 1);
  const roofGeo = createGableRoofGeometry(1, 1, 0.55, 0.13);
  const bodyMesh = new THREE.InstancedMesh(bodyGeo, bodyMat, houses.length);
  const roofMesh = new THREE.InstancedMesh(roofGeo, roofMat, houses.length);
  const matrix = new THREE.Matrix4();
  const quat = new THREE.Quaternion();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3();
  const color = new THREE.Color();
  const up = new THREE.Vector3(0, 1, 0);

  houses.forEach((h, i) => {
    const rot = h.rot ?? 0;
    quat.setFromAxisAngle(up, rot);
    // body
    const bodyH = h.bodyH;
    const w = h.w;
    const d = h.d;
    pos.set(h.x, bodyH / 2 + (h.y ?? 0), h.z);
    scl.set(w * 0.88, bodyH, d * 0.84);
    matrix.compose(pos, quat, scl);
    bodyMesh.setMatrixAt(i, matrix);
    color.setRGB(h.wallColor[0], h.wallColor[1], h.wallColor[2], THREE.SRGBColorSpace);
    bodyMesh.setColorAt(i, color);
    // roof
    pos.set(h.x, bodyH + (h.y ?? 0), h.z);
    scl.set(w, h.roofH / 0.55, d);
    matrix.compose(pos, quat, scl);
    roofMesh.setMatrixAt(i, matrix);
    color.setRGB(h.roofColor[0], h.roofColor[1], h.roofColor[2], THREE.SRGBColorSpace);
    roofMesh.setColorAt(i, color);
  });
  bodyMesh.instanceMatrix.needsUpdate = true;
  roofMesh.instanceMatrix.needsUpdate = true;
  if (bodyMesh.instanceColor) bodyMesh.instanceColor.needsUpdate = true;
  if (roofMesh.instanceColor) roofMesh.instanceColor.needsUpdate = true;
  bodyMesh.castShadow = true;
  roofMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  roofMesh.receiveShadow = true;
  void rng;
  return { bodyMesh, roofMesh };
}

function generateTownHouses(rng) {
  const walls = [
    [0.82, 0.78, 0.68], [0.88, 0.84, 0.74], [0.78, 0.74, 0.64],
    [0.9, 0.86, 0.77], [0.76, 0.72, 0.63],
  ];
  const roofs = [
    [0.92, 0.94, 0.93], [0.87, 0.9, 0.9], [0.96, 0.96, 0.91],
    [0.84, 0.87, 0.87], [0.99, 0.96, 0.88], [0.89, 0.91, 0.86],
  ];
  const houses = [];
  const stepX = 2.95;
  const stepZ = 2.42;
  for (let gz = -94; gz <= 92; gz += stepZ) {
    for (let gx = -108; gx <= 108; gx += stepX) {
      const x = gx + (rng() - 0.5) * 1.0;
      const z = gz + (rng() - 0.5) * 0.95;
      if (rng() < 0.24) continue;
      if (!insideCity(x, z, 2.35)) continue;
      if (nearRoad(x, z, 0.62)) continue;
      if (inSite(x, z, 0.7)) continue;
      if (ALL_LAKES.some((lake) => inEllipse(x, z, lake.center, lake.radii, 1.16))) continue;
      const waterDist = distanceToPolyline(x, z, WATERWAYS.jindou);
      if (waterDist < WATERWAYS.jindouWidth / 2 + 1.05) continue;
      if (distanceToPolyline(x, z, WATERWAYS.jiuqu) < WATERWAYS.jiuquWidth / 2 + 1.0) continue;
      if (rng() < 0.1) continue;
      const rot = rng() < 0.52 ? 0 : Math.PI / 2;
      const w = 1.38 + rng() * 0.86;
      const d = 0.94 + rng() * 0.58;
      const tall = rng() < 0.055;
      const bodyH = 0.7 + rng() * 0.34 + (tall ? 0.36 : 0);
      const roofH = 0.46 + rng() * 0.21;
      houses.push({
        x, z, w, d, rot, bodyH, roofH,
        wallColor: choose(walls, rng()), roofColor: choose(roofs, rng()),
        y: 0.02,
      });
    }
  }
  return houses;
}

function generateHamlets(hamlets, rng, houseHash) {
  const houses = [];
  const walls = [[0.8, 0.74, 0.61], [0.86, 0.8, 0.68], [0.74, 0.69, 0.57]];
  const roofs = [[0.93, 0.83, 0.62], [0.89, 0.79, 0.57], [0.97, 0.86, 0.65]];
  for (const hamlet of hamlets) {
    let made = 0;
    let tries = 0;
    while (made < hamlet.count && tries++ < hamlet.count * 18) {
      const a = rng() * TAU;
      const r = Math.sqrt(rng()) * 13.5;
      const x = hamlet.x + Math.cos(a) * r;
      const z = hamlet.z + Math.sin(a) * r * 0.72;
      if (!insideRoundedWorld(x, z, 12)) continue;
      if (pointInPolygon(x, z, CITY_RING)) continue;
      if (distanceToPolygonEdge(x, z, CITY_RING) < MOAT.outer + 6) continue;
      if (ALL_LAKES.some((lake) => inEllipse(x, z, lake.center, lake.radii, 1.28))) continue;
      if (nearFeishui(x, z, 8)) continue;
      if (distanceToPlanLine(x, z, WATERWAYS.silihe) < WATERWAYS.siliheWidth / 2 + 3.4) continue;
      if (distanceToPlanLine(x, z, WATERWAYS.banqiaohe) < WATERWAYS.banqiaoheWidth / 2 + 3.4) continue;
      if (distanceToPolyline(x, z, WATERWAYS.westMain) < 3.2) continue;
      if (nearRoad(x, z, 3.2)) continue;
      if (nearExternalRoad(x, z, 2.8)) continue;
      if (houseHash.near(x, z, 4).some((n) => Math.hypot(n.x - x, n.z - z) < 3.6)) continue;
      const w = 1.1 + rng() * 0.6;
      const d = 0.85 + rng() * 0.35;
      const rot = (rng() - 0.5) * 0.7;
      const bodyH = 0.58 + rng() * 0.2;
      const roofH = 0.43 + rng() * 0.14;
      houses.push({
        x, z, w, d, rot, bodyH, roofH,
        wallColor: choose(walls, rng()), roofColor: choose(roofs, rng()),
        y: 0.02, hamlet: hamlet.seed,
      });
      houseHash.add(x, z, { hamlet: true });
      made++;
    }
  }
  return houses;
}

function generateTrees(opts) {
  const { siteTrees, houseHash, gateFrames, rng, hamlets } = opts;
  const trees = [];
  const treeHash = new SpatialHash(2.5);
  const colorPalette = {
    broad: [[0.28, 0.39, 0.24], [0.33, 0.43, 0.27], [0.38, 0.44, 0.29], [0.25, 0.36, 0.22], [0.4, 0.47, 0.3]],
    willow: [[0.47, 0.54, 0.34], [0.43, 0.5, 0.32], [0.5, 0.56, 0.36], [0.4, 0.48, 0.3]],
    pine: [[0.16, 0.25, 0.19], [0.19, 0.28, 0.22], [0.14, 0.22, 0.17]],
  };
  const addTree = (x, z, kind = 'broad', scale = 1, y = 0.02, allowWater = false) => {
    if (!Number.isFinite(x) || !Number.isFinite(z)) return false;
    if (!insideRoundedWorld(x, z, 9)) return false;
    if (treeHash.near(x, z, 1.65).some((n) => Math.hypot(n.x - x, n.z - z) < 1.65)) return false;
    if (!allowWater) {
      // skip water at the shore/garden margins for ordinary generated trees
      if (ALL_LAKES.some((lake) => inEllipse(x, z, lake.center, lake.radii, 1.075))) return false;
      if (nearFeishui(x, z, 3.7)) return false;
      if (distanceToPlanLine(x, z, WATERWAYS.silihe) < WATERWAYS.siliheWidth / 2 + 0.9) return false;
      if (distanceToPlanLine(x, z, WATERWAYS.banqiaohe) < WATERWAYS.banqiaoheWidth / 2 + 0.9) return false;
      if (distanceToPolyline(x, z, WATERWAYS.jiuqu) < WATERWAYS.jiuquWidth / 2 + 0.8) return false;
      if (houseHash.near(x, z, 2.2).some((n) => Math.hypot(n.x - x, n.z - z) < 2.15)) return false;
    }
    const colors = colorPalette[kind] ?? colorPalette.broad;
    const palette = choose(colors, rng());
    trees.push({ x, z, kind, scale, y, color: palette });
    treeHash.add(x, z);
    return true;
  };

  // explicit courtyard / island trees first
  for (const t of siteTrees) {
    const onIsland = t.y !== undefined && t.y > 0.05;
    addTree(t.x, t.z, t.kind, t.scale, t.y ?? 0.02, onIsland);
  }

  // small courtyard trees in the gaps of the town fabric
  let innerPlaced = 0;
  for (let tries = 0; tries < 900 && innerPlaced < 120; tries++) {
    const x = -105 + rng() * 210;
    const z = -91 + rng() * 181;
    if (!insideCity(x, z, 6)) continue;
    if (inSite(x, z, 0.85)) continue;
    if (nearRoad(x, z, 0.9)) continue;
    if (distanceToPolyline(x, z, WATERWAYS.jindou) < 2.9) continue;
    if (distanceToPolyline(x, z, WATERWAYS.jiuqu) < WATERWAYS.jiuquWidth / 2 + 1.2) continue;
    if (addTree(x, z, rng() < 0.14 ? 'pine' : 'broad', 0.6 + rng() * 0.32)) innerPlaced++;
  }

  // wall / moat belt
  const { edgeN } = computeCityFrames(CITY_RING);
  const gateNodes = CITY_RING.filter((n) => n.gate || n.waterGate);
  const clearOfGates = (x, z) => gateNodes.every((n) => Math.hypot(n.x - x, n.z - z) > 7.0);
  const wallOffsets = [
    { off: 3.1, kind: 'broad', p: 0.6 },
    { off: 5.6, kind: 'willow', p: 0.7 },
    { off: 15.2, kind: 'willow', p: 0.7 },
    { off: 18.2, kind: 'broad', p: 0.55 },
  ];
  for (let i = 0; i < CITY_RING.length; i++) {
    const a = CITY_RING[i];
    const b = CITY_RING[(i + 1) % CITY_RING.length];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const len = Math.hypot(dx, dz);
    const tx = dx / len, tz = dz / len;
    const n = edgeN[i];
    for (const spec of wallOffsets) {
      let dist = 2.2 + rng() * 1.4;
      while (dist < len - 2.0) {
        if (rng() < spec.p) {
          const x = a.x + tx * dist + n.x * spec.off + (rng() - 0.5) * 1.7;
          const z = a.z + tz * dist + n.z * spec.off + (rng() - 0.5) * 1.7;
          if (clearOfGates(x, z)) addTree(x, z, spec.kind, 0.82 + rng() * 0.45);
        }
        dist += 4.4 + rng() * 2.4;
      }
    }
  }

  // trees along 金斗河
  const jindouCurve = samplePolyline(WATERWAYS.jindou, 170).curve;
  const bridgePoints = WATERWAYS.jindouBridges;
  const clearOfBridges = (x, z) => bridgePoints.every((b) => Math.hypot(b.x - x, b.z - z) > 3.6);
  for (let i = 8; i < 145; i += 2) {
    const t = i / 170;
    const p = jindouCurve.getPointAt(t);
    const tan = jindouCurve.getTangentAt(t);
    const l = Math.hypot(tan.x, tan.z) || 1;
    const nx = -tan.z / l, nz = tan.x / l;
    for (const side of [-1, 1]) {
      if (rng() > 0.62) continue;
      if (inSite(p.x + nx * side * 2.2, p.z + nz * side * 2.2, 0.15)) continue;
      if (nearRoad(p.x + nx * side * 2.2, p.z + nz * side * 2.2, 0.65)) continue;
      const x = p.x + nx * side * (WATERWAYS.jindouWidth / 2 + 0.9 + rng() * 0.6);
      const z = p.z + nz * side * (WATERWAYS.jindouWidth / 2 + 0.9 + rng() * 0.6);
      if (clearOfBridges(x, z)) addTree(x, z, 'willow', 0.75 + rng() * 0.35);
    }
  }

  // lake shores
  for (const lake of ALL_LAKES) {
    const [cx, cz] = lake.center;
    const [rx, rz] = lake.radii;
    for (let k = 0; k < 46; k++) {
      if (rng() < 0.32) continue;
      const a = rng() * TAU;
      const x = cx + Math.cos(a) * rx * (1.11 + rng() * 0.07);
      const z = cz + Math.sin(a) * rz * (1.11 + rng() * 0.07);
      if (lake === LAKES.baogong && Math.abs(x - lake.center[0]) < 3.2 && z > lake.center[1] + 2.5) continue;
      // 包河河湾已移入城东南护城河：只在护城河外岸种柳，不能在城墙、壕水或桥上长树。
      if (lake === LAKES.baogong && (distanceToPolygonEdge(x, z, CITY_RING) < MOAT.outer + 0.9 || nearExternalRoad(x, z, 1.1))) continue;
      if (lake === LAKES.xiaoyao && Math.abs(x - 66) < 2.5 && z > -81.5) continue;
      if ((lake === LAKES.xiaoyao || lake === LAKES.jindouwei) && !insideCity(x, z, 3.1)) continue;
      addTree(x, z, rng() < 0.7 ? 'willow' : 'broad', 0.78 + rng() * 0.38);
    }
  }

  // trees along external roads
  for (const road of EXTERNAL_ROADS) {
    const f = gateFrames[road.fromGate];
    if (!f) continue;
    const start = [f.x + f.nx * (MOAT.outer + 0.9), f.z + f.nz * (MOAT.outer + 0.9)];
    const pts = [start, ...road.points.slice(1)];
    const curve = samplePolyline(pts, 60).curve;
    const total = curve.getLength();
    const rows = Math.floor(total / 7.5);
    for (let i = 1; i < rows; i++) {
      const t = i / rows;
      const p = curve.getPointAt(t);
      const tan = curve.getTangentAt(t);
      const l = Math.hypot(tan.x, tan.z) || 1;
      const nx = -tan.z / l, nz = tan.x / l;
      for (const side of [-1, 1]) {
        const x = p.x + nx * side * (road.width / 2 + 1.35 + rng() * 0.6);
        const z = p.z + nz * side * (road.width / 2 + 1.35 + rng() * 0.6);
        if (rng() < 0.58) addTree(x, z, rng() < 0.35 ? 'willow' : 'broad', 0.8 + rng() * 0.35);
      }
    }
  }

  // trees along western streams
  for (const stream of [WATERWAYS.westMain, WATERWAYS.westTributary]) {
    const curve = samplePolyline(stream, 60).curve;
    const total = curve.getLength();
    const rows = Math.floor(total / 8.5);
    for (let i = 1; i < rows; i++) {
      const t = i / rows;
      const p = curve.getPointAt(t);
      const tan = curve.getTangentAt(t);
      const l = Math.hypot(tan.x, tan.z) || 1;
      const nx = -tan.z / l, nz = tan.x / l;
      for (const side of [-1, 1]) {
        if (rng() < 0.5) continue;
        const x = p.x + nx * side * (2.6 + rng() * 0.8);
        const z = p.z + nz * side * (2.6 + rng() * 0.8);
        addTree(x, z, 'willow', 0.78 + rng() * 0.32);
      }
    }
  }

  // clusters in the countryside
  let clusterCount = 0;
  let guard = 0;
  while (clusterCount < 28 && guard++ < 200) {
    const x = -190 + rng() * 380;
    const z = -145 + rng() * 290;
    if (!insideRoundedWorld(x, z, 18)) continue;
    if (pointInPolygon(x, z, CITY_RING) || distanceToPolygonEdge(x, z, CITY_RING) < 34) continue;
    if (ALL_LAKES.some((lake) => inEllipse(x, z, lake.center, lake.radii, 1.35))) continue;
    if (nearFeishui(x, z, 13)) continue;
    if (nearRoad(x, z, 4.0)) continue;
    const count = 8 + Math.floor(rng() * 14);
    for (let k = 0; k < count; k++) {
      const a = rng() * TAU;
      const r = Math.sqrt(rng()) * 10.5;
      const tx = x + Math.cos(a) * r;
      const tz = z + Math.sin(a) * r * 0.8;
      if (rng() < 0.15) continue;
      addTree(tx, tz, rng() < 0.25 ? 'pine' : 'broad', 0.82 + rng() * 0.45);
    }
    clusterCount++;
  }

  // a scatter of trees around hamlets
  for (const h of hamlets) {
    for (let k = 0; k < 12; k++) {
      const a = rng() * TAU;
      const r = 13 + rng() * 11;
      const x = h.x + Math.cos(a) * r;
      const z = h.z + Math.sin(a) * r * 0.72;
      addTree(x, z, rng() < 0.3 ? 'willow' : 'broad', 0.8 + rng() * 0.35);
    }
    for (let k = 0; k < 4; k++) {
      const a = rng() * TAU;
      const r = 4 + rng() * 5;
      addTree(h.x + Math.cos(a) * r, h.z + Math.sin(a) * r, 'broad', 0.72 + rng() * 0.25);
    }
  }

  return trees;
}

function buildTreeMeshes(trees, m, group) {
  if (!trees.length) return;
  const canopyGeo = new THREE.IcosahedronGeometry(0.72, 1);
  // add a touch of irregularity to the canopy silhouette
  const cpos = canopyGeo.attributes.position;
  for (let i = 0; i < cpos.count; i++) {
    const x = cpos.getX(i), y = cpos.getY(i), z = cpos.getZ(i);
    const n = Math.sin(x * 11.7 + y * 7.1 + z * 9.3) * 0.05;
    cpos.setXYZ(i, x * (1 + n), y * (1 + n * 1.2), z * (1 + n));
  }
  canopyGeo.computeVertexNormals();
  const trunkGeo = new THREE.CylinderGeometry(0.075, 0.12, 1, 6);
  const canopy = new THREE.InstancedMesh(canopyGeo, m.canopy, trees.length);
  const trunks = new THREE.InstancedMesh(trunkGeo, m.treeTrunk, trees.length);
  const matrix = new THREE.Matrix4();
  const quat = new THREE.Quaternion();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3();
  const color = new THREE.Color();
  const up = new THREE.Vector3(0, 1, 0);

  trees.forEach((t, i) => {
    const scale = t.scale;
    let trunkH, canopyW, canopyH;
    if (t.kind === 'pine') {
      trunkH = 1.08 * scale;
      canopyW = 1.05 * scale;
      canopyH = 1.95 * scale;
    } else if (t.kind === 'willow') {
      trunkH = 0.86 * scale;
      canopyW = 1.72 * scale;
      canopyH = 1.25 * scale;
    } else {
      trunkH = 0.86 * scale;
      canopyW = 1.5 * scale;
      canopyH = 1.28 * scale;
    }
    const baseY = t.y ?? 0.02;
    // trunk
    pos.set(t.x, baseY + trunkH / 2, t.z);
    quat.setFromAxisAngle(up, (t.x * 1.7 + t.z * 0.9) % TAU);
    scl.set(0.88 * scale, trunkH, 0.88 * scale);
    matrix.compose(pos, quat, scl);
    trunks.setMatrixAt(i, matrix);

    // canopy
    const centerY = baseY + trunkH + canopyH * 0.34;
    pos.set(t.x, centerY, t.z);
    scl.set((canopyW / 2) / 0.72, (canopyH / 2) / 0.72, (canopyW / 2) / 0.72);
    matrix.compose(pos, quat, scl);
    canopy.setMatrixAt(i, matrix);
    color.setRGB(t.color[0], t.color[1], t.color[2], THREE.SRGBColorSpace);
    canopy.setColorAt(i, color);
  });
  canopy.instanceMatrix.needsUpdate = true;
  trunks.instanceMatrix.needsUpdate = true;
  if (canopy.instanceColor) canopy.instanceColor.needsUpdate = true;
  canopy.castShadow = true;
  canopy.receiveShadow = true;
  trunks.castShadow = true;
  trunks.receiveShadow = true;
  group.add(canopy);
  group.add(trunks);
}

function addHaystacks(group, m, hamlets, rng) {
  const count = hamlets.length * 3;
  const geo = new THREE.CylinderGeometry(0.22, 0.42, 0.62, 9);
  const inst = new THREE.InstancedMesh(geo, m.roofBamboo, count);
  const matrix = new THREE.Matrix4();
  const quat = new THREE.Quaternion();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3();
  let n = 0;
  for (const h of hamlets) {
    for (let k = 0; k < 3; k++) {
      const a = rng() * TAU;
      const r = 5 + rng() * 8;
      const x = h.x + Math.cos(a) * r;
      const z = h.z + Math.sin(a) * r * 0.7;
      if (!insideRoundedWorld(x, z, 12)) continue;
      if (ALL_LAKES.some((lake) => inEllipse(x, z, lake.center, lake.radii, 1.2))) continue;
      if (nearFeishui(x, z, 4.0)) continue;
      if (distanceToPlanLine(x, z, WATERWAYS.silihe) < WATERWAYS.siliheWidth / 2 + 1.1) continue;
      if (distanceToPlanLine(x, z, WATERWAYS.banqiaohe) < WATERWAYS.banqiaoheWidth / 2 + 1.1) continue;
      if (distanceToPolyline(x, z, WATERWAYS.westMain) < 2.4) continue;
      if (distanceToPolyline(x, z, WATERWAYS.westTributary) < 1.6) continue;
      pos.set(x, 0.34, z);
      quat.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rng() * TAU);
      const s = 0.8 + rng() * 0.35;
      scl.set(s, s, s);
      matrix.compose(pos, quat, scl);
      inst.setMatrixAt(n++, matrix);
    }
  }
  inst.count = n;
  inst.castShadow = true;
  inst.receiveShadow = true;
  inst.instanceMatrix.needsUpdate = true;
  group.add(inst);
}

export function buildSettlement({ housesGroup, treesGroup, materials: m, siteTrees, hamlets, gateFrames }) {
  const rng = mulberry32(1556);
  const houseHash = new SpatialHash(3.0);
  const townHouses = generateTownHouses(rng);
  townHouses.forEach((h) => houseHash.add(h.x, h.z, { town: true }));

  const townMeshes = makeHouseArrays(townHouses, rng, m.roofInstanced, m.plasterInstanced);
  housesGroup.add(townMeshes.bodyMesh, townMeshes.roofMesh);

  const hamletHouses = generateHamlets(hamlets, rng, houseHash);
  const hamletMeshes = makeHouseArrays(hamletHouses, rng, m.roofBamboo, m.plasterInstanced);
  housesGroup.add(hamletMeshes.bodyMesh, hamletMeshes.roofMesh);

  const trees = generateTrees({
    siteTrees, houseHash, gateFrames, rng, hamlets,
  });
  buildTreeMeshes(trees, m, treesGroup);
  addHaystacks(housesGroup, m, hamlets, rng);

  return {
    townHouseCount: townHouses.length,
    hamletHouseCount: hamletHouses.length,
    treeCount: trees.length,
    treeList: trees,
  };
}
