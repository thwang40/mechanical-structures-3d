import * as THREE from "three";
import { Kit, gear, helix, spiral, lathe, cyl, box, tube, rbox, extrude, sm, lerp, clamp, TAU } from "./mechanisms.js";
import { stepIdx, MW_T, MW_STEPS, microwaveState, makeMicrowaveHud, WM_T, WM_STEPS, washerState, makeWasherHud, DW_T, DW_STEPS, dishwasherState, makeDishwasherHud, AF_T, AF_STEPS, airFryerState, makeAirFryerHud, PC_T, PC_STEPS, pressureState, makePressureHud, RO_T, RO_STEPS, roState, makeRoHud } from "./medviz.js";
function mkLabel8(parent, text, color, x, y, z, w = 0.28) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 96; const g = c.getContext("2d");
  g.fillStyle = "rgba(10,16,28,0.82)"; g.strokeStyle = color; g.lineWidth = 6; g.beginPath(); g.roundRect(4, 4, 248, 88, 22); g.fill(); g.stroke();
  g.fillStyle = color; let fs = 42; g.font = "bold 42px system-ui, sans-serif"; while (g.measureText(text).width > 226 && fs > 18) { fs -= 2; g.font = "bold " + fs + "px system-ui, sans-serif"; } g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 128, 50);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, depthTest: false })); s.scale.set(w, w * 0.375, 1); s.position.set(x, y, z); s.renderOrder = 31; s.raycast = () => {}; parent.add(s); return s;
}
const fadeLb8 = (arr, ph) => arr.forEach((l, i) => { if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18; else l.material.opacity = 0; });

// ── v71 auto-sized, viewport-fitted step labels (same behaviour as v65 mkLabel65 / fitLabels65) ──
const LABEL_CAM71 = { cam: null };
function mkLabel71(parent, text, color, x, y, z, w = 0.24) {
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
  s.onBeforeRender = (renderer, scene, cam) => { LABEL_CAM71.cam = cam; };
  parent.add(s); return s;
}
const _lv71 = new THREE.Vector3(), _lr71 = new THREE.Vector3(), _lu71 = new THREE.Vector3();
function fitLabels71(arr, ph) {
  const cam = LABEL_CAM71.cam;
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
  _lr71.set(e[0], e[1], e[2]).normalize(); _lu71.set(e[4], e[5], e[6]).normalize();
  const tanH = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2);
  arr.forEach((l, i) => {
    if (!l.userData.base) l.userData.base = l.position.clone();
    l.position.copy(l.userData.base);
    if (i !== ph) return;
    l.updateWorldMatrix(true, false);
    l.getWorldPosition(_lv71);
    const dist = cam.position.distanceTo(_lv71);
    const wpp = (2 * dist * tanH) / H;
    const aspect = l.userData.aspect || 2.6;
    if (!l.userData.baseScale) l.userData.baseScale = l.scale.clone();
    l.scale.copy(l.userData.baseScale);
    let sw = l.scale.x;
    if (mob) { const want = Math.min(230, (x1 - x0) * 0.62) * wpp; if (sw < want) { const k = want / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; } }
    const maxW = (x1 - x0 - 6) * wpp; if (sw > maxW) { const k = maxW / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; }
    const hw = sw / 2, hh = sw / aspect / 2;
    const p = _lv71.clone().project(cam);
    const sx = (p.x + 1) / 2 * W, sy = (1 - p.y) / 2 * H;
    let dx = 0, dy = 0;
    if (sx - hw / wpp < x0) dx = x0 - (sx - hw / wpp);
    if (sx + hw / wpp > x1) dx = x1 - (sx + hw / wpp);
    if (sy - hh / wpp < y0) dy = (sy - hh / wpp) - y0;
    if (sy + hh / wpp > y1) dy = (sy + hh / wpp) - y1;
    if (dx || dy) {
      const wp = l.parent;
      const a = _lr71.clone().multiplyScalar(dx * wpp).addScaledVector(_lu71, dy * wpp);
      if (wp) { wp.updateWorldMatrix(true, false); const q = wp.getWorldQuaternion(new THREE.Quaternion()).invert(); a.applyQuaternion(q); const sc = wp.getWorldScale(new THREE.Vector3()); a.divide(sc); }
      l.position.add(a);
    }
  });
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const S01 = (x) => sm(clamp(x, 0, 1));
function glowMat(c, o = 0.5) { return new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }); }
function glow(parent, geo, c, o) { const m = new THREE.Mesh(geo, glowMat(c, o)); m.renderOrder = 30; m.raycast = () => {}; parent.add(m); return m; }
function setEm(mat, color, k) { if (mat.userData.hl) return; mat.emissive.setRGB(color[0], color[1], color[2]); mat.emissiveIntensity = k; }
function own(K, id, mesh, parent) { mesh.userData.part = id; if (!K.parts[id]) K.group(id); (parent || K.group(id)).add(mesh); K.parts[id].meshes.push(mesh); return mesh; }
function label(parent, text, color, pos, w = 0.16) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 96; const g = c.getContext("2d");
  g.fillStyle = "rgba(10,16,28,0.8)"; g.strokeStyle = color; g.lineWidth = 6; g.beginPath(); g.roundRect(4, 4, 248, 88, 22); g.fill(); g.stroke();
  g.fillStyle = color; g.font = "bold 46px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 128, 50);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, depthTest: false })); s.scale.set(w, w * 0.375, 1); s.position.copy(pos); s.renderOrder = 31; s.raycast = () => {}; parent.add(s); return s;
}
const fade = (s, on) => (s.material.opacity += ((on ? 1 : 0) - s.material.opacity) * 0.15);
function cutLathe(pts, seg = 72) { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg, Math.PI / 4, 1.5 * Math.PI); g.computeVertexNormals(); return g; }
function cutMesh(K, id, pts, key, parent, arg, seg) { const m = K.mat(id, key, arg); m.side = THREE.DoubleSide; const mesh = new THREE.Mesh(cutLathe(pts, seg), m); return own(K, id, mesh, parent); }
// fin block: fins spaced along x, spanning h (y) and d (z), plus copper tubes along x
function finBlock(K, id, parent, { w, h, d, n, tubes = 3, key = "steel", arg, tubeKey = "copper" }) {
  const g = new THREE.Group(); parent.add(g);
  for (let i = 0; i < n; i++) K.add(id, box(0.0025, h, d), key, g, arg).position.set(-w / 2 + (i + 0.5) * (w / n), 0, 0);
  for (let j = 0; j < tubes; j++) for (const dz of [-d * 0.25, d * 0.25]) K.add(id, cyl(0.0045, w + 0.02, 10).rotateZ(Math.PI / 2), tubeKey, g).position.set(0, -h / 2 + (j + 0.5) * (h / tubes), dz);
  for (const s of [-1, 1]) K.add(id, box(0.006, h + 0.01, d + 0.006), "steel", g).position.set(s * (w / 2 + 0.006), 0, 0);
  return g;
}
const flame = (parent, r, n, y, x0 = 0, z0 = 0, tilt = -0.5, big = 1) => { const out = []; const fG = new THREE.ConeGeometry(0.008 * big, 0.045 * big, 10, 1, true).translate(0, 0.0225 * big, 0), fI = new THREE.ConeGeometry(0.0045 * big, 0.024 * big, 8, 1, true).translate(0, 0.012 * big, 0);
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU; const g = new THREE.Group(); g.position.set(x0 + Math.cos(a) * r, y, z0 + Math.sin(a) * r); g.rotation.set(0, -a, tilt); parent.add(g); out.push({ g, o: glow(g, fG, 0x3a6bff, 0), i: glow(g, fI, 0x9fe8ff, 0), ph: Math.random() * 6 }); } return out; };
const setFlames = (fl, t, k) => { for (const f of fl) { const s = 1 + 0.18 * Math.sin(t * 14 + f.ph) + 0.1 * Math.sin(t * 23 + f.ph * 2); f.g.scale.set(1, s * (0.35 + 0.65 * k), 1); f.o.material.opacity = k * 0.55; f.i.material.opacity = k * 0.8; } };


