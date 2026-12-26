import * as THREE from "three";
import { Kit, gear, helix, spiral, lathe, cyl, box, tube, rbox, extrude, sm, lerp, clamp, TAU } from "./mechanisms.js";
import { stepIdx, EL_T, EL_STEPS, elevatorState, makeElevatorHud, ES_T, ES_STEPS, makeEscalatorHud, IC_T, IC_STEPS, inductionState, makeInductionHud, OV_T, OV_STEPS, ovenState, makeOvenHud, EM_T, EM_STEPS, espressoState, makeEspressoHud } from "./medviz.js";
function mkLabel5(parent, text, color, x, y, z, w = 0.34) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 96; const g = c.getContext("2d");
  g.fillStyle = "rgba(10,16,28,0.82)"; g.strokeStyle = color; g.lineWidth = 6; g.beginPath(); g.roundRect(4, 4, 248, 88, 22); g.fill(); g.stroke();
  g.fillStyle = color; let fs = 42; g.font = "bold 42px system-ui, sans-serif"; while (g.measureText(text).width > 226 && fs > 18) { fs -= 2; g.font = "bold " + fs + "px system-ui, sans-serif"; } g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 128, 50);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, depthTest: false })); s.scale.set(w, w * 0.375, 1); s.position.set(x, y, z); s.renderOrder = 31; s.raycast = () => {}; parent.add(s); return s;
}
const fadeLb5 = (arr, ph) => arr.forEach((l, i) => { if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18; else l.material.opacity = 0; });

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const S01 = (x) => sm(clamp(x, 0, 1));
const win = (t, a, b, f = 0.25) => S01((t - a) / f) * (1 - S01((t - b + f) / f));
function setBar(m, a, b) { m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.y = Math.max(1e-4, a.distanceTo(b)); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); }
function glowMat(c, o = 0.5) { return new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }); }
function glow(parent, geo, c, o) { const m = new THREE.Mesh(geo, glowMat(c, o)); m.renderOrder = 30; m.raycast = () => {}; parent.add(m); return m; }
function setEm(mat, color, k) { if (mat.userData.hl) return; mat.emissive.setRGB(color[0], color[1], color[2]); mat.emissiveIntensity = k; }
function tint(m, c) { m.material.color.set(c); return m; }
function closedTube(pts, r, seg = 300, rs = 8) { return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p)), true, "centripetal"), seg, r, rs, true); }

// ── v68 auto-sized, viewport-fitted step labels (same behaviour as v65 mkLabel65 / fitLabels65) ──
const LABEL_CAM68 = { cam: null };
function mkLabel68(parent, text, color, x, y, z, w = 0.24) {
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
  s.onBeforeRender = (renderer, scene, cam) => { LABEL_CAM68.cam = cam; };
  parent.add(s); return s;
}
const _lv68 = new THREE.Vector3(), _lr68 = new THREE.Vector3(), _lu68 = new THREE.Vector3();
function fitLabels68(arr, ph) {
  const cam = LABEL_CAM68.cam;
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
  _lr68.set(e[0], e[1], e[2]).normalize(); _lu68.set(e[4], e[5], e[6]).normalize();
  const tanH = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2);
  arr.forEach((l, i) => {
    if (!l.userData.base) l.userData.base = l.position.clone();
    l.position.copy(l.userData.base);
    if (i !== ph) return;
    l.updateWorldMatrix(true, false);
    l.getWorldPosition(_lv68);
    const dist = cam.position.distanceTo(_lv68);
    const wpp = (2 * dist * tanH) / H;
    const aspect = l.userData.aspect || 2.6;
    if (!l.userData.baseScale) l.userData.baseScale = l.scale.clone();
    l.scale.copy(l.userData.baseScale);
    let sw = l.scale.x;
    if (mob) { const want = Math.min(230, (x1 - x0) * 0.62) * wpp; if (sw < want) { const k = want / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; } }
    const maxW = (x1 - x0 - 6) * wpp; if (sw > maxW) { const k = maxW / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; }
    const hw = sw / 2, hh = sw / aspect / 2;
    const p = _lv68.clone().project(cam);
    const sx = (p.x + 1) / 2 * W, sy = (1 - p.y) / 2 * H;
    let dx = 0, dy = 0;
    if (sx - hw / wpp < x0) dx = x0 - (sx - hw / wpp);
    if (sx + hw / wpp > x1) dx = x1 - (sx + hw / wpp);
    if (sy - hh / wpp < y0) dy = (sy - hh / wpp) - y0;
    if (sy + hh / wpp > y1) dy = (sy + hh / wpp) - y1;
    if (dx || dy) {
      const wp = l.parent;
      const a = _lr68.clone().multiplyScalar(dx * wpp).addScaledVector(_lu68, dy * wpp);
      if (wp) { wp.updateWorldMatrix(true, false); const q = wp.getWorldQuaternion(new THREE.Quaternion()).invert(); a.applyQuaternion(q); const sc = wp.getWorldScale(new THREE.Vector3()); a.divide(sc); }
      l.position.add(a);
    }
  });
}
const V66 = (p) => new THREE.Vector3(...p);
function rod67(K, id, a, b, r, mat, parent, seg = 16, r2 = r) {
  const A = V66(a), B = V66(b), d = new THREE.Vector3().subVectors(B, A);
  const m = K.add(id, cyl(r, d.length(), seg, r2), mat, parent);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  m.position.copy(A).add(B).multiplyScalar(0.5);
  return m;
}
function latheArc66(pts, seg, phiStart, phiLen) {
  const p = pts.map(([r, y]) => new THREE.Vector2(r, y));
  const g = new THREE.LatheGeometry(p, seg, phiStart, phiLen); g.computeVertexNormals(); return g;
}
function shellProfile66(outer, t) {
  const inner = outer.map(([r, y]) => [Math.max(0.0005, r - t), y]).reverse();
  return [...outer, ...inner];
}
function screw67(K, id, parent, mat, pos, r = 0.012, h = 0.006, axis = "y") {
  const g = new THREE.Group(); g.position.set(...pos); parent.add(g);
  if (axis === "z") g.rotation.x = Math.PI / 2; else if (axis === "x") g.rotation.z = -Math.PI / 2; else if (axis === "-z") g.rotation.x = -Math.PI / 2; else if (axis === "-x") g.rotation.z = Math.PI / 2;
  K.add(id, lathe([[0, 0], [r * 0.92, 0], [r, h * 0.35], [r, h * 0.8], [r * 0.85, h], [0, h]], 28), mat, g);
  const sl = K.add(id, box(r * 1.9, h * 0.45, r * 0.28), "dark", g); sl.position.y = h * 0.85;
  return g;
}
function hexNut67(K, id, parent, mat, pos, r = 0.014, h = 0.01) {
  const m = K.add(id, new THREE.CylinderGeometry(r, r, h, 6), mat, parent); m.position.set(...pos); return m;
}
// braided stainless hose: steel tube + diagonal braid strands
function braid67(K, id, pts, r, parent, n = 14) {
  const curve = new THREE.CatmullRomCurve3(pts.map(V66));
  K.add(id, new THREE.TubeGeometry(curve, 64, r, 12, false), "steel", parent);
  const frames = curve.computeFrenetFrames(64, false);
  for (const dir of [1, -1]) for (let s = 0; s < n; s++) {
    const bp = [];
    for (let i = 0; i <= 64; i++) {
      const u = i / 64, C = curve.getPointAt(u), a = dir * u * TAU * 5 + (s / n) * TAU;
      bp.push(C.clone().addScaledVector(frames.normals[i], Math.cos(a) * r * 1.04).addScaledVector(frames.binormals[i], Math.sin(a) * r * 1.04).toArray());
    }
    K.add(id, tube(bp, r * 0.11, 96), "wire", parent);
  }
}

const toX = (g) => { g.rotateZ(-Math.PI / 2); return g; };
const toZ = (g) => { g.rotateX(Math.PI / 2); return g; };
function rod68(K, id, a, b, r, mat, parent, seg = 16) {
  const A = V(a[0], a[1], a[2]), B = V(b[0], b[1], b[2]), d = new THREE.Vector3().subVectors(B, A);
  const m = K.add(id, cyl(r, d.length(), seg), mat, parent);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  m.position.copy(A).add(B).multiplyScalar(0.5);
  return m;
}

