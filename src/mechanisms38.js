// v80: Everyday Life — stovetop moka pot (cutaway like the user's reference photo: the back half of every casting is kept, cut faces are hatched)
import * as THREE from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Kit, MAT, cyl, box, extrude, sm, TAU } from "./mechanisms.js";
import { MOKA_T, MOKA_STEPS, mokaState, makeMokaHud } from "./medviz.js";

// ── v80: auto-sized, non-clipping step labels (same helper as mechanisms37.js) ──
const LABEL_CAM = { cam: null };
function mkLabel38(parent, text, color, x, y, z, w = 0.22) {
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
const fadeLb38 = (arr, ph) => arr.forEach((l, i) => {
  if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18;
  else l.material.opacity = 0;
});
const _lv = new THREE.Vector3(), _lr = new THREE.Vector3(), _lu = new THREE.Vector3();
function fitLabels38(arr, ph) {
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
    window.__lb38 = { l: sx - hw / wpp + dx, r: sx + hw / wpp + dx, t: sy - hh / wpp - dy, b: sy + hh / wpp - dy, y0, y1 }; // on-screen label rect, read by the layout check
    if (dx || dy) {
      const wp = l.parent;
      const a = _lr.clone().multiplyScalar(dx * wpp).addScaledVector(_lu, dy * wpp);
      if (wp) { wp.updateWorldMatrix(true, false); const q = wp.getWorldQuaternion(new THREE.Quaternion()).invert(); a.applyQuaternion(q); const sc = wp.getWorldScale(new THREE.Vector3()); a.divide(sc); }
      l.position.add(a);
    }
  });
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

const lerp = (a, b, t) => a + (b - a) * t;
const c01 = (x) => Math.max(0, Math.min(1, x));
const grp = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
const PI = Math.PI;

// distance to the wall of a regular polygon whose apothem is 1, at angle th (flat faces centred on th = 0, 45°, …)
const polyK = (th, n) => { const s = TAU / n; const d = ((th % s) + s * 1.5) % s - s / 2; return 1 / Math.cos(d); };
// sweep a closed (r, y) section about Y. Point = [r, y, polygon amount 0..1, optional (th, r, y) => [r, y]].
// Returns the swept skin and, separately, the two flat cut faces so the section can be hatched.
function sweep(profile, { a0 = PI, a1 = TAU, n = 48, sides = 8, caps = true, closed = true } = {}) {
  const at = (p, th) => { let r = p[0], y = p[1]; if (p[3]) [r, y] = p[3](th, r, y); r *= lerp(1, polyK(th, sides), p[2] || 0); return [r * Math.cos(th), y, r * Math.sin(th), r]; };
  const pos = [], uv = [], idx = [], NP = profile.length, M = closed ? NP : NP - 1;
  let run = 0; const vs = profile.map((p, j) => { if (j) run += Math.hypot(p[0] - profile[j - 1][0], p[1] - profile[j - 1][1]); return run; });
  for (let i = 0; i <= n; i++) { const th = lerp(a0, a1, i / n); profile.forEach((p, j) => { const q = at(p, th); pos.push(q[0], q[1], q[2]); uv.push(th * 0.45, vs[j] * 3); }); }
  for (let i = 0; i < n; i++) for (let j = 0; j < M; j++) { const a = i * NP + j, b = i * NP + (j + 1) % NP, c = a + NP, d = b + NP; idx.push(a, c, b, b, c, d); }
  let skin = new THREE.BufferGeometry(); skin.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); skin.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); skin.setIndex(idx);
  skin = toCreasedNormals(skin, 0.52);
  let cut = null;
  if (caps) {
    const cp = [], cu = [], ci = [];
    [a0, a1].forEach((th) => { const q = profile.map((p) => at(p, th)), tri = THREE.ShapeUtils.triangulateShape(q.map((v) => new THREE.Vector2(v[3], v[1])), []); const base = cp.length / 3;
      q.forEach((v) => { cp.push(v[0], v[1], v[2]); cu.push(v[0] * 22, v[1] * 22); }); tri.forEach((t) => ci.push(...t.map((k) => k + base))); });
    cut = new THREE.BufferGeometry(); cut.setAttribute("position", new THREE.Float32BufferAttribute(cp, 3)); cut.setAttribute("uv", new THREE.Float32BufferAttribute(cu, 2)); cut.setIndex(ci); cut.computeVertexNormals();
  }
  return { skin, cut };
}
function hatchTex(bg, line) {
  const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"); g.fillStyle = bg; g.fillRect(0, 0, 64, 64); g.strokeStyle = line; g.lineWidth = 3;
  for (let k = -64; k <= 128; k += 16) { g.beginPath(); g.moveTo(k, 64); g.lineTo(k + 64, 0); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const DSM = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, side: THREE.DoubleSide, ...o });
