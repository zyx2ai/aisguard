import * as THREE from 'three';
import { createCarbonNylonTexture, createTireTreadTexture } from './textures.js';

export const S = 0.01; // 1 mm = 0.01 world units
export const WHEEL_R = 12.5 * S;
export const AXLE_SPACING = 26.0 * S; // 26 mm between adjacent wheel axles

// Build a crisp true-tooth spoked spur gear geometry (extruded along Z)
function createSpokedGearGeometry(teeth, modMm, widthMm, boreMm, spokeHoles = 4) {
  const rp = 0.5 * modMm * teeth * S;
  const ra = (0.5 * modMm * teeth + 0.90 * modMm) * S;
  const rr = (0.5 * modMm * teeth - 1.10 * modMm) * S;
  const pitchAngle = (Math.PI * 2) / teeth;
  const haRoot = 0.30 * pitchAngle;
  const haTip = 0.14 * pitchAngle;

  const shape = new THREE.Shape();
  for (let k = 0; k < teeth; k++) {
    const th = k * pitchAngle;
    const pts = [
      [rr * Math.cos(th - haRoot), rr * Math.sin(th - haRoot)],
      [ra * Math.cos(th - haTip),  ra * Math.sin(th - haTip)],
      [ra * Math.cos(th + haTip),  ra * Math.sin(th + haTip)],
      [rr * Math.cos(th + haRoot), rr * Math.sin(th + haRoot)],
    ];
    if (k === 0) shape.moveTo(pts[0][0], pts[0][1]);
    else shape.lineTo(pts[0][0], pts[0][1]);
    shape.lineTo(pts[1][0], pts[1][1]);
    shape.lineTo(pts[2][0], pts[2][1]);
    shape.lineTo(pts[3][0], pts[3][1]);
  }
  shape.closePath();

  // Center bore
  const bore = new THREE.Path();
  bore.absarc(0, 0, 0.5 * boreMm * S, 0, Math.PI * 2, true);
  shape.holes.push(bore);

  // Topology web lightening holes
  if (spokeHoles > 0 && rr > 2.2 * S) {
    const holeR = 0.52 * S;
    const ringR = 0.5 * (0.5 * boreMm * S + rr);
    for (let i = 0; i < spokeHoles; i++) {
      const a = (i * Math.PI * 2) / spokeHoles;
      const h = new THREE.Path();
      h.absarc(ringR * Math.cos(a), ringR * Math.sin(a), holeR, 0, Math.PI * 2, true);
      shape.holes.push(h);
    }
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: widthMm * S,
    bevelEnabled: true,
    bevelThickness: 0.12 * S,
    bevelSize: 0.08 * S,
    bevelSegments: 1,
  });
  geo.translate(0, 0, -0.5 * widthMm * S);
  return geo;
}

// Inverted-V PA12-CF arch side plate with 4 topology lightening holes
function createArchPlateGeometry(thickMm, rEndMm = 4.4, rApexMm = 4.9, withTopoHoles = true) {
  const hs = 13.0 * S;
  const apexY = 12.45 * S;
  const L = Math.hypot(hs, apexY);
  const nx = -apexY / L;
  const ny = hs / L;
  const wo = rEndMm * S;
  const wi = rEndMm * 0.82 * S;

  const pts = [
    [-hs - wo, 0],
    [-hs + nx * wo, ny * wo],
    [nx * wo, apexY + ny * wo],
    [0, apexY + rApexMm * S],
    [-nx * wo, apexY + ny * wo],
    [hs - nx * wo, ny * wo],
    [hs + wo, 0],
    [hs, -wo],
    [hs + nx * wi, -ny * wi],
    [0, apexY - rApexMm * 1.15 * S],
    [-hs - nx * wi, -ny * wi],
    [-hs, -wo],
  ];

  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], pts[i][1]);
  shape.closePath();

  const shaftHoles = [
    [-13.0, 0, 1.6], [13.0, 0, 1.6],
    [-6.5, 6.225, 1.3], [0, 12.45, 1.3], [6.5, 6.225, 1.3],
  ];
  for (const [hx, hy, hr] of shaftHoles) {
    const p = new THREE.Path();
    p.absarc(hx * S, hy * S, hr * S, 0, Math.PI * 2, true);
    shape.holes.push(p);
  }
  if (withTopoHoles) {
    for (const [hx, hy] of [[-9.75, 3.11], [-3.25, 9.34], [3.25, 9.34], [9.75, 3.11]]) {
      const p = new THREE.Path();
      p.absarc(hx * S, hy * S, 1.0 * S, 0, Math.PI * 2, true);
      shape.holes.push(p);
    }
  }

  const geo = new THREE.ExtrudeGeometry(shape, { depth: thickMm * S, bevelEnabled: false });
  geo.translate(0, 0, -0.5 * thickMm * S);
  return geo;
}