// ---- extra helpers (v6A) ----
function inst(K, id, geo, key, parent, list, arg) { const m = new THREE.InstancedMesh(geo, K.mat(id, key, arg), list.length); const o = new THREE.Object3D();
  list.forEach((p, i) => { o.position.set(p[0], p[1], p[2]); o.rotation.set(p[3] || 0, p[4] || 0, p[5] || 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
  m.instanceMatrix.needsUpdate = true; return own(K, id, m, parent); }
const wavePts = (a, b, amp, n, axis = "y") => { const out = []; for (let i = 0; i <= n; i++) { const t = i / n; const p = [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; const s = Math.sin(t * n * 0.5 * Math.PI) * amp; if (axis === "y") p[1] += s; else p[2] += s; out.push(p); } return out; };
const spiralPts = (r, y0, y1, turns, n = 40, x0 = 0, z0 = 0, dir = 1) => { const out = []; for (let i = 0; i <= n; i++) { const t = i / n, a = dir * t * turns * TAU; out.push([x0 + Math.cos(a) * r, lerp(y0, y1, t), z0 + Math.sin(a) * r]); } return out; };
function cutLatheX(pts, seg = 64) { const g = cutLathe(pts, seg); g.rotateZ(-Math.PI / 2); return g; }

// =============== Microwave oven (v71 realistic) ===============
export function buildMicrowaveOven() {
  const K = new Kit(); const W = 0.72, H = 0.42, D = 0.46, CY = 0.23, CX = -0.1;
  const screw71 = (id, parent, pos, axis = "y", r = 0.004) => {
    const g = new THREE.Group(); g.position.set(...pos); parent.add(g);
    if (axis === "z") g.rotation.x = Math.PI / 2; else if (axis === "-z") g.rotation.x = -Math.PI / 2; else if (axis === "x") g.rotation.z = -Math.PI / 2;
    K.add(id, lathe([[0, 0], [r * 0.9, 0], [r, r * 0.35], [r, r * 0.7], [r * 0.8, r], [0, r]], 16), "steel", g);
    K.add(id, box(r * 1.7, r * 0.3, r * 0.25), "dark", g).position.y = r * 0.8;
  };
  // ── wrap-around sheet-metal casing: folded top/side wrap, base plate with folded hem, rear louvres, rubber feet, control panel with display + buttons ──
  const cs = K.group("casing", K.root, true);
  K.add("casing", rbox(W, H, D, 0.02), "glass", cs, 0xd8dde6).position.set(0, CY, 0);
  K.add("casing", box(W - 0.01, 0.006, D - 0.01), "steel", cs).position.set(0, 0.022, 0); // base plate
  for (const s of [-1, 1]) K.add("casing", box(W, 0.01, 0.012), "steel", cs).position.set(0, 0.026, s * (D / 2 - 0.01));
  for (const x of [-0.3, 0.3]) for (const z of [-0.18, 0.18]) { K.add("casing", lathe([[0, 0], [0.018, 0], [0.02, 0.004], [0.016, 0.018], [0, 0.018]], 16), "black", cs).position.set(x, 0.0, z); }
  for (let i = 0; i < 6; i++) K.add("casing", rbox(0.06, 0.008, 0.003, 0.003), "dark", cs).position.set(0.2, 0.1 + i * 0.045, -D / 2 - 0.001); // rear vents
  for (let i = 0; i < 5; i++) K.add("casing", rbox(0.008, 0.06, 0.003, 0.003), "dark", cs).position.set(-0.3 + i * 0.05, CY + H / 2 - 0.05, -D / 2 - 0.001);
  for (const [x, y] of [[-0.33, 0.06], [0.33, 0.06], [-0.33, 0.4], [0.33, 0.4]]) screw71("casing", cs, [x, y, -D / 2 - 0.001], "-z", 0.004);
  K.add("casing", box(0.16, 0.38, 0.01), "black", cs).position.set(0.27, CY, D / 2 + 0.004);
  for (let i = 0; i < 3; i++) { K.add("casing", cyl(0.018, 0.012, 24).rotateX(Math.PI / 2), "steel", cs).position.set(0.27, CY + 0.06 - i * 0.07, D / 2 + 0.012); K.add("casing", box(0.003, 0.026, 0.003), "white", cs).position.set(0.27, CY + 0.066 - i * 0.07, D / 2 + 0.019); for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; K.add("casing", box(0.002, 0.002, 0.012), "dark", cs).position.set(0.27 + Math.cos(a) * 0.0185, CY + 0.06 - i * 0.07 + Math.sin(a) * 0.0185, D / 2 + 0.012); } }
  K.add("casing", box(0.11, 0.035, 0.006), "green", cs).position.set(0.27, CY + 0.14, D / 2 + 0.01);
  K.add("casing", rbox(0.12, 0.045, 0.003, 0.004), "dark", cs).position.set(0.27, CY + 0.14, D / 2 + 0.008);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) K.add("casing", rbox(0.03, 0.018, 0.004, 0.003), "steel", cs).position.set(0.225 + c * 0.045, CY - 0.1 - r * 0.026, D / 2 + 0.011); // keypad
  K.add("casing", rbox(0.12, 0.024, 0.012, 0.004), "steel", cs).position.set(0.27, 0.055, D / 2 + 0.012); // door release button
  // ── stainless cavity: walls with front flange frame, embossed shelf rails, mica waveguide cover with screws, lamp ──
  const cv = K.group("cavity"); const cvW = 0.46, cvH = 0.3, cvD = 0.38;
  const cvM = K.mat("cavity", "steel", "cav"); cvM.side = THREE.DoubleSide;
  for (const [g, p] of [[box(cvW, 0.004, cvD), [CX, CY - cvH / 2, 0]], [box(cvW, 0.004, cvD), [CX, CY + cvH / 2, 0]], [box(0.004, cvH, cvD), [CX - cvW / 2, CY, 0]], [box(cvW, cvH, 0.004), [CX, CY, -cvD / 2]]]) K.add("cavity", g, "steel", cv, "cav").position.set(...p);
  K.add("cavity", box(0.004, cvH, cvD), "steel", cv, "cav").position.set(CX + cvW / 2, CY, 0);
  // front flange frame around the cavity opening
  for (const y of [CY - cvH / 2 - 0.012, CY + cvH / 2 + 0.012]) K.add("cavity", box(cvW + 0.05, 0.024, 0.004), "steel", cv, "cav").position.set(CX, y, cvD / 2);
  for (const x of [CX - cvW / 2 - 0.012, CX + cvW / 2 + 0.012]) K.add("cavity", box(0.024, cvH, 0.004), "steel", cv, "cav").position.set(x, CY, cvD / 2);
  for (const s of [-1, 1]) K.add("cavity", box(0.006, 0.008, cvD - 0.06), "steel", cv, "cav").position.set(CX + s * (cvW / 2 - 0.004), CY + 0.02, 0); // shelf rails
  K.add("cavity", box(0.004, 0.06, 0.08), "dark", cv).position.set(CX + cvW / 2 - 0.004, CY + 0.08, -0.05); // waveguide port (mica cover)
  for (const [dy, dz] of [[-0.024, -0.034], [0.024, 0.034]]) screw71("cavity", cv, [CX + cvW / 2 - 0.007, CY + 0.08 + dy, -0.05 + dz], "x", 0.003);
  K.add("cavity", cyl(0.012, 0.006, 16), "white", cv).position.set(CX - 0.12, CY + cvH / 2 - 0.004, -0.1); // cavity lamp lens
  // ── door: frame with choke channel, perforated Faraday screen, inner glass, hinges with pins, handle ──
  const dr = K.group("door"); const door = new THREE.Group(); door.position.set(CX - cvW / 2 - 0.02, CY, D / 2 + 0.012); dr.add(door);
  K.add("door", rbox(0.54, 0.38, 0.018, 0.015), "glass", door, 0x3a4458).position.set(0.27, 0, 0);
  const holes = []; for (let i = 0; i < 26; i++) for (let j = 0; j < 16; j++) holes.push([0.08 + i * 0.0145, -0.11 + j * 0.0145, 0.011, Math.PI / 2]);
  inst(K, "door", cyl(0.0042, 0.003, 8), "black", door, holes);
  K.add("door", box(0.4, 0.25, 0.002), "dark", door, "mesh").position.set(0.26, 0, 0.0085);
  K.mat("door", "dark", "mesh").transparent = true; K.mat("door", "dark", "mesh").opacity = 0.35;
  // choke frame border on the inner face
  for (const y of [-0.15, 0.15]) K.add("door", box(0.44, 0.014, 0.006), "steel", door).position.set(0.26, y, -0.011);
  for (const x of [0.045, 0.475]) K.add("door", box(0.014, 0.31, 0.006), "steel", door).position.set(x, 0, -0.011);
  for (const y of [-0.13, 0.13]) { K.add("door", box(0.03, 0.03, 0.02), "steel", door).position.set(-0.005, y, -0.012); K.add("door", cyl(0.004, 0.04, 10), "steel", door).position.set(-0.005, y, -0.012); }
  for (const y of [-0.05, 0.05]) K.add("door", box(0.012, 0.012, 0.014), "dark", door).position.set(0.5, y, -0.012); // door latch hooks
  K.add("door", box(0.03, 0.3, 0.03), "steel", door).position.set(0.5, 0, 0.02);
  for (const y of [-0.13, 0.13]) K.add("door", box(0.026, 0.02, 0.03), "steel", door).position.set(0.5, y, 0.004); // handle standoffs
  // ── high-voltage transformer: laminated E-I core with clamping bolts, primary/secondary windings, HV capacitor with terminals, HV diode ──
  const tr = K.group("transformer"); const TX = 0.26;
  K.add("transformer", box(0.1, 0.08, 0.09), "dark", tr).position.set(TX, 0.08, -0.08);
  for (let i = 0; i < 9; i++) K.add("transformer", box(0.102, 0.082, 0.0012), "steel", tr).position.set(TX, 0.08, -0.122 + i * 0.0105); // core laminations edges
  for (const s of [-1, 1]) K.add("transformer", box(0.1, 0.064, 0.018), "copper", tr).position.set(TX, 0.08, -0.08 + s * 0.05);
  for (const [x, y] of [[-0.042, -0.032], [0.042, -0.032], [-0.042, 0.032], [0.042, 0.032]]) { K.add("transformer", cyl(0.003, 0.1, 8).rotateX(Math.PI / 2), "steel", tr).position.set(TX + x, 0.08 + y, -0.08); }
  K.add("transformer", box(0.12, 0.004, 0.1), "steel", tr).position.set(TX, 0.036, -0.08); // mounting foot
  for (const x of [-0.052, 0.052]) screw71("transformer", tr, [TX + x, 0.038, -0.08], "y", 0.004);
  K.add("transformer", rbox(0.055, 0.035, 0.09, 0.012).rotateY(Math.PI / 2), "steel", tr).position.set(TX, 0.06, 0.1);
  for (const z of [0.075, 0.125]) K.add("transformer", cyl(0.004, 0.012, 8), "brass", tr).position.set(TX, 0.082, z); // capacitor terminals
  K.add("transformer", box(0.03, 0.03, 0.004), "steel", tr).position.set(TX + 0.03, 0.05, 0.1); // capacitor clamp strap
  K.add("transformer", cyl(0.005, 0.03, 10), "dark", tr).position.set(TX - 0.04, 0.07, 0.1); // HV diode
  K.add("transformer", tube([[TX, 0.12, -0.08], [TX, 0.15, -0.02], [TX - 0.02, 0.2, 0.0]], 0.003, 20), "red", tr);
  K.add("transformer", tube([[TX, 0.08, 0.1], [TX, 0.14, 0.06], [TX - 0.02, 0.2, 0.02]], 0.003, 20), "red", tr);
  // ── magnetron: anode block with cooling fins, ring magnets, filament terminals with LC filter box, antenna with ceramic dome ──
  const mg = K.group("magnetron"); const mG = new THREE.Group(); mG.position.set(TX - 0.03, 0.26, -0.04); mg.add(mG);
  K.add("magnetron", box(0.08, 0.06, 0.08), "steel", mG);
  for (let i = 0; i < 7; i++) K.add("magnetron", box(0.1, 0.002, 0.1), "steel", mG, "fin").position.y = -0.03 + i * 0.01;
  for (const s of [-1, 1]) { K.add("magnetron", cyl(0.032, 0.012, 32), "black", mG).position.y = s * 0.042; K.add("magnetron", cyl(0.034, 0.002, 32), "steel", mG).position.y = s * 0.049; }
  K.add("magnetron", rbox(0.04, 0.03, 0.03, 0.004), "dark", mG).position.set(0.02, -0.055, 0); // filter box
  for (const x of [0.012, 0.028]) K.add("magnetron", cyl(0.0025, 0.012, 8), "brass", mG).position.set(x, -0.075, 0);
  const ant = K.add("magnetron", cyl(0.009, 0.04, 16).rotateZ(Math.PI / 2), "copper", mG); ant.position.set(-0.06, 0.0, 0);
  K.add("magnetron", lathe([[0, 0], [0.011, 0], [0.011, 0.012], [0.007, 0.02], [0, 0.022]], 16).rotateZ(Math.PI / 2), "white", mG).position.set(-0.08, 0, 0);
  K.add("magnetron", box(0.004, 0.09, 0.11), "steel", mG).position.set(0.0, 0, 0.0); // mounting flange plate
  const mGlow = glow(mG, new THREE.SphereGeometry(0.03, 16, 12), 0xff4ad8, 0); mGlow.position.x = -0.07;
  // ── waveguide: rectangular brass duct with bolted end flanges ──
  const wg = K.group("waveguide");
  K.add("waveguide", box(0.11, 0.065, 0.09), "steel", wg, "wg").position.set(CX + cvW / 2 + 0.05, 0.26, -0.05);
  K.mat("waveguide", "steel", "wg").color.set(0xe0c080);
  for (const x of [CX + cvW / 2 + 0.004, CX + cvW / 2 + 0.1]) { K.add("waveguide", box(0.004, 0.085, 0.11), "steel", wg, "wg").position.set(x, 0.26, -0.05); for (const [dy, dz] of [[-0.036, -0.048], [0.036, -0.048], [-0.036, 0.048], [0.036, 0.048]]) screw71("waveguide", wg, [x + 0.002, 0.26 + dy, -0.05 + dz], "x", 0.0028); }
  // ── turntable: glass plate on roller ring with wheels, drive coupler, synchronous motor underneath ──
  const tt = K.group("turntable"); const plate = new THREE.Group(); plate.position.set(CX, CY - cvH / 2 + 0.012, 0.0); tt.add(plate);
  const pM = K.mat("turntable", "stemGlass", "plate"); pM.color.set(0xd8f0e8);
  own(K, "turntable", new THREE.Mesh(cyl(0.16, 0.008, 64), pM), plate).position.y = 0.012;
  K.add("turntable", new THREE.TorusGeometry(0.1, 0.003, 6, 48).rotateX(Math.PI / 2), "dark", plate).position.y = 0.002;
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; K.add("turntable", cyl(0.008, 0.008, 12).rotateX(Math.PI / 2), "black", plate).position.set(Math.cos(a) * 0.1, 0.002, Math.sin(a) * 0.1); }
  K.add("turntable", lathe([[0, 0], [0.014, 0], [0.014, 0.006], [0.008, 0.01], [0, 0.01]], 6), "dark", plate).position.y = -0.008; // drive coupler
  const bowl = new THREE.Group(); bowl.position.y = 0.017; plate.add(bowl);
  K.add("turntable", lathe([[0.03, 0], [0.075, 0.06], [0.078, 0.062], [0.033, 0.002], [0, 0.002]], 48), "white", bowl);
  const fM = K.mat("turntable", "orange", "soup"); fM.color.set(0xe8a050);
  K.add("turntable", cyl(0.07, 0.004, 48), "orange", bowl, "soup").position.y = 0.052;
  const mols = []; for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, r = 0.02 + (i % 3) * 0.016; const g = new THREE.Group(); g.position.set(Math.cos(a) * r, 0.058, Math.sin(a) * r); bowl.add(g);
    own(K, "turntable", new THREE.Mesh(new THREE.SphereGeometry(0.006, 10, 8), K.mat("turntable", "red", "O")), g);
    for (const s of [-1, 1]) own(K, "turntable", new THREE.Mesh(new THREE.SphereGeometry(0.0038, 8, 6), K.mat("turntable", "white", "H")), g).position.set(s * 0.006, 0.004, 0);
    mols.push(g); }
  const motor = K.add("turntable", cyl(0.025, 0.03, 20), "dark", tt); motor.position.set(CX, CY - cvH / 2 - 0.02, 0);
  K.add("turntable", box(0.07, 0.003, 0.06), "steel", tt).position.set(CX, CY - cvH / 2 - 0.036, 0); // motor bracket
  K.add("turntable", cyl(0.004, 0.02, 8), "steel", tt).position.set(CX, CY - cvH / 2 - 0.004, 0);
  // ── cooling fan: axial blades, hub, wire guard ring, motor ──
  const fn = K.group("fan"); const fan = new THREE.Group(); fan.position.set(TX + 0.03, 0.24, -0.19); fn.add(fan);
  for (let i = 0; i < 5; i++) { const b = K.add("fan", rbox(0.05, 0.022, 0.003, 0.008), "white", fan, "fb"); const a = (i / 5) * TAU; b.position.set(Math.cos(a) * 0.03, Math.sin(a) * 0.03, 0); b.rotation.set(0, 0.5, a); }
  K.add("fan", cyl(0.012, 0.02, 16).rotateX(Math.PI / 2), "dark", fan);
  K.mat("fan", "white", "fb").color.set(0x6a8ab0);
  K.add("fan", cyl(0.02, 0.03, 20).rotateX(Math.PI / 2), "dark", fn).position.set(TX + 0.03, 0.24, -0.212); // fan motor
  for (const rr of [0.03, 0.055]) K.add("fan", new THREE.TorusGeometry(rr, 0.0015, 6, 40), "steel", fn).position.set(TX + 0.03, 0.24, -0.178);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.4; const sp = K.add("fan", box(0.05, 0.002, 0.002), "steel", fn); sp.position.set(TX + 0.03 + Math.cos(a) * 0.03, 0.24 + Math.sin(a) * 0.03, -0.178); sp.rotation.z = a; }
  K.add("fan", box(0.004, 0.07, 0.03), "steel", fn).position.set(TX + 0.03, 0.2, -0.215); // fan bracket
  // flows
  const st = { hv: 0, wave: 0, heat: 0, block: 0 };
  K.flow({ pts: [[TX, 0.12, -0.08], [TX, 0.18, -0.06], [TX - 0.02, 0.24, -0.04]], c0: 0xffd23a, n: 5, speed: 0.12, size: 0.014, active: () => st.hv });
  K.flow({ pts: [[TX + 0.03, 0.24, -0.15], [TX + 0.0, 0.3, -0.0], [TX - 0.02, 0.32, 0.12], [TX, 0.34, 0.2]], c0: 0x7ac8ff, n: 6, speed: 0.12, size: 0.014, active: () => 1 });
  const wy = 0.26;
  K.flow({ pts: wavePts([TX - 0.08, wy, -0.05], [CX + cvW / 2 - 0.02, wy, -0.05], 0.012, 6), c0: 0xff4ad8, c1: 0xffd0f4, n: 8, speed: 0.25, size: 0.014, active: () => st.wave + st.heat * 0.6 });
  for (const [a, b] of [[[CX + 0.2, 0.3, -0.05], [CX - 0.15, CY - 0.02, 0.12]], [[CX + 0.2, 0.26, -0.05], [CX - 0.2, 0.32, -0.1]], [[CX - 0.2, 0.32, -0.1], [CX + 0.05, CY - 0.06, 0.05]], [[CX + 0.2, 0.28, -0.05], [CX - 0.05, 0.1, 0.15]]])
    K.flow({ pts: wavePts(a, b, 0.01, 8, "z"), c0: 0xff4ad8, c1: 0xffb0ec, n: 8, speed: 0.22, size: 0.013, active: () => Math.max(st.wave, st.heat * 0.6, st.block * 0.6) });
  for (const x of [-0.05, 0.0, 0.05]) K.flow({ pts: [[CX + x, 0.16, x], [CX + x * 1.4, 0.24, x], [CX + x, 0.32, x]], c0: 0xffffff, c1: 0xcfd8e6, n: 3, speed: 0.06, size: 0.014, active: () => st.heat + st.block });
  for (const y of [-0.06, 0, 0.06]) K.flow({ pts: [[CX + 0.0, CY + y, 0.12], [CX + 0.0, CY + y, D / 2 + 0.005]], c0: 0xff4ad8, n: 2, speed: 0.08, size: 0.015, active: () => st.block });
  const hud = makeMicrowaveHud();
  const lb = [
    mkLabel71(K.root, "1 · 4000 V DC", "#fbbf24", 0.02, 0.66, 0.05, 0.28),
    mkLabel71(K.root, "2 · MAGNETRON", "#f472b6", 0.02, 0.66, 0.05, 0.30),
    mkLabel71(K.root, "3 · WAVEGUIDE", "#e879f9", 0.0, 0.66, 0.05, 0.28),
    mkLabel71(K.root, "4 · DOOR MESH", "#f472b6", -0.02, 0.66, 0.05, 0.28),
    mkLabel71(K.root, "5 · H₂O FRICTION", "#f97316", -0.02, 0.66, 0.05, 0.30),
    mkLabel71(K.root, "6 · TURNTABLE", "#3ae07a", -0.02, 0.66, 0.05, 0.28),
  ];
  const CAMS = [
    [[0.22, 0.14, 0.02], 1.15, [1.10, 0.50, 1.30]],
    [[0.20, 0.26, -0.02], 1.05, [1.05, 0.55, 1.25]],
    [[0.08, 0.26, -0.02], 1.10, [0.75, 0.55, 1.35]],
    [[-0.08, 0.24, 0.18], 1.18, [0.50, 0.40, 1.55]],
    [[-0.10, 0.18, 0.02], 1.00, [0.55, 0.65, 1.25]],
    [[-0.10, 0.16, 0.02], 1.08, [0.60, 0.55, 1.35]],
  ];
  return { K, closeup: "magnetron", closeDir: [1.4, 0.8, 2.2], steps: MW_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { casing: [0, 0.4, 0], door: [-0.1, 0, 0.35], cavity: [0, 0, 0], transformer: [0.3, -0.05, 0.05], magnetron: [0.32, 0.18, 0], waveguide: [0.18, 0.12, 0], turntable: [0, -0.12, 0.2], fan: [0.3, 0.05, -0.25] },
    animate(t) {
      const p = ((t % MW_T) + MW_T) % MW_T, ph = stepIdx(MW_STEPS, p);
      const S = microwaveState(p);
      st.hv = ph === 0 ? 1 : 0.3;
      st.wave = ph >= 1 ? 1 : 0;
      st.heat = ph >= 4 ? 1 : 0;
      st.block = ph === 3 ? 1 : 0;
      plate.rotation.y = t * (ph === 5 ? 1.1 : 0.55);
      fan.rotation.z = t * 18;
      mGlow.material.opacity = S.wave * (0.28 + 0.22 * Math.sin(t * 20));
      const heatK = clamp((S.temp - 22) / 66, 0, 1);
      fM.color.setRGB(0.91, lerp(0.63, 0.38, heatK), lerp(0.31, 0.16, heatK));
      mols.forEach((g, i) => { const k = S.flip; g.rotation.y = Math.sin(t * 32 + i) * 1.3 * k; g.rotation.z = Math.cos(t * 28 + i * 2) * 0.9 * k; });
      fadeLb8(lb, ph); fitLabels71(lb, ph); hud.draw(p);
    } };
}

