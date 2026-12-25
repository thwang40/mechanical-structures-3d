import * as THREE from "three";
import { Kit, cyl, box, rbox, tube, lathe, helix, gear, extrude, sm, TAU } from "./mechanisms.js";
import {
  TFJ_T, TFJ_STEPS, tfjState, HELI_T, HELI_STEPS, heliState, CPP_T, CPP_STEPS, cppState,
  makeTfjHud, makeHeliHud, makeCppHud,
} from "./medviz.js";

// ── v61: auto-sized, non-clipping step labels (same helper as mechanisms34.js v61) ──
const LABEL_CAM = { cam: null };
function mkLabel37(parent, text, color, x, y, z, w = 0.22) {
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
  s.onBeforeRender = (renderer, scene, cam) => { LABEL_CAM.cam = cam; };
  parent.add(s); return s;
}
const fadeLb37 = (arr, ph) => arr.forEach((l, i) => {
  if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18;
  else l.material.opacity = 0;
});
const _lv = new THREE.Vector3(), _lr = new THREE.Vector3(), _lu = new THREE.Vector3();
function fitLabels37(arr, ph) {
  const cam = LABEL_CAM.cam;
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
  _lr.set(e[0], e[1], e[2]).normalize(); _lu.set(e[4], e[5], e[6]).normalize();
  const tanH = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2);
  arr.forEach((l, i) => {
    if (!l.userData.base) l.userData.base = l.position.clone();
    l.position.copy(l.userData.base);
    if (i !== ph) return;
    l.updateWorldMatrix(true, false);
    l.getWorldPosition(_lv);
    const dist = cam.position.distanceTo(_lv);
    const wpp = (2 * dist * tanH) / H;
    const aspect = l.userData.aspect || 2.6;
    if (!l.userData.baseScale) l.userData.baseScale = l.scale.clone();
    l.scale.copy(l.userData.baseScale);
    let sw = l.scale.x;
    if (mob) { const want = Math.min(230, (x1 - x0) * 0.62) * wpp; if (sw < want) { const k = want / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; } }
    const maxW = (x1 - x0 - 6) * wpp; if (sw > maxW) { const k = maxW / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; }
    const hw = sw / 2, hh = sw / aspect / 2;
    const p = _lv.clone().project(cam);
    const sx = (p.x + 1) / 2 * W, sy = (1 - p.y) / 2 * H;
    let dx = 0, dy = 0;
    if (sx - hw / wpp < x0) dx = x0 - (sx - hw / wpp);
    if (sx + hw / wpp > x1) dx = x1 - (sx + hw / wpp);
    if (sy - hh / wpp < y0) dy = (sy - hh / wpp) - y0;
    if (sy + hh / wpp > y1) dy = (sy + hh / wpp) - y1;
    if (dx || dy) {
      const wp = l.parent;
      const a = _lr.clone().multiplyScalar(dx * wpp).addScaledVector(_lu, dy * wpp);
      if (wp) { wp.updateWorldMatrix(true, false); const q = wp.getWorldQuaternion(new THREE.Quaternion()).invert(); a.applyQuaternion(q); const sc = wp.getWorldScale(new THREE.Vector3()); a.divide(sc); }
      l.position.add(a);
    }
  });
}

function own(K, id, mesh, parent) {
  mesh.userData.part = id;
  if (!K.parts[id]) K.group(id);
  (parent || K.group(id)).add(mesh);
  K.parts[id].meshes.push(mesh);
  return mesh;
}
const V3 = (p) => new THREE.Vector3(...p);
function rod(parent, K, id, a, b, r, mat, seg = 10, r2 = r) {
  const A = V3(a), B = V3(b), d = new THREE.Vector3().subVectors(B, A);
  const m = own(K, id, new THREE.Mesh(cyl(r, d.length(), seg, r2), mat), parent);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  m.position.copy(A).add(B).multiplyScalar(0.5);
  return m;
}
function shapeOf(pts) { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; }
const lerp = (a, b, t) => a + (b - a) * t;
const c01 = (x) => Math.max(0, Math.min(1, x));
const P = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, ...o });
const DS = (m) => { m.side = THREE.DoubleSide; return m; };
const grp = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
function cylX(K, id, parent, r, len, mat, x, y, z, seg = 32, r2 = r) { const m = own(K, id, new THREE.Mesh(cyl(r, len, seg, r2), mat), parent); m.rotation.z = -Math.PI / 2; m.position.set(x, y, z); return m; }
function cylZ(K, id, parent, r, len, mat, x, y, z, seg = 32, r2 = r) { const m = own(K, id, new THREE.Mesh(cyl(r, len, seg, r2), mat), parent); m.rotation.x = Math.PI / 2; m.position.set(x, y, z); return m; }
function cylY(K, id, parent, r, len, mat, x, y, z, seg = 32, r2 = r) { const m = own(K, id, new THREE.Mesh(cyl(r, len, seg, r2), mat), parent); m.position.set(x, y, z); return m; }
function bx(K, id, parent, sx, sy, sz, mat, x, y, z) { const m = own(K, id, new THREE.Mesh(box(sx, sy, sz), mat), parent); m.position.set(x, y, z); return m; }
function bolt(K, id, parent, mat, r, h, x, y, z, axis = "y") {
  const g = grp(parent, x, y, z);
  const hd = own(K, id, new THREE.Mesh(cyl(r, h, 6), mat), g); hd.position.y = h / 2; g.add(hd);
  const ws = own(K, id, new THREE.Mesh(cyl(r * 1.6, h * 0.3, 16), mat), g); g.add(ws);
  if (axis === "x") g.rotation.z = -Math.PI / 2; else if (axis === "-x") g.rotation.z = Math.PI / 2;
  else if (axis === "z") g.rotation.x = Math.PI / 2; else if (axis === "-z") g.rotation.x = -Math.PI / 2;
  else if (axis === "-y") g.rotation.x = Math.PI;
  return g;
}
// rolling bearing, axis X
function bearingX(K, id, parent, rIn, rOut, w, x, y, z, ringMat, rollMat) {
  const g = grp(parent, x, y, z); g.rotation.z = -Math.PI / 2;
  const rm = (rIn + rOut) / 2;
  const outer = own(K, id, new THREE.Mesh(new THREE.CylinderGeometry(rOut, rOut, w, 36, 1, true), DS(ringMat)), g); g.add(outer);
  const inner = own(K, id, new THREE.Mesh(new THREE.CylinderGeometry(rIn, rIn, w, 36, 1, true), DS(ringMat)), g); g.add(inner);
  [1, -1].forEach((s) => { const side = own(K, id, new THREE.Mesh(new THREE.RingGeometry(rIn, rOut, 36), DS(ringMat)), g); side.rotation.x = s * Math.PI / 2; side.position.y = s * w / 2; g.add(side); });
  const n = Math.max(8, Math.round(rm * 2 * Math.PI / ((rOut - rIn) * 0.8)));
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU; const el = own(K, id, new THREE.Mesh(new THREE.SphereGeometry((rOut - rIn) * 0.3, 10, 8), DS(rollMat)), g); el.position.set(Math.cos(a) * rm, 0, Math.sin(a) * rm); g.add(el); }
  return g;
}
// gear axis X, centred at x (helical look via skew twist)
function gearX(K, id, parent, z, m, t, mat, x, y, zz, hole = 0, skew = 0.0) {
  const g = grp(parent, x, y, zz);
  const geo = gear(z, m, t, { hole });
  const mesh = own(K, id, new THREE.Mesh(geo, mat), g);
  mesh.rotation.y = Math.PI / 2;
  if (skew) {
    const p = geo.attributes.position; 
    for (let i = 0; i < p.count; i++) { const px = p.getX(i), py = p.getY(i), pz = p.getZ(i); const a = (pz / t) * skew; const c = Math.cos(a), s = Math.sin(a); p.setXY(i, px * c - py * s, px * s + py * c); }
    p.needsUpdate = true; geo.computeVertexNormals();
  }
  g.userData.mesh = mesh;
  return g;
}
// bevel gear: axis along +Y of returned group
function bevelGear(K, id, parent, teeth, rBig, rSmall, h, mat, toothMat) {
  const g = new THREE.Group(); parent.add(g);
  const body = own(K, id, new THREE.Mesh(new THREE.CylinderGeometry(rSmall, rBig, h, 40), DS(mat)), g); g.add(body);
  const slope = Math.atan2(rBig - rSmall, h);
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * TAU;
    const tg = grp(g); tg.rotation.y = -a;
    const rMid = (rBig + rSmall) / 2;
    const tooth = own(K, id, new THREE.Mesh(box(rMid * 0.16, h * 0.22, Math.hypot(h, rBig - rSmall) * 0.92), toothMat || mat), tg);
    tooth.position.set(rMid + h * 0.08, 0, 0);
    tooth.rotation.z = slope;
    tg.add(tooth);
  }
  return g;
}
// partial cylindrical shell (cutaway), axis X. phi measured from +Z toward +Y (phi=0 → +Z, phi=π/2 → +Y)
function shellX(K, id, parent, r, len, mat, x, y, z, phi0 = 0, phiLen = TAU, seg = 64) {
  const m = own(K, id, new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg, 1, true, Math.PI / 2 - phi0 - phiLen, phiLen), DS(mat)), parent);
  m.rotation.z = -Math.PI / 2; m.position.set(x, y, z); return m;
}
// annular ring in the YZ plane (axis X)
function ringX(K, id, parent, rIn, rOut, mat, x, y, z, phi0 = 0, phiLen = TAU, seg = 64) {
  const m = own(K, id, new THREE.Mesh(new THREE.RingGeometry(rIn, rOut, seg, 1, Math.PI / 2 - phi0 - phiLen, phiLen), DS(mat)), parent);
  m.rotation.y = Math.PI / 2; m.position.set(x, y, z); return m;
}
// flat plate in XY plane (extruded shape along Z), centred at z
function plateZ(K, id, parent, shape, t, mat, z) {
  const m = own(K, id, new THREE.Mesh(extrude(shape, t, 0.0008), mat), parent); m.position.z = z; return m;
}
// tube along a polyline
function polyTube(K, id, parent, pts, r, mat, closed = false, seg = 8) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => V3(p)), closed, "centripetal");
  const m = own(K, id, new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(24, pts.length * 6), r, seg, closed), mat), parent);
  return m;
}
function glowMat(c, o = 0.6) { return new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }); }

