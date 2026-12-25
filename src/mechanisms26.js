import * as THREE from "three";
import { Kit, cyl, box, rbox, tube, lathe, helix, gear, extrude, sm, TAU } from "./mechanisms.js";
import {
  CNCSPINDLE_T, CNCSPINDLE_STEPS, cncSpindleState, CNCLATHE_T, CNCLATHE_STEPS, cncLatheState, GRINDER_T, GRINDER_STEPS, grinderState,
  makeCncSpindleHud, makeCncLatheHud, makeGrinderHud,
} from "./medviz.js";

// step label pill: canvas sized to the text so nothing is ever clipped at the pill edges (same helper as v47 mkLabel27)
function mkLabel26(parent, text, color, x, y, z, w = 0.22) {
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
const fadeLb26 = (arr, ph) => arr.forEach((l, i) => {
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
// open half-shell cylinder (cutaway) with axis along Y
function shell(r, h, seg = 48) {
  return new THREE.CylinderGeometry(r, r, h, seg, 1, true, Math.PI * 0.15, Math.PI * 1.25);
}
function shapeOf(pts) { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; }
// hexagonal bolt head
function bolt(K, id, parent, r = 0.005) { return own(K, id, new THREE.Mesh(cyl(r, r * 1.1, 6), K.mat(id, "dark")), parent); }
// flat extruded profile in the XY plane, thickness d along Z (centred)
function plate(pts, d) { return extrude(shapeOf(pts), d, 0.002); }
const lerp = (a, b, t) => a + (b - a) * t;
const c01 = (x) => Math.max(0, Math.min(1, x));

// ═══════════════════════════════════════════════════════════════════════════════
// #101 CNC 加工機主軸與 ATC 自動換刀庫 CNC Machining Spindle & ATC Tool Changer
// v47.1: authentic VMC C-frame, ribbed column, Z rails + ball screw, spindle-cartridge cutaway,
//        side-mounted 16-pocket drum magazine, 90° tool pot, cam box and S-shaped double arm.
// ═══════════════════════════════════════════════════════════════════════════════
export function buildCncSpindleAtc() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(-0.02, -0.04, 0); rootG.scale.setScalar(1.0); K.root.add(rootG);

  const steel = new THREE.MeshPhysicalMaterial({ color: 0xc9ced6, metalness: 1, roughness: 0.28 });
  const chrome = new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, metalness: 1, roughness: 0.14 });
  const cast = new THREE.MeshPhysicalMaterial({ color: 0x8b95a5, metalness: 0.6, roughness: 0.5 });
  const paint = new THREE.MeshPhysicalMaterial({ color: 0xd9dde2, metalness: 0.15, roughness: 0.55 });
  const paintDk = new THREE.MeshPhysicalMaterial({ color: 0xbfc6cf, metalness: 0.15, roughness: 0.6 });
  const basePaint = new THREE.MeshPhysicalMaterial({ color: 0x4b5563, metalness: 0.3, roughness: 0.55 });
  const headCast = new THREE.MeshPhysicalMaterial({ color: 0xcfd5dc, metalness: 0.35, roughness: 0.5 });
  const headCut = new THREE.MeshPhysicalMaterial({ color: 0xb9c2ce, metalness: 0.4, roughness: 0.45, transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide });
  const cartCut = new THREE.MeshPhysicalMaterial({ color: 0x9aa6b8, metalness: 0.7, roughness: 0.35, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide });
  const carbide = new THREE.MeshPhysicalMaterial({ color: 0xd4a72c, metalness: 0.9, roughness: 0.3 });
  const magMat = new THREE.MeshPhysicalMaterial({ color: 0x3b4a63, metalness: 0.5, roughness: 0.5 });
  const magCast = new THREE.MeshPhysicalMaterial({ color: 0x6b7a90, metalness: 0.5, roughness: 0.5 });
  const armMat = new THREE.MeshPhysicalMaterial({ color: 0xf97316, metalness: 0.4, roughness: 0.4 });
  const wayMat = new THREE.MeshPhysicalMaterial({ color: 0x3f4652, metalness: 0.9, roughness: 0.3 });
  const servoMat = new THREE.MeshPhysicalMaterial({ color: 0x1f2937, metalness: 0.4, roughness: 0.45 });
  const rollerMat = new THREE.MeshPhysicalMaterial({ color: 0xe5e7eb, metalness: 1, roughness: 0.12 });

  const SX = -0.05;          // spindle axis X
  const FL = -0.185;         // V-flange height of the tool in the spindle
  const PX = 0.27;           // waiting tool pot axis X
  const AX = (SX + PX) / 2;  // ATC arm pivot X
  const ARM_L = (PX - SX) / 2;

  // ── 8. frame: ribbed cast-iron C-frame base + column, Z rails, Z ball screw, saddle, T-slot table, vise ──
  const frG = K.group("frame"); rootG.add(frG);
  const pan = own(K, "frame", new THREE.Mesh(rbox(0.98, 0.02, 0.56, 0.006), basePaint), frG); pan.position.set(0.02, -0.405, 0.0);
  [-0.4, 0.44].forEach((x) => [-0.22, 0.22].forEach((z) => {
    const pad = own(K, "frame", new THREE.Mesh(cyl(0.024, 0.012, 16), K.mat("frame", "dark")), frG); pad.position.set(x, -0.424, z);
    const stud = own(K, "frame", new THREE.Mesh(cyl(0.007, 0.02, 8), steel), frG); stud.position.set(x, -0.41, z);
  }));
  // base casting (lower bed) with side ribs
  const bed = own(K, "frame", new THREE.Mesh(rbox(0.86, 0.1, 0.46, 0.01), paint), frG); bed.position.set(0.0, -0.345, 0.0);
  [-1, 1].forEach((s) => { for (let i = 0; i < 5; i++) { const rb = own(K, "frame", new THREE.Mesh(box(0.014, 0.08, 0.012), paintDk), frG); rb.position.set(-0.32 + i * 0.16, -0.345, s * 0.234); } });
  const chipTray = own(K, "frame", new THREE.Mesh(box(0.8, 0.012, 0.05), basePaint), frG); chipTray.position.set(0.0, -0.39, 0.25);
  // column: heavy ribbed casting at the rear
  const column = own(K, "frame", new THREE.Mesh(rbox(0.34, 0.74, 0.2, 0.012), paint), frG); column.position.set(-0.06, 0.075, -0.2);
  [-1, 1].forEach((s) => {
    for (let i = 0; i < 4; i++) { const rb = own(K, "frame", new THREE.Mesh(box(0.012, 0.62, 0.03), paintDk), frG); rb.position.set(-0.06 + s * 0.172, 0.06, -0.26 + i * 0.045); }
    const gus = own(K, "frame", new THREE.Mesh(plate([[0, 0], [0.2, 0], [0, 0.26]], 0.014), paintDk), frG); gus.rotation.y = Math.PI / 2; gus.position.set(-0.06 + s * 0.12, -0.295, -0.1);
  });
  const colTop = own(K, "frame", new THREE.Mesh(rbox(0.36, 0.03, 0.22, 0.006), paintDk), frG); colTop.position.set(-0.06, 0.455, -0.2);
  const colFront = -0.1; // column front face z
  // twin vertical Z-axis linear guide rails on the column front
  [-0.16, 0.04].forEach((x) => {
    const rail = own(K, "frame", new THREE.Mesh(box(0.022, 0.66, 0.016), wayMat), frG); rail.position.set(x, 0.06, colFront + 0.008);
    for (let i = 0; i < 11; i++) { const b = bolt(K, "frame", frG, 0.0035); b.rotation.x = Math.PI / 2; b.position.set(x, -0.24 + i * 0.06, colFront + 0.017); }
  });
  // Z-axis ball screw between the rails + top servo motor
  const zscrew = own(K, "frame", new THREE.Mesh(cyl(0.009, 0.62, 16), steel), frG); zscrew.position.set(SX, 0.06, colFront + 0.012);
  const zthr = own(K, "frame", new THREE.Mesh(helix(0.0105, 0.6, 30, 0.0018), chrome), frG); zthr.position.set(SX, -0.24, colFront + 0.012);
  const zbk1 = own(K, "frame", new THREE.Mesh(rbox(0.04, 0.03, 0.03, 0.004), wayMat), frG); zbk1.position.set(SX, 0.39, colFront + 0.014);
  const zbk2 = own(K, "frame", new THREE.Mesh(rbox(0.034, 0.024, 0.026, 0.004), wayMat), frG); zbk2.position.set(SX, -0.26, colFront + 0.014);
  const zmotor = own(K, "frame", new THREE.Mesh(rbox(0.05, 0.09, 0.05, 0.006), servoMat), frG); zmotor.position.set(SX, 0.515, colFront + 0.014);
  const zcoup = own(K, "frame", new THREE.Mesh(cyl(0.014, 0.03, 16), K.mat("frame", "orange")), frG); zcoup.position.set(SX, 0.45, colFront + 0.014);
  for (let i = 0; i < 6; i++) { const fin = own(K, "frame", new THREE.Mesh(box(0.054, 0.003, 0.054), servoMat), frG); fin.position.set(SX, 0.485 + i * 0.012, colFront + 0.014); }
  // Y-axis saddle on the base, X table on the saddle
  const saddle = own(K, "frame", new THREE.Mesh(rbox(0.5, 0.035, 0.34, 0.006), paintDk), frG); saddle.position.set(0.02, -0.278, 0.05);
  [-0.1, 0.2].forEach((z) => { const yr = own(K, "frame", new THREE.Mesh(box(0.018, 0.012, 0.4), wayMat), frG); yr.rotation.y = Math.PI / 2; yr.position.set(0.02, -0.29, z); });
  [-0.08, 0.14].forEach((z) => { const xr = own(K, "frame", new THREE.Mesh(box(0.56, 0.01, 0.016), wayMat), frG); xr.position.set(0.02, -0.256, z); });
  const table = own(K, "frame", new THREE.Mesh(rbox(0.6, 0.032, 0.26, 0.005), steel), frG); table.position.set(0.02, -0.235, 0.04);
  for (let i = 0; i < 5; i++) {
    const s = own(K, "frame", new THREE.Mesh(box(0.58, 0.006, 0.012), K.mat("frame", "dark")), frG); s.position.set(0.02, -0.218, -0.06 + i * 0.05);
    const lip = own(K, "frame", new THREE.Mesh(box(0.58, 0.003, 0.02), K.mat("frame", "dark")), frG); lip.position.set(0.02, -0.22, -0.06 + i * 0.05);
  }
  [-1, 1].forEach((s) => { const lip = own(K, "frame", new THREE.Mesh(box(0.012, 0.03, 0.26), cast), frG); lip.position.set(0.02 + s * 0.306, -0.232, 0.04); });
  // machine vise bolted to the T-slots + clamped metal billet
  const viseBase = own(K, "frame", new THREE.Mesh(rbox(0.26, 0.016, 0.15, 0.003), K.mat("frame", "dark")), frG); viseBase.position.set(SX, -0.211, -0.06);
  const fixedJaw = own(K, "frame", new THREE.Mesh(box(0.03, 0.05, 0.14), cast), frG); fixedJaw.position.set(SX - 0.1, -0.178, -0.06);
  const movingJaw = own(K, "frame", new THREE.Mesh(box(0.03, 0.05, 0.14), cast), frG); movingJaw.position.set(SX + 0.1, -0.178, -0.06);
  [-1, 1].forEach((s) => { const jp = own(K, "frame", new THREE.Mesh(box(0.006, 0.03, 0.13), steel), frG); jp.position.set(SX + s * 0.082, -0.172, -0.06); });
  const viseScrew = own(K, "frame", new THREE.Mesh(cyl(0.008, 0.07, 12), steel), frG); viseScrew.rotation.z = Math.PI / 2; viseScrew.position.set(SX + 0.15, -0.19, -0.06);
  const viseHandle = own(K, "frame", new THREE.Mesh(cyl(0.004, 0.06, 8), chrome), frG); viseHandle.position.set(SX + 0.185, -0.19, -0.06);
  [-1, 1].forEach((s) => { const b = bolt(K, "frame", frG, 0.006); b.position.set(SX + s * 0.12, -0.2, -0.0); });
  const work = own(K, "frame", new THREE.Mesh(rbox(0.134, 0.05, 0.11, 0.003), new THREE.MeshPhysicalMaterial({ color: 0xb9c2cf, metalness: 0.85, roughness: 0.32 })), frG); work.position.set(SX, -0.178, -0.06);
  const chips = [];
  for (let i = 0; i < 10; i++) { const c = glow(frG, new THREE.SphereGeometry(0.004, 6, 4), 0xfbbf24, 0); chips.push(c); }

  // ── 1. spindleHead: headstock casting on the Z rails (front cutaway) with cartridge & bearings ──
  const hdG = K.group("spindleHead"); rootG.add(hdG);
  const headG = new THREE.Group(); hdG.add(headG);
  // carriage plate + 4 linear guide blocks on the rails
  const carriage = own(K, "spindleHead", new THREE.Mesh(rbox(0.27, 0.3, 0.02, 0.004), cast), headG); carriage.position.set(SX, 0.12, colFront + 0.026);
  [-0.16, 0.04].forEach((x) => [-0.0, 0.22].forEach((y) => {
    const blk = own(K, "spindleHead", new THREE.Mesh(rbox(0.036, 0.04, 0.018, 0.003), wayMat), headG); blk.position.set(x, y, colFront + 0.02);
  }));
  const znut = own(K, "spindleHead", new THREE.Mesh(cyl(0.018, 0.04, 20), K.mat("spindleHead", "brass")), headG); znut.position.set(SX, 0.1, colFront + 0.012);
  // headstock casting: back wall, side walls, top & bottom (front left open = cutaway)
  const backWall = own(K, "spindleHead", new THREE.Mesh(rbox(0.19, 0.5, 0.018, 0.006), headCast), headG); backWall.position.set(SX, 0.1, -0.052);
  [-1, 1].forEach((s) => {
    const sw = own(K, "spindleHead", new THREE.Mesh(rbox(0.018, 0.5, 0.15, 0.006), headCast), headG); sw.position.set(SX + s * 0.086, 0.1, 0.02);
    for (let i = 0; i < 3; i++) { const rb = own(K, "spindleHead", new THREE.Mesh(box(0.008, 0.44, 0.012), paintDk), headG); rb.position.set(SX + s * 0.099, 0.1, -0.02 + i * 0.045); }
  });
  const topWall = own(K, "spindleHead", new THREE.Mesh(rbox(0.19, 0.02, 0.15, 0.005), headCast), headG); topWall.position.set(SX, 0.34, 0.02);
  const botWall = own(K, "spindleHead", new THREE.Mesh(rbox(0.19, 0.02, 0.15, 0.005), headCast), headG); botWall.position.set(SX, -0.04, 0.02);
  // spindle cartridge (quill) inside the head, transparent cutaway
  const cartridge = own(K, "spindleHead", new THREE.Mesh(shell(0.064, 0.44), cartCut), headG); cartridge.position.set(SX, 0.08, 0.02);
  const cartFlange = own(K, "spindleHead", new THREE.Mesh(cyl(0.076, 0.016, 40), cast), headG); cartFlange.position.set(SX, -0.025, 0.02);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3; const b = bolt(K, "spindleHead", headG, 0.004); b.position.set(SX + Math.cos(a) * 0.07, -0.015, 0.02 + Math.sin(a) * 0.07); }
  // angular-contact bearing pairs: top pair & bottom pair (outer race + balls)
  const ballGeo = new THREE.SphereGeometry(0.0055, 10, 8);
  [0.215, 0.185, -0.07, -0.1].forEach((y, k) => {
    const outer = own(K, "spindleHead", new THREE.Mesh(new THREE.TorusGeometry(0.053, 0.006, 8, 36), K.mat("spindleHead", "dark")), headG); outer.rotation.x = Math.PI / 2; outer.position.set(SX, y, 0.02);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; const bl = own(K, "spindleHead", new THREE.Mesh(ballGeo, rollerMat), headG); bl.position.set(SX + Math.cos(a) * 0.046, y + (k % 2 ? -0.002 : 0.002), 0.02 + Math.sin(a) * 0.046); }
  });
  [-1, 1].forEach((s) => { const sp = own(K, "spindleHead", new THREE.Mesh(cyl(0.058, 0.012, 32, 0.058, true), steel), headG); sp.position.set(SX, 0.2 + s * 0.0 - 0.0, 0.02); });
  const spacer = own(K, "spindleHead", new THREE.Mesh(cyl(0.05, 0.05, 32, 0.05, true), steel), headG); spacer.position.set(SX, -0.085, 0.02);
  // spindle motor on top of the head with coupling
  const motor = own(K, "spindleHead", new THREE.Mesh(rbox(0.1, 0.1, 0.1, 0.008), new THREE.MeshPhysicalMaterial({ color: 0x2563eb, metalness: 0.4, roughness: 0.45 })), headG); motor.position.set(SX, 0.405, 0.01);
  for (let i = 0; i < 5; i++) { const fin = own(K, "spindleHead", new THREE.Mesh(box(0.106, 0.003, 0.106), new THREE.MeshPhysicalMaterial({ color: 0x1d4ed8, roughness: 0.5 })), headG); fin.position.set(SX, 0.37 + i * 0.017, 0.01); }
  const mcoup = own(K, "spindleHead", new THREE.Mesh(cyl(0.022, 0.02, 20), K.mat("spindleHead", "orange")), headG); mcoup.position.set(SX, 0.345, 0.02);

  // ── 2. spindle: hollow spindle shaft with taper bore and drive keys ──
  const spG = K.group("spindle"); rootG.add(spG);
  const spindle = new THREE.Group(); spindle.position.x = SX; spG.add(spindle);
  const shaft = own(K, "spindle", new THREE.Mesh(cyl(0.04, 0.36, 32, 0.04, true), new THREE.MeshPhysicalMaterial({ color: 0xd9dde3, metalness: 1, roughness: 0.22, transparent: true, opacity: 0.5, side: THREE.DoubleSide })), spindle); shaft.position.set(0, 0.06, 0.02);
  const nose = own(K, "spindle", new THREE.Mesh(lathe([[0.018, -0.065], [0.052, -0.065], [0.052, -0.025], [0.04, -0.025]], 32), steel), spindle); nose.position.z = 0.02;
  const noseFace = own(K, "spindle", new THREE.Mesh(new THREE.RingGeometry(0.026, 0.05, 32), chrome), spindle); noseFace.rotation.x = Math.PI / 2; noseFace.position.set(0, -0.0655, 0.02);
  const taper = own(K, "spindle", new THREE.Mesh(cyl(0.026, 0.05, 24, 0.018, true), K.mat("spindle", "dark")), spindle); taper.position.set(0, -0.04, 0.02);
  [-1, 1].forEach((s) => { const dog = own(K, "spindle", new THREE.Mesh(box(0.012, 0.014, 0.016), steel), spindle); dog.position.set(s * 0.04, -0.072, 0.02); const kb = bolt(K, "spindle", spindle, 0.003); kb.position.set(s * 0.046, -0.05, 0.02); kb.rotation.z = Math.PI / 2; });
  const spinMark = own(K, "spindle", new THREE.Mesh(box(0.006, 0.1, 0.004), K.mat("spindle", "red")), spindle); spinMark.position.set(0.041, 0.08, 0.02);

  // ── 3. drawbar: drawbar rod + hydraulic/pneumatic unclamping cylinder at the top ──
  const dbG = K.group("drawbar"); rootG.add(dbG);
  const drawbar = new THREE.Group(); drawbar.position.set(SX, 0, 0.02); dbG.add(drawbar);
  const dbRod = own(K, "drawbar", new THREE.Mesh(cyl(0.007, 0.38, 12), chrome), drawbar); dbRod.position.y = 0.07;
  const piston = own(K, "drawbar", new THREE.Mesh(cyl(0.034, 0.018, 24), K.mat("drawbar", "orange")), drawbar); piston.position.y = 0.27;
  const pistonCyl = own(K, "drawbar", new THREE.Mesh(cyl(0.042, 0.06, 24, 0.042, true), new THREE.MeshPhysicalMaterial({ color: 0x64748b, metalness: 0.7, transparent: true, opacity: 0.4, side: THREE.DoubleSide })), dbG); pistonCyl.position.set(SX, 0.275, 0.02);
  const cylTop = own(K, "drawbar", new THREE.Mesh(cyl(0.044, 0.01, 24), K.mat("drawbar", "dark")), dbG); cylTop.position.set(SX, 0.308, 0.02);
  const cylBot = own(K, "drawbar", new THREE.Mesh(cyl(0.044, 0.01, 24), K.mat("drawbar", "dark")), dbG); cylBot.position.set(SX, 0.242, 0.02);
  [-1, 1].forEach((s) => { const port = own(K, "drawbar", new THREE.Mesh(cyl(0.005, 0.016, 8), K.mat("drawbar", "brass")), dbG); port.rotation.z = Math.PI / 2; port.position.set(SX + s * 0.048, 0.275 + s * 0.018, 0.02); });
  const hose = own(K, "drawbar", new THREE.Mesh(tube([[SX - 0.056, 0.293, 0.02], [SX - 0.08, 0.31, -0.01], [SX - 0.08, 0.36, -0.05], [SX - 0.05, 0.37, -0.07]], 0.004, 24), K.mat("drawbar", "black")), hdG);
  const oilGlow = glow(dbG, new THREE.CylinderGeometry(0.038, 0.038, 0.02, 20), 0xf59e0b, 0); oilGlow.position.set(SX, 0.29, 0.02);

  // ── 4. belleville: stack of disc springs around the drawbar ──
  const bvG = K.group("belleville"); rootG.add(bvG);
  const discs = [];
  for (let i = 0; i < 12; i++) {
    const up = i % 2 === 0;
    const d = own(K, "belleville", new THREE.Mesh(cyl(up ? 0.03 : 0.013, 0.011, 28, up ? 0.013 : 0.03, true), new THREE.MeshPhysicalMaterial({ color: 0x4b5563, metalness: 1, roughness: 0.35, side: THREE.DoubleSide })), bvG);
    d.position.set(SX, 0.1 + i * 0.011, 0.02); discs.push(d);
  }
  const bvGlow = glow(bvG, new THREE.CylinderGeometry(0.034, 0.034, 0.14, 20, 1, true), 0x22c55e, 0); bvGlow.position.set(SX, 0.16, 0.02);

  // BT40 toolholder builder: origin at the V-flange centre, taper + pull stud up, collet chuck + tool down
  function bt40(parent, id, o = {}) {
    const g = new THREE.Group(); parent.add(g);
    const flange = own(K, id, new THREE.Mesh(lathe([[0.02, -0.009], [0.0335, -0.009], [0.0335, -0.004], [0.029, -0.002], [0.029, 0.002], [0.0335, 0.004], [0.0335, 0.009], [0.02, 0.009]], 32), steel), g);
    [-1, 1].forEach((s) => { const nk = own(K, id, new THREE.Mesh(box(0.008, 0.018, 0.012), K.mat(id, "dark")), g); nk.position.set(s * 0.031, 0, 0); });
    const taperH = own(K, id, new THREE.Mesh(cyl(0.0223, 0.048, 28, 0.0318), chrome), g); taperH.position.y = 0.033;
    const stud = own(K, id, new THREE.Mesh(lathe([[0, 0.056], [0.0085, 0.056], [0.0085, 0.06], [0.005, 0.064], [0.005, 0.072], [0.0085, 0.076], [0.006, 0.08], [0, 0.08]], 16), K.mat(id, "brass")), g);
    const nut = own(K, id, new THREE.Mesh(cyl(0.025, 0.024, 28), steel), g); nut.position.y = -0.021;
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; const kn = own(K, id, new THREE.Mesh(box(0.002, 0.02, 0.002), K.mat(id, "dark")), g); kn.position.set(Math.cos(a) * 0.0252, -0.021, Math.sin(a) * 0.0252); }
    const tl = o.tool ?? "mill";
    if (tl === "mill") {
      const mill = own(K, id, new THREE.Mesh(cyl(0.008, 0.05, 16), carbide), g); mill.position.y = -0.058;
      for (let i = 0; i < 4; i++) { const fl = own(K, id, new THREE.Mesh(box(0.0022, 0.046, 0.003), K.mat(id, "dark")), g); const a = (i / 4) * TAU; fl.position.set(Math.cos(a) * 0.008, -0.058, Math.sin(a) * 0.008); fl.rotation.y = -a; fl.rotation.x = 0.35; }
    } else if (tl === "drill") {
      const dr = own(K, id, new THREE.Mesh(cyl(0.005, 0.06, 12, 0.005), chrome), g); dr.position.y = -0.063;
      const tip = own(K, id, new THREE.Mesh(cyl(0.005, 0.008, 12, 0.0005), chrome), g); tip.position.y = -0.097;
    } else {
      const sh = own(K, id, new THREE.Mesh(cyl(0.006, 0.03, 12), steel), g); sh.position.y = -0.048;
      const fm = own(K, id, new THREE.Mesh(cyl(0.018, 0.012, 20), carbide), g); fm.position.y = -0.069;
    }
    return g;
  }

  // ── 5. toolHolder: BT40 tool holder with pull stud, collet and end mill ──
  const thG = K.group("toolHolder"); rootG.add(thG);
  const holder = new THREE.Group(); thG.add(holder);
  holder.position.z = 0.02;
  bt40(holder, "toolHolder", { tool: "mill" });
  holder.position.y = FL + 0.10;
  // collet fingers at the drawbar end gripping the pull stud
  const fingers = [];
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU; const f = own(K, "toolHolder", new THREE.Mesh(box(0.004, 0.024, 0.008), steel), thG); f.position.set(SX + Math.cos(a) * 0.011, -0.118, 0.02 + Math.sin(a) * 0.011); f.rotation.y = -a; fingers.push({ f, a }); }
  const gripGlow = glow(thG, new THREE.TorusGeometry(0.014, 0.003, 6, 20), 0x22c55e, 0); gripGlow.rotation.x = Math.PI / 2; gripGlow.position.set(SX, -0.12, 0.02);

  // ── 7. magazine: side-mounted 16-pocket drum, 90° tool pot, cam box (built before arm so arm refs exist) ──
  const mgG = K.group("magazine"); rootG.add(mgG);
  const MX = 0.43, MY = 0.2, MZ = -0.1, MR = 0.15;
  // heavy side-mounted magazine casting bolted to the right side of the column
  const bracket = own(K, "magazine", new THREE.Mesh(rbox(0.2, 0.1, 0.12, 0.008), magCast), mgG); bracket.position.set(0.2, 0.24, -0.16);
  const brRib = own(K, "magazine", new THREE.Mesh(plate([[0, 0], [0.16, 0], [0.16, -0.14]], 0.014), magCast), mgG); brRib.position.set(0.2, 0.19, -0.16);
  for (let i = 0; i < 4; i++) { const b = bolt(K, "magazine", mgG, 0.006); b.rotation.z = Math.PI / 2; b.position.set(0.115, 0.21 + (i % 2) * 0.06, -0.19 + Math.floor(i / 2) * 0.06); }
  const magArm = own(K, "magazine", new THREE.Mesh(rbox(0.05, 0.05, 0.1, 0.006), magCast), mgG); magArm.position.set(MX, MY, -0.14);
  const mag = new THREE.Group(); mag.position.set(MX, MY, MZ); mgG.add(mag);
  const disc = own(K, "magazine", new THREE.Mesh(cyl(MR + 0.012, 0.016, 56), magMat), mag); disc.rotation.x = Math.PI / 2;
  const discRim = own(K, "magazine", new THREE.Mesh(new THREE.TorusGeometry(MR + 0.012, 0.006, 8, 56), magCast), mag); discRim.position.z = 0.008;
  const magHub = own(K, "magazine", new THREE.Mesh(cyl(0.03, 0.05, 24), steel), mag); magHub.rotation.x = Math.PI / 2; magHub.position.z = 0.012;
  const magMotor = own(K, "magazine", new THREE.Mesh(rbox(0.05, 0.05, 0.07, 0.006), servoMat), mgG); magMotor.position.set(MX, MY, -0.17);
  const NP = 16, pockets = [];
  const kinds = ["mill", "drill", "face"];
  for (let i = 0; i < NP; i++) {
    const a = (i / NP) * TAU;
    const pk = new THREE.Group(); pk.position.set(Math.cos(a) * MR, Math.sin(a) * MR, 0); mag.add(pk);
    const pot = own(K, "magazine", new THREE.Mesh(cyl(0.024, 0.05, 18, 0.024, true), K.mat("magazine", "dark")), pk); pot.rotation.x = Math.PI / 2; pot.position.z = 0.03;
    const key = own(K, "magazine", new THREE.Mesh(box(0.012, 0.03, 0.03), magCast), pk); key.position.set(-Math.cos(a) * 0.03, -Math.sin(a) * 0.03, 0.0);
    if (i !== 12) {
      const tg = bt40(pk, "magazine", { tool: kinds[i % 3] });
      tg.rotation.x = Math.PI / 2; tg.position.z = 0.012; tg.scale.setScalar(0.9);
    }
    pockets.push(pk);
  }
  // pivoting 90° tool pot at the change station (bottom-left of the drum), swung down vertical
  const potPiv = new THREE.Group(); potPiv.position.set(MX - 0.1, MY - MR - 0.02, MZ + 0.03); mgG.add(potPiv);
  const pivPin = own(K, "magazine", new THREE.Mesh(cyl(0.008, 0.05, 12), steel), mgG); pivPin.rotation.x = Math.PI / 2; pivPin.position.copy(potPiv.position);
  const potLink = own(K, "magazine", new THREE.Mesh(rbox(0.03, 0.07, 0.03, 0.005), magCast), potPiv); potLink.position.set(-0.03, -0.03, 0.07); potLink.rotation.z = -0.75;
  const potCyl = own(K, "magazine", new THREE.Mesh(cyl(0.03, 0.06, 20, 0.03, true), K.mat("magazine", "dark")), potPiv); potCyl.position.set(-0.06, -0.045, 0.09);
  const potCup = own(K, "magazine", new THREE.Mesh(cyl(0.036, 0.012, 20), magCast), potPiv); potCup.position.set(-0.06, -0.012, 0.09);
  const waitG = new THREE.Group(); mgG.add(waitG);
  bt40(waitG, "magazine", { tool: "drill" });
  waitG.position.set(PX, FL + 0.10, 0.02);
  const potCylAct = own(K, "magazine", new THREE.Mesh(cyl(0.012, 0.08, 12), K.mat("magazine", "dark")), mgG); potCylAct.position.set(MX - 0.02, MY - MR + 0.04, MZ - 0.02); potCylAct.rotation.z = 0.6;

  // ── 6. atcArm: cam box + double-ended S-shaped swing arm with grippers ──
  const armG = K.group("atcArm"); rootG.add(armG);
  // cam box housing mounted on the right side of the head / column
  const camBox = own(K, "atcArm", new THREE.Mesh(rbox(0.12, 0.13, 0.14, 0.01), magCast), armG); camBox.position.set(AX, 0.0, -0.1);
  const camMount = own(K, "atcArm", new THREE.Mesh(rbox(0.1, 0.08, 0.08, 0.008), magCast), armG); camMount.position.set(AX - 0.08, 0.04, -0.12);
  const camMotor = own(K, "atcArm", new THREE.Mesh(rbox(0.05, 0.05, 0.08, 0.006), servoMat), armG); camMotor.position.set(AX, 0.0, -0.21);
  const camCover = own(K, "atcArm", new THREE.Mesh(cyl(0.045, 0.006, 32), steel), armG); camCover.rotation.x = Math.PI / 2; camCover.position.set(AX, 0.0, -0.028);
  for (let i = 0; i < 4; i++) { const b = bolt(K, "atcArm", armG, 0.004); b.rotation.x = Math.PI / 2; const a = (i / 4) * TAU + 0.78; b.position.set(AX + Math.cos(a) * 0.052, Math.sin(a) * 0.052, -0.024); }
  const armShaft = own(K, "atcArm", new THREE.Mesh(cyl(0.014, 0.1, 20), steel), armG); armShaft.position.set(AX, -0.1, 0.02);
  const armPiv = new THREE.Group(); armPiv.position.set(AX, FL + 0.10, 0.02); armG.add(armPiv);
  const hub = own(K, "atcArm", new THREE.Mesh(cyl(0.026, 0.024, 24), armMat), armPiv); hub.position.z = 0.0;
  // S-shaped arm body in the horizontal plane
  const sShape = [];
  const NS = 24;
  for (let i = 0; i <= NS; i++) { const u = i / NS, x = -ARM_L + 2 * ARM_L * u; sShape.push([x, 0.022 * Math.sin(u * TAU) + 0.012]); }
  for (let i = NS; i >= 0; i--) { const u = i / NS, x = -ARM_L + 2 * ARM_L * u; sShape.push([x, 0.022 * Math.sin(u * TAU) - 0.012]); }
  const armBody = own(K, "atcArm", new THREE.Mesh(plate(sShape, 0.03), armMat), armPiv); armBody.rotation.x = Math.PI / 2;
  [-1, 1].forEach((s) => {
    const grip = own(K, "atcArm", new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.008, 8, 28, Math.PI * 1.45), steel), armPiv); grip.rotation.x = Math.PI / 2; grip.position.set(s * ARM_L, 0, 0); grip.rotation.z = s > 0 ? -Math.PI * 0.72 : Math.PI * 0.28;
    const finger = own(K, "atcArm", new THREE.Mesh(box(0.012, 0.012, 0.018), K.mat("atcArm", "dark")), armPiv); finger.position.set(s * (ARM_L + 0.036), 0, 0.012);
    const boss = own(K, "atcArm", new THREE.Mesh(cyl(0.014, 0.018, 16), armMat), armPiv); boss.position.set(s * ARM_L, 0, 0);
  });
  const armGlow = glow(armPiv, new THREE.TorusGeometry(0.04, 0.004, 6, 24), 0xf97316, 0); armGlow.rotation.x = Math.PI / 2;

  const lb = [
    mkLabel26(K.root, "SPINDLE SPINS · CUTTING", "#38bdf8", -0.24, 0.3, 0.1, 0.2),
    mkLabel26(K.root, "PISTON PUSHES DRAWBAR DOWN", "#f59e0b", -0.24, 0.32, 0.1, 0.2),
    mkLabel26(K.root, "BELLEVILLE SPRINGS COMPRESS", "#22c55e", -0.24, 0.3, 0.1, 0.2),
    mkLabel26(K.root, "SWING ARM SWAPS THE TOOLS", "#f97316", 0.2, 0.36, 0.12, 0.2),
    mkLabel26(K.root, "SPRINGS PULL · COLLET GRIPS", "#22c55e", -0.24, 0.28, 0.1, 0.2),
    mkLabel26(K.root, "MAGAZINE INDEXES NEXT TOOL", "#a855f7", 0.36, 0.42, 0.08, 0.2),
  ];

  const hud = makeCncSpindleHud();
  const CAMS = [
    [[0.06, 0.0, 0.0], 0.66, [0.35, 0.26, 0.9]],
    [[-0.02, 0.08, 0.0], 0.54, [0.3, 0.18, 0.94]],
    [[-0.02, 0.08, 0.0], 0.52, [-0.3, 0.16, 0.94]],
    [[0.1, -0.1, 0.02], 0.52, [0.24, 0.5, 0.83]],
    [[-0.02, 0.0, 0.0], 0.54, [-0.25, 0.16, 0.95]],
    [[0.1, 0.02, 0.0], 0.68, [0.4, 0.28, 0.87]],
  ];

  // tool-change choreography: which gripper carries which tool
  const spinPos = new THREE.Vector3(SX, FL + 0.10, 0.02), potPos = new THREE.Vector3(PX, FL + 0.10, 0.02);
  const gripAt = (side, rot, down, out) => out.set(AX + side * ARM_L * Math.cos(rot), FL + 0.10 - down * 0.05, 0.02 - side * ARM_L * Math.sin(rot));
  const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();

  return {
    K, closeup: "belleville", closeDir: [0.6, 0.2, 2.2], steps: CNCSPINDLE_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      spindleHead: [0, 0.02, -0.05], spindle: [-0.06, 0, 0], drawbar: [0, 0.07, 0], belleville: [0.05, 0.03, 0.03],
      toolHolder: [0, -0.07, 0], atcArm: [0.02, -0.05, 0.05], magazine: [0.07, 0.02, 0], frame: [0, -0.04, -0.02],
    },
    animate(t) {
      const p = t % CNCSPINDLE_T, S = cncSpindleState(p), ph = S.ph;
      spindle.rotation.y = S.spin;
      spinMark.rotation.y = 0;
      const carried = S.carry;
      // tools: holder starts in the spindle; in step 4 the arm carries both tools and swaps them
      let hPos = tmpA, wPos = tmpB;
      if (ph === 3) {
        gripAt(-1, S.armRot, S.armDown, hPos);   // spindle-side gripper carries the old tool
        gripAt(1, S.armRot, S.armDown, wPos);    // pot-side gripper carries the new tool
      } else if (ph >= 4) { hPos.copy(potPos); wPos.copy(spinPos); }
      else { hPos.copy(spinPos); wPos.copy(potPos); }
      holder.position.copy(hPos);
      waitG.position.copy(wPos);
      const inSpindle = (v) => Math.abs(v.x - SX) < 0.01;
      holder.rotation.y = inSpindle(hPos) ? S.spin * (1 - carried) : 0;
      waitG.rotation.y = inSpindle(wPos) ? S.spin : 0;
      fingers.forEach(({ f, a }) => { const o = S.unclamp * 0.004; f.position.set(SX + Math.cos(a) * (0.011 + o), -0.118 - S.drawbar * 0.004, 0.02 + Math.sin(a) * (0.011 + o)); });
      drawbar.position.y = -S.drawbar * 0.012;
      discs.forEach((d, i) => { d.position.y = 0.1 + i * 0.011 * (1 - S.drawbar * 0.18); d.scale.y = 1 - S.drawbar * 0.18; });
      piston.position.y = 0.27 - S.drawbar * 0.012;
      oilGlow.material.opacity = S.drawbar * 0.6;
      bvGlow.material.opacity = (ph === 2 || ph === 4 ? 0.5 : 0.08) * (0.5 + 0.5 * S.drawbar) + (ph === 4 ? 0.2 : 0);
      gripGlow.material.opacity = S.unclamp < 0.5 && ph !== 3 ? 0.6 : 0.0;
      armPiv.rotation.y = S.armRot;
      armPiv.position.y = FL + 0.10 - S.armDown * 0.05;
      armShaft.scale.y = 1 + S.armDown * 0.5; armShaft.position.y = -0.1 - S.armDown * 0.025;
      armGlow.material.opacity = ph === 3 ? 0.7 : 0;
      mag.rotation.z = -S.magRot * (10 / 16);
      chips.forEach((c, i) => {
        const k = (t * 0.9 + i / 10) % 1;
        c.position.set(SX + Math.cos(i * 2.1) * (0.012 + k * 0.06), -0.15 + Math.sin(k * Math.PI) * 0.03 - k * 0.02, 0.04 + Math.sin(i * 2.1) * (0.012 + k * 0.06));
        c.material.opacity = S.cutting * (1 - k) * 0.9;
      });
      setEm(carbide, [0.3, 0.2, 0.02], S.cutting * 0.4);
      fadeLb26(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #102 CNC 車床三爪連動卡盤與伺服刀塔 CNC Lathe 3-Jaw Scroll Chuck & Servo Turret
// v47.1: slant-bed casting on leveling feet, chip pan, guideways + ball screw, headstock cutaway
//        with belt-driven spindle & rear hydraulic cylinder, scroll-chuck cutaway, 8-station servo turret.
// ═══════════════════════════════════════════════════════════════════════════════
export function buildCncLatheChuck() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0.0, -0.02, 0); rootG.scale.setScalar(1.0); K.root.add(rootG);

  const steel = new THREE.MeshPhysicalMaterial({ color: 0xc9ced6, metalness: 1, roughness: 0.26 });
  const chrome = new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, metalness: 1, roughness: 0.14 });
  const cast = new THREE.MeshPhysicalMaterial({ color: 0x6b7a8f, metalness: 0.6, roughness: 0.5 });
  const bedPaint = new THREE.MeshPhysicalMaterial({ color: 0x5d6b7e, metalness: 0.35, roughness: 0.55 });
  const bedRib = new THREE.MeshPhysicalMaterial({ color: 0x4b586a, metalness: 0.35, roughness: 0.6 });
  const hsPaint = new THREE.MeshPhysicalMaterial({ color: 0xdfe3e8, metalness: 0.15, roughness: 0.55 });
  const chuckMat = new THREE.MeshPhysicalMaterial({ color: 0xb8bec8, metalness: 1, roughness: 0.3 });
  const cutMat = new THREE.MeshPhysicalMaterial({ color: 0xc3cad4, metalness: 0.9, roughness: 0.32, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide });
  const hsCut = new THREE.MeshPhysicalMaterial({ color: 0xd6dbe2, metalness: 0.3, roughness: 0.5, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide });
  const workMat = new THREE.MeshPhysicalMaterial({ color: 0xd6a94e, metalness: 1, roughness: 0.3 });
  const wayMat = new THREE.MeshPhysicalMaterial({ color: 0x3f4652, metalness: 0.9, roughness: 0.3 });
  const turretMat = new THREE.MeshPhysicalMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.4 });
  const servoMat = new THREE.MeshPhysicalMaterial({ color: 0x1f2937, metalness: 0.4, roughness: 0.45 });
  const AX = -0.1; // spindle axis height
  const SL = Math.PI / 4; // 45° slant

  // ── 8. bed: 45° slant-bed casting, chip pan, leveling feet, guideways, ball screw, carriage, tailstock ──
  const bdG = K.group("bed"); rootG.add(bdG);
  const pan = own(K, "bed", new THREE.Mesh(rbox(1.0, 0.025, 0.5, 0.006), new THREE.MeshPhysicalMaterial({ color: 0x374151, metalness: 0.4, roughness: 0.6 })), bdG); pan.position.set(0.0, -0.4, 0.02);
  const panLipF = own(K, "bed", new THREE.Mesh(box(1.0, 0.04, 0.01), new THREE.MeshPhysicalMaterial({ color: 0x374151, roughness: 0.6 })), bdG); panLipF.position.set(0, -0.375, 0.27);
  [-0.44, 0.44].forEach((x) => [-0.18, 0.2].forEach((z) => {
    const pad = own(K, "bed", new THREE.Mesh(cyl(0.026, 0.012, 16), K.mat("bed", "dark")), bdG); pad.position.set(x, -0.42, z);
    const stud = own(K, "bed", new THREE.Mesh(cyl(0.008, 0.03, 8), steel), bdG); stud.position.set(x, -0.402, z);
  }));
  // chip pan / base casting
  const chipBase = own(K, "bed", new THREE.Mesh(rbox(0.94, 0.07, 0.42, 0.01), bedRib), bdG); chipBase.position.set(0.0, -0.35, 0.0);
  // slant bed: heavy casting whose front face is inclined 45°, rising toward the back (behind the spindle axis)
  const bedProf = [[0.02, -0.315], [0.42, -0.315], [0.42, 0.1], [0.32, 0.1], [0.02, -0.2]];
  const bed = own(K, "bed", new THREE.Mesh(plate(bedProf, 0.9), bedPaint), bdG); bed.rotation.y = Math.PI / 2; bed.position.set(0.0, 0, 0);
  // slant face: point on face. profile line from (-0.2,-0.2) to (0.1,0.1) in (z, y).
  // local plate coords: shape XY -> after rotation.y PI/2: shape x -> -z? rotation.y +90: (x,y,z) -> (z, y, -x). So shape x becomes -world z.
  // Use a group rotated about X instead for the slant plane to avoid confusion: build ways as boxes rotated about X by -45°.
  const slantG = new THREE.Group(); slantG.rotation.x = -SL; bdG.add(slantG);
  // place slantG origin on the slant face midpoint
  slantG.position.set(0, -0.05, -0.31);
  [-0.1, 0.1].forEach((v) => {
    const gw = own(K, "bed", new THREE.Mesh(box(0.86, 0.014, 0.026), wayMat), slantG); gw.position.set(0.02, 0.007, v);
    for (let i = 0; i < 12; i++) { const b = bolt(K, "bed", slantG, 0.0032); b.position.set(-0.38 + i * 0.072, 0.015, v); }
  });
  const zscrew = own(K, "bed", new THREE.Mesh(cyl(0.008, 0.8, 14), steel), slantG); zscrew.rotation.z = Math.PI / 2; zscrew.position.set(0.02, 0.012, 0.0);
  const zthr = own(K, "bed", new THREE.Mesh(helix(0.0095, 0.78, 36, 0.0016), chrome), slantG); zthr.rotation.z = -Math.PI / 2; zthr.position.set(-0.37, 0.012, 0.0);
  const zservo = own(K, "bed", new THREE.Mesh(rbox(0.06, 0.05, 0.05, 0.006), servoMat), slantG); zservo.position.set(0.47, 0.02, 0.0);
  // Z carriage sliding on the slant ways
  const carriage = new THREE.Group(); slantG.add(carriage); carriage.position.set(0.2, 0.014, 0);
  const carr = own(K, "bed", new THREE.Mesh(rbox(0.2, 0.03, 0.27, 0.005), new THREE.MeshPhysicalMaterial({ color: 0x475569, metalness: 0.6, roughness: 0.5 })), carriage); carr.position.y = 0.015;
  const znut = own(K, "bed", new THREE.Mesh(cyl(0.016, 0.04, 16), K.mat("bed", "brass")), carriage); znut.rotation.z = Math.PI / 2; znut.position.set(0, -0.002, 0);
  // X cross-slide on the carriage (moves along the slant, perpendicular to spindle)
  const cross = own(K, "bed", new THREE.Mesh(rbox(0.15, 0.026, 0.2, 0.004), new THREE.MeshPhysicalMaterial({ color: 0x56637a, metalness: 0.6, roughness: 0.5 })), carriage); cross.position.set(0.0, 0.043, -0.01);
  [-0.07, 0.07].forEach((x) => { const xw = own(K, "bed", new THREE.Mesh(box(0.016, 0.008, 0.22), wayMat), carriage); xw.position.set(x, 0.034, -0.01); });
  const xservo = own(K, "bed", new THREE.Mesh(rbox(0.045, 0.045, 0.07, 0.005), servoMat), carriage); xservo.position.set(0.0, 0.05, -0.17);
  // telescopic way covers along Z
  [[-0.36, 0.08], [0.33, 0.1]].forEach(([x, w]) => { for (let i = 0; i < 4; i++) { const cv = own(K, "bed", new THREE.Mesh(box(w / 4, 0.012, 0.25), steel), slantG); cv.position.set(x + (i - 1.5) * (w / 4) * 0.8, 0.02 + i * 0.002, 0); } });
  // tailstock on the lower ways
  const tail = own(K, "bed", new THREE.Mesh(rbox(0.08, 0.07, 0.1, 0.008), cast), slantG); tail.position.set(0.38, 0.045, 0.1);
  const tailBody = own(K, "bed", new THREE.Mesh(cyl(0.026, 0.08, 20), cast), slantG); tailBody.rotation.z = Math.PI / 2; tailBody.position.set(0.38, 0.0, 0.1);
  const tailQ = own(K, "bed", new THREE.Mesh(cyl(0.011, 0.06, 12), steel), bdG); tailQ.rotation.z = Math.PI / 2; tailQ.position.set(0.31, AX, 0.1);
  const tailTip = own(K, "bed", new THREE.Mesh(cyl(0.011, 0.025, 12, 0.001), steel), bdG); tailTip.rotation.z = Math.PI / 2; tailTip.position.set(0.268, AX, 0.1);

  // ── 1. headstock: housing (front cutaway), main spindle, belt-driven motor, rear hydraulic cylinder ──
  const hsG = K.group("headstock"); hsG.position.z = 0.1; rootG.add(hsG);
  const hsBack = own(K, "headstock", new THREE.Mesh(rbox(0.22, 0.3, 0.016, 0.008), hsPaint), hsG); hsBack.position.set(-0.37, -0.06, -0.15);
  const hsLeft = own(K, "headstock", new THREE.Mesh(rbox(0.016, 0.3, 0.28, 0.008), hsPaint), hsG); hsLeft.position.set(-0.472, -0.06, -0.01);
  const hsTop = own(K, "headstock", new THREE.Mesh(rbox(0.22, 0.016, 0.28, 0.006), hsPaint), hsG); hsTop.position.set(-0.37, 0.082, -0.01);
  const hsBot = own(K, "headstock", new THREE.Mesh(rbox(0.22, 0.016, 0.28, 0.006), hsPaint), hsG); hsBot.position.set(-0.37, -0.202, -0.01);
  const hsRight = own(K, "headstock", new THREE.Mesh(rbox(0.016, 0.3, 0.28, 0.008), hsPaint), hsG); hsRight.position.set(-0.268, -0.06, -0.01);
  const hsFront = own(K, "headstock", new THREE.Mesh(box(0.19, 0.27, 0.003), hsCut), hsG); hsFront.position.set(-0.37, -0.06, 0.128);
  const hsBase = own(K, "headstock", new THREE.Mesh(rbox(0.24, 0.1, 0.3, 0.008), bedPaint), hsG); hsBase.position.set(-0.37, -0.26, -0.02);
  // main spindle
  const msp = own(K, "headstock", new THREE.Mesh(cyl(0.034, 0.2, 28, 0.034, true), steel), hsG); msp.rotation.z = Math.PI / 2; msp.position.set(-0.37, AX, 0);
  [-0.44, -0.3].forEach((x) => {
    const br = own(K, "headstock", new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.008, 8, 32), K.mat("headstock", "dark")), hsG); br.rotation.y = Math.PI / 2; br.position.set(x, AX, 0);
  });
  const spNose = own(K, "headstock", new THREE.Mesh(lathe([[0.03, 0], [0.058, 0], [0.058, 0.018], [0.046, 0.026], [0.03, 0.026]], 32), steel), hsG); spNose.rotation.z = -Math.PI / 2; spNose.position.set(-0.262, AX, 0);
  // spindle pulley + multi-V belt up to the motor
  const pulley = own(K, "headstock", new THREE.Mesh(cyl(0.05, 0.03, 32), cast), hsG); pulley.rotation.z = Math.PI / 2; pulley.position.set(-0.41, AX, 0);
  for (let i = 0; i < 4; i++) { const vg = own(K, "headstock", new THREE.Mesh(new THREE.TorusGeometry(0.0505, 0.0018, 4, 32), K.mat("headstock", "dark")), hsG); vg.rotation.y = Math.PI / 2; vg.position.set(-0.421 + i * 0.007, AX, 0); }
  const motor = own(K, "headstock", new THREE.Mesh(cyl(0.042, 0.11, 24), new THREE.MeshPhysicalMaterial({ color: 0x2563eb, metalness: 0.4, roughness: 0.45 })), hsG); motor.rotation.z = Math.PI / 2; motor.position.set(-0.38, 0.035, -0.07);
  for (let i = 0; i < 8; i++) { const fin = own(K, "headstock", new THREE.Mesh(box(0.1, 0.05, 0.003), new THREE.MeshPhysicalMaterial({ color: 0x1d4ed8, roughness: 0.5 })), hsG); fin.rotation.x = (i / 8) * Math.PI; fin.position.set(-0.38, 0.035, -0.07); }
  const mPulley = own(K, "headstock", new THREE.Mesh(cyl(0.032, 0.03, 28), cast), hsG); mPulley.rotation.z = Math.PI / 2; mPulley.position.set(-0.41, 0.035, -0.07);
  const beltMat = K.mat("headstock", "black");
  const beltA = own(K, "headstock", new THREE.Mesh(box(0.026, 0.15, 0.004), beltMat), hsG); beltA.position.set(-0.41, -0.033, 0.043); beltA.rotation.x = 0.47;
  const beltB = own(K, "headstock", new THREE.Mesh(box(0.026, 0.15, 0.004), beltMat), hsG); beltB.position.set(-0.41, -0.033, -0.113); beltB.rotation.x = -0.47;
  const beltTop = own(K, "headstock", new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.003, 6, 24, Math.PI), beltMat), hsG); beltTop.rotation.y = Math.PI / 2; beltTop.position.set(-0.41, 0.035, -0.07);
  const beltBot = own(K, "headstock", new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.003, 6, 24, Math.PI), beltMat), hsG); beltBot.rotation.y = Math.PI / 2; beltBot.rotation.x = Math.PI; beltBot.position.set(-0.41, AX, 0);
  // hydraulic rotary actuator at the rear of the spindle
  const hyd = own(K, "headstock", new THREE.Mesh(cyl(0.046, 0.06, 28), new THREE.MeshPhysicalMaterial({ color: 0x475569, metalness: 0.8, roughness: 0.35 })), hsG); hyd.rotation.z = Math.PI / 2; hyd.position.set(-0.51, AX, 0);
  const hydCap = own(K, "headstock", new THREE.Mesh(cyl(0.03, 0.02, 20), K.mat("headstock", "dark")), hsG); hydCap.rotation.z = Math.PI / 2; hydCap.position.set(-0.55, AX, 0);
  [-1, 1].forEach((s) => { const hp = own(K, "headstock", new THREE.Mesh(tube([[-0.53, AX + s * 0.03, 0.03], [-0.56, AX + s * 0.06, 0.08], [-0.5, AX + s * 0.1, 0.12]], 0.004, 16), K.mat("headstock", "black")), hsG); });
  const drawTube = own(K, "headstock", new THREE.Mesh(cyl(0.02, 0.05, 16, 0.02, true), chrome), hsG); drawTube.rotation.z = Math.PI / 2; drawTube.position.set(-0.475, AX, 0);

  // ── 2. chuckBody: chuck body (cutaway) ──
  const cbG = K.group("chuckBody"); rootG.add(cbG);
  const chuck = new THREE.Group(); chuck.position.set(-0.19, AX,0.1); cbG.add(chuck);
  const body = own(K, "chuckBody", new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 48, 1, true, Math.PI * 0.1, Math.PI * 1.3), cutMat), chuck); body.rotation.z = Math.PI / 2;
  const back = own(K, "chuckBody", new THREE.Mesh(cyl(0.13, 0.012, 48), chuckMat), chuck); back.rotation.z = Math.PI / 2; back.position.x = -0.04;
  const adapter = own(K, "chuckBody", new THREE.Mesh(cyl(0.075, 0.02, 32), cast), chuck); adapter.rotation.z = Math.PI / 2; adapter.position.x = -0.056;
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; const b = bolt(K, "chuckBody", chuck, 0.005); b.rotation.z = Math.PI / 2; b.position.set(-0.048, Math.cos(a) * 0.095, Math.sin(a) * 0.095); }
  const rim = own(K, "chuckBody", new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.006, 8, 48), chuckMat), chuck); rim.rotation.y = Math.PI / 2; rim.position.x = 0.04;
  const face = own(K, "chuckBody", new THREE.Mesh(new THREE.RingGeometry(0.03, 0.128, 48, 1, Math.PI * 0.1, Math.PI * 1.3), chuckMat), chuck); face.rotation.y = Math.PI / 2; face.position.x = 0.041;
  // jaw guide slots on the face
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + Math.PI / 2; const slot = own(K, "chuckBody", new THREE.Mesh(box(0.003, 0.09, 0.03), K.mat("chuckBody", "dark")), chuck); slot.position.set(0.0425, Math.cos(a) * 0.08, Math.sin(a) * 0.08); slot.rotation.x = a; }
  // pinion sockets with square key holes
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5; const pin = own(K, "chuckBody", new THREE.Mesh(cyl(0.012, 0.014, 16), steel), chuck); pin.rotation.z = Math.PI / 2; pin.position.set(0.0, Math.cos(a) * 0.128, Math.sin(a) * 0.128); const sq = own(K, "chuckBody", new THREE.Mesh(box(0.016, 0.007, 0.007), K.mat("chuckBody", "black")), chuck); sq.position.copy(pin.position); sq.rotation.x = a; }

  // ── 3. scrollPlate: scroll plate with spiral groove and pinion bevel gear ──
  const scG = K.group("scrollPlate"); rootG.add(scG);
  const scroll = new THREE.Group(); scroll.position.set(-0.2, AX,0.1); scG.add(scroll);
  const plateS = own(K, "scrollPlate", new THREE.Mesh(cyl(0.1, 0.012, 40), K.mat("scrollPlate", "dark")), scroll); plateS.rotation.z = Math.PI / 2;
  const spiralPts = [];
  for (let i = 0; i <= 120; i++) { const f = i / 120, a = f * TAU * 3.2, r = 0.025 + f * 0.07; spiralPts.push([0.007, Math.cos(a) * r, Math.sin(a) * r]); }
  const spiral = own(K, "scrollPlate", new THREE.Mesh(tube(spiralPts, 0.0025, 160), K.mat("scrollPlate", "brass")), scroll);
  const bevel = own(K, "scrollPlate", new THREE.Mesh(gear(36, 0.0028, 0.01, { hole: 0.02 }), steel), scroll); bevel.rotation.z = Math.PI / 2; bevel.position.x = -0.012;
  // pinion bevel gear meshing with the scroll's back teeth
  const pinion = own(K, "scrollPlate", new THREE.Mesh(gear(12, 0.0028, 0.012, { hole: 0.004 }), steel), chuck); pinion.position.set(-0.026, 0.112, 0);
  const scrollGlow = glow(scroll, new THREE.TorusGeometry(0.1, 0.004, 6, 40), 0xf59e0b, 0); scrollGlow.rotation.y = Math.PI / 2;

  // ── 4. jaws: three synchronized stepped hard master/top jaws with serrations ──
  const jwG = K.group("jaws"); rootG.add(jwG);
  const jawsG = new THREE.Group(); jawsG.position.set(-0.19, AX,0.1); jwG.add(jawsG);
  const jaws = [];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + Math.PI / 2;
    const j = new THREE.Group(); j.rotation.x = a; jawsG.add(j);
    const master = own(K, "jaws", new THREE.Mesh(box(0.034, 0.05, 0.028), steel), j); master.position.set(0.05, 0.07, 0);
    for (let k = 0; k < 4; k++) { const ser = own(K, "jaws", new THREE.Mesh(box(0.03, 0.003, 0.03), K.mat("jaws", "dark")), j); ser.position.set(0.052, 0.052 + k * 0.0, 0); ser.position.x = 0.068; ser.position.y = 0.054 + k * 0.009; }
    const top = own(K, "jaws", new THREE.Mesh(box(0.03, 0.03, 0.03), chrome), j); top.position.set(0.084, 0.062, 0);
    const step1 = own(K, "jaws", new THREE.Mesh(box(0.014, 0.014, 0.031), chrome), j); step1.position.set(0.078, 0.044, 0);
    for (let k = 0; k < 2; k++) { const sb = bolt(K, "jaws", j, 0.0035); sb.rotation.z = Math.PI / 2; sb.position.set(0.1, 0.056 + k * 0.014, 0); }
    jaws.push(j);
  }

  // ── 5. workpiece: stepped brass bar being turned ──
  const wpG = K.group("workpiece"); rootG.add(wpG);
  const wp = new THREE.Group(); wp.position.set(-0.14, AX,0.1); wpG.add(wp);
  const bar = own(K, "workpiece", new THREE.Mesh(cyl(0.03, 0.26, 32), workMat), wp); bar.rotation.z = Math.PI / 2; bar.position.x = 0.13;
  const turned = own(K, "workpiece", new THREE.Mesh(cyl(0.022, 0.1, 32), new THREE.MeshPhysicalMaterial({ color: 0xf0c766, metalness: 1, roughness: 0.18 })), wp); turned.rotation.z = Math.PI / 2; turned.position.x = 0.21;
  const barEnd = own(K, "workpiece", new THREE.Mesh(cyl(0.004, 0.003, 12), K.mat("workpiece", "dark")), wp); barEnd.rotation.z = Math.PI / 2; barEnd.position.x = 0.261;
  const chips = [];
  for (let i = 0; i < 8; i++) chips.push(glow(wpG, new THREE.TorusGeometry(0.006, 0.0015, 4, 10), 0xfbbf24, 0));

  // ── 6. turret: 8-station servo turret on the X cross-slide with Curvic coupling ──
  const trG = K.group("turret"); rootG.add(trG);
  const turretMount = new THREE.Group(); trG.add(turretMount);
  turretMount.position.copy(cross.getWorldPosition(new THREE.Vector3()));
  // compute cross slide world position: slantG rotated, carriage offset
  rootG.updateMatrixWorld(true);
  const cw = new THREE.Vector3(); cross.getWorldPosition(cw); rootG.worldToLocal(cw);
  turretMount.position.set(cw.x, AX - 0.012, 0.1);
  // bracket tying the turret housing to the X cross-slide on the slant
  const tBase = own(K, "turret", new THREE.Mesh(rbox(0.16, 0.03, 0.2, 0.005), turretMat), turretMount); tBase.position.set(0, -0.005, -0.04);
  {
    const cw2 = cw.clone(); turretMount.worldToLocal(cw2);
    const slideMat = new THREE.MeshPhysicalMaterial({ color: 0x56637a, metalness: 0.6, roughness: 0.5 });
    rod(turretMount, K, "turret", [0, cw2.y + 0.03, cw2.z], [0, -0.005, -0.1], 0.055, slideMat, 4);
  }
  const turretSlide = new THREE.Group(); turretMount.add(turretSlide);
  // turret housing sitting on the cross slide, axis along Z (disc facing operator)
  const tHouse = own(K, "turret", new THREE.Mesh(rbox(0.17, 0.17, 0.1, 0.012), turretMat), turretSlide); tHouse.position.set(0, 0.1, -0.02);
  const turret = new THREE.Group(); turretSlide.add(turret);
  const tBody = own(K, "turret", new THREE.Mesh(cyl(0.1, 0.05, 8), new THREE.MeshPhysicalMaterial({ color: 0x475569, metalness: 0.8, roughness: 0.35 })), turret); tBody.rotation.x = Math.PI / 2; tBody.rotation.z = Math.PI / 8; tBody.position.z = 0.035;
  const tFace = own(K, "turret", new THREE.Mesh(cyl(0.04, 0.056, 24), steel), turret); tFace.rotation.x = Math.PI / 2; tFace.position.z = 0.035;
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + Math.PI / 8; const b = bolt(K, "turret", turret, 0.004); b.rotation.x = Math.PI / 2; b.position.set(Math.cos(a) * 0.03, Math.sin(a) * 0.03, 0.064); }
  const servo = own(K, "turret", new THREE.Mesh(rbox(0.06, 0.06, 0.1, 0.006), new THREE.MeshPhysicalMaterial({ color: 0x2563eb, metalness: 0.4, roughness: 0.45 })), turretSlide); servo.position.set(0, 0.1, -0.12);
  for (let i = 0; i < 5; i++) { const fin = own(K, "turret", new THREE.Mesh(box(0.064, 0.064, 0.003), new THREE.MeshPhysicalMaterial({ color: 0x1d4ed8, roughness: 0.5 })), turretSlide); fin.position.set(0, 0.1, -0.15 + i * 0.014); }
  // Curvic coupling: fixed ring on housing + moving ring on disc
  const curvicFixed = own(K, "turret", new THREE.Mesh(gear(32, 0.0026, 0.008, { hole: 0.03 }), K.mat("turret", "brass")), turretSlide); curvicFixed.position.z = -0.004;
  const coupling = own(K, "turret", new THREE.Mesh(gear(32, 0.0026, 0.008, { hole: 0.03 }), steel), turret); coupling.position.z = 0.006;
  const lockGlow = glow(turretSlide, new THREE.TorusGeometry(0.1, 0.004, 6, 40), 0x22c55e, 0); lockGlow.position.z = 0.062;

  // ── 7. tools: external turning holders with triangular inserts + axial boring bars on 8 stations ──
  const tlG = K.group("tools"); rootG.add(tlG);
  const toolsG = new THREE.Group(); turretSlide.add(toolsG);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const ca = Math.cos(a), sa = Math.sin(a);
    if (i % 2 === 0) {
      // external turning tool holder, radial
      const holder = own(K, "tools", new THREE.Mesh(box(0.024, 0.05, 0.024), K.mat("tools", "dark")), toolsG);
      holder.position.set(ca * 0.118, sa * 0.118, 0.035); holder.rotation.z = a - Math.PI / 2;
      const shank = own(K, "tools", new THREE.Mesh(box(0.016, 0.03, 0.016), steel), toolsG);
      shank.position.set(ca * 0.15, sa * 0.15, 0.035); shank.rotation.z = a - Math.PI / 2;
      const ins = own(K, "tools", new THREE.Mesh(cyl(0.008, 0.004, 3), carbideOr(i)), toolsG);
      ins.position.set(ca * 0.168, sa * 0.168, 0.035); ins.rotation.x = Math.PI / 2;
      const clamp = bolt(K, "tools", toolsG, 0.003); clamp.rotation.x = Math.PI / 2; clamp.position.set(ca * 0.15, sa * 0.15, 0.046);
    } else {
      // axial boring bar holder: block on the face + bar pointing toward the chuck (-X is not axial; axial = along Z? spindle axis is X)
      const blk = own(K, "tools", new THREE.Mesh(box(0.03, 0.03, 0.03), K.mat("tools", "dark")), toolsG);
      blk.position.set(ca * 0.075, sa * 0.075, 0.072);
      const bar2 = own(K, "tools", new THREE.Mesh(cyl(0.007, 0.07, 12), steel), toolsG);
      bar2.rotation.x = Math.PI / 2; bar2.position.set(ca * 0.075, sa * 0.075, 0.12);
      const tip = own(K, "tools", new THREE.Mesh(cyl(0.005, 0.004, 3), carbideOr(i)), toolsG); tip.rotation.x = Math.PI / 2; tip.position.set(ca * 0.075, sa * 0.075 + 0.006, 0.156);
    }
    const stn = bolt(K, "tools", toolsG, 0.0045); stn.rotation.x = Math.PI / 2; stn.position.set(ca * 0.092, sa * 0.092, 0.062);
  }
  function carbideOr(i) { return new THREE.MeshPhysicalMaterial({ color: i % 4 === 1 ? 0xe2e8f0 : 0xd4a72c, metalness: 0.9, roughness: 0.3 }); }

  const lb = [
    mkLabel26(K.root, "SPINDLE & CHUCK ROTATE", "#38bdf8", -0.26, 0.2, 0.1, 0.2),
    mkLabel26(K.root, "SCROLL TURNS · JAWS CLOSE", "#f59e0b", -0.24, 0.2, 0.1, 0.2),
    mkLabel26(K.root, "TURRET TOOL CUTS THE BAR", "#fbbf24", 0.14, 0.24, 0.1, 0.2),
    mkLabel26(K.root, "TURRET UNLOCKS & INDEXES", "#a855f7", 0.26, 0.26, 0.1, 0.2),
    mkLabel26(K.root, "NEXT TOOL · CURVIC LOCKS", "#22c55e", 0.26, 0.26, 0.1, 0.2),
    mkLabel26(K.root, "JAWS OPEN · PART RELEASED", "#fb7185", -0.2, 0.2, 0.1, 0.2),
  ];

  const hud = makeCncLatheHud();
  const CAMS = [
    [[0.0, -0.1, 0.0], 0.8, [0.35, 0.3, 0.88]],
    [[-0.16, -0.08, 0.0], 0.56, [0.6, 0.25, 0.76]],
    [[0.02, -0.08, 0.0], 0.66, [0.3, 0.35, 0.88]],
    [[0.16, -0.02, 0.04], 0.6, [0.25, 0.25, 0.93]],
    [[0.16, -0.02, 0.04], 0.6, [-0.15, 0.3, 0.94]],
    [[0.0, -0.1, 0.0], 0.8, [-0.3, 0.3, 0.9]],
  ];

  return {
    K, closeup: "scrollPlate", closeDir: [1.6, 0.3, 1.4], steps: CNCLATHE_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      headstock: [-0.06, 0, -0.02], chuckBody: [-0.02, 0, 0.04], scrollPlate: [-0.05, 0, 0], jaws: [0.04, 0, 0.03],
      workpiece: [0.06, 0.02, 0], turret: [0.04, 0, -0.04], tools: [0.03, 0.03, 0.05], bed: [0, -0.05, 0],
    },
    animate(t) {
      const p = t % CNCLATHE_T, S = cncLatheState(p), ph = S.ph;
      chuck.rotation.x = S.spin; jawsG.rotation.x = S.spin; wp.rotation.x = S.spin;
      scroll.rotation.x = S.spin + S.scroll * 0.6;
      scrollGlow.material.opacity = ph === 1 || ph === 5 ? 0.8 : 0.0;
      jaws.forEach((j) => { const r = 0.03 + (1 - S.grip) * 0.035; j.children.forEach((c) => { c.userData.r0 ??= c.position.y; c.position.y = c.userData.r0 + r - 0.03; }); });
      const cut = S.cut;
      turned.visible = cut > 0.02 || ph >= 3;
      turned.scale.x = lerp(1.36, 1, Math.max(cut, ph >= 3 ? 1 : 0)); turned.scale.z = turned.scale.x;
      chips.forEach((c, i) => { const k = (t * 1.1 + i / 8) % 1; c.position.set(0.02 + cut * 0.1 + k * 0.03, AX - 0.03 - k * 0.08, 0.03 + k * 0.02); c.rotation.x = t * 3 + i; c.material.opacity = S.cutting * (1 - k) * 0.9; });
      // turret retracts along its axis (Z) to separate the Curvic coupling, indexes 45° per station, then re-engages
      turretSlide.position.z = S.turretBack * 0.03;
      turretSlide.position.x = S.turretBack * 0.02;
      const idx = S.turretRot * 0.75;
      turret.rotation.z = idx; toolsG.rotation.z = idx;
      lockGlow.material.opacity = S.locked ? 0.6 : 0.0;
      coupling.position.z = 0.006 + S.turretBack * 0.014;
      fadeLb26(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #103 精密磨床 Precision Surface Grinder (hydraulic reciprocating table, hydrostatic bearings & diamond dresser)
// v47.1: ribbed cast-iron bed, saddle & column, micrometer handwheels, accordion way covers, under-table
//        hydraulic cylinder with trip dogs & reversing lever, electromagnetic chuck, wheelhead cutaway.
// ═══════════════════════════════════════════════════════════════════════════════
export function buildSurfaceGrinder() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0.0, 0.0, 0); rootG.scale.setScalar(1.0); K.root.add(rootG);

  const steel = new THREE.MeshPhysicalMaterial({ color: 0xc9ced6, metalness: 1, roughness: 0.26 });
  const chrome = new THREE.MeshPhysicalMaterial({ color: 0xe6ebf1, metalness: 1, roughness: 0.12 });
  const cast = new THREE.MeshPhysicalMaterial({ color: 0x5f8f7a, metalness: 0.3, roughness: 0.55 });
  const castDk = new THREE.MeshPhysicalMaterial({ color: 0x4b7563, metalness: 0.3, roughness: 0.6 });
  const wheelMat = new THREE.MeshPhysicalMaterial({ color: 0xd8cfc0, roughness: 0.95 });
  const oilMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45, depthWrite: false });
  const wayMat = new THREE.MeshPhysicalMaterial({ color: 0x8d99a8, metalness: 0.95, roughness: 0.22 });
  const coverMat = new THREE.MeshPhysicalMaterial({ color: 0x1f2937, roughness: 0.7 });
  const dialMat = new THREE.MeshPhysicalMaterial({ color: 0xe5e7eb, metalness: 0.6, roughness: 0.35 });

  function handwheel(parent, id, r, pos, axis) {
    const g = new THREE.Group(); g.position.set(...pos); parent.add(g);
    const rim = own(K, id, new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.13, 10, 36), steel), g);
    for (let i = 0; i < 3; i++) { const sp = own(K, id, new THREE.Mesh(box(r * 1.9, r * 0.12, r * 0.12), steel), g); sp.rotation.z = (i / 3) * Math.PI; }
    const hub = own(K, id, new THREE.Mesh(cyl(r * 0.28, r * 0.5, 16), cast), g); hub.rotation.x = Math.PI / 2;
    const knob = own(K, id, new THREE.Mesh(cyl(r * 0.14, r * 0.6, 10), K.mat(id, "black")), g); knob.rotation.x = Math.PI / 2; knob.position.set(r * 0.8, r * 0.45, r * 0.3);
    const dial = own(K, id, new THREE.Mesh(cyl(r * 0.62, r * 0.35, 32), dialMat), g); dial.rotation.x = Math.PI / 2; dial.position.z = -r * 0.4;
    for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU; const tk = own(K, id, new THREE.Mesh(box(r * 0.03, r * (i % 5 ? 0.1 : 0.18), r * 0.02), K.mat(id, "dark")), g); tk.position.set(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, -r * 0.21); tk.rotation.z = a - Math.PI / 2; }
    if (axis === "x") g.rotation.y = Math.PI / 2;
    if (axis === "y") g.rotation.x = -Math.PI / 2;
    return g;
  }

  // ── 1. base: ribbed bed, saddle, cross-feed handwheel, way covers ──
  const bsG = K.group("base"); rootG.add(bsG);
  const foot = own(K, "base", new THREE.Mesh(rbox(0.9, 0.02, 0.5, 0.006), castDk), bsG); foot.position.set(0.0, -0.41, 0.0);
  [-0.38, 0.38].forEach((x) => [-0.2, 0.2].forEach((z) => { const pad = own(K, "base", new THREE.Mesh(cyl(0.024, 0.012, 16), K.mat("base", "dark")), bsG); pad.position.set(x, -0.428, z); }));
  const base = own(K, "base", new THREE.Mesh(rbox(0.84, 0.2, 0.42, 0.012), cast), bsG); base.position.set(0.0, -0.3, 0);
  [-1, 1].forEach((s) => { for (let i = 0; i < 5; i++) { const rb = own(K, "base", new THREE.Mesh(box(0.014, 0.16, 0.012), castDk), bsG); rb.position.set(-0.32 + i * 0.16, -0.3, s * 0.214); } });
  const door = own(K, "base", new THREE.Mesh(rbox(0.2, 0.12, 0.006, 0.004), castDk), bsG); door.position.set(-0.2, -0.3, 0.212);
  const doorH = own(K, "base", new THREE.Mesh(box(0.04, 0.008, 0.008), steel), bsG); doorH.position.set(-0.2, -0.27, 0.218);
  // saddle (cross slide) on the bed
  const saddle = own(K, "base", new THREE.Mesh(rbox(0.66, 0.04, 0.3, 0.006), castDk), bsG); saddle.position.set(0.0, -0.18, 0.02);
  [-0.08, 0.12].forEach((z) => { const wy = own(K, "base", new THREE.Mesh(box(0.7, 0.012, 0.022), wayMat), bsG); wy.position.set(0, -0.196, z); });
  // accordion way covers on the cross (Z) ways, front of bed
  for (let i = 0; i < 6; i++) { const ac = own(K, "base", new THREE.Mesh(box(0.5, 0.03, 0.008), coverMat), bsG); ac.position.set(0, -0.2, 0.2 + i * 0.0); ac.rotation.x = (i % 2 ? 0.35 : -0.35); ac.position.y = -0.2 - i * 0.0; ac.scale.x = 1 - i * 0.0; }
  const bellows = new THREE.Group(); bsG.add(bellows);
  for (let i = 0; i < 7; i++) { const ac = own(K, "base", new THREE.Mesh(box(0.56, 0.035, 0.006), coverMat), bellows); ac.position.set(0, -0.215, 0.19 + i * 0.007); ac.rotation.x = i % 2 ? 0.5 : -0.5; }
  const crossWheel = handwheel(bsG, "base", 0.042, [0.0, -0.27, 0.225], "z");
  const crossShaft = own(K, "base", new THREE.Mesh(cyl(0.008, 0.04, 12), steel), bsG); crossShaft.rotation.x = Math.PI / 2; crossShaft.position.set(0, -0.27, 0.2);

  // ── 2. table: reciprocating work table with trip dogs ──
  const tbG = K.group("table"); rootG.add(tbG);
  const table = new THREE.Group(); tbG.add(table);
  const tbl = own(K, "table", new THREE.Mesh(rbox(0.62, 0.036, 0.22, 0.005), steel), table); tbl.position.set(0, -0.142, 0.02);
  for (let i = 0; i < 3; i++) { const s = own(K, "table", new THREE.Mesh(box(0.6, 0.003, 0.008), K.mat("table", "dark")), table); s.position.set(0, -0.123, -0.05 + i * 0.07); }
  [-1, 1].forEach((s) => { const skirt = own(K, "table", new THREE.Mesh(box(0.62, 0.03, 0.008), cast), table); skirt.position.set(0, -0.15, 0.02 + s * 0.112); });
  const dogRail = own(K, "table", new THREE.Mesh(box(0.6, 0.012, 0.006), K.mat("table", "dark")), table); dogRail.position.set(0, -0.15, 0.136);
  [-1, 1].forEach((s) => { const dog = own(K, "table", new THREE.Mesh(box(0.016, 0.024, 0.012), K.mat("table", "red")), table); dog.position.set(s * 0.21, -0.15, 0.142); const db = bolt(K, "table", table, 0.003); db.rotation.x = Math.PI / 2; db.position.set(s * 0.21, -0.15, 0.15); });
  const leverPiv = new THREE.Group(); leverPiv.position.set(0, -0.19, 0.15); bsG.add(leverPiv);
  const lever = own(K, "table", new THREE.Mesh(box(0.008, 0.06, 0.008), K.mat("table", "dark")), leverPiv); lever.position.y = 0.02;
  const leverKnob = own(K, "table", new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 8), K.mat("table", "black")), leverPiv); leverKnob.position.y = 0.052;

  // ── 3. hydraulic: under-table double-acting cylinder, piston rod, directional valve ──
  const hyG = K.group("hydraulic"); rootG.add(hyG);
  const HY = -0.2, HZ = 0.1;
  const hcyl = own(K, "hydraulic", new THREE.Mesh(cyl(0.024, 0.36, 24, 0.024, true), new THREE.MeshPhysicalMaterial({ color: 0x64748b, metalness: 0.8, roughness: 0.35, transparent: true, opacity: 0.45, side: THREE.DoubleSide })), hyG); hcyl.rotation.z = Math.PI / 2; hcyl.position.set(0, HY, HZ);
  [-1, 1].forEach((s) => { const cap = own(K, "hydraulic", new THREE.Mesh(cyl(0.03, 0.014, 20), K.mat("hydraulic", "dark")), hyG); cap.rotation.z = Math.PI / 2; cap.position.set(s * 0.185, HY, HZ); const mnt = own(K, "hydraulic", new THREE.Mesh(box(0.014, 0.04, 0.03), cast), hyG); mnt.position.set(s * 0.2, HY - 0.02, HZ); });
  const piston = own(K, "hydraulic", new THREE.Mesh(cyl(0.021, 0.016, 20), K.mat("hydraulic", "orange")), hyG); piston.rotation.z = Math.PI / 2; piston.position.set(0, HY, HZ);
  const pRod = own(K, "hydraulic", new THREE.Mesh(cyl(0.006, 0.62, 10), chrome), hyG); pRod.rotation.z = Math.PI / 2; pRod.position.set(0, HY, HZ);
  [-1, 1].forEach((s) => { const brk = own(K, "hydraulic", new THREE.Mesh(box(0.012, 0.05, 0.02), cast), table); brk.position.set(s * 0.3, HY + 0.025, HZ); });
  const oilL = own(K, "hydraulic", new THREE.Mesh(cyl(0.019, 0.15, 16), oilMat), hyG); oilL.rotation.z = Math.PI / 2;
  const oilR = own(K, "hydraulic", new THREE.Mesh(cyl(0.019, 0.15, 16), oilMat), hyG); oilR.rotation.z = Math.PI / 2;
  const valve = own(K, "hydraulic", new THREE.Mesh(rbox(0.08, 0.04, 0.04, 0.005), K.mat("hydraulic", "dark")), hyG); valve.position.set(0.0, -0.31, 0.17);
  [-1, 1].forEach((s) => { const sol = own(K, "hydraulic", new THREE.Mesh(cyl(0.012, 0.025, 12), K.mat("hydraulic", "blue")), hyG); sol.rotation.z = Math.PI / 2; sol.position.set(s * 0.052, -0.31, 0.17); });
  [-1, 1].forEach((s) => { const hose = own(K, "hydraulic", new THREE.Mesh(tube([[s * 0.03, -0.3, 0.17], [s * 0.1, -0.27, 0.15], [s * 0.14, HY - 0.02, HZ]], 0.004, 16), K.mat("hydraulic", "black")), hyG); });
  const pump = own(K, "hydraulic", new THREE.Mesh(cyl(0.026, 0.06, 16), new THREE.MeshPhysicalMaterial({ color: 0x2563eb, metalness: 0.4, roughness: 0.45 })), hyG); pump.rotation.z = Math.PI / 2; pump.position.set(-0.28, -0.31, 0.1);
  const tank = own(K, "hydraulic", new THREE.Mesh(rbox(0.16, 0.08, 0.12, 0.006), castDk), hyG); tank.position.set(0.26, -0.32, 0.08);

  // ── 4. chuck: electromagnetic chuck with pole laminations and workpiece ──
  const ckG = K.group("chuck"); rootG.add(ckG);
  const chuckG = new THREE.Group(); table.add(chuckG);
  const chuck = own(K, "chuck", new THREE.Mesh(rbox(0.34, 0.032, 0.16, 0.004), new THREE.MeshPhysicalMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.35 })), chuckG); chuck.position.set(0, -0.108, 0.02);
  const topPlate = own(K, "chuck", new THREE.Mesh(box(0.33, 0.003, 0.15), steel), chuckG); topPlate.position.set(0, -0.091, 0.02);
  for (let i = 0; i < 15; i++) { const pole = own(K, "chuck", new THREE.Mesh(box(0.004, 0.0035, 0.15), K.mat("chuck", "dark")), chuckG); pole.position.set(-0.14 + i * 0.02, -0.0905, 0.02); }
  [-1, 1].forEach((s) => { const eb = own(K, "chuck", new THREE.Mesh(box(0.012, 0.03, 0.16), cast), chuckG); eb.position.set(s * 0.176, -0.108, 0.02); });
  const magGlow = glow(chuckG, new THREE.BoxGeometry(0.34, 0.004, 0.16), 0xa855f7, 0); magGlow.position.set(0, -0.088, 0.02);
  const wp = own(K, "chuck", new THREE.Mesh(rbox(0.16, 0.035, 0.09, 0.003), new THREE.MeshPhysicalMaterial({ color: 0x8a94a6, metalness: 1, roughness: 0.22 })), chuckG); wp.position.set(-0.02, -0.0715, 0.02);
  const sparks = [];
  for (let i = 0; i < 16; i++) sparks.push(glow(table, new THREE.SphereGeometry(0.0028, 5, 4), 0xfb923c, 0));

  // ── 5. column: ribbed vertical column, wheel-head slide ways, vertical handwheel ──
  const clG = K.group("column"); rootG.add(clG);
  const column = own(K, "column", new THREE.Mesh(rbox(0.2, 0.7, 0.18, 0.01), cast), clG); column.position.set(0.0, 0.03, -0.24);
  [-1, 1].forEach((s) => { for (let i = 0; i < 3; i++) { const rb = own(K, "column", new THREE.Mesh(box(0.012, 0.6, 0.02), castDk), clG); rb.position.set(s * 0.104, 0.02, -0.3 + i * 0.05); } });
  const colBase = own(K, "column", new THREE.Mesh(rbox(0.26, 0.06, 0.24, 0.008), cast), clG); colBase.position.set(0, -0.17, -0.24);
  [-0.065, 0.065].forEach((x) => { const wy = own(K, "column", new THREE.Mesh(box(0.024, 0.6, 0.014), wayMat), clG); wy.position.set(x, 0.04, -0.143); });
  const headSlide = new THREE.Group(); clG.add(headSlide);
  const head = own(K, "column", new THREE.Mesh(rbox(0.2, 0.17, 0.24, 0.012), cast), headSlide); head.position.set(0.0, 0.1, -0.04);
  [-0.065, 0.065].forEach((x) => { const gb = own(K, "column", new THREE.Mesh(box(0.03, 0.15, 0.012), castDk), headSlide); gb.position.set(x, 0.1, -0.13); });
  const hw = handwheel(clG, "column", 0.046, [0.0, 0.41, -0.2], "y");
  const hwShaft = own(K, "column", new THREE.Mesh(cyl(0.008, 0.06, 12), steel), clG); hwShaft.position.set(0, 0.37, -0.2);

  // ── 6. spindle: wheel spindle and belt-driven motor ──
  const spG = K.group("spindle"); rootG.add(spG);
  const WY = 0.066; // wheel centre height
  const spindle = new THREE.Group(); spindle.position.set(0, WY, 0); headSlide.add(spindle);
  const sp = own(K, "spindle", new THREE.Mesh(cyl(0.016, 0.26, 20), steel), spindle); sp.rotation.x = Math.PI / 2; sp.position.set(0, 0, -0.02);
  const pulleyS = own(K, "spindle", new THREE.Mesh(cyl(0.03, 0.02, 24), cast), spindle); pulleyS.rotation.x = Math.PI / 2; pulleyS.position.set(0, 0, -0.14);
  const motorS = own(K, "spindle", new THREE.Mesh(cyl(0.04, 0.09, 24), new THREE.MeshPhysicalMaterial({ color: 0x2563eb, metalness: 0.4, roughness: 0.45 })), headSlide); motorS.rotation.x = Math.PI / 2; motorS.position.set(0.0, WY + 0.13, -0.15);
  for (let i = 0; i < 8; i++) { const fin = own(K, "spindle", new THREE.Mesh(box(0.086, 0.086, 0.003), new THREE.MeshPhysicalMaterial({ color: 0x1d4ed8, roughness: 0.5 })), headSlide); fin.rotation.z = (i / 8) * Math.PI; fin.position.set(0, WY + 0.13, -0.15); }
  const pulleyM = own(K, "spindle", new THREE.Mesh(cyl(0.024, 0.02, 24), cast), headSlide); pulleyM.rotation.x = Math.PI / 2; pulleyM.position.set(0, WY + 0.13, -0.2);
  const beltM = K.mat("spindle", "black");
  [-1, 1].forEach((s) => { const bl = own(K, "spindle", new THREE.Mesh(box(0.004, 0.13, 0.018), beltM), headSlide); bl.position.set(s * 0.027, WY + 0.065, -0.17); });
  const flangeS = own(K, "spindle", new THREE.Mesh(cyl(0.04, 0.01, 24), K.mat("spindle", "dark")), spindle); flangeS.rotation.x = Math.PI / 2; flangeS.position.set(0, 0, 0.085);

  // ── 7. bearings: hydrostatic bearing pockets and oil film ──
  const brG = K.group("bearings"); rootG.add(brG);
  const bearG = new THREE.Group(); headSlide.add(bearG);
  [-0.06, 0.04].forEach((z) => {
    const ring = own(K, "bearings", new THREE.Mesh(cyl(0.036, 0.034, 28, 0.036, true), new THREE.MeshPhysicalMaterial({ color: 0xb8860b, metalness: 1, roughness: 0.35, transparent: true, opacity: 0.6, side: THREE.DoubleSide })), bearG); ring.rotation.x = Math.PI / 2; ring.position.set(0, WY, z);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + Math.PI / 4;
      const pk = own(K, "bearings", new THREE.Mesh(box(0.016, 0.004, 0.022), K.mat("bearings", "dark")), bearG); pk.position.set(Math.cos(a) * 0.02, WY + Math.sin(a) * 0.02, z); pk.rotation.z = a;
      const feed = own(K, "bearings", new THREE.Mesh(cyl(0.003, 0.02, 8), K.mat("bearings", "copper")), bearG); feed.position.set(Math.cos(a) * 0.044, WY + Math.sin(a) * 0.044, z); feed.rotation.z = a - Math.PI / 2;
    }
  });
  const film = glow(bearG, new THREE.CylinderGeometry(0.019, 0.019, 0.16, 20, 1, true), 0x38bdf8, 0); film.rotation.x = Math.PI / 2; film.position.set(0, WY, -0.01);
  // cutaway window on the wheelhead side showing the bearings
  const sideCut = own(K, "bearings", new THREE.Mesh(box(0.003, 0.1, 0.16), new THREE.MeshPhysicalMaterial({ color: 0x9fd3bd, transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide })), headSlide); sideCut.position.set(0.101, WY, -0.02);

  // ── 8. wheel: grinding wheel, cast half-guard, coolant nozzle, diamond dresser ──
  const whG = K.group("wheel"); rootG.add(whG);
  const wheelG = new THREE.Group(); spindle.add(wheelG);
  const WR = 0.112;
  const wheel = own(K, "wheel", new THREE.Mesh(cyl(WR, 0.024, 64), wheelMat), wheelG); wheel.rotation.x = Math.PI / 2; wheel.position.set(0, 0, 0.1);
  const wheelHole = own(K, "wheel", new THREE.Mesh(cyl(0.032, 0.026, 24), K.mat("wheel", "dark")), wheelG); wheelHole.rotation.x = Math.PI / 2; wheelHole.position.set(0, 0, 0.1);
  const blotter = own(K, "wheel", new THREE.Mesh(new THREE.RingGeometry(0.032, 0.06, 32), new THREE.MeshPhysicalMaterial({ color: 0xf5f0e6, roughness: 0.9, side: THREE.DoubleSide })), wheelG); blotter.position.set(0, 0, 0.1125);
  const wheelNut = own(K, "wheel", new THREE.Mesh(cyl(0.022, 0.012, 6), steel), wheelG); wheelNut.rotation.x = Math.PI / 2; wheelNut.position.set(0, 0, 0.118);
  // heavy cast-iron half guard over the top/back of the wheel
  const guard = own(K, "wheel", new THREE.Mesh(new THREE.CylinderGeometry(WR + 0.018, WR + 0.018, 0.044, 48, 1, true, -Math.PI * 0.15, Math.PI * 1.05), cast), headSlide); guard.rotation.x = Math.PI / 2; guard.position.set(0, WY, 0.1);
  const guardSide = own(K, "wheel", new THREE.Mesh(new THREE.RingGeometry(0.04, WR + 0.018, 40, 1, -Math.PI * 0.15, Math.PI * 1.05), castDk), headSlide); guardSide.position.set(0, WY, 0.123);
  const guardBack = own(K, "wheel", new THREE.Mesh(new THREE.RingGeometry(0.03, WR + 0.018, 40, 1, -Math.PI * 0.15, Math.PI * 1.05), castDk), headSlide); guardBack.position.set(0, WY, 0.077);
  const guardArm = own(K, "wheel", new THREE.Mesh(box(0.03, 0.03, 0.08), cast), headSlide); guardArm.position.set(-0.1, WY + 0.08, 0.04);
  const nozzle = own(K, "wheel", new THREE.Mesh(tube([[0.1, WY + 0.1, 0.12], [0.12, WY + 0.02, 0.13], [0.1, WY - 0.06, 0.12]], 0.005, 16), K.mat("wheel", "copper")), headSlide);
  const coolantHose = own(K, "wheel", new THREE.Mesh(tube([[0.1, WY + 0.1, 0.12], [0.14, WY + 0.16, 0.0], [0.12, WY + 0.1, -0.14]], 0.006, 16), K.mat("wheel", "blue")), headSlide);
  // table-mounted diamond dresser with micrometer sleeve
  const drBase = own(K, "wheel", new THREE.Mesh(rbox(0.05, 0.014, 0.05, 0.003), K.mat("wheel", "dark")), chuckG); drBase.position.set(0.13, -0.085, -0.03);
  const dresserArm = own(K, "wheel", new THREE.Mesh(cyl(0.012, 0.03, 16), steel), chuckG); dresserArm.position.set(0.13, -0.064, -0.03);
  const micro = own(K, "wheel", new THREE.Mesh(cyl(0.015, 0.018, 20), dialMat), chuckG); micro.position.set(0.13, -0.05, -0.03);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; const tk = own(K, "wheel", new THREE.Mesh(box(0.0015, 0.006, 0.001), K.mat("wheel", "dark")), chuckG); tk.position.set(0.13 + Math.cos(a) * 0.0152, -0.05, -0.03 + Math.sin(a) * 0.0152); }
  const dshank = own(K, "wheel", new THREE.Mesh(cyl(0.005, 0.02, 10), steel), chuckG); dshank.position.set(0.13, -0.032, -0.03);
  const diamond = own(K, "wheel", new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.012, 8), new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, metalness: 0.2, roughness: 0.05, clearcoat: 1 })), chuckG); diamond.position.set(0.13, -0.017, -0.03);
  const dressGlow = glow(chuckG, new THREE.SphereGeometry(0.01, 8, 6), 0xe0f2fe, 0); dressGlow.position.set(0.13, -0.012, -0.03);

  const lb = [
    mkLabel26(K.root, "WHEEL SPINS AT HIGH SPEED", "#38bdf8", 0.22, 0.3, 0.1, 0.2),
    mkLabel26(K.root, "HYDRAULIC TABLE RECIPROCATES", "#f59e0b", -0.24, -0.02, 0.2, 0.2),
    mkLabel26(K.root, "DOWN-FEED · WHEEL HEAD LOWERS", "#fb7185", -0.22, 0.32, 0.08, 0.2),
    mkLabel26(K.root, "HYDROSTATIC OIL FILM", "#0ea5e9", 0.24, 0.26, 0.08, 0.2),
    mkLabel26(K.root, "DIAMOND DRESSES THE WHEEL", "#e0f2fe", 0.26, 0.02, 0.12, 0.2),
    mkLabel26(K.root, "FLAT, SMOOTH FINISHED SURFACE", "#22c55e", -0.2, 0.06, 0.12, 0.2),
  ];

  const hud = makeGrinderHud();
  const CAMS = [
    [[0.0, -0.06, 0.0], 0.8, [0.45, 0.3, 0.84]],
    [[0.0, -0.12, 0.04], 0.72, [0.35, 0.25, 0.9]],
    [[0.0, 0.0, 0.0], 0.74, [-0.35, 0.28, 0.9]],
    [[0.04, 0.04, -0.02], 0.6, [0.6, 0.2, 0.78]],
    [[0.06, -0.04, 0.0], 0.68, [0.35, 0.3, 0.88]],
    [[0.0, -0.06, 0.0], 0.8, [-0.35, 0.3, 0.88]],
  ];

  return {
    K, closeup: "bearings", closeDir: [0.8, 0.3, 2.0], steps: GRINDER_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      base: [0, -0.05, 0], table: [0, 0.02, 0.05], hydraulic: [0, -0.03, 0.07], chuck: [0, 0.05, 0.02],
      column: [0, 0.02, -0.06], spindle: [0, 0.03, -0.03], bearings: [0.05, 0.04, 0], wheel: [0, 0.02, 0.07],
    },
    animate(t) {
      const p = t % GRINDER_T, S = grinderState(p), ph = S.ph;
      wheelG.rotation.z = S.wheelRot;
      spindle.rotation.z = S.wheelRot;
      table.position.x = S.tableX;
      piston.position.x = S.tableX * 0.8;
      const half = 0.17;
      const px = S.tableX * 0.8;
      oilL.scale.y = Math.max(0.02, (half + px) / 0.15); oilL.position.set(-half + (half + px) / 2 - 0.007, HY, HZ);
      oilR.scale.y = Math.max(0.02, (half - px) / 0.15); oilR.position.set(half - (half - px) / 2 + 0.007, HY, HZ);
      leverPiv.rotation.z = S.tableX * 1.2;
      headSlide.position.y = -S.down * 0.03;
      hw.rotation.y = S.down * 4;
      film.material.opacity = 0.15 + S.film * 0.55;
      magGlow.material.opacity = 0.35;
      const grinding = S.grind;
      const wTop = -0.054 - S.removed * 0.0028;
      sparks.forEach((s, i) => {
        const k = (t * 1.6 + i / 16) % 1;
        s.position.set(0.0 + k * 0.14, wTop + Math.sin(k * Math.PI) * 0.05 * (0.5 + (i % 3) * 0.2) - k * 0.01, 0.1 + ((i % 5) - 2) * 0.008);
        s.material.opacity = grinding * (1 - k) * 0.95;
      });
      dressGlow.material.opacity = S.dress * (0.5 + 0.5 * Math.abs(Math.sin(t * 20)));
      wp.scale.y = 1 - S.removed * 0.08;
      wp.position.y = -0.0715 - S.removed * 0.0014;
      setEm(wheelMat, [0.2, 0.08, 0.0], grinding * 0.3);
      fadeLb26(lb, ph);
      hud.draw(p);
    },
  };
}
