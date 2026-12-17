import * as THREE from "three";
import { Kit, thread, bar, gear, helix, spiral, lathe, cyl, box, tube, rbox, extrude, sm, lerp, clamp, TAU } from "./mechanisms.js";
import { stepIdx, X_T, X_STEPS, xHeat, xKV, xRay, xOpen, xPass, xImg, makeXrayHud, U_T, U_STEPS, uGel, uSweep, makeUltrasoundHud, sonoImg } from "./medviz.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const S01 = (x) => sm(clamp(x, 0, 1));
function glowMat(c, o = 0.5) { return new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }); }
function glow(parent, geo, c, o) { const m = new THREE.Mesh(geo, glowMat(c, o)); m.renderOrder = 30; m.raycast = () => {}; parent.add(m); return m; }
function setEm(mat, color, k) { if (mat.userData.hl) return; mat.emissive.setRGB(color[0], color[1], color[2]); mat.emissiveIntensity = k; }
function own(K, id, mesh, parent) { mesh.userData.part = id; if (!K.parts[id]) K.group(id); (parent || K.group(id)).add(mesh); K.parts[id].meshes.push(mesh); return mesh; }
function label(parent, text, color, pos, w = 0.16) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 96; const g = c.getContext("2d");
  g.fillStyle = "rgba(10,16,28,0.8)"; g.strokeStyle = color; g.lineWidth = 6; g.beginPath(); g.roundRect(4, 4, 248, 88, 22); g.fill(); g.stroke();
  g.fillStyle = color; let fs = 46; g.font = "bold 46px system-ui, sans-serif"; while (g.measureText(text).width > 226 && fs > 20) { fs -= 2; g.font = "bold " + fs + "px system-ui, sans-serif"; } g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 128, 50);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, depthTest: false })); s.scale.set(w, w * 0.375, 1); s.position.copy(pos); s.renderOrder = 31; s.raycast = () => {}; parent.add(s); return s;
}
const fade = (s, on) => (s.material.opacity += ((on ? 1 : 0) - s.material.opacity) * 0.15);
function cutLathe(pts, seg = 72) { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg, Math.PI / 4, 1.5 * Math.PI); g.computeVertexNormals(); return g; }
function cutMesh(K, id, pts, key, parent, arg, seg) { const m = K.mat(id, key, arg); m.side = THREE.DoubleSide; const mesh = new THREE.Mesh(cutLathe(pts, seg), m); return own(K, id, mesh, parent); }
// fin block: fins spaced along x, spanning h (y) and d (z), plus copper tubes along x
function finBlock(K, id, parent, { w, h, d, n, tubes = 3, key = "steel", arg, tubeKey = "copper" }) {
  const g = new THREE.Group(); parent.add(g);
  for (let i = 0; i < n; i++) K.add(id, box(0.0025, h, d), key, g, arg).position.set(-w / 2 + (i + 0.5) * (w / n), 0, 0);
  for (let j = 0; j < tubes; j++) for (const dz of [-d * 0.25, d * 0.25]) K.add(id, cyl(0.0045, w + 0.02, 10).rotateZ(Math.PI / 2), tubeKey, g).position.set(0, -h / 2 + (j + 0.5) * (h / tubes), dz);
  for (const s of [-1, 1]) K.add(id, box(0.006, h + 0.01, d + 0.006), "steel", g).position.set(s * (w / 2 + 0.006), 0, 0);
  return g;
}
const flame = (parent, r, n, y, x0 = 0, z0 = 0, tilt = -0.5, big = 1) => { const out = []; const fG = new THREE.ConeGeometry(0.008 * big, 0.045 * big, 10, 1, true).translate(0, 0.0225 * big, 0), fI = new THREE.ConeGeometry(0.0045 * big, 0.024 * big, 8, 1, true).translate(0, 0.012 * big, 0);
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU; const g = new THREE.Group(); g.position.set(x0 + Math.cos(a) * r, y, z0 + Math.sin(a) * r); g.rotation.set(0, -a, tilt); parent.add(g); out.push({ g, o: glow(g, fG, 0x3a6bff, 0), i: glow(g, fI, 0x9fe8ff, 0), ph: Math.random() * 6 }); } return out; };
const setFlames = (fl, t, k) => { for (const f of fl) { const s = 1 + 0.18 * Math.sin(t * 14 + f.ph) + 0.1 * Math.sin(t * 23 + f.ph * 2); f.g.scale.set(1, s * (0.35 + 0.65 * k), 1); f.o.material.opacity = k * 0.55; f.i.material.opacity = k * 0.8; } };


