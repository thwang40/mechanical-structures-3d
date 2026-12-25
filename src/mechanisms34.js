import * as THREE from "three";
import { Kit, cyl, box, rbox, tube, lathe, helix, gear, extrude, sm, TAU } from "./mechanisms.js";
import {
  EVM_T, EVM_STEPS, evmState, CVT_T, CVT_STEPS, cvtState, DER_T, DER_STEPS, derState,
  makeEvmHud, makeCvtHud, makeDerHud,
} from "./medviz.js";

// ── v61: auto-sized, non-clipping step labels (same helper as mechanisms33.js v60) ──
const LABEL_CAM = { cam: null };
function mkLabel34(parent, text, color, x, y, z, w = 0.22) {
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
const fadeLb34 = (arr, ph) => arr.forEach((l, i) => {
  if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18;
  else l.material.opacity = 0;
});
const _lv = new THREE.Vector3(), _lr = new THREE.Vector3(), _lu = new THREE.Vector3();
function fitLabels34(arr, ph) {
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

// ═════════════════════════════════════════════════════════════════════════
// 🚲 #125 電動車永磁同步馬達與單速減速箱 EV Permanent Magnet Synchronous Motor & Single-Speed Reducer
// finned cast-aluminium water-cooled stator housing (front cutaway) with spiral coolant jacket, laminated
// silicon-steel stator core with slots, 3-phase copper hairpin windings with welded crowns & busbar ring,
// V-shaped interior permanent magnet (IPM) rotor on a splined shaft in ball bearings, resolver (rotor lobes +
// stator coils) at the rear end, 2-stage helical reduction (motor pinion → counter gear/pinion → differential
// ring gear) in a cast gearbox housing, open differential with spider pinions & side gears, two output half-shafts,
// top-mounted inverter with IGBT/SiC power modules on a finned heatsink, DC-link capacitors, orange HV cables.
// Shaft axes = X. Cutaway removes the front (+Z) part of the motor housing and gearbox cover.
// ═════════════════════════════════════════════════════════════════════════
export function buildEvPermanentMagnetMotor() {
  const K = new Kit();
  const rootG = grp(K.root, 0, -0.03, 0);
  const alu = P(0xb9c0c8, { metalness: 0.85, roughness: 0.42 });
  const aluDk = P(0x8d959e, { metalness: 0.85, roughness: 0.5 });
  const finMat = P(0xa9b1ba, { metalness: 0.85, roughness: 0.46 });
  const jacketMat = P(0x38bdf8, { metalness: 0.2, roughness: 0.3, transparent: true, opacity: 0.55 });
  const lam = P(0x6b7480, { metalness: 0.8, roughness: 0.5 });
  const lamDk = P(0x4b5563, { metalness: 0.8, roughness: 0.55 });
  const lamLine = P(0x3a414b, { metalness: 0.6, roughness: 0.6 });
  const copper = P(0xd27a45, { metalness: 1, roughness: 0.32 });
  const copperDk = P(0xa85a2c, { metalness: 1, roughness: 0.4 });
  const insul = P(0xe8dcc0, { roughness: 0.6 });
  const magN = P(0xdc2626, { metalness: 0.5, roughness: 0.4 });
  const magS = P(0x2563eb, { metalness: 0.5, roughness: 0.4 });
  const shaftMat = P(0xd1d5db, { metalness: 1, roughness: 0.22 });
  const brgMat = P(0x9ca3af, { metalness: 1, roughness: 0.28 });
  const ballMat = P(0xf3f4f6, { metalness: 1, roughness: 0.1 });
  const boltMat = P(0x3f4650, { metalness: 1, roughness: 0.4 });
  const gearMat = P(0xaeb6bf, { metalness: 1, roughness: 0.3 });
  const gearDk = P(0x7c858f, { metalness: 1, roughness: 0.36 });
  const resMat = P(0x1f2937, { roughness: 0.5 });
  const invMat = P(0x9aa3ad, { metalness: 0.8, roughness: 0.42 });
  const pcbMat = P(0x166534, { roughness: 0.55 });
  const modMat = P(0x111827, { roughness: 0.45 });
  const capMat = P(0x1e3a8a, { metalness: 0.3, roughness: 0.4 });
  const hvMat = P(0xf97316, { roughness: 0.5 });
  const hvDk = P(0xc2410c, { roughness: 0.55 });
  const mountMat = P(0x4b5563, { metalness: 0.7, roughness: 0.55 });
  const phaseGlow = [glowMat(0xf43f5e, 0), glowMat(0x22c55e, 0), glowMat(0x3b82f6, 0)];

  const MY = 0.05, MZ = -0.03;           // motor axis
  const R_OUT = 0.15, R_IN = 0.136;       // housing outer / inner
  const HX0 = -0.2, HX1 = 0.08;          // housing axial extent
  const CUT0 = -0.35, CUT1 = 1.75;       // removed front sector (phi from +Z toward +Y)
  const KEEP0 = CUT1, KEEPL = TAU - (CUT1 - CUT0);

  // ── housing: finned water-cooled stator housing, end bells, mounts (part "housing") ──
  const hg = K.group("housing"); rootG.add(hg);
  shellX(K, "housing", hg, R_OUT, HX1 - HX0, alu, (HX0 + HX1) / 2, MY, MZ, KEEP0, KEEPL);
  shellX(K, "housing", hg, R_IN, HX1 - HX0, aluDk, (HX0 + HX1) / 2, MY, MZ, KEEP0, KEEPL);
  ringX(K, "housing", hg, R_IN, R_OUT, alu, HX0, MY, MZ, KEEP0, KEEPL);
  ringX(K, "housing", hg, R_IN, R_OUT, alu, HX1, MY, MZ, KEEP0, KEEPL);
  // cut faces of the housing wall
  [CUT0, CUT1].forEach((phi) => {
    const f = bx(K, "housing", hg, HX1 - HX0, R_OUT - R_IN, 0.0015, aluDk, (HX0 + HX1) / 2, MY + Math.sin(phi) * (R_OUT + R_IN) / 2, MZ + Math.cos(phi) * (R_OUT + R_IN) / 2);
    f.rotation.x = phi;
  });
  // coolant jacket: spiral channel between outer wall and stator (visible in the cutaway)
  {
    const pts = [];
    for (let i = 0; i <= 160; i++) { const t = i / 160, phi = 2.0 + t * TAU * 3.2; pts.push([lerp(HX0 + 0.02, HX1 - 0.02, t), MY + Math.sin(phi) * (R_IN - 0.004), MZ + Math.cos(phi) * (R_IN - 0.004)]); }
    polyTube(K, "housing", hg, pts, 0.0035, jacketMat);
  }
  // coolant inlet / outlet ports on top
  [[HX0 + 0.04, 1], [HX1 - 0.04, 1]].forEach(([x]) => {
    cylY(K, "housing", hg, 0.011, 0.03, aluDk, x, MY + R_OUT + 0.012, MZ - 0.02, 20);
    cylY(K, "housing", hg, 0.014, 0.006, alu, x, MY + R_OUT + 0.028, MZ - 0.02, 20);
  });
  // longitudinal cooling fins on the outside (skip the cut sector and the top inverter pad)
  for (let i = 0; i < 30; i++) {
    const phi = (i / 30) * TAU;
    if (phi > CUT0 + TAU && phi < CUT1 + TAU) continue;
    if (phi > CUT0 && phi < CUT1) continue;
    if (Math.abs(phi - Math.PI / 2) < 0.42) continue;
    const fg = grp(hg, 0, MY, MZ); fg.rotation.x = phi;
    bx(K, "housing", fg, (HX1 - HX0) - 0.03, 0.016, 0.0035, finMat, (HX0 + HX1) / 2, R_OUT + 0.008, 0);
  }
  // end bells with bearing seats
  const bellRear = ringX(K, "housing", hg, 0.03, R_OUT + 0.004, alu, HX0 - 0.006, MY, MZ);
  cylX(K, "housing", hg, R_OUT + 0.004, 0.012, alu, HX0 - 0.006, MY, MZ, 64);
  ringX(K, "housing", hg, 0.03, R_OUT + 0.004, alu, HX0 - 0.012, MY, MZ);
  cylX(K, "housing", hg, 0.034, 0.02, aluDk, HX0 - 0.014, MY, MZ, 36);   // rear bearing boss
  for (let i = 0; i < 10; i++) { const phi = (i / 10) * TAU + 0.2; bolt(K, "housing", hg, boltMat, 0.0045, 0.005, HX0 - 0.013, MY + Math.sin(phi) * (R_OUT - 0.008), MZ + Math.cos(phi) * (R_OUT - 0.008), "-x"); }
  // front end bell is the gearbox wall: ring flange between motor and gearbox
  ringX(K, "housing", hg, 0.034, R_OUT + 0.004, alu, HX1 + 0.006, MY, MZ);
  cylX(K, "housing", hg, R_OUT + 0.004, 0.012, alu, HX1 + 0.006, MY, MZ, 64);
  for (let i = 0; i < 10; i++) { const phi = (i / 10) * TAU + 0.2; bolt(K, "housing", hg, boltMat, 0.0045, 0.005, HX1 + 0.013, MY + Math.sin(phi) * (R_OUT - 0.008), MZ + Math.cos(phi) * (R_OUT - 0.008), "x"); }
  // mounting feet / brackets bolted to the subframe
  [[-0.12, -1], [0.02, -1]].forEach(([x]) => {
    bx(K, "housing", hg, 0.05, 0.05, 0.05, mountMat, x, MY - R_OUT - 0.02, MZ);
    bx(K, "housing", hg, 0.07, 0.012, 0.08, mountMat, x, MY - R_OUT - 0.048, MZ);
    cylY(K, "housing", hg, 0.012, 0.014, P(0x1f2937, { roughness: 0.8 }), x, MY - R_OUT - 0.036, MZ, 20); // rubber bush
    bolt(K, "housing", hg, boltMat, 0.006, 0.006, x, MY - R_OUT - 0.042, MZ, "-y");
  });
  bx(K, "housing", hg, 0.62, 0.012, 0.3, P(0x374151, { metalness: 0.6, roughness: 0.6 }), 0.04, MY - R_OUT - 0.06, 0.0); // subframe rail plate
  // terminal box on the top side where phase leads leave the stator
  bx(K, "housing", hg, 0.07, 0.03, 0.05, aluDk, -0.06, MY + R_OUT + 0.012, MZ + 0.07);

  // ── stator: laminated core with teeth & slots, hairpin windings, busbar ring (part "stator") ──
  const stg = K.group("stator"); rootG.add(stg);
  const SX0 = -0.15, SX1 = 0.03, SL = SX1 - SX0, SC = (SX0 + SX1) / 2;
  const R_SO = 0.128, R_SLOT = 0.104, R_BORE = 0.0835;
  shellX(K, "stator", stg, R_SO, SL, lam, SC, MY, MZ);
  ringX(K, "stator", stg, R_BORE, R_SO, lam, SX0, MY, MZ);
  ringX(K, "stator", stg, R_BORE, R_SO, lam, SX1, MY, MZ);
  // lamination lines on the outer surface and end face
  for (let i = 1; i < 24; i++) { const x = SX0 + (SL * i) / 24; const t = own(K, "stator", new THREE.Mesh(new THREE.TorusGeometry(R_SO + 0.0003, 0.0004, 4, 80), lamLine), stg); t.rotation.y = Math.PI / 2; t.position.set(x, MY, MZ); }
  for (let i = 0; i < 6; i++) { const rr = R_BORE + 0.006 + i * 0.006; if (rr < R_SO - 0.002) { const t = own(K, "stator", new THREE.Mesh(new THREE.TorusGeometry(rr, 0.00035, 4, 80), lamLine), stg); t.rotation.y = Math.PI / 2; t.position.set(SX1 + 0.0004, MY, MZ); } }
  // 36 teeth pointing inward, leaving slots between them
  const NS = 36;
  for (let i = 0; i < NS; i++) {
    const phi = (i / NS) * TAU;
    const tg = grp(stg, 0, MY, MZ); tg.rotation.x = phi;
    bx(K, "stator", tg, SL, R_SLOT - R_BORE, 0.0042, lam, SC, (R_SLOT + R_BORE) / 2, 0);
    bx(K, "stator", tg, SL, 0.003, 0.0085, lamDk, SC, R_BORE + 0.0015, 0); // tooth tip shoe
    // slot liner insulation
    bx(K, "stator", tg, SL + 0.002, R_SLOT - R_BORE - 0.004, 0.0008, insul, SC, (R_SLOT + R_BORE) / 2 + 0.001, 0.0056);
  }
  // hairpin windings: rectangular copper bars in each slot (4 layers), welded crowns at the rear, hairpin bends at the front
  const phaseOf = (i) => Math.floor(((i % NS) / NS) * 6) % 3; // phase belts U V W U V W
  const slotPhi = (i) => ((i + 0.5) / NS) * TAU;
  const slotR = (layer) => R_BORE + 0.006 + layer * 0.0046;
  for (let i = 0; i < NS; i++) {
    const phi = slotPhi(i);
    for (let layer = 0; layer < 4; layer++) {
      const rr = slotR(layer);
      const bg = grp(stg, 0, MY, MZ); bg.rotation.x = phi;
      const bar = bx(K, "stator", bg, SL + 0.03, 0.0036, 0.0048, copper, SC, rr, 0);
      void bar;
    }
    // phase highlight glow on the outermost bar
    const gg = grp(stg, 0, MY, MZ); gg.rotation.x = phi;
    const gl = own(K, "stator", new THREE.Mesh(box(SL + 0.032, 0.0044, 0.0056), phaseGlow[phaseOf(i)]), gg); gl.position.set(SC, slotR(3) + 0.0002, 0);
  }
  // front end (+X): hairpin bends — each bend joins a bar in slot i to a bar in slot i+5
  for (let i = 0; i < NS; i++) {
    for (let layer = 0; layer < 4; layer += 2) {
      const p1 = slotPhi(i), p2 = slotPhi(i + 5), rr = slotR(layer) + 0.002;
      const pts = [];
      for (let k = 0; k <= 10; k++) { const t = k / 10; const ph = lerp(p1, p2, t); const xx = SX1 + 0.015 + Math.sin(t * Math.PI) * 0.022; pts.push([xx, MY + Math.sin(ph) * rr, MZ + Math.cos(ph) * rr]); }
      polyTube(K, "stator", stg, pts, 0.0019, copper, false, 6);
    }
  }
  // rear end (−X): welded crowns of the hairpin legs, staggered
  for (let i = 0; i < NS; i++) {
    const phi = slotPhi(i);
    for (let layer = 0; layer < 4; layer++) {
      const rr = slotR(layer);
      const wg = grp(stg, 0, MY, MZ); wg.rotation.x = phi;
      bx(K, "stator", wg, 0.012 + layer * 0.004, 0.004, 0.0052, layer % 2 ? copperDk : copper, SX0 - 0.018 - layer * 0.002, rr, 0);
    }
  }
  // busbar ring assembly at the rear: three copper phase rings + neutral, with tabs to the windings and to the terminal box
  const busR = [0.112, 0.104, 0.096];
  busR.forEach((rr, k) => {
    const t = own(K, "stator", new THREE.Mesh(new THREE.TorusGeometry(rr, 0.0028, 6, 80), k === 1 ? copperDk : copper), stg);
    t.rotation.y = Math.PI / 2; t.position.set(SX0 - 0.04 - k * 0.006, MY, MZ);
    for (let j = k; j < NS; j += 3) { const phi = slotPhi(j); rod(stg, K, "stator", [SX0 - 0.03, MY + Math.sin(phi) * slotR(3), MZ + Math.cos(phi) * slotR(3)], [SX0 - 0.04 - k * 0.006, MY + Math.sin(phi) * rr, MZ + Math.cos(phi) * rr], 0.0016, copper, 6); }
    // lead up to the terminal box
    rod(stg, K, "stator", [SX0 - 0.04 - k * 0.006, MY + rr, MZ], [-0.075 + k * 0.015, MY + R_OUT + 0.0, MZ + 0.06], 0.0028, hvMat, 8);
  });

  // ── rotor: IPM laminated rotor with V-shaped magnet pairs (part "rotor") ──
  const rg = K.group("rotor"); rootG.add(rg);
  const rotorSpin = grp(rg, 0, MY, MZ);
  const RX0 = SX0 + 0.004, RX1 = SX1 - 0.004, RL = RX1 - RX0, RC = (RX0 + RX1) / 2;
  const R_ROT = 0.0815;
  cylX(K, "rotor", rotorSpin, R_ROT, RL, lam, RC, 0, 0, 64);
  ringX(K, "rotor", rotorSpin, 0.02, R_ROT, lamDk, RX1 + 0.0005, 0, 0);
  ringX(K, "rotor", rotorSpin, 0.02, R_ROT, lamDk, RX0 - 0.0005, 0, 0);
  for (let i = 1; i < 16; i++) { const x = RX0 + (RL * i) / 16; const t = own(K, "rotor", new THREE.Mesh(new THREE.TorusGeometry(R_ROT + 0.0003, 0.00035, 4, 72), lamLine), rotorSpin); t.rotation.y = Math.PI / 2; t.position.x = x; }
  // 8 poles, each a V of two magnet pockets; magnets drawn as boxes embedded and visible on the end face & through a small window
  const NPOLE = 8;
  for (let p = 0; p < NPOLE; p++) {
    const phi = (p / NPOLE) * TAU;
    const pg = grp(rotorSpin); pg.rotation.x = phi;
    [-1, 1].forEach((s) => {
      const mg = grp(pg, RC, 0.058, 0); mg.rotation.x = s * 0.55;
      bx(K, "rotor", mg, RL + 0.001, 0.0055, 0.024, p % 2 ? magS : magN, 0, 0, s * 0.013);
      // flux barrier at V tip
      bx(K, "rotor", mg, RL + 0.0012, 0.004, 0.006, P(0x0f172a, { roughness: 0.7 }), 0, 0, s * 0.028);
    });
    // rivet through the lamination stack
    cylX(K, "rotor", rotorSpin, 0.0025, RL + 0.003, shaftMat, RC, Math.sin(phi + 0.39) * 0.036, Math.cos(phi + 0.39) * 0.036, 8);
  }
  // end plates clamping the rotor stack
  cylX(K, "rotor", rotorSpin, 0.05, 0.006, gearDk, RX1 + 0.004, 0, 0, 48);
  cylX(K, "rotor", rotorSpin, 0.05, 0.006, gearDk, RX0 - 0.004, 0, 0, 48);

  // ── shaft & bearings (part "shaft") ──
  const shg = K.group("shaft"); rootG.add(shg);
  const shaftSpin = grp(shg, 0, MY, MZ);
  cylX(K, "shaft", shaftSpin, 0.019, 0.5, shaftMat, -0.03, 0, 0, 32);        // main shaft from resolver end to pinion
  // splines under the rotor and at the pinion seat
  for (let i = 0; i < 16; i++) { const phi = (i / 16) * TAU; const sg = grp(shaftSpin); sg.rotation.x = phi; bx(K, "shaft", sg, 0.2, 0.003, 0.0022, shaftMat, RC, 0.02, 0); }
  cylX(K, "shaft", shaftSpin, 0.024, 0.012, shaftMat, RX0 - 0.014, 0, 0, 32); // shoulder
  cylX(K, "shaft", shaftSpin, 0.024, 0.012, shaftMat, RX1 + 0.014, 0, 0, 32);
  bearingX(K, "shaft", shg, 0.019, 0.031, 0.014, HX0 - 0.014, MY, MZ, brgMat, ballMat);
  bearingX(K, "shaft", shg, 0.019, 0.031, 0.014, HX1 + 0.006, MY, MZ, brgMat, ballMat);
  // shaft extends into gearbox to the pinion
  cylX(K, "shaft", shaftSpin, 0.016, 0.06, shaftMat, 0.19, 0, 0, 28);

  // ── resolver position sensor at the rear end (part "resolver") ──
  const rsg = K.group("resolver"); rootG.add(rsg);
  const resSpin = grp(rsg, 0, MY, MZ);
  // resolver rotor: lobed (saliency) lamination keyed to the shaft
  {
    const s = new THREE.Shape();
    for (let i = 0; i <= 120; i++) { const a = (i / 120) * TAU; const rr = 0.03 + 0.004 * Math.cos(4 * a); const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? s.lineTo(x, y) : s.moveTo(x, y); }
    const h = new THREE.Path(); h.absarc(0, 0, 0.019, 0, TAU, true); s.holes.push(h);
    const m = own(K, "resolver", new THREE.Mesh(extrude(s, 0.012, 0.0005), lam), resSpin); m.rotation.y = Math.PI / 2; m.position.x = HX0 - 0.045;
  }
  // resolver stator: ring with 12 wound poles fixed to the rear end bell
  ringX(K, "resolver", rsg, 0.037, 0.05, lam, HX0 - 0.045, MY, MZ);
  shellX(K, "resolver", rsg, 0.05, 0.014, lamDk, HX0 - 0.045, MY, MZ);
  for (let i = 0; i < 12; i++) {
    const phi = (i / 12) * TAU;
    const tg = grp(rsg, 0, MY, MZ); tg.rotation.x = phi;
    bx(K, "resolver", tg, 0.012, 0.006, 0.004, lam, HX0 - 0.045, 0.04, 0);
    const coil = own(K, "resolver", new THREE.Mesh(new THREE.TorusGeometry(0.0042, 0.0016, 6, 14), copper), tg); coil.rotation.x = Math.PI / 2; coil.position.set(HX0 - 0.045, 0.0405, 0); tg.add(coil);
  }
  // resolver cover & signal connector with cable
  ringX(K, "resolver", rsg, 0.02, 0.056, resMat, HX0 - 0.056, MY, MZ);
  shellX(K, "resolver", rsg, 0.056, 0.03, resMat, HX0 - 0.042, MY, MZ);
  bx(K, "resolver", rsg, 0.018, 0.016, 0.014, resMat, HX0 - 0.042, MY - 0.058, MZ - 0.02);
  polyTube(K, "resolver", rsg, [[HX0 - 0.042, MY - 0.066, MZ - 0.02], [HX0 - 0.06, MY - 0.1, MZ - 0.05], [-0.16, MY + 0.1, MZ - 0.12], [-0.1, MY + R_OUT + 0.1, MZ - 0.06]], 0.0025, P(0x374151, { roughness: 0.6 }));

  // ── gearbox: 2-stage helical reduction (part "gearbox") ──
  const gbg = K.group("gearbox"); rootG.add(gbg);
  const GX0 = HX1 + 0.012, GX1 = 0.27;
  const CY = -0.085, CZ = -0.03;      // countershaft axis
  const DY = -0.02, DZ = 0.115;       // differential axis
  // gearbox housing: cast shell around the gear cluster, front cutaway
  {
    const s = new THREE.Shape();
    const pts = [];
    // outline enclosing motor axis, countershaft and differential
    const outline = [[MY + 0.0, MZ - 0.17], [MY + 0.17, MZ - 0.02], [MY + 0.12, MZ + 0.12], [DY + 0.13, DZ + 0.1], [DY - 0.02, DZ + 0.15], [CY - 0.12, CZ + 0.08], [CY - 0.13, CZ - 0.08], [MY - 0.1, MZ - 0.17]];
    outline.forEach(([y, z], i) => (i ? s.lineTo(z, y) : s.moveTo(z, y)));
    s.closePath();
    const wall = own(K, "gearbox", new THREE.Mesh(extrude(s, 0.008, 0.001), alu), gbg); wall.rotation.y = Math.PI / 2; wall.position.x = GX0 + 0.004;
    // outer side wall of the cover at GX1, with bearing bosses (kept, cover is cut away on front only partly)
    const cov = own(K, "gearbox", new THREE.Mesh(extrude(s, 0.008, 0.001), alu), gbg); cov.rotation.y = Math.PI / 2; cov.position.x = GX1 - 0.004;
  }
  // perimeter wall: extruded outline ring between the two walls, cutaway front
  {
    const outer = [[MZ - 0.17, MY], [MZ - 0.02, MY + 0.17], [MZ + 0.12, MY + 0.12], [DZ + 0.1, DY + 0.13], [DZ + 0.15, DY - 0.02], [CZ + 0.08, CY - 0.12], [CZ - 0.08, CY - 0.13], [MZ - 0.17, MY - 0.1]];
    for (let i = 0; i < outer.length; i++) {
      const [z1, y1] = outer[i], [z2, y2] = outer[(i + 1) % outer.length];
      const zc = (z1 + z2) / 2, yc = (y1 + y2) / 2;
      if (zc > 0.06 && yc > -0.1 && i >= 2 && i <= 4) continue; // front opening (cutaway)
      const len = Math.hypot(z2 - z1, y2 - y1);
      const w = bx(K, "gearbox", gbg, GX1 - GX0 - 0.016, 0.008, len, aluDk, (GX0 + GX1) / 2, yc, zc);
      w.rotation.x = Math.atan2(y2 - y1, z2 - z1);
    }
  }
  // motor pinion (stage 1 input) on the motor shaft
  const pin1 = grp(gbg, 0, MY, MZ);
  const pin1Spin = grp(pin1);
  gearX(K, "gearbox", pin1Spin, 17, 0.0052, 0.026, gearMat, 0.15, 0, 0, 0.016, 0.35);
  // countershaft with large driven gear (stage 1) and small pinion (stage 2)
  const csh = grp(gbg, 0, CY, CZ);
  const cshSpin = grp(csh);
  cylX(K, "gearbox", cshSpin, 0.014, GX1 - GX0 - 0.01, shaftMat, (GX0 + GX1) / 2, 0, 0, 24);
  const d1 = Math.hypot(MY - CY, MZ - CZ);           // 0.135
  const zc1 = Math.round((2 * d1) / 0.0052) - 17;    // teeth of counter gear
  gearX(K, "gearbox", cshSpin, zc1, 0.0052, 0.026, gearDk, 0.15, 0, 0, 0.014, -0.35);
  const d2 = Math.hypot(DY - CY, DZ - CZ);
  const zr = 61, zp2 = 17;
  const m2 = (2 * d2) / (zr + zp2);
  gearX(K, "gearbox", cshSpin, zp2, m2, 0.03, gearMat, 0.215, 0, 0, 0.014, 0.3);
  bearingX(K, "gearbox", gbg, 0.014, 0.026, 0.012, GX0 + 0.012, CY, CZ, brgMat, ballMat);
  bearingX(K, "gearbox", gbg, 0.014, 0.026, 0.012, GX1 - 0.012, CY, CZ, brgMat, ballMat);
  cylX(K, "gearbox", gbg, 0.03, 0.012, alu, GX1 - 0.006, CY, CZ, 32);
  cylX(K, "gearbox", gbg, 0.03, 0.012, alu, GX0 + 0.006, CY, CZ, 32);
  // oil drain plug & filler on the housing
  bolt(K, "gearbox", gbg, boltMat, 0.007, 0.006, 0.19, CY - 0.125, CZ - 0.02, "-y");

  // ── differential & half-shafts (part "differential") ──
  const dfg = K.group("differential"); rootG.add(dfg);
  const diffSpin = grp(dfg, 0, DY, DZ);
  gearX(K, "differential", diffSpin, zr, m2, 0.028, gearDk, 0.215, 0, 0, 0.05, -0.3);
  // differential cage (carrier) bolted to the ring gear
  shellX(K, "differential", diffSpin, 0.058, 0.07, gearMat, 0.17, 0, 0, 2.2, TAU - 1.9);
  ringX(K, "differential", diffSpin, 0.03, 0.058, gearMat, 0.135, 0, 0, 2.2, TAU - 1.9);
  ringX(K, "differential", diffSpin, 0.03, 0.058, gearMat, 0.205, 0, 0);
  for (let i = 0; i < 8; i++) { const phi = (i / 8) * TAU; bolt(K, "differential", diffSpin, boltMat, 0.004, 0.004, 0.2, Math.sin(phi) * 0.062, Math.cos(phi) * 0.062, "x"); }
  // spider pinions on the cross pin, side gears
  const spiderSpin = grp(diffSpin);
  cylZ(K, "differential", spiderSpin, 0.005, 0.1, shaftMat, 0.17, 0, 0, 12);
  [-1, 1].forEach((s) => {
    const b = bevelGear(K, "differential", spiderSpin, 10, 0.024, 0.012, 0.014, gearMat, gearDk);
    b.rotation.x = s > 0 ? Math.PI / 2 : -Math.PI / 2;
    b.position.set(0.17, 0, s * 0.034);
  });
  const sideL = grp(diffSpin), sideR = grp(diffSpin);
  [-1, 1].forEach((s) => {
    const sg = s < 0 ? sideL : sideR;
    const b = bevelGear(K, "differential", sg, 14, 0.036, 0.024, 0.014, gearDk, gearMat);
    b.rotation.z = s < 0 ? Math.PI / 2 : -Math.PI / 2;
    b.position.set(0.17 + s * 0.03, 0, 0);
  });
  bearingX(K, "differential", dfg, 0.03, 0.046, 0.012, 0.125, DY, DZ, brgMat, ballMat);
  bearingX(K, "differential", dfg, 0.03, 0.046, 0.012, 0.245, DY, DZ, brgMat, ballMat);
  // half shafts: left passes back through the hollow... here both exit sideways along X through the housings
  const halfL = grp(dfg, 0, DY, DZ), halfR = grp(dfg, 0, DY, DZ);
  cylX(K, "differential", halfL, 0.013, 0.36, shaftMat, -0.04, 0, 0, 24);
  cylX(K, "differential", halfR, 0.013, 0.12, shaftMat, 0.29, 0, 0, 24);
  // CV joint cups at the ends
  cylX(K, "differential", halfL, 0.03, 0.04, gearDk, -0.235, 0, 0, 32);
  cylX(K, "differential", halfR, 0.03, 0.04, gearDk, 0.365, 0, 0, 32);
  for (let i = 0; i < 6; i++) { const phi = (i / 6) * TAU; [-0.235, 0.365].forEach((x) => { const b = own(K, "differential", new THREE.Mesh(new THREE.SphereGeometry(0.006, 10, 8), shaftMat), x < 0 ? halfL : halfR); b.position.set(x, Math.sin(phi) * 0.022, Math.cos(phi) * 0.022); }); }
  // rubber boots
  [-0.2, 0.33].forEach((x) => { for (let k = 0; k < 4; k++) { const t = own(K, "differential", new THREE.Mesh(new THREE.TorusGeometry(0.02 - k * 0.0015, 0.003, 6, 24), P(0x15181d, { roughness: 0.85 })), x < 0 ? halfL : halfR); t.rotation.y = Math.PI / 2; t.position.x = x + (x < 0 ? k : -k) * 0.007; } });
  // output seals in the housing walls
  ringX(K, "differential", dfg, 0.013, 0.024, P(0x15181d, { roughness: 0.85 }), GX0 + 0.002, DY, DZ);
  ringX(K, "differential", dfg, 0.013, 0.024, P(0x15181d, { roughness: 0.85 }), GX1 - 0.002, DY, DZ);

  // ── inverter on top (part "inverter") ──
  const ivg = K.group("inverter"); rootG.add(ivg);
  const IVY = MY + R_OUT + 0.03, IVX = -0.06;
  bx(K, "inverter", ivg, 0.24, 0.012, 0.17, invMat, IVX, IVY, MZ);                 // base plate / heatsink
  for (let i = 0; i < 14; i++) bx(K, "inverter", ivg, 0.23, 0.018, 0.0025, finMat, IVX, IVY - 0.014, MZ - 0.078 + i * 0.012); // heatsink fins down toward housing
  // support pads connecting heatsink to housing
  [[-0.16], [0.04]].forEach(([x]) => bx(K, "inverter", ivg, 0.03, 0.03, 0.12, aluDk, x, MY + R_OUT + 0.012, MZ));
  bx(K, "inverter", ivg, 0.22, 0.004, 0.15, pcbMat, IVX, IVY + 0.008, MZ);          // gate-driver board? lower layer
  // six IGBT/SiC power modules in three half-bridge pairs
  for (let i = 0; i < 6; i++) {
    const x = IVX - 0.085 + (i % 3) * 0.06, z = MZ - 0.035 + Math.floor(i / 3) * 0.07;
    bx(K, "inverter", ivg, 0.048, 0.012, 0.056, modMat, x, IVY + 0.016, z);
    for (let k = 0; k < 3; k++) bx(K, "inverter", ivg, 0.004, 0.012, 0.003, copper, x - 0.014 + k * 0.014, IVY + 0.028, z + 0.024);
  }
  // DC-link capacitors
  for (let i = 0; i < 3; i++) cylY(K, "inverter", ivg, 0.017, 0.04, capMat, IVX + 0.085, IVY + 0.03, MZ - 0.05 + i * 0.05, 24);
  // cover (semi-transparent so modules are visible)
  {
    const cm = P(0xc3c9d0, { metalness: 0.7, roughness: 0.4, transparent: true, opacity: 0.28, depthWrite: false });
    bx(K, "inverter", ivg, 0.24, 0.004, 0.17, cm, IVX, IVY + 0.062, MZ);
    bx(K, "inverter", ivg, 0.24, 0.05, 0.004, cm, IVX, IVY + 0.036, MZ + 0.085);
    bx(K, "inverter", ivg, 0.24, 0.05, 0.004, cm, IVX, IVY + 0.036, MZ - 0.085);
    bx(K, "inverter", ivg, 0.004, 0.05, 0.17, cm, IVX - 0.12, IVY + 0.036, MZ);
    bx(K, "inverter", ivg, 0.004, 0.05, 0.17, cm, IVX + 0.12, IVY + 0.036, MZ);
  }
  [[-0.17, -0.105], [0.05, -0.105], [-0.17, 0.045], [0.05, 0.045]].forEach(([x, z]) => bolt(K, "inverter", ivg, boltMat, 0.004, 0.004, x, IVY + 0.064, MZ + z - MZ + 0, "y"));
  // orange HV cables: DC input from battery (two) and 3-phase output down to the terminal box
  [[-0.03], [0.0]].forEach(([dz], k) => {
    cylX(K, "inverter", ivg, 0.009, 0.03, hvDk, IVX - 0.135, IVY + 0.03, MZ - 0.03 + k * 0.05, 16);
    polyTube(K, "inverter", ivg, [[IVX - 0.15, IVY + 0.03, MZ - 0.03 + k * 0.05], [IVX - 0.22, IVY + 0.02, MZ - 0.04 + k * 0.06], [IVX - 0.27, IVY - 0.06, MZ - 0.06 + k * 0.08]], 0.007, hvMat);
  });
  for (let k = 0; k < 3; k++) {
    cylY(K, "inverter", ivg, 0.007, 0.02, hvDk, -0.085 + k * 0.02, IVY - 0.005, MZ + 0.095, 14);
    polyTube(K, "inverter", ivg, [[-0.085 + k * 0.02, IVY - 0.012, MZ + 0.095], [-0.08 + k * 0.02, MY + R_OUT + 0.05, MZ + 0.1], [-0.075 + k * 0.015, MY + R_OUT + 0.026, MZ + 0.07]], 0.0055, hvMat);
  }

  // rotating magnetic field indicator: translucent arrow ring inside the air gap
  const fieldG = grp(rootG, 0, MY, MZ);
  const fieldArrows = [];
  for (let i = 0; i < 8; i++) {
    const phi = (i / 8) * TAU;
    const a = own(K, "rotor", new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.018, 10), glowMat(i % 2 ? 0x60a5fa : 0xf87171, 0.0)), fieldG);
    a.position.set(SX1 + 0.012, Math.sin(phi) * 0.0825, Math.cos(phi) * 0.0825);
    a.rotation.x = phi + (i % 2 ? Math.PI : 0);
    fieldArrows.push(a);
  }

  const lb = [
    mkLabel34(K.root, "1 · INVERTER MAKES 3-PHASE AC", "#38bdf8", -0.02, 0.5, 0.0, 0.2),
    mkLabel34(K.root, "2 · STATOR MAKES A ROTATING MAGNETIC FIELD", "#a3e635", -0.02, 0.5, 0.0, 0.2),
    mkLabel34(K.root, "3 · IPM ROTOR LOCKS ON & SPINS IN SYNC", "#fb923c", -0.02, 0.5, 0.0, 0.2),
    mkLabel34(K.root, "4 · RESOLVER REPORTS ROTOR ANGLE", "#f43f5e", -0.02, 0.5, 0.0, 0.2),
    mkLabel34(K.root, "5 · 2-STAGE HELICAL GEARS REDUCE SPEED", "#fbbf24", -0.02, 0.5, 0.0, 0.2),
    mkLabel34(K.root, "6 · DIFFERENTIAL DRIVES BOTH HALF-SHAFTS", "#a855f7", -0.02, 0.5, 0.0, 0.2),
  ];
  const hud = makeEvmHud();
  const CAMS = [
    [[-0.06, 0.16, 0.0], 0.5, [0.45, 0.3, 0.84]],
    [[-0.06, 0.05, -0.02], 0.42, [0.35, 0.2, 0.9]],
    [[-0.06, 0.05, -0.02], 0.4, [0.55, 0.2, 0.8]],
    [[-0.2, 0.04, -0.03], 0.36, [-0.7, 0.2, 0.68]],
    [[0.17, -0.02, 0.02], 0.42, [0.5, 0.25, 0.83]],
    [[0.1, -0.02, 0.08], 0.52, [0.45, 0.25, 0.86]],
  ];
  let prevT = null, ang = 0, sideAng = 0;
  const ratio1 = zc1 / 17, ratio2 = zr / zp2;
  return {
    K, deskLift: 0.08, closeup: "stator", closeDir: [0.6, 0.3, 1.6], steps: EVM_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      housing: [0, 0, -0.1], stator: [-0.02, 0.08, 0.02], rotor: [0.0, 0.0, 0.12], shaft: [-0.12, 0, 0],
      resolver: [-0.12, 0.02, 0], gearbox: [0.04, -0.08, -0.04], differential: [0.1, -0.02, 0.1], inverter: [0, 0.12, 0],
    },
    animate(t) {
      const p = ((t % EVM_T) + EVM_T) % EVM_T, S = evmState(p), ph = S.ph;
      const dt = prevT == null ? 0 : Math.min(0.1, Math.max(-0.1, t - prevT)); prevT = t;
      ang += dt * 6.0 * S.speed * (S.regen ? -1 : 1);
      rotorSpin.rotation.x = ang; shaftSpin.rotation.x = ang; pin1Spin.rotation.x = ang; resSpin.rotation.x = ang;
      cshSpin.rotation.x = -ang / ratio1;
      const da = ang / (ratio1 * ratio2);
      diffSpin.rotation.x = da;
      sideL.rotation.x = da + S.diff * 0.8; sideR.rotation.x = da - S.diff * 0.8;
      halfL.rotation.x = da + S.diff * 0.8; halfR.rotation.x = da - S.diff * 0.8;
      spiderSpin.rotation.x = da;
      sideAng = S.diff;
      fieldG.rotation.x = ang;
      fieldArrows.forEach((a) => { a.material.opacity = 0.75 * S.field; });
      phaseGlow.forEach((m, k) => { m.opacity = S.field * (0.25 + 0.6 * Math.max(0, Math.sin(ang * 2 - (k * TAU) / 3))); });
      fadeLb34(lb, ph); fitLabels34(lb, ph);
      hud.draw(p);
    },
  };
}


