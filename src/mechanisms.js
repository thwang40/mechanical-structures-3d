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


// ── v65: auto-sized, non-clipping step labels (same pattern as mkLabel37 / fitLabels37) ──
const LABEL_CAM65 = { cam: null };
function mkLabel65(parent, text, color, x, y, z, w = 0.24) {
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
  s.onBeforeRender = (renderer, scene, cam) => { LABEL_CAM65.cam = cam; };
  parent.add(s); return s;
}
const _lv65 = new THREE.Vector3(), _lr65 = new THREE.Vector3(), _lu65 = new THREE.Vector3();
function fitLabels65(arr, ph) {
  const cam = LABEL_CAM65.cam;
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
  _lr65.set(e[0], e[1], e[2]).normalize(); _lu65.set(e[4], e[5], e[6]).normalize();
  const tanH = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2);
  arr.forEach((l, i) => {
    if (!l.userData.base) l.userData.base = l.position.clone();
    l.position.copy(l.userData.base);
    if (i !== ph) return;
    l.updateWorldMatrix(true, false);
    l.getWorldPosition(_lv65);
    const dist = cam.position.distanceTo(_lv65);
    const wpp = (2 * dist * tanH) / H;
    const aspect = l.userData.aspect || 2.6;
    if (!l.userData.baseScale) l.userData.baseScale = l.scale.clone();
    l.scale.copy(l.userData.baseScale);
    let sw = l.scale.x;
    if (mob) { const want = Math.min(230, (x1 - x0) * 0.62) * wpp; if (sw < want) { const k = want / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; } }
    const maxW = (x1 - x0 - 6) * wpp; if (sw > maxW) { const k = maxW / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; }
    const hw = sw / 2, hh = sw / aspect / 2;
    const p = _lv65.clone().project(cam);
    const sx = (p.x + 1) / 2 * W, sy = (1 - p.y) / 2 * H;
    let dx = 0, dy = 0;
    if (sx - hw / wpp < x0) dx = x0 - (sx - hw / wpp);
    if (sx + hw / wpp > x1) dx = x1 - (sx + hw / wpp);
    if (sy - hh / wpp < y0) dy = (sy - hh / wpp) - y0;
    if (sy + hh / wpp > y1) dy = (sy + hh / wpp) - y1;
    if (dx || dy) {
      const wp = l.parent;
      const a = _lr65.clone().multiplyScalar(dx * wpp).addScaledVector(_lu65, dy * wpp);
      if (wp) { wp.updateWorldMatrix(true, false); const q = wp.getWorldQuaternion(new THREE.Quaternion()).invert(); a.applyQuaternion(q); const sc = wp.getWorldScale(new THREE.Vector3()); a.divide(sc); }
      l.position.add(a);
    }
  });
}
// ── v65 geometry helpers ──
const V65 = (p) => new THREE.Vector3(...p);
// rod between two points (cylinder)
function rod65(K, id, a, b, r, mat, parent, seg = 16, r2 = r) {
  const A = V65(a), B = V65(b), d = new THREE.Vector3().subVectors(B, A);
  const m = K.add(id, cyl(r, d.length(), seg, r2), mat, parent);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  m.position.copy(A).add(B).multiplyScalar(0.5);
  return m;
}
// partial lathe (cutaway shell) with optional wall thickness
function latheArc(pts, seg, phiStart, phiLen) {
  const p = pts.map(([r, y]) => new THREE.Vector2(r, y));
  const g = new THREE.LatheGeometry(p, seg, phiStart, phiLen); g.computeVertexNormals(); return g;
}
// shell profile: outer pts bottom->top, returns closed profile with inner wall (thickness t)
function shellProfile(outer, t) {
  const inner = outer.map(([r, y]) => [Math.max(0.0005, r - t), y]).reverse();
  return [...outer, ...inner];
}
// slotted screw: head + slot (+ shank optional), axis +Y
function screw65(K, id, parent, mat, pos, r = 0.012, h = 0.006, axis = "y", slotMat = "dark") {
  const g = new THREE.Group(); g.position.set(...pos); parent.add(g);
  if (axis === "z") g.rotation.x = Math.PI / 2; else if (axis === "x") g.rotation.z = -Math.PI / 2; else if (axis === "-z") g.rotation.x = -Math.PI / 2;
  K.add(id, lathe([[0, 0], [r * 0.92, 0], [r, h * 0.35], [r, h * 0.8], [r * 0.85, h], [0, h]], 28), mat, g);
  const sl = K.add(id, box(r * 1.9, h * 0.45, r * 0.28), slotMat, g); sl.position.y = h * 0.85;
  return g;
}
// hex nut, axis Y
function hexNut65(K, id, parent, mat, pos, r = 0.014, h = 0.01) {
  const m = K.add(id, new THREE.CylinderGeometry(r, r, h, 6), mat, parent); m.position.set(...pos); return m;
}