// =============== Traction elevator (v68 realistic) ===============
export function buildElevator() {
  const K = new Kit(); const W = 0.92, D = 0.62, H = 1.62, CX = -0.12, CWX = 0.3, SR = 0.21, SX = (CX + CWX) / 2, SY = H + 0.26, tintS = 0xbcd2e8;
  const solid = (m, hex, rough = 0.6, metal = 0.0) => { m.material = m.material.clone(); m.material.color.set(hex); m.material.opacity = 1; m.material.transparent = false; m.material.depthWrite = true; m.material.roughness = rough; m.material.metalness = metal; m.material.side = THREE.DoubleSide; m.material.userData.housing = false; m.renderOrder = 0; return m; };
  const sh = K.group("shaft", K.root, true);
  // cutaway hoistway: concrete back wall + side walls (front open), pit floor slab and machine-room floor slab
  solid(K.add("shaft", box(W, H, 0.012), "glass", sh), 0x9aa3ad, 0.9).position.set(0, H / 2, -D / 2);
  for (const s of [-1, 1]) { const w = K.add("shaft", box(0.012, H, D), "glass", sh, tintS); w.position.set(s * W / 2, H / 2, 0); w.material = w.material.clone(); w.material.opacity = 0.18; }
  solid(K.add("shaft", box(W + 0.08, 0.03, D + 0.08), "glass", sh), 0x7d858e, 0.9).position.set(0, -0.015, 0);
  solid(K.add("shaft", box(W + 0.08, 0.04, D + 0.08), "glass", sh), 0x8b939c, 0.85).position.set(0, H + 0.02, 0);
  // machine-room: low parapet walls on the deck
  for (const s of [-1, 1]) solid(K.add("shaft", box(0.012, 0.12, D + 0.08), "glass", sh), 0x9aa3ad, 0.9).position.set(s * (W / 2 + 0.034), H + 0.1, 0);
  solid(K.add("shaft", box(W + 0.08, 0.12, 0.012), "glass", sh), 0x9aa3ad, 0.9).position.set(0, H + 0.1, -D / 2 - 0.034);
  // landing entrances at two floors: steel door frames, sill and closed landing doors
  for (const y of [0.12, 1.0]) {
    solid(K.add("shaft", box(0.46, 0.012, 0.07), "steel", sh), 0xb8bec6, 0.4, 0.8).position.set(CX, y - 0.006, D / 2 - 0.03);
    for (const s of [-1, 1]) solid(K.add("shaft", box(0.02, 0.42, 0.03), "steel", sh), 0xb8bec6, 0.4, 0.8).position.set(CX + s * 0.23, y + 0.21, D / 2 - 0.01);
    solid(K.add("shaft", box(0.44, 0.02, 0.03), "steel", sh), 0xb8bec6, 0.4, 0.8).position.set(CX, y + 0.43, D / 2 - 0.01);
    for (const s of [-1, 1]) solid(K.add("shaft", box(0.2, 0.41, 0.008), "steel", sh), 0xd6dbe2, 0.3, 0.9).position.set(CX + s * 0.102, y + 0.205, D / 2 - 0.022);
  }
  // guide rails (T profile) with fishplate joints and wall brackets bolted to the shaft wall
  const rg = K.group("rails");
  const rail = (x, dir, zc = 0) => { K.add("rails", box(0.006, H, 0.05), "steel", rg).position.set(x, H / 2, zc); K.add("rails", box(0.03, H, 0.007), "steel", rg).position.set(x + dir * 0.018, H / 2, zc);
    for (let y = 0.15; y < H; y += 0.36) {
      K.add("rails", box(0.012, 0.03, 0.09), "dark", rg).position.set(x - dir * 0.012, y, zc);
      rod68(K, "rails", [x - dir * 0.012, y, zc], [x - dir * 0.012, y, -D / 2 + 0.012], 0.004, "dark", rg, 8);
      for (const zz of [-0.03, 0.03]) { const b = K.add("rails", toZ(cyl(0.0035, 0.004, 6)), "steel", rg); b.position.set(x - dir * 0.012, y, zc + zz); }
    }
    for (const y of [0.54, 1.26]) { K.add("rails", box(0.008, 0.09, 0.036), "dark", rg).position.set(x - dir * 0.007, y, zc); for (const dy of [-0.03, 0.03]) { const b = K.add("rails", toX(cyl(0.003, 0.004, 6)), "steel", rg); b.position.set(x - dir * 0.012, y + dy, zc); } }
  };
  rail(CX - 0.245, 1); rail(CX + 0.245, -1); rail(CWX + 0.075, -1, 0); rail(CWX - 0.075, 1, 0);
  // machine: bedplate on isolation pads, AC traction motor with cooling fins & terminal box, brake drum, EM brake shoes, grooved sheave
  const mg = K.group("machine");
  K.add("machine", box(0.5, 0.03, 0.4), "dark", mg).position.set(SX, H + 0.055, -0.08);
  for (const [x, z] of [[-0.2, -0.24], [0.2, -0.24], [-0.2, 0.08], [0.2, 0.08]]) K.add("machine", box(0.05, 0.014, 0.05), "black", mg).position.set(SX + x, H + 0.045, z);
  for (const z of [-0.2, 0.06]) { K.add("machine", box(0.06, SY - H - 0.07, 0.05), "dark", mg).position.set(SX, (SY + H + 0.07) / 2, z); K.add("machine", box(0.1, 0.012, 0.08), "dark", mg).position.set(SX, H + 0.076, z); }
  const motor = K.add("machine", toZ(lathe([[0, -0.1], [0.1, -0.1], [0.11, -0.09], [0.11, 0.09], [0.1, 0.1], [0, 0.1]], 48)), "blue", mg); motor.position.set(SX, SY, -0.24);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; const f = K.add("machine", box(0.012, 0.012, 0.18), "blue", mg); f.position.set(SX + Math.cos(a) * 0.114, SY + Math.sin(a) * 0.114, -0.24); f.rotation.z = a; }
  K.add("machine", toZ(cyl(0.06, 0.04, 32)), "dark", mg).position.set(SX, SY, -0.36);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; const f = K.add("machine", box(0.05, 0.003, 0.03), "dark", mg); f.position.set(SX + Math.cos(a) * 0.03, SY + Math.sin(a) * 0.03, -0.382); f.rotation.z = a; }
  K.add("machine", rbox(0.07, 0.05, 0.06, 0.006), "dark", mg).position.set(SX, SY + 0.13, -0.24);
  K.add("machine", toZ(cyl(0.025, 0.5, 20)), "steel", mg).position.set(SX, SY, -0.1);
  const drum = K.add("machine", toZ(lathe([[0.03, -0.02], [0.125, -0.02], [0.128, -0.015], [0.128, 0.015], [0.125, 0.02], [0.03, 0.02]], 48)), "steel", mg); drum.position.set(SX, SY, -0.115);
  const brakeL = new THREE.Group(), brakeR = new THREE.Group(); mg.add(brakeL, brakeR);
  for (const [g, s] of [[brakeL, -1], [brakeR, 1]]) {
    K.add("machine", box(0.03, 0.2, 0.05), "red", g).position.set(SX + s * 0.145, SY - 0.02, -0.115);
    K.add("machine", box(0.012, 0.12, 0.05), "black", g).position.set(SX + s * 0.128, SY, -0.115);
    K.add("machine", toZ(cyl(0.007, 0.06, 12)), "steel", g).position.set(SX + s * 0.145, SY - 0.12, -0.115);
    rod68(K, "machine", [SX + s * 0.15, SY + 0.08, -0.115], [SX + s * 0.05, SY + 0.17, -0.115], 0.004, "steel", g, 8);
  }
  const coilB = K.add("machine", cyl(0.03, 0.05, 20), "copper", mg); coilB.position.set(SX, SY + 0.18, -0.115);
  K.add("machine", box(0.08, 0.012, 0.06), "dark", mg).position.set(SX, SY + 0.21, -0.115);
  const shv = new THREE.Group(); shv.position.set(SX, SY, 0); mg.add(shv);
  const prof = [[0.05, -0.055], [0.205, -0.055], [0.215, -0.05]]; for (let k = 0; k < 4; k++) { const yc = -0.03 + 0.02 * k; prof.push([0.215, yc - 0.009], [0.2, yc - 0.004], [0.2, yc + 0.004], [0.215, yc + 0.009]); } prof.push([0.215, 0.05], [0.205, 0.055], [0.05, 0.055]);
  K.add("machine", lathe(prof, 96).rotateX(Math.PI / 2), "steel", shv);
  for (let i = 0; i < 6; i++) { const sp = K.add("machine", box(0.15, 0.025, 0.02), "dark", shv); const a = (i / 6) * TAU; sp.position.set(Math.cos(a) * 0.12, Math.sin(a) * 0.12, 0); sp.rotation.z = a; }
  K.add("machine", toZ(cyl(0.045, 0.12, 32)), "dark", shv);
  K.add("machine", box(0.02, 0.05, 0.115), "red", shv).position.set(0, 0.185, 0);
  // rope guard over the sheave
  { const guard = K.add("machine", new THREE.TorusGeometry(SR + 0.025, 0.004, 8, 48, Math.PI), "dark", mg); guard.position.set(SX, SY, 0.062); }
  // cables (4 strands) — dynamic; rope sockets at the car and counterweight ends
  const cg = K.group("cables"); const strands = [];
  const ZS = [-0.03, -0.01, 0.01, 0.03];
  for (const z of ZS) { const a = K.add("cables", cyl(0.0045, 1, 8), "dark", cg), b = K.add("cables", cyl(0.0045, 1, 8), "dark", cg); strands.push({ z, a, b });
    const arc = []; for (let i = 0; i <= 24; i++) { const ang = Math.PI - (i / 24) * Math.PI; arc.push([SX + Math.cos(ang) * (SR - 0.004), SY + Math.sin(ang) * (SR - 0.004), z]); } K.add("cables", tube(arc, 0.0045, 48), "dark", cg); }
  // cabin: sling frame (crosshead, stiles, plank), cutaway car shell, bi-parting doors with header track & hangers, roller guide shoes, safety-gear wedges
  const cab = K.group("cabin"); const cabG = new THREE.Group(); cab.add(cabG);
  K.add("cabin", box(0.42, 0.025, 0.44), "dark", cabG).position.set(0, 0.0125, 0);
  K.add("cabin", box(0.42, 0.02, 0.44), "glass", cabG, 0xe6eef7).position.set(0, 0.4, 0);
  K.add("cabin", box(0.4, 0.37, 0.008), "glass", cabG, 0xe6eef7).position.set(0, 0.2, -0.21);
  for (const s of [-1, 1]) K.add("cabin", box(0.008, 0.37, 0.42), "glass", cabG, 0xe6eef7).position.set(s * 0.2, 0.2, 0);
  K.add("cabin", box(0.36, 0.008, 0.008), "steel", cabG).position.set(0, 0.16, -0.2);
  // car floor finish + ceiling light panel
  solid(K.add("cabin", box(0.39, 0.004, 0.41), "dark", cabG), 0x6b5a48, 0.7).position.set(0, 0.027, 0);
  solid(K.add("cabin", box(0.2, 0.004, 0.2), "steel", cabG), 0xfff6d8, 0.3).position.set(0, 0.388, 0);
  K.add("cabin", box(0.03, 0.08, 0.008), "black", cabG).position.set(0.16, 0.22, 0.2);
  for (let i = 0; i < 4; i++) K.add("cabin", cyl(0.003, 0.002, 10), "steel", cabG).rotateX(Math.PI / 2).position.set(0.16, 0.195 + i * 0.017, 0.205);
  const doors = [-1, 1].map((s) => { const d = new THREE.Group(); cabG.add(d); K.add("cabin", box(0.2, 0.37, 0.008), "glass", d, 0xd6dde6).position.set(0, 0.2, 0); K.add("cabin", box(0.006, 0.37, 0.012), "steel", d).position.set(-s * 0.1, 0.2, 0);
    for (const x of [-0.06, 0.06]) { K.add("cabin", box(0.012, 0.03, 0.006), "steel", d).position.set(x, 0.395, 0); const r = K.add("cabin", toZ(cyl(0.007, 0.006, 14)), "dark", d); r.position.set(x, 0.41, 0.004); }
    return { d, s }; });
  // door header track + door operator
  K.add("cabin", box(0.42, 0.012, 0.02), "steel", cabG).position.set(0, 0.42, 0.2);
  K.add("cabin", rbox(0.12, 0.04, 0.04, 0.006), "dark", cabG).position.set(-0.1, 0.445, 0.17);
  K.add("cabin", box(0.48, 0.03, 0.05), "steel", cabG).position.set(0, 0.47, 0);
  for (const s of [-1, 1]) K.add("cabin", box(0.03, 0.48, 0.05), "steel", cabG).position.set(s * 0.225, 0.23, 0);
  K.add("cabin", box(0.48, 0.025, 0.05), "steel", cabG).position.set(0, -0.012, 0);
  // rope hitch plate with thimbles on the crosshead
  K.add("cabin", box(0.1, 0.05, 0.08), "dark", cabG).position.set(0, 0.5, 0);
  for (const z of ZS) K.add("cabin", cyl(0.006, 0.03, 10), "steel", cabG).position.set(0, 0.535, z);
  // roller guide shoes at the four sling corners (top & bottom), each with three rollers on the rail
  for (const s of [-1, 1]) for (const y of [0.44, 0.02]) {
    K.add("cabin", box(0.03, 0.05, 0.07), "dark", cabG).position.set(s * 0.225, y, 0.0);
    for (const [dx, dz] of [[0.012, 0], [0.0, 0.03], [0.0, -0.03]]) { const r = K.add("cabin", cyl(0.009, 0.012, 16), "black", cabG); r.position.set(s * (0.225 + dx) + (dz ? s * 0.012 : 0), y + 0.0, dz); }
  }
  const wedges = [-1, 1].map((s) => { const w = new THREE.Group(); cabG.add(w); const sh2 = new THREE.Shape(); sh2.moveTo(0, 0); sh2.lineTo(0.022, 0); sh2.lineTo(0.008, 0.05); sh2.lineTo(0, 0.05); sh2.closePath(); const m = K.add("cabin", extrude(sh2, 0.05, 0.001), "red", w); m.scale.x = -s; m.position.set(s * 0.225, -0.03, 0); w.userData.s = s; return w; });
  for (const s of [-1, 1]) { K.add("cabin", box(0.03, 0.06, 0.07), "dark", cabG).position.set(s * 0.225, -0.035, 0.0);
    // knurled gripping face of the safety block
    for (let i = 0; i < 4; i++) K.add("cabin", box(0.002, 0.003, 0.06), "steel", cabG).position.set(s * 0.2095, -0.055 + i * 0.012, 0); }
  // safety-gear linkage bar connecting both wedges under the car
  K.add("cabin", box(0.44, 0.008, 0.012), "steel", cabG).position.set(0, -0.03, 0.04);
  cabG.position.set(CX, 0.12, 0.02);
  // counterweight: steel frame with stacked cast-iron filler weights, tie rods, guide shoes and rope hitch
  const cw = K.group("counterweight"); const cwG = new THREE.Group(); cw.add(cwG);
  for (const s of [-1, 1]) K.add("counterweight", box(0.012, 0.36, 0.06), "steel", cwG).position.set(s * 0.058, 0.18, 0);
  K.add("counterweight", box(0.13, 0.02, 0.07), "steel", cwG).position.set(0, 0.36, 0); K.add("counterweight", box(0.13, 0.02, 0.07), "steel", cwG).position.set(0, 0.0, 0);
  for (let i = 0; i < 8; i++) { const blk = solid(K.add("counterweight", rbox(0.1, 0.036, 0.2, 0.004), "dark", cwG), i % 2 ? 0x4a4f58 : 0x565c66, 0.8, 0.6); blk.position.set(0, 0.03 + i * 0.04, 0);
    for (const s of [-1, 1]) K.add("counterweight", box(0.004, 0.012, 0.03), "dark", cwG).position.set(s * 0.051, 0.03 + i * 0.04, 0.0); }
  for (const z of [-0.07, 0.07]) K.add("counterweight", cyl(0.003, 0.36, 8), "steel", cwG).position.set(0, 0.18, z);
  for (const s of [-1, 1]) for (const y of [0.02, 0.34]) K.add("counterweight", box(0.024, 0.04, 0.05), "black", cwG).position.set(s * 0.07, y, 0);
  K.add("counterweight", box(0.05, 0.03, 0.07), "dark", cwG).position.set(0, 0.385, 0);
  cwG.position.set(CWX, 1.15, 0);
  // governor: overspeed governor sheave with flyweights on the machine deck, governor rope loop down to the tension pulley in the pit
  const gv = K.group("governor"); const GX = -0.4, GZ = 0.2, GR = 0.06;
  const gw = new THREE.Group(); gw.position.set(GX, H + 0.13, GZ); gv.add(gw);
  K.add("governor", toZ(lathe([[0.008, -0.012], [GR - 0.006, -0.012], [GR, -0.008], [GR, 0.008], [GR - 0.006, 0.012], [0.008, 0.012]], 40)), "brass", gv.parent === gw ? gw : gw);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU; const sp = K.add("governor", box(GR * 1.6, 0.006, 0.006), "brass", gw); sp.rotation.z = a; }
  const fly = [-1, 1].map((s) => { const f = K.add("governor", box(0.03, 0.014, 0.012), "red", gw); f.position.set(s * 0.025, 0, 0.016); return f; });
  K.add("governor", toZ(cyl(0.006, 0.05, 12)), "steel", gw);
  K.add("governor", box(0.03, 0.1, 0.03), "dark", gv).position.set(GX, H + 0.08, GZ - 0.03);
  K.add("governor", box(0.07, 0.012, 0.06), "dark", gv).position.set(GX, H + 0.046, GZ - 0.02);
  const tp = new THREE.Group(); tp.position.set(GX, 0.09, GZ); gv.add(tp);
  K.add("governor", toZ(lathe([[0.006, -0.01], [GR - 0.006, -0.01], [GR, -0.007], [GR, 0.007], [GR - 0.006, 0.01], [0.006, 0.01]], 40)), "steel", tp);
  K.add("governor", box(0.05, 0.05, 0.04), "dark", gv).position.set(GX, 0.035, GZ);
  K.add("governor", box(0.07, 0.03, 0.05), "dark", tp).position.set(0, -0.045, 0);
  for (const x of [GX - GR, GX + GR]) K.add("governor", cyl(0.003, H + 0.04, 8), "steel", gv).position.set(x, (H + 0.13 + 0.09) / 2, GZ);
  // buffers: spring buffers in the pit (car pair + counterweight), with base plates and rubber striking pads
  const bf = K.group("buffers");
  for (const [x, r] of [[CX - 0.08, 0.03], [CX + 0.08, 0.03], [CWX, 0.03]]) {
    K.add("buffers", box(0.08, 0.008, 0.08), "dark", bf).position.set(x, 0.004, 0);
    K.add("buffers", cyl(r, 0.06, 24), "orange", bf, "buf").position.set(x, 0.03, 0);
    const spb = K.add("buffers", helix(r * 0.7, 0.05, 5, 0.003), "steel", bf); spb.position.set(x, 0.008, 0);
    K.add("buffers", cyl(r * 0.45, 0.04, 16), "steel", bf).position.set(x, 0.08, 0);
    K.add("buffers", cyl(r * 0.9, 0.012, 20), "black", bf).position.set(x, 0.104, 0);
  }
  // flows
  const st = { up: 0, trip: 0, fall: 0, brake: 0 };
  K.flow({ pts: [[0.27, 0.05, 0.0], [0.27, 0.42, 0.0]], c0: 0x4dff9a, n: 6, speed: 0.3, size: 0.024, parent: cabG, active: () => st.up });
  K.flow({ pts: [[0.12, 0.34, 0.06], [0.12, 0.0, 0.06]], c0: 0x5fb8ff, n: 5, speed: 0.3, size: 0.022, parent: cwG, active: () => st.up });
  const arcF = []; for (let i = 0; i <= 20; i++) { const ang = (i / 20) * Math.PI; arcF.push([SX + Math.cos(ang) * (SR + 0.03), SY + Math.sin(ang) * (SR + 0.03), 0.06]); }
  K.flow({ pts: arcF, c0: 0xffb030, n: 10, speed: 0.3, size: 0.02, parent: mg, active: () => st.up });
  K.flow({ pts: [[-0.27, 0.45, 0.0], [-0.27, 0.05, 0.0]], c0: 0xff4a2a, n: 5, speed: 0.5, size: 0.026, parent: cabG, active: () => st.fall });
  for (const s of [-1, 1]) K.flow({ pts: [[s * 0.33, -0.03, 0.06], [s * 0.25, -0.01, 0.06]], c0: 0xff4a2a, n: 3, speed: 0.12, size: 0.022, parent: cabG, active: () => st.trip });
  K.flow({ pts: [[SX - 0.2, SY + 0.12, -0.04], [SX - 0.15, SY + 0.12, -0.04]], c0: 0xffd24a, n: 3, speed: 0.1, size: 0.016, parent: mg, active: () => st.brake });
  const hud = makeElevatorHud();
  const lb = [
    mkLabel68(K.root, "① Cables link cab & CW", "#38bdf8", -1.05, SY + 0.18, 0.18, 0.46),
    mkLabel68(K.root, "② CW balances ~45% load", "#f59e0b", -1.05, SY + 0.18, 0.18, 0.46),
    mkLabel68(K.root, "③ Motor raises cab smoothly", "#3ae07a", -1.05, SY + 0.18, 0.18, 0.46),
    mkLabel68(K.root, "④ EM brake holds floor level", "#f59e0b", -1.05, SY + 0.18, 0.18, 0.46),
    mkLabel68(K.root, "⑤ Governor watches speed", "#fb923c", -1.05, SY + 0.18, 0.18, 0.46),
    mkLabel68(K.root, "⑥ Wedges clamp guide rails!", "#ef4444", -1.05, SY + 0.18, 0.18, 0.46),
  ];
  const CAMS = [
    [[0.05, 1.15, 0], 2.2, [0.45, 0.35, 1.8]],
    [[0.15, 0.95, 0], 2.0, [0.55, 0.25, 1.8]],
    [[0.0, 0.95, 0], 2.1, [0.4, 0.3, 1.8]],
    [[0.06, 1.65, 0], 1.35, [0.4, 0.35, 1.8]],
    [[-0.22, 1.35, 0], 1.45, [-0.35, 0.3, 1.8]],
    [[-0.12, 0.72, 0], 1.35, [0.3, 0.2, 1.8]],
  ];
  return { K, closeup: "machine", steps: EL_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { shaft: [0, 0, -0.7], rails: [0, 0, -0.4], machine: [0, 0.4, -0.1], cables: [0, 0.12, 0.3], cabin: [-0.35, 0, 0.35], counterweight: [0.4, 0, 0.1], governor: [-0.4, 0, 0.25], buffers: [0, -0.3, 0.1] },
    animate(t) {
      const p = ((t % EL_T) + EL_T) % EL_T, ph = stepIdx(EL_STEPS, p);
      const S = elevatorState(p), S2 = elevatorState((p + 0.05) % EL_T);
      const y = S.y, cwy = S.cwy, v = (S2.y - y) / 0.05;
      cabG.position.y = y; cwG.position.y = cwy;
      for (const { d, s } of doors) d.position.set(s * (0.1 + S.door * 0.17), 0, 0.212);
      brakeL.position.x = -S.brakeOpen * 0.012; brakeR.position.x = S.brakeOpen * 0.012;
      shv.rotation.z = -(y - 0.12) / SR; drum.rotation.y = 0;
      for (const w of wedges) { w.position.set(-w.userData.s * S.trip * 0.008, S.trip * 0.02, 0); }
      gw.rotation.z = -(y - 0.12) / GR; tp.rotation.z = gw.rotation.z;
      const spread = clamp(Math.abs(v) / 0.45, 0, 1); fly[0].position.x = -0.025 - spread * 0.012; fly[1].position.x = 0.025 + spread * 0.012;
      for (const s of strands) { setBar(s.a, V(CX, y + 0.5, s.z), V(CX, SY, s.z)); setBar(s.b, V(CWX, cwy + 0.37, s.z), V(CWX, SY, s.z)); }
      st.up = v > 0.03 ? 1 : 0; st.fall = S.fall; st.trip = S.trip > 0.4 ? 1 : 0; st.brake = ph === 3 ? 1 : 0;
      fadeLb5(lb, ph); fitLabels68(lb, ph); hud.draw(p);
    } };
}

