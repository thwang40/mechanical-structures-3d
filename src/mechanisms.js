import * as THREE from "three";
import { stepIdx, BLB_T, BLB_STEPS, blbTemp, makeBulbHud, PH_T, PH_STEPS, makePhoneHud, LK_T, LK_STEPS, LK_HS, LK_WRONG, makeLockHud, PN_T, PN_STEPS, makePenHud, CK_T, CK_STEPS, makeClockHud } from "./medviz.js";
function mkLabel(parent, text, color, x, y, z, w = 0.24) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 96; const g = c.getContext("2d");
  g.fillStyle = "rgba(10,16,28,0.82)"; g.strokeStyle = color; g.lineWidth = 6; g.beginPath(); g.roundRect(4, 4, 248, 88, 22); g.fill(); g.stroke();
  g.fillStyle = color; let fs = 44; g.font = "bold 44px system-ui, sans-serif"; while (g.measureText(text).width > 226 && fs > 18) { fs -= 2; g.font = "bold " + fs + "px system-ui, sans-serif"; } g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 128, 50);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, depthTest: false })); s.scale.set(w, w * 0.375, 1); s.position.set(x, y, z); s.renderOrder = 31; s.raycast = () => {}; parent.add(s); return s;
}
const fadeLb = (arr, ph) => arr.forEach((l, i) => { if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18; else l.material.opacity = 0; });
const TAU = Math.PI * 2;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const sm = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const lerp = (a, b, t) => a + (b - a) * t;

