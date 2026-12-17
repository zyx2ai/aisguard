import * as THREE from 'three';
import {
  createPipeExteriorTextures,
  createPipeInteriorTextures,
  createRefineryFloorTexture,
} from './textures.js';
import { AXLE_SPACING, WHEEL_R } from './ctbot.js';

export const PIPE_Y = 2.4;
export const R_IN = 0.86;     // Inner pipe radius (172 mm visual bore)
export const R_OUT = 0.96;    // Outer pipe radius (192 mm OD)
export const R_FLANGE = 1.24; // Raised bolted flange outer radius (+28 mm ferromagnetic step)
export const R_BEND = 2.40;   // 90-deg elbow centerline bend radius

// Exact chordal wheel-contact radii accounting for wheel track half-width (Z = +-0.2175, tire inner/outer +-0.1725..+-0.2625)
const R_EXT_CONTACT = Math.sqrt(R_OUT * R_OUT - 0.1725 * 0.1725);          // ~0.944 (outer pipe tangent)
const R_FLANGE_CONTACT = Math.sqrt(R_FLANGE * R_FLANGE - 0.1725 * 0.1725); // ~1.228 (flange rim tangent)
const R_INT_CONTACT = Math.sqrt(R_IN * R_IN - 0.255 * 0.255);              // ~0.821 (inner pipe wall tangent)

// Physical flange geometry half-width (2 bolted flange discs at x = +-0.14, thickness 0.22 -> outer faces at x = +-0.25)
const FLANGE_HALF_W = 0.25;

