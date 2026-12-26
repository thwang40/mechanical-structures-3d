import * as THREE from "three";
import { Kit, cyl, box, rbox, sm, clamp, TAU } from "./mechanisms.js";
import {
  IPHONEPM_T, IPHONEPM_STEPS, iphoneProMaxState, makeIphoneProMaxHud,
  IPHONEDUO_T, IPHONEDUO_STEPS, iphoneDuoState, makeIphoneDuoHud,
  AIRPODS_T, AIRPODS_STEPS, airpodsProState, makeAirpodsProHud,
} from "./medviz.js";

function mkLabel18(parent, text, color, x, y, z, w = 0.22) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 96; const g = c.getContext("2d");
  g.fillStyle = "rgba(10,16,28,0.84)"; g.strokeStyle = color; g.lineWidth = 6;
  g.beginPath(); g.roundRect(4, 4, 248, 88, 22); g.fill(); g.stroke();
  g.fillStyle = color; let fs = 38; g.font = "bold 38px system-ui, sans-serif";
  while (g.measureText(text).width > 226 && fs > 18) { fs -= 2; g.font = "bold " + fs + "px system-ui, sans-serif"; }
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 128, 50);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, depthTest: false }));
  s.scale.set(w, w * 0.375, 1); s.position.set(x, y, z); s.renderOrder = 31; s.raycast = () => {};
  parent.add(s); return s;
}
const fadeLb18 = (arr, ph) => arr.forEach((l, i) => {
  if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18;
  else l.material.opacity = 0;
});

