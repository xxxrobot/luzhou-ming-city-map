import * as THREE from 'three';

export const TAU = Math.PI * 2;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/** Signed area for a polygon in (x,z) plan coordinates. Positive = clockwise on screen (z down). */
export function signedArea(points) {
  let a = 0;
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const q = points[(i + 1) % points.length];
    a += p.x * q.z - q.x * p.z;
  }
  return a / 2;
}

export function polygonCentroid(points) {
  let cx = 0, cz = 0, a = 0;
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const q = points[(i + 1) % points.length];
    const f = p.x * q.z - q.x * p.z;
    a += f;
    cx += (p.x + q.x) * f;
    cz += (p.z + q.z) * f;
  }
  if (Math.abs(a) < 1e-9) {
    return { x: points.reduce((s, p) => s + p.x, 0) / points.length, z: points.reduce((s, p) => s + p.z, 0) / points.length };
  }
  return { x: cx / (3 * a), z: cz / (3 * a) };
}

function intersectLines(p, r, q, s) {
  const denom = r.x * s.z - r.z * s.x;
  if (Math.abs(denom) < 1e-8) return null;
  const dx = q.x - p.x;
  const dz = q.z - p.z;
  const t = (dx * s.z - dz * s.x) / denom;
  return { x: p.x + r.x * t, z: p.z + r.z * t };
}

/** Offset a closed polygon by distance. Positive distance grows the polygon. */
export function offsetPolygon(points, distance) {
  const area = signedArea(points);
  const sign = area >= 0 ? 1 : -1;
  const n = points.length;
  const lines = [];
  for (let i = 0; i < n; i++) {
    const p = points[i];
    const q = points[(i + 1) % n];
    const dx = q.x - p.x;
    const dz = q.z - p.z;
    const len = Math.hypot(dx, dz) || 1;
    const nx = (dz / len) * sign;
    const nz = (-dx / len) * sign;
    lines.push({
      point: { x: p.x + nx * distance, z: p.z + nz * distance },
      dir: { x: dx, z: dz },
    });
  }
  const out = [];
  for (let i = 0; i < n; i++) {
    const prev = lines[(i - 1 + n) % n];
    const cur = lines[i];
    const hit = intersectLines(prev.point, prev.dir, cur.point, cur.dir);
    if (hit) {
      out.push(hit);
    } else {
      const ux = cur.dir.x;
      const uz = cur.dir.z;
      const len = Math.hypot(ux, uz) || 1;
      out.push({ x: points[i].x + (uz / len) * distance * sign, z: points[i].z - (ux / len) * distance * sign });
    }
  }
  return out;
}

export function pointInPolygon(x, z, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x, zi = poly[i].z;
    const xj = poly[j].x, zj = poly[j].z;
    if (((zi > z) !== (zj > z)) && (x < (xj - xi) * (z - zi) / (zj - zi) + xi)) {
      inside = !inside;
    }
  }
  return inside;
}

export function distancePointToSegment(px, pz, a, b) {
  const vx = b.x - a.x;
  const vz = b.z - a.z;
  const len2 = vx * vx + vz * vz;
  let t = len2 > 0 ? ((px - a.x) * vx + (pz - a.z) * vz) / len2 : 0;
  t = clamp(t, 0, 1);
  const cx = a.x + vx * t;
  const cz = a.z + vz * t;
  return Math.hypot(px - cx, pz - cz);
}

export function distanceToPolyline(x, z, points, closed = false) {
  let min = Infinity;
  const n = points.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = points[i];
    const b = points[(i + 1) % n];
    const d = distancePointToSegment(x, z, a, b);
    if (d < min) min = d;
  }
  return min;
}

export function distanceToPolygonEdge(x, z, poly) {
  return distanceToPolyline(x, z, poly, true);
}

function catmullRomPoints(points, samples) {
  const v = points.map((p) => new THREE.Vector3(p[0] ?? p.x, 0, p[1] ?? p.z));
  const curve = new THREE.CatmullRomCurve3(v, false, 'centripetal', 0.5);
  return { curve, pts: curve.getPoints(samples), total: curve.getLength() };
}

export function samplePolyline(points, samples) {
  const { curve, pts } = catmullRomPoints(points, samples);
  return { curve, points: pts };
}

