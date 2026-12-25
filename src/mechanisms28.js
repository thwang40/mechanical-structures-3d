import * as THREE from "three";
import { Kit, cyl, box, rbox, tube, lathe, helix, gear, extrude, sm, TAU } from "./mechanisms.js";
import {
  FIBERLASER_T, FIBERLASER_STEPS, fiberLaserState, laserPath, WIREEDM_T, WIREEDM_STEPS, wireEdmState, METAL3DP_T, METAL3DP_STEPS, metal3dpState,
  makeFiberLaserHud, makeWireEdmHud, makeMetal3dpHud,
} from "./medviz.js";

// step label pill: canvas sized to the text so nothing is ever clipped at the pill edges
function mkLabel28(parent, text, color, x, y, z, w = 0.22) {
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
const fadeLb28 = (arr, ph) => arr.forEach((l, i) => {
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
// stretch a unit-length (length 1 along Y) mesh between two points
function placeRod(m, a, b) {
  const A = V3(a), B = V3(b), d = new THREE.Vector3().subVectors(B, A);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.scale.y = Math.max(0.001, d.length());
}
// flat link bar of fixed length between two points (in XY plane), thickness t along Z
function placeLink(m, a, b) { placeRod(m, a, b); }
function shapeOf(pts) { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; }
// hexagonal bolt head
function bolt(K, id, parent, r = 0.005) { return own(K, id, new THREE.Mesh(cyl(r, r * 1.1, 6), K.mat(id, "dark")), parent); }
const lerp = (a, b, t) => a + (b - a) * t;
const c01 = (x) => Math.max(0, Math.min(1, x));


// ═══════════════════════════════════════════════════════════════════════════════
// #107 光纖雷射切割機 Fiber Laser Cutting Machine
// welded box-section bed on leveling feet, sawtooth slat table, twin side linear guides + helical racks,
// dual-drive gantry with end trucks, Z-axis cutting head cutaway (QBH, collimator, focusing lens, protective
// window, capacitive ceramic ring, copper nozzle), fiber laser source cabinet and fume extraction duct.
// ═══════════════════════════════════════════════════════════════════════════════
export function buildFiberLaserCutter() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0.0, 0.0, 0); rootG.scale.setScalar(1.0); K.root.add(rootG);

  const steel = new THREE.MeshPhysicalMaterial({ color: 0xc9ced6, metalness: 1, roughness: 0.26 });
  const bedMat = new THREE.MeshPhysicalMaterial({ color: 0x3b4250, metalness: 0.5, roughness: 0.55 });
  const bedTop = new THREE.MeshPhysicalMaterial({ color: 0x4b5563, metalness: 0.5, roughness: 0.5 });
  const whitePaint = new THREE.MeshPhysicalMaterial({ color: 0xe5e7eb, metalness: 0.15, roughness: 0.45 });
  const alu = new THREE.MeshPhysicalMaterial({ color: 0xd1d5db, metalness: 0.85, roughness: 0.32 });
  const slatMat = new THREE.MeshPhysicalMaterial({ color: 0xb87333, metalness: 0.9, roughness: 0.45 });
  const sheetMat = new THREE.MeshPhysicalMaterial({ color: 0xb9c2cf, metalness: 0.95, roughness: 0.3 });
  const servoMat = new THREE.MeshPhysicalMaterial({ color: 0x1f2937, metalness: 0.4, roughness: 0.45 });
  const chainMat = new THREE.MeshPhysicalMaterial({ color: 0x111827, roughness: 0.6 });
  const headShell = new THREE.MeshPhysicalMaterial({ color: 0xe5e7eb, metalness: 0.6, roughness: 0.3, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide });
  const lensMat = new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, roughness: 0.05, transparent: true, opacity: 0.7, clearcoat: 1 });
  const ceramic = new THREE.MeshPhysicalMaterial({ color: 0xf5f0e6, roughness: 0.5 });
  const copperM = new THREE.MeshPhysicalMaterial({ color: 0xd27a45, metalness: 1, roughness: 0.3 });
  const fiberYellow = new THREE.MeshPhysicalMaterial({ color: 0xfacc15, roughness: 0.45 });
  const cabMat = new THREE.MeshPhysicalMaterial({ color: 0xf1f5f9, metalness: 0.2, roughness: 0.45 });
  const ductMat = new THREE.MeshPhysicalMaterial({ color: 0x9ca3af, metalness: 0.8, roughness: 0.4 });

  const SLAT_TOP = -0.15, SHEET_Y = -0.143, SHEET_T = 0.007;
  const HX0 = -0.2, HX1 = 0.12, HZ = 0.0; // cut region centre

  // ── 1. bed: welded box-section steel bed, leveling feet, sawtooth slat table ──
  const bdG = K.group("bed"); rootG.add(bdG);
  const bedBody = own(K, "bed", new THREE.Mesh(box(0.86, 0.13, 0.5), bedMat), bdG); bedBody.position.set(-0.02, -0.275, 0);
  for (let i = 0; i < 6; i++) [-1, 1].forEach((s) => { const rib = own(K, "bed", new THREE.Mesh(box(0.014, 0.11, 0.012), bedTop), bdG); rib.position.set(-0.38 + i * 0.145, -0.275, s * 0.256); });
  [-1, 1].forEach((s) => { const ep = own(K, "bed", new THREE.Mesh(box(0.016, 0.13, 0.5), bedTop), bdG); ep.position.set(-0.02 + s * 0.43, -0.275, 0); });
  const bedPlate = own(K, "bed", new THREE.Mesh(box(0.86, 0.012, 0.5), bedTop), bdG); bedPlate.position.set(-0.02, -0.204, 0);
  [-0.4, 0.36].forEach((x) => [-0.21, 0.21].forEach((z) => {
    const pad = own(K, "bed", new THREE.Mesh(cyl(0.026, 0.012, 16), K.mat("bed", "dark")), bdG); pad.position.set(x, -0.372, z);
    const stud = own(K, "bed", new THREE.Mesh(cyl(0.007, 0.034, 8), steel), bdG); stud.position.set(x, -0.352, z);
    const nut = own(K, "bed", new THREE.Mesh(cyl(0.012, 0.008, 6), steel), bdG); nut.position.set(x, -0.338, z);
  }));
  // slat table: support rails + sawtooth slats standing on edge across Z
  [-0.2, 0.0, 0.2].forEach((z) => { const sr = own(K, "bed", new THREE.Mesh(box(0.8, 0.012, 0.012), K.mat("bed", "dark")), bdG); sr.position.set(-0.02, -0.192, z); });
  const sawPts = [];
  const SL = 0.47, nT = 24;
  sawPts.push([-SL / 2, 0]);
  for (let i = 0; i < nT; i++) { const x0 = -SL / 2 + (i / nT) * SL, x1 = -SL / 2 + ((i + 0.5) / nT) * SL, x2 = -SL / 2 + ((i + 1) / nT) * SL; sawPts.push([x1, 0.012], [x2, 0.004]); }
  sawPts.push([SL / 2, -0.04], [-SL / 2, -0.04]);
  const slatGeo = extrude(shapeOf(sawPts), 0.003, 0);
  for (let i = 0; i < 24; i++) {
    const sl = own(K, "bed", new THREE.Mesh(slatGeo, slatMat), bdG);
    sl.rotation.y = Math.PI / 2; sl.position.set(-0.41 + i * 0.034, SLAT_TOP - 0.012, 0);
  }
  // scrap drawer front
  const drawer = own(K, "bed", new THREE.Mesh(box(0.3, 0.05, 0.01), bedTop), bdG); drawer.position.set(-0.02, -0.27, 0.256);
  const dHandle = own(K, "bed", new THREE.Mesh(box(0.08, 0.008, 0.012), steel), bdG); dHandle.position.set(-0.02, -0.27, 0.266);

  // ── 2. drives: twin side linear guideways + helical gear racks + servo pinions ──
  const drG = K.group("drives"); rootG.add(drG);
  [-1, 1].forEach((s) => {
    const z = s * 0.275;
    const beam = own(K, "drives", new THREE.Mesh(box(0.86, 0.05, 0.05), bedTop), drG); beam.position.set(-0.02, -0.18, z);
    const rail = own(K, "drives", new THREE.Mesh(box(0.82, 0.012, 0.018), steel), drG); rail.position.set(-0.02, -0.149, z);
    for (let i = 0; i < 14; i++) { const b = bolt(K, "drives", drG, 0.0035); b.position.set(-0.4 + i * 0.058, -0.142, z); }
    // helical rack: base bar + angled teeth
    const rack = own(K, "drives", new THREE.Mesh(box(0.82, 0.012, 0.014), K.mat("drives", "dark")), drG); rack.position.set(-0.02, -0.15, z + s * 0.02);
    for (let i = 0; i < 68; i++) { const t = own(K, "drives", new THREE.Mesh(box(0.005, 0.007, 0.014), steel), drG); t.position.set(-0.42 + i * 0.012, -0.141, z + s * 0.02); t.rotation.y = 0.33; }
  });

  // ── 3. gantry: end trucks, cast-aluminum X beam, servo motors, drag chain ──
  const gnG = K.group("gantry"); rootG.add(gnG);
  const gantryMove = new THREE.Group(); gnG.add(gantryMove);
  const pinions = [];
  [-1, 1].forEach((s) => {
    const z = s * 0.275;
    const truck = own(K, "gantry", new THREE.Mesh(rbox(0.1, 0.07, 0.07, 0.006), whitePaint), gantryMove); truck.position.set(0, -0.1, z);
    const block = own(K, "gantry", new THREE.Mesh(box(0.05, 0.016, 0.026), K.mat("gantry", "dark")), gantryMove); block.position.set(0, -0.136, z);
    const col = own(K, "gantry", new THREE.Mesh(rbox(0.07, 0.12, 0.06, 0.006), whitePaint), gantryMove); col.position.set(0, -0.01, z);
    // servo motor + gearbox + pinion on the truck
    const gb = own(K, "gantry", new THREE.Mesh(box(0.036, 0.036, 0.03), alu), gantryMove); gb.position.set(0.0, -0.1, z + s * 0.05);
    const sv = own(K, "gantry", new THREE.Mesh(cyl(0.017, 0.05, 20), servoMat), gantryMove); sv.rotation.x = Math.PI / 2; sv.position.set(0.0, -0.1, z + s * 0.09);
    const pin = own(K, "gantry", new THREE.Mesh(gear(14, 0.0026, 0.012), steel), gantryMove); pin.rotation.x = Math.PI / 2; pin.position.set(0.0, -0.122, z + s * 0.02);
    pinions.push(pin);
  });
  // X beam: aluminium extrusion with longitudinal grooves, end plates bolted to columns
  const beam = own(K, "gantry", new THREE.Mesh(rbox(0.075, 0.07, 0.62, 0.006), alu), gantryMove); beam.position.set(0, 0.045, 0);
  [-0.018, 0.018].forEach((dy) => { const gr = own(K, "gantry", new THREE.Mesh(box(0.004, 0.008, 0.6), K.mat("gantry", "dark")), gantryMove); gr.position.set(0.038, 0.045 + dy, 0); });
  [-1, 1].forEach((s) => { const ep = own(K, "gantry", new THREE.Mesh(box(0.085, 0.08, 0.012), alu), gantryMove); ep.position.set(0, 0.045, s * 0.305);
    [[-0.03, -0.025], [0.03, -0.025], [-0.03, 0.025], [0.03, 0.025]].forEach(([dx, dy]) => { const b = bolt(K, "gantry", gantryMove, 0.004); b.rotation.x = Math.PI / 2; b.position.set(dx, 0.045 + dy, s * 0.313); }); });
  // X guide rails on the front face of the beam
  [-0.02, 0.02].forEach((dy) => { const r = own(K, "gantry", new THREE.Mesh(box(0.012, 0.01, 0.58), steel), gantryMove); r.position.set(0.043, 0.045 + dy, 0); });
  // X rack
  const xrack = own(K, "gantry", new THREE.Mesh(box(0.008, 0.01, 0.58), K.mat("gantry", "dark")), gantryMove); xrack.position.set(0.04, 0.075, 0);
  for (let i = 0; i < 46; i++) { const t = own(K, "gantry", new THREE.Mesh(box(0.006, 0.01, 0.005), steel), gantryMove); t.position.set(0.046, 0.075, -0.28 + i * 0.0125); t.rotation.x = 0.3; }
  // X servo at the +Z end of the beam
  const xsv = own(K, "gantry", new THREE.Mesh(cyl(0.016, 0.045, 20), servoMat), gantryMove); xsv.rotation.x = Math.PI / 2; xsv.position.set(-0.0, 0.045, 0.335);
  // drag chain (cable carrier) along the front side: links from the -X end up to the gantry, and the moving part
  const chainLinks = [];
  for (let i = 0; i < 16; i++) { const l = own(K, "gantry", new THREE.Mesh(box(0.022, 0.012, 0.026), chainMat), gnG); chainLinks.push(l); }
  const chainTray = own(K, "gantry", new THREE.Mesh(box(0.86, 0.006, 0.034), bedTop), gnG); chainTray.position.set(-0.02, -0.158, 0.325);

  // ── 6. sheet: sheet-metal plate with kerf, cut part, slag sparks ──
  const shG = K.group("sheet"); rootG.add(shG);
  const sheet = own(K, "sheet", new THREE.Mesh(box(0.62, SHEET_T, 0.4), sheetMat), shG); sheet.position.set(-0.04, SHEET_Y, 0);
  // clamps holding the sheet at the edges
  [-0.33, 0.25].forEach((x) => { const cl = own(K, "sheet", new THREE.Mesh(box(0.03, 0.012, 0.05), K.mat("sheet", "dark")), shG); cl.position.set(x, SHEET_Y + 0.008, -0.19); });
  const kerfMat = new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.95, toneMapped: false });
  const kerfSegs = [];
  const KERF_N = 70;
  for (let i = 0; i < KERF_N; i++) {
    const [ax, az] = laserPath(i / KERF_N), [bx, bz] = laserPath((i + 1) / KERF_N);
    const A = [-0.04 + ax * 0.2, SHEET_Y + SHEET_T / 2 + 0.0006, az * 0.13], B = [-0.04 + bx * 0.2, SHEET_Y + SHEET_T / 2 + 0.0006, bz * 0.13];
    const len = Math.hypot(B[0] - A[0], B[2] - A[2]);
    const k = new THREE.Mesh(box(len + 0.001, 0.0012, 0.004), kerfMat); k.raycast = () => {};
    k.position.set((A[0] + B[0]) / 2, A[1], (A[2] + B[2]) / 2); k.rotation.y = -Math.atan2(B[2] - A[2], B[0] - A[0]);
    k.visible = false; shG.add(k); kerfSegs.push(k);
  }
  // outline of the finished part slightly raised at the end (step 6)
  const partShape = new THREE.Shape();
  [[-0.8, -0.6], [0.8, -0.6], [0.8, 0.25], [0.45, 0.6], [-0.8, 0.6]].forEach(([x, z], i) => (i ? partShape.lineTo(x * 0.2, -z * 0.13) : partShape.moveTo(x * 0.2, -z * 0.13)));
  partShape.closePath();
  const hole = new THREE.Path(); hole.absarc(0, 0, 0.03, 0, TAU, true); partShape.holes.push(hole);
  const cutPart = own(K, "sheet", new THREE.Mesh(extrude(partShape, SHEET_T * 0.9, 0), new THREE.MeshPhysicalMaterial({ color: 0xd3dae4, metalness: 0.95, roughness: 0.25 })), shG);
  cutPart.rotation.x = -Math.PI / 2; cutPart.position.set(-0.04, SHEET_Y + 0.0008, 0); cutPart.visible = false;
  const sparks = [];
  for (let i = 0; i < 16; i++) { const sp = glow(shG, new THREE.SphereGeometry(0.0028, 6, 5), i % 3 ? 0xffa53a : 0xfff1c2, 0); sparks.push(sp); }
  const pierceGlow = glow(shG, new THREE.SphereGeometry(0.009, 12, 10), 0xffd27a, 0);

  // ── 4/5. head carriage + Z axis + cutting head ──
  const hdG = K.group("head"); rootG.add(hdG);
  const headCar = new THREE.Group(); gantryMove.add(headCar);
  const carriage = own(K, "head", new THREE.Mesh(rbox(0.03, 0.08, 0.08, 0.004), whitePaint), headCar); carriage.position.set(0.058, 0.045, 0);
  const zSlide = new THREE.Group(); headCar.add(zSlide);
  const zPlate = own(K, "head", new THREE.Mesh(box(0.018, 0.2, 0.05), alu), zSlide); zPlate.position.set(0.082, 0.03, 0);
  const zMotor = own(K, "head", new THREE.Mesh(cyl(0.014, 0.04, 18), servoMat), zSlide); zMotor.position.set(0.082, 0.15, 0);
  // head body (cutaway shell) hanging from Z plate
  const headBody = new THREE.Group(); zSlide.add(headBody); headBody.position.set(0.105, 0, 0);
  const shell = own(K, "head", new THREE.Mesh(cyl(0.026, 0.17, 32, 0.026, true), headShell), headBody); shell.position.y = -0.005;
  const shellBack = own(K, "head", new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.17, 32, 1, true, Math.PI * 0.5, Math.PI), whitePaint), headBody); shellBack.position.y = -0.005;
  const topCap = own(K, "head", new THREE.Mesh(cyl(0.028, 0.012, 32), alu), headBody); topCap.position.y = 0.086;
  // QBH connector
  const qbh = own(K, "head", new THREE.Mesh(cyl(0.014, 0.03, 24), steel), headBody); qbh.position.y = 0.107;
  const qbhNut = own(K, "head", new THREE.Mesh(cyl(0.017, 0.01, 6), K.mat("head", "dark")), headBody); qbhNut.position.y = 0.096;
  // collimating lens (upper), focusing lens (middle), protective window (lower)
  const collLens = own(K, "head", new THREE.Mesh(lathe([[0, -0.004], [0.017, -0.004], [0.018, 0.0], [0.017, 0.005], [0, 0.006]], 32), lensMat), headBody); collLens.position.y = 0.05;
  const collMount = own(K, "head", new THREE.Mesh(new THREE.TorusGeometry(0.019, 0.003, 8, 28), K.mat("head", "dark")), headBody); collMount.rotation.x = Math.PI / 2; collMount.position.y = 0.05;
  const focLens = own(K, "head", new THREE.Mesh(lathe([[0, -0.005], [0.017, -0.003], [0.018, 0.0], [0.017, 0.004], [0, 0.006]], 32), lensMat), headBody); focLens.position.y = -0.005;
  const focMount = own(K, "head", new THREE.Mesh(new THREE.TorusGeometry(0.019, 0.003, 8, 28), K.mat("head", "dark")), headBody); focMount.rotation.x = Math.PI / 2; focMount.position.y = -0.005;
  const window_ = own(K, "head", new THREE.Mesh(cyl(0.016, 0.003, 28), lensMat), headBody); window_.position.y = -0.058;
  const winDrawer = own(K, "head", new THREE.Mesh(box(0.04, 0.008, 0.03), alu), headBody); winDrawer.position.set(0.004, -0.058, 0.0);
  // beam inside the head: collimated column then converging cone
  const beamCol = glow(headBody, cyl(0.006, 0.04, 12), 0xff4d6d, 0); beamCol.position.y = 0.071;
  const beamConv = glow(headBody, cyl(0.0015, 0.055, 12, 0.006), 0xff4d6d, 0); beamConv.position.y = 0.022 - 0.0;
  const beamOut = glow(headBody, cyl(0.0012, 0.05, 10, 0.003), 0xff7aa2, 0);
  // gas inlet fitting on the side
  const gasFit = own(K, "nozzle", new THREE.Mesh(cyl(0.005, 0.02, 12), K.mat("nozzle", "brass")), headBody); gasFit.rotation.z = Math.PI / 2; gasFit.position.set(-0.032, -0.07, 0);

  // ── 5. nozzle: capacitive ceramic ring + tapered copper nozzle + gas jet ──
  const nzG = K.group("nozzle");
  const nozzleBody = new THREE.Group(); headBody.add(nozzleBody);
  const cerRing = own(K, "nozzle", new THREE.Mesh(cyl(0.024, 0.014, 32), ceramic), nozzleBody); cerRing.position.y = -0.096;
  const cerElec = own(K, "nozzle", new THREE.Mesh(new THREE.TorusGeometry(0.0245, 0.0018, 6, 28), copperM), nozzleBody); cerElec.rotation.x = Math.PI / 2; cerElec.position.y = -0.096;
  const nozzleNut = own(K, "nozzle", new THREE.Mesh(cyl(0.018, 0.012, 24), copperM), nozzleBody); nozzleNut.position.y = -0.108;
  const nozzleTip = own(K, "nozzle", new THREE.Mesh(cyl(0.011, 0.018, 24, 0.004), copperM), nozzleBody); nozzleTip.position.y = -0.123;
  const capGlow = glow(nozzleBody, new THREE.TorusGeometry(0.028, 0.002, 6, 28), 0x38bdf8, 0); capGlow.rotation.x = Math.PI / 2; capGlow.position.y = -0.1;
  const gasJet = glow(nozzleBody, cyl(0.012, 0.02, 14, 0.003), 0xbae6fd, 0); gasJet.position.y = -0.14;
  void nzG;
  // nozzle tip bottom at headBody y = -0.132; sheet top at SHEET_Y + SHEET_T/2
  const NOZZLE_BOTTOM = -0.132;
  const sheetTop = SHEET_Y + SHEET_T / 2;

  // ── 7. source: fiber laser source cabinet + armored yellow fiber cable ──
  const scG = K.group("source"); rootG.add(scG);
  const cab = own(K, "source", new THREE.Mesh(rbox(0.16, 0.34, 0.26, 0.008), cabMat), scG); cab.position.set(0.56, -0.2, -0.08);
  for (let i = 0; i < 6; i++) { const vent = own(K, "source", new THREE.Mesh(box(0.002, 0.004, 0.16), K.mat("source", "dark")), scG); vent.position.set(0.641, -0.3 + i * 0.018, -0.08); }
  const panel = own(K, "source", new THREE.Mesh(box(0.1, 0.06, 0.003), new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.3 })), scG); panel.position.set(0.56, -0.08, 0.051);
  const pwrLed = glow(scG, new THREE.SphereGeometry(0.005, 8, 6), 0x22c55e, 0.9); pwrLed.position.set(0.525, -0.13, 0.052);
  const cabFeet = [[0.5, -0.19], [0.62, -0.19], [0.5, 0.03], [0.62, 0.03]];
  cabFeet.forEach(([x, z]) => { const f = own(K, "source", new THREE.Mesh(cyl(0.012, 0.03, 12), K.mat("source", "dark")), scG); f.position.set(x, -0.385, z); });
  const srcGlow = glow(scG, box(0.1, 0.05, 0.002), 0xff4d6d, 0); srcGlow.position.set(0.56, -0.08, 0.053);
  // fiber cable: from cabinet top, along a support, through the gantry drag chain region, to QBH
  const fiberCurvePts = () => null; void fiberCurvePts;
  const fiberA = own(K, "source", new THREE.Mesh(tube([[0.56, -0.03, -0.08], [0.56, 0.2, -0.1], [0.5, 0.27, -0.2], [0.45, 0.28, -0.31], [0.4, 0.27, -0.34]], 0.006, 48), fiberYellow), scG);
  const fiberPost = own(K, "source", new THREE.Mesh(box(0.012, 0.46, 0.012), bedTop), scG); fiberPost.position.set(0.43, -0.035, -0.345);
  const fiberArm = own(K, "source", new THREE.Mesh(box(0.03, 0.012, 0.012), bedTop), scG); fiberArm.position.set(0.43, 0.2, -0.345);
  // moving fiber segment from the fixed end to the head (re-placed every frame)
  const fiberB = own(K, "source", new THREE.Mesh(cyl(0.006, 1, 10), fiberYellow), scG);
  const fiberC = own(K, "source", new THREE.Mesh(cyl(0.006, 1, 10), fiberYellow), scG);
  const fiberD = own(K, "source", new THREE.Mesh(cyl(0.006, 1, 10), fiberYellow), scG);

  // ── 8. exhaust: fume extraction duct under the bed + blower ──
  const exG = K.group("exhaust"); rootG.add(exG);
  const duct = own(K, "exhaust", new THREE.Mesh(box(0.2, 0.07, 0.12), ductMat), exG); duct.position.set(-0.02, -0.25, -0.31);
  const duct2 = own(K, "exhaust", new THREE.Mesh(cyl(0.045, 0.2, 24), ductMat), exG); duct2.rotation.z = Math.PI / 2; duct2.position.set(-0.2, -0.25, -0.33);
  const elbow = own(K, "exhaust", new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.045, 12, 20, Math.PI / 2), ductMat), exG); elbow.position.set(-0.3, -0.19, -0.33); elbow.rotation.z = Math.PI;
  const stack = own(K, "exhaust", new THREE.Mesh(cyl(0.045, 0.2, 24), ductMat), exG); stack.position.set(-0.36, -0.09, -0.33);
  const blower = own(K, "exhaust", new THREE.Mesh(cyl(0.07, 0.06, 28), new THREE.MeshPhysicalMaterial({ color: 0x2563eb, metalness: 0.4, roughness: 0.45 })), exG); blower.rotation.x = Math.PI / 2; blower.position.set(-0.36, 0.05, -0.33);
  const blowerMotor = own(K, "exhaust", new THREE.Mesh(cyl(0.035, 0.07, 20), servoMat), exG); blowerMotor.rotation.x = Math.PI / 2; blowerMotor.position.set(-0.36, 0.05, -0.4);
  const outlet = own(K, "exhaust", new THREE.Mesh(box(0.06, 0.06, 0.06), ductMat), exG); outlet.position.set(-0.36, 0.13, -0.33);
  for (let i = 0; i < 3; i++) { const fl = own(K, "exhaust", new THREE.Mesh(new THREE.TorusGeometry(0.047, 0.004, 6, 24), K.mat("exhaust", "dark")), exG); fl.rotation.x = Math.PI / 2; fl.position.set(-0.36, -0.17 + i * 0.07, -0.33); }
  const fumes = [];
  for (let i = 0; i < 12; i++) { const f = glow(exG, new THREE.SphereGeometry(0.008, 8, 6), 0x94a3b8, 0); fumes.push(f); }

  const lb = [
    mkLabel28(K.root, "SOURCE ON · GANTRY POSITIONS", "#f97316", -0.2, 0.28, 0.1, 0.2),
    mkLabel28(K.root, "HEIGHT SENSOR SETS THE GAP", "#38bdf8", -0.22, 0.22, 0.12, 0.2),
    mkLabel28(K.root, "ASSIST GAS · BEAM PIERCES", "#f43f5e", 0.1, 0.12, 0.16, 0.2),
    mkLabel28(K.root, "CUTTING · SLAG BLOWN DOWN", "#fb923c", -0.24, 0.2, 0.12, 0.2),
    mkLabel28(K.root, "LASER OFF · HEAD LIFTS", "#a855f7", -0.22, 0.22, 0.12, 0.2),
    mkLabel28(K.root, "FUMES DRAWN TO EXTRACTOR", "#22c55e", -0.2, 0.26, 0.0, 0.2),
  ];

  const hud = makeFiberLaserHud();
  const CAMS = [
    [[0.02, -0.06, 0.0], 0.6, [0.38, 0.32, 0.87]],
    [[0.06, -0.04, 0.0], 0.36, [0.3, 0.16, 0.94]],
    [[0.06, -0.08, 0.0], 0.32, [0.26, 0.12, 0.96]],
    [[-0.02, -0.06, 0.0], 0.52, [0.3, 0.42, 0.86]],
    [[0.0, -0.02, 0.0], 0.54, [-0.3, 0.3, 0.9]],
    [[-0.06, -0.06, -0.04], 0.62, [-0.36, 0.3, 0.88]],
  ];

  return {
    K, closeup: "head", closeDir: [0.3, 0.2, 2.0], steps: FIBERLASER_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      bed: [0, -0.05, 0], drives: [0, -0.02, 0.06], gantry: [0, 0.07, 0], head: [0.06, 0.04, 0.03],
      nozzle: [0.03, -0.05, 0.05], sheet: [0, 0.03, 0.06], source: [0.08, 0.0, -0.03], exhaust: [-0.06, 0.0, -0.07],
    },
    animate(t) {
      const p = t % FIBERLASER_T, S = fiberLaserState(p), ph = S.ph;
      // head position: step 0 moves from park to path start; cutting follows path
      let hx, hz;
      if (ph === 0) { hx = lerp(0.2, HX0, S.move); hz = lerp(0.16, HZ - 0.6 * 0.13, S.move); }
      else { const [px, pz] = laserPath(S.cut); hx = -0.04 + px * 0.2; hz = pz * 0.13; }
      gantryMove.position.x = hx - 0.105;
      headCar.position.z = hz;
      pinions.forEach((pn) => { pn.rotation.y = -gantryMove.position.x / 0.018; });
      // Z: gap set in step 1, lifted in step 4
      const gapHigh = 0.05;
      const zDown = ph === 0 ? 0 : S.height;
      const headY = sheetTop - NOZZLE_BOTTOM + lerp(gapHigh, 0.004, zDown) + S.lift * 0.0;
      zSlide.position.y = headY;
      // beam
      const bk = S.beam * (ph === 1 ? 0.4 : 1);
      beamCol.material.opacity = bk * 0.55; beamConv.material.opacity = bk * 0.55;
      const tipY = headY + NOZZLE_BOTTOM;
      const outLen = Math.max(0.002, tipY - sheetTop + 0.0);
      beamOut.scale.y = outLen / 0.05; beamOut.position.y = NOZZLE_BOTTOM - outLen / 2;
      beamOut.material.opacity = S.beam * (ph >= 2 && ph <= 3 ? 0.9 : 0.25);
      srcGlow.material.opacity = S.power * 0.7;
      gasJet.material.opacity = S.gas * 0.45;
      gasJet.scale.y = Math.max(0.05, outLen / 0.02);
      gasJet.position.y = NOZZLE_BOTTOM - outLen / 2;
      capGlow.material.opacity = ph === 1 ? 0.4 + 0.4 * Math.abs(Math.sin(t * 6)) : 0.05;
      // kerf
      kerfSegs.forEach((k, i) => { k.visible = S.pierce > 0.6 && (i / KERF_N) < S.cut && S.cut > 0; });
      const [p0x, p0z] = laserPath(0);
      pierceGlow.position.set(-0.04 + p0x * 0.2, sheetTop + 0.002, p0z * 0.13);
      pierceGlow.material.opacity = ph === 2 ? S.pierce * 0.9 : 0;
      // sparks falling below sheet at the cutting point
      sparks.forEach((sp, i) => {
        const k = (t * 1.3 + i / 16) % 1;
        const spread = 0.004 + k * 0.02;
        sp.position.set(hx + Math.cos(i * 2.4) * spread * 0.6, sheetTop - 0.006 - k * 0.1, hz + Math.sin(i * 2.4) * spread * 0.6);
        sp.material.opacity = (ph === 3 || (ph === 2 && S.pierce > 0.3)) ? (1 - k) * 0.95 : 0;
      });
      cutPart.visible = ph === 5;
      cutPart.position.y = SHEET_Y + 0.0008 + S.fumes * 0.0;
      // drag chain: links laid on tray then rising to the gantry truck
      const gx = gantryMove.position.x;
      chainLinks.forEach((l, i) => {
        const f = i / 15;
        const xEnd = gx - 0.02;
        const x = lerp(-0.43, xEnd, f);
        l.position.set(x, -0.149, 0.325);
        l.rotation.z = 0;
      });
      // fiber cable from fixed point (-0.3, 0.26, -0.33) to head top
      const headTop = [hx, zSlide.position.y + 0.122, hz];
      const mid1 = [hx - 0.02, 0.27, -0.33];
      const mid2 = [hx, 0.24, hz - 0.06];
      placeRod(fiberB, [0.4, 0.27, -0.34], mid1);
      placeRod(fiberC, mid1, mid2);
      placeRod(fiberD, mid2, [headTop[0], headTop[1] + 0.03, headTop[2]]);
      // fumes drifting from cut toward the duct
      fumes.forEach((f, i) => {
        const k = (t * 0.35 + i / 12) % 1;
        f.position.set(lerp(hx, -0.1, k) + Math.sin(i * 3.1) * 0.02, lerp(sheetTop - 0.02, -0.24, k), lerp(hz, -0.3, k));
        f.scale.setScalar(0.6 + k * 1.4);
        f.material.opacity = (ph === 3 || ph === 5 ? 0.35 : 0.12) * (1 - k) * (ph === 0 ? 0.3 : 1);
      });
      setEm(sheetMat, [0.25, 0.08, 0.0], ph === 3 ? 0.15 : 0);
      fadeLb28(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #108 線切割放電加工機 Wire EDM Machine
// cast-iron base, X/Y cross table with stainless dielectric tank, upper & lower arms with diamond wire guides
// and flushing nozzles, side wire-drive cabinet with brass supply spool, tension rollers, pinch feed and take-up.
// ═══════════════════════════════════════════════════════════════════════════════
export function buildWireEdm() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0.0, 0.0, 0); rootG.scale.setScalar(1.0); K.root.add(rootG);

  const cast = new THREE.MeshPhysicalMaterial({ color: 0x6b7280, metalness: 0.45, roughness: 0.62 });
  const castDark = new THREE.MeshPhysicalMaterial({ color: 0x4b5563, metalness: 0.45, roughness: 0.6 });
  const paint = new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, metalness: 0.15, roughness: 0.45 });
  const paintBlue = new THREE.MeshPhysicalMaterial({ color: 0x1e4f8a, metalness: 0.2, roughness: 0.45 });
  const stainless = new THREE.MeshPhysicalMaterial({ color: 0xd5dbe3, metalness: 1, roughness: 0.22 });
  const tankGlass = new THREE.MeshPhysicalMaterial({ color: 0xbfe3f5, roughness: 0.05, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide });
  const water = new THREE.MeshPhysicalMaterial({ color: 0x7dd3fc, roughness: 0.1, transparent: true, opacity: 0.22, depthWrite: false });
  const brassM = new THREE.MeshPhysicalMaterial({ color: 0xd6a94e, metalness: 1, roughness: 0.3 });
  const wpMat = new THREE.MeshPhysicalMaterial({ color: 0x9aa5b4, metalness: 0.95, roughness: 0.32 });
  const diamond = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.05, transparent: true, opacity: 0.85, clearcoat: 1 });
  const steel = new THREE.MeshPhysicalMaterial({ color: 0xc9ced6, metalness: 1, roughness: 0.26 });
  const servoMat = new THREE.MeshPhysicalMaterial({ color: 0x1f2937, metalness: 0.4, roughness: 0.45 });

  // ── 1. frame: cast-iron base, column, upper arm, lower arm ──
  const frG = K.group("frame"); rootG.add(frG);
  const base = own(K, "frame", new THREE.Mesh(rbox(0.8, 0.1, 0.5, 0.01), cast), frG); base.position.set(0.0, -0.33, 0);
  for (let i = 0; i < 4; i++) [-1, 1].forEach((s) => { const rib = own(K, "frame", new THREE.Mesh(box(0.012, 0.08, 0.01), castDark), frG); rib.position.set(-0.3 + i * 0.2, -0.33, s * 0.253); });
  [-0.34, 0.34].forEach((x) => [-0.2, 0.2].forEach((z) => { const f = own(K, "frame", new THREE.Mesh(cyl(0.024, 0.014, 16), K.mat("frame", "dark")), frG); f.position.set(x, -0.388, z); }));
  const column = own(K, "frame", new THREE.Mesh(rbox(0.14, 0.62, 0.2, 0.01), paint), frG); column.position.set(-0.31, 0.03, -0.12);
  const colStripe = own(K, "frame", new THREE.Mesh(box(0.142, 0.03, 0.202), paintBlue), frG); colStripe.position.set(-0.31, 0.2, -0.12);
  // upper arm from column toward +X, holding upper guide head
  const upArm = own(K, "frame", new THREE.Mesh(rbox(0.42, 0.07, 0.09, 0.008), paint), frG); upArm.position.set(-0.06, 0.29, -0.02);
  const upHead = own(K, "frame", new THREE.Mesh(rbox(0.07, 0.1, 0.07, 0.006), paint), frG); upHead.position.set(0.1, 0.22, 0.0);
  // lower arm: from column base forward and up into tank
  const lowArmV = own(K, "frame", new THREE.Mesh(rbox(0.08, 0.16, 0.08, 0.006), paint), frG); lowArmV.position.set(-0.31, -0.2, -0.02);
  const lowArm = own(K, "frame", new THREE.Mesh(rbox(0.46, 0.05, 0.06, 0.006), paint), frG); lowArm.position.set(-0.1, -0.2, 0.0);
  const lowHead = own(K, "frame", new THREE.Mesh(cyl(0.026, 0.05, 24), paint), frG); lowHead.position.set(0.1, -0.16, 0.0);
  // control panel on a swing arm at the right
  const pendArm = own(K, "frame", new THREE.Mesh(cyl(0.008, 0.16, 10), steel), frG); pendArm.rotation.z = Math.PI / 2; pendArm.position.set(0.3, 0.24, -0.18);
  const pend = own(K, "frame", new THREE.Mesh(rbox(0.1, 0.13, 0.02, 0.004), servoMat), frG); pend.position.set(0.4, 0.18, -0.16); pend.rotation.y = -0.4;
  const screen = own(K, "frame", new THREE.Mesh(box(0.08, 0.06, 0.002), new THREE.MeshPhysicalMaterial({ color: 0x0c4a6e, roughness: 0.2, emissive: 0x0369a1, emissiveIntensity: 0.4 })), pend); screen.position.set(0, 0.025, 0.011);

  // ── 2. tank: X/Y cross table + stainless dielectric work tank ──
  const tkG = K.group("tank"); rootG.add(tkG);
  const saddle = own(K, "tank", new THREE.Mesh(box(0.5, 0.035, 0.36), castDark), tkG); saddle.position.set(0.04, -0.262, 0.02);
  [-0.12, 0.16].forEach((z) => { const r = own(K, "tank", new THREE.Mesh(box(0.5, 0.01, 0.016), steel), tkG); r.position.set(0.04, -0.24, z); });
  const tableMove = new THREE.Group(); tkG.add(tableMove);
  const xtable = own(K, "tank", new THREE.Mesh(box(0.46, 0.03, 0.34), cast), tableMove); xtable.position.set(0.04, -0.222, 0.02);
  const tankFloor = own(K, "tank", new THREE.Mesh(box(0.44, 0.01, 0.32), stainless), tableMove); tankFloor.position.set(0.04, -0.202, 0.02);
  // tank walls: stainless back & sides, transparent front for viewing
  const wallB = own(K, "tank", new THREE.Mesh(box(0.44, 0.17, 0.008), stainless), tableMove); wallB.position.set(0.04, -0.112, -0.136);
  [-1, 1].forEach((s) => { const w = own(K, "tank", new THREE.Mesh(box(0.008, 0.17, 0.32), stainless), tableMove); w.position.set(0.04 + s * 0.216, -0.112, 0.02); });
  const wallF = own(K, "tank", new THREE.Mesh(box(0.44, 0.17, 0.006), tankGlass), tableMove); wallF.position.set(0.04, -0.112, 0.176);
  const rim = own(K, "tank", new THREE.Mesh(box(0.45, 0.008, 0.012), stainless), tableMove); rim.position.set(0.04, -0.026, 0.176);
  const waterM = own(K, "tank", new THREE.Mesh(box(0.424, 0.14, 0.304), water), tableMove); waterM.position.set(0.04, -0.126, 0.02);
  // dielectric supply hose
  const hose = own(K, "tank", new THREE.Mesh(tube([[0.25, -0.19, -0.13], [0.3, -0.24, -0.2], [0.36, -0.28, -0.22]], 0.008, 20), new THREE.MeshPhysicalMaterial({ color: 0x1f2937, roughness: 0.6 })), tkG);

  // workpiece support frame inside tank: two rails + fixture clamps
  const supL = own(K, "workpiece", new THREE.Mesh(box(0.03, 0.06, 0.26), stainless), tableMove); supL.position.set(-0.06, -0.167, 0.02);
  const supR = own(K, "workpiece", new THREE.Mesh(box(0.03, 0.06, 0.26), stainless), tableMove); supR.position.set(0.2, -0.167, 0.02);

  // ── 7. workpiece: clamped steel block with start hole, cut kerf and slug ──
  const wpG = K.group("workpiece"); rootG.add(wpG);
  const wpMove = new THREE.Group(); tableMove.add(wpMove);
  const WPY = -0.122, WPT = 0.03;
  const wp = own(K, "workpiece", new THREE.Mesh(box(0.24, WPT, 0.18), wpMat), wpMove); wp.position.set(0.07, WPY, 0.02);
  // clamps: strap clamps bolted to support rails
  [-0.06, 0.2].forEach((x) => { const c = own(K, "workpiece", new THREE.Mesh(box(0.05, 0.01, 0.04), K.mat("workpiece", "dark")), wpMove); c.position.set(x, WPY + WPT / 2 + 0.005, 0.085);
    const b = bolt(K, "workpiece", wpMove, 0.005); b.position.set(x, WPY + WPT / 2 + 0.014, 0.085); });
  // slug: square piece that is cut free, drops slightly at the end
  const slug = own(K, "workpiece", new THREE.Mesh(box(0.06, WPT * 0.98, 0.06), new THREE.MeshPhysicalMaterial({ color: 0xaab4c2, metalness: 0.95, roughness: 0.3 })), wpMove);
  slug.position.set(0.1, WPY, 0.0);
  // kerf around slug: 4 thin glowing strips on top, revealed progressively
  const kerfMat = new THREE.MeshBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.9, toneMapped: false });
  const kerfParts = [];
  const kdef = [
    [0.066, 0.004, 0.1 - 0.0, -0.031], // we'll compute properly below
  ]; void kdef;
  const mkKerf = (w, d, x, z) => { const m = new THREE.Mesh(box(w, 0.0012, d), kerfMat); m.raycast = () => {}; m.position.set(x, WPY + WPT / 2 + 0.0007, z); m.visible = false; wpMove.add(m); kerfParts.push(m); return m; };
  // path: start hole at (0.1, 0.075) -> (0.1, 0.03) -> around square [0.07..0.13] x [-0.03..0.03]
  mkKerf(0.003, 0.045, 0.1, 0.0525);          // lead-in
  mkKerf(0.003, 0.062, 0.069, 0.0);           // left side
  mkKerf(0.062, 0.003, 0.1, -0.031);          // back side
  mkKerf(0.003, 0.062, 0.131, 0.0);           // right side
  mkKerf(0.062, 0.003, 0.1, 0.031);           // front side
  const startHole = own(K, "workpiece", new THREE.Mesh(cyl(0.004, WPT + 0.001, 16), K.mat("workpiece", "dark")), wpMove); startHole.position.set(0.1, WPY, 0.075);
  const sparks = [];
  for (let i = 0; i < 10; i++) { const s = glow(wpMove, new THREE.SphereGeometry(0.0022, 6, 5), i % 2 ? 0xdbeafe : 0xffffff, 0); sparks.push(s); }
  const sparkHalo = glow(wpMove, new THREE.SphereGeometry(0.009, 12, 10), 0xbfdbfe, 0);

  // ── 4. guides: upper & lower diamond wire guides ──
  const gdG = K.group("guides"); rootG.add(gdG);
  const upGuideBody = own(K, "guides", new THREE.Mesh(cyl(0.016, 0.03, 24), steel), gdG); upGuideBody.position.set(0.1, 0.165, 0.0);
  const upGuide = own(K, "guides", new THREE.Mesh(cyl(0.008, 0.006, 20), diamond), gdG); upGuide.position.set(0.1, 0.148, 0.0);
  const loGuideBody = own(K, "guides", new THREE.Mesh(cyl(0.018, 0.025, 24), steel), gdG); loGuideBody.position.set(0.1, -0.128 + 0.0, 0.0); loGuideBody.position.y = -0.124;
  // lower guide sits just under the workpiece; lower head top
  const loGuide = own(K, "guides", new THREE.Mesh(cyl(0.008, 0.006, 20), diamond), gdG); loGuide.position.set(0.1, -0.142 + 0.0, 0.0); loGuide.position.y = -0.143 - 0.0;
  // power feed contacts
  const contactU = own(K, "guides", new THREE.Mesh(box(0.012, 0.006, 0.008), brassM), gdG); contactU.position.set(0.112, 0.172, 0.0);
  const contactL = own(K, "guides", new THREE.Mesh(box(0.012, 0.006, 0.008), brassM), gdG); contactL.position.set(0.112, -0.118, 0.0);

  // ── 5. flush: upper & lower flushing nozzles + dielectric streams ──
  const flG = K.group("flush"); rootG.add(flG);
  const upNoz = own(K, "flush", new THREE.Mesh(cyl(0.022, 0.018, 24, 0.012), stainless), flG); upNoz.position.set(0.1, 0.138 - 0.0, 0.0); upNoz.position.y = 0.136;
  const loNoz = own(K, "flush", new THREE.Mesh(cyl(0.012, 0.016, 24, 0.022), stainless), flG); loNoz.position.set(0.1, -0.15, 0.0);
  const upHose = own(K, "flush", new THREE.Mesh(tube([[0.1, 0.2, -0.035], [0.1, 0.24, -0.08], [0.0, 0.27, -0.1], [-0.24, 0.26, -0.12]], 0.005, 24), new THREE.MeshPhysicalMaterial({ color: 0x0ea5e9, roughness: 0.5 })), flG);
  const streamU = glow(flG, cyl(0.012, 1, 16, 0.006, true), 0x38bdf8, 0);
  const streamL = glow(flG, cyl(0.006, 1, 16, 0.012, true), 0x38bdf8, 0);

  // ── 6. wire: thin brass wire running vertically through the workpiece ──
  const wrG = K.group("wire"); rootG.add(wrG);
  const wireV = own(K, "wire", new THREE.Mesh(cyl(0.0013, 1, 6), brassM), wrG);
  const wireGlow = glow(wrG, cyl(0.0026, 1, 6), 0xfde68a, 0.0);

  // ── 3. supply: wire supply spool, tension brake rollers, pinch feed (side cabinet) ──
  const spG = K.group("supply"); rootG.add(spG);
  const cab = own(K, "supply", new THREE.Mesh(rbox(0.2, 0.5, 0.24, 0.008), paint), spG); cab.position.set(-0.5, -0.08, -0.02);
  const cabBack = own(K, "supply", new THREE.Mesh(box(0.19, 0.48, 0.006), new THREE.MeshPhysicalMaterial({ color: 0xcbd5e1, metalness: 0.3, roughness: 0.5 })), spG); cabBack.position.set(-0.5, -0.08, 0.1);
  const spool = new THREE.Group(); spG.add(spool); spool.position.set(-0.5, 0.08, 0.115);
  const spoolCore = own(K, "supply", new THREE.Mesh(cyl(0.05, 0.03, 32), brassM), spool); spoolCore.rotation.x = Math.PI / 2;
  [-1, 1].forEach((s) => { const fl = own(K, "supply", new THREE.Mesh(cyl(0.062, 0.004, 32), K.mat("supply", "dark")), spool); fl.rotation.x = Math.PI / 2; fl.position.z = s * 0.017; });
  const spoolShaft = own(K, "supply", new THREE.Mesh(cyl(0.008, 0.02, 12), steel), spool); spoolShaft.rotation.x = Math.PI / 2; spoolShaft.position.z = 0.024;
  // tension brake rollers
  const rollers = [];
  [[-0.44, 0.0], [-0.47, -0.07], [-0.43, -0.14]].forEach(([x, y]) => {
    const r = own(K, "supply", new THREE.Mesh(cyl(0.016, 0.012, 24), steel), spG); r.rotation.x = Math.PI / 2; r.position.set(x, y, 0.115); rollers.push(r);
    const groove = own(K, "supply", new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.002, 6, 24), K.mat("supply", "dark")), spG); groove.position.set(x, y, 0.121);
  });
  const tensionArm = own(K, "supply", new THREE.Mesh(box(0.006, 0.06, 0.006), K.mat("supply", "dark")), spG); tensionArm.position.set(-0.52, -0.1, 0.115);
  const dancer = own(K, "supply", new THREE.Mesh(cyl(0.012, 0.012, 20), steel), spG); dancer.rotation.x = Math.PI / 2; dancer.position.set(-0.52, -0.13, 0.115);
  // wire path from spool to upper arm: visible brass wire segments
  const wirePath1 = own(K, "supply", new THREE.Mesh(tube([[-0.5, 0.13, 0.115], [-0.44, 0.016, 0.115], [-0.47, -0.054, 0.115], [-0.43, -0.124, 0.115], [-0.36, -0.05, 0.06], [-0.33, 0.2, -0.02], [-0.2, 0.31, -0.02], [0.1, 0.31, -0.0], [0.1, 0.18, 0.0]], 0.0014, 80), brassM), spG);
  // upper guide roller on top of column
  const topRoller = own(K, "supply", new THREE.Mesh(cyl(0.018, 0.012, 24), steel), spG); topRoller.rotation.x = Math.PI / 2; topRoller.position.set(-0.3, 0.3, -0.0 + 0.0); topRoller.position.z = -0.005;

  // ── 8. take-up: lower pinch rollers, take-up spool / chopper ──
  const tuG = K.group("takeup"); rootG.add(tuG);
  const pinch = [];
  [[-0.44, -0.22], [-0.47, -0.22]].forEach(([x, y]) => { const r = own(K, "takeup", new THREE.Mesh(cyl(0.014, 0.014, 24), new THREE.MeshPhysicalMaterial({ color: 0x111827, roughness: 0.7 })), tuG); r.rotation.x = Math.PI / 2; r.position.set(x, y, 0.115); pinch.push(r); });
  const pinchMotor = own(K, "takeup", new THREE.Mesh(cyl(0.018, 0.04, 18), servoMat), tuG); pinchMotor.rotation.x = Math.PI / 2; pinchMotor.position.set(-0.455, -0.22, 0.07);
  const takeup = new THREE.Group(); tuG.add(takeup); takeup.position.set(-0.52, -0.28, 0.115);
  const tuCore = own(K, "takeup", new THREE.Mesh(cyl(0.03, 0.026, 28), brassM), takeup); tuCore.rotation.x = Math.PI / 2;
  [-1, 1].forEach((s) => { const fl = own(K, "takeup", new THREE.Mesh(cyl(0.04, 0.004, 28), K.mat("takeup", "dark")), takeup); fl.rotation.x = Math.PI / 2; fl.position.z = s * 0.015; });
  const chopper = own(K, "takeup", new THREE.Mesh(box(0.03, 0.03, 0.03), steel), tuG); chopper.position.set(-0.45, -0.29, 0.115);
  const wirePath2 = own(K, "takeup", new THREE.Mesh(tube([[0.1, -0.15, 0.0], [0.1, -0.19, 0.0], [-0.1, -0.21, 0.0], [-0.3, -0.22, 0.04], [-0.42, -0.21, 0.115], [-0.455, -0.236, 0.115], [-0.5, -0.27, 0.115]], 0.0014, 60), brassM), tuG);
  const bin = own(K, "takeup", new THREE.Mesh(box(0.08, 0.04, 0.06), K.mat("takeup", "dark")), tuG); bin.position.set(-0.45, -0.345, 0.115);

  const lb = [
    mkLabel28(K.root, "WIRE FED & TENSIONED", "#fbbf24", -0.3, 0.26, 0.1, 0.2),
    mkLabel28(K.root, "THREADED THROUGH GUIDES", "#38bdf8", 0.12, 0.3, 0.1, 0.2),
    mkLabel28(K.root, "DIELECTRIC FLUSHING JETS", "#0ea5e9", 0.2, 0.32, 0.1, 0.2),
    mkLabel28(K.root, "PULSED SPARKS ERODE METAL", "#bfdbfe", -0.2, 0.3, 0.12, 0.2),
    mkLabel28(K.root, "CNC TABLE FOLLOWS THE PATH", "#a855f7", -0.22, 0.22, 0.14, 0.2),
    mkLabel28(K.root, "SLUG FREE · WIRE COLLECTED", "#22c55e", -0.22, 0.22, 0.14, 0.2),
  ];

  const hud = makeWireEdmHud();
  const CAMS = [
    [[-0.08, -0.04, 0.0], 0.58, [0.36, 0.26, 0.89]],
    [[0.04, 0.0, 0.0], 0.5, [0.3, 0.18, 0.94]],
    [[0.04, -0.04, 0.0], 0.5, [0.26, 0.14, 0.95]],
    [[0.02, -0.06, 0.0], 0.46, [0.22, 0.2, 0.95]],
    [[0.02, -0.08, 0.0], 0.44, [0.2, 0.6, 0.78]],
    [[-0.08, -0.06, 0.0], 0.58, [-0.34, 0.26, 0.9]],
  ];

  // wire path in workpiece local coords (relative to wpMove origin which is table)
  const cutPath = (u) => {
    const pts = [[0.1, 0.075], [0.1, 0.03], [0.069, 0.03], [0.069, -0.031], [0.131, -0.031], [0.131, 0.031], [0.069, 0.031]];
    const seg = [];
    for (let i = 0; i < pts.length - 1; i++) seg.push(Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]));
    const tot = seg.reduce((a, b) => a + b, 0);
    let d = c01(u) * tot;
    for (let i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) { const f = Math.min(1, d / seg[i]); return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; } d -= seg[i]; }
    return pts[0];
  };

  return {
    K, closeup: "workpiece", closeDir: [0.3, 0.3, 2.0], steps: WIREEDM_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      frame: [-0.05, 0.0, -0.04], tank: [0, -0.04, 0.05], supply: [-0.07, 0.02, 0.02], guides: [0.05, 0.04, 0.03],
      flush: [0.06, -0.02, 0.05], wire: [0.03, 0.0, 0.07], workpiece: [0, 0.05, 0.04], takeup: [-0.07, -0.04, 0.02],
    },
    animate(t) {
      const p = t % WIREEDM_T, S = wireEdmState(p), ph = S.ph;
      spool.rotation.z = -t * 1.2 * S.feed;
      takeup.rotation.z = t * 2.0 * S.feed;
      rollers.forEach((r, i) => { r.rotation.z = t * 2.5 * S.feed * (i % 2 ? -1 : 1); });
      pinch.forEach((r, i) => { r.rotation.z = t * 3 * S.feed * (i ? -1 : 1); });
      dancer.position.y = -0.13 - 0.01 * Math.sin(t * 2) * S.feed;
      // table moves so the wire (fixed at x=0.1,z=0) traces the path: workpiece moves opposite
      const [cx, cz] = ph <= 1 ? [0.1, 0.075] : cutPath(S.cut);
      // before threading, wire is at start hole
      const dx = 0.1 - cx, dz = 0.0 - cz;
      wpMove.position.set(dx, 0, dz);
      tableMove.position.set(dx * 0.0, 0, dz * 0.0);
      // wire vertical from upper guide to lower guide; visible after threading
      const yTop = 0.146, yBot = -0.15;
      const vis = ph === 0 ? S.feed : 1;
      const yEnd = lerp(yTop, yBot, ph === 0 ? 0 : ph === 1 ? S.threaded : 1);
      const len = Math.max(0.001, yTop - yEnd);
      wireV.scale.y = len; wireV.position.set(0.1, yTop - len / 2, 0.0);
      wireV.visible = vis > 0.05;
      wireGlow.scale.y = len; wireGlow.position.copy(wireV.position);
      wireGlow.material.opacity = S.spark * 0.6;
      // flushing streams: upper from nozzle down to workpiece top, lower from below up
      const wpTop = WPY + WPT / 2, wpBot = WPY - WPT / 2;
      const uTop = 0.127, uLen = Math.max(0.002, uTop - wpTop);
      streamU.scale.y = uLen; streamU.position.set(0.1, uTop - uLen / 2, 0);
      streamU.material.opacity = S.flush * 0.35;
      const lBot = -0.142 + 0.0, lLen = Math.max(0.002, wpBot - (-0.142));
      streamL.scale.y = lLen; streamL.position.set(0.1, wpBot - lLen / 2, 0);
      streamL.material.opacity = S.flush * 0.35;
      // kerf reveal: fractions of path
      const cuts = [0.1, 0.3, 0.55, 0.8, 1.0];
      kerfParts.forEach((k, i) => { k.visible = S.cut > (i === 0 ? 0.01 : cuts[i - 1]); });
      // sparks around the wire at the workpiece mid
      sparkHalo.position.set(0.1 - dx, WPY, 0.0 - dz);
      sparkHalo.material.opacity = S.spark * (0.35 + 0.35 * Math.abs(Math.sin(t * 25)));
      sparks.forEach((s, i) => {
        const a = t * 14 + i * 0.63;
        const rr = 0.004 + 0.004 * ((i * 7) % 3);
        s.position.set(0.1 - dx + Math.cos(a) * rr, WPY + Math.sin(i * 2.1 + t * 9) * WPT * 0.45, 0.0 - dz + Math.sin(a) * rr);
        s.material.opacity = S.spark * (0.4 + 0.6 * Math.abs(Math.sin(t * 30 + i)));
      });
      slug.position.y = WPY - S.done * 0.012;
      setEm(brassM, [0.4, 0.3, 0.05], S.spark * 0.3);
      fadeLb28(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #109 工業 3D 列印機（SLM 金屬粉床） Industrial Metal 3D Printer — SLM / LPBF
// machine frame with cutaway inert-gas build chamber, top optical module cutaway (fiber collimator, X & Y
// galvanometer mirrors, F-theta lens), powder feed piston, build piston with emerging part, overflow bin,
// motorized recoater blade, argon recirculation filter & blower.
// ═══════════════════════════════════════════════════════════════════════════════
export function buildIndustrial3dPrinter() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0.0, 0.0, 0); rootG.scale.setScalar(1.0); K.root.add(rootG);

  const frameMat = new THREE.MeshPhysicalMaterial({ color: 0xd9dee5, metalness: 0.2, roughness: 0.45 });
  const frameDark = new THREE.MeshPhysicalMaterial({ color: 0x374151, metalness: 0.4, roughness: 0.5 });
  const accent = new THREE.MeshPhysicalMaterial({ color: 0x0f766e, metalness: 0.3, roughness: 0.45 });
  const glassPane = new THREE.MeshPhysicalMaterial({ color: 0xd9f99d, roughness: 0.05, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide });
  const steel = new THREE.MeshPhysicalMaterial({ color: 0xc9ced6, metalness: 1, roughness: 0.26 });
  const plateMat = new THREE.MeshPhysicalMaterial({ color: 0x8b95a3, metalness: 0.9, roughness: 0.35 });
  const powderMat = new THREE.MeshPhysicalMaterial({ color: 0x8d95a3, metalness: 0.55, roughness: 0.9 });
  const powderTop = new THREE.MeshPhysicalMaterial({ color: 0xa3abb8, metalness: 0.5, roughness: 0.95 });
  const partMat = new THREE.MeshPhysicalMaterial({ color: 0xb87333, metalness: 0.85, roughness: 0.38 });
  const opticShell = new THREE.MeshPhysicalMaterial({ color: 0x1f2937, metalness: 0.4, roughness: 0.4, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide });
  const mirrorMat = new THREE.MeshPhysicalMaterial({ color: 0xfbbf24, metalness: 1, roughness: 0.08 });
  const lensMat = new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, roughness: 0.05, transparent: true, opacity: 0.7, clearcoat: 1 });
  const bladeMat = new THREE.MeshPhysicalMaterial({ color: 0xea580c, roughness: 0.55 });
  const servoMat = new THREE.MeshPhysicalMaterial({ color: 0x111827, metalness: 0.4, roughness: 0.45 });

  const BED_Y = -0.1; // powder bed surface

  // ── 1. frame: machine frame, cutaway sealed build chamber, control panel ──
  const frG = K.group("frame"); rootG.add(frG);
  const lowerCab = own(K, "frame", new THREE.Mesh(rbox(0.78, 0.26, 0.46, 0.008), new THREE.MeshPhysicalMaterial({ color: 0xd9dee5, metalness: 0.15, roughness: 0.4, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide })), frG); lowerCab.position.set(0.0, -0.26, 0);
  // cabinet frame edges so the cutaway base still reads as a welded enclosure
  [[-0.39, -0.13], [0.39, -0.13], [-0.39, -0.39], [0.39, -0.39]].forEach(([x, y]) => { const e = own(K, "frame", new THREE.Mesh(box(0.012, 0.012, 0.46), frameDark), frG); e.position.set(x, y, 0); });
  [-0.39, -0.13].forEach((y) => { const e = own(K, "frame", new THREE.Mesh(box(0.78, 0.01, 0.01), frameDark), frG); e.position.set(0, y, 0.23); });
  const cabDoor = own(K, "frame", new THREE.Mesh(box(0.3, 0.2, 0.004), new THREE.MeshPhysicalMaterial({ color: 0xc7cdd6, roughness: 0.45, transparent: true, opacity: 0.12, depthWrite: false })), frG); cabDoor.position.set(-0.18, -0.26, 0.232);
  const doorHandle = own(K, "frame", new THREE.Mesh(box(0.008, 0.05, 0.008), frameDark), frG); doorHandle.position.set(-0.06, -0.26, 0.237);
  const stripe = own(K, "frame", new THREE.Mesh(box(0.782, 0.02, 0.462), accent), frG); stripe.position.set(0, -0.15, 0);
  [-0.34, 0.34].forEach((x) => [-0.19, 0.19].forEach((z) => { const f = own(K, "frame", new THREE.Mesh(cyl(0.022, 0.014, 16), K.mat("frame", "dark")), frG); f.position.set(x, -0.398, z); }));
  // chamber floor plate
  // chamber floor built from strips around the three cylinder openings (feed, build, overflow)
  [[-0.345, 0.05, 0.42, 0], [0.285, 0.17, 0.42, 0], [-0.155, 0.03, 0.42, 0], [0.125, 0.05, 0.42, 0]].forEach(([x, w, d, z]) => { const f = own(K, "frame", new THREE.Mesh(box(w, 0.014, d), plateMat), frG); f.position.set(x, BED_Y - 0.007, z); });
  [[-0.24, 0.14], [0.0, 0.2], [0.2, 0.1]].forEach(([x, w]) => [-1, 1].forEach((sz) => { const f = own(K, "frame", new THREE.Mesh(box(w, 0.014, 0.11), plateMat), frG); f.position.set(x, BED_Y - 0.007, sz * 0.155); }));
  // chamber walls: back solid, sides solid, front glass (cutaway view), roof
  const backW = own(K, "frame", new THREE.Mesh(box(0.74, 0.36, 0.012), frameMat), frG); backW.position.set(0, 0.08, -0.204);
  [-1, 1].forEach((s) => { const w = own(K, "frame", new THREE.Mesh(box(0.012, 0.36, 0.42), frameMat), frG); w.position.set(s * 0.364, 0.08, 0); });
  const frontGlass = own(K, "frame", new THREE.Mesh(box(0.72, 0.34, 0.006), glassPane), frG); frontGlass.position.set(0, 0.08, 0.204);
  const roof = own(K, "frame", new THREE.Mesh(box(0.74, 0.014, 0.42), frameMat), frG); roof.position.set(0, 0.267, 0);
  // door frame outline on front
  [[-0.36, 0.0, 0.012, 0.36], [0.36, 0.0, 0.012, 0.36]].forEach(([x, y, w, h]) => { const f = own(K, "frame", new THREE.Mesh(box(w, h, 0.01), frameDark), frG); f.position.set(x, 0.08, 0.206); });
  [[0, 0.255, 0.73, 0.012], [0, -0.095, 0.73, 0.012]].forEach(([x, y, w, h]) => { const f = own(K, "frame", new THREE.Mesh(box(w, h, 0.01), frameDark), frG); f.position.set(x, y, 0.206); });
  const handle = own(K, "frame", new THREE.Mesh(box(0.012, 0.08, 0.012), steel), frG); handle.position.set(0.31, 0.08, 0.214);
  // glove ports on the front glass
  [-0.12, 0.12].forEach((x) => { const gp = own(K, "frame", new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.006, 8, 28), frameDark), frG); gp.position.set(x, 0.02, 0.209); });
  // top housing for optics
  const topBox = own(K, "frame", new THREE.Mesh(rbox(0.3, 0.12, 0.26, 0.006), new THREE.MeshPhysicalMaterial({ color: 0xd9dee5, metalness: 0.2, roughness: 0.45, transparent: true, opacity: 0.22, depthWrite: false })), frG); topBox.position.set(0.0, 0.334, -0.02);
  // control panel on the right side
  const panelArm = own(K, "frame", new THREE.Mesh(cyl(0.008, 0.08, 10), steel), frG); panelArm.rotation.z = Math.PI / 2; panelArm.position.set(0.41, 0.12, 0.1);
  const panel = own(K, "frame", new THREE.Mesh(rbox(0.02, 0.14, 0.11, 0.004), servoMat), frG); panel.position.set(0.46, 0.1, 0.1);
  const pScreen = own(K, "frame", new THREE.Mesh(box(0.002, 0.08, 0.09), new THREE.MeshPhysicalMaterial({ color: 0x0c4a6e, roughness: 0.2, emissive: 0x0369a1, emissiveIntensity: 0.4 })), frG); pScreen.position.set(0.471, 0.11, 0.1);
  const stack = own(K, "frame", new THREE.Mesh(cyl(0.012, 0.05, 16), new THREE.MeshPhysicalMaterial({ color: 0x22c55e, roughness: 0.4, emissive: 0x14532d })), frG); stack.position.set(0.3, 0.3, 0.14);

  // ── 2. optics: fiber collimator, X & Y galvanometer mirrors, F-theta lens ──
  const opG = K.group("optics"); rootG.add(opG);
  const optBack = own(K, "optics", new THREE.Mesh(box(0.28, 0.1, 0.006), new THREE.MeshPhysicalMaterial({ color: 0x374151, roughness: 0.5 })), opG); optBack.position.set(0, 0.334, -0.14);
  const optShell = own(K, "optics", new THREE.Mesh(box(0.28, 0.1, 0.24), opticShell), opG); optShell.position.set(0, 0.334, -0.02);
  // fiber input from the left + collimator
  const fiberIn = own(K, "optics", new THREE.Mesh(tube([[-0.3, 0.36, -0.06], [-0.22, 0.35, -0.06], [-0.14, 0.345, -0.06]], 0.005, 20), new THREE.MeshPhysicalMaterial({ color: 0xfacc15, roughness: 0.45 })), opG);
  const collimator = own(K, "optics", new THREE.Mesh(cyl(0.012, 0.05, 20), steel), opG); collimator.rotation.z = Math.PI / 2; collimator.position.set(-0.105, 0.345, -0.06);
  const collLens = own(K, "optics", new THREE.Mesh(cyl(0.009, 0.004, 20), lensMat), opG); collLens.rotation.z = Math.PI / 2; collLens.position.set(-0.078, 0.345, -0.06);
  // X galvo: motor along Z with mirror
  const galvoXMotor = own(K, "optics", new THREE.Mesh(cyl(0.013, 0.04, 20), servoMat), opG); galvoXMotor.rotation.x = Math.PI / 2; galvoXMotor.position.set(-0.04, 0.345, -0.1);
  const galvoX = new THREE.Group(); opG.add(galvoX); galvoX.position.set(-0.04, 0.345, -0.06);
  const mirX = own(K, "optics", new THREE.Mesh(cyl(0.012, 0.002, 24), mirrorMat), galvoX); mirX.rotation.x = Math.PI / 2; mirX.rotation.y = Math.PI / 4;
  // Y galvo
  const galvoYMotor = own(K, "optics", new THREE.Mesh(cyl(0.013, 0.04, 20), servoMat), opG); galvoYMotor.position.set(0.03, 0.375, -0.06);
  const galvoY = new THREE.Group(); opG.add(galvoY); galvoY.position.set(0.03, 0.345, -0.06);
  const mirY = own(K, "optics", new THREE.Mesh(cyl(0.012, 0.002, 24), mirrorMat), galvoY); mirY.rotation.z = Math.PI / 2; mirY.rotation.x = Math.PI / 4;
  // beam bender down to F-theta
  const bender = own(K, "optics", new THREE.Mesh(box(0.024, 0.002, 0.024), mirrorMat), opG); bender.position.set(0.03, 0.345, 0.0); bender.rotation.x = Math.PI / 4;
  // F-theta lens in roof
  const fthetaMount = own(K, "optics", new THREE.Mesh(cyl(0.034, 0.02, 28), frameDark), opG); fthetaMount.position.set(0.03, 0.262, 0.0);
  const ftheta = own(K, "optics", new THREE.Mesh(lathe([[0, -0.006], [0.026, -0.004], [0.028, 0.0], [0.026, 0.005], [0, 0.007]], 32), lensMat), opG); ftheta.position.set(0.03, 0.256, 0.0);
  // internal beam segments
  const b1 = glow(opG, cyl(0.0022, 1, 8), 0xff3b5c, 0);
  const b2 = glow(opG, cyl(0.0022, 1, 8), 0xff3b5c, 0);
  const b3 = glow(opG, cyl(0.0022, 1, 8), 0xff3b5c, 0);

  // ── 3. laser: scanning beam from F-theta to powder bed + melt pool ──
  const lsG = K.group("laser"); rootG.add(lsG);
  const scanBeam = glow(lsG, cyl(0.0016, 1, 8, 0.003), 0xff4d6d, 0);
  const meltPool = glow(lsG, new THREE.SphereGeometry(0.005, 10, 8), 0xfff1c2, 0);
  const meltHalo = glow(lsG, new THREE.SphereGeometry(0.011, 12, 10), 0xfb923c, 0);
  const scanSparks = [];
  for (let i = 0; i < 8; i++) scanSparks.push(glow(lsG, new THREE.SphereGeometry(0.0018, 5, 4), 0xffd27a, 0));

  // ── 4. powder: powder bed surfaces (feed, build, overflow) ──
  const pwG = K.group("powder"); rootG.add(pwG);
  // cylinder walls under the bed plate
  const cylWallMat = new THREE.MeshPhysicalMaterial({ color: 0x64748b, metalness: 0.85, roughness: 0.35, transparent: true, opacity: 0.72, depthWrite: false, side: THREE.DoubleSide });
  const feedWall = own(K, "powder", new THREE.Mesh(box(0.14, 0.22, 0.2), cylWallMat), pwG); feedWall.position.set(-0.24, -0.215, 0);
  const buildWall = own(K, "powder", new THREE.Mesh(box(0.2, 0.22, 0.2), cylWallMat), pwG); buildWall.position.set(0.0, -0.215, 0);
  const overWall = own(K, "powder", new THREE.Mesh(box(0.1, 0.16, 0.2), cylWallMat), pwG); overWall.position.set(0.2, -0.185, 0);
  // openings in floor: visually the powder surfaces
  const feedPowder = own(K, "powder", new THREE.Mesh(box(0.136, 0.1, 0.196), powderMat), pwG);
  const buildPowder = own(K, "powder", new THREE.Mesh(box(0.196, 0.1, 0.196), new THREE.MeshPhysicalMaterial({ color: 0x8d95a3, metalness: 0.4, roughness: 0.9, transparent: true, opacity: 0.55, depthWrite: false })), pwG);
  const overPowder = own(K, "powder", new THREE.Mesh(box(0.096, 0.03, 0.196), powderMat), pwG); overPowder.position.set(0.2, BED_Y - 0.1, 0);
  const freshLayer = own(K, "powder", new THREE.Mesh(box(0.196, 0.0025, 0.196), powderTop), pwG);
  // bed plate strips between cylinders
  [[-0.155, 0.03], [0.125, 0.05], [-0.335, 0.05], [0.31, 0.1]].forEach(([x, w]) => { const s = own(K, "powder", new THREE.Mesh(box(w, 0.004, 0.22), plateMat), pwG); s.position.set(x, BED_Y - 0.002, 0); });

  // ── 5. feed piston ──
  const fpG = K.group("feedPiston"); rootG.add(fpG);
  const feedPlate = own(K, "feedPiston", new THREE.Mesh(box(0.136, 0.012, 0.196), plateMat), fpG);
  const feedRod = own(K, "feedPiston", new THREE.Mesh(cyl(0.012, 0.12, 16), steel), fpG);
  const feedMotor = own(K, "feedPiston", new THREE.Mesh(cyl(0.022, 0.04, 18), servoMat), fpG); feedMotor.position.set(-0.24, -0.36, 0);

  // ── 6. build piston + half-built part ──
  const bpG = K.group("buildPiston"); rootG.add(bpG);
  const buildPlate = own(K, "buildPiston", new THREE.Mesh(box(0.196, 0.012, 0.196), plateMat), bpG);
  const buildRod = own(K, "buildPiston", new THREE.Mesh(cyl(0.014, 0.12, 16), steel), bpG);
  const buildMotor = own(K, "buildPiston", new THREE.Mesh(cyl(0.024, 0.04, 18), servoMat), bpG); buildMotor.position.set(0.0, -0.36, 0);
  // half-built part: a gear-like disc with teeth and hub, sitting on build plate, emerging from powder
  const gearShapeSLM = new THREE.Shape();
  const GT = 14;
  for (let i = 0; i < GT; i++) {
    const a = (i / GT) * TAU, p = TAU / GT;
    [[0.04, 0], [0.052, 0.15], [0.052, 0.35], [0.04, 0.5]].forEach(([r, f], k) => { const an = a + f * p; const x = Math.cos(an) * r, y = Math.sin(an) * r; (i === 0 && k === 0) ? gearShapeSLM.moveTo(x, y) : gearShapeSLM.lineTo(x, y); });
  }
  gearShapeSLM.closePath();
  const gh = new THREE.Path(); gh.absarc(0, 0, 0.012, 0, TAU, true); gearShapeSLM.holes.push(gh);
  const PART_H = 0.085;
  const part = own(K, "buildPiston", new THREE.Mesh(extrude(gearShapeSLM, PART_H, 0.0005), partMat), bpG); part.rotation.x = -Math.PI / 2;
  const spokes = [];
  for (let i = 0; i < 5; i++) { const sp = own(K, "buildPiston", new THREE.Mesh(box(0.026, PART_H, 0.006), partMat), bpG); spokes.push(sp); }
  // scanned outline on the powder surface
  const scanLineMat = new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.95, toneMapped: false });
  const scanSegs = [];
  const outline = [];
  for (let i = 0; i < GT; i++) { const a = (i / GT) * TAU, p = TAU / GT; [[0.04, 0], [0.052, 0.15], [0.052, 0.35], [0.04, 0.5]].forEach(([r, f]) => { const an = a + f * p; outline.push([Math.cos(an) * r, Math.sin(an) * r]); }); }
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i], b = outline[(i + 1) % outline.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const m = new THREE.Mesh(box(len + 0.0008, 0.0012, 0.0025), scanLineMat); m.raycast = () => {};
    m.position.set((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2); m.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    m.visible = false; bpG.add(m); scanSegs.push({ m, a, b });
  }

  // ── 7. recoater: motorized blade on linear rail ──
  const rcG = K.group("recoater"); rootG.add(rcG);
  const rcRail = own(K, "recoater", new THREE.Mesh(box(0.66, 0.012, 0.016), steel), rcG); rcRail.position.set(-0.02, BED_Y + 0.07, -0.15);
  const rcScrew = own(K, "recoater", new THREE.Mesh(cyl(0.004, 0.64, 10), steel), rcG); rcScrew.rotation.z = Math.PI / 2; rcScrew.position.set(-0.02, BED_Y + 0.055, -0.15);
  const rcMotor = own(K, "recoater", new THREE.Mesh(cyl(0.016, 0.04, 18), servoMat), rcG); rcMotor.rotation.z = Math.PI / 2; rcMotor.position.set(0.34, BED_Y + 0.06, -0.15);
  const rcMove = new THREE.Group(); rcG.add(rcMove);
  const rcCarriage = own(K, "recoater", new THREE.Mesh(box(0.03, 0.03, 0.03), frameDark), rcMove); rcCarriage.position.set(0, BED_Y + 0.062, -0.15);
  const rcArm = own(K, "recoater", new THREE.Mesh(box(0.016, 0.014, 0.26), alu28()), rcMove); rcArm.position.set(0, BED_Y + 0.05, -0.02);
  const rcBladeHolder = own(K, "recoater", new THREE.Mesh(box(0.012, 0.03, 0.24), steel), rcMove); rcBladeHolder.position.set(0, BED_Y + 0.03, 0.0);
  const rcBlade = own(K, "recoater", new THREE.Mesh(box(0.006, 0.018, 0.236), bladeMat), rcMove); rcBlade.position.set(0, BED_Y + 0.009, 0.0);
  function alu28() { return new THREE.MeshPhysicalMaterial({ color: 0xd1d5db, metalness: 0.85, roughness: 0.32 }); }

  // ── 8. gas: argon recirculation filter & blower ──
  const gsG = K.group("gasSystem"); rootG.add(gsG);
  const filter = own(K, "gasSystem", new THREE.Mesh(cyl(0.045, 0.16, 28), new THREE.MeshPhysicalMaterial({ color: 0x9ca3af, metalness: 0.8, roughness: 0.35 })), gsG); filter.position.set(0.47, -0.2, -0.1);
  for (let i = 0; i < 3; i++) { const band = own(K, "gasSystem", new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.003, 6, 28), frameDark), gsG); band.rotation.x = Math.PI / 2; band.position.set(0.47, -0.26 + i * 0.06, -0.1); }
  const blower = own(K, "gasSystem", new THREE.Mesh(cyl(0.04, 0.05, 24), new THREE.MeshPhysicalMaterial({ color: 0x2563eb, metalness: 0.4, roughness: 0.45 })), gsG); blower.position.set(0.47, -0.05, -0.1);
  const blowerMot = own(K, "gasSystem", new THREE.Mesh(cyl(0.022, 0.05, 18), servoMat), gsG); blowerMot.position.set(0.47, 0.0, -0.1);
  const pipe1 = own(K, "gasSystem", new THREE.Mesh(tube([[0.47, -0.12, -0.1], [0.47, -0.02, -0.1], [0.47, -0.02, -0.1]], 0.01, 8), steel), gsG);
  const pipeOut = own(K, "gasSystem", new THREE.Mesh(tube([[0.47, -0.29, -0.1], [0.42, -0.32, -0.16], [0.37, -0.05, -0.2], [0.365, 0.06, -0.19]], 0.009, 30), steel), gsG);
  const pipeIn = own(K, "gasSystem", new THREE.Mesh(tube([[-0.365, 0.04, -0.19], [-0.42, 0.0, -0.2], [-0.5, -0.1, -0.16], [0.42, -0.12, -0.1], [0.47, -0.12, -0.1]], 0.009, 40), steel), gsG);
  void pipe1;
  const gasFlow = [];
  for (let i = 0; i < 10; i++) gasFlow.push(glow(gsG, new THREE.SphereGeometry(0.004, 6, 5), 0x5eead4, 0));
  const o2Gauge = own(K, "gasSystem", new THREE.Mesh(cyl(0.018, 0.008, 24), steel), gsG); o2Gauge.rotation.x = Math.PI / 2; o2Gauge.position.set(0.25, 0.2, 0.209);

  const lb = [
    mkLabel28(K.root, "FEED PISTON RAISES POWDER", "#475569", -0.2, 0.2, 0.22, 0.2),
    mkLabel28(K.root, "RECOATER SPREADS A THIN LAYER", "#f59e0b", -0.02, 0.2, 0.22, 0.2),
    mkLabel28(K.root, "GALVO LASER MELTS THE SECTION", "#f43f5e", 0.04, 0.2, 0.22, 0.2),
    mkLabel28(K.root, "BUILD PISTON LOWERS ONE LAYER", "#38bdf8", 0.02, 0.2, 0.22, 0.2),
    mkLabel28(K.root, "RECOATER RETURNS", "#a855f7", -0.05, 0.2, 0.22, 0.2),
    mkLabel28(K.root, "LAYER BY LAYER · PART GROWS", "#22c55e", 0.0, 0.2, 0.22, 0.2),
  ];

  const hud = makeMetal3dpHud();
  const CAMS = [
    [[-0.02, -0.02, 0.0], 0.56, [0.36, 0.26, 0.89]],
    [[-0.02, -0.04, 0.0], 0.5, [0.3, 0.3, 0.9]],
    [[0.02, 0.08, 0.0], 0.46, [0.26, 0.2, 0.94]],
    [[0.0, -0.1, 0.0], 0.44, [0.3, 0.2, 0.93]],
    [[-0.02, -0.02, 0.0], 0.5, [-0.3, 0.28, 0.9]],
    [[0.0, -0.04, 0.0], 0.54, [0.34, 0.34, 0.87]],
  ];

  return {
    K, closeup: "optics", closeDir: [0.3, 0.2, 2.0], steps: METAL3DP_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      frame: [0, 0.0, -0.04], optics: [0, 0.08, 0], laser: [0.04, 0.04, 0.04], powder: [0, -0.02, 0.05],
      feedPiston: [-0.06, -0.05, 0], buildPiston: [0, -0.07, 0.02], recoater: [0, 0.05, 0.05], gasSystem: [0.08, 0, -0.02],
    },
    animate(t) {
      const p = t % METAL3DP_T, S = metal3dpState(p), ph = S.ph;
      // pistons
      const feedTop = BED_Y - 0.03 + S.feed * 0.026; // powder top rises above bed then gets scraped
      const feedPlateY = feedTop - 0.1;
      feedPlate.position.set(-0.24, feedPlateY, 0);
      feedRod.position.set(-0.24, feedPlateY - 0.066, 0);
      feedPowder.scale.y = 1; feedPowder.position.set(-0.24, feedPlateY + 0.006 + 0.05, 0);
      const lowerAmt = S.lower * 0.006 + S.layers * 0.012;
      const buildPlateY = BED_Y - 0.056 - lowerAmt;
      buildPlate.position.set(0, buildPlateY, 0);
      buildRod.position.set(0, buildPlateY - 0.066, 0);
      buildPowder.position.set(0, buildPlateY + 0.006 + (BED_Y - buildPlateY - 0.006) / 2 - 0.0, 0);
      buildPowder.scale.y = Math.max(0.01, (BED_Y - buildPlateY - 0.006) / 0.1);
      // part on build plate
      const plateTop = buildPlateY + 0.006;
      part.position.set(0, plateTop + PART_H / 2 - 0.0, 0);
      part.position.y = plateTop;
      spokes.forEach((sp, i) => { const a = (i / 5) * TAU; sp.position.set(Math.cos(a) * 0.026, plateTop + PART_H / 2, Math.sin(a) * 0.026); sp.rotation.y = -a; });
      // fresh layer: revealed behind recoater as it sweeps from left to right
      const rx0 = -0.31, rx1 = 0.25;
      const rx = ph === 0 ? rx0 : lerp(rx0, rx1, S.reco);
      rcMove.position.x = rx;
      const covered = ph === 0 ? 0 : S.reco;
      freshLayer.visible = covered > 0.01 && ph !== 5;
      freshLayer.scale.x = Math.max(0.001, covered);
      freshLayer.position.set(-0.098 + 0.098 * covered - 0.0, BED_Y + 0.0012, 0);
      freshLayer.position.x = -0.098 + (0.196 * covered) / 2 - 0.0;
      if (ph >= 3) { freshLayer.visible = false; }
      // scan
      const scanning = ph === 2 || ph === 5;
      const prog = ph === 5 ? 1 : S.scan;
      scanSegs.forEach((s, i) => { s.m.visible = prog > 0 && i / scanSegs.length < prog && (ph >= 2); s.m.position.y = BED_Y + 0.0028; });
      // laser spot position along outline
      const idx = Math.min(outline.length - 1, Math.floor(prog * outline.length));
      const [ox, oz] = outline[idx];
      const spot = [ox, BED_Y + 0.003, oz];
      const lensP = [0.03, 0.25, 0.0];
      placeRod(scanBeam, lensP, spot);
      scanBeam.material.opacity = scanning && (ph === 2 || (ph === 5 && Math.sin(t * 3) > -0.2)) ? 0.85 : 0;
      meltPool.position.set(...spot); meltPool.material.opacity = ph === 2 ? 0.95 : 0;
      meltHalo.position.set(...spot); meltHalo.material.opacity = ph === 2 ? 0.45 : 0;
      scanSparks.forEach((sp, i) => {
        const k = (t * 2 + i / 8) % 1;
        sp.position.set(spot[0] + Math.cos(i * 2.3) * k * 0.02, spot[1] + Math.sin(k * Math.PI) * 0.015, spot[2] + Math.sin(i * 2.3) * k * 0.02);
        sp.material.opacity = ph === 2 ? (1 - k) * 0.9 : 0;
      });
      // internal beams
      placeRod(b1, [-0.13, 0.345, -0.06], [-0.04, 0.345, -0.06]);
      placeRod(b2, [-0.04, 0.345, -0.06], [0.03, 0.345, -0.06]);
      placeRod(b3, [0.03, 0.345, -0.06], [0.03, 0.262, 0.0]);
      [b1, b2, b3].forEach((b) => { b.material.opacity = scanning ? 0.8 : 0.15; });
      galvoX.rotation.z = scanning ? Math.sin(t * 9) * 0.18 : 0;
      galvoY.rotation.y = scanning ? Math.cos(t * 7) * 0.18 : 0;
      // gas flow across chamber
      gasFlow.forEach((gf, i) => {
        const k = (t * 0.25 + i / 10) % 1;
        gf.position.set(lerp(-0.35, 0.35, k), 0.05 + Math.sin(k * Math.PI) * 0.02, -0.17);
        gf.material.opacity = 0.5;
      });
      setEm(partMat, [0.3, 0.12, 0.02], ph === 2 ? 0.25 : 0.05);
      fadeLb28(lb, ph);
      hud.draw(p);
    },
  };
}
