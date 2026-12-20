import * as THREE from 'three';
import {
  polygonCentroid, signedArea, createArchBaseGeometry, shapeFromPlan, createFlatShapeGeometry,
} from './geometry.js';
import { addBox, addCylinder, addTower, addFlagpole, createGroup } from './architecture.js';
import { addArchBridge, addWoodBridge } from './bridges.js';
import { WALL, MOAT } from './layout.js';

function norm2(x, z) {
  const l = Math.hypot(x, z) || 1;
  return { x: x / l, z: z / l };
}

function edgeOutward(a, b, centroid) {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const len = Math.hypot(dx, dz) || 1;
  let nx = dz / len;
  let nz = -dx / len;
  const mx = (a.x + b.x) / 2;
  const mz = (a.z + b.z) / 2;
  if ((mx - centroid.x) * nx + (mz - centroid.z) * nz < 0) {
    nx = -nx;
    nz = -nz;
  }
  return { x: nx, z: nz };
}

export function computeCityFrames(ring) {
  const centroid = polygonCentroid(ring);
  const edgeN = ring.map((a, i) => edgeOutward(a, ring[(i + 1) % ring.length], centroid));
  const nodeN = ring.map((_, i) => {
    const e0 = edgeN[(i - 1 + ring.length) % ring.length];
    const e1 = edgeN[i];
    return norm2(e0.x + e1.x, e0.z + e1.z);
  });
  return { centroid, edgeN, nodeN };
}

