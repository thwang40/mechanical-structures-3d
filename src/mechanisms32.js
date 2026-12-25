import * as THREE from "three";
import { Kit, cyl, box, rbox, tube, lathe, helix, gear, extrude, sm, TAU } from "./mechanisms.js";
import {
  ENGINE_T, ENGINE_STEPS, engineState, TRANS_T, TRANS_STEPS, transState, DIFF_T, DIFF_STEPS, diffState,
  makeEngineHud, makeTransHud, makeDiffHud,
} from "./medviz.js";

// ── v59: auto-sized, non-clipping step labels (same helper as mechanisms25.js v58) ──
const LABEL_CAM = { cam: null };
function mkLabel32(parent, text, color, x, y, z, w = 0.22) {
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
const fadeLb32 = (arr, ph) => arr.forEach((l, i) => {
  if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18;
  else l.material.opacity = 0;
});
const _lv = new THREE.Vector3(), _lr = new THREE.Vector3(), _lu = new THREE.Vector3();
function fitLabels32(arr, ph) {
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
// cylinder along X (or Z) — returns mesh
function cylX(K, id, parent, r, len, mat, x, y, z, seg = 32, r2 = r) { const m = own(K, id, new THREE.Mesh(cyl(r, len, seg, r2), mat), parent); m.rotation.z = -Math.PI / 2; m.position.set(x, y, z); return m; }
function cylZ(K, id, parent, r, len, mat, x, y, z, seg = 32, r2 = r) { const m = own(K, id, new THREE.Mesh(cyl(r, len, seg, r2), mat), parent); m.rotation.x = Math.PI / 2; m.position.set(x, y, z); return m; }
function cylY(K, id, parent, r, len, mat, x, y, z, seg = 32, r2 = r) { const m = own(K, id, new THREE.Mesh(cyl(r, len, seg, r2), mat), parent); m.position.set(x, y, z); return m; }
function bx(K, id, parent, sx, sy, sz, mat, x, y, z) { const m = own(K, id, new THREE.Mesh(box(sx, sy, sz), mat), parent); m.position.set(x, y, z); return m; }
// hex bolt, axis along given dir
function bolt(K, id, parent, mat, r, h, x, y, z, axis = "y") {
  const g = grp(parent, x, y, z);
  const hd = own(K, id, new THREE.Mesh(cyl(r, h, 6), mat), g); hd.position.y = h / 2; g.add(hd);
  const ws = own(K, id, new THREE.Mesh(cyl(r * 1.6, h * 0.3, 16), mat), g); g.add(ws);
  if (axis === "x") g.rotation.z = -Math.PI / 2; else if (axis === "-x") g.rotation.z = Math.PI / 2;
  else if (axis === "z") g.rotation.x = Math.PI / 2; else if (axis === "-z") g.rotation.x = -Math.PI / 2;
  else if (axis === "-y") g.rotation.x = Math.PI;
  return g;
}
function boltCircleX(K, id, parent, mat, R, n, x, cy, cz, r = 0.004, axis = "x", phase = 0) {
  for (let i = 0; i < n; i++) { const a = phase + (i / n) * TAU; bolt(K, id, parent, mat, r, r, x, cy + Math.cos(a) * R, cz + Math.sin(a) * R, axis); }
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
// spur/helical-looking gear, axis X, centred at x. teeth as trapezoid prisms (helical: twisted by skew)
function gearX(K, id, parent, z, m, t, mat, x, y, zz, hole = 0, skew = 0.0) {
  const g = grp(parent, x, y, zz);
  const geo = gear(z, m, t, { hole });
  const mesh = own(K, id, new THREE.Mesh(geo, mat), g);
  mesh.rotation.y = Math.PI / 2;
  if (skew) {
    // fake helix: rotate vertices around the gear axis proportionally to thickness
    const p = geo.attributes.position; const rp = (z * m) / 2;
    for (let i = 0; i < p.count; i++) { const px = p.getX(i), py = p.getY(i), pz = p.getZ(i); const a = (pz / t) * skew; const c = Math.cos(a), s = Math.sin(a); p.setXY(i, px * c - py * s, px * s + py * c); }
    p.needsUpdate = true; geo.computeVertexNormals();
  }
  g.userData.mesh = mesh;
  return g;
}
// bevel gear: cone frustum + teeth, axis along +Y of returned group (apex toward -Y)
function bevelGear(K, id, parent, teeth, rBig, rSmall, h, mat, toothMat) {
  const g = new THREE.Group(); parent.add(g);
  const body = own(K, id, new THREE.Mesh(new THREE.CylinderGeometry(rSmall, rBig, h, 40), DS(mat)), g); body.position.y = 0; g.add(body);
  const hub = own(K, id, new THREE.Mesh(cyl(rSmall * 0.7, h * 0.6, 24), mat), g); hub.position.y = h * 0.7; g.add(hub);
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
function glowMat(c, o = 0.6) { return new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }); }

// ═════════════════════════════════════════════════════════════════════════
// 🚲 #119 四行程內燃機引擎 Four-Stroke Internal Combustion Engine
// cutaway cast-aluminium cylinder block & finned head with cooling water jackets, forged crankshaft with
// counterweights on main bearings, I-beam connecting rod, aluminium piston with compression/oil rings & wrist pin,
// DOHC camshafts with lobes, bucket tappets, coil valve springs, intake & exhaust poppet valves, spark plug with
// firing flash, 2:1 toothed timing belt on crank & cam sprockets with tensioner, animated gas flow.
// Crank axis = Z. Cutaway removes the +Z half of block, head and piston so the internals are visible.
// ═════════════════════════════════════════════════════════════════════════
export function buildFourStrokeEngine() {
  const K = new Kit();
  const rootG = grp(K.root, 0, -0.06, 0);
  const alu = P(0xb8bec6, { metalness: 0.85, roughness: 0.42 });
  const aluDk = P(0x8d949d, { metalness: 0.85, roughness: 0.5 });
  const aluLt = P(0xd3d8de, { metalness: 0.9, roughness: 0.3 });
  const liner = P(0x6b7280, { metalness: 1, roughness: 0.22 });
  const jacket = P(0x2f8fe0, { metalness: 0.1, roughness: 0.2, transparent: true, opacity: 0.42, depthWrite: false });
  const forged = P(0x9aa3ad, { metalness: 1, roughness: 0.32 });
  const journal = P(0xe2e6ea, { metalness: 1, roughness: 0.12 });
  const pistonMat = P(0xd7dbe0, { metalness: 0.95, roughness: 0.28 });
  const ringMat = P(0x3f4650, { metalness: 1, roughness: 0.3 });
  const rodMat = P(0x7d8794, { metalness: 1, roughness: 0.36 });
  const camMat = P(0xc4cad1, { metalness: 1, roughness: 0.2 });
  const valveIn = P(0xd9dde2, { metalness: 1, roughness: 0.18 });
  const valveEx = P(0xb9a58a, { metalness: 1, roughness: 0.25 });
  const springMat = P(0x4b5563, { metalness: 1, roughness: 0.35 });
  const beltMat = P(0x1c1f24, { roughness: 0.85 });
  const boltMat = P(0x4b5563, { metalness: 1, roughness: 0.4 });
  const ceramic = P(0xf4f1ea, { roughness: 0.35, clearcoat: 0.5 });
  const panMat = P(0x2b313a, { metalness: 0.6, roughness: 0.55 });
  const coverMat = P(0xc0392b, { metalness: 0.3, roughness: 0.4, clearcoat: 0.4 });
  const bearingShell = P(0xc9a24a, { metalness: 1, roughness: 0.3 });
  const HALF = Math.PI; // half cylinder: keep the -Z side

  const R = 0.046, L = 0.15;          // crank radius, rod length
  const BORE = 0.064;
  const DECK = 0.205;                 // block deck height
  const FRONT = -0.2;   // timing drive at the rear so the cutaway front stays visible                 // timing belt plane z

  // ── block & head (part "block") ──
  const blk = K.group("block"); rootG.add(blk);
  // crankcase skirt: half shell (back half), open front
  const skirt = own(K, "block", new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.2, 48, 1, true, HALF / 2, HALF), DS(aluDk)), blk);
  skirt.rotation.x = Math.PI / 2; skirt.position.set(0, -0.02, 0);
  // crankcase side walls closing to the cylinder
  [-1, 1].forEach((sx) => {
    // (crankcase end cheeks omitted: open ends show the crankshaft)
  });
  bx(K, "block", blk, 0.3, 0.012, 0.2, aluDk, 0, -0.165, 0); // bottom rail where the pan bolts on
  // lower crankcase walls from the skirt down to the pan rail (back half closed, sides closed)
  [-1, 1].forEach((sx) => bx(K, "block", blk, 0.012, 0.06, 0.2, aluDk, sx * 0.144, -0.14, 0));
  bx(K, "block", blk, 0.3, 0.06, 0.01, aluDk, 0, -0.14, -0.1);
  bx(K, "block", blk, 0.3, 0.05, 0.21, panMat, 0, -0.184, 0);
  // cylinder barrel (half) with liner
  {
    const sh = new THREE.Shape();
    const Ro = 0.1;
    sh.moveTo(-Ro - 0.012, 0); sh.lineTo(-Ro - 0.012, -0.03);
    sh.absarc(0, 0, Ro + 0.012, Math.PI + 0.29, TAU - 0.29, false);
    sh.lineTo(Ro + 0.012, 0); sh.lineTo(BORE + 0.004, 0);
    sh.absarc(0, 0, BORE + 0.004, 0, Math.PI, true);
    sh.lineTo(-Ro - 0.012, 0);
    const g = extrude(sh, DECK - 0.07, 0.002);
    const barrel = own(K, "block", new THREE.Mesh(g, alu), blk);
    barrel.rotation.x = Math.PI / 2; barrel.position.set(0, (DECK + 0.07) / 2, 0);
    [-1, 1].forEach((sx) => { for (let i = 0; i < 3; i++) bx(K, "block", blk, 0.006, DECK - 0.09, 0.012, aluDk, sx * (Ro + 0.014), (DECK + 0.07) / 2, -0.03 - i * 0.025); });
  }
  const lin = own(K, "block", new THREE.Mesh(new THREE.CylinderGeometry(BORE, BORE, DECK - 0.075, 48, 1, true, HALF / 2, HALF), DS(liner)), blk);
  lin.position.set(0, (DECK + 0.075) / 2, 0);
  // water jacket: blue coolant between liner and barrel, visible on the cut face
  const wj = own(K, "block", new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, DECK - 0.1, 48, 1, true, HALF / 2, HALF), DS(jacket)), blk);
  wj.position.set(0, (DECK + 0.085) / 2, 0);
  [HALF / 2, HALF / 2 + HALF].forEach((a) => {
    const cap = bx(K, "block", blk, 0.026, DECK - 0.1, 0.003, jacket, Math.cos(a) * 0.08, (DECK + 0.085) / 2, Math.sin(a) * 0.08);
  });
  // deck plate (half ring)
  const deck = own(K, "block", new THREE.Mesh(new THREE.RingGeometry(BORE, 0.104, 48, 1, HALF / 2, HALF), DS(aluLt)), blk);
  deck.rotation.x = -Math.PI / 2; deck.position.y = DECK;
  // head gasket line
  const hg = own(K, "block", new THREE.Mesh(new THREE.RingGeometry(BORE, 0.1, 48, 1, HALF / 2, HALF), DS(ringMat)), blk);
  hg.rotation.x = -Math.PI / 2; hg.position.y = DECK + 0.002;
  // main bearing caps & shells in the crankcase (two bulkheads)
  [-0.075, 0.075].forEach((z) => {
    if (z > 0) return; // front bulkhead removed by the cutaway
    const web = bx(K, "block", blk, 0.2, 0.07, 0.018, aluDk, 0, -0.035, z - 0.0);
    const shell = own(K, "block", new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 32, 1, true), DS(bearingShell)), blk);
    shell.rotation.x = Math.PI / 2; shell.position.set(0, 0, z);
    const capB = own(K, "block", new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.02, 32, 1, false, 0, Math.PI), DS(alu)), blk);
    capB.rotation.z = Math.PI / 2; capB.rotation.x = Math.PI / 2; capB.position.set(0, 0, z);
    [-1, 1].forEach((s) => bolt(K, "block", blk, boltMat, 0.005, 0.008, s * 0.04, -0.07, z, "-y"));
  });
  // front bulkhead ring (rear side kept) — rear main bearing at z=-0.075 already; add rear seal housing
  cylZ(K, "block", blk, 0.04, 0.012, aluDk, 0, 0, -0.105);
  // oil pan
  bx(K, "block", blk, 0.3, 0.05, 0.21, panMat, 0, -0.184, 0);
  for (let i = -3; i <= 3; i++) bx(K, "block", blk, 0.012, 0.03, 0.214, panMat, i * 0.038, -0.188, 0);
  for (let i = -2; i <= 2; i++) [-1, 1].forEach((s) => bolt(K, "block", blk, boltMat, 0.004, 0.005, i * 0.06, -0.171, s * 0.1, "y"));
  // engine mounts
  [-1, 1].forEach((s) => { bx(K, "block", blk, 0.05, 0.03, 0.05, aluDk, s * 0.17, -0.1, -0.04); bolt(K, "block", blk, boltMat, 0.006, 0.008, s * 0.17, -0.085, -0.04); });

  // cylinder head (half, back side), combustion chamber, ports, water jacket, fins
  const head = own(K, "block", new THREE.Mesh(new THREE.CylinderGeometry(0.104, 0.104, 0.1, 48, 1, false, HALF / 2, HALF), DS(alu)), blk);
  head.position.set(0, DECK + 0.05, 0);
  // head is solid half cylinder; carve look: combustion chamber dome on cut face
  const chamber = own(K, "block", new THREE.Mesh(new THREE.SphereGeometry(0.05, 32, 12, HALF / 2, HALF, 0, Math.PI / 2), DS(liner)), blk);
  chamber.position.set(0, DECK + 0.004, 0);
  // head water jacket band
  const hwj = own(K, "block", new THREE.Mesh(new THREE.CylinderGeometry(0.106, 0.106, 0.018, 48, 1, true, HALF / 2, HALF), DS(jacket)), blk);
  hwj.position.set(0, DECK + 0.03, 0);
  // cooling fins on the head outside
  for (let i = 0; i < 4; i++) {
    const f = own(K, "block", new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.118, 0.005, 48, 1, false, HALF / 2, HALF), DS(aluLt)), blk);
    f.position.set(0, DECK + 0.018 + i * 0.02, 0);
  }
  // head bolts
  for (let i = 0; i < 5; i++) { const a = HALF / 2 + 0.35 + (i / 4) * (HALF - 0.7); bolt(K, "block", blk, boltMat, 0.006, 0.009, Math.cos(a) * 0.086, DECK + 0.1, Math.sin(a) * 0.086); }
  // intake port (left, -X) and exhaust port (right, +X): curved tubes from valve seats to manifolds
  const inPort = own(K, "block", new THREE.Mesh(tube([[-0.03, DECK + 0.012, -0.012], [-0.06, DECK + 0.04, -0.03], [-0.1, DECK + 0.06, -0.045], [-0.15, DECK + 0.065, -0.05]], 0.017, 24), aluLt), blk);
  const exPort = own(K, "block", new THREE.Mesh(tube([[0.03, DECK + 0.012, -0.012], [0.06, DECK + 0.035, -0.03], [0.1, DECK + 0.045, -0.045], [0.15, DECK + 0.045, -0.05]], 0.016, 24), aluLt), blk);
  // intake manifold runner + throttle body (left), exhaust header (right)
  const inMan = own(K, "block", new THREE.Mesh(tube([[-0.15, DECK + 0.065, -0.05], [-0.2, DECK + 0.08, -0.05], [-0.24, DECK + 0.11, -0.05]], 0.02, 20), alu), blk);
  const tb = cylY(K, "block", blk, 0.028, 0.05, aluDk, -0.24, DECK + 0.15, -0.05);
  const tbFl = cylY(K, "block", blk, 0.034, 0.006, aluLt, -0.24, DECK + 0.176, -0.05);
  const butterfly = own(K, "block", new THREE.Mesh(cyl(0.024, 0.002, 24), forged), blk); butterfly.position.set(-0.24, DECK + 0.15, -0.05); butterfly.rotation.x = 0.5;
  const airFilt = cylY(K, "block", blk, 0.04, 0.03, P(0x1f2937, { roughness: 0.8 }), -0.24, DECK + 0.195, -0.05);
  const header = own(K, "block", new THREE.Mesh(tube([[0.15, DECK + 0.045, -0.05], [0.2, DECK + 0.03, -0.05], [0.23, DECK - 0.02, -0.04], [0.235, DECK - 0.1, -0.03]], 0.018, 24), P(0x8a7560, { metalness: 1, roughness: 0.4 })), blk);
  const exFl = cylX(K, "block", blk, 0.028, 0.008, aluDk, 0.152, DECK + 0.045, -0.05);
  [-1, 1].forEach((s) => bolt(K, "block", blk, boltMat, 0.004, 0.005, 0.156, DECK + 0.045 + s * 0.024, -0.05, "x"));
  // valve cover (cam cover), half, red
  const cover = own(K, "block", new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.104, 0.05, 48, 1, false, HALF / 2, HALF), DS(coverMat)), blk);
  cover.position.set(0, DECK + 0.125, 0);
  const coverTop = own(K, "block", new THREE.Mesh(new THREE.CircleGeometry(0.1, 48, HALF / 2, HALF), DS(coverMat)), blk);
  coverTop.rotation.x = -Math.PI / 2; coverTop.position.y = DECK + 0.15;
  for (let i = 0; i < 4; i++) { const a = HALF / 2 + 0.4 + (i / 3) * (HALF - 0.8); bolt(K, "block", blk, boltMat, 0.004, 0.006, Math.cos(a) * 0.095, DECK + 0.15, Math.sin(a) * 0.095); }
  // cam bearing caps on the head (back side)
  [-0.03, 0.03].forEach((x) => { [-0.07].forEach((z) => { bx(K, "block", blk, 0.016, 0.022, 0.014, aluLt, x, DECK + 0.112, z); bolt(K, "block", blk, boltMat, 0.003, 0.004, x, DECK + 0.123, z); }); });

  // ── crankshaft (part "crankshaft") ──
  const ck = K.group("crankshaft"); rootG.add(ck);
  const crankSpin = grp(ck);  // rotates about Z
  cylZ(K, "crankshaft", crankSpin, 0.022, 0.2, journal, 0, 0, -0.005);
  // crank webs + counterweights
  [-0.03, 0.03].forEach((z) => {
    const web = own(K, "crankshaft", new THREE.Mesh(rbox(0.05, 0.13, 0.014, 0.02), forged), crankSpin); web.position.set(0, 0.012, z);
    const cw = own(K, "crankshaft", new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.016, 40, 1, false, Math.PI / 2 + 0.55, Math.PI - 1.1), DS(forged)), crankSpin);
    cw.rotation.x = Math.PI / 2; cw.position.set(0, 0, z);
    // lightening holes in counterweight
    [-0.6, 0.6].forEach((a) => { const h = cylZ(K, "crankshaft", crankSpin, 0.006, 0.018, ringMat, Math.sin(a) * 0.055, -Math.cos(a) * 0.055, z); });
  });
  const pin = cylZ(K, "crankshaft", crankSpin, 0.017, 0.048, journal, 0, R, 0);
  // nose (front) to pulley / flywheel flange at rear
  cylZ(K, "crankshaft", crankSpin, 0.014, 0.13, journal, 0, 0, -0.16);
  const fwFlange = cylZ(K, "crankshaft", crankSpin, 0.046, 0.012, forged, 0, 0, -0.236);
  boltCircleX; 
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; const b = bolt(K, "crankshaft", crankSpin, boltMat, 0.004, 0.005, Math.cos(a) * 0.034, Math.sin(a) * 0.034, -0.242, "-z"); }
  // flywheel at the rear (part of crankshaft assembly)
  const fly = cylZ(K, "crankshaft", crankSpin, 0.125, 0.018, P(0x6b7280, { metalness: 1, roughness: 0.35 }), 0, 0, -0.25);
  const flyFace = cylZ(K, "crankshaft", crankSpin, 0.1, 0.003, journal, 0, 0, -0.26);
  for (let i = 0; i < 110; i++) { const a = (i / 110) * TAU; const t = bx(K, "crankshaft", crankSpin, 0.004, 0.006, 0.016, ringMat, Math.cos(a) * 0.127, Math.sin(a) * 0.127, -0.25); t.rotation.z = a; }
  // main bearings (static, in block but belong to crankshaft part for explanation)
  [-0.075].forEach((z) => bearingXdummy());
  function bearingXdummy() {}
  [-0.075, 0.06].forEach((z) => {
    const b = grp(ck, 0, 0, z); b.rotation.x = Math.PI / 2;
    const sh = own(K, "crankshaft", new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.018, 32, 1, true, HALF / 2, HALF), DS(bearingShell)), b); b.add(sh);
  });

  // ── connecting rod (part "conrod") ──
  const cr = K.group("conrod"); rootG.add(cr);
  const rodG = grp(cr); // positioned/rotated each frame; local +Y from big end to small end
  // I-beam shank
  bx(K, "conrod", rodG, 0.016, L - 0.05, 0.012, rodMat, 0, L / 2, 0);
  bx(K, "conrod", rodG, 0.006, L - 0.05, 0.022, rodMat, 0, L / 2, 0);
  // big end
  const bigEnd = own(K, "conrod", new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.03, 32), DS(rodMat)), rodG); bigEnd.rotation.x = Math.PI / 2;
  const bigHole = own(K, "conrod", new THREE.Mesh(new THREE.CylinderGeometry(0.0185, 0.0185, 0.031, 32, 1, true), DS(bearingShell)), rodG); bigHole.rotation.x = Math.PI / 2;
  const capSplit = bx(K, "conrod", rodG, 0.058, 0.002, 0.031, ringMat, 0, 0, 0);
  [-1, 1].forEach((s) => { const b = bolt(K, "conrod", rodG, boltMat, 0.004, 0.006, s * 0.023, -0.026, 0, "-y"); });
  // small end
  const smallEnd = own(K, "conrod", new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.024, 28), DS(rodMat)), rodG); smallEnd.rotation.x = Math.PI / 2; smallEnd.position.y = L;
  const bushing = own(K, "conrod", new THREE.Mesh(new THREE.CylinderGeometry(0.0095, 0.0095, 0.025, 24, 1, true), P(0xc8a24e, { metalness: 1, roughness: 0.3 })), rodG); bushing.rotation.x = Math.PI / 2; bushing.position.y = L;

  // ── piston (part "piston") ──
  const pg = K.group("piston"); rootG.add(pg);
  const pist = grp(pg);
  const skirtP = own(K, "piston", new THREE.Mesh(new THREE.CylinderGeometry(BORE - 0.0015, BORE - 0.0025, 0.05, 48, 1, true, HALF / 2, HALF), DS(pistonMat)), pist);
  skirtP.position.y = -0.012;
  const crown = own(K, "piston", new THREE.Mesh(new THREE.CylinderGeometry(BORE - 0.0015, BORE - 0.0015, 0.012, 48, 1, false, HALF / 2, HALF), DS(pistonMat)), pist);
  crown.position.y = 0.019;
  const crownTop = own(K, "piston", new THREE.Mesh(new THREE.CircleGeometry(BORE - 0.0015, 48, HALF / 2, HALF), DS(aluLt)), pist);
  crownTop.rotation.x = -Math.PI / 2; crownTop.position.y = 0.025;
  // valve relief pockets
  [-0.028, 0.028].forEach((x) => { const rl = cylY(K, "piston", pist, 0.014, 0.001, liner, x, 0.0252, -0.012, 24); });
  // rings: 2 compression + 1 oil ring
  [0.012, 0.005, -0.003].forEach((y, i) => {
    const rg = own(K, "piston", new THREE.Mesh(new THREE.CylinderGeometry(BORE - 0.0005, BORE - 0.0005, i === 2 ? 0.005 : 0.003, 48, 1, true, HALF / 2, HALF), DS(ringMat)), pist);
    rg.position.y = y;
  });
  // wrist pin & bosses & circlips
  const wp = cylZ(K, "piston", pist, 0.009, 0.07, journal, 0, 0, -0.005);
  [-0.036, 0.026].forEach((z) => { const boss = own(K, "piston", new THREE.Mesh(new THREE.TorusGeometry(0.0105, 0.002, 8, 24), pistonMat), pist); boss.position.set(0, 0, z); });
  // piston pin bore visible: skirt inner wall
  const inner = own(K, "piston", new THREE.Mesh(new THREE.CylinderGeometry(BORE - 0.008, BORE - 0.008, 0.04, 40, 1, true, HALF / 2, HALF), DS(aluDk)), pist); inner.position.y = -0.014;

  // ── camshafts (part "camshaft") DOHC ──
  const cm = K.group("camshaft"); rootG.add(cm);
  const CAM_Y = DECK + 0.112;
  const camSpin = [];
  [-0.03, 0.03].forEach((x, k) => {
    const cs = grp(cm, x, CAM_Y, -0.0); camSpin.push(cs);
    cylZ(K, "camshaft", cs, 0.009, 0.3, camMat, 0, 0, -0.06);
    // cam lobes: egg profile (extruded shape), intake at z=-0.035, exhaust? each cam has one lobe for this cylinder
    const s = new THREE.Shape();
    const N = 60;
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * TAU;
      const lift = Math.pow(Math.max(0, Math.cos(a)), 3) * 0.011;
      const rr = 0.014 + lift;
      const px = Math.sin(a) * rr, py = Math.cos(a) * rr;
      if (i === 0) s.moveTo(px, py); else s.lineTo(px, py);
    }
    const lobe = own(K, "camshaft", new THREE.Mesh(extrude(s, 0.012, 0.001), camMat), cs);
    lobe.position.z = -0.035;
    // second lobe (other cylinder, for realism)
    const lobe2 = own(K, "camshaft", new THREE.Mesh(extrude(s, 0.012, 0.001), camMat), cs); lobe2.position.z = -0.085; lobe2.rotation.z = 2.1;
    // journals
    [-0.06, -0.005].forEach((z) => cylZ(K, "camshaft", cs, 0.012, 0.012, journal, 0, 0, z));
  });

  // ── valves (part "valves") ──
  const vg = K.group("valves"); rootG.add(vg);
  const valveG = [];
  [[-0.03, valveIn, 0.019], [0.03, valveEx, 0.016]].forEach(([x, mat, hr], k) => {
    const v = grp(vg, x, 0, -0.012); valveG.push(v);
    // stem
    cylY(K, "valves", v, 0.0035, 0.085, mat, 0, DECK + 0.05, 0, 12);
    // head (tulip)
    const hd = own(K, "valves", new THREE.Mesh(new THREE.CylinderGeometry(hr, hr * 0.35, 0.008, 32), DS(mat)), v); hd.position.y = DECK + 0.004;
    const face = cylY(K, "valves", v, hr, 0.002, mat, 0, DECK + 0.008, 0);
    // valve seat insert in head
    const seat = own(K, "valves", new THREE.Mesh(new THREE.TorusGeometry(hr + 0.001, 0.002, 8, 32), ringMat), vg); seat.rotation.x = Math.PI / 2; seat.position.set(x, DECK + 0.006, -0.012);
    // spring (coil) + retainer + bucket tappet
    const sp = own(K, "valves", new THREE.Mesh(helix(0.0105, 0.036, 6, 0.0018), springMat), v); sp.position.y = DECK + 0.04;
    v.userData.spring = sp;
    const ret = cylY(K, "valves", v, 0.013, 0.004, forged, 0, DECK + 0.078, 0);
    const keeper = cylY(K, "valves", v, 0.005, 0.005, ringMat, 0, DECK + 0.081, 0);
    const bucket = own(K, "valves", new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.02, 28, 1, true), DS(forged)), v); bucket.position.y = DECK + 0.092;
    const btop = cylY(K, "valves", v, 0.016, 0.003, journal, 0, DECK + 0.101, 0);
    // spring seat washer on head
    cylY(K, "valves", v, 0.013, 0.002, ringMat, 0, DECK + 0.039, 0);
  });

  // ── spark plug (part "sparkplug") ──
  const spg = K.group("sparkplug"); rootG.add(spg);
  const plug = grp(spg, 0, 0, -0.012);
  const hexP = own(K, "sparkplug", new THREE.Mesh(cyl(0.0105, 0.014, 6), forged), plug); hexP.position.y = DECK + 0.15;
  cylY(K, "sparkplug", plug, 0.0075, 0.03, forged, 0, DECK + 0.13, 0, 6);
  const insul = own(K, "sparkplug", new THREE.Mesh(lathe([[0.0, 0], [0.008, 0], [0.008, 0.012], [0.0065, 0.014], [0.0075, 0.018], [0.0065, 0.02], [0.0075, 0.024], [0.0065, 0.026], [0.0075, 0.03], [0.006, 0.032], [0.006, 0.04], [0.0, 0.04]], 32), ceramic), plug);
  insul.position.y = DECK + 0.157;
  cylY(K, "sparkplug", plug, 0.003, 0.012, forged, 0, DECK + 0.2, 0);
  const thread = own(K, "sparkplug", new THREE.Mesh(helix(0.0062, 0.018, 7, 0.001), forged), plug); thread.position.y = DECK + 0.1;
  cylY(K, "sparkplug", plug, 0.0055, 0.018, forged, 0, DECK + 0.109, 0);
  cylY(K, "sparkplug", plug, 0.0012, 0.006, journal, 0, DECK + 0.098, 0);
  const gndEl = bx(K, "sparkplug", plug, 0.002, 0.0012, 0.007, forged, 0.003, DECK + 0.0945, 0);
  bx(K, "sparkplug", plug, 0.0012, 0.004, 0.002, forged, 0.0055, DECK + 0.0965, 0);
  // ignition coil on plug
  const coil = rbox(0.024, 0.05, 0.024, 0.004); const coilM = own(K, "sparkplug", new THREE.Mesh(coil, P(0x1f2937, { roughness: 0.5 })), plug); coilM.position.y = DECK + 0.225;
  const coilConn = bx(K, "sparkplug", plug, 0.014, 0.016, 0.03, P(0x374151, { roughness: 0.6 }), 0, DECK + 0.24, -0.024);
  const flash = own(K, "sparkplug", new THREE.Mesh(new THREE.SphereGeometry(0.009, 16, 12), glowMat(0x9fd8ff, 0.95)), plug); flash.position.y = DECK + 0.096;
  const flash2 = own(K, "sparkplug", new THREE.Mesh(new THREE.SphereGeometry(0.02, 16, 12), glowMat(0xffb347, 0.5)), plug); flash2.position.y = DECK + 0.09;
  const fireBall = own(K, "sparkplug", new THREE.Mesh(new THREE.SphereGeometry(0.05, 24, 16, HALF / 2, HALF), glowMat(0xff7a1a, 0.45)), plug); fireBall.position.y = DECK - 0.0;

  // ── timing belt & sprockets (part "timing") ──
  const tg = K.group("timing"); rootG.add(tg);
  const crankSpr = grp(tg, 0, 0, FRONT);
  const camSpr = [-0.03, 0.03].map((x) => grp(tg, x, CAM_Y, FRONT));
  const sprMat = P(0x8f98a3, { metalness: 1, roughness: 0.35 });
  {
    const s = own(K, "timing", new THREE.Mesh(gear(20, 0.0032, 0.014, { hole: 0.012 }), sprMat), crankSpr); s.rotation.x; crankSpr.add(s);
    const fl1 = cylZ(K, "timing", crankSpr, 0.04, 0.002, aluDk, 0, 0, 0.008);
    cylZ(K, "timing", crankSpr, 0.014, 0.03, journal, 0, 0, -0.012);
  }
  camSpr.forEach((cs) => {
    const s = own(K, "timing", new THREE.Mesh(gear(40, 0.0032, 0.014, { hole: 0.012, windows: 4 }), sprMat), cs); cs.add(s);
    cylZ(K, "timing", cs, 0.012, 0.03, journal, 0, 0, -0.012);
    bolt(K, "timing", cs, boltMat, 0.006, 0.006, 0, 0, 0.008, "z");
  });
  // belt: closed loop around crank sprocket (r≈0.034) and two cam sprockets (r≈0.066)
  const rc = 0.0355, rk = 0.0675;
  const beltPts = [];
  const push = (x, y) => beltPts.push([x, y, FRONT]);
  // left cam sprocket centre (-0.03, CAM_Y), right (0.03, CAM_Y), crank (0,0)
  // outer tangent from crank to left cam: approximate with sampled hull
  const circles = [[-0.03, CAM_Y, rk], [0.03, CAM_Y, rk], [0, 0, rc]];
  function hullLoop() {
    // sample candidate points on offset circles and compute convex hull
    const pts = [];
    circles.forEach(([cx, cy, r]) => { for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } });
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lower = []; for (const p of pts) { while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop(); lower.push(p); }
    const upper = []; for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop(); upper.push(p); }
    return lower.slice(0, -1).concat(upper.slice(0, -1));
  }
  const hull = hullLoop();
  hull.forEach(([x, y]) => push(x, y));
  push(hull[0][0], hull[0][1]);
  const belt = own(K, "timing", new THREE.Mesh(tube(beltPts, 0.0035, 200), beltMat), tg);
  // belt teeth on inner side (small blocks along hull)
  const beltTeeth = grp(tg);
  for (let i = 0; i < hull.length; i++) {
    const [x1, y1] = hull[i], [x2, y2] = hull[(i + 1) % hull.length];
    const seg = Math.hypot(x2 - x1, y2 - y1); const n = Math.max(1, Math.round(seg / 0.009));
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n; const x = lerp(x1, x2, t), y = lerp(y1, y2, t);
      // inward normal
      const dx = x2 - x1, dy = y2 - y1, dl = Math.hypot(dx, dy) || 1;
      let nx = -dy / dl, ny = dx / dl;
      if (nx * x + ny * (y - CAM_Y / 2) > 0) { nx = -nx; ny = -ny; }
      const b = bx(K, "timing", beltTeeth, 0.004, 0.003, 0.012, beltMat, x + nx * 0.004, y + ny * 0.004, FRONT); b.rotation.z = Math.atan2(dy, dx);
    }
  }
  // tensioner pulley & idler between cams and crank on the slack side
  const tens = grp(tg, -0.075, 0.1, FRONT);
  cylZ(K, "timing", tens, 0.022, 0.016, sprMat, 0, 0, 0);
  cylZ(K, "timing", tens, 0.008, 0.02, journal, 0, 0, 0);
  const tArm = bx(K, "timing", tg, 0.05, 0.012, 0.008, aluDk, -0.1, 0.1, FRONT - 0.012); tArm.rotation.z = 0.2;
  bolt(K, "timing", tg, boltMat, 0.005, 0.006, -0.122, 0.096, FRONT - 0.012, "z");
  const idler = grp(tg, 0.078, 0.1, FRONT);
  cylZ(K, "timing", idler, 0.02, 0.016, sprMat, 0, 0, 0);
  cylZ(K, "timing", idler, 0.007, 0.02, journal, 0, 0, 0);
  // timing cover (half, transparent) behind? place a thin back plate
  const tplate = own(K, "timing", new THREE.Mesh(new THREE.CircleGeometry(0.15, 40, HALF / 2, HALF), DS(aluDk)), tg); tplate.position.set(0, 0.1, FRONT - 0.02);
  const tplate2 = bx(K, "timing", tg, 0.3, 0.17, 0.004, aluDk, 0, -0.085, FRONT - 0.02);

  // ── gas flows ──
  const flowState = { ph: 0 };
  K.flow({ pts: [[-0.24, DECK + 0.2, -0.05], [-0.24, DECK + 0.13, -0.05], [-0.19, DECK + 0.075, -0.05], [-0.1, DECK + 0.06, -0.045], [-0.04, DECK + 0.02, -0.015], [-0.02, DECK - 0.03, -0.01]], c0: 0x5fb8ff, n: 26, speed: 0.25, size: 0.012, parent: rootG, active: () => (flowState.ph === 0 ? 1 : 0) });
  K.flow({ pts: [[0.02, DECK - 0.03, -0.01], [0.04, DECK + 0.02, -0.015], [0.1, DECK + 0.045, -0.045], [0.2, DECK + 0.03, -0.05], [0.23, DECK - 0.06, -0.035], [0.235, DECK - 0.12, -0.03]], c0: 0x9ca3af, c1: 0x6b7280, n: 26, speed: 0.25, size: 0.012, parent: rootG, active: () => (flowState.ph === 3 ? 1 : 0) });
  // compression swirl & combustion expansion inside the cylinder
  K.flow({ pts: [[-0.03, DECK - 0.06, -0.01], [0.0, DECK - 0.03, -0.02], [0.03, DECK - 0.06, -0.01], [0.0, DECK - 0.09, -0.005], [-0.03, DECK - 0.06, -0.01]], c0: 0x93c5fd, n: 14, speed: 0.2, size: 0.009, parent: rootG, active: () => (flowState.ph === 1 ? 1 : 0) });
  K.flow({ pts: [[0, DECK - 0.005, -0.01], [-0.03, DECK - 0.04, -0.01], [-0.04, DECK - 0.09, -0.01], [0.0, DECK - 0.11, -0.01], [0.04, DECK - 0.09, -0.01], [0.03, DECK - 0.04, -0.01]], c0: 0xfbbf24, c1: 0xef4444, n: 18, speed: 0.22, size: 0.011, parent: rootG, active: () => (flowState.ph === 2 ? 1 : 0) });

  const lb = [
    mkLabel32(K.root, "1 · INTAKE: PISTON DOWN, INTAKE VALVE OPENS", "#38bdf8", 0.0, 0.80, 0.05, 0.2),
    mkLabel32(K.root, "2 · COMPRESSION: BOTH VALVES CLOSED", "#a3e635", 0.0, 0.80, 0.05, 0.2),
    mkLabel32(K.root, "3 · POWER: SPARK IGNITES THE MIXTURE", "#fb923c", 0.0, 0.80, 0.05, 0.2),
    mkLabel32(K.root, "4 · EXHAUST: EXHAUST VALVE OPENS", "#9ca3af", 0.0, 0.80, 0.05, 0.2),
    mkLabel32(K.root, "5 · TIMING BELT: CAM TURNS AT HALF CRANK SPEED", "#f472b6", 0.0, 0.80, 0.05, 0.2),
    mkLabel32(K.root, "6 · FOUR STROKES = TWO CRANK TURNS", "#22c55e", 0.0, 0.80, 0.05, 0.2),
  ];
  const hud = makeEngineHud();
  const CAMS = [
    [[-0.03, 0.1, 0.0], 0.359, [0.5, 0.25, 0.83]],
    [[0.0, 0.12, 0.0], 0.304, [0.35, 0.2, 0.91]],
    [[0.0, 0.13, 0.0], 0.285, [0.3, 0.18, 0.93]],
    [[0.03, 0.1, 0.0], 0.340, [0.5, 0.22, 0.84]],
    [[0.0, 0.12, 0.06], 0.322, [0.12, 0.12, 0.985]],
    [[0.0, 0.06, 0.0], 0.423, [0.55, 0.28, 0.79]],
  ];
  return {
    K, closeup: "sparkplug", closeDir: [0.2, 0.3, 2.0], steps: ENGINE_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      block: [0, 0, -0.08], crankshaft: [0, -0.08, 0], conrod: [0.0, -0.02, 0.1], piston: [0, 0.06, 0.12],
      camshaft: [0, 0.1, -0.02], valves: [0, 0.06, 0.08], sparkplug: [0, 0.14, 0.02], timing: [0, 0, 0.14],
    },
    animate(t) {
      const p = ((t % ENGINE_T) + ENGINE_T) % ENGINE_T, S = engineState(p), ph = S.ph;
      flowState.ph = ph <= 3 ? ph : S.sub;
      const th = S.theta;
      crankSpin.rotation.z = -th;
      const px = R * Math.sin(th), py = R * Math.cos(th);
      const pinY = py + Math.sqrt(L * L - px * px);
      pist.position.y = pinY;
      rodG.position.set(px, py, 0);
      rodG.rotation.z = Math.atan2(-px, pinY - py);
      // cams rotate at half crank speed; lobe nose orientation
      camSpin.forEach((cs, k) => { cs.rotation.z = -(th / 2) + (k === 0 ? S.inNose : S.exNose); });
      valveG[0].position.y = -S.liftIn;
      valveG[1].position.y = -S.liftEx;
      valveG[0].userData.spring.scale.y = 1 - S.liftIn / 0.05;
      valveG[1].userData.spring.scale.y = 1 - S.liftEx / 0.05;
      crankSpr.rotation.z = -th;
      camSpr.forEach((cs) => { cs.rotation.z = -th / 2; });
      const f = S.spark;
      flash.visible = f > 0.02; flash.material.opacity = 0.95 * f; flash.scale.setScalar(0.6 + f);
      flash2.visible = f > 0.02; flash2.material.opacity = 0.5 * f;
      fireBall.visible = S.burn > 0.02; fireBall.material.opacity = 0.45 * S.burn;
      fireBall.scale.set(1, 0.4 + 1.2 * S.burnGrow, 1);
      fadeLb32(lb, ph); fitLabels32(lb, ph);
      hud.draw(p);
    },
  };
}

