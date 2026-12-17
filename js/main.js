import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createCTbot, AXLE_SPACING, WHEEL_R, S } from './ctbot.js';
import { createPipelineEnvironment } from './pipeline.js';

// =========================================================================
// 1. RENDERER, SCENE, REALISTIC PBR IBL & INDUSTRIAL REFINERY LIGHTING
// =========================================================================
const container = document.getElementById('canvas-container');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c1118);
scene.fog = new THREE.FogExp2(0x0c1118, 0.036);

// Photorealistic PBR reflections via RoomEnvironment PMREM
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.72;

// Industrial refinery lighting rig (warm sodium overhead key + cool steel fill + accent rim)
const hemiLight = new THREE.HemisphereLight(0x8bb8e8, 0x1e2530, 0.65);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.2);
keyLight.position.set(8, 13, 9);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 2;
keyLight.shadow.camera.far = 32;
const dShadow = 9.5;
keyLight.shadow.camera.left = -dShadow;
keyLight.shadow.camera.right = dShadow;
keyLight.shadow.camera.top = dShadow;
keyLight.shadow.camera.bottom = -dShadow;
keyLight.shadow.bias = -0.0004;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0x5ea8ff, 0.95);
rimLight.position.set(-10, 7, -8);
scene.add(rimLight);

const warmPlantGlow = new THREE.PointLight(0xff9e44, 2.4, 18, 1.5);
warmPlantGlow.position.set(5.5, 5.2, 1.2);
scene.add(warmPlantGlow);

// Main Camera + Smooth OrbitControls
const mainCamera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.05, 80);
mainCamera.position.set(-1.5, 5.4, 7.6);

