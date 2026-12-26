import * as THREE from "three";
import { Kit, thread, bar, gear, helix, spiral, lathe, cyl, box, tube, rbox, extrude, sm, lerp, clamp, TAU } from "./mechanisms.js";
import { stepIdx, RVAC_T, RVAC_STEPS, robotVacuumState, makeRobotVacuumHud, PUR_T, PUR_STEPS, airPurifierState, makeAirPurifierHud, IRN_T, IRN_STEPS, steamIronState, makeSteamIronHud, TBR_T, TBR_STEPS, electricToothbrushState, makeElectricToothbrushHud, SHV_T, SHV_STEPS, electricShaverState, makeElectricShaverHud, SPR_T, SPR_STEPS, sprayBottleState, makeSprayBottleHud } from "./medviz.js";
function mkLabel12(parent, text, color, x, y, z, w = 0.28) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 96; const g = c.getContext("2d");
  g.fillStyle = "rgba(10,16,28,0.82)"; g.strokeStyle = color; g.lineWidth = 6; g.beginPath(); g.roundRect(4, 4, 248, 88, 22); g.fill(); g.stroke();
  g.fillStyle = color; let fs = 42; g.font = "bold 42px system-ui, sans-serif"; while (g.measureText(text).width > 226 && fs > 18) { fs -= 2; g.font = "bold " + fs + "px system-ui, sans-serif"; } g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 128, 50);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, depthTest: false })); s.scale.set(w, w * 0.375, 1); s.position.set(x, y, z); s.renderOrder = 31; s.raycast = () => {}; parent.add(s); return s;
}
const fadeLb12 = (arr, ph) => arr.forEach((l, i) => { if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18; else l.material.opacity = 0; });

// ── v75 auto-sized, viewport-fitted step labels (same behaviour as v74 mkLabel74 / fitLabels74) ──
const LABEL_CAM75 = { cam: null };
function mkLabel75(parent, text, color, x, y, z, w = 0.24) {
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
  s.onBeforeRender = (renderer, scene, cam) => { LABEL_CAM75.cam = cam; };
  parent.add(s); return s;
}
const _lv75 = new THREE.Vector3(), _lr75 = new THREE.Vector3(), _lu75 = new THREE.Vector3();
function fitLabels75(arr, ph) {
  const cam = LABEL_CAM75.cam;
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
  _lr75.set(e[0], e[1], e[2]).normalize(); _lu75.set(e[4], e[5], e[6]).normalize();
  const tanH = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2);
  arr.forEach((l, i) => {
    if (!l.userData.base) l.userData.base = l.position.clone();
    l.position.copy(l.userData.base);
    if (i !== ph) return;
    l.updateWorldMatrix(true, false);
    l.getWorldPosition(_lv75);
    const dist = cam.position.distanceTo(_lv75);
    const wpp = (2 * dist * tanH) / H;
    const aspect = l.userData.aspect || 2.6;
    if (!l.userData.baseScale) l.userData.baseScale = l.scale.clone();
    l.scale.copy(l.userData.baseScale);
    let sw = l.scale.x;
    if (mob) { const want = Math.min(230, (x1 - x0) * 0.62) * wpp; if (sw < want) { const k = want / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; } }
    const maxW = (x1 - x0 - 6) * wpp; if (sw > maxW) { const k = maxW / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; }
    const hw = sw / 2, hh = sw / aspect / 2;
    const p = _lv75.clone().project(cam);
    const sx = (p.x + 1) / 2 * W, sy = (1 - p.y) / 2 * H;
    let dx = 0, dy = 0;
    if (sx - hw / wpp < x0) dx = x0 - (sx - hw / wpp);
    if (sx + hw / wpp > x1) dx = x1 - (sx + hw / wpp);
    if (sy - hh / wpp < y0) dy = (sy - hh / wpp) - y0;
    if (sy + hh / wpp > y1) dy = (sy + hh / wpp) - y1;
    if (dx || dy) {
      const wp = l.parent;
      const a = _lr75.clone().multiplyScalar(dx * wpp).addScaledVector(_lu75, dy * wpp);
      if (wp) { wp.updateWorldMatrix(true, false); const q = wp.getWorldQuaternion(new THREE.Quaternion()).invert(); a.applyQuaternion(q); const sc = wp.getWorldScale(new THREE.Vector3()); a.divide(sc); }
      l.position.add(a);
    }
  });
}






const V = (x, y, z) => new THREE.Vector3(x, y, z);
const S01 = (x) => sm(clamp(x, 0, 1));
function glowMat(c, o = 0.5) { return new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }); }
function glow(parent, geo, c, o) { const m = new THREE.Mesh(geo, glowMat(c, o)); m.renderOrder = 30; m.raycast = () => {}; parent.add(m); return m; }
function setEm(mat, color, k) { if (!mat || !mat.emissive || mat.userData.hl) return; mat.emissive.setRGB(color[0], color[1], color[2]); mat.emissiveIntensity = k; }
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


const half = (r, h, a0, a1, seg = 40) => new THREE.CylinderGeometry(r, r, h, seg, 1, true, a0, a1);
function foilTex() { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#000";
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(i * 16 + 8 + (j % 2) * 8, j * 16 + 8, 4.5, 0, TAU); g.fill(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 3); return t; }

