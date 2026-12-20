import * as THREE from 'three';
import { CITY_RING, GATE_SPECS, WATER_GATES, WORLD } from './layout.js';
import { createAllTextures, createTerrainTexture } from './textures.js';
import { createMaterials } from './materials.js';
import { buildFortifications } from './fortifications.js';
import { buildGround } from './ground.js';
import { buildSites } from './sites.js';
import { buildSettlement } from './settlement.js';
import { addArchBridge } from './bridges.js';
import { mergeStaticMeshes } from './merge.js';

export function buildCity(scene) {
  const t0 = performance.now();
  const textures = createAllTextures();
  textures.terrain = createTerrainTexture(WORLD, CITY_RING);
  const materials = createMaterials(textures);

  const groups = {
    terrain: new THREE.Group(),
    water: new THREE.Group(),
    roads: new THREE.Group(),
    houses: new THREE.Group(),
    sites: new THREE.Group(),
    trees: new THREE.Group(),
  };
  groups.terrain.name = '地形与底座';
  groups.water.name = '水系';
  groups.roads.name = '街巷与桥梁';
  groups.houses.name = '坊巷民居';
  groups.sites.name = '官署寺观';
  groups.trees.name = '林木';
  Object.values(groups).forEach((g) => scene.add(g));

  // 城垣、七门、水关
  const fort = buildFortifications({
    ring: CITY_RING,
    gateSpecs: GATE_SPECS,
    waterGateSpecs: WATER_GATES,
    materials,
    textures,
    parent: scene,
  });
  groups.walls = fort.group;
  groups.walls.name = '城垣';
  // buildFortifications added the group directly to the scene; keep a reference in the layer map.

  const ground = buildGround(scene, groups, materials, textures, fort.gates);

  // 肥宁桥：水西门外，三拱石桥
  addArchBridge(groups.roads, {
    x: -114, z: -55, y: 0.055, ry: 0,
    span: 11.2, width: 3.2, rise: 0.78, arches: 3, materials, mat: materials.stoneLight,
  });

  const sites = buildSites({
    sitesGroup: groups.sites,
    housesGroup: groups.houses,
    lakeInfo: ground.lakes,
    materials,
  });

  const settlement = buildSettlement({
    housesGroup: groups.houses,
    treesGroup: groups.trees,
    materials,
    siteTrees: sites.treeRequests,
    hamlets: sites.hamlets,
    gateFrames: fort.gates,
  });

  // Collapse the many small architectural meshes into per-material buffers.
  // Each hotspot keeps its root group so raycasting and layer toggles still work.
  let mergedBatches = 0;
  for (const layerName of ['walls', 'sites', 'houses', 'roads']) {
    const layer = groups[layerName];
    if (!layer) continue;
    for (const child of [...layer.children]) {
      if (child.isGroup) mergedBatches += mergeStaticMeshes(child);
    }
  }

  // selectable roots for 3D raycasting
  const selectableRoots = [];
  const collect = (group) => {
    for (const child of group.children) {
      if (child.userData && child.userData.hotspotId) selectableRoots.push(child);
    }
  };
  collect(groups.walls);
  collect(groups.sites);
  collect(groups.houses);

  const buildMs = performance.now() - t0;
  return {
    groups,
    materials,
    textures,
    gateFrames: fort.gates,
    water: ground,
    siteRoots: sites.roots,
    selectableRoots,
    stats: {
      wallSegments: fort.stats.wallSegments,
      gates: fort.stats.gates,
      waterGates: fort.stats.waterGates,
      merlons: fort.stats.merlons,
      townHouses: settlement.townHouseCount,
      hamletHouses: settlement.hamletHouseCount,
      trees: settlement.treeCount,
      mergedBatches,
      buildMs: Math.round(buildMs),
    },
  };
}