const controls = new OrbitControls(mainCamera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI * 0.49;
controls.minDistance = 0.9;
controls.maxDistance = 24;
controls.target.set(-2.0, 3.0, 2.8);

// =========================================================================
// 2. BUILD PIPELINE COURSE & ARTICULATED CTBOT
// =========================================================================
const pipeline = createPipelineEnvironment();
scene.add(pipeline.group);

const ctbot = createCTbot();
scene.add(ctbot.root);

// =========================================================================
// 3. BILINGUAL I18N (ENGLISH DEFAULT + ONE-CLICK EN / 中文 TOGGLE)
// =========================================================================
const I18N = {
  en: {
    pageTitle: 'AisGuard · CTbot Oil & Gas Pipeline In-Situ Inspection — 3D WebGL',
    brandTitle: 'AisGuard · CTbot-PA12CF Pipeline Inspection',
    brandSub: 'Chain-Type Magnetic Robot · 2-DOF Micro Gimbal · Optical Dome · 488 g',
    secScenarios: 'Inspection Scenarios',
    scenAuto: 'Full Mission Auto-Loop',
    scenExtStraight: '1. Exterior Straight Run',
    scenExtFlange: '2. Active-Pitch Flange Climb',
    scenExtElbow: '3. Helical Yaw + 90° Ext Elbow',
    scenIntStraight: '4. Interior Defect Scan',
    scenIntElbow: '5. Interior Helix + 90° Bend',
    secPlayback: 'Playback & Camera',
    btnPause: 'Pause',
    btnPlay: 'Resume',
    btnReset: 'Reset',
    lblSpeed: 'Travel Speed',
    camFollow: 'Smart Follow',
    camMacro: 'Macro Close-Up',
    camOrbit: 'Free Orbit',
    camOverview: 'Overview',
    secVisuals: 'Structure & Visuals',
    chkCutaway: 'Interior Cutaway Window',
    chkShell: 'Clear PC Shell & Optical Dome',
    chkBeams: 'Gimbal LED Inspection Beam',
    chkManualGimbal: 'Manual 2-DOF Gimbal Control',
    lblGimbalYaw: 'Gimbal Yaw',
    lblGimbalPitch: 'Gimbal Pitch',
    secFpv: '2-DOF Gimbal Live Feed (FPV)',
    secTelemetry: 'Real-Time Kinematics & FASM Telemetry',
    metVel: 'Travel Speed',
    metRoll: 'Roll Angle ρ',
    metYawBeta: 'Non-Holonomic Yaw β',
    metPitch1: 'Head Pitch δ₁',
    metPitch4: 'Tail Pitch δ₃',
    metChord: 'Rigid Link Chord',
    fasmTitle: 'Modified FASM Stability',
    fasmMaf: '10× N54 Adhesion',
    fasmMass: 'Mass',
    fasmStable: 'STABLE',
    fasmCaution: 'CAUTION',
    scanInt: 'INTERIOR SCAN',
    scanExt: 'EXTERIOR SCAN',
    hintFooter: 'Left-drag Orbit · Scroll Zoom · Right-drag Pan (Free Orbit Mode)',
    loadingText: 'Initializing Oil & Gas Pipeline PBR Scene & CTbot Assembly...',
    stages: {
      ext_straight: 'Scene 1 · Exterior Straight Inspection',
      ext_flange: 'Scene 2 · Active Head Lift + Bolted Flange Climb',
      ext_elbow: 'Scene 3 · Helical Yaw + 90° Pure-Pitch Elbow',
      int_straight: 'Scene 4 · Interior Straight + Defect Detection',
      int_elbow: 'Scene 5 · Interior Helical Climb + 90° Elbow',
    },
    modes: {
      forward: 'Forward · Synchronous Straight',
      curved_lift: 'Curved-Body · Active Head Pitch-Up',
      curved_flange: 'Curved-Body · Surface-Locked Flange Climb',
      forward_yaw: 'Forward-Yaw · Differential Helical Climb',
      pure_pitch: 'Pure-Pitch · 90° Elbow Articulation',
    },
  },
  zh: {
    pageTitle: 'AisGuard · CTbot 油气管道原位巡检 — 3D WebGL 仿真演示',
    brandTitle: 'AisGuard · CTbot-PA12CF 油气管道原位巡检仿真',
    brandSub: '链式磁轮机器人 · 2-DOF 微型云台 · 真半球透明光学罩 · 488 g',
    secScenarios: '巡检场景切换',
    scenAuto: '全流程自动巡检',
    scenExtStraight: '1. 管道外壁直行',
    scenExtFlange: '2. 主动俯仰跨法兰',
    scenExtElbow: '3. 螺旋偏航 + 90° 外弯',
    scenIntStraight: '4. 管内直行检缺陷',
    scenIntElbow: '5. 管内螺旋爬壁 + 90° 弯',
    secPlayback: '播放与视角控制',
    btnPause: '暂停',
    btnPlay: '继续播放',
    btnReset: '重置起点',
    lblSpeed: '巡检速度',
    camFollow: '智能跟随',
    camMacro: '微距特写',
    camOrbit: '自由轨道',
    camOverview: '全景总览',
    secVisuals: '结构与视觉选项',
    chkCutaway: '管内段透明剖视窗',
    chkShell: '高透 PC 防护外壳与球罩',
    chkBeams: '云台 LED 补光光束',
    chkManualGimbal: '手动控制 2-DOF 云台',
    lblGimbalYaw: '云台偏航 Yaw',
    lblGimbalPitch: '云台俯仰 Pitch',
    secFpv: '2-DOF 云台实时图传（FPV）',
    secTelemetry: '实时运动学与 FASM 稳定性遥测',
    metVel: '行进速度',
    metRoll: '滚转角 ρ',
    metYawBeta: '非完整偏航 β',
    metPitch1: '首节俯仰 δ₁',
    metPitch4: '尾节俯仰 δ₃',
    metChord: '刚性链节距',
    fasmTitle: 'Modified FASM 稳定裕度',
    fasmMaf: '10× N54 磁吸附',
    fasmMass: '质量',
    fasmStable: '稳定',
    fasmCaution: '预警',
    scanInt: '管内巡检',
    scanExt: '管外巡检',
    hintFooter: '鼠标左键旋转 · 滚轮缩放 · 右键平移（自由轨道模式下生效）',
    loadingText: '正在初始化工业油气管道 PBR 场景与 CTbot 装配体...',
    stages: {
      ext_straight: '场景 1 · 管道外壁直行巡检',
      ext_flange: '场景 2 · 主动抬头 + 贴壁跨越法兰',
      ext_elbow: '场景 3 · 差速螺旋偏航 + 外壁 90° 纯俯仰弯',
      int_straight: '场景 4 · 管内直行 + 缺陷巡检',
      int_elbow: '场景 5 · 管内螺旋爬壁 + 90° 纯俯仰弯',
    },
    modes: {
      forward: 'Forward · 同步直行',
      curved_lift: 'Curved-Body · 首节主动抬头',
      curved_flange: 'Curved-Body · 贴壁跨法兰',
      forward_yaw: 'Forward-Yaw · 差速偏航螺旋',
      pure_pitch: 'Pure-Pitch · 90°弯头纯俯仰',
    },
  },
};

const urlParams = new URLSearchParams(window.location.search);
const qpLang = urlParams.get('lang');
let savedLang = null;
try { savedLang = localStorage.getItem('aisguard_lang'); } catch (_) {}
let currentLang = (qpLang === 'en' || qpLang === 'zh') ? qpLang : ((savedLang === 'en' || savedLang === 'zh') ? savedLang : 'en');

// =========================================================================
// 4. SCENARIO STATE MACHINE & UI BINDINGS
// =========================================================================
const SCENARIOS = {
  ext_straight: { path: 'ext', start: 1.20, end: pipeline.EXT_S1 - 0.80 },
  ext_flange:   { path: 'ext', start: pipeline.EXT_S1 - 0.80, end: pipeline.EXT_S6 + 1.15 },
  ext_elbow:    { path: 'ext', start: pipeline.EXT_S6 + 1.15, end: pipeline.EXT_TOTAL - 0.15 },
  int_straight: { path: 'int', start: 1.20, end: 3.70 },
  int_elbow:    { path: 'int', start: 3.70, end: pipeline.INT_TOTAL - 0.15 },
};

const AUTO_ORDER = ['ext_straight', 'ext_flange', 'ext_elbow', 'int_straight', 'int_elbow'];

const state = {
  mode: 'auto',          // 'auto' or one of SCENARIOS keys
  autoIdx: 0,
  s: SCENARIOS.ext_straight.start,
  playing: true,
  speedMult: 1.0,
  camMode: 'follow',     // 'follow' | 'macro' | 'orbit' | 'overview'
  manualGimbal: false,
  manualYawDeg: 0,
  manualPitchDeg: 5,
  wheelSpinRad: 0,
  elapsed: 0,
};

// DOM References
const elStageLabel = document.getElementById('stage-label');
const elBtnLang = document.getElementById('btn-lang');
const elBtnPlay = document.getElementById('btn-play');
const elBtnReset = document.getElementById('btn-reset');
const elSliderSpeed = document.getElementById('slider-speed');
const elValSpeed = document.getElementById('val-speed');
const elChkCutaway = document.getElementById('chk-cutaway');
const elChkShell = document.getElementById('chk-shell');
const elChkBeams = document.getElementById('chk-beams');
const elChkManualGimbal = document.getElementById('chk-manual-gimbal');
const elGimbalSliders = document.getElementById('gimbal-sliders');
const elSliderYaw = document.getElementById('slider-yaw');
const elSliderPitch = document.getElementById('slider-pitch');
const elValYaw = document.getElementById('val-yaw');
const elValPitch = document.getElementById('val-pitch');

const elPipFrame = document.getElementById('pip-frame');
const elPipDefect = document.getElementById('pip-defect-tag');
const elPipGimbal = document.getElementById('pip-gimbal-readout');
const elTelMode = document.getElementById('tel-mode');
const elTelVel = document.getElementById('tel-vel');
const elTelRoll = document.getElementById('tel-roll');
const elTelYawBeta = document.getElementById('tel-yaw-beta');
const elTelPitch1 = document.getElementById('tel-pitch1');
const elTelPitch4 = document.getElementById('tel-pitch4');
const elTelChord = document.getElementById('tel-chord');
const elTelFasmVal = document.getElementById('tel-fasm-val');
const elTelFasmBar = document.getElementById('tel-fasm-bar');
const elTelMaf = document.getElementById('tel-maf');

function getActiveScenarioKey() {
  return state.mode === 'auto' ? AUTO_ORDER[state.autoIdx] : state.mode;
}

function jumpToMode(newMode) {
  state.mode = newMode;
  if (newMode === 'auto') {
    state.autoIdx = 0;
    state.s = SCENARIOS.ext_straight.start;
  } else {
    state.s = SCENARIOS[newMode].start;
  }
  document.querySelectorAll('#scenario-buttons .btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.mode === newMode);
  });
}

