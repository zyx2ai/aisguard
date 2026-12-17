import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

// Deterministic pseudo-random for consistent, realistic noise
function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Weathered industrial oil & gas pipeline exterior (Albedo + Roughness + Bump)
 */
export function createPipeExteriorTextures() {
  const W = 1024, H = 1024;
  const rand = seededRand(4241);

  const cMap = makeCanvas(W, H);
  const gMap = cMap.getContext('2d');
  const cRough = makeCanvas(W, H);
  const gRough = cRough.getContext('2d');
  const cBump = makeCanvas(W, H);
  const gBump = cBump.getContext('2d');

  // Base industrial epoxy slate-blue-grey paint
  gMap.fillStyle = '#4e5b68';
  gMap.fillRect(0, 0, W, H);
  gRough.fillStyle = '#999999';
  gRough.fillRect(0, 0, W, H);
  gBump.fillStyle = '#808080';
  gBump.fillRect(0, 0, W, H);

  // Subtle industrial horizontal brushed & mottled paint wear
  for (let i = 0; i < 4500; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const rw = 8 + rand() * 55;
    const rh = 2 + rand() * 8;
    const shade = 65 + Math.floor(rand() * 32);
    gMap.fillStyle = `rgba(${shade}, ${shade + 9}, ${shade + 18}, ${0.06 + rand() * 0.08})`;
    gMap.fillRect(x, y, rw, rh);

    const rVal = 110 + Math.floor(rand() * 80);
    gRough.fillStyle = `rgba(${rVal}, ${rVal}, ${rVal}, 0.14)`;
    gRough.fillRect(x, y, rw, rh);
  }

  // Realistic weathered rust & oil-grime patches
  for (let i = 0; i < 160; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const rad = 6 + rand() * 34;
    const grad = gMap.createRadialGradient(x, y, 1, x, y, rad);
    const isRust = rand() > 0.35;
    if (isRust) {
      grad.addColorStop(0, `rgba(116, 62, 34, ${0.28 + rand() * 0.25})`);
      grad.addColorStop(0.6, `rgba(92, 54, 34, ${0.12 + rand() * 0.12})`);
      grad.addColorStop(1, 'rgba(92, 54, 34, 0)');
    } else {
      grad.addColorStop(0, `rgba(26, 28, 30, ${0.26 + rand() * 0.22})`);
      grad.addColorStop(1, 'rgba(26, 28, 30, 0)');
    }
    gMap.fillStyle = grad;
    gMap.beginPath();
    gMap.arc(x, y, rad, 0, Math.PI * 2);
    gMap.fill();

    // Rust is rougher & slightly pitted in bump map
    const rGrad = gRough.createRadialGradient(x, y, 1, x, y, rad);
    rGrad.addColorStop(0, 'rgba(235, 235, 235, 0.5)');
    rGrad.addColorStop(1, 'rgba(235, 235, 235, 0)');
    gRough.fillStyle = rGrad;
    gRough.beginPath();
    gRough.arc(x, y, rad, 0, Math.PI * 2);
    gRough.fill();

    const bGrad = gBump.createRadialGradient(x, y, 1, x, y, rad * 0.8);
    bGrad.addColorStop(0, isRust ? 'rgba(165, 165, 165, 0.35)' : 'rgba(105, 105, 105, 0.25)');
    bGrad.addColorStop(1, 'rgba(128, 128, 128, 0)');
    gBump.fillStyle = bGrad;
    gBump.beginPath();
    gBump.arc(x, y, rad * 0.8, 0, Math.PI * 2);
    gBump.fill();
  }

  // Petrochemical safety yellow-amber identification bands (oil/gas standard)
  const bandPositions = [210, 760];
  for (const bx of bandPositions) {
    gMap.fillStyle = 'rgba(218, 162, 28, 0.72)';
    gMap.fillRect(bx, 0, 26, H);
    gMap.fillStyle = 'rgba(30, 34, 38, 0.55)';
    gMap.fillRect(bx - 3, 0, 3, H);
    gMap.fillRect(bx + 26, 0, 3, H);
  }

  // Circumferential weld seams
  for (const wx of [512]) {
    gMap.fillStyle = 'rgba(72, 68, 64, 0.65)';
    gMap.fillRect(wx - 6, 0, 12, H);
    gBump.fillStyle = 'rgba(220, 220, 220, 0.85)';
    for (let y = 0; y < H; y += 10) {
      gBump.beginPath();
      gBump.ellipse(wx, y, 6, 5, 0, 0, Math.PI * 2);
      gBump.fill();
    }
  }

  const map = new THREE.CanvasTexture(cMap);
  const roughnessMap = new THREE.CanvasTexture(cRough);
  const bumpMap = new THREE.CanvasTexture(cBump);
  for (const t of [map, roughnessMap, bumpMap]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
  }
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, roughnessMap, bumpMap };
}

