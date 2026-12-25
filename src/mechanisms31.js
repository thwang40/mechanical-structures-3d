import * as THREE from "three";
import { Kit, cyl, box, rbox, tube, lathe, helix, gear, extrude, sm, TAU } from "./mechanisms.js";
import {
  CRANE_T, CRANE_STEPS, craneState, SORT_T, SORT_STEPS, sortState, PACK_T, PACK_STEPS, packState,
  makeCraneHud, makeSortHud, makePackHud,
} from "./medviz.js";

// step label pill: canvas sized to the text so nothing is ever clipped at the pill edges (same helper as mechanisms30.js v50)
function mkLabel31(parent, text, color, x, y, z, w = 0.22) {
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
const fadeLb31 = (arr, ph) => arr.forEach((l, i) => {
  if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18;
  else l.material.opacity = 0;
});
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
// unit-length cylinder along +Y from origin (scale.y = length) for dynamic rods / ropes
function unitRod(parent, K, id, r, mat, seg = 8) {
  const g = new THREE.CylinderGeometry(r, r, 1, seg, 1); g.translate(0, 0.5, 0);
  return own(K, id, new THREE.Mesh(g, mat), parent);
}
function placeUnit(m, a, b) {
  const A = V3(a), B = V3(b), d = new THREE.Vector3().subVectors(B, A);
  m.position.copy(A);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  m.scale.y = Math.max(1e-4, d.length());
}
function shapeOf(pts) { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; }
const lerp = (a, b, t) => a + (b - a) * t;
const c01 = (x) => Math.max(0, Math.min(1, x));
const P = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, ...o });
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
// rolling bearing drawn as rings + rolling elements, axis Y
function bearing(K, id, parent, rIn, rOut, w, kind, ringMat, rollMat) {
  const g = new THREE.Group();
  const rm = (rIn + rOut) / 2;
  const outer = own(K, id, new THREE.Mesh(new THREE.CylinderGeometry(rOut, rOut, w, 36, 1, true), ringMat), g); g.add(outer);
  const inner = own(K, id, new THREE.Mesh(new THREE.CylinderGeometry(rIn, rIn, w, 36, 1, true), ringMat), g); g.add(inner);
  [1, -1].forEach((s) => { const side = own(K, id, new THREE.Mesh(new THREE.RingGeometry(rIn, rOut, 36), ringMat), g); side.rotation.x = s * Math.PI / 2; side.position.y = s * w / 2; g.add(side); });
  const n = Math.max(8, Math.round(rm * 2 * Math.PI / ((rOut - rIn) * 0.75)));
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    let el;
    if (kind === "ball") el = new THREE.Mesh(new THREE.SphereGeometry((rOut - rIn) * 0.3, 12, 8), rollMat);
    else el = new THREE.Mesh(cyl((rOut - rIn) * 0.24, w * 0.7, 8), rollMat);
    own(K, id, el, g); el.position.set(Math.cos(a) * rm, 0, Math.sin(a) * rm); g.add(el);
  }
  parent.add(g); return g;
}
// TEFC / geared motor body: axis Y from 0..len, finned frame, fan cowl at -Y end, terminal box
function finnedMotor(K, id, parent, bodyMat, finMat, darkMat, r = 0.04, len = 0.1, fins = 14) {
  const g = new THREE.Group();
  const body = own(K, id, new THREE.Mesh(cyl(r, len, 36), bodyMat), g); body.position.y = len / 2; g.add(body);
  for (let i = 0; i < fins; i++) { const a = (i / fins) * TAU; const f = own(K, id, new THREE.Mesh(box(0.003, len * 0.86, r * 0.22), finMat), g); f.position.set(Math.cos(a) * (r + r * 0.09), len / 2, Math.sin(a) * (r + r * 0.09)); f.rotation.y = -a; g.add(f); }
  [-1, 1].forEach((s) => { const ec = own(K, id, new THREE.Mesh(cyl(r * 1.02, 0.01, 36), finMat), g); ec.position.y = s < 0 ? 0.005 : len - 0.005; g.add(ec); });
  const cowl = own(K, id, new THREE.Mesh(cyl(r * 1.04, len * 0.2, 36), finMat), g); cowl.position.y = -len * 0.1; g.add(cowl);
  const tb = own(K, id, new THREE.Mesh(rbox(r * 0.9, r * 0.5, r * 0.8, 0.003), finMat), g); tb.position.set(0, len * 0.55, r * 1.1); g.add(tb);
  parent.add(g); return g;
}
// I / H beam extruded along Z, centred; profile in XY
function ibeamGeo(h, bf, tf, tw, len) {
  const s = shapeOf([[-bf / 2, -h / 2], [bf / 2, -h / 2], [bf / 2, -h / 2 + tf], [tw / 2, -h / 2 + tf], [tw / 2, h / 2 - tf], [bf / 2, h / 2 - tf], [bf / 2, h / 2], [-bf / 2, h / 2], [-bf / 2, h / 2 - tf], [-tw / 2, h / 2 - tf], [-tw / 2, -h / 2 + tf], [-bf / 2, -h / 2 + tf]]);
  return extrude(s, len, 0.0008);
}
// flat text plate (canvas texture) for barcodes / labels, facing +Y by default
function textPlate(text, bg, fg, w, h, opts = {}) {
  const c = document.createElement("canvas"); c.width = 256; c.height = Math.round(256 * h / w); const g = c.getContext("2d");
  g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
  if (opts.barcode) {
    g.fillStyle = fg; let x = 14; let seed = 7;
    while (x < c.width - 14) { seed = (seed * 9301 + 49297) % 233280; const bw = 2 + Math.floor(seed / 233280 * 6); if (seed % 3) g.fillRect(x, 8, bw, c.height - 16); x += bw + 3; }
  } else {
    g.fillStyle = fg; g.font = "bold " + Math.round(c.height * 0.62) + "px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, c.width / 2, c.height / 2 + 2);
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({ map: tex });
}

// ═════════════════════════════════════════════════════════════════════════
// #116 橋式天車捲揚機構 Overhead Crane Hoist Mechanism
// structural H-columns carrying elevated steel I-beam runway rails, safety-yellow double-girder box-beam bridge with
// welded diaphragms, bolted end trucks with double-flanged wheels and bridge-drive geared motors, top-running hoist
// trolley, cutaway helical hoist gearbox + hoist motor + electromagnetic disc brake, grooved wire-rope drum, 4-part
// reeving to a hook block with cutaway cheek plate showing the sheaves, forged safety-latch hook lifting a machined
// steel block, festoon cable track and rubber end-stop bumpers.
// ═════════════════════════════════════════════════════════════════════════
export function buildOverheadCrane() {
  const K = new Kit();
  const rootG = new THREE.Group(); K.root.add(rootG);
  const colMat = P(0x64748b, { metalness: 0.6, roughness: 0.5 });
  const railMat = P(0x94a3b8, { metalness: 0.8, roughness: 0.35 });
  const yellow = P(0xf2b705, { metalness: 0.25, roughness: 0.45, clearcoat: 0.3 });
  const yellowDk = P(0xd19a04, { metalness: 0.25, roughness: 0.5 });
  const stripe = P(0x1f2937, { roughness: 0.6 });
  const steel = P(0xc9ced6, { metalness: 1, roughness: 0.24 });
  const steelDk = P(0x6b7280, { metalness: 1, roughness: 0.35 });
  const machined = P(0xd6dbe2, { metalness: 1, roughness: 0.18 });
  const black = P(0x111827, { roughness: 0.55 });
  const rubber = P(0x1f2937, { roughness: 0.9 });
  const ropeMat = P(0xb9c0c9, { metalness: 1, roughness: 0.35 });
  const motorBlue = P(0x1f4f8f, { metalness: 0.35, roughness: 0.45 });
  const motorDk = P(0x173b6b, { metalness: 0.35, roughness: 0.5 });
  const gearMat = P(0xd9a441, { metalness: 1, roughness: 0.3 });
  const gearMat2 = P(0xc3cad3, { metalness: 1, roughness: 0.25 });
  const brakeMat = P(0x374151, { metalness: 0.6, roughness: 0.45 });
  const hookMat = P(0xe0a526, { metalness: 0.6, roughness: 0.4 });
  const blockMat = P(0x4b6b8a, { metalness: 0.7, roughness: 0.4 });
  const loadMat = P(0x8b95a3, { metalness: 0.9, roughness: 0.35 });
  const cableMat = P(0x0f172a, { roughness: 0.7 });
  const glassCut = P(0x9fb3c8, { metalness: 0.3, roughness: 0.2, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false });

  const FLOOR = -0.36;
  const RX = 0.46;           // runway rail centre x (each side)
  const RAIL_TOP = 0.2;      // top of runway rail
  const RUN_LEN = 1.0;       // runway length along z
  const GZ = 0.1;            // girder half spacing (girders at z = ±GZ)

  // ── runway: H-columns, brackets, I-beam runway rails, end stops ──
  const rwG = K.group("runway"); rootG.add(rwG);
  const floor = own(K, "runway", new THREE.Mesh(box(1.2, 0.006, 1.2), P(0x3b4250, { roughness: 0.9 })), rwG); floor.position.y = FLOOR - 0.003;
  [-1, 1].forEach((sx) => {
    [-0.4, 0.4].forEach((z) => {
      const x = sx * RX;
      const col = own(K, "runway", new THREE.Mesh(ibeamGeo(0.07, 0.06, 0.008, 0.006, RAIL_TOP - 0.03 - 0.012 - FLOOR), colMat), rwG);
      col.rotation.x = Math.PI / 2; col.position.set(x, (FLOOR + RAIL_TOP - 0.042) / 2, z);
      const base = own(K, "runway", new THREE.Mesh(box(0.11, 0.012, 0.1), colMat), rwG); base.position.set(x, FLOOR + 0.006, z);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const ab = hexBolt(K, "runway", rwG, steelDk, 0.005, 0.006); ab.position.set(x + a * 0.04, FLOOR + 0.012, z + b * 0.036); });
      // knee brace from column to rail underside
      const br = own(K, "runway", new THREE.Mesh(box(0.006, 0.1, 0.012), colMat), rwG); br.position.set(x - sx * 0.045, RAIL_TOP - 0.1, z); br.rotation.z = -sx * 0.7;
      const cap = own(K, "runway", new THREE.Mesh(box(0.08, 0.008, 0.08), colMat), rwG); cap.position.set(x, RAIL_TOP - 0.034 - 0.004, z);
    });
    // runway girder: I-beam along Z
    const rg = own(K, "runway", new THREE.Mesh(ibeamGeo(0.03, 0.05, 0.006, 0.005, RUN_LEN), railMat), rwG); rg.position.set(sx * RX, RAIL_TOP - 0.015, 0);
    // square rail bar welded on top
    const rb = own(K, "runway", new THREE.Mesh(box(0.018, 0.008, RUN_LEN), steel), rwG); rb.position.set(sx * RX, RAIL_TOP + 0.004, 0);
    // end-stop bumpers with brackets
    [-1, 1].forEach((sz) => {
      const bk = own(K, "runway", new THREE.Mesh(box(0.05, 0.05, 0.008), yellowDk), rwG); bk.position.set(sx * RX, RAIL_TOP + 0.03, sz * (RUN_LEN / 2 - 0.004));
      const bmp = own(K, "runway", new THREE.Mesh(cyl(0.016, 0.022, 20), rubber), rwG); bmp.rotation.x = Math.PI / 2; bmp.position.set(sx * RX, RAIL_TOP + 0.035, sz * (RUN_LEN / 2 - 0.02));
    });
  });
  // festoon power cable track along the left runway (C-rail + trolleys + looped flat cable)
  const festRail = own(K, "runway", new THREE.Mesh(box(0.012, 0.016, RUN_LEN), steelDk), rwG); festRail.position.set(-RX - 0.07, RAIL_TOP - 0.005, 0);
  [-0.4, 0.4].forEach((z) => { const arm = own(K, "runway", new THREE.Mesh(box(0.07, 0.006, 0.01), colMat), rwG); arm.position.set(-RX - 0.035, RAIL_TOP - 0.02, z); });

  // ── bridge: travels along Z on the runways ──
  const bridge = new THREE.Group(); rootG.add(bridge);
  const bgG = K.group("bridge"); bridge.add(bgG);
  const G_BOT = RAIL_TOP + 0.07, G_H = 0.085, G_TOP = G_BOT + G_H, G_W = 0.05;
  const SPAN = 2 * RX + 0.02;
  [-1, 1].forEach((sz) => {
    const z = sz * GZ;
    const top = own(K, "bridge", new THREE.Mesh(box(SPAN, 0.006, G_W), yellow), bgG); top.position.set(0, G_TOP - 0.003, z);
    const bot = own(K, "bridge", new THREE.Mesh(box(SPAN, 0.006, G_W), yellow), bgG); bot.position.set(0, G_BOT + 0.003, z);
    // webs: the front (+z) web of the front girder has a window showing welded diaphragms
    if (sz > 0) {
      [-1, 1].forEach((s) => { const web = own(K, "bridge", new THREE.Mesh(box(0.2, G_H - 0.012, 0.004), yellow), bgG); web.position.set(s * (SPAN / 2 - 0.1), G_BOT + G_H / 2, z + G_W / 2 - 0.002); });
      [G_BOT + 0.006 + 0.008, G_TOP - 0.006 - 0.008].forEach((y) => { const web = own(K, "bridge", new THREE.Mesh(box(SPAN - 0.4, 0.016, 0.004), yellow), bgG); web.position.set(0, y, z + G_W / 2 - 0.002); });
      const back = own(K, "bridge", new THREE.Mesh(box(SPAN, G_H - 0.012, 0.004), yellowDk), bgG); back.position.set(0, G_BOT + G_H / 2, z - G_W / 2 + 0.002);
    } else {
      [-1, 1].forEach((s) => { const web = own(K, "bridge", new THREE.Mesh(box(SPAN, G_H - 0.012, 0.004), yellow), bgG); web.position.set(0, G_BOT + G_H / 2, z + s * (G_W / 2 - 0.002)); });
    }
    // welded internal diaphragms
    for (let i = -4; i <= 4; i++) { const d = own(K, "bridge", new THREE.Mesh(box(0.004, G_H - 0.012, G_W - 0.008), yellowDk), bgG); d.position.set(i * 0.1, G_BOT + G_H / 2, z); }
    // trolley rail on top of girder
    const tr = own(K, "bridge", new THREE.Mesh(box(SPAN - 0.12, 0.008, 0.014), steel), bgG); tr.position.set(0, G_TOP + 0.004, z);
    // hazard stripes near ends
    [-1, 1].forEach((sx) => { for (let k = 0; k < 3; k++) { const st = own(K, "bridge", new THREE.Mesh(box(0.012, G_H - 0.012, 0.001), stripe), bgG); st.position.set(sx * (SPAN / 2 - 0.1 - k * 0.024), G_BOT + G_H / 2, z + sz * (G_W / 2 + 0.0005)); st.rotation.z = 0.5; } });
    // trolley end stops
    [-1, 1].forEach((sx) => { const es = own(K, "bridge", new THREE.Mesh(box(0.012, 0.022, 0.03), yellowDk), bgG); es.position.set(sx * (SPAN / 2 - 0.05), G_TOP + 0.011, z); });
  });
  // walkway / maintenance platform along the back girder
  const walk = own(K, "bridge", new THREE.Mesh(box(SPAN - 0.16, 0.004, 0.06), steelDk), bgG); walk.position.set(0, G_BOT + 0.02, -GZ - G_W / 2 - 0.03);
  for (let i = -5; i <= 5; i++) { const post = own(K, "bridge", new THREE.Mesh(cyl(0.002, 0.05, 8), yellow), bgG); post.position.set(i * 0.08, G_BOT + 0.045, -GZ - G_W / 2 - 0.058); }
  [0.03, 0.048].forEach((dy) => { const hr = own(K, "bridge", new THREE.Mesh(box(SPAN - 0.16, 0.003, 0.003), yellow), bgG); hr.position.set(0, G_BOT + dy + 0.02, -GZ - G_W / 2 - 0.058); });

  // ── end trucks: bolted to girder ends, double-flanged wheels, bridge drive geared motors ──
  const etG = K.group("endtruck"); bridge.add(etG);
  const wheelSpin = [];
  const ET_TOP = G_BOT + 0.004;
  [-1, 1].forEach((sx) => {
    const x = sx * RX;
    const side1 = own(K, "endtruck", new THREE.Mesh(box(0.07, 0.05, 0.3), yellow), etG); side1.position.set(x - 0.03, RAIL_TOP + 0.035, 0);
    const side2 = own(K, "endtruck", new THREE.Mesh(box(0.07, 0.05, 0.3), yellow), etG); side2.position.set(x + 0.03, RAIL_TOP + 0.035, 0);
    [-1, 1].forEach((sz) => { const endp = own(K, "endtruck", new THREE.Mesh(box(0.13, 0.05, 0.012), yellowDk), etG); endp.position.set(x, RAIL_TOP + 0.035, sz * 0.144); });
    // connection plates bolted to girder ends
    [-1, 1].forEach((sz) => {
      const cp = own(K, "endtruck", new THREE.Mesh(box(0.1, 0.07, 0.008), yellowDk), etG); cp.position.set(x, G_BOT + 0.035, sz * (GZ + G_W / 2 + 0.004) * 1);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const bl = hexBolt(K, "endtruck", etG, steel, 0.004, 0.004); bl.rotation.x = sz * Math.PI / 2; bl.position.set(x + a * 0.036, G_BOT + 0.035 + b * 0.024, sz * (GZ + G_W / 2 + 0.008)); });
    });
    // wheels: double-flanged, axis X
    [-1, 1].forEach((sz) => {
      const wg = new THREE.Group(); wg.position.set(x, RAIL_TOP + 0.008 + 0.024, sz * 0.1); etG.add(wg); wheelSpin.push(wg);
      const tread = own(K, "endtruck", new THREE.Mesh(cyl(0.024, 0.026, 28), machined), wg); tread.rotation.z = Math.PI / 2;
      [-1, 1].forEach((s) => { const fl = own(K, "endtruck", new THREE.Mesh(cyl(0.031, 0.005, 28), steelDk), wg); fl.rotation.z = Math.PI / 2; fl.position.x = s * 0.0155; });
      const hub = own(K, "endtruck", new THREE.Mesh(cyl(0.008, 0.07, 16), steel), wg); hub.rotation.z = Math.PI / 2;
      const spokeMark = own(K, "endtruck", new THREE.Mesh(box(0.027, 0.003, 0.02), steelDk), wg); spokeMark.position.y = 0.012;
      // axle bearing housings on side plates
      [-1, 1].forEach((s) => { const bh = own(K, "endtruck", new THREE.Mesh(cyl(0.013, 0.008, 20), steelDk), etG); bh.rotation.z = Math.PI / 2; bh.position.set(x + s * 0.03, RAIL_TOP + 0.032, sz * 0.1); });
    });
    // bridge drive geared motor on the outer side, driving one wheel through an open gear pair
    const gm = finnedMotor(K, "endtruck", etG, motorBlue, motorDk, black, 0.022, 0.06, 12); gm.rotation.x = Math.PI / 2; gm.position.set(x + sx * 0.045, RAIL_TOP + 0.034, -0.1 - 0.0);
    gm.position.z = -0.1;
    const gbox = own(K, "endtruck", new THREE.Mesh(rbox(0.03, 0.04, 0.035, 0.004), motorDk), etG); gbox.position.set(x + sx * 0.045, RAIL_TOP + 0.034, -0.1 + 0.0);
    gbox.position.x = x + sx * 0.07;
    const pinion = own(K, "endtruck", new THREE.Mesh(gear(12, 0.0022, 0.006), gearMat), etG); pinion.rotation.y = Math.PI / 2; pinion.position.set(x + sx * 0.04, RAIL_TOP + 0.032, -0.1);
    const driven = own(K, "endtruck", new THREE.Mesh(gear(24, 0.0022, 0.006), gearMat2), etG); driven.rotation.y = Math.PI / 2; driven.position.set(x + sx * 0.04, RAIL_TOP + 0.032 - 0.0, -0.1);
    driven.position.y = RAIL_TOP + 0.032; driven.position.z = -0.1;
    // place the driven gear on the wheel axle and pinion above it
    driven.position.set(x + sx * 0.04, RAIL_TOP + 0.032, -0.1);
    pinion.position.set(x + sx * 0.04, RAIL_TOP + 0.032 + 0.0396, -0.1);
    // rubber bumper on truck ends
    [-1, 1].forEach((sz) => { const bp = own(K, "endtruck", new THREE.Mesh(cyl(0.014, 0.018, 18), rubber), etG); bp.rotation.x = Math.PI / 2; bp.position.set(x, RAIL_TOP + 0.035, sz * 0.158); });
  });

  // ── hoist trolley: travels along X on the bridge rails ──
  const trolley = new THREE.Group(); bridge.add(trolley);
  const tlG = K.group("trolley"); trolley.add(tlG);
  const T_DECK = G_TOP + 0.008 + 0.03;
  const deck = own(K, "trolley", new THREE.Mesh(box(0.2, 0.008, 2 * GZ + 0.08), yellow), tlG); deck.position.set(0, T_DECK, 0);
  [-1, 1].forEach((sx) => { const skirt = own(K, "trolley", new THREE.Mesh(box(0.006, 0.03, 2 * GZ + 0.08), yellowDk), tlG); skirt.position.set(sx * 0.097, T_DECK - 0.019, 0); });
  const tWheels = [];
  [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => {
    const wg = new THREE.Group(); wg.position.set(sx * 0.07, G_TOP + 0.008 + 0.017, sz * GZ); tlG.add(wg); tWheels.push(wg);
    const tread = own(K, "trolley", new THREE.Mesh(cyl(0.017, 0.02, 24), machined), wg); tread.rotation.x = Math.PI / 2;
    [-1, 1].forEach((s) => { const fl = own(K, "trolley", new THREE.Mesh(cyl(0.022, 0.004, 24), steelDk), wg); fl.rotation.x = Math.PI / 2; fl.position.z = s * 0.012; });
    const axle = own(K, "trolley", new THREE.Mesh(cyl(0.005, 0.05, 12), steel), tlG); axle.rotation.x = Math.PI / 2; axle.position.set(sx * 0.07, G_TOP + 0.025, sz * GZ);
    const bb = own(K, "trolley", new THREE.Mesh(box(0.026, 0.03, 0.012), yellowDk), tlG); bb.position.set(sx * 0.07, G_TOP + 0.03, sz * (GZ + 0.026));
  }));
  // cross-travel drive motor on trolley
  const ctm = finnedMotor(K, "trolley", tlG, motorBlue, motorDk, black, 0.018, 0.045, 10); ctm.rotation.x = -Math.PI / 2; ctm.position.set(-0.07, G_TOP + 0.025, GZ + 0.035);
  // trolley frame posts down between girders carrying the upper sheave
  [-1, 1].forEach((sx) => { const post = own(K, "trolley", new THREE.Mesh(box(0.008, T_DECK - (G_BOT - 0.02), 0.012), yellowDk), tlG); post.position.set(sx * 0.03, (T_DECK + G_BOT - 0.02) / 2, 0); });

  // ── hoist drive: motor + cutaway helical gearbox + electromagnetic disc brake ──
  const hgG = K.group("gearbox"); trolley.add(hgG);
  const DRUM_Y = T_DECK + 0.004 + 0.04;
  const hm = finnedMotor(K, "gearbox", hgG, motorBlue, motorDk, black, 0.03, 0.075, 14); hm.rotation.z = -Math.PI / 2; hm.position.set(-0.095, DRUM_Y, -GZ + 0.0);
  hm.position.z = 0.0;
  // gearbox housing: rectangular, front (+z) cover removed (cutaway) showing helical gears
  const GBX0 = -0.02, GBX1 = 0.03, GBZ = 0.0;
  const gbBack = own(K, "gearbox", new THREE.Mesh(box(GBX1 - GBX0, 0.08, 0.004), steelDk), hgG); gbBack.position.set((GBX0 + GBX1) / 2, DRUM_Y, -0.035);
  [[GBX0, 0.004], [GBX1, -0.004]].forEach(([x, dx]) => { const sd = own(K, "gearbox", new THREE.Mesh(box(0.004, 0.08, 0.07), steelDk), hgG); sd.position.set(x + dx, DRUM_Y, 0); });
  [DRUM_Y - 0.038, DRUM_Y + 0.038].forEach((y) => { const tb = own(K, "gearbox", new THREE.Mesh(box(GBX1 - GBX0, 0.004, 0.07), steelDk), hgG); tb.position.set((GBX0 + GBX1) / 2, y, 0); });
  // cutaway cover frame edge around the opening
  const gbFrame = own(K, "gearbox", new THREE.Mesh(box(GBX1 - GBX0, 0.006, 0.004), steel), hgG); gbFrame.position.set((GBX0 + GBX1) / 2, DRUM_Y - 0.037, 0.034);
  const gearSpin = [];
  // 3-stage helical gear train (drawn as helical-look gears with angled teeth stripes)
  const stages = [[GBX0 + 0.012, DRUM_Y + 0.018, 0.011, 14, gearMat], [GBX0 + 0.012 + 0.0, DRUM_Y - 0.012, 0.02, 26, gearMat2], [GBX1 - 0.012, DRUM_Y - 0.012, 0.022, 30, gearMat]];
  stages.forEach(([x, y, r, z, m], i) => {
    const gg = new THREE.Group(); gg.position.set(x, y, 0.0); hgG.add(gg); gearSpin.push(gg);
    const gm2 = own(K, "gearbox", new THREE.Mesh(gear(z, (2 * r) / z * 0.92, 0.014), m), gg); gg.add(gm2);
    for (let k = 0; k < z; k++) { const a = (k / z) * TAU; const t = own(K, "gearbox", new THREE.Mesh(box(0.0015, 0.0025, 0.015), steelDk), gg); t.position.set(Math.cos(a) * r * 0.97, Math.sin(a) * r * 0.97, 0.0075); t.rotation.z = a; t.rotation.y = 0.35; }
    const sh = own(K, "gearbox", new THREE.Mesh(cyl(0.004, 0.07, 12), steel), gg); sh.rotation.x = Math.PI / 2;
    const brg = bearing(K, "gearbox", hgG, 0.004, 0.009, 0.004, "ball", steel, machined); brg.rotation.x = Math.PI / 2; brg.position.set(x, y, -0.03);
  });
  // electromagnetic disc brake at the motor rear (non-drive end), cutaway cover
  const brakeG = new THREE.Group(); brakeG.position.set(-0.095 - 0.075 - 0.012, DRUM_Y, 0); hgG.add(brakeG);
  const bDisc = own(K, "gearbox", new THREE.Mesh(cyl(0.022, 0.004, 32), machined), brakeG); bDisc.rotation.z = Math.PI / 2;
  const bHousing = own(K, "gearbox", new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.022, 32, 1, true, Math.PI * 0.15, Math.PI * 1.2), brakeMat), brakeG); bHousing.rotation.z = Math.PI / 2; bHousing.position.x = -0.006;
  const armature = own(K, "gearbox", new THREE.Mesh(cyl(0.026, 0.005, 32), steelDk), brakeG); armature.rotation.z = Math.PI / 2; armature.position.x = 0.006;
  const coil = own(K, "gearbox", new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.004, 8, 32), P(0xb45309, { metalness: 0.6, roughness: 0.4 })), brakeG); coil.rotation.y = Math.PI / 2; coil.position.x = -0.012;
  const bPad = own(K, "gearbox", new THREE.Mesh(cyl(0.021, 0.003, 32), P(0x78350f, { roughness: 0.8 })), brakeG); bPad.rotation.z = Math.PI / 2; bPad.position.x = -0.004;

  // ── wire-rope drum: grooved, axis X, with wound cable ──
  const drG = K.group("drum"); trolley.add(drG);
  const drumSpin = new THREE.Group(); drumSpin.position.set(0.0, DRUM_Y, 0); drG.add(drumSpin);
  const DR = 0.034, DL = 0.13;
  drumSpin.position.x = 0.0;
  const drumBody = own(K, "drum", new THREE.Mesh(cyl(DR, DL, 40), steelDk), drumSpin); drumBody.rotation.z = Math.PI / 2;
  [-1, 1].forEach((s) => { const flg = own(K, "drum", new THREE.Mesh(cyl(DR + 0.012, 0.005, 40), steel), drumSpin); flg.rotation.z = Math.PI / 2; flg.position.x = s * (DL / 2 + 0.0025); });
  const NG = 22;
  for (let i = 0; i < NG; i++) { const gr = own(K, "drum", new THREE.Mesh(new THREE.TorusGeometry(DR + 0.0005, 0.0012, 6, 40), steel), drumSpin); gr.rotation.y = Math.PI / 2; gr.position.x = -DL / 2 + 0.006 + i * ((DL - 0.012) / (NG - 1)); }
  // wound rope: helix lying on the drum (dynamic length by scaling visible wraps -> use fixed helix + moving rope ends)
  const wound = own(K, "drum", new THREE.Mesh(helix(DR + 0.003, DL - 0.02, 16, 0.0028), ropeMat), drumSpin); wound.rotation.z = -Math.PI / 2; wound.position.x = (DL - 0.02) / 2;
  const drumShaft = own(K, "drum", new THREE.Mesh(cyl(0.007, DL + 0.08, 16), steel), drG); drumShaft.rotation.z = Math.PI / 2; drumShaft.position.set(0.02, DRUM_Y, 0);
  [-1, 1].forEach((s) => { const pb = own(K, "drum", new THREE.Mesh(rbox(0.016, 0.05, 0.03, 0.003), yellowDk), drG); pb.position.set(s * (DL / 2 + 0.014), DRUM_Y - 0.02, 0);
    const bc = own(K, "drum", new THREE.Mesh(cyl(0.012, 0.018, 20), steelDk), drG); bc.rotation.z = Math.PI / 2; bc.position.set(s * (DL / 2 + 0.014), DRUM_Y, 0); });
  // rope guide ring around drum
  const guide = own(K, "drum", new THREE.Mesh(new THREE.TorusGeometry(DR + 0.009, 0.003, 8, 40), yellow), drG); guide.rotation.y = Math.PI / 2; guide.position.set(0.0, DRUM_Y, 0);

  // ── hook block: cheek plates (front cut away), two sheaves, crosshead, forged hook with safety latch ──
  const hkG = K.group("hookblock"); trolley.add(hkG);
  const hookBlk = new THREE.Group(); hkG.add(hookBlk);
  const SHEAVE_R = 0.022;
  const cheekBack = own(K, "hookblock", new THREE.Mesh(rbox(0.03, 0.075, 0.004, 0.008), yellow), hookBlk); cheekBack.position.set(0, 0.0, -0.02);
  // front cheek: frame only (cutaway window) so the sheaves are visible
  [[-0.013, 0], [0.013, 0]].forEach(([x]) => { const e = own(K, "hookblock", new THREE.Mesh(box(0.004, 0.075, 0.004), yellow), hookBlk); e.position.set(x, 0, 0.02); });
  [[0.033], [-0.033]].forEach(([y]) => { const e = own(K, "hookblock", new THREE.Mesh(box(0.03, 0.009, 0.004), yellow), hookBlk); e.position.set(0, y, 0.02); });
  const sheaveSpin = [];
  [-1, 1].forEach((sx) => {
    const sg = new THREE.Group(); sg.position.set(sx * 0.0, 0.012, 0); hookBlk.add(sg); sheaveSpin.push(sg);
    sg.position.x = 0; sg.position.z = 0;
  });
  // two sheaves side by side along Z? Use one sheave axis along Z with two grooves -> model two sheaves stacked along X
  sheaveSpin.length = 0;
  [-1, 1].forEach((sx) => {
    const sg = new THREE.Group(); sg.position.set(sx * 0.0, 0.012, sx * 0.008); hookBlk.add(sg); sheaveSpin.push(sg);
    const disc = own(K, "hookblock", new THREE.Mesh(cyl(SHEAVE_R, 0.007, 32), machined), sg); disc.rotation.x = Math.PI / 2;
    const groove = own(K, "hookblock", new THREE.Mesh(new THREE.TorusGeometry(SHEAVE_R - 0.001, 0.0025, 6, 32), steelDk), sg);
    const web = own(K, "hookblock", new THREE.Mesh(cyl(SHEAVE_R * 0.55, 0.008, 24), steel), sg); web.rotation.x = Math.PI / 2;
  });
  const sheavePin = own(K, "hookblock", new THREE.Mesh(cyl(0.005, 0.046, 14), steel), hookBlk); sheavePin.rotation.x = Math.PI / 2; sheavePin.position.set(0, 0.012, 0);
  // crosshead / thrust bearing + hook shank
  const cross = own(K, "hookblock", new THREE.Mesh(box(0.026, 0.01, 0.044), steelDk), hookBlk); cross.position.set(0, -0.036, 0);
  const nut = own(K, "hookblock", new THREE.Mesh(cyl(0.008, 0.008, 6), steel), hookBlk); nut.position.set(0, -0.044, 0);
  const shank = own(K, "hookblock", new THREE.Mesh(cyl(0.005, 0.012, 14), hookMat), hookBlk); shank.position.set(0, -0.05, 0);
  // forged hook: curved tube from shank down and around
  const hookPts = [];
  for (let i = 0; i <= 30; i++) { const a = -Math.PI * 0.5 + (i / 30) * Math.PI * 1.55; hookPts.push([Math.cos(a) * 0.018 + 0.018, -0.056 - 0.018 + Math.sin(a) * 0.018 - 0.0, 0]); }
  hookPts.unshift([0, -0.054, 0]);
  const hookMesh = own(K, "hookblock", new THREE.Mesh(tube(hookPts, 0.0055, 48), hookMat), hookBlk);
  const latch = own(K, "hookblock", new THREE.Mesh(box(0.003, 0.026, 0.006), steel), hookBlk); latch.position.set(0.018, -0.066, 0); latch.rotation.z = -0.35;
  // upper sheave on trolley (equalizer sheave) between the girders
  const UP_Y = G_BOT - 0.02;
  const upSheave = new THREE.Group(); upSheave.position.set(0, UP_Y, 0); tlG.add(upSheave);
  const upDisc = own(K, "trolley", new THREE.Mesh(cyl(SHEAVE_R, 0.008, 32), machined), upSheave); upDisc.rotation.x = Math.PI / 2;
  const upPin = own(K, "trolley", new THREE.Mesh(cyl(0.004, 0.07, 12), steel), tlG); upPin.rotation.x = Math.PI / 2; upPin.position.set(0, UP_Y, 0);
  const upSpin = upSheave;

  // ropes: 4 parts. drum -> down (part 1) to sheave A, up (part 2) to upper sheave, down (part 3) to sheave B, up (part 4) to dead end on trolley
  const ropeParts = [];
  for (let i = 0; i < 4; i++) ropeParts.push(unitRod(hkG, K, "hookblock", 0.0026, ropeMat, 8));
  const ropeDrum = unitRod(hkG, K, "hookblock", 0.0026, ropeMat, 8);
  const wraps = [];
  // wrap arcs around sheaves
  const wrapA = own(K, "hookblock", new THREE.Mesh(new THREE.TorusGeometry(SHEAVE_R + 0.0026, 0.0026, 6, 24, Math.PI), ropeMat), hookBlk); wraps.push(wrapA);
  const wrapB = own(K, "hookblock", new THREE.Mesh(new THREE.TorusGeometry(SHEAVE_R + 0.0026, 0.0026, 6, 24, Math.PI), ropeMat), hookBlk); wraps.push(wrapB);
  const wrapU = own(K, "trolley", new THREE.Mesh(new THREE.TorusGeometry(SHEAVE_R + 0.0026, 0.0026, 6, 24, Math.PI), ropeMat), tlG); wraps.push(wrapU);

  // ── load: machined steel block with lifting lug, sitting on a pallet ──
  const ldG = K.group("load"); rootG.add(ldG);
  const pallet = own(K, "load", new THREE.Mesh(box(0.2, 0.012, 0.16), P(0xa16207, { roughness: 0.8 })), ldG);
  pallet.position.set(0.1, FLOOR + 0.006, 0.12);
  for (let i = -1; i <= 1; i++) { const slat = own(K, "load", new THREE.Mesh(box(0.2, 0.01, 0.018), P(0x854d0e, { roughness: 0.85 })), ldG); slat.position.set(0.1, FLOOR + 0.005, 0.12 + i * 0.055); }
  [-0.07, 0.07].forEach((dx) => { const runner = own(K, "load", new THREE.Mesh(box(0.03, 0.018, 0.16), P(0x713f12, { roughness: 0.85 })), ldG); runner.position.set(0.1 + dx, FLOOR - 0.003, 0.12); });
  const loadBlk = new THREE.Group(); ldG.add(loadBlk);
  const lb1 = own(K, "load", new THREE.Mesh(rbox(0.12, 0.07, 0.09, 0.004), loadMat), loadBlk); lb1.position.y = 0.035;
  const bore = own(K, "load", new THREE.Mesh(cyl(0.018, 0.092, 28), steelDk), loadBlk); bore.rotation.x = Math.PI / 2; bore.position.y = 0.035;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const h = hexBolt(K, "load", loadBlk, steelDk, 0.004, 0.003); h.position.set(a * 0.045, 0.07, b * 0.032); });
  const lug = own(K, "load", new THREE.Mesh(rbox(0.03, 0.026, 0.008, 0.004), steel), loadBlk); lug.position.set(0, 0.083, 0);
  const lugHole = own(K, "load", new THREE.Mesh(new THREE.TorusGeometry(0.007, 0.0025, 8, 20), steelDk), loadBlk); lugHole.position.set(0, 0.086, 0.0045);

  // festoon cable loops from festoon rail to bridge (dynamic)
  const festLoops = [];
  for (let i = 0; i < 5; i++) {
    const lp = own(K, "runway", new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.0025, 6, 20, Math.PI), cableMat), rwG); festLoops.push(lp);
    const car = own(K, "runway", new THREE.Mesh(box(0.01, 0.012, 0.012), steel), rwG); lp.userData.car = car;
  }
  const festToTrolley = unitRod(rwG, K, "runway", 0.0022, cableMat, 6);

  const lb = [
    mkLabel31(K.root, "BRIDGE TRAVELS ON RUNWAY RAILS", "#f97316", 0.0, 0.42, 0.1, 0.19),
    mkLabel31(K.root, "TROLLEY CROSSES THE BRIDGE", "#38bdf8", 0.0, 0.42, 0.1, 0.19),
    mkLabel31(K.root, "BRAKE RELEASES · DRUM TURNS", "#fbbf24", 0.0, 0.42, 0.1, 0.19),
    mkLabel31(K.root, "4-PART REEVING LOWERS HOOK", "#f43f5e", 0.0, 0.42, 0.1, 0.19),
    mkLabel31(K.root, "HOOK LIFTS THE LOAD", "#a855f7", 0.0, 0.42, 0.1, 0.19),
    mkLabel31(K.root, "BRAKE HOLDS · CRANE TRAVELS", "#22c55e", 0.0, 0.42, 0.1, 0.19),
  ];
  const hud = makeCraneHud();
  const CAMS = [
    [[0.0, -0.02, 0.0], 0.95, [0.45, 0.3, 0.84]],
    [[0.0, 0.05, 0.0], 0.8, [0.3, 0.35, 0.89]],
    [[0.0, 0.2, 0.0], 0.5, [0.2, 0.25, 0.95]],
    [[0.0, -0.02, 0.0], 0.62, [0.18, 0.12, 0.98]],
    [[0.0, -0.04, 0.0], 0.62, [0.28, 0.16, 0.95]],
    [[0.0, -0.02, 0.0], 0.95, [0.5, 0.3, 0.81]],
  ];
  const HOOK_TOP = UP_Y - 0.2; // hook block centre when fully raised (placeholder, set below)
  // v51.1: phones — the wide overview steps (1, 2, 6) leave the step label too small to read; enlarge those labels only, without moving the camera so the crane stays fully in frame
  const lbBase = lb.map((l) => l.scale.clone());
  const MOB_LB = [2.3, 2.1, 1, 1, 1, 2.3];
  return {
    K, closeup: "hookblock", closeDir: [0.2, 0.1, 2.2], steps: CRANE_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      runway: [0, -0.06, 0], bridge: [0, 0.06, 0], endtruck: [0, 0, 0.12], trolley: [0, 0.1, 0],
      gearbox: [-0.1, 0.08, 0], drum: [0.08, 0.1, 0], hookblock: [0, -0.08, 0.08], load: [0, -0.1, 0],
    },
    animate(t) {
      const p = ((t % CRANE_T) + CRANE_T) % CRANE_T, S = craneState(p), ph = S.ph;
      bridge.position.z = S.bz;
      trolley.position.x = S.tx;
      wheelSpin.forEach((w) => { w.rotation.x = S.bz / 0.024; });
      tWheels.forEach((w) => { w.rotation.z = -S.tx / 0.017; });
      drumSpin.rotation.x = S.drum;
      gearSpin.forEach((g, i) => { g.rotation.z = S.drum * [6, -3, 2][i]; });
      armature.position.x = 0.006 + S.brake * 0.003;
      // hook block vertical position
      const hy = S.hookY;
      hookBlk.position.set(0, hy, 0);
      // load follows hook when attached
      const lugTop = 0.096;
      // load rides with the hook (trolley x, bridge z) once attached; otherwise it sits on the pallet
      loadBlk.position.x = S.attached ? S.tx : 0.1;
      loadBlk.position.z = S.attached ? S.bz : 0.12;
      loadBlk.position.y = S.attached ? hy - 0.078 - lugTop : FLOOR + 0.012;
      // ropes
      const zA = -0.008, zB = 0.008;
      const drumBot = DRUM_Y - DR - 0.003;
      const sY = hy + 0.012;
      const rS = SHEAVE_R + 0.0026;
      // part 1: from drum bottom down to left tangent of sheave A
      placeUnit(ropeParts[0], [-rS, drumBot, zA], [-rS, sY, zA]);
      placeUnit(ropeParts[1], [rS, sY, zA], [rS, UP_Y, zA]);
      placeUnit(ropeParts[2], [-rS, UP_Y, zB], [-rS, sY, zB]);
      placeUnit(ropeParts[3], [rS, sY, zB], [rS, UP_Y, zB]);
      wrapA.position.set(0, sY, zA); wrapA.rotation.z = Math.PI;
      wrapB.position.set(0, sY, zB); wrapB.rotation.z = Math.PI;
      wrapU.position.set(0, UP_Y, 0); wrapU.rotation.z = 0;
      sheaveSpin.forEach((s, i) => { s.rotation.z = S.drum * (i ? -1 : 1) * 1.5; });
      upSpin.rotation.z = -S.drum * 1.5;
      ropeDrum.visible = false;
      // festoon
      festLoops.forEach((lp, i) => {
        const z0 = -RUN_LEN / 2 + 0.03;
        const zc = lerp(z0, S.bz - 0.06, (i + 0.5) / 5);
        lp.position.set(-RX - 0.07, RAIL_TOP - 0.012, zc); lp.rotation.y = Math.PI / 2; lp.rotation.x = Math.PI;
        lp.userData.car.position.set(-RX - 0.07, RAIL_TOP - 0.012, zc);
      });
      placeUnit(festToTrolley, [-RX - 0.07, RAIL_TOP - 0.012, S.bz - 0.06], [S.tx - 0.08, T_DECK + 0.01, S.bz - GZ - 0.04]);
      setEm(brakeMat, [0.4, 0.1, 0.0], S.brake > 0.5 ? 0 : 0.25);
      fadeLb31(lb, ph);
      {
        const mob = typeof window !== "undefined" && window.innerWidth <= 860;
        lb.forEach((l, i) => { const k = mob ? MOB_LB[i] : 1; l.scale.set(lbBase[i].x * k, lbBase[i].y * k, 1); });
      }
      hud.draw(p);
    },
  };
}

