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
    brandSub: 'Chain-Type Magnetic Robot · 2-DOF Gimbal · UT / MFL / Gas / IR NDT · 521 g',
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
    chkNdtSensors: 'NDT Sensor Suite (UT/MFL/Gas/IR)',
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
    ndtTitle: 'Multi-Sensor NDT Pipeline Integrity Console',
    ndtTabWave: 'Live Waveforms',
    ndtTabTable: 'Anomaly Log',
    ndtExportCsv: 'Export CSV',
    ndtStatusNormal: 'NORMAL',
    ndtStatusWarning: 'ADVISORY / LEAK',
    ndtStatusCritical: 'CRITICAL ALARM',
    kpiUt: 'UT Wall Thickness',
    kpiMfl: 'MFL Flux Leakage ΔB',
    kpiMflSub: '4-Ch Hall · N54 Mag',
    kpiCh4: 'CH₄ Gas Sniffer',
    kpiH2s: 'H₂S Toxic Gas',
    kpiH2sSub: 'Limit < 10 ppm',
    kpiTemp: 'IR Wall Temp',
    kpiLoc: 'Chainage · Clock',
    legUt: 'UT Wall (mm)',
    legCrit: 'API 570 Limit (4.50 mm)',
    legMfl: 'MFL ΔB (mT)',
    legGas: 'CH₄ Gas (ppm)',
    thId: 'ID',
    thPos: 'Chainage / Clock',
    thDefect: 'Detected Anomaly',
    thMethod: 'NDT Sensors',
    thUt: 'UT t_rem',
    thMfl: 'MFL ΔB',
    thGas: 'CH₄ / H₂S',
    thTemp: 'IR Temp',
    thAction: 'API 570 / ASME B31G Action',
    tblEmpty: 'Scanning pipeline... Detected anomalies will be automatically logged here.',
    lossSuffix: 'loss · t_min 4.50',
    safeMaopPrefix: 'Safe MAOP',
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
    brandSub: '链式磁轮机器人 · 2-DOF 云台 · 超声/漏磁/气体/红外无损检测 · 521 g',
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
    chkNdtSensors: '无损检测传感器套件(UT/MFL/气体/红外)',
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
    ndtTitle: '多传感器油气管道无损检测（NDT）完整性监测台',
    ndtTabWave: '实时多通道波形',
    ndtTabTable: '缺陷告警报表',
    ndtExportCsv: '导出 CSV 报告',
    ndtStatusNormal: '状态正常',
    ndtStatusWarning: '预警 / 微泄漏',
    ndtStatusCritical: '严重超限告警',
    kpiUt: '超声剩余壁厚 (UT)',
    kpiMfl: '漏磁信号 ΔB (MFL)',
    kpiMflSub: '4通道霍尔 · 复用N54磁路',
    kpiCh4: '甲烷气体嗅探 (CH₄)',
    kpiH2s: '硫化氢监测 (H₂S)',
    kpiH2sSub: '报警阈值 < 10 ppm',
    kpiTemp: '红外管壁测温 (IR)',
    kpiLoc: '轴向里程 · 时钟方位',
    legUt: '超声壁厚 (mm)',
    legCrit: 'API 570 报废线 (4.50 mm)',
    legMfl: '漏磁 ΔB (mT)',
    legGas: 'CH₄ 浓度 (ppm)',
    thId: '编号',
    thPos: '里程 / 方位',
    thDefect: '检出缺陷类型',
    thMethod: '检出传感器',
    thUt: '剩余壁厚',
    thMfl: '漏磁峰值',
    thGas: 'CH₄ / H₂S',
    thTemp: '壁温',
    thAction: 'API 570 / ASME B31G 处置建议',
    tblEmpty: '正在巡检管道... 检出的壁厚减薄、漏磁、气密泄漏缺陷将自动记入此表。',
    lossSuffix: '壁损 · 极限 4.50',
    safeMaopPrefix: '安全承压',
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
  int_straight: { path: 'int', start: 1.20, end: 3.98 },
  int_elbow:    { path: 'int', start: 3.98, end: pipeline.INT_TOTAL - 0.15 },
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
const elChkNdtSensors = document.getElementById('chk-ndt-sensors');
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