// =============== Robot vacuum ===============
export function buildRobotVacuum() {
  const K = new Kit();

  const sh = K.group("shell", K.root, true); K.add("shell", cyl(0.17, 0.07, 64), "glass", sh, 0xe0e6ee).position.y = 0.06; K.add("shell", cyl(0.168, 0.004, 64), "glass", sh, 0x9aa6b8).position.y = 0.012;
  const bp = K.group("bumper"); const bG = new THREE.Group(); bp.add(bG); const bpM = K.mat("bumper", "black", "b"); bpM.side = THREE.DoubleSide;
  own(K, "bumper", new THREE.Mesh(new THREE.CylinderGeometry(0.176, 0.176, 0.05, 48, 1, true, -1.25, 2.5), bpM), bG).position.y = 0.055;
  const ld = K.group("lidar"); K.add("lidar", cyl(0.042, 0.012, 40), "dark", ld).position.y = 0.101; const head = new THREE.Group(); head.position.y = 0.12; ld.add(head);
  K.add("lidar", cyl(0.036, 0.026, 40), "white", head, "h"); K.mat("lidar", "white", "h").color.set(0x2a2e36); K.add("lidar", box(0.02, 0.01, 0.006), "ruby", head).position.set(0, 0.002, 0.036);
  const beams = []; for (let i = 0; i < 3; i++) { const g = new THREE.Group(); head.add(g); g.rotation.y = i * 0.12; const m = glow(g, box(0.003, 0.003, 0.3).translate(0, 0, 0.19), 0xff3a3a, 0); beams.push(m); }
  const ring = glow(K.root, new THREE.TorusGeometry(0.24, 0.003, 6, 96).rotateX(Math.PI / 2), 0xff5a5a, 0); ring.position.y = 0.12;
  const wh = K.group("wheels"); const wheels = [];
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * 0.125, 0.032, 0); wh.add(g); K.add("wheels", cyl(0.032, 0.022, 32).rotateZ(Math.PI / 2), "black", g); K.add("wheels", cyl(0.018, 0.024, 20).rotateZ(Math.PI / 2), "steel", g);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; K.add("wheels", box(0.024, 0.004, 0.006), "dark", g).position.set(0, Math.cos(a) * 0.032, Math.sin(a) * 0.032); } wheels.push(g); }
  K.add("wheels", new THREE.SphereGeometry(0.012, 16, 12), "steel", wh).position.set(0, 0.012, 0.12);
  const sb = K.group("sideBrush"); const sG = new THREE.Group(); sG.position.set(-0.11, 0.01, 0.11); sb.add(sG); K.add("sideBrush", cyl(0.012, 0.01, 20), "dark", sG);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; const b = K.add("sideBrush", box(0.075, 0.002, 0.004).translate(0.04, 0, 0), "red", sG); b.rotation.y = a; b.rotation.z = -0.12; }
  const mb = K.group("mainBrush"); const mG = new THREE.Group(); mG.position.set(0, 0.022, 0.04); mb.add(mG); K.add("mainBrush", cyl(0.012, 0.16, 24).rotateZ(Math.PI / 2), "white", mG, "core"); K.mat("mainBrush", "white", "core").color.set(0x3a8aff);
  for (let k = 0; k < 4; k++) for (let i = 0; i < 16; i++) { const x = -0.075 + i * 0.01, a = (k / 4) * TAU + Math.abs(x) * 8; const b = K.add("mainBrush", box(0.004, 0.012, 0.004), "black", mG); b.position.set(x, Math.cos(a) * 0.016, Math.sin(a) * 0.016); b.rotation.x = -a; }
  const db = K.group("dustbin"); const dM = K.mat("dustbin", "clearPlastic", "d"); dM.color.set(0xa8c8e8); dM.opacity = 0.45;
  own(K, "dustbin", new THREE.Mesh(rbox(0.15, 0.045, 0.075, 0.01), dM), db).position.set(0, 0.055, -0.065); db.children[0].renderOrder = 2;
  for (let i = 0; i < 12; i++) K.add("dustbin", box(0.01, 0.04, 0.002), "white", db).position.set(-0.06 + i * 0.011, 0.055, -0.104 + (i % 2) * 0.004);
  const dirt = K.add("dustbin", box(0.12, 0.01, 0.05), "orange", db, "dirt"); dirt.position.set(0, 0.038, -0.06); K.mat("dustbin", "orange", "dirt").color.set(0x8a7050);
  const bl = K.group("blower"); const fG = new THREE.Group(); fG.position.set(0, 0.055, -0.135); bl.add(fG);
  for (let i = 0; i < 9; i++) { const b = K.add("blower", box(0.022, 0.03, 0.002), "white", fG, "f"); const a = (i / 9) * TAU; b.position.set(Math.cos(a) * 0.012, 0, Math.sin(a) * 0.012); b.rotation.y = -a + 0.5; }
  K.mat("blower", "white", "f").color.set(0x2f6fd0); K.add("blower", cyl(0.016, 0.02, 24), "dark", bl).position.set(0, 0.09, -0.135);
  const cs = K.group("cliffSensors"); const irs = [];
  for (const [x, z] of [[-0.09, 0.13], [0.09, 0.13], [-0.15, 0.03], [0.15, 0.03]]) { K.add("cliffSensors", box(0.016, 0.006, 0.01), "black", cs).position.set(x, 0.01, z); const g = glow(cs, new THREE.ConeGeometry(0.008, 0.01, 10, 1, true).translate(0, -0.005, 0), 0xff4a4a, 0); g.position.set(x, 0.007, z); irs.push(g); }
  // ── v75 realistic details: chassis deck & screws, bumper springs/sensors, LiDAR dome window, suspended wheels, caster, brushes, dustbin, blower ──
  const screwR = (id, parent, pos, r = 0.0025) => { const g = new THREE.Group(); g.position.set(...pos); g.rotation.x = Math.PI; parent.add(g);
    K.add(id, lathe([[0, 0], [r * 0.9, 0], [r, r * 0.35], [r, r * 0.7], [r * 0.8, r], [0, r]], 10), "steel", g); K.add(id, box(r * 1.7, r * 0.3, r * 0.25), "dark", g).position.y = r * 0.8; };
  // chassis: lower deck plate, top cover seam ring, control buttons, charging contacts underneath
  K.add("shell", cyl(0.166, 0.006, 64), "dark", sh, "deck").position.y = 0.02; K.mat("shell", "dark", "deck").color.set(0x2c3038);
  K.add("shell", new THREE.TorusGeometry(0.169, 0.002, 6, 80).rotateX(Math.PI / 2), "dark", sh).position.y = 0.094;
  for (const [x, z] of [[0.0, -0.06], [0.03, -0.06], [-0.03, -0.06]]) K.add("shell", cyl(0.009, 0.003, 20), "steel", sh).position.set(x, 0.096, z);
  for (const s of [-1, 1]) K.add("shell", rbox(0.03, 0.002, 0.008, 0.001), "brass", sh).position.set(s * 0.025, 0.0165, -0.1);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.5; screwR("shell", sh, [Math.cos(a) * 0.12, 0.017, Math.sin(a) * 0.12]); }
  K.add("shell", box(0.05, 0.003, 0.012), "dark", sh).position.set(0.1, 0.017, -0.1); // exhaust vent slots
  // bumper: spring posts behind the wrap-around bumper, IR wall sensor windows
  for (const a of [-0.9, -0.3, 0.3, 0.9]) { const sp2 = K.add("bumper", helix(0.004, 1, 4, 0.0008), "steel", bG); sp2.rotation.x = Math.PI / 2; sp2.rotation.z = -a; sp2.scale.y = 0.012; sp2.position.set(Math.sin(a) * 0.166, 0.055, Math.cos(a) * 0.166); }
  for (const a of [-1.0, -0.5, 0, 0.5, 1.0]) { const w = K.add("bumper", box(0.012, 0.008, 0.002), "ruby", bG, "ir"); w.position.set(Math.sin(a) * 0.1775, 0.055, Math.cos(a) * 0.1775); w.rotation.y = a; }
  K.add("bumper", new THREE.TorusGeometry(0.176, 0.002, 6, 48, 2.5).rotateX(Math.PI / 2).rotateZ(-1.25 - Math.PI / 2), "dark", bG).position.y = 0.08;
  // LiDAR turret: domed cap, optical lens window band, base bearing ring
  K.add("lidar", lathe([[0.036, 0.013], [0.034, 0.02], [0.026, 0.026], [0.012, 0.029], [0, 0.03]], 40), "dark", head, "cap");
  K.add("lidar", cyl(0.0365, 0.012, 40, 0.0365, true), "glass", head, 0x301018).position.y = 0.0;
  K.add("lidar", new THREE.TorusGeometry(0.04, 0.0025, 6, 48).rotateX(Math.PI / 2), "steel", ld).position.y = 0.096;
  // drive wheels: suspension swing arms with springs, treaded tires with sidewalls, hub caps
  for (const s of [-1, 1]) {
    K.add("wheels", rbox(0.012, 0.012, 0.07, 0.004), "dark", wh).position.set(s * 0.1, 0.04, -0.03);
    const ss = K.add("wheels", helix(0.006, 1, 5, 0.0012), "steel", wh); ss.scale.y = 0.03; ss.position.set(s * 0.1, 0.03, -0.055);
    const wg = wheels[s < 0 ? 0 : 1];
    for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU + 0.2; const t = K.add("wheels", box(0.024, 0.003, 0.005), "dark", wg); t.position.set(0, Math.cos(a) * 0.0325, Math.sin(a) * 0.0325); t.rotation.x = -a + 0.4; }
    for (const dx of [-0.0115, 0.0115]) K.add("wheels", new THREE.TorusGeometry(0.026, 0.002, 6, 32).rotateY(Math.PI / 2), "dark", wg).position.x = dx;
    K.add("wheels", cyl(0.006, 0.026, 12).rotateZ(Math.PI / 2), "brass", wg);
  }
  // front caster wheel: swivel fork + wheel
  K.add("wheels", cyl(0.014, 0.006, 24), "dark", wh).position.set(0, 0.024, 0.12);
  for (const s of [-1, 1]) K.add("wheels", box(0.002, 0.016, 0.014), "dark", wh).position.set(s * 0.013, 0.013, 0.12);
  K.add("wheels", cyl(0.011, 0.018, 20).rotateZ(Math.PI / 2), "black", wh, "cw").position.set(0, 0.011, 0.12);
  // side brushes: second brush on the right, hub caps, bristle tufts
  const sG2 = new THREE.Group(); sG2.position.set(0.11, 0.01, 0.11); sb.add(sG2); K.add("sideBrush", cyl(0.012, 0.01, 20), "dark", sG2);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; const b = K.add("sideBrush", box(0.075, 0.002, 0.004).translate(0.04, 0, 0), "red", sG2); b.rotation.y = a; b.rotation.z = -0.12;
    for (let k = 0; k < 4; k++) { const t = K.add("sideBrush", box(0.002, 0.002, 0.012).translate(0.03 + k * 0.014, -0.002, 0), "red", sG2); t.rotation.y = a; } }
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; for (let k = 0; k < 4; k++) { const t = K.add("sideBrush", box(0.002, 0.002, 0.012).translate(0.03 + k * 0.014, -0.002, 0), "red", sG); t.rotation.y = a; } }
  for (const g of [sG, sG2]) K.add("sideBrush", cyl(0.006, 0.004, 14), "steel", g).position.y = 0.006;
  // main brush: V-bristle rubber fins alternating with bristle rows, end bearings, floating brush frame, suction inlet chute
  for (let k = 0; k < 2; k++) for (let i = 0; i < 16; i++) { const x = -0.075 + i * 0.01, a = ((k + 0.5) / 2) * TAU + Math.abs(x) * 8; const b = K.add("mainBrush", box(0.009, 0.014, 0.0015), "orange", mG, "fin"); b.position.set(x, Math.cos(a) * 0.016, Math.sin(a) * 0.016); b.rotation.x = -a; }
  K.mat("mainBrush", "orange", "fin").color.set(0xd8a040);
  for (const s of [-1, 1]) { K.add("mainBrush", cyl(0.014, 0.008, 20).rotateZ(Math.PI / 2), "dark", mb).position.set(s * 0.086, 0.022, 0.04);
    K.add("mainBrush", rbox(0.012, 0.03, 0.05, 0.004), "dark", mb).position.set(s * 0.094, 0.024, 0.04); }
  K.add("mainBrush", box(0.17, 0.004, 0.006), "dark", mb).position.set(0, 0.044, 0.068);
  K.add("mainBrush", box(0.15, 0.02, 0.003), "dark", mb).position.set(0, 0.03, 0.012);
  // dustbin: snap-in latch handle, pleated HEPA frame, bin lid seam
  K.add("dustbin", rbox(0.04, 0.006, 0.012, 0.002), "dark", db).position.set(0, 0.078, -0.1);
  for (const s of [-1, 1]) K.add("dustbin", box(0.004, 0.044, 0.004), "white", db).position.set(s * 0.066, 0.055, -0.104);
  K.add("dustbin", box(0.136, 0.003, 0.004), "white", db).position.set(0, 0.076, -0.104);
  K.add("dustbin", box(0.136, 0.003, 0.004), "white", db).position.set(0, 0.034, -0.104);
  // blower: centrifugal fan volute housing with outlet, motor can
  K.add("blower", new THREE.TorusGeometry(0.026, 0.004, 8, 36).rotateX(Math.PI / 2), "dark", bl).position.set(0, 0.055, -0.135);
  K.add("blower", cyl(0.03, 0.003, 28), "dark", bl).position.set(0, 0.038, -0.135);
  K.add("blower", rbox(0.02, 0.02, 0.03, 0.004), "dark", bl).position.set(0.03, 0.055, -0.15);
  K.add("blower", cyl(0.017, 0.022, 24), "steel", bl, "mot").position.set(0, 0.09, -0.135);
  // cliff sensors: housings with lens windows
  for (const [x, z] of [[-0.09, 0.13], [0.09, 0.13], [-0.15, 0.03], [0.15, 0.03]]) K.add("cliffSensors", rbox(0.02, 0.004, 0.014, 0.002), "dark", cs).position.set(x, 0.014, z);
  const st = { map: 0, drive: 0, sweep: 0, suck: 0 }; let ang = 0;
  const dusts = []; for (let i = 0; i < 4; i++) { const x = -0.12 + i * 0.08; dusts.push(x); K.flow({ pts: [[x, 0.004, 0.3], [x * 0.6, 0.006, 0.17], [x * 0.3, 0.01, 0.06], [0, 0.03, 0.04]], c0: 0x8a6a40, n: 4, speed: 0.08, size: 0.01, active: () => st.sweep + st.suck }); }
  K.flow({ pts: [[0, 0.03, 0.04], [0, 0.045, -0.02], [0, 0.05, -0.08], [0, 0.055, -0.13], [0, 0.11, -0.16]], c0: 0x8a6a40, c1: 0x6ac0ff, n: 8, speed: 0.12, size: 0.012, active: () => st.suck });
  K.flow({ pts: [[-0.2, 0.01, 0.3], [-0.16, 0.01, 0.2]], c0: 0x8a6a40, n: 2, speed: 0.05, size: 0.01, active: () => st.sweep });
  K.flow({ pts: [[0.05, 0.08, 0.22], [0.05, 0.08, 0.32]], c0: 0x3ac46a, n: 3, speed: 0.08, size: 0.02, active: () => st.drive });
  const hud = makeRobotVacuumHud();
  const lb = [
    mkLabel75(K.root, "1 · 360° LiDAR SLAM", "#ef4444", 0.0, 0.27, 0.05, 0.26),
    mkLabel75(K.root, "2 · DIFF DRIVE + BUMPER", "#3ae07a", 0.0, 0.27, 0.05, 0.28),
    mkLabel75(K.root, "3 · EDGE SIDE BRUSH", "#fb923c", 0.0, 0.27, 0.05, 0.26),
    mkLabel75(K.root, "4 · V-ROLLER AGITATOR", "#f59e0b", 0.0, 0.27, 0.05, 0.28),
    mkLabel75(K.root, "5 · 5000 Pa + HEPA", "#38bdf8", 0.0, 0.27, 0.05, 0.26),
    mkLabel75(K.root, "6 · IR CLIFF GUARD", "#fb923c", 0.0, 0.27, 0.05, 0.26),
  ];
  const CAMS = [
    [[0.0, 0.10, 0.0], 0.86, [0.8, 0.75, 1.3]],
    [[0.0, 0.06, 0.06], 0.78, [0.9, 0.65, 1.3]],
    [[-0.08, 0.04, 0.08], 0.74, [-0.9, 0.65, 1.3]],
    [[0.0, 0.04, 0.04], 0.74, [0.8, 0.6, 1.3]],
    [[0.0, 0.06, -0.06], 0.78, [-0.9, 0.7, -1.2]],
    [[0.06, 0.05, 0.08], 0.78, [0.9, 0.55, 1.3]],
  ];
  return { K, closeup: "lidar", closeDir: [0.6, 0.7, 1.4], steps: RVAC_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { shell: [0, 0.22, 0], bumper: [0, 0.05, 0.18], lidar: [0, 0.32, 0], wheels: [0, -0.04, 0], sideBrush: [-0.1, -0.06, 0.1], mainBrush: [0, -0.08, 0.12], dustbin: [0, 0.12, -0.14], blower: [0, 0.08, -0.25], cliffSensors: [0, -0.12, 0.05] },
    animate(t) {
      const p = ((t % RVAC_T) + RVAC_T) % RVAC_T, ph = stepIdx(RVAC_STEPS, p);
      const S = robotVacuumState(p);
      st.map = ph === 0 ? 1 : 0.25;
      st.drive = ph === 1 || ph === 5 ? 1 : 0.2;
      st.sweep = ph === 2 || ph === 3 ? 1 : 0;
      st.suck = ph === 4 ? 1 : ph === 3 ? 0.45 : 0;
      head.rotation.y = t * 5.2;
      beams.forEach((b) => (b.material.opacity = ph === 0 ? 0.85 : 0.18));
      ring.material.opacity = (ph === 0 ? 0.42 : 0.08) * (0.5 + 0.5 * Math.sin(t * 5));
      const run = ph >= 1 ? 1 : 0.3; ang += 0.06 * run;
      wheels.forEach((w) => (w.rotation.x = ang * 2));
      sG.rotation.y = t * (ph === 2 || ph === 3 ? 7 : 1.5); sG2.rotation.y = -sG.rotation.y;
      mG.rotation.x = -t * (ph === 3 || ph === 4 ? 14 : 2);
      fG.rotation.y = t * (ph === 4 ? 32 : ph === 3 ? 16 : 3);
      bG.position.z = ph === 1 ? -0.009 * Math.max(0, Math.sin(t * 3.2)) : 0;
      irs.forEach((g) => (g.material.opacity = ph === 5 ? 0.9 : ph === 1 ? 0.35 : 0.1));
      dirt.scale.y = 0.25 + 0.85 * (S.binPct / 100);
      fadeLb12(lb, ph); fitLabels75(lb, ph); hud.draw(p);
    } };
}