// ═════════════════════════════════════════════════════════════════════════
// #117 自動分揀輸送機 Automatic Sorting Conveyor
// bolted steel / extruded-aluminium conveyor frame on adjustable levelling feet, crowned drive roller with geared AC
// motor, take-up tension roller with threaded tensioner blocks, return idlers, moving belt with guide rails, overhead
// barcode scanner gantry with laser scan line, through-beam photoelectric sensors, pneumatic pusher with guide rods,
// pivoting pneumatic diverter arm with clevis actuator, three gravity roller discharge chutes and barcoded cartons.
// ═════════════════════════════════════════════════════════════════════════
export function buildSortingConveyor() {
  const K = new Kit();
  const rootG = new THREE.Group(); K.root.add(rootG);
  const frameMat = P(0x9aa5b1, { metalness: 0.85, roughness: 0.35 });
  const frameDk = P(0x64748b, { metalness: 0.8, roughness: 0.4 });
  const steel = P(0xc9ced6, { metalness: 1, roughness: 0.24 });
  const steelDk = P(0x6b7280, { metalness: 1, roughness: 0.35 });
  const rollerMat = P(0xd6dbe2, { metalness: 1, roughness: 0.2 });
  const beltMat0 = P(0x1f3b2d, { roughness: 0.85 });
  const black = P(0x111827, { roughness: 0.55 });
  const motorGreen = P(0x166534, { metalness: 0.35, roughness: 0.45 });
  const motorDk = P(0x14532d, { metalness: 0.35, roughness: 0.5 });
  const alu = P(0xb8c0c8, { metalness: 0.9, roughness: 0.3 });
  const yellow = P(0xf2b705, { metalness: 0.25, roughness: 0.45 });
  const chrome = P(0xf1f5f9, { metalness: 1, roughness: 0.06 });
  const pneuBlue = P(0x1d4ed8, { metalness: 0.4, roughness: 0.4 });
  const sensorMat = P(0xf59e0b, { metalness: 0.3, roughness: 0.4 });
  const laserMat = new THREE.MeshBasicMaterial({ color: 0xff2a2a, transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false });
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xff5555, transparent: true, opacity: 0.6, depthWrite: false });
  const chuteMat = P(0x94a3b8, { metalness: 0.8, roughness: 0.35 });

  const FLOOR = -0.3;
  const BY = 0.0;            // belt top surface
  const HW = 0.075;          // belt half width
  const X_IN = -0.5, X_OUT = 0.5;
  const RR = 0.022;          // roller radius

  // belt texture with transverse grip pattern
  const bc = document.createElement("canvas"); bc.width = 128; bc.height = 128; const bg = bc.getContext("2d");
  bg.fillStyle = "#1e3a2b"; bg.fillRect(0, 0, 128, 128);
  bg.fillStyle = "#2b5240"; for (let i = 0; i < 8; i++) bg.fillRect(i * 16, 0, 6, 128);
  bg.fillStyle = "#173024"; for (let j = 0; j < 16; j++) for (let i = 0; i < 8; i++) bg.fillRect(i * 16 + 8, j * 8, 3, 3);
  const beltTex = new THREE.CanvasTexture(bc); beltTex.wrapS = beltTex.wrapT = THREE.RepeatWrapping; beltTex.repeat.set(1, 14); beltTex.colorSpace = THREE.SRGBColorSpace;
  const beltMat = new THREE.MeshPhysicalMaterial({ map: beltTex, roughness: 0.85 });

  // ── frame: side rails, cross members, legs, levelling feet, guide rails ──
  const frG = K.group("frame"); rootG.add(frG);
  [-1, 1].forEach((s) => {
    const rail = own(K, "frame", new THREE.Mesh(box(X_OUT - X_IN + 0.08, 0.05, 0.012), frameMat), frG); rail.position.set(0, BY - RR - 0.012, s * (HW + 0.014));
    const lip = own(K, "frame", new THREE.Mesh(box(X_OUT - X_IN + 0.08, 0.006, 0.022), frameDk), frG); lip.position.set(0, BY - RR + 0.014, s * (HW + 0.014));
    // guide rails above belt
    const gr = own(K, "frame", new THREE.Mesh(box(X_OUT - X_IN - 0.02, 0.018, 0.004), alu), frG); gr.position.set(-0.02, BY + 0.012, s * (HW + 0.004));
    for (let i = 0; i < 6; i++) { const br = own(K, "frame", new THREE.Mesh(box(0.006, 0.004, 0.02), steelDk), frG); br.position.set(-0.42 + i * 0.16, BY + 0.02, s * (HW + 0.012)); }
  });
  [-0.46, -0.15, 0.15, 0.46].forEach((x) => { const cm = own(K, "frame", new THREE.Mesh(box(0.014, 0.014, 2 * HW + 0.04), frameDk), frG); cm.position.set(x, BY - RR - 0.04, 0); });
  [-0.42, 0.42].forEach((x) => [-1, 1].forEach((s) => {
    const leg = own(K, "frame", new THREE.Mesh(box(0.022, BY - RR - 0.036 - FLOOR - 0.02, 0.022), frameMat), frG); leg.position.set(x, (FLOOR + 0.02 + BY - RR - 0.036) / 2, s * (HW + 0.014));
    const foot = own(K, "frame", new THREE.Mesh(cyl(0.02, 0.006, 20), black), frG); foot.position.set(x, FLOOR + 0.003, s * (HW + 0.014));
    const stud = own(K, "frame", new THREE.Mesh(cyl(0.005, 0.02, 12), steel), frG); stud.position.set(x, FLOOR + 0.014, s * (HW + 0.014));
    const nut = hexBolt(K, "frame", frG, steelDk, 0.007, 0.004); nut.position.set(x, FLOOR + 0.02, s * (HW + 0.014));
  }));
  [-0.42, 0.42].forEach((x) => { const br = own(K, "frame", new THREE.Mesh(box(0.018, 0.012, 2 * HW + 0.05), frameDk), frG); br.position.set(x, FLOOR + 0.08, 0); });

  // ── belt, drive roller, tension roller, idlers ──
  const btG = K.group("belt"); rootG.add(btG);
  const beltTop = own(K, "belt", new THREE.Mesh(box(X_OUT - X_IN, 0.004, 2 * HW), beltMat), btG); beltTop.position.set(0, BY - 0.002, 0);
  const beltBot = own(K, "belt", new THREE.Mesh(box(X_OUT - X_IN, 0.004, 2 * HW), beltMat0), btG); beltBot.position.set(0, BY - 2 * RR + 0.002, 0);
  const driveSpin = new THREE.Group(); driveSpin.position.set(X_OUT, BY - RR, 0); btG.add(driveSpin);
  const driveRoller = own(K, "belt", new THREE.Mesh(lathe([[0, -HW - 0.004], [RR - 0.002, -HW - 0.004], [RR, -HW * 0.5], [RR, HW * 0.5], [RR - 0.002, HW + 0.004], [0, HW + 0.004]], 32), rollerMat), driveSpin); driveRoller.rotation.x = Math.PI / 2;
  const lagging = own(K, "belt", new THREE.Mesh(cyl(RR + 0.0015, 2 * HW - 0.01, 32, RR + 0.0015, true), rubber0()), driveSpin); lagging.rotation.x = Math.PI / 2;
  function rubber0() { return P(0x0f172a, { roughness: 0.95 }); }
  const wrapOut = own(K, "belt", new THREE.Mesh(new THREE.CylinderGeometry(RR + 0.004, RR + 0.004, 2 * HW, 32, 1, true, -Math.PI / 2, Math.PI), beltMat0), btG); wrapOut.rotation.x = Math.PI / 2; wrapOut.position.set(X_OUT, BY - RR, 0);
  const tensSpin = new THREE.Group(); tensSpin.position.set(X_IN, BY - RR, 0); btG.add(tensSpin);
  const tensRoller = own(K, "belt", new THREE.Mesh(cyl(RR, 2 * HW + 0.008, 32), rollerMat), tensSpin); tensRoller.rotation.x = Math.PI / 2;
  const wrapIn = own(K, "belt", new THREE.Mesh(new THREE.CylinderGeometry(RR + 0.004, RR + 0.004, 2 * HW, 32, 1, true, Math.PI / 2, Math.PI), beltMat0), btG); wrapIn.rotation.x = Math.PI / 2; wrapIn.position.set(X_IN, BY - RR, 0);
  const idlers = [];
  [-0.3, -0.1, 0.1, 0.3].forEach((x) => { const ig = new THREE.Group(); ig.position.set(x, BY - 2 * RR - 0.004 - 0.008, 0); btG.add(ig); idlers.push(ig);
    const ir = own(K, "belt", new THREE.Mesh(cyl(0.008, 2 * HW + 0.006, 20), rollerMat), ig); ir.rotation.x = Math.PI / 2; });
  // threaded tensioner blocks at the tail
  [-1, 1].forEach((s) => {
    const tb = own(K, "belt", new THREE.Mesh(rbox(0.03, 0.026, 0.012, 0.002), steelDk), btG); tb.position.set(X_IN - 0.0, BY - RR, s * (HW + 0.022));
    const screw = own(K, "belt", new THREE.Mesh(cyl(0.0035, 0.05, 12), steel), btG); screw.rotation.z = Math.PI / 2; screw.position.set(X_IN - 0.035, BY - RR, s * (HW + 0.022));
    const brg = own(K, "belt", new THREE.Mesh(box(0.02, 0.022, 0.01), frameDk), btG); brg.position.set(X_IN, BY - RR, s * (HW + 0.02));
  });

  // ── drive: geared AC motor under the head roller ──
  const dvG = K.group("drive"); rootG.add(dvG);
  const gm = finnedMotor(K, "drive", dvG, motorGreen, motorDk, black, 0.026, 0.06, 12); gm.rotation.x = Math.PI / 2; gm.position.set(X_OUT - 0.02, BY - RR - 0.1, HW + 0.03);
  const gbx = own(K, "drive", new THREE.Mesh(rbox(0.05, 0.06, 0.04, 0.004), motorDk), dvG); gbx.position.set(X_OUT, BY - RR - 0.05, HW + 0.04);
  const gout = own(K, "drive", new THREE.Mesh(cyl(0.008, 0.03, 14), steel), dvG); gout.rotation.x = Math.PI / 2; gout.position.set(X_OUT, BY - RR, HW + 0.03);
  const bracket = own(K, "drive", new THREE.Mesh(box(0.06, 0.004, 0.05), frameDk), dvG); bracket.position.set(X_OUT - 0.01, BY - RR - 0.085, HW + 0.04);
  const tb = own(K, "drive", new THREE.Mesh(box(0.03, BY - RR - 0.08 - (BY - RR - 0.036), 0.03), frameDk), dvG);

  // ── scanner gantry + photoelectric sensors ──
  const scG = K.group("scanner"); rootG.add(scG);
  const GX = -0.3;
  [-1, 1].forEach((s) => {
    const post = own(K, "scanner", new THREE.Mesh(box(0.016, 0.24, 0.016), frameMat), scG); post.position.set(GX, BY + 0.1, s * (HW + 0.03));
    const base = own(K, "scanner", new THREE.Mesh(box(0.03, 0.006, 0.03), frameDk), scG); base.position.set(GX, BY - RR - 0.036, s * (HW + 0.03));
  });
  const beam = own(K, "scanner", new THREE.Mesh(box(0.016, 0.016, 2 * HW + 0.08), frameMat), scG); beam.position.set(GX, BY + 0.212, 0);
  const head = own(K, "scanner", new THREE.Mesh(rbox(0.05, 0.04, 0.06, 0.004), P(0x1e293b, { roughness: 0.4 })), scG); head.position.set(GX, BY + 0.185, 0);
  const win = own(K, "scanner", new THREE.Mesh(box(0.03, 0.002, 0.04), P(0x7f1d1d, { roughness: 0.1, clearcoat: 1 })), scG); win.position.set(GX, BY + 0.164, 0);
  const laser = own(K, "scanner", new THREE.Mesh(box(0.003, 0.16, 2 * HW - 0.01), laserMat), scG); laser.position.set(GX, BY + 0.083, 0);
  const laserLine = own(K, "scanner", new THREE.Mesh(box(0.004, 0.001, 2 * HW - 0.005), new THREE.MeshBasicMaterial({ color: 0xff3b3b })), scG); laserLine.position.set(GX, BY + 0.0008, 0);
  // side barcode scanner
  const side = own(K, "scanner", new THREE.Mesh(rbox(0.03, 0.035, 0.025, 0.003), P(0x1e293b, { roughness: 0.4 })), scG); side.position.set(GX + 0.05, BY + 0.03, HW + 0.04);
  // photoelectric through-beam: emitter & reflector
  const PX = -0.19;
  const emit = own(K, "scanner", new THREE.Mesh(rbox(0.012, 0.022, 0.012, 0.002), sensorMat), scG); emit.position.set(PX, BY + 0.02, HW + 0.026);
  const refl = own(K, "scanner", new THREE.Mesh(rbox(0.012, 0.022, 0.006, 0.002), P(0xfca5a5, { roughness: 0.2, metalness: 0.3 })), scG); refl.position.set(PX, BY + 0.02, -HW - 0.026);
  const peBeam = own(K, "scanner", new THREE.Mesh(cyl(0.0012, 2 * HW + 0.05, 6), beamMat), scG); peBeam.rotation.x = Math.PI / 2; peBeam.position.set(PX, BY + 0.02, 0);
  [-1, 1].forEach((s) => { const sb = own(K, "scanner", new THREE.Mesh(box(0.004, 0.04, 0.004), steelDk), scG); sb.position.set(PX, BY - 0.005, s * (HW + 0.026)); });

  // ── pneumatic pusher station (chute A, +Z side) ──
  const psG = K.group("pusher"); rootG.add(psG);
  const AX = -0.06;
  const pMount = own(K, "pusher", new THREE.Mesh(box(0.07, 0.006, 0.08), frameDk), psG); pMount.position.set(AX, BY + 0.004, -HW - 0.07);
  const pLegs = own(K, "pusher", new THREE.Mesh(box(0.012, BY - FLOOR, 0.012), frameMat), psG); pLegs.position.set(AX, (BY + FLOOR) / 2, -HW - 0.1);
  const pCyl = own(K, "pusher", new THREE.Mesh(cyl(0.014, 0.09, 24), alu), psG); pCyl.rotation.x = Math.PI / 2; pCyl.position.set(AX, BY + 0.026, -HW - 0.075);
  [-0.045, 0.045].forEach((dz) => { const cap = own(K, "pusher", new THREE.Mesh(box(0.034, 0.034, 0.008), steelDk), psG); cap.position.set(AX, BY + 0.026, -HW - 0.075 + dz); });
  const pushRod = own(K, "pusher", new THREE.Mesh(cyl(0.005, 0.1, 14), chrome), psG); pushRod.rotation.x = Math.PI / 2;
  const guideRods = [];
  [-1, 1].forEach((s) => { const gr = own(K, "pusher", new THREE.Mesh(cyl(0.0035, 0.1, 12), chrome), psG); gr.rotation.x = Math.PI / 2; guideRods.push(gr);
    const bush = own(K, "pusher", new THREE.Mesh(cyl(0.006, 0.014, 14), P(0xb45309, { metalness: 0.8, roughness: 0.35 })), psG); bush.rotation.x = Math.PI / 2; bush.position.set(AX + s * 0.024, BY + 0.026, -HW - 0.028); });
  const pushPlate = own(K, "pusher", new THREE.Mesh(rbox(0.07, 0.034, 0.006, 0.003), yellow), psG);
  const pushFace = own(K, "pusher", new THREE.Mesh(box(0.066, 0.03, 0.003), rubber0()), psG);
  const valve = own(K, "pusher", new THREE.Mesh(rbox(0.02, 0.016, 0.03, 0.002), pneuBlue), psG); valve.position.set(AX + 0.03, BY + 0.05, -HW - 0.1);

  // ── pneumatic diverter arm station (chute B, -Z side) ──
  const dvA = K.group("diverter"); rootG.add(dvA);
  const BX = 0.18;
  const pivot = new THREE.Group(); pivot.position.set(BX - 0.08, BY + 0.024, HW + 0.012); dvA.add(pivot);
  const arm = own(K, "diverter", new THREE.Mesh(rbox(0.15, 0.03, 0.006, 0.003), yellow), pivot); arm.position.set(0.075, 0, 0);
  const armPad = own(K, "diverter", new THREE.Mesh(box(0.14, 0.026, 0.003), rubber0()), pivot); armPad.position.set(0.075, 0, -0.0045);
  const pivShaft = own(K, "diverter", new THREE.Mesh(cyl(0.006, 0.05, 14), steel), dvA); pivShaft.position.set(BX - 0.08, BY + 0.02, HW + 0.012);
  const pivPost = own(K, "diverter", new THREE.Mesh(box(0.02, 0.05, 0.02), frameDk), dvA); pivPost.position.set(BX - 0.08, BY - 0.0, HW + 0.03);
  // clevis-mounted pneumatic cylinder behind the arm
  const dCyl = own(K, "diverter", new THREE.Mesh(cyl(0.011, 0.06, 20), alu), dvA); dCyl.rotation.x = Math.PI / 2;
  const dRod = unitRod(dvA, K, "diverter", 0.004, chrome, 10);
  const dClevis = own(K, "diverter", new THREE.Mesh(box(0.012, 0.012, 0.01), steelDk), dvA);
  const dRear = own(K, "diverter", new THREE.Mesh(box(0.014, 0.026, 0.026), steelDk), dvA);

  // ── discharge chutes: A (+Z), B (-Z), straight-through (+X) ──
  const chG = K.group("chutes"); rootG.add(chG);
  function rollerChute(id, cx, side, len, wid, drop, label) {
    const g = new THREE.Group(); chG.add(g);
    const ang = Math.atan2(drop, len);
    // side = +1 -> +Z, -1 -> -Z, 0 -> +X
    if (side !== 0) g.rotation.y = side > 0 ? 0 : Math.PI;
    const zStart = HW + 0.012;
    const rollers = [];
    const n = Math.round(len / 0.022);
    for (let i = 0; i < n; i++) {
      const d = 0.012 + i * (len / n);
      const y = BY - 0.004 - d * Math.tan(ang) - (side === 0 ? 0.004 : 0);
      const r = own(K, id, new THREE.Mesh(cyl(0.007, wid, 16), rollerMat), g); r.rotation.z = Math.PI / 2;
      if (side !== 0) r.position.set(cx, y, zStart + d); else { r.rotation.set(0, 0, 0); r.rotation.x = Math.PI / 2; r.position.set(cx + d, y, 0); }
      rollers.push(r);
    }
    [-1, 1].forEach((s) => {
      const curb = own(K, id, new THREE.Mesh(box(0.004, 0.03, len), chuteMat), g);
      if (side !== 0) { curb.position.set(cx + s * (wid / 2 + 0.002), BY - 0.004 - (len / 2) * Math.tan(ang) + 0.012, zStart + len / 2); curb.rotation.x = ang; }
      else { curb.rotation.set(0, 0, 0); const c2 = curb; c2.geometry = box(len, 0.03, 0.004); c2.position.set(cx + len / 2, BY - 0.008 - (len / 2) * Math.tan(ang) + 0.012, s * (wid / 2 + 0.002)); c2.rotation.z = -ang; }
    });
    const legZ = zStart + len * 0.85;
    const legY = BY - 0.004 - len * 0.85 * Math.tan(ang);
    if (side !== 0) [-1, 1].forEach((s) => { rod(g, K, id, [cx + s * (wid / 2), legY - 0.01, legZ], [cx + s * (wid / 2), FLOOR, legZ], 0.006, frameMat); });
    else [-1, 1].forEach((s) => { rod(g, K, id, [cx + len * 0.85, legY - 0.01, s * (wid / 2)], [cx + len * 0.85, FLOOR, s * (wid / 2)], 0.006, frameMat); });
    const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.02), textPlate(label, "#f2b705", "#111827", 0.06, 0.02));
    tag.userData.part = id; K.parts[id].meshes.push(tag);
    if (side !== 0) { tag.position.set(cx, BY - 0.004 - len * Math.tan(ang) + 0.03, zStart + len + 0.003); if (side < 0) tag.rotation.y = Math.PI; }
    else { tag.rotation.y = Math.PI / 2; tag.position.set(cx + len + 0.003, BY - 0.008 - len * Math.tan(ang) + 0.03, 0); }
    g.add(tag);
    return { g, rollers };
  }
  rollerChute("chutes", AX, 1, 0.24, 0.12, 0.1, "CHUTE A");
  rollerChute("chutes", BX, -1, 0.24, 0.12, 0.1, "CHUTE B");
  rollerChute("chutes", X_OUT + RR + 0.004, 0, 0.2, 0.13, 0.08, "STRAIGHT");

  // ── cartons ──
  const cartons = [];
  const cols = [0xd6a36a, 0xc8956a, 0xe0b98a];
  for (let i = 0; i < 6; i++) {
    const g = new THREE.Group(); rootG.add(g);
    const m = P(cols[i % 3], { roughness: 0.85 });
    const b = own(K, "parcels", new THREE.Mesh(rbox(0.07, 0.045, 0.06, 0.002), m), g); b.position.y = 0.0225;
    const tape = own(K, "parcels", new THREE.Mesh(box(0.071, 0.001, 0.014), P(0xb98a55, { roughness: 0.6 })), g); tape.position.y = 0.0455;
    const bc1 = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.018), textPlate("", "#ffffff", "#111111", 0.03, 0.018, { barcode: true }));
    bc1.rotation.x = -Math.PI / 2; bc1.position.set(0.012, 0.0462, 0.012); bc1.userData.part = "parcels"; g.add(bc1);
    const mark = own(K, "parcels", new THREE.Mesh(box(0.012, 0.012, 0.001), P([0x2563eb, 0xdc2626, 0x16a34a][i % 3], { roughness: 0.6 })), g); mark.position.set(-0.02, 0.024, 0.0305);
    cartons.push(g);
  }

  const lb = [
    mkLabel31(K.root, "MOTOR DRIVES THE BELT", "#f97316", 0.0, 0.3, 0.05, 0.19),
    mkLabel31(K.root, "SCANNER READS THE BARCODE", "#38bdf8", 0.0, 0.3, 0.05, 0.19),
    mkLabel31(K.root, "PHOTOELECTRIC SENSOR TRIGGERS", "#fbbf24", 0.0, 0.3, 0.05, 0.19),
    mkLabel31(K.root, "PUSHER SENDS CARTON TO CHUTE A", "#f43f5e", 0.0, 0.3, 0.05, 0.19),
    mkLabel31(K.root, "DIVERTER ARM TO CHUTE B", "#a855f7", 0.0, 0.3, 0.05, 0.19),
    mkLabel31(K.root, "OTHER CARTONS GO STRAIGHT", "#22c55e", 0.0, 0.3, 0.05, 0.19),
  ];
  const hud = makeSortHud();
  const CAMS = [
    [[0.0, -0.05, 0.0], 0.72, [0.3, 0.45, 0.84]],
    [[-0.25, 0.05, 0.0], 0.5, [0.3, 0.35, 0.89]],
    [[-0.18, 0.0, 0.0], 0.48, [0.25, 0.3, 0.92]],
    [[-0.05, 0.0, 0.05], 0.5, [0.2, 0.5, 0.84]],
    [[0.18, 0.0, -0.05], 0.5, [0.2, 0.5, 0.84]],
    [[0.05, -0.02, 0.0], 0.7, [0.35, 0.45, 0.8]],
  ];
  return {
    K, closeup: "pusher", closeDir: [0.2, 0.6, 2.0], steps: SORT_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      frame: [0, -0.06, 0], belt: [0, 0.04, 0], drive: [0.06, -0.06, 0.08], scanner: [-0.04, 0.12, 0],
      pusher: [0, 0.04, -0.12], diverter: [0, 0.06, 0.1], chutes: [0, -0.04, 0.12], parcels: [0, 0.1, 0],
    },
    animate(t) {
      const p = ((t % SORT_T) + SORT_T) % SORT_T, S = sortState(p), ph = S.ph;
      beltTex.offset.y = -S.belt / 0.05;
      driveSpin.rotation.z = -S.belt / RR; tensSpin.rotation.z = -S.belt / RR;
      idlers.forEach((g) => { g.rotation.z = S.belt / 0.008; });
      S.cartons.forEach((c, i) => {
        const g = cartons[i];
        g.visible = c.on;
        g.position.set(c.x, c.y, c.z); g.rotation.y = c.rot;
      });
      // pusher extension
      const ext = S.push * 0.11;
      pushRod.position.set(AX, BY + 0.026, -HW - 0.03 + ext - 0.0);
      pushPlate.position.set(AX, BY + 0.024, -HW - 0.012 + ext);
      pushFace.position.set(AX, BY + 0.024, -HW - 0.008 + ext);
      guideRods.forEach((gr, i) => { gr.position.set(AX + (i ? 1 : -1) * 0.024, BY + 0.026, -HW - 0.05 + ext); });
      // diverter arm angle
      pivot.rotation.y = -S.divert * 0.62;
      const armTip = [BX - 0.08 + Math.cos(-pivot.rotation.y) * 0.04, BY + 0.024, HW + 0.012 + Math.sin(-pivot.rotation.y) * 0.04 + 0.0];
      dCyl.position.set(BX - 0.1, BY + 0.024, HW + 0.075); dCyl.rotation.x = 0;
      placeUnit(dRod, [BX - 0.1, BY + 0.024, HW + 0.075], [BX - 0.08 + 0.04, BY + 0.024, HW + 0.02]);
      dClevis.position.set(BX - 0.04, BY + 0.024, HW + 0.02);
      dRear.position.set(BX - 0.1, BY + 0.024, HW + 0.105);
      setEm(laserMat, [0, 0, 0], 0);
      laser.material.opacity = 0.45 + 0.3 * Math.abs(Math.sin(p * 6));
      fadeLb31(lb, ph);
      hud.draw(p);
    },
  };
}