// =============== 1. Light bulb & rocker switch ===============
function buildBulb() {
  const K = new Kit(), bx = -0.3;
  const bulbG = new THREE.Group(); bulbG.position.x = bx; K.root.add(bulbG);
  // ---- A60 blown-glass envelope, cut away on the camera side (front-right quadrant removed) so the filament & stem are visible ----
  const glassG = K.group("glass", bulbG, true);
  const envOuter = [[0.088, -0.175], [0.092, -0.13], [0.1, -0.08], [0.13, -0.02], [0.19, 0.06], [0.235, 0.15], [0.258, 0.25], [0.262, 0.33], [0.25, 0.42], [0.215, 0.5], [0.15, 0.555], [0.07, 0.585], [0.001, 0.592]];
  const envProf = shellProfile(envOuter, 0.006);
  const glassBack = K.add("glass", latheArc(envProf, 64, Math.PI * 0.95, Math.PI * 1.55), "glass", glassG, 0xeaf4ff);
  glassBack.material.side = THREE.DoubleSide;
  // cut edges of the glass (rim showing wall thickness)
  for (const a of [Math.PI * 0.95, Math.PI * 0.95 + Math.PI * 1.55]) {
    const rim = envProf.map(([r, y]) => new THREE.Vector3(r * Math.sin(a), y, r * Math.cos(a)));
    const rg = new THREE.BufferGeometry().setFromPoints(rim);
    const ln = new THREE.Line(rg, new THREE.LineBasicMaterial({ color: 0xbfe0ff, transparent: true, opacity: 0.8 })); ln.raycast = () => {}; glassG.add(ln);
  }
  // ---- E27 brass screw base: rolled thread, black vitrite insulator, soldered centre contact ----
  const base = K.group("base", bulbG);
  K.add("base", thread(0.088, 0.24, 0.0545, 0.012), "brass", base).position.y = -0.29;
  K.add("base", cyl(0.086, 0.24, 48), "brass", base).position.y = -0.29;
  { const hp = []; for (let i = 0; i <= 260; i++) { const t = i / 260, a = t * 4.4 * TAU; hp.push([0.094 * Math.cos(a), -0.405 + t * 0.235, 0.094 * Math.sin(a)]); } K.add("base", tube(hp, 0.006, 520), "brass", base); }
  K.add("base", lathe([[0.088, -0.172], [0.094, -0.168], [0.094, -0.158], [0.086, -0.155]], 48), "brass", base); // rolled top rim gripping the glass neck
  K.add("base", lathe([[0.086, -0.41], [0.08, -0.425], [0.066, -0.432]], 48), "brass", base);
  K.add("base", lathe([[0.066, -0.43], [0.062, -0.45], [0.05, -0.462], [0.034, -0.466]], 48), "black", base); // vitrite glass insulator
  K.add("base", lathe([[0, -0.49], [0.026, -0.488], [0.034, -0.478], [0.032, -0.466], [0, -0.464]], 40), "steel", base); // soldered bottom contact
  K.add("base", new THREE.SphereGeometry(0.009, 16, 10), "steel", base).position.y = -0.49;
  // ---- glass flare stem, exhaust tube, lead-in & molybdenum support wires ----
  const stem = K.group("stem", bulbG);
  K.add("stem", lathe([[0.08, -0.17], [0.07, -0.14], [0.036, -0.1], [0.024, -0.04], [0.022, 0.1], [0.027, 0.13], [0.02, 0.15], [0.001, 0.152]], 40, 30), "stemGlass", stem);
  K.add("stem", lathe([[0.0, -0.2], [0.009, -0.2], [0.009, -0.1], [0.006, -0.06], [0.001, -0.05]], 20), "stemGlass", stem); // exhaust tube (sealed tip)
  K.add("stem", lathe([[0.03, -0.12], [0.05, -0.15], [0.078, -0.168]], 40), "stemGlass", stem); // flare skirt fused to the neck
  for (const s of [-1, 1]) {
    K.add("stem", tube([[s * 0.012, -0.2, 0], [s * 0.014, -0.05, 0], [s * 0.016, 0.12, 0]], 0.0035, 30), "copper", stem); // lead-in wires through the press
    K.add("stem", tube([[s * 0.016, 0.12, 0], [s * 0.04, 0.2, 0], [s * 0.066, 0.27, 0], [s * 0.07, 0.3, 0]], 0.0035, 30), "steel", stem); // nickel/iron lead wires to filament ends
  }
  for (const s of [-1, 1]) K.add("stem", tube([[0, 0.14, 0], [s * 0.014, 0.22, 0.012], [s * 0.032, 0.345, 0.012]], 0.0022, 24), "steel", stem); // molybdenum support hooks
  K.add("stem", new THREE.SphereGeometry(0.012, 16, 10), "stemGlass", stem).position.y = 0.145; // button of the stem holding support wires
  // ---- coiled-coil tungsten filament ----
  const baseC = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.07, 0.3, 0), new THREE.Vector3(-0.045, 0.345, 0.008), new THREE.Vector3(0, 0.36, 0.012), new THREE.Vector3(0.045, 0.345, 0.008), new THREE.Vector3(0.07, 0.3, 0)]);
  const pts = [], N = 2600; for (let i = 0; i <= N; i++) {
    const s = i / N, P = baseC.getPointAt(s), T = baseC.getTangentAt(s); const n1 = new THREE.Vector3().crossVectors(T, new THREE.Vector3(0, 0, 1)).normalize(), n2 = new THREE.Vector3().crossVectors(T, n1);
    const a = s * TAU * 30, b = s * TAU * 30 * 7;
    const c = P.clone().addScaledVector(n1, 0.0075 * Math.cos(a)).addScaledVector(n2, 0.0075 * Math.sin(a));
    const r1 = n1.clone().multiplyScalar(Math.cos(a)).addScaledVector(n2, Math.sin(a));
    c.addScaledVector(r1, 0.0022 * Math.cos(b)).addScaledVector(T, 0.0022 * Math.sin(b));
    pts.push(c);
  }
  const fil = K.add("filament", new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 5200, 0.0009, 4, false), "tungsten", K.group("filament", bulbG));
  const light = new THREE.PointLight(0xffa040, 0, 2.5, 1.5); light.position.set(0, 0.34, 0); bulbG.add(light);
  const glow = glowSprite("rgba(255,210,140,1)"); glow.position.set(0, 0.34, 0); glow.scale.setScalar(0.5); bulbG.add(glow);
  // ---- ceramic / brass E27 lampholder socket with side screw terminals ----
  const sockTop = -0.19, sockBot = -0.47;
  K.add("base", latheArc(shellProfile([[0.1, sockBot], [0.128, sockBot + 0.01], [0.132, sockBot + 0.05], [0.132, sockTop - 0.01], [0.124, sockTop]], 0.012), 48, Math.PI * 0.95, Math.PI * 1.55), "white", base); // porcelain outer shell (cutaway)
  K.add("base", thread(0.104, 0.22, 0.0545, 0.008), "brass", base).position.y = -0.31; // threaded brass liner
  K.add("base", cyl(0.112, 0.012, 48), "brass", base).position.y = -0.455; // liner bottom flange
  for (const s of [-1, 1]) { // side screw terminals on the porcelain body
    const tb = K.add("base", box(0.03, 0.05, 0.04), "brass", base); tb.position.set(s * 0.142, -0.36, -0.02);
    screw65(K, "base", base, "brass", [s * 0.142, -0.33, -0.02], 0.011, 0.007, "y");
  }
  K.add("base", cyl(0.012, 0.03, 16), "brass", base).position.y = -0.5; // centre contact plunger under the socket
  K.add("base", cyl(0.03, 0.012, 24), "black", base).position.y = -0.515;
  // ---- demo baseplate (bakelite board on rubber feet) carrying socket, switch & terminal block ----
  const wires = K.group("wires");
  const boardY = -0.56;
  K.add("wires", rbox(1.36, 0.035, 0.78, 0.03), "black", wires).position.set(0.1, boardY, -0.02);
  K.add("wires", rbox(1.3, 0.004, 0.72, 0.03), "dark", wires).position.set(0.1, boardY + 0.019, -0.02);
  for (const [x, z] of [[-0.5, 0.3], [0.7, 0.3], [-0.5, -0.34], [0.7, -0.34]]) K.add("wires", cyl(0.025, 0.02, 20), "dark", wires).position.set(x, boardY - 0.027, z);
  // socket mounting bracket: porcelain ring foot + 2 screws into the board
  K.add("base", lathe([[0.1, boardY + 0.02], [0.15, boardY + 0.02], [0.15, boardY + 0.035], [0.128, boardY + 0.05], [0.128, sockBot + 0.005], [0.1, sockBot + 0.005]], 48), "white", base).position.x = 0;
  for (const s of [-1, 1]) screw65(K, "base", base, "steel", [s * 0.135, boardY + 0.035, 0.03], 0.011, 0.006, "y");
  // AC terminal block (2-pole) at the right rear of the board
  const tbX = 0.66, tbZ = -0.24;
  K.add("wires", rbox(0.16, 0.07, 0.1, 0.012), "white", wires).position.set(tbX, boardY + 0.055, tbZ);
  for (const s of [-1, 1]) { K.add("wires", box(0.05, 0.03, 0.06), "brass", wires).position.set(tbX + s * 0.038, boardY + 0.07, tbZ); screw65(K, "wires", wires, "brass", [tbX + s * 0.038, boardY + 0.085, tbZ], 0.012, 0.007, "y"); }
  for (const s of [-1, 1]) screw65(K, "wires", wires, "steel", [tbX + s * 0.038, boardY + 0.02, tbZ + 0.07], 0.009, 0.005, "y");
  // ---- wall rocker switch (cutaway) ----
  const sw = new THREE.Group(); sw.position.set(0.38, 0.02, 0); K.root.add(sw);
  const hs = K.group("switchHousing", sw, true);
  // wall plate: beveled white plate with a rectangular opening for the rocker, mounted on the switch yoke
  { const ps = new THREE.Shape(); const w = 0.34, h = 0.5, r = 0.035; ps.moveTo(-w / 2 + r, -h / 2); ps.lineTo(w / 2 - r, -h / 2); ps.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); ps.lineTo(w / 2, h / 2 - r); ps.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); ps.lineTo(-w / 2 + r, h / 2); ps.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); ps.lineTo(-w / 2, -h / 2 + r); ps.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    const hole = new THREE.Path(); hole.moveTo(-0.062, -0.118); hole.lineTo(-0.062, 0.118); hole.lineTo(0.062, 0.118); hole.lineTo(0.062, -0.118); hole.closePath(); ps.holes.push(hole);
    const plate = K.add("switchHousing", extrude(ps, 0.016, 0.004, 8), "white", hs); plate.position.z = 0.075; }
  for (const s of [-1, 1]) { const sc = screw65(K, "switchHousing", hs, "white", [0, s * 0.2, 0.091], 0.013, 0.005, "z"); }
  // back box: brown thermoset housing, sectioned: front (+z) half and right (+x) wall removed so the snap mechanism is visible from the step cameras
  const bak = () => new THREE.MeshPhysicalMaterial({ color: 0x3a2a22, roughness: 0.55, clearcoat: 0.3 });
  { const m = K.add("switchHousing", box(0.24, 0.38, 0.012), "dark", hs); m.position.set(0, 0, -0.115); m.material = bak(); }
  { const m = K.add("switchHousing", box(0.012, 0.38, 0.2), "dark", hs); m.position.set(-0.114, 0, -0.015); m.material = bak(); }
  for (const s of [-1, 1]) { const m = K.add("switchHousing", box(0.24, 0.012, 0.1), "dark", hs); m.position.set(0, s * 0.184, -0.065); m.material = bak(); }
  for (const s of [-1, 1]) { const m = K.add("switchHousing", box(0.05, 0.06, 0.02), "dark", hs); m.position.set(0.06, s * 0.1, -0.1); m.material = bak(); }
  // steel mounting strap (yoke) with ears above/below the plate
  // yoke as a frame (central window) so it never hides the rocker or the snap mechanism
  for (const sx of [-1, 1]) K.add("switchHousing", box(0.035, 0.56, 0.006), "steel", hs).position.set(sx * 0.0825, 0, 0.064);
  for (const sy of [-1, 1]) K.add("switchHousing", box(0.13, 0.16, 0.006), "steel", hs).position.set(0, sy * 0.2, 0.064);
  for (const s of [-1, 1]) { const ear = K.add("switchHousing", rbox(0.07, 0.07, 0.006, 0.012), "steel", hs); ear.position.set(0, s * 0.27, 0.064); screw65(K, "switchHousing", hs, "steel", [0, s * 0.275, 0.067], 0.011, 0.005, "z"); }
  // pivot saddles for the rocker trunnions, moulded into the side walls
  for (const s of [-1, 1]) { const sd = K.add("switchHousing", box(0.03, 0.04, 0.03), "black", hs); sd.position.set(s * 0.085, 0, 0.04); }
  // v13: rocker with a spring plunger that rides over a seesaw contact leaf (over-centre snap action)
  const rk = new THREE.Group(); rk.position.z = 0.05; K.group("rocker", sw).add(rk);
  const pg = new THREE.BoxGeometry(0.11, 0.22, 0.03, 1, 12, 1); { const p = pg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, p.getZ(i) + 0.03 - 1.2 * y * y); } pg.computeVertexNormals(); }
  K.add("rocker", pg, "white", rk).position.z = 0.025;
  const pin = K.add("rocker", cyl(0.008, 0.19, 16), "steel", rk); pin.rotation.z = Math.PI / 2; // pivot pin reaching the saddles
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
  const riv2 = K.add("leaf", cyl(0.009, 0.004, 20), "steel", leafG); riv2.rotation.x = Math.PI / 2; riv2.position.set(0, -RY, rivZ); // silver rivet on the other arm
  const PHI_OPEN = 0.15, PHI_CLOSED = -0.035;
  const term = K.group("terminals", sw);
  for (const s of [-1, 1]) { const t = K.add("terminals", cyl(0.02, 0.03, 24), "brass", term); t.rotation.z = Math.PI / 2; t.position.set(0.125, s * 0.1, -0.06); screw65(K, "terminals", term, "brass", [0.14, s * 0.1, -0.06], 0.014, 0.007, "x"); }
  K.add("terminals", box(0.13, 0.02, 0.01), "brass", term).position.set(0.06, 0.11, -0.115);
  const fcY = RY * Math.cos(PHI_CLOSED) - rivZ * Math.sin(PHI_CLOSED), fcZ = FZ + RY * Math.sin(PHI_CLOSED) + rivZ * Math.cos(PHI_CLOSED) - 0.003 - 0.005;
  const fc = K.add("terminals", cyl(0.012, 0.01, 20), "steel", term); fc.rotation.x = Math.PI / 2; fc.position.set(0, fcY, fcZ);
  K.add("terminals", box(0.03, 0.02, 0.012), "brass", term).position.set(0, fcY, fcZ - 0.011);
  K.add("terminals", box(0.012, Math.abs(0.11 - fcY) + 0.02, 0.008), "brass", term).position.set(0, (0.11 + fcY) / 2, fcZ - 0.014); // brass strap fixed contact -> upper terminal
  const ful = K.add("terminals", cyl(0.0055, 0.06, 16), "steel", term); ful.rotation.z = Math.PI / 2; ful.position.set(0, 0, FZ + APEX - LT / 2 - 0.0055); // dead-centre fulcrum pin
  K.add("terminals", box(0.05, 0.016, 0.03), "brass", term).position.set(0, 0, FZ + APEX - LT / 2 - 0.026);
  K.add("terminals", box(0.1, 0.012, 0.008), "brass", term).position.set(-0.06, -0.05, FZ + APEX - LT / 2 - 0.03); // brass strap fulcrum -> lower (common) terminal
  K.add("terminals", box(0.012, 0.1, 0.008), "brass", term).position.set(-0.105, -0.1 + 0.05, -0.1);
  const dcl = new THREE.Mesh(box(0.0012, 0.0012, 0.125), new THREE.MeshBasicMaterial({ color: 0xff5a36, transparent: true, opacity: 0.55, depthWrite: false })); dcl.position.set(0.02, 0, (0.05 + FZ) / 2 + 0.005); dcl.raycast = () => {}; sw.add(dcl); // dead-centre line
  const spark = glowSprite("rgba(190,225,255,1)"); spark.position.set(0, fcY, fcZ + 0.008); spark.scale.setScalar(0.07); spark.material.opacity = 0; spark.material.depthTest = false; spark.renderOrder = 5; sw.add(spark);
  const sparkL = new THREE.PointLight(0x9fd0ff, 0, 0.5, 2); sparkL.position.copy(spark.position); sw.add(sparkL);
  // switch back-box mounted on a bracket rising from the board
  K.add("switchHousing", box(0.03, 0.02 - boardY - 0.1, 0.03), "steel", hs).position.set(-0.06, (boardY + 0.02 - 0.12) / 2 - 0.0, -0.14);
  K.add("switchHousing", rbox(0.12, 0.012, 0.1, 0.01), "steel", hs).position.set(-0.06, boardY + 0.026, -0.14);
  // ---- insulated copper conductors: terminal block -> switch, switch -> lampholder, lampholder -> terminal block ----
  const wy = boardY + 0.03;
  const liveA = [[tbX - 0.038, boardY + 0.07, tbZ + 0.05], [tbX - 0.05, wy + 0.01, -0.1], [0.62, wy, 0.02], [0.56, -0.3, -0.02], [0.505, -0.08, -0.06]];
  const liveB = [[bx + 0.142, -0.36, -0.02], [bx + 0.2, -0.45, 0.06], [bx + 0.25, wy, 0.16], [0.05, wy, 0.2], [0.3, wy, 0.12], [0.5, -0.3, 0.0], [0.505, -0.08, -0.04]];
  const neut = [[bx - 0.142, -0.36, -0.02], [bx - 0.22, -0.45, 0.02], [bx - 0.24, wy, -0.2], [0.1, wy, -0.3], [0.45, wy, -0.32], [tbX - 0.02, wy, tbZ - 0.06], [tbX + 0.038, boardY + 0.07, tbZ - 0.05]];
  K.add("wires", tube(liveA, 0.011, 80), "red", wires);
  K.add("wires", tube(liveB, 0.011, 100), "red", wires);
  K.add("wires", tube(neut, 0.011, 100), "blue", wires);
  // cable clips holding the conductors to the board
  for (const [x, z] of [[0.05, 0.2], [0.3, 0.12], [0.1, -0.3], [0.45, -0.32]]) { const cl = K.add("wires", new THREE.TorusGeometry(0.014, 0.004, 8, 20, Math.PI), "white", wires); cl.position.set(x, wy, z); }
  // copper conductor ends stripped at the terminals
  for (const [x, y, z] of [[0.505, -0.08, -0.06], [0.505, -0.08, -0.04]]) K.add("wires", cyl(0.006, 0.02, 12), "copper", wires).position.set(x, y, z);
  let flowOn = 0;
  K.flow({ pts: [[tbX + 0.038, boardY + 0.07, tbZ], ...neut.slice().reverse().slice(1), [bx - 0.08, -0.3, 0], [bx - 0.06, 0.1, 0], [bx - 0.07, 0.3, 0], [bx, 0.36, 0.012], [bx + 0.07, 0.3, 0], [bx + 0.05, 0.0, 0], [bx + 0.142, -0.36, -0.02], ...liveB.slice(1), [0.5, -0.1, -0.06], [0.44, 0.0, -0.08], [0.38, 0.1, -0.1], [0.505, -0.08, -0.06], ...liveA.slice().reverse().slice(1)], c0: 0xffe066, c1: 0xffa53a, n: 44, speed: 0.32, size: 0.02, active: () => flowOn });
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
    mkLabel65(K.root, "1 COMPRESS SPRING", "#ff9820", 0.4, 0.46, 0.1, 0.30),
    mkLabel65(K.root, "2 SNAP CLOSED!", "#3ae07a", 0.4, 0.46, 0.1, 0.30),
    mkLabel65(K.root, "3 CURRENT FLOWS", "#ffe066", 0.05, 0.74, 0.1, 0.34),
    mkLabel65(K.root, "4 2500 °C FILAMENT", "#ff7a10", bx, 0.76, 0.1, 0.36),
    mkLabel65(K.root, "5 WHITE-HOT + ARGON", "#ffe866", bx, 0.76, 0.1, 0.38),
    mkLabel65(K.root, "6 SNAP OFF · QUENCH", "#e05a5a", 0.4, 0.46, 0.1, 0.32),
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
    fadeLb(lb, ph); fitLabels65(lb, ph);
    hud.draw(p);
  } };
}

