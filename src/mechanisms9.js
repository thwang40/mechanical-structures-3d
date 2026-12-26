import * as THREE from "three";
import { Kit, thread, gear, helix, spiral, lathe, cyl, box, tube, rbox, extrude, sm, lerp, clamp, TAU } from "./mechanisms.js";
import { stepIdx, BD_T, BD_STEPS, bidetState, makeBidetHud, TSF_T, TSF_STEPS, thermostaticState, makeThermostaticHud, WMR_T, WMR_STEPS, waterMeterState, makeWaterMeterHud, OCL_T, OCL_STEPS, chairLiftState, makeChairLiftHud, SCH_T, SCH_STEPS, softCloseHingeState, makeSoftCloseHingeHud } from "./medviz.js";
function mkLabel9(parent, text, color, x, y, z, w = 0.28) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 96; const g = c.getContext("2d");
  g.fillStyle = "rgba(10,16,28,0.82)"; g.strokeStyle = color; g.lineWidth = 6; g.beginPath(); g.roundRect(4, 4, 248, 88, 22); g.fill(); g.stroke();
  g.fillStyle = color; let fs = 42; g.font = "bold 42px system-ui, sans-serif"; while (g.measureText(text).width > 226 && fs > 18) { fs -= 2; g.font = "bold " + fs + "px system-ui, sans-serif"; } g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 128, 50);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, depthTest: false })); s.scale.set(w, w * 0.375, 1); s.position.set(x, y, z); s.renderOrder = 31; s.raycast = () => {}; parent.add(s); return s;
}
const fadeLb9 = (arr, ph) => arr.forEach((l, i) => { if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18; else l.material.opacity = 0; });

// ── v72 auto-sized, viewport-fitted step labels (same behaviour as v65 mkLabel65 / fitLabels65) ──
const LABEL_CAM72 = { cam: null };
function mkLabel72(parent, text, color, x, y, z, w = 0.24) {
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
  s.onBeforeRender = (renderer, scene, cam) => { LABEL_CAM72.cam = cam; };
  parent.add(s); return s;
}
const _lv72 = new THREE.Vector3(), _lr72 = new THREE.Vector3(), _lu72 = new THREE.Vector3();
function fitLabels72(arr, ph) {
  const cam = LABEL_CAM72.cam;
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
  _lr72.set(e[0], e[1], e[2]).normalize(); _lu72.set(e[4], e[5], e[6]).normalize();
  const tanH = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2);
  arr.forEach((l, i) => {
    if (!l.userData.base) l.userData.base = l.position.clone();
    l.position.copy(l.userData.base);
    if (i !== ph) return;
    l.updateWorldMatrix(true, false);
    l.getWorldPosition(_lv72);
    const dist = cam.position.distanceTo(_lv72);
    const wpp = (2 * dist * tanH) / H;
    const aspect = l.userData.aspect || 2.6;
    if (!l.userData.baseScale) l.userData.baseScale = l.scale.clone();
    l.scale.copy(l.userData.baseScale);
    let sw = l.scale.x;
    if (mob) { const want = Math.min(230, (x1 - x0) * 0.62) * wpp; if (sw < want) { const k = want / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; } }
    const maxW = (x1 - x0 - 6) * wpp; if (sw > maxW) { const k = maxW / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; }
    const hw = sw / 2, hh = sw / aspect / 2;
    const p = _lv72.clone().project(cam);
    const sx = (p.x + 1) / 2 * W, sy = (1 - p.y) / 2 * H;
    let dx = 0, dy = 0;
    if (sx - hw / wpp < x0) dx = x0 - (sx - hw / wpp);
    if (sx + hw / wpp > x1) dx = x1 - (sx + hw / wpp);
    if (sy - hh / wpp < y0) dy = (sy - hh / wpp) - y0;
    if (sy + hh / wpp > y1) dy = (sy + hh / wpp) - y1;
    if (dx || dy) {
      const wp = l.parent;
      const a = _lr72.clone().multiplyScalar(dx * wpp).addScaledVector(_lu72, dy * wpp);
      if (wp) { wp.updateWorldMatrix(true, false); const q = wp.getWorldQuaternion(new THREE.Quaternion()).invert(); a.applyQuaternion(q); const sc = wp.getWorldScale(new THREE.Vector3()); a.divide(sc); }
      l.position.add(a);
    }
  });
}

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const S01 = (x) => sm(clamp(x, 0, 1));
function glowMat(c, o = 0.5) { return new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }); }
function glow(parent, geo, c, o) { const m = new THREE.Mesh(geo, glowMat(c, o)); m.renderOrder = 30; m.raycast = () => {}; parent.add(m); return m; }
function setEm(mat, color, k) { if (mat.userData.hl) return; mat.emissive.setRGB(color[0], color[1], color[2]); mat.emissiveIntensity = k; }
function own(K, id, mesh, parent) { mesh.userData.part = id; if (!K.parts[id]) K.group(id); (parent || K.group(id)).add(mesh); K.parts[id].meshes.push(mesh); return mesh; }
function label(parent, text, color, pos, w = 0.16) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 96; const g = c.getContext("2d");
  g.fillStyle = "rgba(10,16,28,0.8)"; g.strokeStyle = color; g.lineWidth = 6; g.beginPath(); g.roundRect(4, 4, 248, 88, 22); g.fill(); g.stroke();
  g.fillStyle = color; g.font = "bold 46px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 128, 50);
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