// =============== Front-load washing machine (v71 realistic) ===============
export function buildWashingMachine() {
  const K = new Kit(); const CY = 0.46, R = 0.2, LD = 0.3, RT = 0.235;
  const cb = K.group("cabinet", K.root, true);
  K.add("cabinet", rbox(0.6, 0.86, 0.58, 0.025), "glass", cb, 0xe6edf5).position.set(0, 0.43, 0);
  K.add("cabinet", box(0.6, 0.1, 0.01), "glass", cb, 0xb8c8dc).position.set(0, 0.8, 0.292);
  K.add("cabinet", cyl(0.025, 0.02, 32).rotateX(Math.PI / 2), "steel", cb).position.set(0.18, 0.8, 0.3);
  for (const x of [-0.25, 0.25]) for (const z of [-0.24, 0.24]) K.add("cabinet", cyl(0.02, 0.02, 16), "black", cb).position.set(x, 0.01, z);
  // v71: pressed-steel cabinet details — folded top lid with rear hinge screws, side panel seams, control panel display & buttons, program dial ring, adjustable feet with lock nuts, rear service panel
  K.add("cabinet", rbox(0.61, 0.025, 0.59, 0.01), "glass", cb, 0xdfe6ef).position.set(0, 0.872, 0);
  for (const x of [-0.2, 0.2]) K.add("cabinet", cyl(0.004, 0.003, 10).rotateX(Math.PI / 2), "steel", cb).position.set(x, 0.872, -0.296);
  for (const s of [-1, 1]) { K.add("cabinet", box(0.003, 0.84, 0.003), "steel", cb).position.set(s * 0.301, 0.43, -0.2); K.add("cabinet", box(0.004, 0.004, 0.56), "steel", cb).position.set(s * 0.301, 0.06, 0); }
  K.add("cabinet", rbox(0.14, 0.05, 0.004, 0.006), "dark", cb).position.set(0.02, 0.8, 0.298);
  for (let i = 0; i < 2; i++) K.add("cabinet", rbox(0.02, 0.016, 0.004, 0.003), "steel", cb).position.set(-0.16 + i * 0.04, 0.8, 0.298);
  K.add("cabinet", new THREE.TorusGeometry(0.03, 0.003, 8, 32), "dark", cb).position.set(0.18, 0.8, 0.311);
  K.add("cabinet", box(0.003, 0.018, 0.003), "red", cb).position.set(0.18, 0.822, 0.312);
  for (const x of [-0.25, 0.25]) for (const z of [-0.24, 0.24]) { K.add("cabinet", new THREE.CylinderGeometry(0.012, 0.012, 0.008, 6), "steel", cb).position.set(x, 0.024, z); K.add("cabinet", cyl(0.008, 0.012, 12), "steel", cb).position.set(x, 0.03, z); }
  K.add("cabinet", box(0.4, 0.36, 0.004), "steel", cb).position.set(0, 0.42, -0.292);
  for (const [x, y] of [[-0.18, 0.26], [0.18, 0.26], [-0.18, 0.58], [0.18, 0.58]]) { K.add("cabinet", cyl(0.006, 0.003, 12).rotateX(Math.PI / 2), "dark", cb).position.set(x, y, -0.295); }
  for (let i = 0; i < 5; i++) K.add("cabinet", rbox(0.05, 0.006, 0.003, 0.002), "dark", cb).position.set(-0.1 + i * 0.05, 0.12, -0.295);
  const tubG = new THREE.Group(); K.root.add(tubG); // vibrates in spin
  // outer tub
  const tb = K.group("tub", tubG); const tM = K.mat("tub", "clearPlastic", "tub"); tM.color.set(0xc8d4e2); tM.opacity = 0.32; tM.side = THREE.DoubleSide;
  own(K, "tub", new THREE.Mesh(cyl(RT, LD + 0.06, 64, RT, true).rotateX(Math.PI / 2), tM), tb).position.set(0, CY, -0.01); own(K, "tub", new THREE.Mesh(new THREE.CircleGeometry(RT, 64), tM), tb).position.set(0, CY, -0.01 - (LD + 0.06) / 2);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; const rb = K.add("tub", box(0.006, 0.012, LD + 0.04), "steel", tb); rb.position.set(Math.cos(a) * (RT + 0.004), CY + Math.sin(a) * (RT + 0.004), -0.01); rb.rotation.z = a; } // moulded tub ribs
  K.add("tub", new THREE.TorusGeometry(RT + 0.002, 0.008, 8, 64), "steel", tb).position.set(0, CY, -0.01 + (LD + 0.06) / 2); // front tub lip
  K.add("tub", lathe([[0.02, 0], [0.06, 0], [0.06, 0.02], [0.03, 0.03], [0.02, 0.03]], 32).rotateX(-Math.PI / 2), "steel", tb).position.set(0, CY, -0.01 - (LD + 0.06) / 2 - 0.03); // rear bearing housing
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; K.add("tub", cyl(0.004, 0.004, 6).rotateX(Math.PI / 2), "dark", tb).position.set(Math.cos(a) * (RT - 0.02), CY + Math.sin(a) * (RT - 0.02), -0.01 - (LD + 0.06) / 2 - 0.001); }
  const wM = K.mat("tub", "clearPlastic", "water"); wM.color.set(0x4a9aff); wM.opacity = 0.35; wM.side = THREE.DoubleSide;
  const hs = new THREE.Shape(); hs.absarc(0, 0, RT - 0.01, Math.PI, TAU, false); hs.lineTo(-(RT - 0.01), 0);
  const water = own(K, "tub", new THREE.Mesh(new THREE.ExtrudeGeometry(hs, { depth: LD + 0.04, bevelEnabled: false }).translate(0, RT - 0.01, -(LD + 0.04) / 2), wM), tb); water.position.set(0, CY - (RT - 0.01), -0.01); water.renderOrder = 2;
  // inner drum
  const dm = K.group("drum", tubG); const drum = new THREE.Group(); drum.position.set(0, CY, 0); dm.add(drum);
  const dM = K.mat("drum", "steel", "drum"); dM.side = THREE.DoubleSide; dM.transparent = true; dM.opacity = 0.55; dM.depthWrite = false;
  own(K, "drum", new THREE.Mesh(cyl(R, LD, 64, R, true).rotateX(Math.PI / 2), dM), drum).renderOrder = 2;
  K.add("drum", new THREE.CircleGeometry(R, 48), "steel", drum).position.z = -LD / 2;
  const holes = []; for (let i = 0; i < 36; i++) for (let j = 0; j < 7; j++) { const a = (i / 36) * TAU + j * 0.08; holes.push([Math.cos(a) * (R + 0.001), Math.sin(a) * (R + 0.001), -LD / 2 + 0.03 + j * 0.04, 0, 0, a + Math.PI / 2]); }
  inst(K, "drum", cyl(0.005, 0.003, 8), "black", drum, holes);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; const b = K.add("drum", rbox(0.05, 0.04, LD - 0.02, 0.012), "white", drum); b.position.set(Math.cos(a) * (R - 0.02), Math.sin(a) * (R - 0.02), 0); b.rotation.z = a + Math.PI / 2; }
  K.add("drum", new THREE.TorusGeometry(R, 0.006, 8, 64), "steel", drum).position.z = LD / 2; // rolled front rim
  K.add("drum", new THREE.TorusGeometry(R, 0.005, 8, 64), "steel", drum).position.z = -LD / 2;
  K.add("drum", cyl(0.03, 0.012, 24).rotateX(Math.PI / 2), "steel", drum).position.z = -LD / 2 - 0.008; // spider hub
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + Math.PI / 6; const arm = K.add("drum", rbox(R - 0.02, 0.022, 0.008, 0.004), "steel", drum); arm.position.set(Math.cos(a) * (R / 2), Math.sin(a) * (R / 2), -LD / 2 - 0.008); arm.rotation.z = a; }
  const clothes = []; const cc = [0xd8504a, 0x4a7ad8, 0xf0c040, 0x5ac08a]; for (let i = 0; i < 6; i++) { const c = own(K, "drum", new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10).scale(1.3, 0.7, 1), K.mat("drum", "red", "c" + (i % 4))), drum); K.mat("drum", "red", "c" + (i % 4)).color.set(cc[i % 4]); clothes.push(c); }
  // door
  const dr = K.group("door"); K.add("door", new THREE.TorusGeometry(0.2, 0.025, 16, 64), "white", dr).position.set(0, CY, 0.3);
  const gM = K.mat("door", "stemGlass", "port"); gM.color.set(0xa8c8e8); own(K, "door", new THREE.Mesh(lathe([[0, 0.05], [0.12, 0.04], [0.175, 0]], 48).rotateX(-Math.PI / 2), gM), dr).position.set(0, CY, 0.3);
  K.add("door", rbox(0.04, 0.09, 0.02, 0.01), "dark", dr).position.set(0.21, CY, 0.31);
  K.add("door", new THREE.TorusGeometry(0.222, 0.006, 8, 64), "steel", dr).position.set(0, CY, 0.3); // chrome outer trim
  K.add("door", new THREE.TorusGeometry(0.19, 0.012, 10, 64), "dark", dr).position.set(0, CY, 0.275); // rubber door gasket bellows
  K.add("door", rbox(0.03, 0.1, 0.03, 0.006), "white", dr).position.set(-0.225, CY, 0.3); // hinge body
  K.add("door", cyl(0.005, 0.11, 10), "steel", dr).position.set(-0.225, CY, 0.3);
  K.add("door", rbox(0.022, 0.05, 0.012, 0.004), "steel", dr).position.set(0.2, CY, 0.326); // handle grip
  K.add("door", box(0.012, 0.02, 0.012), "dark", dr).position.set(0.2, CY, 0.292); // door lock latch
  // suspension springs + dampers
  const sp = K.group("suspension"); const springs = [];
  for (const x of [-0.17, 0.17]) { const s = K.add("suspension", helix(0.013, 0.16, 10, 0.0022), "steel", sp); s.position.set(x, CY + RT * 0.8, -0.05); springs.push(s); }
  const dampers = []; for (const x of [-0.15, 0.15]) { const g = new THREE.Group(); g.position.set(x, 0.06, 0.0); sp.add(g); K.add("suspension", cyl(0.016, 0.14, 16), "dark", g).position.y = 0.07; const rod = K.add("suspension", cyl(0.006, 0.12, 12), "steel", g); rod.position.y = 0.17; dampers.push(rod); g.rotation.z = -Math.sign(x) * 0.25;
    K.add("suspension", cyl(0.012, 0.016, 12).rotateX(Math.PI / 2), "black", g).position.y = 0.0; K.add("suspension", cyl(0.01, 0.014, 12).rotateX(Math.PI / 2), "black", g).position.y = 0.23; // rubber end bushings
    K.add("suspension", box(0.03, 0.006, 0.03), "steel", sp).position.set(x - Math.sign(x) * 0.015, 0.035, 0.0); }
  for (const x of [-0.17, 0.17]) { for (const y of [CY + RT * 0.8 - 0.005, CY + RT * 0.8 + 0.165]) K.add("suspension", new THREE.TorusGeometry(0.008, 0.0022, 6, 16).rotateY(Math.PI / 2), "steel", sp).position.set(x, y, -0.05); // spring end hooks
    K.add("suspension", box(0.03, 0.006, 0.03), "steel", sp).position.set(x, CY + RT * 0.8 + 0.176, -0.05); K.add("suspension", box(0.006, 0.03, 0.03), "steel", sp).position.set(x + Math.sign(x) * 0.015, CY + RT * 0.8 + 0.19, -0.05); } // top cabinet brackets
  // counterweight
  const cw = K.group("counterweight", tubG); const cwM = K.mat("counterweight", "dark", "concrete"); cwM.color.set(0x9a9a94); cwM.metalness = 0; cwM.map = null;
  K.add("counterweight", rbox(0.34, 0.07, 0.06, 0.015), "dark", cw, "concrete").position.set(0, CY + RT + 0.03, 0.12);
  K.add("counterweight", rbox(0.3, 0.06, 0.05, 0.015), "dark", cw, "concrete").position.set(0, CY - RT - 0.025, 0.14);
  for (const x of [-0.13, 0.13]) { K.add("counterweight", new THREE.CylinderGeometry(0.009, 0.009, 0.006, 6), "steel", cw).position.set(x, CY + RT + 0.068, 0.12); K.add("counterweight", cyl(0.005, 0.08, 8), "steel", cw).position.set(x, CY + RT + 0.03, 0.12); }
  for (const x of [-0.11, 0.11]) K.add("counterweight", new THREE.CylinderGeometry(0.009, 0.009, 0.006, 6), "steel", cw).position.set(x, CY - RT - 0.058, 0.14);
  // motor
  const mo = K.group("motor", tubG); const rotor = new THREE.Group(); rotor.position.set(0, CY, -0.2); mo.add(rotor);
  K.add("motor", cyl(0.13, 0.03, 48).rotateX(Math.PI / 2), "dark", rotor);
  for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; K.add("motor", box(0.014, 0.02, 0.034), "copper", rotor).position.set(Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0); }
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; K.add("motor", box(0.012, 0.11, 0.008), "steel", rotor).position.set(Math.cos(a) * 0.055, Math.sin(a) * 0.055, -0.02); }
  K.add("motor", cyl(0.015, 0.08, 16).rotateX(Math.PI / 2), "steel", mo).position.set(0, CY, -0.17);
  K.add("motor", new THREE.TorusGeometry(0.132, 0.004, 8, 48), "steel", rotor).position.z = 0.016; // rotor outer rim
  K.add("motor", new THREE.CylinderGeometry(0.012, 0.012, 0.008, 6).rotateX(Math.PI / 2), "steel", rotor).position.z = -0.02; // shaft bolt
  K.add("motor", rbox(0.03, 0.02, 0.02, 0.004), "white", mo).position.set(0.0, CY - 0.1, -0.2); // stator connector plug
  // inlet valve + detergent drawer
  const il = K.group("inlet");
  K.add("inlet", box(0.05, 0.035, 0.04), "white", il, "valve").position.set(0.2, 0.8, -0.25); K.add("inlet", cyl(0.012, 0.04, 16).rotateX(Math.PI / 2), "brass", il).position.set(0.2, 0.8, -0.29);
  K.add("inlet", cyl(0.016, 0.04, 16), "black", il).position.set(0.2, 0.83, -0.25);
  K.add("inlet", rbox(0.16, 0.06, 0.2, 0.01), "white", il, "drawer").position.set(-0.18, 0.78, 0.18);
  for (const x of [-0.22, -0.17, -0.12]) K.add("inlet", box(0.04, 0.03, 0.15), "blue", il).position.set(x, 0.79, 0.18);
  K.add("inlet", tube([[0.2, 0.78, -0.22], [0.05, 0.79, -0.05], [-0.15, 0.79, 0.08]], 0.008, 30), "white", il);
  K.add("inlet", tube([[-0.18, 0.75, 0.15], [-0.15, 0.72, 0.12], [-0.12, CY + RT - 0.01, 0.08]], 0.016, 30), "dark", il);
  K.add("inlet", cyl(0.017, 0.02, 16).rotateX(Math.PI / 2), "brass", il).position.set(0.2, 0.8, -0.315); // hose coupling nut
  K.add("inlet", new THREE.TorusGeometry(0.014, 0.003, 6, 20), "dark", il).position.set(0.2, 0.8, -0.3);
  K.add("inlet", rbox(0.14, 0.012, 0.01, 0.003), "steel", il).position.set(-0.18, 0.765, 0.283); // drawer pull
  for (const x of [-0.22, -0.17, -0.12]) K.add("inlet", box(0.036, 0.002, 0.14), "white", il).position.set(x, 0.806, 0.18); // compartment siphon caps
  // drain pump
  const dn = K.group("drain"); const imp = new THREE.Group(); imp.position.set(0.18, 0.08, 0.18); dn.add(imp);
  K.add("drain", cyl(0.04, 0.05, 32).rotateX(Math.PI / 2), "white", dn, "pump").position.set(0.18, 0.08, 0.18);
  for (let i = 0; i < 5; i++) K.add("drain", box(0.03, 0.004, 0.03), "blue", imp).rotation.z = (i / 5) * Math.PI;
  K.add("drain", cyl(0.025, 0.06, 20).rotateX(Math.PI / 2), "dark", dn).position.set(0.18, 0.08, 0.12);
  K.add("drain", tube([[0, CY - RT, 0.05], [0.06, 0.16, 0.12], [0.15, 0.1, 0.18]], 0.018, 30), "dark", dn);
  K.add("drain", tube([[0.22, 0.08, 0.18], [0.27, 0.15, 0.05], [0.27, 0.6, -0.15], [0.25, 0.75, -0.29]], 0.012, 40), "dark", dn);
  K.add("drain", lathe([[0, 0], [0.03, 0], [0.032, 0.004], [0.03, 0.012], [0, 0.012]], 24).rotateX(Math.PI / 2), "dark", dn).position.set(0.18, 0.08, 0.207); // coin-trap filter cap
  K.add("drain", box(0.04, 0.006, 0.004), "steel", dn).position.set(0.18, 0.08, 0.214);
  for (const [x, y, z] of [[0.05, 0.16, 0.115], [0.27, 0.3, -0.03]]) K.add("drain", new THREE.TorusGeometry(0.019, 0.002, 6, 20).rotateX(Math.PI / 2), "steel", dn).position.set(x, y, z); // hose clamps
  K.add("drain", rbox(0.05, 0.04, 0.05, 0.006), "dark", dn).position.set(0.18, 0.08, 0.08); // pump motor
  // flows
  const st = { fill: 0, wash: 0, drain: 0, spin: 0 };
  K.flow({ pts: [[0.2, 0.85, -0.3], [0.2, 0.8, -0.22], [0.05, 0.79, -0.05], [-0.15, 0.79, 0.12], [-0.15, 0.72, 0.12], [-0.1, CY + 0.1, 0.06], [0, CY - 0.1, 0.05]], c0: 0x4ac8ff, c1: 0x7a8aff, n: 12, speed: 0.22, size: 0.02, active: () => st.fill });
  K.flow({ pts: spiralPts(0.12, 0.01, 0.01, 1, 30).map(([x, , z]) => [x, CY + z, 0.08]), c0: 0x7ad0ff, n: 10, speed: 0.2, size: 0.02, active: () => st.wash });
  K.flow({ pts: [[0, CY - RT, 0.05], [0.06, 0.16, 0.12], [0.15, 0.1, 0.18], [0.22, 0.08, 0.18], [0.27, 0.15, 0.05], [0.27, 0.6, -0.15], [0.25, 0.75, -0.29]], c0: 0x6a8aa8, n: 12, speed: 0.25, size: 0.02, active: () => st.drain + st.spin * 0.7 });
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; K.flow({ pts: [[Math.cos(a) * (R - 0.04), CY + Math.sin(a) * (R - 0.04), 0.06], [Math.cos(a) * (RT - 0.005), CY + Math.sin(a) * (RT - 0.005), 0.06]], c0: 0x4ac8ff, n: 2, speed: 0.1, size: 0.016, active: () => st.spin }); }
  const hud = makeWasherHud();
  const lb = [
    mkLabel71(K.root, "1 · FILL + SOAP", "#38bdf8", 0.0, 1.12, 0.05, 0.30),
    mkLabel71(K.root, "2 · 45 RPM MOTOR", "#60a5fa", 0.0, 1.12, 0.05, 0.30),
    mkLabel71(K.root, "3 · LIFT & DROP", "#38bdf8", 0.0, 1.12, 0.05, 0.30),
    mkLabel71(K.root, "4 · DRAIN PUMP", "#94a3b8", 0.0, 1.12, 0.05, 0.30),
    mkLabel71(K.root, "5 · FRESH RINSE", "#38bdf8", 0.0, 1.12, 0.05, 0.30),
    mkLabel71(K.root, "6 · 1200 RPM SPIN", "#f97316", 0.0, 1.12, 0.05, 0.30),
  ];
  const CAMS = [
    [[0.0, 0.68, 0.02], 1.30, [0.95, 0.55, 1.45]],
    [[0.0, 0.46, -0.10], 1.35, [1.35, 0.45, -1.25]],
    [[0.0, 0.46, 0.08], 1.25, [0.65, 0.40, 1.55]],
    [[0.14, 0.20, 0.14], 1.15, [1.10, 0.35, 1.35]],
    [[-0.04, 0.56, 0.06], 1.30, [0.85, 0.45, 1.45]],
    [[0.0, 0.46, 0.05], 1.35, [1.15, 0.42, 1.45]],
  ];
  let ang = 0, pt = 0;
  return { K, closeup: "suspension", closeDir: [1.6, 0.4, 2.2], steps: WM_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { cabinet: [0, 0.6, -0.1], door: [0, 0, 0.45], tub: [0, 0, 0.05], drum: [0, 0, 0.28], suspension: [-0.4, 0, 0], counterweight: [0, 0.25, 0.25], motor: [0, 0, -0.35], inlet: [0, 0.3, 0], drain: [0.35, -0.05, 0.2] },
    animate(t) {
      const p = ((t % WM_T) + WM_T) % WM_T, ph = stepIdx(WM_STEPS, p);
      const dt = Math.max(0, Math.min(0.1, t - pt)); pt = t;
      const S = washerState(p);
      st.fill = ph === 0 || (ph === 4 && p < 27) ? 1 : 0;
      st.wash = ph === 1 || ph === 2 || ph === 4 ? 1 : 0;
      st.drain = ph === 3 || (ph === 4 && p >= 27.5) ? 1 : 0;
      st.spin = ph === 5 ? 1 : 0;
      water.scale.y = Math.max(0.01, S.water * 0.55); water.visible = S.water > 0.01;
      const w = ph === 5 ? lerp(2, 62, S01((p - 30) / 3.8)) : (ph === 1 || ph === 2 || ph === 4) ? (Math.sin(p * 1.4) > 0 ? 3.2 : -3.2) : 0.6;
      ang += w * dt; drum.rotation.z = ang; rotor.rotation.z = ang; imp.rotation.z = t * (st.drain || st.spin ? 30 : 0);
      clothes.forEach((c, i) => {
        const a = i * 1.05 + (st.spin ? ang : ang * 0.42);
        const r = st.spin ? R - 0.05 : R - 0.07 - 0.05 * Math.abs(Math.sin(t * 2.2 + i));
        c.position.set(Math.cos(a - drum.rotation.z) * r, Math.sin(a - drum.rotation.z) * r - (st.spin ? 0 : 0.03), -0.08 + (i % 3) * 0.08);
        c.rotation.set(t + i, i, 0);
      });
      const vib = st.spin ? Math.sin(t * 42) * 0.006 * (1 - 0.45 * S01((p - 32.5) / 2.5)) : 0;
      tubG.position.set(vib, vib * 0.6, 0);
      springs.forEach((s) => (s.scale.y = 1 + vib * 4)); dampers.forEach((r) => (r.position.y = 0.17 + vib * 2));
      fadeLb8(lb, ph); fitLabels71(lb, ph); hud.draw(p);
    } };
}


