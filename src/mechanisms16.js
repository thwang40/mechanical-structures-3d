import * as THREE from "three";
import { Kit, cyl, box, rbox, sm, clamp, TAU, helix, tube } from "./mechanisms.js";
import {
  DLP_T, DLP_STEPS, dlpProjectorState, makeDlpProjectorHud,
  LCD_T, LCD_STEPS, lcdProjectorState, makeLcdProjectorHud,
} from "./medviz.js";

function mkLabel16(parent, text, color, x, y, z, w = 0.25) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 96; const g = c.getContext("2d");
  g.fillStyle = "rgba(10,16,28,0.84)"; g.strokeStyle = color; g.lineWidth = 6;
  g.beginPath(); g.roundRect(4, 4, 248, 88, 22); g.fill(); g.stroke();
  g.fillStyle = color; let fs = 40; g.font = "bold 40px system-ui, sans-serif";
  while (g.measureText(text).width > 226 && fs > 18) { fs -= 2; g.font = "bold " + fs + "px system-ui, sans-serif"; }
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 128, 50);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, depthTest: false }));
  s.scale.set(w, w * 0.375, 1); s.position.set(x, y, z); s.renderOrder = 31; s.raycast = () => {};
  parent.add(s); return s;
}
const fadeLb16 = (arr, ph) => arr.forEach((l, i) => {
  if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18;
  else l.material.opacity = 0;
});

// ── v78 auto-sized, viewport-fitted step labels ──
const LABEL_CAM78 = { cam: null };
function mkLabel78(parent, text, color, x, y, z, w = 0.24) {
  const m = document.createElement("canvas").getContext("2d"); m.font = "bold 44px system-ui, sans-serif";
  const tw = m.measureText(text).width;
  const cw = Math.ceil(tw + 64), ch = 104;
  const c = document.createElement("canvas"); c.width = cw; c.height = ch; const g = c.getContext("2d");
  g.fillStyle = "rgba(10,16,28,0.84)"; g.strokeStyle = color; g.lineWidth = 6;
  g.beginPath(); g.roundRect(4, 4, cw - 8, ch - 8, 26); g.fill(); g.stroke();
  g.fillStyle = color; g.font = "bold 44px system-ui, sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, cw / 2, ch / 2 + 2);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, depthTest: false }));
  const ww = w * (cw / 256) * 0.92;
  s.scale.set(ww, ww * ch / cw, 1); s.position.set(x, y, z); s.renderOrder = 31; s.raycast = () => {};
  s.userData.aspect = cw / ch;
  s.onBeforeRender = (renderer, scene, cam) => { LABEL_CAM78.cam = cam; };
  parent.add(s); return s;
}
const _lv78 = new THREE.Vector3(), _lr78 = new THREE.Vector3(), _lu78 = new THREE.Vector3();
function fitLabels78(arr, ph) {
  const cam = LABEL_CAM78.cam;
  if (!cam || typeof window === "undefined") return;
  const W = window.innerWidth, H = window.innerHeight, mob = W <= 860;
  let x0 = 8, x1 = W - 8, y0 = 8, y1 = H - 8;
  if (mob) {
    const mb = document.getElementById("mechbar"), sb = document.getElementById("stepbar");
    if (mb) { const r = mb.getBoundingClientRect(); if (r.height > 0 && r.bottom > 0 && r.bottom < H * 0.5) y0 = r.bottom + 6; }
    if (sb) { const r = sb.getBoundingClientRect(); if (r.height > 0 && r.top > H * 0.4) y1 = r.top - 6; }
  }
  for (const sel of [".topbar", "#mechbar"]) {
    const el = document.querySelector(sel); if (!el) continue;
    const r = el.getBoundingClientRect();
    if (r.height > 0 && r.bottom > 0 && r.bottom < H * 0.45 && r.width > W * 0.3) y0 = Math.max(y0, r.bottom + 6);
  }
  if (!mob) {
    for (const sel of ["#sidebar", "#info"]) {
      const el = document.querySelector(sel); if (!el) continue;
      const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
      if (r.width < 20 || r.height < 20 || cs.display === "none" || cs.visibility === "hidden" || +cs.opacity === 0) continue;
      if (r.left < W * 0.3 && r.right < W * 0.5) x0 = Math.max(x0, r.right + 8);
      if (r.right > W * 0.7 && r.left > W * 0.5) x1 = Math.min(x1, r.left - 8);
    }
    const sb = document.getElementById("stepbar");
    if (sb) { const r = sb.getBoundingClientRect(); if (r.height > 0 && r.top > H * 0.4) y1 = Math.min(y1, r.top - 6); }
  }
  cam.updateMatrixWorld();
  const e = cam.matrixWorld.elements;
  _lr78.set(e[0], e[1], e[2]).normalize(); _lu78.set(e[4], e[5], e[6]).normalize();
  const tanH = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2);
  arr.forEach((l, i) => {
    if (!l.userData.base) l.userData.base = l.position.clone();
    l.position.copy(l.userData.base);
    if (i !== ph) return;
    l.updateWorldMatrix(true, false);
    l.getWorldPosition(_lv78);
    const dist = cam.position.distanceTo(_lv78);
    const wpp = (2 * dist * tanH) / H;
    const aspect = l.userData.aspect || 2.6;
    if (!l.userData.baseScale) l.userData.baseScale = l.scale.clone();
    l.scale.copy(l.userData.baseScale);
    let sw = l.scale.x;
    if (mob) { const want = Math.min(230, (x1 - x0) * 0.62) * wpp; if (sw < want) { const k = want / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; } }
    const maxW = (x1 - x0 - 6) * wpp; if (sw > maxW) { const k = maxW / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; }
    const hw = sw / 2, hh = sw / aspect / 2;
    const p = _lv78.clone().project(cam);
    const sx = (p.x + 1) / 2 * W, sy = (1 - p.y) / 2 * H;
    let dx = 0, dy = 0;
    if (sx - hw / wpp < x0) dx = x0 - (sx - hw / wpp);
    if (sx + hw / wpp > x1) dx = x1 - (sx + hw / wpp);
    if (sy - hh / wpp < y0) dy = (sy - hh / wpp) - y0;
    if (sy + hh / wpp > y1) dy = (sy + hh / wpp) - y1;
    if (dx || dy) {
      const wp = l.parent;
      const a = _lr78.clone().multiplyScalar(dx * wpp).addScaledVector(_lu78, dy * wpp);
      if (wp) { wp.updateWorldMatrix(true, false); const q = wp.getWorldQuaternion(new THREE.Quaternion()).invert(); a.applyQuaternion(q); const sc = wp.getWorldScale(new THREE.Vector3()); a.divide(sc); }
      l.position.add(a);
    }
  });

}


function glowMat(c, o = 0.45) {
  return new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
}
function glow(parent, geo, c, o) {
  const m = new THREE.Mesh(geo, glowMat(c, o));
  m.renderOrder = 30; m.raycast = () => {}; parent.add(m); return m;
}
function setEm(mat, color, k) {
  if (!mat || !mat.emissive || mat.userData.hl) return;
  mat.emissive.setRGB(color[0], color[1], color[2]);
  mat.emissiveIntensity = k;
}
function own(K, id, mesh, parent) {
  mesh.userData.part = id;
  if (!K.parts[id]) K.group(id);
  (parent || K.group(id)).add(mesh);
  K.parts[id].meshes.push(mesh);
  return mesh;
}

