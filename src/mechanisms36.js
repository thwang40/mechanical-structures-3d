import * as THREE from "three";
import { Kit, cyl, box, rbox, tube, lathe, helix, gear, extrude, sm, TAU } from "./mechanisms.js";
import {
  TB_T, TB_STEPS, tbState, DCT_T, DCT_STEPS, dctState, CVJ_T, CVJ_STEPS, cvjState,
  PG_T, PG_STEPS, pgState, BG_T, BG_STEPS, bgState, PT_T, PT_STEPS, ptState,
  makePantoHud, makeBogieHud, makePointHud,
} from "./medviz.js";

// ── v61: auto-sized, non-clipping step labels (same helper as mechanisms34.js v61) ──
const LABEL_CAM = { cam: null };
function mkLabel36(parent, text, color, x, y, z, w = 0.22) {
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
const fadeLb36 = (arr, ph) => arr.forEach((l, i) => {
  if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18;
  else l.material.opacity = 0;
});
const _lv = new THREE.Vector3(), _lr = new THREE.Vector3(), _lu = new THREE.Vector3();
function fitLabels36(arr, ph) {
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

// ── v63 geometry constants (pantograph) ──
const AX = -0.2, AY = 0.15, L1 = 0.30, L2 = 0.30;
const F0 = [AX - 0.05, AY - 0.034];
const WIRE_Y = 0.713;


// ═════════════════════════════════════════════════════════════════════════
// 🚲 #131 高鐵單臂集電弓與高壓集電機構 High-Speed Rail Single-Arm Pantograph & Catenary Contact
// roof section on 3 ribbed porcelain insulators, steel base frame, pneumatic air-bellows lift actuator, hydraulic
// damper, lower forged tubular arm, articulated upper V-arm, parallel pushrod leveling linkage (head stays level),
// spring-suspended collector pan with twin graphite carbon strips & curved end horns, braided copper shunt jumpers,
// overhead contact wire, messenger cable & droppers. Travel direction = X, across-track = Z, up = Y.
// ═════════════════════════════════════════════════════════════════════════
export function buildHighSpeedPantograph() {
  const K = new Kit();
  const rootG = grp(K.root, 0, -0.3, 0);
  const roofMat = P(0xd9dde2, { metalness: 0.35, roughness: 0.55 });
  const roofDk = P(0x8b939c, { metalness: 0.5, roughness: 0.5 });
  const porc = P(0x7a4a2c, { metalness: 0.05, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 });
  const steel = P(0x6d7680, { metalness: 0.85, roughness: 0.42 });
  const steelDk = P(0x3f4750, { metalness: 0.8, roughness: 0.5 });
  const armMat = P(0xb9c0c7, { metalness: 0.9, roughness: 0.32 });
  const armMat2 = P(0xa3abb3, { metalness: 0.9, roughness: 0.36 });
  const bellowsMat = P(0x1f2429, { metalness: 0.1, roughness: 0.8 });
  const rubber = P(0x2a2f35, { metalness: 0.05, roughness: 0.85 });
  const carbon = P(0x2b2b2e, { metalness: 0.2, roughness: 0.7 });
  const copper = P(0xc87533, { metalness: 1, roughness: 0.35 });
  const copperDk = P(0x9a5a2a, { metalness: 1, roughness: 0.45 });
  const springMat = P(0xd4d8dc, { metalness: 1, roughness: 0.25 });
  const boltMat = P(0x525a63, { metalness: 0.9, roughness: 0.4 });
  const redMat = P(0xc0392b, { metalness: 0.4, roughness: 0.5 });
  const PG = (id) => { const g = K.group(id); rootG.add(g); return g; };
  const setRod = (m, a, b) => {
    const A = V3(a), B = V3(b), d = new THREE.Vector3().subVectors(B, A), L = d.length();
    m.scale.y = L / m.userData.L0;
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    m.position.copy(A).add(B).multiplyScalar(0.5);
  };
  const mkRod = (id, parent, r, mat, seg = 12) => { const m = own(K, id, new THREE.Mesh(cyl(r, 1, seg), mat), parent); m.userData.L0 = 1; return m; };

  // ── roof, insulators (part "insulators") ──
  const ins = PG("insulators");
  {
    // curved roof panel of the car
    const roof = own(K, "insulators", new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.86, 48, 1, true, Math.PI - 0.27, 0.54), DS(roofMat)), ins);
    roof.rotation.z = Math.PI / 2; roof.position.set(0, -1.6, 0);
    [-0.43, 0.43].forEach((x) => { const e = own(K, "insulators", new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.585, 0.004, 48, 1, false, Math.PI - 0.27, 0.54), DS(roofDk)), ins); e.rotation.z = Math.PI / 2; e.position.set(x, -1.6, 0); });
    // roof cable duct & HV cable toward the car
    bx(K, "insulators", ins, 0.5, 0.012, 0.03, roofDk, 0.0, 0.012, 0.17);
  }
  const INS = [[-0.19, 0.085], [0.19, 0.085], [0.0, -0.1]];
  const INS_TOP = 0.112;
  INS.forEach(([x, z]) => {
    const pts = [[0, 0], [0.046, 0], [0.046, 0.012], [0.03, 0.014]];
    for (let i = 0; i < 5; i++) { const y = 0.018 + i * 0.016; pts.push([0.024, y], [0.041, y + 0.005], [0.041, y + 0.009], [0.024, y + 0.013]); }
    pts.push([0.026, 0.1], [0.03, 0.104], [0, 0.104]);
    const m = own(K, "insulators", new THREE.Mesh(lathe(pts, 40), porc), ins); m.position.set(x, 0.004, z);
    // cast base flange & top cap with bolts
    cylY(K, "insulators", ins, 0.05, 0.006, steelDk, x, 0.003, z, 32);
    cylY(K, "insulators", ins, 0.034, 0.01, steelDk, x, INS_TOP + 0.002, z, 32);
    for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU + 0.4; bolt(K, "insulators", ins, boltMat, 0.004, 0.005, x + Math.cos(a) * 0.04, 0.006, z + Math.sin(a) * 0.04); }
  });

  // ── base frame (part "baseFrame") ──
  const bf = PG("baseFrame");
  const BFY = INS_TOP + 0.008;
  {
    // two longitudinal side rails (channel) + cross members, bolted to the insulator caps
    [-0.1, 0.1].forEach((z) => { bx(K, "baseFrame", bf, 0.5, 0.022, 0.018, steel, 0, BFY + 0.011, z); bx(K, "baseFrame", bf, 0.5, 0.004, 0.03, steelDk, 0, BFY + 0.002, z); });
    [-0.22, 0.0, 0.22].forEach((x) => bx(K, "baseFrame", bf, 0.018, 0.016, 0.22, steel, x, BFY + 0.01, 0));
    INS.forEach(([x, z]) => { bx(K, "baseFrame", bf, 0.07, 0.006, 0.07, steelDk, x, BFY - 0.002, z); });
    // main shaft bearing pedestals at the −X end
    [-0.07, 0.07].forEach((z) => { bx(K, "baseFrame", bf, 0.04, 0.05, 0.022, steel, AX, BFY + 0.03, z); cylZ(K, "baseFrame", bf, 0.016, 0.026, steelDk, AX, AY, z, 24); });
    // lower-arm main shaft
    cylZ(K, "baseFrame", bf, 0.011, 0.19, armMat, AX, AY, 0, 20);
    // down-stop rubber buffers & latch hook for the lowered position
    [-0.05, 0.05].forEach((z) => cylY(K, "baseFrame", bf, 0.012, 0.018, rubber, 0.2, BFY + 0.03, z, 16));
    bx(K, "baseFrame", bf, 0.02, 0.03, 0.012, redMat, 0.235, BFY + 0.03, 0);
    // roof cable terminal on the frame
    cylY(K, "baseFrame", bf, 0.008, 0.03, copper, -0.24, BFY + 0.03, 0.06, 12);
  }

  // ── air bellows & damper (part "bellows") ──
  const bw = PG("bellows");
  const BLX = AX + 0.085;
  let bellowsTop, bellowsRod;
  {
    bx(K, "bellows", bw, 0.1, 0.008, 0.1, steelDk, BLX, BFY + 0.024, 0);
    // convoluted rubber bellows: stacked tori whose spacing grows with lift
    const rings = [];
    for (let i = 0; i < 4; i++) { const t = own(K, "bellows", new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.011, 10, 36), bellowsMat), bw); t.rotation.x = Math.PI / 2; t.position.set(BLX, BFY + 0.03, 0); rings.push(t); }
    bellowsTop = grp(bw, BLX, BFY + 0.05, 0);
    cylY(K, "bellows", bellowsTop, 0.046, 0.008, steelDk, 0, 0, 0, 32);
    bellowsRod = mkRod("bellows", bw, 0.006, armMat);
    bw.userData.rings = rings;
    // air supply pipe from the roof to the bellows base, with a pressure regulator
    polyTube(K, "bellows", bw, [[BLX, BFY + 0.026, 0.045], [BLX + 0.03, BFY + 0.02, 0.09], [BLX + 0.1, 0.03, 0.13], [BLX + 0.16, 0.02, 0.15]], 0.004, copperDk);
    cylX(K, "bellows", bw, 0.014, 0.03, steel, BLX + 0.12, 0.03, 0.14, 20);
  }
  // hydraulic damper: body on the base frame, rod to a lug on the lower arm
  const DMP_A = [AX - 0.07, BFY + 0.03, 0.085];
  let damperBody, damperRod;
  {
    const br = bx(K, "bellows", bw, 0.02, 0.03, 0.012, steel, DMP_A[0], DMP_A[1] - 0.012, DMP_A[2]);
    damperBody = mkRod("bellows", bw, 0.011, steelDk, 20);
    damperRod = mkRod("bellows", bw, 0.0045, springMat);
  }

  // ── lower arm (part "lowerArm") ──
  const la = PG("lowerArm");
  const lowerP = grp(la, AX, AY, 0); // rotates about Z by alpha
  {
    // forged tapered tube from the main shaft to the knee, with a boss at each end
    const t = own(K, "lowerArm", new THREE.Mesh(cyl(0.013, L1 - 0.03, 20, 0.02), armMat), lowerP); t.rotation.z = -Math.PI / 2; t.position.x = L1 / 2;
    cylZ(K, "lowerArm", lowerP, 0.026, 0.15, armMat2, 0, 0, 0, 24);
    cylZ(K, "lowerArm", lowerP, 0.022, 0.05, armMat2, L1, 0, 0, 24);
    // crank lug for the bellows push rod & damper lug
    bx(K, "lowerArm", lowerP, 0.03, 0.03, 0.012, armMat2, 0.075, -0.022, 0);
    bx(K, "lowerArm", lowerP, 0.02, 0.026, 0.01, armMat2, -0.03, -0.012, 0.085);
    // knee shaft
    cylZ(K, "lowerArm", lowerP, 0.008, 0.1, springMat, L1, 0, 0, 16);
  }

  // ── upper V-arm (part "upperArm") ──
  const ua = PG("upperArm");
  const upperP = grp(ua); // positioned at knee B, rotated by beta
  {
    // knee yoke
    cylZ(K, "upperArm", upperP, 0.024, 0.07, armMat2, 0, 0, 0, 24);
    // two tubes forming the V, from the knee spreading to the head pivots
    [-1, 1].forEach((s) => {
      rod(upperP, K, "upperArm", [0.01, 0, s * 0.026], [L2 - 0.01, 0, s * 0.085], 0.0105, armMat, 16, 0.008);
    });
    // cross braces of the V
    [0.35, 0.7].forEach((f) => { const zz = lerp(0.026, 0.085, f); rod(upperP, K, "upperArm", [L2 * f, 0, -zz], [L2 * f, 0, zz], 0.005, armMat2, 10); });
    // head pivot shaft
    cylZ(K, "upperArm", upperP, 0.006, 0.2, springMat, L2, 0, 0, 16);
    [-0.09, 0.09].forEach((z) => cylZ(K, "upperArm", upperP, 0.012, 0.012, armMat2, L2, 0, z, 16));
  }

  // ── parallel leveling pushrod (part "levelRod") ──
  const lr = PG("levelRod");
  let levelRod, levelLink;
  {
    // fixed bracket on the base frame holding the lower pivot of the pushrod
    bx(K, "levelRod", lr, 0.016, 0.05, 0.014, steel, F0[0], BFY + 0.03, 0.052);
    cylZ(K, "levelRod", lr, 0.006, 0.02, springMat, F0[0], F0[1], 0.052, 12);
    levelRod = mkRod("levelRod", lr, 0.005, armMat2);
    levelLink = mkRod("levelRod", lr, 0.004, armMat2);
  }

  // ── collector head (part "collectorHead") ──
  const ch = PG("collectorHead");
  const headP = grp(ch); // at C, kept horizontal
  const panP = grp(headP);
  {
    // head carrier frame: cross bar on the pivot shaft + two spring posts
    bx(K, "collectorHead", headP, 0.03, 0.012, 0.2, armMat2, 0, 0.012, 0);
    [-0.06, 0.06].forEach((z) => {
      const sp = own(K, "collectorHead", new THREE.Mesh(helix(0.011, 0.03, 5, 0.0018), springMat), headP); sp.position.set(0, 0.018, z);
      cylY(K, "collectorHead", headP, 0.004, 0.036, springMat, 0, 0.034, z, 10);
    });
    // pan: two carbon strips on aluminium carriers, joined by end plates
    [-0.022, 0.022].forEach((x) => {
      bx(K, "collectorHead", panP, 0.02, 0.008, 0.34, armMat, x, 0.0, 0);
      bx(K, "collectorHead", panP, 0.016, 0.009, 0.33, carbon, x, 0.0085, 0);
    });
    [-0.17, 0.17].forEach((z) => bx(K, "collectorHead", panP, 0.07, 0.008, 0.012, armMat2, 0, 0.0, z));
    // curved end horns bending down at both ends
    [-1, 1].forEach((s) => {
      [-0.022, 0.022].forEach((x) => polyTube(K, "collectorHead", panP, [[x, 0.004, s * 0.165], [x, 0.0, s * 0.19], [x, -0.012, s * 0.21], [x, -0.032, s * 0.222], [x, -0.05, s * 0.226]], 0.005, armMat));
      rod(panP, K, "collectorHead", [-0.022, -0.05, s * 0.226], [0.022, -0.05, s * 0.226], 0.004, armMat, 8);
    });
  }

  // ── braided copper shunt jumpers (part "shunts") ──
  const sh = PG("collectorHead");
  const shuntHead = [], shuntKnee = [], shuntBase = [];
  {
    // head → upper arm end (across the head pivot), both sides
    [-0.075, 0.075].forEach((z) => shuntHead.push({ m: polyTube(K, "collectorHead", sh, [[0, 0, 0], [0.01, 0.01, 0], [0.02, 0, 0]], 0.0035, copper), z }));
    // knee jumpers across the knee joint
    [-0.03, 0.03].forEach((z) => shuntKnee.push({ m: polyTube(K, "collectorHead", sh, [[0, 0, 0], [0.01, 0.01, 0], [0.02, 0, 0]], 0.0035, copper), z }));
    // main shaft jumpers down to the base frame terminal
    [-0.045, 0.045].forEach((z) => shuntBase.push({ m: polyTube(K, "collectorHead", sh, [[0, 0, 0], [0.01, 0.01, 0], [0.02, 0, 0]], 0.0035, copper), z }));
  }
  const setBraid = (m, a, b, sag = 0.02) => {
    const A = V3(a), B = V3(b), mid = A.clone().add(B).multiplyScalar(0.5); mid.y -= sag;
    const q1 = A.clone().lerp(mid, 0.5), q2 = mid.clone().lerp(B, 0.5);
    m.geometry.dispose();
    m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([A, q1, mid, q2, B]), 20, 0.0035, 7, false);
  };

  // ── catenary (part "catenary") ──
  const ct = PG("catenary");
  const contactWire = [];
  {
    const xs = []; for (let i = 0; i <= 24; i++) xs.push(-0.46 + (i / 24) * 0.92);
    // contact wire (drawn as a thin tube that follows the head height slightly when pressed)
    const cw = own(K, "catenary", new THREE.Mesh(tube(xs.map((x) => [x, 0, 0]), 0.0028, 48), copper), ct); contactWire.push(cw);
    // messenger cable with sag between supports
    const msg = xs.map((x) => [x, 0.13 - 0.035 * Math.cos((x / 0.92) * TAU) * 0 + 0.0 - 0.03 * (1 - Math.pow(x / 0.46, 2)), 0]);
    polyTube(K, "catenary", ct, msg, 0.0032, copperDk);
    // droppers
    for (let i = -3; i <= 3; i++) { const x = i * 0.12; const my = 0.13 - 0.03 * (1 - Math.pow(x / 0.46, 2)); rod(ct, K, "catenary", [x, 0.002, 0], [x, my, 0], 0.0012, copperDk, 6); }
    // support masts at both ends with cantilever brackets
    [-0.46, 0.46].forEach((x) => {
      bx(K, "catenary", ct, 0.012, 0.2, 0.012, steelDk, x, 0.2, -0.2);
      rod(ct, K, "catenary", [x, 0.27, -0.2], [x, 0.135, 0], 0.004, steelDk, 8);
      rod(ct, K, "catenary", [x, 0.2, -0.2], [x, 0.13, 0], 0.003, steelDk, 8);
      cylY(K, "catenary", ct, 0.006, 0.03, porc, x, 0.12, 0, 12);
    });
    ct.userData.msg = msg;
  }

  const lb = [
    mkLabel36(K.root, "1 · LOWERED & LATCHED ON THE ROOF", "#38bdf8", 0.0, 0.86, 0.0, 0.2),
    mkLabel36(K.root, "2 · AIR BELLOWS LIFTS THE LOWER ARM", "#a3e635", 0.0, 0.86, 0.0, 0.2),
    mkLabel36(K.root, "3 · PARALLEL ROD KEEPS THE HEAD LEVEL", "#fb923c", 0.0, 0.86, 0.0, 0.2),
    mkLabel36(K.root, "4 · CARBON STRIPS TOUCH THE CONTACT WIRE", "#f43f5e", 0.0, 0.86, 0.0, 0.2),
    mkLabel36(K.root, "5 · HEAD SPRINGS TRACK THE WIRE HEIGHT", "#fbbf24", 0.0, 0.86, 0.0, 0.2),
    mkLabel36(K.root, "6 · CURRENT FLOWS THROUGH BRAIDED SHUNTS", "#a855f7", 0.0, 0.86, 0.0, 0.2),
  ];
  const hud = makePantoHud();
  const CAMS = [
    [[0.0, -0.02, 0.0], 0.66, [0.55, 0.28, 0.8]],
    [[-0.05, -0.02, 0.0], 0.66, [0.5, 0.25, 0.84]],
    [[0.0, 0.0, 0.0], 0.68, [-0.45, 0.25, 0.86]],
    [[0.0, 0.02, 0.0], 0.68, [0.4, 0.2, 0.9]],
    [[0.0, 0.02, 0.0], 0.68, [-0.3, 0.18, 0.94]],
    [[0.0, 0.0, 0.0], 0.68, [0.5, 0.3, 0.82]],
  ];
  const flow = { cur: 0 };
  K.flow({ pts: [[-0.44, 0, 0], [-0.2, 0, 0], [0.0, 0, 0]], c0: 0xfde047, n: 10, speed: 0.25, size: 0.012, parent: ct, active: () => flow.cur });
  return {
    K, deskLift: 0.02, closeup: "collectorHead", closeDir: [0.6, 0.3, 1.6], steps: PG_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      insulators: [0, -0.08, 0], baseFrame: [0, -0.03, 0.1], bellows: [0.08, -0.02, 0.12], lowerArm: [-0.08, 0.04, -0.08],
      upperArm: [0.06, 0.08, -0.08], levelRod: [-0.02, 0.02, 0.12], collectorHead: [0, 0.12, 0], catenary: [0, 0.16, 0],
    },
    animate(t) {
      const p = ((t % PG_T) + PG_T) % PG_T, S = pgState(p), ph = S.ph;
      const al = S.alpha, be = Math.PI - al + S.tilt;
      const B = [AX + L1 * Math.cos(al), AY + L1 * Math.sin(al), 0];
      const C = [B[0] + L2 * Math.cos(be), B[1] + L2 * Math.sin(be), 0];
      lowerP.rotation.z = al;
      upperP.position.set(B[0], B[1], 0); upperP.rotation.z = be;
      headP.position.set(C[0], C[1], 0); headP.rotation.z = 0;
      panP.position.y = 0.052 - 0.008 * S.press;
      // bellows
      const rings = bw.userData.rings, hgt = 0.018 + 0.05 * S.lift;
      rings.forEach((r, i) => { r.position.y = BFY + 0.034 + (i * hgt) / 3.2; });
      bellowsTop.position.y = BFY + 0.034 + hgt + 0.008;
      const lug = [AX + 0.075 * Math.cos(al) + 0.03 * Math.sin(al), AY + 0.075 * Math.sin(al) - 0.03 * Math.cos(al) + 0.0, 0];
      setRod(bellowsRod, [BLX, bellowsTop.position.y, 0], lug);
      const dl = [AX - 0.03 * Math.cos(al) + 0.02 * Math.sin(al), AY - 0.03 * Math.sin(al) - 0.02 * Math.cos(al), 0.085];
      const dv = V3(dl).sub(V3(DMP_A)); const dlen = dv.length();
      setRod(damperBody, DMP_A, V3(DMP_A).addScaledVector(dv.clone().normalize(), dlen * 0.55).toArray());
      setRod(damperRod, V3(DMP_A).addScaledVector(dv.clone().normalize(), dlen * 0.45).toArray(), dl);
      // leveling linkage: pushrod parallel to lower arm from fixed pivot F0; its top end drives the head through a short link
      const F1 = [F0[0] + L1 * Math.cos(al), F0[1] + L1 * Math.sin(al), 0.052];
      setRod(levelRod, [F0[0], F0[1], 0.052], F1);
      setRod(levelLink, F1, [C[0], C[1] + 0.012, 0.052]);
      // shunts
      shuntHead.forEach(({ m, z }) => setBraid(m, [C[0] + 0.0, C[1] + 0.05 - 0.008 * S.press, z], [C[0] + Math.cos(be) * -0.035, C[1] + Math.sin(be) * -0.035, z], 0.012));
      shuntKnee.forEach(({ m, z }) => setBraid(m, [B[0] + Math.cos(al) * -0.03, B[1] + Math.sin(al) * -0.03, z], [B[0] + Math.cos(be) * 0.03, B[1] + Math.sin(be) * 0.03, z], 0.014));
      shuntBase.forEach(({ m, z }) => setBraid(m, [AX + 0.03 * Math.cos(al), AY + 0.03 * Math.sin(al), z], [AX - 0.045, BFY + 0.024, z], 0.012));
      // catenary contact wire height: nominal, with small variation; lifted slightly by contact
      const wy = WIRE_Y + S.wire;
      contactWire[0].position.y = wy;
      ct.children.forEach((c) => { if (c !== contactWire[0]) c.position.y = wy; });
      flow.cur = S.cur;
      fadeLb36(lb, ph); fitLabels36(lb, ph);
      hud.draw(p);
    },
  };
}