// ── v76 shared detail helpers (Batch 12) ──
function screw76(K, id, parent, pos, axis = "y", r = 0.0026) {
  const g = new THREE.Group(); g.position.set(...pos);
  if (axis === "x") g.rotation.z = -Math.PI / 2; else if (axis === "-x") g.rotation.z = Math.PI / 2;
  else if (axis === "z") g.rotation.x = Math.PI / 2; else if (axis === "-z") g.rotation.x = -Math.PI / 2;
  else if (axis === "-y") g.rotation.x = Math.PI;
  parent.add(g);
  K.add(id, lathe([[0, 0], [r * 0.9, 0], [r, r * 0.35], [r, r * 0.7], [r * 0.75, r], [0, r]], 10), "steel", g);
  K.add(id, box(r * 1.6, r * 0.28, r * 0.22), "dark", g).position.y = r * 0.75;
  return g;
}
const ring76 = (r, t, seg = 48) => new THREE.TorusGeometry(r, t, 8, seg).rotateX(Math.PI / 2);
function perfTex76(cols, rows, hole = 0.3, bg = "#ffffff") { const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d");
  g.fillStyle = bg; g.fillRect(0, 0, 256, 256); g.fillStyle = "#000000";
  const cw = 256 / cols, ch = 256 / rows;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { g.beginPath(); g.arc(i * cw + cw / 2 + (j % 2) * cw * 0.5, j * ch + ch / 2, Math.min(cw, ch) * hole, 0, TAU); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }

// =============== HEPA air purifier ===============
export function buildAirPurifier() {
  const K = new Kit(); const H0 = 0.05, H1 = 0.3;
  const hs = K.group("housing", K.root, true); K.add("housing", cyl(0.145, 0.42, 64, 0.145, true), "glass", hs, 0xeef2f6).position.y = 0.21; K.add("housing", cyl(0.145, 0.03, 64), "white", hs, "b").position.y = 0.015;
  const gr = K.group("grille"); for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU; if (a > Math.PI / 4 && a < Math.PI / 4 + 1.5 * Math.PI) K.add("grille", box(0.006, H1 - H0, 0.004), "white", gr, "g").position.set(Math.cos(a) * 0.14, (H0 + H1) / 2, Math.sin(a) * 0.14); }
  K.mat("grille", "white", "g").color.set(0xc8ccd4);
  for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; K.add("grille", box(0.01, 0.004, 0.11), "dark", gr).position.set(Math.cos(a) * 0.07, 0.425, Math.sin(a) * 0.07); gr.children[gr.children.length - 1].rotation.y = -a; }
  const pf = K.group("preFilter"); const pM = K.mat("preFilter", "wire", "p"); pM.wireframe = true; pM.color.set(0x8a96a8); pM.side = THREE.DoubleSide;
  const pre = own(K, "preFilter", new THREE.Mesh(cutLathe([[0.125, H0], [0.125, H1]], 48), pM), pf); pre.renderOrder = 2;
  const hp = K.group("hepa"); const pl = []; for (let i = 0; i < 70; i++) { const a = Math.PI / 4 + 0.03 + (i / 69) * (1.5 * Math.PI - 0.06); pl.push([Math.cos(a) * 0.108, (H0 + H1) / 2, Math.sin(a) * 0.108, 0, -a + 0.35, 0]); }
  inst(K, "hepa", box(0.016, H1 - H0, 0.0025), "white", hp, pl, "h"); K.mat("hepa", "white", "h").color.set(0xf8f8f4);
  const cb = K.group("carbon"); const cM = K.mat("carbon", "black", "c"); cM.side = THREE.DoubleSide;
  own(K, "carbon", new THREE.Mesh(cutLathe([[0.078, H0], [0.092, H0], [0.092, H1], [0.078, H1], [0.078, H0]], 48), cM), cb);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 18; i++) { const a = Math.PI / 4 + 0.1 + (i / 17) * 1.4 * Math.PI; K.add("carbon", new THREE.CircleGeometry(0.006, 6), "dark", cb).position.set(Math.cos(a) * 0.0925, H0 + 0.02 + j * 0.03, Math.sin(a) * 0.0925); cb.children[cb.children.length - 1].lookAt(Math.cos(a) * 1, H0 + 0.02 + j * 0.03, Math.sin(a) * 1); }
  const fa = K.group("fan"); const fG = new THREE.Group(); fG.position.y = 0.345; fa.add(fG);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; const b = K.add("fan", box(0.05, 0.035, 0.003), "white", fG, "f"); b.position.set(Math.cos(a) * 0.06, 0, Math.sin(a) * 0.06); b.rotation.y = -a + 0.6; }
  K.mat("fan", "white", "f").color.set(0x3a8aff); K.add("fan", cyl(0.09, 0.004, 48), "white", fG, "f").position.y = -0.018;
  const mo = K.group("motor"); K.add("motor", cyl(0.03, 0.035, 32), "dark", mo).position.y = 0.385; K.add("motor", cyl(0.031, 0.012, 32), "copper", mo).position.y = 0.385;
  const sn = K.group("sensor"); K.add("sensor", box(0.05, 0.03, 0.02), "black", sn).position.set(0, 0.06, 0.125);
  const las = glow(sn, box(0.03, 0.002, 0.002), 0xff3a3a, 0); las.position.set(0, 0.065, 0.136);
  const led = glow(sn, new THREE.TorusGeometry(0.1, 0.004, 6, 64).rotateX(Math.PI / 2), 0xff4a3a, 0.65); led.position.y = 0.43;
  // ── v76 realistic details: perforated 360° intake shell, base feet & screws, top exhaust cap + touch display, pre-filter frame, HEPA gaskets, carbon pellets, impeller hub/diffuser, BLDC mount, PM2.5 sensor ──
  {
    // housing: perforated 360° intake skin (alpha-punched), lower skirt band, rubber feet, base screws, top exhaust cap with radial louver ring, touch LED display
    const perf = perfTex76(28, 22, 0.3); perf.repeat.set(3, 2);
    const skinM = new THREE.MeshPhysicalMaterial({ color: 0xe8ecf0, roughness: 0.45, metalness: 0.05, alphaMap: perf, alphaTest: 0.5, side: THREE.DoubleSide, transparent: false });
    const skin = own(K, "housing", new THREE.Mesh(new THREE.CylinderGeometry(0.1475, 0.1475, 0.25, 72, 1, true), skinM), hs); skin.position.y = 0.175;
    skinM.color.set(0xd4d9e0);
    const holes = []; for (let j = 0; j < 11; j++) for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU + (j % 2) * TAU / 80; holes.push([Math.cos(a) * 0.1482, 0.066 + j * 0.0218, Math.sin(a) * 0.1482, 0, -a + Math.PI / 2, Math.PI / 2]); }
    inst(K, "housing", new THREE.CircleGeometry(0.0038, 8), "dark", hs, holes, "hole"); K.mat("housing", "dark", "hole").color.set(0x4a5260);
    K.add("housing", cyl(0.149, 0.022, 72), "white", hs, "skirt").position.y = 0.041; K.mat("housing", "white", "skirt").color.set(0xdfe3e8);
    K.add("housing", cyl(0.149, 0.018, 72), "white", hs, "skirt").position.y = 0.309;
    for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.4; K.add("housing", cyl(0.012, 0.006, 16), "black", hs).position.set(Math.cos(a) * 0.1, 0.003, Math.sin(a) * 0.1); }
    for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU; screw76(K, "housing", hs, [Math.cos(a) * 0.075, 0.0, Math.sin(a) * 0.075], "-y", 0.003); }
    K.add("housing", rbox(0.022, 0.012, 0.008, 0.002), "black", hs).position.set(0, 0.04, -0.147); // power cord inlet
    K.add("housing", cyl(0.152, 0.026, 72), "white", hs, "cap").position.y = 0.428; K.mat("housing", "white", "cap").color.set(0xf2f4f7);
    K.add("housing", ring76(0.15, 0.0025, 72), "dark", hs).position.y = 0.415;
    for (let i = 0; i < 36; i++) { const a = (i / 36) * TAU; const lv = K.add("housing", box(0.03, 0.003, 0.006), "dark", hs); lv.position.set(Math.cos(a) * 0.118, 0.4415, Math.sin(a) * 0.118); lv.rotation.y = -a; lv.rotation.z = 0.35; }
    K.add("housing", cyl(0.05, 0.004, 48), "black", hs, "disp").position.y = 0.443; K.mat("housing", "black", "disp").color.set(0x10141c);
    K.add("housing", ring76(0.05, 0.0018, 48), "steel", hs).position.y = 0.444;
    const dispGlow = glow(hs, new THREE.CircleGeometry(0.03, 32).rotateX(-Math.PI / 2), 0x3ad0ff, 0.55); dispGlow.position.y = 0.4455;
    for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; K.add("housing", ring76(0.006, 0.001, 16), "steel", hs).position.set(Math.cos(a) * 0.04, 0.4452, Math.sin(a) * 0.04); }
    // grille: top & bottom support rings tying the vertical slats, snap clips
    for (const y of [H0 + 0.004, (H0 + H1) / 2, H1 - 0.004]) K.add("grille", new THREE.TorusGeometry(0.14, 0.0025, 6, 72).rotateX(Math.PI / 2), "white", gr, "r").position.y = y;
    K.mat("grille", "white", "r").color.set(0xc8ccd4);
    for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.3; K.add("grille", box(0.006, 0.012, 0.004), "dark", gr).position.set(Math.cos(a) * 0.143, H0 - 0.004, Math.sin(a) * 0.143); }
    K.add("grille", cyl(0.128, 0.004, 64), "white", gr, "r").position.y = 0.421;
    // pre-filter: top/bottom plastic frame rings, snap-in tabs, pull tab
    for (const y of [H0 + 0.003, H1 - 0.003]) K.add("preFilter", new THREE.CylinderGeometry(0.128, 0.128, 0.008, 48, 1, true), "dark", pf, "pf").position.y = y;
    K.mat("preFilter", "dark", "pf").color.set(0x3a4048);
    for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5; K.add("preFilter", box(0.008, 0.01, 0.005), "dark", pf, "pf").position.set(Math.cos(a) * 0.128, H1 + 0.004, Math.sin(a) * 0.128); }
    K.add("preFilter", rbox(0.018, 0.012, 0.003, 0.001), "orange", pf).position.set(0.0, (H0 + H1) / 2, 0.129);
    // HEPA: pleated media end caps with rubber sealing gaskets top & bottom, inner support mesh bands
    for (const y of [H0 + 0.004, H1 - 0.004]) {
      K.add("hepa", new THREE.CylinderGeometry(0.118, 0.118, 0.008, 56, 1, true), "white", hp, "cap").position.y = y;
      K.add("hepa", new THREE.TorusGeometry(0.118, 0.004, 8, 56).rotateX(Math.PI / 2), "black", hp, "gsk").position.y = y + (y < 0.2 ? -0.005 : 0.005);
    }
    K.mat("hepa", "white", "cap").color.set(0xe6e2d8); K.mat("hepa", "black", "gsk").color.set(0x2a2d33);
    for (const y of [H0 + 0.08, H0 + 0.17]) K.add("hepa", new THREE.TorusGeometry(0.1175, 0.0012, 6, 56).rotateX(Math.PI / 2), "white", hp, "cap").position.y = y;
    // carbon: top/bottom retaining rings, activated-carbon pellets on the outer face, honeycomb cell walls
    for (const y of [H0 + 0.003, H1 - 0.003]) K.add("carbon", new THREE.CylinderGeometry(0.094, 0.094, 0.007, 48, 1, true), "dark", cb, "cr").position.y = y;
    const pellets = []; for (let j = 0; j < 9; j++) for (let i = 0; i < 22; i++) { const a = Math.PI / 4 + 0.06 + ((i + (j % 2) * 0.5) / 22) * 1.42 * Math.PI; pellets.push([Math.cos(a) * 0.0935, H0 + 0.012 + j * 0.026, Math.sin(a) * 0.0935]); }
    inst(K, "carbon", new THREE.DodecahedronGeometry(0.0042, 0), "black", cb, pellets, "pel");
    for (let i = 0; i < 14; i++) { const a = Math.PI / 4 + 0.08 + (i / 13) * 1.4 * Math.PI; const w = K.add("carbon", box(0.0015, H1 - H0 - 0.01, 0.012), "dark", cb, "cr"); w.position.set(Math.cos(a) * 0.085, (H0 + H1) / 2, Math.sin(a) * 0.085); w.rotation.y = -a; }
    // fan: impeller hub cone, back-plate rim, stationary diffuser vanes, scroll shroud ring
    K.add("fan", lathe([[0.022, -0.016], [0.02, 0.0], [0.012, 0.014], [0, 0.02]], 32), "white", fG, "f");
    K.add("fan", new THREE.TorusGeometry(0.089, 0.0025, 6, 56).rotateX(Math.PI / 2), "white", fG, "f").position.y = -0.018;
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU + 0.2; const dv2 = K.add("fan", box(0.03, 0.03, 0.002), "dark", fa, "dv"); dv2.position.set(Math.cos(a) * 0.108, 0.345, Math.sin(a) * 0.108); dv2.rotation.y = -a - 0.7; }
    K.add("fan", new THREE.CylinderGeometry(0.126, 0.126, 0.04, 64, 1, true), "dark", fa, "shr").position.y = 0.345; K.mat("fan", "dark", "shr").side = THREE.DoubleSide;
    K.add("fan", cyl(0.1, 0.004, 56, 0.04, true), "dark", fa, "shr").position.y = 0.322;
    // motor: BLDC stator can with cooling ribs, shaft to impeller, motor mount plate with screws and rubber isolators
    K.add("motor", cyl(0.004, 0.05, 12), "steel", mo).position.y = 0.36;
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; const rb = K.add("motor", box(0.003, 0.03, 0.006), "dark", mo); rb.position.set(Math.cos(a) * 0.032, 0.385, Math.sin(a) * 0.032); rb.rotation.y = -a; }
    K.add("motor", cyl(0.05, 0.005, 48), "steel", mo, "mnt").position.y = 0.406;
    for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; K.add("motor", cyl(0.006, 0.006, 12), "black", mo).position.set(Math.cos(a) * 0.044, 0.41, Math.sin(a) * 0.044); screw76(K, "motor", mo, [Math.cos(a) * 0.044, 0.413, Math.sin(a) * 0.044], "y", 0.0025);
      K.add("motor", box(0.006, 0.03, 0.006), "steel", mo).position.set(Math.cos(a) * 0.05, 0.424, Math.sin(a) * 0.05); }
    K.add("motor", cyl(0.056, 0.004, 48), "dark", mo).position.y = 0.44;
    for (const s of [-1, 1]) K.add("motor", box(0.004, 0.02, 0.012), "brass", mo).position.set(s * 0.012, 0.404, 0.026);
    // sensor: laser PM2.5 module — housing with inlet/outlet ports, tiny fan, laser diode window, PCB, bracket screwed to base
    K.add("sensor", rbox(0.054, 0.034, 0.024, 0.003), "dark", sn, "sb").position.set(0, 0.06, 0.125);
    K.add("sensor", cyl(0.006, 0.006, 16).rotateX(Math.PI / 2), "black", sn).position.set(-0.018, 0.06, 0.138);
    K.add("sensor", cyl(0.005, 0.006, 16).rotateX(Math.PI / 2), "black", sn).position.set(0.018, 0.066, 0.138);
    K.add("sensor", box(0.04, 0.026, 0.002), "green", sn, "sp").position.set(0, 0.06, 0.112);
    K.add("sensor", box(0.008, 0.006, 0.004), "ruby", sn).position.set(0.012, 0.056, 0.137);
    K.add("sensor", rbox(0.06, 0.004, 0.03, 0.001), "steel", sn).position.set(0, 0.041, 0.124);
    for (const s of [-1, 1]) screw76(K, "sensor", sn, [s * 0.026, 0.043, 0.124], "y", 0.0022);
  }
  const st = { in: 0, hepa: 0, carb: 0, fan: 0, out: 0 }; let w = 0;
  for (const a of [0.1, 0.9, 1.7, 2.6, 3.5, 4.4, 5.3]) { const c = Math.cos(a), s = Math.sin(a); K.flow({ pts: [[c * 0.3, 0.12 + (a % 1) * 0.1, s * 0.3], [c * 0.14, 0.15, s * 0.14], [c * 0.1, 0.17, s * 0.1], [c * 0.06, 0.2, s * 0.06], [0, 0.3, 0]], c0: 0x9a8a6a, n: 6, speed: 0.12, size: 0.014, active: () => st.in + st.hepa + st.carb + st.fan + st.out, colorAt: (u, col) => { const k = clamp((u - 0.35) / 0.4, 0, 1) * (st.hepa + st.carb + st.fan + st.out > 0 ? 1 : 0.3); col.setRGB(lerp(0.6, 0.25, k), lerp(0.54, 0.65, k), lerp(0.42, 1, k)); } }); }
  for (const a of [0, 1.6, 3.2, 4.8]) K.flow({ pts: [[0, 0.33, 0], [Math.cos(a) * 0.06, 0.44, Math.sin(a) * 0.06], [Math.cos(a) * 0.1, 0.56, Math.sin(a) * 0.1]], c0: 0x3aa8ff, c1: 0x9fe8ff, n: 4, speed: 0.13, size: 0.016, active: () => st.out + st.fan * 0.7 });
  const hud = makeAirPurifierHud();
  const lb = [
    mkLabel75(K.root, "1 · LASER PM2.5 SCAN", "#ef4444", 0.0, 0.56, 0.15, 0.28),
    mkLabel75(K.root, "2 · 360° PRE-FILTER", "#fb923c", 0.0, 0.56, 0.12, 0.28),
    mkLabel75(K.root, "3 · HEPA 99.97% MAZE", "#38bdf8", 0.0, 0.56, 0.10, 0.28),
    mkLabel75(K.root, "4 · CARBON VOC TRAP", "#a78bfa", 0.0, 0.56, 0.12, 0.28),
    mkLabel75(K.root, "5 · BLDC CENTRIFUGAL FAN", "#38bdf8", 0.0, 0.56, 0.10, 0.30),
    mkLabel75(K.root, "6 · CLEAN AIR PM2.5 → 5", "#3ae07a", 0.0, 0.58, 0.10, 0.30),
  ];
  const CAMS = [
    [[0.0, 0.10, 0.08], 0.85, [0.7, 0.35, 1.4]],
    [[0.0, 0.18, 0.0], 0.92, [0.95, 0.35, 1.3]],
    [[0.0, 0.19, 0.0], 0.82, [0.95, 0.3, 1.35]],
    [[0.0, 0.19, 0.0], 0.82, [-0.95, 0.3, 1.35]],
    [[0.0, 0.35, 0.0], 0.82, [0.85, 0.55, 1.3]],
    [[0.0, 0.28, 0.0], 1.05, [0.8, 0.45, 1.4]],
  ];
  return { K, closeup: "hepa", closeDir: [0.9, 0.3, 1.5], steps: PUR_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { housing: [0, 0, -0.35], grille: [0, 0.05, -0.2], preFilter: [0.3, 0, 0.1], hepa: [0.15, 0, 0.18], carbon: [0, 0, 0.22], fan: [0, 0.2, 0.1], motor: [0, 0.3, 0.1], sensor: [0.15, -0.05, 0.25] },
    animate(t) {
      const p = ((t % PUR_T) + PUR_T) % PUR_T, ph = stepIdx(PUR_STEPS, p);
      const S = airPurifierState(p);
      st.in = ph === 1 ? 1 : ph === 0 ? 0.25 : 0.35;
      st.hepa = ph === 2 ? 1 : 0;
      st.carb = ph === 3 ? 1 : 0;
      st.fan = ph === 4 ? 1 : 0;
      st.out = ph === 5 ? 1 : 0;
      w += (S.rpm / 1650) * 0.42; fG.rotation.y = w;
      led.material.color.setRGB(lerp(0.95, 0.22, S.clean), lerp(0.28, 0.88, S.clean), lerp(0.24, 0.48, S.clean));
      las.material.opacity = ph === 0 ? 0.75 + 0.25 * Math.sin(t * 24) : 0.3 + 0.2 * Math.sin(t * 14);
      setEm(K.mat("hepa", "white", "h"), [0.4, 0.75, 1], st.hepa * 0.32);
      setEm(cM, [0.55, 0.35, 0.95], st.carb * 0.32);
      setEm(K.mat("motor", "copper", undefined), [1, 0.55, 0.2], st.fan * 0.35);
      fadeLb12(lb, ph); fitLabels75(lb, ph); hud.draw(p);
    } };
}

