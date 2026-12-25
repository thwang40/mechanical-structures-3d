import * as THREE from "three";
import { Kit, cyl, box, rbox, tube, lathe, helix, gear, extrude, sm, TAU } from "./mechanisms.js";
import {
  SCREW_T, SCREW_STEPS, screwState, PISTONPUMP_T, PISTONPUMP_STEPS, pistonPumpState, CENTRIF_T, CENTRIF_STEPS, centrifState,
  makeScrewHud, makePistonPumpHud, makeCentrifHud,
} from "./medviz.js";

// step label pill: canvas sized to the text so nothing is ever clipped at the pill edges (same helper as mechanisms29.js v49.1)
function mkLabel30(parent, text, color, x, y, z, w = 0.22) {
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
const fadeLb30 = (arr, ph) => arr.forEach((l, i) => {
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
function placeRod(m, a, b) {
  const A = V3(a), B = V3(b), d = new THREE.Vector3().subVectors(B, A);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.scale.y = d.length();
}
function halfKeepRight(shape, xc) {
  const out = new THREE.Shape();
  const clipRing = (pts) => {
    const res = [];
    for (let i = 0; i < pts.length; i++) {
      const A = pts[i], B = pts[(i + 1) % pts.length];
      const inA = A.x >= xc, inB = B.x >= xc;
      if (inA) res.push(A);
      if (inA !== inB) { const t = (xc - A.x) / (B.x - A.x); res.push(new THREE.Vector2(xc, A.y + (B.y - A.y) * t)); }
    }
    return res;
  };
  const op = clipRing(shape.getPoints(6));
  op.forEach((p, i) => (i ? out.lineTo(p.x, p.y) : out.moveTo(p.x, p.y)));
  out.closePath();
  shape.holes.forEach((hh) => { const hp = clipRing(hh.getPoints(6)); if (hp.length < 3) return; const path = new THREE.Path(); hp.forEach((p, i) => (i ? path.lineTo(p.x, p.y) : path.moveTo(p.x, p.y))); path.closePath(); out.holes.push(path); });
  return out;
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
// pipe flange (disc with bolt circle) — axis Y, centred at origin
function pipeFlange(K, id, parent, mat, boltMat, R, t, rb, n = 4) {
  const g = new THREE.Group();
  const f = own(K, id, new THREE.Mesh(cyl(R, t, 32), mat), g); g.add(f);
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU + Math.PI / n; const b = hexBolt(K, id, g, boltMat, rb, rb * 1.1); b.position.set(Math.cos(a) * R * 0.74, t / 2, Math.sin(a) * R * 0.74); }
  parent.add(g); return g;
}
// TEFC industrial motor: axis Y from 0..len, finned frame, fan cowl at -Y end, terminal box, feet
function tefcMotor(K, id, parent, bodyMat, finMat, darkMat, r = 0.06, len = 0.16) {
  const g = new THREE.Group();
  const body = own(K, id, new THREE.Mesh(cyl(r, len, 40), bodyMat), g); body.position.y = len / 2; g.add(body);
  for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; if (Math.sin(a) < -0.75) continue; const f = own(K, id, new THREE.Mesh(box(0.004, len * 0.86, r * 0.2), finMat), g); f.position.set(Math.cos(a) * (r + r * 0.08), len / 2, Math.sin(a) * (r + r * 0.08)); f.rotation.y = -a; g.add(f); }
  [-1, 1].forEach((s) => { const ec = own(K, id, new THREE.Mesh(lathe([[0, 0], [r * 1.02, 0], [r * 0.98, 0.012], [r * 0.55, 0.02], [r * 0.3, 0.022], [0, 0.022]], 40), finMat), g); ec.position.y = s < 0 ? 0 : len; if (s < 0) ec.rotation.x = Math.PI; g.add(ec); });
  const cowl = own(K, id, new THREE.Mesh(new THREE.CylinderGeometry(r * 1.04, r * 0.96, len * 0.22, 40, 1, true), finMat), g); cowl.position.y = -len * 0.11; g.add(cowl);
  const cowlEnd = own(K, id, new THREE.Mesh(cyl(r * 0.96, 0.006, 40), finMat), g); cowlEnd.position.y = -len * 0.22; g.add(cowlEnd);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; const sl = own(K, id, new THREE.Mesh(box(0.003, len * 0.16, r * 0.5), darkMat), g); sl.position.set(Math.cos(a) * r * 0.7, -len * 0.225, Math.sin(a) * r * 0.7); sl.rotation.y = -a; g.add(sl); }
  const tb = own(K, id, new THREE.Mesh(rbox(r * 0.9, r * 0.55, r * 0.8, 0.004), finMat), g); tb.position.set(0, len * 0.55, r * 1.05); g.add(tb);
  const gland = own(K, id, new THREE.Mesh(cyl(r * 0.14, r * 0.3, 12), darkMat), g); gland.rotation.x = Math.PI / 2; gland.position.set(r * 0.25, len * 0.55, r * 1.55); g.add(gland);
  [-1, 1].forEach((s) => { const ft = own(K, id, new THREE.Mesh(box(r * 0.55, 0.012, len * 0.7), finMat), g); ft.position.set(s * r * 0.75, -r * 0.95, 0); ft.rotation.z = 0; g.add(ft);
    const web = own(K, id, new THREE.Mesh(box(r * 0.3, r * 0.35, len * 0.5), finMat), g); web.position.set(s * r * 0.8, -r * 0.75, 0); g.add(web); });
  parent.add(g); return g;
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
    else if (kind === "taper") { el = new THREE.Mesh(cyl((rOut - rIn) * 0.2, w * 0.7, 8, (rOut - rIn) * 0.28), rollMat); el.rotation.z = 0.25; }
    else el = new THREE.Mesh(cyl((rOut - rIn) * 0.24, w * 0.7, 8), rollMat);
    own(K, id, el, g); el.position.set(Math.cos(a) * rm, 0, Math.sin(a) * rm); g.add(el);
  }
  parent.add(g); return g;
}

