import * as THREE from "three";
const TAU = Math.PI * 2;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const sm = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const lerp = (a, b, t) => a + (b - a) * t;

const MAT = {
  brass: () => new THREE.MeshPhysicalMaterial({ color: 0xd6a94e, metalness: 1, roughness: 0.3, clearcoat: 0.25 }),
  steel: () => new THREE.MeshPhysicalMaterial({ color: 0xc9ced6, metalness: 1, roughness: 0.22 }),
  dark: () => new THREE.MeshPhysicalMaterial({ color: 0x5b6270, metalness: 0.9, roughness: 0.35 }),
  blued: () => new THREE.MeshPhysicalMaterial({ color: 0x3557a8, metalness: 1, roughness: 0.25 }),
  copper: () => new THREE.MeshPhysicalMaterial({ color: 0xd27a45, metalness: 1, roughness: 0.28 }),
  white: () => new THREE.MeshPhysicalMaterial({ color: 0xf2efe8, roughness: 0.45, clearcoat: 0.4 }),
  black: () => new THREE.MeshPhysicalMaterial({ color: 0x1d1f24, roughness: 0.4, clearcoat: 0.5 }),
  red: () => new THREE.MeshPhysicalMaterial({ color: 0xc8352e, roughness: 0.45, clearcoat: 0.3 }),
  blue: () => new THREE.MeshPhysicalMaterial({ color: 0x2a5fc8, roughness: 0.4, clearcoat: 0.5 }),
  orange: () => new THREE.MeshPhysicalMaterial({ color: 0xf0a030, roughness: 0.45, clearcoat: 0.3 }),
  ink: () => new THREE.MeshPhysicalMaterial({ color: 0x1d3fbf, roughness: 0.3 }),
  ruby: () => new THREE.MeshPhysicalMaterial({ color: 0xd0103a, roughness: 0.08, clearcoat: 1, emissive: 0x300008 }),
  tungsten: () => new THREE.MeshPhysicalMaterial({ color: 0x6a6560, metalness: 1, roughness: 0.4, emissive: 0xff8a2a, emissiveIntensity: 0 }),
  clearPlastic: () => new THREE.MeshPhysicalMaterial({ color: 0xdfe9f5, roughness: 0.15, transparent: true, opacity: 0.45, depthWrite: false }),
  stemGlass: () => new THREE.MeshPhysicalMaterial({ color: 0xe6f4ff, roughness: 0.05, transparent: true, opacity: 0.55, clearcoat: 1, depthWrite: false }),
  green: () => new THREE.MeshBasicMaterial({ color: 0x4dff9a, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }),
  glass: (tint = 0xcfe8ff) => new THREE.MeshPhysicalMaterial({ color: tint, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide, clearcoat: 1, clearcoatRoughness: 0.03, ior: 1.5, specularIntensity: 1, envMapIntensity: 1.6 }),
};

class Kit {
  constructor() { this.root = new THREE.Group(); this.parts = {}; this.housing = []; this.housingIds = new Set(); this.cache = {}; }
  group(id, parent = this.root, housing = false) {
    if (!this.parts[id]) { const g = new THREE.Group(); g.userData.part = id; parent.add(g); this.parts[id] = { obj: g, meshes: [] }; if (housing) this.housingIds.add(id); }
    return this.parts[id].obj;
  }
  mat(id, key, arg) {
    const k = id + ":" + key + ":" + (arg ?? "");
    if (!this.cache[k]) {
      const m = MAT[key](arg); m.userData.baseEmissive = m.emissive ? m.emissive.clone() : null; m.userData.baseEI = m.emissiveIntensity ?? 0;
      if (key === "glass") { m.userData.housing = true; this.housing.push(m); }
      this.cache[k] = m;
    }
    return this.cache[k];
  }
  add(id, geo, key, parent, arg) {
    const g = parent || this.group(id);
    const m = new THREE.Mesh(geo, this.mat(id, key, arg)); m.userData.part = id; g.add(m); this.parts[id].meshes.push(m);
    if (key === "glass") m.renderOrder = 10;
    return m;
  }
}

// ---------- geometry helpers ----------
function gearShape(z, m, { hole = 0, windows = 0, wr = 0 } = {}) {
  const r = (z * m) / 2, ra = r + m, rf = r - 1.25 * m, s = new THREE.Shape();
  for (let i = 0; i < z; i++) {
    const a = (i / z) * TAU, p = TAU / z;
    const pts = [[rf, a], [rf, a + p * 0.12], [ra, a + p * 0.3], [ra, a + p * 0.5], [rf, a + p * 0.68]];
    pts.forEach(([rr, aa], k) => { const x = rr * Math.cos(aa), y = rr * Math.sin(aa); if (i === 0 && k === 0) s.moveTo(x, y); else s.lineTo(x, y); });
  }
  s.closePath();
  if (hole) { const h = new THREE.Path(); h.absarc(0, 0, hole, 0, TAU, true); s.holes.push(h); }
  for (let i = 0; i < windows; i++) { const a = (i / windows) * TAU, h = new THREE.Path(); h.absarc(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, wr || r * 0.25, 0, TAU, true); s.holes.push(h); }
  return s;
}
function extrude(shape, depth, bevel = 0.002, seg = 6) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: seg });
  g.translate(0, 0, -depth / 2); g.computeVertexNormals(); return g;
}
const gear = (z, m, t, o) => extrude(gearShape(z, m, o), t, Math.min(0.002, t * 0.1));
class Helix extends THREE.Curve { constructor(r, len, turns) { super(); this.r = r; this.len = len; this.turns = turns; }
  getPoint(t, v = new THREE.Vector3()) { const a = t * this.turns * TAU; return v.set(this.r * Math.cos(a), t * this.len, this.r * Math.sin(a)); } }