/**
 * A flat ribbon along a polyline / gently smoothed curve.
 * Returns BufferGeometry with UVs. By default u = distance/uvLength and v across 0..1.
 */
export function createRibbonGeometry(points, width, opts = {}) {
  const sampleCount = opts.segments ?? Math.max(12, Math.ceil((width + 1) * 0) + 28);
  const { curve } = catmullRomPoints(points, sampleCount);
  const total = curve.getLength();
  const uvLength = opts.uvLength ?? 4;
  const acrossUV = opts.acrossUV ?? false;
  const uvWidth = opts.uvWidth ?? 8;
  const positions = [];
  const uvs = [];
  const indices = [];
  let distance = 0;
  let prev = curve.getPointAt(0);
  const n = sampleCount;

  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const p = curve.getPointAt(t);
    const tan = curve.getTangentAt(t);
    const len = Math.hypot(tan.x, tan.z) || 1;
    const nx = -tan.z / len;
    const nz = tan.x / len;
    if (i > 0) distance += p.distanceTo(prev);
    prev = p;
    const half = typeof width === 'function' ? width(t) / 2 : width / 2;
    positions.push(p.x + nx * half, opts.y ?? 0, p.z + nz * half);
    positions.push(p.x - nx * half, opts.y ?? 0, p.z - nz * half);
    uvs.push(distance / uvLength, acrossUV ? 0 : 0);
    uvs.push(distance / uvLength, acrossUV ? (width / uvWidth) : 1);
    if (i < n) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, c, b, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.userData.totalLength = total;
  return geo;
}

export function roundedRectShape(width, height, radius) {
  const x = -width / 2;
  const y = -height / 2;
  const s = new THREE.Shape();
  s.moveTo(x + radius, y);
  s.lineTo(x + width - radius, y);
  s.quadraticCurveTo(x + width, y, x + width, y + radius);
  s.lineTo(x + width, y + height - radius);
  s.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  s.lineTo(x + radius, y + height);
  s.quadraticCurveTo(x, y + height, x, y + height - radius);
  s.lineTo(x, y + radius);
  s.quadraticCurveTo(x, y, x + radius, y);
  return s;
}

export function shapeGeometryToGround(shape, y = 0) {
  const geo = new THREE.ShapeGeometry(shape);
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, y, 0);
  return geo;
}

/**
 * Curved Chinese hip roof (庑殿/攒尖). Width must be >= depth.
 * The roof rises from a curved eave to a central ridge, with gently lifted corners.
 */
