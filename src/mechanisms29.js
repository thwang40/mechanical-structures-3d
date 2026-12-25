import * as THREE from "three";
import { Kit, cyl, box, rbox, tube, lathe, helix, gear, extrude, sm, TAU } from "./mechanisms.js";
import {
  ROBOT_T, ROBOT_STEPS, robotState, BALLSCREW_T, BALLSCREW_STEPS, ballScrewState, PLANETARY_T, PLANETARY_STEPS, planetaryState,
  makeSixAxisHud, makeBallScrewHud, makePlanetaryHud,
} from "./medviz.js";

// step label pill: canvas sized to the text so nothing is ever clipped at the pill edges
function mkLabel29(parent, text, color, x, y, z, w = 0.22) {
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
  parent.add(s); return s;
}
const fadeLb29 = (arr, ph) => arr.forEach((l, i) => {
  if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18;
  else l.material.opacity = 0;
});
function glowMat(c, o = 0.45) {
  return new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
}
function glow(parent, geo, c, o) {
  const m = new THREE.Mesh(geo, glowMat(c, o));
  m.renderOrder = 30; m.raycast = () => {}; parent.add(m); return m;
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
function placeRod(m, a, b) {
  const A = V3(a), B = V3(b), d = new THREE.Vector3().subVectors(B, A);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.scale.y = Math.max(0.001, d.length());
}
function shapeOf(pts) { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; }
const lerp = (a, b, t) => a + (b - a) * t;
const c01 = (x) => Math.max(0, Math.min(1, x));
const P = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, ...o });
// partial cylinder shell (cutaway) — axis Y
const shell = (r, h, t0, tl, seg = 48, r2 = r) => new THREE.CylinderGeometry(r2, r, h, seg, 1, true, t0, tl);
// hex bolt with washer, axis Y
function hexBolt(K, id, parent, mat, r = 0.006, h = 0.006) {
  const g = new THREE.Group();
  const hd = own(K, id, new THREE.Mesh(cyl(r, h, 6), mat), g); hd.position.y = h / 2;
  const ws = own(K, id, new THREE.Mesh(cyl(r * 1.6, h * 0.3, 16), mat), g);
  g.add(hd); g.add(ws); parent.add(g); return g;
}
function boltCircle(K, id, parent, mat, R, n, y, r = 0.005, phase = 0) {
  const out = [];
  for (let i = 0; i < n; i++) { const a = phase + (i / n) * TAU; const b = hexBolt(K, id, parent, mat, r); b.position.set(Math.cos(a) * R, y, Math.sin(a) * R); out.push(b); }
  return out;
}
// servo motor: body along +Y from 0, cooling fins, encoder cap at the back (-Y end)
function servoMotor(K, id, parent, bodyMat, finMat, r = 0.03, len = 0.07) {
  const g = new THREE.Group();
  const body = own(K, id, new THREE.Mesh(box(r * 1.8, len, r * 1.8), bodyMat), g); body.position.y = len / 2; g.add(body);
  for (let i = 0; i < 4; i++) { const f = own(K, id, new THREE.Mesh(box(r * 2.0, 0.003, r * 2.0), finMat), g); f.position.y = len * (0.2 + i * 0.18); g.add(f); }
  const cap = own(K, id, new THREE.Mesh(cyl(r * 0.8, len * 0.22, 20), finMat), g); cap.position.y = -len * 0.11; g.add(cap);
  const flange = own(K, id, new THREE.Mesh(box(r * 2.2, 0.008, r * 2.2), finMat), g); flange.position.y = len + 0.004; g.add(flange);
  const conn = own(K, id, new THREE.Mesh(cyl(r * 0.28, 0.014, 10), finMat), g); conn.rotation.x = Math.PI / 2; conn.position.set(0, len * 0.12, -r * 0.95); g.add(conn);
  parent.add(g); return g;
}