// ═══════════════════════════════════════════════════════════════════════════════
// #113 雙螺桿工業空壓機 Twin-Screw Industrial Air Compressor
// welded steel skid with vibration isolators, TEFC drive motor + flexible coupling, bolted cast-iron airend with a
// cutaway front/top window exposing the asymmetric 5-lobe male and 6-flute female helical rotors in mesh, timing gears,
// roller & angular-contact bearings, intake filter + butterfly unloader, oil-separator tank cutaway with coalescer
// cartridge and scavenge tube, minimum-pressure valve, finned-tube aftercooler with cooling fan and pressure gauge.
// ═══════════════════════════════════════════════════════════════════════════════
export function buildScrewCompressor() {
  const K = new Kit();
  const rootG = new THREE.Group(); K.root.add(rootG);
  const skidMat = P(0x374151, { metalness: 0.5, roughness: 0.55 });
  const skidLt = P(0x4b5563, { metalness: 0.5, roughness: 0.5 });
  const rubber = P(0x1f2937, { roughness: 0.85 });
  const motorBlue = P(0x1d4e89, { metalness: 0.35, roughness: 0.45, clearcoat: 0.3 });
  const motorDk = P(0x163a66, { metalness: 0.35, roughness: 0.5 });
  const cast = P(0x3f6b5a, { metalness: 0.45, roughness: 0.55 });
  const castLt = P(0x4f806c, { metalness: 0.45, roughness: 0.5 });
  const castCut = P(0x3f6b5a, { metalness: 0.45, roughness: 0.55, side: THREE.DoubleSide });
  const maleMat = P(0xd9a441, { metalness: 1, roughness: 0.28 });
  const femaleMat = P(0xc3cad3, { metalness: 1, roughness: 0.24 });
  const steel = P(0xc9ced6, { metalness: 1, roughness: 0.24 });
  const steelDk = P(0x6b7280, { metalness: 1, roughness: 0.35 });
  const chrome = P(0xf1f5f9, { metalness: 1, roughness: 0.06 });
  const black = P(0x111827, { roughness: 0.55 });
  const tankMat = P(0x9aa3ad, { metalness: 0.85, roughness: 0.35 });
  const tankCut = P(0x9aa3ad, { metalness: 0.85, roughness: 0.35, side: THREE.DoubleSide });
  const coalMat = P(0xf3efe4, { roughness: 0.9 });
  const finMat = P(0xb8c0c8, { metalness: 0.9, roughness: 0.35 });
  const copper = K.mat("aftercooler", "copper");
  const brass = K.mat("separator", "brass");
  const redPaint = P(0xb91c1c, { metalness: 0.3, roughness: 0.45 });
  const gaugeFace = P(0xf8fafc, { roughness: 0.4 });

  const FLOOR = -0.3;
  // ── skid base: welded steel frame + vibration isolators ──
  const skG = K.group("skid"); rootG.add(skG);
  [-1, 1].forEach((s) => {
    const rail = own(K, "skid", new THREE.Mesh(box(0.9, 0.03, 0.035), skidMat), skG); rail.position.set(0.0, FLOOR + 0.015, s * 0.15);
    const web = own(K, "skid", new THREE.Mesh(box(0.9, 0.004, 0.07), skidLt), skG); web.position.set(0, FLOOR + 0.031, s * 0.15);
  });
  [-0.42, -0.12, 0.16, 0.42].forEach((x) => { const cr = own(K, "skid", new THREE.Mesh(box(0.035, 0.03, 0.3), skidMat), skG); cr.position.set(x, FLOOR + 0.015, 0); });
  const deck = own(K, "skid", new THREE.Mesh(box(0.86, 0.006, 0.26), skidLt), skG); deck.position.set(0, FLOOR + 0.033, 0);
  [[-0.4, -0.15], [0.4, -0.15], [-0.4, 0.15], [0.4, 0.15]].forEach(([x, z]) => {
    const iso = own(K, "skid", new THREE.Mesh(cyl(0.022, 0.022, 20), rubber), skG); iso.position.set(x, FLOOR - 0.011, z);
    const pl = own(K, "skid", new THREE.Mesh(cyl(0.028, 0.004, 20), steelDk), skG); pl.position.set(x, FLOOR - 0.024, z);
    const b = hexBolt(K, "skid", skG, steel, 0.005, 0.005); b.position.set(x, FLOOR + 0.034, z);
  });
  const BASE = FLOOR + 0.036;

  // ── drive: TEFC motor + flexible coupling ──
  const drG = K.group("drive"); rootG.add(drG);
  const AY = BASE + 0.1; // rotor axis height
  const motor = tefcMotor(K, "drive", drG, motorBlue, motorDk, black, 0.062, 0.15); motor.rotation.z = Math.PI / 2; motor.position.set(-0.41, AY, 0);
  // motor feet pads
  [-1, 1].forEach((s) => { const pad = own(K, "drive", new THREE.Mesh(box(0.11, AY - 0.062 * 0.95 - BASE, 0.03), skidLt), drG); pad.position.set(-0.335, (BASE + AY - 0.059) / 2, s * 0.047); });
  const motorShaft = own(K, "drive", new THREE.Mesh(cyl(0.011, 0.04, 20), steel), drG); motorShaft.rotation.z = Math.PI / 2; motorShaft.position.set(-0.245, AY, 0);
  // flexible coupling: two hubs + elastomer insert, with a perforated guard
  const cplSpin = new THREE.Group(); cplSpin.position.set(-0.222, AY, 0); drG.add(cplSpin);
  [-0.012, 0.012].forEach((x) => { const hub = own(K, "drive", new THREE.Mesh(cyl(0.024, 0.016, 28), steelDk), cplSpin); hub.rotation.z = Math.PI / 2; hub.position.x = x; });
  const spider = own(K, "drive", new THREE.Mesh(cyl(0.022, 0.008, 28), redPaint), cplSpin); spider.rotation.z = Math.PI / 2;
  const guard = own(K, "drive", new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.05, 32, 1, true, Math.PI * 0.9, Math.PI * 1.2), P(0xf59e0b, { metalness: 0.3, roughness: 0.5, side: THREE.DoubleSide })), drG); guard.rotation.z = Math.PI / 2; guard.position.set(-0.222, AY, 0);
  const guardFoot = own(K, "drive", new THREE.Mesh(box(0.01, AY - 0.036 - BASE, 0.012), steelDk), drG); guardFoot.position.set(-0.222, (BASE + AY - 0.036) / 2, -0.03);

  // ── airend housing: bolted cast-iron, front/top window cut away ──
  const aeG = K.group("airend"); rootG.add(aeG);
  const ZM = 5, ZF = 6;
  const RM = 0.05, RF = 0.05; // outer radii
  const CD = 0.074; // centre distance
  const YM = AY + CD / 2, YF = AY - CD / 2;
  const RL = 0.15; // rotor length
  const X0 = -0.2, X1 = X0 + RL; // rotor span
  const HR = RM + 0.014; // housing bore wall outer radius
  // housing cross-section in the ZY plane: figure-8 outer wall around both bores; the front (+Z) wall is removed
  // between the two end bearing sections so the meshing helical rotors are visible (window cutaway)
  const boreR = RM + 0.003, Ro = HR;
  const cuspO = Math.acos(Math.max(-1, Math.min(1, CD / 2 / Ro)));
  const cuspI = Math.acos(Math.max(-1, Math.min(1, CD / 2 / boreR)));
  function fig8(R, cusp, aSide) {
    // outline of two circles radius R centred at (z=0, y=YM) and (z=0, y=YF); returns points [z, y]
    const pts = [], N = 48;
    // start at upper cusp on +Z side, go CCW around male over the top, left, bottom-left to lower... use outer envelope
    const a0 = cusp; // angle of upper intersection measured from +Y axis toward +Z
    for (let i = 0; i <= N; i++) { const a = a0 + (i / N) * (TAU - 2 * cusp); pts.push([Math.sin(a) * R, YM + Math.cos(a) * R]); }
    for (let i = 0; i <= N; i++) { const a = Math.PI + cusp + (i / N) * (TAU - 2 * cusp) ; const aa = a; pts.push([Math.sin(aa) * R, YF + Math.cos(aa) * R]); }
    return pts;
  }
  function wallShape() {
    const s = new THREE.Shape();
    const o = fig8(Ro, cuspO);
    o.forEach(([z, y], i) => (i ? s.lineTo(z, y) : s.moveTo(z, y)));
    s.closePath();
    const h = new THREE.Path();
    fig8(boreR, cuspI).forEach(([z, y], i) => (i ? h.lineTo(z, y) : h.moveTo(z, y)));
    h.closePath(); s.holes.push(h);
    return s;
  }
  // clip a polygon (with one hole) to z <= zc using Sutherland–Hodgman on the outer ring; hole kept if inside
  function clipHalf(shape, zc) {
    const out = new THREE.Shape();
    const clipRing = (pts) => {
      const res = [];
      for (let i = 0; i < pts.length; i++) {
        const A = pts[i], B = pts[(i + 1) % pts.length];
        const inA = A.x <= zc, inB = B.x <= zc;
        if (inA) res.push(A);
        if (inA !== inB) { const t = (zc - A.x) / (B.x - A.x); res.push(new THREE.Vector2(zc, A.y + (B.y - A.y) * t)); }
      }
      return res;
    };
    const op = clipRing(shape.getPoints(4));
    op.forEach((p, i) => (i ? out.lineTo(p.x, p.y) : out.moveTo(p.x, p.y)));
    out.closePath();
    shape.holes.forEach((hh) => { const hp = clipRing(hh.getPoints(4)); const path = new THREE.Path(); hp.forEach((p, i) => (i ? path.lineTo(p.x, p.y) : path.moveTo(p.x, p.y))); path.closePath(); out.holes.push(path); });
    return out;
  }
  const HX0 = X0 - 0.012, HX1 = X1 + 0.012;
  const wall = wallShape();
  const backHalf = clipHalf(wall, 0.012);
  // extrude shape drawn in (z, y); rotate so extrusion axis (shape z) -> X and shape x -> Z
  const placeZY = (mesh, x) => { mesh.rotation.y = -Math.PI / 2; mesh.position.x = x; return mesh; };
  placeZY(own(K, "airend", new THREE.Mesh(extrude(backHalf, HX1 - HX0, 0.001, 4), cast), aeG), HX1);
  // front wall only at the two end bearing sections
  const frontHalf = (() => { const m = clipHalf(wall, 1e9); return m; })();
  [[HX0, X0 + 0.014], [X1 - 0.014, HX1]].forEach(([a, b]) => {
    const fw = placeZY(own(K, "airend", new THREE.Mesh(extrude(wall, b - a, 0.001, 4), castLt), aeG), b);
  });
  // remove the front wall between the end sections: rebuild front middle as nothing — the full wall above spans only end slices.
  // machined cut faces on the window edges
  [0.012].forEach(() => {});
  // end covers: inlet-end cover (drive side) and discharge-end cover, bolted
  [[HX0 - 0.012, -1], [HX1, 1]].forEach(([x, s]) => {
    const cov = own(K, "airend", new THREE.Mesh(extrude(wall, 0.012, 0.001, 4), castLt), aeG); cov.rotation.y = -Math.PI / 2; cov.position.x = x;
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; const yy = AY + Math.sin(a) * (HR - 0.006), zz = Math.cos(a) * (HR - 0.006); if (s > 0 && zz > 0.0 && Math.abs(yy - AY) < 0.03) continue; const b = hexBolt(K, "airend", aeG, steelDk, 0.0038, 0.004); b.rotation.z = s * Math.PI / 2; b.position.set(x + (s > 0 ? 0.012 : 0), yy, zz); }
  });
  // cast feet of the airend down to the skid
  [-1, 1].forEach((s) => { const ft = own(K, "airend", new THREE.Mesh(box(0.12, YF - HR + 0.004 - BASE, 0.03), cast), aeG); ft.position.set((X0 + X1) / 2 + s * 0.045, (BASE + YF - HR + 0.004) / 2, -0.03); });
  // lifting eye on top
  const eye = own(K, "airend", new THREE.Mesh(new THREE.TorusGeometry(0.01, 0.003, 8, 20), castLt), aeG); eye.position.set((X0 + X1) / 2, YM + HR + 0.012, -0.02);
  // discharge port at the bottom of the discharge end, connected by pipe to the separator
  const dischBoss = own(K, "airend", new THREE.Mesh(cyl(0.018, 0.03, 20), cast), aeG); dischBoss.position.set(X1 - 0.02, YF - HR + 0.0, 0);

  // ── rotors: asymmetric male (5 lobes) & female (6 flutes), helical, counter-rotating ──
  const rtG = K.group("rotors"); rootG.add(rtG);
  const smooth = (t) => { t = c01(t); return t * t * (3 - 2 * t); };
  // asymmetric male profile: radius as function of angle within one lobe pitch
  function maleR(a) {
    const pitch = TAU / ZM; let u = ((a % pitch) + pitch) % pitch / pitch; // 0..1
    const rRoot = 0.03, rTip = RM;
    // leading flank (steeper), trailing flank (rounded, longer) -> asymmetry
    let k;
    if (u < 0.3) k = smooth(u / 0.3);
    else if (u < 0.42) k = 1;
    else if (u < 0.9) k = 1 - smooth((u - 0.42) / 0.48) * 0.92;
    else k = 0.08 * (1 - smooth((u - 0.9) / 0.1));
    // rounded lobe tip
    return rRoot + (rTip - rRoot) * k;
  }
  function femaleR(a) {
    const pitch = TAU / ZF; let u = ((a % pitch) + pitch) % pitch / pitch;
    const rRoot = RF - 0.02, rTip = RF;
    // flute: groove centred at u=0.5, lands between flutes
    const d = Math.abs(u - 0.5);
    const k = d < 0.3 ? smooth(d / 0.3) : 1;
    return rRoot + (rTip - rRoot) * k;
  }
  function rotorGeo(rf, len, twist, nA = 220, nX = 60) {
    const pos = [], idx = [];
    for (let i = 0; i <= nX; i++) {
      const x = (i / nX) * len, tw = twist * (i / nX);
      for (let j = 0; j <= nA; j++) { const a = (j / nA) * TAU; const r = rf(a - tw); pos.push(x, r * Math.cos(a), r * Math.sin(a)); }
    }
    for (let i = 0; i < nX; i++) for (let j = 0; j < nA; j++) { const a = i * (nA + 1) + j, b = a + nA + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    [0, nX].forEach((i) => { const c = pos.length / 3; pos.push((i / nX) * len, 0, 0); for (let j = 0; j < nA; j++) { const a = i * (nA + 1) + j; if (i === 0) idx.push(c, a + 1, a); else idx.push(c, a, a + 1); } });
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  const TWIST = Math.PI * 1.1; // male wrap angle
  const maleSpin = new THREE.Group(); maleSpin.position.set(X0, YM, 0); rtG.add(maleSpin);
  const male = own(K, "rotors", new THREE.Mesh(rotorGeo(maleR, RL, TWIST), maleMat), maleSpin);
  const femaleSpin = new THREE.Group(); femaleSpin.position.set(X0, YF, 0); rtG.add(femaleSpin);
  const female = own(K, "rotors", new THREE.Mesh(rotorGeo(femaleR, RL, -TWIST * ZM / ZF), femaleMat), femaleSpin);
  // rotor shafts extending through end covers
  [-0.045, RL + 0.05].forEach((x) => { const ms = own(K, "rotors", new THREE.Mesh(cyl(0.011, 0.07, 20), steel), maleSpin); ms.rotation.z = Math.PI / 2; ms.position.x = x; });
  [-0.03, RL + 0.03].forEach((x) => { const fs2 = own(K, "rotors", new THREE.Mesh(cyl(0.01, 0.05, 20), steel), femaleSpin); fs2.rotation.z = Math.PI / 2; fs2.position.x = x; });
  // phase: male lobe tip points down toward female at the mesh; female flute faces up
  // male lobe tip centre at u≈0.36 of pitch; direction toward female is -Y (angle -PI/2)
  const MALE_TIP = 0.36 * TAU / ZM;
  const FEM_FLUTE = 0.5 * TAU / ZF;

  // ── timing gears & bearings at the ends ──
  const gbG = K.group("rotors"); rootG.add(gbG);
  const MOD = 0.0037;
  const zGM = 20, zGF = 24; // 20:24 = 5:6
  const gearM = own(K, "rotors", new THREE.Mesh(gear(zGM, MOD, 0.012, { hole: 0.011 }), steelDk), maleSpin); gearM.position.x = RL + 0.024;
  const gearF = own(K, "rotors", new THREE.Mesh(gear(zGF, MOD, 0.012, { hole: 0.01 }), brass), femaleSpin); gearF.position.x = RL + 0.024;
  // gear cover (discharge end) — cutaway: only back half
  const gcov = own(K, "rotors", new THREE.Mesh(new THREE.CylinderGeometry(HR + 0.004, HR + 0.004, 0.05, 40, 1, true, Math.PI, Math.PI), castCut), gbG); gcov.rotation.z = Math.PI / 2; gcov.scale.z = 1; gcov.position.set(HX1 + 0.03, AY, 0);
  // bearings: cylindrical roller at inlet end, angular-contact pair at discharge end
  const brG = K.group("bearings"); rootG.add(brG);
  [[maleSpin, YM, 0.011], [femaleSpin, YF, 0.01]].forEach(([sp, y, rs]) => {
    const b1 = bearing(K, "bearings", brG, rs, rs + 0.012, 0.012, "roller", steelDk, chrome); b1.rotation.z = Math.PI / 2; b1.position.set(X0 - 0.022, y, 0);
    const b2 = bearing(K, "bearings", brG, rs, rs + 0.012, 0.01, "ball", steelDk, chrome); b2.rotation.z = Math.PI / 2; b2.position.set(X1 + 0.046, y, 0);
    const b3 = bearing(K, "bearings", brG, rs, rs + 0.012, 0.01, "ball", steelDk, chrome); b3.rotation.z = Math.PI / 2; b3.position.set(X1 + 0.058, y, 0);
  });

  // ── intake: air filter canister + butterfly unloader valve on top of the inlet end ──
  const inG = K.group("intake"); rootG.add(inG);
  const IX = X0 + 0.02;
  const inletNeck = own(K, "intake", new THREE.Mesh(cyl(0.02, 0.03, 24), cast), inG); inletNeck.position.set(IX, YM + HR + 0.012, 0);
  const unlBody = own(K, "intake", new THREE.Mesh(cyl(0.026, 0.03, 28), steelDk), inG); unlBody.position.set(IX, YM + HR + 0.042, 0);
  const butterfly = new THREE.Group(); butterfly.position.set(IX, YM + HR + 0.042, 0); inG.add(butterfly);
  const disc = own(K, "intake", new THREE.Mesh(cyl(0.019, 0.0025, 28), brass), butterfly); disc.rotation.x = Math.PI / 2;
  const bfShaft = own(K, "intake", new THREE.Mesh(cyl(0.0025, 0.06, 8), steel), butterfly); bfShaft.rotation.x = Math.PI / 2;
  const actuator = own(K, "intake", new THREE.Mesh(cyl(0.012, 0.03, 16), black), inG); actuator.rotation.x = Math.PI / 2; actuator.position.set(IX, YM + HR + 0.042, -0.045);
  const filtFl = pipeFlange(K, "intake", inG, steelDk, steel, 0.03, 0.006, 0.003, 4); filtFl.position.set(IX, YM + HR + 0.06, 0);
  const filter = own(K, "intake", new THREE.Mesh(cyl(0.04, 0.05, 36), P(0xe5e7eb, { roughness: 0.7 })), inG); filter.position.set(IX, YM + HR + 0.088, 0);
  for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; const pl = own(K, "intake", new THREE.Mesh(box(0.002, 0.044, 0.004), P(0xcbd5e1, { roughness: 0.8 })), inG); pl.position.set(IX + Math.cos(a) * 0.0405, YM + HR + 0.088, Math.sin(a) * 0.0405); pl.rotation.y = -a; }
  const filtCap = own(K, "intake", new THREE.Mesh(cyl(0.044, 0.008, 36), black), inG); filtCap.position.set(IX, YM + HR + 0.117, 0);
  const wingNut = own(K, "intake", new THREE.Mesh(box(0.022, 0.006, 0.005), steelDk), inG); wingNut.position.set(IX, YM + HR + 0.124, 0);

  // ── oil separator tank (cutaway front) with coalescing cartridge & scavenge tube ──
  const spG = K.group("separator"); rootG.add(spG);
  const TX = 0.2, TR = 0.07, TY0 = BASE + 0.02, TH = 0.25;
  const tankShell = own(K, "separator", new THREE.Mesh(new THREE.CylinderGeometry(TR, TR, TH, 48, 1, true, Math.PI * 0.2, Math.PI * 1.6), tankCut), spG); tankShell.position.set(TX, TY0 + TH / 2, 0);
  const tankBot = own(K, "separator", new THREE.Mesh(new THREE.SphereGeometry(TR, 36, 12, 0, TAU, Math.PI / 2, Math.PI / 2), tankMat), spG); tankBot.position.set(TX, TY0, 0); tankBot.scale.y = 0.6;
  const tankTop = own(K, "separator", new THREE.Mesh(new THREE.SphereGeometry(TR, 36, 12, 0, TAU, 0, Math.PI / 2), tankMat), spG); tankTop.position.set(TX, TY0 + TH, 0); tankTop.scale.y = 0.55;
  const tankFl = own(K, "separator", new THREE.Mesh(new THREE.TorusGeometry(TR + 0.004, 0.006, 8, 48), steelDk), spG); tankFl.rotation.x = Math.PI / 2; tankFl.position.set(TX, TY0 + TH * 0.78, 0);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; if (Math.sin(a) > 0.55) continue; const b = hexBolt(K, "separator", spG, steel, 0.0032, 0.004); b.position.set(TX + Math.cos(a) * (TR + 0.004), TY0 + TH * 0.78 + 0.006, Math.sin(a) * (TR + 0.004)); }
  // oil sump level (amber) in the bottom
  const oil = own(K, "separator", new THREE.Mesh(cyl(TR - 0.004, 0.05, 36), P(0xd9a441, { transparent: true, opacity: 0.55, roughness: 0.2 })), spG); oil.position.set(TX, TY0 + 0.005, 0);
  // coalescing filter cartridge (pleated) hanging from the top plate
  const coal = own(K, "separator", new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.1, 48, 1, true), coalMat), spG); coal.position.set(TX, TY0 + TH * 0.78 - 0.056, 0);
  for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU; const pl = own(K, "separator", new THREE.Mesh(box(0.0015, 0.096, 0.007), coalMat), spG); pl.position.set(TX + Math.cos(a) * 0.041, TY0 + TH * 0.78 - 0.056, Math.sin(a) * 0.041); pl.rotation.y = -a; }
  const coalBot = own(K, "separator", new THREE.Mesh(cyl(0.044, 0.005, 36), steelDk), spG); coalBot.position.set(TX, TY0 + TH * 0.78 - 0.108, 0);
  const coalTop = own(K, "separator", new THREE.Mesh(cyl(0.046, 0.005, 36), steelDk), spG); coalTop.position.set(TX, TY0 + TH * 0.78 - 0.004, 0);
  // scavenge (oil return) tube from the bottom of the cartridge down into the sump and out to the airend
  const scav = own(K, "separator", new THREE.Mesh(tube([[TX, TY0 + TH * 0.78 - 0.1, 0], [TX, TY0 + 0.03, 0], [TX + 0.03, TY0 + 0.02, 0], [TX + TR + 0.004, TY0 + 0.035, 0]], 0.0028), copper), spG);
  const scavOut = own(K, "separator", new THREE.Mesh(tube([[TX + TR, TY0 + 0.035, 0], [TX + TR + 0.03, TY0 + 0.035, -0.02], [TX + TR + 0.03, BASE + 0.05, -0.1], [X1 - 0.03, AY - 0.03, -0.07], [X1 - 0.05, AY - 0.02, -0.05]], 0.0035), copper), spG);
  // oil sight glass & filler plug on the tank side
  const sg = own(K, "separator", new THREE.Mesh(cyl(0.009, 0.004, 20), P(0xfde68a, { transparent: true, opacity: 0.7 })), spG); sg.rotation.z = Math.PI / 2; sg.position.set(TX - TR - 0.001, TY0 + 0.03, 0.03);
  // tangential inlet from airend discharge into the tank
  const dischPipe = own(K, "separator", new THREE.Mesh(tube([[X1 - 0.02, YF - HR - 0.02, 0], [X1 - 0.02, BASE + 0.012, 0.0], [X1 + 0.03, BASE + 0.005, -0.05], [TX - 0.02, BASE + 0.02, -TR - 0.0], [TX + 0.03, TY0 + 0.08, -TR + 0.004]], 0.011), steelDk), spG);
  // safety valve on top
  const sv = own(K, "separator", new THREE.Mesh(cyl(0.008, 0.03, 12), brass), spG); sv.position.set(TX - 0.035, TY0 + TH + 0.045, -0.01);

  // ── minimum pressure valve + aftercooler with fan, gauge & piping ──
  const acG = K.group("aftercooler"); rootG.add(acG);
  const mpv = own(K, "aftercooler", new THREE.Mesh(cyl(0.017, 0.04, 20), brass), acG); mpv.position.set(TX + 0.0, TY0 + TH + 0.055, 0);
  const mpvCap = own(K, "aftercooler", new THREE.Mesh(cyl(0.02, 0.01, 6), brass), acG); mpvCap.position.set(TX, TY0 + TH + 0.08, 0);
  const ACX = 0.37;
  const pipeToAC = own(K, "aftercooler", new THREE.Mesh(tube([[TX + 0.017, TY0 + TH + 0.055, 0], [ACX, TY0 + TH + 0.055, 0], [ACX, TY0 + TH + 0.02, 0]], 0.009), steelDk), acG);
  // aftercooler: finned tube bank in a frame, vertical
  const acTop = TY0 + TH + 0.01, acBot = BASE + 0.05;
  [-1, 1].forEach((s) => { const fr = own(K, "aftercooler", new THREE.Mesh(box(0.012, acTop - acBot + 0.02, 0.07), skidMat), acG); fr.position.set(ACX + s * 0.05, (acTop + acBot) / 2, -0.0); });
  const hdrT = own(K, "aftercooler", new THREE.Mesh(box(0.1, 0.016, 0.05), steelDk), acG); hdrT.position.set(ACX, acTop, 0);
  const hdrB = own(K, "aftercooler", new THREE.Mesh(box(0.1, 0.016, 0.05), steelDk), acG); hdrB.position.set(ACX, acBot, 0);
  for (let i = 0; i < 7; i++) { const t = own(K, "aftercooler", new THREE.Mesh(cyl(0.0035, acTop - acBot, 8), copper), acG); t.position.set(ACX - 0.036 + i * 0.012, (acTop + acBot) / 2, 0.012); }
  const nFins = 26;
  for (let i = 0; i < nFins; i++) { const f = own(K, "aftercooler", new THREE.Mesh(box(0.088, 0.0012, 0.05), finMat), acG); f.position.set(ACX, acBot + 0.012 + i * ((acTop - acBot - 0.024) / (nFins - 1)), 0); }
  // cooling fan behind the core (axial fan with guard)
  const fanSpin = new THREE.Group(); fanSpin.position.set(ACX, (acTop + acBot) / 2, -0.05); acG.add(fanSpin);
  const fanHub = own(K, "aftercooler", new THREE.Mesh(cyl(0.012, 0.012, 16), black), fanSpin); fanHub.rotation.x = Math.PI / 2;
  for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; const bl = own(K, "aftercooler", new THREE.Mesh(box(0.05, 0.018, 0.002), P(0x475569, { roughness: 0.5 })), fanSpin); bl.position.set(Math.cos(a) * 0.034, Math.sin(a) * 0.034, 0); bl.rotation.z = a; bl.rotation.x = 0.5; }
  const fanGuard = own(K, "aftercooler", new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.002, 6, 40), steelDk), acG); fanGuard.position.set(ACX, (acTop + acBot) / 2, -0.06);
  for (let i = 1; i < 3; i++) { const rg = own(K, "aftercooler", new THREE.Mesh(new THREE.TorusGeometry(0.064 * i / 3, 0.0012, 6, 32), steelDk), acG); rg.position.set(ACX, (acTop + acBot) / 2, -0.06); }
  const fanMotor = own(K, "aftercooler", new THREE.Mesh(cyl(0.02, 0.04, 20), black), acG); fanMotor.rotation.x = Math.PI / 2; fanMotor.position.set(ACX, (acTop + acBot) / 2, -0.085);
  // outlet pipe + pressure gauge
  const outPipe = own(K, "aftercooler", new THREE.Mesh(tube([[ACX, acBot - 0.008, 0], [ACX, BASE + 0.02, 0], [ACX + 0.07, BASE + 0.02, 0]], 0.008), steelDk), acG);
  const outValve = own(K, "aftercooler", new THREE.Mesh(cyl(0.012, 0.02, 16), brass), acG); outValve.rotation.z = Math.PI / 2; outValve.position.set(ACX + 0.045, BASE + 0.02, 0);
  const gauge = new THREE.Group(); gauge.position.set(TX + 0.045, TY0 + TH + 0.075, 0.02); acG.add(gauge);
  const gBody = own(K, "aftercooler", new THREE.Mesh(cyl(0.018, 0.01, 28), steelDk), gauge); gBody.rotation.x = Math.PI / 2;
  const gFace = own(K, "aftercooler", new THREE.Mesh(cyl(0.015, 0.002, 28), gaugeFace), gauge); gFace.rotation.x = Math.PI / 2; gFace.position.z = 0.0055;
  const needle = own(K, "aftercooler", new THREE.Mesh(box(0.002, 0.013, 0.001), redPaint), gauge); needle.position.set(0.003, 0.004, 0.007); needle.rotation.z = -0.7;
  const gStem = own(K, "aftercooler", new THREE.Mesh(cyl(0.003, 0.02, 8), brass), gauge); gStem.position.y = -0.025;

  // flows
  K.flow({ pts: [[IX, YM + HR + 0.2, 0.0], [IX, YM + HR + 0.12, 0], [IX, YM + HR + 0.04, 0], [IX, YM + 0.03, 0.0], [X0 + 0.03, YM + 0.01, 0.01]], c0: 0x7dd3fc, c1: 0xbae6fd, n: 18, speed: 0.35, size: 0.014, active: (mt) => (screwState(mt % SCREW_T).ph >= 1 ? 1 : 0.25) });
  K.flow({ pts: [[X1 - 0.02, YF - HR - 0.02, 0.01], [X1 - 0.02, BASE + 0.012, 0.01], [X1 + 0.03, BASE + 0.005, -0.04], [TX - 0.02, BASE + 0.02, -TR + 0.01], [TX + 0.03, TY0 + 0.08, -TR + 0.02], [TX + 0.02, TY0 + 0.13, -0.03]], c0: 0xfbbf24, c1: 0xfde68a, n: 20, speed: 0.4, size: 0.012, active: (mt) => (screwState(mt % SCREW_T).ph >= 3 ? 1 : 0) });
  K.flow({ pts: [[TX, TY0 + TH * 0.78 - 0.05, 0.0], [TX, TY0 + TH + 0.02, 0], [TX, TY0 + TH + 0.055, 0], [ACX, TY0 + TH + 0.055, 0], [ACX, acTop - 0.02, 0.01], [ACX, acBot + 0.01, 0.01], [ACX, BASE + 0.02, 0.01], [ACX + 0.07, BASE + 0.02, 0.01]], c0: 0x34d399, c1: 0xa7f3d0, n: 22, speed: 0.4, size: 0.012, active: (mt) => (screwState(mt % SCREW_T).ph >= 4 ? 1 : 0) });

  const lb = [
    mkLabel30(K.root, "MOTOR DRIVES THE MALE ROTOR", "#f97316", -0.02, 0.27, 0.06, 0.19),
    mkLabel30(K.root, "AIR ENTERS · UNLOADER OPENS", "#38bdf8", -0.02, 0.27, 0.06, 0.19),
    mkLabel30(K.root, "LOBES & FLUTES MESH · AIR TRAPPED", "#fbbf24", -0.02, 0.27, 0.06, 0.19),
    mkLabel30(K.root, "AIR SQUEEZED ALONG THE HELIX", "#f43f5e", -0.02, 0.27, 0.06, 0.19),
    mkLabel30(K.root, "OIL SEPARATED · COALESCER", "#a855f7", -0.02, 0.27, 0.06, 0.19),
    mkLabel30(K.root, "CLEAN AIR · AFTERCOOLER", "#22c55e", -0.02, 0.27, 0.06, 0.19),
  ];
  const hud = makeScrewHud();
  const CAMS = [
    [[-0.1, -0.05, 0.0], 0.62, [0.35, 0.3, 0.89]],
    [[-0.08, 0.0, 0.0], 0.5, [0.2, 0.35, 0.92]],
    [[-0.1, -0.02, 0.0], 0.4, [0.1, 0.2, 0.97]],
    [[-0.06, -0.02, 0.0], 0.42, [0.25, 0.2, 0.95]],
    [[0.16, 0.0, 0.0], 0.46, [0.2, 0.2, 0.96]],
    [[0.12, -0.02, 0.0], 0.62, [0.4, 0.25, 0.88]],
  ];
  return {
    K, closeup: "rotors", closeDir: [0.2, 0.3, 2.2], steps: SCREW_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      skid: [0, -0.06, 0], drive: [-0.12, 0, 0], airend: [0, 0, -0.08], rotors: [0, 0.02, 0.12],       bearings: [0.08, 0.04, 0.04], intake: [0, 0.12, 0], separator: [0.1, 0.02, 0], aftercooler: [0.14, 0, 0],
    },
    animate(t) {
      const p = ((t % SCREW_T) + SCREW_T) % SCREW_T, S = screwState(p), ph = S.ph;
      maleSpin.rotation.x = S.theta + Math.PI / 2 - MALE_TIP;
      femaleSpin.rotation.x = -S.theta * ZM / ZF + FEM_FLUTE;
      cplSpin.rotation.x = S.theta;
      butterfly.rotation.x = lerp(Math.PI / 2 * 0.9, 0, S.unload);
      fanSpin.rotation.z = S.theta * 0.8;
      setEm(maleMat, [0.3, 0.2, 0.0], ph === 2 || ph === 3 ? 0.3 : 0);
      fadeLb30(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #114 軸向柱塞液壓泵與換向閥 Axial Piston Hydraulic Pump & Directional Control Valve
// cast-iron pump housing in half-section, splined drive shaft on tapered roller bearings, rotating cylinder barrel with
// 7 axial pistons and bronze ball-joint slippers held by a retainer plate against the tilting swashplate, servo tilt
// piston and bias spring, bronze valve (port) plate with kidney ports, manifold-mounted 4/3 solenoid valve with cutaway
// spool and P/T/A/B lines to a double-acting hydraulic cylinder.
// ═══════════════════════════════════════════════════════════════════════════════
export function buildAxialPistonPump() {
  const K = new Kit();
  const rootG = new THREE.Group(); K.root.add(rootG);
  const cast = P(0x3b4a5a, { metalness: 0.5, roughness: 0.55 });
  const castLt = P(0x4d5f72, { metalness: 0.5, roughness: 0.5 });
  const castCut = P(0x3b4a5a, { metalness: 0.5, roughness: 0.55, side: THREE.DoubleSide });
  const barrelMat = P(0xb08d57, { metalness: 0.6, roughness: 0.32, transparent: true, opacity: 0.2, depthWrite: false });
  const pistonMat = P(0xe2e8f0, { metalness: 1, roughness: 0.12 });
  const slipperMat = P(0xc9973f, { metalness: 1, roughness: 0.3 });
  const swashMat = P(0x94a3b8, { metalness: 1, roughness: 0.25 });
  const valvePlateMat = P(0xd4a24a, { metalness: 1, roughness: 0.3 });
  const steel = P(0xc9ced6, { metalness: 1, roughness: 0.24 });
  const steelDk = P(0x6b7280, { metalness: 1, roughness: 0.35 });
  const chrome = P(0xf8fafc, { metalness: 1, roughness: 0.05 });
  const black = P(0x111827, { roughness: 0.55 });
  const coilMat = P(0x1f2937, { metalness: 0.3, roughness: 0.5 });
  const valveBody = P(0x64748b, { metalness: 0.7, roughness: 0.4 });
  const baseMat = P(0x374151, { metalness: 0.5, roughness: 0.55 });
  const brass = K.mat("servo", "brass");
  const hoseP = P(0xb45309, { roughness: 0.6 });

  const FLOOR = -0.26;
  const AY = FLOOR + 0.15; // shaft axis height
  const NP = 7, RP = 0.046; // pistons, pitch radius

  // base plate
  const hsG = K.group("housing"); rootG.add(hsG);
  const base = own(K, "housing", new THREE.Mesh(box(0.86, 0.016, 0.34), baseMat), hsG); base.position.set(0.02, FLOOR + 0.008, 0);
  [[-0.38, -0.14], [0.42, -0.14], [-0.38, 0.14], [0.42, 0.14]].forEach(([x, z]) => { const b = hexBolt(K, "housing", hsG, steelDk, 0.006, 0.005); b.position.set(x, FLOOR + 0.016, z); });

  // pump housing: cylinder along X, front half (+Z) cut away
  const HX0 = -0.17, HX1 = 0.1, HR = 0.088;
  const shellH = own(K, "housing", new THREE.Mesh(new THREE.CylinderGeometry(HR, HR, HX1 - HX0, 56, 1, true, Math.PI, Math.PI), castCut), hsG); shellH.rotation.z = Math.PI / 2; shellH.position.set((HX0 + HX1) / 2, AY, 0);
  // lower front lip so the section looks like a real half-section (keep a small front lower portion)
  const lip = own(K, "housing", new THREE.Mesh(new THREE.CylinderGeometry(HR, HR, HX1 - HX0, 56, 1, true, Math.PI * 1.0, Math.PI * 0.0 + 0.0), castCut), hsG);
  lip.visible = false;
  // section faces (wall thickness) along the cut plane z=0
  [1, -1].forEach((s) => { const cf = own(K, "housing", new THREE.Mesh(box(HX1 - HX0, 0.012, 0.003), steelDk), hsG); cf.position.set((HX0 + HX1) / 2, AY + s * (HR - 0.006), 0); });
  // mounting flange at drive end (left) with bolt circle
  const mFl = own(K, "housing", new THREE.Mesh(box(0.016, 0.21, 0.21), castLt), hsG); mFl.position.set(HX0 - 0.008, AY, 0);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sy, sz]) => { const b = hexBolt(K, "housing", hsG, steelDk, 0.007, 0.006); b.rotation.z = Math.PI / 2; b.position.set(HX0 - 0.016, AY + sy * 0.085, sz * 0.085); });
  const pilot = own(K, "housing", new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.01, 40), castLt), hsG); pilot.rotation.z = Math.PI / 2; pilot.position.set(HX0 - 0.021, AY, 0);
  // rear cover (port end) with suction & pressure ports
  const rear = own(K, "housing", new THREE.Mesh(cyl(HR + 0.004, 0.03, 56), castLt), hsG); rear.rotation.z = Math.PI / 2; rear.position.set(HX1 + 0.015, AY, 0);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; const b = hexBolt(K, "housing", hsG, steelDk, 0.0045, 0.004); b.rotation.z = -Math.PI / 2; b.position.set(HX1 + 0.03, AY + Math.cos(a) * (HR - 0.012), Math.sin(a) * (HR - 0.012)); }
  // feet
  [-1, 1].forEach((s) => { const ft = own(K, "housing", new THREE.Mesh(box(0.2, AY - HR + 0.01 - FLOOR - 0.016, 0.035), cast), hsG); ft.position.set(-0.035, (FLOOR + 0.016 + AY - HR + 0.01) / 2, s * 0.05); });
  // case drain plug on top
  const drain = hexBolt(K, "housing", hsG, brass, 0.007, 0.006); drain.position.set(-0.03, AY + HR, 0);
  // suction & pressure port flanges on the rear cover (top / bottom)
  const sucPort = pipeFlange(K, "housing", hsG, steelDk, steel, 0.026, 0.012, 0.0035, 4); sucPort.rotation.z = -Math.PI / 2; sucPort.position.set(HX1 + 0.04, AY - 0.045, -0.03);
  const prPort = pipeFlange(K, "housing", hsG, steelDk, steel, 0.022, 0.012, 0.0035, 4); prPort.rotation.z = -Math.PI / 2; prPort.position.set(HX1 + 0.04, AY + 0.045, -0.03);

  // ── drive shaft with splines, tapered roller bearings ──
  const shG = K.group("shaft"); rootG.add(shG);
  const shaftSpin = new THREE.Group(); shaftSpin.position.set(0, AY, 0); shG.add(shaftSpin);
  const shaft = own(K, "shaft", new THREE.Mesh(cyl(0.014, 0.36, 28), steel), shaftSpin); shaft.rotation.z = Math.PI / 2; shaft.position.x = -0.1;
  const shaftEnd = own(K, "shaft", new THREE.Mesh(cyl(0.012, 0.05, 24, 0.013), steel), shaftSpin); shaftEnd.rotation.z = Math.PI / 2; shaftEnd.position.x = -0.3;
  const key = own(K, "shaft", new THREE.Mesh(box(0.035, 0.004, 0.005), steelDk), shaftSpin); key.position.set(-0.3, 0.013, 0);
  // splines where the barrel sits
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; const sp = own(K, "shaft", new THREE.Mesh(box(0.1, 0.004, 0.003), steelDk), shaftSpin); sp.position.set(-0.035, Math.cos(a) * 0.015, Math.sin(a) * 0.015); sp.rotation.x = a; }
  // drive coupling half at the input
  const cpl = own(K, "shaft", new THREE.Mesh(cyl(0.026, 0.03, 28), steelDk), shaftSpin); cpl.rotation.z = Math.PI / 2; cpl.position.x = -0.335;
  // tapered roller bearings
  const tb1 = bearing(K, "shaft", shG, 0.014, 0.03, 0.016, "taper", steelDk, chrome); tb1.rotation.z = Math.PI / 2; tb1.position.set(HX0 + 0.02, AY, 0);
  const tb2 = bearing(K, "shaft", shG, 0.012, 0.024, 0.014, "taper", steelDk, chrome); tb2.rotation.z = Math.PI / 2; tb2.position.set(HX1 - 0.004, AY, 0);
  const shaftSeal = own(K, "shaft", new THREE.Mesh(new THREE.TorusGeometry(0.017, 0.004, 8, 28), P(0x7f1d1d, { roughness: 0.6 })), shG); shaftSeal.rotation.y = Math.PI / 2; shaftSeal.position.set(HX0 + 0.004, AY, 0);

  // ── cylinder barrel with 7 bores ──
  const brG = K.group("barrel"); rootG.add(brG);
  const barrelSpin = new THREE.Group(); barrelSpin.position.set(0, AY, 0); brG.add(barrelSpin);
  const BX0 = -0.005, BL = 0.085; // barrel from x=-0.005 to 0.08
  const barrelShape = (() => { const s = new THREE.Shape(); s.absarc(0, 0, 0.068, 0, TAU, false); const h = new THREE.Path(); h.absarc(0, 0, 0.017, 0, TAU, true); s.holes.push(h);
    for (let i = 0; i < NP; i++) { const a = (i / NP) * TAU; const hh = new THREE.Path(); hh.absarc(Math.cos(a) * RP, Math.sin(a) * RP, 0.0105, 0, TAU, true); s.holes.push(hh); } return s; })();
  const barrel = own(K, "barrel", new THREE.Mesh(extrude(barrelShape, BL, 0.001, 40), barrelMat), barrelSpin); barrel.rotation.y = Math.PI / 2; barrel.position.x = BX0;
  // bronze bushing on the spline
  const bush = own(K, "barrel", new THREE.Mesh(cyl(0.017, BL, 24, 0.017, true), slipperMat), barrelSpin); bush.rotation.z = Math.PI / 2; bush.position.x = BX0 + BL / 2;

  // ── pistons + slippers ──
  const psG = K.group("pistons"); rootG.add(psG);
  const pistons = [];
  for (let i = 0; i < NP; i++) {
    const a = (i / NP) * TAU;
    const pg = new THREE.Group(); pg.position.set(0, AY + Math.cos(a) * RP, Math.sin(a) * RP); psG.add(pg);
    pg.userData.a = a;
    const pst = own(K, "pistons", new THREE.Mesh(cyl(0.0098, 0.07, 20), pistonMat), pg); pst.rotation.z = Math.PI / 2; pst.position.x = -0.0;
    // spherical ball end
    const ball = own(K, "pistons", new THREE.Mesh(new THREE.SphereGeometry(0.0095, 16, 12), pistonMat), pg); ball.position.x = -0.035;
    // slipper: bronze pad with socket, swivels on the ball
    const slip = new THREE.Group(); slip.position.x = -0.035; pg.add(slip);
    const pad = own(K, "pistons", new THREE.Mesh(cyl(0.016, 0.005, 24), slipperMat), slip); pad.rotation.z = Math.PI / 2; pad.position.x = -0.011;
    const neck = own(K, "pistons", new THREE.Mesh(cyl(0.011, 0.009, 20, 0.008), slipperMat), slip); neck.rotation.z = Math.PI / 2; neck.position.x = -0.004;
    pistons.push({ pg, pst, slip, a });
  }

  // ── swashplate (tilting) + cradle + retainer plate ──
  const swG = K.group("swashplate"); rootG.add(swG);
  const SWX = -0.098; // swashplate pivot x
  const tilt = new THREE.Group(); tilt.position.set(SWX, AY, 0); swG.add(tilt);
  const swash = own(K, "swashplate", new THREE.Mesh(cyl(0.07, 0.012, 48), swashMat), tilt); swash.rotation.z = Math.PI / 2; swash.position.x = -0.006;
  const swFace = own(K, "swashplate", new THREE.Mesh(new THREE.RingGeometry(0.028, 0.066, 48), chrome), tilt); swFace.rotation.y = Math.PI / 2; swFace.position.x = 0.0005;
  const swHole = own(K, "swashplate", new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.014, 32, 1, true), steelDk), tilt); swHole.rotation.z = Math.PI / 2; swHole.position.x = -0.006;
  // trunnion pins on the swashplate (tilt axis = Z)
  [1, -1].forEach((s) => { const tr = own(K, "swashplate", new THREE.Mesh(cyl(0.009, 0.03, 16), steel), tilt); tr.rotation.x = Math.PI / 2; tr.position.set(-0.006, 0, s * 0.078); });
  // cradle saddles fixed to the housing, supporting trunnions
  [1, -1].forEach((s) => { if (s > 0) return; const cr = own(K, "swashplate", new THREE.Mesh(rbox(0.03, 0.03, 0.016, 0.004), castLt), swG); cr.position.set(SWX - 0.006, AY, s * 0.08); });
  const cradleBack = own(K, "swashplate", new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.012, 40, 1, true, Math.PI, Math.PI), castCut), swG); cradleBack.rotation.z = Math.PI / 2; cradleBack.position.set(SWX - 0.02, AY, 0);
  // retainer plate: holds slippers against the swashplate; follows tilt, rotates with barrel
  const retSpin = new THREE.Group(); tilt.add(retSpin);
  const retShape = (() => { const s = new THREE.Shape(); s.absarc(0, 0, 0.066, 0, TAU, false); const h = new THREE.Path(); h.absarc(0, 0, 0.03, 0, TAU, true); s.holes.push(h);
    for (let i = 0; i < NP; i++) { const a = (i / NP) * TAU; const hh = new THREE.Path(); hh.absarc(Math.cos(a) * RP, Math.sin(a) * RP, 0.0105, 0, TAU, true); s.holes.push(hh); } return s; })();
  const retainer = own(K, "swashplate", new THREE.Mesh(extrude(retShape, 0.003, 0.0005, 40), steelDk), retSpin); retainer.rotation.y = Math.PI / 2; retainer.position.x = 0.004;
  // spherical guide bushing in the middle of the retainer
  const sphGuide = own(K, "swashplate", new THREE.Mesh(new THREE.SphereGeometry(0.026, 24, 16), steel), barrelSpin); sphGuide.position.x = BX0 - 0.012; sphGuide.scale.x = 0.7;

  // ── servo tilt piston + bias spring ──
  const svG = K.group("servo"); rootG.add(svG);
  // control piston in a cylinder on top, pushing the swashplate lever; bias spring cylinder below
  const servoCyl = own(K, "servo", new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.07, 28, 1, true, Math.PI, Math.PI), P(0x4d5f72, { metalness: 0.5, roughness: 0.5, side: THREE.DoubleSide })), svG); servoCyl.position.set(SWX - 0.0, AY + HR + 0.03, 0);
  const servoCap = own(K, "servo", new THREE.Mesh(cyl(0.024, 0.01, 28), castLt), svG); servoCap.position.set(SWX, AY + HR + 0.068, 0);
  const servoPiston = own(K, "servo", new THREE.Mesh(cyl(0.018, 0.018, 24), chrome), svG); servoPiston.position.set(SWX, AY + HR + 0.04, 0);
  const servoRod = own(K, "servo", new THREE.Mesh(cyl(0.005, 1, 10), steel), svG);
  servoRod.scale.y = 0.05;
  const lever = own(K, "swashplate", new THREE.Mesh(box(0.012, 0.05, 0.012), swashMat), tilt); lever.position.set(-0.006, 0.085, 0);
  const biasCyl = own(K, "servo", new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.06, 28, 1, true, 0, Math.PI), P(0x4d5f72, { metalness: 0.5, roughness: 0.5, side: THREE.DoubleSide })), svG); biasCyl.position.set(SWX, AY - HR - 0.025, 0);
  const biasSpring = own(K, "servo", new THREE.Mesh(helix(0.011, 0.045, 6, 0.0022), steel), svG); biasSpring.position.set(SWX, AY - HR - 0.05, 0);
  const biasLever = own(K, "swashplate", new THREE.Mesh(box(0.012, 0.045, 0.012), swashMat), tilt); biasLever.position.set(-0.006, -0.082, 0);
  // proportional control valve on the servo
  const pcv = own(K, "servo", new THREE.Mesh(box(0.03, 0.025, 0.03), coilMat), svG); pcv.position.set(SWX - 0.04, AY + HR + 0.05, -0.01);

  // ── valve plate with kidney ports ──
  const vpOuter = K.group("valveplate"); rootG.add(vpOuter); const vpG = new THREE.Group(); vpOuter.add(vpG); vpG.position.y = AY;
  const VPX = BX0 + BL + 0.004;
  const vpShape = (() => { const s = new THREE.Shape(); s.absarc(0, 0, 0.066, 0, TAU, false); const h = new THREE.Path(); h.absarc(0, 0, 0.018, 0, TAU, true); s.holes.push(h);
    // kidney slots: arcs on left and right halves (suction / discharge)
    [[-1, 0x38bdf8], [1, 0xf97316]].forEach(() => {});
    return s; })();
  const vp = own(K, "valveplate", new THREE.Mesh(extrude(vpShape, 0.008, 0.0005, 40), valvePlateMat), vpG); vp.rotation.y = Math.PI / 2; vp.position.x = VPX;
  // kidney ports as dark recessed arc slots, slightly proud toward the barrel so visible
  const kidney = (a0, a1, col) => { const s = new THREE.Shape(); const ro = RP + 0.009, ri = RP - 0.009; s.absarc(0, 0, ro, a0, a1, false); s.absarc(0, 0, ri, a1, a0, true); s.closePath();
    const m = own(K, "valveplate", new THREE.Mesh(extrude(s, 0.003, 0.0003, 20), P(col, { metalness: 0.2, roughness: 0.5 })), vpG); m.rotation.y = -Math.PI / 2; m.position.x = VPX - 0.001; return m; };
  const kSuc = kidney(Math.PI * 0.58, Math.PI * 1.42, 0x1e3a5f);
  const kDis = kidney(-Math.PI * 0.42, Math.PI * 0.42, 0x7c2d12);
  // locating pin
  const pin = own(K, "valveplate", new THREE.Mesh(cyl(0.003, 0.012, 8), steel), vpG); pin.rotation.z = Math.PI / 2; pin.position.set(VPX + 0.004, AY + 0.058, 0);

  // ── 4/3 solenoid directional valve on a manifold, lines to a cylinder ──
  const dvG = K.group("dirvalve"); rootG.add(dvG);
  const VX = 0.2, VY = AY + 0.1;
  const manifold = own(K, "dirvalve", new THREE.Mesh(rbox(0.2, 0.035, 0.08, 0.004), steelDk), dvG); manifold.position.set(VX + 0.04, VY - 0.04, -0.02);
  const vbody = own(K, "dirvalve", new THREE.Mesh(rbox(0.12, 0.045, 0.05, 0.004), valveBody), dvG); vbody.position.set(VX + 0.04, VY, -0.02);
  // cutaway window on the front of the valve body showing the spool: front plate removed -> dark cavity
  const cavity = own(K, "dirvalve", new THREE.Mesh(box(0.1, 0.022, 0.004), black), dvG); cavity.position.set(VX + 0.04, VY, 0.004);
  const spool = new THREE.Group(); spool.position.set(VX + 0.04, VY, 0.006); dvG.add(spool);
  const spoolRod = own(K, "dirvalve", new THREE.Mesh(cyl(0.004, 0.096, 10), steel), spool); spoolRod.rotation.z = Math.PI / 2;
  [-0.03, 0, 0.03].forEach((x) => { const land = own(K, "dirvalve", new THREE.Mesh(cyl(0.0095, 0.014, 18), chrome), spool); land.rotation.z = Math.PI / 2; land.position.x = x; });
  // solenoids left & right with coils and manual override pins
  [-1, 1].forEach((s) => {
    const sol = own(K, "dirvalve", new THREE.Mesh(rbox(0.045, 0.042, 0.046, 0.004), coilMat), dvG); sol.position.set(VX + 0.04 + s * 0.083, VY, -0.02);
    const tubeS = own(K, "dirvalve", new THREE.Mesh(cyl(0.012, 0.04, 18), steelDk), dvG); tubeS.rotation.z = Math.PI / 2; tubeS.position.set(VX + 0.04 + s * 0.083, VY, -0.02);
    const ovr = own(K, "dirvalve", new THREE.Mesh(cyl(0.005, 0.008, 10), redPaintMat()), dvG); ovr.rotation.z = Math.PI / 2; ovr.position.set(VX + 0.04 + s * 0.108, VY, -0.02);
    const plug = own(K, "dirvalve", new THREE.Mesh(box(0.012, 0.014, 0.012), black), dvG); plug.position.set(VX + 0.04 + s * 0.083, VY + 0.028, -0.02);
  });
  function redPaintMat() { return P(0xb91c1c, { roughness: 0.5 }); }
  // hydraulic cylinder actuator on the right
  const CX = 0.36, CY = FLOOR + 0.07;
  const cylBody = own(K, "dirvalve", new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.13, 32, 1, true, Math.PI, Math.PI), P(0x475569, { metalness: 0.6, roughness: 0.4, side: THREE.DoubleSide })), dvG); cylBody.rotation.z = Math.PI / 2; cylBody.position.set(CX, CY, 0);
  [-0.065, 0.065].forEach((x) => { const cap = own(K, "dirvalve", new THREE.Mesh(cyl(0.03, 0.012, 32), steelDk), dvG); cap.rotation.z = Math.PI / 2; cap.position.set(CX + x, CY, 0);
    for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + Math.PI / 4; const tb = own(K, "dirvalve", new THREE.Mesh(cyl(0.0022, 0.14, 6), steel), dvG); tb.rotation.z = Math.PI / 2; tb.position.set(CX, CY + Math.cos(a) * 0.029, Math.sin(a) * 0.029); } });
  const cPiston = own(K, "dirvalve", new THREE.Mesh(cyl(0.024, 0.014, 28), slipperMat), dvG); cPiston.rotation.z = Math.PI / 2;
  const cRod = own(K, "dirvalve", new THREE.Mesh(cyl(0.008, 0.1, 14), chrome), dvG); cRod.rotation.z = Math.PI / 2;
  const clevis = own(K, "dirvalve", new THREE.Mesh(box(0.02, 0.018, 0.018), steelDk), dvG);
  // lines: pump pressure port -> valve P; valve A/B -> cylinder; T -> tank
  const lineMat = steelDk;
  const lineP = own(K, "dirvalve", new THREE.Mesh(tube([[HX1 + 0.05, AY + 0.045, -0.03], [HX1 + 0.08, AY + 0.045, -0.05], [VX - 0.0, AY + 0.02, -0.06], [VX + 0.02, VY - 0.055, -0.04]], 0.005), hoseP), dvG);
  const lineA = own(K, "dirvalve", new THREE.Mesh(tube([[VX + 0.06, VY - 0.055, -0.02], [VX + 0.08, VY - 0.1, 0.0], [CX - 0.05, CY + 0.03, 0.0], [CX - 0.05, CY + 0.026, 0]], 0.0045), lineMat), dvG);
  const lineB = own(K, "dirvalve", new THREE.Mesh(tube([[VX + 0.09, VY - 0.055, -0.02], [VX + 0.12, VY - 0.12, -0.04], [CX + 0.05, CY - 0.05, -0.04], [CX + 0.05, CY - 0.026, 0]], 0.0045), lineMat), dvG);
  const tank = own(K, "dirvalve", new THREE.Mesh(rbox(0.1, 0.05, 0.08, 0.004), P(0x1e40af, { metalness: 0.3, roughness: 0.5 }), ), dvG); tank.position.set(VX + 0.0, FLOOR + 0.041, -0.1);
  const lineT = own(K, "dirvalve", new THREE.Mesh(tube([[VX + 0.03, VY - 0.055, -0.05], [VX + 0.03, FLOOR + 0.08, -0.1], [VX + 0.0, FLOOR + 0.066, -0.1]], 0.0045), lineMat), dvG);
  const lineS = own(K, "dirvalve", new THREE.Mesh(tube([[HX1 + 0.05, AY - 0.045, -0.03], [HX1 + 0.09, AY - 0.06, -0.08], [VX - 0.03, FLOOR + 0.05, -0.1]], 0.006), lineMat), dvG);

  // flows: suction into pump, pressure to valve, A/B to cylinder depending on spool
  K.flow({ pts: [[VX - 0.03, FLOOR + 0.05, -0.09], [HX1 + 0.09, AY - 0.06, -0.07], [HX1 + 0.05, AY - 0.045, -0.02], [VPX + 0.01, AY - 0.03, -0.02]], c0: 0x38bdf8, c1: 0x7dd3fc, n: 14, speed: 0.35, size: 0.012 });
  K.flow({ pts: [[VPX + 0.01, AY + 0.03, -0.02], [HX1 + 0.05, AY + 0.045, -0.02], [HX1 + 0.08, AY + 0.045, -0.04], [VX - 0.0, AY + 0.02, -0.05], [VX + 0.02, VY - 0.05, -0.03]], c0: 0xfb923c, c1: 0xfdba74, n: 14, speed: 0.35, size: 0.012 });

  const lb = [
    mkLabel30(K.root, "DRIVE SHAFT TURNS THE BARREL", "#f97316", -0.02, 0.21, 0.06, 0.19),
    mkLabel30(K.root, "SLIPPERS FOLLOW THE SWASHPLATE", "#fbbf24", -0.02, 0.21, 0.06, 0.19),
    mkLabel30(K.root, "PISTONS DRAW OIL IN · SUCTION", "#38bdf8", -0.02, 0.21, 0.06, 0.19),
    mkLabel30(K.root, "PISTONS PUSH OIL OUT · PRESSURE", "#f43f5e", -0.02, 0.21, 0.06, 0.19),
    mkLabel30(K.root, "SERVO TILTS SWASHPLATE · FLOW", "#a855f7", -0.02, 0.21, 0.06, 0.19),
    mkLabel30(K.root, "4/3 VALVE REVERSES THE CYLINDER", "#22c55e", -0.02, 0.21, 0.06, 0.19),
  ];
  const hud = makePistonPumpHud();
  const CAMS = [
    [[-0.04, -0.02, 0.0], 0.5, [0.3, 0.3, 0.9]],
    [[-0.06, -0.02, 0.0], 0.36, [0.15, 0.2, 0.97]],
    [[-0.02, -0.02, 0.0], 0.36, [0.3, 0.15, 0.94]],
    [[0.0, -0.02, 0.0], 0.38, [0.45, 0.2, 0.87]],
    [[-0.06, 0.0, 0.0], 0.4, [0.1, 0.3, 0.95]],
    [[0.16, -0.02, 0.0], 0.56, [0.3, 0.3, 0.9]],
  ];
  return {
    K, closeup: "pistons", closeDir: [0.3, 0.3, 2.2], steps: PISTONPUMP_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      housing: [0, 0, -0.08], shaft: [-0.12, 0, 0], barrel: [0.02, 0, 0.06], pistons: [-0.02, 0, 0.1], swashplate: [-0.08, 0, 0.04],
      servo: [0, 0.1, 0], valveplate: [0.08, 0, 0.02], dirvalve: [0.12, 0.04, 0],
    },
    animate(t) {
      const p = ((t % PISTONPUMP_T) + PISTONPUMP_T) % PISTONPUMP_T, S = pistonPumpState(p), ph = S.ph;
      shaftSpin.rotation.x = S.theta; barrelSpin.rotation.x = S.theta;
      const beta = S.beta; // swashplate tilt (rad), about Z
      tilt.rotation.z = beta;
      retSpin.rotation.x = S.theta;
      const tanB = Math.tan(beta);
      pistons.forEach((o, i) => {
        const a = o.a + S.theta;
        // slipper contact plane: passes near x = SWX + 0.012, tilted by beta about Z: x = x0 - (y - AY) * tan(beta)
        const y = Math.cos(a) * RP;
        const xc = SWX + 0.016 - y * tanB; // slipper face x
        const ballX = xc + 0.016;
        o.slip.position.x = ballX + 0.035 - 0.0 - 0.0;
        o.slip.rotation.z = beta;
        // piston from ball to inside barrel: position the piston centre
        o.pg.rotation.x = S.theta;
        o.pst.position.x = ballX + 0.035;
      });
      // servo piston follows tilt
      servoPiston.position.y = AY + HR + 0.04 - (beta / 0.3) * 0.012;
      placeRod(servoRod, [SWX, servoPiston.position.y - 0.008, 0], [SWX - 0.006, AY + 0.085 * Math.cos(beta), 0]);
      spool.position.x = VX + 0.04 + S.spool * 0.012;
      const cx = CX + S.cyl * 0.035;
      cPiston.position.set(cx, CY, 0);
      cRod.position.set(cx + 0.05, CY, 0);
      clevis.position.set(cx + 0.105, CY, 0);
      setEm(barrelMat, [0.25, 0.15, 0.0], ph === 0 ? 0.25 : 0);
      fadeLb30(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #115 工業離心水泵 Industrial Centrifugal Water Pump
// cast-iron volute casing with the front cover cut away to expose the expanding spiral volute and cutwater, bolted
// suction & discharge flanges, closed backward-curved impeller with wear rings on a stainless shaft, mechanical seal
// cutaway (seat, rotating face, spring), finned bearing bracket with two deep-groove ball bearings and oil sight glass,
// jaw/spacer coupling and TEFC motor on a shared welded baseplate.
// ═══════════════════════════════════════════════════════════════════════════════
export function buildCentrifugalPump() {
  const K = new Kit();
  const rootG = new THREE.Group(); K.root.add(rootG);
  const cast = P(0x2f5d50, { metalness: 0.45, roughness: 0.55 });
  const castLt = P(0x3d7565, { metalness: 0.45, roughness: 0.5 });
  const castCut = P(0x2f5d50, { metalness: 0.45, roughness: 0.55, side: THREE.DoubleSide });
  const impMat = P(0xc9973f, { metalness: 1, roughness: 0.3 });
  const impDk = P(0xa87c2f, { metalness: 1, roughness: 0.35 });
  const ss = P(0xe2e8f0, { metalness: 1, roughness: 0.14 });
  const steel = P(0xc9ced6, { metalness: 1, roughness: 0.24 });
  const steelDk = P(0x6b7280, { metalness: 1, roughness: 0.35 });
  const chrome = P(0xf8fafc, { metalness: 1, roughness: 0.05 });
  const carbon = P(0x1f2937, { roughness: 0.5 });
  const sic = P(0x4b5563, { metalness: 0.6, roughness: 0.25 });
  const motorBlue = P(0x1e3a8a, { metalness: 0.35, roughness: 0.45, clearcoat: 0.3 });
  const motorDk = P(0x172e6e, { metalness: 0.35, roughness: 0.5 });
  const black = P(0x111827, { roughness: 0.55 });
  const baseMat = P(0x374151, { metalness: 0.5, roughness: 0.55 });
  const gasket = P(0xb91c1c, { roughness: 0.7 });
  const brass = K.mat("bearings", "brass");
  const springMat = K.mat("seal", "steel");

  const FLOOR = -0.28;
  const AY = FLOOR + 0.2; // shaft axis height
  const PX = -0.2; // pump axis x

  // ── baseplate ──
  const bpG = K.group("motor"); rootG.add(bpG);
  const plate = own(K, "motor", new THREE.Mesh(rbox(0.86, 0.018, 0.3, 0.006), baseMat), bpG); plate.position.set(0.02, FLOOR + 0.009, 0);
  const rim = own(K, "motor", new THREE.Mesh(box(0.86, 0.03, 0.008), baseMat), bpG); rim.position.set(0.02, FLOOR + 0.015, 0.146);
  const rim2 = own(K, "motor", new THREE.Mesh(box(0.86, 0.03, 0.008), baseMat), bpG); rim2.position.set(0.02, FLOOR + 0.015, -0.146);
  [[-0.38, -0.12], [0.4, -0.12], [-0.38, 0.12], [0.4, 0.12], [0.0, 0.12], [0.0, -0.12]].forEach(([x, z]) => { const b = hexBolt(K, "motor", bpG, steelDk, 0.006, 0.005); b.position.set(x, FLOOR + 0.018, z); });
  const BASE = FLOOR + 0.018;

  // ── volute casing: spiral, front (+Z) cut away ──
  const voG = K.group("volute"); rootG.add(voG);
  // volute chamber outline in XY around (PX, AY): radius grows from the cutwater around to the discharge throat
  const R0 = 0.088; // chamber radius at tongue
  const GROW = 0.05;
  const TONGUE = Math.PI * 0.5 + 0.35; // tongue angle
  const chamberR = (a) => { let d = (TONGUE - a) % TAU; if (d < 0) d += TAU; return R0 + GROW * (d / TAU); };
  const wall = 0.014;
  function voluteOutline(extra) {
    const pts = [];
    const N = 120;
    for (let i = 0; i <= N; i++) { const a = TONGUE - (i / N) * TAU * 0.985; const r = chamberR(a) + extra; pts.push([PX + Math.cos(a) * r, AY + Math.sin(a) * r]); }
    return pts;
  }
  // casing solid: outer outline + discharge neck, extruded along Z (depth), front portion removed by building back half only
  const outerPts = voluteOutline(wall);
  const neckTop = AY + 0.25;
  const neckL = PX + Math.cos(TONGUE) * (chamberR(TONGUE - TAU * 0.985) + wall) - 0.0;
  // build outer shape: spiral outer, then up to discharge flange
  const xThroatR = PX + R0 + GROW * 0.985 + wall; // outer right at end of spiral
  const outShape = new THREE.Shape();
  outerPts.forEach(([x, y], i) => (i ? outShape.lineTo(x, y) : outShape.moveTo(x, y)));
  // from end of spiral (near tongue, outer side) go up to discharge flange
  const last = outerPts[outerPts.length - 1];
  const neckRight = PX + R0 + GROW + wall + 0.004;
  outShape.lineTo(neckRight, neckTop - 0.02);
  outShape.lineTo(neckRight, neckTop);
  const neckLeft = PX + R0 * Math.cos(TONGUE) - 0.012;
  outShape.lineTo(neckLeft, neckTop);
  outShape.lineTo(neckLeft, AY + Math.sin(TONGUE) * (R0 + wall) + 0.0);
  outShape.closePath();
  const DEPTH = 0.07;
  const casingBack = own(K, "volute", new THREE.Mesh(extrude(outShape, DEPTH / 2, 0.001, 8), cast), voG); casingBack.position.z = -DEPTH / 2;
  // front half of casing: only the outer rim ring remains (front cover removed) — a rim band along the outer outline
  const rimShape = new THREE.Shape();
  outerPts.forEach(([x, y], i) => (i ? rimShape.lineTo(x, y) : rimShape.moveTo(x, y)));
  rimShape.lineTo(neckRight, neckTop - 0.02); rimShape.lineTo(neckRight, neckTop); rimShape.lineTo(neckLeft, neckTop); rimShape.lineTo(neckLeft, AY + Math.sin(TONGUE) * (R0 + wall));
  rimShape.closePath();
  const rimHole = new THREE.Path();
  const innerPts = voluteOutline(0.0);
  innerPts.forEach(([x, y], i) => (i ? rimHole.lineTo(x, y) : rimHole.moveTo(x, y)));
  rimHole.lineTo(neckRight - wall, neckTop); rimHole.lineTo(neckLeft + wall, neckTop); rimHole.closePath();
  rimShape.holes.push(rimHole);
  const casingRim = own(K, "volute", new THREE.Mesh(extrude(rimShape, DEPTH / 2, 0.001, 8), castLt), voG); casingRim.position.z = 0;
  // cutwater / tongue wedge
  const tongue = own(K, "volute", new THREE.Mesh(cyl(0.006, DEPTH / 2, 12), castLt), voG); tongue.rotation.x = Math.PI / 2; tongue.position.set(PX + Math.cos(TONGUE) * R0, AY + Math.sin(TONGUE) * R0, -DEPTH / 4);
  // casing feet
  [-1, 1].forEach((s) => { const ft = own(K, "volute", new THREE.Mesh(box(0.03, AY - R0 - wall - BASE + 0.03, 0.05), cast), voG); ft.position.set(PX + s * 0.07, (BASE + AY - R0 - wall + 0.03) / 2, -0.03); });
  // drain plug at bottom
  const dplug = hexBolt(K, "volute", voG, brass, 0.007, 0.006); dplug.rotation.x = Math.PI; dplug.position.set(PX, AY - R0 - wall - 0.0, -0.02);
  // back cover bolts around casing (visible on rim)
  for (let i = 0; i < 12; i++) { const a = TONGUE - 0.3 - (i / 12) * TAU * 0.9; const r = chamberR(a) + wall * 0.5; const b = hexBolt(K, "volute", voG, steelDk, 0.004, 0.004); b.rotation.x = Math.PI / 2; b.position.set(PX + Math.cos(a) * r, AY + Math.sin(a) * r, DEPTH / 2); }

  // ── flanges: axial suction flange (front) & tangential discharge flange (top) ──
  const flG = K.group("flanges"); rootG.add(flG);
  // suction: pipe along Z in front of the impeller eye, flange at its end; the pipe is cut away on its upper front so the eye is visible
  const sucPipe = own(K, "flanges", new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.03, 36, 1, true, Math.PI * 1.0, Math.PI * 1.0), P(0x3d7565, { metalness: 0.45, roughness: 0.5, side: THREE.DoubleSide })), flG); sucPipe.rotation.x = Math.PI / 2; sucPipe.position.set(PX, AY, DEPTH / 2 + 0.015); sucPipe.visible = false;
  const sucShape = (() => { const s = new THREE.Shape(); s.absarc(0, 0, 0.072, 0, TAU, false); const h = new THREE.Path(); h.absarc(0, 0, 0.034, 0, TAU, true); s.holes.push(h); return s; })();
  const sucHalf = (() => { const s = new THREE.Shape(); s.absarc(0, 0, 0.072, Math.PI, TAU, false); s.lineTo(0.034, 0); s.absarc(0, 0, 0.034, 0, Math.PI, true); s.closePath(); return s; })();
  const sucFl = own(K, "flanges", new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.009, 10, 48, Math.PI), castLt), flG); sucFl.rotation.z = Math.PI; sucFl.position.set(PX, AY, DEPTH / 2 + 0.036);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + Math.PI / 4; const b = hexBolt(K, "flanges", flG, steelDk, 0.005, 0.006); b.rotation.x = Math.PI / 2; if (Math.sin(a) > 0) continue; b.position.set(PX + Math.cos(a) * 0.055, AY + Math.sin(a) * 0.055, DEPTH / 2 + 0.044); }
  const sucGasket = own(K, "flanges", new THREE.Mesh(new THREE.RingGeometry(0.036, 0.044, 36, 1, Math.PI, Math.PI), gasket), flG); sucGasket.position.set(PX, AY, DEPTH / 2 + 0.045);
  // discharge flange on top
  const disX = (neckLeft + neckRight) / 2;
  const disShape = (() => { const s = new THREE.Shape(); s.absarc(0, 0, 0.06, 0, TAU, false); const h = new THREE.Path(); h.absarc(0, 0, 0.026, 0, TAU, true); s.holes.push(h); return s; })();
  const disFl = own(K, "flanges", new THREE.Mesh(extrude(disShape, 0.014, 0.001, 40), castLt), flG); disFl.rotation.x = -Math.PI / 2; disFl.position.set(disX, neckTop, -DEPTH / 4 + 0.0);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + Math.PI / 4; const b = hexBolt(K, "flanges", flG, steelDk, 0.005, 0.006); b.position.set(disX + Math.cos(a) * 0.045, neckTop + 0.014, -DEPTH / 4 + Math.sin(a) * 0.045); }
  const disPipe = own(K, "flanges", new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 32, 1, true), castLt), flG); disPipe.position.set(disX, neckTop + 0.038, -DEPTH / 4);
  const disFl2 = own(K, "flanges", new THREE.Mesh(extrude(disShape, 0.012, 0.001, 40), steelDk), flG); disFl2.rotation.x = -Math.PI / 2; disFl2.position.set(disX, neckTop + 0.062, -DEPTH / 4);

  // ── impeller: closed, backward-curved vanes ──
  const imG = K.group("impeller"); rootG.add(imG);
  const impSpin = new THREE.Group(); impSpin.position.set(PX, AY, 0.012); imG.add(impSpin);
  const RIMP = 0.078, REYE = 0.034;
  const backShroud = own(K, "impeller", new THREE.Mesh(cyl(RIMP, 0.005, 48), impDk), impSpin); backShroud.rotation.x = Math.PI / 2; backShroud.position.z = -0.012;
  // front shroud: annular, with a sector cut away so the vanes are visible
  const frontShroud = own(K, "impeller", new THREE.Mesh(new THREE.RingGeometry(RIMP - 0.012, RIMP, 48, 1, Math.PI * 1.1, Math.PI * 0.8), P(0xc9973f, { metalness: 1, roughness: 0.3, side: THREE.DoubleSide })), impSpin); frontShroud.position.z = 0.012;
  const NV = 6;
  for (let i = 0; i < NV; i++) {
    const a0 = (i / NV) * TAU;
    // backward-curved vane: curve from eye to rim, bending opposite to rotation
    const pts = [];
    for (let k = 0; k <= 12; k++) { const t = k / 12; const r = REYE - 0.004 + t * (RIMP - REYE + 0.004); const a = a0 - t * t * 1.1; pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
    const shp = new THREE.Shape();
    pts.forEach(([x, y], k) => (k ? shp.lineTo(x, y) : shp.moveTo(x, y)));
    for (let k = 12; k >= 0; k--) { const t = k / 12; const r = REYE - 0.004 + t * (RIMP - REYE + 0.004); const a = a0 - t * t * 1.1 + 0.30 * (1 - t * 0.5); shp.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    shp.closePath();
    const v = own(K, "impeller", new THREE.Mesh(extrude(shp, 0.024, 0.0005, 2), P(0x6b3f08, { metalness: 0.7, roughness: 0.4 })), impSpin); v.position.z = -0.004;
  }
  const hub = own(K, "impeller", new THREE.Mesh(cyl(0.016, 0.03, 24), impDk), impSpin); hub.rotation.x = Math.PI / 2; hub.position.z = -0.004;
  const impNut = own(K, "impeller", new THREE.Mesh(cyl(0.011, 0.012, 6), ss), impSpin); impNut.rotation.x = Math.PI / 2; impNut.position.z = 0.02;
  // wear rings: at the eye (front) and on the back shroud
  const wr1 = own(K, "impeller", new THREE.Mesh(new THREE.TorusGeometry(REYE + 0.004, 0.0025, 8, 36), steelDk), impSpin); wr1.position.z = 0.024;
  const wr2 = own(K, "impeller", new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.003, 8, 36), steelDk), impSpin); wr2.position.z = -0.016;

  // ── shaft ──
  const shG = K.group("shaft"); rootG.add(shG);
  const shaftSpin = new THREE.Group(); shaftSpin.position.set(0, AY, -DEPTH / 4 + 0.004); shG.add(shaftSpin);
  const shaft = own(K, "shaft", new THREE.Mesh(cyl(0.012, 0.36, 24), ss), shaftSpin); shaft.rotation.z = Math.PI / 2; shaft.position.x = PX + 0.17;
  const sleeve = own(K, "shaft", new THREE.Mesh(cyl(0.015, 0.05, 24), steelDk), shaftSpin); sleeve.rotation.z = Math.PI / 2; sleeve.position.x = PX + 0.06;

  // ── mechanical seal cutaway in the seal chamber ──
  const seG = K.group("seal"); rootG.add(seG);
  const SCX = PX + 0.075;
  const sealChamber = own(K, "seal", new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.04, 0.05, 40, 1, true, Math.PI, Math.PI), castCut), seG); sealChamber.rotation.z = Math.PI / 2; sealChamber.position.set(SCX, AY, -DEPTH / 4 + 0.004);
  const sealFl = own(K, "seal", new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.012, 40, 1, true, Math.PI, Math.PI), castLt), seG); sealFl.rotation.z = Math.PI / 2; sealFl.position.set(PX + 0.046, AY, -DEPTH / 4 + 0.004);
  const SZ = -DEPTH / 4 + 0.004;
  // stationary seat pressed into the seal chamber wall
  const seat = own(K, "seal", new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.023, 0.007, 32, 1, true), sic), seG); seat.rotation.z = Math.PI / 2; seat.position.set(SCX - 0.018, AY, SZ);
  // rotating face (carbon) + retainer + coil spring, spinning with shaft
  const sealSpin = new THREE.Group(); sealSpin.position.set(0, AY, SZ); seG.add(sealSpin);
  const rotFace = own(K, "seal", new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.008, 32, 1, true), carbon), sealSpin); rotFace.rotation.z = Math.PI / 2; rotFace.position.x = SCX - 0.01;
  const ret = own(K, "seal", new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.006, 32, 1, true), ss), sealSpin); ret.rotation.z = Math.PI / 2; ret.position.x = SCX - 0.002;
  const spring = own(K, "seal", new THREE.Mesh(helix(0.017, 0.022, 4, 0.0022), springMat), sealSpin); spring.rotation.z = -Math.PI / 2; spring.position.x = SCX + 0.002;
  const sprSeat = own(K, "seal", new THREE.Mesh(new THREE.TorusGeometry(0.017, 0.003, 8, 28), ss), sealSpin); sprSeat.rotation.y = Math.PI / 2; sprSeat.position.x = SCX + 0.025;
  // flush line to seal chamber
  const flush = own(K, "seal", new THREE.Mesh(tube([[PX + 0.0, AY + R0 + 0.03, -0.03], [PX + 0.03, AY + 0.1, -0.05], [SCX, AY + 0.05, -0.03], [SCX, AY + 0.035, -0.01]], 0.003), brass), seG);

  // ── bearing bracket: finned, two deep-groove ball bearings, sight glass ──
  const bbG = K.group("bearings"); rootG.add(bbG);
  const BBX0 = PX + 0.1, BBX1 = PX + 0.25;
  const bracket = own(K, "bearings", new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.056, BBX1 - BBX0, 40, 1, true, Math.PI, Math.PI), castCut), bbG); bracket.rotation.z = Math.PI / 2; bracket.position.set((BBX0 + BBX1) / 2, AY, SZ);
  for (let i = 0; i < 6; i++) { const a = Math.PI + (i / 5) * Math.PI; const fin = own(K, "bearings", new THREE.Mesh(box(BBX1 - BBX0 - 0.02, 0.012, 0.004), castLt), bbG); fin.position.set((BBX0 + BBX1) / 2, AY + Math.sin(a) * 0.056, SZ + Math.cos(a) * 0.056); fin.rotation.x = -a; }
  [BBX0 + 0.025, BBX1 - 0.025].forEach((x) => { const b = bearing(K, "bearings", bbG, 0.012, 0.03, 0.014, "ball", steelDk, chrome); b.rotation.z = Math.PI / 2; b.position.set(x, AY, SZ); });
  [BBX0, BBX1].forEach((x) => { const cap = own(K, "bearings", new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.008, 32, 1, true, Math.PI, Math.PI), castLt), bbG); cap.rotation.z = Math.PI / 2; cap.position.set(x, AY, SZ); });
  const sightG = own(K, "bearings", new THREE.Mesh(cyl(0.011, 0.006, 20), P(0xfde68a, { transparent: true, opacity: 0.7, roughness: 0.1 })), bbG); sightG.rotation.x = Math.PI / 2; sightG.position.set((BBX0 + BBX1) / 2, AY - 0.012, SZ + 0.052);
  const oilFill = own(K, "bearings", new THREE.Mesh(cyl(0.006, 0.02, 12), brass), bbG); oilFill.position.set((BBX0 + BBX1) / 2, AY + 0.06, SZ - 0.01);
  const brFoot = own(K, "bearings", new THREE.Mesh(box(0.05, AY - 0.05 - BASE, 0.06), cast), bbG); brFoot.position.set((BBX0 + BBX1) / 2, (BASE + AY - 0.05) / 2, SZ - 0.01);
  // lantern bracket connecting casing to bearing bracket
  const lantern = own(K, "bearings", new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.046, 0.03, 32, 1, true, Math.PI, Math.PI), castCut), bbG); lantern.rotation.z = Math.PI / 2; lantern.position.set(PX + 0.1 - 0.0, AY, SZ);

  // ── coupling: spacer jaw coupling with guard ──
  const cpG = K.group("coupling"); rootG.add(cpG);
  const CPX = PX + 0.3;
  const cplSpin = new THREE.Group(); cplSpin.position.set(CPX, AY, SZ); cpG.add(cplSpin);
  [-0.035, 0.035].forEach((x) => { const hb = own(K, "coupling", new THREE.Mesh(cyl(0.026, 0.024, 28), steelDk), cplSpin); hb.rotation.z = Math.PI / 2; hb.position.x = x;
    for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; const jaw = own(K, "coupling", new THREE.Mesh(box(0.012, 0.012, 0.01), steelDk), cplSpin); jaw.position.set(x + (x < 0 ? 0.017 : -0.017), Math.cos(a) * 0.02, Math.sin(a) * 0.02); jaw.rotation.x = a; } });
  const spacer = own(K, "coupling", new THREE.Mesh(cyl(0.024, 0.044, 28), P(0xd97706, { metalness: 0.4, roughness: 0.45 })), cplSpin); spacer.rotation.z = Math.PI / 2;
  const cguard = own(K, "coupling", new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.1, 32, 1, true, Math.PI * 1.05, Math.PI * 0.95), P(0xf59e0b, { metalness: 0.3, roughness: 0.5, side: THREE.DoubleSide })), cpG); cguard.rotation.z = Math.PI / 2; cguard.position.set(CPX, AY, SZ);
  const cgFoot = own(K, "coupling", new THREE.Mesh(box(0.012, AY - 0.04 - BASE, 0.012), steelDk), cpG); cgFoot.position.set(CPX, (BASE + AY - 0.04) / 2, SZ - 0.036);

  // ── motor ──
  const moG = K.group("motor"); rootG.add(moG);
  const motor = tefcMotor(K, "motor", moG, motorBlue, motorDk, black, 0.066, 0.17); motor.rotation.z = -Math.PI / 2; motor.position.set(0.4, AY, SZ);
  const mShaft = own(K, "motor", new THREE.Mesh(cyl(0.012, 0.05, 20), steel), moG); mShaft.rotation.z = Math.PI / 2; mShaft.position.set(PX + 0.365, AY, SZ);
  [-1, 1].forEach((s) => { const pad = own(K, "motor", new THREE.Mesh(box(0.13, AY - 0.063 - BASE, 0.03), baseMat), moG); pad.position.set(0.315, (BASE + AY - 0.063) / 2, SZ + s * 0.05); });

  // flows: water into suction, through eye, radially along vanes, around volute, out discharge
  K.flow({ pts: [[PX, AY, DEPTH / 2 + 0.16], [PX, AY, DEPTH / 2 + 0.08], [PX, AY, 0.0], [PX, AY, -DEPTH / 4]], c0: 0x38bdf8, c1: 0x7dd3fc, n: 16, speed: 0.35, size: 0.014 });
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.6; const pts = []; for (let k = 0; k <= 8; k++) { const t = k / 8; const r = 0.02 + t * 0.065; const aa = a - t * t * 1.1; pts.push([PX + Math.cos(aa) * r, AY + Math.sin(aa) * r, -DEPTH / 4 + 0.004]); } K.flow({ pts, c0: 0x7dd3fc, c1: 0x38bdf8, n: 7, speed: 0.5, size: 0.011, active: (mt) => (centrifState(mt % CENTRIF_T).ph >= 2 ? 1 : 0.2) }); }
  { const pts = []; for (let i = 0; i <= 30; i++) { const a = TONGUE - 0.4 - (i / 30) * TAU * 0.85; const r = chamberR(a) - 0.012; pts.push([PX + Math.cos(a) * r, AY + Math.sin(a) * r, -DEPTH / 4]); } pts.push([disX, neckTop - 0.01, -DEPTH / 4]); pts.push([disX, neckTop + 0.08, -DEPTH / 4]);
    K.flow({ pts, c0: 0x2563eb, c1: 0x1d4ed8, n: 22, speed: 0.35, size: 0.013, active: (mt) => (centrifState(mt % CENTRIF_T).ph >= 3 ? 1 : 0.2) }); }

  const lb = [
    mkLabel30(K.root, "MOTOR TURNS THE IMPELLER", "#f97316", -0.02, 0.25, 0.08, 0.19),
    mkLabel30(K.root, "WATER ENTERS THE IMPELLER EYE", "#38bdf8", -0.02, 0.25, 0.08, 0.19),
    mkLabel30(K.root, "VANES FLING WATER OUTWARD", "#fbbf24", -0.02, 0.25, 0.08, 0.19),
    mkLabel30(K.root, "VOLUTE TURNS SPEED INTO PRESSURE", "#f43f5e", -0.02, 0.25, 0.08, 0.19),
    mkLabel30(K.root, "MECHANICAL SEAL STOPS LEAKS", "#a855f7", -0.02, 0.25, 0.08, 0.19),
    mkLabel30(K.root, "WATER LEAVES THE DISCHARGE", "#22c55e", -0.02, 0.25, 0.08, 0.19),
  ];
  const hud = makeCentrifHud();
  const CAMS = [
    [[0.0, -0.02, 0.0], 0.6, [0.3, 0.3, 0.9]],
    [[-0.18, 0.0, 0.02], 0.36, [0.1, 0.15, 0.98]],
    [[-0.18, 0.0, 0.0], 0.34, [0.0, 0.1, 0.99]],
    [[-0.16, 0.02, 0.0], 0.4, [-0.15, 0.2, 0.97]],
    [[-0.08, -0.02, 0.0], 0.36, [0.3, 0.25, 0.92]],
    [[-0.1, 0.04, 0.0], 0.56, [0.25, 0.3, 0.92]],
  ];
  return {
    K, closeup: "impeller", closeDir: [0.2, 0.2, 2.2], steps: CENTRIF_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      volute: [-0.04, 0, -0.08], flanges: [-0.06, 0.04, 0.12], impeller: [0, 0, 0.1], shaft: [0.02, 0, 0],
      seal: [0.04, 0.04, 0.04], bearings: [0.06, 0, -0.04], coupling: [0.1, 0, 0], motor: [0.16, 0, 0],
    },
    animate(t) {
      const p = ((t % CENTRIF_T) + CENTRIF_T) % CENTRIF_T, S = centrifState(p), ph = S.ph;
      impSpin.rotation.z = S.theta; shaftSpin.rotation.x = S.theta; sealSpin.rotation.x = S.theta; cplSpin.rotation.x = S.theta;
      setEm(impMat, [0.25, 0.16, 0.0], ph === 2 ? 0.3 : 0);
      fadeLb30(lb, ph);
      hud.draw(p);
    },
  };
}