// ═════════════════════════════════════════════════════════════════════════
// #118 間歇轉盤包裝封口機 Intermittent Rotary Pouch Packaging & Sealing Machine
// stainless sanitary base with a front cutaway window exposing the 6-slot Geneva (Maltese cross) indexer driven by a
// geared motor and crank pin, 6-station rotary turret with radial pouch gripper clamps, pouch magazine & vacuum
// pick-and-place arm, bag-opening suction cups & spreader fingers, volumetric auger dosing hopper, dual heated sealing
// jaws, cooling/crimping jaw and discharge chute.
// ═════════════════════════════════════════════════════════════════════════
function genevaShape31(n, R, slotW, slotDepth, lockR, cd) {
  // outline in XY; slots point outward; concave locking arcs between slots centred on crank centre positions
  const s = new THREE.Shape();
  const half = Math.PI / n;
  const pts = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * TAU; // slot centre angle
    // slot: from outer rim inward
    const hw = slotW / 2;
    const xin = R - slotDepth;
    // left wall outer point
    const L = (rr, off) => [rr * Math.cos(a) - off * Math.sin(a), rr * Math.sin(a) + off * Math.cos(a)];
    pts.push(L(R, -hw));
    pts.push(L(xin, -hw));
    pts.push(L(xin, hw));
    pts.push(L(R, hw));
    // outer arc to start of concave arc
    // concave locking arc between this slot and next: centre at distance cd from wheel centre, at angle a + half
    const ca = a + half;
    const cx = cd * Math.cos(ca), cy = cd * Math.sin(ca);
    // intersection of circle radius R around origin and circle radius lockR around (cx, cy)
    const d = cd;
    const aa = (R * R - lockR * lockR + d * d) / (2 * d);
    const hh = Math.sqrt(Math.max(0, R * R - aa * aa));
    const mx = aa * Math.cos(ca), my = aa * Math.sin(ca);
    const i1 = [mx + hh * Math.cos(ca + Math.PI / 2), my + hh * Math.sin(ca + Math.PI / 2)];
    const i2 = [mx - hh * Math.cos(ca + Math.PI / 2), my - hh * Math.sin(ca + Math.PI / 2)];
    // order: after slot we want the intersection on the CCW side
    const ang = (p) => Math.atan2(p[1], p[0]);
    const rel = (p) => { let v = ang(p) - a; while (v < 0) v += TAU; return v; };
    const first = rel(i1) < rel(i2) ? i1 : i2, second = first === i1 ? i2 : i1;
    // arc on rim from slot edge to first
    const a0 = a + Math.asin(Math.min(1, hw / R)), a1 = ang(first);
    for (let j = 1; j <= 6; j++) { let dd = a1 - a0; while (dd < 0) dd += TAU; const t = a0 + dd * j / 6; pts.push([R * Math.cos(t), R * Math.sin(t)]); }
    // concave arc from first to second, passing near the wheel centre side (the point on lock circle closest to origin)
    const b0 = Math.atan2(first[1] - cy, first[0] - cx), b1 = Math.atan2(second[1] - cy, second[0] - cx);
    const bmid = Math.atan2(-cy, -cx);
    let d1 = b1 - b0; while (d1 < 0) d1 += TAU;
    let dm = bmid - b0; while (dm < 0) dm += TAU;
    const dir = dm < d1 ? 1 : -1;
    let span = dir > 0 ? d1 : d1 - TAU;
    for (let j = 1; j <= 12; j++) { const t = b0 + span * j / 12; pts.push([cx + lockR * Math.cos(t), cy + lockR * Math.sin(t)]); }
    // rim arc from second to next slot edge
    const na = a + TAU / n;
    const a2 = ang(second), a3 = na - Math.asin(Math.min(1, hw / R));
    for (let j = 1; j <= 6; j++) { let dd = a3 - a2; while (dd < 0) dd += TAU; const t = a2 + dd * j / 6; pts.push([R * Math.cos(t), R * Math.sin(t)]); }
  }
  pts.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])));
  s.closePath();
  const hole = new THREE.Path(); hole.absarc(0, 0, 0.012, 0, TAU, true); s.holes.push(hole);
  return s;
}

