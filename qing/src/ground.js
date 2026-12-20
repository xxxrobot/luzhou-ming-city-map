import * as THREE from 'three';
import {
  TAU, mulberry32, offsetPolygon, shapeFromPlan, pathFromPlan, createFlatShapeGeometry,
  createRibbonGeometry, createGableRoofGeometry, roundedRectShape, pointInPolygon, samplePolyline,
} from './geometry.js';
import { createTerrainTexture } from './textures.js';
import { addArchBridge, addPontoonBridge } from './bridges.js';
import { createGroup, addBox } from './architecture.js';
import { CITY_RING, MOAT, WATERWAYS, LAKES, ROADS, EXTERNAL_ROADS, WORLD } from './layout.js';

function addFlatShape(group, shape, y, material, uvScale = 1 / 8) {
  const geo = createFlatShapeGeometry(shape, 0, uvScale);
  geo.translate(0, y, 0);
  const mesh = new THREE.Mesh(geo, material);
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function ringShape(outer, inner) {
  const shape = shapeFromPlan(outer);
  shape.holes.push(pathFromPlan(inner));
  return shape;
}

function lakePolygon(center, radii, seed, segments = 72, irregularity = 0.1) {
  const rand = mulberry32(seed);
  const p1 = rand() * TAU;
  const p2 = rand() * TAU;
  const p3 = rand() * TAU;
  const pts = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * TAU;
    const r = 1 + irregularity * (
      0.8 * Math.sin(3 * a + p1) + 0.35 * Math.sin(5 * a + p2) + 0.15 * Math.sin(7 * a + p3)
    );
    pts.push({ x: center[0] + Math.cos(a) * radii[0] * r, z: center[1] + Math.sin(a) * radii[1] * r });
  }
  return pts;
}

function createTerrain(scene, terrainGroup, m) {
  const { terrain } = WORLD;
  const shape = roundedRectShape(terrain.maxX - terrain.minX, terrain.maxZ - terrain.minZ, terrain.radius);
  const geo = new THREE.ShapeGeometry(shape, 32);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = (pos.getX(i) - terrain.minX) / (terrain.maxX - terrain.minX);
    uv[i * 2 + 1] = (pos.getZ(i) - terrain.minZ) / (terrain.maxZ - terrain.minZ);
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));

  const mesh = new THREE.Mesh(geo, m.terrain);
  mesh.position.y = 0.02;
  mesh.receiveShadow = true;
  mesh.name = 'terrain';
  terrainGroup.add(mesh);

  // dark wooden plinth
  const plinthShape = roundedRectShape(440, 350, 34);
  const plinthGeo = new THREE.ExtrudeGeometry(plinthShape, {
    depth: 1.36, steps: 1, bevelEnabled: false, curveSegments: 24,
  });
  plinthGeo.rotateX(-Math.PI / 2);
  plinthGeo.translate(0, -1.42, 0);
  const plinth = new THREE.Mesh(plinthGeo, m.plinth);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  terrainGroup.add(plinth);

  // thin brass band just below the terrain edge
  const trimGeo = new THREE.ExtrudeGeometry(roundedRectShape(444, 354, 36), {
    depth: 0.11, steps: 1, bevelEnabled: false, curveSegments: 24,
  });
  trimGeo.rotateX(-Math.PI / 2);
  trimGeo.translate(0, -0.15, 0);
  const trim = new THREE.Mesh(trimGeo, m.plinthTrim);
  trim.castShadow = false;
  trim.receiveShadow = false;
  terrainGroup.add(trim);

  // a soft shadow catcher below the floating model
  const catcher = new THREE.Mesh(new THREE.PlaneGeometry(1000, 880), m.shadow);
  catcher.rotation.x = -Math.PI / 2;
  catcher.position.y = -1.67;
  catcher.receiveShadow = true;
  scene.add(catcher);
}

function buildMoat(waterGroup, m) {
  const ring = CITY_RING;
  const bankOuter = offsetPolygon(ring, MOAT.outer + 0.34);
  const bankInner = offsetPolygon(ring, MOAT.inner - 0.34);
  addFlatShape(waterGroup, ringShape(bankOuter, bankInner), 0.085, m.mud, 1 / 8);
  const outer = offsetPolygon(ring, MOAT.outer);
  const inner = offsetPolygon(ring, MOAT.inner);
  addFlatShape(waterGroup, ringShape(outer, inner), 0.125, m.water, 1 / 8);
  // subtle inner embankment line
  const embankmentOuter = offsetPolygon(ring, MOAT.inner - 0.05);
  const embankmentInner = offsetPolygon(ring, MOAT.inner - 0.6);
  addFlatShape(waterGroup, ringShape(embankmentOuter, embankmentInner), 0.07, m.bank, 1 / 8);
}