const helix = (r, len, turns, wire) => new THREE.TubeGeometry(new Helix(r, len, turns), Math.ceil(turns * 24), wire, 6, false);
function spiral(r0, r1, turns, wire, n = 400) {
  const pts = []; for (let i = 0; i <= n; i++) { const t = i / n, a = t * turns * TAU, r = lerp(r0, r1, t); pts.push(new THREE.Vector3(r * Math.cos(a), r * Math.sin(a), 0)); }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, wire, 5, false);
}
function lathe(pts, seg = 64, smooth = 0) {
  let p = pts.map(([r, y]) => new THREE.Vector2(r, y));
  if (smooth) { const c = new THREE.SplineCurve(p); p = c.getPoints(smooth); }
  const g = new THREE.LatheGeometry(p, seg); g.computeVertexNormals(); return g;
}
const cyl = (r, h, seg = 32, r2 = r, open = false) => new THREE.CylinderGeometry(r2, r, h, seg, 1, open);
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
function bar(a, b, w, t) { const d = new THREE.Vector3().subVectors(b, a), g = box(w, d.length(), t); const m = new THREE.Matrix4(); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); m.compose(a.clone().add(b).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1)); g.applyMatrix4(m); return g; }
function tube(points, r, seg = 64) { return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), seg, r, 8, false); }
function rbox(w, h, d, rad) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + rad, y); s.lineTo(x + w - rad, y); s.quadraticCurveTo(x + w, y, x + w, y + rad); s.lineTo(x + w, y + h - rad); s.quadraticCurveTo(x + w, y + h, x + w - rad, y + h); s.lineTo(x + rad, y + h); s.quadraticCurveTo(x, y + h, x, y + h - rad); s.lineTo(x, y + rad); s.quadraticCurveTo(x, y, x + rad, y); return extrude(s, d, Math.min(rad * 0.4, 0.01)); }
function thread(R, h, pitch, depth) {
  const g = new THREE.CylinderGeometry(R, R, h, 96, Math.ceil((h / pitch) * 14), true), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const a = Math.atan2(v.x, v.z); const ph = v.y / pitch - a / TAU; const r = R + depth * (0.5 + 0.5 * Math.cos(TAU * ph)); const k = r / Math.hypot(v.x, v.z); p.setXYZ(i, v.x * k, v.y, v.z * k); }
  g.computeVertexNormals(); return g;
}
function glowSprite(color) {
  const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, color); gr.addColorStop(0.35, "rgba(255,150,50,0.35)"); gr.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); s.raycast = () => {}; return s;
}