// ── v64 helpers ──
// axial blade row on a rotor whose axis is X: n twisted blades from radius r0 to r1, chord c, stagger (pitch angle of chord from axial)
function bladeRowX(K, id, parent, mat, { n, r0, r1, c, th = 0.0022, stag0 = 0.9, stag1 = 0.35, sweep = 0, lean = 0, rows = 7 }) {
  const g = new THREE.Group(); parent.add(g);
  const pos = [], idx = [];
  const cols = 6;
  // section: rounded airfoil-ish outline (upper & lower surfaces)
  const prof = [];
  for (let j = 0; j <= cols; j++) { const u = j / cols; prof.push([u, Math.sin(Math.PI * u) * 0.5 + 0.06]); }
  for (let j = cols; j >= 0; j--) { const u = j / cols; prof.push([u, -(Math.sin(Math.PI * u) * 0.5 + 0.06)]); }
  const NP = prof.length;
  for (let i = 0; i <= rows; i++) {
    const s = i / rows, r = lerp(r0, r1, s), st = lerp(stag0, stag1, s);
    const cc = c * (1 + 0.25 * s * (sweep ? 1 : 0));
    for (const [u, v] of prof) {
      const xa = (u - 0.5) * cc, zt = v * th * 2.2 * (1 - 0.4 * s);
      const x = xa * Math.cos(st) - zt * Math.sin(st) + sweep * s * s * c;
      const tg = xa * Math.sin(st) + zt * Math.cos(st) + lean * s;
      pos.push(x, r, tg);
    }
  }
  for (let i = 0; i < rows; i++) for (let j = 0; j < NP; j++) {
    const a = i * NP + j, b = i * NP + (j + 1) % NP, a2 = a + NP, b2 = b + NP;
    idx.push(a, b, a2, b, b2, a2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  for (let k = 0; k < n; k++) { const m = own(K, id, new THREE.Mesh(geo, DS(mat)), g); m.rotation.x = (k / n) * TAU; g.add(m); }
  return g;
}
// surface of revolution about X from profile [[x, r], ...]
function revX(K, id, parent, pts, mat, x = 0, y = 0, z = 0, seg = 64, phi0 = 0, phiLen = TAU) {
  const m = own(K, id, new THREE.Mesh(new THREE.LatheGeometry(pts.map(([a, r]) => new THREE.Vector2(Math.max(r, 0.0001), a)), seg, Math.PI / 2 - phi0 - phiLen, phiLen), DS(mat)), parent);
  m.rotation.z = -Math.PI / 2; m.position.set(x, y, z); return m;
}
// tapered shell about X
function coneX(K, id, parent, r0, r1, len, mat, x, y, z, phi0 = 0, phiLen = TAU, seg = 64) {
  const m = own(K, id, new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, seg, 1, true, Math.PI / 2 - phi0 - phiLen, phiLen), DS(mat)), parent);
  m.rotation.z = -Math.PI / 2; m.position.set(x, y, z); return m;
}
// partial shell about Y
function shellY(K, id, parent, r0, r1, h, mat, x, y, z, th0 = 0, thLen = TAU, seg = 48) {
  const m = own(K, id, new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h, seg, 1, true, th0, thLen), DS(mat)), parent);
  m.position.set(x, y, z); return m;
}
// dynamic rod: unit cylinder scaled to connect a→b
function mkRod(K, id, parent, r, mat, seg = 12) { const m = own(K, id, new THREE.Mesh(cyl(r, 1, seg), mat), parent); m.userData.L0 = 1; return m; }
function setRod(m, a, b) {
  const A = V3(a), B = V3(b), d = new THREE.Vector3().subVectors(B, A), L = d.length();
  m.scale.y = L / m.userData.L0;
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  m.position.copy(A).add(B).multiplyScalar(0.5);
}
// lofted blade: sections along span axis (local +Y from 0), each section [span, chord, thick, pitch(rad), skew(chordwise shift), sweep]
// chord axis = local Z, thickness = local X
function loftBlade(sections, { flip = 1 } = {}) {
  const pos = [], idx = [];
  const cols = 10;
  const prof = [];
  for (let j = 0; j <= cols; j++) { const u = j / cols; prof.push([u - 0.5, Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.02)), 0.8) * 0.5 + 0.03]); }
  for (let j = cols - 1; j >= 1; j--) { const u = j / cols; prof.push([u - 0.5, -(Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.02)), 0.8) * 0.32 + 0.02) + 0.12 * Math.sin(Math.PI * u)]); }
  const NP = prof.length;
  for (const [s, ch, th, pit, skew, sweep] of sections) {
    for (const [u, v] of prof) {
      const zc = u * ch + skew, xc = v * th * flip;
      const z = zc * Math.cos(pit) - xc * Math.sin(pit) + sweep;
      const x = zc * Math.sin(pit) + xc * Math.cos(pit);
      pos.push(x, s, z);
    }
  }
  const R = sections.length;
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < NP; j++) {
    const a = i * NP + j, b = i * NP + (j + 1) % NP, a2 = a + NP, b2 = b + NP;
    idx.push(a, a2, b, b, a2, b2);
  }
  // caps
  for (const i of [0, R - 1]) { const base = pos.length / 3; let cz = 0; for (let j = 0; j < NP; j++) cz += pos[(i * NP + j) * 3 + 2]; pos.push(0, sections[i][0], cz / NP);
    for (let j = 0; j < NP; j++) { const a = i * NP + j, b = i * NP + (j + 1) % NP; if (i === 0) idx.push(base, a, b); else idx.push(base, b, a); } }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  return geo;
}