// ═════════════════════════════════════════════════════════════════════════
// 🚲 #120 手排變速箱與離合器 Manual Transmission & Clutch
// cutaway aluminium bellhousing & gearbox casing, engine flywheel with ring gear, friction clutch disc with torsion
// springs, diaphragm-spring pressure plate, release fork & throw-out bearing, input shaft, layshaft (countershaft)
// and output mainshaft on ball bearings, helical gear pairs for 1st–4th + reverse with idler, brass synchronizer
// blocker rings & sliding dog sleeves, shift forks on rails and H-pattern lever; torque-flow highlighting.
// Shaft axis = X. Cutaway removes the +Z half of bellhousing and casing.
// ═════════════════════════════════════════════════════════════════════════
export function buildManualTransmission() {
  const K = new Kit();
  const rootG = grp(K.root, 0.02, -0.02, 0);
  const alu = P(0xb4bac2, { metalness: 0.85, roughness: 0.42 });
  const aluDk = P(0x878e98, { metalness: 0.85, roughness: 0.5 });
  const aluLt = P(0xd3d8de, { metalness: 0.9, roughness: 0.3 });
  const iron = P(0x6b7280, { metalness: 1, roughness: 0.38 });
  const steel = P(0xc9ced6, { metalness: 1, roughness: 0.22 });
  const shaftMat = P(0xd6dbe1, { metalness: 1, roughness: 0.16 });
  const gearMat = P(0xaab2bc, { metalness: 1, roughness: 0.3 });
  const gearMat2 = P(0x99a2ad, { metalness: 1, roughness: 0.32 });
  const brass = P(0xd4a843, { metalness: 1, roughness: 0.3 });
  const sleeveMat = P(0xbfc6cf, { metalness: 1, roughness: 0.25 });
  const friction = P(0x3b332b, { roughness: 0.95 });
  const forkMat = P(0x8b95a3, { metalness: 1, roughness: 0.35 });
  const boltMat = P(0x4b5563, { metalness: 1, roughness: 0.4 });
  const knobMat = P(0x111827, { roughness: 0.5 });
  const glowFlow = P(0xf59e0b, { metalness: 0.6, roughness: 0.3, emissive: 0x000000 });
  const HB = Math.PI; // half shell kept on -Z side: theta from PI/2 to 3PI/2 -> z = r sin(theta) <= 0
  const LAY = -0.085;  // layshaft y
  const FW = -0.44;    // flywheel x

  // ── casing (part "casing") ──
  const cs = K.group("casing"); rootG.add(cs);
  // bellhousing: cone from engine face to gearbox, half
  const bell = own(K, "casing", new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.17, 48, 1, true, HB / 2, HB), DS(alu)), cs);
  bell.rotation.z = -Math.PI / 2; bell.position.set(-0.345, 0, 0);
  const bellFlange = own(K, "casing", new THREE.Mesh(new THREE.RingGeometry(0.19, 0.215, 48, 1, HB / 2, HB), DS(aluDk)), cs);
  bellFlange.rotation.y = Math.PI / 2; bellFlange.position.x = -0.43;
  for (let i = 0; i < 5; i++) { const a = HB / 2 + 0.3 + (i / 4) * (HB - 0.6); bolt(K, "casing", cs, boltMat, 0.006, 0.008, -0.43, Math.cos(a) * 0.202, Math.sin(a) * 0.202, "-x"); }
  // inspection hole with rubber plug on bellhousing bottom
  // gearbox casing: half cylinder + ribs
  const caseG = own(K, "casing", new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.5, 48, 1, true, HB / 2, HB), DS(alu)), cs);
  caseG.rotation.z = -Math.PI / 2; caseG.position.set(-0.01, -0.0, 0);
  for (let i = 0; i < 6; i++) { const a = HB / 2 + 0.25 + (i / 5) * (HB - 0.5); const rib = bx(K, "casing", cs, 0.46, 0.012, 0.006, aluDk, -0.01, Math.cos(a) * 0.153, Math.sin(a) * 0.153); rib.rotation.x = -a + Math.PI / 2; }
  // front wall (between bellhousing and gears) with bearing bores
  const fw = own(K, "casing", new THREE.Mesh(new THREE.RingGeometry(0.03, 0.15, 48, 1, HB / 2, HB), DS(aluDk)), cs); fw.rotation.y = -Math.PI / 2; fw.position.x = -0.26;
  const layBore = own(K, "casing", new THREE.Mesh(new THREE.RingGeometry(0.012, 0.03, 24), DS(aluDk)), cs); layBore.rotation.y = Math.PI / 2; layBore.position.set(-0.26, LAY, 0);
  // tail housing
  const tail = own(K, "casing", new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.15, 0.14, 40, 1, true, HB / 2, HB), DS(alu)), cs);
  tail.rotation.z = Math.PI / 2; tail.position.set(0.31, 0, 0);
  const tailEnd = cylX(K, "casing", cs, 0.062, 0.05, aluDk, 0.405, 0, 0);
  // case flanges & bolts along the cut
  bx(K, "casing", cs, 0.5, 0.012, 0.02, aluLt, -0.01, 0.15, -0.005);
  bx(K, "casing", cs, 0.5, 0.012, 0.02, aluLt, -0.01, -0.15, -0.005);
  // drain & filler plugs
  bolt(K, "casing", cs, boltMat, 0.008, 0.006, 0.0, -0.152, -0.04, "-y");
  bolt(K, "casing", cs, boltMat, 0.008, 0.006, 0.08, -0.02, -0.152, "-z");
  // top cover / shift tower base
  bx(K, "casing", cs, 0.2, 0.012, 0.1, aluDk, 0.0, 0.156, -0.02);
  const tower = own(K, "casing", new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.05, 28), DS(alu)), cs); tower.position.set(0.0, 0.185, 0);
  // mounts
  bx(K, "casing", cs, 0.06, 0.03, 0.05, aluDk, 0.36, -0.07, -0.03);

  // ── flywheel (part "flywheel") ──
  const fg = K.group("flywheel"); rootG.add(fg);
  const fwSpin = grp(fg, FW, 0, 0);
  const flyDisc = cylX(K, "flywheel", fwSpin, 0.17, 0.022, iron, 0, 0, 0, 64);
  const flyFriction = cylX(K, "flywheel", fwSpin, 0.15, 0.002, steel, 0.012, 0, 0, 64);
  cylX(K, "flywheel", fwSpin, 0.04, 0.026, iron, -0.002, 0, 0);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; bolt(K, "flywheel", fwSpin, boltMat, 0.005, 0.006, -0.014, Math.cos(a) * 0.028, Math.sin(a) * 0.028, "-x"); }
  for (let i = 0; i < 120; i++) { const a = (i / 120) * TAU; const t = bx(K, "flywheel", fwSpin, 0.02, 0.006, 0.005, iron, 0, Math.cos(a) * 0.173, Math.sin(a) * 0.173); t.rotation.x = a; }
  // dowels for clutch cover
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5; cylX(K, "flywheel", fwSpin, 0.004, 0.012, steel, 0.016, Math.cos(a) * 0.16, Math.sin(a) * 0.16, 12); }

  // ── clutch (part "clutch"): friction disc, pressure plate, diaphragm spring, cover, release bearing, fork ──
  const cg = K.group("clutch"); rootG.add(cg);
  const discG = grp(cg, FW + 0.02, 0, 0);   // slides along x when disengaged
  const discSpin = grp(discG);
  const facing1 = cylX(K, "clutch", discSpin, 0.14, 0.004, friction, 0, 0, 0, 64);
  const carrier = cylX(K, "clutch", discSpin, 0.125, 0.002, steel, 0.003, 0, 0, 64);
  // cushion segments
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; const sgm = bx(K, "clutch", discSpin, 0.002, 0.05, 0.012, steel, 0.004, Math.cos(a) * 0.1, Math.sin(a) * 0.1); sgm.rotation.x = a; }
  // torsion damper springs around hub
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU; const sp = own(K, "clutch", new THREE.Mesh(helix(0.007, 0.022, 5, 0.0016), brass), discSpin);
    sp.rotation.z = -Math.PI / 2; sp.position.set(-0.008, Math.cos(a) * 0.045 - Math.sin(a) * 0.011, Math.sin(a) * 0.045 + Math.cos(a) * 0.011);
    sp.rotation.x = a;
  }
  const hubD = cylX(K, "clutch", discSpin, 0.024, 0.03, steel, 0.0, 0, 0);
  // splined hub bore
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; const s = bx(K, "clutch", discSpin, 0.03, 0.003, 0.002, iron, 0, Math.cos(a) * 0.012, Math.sin(a) * 0.012); s.rotation.x = a; }
  // pressure plate
  const ppG = grp(cg, FW + 0.036, 0, 0);
  const ppSpin = grp(ppG);
  const pp = own(K, "clutch", new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.014, 64), DS(iron)), ppSpin); pp.rotation.z = -Math.PI / 2;
  const ppFace = cylX(K, "clutch", ppSpin, 0.14, 0.002, steel, -0.008, 0, 0, 64);
  // clutch cover (spins with flywheel)
  const coverG = grp(cg, FW + 0.06, 0, 0);
  const coverSpin = grp(coverG);
  const cov = own(K, "clutch", new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.165, 0.03, 48, 1, true), DS(steel)), coverSpin); cov.rotation.z = Math.PI / 2;
  const covFl = own(K, "clutch", new THREE.Mesh(new THREE.RingGeometry(0.15, 0.168, 48), DS(steel)), coverSpin); covFl.rotation.y = Math.PI / 2; covFl.position.x = -0.045;
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3; bolt(K, "clutch", coverSpin, boltMat, 0.004, 0.005, -0.044, Math.cos(a) * 0.159, Math.sin(a) * 0.159, "x"); }
  // diaphragm spring: dished disc + radial fingers
  const dia = own(K, "clutch", new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 0.012, 48, 1, true), P(0x7c8794, { metalness: 1, roughness: 0.3 })), coverSpin); dia.rotation.z = Math.PI / 2; dia.position.x = -0.004;
  const fingers = grp(coverSpin);
  for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; const f = bx(K, "clutch", fingers, 0.002, 0.05, 0.009, P(0x7c8794, { metalness: 1, roughness: 0.3 }), 0.004, Math.cos(a) * 0.03, Math.sin(a) * 0.03); f.rotation.x = a; }
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; cylX(K, "clutch", coverSpin, 0.003, 0.02, boltMat, -0.004, Math.cos(a) * 0.052, Math.sin(a) * 0.052, 10); }
  // throw-out (release) bearing on the input shaft sleeve
  const tob = grp(cg, FW + 0.1, 0, 0);
  cylX(K, "clutch", tob, 0.03, 0.026, steel, 0, 0, 0);
  cylX(K, "clutch", tob, 0.02, 0.04, aluDk, -0.005, 0, 0);
  const tobRing = own(K, "clutch", new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.004, 8, 32), steel), tob); tobRing.rotation.y = Math.PI / 2; tobRing.position.x = -0.014;
  // release fork pivoting on a ball stud on the bellhousing
  const fork = grp(cg, FW + 0.1, 0, 0);
  const forkArm = bx(K, "clutch", fork, 0.012, 0.2, 0.018, forkMat, 0.012, -0.02, 0);
  [-1, 1].forEach((s) => { const pr = bx(K, "clutch", fork, 0.02, 0.012, 0.012, forkMat, 0.0, s * 0.03, 0); });
  const stud = own(K, "clutch", new THREE.Mesh(new THREE.SphereGeometry(0.009, 16, 12), DS(steel)), cg); stud.position.set(FW + 0.112, 0.085, 0);
  rod(cg, K, "clutch", [FW + 0.112, 0.085, 0], [FW + 0.112, 0.13, -0.1], 0.006, aluDk);
  // clutch release lever to cable/hydraulic, and slave cylinder
  const relLev = bx(K, "clutch", cg, 0.012, 0.012, 0.12, forkMat, FW + 0.112, -0.125, -0.05);
  const slave = cylZ(K, "clutch", cg, 0.016, 0.05, aluDk, FW + 0.1, -0.125, -0.13);

  // ── shafts (part "shafts") ──
  const sg = K.group("shafts"); rootG.add(sg);
  const inSpin = grp(sg);     // input shaft spin about X
  const outSpin = grp(sg);    // output shaft
  const laySpin = grp(sg, 0, LAY, 0);
  // input shaft: from clutch splines to input gear
  cylX(K, "shafts", inSpin, 0.011, 0.2, shaftMat, FW + 0.12, 0, 0);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; const s = bx(K, "shafts", inSpin, 0.05, 0.0025, 0.002, steel, FW + 0.05, Math.cos(a) * 0.0115, Math.sin(a) * 0.0115); s.rotation.x = a; }
  cylX(K, "shafts", inSpin, 0.016, 0.05, shaftMat, -0.24, 0, 0);
  // output mainshaft
  cylX(K, "shafts", outSpin, 0.012, 0.62, shaftMat, 0.07, 0, 0);
  // output flange & propeller-shaft coupling (part "output") — spin group synced with the output shaft
  const og = K.group("output"); rootG.add(og);
  const outFlSpin = grp(og);
  cylX(K, "output", outFlSpin, 0.04, 0.012, steel, 0.44, 0, 0);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.4; bolt(K, "output", outFlSpin, boltMat, 0.004, 0.005, 0.447, Math.cos(a) * 0.03, Math.sin(a) * 0.03, "x"); }
  cylX(K, "output", outFlSpin, 0.02, 0.02, shaftMat, 0.455, 0, 0);
  const compFl = cylX(K, "output", outFlSpin, 0.04, 0.01, steel, 0.47, 0, 0);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.4; bolt(K, "output", outFlSpin, boltMat, 0.004, 0.005, 0.464, Math.cos(a) * 0.03, Math.sin(a) * 0.03, "-x"); }
  cylX(K, "output", outFlSpin, 0.024, 0.06, shaftMat, 0.505, 0, 0);
  const yk = grp(outFlSpin, 0.535, 0, 0);
  [-1, 1].forEach((q) => bx(K, "output", yk, 0.03, 0.012, 0.04, steel, 0.012, q * 0.028, 0));
  cylX(K, "output", yk, 0.007, 0.068, boltMat, 0.02, 0, 0);
  cylZ(K, "output", yk, 0.007, 0.068, boltMat, 0.02, 0, 0);
  // layshaft
  cylX(K, "shafts", laySpin, 0.011, 0.5, shaftMat, -0.02, 0, 0);
  // bearings (static)
  bearingX(K, "shafts", sg, 0.016, 0.03, 0.014, -0.255, 0, 0, steel, steel);
  bearingX(K, "shafts", sg, 0.012, 0.028, 0.014, 0.25, 0, 0, steel, steel);
  bearingX(K, "shafts", sg, 0.011, 0.024, 0.012, -0.25, LAY, 0, steel, steel);
  bearingX(K, "shafts", sg, 0.011, 0.024, 0.012, 0.21, LAY, 0, steel, steel);
  // pilot bearing in crankshaft end (flywheel centre)
  bearingX(K, "shafts", sg, 0.011, 0.02, 0.01, FW + 0.0, 0, 0, brass, steel);

  // ── gears (part "gears") ──
  const gg = K.group("gears"); rootG.add(gg);
  const M = 0.0042;
  // gear positions along X: input gear, 4th? Layout (front to rear): input constant-mesh, 4th, 3rd, 2nd, 1st, reverse
  const GX = { in: -0.215, g4: -0.14, g3: -0.065, g2: 0.015, g1: 0.095, rev: 0.165 };
  const Zin = 20, ZlayIn = 32;
  const Z = { g4: [30, 22], g3: [26, 26], g2: [21, 31], g1: [15, 37], rev: [14, 30] }; // [lay teeth, output teeth]
  const pr = (z) => (z * M) / 2;
  const inputGearSpin = grp(gg, GX.in, 0, 0);
  const inputGear = gearX(K, "gears", inputGearSpin, Zin, M, 0.022, gearMat, 0, 0, 0, 0.016, 0.25);
  // dog teeth on the back of input gear for 4th direct
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; const d = bx(K, "gears", inputGearSpin, 0.008, 0.005, 0.004, gearMat, 0.015, Math.cos(a) * 0.026, Math.sin(a) * 0.026); d.rotation.x = a; }
  const layGearSpins = {};
  const layIn = gearX(K, "gears", gg, ZlayIn, M, 0.022, gearMat2, GX.in, LAY, 0, 0.011, -0.25);
  layGearSpins.in = layIn;
  const outGearSpins = {};
  for (const k of ["g4", "g3", "g2", "g1", "rev"]) {
    const [zl, zo] = Z[k];
    layGearSpins[k] = gearX(K, "gears", gg, zl, M, 0.02, gearMat2, GX[k], LAY, 0, 0.011, -0.25);
    // output gears ride freely on the output shaft (needle bearings) -> spin group separate
    const os = grp(gg, GX[k], 0, 0); outGearSpins[k] = os;
    gearX(K, "gears", os, zo, M, 0.02, gearMat, 0, 0, 0, 0.014, 0.25);
    // dog teeth ring facing the synchronizer
    const side = (k === "g4" || k === "g3") ? -1 : 1;
    const cone = own(K, "gears", new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.008, 32), DS(gearMat)), os); cone.rotation.z = -Math.PI / 2; cone.position.x = side * 0.014;
    for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; const d = bx(K, "gears", os, 0.006, 0.004, 0.003, gearMat, side * 0.013, Math.cos(a) * 0.03, Math.sin(a) * 0.03); d.rotation.x = a; }
  }
  // reverse idler gear on its own shaft, behind
  const revIdler = grp(gg, GX.rev, LAY / 2, -0.062);
  const revIdlerSpin = grp(revIdler);
  gearX(K, "gears", revIdlerSpin, 18, M, 0.02, gearMat2, 0, 0, 0, 0.006, 0);
  cylX(K, "gears", gg, 0.006, 0.05, shaftMat, GX.rev, LAY / 2, -0.062);
  // speedometer drive gear on output
  const speedo = gearX(K, "gears", gg, 12, 0.0035, 0.01, P(0xe5e7eb, { roughness: 0.4 }), 0.29, 0, 0, 0.012, 0.6);

  // ── synchronizers (part "synchronizer") ──
  const yg = K.group("synchronizer"); rootG.add(yg);
  // 3-4 synchro between g4 and g3, 1-2 between g2 and g1, reverse sleeve on g1? reverse uses 1-2 sleeve or separate. Use separate reverse dog at rev gear.
  const syn = {};
  function makeSyn(name, x) {
    const hub = grp(yg, x, 0, 0);
    const hubSpin = grp(hub); hub.userData.spin = hubSpin;
    cylX(K, "synchronizer", hubSpin, 0.03, 0.012, steel, 0, 0, 0, 32);
    for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; const t = bx(K, "synchronizer", hubSpin, 0.012, 0.003, 0.0025, steel, 0, Math.cos(a) * 0.031, Math.sin(a) * 0.031); t.rotation.x = a; }
    const sleeve = grp(hub);
    const sl = own(K, "synchronizer", new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.02, 40, 1, true), DS(sleeveMat)), sleeve); sl.rotation.z = -Math.PI / 2;
    for (let i = 0; i < 30; i++) { const a = (i / 30) * TAU; const t = bx(K, "synchronizer", sleeve, 0.02, 0.003, 0.0025, sleeveMat, 0, Math.cos(a) * 0.0375, Math.sin(a) * 0.0375); t.rotation.x = a; }
    const groove = own(K, "synchronizer", new THREE.Mesh(new THREE.TorusGeometry(0.041, 0.002, 6, 40), forkMat), sleeve); groove.rotation.y = Math.PI / 2;
    [-1, 1].forEach((s) => {
      const br = own(K, "synchronizer", new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.026, 0.008, 32, 1, true), DS(brass)), hub); br.rotation.z = -Math.PI / 2; br.position.x = s * 0.016;
      for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; const key = bx(K, "synchronizer", hubSpin, 0.014, 0.004, 0.005, steel, 0, Math.cos(a) * 0.03, Math.sin(a) * 0.03); key.rotation.x = a; }
    });
    hub.userData.sleeve = sleeve;
    syn[name] = hub;
    return hub;
  }
  makeSyn("s34", (GX.g4 + GX.g3) / 2);
  makeSyn("s12", (GX.g2 + GX.g1) / 2);
  // reverse engagement: sliding reverse gear on output (moves to mesh with idler)
  const revSlide = grp(yg, GX.rev, 0, 0);
  const revSlideSpin = grp(revSlide);
  gearX(K, "synchronizer", revSlideSpin, Z.rev[1], M, 0.018, sleeveMat, 0, 0, 0, 0.014, 0);
  syn.rev = revSlide;

  // ── shifter (part "shifter"): forks, rails, H lever ──
  const hg = K.group("shifter"); rootG.add(hg);
  const forks = {};
  function makeFork(name, x, yTarget) {
    const f = grp(hg, x, 0, 0);
    // fork crescent around sleeve groove
    const arc = own(K, "shifter", new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.004, 8, 32, Math.PI * 1.1), forkMat), f); arc.rotation.y = Math.PI / 2; arc.rotation.x = Math.PI * 0.95 - Math.PI * 0.0;
    arc.rotation.z = 0;
    const stem = bx(K, "shifter", f, 0.01, 0.06, 0.012, forkMat, 0, 0.07, -0.0);
    const boss = cylX(K, "shifter", f, 0.011, 0.03, forkMat, 0, 0.105, 0);
    forks[name] = f;
  }
  makeFork("s34", (GX.g4 + GX.g3) / 2);
  makeFork("s12", (GX.g2 + GX.g1) / 2);
  makeFork("rev", GX.rev);
  // rails
  [-0.03, 0.0, 0.03].forEach((z, i) => cylX(K, "shifter", hg, 0.006, 0.46, steel, -0.01, 0.105, z - 0.0));
  // selector shaft & shift finger
  const selShaft = cylX(K, "shifter", hg, 0.007, 0.2, steel, 0.1, 0.135, 0);
  const finger = grp(hg, 0.0, 0.135, 0);
  bx(K, "shifter", finger, 0.012, 0.035, 0.01, forkMat, 0, -0.015, 0);
  // shift lever with ball pivot in tower and knob
  const lever = grp(hg, 0.0, 0.19, 0);
  const ball = own(K, "shifter", new THREE.Mesh(new THREE.SphereGeometry(0.016, 20, 14), P(0xe5e7eb, { roughness: 0.5 })), lever);
  rod(lever, K, "shifter", [0, 0, 0], [0, 0.16, 0], 0.006, steel);
  const knob = own(K, "shifter", new THREE.Mesh(new THREE.SphereGeometry(0.022, 24, 16), DS(knobMat)), lever); knob.position.y = 0.17;
  const boot = own(K, "shifter", new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.045, 0.04, 24, 1, true), P(0x1f2937, { roughness: 0.9 })), hg); boot.position.set(0, 0.225, 0);

  // torque flow arrows (cones) along the path
  const flowMarks = grp(rootG);

  const lb = [
    mkLabel32(K.root, "1 · CLUTCH PEDAL DOWN: DISC RELEASED", "#38bdf8", 0.0, 0.46, 0.05, 0.2),
    mkLabel32(K.root, "2 · LEVER TO 1ST: SLEEVE LOCKS 1ST GEAR", "#f472b6", 0.0, 0.46, 0.05, 0.2),
    mkLabel32(K.root, "3 · CLUTCH ENGAGED: TORQUE FLOWS IN 1ST", "#fb923c", 0.0, 0.46, 0.05, 0.2),
    mkLabel32(K.root, "4 · SYNCHRO MATCHES SPEEDS FOR 2ND & 3RD", "#fbbf24", 0.0, 0.46, 0.05, 0.2),
    mkLabel32(K.root, "5 · 4TH GEAR: DIRECT DRIVE 1:1", "#a3e635", 0.0, 0.46, 0.05, 0.2),
    mkLabel32(K.root, "6 · REVERSE: IDLER GEAR REVERSES ROTATION", "#f43f5e", 0.0, 0.46, 0.05, 0.2),
  ];
  const hud = makeTransHud();
  const CAMS = [
    [[-0.3, 0.02, 0.0], 0.341, [0.45, 0.3, 0.84]],
    [[0.0, 0.06, 0.0], 0.440, [0.4, 0.35, 0.85]],
    [[-0.08, 0.0, 0.0], 0.473, [0.5, 0.28, 0.82]],
    [[-0.02, 0.0, 0.0], 0.385, [0.3, 0.3, 0.9]],
    [[-0.05, 0.0, 0.0], 0.429, [0.35, 0.3, 0.89]],
    [[0.02, 0.0, 0.0], 0.495, [0.55, 0.3, 0.78]],
  ];
  return {
    K, closeup: "synchronizer", closeDir: [0.3, 0.4, 2.0], steps: TRANS_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      casing: [0, 0, -0.12], output: [0.12, 0, 0], flywheel: [-0.1, 0, 0], clutch: [-0.05, 0.06, 0.08], shafts: [0, -0.06, 0],
      gears: [0, -0.02, 0.1], synchronizer: [0, 0.05, 0.12], shifter: [0, 0.12, 0],
    },
    animate(t) {
      const p = ((t % TRANS_T) + TRANS_T) % TRANS_T, S = transState(p), ph = S.ph;
      fwSpin.rotation.x = S.engA;
      discSpin.rotation.x = S.discA;
      ppSpin.rotation.x = S.engA; coverSpin.rotation.x = S.engA; fingers.rotation.x = 0;
      // clutch disengage: disc moves back from flywheel, pressure plate pulled back by diaphragm, release bearing pushed forward
      discG.position.x = FW + 0.02 - S.clutch * 0.006;
      ppG.position.x = FW + 0.036 + S.clutch * 0.006;
      tob.position.x = FW + 0.1 - S.clutch * 0.012;
      fork.rotation.z = -S.clutch * 0.12;
      inSpin.rotation.x = S.inA; inputGearSpin.rotation.x = S.inA;
      laySpin.rotation.x = S.layA; layIn.rotation.x = S.layA;
      for (const k of ["g4", "g3", "g2", "g1", "rev"]) { layGearSpins[k].rotation.x = S.layA; outGearSpins[k].rotation.x = S.freeA[k]; }
      revIdlerSpin.rotation.x = -S.layA * (Z.rev[0] / 18);
      outSpin.rotation.x = S.outA; outFlSpin.rotation.x = S.outA;
      speedo.rotation.x = S.outA;
      syn.s34.userData.spin.rotation.x = S.outA; syn.s12.userData.spin.rotation.x = S.outA; revSlideSpin.rotation.x = S.outA;
      syn.s34.userData.sleeve.position.x = S.s34 * 0.018;
      syn.s12.userData.sleeve.position.x = S.s12 * 0.018;
      forks.s34.position.x = (GX.g4 + GX.g3) / 2 + S.s34 * 0.018;
      forks.s12.position.x = (GX.g2 + GX.g1) / 2 + S.s12 * 0.018;
      revSlide.position.x = S.rev * 0.0;
      // lever H-pattern: x = left/right selection, z = fore/aft
      lever.rotation.z = -S.levX * 0.22;
      lever.rotation.x = S.levZ * 0.22;
      finger.position.x = S.levX * 0.03;
      fadeLb32(lb, ph); fitLabels32(lb, ph);
      hud.draw(p);
    },
  };
}