function digitTex(n = 10) { const c = document.createElement("canvas"); c.width = 64; c.height = 64 * n; const g = c.getContext("2d"); g.fillStyle = "#f8f8f4"; g.fillRect(0, 0, 64, 64 * n); g.fillStyle = "#111"; g.font = "bold 50px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; for (let i = 0; i < n; i++) g.fillText(String(i), 32, 64 * i + 34); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

// =============== Smart bidet seat (v72 realistic) ===============
export function buildBidetSeat() {
  const K = new Kit(); const SY = 0.4;
  const screw72 = (id, parent, pos, axis = "y", r = 0.004) => {
    const g = new THREE.Group(); g.position.set(...pos); parent.add(g);
    if (axis === "z") g.rotation.x = Math.PI / 2; else if (axis === "-z") g.rotation.x = -Math.PI / 2; else if (axis === "x") g.rotation.z = -Math.PI / 2; else if (axis === "-x") g.rotation.z = Math.PI / 2;
    K.add(id, lathe([[0, 0], [r * 0.9, 0], [r, r * 0.35], [r, r * 0.7], [r * 0.8, r], [0, r]], 16), "steel", g);
    K.add(id, box(r * 1.7, r * 0.3, r * 0.25), "dark", g).position.y = r * 0.8;
  };
  // ── seat ring with moulded underside ribs, bumpers, hinge barrels and capacitive sensor pad; vitreous bowl with rim ──
  const se = K.group("seat", K.root, true);
  K.add("seat", new THREE.TorusGeometry(0.17, 0.035, 20, 72).rotateX(Math.PI / 2).scale(0.85, 0.6, 1.15), "glass", se, 0xeef2f6).position.set(0, SY, 0.04);
  K.add("seat", new THREE.TorusGeometry(0.17, 0.012, 10, 72).rotateX(Math.PI / 2).scale(0.85, 0.5, 1.15), "white", se, "under").position.set(0, SY - 0.022, 0.04);
  for (let i = 0; i < 4; i++) { const a = Math.PI * 0.25 + i * Math.PI * 0.5; K.add("seat", lathe([[0, 0], [0.012, 0], [0.012, 0.008], [0, 0.008]], 12), "dark", se).position.set(Math.cos(a) * 0.17 * 0.85, SY - 0.03, 0.04 + Math.sin(a) * 0.17 * 1.15); }
  for (const s of [-1, 1]) { K.add("seat", cyl(0.014, 0.03, 16).rotateZ(Math.PI / 2), "white", se).position.set(s * 0.07, SY + 0.005, -0.15); }
  K.add("seat", cyl(0.006, 0.17, 10).rotateZ(Math.PI / 2), "steel", se).position.set(0, SY + 0.005, -0.15); // hinge pin
  K.add("seat", rbox(0.03, 0.003, 0.05, 0.002), "steel", se, "sens").position.set(0.1, SY + 0.02, 0.0);
  K.add("seat", lathe([[0.1, 0.0], [0.14, 0.02], [0.2, 0.25], [0.21, 0.36], [0.19, 0.37]], 48).scale(0.85, 1, 1.15), "glass", se, 0xf4f4f0).position.set(0, 0.0, 0.04);
  K.add("seat", new THREE.TorusGeometry(0.2, 0.018, 12, 64).rotateX(Math.PI / 2).scale(0.85, 1, 1.15), "glass", se, 0xf4f4f0).position.set(0, 0.365, 0.04);
  // ── rear housing: moulded cover with parting line, ventilation slots, water inlet valve with strainer, mounting plate bolts ──
  const hs = K.group("housing", K.root, true);
  K.add("housing", rbox(0.42, 0.1, 0.17, 0.03), "glass", hs, 0xe6edf5).position.set(0, SY + 0.03, -0.23);
  K.add("housing", rbox(0.424, 0.004, 0.174, 0.002), "steel", hs, "seam").position.set(0, SY + 0.005, -0.23);
  for (let i = 0; i < 6; i++) K.add("housing", rbox(0.03, 0.005, 0.003, 0.002), "dark", hs).position.set(-0.16 + i * 0.025, SY + 0.05, -0.316);
  for (const s of [-1, 1]) screw72("housing", hs, [s * 0.18, SY + 0.03, -0.316], "-z", 0.004);
  K.add("housing", rbox(0.36, 0.008, 0.14, 0.004), "white", hs).position.set(0, SY - 0.025, -0.23); // base plate
  // inlet solenoid valve + strainer on the right rear
  K.add("housing", cyl(0.016, 0.04, 16), "white", hs).position.set(0.2, SY - 0.0, -0.3);
  K.add("housing", rbox(0.026, 0.03, 0.026, 0.004), "black", hs).position.set(0.2, SY + 0.03, -0.3);
  K.add("housing", cyl(0.01, 0.03, 12), "brass", hs).position.set(0.2, SY - 0.035, -0.3);
  K.add("housing", tube([[0.32, 0.25, -0.3], [0.25, SY - 0.05, -0.3], [0.2, SY - 0.05, -0.3]], 0.007, 16), "clearPlastic", hs, "hose");
  // ── side control panel: buttons with chrome bezels, LED indicators ──
  const pn = K.group("panel"); K.add("panel", rbox(0.06, 0.05, 0.22, 0.015), "white", pn).position.set(0.27, SY + 0.03, -0.08);
  [0x2a5fc8, 0xc8352e, 0x3ac46a, 0xf0a030].forEach((c, i) => { const b = K.add("panel", cyl(0.009, 0.01, 16), "white", pn, "b" + i); b.position.set(0.27, SY + 0.058, -0.16 + i * 0.045); K.mat("panel", "white", "b" + i).color.set(c);
    K.add("panel", new THREE.TorusGeometry(0.011, 0.0018, 6, 20).rotateX(Math.PI / 2), "steel", pn).position.set(0.27, SY + 0.056, -0.16 + i * 0.045); });
  for (let i = 0; i < 3; i++) K.add("panel", cyl(0.0025, 0.003, 8), "green", pn).position.set(0.292, SY + 0.056, -0.15 + i * 0.045);
  screw72("panel", pn, [0.302, SY + 0.03, -0.08], "x", 0.003);
  // ── instant ceramic heater: alumina tube, wound resistance wire, end caps with terminals, thermistor, mounting clips ──
  const ht = K.group("heater"); const hM = K.mat("heater", "white", "cer"); hM.color.set(0xe8dcc8);
  K.add("heater", cyl(0.025, 0.11, 32).rotateZ(Math.PI / 2), "white", ht, "cer").position.set(0.1, SY + 0.03, -0.26);
  const coil = K.add("heater", helix(0.027, 0.09, 9, 0.002).rotateZ(Math.PI / 2), "copper", ht); coil.position.set(0.145, SY + 0.03, -0.26);
  const hGlow = glow(ht, cyl(0.032, 0.1, 24).rotateZ(Math.PI / 2), 0xff5a2a, 0); hGlow.position.set(0.1, SY + 0.03, -0.26);
  for (const s of [-1, 1]) { K.add("heater", lathe([[0.006, 0], [0.028, 0], [0.028, 0.01], [0.012, 0.014], [0.006, 0.014]], 24).rotateZ(-s * Math.PI / 2), "white", ht).position.set(0.1 + s * 0.055, SY + 0.03, -0.26);
    K.add("heater", box(0.012, 0.003, 0.006), "brass", ht).position.set(0.1 + s * 0.072, SY + 0.045, -0.26); }
  K.add("heater", cyl(0.005, 0.012, 10), "steel", ht).position.set(0.1, SY + 0.058, -0.26); // thermistor
  for (const s of [-1, 1]) K.add("heater", new THREE.TorusGeometry(0.027, 0.003, 6, 20, Math.PI * 1.4).rotateY(Math.PI / 2), "steel", ht).position.set(0.1 + s * 0.035, SY + 0.03, -0.26);
  // ── bubble / aeration pump: motor can, pump volute with inlet & outlet, impeller ──
  const pp = K.group("pump"); const pR = new THREE.Group(); pR.position.set(-0.08, SY + 0.03, -0.26); pp.add(pR);
  K.add("pump", cyl(0.028, 0.05, 32), "blue", pp).position.set(-0.08, SY + 0.03, -0.26);
  K.add("pump", lathe([[0, 0], [0.03, 0], [0.03, 0.012], [0.02, 0.016], [0, 0.016]], 24), "blue", pp, "vol").position.set(-0.08, SY + 0.056, -0.26);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; const bl = K.add("pump", box(0.022, 0.004, 0.004), "steel", pR); bl.position.set(Math.cos(a) * 0.014, 0, Math.sin(a) * 0.014); bl.rotation.y = -a + 0.5; }
  K.add("pump", cyl(0.006, 0.02, 10), "steel", pR).position.y = 0.0;
  K.add("pump", cyl(0.008, 0.04, 12).rotateZ(Math.PI / 2), "white", pp).position.set(-0.12, SY + 0.03, -0.26);
  K.add("pump", tube([[0.04, SY + 0.03, -0.26], [-0.05, SY + 0.03, -0.26]], 0.007, 10), "clearPlastic", pp);
  for (const x of [-0.1, -0.06]) screw72("pump", pp, [x, SY + 0.072, -0.26], "y", 0.003);
  // ── telescoping nozzle: outer sleeve, inner wand with spray tip, toothed rack, pinion, drive motor, splash guard ──
  const nz = K.group("nozzle"); const slide = new THREE.Group(); nz.add(slide); const NY = SY - 0.02;
  K.add("nozzle", cyl(0.014, 0.2, 24).rotateX(Math.PI / 2), "steel", slide).position.set(-0.01, NY, -0.18);
  K.add("nozzle", cyl(0.016, 0.02, 24).rotateX(Math.PI / 2), "white", slide).position.set(-0.01, NY, -0.08);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; K.add("nozzle", cyl(0.0018, 0.003, 6).rotateX(Math.PI / 2), "dark", slide).position.set(-0.01 + Math.cos(a) * 0.008, NY + Math.sin(a) * 0.008, -0.069); } // spray holes
  K.add("nozzle", cyl(0.018, 0.16, 24, 0.015, true).rotateX(Math.PI / 2), "white", nz, "sleeve").position.set(-0.01, NY, -0.2); // guide sleeve
  K.add("nozzle", new THREE.TorusGeometry(0.017, 0.0025, 6, 20), "black", nz).position.set(-0.01, NY, -0.122); // wiper seal
  for (let i = 0; i < 12; i++) K.add("nozzle", box(0.008, 0.008, 0.008), "dark", slide).position.set(-0.01, NY + 0.018, -0.27 + i * 0.014);
  K.add("nozzle", box(0.008, 0.004, 0.17), "dark", slide).position.set(-0.01, NY + 0.013, -0.193);
  const pin = new THREE.Group(); pin.position.set(-0.01, NY + 0.038, -0.22); nz.add(pin); K.add("nozzle", gear(10, 0.004, 0.01).rotateY(Math.PI / 2), "brass", pin);
  K.add("nozzle", cyl(0.003, 0.03, 8).rotateX(Math.PI / 2), "steel", nz).position.set(-0.01, NY + 0.038, -0.22);
  K.add("nozzle", cyl(0.02, 0.03, 20).rotateZ(Math.PI / 2), "black", nz).position.set(-0.04, NY + 0.038, -0.22);
  K.add("nozzle", cyl(0.021, 0.003, 20).rotateZ(Math.PI / 2), "steel", nz).position.set(-0.056, NY + 0.038, -0.22);
  K.add("nozzle", rbox(0.05, 0.03, 0.06, 0.01), "glass", nz, 0xd8e8f8).position.set(-0.01, NY, -0.12);
  // ── dryer: centrifugal blower housing with inlet grille, fan wheel, PTC heater grid, outlet louvres ──
  const dr = K.group("dryer"); const df = new THREE.Group(); df.position.set(0.14, SY - 0.01, -0.16); dr.add(df);
  K.add("dryer", rbox(0.07, 0.05, 0.07, 0.012), "white", dr, "dh").position.set(0.14, SY - 0.01, -0.18);
  K.mat("dryer", "white", "dh").transparent = true; K.mat("dryer", "white", "dh").opacity = 0.5;
  for (let i = 0; i < 6; i++) K.add("dryer", box(0.024, 0.02, 0.003), "blue", df).rotation.set(0, 0, (i / 6) * Math.PI);
  K.add("dryer", cyl(0.006, 0.024, 10), "steel", df);
  K.add("dryer", cyl(0.022, 0.003, 20).rotateZ(Math.PI / 2), "black", dr).position.set(0.176, SY - 0.01, -0.18); // motor
  for (let i = 0; i < 4; i++) K.add("dryer", box(0.06, 0.003, 0.012), "dark", dr).position.set(0.14, SY - 0.03 + i * 0.012, -0.142);
  K.add("dryer", box(0.05, 0.03, 0.006), "orange", dr, "ptc").position.set(0.14, SY - 0.01, -0.2);
  for (let i = 0; i < 4; i++) K.add("dryer", box(0.046, 0.002, 0.008), "steel", dr).position.set(0.14, SY - 0.022 + i * 0.008, -0.2);
  // seat heating wire
  const sw = K.group("seatWire"); const wp = []; for (let i = 0; i <= 60; i++) { const a = (i / 60) * TAU; wp.push([Math.cos(a) * 0.17 * 0.85, SY - 0.005, 0.04 + Math.sin(a) * 0.17 * 1.15]); }
  const wM = K.mat("seatWire", "copper", "w"); K.add("seatWire", tube(wp, 0.003, 120), "copper", sw, "w");
  const wp2 = wp.map(([x, y, z]) => [x * 0.86, y - 0.004, 0.04 + (z - 0.04) * 0.86]); K.add("seatWire", tube(wp2, 0.0022, 120), "copper", sw, "w");
  // flows
  const st = { heat: 0, mix: 0, spray: 0, dry: 0, ext: 0 };
  K.flow({ pts: [[0.32, 0.25, -0.3], [0.25, SY - 0.02, -0.28], [0.17, SY + 0.03, -0.26], [0.04, SY + 0.03, -0.26]], c0: 0x3a8aff, c1: 0xff6a3a, n: 8, speed: 0.2, size: 0.016, active: () => st.heat + st.mix * 0.6 + st.spray * 0.6 });
  K.flow({ pts: [[-0.13, SY + 0.03, -0.26], [-0.08, SY + 0.03, -0.26], [-0.04, NY + 0.01, -0.24], [-0.01, NY, -0.2]], c0: 0xffffff, c1: 0xff9a6a, n: 6, speed: 0.15, size: 0.014, active: () => st.mix });
  const jet = new THREE.Group(); K.root.add(jet);
  K.flow({ parent: jet, pts: [[0, 0, 0], [0, 0.06, 0.06], [0, 0.1, 0.13]], c0: 0xffb08a, c1: 0xdff4ff, n: 6, speed: 0.4, size: 0.014, active: () => st.spray });
  for (const x of [-0.03, 0, 0.03]) K.flow({ pts: [[0.14 + x, SY - 0.01, -0.14], [0.08 + x, SY - 0.04, -0.02], [0.02 + x, SY - 0.02, 0.06]], c0: 0xff9a3a, c1: 0xffd23a, n: 4, speed: 0.15, size: 0.014, active: () => st.dry });
  const hud = makeBidetHud();
  const lb = [
    mkLabel72(K.root, "1 · SEAT SENSOR", "#3ae07a", 0.0, 0.66, 0.0, 0.28),
    mkLabel72(K.root, "2 · 38°C HEATER", "#f97316", 0.0, 0.66, 0.0, 0.28),
    mkLabel72(K.root, "3 · NOZZLE EXTEND", "#38bdf8", 0.0, 0.66, 0.0, 0.30),
    mkLabel72(K.root, "4 · AIR+H₂O JET", "#38bdf8", 0.0, 0.66, 0.0, 0.28),
    mkLabel72(K.root, "5 · SELF-RINSE", "#60a5fa", 0.0, 0.66, 0.0, 0.28),
    mkLabel72(K.root, "6 · WARM AIR DRY", "#fb923c", 0.0, 0.66, 0.0, 0.30),
  ];
  const CAMS = [
    [[0.0, SY, 0.08], 1.15, [0.95, 0.70, 1.35]],
    [[0.12, SY + 0.04, -0.20], 1.05, [1.05, 0.65, 1.20]],
    [[0.0, SY, -0.02], 0.98, [1.15, 0.55, 1.25]],
    [[0.0, SY + 0.02, 0.02], 0.96, [1.10, 0.55, 1.28]],
    [[0.0, SY, -0.08], 1.00, [1.15, 0.55, 1.20]],
    [[0.10, SY, 0.02], 1.10, [1.05, 0.65, 1.30]],
  ];
  return { K, closeup: "nozzle", closeDir: [1.6, 1.0, 1.6], steps: BD_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { seat: [0, -0.2, 0.15], housing: [0, 0.25, -0.1], panel: [0.25, 0.1, 0], heater: [0.15, 0.16, -0.15], pump: [-0.15, 0.16, -0.15], nozzle: [0, 0.05, 0.12], dryer: [0.25, -0.05, 0.05], seatWire: [0, -0.08, 0.15] },
    animate(t) {
      const p = ((t % BD_T) + BD_T) % BD_T, ph = stepIdx(BD_STEPS, p);
      const S = bidetState(p);
      st.heat = ph >= 1 && ph <= 4 ? 1 : 0;
      st.mix = ph === 3 || ph === 4 ? 1 : 0;
      st.spray = S.spray;
      st.dry = S.dry;
      const hk = (S.temp - 18) / 20;
      hGlow.material.opacity = hk * (0.35 + 0.1 * Math.sin(t * 6));
      setEm(wM, [1, 0.4, 0.1], 0.25 + 0.15 * Math.sin(t * 2));
      pR.rotation.y = (ph >= 2 && ph <= 4) ? t * 30 : 0;
      df.rotation.z = S.dry ? t * 30 : 0;
      const osc = S.spray ? Math.sin(t * 3.2) * 0.012 : 0;
      slide.position.z = S.ext * 0.13 + osc;
      pin.rotation.x = -(S.ext * 0.13 + osc) / 0.02;
      jet.position.set(-0.01, NY + 0.01, -0.08 + S.ext * 0.13 + osc);
      fadeLb9(lb, ph); fitLabels72(lb, ph); hud.draw(p);
    } };
}