// ═════════════════════════════════════════════════════════════════════════
// 🚲 #134 高旁通比渦輪扇噴射引擎 High-Bypass Turbofan Jet Engine
// cutaway aerodynamic nacelle with intake lip & acoustic liner, bypass duct with outlet-guide-vane struts, wide-chord
// titanium fan with conical spinner, booster (LPC) stages, HP axial compressor on the hollow N2 spool, annular combustor
// with fuel nozzles & flame, HP turbine, multi-stage LP turbine on the inner N1 shaft, core exhaust nozzle, exhaust cone
// & mixer. Engine axis = X, intake at −X, exhaust at +X. Cutaway removes the front (+Z) half of the casings.
// ═════════════════════════════════════════════════════════════════════════
export function buildTurbofanJetEngine() {
  const K = new Kit();
  const rootG = grp(K.root, 0, -0.02, 0);
  const nacMat = P(0xe6e9ee, { metalness: 0.25, roughness: 0.42 });
  const nacIn = P(0x9aa3ad, { metalness: 0.5, roughness: 0.55 });
  const lipMat = P(0xb8c0c8, { metalness: 0.9, roughness: 0.28 });
  const tiFan = P(0xc9ced6, { metalness: 0.95, roughness: 0.26 });
  const spinMat = P(0x2f343b, { metalness: 0.6, roughness: 0.45 });
  const compMat = P(0xb0b7bf, { metalness: 0.92, roughness: 0.3 });
  const compDk = P(0x7d858e, { metalness: 0.9, roughness: 0.38 });
  const caseMat = P(0x8d959e, { metalness: 0.75, roughness: 0.45 });
  const caseDk = P(0x5b636c, { metalness: 0.75, roughness: 0.5 });
  const hotMat = P(0xa8763e, { metalness: 0.85, roughness: 0.42 });
  const hotDk = P(0x7a5228, { metalness: 0.85, roughness: 0.5 });
  const linerMat = P(0x6e4a2a, { metalness: 0.7, roughness: 0.6 });
  const shaftMat = P(0x4b5563, { metalness: 0.9, roughness: 0.35 });
  const shaft2Mat = P(0x94a3b8, { metalness: 0.9, roughness: 0.3 });
  const boltMat = P(0x525a63, { metalness: 0.9, roughness: 0.4 });
  const strutMat = P(0xaab2ba, { metalness: 0.85, roughness: 0.35 });
  const pylonMat = P(0xd1d5db, { metalness: 0.4, roughness: 0.5 });
  const TF = (id) => { const g = K.group(id); rootG.add(g); return g; };
  // cutaway: keep the back half (phi from π to 2π → the −Z side), open toward +Z viewer
  const C0 = Math.PI * 0.98, CL = Math.PI * 1.04;

  // ── nacelle & bypass duct (part "nacelle") ──
  const nc = TF("nacelle");
  {
    // outer nacelle skin: intake lip → max diameter → tapered rear
    revX(K, "nacelle", nc, [[-0.60, 0.345], [-0.585, 0.372], [-0.55, 0.392], [-0.48, 0.405], [-0.30, 0.412], [-0.05, 0.408], [0.18, 0.392], [0.36, 0.362], [0.46, 0.338]], nacMat, 0, 0, 0, 72, C0, CL);
    // intake lip (rounded leading edge, polished metal)
    const lip = own(K, "nacelle", new THREE.Mesh(new THREE.TorusGeometry(0.345, 0.022, 14, 72, Math.PI * 1.04), lipMat), nc);
    lip.rotation.y = Math.PI / 2; lip.rotation.x = Math.PI * 0.98 - Math.PI / 2 + Math.PI; lip.position.x = -0.585;
    // inner intake duct wall with acoustic liner rings
    revX(K, "nacelle", nc, [[-0.585, 0.322], [-0.52, 0.318], [-0.44, 0.322], [-0.40, 0.326]], nacIn, 0, 0, 0, 72, C0, CL);
    for (let i = 0; i < 4; i++) revX(K, "nacelle", nc, [[-0.56 + i * 0.035, 0.3195], [-0.556 + i * 0.035, 0.3195]], caseDk, 0, 0, 0, 72, C0, CL);
    // bypass duct outer wall (inside nacelle) and inner wall (core cowl)
    revX(K, "nacelle", nc, [[-0.40, 0.33], [-0.2, 0.336], [0.05, 0.332], [0.25, 0.318], [0.40, 0.296]], nacIn, 0, 0, 0, 72, C0, CL);
    revX(K, "nacelle", nc, [[-0.30, 0.176], [-0.1, 0.19], [0.1, 0.19], [0.3, 0.176], [0.42, 0.15]], caseMat, 0, 0, 0, 64, C0, CL);
    // bypass nozzle lip ring at the rear of the nacelle
    ringX(K, "nacelle", nc, 0.296, 0.338, lipMat, 0.46, 0, 0, C0, CL);
    // fan case ring & flange bolts behind the fan
    shellX(K, "nacelle", nc, 0.318, 0.07, caseDk, -0.365, 0, 0, C0, CL);
    for (let k = 0; k < 18; k++) { const a = C0 + (k / 17) * CL; bolt(K, "nacelle", nc, boltMat, 0.004, 0.006, -0.326, Math.sin(a) * 0.322, Math.cos(a) * 0.322, "x"); }
    // outlet guide vanes / structural struts across the bypass duct
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * TAU + 0.1;
      const v = own(K, "nacelle", new THREE.Mesh(box(0.03, 0.15, 0.004), strutMat), nc);
      v.position.set(-0.12, Math.sin(a) * 0.258, Math.cos(a) * 0.258); v.rotation.x = -a; v.rotation.y = 0.35;
    }
    // rear turbine frame struts between core and exhaust
    for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; const v = own(K, "nacelle", new THREE.Mesh(box(0.022, 0.07, 0.004), strutMat), nc); v.position.set(0.47, Math.sin(a) * 0.1, Math.cos(a) * 0.1); v.rotation.x = -a; }
    // pylon to the wing on top
    const py = own(K, "nacelle", new THREE.Mesh(box(0.34, 0.1, 0.05), pylonMat), nc); py.position.set(-0.02, 0.45, 0);
    bx(K, "nacelle", nc, 0.5, 0.018, 0.12, pylonMat, 0.0, 0.505, 0);
  }

  // ── twin spools & bearings (part "spools") ──
  const sp = TF("spools");
  const n1 = grp(sp, 0, 0, 0); // inner LP shaft (N1): fan, booster, LP turbine
  const n2 = grp(sp, 0, 0, 0); // outer HP spool (N2): HP compressor, HP turbine
  {
    cylX(K, "spools", n1, 0.018, 0.98, shaftMat, 0.0, 0, 0, 24);
    // N2 hollow outer shaft between HPC and HPT
    const n2s = own(K, "spools", new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.36, 28, 1, true), DS(shaft2Mat)), n2); n2s.rotation.z = -Math.PI / 2; n2s.position.x = 0.02;
    // bearing housings: No.1/2 at fan front frame, intershaft, rear
    [[-0.31, 0.05], [-0.2, 0.046], [0.2, 0.046], [0.44, 0.04]].forEach(([x, r]) => bearingX(K, "spools", sp, x < -0.25 || x > 0.3 ? 0.019 : 0.031, r, 0.018, x, 0, 0, caseDk, lipMat));
    // front frame struts from bearing housing to fan case / splitter
    for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU + 0.2; const v = own(K, "spools", new THREE.Mesh(box(0.018, 0.13, 0.006), strutMat), sp); v.position.set(-0.31, Math.sin(a) * 0.11, Math.cos(a) * 0.11); v.rotation.x = -a; }
    // accessory gearbox on the underside of the fan case with drive shaft & tower shaft
    bx(K, "spools", sp, 0.12, 0.05, 0.08, caseDk, -0.2, -0.44, 0);
    cylX(K, "spools", sp, 0.018, 0.05, shaft2Mat, -0.13, -0.44, 0.0, 16);
    rod(sp, K, "spools", [-0.2, -0.2, 0], [-0.2, -0.415, 0], 0.008, shaft2Mat, 10);
  }

  // ── fan & spinner (part "fan") ──
  const fn = TF("fan");
  const fanSpin = grp(fn, 0, 0, 0);
  {
    // spinner cone
    const spinner = own(K, "fan", new THREE.Mesh(lathe([[0, 0.17], [0.012, 0.165], [0.03, 0.15], [0.05, 0.125], [0.066, 0.09], [0.074, 0.05], [0.076, 0.0], [0, 0.0]], 48), spinMat), fanSpin);
    spinner.rotation.z = -Math.PI / 2; spinner.position.x = -0.535;
    // fan disc / hub
    cylX(K, "fan", fanSpin, 0.078, 0.07, compDk, -0.425, 0, 0, 40);
    // wide-chord swept titanium fan blades (22)
    bladeRowX(K, "fan", fanSpin, tiFan, { n: 22, r0: 0.074, r1: 0.312, c: 0.075, th: 0.0026, stag0: 0.55, stag1: 1.12, sweep: 0.35, rows: 9 }).position.x = -0.43;
    // fan blade root platform ring
    cylX(K, "fan", fanSpin, 0.08, 0.012, compMat, -0.388, 0, 0, 40);
    // splitter nose ring (separates core & bypass flow) on the core cowl leading edge
    revX(K, "fan", fn, [[-0.345, 0.15], [-0.335, 0.166], [-0.31, 0.174], [-0.30, 0.176]], caseMat, 0, 0, 0, 64, C0, CL);
  }

  // ── low-pressure compressor / booster (part "lpCompressor") ──
  const lp = TF("lpCompressor");
  const lpSpin = grp(lp, 0, 0, 0);
  {
    revX(K, "lpCompressor", lpSpin, [[-0.33, 0.08], [-0.30, 0.092], [-0.22, 0.1], [-0.19, 0.1]], compDk, 0, 0, 0, 40);
    const stages = [[-0.295, 0.09, 0.15], [-0.262, 0.095, 0.148], [-0.23, 0.1, 0.146]];
    stages.forEach(([x, r0, r1], i) => {
      bladeRowX(K, "lpCompressor", lpSpin, compMat, { n: 26 + i * 4, r0, r1, c: 0.02, th: 0.0016, stag0: 0.7, stag1: 0.45 }).position.x = x;
      // stator vanes fixed to the core casing, between rotor stages
      if (i < 2) bladeRowX(K, "lpCompressor", lp, compDk, { n: 30 + i * 4, r0: r0 + 0.004, r1: r1 + 0.002, c: 0.016, th: 0.0014, stag0: -0.6, stag1: -0.4 }).position.x = x + 0.017;
    });
    // booster casing
    coneX(K, "lpCompressor", lp, 0.156, 0.152, 0.14, caseMat, -0.26, 0, 0, C0, CL);
  }

  // ── high-pressure compressor (part "hpCompressor") ──
  const hp = TF("hpCompressor");
  const hpSpin = grp(hp, 0, 0, 0);
  {
    // HP drum: conical, radius grows as the annulus narrows
    revX(K, "hpCompressor", hpSpin, [[-0.185, 0.1], [-0.17, 0.104], [-0.08, 0.118], [-0.0, 0.124], [0.005, 0.12]], compDk, 0, 0, 0, 40);
    for (let i = 0; i < 6; i++) {
      const x = -0.165 + i * 0.03, r0 = 0.104 + i * 0.0036, r1 = 0.146 - i * 0.002;
      bladeRowX(K, "hpCompressor", hpSpin, compMat, { n: 32 + i * 4, r0, r1, c: 0.017 - i * 0.001, th: 0.0013, stag0: 0.75, stag1: 0.5 }).position.x = x;
      bladeRowX(K, "hpCompressor", hp, compDk, { n: 36 + i * 4, r0: r0 + 0.003, r1: r1 + 0.001, c: 0.013, th: 0.0012, stag0: -0.65, stag1: -0.45 }).position.x = x + 0.015;
    }
    // HP compressor casing with bolted flanges
    coneX(K, "hpCompressor", hp, 0.152, 0.138, 0.2, caseMat, -0.085, 0, 0, C0, CL);
    [-0.185, 0.012].forEach((x) => { ringX(K, "hpCompressor", hp, 0.14, 0.166, caseDk, x, 0, 0, C0, CL); for (let k = 0; k < 10; k++) { const a = C0 + (k / 9) * CL; bolt(K, "hpCompressor", hp, boltMat, 0.0035, 0.005, x + 0.004, Math.sin(a) * 0.156, Math.cos(a) * 0.156, "x"); } });
  }

  // ── annular combustor (part "combustor") ──
  const cb = TF("combustor");
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffa033, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const flameCore = new THREE.MeshBasicMaterial({ color: 0xfff1b0, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  {
    // outer & inner combustor casings
    shellX(K, "combustor", cb, 0.15, 0.15, hotDk, 0.095, 0, 0, C0, CL);
    shellX(K, "combustor", cb, 0.062, 0.15, hotDk, 0.095, 0, 0, C0, CL);
    // flame-tube liners with cooling holes
    shellX(K, "combustor", cb, 0.132, 0.12, linerMat, 0.1, 0, 0, C0, CL);
    shellX(K, "combustor", cb, 0.08, 0.12, linerMat, 0.1, 0, 0, C0, CL);
    ringX(K, "combustor", cb, 0.08, 0.132, linerMat, 0.04, 0, 0, C0, CL);
    for (let i = 0; i < 5; i++) for (let k = 0; k < 12; k++) { const a = C0 + (k / 11) * CL; const h = own(K, "combustor", new THREE.Mesh(new THREE.SphereGeometry(0.0026, 6, 5), caseDk), cb); h.position.set(0.06 + i * 0.02, Math.sin(a) * 0.1325, Math.cos(a) * 0.1325); }
    // fuel injector nozzles through the diffuser casing, with fuel manifold ring & feed pipe
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * TAU;
      const nz = own(K, "combustor", new THREE.Mesh(cyl(0.004, 0.03, 10), boltMat), cb); nz.rotation.z = -Math.PI / 2; nz.position.set(0.03, Math.sin(a) * 0.106, Math.cos(a) * 0.106);
      const tip = own(K, "combustor", new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.012, 10), hotMat), cb); tip.rotation.z = -Math.PI / 2; tip.position.set(0.048, Math.sin(a) * 0.106, Math.cos(a) * 0.106);
    }
    const man = own(K, "combustor", new THREE.Mesh(new THREE.TorusGeometry(0.158, 0.005, 8, 64, Math.PI * 1.04), hotMat), cb); man.rotation.y = Math.PI / 2; man.rotation.x = C0 - Math.PI / 2 + Math.PI; man.position.x = 0.012;
    rod(cb, K, "combustor", [0.012, -0.158, 0], [0.012, -0.33, 0], 0.005, hotMat, 8);
    // diffuser ahead of the combustor
    coneX(K, "combustor", cb, 0.138, 0.15, 0.02, caseMat, 0.02, 0, 0, C0, CL);
    // glowing flame zone (annular)
    const fl = own(K, "combustor", new THREE.Mesh(new THREE.CylinderGeometry(0.124, 0.124, 0.09, 48, 1, true), flameMat), cb); fl.rotation.z = -Math.PI / 2; fl.position.x = 0.1; fl.raycast = () => {};
    const fl2 = own(K, "combustor", new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.08, 48, 1, true), flameCore), cb); fl2.rotation.z = -Math.PI / 2; fl2.position.x = 0.1; fl2.raycast = () => {};
    cb.userData.fl = [fl, fl2];
  }

  // ── HP & LP turbines (part "turbines") ──
  const tb = TF("turbines");
  const hptSpin = grp(tb, 0, 0, 0);
  const lptSpin = grp(tb, 0, 0, 0);
  {
    // HP turbine: nozzle guide vanes + 1 stage
    bladeRowX(K, "turbines", tb, hotDk, { n: 30, r0: 0.078, r1: 0.124, c: 0.018, th: 0.002, stag0: -0.9, stag1: -0.7 }).position.x = 0.172;
    cylX(K, "turbines", hptSpin, 0.08, 0.022, hotMat, 0.198, 0, 0, 40);
    bladeRowX(K, "turbines", hptSpin, hotMat, { n: 44, r0: 0.078, r1: 0.126, c: 0.018, th: 0.002, stag0: 1.0, stag1: 0.75 }).position.x = 0.198;
    // inter-turbine duct
    coneX(K, "turbines", tb, 0.128, 0.14, 0.03, hotDk, 0.225, 0, 0, C0, CL);
    // LP turbine: 4 stages on the N1 shaft, growing radius
    revX(K, "turbines", lptSpin, [[0.24, 0.05], [0.25, 0.07], [0.38, 0.078], [0.4, 0.06]], hotDk, 0, 0, 0, 40);
    for (let i = 0; i < 4; i++) {
      const x = 0.255 + i * 0.035, r1 = 0.14 + i * 0.008;
      bladeRowX(K, "turbines", tb, hotDk, { n: 36, r0: 0.08, r1, c: 0.016, th: 0.0018, stag0: -0.9, stag1: -0.7 }).position.x = x - 0.016;
      cylX(K, "turbines", lptSpin, 0.078, 0.012, hotMat, x, 0, 0, 40);
      bladeRowX(K, "turbines", lptSpin, hotMat, { n: 48, r0: 0.076, r1, c: 0.016, th: 0.0018, stag0: 1.0, stag1: 0.75 }).position.x = x;
    }
    // turbine casing
    coneX(K, "turbines", tb, 0.15, 0.176, 0.24, hotDk, 0.29, 0, 0, C0, CL);
    ringX(K, "turbines", tb, 0.15, 0.166, caseDk, 0.17, 0, 0, C0, CL);
  }

  // ── core nozzle, exhaust cone & mixer (part "nozzle") ──
  const nz = TF("nozzle");
  {
    coneX(K, "nozzle", nz, 0.15, 0.112, 0.12, hotDk, 0.47, 0, 0, C0, CL);
    // lobed mixer: scalloped ring at the core exit
    for (let k = 0; k < 18; k++) { const a = (k / 18) * TAU; const lo = own(K, "nozzle", new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), hotMat), nz); lo.scale.set(1.6, 0.6, 0.6); lo.position.set(0.525, Math.sin(a) * 0.116, Math.cos(a) * 0.116); lo.rotation.x = -a; }
    // exhaust cone (tail cone) on the rear frame
    const cone = own(K, "nozzle", new THREE.Mesh(lathe([[0.078, 0.42], [0.076, 0.46], [0.066, 0.52], [0.048, 0.58], [0.026, 0.63], [0.0, 0.665]], 48), DS(hotMat)), nz);
    cone.rotation.z = -Math.PI / 2;
    ringX(K, "nozzle", nz, 0.02, 0.078, hotDk, 0.42, 0, 0);
  }

  const lb = [
    mkLabel37(K.root, "1 · AIR IS DRAWN IN THROUGH THE INTAKE LIP", "#38bdf8", 0.0, 0.62, 0.0, 0.2),
    mkLabel37(K.root, "2 · FAN SPLITS BYPASS & CORE AIR", "#a3e635", 0.0, 0.62, 0.0, 0.2),
    mkLabel37(K.root, "3 · COMPRESSORS SQUEEZE THE CORE AIR", "#fb923c", 0.0, 0.62, 0.0, 0.2),
    mkLabel37(K.root, "4 · FUEL BURNS IN THE ANNULAR COMBUSTOR", "#f43f5e", 0.0, 0.62, 0.0, 0.2),
    mkLabel37(K.root, "5 · TURBINES DRIVE THE TWIN SPOOLS", "#fbbf24", 0.0, 0.62, 0.0, 0.2),
    mkLabel37(K.root, "6 · BYPASS & CORE JETS GIVE THRUST", "#a855f7", 0.0, 0.62, 0.0, 0.2),
  ];
  const hud = makeTfjHud();
  const CAMS = [
    [[-0.1, 0.0, 0.0], 0.66, [-0.7, 0.25, 0.68]],
    [[-0.15, 0.0, 0.0], 0.64, [-0.35, 0.3, 0.9]],
    [[-0.05, 0.0, 0.0], 0.6, [0.1, 0.35, 0.93]],
    [[0.08, 0.0, 0.0], 0.56, [0.2, 0.3, 0.93]],
    [[0.2, 0.0, 0.0], 0.58, [0.35, 0.3, 0.89]],
    [[0.05, 0.0, 0.0], 0.7, [0.6, 0.25, 0.76]],
  ];
  const flow = { air: 0, hot: 0 };
  K.flow({ pts: [[-0.72, 0.2, 0.12], [-0.55, 0.2, 0.12], [-0.36, 0.24, 0.1], [-0.1, 0.26, 0.08], [0.2, 0.25, 0.08], [0.45, 0.22, 0.08], [0.66, 0.2, 0.08]], c0: 0x7dd3fc, n: 16, speed: 0.45, size: 0.014, parent: rootG, active: () => flow.air });
  K.flow({ pts: [[-0.72, -0.2, 0.12], [-0.55, -0.2, 0.12], [-0.36, -0.24, 0.1], [-0.1, -0.26, 0.08], [0.2, -0.25, 0.08], [0.45, -0.22, 0.08], [0.66, -0.2, 0.08]], c0: 0x7dd3fc, n: 16, speed: 0.45, size: 0.014, parent: rootG, active: () => flow.air });
  K.flow({ pts: [[-0.56, 0.1, 0.06], [-0.36, 0.11, 0.05], [-0.24, 0.125, 0.04], [-0.08, 0.132, 0.04], [0.06, 0.11, 0.04], [0.16, 0.105, 0.04], [0.3, 0.11, 0.04], [0.42, 0.1, 0.04], [0.56, 0.06, 0.04], [0.72, 0.04, 0.04]], c0: 0x93c5fd, c1: 0xfb923c, n: 18, speed: 0.4, size: 0.011, parent: rootG, active: () => flow.hot });
  let spin1 = 0, spin2 = 0, lastT = null;
  return {
    K, deskLift: 0.02, closeup: "combustor", closeDir: [0.3, 0.4, 1.6], steps: TFJ_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      nacelle: [0, 0.16, -0.1], fan: [-0.16, 0, 0], lpCompressor: [-0.08, 0, 0.06], hpCompressor: [0, -0.1, 0.08],
      combustor: [0, 0.1, 0.08], turbines: [0.08, -0.1, 0.06], spools: [0, -0.16, 0], nozzle: [0.18, 0, 0],
    },
    animate(t) {
      const p = ((t % TFJ_T) + TFJ_T) % TFJ_T, S = tfjState(p), ph = S.ph;
      const dt = lastT === null ? 0 : Math.min(0.05, Math.max(0, t - lastT)); lastT = t;
      spin1 += dt * (1.2 + 5.0 * S.n1); spin2 += dt * (1.6 + 7.5 * S.n2);
      n1.rotation.x = spin1; n2.rotation.x = spin2;
      fanSpin.rotation.x = spin1; lpSpin.rotation.x = spin1; lptSpin.rotation.x = spin1;
      hpSpin.rotation.x = spin2; hptSpin.rotation.x = spin2;
      flameMat.opacity = 0.55 * S.fuel; flameCore.opacity = 0.7 * S.fuel;
      flow.air = S.air; flow.hot = S.air;
      fadeLb37(lb, ph); fitLabels37(lb, ph);
      hud.draw(p);
    },
  };
}