// =============== 1. Light bulb & rocker switch ===============
function buildBulb() {
  const K = new Kit(), bx = -0.3;
  const bulbG = new THREE.Group(); bulbG.position.x = bx; K.root.add(bulbG);
  K.add("glass", lathe([[0.092, -0.17], [0.096, -0.1], [0.125, 0.0], [0.2, 0.1], [0.25, 0.22], [0.262, 0.32], [0.25, 0.42], [0.2, 0.51], [0.12, 0.565], [0.001, 0.59]], 72, 60), "glass", K.group("glass", bulbG, true), 0xeaf4ff);
  const base = K.group("base", bulbG);
  K.add("base", thread(0.09, 0.25, 0.055, 0.013), "steel", base).position.y = -0.295;
  K.add("base", cyl(0.092, 0.02, 48), "steel", base).position.y = -0.165;
  K.add("base", cyl(0.07, 0.05, 48, 0.088), "black", base).position.y = -0.445;
  K.add("base", lathe([[0, -0.5], [0.032, -0.495], [0.035, -0.47], [0, -0.465]], 32), "brass", base);
  const stem = K.group("stem", bulbG);
  K.add("stem", lathe([[0.075, -0.16], [0.06, -0.1], [0.03, -0.02], [0.022, 0.1], [0.026, 0.13], [0, 0.135]], 40, 30), "stemGlass", stem);
  for (const s of [-1, 1]) K.add("stem", tube([[s * 0.02, -0.15, 0], [s * 0.04, 0.05, 0], [s * 0.065, 0.2, 0], [s * 0.07, 0.3, 0]], 0.004, 40), "steel", stem);
  for (const s of [-1, 1]) K.add("stem", tube([[0, 0.13, 0], [s * 0.012, 0.22, 0.01], [s * 0.03, 0.34, 0.012]], 0.0025, 24), "steel", stem);
  // filament coil
  const baseC = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.07, 0.3, 0), new THREE.Vector3(-0.045, 0.345, 0.008), new THREE.Vector3(0, 0.36, 0.012), new THREE.Vector3(0.045, 0.345, 0.008), new THREE.Vector3(0.07, 0.3, 0)]);
  const pts = [], N = 900; for (let i = 0; i <= N; i++) { const s = i / N, P = baseC.getPointAt(s), T = baseC.getTangentAt(s); const n1 = new THREE.Vector3().crossVectors(T, new THREE.Vector3(0, 0, 1)).normalize(), n2 = new THREE.Vector3().crossVectors(T, n1); const a = s * TAU * 34; pts.push(P.clone().addScaledVector(n1, 0.007 * Math.cos(a)).addScaledVector(n2, 0.007 * Math.sin(a))); }
  const fil = K.add("filament", new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 1800, 0.0017, 5, false), "tungsten", K.group("filament", bulbG));
  const light = new THREE.PointLight(0xffa040, 0, 2.5, 1.5); light.position.set(0, 0.34, 0); bulbG.add(light);
  const glow = glowSprite("rgba(255,210,140,1)"); glow.position.set(0, 0.34, 0); glow.scale.setScalar(0.5); bulbG.add(glow);
  // switch
  const sw = new THREE.Group(); sw.position.set(0.38, 0.02, 0); K.root.add(sw);
  const hs = K.group("switchHousing", sw, true);
  K.add("switchHousing", rbox(0.3, 0.46, 0.02, 0.03), "glass", hs, 0xf4f8ff).position.z = 0.07;
  K.add("switchHousing", rbox(0.22, 0.36, 0.16, 0.02), "glass", hs, 0xf4f8ff).position.z = -0.03;
  const rk = new THREE.Group(); rk.position.z = 0.05; K.group("rocker", sw).add(rk);
  const paddle = new THREE.Shape(); paddle.moveTo(-0.055, -0.11); paddle.lineTo(0.055, -0.11); paddle.lineTo(0.055, 0.11); paddle.lineTo(-0.055, 0.11); paddle.closePath();
  const pg = new THREE.BoxGeometry(0.11, 0.22, 0.03, 1, 12, 1); { const p = pg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, p.getZ(i) + 0.03 - 1.2 * y * y); } pg.computeVertexNormals(); }
  K.add("rocker", pg, "white", rk).position.z = 0.025;
  const pin = K.add("rocker", cyl(0.008, 0.14, 16), "steel", rk); pin.rotation.z = Math.PI / 2;
  K.add("rocker", box(0.02, 0.02, 0.08), "white", rk).position.set(0, 0, -0.03);
  K.add("rocker", helix(0.008, 0.04, 6, 0.0015), "steel", rk).rotation.x = Math.PI / 2;
  const leafG = new THREE.Group(); leafG.position.z = -0.075; K.group("leaf", sw).add(leafG);
  K.add("leaf", box(0.035, 0.24, 0.006), "copper", leafG);
  K.add("leaf", cyl(0.012, 0.01, 20), "steel", leafG).position.set(0, 0.11, -0.006); leafG.children.at(-1).rotation.x = Math.PI / 2;
  const term = K.group("terminals", sw);
  for (const s of [-1, 1]) { const t = K.add("terminals", cyl(0.02, 0.03, 24), "brass", term); t.rotation.z = Math.PI / 2; t.position.set(0.125, s * 0.1, -0.06); }
  K.add("terminals", box(0.13, 0.02, 0.01), "brass", term).position.set(0.06, 0.11, -0.095);
  const fc = K.add("terminals", cyl(0.012, 0.01, 20), "steel", term); fc.rotation.x = Math.PI / 2; fc.position.set(0, 0.11, -0.092);
  K.add("terminals", box(0.03, 0.03, 0.03), "brass", term).position.set(0, 0, -0.095);
  const wires = K.group("wires");
  K.add("wires", tube([[bx + 0.04, -0.5, 0], [bx + 0.15, -0.55, 0.02], [0.2, -0.45, 0], [0.48, -0.25, -0.06], [0.52, -0.08, -0.06]], 0.009), "red", wires);
  K.add("wires", tube([[bx - 0.02, -0.4, 0.08], [bx + 0.1, -0.5, 0.1], [0.3, -0.5, 0.06], [0.55, -0.2, -0.04], [0.52, 0.12, -0.06]], 0.009), "black", wires);
  let glowV = 0;
  return { K, closeup: "filament", animate(t, dt) {
    const p = t % 4, k = p < 2 ? sm(p / 0.2) : 1 - sm((p - 2) / 0.2);
    rk.rotation.x = lerp(0.2, -0.2, k);
    const lk = sm((k - 0.4) / 0.2); leafG.rotation.x = lerp(0.12, -0.04, lk);
    glowV += (lk - glowV) * Math.min(1, dt * 10);
    const fm = fil.material; if (!fm.userData.hl) { fm.emissive.set(0xff8a2a); fm.emissiveIntensity = glowV * 7; }
    light.intensity = glowV * 2.2; glow.material.opacity = glowV * 0.95;
  } };
}