// ═════════════════════════════════════════════════════════════════════════
// 🚲 #126 速克達 CVT 無段變速系統 Scooter Continuously Variable Transmission
// cast-aluminium CVT crankcase with the cover removed (cutaway), crankshaft, front variator: fixed drive face with
// cooling fins, movable drive face, ramp plate with 6 radial tracks holding centrifugal roller weights, boss sleeve;
// reinforced rubber V-belt running between the front and rear sheaves; rear torque driver: fixed & movable driven
// sheaves, helical torque-cam slots with guide pins, large contrast spring; 3-shoe centrifugal clutch with return
// springs inside a ventilated steel clutch bell; final reduction gear train and output shaft to the rear wheel.
// Shaft axes = X (belt plane = YZ).
// ═════════════════════════════════════════════════════════════════════════
export function buildScooterCvt() {
  const K = new Kit();
  const rootG = grp(K.root, 0, -0.02, 0);
  const alu = P(0xb9c0c8, { metalness: 0.85, roughness: 0.45 });
  const aluDk = P(0x8d959e, { metalness: 0.85, roughness: 0.52 });
  const caseIn = P(0x6b7280, { metalness: 0.7, roughness: 0.6 });
  const steel = P(0xd1d5db, { metalness: 1, roughness: 0.22 });
  const sheave = P(0xc7ccd3, { metalness: 1, roughness: 0.25 });
  const sheaveDk = P(0x8b939d, { metalness: 1, roughness: 0.35 });
  const finMat = P(0x9aa3ad, { metalness: 0.9, roughness: 0.4 });
  const rollerMat = P(0x1f2937, { roughness: 0.55 });
  const rollerCore = P(0xb08d57, { metalness: 1, roughness: 0.35 });
  const beltMat = P(0x171a1f, { roughness: 0.8 });
  const beltCord = P(0xf59e0b, { roughness: 0.6 });
  const springMat = P(0xe5e7eb, { metalness: 1, roughness: 0.25 });
  const shoeMat = P(0x4b5563, { metalness: 0.6, roughness: 0.55 });
  const liningMat = P(0x7c4a2d, { roughness: 0.9 });
  const bellMat = P(0x9ca3af, { metalness: 1, roughness: 0.3 });
  const gearMat = P(0xaeb6bf, { metalness: 1, roughness: 0.32 });
  const gearDk = P(0x7c858f, { metalness: 1, roughness: 0.38 });
  const boltMat = P(0x3f4650, { metalness: 1, roughness: 0.4 });
  const brgMat = P(0x9ca3af, { metalness: 1, roughness: 0.28 });
  const ballMat = P(0xf3f4f6, { metalness: 1, roughness: 0.1 });

  const FZ = -0.19, RZ = 0.17;        // front (crank) and rear (driven) shaft axes, z positions
  const FY = 0.0, RY = 0.0;

  // ── crankcase (part "crankcase") ──
  const cc = K.group("crankcase"); rootG.add(cc);
  {
    const s = new THREE.Shape();
    s.moveTo(FZ - 0.13, -0.12); s.lineTo(RZ + 0.1, -0.13); s.quadraticCurveTo(RZ + 0.17, -0.1, RZ + 0.16, 0.0);
    s.quadraticCurveTo(RZ + 0.15, 0.12, RZ + 0.06, 0.14); s.lineTo(FZ - 0.04, 0.15); s.quadraticCurveTo(FZ - 0.15, 0.13, FZ - 0.15, 0.0);
    s.quadraticCurveTo(FZ - 0.15, -0.1, FZ - 0.13, -0.12);
    const back = own(K, "crankcase", new THREE.Mesh(extrude(s, 0.012, 0.002), alu), cc); back.rotation.y = Math.PI / 2; back.position.x = -0.1;
    // perimeter wall (the CVT chamber), open toward +X where the cover was removed
    const pts = s.getPoints(60);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const len = Math.hypot(b.x - a.x, b.y - a.y); if (len < 1e-4) continue;
      const w = bx(K, "crankcase", cc, 0.1, len, 0.008, aluDk, -0.045, (a.y + b.y) / 2, (a.x + b.x) / 2);
      w.rotation.x = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2;
    }
    // gasket flange with bolt holes around the rim
    for (let i = 0; i < 12; i++) { const p = pts[Math.floor((i / 12) * pts.length)]; const n = new THREE.Vector2(p.x, p.y).normalize(); void n; bolt(K, "crankcase", cc, boltMat, 0.004, 0.004, 0.006, p.y * 0.97, p.x * 0.97, "x"); }
  }
  // crankcase ribs & engine mounting boss at the rear (pivot to the frame)
  cylX(K, "crankcase", cc, 0.026, 0.05, aluDk, -0.1, -0.1, RZ + 0.12, 28);
  cylX(K, "crankcase", cc, 0.012, 0.06, steel, -0.1, -0.1, RZ + 0.12, 16);
  bx(K, "crankcase", cc, 0.05, 0.06, 0.05, aluDk, -0.1, -0.02, FZ - 0.15);
  // cooling air intake duct on the cover side (shown as a short stub at the front)
  // crankshaft from the engine side (−X) into the CVT
  cylX(K, "crankcase", cc, 0.014, 0.2, steel, -0.1, FY, FZ, 24);
  bearingX(K, "crankcase", cc, 0.014, 0.028, 0.012, -0.088, FY, FZ, brgMat, ballMat);

  // ── front variator (part "variator") ──
  const vg = K.group("variator"); rootG.add(vg);
  const varSpin = grp(vg, 0, FY, FZ);
  // fixed drive face at the outer (+X) side with cooling fins
  const fixedFace = grp(varSpin);
  {
    const geo = new THREE.CylinderGeometry(0.03, 0.088, 0.05, 56, 1, false);  // cone: small radius at +Y(=outer +X after rotation)
    const m = own(K, "variator", new THREE.Mesh(geo, sheave), fixedFace); m.rotation.z = Math.PI / 2; m.position.x = 0.058;
    cylX(K, "variator", fixedFace, 0.088, 0.006, sheaveDk, 0.086, 0, 0, 56);
    for (let i = 0; i < 12; i++) { const phi = (i / 12) * TAU; const fg = grp(fixedFace); fg.rotation.x = phi; const f = bx(K, "variator", fg, 0.012, 0.05, 0.003, finMat, 0.092, 0.058, 0); f.rotation.z = 0.35; }
    cylX(K, "variator", fixedFace, 0.02, 0.02, steel, 0.096, 0, 0, 20);
    bolt(K, "variator", fixedFace, boltMat, 0.011, 0.008, 0.108, 0, 0, "x"); // crankshaft nut
  }
  // boss sleeve on the crankshaft between the faces
  cylX(K, "variator", varSpin, 0.017, 0.1, steel, 0.0, 0, 0, 24);
  // movable drive face (slides along X)
  const movFace = grp(varSpin);
  {
    const geo = new THREE.CylinderGeometry(0.088, 0.03, 0.05, 56, 1, false);
    const m = own(K, "variator", new THREE.Mesh(geo, sheave), movFace); m.rotation.z = Math.PI / 2; m.position.x = -0.012;
    cylX(K, "variator", movFace, 0.03, 0.05, sheaveDk, -0.036, 0, 0, 32);   // sliding collar
    cylX(K, "variator", movFace, 0.088, 0.005, sheaveDk, -0.038, 0, 0, 56);
  }
  // ramp plate behind the movable face, with 6 radial tracks
  const ramp = grp(varSpin);
  {
    cylX(K, "variator", ramp, 0.08, 0.006, sheaveDk, -0.07, 0, 0, 56);
    cylX(K, "variator", ramp, 0.022, 0.02, steel, -0.078, 0, 0, 24);
    for (let i = 0; i < 6; i++) {
      const phi = (i / 6) * TAU;
      const tg = grp(ramp); tg.rotation.x = phi;
      [-1, 1].forEach((s) => { const w = bx(K, "variator", tg, 0.012, 0.05, 0.003, sheave, -0.062, 0.05, s * 0.012); w.rotation.z = -0.25; });
      bx(K, "variator", tg, 0.003, 0.05, 0.024, rollerCore, -0.066, 0.05, 0); // ramp surface (brass-coloured wear plate)
    }
  }

  // ── roller weights (part "rollers") ──
  const rlg = K.group("rollers"); rootG.add(rlg);
  const rolSpin = grp(rlg, 0, FY, FZ);
  const rollers = [];
  for (let i = 0; i < 6; i++) {
    const phi = (i / 6) * TAU + Math.PI / 6;
    const rg = grp(rolSpin); rg.rotation.x = phi;
    const rr = grp(rg);
    const body = cylX(K, "rollers", rr, 0.011, 0.02, rollerMat, -0.052, 0.034, 0, 24);
    cylX(K, "rollers", rr, 0.004, 0.022, rollerCore, -0.052, 0.034, 0, 12);
    rollers.push(rr);
  }

  // ── V-belt (part "belt") ──
  const bg = K.group("belt"); rootG.add(bg);
  const beltGrp = grp(bg);
  const beltMeshes = [];
  function beltCurve(rf, rr, x) {
    // open belt around two pulleys whose centres lie on the Z axis; angle a: y = r cos a, z = c + r sin a (a=0 top)
    const D = RZ - FZ;
    const b = Math.asin(Math.max(-0.95, Math.min(0.95, (rr - rf) / D)));
    const pts = [];
    const N = 48;
    // front pulley: from upper tangent point a = -b, over the front (−Z, a = −π/2) to lower tangent point a = −π + b
    const f0 = -b, f1 = -Math.PI + b;
    for (let i = 0; i <= N; i++) { const a = f0 + (f1 - f0) * (i / N); pts.push([x, FY + rf * Math.cos(a), FZ + rf * Math.sin(a)]); }
    // rear pulley: from lower tangent point a = −π + b, around the back (+Z, a = π/2) to upper tangent point a = 2π − b
    const r0 = -Math.PI + b, r1 = TAU - b;
    for (let i = 0; i <= N; i++) { const a = r0 + (r1 - r0) * (i / N); pts.push([x, RY + rr * Math.cos(a), RZ + rr * Math.sin(a)]); }
    return pts;
  }
  let beltRf = -1, beltRr = -1, beltX = 0;
  function rebuildBelt(rf, rr, x) {
    if (Math.abs(rf - beltRf) < 0.0006 && Math.abs(rr - beltRr) < 0.0006 && Math.abs(x - beltX) < 0.0006) return;
    beltRf = rf; beltRr = rr; beltX = x;
    beltMeshes.forEach((m) => { beltGrp.remove(m); m.geometry.dispose(); K.parts.belt.meshes.splice(K.parts.belt.meshes.indexOf(m), 1); });
    beltMeshes.length = 0;
    const pts = beltCurve(rf, rr, x);
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => V3(p)), true, "centripetal");
    // V-belt cross-section: trapezoid, extruded along the path via TubeGeometry won't do trapezoid; build manually
    const frames = curve.computeFrenetFrames(160, true);
    const N = 160;
    const prof = [[-0.011, -0.006], [0.011, -0.006], [0.0075, 0.006], [-0.0075, 0.006]]; // (axial width, radial thickness) — outer side wider
    const pos = [], idx = [];
    const radial = new THREE.Vector3(), axial = new THREE.Vector3(1, 0, 0);
    for (let i = 0; i <= N; i++) {
      const u = i / N; const c = curve.getPointAt(u % 1);
      // radial direction: from nearest pulley centre
      const dF = Math.hypot(c.y - FY, c.z - FZ), dR = Math.hypot(c.y - RY, c.z - RZ);
      if (dF < dR) radial.set(0, c.y - FY, c.z - FZ).normalize(); else radial.set(0, c.y - RY, c.z - RZ).normalize();
      if (c.z > FZ + rf * 0.9 && c.z < RZ - rr * 0.9) { // straight spans: use the curve normal projected
        const t = curve.getTangentAt(u % 1); radial.set(0, -t.z, t.y).normalize();
        const mid = (FZ + RZ) / 2; if ((c.y > 0 && radial.y < 0) || (c.y < 0 && radial.y > 0)) radial.negate(); void mid;
      }
      prof.forEach(([a, r]) => { const p = c.clone().addScaledVector(axial, a).addScaledVector(radial, r); pos.push(p.x, p.y, p.z); });
    }
    for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) {
      const a = i * 4 + k, b = i * 4 + (k + 1) % 4, c = (i + 1) * 4 + k, d = (i + 1) * 4 + (k + 1) % 4;
      idx.push(a, c, b, b, c, d);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = own(K, "belt", new THREE.Mesh(geo, DS(beltMat)), beltGrp); beltMeshes.push(m);
    // cogs / teeth on the inner face & reinforcement cord line
    const inner = pts.map(([px, py, pz]) => [px, py, pz]);
    const cg = new THREE.CatmullRomCurve3(inner.map((p) => V3(p)), true, "centripetal");
    const cord = own(K, "belt", new THREE.Mesh(new THREE.TubeGeometry(cg, 200, 0.0012, 5, true), beltCord), beltGrp); beltMeshes.push(cord);
    void frames;
  }
  rebuildBelt(0.04, 0.08, 0.024);
  // belt travel markers (small yellow blocks riding on the belt)
  const markers = [];
  for (let i = 0; i < 10; i++) markers.push(bx(K, "belt", beltGrp, 0.024, 0.004, 0.006, beltCord, 0, 0, 0));

  // ── rear torque driver (part "driven") ──
  const dg = K.group("driven"); rootG.add(dg);
  const drvShaft = grp(dg, 0, RY, RZ);
  cylX(K, "driven", drvShaft, 0.011, 0.24, steel, -0.0, 0, 0, 24);
  bearingX(K, "driven", dg, 0.011, 0.024, 0.012, -0.088, RY, RZ, brgMat, ballMat);
  const rearSpin = grp(drvShaft);        // rotates with driven pulley
  // fixed driven sheave (inner, −X side)
  {
    const geo = new THREE.CylinderGeometry(0.03, 0.09, 0.05, 56, 1, false);
    const m = own(K, "driven", new THREE.Mesh(geo, sheave), rearSpin); m.rotation.z = Math.PI / 2; m.position.x = -0.03;
    cylX(K, "driven", rearSpin, 0.02, 0.08, steel, -0.03, 0, 0, 24);
  }
  // movable driven sheave (+X side) with collar carrying torque-cam slots
  const movRear = grp(rearSpin);
  {
    const geo = new THREE.CylinderGeometry(0.09, 0.03, 0.05, 56, 1, false);
    const m = own(K, "driven", new THREE.Mesh(geo, sheave), movRear); m.rotation.z = Math.PI / 2; m.position.x = 0.03;
    cylX(K, "driven", movRear, 0.024, 0.07, sheaveDk, 0.075, 0, 0, 32); // collar / sleeve
    // helical torque-cam slots cut through the collar (dark grooves)
    for (let k = 0; k < 3; k++) {
      const pts = [];
      for (let i = 0; i <= 12; i++) { const t = i / 12; const phi = (k / 3) * TAU + t * 1.1; pts.push([0.055 + t * 0.04, Math.sin(phi) * 0.0245, Math.cos(phi) * 0.0245]); }
      polyTube(K, "driven", movRear, pts, 0.0032, P(0x111827, { roughness: 0.7 }), false, 6);
    }
  }
  // guide pins fixed in the driven shaft, riding in the cam slots
  for (let k = 0; k < 3; k++) { const phi = (k / 3) * TAU + 0.2; const pg = grp(rearSpin); pg.rotation.x = phi; cylY(K, "driven", pg, 0.0035, 0.012, steel, 0.07, 0.027, 0, 10); }
  // contrast spring (large coil) between movable sheave collar and clutch plate
  const springMesh = own(K, "driven", new THREE.Mesh(helix(0.032, 0.05, 6, 0.0032), springMat), rearSpin);
  springMesh.rotation.z = -Math.PI / 2; springMesh.position.x = 0.1;
  let springLen = 0.05;

  // ── centrifugal clutch (part "clutch") ──
  const clg = K.group("clutch"); rootG.add(clg);
  const clSpin = grp(clg, 0, RY, RZ);
  // drive plate fixed on the driven shaft
  cylX(K, "clutch", clSpin, 0.07, 0.008, sheaveDk, 0.15, 0, 0, 48);
  cylX(K, "clutch", clSpin, 0.018, 0.02, steel, 0.156, 0, 0, 20);
  bolt(K, "clutch", clSpin, boltMat, 0.01, 0.007, 0.168, 0, 0, "x");
  const shoes = [];
  for (let i = 0; i < 3; i++) {
    const phi = (i / 3) * TAU;
    const piv = grp(clSpin, 0, 0, 0); piv.rotation.x = phi;
    const shoe = grp(piv, 0.156, 0, 0);
    // pivot pin
    cylX(K, "clutch", piv, 0.004, 0.02, steel, 0.156, 0.052, 0.03, 10);
    // curved shoe: arc segment
    const arc = own(K, "clutch", new THREE.Mesh(new THREE.TorusGeometry(0.066, 0.009, 8, 24, 1.6), shoeMat), shoe);
    arc.rotation.z = Math.PI / 2; arc.rotation.x = Math.PI / 2 - 0.8 + 0.5; arc.position.set(0, 0, 0);
    const lin = own(K, "clutch", new THREE.Mesh(new THREE.TorusGeometry(0.0755, 0.003, 6, 24, 1.5), liningMat), shoe);
    lin.rotation.z = Math.PI / 2; lin.rotation.x = Math.PI / 2 - 0.75 + 0.5;
    shoe.userData.pivot = [0.052, 0.03];
    shoes.push({ piv, shoe });
    // return spring between shoes
    const nphi = phi + TAU / 3;
    const a = [0.156, Math.sin(phi + 1.3) * 0.058, Math.cos(phi + 1.3) * 0.058], b = [0.156, Math.sin(nphi + 0.5) * 0.058, Math.cos(nphi + 0.5) * 0.058];
    rod(clSpin, K, "clutch", a, b, 0.0022, springMat, 6);
  }

  // ── clutch bell (part "bell") ──
  const blg = K.group("bell"); rootG.add(blg);
  const bellSpin = grp(blg, 0, RY, RZ);
  shellX(K, "bell", blg, 0.084, 0.04, bellMat, 0.156, RY, RZ);
  ringX(K, "bell", bellSpin, 0.02, 0.084, bellMat, 0.176, 0, 0);
  cylX(K, "bell", bellSpin, 0.02, 0.05, gearDk, 0.2, 0, 0, 24);  // bell hub = final drive pinion shaft
  for (let i = 0; i < 8; i++) { const phi = (i / 8) * TAU; const vg2 = grp(bellSpin); vg2.rotation.x = phi; bx(K, "bell", vg2, 0.003, 0.03, 0.008, P(0x1f2937, { roughness: 0.6 }), 0.1775, 0.05, 0); } // ventilation slots
  bearingX(K, "bell", blg, 0.011, 0.02, 0.02, 0.19, RY, RZ, brgMat, ballMat);

  // ── final reduction gears & output shaft (part "final") ──
  const fg = K.group("final"); rootG.add(fg);
  const fin1 = grp(fg, 0, RY, RZ);
  gearX(K, "final", fin1, 14, 0.0045, 0.016, gearMat, 0.225, 0, 0, 0.012, 0.3);
  const IY = -0.085, IZ = RZ - 0.035;
  const dI = Math.hypot(IY - RY, IZ - RZ);
  const zi = Math.round((2 * dI) / 0.0045) - 14;
  const inter = grp(fg, 0, IY, IZ);
  const interSpin = grp(inter);
  cylX(K, "final", interSpin, 0.009, 0.08, steel, 0.2, 0, 0, 18);
  gearX(K, "final", interSpin, zi, 0.0045, 0.014, gearDk, 0.225, 0, 0, 0.009, -0.3);
  gearX(K, "final", interSpin, 13, 0.0045, 0.014, gearMat, 0.185, 0, 0, 0.009, 0.3);
  bearingX(K, "final", fg, 0.009, 0.018, 0.01, -0.085, IY, IZ, brgMat, ballMat);
  const OY = -0.1, OZ = RZ - 0.15;
  const dO = Math.hypot(OY - IY, OZ - IZ);
  const zo = Math.round((2 * dO) / 0.0045) - 13;
  const outG = grp(fg, 0, OY, OZ);
  const outSpin = grp(outG);
  gearX(K, "final", outSpin, zo, 0.0045, 0.014, gearDk, 0.185, 0, 0, 0.011, -0.3);
  cylX(K, "final", outSpin, 0.011, 0.2, steel, -0.0, 0, 0, 20);
  bearingX(K, "final", fg, 0.011, 0.022, 0.01, -0.088, OY, OZ, brgMat, ballMat);
  // rear wheel hub flange on the output shaft (outside, −X)
  cylX(K, "final", outSpin, 0.04, 0.012, aluDk, -0.13, 0, 0, 32);
  for (let i = 0; i < 4; i++) { const phi = (i / 4) * TAU; bolt(K, "final", outSpin, boltMat, 0.004, 0.006, -0.138, Math.sin(phi) * 0.028, Math.cos(phi) * 0.028, "-x"); }

  const lb = [
    mkLabel34(K.root, "1 · IDLE: BELT LOW IN FRONT, CLUTCH OPEN", "#38bdf8", 0.0, 0.36, 0.0, 0.2),
    mkLabel34(K.root, "2 · THROTTLE: ROLLERS FLY OUTWARD", "#a3e635", 0.0, 0.36, 0.0, 0.2),
    mkLabel34(K.root, "3 · MOVABLE FACE SQUEEZES BELT OUTWARD", "#fb923c", 0.0, 0.36, 0.0, 0.2),
    mkLabel34(K.root, "4 · REAR PULLEY OPENS, SPRING COMPRESSES", "#f43f5e", 0.0, 0.36, 0.0, 0.2),
    mkLabel34(K.root, "5 · TORQUE CAM ADDS BELT GRIP ON HILLS", "#fbbf24", 0.0, 0.36, 0.0, 0.2),
    mkLabel34(K.root, "6 · CLUTCH SHOES GRIP BELL, WHEEL DRIVES", "#a855f7", 0.0, 0.36, 0.0, 0.2),
  ];
  const hud = makeCvtHud();
  const CAMS = [
    [[0.0, 0.0, -0.01], 0.5, [0.72, 0.62, 0.3]],
    [[0.0, 0.0, FZ], 0.34, [0.72, 0.6, 0.34]],
    [[0.0, 0.0, FZ + 0.02], 0.34, [0.7, 0.62, 0.35]],
    [[0.0, 0.0, RZ], 0.36, [0.72, 0.6, 0.34]],
    [[0.02, 0.0, RZ], 0.32, [0.74, 0.58, 0.34]],
    [[0.04, -0.02, RZ - 0.04], 0.46, [0.7, 0.62, 0.35]],
  ];
  let prevT = null, aF = 0, aR = 0, aB = 0, aO = 0, beltU = 0;
  return {
    K, deskLift: 0.08, closeup: "variator", closeDir: [2.0, 0.3, 0.4], steps: CVT_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      crankcase: [-0.08, 0, 0], variator: [0.1, 0, -0.04], rollers: [0.04, 0.04, -0.08], belt: [0.12, 0.06, 0],
      driven: [0.06, 0, 0.06], clutch: [0.12, 0, 0.02], bell: [0.16, 0, 0.04], final: [-0.06, -0.06, 0.02],
    },
    animate(t) {
      const p = ((t % CVT_T) + CVT_T) % CVT_T, S = cvtState(p), ph = S.ph;
      const dt = prevT == null ? 0 : Math.min(0.1, Math.max(-0.1, t - prevT)); prevT = t;
      const rf = lerp(0.04, 0.078, S.ratio), rr = lerp(0.08, 0.042, S.ratio);
      const bx0 = 0.024 + 0.0;
      rebuildBelt(rf, rr, bx0);
      aF += dt * 7 * S.engine; aR += dt * 7 * S.engine * (rf / rr); aB += dt * 7 * S.wheel * (rf / rr); aO += dt * 3 * S.wheel;
      varSpin.rotation.x = aF; rolSpin.rotation.x = aF;
      rearSpin.rotation.x = aR; clSpin.rotation.x = aR;
      bellSpin.rotation.x = aB; fin1.rotation.x = aB;
      interSpin.rotation.x = -aB * 14 / zi;
      outSpin.rotation.x = aB * (14 / zi) * (13 / zo);
      // rollers move outward with engine speed; movable face moves toward fixed face
      rollers.forEach((r) => { r.position.y = S.rollers * 0.036; r.position.x = S.rollers * 0.006; });
      movFace.position.x = S.ratio * 0.03;
      // rear movable sheave moves away (+X) as belt moves inward
      movRear.position.x = S.ratio * 0.026 + S.cam * 0.004;
      const len = 0.05 - S.ratio * 0.022;
      if (Math.abs(len - springLen) > 0.0005) { springLen = len; springMesh.geometry.dispose(); springMesh.geometry = helix(0.032, len, 6, 0.0032); }
      springMesh.position.x = 0.1 + S.ratio * 0.026;
      // clutch shoes swing outward about pivots
      shoes.forEach(({ shoe }) => { shoe.rotation.x = -S.clutch * 0.08; });
      // belt markers
      beltU += dt * 0.25 * S.engine;
      const pts = beltCurve(rf, rr, bx0);
      markers.forEach((m, i) => {
        const u = ((beltU + i / markers.length) % 1 + 1) % 1;
        const f = u * pts.length, k = Math.floor(f) % pts.length, k2 = (k + 1) % pts.length, fr = f - Math.floor(f);
        const y = lerp(pts[k][1], pts[k2][1], fr), z = lerp(pts[k][2], pts[k2][2], fr);
        m.position.set(bx0 + 0.0125, y, z);
        m.rotation.x = Math.atan2(pts[k2][1] - pts[k][1], pts[k2][2] - pts[k][2]);
      });
      fadeLb34(lb, ph); fitLabels34(lb, ph);
      hud.draw(p);
    },
  };
}


