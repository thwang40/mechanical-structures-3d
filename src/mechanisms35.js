import * as THREE from "three";
import { Kit, cyl, box, rbox, tube, lathe, helix, gear, extrude, sm, TAU } from "./mechanisms.js";
import {
  TB_T, TB_STEPS, tbState, DCT_T, DCT_STEPS, dctState, CVJ_T, CVJ_STEPS, cvjState,
  makeTurboHud, makeDctHud, makeCvjHud,
} from "./medviz.js";

// ── v61: auto-sized, non-clipping step labels (same helper as mechanisms34.js v61) ──
const LABEL_CAM = { cam: null };
function mkLabel35(parent, text, color, x, y, z, w = 0.22) {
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
const fadeLb35 = (arr, ph) => arr.forEach((l, i) => {
  if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18;
  else l.material.opacity = 0;
});
const _lv = new THREE.Vector3(), _lr = new THREE.Vector3(), _lu = new THREE.Vector3();
function fitLabels35(arr, ph) {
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

// ── v62 helpers ──
// swept volute scroll around axis X: channel centre radius Rc(t) and section radius grows from tongue to outlet.
// section angle beta measured from +X (axial) toward outward radial. openWin = [b0,b1] removes a window of the section (cutaway).
function voluteX(K, id, parent, mat, cx, cy, cz, o) {
  const { a0, a1, Rc0, Rc1, rs0, rs1, axial = 1.0, openWin = null, segA = 120, segB = 28, tongue = true } = o;
  const pos = [], idx = [];
  const B0 = openWin ? openWin[1] : 0, BL = openWin ? TAU - (openWin[1] - openWin[0]) : TAU;
  const nb = openWin ? segB : segB;
  for (let i = 0; i <= segA; i++) {
    const t = i / segA, a = lerp(a0, a1, t), Rc = lerp(Rc0, Rc1, t), rs = lerp(rs0, rs1, t);
    for (let j = 0; j <= nb; j++) {
      const b = B0 + (j / nb) * BL;
      const rr = Rc + rs * Math.sin(b);
      pos.push(cx + rs * axial * Math.cos(b), cy + rr * Math.sin(a), cz + rr * Math.cos(a));
    }
  }
  const W = nb + 1;
  for (let i = 0; i < segA; i++) for (let j = 0; j < nb; j++) {
    const p = i * W + j, q = p + W;
    idx.push(p, q, p + 1, p + 1, q, q + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = own(K, id, new THREE.Mesh(g, DS(mat)), parent);
  // end wall at the big end (outlet side) closing the section, and the tongue
  return m;
}
// curved radial blade on a wheel whose axis is X. rHub(x) hub radius, tip radius rTip. Blade swept from x0..x1 with angular lean.
function bladeX(K, id, parent, mat, o) {
  const { n = 14, x0, x1, rIn0, rIn1, rOut0, rOut1, thick = 0.0022, curve = 0.0, back = 0.0 } = o;
  const pos = [], idx = [];
  const rows = 10, cols = 8;
  for (let side = 0; side < 2; side++) {
    for (let i = 0; i <= rows; i++) {
      const u = i / rows; const x = lerp(x0, x1, u);
      const ri = lerp(rIn0, rIn1, u), ro = lerp(rOut0, rOut1, u);
      for (let j = 0; j <= cols; j++) {
        const v = j / cols; const r = lerp(ri, ro, v);
        const th = curve * v * v + back * u + (side ? 1 : -1) * thick / Math.max(r, 0.01) / 2 * (0.6 + 0.4 * (1 - v));
        pos.push(x, r * Math.sin(th), r * Math.cos(th));
      }
    }
  }
  const W = cols + 1, per = (rows + 1) * W;
  for (let s = 0; s < 2; s++) for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
    const p = s * per + i * W + j, q = p + W;
    if (s === 0) idx.push(p, p + 1, q, p + 1, q + 1, q); else idx.push(p, q, p + 1, p + 1, q, q + 1);
  }
  // edges: outer tip, leading edge, trailing edge, root
  const edge = (ia, ja, ib, jb) => {};
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = own(K, id, new THREE.Mesh(g, DS(mat)), parent);
  return m;
}

// ═════════════════════════════════════════════════════════════════════════
// 🚲 #128 渦輪增壓器與排氣洩壓閥 Turbocharger & Exhaust Wastegate Actuator
// cast-iron turbine volute (hot side, cutaway) with radial-inflow Inconel turbine wheel, cast-aluminium compressor
// volute (cold side, cutaway) with milled billet compressor impeller, central bearing housing (CHRA) with oil feed on
// top & oil drain at the bottom, floating journal bearings, thrust collar & seals, common rotor shaft; pneumatic
// wastegate actuator canister on a bracket with threaded rod, crank arm and internal bypass flapper valve.
// Rotor axis = X. Turbine at −X, compressor at +X. Cutaway removes the front (+Z) part of both volutes.
// ═════════════════════════════════════════════════════════════════════════
export function buildTurbochargerWastegate() {
  const K = new Kit();
  const rootG = grp(K.root, 0, -0.02, 0);
  const iron = P(0x5b5148, { metalness: 0.7, roughness: 0.72 });
  const ironDk = P(0x3f3833, { metalness: 0.7, roughness: 0.78 });
  const ironIn = P(0x6e6258, { metalness: 0.7, roughness: 0.66 });
  const alu = P(0xc3c9d0, { metalness: 0.85, roughness: 0.4 });
  const aluDk = P(0x8f979f, { metalness: 0.85, roughness: 0.5 });
  const aluIn = P(0xd3d8de, { metalness: 0.85, roughness: 0.36 });
  const inconel = P(0xb9a37a, { metalness: 1, roughness: 0.38 });
  const inconelDk = P(0x8c7a58, { metalness: 1, roughness: 0.46 });
  const billet = P(0xe2e6ea, { metalness: 1, roughness: 0.18 });
  const billetDk = P(0xb4bcc4, { metalness: 1, roughness: 0.28 });
  const shaftMat = P(0xd1d5db, { metalness: 1, roughness: 0.2 });
  const brgMat = P(0xc9a24a, { metalness: 1, roughness: 0.32 });
  const boltMat = P(0x3a4048, { metalness: 1, roughness: 0.42 });
  const studMat = P(0x6b7280, { metalness: 1, roughness: 0.4 });
  const oilMat = P(0xd4a017, { metalness: 0.9, roughness: 0.35 });
  const canMat = P(0x2f3a46, { metalness: 0.6, roughness: 0.5 });
  const canDk = P(0x1f2937, { metalness: 0.5, roughness: 0.55 });
  const rodMat = P(0xe5e7eb, { metalness: 1, roughness: 0.22 });
  const hoseMat = P(0x1f2937, { roughness: 0.8 });
  const flapMat = P(0x9a8c74, { metalness: 1, roughness: 0.42 });
  const nutMat = P(0xa16207, { metalness: 1, roughness: 0.35 });
  const AY = 0.02; // rotor axis height

  // ── turbine housing (part "turbineHousing") ──
  const tg = K.group("turbineHousing"); rootG.add(tg);
  const TX = -0.15;
  // scroll: angle a from +Z toward +Y. Spiral starts at the tongue (a≈1.2) and grows toward the inlet.
  const tA0 = 1.25, tA1 = 1.25 + TAU * 0.97;
  voluteX(K, "turbineHousing", tg, iron, TX, AY, 0, { a0: tA0, a1: tA1, Rc0: 0.088, Rc1: 0.118, rs0: 0.02, rs1: 0.046, axial: 1.25, openWin: [-0.55, 1.25] });
  // back wall of the turbine housing (shroud side toward CHRA) — annular plate
  ringX(K, "turbineHousing", tg, 0.03, 0.092, ironDk, TX + 0.05, AY, 0);
  // turbine outlet (exducer) cone toward −X, with V-band flange
  {
    const out = own(K, "turbineHousing", new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.056, 0.05, 40, 1, true), DS(iron)), tg);
    out.rotation.z = Math.PI / 2; out.position.set(TX - 0.065, AY, 0);
    const fl = own(K, "turbineHousing", new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.06, 0.012, 40), ironDk), tg);
    fl.rotation.z = Math.PI / 2; fl.position.set(TX - 0.094, AY, 0);
    const bore = own(K, "turbineHousing", new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.014, 40), ironIn), tg);
    bore.rotation.z = Math.PI / 2; bore.position.set(TX - 0.095, AY, 0);
  }
  // exhaust inlet flange: tangential duct at the bottom/back of the scroll, with rectangular 4-bolt flange
  {
    const a = tA1; const Rc = 0.118;
    const px = TX, py = AY + Rc * Math.sin(a), pz = Rc * Math.cos(a);
    // duct going downward (−Y)
    bx(K, "turbineHousing", tg, 0.07, 0.07, 0.062, iron, px, py - 0.035, pz - 0.012);
    bx(K, "turbineHousing", tg, 0.108, 0.012, 0.096, ironDk, px, py - 0.074, pz - 0.012);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
      const h = cylY(K, "turbineHousing", tg, 0.0055, 0.013, ironIn, px + sx * 0.042, py - 0.074, pz - 0.012 + sz * 0.036, 12);
    });
    // divider wall of twin-scroll hinted by a rib
    bx(K, "turbineHousing", tg, 0.004, 0.06, 0.05, ironDk, px, py - 0.035, pz - 0.012);
  }
  // mounting feet / bosses and heat shield hints
  for (let i = 0; i < 3; i++) {
    const a = 2.2 + i * 1.3;
    bolt(K, "turbineHousing", tg, boltMat, 0.006, 0.008, TX + 0.056, AY + 0.128 * Math.sin(a), 0.128 * Math.cos(a), "x");
  }

  // ── turbine wheel (part "turbineWheel") radial-inflow, Inconel ──
  const twSpin = grp(rootG, TX, AY, 0);
  {
    // hub: back disc at +X side, tapering nose toward outlet −X
    const hub = own(K, "turbineWheel", new THREE.Mesh(lathe([[0, -0.04], [0.012, -0.04], [0.02, -0.03], [0.03, -0.012], [0.044, 0.012], [0.05, 0.03], [0.05, 0.036], [0, 0.036]], 48), DS(inconelDk)), twSpin);
    hub.rotation.z = -Math.PI / 2;
    for (let i = 0; i < 11; i++) {
      const b = bladeX(K, "turbineWheel", twSpin, inconel, { x0: -0.036, x1: 0.03, rIn0: 0.013, rIn1: 0.046, rOut0: 0.03, rOut1: 0.066, thick: 0.0024, curve: 0.55, back: -0.25 });
      b.rotation.x = (i / 11) * TAU;
    }
    // shaft nut at the nose
    const nut = own(K, "turbineWheel", new THREE.Mesh(cyl(0.009, 0.01, 6), nutMat), twSpin); nut.rotation.z = Math.PI / 2; nut.position.x = -0.044;
  }

  // ── bearing housing CHRA (part "bearingHousing") ──
  const bg = K.group("bearingHousing"); rootG.add(bg);
  {
    // central cartridge body, cutaway front
    shellX(K, "bearingHousing", bg, 0.052, 0.12, aluDk, -0.0, AY, 0, 1.35, TAU - 1.75);
    shellX(K, "bearingHousing", bg, 0.04, 0.12, P(0x6b7280, { metalness: 0.7, roughness: 0.55 }), 0, AY, 0, 1.35, TAU - 1.75);
    ringX(K, "bearingHousing", bg, 0.04, 0.052, aluDk, -0.06, AY, 0, 1.35, TAU - 1.75);
    ringX(K, "bearingHousing", bg, 0.04, 0.052, aluDk, 0.06, AY, 0, 1.35, TAU - 1.75);
    // turbine-side backplate flange & compressor-side seal plate flange (bolted to housings)
    ringX(K, "bearingHousing", bg, 0.03, 0.078, ironDk, -0.066, AY, 0);
    ringX(K, "bearingHousing", bg, 0.022, 0.074, alu, 0.066, AY, 0);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3; bolt(K, "bearingHousing", bg, boltMat, 0.0045, 0.006, -0.07, AY + 0.068 * Math.sin(a), 0.068 * Math.cos(a), "-x"); }
    // V-band clamp rings at the joints
    shellX(K, "bearingHousing", bg, 0.08, 0.012, studMat, -0.064, AY, 0, 1.6, TAU - 2.0, 48);
    shellX(K, "bearingHousing", bg, 0.076, 0.012, studMat, 0.064, AY, 0, 1.6, TAU - 2.0, 48);
    // oil feed boss on top with banjo fitting; oil drain at bottom with flange
    cylY(K, "bearingHousing", bg, 0.014, 0.03, aluDk, 0, AY + 0.062, -0.004, 20);
    cylY(K, "bearingHousing", bg, 0.018, 0.012, oilMat, 0, AY + 0.082, -0.004, 6);
    cylY(K, "bearingHousing", bg, 0.007, 0.03, oilMat, 0, AY + 0.1, -0.004, 16);
    polyTube(K, "bearingHousing", bg, [[0, AY + 0.112, -0.004], [0.01, AY + 0.15, -0.03], [0.03, AY + 0.17, -0.08]], 0.005, hoseMat);
    cylY(K, "bearingHousing", bg, 0.018, 0.03, aluDk, 0, AY - 0.064, -0.004, 20);
    bx(K, "bearingHousing", bg, 0.05, 0.01, 0.04, aluDk, 0, AY - 0.083, -0.004);
    cylY(K, "bearingHousing", bg, 0.012, 0.03, hoseMat, 0, AY - 0.1, -0.004, 16);
    [[-1], [1]].forEach(([s]) => bolt(K, "bearingHousing", bg, boltMat, 0.004, 0.006, s * 0.018, AY - 0.088, -0.004, "-y"));
    // coolant ports on the sides (water-cooled CHRA)
    cylZ(K, "bearingHousing", bg, 0.009, 0.024, aluDk, -0.012, AY + 0.012, -0.06, 16);
    cylZ(K, "bearingHousing", bg, 0.009, 0.024, aluDk, 0.02, AY + 0.012, -0.06, 16);
  }

  // ── bearings, thrust collar & rotor shaft (part "bearings") ──
  const bsSpin = grp(rootG, 0, AY, 0);
  {
    cylX(K, "bearings", bsSpin, 0.0095, 0.2, shaftMat, -0.02, 0, 0, 24);
    // two floating journal bearings (bronze), with oil holes
    [-0.028, 0.026].forEach((x) => {
      const jb = own(K, "bearings", new THREE.Mesh(new THREE.CylinderGeometry(0.0155, 0.0155, 0.022, 32, 1, true), DS(brgMat)), rootG);
      jb.rotation.z = Math.PI / 2; jb.position.set(x, AY, 0);
      for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + 0.4; const h = own(K, "bearings", new THREE.Mesh(new THREE.SphereGeometry(0.0022, 8, 6), ironDk), rootG); h.position.set(x, AY + 0.0155 * Math.sin(a), 0.0155 * Math.cos(a)); }
      // retaining ring beside
      const rr = own(K, "bearings", new THREE.Mesh(new THREE.TorusGeometry(0.017, 0.0016, 6, 32), shaftMat), rootG); rr.rotation.y = Math.PI / 2; rr.position.set(x + 0.014, AY, 0);
    });
    // thrust collar and thrust bearing plate near compressor side
    const tc = own(K, "bearings", new THREE.Mesh(cyl(0.024, 0.005, 40), brgMat), bsSpin); tc.rotation.z = Math.PI / 2; tc.position.x = 0.046;
    bx(K, "bearings", rootG, 0.004, 0.05, 0.036, brgMat, 0.052, AY + 0.004, -0.004);
    // piston ring seals
    [-0.05, 0.056].forEach((x) => { const s = own(K, "bearings", new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.0014, 6, 28), ironDk), bsSpin); s.rotation.y = Math.PI / 2; s.position.x = x; });
    // oil film glow
  }
  const oilGlow = own(K, "bearings", new THREE.Mesh(new THREE.CylinderGeometry(0.0106, 0.0106, 0.08, 24, 1, true), glowMat(0xfacc15, 0.0)), rootG);
  oilGlow.rotation.z = Math.PI / 2; oilGlow.position.set(0, AY, 0);

  // ── compressor housing (part "compressorHousing") ──
  const cg = K.group("compressorHousing"); rootG.add(cg);
  const CX = 0.15;
  voluteX(K, "compressorHousing", cg, alu, CX, AY, 0, { a0: 1.25 + 0.6, a1: 1.25 + 0.6 + TAU * 0.97, Rc0: 0.08, Rc1: 0.112, rs0: 0.016, rs1: 0.04, axial: 1.2, openWin: [-0.55, 1.25] });
  ringX(K, "compressorHousing", cg, 0.03, 0.084, aluDk, CX - 0.046, AY, 0);
  {
    // axial air inlet bell toward +X
    const inl = own(K, "compressorHousing", new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.04, 0.05, 40, 1, true), DS(alu)), cg);
    inl.rotation.z = Math.PI / 2; inl.position.set(CX + 0.062, AY, 0);
    const lip = own(K, "compressorHousing", new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.004, 8, 40), aluDk), cg);
    lip.rotation.y = Math.PI / 2; lip.position.set(CX + 0.087, AY, 0);
    // recirculation slots hint
    // compressed-air outlet: tangential duct upward at the big end of the scroll
    const a = 1.25 + 0.6 + TAU * 0.97; const Rc = 0.112;
    const py = AY + Rc * Math.sin(a), pz = Rc * Math.cos(a);
    const dir = new THREE.Vector3(0, Math.cos(a), -Math.sin(a)); // tangent direction
    const d0 = new THREE.Vector3(CX, py, pz), d1 = d0.clone().addScaledVector(dir, 0.07);
    rod(cg, K, "compressorHousing", d0.toArray(), d1.toArray(), 0.03, alu, 28);
    const fl = rod(cg, K, "compressorHousing", d1.toArray(), d1.clone().addScaledVector(dir, 0.01).toArray(), 0.038, aluDk, 28);
  }

  // ── compressor impeller (part "compressorWheel") ──
  const cwSpin = grp(rootG, CX, AY, 0);
  {
    const hub = own(K, "compressorWheel", new THREE.Mesh(lathe([[0, -0.03], [0.04, -0.03], [0.041, -0.024], [0.03, -0.012], [0.02, 0.006], [0.012, 0.024], [0.008, 0.04], [0, 0.04]], 48), DS(billetDk)), cwSpin);
    hub.rotation.z = -Math.PI / 2;
    for (let i = 0; i < 6; i++) {
      const b = bladeX(K, "compressorWheel", cwSpin, billet, { x0: -0.026, x1: 0.038, rIn0: 0.038, rIn1: 0.009, rOut0: 0.064, rOut1: 0.03, thick: 0.0018, curve: -0.5, back: 0.35 });
      b.rotation.x = (i / 6) * TAU;
      const s = bladeX(K, "compressorWheel", cwSpin, billet, { x0: -0.026, x1: 0.012, rIn0: 0.038, rIn1: 0.021, rOut0: 0.064, rOut1: 0.044, thick: 0.0016, curve: -0.42, back: 0.2 });
      s.rotation.x = (i / 6) * TAU + TAU / 12;
    }
    const nut = own(K, "compressorWheel", new THREE.Mesh(cyl(0.007, 0.009, 6), nutMat), cwSpin); nut.rotation.z = Math.PI / 2; nut.position.x = 0.044;
  }

  // ── wastegate actuator (part "actuator"): canister, diaphragm, spring, threaded rod ──
  const ag = K.group("actuator"); rootG.add(ag);
  const ACX = 0.1, ACY = AY + 0.2, ACZ = -0.07;   // canister centre; axis along X
  let rodSlide;
  {
    // bracket from compressor housing up to the canister
    bx(K, "actuator", ag, 0.05, 0.008, 0.03, aluDk, CX - 0.01, AY + 0.13, -0.075);
    rod(ag, K, "actuator", [CX - 0.02, AY + 0.1, -0.1], [CX - 0.02, AY + 0.132, -0.078], 0.006, aluDk);
    rod(ag, K, "actuator", [ACX + 0.03, ACY - 0.036, ACZ], [CX - 0.01, AY + 0.132, -0.075], 0.005, aluDk);
    bolt(K, "actuator", ag, boltMat, 0.004, 0.006, CX - 0.01, AY + 0.134, -0.075, "y");
    // canister: two pressed-steel cups joined at the diaphragm rim
    const cupA = own(K, "actuator", new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.03, 0.026, 40), canMat), ag); cupA.rotation.z = Math.PI / 2; cupA.position.set(ACX - 0.013, ACY, ACZ);
    const cupB = own(K, "actuator", new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.036, 0.026, 40), canDk), ag); cupB.rotation.z = Math.PI / 2; cupB.position.set(ACX + 0.013, ACY, ACZ);
    const rim = own(K, "actuator", new THREE.Mesh(new THREE.TorusGeometry(0.0365, 0.003, 8, 48), studMat), ag); rim.rotation.y = Math.PI / 2; rim.position.set(ACX, ACY, ACZ);
    // diaphragm (rubber) inside, visible as a disc at the rim plane
    const dia = own(K, "actuator", new THREE.Mesh(cyl(0.034, 0.002, 40), P(0x374151, { roughness: 0.9 })), ag); dia.rotation.z = Math.PI / 2; dia.position.set(ACX, ACY, ACZ);
    // boost pressure nipple on the +X cup, hose to compressor outlet
    const nip = own(K, "actuator", new THREE.Mesh(cyl(0.005, 0.018, 14), rodMat), ag); nip.rotation.z = Math.PI / 2; nip.position.set(ACX + 0.034, ACY + 0.012, ACZ);
    polyTube(K, "actuator", ag, [[ACX + 0.043, ACY + 0.012, ACZ], [ACX + 0.08, ACY - 0.02, ACZ - 0.02], [CX + 0.02, AY + 0.15, -0.1], [CX + 0.0, AY + 0.2, -0.13]], 0.0035, hoseMat);
    // internal spring hint: coil on −X side
    const spr = own(K, "actuator", new THREE.Mesh(helix(0.018, 0.022, 4, 0.0016), rodMat), ag); spr.rotation.z = Math.PI / 2; spr.position.set(ACX - 0.024, ACY, ACZ);
    // rod guide boss
    const gb = own(K, "actuator", new THREE.Mesh(cyl(0.009, 0.014, 16), canDk), ag); gb.rotation.z = Math.PI / 2; gb.position.set(ACX - 0.032, ACY, ACZ);
  }
  rodSlide = grp(ag, 0, 0, 0);

  // ── wastegate linkage & flapper (part "wastegate") ──
  const wg = K.group("wastegate"); rootG.add(wg);
  const PIV = [-0.215, AY + 0.052, -0.03]; // flapper shaft pivot on turbine outlet
  const crankG = grp(wg, PIV[0], PIV[1], PIV[2]);
  {
    // flapper shaft through the turbine outlet wall
    const fs = own(K, "wastegate", new THREE.Mesh(cyl(0.004, 0.05, 12), rodMat), wg); fs.rotation.x = Math.PI / 2; fs.position.set(PIV[0], PIV[1], PIV[2] + 0.02);
    // crank arm from shaft up toward the rod end
    bx(K, "wastegate", crankG, 0.008, 0.05, 0.004, rodMat, 0, 0.024, -0.012);
    const pin = own(K, "wastegate", new THREE.Mesh(cyl(0.0035, 0.01, 12), nutMat), crankG); pin.rotation.x = Math.PI / 2; pin.position.set(0, 0.047, -0.012);
    // flapper disc inside the turbine outlet, on an arm from the shaft
    const arm = bx(K, "wastegate", crankG, 0.006, 0.03, 0.004, flapMat, 0.0, -0.012, 0.03);
    const flap = own(K, "wastegate", new THREE.Mesh(cyl(0.02, 0.004, 32), flapMat), crankG); flap.rotation.x = Math.PI / 2; flap.position.set(0.012, -0.03, 0.03);
    // bypass port boss on the turbine housing outlet
    const bp = own(K, "wastegate", new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.012, 28, 1, true), DS(ironDk)), wg);
    bp.position.set(TX - 0.07, AY + 0.0, 0.0); bp.rotation.z = Math.PI / 2;
  }
  // actuator rod: from canister (−X end) to crank pin. Built as a group that slides along X.
  const rodG = grp(rodSlide);
  {
    const x0 = ACX - 0.04, x1 = PIV[0] + 0.0;
    const r = own(K, "wastegate", new THREE.Mesh(cyl(0.0032, Math.abs(x0 - x1) - 0.012, 12), rodMat), rodG);
    r.rotation.z = Math.PI / 2; r.position.set((x0 + x1) / 2 + 0.004, ACY, ACZ - 0.0);
    // threaded portion with adjuster nuts near the rod end
    const thr = own(K, "wastegate", new THREE.Mesh(cyl(0.0036, 0.03, 12), studMat), rodG); thr.rotation.z = Math.PI / 2; thr.position.set(x1 + 0.02, ACY, ACZ);
    [-0.006, 0.006].forEach((d) => { const n = own(K, "wastegate", new THREE.Mesh(cyl(0.006, 0.004, 6), nutMat), rodG); n.rotation.z = Math.PI / 2; n.position.set(x1 + 0.02 + d, ACY, ACZ); });
    // rod end (clevis) to crank pin; the crank pin is at different Y/Z, so add a drop link
    const clevis = bx(K, "wastegate", rodG, 0.012, 0.008, 0.008, rodMat, x1 + 0.004, ACY, ACZ);
  }
  // drop link from rod end down to crank pin (moves with rod, pivots) — attach to rodG
  const link = rod(rodG, K, "wastegate", [PIV[0] + 0.004, ACY, ACZ], [PIV[0], PIV[1] + 0.047, PIV[2] - 0.012], 0.003, rodMat);

  // ── gas flow arrows ──
  const flowEx = [], flowIn = [];
  K.flow({ pts: [[TX, AY - 0.2, -0.1], [TX, AY - 0.13, -0.12], [TX, AY - 0.05, -0.12], [TX - 0.005, AY + 0.02, -0.1], [TX - 0.01, AY + 0.0, -0.07]], c0: 0xf97316, n: 16, speed: 0.25, size: 0.014, parent: rootG, active: () => flowState.exh });
  K.flow({ pts: [[TX - 0.05, AY, 0], [TX - 0.1, AY, 0], [TX - 0.17, AY, 0]], c0: 0xef4444, n: 10, speed: 0.25, size: 0.014, parent: rootG, active: () => flowState.exh * (1 - flowState.wg) });
  K.flow({ pts: [[CX + 0.16, AY, 0], [CX + 0.1, AY, 0], [CX + 0.04, AY, 0]], c0: 0x60a5fa, n: 10, speed: 0.25, size: 0.014, parent: rootG, active: () => flowState.air });
  K.flow({ pts: [[CX, AY + 0.1, -0.06], [CX, AY + 0.16, -0.1], [CX, AY + 0.22, -0.14]], c0: 0x38bdf8, n: 10, speed: 0.25, size: 0.014, parent: rootG, active: () => flowState.air });
  K.flow({ pts: [[0, AY + 0.17, -0.08], [0, AY + 0.12, -0.02], [0, AY + 0.06, -0.004], [0, AY - 0.06, -0.004], [0, AY - 0.12, -0.004]], c0: 0xfacc15, n: 10, speed: 0.2, size: 0.01, parent: rootG, active: () => flowState.oil });
  const flowState = { exh: 1, air: 1, oil: 1, wg: 0 };
  const bpFlow = K;

  const lb = [
    mkLabel35(K.root, "1 · EXHAUST GAS ENTERS THE TURBINE SCROLL", "#38bdf8", 0.0, 0.42, 0.0, 0.2),
    mkLabel35(K.root, "2 · RADIAL-INFLOW TURBINE WHEEL SPINS", "#a3e635", 0.0, 0.42, 0.0, 0.2),
    mkLabel35(K.root, "3 · COMMON SHAFT DRIVES THE COMPRESSOR", "#fb923c", 0.0, 0.42, 0.0, 0.2),
    mkLabel35(K.root, "4 · IMPELLER COMPRESSES INTAKE AIR (BOOST)", "#f43f5e", 0.0, 0.42, 0.0, 0.2),
    mkLabel35(K.root, "5 · BOOST PUSHES THE ACTUATOR DIAPHRAGM", "#fbbf24", 0.0, 0.42, 0.0, 0.2),
    mkLabel35(K.root, "6 · WASTEGATE OPENS, EXHAUST BYPASSES", "#a855f7", 0.0, 0.42, 0.0, 0.2),
  ];
  const hud = makeTurboHud();
  const CAMS = [
    [[-0.1, 0.0, -0.02], 0.56, [-0.45, 0.25, 0.86]],
    [[-0.15, 0.02, 0.0], 0.42, [-0.6, 0.2, 0.78]],
    [[0.0, 0.02, 0.0], 0.42, [0.3, 0.25, 0.92]],
    [[0.15, 0.02, 0.0], 0.44, [0.65, 0.2, 0.74]],
    [[0.02, 0.16, -0.05], 0.46, [0.35, 0.3, 0.88]],
    [[-0.12, 0.06, -0.02], 0.54, [-0.4, 0.3, 0.86]],
  ];
  let prevT = null, ang = 0;
  return {
    K, deskLift: 0.06, closeup: "turbineWheel", closeDir: [0.6, 0.3, 1.6], steps: TB_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      turbineHousing: [-0.12, 0, 0], turbineWheel: [-0.07, 0.02, 0.06], bearingHousing: [0, -0.08, -0.04], bearings: [0, 0.07, 0.02],
      compressorHousing: [0.12, 0, 0], compressorWheel: [0.07, 0.02, 0.06], actuator: [0.02, 0.1, -0.04], wastegate: [-0.06, 0.06, 0.04],
    },
    animate(t) {
      const p = ((t % TB_T) + TB_T) % TB_T, S = tbState(p), ph = S.ph;
      const dt = prevT == null ? 0 : Math.min(0.1, Math.max(-0.1, t - prevT)); prevT = t;
      ang += dt * 14 * S.speed;
      twSpin.rotation.x = ang; cwSpin.rotation.x = ang; bsSpin.rotation.x = ang;
      rodSlide.position.x = -0.014 * S.wg;
      crankG.rotation.z = 0.55 * S.wg;
      oilGlow.material.opacity = 0.35 * S.oil;
      flowState.exh = S.exh; flowState.air = S.air; flowState.oil = S.oil; flowState.wg = S.wg;
      fadeLb35(lb, ph); fitLabels35(lb, ph);
      hud.draw(p);
    },
  };
}