// =========================================================================
// BUILD REALISTIC OIL & GAS REFINERY PIPELINE COURSE
// =========================================================================
export function createPipelineEnvironment() {
  const group = new THREE.Group();
  const cutawayMeshes = [];

  const extTex = createPipeExteriorTextures();
  const intTex = createPipeInteriorTextures();
  const floorTex = createRefineryFloorTexture();

  extTex.map.repeat.set(3, 2);
  extTex.roughnessMap.repeat.set(3, 2);
  extTex.bumpMap.repeat.set(3, 2);
  intTex.map.repeat.set(4, 2);
  intTex.bumpMap.repeat.set(4, 2);

  const matPipeExt = new THREE.MeshStandardMaterial({
    map: extTex.map,
    roughnessMap: extTex.roughnessMap,
    bumpMap: extTex.bumpMap,
    bumpScale: 0.018,
    roughness: 0.62,
    metalness: 0.72,
  });

  const matPipeInt = new THREE.MeshStandardMaterial({
    map: intTex.map,
    bumpMap: intTex.bumpMap,
    bumpScale: 0.022,
    roughness: 0.72,
    metalness: 0.68,
    side: THREE.BackSide,
  });

  const matCutawayGlass = new THREE.MeshPhysicalMaterial({
    color: 0x7dd3fc,
    roughness: 0.12,
    metalness: 0.05,
    transmission: 0.82,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const matFlange = new THREE.MeshStandardMaterial({
    color: 0x394450,
    roughness: 0.48,
    metalness: 0.82,
  });

  const matBolt = new THREE.MeshStandardMaterial({
    color: 0x9aa5b4,
    roughness: 0.30,
    metalness: 0.90,
  });

  const matSupport = new THREE.MeshStandardMaterial({
    color: 0x262f3a,
    roughness: 0.68,
    metalness: 0.65,
  });

  const matValveRed = new THREE.MeshStandardMaterial({
    color: 0xb91c1c,
    roughness: 0.42,
    metalness: 0.55,
  });

  function addBoltedFlange(pos, quat, boltCount = 8, isDouble = true) {
    const fg = new THREE.Group();
    fg.position.copy(pos);
    fg.quaternion.copy(quat);

    const discGeo = new THREE.CylinderGeometry(R_FLANGE, R_FLANGE, 0.22, 40);
    discGeo.rotateZ(Math.PI / 2);
    if (isDouble) {
      const d1 = new THREE.Mesh(discGeo, matFlange);
      d1.position.x = -0.14;
      d1.castShadow = true;
      d1.receiveShadow = true;
      const d2 = new THREE.Mesh(discGeo, matFlange);
      d2.position.x = 0.14;
      d2.castShadow = true;
      d2.receiveShadow = true;
      const gask = new THREE.Mesh(
        new THREE.CylinderGeometry(R_FLANGE - 0.01, R_FLANGE - 0.01, 0.06, 40).rotateZ(Math.PI / 2),
        new THREE.MeshStandardMaterial({ color: 0x15181c, roughness: 0.9 })
      );
      fg.add(d1, d2, gask);
    } else {
      const d = new THREE.Mesh(discGeo, matFlange);
      d.castShadow = true;
      d.receiveShadow = true;
      fg.add(d);
    }

    // 12 Hex bolts recessed cleanly within bolt circle (offset from top crown 90 deg so wheels roll cleanly!)
    const boltR = R_OUT + 0.13;
    const boltGeo = new THREE.CylinderGeometry(0.044, 0.044, isDouble ? 0.62 : 0.34, 6);
    boltGeo.rotateZ(Math.PI / 2);
    const nutGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.07, 6);
    nutGeo.rotateZ(Math.PI / 2);
    for (let i = 0; i < boltCount; i++) {
      const a = ((i + 0.5) * Math.PI * 2) / boltCount;
      const by = boltR * Math.sin(a);
      const bz = boltR * Math.cos(a);
      const bolt = new THREE.Mesh(boltGeo, matBolt);
      bolt.position.set(0, by, bz);
      fg.add(bolt);
      for (const sx of isDouble ? [-0.27, 0.27] : [-0.14, 0.14]) {
        const nut = new THREE.Mesh(nutGeo, matBolt);
        nut.position.set(sx, by, bz);
        fg.add(nut);
      }
    }
    group.add(fg);
  }

  function addPipeSupport(x, z) {
    const sg = new THREE.Group();
    const legH = PIPE_Y - R_OUT + 0.1;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, legH, 0.42), matSupport);
    post.position.set(x, legH / 2, z);
    post.castShadow = true;
    post.receiveShadow = true;
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.12, 1.05), matSupport);
    base.position.set(x, 0.06, z);
    base.receiveShadow = true;
    const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.28, 1.65), matFlange);
    saddle.position.set(x, PIPE_Y - R_OUT, z);
    sg.add(post, base, saddle);
    group.add(sg);
  }

  // 1. Refinery Floor
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(46, 46),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.78, metalness: 0.35 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xd99b1e, roughness: 0.7 });
  for (const sz of [-6.8, 6.8]) {
    const st = new THREE.Mesh(new THREE.PlaneGeometry(20, 0.18), stripeMat);
    st.rotation.x = -Math.PI / 2;
    st.position.set(0.5, 0.01, sz);
    group.add(st);
  }

  // 2. LINE A — EXTERIOR PIPELINE (Straight X=[-5.8..+3.8] + Flange @ X=-1.0 + 90° Elbow @ X=+3.8)
  // Giving extra straight lead-in between Flange (X=-1.0) and Elbow (X=+3.8) so robot has room
  // to execute a REAL non-holonomic helical roll (beta != 0) from top crown (0 deg) to outer flank (90 deg) before the 90° bend!
  const EXT_ELBOW_X = 3.6;
  const FLANGE_X = -1.4;

  const extStraightLen = EXT_ELBOW_X - (-5.8); // 9.4
  const extPipeGeo = new THREE.CylinderGeometry(R_OUT, R_OUT, extStraightLen, 40, 1);
  extPipeGeo.rotateZ(Math.PI / 2);
  const extPipe = new THREE.Mesh(extPipeGeo, matPipeExt);
  extPipe.position.set(-5.8 + extStraightLen * 0.5, PIPE_Y, 2.8);
  extPipe.castShadow = true;
  extPipe.receiveShadow = true;
  group.add(extPipe);

  addBoltedFlange(new THREE.Vector3(FLANGE_X, PIPE_Y, 2.8), new THREE.Quaternion(), 8, true);
  addBoltedFlange(new THREE.Vector3(-5.7, PIPE_Y, 2.8), new THREE.Quaternion(), 8, false);

  const elbowExtPts = [];
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * (Math.PI / 2);
    elbowExtPts.push(new THREE.Vector3(EXT_ELBOW_X + R_BEND * Math.sin(a), PIPE_Y, 0.4 + R_BEND * Math.cos(a)));
  }
  const elbowExtMesh = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(elbowExtPts), 32, R_OUT, 36, false),
    matPipeExt
  );
  elbowExtMesh.castShadow = true;
  elbowExtMesh.receiveShadow = true;
  group.add(elbowExtMesh);

  const qZ = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2);
  addBoltedFlange(new THREE.Vector3(EXT_ELBOW_X + R_BEND, PIPE_Y, 0.4), qZ, 8, true);
  const connGeo = new THREE.CylinderGeometry(R_OUT, R_OUT, 3.8, 32);
  connGeo.rotateX(Math.PI / 2);
  const connPipe = new THREE.Mesh(connGeo, matPipeExt);
  connPipe.position.set(EXT_ELBOW_X + R_BEND, PIPE_Y, -1.5);
  connPipe.castShadow = true;
  group.add(connPipe);

  // Stop Valve Handwheel Prop
  const vx = EXT_ELBOW_X + R_BEND;
  const vBonnet = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, 1.1, 20), matFlange);
  vBonnet.position.set(vx, PIPE_Y + R_OUT + 0.45, -1.5);
  const vStem = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.9, 14), matBolt);
  vStem.position.set(vx, PIPE_Y + R_OUT + 1.3, -1.5);
  const vWheel = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.08, 12, 28), matValveRed);
  vWheel.rotation.x = Math.PI / 2;
  vWheel.position.set(vx, PIPE_Y + R_OUT + 1.72, -1.5);
  for (let s = 0; s < 4; s++) {
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.32, 8), matValveRed);
    sp.rotation.z = Math.PI / 2;
    sp.rotation.y = (s * Math.PI) / 4;
    sp.position.copy(vWheel.position);
    group.add(sp);
  }
  group.add(vBonnet, vStem, vWheel);

  // 3. LINE B — INTERIOR INSPECTION PIPELINE (Cutaway Straight + 90° Elbow)
  function buildCutawayTube(curve, segs, phiStart, phiLen, isGlass) {
    const frames = curve.computeFrenetFrames(segs, false);
    const radSegs = 28;
    const up = new THREE.Vector3(0, 1, 0);

    if (isGlass) {
      const positions = [], normals = [], uvs = [], indices = [];
      for (let i = 0; i <= segs; i++) {
        const p = curve.getPointAt(i / segs);
        const T = frames.tangents[i];
        const side = new THREE.Vector3().crossVectors(T, up).normalize();
        for (let j = 0; j <= radSegs; j++) {
          const ang = phiStart + (j / radSegs) * phiLen;
          const dir = new THREE.Vector3().addScaledVector(side, Math.cos(ang)).addScaledVector(up, Math.sin(ang));
          const v = p.clone().addScaledVector(dir, R_OUT);
          positions.push(v.x, v.y, v.z);
          normals.push(dir.x, dir.y, dir.z);
          uvs.push((i / segs) * 4, j / radSegs);
        }
      }
      const stride = radSegs + 1;
      for (let i = 0; i < segs; i++) {
        for (let j = 0; j < radSegs; j++) {
          const a = i * stride + j, b = (i + 1) * stride + j, c = (i + 1) * stride + (j + 1), d = i * stride + (j + 1);
          indices.push(a, b, d, b, c, d);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      return new THREE.Mesh(geo, matCutawayGlass);
    }

    const gWrap = new THREE.Group();
    for (const isInner of [false, true]) {
      const pos = [], nrm = [], uv = [], idx = [];
      const r = isInner ? R_IN : R_OUT;
      for (let i = 0; i <= segs; i++) {
        const p = curve.getPointAt(i / segs);
        const T = frames.tangents[i];
        const side = new THREE.Vector3().crossVectors(T, up).normalize();
        for (let j = 0; j <= radSegs; j++) {
          const ang = phiStart + (j / radSegs) * phiLen;
          const dir = new THREE.Vector3().addScaledVector(side, Math.cos(ang)).addScaledVector(up, Math.sin(ang));
          const v = p.clone().addScaledVector(dir, r);
          pos.push(v.x, v.y, v.z);
          nrm.push(dir.x, dir.y, dir.z);
          uv.push((i / segs) * 4, j / radSegs);
        }
      }
      const stride = radSegs + 1;
      for (let i = 0; i < segs; i++) {
        for (let j = 0; j < radSegs; j++) {
          const a = i * stride + j, b = (i + 1) * stride + j, c = (i + 1) * stride + (j + 1), d = i * stride + (j + 1);
          idx.push(a, b, d, b, c, d);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      geo.setIndex(idx);
      const m = new THREE.Mesh(geo, isInner ? matPipeInt : matPipeExt);
      m.receiveShadow = true;
      if (!isInner) m.castShadow = true;
      gWrap.add(m);
    }
    return gWrap;
  }

  const INT_START_X = 5.4;
  const INT_ELBOW_X = -1.6;
  const intStraightCurve = new THREE.LineCurve3(
    new THREE.Vector3(INT_START_X, PIPE_Y, -3.4),
    new THREE.Vector3(INT_ELBOW_X, PIPE_Y, -3.4)
  );
  group.add(buildCutawayTube(intStraightCurve, 32, -Math.PI * 0.58, Math.PI * 1.16, false));
  const winStraight = buildCutawayTube(intStraightCurve, 32, Math.PI * 0.58, Math.PI * 0.84, true);
  group.add(winStraight);
  cutawayMeshes.push(winStraight);

  const intElbowPts = [];
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * (Math.PI / 2);
    intElbowPts.push(new THREE.Vector3(INT_ELBOW_X - R_BEND * Math.sin(a), PIPE_Y, -1.0 - R_BEND * Math.cos(a)));
  }
  const intElbowCurve = new THREE.CatmullRomCurve3(intElbowPts);
  group.add(buildCutawayTube(intElbowCurve, 32, -Math.PI * 0.58, Math.PI * 1.16, false));
  const winElbow = buildCutawayTube(intElbowCurve, 32, Math.PI * 0.58, Math.PI * 0.84, true);
  group.add(winElbow);
  cutawayMeshes.push(winElbow);

  addBoltedFlange(new THREE.Vector3(INT_START_X, PIPE_Y, -3.4), new THREE.Quaternion(), 8, false);
  addBoltedFlange(new THREE.Vector3(INT_ELBOW_X - R_BEND, PIPE_Y, -1.0), qZ, 8, false);

  addPipeSupport(-4.4, 2.8);
  addPipeSupport(2.4, 2.8);
  addPipeSupport(EXT_ELBOW_X + R_BEND, -1.5);
  addPipeSupport(3.8, -3.4);
  addPipeSupport(-1.0, -3.4);

  // 4. Inspectable Interior Defects
  const defects = [];
  const d1Pos = new THREE.Vector3(3.1, PIPE_Y - 0.14, -3.4 - R_IN + 0.04);
  const spatterGroup = new THREE.Group();
  spatterGroup.position.copy(d1Pos);
  const spatterMat = new THREE.MeshStandardMaterial({
    color: 0xd97706, roughness: 0.35, metalness: 0.88, emissive: 0x451a03, emissiveIntensity: 0.5,
  });
  for (let i = 0; i < 14; i++) {
    const s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.025 + (i % 4) * 0.014, 0), spatterMat);
    s.position.set(((i * 37) % 10 - 5) * 0.04, ((i * 53) % 10 - 5) * 0.035, 0.01);
    spatterGroup.add(s);
  }
  spatterGroup.add(new THREE.Mesh(
    new THREE.RingGeometry(0.22, 0.25, 28),
    new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
  ));
  group.add(spatterGroup);
  defects.push({ id: 'weld_spatter', nameEn: 'WELD SPATTER', nameZh: '焊渣缺陷 · WELD SPATTER', pos: d1Pos });

  const d2Pos = new THREE.Vector3(1.45, PIPE_Y + 0.15, -3.4 - R_IN + 0.05);
  const crackGroup = new THREE.Group();
  crackGroup.position.copy(d2Pos);
  const crackBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.38, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.85, metalness: 0.3, emissive: 0x991b1b, emissiveIntensity: 0.65 })
  );
  crackBar.rotation.z = 0.28;
  crackGroup.add(crackBar);
  crackGroup.add(new THREE.Mesh(
    new THREE.RingGeometry(0.24, 0.27, 28),
    new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.6, side: THREE.DoubleSide })
  ));
  group.add(crackGroup);
  defects.push({ id: 'corrosion_crack', nameEn: 'CORROSION CRACK', nameZh: '腐蚀裂纹 · CORROSION CRACK', pos: d2Pos });

  // =========================================================================
  // 5. RIGOROUS NON-HOLONOMIC + EXACT-STEP + RIGID-LINK KINEMATICS SOLVER!
  // =========================================================================

  // Smooth cubic step helper (0 -> 1 on [0, 1], peak slope 1.5 -> realistic ~32-36 deg helical yaw beta!)
  function smoothstep(t) {
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  }

  /**
   * TRUE PHYSICAL FLANGE SURFACE PROFILE (NO FLOATING INVISIBLE RAMP!):
   * Along the straight pipe at Z=2.8, the real steel surface is:
   *   - Pipe outer wall: y = PIPE_Y + R_EXT_CONTACT for x <= FLANGE_X - FLANGE_HALF_W
   *   - Vertical steel flange step face (front): x = FLANGE_X - FLANGE_HALF_W, y from R_EXT_CONTACT up to R_FLANGE_CONTACT
   *   - Flat steel flange rim: y = PIPE_Y + R_FLANGE_CONTACT for x in [FLANGE_X - FLANGE_HALF_W .. FLANGE_X + FLANGE_HALF_W]
   *   - Vertical steel flange step face (rear): x = FLANGE_X + FLANGE_HALF_W, y down to R_EXT_CONTACT
   *   - Pipe outer wall: y = PIPE_Y + R_EXT_CONTACT for x >= FLANGE_X + FLANGE_HALF_W
   *
   * Parameterized by TRUE WHEEL-CENTER PATH ARC LENGTH around the sharp metallic step (with wheel-radius fillet R=WHEEL_R
   * around the sharp top corners, because a circular wheel of radius r_w rolling around a 90° step corner traces an EXACT
   * quarter-circle arc of radius r_w centered at the sharp steel edge!! — cf. Paper Fig. 6(g)!)
   */
  const STEP_H = R_FLANGE_CONTACT - R_EXT_CONTACT; // ~0.284 (28.4 mm true step height!)
  const X_START_EXT = -5.2;
  const X_FLANGE_L = FLANGE_X - FLANGE_HALF_W; // -1.25 (vertical steel front face!)
  const X_FLANGE_R = FLANGE_X + FLANGE_HALF_W; // -0.75 (vertical steel rear face!)

  // Exact wheel-center trajectory pieces around the vertical 28.4 mm flange step:
  // Piece 0: Pipe approach until wheel front edge touches vertical flange wall: x in [X_START_EXT .. X_FLANGE_L - WHEEL_R]
  const L_P0 = (X_FLANGE_L - WHEEL_R) - X_START_EXT;
  // Piece 1: Wheel rolls vertically UP the steel flange face: y_center from R_EXT + r_w to R_FLANGE
  const H_CLIMB = Math.max(0.01, STEP_H - WHEEL_R);
  const L_P1 = H_CLIMB;
  // Piece 2: Quarter-circle arc of radius WHEEL_R pivoting around the sharp front steel flange corner (X_FLANGE_L, R_FLANGE_CONTACT)!
  const L_P2 = (Math.PI / 2) * WHEEL_R;
  // Piece 3: Rolling across flat steel flange rim: x in [X_FLANGE_L .. X_FLANGE_R]
  const L_P3 = X_FLANGE_R - X_FLANGE_L;
  // Piece 4: Quarter-circle arc of radius WHEEL_R pivoting around rear steel flange corner (X_FLANGE_R, R_FLANGE_CONTACT)!
  const L_P4 = (Math.PI / 2) * WHEEL_R;
  // Piece 5: Wheel rolls vertically DOWN the rear flange face:
  const L_P5 = H_CLIMB;
  // Piece 6: Post-flange pipe straight + REAL HELICAL ROLL from roll=0° (crown) -> roll=+90° (outer flank!) before 90° Elbow!
  // From X = X_FLANGE_R + WHEEL_R (-0.625) to EXT_ELBOW_X (+3.6) -> length 4.225!
  //   Sub-part 6a: Straight flat run x in [-0.625 .. +0.35] (roll = 0°)
  //   Sub-part 6b: True Helical Roll x in [+0.35 .. +3.25] (roll smoothly 0° -> +90° with REAL NON-HOLONOMIC YAW BETA!)
  //   Sub-part 6c: Settle on outer flank x in [+3.25 .. +3.60] (roll = +90°, beta = 0°, ready for PURE-PITCH 90° elbow!)
  const X_POST_START = X_FLANGE_R + WHEEL_R;
  const L_P6 = EXT_ELBOW_X - X_POST_START;
  // Piece 7: Exterior 90° Elbow AT ROLL = +90° (100% PURE PITCH BEND — ZERO YAW SKID!!)
  // Along outer equatorial flank of elbow: exact wheel-center bend radius = R_BEND + R_EXT_CONTACT + WHEEL_R!
  const R_ELBOW_EXT_EFF = R_BEND + R_EXT_CONTACT + WHEEL_R;
  const L_P7 = R_ELBOW_EXT_EFF * (Math.PI / 2);

  const EXT_S1 = L_P0;
  const EXT_S2 = EXT_S1 + L_P1;
  const EXT_S3 = EXT_S2 + L_P2;
  const EXT_S4 = EXT_S3 + L_P3;
  const EXT_S5 = EXT_S4 + L_P4;
  const EXT_S6 = EXT_S5 + L_P5;
  const EXT_S7 = EXT_S6 + L_P6;
  const EXT_TOTAL = EXT_S7 + L_P7;

  // Returns exact wheel-center point C(s), surface normal N(s), rollDeg, and mode tag for Exterior Path!
  function evalExteriorWheelCenter(sRaw) {
    const s = Math.max(0, Math.min(EXT_TOTAL, sRaw));
    if (s <= EXT_S1) {
      const x = X_START_EXT + s;
      return {
        center: new THREE.Vector3(x, PIPE_Y + R_EXT_CONTACT + WHEEL_R, 2.8),
        normal: new THREE.Vector3(0, 1, 0),
        rollDeg: 0,
        pipeAxis: new THREE.Vector3(1, 0, 0),
        tag: 'straight',
      };
    }
    if (s <= EXT_S2) {
      // Climbing strictly along vertical front steel flange wall!
      const dy = s - EXT_S1;
      return {
        center: new THREE.Vector3(X_FLANGE_L - WHEEL_R, PIPE_Y + R_EXT_CONTACT + WHEEL_R + dy, 2.8),
        normal: new THREE.Vector3(-1, 0, 0), // Normal points out from vertical flange face
        rollDeg: 0,
        pipeAxis: new THREE.Vector3(1, 0, 0),
        tag: 'flange_climb',
      };
    }
    if (s <= EXT_S3) {
      // Exact quarter-circle wheel-center arc pivoting around sharp steel flange corner!
      const th = (s - EXT_S2) / WHEEL_R; // 0 (horizontal -X) -> PI/2 (vertical +Y)
      const nx = -Math.cos(th);
      const ny = Math.sin(th);
      return {
        center: new THREE.Vector3(X_FLANGE_L + nx * WHEEL_R, PIPE_Y + R_FLANGE_CONTACT + ny * WHEEL_R, 2.8),
        normal: new THREE.Vector3(nx, ny, 0).normalize(),
        rollDeg: 0,
        pipeAxis: new THREE.Vector3(1, 0, 0),
        tag: 'flange_climb',
      };
    }
    if (s <= EXT_S4) {
      const dx = s - EXT_S3;
      return {
        center: new THREE.Vector3(X_FLANGE_L + dx, PIPE_Y + R_FLANGE_CONTACT + WHEEL_R, 2.8),
        normal: new THREE.Vector3(0, 1, 0),
        rollDeg: 0,
        pipeAxis: new THREE.Vector3(1, 0, 0),
        tag: 'flange_top',
      };
    }
    if (s <= EXT_S5) {
      // Descending quarter-circle arc around rear sharp steel flange corner!
      const th = (s - EXT_S4) / WHEEL_R; // 0 (+Y) -> PI/2 (+X)
      const nx = Math.sin(th);
      const ny = Math.cos(th);
      return {
        center: new THREE.Vector3(X_FLANGE_R + nx * WHEEL_R, PIPE_Y + R_FLANGE_CONTACT + ny * WHEEL_R, 2.8),
        normal: new THREE.Vector3(nx, ny, 0).normalize(),
        rollDeg: 0,
        pipeAxis: new THREE.Vector3(1, 0, 0),
        tag: 'flange_descend',
      };
    }
    if (s <= EXT_S6) {
      const dy = s - EXT_S5;
      return {
        center: new THREE.Vector3(X_FLANGE_R + WHEEL_R, PIPE_Y + R_FLANGE_CONTACT - dy, 2.8),
        normal: new THREE.Vector3(1, 0, 0),
        rollDeg: 0,
        pipeAxis: new THREE.Vector3(1, 0, 0),
        tag: 'flange_descend',
      };
    }
    if (s <= EXT_S7) {
      // Straight pipe + TRUE NON-HOLONOMIC HELICAL ROLL from roll=0° -> +90° (outer +Z flank) before elbow!
      // Starts at x = +0.20 (after Tail Axle 4 has 100% cleared the rear flange step!)
      const x = X_POST_START + (s - EXT_S6);
      const tHelix = (x - 0.20) / (3.45 - 0.20);
      const rollRad = (Math.PI / 2) * smoothstep(tHelix);
      const normal = new THREE.Vector3(0, Math.cos(rollRad), Math.sin(rollRad)).normalize();
      const center = new THREE.Vector3(x, PIPE_Y, 2.8).addScaledVector(normal, R_EXT_CONTACT + WHEEL_R);
      return {
        center,
        normal,
        rollDeg: THREE.MathUtils.radToDeg(rollRad),
        pipeAxis: new THREE.Vector3(1, 0, 0),
        tag: (tHelix > 0.02 && tHelix < 0.98) ? 'helical' : 'straight',
      };
    }
    // Exterior 90° Elbow AT ROLL = +90° (100% PURE PITCH BEND!)
    const ds = s - EXT_S7;
    const a = Math.min(Math.PI / 2, ds / R_ELBOW_EXT_EFF);
    const radialOut = new THREE.Vector3(Math.sin(a), 0, Math.cos(a)).normalize();
    const cX = EXT_ELBOW_X + R_BEND * Math.sin(a);
    const cZ = 0.4 + R_BEND * Math.cos(a);
    return {
      center: new THREE.Vector3(cX, PIPE_Y, cZ).addScaledVector(radialOut, R_EXT_CONTACT + WHEEL_R),
      normal: radialOut, // Points strictly radially outward in X-Z plane -> 90° bend is 100% PURE PITCH!
      rollDeg: 90.0,
      pipeAxis: new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)).normalize(),
      tag: 'elbow_pitch',
    };
  }

  // Interior Path (Line B):
  //   - Straight pipe X from +4.9 down to -1.6 (length 6.5):
  //       * X in [+4.9 .. +1.2]: Pure straight axial drive along bottom (roll=0°, beta=0°) scanning defects with 2-DOF Gimbal!
  //       * X in [+1.2 .. -1.4]: TRUE NON-HOLONOMIC HELICAL CLIMB (roll=0° -> +90° up the back -Z wall with REAL YAW BETA!)
  //       * X in [-1.4 .. -1.6]: Aligned on inner outer-equator wall (roll=+90°, beta=0°)!
  //   - Interior 90° Elbow AT ROLL = +90° (100% PURE PITCH BEND along the outer concave wall of the elbow!)
  const INT_X0 = 4.9;
  const INT_STRAIGHT_L = INT_X0 - INT_ELBOW_X; // 6.5
  const R_ELBOW_INT_EFF = R_BEND + R_INT_CONTACT - WHEEL_R; // Exact wheel-center radius along outer concave inner wall!
  const INT_ELBOW_L = R_ELBOW_INT_EFF * (Math.PI / 2);
  const INT_TOTAL = INT_STRAIGHT_L + INT_ELBOW_L;

  function evalInteriorWheelCenter(sRaw) {
    const s = Math.max(0, Math.min(INT_TOTAL, sRaw));
    if (s <= INT_STRAIGHT_L) {
      const x = INT_X0 - s;
      // Straight bottom run scanning defects (x = 4.9 -> 1.15), then TRUE helical climb (roll 0° -> +90°, beta ~ 32°) before 90° elbow!
      const tHelix = (1.15 - x) / (1.15 - (-1.45));
      const rollRad = (Math.PI / 2) * smoothstep(tHelix);
      // Inward normal at roll=0 is +Y (bottom wall); at roll=+90° is +Z (riding on the -Z opaque back inner wall!)
      const inwardNormal = new THREE.Vector3(0, Math.cos(rollRad), Math.sin(rollRad)).normalize();
      const center = new THREE.Vector3(x, PIPE_Y, -3.4).addScaledVector(inwardNormal, -(R_INT_CONTACT - WHEEL_R));
      return {
        center,
        normal: inwardNormal,
        rollDeg: THREE.MathUtils.radToDeg(rollRad),
        pipeAxis: new THREE.Vector3(-1, 0, 0),
        tag: (tHelix > 0.02 && tHelix < 0.98) ? 'helical' : 'straight',
      };
    }
    // Interior 90° Elbow AT ROLL = +90° (riding concave outer inner wall -> 100% PURE PITCH BEND!)
    const ds = s - INT_STRAIGHT_L;
    const a = Math.min(Math.PI / 2, ds / R_ELBOW_INT_EFF);
    const cX = INT_ELBOW_X - R_BEND * Math.sin(a);
    const cZ = -1.0 - R_BEND * Math.cos(a);
    // Inward normal pointing toward elbow center (+sin a, 0, +cos a)
    const inwardNormal = new THREE.Vector3(Math.sin(a), 0, Math.cos(a)).normalize();
    return {
      center: new THREE.Vector3(cX, PIPE_Y, cZ).addScaledVector(inwardNormal, -(R_INT_CONTACT - WHEEL_R)),
      normal: inwardNormal,
      rollDeg: 90.0,
      pipeAxis: new THREE.Vector3(-Math.cos(a), 0, Math.sin(a)).normalize(),
      tag: 'elbow_pitch',
    };
  }

  // Precompute exact C0-continuous Active-Pitch Head Lift window before the vertical steel flange wall!
  // When Axle 0 pitches up by alphaMax = asin(H_CLIMB / AXLE_SPACING) (~37.6 deg) around magnetically clamped Axle 1,
  // Axle 0 rises seamlessly from the flat pipe straight onto the flange upper corner (EXT_S2) with ZERO discontinuity!
  const S_LIFT_START = EXT_S1 - 0.30;
  const ALPHA_LIFT_MAX = Math.asin(Math.min(0.95, H_CLIMB / AXLE_SPACING));
  const S1_LIFT_START = S_LIFT_START - AXLE_SPACING;
  const S1_LIFT_END = EXT_S1 - Math.sqrt(Math.max(0.001, AXLE_SPACING * AXLE_SPACING - H_CLIMB * H_CLIMB));

  /**
   * RIGID-LINK 5-AXLE KINEMATIC CHAIN SOLVER!
   * Places Axle 0 at sFront, then solves exact s_1, s_2, s_3, s_4 via binary search so EVERY
   * adjacent axle pair satisfies ||Center(s_k) - Center(s_{k+1})|| === AXLE_SPACING (26.0 mm) EXACTLY!
   * Also implements C0-continuous Active-Pitch Head Lift (Curved-body Forward, Fig. 3(a) & 15(e))
   * right when Axle 0 meets the vertical steel flange step, while Axles 1..4 stay magnetically clamped!
   */
  function solveChainFrames(pathType, sFront) {
    const evalFn = pathType === 'ext' ? evalExteriorWheelCenter : evalInteriorWheelCenter;
    const isInside = pathType === 'int';

    // Helper: binary search backward along path for exact Euclidean chord distance === AXLE_SPACING
    function solvePrevAxleS(sCurr, pCurr) {
      let hi = sCurr;
      let lo = Math.max(0, hi - AXLE_SPACING * 2.1);
      for (let iter = 0; iter < 18; iter++) {
        const mid = 0.5 * (lo + hi);
        const d = evalFn(mid).center.distanceTo(pCurr);
        if (d > AXLE_SPACING) lo = mid;
        else hi = mid;
      }
      return 0.5 * (lo + hi);
    }

    const sAxle = new Array(5);
    const evals = new Array(5);
    let activePitchMode = false;
    let activePitchTheta = 0;

    if (pathType === 'ext' && sFront > S_LIFT_START && sFront < EXT_S2) {
      // AUTHENTIC ACTIVE-PITCH HEAD LIFT (Paper Fig. 3(a) & 15(e)):
      // Axles 1..4 roll forward magnetically clamped on the flat steel pipe while Link 0 actively pitches
      // upward (0° -> 37.6°) around Axle 1, lifting Head Axle 0 directly onto the flange upper steel edge!
      activePitchMode = true;
      const u = (sFront - S_LIFT_START) / (EXT_S2 - S_LIFT_START);
      activePitchTheta = ALPHA_LIFT_MAX * smoothstep(u);

      sAxle[1] = S1_LIFT_START + (S1_LIFT_END - S1_LIFT_START) * u;
      evals[1] = evalFn(sAxle[1]);
      for (let k = 1; k < 4; k++) {
        sAxle[k + 1] = solvePrevAxleS(sAxle[k], evals[k].center);
        evals[k + 1] = evalFn(sAxle[k + 1]);
      }

      const pPivot = evals[1].center;
      const p0Lift = new THREE.Vector3(
        pPivot.x + AXLE_SPACING * Math.cos(activePitchTheta),
        pPivot.y + AXLE_SPACING * Math.sin(activePitchTheta),
        pPivot.z
      );
      sAxle[0] = sFront;
      evals[0] = {
        center: p0Lift,
        normal: new THREE.Vector3(-Math.sin(activePitchTheta), Math.cos(activePitchTheta), 0),
        rollDeg: 0,
        pipeAxis: new THREE.Vector3(1, 0, 0),
        tag: 'flange_lift',
      };
    } else {
      // Standard rigid-link 5-axle chord solver along the exact ferromagnetic surface!
      sAxle[0] = sFront;
      evals[0] = evalFn(sFront);
      for (let k = 0; k < 4; k++) {
        sAxle[k + 1] = solvePrevAxleS(sAxle[k], evals[k].center);
        evals[k + 1] = evalFn(sAxle[k + 1]);
      }
    }

    // 2. Compute TRUE 3D non-holonomic path tangent (dP/ds), lateral shaft axis, & Yaw angle beta at every axle!
    const eps = 0.015;
    const frames = [];
    for (let i = 0; i < 5; i++) {
      const e = evals[i];
      let trueTangent;
      if (activePitchMode && i === 0) {
        trueTangent = new THREE.Vector3(Math.cos(activePitchTheta), Math.sin(activePitchTheta), 0);
      } else {
        const pFwd = evalFn(sAxle[i] + eps).center;
        const pBwd = evalFn(sAxle[i] - eps).center;
        trueTangent = new THREE.Vector3().subVectors(pFwd, pBwd).normalize();
      }

      // Orthonormalize surface normal perpendicular to true 3D tangent (keeps wheels flush!)
      const nOrth = e.normal.clone().addScaledVector(trueTangent, -e.normal.dot(trueTangent)).normalize();
      const sideAxis = new THREE.Vector3().crossVectors(trueTangent, nOrth).normalize();

      // Compute true non-holonomic Yaw angle beta relative to pipe axis!
      const cosBeta = Math.max(-1, Math.min(1, trueTangent.dot(e.pipeAxis)));
      const yawBetaDeg = (e.tag === 'helical') ? THREE.MathUtils.radToDeg(Math.acos(cosBeta)) : 0.0;

      // Surface contact point = wheel center - WHEEL_R * normal (so ctbot.js adds WHEEL_R * normal right back!)
      const pos = e.center.clone().addScaledVector(nOrth, -WHEEL_R);
      frames.push({
        pos,
        center: e.center.clone(),
        tangent: trueTangent,
        normal: nOrth,
        side: sideAxis,
        rollDeg: e.rollDeg,
        yawBetaDeg,
        tag: e.tag,
        isInside,
      });
    }

    // Determine exact Paper Fig. 3(d) Locomotion Mode key (localized in main.js)!
    let motionModeKey = 'forward';
    const anyFlange = frames.some(f => f.tag === 'flange_lift' || f.tag === 'flange_climb' || f.tag === 'flange_top' || f.tag === 'flange_descend');
    const anyHelix = frames.some(f => f.tag === 'helical' || f.yawBetaDeg > 2.5);
    const anyElbow = frames.some(f => f.tag === 'elbow_pitch');
    if (activePitchMode) {
      motionModeKey = 'curved_lift';
    } else if (anyFlange) {
      motionModeKey = 'curved_flange';
    } else if (anyHelix) {
      motionModeKey = 'forward_yaw';
    } else if (anyElbow) {
      motionModeKey = 'pure_pitch';
    }

    // Trailing umbilical cable samples behind Axle 4
    const trailPts = [];
    for (let k = 1; k <= 8; k++) {
      const te = evalFn(sAxle[4] - k * 0.24);
      trailPts.push(te.center.clone());
    }

    return { frames, trailPts, motionModeKey, activePitchMode };
  }

  function setCutawayTransparent(isTransparent) {
    for (const m of cutawayMeshes) {
      m.material.opacity = isTransparent ? 0.16 : 0.92;
      m.material.transmission = isTransparent ? 0.82 : 0.0;
      m.material.color.setHex(isTransparent ? 0x7dd3fc : 0x4e5b68);
      m.material.needsUpdate = true;
    }
  }

  // =========================================================================
  // 6. MULTI-SENSOR OIL & GAS NDT PHYSICS MODEL (API 570 / ASME B31G)
  //    Pipe spec: DN125 Sch 40 API 5L X52 Carbon Steel (t_nom = 6.55 mm, t_min = 4.50 mm, MAOP = 6.4 MPa)
  // =========================================================================
  const T_NOM_MM = 6.55;
  const T_CRIT_MM = 4.50;

  const NDT_ANOMALIES = [
    {
      id: 'EXT-UT-01',
      path: 'ext',
      sCenter: 2.25,
      sigma: 0.28,
      chainageM: 2.25,
      clockPos: '12:00',
      severity: 'advisory',
      typeEn: 'Subsurface Internal Corrosion (Hidden to Camera)',
      typeZh: '管壁内腐蚀减薄（外视角不可见，UT/MFL 检出）',
      methodEn: 'UT + MFL',
      methodZh: '超声测厚 + 漏磁',
      utDropMm: 1.93,     // 6.55 -> 4.62 mm (-29.5%)
      mflPeakMt: 3.85,
      ch4PeakPpm: 0,
      h2sPeakPpm: 0,
      tempDeltaC: 0.4,
      actionEn: 'Monitor / Schedule Recoat (API 570)',
      actionZh: '列入监测 / 计划防腐复检 (API 570)',
    },
    {
      id: 'EXT-GAS-02',
      path: 'ext',
      sCenter: EXT_S3 + 0.25, // Bolted flange gasket center
      sigma: 0.34,
      chainageM: Number((EXT_S3 + 0.25).toFixed(2)),
      clockPos: '12:00',
      severity: 'warning',
      typeEn: 'Flange Gasket Fugitive Micro-Leak (CH₄/H₂S)',
      typeZh: '螺栓法兰垫片微泄漏（CH₄/H₂S 气体 + 焦汤降温）',
      methodEn: 'MEMS Gas + IR + MFL',
      methodZh: '气体嗅探 + 红外 + 漏磁',
      utDropMm: -1.8,     // Flange collar thicker echo (+1.8 mm)
      mflPeakMt: 4.90,    // Magnetic gap step at flange gasket
      ch4PeakPpm: 1820,   // 3.64% LEL
      h2sPeakPpm: 4.4,
      tempDeltaC: -3.6,   // Joule-Thomson expansion cooling at leak!
      actionEn: 'Torque Bolts / Replace Gasket (LDAR)',
      actionZh: '紧固法兰螺栓 / 更换密封垫片 (LDAR)',
    },
    {
      id: 'EXT-ELB-03',
      path: 'ext',
      sCenter: EXT_S7 + 2.15, // 90° elbow extrados
      sigma: 0.42,
      chainageM: Number((EXT_S7 + 2.15).toFixed(2)),
      clockPos: '03:00',
      severity: 'advisory',
      typeEn: '90° Elbow Extrados Flow Erosion',
      typeZh: '90° 弯头外拱面冲刷减薄',
      methodEn: 'UT + MFL + IMU',
      methodZh: '超声测厚 + 漏磁 + 惯导',
      utDropMm: 1.07,     // 6.55 -> 5.48 mm (-16.3%)
      mflPeakMt: 1.95,
      ch4PeakPpm: 0,
      h2sPeakPpm: 0,
      tempDeltaC: 0.6,
      actionEn: 'Track Erosion Rate (6-Mo Interval)',
      actionZh: '跟踪冲刷速率（6个月复测）',
    },
    {
      id: 'INT-WLD-04',
      path: 'int',
      sCenter: 1.85,      // Aligned with d1Pos (Weld Spatter)
      sigma: 0.28,
      chainageM: 16.55,
      clockPos: '09:00',
      severity: 'advisory',
      typeEn: 'Internal Girth Weld Spatter & HAZ Loss',
      typeZh: '管内环焊缝焊渣缺陷与热影响区减薄',
      methodEn: 'Visual + MFL + UT',
      methodZh: '云台视觉 + 漏磁 + 超声',
      utDropMm: 0.93,     // 6.55 -> 5.62 mm (-14.2%)
      mflPeakMt: 3.25,
      ch4PeakPpm: 85,
      h2sPeakPpm: 0.3,
      tempDeltaC: -0.3,
      actionEn: 'Log Weld Anomaly (ASME B31.8S)',
      actionZh: '建档跟踪焊缝缺陷 (ASME B31.8S)',
    },
    {
      id: 'INT-CRK-05',
      path: 'int',
      sCenter: 3.45,      // Aligned with d2Pos (Corrosion Crack)
      sigma: 0.30,
      chainageM: 18.15,
      clockPos: '09:00',
      severity: 'critical',
      typeEn: 'Axial Stress-Corrosion Crack & Deep Pit',
      typeZh: '轴向应力腐蚀裂纹与深坑穿蚀（超限告警）',
      methodEn: 'Visual + UT + MFL + IR',
      methodZh: '视觉 + 超声 + 漏磁 + 红外',
      utDropMm: 2.47,     // 6.55 -> 4.08 mm (-37.7% < 4.50 mm critical!)
      mflPeakMt: 6.40,
      ch4PeakPpm: 240,
      h2sPeakPpm: 1.2,
      tempDeltaC: -1.4,
      actionEn: 'IMMEDIATE REPAIR / Derate MAOP (ASME B31G)',
      actionZh: '立即降压修补 / 评估剩余强度 (ASME B31G)',
    },
  ];

  function sampleNdtSensors(pathType, sFront, frames, timeSec) {
    // UT probe sits on Torso-1 (~0.39 units behind Axle 0), MFL bar sits on Torso-2 (~0.65 behind)
    const sMid = Math.max(0, sFront - 0.39);
    const chainageM = pathType === 'ext' ? sMid : (EXT_TOTAL + sMid);
    const rollDeg = frames[2] ? frames[2].rollDeg : 0;

    // Convert roll angle into API 570 Clock Position (Exterior 0°=12:00, +90°=03:00; Interior 0°=06:00, +90°=09:00)
    const baseHour = pathType === 'ext' ? 12.0 : 6.0;
    const rawHour = (baseHour + (rollDeg / 30.0)) % 12.0;
    const hInt = Math.floor(rawHour) === 0 ? 12 : Math.floor(rawHour);
    const mInt = Math.floor((rawHour - Math.floor(rawHour)) * 60);
    const clockPos = `${String(hInt).padStart(2, '0')}:${String(mInt).padStart(2, '0')}`;

    // Subtle deterministic sensor micro-noise (realistic measurement jitter)
    const n1 = Math.sin(sMid * 19.3 + timeSec * 1.1) * 0.03 + Math.cos(sMid * 43.1) * 0.02;
    const n2 = Math.abs(Math.sin(sMid * 27.7 + timeSec * 0.8)) * 0.14;
    const n3 = Math.sin(sMid * 13.7 + timeSec * 1.5) * 4.0;

    let utMm = T_NOM_MM + n1;
    let mflMt = 0.22 + n2;
    let ch4Ppm = (pathType === 'int' ? 35 : 8) + Math.max(0, n3);
    let h2sPpm = pathType === 'int' ? 0.1 : 0.0;
    let tempC = 46.5 + Math.sin(sMid * 1.7) * 0.35;
    let activeAnomaly = null;
    let maxWeight = 0;

    for (const an of NDT_ANOMALIES) {
      if (an.path !== pathType) continue;
      const dist = Math.abs(sMid - an.sCenter);
      const w = Math.exp(-0.5 * (dist / an.sigma) * (dist / an.sigma));
      if (w > 0.02) {
        utMm -= an.utDropMm * w;
        mflMt += an.mflPeakMt * w;
        ch4Ppm += an.ch4PeakPpm * w;
        h2sPpm += an.h2sPeakPpm * w;
        tempC += an.tempDeltaC * w;
      }
      if (w > 0.55 && w > maxWeight) {
        maxWeight = w;
        activeAnomaly = an;
      }
    }

    // Clamp physical ranges
    utMm = Math.max(3.2, Math.min(9.5, utMm));
    const wallLossPct = Math.max(0, ((T_NOM_MM - utMm) / T_NOM_MM) * 100);
    const ch4LelPct = (ch4Ppm / 50000) * 100; // 100% LEL CH4 = 50,000 ppm (5% vol)

    // Integrity Grade per API 570 / ASME B31G / LDAR
    let status = 'normal';
    if (utMm < T_CRIT_MM || mflMt > 5.2 || ch4LelPct >= 5.0 || h2sPpm >= 10.0) {
      status = 'critical';
    } else if (wallLossPct >= 15.0 || mflMt > 2.2 || ch4Ppm > 500 || h2sPpm >= 2.0) {
      status = 'warning';
    }

    // Estimated Safe Operating Pressure (ASME B31G simplified derating)
    const maopSafeMpa = Math.min(6.4, 6.4 * (utMm / T_NOM_MM) * 1.08);

    return {
      chainageM,
      clockPos,
      utMm,
      tNomMm: T_NOM_MM,
      tCritMm: T_CRIT_MM,
      wallLossPct,
      mflMt,
      ch4Ppm,
      ch4LelPct,
      h2sPpm,
      tempC,
      maopSafeMpa,
      status,
      activeAnomaly,
    };
  }

  return {
    group,
    defects,
    NDT_ANOMALIES,
    EXT_TOTAL,
    INT_TOTAL,
    EXT_S1,
    EXT_S6,
    EXT_S7,
    INT_STRAIGHT_L,
    solveChainFrames,
    sampleNdtSensors,
    setCutawayTransparent,
  };
}