function makeScreenTex(mode) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 160;
  const g = c.getContext("2d");
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const draw = (rOn, gOn, bOn, bright) => {
    g.fillStyle = "#0b1120"; g.fillRect(0, 0, 256, 160);
    g.globalAlpha = clamp(bright, 0.08, 1);
    // Vivid test-pattern graphic: sky gradient, sun, green hills, color bars
    const skyR = rOn ? 45 : 8, skyG = gOn ? 110 : 12, skyB = bOn ? 215 : 20;
    g.fillStyle = `rgb(${skyR},${skyG},${skyB})`; g.fillRect(10, 10, 236, 95);
    // Sun (R+G = yellow)
    g.fillStyle = `rgb(${rOn ? 255 : 20},${gOn ? 215 : 20},${bOn ? 70 : 15})`;
    g.beginPath(); g.arc(196, 44, 20, 0, TAU); g.fill();
    // Hills (green)
    g.fillStyle = `rgb(${rOn ? 38 : 10},${gOn ? 195 : 20},${bOn ? 92 : 18})`;
    g.beginPath(); g.moveTo(10, 105); g.quadraticCurveTo(80, 56, 155, 105); g.lineTo(246, 105); g.lineTo(246, 118); g.lineTo(10, 118); g.fill();
    // Red accent roof/house
    g.fillStyle = `rgb(${rOn ? 242 : 20},${gOn ? 68 : 16},${bOn ? 68 : 16})`;
    g.fillRect(54, 72, 34, 26);
    // Bottom RGBW reference bars
    const bars = [
      [rOn ? 239 : 25, 25, 25],
      [25, gOn ? 210 : 25, 25],
      [25, 25, bOn ? 245 : 25],
      [rOn ? 245 : 25, gOn ? 245 : 25, bOn ? 245 : 25],
    ];
    bars.forEach(([r, gr, b], i) => {
      g.fillStyle = `rgb(${r},${gr},${b})`;
      g.fillRect(10 + i * 59, 122, 56, 26);
    });
    g.globalAlpha = 1;
    g.fillStyle = "rgba(255,255,255,0.92)"; g.font = "bold 15px system-ui, sans-serif";
    g.fillText(mode === "dlp" ? "DLP · RGB" : "3LCD · FULL RGB", 16, 28);
    tex.needsUpdate = true;
  };
  draw(true, true, true, 0.95);
  return { tex, draw };
}