export function buildFortifications({ ring, gateSpecs, waterGateSpecs, materials: m, textures, parent }) {
  const walls = new THREE.Group();
  walls.name = '城垣';
  parent.add(walls);
  const { centroid, edgeN, nodeN } = computeCityFrames(ring);
  const gates = {};
  const merlons = [];
  let stats = { wallSegments: 0, gates: 0, waterGates: 0, merlons: 0, corners: 0 };

  const gapAt = (node) => {
    if (node.gate) return gateSpecs[node.gate].gap / 2;
    if (node.waterGate) return (waterGateSpecs[node.waterGate].width + 1.4) / 2 - 0.1;
    return 0;
  };

  const toWorld = (g, lx, ly, lz) => {
    const cos = Math.cos(g.rotation.y);
    const sin = Math.sin(g.rotation.y);
    return {
      x: g.position.x + lx * cos + lz * sin,
      y: g.position.y + ly,
      z: g.position.z - lx * sin + lz * cos,
    };
  };

  // curtain wall segments between gates
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const len0 = Math.hypot(dx, dz) || 1;
    const d = { x: dx / len0, z: dz / len0 };
    const ga = gapAt(a);
    const gb = gapAt(b);
    const ax = a.x + d.x * ga;
    const az = a.z + d.z * ga;
    const bx = b.x - d.x * gb;
    const bz = b.z - d.z * gb;
    const length = Math.hypot(bx - ax, bz - az);
    if (length < 0.45) continue;
    const n = edgeN[i];
    const ry = Math.atan2(n.x, n.z);
    const g = createGroup(walls, (ax + bx) / 2, 0, (az + bz) / 2, ry);
    const height = WALL.height;
    const thick = WALL.thickness;
    // brick material with a segment-specific tiling
    const map = textures.brick.clone();
    map.repeat.set(length / 1.3, height / 0.88);
    map.needsUpdate = true;
    const brickMat = new THREE.MeshStandardMaterial({ map, color: 0xe5ddce, roughness: 0.96 });
    addBox(g, length, height, thick, brickMat, 0, height / 2, 0);
    addBox(g, length + 0.05, 0.3, thick + 0.18, m.stoneDark, 0, 0.14, 0, { cast: false });
    addBox(g, length, 0.06, thick * 0.84, m.stoneLight, 0, height + 0.03, 0, { cast: false });
    // inner parapet
    addBox(g, length, 0.24, 0.16, m.stone, 0, height + 0.14, -thick / 2 + 0.12, { cast: false });
    // merlons on the outer edge
    const step = WALL.merlonWidth + WALL.merlonGap;
    const count = Math.floor((length - 0.3) / step);
    const start = -(count * step - WALL.merlonGap) / 2 + WALL.merlonWidth / 2;
    for (let k = 0; k < count; k++) {
      const lx = start + k * step;
      const lz = thick / 2 - 0.08;
      const p = toWorld(g, lx, height + 0.05 + WALL.merlonHeight / 2, lz);
      merlons.push({ x: p.x, y: p.y, z: p.z, ry });
    }
    stats.wallSegments++;
  }

  // all merlons in one InstancedMesh
  if (merlons.length) {
    const geo = new THREE.BoxGeometry(WALL.merlonWidth, WALL.merlonHeight, 0.18);
    const inst = new THREE.InstancedMesh(geo, m.stone, merlons.length);
    const mat4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const pos = new THREE.Vector3();
    const scl = new THREE.Vector3(1, 1, 1);
    const color = new THREE.Color();
    merlons.forEach((merlon, idx) => {
      pos.set(merlon.x, merlon.y, merlon.z);
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), merlon.ry);
      mat4.compose(pos, q, scl);
      inst.setMatrixAt(idx, mat4);
      const shade = 0.62 + ((idx * 37) % 13) * 0.008;
      color.setRGB(shade, shade * 1.01, shade * 0.94);
      inst.setColorAt(idx, color);
    });
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.castShadow = true;
    inst.receiveShadow = true;
    walls.add(inst);
    stats.merlons = merlons.length;
  }

  // corner towers
  ring.forEach((node, i) => {
    if (!node.corner) return;
    const n = nodeN[i];
    const ry = Math.atan2(n.x, n.z);
    addBox(walls, 3.9, 0.92, 3.9, m.stoneDark, node.x, WALL.height + 0.46, node.z, { ry });
    addBox(walls, 3.75, 0.12, 3.75, m.stoneLight, node.x, WALL.height + 0.98, node.z, { ry, cast: false });
    addTower(walls, {
      x: node.x, z: node.z, baseY: WALL.height + 1.04, ry,
      width: 2.9, depth: 2.9, stories: 1, storyHeight: 1.04, roofHeight: 0.82,
      materials: m, wallMat: m.plasterCool, roofMat: m.roof, baseMat: m.stone,
      galleryFirst: false, doors: false, stairs: false,
    });
    // a red corner post for colour
    for (const sx of [-1, 1]) {
      addCylinder(walls, 0.07, 0.09, 2.9, m.woodRed, node.x + sx * 1.4, WALL.height + 2.5, node.z, { radialSegments: 6 });
    }
    stats.corners++;
  });

  const buildGate = (node, spec, i) => {
    const n = nodeN[i];
    const ry = Math.atan2(n.x, n.z);
    const g = createGroup(walls, node.x, 0, node.z, ry);
    g.name = `gate-${spec.id}`;
    g.userData.hotspotId = spec.id;

    const W = spec.width;
    const D = spec.depth;
    const H = spec.baseHeight;
    const archW = Math.min(2.8, W * 0.25);
    const spring = 1.25;
    const r = archW / 2;

    const base = new THREE.Mesh(createArchBaseGeometry(W, H, D, archW, spring), m.brickGate);
    base.castShadow = true;
    base.receiveShadow = true;
    base.userData.hotspotId = spec.id;
    g.add(base);
    // top rim
    addBox(g, W + 0.28, 0.14, D + 0.28, m.stoneLight, 0, H + 0.07, 0, { cast: false });
    // arch surrounds
    for (const sz of [1, -1]) {
      const zz = sz * (D / 2 + 0.02);
      const arc = new THREE.Mesh(new THREE.TorusGeometry(r, 0.065, 5, 16, Math.PI), m.stoneLight);
      arc.position.set(0, spring, zz);
      arc.rotation.y = sz === 1 ? 0 : Math.PI;
      arc.castShadow = true;
      g.add(arc);
      for (const sx of [-1, 1]) {
        addBox(g, 0.14, spring, 0.17, m.stoneLight, sx * r, spring / 2, zz, { cast: false });
      }
    }
    // threshold stone
    addBox(g, archW + 0.4, 0.12, D + 0.15, m.stoneDark, 0, 0.07, 0, { cast: false });

    // inner doors, shown open against the tunnel walls
    for (const sx of [-1, 1]) {
      const door = addBox(g, 0.08, spring * 1.3, archW * 0.62, m.door, sx * (r - 0.18), spring * 0.82, D * 0.1, {
        cast: false,
      });
      door.rotation.y = sx * 0.95;
    }

    // gate tower
    addTower(g, {
      x: 0, z: 0, baseY: H, width: W * 0.84, depth: D * 0.9,
      stories: spec.floors, storyHeight: spec.floors > 1 ? 1.08 : 1.25, roofHeight: 1.08,
      materials: m, wallMat: m.plasterWarm, roofMat: m.roof, baseMat: m.stone,
      plaqueText: spec.name, doors: false, stairs: false, lanterns: true,
    });

    // optional barbican / 月城
    let outerFaceZ = D / 2;
    if (spec.bailey) {
      const b = spec.bailey;
      const bw = b.width;
      const bd = b.depth;
      const zFront = D / 2 + bd;
      const h = b.outerHeight;
      const wallT = 0.7;
      for (const sx of [-1, 1]) {
        const side = addBox(g, wallT, h, zFront, m.brickGate, sx * (bw / 2 - wallT / 2), h / 2, zFront / 2, {
          cast: true,
        });
        side.material = m.brickGate;
        addBox(g, wallT + 0.1, 0.12, zFront, m.stoneLight, sx * (bw / 2 - wallT / 2), h + 0.06, zFront / 2, { cast: false });
        // low outer merlons for the barbican
        for (let zz = 0.35; zz < zFront - 0.3; zz += 0.62) {
          addBox(g, 0.2, 0.33, 0.32, m.stone, sx * (bw / 2 - 0.08), h + 0.27, zz, { cast: false });
        }
      }
      // front wall left/right of the outer gate
      for (const sx of [-1, 1]) {
        const segLen = bw / 2 - b.outerWidth / 2;
        const cx = sx * (bw / 2 + b.outerWidth / 2) / 2;
        addBox(g, segLen, h, wallT, m.brickGate, cx, h / 2, zFront, { cast: true });
        addBox(g, segLen + 0.1, 0.12, wallT + 0.16, m.stoneLight, cx, h + 0.06, zFront, { cast: false });
        const count = Math.floor(segLen / 0.62);
        for (let k = 0; k < count; k++) {
          const xx = sx * (b.outerWidth / 2 + 0.3 + k * 0.62);
          if (Math.abs(xx) > bw / 2 - 0.15) break;
          addBox(g, 0.3, 0.33, 0.2, m.stone, xx, h + 0.27, zFront + wallT / 2 - 0.06, { cast: false });
        }
      }
      // outer gatehouse
      const og = createGroup(g, 0, 0, zFront, 0);
      const oW = b.outerWidth;
      const oD = b.outerDepth;
      const oH = h;
      const oArchW = Math.min(2.2, oW * 0.32);
      const oR = oArchW / 2;
      const oSpring = 0.95;
      const oBase = new THREE.Mesh(createArchBaseGeometry(oW, oH, oD, oArchW, oSpring), m.brickGate);
      oBase.castShadow = true;
      oBase.receiveShadow = true;
      og.add(oBase);
      addBox(og, oW + 0.18, 0.12, oD + 0.18, m.stoneLight, 0, oH + 0.06, 0, { cast: false });
      const arc = new THREE.Mesh(new THREE.TorusGeometry(oR, 0.055, 5, 14, Math.PI), m.stoneLight);
      arc.position.set(0, oSpring, oD / 2 + 0.02);
      og.add(arc);
      for (const sx of [-1, 1]) {
        addBox(og, 0.12, oSpring, 0.14, m.stoneLight, sx * oR, oSpring / 2, oD / 2 + 0.02, { cast: false });
      }
      addTower(og, {
        x: 0, z: 0, baseY: oH, width: oW * 0.82, depth: oD * 0.86,
        stories: 1, storyHeight: 0.92, roofHeight: 0.83,
        materials: m, wallMat: m.plasterWarm, roofMat: m.roof, baseMat: m.stone,
        doors: false, stairs: false, galleryFirst: false,
      });
      outerFaceZ = zFront + oD / 2;
    }

    // causeway and moat bridge
    const inner = MOAT.inner;
    const outer = MOAT.outer;
    const bw = spec.bridgeWidth;
    const causewayStart = outerFaceZ;
    const causewayEnd = inner;
    if (causewayEnd - causewayStart > 0.2) {
      const len = causewayEnd - causewayStart;
      addBox(g, bw + 0.5, 0.14, len, m.road, 0, 0.07, (causewayStart + causewayEnd) / 2, { cast: true });
      addBox(g, 0.22, 0.25, len, m.stoneDark, -(bw + 0.5) / 2, 0.13, (causewayStart + causewayEnd) / 2, { cast: false });
      addBox(g, 0.22, 0.25, len, m.stoneDark, (bw + 0.5) / 2, 0.13, (causewayStart + causewayEnd) / 2, { cast: false });
    }
    const bridgeZ = (inner + outer) / 2;
    const bridgeSpan = outer - inner + 0.65;
    if (spec.bridge === 'wood') {
      addWoodBridge(g, { z: bridgeZ, y: 0.045, span: bridgeSpan, width: bw + 0.15, rise: 0.25, materials: m });
    } else {
      addArchBridge(g, { z: bridgeZ, y: 0.04, span: bridgeSpan, width: bw + 0.1, rise: 0.5, arches: 1, materials: m });
    }

    if (spec.flags) {
      for (const sx of [-1, 1]) {
        const fg = createGroup(g, sx * (W / 2 - 1.0), H + 0.15, 0.2, 0);
        addFlagpole(fg, { x: 0, z: 0, height: 2.6, text: '庐', color: '#a43327', materials: m });
      }
    }

    // base-level lanterns
    for (const sx of [-1, 1]) {
      const lg = createGroup(g, sx * (r + 0.65), 0.1, D / 2 + 0.55, 0);
      addBox(lg, 0.08, 0.85, 0.08, m.woodDark, 0, 0.42, 0, { cast: false });
      const lamp = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 8, 6),
        new THREE.MeshStandardMaterial({ color: 0xb83a29, emissive: 0xef7b39, emissiveIntensity: 0.45, roughness: 0.7 }),
      );
      lamp.scale.y = 1.25;
      lamp.position.set(0, 0.95, 0);
      lg.add(lamp);
    }

    gates[spec.id] = {
      id: spec.id, name: spec.name,
      x: node.x, z: node.z,
      nx: n.x, nz: n.z,
      ry,
      outerFaceZ,
      moatOuterZ: outer,
    };
    stats.gates++;
  };

  ring.forEach((node, i) => {
    if (node.gate) buildGate(node, gateSpecs[node.gate], i);
  });

  // water gates
  ring.forEach((node, i) => {
    if (!node.waterGate) return;
    const spec = waterGateSpecs[node.waterGate];
    const nn = norm2(spec.normal[0], spec.normal[1]);
    const ry = Math.atan2(nn.x, nn.z);
    const g = createGroup(walls, node.x, 0, node.z, ry);
    g.userData.hotspotId = spec.id;
    const baseW = spec.width + 1.4;
    const H = spec.height;
    const archW = 2.6;
    const spring = 0.72;
    const r = archW / 2;
    const base = new THREE.Mesh(createArchBaseGeometry(baseW, H, spec.depth, archW, spring), m.brickGate);
    base.castShadow = true;
    base.receiveShadow = true;
    base.userData.hotspotId = spec.id;
    g.add(base);
    addBox(g, baseW + 0.2, 0.13, spec.depth + 0.2, m.stoneLight, 0, H + 0.065, 0, { cast: false });
    addBox(g, archW + 0.35, 0.11, spec.depth + 0.1, m.stoneDark, 0, 0.055, 0, { cast: false });
    // iron grille
    for (let k = -2; k <= 2; k++) {
      const px = k * 0.46;
      const barH = Math.min(1.75, spring + Math.sqrt(Math.max(0.01, r * r - px * px)) - 0.08);
      addCylinder(g, 0.028, 0.03, barH, m.iron, px, barH / 2, spec.depth / 2 + 0.005, { radialSegments: 6, cast: false });
    }
    addBox(g, archW, 0.06, 0.06, m.iron, 0, spring, spec.depth / 2 + 0.005, { cast: false });
    // small water-gate pavilion
    addTower(g, {
      x: 0, z: 0, baseY: H, width: baseW * 0.76, depth: spec.depth * 0.82,
      stories: 1, storyHeight: 0.86, roofHeight: 0.72,
      materials: m, wallMat: m.plasterCool, roofMat: m.roof, baseMat: m.stone,
      doors: false, stairs: false, galleryFirst: false,
    });
    stats.waterGates++;
  });

  return { group: walls, gates, stats };
}