// =============== Escalator ===============
export function buildEscalator() {
  const K = new Kit(); const T = Math.tan(Math.PI / 6), HT = 1.2 * T, k = 0.07, DROP = 0.18;
  const g = (u) => k * Math.log(1 + Math.exp(u / k)); const yA = (x) => T * (g(x + 0.6) - g(x - 0.6));
  const up = []; for (let x = -1.0; x <= 1.0001; x += 0.04) up.push([x, yA(x)]);
  const loop = up.map(([x, y]) => [x, y, 0]);
  for (let i = 1; i < 12; i++) { const a = Math.PI / 2 - (i / 12) * Math.PI; loop.push([1.0 + Math.cos(a) * DROP / 2, yA(1.0) - DROP / 2 + Math.sin(a) * DROP / 2, 0]); }
  for (let x = 1.0; x >= -1.0001; x -= 0.04) loop.push([x, yA(x) - DROP, 0]);
  for (let i = 1; i < 12; i++) { const a = -Math.PI / 2 - (i / 12) * Math.PI; loop.push([-1.0 + Math.cos(a) * DROP / 2, yA(-1.0) - DROP / 2 + Math.sin(a) * DROP / 2, 0]); }
  const curve = new THREE.CatmullRomCurve3(loop.map((p) => V(...p)), true, "centripetal"); const LC = curve.getLength();
  // truss + balustrade (housing)
  const tr = K.group("truss", K.root, true);
  const side = new THREE.Shape(); side.moveTo(-1.18, 0.06); for (let x = -1.1; x <= 1.1; x += 0.05) side.lineTo(x, yA(x) + 0.06); side.lineTo(1.18, HT + 0.06); side.lineTo(1.18, HT - 0.32); for (let x = 1.1; x >= -1.1; x -= 0.05) side.lineTo(x, yA(x) - 0.34); side.lineTo(-1.18, -0.34); side.closePath();
  for (const z of [-0.34, 0.34]) K.add("truss", extrude(side, 0.01, 0), "glass", tr, 0xbcd2e8).position.z = z;
  const bal = new THREE.Shape(); bal.moveTo(-1.02, 0.08); for (let x = -1.0; x <= 1.0; x += 0.05) bal.lineTo(x, yA(x) + 0.08); bal.lineTo(1.02, HT + 0.08); bal.lineTo(1.02, HT + 0.82); for (let x = 1.0; x >= -1.0; x -= 0.05) bal.lineTo(x, yA(x) + 0.82); bal.lineTo(-1.02, 0.82); bal.closePath();
  for (const z of [-0.29, 0.29]) K.add("truss", extrude(bal, 0.008, 0), "glass", tr, 0xdfeaf5).position.z = z;
  // tracks
  const tk = K.group("tracks");
  for (const z of [-0.25, 0.25]) { K.add("tracks", tube(up.map(([x, y]) => [x, y - 0.024, z]), 0.006, 120), "steel", tk); K.add("tracks", tube(up.map(([x, y]) => [x - 0.15, y - 0.084, z * 1.12]), 0.006, 120), "brass", tk); K.add("tracks", tube(up.map(([x, y]) => [x, y - DROP + 0.024, z]), 0.005, 120), "dark", tk); }
  // chain
  const ch = K.group("chain");
  for (const z of [-0.235, 0.235]) K.add("chain", new THREE.TubeGeometry(curve, 500, 0.006, 6, true), "knurl", ch).position.z = z;
  // sprockets
  const spg = K.group("sprocket"); const SPR = 0.085;
  const drive = new THREE.Group(); drive.position.set(1.0, yA(1.0) - DROP / 2, 0); spg.add(drive);
  const ret = new THREE.Group(); ret.position.set(-1.0, yA(-1.0) - DROP / 2, 0); spg.add(ret);
  for (const [gg, key] of [[drive, "steel"], [ret, "dark"]]) { for (const z of [-0.235, 0.235]) K.add("sprocket", gear(18, 0.0095, 0.02, { hole: 0.012, windows: 5 }), key, gg).position.z = z; K.add("sprocket", cyl(0.014, 0.56, 20).rotateX(Math.PI / 2), "steel", gg); }
  K.add("sprocket", gear(30, 0.008, 0.016, { hole: 0.012, windows: 6 }), "brass", drive).position.z = -0.29;
  // motor + gearbox + drive chain
  const mo = K.group("motor"); const MP = V(0.78, 0.33, -0.29);
  K.add("motor", cyl(0.06, 0.2, 32).rotateX(Math.PI / 2), "blue", mo).position.set(MP.x - 0.02, MP.y - 0.02, 0.0);
  K.add("motor", rbox(0.14, 0.12, 0.12, 0.012), "dark", mo).position.set(MP.x, MP.y, -0.18);
  const msp = new THREE.Group(); msp.position.copy(MP); mo.add(msp); K.add("motor", gear(12, 0.008, 0.016), "steel", msp);
  const dp = drive.position; const dc = [[MP.x - 0.05, MP.y, MP.z], [MP.x, MP.y - 0.05, MP.z], [MP.x + 0.05, MP.y, MP.z], [dp.x + 0.125, dp.y, MP.z], [dp.x, dp.y + 0.125, MP.z], [dp.x - 0.125, dp.y, MP.z]];
  K.add("motor", closedTube(dc, 0.005, 200, 6), "knurl", mo);
  // steps
  const sg = K.group("steps"); const N = 22; const stepsA = [];
  for (let i = 0; i < N; i++) { const s = new THREE.Group(); sg.add(s);
    K.add("steps", box(0.17, 0.014, 0.46), "steel", s).position.set(-0.075, 0.035, 0);
    for (let r = 0; r < 9; r++) K.add("steps", box(0.17, 0.004, 0.006), "dark", s).position.set(-0.075, 0.043, -0.2 + r * 0.05);
    K.add("steps", box(0.014, 0.004, 0.46), "orange", s, "yel").position.set(-0.152, 0.044, 0);
    for (const z of [-0.222, 0.222]) K.add("steps", box(0.17, 0.004, 0.014), "orange", s, "yel").position.set(-0.075, 0.044, z);
    K.add("steps", box(0.008, 0.1, 0.44), "dark", s).position.set(-0.157, -0.015, 0);
    for (const z of [-0.25, 0.25]) { K.add("steps", cyl(0.02, 0.016, 18).rotateX(Math.PI / 2), "black", s).position.set(0, 0, z); K.add("steps", cyl(0.018, 0.016, 18).rotateX(Math.PI / 2), "black", s).position.set(-0.15, -0.06, z * 1.12); }
    stepsA.push(s); }
  for (const m of K.parts.steps.meshes) if (m.material.color && m.material === K.mat("steps", "orange", "yel")) m.material.color.set(0xffd23a);
  // handrail
  const hr = K.group("handrail");
  const hp = []; for (let x = -1.05; x <= 1.0501; x += 0.05) hp.push([x, yA(x) + 0.86]); 
  const hl = hp.map(([x, y]) => [x, y, 0]); for (let i = 1; i < 8; i++) { const a = Math.PI / 2 - (i / 8) * Math.PI; hl.push([1.05 + Math.cos(a) * 0.07, yA(1.05) + 0.79 + Math.sin(a) * 0.07, 0]); }
  for (let j = hp.length - 1; j >= 0; j--) hl.push([hp[j][0], hp[j][1] - 0.14, 0]); for (let i = 1; i < 8; i++) { const a = -Math.PI / 2 - (i / 8) * Math.PI; hl.push([-1.05 + Math.cos(a) * 0.07, yA(-1.05) + 0.79 + Math.sin(a) * 0.07, 0]); }
  for (const z of [-0.29, 0.29]) K.add("handrail", closedTube(hl, 0.02, 400, 10), "black", hr).position.z = z;
  // comb plates + landings
  const cb = K.group("combs");
  for (const [x0, y0, dir] of [[0.7, HT, -1], [-0.7, 0, 1]]) { K.add("combs", box(0.12, 0.012, 0.46), "steel", cb).position.set(x0, y0 + 0.05, 0); for (let i = 0; i < 18; i++) K.add("combs", box(0.04, 0.007, 0.01), "orange", cb, "comb").position.set(x0 + dir * 0.075, y0 + 0.047, -0.21 + i * 0.0247); K.add("combs", box(0.32, 0.024, 0.66), "dark", cb).position.set(x0 - dir * 0.22, y0 + 0.044, 0); }
  K.mat("combs", "orange", "comb").color.set(0xffd23a);
  // flows
  const st = { a: 0, b: 0, c: 0, d: 0 };
  K.flow({ pts: dc.slice(2, 5), c0: 0xffb030, n: 6, speed: 0.25, size: 0.02, parent: mo, active: () => st.a });
  K.flow({ pts: [[-0.5, yA(-0.5) + 0.2, 0], [0.5, yA(0.5) + 0.2, 0]], c0: 0x4dff9a, n: 8, speed: 0.2, size: 0.03, parent: sg, active: () => st.b });
  K.flow({ pts: [[0.45, yA(0.45) + 0.2, 0], [0.62, HT + 0.18, 0], [0.95, HT + 0.18, 0]], c0: 0xffd24a, n: 6, speed: 0.2, size: 0.028, parent: sg, active: () => st.c });
  K.flow({ pts: [[0.95, yA(0.95) - DROP - 0.1, 0], [-0.95, yA(-0.95) - DROP - 0.1, 0]], c0: 0x5fb8ff, n: 10, speed: 0.15, size: 0.026, parent: sg, active: () => st.d });
  for (const z of [-0.29, 0.29]) K.flow({ pts: hp.map(([x, y]) => [x, y + 0.04, z]), c0: 0x4dff9a, n: 10, speed: 0.12, size: 0.02, parent: hr, active: () => st.d });
  const hud = makeEscalatorHud();
  const lb = [
    mkLabel5(K.root, "① Top sprocket pulls chains", "#f59e0b", 0.55, 0.62, 0.30, 0.46),
    mkLabel5(K.root, "② Twin front & rear tracks", "#38bdf8", 0.0, 0.36, 0.32, 0.46),
    mkLabel5(K.root, "③ Flat tracks at landings", "#3ae07a", -0.58, 0.22, 0.30, 0.46),
    mkLabel5(K.root, "④ Offset tracks form stairs", "#fb923c", 0.0, 0.52, 0.32, 0.46),
    mkLabel5(K.root, "⑤ Handrail synced to steps", "#3ae07a", 0.10, 0.78, 0.34, 0.46),
    mkLabel5(K.root, "⑥ Comb plates guide shoes off", "#a855f7", 0.62, 0.74, 0.30, 0.48),
  ];
  const CAMS = [
    [[0.45, 0.48, 0], 1.4, [0.4, 0.3, 1.8]],
    [[0.0, 0.35, 0], 1.9, [0.25, 0.25, 1.8]],
    [[-0.55, 0.12, 0], 1.3, [-0.25, 0.3, 1.8]],
    [[0.0, 0.38, 0], 1.75, [0.3, 0.3, 1.8]],
    [[0.05, 0.52, 0], 1.85, [0.35, 0.4, 1.8]],
    [[0.58, 0.62, 0], 1.25, [0.35, 0.35, 1.8]],
  ];
  return { K, closeup: "sprocket", steps: ES_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { truss: [0, 0, -0.75], steps: [0, 0.3, 0], handrail: [0, 0.45, 0.2], combs: [0, 0.25, 0.4], motor: [0.35, -0.3, -0.2], sprocket: [0.3, 0, 0.3], chain: [0, -0.2, 0.3], tracks: [0, -0.4, 0] },
    animate(t) {
      const p = ((t % ES_T) + ES_T) % ES_T, ph = stepIdx(ES_STEPS, p);
      const s = t * 0.12;
      for (let i = 0; i < N; i++) { const u = (((s / LC) + i / N) % 1 + 1) % 1; const pt = curve.getPointAt(u), tg = curve.getTangentAt(u); stepsA[i].position.set(pt.x, pt.y, 0); stepsA[i].rotation.z = Math.PI * (0.5 - 0.5 * clamp(tg.x / 0.86, -1, 1)); }
      drive.rotation.z = -s / SPR; ret.rotation.z = -s / SPR; msp.rotation.z = -s / SPR * 2.5;
      st.a = ph === 0 ? 1 : 0; st.b = ph === 1 || ph === 2 ? 1 : 0; st.c = ph === 3 ? 1 : 0; st.d = ph === 4 || ph === 5 ? 1 : 0;
      fadeLb5(lb, ph); hud.draw(p);
    } };
}