/**
 * Dark ferromagnetic pipe interior with realistic oxide scale, circumferential welds,
 * and inspectable corrosion/weld-spatter patches.
 */
export function createPipeInteriorTextures() {
  const W = 1024, H = 1024;
  const rand = seededRand(8899);

  const cMap = makeCanvas(W, H);
  const gMap = cMap.getContext('2d');
  const cBump = makeCanvas(W, H);
  const gBump = cBump.getContext('2d');

  // Dark mill-scale ferromagnetic steel interior
  gMap.fillStyle = '#2d3136';
  gMap.fillRect(0, 0, W, H);
  gBump.fillStyle = '#808080';
  gBump.fillRect(0, 0, W, H);

  // Longitudinal flow streaks & dark oil residue
  for (let i = 0; i < 3000; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const rw = 20 + rand() * 90;
    const rh = 1 + rand() * 5;
    const v = 32 + Math.floor(rand() * 34);
    gMap.fillStyle = `rgba(${v + 4}, ${v + 2}, ${v}, 0.14)`;
    gMap.fillRect(x, y, rw, rh);
    const bv = 108 + Math.floor(rand() * 44);
    gBump.fillStyle = `rgba(${bv}, ${bv}, ${bv}, 0.2)`;
    gBump.fillRect(x, y, rw, rh);
  }

  // Rust/corrosion oxidation mottling
  for (let i = 0; i < 120; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const rad = 8 + rand() * 28;
    const gr = gMap.createRadialGradient(x, y, 1, x, y, rad);
    gr.addColorStop(0, `rgba(112, 56, 28, ${0.32 + rand() * 0.25})`);
    gr.addColorStop(1, 'rgba(112, 56, 28, 0)');
    gMap.fillStyle = gr;
    gMap.beginPath();
    gMap.arc(x, y, rad, 0, Math.PI * 2);
    gMap.fill();
  }

  // Interior circumferential weld beads
  for (const wx of [256, 768]) {
    gMap.fillStyle = 'rgba(105, 92, 78, 0.55)';
    gMap.fillRect(wx - 5, 0, 10, H);
    gBump.fillStyle = 'rgba(235, 235, 235, 0.9)';
    for (let y = 0; y < H; y += 8) {
      gBump.beginPath();
      gBump.ellipse(wx, y, 5, 4, 0, 0, Math.PI * 2);
      gBump.fill();
    }
  }

  const map = new THREE.CanvasTexture(cMap);
  const bumpMap = new THREE.CanvasTexture(cBump);
  for (const t of [map, bumpMap]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
  }
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, bumpMap };
}

/**
 * PA12-CF 3D-printed carbon-fiber nylon micro-weave texture
 */
export function createCarbonNylonTexture() {
  const S = 128;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  g.fillStyle = '#262b33';
  g.fillRect(0, 0, S, S);
  for (let y = 0; y < S; y += 8) {
    for (let x = 0; x < S; x += 8) {
      const alt = ((x + y) / 8) % 2 === 0;
      g.fillStyle = alt ? '#313742' : '#1f232a';
      g.fillRect(x, y, 7, 7);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Rubber magnetic tire traction tread bump texture
 */
export function createTireTreadTexture() {
  const W = 256, H = 64;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');
  g.fillStyle = '#707070';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#dcdcdc';
  for (let x = 0; x < W; x += 12) {
    g.fillRect(x, 4, 6, 22);
    g.fillRect(x + 5, 38, 6, 22);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Industrial petrochemical platform floor with subtle grating & hazard borders
 */
export function createRefineryFloorTexture() {
  const S = 512;
  const rand = seededRand(1234);
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  g.fillStyle = '#181e26';
  g.fillRect(0, 0, S, S);

  // Grating grid lines
  g.strokeStyle = '#252e3a';
  g.lineWidth = 2;
  for (let i = 0; i <= S; i += 32) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, S); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(S, i); g.stroke();
  }
  // Subtle concrete/steel wear speckles
  for (let i = 0; i < 900; i++) {
    const x = rand() * S, y = rand() * S;
    const v = 26 + Math.floor(rand() * 24);
    g.fillStyle = `rgba(${v}, ${v + 4}, ${v + 8}, 0.25)`;
    g.fillRect(x, y, 4, 4);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