// =============== Thermostatic shower mixer (v72 realistic) ===============
export function buildThermostaticFaucet() {
  const K = new Kit(); const Y = 0.3, R = 0.075, BL = 0.56;
  const screw72 = (id, parent, pos, axis = "y", r = 0.004) => {
    const g = new THREE.Group(); g.position.set(...pos); parent.add(g);
    if (axis === "z") g.rotation.x = Math.PI / 2; else if (axis === "-z") g.rotation.x = -Math.PI / 2; else if (axis === "x") g.rotation.z = -Math.PI / 2; else if (axis === "-x") g.rotation.z = Math.PI / 2;
    K.add(id, lathe([[0, 0], [r * 0.9, 0], [r, r * 0.35], [r, r * 0.7], [r * 0.8, r], [0, r]], 16), "steel", g);
    K.add(id, box(r * 1.7, r * 0.3, r * 0.25), "dark", g).position.y = r * 0.8;
  };
  // ── chrome body (cutaway shell with wall thickness), internal brass seats, threaded end caps, wall escutcheons ──
  const bd = K.group("body"); const bM = K.mat("body", "steel", "chrome"); bM.side = THREE.DoubleSide; bM.transparent = true; bM.opacity = 0.55; bM.depthWrite = false; bM.roughness = 0.15;
  own(K, "body", new THREE.Mesh(cutLatheX([[R, -BL / 2], [R + 0.006, -BL / 2], [R + 0.006, BL / 2], [R, BL / 2], [R, -BL / 2]], 64), bM), bd).position.set(0, Y, 0); bd.children.at(-1).renderOrder = 2;
  for (const x of [-0.06, 0.06]) { const w = K.add("body", cyl(R - 0.003, 0.008, 48, R - 0.003, true).rotateZ(Math.PI / 2), "brass", bd, "seat"); w.position.set(x, Y, 0); }
  // internal brass cartridge sleeve liner with port windows
  const lnM = K.mat("body", "brass", "liner"); lnM.side = THREE.DoubleSide; lnM.transparent = true; lnM.opacity = 0.35;
  own(K, "body", new THREE.Mesh(cutLatheX([[R - 0.004, -0.12], [R - 0.001, -0.12], [R - 0.001, 0.12], [R - 0.004, 0.12]]), lnM), bd).position.set(0, Y, 0);
  K.add("body", cyl(R + 0.004, 0.02, 48).rotateZ(Math.PI / 2), "steel", bd).position.set(-BL / 2, Y, 0);
  K.add("body", cyl(R + 0.01, 0.012, 6).rotateZ(Math.PI / 2), "steel", bd).position.set(-BL / 2 - 0.012, Y, 0); // hex end plug
  for (const s of [-1, 1]) { // decorative rings near the ends
    K.add("body", new THREE.TorusGeometry(R + 0.007, 0.003, 8, 48).rotateY(Math.PI / 2), "steel", bd).position.set(s * (BL / 2 - 0.03), Y, 0); }
  // wall plate behind, with fixing screws
  K.add("body", rbox(0.5, 0.3, 0.012, 0.01), "glass", bd, 0xe8edf3).position.set(0, Y - 0.08, -0.12);
  for (const [x, y] of [[-0.22, 0.04], [0.22, 0.04], [-0.22, -0.2], [0.22, -0.2]]) screw72("body", bd, [x, Y + y, -0.113], "z", 0.004);
  // ── inlets with union nuts, wall escutcheons and spring-loaded check valves ──
  const hi = K.group("hotInlet"); K.add("hotInlet", tube([[-0.14, Y - 0.25, -0.02], [-0.14, Y - 0.12, -0.02], [-0.14, Y - 0.07, 0]], 0.022, 20), "red", hi);
  K.add("hotInlet", cyl(0.03, 0.02, 24), "brass", hi).position.set(-0.14, Y - 0.2, -0.02);
  K.add("hotInlet", cyl(0.033, 0.022, 6), "brass", hi).position.set(-0.14, Y - 0.17, -0.02);
  K.add("hotInlet", lathe([[0.022, 0], [0.045, 0], [0.045, 0.006], [0.026, 0.014], [0.022, 0.014]], 32), "steel", hi).position.set(-0.14, Y - 0.25, -0.02);
  K.add("hotInlet", cyl(0.012, 0.006, 16), "dark", hi).position.set(-0.14, Y - 0.1, -0.02); // check valve poppet
  K.add("hotInlet", helix(0.008, 0.025, 4, 0.0015), "steel", hi).position.set(-0.14, Y - 0.13, -0.02);
  const ci = K.group("coldInlet"); K.add("coldInlet", tube([[0.14, Y - 0.25, -0.02], [0.14, Y - 0.12, -0.02], [0.14, Y - 0.07, 0]], 0.022, 20), "blue", ci);
  K.add("coldInlet", cyl(0.03, 0.02, 24), "brass", ci).position.set(0.14, Y - 0.2, -0.02);
  K.add("coldInlet", cyl(0.033, 0.022, 6), "brass", ci).position.set(0.14, Y - 0.17, -0.02);
  K.add("coldInlet", lathe([[0.022, 0], [0.045, 0], [0.045, 0.006], [0.026, 0.014], [0.022, 0.014]], 32), "steel", ci).position.set(0.14, Y - 0.25, -0.02);
  K.add("coldInlet", cyl(0.012, 0.006, 16), "dark", ci).position.set(0.14, Y - 0.1, -0.02);
  K.add("coldInlet", helix(0.008, 0.025, 4, 0.0015), "steel", ci).position.set(0.14, Y - 0.13, -0.02);
  // ── mixed outlet: elbow, union nut, shower hose connector ──
  const ou = K.group("outlet"); K.add("outlet", tube([[0, Y - 0.06, 0], [0, Y - 0.14, 0.02], [0, Y - 0.2, 0.08]], 0.02, 20), "steel", ou);
  K.add("outlet", cyl(0.035, 0.012, 32), "steel", ou).position.set(0, Y - 0.2, 0.085);
  K.add("outlet", cyl(0.026, 0.016, 6), "steel", ou).position.set(0, Y - 0.215, 0.088);
  K.add("outlet", helix(0.021, 0.03, 3, 0.002), "steel", ou).position.set(0, Y - 0.25, 0.095);
  // ── shuttle piston sleeve: brass spool with metering edges, O-ring grooves, flow slots ──
  const ps = K.group("piston"); const sleeve = new THREE.Group(); sleeve.position.set(0, Y, 0); ps.add(sleeve);
  K.add("piston", cyl(R - 0.006, 0.09, 48, R - 0.006, true).rotateZ(Math.PI / 2), "brass", sleeve, "sl");
  K.add("piston", cyl(R - 0.02, 0.012, 32).rotateZ(Math.PI / 2), "brass", sleeve, "sl");
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; K.add("piston", box(0.07, 0.008, 0.008), "dark", sleeve).position.set(0, Math.cos(a) * (R - 0.006), Math.sin(a) * (R - 0.006)); }
  for (const x of [-0.036, 0.036]) K.add("piston", new THREE.TorusGeometry(R - 0.006, 0.0025, 6, 40).rotateY(Math.PI / 2), "black", sleeve).position.x = x; // O-rings
  for (const x of [-0.045, 0.045]) K.add("piston", lathe([[R - 0.02, 0], [R - 0.005, 0], [R - 0.005, 0.004], [R - 0.02, 0.004]], 40).rotateZ(-Math.PI / 2), "brass", sleeve, "sl").position.x = x; // end flanges / metering edges
  // ── wax thermostatic element: copper cup, wax fill, rubber diaphragm, push rod, overload spring collar ──
  const wx = K.group("wax"); const wG = new THREE.Group(); wG.position.set(0.1, Y, 0); wx.add(wG);
  K.add("wax", cyl(0.022, 0.07, 32).rotateZ(Math.PI / 2), "copper", wG);
  K.add("wax", lathe([[0, 0], [0.022, 0], [0.022, 0.006], [0, 0.006]], 32).rotateZ(Math.PI / 2), "copper", wG).position.x = 0.035;
  K.add("wax", cyl(0.025, 0.008, 32).rotateZ(Math.PI / 2), "brass", wG).position.x = -0.036; // diaphragm cap
  const wM = K.mat("wax", "orange", "wax"); wM.color.set(0xf4e6b0);
  const waxCore = K.add("wax", cyl(0.016, 0.06, 24).rotateZ(Math.PI / 2), "orange", wG, "wax"); waxCore.position.x = 0.0;
  const push = K.add("wax", cyl(0.006, 0.08, 12).rotateZ(Math.PI / 2), "steel", wx); push.position.set(0.03, Y, 0);
  K.add("wax", cyl(0.009, 0.012, 12).rotateZ(Math.PI / 2), "steel", wx).position.set(0.066, Y, 0);
  // ── return spring with end seats ──
  const sp = K.group("spring"); const spr = K.add("spring", helix(0.03, 1, 8, 0.0035).rotateZ(Math.PI / 2), "steel", sp); spr.position.set(-0.05, Y, 0);
  K.add("spring", lathe([[0.012, 0], [0.034, 0], [0.034, 0.005], [0.012, 0.005]], 32).rotateZ(-Math.PI / 2), "brass", sp).position.set(-0.2, Y, 0);
  // ── temperature knob: knurled grip, index ring with scale ticks, 38°C safety stop button, spindle ──
  const kn = K.group("knob"); const knob = new THREE.Group(); knob.position.set(BL / 2 + 0.03, Y, 0); kn.add(knob);
  K.add("knob", cyl(0.07, 0.05, 48).rotateZ(Math.PI / 2), "steel", knob);
  K.add("knob", lathe([[0.05, 0], [0.071, 0], [0.071, 0.006], [0.05, 0.006]], 48).rotateZ(-Math.PI / 2), "steel", knob).position.x = 0.025;
  for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; K.add("knob", box(0.045, 0.006, 0.006), "steel", knob, "rib").position.set(0, Math.cos(a) * 0.07, Math.sin(a) * 0.07); }
  K.add("knob", box(0.004, 0.03, 0.008), "red", knob).position.set(0.027, 0.045, 0);
  K.add("knob", rbox(0.012, 0.012, 0.018, 0.003), "red", knob).position.set(0.0, 0.074, 0); // safety stop button
  K.add("knob", cyl(0.01, 0.13, 16).rotateZ(Math.PI / 2), "brass", kn).position.set(0.2, Y, 0);
  K.add("knob", new THREE.TorusGeometry(0.078, 0.004, 8, 48).rotateY(Math.PI / 2), "dark", kn).position.set(BL / 2 + 0.004, Y, 0); // index ring
  for (let i = 0; i < 10; i++) { const a = -0.9 + i * 0.2; K.add("knob", box(0.002, 0.008, 0.002), "white", kn).position.set(BL / 2 + 0.004, Y + Math.cos(a) * 0.084, Math.sin(a) * 0.084); }
  // flows
  let hotK = 1, coldK = 1, outK = 1;
  K.flow({ pts: [[-0.14, Y - 0.25, -0.02], [-0.14, Y - 0.1, -0.01], [-0.11, Y - 0.03, 0], [-0.06, Y, 0.04], [-0.02, Y - 0.03, 0.03], [0, Y - 0.08, 0.01], [0, Y - 0.18, 0.06]], c0: 0xff3a2a, c1: 0xff9a5a, n: 12, speed: 0.22, size: 0.016, active: () => hotK });
  K.flow({ pts: [[0.14, Y - 0.25, -0.02], [0.14, Y - 0.1, -0.01], [0.11, Y - 0.03, 0], [0.06, Y, -0.04], [0.02, Y - 0.03, -0.03], [0, Y - 0.08, -0.01], [0, Y - 0.18, 0.06]], c0: 0x2a7aff, c1: 0x9a8aff, n: 12, speed: 0.22, size: 0.016, active: () => coldK });
  K.flow({ pts: [[0, Y - 0.1, 0.01], [0, Y - 0.16, 0.04], [0, Y - 0.21, 0.09], [0, Y - 0.32, 0.12]], c0: 0xff8aa8, c1: 0xffb08a, n: 6, speed: 0.25, size: 0.018, active: () => outK });
  const hud = makeThermostaticHud();
  const lb = [
    mkLabel72(K.root, "1 · CHECK VALVES", "#38bdf8", 0.0, 0.58, 0.05, 0.28),
    mkLabel72(K.root, "2 · 38°C DIAL SET", "#f59e0b", 0.0, 0.58, 0.05, 0.28),
    mkLabel72(K.root, "3 · WAX SENSOR", "#fb923c", 0.0, 0.58, 0.05, 0.26),
    mkLabel72(K.root, "4 · COLD DROP!", "#38bdf8", 0.0, 0.58, 0.05, 0.26),
    mkLabel72(K.root, "5 · SHUTTLE CHOKE", "#ef4444", 0.0, 0.58, 0.05, 0.30),
    mkLabel72(K.root, "6 · 38°C ANTI-SCALD", "#3ae07a", 0.0, 0.58, 0.05, 0.30),
  ];
  const CAMS = [
    [[0.0, Y - 0.06, 0.0], 0.96, [0.4, 0.55, 2.1]],
    [[0.18, Y, 0.0], 0.85, [0.9, 0.55, 1.9]],
    [[0.06, Y, 0.0], 0.82, [0.5, 0.55, 1.9]],
    [[0.08, Y - 0.04, 0.0], 0.86, [0.6, 0.55, 1.9]],
    [[-0.02, Y, 0.0], 0.80, [0.35, 0.55, 1.9]],
    [[0.0, Y - 0.08, 0.04], 0.92, [0.45, 0.55, 2.0]],
  ];
  return { K, closeup: "wax", closeDir: [0.6, 0.8, 2.4], steps: TSF_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { body: [0, 0.25, -0.15], hotInlet: [-0.1, -0.15, 0], coldInlet: [0.1, -0.15, 0], outlet: [0, -0.12, 0.15], piston: [0, 0.0, 0.2], wax: [0.08, 0.0, 0.3], spring: [-0.15, 0, 0.2], knob: [0.2, 0, 0] },
    animate(t) {
      const p = ((t % TSF_T) + TSF_T) % TSF_T, ph = stepIdx(TSF_STEPS, p);
      const S = thermostaticState(p);
      knob.rotation.x = S.dial * 1.25;
      const sh = -0.026 * S.waxExp - 0.01 * S.dial;
      sleeve.position.x = sh;
      wG.position.x = 0.1 + sh * 0.3;
      push.position.x = 0.03 + sh;
      wG.scale.set(1 + S.waxExp * 0.28, 1, 1);
      wM.color.setRGB(0.96, lerp(0.9, 0.55, S.waxExp), lerp(0.69, 0.25, S.waxExp));
      spr.position.x = -0.045 + sh;
      spr.scale.set(0.225 + sh, 1, 1);
      coldK = S.coldP;
      hotK = S.shutoff ? 0 : Math.max(0.18, S.hotOpen * 1.8);
      outK = S.shutoff ? 0.08 : 1;
      fadeLb9(lb, ph); fitLabels72(lb, ph); hud.draw(p);
    } };
}

