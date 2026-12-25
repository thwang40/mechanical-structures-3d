import * as THREE from "three";
import { Kit, cyl, box, rbox, tube, lathe, helix, gear, extrude, sm, TAU } from "./mechanisms.js";
import {
  BRAKE_T, BRAKE_STEPS, brakeState, STEER_T, STEER_STEPS, steerState, STRUT_T, STRUT_STEPS, strutState,
  makeBrakeHud, makeSteerHud, makeStrutHud,
} from "./medviz.js";

// ── v60: auto-sized, non-clipping step labels (same helper as mechanisms25.js v58) ──
const LABEL_CAM = { cam: null };
function mkLabel33(parent, text, color, x, y, z, w = 0.22) {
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
const fadeLb33 = (arr, ph) => arr.forEach((l, i) => {
  if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18;
  else l.material.opacity = 0;
});
const _lv = new THREE.Vector3(), _lr = new THREE.Vector3(), _lu = new THREE.Vector3();
function fitLabels33(arr, ph) {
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
// 🚲 #122 碟煞卡鉗與 ABS 防鎖死液壓模組 Ventilated Disc Brake Caliper & ABS Hydraulic Modulator
// ventilated slotted rotor (two friction cheeks + radial cooling vanes, curved slots, cross-drilled holes) on a
// hub flange with 5 lug bolts, steering knuckle with hub bearing, cast floating caliper with bracket, guide pins,
// twin hydraulic pistons, friction pads & steel backing plates, brake pedal + tandem master cylinder with
// reservoir, steel brake lines, ABS modulator valve block with inlet/outlet solenoid valves, low-pressure
// accumulator & return pump motor, wheel-speed tone ring & Hall sensor on a bracket.
// Wheel axis = X (outboard = +X).
// ═════════════════════════════════════════════════════════════════════════
export function buildDiscBrakeAbs() {
  const K = new Kit();
  const rootG = grp(K.root, 0, -0.02, 0);
  const iron = P(0x8b929b, { metalness: 0.9, roughness: 0.42 });
  const ironDk = P(0x5d646d, { metalness: 0.9, roughness: 0.5 });
  const vaneMat = P(0xb7bec6, { metalness: 0.9, roughness: 0.55 });
  const slotMat = P(0x1f2329, { metalness: 0.4, roughness: 0.7 });
  const hubMat = P(0x9aa3ad, { metalness: 1, roughness: 0.3 });
  const studMat = P(0xd6dbe1, { metalness: 1, roughness: 0.2 });
  const knuckleMat = P(0x4b5563, { metalness: 0.7, roughness: 0.55 });
  const calMat = P(0xb91c1c, { metalness: 0.35, roughness: 0.38, clearcoat: 0.5 });
  const calDk = P(0x7f1d1d, { metalness: 0.35, roughness: 0.45 });
  const pistonMat = P(0xe5e7eb, { metalness: 1, roughness: 0.12 });
  const padMat = P(0x6b4a2b, { roughness: 0.9 });
  const backMat = P(0x8a9099, { metalness: 1, roughness: 0.4 });
  const boltMat = P(0x3f4650, { metalness: 1, roughness: 0.4 });
  const aluCast = P(0xc3c9d0, { metalness: 0.85, roughness: 0.45 });
  const lineMat = P(0xcfd5dc, { metalness: 1, roughness: 0.25 });
  const blockMat = P(0xaeb6bf, { metalness: 0.85, roughness: 0.4 });
  const coilMat = P(0x1f2937, { roughness: 0.5 });
  const coilMat2 = P(0x374151, { roughness: 0.5 });
  const motorMat = P(0x111827, { metalness: 0.4, roughness: 0.45 });
  const rubber = P(0x15181d, { roughness: 0.85 });
  const fluidRes = P(0xf3e3a1, { roughness: 0.3, transparent: true, opacity: 0.7 });
  const pedalMat = P(0x2b313a, { metalness: 0.6, roughness: 0.5 });
  const toneMat = P(0x3b4250, { metalness: 0.8, roughness: 0.45 });
  const sensorMat = P(0x1d4ed8, { roughness: 0.45 });
  const heatMat = new THREE.MeshBasicMaterial({ color: 0xff6a1a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });

  const RO = 0.15, RI = 0.092;          // rotor outer / inner radius of friction ring
  const CHEEK = 0.007, GAP = 0.011;     // cheek thickness, vane gap
  const HX = GAP / 2 + CHEEK;           // outer face x of cheeks (±)

  // ── knuckle & bearing carrier (part "hub") static structure ──
  const hubG = K.group("hub"); rootG.add(hubG);
  // knuckle plate on the inboard side
  {
    const s = new THREE.Shape();
    s.moveTo(-0.07, -0.1); s.lineTo(0.075, -0.1); s.quadraticCurveTo(0.1, -0.06, 0.085, 0.0); s.lineTo(0.07, 0.1);
    s.quadraticCurveTo(0.0, 0.15, -0.07, 0.1); s.quadraticCurveTo(-0.1, 0.0, -0.07, -0.1);
    const hole = new THREE.Path(); hole.absarc(0, 0, 0.036, 0, TAU, true); s.holes.push(hole);
    const kn = own(K, "hub", new THREE.Mesh(extrude(s, 0.022, 0.003), knuckleMat), hubG);
    kn.rotation.y = Math.PI / 2; kn.position.x = -0.072;
  }
  // hub bearing cartridge in the knuckle bore
  cylX(K, "hub", hubG, 0.036, 0.03, ironDk, -0.061, 0, 0, 40);
  cylX(K, "hub", hubG, 0.02, 0.034, hubMat, -0.061, 0, 0, 32);
  bearingX(K, "hub", hubG, 0.021, 0.035, 0.012, -0.05, 0, 0, hubMat, studMat);
  // strut / lower arm mounting bosses on the knuckle (connection points to suspension)
  bx(K, "hub", hubG, 0.026, 0.07, 0.03, knuckleMat, -0.062, 0.13, -0.035);
  bolt(K, "hub", hubG, boltMat, 0.006, 0.006, -0.046, 0.12, -0.035, "x");
  bolt(K, "hub", hubG, boltMat, 0.006, 0.006, -0.046, 0.15, -0.035, "x");
  bx(K, "hub", hubG, 0.026, 0.022, 0.05, knuckleMat, -0.062, -0.112, 0.0);
  // spindle
  cylX(K, "hub", hubG, 0.016, 0.15, hubMat, -0.005, 0, 0, 28);

  // ── rotating assembly: hub flange, lug bolts, rotor (parts "hub" / "rotor") ──
  const rotPart = K.group("rotor"); rootG.add(rotPart);
  const hubSpin = grp(hubG);
  const spin = hubSpin;
  cylX(K, "hub", hubSpin, 0.058, 0.012, hubMat, 0.05, 0, 0, 48);       // hub flange
  cylX(K, "hub", hubSpin, 0.03, 0.03, hubMat, 0.068, 0, 0, 36);        // hub nose / spigot
  cylX(K, "hub", hubSpin, 0.034, 0.05, hubMat, 0.0, 0, 0, 36);         // hub barrel through rotor hat
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + 0.3;
    const y = Math.cos(a) * 0.044, z = Math.sin(a) * 0.044;
    cylX(K, "hub", hubSpin, 0.0062, 0.04, studMat, 0.07, y, z, 16);    // lug stud
    const nut = own(K, "hub", new THREE.Mesh(cyl(0.0095, 0.012, 6), boltMat), hubSpin); nut.rotation.z = -Math.PI / 2; nut.position.set(0.083, y, z);
  }

  // rotor
  const rotG = grp(rotPart);
  const cheekGeo = (x0) => { const g = new THREE.CylinderGeometry(RO, RO, CHEEK, 96, 1, false); return g; };
  [-1, 1].forEach((s) => {
    // outboard cheek (+X) has a 70° inspection window so the radial cooling vanes are visible
    // outboard cheek is open-ended with two face rings, the outer face missing a 110° sector so the vanes show
    const WIN0 = 3.6, WINL = 1.7;
    const ch = own(K, "rotor", s > 0
      ? new THREE.Mesh(new THREE.CylinderGeometry(RO, RO, CHEEK, 96, 1, true, WIN0 + WINL, TAU - WINL), iron)
      : new THREE.Mesh(new THREE.CylinderGeometry(RO, RO, CHEEK, 96, 1, true), iron), rotG);
    ch.rotation.z = -Math.PI / 2; ch.position.x = s * (GAP / 2 + CHEEK / 2);
    for (const f of [-1, 1]) {
      const cut = s > 0 && f > 0;
      const face = own(K, "rotor", cut
        ? new THREE.Mesh(new THREE.RingGeometry(RI - 0.004, RO, 96, 1, WIN0 + WINL, TAU - WINL), DS(iron))
        : new THREE.Mesh(new THREE.RingGeometry(RI - 0.004, RO, 96), DS(iron)), rotG);
      face.rotation.y = Math.PI / 2; face.position.x = s * (GAP / 2 + CHEEK / 2) + f * CHEEK / 2;
    }
    // inner bore edge ring of cheek
  });
  // radial cooling vanes between the cheeks (curved vanes)
  const NV = 36;
  for (let i = 0; i < NV; i++) {
    const a = (i / NV) * TAU;
    const vg = grp(rotG); vg.rotation.x = a;
    const v = bx(K, "rotor", vg, GAP, RO - RI - 0.004, 0.0032, vaneMat, 0, (RO + RI) / 2, 0);
    v.rotation.x = 0.0;
    // curve: tilt vane slightly
    v.rotation.y = 0.35;
  }
  // inner connecting ring at vane root
  const vr = own(K, "rotor", new THREE.Mesh(new THREE.CylinderGeometry(RI + 0.002, RI + 0.002, GAP, 64, 1, true), DS(vaneMat)), rotG); vr.rotation.z = -Math.PI / 2;
  // hat: cylindrical bell from inner ring to hub flange plane
  const hat = own(K, "rotor", new THREE.Mesh(new THREE.CylinderGeometry(RI + 0.002, RI + 0.002, 0.034, 64, 1, true), DS(ironDk)), rotG);
  hat.rotation.z = -Math.PI / 2; hat.position.x = -(GAP / 2 + CHEEK) - 0.017 + 0.0;
  const hatTop = own(K, "rotor", new THREE.Mesh(new THREE.RingGeometry(0.034, RI + 0.002, 64), DS(ironDk)), rotG);
  hatTop.rotation.y = Math.PI / 2; hatTop.position.x = -(GAP / 2 + CHEEK) - 0.034;
  // hat bolted to hub flange: rotor hat top sits against flange at x≈0.044? place flange accordingly
  // slots and cross-drilled holes on both cheeks
  [-1, 1].forEach((s) => {
    const xf = s * (HX + 0.0004);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + (s > 0 ? 0.2 : 0.5);
      const sg = grp(rotG); sg.rotation.x = a;
      const sl = bx(K, "rotor", sg, 0.0008, 0.04, 0.004, slotMat, xf, 0.121, 0.008);
      sl.rotation.x = 0.5;
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + 0.1;
      for (const rr of [0.108, 0.134]) {
        const h = own(K, "rotor", new THREE.Mesh(new THREE.CircleGeometry(0.0032, 14), slotMat), rotG);
        h.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2; h.position.set(xf, Math.cos(a) * rr, Math.sin(a) * rr);
      }
    }
    // heat glow ring on friction surface
    const hg = new THREE.Mesh(new THREE.RingGeometry(RI + 0.004, RO - 0.003, 64), heatMat.clone());
    hg.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2; hg.position.x = xf + s * 0.0006; hg.userData.heat = true; rotG.add(hg);
  });
  const heats = []; rotG.traverse((o) => { if (o.userData.heat) heats.push(o); });
  // rotor retaining screws into hub flange
  for (let i = 0; i < 2; i++) { const a = i * Math.PI + 0.9; bolt(K, "rotor", rotG, boltMat, 0.004, 0.003, -(GAP / 2 + CHEEK) - 0.034 - 0.003, Math.cos(a) * 0.05, Math.sin(a) * 0.05, "-x"); }

  // ── tone ring & sensor (part "sensor") ──
  const senG = K.group("sensor"); rootG.add(senG);
  const toneSpin = grp(senG);
  const tone = own(K, "sensor", new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.012, 64, 1, true), DS(toneMat)), toneSpin);
  tone.rotation.z = -Math.PI / 2; tone.position.x = -0.04;
  const NT = 44;
  for (let i = 0; i < NT; i++) {
    const a = (i / NT) * TAU; const tg = grp(toneSpin); tg.rotation.x = a;
    bx(K, "sensor", tg, 0.012, 0.004, 0.0042, toneMat, -0.04, 0.0515, 0);
  }
  // sensor bracket bolted to knuckle, sensor pointing radially at the tone ring
  bx(K, "sensor", senG, 0.012, 0.05, 0.018, knuckleMat, -0.064, -0.075, -0.03);
  rod(senG, K, "sensor", [-0.058, -0.095, -0.03], [-0.04, -0.066, -0.012], 0.004, knuckleMat);
  const sens = cylY(K, "sensor", senG, 0.0075, 0.03, sensorMat, -0.04, -0.064, -0.006, 20);
  // aim sensor at ring centre: ring at (-0.04, 0, 0); place sensor below, axis radial
  sens.position.set(-0.04, -0.066, 0); 
  cylY(K, "sensor", senG, 0.009, 0.004, rubber, -0.04, -0.08, 0, 20);
  // cable from sensor to the back
  const cab = own(K, "sensor", new THREE.Mesh(tube([[-0.04, -0.082, 0], [-0.06, -0.12, -0.02], [-0.12, -0.15, -0.08], [-0.2, -0.14, -0.16]], 0.0028), rubber), senG);

  // ── caliper bracket, caliper, pistons (part "caliper") & pads (part "pads") ──
  const calG = K.group("caliper"); rootG.add(calG);
  const padG = K.group("pads"); rootG.add(padG);
  const CA = -0.75; // caliper angular position (upper front), radians around X from +Y toward +Z
  const calMount = grp(calG); calMount.rotation.x = CA;
  const padMount = grp(padG); padMount.rotation.x = CA;
  calG.position.set(0, 0, 0);
  // bracket: plate on inboard side with two arms reaching over the rotor edge
  const brk = grp(calMount);
  bx(K, "caliper", brk, 0.012, 0.15, 0.03, ironDk, -0.04, 0.118, 0);
  [-1, 1].forEach((s) => {
    bx(K, "caliper", brk, 0.05, 0.022, 0.02, ironDk, -0.012, 0.168, s * 0.066);
    // bracket arms bolted to knuckle
    bx(K, "caliper", brk, 0.03, 0.05, 0.018, ironDk, -0.056, 0.075, s * 0.06);
    rod(brk, K, "caliper", [-0.06, 0.06, s * 0.06], [-0.07, 0.03, s * 0.05], 0.008, knuckleMat);
    bolt(K, "caliper", brk, boltMat, 0.006, 0.006, -0.04, 0.05, s * 0.05, "x");
    // guide pins
    cylX(K, "caliper", brk, 0.0045, 0.05, pistonMat, -0.012, 0.15, s * 0.066, 14);
    cylX(K, "caliper", brk, 0.007, 0.012, rubber, -0.034, 0.15, s * 0.066, 14);
  });
  // caliper body (floating): inboard cylinder housing + bridge + outboard fingers
  const calBody = grp(calMount);
  const pistons = [];
  {
    const housing = bx(K, "caliper", calBody, 0.036, 0.07, 0.13, calMat, -0.036, 0.118, 0);
    // rounded ends
    [-1, 1].forEach((s) => { const e = own(K, "caliper", new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.036, 32), calMat), calBody); e.rotation.z = -Math.PI / 2; e.position.set(-0.036, 0.118, s * 0.065); e.scale.set(1, 1, 0.9); });
    // bridge over rotor
    bx(K, "caliper", calBody, 0.084, 0.03, 0.12, calMat, 0.0, 0.172, 0);
    // outboard fingers
    [-1, 1].forEach((s) => bx(K, "caliper", calBody, 0.014, 0.075, 0.04, calMat, 0.034, 0.12, s * 0.036));
    bx(K, "caliper", calBody, 0.014, 0.018, 0.112, calMat, 0.034, 0.15, 0);
    // twin pistons in inboard bores (axis X), visible as chrome discs at the housing face
    [-1, 1].forEach((s) => {
      const pg = grp(calBody, -0.018, 0.118, s * 0.034);
      const p = cylX(K, "caliper", pg, 0.019, 0.026, pistonMat, 0, 0, 0, 32);
      const seal = own(K, "caliper", new THREE.Mesh(new THREE.TorusGeometry(0.0195, 0.0022, 8, 32), rubber), pg); seal.rotation.y = Math.PI / 2; seal.position.x = 0.004;
      pistons.push(pg);
      // bore rim
      const rim = own(K, "caliper", new THREE.Mesh(new THREE.TorusGeometry(0.021, 0.002, 8, 32), calDk), calBody); rim.rotation.y = Math.PI / 2; rim.position.set(-0.018, 0.118, s * 0.034);
    });
    // bleeder screw & banjo inlet on top/inboard
    cylY(K, "caliper", calBody, 0.004, 0.012, boltMat, -0.04, 0.158, 0.045);
    cylX(K, "caliper", calBody, 0.008, 0.012, lineMat, -0.058, 0.135, -0.03, 6);
  }
  // pads: inboard & outboard friction pads with steel backing plates, with pad-wear chamfer slot
  const pads = [];
  [[-1, "in"], [1, "out"]].forEach(([s]) => {
    const pg = grp(padMount);
    const back = bx(K, "pads", pg, 0.0045, 0.062, 0.118, backMat, s * (HX + 0.0045 / 2 + 0.0045), 0.118, 0);
    const fr = bx(K, "pads", pg, 0.009, 0.056, 0.112, padMat, s * (HX + 0.0045 + 0.0045), 0.118, 0);
    // friction material is the face toward the rotor
    fr.position.x = s * (HX + 0.0045);
    back.position.x = s * (HX + 0.009 + 0.0022);
    bx(K, "pads", pg, 0.0092, 0.05, 0.002, slotMat, s * (HX + 0.0045), 0.118, 0);
    // pad ears
    [-1, 1].forEach((q) => bx(K, "pads", pg, 0.0045, 0.012, 0.012, backMat, s * (HX + 0.0112), 0.118, q * 0.064));
    pg.userData.s = s;
    pads.push(pg);
  });
  // anti-rattle pad clips on bracket
  [-1, 1].forEach((q) => bx(K, "caliper", brk, 0.05, 0.004, 0.012, lineMat, 0.0, 0.083, q * 0.062));

  // ── brake pedal & master cylinder (part "master") ──
  const masG = K.group("master"); rootG.add(masG);
  const MX = -0.2, MY = 0.2, MZ = -0.2;
  // firewall / pedal bracket plate
  bx(K, "master", masG, 0.012, 0.2, 0.16, knuckleMat, MX - 0.1, MY - 0.02, MZ + 0.02);
  // master cylinder body along Z? lay along X toward firewall: axis X
  cylX(K, "master", masG, 0.017, 0.11, aluCast, MX - 0.035, MY, MZ, 32);
  cylX(K, "master", masG, 0.022, 0.012, aluCast, MX - 0.085, MY, MZ, 32); // mounting flange
  bolt(K, "master", masG, boltMat, 0.004, 0.004, MX - 0.092, MY + 0.016, MZ, "-x");
  bolt(K, "master", masG, boltMat, 0.004, 0.004, MX - 0.092, MY - 0.016, MZ, "-x");
  // reservoir on top with cap
  rbox && null;
  const res = bx(K, "master", masG, 0.08, 0.045, 0.045, fluidRes, MX - 0.035, MY + 0.04, MZ);
  bx(K, "master", masG, 0.082, 0.004, 0.047, aluCast, MX - 0.035, MY + 0.019, MZ);
  cylY(K, "master", masG, 0.014, 0.01, rubber, MX - 0.035, MY + 0.067, MZ, 24);
  // outlet ports on the side
  cylZ(K, "master", masG, 0.006, 0.012, lineMat, MX - 0.05, MY - 0.004, MZ + 0.02, 6);
  cylZ(K, "master", masG, 0.006, 0.012, lineMat, MX - 0.015, MY - 0.004, MZ + 0.02, 6);
  // pushrod through firewall to pedal
  const pushrod = cylX(K, "master", masG, 0.004, 0.05, pistonMat, MX - 0.11, MY, MZ, 12);
  // pedal: arm from pivot above, pad at bottom
  const pedalPivot = grp(masG, MX - 0.12, MY + 0.1, MZ);
  cylZ(K, "master", pedalPivot, 0.008, 0.03, boltMat, 0, 0, 0, 16);
  bx(K, "master", masG, 0.03, 0.03, 0.03, knuckleMat, MX - 0.12, MY + 0.115, MZ);
  const pedalArm = grp(pedalPivot);
  rod(pedalArm, K, "master", [0, 0, 0], [0.0, -0.2, 0.0], 0.007, pedalMat, 8);
  const pad = bx(K, "master", pedalArm, 0.012, 0.05, 0.035, rubber, 0.006, -0.2, 0);
  // link from pedal arm to pushrod (clevis) — attached at arm mid
  const clevis = rod(pedalArm, K, "master", [0.0, -0.1, 0], [0.03, -0.1, 0], 0.003, pistonMat);

  // ── ABS modulator (part "modulator"): valve block + solenoids; pump & accumulator (part "pump") ──
  const modG = K.group("modulator"); rootG.add(modG);
  const pmpG = K.group("pump"); rootG.add(pmpG);
  const AX = -0.27, AY = -0.06, AZ = 0.17; // v60: ABS block on the visible front-left side of the rotor
  // mounting bracket to chassis rail
  bx(K, "modulator", modG, 0.14, 0.008, 0.1, knuckleMat, AX, AY - 0.05, AZ);
  bx(K, "modulator", modG, 0.012, 0.12, 0.1, knuckleMat, AX - 0.07, AY + 0.01, AZ);
  bolt(K, "modulator", modG, boltMat, 0.004, 0.004, AX - 0.078, AY + 0.04, AZ + 0.03, "-x");
  bolt(K, "modulator", modG, boltMat, 0.004, 0.004, AX - 0.078, AY + 0.04, AZ - 0.03, "-x");
  rod(modG, K, "modulator", [AX - 0.07, AY + 0.06, AZ], [MX - 0.1, MY - 0.12, MZ + 0.02], 0.006, knuckleMat); // bracket up to firewall plate
  // valve block
  bx(K, "modulator", modG, 0.1, 0.07, 0.075, blockMat, AX, AY, AZ);
  // machined ports
  for (let i = 0; i < 4; i++) cylY(K, "modulator", modG, 0.005, 0.006, lineMat, AX - 0.036 + i * 0.024, AY + 0.037, AZ + 0.028, 6);
  // solenoid coils on the front face (+Z), inlet (top row) & outlet (bottom row)
  const sols = [];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
    const x = AX - 0.036 + c * 0.024, y = AY + (r === 0 ? 0.017 : -0.017);
    const coil = cylZ(K, "modulator", modG, 0.0095, 0.022, r === 0 ? coilMat : coilMat2, x, y, AZ + 0.048, 24);
    cylZ(K, "modulator", modG, 0.004, 0.026, lineMat, x, y, AZ + 0.049, 12);
    sols.push({ coil, r });
  }
  // ECU cover on top of coils? connector
  bx(K, "modulator", modG, 0.03, 0.02, 0.018, coilMat, AX + 0.03, AY + 0.045, AZ - 0.02);
  // pump motor on the -Z side, accumulator below
  cylZ(K, "pump", pmpG, 0.026, 0.06, motorMat, AX, AY + 0.005, AZ - 0.068, 32);
  cylZ(K, "pump", pmpG, 0.027, 0.006, blockMat, AX, AY + 0.005, AZ - 0.04, 32);
  cylZ(K, "pump", pmpG, 0.012, 0.004, lineMat, AX, AY + 0.005, AZ - 0.1, 20);
  bolt(K, "pump", pmpG, boltMat, 0.003, 0.003, AX + 0.02, AY + 0.005, AZ - 0.1, "-z");
  // low-pressure accumulator: small cylinder under the block with spring cap
  cylY(K, "pump", pmpG, 0.014, 0.04, blockMat, AX + 0.03, AY - 0.068, AZ + 0.01, 28);
  cylY(K, "pump", pmpG, 0.015, 0.004, ironDk, AX + 0.03, AY - 0.09, AZ + 0.01, 28);
  cylY(K, "pump", pmpG, 0.014, 0.04, blockMat, AX - 0.03, AY - 0.068, AZ + 0.01, 28);
  cylY(K, "pump", pmpG, 0.015, 0.004, ironDk, AX - 0.03, AY - 0.09, AZ + 0.01, 28);

  // ── steel brake lines (part "master" for feed, "modulator" for the rest) ──
  const line1 = own(K, "master", new THREE.Mesh(tube([[MX - 0.05, MY - 0.004, MZ + 0.026], [MX - 0.05, MY - 0.05, MZ + 0.04], [AX - 0.036, AY + 0.06, AZ + 0.028], [AX - 0.036, AY + 0.04, AZ + 0.028]], 0.0026), lineMat), masG);
  const line2 = own(K, "modulator", new THREE.Mesh(tube([[AX + 0.036, AY + 0.04, AZ + 0.028], [AX + 0.04, AY + 0.08, AZ + 0.05], [-0.1, 0.06, -0.12], [-0.075, 0.1, -0.1]], 0.0026), lineMat), modG);
  // flexible hose from hard line to caliper inlet
  const hoseEnd = new THREE.Vector3(-0.064, 0.135, -0.03).applyAxisAngle(new THREE.Vector3(1, 0, 0), CA);
  const hose = own(K, "caliper", new THREE.Mesh(tube([[-0.075, 0.1, -0.1], [-0.09, 0.12, -0.07], [hoseEnd.x - 0.02, hoseEnd.y, hoseEnd.z - 0.01], [hoseEnd.x, hoseEnd.y, hoseEnd.z]], 0.0042), rubber), calG);
  cylX(K, "caliper", calG, 0.006, 0.01, lineMat, -0.075, 0.1, -0.1, 6);

  // ── fluid flow particles ──
  const flowState = { ph: 0, press: 0 };
  K.flow({ pts: [[MX - 0.05, MY - 0.004, MZ + 0.026], [MX - 0.05, MY - 0.05, MZ + 0.04], [AX - 0.036, AY + 0.06, AZ + 0.028], [AX - 0.036, AY + 0.04, AZ + 0.028]], c0: 0xfbbf24, n: 10, speed: 0.12, size: 0.006, parent: rootG, active: () => (flowState.press > 0.05 && flowState.ph <= 3 ? 1 : 0) });
  K.flow({ pts: [[AX + 0.036, AY + 0.04, AZ + 0.028], [AX + 0.04, AY + 0.08, AZ + 0.05], [-0.1, 0.06, -0.12], [-0.075, 0.1, -0.1], [hoseEnd.x, hoseEnd.y, hoseEnd.z]], c0: 0xf97316, n: 14, speed: 0.12, size: 0.006, parent: rootG, active: () => (flowState.ph === 1 || flowState.ph === 2 || flowState.ph === 5 ? 1 : 0) });
  K.flow({ pts: [[hoseEnd.x, hoseEnd.y, hoseEnd.z], [-0.075, 0.1, -0.1], [-0.1, 0.06, -0.12], [AX + 0.04, AY + 0.08, AZ + 0.05], [AX + 0.036, AY + 0.04, AZ + 0.028], [AX + 0.03, AY - 0.05, AZ + 0.01]], c0: 0x38bdf8, n: 12, speed: 0.12, size: 0.006, parent: rootG, active: () => (flowState.ph === 4 ? 1 : 0) });

  const lb = [
    mkLabel33(K.root, "1 · PEDAL PRESSED: MASTER CYLINDER BUILDS PRESSURE", "#38bdf8", 0.0, 0.42, 0.05, 0.2),
    mkLabel33(K.root, "2 · PISTONS PUSH PADS ONTO THE ROTOR", "#a3e635", 0.0, 0.42, 0.05, 0.2),
    mkLabel33(K.root, "3 · FRICTION SLOWS THE ROTOR, VANES SHED HEAT", "#fb923c", 0.0, 0.42, 0.05, 0.2),
    mkLabel33(K.root, "4 · WHEEL ABOUT TO LOCK: SENSOR SIGNALS ABS", "#f43f5e", 0.0, 0.42, 0.05, 0.2),
    mkLabel33(K.root, "5 · ABS OUTLET VALVES RELEASE PRESSURE", "#fbbf24", 0.0, 0.42, 0.05, 0.2),
    mkLabel33(K.root, "6 · ABS PULSES PRESSURE, WHEEL KEEPS ROLLING", "#22c55e", 0.0, 0.42, 0.05, 0.2),
  ];
  const hud = makeBrakeHud();
  const CAMS = [
    [[-0.1, 0.04, -0.08], 0.409, [0.5, 0.25, 0.83]],
    [[0.0, 0.02, 0.0], 0.372, [0.62, 0.3, 0.72]],
    [[0.0, 0.0, 0.0], 0.360, [0.7, 0.22, 0.68]],
    [[-0.02, -0.02, 0.0], 0.372, [0.55, 0.12, 0.83]],
    [[-0.16, -0.06, -0.14], 0.322, [0.35, 0.22, 0.91]],
    [[-0.08, 0.0, -0.06], 0.434, [0.5, 0.26, 0.82]],
  ];
  let prevT = null, ang = 0;
  return {
    K, deskLift: 0.13, closeup: "caliper", closeDir: [0.6, 0.4, 1.6], steps: BRAKE_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      rotor: [0.12, 0, 0], hub: [-0.1, 0, 0], caliper: [0, 0.1, -0.06], pads: [0.0, 0.06, 0.1],
      master: [-0.1, 0.06, -0.04], modulator: [-0.08, -0.02, 0.06], pump: [-0.06, -0.08, -0.08], sensor: [0, -0.08, 0.04],
    },
    animate(t) {
      const p = ((t % BRAKE_T) + BRAKE_T) % BRAKE_T, S = brakeState(p), ph = S.ph;
      flowState.ph = ph; flowState.press = S.press;
      const dt = prevT == null ? 0 : Math.min(0.1, Math.max(-0.1, t - prevT)); prevT = t;
      ang += dt * 5.5 * S.speed;
      hubSpin.rotation.x = ang; rotG.rotation.x = ang; toneSpin.rotation.x = ang;
      // pedal swings about pivot (top), pushrod follows
      const sw = S.pedal * 0.22;
      pedalArm.rotation.z = -sw;
      pushrod.position.x = MX - 0.11 + Math.sin(sw) * 0.1;
      // pistons & pads move toward rotor
      const mv = S.clamp * 0.0045;
      pistons.forEach((pg) => { pg.position.x = mv; });
      pads.forEach((pg) => { pg.position.x = -pg.userData.s * mv; });
      calBody.position.x = S.clamp * 0.001;
      const heat = ph === 2 ? 0.25 + 0.5 * S.u : ph === 3 ? 0.75 : ph >= 4 ? 0.75 - 0.4 * (ph - 4 + S.u) / 2 : 0;
      heats.forEach((h) => { h.material.opacity = heat * 0.7; });
      sols.forEach(({ coil, r }) => {
        const on = r === 0 ? (S.absMode && !S.inlet) : (S.absMode && S.outlet > 0.3);
        coil.material.emissive?.setHex(on ? (r === 0 ? 0x14532d : 0x7f1d1d) : 0x000000);
      });
      fadeLb33(lb, ph); fitLabels33(lb, ph);
      hud.draw(p);
    },
  };
}