// NDT Multi-Sensor Telemetry & Report Table DOM Refs
const elNdtDock = document.getElementById('ndt-dock');
const elNdtStatusPill = document.getElementById('ndt-status-pill');
const elNdtLogCount = document.getElementById('ndt-log-count');
const elBtnToggleNdt = document.getElementById('btn-toggle-ndt');
const elBtnExportCsv = document.getElementById('btn-export-csv');
const elKpiUtBox = document.getElementById('kpi-ut-box');
const elKpiUt = document.getElementById('kpi-ut');
const elKpiUtSub = document.getElementById('kpi-ut-sub');
const elKpiMflBox = document.getElementById('kpi-mfl-box');
const elKpiMfl = document.getElementById('kpi-mfl');
const elKpiCh4Box = document.getElementById('kpi-ch4-box');
const elKpiCh4 = document.getElementById('kpi-ch4');
const elKpiCh4Sub = document.getElementById('kpi-ch4-sub');
const elKpiH2sBox = document.getElementById('kpi-h2s-box');
const elKpiH2s = document.getElementById('kpi-h2s');
const elKpiTemp = document.getElementById('kpi-temp');
const elKpiMaopSub = document.getElementById('kpi-maop-sub');
const elKpiLoc = document.getElementById('kpi-loc');
const elNdtCanvas = document.getElementById('ndt-canvas');
const elNdtTableBody = document.getElementById('ndt-table-body');
const ndtCtx = elNdtCanvas.getContext('2d');

const NDT_HISTORY_LEN = 140;
const ndtHistory = [];
const loggedAnomalyMap = new Map();

function renderAnomalyTable() {
  const dict = I18N[currentLang];
  elNdtLogCount.textContent = String(loggedAnomalyMap.size);
  if (loggedAnomalyMap.size === 0) {
    elNdtTableBody.innerHTML = `<tr class="empty-row"><td colspan="9">${dict.tblEmpty}</td></tr>`;
    return;
  }
  const rows = [];
  for (const rec of loggedAnomalyMap.values()) {
    const an = rec.meta;
    const utVal = (6.55 - an.utDropMm).toFixed(2);
    const lossStr = an.utDropMm > 0 ? ` (-${((an.utDropMm / 6.55) * 100).toFixed(1)}%)` : ' (Flange)';
    const typeStr = currentLang === 'zh' ? an.typeZh : an.typeEn;
    const methStr = currentLang === 'zh' ? an.methodZh : an.methodEn;
    const actStr = currentLang === 'zh' ? an.actionZh : an.actionEn;
    rows.push(
      `<tr class="sev-${an.severity}">` +
      `<td>${an.id}</td>` +
      `<td>${an.chainageM.toFixed(2)} m · ${an.clockPos}</td>` +
      `<td>${typeStr}</td>` +
      `<td>${methStr}</td>` +
      `<td>${utVal} mm${lossStr}</td>` +
      `<td>${an.mflPeakMt.toFixed(2)} mT</td>` +
      `<td>${an.ch4PeakPpm} / ${an.h2sPeakPpm.toFixed(1)} ppm</td>` +
      `<td>${(46.5 + an.tempDeltaC).toFixed(1)} °C</td>` +
      `<td>${actStr}</td>` +
      `</tr>`
    );
  }
  elNdtTableBody.innerHTML = rows.join('');
}

function seedNdtHistory(pathType, sFront) {
  ndtHistory.length = 0;
  const step = 0.035;
  for (let i = NDT_HISTORY_LEN - 1; i >= 0; i--) {
    const sPast = Math.max(0.2, sFront - i * step);
    const solvedPast = pipeline.solveChainFrames(pathType, sPast);
    ndtHistory.push(pipeline.sampleNdtSensors(pathType, sPast, solvedPast.frames, 0));
  }
}