// =========================================================================
// #72 DLP Digital Projector (buildDlpProjector)
// =========================================================================
export function buildDlpProjector() {
  const K = new Kit();

  // 1. Cutaway Chassis & Cooling Vents
  const chG = K.group("chassis");
  K.add("chassis", rbox(0.52, 0.018, 0.34, 0.006), "dark", chG).position.set(-0.01, 0.018, -0.01);
  K.add("chassis", box(0.51, 0.19, 0.012), "white", chG).position.set(-0.01, 0.122, -0.174);
  K.add("chassis", box(0.012, 0.19, 0.33), "white", chG).position.set(-0.264, 0.122, -0.01);
  // Cooling louver slats on left side
  for (let i = 0; i < 6; i++) {
    K.add("chassis", box(0.016, 0.008, 0.14), "dark", chG).position.set(-0.268, 0.065 + i * 0.02, 0.02);
  }
  // Translucent cutaway top & front acrylic housing
  const topGlass = K.add("chassis", rbox(0.52, 0.012, 0.34, 0.005), "clearPlastic", chG);
  topGlass.position.set(-0.01, 0.222, -0.01); topGlass.material.opacity = 0.18;
  const frontGlass = K.add("chassis", box(0.32, 0.18, 0.008), "clearPlastic", chG);
  frontGlass.position.set(-0.10, 0.122, 0.156); frontGlass.material.opacity = 0.16;
  // Status LEDs on top rear bezel
  const ledPwr = K.add("chassis", cyl(0.006, 0.008, 12), "blue", chG, "lp"); ledPwr.position.set(-0.20, 0.228, -0.13);
  const ledLamp = K.add("chassis", cyl(0.006, 0.008, 12), "orange", chG, "ll"); ledLamp.position.set(-0.175, 0.228, -0.13);
  K.housing.push(topGlass, frontGlass); K.housingIds.add("chassis");

  // 2. High-Intensity UHP Arc Lamp & Parabolic Reflector
  const lpG = K.group("lamp");
  // Parabolic reflector bowl pointing +X
  const paraPts = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14, r = 0.008 + t * 0.044, y = (r * r) * 26;
    paraPts.push(new THREE.Vector2(r, y));
  }
  const paraGeo = new THREE.LatheGeometry(paraPts, 28);
  paraGeo.rotateZ(-Math.PI / 2);
  const paraMat = K.mat("lamp", "steel", "pr"); paraMat.side = THREE.DoubleSide;
  const paraMesh = own(K, "lamp", new THREE.Mesh(paraGeo, paraMat), lpG);
  paraMesh.position.set(-0.23, 0.125, -0.06);
  // Ceramic lamp base & quartz arc burner
  K.add("lamp", cyl(0.014, 0.022, 16).rotateZ(Math.PI / 2), "white", lpG).position.set(-0.242, 0.125, -0.06);
  const arcCore = K.add("lamp", new THREE.SphereGeometry(0.011, 16, 12), "tungsten", lpG, "arc");
  arcCore.position.set(-0.202, 0.125, -0.06);
  const arcHalo = glow(lpG, new THREE.SphereGeometry(0.022, 16, 12), 0xfff3c4, 0.55);
  arcHalo.position.set(-0.202, 0.125, -0.06);

  // 3. Condenser Lens & Rectangular Glass Light Integrator Tunnel
  const ltG = K.group("lightTunnel");
  const condLens = K.add("lightTunnel", cyl(0.032, 0.010, 24).rotateZ(Math.PI / 2), "glass", ltG);
  condLens.position.set(-0.145, 0.125, -0.06);
  K.add("lightTunnel", new THREE.TorusGeometry(0.033, 0.004, 10, 24).rotateY(Math.PI / 2), "dark", ltG).position.set(-0.145, 0.125, -0.06);
  // Hollow rectangular glass homogenizer rod
  const tunnelRod = K.add("lightTunnel", box(0.088, 0.034, 0.044), "stemGlass", ltG, "rod");
  tunnelRod.position.set(-0.082, 0.125, -0.06);
  // Brass mounting brackets
  K.add("lightTunnel", box(0.012, 0.056, 0.056), "brass", ltG).position.set(-0.116, 0.125, -0.06);
  K.add("lightTunnel", box(0.012, 0.056, 0.056), "brass", ltG).position.set(-0.048, 0.125, -0.06);

  // 4. Spinning 6-Segment RGB Color Wheel & Motor
  const cwG = K.group("colorWheel");
  const wheelSpin = new THREE.Group();
  wheelSpin.position.set(0.008, 0.095, -0.06);
  cwG.add(wheelSpin);
  const segCols = [0xef4444, 0x22c55e, 0x3b82f6, 0xef4444, 0x22c55e, 0x3b82f6];
  for (let i = 0; i < 6; i++) {
    const segGeo = new THREE.CylinderGeometry(0.052, 0.052, 0.004, 12, 1, false, i * (TAU / 6), TAU / 6 - 0.02);
    segGeo.rotateZ(Math.PI / 2);
    const segMat = new THREE.MeshPhysicalMaterial({
      color: segCols[i], transparent: true, opacity: 0.72, roughness: 0.08,
      emissive: segCols[i], emissiveIntensity: 0.25, side: THREE.DoubleSide,
    });
    own(K, "colorWheel", new THREE.Mesh(segGeo, segMat), wheelSpin);
  }
  // Center hub & brushless motor housing
  K.add("colorWheel", cyl(0.014, 0.016, 18).rotateZ(Math.PI / 2), "steel", wheelSpin);
  K.add("colorWheel", cyl(0.018, 0.024, 18).rotateZ(Math.PI / 2), "dark", cwG).position.set(-0.012, 0.095, -0.06);
  K.add("colorWheel", box(0.028, 0.055, 0.022), "dark", cwG).position.set(-0.012, 0.055, -0.06);

  // 5. DMD Micromirror Chip (visible tilting 5x4 mirror grid)
  const dmdG = K.group("dmdChip");
  const dmdMount = new THREE.Group();
  dmdMount.position.set(0.118, 0.125, -0.06);
  dmdMount.rotation.y = -Math.PI / 4; // faces (-0.707, 0, +0.707): reflects +X into +Z!
  dmdG.add(dmdMount);
  K.add("dmdChip", rbox(0.084, 0.068, 0.012, 0.003), "black", dmdMount).position.set(0, 0, -0.008);
  K.add("dmdChip", box(0.066, 0.050, 0.004), "brass", dmdMount).position.set(0, 0, -0.001);
  // 5x4 array of individually tilting aluminum micromirrors!
  const mirrors = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 5; c++) {
      const m = K.add("dmdChip", box(0.010, 0.009, 0.002), "steel", dmdMount, "mm");
      m.position.set(-0.024 + c * 0.012, -0.0165 + r * 0.011, 0.003);
      m.userData.phase = (r * 5 + c) * 0.7;
      mirrors.push(m);
    }
  }
  // Rear copper heatsink fins behind DMD
  K.add("dmdChip", box(0.068, 0.054, 0.016), "copper", dmdMount).position.set(0, 0, -0.020);

  // 6. Optical Light Dump / Black Heat Sink (absorbs OFF-state rays)
  const ldG = K.group("lightDump");
  K.add("lightDump", rbox(0.048, 0.068, 0.068, 0.004), "black", ldG, "ld").position.set(0.215, 0.125, -0.025);
  for (let i = -3; i <= 3; i++) {
    K.add("lightDump", box(0.014, 0.066, 0.004), "dark", ldG).position.set(0.242, 0.125, -0.025 + i * 0.0095);
  }

  // 7. Multi-Element Projection Zoom Lens (pointing +Z)
  const plG = K.group("projLens");
  K.add("projLens", cyl(0.044, 0.055, 28).rotateX(Math.PI / 2), "black", plG).position.set(0.118, 0.125, 0.092);
  K.add("projLens", cyl(0.050, 0.036, 28).rotateX(Math.PI / 2), "knurl", plG).position.set(0.118, 0.125, 0.132);
  K.add("projLens", cyl(0.054, 0.028, 28).rotateX(Math.PI / 2), "dark", plG).position.set(0.118, 0.125, 0.162);
  // Front & rear coated blue-tinted glass optics
  const frontOptic = K.add("projLens", new THREE.SphereGeometry(0.044, 24, 16, 0, TAU, 0, Math.PI * 0.35).rotateX(Math.PI / 2), "glass", plG);
  frontOptic.position.set(0.118, 0.125, 0.145);
  const rearOptic = K.add("projLens", cyl(0.034, 0.010, 24).rotateX(Math.PI / 2), "stemGlass", plG);
  rearOptic.position.set(0.118, 0.125, 0.066);

  // 8. Cooling Blower Fan & Mini Projection Screen
  const psG = K.group("projScreen");
  // Mini cinema screen at z = 0.38
  K.add("projScreen", rbox(0.24, 0.155, 0.010, 0.004), "dark", psG).position.set(0.118, 0.135, 0.385);
  K.add("projScreen", cyl(0.007, 0.09, 12), "steel", psG).position.set(0.118, 0.045, 0.385);
  K.add("projScreen", cyl(0.052, 0.008, 20), "dark", psG).position.set(0.118, 0.004, 0.385);
  const scr = makeScreenTex("dlp");
  const scrMesh = own(K, "projScreen", new THREE.Mesh(
    new THREE.PlaneGeometry(0.222, 0.138),
    new THREE.MeshBasicMaterial({ map: scr.tex, side: THREE.DoubleSide })
  ), psG);
  scrMesh.position.set(0.118, 0.135, 0.379);
  scrMesh.rotation.y = Math.PI; // faces -Z toward projector lens, also visible from front-right via DoubleSide
  // Cooling blower fan inside front-left of chassis
  K.add("projScreen", cyl(0.042, 0.022, 22), "dark", psG).position.set(-0.18, 0.046, 0.075);
  const blowerG = new THREE.Group(); blowerG.position.set(-0.18, 0.058, 0.075); psG.add(blowerG);
  K.add("projScreen", cyl(0.012, 0.014, 14), "steel", blowerG);
  for (let i = 0; i < 8; i++) {
    const b = K.add("projScreen", box(0.030, 0.010, 0.004), "blue", blowerG);
    const a = (i / 8) * TAU; b.position.set(Math.cos(a) * 0.022, 0, Math.sin(a) * 0.022); b.rotation.y = -a + 0.45;
  }

  // ── v78 realistic details: chassis feet/screws/vents, lamp module housing & leads, integrator rod frame, color-wheel index sensor, TIR prism, DMD ceramic package pins & finned heatsink, lens focus/zoom rings & flange, blower scroll ──
  {
    for (const [x, z] of [[-0.23, -0.14], [0.21, -0.14], [-0.23, 0.12], [0.21, 0.12]]) K.add("chassis", cyl(0.014, 0.01, 16), "black", chG, "foot").position.set(x, 0.004, z);
    for (const [x, z] of [[-0.24, -0.15], [0.22, -0.15], [-0.24, 0.13], [0.22, 0.13]]) K.add("chassis", cyl(0.004, 0.003, 10), "steel", chG, "scr").position.set(x, 0.028, z);
    for (let i = 0; i < 8; i++) K.add("chassis", box(0.004, 0.05, 0.012), "dark", chG, "rv").position.set(-0.2 + i * 0.018, 0.124, -0.181);
    K.add("chassis", rbox(0.07, 0.006, 0.03, 0.002), "dark", chG, "keys").position.set(-0.05, 0.229, -0.13);
    for (let i = 0; i < 3; i++) K.add("chassis", cyl(0.005, 0.004, 12), "steel", chG, "btn").position.set(-0.075 + i * 0.024, 0.233, -0.13);
    // lamp module: sheet-metal lamp housing cage, ceramic socket & power leads
    for (const y of [0.07, 0.18]) K.add("lamp", box(0.07, 0.003, 0.11), "dark", lpG, "cage").position.set(-0.215, y, -0.06);
    K.add("lamp", box(0.003, 0.11, 0.11), "dark", lpG, "cage").position.set(-0.252, 0.125, -0.06);
    for (const z of [-0.112, -0.008]) K.add("lamp", box(0.07, 0.11, 0.003), "dark", lpG, "cage").position.set(-0.215, 0.125, z);
    for (const dy of [-0.008, 0.008]) K.add("lamp", tube([[-0.253, 0.125 + dy, -0.06], [-0.262, 0.10 + dy, -0.09], [-0.25, 0.05, -0.14]], 0.0018), "red", lpG);
    K.add("lamp", new THREE.TorusGeometry(0.052, 0.003, 8, 32).rotateY(Math.PI / 2), "steel", lpG, "rring").position.set(-0.178, 0.125, -0.06);
    // integrator rod: optical frame rails holding the glass rod, relay lens after the rod
    for (const y of [0.104, 0.146]) K.add("lightTunnel", box(0.07, 0.003, 0.05), "dark", ltG, "rail").position.set(-0.082, y, -0.06);
    K.add("lightTunnel", cyl(0.02, 0.006, 24).rotateZ(Math.PI / 2), "glass", ltG, "relay").position.set(-0.03, 0.125, -0.06);
    K.add("lightTunnel", new THREE.TorusGeometry(0.021, 0.0025, 8, 24).rotateY(Math.PI / 2), "dark", ltG, "rlr").position.set(-0.03, 0.125, -0.06);
    // color wheel: optical index sensor straddling the wheel rim, motor mount bracket screws
    K.add("colorWheel", rbox(0.012, 0.012, 0.022, 0.002), "black", cwG, "idx").position.set(0.008, 0.153, -0.06);
    K.add("colorWheel", box(0.008, 0.02, 0.006), "dark", cwG, "idxb").position.set(0.008, 0.166, -0.075);
    for (const dy of [-0.018, 0.018]) K.add("colorWheel", cyl(0.0025, 0.003, 8).rotateZ(Math.PI / 2), "steel", cwG, "ms").position.set(-0.027, 0.095 + dy, -0.06);
    // TIR / relay prism assembly between color wheel and DMD, on a precision mount
    const tirMat = new THREE.MeshPhysicalMaterial({ color: 0xdff3ff, roughness: 0.03, transparent: true, opacity: 0.42, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });
    const tirShape = new THREE.Shape(); tirShape.moveTo(-0.02, -0.018); tirShape.lineTo(0.022, -0.018); tirShape.lineTo(0.012, 0.02); tirShape.lineTo(-0.02, 0.02); tirShape.closePath();
    const tirGeo = new THREE.ExtrudeGeometry(tirShape, { depth: 0.036, bevelEnabled: false }); tirGeo.translate(0, 0, -0.018);
    own(K, "dmdChip", new THREE.Mesh(tirGeo, tirMat), dmdG).position.set(0.062, 0.125, -0.03);
    K.add("dmdChip", box(0.05, 0.004, 0.044), "dark", dmdG, "tirb").position.set(0.062, 0.101, -0.03);
    K.add("dmdChip", box(0.004, 0.024, 0.044), "dark", dmdG, "tirb").position.set(0.04, 0.112, -0.03);
    // DMD: ceramic substrate package with pin grid, socket, finned heatsink with retention clip
    K.add("dmdChip", rbox(0.092, 0.076, 0.004, 0.002), "white", dmdMount, "cer").position.set(0, 0, -0.015);
    for (let i = 0; i < 9; i++) for (const sy of [-1, 1]) K.add("dmdChip", box(0.002, 0.006, 0.006), "brass", dmdMount, "pin").position.set(-0.04 + i * 0.01, sy * 0.037, -0.015);
    for (let i = -3; i <= 3; i++) K.add("dmdChip", box(0.004, 0.054, 0.018), "copper", dmdMount, "fin").position.set(i * 0.0095, 0, -0.036);
    K.add("dmdChip", box(0.07, 0.004, 0.004), "steel", dmdMount, "clip").position.set(0, 0.03, -0.03);
    const dmdSock = K.add("dmdChip", box(0.096, 0.08, 0.003), "dark", dmdG, "sock");
    dmdSock.position.set(0.118 + 0.028, 0.125, -0.06 - 0.028); dmdSock.rotation.y = -Math.PI / 4;
    // projection lens: mounting flange with screws, separate knurled focus & zoom rings, internal glass elements
    K.add("projLens", cyl(0.052, 0.006, 28).rotateX(Math.PI / 2), "dark", plG, "fl").position.set(0.118, 0.125, 0.066);
    for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.78; K.add("projLens", cyl(0.003, 0.004, 8).rotateX(Math.PI / 2), "steel", plG, "fs").position.set(0.118 + Math.cos(a) * 0.048, 0.125 + Math.sin(a) * 0.048, 0.069); }
    K.add("projLens", cyl(0.049, 0.014, 28).rotateX(Math.PI / 2), "knurl", plG, "focus").position.set(0.118, 0.125, 0.112);
    K.add("projLens", cyl(0.03, 0.005, 24).rotateX(Math.PI / 2), "glass", plG, "el").position.set(0.118, 0.125, 0.112);
    // blower: scroll housing wall around the fan
    K.add("projScreen", new THREE.TorusGeometry(0.046, 0.003, 6, 32, Math.PI * 1.6), "dark", psG, "scroll").position.set(-0.18, 0.058, 0.075);
    K.add("projScreen", box(0.03, 0.003, 0.03), "dark", psG, "duct").position.set(-0.215, 0.058, 0.1);
  }
  // Animated glowing light beams
  const beam1 = glow(K.root, cyl(0.022, 0.065, 16).rotateZ(Math.PI / 2), 0xfff8e1, 0.32);
  beam1.position.set(-0.172, 0.125, -0.06);
  const beam2 = glow(K.root, box(0.095, 0.026, 0.034), 0xffffff, 0.30);
  beam2.position.set(-0.082, 0.125, -0.06);
  const beam3 = glow(K.root, cyl(0.018, 0.105, 16).rotateZ(Math.PI / 2), 0xef4444, 0.38);
  beam3.position.set(0.062, 0.125, -0.06);
  const beamDump = glow(K.root, cyl(0.010, 0.095, 12).rotateZ(Math.PI / 2), 0xef4444, 0.22);
  beamDump.position.set(0.165, 0.125, -0.045); beamDump.rotation.y = -0.35;
  const beamLens = glow(K.root, cyl(0.018, 0.14, 16).rotateX(Math.PI / 2), 0xef4444, 0.36);
  beamLens.position.set(0.118, 0.125, 0.018);
  const beamCone = glow(K.root, new THREE.CylinderGeometry(0.036, 0.092, 0.21, 20, 1, true).rotateX(Math.PI / 2), 0xffffff, 0.26);
  beamCone.position.set(0.118, 0.125, 0.275);

  // Photon flow particles
  const st = { lamp: 0, wheel: 0, dmdOn: 0, dmdOff: 0, proj: 0, rgbHex: 0xef4444 };
  const rgbColor = new THREE.Color();
  K.flow({ pts: [[-0.20, 0.125, -0.06], [-0.14, 0.125, -0.06], [-0.04, 0.125, -0.06], [0.008, 0.125, -0.06]], c0: 0xfff8dc, c1: 0xffffff, n: 12, speed: 0.30, size: 0.010, active: () => st.lamp });
  K.flow({ pts: [[0.012, 0.125, -0.06], [0.065, 0.125, -0.06], [0.116, 0.125, -0.06]], c0: 0xef4444, n: 8, speed: 0.28, size: 0.010, active: () => st.wheel, colorAt: (_u, c) => c.setHex(st.rgbHex) });
  K.flow({ pts: [[0.118, 0.125, -0.055], [0.165, 0.125, -0.042], [0.205, 0.125, -0.025]], c0: 0xef4444, n: 6, speed: 0.24, size: 0.008, active: () => st.dmdOff, colorAt: (_u, c) => c.setHex(st.rgbHex) });
  K.flow({ pts: [[0.118, 0.125, -0.055], [0.118, 0.125, 0.08], [0.118, 0.125, 0.19], [0.118, 0.125, 0.37]], c0: 0xffffff, n: 14, speed: 0.36, size: 0.011, active: () => st.proj, colorAt: (_u, c) => c.setHex(st.rgbHex) });

  // Zero-linger 3D step labels
  const lb = [
    mkLabel78(K.root, "PARABOLIC ARC LAMP", "#fbbf24", -0.20, 0.255, -0.06, 0.24),
    mkLabel78(K.root, "LIGHT TUNNEL ROD", "#e2e8f0", -0.08, 0.255, -0.06, 0.23),
    mkLabel78(K.root, "RGB COLOR WHEEL", "#f43f5e", 0.01, 0.255, -0.06, 0.23),
    mkLabel78(K.root, "DMD ±12° MIRRORS", "#38bdf8", 0.12, 0.255, -0.06, 0.24),
    mkLabel78(K.root, "ZOOM PROJ LENS", "#60a5fa", 0.12, 0.255, 0.13, 0.23),
    mkLabel78(K.root, "EYE BLENDS FULL RGB", "#3ae07a", 0.12, 0.265, 0.36, 0.25),
  ];

  const hud = makeDlpProjectorHud();
  const CAMS = [
    [[-0.17, 0.13, -0.05], 0.56, [-0.55, 0.42, 1.25]],
    [[-0.08, 0.13, -0.05], 0.52, [-0.15, 0.45, 1.25]],
    [[0.01, 0.12, -0.05], 0.52, [0.35, 0.42, 1.25]],
    [[0.13, 0.13, -0.04], 0.48, [0.65, 0.38, 1.15]],
    [[0.12, 0.13, 0.12], 0.56, [0.75, 0.36, 1.15]],
    [[0.04, 0.13, 0.14], 0.82, [0.85, 0.46, 1.15]],
  ];

  const rgbHexList = [0xef4444, 0x22c55e, 0x3b82f6];
  let lastDrawKey = "";

  return {
    K, closeup: "dmdChip", closeDir: [0.65, 0.42, 1.15], steps: DLP_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      chassis: [0, 0.16, -0.14], lamp: [-0.14, 0.04, -0.06], lightTunnel: [-0.06, 0.08, -0.04],
      colorWheel: [0.0, -0.08, -0.04], dmdChip: [0.08, 0.08, -0.08], lightDump: [0.16, 0.02, -0.02],
      projLens: [0.04, 0.02, 0.12], projScreen: [0.04, 0.0, 0.18],
    },
    animate(t) {
      const p = t % DLP_T, S = dlpProjectorState(p), ph = S.ph;
      const curHex = ph >= 5 ? 0xf8fafc : rgbHexList[S.rgbIdx];
      st.rgbHex = curHex;
      st.lamp = 1;
      st.wheel = ph >= 2 ? 1 : 0;
      st.dmdOn = ph >= 3 ? 1 : 0;
      st.dmdOff = ph === 3 ? 0.85 : 0;
      st.proj = ph >= 4 ? 1 : ph === 3 ? 0.55 : 0;

      // Lamp arc glow
      setEm(K.mat("lamp", "tungsten", "arc"), [1.0, 0.92, 0.72], 1.6 * S.lampOn);
      arcHalo.material.opacity = 0.35 + 0.30 * S.lampOn;
      setEm(K.mat("chassis", "blue", "lp"), [0.2, 0.75, 1.0], 0.9);
      setEm(K.mat("chassis", "orange", "ll"), [1.0, 0.65, 0.1], 0.9 * S.lampOn);

      // Spin color wheel smoothly
      wheelSpin.rotation.x = S.wheelAngle;
      blowerG.rotation.y += 0.24;

      // Tilt DMD micromirrors between +12° (ON -> lens) and -12° (OFF -> light dump)
      for (let i = 0; i < mirrors.length; i++) {
        const m = mirrors[i];
        const wave = Math.sin(t * 7.5 + m.userData.phase);
        const on = ph >= 3 ? (wave > (1 - 2 * S.duty) ? 1 : -1) : 0;
        m.rotation.y = on * 0.21; // ±12°
      }
      setEm(K.mat("lightDump", "black", "ld"), [0.85, 0.22, 0.12], ph === 3 ? 0.45 : 0.04);

      // Update beam colors & opacities
      beam1.material.opacity = 0.22 + 0.20 * S.lampOn;
      beam2.material.opacity = ph >= 1 ? 0.34 : 0.10;
      beam3.material.color.setHex(rgbHexList[S.rgbIdx]);
      beam3.material.opacity = ph >= 2 ? 0.38 : 0.06;
      beamDump.material.color.setHex(rgbHexList[S.rgbIdx]);
      beamDump.material.opacity = ph === 3 ? 0.26 * (1.1 - S.duty * 0.6) : 0.0;
      beamLens.material.color.setHex(curHex);
      beamLens.material.opacity = ph >= 3 ? 0.34 : 0.04;
      beamCone.material.color.setHex(curHex);
      beamCone.material.opacity = ph >= 4 ? (ph === 5 ? 0.30 : 0.22) : 0.03;

      // Update mini screen image: sequential R/G/B flash in Step 3–5, blended full-color in Step 6!
      const key = ph >= 5 ? "full" : ph >= 3 ? "s" + S.rgbIdx : "dim";
      if (key !== lastDrawKey) {
        lastDrawKey = key;
        if (key === "full") scr.draw(true, true, true, 1.0);
        else if (key === "s0") scr.draw(true, false, false, 0.92);
        else if (key === "s1") scr.draw(false, true, false, 0.92);
        else if (key === "s2") scr.draw(false, false, true, 0.92);
        else scr.draw(true, true, true, 0.18);
      }

      fadeLb16(lb, ph); fitLabels78(lb, ph);
      hud.draw(p);
    },
  };
}