document.querySelectorAll('#scenario-buttons .btn').forEach((btn) => {
  btn.addEventListener('click', () => jumpToMode(btn.dataset.mode));
});

document.querySelectorAll('#camera-buttons .btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.camMode = btn.dataset.cam;
    document.querySelectorAll('#camera-buttons .btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.cam === state.camMode);
    });
    if (state.camMode === 'overview') {
      controls.target.set(0.2, 2.2, -0.3);
    }
  });
});

function applyLanguage(lang) {
  currentLang = lang === 'zh' ? 'zh' : 'en';
  try { localStorage.setItem('aisguard_lang', currentLang); } catch (_) {}
  const dict = I18N[currentLang];
  document.documentElement.lang = currentLang === 'zh' ? 'zh-CN' : 'en';
  document.title = dict.pageTitle;

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) el.textContent = dict[key];
  });

  elBtnPlay.textContent = state.playing ? dict.btnPause : dict.btnPlay;
  elBtnLang.querySelectorAll('.lang-opt').forEach((opt) => {
    opt.classList.toggle('active', opt.dataset.lang === currentLang);
  });
}

elBtnLang.addEventListener('click', () => {
  applyLanguage(currentLang === 'en' ? 'zh' : 'en');
});

elBtnPlay.addEventListener('click', () => {
  state.playing = !state.playing;
  const dict = I18N[currentLang];
  elBtnPlay.textContent = state.playing ? dict.btnPause : dict.btnPlay;
});