// =============== 2. Rotary telephone ===============
function buildPhone() {
  const K = new Kit(), S = 1.3;
  const prof = [[-0.3, 0], [0.3, 0], [0.26, 0.12], [0.12, 0.3], [-0.22, 0.32], [-0.3, 0.2]].map(([z, y]) => new THREE.Vector2(z * S, y * S));
  const sg = extrude(new THREE.Shape(prof), 0.62, 0.03); sg.rotateY(-Math.PI / 2);
  K.add("shell", sg, "glass", K.group("shell", K.root, true), 0xffd0d0).position.y = 0.0;
  // dial
  const face = new THREE.Vector3(0, 0.21 * S, 0.19 * S), ang = Math.atan2(0.14, 0.18);
  const dial = new THREE.Group(); dial.position.copy(face).add(new THREE.Vector3(0, Math.sin(ang), Math.cos(ang)).multiplyScalar(0.03)); dial.rotation.x = -ang; K.root.add(dial);
  const wheelP = K.group("wheel", dial);
  K.add("wheel", cyl(0.125, 0.006, 64), "white", wheelP).rotation.x = Math.PI / 2;
  const wheel = new THREE.Group(); wheel.position.z = 0.01; wheelP.add(wheel);
  const ws = new THREE.Shape(); ws.absarc(0, 0, 0.135, 0, TAU, false); const wh = new THREE.Path(); wh.absarc(0, 0, 0.05, 0, TAU, true); ws.holes.push(wh);
  for (let i = 0; i < 10; i++) { const a = Math.PI / 3 + (i / 10) * (TAU * 0.8); const h = new THREE.Path(); h.absarc(0.095 * Math.cos(a), 0.095 * Math.sin(a), 0.018, 0, TAU, true); ws.holes.push(h); }
  K.add("wheel", extrude(ws, 0.008, 0.002, 24), "steel", wheel);
  K.add("wheel", cyl(0.045, 0.012, 48), "white", wheel).rotation.x = Math.PI / 2;
  const stop = K.add("wheel", box(0.012, 0.05, 0.03), "steel", wheelP); stop.position.set(0.11 * Math.cos(-0.5), 0.11 * Math.sin(-0.5), 0.025); stop.rotation.z = -0.5;
  K.add("mainSpring", spiral(0.012, 0.06, 7, 0.002), "blued", K.group("mainSpring", dial)).position.z = -0.03;
  const gov = K.group("governor", dial);
  const g1 = new THREE.Group(); g1.position.z = -0.06; gov.add(g1); K.add("governor", gear(40, 0.004, 0.008, { hole: 0.006, windows: 5 }), "brass", g1);
  const g2 = new THREE.Group(); g2.position.set(0.1, 0, -0.06); gov.add(g2); K.add("governor", gear(10, 0.004, 0.012, { hole: 0.003 }), "steel", g2); K.add("governor", gear(30, 0.003, 0.006, { hole: 0.003 }), "brass", g2).position.z = -0.012;
  const g3 = new THREE.Group(); g3.position.set(0.1 + 0.0525, 0.0, -0.072); gov.add(g3); K.add("governor", gear(8, 0.003, 0.01), "steel", g3);
  const fly = new THREE.Group(); g3.add(fly); K.add("governor", cyl(0.003, 0.09, 12), "steel", fly).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { const w = K.add("governor", cyl(0.009, 0.012, 16), "brass", fly); w.position.set(s * 0.022, 0, -0.03); w.rotation.z = Math.PI / 2; K.add("governor", box(0.044, 0.003, 0.003), "steel", fly).position.set(s * 0.011, 0, -0.03); }
  K.add("governor", cyl(0.032, 0.02, 32, 0.032, true), "dark", gov).position.set(0.1525, 0, -0.1); gov.children.at(-1).rotation.x = Math.PI / 2;
  const pul = K.group("pulse", dial);
  const camG = new THREE.Group(); camG.position.set(-0.06, -0.075, -0.06); pul.add(camG);
  const cs = new THREE.Shape(); for (let i = 0; i <= 120; i++) { const a = (i / 120) * TAU, r = 0.022 + 0.006 * Math.max(0, Math.cos(a * 10)); const x = r * Math.cos(a), y = r * Math.sin(a); i ? cs.lineTo(x, y) : cs.moveTo(x, y); }
  K.add("pulse", extrude(cs, 0.008, 0.001), "brass", camG);
  const leafA = K.add("pulse", box(0.004, 0.07, 0.006), "copper", pul); leafA.position.set(-0.025, -0.06, -0.06);
  const leafB = K.add("pulse", box(0.004, 0.07, 0.006), "copper", pul); leafB.position.set(-0.016, -0.06, -0.06);
  for (const y of [-0.03]) for (const x of [-0.025, -0.016]) { const c = K.add("pulse", new THREE.SphereGeometry(0.004, 12, 8), "steel", pul); c.position.set(x, y, -0.06); }
  // ringer + bells
  const ring = K.group("ringer");
  for (const s of [-1, 1]) { const c = new THREE.Group(); c.position.set(s * 0.045, 0.08, -0.2); ring.add(c); K.add("ringer", cyl(0.03, 0.08, 32), "copper", c).rotation.x = Math.PI / 2; const hx = K.add("ringer", helix(0.031, 0.08, 26, 0.0025), "copper", c); hx.rotation.x = Math.PI / 2; hx.position.z = -0.04; K.add("ringer", cyl(0.012, 0.1, 16), "dark", c).rotation.x = Math.PI / 2; }
  K.add("ringer", box(0.16, 0.03, 0.02), "dark", ring).position.set(0, 0.08, -0.255);
  const clap = new THREE.Group(); clap.position.set(0, 0.03, -0.1); K.group("clapper").add(clap);
  K.add("clapper", cyl(0.004, 0.13, 12), "steel", clap).position.y = 0.065;
  K.add("clapper", new THREE.SphereGeometry(0.018, 24, 16), "steel", clap).position.y = 0.13;
  K.add("clapper", box(0.12, 0.012, 0.03), "dark", clap).position.set(0, 0.01, -0.03);
  const bellG = K.group("bells"), bells = [];
  for (const s of [-1, 1]) { const b = K.add("bells", lathe([[0.001, 0.07], [0.04, 0.066], [0.075, 0.045], [0.095, 0.01], [0.1, 0], [0.094, 0.004], [0.07, 0.04], [0.035, 0.06], [0.001, 0.063]], 64, 50), "brass", bellG); b.position.set(s * 0.17, 0.08, -0.1); bells.push(b); K.add("bells", cyl(0.006, 0.08, 12), "steel", bellG).position.set(s * 0.17, 0.04, -0.1); }
  // hook switch + handset
  const hook = K.group("hook"), topY = 0.32 * S;
  for (const s of [-1, 1]) { K.add("hook", tube([[s * 0.24, topY - 0.02, -0.1], [s * 0.24, topY + 0.04, -0.1], [s * 0.25, topY + 0.06, -0.05], [s * 0.25, topY + 0.07, -0.16]], 0.012), "black", hook); }
  const plungers = []; for (const s of [-1, 1]) { const p = K.add("hook", cyl(0.012, 0.06, 20), "white", hook); p.position.set(s * 0.19, topY, -0.1); plungers.push(p); }
  K.add("hook", box(0.4, 0.01, 0.03), "dark", hook).position.set(0, topY - 0.05, -0.1);
  const hm = new THREE.Group(); hm.position.set(0, topY + 0.085, -0.1); K.root.add(hm);
  const hsG = K.group("handset", hm, true);
  K.add("handset", tube([[-0.27, 0.0, 0], [-0.13, 0.05, 0], [0, 0.06, 0], [0.13, 0.05, 0], [0.27, 0.0, 0]], 0.028), "glass", hsG, 0xffd0d0);
  for (const s of [-1, 1]) { const c = K.add("handset", lathe([[0.02, 0.06], [0.05, 0.03], [0.065, 0], [0.065, -0.02], [0.06, -0.025], [0.001, -0.025]], 48, 30), "glass", hsG, 0xffd0d0); c.position.set(s * 0.27, -0.02, 0); }
  const dia = K.group("diaphragm", hm);
  for (const s of [-1, 1]) { const d = K.add("diaphragm", cyl(0.048, 0.004, 40), "steel", dia); d.position.set(s * 0.27, -0.025, 0); const c2 = K.add("diaphragm", cyl(0.02, 0.012, 24), s < 0 ? "dark" : "copper", dia); c2.position.set(s * 0.27, -0.01, 0); }
  const k = 40, retDur = 1.8;
  return { K, closeup: "governor", animate(t) {
    const c = Math.floor(t / 7), p = t % 7;
    const lift = p < 0.6 ? sm(p / 0.6) : p < 3.4 ? 1 : 1 - sm((p - 3.4) / 0.6);
    hm.position.y = topY + 0.085 + lift * 0.14; hm.rotation.z = lift * 0.15;
    plungers.forEach((pl) => (pl.position.y = topY + lift * 0.03));
    const full = TAU * 0.78;
    const wa = p < 0.6 ? 0 : p < 1.6 ? full * sm((p - 0.6) / 1) : p < 1.6 + retDur ? full * (1 - (p - 1.6) / retDur) : 0;
    wheel.rotation.z = -wa; g1.rotation.z = -wa;
    const ret = clamp(p - 1.6, 0, retDur), gA = c * retDur * k + ret * k;
    g2.rotation.z = gA * 0.4; g3.rotation.z = -gA * 1.5; fly.rotation.z = 0;
    camG.rotation.z = gA * 0.06;
    const open = p > 1.6 && p < 1.6 + retDur ? Math.max(0, Math.cos(camG.rotation.z * 10)) : 0;
    leafB.position.x = -0.016 + open * 0.006;
    const ringing = p > 4.2 && p < 6.7 && ((p - 4.2) % 1.25) < 0.9;
    const sw = ringing ? Math.sin(TAU * 9 * p) : 0;
    clap.rotation.z = 0.45 * Math.sign(sw) * Math.min(1, Math.abs(sw) * 1.6);
    bells.forEach((b, i) => (b.rotation.z = ringing ? 0.02 * Math.sin(TAU * 23 * p + i) : 0));
  } };
}

