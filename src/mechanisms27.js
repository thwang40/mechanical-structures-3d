import * as THREE from "three";
import { Kit, cyl, box, rbox, tube, lathe, helix, gear, extrude, sm, TAU } from "./mechanisms.js";
import {
  MOLDER_T, MOLDER_STEPS, molderState, CRANKPRESS_T, CRANKPRESS_STEPS, crankPressState, PRESSBRAKE_T, PRESSBRAKE_STEPS, pressBrakeState,
  makeMolderHud, makeCrankPressHud, makePressBrakeHud,
} from "./medviz.js";

// step label pill: canvas sized to the text so nothing is ever clipped at the pill edges
function mkLabel27(parent, text, color, x, y, z, w = 0.22) {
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
const fadeLb27 = (arr, ph) => arr.forEach((l, i) => {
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
// #104 塑膠射出成型機 Plastic Injection Molding Machine (hopper, reciprocating screw, heater bands, toggle clamp & ejector pins)
// ═══════════════════════════════════════════════════════════════════════════════
export function buildInjectionMolder() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0.0, -0.02, 0); rootG.scale.setScalar(1.0); K.root.add(rootG);

  const steel = new THREE.MeshPhysicalMaterial({ color: 0xc9ced6, metalness: 1, roughness: 0.26 });
  const chrome = new THREE.MeshPhysicalMaterial({ color: 0xe6ebf1, metalness: 1, roughness: 0.1 });
  const platenMat = new THREE.MeshPhysicalMaterial({ color: 0x8d99a8, metalness: 0.75, roughness: 0.42 });
  const bedMat = new THREE.MeshPhysicalMaterial({ color: 0x2f5d8a, metalness: 0.35, roughness: 0.5 });
  const bronze = new THREE.MeshPhysicalMaterial({ color: 0xb08d57, metalness: 1, roughness: 0.35 });
  const barrelMat = new THREE.MeshPhysicalMaterial({ color: 0xaeb6c2, metalness: 0.95, roughness: 0.3 });
  const barrelCut = new THREE.MeshPhysicalMaterial({ color: 0xb8c0cc, metalness: 0.9, roughness: 0.3, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide });
  const moldMat = new THREE.MeshPhysicalMaterial({ color: 0x7f8a9a, metalness: 0.9, roughness: 0.35 });
  const moldCut = new THREE.MeshPhysicalMaterial({ color: 0x9aa4b3, metalness: 0.8, roughness: 0.35, transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide });
  const plastic = new THREE.MeshPhysicalMaterial({ color: 0xfb923c, roughness: 0.35, emissive: 0x7c2d12, emissiveIntensity: 0.2 });
  const partMat = new THREE.MeshPhysicalMaterial({ color: 0xf97316, roughness: 0.3 });
  const pelletMat = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.4 });
  const heaterMat = new THREE.MeshPhysicalMaterial({ color: 0xc2b8a3, metalness: 0.4, roughness: 0.6 });
  const linkMat = new THREE.MeshPhysicalMaterial({ color: 0xd9a13b, metalness: 0.7, roughness: 0.38 });
  const hydMat = new THREE.MeshPhysicalMaterial({ color: 0x374151, metalness: 0.7, roughness: 0.4 });
  const AY = 0.02; // injection axis height

  // ── 8. frame: welded steel bed, feet, hydraulic power pack, tie bars, fixed & rear platens ──
  const frG = K.group("frame"); rootG.add(frG);
  // bed: two side rails + top plate + end plates (welded fabrication)
  [-1, 1].forEach((s) => {
    const rail = own(K, "frame", new THREE.Mesh(box(0.98, 0.11, 0.018), bedMat), frG); rail.position.set(0.0, -0.29, s * 0.14);
    for (let i = 0; i < 4; i++) { const rib = own(K, "frame", new THREE.Mesh(box(0.012, 0.1, 0.012), bedMat), frG); rib.position.set(-0.36 + i * 0.24, -0.29, s * 0.152); }
  });
  [-1, 1].forEach((s) => { const ep = own(K, "frame", new THREE.Mesh(box(0.018, 0.11, 0.3), bedMat), frG); ep.position.set(s * 0.49, -0.29, 0); });
  const topPlate = own(K, "frame", new THREE.Mesh(box(0.98, 0.014, 0.3), new THREE.MeshPhysicalMaterial({ color: 0x3b6d9c, metalness: 0.4, roughness: 0.45 })), frG); topPlate.position.set(0, -0.228, 0);
  // leveling feet
  [-0.44, 0.44].forEach((x) => [-0.12, 0.12].forEach((z) => {
    const pad = own(K, "frame", new THREE.Mesh(cyl(0.026, 0.012, 16), K.mat("frame", "dark")), frG); pad.position.set(x, -0.372, z);
    const stud = own(K, "frame", new THREE.Mesh(cyl(0.008, 0.03, 8), steel), frG); stud.position.set(x, -0.352, z);
  }));
  // hydraulic power pack inside the bed: tank, motor, pump, hoses
  const tank = own(K, "frame", new THREE.Mesh(rbox(0.3, 0.08, 0.24, 0.006), new THREE.MeshPhysicalMaterial({ color: 0x274c70, roughness: 0.55 })), frG); tank.position.set(0.26, -0.29, 0);
  const hMotor = own(K, "frame", new THREE.Mesh(cyl(0.03, 0.08, 20), new THREE.MeshPhysicalMaterial({ color: 0x1d4ed8, metalness: 0.4, roughness: 0.45 })), frG); hMotor.rotation.z = Math.PI / 2; hMotor.position.set(-0.2, -0.29, 0.0);
  for (let i = 0; i < 8; i++) { const fin = own(K, "frame", new THREE.Mesh(box(0.07, 0.064, 0.003), new THREE.MeshPhysicalMaterial({ color: 0x1e40af, roughness: 0.5 })), frG); fin.rotation.x = (i / 8) * Math.PI; fin.position.set(-0.2, -0.29, 0); }
  const pump = own(K, "frame", new THREE.Mesh(cyl(0.022, 0.04, 16), hydMat), frG); pump.rotation.z = Math.PI / 2; pump.position.set(-0.13, -0.29, 0);
  const gauge = own(K, "frame", new THREE.Mesh(cyl(0.014, 0.006, 16), K.mat("frame", "white")), frG); gauge.rotation.x = Math.PI / 2; gauge.position.set(0.3, -0.28, 0.153);
  const hose = own(K, "frame", new THREE.Mesh(tube([[-0.11, -0.29, 0.02], [-0.02, -0.26, 0.1], [0.1, -0.25, 0.12], [0.12, -0.22, 0.1]], 0.005, 30), K.mat("frame", "black")), frG);
  // platens: fixed platen and rear (tail) platen, cast with ribs
  const fixedPlaten = own(K, "frame", new THREE.Mesh(rbox(0.04, 0.32, 0.3, 0.006), platenMat), frG); fixedPlaten.position.set(0.07, AY, 0);
  const rearPlaten = own(K, "frame", new THREE.Mesh(rbox(0.04, 0.32, 0.3, 0.006), platenMat), frG); rearPlaten.position.set(-0.45, AY, 0);
  [fixedPlaten, rearPlaten].forEach((pl) => {
    [-1, 1].forEach((s) => { const rb = own(K, "frame", new THREE.Mesh(box(0.012, 0.26, 0.012), platenMat), frG); rb.position.set(pl.position.x + (pl === fixedPlaten ? 0.026 : -0.026), AY, s * 0.06); });
  });
  // platen feet on the bed
  [[0.07], [-0.45]].forEach(([x]) => { const ft = own(K, "frame", new THREE.Mesh(box(0.06, 0.03, 0.26), platenMat), frG); ft.position.set(x, -0.206, 0); });
  // 4 chrome tie bars with nuts outside the platens
  const TB = [];
  [-1, 1].forEach((sy) => [-1, 1].forEach((sz) => {
    const y = AY + sy * 0.125, z = sz * 0.118;
    const tb = own(K, "frame", new THREE.Mesh(cyl(0.009, 0.64, 16), chrome), frG); tb.rotation.z = Math.PI / 2; tb.position.set(-0.19, y, z);
    [0.1, -0.48].forEach((x) => { const nut = own(K, "frame", new THREE.Mesh(cyl(0.016, 0.016, 6), steel), frG); nut.rotation.z = Math.PI / 2; nut.position.set(x, y, z); });
    TB.push([y, z]);
  }));
  // front access opening in the bed showing the hydraulic power pack: tank, motor, pump, manifold
  {
    const win = own(K, "frame", new THREE.Mesh(box(0.46, 0.075, 0.004), new THREE.MeshPhysicalMaterial({ color: 0x0f1f33, roughness: 0.8 })), frG); win.position.set(0.2, -0.29, 0.1505);
    const tankF = own(K, "frame", new THREE.Mesh(rbox(0.2, 0.06, 0.02, 0.004), new THREE.MeshPhysicalMaterial({ color: 0x1e3a5f, metalness: 0.4, roughness: 0.5 })), frG); tankF.position.set(0.3, -0.29, 0.156);
    const motF = own(K, "frame", new THREE.Mesh(cyl(0.026, 0.09, 20), new THREE.MeshPhysicalMaterial({ color: 0x1d4ed8, metalness: 0.4, roughness: 0.45 })), frG); motF.rotation.z = Math.PI / 2; motF.position.set(0.08, -0.29, 0.158);
    for (let i = 0; i < 8; i++) { const fin = own(K, "frame", new THREE.Mesh(box(0.08, 0.056, 0.002), new THREE.MeshPhysicalMaterial({ color: 0x1e40af, roughness: 0.5 })), frG); fin.rotation.x = (i / 8) * Math.PI; fin.position.set(0.08, -0.29, 0.158); }
    const pumpF = own(K, "frame", new THREE.Mesh(cyl(0.018, 0.035, 16), hydMat), frG); pumpF.rotation.z = Math.PI / 2; pumpF.position.set(0.15, -0.29, 0.158);
    const manF = own(K, "frame", new THREE.Mesh(rbox(0.05, 0.035, 0.02, 0.003), steel), frG); manF.position.set(0.19, -0.285, 0.16);
    const hoseF = own(K, "frame", new THREE.Mesh(tube([[0.165, -0.29, 0.165], [0.2, -0.31, 0.17], [0.26, -0.3, 0.17], [0.3, -0.275, 0.166]], 0.004, 20), K.mat("frame", "black")), frG);
    const sight = own(K, "frame", new THREE.Mesh(box(0.03, 0.03, 0.003), new THREE.MeshPhysicalMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.7 })), frG); sight.position.set(0.34, -0.29, 0.167);
  }
  // part chute under the mold area
  const chute = own(K, "frame", new THREE.Mesh(box(0.12, 0.005, 0.14), steel), frG); chute.position.set(-0.1, -0.2, 0.03); chute.rotation.z = 0.3;
  [-1, 1].forEach((s) => { const wall = own(K, "frame", new THREE.Mesh(box(0.12, 0.02, 0.004), steel), frG); wall.position.set(-0.1, -0.19, 0.03 + s * 0.07); wall.rotation.z = 0.3; });

  // ── 6. mold: stationary cavity half + moving core half ──
  const mdG = K.group("mold"); rootG.add(mdG);
  const fixedMold = own(K, "mold", new THREE.Mesh(rbox(0.045, 0.19, 0.18, 0.004), moldMat), mdG); fixedMold.position.set(0.0275, AY, 0);
  const fixedClamp = own(K, "mold", new THREE.Mesh(rbox(0.008, 0.21, 0.2, 0.002), steel), mdG); fixedClamp.position.set(0.046, AY, 0);
  const sprue = own(K, "mold", new THREE.Mesh(lathe([[0.004, 0], [0.012, 0], [0.012, 0.006], [0.007, 0.006], [0.007, 0.05], [0.004, 0.05]], 16), steel), mdG); sprue.rotation.z = -Math.PI / 2; sprue.position.set(0.05, AY, 0);
  const locRing = own(K, "mold", new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.004, 8, 24), steel), mdG); locRing.rotation.y = Math.PI / 2; locRing.position.set(0.051, AY, 0);
  // cavity recess in the fixed half (seen when open)
  const cavFix = own(K, "mold", new THREE.Mesh(rbox(0.004, 0.1, 0.09, 0.002), K.mat("mold", "dark")), mdG); cavFix.position.set(0.006, AY, 0);
  // guide pins on the fixed half
  [[-0.08, -0.075], [0.08, -0.075], [-0.08, 0.075], [0.08, 0.075]].forEach(([y, z]) => { const gp = own(K, "mold", new THREE.Mesh(cyl(0.005, 0.03, 10, 0.004), chrome), mdG); gp.rotation.z = Math.PI / 2; gp.position.set(-0.01, AY + y, z); });
  const movingMoldG = new THREE.Group(); mdG.add(movingMoldG); // origin at the parting face when... set in animate
  const movingMold = own(K, "mold", new THREE.Mesh(rbox(0.05, 0.19, 0.18, 0.004), moldCut), movingMoldG); movingMold.position.x = -0.025;
  const coreBlock = own(K, "mold", new THREE.Mesh(rbox(0.012, 0.08, 0.07, 0.002), moldMat), movingMoldG); coreBlock.position.set(-0.006, AY, 0);
  [[-0.08, -0.075], [0.08, -0.075], [-0.08, 0.075], [0.08, 0.075]].forEach(([y, z]) => { const gb = own(K, "mold", new THREE.Mesh(new THREE.TorusGeometry(0.007, 0.002, 6, 14), bronze), movingMoldG); gb.rotation.y = Math.PI / 2; gb.position.set(-0.001, AY + y, z); });
  const fill = own(K, "mold", new THREE.Mesh(rbox(0.008, 0.098, 0.088, 0.002), plastic), movingMoldG); fill.position.set(0.0, AY, 0);
  const part = own(K, "mold", new THREE.Mesh(rbox(0.008, 0.098, 0.088, 0.002), partMat), mdG);
  const meltGlow = glow(movingMoldG, new THREE.BoxGeometry(0.01, 0.1, 0.09), 0xfb923c, 0); meltGlow.position.set(0.0, AY, 0);

  // ── 7. ejector: ejector plate, pins and ejector rod ──
  const ejPlate = own(K, "ejector", new THREE.Mesh(box(0.01, 0.12, 0.11), K.mat("ejector", "orange")), movingMoldG);
  const ejBack = own(K, "ejector", new THREE.Mesh(box(0.006, 0.13, 0.12), steel), movingMoldG);
  const pins = [];
  [[-0.03, -0.03], [0.03, -0.03], [-0.03, 0.03], [0.03, 0.03]].forEach(([y, z]) => {
    const p = own(K, "ejector", new THREE.Mesh(cyl(0.003, 0.05, 8), chrome), movingMoldG); p.rotation.z = Math.PI / 2; pins.push(p);
    void y; void z;
  });
  const pinYZ = [[-0.03, -0.03], [0.03, -0.03], [-0.03, 0.03], [0.03, 0.03]];
  const ejRod = own(K, "ejector", new THREE.Mesh(cyl(0.007, 0.06, 10), steel), movingMoldG); ejRod.rotation.z = Math.PI / 2;
  const retSprings = [];
  [[-0.05, 0], [0.05, 0]].forEach(([y]) => { const sp = own(K, "ejector", new THREE.Mesh(helix(0.006, 0.03, 5, 0.0012), steel), movingMoldG); sp.rotation.z = -Math.PI / 2; sp.position.set(-0.07, AY + y, 0); retSprings.push(sp); });

  // ── 5. toggle: moving platen, 5-point double toggle, crosshead, clamping cylinder ──
  const tgG = K.group("toggle"); rootG.add(tgG);
  const movingPlaten = own(K, "toggle", new THREE.Mesh(rbox(0.04, 0.31, 0.29, 0.006), platenMat), movingMoldG); movingPlaten.position.x = -0.07;
  [-1, 1].forEach((s) => { const rb = own(K, "toggle", new THREE.Mesh(box(0.012, 0.25, 0.012), platenMat), movingMoldG); rb.position.set(-0.096, AY, s * 0.06); });
  // bronze guide bushings where tie bars pass through the moving platen
  TB.forEach(([y, z]) => { const bu = own(K, "toggle", new THREE.Mesh(cyl(0.014, 0.05, 16, 0.014, true), bronze), movingMoldG); bu.rotation.z = Math.PI / 2; bu.position.set(-0.07, y, z); });
  // support shoes under moving platen
  const shoe = own(K, "toggle", new THREE.Mesh(box(0.05, 0.02, 0.2), platenMat), movingMoldG); shoe.position.set(-0.07, -0.21, 0);
  // clamping cylinder behind rear platen
  const clampCyl = own(K, "toggle", new THREE.Mesh(cyl(0.034, 0.1, 28), hydMat), tgG); clampCyl.rotation.z = Math.PI / 2; clampCyl.position.set(-0.52, AY, 0);
  [-1, 1].forEach((s) => { const port = own(K, "toggle", new THREE.Mesh(cyl(0.006, 0.012, 8), steel), tgG); port.position.set(-0.52 + s * 0.035, AY + 0.038, 0); });
  const clampRod = own(K, "toggle", new THREE.Mesh(cyl(0.01, 1, 12), chrome), tgG); clampRod.rotation.z = Math.PI / 2;
  const crosshead = own(K, "toggle", new THREE.Mesh(rbox(0.024, 0.07, 0.06, 0.004), linkMat), tgG);
  // toggle links: for each of upper/lower: rear link, front link, crosshead link (front & back plates each)
  const mkLinkMesh = (mat, wdt) => { const m = own(K, "toggle", new THREE.Mesh(rbox(1, wdt, 0.012, 0.005), mat), tgG); return m; };
  const TG = [];
  [-1, 1].forEach((zf) => [1, -1].forEach((s) => {
    TG.push({ z: zf * 0.04, s, rear: mkLinkMesh(linkMat, 0.02), front: mkLinkMesh(steel, 0.02), cross: mkLinkMesh(linkMat, 0.016) });
  }));
  const pinMeshes = [];
  for (let i = 0; i < 6; i++) { const p = own(K, "toggle", new THREE.Mesh(cyl(0.007, 0.1, 12), chrome), tgG); p.rotation.x = Math.PI / 2; pinMeshes.push(p); }
  // link placement helper: rbox length along X -> rotate to direction
  const putLink = (m, a, b) => {
    const A = V3(a), B = V3(b), d = new THREE.Vector3().subVectors(B, A);
    m.scale.x = Math.max(0.001, d.length() + 0.018);
    m.rotation.set(0, 0, Math.atan2(d.y, d.x));
    m.position.copy(A).add(B).multiplyScalar(0.5);
  };

  // ── 2. barrel: barrel (cutaway front), nozzle, carriage on twin guide rods ──
  const brG = K.group("barrel"); rootG.add(brG);
  const BX0 = 0.1, BX1 = 0.42;
  const barrel = own(K, "barrel", new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, BX1 - BX0, 40, 1, true, Math.PI * 0.05, Math.PI * 1.2), barrelCut), brG); barrel.rotation.z = Math.PI / 2; barrel.position.set((BX0 + BX1) / 2, AY, 0);
  const barrelSolid = own(K, "barrel", new THREE.Mesh(new THREE.CylinderGeometry(0.0355, 0.0355, BX1 - BX0, 40, 1, true, Math.PI * 1.25, Math.PI * 0.8), barrelMat), brG); barrelSolid.rotation.z = Math.PI / 2; barrelSolid.position.set((BX0 + BX1) / 2, AY, 0);
  const endCap = own(K, "barrel", new THREE.Mesh(cyl(0.046, 0.03, 28), barrelMat), brG); endCap.rotation.z = Math.PI / 2; endCap.position.set(BX1 + 0.012, AY, 0);
  const nozzle = own(K, "barrel", new THREE.Mesh(lathe([[0.004, 0], [0.014, 0.0], [0.02, 0.012], [0.036, 0.03], [0.036, 0.04], [0.0, 0.04]], 24), steel), brG); nozzle.rotation.z = Math.PI / 2; nozzle.position.set(BX0 - 0.04, AY, 0);
  const meltFront = own(K, "barrel", new THREE.Mesh(cyl(0.026, 1, 20), plastic), brG); meltFront.rotation.z = Math.PI / 2;
  // injection carriage & twin guide rods
  [-1, 1].forEach((s) => {
    const gr = own(K, "barrel", new THREE.Mesh(cyl(0.008, 0.42, 12), chrome), brG); gr.rotation.z = Math.PI / 2; gr.position.set(0.29, AY - 0.075, s * 0.07);
    const sup1 = own(K, "barrel", new THREE.Mesh(box(0.02, 0.15, 0.02), platenMat), brG); sup1.position.set(0.1, -0.145, s * 0.07);
    const sup2 = own(K, "barrel", new THREE.Mesh(box(0.02, 0.15, 0.02), platenMat), brG); sup2.position.set(0.48, -0.145, s * 0.07);
  });
  const carriage = own(K, "barrel", new THREE.Mesh(rbox(0.08, 0.05, 0.19, 0.006), platenMat), brG); carriage.position.set(BX1 + 0.02, AY - 0.04, 0);
  [-1, 1].forEach((s) => { const bush = own(K, "barrel", new THREE.Mesh(cyl(0.013, 0.06, 14, 0.013, true), bronze), brG); bush.rotation.z = Math.PI / 2; bush.position.set(BX1 + 0.02, AY - 0.075, s * 0.07); });
  const saddle = own(K, "barrel", new THREE.Mesh(box(0.05, 0.04, 0.08), platenMat), brG); saddle.position.set(0.2, AY - 0.055, 0);
  // twin injection cylinders alongside the barrel
  const injPistons = [];
  [-1, 1].forEach((s) => {
    const ic = own(K, "barrel", new THREE.Mesh(cyl(0.018, 0.16, 20), hydMat), brG); ic.rotation.z = Math.PI / 2; ic.position.set(0.34, AY, s * 0.075);
    const ir = own(K, "barrel", new THREE.Mesh(cyl(0.007, 0.14, 10), chrome), brG); ir.rotation.z = Math.PI / 2; ir.position.set(0.2, AY, s * 0.075);
    injPistons.push(ir);
    const brk = own(K, "barrel", new THREE.Mesh(box(0.02, 0.03, 0.05), hydMat), brG); brk.position.set(BX1 + 0.02, AY, s * 0.075);
  });
  // hydraulic screw-drive motor at the rear
  const screwMotor = own(K, "barrel", new THREE.Mesh(cyl(0.032, 0.07, 24), new THREE.MeshPhysicalMaterial({ color: 0x1d4ed8, metalness: 0.4, roughness: 0.45 })), brG); screwMotor.rotation.z = Math.PI / 2; screwMotor.position.set(0.5, AY, 0);
  const motorFlange = own(K, "barrel", new THREE.Mesh(cyl(0.04, 0.012, 24), hydMat), brG); motorFlange.rotation.z = Math.PI / 2; motorFlange.position.set(0.462, AY, 0);

  // ── 3. screw: reciprocating screw, varying flight depth, check ring ──
  const screwSlide = new THREE.Group(); brG.add(screwSlide);
  const screw = new THREE.Group(); screwSlide.add(screw);
  // core: feed zone thin root, compression taper, metering zone thicker root
  const core = own(K, "screw", new THREE.Mesh(lathe([[0, -0.15], [0.012, -0.15], [0.012, -0.11], [0.02, -0.04], [0.02, 0.13], [0.016, 0.15], [0, 0.15]], 24), chrome), screw); core.rotation.z = -Math.PI / 2;
  const flight = own(K, "screw", new THREE.Mesh(helix(0.0275, 0.26, 8, 0.0032), new THREE.MeshPhysicalMaterial({ color: 0xd6a94e, metalness: 1, roughness: 0.3 })), screw); flight.rotation.z = -Math.PI / 2; flight.position.x = 0.0;
  const tip = own(K, "screw", new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.03, 16), chrome), screw); tip.rotation.z = Math.PI / 2; tip.position.x = -0.165;
  const checkRing = own(K, "screw", new THREE.Mesh(cyl(0.027, 0.014, 20), K.mat("screw", "dark")), screw); checkRing.rotation.z = Math.PI / 2; checkRing.position.x = -0.135;
  const checkSeat = own(K, "screw", new THREE.Mesh(cyl(0.02, 0.006, 20, 0.013), steel), screw); checkSeat.rotation.z = Math.PI / 2; checkSeat.position.x = -0.122;
  const screwShaft = own(K, "screw", new THREE.Mesh(cyl(0.012, 0.1, 12), steel), screwSlide); screwShaft.rotation.z = Math.PI / 2; screwShaft.position.x = 0.2;

  // ── 4. heaters: ribbed ceramic heater bands with terminal blocks ──
  const htG = K.group("heaters"); rootG.add(htG);
  const bands = [], heatGlows = [];
  [0.15, 0.215, 0.28, 0.345, 0.405].forEach((x) => {
    const b = own(K, "heaters", new THREE.Mesh(cyl(0.043, 0.05, 32, 0.043, true), heaterMat), htG); b.rotation.z = Math.PI / 2; b.position.set(x, AY, 0); bands.push(b);
    for (let i = 0; i < 5; i++) { const rib = own(K, "heaters", new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.0018, 6, 32), heaterMat), htG); rib.rotation.y = Math.PI / 2; rib.position.set(x - 0.02 + i * 0.01, AY, 0); }
    const term = own(K, "heaters", new THREE.Mesh(rbox(0.022, 0.016, 0.018, 0.002), K.mat("heaters", "white")), htG); term.position.set(x, AY - 0.05, 0.012);
    [-1, 1].forEach((s) => { const sc = bolt(K, "heaters", htG, 0.003); sc.position.set(x + s * 0.006, AY - 0.059, 0.012); });
    const g = glow(htG, new THREE.CylinderGeometry(0.046, 0.046, 0.05, 24, 1, true), 0xef4444, 0); g.rotation.z = Math.PI / 2; g.position.copy(b.position); heatGlows.push(g);
  });
  // nozzle heater band
  const nb = own(K, "heaters", new THREE.Mesh(cyl(0.024, 0.018, 20, 0.024, true), heaterMat), htG); nb.rotation.z = Math.PI / 2; nb.position.set(BX0 - 0.022, AY, 0);

  // ── 1. hopper: conical stainless hopper with pellets ──
  const hpG = K.group("hopper"); rootG.add(hpG);
  const HX = 0.385;
  const hopper = own(K, "hopper", new THREE.Mesh(lathe([[0.02, 0.0], [0.024, 0.0], [0.066, 0.11], [0.062, 0.11], [0.02, 0.004]], 32), new THREE.MeshPhysicalMaterial({ color: 0xd5dde7, metalness: 0.9, roughness: 0.22, transparent: true, opacity: 0.55, side: THREE.DoubleSide })), hpG); hopper.position.set(HX, 0.1, 0);
  const hopRim = own(K, "hopper", new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.003, 6, 32), steel), hpG); hopRim.rotation.x = Math.PI / 2; hopRim.position.set(HX, 0.21, 0);
  const throat = own(K, "hopper", new THREE.Mesh(box(0.044, 0.05, 0.044), barrelMat), hpG); throat.position.set(HX, 0.075, 0);
  const slide = own(K, "hopper", new THREE.Mesh(box(0.05, 0.003, 0.03), steel), hpG); slide.position.set(HX + 0.005, 0.062, 0.026);
  const lid = own(K, "hopper", new THREE.Mesh(cyl(0.064, 0.004, 32), steel), hpG); lid.position.set(HX, 0.213, 0); lid.rotation.z = 0; 
  lid.visible = false;
  const pellets = [];
  for (let i = 0; i < 34; i++) {
    const p = own(K, "hopper", new THREE.Mesh(cyl(0.0045, 0.006, 8), pelletMat), hpG);
    const a = i * 2.4, lvl = (i % 5) / 5, rr = (0.018 + lvl * 0.035) * (0.3 + 0.7 * ((i * 7) % 10) / 10);
    p.position.set(HX + Math.cos(a) * rr, 0.115 + lvl * 0.08, Math.sin(a) * rr); p.rotation.set(i, i * 0.7, i * 0.3); pellets.push(p);
  }

  const lb = [
    mkLabel27(K.root, "SCREW TURNS · PELLETS MELT", "#38bdf8", 0.2, 0.27, 0.08, 0.2),
    mkLabel27(K.root, "TOGGLE STRAIGHTENS · MOLD CLOSES", "#f59e0b", -0.24, 0.24, 0.08, 0.2),
    mkLabel27(K.root, "SCREW PUSHES MELT INTO MOLD", "#fb923c", 0.18, -0.12, 0.1, 0.2),
    mkLabel27(K.root, "HOLDING PRESSURE · COOLING", "#ef4444", 0.02, 0.25, 0.1, 0.2),
    mkLabel27(K.root, "TOGGLE FOLDS · MOLD OPENS", "#a855f7", -0.24, 0.24, 0.08, 0.2),
    mkLabel27(K.root, "EJECTOR PINS PUSH PART OUT", "#22c55e", -0.16, 0.26, 0.1, 0.2),
  ];

  const hud = makeMolderHud();
  const CAMS = [
    [[0.0, -0.04, 0.0], 0.62, [0.3, 0.3, 0.9]],
    [[-0.08, -0.04, 0.0], 0.6, [-0.3, 0.3, 0.9]],
    [[0.02, -0.04, 0.0], 0.62, [0.25, 0.35, 0.9]],
    [[0.0, -0.04, 0.0], 0.62, [-0.2, 0.3, 0.93]],
    [[-0.08, -0.04, 0.0], 0.6, [0.3, 0.35, 0.88]],
    [[-0.06, -0.06, 0.0], 0.62, [-0.25, 0.3, 0.92]],
  ];

  // toggle geometry (XY plane)
  const XR = -0.43;        // rear link pivot x (front face of rear platen)
  const YR = 0.085;        // rear/front pivot |y| offset
  const LR = 0.1, LF = 0.1; // rear & front link lengths
  return {
    K, closeup: "screw", closeDir: [0.4, 0.3, 2.0], steps: MOLDER_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      hopper: [0.02, 0.07, 0], barrel: [0.05, 0, -0.03], screw: [0.07, 0.02, 0.03], heaters: [0.02, 0.04, 0.05],
      toggle: [-0.06, 0, 0.02], mold: [0, 0.05, 0.04], ejector: [-0.03, -0.04, 0.05], frame: [0, -0.05, -0.02],
    },
    animate(t) {
      const p = t % MOLDER_T, S = molderState(p), ph = S.ph;
      // moving mold: parting face x = 0.005 when closed, opens to the left
      const XM = lerp(-0.105, -0.0, S.clamp) + 0.005; // parting face of moving half
      movingMoldG.position.x = XM;
      // toggle: front pivots on back of moving platen
      const XF = XM - 0.09;
      const knees = [];
      [1, -1].forEach((s) => {
        const A = [XR, AY + s * YR], Bp = [XF, AY + s * YR];
        const dx = Bp[0] - A[0], dy = Bp[1] - A[1];
        const d = Math.sqrt(dx * dx + dy * dy);
        const a = (LR * LR - LF * LF + d * d) / (2 * d);
        const h = Math.sqrt(Math.max(0, LR * LR - a * a));
        const mx = A[0] + (a * dx) / d, my = A[1] + (a * dy) / d;
        // knee outward (away from axis)
        const kx = mx + (h * -dy) / d * s * -1 * 0 + (s > 0 ? -(h * dy) / d : (h * dy) / d);
        const ky = my + (s > 0 ? (h * dx) / d : -(h * dx) / d);
        knees.push({ s, A, Bp, k: [kx, ky] });
      });
      // crosshead position: follows clamp
      const chx = lerp(-0.4, -0.33, S.clamp);
      crosshead.position.set(chx, AY, 0);
      TG.forEach(({ z, s, rear, front, cross }) => {
        const kn = knees.find((q) => q.s === s);
        putLink(rear, [kn.A[0], kn.A[1], z], [kn.k[0], kn.k[1], z]);
        putLink(front, [kn.k[0], kn.k[1], z], [kn.Bp[0], kn.Bp[1], z]);
        putLink(cross, [chx, AY + s * 0.025, z], [kn.k[0], kn.k[1], z]);
      });
      const pinPts = [knees[0].A, knees[1].A, knees[0].k, knees[1].k, knees[0].Bp, knees[1].Bp];
      pinMeshes.forEach((pm, i) => { pm.position.set(pinPts[i][0], pinPts[i][1], 0); });
      const rodLen = Math.max(0.01, chx + 0.47);
      clampRod.scale.y = rodLen; clampRod.position.set(-0.47 + rodLen / 2, AY, 0);
      // screw
      screw.rotation.x = S.screwRot;
      screwSlide.position.x = S.screwBack * 0.05;
      const tipX = -0.15 + S.screwBack * 0.05 + 0.0 + 0.26 - 0.0; void tipX;
      const screwTip = 0.0 - 0.18 + S.screwBack * 0.05;
      const frontLen = Math.max(0.004, screwTip - 0.062);
      meltFront.scale.y = frontLen; meltFront.position.set(0.062 + frontLen / 2, AY, 0);
      meltFront.visible = S.shot > 0.03;
      injPistons.forEach((ir) => { ir.position.x = 0.2 + S.screwBack * 0.05; });
      // mold fill
      fill.scale.y = Math.max(0.001, S.fill); fill.scale.z = Math.max(0.001, S.fill);
      fill.visible = S.fill > 0.02 && ph !== 5;
      meltGlow.material.opacity = ph === 5 ? 0 : S.fill * (ph === 3 ? 0.25 : 0.6);
      setEm(plastic, [0.5, 0.15, 0.0], 0.3 + S.heat * 0.3);
      // ejected part
      part.visible = ph === 5;
      part.position.set(XM + 0.004 + S.eject * 0.025, AY - S.ejectDrop * 0.15, 0);
      part.rotation.z = S.ejectDrop * 0.5;
      // ejector: plate sits in the ejector box behind the core
      const ex = S.eject * 0.018;
      ejPlate.position.set(-0.062 + ex, AY, 0);
      ejBack.position.set(-0.07 + ex, AY, 0);
      pins.forEach((pn, i) => { pn.position.set(-0.035 + ex, AY + pinYZ[i][0], pinYZ[i][1]); });
      ejRod.position.set(-0.1 + ex, AY, 0);
      retSprings.forEach((sp) => { sp.scale.y = 1 - S.eject * 0.3; });
      // heaters
      heatGlows.forEach((g, i) => { g.material.opacity = S.heat * (0.3 + 0.08 * Math.sin(t * 3 + i)); });
      fadeLb27(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #105 曲柄機械沖床 Mechanical Crank Press (flywheel, pneumatic clutch-brake, crankshaft, connecting rod, ram & die set)
// ═══════════════════════════════════════════════════════════════════════════════
export function buildCrankPress() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0.0, -0.02, 0); rootG.scale.setScalar(1.0); K.root.add(rootG);

  const steel = new THREE.MeshPhysicalMaterial({ color: 0xc9ced6, metalness: 1, roughness: 0.26 });
  const chrome = new THREE.MeshPhysicalMaterial({ color: 0xe6ebf1, metalness: 1, roughness: 0.1 });
  const castIron = new THREE.MeshPhysicalMaterial({ color: 0x3f7a58, metalness: 0.35, roughness: 0.55 });
  const castDark = new THREE.MeshPhysicalMaterial({ color: 0x35684b, metalness: 0.35, roughness: 0.6 });
  const flyMat = new THREE.MeshPhysicalMaterial({ color: 0xc9ced6, metalness: 0.85, roughness: 0.38 });
  const cutMat = new THREE.MeshPhysicalMaterial({ color: 0xb8c0cc, metalness: 0.8, roughness: 0.35, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide });
  const sheetMat = new THREE.MeshPhysicalMaterial({ color: 0xc8a24a, metalness: 1, roughness: 0.3 });
  const CY = 0.2; // crankshaft axis height
  const RC = 0.04; // crank radius
  const LC = 0.21; // connecting rod length
  const CX = -0.02; // crank centre x

  // ── 8. frame: cast C-frame with ribs, bed, bolster with T-slots, feet, motor ──
  const frG = K.group("frame"); rootG.add(frG);
  // C-frame side profile (XY), extruded in Z
  const cShape = [[-0.3, -0.33], [0.2, -0.33], [0.2, -0.27], [0.12, -0.25], [0.12, -0.21], [-0.12, -0.21],
    [-0.14, -0.1], [-0.14, 0.12], [-0.1, 0.16], [0.14, 0.16], [0.14, 0.34], [-0.26, 0.34], [-0.3, 0.3]];
  const cframe = own(K, "frame", new THREE.Mesh(extrude(shapeOf(cShape), 0.07, 0.004), castIron), frG); cframe.position.z = -0.17;
  // reinforcing ribs on the back and sides
  [-1, 1].forEach((s) => {
    const rib = own(K, "frame", new THREE.Mesh(extrude(shapeOf([[-0.3, -0.3], [-0.24, -0.3], [-0.25, 0.3], [-0.3, 0.3]]), 0.012, 0.002), castDark), frG); rib.position.z = -0.17 + s * 0.106;
    const rib2 = own(K, "frame", new THREE.Mesh(box(0.012, 0.05, 0.012), castDark), frG); rib2.position.set(-0.2, -0.24, -0.17 + s * 0.106);
  });
  // feet
  [-0.26, 0.16].forEach((x) => [-1, 1].forEach((s) => { const ft = own(K, "frame", new THREE.Mesh(rbox(0.08, 0.025, 0.06, 0.004), castDark), frG); ft.position.set(x, -0.342, -0.1 + s * 0.13); }));
  // bed & bolster plate with T-slots
  const bolster = own(K, "frame", new THREE.Mesh(rbox(0.3, 0.025, 0.26, 0.003), steel), frG); bolster.position.set(-0.01, -0.197, 0.0);
  for (let i = 0; i < 3; i++) {
    const z = -0.08 + i * 0.08;
    const slot = own(K, "frame", new THREE.Mesh(box(0.3, 0.004, 0.008), K.mat("frame", "dark")), frG); slot.position.set(-0.01, -0.183, z);
    const slotB = own(K, "frame", new THREE.Mesh(box(0.3, 0.006, 0.016), K.mat("frame", "dark")), frG); slotB.position.set(-0.01, -0.188, z);
  }
  // crown: side cheeks and a top plate forming the crown housing around the crankshaft (front left open as a cutaway)
  { const cheek = own(K, "frame", new THREE.Mesh(rbox(0.4, 0.18, 0.025, 0.006), castDark), frG); cheek.position.set(-0.06, 0.25, -0.2); }
  const crownTop = own(K, "frame", new THREE.Mesh(rbox(0.4, 0.02, 0.12, 0.005), castDark), frG); crownTop.position.set(-0.06, 0.335, -0.15);
  // front of the crown is left open as a cutaway so the crank, pitman and clutch are visible
  // ram gibs (V-gibs) on the frame uprights
  [-1, 1].forEach((s) => {
    const gib = own(K, "frame", new THREE.Mesh(box(0.016, 0.22, 0.12), K.mat("frame", "dark")), frG); gib.position.set(CX + s * 0.108, 0.04, 0.0);
    for (let i = 0; i < 3; i++) { const b = bolt(K, "frame", frG, 0.004); b.rotation.z = Math.PI / 2; b.position.set(CX + s * 0.118, -0.04 + i * 0.08, 0.045); }
  });
  // motor on top of crown with pulley
  const motor = own(K, "frame", new THREE.Mesh(cyl(0.038, 0.09, 24), new THREE.MeshPhysicalMaterial({ color: 0x1d4ed8, metalness: 0.4, roughness: 0.45 })), frG); motor.rotation.x = Math.PI / 2; motor.position.set(-0.2, 0.385, -0.1);
  for (let i = 0; i < 10; i++) { const fin = own(K, "frame", new THREE.Mesh(box(0.08, 0.08, 0.0025), new THREE.MeshPhysicalMaterial({ color: 0x1e40af, roughness: 0.5 })), frG); fin.rotation.z = (i / 10) * Math.PI; fin.position.set(-0.2, 0.385, -0.1); }
  const motorBase = own(K, "frame", new THREE.Mesh(box(0.1, 0.012, 0.1), castDark), frG); motorBase.position.set(-0.2, 0.346, -0.1);
  const pulley = own(K, "frame", new THREE.Mesh(cyl(0.026, 0.024, 24), steel), frG); pulley.rotation.x = Math.PI / 2; pulley.position.set(-0.2, 0.385, -0.035);
  for (let i = 0; i < 3; i++) { const vg = own(K, "frame", new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.002, 4, 24), K.mat("frame", "dark")), frG); vg.position.set(-0.2, 0.385, -0.043 + i * 0.008); }

  // ── 1. flywheel: spoked cast flywheel with V-grooved rim, belt drive ──
  const fwG = K.group("flywheel"); rootG.add(fwG);
  const fly = new THREE.Group(); fly.position.set(0.2, CY + 0.02, -0.12); fwG.add(fly);
  const rim = own(K, "flywheel", new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.016, 12, 56), flyMat), fly);
  for (let i = 0; i < 3; i++) { const vg = own(K, "flywheel", new THREE.Mesh(new THREE.TorusGeometry(0.141, 0.0025, 4, 56), K.mat("flywheel", "dark")), fly); vg.position.z = -0.008 + i * 0.008; }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    const sp = own(K, "flywheel", new THREE.Mesh(cyl(0.007, 0.1, 10, 0.011), flyMat), fly); sp.position.set(Math.cos(a) * 0.07, Math.sin(a) * 0.07, 0); sp.rotation.z = a - Math.PI / 2;
  }
  const hub = own(K, "flywheel", new THREE.Mesh(cyl(0.032, 0.05, 24), flyMat), fly); hub.rotation.x = Math.PI / 2;
  const hubCap = own(K, "flywheel", new THREE.Mesh(cyl(0.02, 0.056, 16), steel), fly); hubCap.rotation.x = Math.PI / 2;
  // V-belts from motor pulley to flywheel rim (tangent lines)
  const beltMat = K.mat("flywheel", "black");
  [-0.006, 0.0, 0.006].forEach((dz) => {
    const b1 = own(K, "flywheel", new THREE.Mesh(tube([[-0.2, 0.411, -0.035 + dz], [0.2, CY + 0.02 + 0.141, -0.12 + dz]], 0.003, 4), beltMat), fwG);
    const b2 = own(K, "flywheel", new THREE.Mesh(tube([[-0.2, 0.359, -0.035 + dz], [0.2, CY + 0.02 - 0.141, -0.12 + dz]], 0.003, 4), beltMat), fwG);
  });
  const energyGlow = glow(fly, new THREE.TorusGeometry(0.125, 0.006, 8, 48), 0xf59e0b, 0);

  // ── 2. clutchBrake: pneumatic friction clutch & spring-applied brake ──
  const cbG = K.group("clutchBrake"); rootG.add(cbG);
  const CBX = 0.2, CBZ = -0.035;
  const cbHousing = own(K, "clutchBrake", new THREE.Mesh(cyl(0.075, 0.07, 36, 0.075, true), cutMat), cbG); cbHousing.rotation.x = Math.PI / 2; cbHousing.position.set(CBX, CY + 0.02, CBZ);
  const clutchDisc = own(K, "clutchBrake", new THREE.Mesh(cyl(0.06, 0.01, 32), K.mat("clutchBrake", "orange")), cbG); clutchDisc.rotation.x = Math.PI / 2;
  const fricLining = own(K, "clutchBrake", new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.006, 6, 32), K.mat("clutchBrake", "dark")), cbG);
  const brakeDisc = own(K, "clutchBrake", new THREE.Mesh(cyl(0.06, 0.01, 32), K.mat("clutchBrake", "red")), cbG); brakeDisc.rotation.x = Math.PI / 2;
  const pistonCB = own(K, "clutchBrake", new THREE.Mesh(cyl(0.066, 0.012, 32), steel), cbG); pistonCB.rotation.x = Math.PI / 2;
  const springs = [];
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; const sp = own(K, "clutchBrake", new THREE.Mesh(helix(0.005, 0.02, 4, 0.0012), steel), cbG); sp.rotation.x = Math.PI / 2; sp.position.set(CBX + Math.cos(a) * 0.04, CY + 0.02 + Math.sin(a) * 0.04, CBZ + 0.022); springs.push(sp); }
  const airLine = own(K, "clutchBrake", new THREE.Mesh(tube([[CBX, CY + 0.095, CBZ], [CBX + 0.05, CY + 0.13, CBZ + 0.02], [CBX + 0.09, CY + 0.05, 0.02], [CBX + 0.09, CY - 0.02, 0.05]], 0.0035, 30), K.mat("clutchBrake", "blue")), cbG);
  const airValve = own(K, "clutchBrake", new THREE.Mesh(rbox(0.03, 0.03, 0.025, 0.003), K.mat("clutchBrake", "dark")), cbG); airValve.position.set(CBX + 0.09, CY - 0.035, 0.05);
  const solenoid = own(K, "clutchBrake", new THREE.Mesh(cyl(0.008, 0.02, 10), K.mat("clutchBrake", "blue")), cbG); solenoid.position.set(CBX + 0.09, CY - 0.01, 0.05);
  const clutchGlow = glow(cbG, new THREE.TorusGeometry(0.062, 0.005, 6, 32), 0x22c55e, 0);
  const brakeGlow = glow(cbG, new THREE.TorusGeometry(0.062, 0.005, 6, 32), 0xef4444, 0);

  // ── 3. crankshaft: eccentric crankshaft with main journals & bearings ──
  const csG = K.group("crankshaft"); rootG.add(csG);
  const crank = new THREE.Group(); crank.position.set(CX, CY, 0); csG.add(crank);
  const mainJ = own(K, "crankshaft", new THREE.Mesh(cyl(0.022, 0.26, 24), steel), crank); mainJ.rotation.x = Math.PI / 2; mainJ.position.z = -0.04;
  // crank webs
  [-1, 1].forEach((s) => { const web = own(K, "crankshaft", new THREE.Mesh(extrude(shapeOf([[-0.028, -0.03], [0.028, -0.03], [0.024, RC + 0.022], [-0.024, RC + 0.022]]), 0.018, 0.002), K.mat("crankshaft", "dark")), crank); web.position.set(0, 0, 0.035 + (s > 0 ? 0.036 : 0)); });
  const crankPin = own(K, "crankshaft", new THREE.Mesh(cyl(0.017, 0.04, 20), chrome), crank); crankPin.rotation.x = Math.PI / 2; crankPin.position.set(0, RC, 0.053);
  // main journal bearings in the crown
  [-0.12, 0.0].forEach((z) => { const br = own(K, "crankshaft", new THREE.Mesh(cyl(0.032, 0.03, 24, 0.032, true), bronzeMat27()), csG); br.rotation.x = Math.PI / 2; br.position.set(CX, CY, z); });
  const crankExt = own(K, "crankshaft", new THREE.Mesh(cyl(0.018, 0.1, 16), steel), csG); crankExt.rotation.x = Math.PI / 2; crankExt.position.set(0.09, CY + 0.0, -0.02);
  crankExt.visible = false;

  // ── 4. connectingRod: pitman rod with spherical ball-screw shut-height adjuster ──
  const crG = K.group("connectingRod"); rootG.add(crG);
  const conrod = own(K, "connectingRod", new THREE.Mesh(cyl(0.02, 1, 16, 0.026), new THREE.MeshPhysicalMaterial({ color: 0xd6a94e, metalness: 1, roughness: 0.3 })), crG);
  const bigEnd = own(K, "connectingRod", new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.008, 8, 28), steel), crG);
  const bigCap = own(K, "connectingRod", new THREE.Mesh(cyl(0.02, 0.036, 20, 0.02, true), steel), crG); bigCap.rotation.x = Math.PI / 2;
  const ballScrew = own(K, "connectingRod", new THREE.Mesh(cyl(0.011, 0.05, 12), chrome), crG);
  const ballSeat = own(K, "connectingRod", new THREE.Mesh(new THREE.SphereGeometry(0.017, 16, 12), steel), crG);
  const lockNut = own(K, "connectingRod", new THREE.Mesh(cyl(0.017, 0.01, 6), K.mat("connectingRod", "dark")), crG);

  // ── 5. ram: guided ram slide ──
  const rmG = K.group("ram"); rootG.add(rmG);
  const ramG = new THREE.Group(); rmG.add(ramG);
  const ram = own(K, "ram", new THREE.Mesh(rbox(0.18, 0.13, 0.13, 0.006), new THREE.MeshPhysicalMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.35 })), ramG);
  [-1, 1].forEach((s) => { const v = own(K, "ram", new THREE.Mesh(box(0.012, 0.13, 0.13), steel), ramG); v.position.set(s * 0.094, 0, 0); });
  const ballCup = own(K, "ram", new THREE.Mesh(cyl(0.024, 0.02, 20), K.mat("ram", "dark")), ramG); ballCup.position.y = 0.07;

  // ── 6. dieSet: upper punch & lower die with guide posts and bushings ──
  const dsG = K.group("dieSet"); rootG.add(dsG);
  const upperShoe = own(K, "dieSet", new THREE.Mesh(rbox(0.2, 0.016, 0.17, 0.003), K.mat("dieSet", "dark")), ramG); upperShoe.position.y = -0.073;
  const punchHolder = own(K, "dieSet", new THREE.Mesh(rbox(0.09, 0.014, 0.09, 0.002), steel), ramG); punchHolder.position.y = -0.088;
  const punch = own(K, "dieSet", new THREE.Mesh(cyl(0.018, 0.045, 24), steel), ramG); punch.position.y = -0.117;
  const punchTip = own(K, "dieSet", new THREE.Mesh(cyl(0.0175, 0.006, 24), chrome), ramG); punchTip.position.y = -0.141;
  [-1, 1].forEach((s) => { const bush = own(K, "dieSet", new THREE.Mesh(cyl(0.013, 0.03, 16, 0.013, true), bronzeMat27()), ramG); bush.position.set(s * 0.085, -0.09, -0.065); });
  const lowerShoe = own(K, "dieSet", new THREE.Mesh(rbox(0.24, 0.02, 0.19, 0.003), K.mat("dieSet", "dark")), dsG); lowerShoe.position.set(CX, -0.174, 0);
  const dieBlock = own(K, "dieSet", new THREE.Mesh(rbox(0.12, 0.024, 0.12, 0.002), steel), dsG); dieBlock.position.set(CX, -0.152, 0);
  const dieHole = own(K, "dieSet", new THREE.Mesh(cyl(0.0185, 0.026, 24), K.mat("dieSet", "black")), dsG); dieHole.position.set(CX, -0.152, 0);
  const stripper = own(K, "dieSet", new THREE.Mesh(rbox(0.12, 0.008, 0.12, 0.002), new THREE.MeshPhysicalMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.4, transparent: true, opacity: 0.55 })), dsG); stripper.position.set(CX, -0.128, 0);
  [-1, 1].forEach((s) => { const gp = own(K, "dieSet", new THREE.Mesh(cyl(0.008, 0.1, 14), chrome), dsG); gp.position.set(CX + s * 0.085, -0.114, -0.065); });
  // clamps holding die set to bolster
  [-1, 1].forEach((s) => { const cl = own(K, "dieSet", new THREE.Mesh(box(0.03, 0.012, 0.03), steel), dsG); cl.position.set(CX + s * 0.135, -0.178, 0.06); });
  const slug = own(K, "dieSet", new THREE.Mesh(cyl(0.017, 0.003, 20), sheetMat), dsG);

  // ── 7. strip: sheet-metal strip, scrap skeleton and blanks ──
  const stG = K.group("strip"); rootG.add(stG);
  const strip = own(K, "strip", new THREE.Mesh(box(0.36, 0.003, 0.07), sheetMat), stG); strip.position.set(CX + 0.02, -0.1385, 0);
  const holes = [];
  for (let i = 0; i < 5; i++) { const h = own(K, "strip", new THREE.Mesh(new THREE.TorusGeometry(0.0175, 0.0012, 4, 20), K.mat("strip", "dark")), stG); h.rotation.x = Math.PI / 2; holes.push(h); }
  const holeDisks = [];
  for (let i = 0; i < 5; i++) { const h = own(K, "strip", new THREE.Mesh(cyl(0.0175, 0.0032, 20), K.mat("strip", "black")), stG); holeDisks.push(h); }
  const feeder = own(K, "strip", new THREE.Mesh(rbox(0.06, 0.04, 0.1, 0.004), K.mat("strip", "dark")), stG); feeder.position.set(CX - 0.2, -0.15, 0);
  const blanks = [];
  for (let i = 0; i < 3; i++) { const b = own(K, "strip", new THREE.Mesh(cyl(0.017, 0.003, 20), new THREE.MeshPhysicalMaterial({ color: 0xd6a94e, metalness: 1, roughness: 0.3 })), stG); blanks.push(b); }
  const bin = own(K, "strip", new THREE.Mesh(rbox(0.1, 0.03, 0.08, 0.003), K.mat("strip", "dark")), stG); bin.position.set(CX + 0.0, -0.3, 0.13);

  const lb = [
    mkLabel27(K.root, "MOTOR SPINS THE FLYWHEEL", "#f59e0b", 0.2, 0.4, 0.08, 0.2),
    mkLabel27(K.root, "CLUTCH ENGAGES · BRAKE RELEASES", "#22c55e", 0.24, 0.44, 0.1, 0.2),
    mkLabel27(K.root, "CRANK & ROD DRIVE RAM DOWN", "#38bdf8", -0.26, 0.44, 0.1, 0.2),
    mkLabel27(K.root, "PUNCH BLANKS THE SHEET", "#fb7185", -0.22, -0.08, 0.1, 0.2),
    mkLabel27(K.root, "RAM RETURNS TO THE TOP", "#a855f7", -0.26, 0.44, 0.1, 0.2),
    mkLabel27(K.root, "BRAKE STOPS CRANK AT TOP", "#ef4444", 0.24, 0.44, 0.1, 0.2),
  ];

  const hud = makeCrankPressHud();
  const CAMS = [
    [[0.0, -0.02, 0.0], 0.58, [0.3, 0.25, 0.92]],
    [[0.04, 0.02, 0.0], 0.56, [0.35, 0.3, 0.88]],
    [[-0.02, 0.0, 0.0], 0.58, [-0.3, 0.25, 0.92]],
    [[-0.02, -0.08, 0.0], 0.54, [0.25, 0.3, 0.92]],
    [[-0.02, 0.0, 0.0], 0.58, [-0.25, 0.3, 0.92]],
    [[0.04, 0.0, 0.0], 0.58, [0.3, 0.3, 0.9]],
  ];

  return {
    K, closeup: "clutchBrake", closeDir: [0.6, 0.2, 2.0], steps: CRANKPRESS_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      flywheel: [0.06, 0.02, -0.04], clutchBrake: [0.05, 0, 0.03], crankshaft: [0, 0.05, -0.03], connectingRod: [0.03, 0.02, 0.05],
      ram: [0, 0.02, 0.05], dieSet: [0, -0.03, 0.04], strip: [0.04, -0.02, 0.06], frame: [-0.03, -0.04, -0.03],
    },
    animate(t) {
      const p = t % CRANKPRESS_T, S = crankPressState(p), ph = S.ph;
      fly.rotation.z = S.flyRot;
      energyGlow.material.opacity = 0.25 + 0.35 * S.flySpeed;
      const th = S.theta;
      crank.rotation.z = -th;
      const px = CX + RC * Math.sin(th), py = CY + RC * Math.cos(th);
      const wy = py - Math.sqrt(Math.max(0.0001, LC * LC - (RC * Math.sin(th)) ** 2)); // ball centre
      ramG.position.set(CX, wy - 0.085, 0.0);
      placeRod(conrod, [CX, wy + 0.012, 0.053], [px, py, 0.053]);
      bigEnd.position.set(px, py, 0.053); bigCap.position.set(px, py, 0.053);
      ballScrew.position.set(CX, wy + 0.045, 0.053);
      ballSeat.position.set(CX, wy, 0.053);
      lockNut.position.set(CX, wy + 0.028, 0.053);
      clutchDisc.position.set(CBX, CY + 0.02, CBZ - 0.02 + S.clutch * 0.006);
      fricLining.position.set(CBX, CY + 0.02, CBZ - 0.02 + S.clutch * 0.006);
      brakeDisc.position.set(CBX, CY + 0.02, CBZ + 0.012);
      pistonCB.position.set(CBX, CY + 0.02, CBZ - 0.004 + S.clutch * 0.008);
      clutchGlow.position.set(CBX, CY + 0.02, CBZ - 0.02); clutchGlow.material.opacity = S.clutch * 0.8;
      brakeGlow.position.set(CBX, CY + 0.02, CBZ + 0.012); brakeGlow.material.opacity = (1 - S.clutch) * 0.7;
      springs.forEach((sp) => { sp.scale.y = 1 - S.clutch * 0.25; });
      // punching: slug falls through die
      slug.visible = S.slugFall > 0;
      slug.position.set(CX, -0.155 - S.slugFall * 0.12, 0);
      // holes in the skeleton: holes appear at the die and move left as the strip feeds
      const pitch = 0.05;
      holes.forEach((h, i) => {
        const x = CX - (S.feed - i) * pitch;
        const made = S.feed > i + 0.0 && (i < Math.floor(S.feed) || (S.punched && Math.abs(S.feed - i) < 1e-6));
        h.position.set(x, -0.1368, 0); holeDisks[i].position.set(x, -0.1385, 0);
        const vis = i < S.holesMade && x > CX - 0.2;
        h.visible = vis; holeDisks[i].visible = vis;
      });
      blanks.forEach((b, i) => {
        b.visible = S.holesMade > i;
        b.position.set(CX - 0.03 + i * 0.03, -0.283, 0.13);
      });
      fadeLb27(lb, ph);
      hud.draw(p);
    },
  };
}
function bronzeMat27() { return new THREE.MeshPhysicalMaterial({ color: 0xb08d57, metalness: 1, roughness: 0.35 }); }