const castAl = (color = 0xc3c8ce, rough = 0.36) => { const f = MAT.white(); const m = DSM(color, { metalness: 0.68, roughness: rough + 0.06 }); m.normalMap = f.normalMap; m.normalScale = new THREE.Vector2(0.09, 0.09); return m; };
const cutMat = (bg = "#dfe3e8", line = "#78828d") => { const m = DSM(0xffffff, { metalness: 0.25, roughness: 0.55 }); m.map = hatchTex(bg, line); m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -1; return m; };
function addSweep(K, id, parent, profile, mat, cmat, opt) { const s = sweep(profile, opt); const a = own(K, id, new THREE.Mesh(s.skin, mat), parent); if (s.cut) own(K, id, new THREE.Mesh(s.cut, cmat || mat), parent); return a; }
// half disc with a real triangular grid of holes (cut edge on z = 0), optionally domed
function perforatedHalf(R, t, hole, pitch, dome = 0, rim = 0.006) {
  const s = new THREE.Shape(); s.moveTo(R, 0); s.absarc(0, 0, R, 0, -PI, true); s.closePath();
  const dy = pitch * 0.866; let row = 0;
  for (let y = -pitch * 0.55; y > -R; y -= dy, row++) for (let x = -R - (row % 2) * pitch / 2; x <= R; x += pitch) { if (Math.hypot(x, y) > R - rim - hole) continue; const h = new THREE.Path(); h.absarc(x, y, hole, 0, TAU, false); s.holes.push(h); }
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 10 }); g.rotateX(PI / 2);
  if (dome) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const q = Math.hypot(p.getX(i), p.getZ(i)) / R; p.setY(i, p.getY(i) + dome * (1 - q * q)); } }
  g.computeVertexNormals(); return g;
}
// half volume of liquid seen through the cut: a front face (z = 0) and a rippling surface; rebuilt in place as the level moves
function mkLiquid(parent, front, top, riAt, roAt, fr) {
  const NL = fr.length, NA = 48, F = new THREE.BufferGeometry(), S = new THREE.BufferGeometry();
  const fp = new Float32Array(NL * 4 * 3), sp = new Float32Array((NA + 1) * 2 * 3), fi = [], si = [];
  for (let i = 0; i < NL - 1; i++) for (const o of [0, 2]) { const a = i * 4 + o; fi.push(a, a + 1, a + 4, a + 1, a + 5, a + 4); }
  for (let i = 0; i < NA; i++) { const a = i * 2; si.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const nrm = (n, v) => { const q = new Float32Array(n * 3); for (let i = 0; i < n; i++) q.set(v, i * 3); return new THREE.BufferAttribute(q, 3); };
  F.setAttribute("position", new THREE.BufferAttribute(fp, 3)); F.setAttribute("normal", nrm(NL * 4, [0, 0, 1])); F.setIndex(fi);
  S.setAttribute("position", new THREE.BufferAttribute(sp, 3)); S.setAttribute("normal", nrm((NA + 1) * 2, [0, 1, 0])); S.setIndex(si);
  const mf = new THREE.Mesh(F, front), ms = new THREE.Mesh(S, top);
  [mf, ms].forEach((m) => { m.raycast = () => {}; m.frustumCulled = false; m.renderOrder = 3; parent.add(m); }); ms.renderOrder = 4;
  return (yb, yt, amp, t) => {
    const on = yt > yb + 0.0008; mf.visible = ms.visible = on; if (!on) return;
    fr.forEach((f, i) => { const y = typeof f === "function" ? Math.min(yt, f(yb, yt)) : lerp(yb, yt, f), ro = roAt(y), ri = riAt(y); fp.set([-ro, y, 0.0004, -ri, y, 0.0004, ri, y, 0.0004, ro, y, 0.0004], i * 12); });
    const ro = roAt(yt), ri = riAt(yt);
    for (let i = 0; i <= NA; i++) { const th = PI + (i / NA) * PI, c = Math.cos(th), s = Math.sin(th), k = polyK(th, 8), w = amp * Math.sin(th * 7 + t * 9); sp.set([ri * c, yt + w * 0.4, ri * s, ro * k * c, yt - w * 0.5, ro * k * s], i * 6); }
    F.attributes.position.needsUpdate = S.attributes.position.needsUpdate = true;
  };
}
// falling stream: a round tube whose centre line and radius are re-written every frame
function mkStream(parent, mat, seg = 18, rs = 10) {
  const g = new THREE.BufferGeometry(), p = new Float32Array((seg + 1) * (rs + 1) * 3), nn = new Float32Array(p.length), ix = [];
  for (let i = 0; i < seg; i++) for (let j = 0; j < rs; j++) { const a = i * (rs + 1) + j, b = a + rs + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
  g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nn, 3)); g.setIndex(ix);
  const m = new THREE.Mesh(g, mat); m.raycast = () => {}; m.frustumCulled = false; m.renderOrder = 6; parent.add(m);
  m.userData.set = (at, rad) => {
    for (let i = 0; i <= seg; i++) { const u = i / seg, [x, y] = at(u), [x2, y2] = at(u + 0.01); let tx = x2 - x, ty = y2 - y; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l; const r = rad(u);
      for (let j = 0; j <= rs; j++) { const a = (j / rs) * TAU, c = Math.cos(a), s = Math.sin(a), k = (i * (rs + 1) + j) * 3; nn[k] = -ty * c; nn[k + 1] = tx * c; nn[k + 2] = s; p[k] = x - ty * c * r; p[k + 1] = y + tx * c * r; p[k + 2] = s * r; } }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  };
  return m;
}
const dummy = new THREE.Object3D();
function mkInst(parent, geo, mat, n, order = 5) { const m = new THREE.InstancedMesh(geo, mat, n); m.raycast = () => {}; m.frustumCulled = false; m.renderOrder = order; parent.add(m); return m; }
function setInst(m, i, x, y, z, s, sy = s, rz = 0, ry = 0) { dummy.position.set(x, y, z); dummy.rotation.set(0, ry, rz, "YXZ"); dummy.scale.set(Math.max(s, 1e-5), Math.max(sy, 1e-5), Math.max(s, 1e-5)); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); }