// =============== Mechanical water meter ===============
export function buildWaterMeter() {
  const K = new Kit(); const R = 0.15;
  const screw73 = (id, parent, pos, axis = "y", r = 0.004) => {
    const g = new THREE.Group(); g.position.set(...pos); parent.add(g);
    if (axis === "z") g.rotation.x = Math.PI / 2; else if (axis === "-z") g.rotation.x = -Math.PI / 2; else if (axis === "x") g.rotation.z = -Math.PI / 2; else if (axis === "-x") g.rotation.z = Math.PI / 2;
    K.add(id, lathe([[0, 0], [r * 0.9, 0], [r, r * 0.35], [r, r * 0.7], [r * 0.8, r], [0, r]], 16), "steel", g);
    K.add(id, box(r * 1.7, r * 0.3, r * 0.25), "dark", g).position.y = r * 0.8;
  };
  // ── cast brass body: lower wet chamber with cast foot & drain plug, bolted upper register housing, clamping ring & glass lens ──
  const bd = K.group("body");
  cutMesh(K, "body", [[0, 0], [R, 0], [R + 0.01, 0.02], [R + 0.01, 0.13], [R + 0.02, 0.14], [R + 0.02, 0.15], [R - 0.005, 0.15], [R - 0.005, 0.015], [0, 0.015]], "brass", bd);
  cutMesh(K, "body", [[R + 0.015, 0.15], [R + 0.015, 0.27], [R + 0.02, 0.28], [R - 0.005, 0.28], [R - 0.005, 0.15]], "brass", bd, "up");
  cutMesh(K, "body", [[0, -0.012], [R - 0.03, -0.012], [R - 0.025, -0.004], [R - 0.025, 0.0], [0, 0.0]], "brass", bd, "foot"); // cast foot pad
  K.add("body", cyl(0.014, 0.012, 6), "brass", bd).position.set(0.06, -0.016, -0.05); // bottom drain / frost plug (hex)
  // bolted flange between lower chamber and upper housing: flange ring + 8 hex bolts with washers
  cutMesh(K, "body", [[R + 0.012, 0.142], [R + 0.034, 0.142], [R + 0.034, 0.158], [R + 0.012, 0.158]], "brass", bd, "fl");
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.39; if (a > Math.PI / 4 + 0.05 && a < Math.PI / 4 + 1.5 * Math.PI - 0.05) {
    K.add("body", cyl(0.0065, 0.02, 6), "brass", bd).position.set(Math.cos(a) * (R + 0.024), 0.15, Math.sin(a) * (R + 0.024));
    K.add("body", cyl(0.009, 0.002, 16), "steel", bd).position.set(Math.cos(a) * (R + 0.024), 0.1595, Math.sin(a) * (R + 0.024)); } }
  // top clamping ring (bezel) holding the glass, with 4 screws
  cutMesh(K, "body", [[R - 0.012, 0.28], [R + 0.022, 0.28], [R + 0.022, 0.3], [R + 0.016, 0.306], [R - 0.012, 0.306]], "brass", bd, "bez");
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.5; if (a > Math.PI / 4 + 0.05 && a < Math.PI / 4 + 1.5 * Math.PI - 0.05) screw73("body", bd, [Math.cos(a) * (R + 0.006), 0.306, Math.sin(a) * (R + 0.006)], "y", 0.0035); }
  // hinged lid with hinge barrel (resting open at the back)
  K.add("body", cyl(0.006, 0.05, 12).rotateX(Math.PI / 2), "brass", bd).position.set(0, 0.3, -(R + 0.024));
  const lid = K.add("body", lathe([[0, 0], [R + 0.018, 0], [R + 0.018, 0.006], [R + 0.012, 0.009], [0, 0.009]], 48), "brass", bd); lid.position.set(0, 0.3, -(R + 0.03)); lid.rotation.x = -1.9;
  const lens = K.group("lens", K.root, true); K.add("lens", lathe([[R, 0.28], [R - 0.02, 0.3], [0, 0.305]], 48), "glass", lens, 0xe0f0ff);
  K.add("lens", new THREE.TorusGeometry(R - 0.004, 0.003, 8, 64).rotateX(Math.PI / 2), "black", lens).position.y = 0.281; // lens gasket
  // ── threaded pipe spuds with hex union coupling nuts, fibre washers and inlet strainer ──
  const pi = K.group("pipes");
  for (const s of [-1, 1]) {
    K.add("pipes", cyl(0.04, 0.2, 32).rotateZ(Math.PI / 2), "brass", pi).position.set(s * (R + 0.1), 0.07, 0);
    K.add("pipes", thread(0.042, 0.06, 0.008, 0.003).rotateZ(Math.PI / 2), "brass", pi).position.set(s * (R + 0.17), 0.07, 0);
    K.add("pipes", cyl(0.055, 0.03, 6).rotateZ(Math.PI / 2), "brass", pi).position.set(s * (R + 0.06), 0.07, 0); // cast hex boss
    // union coupling nut (hex) with knurled grip band, sitting on the spud thread, plus sealing washer
    K.add("pipes", cyl(0.058, 0.034, 6).rotateZ(Math.PI / 2), "brass", pi, "un").position.set(s * (R + 0.215), 0.07, 0);
    K.add("pipes", cyl(0.06, 0.012, 32).rotateZ(Math.PI / 2), "knurl", pi).position.set(s * (R + 0.215), 0.07, 0);
    K.add("pipes", new THREE.TorusGeometry(0.044, 0.003, 6, 24).rotateY(Math.PI / 2), "dark", pi).position.set(s * (R + 0.2), 0.07, 0);
    // cast reinforcing ribs from boss to body
    for (const dz of [-0.03, 0.03]) K.add("pipes", box(0.05, 0.012, 0.006), "brass", pi).position.set(s * (R + 0.03), 0.07, dz);
  }
  K.add("pipes", cyl(0.03, 0.03, 3).rotateZ(Math.PI / 2), "blue", pi).position.set(-(R + 0.02), 0.13, 0.04);
  // inlet strainer: conical mesh basket with rim seated in the inlet boss
  const str = K.add("pipes", cyl(0.03, 0.05, 20, 0.012, true).rotateZ(-Math.PI / 2), "steel", pi, "strainer"); str.position.set(-(R + 0.1), 0.07, 0); K.mat("pipes", "steel", "strainer").side = THREE.DoubleSide; K.mat("pipes", "steel", "strainer").wireframe = true;
  K.add("pipes", new THREE.TorusGeometry(0.031, 0.003, 6, 24).rotateY(Math.PI / 2), "brass", pi).position.set(-(R + 0.076), 0.07, 0);
  // ── measuring chamber jet ring: moulded ring with tangential inlet nozzles and upper outlet ports ──
  const jt = K.group("jets"); const jM = K.mat("jets", "white", "ring"); jM.color.set(0x8ab0d8); jM.side = THREE.DoubleSide;
  own(K, "jets", new THREE.Mesh(cutLathe([[0.11, 0.02], [0.11, 0.12]]), jM), jt);
  own(K, "jets", new THREE.Mesh(cutLathe([[0.104, 0.02], [0.104, 0.12]]), jM), jt);
  for (const yy of [0.02, 0.12]) own(K, "jets", new THREE.Mesh(cutLathe([[0.104, yy], [0.124, yy], [0.124, yy + 0.004], [0.104, yy + 0.004]]), jM), jt); // top/bottom flanges of the ring
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.2; if (a > Math.PI / 4 && a < Math.PI / 4 + 1.5 * Math.PI) {
    const b = K.add("jets", cyl(0.009, 0.03, 12, 0.009, true).rotateZ(Math.PI / 2), "white", jt, "noz"); b.position.set(Math.cos(a) * 0.113, 0.055, Math.sin(a) * 0.113); b.rotation.y = -a + 0.6 + Math.PI / 2; K.mat("jets", "white", "noz").side = THREE.DoubleSide;
    const o = K.add("jets", box(0.014, 0.012, 0.01), "dark", jt); o.position.set(Math.cos(a + 0.3) * 0.111, 0.105, Math.sin(a + 0.3) * 0.111); o.rotation.y = -a; } } // outlet ports near top
  // chamber floor with central pivot jewel seat
  K.add("jets", cyl(0.108, 0.006, 48), "white", jt, "flr").position.y = 0.02; K.mat("jets", "white", "flr").color.set(0x8ab0d8);
  // ── multi-vane impeller: hub, 8 radial vanes with ribs, stainless spindle on jewel bearing, drive dog to lower magnet ──
  const im = K.group("impeller"); const imp = new THREE.Group(); imp.position.y = 0.07; im.add(imp);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; const v = K.add("impeller", box(0.075, 0.07, 0.006), "white", imp, "v"); v.position.set(Math.cos(a) * 0.05, 0, Math.sin(a) * 0.05); v.rotation.y = -a;
    const rb = K.add("impeller", box(0.07, 0.004, 0.009), "white", imp, "v"); rb.position.set(Math.cos(a) * 0.05, 0.036, Math.sin(a) * 0.05); rb.rotation.y = -a; }
  K.mat("impeller", "white", "v").color.set(0xf0c040);
  K.add("impeller", lathe([[0, -0.04], [0.018, -0.04], [0.02, -0.034], [0.02, 0.034], [0.018, 0.04], [0, 0.04]], 24), "white", imp, "v");
  K.add("impeller", cyl(0.004, 0.13, 12), "steel", imp).position.y = 0.02;
  K.add("impeller", lathe([[0, 0], [0.007, 0], [0.007, 0.006], [0.003, 0.009], [0, 0.009]], 12), "ruby", imp).position.y = -0.046; // jewel pivot
  K.add("impeller", cyl(0.009, 0.012, 16), "steel", jt).position.y = 0.024; // fixed jewel cup on chamber floor (jets)
  // ── dividing plate (dry/wet separation) with O-ring groove and central magnet well ──
  const pl = K.group("plate"); K.add("plate", cyl(R - 0.004, 0.008, 64), "brass", pl, "pl").position.y = 0.15; K.mat("plate", "brass", "pl").color.set(0xc89a40);
  K.add("plate", new THREE.TorusGeometry(R - 0.012, 0.003, 6, 64).rotateX(Math.PI / 2), "black", pl).position.y = 0.1455;
  K.add("plate", cyl(0.036, 0.012, 32, 0.036, true), "brass", pl, "pl").position.y = 0.14; // magnet well hanging into wet side
  K.add("plate", cyl(0.036, 0.003, 32), "brass", pl, "pl").position.y = 0.1345;
  // ── magnetic coupling: lower (wet) and upper (dry) 4-pole magnets in carriers ──
  const mg = K.group("magnets"); const lowM = new THREE.Group(); lowM.position.y = 0.135; mg.add(lowM); const upM = new THREE.Group(); upM.position.y = 0.168; mg.add(upM);
  for (const g of [lowM, upM]) { K.add("magnets", cyl(0.03, 0.014, 32, 0.03, false).translate(0, 0, 0), "red", g).scale.set(1, 1, 1); K.add("magnets", box(0.03, 0.0145, 0.06), "blue", g).position.x = -0.015;
    K.add("magnets", cyl(0.032, 0.004, 32), "white", g).position.y = g === lowM ? -0.008 : 0.008; }
  K.add("magnets", cyl(0.003, 0.05, 8), "steel", upM).position.y = 0.02; // dry spindle up to gear train
  const field = []; for (let i = 0; i < 3; i++) { const f = glow(mg, new THREE.TorusGeometry(0.02 + i * 0.008, 0.0015, 6, 32, Math.PI).rotateY(Math.PI / 2), 0xff4ad8, 0); f.position.set(0, 0.151, 0); f.rotation.z = Math.PI / 2; field.push(f); }
  // ── reduction gear train between brass gear plates, with pinion shafts and bushings ──
  const gr = K.group("gears"); const gears = []; const gp = [[0, 0.19, 0, 12, 1], [0.045, 0.19, 0.0, 24, -0.5], [0.045, 0.205, 0, 10, -0.5], [0.08, 0.205, 0.03, 20, 0.25], [0.08, 0.22, 0.03, 10, 0.25], [0.05, 0.22, 0.065, 22, -0.11]];
  gp.forEach(([x, y, z, n, k], i) => { const g = K.add("gears", gear(n, 0.0035, 0.006).rotateX(Math.PI / 2), i % 2 ? "brass" : "white", gr, i % 2 ? undefined : "pg"); g.position.set(x, y, z); gears.push([g, k]);
    K.add("gears", cyl(0.0022, 0.07, 8), "steel", gr).position.set(x, 0.2, z); });
  for (const [x, z] of [[0, 0], [0.045, 0], [0.08, 0.03], [0.05, 0.065]]) for (const yy of [0.181, 0.232]) K.add("gears", cyl(0.0045, 0.004, 10), "brass", gr).position.set(x, yy, z);
  // gear plates (lower & upper) with pillar posts
  K.add("gears", cyl(0.125, 0.004, 48), "brass", gr, "gpl").position.set(0.03, 0.178, 0.02); K.mat("gears", "brass", "gpl").color.set(0xc89a40);
  cutMesh(K, "gears", [[0.0, 0.232], [0.12, 0.232], [0.12, 0.236], [0.0, 0.236]], "brass", gr, "gpl").position.set(0.03, 0, 0.02);
  for (const a of [0.6, 2.4, 4.2]) { const x = 0.03 + Math.cos(a) * 0.112, z = 0.02 + Math.sin(a) * 0.112; K.add("gears", cyl(0.0035, 0.056, 8), "brass", gr).position.set(x, 0.206, z); screw73("gears", gr, [x, 0.236, z], "y", 0.003); }
  // ── register: dial plate, 5-drum odometer with frame, sweep pointer dials and leak-star ──
  const rg = K.group("register"); K.add("register", cyl(R - 0.01, 0.006, 64), "white", rg).position.y = 0.245;
  for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU; const tk = K.add("register", box(i % 5 ? 0.004 : 0.008, 0.001, 0.0012), "black", rg); tk.position.set(Math.cos(a) * (R - 0.018), 0.2485, Math.sin(a) * (R - 0.018)); tk.rotation.y = -a; }
  const dTex = digitTex(); const rollers = []; const rM = new THREE.MeshPhysicalMaterial({ map: dTex, roughness: 0.4 });
  for (let i = 0; i < 5; i++) { const g = new THREE.CylinderGeometry(0.016, 0.016, 0.018, 32, 1, true).rotateZ(Math.PI / 2); const m = own(K, "register", new THREE.Mesh(g, rM), rg); m.position.set(-0.05 + i * 0.022, 0.262, -0.04); rollers.push(m); }
  K.add("register", cyl(0.002, 0.12, 8).rotateZ(Math.PI / 2), "steel", rg).position.set(-0.006, 0.262, -0.04); // drum axle
  for (const x of [-0.066, 0.054]) K.add("register", box(0.003, 0.036, 0.034), "brass", rg).position.set(x, 0.262, -0.04); // odometer frame cheeks
  K.add("register", box(0.12, 0.004, 0.03), "black", rg).position.set(-0.006, 0.278, -0.04);
  for (let i = 0; i < 4; i++) K.add("register", box(0.0008, 0.0042, 0.026), "steel", rg).position.set(-0.039 + i * 0.022, 0.2785, -0.04); // window dividers
  const dial = new THREE.Group(); dial.position.set(0.0, 0.252, 0.06); rg.add(dial);
  for (let i = 0; i < 4; i++) K.add("register", box(0.05, 0.003, 0.008), "red", dial).rotation.y = (i / 4) * Math.PI;
  K.add("register", cyl(0.004, 0.006, 10), "brass", dial).position.y = 0.001;
  K.add("register", new THREE.TorusGeometry(0.03, 0.0012, 6, 40).rotateX(Math.PI / 2), "black", rg).position.set(0, 0.2485, 0.06);
  for (const [x, z] of [[0.08, -0.02], [-0.08, 0.04], [0.06, 0.07]]) { const p = new THREE.Group(); p.position.set(x, 0.252, z); rg.add(p); K.add("register", box(0.022, 0.003, 0.004), "red", p).position.x = 0.011;
    K.add("register", cyl(0.0025, 0.005, 8), "brass", p); K.add("register", new THREE.TorusGeometry(0.02, 0.001, 6, 32).rotateX(Math.PI / 2), "black", rg).position.set(x, 0.2485, z); rollers.push(p); }
  // flows
  let flowK = 1, swirlK = 1;
  K.flow({ pts: [[-(R + 0.25), 0.07, 0], [-(R + 0.02), 0.07, 0], [-0.12, 0.07, 0.04], [-0.07, 0.07, 0.07]], c0: 0x3a8aff, n: 8, speed: 0.2, size: 0.018, active: () => flowK });
  for (let k = 0; k < 3; k++) { const ph = k * 2.1; const pts = []; for (let i = 0; i <= 20; i++) { const a = ph + (i / 20) * 1.4 * Math.PI; pts.push([Math.cos(a) * 0.09, 0.07, Math.sin(a) * 0.09]); } K.flow({ pts, c0: 0x6ac8ff, n: 5, speed: 0.15, size: 0.014, active: () => swirlK }); }
  K.flow({ pts: [[0.07, 0.07, -0.07], [0.12, 0.07, -0.04], [R + 0.02, 0.07, 0], [R + 0.25, 0.07, 0]], c0: 0x3a8aff, n: 8, speed: 0.2, size: 0.018, active: () => flowK });
  const hud = makeWaterMeterHud();
  const lb = [
    mkLabel72(K.root, "1 · INLET STRAINER", "#38bdf8", -0.2, 0.47, 0.0, 0.28),
    mkLabel72(K.root, "2 · MULTI-JETS", "#60a5fa", 0.0, 0.47, 0.0, 0.26),
    mkLabel72(K.root, "3 · IMPELLER SPIN", "#f59e0b", 0.0, 0.47, 0.0, 0.28),
    mkLabel72(K.root, "4 · N⇄S DRY WALL", "#e879f9", 0.0, 0.47, 0.0, 0.28),
    mkLabel72(K.root, "5 · GEAR ODOMETER", "#3ae07a", 0.0, 0.49, 0.0, 0.28),
    mkLabel72(K.root, "6 · ★ LEAK STAR", "#ef4444", 0.0, 0.49, 0.0, 0.26),
  ];
  const CAMS = [
    [[-0.08, 0.10, 0.0], 0.88, [1.0, 0.65, 1.8]],
    [[0.0, 0.09, 0.0], 0.78, [1.1, 0.55, 1.7]],
    [[0.0, 0.10, 0.0], 0.75, [1.2, 0.6, 1.7]],
    [[0.0, 0.16, 0.0], 0.76, [1.2, 0.65, 1.8]],
    [[0.0, 0.24, 0.0], 0.78, [0.9, 1.05, 1.5]],
    [[0.0, 0.26, 0.04], 0.76, [0.7, 1.25, 1.3]],
  ];
  let ang = 0, pt = 0;
  return { K, closeup: "magnets", closeDir: [1.4, 0.9, 2.0], steps: WMR_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { body: [0, 0, 0], lens: [0, 0.45, 0], pipes: [0, -0.12, 0], jets: [0, -0.05, 0.25], impeller: [0, 0.0, 0.42], plate: [0, 0.1, 0.25], magnets: [0.25, 0.12, 0.2], gears: [0, 0.28, 0.2], register: [0, 0.36, 0] },
    animate(t) {
      const p = ((t % WMR_T) + WMR_T) % WMR_T, ph = stepIdx(WMR_STEPS, p);
      const S = waterMeterState(p);
      const dt = Math.max(0, Math.min(0.1, t - pt)); pt = t;
      const w = (S.rpm / 420) * 8.5;
      ang += w * dt;
      imp.rotation.y = ang; lowM.rotation.y = ang; upM.rotation.y = ang;
      gears.forEach(([g, k]) => (g.rotation.y = ang * k));
      dial.rotation.y = -ang * (S.leak ? 1.8 : 0.5);
      rollers.forEach((r, i) => { if (r.isMesh) { const sp = Math.pow(0.1, 4 - i); r.rotation.x = -(ang * 0.4 * sp) % TAU; } else r.rotation.y = -ang * (0.08 / (i - 4)); });
      flowK = S.leak ? 0.25 : Math.max(0.2, S.flow / 14);
      swirlK = S.leak ? 0.2 : (ph >= 1 ? 1 : 0.4);
      field.forEach((f, i) => (f.material.opacity = ph === 3 ? 0.55 + 0.3 * Math.sin(t * 6 + i) : 0));
      fadeLb9(lb, ph); fitLabels72(lb, ph); hud.draw(p);
    } };
}

