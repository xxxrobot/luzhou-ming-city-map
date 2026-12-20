// 程序化示意模型：清晰校读版新补的寺观、祠祀、仓廪、公廨、亭与城外坛祠。
// 只用现有建筑语汇（台基、墙身、木构、瓦顶）作辨识性示意；不是考古测绘。
import * as THREE from 'three';
import {
  createGroup, addBox, addCylinder, addHall, addEnclosure, addPlaque,
} from './architecture.js';
import { createGableRoofGeometry, createCurvedRoofGeometry } from './geometry.js';
import { RECENT_SITES } from './recent-sites.js';

function mark(root, id) {
  root.userData.hotspotId = id;
  root.traverse((o) => { o.userData.hotspotId = id; });
}

function addPaving(parent, x, z, width, depth, m, y = 0.045) {
  addBox(parent, width, 0.045, depth, m.courtyard, x, y, z, { cast: false });
}

/** A raised timber granary / low workshop hall with a plain gable roof. */
function addGableHall(parent, opts) {
  const {
    x = 0, z = 0, width = 4.2, depth = 2.2, wallHeight = 1.25, roofHeight = 0.8, baseHeight = 0.24,
    ry = 0, materials: m, wallMat, roofMat, plaqueText = null, slits = 0, doors = true,
  } = opts;
  const g = createGroup(parent, x, 0, z, ry);
  addBox(g, width + 0.45, baseHeight, depth + 0.45, m.stone, 0, baseHeight / 2, 0, { cast: true });
  addBox(g, width + 0.05, 0.13, depth + 0.05, m.woodDark, 0, baseHeight + 0.065, 0, { cast: false });
  const floorY = baseHeight + 0.13;
  addBox(g, width - 0.25, wallHeight, depth - 0.28, wallMat ?? m.plasterWarm, 0, floorY + wallHeight / 2, 0, {});
  // Timber posts at the corners and mid-bays; granaries and workshops are timber buildings.
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addCylinder(g, 0.075, 0.095, wallHeight, m.woodRed, sx * (width / 2 - 0.14), floorY + wallHeight / 2, sz * (depth / 2 - 0.15), { radialSegments: 8 });
    }
    const mid = Math.max(0, Math.round(width / 3.2) - 1);
    for (let i = 1; i <= mid; i++) {
      const px = -width / 2 + (i / (mid + 1)) * width;
      addCylinder(g, 0.055, 0.07, wallHeight, m.woodRed, px, floorY + wallHeight / 2, depth / 2 - 0.15, { radialSegments: 7 });
    }
  }
  addBox(g, width - 0.08, 0.12, 0.14, m.woodBeam, 0, floorY + wallHeight - 0.08, depth / 2 - 0.15, {});
  addBox(g, width - 0.08, 0.12, 0.14, m.woodBeam, 0, floorY + wallHeight - 0.08, -depth / 2 + 0.15, {});
  const roof = new THREE.Mesh(createGableRoofGeometry(width, depth, roofHeight, 0.23), roofMat ?? m.roof);
  roof.position.y = floorY + wallHeight;
  roof.castShadow = true;
  roof.receiveShadow = true;
  g.add(roof);
  addBox(g, Math.max(0.5, width - depth) + 0.16, 0.115, 0.14, m.roofSolid, 0, floorY + wallHeight + roofHeight + 0.035, 0, { cast: false });
  // Ventilation slits are the distinctive sign of a granary; workshops use fewer of them.
  if (slits > 0) {
    const n = slits;
    for (let i = 0; i < n; i++) {
      const px = -width / 2 + 0.55 + (i / Math.max(1, n - 1)) * (width - 1.1);
      addBox(g, 0.12, Math.min(0.55, wallHeight * 0.32), 0.045, m.woodDark, px, floorY + wallHeight * 0.64, depth / 2 - 0.128, { cast: false });
    }
  }
  if (doors) {
    addBox(g, Math.min(1.15, width * 0.28), Math.min(1.34, wallHeight * 0.8), 0.055, m.doorDark, 0, floorY + Math.min(1.34, wallHeight * 0.8) / 2, depth / 2 - 0.125, { cast: false });
  }
  if (plaqueText) {
    addPlaque(g, plaqueText, {
      x: 0, y: floorY + wallHeight - 0.16, z: depth / 2 - 0.085,
      w: Math.min(1.9, width * 0.48), h: Math.min(0.72, width * 0.19),
    });
  }
  return g;
}