// ═════════════════════════════════════════════════════════════════════════
// 🚲 #132 列車轉向架、錐形輪軸與氣壓煞車系統 Railway Bogie Truck, Wheelsets & Fail-Safe Air Brake
// two steel rails on sleepers, two wheelsets with flanged conical wheels & solid axles, axle boxes with primary coil
// springs, H-shaped welded bogie frame (side frames + transoms), secondary air-spring bellows & vertical/yaw dampers,
// central bolster with centre pivot, axle-mounted ventilated brake discs with calipers, brake cylinder, distributor
// (triple) valve & auxiliary reservoir with brake pipe. Track direction = X, across = Z, up = Y.
// ═════════════════════════════════════════════════════════════════════════
export function buildTrainBogieAirBrake() {
  const K = new Kit();
  const rootG = grp(K.root, 0, -0.1, 0);
  const railMat = P(0x8d949b, { metalness: 0.9, roughness: 0.38 });
  const sleeperMat = P(0x6b5a48, { metalness: 0.05, roughness: 0.9 });
  const ballastMat = P(0x7d756b, { metalness: 0.0, roughness: 1 });
  const wheelMat = P(0x9aa1a8, { metalness: 0.95, roughness: 0.3 });
  const treadMat = P(0xc9ced3, { metalness: 1, roughness: 0.2 });
  const frameMat = P(0x3b4a5a, { metalness: 0.6, roughness: 0.55 });
  const frameDk = P(0x2b3744, { metalness: 0.6, roughness: 0.6 });
  const springMat = P(0xd0d5da, { metalness: 1, roughness: 0.28 });
  const airMat = P(0x1f2429, { metalness: 0.1, roughness: 0.8 });
  const discMat = P(0xb0b6bc, { metalness: 0.95, roughness: 0.32 });
  const calMat = P(0xb23a2e, { metalness: 0.5, roughness: 0.45 });
  const cylMat = P(0x4b5563, { metalness: 0.7, roughness: 0.45 });
  const resMat = P(0x2f6f8f, { metalness: 0.5, roughness: 0.45 });
  const valveMat = P(0xc9a24a, { metalness: 0.8, roughness: 0.4 });
  const pipeMat = P(0x9a5a2a, { metalness: 0.9, roughness: 0.4 });
  const boltMat = P(0x525a63, { metalness: 0.9, roughness: 0.4 });
  const yellow = P(0xe0b020, { metalness: 0.3, roughness: 0.5 });
  const PG = (id) => { const g = K.group(id); rootG.add(g); return g; };
  const GZ = 0.13; // half gauge (wheel/rail centre)
  const AX = [-0.2, 0.2];
  const WR = 0.078, AY = 0.024 + WR; // rail head top 0.024

  // ── rails & sleepers (part "rails") ──
  const rl = PG("rails");
  {
    bx(K, "rails", rl, 0.92, 0.03, 0.5, ballastMat, 0, -0.03, 0);
    for (let i = -4; i <= 4; i++) bx(K, "rails", rl, 0.04, 0.018, 0.42, sleeperMat, i * 0.105, -0.009, 0);
    [-GZ, GZ].forEach((z) => {
      // flat-bottom rail: foot, web, head
      bx(K, "rails", rl, 0.92, 0.005, 0.034, railMat, 0, 0.0025, z);
      bx(K, "rails", rl, 0.92, 0.012, 0.007, railMat, 0, 0.011, z);
      bx(K, "rails", rl, 0.92, 0.008, 0.02, railMat, 0, 0.02, z);
      for (let i = -4; i <= 4; i++) [-0.014, 0.014].forEach((dz) => bx(K, "rails", rl, 0.012, 0.003, 0.008, boltMat, i * 0.105, 0.006, z + dz));
    });
  }

  // ── wheelsets (part "wheelsets") ──
  const ws = PG("wheelsets");
  const wheelSpin = [];
  AX.forEach((x) => {
    const g = grp(ws, x, AY, 0); wheelSpin.push(g);
    const ax = own(K, "wheelsets", new THREE.Mesh(cyl(0.017, 0.4, 24), wheelMat), g); ax.rotation.x = Math.PI / 2;
    [-GZ, GZ].forEach((z) => {
      const s = Math.sign(z);
      // conical tread (lathe about Y → rotate to Z), flange on the inner side
      const prof = [[0.016, -0.022], [WR - 0.004, -0.022], [WR + 0.001, -0.018], [WR - 0.002, 0.018], [WR + 0.012, 0.02], [WR + 0.013, 0.024], [0.03, 0.026], [0.016, 0.026]];
      const w = own(K, "wheelsets", new THREE.Mesh(lathe(prof, 48), wheelMat), g);
      w.rotation.x = s > 0 ? Math.PI / 2 : -Math.PI / 2; w.position.z = z;
      // wheel web highlight ring & hub
      const hub = own(K, "wheelsets", new THREE.Mesh(cyl(0.03, 0.05, 24), treadMat), g); hub.rotation.x = Math.PI / 2; hub.position.z = z;
    });
    // brake disc seats: discs belong to brakeDiscs part but spin with the axle → parent to spin group
  });

  // ── axle boxes & primary springs (part "axleBoxes") ──
  const ab = PG("axleBoxes");
  AX.forEach((x) => [-1, 1].forEach((s) => {
    const z = s * 0.2;
    const bxm = own(K, "axleBoxes", new THREE.Mesh(rbox(0.07, 0.06, 0.05, 0.012), frameDk), ab); bxm.position.set(x, AY, z);
    const cap = own(K, "axleBoxes", new THREE.Mesh(cyl(0.022, 0.006, 24), boltMat), ab); cap.rotation.x = Math.PI / 2; cap.position.set(x, AY, z + s * 0.027);
    // primary coil springs on both sides of the axle box, up to the side-frame spring seats
    [-0.045, 0.045].forEach((dx) => {
      const sp = own(K, "axleBoxes", new THREE.Mesh(helix(0.014, 0.05, 5, 0.003), springMat), ab); sp.position.set(x + dx, AY - 0.005, z);
      bx(K, "axleBoxes", ab, 0.036, 0.006, 0.036, frameDk, x + dx, AY - 0.008, z);
      bx(K, "axleBoxes", ab, 0.036, 0.006, 0.036, frameMat, x + dx, AY + 0.047, z);
      // spring guide post
      cylY(K, "axleBoxes", ab, 0.004, 0.05, boltMat, x + dx, AY + 0.02, z, 8);
    });
    // axle-box link arm to the side frame (connected)
    bx(K, "axleBoxes", ab, 0.05, 0.012, 0.02, frameDk, x + 0.055 * Math.sign(x), AY - 0.02, z - s * 0.0);
  }));

  // ── bogie frame (part "bogieFrame") ──
  const bgf = PG("bogieFrame");
  const FZ = 0.2, FY = AY + 0.075;
  {
    [-1, 1].forEach((s) => {
      const z = s * FZ;
      // welded box side frame with a dropped centre
      bx(K, "bogieFrame", bgf, 0.62, 0.04, 0.05, frameMat, 0, FY, z);
      bx(K, "bogieFrame", bgf, 0.2, 0.05, 0.05, frameMat, 0, FY - 0.04, z);
      [-0.31, 0.31].forEach((x) => bx(K, "bogieFrame", bgf, 0.012, 0.05, 0.056, frameDk, x, FY - 0.004, z));
      // axle-guard horns down to the axle boxes
      AX.forEach((x) => [-0.04, 0.04].forEach((dx) => bx(K, "bogieFrame", bgf, 0.01, 0.06, 0.03, frameDk, x + dx, FY - 0.045, z)));
    });
    // two transoms connecting the side frames (H shape)
    [-0.075, 0.075].forEach((x) => { const t = own(K, "bogieFrame", new THREE.Mesh(cyl(0.022, 0.4, 24), frameMat), bgf); t.rotation.x = Math.PI / 2; t.position.set(x, FY - 0.035, 0); });
    // end beams
    [-0.3, 0.3].forEach((x) => bx(K, "bogieFrame", bgf, 0.016, 0.03, 0.4, frameMat, x, FY - 0.005, 0));
    // brake hanger brackets on the transoms
    AX.forEach((x) => [-0.06, 0.06].forEach((z) => bx(K, "bogieFrame", bgf, 0.012, 0.05, 0.012, frameDk, x - Math.sign(x) * 0.1, FY - 0.03, z)));
  }

  // ── secondary suspension: air springs & dampers (part "airSprings") ──
  const as = PG("airSprings");
  const airBags = [];
  [-1, 1].forEach((s) => {
    const z = s * FZ;
    // air spring pedestal on the side frame
    cylY(K, "airSprings", as, 0.05, 0.012, frameDk, 0, FY + 0.026, z, 32);
    const bag = grp(as, 0, FY + 0.032, z); airBags.push(bag);
    const b = own(K, "airSprings", new THREE.Mesh(lathe([[0.0, 0], [0.052, 0], [0.06, 0.012], [0.062, 0.03], [0.058, 0.046], [0.05, 0.056], [0, 0.056]], 40), airMat), bag);
    const ring = own(K, "airSprings", new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.006, 8, 40), airMat), bag); ring.rotation.x = Math.PI / 2; ring.position.y = 0.028;
    cylY(K, "airSprings", as, 0.052, 0.008, frameDk, 0, FY + 0.092, z, 32);
    // vertical hydraulic damper beside the air spring
    cylY(K, "airSprings", as, 0.011, 0.05, cylMat, 0.1, FY + 0.04, z + s * 0.035, 16);
    cylY(K, "airSprings", as, 0.005, 0.04, springMat, 0.1, FY + 0.075, z + s * 0.035, 10);
    bx(K, "airSprings", as, 0.02, 0.012, 0.02, frameDk, 0.1, FY + 0.018, z + s * 0.035);
  });
  // yaw dampers along the side frames (longitudinal)
  [-1, 1].forEach((s) => {
    const d = cylX(K, "airSprings", as, 0.009, 0.09, cylMat, -0.2, FY + 0.035, s * (FZ + 0.035), 14);
    cylX(K, "airSprings", as, 0.004, 0.06, springMat, -0.125, FY + 0.035, s * (FZ + 0.035), 10);
  });

  // ── bolster (part "bolster") ──
  const bo = PG("bolster");
  const BY = FY + 0.1;
  {
    bx(K, "bolster", bo, 0.12, 0.035, 0.5, frameMat, 0, BY + 0.017, 0);
    // centre pivot bowl & side bearer pads to the car body
    cylY(K, "bolster", bo, 0.04, 0.016, frameDk, 0, BY + 0.042, 0, 32);
    cylY(K, "bolster", bo, 0.018, 0.02, boltMat, 0, BY + 0.058, 0, 20);
    [-0.15, 0.15].forEach((z) => cylY(K, "bolster", bo, 0.026, 0.01, yellow, 0, BY + 0.04, z, 24));
    // traction rods from bolster to frame
    [-1, 1].forEach((s) => rod(bo, K, "bolster", [0.06, BY + 0.01, s * 0.12], [0.2, FY + 0.0, s * (FZ - 0.03)], 0.006, springMat, 10));
    // short slice of car-body underframe resting on the bolster
    bx(K, "bolster", bo, 0.3, 0.014, 0.46, P(0xc7ccd1, { metalness: 0.4, roughness: 0.5, transparent: true, opacity: 0.55, depthWrite: false }), 0, BY + 0.075, 0);
  }

  // ── brake discs & calipers (part "brakeDiscs") ──
  const bd = PG("brakeDiscs");
  const calipers = [];
  AX.forEach((x, ai) => [-0.06, 0.06].forEach((z) => {
    const dg = grp(wheelSpin[ai], 0, 0, z);
    const d = own(K, "brakeDiscs", new THREE.Mesh(cyl(0.058, 0.012, 48), discMat), dg); d.rotation.x = Math.PI / 2;
    const h = own(K, "brakeDiscs", new THREE.Mesh(cyl(0.026, 0.02, 24), wheelMat), dg); h.rotation.x = Math.PI / 2;
    for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; const v = bx(K, "brakeDiscs", dg, 0.03, 0.004, 0.003, boltMat, Math.cos(a) * 0.042, Math.sin(a) * 0.042, 0.0075); v.rotation.z = a; }
    // caliper hung from the transom bracket, straddling the disc at the top
    const cg = grp(bd, x - Math.sign(x) * 0.0, AY, z);
    const top = AY + 0.05;
    [-0.011, 0.011].forEach((dz) => bx(K, "brakeDiscs", cg, 0.03, 0.04, 0.006, calMat, -Math.sign(x) * 0.045, 0.035, dz));
    bx(K, "brakeDiscs", cg, 0.03, 0.008, 0.03, calMat, -Math.sign(x) * 0.045, 0.058, 0);
    // hanger link up to the bracket
    rod(bd, K, "brakeDiscs", [x - Math.sign(x) * 0.045, AY + 0.062, z], [x - Math.sign(x) * 0.1, FY - 0.055, z], 0.005, boltMat, 8);
    calipers.push({ cg, x, z });
  }));

  // ── pneumatic brake equipment (part "brakeGear") ──
  const bgr = PG("brakeGear");
  let pistonRod;
  {
    // brake cylinder mounted on the side frame outside, with push rod
    const bc = cylX(K, "brakeGear", bgr, 0.03, 0.07, cylMat, -0.02, FY - 0.02, FZ + 0.07, 28);
    cylX(K, "brakeGear", bgr, 0.034, 0.006, boltMat, 0.016, FY - 0.02, FZ + 0.07, 28);
    pistonRod = cylX(K, "brakeGear", bgr, 0.006, 0.05, springMat, 0.045, FY - 0.02, FZ + 0.07, 12);
    bx(K, "brakeGear", bgr, 0.03, 0.03, 0.03, frameDk, -0.02, FY - 0.0, FZ + 0.04);
    // distributor (triple) valve under the frame
    bx(K, "brakeGear", bgr, 0.05, 0.05, 0.04, valveMat, 0.1, FY - 0.07, -FZ - 0.06);
    cylY(K, "brakeGear", bgr, 0.018, 0.03, valveMat, 0.1, FY - 0.105, -FZ - 0.06, 20);
    // auxiliary reservoir (horizontal tank)
    const rs = cylX(K, "brakeGear", bgr, 0.032, 0.14, resMat, -0.12, FY - 0.075, -FZ - 0.06, 28);
    [-0.07, 0.07].forEach((dx) => { const c = own(K, "brakeGear", new THREE.Mesh(new THREE.SphereGeometry(0.032, 20, 12), resMat), bgr); c.position.set(-0.12 + dx, FY - 0.075, -FZ - 0.06); });
    // brake pipe running the length of the car under the frame, with angle cocks & hoses at the ends
    const bp = cylX(K, "brakeGear", bgr, 0.005, 0.9, pipeMat, 0, 0.035, -0.25, 10);
    [-0.44, 0.44].forEach((x) => { polyTube(K, "brakeGear", bgr, [[x, 0.035, -0.25], [x + Math.sign(x) * 0.01, 0.0, -0.25], [x + Math.sign(x) * 0.015, -0.02, -0.25]], 0.006, airMat); bx(K, "brakeGear", bgr, 0.012, 0.012, 0.012, yellow, x - Math.sign(x) * 0.03, 0.035, -0.25); });
    // branch pipe: brake pipe → distributor valve; reservoir → valve; valve → brake cylinder
    polyTube(K, "brakeGear", bgr, [[0.1, 0.035, -0.25], [0.1, 0.02, -0.26], [0.1, FY - 0.1, -FZ - 0.06]], 0.0035, pipeMat);
    polyTube(K, "brakeGear", bgr, [[-0.05, FY - 0.075, -FZ - 0.06], [0.03, FY - 0.075, -FZ - 0.06], [0.075, FY - 0.07, -FZ - 0.06]], 0.0035, pipeMat);
    polyTube(K, "brakeGear", bgr, [[0.1, FY - 0.05, -FZ - 0.06], [0.1, FY - 0.02, -FZ - 0.02], [0.06, FY - 0.0, 0.0], [-0.02, FY - 0.0, FZ + 0.02], [-0.02, FY - 0.0, FZ + 0.07]], 0.0035, pipeMat);
  }

  const lb = [
    mkLabel36(K.root, "1 · RUNNING: BRAKE PIPE CHARGED, BRAKES OFF", "#38bdf8", 0.0, 0.46, 0.0, 0.2),
    mkLabel36(K.root, "2 · DRIVER LOWERS THE BRAKE-PIPE PRESSURE", "#a3e635", 0.0, 0.46, 0.0, 0.2),
    mkLabel36(K.root, "3 · DISTRIBUTOR VALVE SENDS RESERVOIR AIR", "#fb923c", 0.0, 0.46, 0.0, 0.2),
    mkLabel36(K.root, "4 · BRAKE CYLINDER PRESSES THE CALIPERS", "#f43f5e", 0.0, 0.46, 0.0, 0.2),
    mkLabel36(K.root, "5 · PIPE BREAKS: FAIL-SAFE EMERGENCY BRAKE", "#fbbf24", 0.0, 0.46, 0.0, 0.2),
    mkLabel36(K.root, "6 · PIPE RECHARGED: BRAKES RELEASE", "#a855f7", 0.0, 0.46, 0.0, 0.2),
  ];
  const hud = makeBogieHud();
  const CAMS = [
    [[0.0, 0.05, 0.0], 0.589, [0.6, 0.35, 0.72]],
    [[0.05, 0.0, -0.15], 0.496, [0.3, 0.3, -0.9]],
    [[0.0, 0.0, -0.15], 0.496, [-0.3, 0.3, -0.9]],
    [[0.0, 0.05, 0.1], 0.527, [0.5, 0.3, 0.8]],
    [[0.0, 0.02, -0.1], 0.589, [-0.5, 0.35, -0.8]],
    [[0.0, 0.05, 0.0], 0.589, [0.55, 0.35, 0.75]],
  ];
  let prevT = null, ang = 0;
  return {
    K, deskLift: 0.04, closeup: "brakeDiscs", closeDir: [0.6, 0.3, 1.6], steps: BG_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      rails: [0, -0.08, 0], wheelsets: [0, -0.03, 0], axleBoxes: [0, 0.0, 0.1], bogieFrame: [0, 0.06, 0],
      airSprings: [0, 0.1, 0.06], bolster: [0, 0.16, 0], brakeDiscs: [0, 0.02, -0.1], brakeGear: [0.06, 0.0, 0.14],
    },
    animate(t) {
      const p = ((t % BG_T) + BG_T) % BG_T, S = bgState(p), ph = S.ph;
      const dt = prevT == null ? 0 : Math.min(0.1, Math.max(-0.1, t - prevT)); prevT = t;
      ang += dt * 5 * S.speed;
      wheelSpin.forEach((g) => { g.rotation.z = -ang; });
      pistonRod.position.x = 0.045 + 0.018 * S.brk;
      airBags.forEach((b) => { b.scale.y = 1 - 0.04 * Math.sin(p * 2.2) * S.speed; });
      fadeLb36(lb, ph); fitLabels36(lb, ph);
      hud.draw(p);
    },
  };
}