// ═══════════════════════════════════════════════════════════════════════════════
// #110 六軸工業機械手臂 6-Axis Industrial Articulated Robot Arm
// bolted cast-iron floor pedestal with J1 slewing ring & RV cycloidal reducer cutaway, cast lower arm (J2)
// with gas counterbalance cylinder and corrugated dress-pack, elbow (J3) with harmonic-drive cutaway,
// tapered forearm (J4) with rear J4/J5/J6 servos, spherical wrist (J5/J6) with bevel-gear cutaway,
// parallel pneumatic 2-finger gripper, worktable with two fixture stations.
// ═══════════════════════════════════════════════════════════════════════════════
export function buildSixAxisRobot() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0, 0, 0); K.root.add(rootG);

  const orange = P(0xf26a1b, { metalness: 0.25, roughness: 0.42, clearcoat: 0.35 });
  const orangeDk = P(0xd4550f, { metalness: 0.25, roughness: 0.45 });
  const castIron = P(0x3f4652, { metalness: 0.5, roughness: 0.62 });
  const castLt = P(0x565e6b, { metalness: 0.5, roughness: 0.55 });
  const steel = P(0xc9ced6, { metalness: 1, roughness: 0.24 });
  const steelDk = P(0x8b93a1, { metalness: 1, roughness: 0.35 });
  const chrome = P(0xe5e7eb, { metalness: 1, roughness: 0.08 });
  const black = P(0x1b1e24, { metalness: 0.3, roughness: 0.5 });
  const servoBlk = P(0x23272f, { metalness: 0.4, roughness: 0.45 });
  const hoseMat = P(0x2b2f36, { roughness: 0.7 });
  const alu = P(0xd6dbe2, { metalness: 0.9, roughness: 0.3 });
  const tableMat = P(0x4b5563, { metalness: 0.55, roughness: 0.5 });
  const brass = K.mat("j1", "brass");
  const wpMat = P(0xd4af37, { metalness: 1, roughness: 0.28 });
  const glassCut = P(0xdbeafe, { transparent: true, opacity: 0.22, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide });

  const FLOOR = -0.36;

  // ── 1. pedestal: bolted cast-iron floor pedestal ──
  const pdG = K.group("pedestal"); rootG.add(pdG);
  const foot = own(K, "pedestal", new THREE.Mesh(rbox(0.24, 0.022, 0.24, 0.006), castIron), pdG); foot.position.set(0, FLOOR + 0.011, 0);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    const b = hexBolt(K, "pedestal", pdG, steelDk, 0.009, 0.008); b.position.set(sx * 0.095, FLOOR + 0.022, sz * 0.095);
    const lv = own(K, "pedestal", new THREE.Mesh(cyl(0.018, 0.012, 16), castLt), pdG); lv.position.set(sx * 0.1, FLOOR - 0.006, sz * 0.1);
  });
  // pedestal column as a cutaway shell: front quadrant (+Z, facing the camera) removed so the J1 servo and RV reducer are visible
  const PED_T0 = Math.PI * 0.28, PED_TL = Math.PI * 1.44; // gap centred on +Z (theta 0)
  const column = own(K, "pedestal", new THREE.Mesh(new THREE.CylinderGeometry(0.084, 0.096, 0.15, 56, 1, true, PED_T0, PED_TL), P(0x3f4652, { metalness: 0.5, roughness: 0.62, side: THREE.DoubleSide })), pdG); column.position.y = FLOOR + 0.022 + 0.075;
  const pedFloor = own(K, "pedestal", new THREE.Mesh(cyl(0.096, 0.012, 48), castIron), pdG); pedFloor.position.y = FLOOR + 0.028;
  const pedTop = own(K, "pedestal", new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.084, 0.016, 56, 1, true, PED_T0, PED_TL), castLt), pdG); pedTop.position.y = FLOOR + 0.022 + 0.142;
  // machined cut faces on both edges of the opening
  [PED_T0, PED_T0 + PED_TL].forEach((th) => { const cf = own(K, "pedestal", new THREE.Mesh(box(0.012, 0.15, 0.004), steelDk), pdG); const rr = 0.09; cf.position.set(Math.sin(th) * rr, FLOOR + 0.097, Math.cos(th) * rr); cf.rotation.y = th; });
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3; const rib = own(K, "pedestal", new THREE.Mesh(box(0.012, 0.1, 0.03), castLt), pdG); if (Math.sin(a) > 0.55) continue; rib.position.set(Math.cos(a) * 0.09, FLOOR + 0.08, Math.sin(a) * 0.09); rib.rotation.y = -a; }
  // cable connector box on the pedestal side
  const cbox = own(K, "pedestal", new THREE.Mesh(box(0.05, 0.04, 0.03), black), pdG); cbox.position.set(-0.07, FLOOR + 0.07, -0.07); cbox.rotation.y = Math.PI / 4;
  // floor plate under the cell
  const floor = own(K, "pedestal", new THREE.Mesh(box(0.95, 0.008, 0.62), P(0x6b7280, { metalness: 0.3, roughness: 0.8 })), pdG); floor.position.set(0.16, FLOOR - 0.016, 0);

  // ── 2. J1: slewing ring + RV cycloidal reducer cutaway + vertical servo ──
  const j1G = K.group("j1"); rootG.add(j1G);
  const J1Y = FLOOR + 0.172; // top of pedestal
  // fixed outer ring of the slewing bearing with bolt circle
  const outerRing = own(K, "j1", new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.026, 56, 1, true), steelDk), j1G); outerRing.position.y = J1Y + 0.013;
  const outerRingTop = own(K, "j1", new THREE.Mesh(new THREE.RingGeometry(0.08, 0.092, 56), steelDk), j1G); outerRingTop.rotation.x = -Math.PI / 2; outerRingTop.position.y = J1Y + 0.026;
  boltCircle(K, "j1", j1G, steel, 0.086, 12, J1Y + 0.026, 0.004);
  // RV reducer housing cutaway (front-right quadrant removed): fixed pin housing
  const rvH = 0.05, rvY = J1Y - 0.0;
  const rvShell = own(K, "j1", new THREE.Mesh(shell(0.07, rvH, Math.PI * 0.15, Math.PI * 1.45, 48), castLt), j1G); rvShell.position.y = J1Y - rvH / 2 + 0.0;
  // ring pins of the RV housing
  const pinRing = new THREE.Group(); pinRing.position.y = J1Y - rvH / 2; j1G.add(pinRing);
  for (let i = 0; i < 30; i++) { const a = (i / 30) * TAU; if (a > Math.PI * 0.15 && a < Math.PI * 1.6) continue; const pn = own(K, "j1", new THREE.Mesh(cyl(0.0035, rvH * 0.9, 8), steel), pinRing); pn.position.set(Math.cos(a) * 0.064, 0, Math.sin(a) * 0.064); }
  // two cycloidal discs (lobed), driven by eccentric crank
  const cycShape = (lobes, R, amp) => { const s = new THREE.Shape(); const n = 240; for (let i = 0; i <= n; i++) { const a = (i / n) * TAU; const rr = R + amp * Math.cos(lobes * a); const x = rr * Math.cos(a), y = rr * Math.sin(a); i ? s.lineTo(x, y) : s.moveTo(x, y); } const h = new THREE.Path(); h.absarc(0, 0, 0.018, 0, TAU, true); s.holes.push(h); for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; const hh = new THREE.Path(); hh.absarc(Math.cos(a) * 0.034, Math.sin(a) * 0.034, 0.0075, 0, TAU, true); s.holes.push(hh); } return s; };
  const cyc1 = own(K, "j1", new THREE.Mesh(extrude(cycShape(29, 0.056, 0.0035), 0.012), brass), j1G); cyc1.rotation.x = -Math.PI / 2; cyc1.position.y = J1Y - rvH * 0.68;
  const cyc2 = own(K, "j1", new THREE.Mesh(extrude(cycShape(29, 0.056, 0.0035), 0.012), brass), j1G); cyc2.rotation.x = -Math.PI / 2; cyc2.position.y = J1Y - rvH * 0.3;
  const crank = own(K, "j1", new THREE.Mesh(cyl(0.012, rvH, 20), steel), j1G); crank.position.y = J1Y - rvH / 2;
  const ecc1 = own(K, "j1", new THREE.Mesh(cyl(0.018, 0.012, 24), steelDk), j1G); ecc1.position.set(0.003, J1Y - rvH * 0.68 + 0.006, 0);
  // vertical servo motor under the reducer, inside the pedestal (visible through a pedestal window)
  const j1Motor = servoMotor(K, "j1", j1G, servoBlk, black, 0.032, 0.075); j1Motor.rotation.x = Math.PI; j1Motor.position.set(0, J1Y - rvH - 0.004, 0);
  // pedestal inspection window frame

  // rotating waist (J1 output) — everything above turns with it
  const yaw = new THREE.Group(); yaw.position.y = J1Y + 0.026; rootG.add(yaw);
  const waistBase = own(K, "j1", new THREE.Mesh(cyl(0.08, 0.03, 48), orange), yaw); waistBase.position.y = 0.015;
  boltCircle(K, "j1", yaw, steelDk, 0.07, 10, 0.03, 0.004);
  const waistBody = own(K, "j1", new THREE.Mesh(lathe([[0, 0], [0.078, 0], [0.08, 0.03], [0.072, 0.075], [0.06, 0.1], [0, 0.1]], 48), orange), yaw); waistBody.position.y = 0.03;
  // shoulder yoke: two cast cheeks holding the J2 axis
  const SH_Y = 0.15; // shoulder axis height in yaw frame
  [-1, 1].forEach((s) => {
    const cheek = own(K, "lowerArm", new THREE.Mesh(rbox(0.1, 0.11, 0.022, 0.008), orange), yaw); cheek.position.set(0.0, SH_Y - 0.01, s * 0.062);
    const boss = own(K, "lowerArm", new THREE.Mesh(cyl(0.04, 0.012, 32), orangeDk), yaw); boss.rotation.x = Math.PI / 2; boss.position.set(0, SH_Y, s * 0.078);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; const b = hexBolt(K, "lowerArm", yaw, steelDk, 0.0035, 0.003); b.rotation.x = s * Math.PI / 2; b.position.set(Math.cos(a) * 0.032, SH_Y + Math.sin(a) * 0.032, s * 0.084); }
  });
  // J2 servo motor on the -Z side of the shoulder, with RV reducer
  const j2Motor = servoMotor(K, "lowerArm", yaw, servoBlk, black, 0.028, 0.06); j2Motor.rotation.x = -Math.PI / 2; j2Motor.position.set(-0.0, SH_Y, -0.085);
  const j2Rv = own(K, "lowerArm", new THREE.Mesh(cyl(0.042, 0.022, 36), steelDk), yaw); j2Rv.rotation.x = Math.PI / 2; j2Rv.position.set(0, SH_Y, -0.1 - 0.0);
  // rear counterbalance: gas-spring cylinder from the waist back to the lower arm
  const cbMount = own(K, "lowerArm", new THREE.Mesh(box(0.03, 0.03, 0.05), orangeDk), yaw); cbMount.position.set(-0.075, 0.07, 0);
  const cbBody = own(K, "lowerArm", new THREE.Mesh(cyl(0.017, 1, 20), black), yaw);
  const cbRod = own(K, "lowerArm", new THREE.Mesh(cyl(0.006, 1, 12), chrome), yaw);

  // ── 3. lower arm (J2) ──
  const L2 = 0.25;
  const sh = new THREE.Group(); sh.position.set(0, SH_Y, 0); yaw.add(sh);
  const shoulderHub = own(K, "lowerArm", new THREE.Mesh(cyl(0.046, 0.1, 36), orange), sh); shoulderHub.rotation.x = Math.PI / 2;
  // cast arm: tapered rounded column from shoulder to elbow
  const armShape = shapeOf([[-0.046, 0.0], [0.046, 0.0], [0.04, 0.08], [0.034, 0.18], [0.036, L2], [-0.036, L2], [-0.034, 0.18], [-0.04, 0.08]]);
  const armCast = own(K, "lowerArm", new THREE.Mesh(extrude(armShape, 0.07, 0.006), orange), sh); armCast.position.z = 0.0;
  // cast ribs / recessed panel on the arm sides
  [-1, 1].forEach((s) => { const panel = own(K, "lowerArm", new THREE.Mesh(rbox(0.05, 0.15, 0.004, 0.003), orangeDk), sh); panel.position.set(0, L2 * 0.5, s * 0.036); });
  // rear lug for the counterbalance rod
  const cbLug = own(K, "lowerArm", new THREE.Mesh(box(0.03, 0.026, 0.03), orangeDk), sh); cbLug.position.set(-0.05, 0.035, 0);
  // corrugated cable dress-pack hose running up the back of the arm
  const hoseCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.06, -0.02, 0.05), new THREE.Vector3(-0.075, 0.08, 0.058), new THREE.Vector3(-0.065, 0.18, 0.058), new THREE.Vector3(-0.05, L2 + 0.02, 0.05)]);
  const hose = own(K, "lowerArm", new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 40, 0.011, 10, false), hoseMat), sh);
  for (let i = 0; i <= 22; i++) { const u = i / 22; const pt = hoseCurve.getPointAt(u), tg = hoseCurve.getTangentAt(u); const rg = own(K, "lowerArm", new THREE.Mesh(new THREE.TorusGeometry(0.0115, 0.0025, 6, 16), black), sh); rg.position.copy(pt); rg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tg); }
  // hose clamps
  [0.2, 0.8].forEach((u) => { const pt = hoseCurve.getPointAt(u); const cl = own(K, "lowerArm", new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.002, 6, 16), steelDk), sh); cl.position.copy(pt); cl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), hoseCurve.getTangentAt(u)); });

  // ── 4. elbow (J3) with harmonic drive cutaway ──
  const elbow = new THREE.Group(); elbow.position.set(0, L2, 0); sh.add(elbow);
  const elbowHousing = own(K, "elbow", new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 40, 1, true, Math.PI * 0.1, Math.PI * 1.35), orange), elbow); elbowHousing.rotation.x = Math.PI / 2;
  [-1, 1].forEach((s) => {
    if (s > 0) { // front (+Z) cover removed: annular rim only, so the harmonic drive is visible from the camera
      const rim = own(K, "elbow", new THREE.Mesh(new THREE.RingGeometry(0.0455, 0.05, 40), orangeDk), elbow); rim.position.z = 0.052;
      const rimB = own(K, "elbow", new THREE.Mesh(new THREE.RingGeometry(0.0455, 0.05, 40), orangeDk), elbow); rimB.rotation.y = Math.PI; rimB.position.z = 0.048;
      return;
    }
    const cap = own(K, "elbow", new THREE.Mesh(cyl(0.05, 0.008, 40), orangeDk), elbow); cap.rotation.x = Math.PI / 2; cap.position.z = s * 0.052;
  });
  // harmonic drive inside: circular spline (internal teeth ring), flexspline cup, elliptical wave generator
  const csRing = own(K, "elbow", new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.03, 48, 1, true), steelDk), elbow); csRing.rotation.x = Math.PI / 2; csRing.position.z = 0.012;
  for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU; const t = own(K, "elbow", new THREE.Mesh(box(0.0022, 0.003, 0.026), steel), elbow); t.position.set(Math.cos(a) * 0.0415, Math.sin(a) * 0.0415, 0.012); t.rotation.z = a; }
  const flex = own(K, "elbow", new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.028, 48, 1, true), steel), elbow); flex.rotation.x = Math.PI / 2; flex.position.z = 0.012; flex.scale.set(1.06, 1, 0.94);
  for (let i = 0; i < 58; i++) { const a = (i / 58) * TAU; const t = own(K, "elbow", new THREE.Mesh(box(0.0018, 0.0026, 0.024), steelDk), flex); t.position.set(Math.cos(a) * 0.0395, Math.sin(a) * 0.0395, 0); t.rotation.z = a; }
  const wave = own(K, "elbow", new THREE.Mesh(cyl(0.03, 0.02, 40), brass), elbow); wave.rotation.x = Math.PI / 2; wave.position.z = 0.012; wave.scale.set(1.18, 1, 0.84);
  const waveHub = own(K, "elbow", new THREE.Mesh(cyl(0.01, 0.05, 16), steelDk), elbow); waveHub.rotation.x = Math.PI / 2;
  const flexBalls = [];
  for (let i = 0; i < 26; i++) { const b = own(K, "elbow", new THREE.Mesh(new THREE.SphereGeometry(0.0028, 8, 6), chrome), elbow); flexBalls.push(b); }
  // J3 servo behind the elbow on -Z
  const j3Motor = servoMotor(K, "elbow", elbow, servoBlk, black, 0.024, 0.05); j3Motor.rotation.x = -Math.PI / 2; j3Motor.position.set(0, 0, -0.058);

  // ── 5. forearm (J4) tapered tube with rear J4/J5/J6 servo motors ──
  const L3 = 0.2;
  const fore = new THREE.Group(); elbow.add(fore); // rotates about elbow Z (J3)
  const foreRoll = new THREE.Group(); fore.add(foreRoll); // J4 roll about forearm axis (Y)
  const foreTube = own(K, "forearm", new THREE.Mesh(cyl(0.03, L3 - 0.05, 36, 0.04), orange), foreRoll); foreTube.position.y = 0.03 + (L3 - 0.05) / 2;
  // forearm rear housing is cut back on +Z so the elbow's harmonic-drive face stays visible
  const foreRear = own(K, "forearm", new THREE.Mesh(rbox(0.11, 0.07, 0.074, 0.01), orange), foreRoll); foreRear.position.set(-0.035, 0.035, -0.014);
  // three small servo motors at the rear of the forearm (J4, J5, J6)
  const rearMotors = [];
  [[-0.075, 0.028], [-0.075, -0.028], [-0.04, 0.0]].forEach(([x, z], i) => {
    const m = servoMotor(K, "forearm", foreRoll, servoBlk, black, 0.017, 0.045); m.rotation.x = Math.PI; m.position.set(x, 0.07, z); rearMotors.push(m);
    if (i === 2) m.position.set(-0.075, 0.07, 0), rearMotors[0].position.x = -0.03, rearMotors[1].position.x = -0.03;
  });
  // drive shafts from rear motors through the forearm tube (visible as shaft ends at wrist)
  const wristDrive = own(K, "forearm", new THREE.Mesh(cyl(0.008, L3 - 0.06, 12), steelDk), foreRoll); wristDrive.position.y = 0.04 + (L3 - 0.06) / 2;

  // ── 6. spherical wrist J5 pitch + J6 flange roll, bevel gear cutaway ──
  const wrist = new THREE.Group(); wrist.position.set(0, L3, 0); foreRoll.add(wrist);
  // wrist housing cut away on the camera-facing side (+Z) to show the bevel gears
  const wristBody = own(K, "wrist", new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.07, 36, 1, true, Math.PI * 1.0, Math.PI * 1.0), P(0xd4550f, { metalness: 0.25, roughness: 0.45, side: THREE.DoubleSide })), wrist); wristBody.rotation.x = -Math.PI / 2; wristBody.position.y = 0.0;
  const j5 = new THREE.Group(); wrist.add(j5); // pitch about Z
  // J5 housing: open tube along Z (front face open toward the camera) so the bevel-gear pair is visible
  const j5Housing = own(K, "wrist", new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.062, 36, 1, true), P(0xd4550f, { metalness: 0.25, roughness: 0.45, side: THREE.DoubleSide })), j5); j5Housing.rotation.x = Math.PI / 2;
  // bevel gears: input bevel on forearm axis, output bevel on J6 axis (here shown along +Y after pitch)
  const bevel = (K2, id, parent, r, mat) => { const g = new THREE.Group(); const c = own(K2, id, new THREE.Mesh(new THREE.CylinderGeometry(r * 0.55, r, 0.014, 28), mat), g); g.add(c); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; const t = own(K2, id, new THREE.Mesh(box(0.003, 0.016, 0.0035), mat), g); t.position.set(Math.cos(a) * r * 0.8, 0, Math.sin(a) * r * 0.8); t.rotation.z = 0.5; t.rotation.y = -a; g.add(t); } parent.add(g); return g; };
  const bevIn = bevel(K, "wrist", wrist, 0.02, steel); bevIn.rotation.x = Math.PI; bevIn.position.y = -0.012;
  const bevOut = bevel(K, "wrist", j5, 0.02, brass); bevOut.position.y = 0.012;
  const j6 = new THREE.Group(); j5.add(j6); // roll about Y
  const flange = own(K, "wrist", new THREE.Mesh(cyl(0.028, 0.01, 36), steel), j6); flange.position.y = 0.04;
  boltCircle(K, "wrist", j6, steelDk, 0.021, 6, 0.045, 0.0028);
  const flangeRing = own(K, "wrist", new THREE.Mesh(cyl(0.012, 0.012, 20), steelDk), j6); flangeRing.position.y = 0.05;

  // ── 7. parallel pneumatic 2-finger gripper ──
  const grip = new THREE.Group(); grip.position.y = 0.056; j6.add(grip);
  const adapter = own(K, "gripper", new THREE.Mesh(cyl(0.024, 0.012, 28), alu), grip); adapter.position.y = 0.006;
  const gBody = own(K, "gripper", new THREE.Mesh(rbox(0.07, 0.04, 0.04, 0.004), alu), grip); gBody.position.y = 0.032;
  const gSlot = own(K, "gripper", new THREE.Mesh(box(0.06, 0.006, 0.042), steelDk), grip); gSlot.position.y = 0.05;
  // pneumatic ports
  [-1, 1].forEach((s) => { const port = own(K, "gripper", new THREE.Mesh(cyl(0.004, 0.008, 10), brass), grip); port.rotation.x = Math.PI / 2; port.position.set(s * 0.02, 0.03, 0.023); });
  const fingers = [-1, 1].map((s) => {
    const f = new THREE.Group(); grip.add(f);
    const jaw = own(K, "gripper", new THREE.Mesh(box(0.012, 0.04, 0.026), steel), f); jaw.position.y = 0.07;
    const pad = own(K, "gripper", new THREE.Mesh(box(0.004, 0.03, 0.024), black), f); pad.position.set(-s * 0.008, 0.072, 0);
    const base = own(K, "gripper", new THREE.Mesh(box(0.022, 0.01, 0.03), steelDk), f); base.position.y = 0.053;
    f.userData.s = s; return f;
  });

  // ── 8. worktable, two fixture stations, machined workpiece ──
  const wtG = K.group("worktable"); rootG.add(wtG);
  const TABLE_Y = FLOOR + 0.12;
  const top = own(K, "worktable", new THREE.Mesh(box(0.46, 0.016, 0.4), tableMat), wtG); top.position.set(0.36, TABLE_Y - 0.008, 0);
  for (let i = 0; i < 5; i++) { const slot = own(K, "worktable", new THREE.Mesh(box(0.44, 0.003, 0.006), black), wtG); slot.position.set(0.36, TABLE_Y + 0.0005, -0.16 + i * 0.08); }
  [[0.16, -0.17], [0.56, -0.17], [0.16, 0.17], [0.56, 0.17]].forEach(([x, z]) => { const leg = own(K, "worktable", new THREE.Mesh(box(0.025, TABLE_Y - FLOOR - 0.016, 0.025), castLt), wtG); leg.position.set(x, (TABLE_Y - 0.016 + FLOOR) / 2, z); const ft = own(K, "worktable", new THREE.Mesh(box(0.04, 0.008, 0.04), castIron), wtG); ft.position.set(x, FLOOR + 0.004, z); });
  const stretcher = own(K, "worktable", new THREE.Mesh(box(0.4, 0.015, 0.015), castLt), wtG); stretcher.position.set(0.36, FLOOR + 0.04, -0.17);
  const stretcher2 = stretcher.clone(); stretcher2.position.z = 0.17; wtG.add(stretcher2); K.parts.worktable.meshes.push(stretcher2);
  // stations: A pick (front right), B place (back right). Each: fixture plate with locating pins & side clamps
  const ST_A = [0.33, 0.12], ST_B = [0.47, -0.12];
  [ST_A, ST_B].forEach(([x, z], k) => {
    const plate = own(K, "worktable", new THREE.Mesh(rbox(0.1, 0.01, 0.09, 0.002), alu), wtG); plate.position.set(x, TABLE_Y + 0.005, z);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const b = hexBolt(K, "worktable", wtG, steelDk, 0.004, 0.004); b.position.set(x + sx * 0.042, TABLE_Y + 0.01, z + sz * 0.037); });
    [-1, 1].forEach((s) => { const pin = own(K, "worktable", new THREE.Mesh(cyl(0.004, 0.018, 12), steel), wtG); pin.position.set(x + s * 0.036, TABLE_Y + 0.019, z + (k ? -0.03 : 0.03)); });
    const stop = own(K, "worktable", new THREE.Mesh(box(0.07, 0.014, 0.008), steelDk), wtG); stop.position.set(x, TABLE_Y + 0.017, z + (k ? 0.04 : -0.04));
    const lamp = own(K, "worktable", new THREE.Mesh(cyl(0.006, 0.004, 12), k ? P(0x22c55e, { emissive: 0x22c55e, emissiveIntensity: 0.2 }) : P(0xf59e0b, { emissive: 0xf59e0b, emissiveIntensity: 0.2 })), wtG); lamp.position.set(x + 0.06, TABLE_Y + 0.002, z + (k ? -0.05 : 0.05));
  });
  const WP_H = 0.036, WP_W = 0.03;
  const wp = new THREE.Group(); wtG.add(wp);
  const wpBody = own(K, "worktable", new THREE.Mesh(box(WP_W, WP_H, 0.05), wpMat), wp); wpBody.position.y = WP_H / 2;
  const wpBoss = own(K, "worktable", new THREE.Mesh(cyl(0.009, 0.008, 20), wpMat), wp); wpBoss.position.y = WP_H + 0.004;
  [-1, 1].forEach((s) => { const hole = own(K, "worktable", new THREE.Mesh(cyl(0.004, 0.002, 12), black), wp); hole.rotation.x = Math.PI / 2; hole.position.set(0, WP_H * 0.5, s * 0.0251); });
  const wpBaseY = TABLE_Y + 0.01;

  const lb = [
    mkLabel29(K.root, "J1 WAIST · RV REDUCER TURNS", "#f97316", -0.02, 0.31, 0.05, 0.2),
    mkLabel29(K.root, "J2 SHOULDER · J3 ELBOW REACH", "#38bdf8", -0.02, 0.31, 0.05, 0.2),
    mkLabel29(K.root, "GRIPPER CLOSES ON WORKPIECE", "#f43f5e", -0.02, 0.31, 0.05, 0.2),
    mkLabel29(K.root, "J1 SWINGS · WRIST J4–J6 ORIENTS", "#a855f7", -0.02, 0.31, 0.05, 0.2),
    mkLabel29(K.root, "GRIPPER OPENS · PART PLACED", "#fbbf24", -0.02, 0.31, 0.05, 0.2),
    mkLabel29(K.root, "ARM RETURNS TO HOME", "#22c55e", -0.02, 0.31, 0.05, 0.2),
  ];
  const hud = makeSixAxisHud();
  const CAMS = [
    [[0.12, -0.04, 0.0], 0.62, [0.45, 0.3, 0.84]],
    [[0.14, -0.02, 0.02], 0.58, [0.5, 0.22, 0.84]],
    [[0.2, -0.04, 0.06], 0.5, [0.45, 0.2, 0.87]],
    [[0.14, -0.02, 0.0], 0.6, [0.2, 0.4, 0.89]],
    [[0.24, -0.04, -0.04], 0.5, [0.3, 0.3, 0.9]],
    [[0.12, -0.04, 0.0], 0.62, [-0.35, 0.3, 0.89]],
  ];

  // kinematic targets: poses [yaw, a2, a3, j5, gripOpen]  (angles of arm from vertical, toward +X of yaw frame)
  const HOME = [0.0, -0.35, 0.75, 0, 1];
  return {
    K, closeup: "wrist", closeDir: [0.6, 0.3, 2.0], steps: ROBOT_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      pedestal: [0, -0.05, 0], j1: [0, -0.02, 0.05], lowerArm: [-0.05, 0.02, 0], elbow: [0.0, 0.06, 0.04],
      forearm: [0.03, 0.08, 0], wrist: [0.05, 0.08, 0.04], gripper: [0.06, 0.1, 0.06], worktable: [0.06, -0.03, 0],
    },
    animate(t) {
      const p = ((t % ROBOT_T) + ROBOT_T) % ROBOT_T, S = robotState(p), ph = S.ph;
      yaw.rotation.y = S.yaw;
      sh.rotation.z = -S.a2;
      elbow.rotation.z = -(S.a3 - S.a2);
      foreRoll.rotation.y = S.j4;
      j5.rotation.z = -S.j5;
      j6.rotation.y = S.j6;
      // counterbalance cylinder between waist mount and lower-arm lug
      const lugLocal = new THREE.Vector3(-0.05, 0.035, 0).applyAxisAngle(new THREE.Vector3(0, 0, 1), -S.a2).add(new THREE.Vector3(0, SH_Y, 0));
      const cbA = [-0.085, 0.07, 0];
      placeRod(cbBody, cbA, [lerp(cbA[0], lugLocal.x, 0.62), lerp(cbA[1], lugLocal.y, 0.62), lugLocal.z]);
      placeRod(cbRod, [lerp(cbA[0], lugLocal.x, 0.5), lerp(cbA[1], lugLocal.y, 0.5), lugLocal.z], [lugLocal.x, lugLocal.y, lugLocal.z]);
      // reducer internals turn
      crank.rotation.y = S.yaw * 30;
      cyc1.rotation.z = S.yaw * 1.0; cyc1.position.x = Math.cos(S.yaw * 30) * 0.003; cyc1.position.z = Math.sin(S.yaw * 30) * 0.003;
      cyc2.rotation.z = -S.yaw * 1.0 + 0.1; cyc2.position.x = -Math.cos(S.yaw * 30) * 0.003; cyc2.position.z = -Math.sin(S.yaw * 30) * 0.003;
      wave.rotation.z = (S.a3 - S.a2) * 20;
      flex.rotation.z = -(S.a3 - S.a2) * 0.4;
      flexBalls.forEach((b, i) => { const a = (i / 26) * TAU + (S.a3 - S.a2) * 3; b.position.set(Math.cos(a) * 0.0345 * 1.06, Math.sin(a) * 0.0345 * 0.94, 0.03); });
      bevIn.rotation.y = S.j4 * 2; bevOut.rotation.y = -S.j6;
      // gripper fingers
      const open = 0.012 + S.grip * 0.012;
      fingers.forEach((f) => { f.position.x = f.userData.s * (open + WP_W / 2 - 0.004 + 0.004); });
      // workpiece: on station A, carried by gripper, or on station B
      rootG.updateMatrixWorld(true);
      const tip = new THREE.Vector3(0, 0.052, 0); grip.localToWorld(tip); rootG.worldToLocal(tip);
      if (S.carry > 0.5) { wp.position.set(tip.x, tip.y, tip.z); wp.quaternion.copy(grip.getWorldQuaternion(new THREE.Quaternion())); }
      else if (S.atB > 0.5) { wp.position.set(ST_B[0], wpBaseY, ST_B[1]); wp.quaternion.identity(); }
      else { wp.position.set(ST_A[0], wpBaseY, ST_A[1]); wp.quaternion.identity(); }
      setEm(wpMat, [0.25, 0.18, 0.02], S.carry > 0.5 ? 0.25 : 0);
      fadeLb29(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #111 滾珠螺桿與線性滑軌 Ball Screw & Linear Profile Guideway
// machined stage base, twin profile rails with recessed bolt holes, central ground ball screw between a
// fixed BK angular-contact bearing block and a supported BF block, jaw coupling and AC servo with encoder,
// cutaway double nut with external return tubes and recirculating balls, 4 carriage blocks with end seals,
// T-slot sliding table.
// ═══════════════════════════════════════════════════════════════════════════════
export function buildBallScrewLinear() {
  const K = new Kit();
  const rootG = new THREE.Group(); K.root.add(rootG);
  const aluBase = P(0x9aa3af, { metalness: 0.8, roughness: 0.38 });
  const aluDk = P(0x6b7280, { metalness: 0.75, roughness: 0.42 });
  const railMat = P(0xd7dce3, { metalness: 1, roughness: 0.18 });
  const screwMat = P(0xe2e6ec, { metalness: 1, roughness: 0.12 });
  const grooveMat = P(0x6b7280, { metalness: 1, roughness: 0.3 });
  const nutMat = P(0x8e99a8, { metalness: 0.95, roughness: 0.3 });
  const blockMat = P(0x4b5563, { metalness: 0.8, roughness: 0.38 });
  const sealGreen = P(0x15803d, { roughness: 0.6 });
  const sealBlk = P(0x111827, { roughness: 0.6 });
  const steel = P(0xc9ced6, { metalness: 1, roughness: 0.24 });
  const steelDk = P(0x6b7280, { metalness: 1, roughness: 0.35 });
  const chrome = P(0xf1f5f9, { metalness: 1, roughness: 0.05 });
  const servoBlk = P(0x1f2937, { metalness: 0.4, roughness: 0.45 });
  const black = P(0x111827, { roughness: 0.55 });
  const spider = P(0xf97316, { roughness: 0.5 });
  const tableMat = P(0xcbd5e1, { metalness: 0.9, roughness: 0.28 });
  const tubeMat = P(0xd1d5db, { metalness: 1, roughness: 0.2 });
  const ballMat = P(0xf8fafc, { metalness: 1, roughness: 0.04, emissive: 0x38bdf8, emissiveIntensity: 0.25 });

  const BASE_Y = -0.2;
  // ── 1. base: machined stage base with mounting feet ──
  const bsG = K.group("base"); rootG.add(bsG);
  const base = own(K, "base", new THREE.Mesh(box(0.86, 0.04, 0.3), aluBase), bsG); base.position.set(0.0, BASE_Y, 0);
  [-1, 1].forEach((s) => { const rib = own(K, "base", new THREE.Mesh(box(0.86, 0.05, 0.012), aluDk), bsG); rib.position.set(0, BASE_Y - 0.005, s * 0.144); });
  [-0.4, 0.4].forEach((x) => [-0.12, 0.12].forEach((z) => { const ft = own(K, "base", new THREE.Mesh(cyl(0.018, 0.012, 16), black), bsG); ft.position.set(x, BASE_Y - 0.026, z); }));
  for (let i = 0; i < 7; i++) [-1, 1].forEach((s) => { const b = hexBolt(K, "base", bsG, steelDk, 0.006, 0.005); b.position.set(-0.36 + i * 0.12, BASE_Y + 0.02, s * 0.135); });
  const TOPB = BASE_Y + 0.02;

  // ── 2. rails: twin profile linear guide rails with recessed bolt holes ──
  const rlG = K.group("rails"); rootG.add(rlG);
  const RAIL_Z = 0.095, RAIL_H = 0.02, RAIL_TOP = TOPB + RAIL_H;
  [-1, 1].forEach((s) => {
    const z = s * RAIL_Z;
    const rail = own(K, "rails", new THREE.Mesh(box(0.74, RAIL_H, 0.026), railMat), rlG); rail.position.set(0.02, TOPB + RAIL_H / 2, z);
    // side raceway grooves
    [-1, 1].forEach((q) => { const gr = own(K, "rails", new THREE.Mesh(box(0.74, 0.004, 0.002), grooveMat), rlG); gr.position.set(0.02, TOPB + RAIL_H * 0.55, z + q * 0.0132); });
    for (let i = 0; i < 10; i++) {
      const x = -0.31 + i * 0.073;
      const cb = own(K, "rails", new THREE.Mesh(cyl(0.0065, 0.001, 16), grooveMat), rlG); cb.position.set(x, TOPB + RAIL_H + 0.0004, z);
      const bh = own(K, "rails", new THREE.Mesh(cyl(0.0035, 0.0012, 6), steelDk), rlG); bh.position.set(x, TOPB + RAIL_H - 0.003, z);
    }
  });

  // ── 3. ball screw: ground helical screw + BK / BF bearing blocks ──
  const scG = K.group("screw"); rootG.add(scG);
  const SC_Y = TOPB + 0.03, LEAD = 0.02;
  const screwSpin = new THREE.Group(); screwSpin.position.set(0, SC_Y, 0); scG.add(screwSpin);
  const shaft = own(K, "screw", new THREE.Mesh(cyl(0.0115, 0.66, 32), screwMat), screwSpin); shaft.rotation.z = Math.PI / 2; shaft.position.x = 0.0;
  const groove = own(K, "screw", new THREE.Mesh(helix(0.0118, 0.62, 0.62 / LEAD, 0.0032), grooveMat), screwSpin); groove.rotation.z = Math.PI / 2; groove.position.x = 0.31;
  // end journals
  const jL = own(K, "screw", new THREE.Mesh(cyl(0.007, 0.05, 20), steel), screwSpin); jL.rotation.z = Math.PI / 2; jL.position.x = -0.355;
  const jR = own(K, "screw", new THREE.Mesh(cyl(0.006, 0.03, 20), steel), screwSpin); jR.rotation.z = Math.PI / 2; jR.position.x = 0.345;
  // BK fixed bearing block (left) cutaway front
  const bkX = -0.35;
  const bk = own(K, "screw", new THREE.Mesh(box(0.05, 0.07, 0.06), blockMat), scG); bk.position.set(bkX, TOPB + 0.035, -0.012);
  const bkFront = own(K, "screw", new THREE.Mesh(box(0.05, 0.07, 0.012), blockMat), scG); bkFront.position.set(bkX, TOPB + 0.035, 0.03); bkFront.material = P(0x4b5563, { metalness: 0.8, roughness: 0.38, transparent: true, opacity: 0.25, depthWrite: false });
  // angular contact bearings inside BK: two rings with balls, face to face
  [-0.009, 0.009].forEach((dx) => {
    const ring = own(K, "screw", new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.003, 8, 28), steel), scG); ring.rotation.y = Math.PI / 2; ring.position.set(bkX + dx, SC_Y, 0.0);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; const b = own(K, "screw", new THREE.Mesh(new THREE.SphereGeometry(0.0028, 8, 6), chrome), scG); b.position.set(bkX + dx, SC_Y + Math.cos(a) * 0.014, Math.sin(a) * 0.014); }
  });
  const locknut = own(K, "screw", new THREE.Mesh(cyl(0.012, 0.006, 24), steelDk), screwSpin); locknut.rotation.z = Math.PI / 2; locknut.position.x = -0.322;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const b = hexBolt(K, "screw", scG, steelDk, 0.004, 0.004); b.position.set(bkX + sx * 0.018, TOPB + 0.07, sz * 0.022 - 0.012); });
  // BF support block (right)
  const bfX = 0.345;
  const bf = own(K, "screw", new THREE.Mesh(box(0.036, 0.062, 0.056), blockMat), scG); bf.position.set(bfX, TOPB + 0.031, 0);
  const bfRing = own(K, "screw", new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.003, 8, 28), steel), scG); bfRing.rotation.y = Math.PI / 2; bfRing.position.set(bfX, SC_Y, 0.0285);
  const bfCap = own(K, "screw", new THREE.Mesh(cyl(0.014, 0.004, 24), steelDk), scG); bfCap.rotation.z = Math.PI / 2; bfCap.position.set(bfX + 0.02, SC_Y, 0);

  // ── 4. drive: AC servo motor with encoder + flexible jaw coupling ──
  const dvG = K.group("drive"); rootG.add(dvG);
  const motorMount = own(K, "drive", new THREE.Mesh(box(0.012, 0.08, 0.08), aluDk), dvG); motorMount.position.set(-0.385, TOPB + 0.04, 0);
  const motor = servoMotor(K, "drive", dvG, servoBlk, black, 0.034, 0.1); motor.rotation.z = Math.PI / 2; motor.position.set(-0.397, SC_Y, 0);
  const enc = own(K, "drive", new THREE.Mesh(cyl(0.026, 0.02, 28), black), dvG); enc.rotation.z = Math.PI / 2; enc.position.set(-0.508, SC_Y, 0);
  const conn = own(K, "drive", new THREE.Mesh(box(0.02, 0.018, 0.016), black), dvG); conn.position.set(-0.45, SC_Y + 0.04, 0);
  // jaw coupling between motor shaft and screw journal
  const hubA = own(K, "drive", new THREE.Mesh(cyl(0.015, 0.012, 24), steel), dvG); hubA.rotation.z = Math.PI / 2; hubA.position.set(-0.392, SC_Y, 0);
  const hubB = own(K, "drive", new THREE.Mesh(cyl(0.015, 0.012, 24), steel), screwSpin); hubB.rotation.z = Math.PI / 2; hubB.position.x = -0.372;
  const spiderM = own(K, "drive", new THREE.Mesh(cyl(0.014, 0.006, 12), spider), screwSpin); spiderM.rotation.z = Math.PI / 2; spiderM.position.x = -0.382;
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU; const jaw = own(K, "drive", new THREE.Mesh(box(0.012, 0.006, 0.006), steelDk), screwSpin); jaw.position.set(-0.392, Math.cos(a) * 0.011, Math.sin(a) * 0.011); jaw.rotation.x = -a; }

  // ── 5. ball nut: cutaway double nut with external return tubes ──
  const ntG = K.group("nut"); rootG.add(ntG);
  const nutMove = new THREE.Group(); ntG.add(nutMove);
  const nutLen = 0.075;
  const nutShell = own(K, "nut", new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, nutLen, 40, 1, true, Math.PI * 0.05, Math.PI * 1.3), nutMat), nutMove); nutShell.rotation.z = Math.PI / 2; nutShell.position.y = SC_Y;
  const nutFlange = own(K, "nut", new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.01, 40, 1, false, Math.PI * 0.05, Math.PI * 1.3), nutMat), nutMove); nutFlange.rotation.z = Math.PI / 2; nutFlange.position.set(-nutLen / 2 - 0.005, SC_Y, 0);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3; const b = hexBolt(K, "nut", nutMove, steelDk, 0.003, 0.003); b.rotation.z = Math.PI / 2; b.position.set(-nutLen / 2 - 0.01, SC_Y + Math.cos(a) * 0.032, Math.sin(a) * 0.032); }
  K.parts.nut.meshes.slice(-12).forEach(() => {});
  // preload spacer between the two nuts of the double nut
  const spacer = own(K, "nut", new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.005, 40, 1, true, Math.PI * 0.05, Math.PI * 1.3), spider), nutMove); spacer.rotation.z = Math.PI / 2; spacer.position.y = SC_Y;
  // internal thread visible in the cutaway
  const innerThread = own(K, "nut", new THREE.Mesh(helix(0.0135, nutLen * 0.9, (nutLen * 0.9) / LEAD, 0.002), grooveMat), nutMove); innerThread.rotation.z = Math.PI / 2; innerThread.position.set(nutLen * 0.45, SC_Y, 0);
  // external S-shaped return tubes on top of the nut (two circuits)
  const retTubes = [];
  [-0.02, 0.018].forEach((dx, k) => {
    const pts = [new THREE.Vector3(dx - 0.012, SC_Y + 0.012, 0.012), new THREE.Vector3(dx - 0.016, SC_Y + 0.034, 0.006), new THREE.Vector3(dx, SC_Y + 0.04, -0.004), new THREE.Vector3(dx + 0.016, SC_Y + 0.034, 0.006), new THREE.Vector3(dx + 0.012, SC_Y + 0.012, 0.012)];
    const c = new THREE.CatmullRomCurve3(pts);
    const tb = own(K, "nut", new THREE.Mesh(new THREE.TubeGeometry(c, 32, 0.0045, 8, false), tubeMat), nutMove); retTubes.push(c);
  });
  // recirculating balls: along the helical groove inside the nut + through the return tubes
  const balls = [];
  for (let i = 0; i < 22; i++) { const b = own(K, "nut", new THREE.Mesh(new THREE.SphereGeometry(0.0036, 10, 8), ballMat), nutMove); balls.push(b); }
  const retBalls = [[], []];
  for (let k = 0; k < 2; k++) for (let i = 0; i < 6; i++) { const b = own(K, "nut", new THREE.Mesh(new THREE.SphereGeometry(0.0032, 10, 8), ballMat), nutMove); retBalls[k].push(b); }

  // ── 6. carriages: 4 linear guide carriage blocks with end seals ──
  const crG = K.group("carriages"); rootG.add(crG);
  const carMove = new THREE.Group(); crG.add(carMove);
  const blocks = [];
  [-1, 1].forEach((s) => [-1, 1].forEach((q) => {
    const g = new THREE.Group(); g.position.set(q * 0.05, 0, s * RAIL_Z); carMove.add(g); blocks.push(g);
    const body = own(K, "carriages", new THREE.Mesh(box(0.056, 0.026, 0.044), blockMat), g); body.position.y = RAIL_TOP + 0.006;
    // cutaway window on the outer side showing circulating balls
    const outer = s;
    const winB = own(K, "carriages", new THREE.Mesh(box(0.04, 0.012, 0.002), grooveMat), g); winB.position.set(0, RAIL_TOP + 0.004, outer * 0.0225);
    for (let i = 0; i < 6; i++) { const b = own(K, "carriages", new THREE.Mesh(new THREE.SphereGeometry(0.0026, 8, 6), chrome), g); b.position.set(-0.017 + i * 0.0068, RAIL_TOP + 0.004, outer * 0.0235); b.userData.i = i; g.userData.balls = g.userData.balls || []; g.userData.balls.push(b); }
    // end seals (green wiper + black end cap) and grease nipple
    [-1, 1].forEach((e) => {
      const seal = own(K, "carriages", new THREE.Mesh(box(0.004, 0.026, 0.044), sealGreen), g); seal.position.set(e * 0.03, RAIL_TOP + 0.006, 0);
      const cap = own(K, "carriages", new THREE.Mesh(box(0.004, 0.028, 0.046), sealBlk), g); cap.position.set(e * 0.034, RAIL_TOP + 0.006, 0);
    });
    const nip = own(K, "carriages", new THREE.Mesh(cyl(0.0025, 0.006, 8), K.mat("carriages", "brass")), g); nip.rotation.x = Math.PI / 2; nip.position.set(0.037, RAIL_TOP + 0.008, outer * 0.012);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, c]) => { const b = hexBolt(K, "carriages", g, steelDk, 0.003, 0.0025); b.position.set(a * 0.018, RAIL_TOP + 0.019, c * 0.015); });
  }));

  // ── 7. table: T-slot sliding carriage ──
  const tbG = K.group("table"); rootG.add(tbG);
  const tabMove = new THREE.Group(); tbG.add(tabMove);
  const TBL_Y = RAIL_TOP + 0.02;
  // table cut away over the centre so the ball nut, return tubes and screw are visible
  [-1, 1].forEach((s) => {
    const plate = own(K, "table", new THREE.Mesh(box(0.2, 0.016, 0.085), tableMat), tabMove); plate.position.set(0, TBL_Y + 0.008, s * 0.0925);
    for (let i = 0; i < 2; i++) { const slot = own(K, "table", new THREE.Mesh(box(0.2, 0.004, 0.007), grooveMat), tabMove); slot.position.set(0, TBL_Y + 0.015, s * (0.07 + i * 0.04)); }
  });
  [-1, 1].forEach((e) => { const bridge = own(K, "table", new THREE.Mesh(box(0.022, 0.016, 0.1), tableMat), tabMove); bridge.position.set(e * 0.089, TBL_Y + 0.008, 0); });
  // nut bracket connecting nut flange to table underside
  const bracket = own(K, "table", new THREE.Mesh(box(0.012, 0.03, 0.08), aluDk), tabMove); bracket.position.set(-nutLen / 2 - 0.012, SC_Y + 0.012, 0);
  // workpiece clamped on the table
  const wk = own(K, "table", new THREE.Mesh(box(0.08, 0.03, 0.07), P(0xd4af37, { metalness: 1, roughness: 0.3 })), tabMove); wk.position.set(0.02, TBL_Y + 0.016 + 0.015, -0.0925);
  [-1, 1].forEach((s) => { const clamp = own(K, "table", new THREE.Mesh(box(0.02, 0.008, 0.03), steelDk), tabMove); clamp.position.set(0.02 + s * 0.055, TBL_Y + 0.02, -0.0925); const cb = hexBolt(K, "table", tabMove, steel, 0.004, 0.006); cb.position.set(0.02 + s * 0.055, TBL_Y + 0.024, -0.0925); });

  // ── 8. end stops & covers: bellows-free way covers? use end stop bumpers + limit switches ──
  const esG = K.group("stops"); rootG.add(esG);
  [-1, 1].forEach((s) => [-1, 1].forEach((q) => {
    const stop = own(K, "stops", new THREE.Mesh(box(0.014, 0.022, 0.02), steelDk), esG); stop.position.set(0.02 + q * 0.36, TOPB + 0.011, s * RAIL_Z);
    const bump = own(K, "stops", new THREE.Mesh(cyl(0.006, 0.006, 12), spider), esG); bump.rotation.z = Math.PI / 2; bump.position.set(0.02 + q * 0.35, TOPB + 0.012, s * RAIL_Z);
  }));
  [-1, 1].forEach((q) => { const ls = own(K, "stops", new THREE.Mesh(box(0.02, 0.012, 0.012), black), esG); ls.position.set(0.02 + q * 0.28, TOPB + 0.006, 0.14); const led = own(K, "stops", new THREE.Mesh(cyl(0.002, 0.002, 8), P(0xef4444, { emissive: 0xef4444, emissiveIntensity: 0.4 })), esG); led.position.set(0.02 + q * 0.28, TOPB + 0.013, 0.14); });
  const dog = own(K, "stops", new THREE.Mesh(box(0.03, 0.006, 0.012), steel), tabMove); dog.position.set(0, TBL_Y - 0.004, 0.14);

  const lb = [
    mkLabel29(K.root, "SERVO TURNS SCREW VIA COUPLING", "#f97316", 0.0, 0.12, 0.05, 0.2),
    mkLabel29(K.root, "BALLS ROLL IN THE HELICAL GROOVE", "#38bdf8", 0.0, 0.12, 0.05, 0.2),
    mkLabel29(K.root, "BALLS RETURN THROUGH TUBES", "#f43f5e", 0.0, 0.12, 0.05, 0.2),
    mkLabel29(K.root, "CARRIAGE GLIDES ON 4 BLOCKS", "#a855f7", 0.0, 0.12, 0.05, 0.2),
    mkLabel29(K.root, "END STOP · SERVO REVERSES", "#fbbf24", 0.0, 0.12, 0.05, 0.2),
    mkLabel29(K.root, "TABLE RETURNS · PRELOAD HOLDS", "#22c55e", 0.0, 0.12, 0.05, 0.2),
  ];
  const hud = makeBallScrewHud();
  const CAMS = [
    [[-0.12, -0.12, 0.0], 0.5, [0.35, 0.45, 0.8]],
    [[-0.04, -0.12, 0.0], 0.34, [0.2, 0.55, 0.81]],
    [[0.0, -0.11, 0.0], 0.32, [0.15, 0.6, 0.79]],
    [[0.0, -0.12, 0.0], 0.5, [0.3, 0.6, 0.74]],
    [[0.12, -0.12, 0.0], 0.42, [0.3, 0.45, 0.84]],
    [[0.0, -0.12, 0.0], 0.52, [-0.3, 0.5, 0.8]],
  ];
  return {
    K, closeup: "nut", closeDir: [0.4, 0.6, 2.0], steps: BALLSCREW_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      base: [0, -0.05, 0], rails: [0, -0.01, 0.05], screw: [0, 0.0, -0.05], drive: [-0.07, 0.0, 0],
      nut: [0, 0.05, 0.04], carriages: [0, 0.03, 0.06], table: [0, 0.09, 0], stops: [0, 0.0, 0.07],
    },
    animate(t) {
      const p = ((t % BALLSCREW_T) + BALLSCREW_T) % BALLSCREW_T, S = ballScrewState(p), ph = S.ph;
      const x = S.x;
      screwSpin.rotation.x = S.rot;
      nutMove.position.x = x; carMove.position.x = x; tabMove.position.x = x;
      // balls rolling along helical groove: visible in cutaway front of nut
      balls.forEach((b, i) => {
        const u = ((i / 22) + S.ballPhase) % 1;
        const xx = -nutLen * 0.45 + u * nutLen * 0.9;
        const a = (xx / LEAD) * TAU + S.rot;
        b.position.set(xx, SC_Y + Math.sin(a) * 0.0135, Math.cos(a) * 0.0135);
        b.visible = Math.cos(a) > -0.2;
      });
      retBalls.forEach((arr, k) => arr.forEach((b, i) => {
        const u = ((i / 6) + S.ballPhase * 1.5) % 1;
        const pt = retTubes[k].getPointAt(u); b.position.copy(pt);
      }));
      blocks.forEach((g) => { (g.userData.balls || []).forEach((b, i) => { b.position.x = -0.017 + ((i * 0.0068 + S.ballPhase * 0.02) % 0.0408); }); });
      setEm(ballMat, [0.05, 0.2, 0.35], ph === 1 || ph === 2 ? 0.6 : 0.2);
      fadeLb29(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #112 行星齒輪減速機 Planetary Gear Reducer
// flanged servo gearbox housing with front-half cutaway, motor adapter flange, input shaft & sun gear,
// three planet gears on needle roller bearings, fixed internal ring gear, 3-arm planet carrier,
// keyed output shaft / flange on double-row tapered roller bearings with oil lip seal.
// ═══════════════════════════════════════════════════════════════════════════════
export function buildPlanetaryGearbox() {
  const K = new Kit();
  const rootG = new THREE.Group(); K.root.add(rootG);
  const housingMat = P(0x3b4252, { metalness: 0.55, roughness: 0.5 });
  const housingLt = P(0x525b6b, { metalness: 0.55, roughness: 0.45 });
  const sunMat = P(0xf59e0b, { metalness: 0.9, roughness: 0.3 });
  const planetMat = P(0xcbd5e1, { metalness: 1, roughness: 0.22 });
  const ringMat = P(0x94a3b8, { metalness: 0.95, roughness: 0.32 });
  const carrierMat = P(0x2563eb, { metalness: 0.6, roughness: 0.4 });
  const steel = P(0xc9ced6, { metalness: 1, roughness: 0.24 });
  const steelDk = P(0x6b7280, { metalness: 1, roughness: 0.35 });
  const chrome = P(0xf1f5f9, { metalness: 1, roughness: 0.06 });
  const sealMat = P(0x7f1d1d, { roughness: 0.6 });
  const servoBlk = P(0x1f2937, { metalness: 0.4, roughness: 0.45 });
  const black = P(0x111827, { roughness: 0.55 });
  const brass = K.mat("ring", "brass");

  // gear geometry: module m, teeth Zs=18, Zp=18, Zr=54
  const MOD = 0.009, ZS = 18, ZP = 18, ZR = 54;
  const rS = (ZS * MOD) / 2, rP = (ZP * MOD) / 2, rR = (ZR * MOD) / 2;
  const CD = rS + rP; // planet centre distance
  const GW = 0.05; // gear face width
  const AX_Z = 0.0;

  // internal ring gear shape
  function ringShape(z, m, outer) {
    const rp = (z * m) / 2, rTip = rp - m, rRoot = rp + 1.25 * m;
    const s = new THREE.Shape(); s.absarc(0, 0, outer, 0, TAU, false);
    const hole = new THREE.Path(); const p = TAU / z;
    for (let i = 0; i < z; i++) {
      const a = (i / z) * TAU;
      const pts = [[rRoot, a + p * 0.0], [rTip, a + p * 0.2], [rTip, a + p * 0.4], [rRoot, a + p * 0.6], [rRoot, a + p * 0.8]];
      pts.forEach(([rr, aa], k) => { const x = rr * Math.cos(aa), y = rr * Math.sin(aa); if (i === 0 && k === 0) hole.moveTo(x, y); else hole.lineTo(x, y); });
    }
    hole.closePath(); s.holes.push(hole); return s;
  }

  // ── 1. housing: flanged gearbox housing, front half cut away ──
  const hsG = K.group("housing"); rootG.add(hsG);
  const HR = rR + 0.035;
  // back half shell (z < 0) and a lower front portion; cutaway removes upper front
  const backPlate = own(K, "housing", new THREE.Mesh(cyl(HR, 0.012, 64), housingMat), hsG); backPlate.rotation.x = Math.PI / 2; backPlate.position.z = -0.075;
  const wallBack = own(K, "housing", new THREE.Mesh(new THREE.CylinderGeometry(HR, HR, 0.1, 64, 1, true), housingLt), hsG); wallBack.rotation.x = Math.PI / 2; wallBack.position.z = -0.02;
  // front wall only lower half (cutaway)
  const wallFront = own(K, "housing", new THREE.Mesh(new THREE.CylinderGeometry(HR, HR, 0.05, 64, 1, true, Math.PI * 0.0, Math.PI), housingLt), hsG); wallFront.rotation.x = Math.PI / 2; wallFront.rotation.y = Math.PI / 2; wallFront.position.z = 0.055;
  // mounting flange at the front with bolt circle
  const flange = own(K, "housing", new THREE.Mesh(extrude((() => { const sh = new THREE.Shape(); sh.absarc(0, 0, HR + 0.035, 0, TAU, false); const h = new THREE.Path(); h.absarc(0, 0, HR - 0.004, 0, TAU, true); sh.holes.push(h); return sh; })(), 0.014, 0.001, 48), housingMat), hsG); flange.position.z = 0.085;
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + Math.PI / 8; const b = hexBolt(K, "housing", hsG, steelDk, 0.006, 0.006); b.rotation.x = Math.PI / 2; b.position.set(Math.cos(a) * (HR + 0.02), Math.sin(a) * (HR + 0.02), 0.092); }
  // cooling fins on the outside
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; if (Math.sin(a) > 0.3) continue; const fin = own(K, "housing", new THREE.Mesh(box(0.006, 0.012, 0.09), housingMat), hsG); fin.position.set(Math.cos(a) * (HR + 0.005), Math.sin(a) * (HR + 0.005), -0.02); fin.rotation.z = a; }
  // oil sight glass & drain plug
  const sight = own(K, "housing", new THREE.Mesh(cyl(0.012, 0.004, 20), P(0xbae6fd, { transparent: true, opacity: 0.6, roughness: 0.1 })), hsG); sight.rotation.x = Math.PI / 2; sight.position.set(HR - 0.0, -HR * 0.55, 0.0); sight.rotation.z = 0;
  const drain = hexBolt(K, "housing", hsG, brass, 0.008, 0.008); drain.position.set(0, -HR - 0.004, -0.02); drain.rotation.x = Math.PI;
  // stand feet
  [-1, 1].forEach((s) => { const ft = own(K, "housing", new THREE.Mesh(box(0.05, 0.02, 0.14), housingMat), hsG); ft.position.set(s * (HR * 0.7), -HR - 0.02, -0.01); });
  const stand = own(K, "housing", new THREE.Mesh(box(HR * 1.9, 0.012, 0.2), housingLt), hsG); stand.position.set(0, -HR - 0.036, -0.01);

  // ── 2. input: motor adapter flange, servo motor, input shaft ──
  const inG = K.group("input"); rootG.add(inG);
  const adapter = own(K, "input", new THREE.Mesh(cyl(HR * 0.72, 0.05, 48), housingLt), inG); adapter.rotation.x = Math.PI / 2; adapter.position.z = -0.105;
  const adFl = own(K, "input", new THREE.Mesh(box(HR * 1.3, HR * 1.3, 0.012), housingMat), inG); adFl.position.z = -0.136;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => { const b = hexBolt(K, "input", inG, steelDk, 0.006, 0.006); b.rotation.x = -Math.PI / 2; b.position.set(sx * HR * 0.52, sy * HR * 0.52, -0.142); });
  const motor = servoMotor(K, "input", inG, servoBlk, black, 0.06, 0.12); motor.rotation.x = -Math.PI / 2; motor.position.z = -0.142;
  const inputSpin = new THREE.Group(); inG.add(inputSpin);
  const inShaft = own(K, "input", new THREE.Mesh(cyl(0.014, 0.12, 24), steel), inputSpin); inShaft.rotation.x = Math.PI / 2; inShaft.position.z = -0.05;
  const inKey = own(K, "input", new THREE.Mesh(box(0.004, 0.004, 0.03), steelDk), inputSpin); inKey.position.set(0, 0.014, -0.085);

  // ── 3. sun gear ──
  const snG = K.group("sun"); rootG.add(snG);
  const sunSpin = new THREE.Group(); snG.add(sunSpin);
  const sun = own(K, "sun", new THREE.Mesh(gear(ZS, MOD, GW, { hole: 0.012 }), sunMat), sunSpin); sun.position.z = AX_Z;
  const sunHub = own(K, "sun", new THREE.Mesh(cyl(0.02, GW + 0.012, 24), sunMat), sunSpin); sunHub.rotation.x = Math.PI / 2;

  // ── 4. ring gear: fixed internal ring gear ──
  const rgG = K.group("ring"); rootG.add(rgG);
  const ring = own(K, "ring", new THREE.Mesh(extrude(ringShape(ZR, MOD, rR + 0.03), GW + 0.01, 0.001), ringMat), rgG);
  // dowel pins locking ring to housing
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.4; const d = own(K, "ring", new THREE.Mesh(cyl(0.004, GW + 0.02, 10), steelDk), rgG); d.rotation.x = Math.PI / 2; d.position.set(Math.cos(a) * (rR + 0.02), Math.sin(a) * (rR + 0.02), 0); }

  // ── 5. planets with needle roller bearings ──
  const plG = K.group("planets"); rootG.add(plG);
  const orbit = new THREE.Group(); plG.add(orbit);
  const planets = [];
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * TAU + Math.PI / 2;
    const pg = new THREE.Group(); pg.position.set(Math.cos(a) * CD, Math.sin(a) * CD, 0); orbit.add(pg);
    const g = own(K, "planets", new THREE.Mesh(gear(ZP, MOD, GW, { hole: 0.024 }), planetMat), pg);
    // needle rollers between gear bore and pin
    const needles = [];
    for (let i = 0; i < 14; i++) { const b = (i / 14) * TAU; const n = own(K, "planets", new THREE.Mesh(cyl(0.0032, GW * 0.8, 8), chrome), pg); n.rotation.x = Math.PI / 2; n.position.set(Math.cos(b) * 0.0195, Math.sin(b) * 0.0195, 0); needles.push(n); }
    const cage = own(K, "planets", new THREE.Mesh(new THREE.TorusGeometry(0.0195, 0.0012, 6, 28), brass), pg); cage.position.z = GW / 2 - 0.002;
    planets.push({ pg, needles, a });
  }

  // ── 6. carrier: 3-arm planet carrier with hardened pins ──
  const crG = K.group("carrier"); rootG.add(crG);
  const carrierSpin = new THREE.Group(); crG.add(carrierSpin);
  const carrierPlate = own(K, "carrier", new THREE.Mesh(cyl(0.04, 0.012, 40), carrierMat), carrierSpin); carrierPlate.rotation.x = Math.PI / 2; carrierPlate.position.z = -GW / 2 - 0.012;
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * TAU + Math.PI / 2;
    const arm = own(K, "carrier", new THREE.Mesh(rbox(CD + 0.03, 0.03, 0.012, 0.008), carrierMat), carrierSpin); arm.position.set(Math.cos(a) * CD / 2, Math.sin(a) * CD / 2, -GW / 2 - 0.012); arm.rotation.z = a;
    const pin = own(K, "carrier", new THREE.Mesh(cyl(0.0155, GW + 0.03, 20), steel), carrierSpin); pin.rotation.x = Math.PI / 2; pin.position.set(Math.cos(a) * CD, Math.sin(a) * CD, 0.004);
    const pinCap = own(K, "carrier", new THREE.Mesh(cyl(0.02, 0.005, 20), steelDk), carrierSpin); pinCap.rotation.x = Math.PI / 2; pinCap.position.set(Math.cos(a) * CD, Math.sin(a) * CD, GW / 2 + 0.012);
  }
  // front carrier plate ring connecting pin ends (thin, doesn't hide gears)
  const frontRing = own(K, "carrier", new THREE.Mesh(new THREE.TorusGeometry(CD, 0.006, 8, 48), carrierMat), carrierSpin); frontRing.position.z = GW / 2 + 0.018;

  // ── 7. output: keyed output shaft / flange ──
  const otG = K.group("output"); rootG.add(otG);
  const outSpin = new THREE.Group(); otG.add(outSpin);
  const outShaft = own(K, "output", new THREE.Mesh(cyl(0.026, 0.12, 32), steel), outSpin); outShaft.rotation.x = Math.PI / 2; outShaft.position.z = 0.1;
  const outKey = own(K, "output", new THREE.Mesh(box(0.007, 0.006, 0.05), steelDk), outSpin); outKey.position.set(0, 0.027, 0.125);
  const outFl = own(K, "output", new THREE.Mesh(cyl(0.06, 0.014, 48), steelDk), outSpin); outFl.rotation.x = Math.PI / 2; outFl.position.z = 0.165;
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; const b = hexBolt(K, "output", outSpin, steel, 0.005, 0.005); b.rotation.x = Math.PI / 2; b.position.set(Math.cos(a) * 0.045, Math.sin(a) * 0.045, 0.172); }
  const outBoss = own(K, "output", new THREE.Mesh(cyl(0.03, 0.012, 32), steel), outSpin); outBoss.rotation.x = Math.PI / 2; outBoss.position.z = 0.178;

  // ── 8. bearings: double-row tapered roller bearings + oil lip seal ──
  const brG = K.group("bearings"); rootG.add(brG);
  [0.045, 0.07].forEach((z) => {
    const outer = own(K, "bearings", new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.005, 8, 40), steelDk), brG); outer.position.z = z;
    const inner = own(K, "bearings", new THREE.Mesh(new THREE.TorusGeometry(0.029, 0.003, 8, 40), steel), brG); inner.position.z = z;
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; const rl = own(K, "bearings", new THREE.Mesh(cyl(0.0035, 0.009, 8, 0.0045), chrome), brG); rl.position.set(Math.cos(a) * 0.0345, Math.sin(a) * 0.0345, z); rl.rotation.z = a + Math.PI / 2; rl.rotation.x = Math.PI / 2 - 0.2; }
  });
  const lipSeal = own(K, "bearings", new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.005, 8, 40), sealMat), brG); lipSeal.position.z = 0.09;
  const sealCase = own(K, "bearings", new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.004, 8, 40), steelDk), brG); sealCase.position.z = 0.09;
  // bearing housing boss on front
  const bossH = own(K, "bearings", new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 48, 1, true, 0, Math.PI), housingLt), brG); bossH.rotation.x = Math.PI / 2; bossH.position.z = 0.06;

  const lb = [
    mkLabel29(K.root, "MOTOR DRIVES THE INPUT SHAFT", "#f97316", 0.0, 0.30, 0.05, 0.2),
    mkLabel29(K.root, "SUN GEAR SPINS FAST", "#fbbf24", 0.0, 0.25, 0.05, 0.2),
    mkLabel29(K.root, "PLANETS SPIN ON NEEDLE BEARINGS", "#38bdf8", 0.0, 0.30, 0.05, 0.2),
    mkLabel29(K.root, "RING GEAR STAYS FIXED", "#f43f5e", 0.0, 0.30, 0.05, 0.2),
    mkLabel29(K.root, "CARRIER ORBITS · 4:1 REDUCTION", "#a855f7", 0.0, 0.30, 0.05, 0.2),
    mkLabel29(K.root, "OUTPUT SHAFT · HIGH TORQUE", "#22c55e", 0.0, 0.30, 0.05, 0.2),
  ];
  const hud = makePlanetaryHud();
  const CAMS = [
    [[0.0, -0.02, 0.0], 0.44, [0.45, 0.3, 0.84]],
    [[0.0, 0.0, 0.0], 0.36, [0.25, 0.2, 0.95]],
    [[0.0, 0.0, 0.0], 0.34, [0.3, 0.2, 0.93]],
    [[0.0, 0.0, 0.0], 0.36, [-0.25, 0.2, 0.95]],
    [[0.0, 0.0, 0.02], 0.4, [0.4, 0.25, 0.88]],
    [[0.02, 0.0, 0.02], 0.46, [0.6, 0.25, 0.76]],
  ];
  return {
    K, closeup: "planets", closeDir: [0.3, 0.3, 2.2], steps: PLANETARY_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      housing: [0, 0, -0.04], input: [0, 0, -0.1], sun: [0, 0, 0.02], ring: [0, 0.0, -0.02],
      planets: [0, 0, 0.06], carrier: [0, 0, 0.1], output: [0, 0, 0.14], bearings: [0, 0, 0.08],
    },
    animate(t) {
      const p = ((t % PLANETARY_T) + PLANETARY_T) % PLANETARY_T, S = planetaryState(p), ph = S.ph;
      const thS = S.sun;
      const thC = thS * ZS / (ZS + ZR);
      const thP = thC - (ZS / ZP) * (thS - thC);
      inputSpin.rotation.z = thS; sunSpin.rotation.z = thS;
      orbit.rotation.z = thC; carrierSpin.rotation.z = thC; outSpin.rotation.z = thC;
      planets.forEach((pl) => { pl.pg.rotation.z = thP - thC; });
      setEm(sunMat, [0.3, 0.18, 0.0], ph === 1 ? 0.35 : 0);
      fadeLb29(lb, ph);
      hud.draw(p);
    },
  };
}