// ═════════════════════════════════════════════════════════════════════════
// 🚲 #123 齒輪齒條轉向與 EPS 電動輔助轉向 Rack-and-Pinion Steering & Electric Power Steering
// three-spoke steering wheel on a steering column with shroud, two universal joints on the intermediate shaft,
// torsion-bar torque sensor on the input shaft, helical pinion meshing with the toothed rack inside a cast
// aluminium rack housing with mounting bushes, spring-loaded rack yoke, inner tie rods with ball sockets,
// accordion dust boots, outer tie-rod ends with ball joints, left/right steering knuckles with hubs & steering
// arms, brushless EPS assist motor with worm-wheel reduction on the pinion, subframe crossmember.
// Rack axis = X. Column rises toward the driver (−Z / +Y).
// ═════════════════════════════════════════════════════════════════════════
export function buildRackPinionEps() {
  const K = new Kit();
  const rootG = grp(K.root, 0, -0.08, 0);
  const alu = P(0xbcc2ca, { metalness: 0.85, roughness: 0.42 });
  const aluDk = P(0x8b939d, { metalness: 0.85, roughness: 0.5 });
  const steel = P(0xc9ced6, { metalness: 1, roughness: 0.25 });
  const steelDk = P(0x6b7280, { metalness: 1, roughness: 0.38 });
  const toothMat = P(0xdde2e8, { metalness: 1, roughness: 0.18 });
  const bootMat = P(0x171a1f, { roughness: 0.8 });
  const wheelMat = P(0x1f2329, { roughness: 0.55, clearcoat: 0.3 });
  const spokeMat = P(0x9ca3af, { metalness: 0.9, roughness: 0.35 });
  const knuckleMat = P(0x4b5563, { metalness: 0.7, roughness: 0.55 });
  const boltMat = P(0x3f4650, { metalness: 1, roughness: 0.4 });
  const frameMat = P(0x374151, { metalness: 0.6, roughness: 0.55 });
  const motorMat = P(0x1e3a5f, { metalness: 0.5, roughness: 0.4 });
  const motorDk = P(0x172554, { metalness: 0.5, roughness: 0.45 });
  const copper = P(0xc87941, { metalness: 1, roughness: 0.3 });
  const sensorMat = P(0x0f766e, { roughness: 0.45 });
  const bushMat = P(0x1c1f24, { roughness: 0.85 });
  const brass = P(0xd4a843, { metalness: 1, roughness: 0.3 });
  const torsionMat = P(0xf59e0b, { metalness: 1, roughness: 0.3 });

  // ── subframe crossmember (part "rack") ──
  const rackG = K.group("rack"); rootG.add(rackG);
  bx(K, "rack", rackG, 0.86, 0.025, 0.09, frameMat, 0, -0.075, 0.0);
  [-1, 1].forEach((s) => { bx(K, "rack", rackG, 0.03, 0.08, 0.09, frameMat, s * 0.415, -0.045, 0); });
  // rack housing: tube along X with pinion tower near x = -0.12
  const HX0 = -0.3, HX1 = 0.3, HR = 0.03;
  const housing = cylX(K, "rack", rackG, HR, HX1 - HX0, alu, (HX0 + HX1) / 2, 0, 0, 40);
  [-1, 1].forEach((s) => { const fl = cylX(K, "rack", rackG, HR + 0.006, 0.008, aluDk, s * 0.3, 0, 0, 40); });
  // mounting clamps with rubber bushes onto crossmember
  [-0.2, 0.2].forEach((x) => {
    const cl = own(K, "rack", new THREE.Mesh(new THREE.TorusGeometry(HR + 0.006, 0.007, 10, 32), bushMat), rackG); cl.rotation.y = Math.PI / 2; cl.position.x = x;
    bx(K, "rack", rackG, 0.03, 0.05, 0.05, aluDk, x, -0.045, 0);
    [-1, 1].forEach((s) => bolt(K, "rack", rackG, boltMat, 0.005, 0.005, x, -0.06, s * 0.03, "-y"));
  });
  // pinion tower
  const PX = -0.12;
  cylY(K, "rack", rackG, 0.026, 0.07, alu, PX, 0.035, 0, 32);
  // rack bar with teeth (slides along X)
  const rackBar = grp(rackG);
  cylX(K, "rack", rackBar, 0.014, 0.66, steel, 0, 0, 0, 28);
  const NT = 40, pitch = 0.0095;
  for (let i = 0; i < NT; i++) {
    const x = PX - 0.1 + i * pitch * 0.62;
    if (x > 0.2) break;
    const t = bx(K, "rack", rackBar, 0.0036, 0.007, 0.026, toothMat, x, 0.0145, 0);
    t.rotation.y = 0.32; // helical rack teeth
  }
  // rack yoke (spring-loaded support) opposite the pinion
  cylZ(K, "rack", rackG, 0.016, 0.03, aluDk, PX, 0, -0.04, 24);
  bolt(K, "rack", rackG, boltMat, 0.012, 0.006, PX, 0, -0.057, "-z");

  // ── pinion & torsion sensor (parts "pinion", "sensor") ──
  const pinG = K.group("pinion"); rootG.add(pinG);
  const senG = K.group("sensor"); rootG.add(senG);
  // pinion axis tilted: from tower up toward driver. Use a group rotated about X so axis leans back.
  const TILT = 0.42;
  const pinAxis = grp(pinG, PX, 0.0, 0); pinAxis.rotation.x = -TILT;
  const senAxis = grp(senG, PX, 0.0, 0); senAxis.rotation.x = -TILT;
  const pinionSpin = grp(pinAxis);
  // helical pinion gear: small gear, axis along Y of pinAxis
  {
    const geo = gear(8, 0.0042, 0.03, { hole: 0.006 });
    const pm = own(K, "pinion", new THREE.Mesh(geo, toothMat), pinionSpin);
    pm.position.y = 0.012;
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const px = p.getX(i), py = p.getY(i), pz = p.getZ(i); const a = (pz / 0.03) * 0.5; const c = Math.cos(a), s = Math.sin(a); p.setXY(i, px * c - py * s, px * s + py * c); }
    p.needsUpdate = true; geo.computeVertexNormals();
  }
  cylY(K, "pinion", pinionSpin, 0.008, 0.07, steel, 0, 0.05, 0, 20);
  bearingX(K, "pinion", pinAxis, 0.0085, 0.017, 0.008, 0, 0.03, 0, steelDk, steel);
  pinAxis.children[pinAxis.children.length - 1].rotation.x = Math.PI / 2; // bearingX axis is X; turn to Y
  // input shaft above pinion, connected through torsion bar
  const inputSpin = grp(senAxis);
  cylY(K, "pinion", inputSpin, 0.008, 0.05, steel, 0, 0.15, 0, 20);
  // torsion bar inside (thin), visible — part sensor
  const tb = cylY(K, "sensor", senAxis, 0.0032, 0.075, torsionMat, 0, 0.11, 0, 12);
  // torque sensor housing around input shaft
  const sh = own(K, "sensor", new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.045, 32, 1, true, Math.PI * 0.15, Math.PI * 1.35), DS(sensorMat)), senAxis);
  sh.position.y = 0.105;
  cylY(K, "sensor", senAxis, 0.025, 0.005, aluDk, 0, 0.083, 0, 32);
  cylY(K, "sensor", senAxis, 0.025, 0.005, aluDk, 0, 0.128, 0, 32);
  // sensor connector
  bx(K, "sensor", senAxis, 0.016, 0.014, 0.018, bootMat, 0.028, 0.105, 0.0);
  // worm wheel of EPS reduction on the pinion/input shaft
  {
  }

  // ── EPS motor (part "motor") ──
  const motG = K.group("motor"); rootG.add(motG);
  const motAxis = grp(motG, PX, 0.0, 0); motAxis.rotation.x = -TILT;
    const ww = own(K, "motor", new THREE.Mesh(cyl(0.03, 0.014, 40), brass), motAxis); ww.position.y = 0.062;
  // worm housing attached to pinion tower, motor extending to -X and slightly forward
  const wormHouse = grp(motAxis, 0, 0.062, 0);
  bx(K, "motor", wormHouse, 0.075, 0.04, 0.05, alu, -0.02, 0, 0.0);
  // worm shaft along X
  const wormSpin = grp(wormHouse, 0, 0, 0.0);
  cylX(K, "motor", wormSpin, 0.008, 0.07, steel, -0.02, 0, 0.031, 16);
  for (let i = 0; i < 9; i++) { const th = own(K, "motor", new THREE.Mesh(new THREE.TorusGeometry(0.0095, 0.0022, 6, 18), toothMat), wormSpin); th.rotation.y = Math.PI / 2; th.position.set(-0.048 + i * 0.0065, 0, 0.031); th.rotation.x = 0.3; }
  // motor body
  const motBody = grp(motAxis);
  const mb = cylX(K, "motor", motBody, 0.034, 0.11, motorMat, -0.125, 0.062, 0.0, 36);
  cylX(K, "motor", motBody, 0.035, 0.008, motorDk, -0.072, 0.062, 0.0, 36);
  cylX(K, "motor", motBody, 0.03, 0.01, motorDk, -0.182, 0.062, 0.0, 36);
  // cooling ribs
  for (let i = 0; i < 6; i++) { const rb = own(K, "motor", new THREE.Mesh(new THREE.TorusGeometry(0.0345, 0.0018, 6, 32), motorDk), motBody); rb.rotation.y = Math.PI / 2; rb.position.set(-0.09 - i * 0.016, 0.062, 0); }
  // motor connector
  bx(K, "motor", motBody, 0.025, 0.016, 0.02, bootMat, -0.15, 0.1, 0.0);
  // copper windings hint at end
  cylX(K, "motor", motBody, 0.02, 0.003, copper, -0.188, 0.062, 0, 24);

  // ── intermediate shaft & universal joints (part "joints") ──
  const jG = K.group("joints"); rootG.add(jG);
  // column direction from top of input shaft
  const topIn = new THREE.Vector3(PX, 0.175, 0).applyAxisAngle(new THREE.Vector3(1, 0, 0), -TILT).add(new THREE.Vector3(PX, 0, 0));
  // simpler: compute in pinAxis local then transform
  pinAxis.updateMatrix();
  const pTop = new THREE.Vector3(0, 0.175, 0).applyMatrix4(pinAxis.matrix);
  const dir1 = new THREE.Vector3(0, 1, 0).applyAxisAngle(new THREE.Vector3(1, 0, 0), -TILT);
  const uj1c = pTop.clone().addScaledVector(dir1, 0.02);
  function ujoint(parent, id, center, axisA, axisB) {
    const g = grp(parent, center.x, center.y, center.z);
    // cross
    const cr = grp(g);
    rod(cr, K, id, [-0.016, 0, 0], [0.016, 0, 0], 0.0035, steel, 10);
    rod(cr, K, id, [0, 0, -0.016], [0, 0, 0.016], 0.0035, steel, 10);
    [[-0.016, 0, 0], [0.016, 0, 0], [0, 0, -0.016], [0, 0, 0.016]].forEach((p) => { const c = own(K, id, new THREE.Mesh(cyl(0.0055, 0.007, 12), steelDk), cr); c.position.set(...p); if (p[0]) c.rotation.z = Math.PI / 2; else c.rotation.x = Math.PI / 2; });
    // yokes
    [axisA, axisB].forEach((ax, k) => {
      const yk = grp(g);
      yk.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), ax.clone().normalize());
      const sgn = k === 0 ? -1 : 1;
      [-1, 1].forEach((s) => {
        const ear = bx(K, id, yk, 0.004, 0.024, 0.012, steelDk, 0, sgn * 0.012, s * 0.019);
        if (k === 1) ear.rotation.y = Math.PI / 2, ear.position.set(s * 0.019, sgn * 0.012, 0);
      });
      const base = own(K, id, new THREE.Mesh(cyl(0.012, 0.006, 20), steelDk), yk); base.position.y = sgn * 0.026;
    });
    return g;
  }
  const uj1 = ujoint(jG, "joints", uj1c, dir1, dir1);
  // intermediate shaft going up more steeply and slightly to +X
  const dir2 = new THREE.Vector3(0.12, 1, -0.25).normalize();
  const uj2c = uj1c.clone().addScaledVector(dir2, 0.17);
  rod(jG, K, "joints", uj1c.clone().addScaledVector(dir2, 0.025).toArray(), uj2c.clone().addScaledVector(dir2, -0.025).toArray(), 0.009, steelDk, 16);
  // splined slip joint sleeve
  const mid = uj1c.clone().addScaledVector(dir2, 0.085);
  const sleeve = rod(jG, K, "joints", mid.clone().addScaledVector(dir2, -0.025).toArray(), mid.clone().addScaledVector(dir2, 0.025).toArray(), 0.0125, aluDk, 16);
  const uj2 = ujoint(jG, "joints", uj2c, dir2, dir2);

  // ── steering column & wheel (part "wheel") ──
  const whG = K.group("wheel"); rootG.add(whG);
  const dir3 = new THREE.Vector3(0.0, 1, -0.55).normalize();
  const colStart = uj2c.clone().addScaledVector(dir3, 0.025);
  const colEnd = colStart.clone().addScaledVector(dir3, 0.2);
  rod(whG, K, "wheel", colStart.toArray(), colEnd.toArray(), 0.009, steel, 16);
  // column shroud / jacket tube
  const j0 = colStart.clone().addScaledVector(dir3, 0.03), j1 = colStart.clone().addScaledVector(dir3, 0.15);
  rod(whG, K, "wheel", j0.toArray(), j1.toArray(), 0.022, aluDk, 28);
  // column mounting bracket to dashboard beam
  const brkC = colStart.clone().addScaledVector(dir3, 0.1);
  bx(K, "wheel", whG, 0.07, 0.008, 0.04, frameMat, brkC.x, brkC.y + 0.03, brkC.z);
  rod(whG, K, "wheel", [brkC.x, brkC.y, brkC.z], [brkC.x, brkC.y + 0.03, brkC.z], 0.006, frameMat);
  bx(K, "wheel", whG, 0.3, 0.02, 0.02, frameMat, brkC.x, brkC.y + 0.045, brkC.z); // dashboard cross beam
  // steering wheel
  const wheelSpin = grp(whG, colEnd.x, colEnd.y, colEnd.z);
  wheelSpin.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir3);
  const rim = own(K, "wheel", new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.012, 14, 64), wheelMat), wheelSpin); rim.rotation.x = Math.PI / 2; rim.position.y = 0.02;
  [Math.PI, Math.PI * 1.0 + 2.2, Math.PI - 2.2].forEach((a, i) => {
    const sp = bx(K, "wheel", wheelSpin, 0.018, 0.006, 0.1, i === 0 ? wheelMat : spokeMat, 0, 0.012, 0);
    const sg = grp(wheelSpin); sg.rotation.y = a;
    sp.parent.remove(sp);
    sg.add(sp); sp.position.set(0, 0.012, 0.05);
  });
  cylY(K, "wheel", wheelSpin, 0.034, 0.03, wheelMat, 0, 0.014, 0, 32);
  cylY(K, "wheel", wheelSpin, 0.02, 0.004, spokeMat, 0, 0.03, 0, 24);

  // ── tie rods & boots (part "tierods") ──
  const trG = K.group("tierods"); rootG.add(trG);
  const knG = K.group("knuckles"); rootG.add(knG);
  const tieInner = [];
  [-1, 1].forEach((s) => {
    const tg = grp(trG);
    // inner tie rod from rack end to outer end
    const x0 = s * 0.33, x1 = s * 0.47;
    const rodM = cylX(K, "tierods", tg, 0.007, Math.abs(x1 - x0), steel, (x0 + x1) / 2, 0, 0.0, 16);
    // inner ball socket housing
    const sock = own(K, "tierods", new THREE.Mesh(new THREE.SphereGeometry(0.015, 20, 14), steelDk), tg); sock.position.set(s * 0.325, 0, 0);
    // accordion boot between housing end and tie rod
    const bootPts = [];
    const b0 = s * 0.3, b1 = s * 0.385;
    const nB = 7;
    for (let i = 0; i <= nB * 2; i++) { const x = b0 + (b1 - b0) * (i / (nB * 2)); const r = i % 2 === 0 ? 0.03 : 0.02; bootPts.push([r, (x - b0) * s]); }
    const bootGeo = lathe(bootPts.map(([r, y]) => [r, y]), 32);
    const boot = own(K, "tierods", new THREE.Mesh(bootGeo, DS(bootMat)), tg);
    boot.rotation.z = s > 0 ? -Math.PI / 2 : Math.PI / 2; boot.position.x = b0;
    // boot clamps
    [b0 + s * 0.004, b1 - s * 0.004].forEach((x, k) => { const c = own(K, "tierods", new THREE.Mesh(new THREE.TorusGeometry(k ? 0.017 : 0.031, 0.002, 6, 28), steelDk), tg); c.rotation.y = Math.PI / 2; c.position.x = x; });
    // outer tie rod end: threaded adjuster + ball joint housing
    cylX(K, "tierods", tg, 0.0095, 0.03, steelDk, s * 0.455, 0, 0, 6);
    const ote = bx(K, "tierods", tg, 0.03, 0.024, 0.03, steelDk, s * 0.485, 0.0, 0.012);
    const stud = cylY(K, "tierods", tg, 0.005, 0.03, steel, s * 0.485, 0.02, 0.03, 12);
    const bootBj = own(K, "tierods", new THREE.Mesh(new THREE.SphereGeometry(0.011, 16, 12), rubberLike()), tg); bootBj.position.set(s * 0.485, 0.008, 0.03);
    tg.userData.s = s;
    tieInner.push(tg);
  });
  function rubberLike() { return bootMat; }

  // ── knuckles (part "knuckles") ──
  const knuckSpin = [];
  [-1, 1].forEach((s) => {
    const kg = grp(knG, s * 0.5, 0.0, 0.0);
    // knuckle body
    bx(K, "knuckles", kg, 0.03, 0.15, 0.05, knuckleMat, s * 0.0, 0.0, 0.0);
    // hub & bearing
    const hub = cylX(K, "knuckles", kg, 0.04, 0.03, steelDk, s * 0.03, 0, 0, 36);
    cylX(K, "knuckles", kg, 0.018, 0.05, steel, s * 0.045, 0, 0, 24);
    for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; cylX(K, "knuckles", kg, 0.0045, 0.03, steel, s * 0.06, Math.cos(a) * 0.03, Math.sin(a) * 0.03, 10); }
    // steering arm going back to tie rod ball joint at (s*0.485, 0.02, 0.03)
    rod(kg, K, "knuckles", [s * -0.0, 0.0, -0.02], [s * -0.015, 0.02, 0.03], 0.009, knuckleMat);
    // strut clamp bosses up, ball joint boss down (connections to suspension)
    bx(K, "knuckles", kg, 0.026, 0.06, 0.03, knuckleMat, 0, 0.1, -0.01);
    bolt(K, "knuckles", kg, boltMat, 0.005, 0.005, s * 0.015, 0.09, -0.01, s > 0 ? "x" : "-x");
    bolt(K, "knuckles", kg, boltMat, 0.005, 0.005, s * 0.015, 0.12, -0.01, s > 0 ? "x" : "-x");
    cylY(K, "knuckles", kg, 0.012, 0.03, knuckleMat, 0, -0.088, 0, 16);
    kg.userData.s = s;
    knuckSpin.push(kg);
  });

  const lb = [
    mkLabel33(K.root, "1 · DRIVER TURNS THE STEERING WHEEL", "#38bdf8", 0.0, 0.74, 0.0, 0.2),
    mkLabel33(K.root, "2 · COLUMN & UNIVERSAL JOINTS CARRY THE TURN", "#a3e635", 0.0, 0.74, 0.0, 0.2),
    mkLabel33(K.root, "3 · TORSION BAR TWISTS: SENSOR READS TORQUE", "#f59e0b", 0.0, 0.74, 0.0, 0.2),
    mkLabel33(K.root, "4 · EPS MOTOR ASSISTS THROUGH WORM GEAR", "#22c55e", 0.0, 0.74, 0.0, 0.2),
    mkLabel33(K.root, "5 · HELICAL PINION SLIDES THE RACK", "#fb923c", 0.0, 0.74, 0.0, 0.2),
    mkLabel33(K.root, "6 · TIE RODS STEER BOTH KNUCKLES", "#a855f7", 0.0, 0.74, 0.0, 0.2),
  ];
  const hud = makeSteerHud();
  const CAMS = [
    [[0.0, 0.42, -0.08], 0.627, [0.3, 0.42, 0.86]],
    [[-0.05, 0.40, -0.06], 0.607, [0.35, 0.4, 0.85]],
    [[PX, 0.30, -0.03], 0.409, [0.45, 0.38, 0.81]],
    [[PX - 0.06, 0.28, 0.0], 0.436, [-0.35, 0.42, 0.84]],
    [[0.0, 0.20, 0.0], 0.627, [0.2, 0.62, 0.76]],
    [[0.0, 0.20, 0.0], 0.693, [0.15, 0.72, 0.68]],
  ];
  return {
    K, deskLift: 0.17, closeup: "pinion", closeDir: [0.6, 0.4, 1.6], steps: STEER_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      wheel: [0, 0.08, -0.06], joints: [0.06, 0.04, -0.04], sensor: [0.04, 0.06, 0.04], pinion: [0, 0.02, 0.08],
      rack: [0, -0.06, 0], tierods: [0, 0, 0.08], knuckles: [0, 0, 0.12], motor: [-0.1, 0.02, 0.02],
    },
    animate(t) {
      const p = ((t % STEER_T) + STEER_T) % STEER_T, S = steerState(p), ph = S.ph;
      wheelSpin.rotation.y = -S.wheel;
      inputSpin.rotation.y = -S.wheel;
      pinionSpin.rotation.y = -(S.wheel - S.twist);
      rackBar.position.x = S.rack * 0.045;
      tieInner.forEach((tg) => { tg.position.x = S.rack * 0.045; tg.rotation.y = -S.road * 0.25 * tg.userData.s; });
      knuckSpin.forEach((kg) => { kg.rotation.y = -S.road * (kg.userData.s < 0 ? 1.1 : 0.9); });
      wormSpin.rotation.x = -S.wheel * 6;
      fadeLb33(lb, ph); fitLabels33(lb, ph);
      hud.draw(p);
    },
  };
}