// ═════════════════════════════════════════════════════════════════════════
// 🚲 #127 自行車後變速器與棘輪飛輪 Bicycle Rear Derailleur & Ratchet Freehub Cassette
// rear dropout & derailleur hanger on the frame, 8-speed stepped steel cassette on a freehub body (cutaway hub shell
// showing spring-loaded pawls engaging the internal ratchet ring), hub axle with cones & locknuts, spokes,
// parallelogram rear derailleur with B-pivot knuckle, P-pivot cage, tension cable & barrel adjuster, limit screws,
// upper guide pulley and lower tension pulley with teeth, roller chain wrapping the active sprocket and both pulleys.
// Hub axis = X.
// ═════════════════════════════════════════════════════════════════════════
export function buildBicycleDerailleur() {
  const K = new Kit();
  const rootG = grp(K.root, 0, 0.02, 0);
  const frameMat = P(0x1d4ed8, { metalness: 0.5, roughness: 0.35, clearcoat: 0.6 });
  const dropMat = P(0x9ca3af, { metalness: 1, roughness: 0.35 });
  const steel = P(0xd1d5db, { metalness: 1, roughness: 0.22 });
  const sprocMat = P(0xb8bec8, { metalness: 1, roughness: 0.3 });
  const sprocDk = P(0x8b939d, { metalness: 1, roughness: 0.38 });
  const hubMat = P(0xc0c6ce, { metalness: 1, roughness: 0.28 });
  const hubDk = P(0x6b7280, { metalness: 0.9, roughness: 0.4 });
  const pawlMat = P(0xd4a24a, { metalness: 1, roughness: 0.35 });
  const derMat = P(0x1f2937, { metalness: 0.6, roughness: 0.4 });
  const derAlu = P(0x374151, { metalness: 0.7, roughness: 0.4 });
  const pulleyMat = P(0x111827, { roughness: 0.5 });
  const chainMat = P(0x6b7280, { metalness: 1, roughness: 0.35 });
  const chainDk = P(0x3b4252, { metalness: 1, roughness: 0.45 });
  const cableMat = P(0xd6dbe1, { metalness: 1, roughness: 0.25 });
  const housingMat = P(0x111827, { roughness: 0.6 });
  const boltMat = P(0x3f4650, { metalness: 1, roughness: 0.4 });
  const spokeMat = P(0xe5e7eb, { metalness: 1, roughness: 0.2 });
  const springMat = P(0xe5e7eb, { metalness: 1, roughness: 0.25 });

  // ── frame: seat stay, chain stay, dropout, hanger (part "frame") ──
  const fr = K.group("frame"); rootG.add(fr);
  const DX = 0.075; // dropout plane x (drive side)
  rod(fr, K, "frame", [DX + 0.004, 0.0, 0.0], [DX + 0.03, 0.3, -0.12], 0.011, frameMat, 16, 0.014);   // seat stay
  rod(fr, K, "frame", [DX + 0.004, 0.0, 0.0], [DX + 0.05, -0.05, -0.34], 0.013, frameMat, 16, 0.016); // chain stay
  // dropout plate with axle slot
  {
    const s = new THREE.Shape();
    s.moveTo(-0.03, 0.035); s.lineTo(0.03, 0.03); s.lineTo(0.034, -0.02); s.lineTo(0.012, -0.05); s.lineTo(0.012, -0.012);
    s.lineTo(-0.012, -0.012); s.lineTo(-0.012, -0.05); s.lineTo(-0.034, -0.02); s.closePath();
    const m = own(K, "frame", new THREE.Mesh(extrude(s, 0.008, 0.001), dropMat), fr); m.rotation.y = Math.PI / 2; m.position.x = DX;
  }
  // derailleur hanger: plate hanging below the dropout with the mounting boss
  {
    const s = new THREE.Shape();
    s.moveTo(-0.022, -0.03); s.lineTo(0.024, -0.03); s.lineTo(0.02, -0.075); s.quadraticCurveTo(0.0, -0.1, -0.02, -0.075); s.closePath();
    const h = new THREE.Path(); h.absarc(0.0, -0.072, 0.006, 0, TAU, true); s.holes.push(h);
    const m = own(K, "frame", new THREE.Mesh(extrude(s, 0.007, 0.001), dropMat), fr); m.rotation.y = Math.PI / 2; m.position.x = DX + 0.004;
  }
  bolt(K, "frame", fr, boltMat, 0.005, 0.006, DX + 0.012, -0.03, 0.018, "x"); // hanger fixing bolt

  // ── hub & axle (part "hub") ──
  const hbg = K.group("hub"); rootG.add(hbg);
  cylX(K, "hub", hbg, 0.005, 0.2, steel, 0.0, 0, 0, 16);                 // axle
  [-0.088, 0.092].forEach((x) => { cylX(K, "hub", hbg, 0.009, 0.008, hubDk, x, 0, 0, 6); cylX(K, "hub", hbg, 0.011, 0.006, steel, x + (x < 0 ? -0.007 : 0.007), 0, 0, 6); }); // cones & locknuts
  // hub shell, cut away on the drive side to show the ratchet
  const shellOuter = own(K, "hub", new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.1, 48, 1, true, 0, TAU), DS(hubMat)), hbg);
  shellOuter.rotation.z = -Math.PI / 2; shellOuter.position.x = -0.02;
  cylX(K, "hub", hbg, 0.02, 0.03, hubMat, -0.075, 0, 0, 32);
  // spoke flanges with spoke holes
  [-0.062, 0.03].forEach((x) => {
    cylX(K, "hub", hbg, 0.038, 0.005, hubMat, x, 0, 0, 48);
    for (let i = 0; i < 16; i++) { const phi = (i / 16) * TAU; const b = own(K, "hub", new THREE.Mesh(cyl(0.0018, 0.006, 8), hubDk), hbg); b.rotation.z = Math.PI / 2; b.position.set(x, Math.sin(phi) * 0.033, Math.cos(phi) * 0.033); }
  });
  // spokes radiating to the rim (short stubs)
  [-0.062, 0.03].forEach((x, k) => {
    for (let i = 0; i < 16; i++) { const phi = (i / 16) * TAU + k * 0.2; rod(hbg, K, "hub", [x, Math.sin(phi) * 0.033, Math.cos(phi) * 0.033], [x + (k ? 0.02 : -0.02), Math.sin(phi + 0.35) * 0.19, Math.cos(phi + 0.35) * 0.19], 0.0012, spokeMat, 5); }
  });

  // ── freehub body with ratchet & pawls (part "freehub") ──
  const fhg = K.group("freehub"); rootG.add(fhg);
  const fhSpin = grp(fhg);             // freehub body: turns with cassette when pedalling
  const hubSpin = grp(fhg);            // hub shell ratchet ring: always turns with the wheel
  // ratchet ring fixed inside the hub shell (drive side), internal teeth
  {
    const RT = 30, rIn = 0.03, rOut = 0.036;
    const s = new THREE.Shape();
    for (let i = 0; i < RT; i++) {
      const a = (i / RT) * TAU, p = TAU / RT;
      const p1 = [Math.cos(a) * rOut, Math.sin(a) * rOut], p2 = [Math.cos(a + p * 0.75) * rIn, Math.sin(a + p * 0.75) * rIn];
      i ? s.lineTo(...p1) : s.moveTo(...p1); s.lineTo(...p2);
    }
    s.closePath();
    const h = new THREE.Path(); h.absarc(0, 0, rOut, 0, TAU, true); s.holes.push(h);
    const m = own(K, "freehub", new THREE.Mesh(extrude(s, 0.016, 0.0005), hubDk), hubSpin); m.rotation.y = Math.PI / 2; m.position.x = 0.036;
    shellX(K, "freehub", hubSpin, rOut + 0.004, 0.02, hubMat, 0.036, 0, 0, 0.6, TAU - 1.2); // outer wall of ratchet housing, cutaway front
  }
  // freehub body cylinder with spline ridges for the cassette
  cylX(K, "freehub", fhSpin, 0.02, 0.07, hubMat, 0.062, 0, 0, 40);
  for (let i = 0; i < 9; i++) { const phi = (i / 9) * TAU; const sg = grp(fhSpin); sg.rotation.x = phi; bx(K, "freehub", sg, 0.06, 0.003, 0.003, hubDk, 0.064, 0.021, 0); }
  cylX(K, "freehub", fhSpin, 0.024, 0.006, hubDk, 0.1, 0, 0, 32); // freehub end cap
  // 3 pawls on the freehub body, spring-loaded outward into the ratchet teeth
  const pawls = [];
  for (let i = 0; i < 3; i++) {
    const phi = (i / 3) * TAU;
    const pg = grp(fhSpin); pg.rotation.x = phi;
    const pv = grp(pg, 0.036, 0.017, 0.006);
    const pw = bx(K, "freehub", pv, 0.012, 0.004, 0.014, pawlMat, 0, 0.003, 0.006);
    void pw;
    cylX(K, "freehub", pg, 0.002, 0.016, steel, 0.036, 0.017, 0.006, 8);
    const sp = own(K, "freehub", new THREE.Mesh(new THREE.TorusGeometry(0.004, 0.0008, 5, 12, 4.5), springMat), pg); sp.rotation.y = Math.PI / 2; sp.position.set(0.036, 0.017, 0.006);
    pawls.push(pv);
  }

  // ── cassette (part "cassette") ──
  const csg = K.group("cassette"); rootG.add(csg);
  const casSpin = fhSpin; // cassette locked on freehub splines
  const TEETH = [11, 13, 15, 17, 20, 23, 26, 30];
  const PITCH = 0.0127;
  const sprocR = TEETH.map((n) => PITCH / (2 * Math.sin(Math.PI / n)));
  const sprocX = TEETH.map((_, i) => 0.094 - i * 0.0072);
  const sprockets = [];
  TEETH.forEach((n, i) => {
    const g = gearX(K, "cassette", casSpin, n, PITCH / Math.PI * 0.98, 0.0022, i % 2 ? sprocMat : sprocDk, sprocX[i], 0, 0, 0.0);
    // splined centre hole drawn as dark ring
    ringX(K, "cassette", g, 0.0, 0.0, sprocDk, 0, 0, 0);
    sprockets.push(g);
  });
  // cassette lockring
  cylX(K, "cassette", casSpin, 0.022, 0.005, hubDk, sprocX[7] - 0.005, 0, 0, 12);
  // spider carrier for the larger sprockets
  for (let k = 0; k < 5; k++) { const phi = (k / 5) * TAU; const sg = grp(casSpin); sg.rotation.x = phi; bx(K, "cassette", sg, 0.016, 0.03, 0.006, sprocDk, sprocX[6] + 0.004, 0.036, 0); }

  // ── derailleur (part "derailleur") ──
  const drg = K.group("derailleur"); rootG.add(drg);
  const HX = DX + 0.012;
  // B-knuckle bolted to the hanger
  const bkn = grp(drg, HX, -0.072, 0.0);
  cylX(K, "derailleur", bkn, 0.014, 0.02, derAlu, 0.012, 0, 0, 24);
  bolt(K, "derailleur", bkn, boltMat, 0.005, 0.006, 0.024, 0, 0, "x");
  const bSwing = grp(bkn, 0.012, 0, 0);   // rotates about B axis for chain gap
  bx(K, "derailleur", bSwing, 0.018, 0.03, 0.05, derAlu, 0.0, -0.012, 0.02);
  // parallelogram: outer & inner plates between the two knuckles
  const para = grp(bSwing, 0, -0.022, 0.04);
  const plateOuter = bx(K, "derailleur", para, 0.004, 0.05, 0.014, derMat, 0.012, -0.02, 0.0);
  const plateInner = bx(K, "derailleur", para, 0.004, 0.05, 0.014, derMat, -0.012, -0.02, 0.0);
  [[0.012], [-0.012]].forEach(([x]) => { cylX(K, "derailleur", para, 0.003, 0.006, steel, x, 0.0, 0.0, 10); cylX(K, "derailleur", para, 0.003, 0.006, steel, x, -0.042, 0.0, 10); });
  // parallelogram return spring
  {
    const sp = own(K, "derailleur", new THREE.Mesh(helix(0.006, 0.04, 7, 0.0012), springMat), para); sp.rotation.x = Math.PI; sp.position.set(0, -0.004, 0.0);
  }
  // limit screws on the knuckle
  bolt(K, "derailleur", bSwing, boltMat, 0.0025, 0.008, 0.0, -0.004, 0.04, "z");
  bolt(K, "derailleur", bSwing, boltMat, 0.0025, 0.008, 0.0, -0.014, 0.042, "z");
  // lower knuckle (moves laterally with shifts) — children: cage
  const lower = grp(para, 0, -0.042, 0);
  bx(K, "derailleur", lower, 0.028, 0.022, 0.024, derAlu, 0, 0, 0);
  // cable anchor bolt & cable
  bolt(K, "derailleur", lower, boltMat, 0.004, 0.004, 0.016, 0.004, -0.008, "x");
  // cage pivot (P axis) and cage plates
  const cageP = grp(lower, 0, -0.012, 0.0);
  const cageSwing = grp(cageP);
  const cageX = 0.0;
  void cageX;

  // ── pulleys (part "pulleys") ──
  const plg = K.group("pulleys"); rootG.add(plg);
  // cage plates
  const CG = 0.05;  // guide pulley offset below pivot
  const CT = 0.052; // tension pulley further below
  [-0.009, 0.009].forEach((x) => {
    const s = new THREE.Shape();
    s.moveTo(-0.012, 0.012); s.lineTo(0.012, 0.012); s.lineTo(0.016, -CG); s.quadraticCurveTo(0.02, -CG - CT - 0.016, 0.0, -CG - CT - 0.018);
    s.quadraticCurveTo(-0.02, -CG - CT - 0.016, -0.016, -CG); s.closePath();
    [CG, CG + CT].forEach((yy) => { const h = new THREE.Path(); h.absarc(0, -yy, 0.004, 0, TAU, true); s.holes.push(h); });
    plateZ(K, "pulleys", cageSwing, s, 0.003, derAlu, x);
  });
  function jockey(y) {
    const g = grp(cageSwing, 0, y, 0);
    const n = 11, r = PITCH / (2 * Math.sin(Math.PI / n));
    gearX(K, "pulleys", g, n, PITCH / Math.PI * 0.98, 0.003, pulleyMat, 0, 0, 0, 0.004);
    cylX(K, "pulleys", g, 0.004, 0.022, steel, 0, 0, 0, 12);
    [-0.011, 0.011].forEach((x) => ringX(K, "pulleys", g, 0.004, 0.009, steel, x, 0, 0));
    return { g, r };
  }
  const guide = jockey(-CG);
  const tens = jockey(-CG - CT);
  // cage spring around P pivot
  { const sp = own(K, "pulleys", new THREE.Mesh(helix(0.009, 0.014, 4, 0.0014), springMat), cageP); sp.rotation.z = -Math.PI / 2; sp.position.x = -0.007; }

  // ── shift cable & housing (part "cable") ──
  const cbg = K.group("cable"); rootG.add(cbg);
  polyTube(K, "cable", cbg, [[DX + 0.02, 0.2, -0.1], [DX + 0.03, 0.1, -0.06], [DX + 0.03, 0.0, -0.05], [DX + 0.028, -0.05, -0.03]], 0.0032, housingMat);
  // barrel adjuster on the B-knuckle
  cylZ(K, "cable", cbg, 0.005, 0.016, derAlu, HX + 0.012, -0.058, -0.028, 12);
  const cableLine = rod(cbg, K, "cable", [DX + 0.028, -0.066, -0.028], [HX + 0.016, -0.038, 0.032], 0.0011, cableMat, 6);
  void cableLine;

  // ── chain (part "chain") ──
  const chg = K.group("chain"); rootG.add(chg);
  const links = [];
  const NL = 110;
  for (let i = 0; i < NL; i++) {
    const lg = grp(chg);
    [-1, 1].forEach((s) => { const pl = own(K, "chain", new THREE.Mesh(rbox(0.0125, 0.0068, 0.0012, 0.0005), i % 2 ? chainMat : chainDk), lg); pl.position.x = s * 0.0032; });
    const rl = own(K, "chain", new THREE.Mesh(cyl(0.0036, 0.0052, 10), chainDk), lg); rl.rotation.z = Math.PI / 2;
    links.push(lg);
  }
  // chain path in YZ for active sprocket index
  function chainPath(idx, cageAng, latX) {
    // side-view plane (y, z); angle a: y = cy + r cos a, z = cz + r sin a (a = 0 top, +π/2 rear, π bottom, −π/2 front)
    const R = sprocR[idx] + 0.0036, sx = sprocX[idx];
    const piv = cagePivotYZ;
    const rot = (y, z) => { const c = Math.cos(cageAng), sn = Math.sin(cageAng); return [piv[0] + y * c - z * sn, piv[1] + y * sn + z * c]; };
    const S = [0, 0], Gp = rot(-CG, 0), Tp = rot(-CG - CT, 0);
    const rg = guide.r + 0.0036, rt = tens.r + 0.0036;
    // external tangents of the belt around S (top), Gp and Tp: chain runs on the outside
    const tang = (c1, r1, c2, r2) => {
      const dy = c2[0] - c1[0], dz = c2[1] - c1[1], d = Math.hypot(dy, dz);
      const base = Math.atan2(dz, dy);
      return [base + Math.acos(Math.max(-1, Math.min(1, (r1 - r2) / d))), base - Math.acos(Math.max(-1, Math.min(1, (r1 - r2) / d)))];
    };
    const P = (c, r, a, x) => [x, c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
    const arc = (c, r, a0, a1, x, n, ccw) => {
      // ccw = increasing angle
      let b = a1;
      if (ccw) { while (b < a0) b += TAU; } else { while (b > a0) b -= TAU; }
      for (let i = 0; i <= n; i++) pts.push(P(c, r, a0 + (b - a0) * (i / n), x));
    };
    const pts = [];
    const [sgA, sgB] = tang(S, R, Gp, rg);      // two external tangents S–Gp
    const sOut = Math.sin(sgA) > Math.sin(sgB) ? sgA : sgB;   // rear side (+Z)
    const [gtA, gtB] = tang(Gp, rg, Tp, rt);
    const gOut = Math.sin(gtA) > Math.sin(gtB) ? gtA : gtB;   // rear side
    const [tsA, tsB] = tang(Tp, rt, S, R);
    const tFront = Math.sin(tsA) < Math.sin(tsB) ? tsA : tsB; // front side (−Z) return toward chainring
    const aFront = -Math.PI / 2;                              // front of sprocket where top run arrives
    // sprocket: from front, CCW over top and rear to rear tangent point
    arc(S, R, aFront, sOut, sx, 36, true);
    // guide pulley: rear wrap CCW from incoming tangent to tangent toward tension pulley
    arc(Gp, rg, sOut, gOut, latX, 18, true);
    // tension pulley: from incoming tangent CCW around the bottom/front to the front tangent
    arc(Tp, rt, gOut, tFront, latX, 22, true);
    // lower return run forward to the chainring, around it, and back along the top run
    const q = P(Tp, rt, tFront, sx);
    pts.push([sx, q[1] - 0.004, -0.17]);
    pts.push([sx, S[0] - R * 0.3, -0.25]);
    pts.push([sx, S[0] + R * 0.3, -0.25]);
    pts.push([sx, S[0] + R, -0.16]);
    return pts;
  }
  let cagePivotYZ = [-0.126, 0.04];

  const lb = [
    mkLabel34(K.root, "1 · PEDALLING: PAWLS LOCK FREEHUB TO HUB", "#38bdf8", 0.0, 0.4, 0.0, 0.2),
    mkLabel34(K.root, "2 · COASTING: PAWLS CLICK OVER THE RATCHET", "#a3e635", 0.0, 0.4, 0.0, 0.2),
    mkLabel34(K.root, "3 · SHIFTER PULLS THE CABLE", "#fb923c", 0.0, 0.4, 0.0, 0.2),
    mkLabel34(K.root, "4 · PARALLELOGRAM MOVES THE CAGE SIDEWAYS", "#f43f5e", 0.0, 0.4, 0.0, 0.2),
    mkLabel34(K.root, "5 · GUIDE PULLEY LIFTS CHAIN TO NEXT SPROCKET", "#fbbf24", 0.0, 0.4, 0.0, 0.2),
    mkLabel34(K.root, "6 · TENSION PULLEY TAKES UP SLACK", "#a855f7", 0.0, 0.4, 0.0, 0.2),
  ];
  const hud = makeDerHud();
  const CAMS = [
    [[0.04, -0.04, 0.0], 0.36, [0.9, 0.2, 0.38]],
    [[0.03, 0.0, 0.0], 0.26, [0.95, 0.15, 0.26]],
    [[0.06, -0.08, 0.0], 0.34, [0.75, 0.2, 0.62]],
    [[0.06, -0.1, 0.02], 0.32, [0.6, 0.25, 0.76]],
    [[0.05, -0.08, 0.0], 0.36, [0.85, 0.15, 0.5]],
    [[0.04, -0.06, 0.0], 0.4, [0.8, 0.22, 0.55]],
  ];
  let prevT = null, casAng = 0, hubAng = 0, chainOff = 0;
  const tmpCurve = { c: null };
  return {
    K, deskLift: 0.1, closeup: "cassette", closeDir: [1.6, 0.3, 0.6], steps: DER_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      frame: [0.06, 0.04, 0], hub: [-0.08, 0, 0], freehub: [0.1, 0, 0], cassette: [0.16, 0, 0],
      derailleur: [0.04, -0.08, 0.04], pulleys: [0.02, -0.12, -0.02], chain: [-0.06, 0.02, 0.08], cable: [0.08, 0.06, -0.04],
    },
    animate(t) {
      const p = ((t % DER_T) + DER_T) % DER_T, S = derState(p), ph = S.ph;
      const dt = prevT == null ? 0 : Math.min(0.1, Math.max(-0.1, t - prevT)); prevT = t;
      casAng += dt * 2.4 * S.pedal;
      hubAng += dt * 2.4 * S.wheel;
      if (S.coast) hubAng += dt * 2.4 * 1.0, casAng += dt * 2.4 * 0.0;
      fhSpin.rotation.x = casAng;
      hubSpin.rotation.x = hubAng;
      hbg.rotation.x = hubAng;
      pawls.forEach((pv) => { pv.rotation.x = S.coast ? -0.35 + 0.3 * Math.max(0, Math.sin(hubAng * 30)) : 0.0; });
      // gear index 0..7 (0 = smallest sprocket, outboard)
      const gi = S.gear;
      const i0 = Math.floor(gi), i1 = Math.min(TEETH.length - 1, i0 + 1), fr2 = gi - i0;
      const latX = lerp(sprocX[i0], sprocX[i1], fr2);
      // parallelogram shift: lower knuckle moves in X
      lower.position.x = latX - sprocX[0] + 0.0;
      cageSwing.position.x = 0;
      const cageAng = -0.25 - 0.12 * gi + S.tension * 0.05;
      cageSwing.rotation.x = cageAng;
      // cage pivot world YZ
      lower.updateWorldMatrix(true, false);
      const wp = new THREE.Vector3(); cageP.getWorldPosition(wp);
      cagePivotYZ = [wp.y - rootG.position.y, wp.z];
      const pts = chainPath(Math.round(gi), cageAng, latX);
      const curve = new THREE.CatmullRomCurve3(pts.map((q) => V3(q)), true, "centripetal");
      tmpCurve.c = curve;
      chainOff += dt * 0.08 * Math.max(S.pedal, S.coast ? 1 : 0);
      const L = curve.getLength();
      links.forEach((lg, i) => {
        const u = (((i / NL) + chainOff) % 1 + 1) % 1;
        const pos = curve.getPointAt(u), tan = curve.getTangentAt(u);
        lg.position.copy(pos);
        lg.rotation.set(0, 0, 0);
        lg.rotation.x = Math.atan2(tan.y, tan.z);
        lg.visible = true; void L;
      });
      // cable pull indicator
      fadeLb34(lb, ph); fitLabels34(lb, ph);
      hud.draw(p);
    },
  };
}

