/**
 * Parametric Low-Poly 3D Mesh Builder & Wavefront OBJ/MTL Exporter.
 * Coordinate system (Right-Handed OBJ -> Unity native import):
 *   +Z = Forward (muzzle direction)
 *   +Y = Up
 *   -X = Weapon Right Side (ejection port / AK selector; maps to +X Right in Unity)
 *   +X = Weapon Left Side
 */

export function vecSub(a, b) {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

export function vecAdd(a, b) {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

export function vecScale(a, s) {
  return [a[0] * s, a[1] * s, a[2] * s];
}

export function vecCross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

export function vecDot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

export function vecLen(a) {
  return Math.hypot(a[0], a[1], a[2]);
}

export function vecNorm(a) {
  const l = vecLen(a);
  return l > 1e-12 ? [a[0] / l, a[1] / l, a[2] / l] : [0, 1, 0];
}

export function triArea(a, b, c) {
  return 0.5 * vecLen(vecCross(vecSub(b, a), vecSub(c, a)));
}

export function signedArea2D(pts) {
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const q = pts[(i + 1) % pts.length];
    area += p[0] * q[1] - q[0] * p[1];
  }
  return 0.5 * area;
}

function cross2D(a, b, c) {
  return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}

function pointInTri2D(p, a, b, c) {
  const c1 = cross2D(a, b, p);
  const c2 = cross2D(b, c, p);
  const c3 = cross2D(c, a, p);
  return c1 >= -1e-10 && c2 >= -1e-10 && c3 >= -1e-10;
}

function segmentsIntersect2D(a, b, c, d) {
  const d1 = cross2D(c, d, a);
  const d2 = cross2D(c, d, b);
  const d3 = cross2D(a, b, c);
  const d4 = cross2D(a, b, d);
  return (
    ((d1 > 1e-10 && d2 < -1e-10) || (d1 < -1e-10 && d2 > 1e-10)) &&
    ((d3 > 1e-10 && d4 < -1e-10) || (d3 < -1e-10 && d4 > 1e-10))
  );
}

/**
 * Bridges a clockwise hole into a counter-clockwise outer ring so the merged
 * simple polygon can be triangulated via ear-clipping.
 */
function bridgeHole(outer, hole) {
  let maxHx = -Infinity;
  let maxHi = 0;
  for (let i = 0; i < hole.length; i++) {
    if (hole[i][0] > maxHx) {
      maxHx = hole[i][0];
      maxHi = i;
    }
  }
  const M = hole[maxHi];

  // Ray from M toward +X to find nearest visible point on outer ring
  let bestT = Infinity;
  let bestEdgeIdx = -1;
  let intersectPt = null;

  for (let i = 0; i < outer.length; i++) {
    const a = outer[i];
    const b = outer[(i + 1) % outer.length];
    if ((a[1] <= M[1] && b[1] > M[1]) || (b[1] <= M[1] && a[1] > M[1])) {
      const t = (M[1] - a[1]) / (b[1] - a[1]);
      const xHit = a[0] + t * (b[0] - a[0]);
      if (xHit >= M[0] - 1e-10 && xHit < bestT) {
        bestT = xHit;
        bestEdgeIdx = i;
        intersectPt = [xHit, M[1]];
      }
    }
  }

  let candidateIdx = -1;
  if (bestEdgeIdx >= 0) {
    const a = outer[bestEdgeIdx];
    const b = outer[(bestEdgeIdx + 1) % outer.length];
    const P = a[0] >= b[0] ? a : b;
    const Pidx = a[0] >= b[0] ? bestEdgeIdx : (bestEdgeIdx + 1) % outer.length;

    // Check for any reflex outer vertices inside triangle (M, I, P)
    let bestAngle = Infinity;
    let chosenIdx = Pidx;
    for (let i = 0; i < outer.length; i++) {
      if (i === Pidx) continue;
      const v = outer[i];
      if (v[0] >= M[0] - 1e-10 && pointInTri2D(v, M, intersectPt, P)) {
        const ang = Math.abs(Math.atan2(v[1] - M[1], v[0] - M[0]));
        if (ang < bestAngle) {
          bestAngle = ang;
          chosenIdx = i;
        }
      }
    }
    candidateIdx = chosenIdx;
  } else {
    // Fallback: closest mutually visible outer vertex
    let bestDist = Infinity;
    for (let i = 0; i < outer.length; i++) {
      const v = outer[i];
      let blocked = false;
      for (let j = 0; j < outer.length; j++) {
        const j2 = (j + 1) % outer.length;
        if (j === i || j2 === i) continue;
        if (segmentsIntersect2D(M, v, outer[j], outer[j2])) {
          blocked = true;
          break;
        }
      }
      if (!blocked) {
        const d = Math.hypot(v[0] - M[0], v[1] - M[1]);
        if (d < bestDist) {
          bestDist = d;
          candidateIdx = i;
        }
      }
    }
  }

  if (candidateIdx < 0) candidateIdx = 0;

  const merged = [];
  for (let i = 0; i <= candidateIdx; i++) merged.push(outer[i]);
  for (let k = 0; k <= hole.length; k++) {
    merged.push(hole[(maxHi + k) % hole.length]);
  }
  for (let i = candidateIdx; i < outer.length; i++) merged.push(outer[i]);
  return merged;
}

/**
 * Triangulates a 2D polygon (with optional holes) using ear-clipping.
 * Returns array of [idx0, idx1, idx2] triples referencing the returned vertex array { pts, tris }.
 */
export function triangulate2D(outerPts, holes = []) {
  let outer = outerPts.map((p) => [p[0], p[1]]);
  if (signedArea2D(outer) < 0) outer.reverse();

  const normHoles = holes.map((h) => {
    const copy = h.map((p) => [p[0], p[1]]);
    if (signedArea2D(copy) > 0) copy.reverse();
    return copy;
  });

  // Sort holes by rightmost X descending before bridging
  normHoles.sort((a, b) => Math.max(...b.map((p) => p[0])) - Math.max(...a.map((p) => p[0])));
  for (const h of normHoles) {
    outer = bridgeHole(outer, h);
  }

  const n = outer.length;
  const indices = Array.from({ length: n }, (_, i) => i);
  const tris = [];

  let guard = n * n + 100;
  let i = 0;
  while (indices.length > 3 && guard-- > 0) {
    const len = indices.length;
    const iPrev = indices[(i - 1 + len) % len];
    const iCurr = indices[i % len];
    const iNext = indices[(i + 1) % len];

    const a = outer[iPrev];
    const b = outer[iCurr];
    const c = outer[iNext];

    if (cross2D(a, b, c) > 1e-10) {
      let containsOther = false;
      for (let k = 0; k < len; k++) {
        const idx = indices[k];
        if (idx === iPrev || idx === iCurr || idx === iNext) continue;
        const p = outer[idx];
        // Ignore duplicate coordinates introduced at zero-width hole bridges
        if (
          (Math.abs(p[0] - a[0]) < 1e-9 && Math.abs(p[1] - a[1]) < 1e-9) ||
          (Math.abs(p[0] - b[0]) < 1e-9 && Math.abs(p[1] - b[1]) < 1e-9) ||
          (Math.abs(p[0] - c[0]) < 1e-9 && Math.abs(p[1] - c[1]) < 1e-9)
        ) {
          continue;
        }
        if (pointInTri2D(p, a, b, c)) {
          containsOther = true;
          break;
        }
      }
      if (!containsOther) {
        tris.push([iPrev, iCurr, iNext]);
        indices.splice(i % len, 1);
        i = i % indices.length;
        continue;
      }
    }
    i = (i + 1) % len;
  }

  if (indices.length === 3) {
    const a = outer[indices[0]], b = outer[indices[1]], c = outer[indices[2]];
    if (Math.abs(cross2D(a, b, c)) > 1e-12) {
      tris.push([indices[0], indices[1], indices[2]]);
    }
  } else if (indices.length > 3) {
    throw new Error(`triangulate2D failed to clip ${indices.length} remaining vertices`);
  }

  return { pts: outer, tris };
}

function rotatePointEuler(p, eulerDeg) {
  if (!eulerDeg || (eulerDeg[0] === 0 && eulerDeg[1] === 0 && eulerDeg[2] === 0)) {
    return [p[0], p[1], p[2]];
  }
  const rx = (eulerDeg[0] * Math.PI) / 180;
  const ry = (eulerDeg[1] * Math.PI) / 180;
  const rz = (eulerDeg[2] * Math.PI) / 180;

  let [x, y, z] = p;
  if (rz !== 0) {
    const c = Math.cos(rz), s = Math.sin(rz);
    [x, y] = [x * c - y * s, x * s + y * c];
  }
  if (rx !== 0) {
    const c = Math.cos(rx), s = Math.sin(rx);
    [y, z] = [y * c - z * s, y * s + z * c];
  }
  if (ry !== 0) {
    const c = Math.cos(ry), s = Math.sin(ry);
    [x, z] = [x * c + z * s, -x * s + z * c];
  }
  return [x, y, z];
}

function normalizePolygonRing(pts, wantCCW = true) {
  const out = pts.map((p) => [p[0], p[1]]);
  const area = signedArea2D(out);
  if (wantCCW && area < 0) out.reverse();
  if (!wantCCW && area > 0) out.reverse();
  return out;
}

/**
 * Computes an inward miter-offset polygon in 2D for beveling.
 */
function offsetPolygon2D(ccwPts, inset) {
  const n = ccwPts.length;
  const out = [];
  for (let i = 0; i < n; i++) {
    const pPrev = ccwPts[(i - 1 + n) % n];
    const pCurr = ccwPts[i];
    const pNext = ccwPts[(i + 1) % n];

    const e1 = [pCurr[0] - pPrev[0], pCurr[1] - pPrev[1]];
    const e2 = [pNext[0] - pCurr[0], pNext[1] - pCurr[1]];
    const l1 = Math.hypot(e1[0], e1[1]) || 1;
    const l2 = Math.hypot(e2[0], e2[1]) || 1;

    // Inward normals for CCW polygon: (-dy, dx)
    const n1 = [-e1[1] / l1, e1[0] / l1];
    const n2 = [-e2[1] / l2, e2[0] / l2];

    let bis = [n1[0] + n2[0], n1[1] + n2[1]];
    const bLen = Math.hypot(bis[0], bis[1]);
    if (bLen < 1e-6) {
      out.push([pCurr[0] + n1[0] * inset, pCurr[1] + n1[1] * inset]);
    } else {
      bis = [bis[0] / bLen, bis[1] / bLen];
      const cosHalf = Math.max(0.35, bis[0] * n1[0] + bis[1] * n1[1]);
      const dist = Math.min(inset / cosHalf, inset * 2.2);
      out.push([pCurr[0] + bis[0] * dist, pCurr[1] + bis[1] * dist]);
    }
  }
  return out;
}

export class PartMesh {
  constructor(name) {
    this.name = name;
    this.tris = []; // { v: [p0, p1, p2], mat: string }
  }

  _pushTri(a, b, c, mat) {
    if (triArea(a, b, c) > 1e-11) {
      this.tris.push({ v: [a, b, c], mat });
    }
  }

  /**
   * Appends a list of triangles forming a closed solid, auto-correcting winding
   * via signed volume so normals always face outward.
   */
  addClosedTris(triList, mat) {
    let signedVol = 0;
    for (const [a, b, c] of triList) {
      signedVol += vecDot(a, vecCross(b, c)) / 6.0;
    }
    const flip = signedVol < 0;
    for (const [a, b, c] of triList) {
      if (flip) this._pushTri(a, c, b, mat);
      else this._pushTri(a, b, c, mat);
    }
  }

  /**
   * Extrudes a 2D (Z, Y) profile along X from xMin to xMax, with optional holes
   * and optional edge beveling (bevelX, bevelInset).
   */
  addExtrudedZY(outerZY, xMin, xMax, mat, opts = {}) {
    const holes = opts.holes || [];
    const bevelX = opts.bevelX || 0;
    const bevelInset = opts.bevelInset || 0;
    const x0 = Math.min(xMin, xMax);
    const x1 = Math.max(xMin, xMax);
    const width = x1 - x0;

    if (bevelX > 0 && bevelInset > 0 && holes.length === 0 && width > bevelX * 2.05) {
      const outerCCW = normalizePolygonRing(outerZY, true);
      const insetCCW = offsetPolygon2D(outerCCW, bevelInset);
      // Verify inset polygon didn't invert area
      if (signedArea2D(insetCCW) > 1e-7) {
        const capMesh = triangulate2D(insetCCW, []);
        const rawTris = [];
        // -X cap (at x0)
        for (const [i0, i1, i2] of capMesh.tris) {
          const p0 = [x0, capMesh.pts[i0][1], capMesh.pts[i0][0]];
          const p1 = [x0, capMesh.pts[i1][1], capMesh.pts[i1][0]];
          const p2 = [x0, capMesh.pts[i2][1], capMesh.pts[i2][0]];
          rawTris.push([p0, p1, p2]);
        }
        // +X cap (at x1)
        for (const [i0, i1, i2] of capMesh.tris) {
          const p0 = [x1, capMesh.pts[i0][1], capMesh.pts[i0][0]];
          const p1 = [x1, capMesh.pts[i1][1], capMesh.pts[i1][0]];
          const p2 = [x1, capMesh.pts[i2][1], capMesh.pts[i2][0]];
          rawTris.push([p0, p2, p1]);
        }
        // 3 side strips: x0(inset) -> x0+bevelX(outer) -> x1-bevelX(outer) -> x1(inset)
        const xA = x0 + bevelX;
        const xB = x1 - bevelX;
        const n = outerCCW.length;
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n;
          const ia = insetCCW[i], ib = insetCCW[j];
          const oa = outerCCW[i], ob = outerCCW[j];

          const r0a = [x0, ia[1], ia[0]], r0b = [x0, ib[1], ib[0]];
          const r1a = [xA, oa[1], oa[0]], r1b = [xA, ob[1], ob[0]];
          const r2a = [xB, oa[1], oa[0]], r2b = [xB, ob[1], ob[0]];
          const r3a = [x1, ia[1], ia[0]], r3b = [x1, ib[1], ib[0]];

          rawTris.push([r0a, r1a, r1b], [r0a, r1b, r0b]);
          rawTris.push([r1a, r2a, r2b], [r1a, r2b, r1b]);
          rawTris.push([r2a, r3a, r3b], [r2a, r3b, r2b]);
        }
        this.addClosedTris(rawTris, mat);
        return;
      }
    }

    const outerCCW = normalizePolygonRing(outerZY, true);
    const cwHoles = holes.map((h) => normalizePolygonRing(h, false));
    const capMesh = triangulate2D(outerCCW, cwHoles);
    const rawTris = [];

    for (const [i0, i1, i2] of capMesh.tris) {
      const a0 = [x0, capMesh.pts[i0][1], capMesh.pts[i0][0]];
      const b0 = [x0, capMesh.pts[i1][1], capMesh.pts[i1][0]];
      const c0 = [x0, capMesh.pts[i2][1], capMesh.pts[i2][0]];
      rawTris.push([a0, b0, c0]);

      const a1 = [x1, capMesh.pts[i0][1], capMesh.pts[i0][0]];
      const b1 = [x1, capMesh.pts[i1][1], capMesh.pts[i1][0]];
      const c1 = [x1, capMesh.pts[i2][1], capMesh.pts[i2][0]];
      rawTris.push([a1, c1, b1]);
    }

    const rings = [outerCCW, ...cwHoles];
    for (const ring of rings) {
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i];
        const b = ring[(i + 1) % ring.length];
        const a0 = [x0, a[1], a[0]];
        const b0 = [x0, b[1], b[0]];
        const a1 = [x1, a[1], a[0]];
        const b1 = [x1, b[1], b[0]];
        rawTris.push([a0, a1, b1], [a0, b1, b0]);
      }
    }

    this.addClosedTris(rawTris, mat);
  }

  /**
   * Lofts an array of 3D cross-section loops (each loop has identical vertex count N).
   */
  addLoft(slices, mat, closeCaps = true) {
    if (slices.length < 2) return;
    const n = slices[0].length;
    const rawTris = [];

    for (let s = 0; s < slices.length - 1; s++) {
      const r0 = slices[s];
      const r1 = slices[s + 1];
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        rawTris.push([r0[i], r1[i], r1[j]], [r0[i], r1[j], r0[j]]);
      }
    }

    if (closeCaps) {
      // Fan-cap first & last slice using centroid (works cleanly for convex/star-convex sections)
      const capSlice = (ring, reverse) => {
        const center = [0, 0, 0];
        for (const p of ring) {
          center[0] += p[0] / n;
          center[1] += p[1] / n;
          center[2] += p[2] / n;
        }
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n;
          if (reverse) rawTris.push([center, ring[j], ring[i]]);
          else rawTris.push([center, ring[i], ring[j]]);
        }
      };
      capSlice(slices[0], true);
      capSlice(slices[slices.length - 1], false);
    }

    this.addClosedTris(rawTris, mat);
  }

  /**
   * Adds a cylinder / frustum / cone from p0 (radius r0) to p1 (radius r1).
   */
  addCylinder(p0, p1, r0, r1, segments, mat, cap0 = true, cap1 = true) {
    const axis = vecSub(p1, p0);
    const len = vecLen(axis);
    if (len < 1e-8) return;
    const dir = vecScale(axis, 1 / len);
    const upRef = Math.abs(dir[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const u = vecNorm(vecCross(upRef, dir));
    const v = vecNorm(vecCross(dir, u));

    const ring0 = [];
    const ring1 = [];
    for (let i = 0; i < segments; i++) {
      const ang = (i / segments) * Math.PI * 2;
      const cu = Math.cos(ang);
      const sv = Math.sin(ang);
      const offsetDir = [
        u[0] * cu + v[0] * sv,
        u[1] * cu + v[1] * sv,
        u[2] * cu + v[2] * sv,
      ];
      ring0.push(vecAdd(p0, vecScale(offsetDir, r0)));
      ring1.push(vecAdd(p1, vecScale(offsetDir, r1)));
    }

    const rawTris = [];
    for (let i = 0; i < segments; i++) {
      const j = (i + 1) % segments;
      if (r0 > 1e-8 && r1 > 1e-8) {
        rawTris.push([ring0[i], ring1[i], ring1[j]], [ring0[i], ring1[j], ring0[j]]);
      } else if (r0 <= 1e-8 && r1 > 1e-8) {
        rawTris.push([p0, ring1[i], ring1[j]]);
      } else if (r1 <= 1e-8 && r0 > 1e-8) {
        rawTris.push([ring0[i], p1, ring0[j]]);
      }
    }
    if (cap0 && r0 > 1e-8) {
      for (let i = 0; i < segments; i++) {
        rawTris.push([p0, ring0[(i + 1) % segments], ring0[i]]);
      }
    }
    if (cap1 && r1 > 1e-8) {
      for (let i = 0; i < segments; i++) {
        rawTris.push([p1, ring1[i], ring1[(i + 1) % segments]]);
      }
    }
    this.addClosedTris(rawTris, mat);
  }

  /**
   * Adds an oriented box (optionally chamfered on edges).
   */
  addBox(center, size, mat, eulerDeg = [0, 0, 0], bevel = 0) {
    const hx = size[0] * 0.5;
    const hy = size[1] * 0.5;
    const hz = size[2] * 0.5;
    const b = Math.min(bevel, hx * 0.45, hy * 0.45, hz * 0.45);

    const transform = (p) => vecAdd(center, rotatePointEuler(p, eulerDeg));

    if (b > 1e-6) {
      // Chamfered 8-sided profile along Z, chamfered caps
      const z0 = -hz, z0b = -hz + b, z1b = hz - b, z1 = hz;
      const ring = (w, h, z) => [
        [-w, -h, z], [w, -h, z], [w, h, z], [-w, h, z]
      ].map(transform);
      const oct = (w, h, c, z) => [
        [-w + c, -h, z], [w - c, -h, z],
        [w, -h + c, z], [w, h - c, z],
        [w - c, h, z], [-w + c, h, z],
        [-w, h - c, z], [-w, -h + c, z],
      ].map(transform);

      const slices = [
        oct(hx - b, hy - b, b * 0.5, z0),
        oct(hx, hy, b, z0b),
        oct(hx, hy, b, z1b),
        oct(hx - b, hy - b, b * 0.5, z1),
      ];
      void ring;
      this.addLoft(slices, mat, true);
      return;
    }

    const corners = [
      [-hx, -hy, -hz], [hx, -hy, -hz], [hx, hy, -hz], [-hx, hy, -hz],
      [-hx, -hy,  hz], [hx, -hy,  hz], [hx, hy,  hz], [-hx, hy,  hz],
    ].map(transform);

    const faces = [
      [0, 3, 2, 1], // -Z
      [4, 5, 6, 7], // +Z
      [0, 1, 5, 4], // -Y
      [3, 7, 6, 2], // +Y
      [0, 4, 7, 3], // -X
      [1, 2, 6, 5], // +X
    ];
    const rawTris = [];
    for (const [i0, i1, i2, i3] of faces) {
      rawTris.push([corners[i0], corners[i1], corners[i2]]);
      rawTris.push([corners[i0], corners[i2], corners[i3]]);
    }
    this.addClosedTris(rawTris, mat);
  }
}

export class WeaponModel {
  constructor(name, materials) {
    this.name = name;
    this.materials = materials; // { matName: { kd: [r,g,b], ks: [r,g,b], ns: number, roughness, metalness } }
    this.parts = new Map();
  }

  part(partName) {
    if (!this.parts.has(partName)) {
      this.parts.set(partName, new PartMesh(partName));
    }
    return this.parts.get(partName);
  }

  validate() {
    let totalTris = 0;
    let degenerateCount = 0;
    let nanCount = 0;
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    const usedMats = new Set();

    for (const part of this.parts.values()) {
      for (const tri of part.tris) {
        totalTris++;
        usedMats.add(tri.mat);
        if (!this.materials[tri.mat]) {
          throw new Error(`Missing material definition: ${tri.mat} in ${this.name}`);
        }
        for (const p of tri.v) {
          for (let k = 0; k < 3; k++) {
            if (!Number.isFinite(p[k])) nanCount++;
            if (p[k] < min[k]) min[k] = p[k];
            if (p[k] > max[k]) max[k] = p[k];
          }
        }
        if (triArea(tri.v[0], tri.v[1], tri.v[2]) <= 1e-11) {
          degenerateCount++;
        }
      }
    }

    if (nanCount > 0) throw new Error(`NaN/Inf coordinates detected in ${this.name}`);
    if (totalTris === 0) throw new Error(`Weapon ${this.name} has 0 triangles`);

    return {
      name: this.name,
      partCount: this.parts.size,
      partNames: Array.from(this.parts.keys()),
      triangleCount: totalTris,
      degenerateCount,
      usedMaterials: Array.from(usedMats),
      boundsMin: min,
      boundsMax: max,
      dimensions: [max[0] - min[0], max[1] - min[1], max[2] - min[2]],
    };
  }

  toMTL() {
    const lines = [`# Material Library for ${this.name}`];
    for (const [matName, m] of Object.entries(this.materials)) {
      const kd = m.kd;
      const ks = m.ks || [0.15, 0.15, 0.15];
      const ns = m.ns ?? 40;
      lines.push(``);
      lines.push(`newmtl ${matName}`);
      lines.push(`Kd ${kd[0].toFixed(4)} ${kd[1].toFixed(4)} ${kd[2].toFixed(4)}`);
      lines.push(`Ka 0.0500 0.0500 0.0500`);
      lines.push(`Ks ${ks[0].toFixed(4)} ${ks[1].toFixed(4)} ${ks[2].toFixed(4)}`);
      lines.push(`Ns ${ns.toFixed(1)}`);
      lines.push(`d 1.0`);
      lines.push(`illum 2`);
    }
    return lines.join('\n') + '\n';
  }

  toOBJ(mtlFilename = `${this.name}.mtl`) {
    const lines = [
      `# ${this.name} Low-Poly Weapon Mesh`,
      `# Coordinate system: +Z Forward (Muzzle), +Y Up, -X Right (OBJ RH -> Unity LH)`,
      `mtllib ${mtlFilename}`,
    ];

    let vOffset = 1;
    let vnOffset = 1;

    for (const [partName, part] of this.parts.entries()) {
      lines.push(``);
      lines.push(`o ${partName}`);
      lines.push(`g ${partName}`);

      // Group triangles by material inside each part for minimal draw calls
      const byMat = new Map();
      for (const tri of part.tris) {
        if (!byMat.has(tri.mat)) byMat.set(tri.mat, []);
        byMat.get(tri.mat).push(tri);
      }

      for (const [matName, tris] of byMat.entries()) {
        lines.push(`usemtl ${matName}`);
        lines.push(`s off`);
        for (const tri of tris) {
          const [a, b, c] = tri.v;
          const n = vecNorm(vecCross(vecSub(b, a), vecSub(c, a)));
          lines.push(`v ${a[0].toFixed(6)} ${a[1].toFixed(6)} ${a[2].toFixed(6)}`);
          lines.push(`v ${b[0].toFixed(6)} ${b[1].toFixed(6)} ${b[2].toFixed(6)}`);
          lines.push(`v ${c[0].toFixed(6)} ${c[1].toFixed(6)} ${c[2].toFixed(6)}`);
          lines.push(`vn ${n[0].toFixed(6)} ${n[1].toFixed(6)} ${n[2].toFixed(6)}`);
          const v0 = vOffset, v1 = vOffset + 1, v2 = vOffset + 2;
          const vn = vnOffset;
          lines.push(`f ${v0}//${vn} ${v1}//${vn} ${v2}//${vn}`);
          vOffset += 3;
          vnOffset += 1;
        }
      }
    }

    return lines.join('\n') + '\n';
  }
}