function addWaterRibbon(group, points, width, opts = {}) {
  const { m, y = 0.13, bank = true, segments = 90 } = opts;
  if (bank) {
    const bankGeo = createRibbonGeometry(points, width + 0.62, {
      segments, uvLength: Math.max(2.6, width + 0.6),
    });
    const bankMesh = new THREE.Mesh(bankGeo, m.mud);
    bankMesh.position.y = y - 0.035;
    bankMesh.receiveShadow = true;
    group.add(bankMesh);
  }
  const geo = createRibbonGeometry(points, width, {
    segments, uvLength: Math.max(2.2, width),
  });
  const mesh = new THREE.Mesh(geo, m.water);
  mesh.position.y = y;
  mesh.receiveShadow = true;
  mesh.renderOrder = 2;
  group.add(mesh);
  return mesh;
}

function makeBoat(m, scale = 1) {
  const g = new THREE.Group();
  // pointed river boat, forward = local +z
  const plan = new THREE.Shape();
  plan.moveTo(0, -0.62);
  plan.quadraticCurveTo(0.22, -0.4, 0.26, -0.12);
  plan.lineTo(0.23, 0.28);
  plan.quadraticCurveTo(0.16, 0.5, 0.1, 0.6);
  plan.lineTo(-0.1, 0.6);
  plan.quadraticCurveTo(-0.16, 0.5, -0.23, 0.28);
  plan.lineTo(-0.26, -0.12);
  plan.quadraticCurveTo(-0.22, -0.4, 0, -0.62);
  const hullGeo = new THREE.ExtrudeGeometry(plan, { depth: 0.2, bevelEnabled: false, curveSegments: 8 });
  hullGeo.rotateX(-Math.PI / 2);
  hullGeo.translate(0, 0.02, 0);
  const hull = new THREE.Mesh(hullGeo, m.wood);
  hull.castShadow = true;
  g.add(hull);
  // gunwales
  addBox(g, 0.49, 0.045, 0.9, m.woodDark, 0, 0.21, 0, { cast: false });
  addBox(g, 0.36, 0.04, 0.68, m.woodBeam, 0, 0.245, 0, { cast: false });
  // bamboo / cloth awning
  const awning = new THREE.Mesh(createGableRoofGeometry(0.48, 0.52, 0.18, 0.03), m.clothCream);
  awning.position.set(0, 0.25, 0.02);
  awning.castShadow = true;
  g.add(awning);
  addBox(g, 0.035, 0.48, 0.035, m.woodDark, 0, 0.39, 0.42, { cast: false });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, 1.4, 5), m.woodDark);
  pole.rotation.x = 0.4;
  pole.position.set(0.14, 0.72, 0.15);
  pole.castShadow = true;
  g.add(pole);
  g.scale.setScalar(scale);
  return g;
}