let TEX = null;
function heightToNormal(h, N, strength) {
  const c = document.createElement("canvas"); c.width = c.height = N; const x = c.getContext("2d"), img = x.createImageData(N, N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const hl = h[j * N + ((i - 1 + N) % N)], hr = h[j * N + ((i + 1) % N)], hu = h[((j - 1 + N) % N) * N + i], hd = h[((j + 1) % N) * N + i];
    let nx = (hl - hr) * strength, ny = (hu - hd) * strength, nz = 1; const l = Math.hypot(nx, ny, nz); const k = (j * N + i) * 4;
    img.data[k] = (nx / l * 0.5 + 0.5) * 255; img.data[k + 1] = (ny / l * 0.5 + 0.5) * 255; img.data[k + 2] = (nz / l * 0.5 + 0.5) * 255; img.data[k + 3] = 255;
  }
  x.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function grayTex(h, N, lo, hi) {
  const c = document.createElement("canvas"); c.width = c.height = N; const x = c.getContext("2d"), img = x.createImageData(N, N);
  for (let k = 0; k < N * N; k++) { const v = (lo + (hi - lo) * h[k]) * 255; img.data[k * 4] = img.data[k * 4 + 1] = img.data[k * 4 + 2] = v; img.data[k * 4 + 3] = 255; }
  x.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function textures() {
  if (TEX) return TEX;
  const N = 256, rnd = (() => { let s = 11; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
  const brushed = new Float32Array(N * N); for (let j = 0; j < N; j++) { let row = rnd(); for (let i = 0; i < N; i++) { row = row * 0.97 + rnd() * 0.03; brushed[j * N + i] = 0.6 * row + 0.4 * rnd() * 0.3; } }
  const frost = new Float32Array(N * N).map(() => rnd());
  const knurl = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = Math.abs(((i + j) % 16) - 8) / 8, b = Math.abs(((i - j + 1024) % 16) - 8) / 8; knurl[j * N + i] = Math.min(a, b); }
  const machined = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const r = Math.hypot(i - N / 2, j - N / 2); machined[j * N + i] = 0.5 + 0.5 * Math.sin(r * 1.7) * 0.5 + rnd() * 0.15; }
  const mk = (h, s, lo, hi, rep) => { const n = heightToNormal(h, N, s), r = grayTex(h, N, lo, hi); n.repeat.set(rep, rep); r.repeat.set(rep, rep); return { n, r }; };
  TEX = { brushed: mk(brushed, 2.5, 0.22, 0.42, 3), frost: mk(frost, 1.2, 0.4, 0.6, 6), knurl: mk(knurl, 3, 0.3, 0.5, 8), machined: mk(machined, 1.5, 0.15, 0.32, 2) };
  return TEX;
}
const withTex = (m, kind, ns = 0.35) => { const t = textures()[kind]; m.normalMap = t.n; m.normalScale = new THREE.Vector2(ns, ns); m.roughnessMap = t.r; return m; };
const MAT = {
  brass: () => withTex(new THREE.MeshPhysicalMaterial({ color: 0xd6a94e, metalness: 1, roughness: 1, clearcoat: 0.25 }), "brushed"),
  steel: () => withTex(new THREE.MeshPhysicalMaterial({ color: 0xc9ced6, metalness: 1, roughness: 1 }), "machined", 0.25),
  knurl: () => withTex(new THREE.MeshPhysicalMaterial({ color: 0xb8bec8, metalness: 1, roughness: 1 }), "knurl", 0.8),
  wire: () => new THREE.MeshPhysicalMaterial({ color: 0xdfe4ea, metalness: 1, roughness: 0.18 }),
  dark: () => withTex(new THREE.MeshPhysicalMaterial({ color: 0x5b6270, metalness: 0.9, roughness: 1 }), "machined", 0.3),
  blued: () => new THREE.MeshPhysicalMaterial({ color: 0x3557a8, metalness: 1, roughness: 0.25 }),
  copper: () => withTex(new THREE.MeshPhysicalMaterial({ color: 0xd27a45, metalness: 1, roughness: 1 }), "brushed", 0.5),
  white: () => withTex(new THREE.MeshPhysicalMaterial({ color: 0xf2efe8, roughness: 0.45, clearcoat: 0.4 }), "frost", 0.12),
  black: () => withTex(new THREE.MeshPhysicalMaterial({ color: 0x1d1f24, roughness: 0.4, clearcoat: 0.5 }), "frost", 0.12),
  red: () => withTex(new THREE.MeshPhysicalMaterial({ color: 0xc8352e, roughness: 0.45, clearcoat: 0.3 }), "frost", 0.12),
  blue: () => withTex(new THREE.MeshPhysicalMaterial({ color: 0x2a5fc8, roughness: 0.4, clearcoat: 0.5 }), "frost", 0.12),
  orange: () => withTex(new THREE.MeshPhysicalMaterial({ color: 0xf0a030, roughness: 0.45, clearcoat: 0.3 }), "frost", 0.12),
  ink: () => new THREE.MeshPhysicalMaterial({ color: 0x1d3fbf, roughness: 0.3 }),
  ruby: () => new THREE.MeshPhysicalMaterial({ color: 0xd0103a, roughness: 0.08, clearcoat: 1, emissive: 0x300008 }),
  tungsten: () => new THREE.MeshPhysicalMaterial({ color: 0x6a6560, metalness: 1, roughness: 0.4, emissive: 0xff8a2a, emissiveIntensity: 0 }),
  clearPlastic: () => new THREE.MeshPhysicalMaterial({ color: 0xdfe9f5, roughness: 0.15, transparent: true, opacity: 0.45, depthWrite: false }),
  stemGlass: () => new THREE.MeshPhysicalMaterial({ color: 0xe6f4ff, roughness: 0.05, transparent: true, opacity: 0.55, clearcoat: 1, depthWrite: false }),
  green: () => new THREE.MeshBasicMaterial({ color: 0x4dff9a, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }),
  glass: (tint = 0xcfe8ff) => new THREE.MeshPhysicalMaterial({ color: tint, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide, clearcoat: 1, clearcoatRoughness: 0.03, ior: 1.5, specularIntensity: 1, envMapIntensity: 1.6 }),
};

export class Kit {
  constructor() { this.root = new THREE.Group(); this.parts = {}; this.housing = []; this.housingIds = new Set(); this.cache = {}; this.flows = []; }
  flow({ pts, c0 = 0x5fb8ff, c1 = null, n = 22, speed = 0.3, size = 0.018, parent = this.root, active = () => 1, colorAt = null }) {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const geo = new THREE.ConeGeometry(size * 0.55, size * 1.9, 10); geo.rotateX(Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false });
    const im = new THREE.InstancedMesh(geo, mat, n); im.raycast = () => {}; im.frustumCulled = false; im.renderOrder = 30; im.userData.flow = true;
    for (let i = 0; i < n; i++) im.setColorAt(i, new THREE.Color(c0));
    parent.add(im); this.flows.push({ curve, im, n, speed, active, colorAt, ca: new THREE.Color(c0), cb: new THREE.Color(c1 ?? c0), len: curve.getLength() });
  }
  updateFlows(mt, rt, show) {
    const d = new THREE.Object3D(), Z = new THREE.Vector3(0, 0, 1), c = new THREE.Color();
    const fdt = clamp(rt - (this._rt ?? rt), 0, 0.1); this._rt = rt;
    for (const f of this.flows) {
      const a0 = show ? clamp(f.active(mt), 0, 1) : 0; f.a = f.a === undefined ? a0 : f.a + (a0 - f.a) * Math.min(1, fdt * 12); const a = f.a;
      f.im.visible = a > 0.01; if (!f.im.visible) continue; f.im.material.opacity = 0.92 * a;
      for (let i = 0; i < f.n; i++) {
        const u = (((i / f.n) + (rt * f.speed) / f.len) % 1 + 1) % 1;
        d.position.copy(f.curve.getPointAt(u)); d.quaternion.setFromUnitVectors(Z, f.curve.getTangentAt(u)); d.scale.setScalar(0.06 + 1.14 * Math.pow(Math.sin(u * Math.PI), 0.5)); d.updateMatrix();
        f.im.setMatrixAt(i, d.matrix); if (f.colorAt) f.colorAt(u, c); else c.copy(f.ca).lerp(f.cb, u); f.im.setColorAt(i, c);
      }
      f.im.instanceMatrix.needsUpdate = true; f.im.instanceColor.needsUpdate = true;
    }
  }
  group(id, parent = this.root, housing = false) {
    if (!this.parts[id]) { const g = new THREE.Group(); g.userData.part = id; parent.add(g); this.parts[id] = { obj: g, meshes: [] }; if (housing) this.housingIds.add(id); }
    return this.parts[id].obj;
  }
  mat(id, key, arg) {
    const k = id + ":" + key + ":" + (arg ?? "");
    if (!this.cache[k]) {
      const m = MAT[key](arg); m.userData.baseEmissive = m.emissive ? m.emissive.clone() : null; m.userData.baseEI = m.emissiveIntensity ?? 0;
      if (key === "glass" || key === "wire") { m.userData.housing = true; m.userData.hk = key === "wire" ? 4 : 0.75; this.housing.push(m); }
      this.cache[k] = m;
    }
    return this.cache[k];
  }
  add(id, geo, key, parent, arg) {
    const g = parent || this.group(id);
    const m = new THREE.Mesh(geo, this.mat(id, key, arg)); m.userData.part = id; g.add(m); this.parts[id].meshes.push(m);
    if (key === "glass" || key === "wire") m.renderOrder = 10;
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
  const r1 = Math.max(hole * 2.2, r * 0.22), r2 = rf - Math.max(m * 1.2, r * 0.1), sp = 0.16 + 0.5 / windows;
  for (let i = 0; i < windows && r2 > r1 + 0.004; i++) { const a0 = (i / windows) * TAU + sp, a1 = ((i + 1) / windows) * TAU - sp; const h = new THREE.Path(); h.absarc(0, 0, r2, a0, a1, false); h.absarc(0, 0, r1, a1, a0, true); h.closePath(); s.holes.push(h); }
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
  // v13: rocker with a spring plunger that rides over a seesaw contact leaf (over-centre snap action)
  for (const m of hs.children) if (m.material && m.material.transparent) { m.material.opacity = 0.12; m.material.userData.hk = 0.35; }
  const rk = new THREE.Group(); rk.position.z = 0.05; K.group("rocker", sw).add(rk);
  const pg = new THREE.BoxGeometry(0.11, 0.22, 0.03, 1, 12, 1); { const p = pg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, p.getZ(i) + 0.03 - 1.2 * y * y); } pg.computeVertexNormals(); }
  K.add("rocker", pg, "white", rk).position.z = 0.025;
  const pin = K.add("rocker", cyl(0.008, 0.14, 16), "steel", rk); pin.rotation.z = Math.PI / 2;
  const BAR = 0.024; // plunger barrel length (rocker lug)
  const barrel = K.add("rocker", cyl(0.019, BAR, 24), "white", rk); barrel.rotation.x = Math.PI / 2; barrel.position.z = -BAR / 2;
  const anchor = K.add("rocker", cyl(0.004, 0.05, 12), "steel", rk); anchor.rotation.z = Math.PI / 2; anchor.position.z = -BAR; // spring anchor pin
  const springM = K.add("rocker", helix(0.0135, 0.06, 7, 0.0024), "steel", rk, "spring"); springM.rotation.x = -Math.PI / 2; springM.position.z = -BAR;
  const springMat = springM.material; const sBase = springMat.color.clone(), sHot = new THREE.Color(0xffa030);
  const TIPR = 0.012, tip = K.add("rocker", new THREE.SphereGeometry(TIPR, 20, 14), "steel", rk);
  const tipPin = K.add("rocker", cyl(0.0035, 0.045, 12), "steel", rk); tipPin.rotation.z = Math.PI / 2;
  // seesaw contact leaf: an inverted V of springy copper balanced on a fulcrum pin
  const FZ = -0.075, APEX = 0.016, SLOPE = 0.5, ARM = 0.12, LT = 0.006;
  const leafG = new THREE.Group(); leafG.position.z = FZ; K.group("leaf", sw).add(leafG);
  for (const sg of [-1, 1]) K.add("leaf", bar(new THREE.Vector3(0, 0, APEX), new THREE.Vector3(0, sg * ARM, APEX - ARM * SLOPE), 0.034, LT), "copper", leafG);
  const RY = 0.108, rivZ = APEX - RY * SLOPE - LT / 2 - 0.003;
  const riv = K.add("leaf", cyl(0.011, 0.006, 20), "steel", leafG); riv.rotation.x = Math.PI / 2; riv.position.set(0, RY, rivZ);
  const PHI_OPEN = 0.15, PHI_CLOSED = -0.035;
  const term = K.group("terminals", sw);
  for (const s of [-1, 1]) { const t = K.add("terminals", cyl(0.02, 0.03, 24), "brass", term); t.rotation.z = Math.PI / 2; t.position.set(0.125, s * 0.1, -0.06); }
  K.add("terminals", box(0.13, 0.02, 0.01), "brass", term).position.set(0.06, 0.11, -0.115);
  const fcY = RY * Math.cos(PHI_CLOSED) - rivZ * Math.sin(PHI_CLOSED), fcZ = FZ + RY * Math.sin(PHI_CLOSED) + rivZ * Math.cos(PHI_CLOSED) - 0.003 - 0.005;
  const fc = K.add("terminals", cyl(0.012, 0.01, 20), "steel", term); fc.rotation.x = Math.PI / 2; fc.position.set(0, fcY, fcZ);
  K.add("terminals", box(0.03, 0.02, 0.012), "brass", term).position.set(0, fcY, fcZ - 0.011);
  const ful = K.add("terminals", cyl(0.0055, 0.06, 16), "steel", term); ful.rotation.z = Math.PI / 2; ful.position.set(0, 0, FZ + APEX - LT / 2 - 0.0055); // dead-centre fulcrum pin
  K.add("terminals", box(0.05, 0.016, 0.03), "brass", term).position.set(0, 0, FZ + APEX - LT / 2 - 0.026);
  const dcl = new THREE.Mesh(box(0.0012, 0.0012, 0.125), new THREE.MeshBasicMaterial({ color: 0xff5a36, transparent: true, opacity: 0.55, depthWrite: false })); dcl.position.set(0.02, 0, (0.05 + FZ) / 2 + 0.005); dcl.raycast = () => {}; sw.add(dcl); // dead-centre line
  const spark = glowSprite("rgba(190,225,255,1)"); spark.position.set(0, fcY, fcZ + 0.008); spark.scale.setScalar(0.07); spark.material.opacity = 0; spark.material.depthTest = false; spark.renderOrder = 5; sw.add(spark);
  const sparkL = new THREE.PointLight(0x9fd0ff, 0, 0.5, 2); sparkL.position.copy(spark.position); sw.add(sparkL);
  const wires = K.group("wires");
  K.add("wires", tube([[bx + 0.04, -0.5, 0], [bx + 0.15, -0.55, 0.02], [0.2, -0.45, 0], [0.48, -0.25, -0.06], [0.52, -0.08, -0.06]], 0.009), "red", wires);
  K.add("wires", tube([[bx - 0.02, -0.4, 0.08], [bx + 0.1, -0.5, 0.1], [0.3, -0.5, 0.06], [0.55, -0.2, -0.04], [0.52, 0.12, -0.06]], 0.009), "black", wires);
  for (const s of [-1, 1]) { const b = K.add("switchHousing", cyl(0.016, 0.03, 24), "glass", hs, 0xf4f8ff); b.rotation.x = Math.PI / 2; b.position.set(0, s * 0.19, 0.06); const sc = K.add("switchHousing", cyl(0.012, 0.006, 24), "steel", hs); sc.rotation.x = Math.PI / 2; sc.position.set(0, s * 0.19, 0.083); K.add("switchHousing", box(0.018, 0.003, 0.003), "dark", hs).position.set(0, s * 0.19, 0.087); }
  for (const s of [-1, 1]) { const sl = K.add("terminals", box(0.003, 0.03, 0.006), "dark", term); sl.position.set(0.141, s * 0.1, -0.06); }
  let flowOn = 0;
  K.flow({ pts: [[0.52, 0.12, -0.06], [0.55, -0.2, -0.04], [0.3, -0.5, 0.06], [bx + 0.1, -0.5, 0.1], [bx - 0.02, -0.4, 0.08], [bx - 0.04, -0.2, 0], [bx - 0.06, 0.1, 0], [bx - 0.07, 0.3, 0], [bx, 0.36, 0.012], [bx + 0.07, 0.3, 0], [bx + 0.05, 0.0, 0], [bx + 0.02, -0.47, 0], [bx + 0.15, -0.55, 0.02], [0.2, -0.45, 0], [0.48, -0.25, -0.06], [0.52, -0.08, -0.06]], c0: 0xffe066, c1: 0xffa53a, n: 40, speed: 0.32, size: 0.02, active: () => flowOn });
  // v18: 6-step 36 s over-center snap timing (preserves v13 spring physics)
  const A = 0.3, T1 = 0.4, TC1 = 6.25, TC2 = 33.0, SNAP = 0.18;
  const rockerAt = (p) => p < T1 ? -A : p < TC1 ? lerp(-A, 0, sm((p - T1) / (TC1 - T1)) * 0.6 + ((p - T1) / (TC1 - T1)) * 0.4) : p < TC1 + SNAP ? lerp(0, A, sm((p - TC1) / SNAP)) : p < 30.3 ? A : p < TC2 ? lerp(A, 0, sm((p - 30.3) / (TC2 - 30.3)) * 0.6 + ((p - 30.3) / (TC2 - 30.3)) * 0.4) : p < TC2 + SNAP ? lerp(0, -A, sm((p - TC2) / SNAP)) : -A;
  const leafAt = (p) => p < TC1 ? PHI_OPEN : p < TC2 ? lerp(PHI_OPEN, PHI_CLOSED, sm((p - TC1) / 0.08)) : lerp(PHI_CLOSED, PHI_OPEN, sm((p - TC2) / 0.08));
  const topZ = (yl) => APEX + LT / 2 - Math.min(Math.abs(yl), ARM) * SLOPE;
  function reach(th, phi) {
    const f = (d) => { const y = d * Math.sin(th), z = 0.05 - d * Math.cos(th) - FZ; const yl = y * Math.cos(phi) + z * Math.sin(phi), zl = -y * Math.sin(phi) + z * Math.cos(phi); return zl - topZ(yl); };
    let lo = 0.05, hi = 0.2; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (f(m) > TIPR) lo = m; else hi = m; } return lo;
  }
  const lb = [
    mkLabel(K.root, "1 COMPRESS SPRING", "#ff9820", 0.56, 0.16, 0.16, 0.30),
    mkLabel(K.root, "2 SNAP CLOSED!", "#3ae07a", 0.56, 0.16, 0.16, 0.30),
    mkLabel(K.root, "3 CURRENT FLOWS", "#ffe066", 0.08, -0.32, 0.15, 0.34),
    mkLabel(K.root, "4 2500 °C FILAMENT", "#ff7a10", bx, 0.68, 0.1, 0.36),
    mkLabel(K.root, "5 WHITE-HOT + ARGON", "#ffe866", bx, 0.68, 0.1, 0.38),
    mkLabel(K.root, "6 SNAP OFF · QUENCH", "#e05a5a", 0.56, 0.16, 0.16, 0.32),
  ];
  const hud = makeBulbHud();
  const CAMS = [
    [[0.52, -0.02, 0.02], 0.32, [3.2, 1.1, 2.4]],
    [[0.52, -0.02, 0.02], 0.30, [3.2, 1.1, 2.4]],
    [[0.08, -0.15, 0.02], 0.62, [0.4, 0.5, 1.6]],
    [[bx, 0.24, 0.02], 0.38, [0.6, 0.35, 1.4]],
    [[bx, 0.22, 0.02], 0.44, [0.5, 0.35, 1.5]],
    [[0.52, -0.02, 0.02], 0.32, [3.2, 1.1, 2.4]],
  ];
  let lastL = -1;
  return { K, closeup: "leaf", closeDir: [4.3, 1.5, 3.4], steps: BLB_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { glass: [-0.15, 0.35, 0], filament: [-0.15, 0.22, 0.12], stem: [-0.15, 0.08, 0.2], base: [-0.15, -0.25, 0], switchHousing: [0.15, 0, 0.35], rocker: [0.15, 0, 0.22], leaf: [0.15, 0, 0.0], terminals: [0.3, 0, -0.15], wires: [0, -0.2, 0] },
    animate(t) {
    const p = ((t % BLB_T) + BLB_T) % BLB_T, ph = stepIdx(BLB_STEPS, p), th = rockerAt(p), phi = leafAt(p);
    rk.rotation.x = th; leafG.rotation.x = phi;
    const d = reach(th, phi), L = Math.max(0.012, d - TIPR - BAR);
    if (Math.abs(L - lastL) > 0.0002) { springM.geometry.dispose(); springM.geometry = helix(0.0135, L, 7, 0.0024); lastL = L; }
    tip.position.z = -(d - TIPR); tipPin.position.z = -(BAR + L);
    const comp = 1 - Math.min(1, Math.abs(th) / A);
    if (!springMat.userData.hl) { const h = Math.pow(comp, 2.2); springMat.color.copy(sBase).lerp(sHot, h); springMat.emissive.set(0xff7a10); springMat.emissiveIntensity = h * 1.4; }
    const ds = Math.min(p >= TC1 ? p - TC1 : 9, p >= TC2 ? p - TC2 : 9), sk = ds < 0.45 ? Math.exp(-ds / 0.12) : 0;
    spark.material.opacity = sk; spark.scale.setScalar(0.05 + 0.12 * sk); sparkL.intensity = sk * 1.8;
    flowOn = p >= TC1 && p < TC2 ? 1 : 0;
    const temp = blbTemp(p), glowV = Math.max(0, (temp - 300) / 2200);
    const fm = fil.material; if (!fm.userData.hl) { fm.emissive.set(glowV > 0.7 ? 0xffd060 : 0xff7a20); fm.emissiveIntensity = glowV * 7.5; }
    light.intensity = glowV * 2.4; glow.material.opacity = glowV * 0.95;
    fadeLb(lb, ph);
    hud.draw(p);
  } };
}

