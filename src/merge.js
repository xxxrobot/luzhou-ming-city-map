import * as THREE from 'three';

/**
 * Merge static meshes under one hotspot root by material.
 * Animated banners and transparent surfaces are left untouched. This keeps
 * picking (the root carries the hotspot id) and layer visibility intact.
 */
export function mergeStaticMeshes(root) {
  if (!root || !root.isGroup) return 0;
  root.updateWorldMatrix(true, true);
  const rootInverse = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const buckets = new Map();

  root.traverse((object) => {
    if (!object.isMesh || object.isInstancedMesh) return;
    if (object.userData && (object.userData.isBanner || object.userData.noMerge)) return;
    if (object.children.length > 0) return;
    const material = object.material;
    if (!material || Array.isArray(material) || material.transparent) return;
    const geometry = object.geometry;
    if (!geometry || !geometry.attributes) return;
    const names = Object.keys(geometry.attributes).sort();
    if (names.length !== 3 || names[0] !== 'normal' || names[1] !== 'position' || names[2] !== 'uv') return;

    const key = `${material.uuid}|${object.castShadow ? 1 : 0}|${object.receiveShadow ? 1 : 0}`;
    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = {
        material,
        castShadow: object.castShadow,
        receiveShadow: object.receiveShadow,
        geos: [],
        meshes: [],
      };
      buckets.set(key, bucket);
    }
    const baked = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    const relative = new THREE.Matrix4().multiplyMatrices(rootInverse, object.matrixWorld);
    baked.applyMatrix4(relative);
    bucket.geos.push(baked);
    bucket.meshes.push(object);
  });

  let mergedCount = 0;
  for (const bucket of buckets.values()) {
    if (bucket.meshes.length < 2) {
      bucket.geos.forEach((geometry) => geometry.dispose());
      continue;
    }
    let vertexCount = 0;
    for (const geometry of bucket.geos) vertexCount += geometry.attributes.position.count;
    const positions = new Float32Array(vertexCount * 3);
    const normals = new Float32Array(vertexCount * 3);
    const uvs = new Float32Array(vertexCount * 2);
    let offset = 0;
    for (const geometry of bucket.geos) {
      const count = geometry.attributes.position.count;
      positions.set(geometry.attributes.position.array, offset * 3);
      normals.set(geometry.attributes.normal.array, offset * 3);
      uvs.set(geometry.attributes.uv.array, offset * 2);
      offset += count;
    }
    const mergedGeometry = new THREE.BufferGeometry();
    mergedGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    mergedGeometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    mergedGeometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    mergedGeometry.computeBoundingBox();
    mergedGeometry.computeBoundingSphere();

    for (const mesh of bucket.meshes) {
      if (mesh.parent) mesh.parent.remove(mesh);
    }
    const mergedMesh = new THREE.Mesh(mergedGeometry, bucket.material);
    mergedMesh.name = 'merged-static';
    mergedMesh.castShadow = bucket.castShadow;
    mergedMesh.receiveShadow = bucket.receiveShadow;
    root.add(mergedMesh);
    mergedCount++;
    bucket.geos.forEach((geometry) => geometry.dispose());
  }
  return mergedCount;
}