// =============== Dishwasher (v71 realistic) ===============
export function buildDishwasher() {
  const K = new Kit(); const W = 0.6, H = 0.82, Dp = 0.58;
  const cb = K.group("cabinet", K.root, true);
  K.add("cabinet", rbox(W, H, Dp, 0.02), "glass", cb, 0xe6edf5).position.set(0, H / 2, 0);
  for (const x of [-0.25, 0.25]) for (const z of [-0.24, 0.24]) { K.add("cabinet", lathe([[0, 0], [0.018, 0], [0.02, 0.004], [0.012, 0.02], [0, 0.02]], 16), "black", cb).position.set(x, 0.0, z); K.add("cabinet", new THREE.CylinderGeometry(0.009, 0.009, 0.006, 6), "steel", cb).position.set(x, 0.023, z); }
  // v71: stainless tub side walls kept as low rolled skirt + corner posts so the interior stays visible; top worktop edge, toe-kick plinth
  for (const s of [-1, 1]) {
    K.add("cabinet", box(0.004, 0.16, Dp - 0.06), "steel", cb, "tub").position.set(s * (W - 0.06) / 2, 0.17, 0);
    K.add("cabinet", cyl(0.004, Dp - 0.06, 8).rotateX(Math.PI / 2), "steel", cb).position.set(s * (W - 0.06) / 2, 0.25, 0); // rolled skirt lip
    K.add("cabinet", box(0.012, H - 0.12, 0.012), "steel", cb).position.set(s * (W - 0.06) / 2, H / 2 + 0.03, -Dp / 2 + 0.03); // rear corner posts
    for (let i = 0; i < 3; i++) K.add("cabinet", box(0.006, 0.006, Dp - 0.14), "steel", cb).position.set(s * ((W - 0.06) / 2 - 0.004), 0.2 + i * 0.16, 0.0); // rack guide rails
  }
  K.add("cabinet", rbox(W + 0.02, 0.02, Dp + 0.02, 0.006), "glass", cb, 0xd0d6de).position.set(0, H + 0.01, 0); // worktop
  K.add("cabinet", box(W - 0.04, 0.06, 0.01), "dark", cb).position.set(0, 0.04, Dp / 2 - 0.04); // toe-kick
  for (let i = 0; i < 5; i++) K.add("cabinet", box(0.004, H - 0.2, 0.003), "steel", cb, "tub").position.set(-0.2 + i * 0.1, H / 2 + 0.03, -Dp / 2 + 0.033); // rear wall ribs
  const tubM = K.mat("cabinet", "steel", "tub"); tubM.side = THREE.DoubleSide;
  K.add("cabinet", box(W - 0.06, 0.004, Dp - 0.06), "steel", cb, "tub").position.set(0, 0.09, 0);
  K.add("cabinet", box(W - 0.06, H - 0.12, 0.004), "steel", cb, "tub").position.set(0, H / 2 + 0.03, -Dp / 2 + 0.03);
  // door (pull-down, hinged at bottom)
  const dr = K.group("door", K.root, true); const door = new THREE.Group(); door.position.set(0, 0.06, Dp / 2 + 0.01); dr.add(door);
  K.add("door", rbox(W, H - 0.06, 0.03, 0.015), "glass", door, 0xc8d4e2).position.set(0, (H - 0.06) / 2, 0);
  K.add("door", box(0.3, 0.025, 0.02), "steel", door).position.set(0, H - 0.12, 0.025);
  K.add("door", box(W - 0.06, H - 0.12, 0.003), "steel", door).position.set(0, (H - 0.06) / 2, -0.0165); // stainless inner door liner
  for (const s of [-1, 1]) K.add("door", box(0.012, 0.05, 0.03), "steel", door).position.set(s * 0.15, H - 0.12, 0.012); // handle standoffs
  for (const s of [-1, 1]) { K.add("door", box(0.02, 0.05, 0.04), "steel", dr).position.set(s * (W / 2 - 0.02), 0.06, Dp / 2 - 0.01); K.add("door", cyl(0.006, 0.03, 10).rotateZ(Math.PI / 2), "steel", dr).position.set(s * (W / 2 - 0.02), 0.06, Dp / 2 + 0.01); } // bottom hinges
  K.add("door", box(W - 0.1, 0.006, 0.004), "dark", door).position.set(0, 0.03, -0.019); // bottom door seal
  for (let i = 0; i < 4; i++) K.add("door", rbox(0.025, 0.012, 0.003, 0.003), "steel", door).position.set(-0.2 + i * 0.035, H - 0.045, 0.016); // top control buttons
  K.add("door", rbox(0.06, 0.016, 0.003, 0.003), "green", door).position.set(0.18, H - 0.045, 0.016);
  const dp = K.group("dispenser"); const dsp = new THREE.Group(); door.add(dsp); dsp.position.set(0, 0.45, -0.02);
  K.add("dispenser", box(0.12, 0.08, 0.025), "white", dsp).position.set(0, 0, -0.005);
  K.add("dispenser", box(0.08, 0.04, 0.012), "blue", dsp).position.set(-0.01, 0, -0.012);
  const flapG = new THREE.Group(); flapG.position.set(0, -0.04, -0.02); dsp.add(flapG); K.add("dispenser", box(0.1, 0.07, 0.006), "dark", flapG).position.set(0, 0.035, 0);
  K.add("dispenser", rbox(0.13, 0.09, 0.004, 0.004), "steel", dsp).position.set(0, 0, 0.008); // dispenser surround frame
  K.add("dispenser", cyl(0.014, 0.006, 20).rotateX(Math.PI / 2), "blue", dsp).position.set(0.042, 0.012, -0.02); // rinse-aid cap
  K.add("dispenser", box(0.018, 0.008, 0.006), "steel", flapG).position.set(0.035, 0.062, -0.004); // flap latch
  // sump: filter, heater, pump, drain
  const fl = K.group("filter"); const fM = K.mat("filter", "wire", "mesh"); fM.transparent = true; fM.opacity = 0.7; fM.wireframe = true;
  own(K, "filter", new THREE.Mesh(cyl(0.05, 0.08, 24, 0.05, true), fM), fl).position.set(0, 0.07, 0.05); K.add("filter", cyl(0.06, 0.006, 32), "steel", fl).position.set(0, 0.11, 0.05);
  for (const y of [0.035, 0.105]) K.add("filter", new THREE.TorusGeometry(0.05, 0.003, 6, 32).rotateX(Math.PI / 2), "steel", fl).position.set(0, y, 0.05); // filter frame rings
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; K.add("filter", box(0.003, 0.075, 0.003), "steel", fl).position.set(Math.cos(a) * 0.051, 0.07, 0.05 + Math.sin(a) * 0.051); }
  K.add("filter", rbox(0.05, 0.012, 0.012, 0.004), "dark", fl).position.set(0, 0.12, 0.05); // twist handle
  K.add("filter", lathe([[0.06, 0], [0.11, 0], [0.11, 0.006], [0.06, 0.006]], 48), "steel", fl).position.set(0, 0.092, 0.05); // flat coarse strainer plate
  const ht = K.group("heater"); const hM = K.mat("heater", "tungsten", "h");
  K.add("heater", new THREE.TorusGeometry(0.2, 0.006, 8, 64).rotateX(Math.PI / 2), "tungsten", ht, "h").position.set(0, 0.1, 0.0);
  const hGlow = glow(ht, new THREE.TorusGeometry(0.2, 0.012, 8, 64).rotateX(Math.PI / 2), 0xff5a2a, 0); hGlow.position.set(0, 0.1, 0);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.6; K.add("heater", box(0.014, 0.012, 0.018), "dark", ht).position.set(Math.cos(a) * 0.2, 0.094, Math.sin(a) * 0.2); }
  for (const s of [-1, 1]) { K.add("heater", cyl(0.007, 0.03, 10), "steel", ht).position.set(s * 0.035, 0.075, -0.2); K.add("heater", cyl(0.004, 0.012, 8), "brass", ht).position.set(s * 0.035, 0.055, -0.2); } // cold ends through sump floor
  const pp = K.group("pump"); const pimp = new THREE.Group(); pimp.position.set(-0.12, 0.05, -0.05); pp.add(pimp);
  K.add("pump", cyl(0.05, 0.06, 32), "white", pp, "pb").position.set(-0.12, 0.05, -0.05); K.add("pump", cyl(0.035, 0.06, 24).rotateZ(Math.PI / 2), "dark", pp).position.set(-0.2, 0.05, -0.05);
  K.add("pump", tube([[-0.12, 0.07, -0.05], [-0.05, 0.1, -0.03], [0, 0.12, 0]], 0.015, 20), "white", pp, "pb");
  K.add("pump", tube([[-0.12, 0.08, -0.08], [-0.1, 0.25, -0.24], [0, 0.42, -0.25], [0, 0.44, -0.05], [0, 0.46, 0]], 0.012, 40), "white", pp, "pb");
  K.add("pump", new THREE.TorusGeometry(0.0505, 0.0025, 6, 32).rotateX(Math.PI / 2), "steel", pp).position.set(-0.12, 0.05, -0.05); // volute seam
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; const f = K.add("pump", box(0.003, 0.004, 0.05), "dark", pp); f.position.set(-0.2 + 0, 0.05 + Math.sin(a) * 0.036, -0.05 + Math.cos(a) * 0.036); f.rotation.x = -a; } // motor cooling ribs
  K.add("pump", cyl(0.012, 0.012, 16), "white", pp, "pb").position.set(-0.12, 0.085, -0.05); // outlet spigot
  for (const [x, y, z] of [[-0.1, 0.25, -0.24], [-0.06, 0.1, -0.035]]) K.add("pump", new THREE.TorusGeometry(0.014, 0.002, 6, 18), "steel", pp).position.set(x, y, z);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; const v = K.add("pump", box(0.028, 0.003, 0.01), "blue", pimp); v.position.set(Math.cos(a) * 0.018, 0.0, Math.sin(a) * 0.018); v.rotation.y = -a; } // impeller vanes
  const dn = K.group("drain"); K.add("drain", cyl(0.03, 0.05, 24), "dark", dn).position.set(0.13, 0.05, -0.06); K.add("drain", tube([[0.15, 0.05, -0.08], [0.24, 0.06, -0.2], [0.26, 0.3, -0.28], [0.24, 0.5, -0.32]], 0.01, 30), "dark", dn);
  K.add("drain", cyl(0.032, 0.004, 24), "steel", dn).position.set(0.13, 0.076, -0.06); // drain pump lid
  for (const [x, y, z] of [[0.24, 0.06, -0.2], [0.25, 0.42, -0.3]]) K.add("drain", new THREE.TorusGeometry(0.012, 0.0018, 6, 18).rotateX(Math.PI / 2), "steel", dn).position.set(x, y, z);
  K.add("drain", box(0.03, 0.004, 0.02), "steel", dn).position.set(0.25, 0.5, -0.31); // high loop bracket
  // spray arms (rotating)
  const sa = K.group("sprayArms"); const arms = [];
  for (const y of [0.13, 0.46]) { const g = new THREE.Group(); g.position.set(0, y, 0); sa.add(g); K.add("sprayArms", rbox(0.42, 0.016, 0.04, 0.008).rotateX(Math.PI / 2), "white", g, "arm"); K.add("sprayArms", cyl(0.025, 0.03, 24), "white", g, "arm");
    for (let i = 0; i < 6; i++) { const x = -0.19 + i * 0.075 + (i > 2 ? 0.01 : 0); K.add("sprayArms", cyl(0.004, 0.012, 8), "dark", g).position.set(x, 0.012, x > 0 ? 0.012 : -0.012); K.add("sprayArms", new THREE.TorusGeometry(0.0055, 0.0012, 6, 12).rotateX(Math.PI / 2), "steel", g).position.set(x, 0.018, x > 0 ? 0.012 : -0.012); }
    for (const s of [-1, 1]) { const e = K.add("sprayArms", rbox(0.03, 0.012, 0.03, 0.006).rotateX(Math.PI / 2), "white", g, "arm"); e.position.set(s * 0.215, 0, 0); e.rotation.y = s * 0.35; K.add("sprayArms", cyl(0.003, 0.01, 8), "dark", g).position.set(s * 0.222, 0.0, s * 0.012); } // angled end jets (reaction drive)
    K.add("sprayArms", new THREE.TorusGeometry(0.026, 0.003, 6, 24).rotateX(Math.PI / 2), "steel", g).position.y = -0.012; // hub bearing ring
    for (let i = 0; i < 6; i++) { const x = -0.19 + i * 0.075; const s = Math.sign(x) || 1; K.flow({ parent: g, pts: [[x, 0.01, 0], [x * 1.05, 0.12, -s * 0.03], [x * 1.1, 0.24, -s * 0.06]], c0: 0x4ac8ff, c1: 0xb8ecff, n: 4, speed: 0.4, size: 0.014, active: () => st.spray }); }
    arms.push(g); }
  K.add("sprayArms", cyl(0.012, 0.3, 12), "white", sa, "arm").position.set(0, 0.29, 0); // feed tube to upper arm
  K.add("sprayArms", cyl(0.018, 0.012, 16), "white", sa, "arm").position.set(0, 0.15, 0);
  // racks with dishes
  const rk = K.group("racks");
  for (const y of [0.18, 0.5]) { const ry = y; for (let i = 0; i < 7; i++) K.add("racks", cyl(0.002, Dp - 0.12, 6).rotateX(Math.PI / 2), "wire", rk, "rk").position.set(-0.24 + i * 0.08, ry, 0);
    for (let i = 0; i < 6; i++) K.add("racks", cyl(0.002, W - 0.1, 6).rotateZ(Math.PI / 2), "wire", rk, "rk").position.set(0, ry, -0.22 + i * 0.088);
    for (let i = 0; i < 7; i++) for (const z of [-0.1, 0.1]) K.add("racks", cyl(0.0018, 0.05, 6), "wire", rk, "rk").position.set(-0.24 + i * 0.08, ry + 0.025, z); // plate tines
    for (const sx of [-1, 1]) for (const z of [-0.18, 0.18]) { K.add("racks", cyl(0.012, 0.006, 16).rotateZ(Math.PI / 2), "dark", rk).position.set(sx * 0.262, ry - 0.004, z); K.add("racks", cyl(0.003, 0.01, 8).rotateZ(Math.PI / 2), "steel", rk).position.set(sx * 0.262, ry - 0.004, z); } // rack rollers
  }
  for (let i = 0; i < 6; i++) { const p = K.add("racks", cyl(0.1, 0.006, 40), "white", rk, "plate"); p.rotation.set(0, 0, Math.PI / 2 - 0.15); p.position.set(-0.2 + i * 0.08, 0.29, 0.02); }
  for (let i = 0; i < 4; i++) { const b = K.add("racks", lathe([[0.02, 0], [0.06, 0.05], [0.062, 0.052], [0.022, 0.003], [0, 0.003]], 32), "white", rk, "plate"); b.rotation.x = Math.PI; b.position.set(-0.18 + i * 0.12, 0.58, 0.05 - (i % 2) * 0.12); }
  // flows
  const st = { fill: 0, heat: 0, spray: 0, det: 0 };
  K.flow({ pts: [[0.27, 0.6, -0.3], [0.27, 0.2, -0.27], [0.2, 0.1, -0.15], [0.05, 0.1, 0.05]], c0: 0x4ac8ff, n: 8, speed: 0.2, size: 0.018, active: () => st.fill });
  K.flow({ pts: [[0.05, 0.14, 0.15], [0.03, 0.11, 0.08], [0, 0.06, 0.05], [-0.12, 0.04, -0.05]], c0: 0x8ab0c8, n: 5, speed: 0.12, size: 0.016, active: () => st.fill + st.spray * 0.6 });
  K.flow({ pts: [[-0.12, 0.08, -0.08], [-0.1, 0.25, -0.24], [0, 0.42, -0.25], [0, 0.44, -0.05], [0, 0.46, 0]], c0: 0x4a9aff, n: 9, speed: 0.3, size: 0.018, active: () => st.spray });
  for (const a of [0, Math.PI / 2, Math.PI, 1.5 * Math.PI]) K.flow({ pts: [[Math.cos(a) * 0.12, 0.12, Math.sin(a) * 0.12], [Math.cos(a) * 0.2, 0.14, Math.sin(a) * 0.2]], c0: 0xff7a3a, n: 2, speed: 0.06, size: 0.016, active: () => st.heat });
  K.flow({ pts: [[0.13, 0.05, -0.06], [0.24, 0.06, -0.2], [0.26, 0.3, -0.28], [0.24, 0.5, -0.32]], c0: 0x6a8aa8, n: 6, speed: 0.2, size: 0.016, active: () => st.det * 0.7 });
  const hud = makeDishwasherHud();
  const lb = [
    mkLabel71(K.root, "1 · 3–4 L + 65°C", "#fb923c", 0.0, 1.08, 0.05, 0.30),
    mkLabel71(K.root, "2 · PUMP BOOST", "#38bdf8", 0.0, 1.08, 0.05, 0.30),
    mkLabel71(K.root, "3 · JET SPIN ↺", "#38bdf8", 0.0, 1.08, 0.05, 0.30),
    mkLabel71(K.root, "4 · BLAST GREASE", "#60a5fa", 0.0, 1.08, 0.05, 0.30),
    mkLabel71(K.root, "5 · SUMP FILTER", "#94a3b8", 0.0, 1.08, 0.05, 0.30),
    mkLabel71(K.root, "6 · RINSE & DRY", "#3ae07a", 0.0, 1.08, 0.05, 0.30),
  ];
  const CAMS = [
    [[0.06, 0.16, 0.08], 1.18, [0.95, 0.45, 1.40]],
    [[-0.08, 0.22, 0.0], 1.22, [1.15, 0.45, 1.30]],
    [[0.0, 0.38, 0.02], 1.26, [0.85, 0.65, 1.45]],
    [[0.0, 0.42, 0.04], 1.28, [0.70, 0.55, 1.50]],
    [[0.0, 0.14, 0.06], 1.12, [0.90, 0.40, 1.35]],
    [[0.0, 0.44, 0.04], 1.30, [0.85, 0.55, 1.50]],
  ];
  return { K, closeup: "sprayArms", closeDir: [1.2, 1.4, 2.2], steps: DW_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { cabinet: [0, 0.5, -0.1], door: [0, 0, 0.4], dispenser: [0, 0.1, 0.55], racks: [0, 0.1, 0.25], sprayArms: [-0.35, 0, 0.15], filter: [0, -0.1, 0.25], heater: [0, -0.05, 0.1], pump: [-0.3, -0.1, 0], drain: [0.3, -0.1, 0] },
    animate(t) {
      const p = ((t % DW_T) + DW_T) % DW_T, ph = stepIdx(DW_STEPS, p);
      const S = dishwasherState(p);
      st.fill = ph === 0 ? 1 : 0;
      st.heat = ph === 0 || ph === 5 ? 1 : 0;
      st.spray = S.jet;
      st.det = ph === 3 || ph === 5 ? 1 : 0;
      hGlow.material.opacity = st.heat ? 0.55 + 0.15 * Math.sin(t * 6) : 0;
      setEm(hM, [1, 0.35, 0.1], st.heat ? 1.2 : 0);
      arms[0].rotation.y = S.jet ? t * 4.5 : arms[0].rotation.y;
      arms[1].rotation.y = S.jet ? -t * 5.2 : arms[1].rotation.y;
      pimp.rotation.y = t * (S.jet ? 22 : 4);
      flapG.rotation.x = ph >= 3 ? -1.35 : 0;
      door.rotation.x = 0;
      fadeLb8(lb, ph); fitLabels71(lb, ph); hud.draw(p);
    } };
}