// =============== 2. Rotary telephone ===============
function buildPhone() {
  const K = new Kit(), S = 1.3;
  const prof = [[-0.3, 0], [0.3, 0], [0.26, 0.12], [0.12, 0.3], [-0.22, 0.32], [-0.3, 0.2]].map(([z, y]) => new THREE.Vector2(z * S, y * S));
  const sg = extrude(new THREE.Shape(prof), 0.62, 0.03); sg.rotateY(-Math.PI / 2);
  const shellM = K.add("shell", sg, "glass", K.group("shell", K.root, true), 0xfff0f0); shellM.material.side = THREE.FrontSide; shellM.material.userData.hk = 0.4; shellM.material.envMapIntensity = 1.2;
  // dial
  const face = new THREE.Vector3(0, 0.21 * S, 0.19 * S), ang = Math.atan2(0.14, 0.18);
  const dial = new THREE.Group(); dial.position.copy(face).add(new THREE.Vector3(0, Math.sin(ang), Math.cos(ang)).multiplyScalar(0.03)); dial.rotation.x = -ang; K.root.add(dial);
  const wheelP = K.group("wheel", dial);
  { const c = document.createElement("canvas"); c.width = c.height = 512; const x = c.getContext("2d"); x.fillStyle = "#f4f1ea"; x.fillRect(0, 0, 512, 512); x.fillStyle = "#1d1f24"; x.font = "bold 46px Arial"; x.textAlign = "center"; x.textBaseline = "middle";
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"].forEach((d, i) => { const a = Math.PI / 3 + (i / 10) * (TAU * 0.8); x.fillText(d, 256 + 190 * Math.cos(a), 256 - 190 * Math.sin(a)); });
    x.strokeStyle = "#c8352e"; x.lineWidth = 6; x.beginPath(); x.arc(256, 256, 120, 0, TAU); x.stroke();
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const np = new THREE.Mesh(new THREE.CircleGeometry(0.125, 64), new THREE.MeshPhysicalMaterial({ map: tx, roughness: 0.5, clearcoat: 0.4 })); np.userData.part = "wheel"; wheelP.add(np); K.parts.wheel.meshes.push(np); np.material.userData.base = null; }
  const wheel = new THREE.Group(); wheel.position.z = 0.01; wheelP.add(wheel);
  const ws = new THREE.Shape(); ws.absarc(0, 0, 0.135, 0, TAU, false); const wh = new THREE.Path(); wh.absarc(0, 0, 0.05, 0, TAU, true); ws.holes.push(wh);
  for (let i = 0; i < 10; i++) { const a = Math.PI / 3 + (i / 10) * (TAU * 0.8); const h = new THREE.Path(); h.absarc(0.095 * Math.cos(a), 0.095 * Math.sin(a), 0.018, 0, TAU, true); ws.holes.push(h); }
  K.add("wheel", extrude(ws, 0.008, 0.002, 24), "steel", wheel);
  K.add("wheel", cyl(0.045, 0.012, 48), "white", wheel).rotation.x = Math.PI / 2;
  const stop = K.add("wheel", new THREE.TorusGeometry(0.035, 0.005, 10, 24, Math.PI * 0.9), "steel", wheelP); stop.position.set(0.15 * Math.cos(-0.5), 0.15 * Math.sin(-0.5), 0.02); stop.rotation.z = -0.5 + Math.PI * 0.55;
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
{ const base = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.42, 0.12, 0.05), new THREE.Vector3(-0.5, 0.15, 0.18), new THREE.Vector3(-0.45, 0.32, 0.2), new THREE.Vector3(-0.33, 0.5, 0.0)]); const pts = []; for (let i = 0; i <= 900; i++) { const s = i / 900, P = base.getPointAt(s), T = base.getTangentAt(s); const n1 = new THREE.Vector3().crossVectors(T, new THREE.Vector3(0, 1, 0.3)).normalize(), n2 = new THREE.Vector3().crossVectors(T, n1); const a = s * TAU * 45; pts.push(P.clone().addScaledVector(n1, 0.014 * Math.cos(a)).addScaledVector(n2, 0.014 * Math.sin(a))); } K.add("handset", new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 1800, 0.0032, 6, false), "black", K.group("handset")); }
  const arc = []; for (let i = 0; i <= 24; i++) { const a = -0.3 + (i / 24) * 4.6; arc.push([0.16 * Math.cos(a), 0.16 * Math.sin(a), 0.03]); }
  let phNow = 0;
  K.flow({ pts: arc, c0: 0xffd27a, n: 16, speed: 0.25, parent: dial, active: () => (phNow === 2 || phNow === 3 ? 1 : 0) });
  K.flow({ pts: [[-0.02, 0.2, -0.1], [-0.15, 0.13, -0.1]], c0: 0xffa040, n: 6, speed: 0.2, active: () => (phNow === 4 ? 1 : 0) });
  K.flow({ pts: [[0.02, 0.2, -0.1], [0.15, 0.13, -0.1]], c0: 0xffa040, n: 6, speed: 0.2, active: () => (phNow === 4 ? 1 : 0) });
  K.flow({ pts: [[-0.27, topY + 0.18, -0.1], [0, topY + 0.26, -0.1], [0.27, topY + 0.18, -0.1]], c0: 0x3ae07a, n: 10, speed: 0.25, size: 0.018, active: () => (phNow === 5 ? 1 : 0) });
  const lb = [
    mkLabel(K.root, "1 LIFT · 48V LOOP", "#3ae07a", 0, topY + 0.34, -0.1, 0.34),
    mkLabel(K.root, "2 WIND SPRING", "#5fb8ff", 0, 0.45, 0.36, 0.30),
    mkLabel(K.root, "3 GOVERNOR 10/s", "#ff9820", 0.22, 0.36, 0.26, 0.32),
    mkLabel(K.root, "4 5 DC PULSES", "#ffe066", -0.18, 0.26, 0.26, 0.30),
    mkLabel(K.root, "5 BELL RINGING", "#ff8a3a", 0, 0.28, -0.25, 0.30),
    mkLabel(K.root, "6 VOICE ↔ CURRENT", "#3ae07a", 0, topY + 0.34, -0.1, 0.34),
  ];
  const hud = makePhoneHud();
  const CAMS = [
    [[0, topY + 0.05, -0.1], 0.55, [0.45, 0.45, 1.3]],
    [[0, 0.28, 0.22], 0.42, [0.35, 0.45, 1.3]],
    [[0.12, 0.24, 0.14], 0.36, [0.85, 0.4, 1.1]],
    [[-0.08, 0.20, 0.16], 0.34, [-0.6, 0.35, 1.2]],
    [[0, 0.16, -0.16], 0.48, [0.5, 0.65, -1.2]],
    [[0, topY + 0.1, -0.1], 0.52, [0.35, 0.35, 1.3]],
  ];
  return { K, closeup: "governor", steps: PH_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { shell: [0, -0.3, -0.1], handset: [0, 0.35, 0], diaphragm: [0, 0.25, 0.15], wheel: [0, 0.12, 0.35], mainSpring: [0, 0.08, 0.22], governor: [0.25, 0.05, 0.15], pulse: [-0.2, 0.05, 0.15], ringer: [0, 0, -0.3], clapper: [0, 0.15, -0.1], bells: [0, -0.05, 0.1], hook: [0, 0.2, -0.15] },
    animate(t) {
    const p = ((t % PH_T) + PH_T) % PH_T, ph = stepIdx(PH_STEPS, p); phNow = ph;
    // Handset up during steps 1..4 and step 6 (rests briefly during ringing step 5 or stays lifted for call)
    const lift = p < 1.2 ? sm(p / 1.2) : p < 24.0 ? 1 : p < 24.8 ? 1 - sm((p - 24.0) / 0.8) : p < 30.0 ? 0 : p < 31.0 ? sm((p - 30.0) / 1.0) : p < 35.0 ? 1 : 1 - sm((p - 35.0) / 1.0);
    hm.position.y = topY + 0.085 + lift * 0.15; hm.rotation.z = lift * 0.14;
    plungers.forEach((pl) => (pl.position.y = topY + lift * 0.032));
    // Dial angle: wind in step 2 (6..12), steady governor return in step 3 (12..18), 5-pulse return in step 4 (18..24)
    const full = TAU * 0.52;
    let wa = 0, spin = 0;
    if (p >= 6 && p < 12) wa = full * sm((p - 6.3) / 4.8);
    else if (p >= 12 && p < 18) { const u = clamp((p - 12.2) / 5.4, 0, 1); wa = full * (1 - u); spin = (p - 12.2) * 18; }
    else if (p >= 18 && p < 24) { const u = clamp((p - 18.2) / 5.4, 0, 1); wa = full * (1 - u); spin = (p - 18.2) * 18; }
    wheel.rotation.z = -wa; g1.rotation.z = -wa;
    g2.rotation.z = spin * 0.45; g3.rotation.z = -spin * 1.6; fly.rotation.z = 0;
    // Cam opens contact leafB 5 crisp times during step 4 (synced with 2D square wave!)
    let open = 0;
    if (p >= 18.2 && p < 23.6) {
      const u = (p - 18.2) / 5.4;
      camG.rotation.z = u * TAU * 0.5;
      for (let k = 0; k < 5; k++) { const s = 0.08 + k * 0.17; if (u >= s && u < s + 0.1) open = 1; }
    } else if (p >= 12.2 && p < 17.6) {
      camG.rotation.z = ((p - 12.2) / 5.4) * TAU * 0.5;
      open = Math.max(0, Math.cos(camG.rotation.z * 10)) * 0.6;
    }
    leafB.position.x = -0.016 + open * 0.008;
    const ringing = ph === 4 && ((p - 24) % 1.5) < 1.1;
    const sw = ringing ? Math.sin(TAU * 9 * p) : 0;
    clap.rotation.z = 0.45 * Math.sign(sw) * Math.min(1, Math.abs(sw) * 1.6);
    bells.forEach((b, i) => (b.rotation.z = ringing ? 0.025 * Math.sin(TAU * 23 * p + i) : 0));
    fadeLb(lb, ph);
    hud.draw(p);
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
K.add("key", box(0.6, 0.016, 0.006), "dark", keyG).position.set(-0.04, -0.035, zP + 0.0145);
  K.add("key", box(0.6, 0.012, 0.006), "dark", keyG).position.set(-0.04, 0.015, zP - 0.0145);
  const clip = new THREE.TorusGeometry(R - 0.01, 0.006, 8, 48, TAU * 0.85); clip.rotateY(Math.PI / 2); K.add("plug", clip, "blued", plugG).position.x = -L / 2 + 0.01;
  const kw = K.add("plug", box(0.02, 0.2, 0.034), "dark", plugG); kw.position.set(L / 2 + 0.035, 0.0, zP);
  xs.forEach((x) => { const ch = cyl(0.027, chTop - R, 24, 0.027, true); const c = K.add("housing", ch, "glass", hg); c.position.set(x, R + (chTop - R) / 2, zP); });
  const rest = -0.035;
  let lkPh = 0;
  K.flow({ pts: [[0.9, -0.2, zP], [0.45, -0.2, zP]], c0: 0x5fb8ff, n: 6, speed: 0.25, size: 0.03, active: () => (lkPh === 2 ? 1 : 0) });
  const rarc = []; for (let i = 0; i <= 16; i++) { const a = Math.PI / 2 - (i / 16) * Math.PI / 2; rarc.push([L / 2 + 0.08, 0.28 * Math.sin(a), 0.28 * Math.cos(a)]); }
  K.flow({ pts: rarc, c0: 0xffd27a, n: 8, speed: 0.25, size: 0.03, active: () => (lkPh === 4 ? 1 : 0) });
  K.flow({ pts: [[-L / 2 - 0.04, -0.4, 0.3], [-L / 2 - 0.04, -0.4, -0.05]], c0: 0x4dff9a, n: 6, speed: 0.2, size: 0.03, active: () => (lkPh === 5 ? 1 : 0) });
  const lb = [
    mkLabel(K.root, "1 PINS BLOCK PLUG", "#e05a5a", 0, 0.56, zP, 0.38),
    mkLabel(K.root, "2 WRONG KEY JAMMED", "#e05a5a", 0, 0.56, zP, 0.40),
    mkLabel(K.root, "3 BITTING LIFTS PINS", "#5fb8ff", 0.22, 0.56, zP, 0.40),
    mkLabel(K.root, "4 SHEAR LINE ALIGNED ✓", "#3ae07a", 0, 0.56, zP, 0.42),
    mkLabel(K.root, "5 PLUG & CAM TURN", "#ffe066", 0.1, 0.56, zP, 0.38),
    mkLabel(K.root, "6 DEADBOLT RETRACTS", "#3ae07a", -0.36, -0.05, 0.16, 0.38),
  ];
  const hud = makeLockHud();
  const CAMS = [
    [[0, 0.18, zP], 0.52, [0.1, 0.25, 1.5]],
    [[0.05, 0.18, zP], 0.52, [0.15, 0.25, 1.5]],
    [[0.15, 0.12, zP], 0.62, [0.35, 0.25, 1.5]],
    [[0, 0.18, zP], 0.48, [0.05, 0.2, 1.5]],
    [[0.05, 0.1, zP], 0.58, [0.65, 0.35, 1.4]],
    [[-0.32, -0.14, 0.05], 0.54, [-0.55, 0.3, 1.4]],
  ];
  return { K, closeup: "keyPins", steps: LK_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { housing: [0, 0.35, -0.25], key: [0.45, -0.15, 0.1], plug: [0, -0.25, 0], keyPins: [0, 0.05, 0.25], driverPins: [0, 0.25, 0.25], springs: [0, 0.45, 0.25], shear: [0, 0, 0], cam: [-0.25, -0.1, 0], bolt: [-0.25, -0.25, 0.1] },
    animate(t) {
    const p = ((t % LK_T) + LK_T) % LK_T, ph = stepIdx(LK_STEPS, p); lkPh = ph;
    // Step 1 (0-6): no key; Step 2 (6-12): wrong key slides in and jams; Step 3 (12-18): right key inserts; Step 4 (18-24): aligned; Step 5 (24-30): rotates; Step 6 (30-36): bolt retracts & re-locks
    const insWrong = ph === 1 ? sm((p - 6.4) / 2.2) * (1 - sm((p - 10.8) / 1.0)) : 0;
    const insRight = ph === 2 ? sm((p - 12.4) / 4.8) : (ph >= 3 && p < 33.8) ? 1 : p >= 33.8 ? 1 - sm((p - 33.8) / 1.8) : 0;
    const ins = Math.max(insWrong, insRight);
    const d = (1 - ins) * 0.78; keyG.position.x = d;
    const rot = ph === 4 ? sm((p - 24.4) / 4.5) : ph === 5 ? (p < 32.8 ? 1 : 1 - sm((p - 32.8) / 1.2)) : 0;
    const jam = ph === 1 && insWrong > 0.7 ? Math.sin(p * 24) * 0.045 : 0;
    rotor.rotation.x = -rot * Math.PI / 2 + jam;
    xs.forEach((x, i) => {
      let bot;
      if (ph === 1) {
        // wrong key lifts pins to mismatched heights (straddling shear line!)
        const wrongTarget = hs[i] + (LK_WRONG[i] - LK_HS[i]) * 0.11;
        bot = lerp(rest, wrongTarget, insWrong);
      } else {
        const e = edgeY(x - d); bot = e === null ? rest : Math.max(rest, e);
      }
      keyPins[i].position.y = bot;
      const dBot = rot > 0.001 ? R : bot + (R - hs[i]);
      drivers[i].position.y = dBot;
      const top = dBot + 0.1; springs[i].position.y = top; springs[i].scale.y = Math.max(0.02, chTop - top);
    });
    const aligned = (ph === 3 || ph === 4 || (ph === 5 && p < 33.8)) ? 1 : 0;
    shear.material.opacity = aligned ? 0.72 : (ph === 1 ? 0.42 : 0.22);
    shear.material.color.set(aligned ? 0x4dff9a : (ph === 1 ? 0xe05a5a : 0x7fa0b0));
    bolt.position.z = lerp(0.2, -0.1, rot);
    fadeLb(lb, ph);
    hud.draw(p);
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
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; const f = K.add("plunger", box(0.006, 0.12, 0.006), "blue", plG); f.position.set(Math.sin(a) * 0.031, 0.48, Math.cos(a) * 0.031); f.rotation.y = a; }
  K.add("barrel", lathe([[0.012, -0.625], [0.02, -0.6], [0.04, -0.54], [0.056, -0.47], [0.057, -0.455], [0.05, -0.455]], 64), "steel", bg);
  const grip = K.add("barrel", cyl(0.06, 0.16, 64, 0.06, true), "knurl", bg); grip.position.y = -0.36; grip.material.transparent = true; grip.material.opacity = 0.55; grip.material.depthWrite = false;
  let pnPh = 0;
  K.flow({ pts: [[0, 0.75, 0], [0, 0.58, 0]], c0: 0x5fb8ff, n: 5, speed: 0.25, size: 0.03, active: () => (pnPh === 0 || pnPh === 4 ? 1 : 0) });
  K.flow({ pts: [[0.09, -0.48, 0], [0.09, -0.34, 0]], c0: 0x4dff9a, n: 5, speed: 0.2, size: 0.025, active: () => (pnPh === 2 || pnPh === 5 ? 1 : 0) });
  const lb = [
    mkLabel(K.root, "1 PRESS PLUNGER", "#5fb8ff", 0.22, 0.48, 0.08, 0.34),
    mkLabel(K.root, "2 CAM STEPS PAST RIB", "#ff9820", 0.24, 0.28, 0.08, 0.38),
    mkLabel(K.root, "3 LOCKED OUT (SHALLOW)", "#3ae07a", 0.25, 0.26, 0.08, 0.40),
    mkLabel(K.root, "4 CARBIDE BALL WRITES", "#5fb8ff", 0.24, -0.56, 0.08, 0.40),
    mkLabel(K.root, "5 PRESS AGAIN", "#ff9820", 0.22, 0.48, 0.08, 0.32),
    mkLabel(K.root, "6 RETRACT (DEEP GROOVE)", "#3ae07a", 0.25, 0.26, 0.08, 0.40),
  ];
  const hud = makePenHud();
  const CAMS = [
    [[0, 0.32, 0], 0.42, [0.8, 0.2, 1.3]],
    [[0, 0.26, 0], 0.34, [0.9, 0.15, 1.3]],
    [[0, 0.24, 0], 0.36, [0.8, 0.15, 1.3]],
    [[0, -0.50, 0], 0.32, [0.8, 0.2, 1.3]],
    [[0, 0.28, 0], 0.38, [0.8, 0.15, 1.3]],
    [[0, 0.15, 0], 0.55, [0.8, 0.15, 1.3]],
  ];
  return { K, closeup: "ratchet", steps: PN_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { barrel: [0.25, 0, 0], plunger: [0, 0.35, 0], thrustCam: [0, 0.22, 0], ratchet: [0, 0.1, 0], ribs: [0.15, 0.1, 0], refill: [-0.15, -0.05, 0], spring: [-0.08, -0.15, 0.1] },
    animate(t) {
    const p = ((t % PN_T) + PN_T) % PN_T, ph = stepIdx(PN_STEPS, p); pnPh = ph;
    let press = 0, hold = 0, rotSteps = 0;
    if (ph === 0) { const u = sm((p - 0.5) / 4.5); press = 0.095 * u; hold = 0; rotSteps = 0.15 * u; }
    else if (ph === 1) { const u = sm((p - 6.4) / 4.5); press = 0.095; hold = 0.06; rotSteps = 0.15 + 0.65 * u; }
    else if (ph === 2) { const u = sm((p - 12.4) / 4.0); press = 0.095 * (1 - u); hold = 0.06; rotSteps = 0.8 + 0.2 * u; }
    else if (ph === 3) { press = 0; hold = 0.06; rotSteps = 1.0; }
    else if (ph === 4) { const u = sm((p - 24.4) / 4.5); press = 0.095 * u; hold = 0.06; rotSteps = 1.0 + 0.8 * u; }
    else { const u = sm((p - 30.4) / 4.2); press = 0.095 * (1 - u); hold = 0.06 * (1 - u); rotSteps = 1.8 + 0.2 * u; }
    const ro = Math.max(press, hold);
    mover.position.y = -ro; top.position.y = -Math.max(press, hold * 0.5);
    ratchet.rotation.y = (TAU / 8) * rotSteps;
    const collar = -0.36 - ro; spr.scale.y = Math.max(0.02, collar - 0.005 - (-0.5));
    fadeLb(lb, ph);
    hud.draw(p);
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
  K.flow({ pts: [[Pb.x, Pb.y, 0.04], [C.x, C.y, 0.04], [P3.x, P3.y, 0.06], [P4.x, P4.y, 0.09], [Pe.x, Pe.y, 0.12], [Pp.x, Pp.y, 0.13], [Pbal.x, Pbal.y, 0.15]], c0: 0xffd27a, c1: 0xff6a3a, n: 28, speed: 0.15, size: 0.022 });
  const lb = [
    mkLabel(K.root, "1 MAINSPRING TORQUE", "#ff9820", Pb.x, Pb.y + 0.26, 0.12, 0.40),
    mkLabel(K.root, "2 ESCAPE WHEEL", "#eab308", Pe.x + 0.14, Pe.y + 0.18, 0.18, 0.36),
    mkLabel(K.root, "3 BALANCE & HAIRSPRING", "#5fb8ff", Pbal.x, Pbal.y + 0.22, 0.22, 0.42),
    mkLabel(K.root, "4 UNLOCK: TICK!", "#3ae07a", Pp.x + 0.16, Pp.y + 0.14, 0.2, 0.34),
    mkLabel(K.root, "5 IMPULSE KICK", "#f59e0b", Pp.x, Pp.y + 0.18, 0.2, 0.34),
    mkLabel(K.root, "6 LOCK: TOCK · STEP", "#3ae07a", Pe.x, Pe.y + 0.2, 0.2, 0.38),
  ];
  const hud = makeClockHud();
  const CAMS = [
    [[Pb.x + 0.1, Pb.y + 0.08, 0.05], 0.58, [0.1, 0.1, 1.5]],
    [[Pe.x, Pe.y, 0.1], 0.42, [0.1, 0.1, 1.5]],
    [[Pbal.x, Pbal.y, 0.14], 0.38, [0.1, 0.1, 1.5]],
    [[Pp.x, Pp.y, 0.12], 0.32, [0.1, 0.1, 1.5]],
    [[Pp.x - 0.05, Pp.y + 0.04, 0.13], 0.32, [0.1, 0.1, 1.5]],
    [[C.x, C.y + 0.08, 0.12], 0.65, [0.1, 0.1, 1.5]],
  ];
  return { K, closeup: "escape", steps: CK_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { case: [0, 0, -0.35], barrel: [-0.2, -0.15, 0.05], train: [0, 0, 0.15], escape: [0.1, 0.1, 0.3], pallet: [0.12, 0.2, 0.4], balance: [-0.1, 0.25, 0.5], hands: [0, 0, 0.65] },
    animate(t) {
    const p = ((t % CK_T) + CK_T) % CK_T, ph = stepIdx(CK_STEPS, p);
    const T = 1.6, theta = 1.7 * Math.cos((TAU * p) / T);
    balG.rotation.z = theta; hair.rotation.z = theta * 0.6; hair.scale.setScalar(1 + 0.04 * Math.sin((TAU * p) / T));
    const s = (p - T / 4) / (T / 2), n = Math.floor(s), f = s - n, k = sm(f / 0.14), par = ((n % 2) + 2) % 2;
    const sign = par ? -1 : 1; palG.rotation.z = 0.13 * lerp(-sign, sign, k);
    const E = (n + 1 + k) * (TAU / 30);
    escG.rotation.z = -E; fourth.rotation.z = E * 0.5; third.rotation.z = -E * 0.2; barrel.rotation.z = E * 0.0167;
    const mA = -E * 0.0667 * 6; minute.rotation.z = mA; center.rotation.z = mA; hour.rotation.z = mA / 12; sec.rotation.z = -E * 0.5 * 2;
    fadeLb(lb, ph);
    hud.draw(p);
  } };
}

export const BUILDERS = { bulb: buildBulb, phone: buildPhone, lock: buildLock, pen: buildPen, clock: buildClock };

export { MAT, gear, gearShape, extrude, helix, spiral, lathe, cyl, box, bar, tube, rbox, thread, glowSprite, sm, lerp, clamp, TAU, Helix };