// ── v79 auto-sized, viewport-fitted step labels ──
const LABEL_CAM79 = { cam: null };
function mkLabel79(parent, text, color, x, y, z, w = 0.24) {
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
  s.onBeforeRender = (renderer, scene, cam) => { LABEL_CAM79.cam = cam; };
  parent.add(s); return s;
}
const _lv79 = new THREE.Vector3(), _lr79 = new THREE.Vector3(), _lu79 = new THREE.Vector3();
function fitLabels79(arr, ph) {
  const cam = LABEL_CAM79.cam;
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
  _lr79.set(e[0], e[1], e[2]).normalize(); _lu79.set(e[4], e[5], e[6]).normalize();
  const tanH = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2);
  arr.forEach((l, i) => {
    if (!l.userData.base) l.userData.base = l.position.clone();
    l.position.copy(l.userData.base);
    if (i !== ph) return;
    l.updateWorldMatrix(true, false);
    l.getWorldPosition(_lv79);
    const dist = cam.position.distanceTo(_lv79);
    const wpp = (2 * dist * tanH) / H;
    const aspect = l.userData.aspect || 2.6;
    if (!l.userData.baseScale) l.userData.baseScale = l.scale.clone();
    l.scale.copy(l.userData.baseScale);
    let sw = l.scale.x;
    if (mob) { const want = Math.min(230, (x1 - x0) * 0.62) * wpp; if (sw < want) { const k = want / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; } }
    const maxW = (x1 - x0 - 6) * wpp; if (sw > maxW) { const k = maxW / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; }
    const hw = sw / 2, hh = sw / aspect / 2;
    const p = _lv79.clone().project(cam);
    const sx = (p.x + 1) / 2 * W, sy = (1 - p.y) / 2 * H;
    let dx = 0, dy = 0;
    if (sx - hw / wpp < x0) dx = x0 - (sx - hw / wpp);
    if (sx + hw / wpp > x1) dx = x1 - (sx + hw / wpp);
    if (sy - hh / wpp < y0) dy = (sy - hh / wpp) - y0;
    if (sy + hh / wpp > y1) dy = (sy + hh / wpp) - y1;
    if (dx || dy) {
      const wp = l.parent;
      const a = _lr79.clone().multiplyScalar(dx * wpp).addScaledVector(_lu79, dy * wpp);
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

function makePhoneScreenTex(kind) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 512;
  const g = c.getContext("2d");
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const draw = (phase = 0, val = 0.5) => {
    g.fillStyle = "#060b16"; g.fillRect(0, 0, 256, 512);
    const grad = g.createLinearGradient(0, 0, 256, 512);
    if (kind === "promax") {
      grad.addColorStop(0, "#0f172a"); grad.addColorStop(0.5, "#1e3a8a"); grad.addColorStop(1, "#7c2d12");
    } else if (kind === "cover") {
      grad.addColorStop(0, "#0c192c"); grad.addColorStop(0.5, "#0369a1"); grad.addColorStop(1, "#312e81");
    } else {
      grad.addColorStop(0, "#1e1b4b"); grad.addColorStop(0.5, "#0f766e"); grad.addColorStop(1, "#1d4ed8");
    }
    g.fillStyle = grad; g.fillRect(8, 8, 240, 496);
    // Dynamic Island pill
    if (kind === "promax" || kind === "cover") {
      g.fillStyle = "#020617"; g.beginPath(); g.roundRect(82, 20, 92, 22, 11); g.fill();
      g.fillStyle = "#38bdf8"; g.beginPath(); g.arc(154, 31, 4, 0, TAU); g.fill();
    }
    // Clock & widgets
    g.fillStyle = "#f8fafc"; g.font = "bold 46px system-ui, sans-serif"; g.textAlign = "center";
    g.fillText(kind === "cover" ? "09:41" : "120Hz", 128, 108);
    g.fillStyle = "rgba(15,23,42,0.72)";
    g.beginPath(); g.roundRect(22, 146, 212, 118, 18); g.fill();
    g.fillStyle = "#38bdf8"; g.fillRect(36, 170, Math.round(160 * clamp(val, 0.25, 1)), 14);
    g.fillStyle = "#f59e0b"; g.fillRect(36, 198, Math.round(130 * (0.4 + 0.6 * Math.abs(Math.sin(phase)))), 14);
    g.fillStyle = "#22c55e"; g.fillRect(36, 226, 148, 14);
    // Lower tiles
    g.fillStyle = "rgba(15,23,42,0.72)";
    g.beginPath(); g.roundRect(22, 286, 98, 96, 16); g.fill();
    g.beginPath(); g.roundRect(136, 286, 98, 96, 16); g.fill();
    g.fillStyle = "#a855f7"; g.beginPath(); g.arc(71, 334, 24, 0, TAU); g.fill();
    g.fillStyle = "#ec4899"; g.beginPath(); g.arc(185, 334, 24, 0, TAU); g.fill();
    // Dock
    g.fillStyle = "rgba(255,255,255,0.16)"; g.beginPath(); g.roundRect(24, 428, 208, 56, 20); g.fill();
    ["#22c55e", "#38bdf8", "#f59e0b", "#ef4444"].forEach((col, i) => {
      g.fillStyle = col; g.beginPath(); g.roundRect(40 + i * 48, 440, 32, 32, 8); g.fill();
    });
    tex.needsUpdate = true;
  };
  draw(0, 0.7);
  return { tex, draw };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #77 iPhone Pro Max
// ═══════════════════════════════════════════════════════════════════════════════
export function buildIphoneProMax() {
  const K = new Kit();
  const rootG = new THREE.Group();
  rootG.position.set(0, 0.19, 0);
  K.root.add(rootG);

  const tiMat = new THREE.MeshPhysicalMaterial({ color: 0x9ca3af, metalness: 0.92, roughness: 0.24, clearcoat: 0.25 });
  const glassCut = new THREE.MeshPhysicalMaterial({ color: 0xdbeafe, roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.22, depthWrite: false });
  const pcbMat = new THREE.MeshPhysicalMaterial({ color: 0x0f3b2e, roughness: 0.45, metalness: 0.25 });
  const battMat = new THREE.MeshPhysicalMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.35 });
  const graphiteMat = new THREE.MeshPhysicalMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.65, transparent: true, opacity: 0.72 });

  // 1. titaniumFrame — perimeter rails + translucent Ceramic Shield cutaway back
  const frameG = K.group("titaniumFrame"); rootG.add(frameG);
  const W = 0.165, H = 0.335, D = 0.022;
  own(K, "titaniumFrame", new THREE.Mesh(rbox(0.010, H, D, 0.003), tiMat), frameG).position.set(-W / 2 + 0.005, 0, 0);
  own(K, "titaniumFrame", new THREE.Mesh(rbox(0.010, H, D, 0.003), tiMat), frameG).position.set(W / 2 - 0.005, 0, 0);
  own(K, "titaniumFrame", new THREE.Mesh(rbox(W, 0.010, D, 0.003), tiMat), frameG).position.set(0, H / 2 - 0.005, 0);
  own(K, "titaniumFrame", new THREE.Mesh(rbox(W, 0.010, D, 0.003), tiMat), frameG).position.set(0, -H / 2 + 0.005, 0);
  // Side buttons (Action + Volume + Power + Camera Control)
  own(K, "titaniumFrame", new THREE.Mesh(box(0.004, 0.018, 0.006), tiMat), frameG).position.set(-W / 2 - 0.002, 0.075, 0);
  own(K, "titaniumFrame", new THREE.Mesh(box(0.004, 0.026, 0.006), tiMat), frameG).position.set(-W / 2 - 0.002, 0.042, 0);
  own(K, "titaniumFrame", new THREE.Mesh(box(0.004, 0.026, 0.006), tiMat), frameG).position.set(-W / 2 - 0.002, 0.008, 0);
  own(K, "titaniumFrame", new THREE.Mesh(box(0.004, 0.036, 0.006), tiMat), frameG).position.set(W / 2 + 0.002, 0.035, 0);
  // Translucent cutaway rear glass
  own(K, "titaniumFrame", new THREE.Mesh(rbox(W - 0.012, H - 0.012, 0.002, 0.0006), glassCut), frameG).position.set(0, 0, -D / 2 - 0.001);

  // 2. tetraprismCamera — triple pro camera island + glass tetraprism 4-bounce telephoto + LiDAR
  const camG = K.group("tetraprismCamera"); rootG.add(camG);
  const camBase = own(K, "tetraprismCamera", new THREE.Mesh(rbox(0.078, 0.082, 0.010, 0.003), K.mat("tetraprismCamera", "dark")), camG);
  camBase.position.set(-0.034, 0.112, -0.014);
  // 3 protruding lenses
  const lensPos = [[-0.052, 0.132], [-0.052, 0.092], [-0.016, 0.112]];
  lensPos.forEach(([lx, ly], i) => {
    const ring = own(K, "tetraprismCamera", new THREE.Mesh(cyl(0.016, 0.010, 24), tiMat), camG);
    ring.rotation.x = Math.PI / 2; ring.position.set(lx, ly, -0.020);
    const glass = own(K, "tetraprismCamera", new THREE.Mesh(cyl(0.011, 0.004, 20), K.mat("tetraprismCamera", i === 2 ? "blued" : "black")), camG);
    glass.rotation.x = Math.PI / 2; glass.position.set(lx, ly, -0.024);
  });
  // LiDAR & Flash
  const lidar = own(K, "tetraprismCamera", new THREE.Mesh(cyl(0.006, 0.004, 16), K.mat("tetraprismCamera", "black")), camG);
  lidar.rotation.x = Math.PI / 2; lidar.position.set(-0.016, 0.084, -0.019);
  const flash = own(K, "tetraprismCamera", new THREE.Mesh(cyl(0.0055, 0.003, 16), K.mat("tetraprismCamera", "orange")), camG);
  flash.rotation.x = Math.PI / 2; flash.position.set(-0.016, 0.140, -0.019);
  // Glass Tetraprism block + folded sensor inside upper cutaway
  const prismMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.55, clearcoat: 1 });
  const prism = own(K, "tetraprismCamera", new THREE.Mesh(rbox(0.044, 0.018, 0.012, 0.002), prismMat), camG);
  prism.position.set(-0.012, 0.112, -0.003);
  const sensor = own(K, "tetraprismCamera", new THREE.Mesh(box(0.012, 0.018, 0.010), K.mat("tetraprismCamera", "brass")), camG);
  sensor.position.set(0.014, 0.112, -0.003);
  // 4-bounce optical ray path (zigzag tube)
  const rayPts = [
    new THREE.Vector3(-0.032, 0.112, -0.026),
    new THREE.Vector3(-0.024, 0.112, 0.002),
    new THREE.Vector3(-0.015, 0.112, -0.008),
    new THREE.Vector3(-0.006, 0.112, 0.002),
    new THREE.Vector3(0.003, 0.112, -0.008),
    new THREE.Vector3(0.012, 0.112, -0.003),
  ];
  const rayCurve = new THREE.CatmullRomCurve3(rayPts, false, "catmullrom", 0.05);
  const rayGlow = glow(camG, new THREE.TubeGeometry(rayCurve, 32, 0.0022, 8, false), 0xf59e0b, 0.0);
  const rayDot = glow(camG, new THREE.SphereGeometry(0.0045, 12, 12), 0xfbbf24, 0.0);

  // 3. stackedBoard — dual-layer sandwiched logic board + A-Pro SoC
  const pcbG = K.group("stackedBoard"); rootG.add(pcbG);
  const pcb1 = own(K, "stackedBoard", new THREE.Mesh(rbox(0.048, 0.125, 0.0035, 0.0008), pcbMat), pcbG);
  pcb1.position.set(0.046, 0.048, -0.002);
  const pcb2 = own(K, "stackedBoard", new THREE.Mesh(rbox(0.044, 0.115, 0.0035, 0.0008), pcbMat), pcbG);
  pcb2.position.set(0.046, 0.048, 0.0045);
  const socMat = new THREE.MeshPhysicalMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.25, emissive: 0x000000 });
  const soc = own(K, "stackedBoard", new THREE.Mesh(rbox(0.024, 0.026, 0.003, 0.0008), socMat), pcbG);
  soc.position.set(0.046, 0.068, 0.0075);
  own(K, "stackedBoard", new THREE.Mesh(box(0.018, 0.020, 0.002), K.mat("stackedBoard", "brass")), pcbG).position.set(0.046, 0.026, 0.0072);
  const socGlow = glow(pcbG, new THREE.RingGeometry(0.014, 0.024, 24), 0xa855f7, 0.0);
  socGlow.position.set(0.046, 0.068, 0.0095);

  // 4. lBattery — L-shaped high-density lithium-ion battery
  const batG = K.group("lBattery"); rootG.add(batG);
  const batV = own(K, "lBattery", new THREE.Mesh(rbox(0.088, 0.175, 0.011, 0.0025), battMat), batG);
  batV.position.set(-0.026, -0.028, 0.0);
  const batH = own(K, "lBattery", new THREE.Mesh(rbox(0.056, 0.066, 0.011, 0.0025), battMat), batG);
  batH.position.set(0.040, -0.082, 0.0);
  const batGlow = glow(batG, new THREE.PlaneGeometry(0.082, 0.165), 0x22c55e, 0.0);
  batGlow.position.set(-0.026, -0.028, 0.007);

  // 5. magsafeCoil — circular MagSafe magnet array + Qi2 copper wireless charging coil
  const magG = K.group("magsafeCoil"); rootG.add(magG);
  const coil = own(K, "magsafeCoil", new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.0038, 12, 36), K.mat("magsafeCoil", "copper")), magG);
  coil.position.set(0, -0.012, -0.009);
  const magRing = own(K, "magsafeCoil", new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.0025, 10, 32), K.mat("magsafeCoil", "steel")), magG);
  magRing.position.set(0, -0.012, -0.009);
  // Alignment magnet bar below ring
  own(K, "magsafeCoil", new THREE.Mesh(rbox(0.006, 0.022, 0.003, 0.0008), K.mat("magsafeCoil", "steel")), magG).position.set(0, -0.076, -0.009);
  const magGlow = glow(magG, new THREE.RingGeometry(0.036, 0.058, 32), 0x38bdf8, 0.0);
  magGlow.position.set(0, -0.012, -0.012);

  // 6. thermalLayer — vapor-chamber / graphite thermal spreader
  const thG = K.group("thermalLayer"); rootG.add(thG);
  const thSheet = own(K, "thermalLayer", new THREE.Mesh(rbox(0.118, 0.195, 0.0022, 0.0006), graphiteMat), thG);
  thSheet.position.set(0.004, 0.015, 0.0075);
  const heatGlow = glow(thG, new THREE.PlaneGeometry(0.112, 0.188), 0xf97316, 0.0);
  heatGlow.position.set(0.004, 0.015, 0.0092);

  // 7. tapticEngine — linear resonant haptic actuator at bottom
  const tapG = K.group("tapticEngine"); rootG.add(tapG);
  const tapBody = own(K, "tapticEngine", new THREE.Mesh(rbox(0.076, 0.024, 0.010, 0.0025), K.mat("tapticEngine", "steel")), tapG);
  tapBody.position.set(-0.018, -0.138, 0.0);
  const tapMass = own(K, "tapticEngine", new THREE.Mesh(rbox(0.032, 0.014, 0.011, 0.002), K.mat("tapticEngine", "copper")), tapG);
  tapMass.position.set(-0.018, -0.138, 0.001);
  const tapWave = glow(tapG, new THREE.RingGeometry(0.016, 0.030, 24), 0xec4899, 0.0);
  tapWave.position.set(-0.018, -0.138, 0.008);

  // 8. oledDisplay — Super Retina XDR OLED display & Dynamic Island (cleanly offset ahead of frame!)
  const dispG = K.group("oledDisplay"); rootG.add(dispG);
  const scr = makePhoneScreenTex("promax");
  const scrMat = new THREE.MeshBasicMaterial({ map: scr.tex, transparent: true, opacity: 0.42, side: THREE.FrontSide });
  const scrPlane = own(K, "oledDisplay", new THREE.Mesh(new THREE.PlaneGeometry(W - 0.018, H - 0.018), scrMat), dispG);
  scrPlane.position.set(0, 0, D / 2 + 0.004);
  const bezel = own(K, "oledDisplay", new THREE.Mesh(rbox(W - 0.010, H - 0.010, 0.002, 0.0006), glassCut), dispG);
  bezel.position.set(0, 0, D / 2 + 0.002);

  // ── v79 realistic details: titanium frame chamfers, antenna split lines, speaker/mic perforations, USB-C receptacle, button grooves, camera plateau sapphire rings & periscope sensor-shift actuator, stacked board EMI shields & interposer, L-battery pull tabs & BMS flex, MagSafe segmented magnet array, vapor chamber seams, Taptic housing screws & springs, OLED stack edge ──
  {
    // frame: polished chamfer strips, antenna bands, bottom speaker/mic holes, USB-C port, SIM tray
    for (const sx of [-W / 2 + 0.005, W / 2 - 0.005]) own(K, "titaniumFrame", new THREE.Mesh(box(0.002, H - 0.02, 0.0012), K.mat("titaniumFrame", "white", "cham")), frameG).position.set(sx, 0, D / 2 + 0.0004);
    for (const sy of [-0.13, 0.13]) for (const sx of [-W / 2 - 0.0004, W / 2 + 0.0004]) own(K, "titaniumFrame", new THREE.Mesh(box(0.0012, 0.0025, D - 0.004), K.mat("titaniumFrame", "dark", "ant")), frameG).position.set(sx, sy, 0);
    for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) own(K, "titaniumFrame", new THREE.Mesh(cyl(0.0016, 0.0012, 8).rotateX(Math.PI / 2), K.mat("titaniumFrame", "black", "perf")), frameG).position.set(sx * (0.03 + i * 0.006), -H / 2 - 0.0004, 0);
    own(K, "titaniumFrame", new THREE.Mesh(rbox(0.018, 0.0012, 0.006, 0.0005), K.mat("titaniumFrame", "black", "usbc")), frameG).position.set(0, -H / 2 - 0.0004, 0);
    own(K, "titaniumFrame", new THREE.Mesh(box(0.012, 0.0008, 0.0012), K.mat("titaniumFrame", "steel", "tongue")), frameG).position.set(0, -H / 2 - 0.0006, 0);
    own(K, "titaniumFrame", new THREE.Mesh(box(0.0012, 0.026, 0.0015), K.mat("titaniumFrame", "dark", "sim")), frameG).position.set(-W / 2 - 0.0004, -0.06, 0);
    // camera: sapphire cover rings, tetraprism mirror facets, sensor-shift OIS actuator frame with magnets
    for (const [lx, ly] of lensPos) own(K, "tetraprismCamera", new THREE.Mesh(new THREE.TorusGeometry(0.0135, 0.0012, 6, 24), K.mat("tetraprismCamera", "white", "sapph")), camG).position.set(lx, ly, -0.0262);
    for (let i = 0; i < 4; i++) { const mf = own(K, "tetraprismCamera", new THREE.Mesh(box(0.0012, 0.016, 0.011), K.mat("tetraprismCamera", "white", "mirror")), camG); mf.position.set(-0.026 + i * 0.009, 0.112, -0.003); mf.rotation.y = 0.6; }
    own(K, "tetraprismCamera", new THREE.Mesh(rbox(0.018, 0.024, 0.003, 0.0008), K.mat("tetraprismCamera", "steel", "ois")), camG).position.set(0.014, 0.112, 0.0035);
    for (const sy of [-0.011, 0.011]) own(K, "tetraprismCamera", new THREE.Mesh(box(0.012, 0.003, 0.003), K.mat("tetraprismCamera", "dark", "oismag")), camG).position.set(0.014, 0.112 + sy, 0.004);
    // stacked board: EMI shield cans, board-to-board interposer connectors, standoff screws
    for (const sy of [0.026, -0.004]) own(K, "stackedBoard", new THREE.Mesh(box(0.024, 0.026, 0.001), K.mat("stackedBoard", "steel", "emi")), pcbG).position.set(0.046, sy, 0.0086);
    for (const sy of [0.1, -0.006]) own(K, "stackedBoard", new THREE.Mesh(box(0.02, 0.005, 0.003), K.mat("stackedBoard", "black", "btb")), pcbG).position.set(0.046, sy, 0.0075);
    for (const [sx, sy] of [[0.026, 0.104], [0.066, 0.104], [0.026, -0.008], [0.066, -0.008]]) own(K, "stackedBoard", new THREE.Mesh(cyl(0.0022, 0.0015, 8).rotateX(Math.PI / 2), K.mat("stackedBoard", "brass", "scr")), pcbG).position.set(sx, sy, 0.007);
    // L-battery: pull tabs, BMS protection flex, printed label band
    for (const sx of [-0.05, -0.036]) own(K, "lBattery", new THREE.Mesh(rbox(0.008, 0.014, 0.0012, 0.0004), K.mat("lBattery", "white", "tab")), batG).position.set(sx, -0.122, 0.004);
    own(K, "lBattery", new THREE.Mesh(box(0.05, 0.008, 0.0012), K.mat("lBattery", "orange", "bms")), batG).position.set(0.04, -0.046, 0.004);
    own(K, "lBattery", new THREE.Mesh(box(0.05, 0.03, 0.0006), K.mat("lBattery", "steel", "lbl")), batG).position.set(-0.026, -0.02, 0.0058);
    // MagSafe: segmented circular magnet array (16 segments) + NFC antenna ring
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; const seg = own(K, "magsafeCoil", new THREE.Mesh(box(0.012, 0.006, 0.002), K.mat("magsafeCoil", "dark", "seg")), magG); seg.position.set(Math.cos(a) * 0.052, -0.012 + Math.sin(a) * 0.052, -0.009); seg.rotation.z = a + Math.PI / 2; }
    own(K, "magsafeCoil", new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.0012, 6, 32), K.mat("magsafeCoil", "copper", "nfc")), magG).position.set(0, -0.012, -0.0092);
    // thermal: vapor chamber stamped seam lines
    for (let i = 0; i < 5; i++) own(K, "thermalLayer", new THREE.Mesh(box(0.11, 0.0012, 0.0005), K.mat("thermalLayer", "dark", "seam")), thG).position.set(0.004, -0.06 + i * 0.038, 0.0088);
    // Taptic: housing end caps, suspension springs, mounting screws
    for (const sx of [-0.056, 0.02]) own(K, "tapticEngine", new THREE.Mesh(box(0.003, 0.024, 0.0105), K.mat("tapticEngine", "dark", "cap")), tapG).position.set(sx, -0.138, 0);
    for (const sx of [-0.044, 0.008]) own(K, "tapticEngine", new THREE.Mesh(new THREE.TorusGeometry(0.004, 0.0008, 6, 12).rotateY(Math.PI / 2), K.mat("tapticEngine", "steel", "spr")), tapG).position.set(sx, -0.138, 0.001);
    for (const sx of [-0.052, 0.016]) own(K, "tapticEngine", new THREE.Mesh(cyl(0.0018, 0.0012, 8).rotateX(Math.PI / 2), K.mat("tapticEngine", "brass", "scr")), tapG).position.set(sx, -0.128, 0.0055);
    // OLED: thin black bezel rim & earpiece slot
    const ob = K.mat("oledDisplay", "black", "rim79");
    for (const sx of [-(W - 0.012) / 2, (W - 0.012) / 2]) own(K, "oledDisplay", new THREE.Mesh(box(0.003, H - 0.012, 0.0008), ob), dispG).position.set(sx, 0, D / 2 + 0.0032);
    for (const sy of [-(H - 0.012) / 2, (H - 0.012) / 2]) own(K, "oledDisplay", new THREE.Mesh(box(W - 0.012, 0.003, 0.0008), ob), dispG).position.set(0, sy, D / 2 + 0.0032);
  }
  const lb = [
    mkLabel79(K.root, "TI FRAME + L-BATTERY", "#22c55e", -0.02, 0.39, 0.02, 0.21),
    mkLabel79(K.root, "MAGSAFE QI2 COIL", "#38bdf8", 0.0, 0.39, -0.04, 0.21),
    mkLabel79(K.root, "DUAL-LAYER A-PRO PCB", "#a855f7", 0.06, 0.39, 0.02, 0.21),
    mkLabel79(K.root, "5× TETRAPRISM ZOOM", "#f59e0b", -0.03, 0.39, -0.03, 0.21),
    mkLabel79(K.root, "VAPOR THERMAL SPREAD", "#f97316", 0.0, 0.39, 0.02, 0.21),
    mkLabel79(K.root, "TAPTIC + 120Hz OLED", "#ec4899", 0.0, 0.39, 0.03, 0.21),
  ];

  const hud = makeIphoneProMaxHud();
  const CAMS = [
    [[0.0, 0.19, 0.0], 0.44, [0.42, 0.24, 0.92]],
    [[0.0, 0.18, -0.01], 0.42, [-0.35, 0.20, -0.95]],
    [[0.04, 0.24, 0.01], 0.36, [0.48, 0.26, 0.88]],
    [[-0.02, 0.29, -0.01], 0.34, [-0.55, 0.26, -0.82]],
    [[0.0, 0.20, 0.01], 0.42, [0.35, 0.30, 0.92]],
    [[0.0, 0.16, 0.01], 0.42, [0.28, 0.20, 0.96]],
  ];

  let lastDraw = -1;
  return {
    K, closeup: "tetraprismCamera", closeDir: [-0.55, 0.28, -0.82], steps: IPHONEPM_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      titaniumFrame: [0, 0, -0.03], tetraprismCamera: [-0.04, 0.04, -0.07], stackedBoard: [0.07, 0.02, 0.02],
      lBattery: [-0.05, -0.02, 0.0], magsafeCoil: [0, 0, -0.09], thermalLayer: [0, 0, 0.05],
      tapticEngine: [0, -0.06, 0.02], oledDisplay: [0, 0, 0.11],
    },
    animate(t) {
      const p = t % IPHONEPM_T, S = iphoneProMaxState(p), ph = S.ph;
      batGlow.material.opacity = ph === 0 ? 0.28 + 0.22 * Math.sin(t * 5) : 0.03;
      magGlow.material.opacity = ph === 1 ? 0.48 + 0.32 * Math.sin(t * 7) : 0.04;
      magGlow.scale.setScalar(ph === 1 ? 0.85 + 0.25 * Math.abs(Math.sin(t * 4)) : 1.0);
      socGlow.material.opacity = ph === 2 ? 0.45 + 0.35 * Math.sin(t * 6) : 0.04;
      setEm(socMat, [0.65, 0.3, 0.95], ph === 2 ? 0.65 : 0.08);
      rayGlow.material.opacity = ph === 3 ? 0.78 + 0.2 * Math.sin(t * 9) : 0.08;
      rayDot.material.opacity = ph === 3 ? 0.95 : 0.0;
      if (ph === 3) {
        const pt = rayCurve.getPoint((t * 0.65) % 1);
        rayDot.position.copy(pt);
      }
      heatGlow.material.opacity = ph === 4 ? 0.34 + 0.24 * Math.sin(t * 5) : 0.02;
      // Taptic Engine linear oscillation
      const vib = ph === 5 ? Math.sin(t * 42) * 0.008 : 0;
      tapMass.position.x = -0.018 + vib;
      tapWave.material.opacity = ph === 5 ? 0.55 * Math.abs(Math.sin(t * 10)) : 0.02;
      tapWave.scale.setScalar(ph === 5 ? 0.7 + 0.9 * ((t * 2.2) % 1) : 1.0);
      scrMat.opacity = ph === 5 ? 0.82 : 0.34;

      const bucket = Math.floor(p * 3);
      if (bucket !== lastDraw) { lastDraw = bucket; scr.draw(t * 0.8, S.socLoad); }
      fadeLb18(lb, ph); fitLabels79(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #78 iPhone Duo Foldable
// ═══════════════════════════════════════════════════════════════════════════════
export function buildIphoneDuo() {
  const K = new Kit();
  const rootG = new THREE.Group();
  rootG.position.set(0, 0.19, 0);
  rootG.rotation.x = -0.18;
  K.root.add(rootG);

  const alloyMat = new THREE.MeshPhysicalMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.25, clearcoat: 0.2 });
  const glassCut = new THREE.MeshPhysicalMaterial({ color: 0xdbeafe, roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.22, depthWrite: false });
  const pcbMat = new THREE.MeshPhysicalMaterial({ color: 0x0f3b2e, roughness: 0.45, metalness: 0.25 });
  const battMat = new THREE.MeshPhysicalMaterial({ color: 0x1e293b, roughness: 0.38, metalness: 0.35 });

  const WW = 0.145, WH = 0.305, WD = 0.011;
  // Pivoting Left and Right wing groups attached at central hinge spine (x = 0)
  const leftPivot = new THREE.Group(); leftPivot.position.set(-0.008, 0, 0); rootG.add(leftPivot);
  const rightPivot = new THREE.Group(); rightPivot.position.set(0.008, 0, 0); rootG.add(rightPivot);

  // 1. dualChassis — left & right slim aerospace alloy halves
  const chG = K.group("dualChassis"); rootG.add(chG);
  const lCh = own(K, "dualChassis", new THREE.Mesh(rbox(WW, WH, WD, 0.003), alloyMat), leftPivot);
  lCh.position.set(-WW / 2, 0, 0);
  const rCh = own(K, "dualChassis", new THREE.Mesh(rbox(WW, WH, WD, 0.003), alloyMat), rightPivot);
  rCh.position.set(WW / 2, 0, 0);

  // 2. teardropHinge — precision multi-link waterdrop hinge + twin synchronized meshing gears
  const hG = K.group("teardropHinge"); rootG.add(hG);
  const spine = own(K, "teardropHinge", new THREE.Mesh(rbox(0.020, WH + 0.004, 0.016, 0.004), K.mat("teardropHinge", "steel")), hG);
  spine.position.set(0, 0, -0.004);
  const gearsL = [], gearsR = [];
  [-0.095, 0.0, 0.095].forEach((gy) => {
    const gL = own(K, "teardropHinge", new THREE.Mesh(cyl(0.007, 0.014, 12), K.mat("teardropHinge", "brass")), hG);
    gL.position.set(-0.0055, gy, 0.001); gearsL.push(gL);
    const gR = own(K, "teardropHinge", new THREE.Mesh(cyl(0.007, 0.014, 12), K.mat("teardropHinge", "brass")), hG);
    gR.position.set(0.0055, gy, 0.001); gearsR.push(gR);
  });
  const hingeGlow = glow(hG, new THREE.PlaneGeometry(0.026, WH * 0.92), 0xf59e0b, 0.0);
  hingeGlow.position.set(0, 0, 0.008);

  // 3. foldingOled — ultra-thin bendable glass (UTG) & flexible inner folding OLED display
  const foldG = K.group("foldingOled"); rootG.add(foldG);
  const innerScr = makePhoneScreenTex("inner");
  const innerMat = new THREE.MeshBasicMaterial({ map: innerScr.tex, transparent: true, opacity: 0.72, side: THREE.FrontSide });
  const lScr = own(K, "foldingOled", new THREE.Mesh(new THREE.PlaneGeometry(WW - 0.012, WH - 0.014), innerMat), leftPivot);
  lScr.position.set(-WW / 2, 0, WD / 2 + 0.003);
  const rScr = own(K, "foldingOled", new THREE.Mesh(new THREE.PlaneGeometry(WW - 0.012, WH - 0.014), innerMat), rightPivot);
  rScr.position.set(WW / 2, 0, WD / 2 + 0.003);
  // Central UTG waterdrop curve bridge
  const utgMat = new THREE.MeshPhysicalMaterial({ color: 0xa855f7, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.55, clearcoat: 1, side: THREE.DoubleSide });
  const utgBridge = own(K, "foldingOled", new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, WH - 0.016, 16, 1, true, -Math.PI / 2, Math.PI), utgMat), hG);
  utgBridge.position.set(0, 0, 0.006);
  const utgGlow = glow(hG, new THREE.PlaneGeometry(0.022, WH - 0.018), 0xa855f7, 0.0);
  utgGlow.position.set(0, 0, 0.012);

  // 4. coverDisplay — outer cover OLED display (on back of left wing, visible when folded at 0°)
  const covG = K.group("coverDisplay"); rootG.add(covG);
  const covScr = makePhoneScreenTex("cover");
  const covMat = new THREE.MeshBasicMaterial({ map: covScr.tex, transparent: true, opacity: 0.92, side: THREE.FrontSide });
  const covPlane = own(K, "coverDisplay", new THREE.Mesh(new THREE.PlaneGeometry(WW - 0.014, WH - 0.016), covMat), leftPivot);
  covPlane.rotation.y = Math.PI;
  covPlane.position.set(-WW / 2, 0, -WD / 2 - 0.003);

  // 5. flexRibbon — cross-hinge FPC flexible printed circuit ribbon cables
  const fpcG = K.group("flexRibbon"); rootG.add(fpcG);
  const fpcMat = new THREE.MeshPhysicalMaterial({ color: 0xd97706, roughness: 0.35, metalness: 0.75 });
  [-0.055, 0.055].forEach((fy) => {
    const rib = own(K, "flexRibbon", new THREE.Mesh(rbox(0.068, 0.016, 0.002, 0.0005), fpcMat), hG);
    rib.position.set(0, fy, -0.001);
  });
  const fpcGlow1 = glow(hG, new THREE.PlaneGeometry(0.080, 0.018), 0x06b6d4, 0.0);
  fpcGlow1.position.set(0, -0.055, 0.007);
  const fpcGlow2 = glow(hG, new THREE.PlaneGeometry(0.080, 0.018), 0x06b6d4, 0.0);
  fpcGlow2.position.set(0, 0.055, 0.007);

  // 6. splitBatteries — dual left & right lithium batteries for balanced weight
  const batG = K.group("splitBatteries"); rootG.add(batG);
  const batL = own(K, "splitBatteries", new THREE.Mesh(rbox(0.105, 0.215, 0.005, 0.0015), battMat), leftPivot);
  batL.position.set(-WW / 2, -0.01, 0.0);
  const batR = own(K, "splitBatteries", new THREE.Mesh(rbox(0.095, 0.140, 0.005, 0.0015), battMat), rightPivot);
  batR.position.set(WW / 2, -0.058, 0.0);
  const batGlowL = glow(leftPivot, new THREE.PlaneGeometry(0.098, 0.205), 0x22c55e, 0.0);
  batGlowL.position.set(-WW / 2, -0.01, WD / 2 + 0.005);
  const batGlowR = glow(rightPivot, new THREE.PlaneGeometry(0.088, 0.132), 0x22c55e, 0.0);
  batGlowR.position.set(WW / 2, -0.058, WD / 2 + 0.005);

  // 7. logicBoard — main logic board & foldable SoC in right wing
  const pcbG = K.group("logicBoard"); rootG.add(pcbG);
  const pcb = own(K, "logicBoard", new THREE.Mesh(rbox(0.105, 0.108, 0.004, 0.001), pcbMat), rightPivot);
  pcb.position.set(WW / 2, 0.075, 0.0);
  const soc = own(K, "logicBoard", new THREE.Mesh(rbox(0.026, 0.026, 0.003, 0.0008), K.mat("logicBoard", "brass")), rightPivot);
  soc.position.set(WW / 2, 0.075, 0.003);

  // 8. cameraBar — slim triple-lens camera bar on outer back of right wing
  const camG = K.group("cameraBar"); rootG.add(camG);
  const bar = own(K, "cameraBar", new THREE.Mesh(rbox(0.088, 0.032, 0.008, 0.0025), K.mat("cameraBar", "dark")), rightPivot);
  bar.position.set(WW / 2, 0.105, -WD / 2 - 0.004);
  [-0.026, 0.0, 0.026].forEach((cx) => {
    const lens = own(K, "cameraBar", new THREE.Mesh(cyl(0.0095, 0.006, 20), K.mat("cameraBar", "steel")), rightPivot);
    lens.rotation.x = Math.PI / 2; lens.position.set(WW / 2 + cx, 0.105, -WD / 2 - 0.008);
    const gl = own(K, "cameraBar", new THREE.Mesh(cyl(0.0065, 0.003, 16), K.mat("cameraBar", "blued")), rightPivot);
    gl.rotation.x = Math.PI / 2; gl.position.set(WW / 2 + cx, 0.105, -WD / 2 - 0.011);
  });

  // ── v79 realistic details: alloy frame rails & buttons, hinge spine end caps, cam links & gear teeth, UTG support plates, cover display bezel & camera punch-hole, FPC connector ends, split battery labels & BMS, logic board EMI shields, camera bar lens rings & flash, speaker grilles, USB-C ──
  {
    // chassis: perimeter frame rails on each half, side buttons, speaker perforations, USB-C
    for (const [piv, sgn] of [[leftPivot, -1], [rightPivot, 1]]) {
      own(K, "dualChassis", new THREE.Mesh(box(0.004, WH, WD + 0.001), K.mat("dualChassis", "steel", "rail")), piv).position.set(sgn * (WW - 0.002), 0, 0);
      for (const sy of [-WH / 2 + 0.002, WH / 2 - 0.002]) own(K, "dualChassis", new THREE.Mesh(box(WW, 0.004, WD + 0.001), K.mat("dualChassis", "steel", "rail2")), piv).position.set(sgn * WW / 2, sy, 0);
      for (let i = 0; i < 5; i++) own(K, "dualChassis", new THREE.Mesh(cyl(0.0014, 0.0012, 8).rotateX(Math.PI / 2), K.mat("dualChassis", "black", "perf")), piv).position.set(sgn * (0.04 + i * 0.007), -WH / 2 - 0.0004, 0);
    }
    own(K, "dualChassis", new THREE.Mesh(box(0.0015, 0.03, 0.005), K.mat("dualChassis", "dark", "pwr")), rightPivot).position.set(WW + 0.0005, 0.05, 0);
    for (const sy of [0.03, 0.0]) own(K, "dualChassis", new THREE.Mesh(box(0.0015, 0.022, 0.005), K.mat("dualChassis", "dark", "vol")), leftPivot).position.set(-WW - 0.0005, sy, 0);
    own(K, "dualChassis", new THREE.Mesh(rbox(0.016, 0.0012, 0.005, 0.0005), K.mat("dualChassis", "black", "usbc")), rightPivot).position.set(WW / 2, -WH / 2 - 0.0004, 0);
    // hinge: spine end caps, gear teeth, multi-link cam arms
    for (const sy of [-WH / 2 - 0.002, WH / 2 + 0.002]) own(K, "teardropHinge", new THREE.Mesh(cyl(0.009, 0.004, 16), K.mat("teardropHinge", "dark", "cap")), hG).position.set(0, sy, -0.004);
    for (const g of [...gearsL, ...gearsR]) for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; const t = own(K, "teardropHinge", new THREE.Mesh(box(0.0026, 0.012, 0.0022), K.mat("teardropHinge", "brass", "tooth")), g); t.position.set(Math.cos(a) * 0.0078, 0, Math.sin(a) * 0.0078); t.rotation.y = -a; }
    for (const sy of [-0.048, 0.048]) for (const sx of [-0.011, 0.011]) { const arm = own(K, "teardropHinge", new THREE.Mesh(rbox(0.012, 0.004, 0.003, 0.0008), K.mat("teardropHinge", "steel", "link")), hG); arm.position.set(sx, sy, -0.006); }
    // folding OLED: metal support plates under each half + hinge protection cover strips
    for (const [piv, sgn] of [[leftPivot, -1], [rightPivot, 1]]) own(K, "foldingOled", new THREE.Mesh(box(WW - 0.016, WH - 0.018, 0.0008), K.mat("foldingOled", "steel", "plate")), piv).position.set(sgn * WW / 2, 0, WD / 2 + 0.0018);
    // cover display: black bezel rim + front camera punch hole
    for (const sx of [-(WW - 0.014) / 2 - 0.002, (WW - 0.014) / 2 + 0.002]) own(K, "coverDisplay", new THREE.Mesh(box(0.004, WH - 0.012, 0.0008), K.mat("coverDisplay", "black", "bez")), leftPivot).position.set(-WW / 2 + sx, 0, -WD / 2 - 0.0032);
    own(K, "coverDisplay", new THREE.Mesh(cyl(0.0035, 0.001, 12).rotateX(Math.PI / 2), K.mat("coverDisplay", "blued", "fcam")), leftPivot).position.set(-WW / 2 + 0.045, WH / 2 - 0.022, -WD / 2 - 0.0036);
    // FPC: board-to-board connector ends on each wing
    for (const fy of [-0.055, 0.055]) for (const sx of [-0.036, 0.036]) own(K, "flexRibbon", new THREE.Mesh(box(0.006, 0.018, 0.003), K.mat("flexRibbon", "black", "btb")), hG).position.set(sx, fy, -0.001);
    // batteries: printed label bands, pull tabs, BMS flex
    own(K, "splitBatteries", new THREE.Mesh(box(0.06, 0.04, 0.0006), K.mat("splitBatteries", "steel", "lbl")), leftPivot).position.set(-WW / 2, -0.01, 0.0028);
    own(K, "splitBatteries", new THREE.Mesh(box(0.055, 0.035, 0.0006), K.mat("splitBatteries", "steel", "lbl2")), rightPivot).position.set(WW / 2, -0.058, 0.0028);
    for (const [piv, x, y] of [[leftPivot, -WW / 2, -0.122], [rightPivot, WW / 2, -0.132]]) own(K, "splitBatteries", new THREE.Mesh(rbox(0.012, 0.01, 0.001, 0.0003), K.mat("splitBatteries", "white", "tab")), piv).position.set(x, y, 0.002);
    // logic board: EMI shield cans, SoC package capacitors, connectors
    for (const sx of [-0.03, 0.03]) own(K, "logicBoard", new THREE.Mesh(box(0.024, 0.03, 0.0012), K.mat("logicBoard", "steel", "emi")), rightPivot).position.set(WW / 2 + sx, 0.1, 0.0026);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; own(K, "logicBoard", new THREE.Mesh(box(0.0024, 0.0016, 0.0014), K.mat("logicBoard", "brass", "mlcc")), rightPivot).position.set(WW / 2 + Math.cos(a) * 0.017, 0.075 + Math.sin(a) * 0.017, 0.0035); }
    own(K, "logicBoard", new THREE.Mesh(box(0.03, 0.005, 0.0025), K.mat("logicBoard", "black", "btb")), rightPivot).position.set(WW / 2, 0.026, 0.003);
    // camera bar: lens rings, LED flash, mic hole
    for (const cx of [-0.026, 0.0, 0.026]) own(K, "cameraBar", new THREE.Mesh(new THREE.TorusGeometry(0.008, 0.001, 6, 20), K.mat("cameraBar", "white", "ring")), rightPivot).position.set(WW / 2 + cx, 0.105, -WD / 2 - 0.0126);
    own(K, "cameraBar", new THREE.Mesh(cyl(0.004, 0.002, 12).rotateX(Math.PI / 2), K.mat("cameraBar", "orange", "flash")), rightPivot).position.set(WW / 2 + 0.036, 0.132, -WD / 2 - 0.001);
  }
  const lb = [
    mkLabel79(K.root, "0° OUTER COVER OLED", "#38bdf8", -0.06, 0.38, 0.08, 0.21),
    mkLabel79(K.root, "TWIN-GEAR HINGE", "#f59e0b", 0.0, 0.38, 0.04, 0.21),
    mkLabel79(K.root, "UTG WATERDROP CURVE", "#a855f7", 0.0, 0.38, 0.04, 0.21),
    mkLabel79(K.root, "CROSS-HINGE FPC", "#06b6d4", 0.0, 0.38, 0.04, 0.21),
    mkLabel79(K.root, "SPLIT L/R BATTERIES", "#22c55e", 0.0, 0.38, 0.04, 0.21),
    mkLabel79(K.root, "180° DUAL-PANE OLED", "#ec4899", 0.0, 0.38, 0.04, 0.21),
  ];

  const hud = makeIphoneDuoHud();
  const CAMS = [
    [[0.0, 0.19, 0.06], 0.44, [-0.88, 0.22, 0.52]],
    [[0.0, 0.19, 0.03], 0.44, [0.18, 0.32, 0.94]],
    [[0.0, 0.19, 0.01], 0.40, [-0.15, 0.28, 0.96]],
    [[0.0, 0.19, 0.0], 0.42, [0.22, 0.26, 0.96]],
    [[0.0, 0.18, 0.0], 0.44, [-0.12, 0.30, 0.96]],
    [[0.0, 0.19, 0.0], 0.46, [0.32, 0.24, 0.94]],
  ];

  let lastDraw = -1;
  return {
    K, closeup: "teardropHinge", closeDir: [0.18, 0.36, 0.94], steps: IPHONEDUO_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      dualChassis: [0, 0, -0.04], teardropHinge: [0, 0.04, -0.06], foldingOled: [0, 0, 0.08],
      coverDisplay: [-0.06, 0, -0.08], flexRibbon: [0, 0, 0.03], splitBatteries: [0, -0.05, 0.02],
      logicBoard: [0.06, 0.04, 0.02], cameraBar: [0.06, 0.05, -0.08],
    },
    animate(t) {
      const p = t % IPHONEDUO_T, S = iphoneDuoState(p), ph = S.ph;
      // Smooth book-style folding/unfolding driven by S.foldDeg (0° = closed, 180° = flat)
      const openFrac = S.foldDeg / 180;
      const theta = (1 - openFrac) * (Math.PI / 2 - 0.06);
      leftPivot.rotation.y = theta;
      rightPivot.rotation.y = -theta;
      // Twin synchronized hinge gears rotate smoothly with fold angle
      gearsL.forEach((g) => { g.rotation.y = openFrac * TAU; });
      gearsR.forEach((g) => { g.rotation.y = -openFrac * TAU; });
      // UTG bridge scales from curved waterdrop when folded to flat bridge when open
      utgBridge.scale.set(0.75 + 0.55 * openFrac, 1, 1.1 - 0.75 * openFrac);

      hingeGlow.material.opacity = ph === 1 ? 0.35 + 0.25 * Math.sin(t * 7) : 0.02;
      utgGlow.material.opacity = ph === 2 ? 0.42 + 0.28 * Math.sin(t * 6) : 0.03;
      const fpcOp = ph === 3 ? 0.45 + 0.35 * Math.sin(t * 8) : 0.03;
      fpcGlow1.material.opacity = fpcOp; fpcGlow2.material.opacity = fpcOp;
      const batOp = ph === 4 ? 0.35 + 0.25 * Math.sin(t * 6) : 0.02;
      batGlowL.material.opacity = batOp; batGlowR.material.opacity = batOp;
      innerMat.opacity = ph === 4 ? 0.35 : 0.78;

      const bucket = Math.floor(p * 3);
      if (bucket !== lastDraw) { lastDraw = bucket; innerScr.draw(t * 0.7, openFrac); covScr.draw(t * 0.5, 0.8); }
      fadeLb18(lb, ph); fitLabels79(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #79 AirPods Pro ANC Earbuds
// ═══════════════════════════════════════════════════════════════════════════════
export function buildAirpodsPro() {
  const K = new Kit();
  const rootG = new THREE.Group();
  rootG.position.set(0, 0.17, 0);
  K.root.add(rootG);

  const shellMat = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.18, metalness: 0.05, clearcoat: 0.85, transparent: true, opacity: 0.34, depthWrite: false });
  const tipMat = new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, roughness: 0.55, metalness: 0.0, transparent: true, opacity: 0.65 });
  const caseMat = new THREE.MeshPhysicalMaterial({ color: 0xf1f5f9, roughness: 0.2, metalness: 0.05, clearcoat: 0.8, transparent: true, opacity: 0.40, depthWrite: false });

  // Left: Detailed cutaway AirPods Pro earbud at x = -0.075
  const budG = new THREE.Group(); budG.position.set(-0.075, 0.01, 0); rootG.add(budG);

  // 1. earbudShell — acoustic vented white shell & soft silicone ear tip
  const shG = K.group("earbudShell"); budG.add(shG);
  const bulb = own(K, "earbudShell", new THREE.Mesh(new THREE.SphereGeometry(0.054, 24, 20), shellMat), shG);
  bulb.scale.set(1.05, 0.92, 0.88); bulb.position.set(0, 0.042, 0);
  const stemShell = own(K, "earbudShell", new THREE.Mesh(cyl(0.018, 0.125, 20, 0.015), shellMat), shG);
  stemShell.position.set(0.012, -0.048, 0);
  // Acoustic nozzle + soft silicone ear tip pointing toward -X (into ear canal)
  const nozzle = own(K, "earbudShell", new THREE.Mesh(cyl(0.016, 0.030, 18, 0.020), K.mat("earbudShell", "black")), shG);
  nozzle.rotation.z = Math.PI / 2; nozzle.position.set(-0.052, 0.042, 0);
  const earTip = own(K, "earbudShell", new THREE.Mesh(cyl(0.034, 0.028, 22, 0.018), tipMat), shG);
  earTip.rotation.z = Math.PI / 2; earTip.position.set(-0.072, 0.042, 0);

  // 2. outwardMic — outward-facing ambient noise-detecting microphone
  const outG = K.group("outwardMic"); budG.add(outG);
  const outGrill = own(K, "outwardMic", new THREE.Mesh(rbox(0.008, 0.030, 0.016, 0.003), K.mat("outwardMic", "black")), outG);
  outGrill.position.set(0.052, 0.048, 0);
  const outMems = own(K, "outwardMic", new THREE.Mesh(box(0.010, 0.014, 0.012), K.mat("outwardMic", "brass")), outG);
  outMems.position.set(0.040, 0.048, 0);
  // Incoming red ambient noise wave rings
  const noiseWaves = [0, 1, 2].map((i) => {
    const w = glow(outG, new THREE.RingGeometry(0.016 + i * 0.012, 0.021 + i * 0.012, 24), 0xef4444, 0.0);
    w.rotation.y = Math.PI / 2; w.position.set(0.068 + i * 0.015, 0.048, 0); return w;
  });

  // 3. h2Chip — H2 audio DSP chip & Bluetooth antenna
  const h2G = K.group("h2Chip"); budG.add(h2G);
  const h2Mat = new THREE.MeshPhysicalMaterial({ color: 0x0f172a, metalness: 0.65, roughness: 0.25, emissive: 0x000000 });
  const h2Pkg = own(K, "h2Chip", new THREE.Mesh(rbox(0.024, 0.022, 0.012, 0.002), h2Mat), h2G);
  h2Pkg.position.set(0.015, 0.056, 0);
  const btAnt = own(K, "h2Chip", new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.0022, 8, 20, Math.PI), K.mat("h2Chip", "copper")), h2G);
  btAnt.position.set(0.015, 0.068, 0);
  const h2Glow = glow(h2G, new THREE.SphereGeometry(0.024, 16, 16), 0x38bdf8, 0.0);
  h2Glow.position.set(0.015, 0.056, 0);

  // 4. dynamicDriver — custom high-excursion dynamic speaker driver & magnet
  const drvG = K.group("dynamicDriver"); budG.add(drvG);
  const magnet = own(K, "dynamicDriver", new THREE.Mesh(cyl(0.024, 0.014, 22), K.mat("dynamicDriver", "steel")), drvG);
  magnet.rotation.z = Math.PI / 2; magnet.position.set(-0.012, 0.042, 0);
  const vCoil = own(K, "dynamicDriver", new THREE.Mesh(cyl(0.018, 0.010, 20), K.mat("dynamicDriver", "copper")), drvG);
  vCoil.rotation.z = Math.PI / 2; vCoil.position.set(-0.024, 0.042, 0);
  const cone = own(K, "dynamicDriver", new THREE.Mesh(cyl(0.026, 0.012, 22, 0.014), K.mat("dynamicDriver", "blued")), drvG);
  cone.rotation.z = Math.PI / 2; cone.position.set(-0.032, 0.042, 0);
  // Anti-noise + music cancelled wavefronts heading into ear canal
  const antiWaves = [0, 1, 2].map((i) => {
    const w = glow(drvG, new THREE.RingGeometry(0.014 + i * 0.010, 0.019 + i * 0.010, 24), 0x22c55e, 0.0);
    w.rotation.y = Math.PI / 2; w.position.set(-0.095 - i * 0.016, 0.042, 0); return w;
  });

  // 5. inwardMic — inward-facing feedback microphone & skin-detect sensor
  const inG = K.group("inwardMic"); budG.add(inG);
  const inMic = own(K, "inwardMic", new THREE.Mesh(rbox(0.010, 0.014, 0.012, 0.002), K.mat("inwardMic", "brass")), inG);
  inMic.position.set(-0.046, 0.024, 0);
  const skinSens = own(K, "inwardMic", new THREE.Mesh(cyl(0.007, 0.005, 16), K.mat("inwardMic", "black")), inG);
  skinSens.rotation.z = Math.PI / 2; skinSens.position.set(-0.032, 0.014, 0.022);
  const fbGlow = glow(inG, new THREE.RingGeometry(0.010, 0.020, 20), 0xf59e0b, 0.0);
  fbGlow.rotation.y = Math.PI / 2; fbGlow.position.set(-0.056, 0.024, 0);

  // 6. forceStem — capacitive force-sensor touch stem
  const stG = K.group("forceStem"); budG.add(stG);
  const touchPad = own(K, "forceStem", new THREE.Mesh(rbox(0.006, 0.046, 0.016, 0.002), K.mat("forceStem", "steel")), stG);
  touchPad.position.set(0.026, -0.044, 0);
  const touchGlow = glow(stG, new THREE.PlaneGeometry(0.016, 0.052), 0xec4899, 0.0);
  touchGlow.rotation.y = Math.PI / 2; touchGlow.position.set(0.033, -0.044, 0);

  // 7. stemBattery — miniature cylindrical lithium cell in the stem + gold charge contacts
  const sbG = K.group("stemBattery"); budG.add(sbG);
  const cell = own(K, "stemBattery", new THREE.Mesh(cyl(0.011, 0.088, 20), K.mat("stemBattery", "dark")), sbG);
  cell.position.set(0.012, -0.046, 0);
  const tipRing = own(K, "stemBattery", new THREE.Mesh(cyl(0.014, 0.010, 18), K.mat("stemBattery", "brass")), sbG);
  tipRing.position.set(0.012, -0.106, 0);

  // 8. chargingCase — MagSafe wireless charging case with hinged lid, Hall sensor & UWB speaker
  const csG = K.group("chargingCase"); rootG.add(csG);
  const caseBase = new THREE.Group(); caseBase.position.set(0.115, -0.018, 0); csG.add(caseBase);
  own(K, "chargingCase", new THREE.Mesh(rbox(0.125, 0.115, 0.058, 0.016), caseMat), caseBase);
  // Inner cradle wells
  own(K, "chargingCase", new THREE.Mesh(cyl(0.014, 0.068, 16), K.mat("chargingCase", "steel")), caseBase).position.set(-0.028, 0.012, 0);
  own(K, "chargingCase", new THREE.Mesh(cyl(0.014, 0.068, 16), K.mat("chargingCase", "steel")), caseBase).position.set(0.028, 0.012, 0);
  // Rear MagSafe coil + bottom UWB speaker + status LED
  const caseCoil = own(K, "chargingCase", new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.0032, 10, 28), K.mat("chargingCase", "copper")), caseBase);
  caseCoil.position.set(0, -0.006, -0.020);
  own(K, "chargingCase", new THREE.Mesh(rbox(0.024, 0.005, 0.012, 0.001), K.mat("chargingCase", "dark")), caseBase).position.set(0, -0.058, 0);
  const ledMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
  own(K, "chargingCase", new THREE.Mesh(new THREE.SphereGeometry(0.0045, 12, 12), ledMat), caseBase).position.set(0, 0.018, 0.029);
  // Hinged top lid
  const lidPivot = new THREE.Group(); lidPivot.position.set(0, 0.056, -0.026); caseBase.add(lidPivot);
  const lidMesh = own(K, "chargingCase", new THREE.Mesh(rbox(0.125, 0.044, 0.058, 0.014), caseMat), lidPivot);
  lidMesh.position.set(0, 0.022, 0.026);
  const hallGlow = glow(caseBase, new THREE.RingGeometry(0.012, 0.026, 20), 0xa855f7, 0.0);
  hallGlow.position.set(0, 0.054, 0.020);

  // ── v79 realistic details: acoustic mesh vents on shell, silicone tip mesh & snap ring, outward/inward mic meshes, H2 SiP flex-rigid PCB, driver diaphragm surround & pole piece, stem force sensor flex & charging contacts, battery wrap, case metal hinge, magnetic lid latches, pogo pins, case battery & USB-C ──
  {
    // shell: outer acoustic vent mesh slots on top of bulb, inward vent near nozzle, stem seam
    for (let i = 0; i < 5; i++) own(K, "earbudShell", new THREE.Mesh(box(0.0022, 0.0012, 0.012), K.mat("earbudShell", "dark", "vent")), shG).position.set(-0.012 + i * 0.006, 0.0915, 0);
    own(K, "earbudShell", new THREE.Mesh(new THREE.TorusGeometry(0.0175, 0.0012, 6, 20).rotateY(Math.PI / 2), K.mat("earbudShell", "steel", "snap")), shG).position.set(-0.064, 0.042, 0);
    own(K, "earbudShell", new THREE.Mesh(cyl(0.012, 0.001, 16).rotateZ(Math.PI / 2), K.mat("earbudShell", "dark", "tipmesh")), shG).position.set(-0.0855, 0.042, 0);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; own(K, "earbudShell", new THREE.Mesh(cyl(0.0012, 0.0012, 6).rotateZ(Math.PI / 2), K.mat("earbudShell", "black", "mh")), shG).position.set(-0.086, 0.042 + Math.cos(a) * 0.006, Math.sin(a) * 0.006); }
    // outward mic: perforated mesh grille holes
    for (let i = 0; i < 4; i++) own(K, "outwardMic", new THREE.Mesh(cyl(0.0013, 0.0012, 6).rotateZ(Math.PI / 2), K.mat("outwardMic", "steel", "mh")), outG).position.set(0.0562, 0.037 + i * 0.0073, 0);
    // H2: flex-rigid SiP substrate wrapping around, passive components, antenna feed
    own(K, "h2Chip", new THREE.Mesh(rbox(0.034, 0.03, 0.0015, 0.0005), K.mat("h2Chip", "green", "sip")), h2G).position.set(0.015, 0.056, -0.008);
    for (let i = 0; i < 5; i++) own(K, "h2Chip", new THREE.Mesh(box(0.003, 0.002, 0.0015), K.mat("h2Chip", "brass", "smd")), h2G).position.set(0.003 + i * 0.006, 0.044, -0.0065);
    own(K, "h2Chip", new THREE.Mesh(box(0.004, 0.014, 0.0012), K.mat("h2Chip", "orange", "flex")), h2G).position.set(0.015, 0.036, -0.004);
    // driver: diaphragm surround ring, central dome, rear pole piece / vent
    own(K, "dynamicDriver", new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0022, 6, 24).rotateY(Math.PI / 2), K.mat("dynamicDriver", "black", "surr")), drvG).position.set(-0.037, 0.042, 0);
    const dome = own(K, "dynamicDriver", new THREE.Mesh(new THREE.SphereGeometry(0.009, 14, 10), K.mat("dynamicDriver", "white", "dome")), drvG);
    dome.scale.set(0.4, 1, 1); dome.position.set(-0.0385, 0.042, 0);
    own(K, "dynamicDriver", new THREE.Mesh(cyl(0.01, 0.003, 16).rotateZ(Math.PI / 2), K.mat("dynamicDriver", "dark", "pole")), drvG).position.set(-0.004, 0.042, 0);
    // inward mic: mesh port + skin sensor window ring
    own(K, "inwardMic", new THREE.Mesh(cyl(0.0035, 0.0012, 10).rotateZ(Math.PI / 2), K.mat("inwardMic", "dark", "port")), inG).position.set(-0.053, 0.024, 0);
    own(K, "inwardMic", new THREE.Mesh(new THREE.TorusGeometry(0.0075, 0.0008, 6, 16).rotateX(Math.PI / 2), K.mat("inwardMic", "steel", "skinr")), inG).position.set(-0.032, 0.014, 0.022);
    // force stem: capacitive sensor flex traces, squeeze dimple
    for (let i = 0; i < 4; i++) own(K, "forceStem", new THREE.Mesh(box(0.0008, 0.036, 0.0012), K.mat("forceStem", "copper", "trace")), stG).position.set(0.0292, -0.044, -0.005 + i * 0.0033);
    own(K, "forceStem", new THREE.Mesh(rbox(0.001, 0.012, 0.004, 0.0003), K.mat("forceStem", "dark", "dimple")), stG).position.set(0.0295, -0.044, 0);
    // stem battery: foil wrap band, protection PCB at top, dual gold charging contacts at stem bottom
    own(K, "stemBattery", new THREE.Mesh(cyl(0.0113, 0.02, 20), K.mat("stemBattery", "steel", "wrap")), sbG).position.set(0.012, -0.04, 0);
    own(K, "stemBattery", new THREE.Mesh(cyl(0.0105, 0.003, 16), K.mat("stemBattery", "green", "prot")), sbG).position.set(0.012, 0.0, 0);
    for (const sz of [-0.006, 0.006]) own(K, "stemBattery", new THREE.Mesh(box(0.004, 0.006, 0.004), K.mat("stemBattery", "brass", "contact")), sbG).position.set(0.012, -0.109, sz);
    // charging case: metal hinge barrel, magnetic lid latches, charging pogo pins in wells, case battery, USB-C, lanyard loop
    own(K, "chargingCase", new THREE.Mesh(cyl(0.004, 0.07, 14).rotateZ(Math.PI / 2), K.mat("chargingCase", "steel", "hinge")), caseBase).position.set(0, 0.056, -0.026);
    for (const sx of [-0.04, 0.04]) own(K, "chargingCase", new THREE.Mesh(cyl(0.003, 0.002, 10), K.mat("chargingCase", "dark", "latch")), lidPivot).position.set(sx, 0.002, 0.052);
    for (const sx of [-0.028, 0.028]) for (const sz of [-0.005, 0.005]) own(K, "chargingCase", new THREE.Mesh(cyl(0.0016, 0.006, 8), K.mat("chargingCase", "brass", "pogo")), caseBase).position.set(sx, -0.024, sz);
    own(K, "chargingCase", new THREE.Mesh(rbox(0.09, 0.03, 0.03, 0.004), K.mat("chargingCase", "dark", "cbat")), caseBase).position.set(0, -0.036, 0);
    own(K, "chargingCase", new THREE.Mesh(rbox(0.016, 0.004, 0.006, 0.0005), K.mat("chargingCase", "black", "usbc")), caseBase).position.set(0, -0.0575, 0.012);
    own(K, "chargingCase", new THREE.Mesh(new THREE.TorusGeometry(0.006, 0.0015, 6, 16).rotateY(Math.PI / 2), K.mat("chargingCase", "steel", "loop")), caseBase).position.set(0.0635, -0.03, 0);
  }
  const lb = [
    mkLabel79(K.root, "HALL LID INSTANT PAIR", "#a855f7", 0.11, 0.34, 0.02, 0.21),
    mkLabel79(K.root, "OUTWARD NOISE MIC", "#ef4444", -0.03, 0.34, 0.02, 0.21),
    mkLabel79(K.root, "H2 180° ANTI-NOISE", "#38bdf8", -0.06, 0.34, 0.02, 0.21),
    mkLabel79(K.root, "DYNAMIC WAVE CANCEL", "#22c55e", -0.10, 0.34, 0.02, 0.21),
    mkLabel79(K.root, "INWARD MIC + EQ", "#f59e0b", -0.10, 0.34, 0.02, 0.21),
    mkLabel79(K.root, "FORCE STEM + CHARGE", "#ec4899", 0.02, 0.34, 0.02, 0.21),
  ];

  const hud = makeAirpodsProHud();
  const CAMS = [
    [[0.06, 0.17, 0.0], 0.38, [0.40, 0.30, 0.94]],
    [[-0.02, 0.20, 0.0], 0.34, [0.35, 0.24, 0.94]],
    [[-0.04, 0.21, 0.0], 0.32, [0.22, 0.26, 0.96]],
    [[-0.02, 0.19, 0.0], 0.36, [-0.26, 0.24, 0.94]],
    [[-0.06, 0.19, 0.0], 0.34, [-0.38, 0.20, 0.92]],
    [[0.02, 0.16, 0.0], 0.40, [0.32, 0.26, 0.95]],
  ];

  return {
    K, closeup: "dynamicDriver", closeDir: [-0.32, 0.26, 0.94], steps: AIRPODS_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      earbudShell: [0, 0.06, 0.04], outwardMic: [0.05, 0.03, 0], h2Chip: [0.01, 0.07, -0.02],
      dynamicDriver: [-0.05, 0.02, 0], inwardMic: [-0.06, -0.03, 0.03], forceStem: [0.05, -0.05, 0],
      stemBattery: [0, -0.08, 0], chargingCase: [0.08, -0.02, -0.03],
    },
    animate(t) {
      const p = t % AIRPODS_T, S = airpodsProState(p), ph = S.ph;
      // Hinged charging case lid opens smoothly in Step 1
      lidPivot.rotation.x = -S.lidOpen * 1.45;
      hallGlow.material.opacity = ph === 0 ? 0.55 + 0.35 * Math.sin(t * 7) : 0.04;
      // Outward noise waves pulsing inward
      noiseWaves.forEach((w, i) => {
        const k = (t * 1.8 + i * 0.33) % 1;
        w.material.opacity = ph === 1 || ph === 3 ? (1 - k) * 0.65 : 0.03;
        w.position.x = 0.098 - k * 0.036;
      });
      // H2 DSP glow
      h2Glow.material.opacity = ph === 2 ? 0.36 + 0.24 * Math.sin(t * 8) : 0.03;
      setEm(h2Mat, [0.22, 0.74, 0.97], ph === 2 ? 0.7 : 0.08);
      // Dynamic driver cone excursion + cancelled wavefronts
      const exc = ph === 3 ? Math.sin(t * 28) * 0.004 : 0;
      cone.position.x = -0.032 + exc;
      antiWaves.forEach((w, i) => {
        const k = (t * 2.0 + i * 0.33) % 1;
        w.material.opacity = ph === 3 ? (1 - k) * 0.75 : 0.03;
        w.position.x = -0.088 - k * 0.042;
      });
      // Inward mic feedback ring
      fbGlow.material.opacity = ph === 4 ? 0.52 + 0.32 * Math.sin(t * 7) : 0.03;
      // Force stem touch glow
      touchGlow.material.opacity = ph === 5 ? 0.55 + 0.35 * Math.sin(t * 7) : 0.03;

      fadeLb18(lb, ph); fitLabels79(lb, ph);
      hud.draw(p);
    },
  };
}