elBtnReset.addEventListener('click', () => {
  jumpToMode(state.mode);
});

elSliderSpeed.addEventListener('input', () => {
  state.speedMult = parseFloat(elSliderSpeed.value);
  elValSpeed.textContent = `${state.speedMult.toFixed(1)}×`;
});

elChkCutaway.addEventListener('change', () => {
  pipeline.setCutawayTransparent(elChkCutaway.checked);
});

elChkShell.addEventListener('change', () => {
  ctbot.setShellVisible(elChkShell.checked);
});

elChkBeams.addEventListener('change', () => {
  ctbot.setBeamsVisible(elChkBeams.checked);
});

elChkManualGimbal.addEventListener('change', () => {
  state.manualGimbal = elChkManualGimbal.checked;
  elGimbalSliders.classList.toggle('disabled', !state.manualGimbal);
});

elSliderYaw.addEventListener('input', () => {
  state.manualYawDeg = parseFloat(elSliderYaw.value);
  elValYaw.textContent = `${state.manualYawDeg}°`;
});

elSliderPitch.addEventListener('input', () => {
  state.manualPitchDeg = parseFloat(elSliderPitch.value);
  elValPitch.textContent = `${state.manualPitchDeg}°`;
});

// =========================================================================
// 4. REAL-TIME MODIFIED FASM STABILITY CALCULATION (Paper Sec. III-C, 488.2 g)
// =========================================================================
function computeLiveFASM(rollDeg, yawBetaDeg, pitchDeg, isInside, activePitchMode) {
  const W = 0.4882 * 9.81; // N
  // During Active-Pitch Head Lift, 4 axles (8 wheels) clamp magnetically while Head Axle 0 lifts!
  const FmagBase = activePitchMode ? 25.6 : 32.0; // N (8 vs 10 N54 wheels in contact)
  // Air-gap & helical yaw contact-chord attenuation (Paper Sec. III-C: rho, beta, delta)
  const gapFactor = Math.exp(
    -0.0065 * Math.abs(pitchDeg)
    - 0.0022 * Math.abs(yawBetaDeg)
    - (isInside ? 0.0014 * Math.abs(rollDeg) : 0.0010 * Math.abs(rollDeg))
  );
  const Fm = FmagBase * gapFactor;
  const rRad = THREE.MathUtils.degToRad(Math.abs(rollDeg));
  const Fn = Fm + W * Math.cos(rRad);
  const Ft = W * Math.sin(rRad) + 1.62;
  const thetaCone = Math.atan2(21.75, 21.15);
  const thetaForce = Math.atan2(Ft, Math.max(0.1, Fn));
  const margin = Math.max(0.05, Math.min(0.99, (thetaCone - thetaForce) / thetaCone));
  return { margin, mafN: Fm };
}