// =============== Steam iron ===============
export function buildSteamIron() {
  const K = new Kit(); const R = new THREE.Group(); R.position.y = 0.05; K.root.add(R);
  const cloth = new THREE.Mesh(box(0.42, 0.01, 0.24), new THREE.MeshPhysicalMaterial({ color: 0x8aa8d8, roughness: 0.95 })); cloth.position.y = 0.005; K.root.add(cloth);
  const sole = (k) => { const s = new THREE.Shape(); s.moveTo(-0.15 * k, -0.075 * k); s.lineTo(0.02 * k, -0.07 * k); s.quadraticCurveTo(0.12 * k, -0.05 * k, 0.17 * k, 0); s.quadraticCurveTo(0.12 * k, 0.05 * k, 0.02 * k, 0.07 * k); s.lineTo(-0.15 * k, 0.075 * k); s.lineTo(-0.15 * k, -0.075 * k); return s; };
  const sp = K.group("soleplate", R); K.add("soleplate", extrude(sole(1), 0.016).rotateX(-Math.PI / 2), "steel", sp, "a").position.y = 0; K.mat("soleplate", "steel", "a").color.set(0xd8dde4);
  for (let i = 0; i < 14; i++) K.add("soleplate", cyl(0.004, 0.003, 10), "black", sp).position.set(-0.08 + (i % 7) * 0.025, -0.001, (i < 7 ? -1 : 1) * 0.025);
  const ht = K.group("heater", R); const hM = K.mat("heater", "copper", "h");
  K.add("heater", tube([[-0.13, 0.009, -0.05], [0.0, 0.009, -0.052], [0.1, 0.009, -0.03], [0.13, 0.009, 0], [0.1, 0.009, 0.03], [0.0, 0.009, 0.052], [-0.13, 0.009, 0.05]], 0.0055, 60), "copper", ht, "h");
  const ch = K.group("chamber", R); for (let i = 0; i < 5; i++) K.add("chamber", box(0.004, 0.012, 0.06), "dark", ch).position.set(-0.06 + i * 0.022, 0.022, (i % 2 ? 0.008 : -0.008));
  K.add("chamber", box(0.11, 0.003, 0.07), "dark", ch).position.set(-0.016, 0.029, 0);
  const bd = K.group("body", R, true); K.add("body", extrude(sole(0.95), 0.07).rotateX(-Math.PI / 2), "glass", bd, 0xf0e8f0).position.y = 0.018;
  K.add("body", tube([[-0.14, 0.085, 0], [-0.12, 0.16, 0], [0.0, 0.175, 0], [0.07, 0.16, 0], [0.1, 0.09, 0]], 0.017, 40), "glass", bd, 0xf0e8f0);
  const tk = K.group("tank", R); const tM = K.mat("tank", "clearPlastic", "t"); tM.color.set(0x5ab0ff); tM.opacity = 0.5;
  const water = own(K, "tank", new THREE.Mesh(box(0.1, 1, 0.07).translate(0, 0.5, 0), tM), tk); water.position.set(0.03, 0.04, 0); water.scale.y = 0.035; water.renderOrder = 2;
  const tS = K.mat("tank", "clearPlastic", "s"); tS.opacity = 0.25; own(K, "tank", new THREE.Mesh(box(0.105, 0.045, 0.075), tS), tk).position.set(0.03, 0.062, 0);
  const dv = K.group("dripValve", R); const needle = new THREE.Group(); dv.add(needle); K.add("dripValve", cyl(0.003, 0.07, 10, 0.0008), "steel", needle).position.set(-0.01, 0.07, 0);
  const vs = K.add("dripValve", helix(0.006, 1, 6, 0.0009), "steel", dv); vs.position.set(-0.01, 0.075, 0); vs.scale.y = 0.03; K.add("dripValve", cyl(0.007, 0.01, 16), "red", dv).position.set(-0.01, 0.11, 0);
  const dl = K.group("dial", R); const dG = new THREE.Group(); dG.position.set(0.07, 0.11, 0); dl.add(dG); K.add("dial", cyl(0.022, 0.012, 32), "orange", dG, "k"); K.add("dial", box(0.016, 0.004, 0.004), "black", dG).position.set(0.01, 0.007, 0);
  const th = K.group("thermostat", R); const strip = new THREE.Group(); strip.position.set(-0.11, 0.03, 0.02); th.add(strip);
  K.add("thermostat", box(0.05, 0.002, 0.008).translate(0.025, 0.001, 0), "copper", strip); K.add("thermostat", box(0.05, 0.002, 0.008).translate(0.025, -0.001, 0), "steel", strip);
  K.add("thermostat", cyl(0.003, 0.004, 10), "steel", th).position.set(-0.058, 0.033, 0.02); K.add("thermostat", box(0.006, 0.02, 0.01), "white", th).position.set(-0.11, 0.025, 0.02);
  const contact = glow(th, new THREE.SphereGeometry(0.004, 10, 8), 0xffe08a, 0); contact.position.set(-0.058, 0.03, 0.02);
  // ── v76 realistic details: ergonomic handle + cord boot, translucent tank fill flap & level marks, drip-valve seat & steam-burst pump, soleplate rim & steam vents, heater terminals, labyrinth cover, thermostat cam & thermal fuse ──
  {
    // body/handle: contoured grip ribs, rear heel rest, cord strain-relief boot with coiled cord, steam & spray buttons, soleplate-to-body gasket seam
    for (let i = 0; i < 6; i++) { const t = i / 5; const rb = K.add("body", ring76(0.0185, 0.002, 24), "dark", bd, "grip"); rb.rotation.z = Math.PI / 2; rb.position.set(-0.1 + t * 0.14, 0.168 - Math.sin(t * Math.PI) * 0.0 + 0.004, 0); }
    K.add("body", tube([[-0.145, 0.09, 0], [-0.15, 0.13, 0], [-0.135, 0.165, 0]], 0.02, 20), "dark", bd, "grip");
    K.add("body", lathe([[0.0, 0], [0.016, 0], [0.014, 0.012], [0.01, 0.03], [0.007, 0.045], [0.006, 0.05]], 24).rotateZ(Math.PI / 2), "black", bd).position.set(-0.15, 0.13, 0);
    K.add("body", tube([[-0.2, 0.13, 0], [-0.24, 0.1, 0.02], [-0.26, 0.05, 0.05], [-0.24, 0.02, 0.09]], 0.004, 24), "black", bd);
    K.add("body", rbox(0.05, 0.075, 0.13, 0.012), "dark", bd, "heel").position.set(-0.165, 0.055, 0);
    K.add("body", rbox(0.022, 0.012, 0.018, 0.004), "blue", bd, "btn").position.set(-0.075, 0.19, 0);
    K.add("body", rbox(0.022, 0.012, 0.018, 0.004), "white", bd, "btn2").position.set(-0.045, 0.192, 0);
    K.add("body", extrude(sole(0.97), 0.004).rotateX(-Math.PI / 2), "dark", bd, "seam").position.y = 0.016;
    for (const [x, z] of [[-0.12, 0.04], [-0.12, -0.04], [0.06, 0]]) screw76(K, "body", bd, [x, 0.088, z], "y", 0.003);
    // tank: fill flap with hinge, level graduation marks, tank seam
    const flap = K.add("tank", rbox(0.026, 0.004, 0.03, 0.002), "white", tk, "fl"); flap.position.set(-0.012, 0.087, 0); flap.rotation.z = 0.25; K.mat("tank", "white", "fl").color.set(0x3a8ad0);
    K.add("tank", cyl(0.002, 0.03, 8).rotateX(Math.PI / 2), "dark", tk).position.set(-0.025, 0.085, 0);
    for (let i = 0; i < 4; i++) K.add("tank", box(0.001, 0.0015, 0.012 + (i % 2) * 0.006), "white", tk).position.set(0.0835, 0.048 + i * 0.009, 0.03);
    K.add("tank", box(0.001, 0.036, 0.001), "white", tk).position.set(0.0835, 0.062, 0.036);
    // drip valve: valve seat at tank floor, needle tip cone, steam-burst pump piston & plunger under the spray button, anti-drip spring retainer
    K.add("dripValve", lathe([[0.007, 0], [0.007, 0.006], [0.0025, 0.009], [0.0025, 0.011]], 20), "brass", dv).position.set(-0.01, 0.036, 0);
    K.add("dripValve", new THREE.ConeGeometry(0.003, 0.008, 12).rotateX(Math.PI), "steel", needle).position.set(-0.01, 0.037, 0);
    K.add("dripValve", cyl(0.008, 0.004, 16), "steel", dv).position.set(-0.01, 0.106, 0);
    K.add("dripValve", cyl(0.007, 0.03, 20), "white", dv, "pump").position.set(-0.045, 0.17, 0); K.mat("dripValve", "white", "pump").color.set(0xdfe6ee);
    K.add("dripValve", cyl(0.0025, 0.022, 10), "steel", dv).position.set(-0.045, 0.19, 0);
    const ps2 = K.add("dripValve", helix(0.005, 1, 5, 0.0008), "steel", dv); ps2.scale.y = 0.02; ps2.position.set(-0.045, 0.158, 0);
    K.add("dripValve", tube([[-0.045, 0.155, 0], [-0.03, 0.12, 0], [-0.012, 0.1, 0]], 0.002, 16), "clearPlastic", dv);
    // soleplate: polished rim band, three rows of steam vents with chamfered rings, fixing screws to body
    K.add("soleplate", extrude(sole(1.02), 0.003).rotateX(-Math.PI / 2), "steel", sp, "rim").position.y = -0.002;
    for (let rIdx = 0; rIdx < 3; rIdx++) for (let i = 0; i < 8; i++) { const x = -0.1 + i * 0.026 - rIdx * 0.004; const z = (rIdx - 1) * 0.045 * (1 - Math.max(0, x) * 3);
      if (rIdx === 1) continue; K.add("soleplate", cyl(0.0035, 0.003, 10), "black", sp).position.set(x, -0.001, z); K.add("soleplate", ring76(0.0045, 0.0008, 12), "steel", sp, "vr").position.set(x, -0.0005, z); }
    for (const [x, z] of [[-0.13, 0.0], [0.0, 0.05], [0.0, -0.05]]) screw76(K, "soleplate", sp, [x, 0.016, z], "y", 0.003);
    // heater: U-shaped tubular element terminal ends with brass studs & lead wires at the heel
    for (const s of [-1, 1]) { K.add("heater", cyl(0.007, 0.012, 16).rotateZ(Math.PI / 2), "brass", ht).position.set(-0.135, 0.009, s * 0.05);
      K.add("heater", cyl(0.0025, 0.012, 8), "brass", ht).position.set(-0.14, 0.017, s * 0.05);
      K.add("heater", tube([[-0.14, 0.023, s * 0.05], [-0.13, 0.04, s * 0.04], [-0.1, 0.05, s * 0.03]], 0.0015, 12), "red", ht); }
    // chamber: labyrinth flash-steam cover plate with steam outlet ports, side walls closing the maze, gasket
    for (const s of [-1, 1]) K.add("chamber", box(0.12, 0.012, 0.003), "dark", ch).position.set(-0.016, 0.022, s * 0.036);
    for (let i = 0; i < 6; i++) K.add("chamber", cyl(0.003, 0.004, 10), "black", ch).position.set(-0.06 + i * 0.02, 0.031, (i % 2 ? 0.02 : -0.02));
    K.add("chamber", box(0.116, 0.0015, 0.076), "orange", ch, "gk").position.set(-0.016, 0.0315, 0); K.mat("chamber", "orange", "gk").color.set(0xb0502a);
    // dial: temperature dial skirt with knurl, cam disc beneath driving the thermostat, index marks
    K.add("dial", cyl(0.024, 0.004, 32), "dark", dG).position.y = -0.007;
    for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; K.add("dial", box(0.0015, 0.01, 0.002), "orange", dG, "k").position.set(Math.cos(a) * 0.0222, 0, Math.sin(a) * 0.0222); }
    const cam = new THREE.Shape(); cam.absarc(0, 0, 0.014, 0, TAU, false); const camM = K.add("dial", extrude(cam, 0.004).rotateX(-Math.PI / 2), "white", dG, "cam"); camM.position.set(0.004, -0.014, 0);
    K.add("dial", cyl(0.004, 0.03, 12), "steel", dl).position.set(0.07, 0.095, 0);
    for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.4; K.add("dial", box(0.0015, 0.001, 0.005), "dark", dl).position.set(0.07 + Math.cos(a) * 0.03, 0.089, Math.sin(a) * 0.03); }
    // thermostat: bimetal mounting bracket with adjusting screw, ceramic insulator stack, contact arm, thermal fuse cylinder with leads
    K.add("thermostat", rbox(0.014, 0.012, 0.016, 0.002), "steel", th).position.set(-0.118, 0.026, 0.02);
    screw76(K, "thermostat", th, [-0.118, 0.033, 0.02], "y", 0.0025);
    for (let i = 0; i < 3; i++) K.add("thermostat", cyl(0.005, 0.002, 14), "white", th, "cer").position.set(-0.058, 0.024 + i * 0.003, 0.02);
    K.add("thermostat", box(0.04, 0.0012, 0.006), "brass", th).position.set(-0.078, 0.036, 0.02);
    K.add("thermostat", cyl(0.004, 0.022, 14).rotateZ(Math.PI / 2), "white", th, "fuse").position.set(-0.085, 0.02, -0.03); K.mat("thermostat", "white", "fuse").color.set(0xf0e0b0);
    for (const s of [-1, 1]) K.add("thermostat", cyl(0.0012, 0.012, 6).rotateZ(Math.PI / 2), "steel", th).position.set(-0.085 + s * 0.017, 0.02, -0.03);
  }
  const st = { heat: 0, drip: 0, flash: 0, steam: 0, ctl: 0 };
  K.flow({ pts: [[-0.01, 0.06, 0.004], [-0.01, 0.035, 0.004], [-0.03, 0.026, 0.004]], c0: 0x3a8aff, n: 3, speed: 0.04, size: 0.008, active: () => st.drip + st.flash * 0.8 + st.steam * 0.6 });
  K.flow({ pts: [[-0.03, 0.075, 0], [0.02, 0.075, 0.02], [-0.01, 0.075, -0.02], [0.04, 0.075, 0.02], [0.06, 0.05, 0.02]], c0: 0xd0e8ff, c1: 0xffffff, n: 7, speed: 0.08, size: 0.014, active: () => st.flash + st.steam });
  for (const x of [-0.1, -0.03, 0.04, 0.1]) K.flow({ pts: [[x, 0.06, 0.06], [x, 0.03, 0.06]], c0: 0xff6a3a, n: 2, speed: 0.04, size: 0.012, active: () => st.heat });
  const puffs = []; for (let i = 0; i < 6; i++) { const p = glow(K.root, new THREE.SphereGeometry(0.02, 12, 8), 0xffffff, 0); puffs.push(p); }
  const hud = makeSteamIronHud();
  const lb = [
    mkLabel75(K.root, "1 · DIAL + HEATER COIL", "#fb923c", 0.0, 0.34, 0.08, 0.28),
    mkLabel75(K.root, "2 · 200°C SOLEPLATE", "#ef4444", 0.0, 0.34, 0.11, 0.28),
    mkLabel75(K.root, "3 · NEEDLE DRIP VALVE", "#38bdf8", 0.0, 0.34, 0.09, 0.28),
    mkLabel75(K.root, "4 · FLASH BOILER MAZE", "#6ac0ff", 0.0, 0.34, 0.10, 0.28),
    mkLabel75(K.root, "5 · STEAM PLUME VENTS", "#38bdf8", 0.0, 0.34, 0.12, 0.28),
    mkLabel75(K.root, "6 · BIMETAL THERMOSTAT", "#f59e0b", 0.0, 0.34, 0.10, 0.30),
  ];
  const CAMS = [
    [[0.04, 0.12, 0.0], 0.78, [0.85, 0.65, 1.3]],
    [[0.0, 0.07, 0.0], 0.76, [0.8, 0.5, 1.35]],
    [[0.0, 0.13, 0.0], 0.72, [0.65, 0.65, 1.35]],
    [[-0.01, 0.08, 0.0], 0.68, [0.7, 0.65, 1.3]],
    [[0.04, 0.07, 0.0], 0.80, [0.9, 0.45, 1.35]],
    [[-0.08, 0.09, 0.02], 0.66, [-0.85, 0.5, 1.3]],
  ];
  return { K, closeup: "chamber", closeDir: [0.7, 0.7, 1.4], steps: IRN_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { body: [0, 0.22, 0], soleplate: [0, -0.06, 0], heater: [0, 0.0, 0.14], chamber: [0, 0.05, 0.1], tank: [0.06, 0.3, 0.06], dripValve: [-0.05, 0.3, 0.12], dial: [0.1, 0.28, 0.08], thermostat: [-0.12, 0.1, 0.14] },
    animate(t) {
      const p = ((t % IRN_T) + IRN_T) % IRN_T, ph = stepIdx(IRN_STEPS, p);
      const S = steamIronState(p);
      st.heat = ph <= 1 ? 1 : ph === 5 ? 0.4 : 0.2;
      st.drip = ph === 2 ? 1 : 0;
      st.flash = ph === 3 ? 1 : 0;
      st.steam = ph === 4 ? 1 : ph === 3 ? 0.35 : 0;
      st.ctl = ph === 5 ? 1 : 0;
      const hk = clamp((S.temp - 35) / 165, 0, 1) * (S.contactClosed ? 1 : 0.35);
      setEm(hM, [1, 0.35, 0.05], hk * 0.95);
      setEm(K.mat("soleplate", "steel", "a"), [0.95, 0.3, 0.08], ph === 1 ? 0.22 : 0.06 * hk);
      const open = ph >= 2 && ph <= 4 ? 1 : 0;
      needle.position.y += (open * 0.011 - needle.position.y) * 0.14;
      vs.scale.y = 0.03 - needle.position.y * 0.6;
      dG.rotation.y = -0.9 * (ph === 0 ? S01(p / 4.5) : 1);
      const bend = st.ctl ? 0.13 * (0.5 + 0.5 * Math.sin(t * 2.8)) : 0;
      strip.rotation.z = bend;
      contact.material.opacity = st.ctl ? (bend < 0.065 ? 0.95 : 0.05) : (ph <= 4 ? 0.45 : 0);
      water.scale.y = 0.035 * (S.tankPct / 95);
      puffs.forEach((pf, i) => {
        const u = (t * 0.4 + i / 6) % 1;
        const side = i % 2 ? 1 : -1;
        pf.position.set(-0.08 + (i % 3) * 0.08, 0.02 + u * 0.15, side * (0.11 + u * 0.04));
        pf.scale.setScalar(0.6 + u * 1.6);
        pf.material.opacity = st.steam * (1 - u) * 0.5;
      });
      fadeLb12(lb, ph); fitLabels75(lb, ph); hud.draw(p);
    } };
}