// ═══════════════════════════════════════════════════════════════════════════════
// #106 液壓折彎機 Hydraulic Press Brake (dual servo hydraulic cylinders, proportional valve synchronization, punch, V-die & backgauge)
// ═══════════════════════════════════════════════════════════════════════════════
export function buildPressBrake() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0.0, -0.04, 0); rootG.scale.setScalar(1.0); K.root.add(rootG);

  const steel = new THREE.MeshPhysicalMaterial({ color: 0xc9ced6, metalness: 1, roughness: 0.26 });
  const chrome = new THREE.MeshPhysicalMaterial({ color: 0xe6ebf1, metalness: 1, roughness: 0.1 });
  const frameMat = new THREE.MeshPhysicalMaterial({ color: 0xd4a72c, metalness: 0.3, roughness: 0.5 });
  const frameDark = new THREE.MeshPhysicalMaterial({ color: 0xb8901f, metalness: 0.3, roughness: 0.55 });
  const sheetMat = new THREE.MeshPhysicalMaterial({ color: 0xd6a94e, metalness: 1, roughness: 0.28 });
  const oilMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.5, depthWrite: false });
  const cylCut = new THREE.MeshPhysicalMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.3, transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide });
  const hydMat = new THREE.MeshPhysicalMaterial({ color: 0x374151, metalness: 0.7, roughness: 0.4 });

  // ── 8. frame: twin C-frame side housings with throat cutouts, cross bracing, feet, bed ──
  const frG = K.group("frame"); rootG.add(frG);
  // side housing profile in ZY plane: z front positive. Build shape (x=z, y=y)
  const sideShape = [[-0.2, -0.34], [0.16, -0.34], [0.16, -0.24], [0.1, -0.22], [0.1, -0.17],
    [-0.02, -0.17], [-0.06, -0.1], [-0.06, 0.12], [-0.02, 0.18], [0.12, 0.2], [0.12, 0.34], [-0.2, 0.34]];
  [-1, 1].forEach((s) => {
    const side = own(K, "frame", new THREE.Mesh(extrude(shapeOf(sideShape), 0.035, 0.003), frameMat), frG);
    side.rotation.y = Math.PI / 2; side.position.set(s * 0.36 + 0.0175, 0, 0);
    // stiffener plate on outer face
    const st = own(K, "frame", new THREE.Mesh(box(0.006, 0.5, 0.04), frameDark), frG); st.position.set(s * 0.382, 0.0, -0.16);
    const ft = own(K, "frame", new THREE.Mesh(rbox(0.07, 0.025, 0.4, 0.004), frameDark), frG); ft.position.set(s * 0.36, -0.352, -0.02);
  });
  // welded cross-bracing at the back
  const brace1 = own(K, "frame", new THREE.Mesh(box(0.72, 0.05, 0.02), frameDark), frG); brace1.position.set(0, -0.05, -0.18);
  const brace2 = own(K, "frame", new THREE.Mesh(box(0.72, 0.05, 0.02), frameDark), frG); brace2.position.set(0, 0.12, -0.18);
  rod(frG, K, "frame", [-0.34, -0.03, -0.18], [0.34, 0.1, -0.18], 0.008, frameDark, 8);
  // lower bed (crowned) supporting the die
  const bed = own(K, "frame", new THREE.Mesh(rbox(0.7, 0.12, 0.1, 0.006), frameMat), frG); bed.position.set(0, -0.27, 0.0);
  const bedTop = own(K, "frame", new THREE.Mesh(box(0.7, 0.012, 0.08), steel), frG); bedTop.position.set(0, -0.204, 0.0);
  // CNC control pendant
  rod(frG, K, "frame", [0.38, 0.1, 0.1], [0.46, 0.1, 0.2], 0.008, steel, 8);
  const pendant = own(K, "frame", new THREE.Mesh(rbox(0.08, 0.1, 0.02, 0.004), K.mat("frame", "dark")), frG); pendant.position.set(0.47, 0.1, 0.21); pendant.rotation.y = -0.4;
  const screen = own(K, "frame", new THREE.Mesh(box(0.06, 0.045, 0.002), new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, emissive: 0x0c4a6e, emissiveIntensity: 0.6 })), frG); screen.position.set(0.47, 0.12, 0.222); screen.rotation.y = -0.4;

  // ── 1. cylinders: left & right (Y1/Y2) vertical hydraulic cylinders ──
  const cyG = K.group("cylinders"); rootG.add(cyG);
  const pistons = [], oils = [];
  [-1, 1].forEach((s) => {
    const x = s * 0.3;
    const body = own(K, "cylinders", new THREE.Mesh(cyl(0.042, 0.2, 32, 0.042, true), cylCut), cyG); body.position.set(x, 0.24, 0.0);
    const cap = own(K, "cylinders", new THREE.Mesh(cyl(0.05, 0.022, 32), hydMat), cyG); cap.position.set(x, 0.35, 0.0);
    const gland = own(K, "cylinders", new THREE.Mesh(cyl(0.048, 0.018, 32), hydMat), cyG); gland.position.set(x, 0.132, 0.0);
    for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + Math.PI / 4; const tb = bolt(K, "cylinders", cyG, 0.004); tb.position.set(x + Math.cos(a) * 0.044, 0.362, Math.sin(a) * 0.044); }
    const bracket = own(K, "cylinders", new THREE.Mesh(rbox(0.1, 0.05, 0.1, 0.005), frameDark), cyG); bracket.position.set(x, 0.3, -0.02);
    const oil = own(K, "cylinders", new THREE.Mesh(cyl(0.036, 0.08, 24), oilMat), cyG); oil.position.set(x, 0.29, 0.0); oils.push(oil);
    const piston = new THREE.Group(); cyG.add(piston);
    const pm = own(K, "cylinders", new THREE.Mesh(cyl(0.037, 0.018, 24), K.mat("cylinders", "orange")), piston); pm.position.set(x, 0.25, 0.0);
    const pr = own(K, "cylinders", new THREE.Mesh(cyl(0.015, 0.14, 14), chrome), piston); pr.position.set(x, 0.17, 0.0);
    pistons.push(piston);
  });

  // ── 2. valves: manifold block, proportional servo valves, oil tank, linear scales ──
  const vlG = K.group("valves"); rootG.add(vlG);
  const oilTank = own(K, "valves", new THREE.Mesh(rbox(0.34, 0.07, 0.14, 0.006), new THREE.MeshPhysicalMaterial({ color: 0x4b5563, metalness: 0.6, roughness: 0.45 })), vlG); oilTank.position.set(0, 0.375, -0.08);
  const tankTop = own(K, "valves", new THREE.Mesh(box(0.34, 0.006, 0.14), hydMat), vlG); tankTop.position.set(0, 0.412, -0.08);
  const servoMotor = own(K, "valves", new THREE.Mesh(cyl(0.026, 0.06, 20), new THREE.MeshPhysicalMaterial({ color: 0x1d4ed8, metalness: 0.4, roughness: 0.45 })), vlG); servoMotor.rotation.z = Math.PI / 2; servoMotor.position.set(-0.06, 0.375, 0.02);
  const pumpP = own(K, "valves", new THREE.Mesh(cyl(0.022, 0.035, 16), hydMat), vlG); pumpP.rotation.z = Math.PI / 2; pumpP.position.set(0.0, 0.375, 0.02);
  const manifold = own(K, "valves", new THREE.Mesh(rbox(0.12, 0.04, 0.05, 0.004), steel), vlG); manifold.position.set(0.1, 0.375, 0.0);
  [-1, 1].forEach((s) => {
    const v = own(K, "valves", new THREE.Mesh(rbox(0.04, 0.035, 0.035, 0.003), K.mat("valves", "dark")), vlG); v.position.set(s * 0.3, 0.375, 0.0);
    const sol = own(K, "valves", new THREE.Mesh(cyl(0.011, 0.035, 12), K.mat("valves", "blue")), vlG); sol.rotation.z = Math.PI / 2; sol.position.set(s * 0.3 + s * 0.036, 0.375, 0.0);
    rod(vlG, K, "valves", [s * 0.3, 0.36, 0.0], [s * 0.3, 0.36, 0.0], 0.004, steel, 8);
    // pipe from manifold to cylinder top
    const pipe = own(K, "valves", new THREE.Mesh(tube([[s * 0.1, 0.39, 0.0], [s * 0.2, 0.4, 0.0], [s * 0.3, 0.39, 0.0], [s * 0.3, 0.362, 0.0]], 0.005, 24), steel), vlG);
    // linear optical scale on side frame
    const scale = own(K, "valves", new THREE.Mesh(box(0.012, 0.26, 0.014), new THREE.MeshPhysicalMaterial({ color: 0xd1d5db, metalness: 0.7, roughness: 0.3 })), vlG); scale.position.set(s * 0.335, 0.04, 0.1);
    const reader = own(K, "valves", new THREE.Mesh(box(0.018, 0.024, 0.02), K.mat("valves", "red")), vlG); reader.position.set(s * 0.335, 0.06, 0.112);
  });
  const syncGlow = [-1, 1].map((s) => { const g = glow(vlG, new THREE.SphereGeometry(0.012, 8, 6), 0x22c55e, 0); g.position.set(s * 0.3, 0.4, 0.0); return g; });

  // ── 3. ram: upper beam guided on side linear ways ──
  const rmG = K.group("ram"); rootG.add(rmG);
  const ramG = new THREE.Group(); rmG.add(ramG);
  const beamShape = [[-0.34, 0.0], [0.34, 0.0], [0.34, 0.2], [0.2, 0.2], [0.16, 0.15], [-0.16, 0.15], [-0.2, 0.2], [-0.34, 0.2]];
  const beam = own(K, "ram", new THREE.Mesh(extrude(shapeOf(beamShape), 0.035, 0.003), frameMat), ramG); beam.position.set(0, 0.0, 0.0175);
  [-1, 1].forEach((s) => {
    const rodEye = own(K, "ram", new THREE.Mesh(rbox(0.05, 0.03, 0.05, 0.004), steel), ramG); rodEye.position.set(s * 0.3, 0.2, 0.0);
    const way = own(K, "ram", new THREE.Mesh(box(0.012, 0.16, 0.02), chrome), ramG); way.position.set(s * 0.322, 0.1, -0.03);
  });
  const clampBar = own(K, "ram", new THREE.Mesh(box(0.66, 0.022, 0.018), K.mat("ram", "dark")), ramG); clampBar.position.set(0, -0.011, 0.024);
  for (let i = 0; i < 9; i++) { const b = bolt(K, "ram", ramG, 0.004); b.rotation.x = Math.PI / 2; b.position.set(-0.28 + i * 0.07, -0.011, 0.035); }

  // ── 4. punch: gooseneck upper punch ──
  const goose = [[-0.008, 0.0], [0.008, 0.0], [0.008, -0.02], [0.022, -0.03], [0.022, -0.05], [0.004, -0.075], [0.002, -0.085], [-0.003, -0.085], [-0.004, -0.07], [-0.008, -0.03]];
  const punch = own(K, "punch", new THREE.Mesh(extrude(shapeOf(goose), 0.62, 0.001), steel), ramG); punch.position.set(0, -0.022, 0.0);
  const tang = own(K, "punch", new THREE.Mesh(box(0.012, 0.024, 0.62), steel), ramG); tang.position.set(0, -0.011, 0);
  const punchGlow = glow(ramG, new THREE.BoxGeometry(0.008, 0.004, 0.62), 0xfb7185, 0); punchGlow.position.set(0, -0.108, 0);

  // ── 5. vdie: multi-V lower die block on crowned bed ──
  const vdG = K.group("vdie"); rootG.add(vdG);
  const dieShape = [[-0.05, 0.0], [-0.03, 0.0], [-0.024, -0.012], [-0.018, 0.0], [0.018, 0.0], [0.024, -0.012], [0.03, 0.0], [0.05, 0.0], [0.05, -0.04], [-0.05, -0.04]];
  // main working V in the middle, deeper
  const dieShape2 = [[-0.05, 0.0], [-0.022, 0.0], [0.0, -0.024], [0.022, 0.0], [0.05, 0.0], [0.05, -0.04], [-0.05, -0.04]];
  void dieShape;
  const die = own(K, "vdie", new THREE.Mesh(extrude(shapeOf(dieShape2), 0.64, 0.001), new THREE.MeshPhysicalMaterial({ color: 0x6b7280, metalness: 0.9, roughness: 0.32 })), vdG); die.position.set(0, -0.158, 0.0);
  const dieHolder = own(K, "vdie", new THREE.Mesh(rbox(0.12, 0.014, 0.66, 0.002), K.mat("vdie", "dark")), vdG); dieHolder.position.set(0, -0.191, 0);
  [-1, 1].forEach((s) => { const cl = own(K, "vdie", new THREE.Mesh(box(0.014, 0.012, 0.66), steel), vdG); cl.position.set(s * 0.058, -0.19, 0); });

  // ── 6. backgauge: CNC backgauge with dual rails, crossbar and stop fingers ──
  const bgG = K.group("backgauge"); rootG.add(bgG);
  [-0.22, 0.22].forEach((x) => {
    const rail = own(K, "backgauge", new THREE.Mesh(box(0.016, 0.012, 0.18), chrome), bgG); rail.position.set(x, -0.2, -0.15);
    const railSup = own(K, "backgauge", new THREE.Mesh(box(0.02, 0.03, 0.02), K.mat("backgauge", "dark")), bgG); railSup.position.set(x, -0.19, -0.07);
  });
  const bgSlide = new THREE.Group(); bgG.add(bgSlide);
  [-0.22, 0.22].forEach((x) => { const car = own(K, "backgauge", new THREE.Mesh(rbox(0.03, 0.02, 0.035, 0.003), K.mat("backgauge", "dark")), bgSlide); car.position.set(x, -0.186, -0.16); });
  const bgBar = own(K, "backgauge", new THREE.Mesh(rbox(0.56, 0.022, 0.02, 0.003), K.mat("backgauge", "dark")), bgSlide); bgBar.position.set(0, -0.172, -0.16);
  [-0.16, 0.16].forEach((x) => {
    const finger = own(K, "backgauge", new THREE.Mesh(box(0.018, 0.012, 0.07), K.mat("backgauge", "orange")), bgSlide); finger.position.set(x, -0.158, -0.12);
    const stop = own(K, "backgauge", new THREE.Mesh(box(0.018, 0.022, 0.008), K.mat("backgauge", "orange")), bgSlide); stop.position.set(x, -0.15, -0.088);
  });
  const bgMotor = own(K, "backgauge", new THREE.Mesh(cyl(0.016, 0.045, 14), new THREE.MeshPhysicalMaterial({ color: 0x1d4ed8, metalness: 0.4, roughness: 0.45 })), bgG); bgMotor.rotation.x = Math.PI / 2; bgMotor.position.set(0.0, -0.2, -0.25);
  const bgScrew = own(K, "backgauge", new THREE.Mesh(cyl(0.004, 0.16, 8), steel), bgG); bgScrew.rotation.x = Math.PI / 2; bgScrew.position.set(0.0, -0.2, -0.15);

  // ── 7. sheet: sheet metal blank bent into a V ──
  const shG = K.group("sheet"); rootG.add(shG);
  const halfL = new THREE.Group(); shG.add(halfL); // pivot at bend line
  const halfR = new THREE.Group(); shG.add(halfR);
  const sL = own(K, "sheet", new THREE.Mesh(box(0.17, 0.003, 0.3), sheetMat), halfL); sL.position.x = -0.085;
  const sR = own(K, "sheet", new THREE.Mesh(box(0.17, 0.003, 0.3), sheetMat), halfR); sR.position.x = 0.085;
  const bendLine = own(K, "sheet", new THREE.Mesh(box(0.004, 0.0032, 0.3), sheetMat), shG);

  const lb = [
    mkLabel27(K.root, "BACKGAUGE SETS BEND POSITION", "#a855f7", 0.16, 0.0, 0.14, 0.2),
    mkLabel27(K.root, "RAM APPROACHES QUICKLY", "#38bdf8", -0.18, 0.24, 0.1, 0.2),
    mkLabel27(K.root, "PUNCH PRESSES SHEET INTO V", "#fb7185", -0.18, 0.1, 0.14, 0.2),
    mkLabel27(K.root, "VALVES KEEP BOTH SIDES LEVEL", "#22c55e", 0.16, 0.28, 0.08, 0.2),
    mkLabel27(K.root, "RAM RETURNS · SHEET SPRINGS", "#f59e0b", -0.18, 0.24, 0.1, 0.2),
    mkLabel27(K.root, "BENT PART IS REMOVED", "#fbbf24", 0.16, 0.06, 0.14, 0.2),
  ];

  const hud = makePressBrakeHud();
  const CAMS = [
    [[0.0, -0.02, 0.0], 0.7, [0.35, 0.3, 0.88]],
    [[0.0, 0.02, 0.0], 0.7, [-0.3, 0.3, 0.9]],
    [[0.0, -0.08, 0.02], 0.62, [0.3, 0.3, 0.9]],
    [[0.0, 0.0, 0.0], 0.72, [0.35, 0.3, 0.88]],
    [[0.0, -0.04, 0.0], 0.7, [-0.3, 0.3, 0.9]],
    [[0.0, -0.04, 0.0], 0.7, [0.3, 0.35, 0.88]],
  ];

  return {
    K, closeup: "vdie", closeDir: [0.3, 0.4, 2.0], steps: PRESSBRAKE_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      cylinders: [0, 0.06, 0], valves: [0, 0.05, 0.05], ram: [0, 0.03, 0.04], punch: [0, -0.02, 0.06],
      vdie: [0, -0.04, 0.04], backgauge: [0, 0.0, -0.07], sheet: [0, 0.03, 0.07], frame: [0, -0.04, -0.03],
    },
    animate(t) {
      const p = t % PRESSBRAKE_T, S = pressBrakeState(p), ph = S.ph;
      const down = S.down * 0.075;
      ramG.position.y = -down;
      pistons.forEach((ps) => { ps.position.y = -down; });
      oils.forEach((o) => { const h = Math.max(0.01, 0.07 + down); o.scale.y = h / 0.08; o.position.y = 0.339 - h / 2; });
      syncGlow.forEach((g) => { g.material.opacity = ph === 3 ? 0.8 : 0.15; });
      bgSlide.position.z = -S.gauge * 0.04;
      // bend: flanges rise; 90° included angle => each flange at 45°
      const ang = S.bend * Math.PI / 4;
      halfL.rotation.z = -ang; halfR.rotation.z = ang;
      const yTop = -0.1565;
      halfL.position.set(0, yTop, 0); halfR.position.set(0, yTop, 0);
      bendLine.position.set(0, yTop, 0); bendLine.rotation.z = 0;
      const lift = S.remove * 0.1, fwd = S.remove * 0.16;
      [halfL, halfR, bendLine].forEach((o) => { o.position.y += lift; o.position.z += fwd; });
      punchGlow.material.opacity = S.down > 0.55 ? 0.7 : 0;
      fadeLb27(lb, ph);
      hud.draw(p);
    },
  };
}