// =============== 3. Pin tumbler lock ===============
function buildLock() {
  const K = new Kit(), R = 0.15, L = 0.72, xs = [-0.24, -0.12, 0, 0.12, 0.24], hs = [0.03, 0.07, 0.0, 0.08, 0.045], zP = 0.025, chTop = 0.47;
  const hg = K.group("housing", K.root, true);
  const outer = cyl(0.24, L + 0.04, 64, 0.24, true); outer.rotateZ(-Math.PI / 2); K.add("housing", outer, "glass", hg);
  K.add("housing", rbox(L + 0.04, 0.34, 0.14, 0.02), "glass", hg).position.set(0, 0.32, zP);
  const fr = new THREE.RingGeometry(0.155, 0.24, 64); fr.rotateY(Math.PI / 2); K.add("housing", fr, "glass", hg).position.x = L / 2 + 0.02;
  const rotor = new THREE.Group(); K.root.add(rotor);
  const pg = new THREE.CylinderGeometry(R - 0.002, R - 0.002, L, 64, 1, false, Math.PI / 2, Math.PI); pg.rotateZ(-Math.PI / 2);
  const plugG = K.group("plug", rotor); K.add("plug", pg, "brass", plugG);
  K.add("plug", box(L, 2 * R - 0.006, 0.004), "brass", plugG).position.z = -0.001;
  const lip = cyl(0.175, 0.02, 64); lip.rotateZ(-Math.PI / 2); const lm = K.add("plug", lip, "brass", plugG); lm.position.x = L / 2 + 0.03;
  for (const x of xs) { const hole = cyl(0.026, 0.002, 24); const h = K.add("plug", hole, "dark", plugG); h.position.set(x, R - 0.004, zP); }
  // key
  const keyG = new THREE.Group(); K.group("key", rotor).add(keyG);
  const edge = [[-0.36, -0.05], [-0.33, 0.06]]; xs.forEach((x, i) => edge.push([x - 0.06, 0.11], [x - 0.014, hs[i]], [x + 0.014, hs[i]])); edge.push([0.3, 0.11], [0.38, 0.11]);
  const ks = new THREE.Shape(); ks.moveTo(-0.36, -0.09); ks.lineTo(0.38, -0.09); for (let i = edge.length - 1; i >= 0; i--) ks.lineTo(edge[i][0], edge[i][1]); ks.closePath();
  K.add("key", extrude(ks, 0.026, 0.002, 4), "steel", keyG).position.z = zP;
  const bow = new THREE.Shape(); bow.absarc(0.52, 0, 0.14, 0, TAU, false); const bh = new THREE.Path(); bh.absarc(0.6, 0, 0.035, 0, TAU, true); bow.holes.push(bh);
  K.add("key", extrude(bow, 0.03, 0.004, 32), "steel", keyG).position.z = zP;
  const edgeY = (u) => { if (u < edge[0][0] || u > edge.at(-1)[0]) return null; for (let i = 1; i < edge.length; i++) if (u <= edge[i][0]) { const [a, b] = [edge[i - 1], edge[i]]; return lerp(a[1], b[1], (u - a[0]) / (b[0] - a[0] || 1)); } return null; };
  const kpG = K.group("keyPins", rotor), dpG = K.group("driverPins"), spG = K.group("springs"), keyPins = [], drivers = [], springs = [];
  xs.forEach((x, i) => {
    const len = R - hs[i];
    const kp = K.add("keyPins", lathe([[0.001, 0], [0.012, 0.006], [0.021, 0.018], [0.021, len - 0.003], [0.018, len], [0.001, len]], 32), "brass", kpG); kp.position.set(x, 0, zP); keyPins.push(kp);
    const dp = K.add("driverPins", lathe([[0.001, 0], [0.019, 0], [0.021, 0.003], [0.021, 0.097], [0.019, 0.1], [0.001, 0.1]], 32), "steel", dpG); dp.position.set(x, 0, zP); drivers.push(dp);
    const sp = K.add("springs", helix(0.017, 1, 9, 0.0035), "blued", spG); sp.position.set(x, 0, zP); springs.push(sp);
  });
  const sh = cyl(R + 0.004, L, 64, R + 0.004, true); sh.rotateZ(-Math.PI / 2); const shear = K.add("shear", sh, "green", K.group("shear"));
  const cs = new THREE.Shape(); cs.absarc(0, 0, 0.05, Math.PI * 0.25, Math.PI * 1.75, false); cs.lineTo(0.0, -0.15); cs.lineTo(0.04, -0.15); cs.closePath();
  const camGeo = extrude(cs, 0.04, 0.003); camGeo.rotateY(Math.PI / 2); const camG = K.group("cam", rotor); K.add("cam", camGeo, "brass", camG).position.x = -L / 2 - 0.04;
  const boltG = K.group("bolt"); const bolt = new THREE.Group(); boltG.add(bolt);
  K.add("bolt", box(0.1, 0.09, 0.5), "steel", bolt); K.add("bolt", box(0.03, 0.04, 0.04), "dark", bolt).position.set(0, 0.055, -0.1);
  bolt.position.set(-L / 2 - 0.04, -0.27, 0);
  const rest = -0.035;
  return { K, closeup: "keyPins", animate(t) {
    const p = t % 8;
    const ins = p < 1.6 ? sm(p / 1.6) : p < 5.6 ? 1 : p < 7.1 ? 1 - sm((p - 5.6) / 1.5) : 0;
    const d = (1 - ins) * 0.75; keyG.position.x = d;
    const rot = p < 2.1 ? 0 : p < 3.1 ? sm(p - 2.1) : p < 4.4 ? 1 : p < 5.4 ? 1 - sm(p - 4.4) : 0;
    rotor.rotation.x = -rot * Math.PI / 2;
    xs.forEach((x, i) => {
      const e = edgeY(x - d); const bot = e === null ? rest : Math.max(rest, e);
      keyPins[i].position.y = bot;
      const dBot = rot > 0.001 ? R : bot + (R - hs[i]);
      drivers[i].position.y = dBot;
      const top = dBot + 0.1; springs[i].position.y = top; springs[i].scale.y = chTop - top;
    });
    const aligned = ins > 0.995 ? 1 : 0; shear.material.opacity = 0.18 + 0.55 * aligned; shear.material.color.set(aligned ? 0x4dff9a : 0x7fa0b0);
    bolt.position.z = lerp(0.2, -0.1, rot);
  } };
}