// =============== Air fryer (v72 realistic) ===============
export function buildAirFryer() {
  const K = new Kit(); const HY = 0.36;
  const screw72 = (id, parent, pos, axis = "y", r = 0.004) => {
    const g = new THREE.Group(); g.position.set(...pos); parent.add(g);
    if (axis === "z") g.rotation.x = Math.PI / 2; else if (axis === "-z") g.rotation.x = -Math.PI / 2; else if (axis === "x") g.rotation.z = -Math.PI / 2; else if (axis === "-x") g.rotation.z = Math.PI / 2;
    K.add(id, lathe([[0, 0], [r * 0.9, 0], [r, r * 0.35], [r, r * 0.7], [r * 0.8, r], [0, r]], 16), "steel", g);
    K.add(id, box(r * 1.7, r * 0.3, r * 0.25), "dark", g).position.y = r * 0.8;
  };
  // ── double-wall moulded housing, cut away at the front so the cooking chamber, basket and heater are visible ──
  const hs = K.group("housing", K.root, true);
  const shellM = K.mat("housing", "glass", 0x3a4250); shellM.side = THREE.DoubleSide;
  own(K, "housing", new THREE.Mesh(cutLathe([[0.0, 0.012], [0.165, 0.012], [0.186, 0.04], [0.196, 0.25], [0.176, 0.4], [0.118, 0.452], [0, 0.462],
    [0, 0.448], [0.11, 0.44], [0.166, 0.392], [0.186, 0.25], [0.176, 0.045], [0.158, 0.022], [0.0, 0.022]], 72), shellM), hs);
  // cut faces (wall thickness) along the two cut edges of the shell
  for (const a of [Math.PI / 4, Math.PI / 4 + 1.5 * Math.PI]) {
    const f = K.add("housing", box(0.012, 0.44, 0.004), "glass", hs, 0x2a3140);
    f.position.set(Math.sin(a) * 0.19, 0.235, Math.cos(a) * 0.19); f.rotation.y = a;
  }
  // inner stainless cooking chamber liner (cutaway), with rolled top lip
  const linM = K.mat("housing", "steel", "liner"); linM.side = THREE.DoubleSide;
  own(K, "housing", new THREE.Mesh(cutLathe([[0.15, 0.06], [0.158, 0.07], [0.166, 0.25], [0.16, 0.345], [0.15, 0.35], [0.146, 0.345], [0.156, 0.25], [0.148, 0.075], [0.14, 0.068]], 72), linM), hs);
  // base ring, rubber feet, rear cord strain relief
  K.add("housing", lathe([[0.12, 0], [0.172, 0], [0.176, 0.012], [0.12, 0.012]], 64), "black", hs);
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; K.add("housing", lathe([[0, 0], [0.016, 0], [0.018, 0.004], [0.014, 0.012], [0, 0.012]], 16), "black", hs).position.set(Math.cos(a) * 0.14, 0, Math.sin(a) * 0.14); }
  K.add("housing", cyl(0.012, 0.03, 16).rotateX(Math.PI / 2), "black", hs).position.set(0.06, 0.08, -0.2);
  // drawer front: moulded panel with recessed window, pull handle with mounting bosses
  K.add("housing", rbox(0.2, 0.18, 0.02, 0.02), "glass", hs, 0x1d2430).position.set(0, 0.17, 0.205);
  K.add("housing", rbox(0.15, 0.1, 0.004, 0.01), "dark", hs, "win").position.set(0, 0.18, 0.216);
  const winM = K.mat("housing", "dark", "win"); winM.transparent = true; winM.opacity = 0.55;
  for (const s of [-1, 1]) K.add("housing", rbox(0.018, 0.03, 0.05, 0.006), "black", hs).position.set(s * 0.03, 0.17, 0.24);
  K.add("housing", rbox(0.06, 0.03, 0.12, 0.012), "black", hs).position.set(0, 0.17, 0.27);
  K.add("housing", rbox(0.07, 0.008, 0.02, 0.003), "steel", hs).position.set(0, 0.186, 0.3);
  // top control: rotary timer dial with knurl, pointer and tick marks, plus indicator lamp
  K.add("housing", cyl(0.036, 0.006, 32).rotateX(Math.PI / 2), "dark", hs).position.set(0, 0.4, 0.152);
  K.add("housing", lathe([[0, 0], [0.03, 0], [0.03, 0.012], [0.026, 0.016], [0, 0.016]], 32).rotateX(Math.PI / 2), "steel", hs).position.set(0, 0.4, 0.156);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; K.add("housing", box(0.003, 0.003, 0.012), "dark", hs).position.set(Math.cos(a) * 0.03, 0.4 + Math.sin(a) * 0.03, 0.162); }
  K.add("housing", box(0.003, 0.02, 0.003), "red", hs).position.set(0, 0.41, 0.173);
  K.add("housing", cyl(0.005, 0.004, 12).rotateX(Math.PI / 2), "orange", hs).position.set(0.06, 0.4, 0.15);
  for (const s of [-1, 1]) screw72("housing", hs, [s * 0.1, 0.43, -0.12], "y", 0.004);

  // ── fan + motor: shaded-pole motor can with cooling slots, shaft, centrifugal impeller with backward-curved blades and hub, motor bracket ──
  const fn = K.group("fan"); const fan = new THREE.Group(); fan.position.set(0, HY + 0.02, 0); fn.add(fan);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; const b = K.add("fan", box(0.046, 0.018, 0.0025), "steel", fan); b.position.set(Math.cos(a) * 0.052, 0, Math.sin(a) * 0.052); b.rotation.y = -a + 0.75; b.rotation.z = 0.12; }
  K.add("fan", lathe([[0.012, 0.009], [0.08, 0.009], [0.082, 0.012], [0.078, 0.014], [0.012, 0.014]], 48), "steel", fan); // back plate with rolled rim
  K.add("fan", lathe([[0.0, -0.012], [0.016, -0.012], [0.018, -0.004], [0.014, 0.009], [0, 0.009]], 24), "steel", fan); // hub
  K.add("fan", lathe([[0.07, -0.011], [0.08, -0.011], [0.08, -0.008], [0.07, -0.008]], 48), "steel", fan); // inlet ring
  K.add("fan", cyl(0.045, 0.05, 32), "dark", fn).position.set(0, HY + 0.06, 0);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; K.add("fan", box(0.004, 0.04, 0.006), "dark", fn).position.set(Math.cos(a) * 0.046, HY + 0.06, Math.sin(a) * 0.046); }
  K.add("fan", cyl(0.047, 0.004, 32), "steel", fn).position.set(0, HY + 0.086, 0);
  K.add("fan", cyl(0.006, 0.05, 12), "steel", fn).position.set(0, HY + 0.035, 0);
  // motor mounting bracket strapped to the top shell, with screws
  K.add("fan", box(0.13, 0.004, 0.02), "steel", fn).position.set(0, HY + 0.09, 0);
  for (const s of [-1, 1]) { K.add("fan", box(0.004, 0.03, 0.02), "steel", fn).position.set(s * 0.063, HY + 0.076, 0); screw72("fan", fn, [s * 0.05, HY + 0.092, 0], "y", 0.0035); }

  // ── spiral sheathed heater: tubular element with ceramic standoff insulators and terminal block ──
  const ht = K.group("heater"); const hM = K.mat("heater", "tungsten", "coil");
  K.add("heater", spiral(0.02, 0.13, 3.2, 0.0055).rotateX(Math.PI / 2), "tungsten", ht, "coil").position.set(0, HY - 0.02, 0);
  const hGlow = glow(ht, spiral(0.02, 0.13, 3.2, 0.011).rotateX(Math.PI / 2), 0xff4a1a, 0); hGlow.position.set(0, HY - 0.02, 0);
  for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * (TAU / 3) + 0.4; const r = 0.13;
    K.add("heater", lathe([[0, 0], [0.009, 0], [0.011, 0.004], [0.009, 0.012], [0.006, 0.014], [0.006, 0.02], [0, 0.02]], 16), "white", ht, "cer").position.set(Math.cos(a) * r, HY - 0.03, Math.sin(a) * r);
    K.add("heater", box(0.03, 0.003, 0.01), "steel", ht).position.set(Math.cos(a) * (r + 0.012), HY - 0.012, Math.sin(a) * (r + 0.012));
  }
  K.mat("heater", "white", "cer").color.set(0xe8dcc8);
  for (const s of [-1, 1]) { K.add("heater", cyl(0.005, 0.03, 12), "steel", ht).position.set(s * 0.018, HY + 0.0, -0.135); K.add("heater", cyl(0.008, 0.006, 6), "brass", ht).position.set(s * 0.018, HY + 0.016, -0.135); }
  K.add("heater", rbox(0.05, 0.012, 0.02, 0.003), "white", ht, "cer").position.set(0, HY + 0.022, -0.135);

  // ── basket: perforated drawn basket with rolled rim, crimped base seam, and drawer cradle ──
  const bk = K.group("basket"); const bM = K.mat("basket", "dark", "bk"); bM.side = THREE.DoubleSide; bM.transparent = true; bM.opacity = 0.32; bM.depthWrite = false;
  own(K, "basket", new THREE.Mesh(cyl(0.14, 0.15, 48, 0.13, true), bM), bk).position.set(0, 0.17, 0); bk.children.at(-1).renderOrder = 2;
  const holes = []; for (let i = 0; i < 18; i++) for (let j = 0; j < 9; j++) { const a = (i / 18) * TAU, r = 0.02 + j * 0.0125; if (j > 0) holes.push([Math.cos(a) * r, 0.097, Math.sin(a) * r]); }
  K.add("basket", cyl(0.13, 0.004, 48), "dark", bk).position.set(0, 0.095, 0);
  inst(K, "basket", cyl(0.004, 0.006, 8), "black", bk, holes);
  // rolled rim + side-wall perforations
  K.add("basket", new THREE.TorusGeometry(0.14, 0.004, 8, 48).rotateX(Math.PI / 2), "steel", bk).position.set(0, 0.245, 0);
  const sideH = []; for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU; if (a > Math.PI / 4 + 0.1 && a < Math.PI / 4 + 1.5 * Math.PI - 0.1) for (const y of [0.14, 0.19]) sideH.push([Math.cos(a) * 0.137, y, Math.sin(a) * 0.137, Math.PI / 2 - 0, 0, 0]); }
  for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU; const h = K.add("basket", cyl(0.003, 0.004, 6), "black", bk); h.position.set(Math.cos(a) * 0.137, i % 2 ? 0.14 : 0.19, Math.sin(a) * 0.137); h.rotation.z = Math.PI / 2; h.rotation.y = -a; }
  // basket handle bracket riveted to basket wall, joining the drawer handle
  K.add("basket", box(0.03, 0.05, 0.004), "steel", bk).position.set(0, 0.2, 0.14);
  for (const s of [-1, 1]) K.add("basket", cyl(0.003, 0.006, 8).rotateX(Math.PI / 2), "steel", bk).position.set(s * 0.009, 0.21, 0.143);
  K.add("basket", rbox(0.05, 0.03, 0.1, 0.01), "black", bk).position.set(0, 0.22, 0.17);

  // food (fries)
  const fd = K.group("food"); const foodM = K.mat("food", "orange", "fry");
  for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 0.02 + (i % 5) * 0.022; const f = K.add("food", box(0.012, 0.012, 0.07), "orange", fd, "fry"); f.position.set(Math.cos(a) * r, 0.11 + (i % 3) * 0.013, Math.sin(a) * r); f.rotation.set(0.1 * i, a, 0.2); }

  // ── reflector: star-shaped pressed base plate with raised ribs, seated in a drip pan with rolled rim and support feet ──
  const rf = K.group("reflector"); const sh = new THREE.Shape(); for (let i = 0; i <= 16; i++) { const a = (i / 16) * TAU, r = i % 2 ? 0.06 : 0.13; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  K.add("reflector", extrude(sh, 0.012).rotateX(Math.PI / 2), "steel", rf).position.set(0, 0.07, 0);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; const rib = K.add("reflector", box(0.06, 0.006, 0.008), "steel", rf); rib.position.set(Math.cos(a) * 0.095, 0.084, Math.sin(a) * 0.095); rib.rotation.y = -a; }
  K.add("reflector", lathe([[0, 0.02], [0.15, 0.02], [0.16, 0.075], [0.155, 0.075], [0.145, 0.026], [0, 0.026]], 48), "steel", rf, "pan");
  K.add("reflector", new THREE.TorusGeometry(0.158, 0.003, 8, 48).rotateX(Math.PI / 2), "steel", rf).position.set(0, 0.075, 0);
  for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + 0.5; K.add("reflector", cyl(0.006, 0.02, 10), "black", rf).position.set(Math.cos(a) * 0.1, 0.01, Math.sin(a) * 0.1); }

  // ── rear exhaust vent: louvred grille in a frame with screws ──
  const vn = K.group("vent");
  K.add("vent", rbox(0.12, 0.09, 0.006, 0.006), "dark", vn).position.set(0, 0.37, -0.198);
  for (let i = 0; i < 6; i++) { const l = K.add("vent", box(0.1, 0.006, 0.02), "black", vn); l.position.set(0, 0.34 + i * 0.012, -0.195); l.rotation.x = -0.5; }
  for (const s of [-1, 1]) screw72("vent", vn, [s * 0.052, 0.408, -0.2], "-z", 0.003);

  // flows: cyclone
  const st = { heat: 0, fan: 0, vortex: 0, exh: 0 };
  for (let k = 0; k < 3; k++) { const ph = (k / 3) * TAU; const pts = []; for (let i = 0; i <= 30; i++) { const tt = i / 30, a = ph + tt * 1.6 * TAU; pts.push([Math.cos(a) * 0.165, lerp(0.33, 0.07, tt), Math.sin(a) * 0.165]); }
    K.flow({ pts, c0: 0xff8a3a, c1: 0xffd23a, n: 9, speed: 0.22, size: 0.016, active: () => st.vortex + st.fan * 0.5 }); }
  for (let k = 0; k < 3; k++) { const ph = (k / 3) * TAU + 0.5; const pts = []; for (let i = 0; i <= 24; i++) { const tt = i / 24, a = ph - tt * 1.2 * TAU, r = lerp(0.1, 0.03, tt); pts.push([Math.cos(a) * r, lerp(0.08, 0.32, tt), Math.sin(a) * r]); }
    K.flow({ pts, c0: 0xff5a2a, c1: 0xffb03a, n: 8, speed: 0.25, size: 0.016, active: () => st.vortex }); }
  K.flow({ pts: [[0, 0.4, -0.12], [0, 0.37, -0.19], [0, 0.37, -0.28]], c0: 0xcfd8e6, n: 3, speed: 0.08, size: 0.016, active: () => st.exh });
  const hud = makeAirFryerHud();
  const lb = [
    mkLabel71(K.root, "1 · 200°C COIL", "#ef4444", 0.0, 0.74, 0.05, 0.26),
    mkLabel71(K.root, "2 · TURBO FAN", "#f97316", 0.0, 0.74, 0.05, 0.26),
    mkLabel71(K.root, "3 · MESH BASKET", "#fbbf24", 0.0, 0.74, 0.05, 0.28),
    mkLabel71(K.root, "4 · STAR VORTEX", "#f97316", 0.0, 0.74, 0.05, 0.28),
    mkLabel71(K.root, "5 · MAILLARD", "#f59e0b", 0.0, 0.74, 0.05, 0.26),
    mkLabel71(K.root, "6 · DRIP & VENT", "#3ae07a", 0.0, 0.74, 0.05, 0.28),
  ];
  const CAMS = [
    [[0, 0.35, 0.0], 0.92, [0.85, 0.45, 1.35]],
    [[0, 0.38, 0.0], 0.92, [0.95, 0.55, 1.25]],
    [[0, 0.18, 0.04], 0.88, [0.85, 0.40, 1.35]],
    [[0, 0.10, 0.0], 0.88, [0.95, 0.35, 1.30]],
    [[0, 0.16, 0.02], 0.86, [0.70, 0.50, 1.35]],
    [[0, 0.26, -0.06], 0.96, [-0.95, 0.45, -1.30]],
  ];
  return { K, closeup: "reflector", closeDir: [1.2, 1.6, 2.2], steps: AF_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { housing: [0, 0.45, -0.1], fan: [0, 0.32, 0], heater: [0, 0.2, 0], basket: [0, 0, 0.32], food: [0, 0.12, 0.32], reflector: [0, -0.12, 0], vent: [0, 0.2, -0.3] },
    animate(t) {
      const p = ((t % AF_T) + AF_T) % AF_T, ph = stepIdx(AF_STEPS, p);
      const S = airFryerState(p);
      st.heat = ph === 0 ? 1 : 0.4;
      st.fan = S.fan;
      st.vortex = S.vortex;
      st.exh = S.exhaust;
      const hk = S.temp / 200;
      hGlow.material.opacity = hk * (0.45 + 0.15 * Math.sin(t * 5));
      setEm(hM, [1, 0.3, 0.08], hk * 1.4);
      fan.rotation.y = t * (S.fan > 0.5 ? 40 : 8);
      const ck = S.crisp / 100;
      foodM.color.setRGB(lerp(0.96, 0.82, ck), lerp(0.88, 0.52, ck), lerp(0.55, 0.14, ck));
      fadeLb8(lb, ph); fitLabels71(lb, ph); hud.draw(p);
    } };
}

