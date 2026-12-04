import assert from 'node:assert/strict';
import test from 'node:test';
import {
  triangulate2D,
  PartMesh,
  WeaponModel,
  vecSub,
  vecCross,
  vecDot,
} from './lib/mesh_builder.mjs';
import { buildAK74 } from './generators/ak74.mjs';

test('triangulate2D handles concave polygon and polygon with hole', () => {
  // Square with square hole (like a trigger guard or sight hood)
  const outer = [[0, 0], [10, 0], [10, 10], [0, 10]];
  const hole = [[3, 3], [7, 3], [7, 7], [3, 7]];
  const res = triangulate2D(outer, [hole]);

  assert.ok(res.tris.length >= 8, `Expected >= 8 tris, got ${res.tris.length}`);

  let totalArea = 0;
  for (const [i0, i1, i2] of res.tris) {
    const a = res.pts[i0], b = res.pts[i1], c = res.pts[i2];
    const area = 0.5 * ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
    assert.ok(area > 0, `Triangle wound backwards or degenerate: area=${area}`);
    totalArea += area;
  }
  // 100 - 16 = 84
  assert.ok(Math.abs(totalArea - 84) < 1e-6, `Expected area 84, got ${totalArea}`);
});

test('addExtrudedZY with hole and bevel produces positive closed volume and outward normals', () => {
  const part = new PartMesh('TestPart');
  const outer = [[0, 0], [0.1, 0], [0.1, 0.1], [0, 0.1]];
  const hole = [[0.03, 0.03], [0.07, 0.03], [0.07, 0.07], [0.03, 0.07]];
  part.addExtrudedZY(outer, -0.01, 0.01, 'matA', { holes: [hole] });

  let vol = 0;
  for (const tri of part.tris) {
    const [a, b, c] = tri.v;
    vol += vecDot(a, vecCross(b, c)) / 6.0;
  }
  const expected = (0.01 - 0.0016) * 0.02; // 0.000168
  assert.ok(Math.abs(vol - expected) < 1e-8, `Expected vol ${expected}, got ${vol}`);

  // Beveled version without hole
  const beveled = new PartMesh('Beveled');
  beveled.addExtrudedZY(outer, -0.02, 0.02, 'matA', { bevelX: 0.004, bevelInset: 0.004 });
  let volB = 0;
  for (const tri of beveled.tris) {
    const [a, b, c] = tri.v;
    volB += vecDot(a, vecCross(b, c)) / 6.0;
    const n = vecCross(vecSub(b, a), vecSub(c, a));
    assert.ok(Math.hypot(...n) > 1e-10, 'Degenerate triangle found');
  }
  assert.ok(volB > 0 && volB < 0.1 * 0.1 * 0.04, `Unexpected beveled vol: ${volB}`);
});

test('WeaponModel validates parts, materials, and produces clean OBJ/MTL', () => {
  const model = new WeaponModel('TestGun', {
    steel: { kd: [0.3, 0.3, 0.35], ks: [0.3, 0.3, 0.3], ns: 50 },
  });
  model.part('Body').addBox([0, 0, 0], [0.04, 0.06, 0.3], 'steel', [0, 0, 0], 0.004);
  model.part('Mag').addCylinder([0, -0.1, 0.05], [0, 0, 0.05], 0.012, 0.012, 8, 'steel');

  const stats = model.validate();
  assert.equal(stats.partCount, 2);
  assert.equal(stats.degenerateCount, 0);
  const obj = model.toOBJ();
  const mtl = model.toMTL();
  assert.match(obj, /o Body/);
  assert.match(obj, /o Mag/);
  assert.match(obj, /usemtl steel/);
  assert.match(mtl, /newmtl steel/);
});

test('buildAK74 produces valid 4-part closed-mesh AK74 model with realistic proportions', () => {
  const ak = buildAK74();
  const stats = ak.validate();

  assert.equal(stats.partCount, 4);
  assert.deepEqual(stats.partNames, [
    'AK74_Body',
    'AK74_Magazine',
    'AK74_BoltCarrier',
    'AK74_FireSelector',
  ]);
  assert.equal(stats.degenerateCount, 0);
  assert.ok(stats.triangleCount > 1500, `Expected rich detail > 1500 tris, got ${stats.triangleCount}`);

  const [widthX, heightY, lengthZ] = stats.dimensions;
  assert.ok(lengthZ > 0.88 && lengthZ < 0.98, `Unexpected AK74 length: ${lengthZ}`);
  assert.ok(heightY > 0.25 && heightY < 0.34, `Unexpected AK74 height: ${heightY}`);
  assert.ok(widthX > 0.035 && widthX < 0.08, `Unexpected AK74 width: ${widthX}`);

  const obj = ak.toOBJ();
  const mtl = ak.toMTL();
  assert.match(obj, /o AK74_Body/);
  assert.match(obj, /o AK74_Magazine/);
  assert.match(obj, /o AK74_BoltCarrier/);
  assert.match(obj, /o AK74_FireSelector/);
  assert.match(mtl, /newmtl AK_ReceiverMetal/);
});