export function createCTbot() {
  const root = new THREE.Group();
  root.name = 'CTbot_Root';

  const carbonTex = createCarbonNylonTexture();
  const treadTex = createTireTreadTexture();

  // Photorealistic PBR Materials matching our Fusion 360 PA12-CF + Optical Dome design
  const mats = {
    rubber: new THREE.MeshStandardMaterial({
      color: 0x16181c, roughness: 0.85, metalness: 0.05,
      bumpMap: treadTex, bumpScale: 0.004,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xd4a64a, roughness: 0.24, metalness: 0.92,
    }),
    nickel: new THREE.MeshStandardMaterial({
      color: 0xcbd5e1, roughness: 0.18, metalness: 0.95,
    }),
    steel: new THREE.MeshStandardMaterial({
      color: 0xaab4c0, roughness: 0.28, metalness: 0.88,
    }),
    pacfDark: new THREE.MeshStandardMaterial({
      map: carbonTex, color: 0x3a424d, roughness: 0.58, metalness: 0.15,
    }),
    pacfLight: new THREE.MeshStandardMaterial({
      map: carbonTex, color: 0x5c6675, roughness: 0.52, metalness: 0.18,
    }),
    gearRed: new THREE.MeshStandardMaterial({
      color: 0xb92b27, roughness: 0.28, metalness: 0.78,
    }),
    gearBlue: new THREE.MeshStandardMaterial({
      color: 0x1d6fb8, roughness: 0.28, metalness: 0.78,
    }),
    encoderBlue: new THREE.MeshStandardMaterial({
      color: 0x1e64b4, roughness: 0.25, metalness: 0.82,
    }),
    blackMatte: new THREE.MeshStandardMaterial({
      color: 0x1c2026, roughness: 0.62, metalness: 0.12,
    }),
    pcbGreen: new THREE.MeshStandardMaterial({
      color: 0x1f6e3d, roughness: 0.45, metalness: 0.15,
    }),
    fpcYellow: new THREE.MeshStandardMaterial({
      color: 0xe6a817, roughness: 0.30, metalness: 0.12, side: THREE.DoubleSide,
    }),
    lensGlass: new THREE.MeshPhysicalMaterial({
      color: 0x0c3c68, roughness: 0.05, metalness: 0.1, clearcoat: 1.0, reflectivity: 0.95,
    }),
    ledEmissive: new THREE.MeshStandardMaterial({
      color: 0xffffff, emissive: 0xe0f7ff, emissiveIntensity: 3.5, roughness: 0.1,
    }),
    // Crystal-clear optical polycarbonate dome & shell
    clearDome: new THREE.MeshPhysicalMaterial({
      color: 0xeaf6ff,
      roughness: 0.05,
      metalness: 0.0,
      transmission: 0.90,
      transparent: true,
      opacity: 0.32,
      ior: 1.58,
      thickness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      depthWrite: false,
    }),
    clearCowl: new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      roughness: 0.10,
      metalness: 0.05,
      transmission: 0.78,
      transparent: true,
      opacity: 0.26,
      ior: 1.52,
      clearcoat: 0.8,
      depthWrite: false,
    }),
    beamMat: new THREE.MeshBasicMaterial({
      color: 0xc8f0ff,
      transparent: true,
      opacity: 0.11,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  };

  // Shared Geometries
  const geoGearRed = createSpokedGearGeometry(15, 0.6, 3.2, 3.0, 4);
  const geoGearBlue = createSpokedGearGeometry(15, 0.6, 3.2, 2.5, 4);
  const geoPinionBrass = createSpokedGearGeometry(20, 0.6, 3.2, 3.0, 4);
  const geoTorsoPlateIn = createArchPlateGeometry(1.8, 4.4, 4.9, true);
  const geoTorsoPlateOut = createArchPlateGeometry(0.6, 2.6, 3.0, true);

  const spinningWheels = [];
  const spinningGears = []; // { mesh, dir }
  const shellMeshes = [];
  const ndtSensorMeshes = [];
  let utPulseRing = null;

  // =========================================================================
  // 1. 5 ARTICULATED WHEEL AXLES (each carries 2 Magnetic Wheels + 2 Red Wheel Gears)
  // =========================================================================
  const axleGroups = [];
  const tireGeo = new THREE.CylinderGeometry(12.5 * S, 12.5 * S, 9.0 * S, 28);
  tireGeo.rotateX(Math.PI / 2);
  const yokeGeo = new THREE.CylinderGeometry(10.2 * S, 10.2 * S, 9.2 * S, 24);
  yokeGeo.rotateX(Math.PI / 2);
  const collarGeo = new THREE.CylinderGeometry(3.6 * S, 3.6 * S, 9.8 * S, 18);
  collarGeo.rotateX(Math.PI / 2);
  const axleShaftGeo = new THREE.CylinderGeometry(1.5 * S, 1.5 * S, 53.6 * S, 14);
  axleShaftGeo.rotateX(Math.PI / 2);

  for (let i = 0; i < 5; i++) {
    const ag = new THREE.Group();
    const shaft = new THREE.Mesh(axleShaftGeo, mats.steel);
    shaft.castShadow = true;
    ag.add(shaft);

    const spinHub = new THREE.Group();
    for (const sgn of [1, -1]) {
      const wGroup = new THREE.Group();
      wGroup.position.z = sgn * 21.75 * S;
      const tire = new THREE.Mesh(tireGeo, mats.rubber);
      tire.castShadow = true;
      tire.receiveShadow = true;
      const yoke = new THREE.Mesh(yokeGeo, mats.brass);
      const collar = new THREE.Mesh(collarGeo, mats.pacfDark);
      // Small radial bolt detail so wheel spin is unmistakably visible!
      const pinGeo = new THREE.CylinderGeometry(0.9 * S, 0.9 * S, 9.4 * S, 8);
      pinGeo.rotateX(Math.PI / 2);
      for (let b = 0; b < 4; b++) {
        const ba = (b * Math.PI) / 2;
        const pin = new THREE.Mesh(pinGeo, mats.steel);
        pin.position.set(6.4 * S * Math.cos(ba), 6.4 * S * Math.sin(ba), 0);
        wGroup.add(pin);
      }
      wGroup.add(tire, yoke, collar);
      spinHub.add(wGroup);

      // Wheel gear (Red Z=15)
      const wg = new THREE.Mesh(geoGearRed, mats.gearRed);
      wg.position.z = sgn * 14.9 * S;
      spinHub.add(wg);
    }
    ag.add(spinHub);
    spinningWheels.push(spinHub);
    root.add(ag);
    axleGroups.push(ag);
  }

  // Helper to populate common 3-idler SGC arch + PA12-CF side plates on any link
  function addArchSGC(linkGroup, isDriveUnit = false) {
    const plateMat = isDriveUnit ? mats.pacfDark : mats.pacfLight;
    for (const sgn of [1, -1]) {
      const pIn = new THREE.Mesh(geoTorsoPlateIn, plateMat);
      pIn.position.z = sgn * 12.1 * S;
      pIn.castShadow = true;
      linkGroup.add(pIn);

      const pOut = new THREE.Mesh(geoTorsoPlateOut, mats.pacfLight);
      pOut.position.z = sgn * 16.85 * S;
      linkGroup.add(pOut);

      // 3 Idler gears: Blue(-6.5, 6.225), Red(0, 12.45), Blue(+6.5, 6.225)
      const g1 = new THREE.Mesh(geoGearBlue, mats.gearBlue);
      g1.position.set(-6.5 * S, 6.225 * S, sgn * 14.9 * S);
      linkGroup.add(g1);
      spinningGears.push({ mesh: g1, dir: -1 });

      const gApex = new THREE.Mesh(geoGearRed, mats.gearRed);
      gApex.position.set(0, 12.45 * S, sgn * 14.9 * S);
      linkGroup.add(gApex);
      spinningGears.push({ mesh: gApex, dir: 1 });

      const g3 = new THREE.Mesh(geoGearBlue, mats.gearBlue);
      g3.position.set(6.5 * S, 6.225 * S, sgn * 14.9 * S);
      linkGroup.add(g3);
      spinningGears.push({ mesh: g3, dir: -1 });
    }

    // 3 Idler stainless steel shafts
    const idShaftGeo = new THREE.CylinderGeometry(1.25 * S, 1.25 * S, 34.8 * S, 10);
    idShaftGeo.rotateX(Math.PI / 2);
    for (const [sx, sy] of [[-6.5, 6.225], [0, 12.45], [6.5, 6.225]]) {
      const sh = new THREE.Mesh(idShaftGeo, mats.steel);
      sh.position.set(sx * S, sy * S, 0);
      linkGroup.add(sh);
    }
  }

  // =========================================================================
  // 2. 4 ARTICULATED CHAIN LINKS: [0]=Head, [1]=Torso-1, [2]=Torso-2, [3]=Tail
  // =========================================================================
  const linkGroups = [];
  let gimbalYawGroup = null;
  let gimbalPitchGroup = null;
  let gimbalFpvCamera = null;
  let gimbalSpotLight = null;
  let gimbalSpotTarget = null;
  let beamConeMesh = null;

  // Shared Drive Unit Motor Cradle builder (Head & Tail mirror-symmetric!)
  function populateDriveUnit(linkGroup, isHead) {
    addArchSGC(linkGroup, true);

    // Cooled twin-motor PA12-CF cradle rings (left & right rings at Z=+-8.8 leaving open center cooling window!)
    const ringGeo = new THREE.BoxGeometry(27.0 * S, 14.5 * S, 4.6 * S);
    for (const sgn of [1, -1]) {
      const ring = new THREE.Mesh(ringGeo, mats.pacfDark);
      ring.position.set(0, 19.8 * S, sgn * 8.9 * S);
      ring.castShadow = true;
      linkGroup.add(ring);
    }
    // Continuous flat top mount deck (Y = 25.8..27.2 mm)
    const deck = new THREE.Mesh(new THREE.BoxGeometry(24.0 * S, 2.4 * S, 22.8 * S), mats.pacfDark);
    deck.position.set(0, 26.0 * S, 0);
    deck.castShadow = true;
    linkGroup.add(deck);

    // Twin transverse Ø12 mm stainless gearmotors with alternating blue encoders & brass Z=20 pinions
    const motorCanGeo = new THREE.CylinderGeometry(6.0 * S, 6.0 * S, 26.0 * S, 20);
    motorCanGeo.rotateX(Math.PI / 2);
    const encGeo = new THREE.CylinderGeometry(5.6 * S, 5.6 * S, 5.2 * S, 20);
    encGeo.rotateX(Math.PI / 2);
    const mDx = 7.80 * S;
    const mY = 19.48 * S;

    const motorSpecs = [
      { x:  mDx, encZ:  15.6 * S, pinZ: -14.9 * S },
      { x: -mDx, encZ: -15.6 * S, pinZ:  14.9 * S },
    ];
    for (const ms of motorSpecs) {
      const can = new THREE.Mesh(motorCanGeo, mats.steel);
      can.position.set(ms.x, mY, 0);
      can.castShadow = true;
      linkGroup.add(can);

      const enc = new THREE.Mesh(encGeo, mats.encoderBlue);
      enc.position.set(ms.x, mY, ms.encZ);
      linkGroup.add(enc);

      const pin = new THREE.Mesh(geoPinionBrass, mats.brass);
      pin.position.set(ms.x, mY, ms.pinZ);
      linkGroup.add(pin);
      spinningGears.push({ mesh: pin, dir: -0.75 });
    }

    // Clear polycarbonate side armor fairings over motors + encoders
    for (const sgn of [1, -1]) {
      const fair = new THREE.Mesh(new THREE.BoxGeometry(33.4 * S, 14.8 * S, 1.4 * S), mats.clearCowl);
      fair.position.set(0, 21.2 * S, sgn * 19.5 * S);
      linkGroup.add(fair);
      shellMeshes.push(fair);
    }
    const endShield = new THREE.Mesh(new THREE.BoxGeometry(1.4 * S, 14.8 * S, 39.8 * S), mats.clearCowl);
    endShield.position.set((isHead ? 17.4 : -17.4) * S, 21.2 * S, 0);
    linkGroup.add(endShield);
    shellMeshes.push(endShield);
  }

  // --- LINK 0: HEAD DRIVE UNIT + 2-DOF MICRO GIMBAL + HEMISPHERICAL OPTICAL DOME ---
  const headLink = new THREE.Group();
  populateDriveUnit(headLink, true);

  const gimbalRoot = new THREE.Group();
  gimbalRoot.position.set(0, 27.2 * S, 0);
  headLink.add(gimbalRoot);

  // Gimbal PA12-CF base plate + twin micro motors + brass worms
  const gBase = new THREE.Mesh(new THREE.BoxGeometry(23.0 * S, 2.2 * S, 23.6 * S), mats.pacfLight);
  gBase.position.set(0, 1.1 * S, 0);
  gBase.castShadow = true;
  gimbalRoot.add(gBase);

  const microMotorGeo = new THREE.CylinderGeometry(3.6 * S, 3.6 * S, 12.6 * S, 16);
  microMotorGeo.rotateZ(Math.PI / 2);
  const wormGeo = new THREE.CylinderGeometry(2.1 * S, 2.1 * S, 4.8 * S, 14);
  wormGeo.rotateZ(Math.PI / 2);
  for (const mz of [6.65 * S, -7.75 * S]) {
    const mm = new THREE.Mesh(microMotorGeo, mats.steel);
    mm.position.set(-4.0 * S, 5.9 * S, mz);
    gimbalRoot.add(mm);
    const wm = new THREE.Mesh(wormGeo, mats.brass);
    wm.position.set(4.8 * S, 5.9 * S, mz);
    gimbalRoot.add(wm);
  }
  const gPcb = new THREE.Mesh(new THREE.BoxGeometry(5.6 * S, 1.0 * S, 12.4 * S), mats.pcbGreen);
  gPcb.position.set(-8.0 * S, 10.3 * S, 0);
  gimbalRoot.add(gPcb);

  // DOF 1: YAW TURRET STAGE
  gimbalYawGroup = new THREE.Group();
  gimbalYawGroup.position.set(4.5 * S, 0, 0);
  gimbalRoot.add(gimbalYawGroup);

  const yawGearGeo = createSpokedGearGeometry(18, 0.5, 3.0, 3.0, 0);
  yawGearGeo.rotateX(Math.PI / 2);
  const yawGear = new THREE.Mesh(yawGearGeo, mats.brass);
  yawGear.position.y = 5.8 * S;
  gimbalYawGroup.add(yawGear);

  const yawDisk = new THREE.Mesh(new THREE.CylinderGeometry(5.2 * S, 5.2 * S, 2.0 * S, 20), mats.pacfLight);
  yawDisk.position.y = 8.5 * S;
  gimbalYawGroup.add(yawDisk);

  for (const sgn of [1, -1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(5.2 * S, 8.6 * S, 1.3 * S), mats.pacfLight);
    arm.position.set(0, 12.8 * S, sgn * 4.75 * S);
    gimbalYawGroup.add(arm);
  }

  // DOF 2: PITCH CAMERA STAGE (with real LEDs, SpotLight, Volumetric Beam & FPV Camera!)
  gimbalPitchGroup = new THREE.Group();
  gimbalPitchGroup.position.set(0, 15.15 * S, 0);
  gimbalYawGroup.add(gimbalPitchGroup);

  const pShaft = new THREE.Mesh(new THREE.CylinderGeometry(1.2 * S, 1.2 * S, 14.8 * S, 12), mats.steel);
  pShaft.rotation.x = Math.PI / 2;
  gimbalPitchGroup.add(pShaft);

  const pGearGeo = createSpokedGearGeometry(14, 0.45, 1.9, 2.4, 0);
  const pGear = new THREE.Mesh(pGearGeo, mats.brass);
  pGear.position.z = -7.75 * S;
  gimbalPitchGroup.add(pGear);

  // Matte-black compact square micro inspection camera cube
  const camCube = new THREE.Mesh(new THREE.BoxGeometry(8.2 * S, 10.2 * S, 11.0 * S), mats.blackMatte);
  camCube.position.set(4.5 * S, 0.1 * S, 0);
  camCube.castShadow = true;
  gimbalPitchGroup.add(camCube);

  const bezel = new THREE.Mesh(new THREE.CylinderGeometry(3.4 * S, 3.4 * S, 1.2 * S, 20), mats.pacfLight);
  bezel.rotation.z = Math.PI / 2;
  bezel.position.set(9.1 * S, 0.2 * S, 0);
  gimbalPitchGroup.add(bezel);

  const lens = new THREE.Mesh(new THREE.CylinderGeometry(2.5 * S, 2.5 * S, 0.5 * S, 20), mats.lensGlass);
  lens.rotation.z = Math.PI / 2;
  lens.position.set(9.7 * S, 0.2 * S, 0);
  gimbalPitchGroup.add(lens);

  // 4 glowing white corner LEDs
  const ledGeo = new THREE.SphereGeometry(0.75 * S, 10, 10);
  for (const [lz, ly] of [[-3.6, 3.6], [3.6, 3.6], [-3.6, -3.2], [3.6, -3.2]]) {
    const led = new THREE.Mesh(ledGeo, mats.ledEmissive);
    led.position.set(8.8 * S, ly * S, lz * S);
    gimbalPitchGroup.add(led);
  }

  // Co-mounted Micro IR Thermopile + ToF Laser Ranging Sensor (on gimbal lower chin, ~5 g)
  const irBody = new THREE.Mesh(new THREE.CylinderGeometry(1.7 * S, 1.7 * S, 2.6 * S, 14), mats.brass);
  irBody.rotation.z = Math.PI / 2;
  irBody.position.set(8.6 * S, -5.8 * S, 0);
  const irLens = new THREE.Mesh(new THREE.CylinderGeometry(1.1 * S, 1.1 * S, 0.5 * S, 14), mats.lensGlass);
  irLens.rotation.z = Math.PI / 2;
  irLens.position.set(9.9 * S, -5.8 * S, 0);
  gimbalPitchGroup.add(irBody, irLens);
  ndtSensorMeshes.push(irBody, irLens);

  // Real dynamic SpotLight mounted inside the 2-DOF gimbal camera!
  gimbalSpotLight = new THREE.SpotLight(0xeef8ff, 3.8, 12.0, Math.PI * 0.26, 0.55, 1.4);
  gimbalSpotLight.position.set(10.5 * S, 0.2 * S, 0);
  gimbalSpotTarget = new THREE.Object3D();
  gimbalSpotTarget.position.set(220 * S, 0.2 * S, 0);
  gimbalPitchGroup.add(gimbalSpotLight);
  gimbalPitchGroup.add(gimbalSpotTarget);
  gimbalSpotLight.target = gimbalSpotTarget;

  // Translucent volumetric LED inspection beam cone
  const coneGeo = new THREE.ConeGeometry(0.55, 1.8, 24, 1, true);
  coneGeo.translate(0, -0.9, 0);
  coneGeo.rotateZ(Math.PI / 2); // Tip at origin, cone opens along +X
  beamConeMesh = new THREE.Mesh(coneGeo, mats.beamMat);
  beamConeMesh.position.set(10.0 * S, 0.2 * S, 0);
  gimbalPitchGroup.add(beamConeMesh);

  // Live Onboard FPV PerspectiveCamera mounted right at the camera lens looking along +X!
  gimbalFpvCamera = new THREE.PerspectiveCamera(62, 270 / 162, 0.04, 25);
  gimbalFpvCamera.position.set(15.6 * S, 0.2 * S, 0); // Just outside dome surface for crisp glare-free feed
  gimbalFpvCamera.rotation.y = -Math.PI / 2; // Local +X forward
  gimbalPitchGroup.add(gimbalFpvCamera);

  // CRYSTAL-CLEAR HEMISPHERICAL OPTICAL POLYCARBONATE DOME (R_out = 15.3 mm!)
  const domeGeo = new THREE.SphereGeometry(15.3 * S, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.55);
  const domeMesh = new THREE.Mesh(domeGeo, mats.clearDome);
  domeMesh.position.set(4.5 * S, 15.15 * S, 0);
  gimbalRoot.add(domeMesh);
  shellMeshes.push(domeMesh);

  const domeSkirtGeo = new THREE.CylinderGeometry(15.3 * S, 15.3 * S, 11.0 * S, 32, 1, true);
  const domeSkirt = new THREE.Mesh(domeSkirtGeo, mats.clearCowl);
  domeSkirt.position.set(4.5 * S, 8.2 * S, 0);
  gimbalRoot.add(domeSkirt);
  shellMeshes.push(domeSkirt);

  root.add(headLink);
  linkGroups.push(headLink);

  // --- LINKS 1 & 2: TWO MODULAR PA12-CF TORSO TRANSMISSION UNITS ---
  for (let t = 0; t < 2; t++) {
    const tLink = new THREE.Group();
    addArchSGC(tLink, false);

    // 4-ribbed PA12-CF Torso Arch Bridge (with 3 topology weight-relief slots!)
    for (const rz of [-9.9, -3.25, 3.25, 9.9]) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(17.5 * S, 3.2 * S, 2.2 * S), mats.pacfLight);
      rib.position.set(0, 15.2 * S, rz * S);
      tLink.add(rib);
    }

    // Central STM32F412 Green PCB + 6-DOF IMU + MEMS CH4/H2S Gas Sniffer + Spring-Loaded UT Probe on Front Torso (t === 0)
    if (t === 0) {
      const pcb = new THREE.Mesh(new THREE.BoxGeometry(16.0 * S, 1.5 * S, 18.0 * S), mats.pcbGreen);
      pcb.position.set(-10.0 * S, 15.5 * S, 0);
      tLink.add(pcb);
      const mcu = new THREE.Mesh(new THREE.BoxGeometry(7.0 * S, 1.2 * S, 7.0 * S), mats.blackMatte);
      mcu.position.set(-10.0 * S, 16.8 * S, 0);
      tLink.add(mcu);

      // 1) Spring-loaded 5 MHz Dry-Coupled Ultrasonic Wall-Thickness (UT) Probe underneath Torso-1 (18 g)
      const utHousing = new THREE.Mesh(new THREE.CylinderGeometry(4.6 * S, 4.6 * S, 11.5 * S, 18), mats.brass);
      utHousing.position.set(0, -3.2 * S, 0);
      const utTip = new THREE.Mesh(new THREE.CylinderGeometry(3.8 * S, 3.4 * S, 2.8 * S, 18), mats.encoderBlue);
      utTip.position.set(0, -9.8 * S, 0);
      const utRingMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8, transparent: true, opacity: 0.55, side: THREE.DoubleSide,
      });
      utPulseRing = new THREE.Mesh(new THREE.RingGeometry(4.0 * S, 5.8 * S, 24), utRingMat);
      utPulseRing.rotation.x = Math.PI / 2;
      utPulseRing.position.set(0, -11.4 * S, 0);
      tLink.add(utHousing, utTip, utPulseRing);
      ndtSensorMeshes.push(utHousing, utTip, utPulseRing);

      // 2) MEMS CH4 / H2S Combustible Gas Sniffer Pod on Torso-1 front side deck (4 g)
      const gasCap = new THREE.Mesh(new THREE.CylinderGeometry(3.4 * S, 3.8 * S, 4.2 * S, 16), mats.nickel);
      gasCap.position.set(6.5 * S, 18.8 * S, 6.2 * S);
      const gasMesh = new THREE.Mesh(new THREE.CylinderGeometry(2.6 * S, 2.6 * S, 0.8 * S, 16), mats.brass);
      gasMesh.position.set(6.5 * S, 21.1 * S, 6.2 * S);
      tLink.add(gasCap, gasMesh);
      ndtSensorMeshes.push(gasCap, gasMesh);
    }

    // 3) 4-Channel 3-Axis Hall MFL Flux-Leakage Array Bar underneath Torso-2 (t === 1, 5 g — leverages existing N54 magnets!)
    if (t === 1) {
      const mflBar = new THREE.Mesh(new THREE.BoxGeometry(6.2 * S, 2.2 * S, 22.0 * S), mats.pcbGreen);
      mflBar.position.set(0, -8.8 * S, 0);
      const mflBracket = new THREE.Mesh(new THREE.BoxGeometry(4.0 * S, 16.0 * S, 6.0 * S), mats.pacfDark);
      mflBracket.position.set(0, 0.2 * S, 0);
      tLink.add(mflBar, mflBracket);
      ndtSensorMeshes.push(mflBar, mflBracket);
      for (const hz of [-7.5, -2.5, 2.5, 7.5]) {
        const hallIc = new THREE.Mesh(new THREE.BoxGeometry(3.0 * S, 1.4 * S, 3.0 * S), mats.blackMatte);
        hallIc.position.set(0, -10.2 * S, hz * S);
        tLink.add(hallIc);
        ndtSensorMeshes.push(hallIc);
      }
    }

    // Segmented Transparent Polycarbonate Torso Arch Cover
    const tCover = new THREE.Mesh(new THREE.BoxGeometry(20.0 * S, 8.0 * S, 38.0 * S), mats.clearCowl);
    tCover.position.set(0, 17.8 * S, 0);
    tLink.add(tCover);
    shellMeshes.push(tCover);

    root.add(tLink);
    linkGroups.push(tLink);
  }

  // --- LINK 3: TAIL DRIVE UNIT + REAR STREAMLINED CAMERA POD + CLEAR CANOPY ---
  const tailLink = new THREE.Group();
  populateDriveUnit(tailLink, false);

  const rearPod = new THREE.Mesh(new THREE.BoxGeometry(14.0 * S, 24.0 * S, 16.0 * S), mats.blackMatte);
  rearPod.position.set(0, 39.2 * S, 0);
  rearPod.castShadow = true;
  tailLink.add(rearPod);

  const rLens = new THREE.Mesh(new THREE.CylinderGeometry(3.4 * S, 3.4 * S, 1.6 * S, 18), mats.lensGlass);
  rLens.rotation.z = Math.PI / 2;
  rLens.position.set(-7.6 * S, 46.0 * S, 0);
  tailLink.add(rLens);

  const rCanopy = new THREE.Mesh(new THREE.BoxGeometry(24.0 * S, 28.0 * S, 23.0 * S), mats.clearDome);
  rCanopy.position.set(0, 41.5 * S, 0);
  tailLink.add(rCanopy);
  shellMeshes.push(rCanopy);

  const gland = new THREE.Mesh(new THREE.CylinderGeometry(3.2 * S, 2.6 * S, 13.0 * S, 14), mats.blackMatte);
  gland.rotation.z = Math.PI / 2;
  gland.position.set(-21.5 * S, 19.5 * S, 0);
  tailLink.add(gland);

  root.add(tailLink);
  linkGroups.push(tailLink);

  // =========================================================================
  // 3. DYNAMIC FLEXING YELLOW FPC RIBBON & TRAILING BLACK UMBILICAL TETHER
  // =========================================================================
  const fpcGeo = new THREE.PlaneGeometry(1, 15.0 * S, 24, 1);
  const fpcMesh = new THREE.Mesh(fpcGeo, mats.fpcYellow);
  root.add(fpcMesh);

  const cablePts = [];
  for (let i = 0; i < 28; i++) cablePts.push(new THREE.Vector3(0, 0, 0));
  let cableMesh = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cablePts), 24, 2.2 * S, 8, false),
    mats.blackMatte
  );
  root.add(cableMesh);

  // Reusable vectors for zero-GC animation loop
  const _xAxis = new THREE.Vector3();
  const _yAxis = new THREE.Vector3();
  const _zAxis = new THREE.Vector3();
  const _zRef = new THREE.Vector3();
  const _mat4 = new THREE.Matrix4();
  const _mid = new THREE.Vector3();
  const _pTmp = new THREE.Vector3();

  // Articulated 5-Axle Pose Update!
  // axleFrames: array of 5 objects { pos, center, normal, tangent, side }
  // Ordered from Front Axle [0] to Rear Axle [4]
  function updateArticulation(axleFrames, wheelSpinRad, yawRad, pitchRad, trailPoints) {
    // 1. Place all 5 wheel axles cleanly on exact wheel centers with singularity-free lateral shaft axes
    const axleCenters = [];
    const axleSideAxes = [];
    for (let i = 0; i < 5; i++) {
      const f = axleFrames[i];
      const c = f.center ? f.center.clone() : f.pos.clone().addScaledVector(f.normal, WHEEL_R);
      axleCenters.push(c);

      _xAxis.copy(f.tangent).normalize();
      if (f.side) {
        _zAxis.copy(f.side).normalize();
      } else {
        _zAxis.crossVectors(_xAxis, f.normal).normalize();
      }
      _yAxis.crossVectors(_zAxis, _xAxis).normalize();
      _zAxis.crossVectors(_xAxis, _yAxis).normalize();
      axleSideAxes.push(_zAxis.clone());

      _mat4.makeBasis(_xAxis, _yAxis, _zAxis);
      axleGroups[i].position.copy(c);
      axleGroups[i].quaternion.setFromRotationMatrix(_mat4);
      spinningWheels[i].rotation.z = -wheelSpinRad;
    }

    // 2. Place all 4 articulated links bridging adjacent axles [k] <-> [k+1]
    // Using averaged axle shaft axes (_zRef) guarantees 100% flip-free orientation even on 90° vertical flange walls!
    const linkPitchDegs = [];
    const linkFwds = [];
    for (let k = 0; k < 4; k++) {
      const pFront = axleCenters[k];
      const pRear = axleCenters[k + 1];
      _mid.addVectors(pFront, pRear).multiplyScalar(0.5);

      _xAxis.subVectors(pFront, pRear).normalize();
      _zRef.addVectors(axleSideAxes[k], axleSideAxes[k + 1]).normalize();
      _yAxis.crossVectors(_zRef, _xAxis).normalize();
      _zAxis.crossVectors(_xAxis, _yAxis).normalize();

      _mat4.makeBasis(_xAxis, _yAxis, _zAxis);
      linkGroups[k].position.copy(_mid);
      linkGroups[k].quaternion.setFromRotationMatrix(_mat4);
      linkFwds.push(_xAxis.clone());

      // Compute signed relative pitch angle (+ = front link pitched UP relative to rear link!)
      if (k > 0) {
        const prevFwd = linkFwds[k - 1];
        const dot = Math.max(-1, Math.min(1, prevFwd.dot(_xAxis)));
        const cross = new THREE.Vector3().crossVectors(_xAxis, prevFwd);
        const sgn = cross.dot(_zAxis) >= 0 ? 1 : -1;
        linkPitchDegs.push(sgn * THREE.MathUtils.radToDeg(Math.acos(dot)));
      } else {
        linkPitchDegs.push(0);
      }
    }

    // 3. Spin all meshing SGC idler gears & brass motor pinions
    for (const g of spinningGears) {
      g.mesh.rotation.z = -wheelSpinRad * g.dir;
    }

    // 4. Actuate 2-DOF Micro Gimbal
    gimbalYawGroup.rotation.y = yawRad;
    gimbalPitchGroup.rotation.z = pitchRad;

    // 5. Dynamically flex Yellow FPC Ribbon along the 4 link tops!
    for (let k = 0; k < 4; k++) linkGroups[k].updateMatrixWorld(true);
    const anchors = [
      new THREE.Vector3(-13 * S, 20.8 * S, 0).applyMatrix4(linkGroups[0].matrixWorld),
      new THREE.Vector3(  0 * S, 19.0 * S, 0).applyMatrix4(linkGroups[1].matrixWorld),
      new THREE.Vector3(  0 * S, 19.0 * S, 0).applyMatrix4(linkGroups[2].matrixWorld),
      new THREE.Vector3( 13 * S, 20.8 * S, 0).applyMatrix4(linkGroups[3].matrixWorld),
    ];

    const fpcCurve = new THREE.CatmullRomCurve3(anchors);
    const posAttr = fpcGeo.attributes.position;
    const segs = 24;
    const halfW = 7.5 * S;
    const sideVec = new THREE.Vector3(0, 0, 1).applyQuaternion(linkGroups[1].quaternion);
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      fpcCurve.getPoint(t, _pTmp);
      const idx0 = i;
      const idx1 = (segs + 1) + i;
      posAttr.setXYZ(idx0, _pTmp.x - sideVec.x * halfW, _pTmp.y - sideVec.y * halfW, _pTmp.z - sideVec.z * halfW);
      posAttr.setXYZ(idx1, _pTmp.x + sideVec.x * halfW, _pTmp.y + sideVec.y * halfW, _pTmp.z + sideVec.z * halfW);
    }
    posAttr.needsUpdate = true;
    fpcGeo.computeVertexNormals();

    // 6. Update Trailing Umbilical Cable behind Tail
    if (trailPoints && trailPoints.length >= 4) {
      const tailGlandPos = new THREE.Vector3(-25 * S, 19.5 * S, 0).applyMatrix4(linkGroups[3].matrixWorld);
      const pts = [tailGlandPos, ...trailPoints];
      const newGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 2.2 * S, 8, false);
      cableMesh.geometry.dispose();
      cableMesh.geometry = newGeo;
    }

    return {
      center: axleCenters[2].clone(),
      headPos: axleCenters[0].clone(),
      forward: new THREE.Vector3().subVectors(axleCenters[0], axleCenters[4]).normalize(),
      up: axleFrames[2].normal.clone(),
      side: axleSideAxes[2].clone(),
      pitch1: linkPitchDegs[1] || 0,
      pitch4: linkPitchDegs[3] || 0,
    };
  }

  function setShellVisible(vis) {
    for (const m of shellMeshes) m.visible = vis;
  }

  function setBeamsVisible(vis) {
    beamConeMesh.visible = vis;
    gimbalSpotLight.intensity = vis ? 3.8 : 0.4;
  }

  function setNdtSensorsVisible(vis) {
    for (const m of ndtSensorMeshes) m.visible = vis;
  }

  function updateUtPulse(timeSec, isAlert) {
    if (!utPulseRing || !utPulseRing.visible) return;
    const p = (timeSec * 2.4) % 1.0;
    const sc = 0.75 + p * 0.95;
    utPulseRing.scale.set(sc, sc, 1);
    utPulseRing.material.opacity = (1.0 - p) * 0.75;
    utPulseRing.material.color.setHex(isAlert ? 0xef4444 : 0x38bdf8);
  }

  return {
    root,
    gimbalFpvCamera,
    updateArticulation,
    setShellVisible,
    setBeamsVisible,
    setNdtSensorsVisible,
    updateUtPulse,
  };
}