// =============== Pressure cooker (v72 realistic) ===============
export function buildPressureCooker() {
  const K = new Kit(); const R = 0.2, HP = 0.26, LY = HP + 0.012;
  const screw72 = (id, parent, pos, axis = "y", r = 0.004) => {
    const g = new THREE.Group(); g.position.set(...pos); parent.add(g);
    if (axis === "z") g.rotation.x = Math.PI / 2; else if (axis === "-z") g.rotation.x = -Math.PI / 2; else if (axis === "x") g.rotation.z = -Math.PI / 2; else if (axis === "-x") g.rotation.z = Math.PI / 2;
    K.add(id, lathe([[0, 0], [r * 0.9, 0], [r, r * 0.35], [r, r * 0.7], [r * 0.8, r], [0, r]], 16), "steel", g);
    K.add(id, box(r * 1.7, r * 0.3, r * 0.25), "dark", g).position.y = r * 0.8;
  };
  // ── pot: drawn stainless body (cutaway) with rolled rim, outward bayonet flange lugs, clad base disc, riveted side handles ──
  const pt = K.group("pot");
  cutMesh(K, "pot", [[0, 0], [R - 0.015, 0], [R, 0.015], [R, HP], [R + 0.012, HP + 0.008], [R + 0.012, HP + 0.014], [R - 0.006, HP + 0.014], [R - 0.006, 0.018], [R - 0.02, 0.006], [0, 0.006]], "steel", pt);
  cutMesh(K, "pot", [[0, -0.012], [R - 0.02, -0.012], [R - 0.02, 0.0], [0, 0.0]], "copper", pt, "base");
  K.add("pot", new THREE.TorusGeometry(R - 0.012, 0.003, 8, 64).rotateX(Math.PI / 2), "steel", pt).position.y = 0.004; // base seam ring
  // pot-side bayonet lugs: short outward flanges under the rim, spaced between the lid lugs
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3 + Math.PI / 6; if (a > Math.PI / 4 && a < Math.PI / 4 + 1.5 * Math.PI) {
    const lug = K.add("pot", box(0.018, 0.008, 0.052), "steel", pt); lug.position.set(Math.cos(a) * (R + 0.018), HP + 0.004, Math.sin(a) * (R + 0.018)); lug.rotation.y = -a; } }
  for (const s of [-1, 1]) {
    // phenolic side handle: bracket plate riveted to the wall, two arms and grip bar
    K.add("pot", rbox(0.006, 0.05, 0.07, 0.004), "steel", pt).position.set(s * (R + 0.004), HP - 0.03, 0);
    for (const z of [-0.022, 0.022]) K.add("pot", cyl(0.004, 0.008, 10).rotateZ(Math.PI / 2), "steel", pt).position.set(s * (R + 0.008), HP - 0.03, z);
    for (const z of [-0.026, 0.026]) K.add("pot", rbox(0.07, 0.018, 0.014, 0.005), "black", pt).position.set(s * (R + 0.04), HP - 0.025, z);
    K.add("pot", rbox(0.03, 0.026, 0.075, 0.01), "black", pt).position.set(s * (R + 0.075), HP - 0.022, 0);
    screw72("pot", pt, [s * (R + 0.004), HP - 0.012, 0], s > 0 ? "x" : "-x", 0.0035);
  }
  const fl = flame(pt, 0.12, 14, -0.035, 0, 0, -0.4, 1.2);
  // burner grate under the pot
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; const g = K.add("pot", box(0.1, 0.006, 0.012), "dark", pt); g.position.set(Math.cos(a) * 0.1, -0.03, Math.sin(a) * 0.1); g.rotation.y = -a; }
  const fd = K.group("food"); const lM = K.mat("food", "clearPlastic", "broth"); lM.color.set(0xd89040); lM.opacity = 0.55; lM.side = THREE.DoubleSide;
  const liq = own(K, "food", new THREE.Mesh(cutLathe([[0, 0.008], [R - 0.008, 0.008], [R - 0.008, 0.14], [0, 0.14]]), lM), fd); liq.renderOrder = 2;
  for (let i = 0; i < 7; i++) { const a = Math.PI / 4 + 0.3 + i * 0.6, r = 0.05 + (i % 3) * 0.04; K.add("food", rbox(0.045, 0.04, 0.045, 0.01), "red", fd, "meat").position.set(Math.cos(a) * r, 0.05 + (i % 2) * 0.04, Math.sin(a) * r); }
  K.mat("food", "red", "meat").color.set(0x9a4a2a);
  const bubbles = []; for (let i = 0; i < 16; i++) { const b = glow(fd, new THREE.SphereGeometry(0.006, 8, 6), 0xffffff, 0); b.userData = { a: Math.PI / 4 + Math.random() * 4.5, r: Math.random() * 0.17, s: Math.random() }; bubbles.push(b); }
  // ── lid: domed stainless lid (cutaway) with rolled skirt, inward bayonet lugs, gasket retaining lugs, long handle + helper handle ──
  const ld = K.group("lid"); const lidG = new THREE.Group(); ld.add(lidG);
  cutMesh(K, "lid", [[0, LY + 0.06], [0.06, LY + 0.058], [R - 0.01, LY + 0.02], [R + 0.02, LY + 0.004], [R + 0.022, LY - 0.03], [R + 0.014, LY - 0.03], [R + 0.014, LY - 0.002], [R - 0.012, LY + 0.012], [0.06, LY + 0.05], [0, LY + 0.052]], "steel", lidG, "lid");
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3; if (a > Math.PI / 4 && a < Math.PI / 4 + 1.5 * Math.PI) {
    const lg = K.add("lid", box(0.05, 0.012, 0.012), "steel", lidG, "lid"); lg.position.set(Math.cos(a) * (R + 0.008), LY - 0.025, Math.sin(a) * (R + 0.008)); lg.rotation.y = -a + Math.PI / 2;
    // inward hook lip of each bayonet lug
    const hk = K.add("lid", box(0.008, 0.012, 0.04), "steel", lidG, "lid"); hk.position.set(Math.cos(a) * (R - 0.012), LY - 0.02, Math.sin(a) * (R - 0.012)); hk.rotation.y = -a;
  } }
  // long lid handle with steel core and fixing screws, plus helper handle on the skirt
  K.add("lid", rbox(0.3, 0.03, 0.045, 0.014), "black", lidG).position.set(0, LY + 0.085, -0.06);
  for (const x of [-0.1, 0.1]) K.add("lid", cyl(0.012, 0.03, 12), "black", lidG).position.set(x, LY + 0.065, -0.06);
  K.add("lid", cyl(0.012, 0.03, 12), "black", lidG).position.set(0, LY + 0.065, -0.06);
  for (const x of [-0.1, 0.1]) screw72("lid", lidG, [x, LY + 0.1, -0.06], "y", 0.004);
  K.add("lid", rbox(0.03, 0.02, 0.07, 0.008), "black", lidG).position.set(0, LY - 0.005, -R - 0.04);
  K.add("lid", box(0.02, 0.03, 0.012), "steel", lidG).position.set(0, LY - 0.005, -R - 0.012);
  // lid alignment arrow mark
  K.add("lid", box(0.004, 0.002, 0.02), "red", lidG).position.set(0.0, LY + 0.012, R + 0.012);
  // ── gasket: silicone sealing ring with inner sealing lip, held by lid lugs ──
  const gk = K.group("gasket"); K.add("gasket", new THREE.TorusGeometry(R - 0.002, 0.009, 10, 64, 1.5 * Math.PI).rotateX(Math.PI / 2).rotateY(-Math.PI / 4 - 0.0), "orange", gk, "sil").position.set(0, LY + 0.004, 0);
  K.mat("gasket", "orange", "sil").color.set(0x6a6f78);
  K.add("gasket", new THREE.TorusGeometry(R - 0.016, 0.003, 8, 64, 1.5 * Math.PI).rotateX(Math.PI / 2).rotateY(-Math.PI / 4), "orange", gk, "sil").position.set(0, LY + 0.0, 0);
  // ── regulator (jiggler) on vent pipe: threaded pipe with hex lock nut and filter holes, weighted cap ──
  const rg = K.group("regulator"); const VX = 0.0, VZ = 0.06; K.add("regulator", cyl(0.007, 0.05, 16), "steel", rg).position.set(VX, LY + 0.075, VZ);
  K.add("regulator", cyl(0.013, 0.007, 6), "brass", rg).position.set(VX, LY + 0.056, VZ);
  K.add("regulator", lathe([[0.004, 0], [0.009, 0], [0.009, 0.012], [0.004, 0.012]], 16), "steel", rg).position.set(VX, LY + 0.096, VZ);
  const jig = new THREE.Group(); jig.position.set(VX, LY + 0.1, VZ); rg.add(jig);
  K.add("regulator", lathe([[0, 0], [0.025, 0], [0.028, 0.02], [0.02, 0.045], [0.008, 0.05], [0, 0.05]], 32), "dark", jig, "w");
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; K.add("regulator", box(0.003, 0.018, 0.003), "steel", jig).position.set(Math.cos(a) * 0.027, 0.012, Math.sin(a) * 0.027); }
  for (const s of [-1, 1]) K.add("regulator", cyl(0.0025, 0.004, 8).rotateZ(Math.PI / 2), "black", jig).position.set(s * 0.024, 0.03, 0);
  // ── float valve (red pop-up): stem with sealing collar, guide bush, retaining clip ──
  const fv = K.group("float"); const flt = new THREE.Group(); flt.position.set(0.09, LY + 0.04, -0.02); fv.add(flt);
  K.add("float", cyl(0.009, 0.04, 16), "red", flt).position.y = 0.0; K.add("float", cyl(0.014, 0.004, 16), "red", flt).position.y = -0.02;
  K.add("float", new THREE.TorusGeometry(0.011, 0.0025, 8, 20).rotateX(Math.PI / 2), "black", flt).position.y = -0.016;
  K.add("float", cyl(0.016, 0.012, 16), "steel", fv).position.set(0.09, LY + 0.05, -0.02);
  K.add("float", cyl(0.019, 0.004, 6), "brass", fv).position.set(0.09, LY + 0.036, -0.02);
  // ── safety plug: fusible alloy plug in a threaded brass holder ──
  const sp = K.group("plug"); K.add("plug", cyl(0.016, 0.022, 20), "orange", sp, "plug").position.set(-0.1, LY + 0.06, 0.03); K.mat("plug", "orange", "plug").color.set(0xd8d0c0);
  K.add("plug", cyl(0.02, 0.008, 6), "brass", sp).position.set(-0.1, LY + 0.05, 0.03);
  K.add("plug", lathe([[0, 0], [0.012, 0], [0.012, 0.004], [0, 0.004]], 20), "steel", sp).position.set(-0.1, LY + 0.071, 0.03);
  // steam flows
  const st = { heat: 0, lock: 0, cook: 0, vent: 0 };
  for (const x of [-0.06, 0.04]) K.flow({ pts: [[x, 0.15, 0.08], [x + 0.01, 0.2, 0.07], [x, LY - 0.01, 0.06]], c0: 0xffffff, c1: 0xcfd8e6, n: 3, speed: 0.06, size: 0.014, active: () => st.heat + st.cook });
  K.flow({ pts: [[VX, LY + 0.1, VZ], [VX + 0.02, LY + 0.2, VZ + 0.02], [VX + 0.05, LY + 0.32, VZ + 0.05]], c0: 0xffffff, c1: 0xdfe6ee, n: 8, speed: 0.3, size: 0.02, active: () => st.vent });
  K.flow({ pts: [[0.09, LY - 0.01, -0.02], [0.09, LY + 0.04, -0.02]], c0: 0xff6a3a, n: 2, speed: 0.05, size: 0.014, active: () => st.lock });
  const hud = makePressureHud();
  const lb = [
    mkLabel71(K.root, "1 · LUGS & GASKET", "#38bdf8", 0.0, 0.66, 0.05, 0.30),
    mkLabel71(K.root, "2 · STEAM TRAPPED", "#fb923c", 0.0, 0.66, 0.05, 0.30),
    mkLabel71(K.root, "3 · 2 BAR PRESSURE", "#ef4444", 0.0, 0.66, 0.05, 0.30),
    mkLabel71(K.root, "4 · 120°C BOIL 3×", "#f97316", 0.0, 0.66, 0.05, 0.30),
    mkLabel71(K.root, "5 · REGULATOR HISS", "#38bdf8", 0.0, 0.66, 0.05, 0.32),
    mkLabel71(K.root, "6 · SAFETY PIN", "#ef4444", 0.0, 0.66, 0.05, 0.28),
  ];
  const CAMS = [
    [[0.0, LY, 0.04], 0.96, [0.95, 0.55, 1.35]],
    [[0.0, 0.14, 0.0], 0.98, [0.85, 0.40, 1.40]],
    [[0.0, 0.22, 0.0], 1.00, [0.90, 0.48, 1.38]],
    [[0.0, 0.15, 0.0], 0.95, [0.80, 0.42, 1.38]],
    [[0.0, LY + 0.10, 0.0], 0.88, [0.85, 0.50, 1.30]],
    [[0.08, LY + 0.08, 0.0], 0.88, [1.05, 0.55, 1.20]],
  ];
  return { K, closeup: "regulator", closeDir: [1.2, 1.2, 2.2], steps: PC_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { pot: [0, 0, 0], food: [0.0, 0.05, 0.25], lid: [0, 0.3, 0], gasket: [0, 0.18, 0.05], regulator: [0, 0.48, 0.05], float: [0.12, 0.42, 0], plug: [-0.14, 0.42, 0] },
    animate(t) {
      const p = ((t % PC_T) + PC_T) % PC_T, ph = stepIdx(PC_STEPS, p);
      const S = pressureState(p);
      st.heat = ph >= 1 && ph <= 4 ? 1 : 0;
      st.lock = S.pin;
      st.cook = ph === 2 || ph === 3 ? 1 : 0;
      st.vent = S.hiss;
      setFlames(fl, t, ph === 5 ? 0.1 : 1);
      flt.position.y = LY + 0.04 + S.pin * 0.03;
      jig.rotation.x = S.hiss ? Math.sin(t * 22) * 0.18 : 0;
      jig.position.y = LY + 0.1 + (S.hiss ? Math.abs(Math.sin(t * 22)) * 0.006 : 0);
      bubbles.forEach((b) => { const u = (t * 0.38 + b.userData.s) % 1; b.position.set(Math.cos(b.userData.a) * b.userData.r, 0.02 + u * 0.12, Math.sin(b.userData.a) * b.userData.r); b.material.opacity = (ph >= 1 && ph <= 4 ? 0.72 : 0.15) * (1 - u); });
      fadeLb8(lb, ph); fitLabels71(lb, ph); hud.draw(p);
    } };
}