// =============== Office chair gas lift ===============
export function buildOfficeChairLift() {
  const K = new Kit();
  // ── 5-star nylon base: ribbed legs with reinforcing webs, caster sockets, twin-wheel casters with axles and stems ──
  const bs = K.group("base");
  for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; const g = new THREE.Group(); g.rotation.y = -a; bs.add(g);
    K.add("base", rbox(0.3, 0.035, 0.05, 0.015), "black", g).position.set(0.17, 0.06, 0);
    for (const s of [-1, 1]) K.add("base", box(0.27, 0.022, 0.004), "black", g).position.set(0.17, 0.045, s * 0.022); // underside ribs
    K.add("base", box(0.26, 0.004, 0.036), "dark", g).position.set(0.17, 0.079, 0); // top stiffening web
    K.add("base", lathe([[0.0, 0], [0.03, 0], [0.03, 0.04], [0.024, 0.045], [0, 0.045]], 20), "black", g).position.set(0.31, 0.035, 0); // caster socket boss
    K.add("base", cyl(0.006, 0.03, 10), "steel", g).position.set(0.31, 0.03, 0); // caster stem
    for (const s of [-1, 1]) { K.add("base", cyl(0.022, 0.012, 20).rotateX(Math.PI / 2), "dark", g).position.set(0.31, 0.022, s * 0.012); // twin wheels
      K.add("base", cyl(0.012, 0.013, 16).rotateX(Math.PI / 2), "black", g).position.set(0.31, 0.022, s * 0.012); }
    K.add("base", cyl(0.004, 0.04, 8).rotateX(Math.PI / 2), "steel", g).position.set(0.31, 0.022, 0); // axle
    for (const s of [-1, 1]) K.add("base", box(0.004, 0.03, 0.003), "black", g).position.set(0.31 + s * 0.0, 0.034, s * 0.02); // fork cheeks
    K.add("base", rbox(0.03, 0.012, 0.044, 0.004), "black", g).position.set(0.31, 0.046, 0); // caster hood
  }
  K.add("base", lathe([[0.0, 0.035], [0.062, 0.035], [0.064, 0.045], [0.058, 0.1], [0.046, 0.108], [0.0, 0.108]], 40), "black", bs); // central hub
  for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + 0.3; K.add("base", box(0.03, 0.03, 0.006), "black", bs).position.set(Math.cos(a) * 0.058, 0.06, Math.sin(a) * 0.058); }
  // ── outer telescopic cover column (cutaway) with top guide bushing and bottom retaining ring ──
  const cl = K.group("column"); cutMesh(K, "column", [[0.042, 0.06], [0.042, 0.36], [0.036, 0.36], [0.036, 0.06]], "dark", cl);
  cutMesh(K, "column", [[0.036, 0.335], [0.047, 0.335], [0.047, 0.362], [0.034, 0.362], [0.034, 0.35], [0.036, 0.35]], "black", cl, "bush"); // guide bushing collar
  cutMesh(K, "column", [[0.042, 0.06], [0.05, 0.06], [0.05, 0.075], [0.042, 0.075]], "black", cl, "ring");
  // ── fixed piston rod: polished chrome rod, tapered bottom spigot in hub, piston head with seal & glide rings ──
  const pn = K.group("piston"); K.add("piston", cyl(0.007, 0.25, 16), "steel", pn, "rod").position.y = 0.175; K.mat("piston", "steel", "rod").roughness = 0.1;
  K.add("piston", lathe([[0, 0], [0.012, 0], [0.012, 0.012], [0.007, 0.02], [0.007, 0.03], [0, 0.03]], 16), "steel", pn).position.y = 0.04; // tapered spigot
  K.add("piston", cyl(0.014, 0.004, 20), "steel", pn).position.y = 0.052; // retaining clip washer
  K.add("piston", cyl(0.026, 0.016, 32), "dark", pn).position.y = 0.3; K.add("piston", new THREE.TorusGeometry(0.026, 0.003, 8, 32).rotateX(Math.PI / 2), "black", pn).position.y = 0.3;
  K.add("piston", new THREE.TorusGeometry(0.0255, 0.0022, 6, 32).rotateX(Math.PI / 2), "orange", pn).position.y = 0.305; // piston glide ring
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.4; K.add("piston", cyl(0.0025, 0.017, 6), "dark", pn).position.set(Math.cos(a) * 0.018, 0.3, Math.sin(a) * 0.018); } // piston flow orifices
  // moving assembly
  const mov = new THREE.Group(); K.root.add(mov);
  // ── pressure tube (cutaway) with wall thickness, bottom rod guide/seal cartridge, top welded cap ──
  const cy = K.group("cylinder", mov); cutMesh(K, "cylinder", [[0.034, 0.14], [0.034, 0.52], [0.0, 0.52], [0, 0.515], [0.031, 0.515], [0.031, 0.145], [0.008, 0.145], [0.008, 0.14]], "steel", cy, "cyl");
  cutMesh(K, "cylinder", [[0.008, 0.14], [0.035, 0.14], [0.035, 0.158], [0.009, 0.158], [0.009, 0.15], [0.008, 0.15]], "dark", cy, "guide"); // rod guide & seal cartridge
  cutMesh(K, "cylinder", [[0.0095, 0.146], [0.012, 0.146], [0.012, 0.152], [0.0095, 0.152]], "black", cy, "seal"); // rod lip seal
  cutMesh(K, "cylinder", [[0.034, 0.505], [0.037, 0.505], [0.037, 0.522], [0.0, 0.522], [0, 0.505]], "steel", cy, "cap"); // top cap
  // outer decorative shroud tube (cutaway, dark) sliding in the column
  const shM = K.mat("cylinder", "black", "shroud"); shM.side = THREE.DoubleSide;
  own(K, "cylinder", new THREE.Mesh(cutLathe([[0.0355, 0.2], [0.0395, 0.2], [0.0395, 0.5], [0.0355, 0.5], [0.0355, 0.2]], 48), shM), cy);
  const gM = K.mat("cylinder", "clearPlastic", "gasU"); gM.color.set(0x5ad8ff); gM.opacity = 0.35; gM.side = THREE.DoubleSide;
  const gL = K.mat("cylinder", "clearPlastic", "gasL"); gL.color.set(0x3a8aff); gL.opacity = 0.45; gL.side = THREE.DoubleSide;
  const upper = own(K, "cylinder", new THREE.Mesh(cutLathe([[0, 0], [0.029, 0], [0.029, 1], [0, 1]], 40), gM), cy); upper.renderOrder = 2;
  const lower = own(K, "cylinder", new THREE.Mesh(cutLathe([[0.008, 0], [0.029, 0], [0.029, 1], [0.008, 1]], 40), gL), cy); lower.renderOrder = 2;
  // ── bypass channel: formed tube along the pressure-tube wall with brazed end fittings into lower & upper chambers ──
  const bp = K.group("bypass", mov); K.add("bypass", tube([[-0.0, 0.16, 0.0], [-0.02, 0.18, -0.02], [-0.027, 0.35, -0.012], [-0.02, 0.5, -0.01], [0, 0.505, 0]], 0.003, 40), "copper", bp);
  K.add("bypass", cyl(0.005, 0.012, 10).rotateZ(Math.PI / 2), "brass", bp).position.set(-0.004, 0.162, 0);
  K.add("bypass", cyl(0.005, 0.012, 10), "brass", bp).position.set(0.0, 0.506, 0);
  for (const yy of [0.26, 0.44]) K.add("bypass", new THREE.TorusGeometry(0.0045, 0.0012, 6, 12).rotateX(Math.PI / 2), "steel", bp).position.set(-0.026, yy, -0.015); // retaining clips
  // ── release valve: spring-loaded pin with seal, valve body, actuating lever on pivot bracket with plastic paddle ──
  const vl = K.group("valve", mov); const pinG = new THREE.Group(); vl.add(pinG);
  K.add("valve", cyl(0.004, 0.05, 12), "brass", pinG).position.y = 0.53; K.add("valve", cyl(0.008, 0.006, 16), "black", pinG).position.y = 0.508;
  K.add("valve", helix(0.006, 0.018, 4, 0.001), "steel", vl).position.y = 0.524; // valve return spring
  K.add("valve", lathe([[0.0045, 0], [0.011, 0], [0.011, 0.022], [0.009, 0.024], [0.0045, 0.024]], 20), "brass", vl).position.y = 0.52; // valve body
  K.add("valve", new THREE.TorusGeometry(0.0055, 0.0012, 6, 16).rotateX(Math.PI / 2), "black", vl).position.y = 0.521;
  const lev = new THREE.Group(); lev.position.set(0.03, 0.56, 0.0); vl.add(lev); K.add("valve", rbox(0.22, 0.012, 0.016, 0.005), "steel", lev).position.set(0.1, 0, 0); K.add("valve", rbox(0.05, 0.022, 0.03, 0.01), "black", lev).position.set(0.22, 0, 0);
  K.add("valve", cyl(0.004, 0.03, 10).rotateX(Math.PI / 2), "steel", vl).position.set(0.03, 0.56, 0); // lever pivot pin
  for (const s of [-1, 1]) K.add("valve", box(0.026, 0.03, 0.003), "steel", vl).position.set(0.03, 0.545, s * 0.012); // pivot bracket ears
  K.add("valve", box(0.03, 0.003, 0.026), "steel", vl).position.set(0.03, 0.53, 0);
  // ── seat: moulded seat pan with underside ribs, tilt mechanism plate with bolts, tapered gas-lift socket, backrest ──
  const se = K.group("seat", mov, true); K.add("seat", rbox(0.46, 0.05, 0.44, 0.06).rotateX(Math.PI / 2), "glass", se, 0x2a3240).position.y = 0.6;
  K.add("seat", rbox(0.42, 0.4, 0.04, 0.08), "glass", se, 0x2a3240).position.set(0, 0.85, -0.22);
  K.add("seat", box(0.2, 0.02, 0.18), "dark", se).position.y = 0.567; K.add("seat", cyl(0.045, 0.03, 24, 0.04), "dark", se).position.y = 0.545;
  K.add("seat", lathe([[0.036, 0], [0.046, 0], [0.05, 0.03], [0.04, 0.03]], 24), "dark", se).position.y = 0.525; // tapered socket receiving cylinder top
  for (const [x, z] of [[-0.08, -0.07], [0.08, -0.07], [-0.08, 0.07], [0.08, 0.07]]) { K.add("seat", cyl(0.005, 0.012, 6), "steel", se).position.set(x, 0.556, z); }
  for (const s of [-1, 1]) K.add("seat", box(0.4, 0.012, 0.006), "dark", se).position.set(0, 0.572, s * 0.14); // seat pan ribs
  K.add("seat", rbox(0.06, 0.16, 0.04, 0.01), "dark", se).position.set(0, 0.7, -0.2); // backrest support bracket
  // flows
  const st = { rise: 0, sink: 0 };
  K.flow({ parent: mov, pts: [[-0.0, 0.16, 0.0], [-0.02, 0.18, -0.02], [-0.027, 0.35, -0.012], [-0.02, 0.5, -0.01], [0, 0.505, 0]], c0: 0x3a8aff, c1: 0x5ad8ff, n: 8, speed: 0.3, size: 0.012, active: () => st.sink });
  K.flow({ parent: mov, pts: [[0, 0.505, 0], [-0.02, 0.5, -0.01], [-0.027, 0.35, -0.012], [-0.02, 0.18, -0.02], [-0.0, 0.16, 0.0]], c0: 0x5ad8ff, c1: 0x3a8aff, n: 8, speed: 0.3, size: 0.012, active: () => st.rise });
  for (const x of [-0.12, 0, 0.12]) K.flow({ parent: mov, pts: [[x, 0.78, 0.05], [x, 0.66, 0.05]], c0: 0xff6a3a, n: 2, speed: 0.06, size: 0.022, active: () => st.sink });
  K.flow({ parent: mov, pts: [[0.05, 0.4, 0.06], [0.05, 0.47, 0.06]], c0: 0x5ad8ff, n: 2, speed: 0.08, size: 0.016, active: () => st.rise });
  const hud = makeChairLiftHud();
  const lb = [
    mkLabel72(K.root, "1 · N₂ 18 bar", "#38bdf8", 0.0, 1.50, 0.0, 0.26),
    mkLabel72(K.root, "2 · BYPASS OPEN", "#3ae07a", 0.0, 1.50, 0.0, 0.28),
    mkLabel72(K.root, "3 · ▲ GAS LIFT", "#5ad8ff", 0.0, 1.50, 0.0, 0.26),
    mkLabel72(K.root, "4 · ▼ BODY LOAD", "#fb923c", 0.0, 1.50, 0.0, 0.28),
    mkLabel72(K.root, "5 · LOCKED RIGID", "#3ae07a", 0.0, 1.50, 0.0, 0.28),
    mkLabel72(K.root, "6 · OIL CUSHION", "#f59e0b", 0.0, 1.50, 0.0, 0.28),
  ];
  const CAMS = [
    [[0.0, 0.36, 0.0], 1.25, [1.2, 0.45, 1.9]],
    [[0.06, 0.50, 0.0], 0.95, [1.2, 0.45, 1.8]],
    [[0.0, 0.46, 0.0], 1.20, [1.1, 0.45, 1.9]],
    [[0.0, 0.48, 0.0], 1.22, [1.1, 0.45, 1.9]],
    [[0.0, 0.42, 0.0], 1.10, [1.2, 0.45, 1.85]],
    [[0.0, 0.28, 0.0], 1.05, [1.2, 0.45, 1.85]],
  ];
  return { K, closeup: "valve", closeDir: [1.4, 0.6, 2.0], steps: OCL_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { base: [0, -0.1, 0], column: [-0.2, 0, 0.1], piston: [0.2, 0, 0.12], cylinder: [0, 0.12, 0.25], bypass: [-0.15, 0.12, 0.25], valve: [0.15, 0.35, 0.1], seat: [0, 0.45, 0] },
    animate(t) {
      const p = ((t % OCL_T) + OCL_T) % OCL_T, ph = stepIdx(OCL_STEPS, p);
      const S = chairLiftState(p);
      st.rise = ph === 2 ? 1 : 0;
      st.sink = ph === 3 ? 1 : 0;
      const lift = ((S.height - 46) / 10) * 0.09;
      mov.position.y = lift;
      lev.rotation.z = S.valve * 0.22;
      pinG.position.y = -S.valve * 0.012;
      const pY = 0.308 - lift, top = 0.515, bot = 0.145;
      upper.position.y = pY; upper.scale.y = Math.max(0.001, top - pY);
      lower.position.y = bot; lower.scale.y = Math.max(0.001, pY - 0.016 - bot);
      fadeLb9(lb, ph); fitLabels72(lb, ph); hud.draw(p);
    } };
}