export function buildMokaPot() {
  const K = new Kit();
  const G = (id) => K.group(id);
  const TUBE_END = 0.036, PITCH = 0.0092;
  // thread section shared by the male neck and the female skirt: ridges climb one pitch per turn
  const helixUp = (th, r, y) => [r, y + PITCH * (th / TAU - 0.75)];

  // ── gas burner, flames & cast-iron grate (part "burner") ──
  const bu = G("burner");
  {
    const iron = DSM(0x2a2d32, { metalness: 0.45, roughness: 0.7 }), pan = DSM(0x9aa1aa, { metalness: 0.85, roughness: 0.35 }), alu = DSM(0xaab0b8, { metalness: 0.85, roughness: 0.45 }), enamel = DSM(0x17191d, { metalness: 0.2, roughness: 0.35, clearcoat: 0.6 }), dk = DSM(0x0c0d10, { roughness: 0.9 });
    const full = { a0: 0, a1: TAU, n: 72, caps: false };
    addSweep(K, "burner", bu, [[0.001, -0.128], [0.262, -0.128], [0.266, -0.122], [0.266, -0.112], [0.258, -0.112], [0.25, -0.12], [0.1, -0.12], [0.094, -0.114], [0.001, -0.114]], pan, null, full);
    addSweep(K, "burner", bu, [[0.03, -0.12], [0.062, -0.12], [0.066, -0.098], [0.086, -0.09], [0.088, -0.07], [0.03, -0.07]], alu, null, full);
    addSweep(K, "burner", bu, [[0.001, -0.07], [0.083, -0.07], [0.086, -0.066], [0.082, -0.059], [0.05, -0.054], [0.001, -0.052]], enamel, null, full);
    for (let i = 0; i < 28; i++) { const a = ((i + 0.5) / 28) * TAU, m = own(K, "burner", new THREE.Mesh(box(0.003, 0.011, 0.007), dk), bu); m.position.set(Math.cos(a) * 0.0872, -0.079, Math.sin(a) * 0.0872); m.rotation.y = -a; }
    // spark electrode & flame-safety thermocouple beside the ring
    const cer = DSM(0xf1efe9, { roughness: 0.4 }), cop = DSM(0xb87345, { metalness: 0.95, roughness: 0.35 });
    rod(bu, K, "burner", [0.05, -0.121, 0.092], [0.05, -0.088, 0.092], 0.0045, cer); rod(bu, K, "burner", [0.05, -0.089, 0.092], [0.05, -0.07, 0.088], 0.0013, pan);
    rod(bu, K, "burner", [-0.05, -0.121, 0.094], [-0.05, -0.072, 0.09], 0.0028, cop);
    // four grate fingers carry the pot; each is one casting: finger + leg + foot, joined by a ring
    const ft = new THREE.Shape(); [[0.045, 0], [0.225, 0], [0.24, -0.008], [0.25, -0.113], [0.236, -0.113], [0.224, -0.026], [0.21, -0.018], [0.07, -0.014], [0.048, -0.01]].forEach(([x, y], i) => (i ? ft.lineTo(x, y) : ft.moveTo(x, y))); ft.closePath();
    const fg = extrude(ft, 0.011, 0.0012);
    for (let i = 0; i < 4; i++) { const m = own(K, "burner", new THREE.Mesh(fg, iron), bu); m.position.y = -0.0012; m.rotation.y = PI / 4 + i * PI / 2; }
    const rg = own(K, "burner", new THREE.Mesh(new THREE.TorusGeometry(0.236, 0.0055, 10, 72), iron), bu); rg.rotation.x = PI / 2; rg.position.y = -0.056;
  }
  const NF = 28;
  const flGeo = new THREE.ConeGeometry(1, 1, 10, 4, true); { const p = flGeo.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getY(i) + 0.5, r = Math.pow(Math.sin(PI * Math.min(1, 0.22 + v * 0.78)), 0.8) + 0.02; const h = Math.hypot(p.getX(i), p.getZ(i)) || 1; p.setXYZ(i, p.getX(i) / h * r, v, p.getZ(i) / h * r); } }
  const flA = new THREE.MeshBasicMaterial({ color: 0x2f6df6, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide }), flB = new THREE.MeshBasicMaterial({ color: 0x9fe3ff, transparent: true, opacity: 0.85, depthWrite: false });
  const flO = mkInst(bu, flGeo, flA, NF, 4), flI = mkInst(bu, flGeo, flB, NF, 5);

  // ── lower boiler (part "boiler"): octagonal casting with flat floor, sloping shoulder and round threaded neck ──
  const bo = G("boiler"), boM = castAl(0xa3a9b1, 0.36), boC = cutMat();
  {
    const male = []; for (let k = 0; k < 4; k++) { const y = 0.274 + k * PITCH; male.push([0.0995, y, 0, helixUp], [0.1035, y + PITCH * 0.42, 0, helixUp], [0.1035, y + PITCH * 0.58, 0, helixUp]); }
    addSweep(K, "boiler", bo, [
      [0.002, 0.004], [0.152, 0.004], [0.155, 0, 1], [0.165, 0, 1], [0.1685, 0.004, 1], [0.169, 0.012, 1], [0.1365, 0.232, 1], [0.133, 0.241, 1], [0.112, 0.256, 0.6], [0.101, 0.264], [0.0995, 0.268], ...male, [0.0995, 0.314], [0.0985, 0.318],
      [0.0905, 0.318], [0.0905, 0.262], [0.1, 0.25, 0.3], [0.123, 0.236, 1], [0.1255, 0.229, 1], [0.1565, 0.02, 1], [0.152, 0.013, 1], [0.002, 0.012],
    ], boM, boC);
  }
  // ── safety valve on the boiler wall, above the water line (part "safetyValve") ──
  const sv = G("safetyValve");
  {
    const br = DSM(0xc99a45, { metalness: 0.95, roughness: 0.3 }), brD = DSM(0x9a7331, { metalness: 0.95, roughness: 0.4 }), st = DSM(0xd5dae0, { metalness: 0.95, roughness: 0.25 });
    const g = grp(sv, -0.1425, 0.192, 0); g.rotation.z = PI / 2 - 0.146; // axis square to the sloping wall, local +Y points outward
    const pc = (r, h, y, mat, seg = 24, r2 = r) => { const m = own(K, "safetyValve", new THREE.Mesh(cyl(r, h, seg, r2), mat), g); m.position.y = y; return m; };
    pc(0.0165, 0.003, 0.0045, st); pc(0.0145, 0.012, 0.012, br, 6); pc(0.0108, 0.008, 0.022, br, 24, 0.0095); // washer, outer hex, nose
    pc(0.0082, 0.03, -0.006, brD); [-0.008, -0.0115, -0.015, -0.0185].forEach((y) => { const t = own(K, "safetyValve", new THREE.Mesh(new THREE.TorusGeometry(0.0082, 0.0011, 8, 28), brD), g); t.rotation.x = PI / 2; t.position.y = y; });
    pc(0.0135, 0.007, -0.0105, br, 6); // inner lock nut
    const bore = own(K, "safetyValve", new THREE.Mesh(new THREE.CircleGeometry(0.0055, 20), DSM(0x2b2110, { roughness: 0.8 })), g); bore.rotation.x = -PI / 2; bore.position.y = 0.0262;
    pc(0.0026, 0.008, 0.0275, st, 14); // spring-loaded pin showing in the vent bore
  }

  // ── funnel with coffee basket and dip tube (part "funnel") ──
  const fu = G("funnel"), fuM = castAl(0xbcc2c9, 0.26), fuC = cutMat("#f1f3f6", "#9aa2ac");
  addSweep(K, "funnel", fu, [[0.0215, TUBE_END], [0.0215, 0.187], [0.025, 0.199], [0.083, 0.236], [0.0872, 0.244], [0.0875, 0.3182], [0.1015, 0.3182], [0.1015, 0.3215], [0.0842, 0.3215], [0.0842, 0.246], [0.081, 0.24], [0.0225, 0.202], [0.0185, 0.189], [0.0185, TUBE_END]], fuM, fuC);
  { const p = own(K, "funnel", new THREE.Mesh(perforatedHalf(0.0838, 0.002, 0.0023, 0.0092), DSM(0xb4bac2, { metalness: 0.95, roughness: 0.3 })), fu); p.position.y = 0.2478; }

  // ── coffee bed (part "coffeeBed") ──
  const cb = G("coffeeBed"), cbM = DSM(0x3a2416, { roughness: 0.95 });
  const BED0 = 0.248, BED1 = 0.3135;
  {
    const bump = (th, r, y) => [r, y + 0.0009 * Math.sin(th * 23) + 0.0007 * Math.sin(r * 700 + th * 11)];
    addSweep(K, "coffeeBed", cb, [[0.001, BED0], [0.0838, BED0], [0.0838, BED1 - 0.002], ...[0.076, 0.066, 0.056, 0.046, 0.036, 0.026, 0.014, 0.001].map((r) => [r, BED1, 0, bump])], cbM, cbM);
  }
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const NG = 640, grains = mkInst(cb, new THREE.DodecahedronGeometry(1, 0), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.85 }), NG, 0);
  for (let i = 0; i < NG; i++) { const top = i < 190; const x = (rnd() * 2 - 1) * 0.0815, z = top ? -rnd() * Math.sqrt(Math.max(0, 0.0815 ** 2 - x * x)) : 0, y = top ? BED1 + 0.0003 : lerp(BED0 + 0.002, BED1 - 0.001, rnd()); const s = 0.0011 + rnd() * 0.0013; setInst(grains, i, x, y, z, s, s, rnd() * 6, rnd() * 6); }
  { const c = new THREE.Color(); for (let i = 0; i < NG; i++) { c.set([0x2e1a0f, 0x452c1a, 0x20120a, 0x573922][i % 4]); grains.setColorAt(i, c); } }
  const wetM = new THREE.MeshPhysicalMaterial({ color: 0x1c0d05, roughness: 0.25, transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide });
  const wet = mkLiquid(cb, wetM, new THREE.MeshPhysicalMaterial({ color: 0x5a3216, transparent: true, opacity: 0, depthWrite: false }), () => 0.0001, () => 0.0838, [0, 1]);

  // ── upper filter plate and rubber gasket ──
  const fp = G("filterPlate"), fpM = DSM(0xc6ccd3, { metalness: 0.95, roughness: 0.26 });
  { const p = own(K, "filterPlate", new THREE.Mesh(perforatedHalf(0.0795, 0.0022, 0.0021, 0.0088, 0.0045, 0.008), fpM), fp); p.position.y = 0.3262;
    addSweep(K, "filterPlate", fp, [[0.0745, 0.3222], [0.0798, 0.3222], [0.0798, 0.3268], [0.0745, 0.3272]], fpM, fpM); }
  const ga = G("gasket");
  addSweep(K, "gasket", ga, [[0.08, 0.3217], [0.1025, 0.3217], [0.1035, 0.3228], [0.1035, 0.3298], [0.1025, 0.331], [0.081, 0.331], [0.08, 0.3298]], DSM(0xe8e2d2, { roughness: 0.75 }), cutMat("#efe9da", "#b7ac90"));

  // ── upper chamber with threaded skirt, spout and hinge lugs (part "upperChamber") ──
  const up = G("upperChamber"), upM = castAl(0xabb1b9, 0.32), upC = cutMat();
  const wallIn = (y) => (y < 0.372 ? lerp(0.106, 0.1165, c01((y - 0.36) / 0.012)) : lerp(0.1165, 0.1435, (y - 0.372) / 0.194));
  {
    const V0 = 0.3, SP = 0.078; // half angle and depth of the pouring notch under the spout
    const notch = (dr) => (th, r, y) => { const s = Math.max(0, 1 - (th - PI) / V0) * SP; return [r - dr * s, y - s]; };
    const fem = []; for (let k = 3; k >= 0; k--) { const y = 0.274 + k * PITCH; fem.push([0.1043, y + PITCH * 0.58, 0, helixUp], [0.1043, y + PITCH * 0.42, 0, helixUp], [0.1003, y, 0, helixUp]); }
    addSweep(K, "upperChamber", up, [
      [0.1175, 0.268, 1], [0.12, 0.271, 1], [0.12, 0.322, 1], [0.1165, 0.33, 1], [0.1165, 0.336, 1], [0.1245, 0.35, 1], [0.1525, 0.566, 1, notch(0.13)], [0.1435, 0.566, 1, notch(0.139)], [0.1165, 0.372, 1], [0.106, 0.361, 0.7], [0.085, 0.3575, 0.2], [0.046, 0.363],
      [0.046, 0.3525], [0.0785, 0.338], [0.0785, 0.331], [0.1045, 0.331], [0.1045, 0.3125], ...fem, [0.1045, 0.27], [0.1055, 0.268],
    ], upM, upC);
    // V-shaped pouring spout, wall 3 mm, open into the notch
    const N = 14, pos = [], ix = [], cut = [], ci = [];
    const outE = (u) => [lerp(-0.1425, -0.216, Math.pow(u, 1.5)), lerp(0.478, 0.566, u)], wallE = (u, d) => { const s = 1 - u, th = PI + V0 * u, y = 0.566 - SP * s - (1 - u) * 0.01, r = (0.1525 - 0.13 * SP * s - d) * polyK(th, 8); return [r * Math.cos(th), y, r * Math.sin(th)]; };
    for (const d of [0, 1]) for (let i = 0; i <= N; i++) { const u = i / N, [ox, oy] = outE(u), e = wallE(u, 0); for (let j = 0; j <= 6; j++) { const v = j / 6, off = d * 0.0042; pos.push(lerp(ox, e[0], v) + off * (1 - v * 0.6), lerp(oy, e[1], v), lerp(0, e[2], v) * (1 - d * 0.06) + 0 * v); } }
    const R1 = 7, S1 = (N + 1) * R1; for (const d of [0, 1]) for (let i = 0; i < N; i++) for (let j = 0; j < 6; j++) { const a = d * S1 + i * R1 + j; ix.push(a, a + 1, a + R1, a + 1, a + R1 + 1, a + R1); }
    for (let j = 0; j < 6; j++) { const a = N * R1 + j; ix.push(a, a + 1, a + S1, a + 1, a + S1 + 1, a + S1); }
    let g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); g.setIndex(ix); g = toCreasedNormals(g, 0.6); own(K, "upperChamber", new THREE.Mesh(g, upM), up);
    for (let i = 0; i <= N; i++) { const [x, y] = outE(i / N); cut.push(x, y, 0, x + 0.0042, y, 0); if (i < N) { const a = i * 2; ci.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const cg = new THREE.BufferGeometry(); cg.setAttribute("position", new THREE.Float32BufferAttribute(cut, 3)); cg.setAttribute("uv", new THREE.Float32BufferAttribute(cut.filter((_, i) => i % 3 !== 2).map((v) => v * 22), 2)); cg.setIndex(ci); cg.computeVertexNormals(); own(K, "upperChamber", new THREE.Mesh(cg, upC), up);
    // hinge lugs (pair) and the tongue that carries the handle, cast onto the wall
    const lug = new THREE.Shape(); lug.moveTo(0.143, 0.545); lug.lineTo(0.166, 0.558); lug.absarc(0.1665, 0.579, 0.0085, -0.6, PI * 0.9, false); lug.lineTo(0.149, 0.566); lug.closePath();
    [-0.0165, 0.0165].forEach((z) => { const m = own(K, "upperChamber", new THREE.Mesh(extrude(lug, 0.006, 0.0008), upM), up); m.position.z = z; });
    const tg = own(K, "upperChamber", new THREE.Mesh(box(0.052, 0.017, 0.012), upM), up); tg.position.set(0.169, 0.541, 0);
    const pad = own(K, "upperChamber", new THREE.Mesh(box(0.012, 0.03, 0.036), upM), up); pad.position.set(0.149, 0.541, 0);
  }

  // ── central riser column with two outlet slots under its cap (part "column") ──
  const co = G("column"), coM = castAl(0xb6bcc4, 0.28), coC = cutMat("#e6e9ee", "#8d959f");
  addSweep(K, "column", co, [[0.046, 0.3525], [0.046, 0.363], [0.034, 0.371], [0.0275, 0.384], [0.0255, 0.402], [0.0235, 0.505], [0.0172, 0.505], [0.0185, 0.402], [0.0205, 0.386], [0.0262, 0.369]], coM, coC);
  addSweep(K, "column", co, [[0.0172, 0.505], [0.0235, 0.505], [0.0232, 0.53], [0.0172, 0.53]], coM, coC, { a0: PI + 0.62, a1: TAU - 0.62, n: 30 });
  addSweep(K, "column", co, [[0.001, 0.53], [0.0238, 0.53], [0.0245, 0.533], [0.0225, 0.541], [0.013, 0.5455], [0.001, 0.546]], coM, coC);

  // ── lid with knob and hinge knuckle (part "lid") ──
  const li = G("lid"), liM = castAl(0xafb5bd, 0.3), liC = cutMat();
  addSweep(K, "lid", li, [[0.157, 0.5665, 1], [0.1575, 0.574, 1], [0.153, 0.577, 1], [0.1, 0.602, 1], [0.034, 0.622, 1], [0.03, 0.627, 0.4], [0.001, 0.627], [0.001, 0.6185], [0.03, 0.616, 1], [0.098, 0.5955, 1], [0.149, 0.5715, 1], [0.15, 0.5665, 1]], liM, liC);
  { // beak over the spout
    const s = new THREE.Shape(); s.moveTo(-0.15, 0); s.lineTo(-0.217, 0); s.lineTo(-0.15, -0.05); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 0.005, bevelEnabled: false }); g.rotateX(PI / 2); const m = own(K, "lid", new THREE.Mesh(g, liM), li); m.position.y = 0.572;
    const kn = new THREE.Shape(); kn.moveTo(0.146, 0.567); kn.lineTo(0.1665, 0.5705); kn.absarc(0.1665, 0.579, 0.0085, -PI / 2, PI * 0.62, false); kn.lineTo(0.146, 0.5795); kn.closePath(); own(K, "lid", new THREE.Mesh(extrude(kn, 0.022, 0.0008), liM), li);
    const pin = DSM(0xe2e6ea, { metalness: 0.95, roughness: 0.2 }); rod(li, K, "lid", [0.1665, 0.579, -0.024], [0.1665, 0.579, 0.024], 0.0034, pin, 16); [-0.0235, 0.0235].forEach((z) => { const m = own(K, "lid", new THREE.Mesh(cyl(0.0055, 0.0025, 20), pin), li); m.rotation.x = PI / 2; m.position.set(0.1665, 0.579, z); });
    // fluted bakelite knob held by a screw from below
    const bk = DSM(0x1b1c20, { roughness: 0.38, clearcoat: 0.45 });
    addSweep(K, "lid", li, [[0.001, 0.627], [0.0205, 0.627], [0.0215, 0.631, 1], [0.0225, 0.645, 1], [0.0305, 0.688, 1], [0.0325, 0.697, 1], [0.0305, 0.703, 1], [0.02, 0.7055], [0.001, 0.706]], bk, null, { a0: 0, a1: TAU, n: 80, sides: 10, caps: false, closed: false });
    const sc = own(K, "lid", new THREE.Mesh(cyl(0.0085, 0.004, 24), pin), li); sc.position.set(0, 0.6165, 0); rod(li, K, "lid", [0, 0.614, 0], [0, 0.65, 0], 0.0035, pin, 12);
  }

  // ── handle (part "handle") ──
  const ha = G("handle");
  {
    const c = new THREE.CatmullRomCurve3([[0.166, 0.541, 0.013], [0.19, 0.5435, 0.0135], [0.222, 0.545, 0.0145], [0.248, 0.534, 0.016], [0.259, 0.505, 0.0165], [0.258, 0.462, 0.016], [0.25, 0.415, 0.0145], [0.245, 0.378, 0.0125], [0.25, 0.35, 0.0105], [0.262, 0.332, 0.008]].map((p) => new THREE.Vector3(...p)), false, "centripetal");
    const A = [], B = []; for (let i = 0; i <= 44; i++) { const u = i / 44, p = c.getPoint(u), q = c.getPoint(Math.min(1, u + 0.004)), o = c.getPoint(Math.max(0, u - 0.004)); const d = new THREE.Vector2(q.x - o.x, q.y - o.y).normalize(); A.push([p.x - d.y * p.z, p.y + d.x * p.z]); B.unshift([p.x + d.y * p.z, p.y - d.x * p.z]); }
    const s = new THREE.Shape(); [...A, ...B].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.018, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.004, bevelOffset: -0.004, bevelSegments: 5 }); g.translate(0, 0, -0.009);
    own(K, "handle", new THREE.Mesh(g, DSM(0x1c1d21, { roughness: 0.4, clearcoat: 0.45 })), ha);
    const ss = DSM(0xd9dee3, { metalness: 0.95, roughness: 0.22 }); rod(ha, K, "handle", [0.184, 0.543, -0.017], [0.184, 0.543, 0.017], 0.0036, ss, 14);
    [1, -1].forEach((k) => { const h = own(K, "handle", new THREE.Mesh(cyl(0.0075, 0.0032, 28), ss), ha); h.rotation.x = PI / 2; h.position.set(0.184, 0.543, k * 0.0162); const sl = own(K, "handle", new THREE.Mesh(box(0.0115, 0.0016, 0.0012), DSM(0x4a5058, { roughness: 0.6 })), ha); sl.position.set(0.184, 0.543, k * 0.0177); sl.rotation.z = 0.6; });
  }

  // ── liquids, bubbles & steam (not clickable; they live inside the part they belong to) ──
  const waterF = new THREE.MeshPhysicalMaterial({ color: 0x3f9fe0, roughness: 0.12, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide }), waterS = new THREE.MeshPhysicalMaterial({ color: 0x9fd6f7, roughness: 0.08, transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide });
  const cofF = new THREE.MeshPhysicalMaterial({ color: 0x35180a, roughness: 0.18, transparent: true, opacity: 0.93, depthWrite: false, side: THREE.DoubleSide }), cremaS = new THREE.MeshPhysicalMaterial({ color: 0xa8683a, roughness: 0.35, side: THREE.DoubleSide, transparent: true, opacity: 0.98 });
  const cofT = new THREE.MeshPhysicalMaterial({ color: 0x6b3415, roughness: 0.14, clearcoat: 0.7, transparent: true, opacity: 0.93, side: THREE.DoubleSide });
  const water = mkLiquid(bo, waterF, waterS, (y) => (y > TUBE_END + 0.0002 ? 0.0217 : 0.0001), (y) => lerp(0.1565, 0.1255, (y - 0.02) / 0.209) - 0.0006, [0, () => TUBE_END, () => TUBE_END + 0.0004, 1]);
  const pool = mkLiquid(up, cofF, cremaS, (y) => (y > 0.384 ? 0.0268 : y > 0.371 ? lerp(0.034, 0.0275, (y - 0.371) / 0.013) : lerp(0.046, 0.034, (y - 0.363) / 0.008)), (y) => wallIn(y) - 0.0006, [0, 0.08, 0.2, 0.55, 1]);
  const unit = cyl(1, 1, 28); unit.translate(0, 0.5, 0);
  const col = (parent, r, mat, ord = 3) => { const m = new THREE.Mesh(unit, mat); m.scale.set(r, 1, r); m.raycast = () => {}; m.renderOrder = ord; parent.add(m); m.userData.set = (a, b) => { m.visible = b > a + 0.0005; m.position.y = a; m.scale.y = Math.max(1e-4, b - a); }; return m; };
  const tubeW = col(fu, 0.0178, new THREE.MeshPhysicalMaterial({ color: 0x3f9fe0, roughness: 0.1, transparent: true, opacity: 0.6, depthWrite: false }), 4);
  const coneW = new THREE.Mesh(sweep([[0.0005, 0.19], [0.0178, 0.19], [0.0222, 0.2025], [0.0805, 0.2405], [0.0815, 0.2452], [0.0005, 0.2452]]).cut, waterF); coneW.position.z = 0.0004; coneW.raycast = () => {}; coneW.renderOrder = 3; fu.add(coneW);
  const plenum = new THREE.Mesh(sweep([[0.0005, 0.331], [0.074, 0.3275], [0.077, 0.3375], [0.046, 0.352], [0.0258, 0.3695], [0.0195, 0.388], [0.0005, 0.388]]).cut, cofF); plenum.position.z = 0.0004; plenum.raycast = () => {}; plenum.renderOrder = 3; co.add(plenum);
  const colC = col(co, 0.0163, cofT, 5);
  const stL = mkStream(co, cofT), stR = mkStream(co, cofT);
  const NB = 46, bubM = new THREE.MeshPhysicalMaterial({ color: 0xf4fbff, roughness: 0.05, transparent: true, opacity: 0.75, depthWrite: false }), bub = mkInst(bo, new THREE.SphereGeometry(1, 12, 9), bubM, NB, 6);
  const NS = 26, tb = mkInst(fu, new THREE.SphereGeometry(1, 12, 9), bubM, NS, 7);
  const NP = 22, puffM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, depthWrite: false }), puff = mkInst(co, new THREE.SphereGeometry(1, 12, 9), puffM, NP, 8);
  const bs = Array.from({ length: NB }, () => { const x = (rnd() * 2 - 1) * 0.142; return { x: Math.abs(x) < 0.03 ? x + 0.05 * Math.sign(x || 1) : x, z: -rnd() * 0.035 + 0.002, f: rnd(), v: 0.6 + rnd() * 0.8, s: 0.0016 + rnd() * 0.0032 }; });

  // ── flow arrows ──
  const S0 = { cur: mokaState(0) }, on = (k) => () => S0.cur[k];
  for (const x of [-0.085, 0.085]) {
    K.flow({ pts: [[x, 0.232, 0.004], [x * 1.05, 0.195, 0.006], [x * 1.12, 0.148, 0.006]], c0: 0xf59e0b, c1: 0xef4444, n: 5, speed: 0.07, size: 0.014, parent: bo, active: on("steamPush") });
    K.flow({ pts: [[x * 1.1, 0.03, 0.006], [x * 0.7, 0.022, 0.008], [x * 0.28, 0.022, 0.01], [x * 0.07, 0.034, 0.02]], c0: 0x0ea5e9, n: 6, speed: 0.08, size: 0.012, parent: bo, active: on("lift") });
    K.flow({ pts: [[x * 0.25, 0.2, 0.006], [x * 0.55, 0.245, 0.006], [x * 0.6, 0.28, 0.006], [x * 0.42, 0.322, 0.006], [x * 0.2, 0.36, 0.006]], c0: 0x38bdf8, c1: 0xd97706, n: 8, speed: 0.08, size: 0.012, parent: cb, active: on("extract") });
  }
  K.flow({ pts: [[0, 0.04, 0.02], [0, 0.12, 0.021], [0, 0.215, 0.02]], c0: 0x0284c7, n: 9, speed: 0.12, size: 0.014, parent: fu, active: on("lift") });
  K.flow({ pts: [[0, 0.35, 0.019], [0, 0.43, 0.019], [0, 0.515, 0.019]], c0: 0xf59e0b, n: 7, speed: 0.13, size: 0.013, parent: co, active: on("rise") });
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.52, c = Math.cos(a), s = Math.sin(a); K.flow({ pts: [[c * 0.1, -0.05, s * 0.1], [c * 0.118, -0.028, s * 0.118], [c * 0.128, -0.006, s * 0.128]], c0: 0xf97316, n: 3, speed: 0.045, size: 0.012, parent: bu, active: on("flame") }); }

  const COL = ["#38bdf8", "#fbbf24", "#60a5fa", "#fb923c", "#f59e0b", "#a855f7"];
  const lb = ["1 · FLAME HEATS THE WATER", "2 · STEAM PRESSURE BUILDS", "3 · WATER CLIMBS THE FUNNEL TUBE", "4 · HOT WATER EXTRACTS THE COFFEE", "5 · COFFEE RISES AND POURS OUT", "6 · STEAM GURGLES: TURN OFF THE HEAT"].map((s, i) => mkLabel38(K.root, s, COL[i], 0, 0.775, 0, [0.11, 0.085, 0.09, 0.066, 0.1, 0.19][i]));
  const hud = makeMokaHud();
  const CAMS = [
    [[0.01, 0.1, 0], 0.35, [0.2, 0.16, 1]],
    [[-0.005, 0.134, 0], 0.236, [-0.16, 0.16, 1]],
    [[0, 0.168, 0], 0.26, [0.14, 0.14, 1]],
    [[0, 0.295, 0], 0.185, [0.18, 0.2, 1]],
    [[0.015, 0.474, 0], 0.255, [0.12, 0.18, 1]],
    [[0.02, 0.25, 0], 0.52, [0.18, 0.16, 1]],
  ];
  return {
    K, deskLift: 0.115, deskZoom: 1.38, closeup: "filterPlate", closeDir: [0.7, 0.9, 5], steps: MOKA_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      burner: [0, -0.05, 0], boiler: [0, -0.015, 0], safetyValve: [-0.2, -0.03, 0], funnel: [0, -0.02, 0.27], coffeeBed: [0, 0.02, 0.3], filterPlate: [0, 0.04, 0.33], gasket: [0, 0.055, 0.28],
      upperChamber: [0, 0.095, 0], column: [0, 0.105, 0.2], lid: [0, 0.155, 0], handle: [0.085, 0.095, 0],
    },
    animate(t) {
      const p = ((t % MOKA_T) + MOKA_T) % MOKA_T, S = mokaState(p); S0.cur = S;
      for (let i = 0; i < NF; i++) { const a = ((i + 0.5) / NF) * TAU, k = S.flame * (0.86 + 0.14 * Math.sin(t * 17 + i * 2.4) * Math.sin(t * 11 + i)), x = Math.cos(a), z = Math.sin(a);
        setInst(flO, i, x * 0.088, -0.079, z * 0.088, 0.0085 * Math.min(1, S.flame * 1.5), 0.066 * k, -0.42, -a); setInst(flI, i, x * 0.0885, -0.079, z * 0.0885, 0.0045 * Math.min(1, S.flame * 1.5), 0.03 * k, -0.42, -a); }
      flO.visible = flI.visible = S.flame > 0.02; flO.instanceMatrix.needsUpdate = flI.instanceMatrix.needsUpdate = true;
      water(0.0125, S.level, 0.0009 * S.boil, t); pool(0.3632, S.pool, 0.0011 * Math.max(S.pour, S.sputter), t);
      tubeW.userData.set(TUBE_END - 0.002, S.tube); tubeW.material.opacity = 0.6 - 0.25 * S.gurgle; coneW.visible = S.cone > 0.02; coneW.scale.y = 1;
      wet(BED0 + 0.0002, lerp(BED0, BED1, S.wet), 0, t); wetM.opacity = 0.62;
      plenum.visible = S.plenum > 0.05; colC.userData.set(0.375, lerp(0.375, 0.529, S.col));
      // streams leave the two slots sideways and fall in an arc onto the coffee below
      [stL, stR].forEach((m, k) => { const d = k ? 1 : -1, pr = S.pour * (S.sputter > 0 ? c01(0.35 + Math.sin(t * 13 + k * 2) * 0.9) : 1); m.visible = pr > 0.04; if (!m.visible) return; const y1 = Math.max(0.3645, S.pool) - 0.002, reach = 0.058 + 0.004 * Math.sin(t * 5 + k);
        const H = 0.52 - y1; m.userData.set((u) => [d * (0.012 + reach * (1 - Math.pow(1 - Math.min(u, 1), 1.7)) + u * 0.006), 0.518 + 0.02 * u * 4 * Math.max(0, 0.25 - u) - H * u * u], (u) => (0.0068 - 0.002 * u + 0.0007 * Math.sin(u * 14 - t * 16)) * Math.sqrt(pr)); });
      // bubbles: seeds on the hot floor at first, then a rolling simmer
      bs.forEach((b, i) => { const act = S.boil > 0.02 && i / NB < 0.25 + S.boil * 0.75, h = S.level - 0.016, u = (b.f + t * b.v * 0.45) % 1; setInst(bub, i, b.x * (S.level < 0.05 ? 1.02 : 1), 0.015 + h * u, b.z, act && h > 0.004 ? b.s * (0.45 + 0.55 * S.boil) * Math.min(1, 6 * (1 - u)) * (0.4 + 0.6 * u) : 0); }); bub.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < NS; i++) { const u = (i / NS + t * 0.75 * (0.8 + 0.4 * ((i * 7) % 5) / 5)) % 1, a = i * 2.4; setInst(tb, i, Math.sin(a + t * 6) * 0.0105, lerp(0.03, 0.235, u), 0.011 + Math.cos(a) * 0.006, S.gurgle * (0.0026 + ((i * 13) % 7) * 0.0006)); } tb.instanceMatrix.needsUpdate = true; tb.visible = S.gurgle > 0.02;
      for (let i = 0; i < NP; i++) { const u = (i / NP + t * 0.42) % 1, d = i % 2 ? 1 : -1, w = Math.sin(i * 5 + t * 2); setInst(puff, i, d * (0.028 + u * 0.075 + 0.006 * w), 0.52 + u * 0.05 + 0.004 * w, 0.004 - (i % 5) * 0.006, S.sputter * (0.005 + 0.013 * u) * Math.min(1, (1 - u) * 3)); } puff.instanceMatrix.needsUpdate = true; puff.visible = S.sputter > 0.02;
      lb.forEach((l) => { if (l.userData.base) l.userData.base.y = 0.775 + li.position.y; }); // keep the label above the lid in the exploded view
      fadeLb38(lb, S.ph); fitLabels38(lb, S.ph);
      hud.draw(p);
    },
  };
}