// =============== RO reverse osmosis purifier (v72 realistic) ===============
export function buildRoPurifier() {
  const K = new Kit();
  const screw72 = (id, parent, pos, axis = "y", r = 0.004) => {
    const g = new THREE.Group(); g.position.set(...pos); parent.add(g);
    if (axis === "z") g.rotation.x = Math.PI / 2; else if (axis === "-z") g.rotation.x = -Math.PI / 2; else if (axis === "x") g.rotation.z = -Math.PI / 2; else if (axis === "-x") g.rotation.z = Math.PI / 2;
    K.add(id, lathe([[0, 0], [r * 0.9, 0], [r, r * 0.35], [r, r * 0.7], [r * 0.8, r], [0, r]], 16), "steel", g);
    K.add(id, box(r * 1.7, r * 0.3, r * 0.25), "dark", g).position.y = r * 0.8;
  };
  const hexNut = (id, parent, pos, r, h, axis = "y", key = "white") => { const m = K.add(id, cyl(r, h, 6), key, parent); m.position.set(...pos); if (axis === "x") m.rotation.z = Math.PI / 2; if (axis === "z") m.rotation.x = Math.PI / 2; return m; };
  // ── 3-stage prefilter: steel mounting bracket with screws, moulded heads with threaded ports, ribbed sumps, O-ring collars, cartridges with end caps ──
  const pf = K.group("prefilters"); const pre = [[-0.3, 0xf2efe8, "PP"], [-0.18, 0x3a3f48, "GAC"], [-0.06, 0x2a2e36, "CTO"]];
  K.add("prefilters", box(0.4, 0.03, 0.08), "white", pf).position.set(-0.18, 0.5, 0);
  K.add("prefilters", box(0.4, 0.05, 0.006), "steel", pf).position.set(-0.18, 0.535, -0.04); // bracket back plate
  for (const x of [-0.35, -0.01]) screw72("prefilters", pf, [x, 0.535, -0.036], "z", 0.004);
  pre.forEach(([x, c], i) => { const hM = K.mat("prefilters", "clearPlastic", "h" + i); hM.color.set(0xb8d8f0); hM.opacity = 0.38;
    own(K, "prefilters", new THREE.Mesh(cyl(0.05, 0.3, 40), hM), pf).position.set(x, 0.33, 0);
    // sump ribs and bottom boss
    for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; K.add("prefilters", box(0.004, 0.2, 0.004), "clearPlastic", pf, "h" + i).position.set(x + Math.cos(a) * 0.051, 0.31, Math.sin(a) * 0.051); }
    K.add("prefilters", lathe([[0, 0], [0.03, 0], [0.045, 0.012], [0.05, 0.02], [0, 0.02]], 32), "clearPlastic", pf, "h" + i).position.set(x, 0.165, 0);
    const core = K.add("prefilters", cyl(0.032, 0.26, 32), "white", pf, "c" + i); core.position.set(x, 0.33, 0); K.mat("prefilters", "white", "c" + i).color.set(c);
    // cartridge end caps + central perforated core tube
    for (const y of [0.2, 0.46]) K.add("prefilters", lathe([[0.008, 0], [0.034, 0], [0.034, 0.008], [0.008, 0.008]], 24), "white", pf).position.set(x, y, 0);
    K.add("prefilters", cyl(0.008, 0.27, 12), "white", pf).position.set(x, 0.33, 0);
    if (i === 0) for (let k = 0; k < 14; k++) K.add("prefilters", new THREE.TorusGeometry(0.0325, 0.0012, 4, 24).rotateX(Math.PI / 2), "white", pf).position.set(x, 0.215 + k * 0.017, 0); // PP wound string
    // head with threaded collar, O-ring, and inlet/outlet ports with push-fit nuts
    K.add("prefilters", cyl(0.058, 0.04, 40), "white", pf).position.set(x, 0.48, 0);
    K.add("prefilters", cyl(0.06, 0.018, 40), "dark", pf).position.set(x, 0.452, 0);
    K.add("prefilters", new THREE.TorusGeometry(0.054, 0.003, 6, 32).rotateX(Math.PI / 2), "black", pf).position.set(x, 0.462, 0);
    for (const s of [-1, 1]) { K.add("prefilters", cyl(0.011, 0.024, 16).rotateZ(Math.PI / 2), "white", pf).position.set(x + s * 0.066, 0.485, 0); }
  });
  // inter-stage elbows connecting heads
  for (const x of [-0.24, -0.12]) K.add("prefilters", tube([[x - 0.012, 0.485, 0], [x, 0.5, 0], [x + 0.012, 0.485, 0]], 0.008, 12), "white", pf);

  // ── booster pump: motor with cooling fins and end bell, diaphragm pump head with bolts, inlet/outlet ports, mounting feet ──
  const pm = K.group("pump"); const pR = new THREE.Group(); pR.position.set(0.12, 0.1, 0.08); pm.add(pR);
  K.add("pump", cyl(0.045, 0.12, 32).rotateZ(Math.PI / 2), "black", pm).position.set(0.12, 0.1, 0.08);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; const f = K.add("pump", box(0.1, 0.004, 0.007), "dark", pm); f.position.set(0.12, 0.1 + Math.cos(a) * 0.046, 0.08 + Math.sin(a) * 0.046); f.rotation.x = -a; }
  K.add("pump", lathe([[0, 0], [0.04, 0], [0.045, 0.006], [0.045, 0.014], [0, 0.014]], 32).rotateZ(-Math.PI / 2), "dark", pm).position.set(0.18, 0.1, 0.08);
  K.add("pump", cyl(0.05, 0.05, 32).rotateZ(Math.PI / 2), "blue", pm).position.set(0.03, 0.1, 0.08);
  K.add("pump", cyl(0.054, 0.006, 32).rotateZ(Math.PI / 2), "dark", pm).position.set(0.056, 0.1, 0.08);
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i / 4) * TAU; screw72("pump", pm, [0.004, 0.1 + Math.cos(a) * 0.04, 0.08 + Math.sin(a) * 0.04], "-x", 0.0035); }
  for (let i = 0; i < 5; i++) K.add("pump", box(0.004, 0.07, 0.012), "steel", pR).rotation.x = (i / 5) * Math.PI;
  pR.position.x = 0.0;
  for (const [z, c] of [[0.035, "white"], [0.125, "white"]]) { K.add("pump", cyl(0.012, 0.03, 16).rotateX(Math.PI / 2), "blue", pm).position.set(0.03, 0.1, z); hexNut("pump", pm, [0.03, 0.1, z + (z < 0.08 ? -0.012 : 0.012)], 0.015, 0.012, "z"); }
  K.add("pump", rbox(0.05, 0.03, 0.035, 0.006), "black", pm).position.set(0.15, 0.15, 0.08); // pressure switch
  for (const x of [0.08, 0.16]) { K.add("pump", box(0.02, 0.006, 0.12), "steel", pm).position.set(x, 0.05, 0.08); for (const z of [0.03, 0.13]) K.add("pump", cyl(0.008, 0.012, 12), "black", pm).position.set(x, 0.04, z); }

  // ── RO membrane (horizontal cutaway): FRP pressure vessel with end caps, O-rings, ports; spiral-wound leaves around perforated permeate tube; brine seal ──
  const mb = K.group("membrane"); const MY = 0.62, MX = 0.1, ML = 0.42;
  const vM = K.mat("membrane", "clearPlastic", "ves"); vM.color.set(0xdfe9f5); vM.opacity = 0.35; vM.side = THREE.DoubleSide;
  const ves = own(K, "membrane", new THREE.Mesh(cutLatheX([[0.05, -ML / 2], [0.056, -ML / 2], [0.056, ML / 2], [0.05, ML / 2], [0.05, -ML / 2]]), vM), mb); ves.position.set(MX, MY, 0);
  for (let k = 0; k < 16; k++) { const w = own(K, "membrane", new THREE.Mesh(cutLatheX([[0.0565, -ML / 2 + 0.02 + k * 0.024], [0.0575, -ML / 2 + 0.02 + k * 0.024], [0.0575, -ML / 2 + 0.024 + k * 0.024], [0.0565, -ML / 2 + 0.024 + k * 0.024]]), K.mat("membrane", "white", "frp")), mb); w.position.set(MX, MY, 0); } // FRP filament winding bands
  for (const [r, c] of [[0.044, 0xe8e0c8], [0.034, 0xd8ccb0], [0.024, 0xe8e0c8], [0.014, 0xd8ccb0]]) { const m = K.mat("membrane", "white", "l" + r); m.color.set(c); m.side = THREE.DoubleSide;
    own(K, "membrane", new THREE.Mesh(cutLatheX([[r, -ML / 2 + 0.02], [r, ML / 2 - 0.02]]), m), mb).position.set(MX, MY, 0); }
  // spiral seam lines on the outer wrap
  K.add("membrane", tube(spiralPts(0.0455, -ML / 2 + 0.02, ML / 2 - 0.02, 5, 120).map(([x, y, z]) => [MX + y, MY + x, z]), 0.0015, 160), "white", mb, "seam");
  K.add("membrane", cyl(0.006, ML + 0.04, 12).rotateZ(Math.PI / 2), "blue", mb).position.set(MX, MY, 0);
  const perf = []; for (let k = 0; k < 18; k++) perf.push([MX - ML / 2 + 0.04 + k * 0.02, MY + 0.0065, 0.0]);
  inst(K, "membrane", cyl(0.0015, 0.002, 6), "dark", mb, perf);
  // anti-telescoping end caps of the element + brine seal
  for (const s of [-1, 1]) { const e = own(K, "membrane", new THREE.Mesh(cutLatheX([[0.008, -0.004], [0.045, -0.004], [0.045, 0.004], [0.008, 0.004]]), K.mat("membrane", "dark", "atd")), mb); e.position.set(MX + s * (ML / 2 - 0.02), MY, 0); }
  K.add("membrane", new THREE.TorusGeometry(0.046, 0.003, 6, 32).rotateY(Math.PI / 2), "black", mb).position.set(MX - ML / 2 + 0.03, MY, 0);
  for (const s of [-1, 1]) {
    K.add("membrane", cyl(0.055, 0.03, 40).rotateZ(Math.PI / 2), "white", mb).position.set(MX + s * (ML / 2 + 0.01), MY, 0);
    K.add("membrane", cyl(0.059, 0.008, 40).rotateZ(Math.PI / 2), "dark", mb).position.set(MX + s * (ML / 2 - 0.004), MY, 0);
    K.add("membrane", cyl(0.012, 0.02, 16).rotateZ(Math.PI / 2), "white", mb).position.set(MX + s * (ML / 2 + 0.034), MY, 0);
    hexNut("membrane", mb, [MX + s * (ML / 2 + 0.04), MY, 0], 0.015, 0.012, "x");
  }
  K.add("membrane", cyl(0.009, 0.018, 12), "white", mb).position.set(MX + ML / 2 + 0.01, MY - 0.06, 0); // concentrate port
  // vessel mounting clips on bracket
  for (const s of [-1, 1]) K.add("membrane", new THREE.TorusGeometry(0.058, 0.004, 6, 24, Math.PI * 1.3).rotateY(Math.PI / 2).rotateX(Math.PI * 0.85), "white", mb).position.set(MX + s * 0.13, MY, 0);

  // ── tank with bladder: steel shell (cutaway), welded seam, base ring, air valve, top shut-off valve ──
  const tk = K.group("tank"); const TX = 0.48;
  const tM = K.mat("tank", "clearPlastic", "tank"); tM.color.set(0xc8d8f0); tM.opacity = 0.32; tM.side = THREE.DoubleSide;
  own(K, "tank", new THREE.Mesh(cutLathe([[0, 0.0], [0.1, 0.02], [0.12, 0.08], [0.12, 0.3], [0.1, 0.38], [0.02, 0.4], [0, 0.4]], 48), tM), tk).position.set(TX, 0.0, 0);
  K.add("tank", new THREE.TorusGeometry(0.1205, 0.003, 6, 48).rotateX(Math.PI / 2), "steel", tk).position.set(TX, 0.19, 0);
  K.add("tank", lathe([[0.08, 0], [0.1, 0], [0.1, 0.03], [0.085, 0.035], [0.08, 0.03]], 40), "blue", tk, "base").position.set(TX, 0.0, 0);
  const wM = K.mat("tank", "clearPlastic", "water"); wM.color.set(0x3a8aff); wM.opacity = 0.5;
  const tw = own(K, "tank", new THREE.Mesh(new THREE.SphereGeometry(0.1, 32, 20, 0, TAU, 0, Math.PI / 2).rotateX(Math.PI), wM), tk); tw.position.set(TX, 0.3, 0); tw.renderOrder = 2;
  const bl = K.add("tank", new THREE.SphereGeometry(0.1, 32, 20, 0, TAU, Math.PI / 2, Math.PI / 2).rotateX(Math.PI), "black", tk, "bl"); bl.position.set(TX, 0.12, 0);
  K.mat("tank", "black", "bl").color.set(0x3a3a3a);
  K.add("tank", cyl(0.012, 0.03, 16), "brass", tk).position.set(TX, 0.0, 0);
  K.add("tank", cyl(0.004, 0.012, 8).rotateX(Math.PI / 2), "brass", tk).position.set(TX, 0.012, 0.1); // Schrader air valve
  K.add("tank", cyl(0.014, 0.03, 16), "white", tk).position.set(TX, 0.415, 0);
  K.add("tank", rbox(0.04, 0.008, 0.012, 0.003), "blue", tk).position.set(TX + 0.02, 0.435, 0);

  // ── post-carbon inline filter: cartridge with end caps, quick-connect fittings, clips ──
  const po = K.group("postfilter"); K.add("postfilter", cyl(0.025, 0.24, 32).rotateZ(Math.PI / 2), "white", po, "pc").position.set(0.1, 0.78, 0.06);
  K.add("postfilter", cyl(0.018, 0.2, 24).rotateZ(Math.PI / 2), "black", po).position.set(0.1, 0.78, 0.06); K.mat("postfilter", "white", "pc").transparent = true; K.mat("postfilter", "white", "pc").opacity = 0.5;
  for (const s of [-1, 1]) {
    K.add("postfilter", lathe([[0.006, 0], [0.026, 0], [0.026, 0.012], [0.012, 0.016], [0.006, 0.016]], 24).rotateZ(s * Math.PI / 2), "white", po).position.set(0.1 + s * 0.12, 0.78, 0.06);
    hexNut("postfilter", po, [0.1 + s * 0.145, 0.78, 0.06], 0.011, 0.01, "x");
  }
  for (const s of [-1, 1]) K.add("postfilter", new THREE.TorusGeometry(0.026, 0.003, 6, 20, Math.PI * 1.4).rotateY(Math.PI / 2), "white", po).position.set(0.1 + s * 0.07, 0.78, 0.06);

  // ── dedicated faucet: deck flange, body, lever handle, gooseneck spout with aerator ──
  const fc = K.group("faucet");
  K.add("faucet", box(0.7, 0.02, 0.4), "glass", fc, 0xd8dde6).position.set(0.1, 0.985, 0.0);
  K.add("faucet", lathe([[0.018, 0], [0.03, 0], [0.03, 0.006], [0.02, 0.01], [0.018, 0.03]], 32), "steel", fc).position.set(0.3, 0.995, 0.0);
  K.add("faucet", cyl(0.018, 0.03, 24), "steel", fc).position.set(0.3, 1.0, 0.0);
  K.add("faucet", tube([[0.3, 1.0, 0], [0.3, 1.2, 0], [0.3, 1.26, 0.06], [0.3, 1.18, 0.14]], 0.008, 30), "steel", fc);
  K.add("faucet", lathe([[0.004, 0], [0.011, 0], [0.011, 0.016], [0.008, 0.018]], 20), "steel", fc).position.set(0.3, 1.162, 0.14);
  K.add("faucet", cyl(0.006, 0.03, 12).rotateZ(-0.6), "steel", fc).position.set(0.318, 1.03, 0);
  K.add("faucet", rbox(0.012, 0.008, 0.04, 0.003), "steel", fc).position.set(0.335, 1.04, 0);

  // ── tubing with push-fit fittings at every joint ──
  const tb = K.group("tubing"); const tap = [[-0.5, 0.5, 0], [-0.4, 0.55, 0], [-0.3, 0.52, 0]];
  K.add("tubing", tube([[-0.55, 0.9, -0.15], [-0.5, 0.6, 0], ...tap], 0.008, 30), "white", tb);
  // feed valve on the supply
  K.add("tubing", cyl(0.016, 0.03, 16), "brass", tb).position.set(-0.5, 0.62, 0);
  K.add("tubing", rbox(0.03, 0.006, 0.01, 0.002), "blue", tb).position.set(-0.48, 0.64, 0);
  K.add("tubing", tube([[-0.06, 0.48, 0], [0.0, 0.3, 0.08], [0.0, 0.1, 0.08], [0.03, 0.1, 0.08]], 0.007, 30), "white", tb);
  K.add("tubing", tube([[0.18, 0.1, 0.08], [0.2, 0.3, 0.06], [-0.13, 0.6, 0.0], [MX - ML / 2 - 0.02, MY, 0]], 0.007, 30), "white", tb);
  K.add("tubing", tube([[MX + ML / 2 + 0.02, MY, 0], [0.4, 0.6, 0], [TX, 0.43, 0]], 0.007, 30), "blue", tb, "pure");
  K.add("tubing", tube([[0.4, 0.6, 0], [0.32, 0.72, 0.06], [0.22, 0.78, 0.06]], 0.007, 30), "blue", tb, "pure");
  K.add("tubing", tube([[-0.02, 0.78, 0.06], [-0.05, 0.85, 0.03], [0.3, 0.95, 0]], 0.007, 30), "blue", tb, "pure");
  for (const [x, y, z] of [[-0.3, 0.52, 0], [-0.06, 0.485, 0], [0.0, 0.1, 0.08], [0.2, 0.3, 0.06], [0.4, 0.6, 0], [0.22, 0.78, 0.06], [-0.02, 0.78, 0.06], [0.3, 0.95, 0]])
    K.add("tubing", cyl(0.011, 0.016, 12), "white", tb, "fit").position.set(x, y, z);
  // ── drain: concentrate line with flow restrictor and drain saddle clamp ──
  const dr = K.group("drain"); K.add("drain", tube([[MX + ML / 2 + 0.02, MY - 0.03, 0], [0.38, 0.5, -0.1], [-0.4, 0.75, -0.15], [-0.45, 0.85, -0.16]], 0.007, 40), "red", dr, "d");
  K.mat("drain", "red", "d").color.set(0xd88a2a); K.add("drain", cyl(0.02, 0.04, 16).rotateZ(Math.PI / 2), "dark", dr).position.set(-0.46, 0.86, -0.16);
  K.add("drain", cyl(0.011, 0.05, 12).rotateZ(Math.PI / 2), "white", dr).position.set(0.36, 0.52, -0.08); // flow restrictor
  K.add("drain", rbox(0.05, 0.05, 0.03, 0.008), "dark", dr).position.set(-0.46, 0.86, -0.16);
  for (const s of [-1, 1]) screw72("drain", dr, [-0.46, 0.86 + s * 0.02, -0.142], "z", 0.003);
  // flows
  const st = { pre: 0, pump: 0, ro: 0, tank: 0 };
  K.flow({ pts: [[-0.55, 0.9, -0.15], [-0.5, 0.6, 0], ...tap, [-0.3, 0.3, 0], [-0.3, 0.48, 0.04], [-0.18, 0.3, 0.04], [-0.18, 0.48, 0.04], [-0.06, 0.3, 0.04], [-0.06, 0.48, 0.04]], c0: 0x8a9aa8, c1: 0x6ac8ff, n: 16, speed: 0.12, size: 0.018, active: () => st.pre + st.pump * 0.5 + st.ro * 0.5 });
  K.flow({ pts: [[-0.06, 0.48, 0.02], [0.0, 0.3, 0.1], [0.0, 0.1, 0.1], [0.18, 0.1, 0.1], [0.2, 0.3, 0.08], [-0.13, 0.6, 0.02], [MX - ML / 2 - 0.02, MY, 0.02]], c0: 0x6ac8ff, c1: 0x3a7aff, n: 12, speed: 0.22, size: 0.018, active: () => st.pump + st.ro * 0.7 });
  for (const z of [-0.025, 0.025]) K.flow({ pts: [[MX - ML / 2, MY + 0.035, z], [MX + ML / 2, MY + 0.035, z]], c0: 0x6ac8ff, c1: 0xd88a2a, n: 6, speed: 0.12, size: 0.014, active: () => st.ro });
  for (let i = 0; i < 4; i++) K.flow({ pts: [[MX - 0.15 + i * 0.1, MY + 0.04, 0.03], [MX - 0.15 + i * 0.1, MY + 0.005, 0.01]], c0: 0x3a7aff, n: 2, speed: 0.05, size: 0.012, active: () => st.ro });
  K.flow({ pts: [[MX + ML / 2 + 0.02, MY - 0.03, 0], [0.38, 0.5, -0.1], [-0.4, 0.75, -0.15], [-0.45, 0.85, -0.16]], c0: 0xffa040, n: 10, speed: 0.2, size: 0.016, active: () => st.ro + st.tank * 0.4 });
  K.flow({ pts: [[MX + ML / 2 + 0.02, MY, 0], [0.4, 0.6, 0], [TX, 0.43, 0], [TX, 0.32, 0]], c0: 0x2a8aff, n: 6, speed: 0.15, size: 0.016, active: () => st.ro + st.tank * 0.5 });
  K.flow({ pts: [[TX, 0.4, 0.02], [0.4, 0.6, 0.02], [0.32, 0.72, 0.08], [0.22, 0.78, 0.08], [-0.02, 0.78, 0.08], [-0.05, 0.85, 0.05], [0.3, 0.95, 0.02], [0.3, 1.2, 0], [0.3, 1.26, 0.06], [0.3, 1.16, 0.14]], c0: 0x3aa8ff, c1: 0x9fe0ff, n: 14, speed: 0.25, size: 0.017, active: () => st.tank });
  const hud = makeRoHud();
  const lb = [
    mkLabel71(K.root, "1 · PP SEDIMENT", "#94a3b8", -0.2, 1.42, 0.05, 0.28),
    mkLabel71(K.root, "2 · CARBON FILTER", "#60a5fa", -0.2, 1.42, 0.05, 0.30),
    mkLabel71(K.root, "3 · 5 BAR PUMP", "#3b82f6", 0.0, 1.42, 0.05, 0.28),
    mkLabel71(K.root, "4 · 0.0001 μm RO", "#38bdf8", 0.05, 1.42, 0.05, 0.30),
    mkLabel71(K.root, "5 · PURE H₂O", "#3ae07a", 0.1, 1.42, 0.05, 0.26),
    mkLabel71(K.root, "6 · BRINE & TANK", "#fb923c", 0.1, 1.42, 0.05, 0.30),
  ];
  const CAMS = [
    [[-0.20, 0.30, 0.0], 1.15, [0.45, 0.35, 1.55]],
    [[-0.08, 0.30, 0.0], 1.15, [0.40, 0.35, 1.55]],
    [[0.04, 0.22, 0.04], 1.10, [0.65, 0.35, 1.45]],
    [[MX, MY, 0.0], 1.05, [0.35, 0.40, 1.50]],
    [[0.10, 0.52, 0.0], 1.18, [0.45, 0.40, 1.55]],
    [[0.14, 0.42, 0.0], 1.25, [0.55, 0.40, 1.55]],
  ];
  return { K, closeup: "membrane", closeDir: [0.4, 0.6, 2.4], steps: RO_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { prefilters: [-0.25, 0, 0.1], pump: [0, -0.15, 0.2], membrane: [0, 0.2, 0.2], tank: [0.3, -0.05, 0], postfilter: [0, 0.3, 0.15], faucet: [0, 0.35, 0], tubing: [0, 0, -0.1], drain: [-0.1, 0.1, -0.25] },
    animate(t) {
      const p = ((t % RO_T) + RO_T) % RO_T, ph = stepIdx(RO_STEPS, p);
      const S = roState(p);
      st.pre = ph <= 1 ? 1 : 0.4;
      st.pump = ph >= 2 ? 1 : 0;
      st.ro = ph >= 3 ? 1 : 0;
      st.tank = ph >= 4 ? 1 : 0;
      pR.rotation.x = ph >= 2 ? t * 26 : 0;
      const fill = ph < 4 ? 0.38 : ph === 4 ? lerp(0.38, 0.95, S01((p - 24) / 5.5)) : lerp(0.95, 0.55, S01((p - 30) / 5));
      tw.scale.set(1, fill * 1.6, 1); bl.scale.set(1, lerp(1.4, 0.3, fill), 1);
      fadeLb8(lb, ph); fitLabels71(lb, ph); hud.draw(p);
    } };
}