// ═════════════════════════════════════════════════════════════════════════
// 🚲 #133 鐵路轉轍器與電動道岔鎖定機構 Railway Turnout Switch & Electric Point Machine
// ballast bed, concrete sleepers, two stock rails, two tapered movable switch blades on slide chairs linked by
// stretcher bars, cast-iron electric point machine beside the track (cutaway lid) with drive motor, spur reduction
// gear train, slip clutch, screw/cam throw bar, clamp-lock pawls and twin detection rods with limit switches.
// Track direction = X (toe at −X), across = Z, machine on +Z side.
// ═════════════════════════════════════════════════════════════════════════
export function buildRailwayPointMachine() {
  const K = new Kit();
  const rootG = grp(K.root, 0, -0.04, 0);
  const ballastMat = P(0x7d756b, { metalness: 0.0, roughness: 1 });
  const sleeperMat = P(0x9a958c, { metalness: 0.05, roughness: 0.85 });
  const railMat = P(0x8d949b, { metalness: 0.9, roughness: 0.38 });
  const bladeMat = P(0xc2c7cc, { metalness: 1, roughness: 0.25 });
  const chairMat = P(0x3f4750, { metalness: 0.7, roughness: 0.55 });
  const ironMat = P(0x2f5d50, { metalness: 0.5, roughness: 0.55 });
  const ironDk = P(0x24483e, { metalness: 0.5, roughness: 0.6 });
  const motorMat = P(0x374151, { metalness: 0.7, roughness: 0.45 });
  const gearMat = P(0xc9a24a, { metalness: 0.9, roughness: 0.35 });
  const gearMat2 = P(0x9aa3ad, { metalness: 0.95, roughness: 0.3 });
  const rodMat = P(0xd0d5da, { metalness: 1, roughness: 0.28 });
  const lockMat = P(0xb23a2e, { metalness: 0.5, roughness: 0.45 });
  const boltMat = P(0x525a63, { metalness: 0.9, roughness: 0.4 });
  const copper = P(0xc87533, { metalness: 1, roughness: 0.35 });
  const PG = (id) => { const g = K.group(id); rootG.add(g); return g; };
  const GZ = 0.11;

  // ── ballast & sleepers (part "sleepers") ──
  const sl = PG("sleepers");
  {
    bx(K, "sleepers", sl, 1.0, 0.03, 0.78, ballastMat, 0, -0.03, 0.1);
    for (let i = 0; i < 40; i++) { const x = -0.48 + ((i * 37) % 100) / 100 * 0.96, z = -0.27 + ((i * 61) % 100) / 100 * 0.74; const s = own(K, "sleepers", new THREE.Mesh(new THREE.DodecahedronGeometry(0.012, 0), ballastMat), sl); s.position.set(x, -0.012, z); s.rotation.set(i, i * 0.7, 0); }
    for (let i = 0; i < 11; i++) { const x = -0.45 + i * 0.09; bx(K, "sleepers", sl, 0.045, 0.02, 0.46, sleeperMat, x, -0.008, 0); }
    // long timbers under the point machine
    [0.0, 0.09].forEach((x) => bx(K, "sleepers", sl, 0.045, 0.02, 0.78, sleeperMat, x, -0.008, 0.16));
  }
  const railProfile = (len, x, z, id, parent, mat) => {
    bx(K, id, parent, len, 0.005, 0.032, mat, x, 0.0045, z);
    bx(K, id, parent, len, 0.012, 0.007, mat, x, 0.012, z);
    bx(K, id, parent, len, 0.008, 0.02, mat, x, 0.021, z);
  };

  // ── stock rails (part "stockRails") ──
  const sr = PG("stockRails");
  {
    [-GZ, GZ].forEach((z) => railProfile(0.96, 0, z, "stockRails", sr, railMat));
    // rail fastenings / baseplates on each sleeper
    for (let i = 0; i < 11; i++) { const x = -0.45 + i * 0.09; [-GZ, GZ].forEach((z) => { bx(K, "stockRails", sr, 0.03, 0.003, 0.05, chairMat, x, 0.0025, z); [-0.02, 0.02].forEach((dz) => bolt(K, "stockRails", sr, boltMat, 0.003, 0.004, x, 0.004, z + dz)); }); }
  }

  // ── switch blades (part "switchBlades") ──
  const sb = PG("switchBlades");
  const bladeG = grp(sb); // moves in Z
  {
    // tapered blades: full rail section at the heel (+X), knife edge at the toe (−X), lying against the inner side of each stock rail
    [-1, 1].forEach((s) => {
      const z0 = s * (GZ - 0.013);
      const shp = new THREE.Shape();
      shp.moveTo(-0.36, z0 - s * 0.001); shp.lineTo(0.2, z0 - s * 0.012); shp.lineTo(0.2, z0 + s * 0.004); shp.lineTo(-0.36, z0 + s * 0.001); shp.closePath();
      const m = own(K, "switchBlades", new THREE.Mesh(extrude(shp, 0.02, 0.0006), bladeMat), bladeG);
      m.rotation.x = -Math.PI / 2; m.position.y = 0.016;
      // heel block / joint at the heel end
      bx(K, "switchBlades", bladeG, 0.03, 0.022, 0.02, chairMat, 0.215, 0.014, z0);
    });
  }

  // ── stretcher bars & slide chairs (part "stretcherBars") ──
  const st = PG("stretcherBars");
  const stretchG = grp(st);
  {
    // slide chairs: flat plates under the blades, fixed to sleepers, extending under the stock rails
    for (let i = 0; i < 6; i++) { const x = -0.34 + i * 0.1; [-1, 1].forEach((s) => bx(K, "stretcherBars", st, 0.04, 0.004, 0.075, chairMat, x, 0.004, s * (GZ - 0.012))); }
    // stretcher bars connecting the two blades (move with them)
    [-0.33, -0.12].forEach((x) => {
      bx(K, "stretcherBars", stretchG, 0.012, 0.006, 2 * (GZ - 0.013), rodMat, x, 0.009, 0);
      [-1, 1].forEach((s) => bx(K, "stretcherBars", stretchG, 0.018, 0.012, 0.012, chairMat, x, 0.012, s * (GZ - 0.013)));
    });
  }

  // ── point machine housing (part "machineBox") ──
  const mb = PG("machineBox");
  const MZ = 0.4, MX = 0.045;
  {
    // cast base tray with mounting feet bolted to the long sleepers
    bx(K, "machineBox", mb, 0.26, 0.012, 0.18, ironDk, MX, 0.008, MZ);
    [[-0.1, -0.07], [0.1, -0.07], [-0.1, 0.07], [0.1, 0.07]].forEach(([dx, dz]) => { bx(K, "machineBox", mb, 0.03, 0.008, 0.03, ironDk, MX + dx, 0.005, MZ + dz); bolt(K, "machineBox", mb, boltMat, 0.004, 0.005, MX + dx, 0.009, MZ + dz); });
    // side walls (cutaway: the +Z wall and lid are omitted / glass)
    bx(K, "machineBox", mb, 0.26, 0.06, 0.008, ironMat, MX, 0.044, MZ - 0.086);
    [-0.126, 0.126].forEach((dx) => bx(K, "machineBox", mb, 0.008, 0.06, 0.18, ironMat, MX + dx, 0.044, MZ));
    const lid = bx(K, "machineBox", mb, 0.26, 0.006, 0.18, P(0x9fd3c7, { metalness: 0.1, roughness: 0.1, transparent: true, opacity: 0.22, depthWrite: false }), MX, 0.077, MZ);
    // cable gland
    cylZ(K, "machineBox", mb, 0.008, 0.02, boltMat, MX + 0.1, 0.04, MZ + 0.095, 12);
  }

  // ── motor & gear train (part "driveMotor") ──
  const dm = PG("driveMotor");
  let motorSpin, gearSpin = [];
  {
    const mg = grp(dm, MX - 0.085, 0.04, MZ + 0.04); motorSpin = mg;
    const body = own(K, "driveMotor", new THREE.Mesh(cyl(0.026, 0.06, 28), motorMat), mg); body.rotation.z = Math.PI / 2;
    for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; const f = bx(K, "driveMotor", mg, 0.05, 0.003, 0.004, boltMat, 0, Math.cos(a) * 0.027, Math.sin(a) * 0.027); f.rotation.x = -a; }
    cylX(K, "driveMotor", dm, 0.004, 0.03, rodMat, MX - 0.045, 0.04, MZ + 0.04, 10);
    bx(K, "driveMotor", dm, 0.05, 0.012, 0.04, ironDk, MX - 0.085, 0.018, MZ + 0.04);
    // terminal box
    bx(K, "driveMotor", dm, 0.02, 0.014, 0.02, motorMat, MX - 0.085, 0.07, MZ + 0.04);
  }
  const gt = PG("driveMotor");
  {
    // pinion on motor shaft → intermediate gear → large gear on the clutch shaft (axes X... use vertical? gears lie flat: axes Y)
    const g1 = grp(gt, MX - 0.03, 0.04, MZ + 0.04); const m1 = own(K, "driveMotor", new THREE.Mesh(gear(12, 0.0016, 0.008, { hole: 0.004 }), gearMat2), g1); m1.rotation.x = Math.PI / 2; gearSpin.push([g1, 1]);
    const g2 = grp(gt, MX - 0.03, 0.04, MZ - 0.0); const m2 = own(K, "driveMotor", new THREE.Mesh(gear(30, 0.0016, 0.008, { hole: 0.005 }), gearMat), g2); m2.rotation.x = Math.PI / 2; gearSpin.push([g2, -12 / 30]);
    const m2b = own(K, "driveMotor", new THREE.Mesh(gear(12, 0.0016, 0.008, { hole: 0.005 }), gearMat2), g2); m2b.rotation.x = Math.PI / 2; m2b.position.y = 0.009;
    const g3 = grp(gt, MX + 0.035, 0.049, MZ - 0.0); const m3 = own(K, "driveMotor", new THREE.Mesh(gear(32, 0.0016, 0.008, { hole: 0.006 }), gearMat), g3); m3.rotation.x = Math.PI / 2; gearSpin.push([g3, (12 / 30) * (12 / 32)]);
    [g1, g2, g3].forEach((g) => cylY(K, "driveMotor", gt, 0.004, 0.03, rodMat, g.position.x, 0.028, g.position.z, 10));
  }

  // ── clutch & throw bar (part "throwBar") ──
  const tb = PG("throwBar");
  let throwSlide, screwSpin;
  {
    // slip clutch: stacked friction discs on the drive shaft above the large gear
    for (let i = 0; i < 4; i++) cylY(K, "throwBar", tb, 0.018, 0.003, i % 2 ? gearMat : gearMat2, MX + 0.035, 0.058 + i * 0.0035, MZ, 24);
    cylY(K, "throwBar", tb, 0.006, 0.012, rodMat, MX + 0.035, 0.072, MZ, 12);
    // screw shaft along Z from the clutch toward the track, driven through bevel... simplified: crank disc with eccentric pin
    screwSpin = grp(tb, MX + 0.035, 0.04, MZ - 0.035);
    const cd = own(K, "throwBar", new THREE.Mesh(cyl(0.02, 0.006, 28), gearMat2), screwSpin); cd.rotation.x = Math.PI / 2;
    cylZ(K, "throwBar", screwSpin, 0.004, 0.012, rodMat, 0.013, 0, -0.006, 10);
    // throw bar: slides in Z through the front wall to the stretcher bar
    throwSlide = grp(tb);
    bx(K, "throwBar", throwSlide, 0.012, 0.008, 0.2, rodMat, MX + 0.035, 0.022, MZ - 0.17);
    bx(K, "throwBar", throwSlide, 0.02, 0.012, 0.014, chairMat, MX + 0.035, 0.016, GZ - 0.0 + 0.0);
    // guide bracket on the sleeper
    bx(K, "throwBar", tb, 0.03, 0.012, 0.02, chairMat, MX + 0.035, 0.008, 0.27);
  }

  // ── clamp lock (part "clampLock") ──
  const cl = PG("throwBar");
  const lockPawls = [];
  {
    [-1, 1].forEach((s) => {
      // lock rod alongside each blade foot, with a clamp pawl that hooks under the stock rail foot when closed
      const pg = grp(cl, 0, 0, 0); lockPawls.push([pg, s]);
      bx(K, "throwBar", pg, 0.1, 0.006, 0.008, lockMat, -0.25, 0.006, s * (GZ + 0.024));
      bx(K, "throwBar", pg, 0.012, 0.014, 0.012, lockMat, -0.3, 0.01, s * (GZ + 0.02));
    });
    // lock box inside the machine
    bx(K, "throwBar", cl, 0.05, 0.02, 0.04, lockMat, MX - 0.02, 0.024, MZ - 0.06);
  }

  // ── detection rods (part "detectionRods") ──
  const dr = PG("detectionRods");
  const detRods = [];
  {
    [-0.3, -0.2].forEach((x, i) => {
      const g = grp(dr); detRods.push(g);
      bx(K, "detectionRods", g, 0.006, 0.005, 0.3, rodMat, x, 0.012, GZ + 0.15);
      bx(K, "detectionRods", g, 0.012, 0.01, 0.01, chairMat, x, 0.014, GZ - 0.012);
    });
    // limit switch block inside the machine with two micro-switch contacts
    bx(K, "detectionRods", dr, 0.04, 0.024, 0.03, P(0x1f2937, { metalness: 0.3, roughness: 0.6 }), MX - 0.07 + 0.0, 0.026, MZ - 0.065);
    [-0.008, 0.008].forEach((dx) => bx(K, "detectionRods", dr, 0.006, 0.006, 0.004, copper, MX - 0.07 + dx, 0.03, MZ - 0.048));
  }

  const lb = [
    mkLabel36(K.root, "1 · NORMAL ROUTE: BLADE LOCKED TO STOCK RAIL", "#38bdf8", 0.0, 0.3, 0.05, 0.2),
    mkLabel36(K.root, "2 · MOTOR STARTS, CLAMP LOCK RELEASES", "#a3e635", 0.0, 0.3, 0.05, 0.2),
    mkLabel36(K.root, "3 · THROW BAR MOVES BOTH SWITCH BLADES", "#fb923c", 0.0, 0.3, 0.05, 0.2),
    mkLabel36(K.root, "4 · OTHER BLADE CLOSES ON ITS STOCK RAIL", "#f43f5e", 0.0, 0.3, 0.05, 0.2),
    mkLabel36(K.root, "5 · CLAMP LOCK HOLDS THE CLOSED BLADE", "#fbbf24", 0.0, 0.3, 0.05, 0.2),
    mkLabel36(K.root, "6 · DETECTION RODS CONFIRM THE ROUTE", "#a855f7", 0.0, 0.3, 0.05, 0.2),
  ];
  const hud = makePointHud();
  const CAMS = [
    [[-0.05, -0.06, 0.08], 0.56, [0.35, 0.55, 0.76]],
    [[0.04, -0.05, 0.38], 0.3, [0.45, 0.75, 0.5]],
    [[-0.08, -0.06, 0.06], 0.5, [0.25, 0.5, 0.83]],
    [[-0.08, -0.06, 0.06], 0.5, [-0.25, 0.5, 0.83]],
    [[-0.05, -0.06, 0.12], 0.52, [0.3, 0.5, 0.8]],
    [[-0.05, -0.06, 0.1], 0.56, [0.4, 0.55, 0.74]],
  ];
  return {
    K, deskLift: 0.04, closeup: "driveMotor", closeDir: [0.6, 0.8, 1.2], steps: PT_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      sleepers: [0, -0.06, 0], stockRails: [0, 0.02, 0], switchBlades: [0, 0.08, 0], stretcherBars: [0, 0.05, 0],
      machineBox: [0, 0.02, 0.1], driveMotor: [-0.06, 0.1, 0.06], throwBar: [0.06, 0.08, 0.04],
      detectionRods: [-0.08, 0.05, 0.04],
    },
    animate(t) {
      const p = ((t % PT_T) + PT_T) % PT_T, S = ptState(p), ph = S.ph;
      const dz = 0.014 * S.pos; // pos -1 normal, +1 diverging
      bladeG.position.z = dz; stretchG.position.z = dz;
      throwSlide.position.z = dz;
      detRods.forEach((g) => { g.position.z = dz; });
      gearSpin.forEach(([g, k]) => { g.rotation.y = S.motor * 12 * k; });
      motorSpin.rotation.x = S.motor * 12;
      screwSpin.rotation.z = S.pos * 1.2;
      lockPawls.forEach(([g, s]) => { g.position.y = 0.006 * S.unlock; });
      fadeLb36(lb, ph); fitLabels36(lb, ph);
      hud.draw(p);
    },
  };
}