// ═════════════════════════════════════════════════════════════════════════
// 🚲 #135 直升機主旋翼傾斜盤與總距／週期距機構 Helicopter Main Rotor Swashplate & Collective/Cyclic Pitch Control
// main gearbox on the cabin deck, vertical hollow rotor mast, spherical gimbal sleeve that slides (collective) and tilts
// (cyclic), stationary lower swashplate driven by 3 hydraulic servo pushrods, large ball-bearing race, rotating upper
// swashplate driven by mast scissors, pitch links to the pitch horns, 4-blade fully articulated hub with flapping &
// feathering hinges and twisted airfoil blades. Up = Y, forward = −Z.
// ═════════════════════════════════════════════════════════════════════════
export function buildHelicopterSwashplate() {
  const K = new Kit();
  const rootG = grp(K.root, 0, -0.36, 0);
  const deckMat = P(0x6b7280, { metalness: 0.5, roughness: 0.55 });
  const gbMat = P(0x5f6b78, { metalness: 0.7, roughness: 0.48 });
  const gbDk = P(0x3f4852, { metalness: 0.7, roughness: 0.55 });
  const mastMat = P(0xb8c0c8, { metalness: 0.92, roughness: 0.28 });
  const steel = P(0x8b949e, { metalness: 0.9, roughness: 0.34 });
  const steelDk = P(0x4b5563, { metalness: 0.85, roughness: 0.42 });
  const servoMat = P(0x2f6f4f, { metalness: 0.55, roughness: 0.45 });
  const servoDk = P(0x1f4a35, { metalness: 0.55, roughness: 0.5 });
  const hydLine = P(0x9ca3af, { metalness: 0.9, roughness: 0.3 });
  const lowerMat = P(0xd97706, { metalness: 0.6, roughness: 0.42 });
  const upperMat = P(0x2563eb, { metalness: 0.6, roughness: 0.4 });
  const ballMat = P(0xe5e7eb, { metalness: 1, roughness: 0.18 });
  const hubMat = P(0x4b5563, { metalness: 0.8, roughness: 0.42 });
  const bladeMat = P(0x374151, { metalness: 0.35, roughness: 0.55 });
  const bladeTip = P(0xfacc15, { metalness: 0.3, roughness: 0.55 });
  const redMat = P(0xdc2626, { metalness: 0.4, roughness: 0.5 });
  const boltMat = P(0x525a63, { metalness: 0.9, roughness: 0.4 });
  const HS = (id) => { const g = K.group(id); rootG.add(g); return g; };
  const GB_TOP = 0.2;      // top of gearbox
  const SW0 = 0.36;        // neutral swashplate height

  // ── cabin deck & main gearbox (part "gearbox") ──
  const gb = HS("gearbox");
  {
    bx(K, "gearbox", gb, 0.62, 0.014, 0.56, deckMat, 0, -0.007, 0);
    for (let i = -2; i <= 2; i++) { bx(K, "gearbox", gb, 0.012, 0.01, 0.56, gbDk, i * 0.13, -0.018, 0); }
    // gearbox housing: lower casing, main casing with ribs, top cover
    const lower = own(K, "gearbox", new THREE.Mesh(cyl(0.15, 0.05, 40, 0.12), gbDk), gb); lower.position.y = 0.025;
    const body = own(K, "gearbox", new THREE.Mesh(cyl(0.135, 0.1, 40, 0.15), gbMat), gb); body.position.y = 0.1;
    for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; const rib = own(K, "gearbox", new THREE.Mesh(box(0.012, 0.09, 0.014), gbDk), gb); rib.position.set(Math.sin(a) * 0.146, 0.1, Math.cos(a) * 0.146); rib.rotation.y = a; }
    cylY(K, "gearbox", gb, 0.15, 0.018, gbDk, 0, 0.158, 0, 40);
    cylY(K, "gearbox", gb, 0.075, 0.034, gbMat, 0, GB_TOP - 0.012, 0, 32);
    for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; bolt(K, "gearbox", gb, boltMat, 0.005, 0.006, Math.sin(a) * 0.135, 0.167, Math.cos(a) * 0.135); }
    // mounting feet to the deck
    for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + Math.PI / 4; bx(K, "gearbox", gb, 0.05, 0.02, 0.05, gbDk, Math.sin(a) * 0.15, 0.01, Math.cos(a) * 0.15); bolt(K, "gearbox", gb, boltMat, 0.006, 0.008, Math.sin(a) * 0.15, 0.02, Math.cos(a) * 0.15); }
    // input drive shafts from the engines (front & rear-ish) with couplings
    cylZ(K, "gearbox", gb, 0.022, 0.12, steel, -0.08, 0.07, 0.2, 20);
    cylX(K, "gearbox", gb, 0.022, 0.12, steel, 0.2, 0.07, 0.06, 20);
    // oil cooler & filler
    bx(K, "gearbox", gb, 0.06, 0.05, 0.03, gbDk, 0.1, 0.1, -0.15);
  }

  // ── rotor mast (part "mast") ──
  const ms = HS("mast");
  const rotorSpin = grp(ms, 0, 0, 0); // rotates: mast top, hub, blades, scissors, upper plate
  {
    cylY(K, "mast", ms, 0.034, 0.62, mastMat, 0, GB_TOP + 0.31 - 0.02, 0, 36);
    cylY(K, "mast", ms, 0.046, 0.03, steelDk, 0, GB_TOP + 0.012, 0, 32);
    // mast top nut & hub retaining plate
    cylY(K, "mast", ms, 0.04, 0.02, steelDk, 0, 0.815, 0, 6);
  }

  // ── hydraulic servos (part "servos") ──
  const sv = HS("servos");
  const servos = [];
  const SA = [Math.PI * 0.5 + 0.35, Math.PI * 1.17 + 0.35, Math.PI * 1.83 + 0.35]; // three actuators around the mast
  {
    SA.forEach((a, i) => {
      const g = grp(sv, Math.sin(a) * 0.17, 0, Math.cos(a) * 0.17);
      // servo body bolted to gearbox top cover, slightly tilted inward
      const body = own(K, "servos", new THREE.Mesh(cyl(0.024, 0.12, 24), servoMat), g); body.position.y = GB_TOP + 0.05;
      cylY(K, "servos", g, 0.03, 0.012, servoDk, 0, GB_TOP + 0.006, 0, 24);
      cylY(K, "servos", g, 0.028, 0.012, servoDk, 0, GB_TOP + 0.108, 0, 24);
      // hydraulic lines
      rod(g, K, "servos", [0.024, GB_TOP + 0.03, 0], [0.05, GB_TOP + 0.03, 0.0], 0.004, hydLine, 8);
      rod(g, K, "servos", [0.024, GB_TOP + 0.085, 0], [0.05, GB_TOP + 0.085, 0.0], 0.004, hydLine, 8);
      // piston rod (dynamic) with rod-end bearing
      const piston = mkRod(K, "servos", sv, 0.008, mastMat, 12);
      const eye = own(K, "servos", new THREE.Mesh(new THREE.SphereGeometry(0.012, 14, 10), steelDk), sv);
      servos.push({ a, piston, eye, x: Math.sin(a) * 0.17, z: Math.cos(a) * 0.17 });
    });
    // hydraulic manifold on the deck side
    bx(K, "servos", sv, 0.08, 0.03, 0.04, servoDk, -0.24, 0.015, 0.18);
  }

  // ── spherical slider & stationary lower swashplate (part "lowerPlate") ──
  const lw = HS("lowerPlate");
  const tiltG = grp(lw, 0, SW0, 0);      // tilts about its centre
  {
    // spherical gimbal ball on the mast (fixed to mast, the sleeve slides on it)
    const ball = own(K, "lowerPlate", new THREE.Mesh(new THREE.SphereGeometry(0.052, 32, 24), steel), lw); ball.position.y = SW0;
    // slider sleeve
    const sleeve = own(K, "lowerPlate", new THREE.Mesh(new THREE.SphereGeometry(0.06, 32, 16, 0, TAU, 0.55, Math.PI - 1.1), DS(steelDk)), tiltG);
    // lower (stationary) swashplate ring with 3 lugs for servo rods and anti-rotation link bracket
    const ring = own(K, "lowerPlate", new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.018, 56), lowerMat), tiltG);
    const inner = own(K, "lowerPlate", new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.03, 40), lowerMat), tiltG);
    SA.forEach((a) => { const lug = own(K, "lowerPlate", new THREE.Mesh(box(0.022, 0.016, 0.03), lowerMat), tiltG); lug.position.set(Math.sin(a) * 0.136, -0.004, Math.cos(a) * 0.136); lug.rotation.y = a; });
    // anti-rotation / stationary scissors from gearbox to lower plate (keeps lower plate from spinning)
    tiltG.userData.sleeve = sleeve;
  }
  const antiLow = mkRod(K, "lowerPlate", lw, 0.005, steel, 8);
  const antiLow2 = mkRod(K, "lowerPlate", lw, 0.005, steel, 8);
  bx(K, "lowerPlate", lw, 0.03, 0.03, 0.02, gbDk, 0, GB_TOP + 0.03, -0.15);

  // ── bearing race & rotating upper swashplate (part "upperPlate") ──
  const up = HS("upperPlate");
  const upTilt = grp(up, 0, SW0, 0);
  {
    // large ball bearing: balls between lower and upper rings
    for (let k = 0; k < 28; k++) { const a = (k / 28) * TAU; const b = own(K, "upperPlate", new THREE.Mesh(new THREE.SphereGeometry(0.007, 10, 8), ballMat), upTilt); b.position.set(Math.sin(a) * 0.1, 0.014, Math.cos(a) * 0.1); }
    const ring = own(K, "upperPlate", new THREE.Mesh(new THREE.CylinderGeometry(0.122, 0.122, 0.016, 56), upperMat), upTilt); ring.position.y = 0.028;
    const inner = own(K, "upperPlate", new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.022, 40), upperMat), upTilt); inner.position.y = 0.028;
    // 4 pitch-link lugs on the upper plate
    for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + Math.PI / 4 + 0.25; const lug = own(K, "upperPlate", new THREE.Mesh(box(0.018, 0.014, 0.026), upperMat), upTilt); lug.position.set(Math.sin(a) * 0.132, 0.03, Math.cos(a) * 0.132); lug.rotation.y = a; }
  }

  // ── rotating scissors (part "scissors") ──
  const sc = HS("scissors");
  const scLo = grp(sc), scHi = grp(sc);
  {
    // drive collar clamped on the mast with two arms
    const collar = own(K, "scissors", new THREE.Mesh(cyl(0.046, 0.024, 28), steelDk), rotorSpin); collar.position.y = 0.56;
    rod(rotorSpin, K, "scissors", [0.04, 0.56, 0], [0.1, 0.56, 0], 0.008, steelDk, 8);
    rod(rotorSpin, K, "scissors", [-0.04, 0.56, 0], [-0.1, 0.56, 0], 0.008, steelDk, 8);
    // two scissor pairs (left/right): upper link from collar, lower link to upper plate
    [1, -1].forEach((s) => {
      const u = mkRod(K, "scissors", sc, 0.006, steel, 8); const l = mkRod(K, "scissors", sc, 0.006, mastMat, 8);
      const knee = own(K, "scissors", new THREE.Mesh(cyl(0.009, 0.02, 12), boltMat), sc); knee.rotation.z = Math.PI / 2;
      (s > 0 ? scLo : scHi).userData = { u, l, knee, s };
    });
  }

  // ── pitch links (part "pitchLinks") ──
  const pl = HS("pitchLinks");
  const links = [];
  for (let k = 0; k < 4; k++) {
    const m = mkRod(K, "pitchLinks", pl, 0.0055, mastMat, 10);
    const e1 = own(K, "pitchLinks", new THREE.Mesh(new THREE.SphereGeometry(0.009, 12, 8), steelDk), pl);
    const e2 = own(K, "pitchLinks", new THREE.Mesh(new THREE.SphereGeometry(0.009, 12, 8), steelDk), pl);
    links.push({ m, e1, e2 });
  }

  // ── rotor hub & blades (part "rotor") ──
  const rt = HS("rotor");
  const blades = [];
  const hubG = grp(rotorSpin, 0, 0.74, 0);
  {
    // hub plates: upper & lower star plates bolted to the mast
    cylY(K, "rotor", hubG, 0.1, 0.014, hubMat, 0, 0.03, 0, 40);
    cylY(K, "rotor", hubG, 0.1, 0.014, hubMat, 0, -0.03, 0, 40);
    cylY(K, "rotor", hubG, 0.05, 0.08, steelDk, 0, 0, 0, 32);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * TAU;
      const arm = grp(hubG); arm.rotation.y = -a;
      // arm root with flapping hinge pin (horizontal, tangential) and lead-lag / feathering sleeve
      bx(K, "rotor", arm, 0.05, 0.05, 0.07, hubMat, 0, 0, 0.1);
      const flap = grp(arm, 0, 0, 0.135); // flapping hinge
      const pin = own(K, "rotor", new THREE.Mesh(cyl(0.011, 0.07, 14), mastMat), flap); pin.rotation.z = Math.PI / 2;
      const feather = grp(flap, 0, 0, 0.03); // feathering bearing: rotates about blade span (Z)
      const sleeve = own(K, "rotor", new THREE.Mesh(cyl(0.026, 0.08, 24), steel), feather); sleeve.rotation.x = Math.PI / 2; sleeve.position.z = 0.04;
      // pitch horn sticking out ahead of the blade (toward leading edge, +X local) and down toward swashplate
      const horn = own(K, "rotor", new THREE.Mesh(box(0.05, 0.012, 0.016), redMat), feather); horn.position.set(0.04, -0.012, 0.03);
      // blade root grip
      bx(K, "rotor", feather, 0.03, 0.03, 0.06, hubMat, 0, 0, 0.1);
      // blade: twisted airfoil, span along local +Z → build along +Y then rotate
      const secs = [];
      for (let i = 0; i <= 8; i++) { const s = i / 8; secs.push([0.12 + s * 0.62, 0.075 - 0.012 * s, 0.014 * (1 - 0.3 * s), 0.22 - 0.2 * s, 0, 0]); }
      const bl = own(K, "rotor", new THREE.Mesh(loftBlade(secs), DS(bladeMat)), feather); bl.rotation.x = Math.PI / 2;
      const tipSecs = [[0.70, 0.064, 0.01, 0.02, 0, 0], [0.745, 0.06, 0.008, 0.01, 0, -0.01]];
      const tp = own(K, "rotor", new THREE.Mesh(loftBlade(tipSecs), DS(bladeTip)), feather); tp.rotation.x = Math.PI / 2;
      blades.push({ a, flap, feather, horn });
    }
  }

  const lb = [
    mkLabel37(K.root, "1 · NEUTRAL: SWASHPLATE LEVEL, LOW PITCH", "#38bdf8", 0.0, 0.56, 0.0, 0.2),
    mkLabel37(K.root, "2 · COLLECTIVE: ALL 3 SERVOS LIFT THE PLATE", "#a3e635", 0.0, 0.56, 0.0, 0.2),
    mkLabel37(K.root, "3 · ALL BLADES TWIST TO A HIGHER PITCH", "#fb923c", 0.0, 0.56, 0.0, 0.2),
    mkLabel37(K.root, "4 · CYCLIC: SERVOS TILT THE SWASHPLATE", "#f43f5e", 0.0, 0.56, 0.0, 0.2),
    mkLabel37(K.root, "5 · BLADE PITCH CHANGES ONCE PER TURN", "#fbbf24", 0.0, 0.56, 0.0, 0.2),
    mkLabel37(K.root, "6 · TILTED ROTOR DISC PULLS FORWARD", "#a855f7", 0.0, 0.56, 0.0, 0.2),
  ];
  const hud = makeHeliHud();
  const CAMS = [
    [[0.0, 0.12, 0.0], 0.72, [0.6, 0.35, 0.72]],
    [[0.0, 0.05, 0.0], 0.62, [0.7, 0.2, 0.68]],
    [[0.0, 0.3, 0.0], 0.8, [0.3, 0.55, 0.78]],
    [[0.0, 0.06, 0.0], 0.62, [-0.65, 0.22, 0.72]],
    [[0.0, 0.25, 0.0], 0.82, [-0.3, 0.5, 0.8]],
    [[0.0, 0.22, 0.0], 0.86, [0.55, 0.3, 0.78]],
  ];
  let spin = 0, lastT = null;
  const _p = new THREE.Vector3();
  return {
    K, deskLift: 0.0, closeup: "upperPlate", closeDir: [0.8, 0.3, 1.4], steps: HELI_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      gearbox: [0, -0.1, 0], mast: [0, 0, -0.12], servos: [0.12, -0.04, 0.06], lowerPlate: [-0.12, 0, 0.06],
      upperPlate: [0.12, 0.02, -0.06], scissors: [0, 0.06, 0.1], pitchLinks: [-0.1, 0.06, -0.08], rotor: [0, 0.16, 0],
    },
    animate(t) {
      const p = ((t % HELI_T) + HELI_T) % HELI_T, S = heliState(p), ph = S.ph;
      const dt = lastT === null ? 0 : Math.min(0.05, Math.max(0, t - lastT)); lastT = t;
      spin += dt * 2.4; rotorSpin.rotation.y = spin;
      const y = SW0 + 0.05 * S.coll;
      // tilt: rotate about X by tiltF (forward) — cyclic tilt direction
      const tx = S.tilt * 0.16, tz = S.tilt * 0.05;
      tiltG.position.y = y; tiltG.rotation.set(tx, 0, tz);
      upTilt.position.y = y; upTilt.rotation.set(tx, spin, tz, "YXZ");
      tiltG.updateMatrixWorld(true); upTilt.updateMatrixWorld(true);
      // servos: rod from servo top to lower plate lug
      servos.forEach((s) => {
        _p.set(Math.sin(s.a) * 0.136, -0.004, Math.cos(s.a) * 0.136); tiltG.localToWorld(_p); lw.worldToLocal(_p);
        const top = [s.x, GB_TOP + 0.112, s.z];
        setRod(s.piston, top, _p.toArray());
        s.eye.position.copy(_p);
      });
      // stationary scissors
      _p.set(0, -0.01, -0.13); tiltG.localToWorld(_p); lw.worldToLocal(_p);
      setRod(antiLow, [0, GB_TOP + 0.045, -0.15], [0, GB_TOP + 0.07, -0.2]);
      setRod(antiLow2, [0, GB_TOP + 0.07, -0.2], _p.toArray());
      // rotating scissors
      [scLo, scHi].forEach((q) => {
        const { u, l, knee, s } = q.userData;
        const A = new THREE.Vector3(s * 0.1, 0.56, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), spin);
        const B = new THREE.Vector3(s * 0.15, 0.47, 0.0).applyAxisAngle(new THREE.Vector3(0, 1, 0), spin);
        const C = new THREE.Vector3(s * 0.075, 0.03, 0); upTilt.localToWorld(C); sc.worldToLocal(C);
        setRod(u, A.toArray(), B.toArray()); setRod(l, B.toArray(), C.toArray());
        knee.position.copy(B); knee.rotation.y = spin;
      });
      // blades & pitch links
      blades.forEach((b, k) => {
        const psi = b.a + spin; // azimuth
        // pitch = collective + cyclic * cos(azimuth - phase)
        const cyc = S.cyc * 0.2 * Math.cos(psi - 0.3);
        const pitch = 0.05 + 0.28 * S.coll + cyc;
        b.feather.rotation.z = pitch;
        b.flap.rotation.x = -S.flap * 0.08 * Math.max(0, Math.cos(psi - 0.3)) - 0.02 * S.coll;
        b.feather.updateMatrixWorld(true);
        // horn tip
        const H = new THREE.Vector3(0.065, -0.012, 0.03); b.horn.localToWorld(H); pl.worldToLocal(H);
        const lk = links[k];
        const la = (k / 4) * TAU + Math.PI / 4 + 0.25;
        const Lp = new THREE.Vector3(Math.sin(la) * 0.132, 0.03, Math.cos(la) * 0.132); upTilt.localToWorld(Lp); pl.worldToLocal(Lp);
        setRod(lk.m, Lp.toArray(), H.toArray()); lk.e1.position.copy(Lp); lk.e2.position.copy(H);
      });
      fadeLb37(lb, ph); fitLabels37(lb, ph);
      hud.draw(p);
    },
  };
}