// ═════════════════════════════════════════════════════════════════════════
// 🚲 #121 汽車差速器 Automotive Open Differential
// cutaway cast-iron differential carrier housing & axle tubes, driveshaft with universal-joint yoke, hypoid pinion
// on tapered roller bearings meshing below centre with the bolted ring gear, differential carrier cage on side
// bearings, cross-pin shaft with two spider bevel gears, left & right side bevel gears splined to flanged
// half-shafts and wheel hubs with brake discs. Straight driving vs cornering speed split.
// Axle axis = X, driveshaft along +Z.
// ═════════════════════════════════════════════════════════════════════════
export function buildAutomotiveDifferential() {
  const K = new Kit();
  const rootG = grp(K.root, 0, -0.02, 0);
  const iron = P(0x4b5563, { metalness: 0.8, roughness: 0.55 });
  const ironLt = P(0x6b7280, { metalness: 0.8, roughness: 0.5 });
  const steel = P(0xc9ced6, { metalness: 1, roughness: 0.22 });
  const shaftMat = P(0xd6dbe1, { metalness: 1, roughness: 0.16 });
  const gearMat = P(0xb0b7c0, { metalness: 1, roughness: 0.28 });
  const gearDk = P(0x8d96a1, { metalness: 1, roughness: 0.32 });
  const cageMat = P(0x9aa3ad, { metalness: 0.9, roughness: 0.4 });
  const boltMat = P(0x3f4650, { metalness: 1, roughness: 0.4 });
  const discMat = P(0xa8b0ba, { metalness: 1, roughness: 0.25 });
  const calMat = P(0xb91c1c, { metalness: 0.4, roughness: 0.4, clearcoat: 0.4 });
  const tyre = P(0x1c1f24, { roughness: 0.9 });
  const HB = Math.PI;
  const HY = -0.035; // hypoid offset of pinion below axle centre

  // ── housing (part "housing") ──
  const hg = K.group("housing"); rootG.add(hg);
  // pumpkin: sphere-ish half shell, cut on +Z? The cover is at the rear (-Z) on real axles; cutaway removes front? We'll remove +Z half so camera sees inside, driveshaft enters from -Z? 
  // Use driveshaft from +Z but keep it short and let it enter through the front opening — instead put driveshaft along -Z (rear) and cut +Z. Simpler: driveshaft along +Z entering the opening.
  const pump = own(K, "housing", new THREE.Mesh(new THREE.SphereGeometry(0.17, 48, 32, Math.PI, Math.PI), DS(iron)), hg);
  pump.scale.set(1.0, 1.0, 0.95);
  // rear cover flange ring (on -Z)
  const coverRing = own(K, "housing", new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.008, 8, 48), ironLt), hg); coverRing.position.z = -0.1;
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; bolt(K, "housing", hg, boltMat, 0.005, 0.006, Math.cos(a) * 0.15, Math.sin(a) * 0.15, -0.108, "-z"); }
  // axle tubes
  [-1, 1].forEach((s) => {
    cylX(K, "housing", hg, 0.04, 0.3, ironLt, s * 0.31, 0, 0);
    const fl = cylX(K, "housing", hg, 0.062, 0.012, iron, s * 0.165, 0, 0);
    for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.78; bolt(K, "housing", hg, boltMat, 0.004, 0.005, s * 0.172, Math.cos(a) * 0.052, Math.sin(a) * 0.052, s > 0 ? "x" : "-x"); }
    // spring seat pad & shock bracket
    bx(K, "housing", hg, 0.07, 0.012, 0.06, iron, s * 0.33, -0.046, 0);
    bx(K, "housing", hg, 0.03, 0.04, 0.008, iron, s * 0.38, 0.0, -0.045);
    // brake backing plate
    const bp = cylX(K, "housing", hg, 0.1, 0.006, ironLt, s * 0.455, 0, 0, 48);
  });
  // pinion nose housing (front of pumpkin) — along Z
  const nose = own(K, "housing", new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.075, 0.1, 36, 1, true, Math.PI, Math.PI), DS(iron)), hg);
  nose.rotation.x = Math.PI / 2; nose.position.set(0, HY, 0.17);
  // fill plug
  bolt(K, "housing", hg, boltMat, 0.009, 0.006, 0.06, 0.02, -0.165, "-z");
  // side bearing caps inside
  [-1, 1].forEach((s) => { const cap = own(K, "housing", new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.007, 8, 24, Math.PI), ironLt), hg); cap.rotation.y = Math.PI / 2; cap.position.set(s * 0.105, 0, 0); cap.rotation.x = Math.PI; });

  // ── driveshaft (part "driveshaft") ──
  const dg = K.group("driveshaft"); rootG.add(dg);
  const dsSpin = grp(dg, 0, HY, 0);
  cylZ(K, "driveshaft", dsSpin, 0.03, 0.16, shaftMat, 0, 0, 0.33);
  // U-joint yoke
  const yoke = grp(dsSpin, 0, 0, 0.42);
  cylZ(K, "driveshaft", yoke, 0.034, 0.02, steel, 0, 0, 0);
  [-1, 1].forEach((s) => { bx(K, "driveshaft", yoke, 0.012, 0.05, 0.04, steel, s * 0.03, 0, 0.028); });
  const cross = grp(yoke, 0, 0, 0.04);
  cylX(K, "driveshaft", cross, 0.007, 0.07, steel, 0, 0, 0);
  cylY(K, "driveshaft", cross, 0.007, 0.07, steel, 0, 0, 0);
  [-1, 1].forEach((s) => { cylX(K, "driveshaft", cross, 0.011, 0.014, gearDk, s * 0.03, 0, 0, 16); cylY(K, "driveshaft", cross, 0.011, 0.014, gearDk, 0, s * 0.03, 0, 16); });
  // companion flange & pinion nut
  const comp = cylZ(K, "driveshaft", dsSpin, 0.046, 0.012, steel, 0, 0, 0.235);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.5; bolt(K, "driveshaft", dsSpin, boltMat, 0.004, 0.005, Math.cos(a) * 0.034, Math.sin(a) * 0.034, 0.242, "z"); }
  const pnut = own(K, "driveshaft", new THREE.Mesh(cyl(0.016, 0.012, 6), boltMat), dsSpin); pnut.rotation.x = Math.PI / 2; pnut.position.z = 0.222;

  // ── pinion (part "pinion") ──
  const png = K.group("pinion"); rootG.add(png);
  const pinSpin = grp(png, 0, HY, 0);
  cylZ(K, "pinion", pinSpin, 0.016, 0.2, shaftMat, 0, 0, 0.12);
  // hypoid pinion gear: tapered body with spiral-ish teeth
  const pinGear = grp(pinSpin, 0, 0, 0.0);
  const pb = own(K, "pinion", new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.034, 0.05, 32), DS(gearMat)), pinGear); pb.rotation.x = Math.PI / 2;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU; const tgr = grp(pinGear); tgr.rotation.z = a;
    const t = bx(K, "pinion", tgr, 0.006, 0.009, 0.05, gearDk, 0, 0.031, 0); t.rotation.y = 0.35;
  }
  // tapered roller bearings
  [0.045, 0.15].forEach((z) => {
    const b = grp(png, 0, HY, z);
    const outer = own(K, "pinion", new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.016, 32, 1, true), DS(steel)), b); outer.rotation.x = Math.PI / 2;
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; const r = own(K, "pinion", new THREE.Mesh(cyl(0.004, 0.014, 8, 0.005), steel), b); r.rotation.x = Math.PI / 2; r.position.set(Math.cos(a) * 0.025, Math.sin(a) * 0.025, 0); }
  });
  // oil seal
  const seal = own(K, "pinion", new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.005, 8, 32), tyre), png); seal.position.set(0, HY, 0.215);

  // ── ring gear (part "ringgear") ──
  const rg = K.group("ringgear"); rootG.add(rg);
  const carrierSpin = grp(rg); // rotates about X; ring gear bolted to carrier
  const RGX = -0.045;
  const ring = grp(carrierSpin, RGX, 0, 0);
  const ringBody = own(K, "ringgear", new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.026, 72), DS(gearMat)), ring); ringBody.rotation.z = -Math.PI / 2;
  const ringIn = own(K, "ringgear", new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.028, 64, 1, true), DS(gearDk)), ring); ringIn.rotation.z = -Math.PI / 2;
  for (let i = 0; i < 43; i++) {
    const a = (i / 43) * TAU; const tgr = grp(ring); tgr.rotation.x = a;
    const t = bx(K, "ringgear", tgr, 0.024, 0.008, 0.006, gearDk, 0, 0.128, 0); t.rotation.y = 0.4; // spiral bevel look
  }
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; bolt(K, "ringgear", ring, boltMat, 0.005, 0.006, 0.014, Math.cos(a) * 0.088, Math.sin(a) * 0.088, "x"); }

  // ── carrier (part "carrier") ──
  const cg = K.group("carrier"); rootG.add(cg);
  const cage = grp(cg);
  // cage: two side discs + windows frame
  [-0.07, 0.07].forEach((x) => {
    const d = own(K, "carrier", new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.012, 40), DS(cageMat)), cage); d.rotation.z = -Math.PI / 2; d.position.x = x + 0.0;
    const j = cylX(K, "carrier", cage, 0.03, 0.03, cageMat, x * 1.35, 0, 0);
  });
  // cage bridges (top/bottom) connecting the discs, leaving windows
  [0, Math.PI].forEach((a) => { const b = bx(K, "carrier", cage, 0.14, 0.018, 0.05, cageMat, 0, Math.cos(a) * 0.07, Math.sin(a) * 0.07); });
  [Math.PI / 2].forEach((a) => { const b = bx(K, "carrier", cage, 0.14, 0.05, 0.018, cageMat, 0, Math.cos(a) * 0.07, -Math.sin(a) * 0.07); });
  // flange for ring gear bolts
  const rfl = own(K, "carrier", new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.008, 48), DS(cageMat)), cage); rfl.rotation.z = -Math.PI / 2; rfl.position.x = RGX + 0.017;
  // side bearings
  [-0.105, 0.105].forEach((x) => bearingX(K, "carrier", cg, 0.03, 0.042, 0.014, x, 0, 0, steel, steel));

  // ── spider gears (part "spider") ──
  const spg = K.group("spider"); rootG.add(spg);
  const spiderOrbit = grp(spg); // rotates with carrier about X
  const pinShaft = cylY(K, "spider", spiderOrbit, 0.008, 0.15, shaftMat, 0, 0, 0);
  const lockBolt = bolt(K, "spider", spiderOrbit, boltMat, 0.004, 0.006, 0, 0.076, 0, "y");
  const spiders = [];
  [1, -1].forEach((s) => {
    const sp = grp(spiderOrbit, 0, s * 0.045, 0);
    if (s < 0) sp.rotation.x = Math.PI;
    const bg = bevelGear(K, "spider", sp, 10, 0.03, 0.018, 0.02, gearMat, gearDk);
    const thr = own(K, "spider", new THREE.Mesh(new THREE.SphereGeometry(0.036, 20, 8, 0, TAU, 0, Math.PI / 2), DS(gearDk)), sp); thr.position.y = 0.012; if (s > 0) thr.rotation.x = Math.PI; else thr.rotation.x = 0;
    spiders.push(sp);
  });

  // ── side gears (part "sidegears") ──
  const sdg = K.group("sidegears"); rootG.add(sdg);
  const sideSpins = [];
  [-1, 1].forEach((s) => {
    const sd = grp(sdg, s * 0.05, 0, 0);
    sd.rotation.z = s > 0 ? -Math.PI / 2 : Math.PI / 2; // bevel axis along X, apex toward centre
    bevelGear(K, "sidegears", sd, 16, 0.046, 0.03, 0.022, gearMat, gearDk);
    sideSpins.push(sd);
  });

  // ── axle shafts & hubs (part "axles") ──
  const ag = K.group("axles"); rootG.add(ag);
  const axleSpins = [];
  [-1, 1].forEach((s) => {
    const ax = grp(ag); axleSpins.push(ax);
    cylX(K, "axles", ax, 0.016, 0.44, shaftMat, s * 0.27, 0, 0);
    // splines at inner end
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; const sp = bx(K, "axles", ax, 0.04, 0.003, 0.002, steel, s * 0.07, Math.cos(a) * 0.0165, Math.sin(a) * 0.0165); sp.rotation.x = a; }
    // wheel hub flange
    const hf = cylX(K, "axles", ax, 0.065, 0.012, steel, s * 0.49, 0, 0, 40);
    for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; cylX(K, "axles", ax, 0.005, 0.03, boltMat, s * 0.505, Math.cos(a) * 0.045, Math.sin(a) * 0.045, 10); }
    // brake disc (rotor) with hat
    const hat = cylX(K, "axles", ax, 0.05, 0.03, discMat, s * 0.47, 0, 0, 40);
    const rotor = cylX(K, "axles", ax, 0.115, 0.01, discMat, s * 0.465, 0, 0, 64);
    for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; const v = bx(K, "axles", ax, 0.012, 0.004, 0.03, gearDk, s * 0.465, Math.cos(a) * 0.085, Math.sin(a) * 0.085); v.rotation.x = a; }
    // wheel bearing
    bearingX(K, "axles", ag, 0.016, 0.03, 0.016, s * 0.43, 0, 0, steel, steel);
  });
  // brake calipers (static, attached to housing side)
  [-1, 1].forEach((s) => {
    const cal = bx(K, "axles", ag, 0.04, 0.06, 0.05, calMat, s * 0.465, 0.1, -0.02);
    bx(K, "axles", ag, 0.012, 0.05, 0.008, ironLt, s * 0.465, 0.07, -0.05);
  });

  const lb = [
    mkLabel32(K.root, "1 · DRIVESHAFT TURNS THE HYPOID PINION", "#38bdf8", 0.0, 0.36, 0.05, 0.2),
    mkLabel32(K.root, "2 · PINION DRIVES RING GEAR: 90° & REDUCTION", "#f472b6", 0.0, 0.36, 0.05, 0.2),
    mkLabel32(K.root, "3 · STRAIGHT: BOTH WHEELS SAME SPEED", "#22c55e", 0.0, 0.36, 0.05, 0.2),
    mkLabel32(K.root, "4 · LEFT TURN: SPIDERS SPIN, RIGHT WHEEL FASTER", "#fb923c", 0.0, 0.36, 0.05, 0.2),
    mkLabel32(K.root, "5 · RIGHT TURN: LEFT WHEEL FASTER", "#fbbf24", 0.0, 0.36, 0.05, 0.2),
    mkLabel32(K.root, "6 · OUTER WHEEL ALWAYS TURNS FASTER IN A BEND", "#a855f7", 0.0, 0.36, 0.05, 0.2),
  ];
  const hud = makeDiffHud();
  const CAMS = [
    [[0.0, -0.02, 0.15], 0.350, [0.45, 0.3, 0.84]],
    [[-0.02, -0.02, 0.05], 0.310, [0.35, 0.3, 0.89]],
    [[0.0, 0.0, 0.0], 0.475, [0.3, 0.35, 0.89]],
    [[0.0, 0.0, 0.0], 0.450, [0.25, 0.3, 0.92]],
    [[0.0, 0.0, 0.0], 0.450, [0.25, 0.3, 0.92]],
    [[0.0, 0.0, 0.0], 0.525, [0.55, 0.3, 0.78]],
  ];
  return {
    K, closeup: "spider", closeDir: [0.3, 0.4, 2.0], steps: DIFF_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      housing: [0, 0, -0.12], driveshaft: [0, 0, 0.14], pinion: [0, -0.04, 0.08], ringgear: [-0.02, 0.1, 0.04],
      carrier: [0, 0.08, -0.04], spider: [0, 0.0, 0.1], sidegears: [0, -0.08, 0.06], axles: [0, -0.06, 0],
    },
    animate(t) {
      const p = ((t % DIFF_T) + DIFF_T) % DIFF_T, S = diffState(p), ph = S.ph;
      dsSpin.rotation.z = S.drvA;
      pinSpin.rotation.z = S.drvA;
      carrierSpin.rotation.x = S.carA;
      cage.rotation.x = S.carA;
      spiderOrbit.rotation.x = S.carA;
      spiders[0].rotation.y = S.spiA;
      spiders[1].rotation.y = -S.spiA;
      sideSpins[0].rotation.y = S.leftA - S.carA;
      sideSpins[1].rotation.y = -(S.rightA - S.carA);
      axleSpins[0].rotation.x = S.leftA;
      axleSpins[1].rotation.x = S.rightA;
      fadeLb32(lb, ph); fitLabels32(lb, ph);
      hud.draw(p);
    },
  };
}