export function createCurvedRoofGeometry(width, depth, height, opts = {}) {
  const W = width + 2 * (opts.overhang ?? 0.55);
  const D = depth + 2 * (opts.overhang ?? 0.55);
  const segU = opts.segmentsU ?? 26;
  const segV = opts.segmentsV ?? 16;
  const cornerLift = opts.cornerLift ?? Math.min(W, D) * 0.055;
  const h = Math.max(W, 1);
  const d = Math.max(D, 1);
  const ridgeHalf = Math.max(0, (h - d) / 2);
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let j = 0; j <= segV; j++) {
    const v = (j / segV) * 2 - 1;
    for (let i = 0; i <= segU; i++) {
      const u = (i / segU) * 2 - 1;
      let t;
      if (h >= d * 0.999) {
        t = Math.max(Math.abs(v), Math.max(0, Math.abs(u) * (h / 2) - ridgeHalf) / (d / 2));
      } else {
        const ridgeHalfZ = (d - h) / 2;
        t = Math.max(Math.abs(u), Math.max(0, Math.abs(v) * (d / 2) - ridgeHalfZ) / (h / 2));
      }
      t = clamp(t, 0, 1);
      const corner = Math.pow(Math.abs(u), 4) * Math.pow(Math.abs(v), 4);
      const lift = cornerLift * Math.pow(t, 5) * corner;
      const flare = 0.028 * corner * t * t;
      const x = u * (h / 2) * (1 + flare);
      const z = v * (d / 2) * (1 + flare);
      let y;
      if (h >= d * 0.999) {
        y = height * (1 - Math.pow(t, 1.35)) + lift;
      } else {
        y = height * (1 - Math.pow(t, 1.35)) + lift;
      }
      positions.push(x, y, z);
      uvs.push(x * 0.62, z * 0.62);
    }
  }
  for (let j = 0; j < segV; j++) {
    for (let i = 0; i < segU; i++) {
      const a = j * (segU + 1) + i;
      const b = a + 1;
      const c = a + segU + 1;
      const dd = c + 1;
      // Winding chosen so normals point upward for the mostly horizontal roof planes.
      indices.push(a, b, c, b, dd, c);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Closed gable roof with a slight eave overhang; unit footprint 1 x 1. */
export function createGableRoofGeometry(width = 1, depth = 1, height = 0.55, overhang = 0.16) {
  const w = width / 2 + overhang;
  const d = depth / 2 + overhang;
  const h = height;
  const pos = [];
  const uv = [];
  const tri = (a, b, c, ua, ub, uc) => {
    pos.push(...a, ...b, ...c);
    uv.push(...ua, ...ub, ...uc);
  };
  const eL = [-w, 0, d], eR = [w, 0, d], rL = [-w, h, 0], rR = [w, h, 0];
  const bL = [-w, 0, -d], bR = [w, 0, -d];
  // south slope
  tri(eL, rL, eR, [0, 0], [0, 1], [1, 0]);
  tri(eR, rL, rR, [1, 0], [0, 1], [1, 1]);
  // north slope
  tri(bR, rR, bL, [0, 0], [0, 1], [1, 0]);
  tri(bL, rR, rL, [1, 0], [0, 1], [1, 1]);
  // gable ends (roof-colored in the instanced version)
  tri(eL, bL, rL, [0, 0], [1, 0], [0.5, 1]);
  tri(eR, rR, bR, [0, 0], [0.5, 1], [1, 0]);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  return geo;
}

/** Gate / tower base with an arched opening that reaches the ground. */
export function createArchBaseGeometry(width, height, depth, archWidth, archSpring, opts = {}) {
  const r = archWidth / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(-r, 0);
  shape.lineTo(-r, archSpring);
  shape.absarc(0, archSpring, r, Math.PI, 0, true);
  shape.lineTo(r, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(width / 2, height);
  shape.lineTo(-width / 2, height);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    steps: 1,
    bevelEnabled: false,
    curveSegments: 16,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

/** A timber doorway/arch infill: rectangle with semicircular top. */
export function createArchShape(width, height, depth = 0.1) {
  const r = width / 2;
  const spring = Math.max(0, height - r);
  const shape = new THREE.Shape();
  shape.moveTo(-r, 0);
  shape.lineTo(-r, spring);
  shape.absarc(0, spring, r, Math.PI, 0, true);
  shape.lineTo(r, 0);
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 16 });
}

export function makeArcWall(points, closed = true) {
  return points;
}

export function setGeometryUVFromXZ(geo, scale = 1 / 10) {
  const pos = geo.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = pos.getX(i) * scale;
    uv[i * 2 + 1] = pos.getZ(i) * scale;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}

/** shape from (x,z) array in world plan coordinates. */
export function shapeFromPlan(points) {
  // Shape geometry is authored in XY and rotated -90° about X; use -z for shape Y
  // so that world z equals the supplied plan coordinate.
  const s = new THREE.Shape();
  points.forEach((p, i) => {
    const x = p.x ?? p[0];
    const z = p.z ?? p[1];
    if (i === 0) s.moveTo(x, -z);
    else s.lineTo(x, -z);
  });
  s.closePath();
  return s;
}

export function pathFromPlan(points) {
  const p = new THREE.Path();
  points.forEach((pt, i) => {
    const x = pt.x ?? pt[0];
    const z = pt.z ?? pt[1];
    if (i === 0) p.moveTo(x, -z);
    else p.lineTo(x, -z);
  });
  p.closePath();
  return p;
}

export function createFlatShapeGeometry(shape, y = 0, uvScale = 1 / 10) {
  const geo = new THREE.ShapeGeometry(shape, 24);
  // ShapeGeometry lies in XY; map Y to Z, then flip to face up.
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, y, 0);
  setGeometryUVFromXZ(geo, uvScale);
  return geo;
}

export function disposeObject(root) {
  root.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
  });
}