function drawNdtWaveforms() {
  const rect = elNdtCanvas.getBoundingClientRect();
  if (rect.width < 20 || rect.height < 20) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.round(rect.width * dpr);
  const h = Math.round(rect.height * dpr);
  if (elNdtCanvas.width !== w || elNdtCanvas.height !== h) {
    elNdtCanvas.width = w;
    elNdtCanvas.height = h;
  }
  const ctx = ndtCtx;
  ctx.save();
  ctx.scale(dpr, dpr);
  const W = rect.width;
  const H = rect.height;
  ctx.clearRect(0, 0, W, H);

  // Grid lines
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.10)';
  ctx.lineWidth = 1;
  for (let g = 1; g < 4; g++) {
    const gy = (H * g) / 4;
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
  }
  for (let g = 1; g < 8; g++) {
    const gx = (W * g) / 8;
    ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
  }

  // API 570 Critical Wall Thickness Line (4.50 mm mapped on UT range 3.5..8.5 mm)
  const mapUtY = (mm) => H - ((Math.max(3.5, Math.min(8.5, mm)) - 3.5) / 5.0) * (H - 18) - 8;
  const yCrit = mapUtY(4.50);
  ctx.save();
  ctx.setLineDash([5, 4]);
  ctx.strokeStyle = 'rgba(239, 68, 68, 0.72)';
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(0, yCrit); ctx.lineTo(W, yCrit); ctx.stroke();
  ctx.restore();

  if (ndtHistory.length < 2) { ctx.restore(); return; }
  const n = ndtHistory.length;
  const xAt = (i) => (i / (NDT_HISTORY_LEN - 1)) * W;

  // 1) CH4 Gas trace (0..2200 ppm, rose-pink)
  ctx.strokeStyle = '#f472b6';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const y = H - (Math.min(2200, ndtHistory[i].ch4Ppm) / 2200) * (H - 22) - 6;
    if (i === 0) ctx.moveTo(xAt(i), y); else ctx.lineTo(xAt(i), y);
  }
  ctx.stroke();

  // 2) MFL Flux Leakage trace (0..7.5 mT, amber)
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const y = H - (Math.min(7.5, ndtHistory[i].mflMt) / 7.5) * (H - 22) - 6;
    if (i === 0) ctx.moveTo(xAt(i), y); else ctx.lineTo(xAt(i), y);
  }
  ctx.stroke();

  // 3) UT Wall Thickness trace (3.5..8.5 mm, bright cyan)
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const y = mapUtY(ndtHistory[i].utMm);
    if (i === 0) ctx.moveTo(xAt(i), y); else ctx.lineTo(xAt(i), y);
  }
  ctx.stroke();

  ctx.restore();
}

// NDT Dock Tab, Collapse & CSV Export Handlers
document.querySelectorAll('.ndt-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    const target = tab.dataset.tab;
    document.querySelectorAll('.ndt-tab').forEach((t) => t.classList.toggle('active', t === tab));
    document.getElementById('pane-wave').classList.toggle('active', target === 'wave');
    document.getElementById('pane-table').classList.toggle('active', target === 'table');
    if (target === 'table') renderAnomalyTable();
  });
});

elBtnToggleNdt.addEventListener('click', () => {
  const collapsed = elNdtDock.classList.toggle('collapsed');
  elBtnToggleNdt.textContent = collapsed ? '▴' : '▾';
});

elBtnExportCsv.addEventListener('click', () => {
  // Export all logged anomalies (or full baseline 5-anomaly inspection catalog if none logged yet)
  const items = loggedAnomalyMap.size > 0
    ? Array.from(loggedAnomalyMap.values()).map((r) => r.meta)
    : pipeline.NDT_ANOMALIES;
  const header = ['Anomaly_ID', 'Chainage_m', 'Clock_Pos', 'Severity', 'Type_EN', 'Type_ZH', 'Sensors', 'UT_Remaining_mm', 'Wall_Loss_Pct', 'MFL_Peak_mT', 'CH4_ppm', 'H2S_ppm', 'IR_Temp_C', 'ASME_B31G_Action'];
  const lines = [header.join(',')];
  for (const an of items) {
    const utRem = (6.55 - an.utDropMm).toFixed(2);
    const lossPct = Math.max(0, (an.utDropMm / 6.55) * 100).toFixed(1);
    const cols = [
      an.id, an.chainageM.toFixed(2), an.clockPos, an.severity.toUpperCase(),
      `"${an.typeEn}"`, `"${an.typeZh}"`, `"${an.methodEn}"`,
      utRem, lossPct, an.mflPeakMt.toFixed(2), an.ch4PeakPpm, an.h2sPeakPpm.toFixed(1),
      (46.5 + an.tempDeltaC).toFixed(1), `"${an.actionEn}"`,
    ];
    lines.push(cols.join(','));
  }
  const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'AisGuard_CTbot_NDT_Inspection_Report.csv';
  a.click();
  URL.revokeObjectURL(url);
});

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
  const k = getActiveScenarioKey();
  seedNdtHistory(SCENARIOS[k].path, state.s);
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
  renderAnomalyTable();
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