// =============== Sonic electric toothbrush ===============
export function buildElectricToothbrush() {
  const K = new Kit(); const R = new THREE.Group(); R.rotation.z = -Math.PI / 2 + 0.25; R.position.set(-0.24, 0.16, 0); K.root.add(R);
  const hd = K.group("handle", R, true); K.add("handle", lathe([[0.0, 0.0], [0.026, 0.0], [0.03, 0.02], [0.03, 0.26], [0.024, 0.32], [0.014, 0.34]], 48), "glass", hd, 0xeaf2fa);
  const base = new THREE.Mesh(cyl(0.05, 0.03, 48, 0.055), new THREE.MeshPhysicalMaterial({ color: 0xf0f0f4, roughness: 0.4 })); base.position.y = -0.02; R.add(base);
  const cc = K.group("chargeCoil", R); for (let i = 0; i < 7; i++) K.add("chargeCoil", new THREE.TorusGeometry(0.02, 0.0018, 6, 40).rotateX(Math.PI / 2), "copper", cc).position.y = 0.01 + i * 0.004;
  K.add("chargeCoil", cyl(0.01, 0.035, 20), "dark", cc).position.y = 0.022; const cg = glow(cc, new THREE.TorusGeometry(0.028, 0.004, 6, 40).rotateX(Math.PI / 2), 0x6ac0ff, 0); cg.position.y = 0.0;
  const bt = K.group("battery", R); K.add("battery", cyl(0.0125, 0.11, 32), "blue", bt).position.set(-0.008, 0.11, 0); K.add("battery", cyl(0.006, 0.006, 16), "steel", bt).position.set(-0.008, 0.168, 0);
  const pc = K.group("pcb", R); K.add("pcb", box(0.006, 0.14, 0.035), "green", pc, "b").position.set(0.016, 0.12, 0); const pbM = K.mat("pcb", "green", "b"); pbM.color.set(0x1a7a3a); pbM.opacity = 0.9;
  K.add("pcb", box(0.003, 0.016, 0.016), "black", pc).position.set(0.02, 0.15, 0); K.add("pcb", box(0.003, 0.01, 0.01), "black", pc).position.set(0.02, 0.1, 0.008);
  const mo = K.group("motor", R); for (const s of [-1, 1]) { K.add("motor", cyl(0.011, 0.04, 24).rotateX(Math.PI / 2), "copper", mo).position.set(s * 0.014, 0.215, 0); K.add("motor", cyl(0.005, 0.05, 12).rotateX(Math.PI / 2), "steel", mo).position.set(s * 0.014, 0.215, 0); }
  const res = new THREE.Group(); res.position.y = 0.215; mo.add(res); K.add("motor", box(0.012, 0.03, 0.02), "red", res, "n").position.set(0, 0, 0); K.add("motor", box(0.012, 0.012, 0.02), "blue", res).position.set(0, 0.021, 0);
  const sh = K.group("shaft", R); const sG = new THREE.Group(); sh.add(sG); K.add("shaft", cyl(0.0035, 0.2, 12), "wire", sG).position.y = 0.33; sG.children[0].renderOrder = 0;
  const hb = K.group("head", R); const hG = new THREE.Group(); hb.add(hG); K.add("head", lathe([[0.0, 0.33], [0.016, 0.335], [0.011, 0.36], [0.008, 0.45], [0.011, 0.49], [0.0, 0.5]], 32), "white", hG, "h");
  const bl = []; for (let j = 0; j < 7; j++) for (let i = 0; i < 3; i++) bl.push([(i - 1) * 0.005, 0.455 + j * 0.0055, 0.016, Math.PI / 2, 0, 0]);
  const brM = K.mat("head", "blue", "br"); brM.color.set(0x3ab0ff); inst(K, "head", cyl(0.0018, 0.018, 6), "blue", hG, bl, "br");
  const waves = []; for (let i = 0; i < 4; i++) { const w = glow(R, new THREE.TorusGeometry(0.03, 0.0015, 6, 48), 0x3aa8ff, 0); w.position.set(0, 0.475, 0.02); waves.push(w); }
  // ── v76 realistic details: sealed handle base cap & grip, silicone power button + LED mode rings, charging coil bobbin & base post, battery contacts, PCB components, oscillating drive stator housing, shaft bearings & sealing grommet, brush-head collar & tufts ──
  {
    // handle: bottom end cap with seal ring, rubber grip pads, top neck collar with O-ring, power button, LED mode indicators
    K.add("handle", lathe([[0, -0.002], [0.024, -0.002], [0.027, 0.002], [0.027, 0.008], [0, 0.008]], 48), "dark", hd, "cap");
    K.add("handle", ring76(0.0275, 0.0018, 48), "black", hd).position.y = 0.012;
    for (let i = 0; i < 5; i++) K.add("handle", rbox(0.03, 0.004, 0.003, 0.001), "dark", hd, "grip").position.set(0, 0.06 + i * 0.018, 0.0295);
    K.add("handle", cyl(0.016, 0.012, 32), "white", hd, "col").position.y = 0.338; K.mat("handle", "white", "col").color.set(0xd0d6de);
    K.add("handle", ring76(0.0155, 0.0015, 32), "black", hd).position.y = 0.333;
    K.add("handle", lathe([[0, 0], [0.009, 0], [0.0105, 0.002], [0.009, 0.0045], [0, 0.005]], 24).rotateX(Math.PI / 2), "blue", hd, "btn").position.set(0, 0.2, 0.029);
    for (let i = 0; i < 3; i++) { K.add("handle", ring76(0.004, 0.0008, 16).rotateX(Math.PI / 2), "steel", hd).position.set(0, 0.235 + i * 0.014, 0.0295);
      const lg = glow(hd, new THREE.CircleGeometry(0.003, 14), 0x6ac0ff, 0.5); lg.position.set(0, 0.235 + i * 0.014, 0.0305); }
    // charging coil: bobbin flanges, ferrite core disc, base charger post with coil
    for (const y of [0.008, 0.036]) K.add("chargeCoil", cyl(0.023, 0.002, 40), "dark", cc).position.y = y;
    K.add("chargeCoil", cyl(0.018, 0.002, 32), "dark", cc, "fer").position.y = 0.006;
    K.add("chargeCoil", cyl(0.018, 0.03, 32), "copper", base.parent === R ? base : R, "bc");
    K.add("chargeCoil", lathe([[0, 0.0], [0.008, 0.0], [0.008, 0.03], [0.005, 0.034], [0, 0.034]], 24), "dark", R).position.y = -0.005;
    // battery: Li-ion cell wrap bands, positive terminal insulator ring, negative contact spring, cell holder clips
    for (const y of [0.07, 0.15]) K.add("battery", cyl(0.0128, 0.004, 32), "white", bt, "band").position.set(-0.008, y, 0);
    K.add("battery", ring76(0.008, 0.0012, 20), "white", bt, "band").position.set(-0.008, 0.1655, 0);
    const bs = K.add("battery", helix(0.006, 1, 4, 0.0008), "steel", bt); bs.scale.y = 0.012; bs.position.set(-0.008, 0.044, 0);
    K.add("battery", cyl(0.009, 0.002, 20), "brass", bt).position.set(-0.008, 0.054, 0);
    for (const s of [-1, 1]) K.add("battery", box(0.002, 0.08, 0.026), "dark", bt).position.set(-0.008, 0.11, s * 0.014);
    // pcb: MCU, MOSFETs, capacitors, USB-less charging rectifier, tactile switch under the button, wire leads to motor
    K.add("pcb", box(0.003, 0.012, 0.012), "black", pc).position.set(0.02, 0.125, -0.008);
    for (const y of [0.075, 0.088]) K.add("pcb", cyl(0.004, 0.008, 14), "steel", pc).position.set(0.021, y, 0.008);
    K.add("pcb", box(0.004, 0.006, 0.006), "white", pc).position.set(0.021, 0.2, 0.029 - 0.012);
    for (const s of [-1, 1]) K.add("pcb", tube([[0.019, 0.19, s * 0.01], [0.016, 0.2, s * 0.012], [s * 0.014, 0.2, 0.0]], 0.0009, 10), s < 0 ? "red" : "black", pc);
    for (const y of [0.065, 0.185]) for (const s of [-1, 1]) screw76(K, "pcb", pc, [0.02, y, s * 0.013], "x", 0.0018);
    // motor: stator coil bobbins & housing can, magnet armature poles, pivot bearings
    for (const s of [-1, 1]) { K.add("motor", cyl(0.0125, 0.003, 24).rotateX(Math.PI / 2), "dark", mo).position.set(s * 0.014, 0.215, 0.02);
      K.add("motor", cyl(0.0125, 0.003, 24).rotateX(Math.PI / 2), "dark", mo).position.set(s * 0.014, 0.215, -0.02); }
    K.add("motor", new THREE.CylinderGeometry(0.028, 0.028, 0.05, 40, 1, true, Math.PI * 0.15, Math.PI * 1.7), "steel", mo, "can").position.y = 0.215; K.mat("motor", "steel", "can").side = THREE.DoubleSide;
    K.add("motor", cyl(0.028, 0.003, 40), "dark", mo).position.y = 0.19;
    K.add("motor", cyl(0.028, 0.003, 40), "dark", mo).position.y = 0.241;
    K.add("motor", box(0.014, 0.03, 0.004), "steel", res).position.set(0, 0, -0.011);
    // shaft: drive shaft coupling to armature, upper/lower bushings, rubber sealing grommet at the neck
    K.add("shaft", cyl(0.006, 0.012, 16), "brass", sG).position.y = 0.236;
    K.add("shaft", cyl(0.006, 0.006, 16), "dark", sh).position.y = 0.29;
    K.add("shaft", cyl(0.006, 0.006, 16), "dark", sh).position.y = 0.325;
    K.add("shaft", lathe([[0.0035, 0], [0.009, 0], [0.01, 0.003], [0.008, 0.008], [0.004, 0.01], [0.0035, 0.01]], 24), "black", sh).position.y = 0.336;
    // head: detachable neck collar with snap lugs, brush head disc, tuft holes, multi-length bristle tufts
    K.add("head", cyl(0.013, 0.014, 32), "white", hG, "h").position.y = 0.338;
    for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; K.add("head", box(0.003, 0.006, 0.002), "white", hG, "h").position.set(Math.cos(a) * 0.0125, 0.334, Math.sin(a) * 0.0125); }
    const tufts = []; for (let j = 0; j < 7; j++) for (let i = 0; i < 3; i++) tufts.push([(i - 1) * 0.005, 0.455 + j * 0.0055, 0.0105, Math.PI / 2, 0, 0]);
    inst(K, "head", new THREE.TorusGeometry(0.0022, 0.0005, 5, 10), "white", hG, tufts, "tf");
    const outer = []; for (let j = 0; j < 8; j++) for (const s of [-1, 1]) outer.push([s * 0.0095, 0.4525 + j * 0.0055, 0.0155, Math.PI / 2, 0, 0]);
    inst(K, "head", cyl(0.0016, 0.016, 6).rotateX(Math.PI / 2), "white", hG, outer, "ow");
    K.add("head", rbox(0.022, 0.04, 0.004, 0.002), "blue", hG, "bk").position.set(0, 0.472, -0.009);
  }
  const st = { chg: 0, drv: 0, mag: 0, osc: 0, sweep: 0, sonic: 0 };
  K.flow({ parent: R, pts: [[0, -0.05, 0.03], [0, -0.01, 0.03], [0, 0.03, 0.03]], c0: 0x6ac0ff, n: 4, speed: 0.06, size: 0.012, active: () => st.chg });
  K.flow({ parent: R, pts: [[0.016, 0.06, 0.02], [0.02, 0.15, 0.02], [0.014, 0.2, 0.012]], c0: 0xff6a3a, c1: 0x3a8aff, n: 5, speed: 0.08, size: 0.01, active: () => st.drv + st.mag * 0.8 });
  const hud = makeElectricToothbrushHud();
  const lb = [
    mkLabel75(K.root, "1 · QI INDUCTIVE COIL", "#3ae07a", 0.0, 0.42, 0.09, 0.28),
    mkLabel75(K.root, "2 · 260 Hz DRIVER PCB", "#fb923c", 0.0, 0.42, 0.09, 0.28),
    mkLabel75(K.root, "3 · N⇄S ELECTROMAGNETS", "#ef4444", 0.0, 0.42, 0.09, 0.29),
    mkLabel75(K.root, "4 · 31,000/min SHAFT", "#38bdf8", 0.0, 0.42, 0.09, 0.28),
    mkLabel75(K.root, "5 · BRISTLE SWEEP", "#38bdf8", 0.0, 0.42, 0.09, 0.26),
    mkLabel75(K.root, "6 · SONIC FLUID JETS", "#3ae07a", 0.0, 0.42, 0.10, 0.28),
  ];
  const CAMS = [
    [[-0.22, 0.16, 0.0], 0.68, [0.35, 0.35, 1.5]],
    [[-0.10, 0.19, 0.0], 0.68, [0.35, 0.35, 1.5]],
    [[-0.02, 0.22, 0.0], 0.66, [0.35, 0.4, 1.5]],
    [[0.08, 0.25, 0.0], 0.72, [0.4, 0.4, 1.5]],
    [[0.20, 0.28, 0.0], 0.66, [0.45, 0.4, 1.45]],
    [[0.18, 0.28, 0.0], 0.74, [0.45, 0.45, 1.45]],
  ];
  return { K, closeup: "motor", closeDir: [0.4, 0.5, 1.6], steps: TBR_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { handle: [0, 0, -0.2], chargeCoil: [-0.1, -0.06, 0.08], battery: [-0.02, -0.1, 0.08], pcb: [0, 0.1, 0.1], motor: [0.02, 0.1, 0.12], shaft: [0.1, 0.06, 0.1], head: [0.16, 0.1, 0.06] },
    animate(t) {
      const p = ((t % TBR_T) + TBR_T) % TBR_T, ph = stepIdx(TBR_STEPS, p);
      const S = electricToothbrushState(p);
      st.chg = ph === 0 ? 1 : 0;
      st.drv = ph === 1 ? 1 : 0;
      st.mag = ph === 2 ? 1 : 0;
      st.osc = ph === 3 ? 1 : 0;
      st.sweep = ph === 4 ? 1 : 0;
      st.sonic = ph === 5 ? 1 : 0;
      cg.material.opacity = st.chg * (0.45 + 0.45 * Math.sin(t * 8));
      const a = S.amp * 0.15 * Math.sin(t * 48);
      res.rotation.y = a * 2.1;
      sG.rotation.y = a;
      hG.rotation.y = a;
      setEm(K.mat("motor", "copper", undefined), [1, 0.5, 0.2], st.drv || st.mag || st.osc ? 0.38 : 0.08 * S.amp);
      setEm(pbM, [0.2, 0.9, 0.4], st.drv ? 0.3 : 0);
      waves.forEach((w, i) => {
        const u = (t * 0.95 + i / 4) % 1;
        const sc = 1 + u * 2.4;
        w.scale.set(sc, sc, sc);
        w.material.opacity = (st.sonic + st.sweep * 0.35) * (1 - u) * 0.75;
      });
      fadeLb12(lb, ph); fitLabels75(lb, ph); hud.draw(p);
    } };
}