function addStairsToPlatform(root, width, x, zEdge, height, depth, count, mat, direction) {
  for (let i = 0; i < count; i++) {
    const h = height * (count - i) / count;
    const zz = zEdge + direction * (i + 0.5) * (depth / count);
    addBox(root, width * (1 - 0.06 * i / count), h, depth / count + 0.035, mat, x, h / 2, zz, { cast: false });
  }
}

function buildGranary(root, spec, m) {
  const { w, d, plaque } = spec;
  addPaving(root, 0, 0, w - 0.42, d - 0.42, m);
  addEnclosure(root, {
    x1: -w / 2 + 0.2, x2: w / 2 - 0.2, z1: -d / 2 + 0.2, z2: d / 2 - 0.2,
    height: 0.8, thickness: 0.21, gate: { side: 'south', x: 0, width: Math.min(1.48, w * 0.27) }, materials: m,
  });
  if (spec.narrow) {
    // Only a slim strip between the county school and South Gate street: one long raised warehouse.
    addGableHall(root, {
      x: 0, z: -0.2, width: w - 1.1, depth: d - 2.05, wallHeight: 1.35, roofHeight: 0.9,
      materials: m, plaqueText: plaque, slits: 4, wallMat: m.plasterWarm,
    });
    return;
  }
  const hallW = spec.hallW ?? w - 2.3;
  const hallD = spec.hallD ?? Math.min(2.4, d - 2.2);
  addGableHall(root, {
    x: spec.side ? -0.55 : 0, z: -0.15, width: hallW, depth: hallD,
    wallHeight: 1.3, roofHeight: 0.86, materials: m, plaqueText: plaque,
    slits: Math.max(3, Math.round(hallW * 1.15)), wallMat: m.plasterWarm,
  });
  if (spec.side) {
    addGableHall(root, {
      x: w / 2 - 1.02, z: 0.15, width: 1.0, depth: Math.min(2.3, d - 2.55), wallHeight: 0.92, roofHeight: 0.52,
      materials: m, slits: 0, doors: false, wallMat: m.plasterWarm, roofMat: m.roofBamboo,
    });
  }
}

function buildWorkshop(root, spec, m) {
  const { w, d, plaque } = spec;
  addPaving(root, 0, 0, w - 0.4, d - 0.4, m);
  addEnclosure(root, {
    x1: -w / 2 + 0.2, x2: w / 2 - 0.2, z1: -d / 2 + 0.2, z2: d / 2 - 0.2,
    height: 0.8, thickness: 0.21, gate: { side: 'south', x: 0, width: Math.min(1.36, w * 0.26) }, materials: m,
  });
  addGableHall(root, {
    x: -w * 0.11, z: -d * 0.09, width: w * 0.56, depth: d * 0.38, wallHeight: 1.17, roofHeight: 0.73,
    materials: m, plaqueText: plaque, slits: 2, wallMat: m.plasterCool,
  });
  addGableHall(root, {
    x: w * 0.30, z: d * 0.16, width: Math.max(0.95, w * 0.18), depth: d * 0.34, wallHeight: 0.88, roofHeight: 0.5,
    materials: m, plaqueText: null, slits: 0, doors: false, wallMat: m.plasterCool, roofMat: m.roofBamboo,
  });
  if (spec.dye) {
    // Two dye-vats in the yard: a small, explicitly generic hint at a dye workshop.
    for (const [vx, vz] of [[-1.55, 0.95], [-1.55, 1.55]]) {
      addCylinder(root, 0.29, 0.33, 0.34, m.stoneDark, vx, 0.27, vz, { radialSegments: 12, cast: true });
      const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.025, 12), m.woodRed);
      liquid.position.set(vx, 0.455, vz);
      liquid.receiveShadow = true;
      root.add(liquid);
    }
  }
}