// ---- extra helpers (v6A) ----
function inst(K, id, geo, key, parent, list, arg) { const m = new THREE.InstancedMesh(geo, K.mat(id, key, arg), list.length); const o = new THREE.Object3D();
  list.forEach((p, i) => { o.position.set(p[0], p[1], p[2]); o.rotation.set(p[3] || 0, p[4] || 0, p[5] || 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
  m.instanceMatrix.needsUpdate = true; return own(K, id, m, parent); }
const wavePts = (a, b, amp, n, axis = "y") => { const out = []; for (let i = 0; i <= n; i++) { const t = i / n; const p = [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; const s = Math.sin(t * n * 0.5 * Math.PI) * amp; if (axis === "y") p[1] += s; else p[2] += s; out.push(p); } return out; };
const spiralPts = (r, y0, y1, turns, n = 40, x0 = 0, z0 = 0, dir = 1) => { const out = []; for (let i = 0; i <= n; i++) { const t = i / n, a = dir * t * turns * TAU; out.push([x0 + Math.cos(a) * r, lerp(y0, y1, t), z0 + Math.sin(a) * r]); } return out; };
function cutLatheX(pts, seg = 64) { const g = cutLathe(pts, seg); g.rotateZ(-Math.PI / 2); return g; }


function stripeTex(c1 = "#2a3a5a", c2 = "#3a4c70") { const c = document.createElement("canvas"); c.width = 64; c.height = 64; const g = c.getContext("2d"); g.fillStyle = c1; g.fillRect(0, 0, 64, 64); g.fillStyle = c2; for (let i = 0; i < 8; i++) g.fillRect(0, i * 8, 64, 4); g.strokeStyle = "rgba(255,255,255,0.15)"; for (let i = 0; i < 64; i += 6) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 64); g.stroke(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; }
const zig = (a, b, n, amp) => { const out = [a]; for (let i = 1; i < n; i++) { const u = i / n; out.push([lerp(a[0], b[0], u) + (Math.random() - 0.5) * amp, lerp(a[1], b[1], u) + (Math.random() - 0.5) * amp, lerp(a[2], b[2], u) + (Math.random() - 0.5) * amp]); } out.push(b); return out; };

const CapsZ = (r, len) => new THREE.CapsuleGeometry(r, len, 4, 10).rotateX(Math.PI / 2);
function canvasTex(draw, w = 256, h = 256) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function screenMat(tex) { return new THREE.MeshBasicMaterial({ map: tex, color: 0x404040, toneMapped: false }); }
const FINGERS = [[-0.03, 0.035, 0.032, 2], [-0.014, 0.05, 0.04, 3], [0.002, 0.054, 0.042, 3], [0.018, 0.05, 0.04, 3], [0.032, 0.044, 0.034, 3]];
function radiographTex() { return canvasTex((g, w, h) => {
  g.fillStyle = "#04060a"; g.fillRect(0, 0, w, h);
  const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.7); gr.addColorStop(0, "#1a2028"); gr.addColorStop(1, "#04060a"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const X = (x) => w / 2 + x * 2600, Y = (z) => h * 0.72 - z * 2600;
  g.lineCap = "round"; g.strokeStyle = "rgba(120,130,140,0.55)"; g.lineWidth = 40; g.beginPath(); g.moveTo(X(0), Y(-0.05)); g.lineTo(X(0), Y(-0.01)); g.stroke();
  g.lineWidth = 30; for (const f of FINGERS) { g.beginPath(); g.moveTo(X(f[0]) , Y(0)); g.lineTo(X(f[0] * 1.2), Y(f[2] + 0.03)); g.stroke(); }
  g.fillStyle = "rgba(120,130,140,0.55)"; g.beginPath(); g.ellipse(X(0), Y(-0.005), 110, 80, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#f4f6f8"; g.shadowColor = "#ffffff"; g.shadowBlur = 6;
  for (const x of [-0.006, 0.006]) { g.lineWidth = 12; g.beginPath(); g.moveTo(X(x), Y(-0.06)); g.lineTo(X(x * 1.3), Y(-0.03)); g.stroke(); }
  for (let i = 0; i < 8; i++) { g.lineWidth = 7; g.beginPath(); g.arc(X(-0.02 + (i % 4) * 0.013), Y(-0.022 + Math.floor(i / 4) * 0.008), 5, 0, Math.PI * 2); g.stroke(); }
  for (const f of FINGERS) { const x0 = f[0] * 0.7, x1 = f[0] * 1.2; g.lineWidth = 9; g.beginPath(); g.moveTo(X(x0), Y(-0.012)); g.lineTo(X(lerp(x0, x1, 0.35)), Y(0.008)); g.stroke();
    const n = f[3]; for (let k = 0; k < n; k++) { const a = (k + 0.15) / n, b = (k + 0.85) / n; g.lineWidth = 8 - k; g.beginPath(); g.moveTo(X(lerp(x0, x1, 0.4 + a * 0.6)), Y(0.012 + a * f[2] * 0.95)); g.lineTo(X(lerp(x0, x1, 0.4 + b * 0.6)), Y(0.012 + b * f[2] * 0.95)); g.stroke(); } }
  g.shadowBlur = 0; g.fillStyle = "#9fb0c0"; g.font = "bold 14px system-ui"; g.fillText("R", 12, 22); g.fillText("DR 70kV", w - 74, h - 12);
}); }
function sonoTex() { return canvasTex((g, w, h) => {
  g.fillStyle = "#000"; g.fillRect(0, 0, w, h);
  const cx = w / 2, cy = 14, R0 = 18, R1 = h - 18, a0 = Math.PI / 2 - 0.62, a1 = Math.PI / 2 + 0.62;
  g.save(); g.beginPath(); g.arc(cx, cy, R1, a0, a1); g.arc(cx, cy, R0, a1, a0, true); g.closePath(); g.clip();
  const img = g.getImageData(0, 0, w, h), d = img.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const r = Math.hypot(x - cx, y - cy); let v = 40 + Math.random() * 70 * Math.exp(-r / 260);
    if (r > 40 && r < 52) v += 90; if (r > 52 && r < 110) v *= 0.6; if (r > 110 && r < 118) v += 70;
    const dv = Math.hypot((x - cx) * 0.8, y - 160); if (dv < 26) v = 6 + Math.random() * 8; else if (dv < 31) v += 120;
    const k = (y * w + x) * 4; d[k] = d[k + 1] = d[k + 2] = Math.min(255, v); d[k + 3] = 255; }
  g.putImageData(img, 0, 0); g.restore();
  g.strokeStyle = "#3a4a5a"; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, R1, a0, a1); g.stroke();
  g.fillStyle = "#7fd0ff"; g.font = "bold 13px system-ui"; g.fillText("B-MODE  7.5 MHz", 8, h - 8); g.fillStyle = "#c8d4e0"; for (let i = 1; i < 6; i++) g.fillRect(w - 10, i * 40, 5, 2);
}); }

// =============== Medical X-ray machine ===============
export function buildXrayMachine() {
  const K = new Kit(); const TY = 0.36, FX = 0.04, FY = TY - 0.03;
  const th = K.group("tubeHousing", K.root, true);
  K.add("tubeHousing", cutLatheX([[0.0, -0.17], [0.07, -0.17], [0.085, -0.15], [0.085, 0.15], [0.07, 0.17], [0.0, 0.17]], 64), "glass", th, 0x9aa8bc).position.set(0, TY, 0);
  for (const x of [-0.17, 0.17]) K.add("tubeHousing", cyl(0.072, 0.012, 48).rotateZ(Math.PI / 2), "dark", th).position.set(x, TY, 0);
  const oil = K.mat("tubeHousing", "clearPlastic", "oil"); oil.color.set(0xf0c060); oil.opacity = 0.22; oil.side = THREE.DoubleSide;
  own(K, "tubeHousing", new THREE.Mesh(cutLatheX([[0.0, -0.155], [0.074, -0.155], [0.074, 0.155], [0.0, 0.155]], 48), oil), th).position.set(0, TY, 0);
  K.add("tubeHousing", box(0.07, 0.012, 0.07), "dark", th).position.set(FX, TY - 0.088, 0);
  K.add("tubeHousing", box(0.03, 0.2, 0.03), "white", th).position.set(-0.13, TY + 0.17, 0);
  const env = K.group("envelope"); const eM = K.mat("envelope", "clearPlastic", "e"); eM.color.set(0xd8f0ff); eM.opacity = 0.3; eM.side = THREE.DoubleSide;
  own(K, "envelope", new THREE.Mesh(cutLatheX([[0.0, -0.13], [0.02, -0.13], [0.03, -0.1], [0.032, -0.06], [0.05, -0.02], [0.055, 0.05], [0.04, 0.09], [0.022, 0.1], [0.022, 0.14], [0.0, 0.14]], 64), eM), env).position.set(0, TY, 0);
  const ca = K.group("cathode"); K.add("cathode", cyl(0.006, 0.08, 12).rotateZ(Math.PI / 2), "steel", ca).position.set(-0.09, TY, 0);
  K.add("cathode", cyl(0.016, 0.022, 32, 0.02, true).rotateZ(Math.PI / 2), "steel", ca).position.set(-0.04, TY - 0.01, 0);
  K.add("cathode", cyl(0.02, 0.004, 32).rotateZ(Math.PI / 2), "steel", ca).position.set(-0.052, TY - 0.01, 0);
  const fil = K.add("cathode", helix(0.0035, 0.016, 6, 0.0009).rotateZ(Math.PI / 2), "tungsten", ca); fil.position.set(-0.042, TY - 0.01, 0);
  const filM = K.mat("cathode", "tungsten"); const filGlow = glow(ca, new THREE.SphereGeometry(0.011, 16, 10), 0xffa040, 0); filGlow.position.set(-0.034, TY - 0.01, 0);
  const an = K.group("anode"); const aG = new THREE.Group(); aG.position.set(FX + 0.01, TY, 0); an.add(aG);
  const dM = K.mat("anode", "dark", "w"); dM.color.set(0x8c8f96);
  K.add("anode", lathe([[0.0, -0.004], [0.045, -0.004], [0.045, 0.0], [0.012, 0.01], [0.0, 0.01]], 64).rotateZ(Math.PI / 2), "dark", aG, "w");
  K.add("anode", cyl(0.042, 0.002, 48, 0.034).rotateZ(-Math.PI / 2), "brass", aG).position.x = -0.006;
  for (let i = 0; i < 12; i++) K.add("anode", box(0.002, 0.004, 0.03), "steel", aG).rotation.x = (i / 12) * Math.PI;
  K.add("anode", cyl(0.005, 0.06, 12).rotateZ(Math.PI / 2), "steel", aG).position.x = 0.035;
  const spot = glow(K.root, new THREE.SphereGeometry(0.007, 12, 8), 0xfff0a0, 0); spot.position.set(FX - 0.004, FY + 0.003, 0);
  const ro = K.group("rotor"); const rG = new THREE.Group(); rG.position.set(FX + 0.075, TY, 0); ro.add(rG);
  K.add("rotor", cyl(0.016, 0.05, 32).rotateZ(Math.PI / 2), "copper", rG); for (let i = 0; i < 10; i++) K.add("rotor", box(0.052, 0.003, 0.004), "steel", rG).rotation.x = (i / 10) * Math.PI;
  for (const dx of [-0.016, 0, 0.016]) K.add("rotor", new THREE.TorusGeometry(0.032, 0.006, 10, 40).rotateY(Math.PI / 2), "copper", ro).position.set(FX + 0.075 + dx, TY, 0);
  const coilGlow = glow(ro, cyl(0.04, 0.052, 32, 0.04, true).rotateZ(Math.PI / 2), 0x5fb8ff, 0); coilGlow.position.set(FX + 0.075, TY, 0);
  const co = K.group("collimator"); const CY = TY - 0.13;
  for (const [w, d, x, z] of [[0.13, 0.012, 0, 0.06], [0.13, 0.012, 0, -0.06], [0.012, 0.13, 0.06, 0], [0.012, 0.13, -0.06, 0]]) K.add("collimator", box(w, 0.04, d), "white", co).position.set(FX + x, CY, z);
  const blades = []; for (const [sx, sz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const b = K.add("collimator", box(sx ? 0.05 : 0.11, 0.006, sx ? 0.11 : 0.05), "dark", co); b.userData.s = [sx, sz]; blades.push(b); }
  const pa = K.group("patient"); const tM = K.mat("patient", "clearPlastic", "t"); tM.color.set(0xcfe0f0); tM.opacity = 0.35;
  own(K, "patient", new THREE.Mesh(rbox(0.36, 0.01, 0.26, 0.004), tM), pa).position.set(FX, 0.1, 0);
  const hG = new THREE.Group(); hG.position.set(FX, 0.114, 0.0); pa.add(hG); const sk = K.mat("patient", "clearPlastic", "s"); sk.color.set(0xf2b89a); sk.opacity = 0.42;
  own(K, "patient", new THREE.Mesh(rbox(0.075, 0.016, 0.06, 0.007), sk), hG).position.set(0, 0, -0.005);
  own(K, "patient", new THREE.Mesh(CapsZ(0.016, 0.05), sk), hG).position.set(0, 0, -0.065);
  for (const f of FINGERS) { const m = own(K, "patient", new THREE.Mesh(CapsZ(0.0065, f[2]), sk), hG); m.position.set(f[0] * 1.05, 0, 0.026 + f[2] / 2); m.rotation.y = -f[0] * 2.2;
    const b = K.add("patient", cyl(0.0028, f[2] * 1.05, 8).rotateX(Math.PI / 2), "white", hG); b.position.copy(m.position); b.rotation.y = m.rotation.y;
    K.add("patient", cyl(0.0032, 0.045, 8).rotateX(Math.PI / 2), "white", hG).position.set(f[0] * 0.7, 0, 0.002); }
  for (const x of [-0.006, 0.006]) K.add("patient", cyl(0.004, 0.06, 8).rotateX(Math.PI / 2), "white", hG).position.set(x, 0, -0.07);
  const de = K.group("detector"); K.add("detector", rbox(0.3, 0.022, 0.24, 0.008), "dark", de).position.set(FX, 0.03, 0);
  K.add("detector", box(0.27, 0.004, 0.21), "black", de).position.set(FX, 0.042, 0);
  const rTex = radiographTex(); const scr = screenMat(rTex); const scrM = own(K, "detector", new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.2).rotateX(-Math.PI / 2), scr), de); scrM.position.set(FX, 0.0445, 0);
  K.add("detector", box(0.01, 0.006, 0.01), "red", de).position.set(FX + 0.13, 0.044, 0.105);
  const coneGeo = new THREE.ConeGeometry(1, 1, 4, 1, true).rotateY(Math.PI / 4).translate(0, -0.5, 0); const cone = glow(K.root, coneGeo, 0xa070ff, 0); cone.position.set(FX - 0.004, FY, 0);
  // v17: 6-step loop (40 s) + live 2D diagram — 1 heat filament · 2 high voltage · 3 hit spinning anode · 4 collimator · 5 through the body · 6 detector image
  let tcNow = 0, spin = 0, sp = 0; const phase = () => stepIdx(X_STEPS, tcNow);
  const cloud = []; for (let i = 0; i < 16; i++) { const m = glow(ca, new THREE.SphereGeometry(0.0021, 8, 6), 0x6fd0ff, 0); m.userData.ph = [Math.random() * 6, Math.random() * 6, Math.random() * 6]; cloud.push(m); }
  const heatGlow = glow(aG, cyl(0.048, 0.014, 48).rotateZ(Math.PI / 2), 0xff6a20, 0);
  const boneM = K.mat("patient", "white"), skM = sk;
  const cover = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.2).rotateX(-Math.PI / 2).translate(0, 0, -0.1), new THREE.MeshBasicMaterial({ color: 0x05070a, toneMapped: false })); cover.position.set(FX, 0.0452, 0.1); cover.raycast = () => {}; de.add(cover);
  const scanLine = glow(de, box(0.22, 0.002, 0.004), 0x9fe8ff, 0); scanLine.position.set(FX, 0.047, 0);
  K.flow({ pts: [[-0.036, TY - 0.01, 0], [-0.005, TY - 0.016, 0], [FX - 0.006, FY + 0.004, 0]], c0: 0x3ab8ff, n: 9, speed: 0.12, size: 0.012, active: () => (xKV(tcNow) > 20 ? 1 : 0) });
  K.flow({ pts: [[FX - 0.004, FY - 0.02, 0.0], [FX - 0.004, 0.06, 0.0]], c0: 0xa070ff, n: 8, speed: 0.12, size: 0.018, active: () => (tcNow >= 19 && xRay(tcNow) > 0.5 ? 1 : 0) });
  const CAMS = [[[-0.04, 0.35, 0], 0.075, [0.25, 0.35, 1]], [[0.0, 0.36, 0], 0.1, [0.25, 0.35, 1]], [[0.05, 0.35, 0], 0.085, [0.45, 0.4, 1]], [[0.04, 0.25, 0], 0.11, [0.35, 0.6, 1]], [[0.04, 0.14, 0], 0.12, [0.3, 0.75, 1]], [[0.04, 0.05, 0.02], 0.14, [0.1, 0.75, 1]]];
  const lb = [["1 HEAT → e⁻", "#ff8a2a"], ["2 40–150 kV", "#3ab8ff"], ["3 99% HEAT · 1% X-RAY", "#ff8a2a"], ["4 COLLIMATOR", "#a070ff"], ["5 BONE BLOCKS X-RAYS", "#a070ff"], ["6 BONE = WHITE", "#3ac46a"]].map(([txt, col], i) => { const [tg, r] = CAMS[i]; return label(K.root, txt, col, V(tg[0] - 0.7 * r, tg[1] + 0.38 * r, tg[2] + 0.25 * r), 0.9 * r); });
  const hud = makeXrayHud();
  return { K, closeup: "envelope", closeDir: [0.3, 0.35, 1.3], steps: X_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { tubeHousing: [0, 0.18, 0], envelope: [0, 0.1, 0.16], cathode: [-0.12, 0.08, 0.2], anode: [0.06, 0.1, 0.24], rotor: [0.18, 0.1, 0.12], collimator: [0, 0.02, 0.1], patient: [0, -0.02, 0.18], detector: [0, -0.1, 0] },
    animate(t) { const tc = ((t % X_T) + X_T) % X_T; tcNow = tc; const ph = phase();
      const heat = xHeat(tc), kv = xKV(tc), ray = xRay(tc), open = xOpen(tc), pass = xPass(tc), img = xImg(tc);
      const run = kv > 5 ? 1 : 0.12; sp += (run - sp) * 0.03; spin += sp * 0.45; aG.rotation.x = spin; rG.rotation.x = spin;
      coilGlow.material.opacity = kv > 5 ? 0.12 + sp * 0.22 : 0.04;
      setEm(filM, [1, 0.45, 0.1], 0.2 + heat * 2.6); filGlow.material.opacity = heat * (0.5 + 0.1 * Math.sin(t * 20));
      cloud.forEach((m, i) => { const [a, b, c] = m.userData.ph; const r = 0.004 + 0.006 * heat;
        if (kv > 20) { m.material.opacity = 0; return; }
        m.position.set(-0.03 + Math.abs(Math.sin(t * 1.3 + a)) * r * 1.4, TY - 0.01 + Math.sin(t * 1.7 + b) * r, Math.cos(t * 1.1 + c) * r); m.material.opacity = heat * 0.85; });
      spot.material.opacity = ray * (0.85 + 0.15 * Math.sin(t * 30));
      heatGlow.material.opacity = ray * (ph === 2 ? 0.45 + 0.15 * Math.sin(t * 6) : 0.22);
      oil.opacity = 0.22 + (ph === 2 ? 0.1 * ray * (0.5 + 0.5 * Math.sin(t * 3)) : 0);
      for (const b of blades) { const [sx, sz] = b.userData.s, o = 0.012 + 0.068 * open; b.position.set(FX + sx * (o + 0.025) * (sx ? 1 : 0), CY - 0.012, sz * (o + 0.025)); }
      const h = FY - 0.045, rr = 0.045 + 0.1 * open; cone.scale.set(rr * 0.75, h, rr * 0.7);
      cone.material.opacity = ray * (ph >= 3 ? 0.24 : 0.08) + (ray > 0.5 ? 0.04 * Math.sin(t * 25) : 0);
      setEm(boneM, [0.85, 0.8, 1], ph === 4 ? pass * (0.5 + 0.3 * Math.sin(t * 5)) : 0); skM.opacity = ph === 4 ? 0.3 : 0.42;
      cover.scale.z = ph === 5 ? 1 - img : 1; cover.visible = !(ph === 5 && img >= 1); scr.color.setScalar(ph === 5 ? 1 : 0.25);
      scanLine.material.opacity = ph === 5 && img < 1 ? 0.9 : 0; scanLine.position.z = -0.1 + 0.2 * img;
      lb.forEach((l, i) => (i === ph ? fade(l, true) : (l.material.opacity = 0)));
      hud.draw(tc);
    } };
}