export function buildRotaryPackaging() {
  const K = new Kit();
  const rootG = new THREE.Group(); K.root.add(rootG);
  const ss = P(0xcfd6dd, { metalness: 0.95, roughness: 0.28 });
  const ssDk = P(0x94a3b8, { metalness: 0.9, roughness: 0.35 });
  const ssIn = P(0x64748b, { metalness: 0.8, roughness: 0.45 });
  const steel = P(0xc9ced6, { metalness: 1, roughness: 0.24 });
  const steelDk = P(0x6b7280, { metalness: 1, roughness: 0.35 });
  const black = P(0x111827, { roughness: 0.55 });
  const motorBlue = P(0x1f4f8f, { metalness: 0.35, roughness: 0.45 });
  const motorDk = P(0x173b6b, { metalness: 0.35, roughness: 0.5 });
  const genevaMat = P(0xd9a441, { metalness: 1, roughness: 0.3 });
  const crankMat = P(0xb87333, { metalness: 1, roughness: 0.35 });
  const alu = P(0xb8c0c8, { metalness: 0.9, roughness: 0.3 });
  const pouchMat = P(0xf1f5f9, { roughness: 0.5, side: THREE.DoubleSide });
  const pouchCol = [0xf8fafc, 0xfde68a, 0xbfdbfe, 0xfbcfe8, 0xbbf7d0, 0xfed7aa];
  const granule = P(0xd9a066, { roughness: 0.8 });
  const heater = P(0xb45309, { metalness: 0.7, roughness: 0.4 });
  const rubber = P(0x1f2937, { roughness: 0.9 });
  const blue = P(0x2563eb, { metalness: 0.3, roughness: 0.4 });

  const FLOOR = -0.34;
  const BASE_TOP = -0.1;
  const TABLE_Y = 0.06;
  const TR = 0.17; // turret gripper radius

  // ── base frame with front cutaway window ──
  const bsG = K.group("base"); rootG.add(bsG);
  const BW = 0.5, BD = 0.42;
  const bottom = own(K, "base", new THREE.Mesh(box(BW, 0.012, BD), ssDk), bsG); bottom.position.y = FLOOR + 0.03;
  const topPlate = own(K, "base", new THREE.Mesh(box(BW, 0.012, BD), ss), bsG); topPlate.position.y = BASE_TOP - 0.006;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => {
    const leg = own(K, "base", new THREE.Mesh(cyl(0.014, 0.03, 16), ssDk), bsG); leg.position.set(a * (BW / 2 - 0.04), FLOOR + 0.012, b * (BD / 2 - 0.04));
    const ft = own(K, "base", new THREE.Mesh(cyl(0.022, 0.008, 20), rubber), bsG); ft.position.set(a * (BW / 2 - 0.04), FLOOR + 0.004, b * (BD / 2 - 0.04));
  });
  const wallH = BASE_TOP - 0.012 - (FLOOR + 0.036);
  const wallY = (BASE_TOP - 0.012 + FLOOR + 0.036) / 2;
  // back and side walls
  const back = own(K, "base", new THREE.Mesh(box(BW, wallH, 0.008), ss), bsG); back.position.set(0, wallY, -BD / 2 + 0.004);
  [-1, 1].forEach((s) => { const sw = own(K, "base", new THREE.Mesh(box(0.008, wallH, BD), ss), bsG); sw.position.set(s * (BW / 2 - 0.004), wallY, 0); });
  // front wall with window: border strips
  const winW = 0.34, winH = wallH - 0.04;
  [-1, 1].forEach((s) => { const st = own(K, "base", new THREE.Mesh(box((BW - winW) / 2, wallH, 0.008), ss), bsG); st.position.set(s * (BW + winW) / 4, wallY, BD / 2 - 0.004); });
  [1, -1].forEach((s) => { const st = own(K, "base", new THREE.Mesh(box(winW, (wallH - winH) / 2, 0.008), ss), bsG); st.position.set(0, wallY + s * (wallH + winH) / 4, BD / 2 - 0.004); });
  // interior floor plate
  const inner = own(K, "base", new THREE.Mesh(box(BW - 0.02, 0.004, BD - 0.02), ssIn), bsG); inner.position.y = FLOOR + 0.038;
  // control panel on right side
  const panel = own(K, "base", new THREE.Mesh(rbox(0.08, 0.1, 0.02, 0.004), ssDk), bsG); panel.position.set(BW / 2 - 0.06, BASE_TOP + 0.2, -BD / 2 + 0.02);
  const ppost = own(K, "base", new THREE.Mesh(cyl(0.008, 0.16, 12), ss), bsG); ppost.position.set(BW / 2 - 0.06, BASE_TOP + 0.08, -BD / 2 + 0.02);
  [[-0.02, 0x22c55e], [0.0, 0xf59e0b], [0.02, 0xef4444]].forEach(([dx, c]) => { const btn = own(K, "base", new THREE.Mesh(cyl(0.006, 0.004, 14), P(c, { roughness: 0.4 })), bsG); btn.rotation.x = Math.PI / 2; btn.position.set(BW / 2 - 0.06 + dx, BASE_TOP + 0.18, -BD / 2 + 0.031); });

  // ── Geneva indexer inside the base ──
  const gvG = K.group("geneva"); rootG.add(gvG);
  const GY = FLOOR + 0.1; // geneva plane height (horizontal wheels)
  const N = 6;
  const GR = 0.07;                 // geneva outer radius
  const CD = GR / Math.cos(Math.PI / N); // centre distance so slot entry is tangential
  const CR = CD * Math.sin(Math.PI / N); // crank pin radius
  const lockR = Math.sqrt(CD * CD - CR * CR) - 0.004;
  // layout: geneva wheel on central axis (0,0), crank behind it toward -Z? Put crank to the left (-X) so both visible through front window
  const genSpin = new THREE.Group(); genSpin.position.set(0.03, GY, 0); gvG.add(genSpin);
  const gShape = genevaShape31(N, GR, 0.011, GR * 0.62, lockR, CD);
  const gWheel = own(K, "geneva", new THREE.Mesh(extrude(gShape, 0.01, 0.0008), genevaMat), genSpin); gWheel.rotation.x = -Math.PI / 2;
  const gHub = own(K, "geneva", new THREE.Mesh(cyl(0.016, 0.02, 24), steel), genSpin); gHub.position.y = 0.006;
  const crankSpin = new THREE.Group(); crankSpin.position.set(0.03 - CD, GY, 0); gvG.add(crankSpin);
  // locking disc: cylinder with crescent cut-out near the pin
  const lockDisc = own(K, "geneva", new THREE.Mesh(cyl(lockR - 0.001, 0.01, 48), crankMat), crankSpin);
  const crankArm = own(K, "geneva", new THREE.Mesh(rbox(CR + 0.02, 0.008, 0.016, 0.004), steel), crankSpin); crankArm.position.set(CR / 2 - 0.005, 0.009, 0);
  const pin = own(K, "geneva", new THREE.Mesh(cyl(0.0045, 0.018, 16), steel), crankSpin); pin.position.set(CR, 0.012, 0);
  const pinRoller = own(K, "geneva", new THREE.Mesh(cyl(0.005, 0.011, 16), P(0x475569, { metalness: 1, roughness: 0.3 })), crankSpin); pinRoller.position.set(CR, 0.012, 0);
  // drive: motor + worm gearbox under crank
  const dm = finnedMotor(K, "geneva", gvG, motorBlue, motorDk, black, 0.026, 0.06, 12); dm.rotation.z = Math.PI / 2; dm.position.set(0.03 - CD - 0.1, GY - 0.035, -0.06);
  const worm = own(K, "geneva", new THREE.Mesh(rbox(0.05, 0.05, 0.05, 0.004), ssDk), gvG); worm.position.set(0.03 - CD, GY - 0.035, -0.06);
  const wshaft = own(K, "geneva", new THREE.Mesh(cyl(0.006, 0.06, 12), steel), gvG); wshaft.rotation.x = Math.PI / 2; wshaft.position.set(0.03 - CD, GY - 0.035, -0.03);
  const crankShaft = own(K, "geneva", new THREE.Mesh(cyl(0.007, 0.07, 14), steel), gvG); crankShaft.position.set(0.03 - CD, GY - 0.03, 0);
  // vertical output shaft from geneva up to turret, with bearings
  const outShaft = own(K, "geneva", new THREE.Mesh(cyl(0.011, TABLE_Y - GY, 20), steel), genSpin); outShaft.position.y = (TABLE_Y - GY) / 2;
  const brgTop = bearing(K, "geneva", gvG, 0.011, 0.022, 0.01, "ball", steelDk, steel); brgTop.position.set(0.03, BASE_TOP - 0.018, 0);
  const brgBot = bearing(K, "geneva", gvG, 0.011, 0.022, 0.01, "ball", steelDk, steel); brgBot.position.set(0.03, FLOOR + 0.05, 0);
  const ped = own(K, "geneva", new THREE.Mesh(cyl(0.026, 0.012, 24), ssDk), gvG); ped.position.set(0.03, FLOOR + 0.044, 0);

  // ── turret table with 6 gripper stations ──
  const ttG = K.group("turret"); rootG.add(ttG);
  const turret = new THREE.Group(); turret.position.set(0.03, 0, 0); ttG.add(turret);
  const table = own(K, "turret", new THREE.Mesh(cyl(0.15, 0.012, 64), ss), turret); table.position.y = TABLE_Y;
  const tableRim = own(K, "turret", new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.004, 8, 64), ssDk), turret); tableRim.rotation.x = Math.PI / 2; tableRim.position.y = TABLE_Y;
  const hubT = own(K, "turret", new THREE.Mesh(cyl(0.03, 0.02, 32), ssDk), turret); hubT.position.y = TABLE_Y + 0.014;
  boltCircle(K, "turret", turret, steelDk, 0.022, 6, TABLE_Y + 0.024, 0.003);
  const grippers = [];
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU;
    const gg = new THREE.Group(); gg.position.set(Math.cos(a) * 0.15, TABLE_Y + 0.006, Math.sin(a) * 0.15); gg.rotation.y = -a; turret.add(gg);
    const brk = own(K, "turret", new THREE.Mesh(box(0.03, 0.012, 0.05), ssDk), gg); brk.position.x = 0.005;
    const jaws = [];
    [-1, 1].forEach((s) => {
      const jg = new THREE.Group(); jg.position.set(0.02, 0.006, s * 0.026); gg.add(jg); jaws.push(jg);
      const jaw = own(K, "turret", new THREE.Mesh(box(0.03, 0.03, 0.005), steel), jg); jaw.position.set(0.012, 0.012, 0);
      const pad = own(K, "turret", new THREE.Mesh(box(0.026, 0.012, 0.002), rubber), jg); pad.position.set(0.012, 0.018, -s * 0.0035);
    });
    const num = new THREE.Mesh(new THREE.PlaneGeometry(0.018, 0.018), textPlate(String(k + 1), "#f2b705", "#111827", 0.018, 0.018));
    num.rotation.x = -Math.PI / 2; num.position.set(-0.035, 0.0065, 0); num.userData.part = "turret"; gg.add(num); K.parts.turret.meshes.push(num);
    // pouch held by this gripper
    const pg = new THREE.Group(); pg.position.set(0.034, 0.0, 0); gg.add(pg);
    const pm = P(pouchCol[k], { roughness: 0.5, side: THREE.DoubleSide });
    const front = own(K, "turret", new THREE.Mesh(box(0.002, 0.07, 0.046), pm), pg); front.position.set(0.004, -0.02, 0);
    const backp = own(K, "turret", new THREE.Mesh(box(0.002, 0.07, 0.046), pm), pg); backp.position.set(-0.004, -0.02, 0);
    const bottomP = own(K, "turret", new THREE.Mesh(box(0.008, 0.003, 0.046), pm), pg); bottomP.position.set(0, -0.055, 0);
    const fill = own(K, "turret", new THREE.Mesh(box(0.006, 0.03, 0.04), granule), pg); fill.position.set(0, -0.038, 0);
    const sealLine = own(K, "turret", new THREE.Mesh(box(0.005, 0.006, 0.046), P(0xcbd5e1, { roughness: 0.4 })), pg); sealLine.position.set(0, 0.011, 0);
    grippers.push({ gg, jaws, pg, front, backp, fill, sealLine, pm });
  }

  // station angles: station k at world angle. Turret rotation puts gripper k at station. Define station world angles:
  // Station 1 at front (+Z): angle PI/2. Stations proceed CCW viewed from top? We'll set station angle = PI/2 + k*60°.
  const stAng = (k) => Math.PI / 2 + (k / 6) * TAU;
  const stPos = (k, r) => [0.03 + Math.cos(stAng(k)) * r, Math.sin(stAng(k)) * r];

  // ── Station 1: pouch magazine & vacuum pick-and-place arm ──
  const fdG = K.group("feeder"); rootG.add(fdG);
  {
    const [x, z] = stPos(0, 0.3);
    const mag = new THREE.Group(); mag.position.set(x, TABLE_Y, z); mag.rotation.y = -stAng(0) + Math.PI / 2; fdG.add(mag);
    [-1, 1].forEach((s) => { const side = own(K, "feeder", new THREE.Mesh(box(0.004, 0.05, 0.07), ss), mag); side.position.set(s * 0.03, 0.03, 0); });
    const mbase = own(K, "feeder", new THREE.Mesh(box(0.064, 0.004, 0.074), ssDk), mag); mbase.position.y = 0.004;
    for (let i = 0; i < 6; i++) { const pp = own(K, "feeder", new THREE.Mesh(box(0.003, 0.066, 0.046), pouchMat), mag); pp.position.set(-0.02 + i * 0.006, 0.04, 0); }
    const spring = own(K, "feeder", new THREE.Mesh(helix(0.006, 0.02, 5, 0.001), steel), mag); spring.rotation.z = Math.PI / 2; spring.position.set(-0.03, 0.04, 0);
    const stand = own(K, "feeder", new THREE.Mesh(box(0.02, TABLE_Y - BASE_TOP, 0.02), ssDk), fdG); stand.position.set(x, (TABLE_Y + BASE_TOP) / 2, z);
    // pick arm: pivot column with swinging arm and vacuum cups
    const [cx, cz] = stPos(0, 0.25);
    const col = own(K, "feeder", new THREE.Mesh(cyl(0.012, 0.12, 20), ss), fdG); col.position.set(cx + 0.07, BASE_TOP + 0.06, cz + 0.02);
  }
  const pickPiv = new THREE.Group(); fdG.add(pickPiv);
  {
    const [cx, cz] = stPos(0, 0.25);
    pickPiv.position.set(cx + 0.07, TABLE_Y + 0.07, cz + 0.02);
  }
  const pickArm = own(K, "feeder", new THREE.Mesh(box(0.08, 0.008, 0.012), alu), pickPiv); pickArm.position.x = -0.04;
  const pickHead = new THREE.Group(); pickHead.position.set(-0.08, 0, 0); pickPiv.add(pickHead);
  [-1, 1].forEach((s) => { const cup = own(K, "feeder", new THREE.Mesh(cyl(0.006, 0.008, 14, 0.008), rubber), pickHead); cup.position.set(0, -0.008, s * 0.014); });
  const pickPouch = new THREE.Mesh(box(0.002, 0.066, 0.046), pouchMat); pickPouch.userData.part = "feeder"; pickHead.add(pickPouch); K.parts.feeder.meshes.push(pickPouch); pickPouch.position.x = -0.003; pickPouch.rotation.y = Math.PI / 2;

  // ── Station 2: bag opening suction cups & spreader fingers ──
  const opG = K.group("opener"); rootG.add(opG);
  const openCups = [];
  {
    const [x, z] = stPos(1, 0.24);
    const post = own(K, "opener", new THREE.Mesh(box(0.014, 0.2, 0.014), ss), opG); post.position.set(x, BASE_TOP + 0.1, z);
    const armB = own(K, "opener", new THREE.Mesh(box(0.014, 0.012, 0.1), ss), opG);
    armB.position.set((x + 0.03 + Math.cos(stAng(1)) * TR) / 2 + 0.0, TABLE_Y + 0.1, z);
    [-1, 1].forEach((s) => {
      const cg = new THREE.Group(); opG.add(cg); openCups.push(cg);
      const a1 = stAng(1), rr = 0.184 + s * 0.024;
      cg.position.set(0.03 + Math.cos(a1) * rr, TABLE_Y + 0.012, Math.sin(a1) * rr); cg.rotation.y = -a1;
      const rodC = own(K, "opener", new THREE.Mesh(cyl(0.003, 0.03, 10), steel), cg); rodC.rotation.z = Math.PI / 2; rodC.position.x = s * 0.018;
      const cup = own(K, "opener", new THREE.Mesh(cyl(0.004, 0.008, 14, 0.007), rubber), cg); cup.rotation.z = Math.PI / 2; cup.position.x = -s * 0.002;
      cg.userData.side = s;
    });
    [-1, 1].forEach((s) => { const a1 = stAng(1); const fg = own(K, "opener", new THREE.Mesh(cyl(0.002, 0.035, 8), steel), opG); fg.position.set(0.03 + Math.cos(a1) * 0.184 - Math.sin(a1) * s * 0.018, TABLE_Y + 0.03, Math.sin(a1) * 0.184 + Math.cos(a1) * s * 0.018); fg.userData.finger = s; });
  }

  // ── Station 3: volumetric auger dosing hopper ──
  const flG = K.group("filler"); rootG.add(flG);
  const augerSpin = new THREE.Group(); flG.add(augerSpin);
  const drops = [];
  {
    const [x, z] = stPos(2, 0.2);
    const hop = own(K, "filler", new THREE.Mesh(lathe([[0.012, 0], [0.014, 0.02], [0.05, 0.1], [0.052, 0.105], [0.048, 0.105], [0.011, 0.022], [0.009, 0]], 40), P(0xd7dee5, { metalness: 0.95, roughness: 0.25, side: THREE.DoubleSide })), flG); hop.position.set(x, TABLE_Y + 0.1, z);
    const product = own(K, "filler", new THREE.Mesh(cyl(0.044, 0.004, 32, 0.03), granule), flG); product.position.set(x, TABLE_Y + 0.185, z);
    const lid = own(K, "filler", new THREE.Mesh(cyl(0.053, 0.004, 40), ssDk), flG); lid.position.set(x, TABLE_Y + 0.207, z);
    const nozzle = own(K, "filler", new THREE.Mesh(cyl(0.009, 0.05, 20, 0.012), ss), flG); nozzle.position.set(x, TABLE_Y + 0.075, z);
    augerSpin.position.set(x, TABLE_Y + 0.1, z);
    const aug = own(K, "filler", new THREE.Mesh(helix(0.008, 0.09, 6, 0.0022), steel), augerSpin); aug.position.y = -0.01;
    const augShaft = own(K, "filler", new THREE.Mesh(cyl(0.003, 0.12, 10), steel), augerSpin); augShaft.position.y = 0.05;
    const am = finnedMotor(K, "filler", flG, motorBlue, motorDk, black, 0.018, 0.04, 10); am.position.set(x, TABLE_Y + 0.21, z);
    const [px, pz] = stPos(2, 0.31);
    const post = own(K, "filler", new THREE.Mesh(box(0.014, TABLE_Y + 0.2 - BASE_TOP, 0.014), ss), flG); post.position.set(px, (TABLE_Y + 0.2 + BASE_TOP) / 2, pz);
    rod(flG, K, "filler", [px, TABLE_Y + 0.17, pz], [x, TABLE_Y + 0.17, z], 0.006, ss);
    for (let i = 0; i < 8; i++) { const d = own(K, "filler", new THREE.Mesh(new THREE.SphereGeometry(0.0028, 8, 6), granule), flG); drops.push(d); }
  }

  // ── Station 4: heat sealing jaws; Station 5: cooling jaw ──
  const slG = K.group("sealer"); rootG.add(slG);
  const sealJaws = [], coolJaws = [];
  [[3, sealJaws, heater], [4, coolJaws, P(0x60a5fa, { metalness: 0.8, roughness: 0.3 })]].forEach(([k, arr, jm]) => {
    const a = stAng(k);
    const [x, z] = stPos(k, 0.27);
    const post = own(K, "sealer", new THREE.Mesh(box(0.014, TABLE_Y + 0.12 - BASE_TOP, 0.014), ss), slG); post.position.set(x, (TABLE_Y + 0.12 + BASE_TOP) / 2, z);
    const headB = own(K, "sealer", new THREE.Mesh(rbox(0.05, 0.03, 0.03, 0.003), ssDk), slG); headB.position.set(x, TABLE_Y + 0.1, z); headB.rotation.y = -a;
    [-1, 1].forEach((s) => {
      const jg = new THREE.Group(); slG.add(jg); arr.push(jg);
      { const rr = 0.184 + s * 0.016; jg.position.set(0.03 + Math.cos(a) * rr, TABLE_Y + 0.014, Math.sin(a) * rr); jg.rotation.y = -a; }
      const jaw = own(K, "sealer", new THREE.Mesh(box(0.012, 0.016, 0.06), jm), jg);
      for (let r = 0; r < 3; r++) { const rib = own(K, "sealer", new THREE.Mesh(box(0.002, 0.0015, 0.058), steelDk), jg); rib.position.set(-s * 0.0065, -0.005 + r * 0.005, 0); }
      if (k === 3) { const cart = own(K, "sealer", new THREE.Mesh(cyl(0.003, 0.05, 10), P(0xf97316, { metalness: 0.6, roughness: 0.4 })), jg); cart.rotation.x = Math.PI / 2; cart.position.x = s * 0.003; }
      jg.userData.station = k; jg.userData.side = s;
    });
    const cylA = own(K, "sealer", new THREE.Mesh(cyl(0.009, 0.03, 16), alu), slG); cylA.position.set(x, TABLE_Y + 0.125, z);
  });

  // ── Station 6: discharge chute ──
  const dcG = K.group("discharge"); rootG.add(dcG);
  {
    const a = stAng(5);
    const [x, z] = stPos(5, 0.27);
    const ch = own(K, "discharge", new THREE.Mesh(box(0.1, 0.003, 0.08), ss), dcG); ch.position.set(x, TABLE_Y - 0.07, z); ch.rotation.y = -a; ch.rotateX(0.0);
    const chTilt = new THREE.Group();
    [-1, 1].forEach((s) => { const curb = own(K, "discharge", new THREE.Mesh(box(0.1, 0.02, 0.003), ssDk), dcG); curb.position.set(x, TABLE_Y - 0.06, z); });
    const bin = own(K, "discharge", new THREE.Mesh(rbox(0.12, 0.06, 0.1, 0.004), P(0x1e40af, { roughness: 0.5 })), dcG); bin.position.set(x + Math.cos(a) * 0.08, BASE_TOP + 0.03, z + Math.sin(a) * 0.08);
    const legc = own(K, "discharge", new THREE.Mesh(box(0.012, TABLE_Y - 0.08 - BASE_TOP, 0.012), ssDk), dcG); legc.position.set(x, (TABLE_Y - 0.08 + BASE_TOP) / 2, z);
  }
  const donePouch = new THREE.Group(); dcG.add(donePouch);
  { const pm = P(0xf8fafc, { roughness: 0.5 });
    const b = own(K, "discharge", new THREE.Mesh(box(0.008, 0.066, 0.046), pm), donePouch);
    const sl = own(K, "discharge", new THREE.Mesh(box(0.009, 0.006, 0.046), P(0xcbd5e1, { roughness: 0.4 })), donePouch); sl.position.y = 0.03; }

  const lb = [
    mkLabel31(K.root, "GENEVA INDEXER: DWELL & INDEX", "#f97316", 0.0, 0.30, 0.1, 0.19),
    mkLabel31(K.root, "VACUUM ARM PICKS A POUCH", "#38bdf8", 0.0, 0.36, 0.1, 0.19),
    mkLabel31(K.root, "SUCTION CUPS OPEN THE POUCH", "#fbbf24", 0.0, 0.36, 0.1, 0.19),
    mkLabel31(K.root, "AUGER DOSES THE PRODUCT", "#f43f5e", 0.0, 0.36, 0.1, 0.19),
    mkLabel31(K.root, "HEATED JAWS SEAL THE TOP", "#a855f7", 0.0, 0.36, 0.1, 0.19),
    mkLabel31(K.root, "SEALED POUCHES DISCHARGED", "#22c55e", 0.0, 0.36, 0.1, 0.19),
  ];
  const hud = makePackHud();
  const CAMS = [
    [[0.0, -0.1, 0.02], 0.62, [0.22, 0.58, 0.78]],
    [[0.0, 0.02, 0.08], 0.46, [0.1, 0.35, 0.93]],
    [[0.0, 0.02, 0.0], 0.46, [-0.3, 0.4, 0.86]],
    [[0.0, 0.04, 0.0], 0.46, [-0.2, 0.45, 0.87]],
    [[0.03, 0.02, 0.0], 0.46, [0.35, 0.4, 0.85]],
    [[0.0, -0.02, 0.0], 0.5, [0.3, 0.35, 0.89]],
  ];
  return {
    K, closeup: "geneva", closeDir: [0.1, 0.1, 2.2], steps: PACK_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      base: [0, -0.06, 0], geneva: [0, -0.02, 0.1], turret: [0, 0.08, 0], feeder: [-0.08, 0.04, 0.08],
      opener: [-0.08, 0.08, 0], filler: [0, 0.14, -0.04], sealer: [0.1, 0.08, 0], discharge: [0.1, 0, 0.06],
    },
    animate(t) {
      const p = ((t % PACK_T) + PACK_T) % PACK_T, S = packState(p), ph = S.ph;
      crankSpin.rotation.y = S.crank;
      genSpin.rotation.y = S.wheel;
      turret.rotation.y = S.wheel - Math.PI / 6;
      augerSpin.rotation.y = S.auger;
      // pouches on turret: state per gripper
      grippers.forEach((G, k) => {
        const ps = S.pouches[k];
        G.pg.visible = ps.present;
        const open = ps.open;
        G.front.position.x = 0.003 + open * 0.008; G.backp.position.x = -0.003 - open * 0.008;
        G.front.rotation.z = 0; 
        G.fill.visible = ps.fill > 0.01; G.fill.scale.y = Math.max(0.01, ps.fill);
        G.sealLine.visible = ps.sealed;
        G.jaws.forEach((j, i) => { j.position.z = (i ? 1 : -1) * (0.026 + (ps.present ? 0 : 0.004)); });
      });
      pickPiv.rotation.y = S.pick;
      pickPouch.visible = S.pickCarry;
      fadeLb31(lb, ph);
      hud.draw(p);
    },
  };
}