function addLotusInstances(group, m, lake) {
  const rand = mulberry32(lake.seed * 17 + 3);
  const padCount = lake.pads ?? 74;
  const flowerCount = lake.flowers ?? 20;
  const flowerEvery = lake.flowerEvery ?? 7;
  const padGeo = new THREE.CircleGeometry(0.22, 8);
  padGeo.rotateX(-Math.PI / 2);
  const pads = new THREE.InstancedMesh(padGeo, m.lotus, padCount);
  const flowerGeo = new THREE.SphereGeometry(0.075, 6, 5);
  const flowers = new THREE.InstancedMesh(flowerGeo, m.lotusPink, flowerCount);
  const matrix = new THREE.Matrix4();
  const quat = new THREE.Quaternion();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3();
  const color = new THREE.Color();
  const [cx, cz] = lake.center;
  const [rx, rz] = lake.radii;
  let placed = 0;
  let f = 0;
  let guard = 0;
  while (placed < padCount && guard++ < padCount * 6) {
    const a = rand() * TAU;
    const rr = Math.sqrt(rand()) * 0.86;
    const x = cx + Math.cos(a) * rx * rr;
    const z = cz + Math.sin(a) * rz * rr;
    // leave the north/east drinking edge readable, and skip an island zone
    if (Math.hypot((x - cx) / rx, (z - cz) / rz) < 0.2) continue;
    const scale = 0.65 + rand() * 0.8;
    pos.set(x, 0.155 + rand() * 0.015, z);
    quat.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rand() * TAU);
    scl.set(scale, 1, scale);
    matrix.compose(pos, quat, scl);
    pads.setMatrixAt(placed, matrix);
    const green = 0.72 + rand() * 0.28;
    color.setRGB(0.32 * green, 0.5 * green, 0.28 * green);
    pads.setColorAt(placed, color);
    if (placed % flowerEvery === 0 && f < flowerCount) {
      pos.y = 0.22;
      scl.setScalar(0.7 + rand() * 0.5);
      matrix.compose(pos, quat, scl);
      flowers.setMatrixAt(f, matrix);
      f++;
    }
    placed++;
  }
  pads.count = placed;
  flowers.count = f;
  pads.instanceMatrix.needsUpdate = true;
  flowers.instanceMatrix.needsUpdate = true;
  if (pads.instanceColor) pads.instanceColor.needsUpdate = true;
  group.add(pads);
  group.add(flowers);
}

function buildLakes(waterGroup, m) {
  const polys = {};
  const islands = {};

  // 逍遥津（嘉庆城图城内东北隅"窦家池"位置）
  const xyBank = lakePolygon(LAKES.xiaoyao.center, [LAKES.xiaoyao.radii[0] * 1.06, LAKES.xiaoyao.radii[1] * 1.06], LAKES.xiaoyao.seed, 72, 0.11);
  addFlatShape(waterGroup, shapeFromPlan(xyBank), 0.095, m.mud, 1 / 8);
  const xy = lakePolygon(LAKES.xiaoyao.center, LAKES.xiaoyao.radii, LAKES.xiaoyao.seed, 72, 0.11);
  polys.xiaoyao = xy;
  addFlatShape(waterGroup, shapeFromPlan(xy), 0.125, m.water, 1 / 8);
  addLotusInstances(waterGroup, m, LAKES.xiaoyao);

  // small pavilion island in 逍遥津
  const xyIslandCenter = [LAKES.xiaoyao.center[0], LAKES.xiaoyao.center[1] + 1];
  const xyIslandRadii = [4.4, 2.7];
  const xyIsland = lakePolygon(xyIslandCenter, xyIslandRadii, 41, 48, 0.05);
  islands.xiaoyao = { center: xyIslandCenter, radii: xyIslandRadii, points: xyIsland, y: 0.17 };
  addFlatShape(waterGroup, shapeFromPlan(lakePolygon(xyIslandCenter, [xyIslandRadii[0] * 1.1, xyIslandRadii[1] * 1.1], 42, 48, 0.05)), 0.165, m.mud, 1 / 8);
  addFlatShape(waterGroup, shapeFromPlan(xyIsland), 0.18, m.field, 1 / 8);

  // 金斗圩：嘉庆城图所绘城西水面
  const jdwBank = lakePolygon(LAKES.jindouwei.center, [LAKES.jindouwei.radii[0] * 1.06, LAKES.jindouwei.radii[1] * 1.06], LAKES.jindouwei.seed, 72, 0.07);
  addFlatShape(waterGroup, shapeFromPlan(jdwBank), 0.095, m.mud, 1 / 8);
  const jdw = lakePolygon(LAKES.jindouwei.center, LAKES.jindouwei.radii, LAKES.jindouwei.seed, 72, 0.07);
  polys.jindouwei = jdw;
  addFlatShape(waterGroup, shapeFromPlan(jdw), 0.125, m.water, 1 / 8);
  addLotusInstances(waterGroup, m, LAKES.jindouwei);

  // 包河与香花墩：包河是南薰门外偏东、城东南段护城河局部展宽的河湾。
  // 只要水面略高于主护城河，沙洲即可在原有护城河水面和展宽水面上叠出；
  // 不再从远处另建独立湖塘或引水沟。
  const bgBank = lakePolygon(LAKES.baogong.center, [LAKES.baogong.radii[0] * 1.06, LAKES.baogong.radii[1] * 1.06], LAKES.baogong.seed, 72, 0.08);
  addFlatShape(waterGroup, shapeFromPlan(bgBank), 0.095, m.mud, 1 / 8);
  const bg = lakePolygon(LAKES.baogong.center, LAKES.baogong.radii, LAKES.baogong.seed, 72, 0.08);
  polys.baogong = bg;
  addFlatShape(waterGroup, shapeFromPlan(bg), 0.128, m.water, 1 / 8);
  addLotusInstances(waterGroup, m, LAKES.baogong);
  const xhd = lakePolygon(LAKES.xianghuadun.center, LAKES.xianghuadun.radii, LAKES.xianghuadun.seed, 48, 0.045);
  islands.baogong = { center: LAKES.xianghuadun.center, radii: LAKES.xianghuadun.radii, points: xhd, y: 0.19 };
  addFlatShape(waterGroup, shapeFromPlan(lakePolygon(LAKES.xianghuadun.center, [LAKES.xianghuadun.radii[0] * 1.12, LAKES.xianghuadun.radii[1] * 1.12], LAKES.xianghuadun.seed + 1, 48, 0.045)), 0.17, m.mud, 1 / 8);
  addFlatShape(waterGroup, shapeFromPlan(xhd), 0.19, m.field, 1 / 8);

  // 清嘉庆版不把仅在明万历图见到的放生池列为确定水景；如清版数据未启用该池，就不生成它。
  const fsc = LAKES.fangshengchi;
  if (fsc) {
    const fscBank = lakePolygon(fsc.center, [fsc.radii[0] * 1.07, fsc.radii[1] * 1.07], fsc.seed + 1, 48, 0.06);
    addFlatShape(waterGroup, shapeFromPlan(fscBank), 0.086, m.stoneDark, 1 / 8);
    const fscInner = lakePolygon(fsc.center, [fsc.radii[0] * 0.96, fsc.radii[1] * 0.94], fsc.seed + 2, 48, 0.06);
    addFlatShape(waterGroup, shapeFromPlan(fscInner), 0.098, m.mud, 1 / 8);
    const fscWater = lakePolygon(fsc.center, fsc.radii, fsc.seed, 48, 0.06);
    polys.fangshengchi = fscWater;
    addFlatShape(waterGroup, shapeFromPlan(fscWater), 0.126, m.water, 1 / 8);
    addLotusInstances(waterGroup, m, fsc);
  }

  return { polys, islands };
}