// =============== Induction cooktop ===============
export function buildInductionCooktop() {
  const K = new Kit(); const GY = 0.1;
  const gl = K.group("glass", K.root, true);
  K.add("glass", box(0.74, 0.012, 0.6), "glass", gl, 0x3a4250).position.set(0, GY, 0);
  for (const r of [0.17, 0.175]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0018, 6, 96).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xd8e2ee })); ring.position.y = GY + 0.0065; gl.add(ring); K.parts.glass.meshes.push(ring); ring.userData.part = "glass"; }
  for (let i = 0; i < 5; i++) { const b = K.add("glass", box(0.03, 0.002, 0.02), "orange", gl, "touch"); b.position.set(-0.12 + i * 0.06, GY + 0.007, 0.25); }
  const cs = K.group("casing", K.root, true);
  K.add("casing", box(0.72, 0.008, 0.58), "glass", cs, 0x8a93a3).position.set(0, 0.0, 0);
  for (const s of [-1, 1]) { K.add("casing", box(0.72, 0.09, 0.008), "glass", cs, 0x8a93a3).position.set(0, 0.048, s * 0.29); K.add("casing", box(0.008, 0.09, 0.58), "glass", cs, 0x8a93a3).position.set(s * 0.36, 0.048, 0); }
  for (let i = 0; i < 10; i++) K.add("casing", box(0.006, 0.05, 0.01), "black", cs).position.set(-0.3 + i * 0.02, 0.05, -0.295);
  // coil on mica plate
  const co = K.group("coil");
  K.add("coil", cyl(0.17, 0.006, 64), "white", co).position.set(0, 0.066, 0);
  K.add("coil", spiral(0.035, 0.162, 13, 0.0042, 900).rotateX(-Math.PI / 2), "copper", co).position.set(0, 0.073, 0);
  K.add("coil", tube([[0.165, 0.073, 0], [0.2, 0.05, 0.06], [0.2, 0.03, 0.12]], 0.004, 20), "copper", co);
  K.add("coil", tube([[0.03, 0.07, 0], [0.06, 0.045, 0.06], [0.16, 0.03, 0.12]], 0.004, 20), "copper", co);
  // ferrite bars
  const fe = K.group("ferrite");
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; const b = K.add("ferrite", box(0.12, 0.009, 0.02), "black", fe); b.position.set(Math.cos(a) * 0.095, 0.058, Math.sin(a) * 0.095); b.rotation.y = -a; }
  // inverter board
  const iv = K.group("inverter");
  tint(K.add("inverter", box(0.24, 0.006, 0.17), "blue", iv, "pcb"), 0x1f6b3a).position.set(0.17, 0.02, 0.15);
  for (const x of [0.1, 0.16]) K.add("inverter", box(0.03, 0.012, 0.02), "black", iv).position.set(x, 0.03, 0.2);
  K.add("inverter", box(0.12, 0.008, 0.05), "steel", iv).position.set(0.13, 0.042, 0.2);
  for (let i = 0; i < 9; i++) K.add("inverter", box(0.004, 0.035, 0.05), "steel", iv).position.set(0.08 + i * 0.012, 0.062, 0.2);
  for (const [x, z] of [[0.24, 0.1], [0.27, 0.13], [0.24, 0.16]]) K.add("inverter", cyl(0.012, 0.04, 20), "blue", iv).position.set(x, 0.043, z);
  K.add("inverter", box(0.03, 0.01, 0.03), "black", iv).position.set(0.12, 0.028, 0.1);
  // cooling fan
  const fa = K.group("fan"); const fr = new THREE.Group(); fr.position.set(-0.2, 0.035, 0.15); fa.add(fr);
  K.add("fan", cyl(0.07, 0.05, 48, 0.07, true), "dark", fa).position.set(-0.2, 0.035, 0.15);
  for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; const bl = K.add("fan", box(0.03, 0.04, 0.004), "black", fr); bl.position.set(Math.cos(a) * 0.045, 0, Math.sin(a) * 0.045); bl.rotation.y = -a + 0.5; }
  K.add("fan", cyl(0.025, 0.045, 24), "dark", fr);
  // pot with cutaway
  const pt = K.group("pot"); const pg = new THREE.Group(); pg.position.set(0, GY + 0.007, 0); pt.add(pg);
  const potM = K.mat("pot", "steel"); potM.side = THREE.DoubleSide;
  const potGeo = new THREE.LatheGeometry([[0, 0], [0.15, 0], [0.156, 0.006], [0.156, 0.13], [0.163, 0.136], [0.149, 0.136], [0.146, 0.014], [0, 0.014]].map(([r, y]) => new THREE.Vector2(r, y)), 72, Math.PI / 4, 1.5 * Math.PI); potGeo.computeVertexNormals();
  const potMesh = new THREE.Mesh(potGeo, potM); potMesh.userData.part = "pot"; pg.add(potMesh); K.parts.pot.meshes.push(potMesh);
  const baseM = K.mat("pot", "dark"); const baseG = new THREE.CylinderGeometry(0.149, 0.149, 0.01, 72, 1, false, Math.PI / 4, 1.5 * Math.PI); const baseMesh = new THREE.Mesh(baseG, baseM); baseMesh.position.y = 0.005; baseMesh.userData.part = "pot"; pg.add(baseMesh); K.parts.pot.meshes.push(baseMesh);
  for (const s of [-1, 1]) K.add("pot", rbox(0.06, 0.018, 0.03, 0.008), "black", pg).position.set(s * 0.19, 0.11, 0);
  const wM = K.mat("pot", "clearPlastic", "water"); wM.color.set(0x5aa8ff); wM.opacity = 0.35; wM.depthWrite = false;
  const wGeo = new THREE.LatheGeometry([[0, 0.015], [0.145, 0.015], [0.145, 0.095], [0, 0.095]].map(([r, y]) => new THREE.Vector2(r, y)), 72, Math.PI / 4, 1.5 * Math.PI);
  const water = new THREE.Mesh(wGeo, wM); water.userData.part = "pot"; water.renderOrder = 2; pg.add(water); K.parts.pot.meshes.push(water);
  const eddy = [0.04, 0.08, 0.12].map((r) => glow(pg, new THREE.TorusGeometry(r, 0.006, 8, 64).rotateX(Math.PI / 2), 0xff6a2a, 0)); eddy.forEach((e) => (e.position.y = 0.017));
  const bubbles = []; for (let i = 0; i < 16; i++) { const b = glow(pg, new THREE.SphereGeometry(0.006, 8, 6), 0xffffff, 0); const a = Math.random() * TAU, r = 0.02 + Math.random() * 0.11; b.userData = { a, r, ph: Math.random() }; bubbles.push(b); }
  // magnetic field loops (glow) in coil group
  const loopsG = []; const fieldPts = (a, s = 1) => [[0.02, 0.04], [0.012, 0.1], [0.03, GY + 0.02], [0.1, GY + 0.018], [0.19, 0.085], [0.185, 0.045], [0.1, 0.035]].map(([r, y]) => [Math.cos(a) * r * s, y, Math.sin(a) * r * s]);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3; loopsG.push(glow(co, closedTube(fieldPts(a), 0.0035, 120, 6), 0x38d8ff, 0)); }
  const st = { cur: 0, field: 0, eddy: 0, heat: 0 };
  const spiralPts = []; for (let i = 0; i <= 60; i++) { const tt = i / 60, a = -tt * 13 * TAU, r = lerp(0.162, 0.035, tt); spiralPts.push([r * Math.cos(a), 0.083, r * Math.sin(a)]); }
  K.flow({ pts: [[0.17, 0.03, 0.15], [0.2, 0.04, 0.08], [0.17, 0.08, 0.0]], c0: 0xffd24a, n: 5, speed: 0.15, size: 0.016, parent: iv, active: () => st.cur });
  K.flow({ pts: spiralPts.slice(0, 18), c0: 0xffd24a, c1: 0xff9a3a, n: 8, speed: 0.12, size: 0.012, parent: co, active: () => st.cur });
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3; K.flow({ pts: fieldPts(a).slice(0, 5), c0: 0x38d8ff, n: 4, speed: 0.12, size: 0.014, parent: co, active: () => st.field }); }
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.8; K.flow({ pts: [[Math.cos(a) * 0.06, GY + 0.1, Math.sin(a) * 0.06], [Math.cos(a) * 0.07, GY + 0.32, Math.sin(a) * 0.07]], c0: 0xff9a3a, c1: 0xeeeeee, n: 4, speed: 0.15, size: 0.022, active: () => st.heat }); }
  K.flow({ pts: [[-0.2, 0.035, 0.24], [-0.2, 0.035, 0.15], [0.0, 0.05, 0.2], [0.13, 0.07, 0.2], [0.3, 0.06, 0.2]], c0: 0x5fb8ff, n: 8, speed: 0.2, size: 0.018, active: () => st.heat });
  const hud = makeInductionHud();
  const lb = [
    mkLabel5(K.root, "① Inverter → 25 kHz AC", "#38bdf8", 0.22, 0.14, 0.22, 0.34),
    mkLabel5(K.root, "② Flat copper spiral coil", "#f59e0b", 0.0, 0.20, 0.22, 0.34),
    mkLabel5(K.root, "③ Magnetic field skips glass", "#38bdf8", 0.0, 0.26, 0.22, 0.36),
    mkLabel5(K.root, "④ Eddy currents swirl in pan", "#fbbf24", 0.0, 0.34, 0.22, 0.36),
    mkLabel5(K.root, "⑤ Pan heats itself (220 °C)", "#ef4444", 0.0, 0.42, 0.22, 0.36),
    mkLabel5(K.root, "⑥ Glass stays cooler · fan on", "#3ae07a", -0.18, 0.20, 0.22, 0.36),
  ];
  const CAMS = [
    [[0.12, 0.10, 0], 0.92, [0.5, 0.45, 1.7]],
    [[0.0, 0.14, 0], 0.85, [0.35, 0.55, 1.7]],
    [[0.0, 0.18, 0], 0.88, [0.4, 0.45, 1.7]],
    [[0.0, 0.22, 0], 0.82, [0.35, 0.55, 1.7]],
    [[0.0, 0.26, 0], 0.95, [0.45, 0.5, 1.7]],
    [[-0.08, 0.16, 0], 0.98, [-0.35, 0.45, 1.7]],
  ];
  return { K, closeup: "coil", steps: IC_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { glass: [0, 0.32, 0], pot: [0, 0.62, 0], coil: [0, 0.16, 0], ferrite: [0, 0.04, 0], inverter: [0.28, -0.12, 0.2], fan: [-0.28, -0.12, 0.2], casing: [0, -0.3, 0] },
    animate(t) {
      const p = ((t % IC_T) + IC_T) % IC_T, ph = stepIdx(IC_STEPS, p);
      const S = inductionState(p), osc = Math.sin(t * 9);
      st.cur = 1; st.field = p >= 11 ? 1 : 0; st.eddy = p >= 17 ? 1 : 0; st.heat = p >= 23 ? 1 : 0;
      loopsG.forEach((l) => (l.material.opacity = S.f * (0.35 + 0.3 * Math.abs(osc))));
      eddy.forEach((r, i) => { r.material.opacity = S.e * (0.45 + 0.35 * Math.sin(t * 6 + i * 1.3)); r.rotation.y = t * (i % 2 ? -3 : 3); r.scale.setScalar(1 + 0.04 * Math.sin(t * 9 + i)); });
      setEm(baseM, [1, 0.3, 0.05], S.e * 0.35 + S.h * 0.65);
      for (const b of bubbles) { const u = (t * 0.35 + b.userData.ph) % 1; b.position.set(Math.cos(b.userData.a) * b.userData.r, 0.02 + u * 0.075, Math.sin(b.userData.a) * b.userData.r); b.material.opacity = S.h * 0.6 * Math.sin(u * Math.PI); }
      fr.rotation.y = -t * (S.fanOn ? 14 : 4);
      fadeLb5(lb, ph); hud.draw(p);
    } };
}

