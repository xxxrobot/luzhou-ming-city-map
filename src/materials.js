import * as THREE from 'three';

function repeatTexture(texture, x, y) {
  const t = texture.clone();
  t.repeat.set(x, y);
  t.needsUpdate = true;
  return t;
}

export function createMaterials(textures) {
  const std = (params) => new THREE.MeshStandardMaterial(params);
  const physical = (params) => new THREE.MeshPhysicalMaterial(params);

  return {
    raw: textures,
    terrain: std({ map: textures.terrain, roughness: 1, metalness: 0 }),
    plinth: std({ color: 0x2b2018, roughness: 0.64, metalness: 0.08 }),
    plinthTrim: std({ color: 0xb08a4f, roughness: 0.36, metalness: 0.72 }),
    shadow: new THREE.ShadowMaterial({ color: 0x081312, opacity: 0.3 }),

    stone: std({ color: 0xa7a08f, roughness: 0.93 }),
    stoneLight: std({ color: 0xbdb5a2, roughness: 0.9 }),
    stoneDark: std({ color: 0x767164, roughness: 0.95 }),
    courtyard: std({ map: repeatTexture(textures.road, 1, 1), color: 0xd9d2c1, roughness: 0.96 }),
    courtyardLight: std({ color: 0xbeb5a0, roughness: 0.96 }),

    brickBase: std({ map: textures.brick, color: 0xffffff, roughness: 0.96 }),
    brickGate: std({
      map: repeatTexture(textures.brick, 1 / 3.0, 1 / 1.2),
      color: 0xe8e0d0,
      roughness: 0.95,
    }),
    brickDark: std({ color: 0x5d5b50, roughness: 0.96 }),
    brickInstance: std({ map: repeatTexture(textures.brick, 1, 1), color: 0xd8d0c0, roughness: 0.96 }),

    plaster: std({ map: textures.plaster, color: 0xffffff, roughness: 0.97 }),
    plasterCool: std({ map: textures.plaster, color: 0xe7e6df, roughness: 0.97 }),
    plasterWarm: std({ map: textures.plaster, color: 0xf0ddc2, roughness: 0.97 }),
    plasterInstanced: std({ map: repeatTexture(textures.plaster, 1, 1), color: 0xffffff, roughness: 0.97 }),

    roof: std({
      map: textures.roof,
      color: 0xffffff,
      roughness: 0.64,
      metalness: 0.14,
      side: THREE.DoubleSide,
    }),
    roofSolid: std({ color: 0x2e3839, roughness: 0.62, metalness: 0.18 }),
    roofInstanced: std({
      map: repeatTexture(textures.roof, 1.2, 1.2),
      color: 0xffffff,
      roughness: 0.72,
      metalness: 0.1,
      side: THREE.DoubleSide,
    }),
    roofBamboo: std({ color: 0x9a8459, roughness: 0.95 }),

    woodDark: std({ map: textures.wood, color: 0xffffff, roughness: 0.8 }),
    wood: std({ color: 0x4b2d21, roughness: 0.8 }),
    woodRed: std({ color: 0x8f3a2a, roughness: 0.72 }),
    woodDeepRed: std({ color: 0x6f2a21, roughness: 0.76 }),
    woodBeam: std({ color: 0x9a5a38, roughness: 0.74 }),
    beamTeal: std({ color: 0x2f5c58, roughness: 0.76 }),
    beamBlue: std({ color: 0x33556b, roughness: 0.78 }),
    beamCream: std({ color: 0xc2aa7c, roughness: 0.8 }),

    lattice: std({
      map: textures.lattice,
      color: 0xffffff,
      emissive: 0x5b3a16,
      emissiveIntensity: 0.34,
      roughness: 0.82,
    }),
    door: std({ map: textures.door, color: 0xffffff, roughness: 0.74 }),
    doorDark: std({ color: 0x3b2218, roughness: 0.88 }),

    road: std({ map: textures.road, color: 0xf0e5cc, roughness: 0.95 }),
    roadDark: std({ map: repeatTexture(textures.road, 1.3, 2.2), color: 0xc4b596, roughness: 0.98 }),
    roadUnderlay: std({ color: 0x8f7f64, roughness: 1 }),
    field: std({ color: 0x8f9b73, roughness: 1 }),
    earth: std({ color: 0x7d7255, roughness: 1 }),

    water: physical({
      color: 0x477a75,
      roughness: 0.16,
      metalness: 0.18,
      transparent: true,
      opacity: 0.93,
      depthWrite: false,
      clearcoat: 0.5,
      clearcoatRoughness: 0.24,
      bumpMap: textures.waterBump,
      bumpScale: 0.45,
      envMapIntensity: 0.9,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
    waterSite: physical({
      color: 0x587f75,
      roughness: 0.2,
      metalness: 0.1,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      bumpMap: textures.waterBump,
      bumpScale: 0.25,
      envMapIntensity: 0.8,
      side: THREE.DoubleSide,
    }),
    bank: std({ color: 0x8b8a70, roughness: 1 }),
    mud: std({ color: 0x70694f, roughness: 1 }),

    gold: std({ color: 0xc8a158, roughness: 0.34, metalness: 0.72 }),
    bronze: std({ color: 0x81663f, roughness: 0.45, metalness: 0.62 }),
    iron: std({ color: 0x2f3435, roughness: 0.6, metalness: 0.55 }),
    black: std({ color: 0x171b1a, roughness: 0.9 }),
    brickRed: std({ color: 0x8b4d3c, roughness: 0.95 }),

    treeTrunk: std({ color: 0x5c4935, roughness: 1 }),
    canopy: std({ color: 0xffffff, roughness: 0.95 }),
    pine: std({ color: 0xffffff, roughness: 0.95 }),
    lotus: new THREE.MeshStandardMaterial({
      color: 0x5a8155,
      roughness: 0.8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.95,
    }),
    lotusPink: std({ color: 0xc17983, roughness: 0.8 }),
    cloth: std({ color: 0xa33b2b, roughness: 0.95, side: THREE.DoubleSide }),
    clothOchre: std({ color: 0xbb9149, roughness: 0.95, side: THREE.DoubleSide }),
    clothBlue: std({ color: 0x3d6474, roughness: 0.95, side: THREE.DoubleSide }),
    clothCream: std({ color: 0xd8c79e, roughness: 0.95, side: THREE.DoubleSide }),

    labelStem: new THREE.MeshBasicMaterial({ color: 0x6b5a3d, transparent: true, opacity: 0.65 }),
    ring: new THREE.MeshBasicMaterial({
      color: 0xf3d698,
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  };
}