// =============== 4. Retractable ballpoint pen ===============
function sawRing(r, h, teeth, amp, up, seg = 128) {
  const g = new THREE.CylinderGeometry(r, r, h, seg, 4, true), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); const edgeY = up ? h / 2 : -h / 2; if (Math.abs(y - edgeY) < 1e-6) { const a = Math.atan2(p.getX(i), p.getZ(i)); const f = (((a / TAU) * teeth) % 1 + 1) % 1; p.setY(i, y + (up ? 1 : -1) * amp * f); } }
  g.computeVertexNormals(); return g;
}
function buildPen() {
  const K = new Kit();
  const bg = K.group("barrel", K.root, true);
  K.add("barrel", lathe([[0.012, -0.62], [0.03, -0.56], [0.055, -0.46], [0.058, -0.3], [0.058, 0.42], [0.06, 0.43], [0.045, 0.44]], 72), "glass", bg, 0xd8ecff);
  K.add("barrel", tube([[0, 0.38, 0.06], [0, 0.4, 0.085], [0, 0.2, 0.08], [0, 0.0, 0.072], [0, -0.02, 0.064]], 0.008), "glass", bg, 0xd8ecff);
  const ribs = K.group("ribs");
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU; const len = i % 2 ? 0.2 : 0.14; const r = K.add("ribs", box(0.01, len, 0.012), "clearPlastic", ribs); r.material.opacity = 0.85; r.material.color.set(0x7fc8ff); r.material.transparent = false; r.material.depthWrite = true; r.position.set(Math.sin(a) * 0.05, 0.4 - len / 2, Math.cos(a) * 0.05); r.rotation.y = a; }
  const top = new THREE.Group(); K.root.add(top);
  const plG = K.group("plunger", top); K.add("plunger", cyl(0.03, 0.15, 40), "blue", plG).position.y = 0.475; K.add("plunger", new THREE.SphereGeometry(0.03, 32, 12, 0, TAU, 0, Math.PI / 2), "blue", plG).position.y = 0.55;
  const thG = K.group("thrustCam", top); K.add("thrustCam", sawRing(0.034, 0.06, 8, 0.02, false), "white", thG).position.y = 0.37; thG.children[0].material.side = THREE.DoubleSide;
  K.add("thrustCam", cyl(0.034, 0.004, 40), "white", thG).position.y = 0.4;
  const mover = new THREE.Group(); K.root.add(mover);
  const ratchet = new THREE.Group(); K.group("ratchet", mover).add(ratchet);
  K.add("ratchet", sawRing(0.033, 0.06, 8, 0.02, true), "orange", ratchet).position.y = 0.29; ratchet.children[0].material.side = THREE.DoubleSide;
  K.add("ratchet", cyl(0.033, 0.004, 40), "orange", ratchet).position.y = 0.26;
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + Math.PI / 4; const l = K.add("ratchet", box(0.012, 0.035, 0.016), "orange", ratchet); l.position.set(Math.sin(a) * 0.04, 0.29, Math.cos(a) * 0.04); l.rotation.y = a; }
  const rf = K.group("refill", mover);
  K.add("refill", cyl(0.012, 0.8, 24), "clearPlastic", rf).position.y = -0.14;
  K.add("refill", cyl(0.008, 0.5, 16), "ink", rf).position.y = -0.24;
  K.add("refill", lathe([[0.002, -0.6], [0.006, -0.59], [0.012, -0.55], [0.012, -0.53], [0.001, -0.53]], 32), "brass", rf);
  K.add("refill", new THREE.SphereGeometry(0.0035, 16, 12), "steel", rf).position.y = -0.6;
  K.add("refill", cyl(0.024, 0.01, 32), "clearPlastic", rf).position.y = -0.36;
  const spr = K.add("spring", helix(0.02, 1, 10, 0.0028), "steel", K.group("spring")); spr.position.y = -0.5;
  return { K, closeup: "ratchet", animate(t) {
    const n = Math.floor(t / 2), pt = t % 2;
    const press = pt < 0.4 ? 0.08 * sm(pt / 0.4) : pt < 0.9 ? 0.08 * (1 - sm((pt - 0.4) / 0.5)) : 0;
    const prev = n % 2 === 1 ? 0.06 : 0, next = n % 2 === 0 ? 0.06 : 0, hold = pt < 0.5 ? prev : next;
    const ro = Math.max(press, hold);
    mover.position.y = -ro; top.position.y = -Math.max(press, hold * 0.5);
    ratchet.rotation.y = (TAU / 8) * (n + sm((pt - 0.25) / 0.55));
    const collar = -0.36 - ro; spr.scale.y = collar - 0.005 - (-0.5);
  } };
}

