import { WeaponModel } from '../lib/mesh_builder.mjs';

/**
 * Generates the AK74 low-poly 3D model (4 Parts) matching the reference profile:
 *   1. AK74_Body         (receiver, dust cover + ribs, barrel, gas system, sights, brake, stock, grip, handguard)
 *   2. AK74_Magazine     (curved ribbed magazine + floorplate)
 *   3. AK74_BoltCarrier  (bolt carrier + charging handle knob)
 *   4. AK74_FireSelector (stamped AK safety/fire selector paddle)
 *
 * Orientation: +Z Muzzle Forward, +Y Up, -X Right Side (facing preview camera & Unity +X).
 * Origin (0,0,0): Lower receiver centerline just ahead of pistol grip.
 */
export function buildAK74() {
  const materials = {
    AK_ReceiverMetal: {
      kd: [0.22, 0.23, 0.25],
      ks: [0.35, 0.36, 0.38],
      ns: 64,
      roughness: 0.48,
      metalness: 0.62,
    },
    AK_SteelBright: {
      kd: [0.42, 0.44, 0.47],
      ks: [0.55, 0.56, 0.60],
      ns: 96,
      roughness: 0.34,
      metalness: 0.78,
    },
    AK_PolymerDark: {
      kd: [0.15, 0.155, 0.168],
      ks: [0.12, 0.12, 0.13],
      ns: 24,
      roughness: 0.76,
      metalness: 0.10,
    },
    AK_PolymerPlum: {
      kd: [0.175, 0.168, 0.172],
      ks: [0.14, 0.13, 0.13],
      ns: 26,
      roughness: 0.72,
      metalness: 0.12,
    },
    AK_DarkSlot: {
      kd: [0.06, 0.06, 0.07],
      ks: [0.05, 0.05, 0.05],
      ns: 12,
      roughness: 0.90,
      metalness: 0.05,
    },
    AK_BrassLatch: {
      kd: [0.36, 0.29, 0.21],
      ks: [0.40, 0.35, 0.25],
      ns: 48,
      roughness: 0.45,
      metalness: 0.65,
    },
  };

  const model = new WeaponModel('AK74', materials);

  // =========================================================================
  // PART 1: AK74_Body
  // =========================================================================
  const body = model.part('AK74_Body');

  // 1A. Polymer Fixed Buttstock (Z: -0.338 .. -0.148)
  // Main profiled stock body with rounded rear heel/toe bevel matching reference
  const stockProfile = [
    [-0.330, -0.070],
    [-0.150, -0.002],
    [-0.146,  0.048],
    [-0.156,  0.053],
    [-0.328,  0.044],
    [-0.340,  0.032],
    [-0.340, -0.056],
  ];
  body.addExtrudedZY(stockProfile, -0.0155, 0.0155, 'AK_PolymerDark', {
    bevelX: 0.005,
    bevelInset: 0.004,
  });

  // Buttstock front neck collar joining receiver trunnion
  body.addBox([0, 0.025, -0.148], [0.032, 0.048, 0.014], 'AK_PolymerDark', [0, 0, 0], 0.002);

  // Buttplate rim at rear (-0.343..-0.333)
  const buttplateProfile = [
    [-0.334, -0.068],
    [-0.328, -0.068],
    [-0.332,  0.042],
    [-0.342,  0.034],
    [-0.342, -0.056],
  ];
  body.addExtrudedZY(buttplateProfile, -0.014, 0.014, 'AK_PolymerDark', {
    bevelX: 0.003,
    bevelInset: 0.002,
  });

  // Subtle side cheek/lightening facet panels cleanly integrated on stock sides
  const stockInsetPanel = [
    [-0.312, -0.042],
    [-0.175,  0.006],
    [-0.175,  0.034],
    [-0.312,  0.026],
  ];
  body.addExtrudedZY(stockInsetPanel, -0.0148, -0.0102, 'AK_PolymerPlum', {
    bevelX: 0.0015,
    bevelInset: 0.003,
  });
  body.addExtrudedZY(stockInsetPanel, 0.0102, 0.0148, 'AK_PolymerPlum', {
    bevelX: 0.0015,
    bevelInset: 0.003,
  });

  // Rear sling swivel loop at bottom of stock
  body.addBox([0, -0.056, -0.295], [0.012, 0.012, 0.022], 'AK_ReceiverMetal', [0, 0, 0], 0.001);

  // 1B. Stamped Receiver Lower Body (Z: -0.150 .. +0.084)
  const receiverProfile = [
    [-0.150, -0.002],
    [ 0.084, -0.002],
    [ 0.084,  0.044],
    [-0.150,  0.044],
  ];
  body.addExtrudedZY(receiverProfile, -0.0175, 0.0175, 'AK_ReceiverMetal', {
    bevelX: 0.0018,
    bevelInset: 0.0015,
  });

  // Angled lower magwell lip / handguard socket transition
  body.addBox([0, 0.004, 0.075], [0.034, 0.024, 0.026], 'AK_ReceiverMetal', [0, 0, 0], 0.001);

  // Receiver rivets on both sides (-X right and +X left)
  const rivetPositions = [
    [-0.141, 0.034], [-0.132, 0.016], [-0.118, 0.034],
    [-0.062, 0.014], [-0.044, 0.027], [-0.022, 0.014],
    [ 0.055, 0.035], [ 0.068, 0.035], [ 0.065, 0.016],
  ];
  for (const [rz, ry] of rivetPositions) {
    body.addCylinder([-0.0185, ry, rz], [0.0185, ry, rz], 0.0026, 0.0026, 8, 'AK_SteelBright');
  }

  // Magwell stamped dimple frame (raised border effect on receiver wall)
  body.addBox([-0.0178, 0.016, 0.034], [0.002, 0.010, 0.022], 'AK_DarkSlot', [0, 0, 0], 0.0005);
  body.addBox([ 0.0178, 0.016, 0.034], [0.002, 0.010, 0.022], 'AK_DarkSlot', [0, 0, 0], 0.0005);

  // Brass/bronze barrel trunnion / handguard lock latch tab at Z = 0.072
  body.addBox([-0.019, 0.038, 0.072], [0.006, 0.008, 0.014], 'AK_BrassLatch', [0, 0, 0], 0.001);

  // 1C. Arched Stamped Dust Cover (Z: -0.150 .. +0.038) with 3 Stiffening Ribs
  const dustSlices = [];
  const dustZs = [-0.150, -0.138, 0.032, 0.038];
  for (let i = 0; i < dustZs.length; i++) {
    const z = dustZs[i];
    const scale = i === 0 ? 0.90 : 1.0;
    const h = i === 0 ? 0.062 : 0.068;
    const w = 0.0168 * scale;
    const wTop = 0.0110 * scale;
    dustSlices.push([
      [-w,    0.042, z],
      [-w,    0.056, z],
      [-wTop, h,     z],
      [ wTop, h,     z],
      [ w,    0.056, z],
      [ w,    0.042, z],
    ]);
  }
  body.addLoft(dustSlices, 'AK_ReceiverMetal', true);

  // 3 Raised Stiffening Ribs across dust cover
  for (const ribZ of [-0.120, -0.092, -0.064]) {
    const ribSlices = [-0.005, 0.005].map((dz) => [
      [-0.0172, 0.054, ribZ + dz],
      [-0.0114, 0.0705, ribZ + dz],
      [ 0.0114, 0.0705, ribZ + dz],
      [ 0.0172, 0.054, ribZ + dz],
      [ 0.0145, 0.046, ribZ + dz],
      [-0.0145, 0.046, ribZ + dz],
    ]);
    body.addLoft(ribSlices, 'AK_ReceiverMetal', true);
  }

  // Rear dust cover release button
  body.addBox([0, 0.054, -0.152], [0.012, 0.010, 0.010], 'AK_SteelBright', [0, 0, 0], 0.0015);

  // Ejection port recessed dark channel on right side (-X)
  body.addBox([-0.0155, 0.051, -0.006], [0.006, 0.015, 0.088], 'AK_DarkSlot');

  // 1D. Pistol Grip & Trigger Guard + Trigger + Mag Catch
  // Ergonomic angled AK pistol grip (beveled lofted profile)
  const gripProfile = [
    [-0.106, -0.001],
    [-0.072, -0.001],
    [-0.102, -0.106],
    [-0.110, -0.113],
    [-0.136, -0.111],
    [-0.143, -0.100],
  ];
  body.addExtrudedZY(gripProfile, -0.014, 0.014, 'AK_PolymerDark', {
    bevelX: 0.0045,
    bevelInset: 0.0035,
  });
  // Grip bottom cap flange
  body.addBox([0, -0.111, -0.123], [0.028, 0.008, 0.036], 'AK_PolymerDark', [14, 0, 0], 0.002);

  // Trigger guard (actual holed extrusion!)
  const trigGuardOuter = [
    [-0.074,  0.000],
    [-0.010,  0.000],
    [-0.012, -0.039],
    [-0.070, -0.039],
  ];
  const trigGuardHole = [
    [-0.066, -0.004],
    [-0.018, -0.004],
    [-0.018, -0.033],
    [-0.062, -0.033],
  ];
  body.addExtrudedZY(trigGuardOuter, -0.007, 0.007, 'AK_ReceiverMetal', {
    holes: [trigGuardHole],
  });

  // Curved trigger blade inside guard
  const triggerBlade = [
    [-0.048, -0.002],
    [-0.039, -0.002],
    [-0.042, -0.016],
    [-0.037, -0.029],
    [-0.044, -0.031],
    [-0.050, -0.016],
  ];
  body.addExtrudedZY(triggerBlade, -0.0032, 0.0032, 'AK_ReceiverMetal', {
    bevelX: 0.0008,
    bevelInset: 0.0006,
  });

  // Magazine release paddle behind magwell
  const magCatchProfile = [
    [-0.012, -0.002],
    [-0.002, -0.002],
    [-0.001, -0.025],
    [-0.011, -0.028],
    [-0.014, -0.016],
  ];
  body.addExtrudedZY(magCatchProfile, -0.006, 0.006, 'AK_ReceiverMetal', {
    bevelX: 0.001,
    bevelInset: 0.001,
  });

  // 1E. Rear Sight Block & Tangent Sight Leaf (Z: +0.036 .. +0.088)
  const rsbProfile = [
    [0.036, 0.042],
    [0.086, 0.042],
    [0.086, 0.076],
    [0.068, 0.080],
    [0.040, 0.078],
    [0.036, 0.068],
  ];
  body.addExtrudedZY(rsbProfile, -0.016, 0.016, 'AK_ReceiverMetal', {
    bevelX: 0.002,
    bevelInset: 0.002,
  });
  // Angled tangent rear sight leaf + notched slider on top
  body.addBox([0, 0.082, 0.058], [0.016, 0.007, 0.040], 'AK_SteelBright', [-8, 0, 0], 0.001);
  body.addBox([0, 0.086, 0.042], [0.020, 0.008, 0.010], 'AK_ReceiverMetal', [0, 0, 0], 0.001);
  // Gas tube takedown lever on right (-X) side of rear sight block (bright metallic detail from image)
  body.addBox([-0.0175, 0.064, 0.073], [0.006, 0.016, 0.012], 'AK_SteelBright', [28, 0, 0], 0.0015);
  body.addCylinder([-0.021, 0.067, 0.076], [-0.014, 0.067, 0.076], 0.004, 0.004, 8, 'AK_SteelBright');

  // 1F. Handguard Assembly (Z: +0.084 .. +0.276)
  // Lower Handguard (chamfered polymer grip)
  const lowerHgProfile = [
    [0.084, -0.004],
    [0.258, -0.002],
    [0.270,  0.008],
    [0.270,  0.034],
    [0.084,  0.036],
  ];
  body.addExtrudedZY(lowerHgProfile, -0.020, 0.020, 'AK_PolymerPlum', {
    bevelX: 0.006,
    bevelInset: 0.004,
  });

  // Upper Handguard / Gas Tube Cover (arch profile above lower handguard)
  const upperHgSlices = [
    [0.086, 0.0185, 0.013, 0.033, 0.064],
    [0.115, 0.0190, 0.0135, 0.033, 0.066],
    [0.245, 0.0185, 0.013, 0.033, 0.064],
    [0.268, 0.0165, 0.011, 0.034, 0.060],
  ].map(([z, w, wTop, yBot, yTop]) => [
    [-w,    yBot,          z],
    [-w,    yTop - 0.012,  z],
    [-wTop, yTop,          z],
    [ wTop, yTop,          z],
    [ w,    yTop - 0.012,  z],
    [ w,    yBot,          z],
  ]);
  body.addLoft(upperHgSlices, 'AK_PolymerPlum', true);

  // 2 horizontal dark cooling/grip slots on upper handguard flanks
  for (const slotZ of [0.145, 0.215]) {
    body.addBox([-0.0188, 0.048, slotZ], [0.004, 0.006, 0.036], 'AK_DarkSlot', [0, 0, 0], 0.0005);
    body.addBox([ 0.0188, 0.048, slotZ], [0.004, 0.006, 0.036], 'AK_DarkSlot', [0, 0, 0], 0.0005);
  }

  // Front handguard retainer cap (steel band at Z = 0.268..0.280)
  body.addBox([0, 0.022, 0.273], [0.038, 0.052, 0.012], 'AK_ReceiverMetal', [0, 0, 0], 0.002);

  // 1G. Barrel, Gas Tube, 45° Gas Block & Cleaning Rod (Z: +0.275 .. +0.545)
  // Exposed main barrel
  body.addCylinder([0, 0.026, 0.275], [0, 0.026, 0.542], 0.0092, 0.0086, 12, 'AK_ReceiverMetal');
  // Gas tube leading flush from handguard into angled gas block
  body.addCylinder([0, 0.048, 0.268], [0, 0.048, 0.392], 0.0098, 0.0098, 10, 'AK_ReceiverMetal');
  // Cleaning rod directly beneath barrel up to front sight lug
  body.addCylinder([0, 0.011, 0.276], [0, 0.011, 0.506], 0.0028, 0.0028, 8, 'AK_SteelBright');

  // Angled AK-74 Gas Block bridging gas tube smoothly down onto barrel (Z: 0.376 .. 0.426)
  const gasBlockProfile = [
    [0.376, 0.038],
    [0.394, 0.056],
    [0.402, 0.056],
    [0.422, 0.016],
    [0.400, 0.015],
    [0.390, 0.032],
    [0.376, 0.034],
  ];
  body.addExtrudedZY(gasBlockProfile, -0.011, 0.011, 'AK_SteelBright', {
    bevelX: 0.002,
    bevelInset: 0.0015,
  });
  body.addCylinder([0, 0.026, 0.396], [0, 0.026, 0.422], 0.0122, 0.0122, 10, 'AK_ReceiverMetal');
  // Bayonet/accessory lug under gas block
  body.addBox([0, 0.013, 0.410], [0.012, 0.012, 0.018], 'AK_ReceiverMetal', [0, 0, 0], 0.001);

  // 1H. Front Sight Base & Hooded Sight Tower with Cutout Hole (Z: +0.495 .. +0.528)
  body.addCylinder([0, 0.026, 0.496], [0, 0.026, 0.526], 0.0125, 0.0125, 10, 'AK_ReceiverMetal');
  // Lower cleaning rod / bayonet lug
  body.addBox([0, 0.013, 0.510], [0.013, 0.014, 0.024], 'AK_ReceiverMetal', [0, 0, 0], 0.0015);

  // Lower front sight neck with circular lightning hole
  const fsNeck = [
    [0.495, 0.034],
    [0.525, 0.034],
    [0.521, 0.064],
    [0.502, 0.064],
  ];
  const fsHole = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    fsHole.push([0.512 + Math.cos(a) * 0.0046, 0.050 + Math.sin(a) * 0.0058]);
  }
  body.addExtrudedZY(fsNeck, -0.010, 0.010, 'AK_ReceiverMetal', {
    holes: [fsHole],
  });
  // Left & Right Protective Sight Ears flanking the open sight post
  const fsEar = [
    [0.502, 0.062],
    [0.521, 0.062],
    [0.519, 0.088],
    [0.506, 0.088],
  ];
  body.addExtrudedZY(fsEar, -0.010, -0.0055, 'AK_ReceiverMetal');
  body.addExtrudedZY(fsEar, 0.0055, 0.010, 'AK_ReceiverMetal');
  // Top sight hood arch & front sight post pin
  body.addBox([0, 0.088, 0.513], [0.020, 0.0045, 0.015], 'AK_ReceiverMetal', [0, 0, 0], 0.001);
  body.addCylinder([0, 0.060, 0.512], [0, 0.082, 0.512], 0.0018, 0.0013, 6, 'AK_SteelBright');

  // 1I. AK-74 Two-Chamber Muzzle Brake / Compensator (Z: +0.526 .. +0.592)
  // Rear collar + detent step
  body.addCylinder([0, 0.026, 0.526], [0, 0.026, 0.546], 0.0126, 0.0126, 12, 'AK_ReceiverMetal');
  // Mid expansion bridge (upper/lower ribs framing the large open side port cutout!)
  body.addBox([0, 0.0355, 0.558], [0.021, 0.0065, 0.028], 'AK_SteelBright', [0, 0, 0], 0.0012);
  body.addBox([0, 0.0165, 0.558], [0.021, 0.0065, 0.028], 'AK_SteelBright', [0, 0, 0], 0.0012);
  // Central bore cylinder visible inside brake cutout
  body.addCylinder([0, 0.026, 0.544], [0, 0.026, 0.576], 0.0072, 0.0072, 10, 'AK_DarkSlot');
  // Front compensator baffle ring with slanted AK-74 flash face
  body.addCylinder([0, 0.026, 0.568], [0, 0.026, 0.588], 0.0132, 0.0120, 12, 'AK_ReceiverMetal');
  body.addBox([0, 0.032, 0.586], [0.016, 0.009, 0.010], 'AK_SteelBright', [-24, 0, 0], 0.001);
  // Muzzle bore dark recess at tip
  body.addCylinder([0, 0.026, 0.587], [0, 0.026, 0.590], 0.0055, 0.0055, 10, 'AK_DarkSlot');

  // =========================================================================
  // PART 2: AK74_Magazine (Curved Ribbed Magazine)
  // =========================================================================
  const mag = model.part('AK74_Magazine');

  // Sweep 9 slices along a curved banana arc from magwell (Z=+0.028, Y=+0.008) down-forward
  const magSlices = [];
  const steps = 9;
  const arcR = 0.305;
  const arcSpan = 0.64; // ~37 degrees total curvature
  const zPivot = 0.028 + arcR;
  const yPivot = 0.008;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const theta = t * arcSpan;
    const cz = zPivot - arcR * Math.cos(theta);
    const cy = yPivot - arcR * Math.sin(theta);

    const nz = Math.cos(theta);
    const ny = Math.sin(theta);
    const halfDepthFront = 0.033;
    const halfDepthBack = 0.034;
    const w = 0.0126 - t * 0.0008;
    const wBevel = w * 0.65;

    const pt = (x, rOff) => [x, cy - ny * rOff, cz - nz * rOff];
    magSlices.push([
      pt(-wBevel, -halfDepthFront),
      pt( wBevel, -halfDepthFront),
      pt( w,      -halfDepthFront + 0.007),
      pt( w,       halfDepthBack - 0.010),
      pt( wBevel,  halfDepthBack),
      pt(-wBevel,  halfDepthBack),
      pt(-w,       halfDepthBack - 0.010),
      pt(-w,      -halfDepthFront + 0.007),
    ]);
  }
  mag.addLoft(magSlices, 'AK_PolymerPlum', true);

  // Subtle curved reinforcing spine & longitudinal ribs along magazine curve (matching Image 1!)
  const ribSlices = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const theta = t * arcSpan;
    const cz = zPivot - arcR * Math.cos(theta);
    const cy = yPivot - arcR * Math.sin(theta);
    const nz = Math.cos(theta);
    const ny = Math.sin(theta);
    const wRib = 0.0138 - t * 0.0008;
    const pt = (x, rOff) => [x, cy - ny * rOff, cz - nz * rOff];
    ribSlices.push([
      pt(-wRib, 0.002),
      pt( wRib, 0.002),
      pt( wRib, 0.020),
      pt(-wRib, 0.020),
    ]);
  }
  mag.addLoft(ribSlices, 'AK_PolymerDark', true);

  // Lower radial ridge & flared magazine baseplate at bottom (t = 0.85, 1.0)
  for (const [ribT, h, depth] of [[0.86, 0.005, 0.068], [1.0, 0.011, 0.074]]) {
    const theta = ribT * arcSpan;
    const cz = zPivot - arcR * Math.cos(theta);
    const cy = yPivot - arcR * Math.sin(theta);
    const rotDeg = (theta * 180) / Math.PI;
    mag.addBox([0, cy - (ribT === 1 ? 0.003 : 0), cz + (ribT === 1 ? 0.002 : 0)], [0.0285, h, depth], 'AK_PolymerDark', [-rotDeg, 0, 0], 0.0018);
  }

  // =========================================================================
  // PART 3: AK74_BoltCarrier (Sliding Bolt + Charging Handle)
  // =========================================================================
  const bolt = model.part('AK74_BoltCarrier');

  // Polished steel bolt carrier body inside ejection slot
  const boltProfile = [
    [-0.036, 0.044],
    [ 0.038, 0.044],
    [ 0.038, 0.058],
    [-0.026, 0.058],
    [-0.036, 0.053],
  ];
  bolt.addExtrudedZY(boltProfile, -0.0172, -0.004, 'AK_SteelBright', {
    bevelX: 0.0015,
    bevelInset: 0.0012,
  });

  // Protruding curved AK charging handle knob on right side (-X) at front of carrier
  bolt.addBox([-0.024, 0.051, 0.032], [0.014, 0.007, 0.010], 'AK_SteelBright', [0, 0, -14], 0.0015);
  bolt.addCylinder([-0.027, 0.053, 0.032], [-0.033, 0.057, 0.030], 0.0035, 0.0045, 8, 'AK_SteelBright');

  // =========================================================================
  // PART 4: AK74_FireSelector (Stamped AK Selector Paddle on -X Right Side)
  // =========================================================================
  const selector = model.part('AK74_FireSelector');

  // Pivot pin at rear right of receiver
  selector.addCylinder([-0.0225, 0.032, -0.116], [-0.016, 0.032, -0.116], 0.0055, 0.0055, 10, 'AK_SteelBright');

  // Main sweeping stamped selector lever arm (stepped AK paddle matching Image 1)
  const selectorArmProfile = [
    [-0.122, 0.026],
    [-0.095, 0.025],
    [-0.072, 0.026],
    [-0.026, 0.026],
    [-0.020, 0.031],
    [-0.035, 0.036],
    [-0.058, 0.036],
    [-0.076, 0.044],
    [-0.088, 0.043],
    [-0.098, 0.037],
    [-0.120, 0.038],
  ];
  selector.addExtrudedZY(selectorArmProfile, -0.0212, -0.0174, 'AK_SteelBright', {
    bevelX: 0.001,
    bevelInset: 0.001,
  });

  // Raised embossed ridge & lower finger shelf tab on selector paddle
  selector.addBox([-0.0222, 0.0325, -0.068], [0.003, 0.0052, 0.052], 'AK_ReceiverMetal', [0, 0, 0], 0.0008);
  selector.addBox([-0.0242, 0.0245, -0.036], [0.008, 0.005, 0.022], 'AK_SteelBright', [0, 0, 0], 0.001);

  return model;
}