// =============== Convection electric oven ===============
export function buildElectricOven() {
  const K = new Kit(); const tO = 0xc9ced6;
  const cb = K.group("cabinet", K.root, true);
  K.add("cabinet", box(0.84, 0.01, 0.56), "glass", cb, tO).position.set(0, 0.52, 0); K.add("cabinet", box(0.84, 0.01, 0.56), "glass", cb, tO).position.set(0, 0.02, 0);
  for (const s of [-1, 1]) K.add("cabinet", box(0.01, 0.5, 0.56), "glass", cb, tO).position.set(s * 0.42, 0.27, 0);
  K.add("cabinet", box(0.84, 0.5, 0.01), "glass", cb, tO).position.set(0, 0.27, -0.28);
  for (const x of [-0.36, 0.36]) for (const z of [-0.22, 0.22]) K.add("cabinet", cyl(0.02, 0.02, 16), "black", cb).position.set(x, 0.005, z);
  K.add("cabinet", box(0.17, 0.5, 0.01), "black", cb).position.set(0.33, 0.27, 0.278);
  // cavity
  const cv = K.group("cavity"); const cvM = K.mat("cavity", "steel"); cvM.side = THREE.DoubleSide;
  const X0 = -0.39, X1 = 0.21, Y0 = 0.07, Y1 = 0.43, Z0 = -0.22, Z1 = 0.24, CXc = (X0 + X1) / 2, CYc = (Y0 + Y1) / 2;
  K.add("cavity", box(X1 - X0, 0.006, Z1 - Z0), "steel", cv).position.set(CXc, Y0, (Z0 + Z1) / 2); K.add("cavity", box(X1 - X0, 0.006, Z1 - Z0), "steel", cv).position.set(CXc, Y1, (Z0 + Z1) / 2);
  for (const x of [X0, X1]) { K.add("cavity", box(0.006, Y1 - Y0, Z1 - Z0), "steel", cv).position.set(x, CYc, (Z0 + Z1) / 2); for (const y of [0.16, 0.24, 0.32]) K.add("cavity", box(0.01, 0.006, Z1 - Z0 - 0.04), "dark", cv).position.set(x + (x < 0 ? 0.006 : -0.006), y, 0.01); }
  K.add("cavity", box(X1 - X0, Y1 - Y0, 0.006), "dark", cv).position.set(CXc, CYc, Z0);
  // heating elements
  const eg = K.group("elements"); const zig = (y) => { const p = []; for (let i = 0; i <= 6; i++) { const x = lerp(X0 + 0.06, X1 - 0.06, i / 6); p.push([x, y, Z0 + 0.05], [x, y, Z1 - 0.07]); if (i % 2) p.splice(p.length - 2, 2, [x, y, Z1 - 0.07], [x, y, Z0 + 0.05]); } return p; };
  const e1 = K.add("elements", tube(zig(Y1 - 0.03), 0.0065, 420), "tungsten", eg); const elM = e1.material; K.add("elements", tube(zig(Y0 + 0.03), 0.0065, 420), "tungsten", eg);
  for (const y of [Y1 - 0.03, Y0 + 0.03]) for (const x of [X0 + 0.06, X1 - 0.06]) K.add("elements", cyl(0.009, 0.08, 12).rotateX(Math.PI / 2), "steel", eg).position.set(x, y, Z0 + 0.01);
  // rear baffle + convection fan
  const fg = K.group("fan"); const FC = V(CXc, CYc, Z0 + 0.035);
  const baf = new THREE.Shape(); baf.moveTo(-0.24, -0.15); baf.lineTo(0.24, -0.15); baf.lineTo(0.24, 0.15); baf.lineTo(-0.24, 0.15); baf.closePath();
  const hole = new THREE.Path(); hole.absarc(0, 0, 0.075, 0, TAU, true); baf.holes.push(hole);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; const hp = new THREE.Path(); hp.absarc(Math.cos(a) * 0.11, Math.sin(a) * 0.11, 0.01, 0, TAU, true); baf.holes.push(hp); }
  for (const [x, y] of [[-0.2, 0.11], [0.2, 0.11], [-0.2, -0.11], [0.2, -0.11]]) { const hp = new THREE.Path(); hp.absarc(x, y, 0.02, 0, TAU, true); baf.holes.push(hp); }
  K.add("fan", extrude(baf, 0.004, 0), "steel", fg).position.set(FC.x, FC.y, FC.z + 0.015);
  const fan = new THREE.Group(); fan.position.copy(FC); fg.add(fan);
  for (let i = 0; i < 8; i++) { const b = K.add("fan", box(0.06, 0.024, 0.004), "steel", fan); const a = (i / 8) * TAU; b.position.set(Math.cos(a) * 0.035, Math.sin(a) * 0.035, 0); b.rotation.set(0.5, 0, a); }
  K.add("fan", cyl(0.014, 0.02, 20).rotateX(Math.PI / 2), "dark", fan);
  K.add("fan", cyl(0.045, 0.08, 32).rotateX(Math.PI / 2), "dark", fg).position.set(FC.x, FC.y, -0.255);
  // rack, tray, food
  const rk = K.group("rack");
  K.add("rack", closedTube([[X0 + 0.015, 0.24, Z0 + 0.03], [X1 - 0.015, 0.24, Z0 + 0.03], [X1 - 0.015, 0.24, Z1 - 0.03], [X0 + 0.015, 0.24, Z1 - 0.03]], 0.003, 120, 6), "wire", rk);
  for (let i = 0; i < 13; i++) K.add("rack", cyl(0.0022, Z1 - Z0 - 0.06, 6).rotateX(Math.PI / 2), "steel", rk).position.set(X0 + 0.04 + i * 0.043, 0.24, (Z0 + Z1) / 2);
  K.add("rack", box(0.5, 0.008, 0.36), "dark", rk).position.set(CXc, 0.155, 0.01);
  const food = K.add("rack", rbox(0.18, 0.06, 0.12, 0.02), "orange", rk, "food"); food.position.set(CXc, 0.275, 0.0); food.rotation.x = -Math.PI / 2; const foodM = food.material;
  // door (hinged at bottom)
  const dg = K.group("door", K.root, true); const door = new THREE.Group(); door.position.set(-0.085, 0.03, 0.285); dg.add(door);
  for (const z of [0, 0.014]) K.add("door", box(0.64, 0.46, 0.006), "glass", door, 0x2a3240).position.set(0, 0.235, z);
  K.add("door", tube([[-0.24, 0.43, 0.04], [-0.22, 0.43, 0.06], [0.22, 0.43, 0.06], [0.24, 0.43, 0.04]], 0.008, 40), "steel", door);
  // thermostat
  const th = K.group("thermostat"); const knob = new THREE.Group(); knob.position.set(0.33, 0.33, 0.295); th.add(knob);
  K.add("thermostat", cyl(0.032, 0.03, 32).rotateX(Math.PI / 2), "steel", knob); K.add("thermostat", box(0.004, 0.026, 0.004), "red", knob).position.set(0, 0.016, 0.017);
  const knob2 = K.add("thermostat", cyl(0.026, 0.026, 32).rotateX(Math.PI / 2), "steel", th); knob2.position.set(0.33, 0.19, 0.293);
  const lampM = new THREE.MeshPhysicalMaterial({ color: 0xff8a2a, emissive: 0xff6a1a, emissiveIntensity: 0, roughness: 0.3 }); const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.009, 14, 10), lampM); lamp.position.set(0.33, 0.43, 0.29); lamp.userData.part = "thermostat"; th.add(lamp); K.parts.thermostat.meshes.push(lamp);
  K.add("thermostat", tube([[0.33, 0.33, 0.25], [0.3, 0.4, 0.1], [0.24, 0.4, -0.05], [X1 - 0.03, 0.39, -0.1]], 0.003, 40), "copper", th);
  K.add("thermostat", cyl(0.006, 0.07, 12).rotateZ(Math.PI / 2), "steel", th).position.set(X1 - 0.04, 0.39, -0.1);
  // flows
  const st = { pow: 0, ir: 0, conv: 0, cyc: 0 };
  K.flow({ pts: [[0.33, 0.33, 0.25], [0.3, 0.46, 0.0], [0.16, Y1 - 0.03, -0.1]], c0: 0xffd24a, n: 5, speed: 0.2, size: 0.016, active: () => st.pow });
  for (const x of [-0.3, -0.18, -0.06, 0.08]) { K.flow({ pts: [[x, Y1 - 0.04, 0.1], [x, 0.3, 0.1]], c0: 0xff4a2a, n: 3, speed: 0.12, size: 0.018, active: () => st.ir }); K.flow({ pts: [[x, Y0 + 0.04, 0.1], [x, 0.15, 0.1]], c0: 0xff4a2a, n: 2, speed: 0.08, size: 0.016, active: () => st.ir }); }
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) K.flow({ pts: [[FC.x + sx * 0.02, FC.y + sy * 0.01, Z0 + 0.06], [FC.x + sx * 0.2, FC.y + sy * 0.12, Z0 + 0.06], [FC.x + sx * 0.24, FC.y + sy * 0.14, 0.05], [FC.x + sx * 0.18, FC.y + sy * 0.1, 0.19], [FC.x + sx * 0.05, FC.y + sy * 0.03, 0.14], [FC.x + sx * 0.01, FC.y + sy * 0.005, Z0 + 0.12]], c0: 0xffa040, c1: 0xff4a2a, n: 10, speed: 0.12, size: 0.018, active: () => st.conv });
  const hud = makeOvenHud();
  const lb = [
    mkLabel5(K.root, "① Set 180 °C → power on", "#38bdf8", 0.24, 0.26, 0.26, 0.38),
    mkLabel5(K.root, "② Elements glow red-hot", "#ef4444", -0.05, 0.24, 0.26, 0.38),
    mkLabel5(K.root, "③ Rear fan circulates hot air", "#f59e0b", -0.05, 0.16, 0.24, 0.40),
    mkLabel5(K.root, "④ Double walls trap heat", "#3ae07a", 0.0, 0.30, 0.26, 0.38),
    mkLabel5(K.root, "⑤ Sensor reaches 180 °C", "#a855f7", 0.20, 0.22, 0.26, 0.38),
    mkLabel5(K.root, "⑥ Thermostat cycles ON/OFF", "#fb923c", 0.18, 0.26, 0.26, 0.40),
  ];
  const CAMS = [
    [[0.05, 0.06, 0], 1.15, [0.45, 0.35, 1.8]],
    [[-0.04, 0.06, 0], 1.05, [0.35, 0.3, 1.8]],
    [[-0.06, 0.04, 0], 0.98, [0.25, 0.25, 1.8]],
    [[0.0, 0.06, 0], 1.18, [0.45, 0.35, 1.8]],
    [[0.08, 0.06, 0], 1.08, [0.5, 0.3, 1.8]],
    [[0.04, 0.06, 0], 1.12, [0.4, 0.32, 1.8]],
  ];
  return { K, closeup: "fan", steps: OV_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { cabinet: [0, 0.45, -0.45], door: [0, 0, 0.5], cavity: [0, 0, -0.1], elements: [0, 0.14, 0.25], fan: [0, 0, -0.5], rack: [0, -0.06, 0.4], thermostat: [0.38, 0, 0.25] },
    animate(t) {
      const p = ((t % OV_T) + OV_T) % OV_T, ph = stepIdx(OV_STEPS, p);
      const S = ovenState(p);
      door.rotation.x = p < 2.2 ? lerp(0.55, 0, S01(p / 2.2)) : 0;
      knob.rotation.z = -lerp(0, 2.4, S01(p / 3.5));
      setEm(elM, [1, 0.18 + 0.32 * S.glow, 0.04], S.glow * 2.6);
      lampM.emissiveIntensity = S.elemOn ? 2.2 : 0.05;
      const bake = S01((p - 12) / 18);
      setEm(foodM, [0.5, 0.2, 0.0], 0.0); foodM.color.setRGB(lerp(0.95, 0.6, bake), lerp(0.75, 0.38, bake), lerp(0.4, 0.15, bake));
      fan.rotation.z = -t * (S.fanOn ? 16 : 0);
      st.pow = ph === 0 ? 1 : 0; st.ir = ph === 1 ? 1 : 0; st.conv = S.fanOn; st.cyc = ph === 5 ? S.elemOn : 0;
      fadeLb5(lb, ph); hud.draw(p);
    } };
}