// =============== Soft-close cabinet hinge ===============
export function buildSoftCloseHinge() {
  const K = new Kit(); K.root.rotation.y = -Math.PI / 2; const Y = 0.25, PV = V(-0.005, 0, 0.032);
  const screw73 = (id, parent, pos, axis = "y", r = 0.004) => {
    const g = new THREE.Group(); g.position.set(...pos); parent.add(g);
    if (axis === "z") g.rotation.x = Math.PI / 2; else if (axis === "-z") g.rotation.x = -Math.PI / 2; else if (axis === "x") g.rotation.z = -Math.PI / 2; else if (axis === "-x") g.rotation.z = Math.PI / 2;
    K.add(id, lathe([[0, 0], [r * 0.9, 0], [r, r * 0.35], [r, r * 0.7], [r * 0.8, r], [0, r]], 16), "steel", g);
    K.add(id, box(r * 1.7, r * 0.3, r * 0.25), "dark", g).position.y = r * 0.8;
  };
  // ── cabinet side panel & shelf (semi-transparent) with edge banding and pre-drilled mounting holes ──
  const cb = K.group("cabinet", K.root, true);
  K.add("cabinet", box(0.03, 0.34, 0.42), "glass", cb, 0xe8d8b8).position.set(-0.015, Y, -0.2);
  K.add("cabinet", box(0.4, 0.03, 0.42), "glass", cb, 0xe8d8b8).position.set(0.2, Y - 0.17, -0.2);
  K.add("cabinet", box(0.002, 0.34, 0.004), "white", cb).position.set(0.0005, Y, 0.009); // front edge banding
  for (const z of [-0.105, -0.055]) K.add("cabinet", cyl(0.0025, 0.012, 8).rotateZ(Math.PI / 2), "dark", cb).position.set(-0.0, Y, z);
  const dr = K.group("door", K.root, true); const door = new THREE.Group(); door.position.set(PV.x, Y, PV.z); dr.add(door);
  K.add("door", box(0.48, 0.34, 0.03), "glass", door, 0xd8c8a0).position.set(0.22, 0, 0.015);
  K.add("door", rbox(0.012, 0.12, 0.026, 0.004), "steel", door).position.set(0.42, 0, 0.043); // bar handle
  for (const yy of [-0.045, 0.045]) K.add("door", cyl(0.004, 0.014, 10).rotateX(Math.PI / 2), "steel", door).position.set(0.42, yy, 0.036);
  // ── 35 mm hinge cup: drawn steel cup with flange, fixing wings with countersunk screw holes, riveted link pivots ──
  const cpG = K.group("cup"); const cup = new THREE.Group(); door.add(cup); cup.position.set(0.075, 0, 0);
  cutMesh(K, "cup", [[0.0, 0.016], [0.0335, 0.016], [0.0335, 0.0], [0.0365, 0.0], [0.0365, -0.002], [0.031, -0.002], [0.031, 0.013], [0, 0.013]], "steel", cup, "c", 48);
  cup.children.forEach((m) => m.rotation.x = Math.PI / 2);
  for (const s of [-1, 1]) { K.add("cup", rbox(0.03, 0.004, 0.022, 0.003), "steel", cup).position.set(0.004, s * 0.045, -0.002);
    screw73("cup", cup, [0.006, s * 0.05, 0.0005], "z", 0.004);
    K.add("cup", cyl(0.0035, 0.03, 10), "dark", cup).position.set(-0.012, s * 0.0 + (s * 0.014), 0.012); } // link pivot rivets in cup wall
  K.add("cup", box(0.03, 0.03, 0.002), "steel", cup).position.set(-0.02, 0, 0.004); // cup neck joining the arm
  // ── mounting plate on cabinet side: stamped plate with slotted holes, cam adjustment screw, clip-on lugs ──
  const bpG = K.group("baseplate"); K.add("baseplate", rbox(0.014, 0.09, 0.08, 0.006), "steel", bpG).position.set(0.007, Y, -0.08);
  K.add("baseplate", rbox(0.004, 0.07, 0.05, 0.003), "dark", bpG).position.set(0.015, Y, -0.08);
  for (const z of [-0.105, -0.055]) { K.add("baseplate", cyl(0.006, 0.01, 16).rotateZ(Math.PI / 2), "dark", bpG).position.set(0.015, Y, z);
    screw73("baseplate", bpG, [0.016, Y, z], "x", 0.0045);
    K.add("baseplate", rbox(0.002, 0.012, 0.022, 0.002), "steel", bpG).position.set(0.0145, Y, z); } // slotted washer plates
  K.add("baseplate", cyl(0.005, 0.012, 12).rotateZ(Math.PI / 2), "brass", bpG).position.set(0.015, Y + 0.03, -0.08);
  screw73("baseplate", bpG, [0.017, Y + 0.03, -0.08], "x", 0.004); // overlay adjustment screw
  for (const yy of [-0.04, 0.04]) K.add("baseplate", box(0.012, 0.006, 0.02), "steel", bpG).position.set(0.018, Y + yy, -0.08); // clip lugs
  // ── 4-bar linkage: cranked outer arm & inner link of formed steel with side flanges, pivot pins ──
  const ar = K.group("arms"); const B1 = V(0.02, Y + 0.015, -0.045), B2 = V(0.03, Y - 0.015, -0.06);
  const armGeo = rbox(0.016, 0.01, 1, 0.004).translate(0, 0, 0.5);
  const a1 = new THREE.Group(), a2 = new THREE.Group(); a1.position.copy(B1); a2.position.copy(B2); ar.add(a1, a2);
  const arm1 = K.add("arms", armGeo, "steel", a1); const arm2 = K.add("arms", armGeo.clone(), "steel", a2, "a2"); K.mat("arms", "steel", "a2").color.set(0xa8b0bc);
  // side flanges are children of the scaled arm mesh (local z 0..1) so they stretch with the link
  for (const m of [arm1, arm2]) for (const s of [-1, 1]) { const f = new THREE.Mesh(box(0.0025, 0.012, 0.8), m.material); f.position.set(s * 0.0085, 0.008, 0.5); f.userData.part = "arms"; m.add(f); K.parts.arms.meshes.push(f);
    for (const zz of [0.06, 0.94]) { const e = new THREE.Mesh(cyl(0.0075, 0.02, 14).rotateZ(Math.PI / 2), m.material); e.position.set(0, 0, zz); e.userData.part = "arms"; m.add(e); K.parts.arms.meshes.push(e); } }
  K.add("arms", rbox(0.03, 0.05, 0.06, 0.008), "steel", ar).position.set(0.022, Y, -0.05); // hinge arm body clipped on plate
  for (const s of [-1, 1]) K.add("arms", box(0.026, 0.046, 0.003), "steel", ar).position.set(0.022, Y, -0.05 + s * 0.03);
  for (const p of [B1, B2]) { K.add("arms", cyl(0.005, 0.03, 12), "dark", ar).position.copy(p);
    for (const s of [-1, 1]) K.add("arms", cyl(0.0065, 0.002, 12), "steel", ar).position.set(p.x, p.y + s * 0.015, p.z); } // rivet heads
  screw73("arms", ar, [0.038, Y + 0.012, -0.05], "x", 0.004); // depth adjustment screw on arm
  // ── closing spring: torsion/compression spring between arm and link ──
  const sp = K.group("spring"); const spr = K.add("spring", helix(0.007, 0.03, 6, 0.0012).rotateX(Math.PI / 2), "blued", sp); spr.position.set(0.025, Y, -0.04);
  K.add("spring", cyl(0.003, 0.036, 8), "steel", sp).position.set(0.025, Y, -0.025); // spring guide pin
  for (const s of [-1, 1]) { const hk = K.add("spring", new THREE.TorusGeometry(0.004, 0.0012, 6, 12, Math.PI * 1.5), "blued", sp); hk.position.set(0.025 + s * 0.0, Y + s * 0.008, -0.04 + (s > 0 ? 0.0 : 0.03)); }
  // ── hydraulic damper: cylinder clipped on the outer arm, piston with orifice, rod, silicone oil ──
  const dm = K.group("damper"); const dG = new THREE.Group(); dG.position.copy(B1).add(V(0, 0.022, 0)); dm.add(dG);
  const dM = K.mat("damper", "clearPlastic", "dc"); dM.color.set(0xb0b8c8); dM.opacity = 0.5;
  own(K, "damper", new THREE.Mesh(cyl(0.008, 0.05, 20).rotateX(Math.PI / 2), dM), dG).position.z = 0.03;
  K.add("damper", lathe([[0, 0], [0.0085, 0], [0.0085, 0.004], [0.003, 0.005], [0, 0.005]], 16).rotateX(Math.PI / 2), "dark", dG).position.z = 0.055; // end cap
  K.add("damper", new THREE.TorusGeometry(0.0082, 0.0015, 6, 16), "steel", dG).position.z = 0.006; // rod seal gland
  for (const s of [-1, 1]) K.add("damper", box(0.003, 0.014, 0.012), "steel", dG).position.set(s * 0.009, -0.012, 0.03); // clip legs to arm
  const oilM = K.mat("damper", "clearPlastic", "oil"); oilM.color.set(0xf0c040); oilM.opacity = 0.6;
  const oil = own(K, "damper", new THREE.Mesh(cyl(0.006, 1, 16).rotateX(Math.PI / 2).translate(0, 0, 0.5), oilM), dG); oil.position.z = 0.01; oil.renderOrder = 2;
  const dp = K.add("damper", cyl(0.0065, 0.005, 16).rotateX(Math.PI / 2), "dark", dG); const rod = K.add("damper", cyl(0.0022, 0.04, 8).rotateX(Math.PI / 2), "steel", dG);
  K.add("damper", new THREE.TorusGeometry(0.0065, 0.001, 6, 16), "black", dp).position.z = 0; // piston seal
  // flows
  let dampFlow = 0;
  K.flow({ parent: dG, pts: [[0, 0.004, 0.012], [0, 0.009, 0.03], [0, 0.004, 0.05]], c0: 0xf0c040, c1: 0xffe08a, n: 4, speed: 0.04, size: 0.008, active: () => dampFlow });
  const hud = makeSoftCloseHingeHud();
  const lb = [
    mkLabel72(K.root, "1 · 4-BAR 98° OPEN", "#38bdf8", 0.1, Y + 0.34, 0.02, 0.26),
    mkLabel72(K.root, "2 · SPRING HOLD", "#60a5fa", 0.1, Y + 0.34, 0.02, 0.24),
    mkLabel72(K.root, "3 · 35° SNAP PULL", "#fb923c", 0.1, Y + 0.34, 0.02, 0.26),
    mkLabel72(K.root, "4 · 20° DAMPER HIT", "#f59e0b", 0.1, Y + 0.34, 0.02, 0.26),
    mkLabel72(K.root, "5 · SILICONE BRAKE", "#f59e0b", 0.1, Y + 0.34, 0.02, 0.26),
    mkLabel72(K.root, "6 · 0° SILENT SHUT", "#3ae07a", 0.1, Y + 0.34, 0.02, 0.26),
  ];
  const CAMS = [
    [[0.06, Y, 0.04], 0.92, [1.2, 0.85, 1.5]],
    [[0.04, Y, 0.0], 0.78, [1.1, 0.75, 1.4]],
    [[0.08, Y, 0.04], 0.88, [1.2, 0.85, 1.45]],
    [[0.04, Y, 0.0], 0.72, [1.15, 0.8, 1.35]],
    [[0.03, Y + 0.02, -0.02], 0.65, [1.1, 0.8, 1.3]],
    [[0.08, Y, 0.02], 0.86, [1.2, 0.85, 1.45]],
  ];
  const cw = new THREE.Vector3(), q = new THREE.Vector3();
  return { K, closeup: "damper", closeDir: [1.2, 1.0, 1.6], steps: SCH_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { cabinet: [-0.15, 0, -0.1], door: [0.0, 0, 0.2], cup: [0.05, 0.08, 0.25], baseplate: [-0.05, 0.12, -0.05], arms: [0.0, 0.18, 0.08], spring: [0.05, 0.25, 0.0], damper: [0.0, 0.3, 0.05] },
    animate(t) {
      const p = ((t % SCH_T) + SCH_T) % SCH_T, ph = stepIdx(SCH_STEPS, p);
      const S = softCloseHingeState(p);
      const D = Math.PI / 180, ang = S.ang;
      door.rotation.y = -ang * D;
      cw.set(0.075, 0, 0.0).applyEuler(door.rotation).add(door.position);
      for (const [g, b, off] of [[a1, B1, 0.015], [a2, B2, -0.015]]) { q.copy(cw).add(V(0, off, 0)).sub(b); g.rotation.set(0, Math.atan2(q.x, q.z), 0); g.children[0].scale.z = Math.hypot(q.x, q.z); }
      dG.rotation.y = a1.rotation.y;
      const comp = ang < 22 ? 1 - ang / 22 : 0;
      dp.position.z = 0.05 - comp * 0.035;
      rod.position.z = 0.07 - comp * 0.035;
      oil.scale.z = Math.max(0.002, 0.04 - comp * 0.035);
      spr.scale.z = 1 - comp * 0.4 + (ang > 85 ? 0.2 : 0);
      dampFlow = ph === 3 || ph === 4 ? 1 : ph === 5 ? 0.35 : 0;
      fadeLb9(lb, ph); fitLabels72(lb, ph); hud.draw(p);
    } };
}