function buildWater(waterGroup, scene, m, textures) {
  buildMoat(waterGroup, m);
  addWaterRibbon(waterGroup, WATERWAYS.jindou, WATERWAYS.jindouWidth, { m, y: 0.14, segments: 170 });
  addWaterRibbon(waterGroup, WATERWAYS.jiuqu, WATERWAYS.jiuquWidth, { m, y: 0.13, segments: 180 });
  addWaterRibbon(waterGroup, WATERWAYS.westMain, 2.35, { m, y: 0.125, segments: 80 });
  addWaterRibbon(waterGroup, WATERWAYS.westTributary, 1.3, { m, y: 0.125, segments: 80 });
  // 南淝河干流：上游来水接入北护城河（西北口），在环城水带内沿北、东段流过，
  // 过大东门后不久便折东流出（不是城东南角出濠）。环内的北、东水面由 buildMoat 画成同一片连续水域，不再另开平行河道。
  addWaterRibbon(waterGroup, WATERWAYS.feishuiUpstream, WATERWAYS.feishuiWidth, { m, y: 0.123, segments: 90 });
  addWaterRibbon(waterGroup, WATERWAYS.feishuiDownstream, WATERWAYS.feishuiWidth, { m, y: 0.123, segments: 110 });
  addWaterRibbon(waterGroup, WATERWAYS.silihe, WATERWAYS.siliheWidth, { m, y: 0.122, segments: 72 });
  addWaterRibbon(waterGroup, WATERWAYS.banqiaohe, WATERWAYS.banqiaoheWidth, { m, y: 0.122, segments: 60 });

  const lakes = buildLakes(waterGroup, m);

  // moving boats
  const movingBoats = [];
  const jindouCurve = samplePolyline(WATERWAYS.jindou, 170).curve;
  const jindouReverse = samplePolyline([...WATERWAYS.jindou].reverse(), 170).curve;
  const riverBoats = [
    { curve: jindouCurve, t: 0.13, speed: 0.0052, lateral: 0.35, scale: 0.8 },
    { curve: jindouReverse, t: 0.4, speed: 0.0041, lateral: -0.25, scale: 0.7 },
    { curve: jindouCurve, t: 0.62, speed: 0.0047, lateral: -0.4, scale: 0.76 },
    { curve: jindouReverse, t: 0.8, speed: 0.0035, lateral: 0.3, scale: 0.68 },
  ];
  for (const b of riverBoats) {
    const boat = makeBoat(m, b.scale);
    waterGroup.add(boat);
    movingBoats.push({ ...b, group: boat, y: 0.14 });
  }
  // boats circling the lakes
  const jdwLoop = new THREE.CatmullRomCurve3(
    [[-88, -67], [-82, -72], [-73, -67], [-73, -61], [-80, -58], [-88, -62]].map(([x, z]) => new THREE.Vector3(x, 0, z)),
    true, 'centripetal',
  );
  const bgLoop = new THREE.CatmullRomCurve3(
    [[52.5, 113.1], [57.7, 121.2], [68.9, 120.3], [74.1, 114], [68.1, 107.7], [55.9, 108.6]].map(([x, z]) => new THREE.Vector3(x, 0, z)),
    true, 'centripetal',
  );
  const lakeBoats = [
    { curve: jdwLoop, t: 0.1, speed: 0.016, lateral: 0, scale: 0.9 },
    { curve: jdwLoop, t: 0.55, speed: 0.012, lateral: 0.25, scale: 0.72 },
    { curve: bgLoop, t: 0.3, speed: 0.02, lateral: 0, scale: 0.75 },
  ];
  for (const b of lakeBoats) {
    const boat = makeBoat(m, b.scale);
    waterGroup.add(boat);
    movingBoats.push({ ...b, group: boat, y: 0.14 });
  }

  return { movingBoats, lakes, jindouCurve };
}