function buildPavilion(root, spec, m) {
  const { w, d, plaque } = spec;
  addBox(root, w + 1.35, 0.19, d + 1.35, m.stone, 0, 0.095, 0, { cast: false });
  addBox(root, w + 0.9, 0.21, d + 0.9, m.stoneLight, 0, 0.245, 0, { cast: false });
  const y0 = 0.35;
  const h = 2.02;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addBox(root, 0.34, 0.16, 0.34, m.stone, sx * w / 2, y0 + 0.08, sz * d / 2, { cast: false });
      addCylinder(root, 0.085, 0.1, h, m.woodRed, sx * w / 2, y0 + h / 2, sz * d / 2, { radialSegments: 9 });
    }
  }
  addBox(root, w + 0.28, 0.17, 0.18, m.woodBeam, 0, y0 + h - 0.16, d / 2, {});
  addBox(root, w + 0.28, 0.17, 0.18, m.woodBeam, 0, y0 + h - 0.16, -d / 2, {});
  addBox(root, 0.18, 0.17, d + 0.28, m.woodBeam, w / 2, y0 + h - 0.16, 0, {});
  addBox(root, 0.18, 0.17, d + 0.28, m.woodBeam, -w / 2, y0 + h - 0.16, 0, {});
  const roof = new THREE.Mesh(createCurvedRoofGeometry(w + 0.35, d + 0.35, 0.82, { overhang: 0.25 }), m.roof);
  roof.position.y = y0 + h;
  roof.castShadow = true;
  roof.receiveShadow = true;
  root.add(roof);
  addCylinder(root, 0.035, 0.075, 0.33, m.gold, 0, y0 + h + 0.96, 0, { radialSegments: 6 });
  addPlaque(root, plaque, { x: 0, y: y0 + h - 0.06, z: d / 2 + 0.18, w: Math.min(1.45, w * 0.55), h: 0.54 });
  // A small stone tablet beside the open pavilion, in place of a hall.
  addBox(root, 0.28, 0.78, 0.16, m.stoneLight, -w / 2 - 0.68, 0.4, d / 2 - 0.5, { cast: true });
  addBox(root, 0.68, 0.13, 0.43, m.stone, -w / 2 - 0.68, 0.07, d / 2 - 0.5, { cast: false });
}

function buildAltar(root, spec, m) {
  const { w, d, plaque, long } = spec;
  addPaving(root, 0, 0, w - 0.3, d - 0.25, m.earth);
  addEnclosure(root, {
    x1: -w / 2 + 0.18, x2: w / 2 - 0.18, z1: -d / 2 + 0.18, z2: d / 2 - 0.18,
    height: 0.72, thickness: 0.23, gate: { side: 'south', x: 0, width: 2.25 }, materials: m,
  });
  const px = 0;
  const pz = -d * 0.055;
  const pw = long ? w * 0.47 : w * 0.46;
  const pd = d * 0.43;
  addBox(root, pw + 0.95, 0.14, pd + 0.95, m.stoneDark, px, 0.07, pz, { cast: false });
  addBox(root, pw + 0.35, 0.2, pd + 0.35, m.stone, px, 0.24, pz, { cast: false });
  addBox(root, pw, 0.18, pd, m.stoneLight, px, 0.43, pz, { cast: false });
  const topY = 0.52;
  // Four short stair flights, one on each side of the square altar.
  for (let i = 0; i < 3; i++) {
    const hh = topY * (3 - i) / 3;
    const off = pd / 2 + 0.45 + (i + 0.5) * 0.2;
    const offx = pw / 2 + 0.45 + (i + 0.5) * 0.2;
    addBox(root, pw * 0.32, hh, 0.2, m.stoneLight, px, hh / 2, pz + off, { cast: false });
    addBox(root, pw * 0.32, hh, 0.2, m.stoneLight, px, hh / 2, pz - off, { cast: false });
    addBox(root, 0.2, hh, pd * 0.3, m.stoneLight, px + offx, hh / 2, pz, { cast: false });
    addBox(root, 0.2, hh, pd * 0.3, m.stoneLight, px - offx, hh / 2, pz, { cast: false });
  }
  // Low curb / offering table and a plain stone title marker at the south entrance.
  addBox(root, pw * 0.28, 0.36, pd * 0.13, m.stoneDark, px, topY + 0.18, pz + pd * 0.18, { cast: true });
  addBox(root, 0.17, 0.78, 0.17, m.stone, 0, 0.47, d / 2 - 0.8, { cast: false });
  addBox(root, 1.25, 0.92, 0.18, m.stoneLight, 0, 0.55, d / 2 - 0.8, { cast: true });
  addBox(root, 1.42, 0.13, 0.36, m.stone, 0, 0.07, d / 2 - 0.8, { cast: false });
  addPlaque(root, plaque, { x: 0, y: 0.62, z: d / 2 - 0.7, w: 1.04, h: 0.56 });
  // The side repository and kitchen/斋所 are represented by one small gabled service house.
  addGableHall(root, {
    x: w / 2 - 1.42, z: -d / 2 + 1.15, width: 1.95, depth: 1.35, wallHeight: 0.8, roofHeight: 0.46,
    materials: m, doors: false, slits: 0, wallMat: m.plasterCool, roofMat: m.roof,
  });
}