// =============== Foil electric shaver ===============
export function buildElectricShaver() {
  const K = new Kit(); const HY = 0.31;
  const bd = K.group("body", K.root, true); K.add("body", rbox(0.13, 0.27, 0.06, 0.028), "glass", bd, 0xe8eef6).position.y = 0.155; K.add("body", rbox(0.15, 0.03, 0.07, 0.012), "glass", bd, 0xe8eef6).position.y = 0.29;
  const bt = K.group("battery"); K.add("battery", cyl(0.012, 0.09, 32), "blue", bt).position.set(-0.025, 0.08, 0); K.add("battery", cyl(0.012, 0.09, 32), "blue", bt).position.set(0.005, 0.08, 0);
  const pc = K.group("pcb"); K.add("pcb", box(0.1, 0.07, 0.004), "green", pc, "b").position.set(0, 0.165, -0.018); K.mat("pcb", "green", "b").color.set(0x1a7a3a); K.mat("pcb", "green", "b").opacity = 0.9;
  K.add("pcb", box(0.016, 0.016, 0.004), "black", pc).position.set(-0.02, 0.17, -0.014); K.add("pcb", box(0.01, 0.006, 0.004), "black", pc).position.set(0.025, 0.155, -0.014);
  const mo = K.group("motor"); for (const s of [-1, 1]) { K.add("motor", cyl(0.012, 0.03, 24).rotateZ(Math.PI / 2), "copper", mo).position.set(s * 0.035, 0.235, 0); K.add("motor", box(0.012, 0.03, 0.03), "steel", mo).position.set(s * 0.052, 0.235, 0); }
  const arm = new THREE.Group(); mo.add(arm); K.add("motor", box(0.04, 0.02, 0.022), "red", arm, "a").position.set(0, 0.235, 0); K.add("motor", cyl(0.003, 0.06, 10), "steel", arm).position.set(0, 0.27, 0);
  const cu = K.group("cutter"); const cG = new THREE.Group(); cu.add(cG); K.add("cutter", box(0.11, 0.008, 0.012), "dark", cG).position.y = HY;
  for (let i = 0; i < 13; i++) K.add("cutter", new THREE.TorusGeometry(0.026, 0.0012, 4, 24, Math.PI).rotateY(Math.PI / 2), "wire", cG).position.set(-0.054 + i * 0.009, HY, 0);
  const fo = K.group("foil"); const fM = new THREE.MeshPhysicalMaterial({ color: 0xc8ccd4, metalness: 1, roughness: 0.3, alphaMap: foilTex(), alphaTest: 0.5, side: THREE.DoubleSide });
  const f1 = own(K, "foil", new THREE.Mesh(half(0.029, 0.13, Math.PI / 2, Math.PI / 2).rotateZ(Math.PI / 2), fM), fo); f1.position.y = HY;
  const f2 = own(K, "foil", new THREE.Mesh(half(0.029, 0.06, 0, Math.PI / 2).rotateZ(Math.PI / 2), fM), fo); f2.position.set(-0.035, HY, 0);
  for (const s of [-1, 1]) K.add("foil", box(0.006, 0.03, 0.062), "steel", fo).position.set(s * 0.068, HY - 0.005, 0);
  const hr = K.group("hairs"); const skM = K.mat("hairs", "clearPlastic", "skin"); skM.color.set(0xf0c0a0); skM.opacity = 0.55; own(K, "hairs", new THREE.Mesh(box(0.22, 0.02, 0.12), skM), hr).position.y = HY + 0.06; hr.children[0].renderOrder = 2;
  const hairs = []; for (let i = 0; i < 18; i++) { const h = K.add("hairs", cyl(0.0012, 1, 6).translate(0, -0.5, 0), "black", hr); h.position.set(-0.08 + (i % 9) * 0.02 + (i > 8 ? 0.01 : 0), HY + 0.05, i > 8 ? 0.012 : -0.012); h.rotation.z = 0.2 * Math.sin(i * 2.3); hairs.push(h); }
  // ── v76 realistic details: rubber grip panels & power switch, charging pins, battery contacts, PCB components, linear motor stator poles & eccentric drive, cutter block springs & blade carrier, foil frame latches & trimmer bar ──
  {
    // body: rubber grip side panels with ribs, front power switch with lock, LED battery indicator, bottom charging socket pins, rear trimmer slider, housing seam & screws
    for (const s of [-1, 1]) { K.add("body", rbox(0.006, 0.2, 0.05, 0.003), "black", bd, "grip").position.set(s * 0.066, 0.14, 0);
      for (let i = 0; i < 9; i++) K.add("body", box(0.002, 0.003, 0.044), "dark", bd).position.set(s * 0.0695, 0.06 + i * 0.02, 0); }
    K.add("body", rbox(0.03, 0.05, 0.006, 0.004), "steel", bd, "sw").position.set(0, 0.19, 0.031);
    K.add("body", box(0.02, 0.003, 0.002), "dark", bd).position.set(0, 0.172, 0.0345);
    for (let i = 0; i < 3; i++) { const lg = glow(bd, new THREE.CircleGeometry(0.003, 12), 0x4dff9a, 0.55); lg.position.set(-0.012 + i * 0.012, 0.1, 0.0305); }
    for (const s of [-1, 1]) K.add("body", cyl(0.0025, 0.006, 10), "brass", bd).position.set(s * 0.008, 0.018, 0);
    K.add("body", rbox(0.024, 0.008, 0.004, 0.001), "dark", bd).position.set(0, 0.02, 0.0);
    K.add("body", rbox(0.026, 0.03, 0.005, 0.003), "dark", bd).position.set(0, 0.25, -0.031);
    K.add("body", rbox(0.15, 0.003, 0.07, 0.001), "dark", bd, "seam").position.y = 0.276;
    for (const s of [-1, 1]) screw76(K, "body", bd, [s * 0.045, 0.02, 0.0], "-y", 0.0028);
    // battery: two Li-ion cells with wrap bands, series bridge strap, contact springs
    for (const x of [-0.025, 0.005]) { for (const y of [0.05, 0.11]) K.add("battery", cyl(0.0123, 0.004, 32), "white", bt, "band").position.set(x, y, 0);
      K.add("battery", cyl(0.005, 0.003, 14), "steel", bt).position.set(x, 0.1265, 0);
      const sp3 = K.add("battery", helix(0.006, 1, 3, 0.0008), "steel", bt); sp3.scale.y = 0.008; sp3.position.set(x, 0.03, 0); }
    K.add("battery", box(0.034, 0.0015, 0.008), "brass", bt).position.set(-0.01, 0.128, 0);
    K.add("battery", rbox(0.06, 0.006, 0.03, 0.002), "dark", bt).position.set(-0.01, 0.03, 0);
    // pcb: MCU, capacitors, MOSFET, charging IC, connector, mounting screws
    K.add("pcb", box(0.012, 0.012, 0.003), "black", pc).position.set(0.0, 0.165, -0.014);
    for (const x of [-0.038, 0.04]) K.add("pcb", cyl(0.004, 0.01, 14).rotateX(Math.PI / 2), "steel", pc).position.set(x, 0.15, -0.011);
    K.add("pcb", box(0.008, 0.005, 0.003), "white", pc).position.set(0.03, 0.185, -0.014);
    K.add("pcb", rbox(0.014, 0.006, 0.004, 0.001), "dark", pc).position.set(-0.035, 0.19, -0.014);
    for (const [x, y] of [[-0.045, 0.137], [0.045, 0.137], [-0.045, 0.193], [0.045, 0.193]]) screw76(K, "pcb", pc, [x, y, -0.0155], "z", 0.0018);
    // motor: linear motor laminated stator poles, coil bobbin flanges, armature suspension leaf springs, eccentric cam & drive lever to cutter
    for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) K.add("motor", box(0.012, 0.031, 0.0012), "steel", mo).position.set(s * 0.052, 0.235, -0.012 + i * 0.006);
      for (const dx of [-0.016, 0.016]) K.add("motor", cyl(0.0135, 0.002, 24).rotateZ(Math.PI / 2), "dark", mo).position.set(s * 0.035 + dx, 0.235, 0); }
    for (const s of [-1, 1]) { const lf = K.add("motor", box(0.002, 0.04, 0.018), "steel", mo, "leaf"); lf.position.set(s * 0.026, 0.235, 0); }
    K.add("motor", rbox(0.07, 0.006, 0.03, 0.002), "dark", mo).position.set(0, 0.212, 0);
    K.add("motor", cyl(0.007, 0.008, 18), "brass", arm).position.set(0, 0.262, 0);
    K.add("motor", cyl(0.0025, 0.01, 10), "steel", arm).position.set(0.004, 0.262, 0.004);
    K.add("motor", box(0.012, 0.018, 0.006), "dark", arm).position.set(0, 0.292, 0);
    // cutter: blade carrier bar, curved micro-blade spine, tension springs at both ends, drive slot fork
    K.add("cutter", box(0.116, 0.006, 0.016), "dark", cG, "car").position.y = HY - 0.006;
    for (let i = 0; i < 13; i++) K.add("cutter", box(0.0016, 0.012, 0.004), "steel", cG).position.set(-0.054 + i * 0.009, HY + 0.02, 0);
    for (const s of [-1, 1]) { const ts2 = K.add("cutter", helix(0.004, 1, 5, 0.0007), "steel", cu); ts2.scale.y = 0.014; ts2.position.set(s * 0.05, HY - 0.026, 0);
      K.add("cutter", cyl(0.005, 0.003, 12), "dark", cu).position.set(s * 0.05, HY - 0.034, 0); }
    K.add("cutter", rbox(0.014, 0.012, 0.01, 0.002), "dark", cG).position.set(0, HY - 0.014, 0);
    // foil: outer foil frame with side release latches, foil retaining ribs, pop-up trimmer bar on the back
    K.add("foil", rbox(0.146, 0.012, 0.066, 0.004), "dark", fo, "frm").position.y = HY - 0.024;
    for (const s of [-1, 1]) { K.add("foil", rbox(0.008, 0.022, 0.03, 0.002), "orange", fo, "lat").position.set(s * 0.073, HY - 0.02, 0);
      for (let i = 0; i < 3; i++) K.add("foil", box(0.002, 0.002, 0.024), "dark", fo).position.set(s * 0.0775, HY - 0.026 + i * 0.006, 0); }
    for (const z of [-0.03, 0.03]) K.add("foil", box(0.13, 0.004, 0.003), "steel", fo).position.set(0, HY - 0.012, z);
    K.add("foil", rbox(0.1, 0.012, 0.004, 0.001), "steel", fo, "trm").position.set(0, HY - 0.004, -0.033);
    for (let i = 0; i < 20; i++) K.add("foil", box(0.002, 0.006, 0.001), "dark", fo).position.set(-0.0475 + i * 0.005, HY + 0.002, -0.0355);
  }
  const st = { pow: 0, osc: 0, foil: 0, enter: 0, cut: 0, smooth: 0 };
  K.flow({ pts: [[-0.01, 0.13, 0.02], [0, 0.2, 0.02], [0, 0.235, 0.02]], c0: 0xff6a3a, n: 4, speed: 0.06, size: 0.01, active: () => st.pow + st.osc * 0.6 });
  K.flow({ pts: [[-0.03, HY + 0.045, 0.04], [0.03, HY + 0.045, 0.04]], c0: 0x3aa8ff, n: 3, speed: 0.05, size: 0.012, active: () => st.cut + st.osc * 0.5 });
  const hud = makeElectricShaverHud();
  const lb = [
    mkLabel75(K.root, "1 · BATTERY + SMART PCB", "#fb923c", 0.0, 0.5, 0.08, 0.28),
    mkLabel75(K.root, "2 · 13,000/min LINEAR MOTOR", "#ef4444", 0.0, 0.5, 0.08, 0.30),
    mkLabel75(K.root, "3 · 0.05 mm FOIL GUARD", "#38bdf8", 0.0, 0.5, 0.08, 0.28),
    mkLabel75(K.root, "4 · STUBBLE ENTERS SLOTS", "#38bdf8", 0.0, 0.5, 0.08, 0.29),
    mkLabel75(K.root, "5 · MICRO-SCISSOR CUT", "#3ae07a", 0.0, 0.5, 0.08, 0.28),
    mkLabel75(K.root, "6 · SMOOTH SKIN SAFE ✓", "#3ae07a", 0.0, 0.5, 0.08, 0.28),
  ];
  const CAMS = [
    [[0.0, 0.14, 0.0], 0.72, [0.45, 0.25, 1.5]],
    [[0.0, 0.24, 0.0], 0.66, [0.45, 0.3, 1.5]],
    [[0.0, HY + 0.01, 0.0], 0.62, [-0.5, 0.35, 1.45]],
    [[0.0, HY + 0.03, 0.0], 0.58, [0.4, 0.35, 1.45]],
    [[0.0, HY + 0.03, 0.0], 0.58, [0.45, 0.35, 1.45]],
    [[0.0, 0.24, 0.0], 0.76, [0.45, 0.4, 1.5]],
  ];
  return { K, closeup: "cutter", closeDir: [0.4, 0.4, 1.6], steps: SHV_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { body: [0, -0.05, -0.2], battery: [-0.12, -0.08, 0.06], pcb: [0.12, -0.04, 0.06], motor: [0, 0.0, 0.14], cutter: [0, 0.08, 0.12], foil: [0, 0.16, 0.06], hairs: [0, 0.24, 0] },
    animate(t) {
      const p = ((t % SHV_T) + SHV_T) % SHV_T, ph = stepIdx(SHV_STEPS, p);
      const S = electricShaverState(p);
      st.pow = ph === 0 ? 1 : 0;
      st.osc = ph === 1 ? 1 : 0;
      st.foil = ph === 2 ? 1 : 0;
      st.enter = ph === 3 ? 1 : 0;
      st.cut = ph === 4 ? 1 : 0;
      st.smooth = ph === 5 ? 1 : 0;
      const dx = S.speed * 0.0045 * Math.sin(t * 52);
      arm.position.x = dx; cG.position.x = dx;
      setEm(K.mat("motor", "copper", undefined), [1, 0.5, 0.2], S.speed * 0.38);
      setEm(K.mat("pcb", "green", "b"), [0.2, 0.9, 0.4], st.pow ? 0.3 : 0);
      const L = lerp(0.013, 0.037, clamp((S.hairMm - 0.08) / 1.12, 0, 1));
      hairs.forEach((h) => (h.scale.y = L));
      fadeLb12(lb, ph); fitLabels75(lb, ph); hud.draw(p);
    } };
}