// ═════════════════════════════════════════════════════════════════════════
// 🚲 #129 雙離合器自手排變速箱 Dual-Clutch Transmission (DCT): Concentric Shafts & Pre-Selection
// cutaway bellhousing & gearbox case, flywheel, concentric wet dual-clutch pack (outer K1 odd-gear drum & inner K2
// even-gear drum with friction & steel plates, hydraulic apply pistons), coaxial solid inner input shaft (1-3-5-7)
// nested inside the hollow outer input shaft (2-4-6-R), two parallel output/lay shafts with helical gear pairs,
// synchroniser sleeves, shift forks & rails, output pinion to the differential. Shaft axes = X. Cutaway on +Z.
// ═════════════════════════════════════════════════════════════════════════
export function buildDualClutchDct() {
  const K = new Kit();
  const rootG = grp(K.root, 0, -0.02, 0);
  const caseMat = P(0xaeb5bd, { metalness: 0.8, roughness: 0.5, transparent: true, opacity: 0.42, depthWrite: false });
  const caseSolid = P(0x9aa3ad, { metalness: 0.8, roughness: 0.5 });
  const caseDk = P(0x6b7280, { metalness: 0.75, roughness: 0.58 });
  const flyMat = P(0x6b7280, { metalness: 0.9, roughness: 0.45 });
  const drumMat = P(0x8b939d, { metalness: 1, roughness: 0.36 });
  const drumK1 = P(0x7d8792, { metalness: 1, roughness: 0.38 });
  const drumK2 = P(0x9aa3ad, { metalness: 1, roughness: 0.32 });
  const fricMat = P(0x8a5a34, { roughness: 0.85 });
  const steelPl = P(0xd1d5db, { metalness: 1, roughness: 0.25 });
  const pistMat = P(0xb45309, { metalness: 0.8, roughness: 0.4 });
  const shaftMat = P(0xd1d5db, { metalness: 1, roughness: 0.22 });
  const shaftIn = P(0x93c5fd, { metalness: 0.9, roughness: 0.28 });
  const shaftOut = P(0xfcd34d, { metalness: 0.9, roughness: 0.3 });
  const gearOdd = P(0x60a5fa, { metalness: 0.9, roughness: 0.32 });
  const gearEven = P(0xf59e0b, { metalness: 0.9, roughness: 0.34 });
  const gearOut = P(0xaeb6bf, { metalness: 1, roughness: 0.3 });
  const syncMat = P(0xc9a24a, { metalness: 1, roughness: 0.35 });
  const sleeveMat = P(0xe5e7eb, { metalness: 1, roughness: 0.24 });
  const forkMat = P(0x4b5563, { metalness: 0.8, roughness: 0.45 });
  const brgMat = P(0x9ca3af, { metalness: 1, roughness: 0.28 });
  const ballMat = P(0xf3f4f6, { metalness: 1, roughness: 0.1 });
  const boltMat = P(0x3f4650, { metalness: 1, roughness: 0.4 });
  const diffMat = P(0x8d959e, { metalness: 1, roughness: 0.36 });
  const tcuMat = P(0x1f2937, { roughness: 0.5 });

  const IY = 0.06;                 // input axis height
  const O1 = [IY - 0.075, -0.055]; // output shaft 1 (y,z) — odd gears
  const O2 = [IY - 0.075, 0.055];  // output shaft 2 (y,z) — even gears
  const CUT = [Math.PI * 1.08, Math.PI * 1.92]; // removed front sector for case shells (phi from +Z toward +Y)

  // ── gearbox case & bellhousing (part "case") ──
  const cg = K.group("case"); rootG.add(cg);
  {
    // bellhousing: flared cone from engine side (−X) to gearbox
    const bell = own(K, "case", new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 0.12, 56, 1, true, Math.PI / 2 - CUT[1], TAU - (CUT[1] - CUT[0])), DS(caseMat)), cg);
    bell.rotation.z = -Math.PI / 2; bell.position.set(-0.3, IY - 0.03, 0);
    const fl = ringX(K, "case", cg, 0.19, 0.205, caseSolid, -0.36, IY - 0.03, 0, CUT[1], TAU - (CUT[1] - CUT[0]));
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; if (a > CUT[0] && a < CUT[1]) continue; bolt(K, "case", cg, boltMat, 0.005, 0.007, -0.362, IY - 0.03 + 0.197 * Math.sin(a), 0.197 * Math.cos(a), "-x"); }
    // main gearbox case: rounded box-like shell, open at the front
    shellX(K, "case", cg, 0.15, 0.36, caseMat, -0.06, IY - 0.03, 0, CUT[1], TAU - (CUT[1] - CUT[0]), 56);
    ringX(K, "case", cg, 0.0, 0.15, caseMat, 0.12, IY - 0.03, 0, CUT[1], TAU - (CUT[1] - CUT[0]));
    // ribs on the case
    for (let i = 0; i < 7; i++) { const a = CUT[1] + 0.3 + i * 0.62; if (a > TAU + CUT[0]) break; const rb = bx(K, "case", cg, 0.34, 0.006, 0.008, caseSolid, -0.06, IY - 0.03 + 0.152 * Math.sin(a), 0.152 * Math.cos(a)); rb.rotation.x = a; }
    // rear cover & mounts
    bx(K, "case", cg, 0.03, 0.05, 0.06, caseSolid, 0.135, IY - 0.1, -0.1);
    // mechatronic / TCU unit on top with valve body
    bx(K, "case", cg, 0.12, 0.03, 0.08, tcuMat, -0.1, IY + 0.135, -0.03);
    bx(K, "case", cg, 0.1, 0.012, 0.06, P(0x374151, { roughness: 0.5 }), -0.1, IY + 0.156, -0.03);
    for (let i = 0; i < 4; i++) cylY(K, "case", cg, 0.006, 0.012, caseDk, -0.14 + i * 0.026, IY + 0.166, -0.03, 12);
    // bearing seats in the case end wall for the three shafts
    [[IY, 0], O1, O2].forEach(([y, z]) => ringX(K, "case", cg, 0.012, 0.022, caseDk, 0.118, y, z));
  }

  // ── flywheel & dual-mass damper (part "flywheel") ──
  const fwSpin = grp(rootG, 0, IY, 0);
  {
    const fw = own(K, "flywheel", new THREE.Mesh(cyl(0.125, 0.018, 56), flyMat), fwSpin); fw.rotation.z = Math.PI / 2; fw.position.x = -0.335;
    const rg = own(K, "flywheel", new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.014, 96, 1, true), DS(P(0x4b5563, { metalness: 1, roughness: 0.5 }))), fwSpin); rg.rotation.z = Math.PI / 2; rg.position.x = -0.335;
    for (let i = 0; i < 72; i++) { const a = (i / 72) * TAU; const t = bx(K, "flywheel", fwSpin, 0.012, 0.004, 0.003, flyMat, -0.335, 0.131 * Math.sin(a), 0.131 * Math.cos(a)); t.rotation.x = a; }
    // drive plate connecting flywheel to clutch input hub
    const dp = own(K, "flywheel", new THREE.Mesh(cyl(0.07, 0.006, 40), steelPl), fwSpin); dp.rotation.z = Math.PI / 2; dp.position.x = -0.322;
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; const s = own(K, "flywheel", new THREE.Mesh(cyl(0.012, 0.012, 12), P(0x16a34a, { roughness: 0.6 })), fwSpin); s.rotation.z = Math.PI / 2; s.position.set(-0.318, 0.085 * Math.sin(a), 0.085 * Math.cos(a)); }
    cylX(K, "flywheel", fwSpin, 0.014, 0.03, shaftMat, -0.35, 0, 0);
  }

  // ── dual clutch pack (part "dualClutch") ──
  const k1Spin = grp(rootG, 0, IY, 0), k2Spin = grp(rootG, 0, IY, 0);
  const k1Plates = [], k2Plates = [];
  {
    const dg = K.group("dualClutch"); rootG.add(dg);
    // outer K1 drum (odd gears): basket open toward +X, driven by flywheel through the input hub
    shellX(K, "dualClutch", k1Spin, 0.1, 0.07, drumK1, -0.275, 0, 0, Math.PI * 1.1, Math.PI * 1.8, 56);
    ringX(K, "dualClutch", k1Spin, 0.03, 0.1, drumK1, -0.31, 0, 0);
    // inner K2 drum
    shellX(K, "dualClutch", k2Spin, 0.066, 0.06, drumK2, -0.272, 0, 0, Math.PI * 1.1, Math.PI * 1.8, 48);
    ringX(K, "dualClutch", k2Spin, 0.02, 0.066, drumK2, -0.302, 0, 0);
    // plate stacks: alternating friction plates & steel plates
    for (let i = 0; i < 4; i++) {
      const x = -0.296 + i * 0.012;
      const f = ringX(K, "dualClutch", i % 2 ? k1Spin : fwSpin, 0.07, 0.096, i % 2 ? steelPl : fricMat, x, 0, 0, Math.PI * 1.1, Math.PI * 1.8);
      k1Plates.push({ m: f, x });
      const f2 = ringX(K, "dualClutch", i % 2 ? k2Spin : k1Spin, 0.036, 0.062, i % 2 ? steelPl : fricMat, x + 0.003, 0, 0, Math.PI * 1.1, Math.PI * 1.8);
      k2Plates.push({ m: f2, x: x + 0.003 });
    }
    // hydraulic apply pistons behind each pack
    const p1 = ringX(K, "dualClutch", dg, 0.068, 0.094, pistMat, -0.306, 0, 0, Math.PI * 1.1, Math.PI * 1.8); k1Plates.push({ m: p1, x: -0.306, piston: true });
    const p2 = ringX(K, "dualClutch", dg, 0.034, 0.06, pistMat, -0.309, 0, 0, Math.PI * 1.1, Math.PI * 1.8); k2Plates.push({ m: p2, x: -0.309, piston: true });
    // clutch hub / input carrier from flywheel
    cylX(K, "dualClutch", fwSpin, 0.026, 0.02, drumMat, -0.312, 0, 0);
    // return springs (coil) hints
  }

  // ── concentric input shafts (part "inputShafts") ──
  const inSpin = grp(rootG, 0, IY, 0);   // inner solid shaft (odd) — turns with K1
  const outSpin = grp(rootG, 0, IY, 0);  // outer hollow shaft (even) — turns with K2
  {
    // inner solid shaft: from clutch to the far end, carries gears 1,3,5
    cylX(K, "inputShafts", inSpin, 0.009, 0.36, shaftIn, -0.1, 0, 0, 24);
    // outer hollow shaft: tube around the inner shaft, from clutch to mid gearbox, carries gears 2,4,6
    const tube = own(K, "inputShafts", new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.2, 32, 1, true), DS(shaftOut)), outSpin);
    tube.rotation.z = Math.PI / 2; tube.position.x = -0.14;
    // colour bands / splines at clutch ends
    cylX(K, "inputShafts", inSpin, 0.0105, 0.02, shaftIn, -0.29, 0, 0, 16);
    cylX(K, "inputShafts", outSpin, 0.0175, 0.018, shaftOut, -0.255, 0, 0, 16);
    // needle bearing between the two shafts
    bearingX(K, "inputShafts", rootG, 0.0095, 0.0155, 0.012, -0.05, IY, 0, brgMat, ballMat);
    bearingX(K, "inputShafts", rootG, 0.0165, 0.026, 0.012, 0.1, IY, 0, brgMat, ballMat);
  }

  // ── gear pairs ──
  // positions along X: gear 2, 4, 6 on outer shaft; gears 1,3,5 on inner shaft beyond outer shaft end
  const G = {
    g2: { x: -0.2, z: 30, m: 0.0026 }, g4: { x: -0.14, z: 24, m: 0.0026 }, g6: { x: -0.08, z: 20, m: 0.0026 },
    g1: { x: -0.005, z: 34, m: 0.0026 }, g3: { x: 0.05, z: 27, m: 0.0026 }, g5: { x: 0.095, z: 22, m: 0.0026 },
  };
  const pitchR = (g) => (g.z * g.m) / 2;
  const oddGears = [], evenGears = [];
  for (const k of ["g2", "g4", "g6"]) { const g = G[k]; const gg = gearX(K, "inputShafts", outSpin, g.z, g.m, 0.016, gearEven, g.x, 0, 0, 0.016, 0.35); evenGears.push(gg); }
  for (const k of ["g1", "g3", "g5"]) { const g = G[k]; const gg = gearX(K, "inputShafts", inSpin, g.z, g.m, 0.016, gearOdd, g.x, 0, 0, 0.009, 0.35); oddGears.push(gg); }

  // output shafts
  const o1Spin = grp(rootG, 0, O1[0], O1[1]);
  const o2Spin = grp(rootG, 0, O2[0], O2[1]);
  const o1Gears = [], o2Gears = [];
  cylX(K, "oddShaft", o1Spin, 0.009, 0.36, shaftMat, -0.06, 0, 0, 24);
  cylX(K, "evenShaft", o2Spin, 0.009, 0.36, shaftMat, -0.06, 0, 0, 24);
  // centre distance
  const cd1 = Math.hypot(IY - O1[0], O1[1]);
  // driven gears: free-running on output shafts (rotate with their mesh). Sizes chosen to mesh: r_driven = cd − r_driver
  const mkDriven = (shaftSpin, src, mat, part) => {
    const r = cd1 - pitchR(src) + src.m * 0.0;
    const z = Math.max(10, Math.round((2 * r) / src.m));
    const gg = gearX(K, part, shaftSpin, z, src.m, 0.015, mat, src.x, 0, 0, 0.012, -0.35);
    return { gg, z, r: (z * src.m) / 2 };
  };
  const d2 = mkDriven(o2Spin, G.g2, gearOut, "evenShaft"), d4 = mkDriven(o2Spin, G.g4, gearOut, "evenShaft"), d6 = mkDriven(o2Spin, G.g6, gearOut, "evenShaft");
  const d1 = mkDriven(o1Spin, G.g1, gearOut, "oddShaft"), d3 = mkDriven(o1Spin, G.g3, gearOut, "oddShaft"), d5 = mkDriven(o1Spin, G.g5, gearOut, "oddShaft");
  o2Gears.push(d2, d4, d6); o1Gears.push(d1, d3, d5);
  // output pinions at the rear end of each output shaft, meshing with the differential ring gear
  const pin1 = gearX(K, "oddShaft", o1Spin, 14, 0.003, 0.016, gearOdd, 0.1, 0, 0, 0.009, 0.3);
  const pin2 = gearX(K, "evenShaft", o2Spin, 14, 0.003, 0.016, gearEven, 0.1, 0, 0, 0.009, 0.3);
  [[o1Spin, O1], [o2Spin, O2]].forEach(([s, O], i) => {
    bearingX(K, i ? "evenShaft" : "oddShaft", rootG, 0.0095, 0.019, 0.01, -0.225, O[0], O[1], brgMat, ballMat);
    bearingX(K, i ? "evenShaft" : "oddShaft", rootG, 0.0095, 0.019, 0.01, 0.112, O[0], O[1], brgMat, ballMat);
  });

  // synchronisers: sleeves between gear pairs on output shafts
  const syncs = {};
  function sync(part, shaftSpin, x, r, key) {
    const g = grp(shaftSpin, x, 0, 0);
    const hub = own(K, part, new THREE.Mesh(cyl(r * 0.8, 0.008, 28), syncMat), g); hub.rotation.z = Math.PI / 2;
    const sleeve = grp(g);
    const sl = own(K, part, new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.012, 36, 1, true), DS(sleeveMat)), sleeve); sl.rotation.z = Math.PI / 2;
    for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; const t = bx(K, part, sleeve, 0.012, 0.003, 0.0025, sleeveMat, 0, (r + 0.0015) * Math.sin(a), (r + 0.0015) * Math.cos(a)); t.rotation.x = a; }
    // brass blocker rings on both sides
    [-1, 1].forEach((s) => { const b = own(K, part, new THREE.Mesh(new THREE.CylinderGeometry(r * 0.86, r * 0.8, 0.005, 28, 1, true), DS(syncMat)), g); b.rotation.z = Math.PI / 2; b.position.x = s * 0.009; });
    syncs[key] = sleeve;
    return g;
  }
  sync("evenShaft", o2Spin, -0.17, 0.03, "s24");
  sync("evenShaft", o2Spin, -0.11, 0.032, "s6");
  sync("oddShaft", o1Spin, 0.022, 0.028, "s13");
  sync("oddShaft", o1Spin, 0.072, 0.034, "s5");

  // ── shift forks & rails (part "shiftForks") ──
  const fg = K.group("shiftForks"); rootG.add(fg);
  const forks = {};
  function fork(x, O, key, railY) {
    const g = grp(fg, x, 0, 0);
    // rail along X above the shafts
    // fork: arc around the sleeve groove, from rail down
    const pts = [];
    for (let i = 0; i <= 20; i++) { const a = Math.PI * 0.15 + (i / 20) * Math.PI * 1.1; pts.push([0, O[0] + 0.036 * Math.sin(a) * 1.0, O[1] + 0.036 * Math.cos(a)]); }
    polyTube(K, "shiftForks", g, pts, 0.0035, forkMat);
    rod(g, K, "shiftForks", [0, O[0] + 0.036 * Math.sin(Math.PI * 0.15), O[1] + 0.036 * Math.cos(Math.PI * 0.15)], [0, railY, O[1] * 0.6], 0.0035, forkMat);
    forks[key] = g;
    return g;
  }
  const RAIL_Y = IY + 0.075;
  cylX(K, "shiftForks", fg, 0.004, 0.34, shaftMat, -0.05, RAIL_Y, -0.035, 12);
  cylX(K, "shiftForks", fg, 0.004, 0.34, shaftMat, -0.05, RAIL_Y, 0.035, 12);
  fork(-0.17, O2, "s24", RAIL_Y);
  fork(-0.11, O2, "s6", RAIL_Y);
  fork(0.022, O1, "s13", RAIL_Y);
  fork(0.072, O1, "s5", RAIL_Y);
  // shift actuators (hydraulic pistons) on the rails
  [-0.035, 0.035].forEach((z) => { cylX(K, "shiftForks", fg, 0.011, 0.03, caseDk, 0.1, RAIL_Y, z, 16); });

  // ── differential (part "differential") ──
  const dfSpin = grp(rootG, 0, O1[0] - 0.07, 0);
  {
    const ring = gearX(K, "differential", dfSpin, 58, 0.003, 0.014, diffMat, 0.1, 0, 0, 0.05, 0.3);
    const cage = own(K, "differential", new THREE.Mesh(new THREE.SphereGeometry(0.046, 32, 20, 0, TAU, 0.6, Math.PI - 1.2), DS(diffMat)), dfSpin);
    cage.rotation.z = Math.PI / 2; cage.position.x = 0.1;
    cylX(K, "differential", dfSpin, 0.012, 0.2, shaftMat, 0.1, 0, 0, 20);
    bearingX(K, "differential", rootG, 0.03, 0.04, 0.012, 0.052, O1[0] - 0.07, 0, brgMat, ballMat);
    bearingX(K, "differential", rootG, 0.03, 0.04, 0.012, 0.15, O1[0] - 0.07, 0, brgMat, ballMat);
  }

  const lb = [
    mkLabel35(K.root, "1 · K1 ENGAGED: POWER THROUGH ODD SHAFT, 1ST", "#38bdf8", -0.08, 0.4, 0.0, 0.2),
    mkLabel35(K.root, "2 · 2ND PRE-SELECTED ON THE IDLE EVEN SHAFT", "#a3e635", -0.08, 0.4, 0.0, 0.2),
    mkLabel35(K.root, "3 · K1 OPENS, K2 CLOSES: SHIFT TO 2ND", "#fb923c", -0.08, 0.4, 0.0, 0.2),
    mkLabel35(K.root, "4 · 3RD PRE-SELECTED ON THE IDLE ODD SHAFT", "#f43f5e", -0.08, 0.4, 0.0, 0.2),
    mkLabel35(K.root, "5 · K2 OPENS, K1 CLOSES: SHIFT TO 3RD", "#fbbf24", -0.08, 0.4, 0.0, 0.2),
    mkLabel35(K.root, "6 · OUTPUT SHAFTS DRIVE THE DIFFERENTIAL", "#a855f7", -0.08, 0.4, 0.0, 0.2),
  ];
  const hud = makeDctHud();
  const CAMS = [
    [[-0.26, 0.04, 0.0], 0.5, [-0.5, 0.25, 0.84]],
    [[-0.12, 0.0, 0.0], 0.5, [0.35, 0.3, 0.88]],
    [[-0.24, 0.04, 0.0], 0.46, [-0.35, 0.25, 0.9]],
    [[-0.02, 0.0, 0.0], 0.48, [0.4, 0.3, 0.86]],
    [[-0.22, 0.04, 0.0], 0.5, [-0.3, 0.3, 0.9]],
    [[0.06, -0.04, 0.0], 0.54, [0.5, 0.25, 0.84]],
  ];
  let prevT = null, aIn = 0;
  return {
    K, deskLift: 0.06, closeup: "dualClutch", closeDir: [0.6, 0.3, 1.6], steps: DCT_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      case: [0, 0.02, -0.12], flywheel: [-0.12, 0, 0], dualClutch: [-0.07, 0.05, 0.05], inputShafts: [0, 0.1, 0],
      oddShaft: [0, -0.06, -0.1], evenShaft: [0, -0.06, 0.1], shiftForks: [0, 0.12, 0], differential: [0.08, -0.08, 0],
    },
    animate(t) {
      const p = ((t % DCT_T) + DCT_T) % DCT_T, S = dctState(p), ph = S.ph;
      const dt = prevT == null ? 0 : Math.min(0.1, Math.max(-0.1, t - prevT)); prevT = t;
      aIn += dt * 3.2;
      fwSpin.rotation.x = aIn;
      // clutch drums follow the engine when engaged, otherwise follow their shaft
      const oddA = aIn, evenA = aIn;
      inSpin.rotation.x = oddA; outSpin.rotation.x = evenA;
      k1Spin.rotation.x = S.k1 > 0.5 ? aIn : aIn;
      k2Spin.rotation.x = aIn;
      // clutch plate squeeze
      k1Plates.forEach((q, i) => { q.m.position.x = q.x + (q.piston ? 0.004 : 0.0008 * i) * S.k1; });
      k2Plates.forEach((q, i) => { q.m.position.x = q.x + (q.piston ? 0.004 : 0.0008 * i) * S.k2; });
      // output shafts: driven by engaged gear
      const rOdd = S.gear % 2 === 1 ? S.gear : S.gear - 1;
      o1Spin.rotation.x = -aIn * (S.k1 >= S.k2 ? 0.45 + 0.1 * Math.min(rOdd, 5) : 0.6);
      o2Spin.rotation.x = -aIn * (S.k2 > S.k1 ? 0.55 + 0.08 * S.gear : 0.62);
      dfSpin.rotation.x = aIn * 0.3;
      // synchroniser sleeves slide to pre-select
      const setS = (key, v) => { if (syncs[key]) syncs[key].position.x = v * 0.007; if (forks[key]) forks[key].position.x = v * 0.007; };
      setS("s13", S.selOdd);
      setS("s5", 0);
      setS("s24", S.selEven);
      setS("s6", 0);
      fadeLb35(lb, ph); fitLabels35(lb, ph);
      hud.draw(p);
    },
  };
}