// ═════════════════════════════════════════════════════════════════════════
// 🚲 #124 麥花臣獨立懸吊與油壓避震器 MacPherson Strut Suspension & Hydraulic Damper
// chassis strut tower with upper strut mount, rubber isolator & bearing plate, progressive helical coil spring
// between upper & lower spring perches, cutaway twin-tube hydraulic damper (outer reservoir tube, inner pressure
// tube, chrome piston rod, valved damping piston, compression & rebound oil chambers, base valve, rubber bump
// stop & dust boot), steering knuckle clamped to the strut, hub & lug bolts, lower A-arm control arm with rubber
// bushings and lower ball joint, anti-roll (sway) bar with end link, subframe rail. Wheel moves up/down.
// Strut axis ≈ Y.
// ═════════════════════════════════════════════════════════════════════════
export function buildMacphersonStrut() {
  const K = new Kit();
  const rootG = grp(K.root, 0.02, -0.2, 0);
  const towerMat = P(0x6b7280, { metalness: 0.6, roughness: 0.55 });
  const mountMat = P(0x9aa3ad, { metalness: 0.8, roughness: 0.4 });
  const rubber = P(0x171a1f, { roughness: 0.85 });
  const springMat = P(0x1d4ed8, { metalness: 0.6, roughness: 0.35, clearcoat: 0.4 });
  const perchMat = P(0x4b5563, { metalness: 0.8, roughness: 0.45 });
  const tubeMat = P(0x2f3640, { metalness: 0.7, roughness: 0.4 });
  const innerTube = P(0x8b939d, { metalness: 1, roughness: 0.3 });
  const chrome = P(0xeef1f5, { metalness: 1, roughness: 0.08 });
  const oilReb = P(0xf59e0b, { roughness: 0.2, transparent: true, opacity: 0.55, depthWrite: false });
  const oilComp = P(0xd97706, { roughness: 0.2, transparent: true, opacity: 0.45, depthWrite: false });
  const pistonMat = P(0xb08d57, { metalness: 1, roughness: 0.35 });
  const knuckleMat = P(0x4b5563, { metalness: 0.7, roughness: 0.55 });
  const armMat = P(0x525b66, { metalness: 0.7, roughness: 0.5 });
  const steel = P(0xc9ced6, { metalness: 1, roughness: 0.25 });
  const boltMat = P(0x3f4650, { metalness: 1, roughness: 0.4 });
  const swayMat = P(0x374151, { metalness: 0.6, roughness: 0.45 });
  const hubMat = P(0x9aa3ad, { metalness: 1, roughness: 0.3 });
  const bumpMat = P(0xd6c28a, { roughness: 0.8 });
  const HALF = Math.PI;

  // ── chassis tower & subframe (part "chassis") ──
  const chG = K.group("chassis"); rootG.add(chG);
  // strut tower: formed sheet dome, open toward +Z (cutaway front)
  {
    const dome = own(K, "chassis", new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.125, 0.1, 48, 1, true, HALF / 2, HALF * 1.0), DS(towerMat)), chG);
    dome.position.set(0, 0.5, 0);
    const top = own(K, "chassis", new THREE.Mesh(new THREE.RingGeometry(0.045, 0.1, 48, 1, HALF / 2, HALF), DS(towerMat)), chG);
    top.rotation.x = -Math.PI / 2; top.position.set(0, 0.55, 0);
  }
  // inner wheel-arch panel behind tower
  bx(K, "chassis", chG, 0.3, 0.36, 0.012, towerMat, -0.02, 0.36, -0.125);
  // tower reinforcement ribs
  [-1, 1].forEach((s) => bx(K, "chassis", chG, 0.012, 0.1, 0.1, towerMat, s * 0.112, 0.5, -0.05));
  // subframe rail at bottom, carrying the A-arm pivots
  bx(K, "chassis", chG, 0.46, 0.035, 0.06, towerMat, -0.08, 0.0, -0.06);
  bx(K, "chassis", chG, 0.05, 0.3, 0.05, towerMat, -0.29, 0.16, -0.1);
  rod(chG, K, "chassis", [-0.29, 0.3, -0.1], [-0.12, 0.5, -0.12], 0.018, towerMat, 12);

  // ── upper strut mount & bearing (part "mount") ──
  const mtG = K.group("mount"); rootG.add(mtG);
  cylY(K, "mount", mtG, 0.062, 0.012, mountMat, 0, 0.556, 0, 40);
  const iso = own(K, "mount", new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.012, 12, 40), rubber), mtG); iso.rotation.x = Math.PI / 2; iso.position.y = 0.545;
  cylY(K, "mount", mtG, 0.046, 0.01, mountMat, 0, 0.534, 0, 40); // bearing plate
  bearingX(K, "mount", mtG, 0.018, 0.04, 0.008, 0, 0.525, 0, mountMat, steel);
  mtG.children[mtG.children.length - 1].rotation.x = Math.PI / 2;
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5; bolt(K, "mount", mtG, boltMat, 0.005, 0.008, Math.cos(a) * 0.052, 0.562, Math.sin(a) * 0.052); }
  cylY(K, "mount", mtG, 0.012, 0.012, boltMat, 0, 0.568, 0, 6); // rod top nut

  // moving assembly (wheel side) — vertical travel
  const TRAVEL = 0.045;

  // ── coil spring & perches (part "spring") ──
  const spG = K.group("spring"); rootG.add(spG);
  const SPR_TOP = 0.515;
  const lowerPerchY0 = 0.25;
  // upper spring perch / seat under bearing plate, with rubber isolator
  cylY(K, "spring", spG, 0.075, 0.008, perchMat, 0, SPR_TOP + 0.004, 0, 48);
  const upIso = own(K, "spring", new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.006, 10, 48), rubber), spG); upIso.rotation.x = Math.PI / 2; upIso.position.y = SPR_TOP - 0.004;
  const springMove = grp(spG);
  // lower perch attached to strut tube
  const lowerPerch = grp(springMove);
  const lp = own(K, "spring", new THREE.Mesh(lathe([[0.03, 0], [0.078, 0], [0.08, 0.006], [0.074, 0.012], [0.03, 0.012]], 48), perchMat), lowerPerch);
  lowerPerch.position.y = lowerPerchY0;
  const springMesh = own(K, "spring", new THREE.Mesh(new THREE.BufferGeometry(), springMat), spG);
  let springLen = -1;
  function progressiveSpring(len) {
    // progressive: coil pitch smaller (softer) near the top, larger toward the bottom; radius slightly barrel-shaped
    const turns = 6.2, N = Math.ceil(turns * 28), pts = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const a = t * turns * TAU;
      const tt = t * t * (3 - 2 * t) * 0.35 + t * 0.65; // progressive spacing
      const r = 0.056 + 0.008 * Math.sin(Math.PI * t) - 0.006 * t;
      pts.push(new THREE.Vector3(Math.cos(a) * r, tt * len, Math.sin(a) * r));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), N, 0.0075, 8, false);
  }

  // ── damper body (part "damper") cutaway twin tube ──
  const dmG = K.group("damper"); rootG.add(dmG);
  const dampMove = grp(dmG); // moves with wheel
  const OR = 0.027, IR = 0.019;
  // outer tube: half shell (back half kept) so inside is visible
  const outer = own(K, "damper", new THREE.Mesh(new THREE.CylinderGeometry(OR, OR, 0.27, 40, 1, true, HALF / 2, HALF), DS(tubeMat)), dampMove);
  outer.position.y = 0.2;
  const outerBot = own(K, "damper", new THREE.Mesh(new THREE.SphereGeometry(OR, 32, 12, 0, TAU, Math.PI / 2, Math.PI / 2), DS(tubeMat)), dampMove);
  outerBot.position.y = 0.066;
  // inner pressure tube half
  const inner = own(K, "damper", new THREE.Mesh(new THREE.CylinderGeometry(IR, IR, 0.25, 36, 1, true, HALF / 2, HALF), DS(innerTube)), dampMove);
  inner.position.y = 0.2;
  // oil in chambers
  const oilA = own(K, "damper", new THREE.Mesh(new THREE.CylinderGeometry(IR - 0.001, IR - 0.001, 0.24, 36, 1, false, HALF / 2, HALF), DS(oilReb)), dampMove);
  oilA.position.y = 0.2;
  const oilR = own(K, "damper", new THREE.Mesh(new THREE.CylinderGeometry(OR - 0.0015, OR - 0.0015, 0.16, 36, 1, false, HALF / 2, HALF), DS(oilComp)), dampMove);
  oilR.position.y = 0.15;
  // base (compression) valve at bottom of pressure tube
  cylY(K, "damper", dampMove, IR, 0.008, pistonMat, 0, 0.075, 0, 32);
  // rod guide & seal at top
  cylY(K, "damper", dampMove, OR + 0.002, 0.012, tubeMat, 0, 0.338, 0, 36);
  // spring seat bracket welded to outer tube + knuckle clamp bracket at bottom
  bx(K, "damper", dampMove, 0.05, 0.16, 0.03, tubeMat, 0.0, 0.1, -0.03);
  // steering arm bracket on strut
  bx(K, "damper", dampMove, 0.018, 0.02, 0.06, tubeMat, 0.03, 0.2, 0.0);

  // ── piston rod, piston, bump stop (part "piston") ──
  const psG = K.group("piston"); rootG.add(psG);
  // rod is fixed to the upper mount; piston at its lower end. Damper body moves relative to rod.
  cylY(K, "piston", psG, 0.0075, 0.25, chrome, 0, 0.39, 0, 20);
  const pistonHead = grp(psG); pistonHead.position.y = 0.265;
  cylY(K, "piston", pistonHead, IR - 0.0015, 0.012, pistonMat, 0, 0, 0, 32);
  // valve shims
  cylY(K, "piston", pistonHead, 0.012, 0.002, steel, 0, 0.0075, 0, 24);
  cylY(K, "piston", pistonHead, 0.012, 0.002, steel, 0, -0.0075, 0, 24);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; cylY(K, "piston", pistonHead, 0.0018, 0.013, tubeMat, Math.cos(a) * 0.011, 0, Math.sin(a) * 0.011, 8); }
  // bump stop on rod under the mount + dust boot
  const bump = own(K, "piston", new THREE.Mesh(lathe([[0.008, 0], [0.017, 0], [0.019, 0.01], [0.016, 0.03], [0.018, 0.045], [0.008, 0.045]], 28), bumpMat), psG);
  bump.position.y = 0.47;
  const bootPts = [];
  for (let i = 0; i <= 12; i++) { const y = i / 12 * 0.1; bootPts.push([i % 2 ? 0.024 : 0.031, y]); }
  const dboot = own(K, "piston", new THREE.Mesh(lathe(bootPts, 32), DS(rubber)), psG); dboot.position.y = 0.35;

  // ── knuckle & hub (part "knuckle") ──
  const knG = K.group("knuckle"); rootG.add(knG);
  const knMove = grp(knG);
  // clamp collar around strut bottom
  const collar = own(K, "knuckle", new THREE.Mesh(new THREE.CylinderGeometry(OR + 0.009, OR + 0.009, 0.1, 32, 1, true, HALF * 0.2, HALF * 1.6), DS(knuckleMat)), knMove);
  collar.position.y = 0.09;
  [-1, 1].forEach((s) => { bx(K, "knuckle", knMove, 0.012, 0.09, 0.02, knuckleMat, s * 0.036, 0.09, 0.02); });
  bolt(K, "knuckle", knMove, boltMat, 0.005, 0.03, 0.0, 0.065, 0.04, "z");
  bolt(K, "knuckle", knMove, boltMat, 0.005, 0.03, 0.0, 0.115, 0.04, "z");
  // knuckle body outboard
  bx(K, "knuckle", knMove, 0.04, 0.14, 0.05, knuckleMat, 0.06, 0.06, 0);
  // hub & bearing, lug bolts
  cylX(K, "knuckle", knMove, 0.042, 0.025, hubMat, 0.09, 0.05, 0, 40);
  cylX(K, "knuckle", knMove, 0.05, 0.012, hubMat, 0.105, 0.05, 0, 40);
  cylX(K, "knuckle", knMove, 0.026, 0.02, hubMat, 0.118, 0.05, 0, 32);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + 0.3; cylX(K, "knuckle", knMove, 0.005, 0.03, steel, 0.12, 0.05 + Math.cos(a) * 0.037, Math.sin(a) * 0.037, 10); }
  // steering arm to the rear
  rod(knMove, K, "knuckle", [0.05, 0.05, -0.02], [0.03, 0.05, -0.1], 0.009, knuckleMat);
  const tieEnd = own(K, "knuckle", new THREE.Mesh(new THREE.SphereGeometry(0.012, 16, 12), steel), knMove); tieEnd.position.set(0.03, 0.05, -0.1);
  // lower ball joint boss
  bx(K, "knuckle", knMove, 0.05, 0.02, 0.04, knuckleMat, 0.03, -0.012, 0);

  // ── lower A-arm (part "arm") ──
  const armG = K.group("arm"); rootG.add(armG);
  const armPivot = grp(armG, -0.2, 0.03, -0.06);
  const armSwing = grp(armPivot);
  // A shape: two legs from pivots to ball joint
  const bjLocal = new THREE.Vector3(0.22, -0.03, 0.06); // ball joint relative to pivot (approx)
  rod(armSwing, K, "arm", [0, 0, -0.07], [0.22, -0.03, 0.06], 0.011, armMat, 12);
  rod(armSwing, K, "arm", [0, 0, 0.08], [0.22, -0.03, 0.06], 0.011, armMat, 12);
  bx(K, "arm", armSwing, 0.08, 0.008, 0.08, armMat, 0.12, -0.018, 0.0);
  // bushings at pivots on subframe brackets
  [[-0.07], [0.08]].forEach(([z]) => {
    const b = cylZ(K, "arm", armPivot, 0.018, 0.036, rubber, 0, 0, z, 24);
    cylZ(K, "arm", armPivot, 0.007, 0.05, steel, 0, 0, z, 12);
    [-1, 1].forEach((s) => bx(K, "chassis", chG, 0.03, 0.045, 0.006, towerMat, -0.2, 0.03, -0.06 + z + s * 0.024));
  });
  // lower ball joint
  const bj = grp(armSwing, 0.22, -0.03, 0.06);
  const bjh = own(K, "arm", new THREE.Mesh(new THREE.SphereGeometry(0.017, 20, 14), armMat), bj);
  cylY(K, "arm", bj, 0.006, 0.03, steel, 0, 0.018, 0, 12);
  const bjBoot = own(K, "arm", new THREE.Mesh(new THREE.SphereGeometry(0.013, 16, 10), rubber), bj); bjBoot.position.y = 0.012; bjBoot.scale.y = 0.7;

  // ── sway bar & end link (part "sway") ──
  const swG = K.group("sway"); rootG.add(swG);
  const sway = own(K, "sway", new THREE.Mesh(tube([[-0.26, 0.06, -0.16], [-0.1, 0.055, -0.17], [0.1, 0.055, -0.17], [0.2, 0.06, -0.12], [0.2, 0.065, -0.05]], 0.009), swayMat), swG);
  // bushing clamps to subframe
  [-0.1, 0.1].forEach((x) => { const c = own(K, "sway", new THREE.Mesh(new THREE.TorusGeometry(0.013, 0.005, 8, 24), rubber), swG); c.position.set(x, 0.055, -0.17); const br = bx(K, "sway", swG, 0.03, 0.03, 0.012, towerMat, x, 0.04, -0.185); });
  rod(swG, K, "sway", [-0.26, 0.06, -0.16], [-0.3, 0.02, -0.1], 0.009, swayMat);
  // end link from sway bar end to strut bracket
  const link = grp(swG);
  const linkRod = rod(link, K, "sway", [0.2, 0.07, -0.05], [0.045, 0.2, 0.0], 0.005, steel, 10);
  [[0.2, 0.07, -0.05], [0.045, 0.2, 0.0]].forEach((p) => { const b = own(K, "sway", new THREE.Mesh(new THREE.SphereGeometry(0.01, 14, 10), rubber), link); b.position.set(...p); });

  // ── oil flow through piston valves ──
  const flowState = { ph: 0 };
  K.flow({ pts: [[0.0, 0.29, 0.004], [0.008, 0.27, 0.006], [0.0, 0.245, 0.004], [-0.008, 0.27, 0.006], [0.0, 0.29, 0.004]], c0: 0xfbbf24, n: 10, speed: 0.08, size: 0.004, parent: psG, active: () => (flowState.ph === 1 || flowState.ph === 2 || flowState.ph === 3 ? 1 : 0) });
  K.flow({ pts: [[0.0, 0.245, 0.004], [0.008, 0.265, 0.006], [0.0, 0.29, 0.004], [-0.008, 0.265, 0.006], [0.0, 0.245, 0.004]], c0: 0x38bdf8, n: 10, speed: 0.08, size: 0.004, parent: psG, active: () => (flowState.ph === 4 ? 1 : 0) });

  const lb = [
    mkLabel33(K.root, "1 · SMOOTH ROAD: STRUT AT RIDE HEIGHT", "#38bdf8", 0.0, 0.92, 0.0, 0.2),
    mkLabel33(K.root, "2 · BUMP: WHEEL RISES, SPRING COMPRESSES", "#a3e635", 0.0, 0.92, 0.0, 0.2),
    mkLabel33(K.root, "3 · DAMPER PISTON FORCES OIL THROUGH VALVES", "#fb923c", 0.0, 0.92, 0.0, 0.2),
    mkLabel33(K.root, "4 · FULL BUMP: RUBBER BUMP STOP ENGAGES", "#f43f5e", 0.0, 0.92, 0.0, 0.2),
    mkLabel33(K.root, "5 · REBOUND: SPRING PUSHES WHEEL DOWN", "#fbbf24", 0.0, 0.92, 0.0, 0.2),
    mkLabel33(K.root, "6 · CORNERING: SWAY BAR & A-ARM LOCATE WHEEL", "#a855f7", 0.0, 0.92, 0.0, 0.2),
  ];
  const hud = makeStrutHud();
  const CAMS = [
    [[0.0, 0.12, 0.0], 0.589, [0.5, 0.22, 0.84]],
    [[0.0, 0.14, 0.0], 0.562, [0.5, 0.22, 0.84]],
    [[0.0, 0.10, 0.0], 0.479, [0.3, 0.15, 0.94]],
    [[0.0, 0.16, 0.0], 0.533, [0.45, 0.2, 0.87]],
    [[0.0, 0.12, 0.0], 0.575, [0.5, 0.2, 0.84]],
    [[-0.04, 0.10, -0.04], 0.589, [0.35, 0.4, 0.85]],
  ];
  return {
    K, deskLift: 0.06, closeup: "damper", closeDir: [0.2, 0.2, 2.0], steps: STRUT_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      chassis: [-0.08, 0, -0.06], mount: [0, 0.1, 0], spring: [0.1, 0.04, 0.04], damper: [0, -0.04, 0],
      piston: [0, 0.12, 0], knuckle: [0.1, -0.02, 0.02], arm: [0, -0.08, 0.04], sway: [-0.04, -0.04, -0.08],
    },
    animate(t) {
      const p = ((t % STRUT_T) + STRUT_T) % STRUT_T, S = strutState(p), ph = S.ph;
      flowState.ph = ph;
      const dy = S.travel * TRAVEL;
      dampMove.position.y = dy; knMove.position.y = dy; springMove.position.y = dy;
      // A-arm swings about its pivot: ball joint follows knuckle
      const ang = Math.atan2(dy, 0.22);
      armSwing.rotation.z = ang;
      // spring length between upper seat and lower perch
      const len = (SPR_TOP - 0.008) - (lowerPerchY0 + 0.012 + dy);
      if (Math.abs(len - springLen) > 0.0004) { springLen = len; springMesh.geometry.dispose(); springMesh.geometry = progressiveSpring(len); }
      springMesh.position.y = lowerPerchY0 + 0.012 + dy;
      // bump stop compresses at full bump
      bump.scale.y = S.bump ? 0.8 : 1;
      link.position.y = dy * 0.5;
      fadeLb33(lb, ph); fitLabels33(lb, ph);
      hud.draw(p);
    },
  };
}