function addRoad(group, points, width, y, material, uvLength, segments = 48) {
  const geo = createRibbonGeometry(points, width, { segments, uvLength: uvLength ?? width });
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.y = y;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function buildRoads(roadGroup, m, gateFrames) {
  ROADS.forEach((road, index) => {
    const y = 0.038 + index * 0.0006;
    addRoad(roadGroup, road.points, road.width + 0.55, 0.021, m.roadUnderlay, road.width, 50);
    addRoad(roadGroup, road.points, road.width, y, m.road, road.width * 1.06, 50);
    if (road.primary) {
      // very subtle crop strip along the middle to relieve the texture
      // (left as texture only to avoid an over-modern centreline)
    }
  });

  EXTERNAL_ROADS.forEach((road, index) => {
    const f = gateFrames[road.fromGate];
    if (!f) return;
    const start = [
      f.x + f.nx * (MOAT.outer + 0.72),
      f.z + f.nz * (MOAT.outer + 0.72),
    ];
    const pts = [start, ...road.points.slice(1)];
    const y = 0.033 + index * 0.0004;
    addRoad(roadGroup, pts, road.width + 0.5, 0.02, m.roadUnderlay, road.width, 55);
    addRoad(roadGroup, pts, road.width, y, m.road, road.width * 1.1, 55);
  });

  // bridges over 金斗河
  for (const b of WATERWAYS.jindouBridges) {
    if (b.type === 'pontoon') {
      addPontoonBridge(roadGroup, {
        x: b.x, z: b.z, ry: b.rotation, span: b.span, width: b.width, materials: m,
      });
    } else {
      addArchBridge(roadGroup, {
        x: b.x, z: b.z, ry: b.rotation, span: b.span + 1.1, width: b.width + 0.15,
        rise: 0.45, arches: 1, materials: m, y: 0.07,
      });
    }
  }

  // 九曲水上的九座旧桥：嘉庆县志列其桥序，今地据《合肥城的“水”与“桥”》所述街道交点拟合。
  for (const b of WATERWAYS.jiuquBridges) {
    addArchBridge(roadGroup, {
      x: b.x, z: b.z, ry: b.rotation, span: b.span + 0.7, width: b.width + 0.1,
      rise: 0.28, arches: 1, materials: m, y: 0.075,
    });
  }

}

export function buildGround(scene, groups, m, textures, gateFrames) {
  createTerrain(scene, groups.terrain, m);
  const waterResult = buildWater(groups.water, scene, m, textures);
  buildRoads(groups.roads, m, gateFrames);
  return waterResult;
}