// =============== Trigger spray bottle ===============
export function buildSprayBottle() {
  const K = new Kit(); const CY = 0.31;
  const bt = K.group("bottle", K.root, true); K.add("bottle", lathe([[0, 0], [0.07, 0], [0.075, 0.02], [0.075, 0.2], [0.04, 0.25], [0.025, 0.26], [0.025, 0.28]], 48), "glass", bt, 0xe0f0ff);
  const lM = K.mat("bottle", "clearPlastic", "l"); lM.color.set(0x5ad0a0); lM.opacity = 0.45; const liq = own(K, "bottle", new THREE.Mesh(cyl(0.071, 1, 48).translate(0, 0.5, 0), lM), bt); liq.position.y = 0.004; liq.scale.y = 0.15; liq.renderOrder = 2;
  K.add("bottle", cyl(0.032, 0.03, 32), "white", bt, "cap").position.y = 0.285; K.mat("bottle", "white", "cap").color.set(0xe8e8ec);
  const dt = K.group("dipTube"); const dM = K.mat("dipTube", "clearPlastic", "d"); dM.opacity = 0.5; own(K, "dipTube", new THREE.Mesh(cyl(0.005, 0.27, 16, 0.005, true), dM), dt).position.set(0, 0.145, 0);
  const ps = K.group("piston"); const cM = K.mat("piston", "clearPlastic", "cy"); cM.color.set(0xc8d8f0); cM.opacity = 0.4; cM.side = THREE.DoubleSide;
  own(K, "piston", new THREE.Mesh(cutLatheX([[0.016, 0.0], [0.016, 0.06]], 40), cM), ps).position.set(0.01, CY, 0); ps.children[0].renderOrder = 2;
  const pG = new THREE.Group(); ps.add(pG); K.add("piston", cyl(0.015, 0.012, 32).rotateZ(Math.PI / 2), "white", pG, "p").position.set(0.055, CY, 0); K.add("piston", cyl(0.005, 0.03, 12).rotateZ(Math.PI / 2), "white", pG, "p").position.set(0.075, CY, 0); K.mat("piston", "white", "p").color.set(0x3a8aff);
  const fill = own(K, "piston", new THREE.Mesh(cyl(0.014, 1, 24).rotateZ(Math.PI / 2).translate(0.5, 0, 0), K.mat("bottle", "clearPlastic", "l")), ps); fill.position.set(0.012, CY, 0); fill.renderOrder = 2;
  const sp = K.group("spring"); const spr = K.add("spring", helix(0.01, 1, 7, 0.0013).rotateZ(-Math.PI / 2), "steel", sp); spr.position.set(0.012, CY, 0);
  const ch = (p, q) => own(K, "piston", new THREE.Mesh(tube([p, q], 0.006, 4), cM), ps);
  ch([0.0, 0.27, 0], [0.0, CY - 0.012, 0]); ch([0.0, CY + 0.012, 0], [0.0, 0.36, 0]); own(K, "piston", new THREE.Mesh(tube([[0, 0.36, 0], [0.02, 0.37, 0], [0.12, 0.37, 0]], 0.006, 20), cM), ps);
  const iv = K.group("intakeValve"); const iBall = K.add("intakeValve", new THREE.SphereGeometry(0.0055, 16, 12), "steel", iv); K.add("intakeValve", new THREE.TorusGeometry(0.0055, 0.0015, 6, 20).rotateX(Math.PI / 2), "black", iv).position.set(0, 0.278, 0);
  const ov = K.group("dischargeValve"); const oBall = K.add("dischargeValve", new THREE.SphereGeometry(0.0055, 16, 12), "red", ov); K.add("dischargeValve", new THREE.TorusGeometry(0.0055, 0.0015, 6, 20).rotateX(Math.PI / 2), "black", ov).position.set(0, 0.335, 0);
  const tr = K.group("trigger"); const tG = new THREE.Group(); tG.position.set(0.1, 0.35, 0); tr.add(tG);
  const ts = new THREE.Shape(); ts.moveTo(-0.006, 0.0); ts.lineTo(0.008, 0.0); ts.quadraticCurveTo(0.02, -0.06, 0.006, -0.12); ts.lineTo(-0.008, -0.12); ts.quadraticCurveTo(0.004, -0.06, -0.006, 0.0);
  K.add("trigger", extrude(ts, 0.026).translate(0, 0, -0.013), "orange", tG, "t"); K.mat("trigger", "orange", "t").color.set(0xf06a3a); K.add("trigger", cyl(0.003, 0.034, 10).rotateX(Math.PI / 2), "steel", tr).position.set(0.1, 0.35, 0);
  const shroud = K.add("trigger", rbox(0.15, 0.05, 0.05, 0.015), "glass", tr, 0xf06a3a); shroud.position.set(0.055, 0.365, 0);
  const nz = K.group("nozzle"); K.add("nozzle", cyl(0.014, 0.022, 24).rotateZ(Math.PI / 2), "orange", nz, "n").position.set(0.135, 0.37, 0); K.mat("nozzle", "orange", "n").color.set(0xe8e8ec);
  K.add("nozzle", new THREE.TorusGeometry(0.006, 0.0015, 6, 20).rotateY(Math.PI / 2), "dark", nz).position.set(0.147, 0.37, 0);
  const mist = glow(K.root, new THREE.ConeGeometry(0.05, 0.15, 32, 1, true).rotateZ(Math.PI / 2).translate(0.225, 0.37, 0), 0x9fe8ff, 0);
  // ── v76 realistic details: contoured bottle grip waist & base ring, threaded neck collar & gasket, dip-tube strainer, piston seals, valve cages, trigger hinge bosses & piston link, twist nozzle with swirl chamber ──
  {
    // bottle: contoured waist grip ribs, base ring, molded graduation marks, threaded neck, closure collar with knurl & gasket
    for (let i = 0; i < 3; i++) K.add("bottle", ring76(0.0755, 0.0018, 48), "clearPlastic", bt).position.y = 0.08 + i * 0.025;
    K.add("bottle", ring76(0.073, 0.003, 48), "clearPlastic", bt).position.y = 0.006;
    for (let i = 0; i < 4; i++) K.add("bottle", box(0.001, 0.0015, 0.012 + (i % 2) * 0.006), "white", bt).position.set(0.0, 0.05 + i * 0.035, 0.0755);
    K.add("bottle", thread(0.026, 0.022, 0.004, 0.0015), "white", bt, "thr").position.y = 0.268;
    K.add("bottle", cyl(0.033, 0.032, 40), "white", bt, "cap").position.y = 0.285;
    for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU; K.add("bottle", box(0.0018, 0.026, 0.002), "white", bt, "cap").position.set(Math.cos(a) * 0.0332, 0.285, Math.sin(a) * 0.0332); }
    K.add("bottle", ring76(0.028, 0.002, 32), "black", bt).position.y = 0.2695;
    K.add("bottle", cyl(0.036, 0.012, 40, 0.03), "white", bt, "cap").position.y = 0.306;
    // dip tube: bottom intake strainer basket with slots, tube retaining barb at the valve housing
    K.add("dipTube", lathe([[0, 0], [0.008, 0], [0.0085, 0.004], [0.007, 0.016], [0.005, 0.018]], 20), "white", dt, "str").position.set(0, 0.006, 0);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; K.add("dipTube", box(0.0012, 0.01, 0.002), "dark", dt).position.set(Math.cos(a) * 0.0082, 0.013, Math.sin(a) * 0.0082); }
    K.add("dipTube", cyl(0.0065, 0.008, 16), "white", dt, "str").position.set(0, 0.262, 0);
    // piston: piston head lip seals, rod end button contacting the trigger, cylinder rear cap & front gland
    for (const dx of [-0.004, 0.004]) K.add("piston", ring76(0.0152, 0.0012, 24).rotateZ(Math.PI / 2), "black", pG).position.set(0.055 + dx, CY, 0);
    K.add("piston", cyl(0.008, 0.004, 16).rotateZ(Math.PI / 2), "white", pG, "p").position.set(0.091, CY, 0);
    K.add("piston", cyl(0.018, 0.004, 32).rotateZ(Math.PI / 2), "white", ps, "cap").position.set(0.008, CY, 0);
    K.add("piston", cyl(0.018, 0.005, 32).rotateZ(Math.PI / 2), "white", ps, "cap").position.set(0.071, CY, 0);
    K.mat("piston", "white", "cap").color.set(0xe8ecf2);
    K.add("piston", cyl(0.009, 0.018, 20), "white", ps, "cap").position.set(0, 0.292, 0);
    // spring: spring seat washer at the cylinder rear
    K.add("spring", ring76(0.011, 0.0012, 20).rotateZ(Math.PI / 2), "steel", sp).position.set(0.012, CY, 0);
    // intake valve: ball cage ribs & retainer, lower valve body
    for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; K.add("intakeValve", box(0.0015, 0.012, 0.002), "white", iv).position.set(Math.cos(a) * 0.007, 0.284, Math.sin(a) * 0.007); }
    K.add("intakeValve", cyl(0.008, 0.003, 18), "white", iv).position.set(0, 0.291, 0);
    K.add("intakeValve", cyl(0.008, 0.012, 18, 0.008, true), "white", iv, "vb").position.set(0, 0.283, 0);
    // discharge valve: upper ball cage, spring-loaded retainer, outlet body
    for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; K.add("dischargeValve", box(0.0015, 0.012, 0.002), "white", ov).position.set(Math.cos(a) * 0.007, 0.341, Math.sin(a) * 0.007); }
    const os = K.add("dischargeValve", helix(0.004, 1, 4, 0.0006), "steel", ov); os.scale.y = 0.008; os.position.set(0, 0.347, 0);
    K.add("dischargeValve", cyl(0.008, 0.003, 18), "white", ov).position.set(0, 0.356, 0);
    // trigger: hinge pin head & retaining boss, pivot bosses on the shroud, link finger engaging piston rod, finger grooves
    for (const s of [-1, 1]) K.add("trigger", cyl(0.005, 0.003, 14).rotateX(Math.PI / 2), "steel", tr).position.set(0.1, 0.35, s * 0.0175);
    for (const s of [-1, 1]) K.add("trigger", cyl(0.007, 0.006, 16).rotateX(Math.PI / 2), "orange", tr, "t").position.set(0.1, 0.35, s * 0.022);
    K.add("trigger", box(0.006, 0.03, 0.012), "orange", tG, "t").position.set(-0.004, -0.035, 0);
    for (let i = 0; i < 3; i++) K.add("trigger", rbox(0.003, 0.004, 0.024, 0.001), "orange", tG, "t").position.set(0.012, -0.05 - i * 0.022, 0);
    K.add("trigger", rbox(0.05, 0.03, 0.052, 0.012), "orange", tr, "t").position.set(0.0, 0.345, 0);
    // nozzle: twist-adjustable knurled cap, orifice disc, internal helical spin chamber vanes
    K.add("nozzle", cyl(0.015, 0.018, 28).rotateZ(Math.PI / 2), "white", nz, "n").position.set(0.134, 0.37, 0);
    for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU; K.add("nozzle", box(0.014, 0.0016, 0.002), "dark", nz).position.set(0.134, 0.37 + Math.cos(a) * 0.0152, Math.sin(a) * 0.0152); }
    K.add("nozzle", cyl(0.011, 0.003, 24).rotateZ(Math.PI / 2), "white", nz, "n").position.set(0.1465, 0.37, 0);
    for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; const vn = K.add("nozzle", box(0.008, 0.0012, 0.005), "dark", nz); vn.position.set(0.124, 0.37 + Math.cos(a) * 0.006, Math.sin(a) * 0.006); vn.rotation.x = a; vn.rotation.z = 0.6; }
    K.add("nozzle", new THREE.ConeGeometry(0.003, 0.004, 12).rotateZ(-Math.PI / 2), "dark", nz).position.set(0.121, 0.37, 0);
  }
  const st = { sq: 0, open: 0, mist: 0, ret: 0 };
  for (const [dy, dz] of [[0, 0], [0.03, 0.02], [-0.03, -0.02], [0.02, -0.03], [-0.02, 0.03], [0.04, -0.01], [-0.04, 0.01]]) K.flow({ pts: [[0.15, 0.37, 0], [0.22, 0.37 + dy * 0.6, dz * 0.6], [0.3, 0.37 + dy * 1.2, dz * 1.2]], c0: 0x5ad0ff, c1: 0xd0f4ff, n: 6, speed: 0.22, size: 0.007, active: () => st.mist });
  K.flow({ pts: [[0.018, CY, 0.0], [0.0, CY + 0.02, 0], [0.0, 0.36, 0], [0.06, 0.37, 0], [0.14, 0.37, 0]], c0: 0x5ad0a0, n: 7, speed: 0.12, size: 0.01, active: () => st.open + st.mist });
  K.flow({ pts: [[0, 0.02, 0], [0, 0.15, 0], [0, 0.27, 0], [0, CY, 0], [0.02, CY, 0]], c0: 0x2a9a70, c1: 0x5ad0a0, n: 9, speed: 0.15, size: 0.01, active: () => st.ret });
  K.flow({ pts: [[0.13, 0.25, 0.03], [0.1, 0.25, 0.03]], c0: 0xff6a3a, n: 2, speed: 0.04, size: 0.016, active: () => st.sq });
  const hud = makeSprayBottleHud();
  const lb = [
    mkLabel75(K.root, "1 · TRIGGER + PISTON", "#fb923c", 0.0, 0.5, 0.08, 0.26),
    mkLabel75(K.root, "2 · INTAKE BALL SEALED", "#ef4444", 0.0, 0.5, 0.08, 0.28),
    mkLabel75(K.root, "3 · OUTLET BALL OPEN", "#3ae07a", 0.0, 0.5, 0.08, 0.27),
    mkLabel75(K.root, "4 · SWIRL ATOMIZER MIST", "#38bdf8", 0.0, 0.5, 0.08, 0.29),
    mkLabel75(K.root, "5 · SPRING VACUUM", "#a78bfa", 0.0, 0.5, 0.09, 0.26),
    mkLabel75(K.root, "6 · DIP TUBE REFILL", "#3ae07a", 0.0, 0.5, 0.08, 0.26),
  ];
  const CAMS = [
    [[0.05, 0.31, 0.0], 0.68, [0.45, 0.25, 1.5]],
    [[0.0, 0.29, 0.0], 0.58, [0.4, 0.2, 1.5]],
    [[0.02, 0.34, 0.0], 0.58, [0.4, 0.25, 1.5]],
    [[0.14, 0.36, 0.0], 0.72, [0.35, 0.25, 1.55]],
    [[0.04, 0.31, 0.0], 0.62, [0.45, 0.25, 1.5]],
    [[0.0, 0.20, 0.0], 0.74, [0.4, 0.25, 1.5]],
  ];
  return { K, closeup: "piston", closeDir: [0.5, 0.3, 1.6], steps: SPR_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { bottle: [0, -0.2, 0], dipTube: [-0.1, -0.1, 0.12], piston: [0, 0.05, 0.18], spring: [-0.05, 0.08, 0.22], intakeValve: [-0.1, 0, 0.2], dischargeValve: [-0.1, 0.08, 0.2], trigger: [0.1, -0.04, 0.12], nozzle: [0.15, 0.06, 0.1] },
    animate(t) {
      const p = ((t % SPR_T) + SPR_T) % SPR_T, ph = stepIdx(SPR_STEPS, p);
      const S = sprayBottleState(p);
      st.sq = ph <= 1 ? 1 : 0;
      st.open = ph === 2 ? 1 : 0;
      st.mist = S.mist;
      st.ret = ph >= 4 ? 1 : 0;
      const d = S.press * 0.025;
      pG.position.x = -d;
      tG.rotation.z = -S.press * 0.28;
      spr.scale.x = 0.043 - d;
      fill.scale.x = Math.max(0.002, 0.043 - d);
      oBall.position.set(0, 0.335 + (S.disOpen ? 0.0065 : 0), 0);
      iBall.position.set(0, 0.278 + (S.inOpen ? 0.0065 : 0), 0);
      mist.material.opacity += (S.mist * 0.25 * (0.8 + 0.2 * Math.sin(t * 20)) - mist.material.opacity) * 0.18;
      liq.scale.y = 0.15;
      fadeLb12(lb, ph); fitLabels75(lb, ph); hud.draw(p);
    } };
}