// =============== 2. Rotary telephone ===============
function buildPhone() {
  const K = new Kit(), S = 1.3;
  // ---- vintage Bakelite desk set: moulded body with sloping dial face, cut away on the left/front so the clockwork is visible ----
  const shellG = K.group("shell", K.root, true);
  const bakelite = () => new THREE.MeshPhysicalMaterial({ color: 0x1c1a1c, roughness: 0.22, clearcoat: 0.9, clearcoatRoughness: 0.12 });
  const bake = (m) => { m.material = bakelite(); return m; };
  const prof = [[-0.3, 0], [0.3, 0], [0.26, 0.12], [0.12, 0.3], [-0.22, 0.32], [-0.3, 0.2]].map(([z, y]) => new THREE.Vector2(z * S, y * S));
  // Bakelite housing built from moulded panels: right side wall, rear wall (lower part), front panel with the dial aperture; left side and top-rear opened as the cutaway
  const sideR = extrude(new THREE.Shape(prof), 0.016, 0.004); sideR.rotateY(-Math.PI / 2); sideR.translate(0.31, 0, 0);
  bake(K.add("shell", sideR, "black", shellG));
  // rear wall: full height on the right, but on the left only a low skirt so the ringer & bells are visible from behind
  { const rw = K.add("shell", box(0.31, 0.25, 0.016), "black", shellG); rw.position.set(0.155, 0.125, -0.3 * S + 0.008); bake(rw); }
  { const rw = K.add("shell", box(0.31, 0.07, 0.016), "black", shellG); rw.position.set(-0.155, 0.035, -0.3 * S + 0.008); bake(rw); }
  // front panel: sloped face carrying the dial, with a round aperture behind the dial plate (shape drawn in the panel plane: x across, y up the slope)
  { const z0 = 0.3 * S, y0 = 0.0, z1 = 0.12 * S, y1 = 0.3 * S; const len = Math.hypot(z0 - z1, y1 - y0); const th = Math.atan2(z0 - z1, y1 - y0);
    const fp = new THREE.Shape(); const hw = 0.31, hl = len / 2; fp.moveTo(-hw, -hl); fp.lineTo(hw, -hl); fp.lineTo(hw, hl); fp.lineTo(-hw, hl); fp.closePath();
    const ap = new THREE.Path(); ap.absarc(0, 0, 0.128, 0, TAU, true); fp.holes.push(ap);
    const fg = extrude(fp, 0.014, 0.003); fg.rotateX(th - Math.PI / 2);
    const fm = bake(K.add("shell", fg, "black", shellG));
    fm.position.set(0, (y0 + y1) / 2, (z0 + z1) / 2); }
  // top deck behind the cradle (right half only)
  { const td = K.add("shell", box(0.31, 0.014, 0.34 * S), "black", shellG); td.position.set(0.155, 0.32 * S - 0.007, -0.05 * S); bake(td); }
  // base plate across the whole footprint (bottom of the moulding)
  const basePlate = K.add("shell", rbox(0.62, 0.02, 0.6 * S, 0.03), "black", shellG); basePlate.position.set(0, 0.01, 0); bake(basePlate);
  // felt feet
  for (const [x, z] of [[-0.26, 0.32], [0.26, 0.32], [-0.26, -0.32], [0.26, -0.32]]) K.add("shell", cyl(0.028, 0.012, 20), "dark", shellG).position.set(x, -0.006, z);
  // internal pressed-steel chassis plate carrying the dial gear train, governor and pulse contacts
  const chassis = K.add("shell", rbox(0.5, 0.008, 0.34, 0.01), "steel", shellG); chassis.position.set(0, 0.035, -0.02);
  for (const [x, z] of [[-0.22, -0.15], [0.22, -0.15], [-0.22, 0.12], [0.22, 0.12]]) screw65(K, "shell", shellG, "steel", [x, 0.039, z], 0.008, 0.004, "y");
  // ---- dial ----
  const face = new THREE.Vector3(0, 0.21 * S, 0.19 * S), ang = Math.atan2(0.14, 0.18);
  const dial = new THREE.Group(); dial.position.copy(face).add(new THREE.Vector3(0, Math.sin(ang), Math.cos(ang)).multiplyScalar(0.03)); dial.rotation.x = -ang; K.root.add(dial);
  const wheelP = K.group("wheel", dial);
  // chrome dial bezel ring around the number plate
  { const bz = K.add("wheel", new THREE.TorusGeometry(0.14, 0.009, 14, 80), "steel", wheelP); bz.position.z = -0.004; }
  { const plate = K.add("wheel", cyl(0.138, 0.004, 64), "white", wheelP); plate.rotation.x = Math.PI / 2; plate.position.z = -0.006; }
  { const c = document.createElement("canvas"); c.width = c.height = 512; const x = c.getContext("2d"); x.fillStyle = "#f4f1ea"; x.fillRect(0, 0, 512, 512); x.fillStyle = "#1d1f24"; x.font = "bold 46px Arial"; x.textAlign = "center"; x.textBaseline = "middle";
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"].forEach((d, i) => { const a = Math.PI / 3 + (i / 10) * (TAU * 0.8); x.fillText(d, 256 + 190 * Math.cos(a), 256 - 190 * Math.sin(a)); });
    x.strokeStyle = "#c8352e"; x.lineWidth = 6; x.beginPath(); x.arc(256, 256, 120, 0, TAU); x.stroke();
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const np = new THREE.Mesh(new THREE.CircleGeometry(0.125, 64), new THREE.MeshPhysicalMaterial({ map: tx, roughness: 0.5, clearcoat: 0.4 })); np.userData.part = "wheel"; wheelP.add(np); K.parts.wheel.meshes.push(np); np.material.userData.base = null; }
  const wheel = new THREE.Group(); wheel.position.z = 0.01; wheelP.add(wheel);
  const ws = new THREE.Shape(); ws.absarc(0, 0, 0.135, 0, TAU, false); const wh = new THREE.Path(); wh.absarc(0, 0, 0.05, 0, TAU, true); ws.holes.push(wh);
  for (let i = 0; i < 10; i++) { const a = Math.PI / 3 + (i / 10) * (TAU * 0.8); const h = new THREE.Path(); h.absarc(0.095 * Math.cos(a), 0.095 * Math.sin(a), 0.018, 0, TAU, true); ws.holes.push(h); }
  { const wm = K.add("wheel", extrude(ws, 0.008, 0.002, 24), "clearPlastic", wheel); wm.material.opacity = 0.42; wm.material.color.set(0xe8f2ff); }
  // chrome rims around each finger hole + outer rim of the finger wheel
  for (let i = 0; i < 10; i++) { const a = Math.PI / 3 + (i / 10) * (TAU * 0.8); const rr = K.add("wheel", new THREE.TorusGeometry(0.0195, 0.0022, 8, 28), "steel", wheel); rr.position.set(0.095 * Math.cos(a), 0.095 * Math.sin(a), 0.004); }
  { const orim = K.add("wheel", new THREE.TorusGeometry(0.134, 0.003, 8, 80), "steel", wheel); orim.position.z = 0.004; }
  K.add("wheel", lathe([[0.0, 0.0], [0.046, 0.0], [0.048, 0.006], [0.04, 0.014], [0.0, 0.016]], 48), "steel", wheel).rotation.x = Math.PI / 2; // chrome centre cap
  // curved chrome finger stop on a small bracket screwed to the bezel
  const stop = K.add("wheel", new THREE.TorusGeometry(0.035, 0.005, 10, 24, Math.PI * 0.9), "steel", wheelP); stop.position.set(0.15 * Math.cos(-0.5), 0.15 * Math.sin(-0.5), 0.02); stop.rotation.z = -0.5 + Math.PI * 0.55;
  { const brk = K.add("wheel", box(0.03, 0.012, 0.02), "steel", wheelP); brk.position.set(0.168 * Math.cos(-0.62), 0.168 * Math.sin(-0.62), 0.004); brk.rotation.z = -0.62; }
  // dial spindle from finger wheel back to the gear train
  { const sp = K.add("wheel", cyl(0.008, 0.08, 16), "steel", wheelP); sp.rotation.x = Math.PI / 2; sp.position.z = -0.035; }
  // mainspring in its brass barrel behind the dial
  const msG = K.group("mainSpring", dial);
  K.add("mainSpring", spiral(0.012, 0.06, 7, 0.002), "blued", msG).position.z = -0.03;
  { const drum = K.add("mainSpring", cyl(0.066, 0.014, 48, 0.066, true), "brass", msG); drum.rotation.x = Math.PI / 2; drum.position.z = -0.03; }
  K.add("mainSpring", cyl(0.011, 0.02, 20), "steel", msG).rotation.x = Math.PI / 2;
  const gov = K.group("governor", dial);
  const g1 = new THREE.Group(); g1.position.z = -0.06; gov.add(g1); K.add("governor", gear(40, 0.004, 0.008, { hole: 0.006, windows: 5 }), "brass", g1);
  const g2 = new THREE.Group(); g2.position.set(0.1, 0, -0.06); gov.add(g2); K.add("governor", gear(10, 0.004, 0.012, { hole: 0.003 }), "steel", g2); K.add("governor", gear(30, 0.003, 0.006, { hole: 0.003 }), "brass", g2).position.z = -0.012;
  const g3 = new THREE.Group(); g3.position.set(0.1 + 0.0525, 0.0, -0.072); gov.add(g3); K.add("governor", gear(8, 0.003, 0.01), "steel", g3);
  const fly = new THREE.Group(); g3.add(fly); K.add("governor", cyl(0.003, 0.09, 12), "steel", fly).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { const w = K.add("governor", cyl(0.009, 0.012, 16), "brass", fly); w.position.set(s * 0.022, 0, -0.03); w.rotation.z = Math.PI / 2; K.add("governor", box(0.044, 0.003, 0.003), "steel", fly).position.set(s * 0.011, 0, -0.03); }
  K.add("governor", cyl(0.032, 0.02, 32, 0.032, true), "dark", gov).position.set(0.1525, 0, -0.1); gov.children.at(-1).rotation.x = Math.PI / 2;
  // governor cup rim lip + pivot bracket screwed to chassis
  { const lip = K.add("governor", new THREE.TorusGeometry(0.032, 0.003, 8, 40), "steel", gov); lip.position.set(0.1525, 0, -0.09); }
  rod65(K, "governor", [0.1525, 0, -0.112], [0.1525, -0.2, -0.112], 0.004, "steel", gov, 10);
  // brass arbor plates: two small plates holding the gear arbors, joined by pillars
  for (const z of [-0.048, -0.086]) { const pl = K.add("governor", rbox(0.25, 0.1, 0.004, 0.01), "brass", gov); pl.position.set(0.075, -0.005, z); }
  for (const [x, y] of [[-0.035, 0.035], [0.185, 0.035], [-0.035, -0.045], [0.185, -0.045]]) rod65(K, "governor", [x, y, -0.048], [x, y, -0.086], 0.004, "brass", gov, 10);
  const pul = K.group("pulse", dial);
  const camG = new THREE.Group(); camG.position.set(-0.06, -0.075, -0.06); pul.add(camG);
  const cs = new THREE.Shape(); for (let i = 0; i <= 120; i++) { const a = (i / 120) * TAU, r = 0.022 + 0.006 * Math.max(0, Math.cos(a * 10)); const x = r * Math.cos(a), y = r * Math.sin(a); i ? cs.lineTo(x, y) : cs.moveTo(x, y); }
  K.add("pulse", extrude(cs, 0.008, 0.001), "brass", camG);
  K.add("pulse", cyl(0.005, 0.05, 12), "steel", camG).rotation.x = Math.PI / 2; // cam shaft
  const leafA = K.add("pulse", box(0.004, 0.07, 0.006), "copper", pul); leafA.position.set(-0.025, -0.06, -0.06);
  const leafB = K.add("pulse", box(0.004, 0.07, 0.006), "copper", pul); leafB.position.set(-0.016, -0.06, -0.06);
  for (const y of [-0.03]) for (const x of [-0.025, -0.016]) { const c = K.add("pulse", new THREE.SphereGeometry(0.004, 12, 8), "steel", pul); c.position.set(x, y, -0.06); }
  // pulse contact spring-set stack: insulator spacers + clamping screws + follower arm touching the cam
  { const blk = K.add("pulse", box(0.03, 0.018, 0.026), "black", pul); blk.position.set(-0.02, -0.1, -0.06); }
  for (const x of [-0.03, -0.011]) { const ins = K.add("pulse", box(0.003, 0.02, 0.02), "orange", pul); ins.position.set(x, -0.088, -0.06); }
  screw65(K, "pulse", pul, "steel", [-0.02, -0.1, -0.044], 0.006, 0.004, "z");
  rod65(K, "pulse", [-0.016, -0.03, -0.06], [-0.034, -0.05, -0.06], 0.002, "copper", pul, 8); // cam follower tip on leaf B
  // ---- ringer + bells ----
  const ring = K.group("ringer");
  for (const s of [-1, 1]) { const c = new THREE.Group(); c.position.set(s * 0.045, 0.08, -0.2); ring.add(c); K.add("ringer", cyl(0.03, 0.08, 32), "copper", c).rotation.x = Math.PI / 2; const hx = K.add("ringer", helix(0.031, 0.08, 26, 0.0025), "copper", c); hx.rotation.x = Math.PI / 2; hx.position.z = -0.04;
    for (const zz of [-0.042, 0.042]) { const fl = K.add("ringer", cyl(0.036, 0.005, 32), "black", c); fl.rotation.x = Math.PI / 2; fl.position.z = zz; } // bobbin cheeks
    K.add("ringer", cyl(0.012, 0.1, 16), "dark", c).rotation.x = Math.PI / 2; }
  K.add("ringer", box(0.16, 0.03, 0.02), "dark", ring).position.set(0, 0.08, -0.255);
  K.add("ringer", box(0.17, 0.012, 0.12), "steel", ring).position.set(0, 0.035, -0.2); // ringer base plate
  for (const s of [-1, 1]) screw65(K, "ringer", ring, "steel", [s * 0.075, 0.042, -0.17], 0.007, 0.004, "y");
  const clap = new THREE.Group(); clap.position.set(0, 0.03, -0.1); K.group("clapper").add(clap);
  K.add("clapper", cyl(0.004, 0.13, 12), "steel", clap).position.y = 0.065;
  K.add("clapper", new THREE.SphereGeometry(0.018, 24, 16), "steel", clap).position.y = 0.13;
  K.add("clapper", box(0.12, 0.012, 0.03), "dark", clap).position.set(0, 0.01, -0.03);
  K.add("clapper", box(0.05, 0.03, 0.012), "steel", clap).position.set(0, 0.012, -0.048); // soft-iron armature facing the pole pieces
  const bellG = K.group("bells"), bells = [];
  for (const s of [-1, 1]) { const b = K.add("bells", lathe([[0.001, 0.07], [0.04, 0.066], [0.075, 0.045], [0.095, 0.01], [0.1, 0], [0.094, 0.004], [0.07, 0.04], [0.035, 0.06], [0.001, 0.063]], 64, 50), "brass", bellG); b.position.set(s * 0.17, 0.08, -0.1); bells.push(b);
    K.add("bells", cyl(0.006, 0.08, 12), "steel", bellG).position.set(s * 0.17, 0.04, -0.1);
    hexNut65(K, "bells", bellG, "steel", [s * 0.17, 0.075, -0.1], 0.012, 0.008);
    K.add("bells", cyl(0.014, 0.012, 16), "steel", bellG).position.set(s * 0.17, 0.006, -0.1); }
  // ---- hook switch + handset ----
  const hook = K.group("hook"), topY = 0.32 * S;
  for (const s of [-1, 1]) { const fk = K.add("hook", tube([[s * 0.24, topY - 0.02, -0.1], [s * 0.24, topY + 0.04, -0.1], [s * 0.25, topY + 0.06, -0.05], [s * 0.25, topY + 0.07, -0.16]], 0.012), "black", hook); fk.material = bakelite(); }
  const plungers = []; for (const s of [-1, 1]) { const p = K.add("hook", cyl(0.012, 0.06, 20), "white", hook); p.position.set(s * 0.19, topY, -0.1); plungers.push(p);
    const bs = K.add("hook", cyl(0.017, 0.02, 20, 0.017, true), "steel", hook); bs.position.set(s * 0.19, topY - 0.012, -0.1); }
  K.add("hook", box(0.4, 0.01, 0.03), "dark", hook).position.set(0, topY - 0.05, -0.1);
  // hook-switch leaf spring contact stack under the cradle
  for (let i = 0; i < 4; i++) { const lf = K.add("hook", box(0.16, 0.0025, 0.018), "copper", hook); lf.position.set(0.1, topY - 0.075 - i * 0.007, -0.1); }
  for (let i = 0; i < 3; i++) { const ins = K.add("hook", box(0.03, 0.0045, 0.022), "orange", hook); ins.position.set(0.17, topY - 0.0785 - i * 0.007, -0.1); }
  K.add("hook", box(0.03, 0.035, 0.026), "steel", hook).position.set(0.175, topY - 0.085, -0.1);
  rod65(K, "hook", [0.0, topY - 0.05, -0.1], [0.0, topY - 0.076, -0.1], 0.004, "white", hook, 10); // insulating pusher from cradle bar to the spring stack
  const hm = new THREE.Group(); hm.position.set(0, topY + 0.085, -0.1); K.root.add(hm);
  const hsG = K.group("handset", hm, true);
  bake(K.add("handset", tube([[-0.27, 0.0, 0], [-0.13, 0.05, 0], [0, 0.06, 0], [0.13, 0.05, 0], [0.27, 0.0, 0]], 0.028), "black", hsG));
  for (const s of [-1, 1]) { const c = K.add("handset", lathe([[0.02, 0.06], [0.05, 0.03], [0.065, 0], [0.065, -0.02], [0.06, -0.025], [0.001, -0.025]], 48, 30), "black", hsG); c.position.set(s * 0.27, -0.02, 0); bake(c);
    // threaded Bakelite cap ring
    const cap = K.add("handset", new THREE.TorusGeometry(0.064, 0.005, 8, 48), "black", hsG); cap.rotation.x = Math.PI / 2; cap.position.set(s * 0.27, -0.04, 0); bake(cap);
    for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; const hole = K.add("handset", cyl(0.004, 0.003, 10), "dark", hsG); hole.position.set(s * 0.27 + 0.03 * Math.cos(a), -0.046, 0.03 * Math.sin(a)); }
    const hole0 = K.add("handset", cyl(0.005, 0.003, 10), "dark", hsG); hole0.position.set(s * 0.27, -0.046, 0); }
  // cord anchor at the mouthpiece end
  { const an = K.add("handset", cyl(0.012, 0.03, 16), "black", hsG); an.position.set(-0.3, -0.07, 0.0); bake(an); }
  const dia = K.group("diaphragm", hm);
  for (const s of [-1, 1]) { const d = K.add("diaphragm", cyl(0.048, 0.004, 40), "steel", dia); d.position.set(s * 0.27, -0.025, 0); const c2 = K.add("diaphragm", cyl(0.02, 0.012, 24), s < 0 ? "dark" : "copper", dia); c2.position.set(s * 0.27, -0.01, 0);
    if (s < 0) for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU; const el = K.add("diaphragm", cyl(0.006, 0.018, 10), "black", dia); el.position.set(s * 0.27 + 0.014 * Math.cos(a), -0.004, 0.014 * Math.sin(a)); } // carbon granules chamber electrodes
    else { const mg = K.add("diaphragm", new THREE.TorusGeometry(0.03, 0.006, 8, 32), "dark", dia); mg.rotation.x = Math.PI / 2; mg.position.set(s * 0.27, -0.012, 0); } }
{ const base = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.42, 0.12, 0.05), new THREE.Vector3(-0.5, 0.15, 0.18), new THREE.Vector3(-0.45, 0.32, 0.2), new THREE.Vector3(-0.33, 0.5, 0.0)]); const pts = []; for (let i = 0; i <= 900; i++) { const s = i / 900, P = base.getPointAt(s), T = base.getTangentAt(s); const n1 = new THREE.Vector3().crossVectors(T, new THREE.Vector3(0, 1, 0.3)).normalize(), n2 = new THREE.Vector3().crossVectors(T, n1); const a = s * TAU * 45; pts.push(P.clone().addScaledVector(n1, 0.014 * Math.cos(a)).addScaledVector(n2, 0.014 * Math.sin(a))); } K.add("handset", new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 1800, 0.0032, 6, false), "black", K.group("handset")); }
  // straight cord from the coil bottom down to the board and into the left side of the base
  K.add("handset", tube([[-0.42, 0.12, 0.05], [-0.4, 0.03, 0.0], [-0.34, 0.02, -0.06], [-0.305, 0.08, -0.1]], 0.006, 30), "black", K.group("handset"));
  const arc = []; for (let i = 0; i <= 24; i++) { const a = -0.3 + (i / 24) * 4.6; arc.push([0.16 * Math.cos(a), 0.16 * Math.sin(a), 0.03]); }
  let phNow = 0;
  K.flow({ pts: arc, c0: 0xffd27a, n: 16, speed: 0.25, parent: dial, active: () => (phNow === 2 || phNow === 3 ? 1 : 0) });
  K.flow({ pts: [[-0.02, 0.2, -0.1], [-0.15, 0.13, -0.1]], c0: 0xffa040, n: 6, speed: 0.2, active: () => (phNow === 4 ? 1 : 0) });
  K.flow({ pts: [[0.02, 0.2, -0.1], [0.15, 0.13, -0.1]], c0: 0xffa040, n: 6, speed: 0.2, active: () => (phNow === 4 ? 1 : 0) });
  K.flow({ pts: [[-0.27, topY + 0.18, -0.1], [0, topY + 0.26, -0.1], [0.27, topY + 0.18, -0.1]], c0: 0x3ae07a, n: 10, speed: 0.25, size: 0.018, active: () => (phNow === 5 ? 1 : 0) });
  const lb = [
    mkLabel65(K.root, "1 LIFT · 48V LOOP", "#3ae07a", 0, topY + 0.46, -0.1, 0.34),
    mkLabel65(K.root, "2 WIND SPRING", "#5fb8ff", 0, 0.62, 0.3, 0.30),
    mkLabel65(K.root, "3 GOVERNOR 10/s", "#ff9820", 0.1, 0.62, 0.2, 0.32),
    mkLabel65(K.root, "4 5 DC PULSES", "#ffe066", -0.05, 0.62, 0.2, 0.30),
    mkLabel65(K.root, "5 BELL RINGING", "#ff8a3a", 0, 0.62, -0.2, 0.30),
    mkLabel65(K.root, "6 VOICE ↔ CURRENT", "#3ae07a", 0, topY + 0.46, -0.1, 0.34),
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
    fadeLb(lb, ph); fitLabels65(lb, ph);
    hud.draw(p);
  } };
}