function buildShrine(root, spec, m) {
  const { w, d, plaque } = spec;
  addPaving(root, 0, 0, w - 0.3, d - 0.3, m);
  addEnclosure(root, {
    x1: -w / 2 + 0.17, x2: w / 2 - 0.17, z1: -d / 2 + 0.17, z2: d / 2 - 0.17,
    height: 0.77, thickness: 0.22, gate: { side: 'south', x: 0, width: Math.min(1.7, w * 0.34) }, materials: m,
  });
  if (w >= 5.0 && d >= 4.6) {
    const gateD = Math.min(1.35, d * 0.23);
    const gateZ = d / 2 - gateD / 2 - 0.3;
    addHall(root, {
      x: 0, z: gateZ, width: Math.min(3.25, w * 0.58), depth: gateD, wallHeight: 1.08, baseHeight: 0.2,
      roofHeight: 0.67, overhang: 0.32, materials: m, plaqueText: plaque, doors: true, stairs: false, columns: true,
    });
    addHall(root, {
      x: spec.stable ? -w * 0.09 : 0, z: -d * 0.15, width: w * (spec.stable ? 0.52 : 0.62), depth: Math.min(2.3, d * 0.36),
      wallHeight: 1.52, baseHeight: 0.29, roofHeight: 0.94, overhang: 0.42, materials: m,
      doors: true, stairs: true, columns: true, plaqueText: spec.stable ? plaque : null,
    });
    if (spec.stable) {
      addGableHall(root, {
        x: w * 0.33, z: d * 0.06, width: w * 0.16, depth: d * 0.31, wallHeight: 0.75, roofHeight: 0.42,
        materials: m, doors: false, slits: 0, wallMat: m.plasterWarm, roofMat: m.roofBamboo,
      });
      addFlagpoleSafe(root, w * 0.31, -d * 0.32, m);
    }
  } else {
    addHall(root, {
      x: 0, z: -0.03, width: Math.min(w * 0.7, 2.45), depth: Math.min(d * 0.58, 1.45), wallHeight: 1.28,
      baseHeight: 0.26, roofHeight: 0.8, overhang: 0.3, materials: m, plaqueText: plaque,
      doors: true, stairs: true, columns: true,
    });
  }
}

function addFlagpoleSafe(root, x, z, m) {
  addCylinder(root, 0.035, 0.045, 2.15, m.woodDark, x, 1.075, z, { radialSegments: 6 });
  addBox(root, 0.42, 0.55, 0.045, m.clothOchre ?? m.cloth, x + 0.2, 1.78, z, { cast: true });
}