// ═════════════════════════════════════════════════════════════════════════
// 🚲 #136 船舶可變螺距螺旋槳與液壓調距轂 Marine Controllable-Pitch Propeller (CPP) & Hydraulic Hub Servo
// stern tube with stern-tube seals & thrust bearing, hollow forged steel propeller shaft, oil-distribution (OD) box with
// hydraulic ports, central push-pull actuating rod, cutaway bronze hub with hydraulic servo piston & sliding crosshead
// yoke, crank-pin rings & sliding blocks turning the blade carriers, 4 bolted skewed nickel-aluminium-bronze blades that
// pitch from Full Ahead through Zero Thrust (feather) to Full Astern while spinning. Shaft axis = X, propeller aft at +X.
// ═════════════════════════════════════════════════════════════════════════
export function buildControllablePitchPropeller() {
  const K = new Kit();
  const rootG = grp(K.root, -0.05, 0.02, 0);
  const hullMat = P(0x7f1d1d, { metalness: 0.3, roughness: 0.6 });
  const sternMat = P(0x6b7280, { metalness: 0.75, roughness: 0.45 });
  const sternDk = P(0x454d56, { metalness: 0.75, roughness: 0.5 });
  const shaftMat = P(0xb0b7bf, { metalness: 0.92, roughness: 0.3 });
  const shaftIn = P(0x6b7280, { metalness: 0.85, roughness: 0.4 });
  const odMat = P(0x1d4ed8, { metalness: 0.55, roughness: 0.45 });
  const odDk = P(0x1e3a8a, { metalness: 0.55, roughness: 0.5 });
  const hydMat = P(0xd97706, { metalness: 0.6, roughness: 0.4 });
  const bronze = P(0xb08d57, { metalness: 0.95, roughness: 0.32 });
  const bronzeDk = P(0x8a6a3c, { metalness: 0.9, roughness: 0.4 });
  const bladeMat = P(0xc6a15b, { metalness: 1, roughness: 0.24 });
  const rodMat = P(0xd1d5db, { metalness: 0.95, roughness: 0.22 });
  const pistonMat = P(0x94a3b8, { metalness: 0.9, roughness: 0.3 });
  const boltMat = P(0x6b5a3a, { metalness: 0.9, roughness: 0.4 });
  const oilMat = new THREE.MeshPhysicalMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.35, roughness: 0.2 });
  const CP = (id) => { const g = K.group(id); rootG.add(g); return g; };
  const C0 = Math.PI * 0.98, CL = Math.PI * 1.04; // cutaway open toward +Z
  const HUB_X = 0.36;

  // ── stern tube, seals & thrust bearing (part "sternTube") ──
  const st = CP("sternTube");
  {
    // hull plating around the stern tube (bossing)
    revX(K, "sternTube", st, [[-0.66, 0.13], [-0.6, 0.125], [-0.5, 0.1], [-0.44, 0.088]], hullMat, 0, 0, 0, 56, C0, CL);
    // stern tube casting with bearing bush
    shellX(K, "sternTube", st, 0.072, 0.26, sternMat, -0.5, 0, 0, C0, CL);
    shellX(K, "sternTube", st, 0.058, 0.24, sternDk, -0.5, 0, 0, C0, CL);
    // aft & forward stern tube seals
    [-0.365, -0.635].forEach((x) => { cylX(K, "sternTube", st, 0.08, 0.03, sternDk, x, 0, 0, 36); for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; bolt(K, "sternTube", st, rodMat, 0.004, 0.006, x + 0.016, Math.sin(a) * 0.07, Math.cos(a) * 0.07, "x"); } });
    // thrust block forward of the OD box: housing with thrust collar & pads
    bx(K, "sternTube", st, 0.12, 0.2, 0.22, sternMat, -0.86, -0.02, 0);
    bx(K, "sternTube", st, 0.16, 0.02, 0.26, sternDk, -0.86, -0.125, 0);
    const collar = own(K, "sternTube", new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.012, 10, 40), shaftMat), st); collar.rotation.y = Math.PI / 2; collar.position.x = -0.86;
    // stern frame / rudder horn hint behind propeller: none (keep clean)
  }

  // ── oil distribution box (part "odBox") ──
  const od = CP("odBox");
  {
    // split OD box housing around the shaft, cutaway
    shellX(K, "odBox", od, 0.1, 0.14, odMat, -0.72, 0, 0, C0, CL);
    [-0.79, -0.65].forEach((x) => ringX(K, "odBox", od, 0.05, 0.112, odDk, x, 0, 0, C0, CL));
    ringX(K, "odBox", od, 0.1, 0.112, odDk, -0.72, 0, 0, C0, CL);
    // hydraulic ports on top: ahead & astern oil inlets with pipes
    [-0.75, -0.69].forEach((x, i) => {
      cylY(K, "odBox", od, 0.012, 0.03, odDk, x, 0.11, 0, 12);
      rod(od, K, "odBox", [x, 0.125, 0], [x, 0.2, 0], 0.007, hydMat, 8);
      rod(od, K, "odBox", [x, 0.2, 0], [x + (i ? 0.12 : -0.12), 0.2, 0], 0.007, hydMat, 8);
    });
    // feedback linkage / pitch indicator on the side
    bx(K, "odBox", od, 0.04, 0.03, 0.03, odDk, -0.72, -0.115, 0);
    bx(K, "odBox", od, 0.2, 0.02, 0.16, sternDk, -0.72, -0.135, 0);
  }

  // ── hollow propeller shaft & actuating rod (part "shaft") ──
  const sh = CP("shaft");
  const spin = grp(sh, 0, 0, 0);
  {
    const hs = own(K, "shaft", new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.66, 40, 1, true, Math.PI * 0.98, Math.PI * 1.04), DS(shaftMat)), spin);
    hs.rotation.z = -Math.PI / 2; hs.position.x = -0.46;
    // solid forward part of shaft toward the gearbox
    cylX(K, "shaft", spin, 0.05, 0.2, shaftMat, -0.9, 0, 0, 36);
    // coupling flange
    cylX(K, "shaft", spin, 0.085, 0.022, shaftIn, -1.0, 0, 0, 36);
    for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; bolt(K, "shaft", spin, rodMat, 0.006, 0.01, -0.985, Math.sin(a) * 0.068, Math.cos(a) * 0.068, "x"); }
    // shaft liner at stern tube bearings
    cylX(K, "shaft", spin, 0.054, 0.05, bronzeDk, -0.37, 0, 0, 36);
  }
  const actRod = cylX(K, "shaft", spin, 0.018, 1.1, rodMat, -0.25, 0, 0, 20);

  // ── propeller hub (part "hub") ──
  const hb = CP("hub");
  const hubSpin = grp(hb, 0, 0, 0);
  {
    // hub barrel (cutaway) with rounded nose cap aft
    shellX(K, "hub", hb, 0.105, 0.26, bronze, HUB_X, 0, 0, C0, CL);
    ringX(K, "hub", hb, 0.05, 0.105, bronzeDk, HUB_X - 0.13, 0, 0, C0, CL);
    const nose = own(K, "hub", new THREE.Mesh(lathe([[0.105, 0], [0.1, 0.03], [0.085, 0.06], [0.06, 0.085], [0.03, 0.1], [0, 0.108]], 48), DS(bronze)), hubSpin);
    nose.rotation.z = -Math.PI / 2; nose.position.x = HUB_X + 0.13;
    // forward hub flange bolted to shaft flange
    cylX(K, "hub", hubSpin, 0.085, 0.024, bronzeDk, HUB_X - 0.145, 0, 0, 36);
    for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU; bolt(K, "hub", hubSpin, boltMat, 0.005, 0.008, HUB_X - 0.156, Math.sin(a) * 0.068, Math.cos(a) * 0.068, "-x"); }
    // blade carrier seats: 4 radial bores in the hub wall
    for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + Math.PI / 4; const s = own(K, "hub", new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.02, 32), bronzeDk), hubSpin); s.position.set(HUB_X, Math.sin(a) * 0.105, Math.cos(a) * 0.105); s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, Math.sin(a), Math.cos(a))); }
  }

  // ── hydraulic servo piston (part "servoPiston") ──
  const pv = CP("servoPiston");
  const pistSpin = grp(pv, 0, 0, 0);
  const piston = grp(pistSpin, 0, 0, 0);
  {
    // servo cylinder inside the hub: liner
    const lin = own(K, "servoPiston", new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.2, 40, 1, true, Math.PI * 0.98, Math.PI * 1.04), DS(bronzeDk)), pistSpin); lin.rotation.z = -Math.PI / 2; lin.position.x = HUB_X;
    // piston disc with seals, fixed to the actuating rod
    cylX(K, "servoPiston", piston, 0.078, 0.03, pistonMat, HUB_X - 0.02, 0, 0, 40);
    [-0.01, 0.01].forEach((dx) => { const s = own(K, "servoPiston", new THREE.Mesh(new THREE.TorusGeometry(0.077, 0.003, 8, 40), sternDk), piston); s.rotation.y = Math.PI / 2; s.position.x = HUB_X - 0.02 + dx; });
    cylX(K, "servoPiston", piston, 0.024, 0.08, rodMat, HUB_X - 0.02, 0, 0, 20);
    // oil chambers shown as translucent volumes (ahead side / astern side)
  }

  // ── sliding crosshead yoke (part "crosshead") ──
  const ch = CP("crosshead");
  const chSpin = grp(ch, 0, 0, 0);
  const cross = grp(chSpin, 0, 0, 0);
  {
    // crosshead block connected to piston rod, sliding on the hub axis
    cylX(K, "crosshead", cross, 0.04, 0.07, pistonMat, HUB_X + 0.06, 0, 0, 28);
    // 4 radial slots / guide shoes for the sliding blocks
    for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + Math.PI / 4; const arm = own(K, "crosshead", new THREE.Mesh(box(0.05, 0.05, 0.03), pistonMat), cross); arm.position.set(HUB_X + 0.06, Math.sin(a) * 0.045, Math.cos(a) * 0.045); arm.rotation.x = -a; }
  }

  // ── crank-pin rings & sliding blocks (part "crankPins") ──
  const cr = CP("crankPins");
  const crSpin = grp(cr, 0, 0, 0);
  const carriers = [];
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * TAU + Math.PI / 4;
    const cg = grp(crSpin, HUB_X + 0.06, 0, 0); cg.rotation.x = -a; // local +Y points radially outward
    // blade carrier disc (crank ring) seated in the hub bore
    const disc = own(K, "crankPins", new THREE.Mesh(cyl(0.056, 0.022, 32), bronzeDk), cg); disc.position.y = 0.092;
    // eccentric crank pin on the inner face of the carrier
    const pin = own(K, "crankPins", new THREE.Mesh(cyl(0.012, 0.03, 16), rodMat), cg); pin.position.set(0.03, 0.068, 0);
    // sliding block on the pin, riding in the crosshead slot
    const blk = own(K, "crankPins", new THREE.Mesh(box(0.03, 0.022, 0.034), pistonMat), cg); blk.position.set(0.03, 0.06, 0);
    carriers.push({ a, cg, pin, blk });
  }

  // ── blades (part "blades") ──
  const bl = CP("blades");
  const blSpin = grp(bl, 0, 0, 0);
  const bladeG = [];
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * TAU + Math.PI / 4;
    const bg = grp(blSpin, HUB_X + 0.06, 0, 0); bg.rotation.x = -a;
    const pitchG = grp(bg); // rotates about radial axis (Y) for pitch
    // blade root flange bolted to the carrier
    cylY(K, "blades", pitchG, 0.066, 0.018, bronze, 0, 0.118, 0, 32);
    for (let j = 0; j < 8; j++) { const q = (j / 8) * TAU; bolt(K, "blades", pitchG, boltMat, 0.005, 0.007, Math.sin(q) * 0.054, 0.127, Math.cos(q) * 0.054); }
    // blade palm fillet
    const palm = own(K, "blades", new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.058, 0.03, 28), bladeMat), pitchG); palm.position.y = 0.14;
    const secs = [];
    for (let i = 0; i <= 10; i++) {
      const s = i / 10;
      const ch_ = 0.13 + 0.09 * Math.sin(Math.PI * Math.min(1, s * 1.1)) - 0.05 * s * s;
      secs.push([0.15 + s * 0.33, ch_, 0.022 * (1 - 0.75 * s) + 0.003, 0.95 - 0.55 * s, 0.07 * s * s - 0.01, 0.03 * s * s]);
    }
    own(K, "blades", new THREE.Mesh(loftBlade(secs), DS(bladeMat)), pitchG);
    bladeG.push({ pitchG });
  }

  const lb = [
    mkLabel37(K.root, "1 · FULL AHEAD: BLADES AT AHEAD PITCH", "#38bdf8", -0.05, 0.56, 0.0, 0.2),
    mkLabel37(K.root, "2 · OD BOX SENDS OIL TO THE HUB SERVO", "#a3e635", -0.05, 0.56, 0.0, 0.2),
    mkLabel37(K.root, "3 · PISTON & CROSSHEAD SLIDE AFT", "#fb923c", -0.05, 0.56, 0.0, 0.2),
    mkLabel37(K.root, "4 · CRANK PINS TURN BLADES TO ZERO PITCH", "#f43f5e", -0.05, 0.56, 0.0, 0.2),
    mkLabel37(K.root, "5 · ASTERN PITCH: THRUST REVERSES", "#fbbf24", -0.05, 0.56, 0.0, 0.2),
    mkLabel37(K.root, "6 · BACK TO AHEAD WHILE THE SHAFT KEEPS TURNING", "#a855f7", -0.05, 0.56, 0.0, 0.2),
  ];
  const hud = makeCppHud();
  const CAMS = [
    [[0.1, 0.0, 0.0], 0.78, [0.55, 0.25, 0.8]],
    [[-0.45, 0.0, 0.0], 0.55, [0.4, 0.3, 0.86]],
    [[0.25, 0.0, 0.0], 0.6, [0.3, 0.35, 0.89]],
    [[0.35, 0.0, 0.0], 0.66, [0.75, 0.2, 0.63]],
    [[0.3, 0.0, 0.0], 0.72, [0.6, 0.25, 0.76]],
    [[0.05, 0.0, 0.0], 0.8, [-0.3, 0.3, 0.9]],
  ];
  const flow = { ahead: 0, astern: 0 };
  K.flow({ pts: [[0.2, 0.3, 0.1], [0.42, 0.32, 0.1], [0.66, 0.3, 0.1], [0.9, 0.26, 0.1]], c0: 0x38bdf8, n: 12, speed: 0.35, size: 0.014, parent: rootG, active: () => flow.ahead });
  K.flow({ pts: [[0.2, -0.3, 0.1], [0.42, -0.32, 0.1], [0.66, -0.3, 0.1], [0.9, -0.26, 0.1]], c0: 0x38bdf8, n: 12, speed: 0.35, size: 0.014, parent: rootG, active: () => flow.ahead });
  K.flow({ pts: [[0.9, 0.3, 0.1], [0.66, 0.3, 0.1], [0.42, 0.32, 0.1], [0.2, 0.3, 0.1]], c0: 0xfb923c, n: 12, speed: 0.35, size: 0.014, parent: rootG, active: () => flow.astern });
  let rot = 0, lastT = null;
  return {
    K, deskLift: 0.02, closeup: "hub", closeDir: [0.5, 0.3, 1.5], steps: CPP_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      sternTube: [-0.1, -0.08, 0], odBox: [-0.06, 0.1, 0], shaft: [-0.14, 0, 0], servoPiston: [0.02, -0.1, 0.08],
      crosshead: [0.06, -0.08, 0.1], crankPins: [0.08, 0.1, 0.06], hub: [0.16, 0, -0.1], blades: [0.2, 0.06, 0],
    },
    animate(t) {
      const p = ((t % CPP_T) + CPP_T) % CPP_T, S = cppState(p), ph = S.ph;
      const dt = lastT === null ? 0 : Math.min(0.05, Math.max(0, t - lastT)); lastT = t;
      rot += dt * 1.8 * S.rpm;
      spin.rotation.x = rot; hubSpin.rotation.x = rot; pistSpin.rotation.x = rot; chSpin.rotation.x = rot; crSpin.rotation.x = rot; blSpin.rotation.x = rot;
      const travel = -0.035 * S.pitch; // pitch +1 ahead → rod forward; −1 astern → rod aft
      piston.position.x = travel; cross.position.x = travel; actRod.position.x = -0.25 + travel;
      // crank pin converts axial travel into carrier rotation: angle = asin(travel / crank radius)
      const ang = Math.asin(Math.max(-0.9, Math.min(0.9, travel / 0.03))) * 0.8;
      carriers.forEach((c) => { c.cg.rotation.y = ang; });
      bladeG.forEach((b) => { b.pitchG.rotation.y = ang; });
      flow.ahead = S.pitch > 0.15 ? S.pitch : 0; flow.astern = S.pitch < -0.15 ? -S.pitch : 0;
      fadeLb37(lb, ph); fitLabels37(lb, ph);
      hud.draw(p);
    },
  };
}
