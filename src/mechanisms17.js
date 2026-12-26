import * as THREE from "three";
import { Kit, cyl, box, rbox, sm, clamp, TAU } from "./mechanisms.js";
import {
  WINLAP_T, WINLAP_STEPS, windowsLaptopState, makeWindowsLaptopHud,
  MACBOOK_T, MACBOOK_STEPS, macbookLaptopState, makeMacbookLaptopHud,
  IPADAIR_T, IPADAIR_STEPS, ipadAirState, makeIpadAirHud,
} from "./medviz.js";

function mkLabel17(parent, text, color, x, y, z, w = 0.25) {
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
const fadeLb17 = (arr, ph) => arr.forEach((l, i) => {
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

function makeLaptopScreenTex(kind) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 160;
  const g = c.getContext("2d");
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const draw = (bright, loadVal = 0.5) => {
    g.fillStyle = "#080e1c"; g.fillRect(0, 0, 256, 160);
    g.globalAlpha = clamp(bright, 0.18, 1);
    if (kind === "win") {
      const grad = g.createLinearGradient(0, 0, 256, 160);
      grad.addColorStop(0, "#0f2a5c"); grad.addColorStop(0.55, "#1d4ed8"); grad.addColorStop(1, "#0ea5e9");
      g.fillStyle = grad; g.fillRect(6, 6, 244, 134);
      // Window panels
      g.fillStyle = "rgba(15,23,42,0.82)"; g.fillRect(16, 16, 128, 86);
      g.fillStyle = "#38bdf8"; g.fillRect(22, 24, 52, 8);
      g.fillStyle = "#22c55e"; g.fillRect(22, 40, Math.round(90 * loadVal), 10);
      g.fillStyle = "#f97316"; g.fillRect(22, 58, Math.round(108 * loadVal), 10);
      g.fillStyle = "#a855f7"; g.fillRect(22, 76, 76, 10);
      // GPU 3D viewport box
      g.fillStyle = "rgba(15,23,42,0.82)"; g.fillRect(152, 16, 88, 86);
      g.strokeStyle = "#38bdf8"; g.lineWidth = 2;
      g.strokeRect(172, 34, 48, 48);
      // Taskbar
      g.fillStyle = "rgba(10,16,30,0.92)"; g.fillRect(6, 136, 244, 18);
      g.fillStyle = "#38bdf8"; g.fillRect(108, 140, 10, 10); g.fillRect(122, 140, 10, 10); g.fillRect(136, 140, 10, 10);
    } else if (kind === "mac") {
      const grad = g.createLinearGradient(0, 0, 256, 160);
      grad.addColorStop(0, "#1e1b4b"); grad.addColorStop(0.5, "#6d28d9"); grad.addColorStop(1, "#ec4899");
      g.fillStyle = grad; g.fillRect(6, 6, 244, 148);
      // Soft glowing waves
      g.fillStyle = "rgba(56,189,248,0.35)";
      g.beginPath(); g.arc(82, 84, 58, 0, TAU); g.fill();
      g.fillStyle = "rgba(244,114,182,0.35)";
      g.beginPath(); g.arc(182, 68, 46, 0, TAU); g.fill();
      // Creative timeline window
      g.fillStyle = "rgba(15,23,42,0.78)"; g.fillRect(24, 24, 208, 92);
      g.fillStyle = "#ef4444"; g.beginPath(); g.arc(34, 32, 3, 0, TAU); g.fill();
      g.fillStyle = "#f59e0b"; g.beginPath(); g.arc(43, 32, 3, 0, TAU); g.fill();
      g.fillStyle = "#22c55e"; g.beginPath(); g.arc(52, 32, 3, 0, TAU); g.fill();
      g.fillStyle = "#38bdf8"; g.fillRect(34, 48, 180 * loadVal, 12);
      g.fillStyle = "#a855f7"; g.fillRect(34, 68, 150, 12);
      g.fillStyle = "#22c55e"; g.fillRect(34, 88, 168 * loadVal, 12);
      // Dock
      g.fillStyle = "rgba(255,255,255,0.22)"; g.fillRect(74, 134, 108, 14);
    } else {
      const grad = g.createLinearGradient(0, 0, 256, 160);
      grad.addColorStop(0, "#0c4a6e"); grad.addColorStop(0.5, "#0284c7"); grad.addColorStop(1, "#38bdf8");
      g.fillStyle = grad; g.fillRect(6, 6, 244, 148);
      // Sketch canvas strokes
      g.strokeStyle = "#fde047"; g.lineWidth = 4; g.beginPath();
      g.moveTo(36, 110); g.quadraticCurveTo(96, 30, 156, 92); g.quadraticCurveTo(192, 126, 224, 52); g.stroke();
      g.strokeStyle = "#f472b6"; g.lineWidth = 3; g.beginPath();
      g.arc(128, 80, 34, 0, TAU * loadVal); g.stroke();
      // App icons strip
      g.fillStyle = "rgba(255,255,255,0.22)"; g.fillRect(68, 132, 120, 14);
    }
    g.globalAlpha = 1;
    tex.needsUpdate = true;
  };
  draw(0.8, 0.6);
  return { tex, draw };
}

// =========================================================================
// #74 WINDOWS LAPTOP (Dual-Fan Heat Pipes, Modular SO-DIMM & NVMe)
// =========================================================================
export function buildWindowsLaptop() {
  const K = new Kit();
  const baseY = 0.016;

  // 1. Chassis: translucent cutaway base + backlit keyboard deck outline
  const chassisG = K.group("chassis");
  const bottomTray = rbox(0.42, 0.008, 0.28, 0.0028);
  own(K, "chassis", new THREE.Mesh(bottomTray, K.mat("chassis", "dark", "tray")), chassisG).position.set(0, 0.004, 0);
  // Translucent cutaway keyboard deck hovering slightly above internals
  const deckMat = new THREE.MeshPhysicalMaterial({ color: 0x1e293b, roughness: 0.25, metalness: 0.35, transparent: true, opacity: 0.22, depthWrite: false });
  const topDeck = own(K, "chassis", new THREE.Mesh(rbox(0.418, 0.005, 0.278, 0.0017), deckMat), chassisG);
  topDeck.position.set(0, 0.030, 0);
  // Subtle backlit keycap strips on translucent deck
  const keyMat = K.mat("chassis", "blue", "kb");
  for (let r = 0; r < 4; r++) {
    const kw = own(K, "chassis", new THREE.Mesh(box(0.32, 0.002, 0.016), keyMat), chassisG);
    kw.position.set(0, 0.033, -0.055 + r * 0.025);
  }
  // Touchpad frame
  own(K, "chassis", new THREE.Mesh(box(0.11, 0.002, 0.068), K.mat("chassis", "steel", "tp")), chassisG).position.set(0, 0.033, 0.088);

  // 2. Motherboard & VRM / I/O Ports
  const mbG = K.group("motherboard");
  own(K, "motherboard", new THREE.Mesh(box(0.36, 0.004, 0.145), K.mat("motherboard", "green", "pcb")), mbG).position.set(0, 0.011, -0.048);
  // VRM chokes (row of gray cubes next to CPU)
  const vrmMat = K.mat("motherboard", "steel", "vrm");
  for (let i = 0; i < 6; i++) {
    own(K, "motherboard", new THREE.Mesh(box(0.011, 0.007, 0.011), vrmMat), mbG).position.set(-0.085 + i * 0.016, 0.016, -0.095);
  }
  // Side I/O ports (HDMI, USB-A, USB-C)
  const ioMat = K.mat("motherboard", "steel", "io");
  for (let i = 0; i < 3; i++) {
    own(K, "motherboard", new THREE.Mesh(box(0.018, 0.008, 0.016), ioMat), mbG).position.set(-0.195, 0.015, -0.08 + i * 0.028);
    own(K, "motherboard", new THREE.Mesh(box(0.018, 0.008, 0.016), ioMat), mbG).position.set(0.195, 0.015, -0.08 + i * 0.028);
  }
  const vrmGlow = glow(mbG, box(0.11, 0.006, 0.018), 0x22c55e, 0.0);
  vrmGlow.position.set(-0.045, 0.019, -0.095);

  // 3. Multi-cell Lithium-Polymer Battery
  const battG = K.group("battery");
  const battMat = K.mat("battery", "dark", "cells");
  for (let i = 0; i < 4; i++) {
    own(K, "battery", new THREE.Mesh(rbox(0.082, 0.011, 0.086, 0.0030), battMat), battG).position.set(-0.132 + i * 0.088, 0.014, 0.075);
  }
  // Power rail ribbon from battery to motherboard VRM
  const pwrRail = glow(battG, box(0.016, 0.004, 0.068), 0x22c55e, 0.0);
  pwrRail.position.set(-0.045, 0.017, 0.002);

  // 4. M.2 NVMe SSD & PCIe Slot
  const ssdG = K.group("nvmeSsd");
  own(K, "nvmeSsd", new THREE.Mesh(box(0.082, 0.003, 0.024), K.mat("nvmeSsd", "blued", "pcb")), ssdG).position.set(0.115, 0.015, 0.006);
  // NAND flash chips + gold connector
  own(K, "nvmeSsd", new THREE.Mesh(box(0.022, 0.003, 0.016), K.mat("nvmeSsd", "dark", "nand")), ssdG).position.set(0.098, 0.018, 0.006);
  own(K, "nvmeSsd", new THREE.Mesh(box(0.022, 0.003, 0.016), K.mat("nvmeSsd", "dark", "nand2")), ssdG).position.set(0.128, 0.018, 0.006);
  own(K, "nvmeSsd", new THREE.Mesh(box(0.008, 0.004, 0.024), K.mat("nvmeSsd", "brass", "slot")), ssdG).position.set(0.072, 0.015, 0.006);
  const ssdPulse = glow(ssdG, box(0.084, 0.005, 0.026), 0xa855f7, 0.0);
  ssdPulse.position.set(0.115, 0.019, 0.006);

  // 5. Modular Dual-Channel SO-DIMM RAM Slots
  const ramG = K.group("ramSlots");
  const ramMat = K.mat("ramSlots", "blue", "dimm");
  const dramMat = K.mat("ramSlots", "dark", "ic");
  for (let s = 0; s < 2; s++) {
    const zOff = -0.002 + s * 0.032;
    own(K, "ramSlots", new THREE.Mesh(box(0.072, 0.003, 0.026), ramMat), ramG).position.set(-0.115, 0.016, zOff);
    for (let c = 0; c < 4; c++) {
      own(K, "ramSlots", new THREE.Mesh(box(0.011, 0.003, 0.016), dramMat), ramG).position.set(-0.138 + c * 0.015, 0.019, zOff);
    }
  }
  const ramGlow = glow(ramG, box(0.076, 0.006, 0.062), 0x3b82f6, 0.0);
  ramGlow.position.set(-0.115, 0.020, 0.014);

  // 6. x86 CPU & Discrete GPU Silicon Dies
  const dieG = K.group("cpuGpu");
  // CPU package (left-center)
  own(K, "cpuGpu", new THREE.Mesh(box(0.044, 0.004, 0.038), K.mat("cpuGpu", "blued", "csub")), dieG).position.set(-0.042, 0.015, -0.048);
  own(K, "cpuGpu", new THREE.Mesh(box(0.024, 0.004, 0.018), K.mat("cpuGpu", "steel", "cdie")), dieG).position.set(-0.042, 0.019, -0.048);
  // Discrete GPU package (right-center) + VRAM chips
  own(K, "cpuGpu", new THREE.Mesh(box(0.048, 0.004, 0.048), K.mat("cpuGpu", "blued", "gsub")), dieG).position.set(0.046, 0.015, -0.048);
  own(K, "cpuGpu", new THREE.Mesh(box(0.026, 0.004, 0.026), K.mat("cpuGpu", "steel", "gdie")), dieG).position.set(0.046, 0.019, -0.048);
  for (let v = 0; v < 4; v++) {
    own(K, "cpuGpu", new THREE.Mesh(box(0.011, 0.003, 0.009), K.mat("cpuGpu", "dark", "vram")), dieG).position.set(0.026 + v * 0.013, 0.016, -0.014);
  }
  const cpuGlow = glow(dieG, box(0.032, 0.006, 0.024), 0xf97316, 0.0);
  cpuGlow.position.set(-0.042, 0.021, -0.048);
  const gpuGlow = glow(dieG, box(0.034, 0.006, 0.034), 0xef4444, 0.0);
  gpuGlow.position.set(0.046, 0.021, -0.048);

  // 7. Dual Copper Heat Pipes & Twin Centrifugal Blower Fans
  const coolG = K.group("coolingSystem");
  const cuMat = K.mat("coolingSystem", "copper", "pipe");
  // Two horizontal copper heat pipes spanning CPU & GPU out to left/right rear fin stacks
  own(K, "coolingSystem", new THREE.Mesh(box(0.28, 0.005, 0.010), cuMat), coolG).position.set(0, 0.023, -0.042);
  own(K, "coolingSystem", new THREE.Mesh(box(0.28, 0.005, 0.010), cuMat), coolG).position.set(0, 0.023, -0.056);
  // Coldplates over CPU & GPU
  own(K, "coolingSystem", new THREE.Mesh(box(0.042, 0.004, 0.036), cuMat), coolG).position.set(-0.042, 0.022, -0.048);
  own(K, "coolingSystem", new THREE.Mesh(box(0.044, 0.004, 0.042), cuMat), coolG).position.set(0.046, 0.022, -0.048);
  // Rear copper fin stacks
  own(K, "coolingSystem", new THREE.Mesh(box(0.072, 0.011, 0.014), cuMat), coolG).position.set(-0.142, 0.018, -0.128);
  own(K, "coolingSystem", new THREE.Mesh(box(0.072, 0.011, 0.014), cuMat), coolG).position.set(0.142, 0.018, -0.128);

  // Twin centrifugal blower fans (left & right rear)
  const fans = [];
  for (const sx of [-0.142, 0.142]) {
    own(K, "coolingSystem", new THREE.Mesh(cyl(0.038, 0.010, 24), K.mat("coolingSystem", "dark", "shroud")), coolG).position.set(sx, 0.016, -0.088);
    const rotor = new THREE.Group();
    rotor.position.set(sx, 0.018, -0.088);
    coolG.add(rotor);
    own(K, "coolingSystem", new THREE.Mesh(cyl(0.012, 0.008, 16), K.mat("coolingSystem", "steel", "hub")), rotor);
    for (let b = 0; b < 10; b++) {
      const ang = (b / 10) * TAU;
      const blade = own(K, "coolingSystem", new THREE.Mesh(box(0.022, 0.006, 0.003), K.mat("coolingSystem", "blue", "blade")), rotor);
      blade.position.set(Math.cos(ang) * 0.022, 0, Math.sin(ang) * 0.022);
      blade.rotation.y = -ang + 0.35;
    }
    fans.push(rotor);
  }
  const exhaustL = glow(coolG, box(0.068, 0.012, 0.036), 0x38bdf8, 0.0);
  exhaustL.position.set(-0.142, 0.018, -0.156);
  const exhaustR = glow(coolG, box(0.068, 0.012, 0.036), 0xf97316, 0.0);
  exhaustR.position.set(0.142, 0.018, -0.156);

  // 8. Hinged IPS/OLED Display Panel + Top-Bezel Wi-Fi Antennas
  const dispG = K.group("display");
  dispG.position.set(0, 0.026, -0.138);
  dispG.rotation.x = -0.30; // ~107° open angle
  // Dual hinges
  own(K, "display", new THREE.Mesh(cyl(0.007, 0.044, 14), K.mat("display", "steel", "hinge")), dispG).rotation.z = Math.PI / 2;
  own(K, "display", new THREE.Mesh(rbox(0.418, 0.268, 0.009, 0.0040), K.mat("display", "dark", "lid")), dispG).position.set(0, 0.136, -0.004);
  const scr = makeLaptopScreenTex("win");
  const scrMat = new THREE.MeshBasicMaterial({ map: scr.tex });
  const scrMesh = own(K, "display", new THREE.Mesh(new THREE.PlaneGeometry(0.388, 0.236), scrMat), dispG);
  scrMesh.position.set(0, 0.138, 0.0068);
  // Top-bezel Wi-Fi antennas
  own(K, "display", new THREE.Mesh(box(0.048, 0.005, 0.004), K.mat("display", "brass", "ant1")), dispG).position.set(-0.11, 0.262, 0.0065);
  own(K, "display", new THREE.Mesh(box(0.048, 0.005, 0.004), K.mat("display", "brass", "ant2")), dispG).position.set(0.11, 0.262, 0.0065);
  const wifiGlow = glow(dispG, new THREE.RingGeometry(0.015, 0.032, 20), 0x3ae07a, 0.0);
  wifiGlow.position.set(0, 0.268, 0.008);

  // ── v78 realistic details: CNC aluminium unibody base with side walls, rubber feet, port cutouts, PCB components, VRM capacitors, SO-DIMM/M.2 connectors, vapor chamber & finned radiators, battery BMS, scissor keyboard & glass touchpad, webcam ──
  {
    const alu = K.mat("chassis", "steel", "alu"); alu.color.set(0xb9c0ca);
    // unibody side walls (left/right/front) with port cutout frames
    for (const sx of [-0.208, 0.208]) own(K, "chassis", new THREE.Mesh(box(0.005, 0.026, 0.28), alu), chassisG).position.set(sx, 0.017, 0);
    own(K, "chassis", new THREE.Mesh(box(0.42, 0.026, 0.005), alu), chassisG).position.set(0, 0.017, 0.1385);
    own(K, "chassis", new THREE.Mesh(box(0.42, 0.026, 0.005), alu), chassisG).position.set(0, 0.017, -0.1385);
    // side port cutouts: USB-C, HDMI, audio jack on left; USB-A, USB-C on right
    for (const [sx, z, w] of [[-0.2108, -0.08, 0.014], [-0.2108, -0.052, 0.02], [-0.2108, -0.024, 0.008], [0.2108, -0.08, 0.018], [0.2108, -0.052, 0.014]]) own(K, "chassis", new THREE.Mesh(box(0.0012, 0.007, w), K.mat("chassis", "black", "port")), chassisG).position.set(sx, 0.016, z);
    // rubber feet
    for (const [x, z] of [[-0.18, -0.11], [0.18, -0.11], [-0.18, 0.11], [0.18, 0.11]]) own(K, "chassis", new THREE.Mesh(rbox(0.036, 0.003, 0.01, 0.0012), K.mat("chassis", "black", "foot")), chassisG).position.set(x, -0.0015, z);
    // bottom case screws
    for (const [x, z] of [[-0.19, -0.125], [0.19, -0.125], [-0.19, 0.125], [0.19, 0.125], [0, 0.125], [0, -0.125]]) own(K, "chassis", new THREE.Mesh(cyl(0.0028, 0.001, 8), K.mat("chassis", "dark", "scr")), chassisG).position.set(x, -0.0005, z);
    // scissor-switch keyboard: individual keycaps with backlight gap
    const kcMat = K.mat("chassis", "black", "kc");
    const rows = [[14, -0.062], [14, -0.037], [13, -0.012], [13, 0.013]];
    for (const [n, z] of rows) for (let i = 0; i < n; i++) { const kw = 0.0215; own(K, "chassis", new THREE.Mesh(rbox(kw - 0.003, 0.003, 0.02, 0.0008), kcMat), chassisG).position.set(-(n * kw) / 2 + kw / 2 + i * kw, 0.0345, z); }
    own(K, "chassis", new THREE.Mesh(rbox(0.11, 0.0025, 0.02, 0.0008), kcMat), chassisG).position.set(0, 0.0345, 0.036);
    // glass touchpad with rim
    own(K, "chassis", new THREE.Mesh(rbox(0.112, 0.0015, 0.07, 0.0006), K.mat("chassis", "dark", "glass")), chassisG).position.set(0, 0.0335, 0.088);
    // motherboard: dark PCB, standoffs, SMD capacitors, chipset
    K.mat("motherboard", "green", "pcb").color.set(0x16213a);
    for (const [x, z] of [[-0.17, -0.11], [0.17, -0.11], [-0.17, 0.015], [0.17, 0.015]]) own(K, "motherboard", new THREE.Mesh(cyl(0.004, 0.004, 10), K.mat("motherboard", "brass", "so")), mbG).position.set(x, 0.0085, z);
    for (let i = 0; i < 6; i++) own(K, "motherboard", new THREE.Mesh(cyl(0.004, 0.009, 12), K.mat("motherboard", "dark", "cap")), mbG).position.set(-0.085 + i * 0.016, 0.0175, -0.08);
    for (let i = 0; i < 10; i++) own(K, "motherboard", new THREE.Mesh(box(0.004, 0.002, 0.0025), K.mat("motherboard", "brass", "smd")), mbG).position.set(-0.15 + i * 0.012, 0.014, -0.0);
    own(K, "motherboard", new THREE.Mesh(box(0.024, 0.003, 0.024), K.mat("motherboard", "dark", "pch")), mbG).position.set(0.15, 0.0145, -0.03);
    // battery: foil-wrapped cells with printed label bands, BMS board & ribbon to motherboard
    for (let i = 0; i < 4; i++) own(K, "battery", new THREE.Mesh(box(0.07, 0.0008, 0.03), K.mat("battery", "steel", "lbl")), battG).position.set(-0.132 + i * 0.088, 0.0198, 0.075);
    own(K, "battery", new THREE.Mesh(box(0.05, 0.003, 0.016), K.mat("battery", "blued", "bms")), battG).position.set(-0.045, 0.015, 0.026);
    for (let i = 0; i < 3; i++) own(K, "battery", new THREE.Mesh(box(0.006, 0.002, 0.006), K.mat("battery", "dark", "bmsi")), battG).position.set(-0.06 + i * 0.015, 0.0175, 0.026);
    own(K, "battery", new THREE.Mesh(box(0.018, 0.0012, 0.03), K.mat("battery", "orange", "rib")), battG).position.set(-0.045, 0.0165, 0.004);
    // NVMe: M.2 socket body, retention screw standoff, controller chip
    own(K, "nvmeSsd", new THREE.Mesh(box(0.012, 0.006, 0.03), K.mat("nvmeSsd", "black", "m2")), ssdG).position.set(0.07, 0.015, 0.006);
    own(K, "nvmeSsd", new THREE.Mesh(cyl(0.0035, 0.004, 10), K.mat("nvmeSsd", "brass", "sto")), ssdG).position.set(0.158, 0.014, 0.006);
    own(K, "nvmeSsd", new THREE.Mesh(cyl(0.0025, 0.0015, 8), K.mat("nvmeSsd", "steel", "scr")), ssdG).position.set(0.158, 0.0195, 0.006);
    own(K, "nvmeSsd", new THREE.Mesh(box(0.012, 0.0025, 0.012), K.mat("nvmeSsd", "dark", "ctl")), ssdG).position.set(0.083, 0.018, 0.006);
    // SO-DIMM: slot housings with end latches
    for (let s = 0; s < 2; s++) { const zOff = -0.002 + s * 0.032; own(K, "ramSlots", new THREE.Mesh(box(0.08, 0.004, 0.004), K.mat("ramSlots", "black", "slot")), ramG).position.set(-0.115, 0.0135, zOff - 0.0145);
      for (const sx of [-0.156, -0.074]) own(K, "ramSlots", new THREE.Mesh(box(0.005, 0.006, 0.028), K.mat("ramSlots", "steel", "latch")), ramG).position.set(sx, 0.016, zOff); }
    // CPU/GPU: substrate capacitors around dies
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; own(K, "cpuGpu", new THREE.Mesh(box(0.003, 0.002, 0.002), K.mat("cpuGpu", "brass", "mlcc")), dieG).position.set(-0.042 + Math.cos(a) * 0.018, 0.018, -0.048 + Math.sin(a) * 0.015); }
    // cooling: flattened copper heat pipes routed to fin stacks, vapor chamber plate, finned exhaust radiators, fan scroll housings
    own(K, "coolingSystem", new THREE.Mesh(box(0.13, 0.003, 0.07), cuMat), coolG).position.set(0.002, 0.0245, -0.048);
    for (const sx of [-1, 1]) {
      const hp = new THREE.CatmullRomCurve3([new THREE.Vector3(sx * 0.1, 0.023, -0.049), new THREE.Vector3(sx * 0.13, 0.023, -0.07), new THREE.Vector3(sx * 0.142, 0.02, -0.11), new THREE.Vector3(sx * 0.142, 0.018, -0.128)]);
      own(K, "coolingSystem", new THREE.Mesh(new THREE.TubeGeometry(hp, 20, 0.004, 10, false), cuMat), coolG);
      for (let i = 0; i < 16; i++) own(K, "coolingSystem", new THREE.Mesh(box(0.0015, 0.012, 0.016), K.mat("coolingSystem", "copper", "fin")), coolG).position.set(sx * 0.142 - 0.034 + i * 0.0045, 0.018, -0.128);
      own(K, "coolingSystem", new THREE.Mesh(new THREE.TorusGeometry(0.041, 0.0025, 6, 32, Math.PI * 1.6).rotateX(Math.PI / 2), K.mat("coolingSystem", "dark", "scroll")), coolG).position.set(sx * 0.142, 0.018, -0.088);
    }
    // display: thin bezel frame, webcam module with lens & status LED, lid rubber bumpers
    own(K, "display", new THREE.Mesh(cyl(0.0035, 0.0015, 14).rotateX(Math.PI / 2), K.mat("display", "black", "cam")), dispG).position.set(0, 0.262, 0.0072);
    own(K, "display", new THREE.Mesh(cyl(0.0018, 0.0016, 10).rotateX(Math.PI / 2), K.mat("display", "blued", "lens")), dispG).position.set(0, 0.262, 0.0082);
    own(K, "display", new THREE.Mesh(cyl(0.0012, 0.0016, 8).rotateX(Math.PI / 2), K.mat("display", "white", "led")), dispG).position.set(0.012, 0.262, 0.0076);
    for (const sx of [-0.19, 0.19]) own(K, "display", new THREE.Mesh(cyl(0.004, 0.0012, 10).rotateX(Math.PI / 2), K.mat("display", "black", "bump")), dispG).position.set(sx, 0.012, 0.0072);
    for (const sx of [-0.03, 0.03]) own(K, "display", new THREE.Mesh(cyl(0.008, 0.03, 14).rotateZ(Math.PI / 2), K.mat("display", "dark", "hinge2")), dispG).position.set(sx, 0, 0);
  }
  const lb = [
    mkLabel78(K.root, "BATTERY & VRM RAIL", "#22c55e", 0.0, 0.40, 0.10, 0.20),
    mkLabel78(K.root, "M.2 NVMe PCIe SSD", "#a855f7", 0.0, 0.40, 0.10, 0.20),
    mkLabel78(K.root, "SO-DIMM + x86/dGPU", "#3b82f6", 0.0, 0.40, 0.10, 0.20),
    mkLabel78(K.root, "COPPER HEAT PIPES", "#f97316", 0.0, 0.40, 0.10, 0.20),
    mkLabel78(K.root, "DUAL BLOWER EXHAUST", "#38bdf8", 0.0, 0.40, 0.10, 0.20),
    mkLabel78(K.root, "HIGH-Hz SCREEN & Wi-Fi", "#3ae07a", 0.0, 0.40, -0.16, 0.20),
  ];

  const hud = makeWindowsLaptopHud();
  const CAMS = [
    [[-0.04, 0.04, 0.04], 0.56, [0.45, 0.55, 1.05]],
    [[0.10, 0.04, 0.01], 0.48, [0.55, 0.55, 0.95]],
    [[-0.02, 0.04, -0.03], 0.50, [-0.25, 0.60, 0.95]],
    [[0.0, 0.04, -0.06], 0.50, [0.35, 0.62, 0.95]],
    [[0.0, 0.05, -0.11], 0.56, [0.65, 0.50, -0.95]],
    [[0.0, 0.12, -0.05], 0.72, [0.55, 0.38, 1.15]],
  ];

  let lastDraw = -1;
  return {
    K, closeup: "coolingSystem", closeDir: [0.45, 0.58, 1.0], steps: WINLAP_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      chassis: [0, 0.12, 0.06], motherboard: [0, 0.02, -0.04], battery: [0, -0.06, 0.10],
      nvmeSsd: [0.10, 0.06, 0.04], ramSlots: [-0.10, 0.06, 0.04], cpuGpu: [0, 0.05, -0.02],
      coolingSystem: [0, 0.09, -0.08], display: [0, 0.08, -0.14],
    },
    animate(t) {
      const p = t % WINLAP_T, S = windowsLaptopState(p), ph = S.ph;
      const fanSpeed = 0.08 + (S.fanRpm / 5200) * 0.42;
      fans[0].rotation.y += fanSpeed;
      fans[1].rotation.y -= fanSpeed;

      vrmGlow.material.opacity = ph === 0 ? 0.35 + 0.35 * Math.sin(t * 6) : 0.08;
      pwrRail.material.opacity = ph === 0 ? 0.55 : 0.10;
      ssdPulse.material.opacity = ph === 1 ? 0.35 + 0.35 * Math.sin(t * 8) : 0.06;
      ramGlow.material.opacity = ph === 2 ? 0.40 + 0.25 * Math.sin(t * 6) : 0.06;
      cpuGlow.material.opacity = ph >= 2 && ph <= 4 ? 0.35 + 0.35 * S.cpuLoad : 0.06;
      gpuGlow.material.opacity = ph >= 2 && ph <= 4 ? 0.35 + 0.35 * S.gpuLoad : 0.06;

      setEm(cuMat, [1.0, 0.35, 0.06], ph === 3 ? 0.95 : ph === 4 ? 0.55 : 0.08);
      exhaustL.material.opacity = ph === 4 ? 0.35 + 0.30 * Math.sin(t * 10) : 0.04;
      exhaustR.material.opacity = ph === 4 ? 0.35 + 0.30 * Math.cos(t * 10) : 0.04;
      wifiGlow.material.opacity = ph === 5 ? 0.35 + 0.35 * Math.sin(t * 7) : 0.04;

      const bucket = Math.floor(p * 3);
      if (bucket !== lastDraw) {
        lastDraw = bucket;
        scr.draw(0.45 + 0.55 * S.dispOn, clamp(S.cpuLoad, 0.25, 0.95));
      }
      fadeLb17(lb, ph); fitLabels78(lb, ph);
      hud.draw(p);
    },
  };
}