function buildCompound(root, spec, m) {
  const { w, d, plaque } = spec;
  const wallMat = spec.wallMat ?? m.plaster;
  addPaving(root, 0, 0, w - 0.38, d - 0.38, m);
  addEnclosure(root, {
    x1: -w / 2 + 0.18, x2: w / 2 - 0.18, z1: -d / 2 + 0.18, z2: d / 2 - 0.18,
    height: 0.82, thickness: 0.22, gate: { side: 'south', x: 0, width: Math.min(1.95, w * 0.31) }, materials: m, mat: wallMat,
  });
  const gateW = Math.min(spec.type === 'academy' ? 3.6 : 3.8, w * 0.55);
  const gateD = Math.min(1.72, d * 0.22);
  const gateZ = d / 2 - gateD / 2 - 0.4;
  addHall(root, {
    x: 0, z: gateZ, width: gateW, depth: gateD, wallHeight: 1.15, baseHeight: 0.2,
    roofHeight: 0.72, overhang: 0.35, materials: m, plaqueText: plaque, doors: true, stairs: false, columns: true,
    wallMat: wallMat === m.plaster ? m.plasterWarm : wallMat,
  });
  const mainW = w * 0.62;
  const mainD = Math.min(2.85, d * 0.36);
  const mainZ = -d * 0.075;
  addHall(root, {
    x: 0, z: mainZ, width: mainW, depth: mainD, wallHeight: spec.type === 'academy' ? 1.82 : 1.73,
    baseHeight: 0.33, roofHeight: spec.type === 'academy' ? 1.12 : 1.04, overhang: 0.54, materials: m, doors: true, stairs: true,
    columns: true, lanterns: spec.type === 'temple' && w >= 8.0, wallMat: spec.wallMat ?? m.plaster,
  });
  if (spec.rear || spec.type === 'academy') {
    const rearD = Math.min(2.15, d * 0.2);
    const rearZ = -d / 2 + rearD / 2 + 0.68;
    addHall(root, {
      x: 0, z: rearZ, width: w * 0.46, depth: rearD, wallHeight: 1.4, baseHeight: 0.27, roofHeight: 0.88,
      overhang: 0.4, materials: m, doors: true, stairs: false, columns: true, wallMat: spec.wallMat ?? m.plaster,
    });
  }
  if (spec.wings) {
    for (const sx of [-1, 1]) {
      addHall(root, {
        x: sx * (w / 2 - 1.15), z: -d * 0.015, width: d * 0.29, depth: 1.4, wallHeight: 1.02, baseHeight: 0.2,
        roofHeight: 0.64, overhang: 0.3, materials: m, doors: false, stairs: false, ry: Math.PI / 2,
        wallMat: m.plasterCool,
      });
    }
  }
}

export function buildRecentSites(parent, m, treeRequests) {
  const roots = {};
  for (const site of RECENT_SITES) {
    const spec = site.build;
    if (!spec) continue;
    const root = new THREE.Group();
    root.name = `清代 · ${site.name}`;
    root.position.set(spec.x, 0, spec.z);
    parent.add(root);
    switch (spec.type) {
      case 'granary': buildGranary(root, spec, m); break;
      case 'workshop': buildWorkshop(root, spec, m); break;
      case 'pavilion': buildPavilion(root, spec, m); break;
      case 'altar': buildAltar(root, spec, m); break;
      case 'shrine': buildShrine(root, spec, m); break;
      case 'academy':
      case 'temple':
      case 'bureau':
      default: buildCompound(root, spec, m); break;
    }
    mark(root, site.id);
    roots[site.id] = root;
    // A few new trees give the larger courts a lived-in scale. Positions are schematic.
    if (spec.type === 'temple') {
      treeRequests.push(
        { x: spec.x - spec.w / 2 + 0.82, z: spec.z + spec.d / 2 - 1.1, kind: 'pine', scale: 0.62 },
        { x: spec.x + spec.w / 2 - 0.82, z: spec.z + spec.d / 2 - 1.1, kind: 'pine', scale: 0.62 },
      );
    } else if (spec.type === 'academy' || spec.type === 'shrine' && spec.w >= 5.0) {
      treeRequests.push({ x: spec.x + spec.w / 2 - 0.67, z: spec.z + spec.d / 2 - 0.95, kind: 'pine', scale: 0.58 });
    }
  }
  return roots;
}