// =============== Medical ultrasound machine ===============
export function buildUltrasoundMachine() {
  const K = new Kit(); const PX = -0.04, FY = 0.15, VY = 0.075;
  const ti = K.group("tissue"); const lay = [[0x8a2e2e, 0.0, 0.1, 0.55], [0xf0d27a, 0.1, 0.035, 0.4], [0xf2b89a, 0.135, 0.01, 0.55]];
  lay.forEach(([c, y, h, o], i) => { const m = K.mat("tissue", "clearPlastic", "L" + i); m.color.set(c); m.opacity = o; m.side = THREE.DoubleSide; own(K, "tissue", new THREE.Mesh(box(0.34, h, 0.12), m), ti).position.set(0.02, y + h / 2, -0.06); });
  const ta = K.group("target"); K.add("target", cyl(0.018, 0.15, 32, 0.018, true).rotateX(Math.PI / 2), "red", ta).position.set(PX, VY, -0.045);
  const bl = K.mat("target", "clearPlastic", "b"); bl.color.set(0xc01a2a); bl.opacity = 0.6; own(K, "target", new THREE.Mesh(cyl(0.015, 0.15, 24).rotateX(Math.PI / 2), bl), ta).position.set(PX, VY, -0.045);
  const om = K.mat("target", "clearPlastic", "o"); om.color.set(0x7a2a3a); om.opacity = 0.7; const org = own(K, "target", new THREE.Mesh(new THREE.SphereGeometry(0.04, 32, 20), om), ta); org.scale.set(1.3, 0.6, 1); org.position.set(0.1, 0.045, -0.05);
  const ge = K.group("gel"); const gM = K.mat("gel", "clearPlastic", "g"); gM.color.set(0x8fe0ff); gM.opacity = 0.5; own(K, "gel", new THREE.Mesh(new THREE.SphereGeometry(1, 32, 12, 0, TAU, 0, Math.PI / 2), gM), ge).scale.set(0.07, 0.01, 0.045); ge.children[0].position.set(PX, FY - 0.004, 0);
  const pr = K.group("probeShell", K.root, true); const PG = new THREE.Group(); PG.position.set(PX, FY, 0); pr.add(PG);
  K.add("probeShell", lathe([[0.0, 0.01], [0.055, 0.01], [0.058, 0.04], [0.05, 0.09], [0.03, 0.15], [0.022, 0.2], [0.0, 0.2]], 48).scale(1, 1, 0.5), "glass", PG, 0xd8e4f2);
  K.add("probeShell", cyl(0.012, 0.04, 16), "black", PG).position.y = 0.21;
  const cable = K.add("probeShell", tube([[PX, FY + 0.23, 0], [PX, FY + 0.29, 0], [0.05, FY + 0.3, -0.04], [0.16, 0.24, -0.08], [0.22, 0.12, -0.06]], 0.006, 60), "black", pr);
  const bk = K.group("backing"); K.add("backing", box(0.088, 0.026, 0.036), "black", bk).position.set(PX, FY + 0.045, 0); K.mat("backing", "black").color.set(0x3a3330);
  for (let i = 0; i < 6; i++) K.add("backing", cyl(0.0008, 0.05, 6), "copper", bk).position.set(PX - 0.03 + i * 0.012, FY + 0.07, 0.01);
  const pz = K.group("piezoArray"); const N = 16, els = [];
  for (let i = 0; i < N; i++) { const m = K.mat("piezoArray", "white", "p" + i); m.color.set(0xd8d2c0); m.emissive = new THREE.Color(0); const e = own(K, "piezoArray", new THREE.Mesh(box(0.0042, 0.012, 0.03), m), pz); e.position.set(PX - 0.0405 + i * 0.0054, FY + 0.026, 0); els.push(m); }
  K.add("piezoArray", box(0.088, 0.0015, 0.032), "brass", pz).position.set(PX, FY + 0.0325, 0);
  const pzGlow = glow(pz, box(0.09, 0.016, 0.034), 0x5fd8ff, 0); pzGlow.position.set(PX, FY + 0.026, 0);
  const le = K.group("lensLayer"); K.add("lensLayer", box(0.088, 0.006, 0.032), "orange", le).position.set(PX, FY + 0.017, 0); K.mat("lensLayer", "orange").color.set(0xd8b070);
  const lM = K.mat("lensLayer", "blue", "s"); lM.color.set(0x4a6a9a); lM.side = THREE.DoubleSide;
  own(K, "lensLayer", new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.034, 32, 1, false, -0.58, 1.16).rotateX(Math.PI / 2), lM), le).position.set(PX, FY + 0.014 + 0.08 * Math.cos(0.58) - 0.0, 0);
  K.add("lensLayer", box(0.088, 0.008, 0.034), "blue", le, "s").position.set(PX, FY + 0.01, 0);
  const mo = K.group("monitor"); const MG = new THREE.Group(); MG.position.set(0.25, 0.2, -0.04); MG.rotation.set(-0.12, -0.2, 0); mo.add(MG);
  K.add("monitor", rbox(0.2, 0.16, 0.014, 0.01), "black", MG); K.add("monitor", box(0.02, 0.11, 0.02), "dark", mo).position.set(0.25, 0.08, -0.05); K.add("monitor", rbox(0.1, 0.012, 0.08, 0.004), "dark", mo).position.set(0.25, 0.026, -0.05);
  const sTex = sonoTex(); const sM = screenMat(sTex); own(K, "monitor", new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.14), sM), MG).position.z = 0.0155;
  const mk = (c) => glow(K.root, new THREE.RingGeometry(0.96, 1, 48, 1, 0, 1), c, 0);
  const tx = [0, 1, 2].map(() => mk(0x3ad8ff)), rx = [0, 1, 2].map(() => mk(0xffb03a)); [...tx, ...rx].forEach((m) => (m.position.z = 0.002));
  const D = FY - (VY + 0.018);
  // v17: 6-step loop (40 s) + live 2D diagram — 1 gel · 2 voltage pulse · 3 into the body · 4 echoes return · 5 depth & brightness · 6 sweep the lines
  let tcNow = 0; const phase = () => stepIdx(U_STEPS, tcNow);
  { const c = document.createElement("canvas"); c.width = 320; c.height = 250; const g = c.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, 320, 250); g.drawImage(sonoImg(224), 48, 8, 224, 224); g.fillStyle = "#7fd0ff"; g.font = "bold 15px system-ui"; g.fillText("B-MODE  7.5 MHz", 8, 244); const tx2 = new THREE.CanvasTexture(c); tx2.colorSpace = THREE.SRGBColorSpace; sM.map = tx2; sM.needsUpdate = true; }
  const gelM = ge.children[0]; const bkGlow = glow(bk, box(0.092, 0.03, 0.04), 0x8a5aff, 0); bkGlow.position.set(PX, FY + 0.045, 0);
  const cover = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.14).translate(-0.09, 0, 0), new THREE.MeshBasicMaterial({ color: 0x000000, toneMapped: false })); cover.position.set(0.09, 0, 0.0162); cover.material.clippingPlanes = []; cover.raycast = () => {}; MG.add(cover);
  const sweep = glow(MG, box(0.003, 0.14, 0.002), 0x2ad0ff, 0); sweep.material.clippingPlanes = []; sweep.position.z = 0.0168;
  K.flow({ pts: [[PX - 0.005, FY + 0.13, 0.03], [PX - 0.005, FY + 0.075, 0.025], [PX, FY + 0.04, 0.02]], c0: 0xffd23a, n: 5, speed: 0.08, size: 0.01, active: () => (phase() === 1 ? 1 : 0) });
  K.flow({ pts: [[PX, FY + 0.04, 0.02], [PX - 0.005, FY + 0.075, 0.025], [PX - 0.005, FY + 0.13, 0.03]], c0: 0xffb03a, n: 5, speed: 0.08, size: 0.01, active: () => (phase() === 3 ? 1 : 0) });
  K.flow({ pts: [[0.05, FY + 0.3, -0.04], [0.16, 0.24, -0.08], [0.22, 0.12, -0.06]], c0: 0x3ac46a, n: 6, speed: 0.1, size: 0.012, active: () => (phase() >= 4 ? 1 : 0) });
  const CAMS = [[[-0.04, 0.15, 0], 0.09, [0.3, 0.45, 1]], [[-0.04, 0.18, 0], 0.07, [0.3, 0.35, 1]], [[-0.03, 0.11, -0.02], 0.12, [0.3, 0.3, 1]], [[-0.03, 0.11, -0.02], 0.12, [0.3, 0.3, 1]], [[0.1, 0.17, -0.02], 0.17, [0.2, 0.35, 1]], [[0.24, 0.2, -0.04], 0.13, [0.1, 0.25, 1]]];
  const lb = [["1 GEL: NO AIR GAP", "#1aa8e0"], ["2 PULSE > 2 MHz", "#e0b000"], ["3 1540 m/s → ECHOES", "#1aa8e0"], ["4 ECHO → MIC", "#f09a20"], ["5 DEPTH = v·t ÷ 2", "#f09a20"], ["6 B-MODE IMAGE", "#3ac46a"]].map(([txt, col], i) => { const [tg, r] = CAMS[i]; const dx = i === 5 ? -1.25 : -0.7, dy = i === 5 ? 0.5 : 0.38; return label(K.root, txt, col, V(tg[0] + dx * r, tg[1] + dy * r, tg[2] + 0.25 * r), 0.9 * r); });
  const hud = makeUltrasoundHud();
  return { K, closeup: "piezoArray", closeDir: [0.5, 0.35, 1.6], steps: U_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { probeShell: [0, 0.2, 0], backing: [0, 0.14, 0.12], piezoArray: [0, 0.09, 0.15], lensLayer: [0, 0.04, 0.17], gel: [0, 0.01, 0.12], tissue: [0, -0.06, -0.04], target: [0, -0.02, 0.14], monitor: [0.1, 0.04, -0.04] },
    animate(t) { const tc = ((t % U_T) + U_T) % U_T; tcNow = tc; const ph = phase(), gel = uGel(tc), sw = uSweep(tc);
      gelM.scale.set(0.07 * (0.15 + 0.85 * gel), 0.01 * Math.max(0.05, gel), 0.045 * (0.15 + 0.85 * gel)); gM.opacity = 0.15 + 0.4 * gel;
      const burst = ph === 1 ? (((tc - 6) % 1.5) < 0.6 ? 1 : 0.1) : 0;
      els.forEach((m, i) => { let k = 0, col = [0.2, 0.75, 1];
        if (ph === 1) k = burst * Math.max(0, Math.sin(t * 40 - i * 0.3));
        else if (ph === 2) k = 0.25 * Math.max(0, Math.sin(t * 14));
        else if (ph === 3) { k = 0.6 * Math.max(0, Math.sin(t * 9 - i * 0.4)); col = [1, 0.6, 0.15]; }
        else if (ph === 5) { const cur = Math.floor(sw * N); k = Math.abs(i - cur) <= 1 ? 1 : 0.05; }
        m.emissive.setRGB(col[0] * k, col[1] * k, col[2] * k); m.emissiveIntensity = 0.9; });
      pzGlow.material.opacity = ph === 1 ? 0.35 * burst : ph === 3 ? 0.15 : 0.03;
      bkGlow.material.opacity = ph === 1 ? 0.25 * (1 - burst) + 0.05 : 0;
      const txOn = ph === 2 || (ph === 1 && burst > 0.5), rxOn = ph === 3;
      tx.forEach((m, i) => { const u = (t * 0.55 + i / 3) % 1, r = 0.006 + u * D; m.scale.set(r, r, 1); m.position.set(PX, FY, 0.002); m.rotation.z = -Math.PI / 2 - 0.5; m.material.opacity = txOn ? 0.85 * (1 - u * 0.6) * (ph === 1 ? (u < 0.25 ? 1 : 0) : 1) : 0; });
      rx.forEach((m, i) => { const u = (t * 0.55 + i / 3 + 0.5) % 1, r = 0.004 + u * D; m.scale.set(r, r, 1); m.position.set(PX, VY + 0.018, 0.002); m.rotation.z = Math.PI / 2 - 0.5; m.material.opacity = rxOn ? 0.85 * (1 - u * 0.5) : 0; });
      sM.color.setScalar(ph >= 4 ? 1 : 0.35);
      cover.scale.x = ph === 5 ? Math.max(0.0001, 1 - sw) : 1; cover.visible = !(ph === 5 && sw >= 1);
      sweep.material.opacity = (ph === 5 && sw < 1) || ph === 4 ? 0.9 : 0; sweep.position.x = ph === 4 ? -0.09 + 0.18 * 0.45 : -0.09 + 0.18 * sw;
      lb.forEach((l, i) => (i === ph ? fade(l, true) : (l.material.opacity = 0)));
      hud.draw(tc);
    } };
}