// =========================================================================
// #75 MACBOOK LAPTOP (Apple Silicon Unified Memory & CNC Unibody)
// =========================================================================
export function buildMacbookLaptop() {
  const K = new Kit();

  // 1. CNC Unibody Aluminum Enclosure (translucent cutaway upper deck)
  const uniG = K.group("unibody");
  own(K, "unibody", new THREE.Mesh(rbox(0.40, 0.006, 0.268, 0.0021), K.mat("unibody", "steel", "shell")), uniG).position.set(0, 0.003, 0);
  const deckMat = new THREE.MeshPhysicalMaterial({ color: 0xcbd5e1, roughness: 0.22, metalness: 0.65, transparent: true, opacity: 0.20, depthWrite: false });
  own(K, "unibody", new THREE.Mesh(rbox(0.398, 0.004, 0.266, 0.0014), deckMat), uniG).position.set(0, 0.022, 0);
  // Subtle dark chiclet keyboard area
  own(K, "unibody", new THREE.Mesh(box(0.28, 0.0015, 0.105), K.mat("unibody", "dark", "kb")), uniG).position.set(0, 0.0245, -0.022);
  // MagSafe + Thunderbolt ports
  own(K, "unibody", new THREE.Mesh(box(0.012, 0.005, 0.018), K.mat("unibody", "steel", "ms")), uniG).position.set(-0.196, 0.011, -0.068);
  own(K, "unibody", new THREE.Mesh(box(0.012, 0.005, 0.012), K.mat("unibody", "steel", "tb1")), uniG).position.set(-0.196, 0.011, -0.044);
  own(K, "unibody", new THREE.Mesh(box(0.012, 0.005, 0.012), K.mat("unibody", "steel", "tb2")), uniG).position.set(-0.196, 0.011, -0.026);

  // 2. Terraced Multi-Cell High-Capacity Battery
  const battG = K.group("battery");
  const bMat = K.mat("battery", "dark", "terraced");
  // Center front thinner cells flanking trackpad + thicker side cells
  own(K, "battery", new THREE.Mesh(rbox(0.095, 0.009, 0.115, 0.0020), bMat), battG).position.set(-0.115, 0.011, 0.056);
  own(K, "battery", new THREE.Mesh(rbox(0.095, 0.009, 0.115, 0.0020), bMat), battG).position.set(0.115, 0.011, 0.056);
  own(K, "battery", new THREE.Mesh(rbox(0.118, 0.007, 0.052, 0.0020), bMat), battG).position.set(0, 0.010, 0.005);
  own(K, "battery", new THREE.Mesh(rbox(0.072, 0.008, 0.062, 0.0020), bMat), battG).position.set(-0.132, 0.010, -0.038);
  own(K, "battery", new THREE.Mesh(rbox(0.072, 0.008, 0.062, 0.0020), bMat), battG).position.set(0.132, 0.010, -0.038);
  const battGlow = glow(battG, box(0.31, 0.004, 0.12), 0x22c55e, 0.0);
  battGlow.position.set(0, 0.016, 0.048);

  // 3. Ultra-Compact High-Density Logic Board
  const lbG = K.group("logicBoard");
  own(K, "logicBoard", new THREE.Mesh(box(0.175, 0.0035, 0.068), K.mat("logicBoard", "dark", "mlb")), lbG).position.set(0, 0.010, -0.074);
  // Soldered NAND flash & PMICs
  own(K, "logicBoard", new THREE.Mesh(box(0.022, 0.003, 0.018), K.mat("logicBoard", "steel", "nand1")), lbG).position.set(-0.062, 0.013, -0.074);
  own(K, "logicBoard", new THREE.Mesh(box(0.022, 0.003, 0.018), K.mat("logicBoard", "steel", "nand2")), lbG).position.set(0.062, 0.013, -0.074);

  // 4. Apple Silicon SoC + On-Package Unified Memory
  const socG = K.group("appleSilicon");
  // Substrate
  own(K, "appleSilicon", new THREE.Mesh(box(0.056, 0.003, 0.040), K.mat("appleSilicon", "blued", "pkg")), socG).position.set(0, 0.0135, -0.074);
  // Central SoC die (CPU+GPU+NPU)
  own(K, "appleSilicon", new THREE.Mesh(box(0.024, 0.0035, 0.024), K.mat("appleSilicon", "steel", "soc")), socG).position.set(-0.008, 0.0165, -0.074);
  // Twin Unified Memory chips directly beside die on same package
  own(K, "appleSilicon", new THREE.Mesh(box(0.014, 0.003, 0.013), K.mat("appleSilicon", "blued", "uma1")), socG).position.set(0.016, 0.0162, -0.082);
  own(K, "appleSilicon", new THREE.Mesh(box(0.014, 0.003, 0.013), K.mat("appleSilicon", "blued", "uma2")), socG).position.set(0.016, 0.0162, -0.066);
  const umaRing = glow(socG, new THREE.RingGeometry(0.018, 0.032, 24), 0xa855f7, 0.0);
  umaRing.rotation.x = -Math.PI / 2;
  umaRing.position.set(0.002, 0.0195, -0.074);
  const socGlow = glow(socG, box(0.030, 0.005, 0.028), 0x38bdf8, 0.0);
  socGlow.position.set(-0.008, 0.019, -0.074);

  // 5. Graphite/Aluminum Thermal Heat Spreader & Micro-Cooling Duct
  const thermG = K.group("thermalSpreader");
  const spreadMat = K.mat("thermalSpreader", "steel", "spreader");
  own(K, "thermalSpreader", new THREE.Mesh(box(0.185, 0.0025, 0.056), spreadMat), thermG).position.set(0, 0.0195, -0.084);
  own(K, "thermalSpreader", new THREE.Mesh(box(0.16, 0.005, 0.012), K.mat("thermalSpreader", "dark", "duct")), thermG).position.set(0, 0.014, -0.122);
  const thermGlow = glow(thermG, box(0.18, 0.004, 0.048), 0x14b8a6, 0.0);
  thermGlow.position.set(0, 0.021, -0.088);

  // 6. Force Touch Glass Trackpad & Taptic Engine
  const tpG = K.group("forceTrackpad");
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x94a3b8, roughness: 0.12, metalness: 0.25, transparent: true, opacity: 0.55 });
  own(K, "forceTrackpad", new THREE.Mesh(rbox(0.118, 0.003, 0.076, 0.0010), glassMat), tpG).position.set(0, 0.018, 0.084);
  // Taptic Engine copper coil actuator under trackpad
  own(K, "forceTrackpad", new THREE.Mesh(box(0.068, 0.005, 0.018), K.mat("forceTrackpad", "copper", "taptic")), tpG).position.set(0, 0.012, 0.084);
  // 4 corner strain gauges
  for (const [sx, sz] of [[-0.05, 0.052], [0.05, 0.052], [-0.05, 0.116], [0.05, 0.116]]) {
    own(K, "forceTrackpad", new THREE.Mesh(box(0.008, 0.003, 0.008), K.mat("forceTrackpad", "brass", "sg")), tpG).position.set(sx, 0.014, sz);
  }
  const hapticRing = glow(tpG, new THREE.RingGeometry(0.014, 0.042, 24), 0xf59e0b, 0.0);
  hapticRing.rotation.x = -Math.PI / 2;
  hapticRing.position.set(0, 0.022, 0.084);

  // 7. Force-Canceling Speaker Array
  const spkG = K.group("speakers");
  for (const sx of [-0.172, 0.172]) {
    own(K, "speakers", new THREE.Mesh(rbox(0.028, 0.009, 0.115, 0.0030), K.mat("speakers", "dark", "box")), spkG).position.set(sx, 0.011, 0.015);
    own(K, "speakers", new THREE.Mesh(cyl(0.009, 0.003, 16), K.mat("speakers", "blue", "w1")), spkG).position.set(sx, 0.016, -0.012);
    own(K, "speakers", new THREE.Mesh(cyl(0.009, 0.003, 16), K.mat("speakers", "blue", "w2")), spkG).position.set(sx, 0.016, 0.036);
  }
  const waveL = glow(spkG, new THREE.RingGeometry(0.018, 0.036, 20), 0x38bdf8, 0.0);
  waveL.rotation.x = -Math.PI / 2; waveL.position.set(-0.172, 0.026, 0.015);
  const waveR = glow(spkG, new THREE.RingGeometry(0.018, 0.036, 20), 0x38bdf8, 0.0);
  waveR.rotation.x = -Math.PI / 2; waveR.position.set(0.172, 0.026, 0.015);

  // 8. Liquid Retina Display & Precision Clutch Hinge
  const dispG = K.group("display");
  dispG.position.set(0, 0.019, -0.132);
  dispG.rotation.x = -0.30;
  own(K, "display", new THREE.Mesh(cyl(0.005, 0.22, 14), K.mat("display", "dark", "clutch")), dispG).rotation.z = Math.PI / 2;
  own(K, "display", new THREE.Mesh(rbox(0.398, 0.258, 0.006, 0.0030), K.mat("display", "steel", "lid")), dispG).position.set(0, 0.131, -0.003);
  const scr = makeLaptopScreenTex("mac");
  own(K, "display", new THREE.Mesh(new THREE.PlaneGeometry(0.376, 0.234), new THREE.MeshBasicMaterial({ map: scr.tex })), dispG).position.set(0, 0.132, 0.0048);

  // ── v79 realistic details: CNC aluminium unibody walls, speaker grilles, port cutouts, rubber feet & screws, chiclet keyboard, terraced battery foil labels + BMS, logic board standoffs/EMI shields/ribbon connectors, SoC package capacitors, graphite spreader & rear vent, Force Touch frame & Taptic coil, speaker drivers, clutch hinge barrels, thin-bezel lid with camera notch & thumb notch ──
  {
    const alu = K.mat("unibody", "steel", "alu79"); alu.color.set(0xc3c9d1);
    for (const sx of [-0.1985, 0.1985]) own(K, "unibody", new THREE.Mesh(box(0.004, 0.02, 0.268), alu), uniG).position.set(sx, 0.012, 0);
    own(K, "unibody", new THREE.Mesh(box(0.40, 0.02, 0.004), alu), uniG).position.set(0, 0.012, 0.1325);
    own(K, "unibody", new THREE.Mesh(box(0.40, 0.02, 0.004), alu), uniG).position.set(0, 0.012, -0.1325);
    // side speaker grille perforations
    for (const sx of [-0.2008, 0.2008]) for (let i = 0; i < 9; i++) own(K, "unibody", new THREE.Mesh(cyl(0.0016, 0.0012, 8).rotateZ(Math.PI / 2), K.mat("unibody", "black", "grille")), uniG).position.set(sx, 0.012, -0.01 + i * 0.006);
    // right side headphone jack + left MagSafe / Thunderbolt port rims
    own(K, "unibody", new THREE.Mesh(cyl(0.0032, 0.0012, 12).rotateZ(Math.PI / 2), K.mat("unibody", "black", "jack")), uniG).position.set(0.2008, 0.012, 0.06);
    for (const [z, w] of [[-0.068, 0.02], [-0.044, 0.014], [-0.026, 0.014]]) own(K, "unibody", new THREE.Mesh(rbox(0.0012, 0.0065, w, 0.0005), K.mat("unibody", "black", "port")), uniG).position.set(-0.2008, 0.011, z);
    // front edge recessed thumb notch
    own(K, "unibody", new THREE.Mesh(cyl(0.014, 0.0035, 20, 0.014, true).rotateX(Math.PI / 2), K.mat("unibody", "dark", "notch")), uniG).position.set(0, 0.006, 0.1345);
    // rubber feet & pentalobe bottom screws
    for (const [x, z] of [[-0.17, -0.105], [0.17, -0.105], [-0.17, 0.105], [0.17, 0.105]]) own(K, "unibody", new THREE.Mesh(cyl(0.007, 0.0025, 14), K.mat("unibody", "black", "foot")), uniG).position.set(x, -0.0012, z);
    for (const [x, z] of [[-0.185, -0.12], [0.185, -0.12], [-0.185, 0.12], [0.185, 0.12], [-0.06, 0.125], [0.06, 0.125]]) own(K, "unibody", new THREE.Mesh(cyl(0.0024, 0.001, 8), K.mat("unibody", "dark", "scr")), uniG).position.set(x, -0.0004, z);
    // Magic Keyboard chiclet keycaps (function row + 4 rows) and Touch ID key
    const kc = K.mat("unibody", "black", "kc79");
    for (let r = 0; r < 5; r++) { const n = r === 0 ? 14 : 13; const kw = 0.0195; for (let i = 0; i < n; i++) own(K, "unibody", new THREE.Mesh(rbox(kw - 0.0028, 0.0022, r === 0 ? 0.011 : 0.0175, 0.0007), kc), uniG).position.set(-(n * kw) / 2 + kw / 2 + i * kw, 0.0262, -0.066 + r * 0.0215); }
    own(K, "unibody", new THREE.Mesh(cyl(0.0065, 0.0024, 16), K.mat("unibody", "dark", "tid")), uniG).position.set(0.126, 0.0262, -0.066);
    // battery: foil label bands, BMS board with ICs, flex ribbon to logic board
    for (const sx of [-0.115, 0.115]) own(K, "battery", new THREE.Mesh(box(0.08, 0.0008, 0.03), K.mat("battery", "steel", "lbl")), battG).position.set(sx, 0.0158, 0.056);
    own(K, "battery", new THREE.Mesh(box(0.1, 0.0008, 0.018), K.mat("battery", "steel", "lbl2")), battG).position.set(0, 0.0138, 0.005);
    own(K, "battery", new THREE.Mesh(box(0.07, 0.0025, 0.012), K.mat("battery", "blued", "bms")), battG).position.set(0, 0.0125, -0.026);
    for (let i = 0; i < 4; i++) own(K, "battery", new THREE.Mesh(box(0.006, 0.002, 0.005), K.mat("battery", "dark", "bmsi")), battG).position.set(-0.026 + i * 0.017, 0.0148, -0.026);
    own(K, "battery", new THREE.Mesh(box(0.014, 0.001, 0.022), K.mat("battery", "orange", "rib")), battG).position.set(0, 0.0132, -0.04);
    // logic board: brass standoffs, EMI shield cans, board-to-board ribbon connectors, SMD passives
    for (const [x, z] of [[-0.08, -0.1], [0.08, -0.1], [-0.08, -0.048], [0.08, -0.048]]) own(K, "logicBoard", new THREE.Mesh(cyl(0.0035, 0.004, 10), K.mat("logicBoard", "brass", "so")), lbG).position.set(x, 0.008, z);
    for (const sx of [-0.062, 0.062]) own(K, "logicBoard", new THREE.Mesh(box(0.028, 0.0012, 0.024), K.mat("logicBoard", "steel", "emi")), lbG).position.set(sx, 0.0152, -0.074);
    for (const sx of [-0.04, 0.04]) own(K, "logicBoard", new THREE.Mesh(box(0.016, 0.0025, 0.006), K.mat("logicBoard", "black", "btb")), lbG).position.set(sx, 0.013, -0.046);
    for (let i = 0; i < 12; i++) own(K, "logicBoard", new THREE.Mesh(box(0.003, 0.0016, 0.002), K.mat("logicBoard", "brass", "smd")), lbG).position.set(-0.078 + i * 0.014, 0.0126, -0.098);
    // Apple Silicon package: substrate decoupling capacitors around the SoC + stacked DRAM die seams
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; own(K, "appleSilicon", new THREE.Mesh(box(0.0026, 0.0016, 0.0016), K.mat("appleSilicon", "brass", "mlcc")), socG).position.set(-0.008 + Math.cos(a) * 0.017, 0.0158, -0.074 + Math.sin(a) * 0.017); }
    for (const z of [-0.082, -0.066]) own(K, "appleSilicon", new THREE.Mesh(box(0.0145, 0.0006, 0.0135), K.mat("appleSilicon", "steel", "dramseam")), socG).position.set(0.016, 0.0178, z);
    // thermal: graphite sheet seam lines, rear exhaust vent slots
    for (let i = 0; i < 6; i++) own(K, "thermalSpreader", new THREE.Mesh(box(0.0012, 0.0006, 0.052), K.mat("thermalSpreader", "dark", "seam")), thermG).position.set(-0.075 + i * 0.03, 0.021, -0.084);
    for (let i = 0; i < 14; i++) own(K, "thermalSpreader", new THREE.Mesh(box(0.006, 0.003, 0.002), K.mat("thermalSpreader", "black", "vent")), thermG).position.set(-0.07 + i * 0.0108, 0.014, -0.1285);
    // Force Touch: aluminium trackpad frame, Taptic coil windings, mounting screws
    own(K, "forceTrackpad", new THREE.Mesh(rbox(0.124, 0.0015, 0.082, 0.0006), K.mat("forceTrackpad", "steel", "frame")), tpG).position.set(0, 0.0158, 0.084);
    for (let i = 0; i < 7; i++) own(K, "forceTrackpad", new THREE.Mesh(box(0.003, 0.0056, 0.019), K.mat("forceTrackpad", "copper", "wind")), tpG).position.set(-0.027 + i * 0.009, 0.012, 0.084);
    for (const sx of [-0.056, 0.056]) own(K, "forceTrackpad", new THREE.Mesh(cyl(0.0022, 0.0015, 8), K.mat("forceTrackpad", "dark", "scr")), tpG).position.set(sx, 0.0168, 0.084);
    // speakers: force-cancelling driver surrounds & dust caps, mounting brackets
    for (const sx of [-0.172, 0.172]) for (const z of [-0.012, 0.036]) {
      own(K, "speakers", new THREE.Mesh(new THREE.TorusGeometry(0.0095, 0.0014, 6, 20).rotateX(Math.PI / 2), K.mat("speakers", "black", "surr")), spkG).position.set(sx, 0.0178, z);
      own(K, "speakers", new THREE.Mesh(cyl(0.004, 0.0015, 14), K.mat("speakers", "dark", "cap")), spkG).position.set(sx, 0.018, z);
    }
    for (const sx of [-0.172, 0.172]) for (const z of [-0.046, 0.076]) own(K, "speakers", new THREE.Mesh(box(0.032, 0.002, 0.006), K.mat("speakers", "steel", "brk")), spkG).position.set(sx, 0.016, z);
    // display: precision clutch hinge barrels with end caps, thin black bezel, camera notch with lens, lid chamfer edge
    for (const sx of [-0.13, -0.075, 0.075, 0.13]) own(K, "display", new THREE.Mesh(cyl(0.0062, 0.036, 14).rotateZ(Math.PI / 2), K.mat("display", "steel", "barrel")), dispG).position.set(sx, 0, 0);
    for (const sx of [-0.152, 0.152]) own(K, "display", new THREE.Mesh(cyl(0.0068, 0.004, 14).rotateZ(Math.PI / 2), K.mat("display", "dark", "cap")), dispG).position.set(sx, 0, 0);
    const bez = K.mat("display", "black", "bez79");
    own(K, "display", new THREE.Mesh(box(0.398, 0.012, 0.0008), bez), dispG).position.set(0, 0.254, 0.0046);
    own(K, "display", new THREE.Mesh(box(0.398, 0.01, 0.0008), bez), dispG).position.set(0, 0.008, 0.0046);
    for (const sx of [-0.1935, 0.1935]) own(K, "display", new THREE.Mesh(box(0.011, 0.258, 0.0008), bez), dispG).position.set(sx, 0.131, 0.0046);
    own(K, "display", new THREE.Mesh(rbox(0.05, 0.012, 0.001, 0.0004), bez), dispG).position.set(0, 0.25, 0.005);
    own(K, "display", new THREE.Mesh(cyl(0.0026, 0.0012, 12).rotateX(Math.PI / 2), K.mat("display", "blued", "cam")), dispG).position.set(0, 0.25, 0.0058);
    own(K, "display", new THREE.Mesh(cyl(0.001, 0.0012, 8).rotateX(Math.PI / 2), K.mat("display", "green", "led")), dispG).position.set(0.014, 0.25, 0.0058);
  }
  const lb = [
    mkLabel78(K.root, "TERRACED BATTERY", "#22c55e", 0.0, 0.38, 0.05, 0.17),
    mkLabel78(K.root, "APPLE SILICON SoC", "#38bdf8", 0.0, 0.38, -0.07, 0.17),
    mkLabel78(K.root, "ZERO-COPY UNIFIED RAM", "#a855f7", 0.0, 0.38, -0.07, 0.17),
    mkLabel78(K.root, "GRAPHITE HEAT SPREADER", "#14b8a6", 0.0, 0.38, -0.09, 0.17),
    mkLabel78(K.root, "FORCE TOUCH + TAPTIC", "#f59e0b", 0.0, 0.38, 0.08, 0.17),
    mkLabel78(K.root, "RETINA & FORCE SPEAKERS", "#3ae07a", 0.0, 0.40, -0.15, 0.17),
  ];

  const hud = makeMacbookLaptopHud();
  const CAMS = [
    [[0.0, 0.04, 0.04], 0.56, [0.42, 0.58, 1.02]],
    [[0.0, 0.04, -0.07], 0.44, [0.35, 0.62, 0.92]],
    [[0.0, 0.04, -0.07], 0.40, [-0.30, 0.65, 0.88]],
    [[0.0, 0.04, -0.09], 0.48, [0.45, 0.58, -0.95]],
    [[0.0, 0.04, 0.08], 0.44, [0.35, 0.55, 0.95]],
    [[0.0, 0.12, -0.05], 0.70, [0.55, 0.36, 1.15]],
  ];

  let lastDraw = -1;
  return {
    K, closeup: "appleSilicon", closeDir: [0.35, 0.62, 0.95], steps: MACBOOK_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      unibody: [0, 0.11, 0.04], battery: [0, -0.06, 0.08], logicBoard: [0, 0.02, -0.05],
      appleSilicon: [0, 0.06, -0.05], thermalSpreader: [0, 0.09, -0.09], forceTrackpad: [0, 0.05, 0.12],
      speakers: [0.06, 0.03, 0.02], display: [0, 0.08, -0.14],
    },
    animate(t) {
      const p = t % MACBOOK_T, S = macbookLaptopState(p), ph = S.ph;
      battGlow.material.opacity = ph === 0 ? 0.30 + 0.25 * Math.sin(t * 5) : 0.05;
      socGlow.material.opacity = ph >= 1 && ph <= 3 ? 0.35 + 0.35 * S.socOn : 0.08;
      umaRing.material.opacity = ph === 2 ? 0.45 + 0.35 * Math.sin(t * 7) : 0.05;
      umaRing.scale.setScalar(ph === 2 ? 0.85 + 0.30 * Math.abs(Math.sin(t * 3.5)) : 1.0);
      thermGlow.material.opacity = ph === 3 ? 0.35 + 0.30 * Math.sin(t * 5) : 0.04;
      setEm(spreadMat, [0.08, 0.72, 0.65], ph === 3 ? 0.65 : 0.05);
      hapticRing.material.opacity = ph === 4 ? 0.65 * S.hapticPulse : 0.0;
      hapticRing.scale.setScalar(0.6 + 0.65 * S.hapticPulse);
      waveL.material.opacity = ph === 5 ? 0.35 + 0.30 * Math.sin(t * 7) : 0.04;
      waveR.material.opacity = ph === 5 ? 0.35 + 0.30 * Math.sin(t * 7) : 0.04;

      const bucket = Math.floor(p * 3);
      if (bucket !== lastDraw) {
        lastDraw = bucket;
        scr.draw(0.45 + 0.55 * S.avOn, clamp(S.umaGpu, 0.3, 0.95));
      }
      fadeLb17(lb, ph); fitLabels78(lb, ph);
      hud.draw(p);
    },
  };
}