// ═════════════════════════════════════════════════════════════════════════
// 🚲 #130 等速萬向接頭與傳動半軸 Rzeppa Constant-Velocity (CV) Ball Joint & Half-Shaft
// cutaway forged outer bell housing with 6 curved meridian ball tracks & splined wheel-hub stub axle, inner star race
// splined to the drive half-shaft, spherical ball cage with 6 windows holding 6 hardened chrome-steel balls in the
// homokinetic plane, ribbed accordion neoprene boot (cutaway) with stainless clamp bands, inner joint flange at the gearbox end.
// Shaft axis = X (straight). The outer stub articulates in the XY plane for steering / suspension angles.
// ═════════════════════════════════════════════════════════════════════════
export function buildCvConstantVelocityJoint() {
  const K = new Kit();
  const rootG = grp(K.root, 0.02, -0.01, 0);
  const bellMat = P(0x8d959e, { metalness: 1, roughness: 0.38 });
  const bellDk = P(0x5f6770, { metalness: 1, roughness: 0.48 });
  const trackMat = P(0x4b5563, { metalness: 1, roughness: 0.3 });
  const starMat = P(0xb8bec6, { metalness: 1, roughness: 0.28 });
  const cageMat = P(0xc9a24a, { metalness: 1, roughness: 0.34 });
  const ballMat = P(0xf1f5f9, { metalness: 1, roughness: 0.08 });
  const shaftMat = P(0x9ca3af, { metalness: 1, roughness: 0.3 });
  const splineMat = P(0xd1d5db, { metalness: 1, roughness: 0.22 });
  const bootMat = P(0x1f2329, { roughness: 0.85 });
  const bootIn = P(0x3a3f46, { roughness: 0.9 });
  const clampMat = P(0xe5e7eb, { metalness: 1, roughness: 0.2 });
  const nutMat = P(0xa16207, { metalness: 1, roughness: 0.35 });
  const greaseMat = P(0x3f3f46, { roughness: 0.4, transparent: true, opacity: 0.5 });
  const flangeMat = P(0x7c858f, { metalness: 1, roughness: 0.4 });

  const JX = 0.0; // joint centre
  const RB = 0.03; // ball centre radius
  const BALLR = 0.0125;

  // ── half-shaft (part "halfShaft") ──
  const hs = K.group("halfShaft"); rootG.add(hs);
  {
    cylX(K, "halfShaft", hs, 0.014, 0.34, shaftMat, -0.25, 0, 0, 32);
    // splined end entering the inner race
    cylX(K, "halfShaft", hs, 0.0115, 0.04, splineMat, -0.06, 0, 0, 24);
    for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU; const s = bx(K, "halfShaft", hs, 0.036, 0.0022, 0.0016, splineMat, -0.06, 0.0122 * Math.sin(a), 0.0122 * Math.cos(a)); s.rotation.x = a; }
    // circlip groove & damper weight
    const dm = own(K, "halfShaft", new THREE.Mesh(cyl(0.026, 0.03, 32), bellDk), hs); dm.rotation.z = Math.PI / 2; dm.position.x = -0.2;
    const clip = own(K, "halfShaft", new THREE.Mesh(new THREE.TorusGeometry(0.0125, 0.0015, 6, 24), splineMat), hs); clip.rotation.y = Math.PI / 2; clip.position.x = -0.043;
  }

  // ── inner joint / flange at gearbox end (part "innerJoint") ──
  const ij = K.group("innerJoint"); rootG.add(ij);
  {
    const fl = own(K, "innerJoint", new THREE.Mesh(cyl(0.05, 0.012, 6), flangeMat), ij); fl.rotation.z = Math.PI / 2; fl.position.x = -0.44;
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + Math.PI / 6; bolt(K, "innerJoint", ij, nutMat, 0.005, 0.008, -0.45, 0.038 * Math.sin(a), 0.038 * Math.cos(a), "-x"); }
    // tripod housing cup
    const cup = own(K, "innerJoint", new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.034, 0.07, 40, 1, true, Math.PI * 0.1, Math.PI * 1.35), DS(flangeMat)), ij);
    cup.rotation.z = -Math.PI / 2; cup.position.x = -0.4;
    ringX(K, "innerJoint", ij, 0.014, 0.035, flangeMat, -0.434, 0, 0);
    // tripod spider with 3 rollers
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU;
      const tr = cylX(K, "innerJoint", ij, 0.006, 0.03, splineMat, -0.4, 0.014 * Math.sin(a), 0.014 * Math.cos(a), 12);
      const rl = own(K, "innerJoint", new THREE.Mesh(cyl(0.012, 0.012, 20), starMat), ij); rl.position.set(-0.4, 0.026 * Math.sin(a), 0.026 * Math.cos(a)); rl.rotation.x = a + Math.PI / 2;
    }
    cylX(K, "innerJoint", ij, 0.014, 0.04, shaftMat, -0.41, 0, 0, 24);
    // small inner boot
    const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push([0.02 + 0.012 * Math.abs(Math.sin(u * Math.PI * 4)), -0.385 + u * 0.06]); }
    const ib = own(K, "innerJoint", new THREE.Mesh(lathe(pts, 32), bootMat), ij); ib.rotation.z = -Math.PI / 2;
  }

  // ── inner star race (part "innerRace") splined on half-shaft ──
  const irG = grp(rootG, JX, 0, 0);
  {
    const core = own(K, "innerRace", new THREE.Mesh(new THREE.SphereGeometry(0.0265, 40, 28), starMat), irG);
    // 6 lobes between tracks
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + TAU / 12;
      const lobe = own(K, "innerRace", new THREE.Mesh(new THREE.SphereGeometry(0.012, 16, 12), starMat), irG);
      lobe.scale.set(1.3, 1, 1); lobe.position.set(0, 0.02 * Math.sin(a), 0.02 * Math.cos(a));
    }
    // curved tracks: dark grooves along meridians (tubes following arcs in planes through X axis)
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      const pts = [];
      for (let k = 0; k <= 12; k++) { const th = -0.75 + (k / 12) * 1.5; pts.push([0.0275 * Math.sin(th), 0.0275 * Math.cos(th) * Math.sin(a), 0.0275 * Math.cos(th) * Math.cos(a)]); }
      polyTube(K, "innerRace", irG, pts, 0.0062, trackMat, false, 8);
    }
    // splined bore hint
    cylX(K, "innerRace", irG, 0.012, 0.03, bellDk, -0.012, 0, 0, 20);
  }

  // ── cage (part "cage") ──
  const cageG = grp(rootG, JX, 0, 0);
  {
    const cg = own(K, "cage", new THREE.Mesh(new THREE.SphereGeometry(0.0345, 48, 32, Math.PI * 0.95, Math.PI * 1.25, 0.42, Math.PI - 0.84), DS(cageMat)), cageG);
    // windows: dark frames represented by small boxes around each ball position — balls themselves show the windows
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      const w = own(K, "cage", new THREE.Mesh(new THREE.TorusGeometry(BALLR + 0.0015, 0.0016, 6, 20), cageMat), cageG);
      w.position.set(0, RB * Math.sin(a), RB * Math.cos(a));
      w.lookAt(new THREE.Vector3(0, RB * 3 * Math.sin(a), RB * 3 * Math.cos(a)));
    }
  }

  // ── balls (part "balls") ──
  const ballsG = grp(rootG, JX, 0, 0);
  const balls = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    const b = own(K, "balls", new THREE.Mesh(new THREE.SphereGeometry(BALLR, 28, 20), ballMat), ballsG);
    b.position.set(0, RB * Math.sin(a), RB * Math.cos(a));
    balls.push(b);
  }

  // ── outer bell housing & stub axle (part "outerRace") — articulates ──
  const outG = grp(rootG, JX, 0, 0);
  {
    // bell: spherical shell, mouth toward −X, cutaway front (+Z)
    const bell = own(K, "outerRace", new THREE.Mesh(new THREE.SphereGeometry(0.05, 48, 32, Math.PI * 0.02, Math.PI * 1.2, 0.25, Math.PI - 0.5), DS(bellMat)), outG);
    bell.rotation.y = 0;
    // outer surface ribs (forged)
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + TAU / 12;
      if (Math.cos(a) > 0.3) continue;
      const pts = [];
      for (let k = 0; k <= 10; k++) { const th = 0.35 + (k / 10) * 1.9; pts.push([0.051 * Math.cos(th), 0.051 * Math.sin(th) * Math.sin(a), 0.051 * Math.sin(th) * Math.cos(a)]); }
      polyTube(K, "outerRace", outG, pts, 0.003, bellDk);
    }
    // 6 curved meridian tracks inside the bell
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      const pts = [];
      for (let k = 0; k <= 14; k++) { const th = Math.PI * 0.55 + (k / 14) * Math.PI * 0.42; pts.push([0.0435 * Math.cos(th), 0.0435 * Math.sin(th) * Math.sin(a), 0.0435 * Math.sin(th) * Math.cos(a)]); }
      polyTube(K, "outerRace", outG, pts, 0.0065, trackMat, false, 8);
    }
    // closed end & stub axle toward +X with splines and thread
    const endc = own(K, "outerRace", new THREE.Mesh(new THREE.SphereGeometry(0.05, 40, 20, 0, TAU, 0, 0.55), DS(bellMat)), outG);
    endc.rotation.z = -Math.PI / 2;
    cylX(K, "outerRace", outG, 0.02, 0.03, bellMat, 0.058, 0, 0, 32);
    cylX(K, "outerRace", outG, 0.014, 0.08, splineMat, 0.11, 0, 0, 24);
    for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU; const s = bx(K, "outerRace", outG, 0.05, 0.0022, 0.0016, splineMat, 0.1, 0.0148 * Math.sin(a), 0.0148 * Math.cos(a)); s.rotation.x = a; }
    cylX(K, "outerRace", outG, 0.0105, 0.03, splineMat, 0.165, 0, 0, 20);
    const nut = own(K, "outerRace", new THREE.Mesh(cyl(0.017, 0.012, 6), nutMat), outG); nut.rotation.z = Math.PI / 2; nut.position.x = 0.172;
    // hub bearing hint around stub
    bearingX(K, "outerRace", outG, 0.02, 0.034, 0.018, 0.075, 0, 0, bellDk, ballMat);
  }

  // ── boot (part "boot") accordion, cutaway ──
  const bootG = K.group("boot"); rootG.add(bootG);
  const bootRibs = [];
  {
    // large end clamped on bell mouth, small end on shaft. Profile along X from x=-0.15 to x=-0.035
    const N = 7;
    const prof = [];
    const x0 = -0.16, x1 = -0.034;
    for (let i = 0; i <= N * 8; i++) {
      const u = i / (N * 8);
      const x = lerp(x0, x1, u);
      const base = lerp(0.022, 0.05, Math.min(1, u * 1.25));
      const rib = 0.006 * Math.sin(u * N * TAU) * (0.5 + 0.5 * u);
      prof.push([base + rib, x]);
    }
    const bg = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 48, Math.PI * 0.05, Math.PI * 1.35);
    const bm = own(K, "boot", new THREE.Mesh(bg, DS(bootMat)), bootG); bm.rotation.z = -Math.PI / 2;
    // inner surface
    const bg2 = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r - 0.0025, y)), 48, Math.PI * 0.05, Math.PI * 1.35);
    const bm2 = own(K, "boot", new THREE.Mesh(bg2, DS(bootIn)), bootG); bm2.rotation.z = -Math.PI / 2;
    bootRibs.push(bm, bm2);
  }

  // ── clamp bands (part "clamps") ──
  const clG = K.group("clamps"); rootG.add(clG);
  const clampBig = grp(rootG, 0, 0, 0);
  {
    const c1 = own(K, "clamps", new THREE.Mesh(new THREE.CylinderGeometry(0.0245, 0.0245, 0.009, 40, 1, true), DS(clampMat)), clG); c1.rotation.z = Math.PI / 2; c1.position.x = -0.155;
    bx(K, "clamps", clG, 0.008, 0.006, 0.01, clampMat, -0.155, 0.026, 0.0);
    const c2 = own(K, "clamps", new THREE.Mesh(new THREE.CylinderGeometry(0.0545, 0.0545, 0.009, 48, 1, true), DS(clampMat)), clampBig); c2.rotation.z = Math.PI / 2; c2.position.x = -0.04;
    bx(K, "clamps", clampBig, 0.008, 0.006, 0.012, clampMat, -0.04, -0.056, -0.0);
  }

  // homokinetic plane indicator: translucent disc through ball centres
  const planeMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false });
  const plane = new THREE.Mesh(new THREE.CircleGeometry(0.056, 48), planeMat); plane.rotation.y = Math.PI / 2; plane.position.set(JX, 0, 0); rootG.add(plane);

  const lb = [
    mkLabel35(K.root, "1 · STRAIGHT AHEAD: SHAFTS IN LINE", "#38bdf8", -0.08, 0.3, 0.0, 0.2),
    mkLabel35(K.root, "2 · STEERING: OUTER JOINT ARTICULATES", "#a3e635", -0.08, 0.3, 0.0, 0.2),
    mkLabel35(K.root, "3 · BALLS STAY IN THE BISECTING PLANE", "#fb923c", -0.08, 0.3, 0.0, 0.2),
    mkLabel35(K.root, "4 · SUSPENSION TRAVEL CHANGES THE ANGLE", "#f43f5e", -0.08, 0.3, 0.0, 0.2),
    mkLabel35(K.root, "5 · CONSTANT VELOCITY: OUTPUT = INPUT SPEED", "#fbbf24", -0.08, 0.3, 0.0, 0.2),
    mkLabel35(K.root, "6 · BOOT FLEXES & KEEPS THE GREASE IN", "#a855f7", -0.08, 0.3, 0.0, 0.2),
  ];
  const hud = makeCvjHud();
  const CAMS = [
    [[-0.1, 0.0, 0.0], 0.62, [0.3, 0.3, 0.9]],
    [[0.0, 0.0, 0.0], 0.42, [0.35, 0.35, 0.87]],
    [[0.0, 0.0, 0.0], 0.34, [0.2, 0.45, 0.87]],
    [[0.0, 0.0, 0.0], 0.42, [-0.3, 0.4, 0.86]],
    [[-0.02, 0.0, 0.0], 0.46, [0.4, 0.25, 0.88]],
    [[-0.08, 0.0, 0.0], 0.5, [0.3, 0.35, 0.88]],
  ];
  let prevT = null, spin = 0;
  return {
    K, deskLift: 0.05, closeup: "balls", closeDir: [0.6, 0.3, 1.6], steps: CVJ_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      halfShaft: [-0.06, 0, 0], innerJoint: [-0.12, 0, 0], innerRace: [-0.05, 0.03, 0.02], cage: [0, 0.07, 0.02],
      balls: [0.0, -0.07, 0.05], outerRace: [0.1, 0.02, 0], boot: [-0.02, -0.06, -0.04], clamps: [0, 0.06, -0.05],
    },
    animate(t) {
      const p = ((t % CVJ_T) + CVJ_T) % CVJ_T, S = cvjState(p), ph = S.ph;
      const dt = prevT == null ? 0 : Math.min(0.1, Math.max(-0.1, t - prevT)); prevT = t;
      spin += dt * 2.4 * S.speed;
      const beta = S.angle; // articulation angle (rad)
      irG.rotation.x = spin;
      outG.rotation.z = beta; outG.rotation.x = spin;
      cageG.rotation.z = beta / 2; cageG.rotation.x = spin;
      ballsG.rotation.z = beta / 2; ballsG.rotation.x = spin;
      plane.rotation.z = beta / 2;
      planeMat.opacity = 0.28 * S.plane;
      clampBig.rotation.z = beta;
      // boot flex: squash ribs slightly with angle
      bootRibs.forEach((b) => { b.scale.y = 1 - 0.04 * Math.abs(beta) / 0.6; });
      fadeLb35(lb, ph); fitLabels35(lb, ph);
      hud.draw(p);
    },
  };
}