// =========================================================================
// #73 3LCD Prism Projector (buildLcdProjector)
// =========================================================================
export function buildLcdProjector() {
  const K = new Kit();

  // 1. Cutaway Chassis & Air Intake Filter
  const chG = K.group("chassis");
  K.add("chassis", rbox(0.54, 0.018, 0.36, 0.006), "dark", chG).position.set(-0.01, 0.018, -0.02);
  K.add("chassis", box(0.53, 0.19, 0.012), "white", chG).position.set(-0.01, 0.122, -0.194);
  K.add("chassis", box(0.012, 0.19, 0.35), "white", chG).position.set(-0.274, 0.122, -0.02);
  // Removable pleated intake filter mesh on left rear
  K.add("chassis", box(0.016, 0.11, 0.12), "blue", chG).position.set(-0.278, 0.11, -0.09);
  const topGlass = K.add("chassis", rbox(0.54, 0.012, 0.36, 0.005), "clearPlastic", chG);
  topGlass.position.set(-0.01, 0.222, -0.02); topGlass.material.opacity = 0.16;
  const frontGlass = K.add("chassis", box(0.26, 0.18, 0.008), "clearPlastic", chG);
  frontGlass.position.set(-0.14, 0.122, 0.156); frontGlass.material.opacity = 0.15;
  K.housing.push(topGlass, frontGlass); K.housingIds.add("chassis");

  // 2. White Lamp & Fly-Eye Uniform Illumination Lens
  const lpG = K.group("lamp");
  const paraPts = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14, r = 0.008 + t * 0.042, y = (r * r) * 26;
    paraPts.push(new THREE.Vector2(r, y));
  }
  const paraGeo = new THREE.LatheGeometry(paraPts, 28); paraGeo.rotateZ(-Math.PI / 2);
  const paraMat = K.mat("lamp", "steel", "pr"); paraMat.side = THREE.DoubleSide;
  const paraMesh = own(K, "lamp", new THREE.Mesh(paraGeo, paraMat), lpG);
  paraMesh.position.set(-0.245, 0.125, -0.10);
  const arcCore = K.add("lamp", new THREE.SphereGeometry(0.011, 16, 12), "tungsten", lpG, "arc");
  arcCore.position.set(-0.218, 0.125, -0.10);
  const arcHalo = glow(lpG, new THREE.SphereGeometry(0.022, 16, 12), 0xfff8dc, 0.55);
  arcHalo.position.set(-0.218, 0.125, -0.10);
  // Dual Fly-Eye lenslet array plates
  for (const fx of [-0.168, -0.142]) {
    K.add("lamp", box(0.007, 0.056, 0.056), "glass", lpG).position.set(fx, 0.125, -0.10);
    K.add("lamp", box(0.009, 0.062, 0.006), "brass", lpG).position.set(fx, 0.125, -0.071);
    K.add("lamp", box(0.009, 0.062, 0.006), "brass", lpG).position.set(fx, 0.125, -0.129);
  }

  // 3. Two Tilted Dichroic Beam-Splitting Mirrors (DM1: reflects Red; DM2: reflects Green, passes Blue)
  const dmG = K.group("dichroicMirrors");
  const makeMirror = (partId, parent, x, z, rotY, col, tag) => {
    const g = new THREE.Group(); g.position.set(x, 0.125, z); g.rotation.y = rotY; parent.add(g);
    const mat = new THREE.MeshPhysicalMaterial({
      color: col, transparent: true, opacity: 0.58, roughness: 0.05, metalness: 0.2,
      emissive: col, emissiveIntensity: 0.18, side: THREE.DoubleSide,
    });
    own(K, partId, new THREE.Mesh(box(0.062, 0.060, 0.005), mat), g);
    K.add(partId, box(0.066, 0.007, 0.010), "dark", g).position.set(0, -0.032, 0);
    K.add(partId, box(0.066, 0.007, 0.010), "dark", g).position.set(0, 0.032, 0);
    return mat;
  };
  // Incoming beam +X; +45° Y mirror reflects +X -> +Z
  const dm1Mat = makeMirror("dichroicMirrors", dmG, -0.08, -0.10, -Math.PI / 4, 0xf43f5e, "dm1");
  const dm2Mat = makeMirror("dichroicMirrors", dmG, 0.05, -0.10, -Math.PI / 4, 0x22c55e, "dm2");

  // 4. Relay Steering Mirrors (M1 steers Red +X; M2 & M3 steer Blue -X)
  const rmG = K.group("relayMirrors");
  const makeSilverMirror = (x, z, rotY) => {
    const g = new THREE.Group(); g.position.set(x, 0.125, z); g.rotation.y = rotY; rmG.add(g);
    K.add("relayMirrors", box(0.060, 0.058, 0.006), "steel", g);
    K.add("relayMirrors", box(0.064, 0.062, 0.004), "dark", g).position.set(0, 0, -0.005);
  };
  makeSilverMirror(-0.08, 0.04, -Math.PI / 4); // reflects +Z red -> +X
  makeSilverMirror(0.18, -0.10, -Math.PI / 4); // reflects +X blue -> +Z
  makeSilverMirror(0.18, 0.04, Math.PI / 4);   // reflects +Z blue -> -X
  // Relay condenser lenses along the longer Blue optical leg
  K.add("relayMirrors", cyl(0.022, 0.008, 20).rotateZ(Math.PI / 2), "glass", rmG).position.set(0.115, 0.125, -0.10);
  K.add("relayMirrors", cyl(0.022, 0.008, 20).rotateX(Math.PI / 2), "glass", rmG).position.set(0.18, 0.125, -0.03);

  // 5. Three Separate Transmissive R / G / B LCD Panels
  const lcdG = K.group("lcdPanels");
  const makeLcdPanel = (x, z, rotY, frameKey, tintHex) => {
    const g = new THREE.Group(); g.position.set(x, 0.125, z); g.rotation.y = rotY; lcdG.add(g);
    K.add("lcdPanels", box(0.008, 0.058, 0.058), frameKey, g);
    const cellMat = new THREE.MeshPhysicalMaterial({
      color: tintHex, transparent: true, opacity: 0.65, roughness: 0.12,
      emissive: tintHex, emissiveIntensity: 0.35, side: THREE.DoubleSide,
    });
    own(K, "lcdPanels", new THREE.Mesh(box(0.010, 0.044, 0.044), cellMat), g);
    // Orange flexible PCB ribbon going upward
    K.add("lcdPanels", box(0.003, 0.036, 0.024), "orange", g).position.set(0, 0.044, 0);
    return cellMat;
  };
  const lcdRMat = makeLcdPanel(-0.005, 0.04, 0, "red", 0xef4444);
  const lcdGMat = makeLcdPanel(0.05, -0.015, Math.PI / 2, "dark", 0x22c55e);
  const lcdBMat = makeLcdPanel(0.105, 0.04, 0, "blue", 0x3b82f6);

  // 6. Central X-Cube Dichroic Combining Prism
  const xcG = K.group("xCubePrism");
  const cubeMesh = K.add("xCubePrism", box(0.074, 0.068, 0.074), "stemGlass", xcG, "xc");
  cubeMesh.position.set(0.05, 0.125, 0.04);
  // Two crossed diagonal dichroic internal X-planes
  const xPlane1Mat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false });
  const xPlane1 = own(K, "xCubePrism", new THREE.Mesh(new THREE.PlaneGeometry(0.098, 0.064), xPlane1Mat), xcG);
  xPlane1.position.set(0.05, 0.125, 0.04); xPlane1.rotation.y = Math.PI / 4;
  const xPlane2Mat = new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false });
  const xPlane2 = own(K, "xCubePrism", new THREE.Mesh(new THREE.PlaneGeometry(0.098, 0.064), xPlane2Mat), xcG);
  xPlane2.position.set(0.05, 0.125, 0.04); xPlane2.rotation.y = -Math.PI / 4;
  // Base pedestal for X-cube
  K.add("xCubePrism", box(0.082, 0.014, 0.082), "brass", xcG).position.set(0.05, 0.084, 0.04);

  // 7. Multi-Element Projection Lens (pointing +Z from X-Cube)
  const plG = K.group("projLens");
  K.add("projLens", cyl(0.042, 0.048, 28).rotateX(Math.PI / 2), "black", plG).position.set(0.05, 0.125, 0.118);
  K.add("projLens", cyl(0.048, 0.032, 28).rotateX(Math.PI / 2), "knurl", plG).position.set(0.05, 0.125, 0.154);
  K.add("projLens", cyl(0.052, 0.024, 28).rotateX(Math.PI / 2), "dark", plG).position.set(0.05, 0.125, 0.180);
  const frontOptic = K.add("projLens", new THREE.SphereGeometry(0.042, 24, 16, 0, TAU, 0, Math.PI * 0.35).rotateX(Math.PI / 2), "glass", plG);
  frontOptic.position.set(0.05, 0.125, 0.164);

  // 8. Exhaust Cooling Fan & Mini Projection Screen
  const psG = K.group("projScreen");
  K.add("projScreen", rbox(0.24, 0.155, 0.010, 0.004), "dark", psG).position.set(0.05, 0.135, 0.395);
  K.add("projScreen", cyl(0.007, 0.09, 12), "steel", psG).position.set(0.05, 0.045, 0.395);
  K.add("projScreen", cyl(0.052, 0.008, 20), "dark", psG).position.set(0.05, 0.004, 0.395);
  const scr = makeScreenTex("3lcd");
  const scrMesh = own(K, "projScreen", new THREE.Mesh(
    new THREE.PlaneGeometry(0.222, 0.138),
    new THREE.MeshBasicMaterial({ map: scr.tex, side: THREE.DoubleSide })
  ), psG);
  scrMesh.position.set(0.05, 0.135, 0.389);
  scrMesh.rotation.y = Math.PI;
  // Exhaust fan front-left
  K.add("projScreen", cyl(0.040, 0.022, 22), "dark", psG).position.set(-0.20, 0.046, 0.07);
  const fanG = new THREE.Group(); fanG.position.set(-0.20, 0.058, 0.07); psG.add(fanG);
  K.add("projScreen", cyl(0.012, 0.014, 14), "steel", fanG);
  for (let i = 0; i < 7; i++) {
    const b = K.add("projScreen", box(0.028, 0.010, 0.004), "orange", fanG);
    const a = (i / 7) * TAU; b.position.set(Math.cos(a) * 0.021, 0, Math.sin(a) * 0.021); b.rotation.y = -a + 0.45;
  }

  // ── v78 realistic details: chassis feet/vents/filter frame, lamp housing, fly-eye lenslets, dichroic & relay mirror adjustment brackets, LCD polarizer frames & flex connectors, X-cube optical baseplate, lens rings, fan guard ──
  {
    for (const [x, z] of [[-0.24, -0.16], [0.22, -0.16], [-0.24, 0.12], [0.22, 0.12]]) K.add("chassis", cyl(0.014, 0.01, 16), "black", chG, "foot").position.set(x, 0.004, z);
    for (let i = 0; i < 8; i++) K.add("chassis", box(0.004, 0.05, 0.012), "dark", chG, "rv").position.set(-0.2 + i * 0.018, 0.124, -0.201);
    for (const y of [0.052, 0.168]) K.add("chassis", box(0.018, 0.004, 0.126), "dark", chG, "ff").position.set(-0.28, y, -0.09);
    for (let i = 0; i < 7; i++) K.add("chassis", box(0.003, 0.104, 0.003), "dark", chG, "fm").position.set(-0.287, 0.11, -0.144 + i * 0.018);
    // lamp: housing cage and reflector rim, ceramic base
    for (const y of [0.072, 0.178]) K.add("lamp", box(0.06, 0.003, 0.1), "dark", lpG, "cage").position.set(-0.225, y, -0.10);
    K.add("lamp", box(0.003, 0.106, 0.1), "dark", lpG, "cage").position.set(-0.262, 0.125, -0.10);
    K.add("lamp", cyl(0.013, 0.02, 16).rotateZ(Math.PI / 2), "white", lpG, "base").position.set(-0.256, 0.125, -0.10);
    K.add("lamp", new THREE.TorusGeometry(0.05, 0.003, 8, 32).rotateY(Math.PI / 2), "steel", lpG, "rring").position.set(-0.193, 0.125, -0.10);
    // fly-eye: lenslet grid bumps on both integrator plates
    for (const fx of [-0.1635, -0.1375]) for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) K.add("lamp", box(0.002, 0.011, 0.011), "glass", lpG, "let").position.set(fx, 0.125 - 0.021 + r * 0.014, -0.10 - 0.021 + c * 0.014);
    // dichroic mirrors: precision adjustment brackets with springs & screws, floor posts
    for (const [x, z] of [[-0.08, -0.10], [0.05, -0.10]]) {
      K.add("dichroicMirrors", box(0.012, 0.07, 0.012), "dark", dmG, "post").position.set(x - 0.012, 0.062, z - 0.012);
      K.add("dichroicMirrors", box(0.03, 0.004, 0.03), "steel", dmG, "base").position.set(x - 0.012, 0.029, z - 0.012);
      K.add("dichroicMirrors", helix(0.003, 0.012, 4, 0.0006).rotateX(Math.PI / 2), "steel", dmG, "spr").position.set(x + 0.02, 0.15, z - 0.016);
      K.add("dichroicMirrors", cyl(0.0025, 0.01, 8).rotateX(Math.PI / 2), "brass", dmG, "adj").position.set(x + 0.024, 0.10, z - 0.016);
    }
    // relay mirrors: mounting brackets down to the optical baseplate
    for (const [x, z] of [[-0.08, 0.04], [0.18, -0.10], [0.18, 0.04]]) {
      K.add("relayMirrors", box(0.01, 0.066, 0.01), "dark", rmG, "post").position.set(x + 0.012, 0.06, z - 0.012);
      K.add("relayMirrors", box(0.026, 0.004, 0.026), "steel", rmG, "base").position.set(x + 0.012, 0.029, z - 0.012);
    }
    for (const [x, z, ry] of [[0.115, -0.10, 0], [0.18, -0.03, 1]]) { const rg = K.add("relayMirrors", new THREE.TorusGeometry(0.023, 0.0025, 8, 24), "dark", rmG, "lr"); rg.position.set(x, 0.125, z); if (!ry) rg.rotation.y = Math.PI / 2; }
    // LCD panels: polarizer frames front & rear, flex ribbon connector plugs
    for (const [x, z, ry] of [[-0.005, 0.04, 0], [0.05, -0.015, Math.PI / 2], [0.105, 0.04, 0]]) {
      const g = new THREE.Group(); g.position.set(x, 0.125, z); g.rotation.y = ry; lcdG.add(g);
      for (const dx of [-0.0075, 0.0075]) { K.add("lcdPanels", box(0.002, 0.052, 0.004), "steel", g, "pol").position.set(dx, 0, 0.027); K.add("lcdPanels", box(0.002, 0.052, 0.004), "steel", g, "pol").position.set(dx, 0, -0.027); K.add("lcdPanels", box(0.002, 0.004, 0.058), "steel", g, "pol").position.set(dx, 0.027, 0); K.add("lcdPanels", box(0.002, 0.004, 0.058), "steel", g, "pol").position.set(dx, -0.027, 0); }
      K.add("lcdPanels", box(0.006, 0.008, 0.028), "white", g, "fpc").position.set(0, 0.064, 0);
    }
    // X-cube: optical baseplate with locating pins and clamp
    K.add("xCubePrism", box(0.2, 0.004, 0.16), "dark", xcG, "obp").position.set(0.04, 0.028, -0.02);
    for (const [x, z] of [[0.012, 0.078], [0.088, 0.078], [0.012, 0.002], [0.088, 0.002]]) K.add("xCubePrism", cyl(0.0025, 0.008, 8), "steel", xcG, "pin").position.set(x, 0.079, z);
    K.add("xCubePrism", box(0.084, 0.003, 0.01), "steel", xcG, "clamp").position.set(0.05, 0.161, 0.04);
    // projection lens: focus ring, flange, rear element
    K.add("projLens", cyl(0.047, 0.012, 28).rotateX(Math.PI / 2), "knurl", plG, "focus").position.set(0.05, 0.125, 0.098);
    K.add("projLens", cyl(0.05, 0.006, 28).rotateX(Math.PI / 2), "dark", plG, "fl").position.set(0.05, 0.125, 0.084);
    K.add("projLens", cyl(0.032, 0.006, 24).rotateX(Math.PI / 2), "glass", plG, "rear").position.set(0.05, 0.125, 0.09);
    // exhaust fan guard
    K.add("projScreen", new THREE.TorusGeometry(0.04, 0.0018, 6, 32), "steel", psG, "guard").position.set(-0.20, 0.06, 0.07);
  }
  // Distinct simultaneous R / G / B + White + Recombined glowing beams!
  const bWhite = glow(K.root, cyl(0.016, 0.138, 14).rotateZ(Math.PI / 2), 0xfff8e1, 0.34);
  bWhite.position.set(-0.149, 0.125, -0.10);
  const bCyan = glow(K.root, cyl(0.014, 0.13, 14).rotateZ(Math.PI / 2), 0x22d3ee, 0.32);
  bCyan.position.set(-0.015, 0.125, -0.10);
  const bRed1 = glow(K.root, cyl(0.013, 0.14, 14).rotateX(Math.PI / 2), 0xef4444, 0.42);
  bRed1.position.set(-0.08, 0.125, -0.03);
  const bRed2 = glow(K.root, cyl(0.013, 0.115, 14).rotateZ(Math.PI / 2), 0xef4444, 0.42);
  bRed2.position.set(-0.022, 0.125, 0.04);
  const bGreen = glow(K.root, cyl(0.013, 0.125, 14).rotateX(Math.PI / 2), 0x22c55e, 0.42);
  bGreen.position.set(0.05, 0.125, -0.037);
  const bBlue1 = glow(K.root, cyl(0.013, 0.13, 14).rotateZ(Math.PI / 2), 0x3b82f6, 0.42);
  bBlue1.position.set(0.115, 0.125, -0.10);
  const bBlue2 = glow(K.root, cyl(0.013, 0.14, 14).rotateX(Math.PI / 2), 0x3b82f6, 0.42);
  bBlue2.position.set(0.18, 0.125, -0.03);
  const bBlue3 = glow(K.root, cyl(0.013, 0.115, 14).rotateZ(Math.PI / 2), 0x3b82f6, 0.42);
  bBlue3.position.set(0.122, 0.125, 0.04);
  const bFullCone = glow(K.root, new THREE.CylinderGeometry(0.034, 0.092, 0.21, 20, 1, true).rotateX(Math.PI / 2), 0xffffff, 0.30);
  bFullCone.position.set(0.05, 0.125, 0.285);

  // Photon streams for White, Red, Green, Blue, and Combined full-color output
  const st = { lamp: 0, split: 0, relay: 0, comb: 0 };
  K.flow({ pts: [[-0.215, 0.125, -0.10], [-0.15, 0.125, -0.10], [-0.08, 0.125, -0.10]], c0: 0xfff8dc, c1: 0xffffff, n: 8, speed: 0.26, size: 0.009, active: () => st.lamp });
  K.flow({ pts: [[-0.08, 0.125, -0.10], [-0.08, 0.125, 0.04], [0.04, 0.125, 0.04]], c0: 0xef4444, c1: 0xff5a5a, n: 10, speed: 0.26, size: 0.009, active: () => st.split });
  K.flow({ pts: [[0.05, 0.125, -0.10], [0.05, 0.125, -0.02], [0.05, 0.125, 0.035]], c0: 0x22c55e, c1: 0x4ade80, n: 8, speed: 0.26, size: 0.009, active: () => st.split });
  K.flow({ pts: [[0.05, 0.125, -0.10], [0.18, 0.125, -0.10], [0.18, 0.125, 0.04], [0.06, 0.125, 0.04]], c0: 0x3b82f6, c1: 0x60a5fa, n: 14, speed: 0.30, size: 0.009, active: () => st.relay });
  K.flow({ pts: [[0.05, 0.125, 0.075], [0.05, 0.125, 0.18], [0.05, 0.125, 0.38]], c0: 0xfef08a, c1: 0xffffff, n: 12, speed: 0.34, size: 0.011, active: () => st.comb });

  // Zero-linger 3D step labels
  const lb = [
    mkLabel78(K.root, "FLY-EYE WHITE BEAM", "#fbbf24", -0.18, 0.255, -0.10, 0.24),
    mkLabel78(K.root, "DICHROIC R·G·B SPLIT", "#ec4899", -0.01, 0.255, -0.10, 0.25),
    mkLabel78(K.root, "RELAY MIRRORS", "#38bdf8", 0.14, 0.255, -0.03, 0.22),
    mkLabel78(K.root, "3× LCD PIXEL SHUTTERS", "#22c55e", 0.05, 0.255, 0.01, 0.26),
    mkLabel78(K.root, "X-CUBE RECOMBINE", "#a855f7", 0.05, 0.255, 0.05, 0.24),
    mkLabel78(K.root, "SIMULTANEOUS RGB", "#3ae07a", 0.05, 0.265, 0.37, 0.25),
  ];

  const hud = makeLcdProjectorHud();
  const CAMS = [
    [[-0.18, 0.13, -0.09], 0.54, [-0.55, 0.52, 1.15]],
    [[-0.01, 0.13, -0.08], 0.56, [0.05, 0.65, 1.05]],
    [[0.06, 0.13, -0.02], 0.64, [0.45, 0.68, 1.05]],
    [[0.05, 0.13, 0.03], 0.46, [0.35, 0.58, 1.05]],
    [[0.05, 0.13, 0.05], 0.44, [0.55, 0.50, 1.10]],
    [[0.02, 0.13, 0.15], 0.84, [0.75, 0.52, 1.15]],
  ];

  return {
    K, closeup: "xCubePrism", closeDir: [0.55, 0.58, 1.08], steps: LCD_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      chassis: [0, 0.16, -0.14], lamp: [-0.14, 0.04, -0.06], dichroicMirrors: [-0.02, 0.10, -0.08],
      relayMirrors: [0.12, 0.04, -0.06], lcdPanels: [0.0, 0.12, 0.02], xCubePrism: [0.0, 0.04, 0.04],
      projLens: [0.0, 0.02, 0.14], projScreen: [0.0, 0.0, 0.20],
    },
    animate(t) {
      const p = t % LCD_T, S = lcdProjectorState(p), ph = S.ph;
      st.lamp = 1;
      st.split = ph >= 1 ? 1 : 0;
      st.relay = ph >= 2 ? 1 : 0;
      st.comb = ph >= 4 ? 1 : 0;

      // Lamp & exhaust fan
      setEm(K.mat("lamp", "tungsten", "arc"), [1.0, 0.94, 0.80], 1.6 * S.lampOn);
      arcHalo.material.opacity = 0.35 + 0.28 * S.lampOn;
      fanG.rotation.y -= 0.22;

      // Dichroic mirror & LCD panel glow modulation
      dm1Mat.emissiveIntensity = ph === 1 ? 0.65 : 0.20;
      dm2Mat.emissiveIntensity = ph === 1 ? 0.65 : 0.20;
      lcdRMat.emissiveIntensity = 0.15 + S.rLvl * (ph === 3 ? 0.85 : 0.35);
      lcdGMat.emissiveIntensity = 0.15 + S.gLvl * (ph === 3 ? 0.85 : 0.35);
      lcdBMat.emissiveIntensity = 0.15 + S.bLvl * (ph === 3 ? 0.85 : 0.35);
      xPlane1Mat.opacity = ph === 4 ? 0.72 : 0.38;
      xPlane2Mat.opacity = ph === 4 ? 0.72 : 0.38;

      // Optical beams visibility per stage
      bWhite.material.opacity = 0.24 + 0.18 * S.lampOn;
      bCyan.material.opacity = ph >= 1 ? 0.34 : 0.06;
      bRed1.material.opacity = ph >= 1 ? 0.42 : 0.06;
      bRed2.material.opacity = ph >= 2 ? 0.42 : 0.06;
      bGreen.material.opacity = ph >= 1 ? 0.42 : 0.06;
      bBlue1.material.opacity = ph >= 1 ? 0.42 : 0.06;
      bBlue2.material.opacity = ph >= 2 ? 0.42 : 0.06;
      bBlue3.material.opacity = ph >= 2 ? 0.42 : 0.06;
      bFullCone.material.opacity = ph >= 4 ? (ph === 5 ? 0.34 : 0.20) : 0.04;

      fadeLb16(lb, ph); fitLabels78(lb, ph);
      hud.draw(p);
    },
  };
}