// =========================================================================
// 5. MAIN ANIMATION LOOP + DUAL-PASS RENDER (MAIN + LIVE PIP FPV)
// =========================================================================
const clock = new THREE.Clock();
const smoothCamPos = new THREE.Vector3(-1.5, 5.4, 7.6);
const smoothCamTarget = new THREE.Vector3(-2.0, 3.0, 2.8);
let curYawRad = 0;
let curPitchRad = 0.08;

let firstFrame = true;
const isSnapMode = new URLSearchParams(window.location.search).get('snap') === '1';

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, clock.getDelta());

  // Base robot speed = 60 mm/s = 0.60 units/s (from Paper Section V-C!)
  const baseSpeed = 0.72; // slightly brisk for crisp visual pacing (~72 mm/s at 1.0x)
  const v = state.playing ? baseSpeed * state.speedMult : 0.0;
  state.elapsed += dt * (state.playing ? 1 : 0);

  const activeKey = getActiveScenarioKey();
  const scen = SCENARIOS[activeKey];
  state.s += v * dt;

  // Scenario progression & seamless auto-looping
  if (state.s >= scen.end) {
    if (state.mode === 'auto') {
      state.autoIdx = (state.autoIdx + 1) % AUTO_ORDER.length;
      const nextKey = AUTO_ORDER[state.autoIdx];
      // Seamless continuation along same path (ext->ext or int->int), clean jump only when switching ext <-> int
      if (SCENARIOS[nextKey].path !== scen.path) {
        state.s = SCENARIOS[nextKey].start;
      } else {
        state.s = Math.max(SCENARIOS[nextKey].start, state.s);
      }
    } else {
      state.s = scen.start;
    }
  }

  // Update wheel spin angle (omega = v / WHEEL_R)
  state.wheelSpinRad += (v * dt) / WHEEL_R;

  const curScenKey = getActiveScenarioKey();
  const curScen = SCENARIOS[curScenKey];

  // Solve rigorous rigid-link 5-axle chain kinematics (exact 26.0 mm chords + non-holonomic yaw + active-pitch flange lift!)
  const solved = pipeline.solveChainFrames(curScen.path, state.s);
  const axleFrames = solved.frames;
  const trailPts = solved.trailPts;

  // Determine 2-DOF Gimbal Target Angles (Auto Defect-Tracking / Scanning OR Manual Sliders)
  let targetYaw = 0;
  let targetPitch = 0.08;
  let lockedDefect = null;

  if (state.manualGimbal) {
    targetYaw = THREE.MathUtils.degToRad(state.manualYawDeg);
    targetPitch = THREE.MathUtils.degToRad(state.manualPitchDeg);
  } else {
    // Check if near an interior defect to lock-on with 2-DOF gimbal!
    const headPosEst = axleFrames[0].pos;
    if (curScen.path === 'int') {
      for (const df of pipeline.defects) {
        const dist = headPosEst.distanceTo(df.pos);
        if (dist < 1.55) {
          lockedDefect = df;
          // Aim gimbal smoothly toward back inner wall (-Z) where defects sit!
          targetYaw = THREE.MathUtils.degToRad(-42);
          targetPitch = THREE.MathUtils.degToRad(14);
          break;
        }
      }
    }
    if (!lockedDefect) {
      if (curScenKey === 'ext_flange') {
        // Look slightly downward as climbing over the bolted flange!
        targetYaw = Math.sin(state.elapsed * 1.4) * 0.35;
        targetPitch = THREE.MathUtils.degToRad(-12);
      } else if (curScenKey === 'ext_elbow' || curScenKey === 'int_elbow') {
        // Look smoothly into the 90° bend!
        targetYaw = THREE.MathUtils.degToRad(curScenKey === 'ext_elbow' ? 28 : -28) + Math.sin(state.elapsed * 1.5) * 0.22;
        targetPitch = THREE.MathUtils.degToRad(10);
      } else {
        // Gentle rhythmic pipeline weld scan
        targetYaw = Math.sin(state.elapsed * 1.2) * 0.65;
        targetPitch = 0.08 + Math.sin(state.elapsed * 0.85) * 0.16;
      }
    }
  }

  if (firstFrame) {
    curYawRad = targetYaw;
    curPitchRad = targetPitch;
  } else {
    curYawRad += (targetYaw - curYawRad) * Math.min(1, dt * 5.0);
    curPitchRad += (targetPitch - curPitchRad) * Math.min(1, dt * 5.0);
  }

  // Update CTbot 5-axle articulated SGC chain + spinning wheels/gears + flexing FPC + 2-DOF gimbal!
  const pose = ctbot.updateArticulation(axleFrames, state.wheelSpinRad, curYawRad, curPitchRad, trailPts);

  // Camera Tracking Modes (seamlessly frames active-pitch flange climb AND roll=+90° pure-pitch 90° elbows!)
  const midRoll = axleFrames[2].rollDeg;
  const rollFrac = Math.min(1, Math.abs(midRoll) / 90);
  if (state.camMode === 'follow') {
    const desiredTarget = pose.center.clone().addScaledVector(pose.up, 0.20);
    let desiredPos;
    if (curScen.path === 'int') {
      // On straight pipe look in from +Z cutaway; on 90° interior elbow look in along pose.up (points out through cutaway window!)
      const viewOut = new THREE.Vector3(0, 0, 1).lerp(pose.up, rollFrac).normalize();
      desiredPos = pose.center.clone()
        .addScaledVector(viewOut, 3.15)
        .add(new THREE.Vector3(0.35 * (1 - rollFrac), 1.32, 0));
    } else {
      // At roll=0° (straight/flange): crisp 3/4 side profile showing active head lift & steel step contact!
      // At roll=+90° (outer flank elbow): stay radially outside along pose.up looking right at the 90° pure-pitch turn!
      const horizFwd = new THREE.Vector3(pose.forward.x, 0, pose.forward.z).normalize();
      const sideDir = new THREE.Vector3().crossVectors(horizFwd, new THREE.Vector3(0, 1, 0)).normalize();
      const viewRadial = sideDir.clone().lerp(pose.up, rollFrac).normalize();
      desiredPos = pose.center.clone()
        .addScaledVector(horizFwd, 1.35)
        .addScaledVector(viewRadial, 2.35)
        .add(new THREE.Vector3(0, 1.35, 0));
    }
    if (firstFrame) {
      smoothCamPos.copy(desiredPos);
      smoothCamTarget.copy(desiredTarget);
    } else {
      smoothCamPos.lerp(desiredPos, Math.min(1, dt * 3.5));
      smoothCamTarget.lerp(desiredTarget, Math.min(1, dt * 5.0));
    }
    mainCamera.position.copy(smoothCamPos);
    controls.target.copy(smoothCamTarget);
  } else if (state.camMode === 'macro') {
    // Macro close-up showing active-pitch flange contact, PA12-CF truss pockets, spoked gears & optical dome!
    const desiredTarget = pose.headPos.clone().addScaledVector(pose.up, 0.24);
    let desiredPos;
    if (curScen.path === 'int') {
      const viewOut = new THREE.Vector3(0, 0, 1).lerp(pose.up, rollFrac).normalize();
      desiredPos = pose.headPos.clone()
        .addScaledVector(viewOut, 1.65)
        .add(new THREE.Vector3(0.20 * (1 - rollFrac), 0.58, 0));
    } else {
      const horizFwd = new THREE.Vector3(pose.forward.x, 0, pose.forward.z).normalize();
      const sideDir = new THREE.Vector3().crossVectors(horizFwd, new THREE.Vector3(0, 1, 0)).normalize();
      const viewRadial = sideDir.clone().lerp(pose.up, rollFrac).normalize();
      desiredPos = pose.headPos.clone()
        .addScaledVector(horizFwd, 0.72)
        .addScaledVector(viewRadial, 1.25)
        .add(new THREE.Vector3(0, 0.55, 0));
    }
    if (firstFrame) {
      smoothCamPos.copy(desiredPos);
      smoothCamTarget.copy(desiredTarget);
    } else {
      smoothCamPos.lerp(desiredPos, Math.min(1, dt * 4.5));
      smoothCamTarget.lerp(desiredTarget, Math.min(1, dt * 6.0));
    }
    mainCamera.position.copy(smoothCamPos);
    controls.target.copy(smoothCamTarget);
  } else if (state.camMode === 'overview') {
    const ovPos = new THREE.Vector3(0.5, 9.8, 12.2);
    const ovTgt = new THREE.Vector3(0.0, 2.2, -0.3);
    if (firstFrame) {
      mainCamera.position.copy(ovPos);
      controls.target.copy(ovTgt);
    } else {
      mainCamera.position.lerp(ovPos, Math.min(1, dt * 3.0));
      controls.target.lerp(ovTgt, Math.min(1, dt * 3.0));
    }
  }
  firstFrame = false;
  controls.update();

  // Compute real live Yaw angle beta & actual rigid-link chord length verification
  const midYawBeta = Math.max(axleFrames[0].yawBetaDeg, axleFrames[2].yawBetaDeg);
  const chordMm = axleFrames[0].center.distanceTo(axleFrames[1].center) * 100;

  // Update HUD Readouts (localized EN / 中文)
  const dict = I18N[currentLang];
  elStageLabel.textContent = dict.stages[curScenKey];
  elTelMode.textContent = dict.modes[solved.motionModeKey] || dict.modes.forward;
  elTelMode.className = 'mode-banner'
    + ((solved.motionModeKey === 'curved_lift' || solved.motionModeKey === 'curved_flange') ? ' mode-pitch' : '')
    + (solved.motionModeKey === 'forward_yaw' ? ' mode-yaw' : '');
  elTelVel.textContent = `${(v * 100).toFixed(1)} mm/s`;
  elTelRoll.textContent = `${midRoll.toFixed(1)}°`;
  elTelYawBeta.textContent = `${midYawBeta.toFixed(1)}°`;
  elTelPitch1.textContent = `${pose.pitch1 >= 0 ? '+' : ''}${pose.pitch1.toFixed(1)}°`;
  elTelPitch4.textContent = `${pose.pitch4 >= 0 ? '+' : ''}${pose.pitch4.toFixed(1)}°`;
  elTelChord.textContent = `${chordMm.toFixed(2)} mm`;

  const fasm = computeLiveFASM(
    midRoll,
    midYawBeta,
    Math.max(Math.abs(pose.pitch1), Math.abs(pose.pitch4)),
    curScen.path === 'int',
    solved.activePitchMode
  );
  const fasmPct = Math.round(fasm.margin * 100);
  elTelFasmBar.style.width = `${fasmPct}%`;
  elTelFasmVal.textContent = `${fasm.margin.toFixed(2)} · ${fasm.margin > 0.45 ? dict.fasmStable : dict.fasmCaution}`;
  elTelFasmVal.className = fasm.margin > 0.45 ? 'fasm-ok' : 'fasm-warn';
  elTelMaf.textContent = `${fasm.mafN.toFixed(1)} N`;

  const yDeg = THREE.MathUtils.radToDeg(curYawRad);
  const pDeg = THREE.MathUtils.radToDeg(curPitchRad);
  elPipGimbal.textContent = `YAW ${yDeg >= 0 ? '+' : ''}${yDeg.toFixed(1)}° | PITCH ${pDeg >= 0 ? '+' : ''}${pDeg.toFixed(1)}°`;
  if (lockedDefect) {
    elPipDefect.textContent = currentLang === 'zh' ? lockedDefect.nameZh : lockedDefect.nameEn;
    elPipDefect.className = 'defect-alert';
  } else {
    elPipDefect.textContent = curScen.path === 'int' ? dict.scanInt : dict.scanExt;
    elPipDefect.className = 'defect-idle';
  }

  // =========================================================================
  // PASS 1: MAIN FULLSCREEN RENDER
  // =========================================================================
  const W = window.innerWidth;
  const H = window.innerHeight;
  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, W, H);
  renderer.render(scene, mainCamera);

  // =========================================================================
  // PASS 2: LIVE 2-DOF ONBOARD GIMBAL FPV CAMERA (PiP SCISSOR PASS!)
  // =========================================================================
  const rect = elPipFrame.getBoundingClientRect();
  if (rect.width > 10 && rect.height > 10) {
    const left = Math.round(rect.left);
    const bottom = Math.round(H - rect.bottom);
    const width = Math.round(rect.width);
    const height = Math.round(rect.height);

    ctbot.gimbalFpvCamera.aspect = width / height;
    ctbot.gimbalFpvCamera.updateProjectionMatrix();

    renderer.setScissorTest(true);
    renderer.setViewport(left, bottom, width, height);
    renderer.setScissor(left, bottom, width, height);
    renderer.clearDepth();
    renderer.render(scene, ctbot.gimbalFpvCamera);
    renderer.setScissorTest(false);
  }
}

window.addEventListener('resize', () => {
  mainCamera.aspect = window.innerWidth / window.innerHeight;
  mainCamera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Optional URL query params for deep-linking scenes (e.g. ?mode=ext_flange&cam=macro&s=3.55&lang=en)
const qpMode = urlParams.get('mode');
const qpCam = urlParams.get('cam');
const qpS = urlParams.get('s');
if (qpMode && (qpMode === 'auto' || SCENARIOS[qpMode])) {
  jumpToMode(qpMode);
}
if (qpCam && ['follow', 'macro', 'orbit', 'overview'].includes(qpCam)) {
  state.camMode = qpCam;
  document.querySelectorAll('#camera-buttons .btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.cam === state.camMode);
  });
}
if (qpS !== null && !Number.isNaN(parseFloat(qpS))) {
  state.s = parseFloat(qpS);
}
if (urlParams.get('pause') === '1') {
  state.playing = false;
}
applyLanguage(currentLang);

// Hide loading overlay smoothly once scene is ready
requestAnimationFrame(() => {
  const loader = document.getElementById('loading-overlay');
  if (loader) {
    if (isSnapMode) loader.style.display = 'none';
    else loader.classList.add('hidden');
  }
});

animate();