// =========================================================================
// #76 iPAD AIR TABLET (Laminated Glass, Pencil Coil & Dual-Wing Battery)
// =========================================================================
export function buildIpadAir() {
  const K = new Kit();
  // Tilt whole tablet assembly gently toward the viewer for clear 3/4 inspection
  const tilt = new THREE.Group();
  tilt.position.set(0, 0.12, 0);
  tilt.rotation.x = 0.52; // ~30° ergonomic slant
  K.root.add(tilt);

  // 1. Slim Anodized Aluminum Enclosure & Touch ID Power Button
  const encG = K.group("enclosure"); tilt.add(encG);
  own(K, "enclosure", new THREE.Mesh(rbox(0.38, 0.011, 0.268, 0.0038), K.mat("enclosure", "blue", "frame")), encG).position.set(0, -0.004, 0);
  // Touch ID button on top-left corner edge
  const tidMat = K.mat("enclosure", "steel", "touchid");
  own(K, "enclosure", new THREE.Mesh(box(0.022, 0.005, 0.004), tidMat), encG).position.set(-0.155, 0.001, -0.135);
  // Volume buttons
  own(K, "enclosure", new THREE.Mesh(box(0.014, 0.004, 0.004), tidMat), encG).position.set(-0.118, 0.001, -0.135);
  own(K, "enclosure", new THREE.Mesh(box(0.014, 0.004, 0.004), tidMat), encG).position.set(-0.098, 0.001, -0.135);

  // 2. Dual-Wing Ultra-Thin Lithium-Polymer Battery Cells
  const battG = K.group("dualBattery"); tilt.add(battG);
  const bMat = K.mat("dualBattery", "dark", "wings");
  own(K, "dualBattery", new THREE.Mesh(rbox(0.118, 0.0065, 0.205, 0.0023), bMat), battG).position.set(-0.098, 0.002, 0.004);
  own(K, "dualBattery", new THREE.Mesh(rbox(0.118, 0.0065, 0.205, 0.0023), bMat), battG).position.set(0.098, 0.002, 0.004);
  const battGlowL = glow(battG, box(0.112, 0.003, 0.195), 0x22c55e, 0.0);
  battGlowL.position.set(-0.098, 0.0065, 0.004);
  const battGlowR = glow(battG, box(0.112, 0.003, 0.195), 0x22c55e, 0.0);
  battGlowR.position.set(0.098, 0.0065, 0.004);

  // 3. M-Series SoC & Centered Compact Logic Board
  const lbG = K.group("logicBoard"); tilt.add(lbG);
  own(K, "logicBoard", new THREE.Mesh(box(0.056, 0.004, 0.215), K.mat("logicBoard", "blued", "pcb")), lbG).position.set(0, 0.002, 0.004);
  // M-series SoC dead center
  own(K, "logicBoard", new THREE.Mesh(box(0.032, 0.0045, 0.032), K.mat("logicBoard", "steel", "msoc")), lbG).position.set(0, 0.0055, 0.0);
  // Supporting NAND & PMIC
  own(K, "logicBoard", new THREE.Mesh(box(0.022, 0.003, 0.018), K.mat("logicBoard", "dark", "nand")), lbG).position.set(0, 0.0045, 0.048);
  own(K, "logicBoard", new THREE.Mesh(box(0.022, 0.003, 0.018), K.mat("logicBoard", "dark", "pmic")), lbG).position.set(0, 0.0045, -0.048);
  const socRing = glow(lbG, new THREE.RingGeometry(0.018, 0.055, 24), 0xf59e0b, 0.0);
  socRing.rotation.x = -Math.PI / 2; socRing.position.set(0, 0.009, 0);

  // 4. Side Magnetic Apple Pencil Wireless Charging & Pairing Coil + Snapped Pencil
  const penG = K.group("pencilCoil"); tilt.add(penG);
  own(K, "pencilCoil", new THREE.Mesh(box(0.088, 0.004, 0.012), K.mat("pencilCoil", "copper", "coil")), penG).position.set(0.015, 0.003, -0.125);
  // Magnetic Apple Pencil snapped to top landscape edge
  const pencil = new THREE.Group();
  pencil.position.set(0.015, 0.004, -0.146);
  penG.add(pencil);
  const pBody = own(K, "pencilCoil", new THREE.Mesh(cyl(0.0055, 0.21, 16), K.mat("pencilCoil", "white", "body")), pencil);
  pBody.rotation.z = Math.PI / 2;
  const pTip = own(K, "pencilCoil", new THREE.Mesh(cyl(0.0055, 0.022, 16, 0.001), K.mat("pencilCoil", "steel", "tip")), pencil);
  pTip.rotation.z = Math.PI / 2; pTip.position.set(0.116, 0, 0);
  const coilGlow = glow(penG, new THREE.RingGeometry(0.012, 0.030, 20), 0xa855f7, 0.0);
  coilGlow.position.set(0.015, 0.005, -0.136);

  // 5. Landscape Stereo / Quad Acoustic Speaker Chambers
  const spkG = K.group("speakers"); tilt.add(spkG);
  for (const [sx, sz] of [[-0.172, -0.076], [-0.172, 0.076], [0.172, -0.076], [0.172, 0.076]]) {
    own(K, "speakers", new THREE.Mesh(rbox(0.022, 0.006, 0.048, 0.0020), K.mat("speakers", "dark", "ch")), spkG).position.set(sx, 0.002, sz);
  }
  const spkWaveL = glow(spkG, new THREE.RingGeometry(0.018, 0.040, 20), 0xec4899, 0.0);
  spkWaveL.rotation.x = -Math.PI / 2; spkWaveL.position.set(-0.178, 0.010, 0);
  const spkWaveR = glow(spkG, new THREE.RingGeometry(0.018, 0.040, 20), 0xec4899, 0.0);
  spkWaveR.rotation.x = -Math.PI / 2; spkWaveR.position.set(0.178, 0.010, 0);

  // 6. Rear Wide Camera & Landscape Front Center Stage Camera
  const camG = K.group("cameras"); tilt.add(camG);
  // Front landscape Center Stage camera in top bezel
  own(K, "cameras", new THREE.Mesh(cyl(0.006, 0.004, 16), K.mat("cameras", "dark", "fcam")), camG).position.set(0, 0.008, -0.122);
  own(K, "cameras", new THREE.Mesh(cyl(0.003, 0.005, 16), K.mat("cameras", "blue", "flens")), camG).position.set(0, 0.009, -0.122);
  // Rear wide camera module (corner)
  own(K, "cameras", new THREE.Mesh(cyl(0.014, 0.006, 20), K.mat("cameras", "steel", "rcam")), camG).position.set(-0.148, -0.009, -0.098);
  const camCone = glow(camG, new THREE.ConeGeometry(0.036, 0.065, 16, 1, true), 0x38bdf8, 0.0);
  camCone.rotation.x = Math.PI; camCone.position.set(0, 0.044, -0.122);

  // 7. USB-C Port & Rear Smart Connector Magnetic Pins
  const usbG = K.group("usbCConnector"); tilt.add(usbG);
  own(K, "usbCConnector", new THREE.Mesh(box(0.014, 0.005, 0.022), K.mat("usbCConnector", "steel", "usbc")), usbG).position.set(0.186, 0.001, 0);
  // 3 gold Smart Connector pins on bottom rear edge
  for (let i = -1; i <= 1; i++) {
    own(K, "usbCConnector", new THREE.Mesh(cyl(0.004, 0.004, 14), K.mat("usbCConnector", "brass", "pin")), usbG).position.set(i * 0.016, -0.008, 0.105);
  }
  const usbGlow = glow(usbG, box(0.024, 0.012, 0.030), 0x3ae07a, 0.0);
  usbGlow.position.set(0.194, 0.002, 0);

  // 8. Fully Laminated Liquid Retina Glass & Capacitive Touch Grid (translucent cutaway)
  const dispG = K.group("touchDisplay"); tilt.add(dispG);
  const scr = makeLaptopScreenTex("ipad");
  const scrMat = new THREE.MeshBasicMaterial({ map: scr.tex, transparent: true, opacity: 0.34, depthWrite: false });
  const scrMesh = own(K, "touchDisplay", new THREE.Mesh(new THREE.PlaneGeometry(0.348, 0.238), scrMat), dispG);
  scrMesh.rotation.x = -Math.PI / 2; scrMesh.position.set(0, 0.011, 0);
  // Translucent glass bezel border
  const bezelMat = new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0.32, depthWrite: false });
  own(K, "touchDisplay", new THREE.Mesh(rbox(0.376, 0.002, 0.264, 0.0007), bezelMat), dispG).position.set(0, 0.010, 0);
  // Live capacitive touch ripple ring
  const touchDot = glow(dispG, new THREE.RingGeometry(0.008, 0.022, 20), 0x38bdf8, 0.0);
  touchDot.rotation.x = -Math.PI / 2; touchDot.position.set(0, 0.014, 0);

  // ── v79 realistic details: flat chamfered aluminium frame walls, speaker perforations, antenna bands, Touch ID ring & volume rockers, dual battery foil labels + BMS flex, central logic board EMI cans/flex connectors/standoffs, pencil coil windings & alignment magnets, speaker driver cones, camera lens rings & flash, USB-C tongue & Smart Connector magnets, laminated display layers ──
  {
    const alu = K.mat("enclosure", "steel", "alu79"); alu.color.set(0xb8c3d4);
    for (const sx of [-0.1875, 0.1875]) own(K, "enclosure", new THREE.Mesh(box(0.005, 0.012, 0.268), alu), encG).position.set(sx, 0.0, 0);
    for (const sz of [-0.1315, 0.1315]) own(K, "enclosure", new THREE.Mesh(box(0.38, 0.012, 0.005), alu), encG).position.set(0, 0.0, sz);
    // chamfer highlight strips along top edges
    for (const sx of [-0.1875, 0.1875]) own(K, "enclosure", new THREE.Mesh(box(0.002, 0.0012, 0.26), K.mat("enclosure", "white", "cham")), encG).position.set(sx, 0.0062, 0);
    // speaker perforations on both short sides
    for (const sx of [-0.1902, 0.1902]) for (const sz of [-0.076, 0.076]) for (let i = 0; i < 6; i++) own(K, "enclosure", new THREE.Mesh(cyl(0.0015, 0.0012, 8).rotateZ(Math.PI / 2), K.mat("enclosure", "black", "perf")), encG).position.set(sx, 0.0, sz - 0.015 + i * 0.006);
    // antenna bands on rear
    for (const sx of [-0.15, 0.15]) own(K, "enclosure", new THREE.Mesh(box(0.0025, 0.0008, 0.262), K.mat("enclosure", "dark", "ant")), encG).position.set(sx, -0.0098, 0);
    // Touch ID sensor ring & volume rocker grooves
    own(K, "enclosure", new THREE.Mesh(box(0.018, 0.0012, 0.0042), K.mat("enclosure", "dark", "tidr")), encG).position.set(-0.155, 0.0038, -0.135);
    for (const x of [-0.118, -0.098]) own(K, "enclosure", new THREE.Mesh(box(0.001, 0.0042, 0.0042), K.mat("enclosure", "dark", "vg")), encG).position.set(x, 0.001, -0.135);
    // dual battery: printed foil labels, BMS flex between cells
    for (const sx of [-0.098, 0.098]) own(K, "dualBattery", new THREE.Mesh(box(0.07, 0.0006, 0.05), K.mat("dualBattery", "steel", "lbl")), battG).position.set(sx, 0.0056, 0.02);
    own(K, "dualBattery", new THREE.Mesh(box(0.03, 0.001, 0.012), K.mat("dualBattery", "orange", "bms")), battG).position.set(0, 0.0045, -0.09);
    // logic board: EMI shield cans over NAND/PMIC, display & touch flex connectors, standoff screws
    for (const z of [0.048, -0.048]) own(K, "logicBoard", new THREE.Mesh(box(0.026, 0.0012, 0.022), K.mat("logicBoard", "steel", "emi")), lbG).position.set(0, 0.0066, z);
    for (const x of [-0.02, 0.02]) own(K, "logicBoard", new THREE.Mesh(box(0.006, 0.0022, 0.018), K.mat("logicBoard", "black", "btb")), lbG).position.set(x, 0.005, 0.09);
    for (const z of [-0.1, 0.1]) own(K, "logicBoard", new THREE.Mesh(cyl(0.003, 0.003, 10), K.mat("logicBoard", "brass", "so")), lbG).position.set(0, 0.002, z);
    for (let i = 0; i < 8; i++) own(K, "logicBoard", new THREE.Mesh(box(0.0025, 0.0014, 0.002), K.mat("logicBoard", "brass", "smd")), lbG).position.set(-0.022 + (i % 2) * 0.044, 0.0048, -0.08 + i * 0.022);
    // pencil coil: copper winding turns & alignment magnet bars
    for (let i = 0; i < 7; i++) own(K, "pencilCoil", new THREE.Mesh(box(0.0022, 0.0046, 0.013), K.mat("pencilCoil", "copper", "wind")), penG).position.set(-0.024 + i * 0.013, 0.003, -0.125);
    for (const x of [-0.045, 0.075]) own(K, "pencilCoil", new THREE.Mesh(box(0.018, 0.003, 0.006), K.mat("pencilCoil", "steel", "mag")), penG).position.set(x, 0.003, -0.128);
    // pencil flat magnetic edge & end cap
    own(K, "pencilCoil", new THREE.Mesh(box(0.19, 0.003, 0.002), K.mat("pencilCoil", "white", "flat")), pencil).position.set(-0.005, 0, 0.005);
    // speakers: driver cones with surrounds inside each chamber
    for (const [sx, sz] of [[-0.172, -0.076], [-0.172, 0.076], [0.172, -0.076], [0.172, 0.076]]) {
      own(K, "speakers", new THREE.Mesh(cyl(0.0085, 0.002, 16), K.mat("speakers", "blue", "drv")), spkG).position.set(sx, 0.006, sz);
      own(K, "speakers", new THREE.Mesh(new THREE.TorusGeometry(0.0088, 0.0012, 6, 18).rotateX(Math.PI / 2), K.mat("speakers", "black", "surr")), spkG).position.set(sx, 0.0072, sz);
    }
    // cameras: front lens ring, rear camera raised bezel ring & True Tone flash
    own(K, "cameras", new THREE.Mesh(new THREE.TorusGeometry(0.0045, 0.0008, 6, 16).rotateX(Math.PI / 2), K.mat("cameras", "steel", "fring")), camG).position.set(0, 0.0116, -0.122);
    own(K, "cameras", new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.0022, 8, 24), K.mat("cameras", "steel", "rring")), camG).position.set(-0.148, -0.009, -0.098);
    own(K, "cameras", new THREE.Mesh(cyl(0.006, 0.002, 16), K.mat("cameras", "blued", "rlens")), camG).position.set(-0.148, -0.0125, -0.098);
    own(K, "cameras", new THREE.Mesh(cyl(0.004, 0.002, 12), K.mat("cameras", "orange", "flash")), camG).position.set(-0.148, -0.0105, -0.07);
    // USB-C: metal receptacle shell with tongue; Smart Connector magnet rings
    own(K, "usbCConnector", new THREE.Mesh(box(0.006, 0.0012, 0.014), K.mat("usbCConnector", "dark", "tongue")), usbG).position.set(0.19, 0.001, 0);
    for (const x of [-0.03, 0.03]) own(K, "usbCConnector", new THREE.Mesh(new THREE.TorusGeometry(0.0045, 0.001, 6, 14).rotateX(Math.PI / 2), K.mat("usbCConnector", "steel", "smag")), usbG).position.set(x, -0.0098, 0.105);
    // display: laminated stack edges (cover glass + digitizer + LCD) and thin black bezel frame
    const bez = new THREE.MeshPhysicalMaterial({ color: 0x020617, roughness: 0.2, transparent: true, opacity: 0.45, depthWrite: false });
    for (const sz of [-0.126, 0.126]) own(K, "touchDisplay", new THREE.Mesh(box(0.376, 0.0012, 0.012), bez), dispG).position.set(0, 0.0112, sz);
    for (const sx of [-0.182, 0.182]) own(K, "touchDisplay", new THREE.Mesh(box(0.012, 0.0012, 0.264), bez), dispG).position.set(sx, 0.0112, 0);
    own(K, "touchDisplay", new THREE.Mesh(rbox(0.352, 0.0008, 0.242, 0.0003), new THREE.MeshPhysicalMaterial({ color: 0x93c5fd, roughness: 0.05, transparent: true, opacity: 0.12, depthWrite: false })), dispG).position.set(0, 0.0122, 0);
  }
  const lb = [
    mkLabel78(K.root, "DUAL-WING BATTERY", "#22c55e", 0.0, 0.40, 0.0, 0.17),
    mkLabel78(K.root, "LAMINATED TOUCH GRID", "#38bdf8", 0.0, 0.40, 0.0, 0.17),
    mkLabel78(K.root, "MAGNETIC PENCIL COIL", "#a855f7", 0.02, 0.42, -0.10, 0.17),
    mkLabel78(K.root, "CENTERED M-SERIES SoC", "#f59e0b", 0.0, 0.40, 0.0, 0.17),
    mkLabel78(K.root, "STEREO + CENTER STAGE", "#ec4899", 0.0, 0.40, -0.02, 0.17),
    mkLabel78(K.root, "USB-C & SMART PINS", "#3ae07a", 0.10, 0.40, 0.0, 0.17),
  ];

  const hud = makeIpadAirHud();
  const CAMS = [
    [[0.0, 0.12, 0.0], 0.54, [0.35, 0.65, 0.95]],
    [[0.0, 0.13, 0.0], 0.50, [-0.20, 0.68, 0.95]],
    [[0.02, 0.17, -0.10], 0.44, [0.35, 0.58, 0.92]],
    [[0.0, 0.12, 0.0], 0.42, [0.25, 0.72, 0.85]],
    [[0.0, 0.14, -0.02], 0.56, [-0.45, 0.55, 1.02]],
    [[0.10, 0.11, 0.02], 0.50, [0.85, 0.42, 0.88]],
  ];

  let lastDraw = -1;
  return {
    K, closeup: "pencilCoil", closeDir: [0.35, 0.58, 0.95], steps: IPADAIR_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      enclosure: [0, -0.08, 0], dualBattery: [0, -0.02, 0.04], logicBoard: [0, 0.02, 0],
      pencilCoil: [0, 0.04, -0.08], speakers: [0.06, 0.01, 0], cameras: [-0.04, 0.04, -0.06],
      usbCConnector: [0.08, 0.0, 0.04], touchDisplay: [0, 0.11, 0],
    },
    animate(t) {
      const p = t % IPADAIR_T, S = ipadAirState(p), ph = S.ph;
      battGlowL.material.opacity = ph === 0 ? 0.28 + 0.22 * Math.sin(t * 5) : 0.04;
      battGlowR.material.opacity = ph === 0 ? 0.28 + 0.22 * Math.sin(t * 5) : 0.04;
      touchDot.material.opacity = ph === 1 ? 0.75 : 0.12;
      touchDot.position.set((S.touchX - 0.5) * 0.26, 0.014, (S.touchY - 0.5) * 0.18);
      touchDot.scale.setScalar(0.8 + 0.4 * Math.abs(Math.sin(t * 6)));

      // Pencil snaps in snugly during step 2
      pencil.position.z = ph === 2 ? -0.146 - 0.016 * (1 - sm(S.u)) : -0.146;
      coilGlow.material.opacity = ph === 2 ? 0.45 + 0.35 * Math.sin(t * 8) : 0.05;
      coilGlow.scale.setScalar(0.85 + 0.35 * Math.abs(Math.sin(t * 4)));

      socRing.material.opacity = ph === 3 ? 0.45 + 0.35 * Math.sin(t * 5) : 0.05;
      socRing.scale.setScalar(ph === 3 ? 0.7 + 0.7 * S.u : 0.9);
      spkWaveL.material.opacity = ph === 4 ? 0.38 + 0.30 * Math.sin(t * 7) : 0.04;
      spkWaveR.material.opacity = ph === 4 ? 0.38 + 0.30 * Math.sin(t * 7) : 0.04;
      camCone.material.opacity = ph === 4 ? 0.28 + 0.18 * Math.sin(t * 5) : 0.02;
      usbGlow.material.opacity = ph === 5 ? 0.45 + 0.35 * Math.sin(t * 7) : 0.05;

      const bucket = Math.floor(p * 3);
      if (bucket !== lastDraw) {
        lastDraw = bucket;
        scr.draw(0.75, clamp(S.u, 0.2, 1));
      }
      fadeLb17(lb, ph); fitLabels78(lb, ph);
      hud.draw(p);
    },
  };
}