// =============== 5. Clock escapement ===============
function buildClock() {
  const K = new Kit(), m = 0.01, C = new THREE.Vector2(0, 0.05);
  const pol = (o, d, deg) => new THREE.Vector2(o.x + d * Math.cos((deg * Math.PI) / 180), o.y + d * Math.sin((deg * Math.PI) / 180));
  const Pb = pol(C, 0.3, 225), P3 = pol(C, 0.24, -20), P4 = pol(P3, 0.21, 70), Pe = pol(P4, 0.18, 150), Pp = pol(Pe, 0.15, 100), Pbal = pol(Pp, 0.2, 150);
  const cg = K.group("case", K.root, true);
  const ring = cyl(0.66, 0.3, 96, 0.66, true); ring.rotateX(Math.PI / 2); K.add("case", ring, "glass", cg).position.set(C.x, C.y, 0.1);
  const front = new THREE.CircleGeometry(0.66, 96); K.add("case", front, "glass", cg).position.set(C.x, C.y, 0.25);
  const plate = K.add("case", cyl(0.64, 0.015, 96), "brass", cg); plate.rotation.x = Math.PI / 2; plate.position.set(C.x, C.y, -0.05); plate.material = plate.material.clone(); plate.material.color.set(0x8a6a2a); plate.material.roughness = 0.5; K.parts.case.meshes[2].material.userData = {};
  const bez = new THREE.TorusGeometry(0.66, 0.018, 16, 120); K.add("case", bez, "brass", cg).position.set(C.x, C.y, 0.25);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; const mk = K.add("case", box(i % 3 ? 0.012 : 0.022, 0.06, 0.006), "dark", cg); mk.position.set(C.x + Math.sin(a) * 0.6, C.y + Math.cos(a) * 0.6, 0.235); mk.rotation.z = -a; }
  const wheelAt = (id, P, z, wz, pz, opts = {}) => { const g = new THREE.Group(); g.position.set(P.x, P.y, 0); K.group(id).add(g);
    if (wz) K.add(id, gear(wz, m, 0.012, { hole: 0.006, windows: wz > 20 ? 5 : 0 }), opts.mat || "brass", g).position.z = z + 0.025;
    if (pz) K.add(id, gear(pz, m, 0.02, { hole: 0.003 }), "steel", g).position.z = z;
    const ar = cyl(0.005, opts.arbor || 0.2, 12); ar.rotateX(Math.PI / 2); K.add(id, ar, "steel", g).position.z = (opts.arborZ ?? 0.06);
    return g; };
  const barrel = new THREE.Group(); barrel.position.set(Pb.x, Pb.y, 0); K.group("barrel").add(barrel);
  K.add("barrel", gear(48, m, 0.012, { hole: 0.01 }), "brass", barrel);
  const drum = cyl(0.2, 0.05, 64); drum.rotateX(Math.PI / 2); K.add("barrel", drum, "brass", barrel).position.z = -0.025;
  K.add("barrel", spiral(0.025, 0.185, 8, 0.0035), "blued", barrel).position.z = 0.012;
  K.add("barrel", cyl(0.02, 0.03, 24), "steel", barrel).rotation.x = Math.PI / 2;
  const center = wheelAt("train", C, 0, 36, 12, { arbor: 0.26, arborZ: 0.09 });
  const third = wheelAt("train", P3, 0.025, 30, 12);
  const fourth = wheelAt("train", P4, 0.05, 24, 12, { arbor: 0.26, arborZ: 0.09 });
  const escG = new THREE.Group(); escG.position.set(Pe.x, Pe.y, 0); K.group("escape").add(escG);
  K.add("escape", gear(12, m * 0.5, 0.02, { hole: 0.002 }), "steel", escG).position.z = 0.075;
  const es = new THREE.Shape(); for (let i = 0; i < 15; i++) { const a = (i / 15) * TAU, p = TAU / 15; const pts = [[0.072, a], [0.1, a + p * 0.18], [0.096, a + p * 0.32], [0.072, a + p * 0.62]]; pts.forEach(([r, aa], k) => { const x = r * Math.cos(aa), y = r * Math.sin(aa); i === 0 && k === 0 ? es.moveTo(x, y) : es.lineTo(x, y); }); }
  for (let i = 0; i < 4; i++) { const h = new THREE.Path(); const a = (i / 4) * TAU + 0.4; h.absarc(0.042 * Math.cos(a), 0.042 * Math.sin(a), 0.016, 0, TAU, true); es.holes.push(h); }
  K.add("escape", extrude(es, 0.01, 0.0015), "steel", escG).position.z = 0.1;
  const ear = cyl(0.004, 0.17, 12); ear.rotateX(Math.PI / 2); K.add("escape", ear, "steel", escG).position.z = 0.05;
  // pallet fork
  const palG = new THREE.Group(); palG.position.set(Pp.x, Pp.y, 0.1); K.group("pallet").add(palG);
  const loc = (v) => new THREE.Vector3(v.x - Pp.x, v.y - Pp.y, 0);
  const pin = pol(Pe, 0.098, 100 + 34), pout = pol(Pe, 0.098, 100 - 34);
  for (const q of [pin, pout]) { const qq = loc(q); K.add("pallet", bar(new THREE.Vector3(), qq.clone().multiplyScalar(0.82), 0.014, 0.008), "steel", palG); const st = K.add("pallet", box(0.012, 0.03, 0.01), "ruby", palG); st.position.copy(qq.clone().multiplyScalar(0.9)); st.rotation.z = Math.atan2(qq.y, qq.x) + Math.PI / 2; }
  const tail = loc(pol(Pp, 0.11, 150)); K.add("pallet", bar(new THREE.Vector3(), tail, 0.01, 0.008), "steel", palG);
  for (const s of [-1, 1]) { const o = new THREE.Vector3(-tail.y, tail.x, 0).normalize().multiplyScalar(0.012 * s); K.add("pallet", bar(tail.clone().add(o), tail.clone().multiplyScalar(1.18).add(o), 0.006, 0.008), "steel", palG); }
  K.add("pallet", cyl(0.012, 0.012, 20), "steel", palG).rotation.x = Math.PI / 2;
  // balance
  const balG = new THREE.Group(); balG.position.set(Pbal.x, Pbal.y, 0.135); K.group("balance").add(balG);
  K.add("balance", new THREE.TorusGeometry(0.13, 0.011, 16, 96), "brass", balG);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.3; K.add("balance", bar(new THREE.Vector3(), new THREE.Vector3(Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0), 0.012, 0.006), "brass", balG); }
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; const sc = cyl(0.006, 0.016, 12); const mm = K.add("balance", sc, "steel", balG); mm.position.set(Math.cos(a) * 0.145, Math.sin(a) * 0.145, 0); mm.rotation.z = a - Math.PI / 2; }
  K.add("balance", cyl(0.016, 0.02, 20), "steel", balG).rotation.x = Math.PI / 2;
  const imp = K.add("balance", cyl(0.004, 0.02, 10), "ruby", balG); imp.rotation.x = Math.PI / 2; const dirF = new THREE.Vector2(Pp.x - Pbal.x, Pp.y - Pbal.y).normalize(); imp.position.set(dirF.x * 0.03, dirF.y * 0.03, -0.03);
  const hair = K.add("balance", spiral(0.02, 0.075, 9, 0.0016), "blued", K.group("balance")); hair.position.set(Pbal.x, Pbal.y, 0.155);
  const bar2 = cyl(0.005, 0.2, 12); bar2.rotateX(Math.PI / 2); K.add("balance", bar2, "steel", K.group("balance")).position.set(Pbal.x, Pbal.y, 0.06);
  // hands
  const hg = K.group("hands");
  const minute = new THREE.Group(); minute.position.set(C.x, C.y, 0.2); hg.add(minute);
  const hour = new THREE.Group(); hour.position.set(C.x, C.y, 0.19); hg.add(hour);
  const sec = new THREE.Group(); sec.position.set(P4.x, P4.y, 0.21); hg.add(sec);
  const hand = (len, w, back = 0.04) => { const s = new THREE.Shape(); s.moveTo(-w * 0.5, -back); s.lineTo(w * 0.5, -back); s.lineTo(w * 0.35, len * 0.85); s.lineTo(0, len); s.lineTo(-w * 0.35, len * 0.85); s.closePath(); return extrude(s, 0.004, 0.001); };
  K.add("hands", hand(0.5, 0.03), "blued", minute); K.add("hands", hand(0.32, 0.045), "blued", hour); K.add("hands", hand(0.11, 0.008, 0.03), "red", sec);
  K.add("hands", cyl(0.018, 0.02, 24), "blued", minute).rotation.x = Math.PI / 2;
  return { K, closeup: "escape", animate(t) {
    const T = 1, theta = 1.7 * Math.cos((TAU * t) / T);
    balG.rotation.z = theta; hair.rotation.z = theta * 0.6; hair.scale.setScalar(1 + 0.04 * Math.sin((TAU * t) / T));
    const s = (t - T / 4) / (T / 2), n = Math.floor(s), f = s - n, k = sm(f / 0.12), par = ((n % 2) + 2) % 2;
    const sign = par ? -1 : 1; palG.rotation.z = 0.13 * lerp(-sign, sign, k);
    const E = (n + 1 + k) * (TAU / 30);
    escG.rotation.z = -E; fourth.rotation.z = E * 0.5; third.rotation.z = -E * 0.2; center.rotation.z = E * 0.0667 * -1 * -1 * -1; barrel.rotation.z = E * 0.0167;
    const mA = -E * 0.0667 * 6; minute.rotation.z = mA; center.rotation.z = mA; hour.rotation.z = mA / 12; sec.rotation.z = -E * 0.5 * 2;
  } };
}

export const BUILDERS = { bulb: buildBulb, phone: buildPhone, lock: buildLock, pen: buildPen, clock: buildClock };