// =============== 3. Pin tumbler lock ===============
function buildLock() {
  const K = new Kit(), R = 0.15, L = 0.72, xs = [-0.24, -0.12, 0, 0.12, 0.24], hs = [0.03, 0.07, 0.0, 0.08, 0.045], zP = 0.025, chTop = 0.47;
  const hg = K.group("housing", K.root, true);
  // ---- satin-brass cylinder housing: round bible (pin chamber tower) on top of the plug bore, front half cut away ----
  const satin = () => withTex(new THREE.MeshPhysicalMaterial({ color: 0xd9b25f, metalness: 1, roughness: 0.55, clearcoat: 0.15 }), "brushed", 0.6);
  const sat = (m) => { m.material = satin(); return m; };
  // outer cylinder shell around the plug: rear half (z < zP) kept solid, front cut away
  { const outer = new THREE.CylinderGeometry(0.235, 0.235, L + 0.04, 72, 1, true, Math.PI / 2, Math.PI); outer.rotateZ(-Math.PI / 2); sat(K.add("housing", outer, "brass", hg)); }
  { const inner = new THREE.CylinderGeometry(0.2, 0.2, L + 0.04, 72, 1, true, Math.PI / 2, Math.PI); inner.rotateZ(-Math.PI / 2); const im = sat(K.add("housing", inner, "brass", hg)); im.material.side = THREE.DoubleSide; }
  // bible: pin-chamber tower sectioned along the pin plane (front half z > zP removed) so all 5 drilled chambers, springs, drivers and key pins are seen in section
  { const bb = sat(K.add("housing", box(L + 0.04, chTop - R + 0.06, 0.07), "brass", hg)); bb.position.set(0, (chTop + R) / 2 + 0.01, zP - 0.075); }
  { const bl = sat(K.add("housing", box(0.03, chTop - R + 0.06, 0.07), "brass", hg)); bl.position.set(-(L + 0.04) / 2 + 0.015, (chTop + R) / 2 + 0.01, zP - 0.035); }
  // turned front face ring (escutcheon) of the cylinder, with the plug lip inside
  { const fr = new THREE.RingGeometry(0.172, 0.236, 72); fr.rotateY(Math.PI / 2); sat(K.add("housing", fr, "brass", hg)).position.x = L / 2 + 0.02; }
  { const rim = new THREE.TorusGeometry(0.236, 0.008, 10, 72); rim.rotateY(Math.PI / 2); sat(K.add("housing", rim, "brass", hg)).position.x = L / 2 + 0.02; }
  // mortise cylinder threaded body hint: thread ribs on the rear part of the shell
  for (let i = 0; i < 7; i++) { const t = new THREE.TorusGeometry(0.238, 0.004, 6, 48, Math.PI); t.rotateY(Math.PI / 2); t.rotateX(Math.PI); sat(K.add("housing", t, "brass", hg)).position.x = -L / 2 + 0.06 + i * 0.035; }
  // set-screw / mounting hole on the bible side + chamber plugs (brass caps) on top of each pin chamber
  xs.forEach((x) => { const ch = new THREE.CylinderGeometry(0.028, 0.028, chTop - R, 24, 1, true, Math.PI, Math.PI); const c = K.add("housing", ch, "dark", hg); c.position.set(x, R + (chTop - R) / 2, zP); c.material.side = THREE.DoubleSide;
    const plug = sat(K.add("housing", cyl(0.03, 0.018, 24), "brass", hg)); plug.position.set(x, chTop + 0.012, zP);
    const slot = K.add("housing", box(0.05, 0.003, 0.006), "dark", hg); slot.position.set(x, chTop + 0.021, zP); });
  // top cover strip of the bible
  { const tc = sat(K.add("housing", rbox(L + 0.04, 0.02, 0.15, 0.006), "brass", hg)); tc.position.set(0, chTop + 0.03, zP - 0.0); }
  // door plate / escutcheon behind the cylinder face, with wood door slab section
  { const dp = sat(K.add("housing", rbox(0.03, 0.62, 0.5, 0.04), "brass", hg)); dp.position.set(L / 2 + 0.045, 0.02, zP - 0.1); }
  for (const s of [-1, 1]) screw65(K, "housing", hg, "brass", [L / 2 + 0.062, 0.02 + s * 0.25, zP - 0.1], 0.014, 0.006, "x");
  { const door = K.add("housing", box(0.1, 0.9, 0.7), "orange", hg); door.position.set(L / 2 + 0.11, -0.05, zP - 0.12); door.material = withTex(new THREE.MeshPhysicalMaterial({ color: 0x8a5a32, roughness: 0.7 }), "brushed", 0.4);
    // cut the door visually by keeping it behind; mortise pocket edge
    const pk = K.add("housing", box(0.012, 0.5, 0.2), "dark", hg); pk.position.set(L / 2 + 0.056, -0.1, zP - 0.3); }
  const rotor = new THREE.Group(); K.root.add(rotor);
  const pg = new THREE.CylinderGeometry(R - 0.002, R - 0.002, L, 64, 1, false, Math.PI / 2, Math.PI); pg.rotateZ(-Math.PI / 2);
  const plugG = K.group("plug", rotor); K.add("plug", pg, "brass", plugG);
  K.add("plug", box(L, 2 * R - 0.006, 0.004), "brass", plugG).position.z = -0.001;
  const lip = cyl(0.175, 0.02, 64); lip.rotateZ(-Math.PI / 2); const lm = K.add("plug", lip, "brass", plugG); lm.position.x = L / 2 + 0.03;
  for (const x of xs) { const hole = cyl(0.026, 0.002, 24); const h = K.add("plug", hole, "dark", plugG); h.position.set(x, R - 0.004, zP); }
  // turned grooves on the plug face
  { const gr = new THREE.TorusGeometry(0.12, 0.003, 6, 48); gr.rotateY(Math.PI / 2); K.add("plug", gr, "dark", plugG).position.x = L / 2 + 0.0405; }
  // key: nickel-silver bitted key with bow, shoulder, milled grooves
  const keyG = new THREE.Group(); K.group("key", rotor).add(keyG);
  const edge = [[-0.36, -0.05], [-0.33, 0.06]]; xs.forEach((x, i) => edge.push([x - 0.06, 0.11], [x - 0.014, hs[i]], [x + 0.014, hs[i]])); edge.push([0.3, 0.11], [0.38, 0.11]);
  const ks = new THREE.Shape(); ks.moveTo(-0.36, -0.09); ks.lineTo(0.38, -0.09); for (let i = edge.length - 1; i >= 0; i--) ks.lineTo(edge[i][0], edge[i][1]); ks.closePath();
  K.add("key", extrude(ks, 0.026, 0.002, 4), "steel", keyG).position.z = zP;
  const bow = new THREE.Shape(); bow.absarc(0.52, 0, 0.14, 0, TAU, false); const bh = new THREE.Path(); bh.absarc(0.6, 0, 0.035, 0, TAU, true); bow.holes.push(bh);
  // bow with a decorative second hole
  const bh2 = new THREE.Path(); bh2.absarc(0.47, 0.06, 0.018, 0, TAU, true); bow.holes.push(bh2);
  K.add("key", extrude(bow, 0.03, 0.004, 32), "brass", keyG).position.z = zP;
  // shoulder collar where blade meets bow
  K.add("key", box(0.025, 0.25, 0.04), "steel", keyG).position.set(0.385, 0.01, zP);
  const edgeY = (u) => { if (u < edge[0][0] || u > edge.at(-1)[0]) return null; for (let i = 1; i < edge.length; i++) if (u <= edge[i][0]) { const [a, b] = [edge[i - 1], edge[i]]; return lerp(a[1], b[1], (u - a[0]) / (b[0] - a[0] || 1)); } return null; };
  const kpG = K.group("keyPins", rotor), dpG = K.group("driverPins"), spG = K.group("springs"), keyPins = [], drivers = [], springs = [];
  xs.forEach((x, i) => {
    const len = R - hs[i];
    const kp = K.add("keyPins", lathe([[0.001, 0], [0.012, 0.006], [0.021, 0.018], [0.021, len - 0.003], [0.018, len], [0.001, len]], 32), "brass", kpG); kp.position.set(x, 0, zP); keyPins.push(kp);
    const dp = K.add("driverPins", lathe([[0.001, 0], [0.019, 0], [0.021, 0.003], [0.021, 0.097], [0.019, 0.1], [0.001, 0.1]], 32), "steel", dpG); dp.position.set(x, 0, zP); drivers.push(dp);
    const sp = K.add("springs", helix(0.017, 1, 9, 0.0035), "blued", spG); sp.position.set(x, 0, zP); springs.push(sp);
  });
  const sh = cyl(R + 0.004, L, 64, R + 0.004, true); sh.rotateZ(-Math.PI / 2); const shear = K.add("shear", sh, "green", K.group("shear"));
  // tailpiece cam: brass cam with square drive hole, screwed to the plug tail
  const cs = new THREE.Shape(); cs.absarc(0, 0, 0.05, Math.PI * 0.25, Math.PI * 1.75, false); cs.lineTo(0.0, -0.15); cs.lineTo(0.04, -0.15); cs.closePath();
  const camGeo = extrude(cs, 0.04, 0.003); camGeo.rotateY(Math.PI / 2); const camG = K.group("cam", rotor); K.add("cam", camGeo, "brass", camG).position.x = -L / 2 - 0.04;
  { const sq = K.add("cam", box(0.03, 0.05, 0.05), "steel", camG); sq.position.x = -L / 2 - 0.02; }
  screw65(K, "cam", camG, "steel", [-L / 2 - 0.062, 0, 0], 0.016, 0.007, "-z");
  // deadbolt in a brass bolt case (guide) fixed to the door edge
  const boltG = K.group("bolt"); const bolt = new THREE.Group(); boltG.add(bolt);
  K.add("bolt", rbox(0.1, 0.09, 0.5, 0.012), "steel", bolt); K.add("bolt", box(0.03, 0.04, 0.04), "dark", bolt).position.set(0, 0.055, -0.1);
  for (const zz of [-0.18, 0.18]) { const gv = K.add("bolt", box(0.102, 0.012, 0.01), "dark", bolt); gv.position.set(0, 0.0, zz); }
  bolt.position.set(-L / 2 - 0.04, -0.27, 0);
  { const bc = sat(K.add("housing", box(0.13, 0.13, 0.9), "brass", hg)); bc.position.set(-L / 2 - 0.04, -0.27, -0.2);
    const slot = K.add("housing", box(0.132, 0.1, 0.52), "dark", hg); slot.position.set(-L / 2 - 0.04, -0.27, 0.0);
    const face = sat(K.add("housing", rbox(0.16, 0.2, 0.02, 0.01), "brass", hg)); face.position.set(-L / 2 - 0.04, -0.27, 0.26);
    for (const s of [-1, 1]) screw65(K, "housing", hg, "brass", [-L / 2 - 0.04, -0.27 + s * 0.08, 0.272], 0.011, 0.005, "z");
    // cam follower bracket linking the tail cam to the bolt (slotted drive plate)
    const br = K.add("housing", box(0.02, 0.2, 0.05), "steel", hg); br.position.set(-L / 2 - 0.04, -0.16, -0.1); }
  K.add("key", box(0.6, 0.016, 0.006), "dark", keyG).position.set(-0.04, -0.035, zP + 0.0145);
  K.add("key", box(0.6, 0.012, 0.006), "dark", keyG).position.set(-0.04, 0.015, zP - 0.0145);
  const clip = new THREE.TorusGeometry(R - 0.01, 0.006, 8, 48, TAU * 0.85); clip.rotateY(Math.PI / 2); K.add("plug", clip, "blued", plugG).position.x = -L / 2 + 0.01;
  const kw = K.add("plug", box(0.02, 0.2, 0.034), "dark", plugG); kw.position.set(L / 2 + 0.035, 0.0, zP);
  const rest = -0.035;
  let lkPh = 0;
  K.flow({ pts: [[0.9, -0.2, zP], [0.45, -0.2, zP]], c0: 0x5fb8ff, n: 6, speed: 0.25, size: 0.03, active: () => (lkPh === 2 ? 1 : 0) });
  const rarc = []; for (let i = 0; i <= 16; i++) { const a = Math.PI / 2 - (i / 16) * Math.PI / 2; rarc.push([L / 2 + 0.08, 0.28 * Math.sin(a), 0.28 * Math.cos(a)]); }
  K.flow({ pts: rarc, c0: 0xffd27a, n: 8, speed: 0.25, size: 0.03, active: () => (lkPh === 4 ? 1 : 0) });
  K.flow({ pts: [[-L / 2 - 0.04, -0.4, 0.3], [-L / 2 - 0.04, -0.4, -0.05]], c0: 0x4dff9a, n: 6, speed: 0.2, size: 0.03, active: () => (lkPh === 5 ? 1 : 0) });
  const lb = [
    mkLabel65(K.root, "1 PINS BLOCK PLUG", "#e05a5a", 0, 0.66, zP, 0.38),
    mkLabel65(K.root, "2 WRONG KEY JAMMED", "#e05a5a", 0, 0.66, zP, 0.40),
    mkLabel65(K.root, "3 BITTING LIFTS PINS", "#5fb8ff", 0.1, 0.66, zP, 0.40),
    mkLabel65(K.root, "4 SHEAR LINE ALIGNED ✓", "#3ae07a", 0, 0.66, zP, 0.42),
    mkLabel65(K.root, "5 PLUG & CAM TURN", "#ffe066", 0.05, 0.66, zP, 0.38),
    mkLabel65(K.root, "6 DEADBOLT RETRACTS", "#3ae07a", -0.3, 0.66, 0.1, 0.38),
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
    fadeLb(lb, ph); fitLabels65(lb, ph);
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
  // ---- barrel: moulded body, front half (+z) cut away so the click mechanism, refill and spring are visible ----
  const barrelMat = () => new THREE.MeshPhysicalMaterial({ color: 0x1f3f8f, roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.15, side: THREE.DoubleSide });
  const outerP = [[0.012, -0.62], [0.03, -0.56], [0.055, -0.46], [0.058, -0.3], [0.058, 0.42], [0.06, 0.43], [0.045, 0.44]];
  { const g = latheArc(shellProfile(outerP, 0.005), 64, Math.PI, Math.PI); const m = K.add("barrel", g, "blue", bg); m.material = barrelMat(); }
  // chrome trim ring at the barrel joint + pocket clip on the back (-z)
  { const tr = K.add("barrel", new THREE.TorusGeometry(0.0595, 0.004, 8, 64), "steel", bg); tr.rotation.x = Math.PI / 2; tr.position.y = 0.3; }
  { const clip = K.add("barrel", tube([[0, 0.41, -0.06], [0, 0.43, -0.085], [0, 0.38, -0.09], [0, 0.2, -0.084], [0, 0.12, -0.078]], 0.006, 40), "steel", bg);
    const ball = K.add("barrel", new THREE.SphereGeometry(0.009, 16, 12), "steel", bg); ball.position.set(0, 0.125, -0.074);
    const root = K.add("barrel", box(0.03, 0.03, 0.03), "steel", bg); root.position.set(0, 0.415, -0.07); }
  // tapered chrome nose cone with threaded joint
  K.add("barrel", lathe([[0.012, -0.625], [0.02, -0.6], [0.04, -0.54], [0.056, -0.47], [0.057, -0.455], [0.05, -0.455]], 64), "steel", bg);
  { const th = K.add("barrel", thread(0.05, 0.03, 0.006, 0.002), "steel", bg); th.position.y = -0.44; }
  const grip = K.add("barrel", new THREE.CylinderGeometry(0.06, 0.06, 0.16, 64, 1, true, Math.PI, Math.PI), "knurl", bg); grip.position.y = -0.36;
  // fixed internal barrel guide tracks: longitudinal ribs moulded inside the upper barrel (long & short alternating stops)
  const ribs = K.group("ribs");
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + Math.PI / 4; const len = i % 2 ? 0.2 : 0.14; const r = K.add("ribs", box(0.01, len, 0.012), "clearPlastic", ribs); r.material.opacity = 0.95; r.material.color.set(0x7fc8ff); r.material.transparent = false; r.material.depthWrite = true; r.position.set(Math.sin(a) * 0.05, 0.4 - len / 2, Math.cos(a) * 0.05); r.rotation.y = a;
    // rib root fused to barrel wall
    const root = K.add("ribs", box(0.012, len, 0.012), "blue", ribs); root.position.set(Math.sin(a) * 0.055, 0.4 - len / 2, Math.cos(a) * 0.055); root.rotation.y = a; }
  // crown of angled stop teeth at the bottom of the guide tracks (the ledge the ratchet cams lock against)
  { const crown = K.add("ribs", sawRing(0.049, 0.018, 8, 0.012, true), "clearPlastic", ribs); crown.position.y = 0.2; crown.material.color.set(0x7fc8ff); crown.material.transparent = false; crown.material.opacity = 1; crown.material.side = THREE.DoubleSide; }
  const top = new THREE.Group(); K.root.add(top);
  // plunger clicker: push button with angled teeth on its lower rim
  const plG = K.group("plunger", top); K.add("plunger", cyl(0.03, 0.15, 40), "blue", plG).position.y = 0.475; K.add("plunger", new THREE.SphereGeometry(0.03, 32, 12, 0, TAU, 0, Math.PI / 2), "blue", plG).position.y = 0.55;
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; const f = K.add("plunger", box(0.006, 0.12, 0.006), "blue", plG); f.position.set(Math.sin(a) * 0.031, 0.48, Math.cos(a) * 0.031); f.rotation.y = a; }
  { const ring = K.add("plunger", sawRing(0.03, 0.025, 8, 0.012, false), "steel", plG); ring.position.y = 0.405; ring.material.side = THREE.DoubleSide; }
  const thG = K.group("thrustCam", top); K.add("thrustCam", sawRing(0.034, 0.06, 8, 0.02, false), "white", thG).position.y = 0.37; thG.children[0].material.side = THREE.DoubleSide;
  K.add("thrustCam", cyl(0.034, 0.004, 40), "white", thG).position.y = 0.4;
  // thrust cam guide splines on its outside that ride in the barrel tracks (so it slides but cannot rotate)
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU; const sp = K.add("thrustCam", box(0.008, 0.05, 0.01), "white", thG); sp.position.set(Math.sin(a) * 0.038, 0.37, Math.cos(a) * 0.038); sp.rotation.y = a; }
  const mover = new THREE.Group(); K.root.add(mover);
  const ratchet = new THREE.Group(); K.group("ratchet", mover).add(ratchet);
  K.add("ratchet", sawRing(0.033, 0.06, 8, 0.02, true), "orange", ratchet).position.y = 0.29; ratchet.children[0].material.side = THREE.DoubleSide;
  K.add("ratchet", cyl(0.033, 0.004, 40), "orange", ratchet).position.y = 0.26;
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + Math.PI / 4; const l = K.add("ratchet", box(0.012, 0.035, 0.016), "orange", ratchet); l.position.set(Math.sin(a) * 0.04, 0.29, Math.cos(a) * 0.04); l.rotation.y = a;
    // angled cam face on each lug
    const tip = K.add("ratchet", box(0.012, 0.012, 0.016), "orange", ratchet); tip.position.set(Math.sin(a) * 0.04, 0.312, Math.cos(a) * 0.04); tip.rotation.y = a; tip.rotation.z = 0.6; }
  K.add("ratchet", cyl(0.014, 0.05, 24), "orange", ratchet).position.y = 0.235; // stem socket receiving the refill top
  const rf = K.group("refill", mover);
  K.add("refill", cyl(0.012, 0.8, 24), "clearPlastic", rf).position.y = -0.14;
  K.add("refill", cyl(0.008, 0.5, 16), "ink", rf).position.y = -0.24;
  // ink follower plug at the top of the ink column + vent hole
  K.add("refill", cyl(0.0085, 0.02, 16), "white", rf).position.y = 0.02;
  // side ears (crimped lugs) on the refill that the return spring bears against
  for (const s of [-1, 1]) { const ear = K.add("refill", box(0.012, 0.012, 0.008), "steel", rf); ear.position.set(s * 0.016, -0.355, 0); }
  K.add("refill", cyl(0.024, 0.01, 32), "steel", rf).position.y = -0.36;
  // brass ballpoint tip: tapered body, small socket, rotating tungsten-carbide ball
  K.add("refill", lathe([[0.002, -0.6], [0.006, -0.59], [0.009, -0.575], [0.012, -0.55], [0.012, -0.53], [0.001, -0.53]], 32), "brass", rf);
  { const sock = K.add("refill", cyl(0.005, 0.006, 20), "brass", rf); sock.position.y = -0.596; }
  K.add("refill", new THREE.SphereGeometry(0.0035, 16, 12), "steel", rf).position.y = -0.6;
  const spr = K.add("spring", helix(0.02, 1, 10, 0.0028), "steel", K.group("spring")); spr.position.y = -0.5;
  let pnPh = 0;
  K.flow({ pts: [[0, 0.75, 0], [0, 0.58, 0]], c0: 0x5fb8ff, n: 5, speed: 0.25, size: 0.03, active: () => (pnPh === 0 || pnPh === 4 ? 1 : 0) });
  K.flow({ pts: [[0.09, -0.48, 0], [0.09, -0.34, 0]], c0: 0x4dff9a, n: 5, speed: 0.2, size: 0.025, active: () => (pnPh === 2 || pnPh === 5 ? 1 : 0) });
  const lb = [
    mkLabel65(K.root, "1 PRESS PLUNGER", "#5fb8ff", 0.0, 0.76, 0.08, 0.34),
    mkLabel65(K.root, "2 CAM STEPS PAST RIB", "#ff9820", 0.0, 0.76, 0.08, 0.38),
    mkLabel65(K.root, "3 LOCKED OUT (SHALLOW)", "#3ae07a", 0.0, 0.76, 0.08, 0.40),
    mkLabel65(K.root, "4 CARBIDE BALL WRITES", "#5fb8ff", 0.0, 0.76, 0.08, 0.40),
    mkLabel65(K.root, "5 PRESS AGAIN", "#ff9820", 0.0, 0.76, 0.08, 0.32),
    mkLabel65(K.root, "6 RETRACT (DEEP GROOVE)", "#3ae07a", 0.0, 0.76, 0.08, 0.40),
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
    fadeLb(lb, ph); fitLabels65(lb, ph);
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
  // skeleton front plate: machined brass plate with large openings, carried on 4 turned pillar posts from the rear plate
  { const fs = new THREE.Shape(); fs.absarc(C.x, C.y, 0.66, 0, TAU, false);
    const inner = new THREE.Path(); inner.absarc(C.x, C.y, 0.56, 0, TAU, true); fs.holes.push(inner);
    for (let i = 0; i < 4; i++) { const a0 = (i / 4) * TAU + 0.25, a1 = ((i + 1) / 4) * TAU - 0.25; const h = new THREE.Path(); h.absarc(C.x, C.y, 0.54, a0, a1, false); h.absarc(C.x, C.y, 0.2, a1, a0, true); h.closePath(); fs.holes.push(h); }
    const fp = K.add("case", extrude(fs, 0.014, 0.002, 48), "brass", cg); fp.position.z = 0.25; }
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + Math.PI / 4; const px = C.x + Math.cos(a) * 0.6, py = C.y + Math.sin(a) * 0.6;
    rod65(K, "case", [px, py, -0.042], [px, py, 0.243], 0.012, "brass", cg, 20);
    for (const [yy, rr] of [[-0.02, 0.02], [0.2, 0.02]]) { const col = K.add("case", cyl(rr, 0.018, 20), "brass", cg); col.rotation.x = Math.PI / 2; col.position.set(px, py, yy); }
    screw65(K, "case", cg, "blued", [px, py, 0.258], 0.016, 0.006, "z");
    screw65(K, "case", cg, "blued", [px, py, -0.064], 0.016, 0.006, "-z"); }
  // chapter ring with minute ticks on the front plate
  for (let i = 0; i < 60; i++) { if (i % 5 === 0) continue; const a = (i / 60) * TAU; const tk = K.add("case", box(0.004, 0.022, 0.004), "dark", cg); tk.position.set(C.x + Math.sin(a) * 0.61, C.y + Math.cos(a) * 0.61, 0.259); tk.rotation.z = -a; }
  const plate = K.add("case", cyl(0.64, 0.015, 96), "brass", cg); plate.rotation.x = Math.PI / 2; plate.position.set(C.x, C.y, -0.05); plate.material = plate.material.clone(); plate.material.color.set(0x8a6a2a); plate.material.roughness = 0.5; K.parts.case.meshes[2].material.userData = {};
  const bez = new THREE.TorusGeometry(0.66, 0.018, 16, 120); K.add("case", bez, "brass", cg).position.set(C.x, C.y, 0.25);
  { const rb = new THREE.TorusGeometry(0.64, 0.012, 12, 120); K.add("case", rb, "brass", cg).position.set(C.x, C.y, -0.05); }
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
  // jewel bearings: ruby jewels set in polished brass chatons in the rear plate, with the arbor pivots running in them
  for (const P of [Pb, C, P3, P4, Pe, Pp, Pbal]) {
    const ch = K.add("case", cyl(0.017, 0.006, 24), "brass", cg); ch.rotation.x = Math.PI / 2; ch.position.set(P.x, P.y, -0.04);
    const jw = K.add("case", cyl(0.01, 0.007, 24), "ruby", cg); jw.rotation.x = Math.PI / 2; jw.position.set(P.x, P.y, -0.039);
    const hp = K.add("case", cyl(0.003, 0.008, 12), "dark", cg); hp.rotation.x = Math.PI / 2; hp.position.set(P.x, P.y, -0.038); }
  // balance cock: engraved brass bridge from the rear plate over the balance, screwed down, carrying the upper jewel & hairspring stud
  { const dir = new THREE.Vector2(Pbal.x - C.x, Pbal.y - C.y).normalize(); const ex = Pbal.x + dir.x * 0.2, ey = Pbal.y + dir.y * 0.2;
    rod65(K, "case", [ex, ey, -0.04], [ex, ey, 0.19], 0.012, "brass", cg, 16);
    const br = K.add("case", bar(new THREE.Vector3(ex, ey, 0.19), new THREE.Vector3(Pbal.x, Pbal.y, 0.19), 0.034, 0.012), "brass", cg);
    screw65(K, "case", cg, "blued", [ex, ey, 0.197], 0.012, 0.005, "z");
    const uj = K.add("case", cyl(0.011, 0.006, 20), "ruby", cg); uj.rotation.x = Math.PI / 2; uj.position.set(Pbal.x, Pbal.y, 0.19);
    rod65(K, "case", [Pbal.x, Pbal.y, 0.15], [Pbal.x, Pbal.y, 0.19], 0.004, "steel", K.group("balance"), 10); }
  // pallet cock bridge
  { const ex = Pp.x + 0.12, ey = Pp.y + 0.1; rod65(K, "case", [ex, ey, -0.04], [ex, ey, 0.14], 0.01, "brass", cg, 16);
    K.add("case", bar(new THREE.Vector3(ex, ey, 0.14), new THREE.Vector3(Pp.x, Pp.y, 0.14), 0.026, 0.01), "brass", cg);
    screw65(K, "case", cg, "blued", [ex, ey, 0.146], 0.011, 0.005, "z"); }
  // barrel: add cover lid rim and ratchet wheel with click spring on the rear (winding side)
  { const lid = K.add("barrel", new THREE.TorusGeometry(0.2, 0.006, 8, 64), "brass", barrel); lid.position.z = 0.0; }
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
    mkLabel65(K.root, "1 MAINSPRING TORQUE", "#ff9820", C.x, C.y + 0.84, 0.2, 0.40),
    mkLabel65(K.root, "2 ESCAPE WHEEL", "#eab308", C.x, C.y + 0.84, 0.2, 0.36),
    mkLabel65(K.root, "3 BALANCE & HAIRSPRING", "#5fb8ff", C.x, C.y + 0.84, 0.2, 0.42),
    mkLabel65(K.root, "4 UNLOCK: TICK!", "#3ae07a", C.x, C.y + 0.84, 0.2, 0.34),
    mkLabel65(K.root, "5 IMPULSE KICK", "#f59e0b", C.x, C.y + 0.84, 0.2, 0.34),
    mkLabel65(K.root, "6 LOCK: TOCK · STEP", "#3ae07a", C.x, C.y + 0.84, 0.2, 0.38),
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
    fadeLb(lb, ph); fitLabels65(lb, ph);
    hud.draw(p);
  } };
}

export const BUILDERS = { bulb: buildBulb, phone: buildPhone, lock: buildLock, pen: buildPen, clock: buildClock };

export { MAT, gear, gearShape, extrude, helix, spiral, lathe, cyl, box, bar, tube, rbox, thread, glowSprite, sm, lerp, clamp, TAU, Helix };