// =============== Espresso machine ===============
export function buildEspressoMachine() {
  const K = new Kit(); const tB = 0xd8dde6;
  const bd = K.group("body", K.root, true);
  K.add("body", rbox(0.4, 0.62, 0.4, 0.03), "glass", bd, tB).position.set(0, 0.31, -0.1);
  K.add("body", rbox(0.4, 0.15, 0.16, 0.02), "glass", bd, tB).position.set(0, 0.545, 0.17);
  K.add("body", rbox(0.4, 0.05, 0.18, 0.012), "glass", bd, tB).position.set(0, 0.025, 0.18);
  const grill = K.add("body", box(0.3, 0.006, 0.14), "dark", bd); grill.position.set(0, 0.052, 0.18);
  for (let i = 0; i < 9; i++) K.add("body", box(0.3, 0.004, 0.004), "steel", bd).position.set(0, 0.056, 0.12 + i * 0.015);
  // water tank (rear)
  const tk = K.group("tank");
  const tankM = K.add("tank", rbox(0.3, 0.46, 0.1, 0.012), "clearPlastic", tk); tankM.position.set(0, 0.35, -0.36);
  const wM = K.mat("tank", "clearPlastic", "w"); wM.color.set(0x3a8cff); wM.opacity = 0.45; wM.depthWrite = false;
  const wl = new THREE.Mesh(box(0.28, 1, 0.085), wM); wl.userData.part = "tank"; wl.renderOrder = 2; tk.add(wl); K.parts.tank.meshes.push(wl);
  K.add("tank", rbox(0.31, 0.02, 0.11, 0.01), "black", tk).position.set(0, 0.585, -0.36);
  // pump (vibratory) + gauge
  const pu = K.group("pump"); const pumpG = new THREE.Group(); pumpG.position.set(0.1, 0.1, -0.17); pu.add(pumpG);
  K.add("pump", cyl(0.032, 0.08, 32).rotateX(Math.PI / 2), "copper", pumpG);
  for (const z of [-0.05, 0.05]) K.add("pump", cyl(0.036, 0.02, 32).rotateX(Math.PI / 2), "black", pumpG).position.z = z;
  for (const z of [-0.075, 0.075]) K.add("pump", cyl(0.008, 0.03, 12).rotateX(Math.PI / 2), "brass", pumpG).position.z = z;
  const gauge = new THREE.Group(); gauge.position.set(-0.12, 0.54, 0.252); pu.add(gauge);
  K.add("pump", cyl(0.04, 0.012, 40).rotateX(Math.PI / 2), "steel", gauge); K.add("pump", cyl(0.034, 0.002, 40).rotateX(Math.PI / 2), "white", gauge).position.z = 0.007;
  for (let i = 0; i <= 12; i++) { const a = lerp(2.4, -2.4, i / 12) + Math.PI / 2; const tk2 = K.add("pump", box(0.002, 0.008, 0.001), i >= 8 && i <= 10 ? "red" : "black", gauge); tk2.position.set(Math.cos(a) * 0.028, Math.sin(a) * 0.028, 0.009); tk2.rotation.z = a - Math.PI / 2; }
  const needle = new THREE.Group(); needle.position.z = 0.01; gauge.add(needle); K.add("pump", box(0.003, 0.03, 0.002), "red", needle).position.y = 0.013;
  // boiler / thermoblock + pipes
  const bo = K.group("boiler"); const BC = V(-0.07, 0.33, -0.12);
  K.add("boiler", cyl(0.065, 0.2, 48), "brass", bo).position.copy(BC);
  for (const dy of [-0.105, 0.105]) K.add("boiler", cyl(0.07, 0.012, 48), "steel", bo).position.set(BC.x, BC.y + dy, BC.z);
  const hcoil = K.add("boiler", helix(0.071, 0.18, 7, 0.005), "copper", bo); hcoil.position.set(BC.x, BC.y - 0.09, BC.z); const coilM = hcoil.material;
  const P1 = [[0.1, 0.13, -0.32], [0.1, 0.1, -0.29], [0.1, 0.1, -0.25]], P2 = [[0.1, 0.1, -0.09], [0.05, 0.12, -0.05], [-0.07, 0.17, -0.07], [-0.07, 0.225, -0.12]], P3 = [[-0.07, 0.44, -0.12], [-0.03, 0.5, -0.04], [0.04, 0.5, 0.03], [0.08, 0.5, 0.05]], P4 = [[0.08, 0.5, 0.05], [0.04, 0.48, 0.13], [0.0, 0.47, 0.17]];
  for (const p of [P1, P2, P3]) K.add("boiler", tube(p, 0.0055, 40), "copper", bo);
  // solenoid valve
  const va = K.group("valve");
  K.add("valve", box(0.04, 0.03, 0.04), "brass", va).position.set(0.08, 0.5, 0.05); K.add("valve", cyl(0.018, 0.04, 24), "copper", va).position.set(0.08, 0.535, 0.05); K.add("valve", cyl(0.02, 0.008, 24), "black", va).position.set(0.08, 0.56, 0.05);
  K.add("valve", tube(P4, 0.0055, 30), "copper", va);
  const PV = [[0.1, 0.49, 0.06], [0.15, 0.45, 0.08], [0.15, 0.1, 0.12], [0.12, 0.06, 0.14]]; K.add("valve", tube(PV, 0.004, 40), "dark", va);
  // group head
  const gh = K.group("group");
  K.add("group", lathe([[0.0, 0.47], [0.05, 0.47], [0.062, 0.455], [0.062, 0.415], [0.055, 0.405], [0.0, 0.405]], 64), "steel", gh).position.set(0, 0, 0.17);
  K.add("group", cyl(0.046, 0.003, 48), "dark", gh).position.set(0, 0.403, 0.17);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; K.add("group", box(0.018, 0.012, 0.012), "steel", gh).position.set(Math.cos(a) * 0.066, 0.41, 0.17 + Math.sin(a) * 0.066); }
  // portafilter with cutaway basket + puck
  const pf = K.group("portafilter"); const pfM = K.mat("portafilter", "steel"); pfM.side = THREE.DoubleSide;
  const bG = new THREE.LatheGeometry([[0.056, 0.402], [0.056, 0.395], [0.05, 0.392], [0.048, 0.36], [0.04, 0.352], [0.0, 0.352]].map(([r, y]) => new THREE.Vector2(r, y)), 64, Math.PI / 4, 1.5 * Math.PI);
  const basket = new THREE.Mesh(bG, pfM); basket.position.z = 0.17; basket.userData.part = "portafilter"; pf.add(basket); K.parts.portafilter.meshes.push(basket);
  tint(K.add("portafilter", cyl(0.046, 0.026, 48), "dark", pf, "puck"), 0x4a2c18).position.set(0, 0.372, 0.17);
  K.add("portafilter", cyl(0.012, 0.16, 20).rotateX(Math.PI / 2 - 0.15), "black", pf).position.set(0, 0.37, 0.31);
  K.add("portafilter", box(0.02, 0.012, 0.05), "steel", pf).position.set(0, 0.375, 0.225);
  for (const s of [-1, 1]) K.add("portafilter", cyl(0.006, 0.025, 12), "steel", pf).position.set(s * 0.016, 0.34, 0.17);
  const streamM = new THREE.MeshPhysicalMaterial({ color: 0x8a4a1c, roughness: 0.2, transparent: true, opacity: 0.85, depthWrite: false });
  const streams = [-1, 1].map((s) => { const m = new THREE.Mesh(cyl(0.003, 1, 8), streamM); m.renderOrder = 2; m.raycast = () => {}; pf.add(m); return { m, s }; });
  // cup
  const cu = K.group("cup");
  const cupGeo = lathe([[0.0, 0.058], [0.03, 0.058], [0.036, 0.064], [0.042, 0.13], [0.044, 0.132], [0.04, 0.132], [0.038, 0.13], [0.032, 0.066], [0.0, 0.066]], 48);
  const cup = K.add("cup", cupGeo, "stemGlass", cu); cup.position.set(0, 0, 0.17);
  const coffeeM = K.mat("cup", "orange", "coffee"); coffeeM.color.set(0x3a1d0c);
  const coffee = K.add("cup", cyl(0.034, 1, 40, 0.039), "orange", cu, "coffee"); coffee.position.set(0, 0.066, 0.17);
  const crema = K.add("cup", cyl(0.039, 0.006, 40), "orange", cu, "crema"); crema.material.color.set(0xc98a4a); crema.position.set(0, 0.07, 0.17);
  // steam wand
  const wd = K.group("wand");
  K.add("wand", tube([[0.205, 0.52, 0.12], [0.24, 0.5, 0.16], [0.25, 0.3, 0.2], [0.24, 0.18, 0.21]], 0.007, 40), "steel", wd);
  K.add("wand", cyl(0.02, 0.03, 24), "black", wd).position.set(0.17, 0.635, 0.15);
  K.add("wand", cyl(0.012, 0.03, 16), "steel", wd).position.set(0.24, 0.17, 0.21);
  // flows
  const st = { cold: 0, hot: 0, puck: 0, pour: 0, vent: 0 };
  K.flow({ pts: [[0.1, 0.2, -0.33], ...P1], c0: 0x3a8cff, n: 6, speed: 0.12, size: 0.016, active: () => st.cold });
  K.flow({ pts: P2, c0: 0x3a8cff, c1: 0xff7a2a, n: 7, speed: 0.15, size: 0.016, active: () => st.hot });
  K.flow({ pts: [[BC.x, BC.y - 0.08, BC.z + 0.075], [BC.x, BC.y + 0.08, BC.z + 0.075]], c0: 0xff9a3a, n: 4, speed: 0.12, size: 0.018, active: () => st.hot });
  K.flow({ pts: [...P3, ...P4.slice(1)], c0: 0xff7a2a, n: 8, speed: 0.15, size: 0.016, active: () => st.hot + st.puck });
  for (const x of [-0.025, 0.0, 0.025]) K.flow({ pts: [[x, 0.4, 0.2], [x, 0.355, 0.2]], c0: 0xff9a3a, c1: 0x8a4a1c, n: 3, speed: 0.06, size: 0.014, active: () => st.puck });
  K.flow({ pts: PV, c0: 0xcfd8e6, n: 6, speed: 0.2, size: 0.016, active: () => st.vent });
  const hud = makeEspressoHud();
  const lb = [
    mkLabel5(K.root, "1 · 9 bar PUMP", "#38bdf8", 0.12, 0.28, -0.18, 0.28),
    mkLabel5(K.root, "2 · 93°C BOILER", "#ff7a2a", -0.07, 0.56, -0.12, 0.28),
    mkLabel5(K.root, "3 · 3-WAY VALVE", "#3ae07a", 0.08, 0.68, 0.08, 0.28),
    mkLabel5(K.root, "4 · COFFEE PUCK", "#f59e0b", 0.0, 0.52, 0.26, 0.28),
    mkLabel5(K.root, "5 · GOLDEN CREMA", "#d97706", 0.0, 0.26, 0.28, 0.30),
    mkLabel5(K.root, "6 · VENT & SAFE", "#38bdf8", 0.15, 0.36, 0.18, 0.28),
  ];
  const CAMS = [
    [[0.04, 0.24, -0.12], 1.15, [0.95, 0.38, 1.35]],
    [[-0.04, 0.34, -0.1], 1.05, [-0.65, 0.35, 1.5]],
    [[0.04, 0.48, 0.08], 0.95, [0.65, 0.35, 1.5]],
    [[0.0, 0.38, 0.17], 0.90, [0.45, 0.25, 1.65]],
    [[0.0, 0.18, 0.17], 0.92, [0.45, 0.22, 1.65]],
    [[0.08, 0.30, 0.10], 1.08, [0.85, 0.35, 1.45]],
  ];
  return { K, closeup: "group", steps: EM_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { body: [0, 0.5, -0.4], tank: [0, 0.12, -0.45], pump: [0.32, -0.15, -0.1], boiler: [-0.35, 0, -0.1], valve: [0.3, 0.2, 0.15], group: [0, 0.18, 0.25], portafilter: [0, -0.02, 0.42], cup: [0, -0.16, 0.32], wand: [0.38, 0, 0.2] },
    animate(t) {
      const p = ((t % EM_T) + EM_T) % EM_T, ph = stepIdx(EM_STEPS, p);
      const S = espressoState(p);
      pumpG.position.x = 0.1 + (S.pumping ? Math.sin(t * 90) * 0.0018 : 0);
      needle.rotation.z = lerp(2.4, -2.4, S.bar / 12);
      wl.scale.y = lerp(0.32, 0.26, S01(p / 30)); wl.position.set(0, 0.13 + wl.scale.y / 2, -0.36);
      setEm(coilM, [1, 0.3, 0.05], ph >= 1 && ph <= 4 ? 0.5 + 0.25 * Math.sin(t * 5) : 0.05);
      coffee.scale.y = Math.max(0.001, S.fill * 0.05);
      crema.position.y = 0.066 + S.fill * 0.05 + 0.003; crema.visible = S.fill > 0.02;
      const pour = ph === 3 || ph === 4 ? 1 : 0;
      for (const { m, s } of streams) { m.visible = pour > 0; setBar(m, V(s * 0.016, 0.327, 0.17), V(s * 0.012, 0.07 + S.fill * 0.05, 0.17)); }
      st.cold = ph === 0 ? 1 : 0;
      st.hot = ph === 1 || ph === 2 ? 1 : 0;
      st.puck = ph === 3 || ph === 4 ? 1 : 0;
      st.pour = pour;
      st.vent = S.vent;
      fadeLb5(lb, ph); hud.draw(p);
    } };
}