elChkNdtSensors.addEventListener('change', () => {
  ctbot.setNdtSensorsVisible(elChkNdtSensors.checked);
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
// 5. REAL-TIME MODIFIED FASM STABILITY CALCULATION (Paper Sec. III-C, 521.2 g w/ NDT Suite)
// =========================================================================
function computeLiveFASM(rollDeg, yawBetaDeg, pitchDeg, isInside, activePitchMode) {
  const W = 0.5212 * 9.81; // N (488.2 g PA12-CF chassis + 33 g UT/MFL/Gas/IR NDT sensors)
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

  // Sample Multi-Sensor NDT Data (UT Wall Thickness, MFL Flux Leakage, CH4/H2S Gas, IR Thermal, Chainage/Clock)
  const ndt = pipeline.sampleNdtSensors(curScen.path, state.s, axleFrames, state.elapsed);
  ctbot.updateUtPulse(state.elapsed, ndt.status !== 'normal');

  if (firstFrame) {
    seedNdtHistory(curScen.path, state.s);
  } else if (state.playing) {
    ndtHistory.push(ndt);
    if (ndtHistory.length > NDT_HISTORY_LEN) ndtHistory.shift();
  }
  if (ndt.activeAnomaly && !loggedAnomalyMap.has(ndt.activeAnomaly.id)) {
    loggedAnomalyMap.set(ndt.activeAnomaly.id, { meta: ndt.activeAnomaly, ts: state.elapsed });
    renderAnomalyTable();
  }
  drawNdtWaveforms();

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

  // Update Bottom Multi-Sensor NDT KPI Strip & Integrity Status Pill
  elKpiUt.textContent = `${ndt.utMm.toFixed(2)} mm`;
  elKpiUtSub.textContent = `${ndt.wallLossPct.toFixed(1)}% ${dict.lossSuffix}`;
  elKpiUtBox.className = 'ndt-kpi' + (ndt.utMm < ndt.tCritMm ? ' kpi-crit' : (ndt.wallLossPct >= 15 ? ' kpi-warn' : ''));

  elKpiMfl.textContent = `${ndt.mflMt.toFixed(2)} mT`;
  elKpiMflBox.className = 'ndt-kpi' + (ndt.mflMt > 5.2 ? ' kpi-crit' : (ndt.mflMt > 2.2 ? ' kpi-warn' : ''));

  elKpiCh4.textContent = `${Math.round(ndt.ch4Ppm)} ppm`;
  elKpiCh4Sub.textContent = `${ndt.ch4LelPct.toFixed(2)}% LEL · LDAR`;
  elKpiCh4Box.className = 'ndt-kpi' + (ndt.ch4LelPct >= 5.0 ? ' kpi-crit' : (ndt.ch4Ppm > 500 ? ' kpi-warn' : ''));

  elKpiH2s.textContent = `${ndt.h2sPpm.toFixed(1)} ppm`;
  elKpiH2sBox.className = 'ndt-kpi' + (ndt.h2sPpm >= 10.0 ? ' kpi-crit' : (ndt.h2sPpm >= 2.0 ? ' kpi-warn' : ''));

  elKpiTemp.textContent = `${ndt.tempC.toFixed(1)} °C`;
  elKpiMaopSub.textContent = `${dict.safeMaopPrefix} ${ndt.maopSafeMpa.toFixed(1)} MPa`;
  elKpiLoc.textContent = `${ndt.chainageM.toFixed(2)} m · ${ndt.clockPos}`;

  if (ndt.status === 'critical') {
    elNdtStatusPill.textContent = dict.ndtStatusCritical;
    elNdtStatusPill.className = 'ndt-status status-critical';
  } else if (ndt.status === 'warning') {
    elNdtStatusPill.textContent = dict.ndtStatusWarning;
    elNdtStatusPill.className = 'ndt-status status-warning';
  } else {
    elNdtStatusPill.textContent = dict.ndtStatusNormal;
    elNdtStatusPill.className = 'ndt-status status-normal';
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
if (urlParams.get('ndt') === 'table') {
  for (const an of pipeline.NDT_ANOMALIES) {
    loggedAnomalyMap.set(an.id, { meta: an, ts: 0 });
  }
  document.querySelectorAll('.ndt-tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === 'table'));
  document.getElementById('pane-wave').classList.remove('active');
  document.getElementById('pane-table').classList.add('active');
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
