import * as THREE from "three";
import { Kit, extrude, helix, spiral, lathe, cyl, box, bar, tube, rbox, sm, lerp, clamp, TAU } from "./mechanisms.js";
import { stepIdx, DC_T, DC_STEPS, doorAngle, makeDoorCloserHud, TM_T, TM_STEPS, tapeState, makeTapeHud, UM_T, UM_STEPS, umbrellaState, makeUmbrellaHud, ZP_T, ZP_STEPS, zipperState, makeZipperHud, NC_T, NC_STEPS, clipperState, makeNailClipperHud } from "./medviz.js";
function mkLabel4(parent, text, color, x, y, z, w = 0.32) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 96; const g = c.getContext("2d");
  g.fillStyle = "rgba(10,16,28,0.82)"; g.strokeStyle = color; g.lineWidth = 6; g.beginPath(); g.roundRect(4, 4, 248, 88, 22); g.fill(); g.stroke();
  g.fillStyle = color; let fs = 42; g.font = "bold 42px system-ui, sans-serif"; while (g.measureText(text).width > 226 && fs > 18) { fs -= 2; g.font = "bold " + fs + "px system-ui, sans-serif"; } g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 128, 50);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, depthTest: false })); s.scale.set(w, w * 0.375, 1); s.position.set(x, y, z); s.renderOrder = 31; s.raycast = () => {}; parent.add(s); return s;
}
const fadeLb4 = (arr, ph) => arr.forEach((l, i) => { if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18; else l.material.opacity = 0; });

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const toX = (g) => { g.rotateZ(-Math.PI / 2); return g; };
const toZ = (g) => { g.rotateX(Math.PI / 2); return g; };
function own(K, id, mesh, parent) { mesh.userData.part = id; if (!K.parts[id]) K.group(id); (parent || K.parts[id].group || K.group(id)).add(mesh); K.parts[id].meshes.push(mesh); return mesh; }
function setBar(m, a, b) { m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.y = Math.max(1e-4, a.distanceTo(b)); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); }
function ringGeo(rOut, rIn, h, seg = 48) { return lathe([[rIn, -h / 2], [rOut, -h / 2], [rOut, h / 2], [rIn, h / 2], [rIn, -h / 2]], seg); }
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

// ── v66 auto-sized, viewport-fitted step labels (same behaviour as v65 mkLabel65 / fitLabels65) ──
const LABEL_CAM66 = { cam: null };
function mkLabel66(parent, text, color, x, y, z, w = 0.24) {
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
  s.onBeforeRender = (renderer, scene, cam) => { LABEL_CAM66.cam = cam; };
  parent.add(s); return s;
}
const _lv66 = new THREE.Vector3(), _lr66 = new THREE.Vector3(), _lu66 = new THREE.Vector3();
function fitLabels66(arr, ph) {
  const cam = LABEL_CAM66.cam;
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
  _lr66.set(e[0], e[1], e[2]).normalize(); _lu66.set(e[4], e[5], e[6]).normalize();
  const tanH = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2);
  arr.forEach((l, i) => {
    if (!l.userData.base) l.userData.base = l.position.clone();
    l.position.copy(l.userData.base);
    if (i !== ph) return;
    l.updateWorldMatrix(true, false);
    l.getWorldPosition(_lv66);
    const dist = cam.position.distanceTo(_lv66);
    const wpp = (2 * dist * tanH) / H;
    const aspect = l.userData.aspect || 2.6;
    if (!l.userData.baseScale) l.userData.baseScale = l.scale.clone();
    l.scale.copy(l.userData.baseScale);
    let sw = l.scale.x;
    if (mob) { const want = Math.min(230, (x1 - x0) * 0.62) * wpp; if (sw < want) { const k = want / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; } }
    const maxW = (x1 - x0 - 6) * wpp; if (sw > maxW) { const k = maxW / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; }
    const hw = sw / 2, hh = sw / aspect / 2;
    const p = _lv66.clone().project(cam);
    const sx = (p.x + 1) / 2 * W, sy = (1 - p.y) / 2 * H;
    let dx = 0, dy = 0;
    if (sx - hw / wpp < x0) dx = x0 - (sx - hw / wpp);
    if (sx + hw / wpp > x1) dx = x1 - (sx + hw / wpp);
    if (sy - hh / wpp < y0) dy = (sy - hh / wpp) - y0;
    if (sy + hh / wpp > y1) dy = (sy + hh / wpp) - y1;
    if (dx || dy) {
      const wp = l.parent;
      const a = _lr66.clone().multiplyScalar(dx * wpp).addScaledVector(_lu66, dy * wpp);
      if (wp) { wp.updateWorldMatrix(true, false); const q = wp.getWorldQuaternion(new THREE.Quaternion()).invert(); a.applyQuaternion(q); const sc = wp.getWorldScale(new THREE.Vector3()); a.divide(sc); }
      l.position.add(a);
    }
  });
}
const V66 = (p) => new THREE.Vector3(...p);
function rod67(K, id, a, b, r, mat, parent, seg = 16, r2 = r) {
  const A = V66(a), B = V66(b), d = new THREE.Vector3().subVectors(B, A);
  const m = K.add(id, cyl(r, d.length(), seg, r2), mat, parent);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  m.position.copy(A).add(B).multiplyScalar(0.5);
  return m;
}
function latheArc66(pts, seg, phiStart, phiLen) {
  const p = pts.map(([r, y]) => new THREE.Vector2(r, y));
  const g = new THREE.LatheGeometry(p, seg, phiStart, phiLen); g.computeVertexNormals(); return g;
}
function shellProfile66(outer, t) {
  const inner = outer.map(([r, y]) => [Math.max(0.0005, r - t), y]).reverse();
  return [...outer, ...inner];
}
function screw67(K, id, parent, mat, pos, r = 0.012, h = 0.006, axis = "y") {
  const g = new THREE.Group(); g.position.set(...pos); parent.add(g);
  if (axis === "z") g.rotation.x = Math.PI / 2; else if (axis === "x") g.rotation.z = -Math.PI / 2; else if (axis === "-z") g.rotation.x = -Math.PI / 2; else if (axis === "-x") g.rotation.z = Math.PI / 2;
  K.add(id, lathe([[0, 0], [r * 0.92, 0], [r, h * 0.35], [r, h * 0.8], [r * 0.85, h], [0, h]], 28), mat, g);
  const sl = K.add(id, box(r * 1.9, h * 0.45, r * 0.28), "dark", g); sl.position.y = h * 0.85;
  return g;
}
function hexNut67(K, id, parent, mat, pos, r = 0.014, h = 0.01) {
  const m = K.add(id, new THREE.CylinderGeometry(r, r, h, 6), mat, parent); m.position.set(...pos); return m;
}
// braided stainless hose: steel tube + diagonal braid strands
function braid67(K, id, pts, r, parent, n = 14) {
  const curve = new THREE.CatmullRomCurve3(pts.map(V66));
  K.add(id, new THREE.TubeGeometry(curve, 64, r, 12, false), "steel", parent);
  const frames = curve.computeFrenetFrames(64, false);
  for (const dir of [1, -1]) for (let s = 0; s < n; s++) {
    const bp = [];
    for (let i = 0; i <= 64; i++) {
      const u = i / 64, C = curve.getPointAt(u), a = dir * u * TAU * 5 + (s / n) * TAU;
      bp.push(C.clone().addScaledVector(frames.normals[i], Math.cos(a) * r * 1.04).addScaledVector(frames.binormals[i], Math.sin(a) * r * 1.04).toArray());
    }
    K.add(id, tube(bp, r * 0.11, 96), "wire", parent);
  }
}

// =============== Hydraulic door closer ===============
export function buildDoorCloser() {
  const K = new Kit(); const R = 0.05, X0 = -0.26, X1 = 0.26, PR = 0.026; const BH_TOP = 0.072;
  const hg = K.group("housing", K.root, true);
  const alu = (m, hex = 0xb8bec6, rough = 0.38) => { m.material = m.material.clone(); m.material.color.set(hex); m.material.opacity = 1; m.material.transparent = false; m.material.depthWrite = true; m.material.roughness = rough; m.material.metalness = 0.75; m.material.side = THREE.DoubleSide; m.material.userData.housing = false; m.renderOrder = 0; return m; };
  // extruded aluminium closer body: rectangular extrusion with longitudinal ribs, bored cylinder inside; front (+z) wall removed as the cutaway
  const BW = 0.15, BH = 0.13, BX0 = X0 - 0.02, BX1 = X1 + 0.02;
  alu(K.add("housing", box(BX1 - BX0, BH, 0.012), "steel", hg)).position.set(0, 0, -BW / 2 + 0.006);
  for (const sy of [-1, 1]) alu(K.add("housing", box(BX1 - BX0, 0.012, BW), "steel", hg)).position.set(0, sy * (BH / 2 - 0.006), 0);
  // front cut lips (top & bottom strips of the removed wall) showing wall thickness
  for (const sy of [-1, 1]) alu(K.add("housing", box(BX1 - BX0, 0.022, 0.012), "steel", hg), 0xc4cad1).position.set(0, sy * (BH / 2 - 0.011), BW / 2 - 0.006);
  // extrusion ribs on the top face
  for (const z of [-0.045, -0.015, 0.015, 0.045]) alu(K.add("housing", box(BX1 - BX0 - 0.03, 0.003, 0.006), "steel", hg), 0xa9b0b8).position.set(0, BH / 2 + 0.001, z);
  // cast end caps with sealing O-rings and cap screws
  for (const x of [BX0 - 0.008, BX1 + 0.008]) {
    alu(K.add("housing", rbox(0.016, BH + 0.006, BW + 0.006, 0.006), "steel", hg), 0xaeb5bd).position.set(x, 0, 0);
    for (const [yy, zz] of [[0.045, -0.055], [-0.045, -0.055], [0.045, 0.055], [-0.045, 0.055]]) { const sc = K.add("housing", toX(cyl(0.005, 0.006, 6)), "steel", hg); sc.position.set(x + (x < 0 ? -0.01 : 0.01), yy, zz); }
  }
  // mounting feet / back plate with slotted holes and wood screws into the door top rail
  alu(K.add("housing", rbox(BX1 - BX0 + 0.08, 0.012, 0.03, 0.004), "steel", hg), 0xaeb5bd).position.set(0, -BH / 2 - 0.006, -BW / 2 - 0.012);
  for (const x of [BX0 - 0.03, BX1 + 0.03]) { const sc = K.add("housing", cyl(0.006, 0.014, 16), "steel", hg); sc.position.set(x, -BH / 2 - 0.006, -BW / 2 - 0.012); screw67(K, "housing", hg, "steel", [x, -BH / 2 - 0.0, -BW / 2 - 0.012], 0.007, 0.003); }
  for (const x of [X0 - 0.02, X1 + 0.02]) for (const sy of [-1, 1]) { const ear = alu(K.add("housing", rbox(0.04, 0.012, 0.03, 0.005), "steel", hg), 0xaeb5bd); ear.position.set(x, sy * 0.0 - BH / 2 - 0.006, -0.06); }
  // drilled oil bypass passage along the top wall (sweep / latch circuits)
  const tp = alu(K.add("housing", tube([[X0 + 0.01, BH / 2 - 0.018, -0.03], [-0.1, BH / 2 - 0.018, -0.03], [0.15, BH / 2 - 0.018, -0.03], [X1 - 0.01, BH / 2 - 0.018, -0.03]], 0.0035, 40), "steel", hg), 0x6b4a1a, 0.5);
  // oil
  const og = K.group("oil"); const om = K.mat("oil", "clearPlastic"); om.color.set(0xf0a830); om.opacity = 0.28;
  own(K, "oil", new THREE.Mesh(toX(cyl(R - 0.002, X1 - X0, 48)), om), og);
  // piston with rack
  const pg = K.group("piston"); const pis = new THREE.Group(); pg.add(pis);
  K.add("piston", toX(lathe([[R - 0.003, -0.07], [R - 0.003, 0.07], [R - 0.016, 0.07], [R - 0.016, -0.07]], 48)), "steel", pis);
  for (let i = 0; i < 9; i++) { const ts = new THREE.Shape(); ts.moveTo(-0.0055, 0); ts.lineTo(0.0055, 0); ts.lineTo(0.0032, 0.011); ts.lineTo(-0.0032, 0.011); ts.closePath(); const tth = K.add("piston", extrude(ts, 0.05, 0.0004), "steel", pis); tth.position.set(-0.056 + i * 0.014, 0, -PR - 0.012); }
  // piston heads: machined faces with seal grooves
  for (const x of [-0.07, 0.07]) { const hd = K.add("piston", toX(cyl(R - 0.003, 0.012, 48)), "steel", pis); hd.position.x = x; }
  K.add("piston", box(0.13, 0.05, 0.006), "steel", pis).position.set(0, 0, -PR - 0.014);
  for (const x of [-0.06, 0.06]) K.add("piston", new THREE.TorusGeometry(R - 0.003, 0.0028, 8, 48).rotateY(Math.PI / 2), "black", pis).position.x = x;
  // pinion + shaft
  const ng = K.group("pinion"); const pin = new THREE.Group(); ng.add(pin);
  const gs = new THREE.Shape(); const Z = 12; { let first = true; for (let i = 0; i < Z; i++) { const a0 = (i / Z) * TAU, st = TAU / Z; const pts = [[0.0, PR - 0.006], [0.2, PR - 0.006], [0.32, PR + 0.003], [0.5, PR + 0.0035], [0.68, PR + 0.003], [0.8, PR - 0.006]]; for (const [u, r] of pts) { const a = a0 + u * st; const p = [Math.cos(a) * r, Math.sin(a) * r]; if (first) { gs.moveTo(...p); first = false; } else gs.lineTo(...p); } } gs.closePath(); }
  const gm = K.add("pinion", extrude(gs, 0.05, 0.001, 4), "brass", pin); gm.rotation.x = Math.PI / 2;
  K.add("pinion", cyl(0.009, 0.2, 24), "steel", pin).position.y = 0.06;
  // pinion shaft bushings / seals through the top wall
  K.add("pinion", ringGeo(0.016, 0.0095, 0.014, 32), "brass", ng).position.y = BH_TOP;
  K.add("pinion", new THREE.TorusGeometry(0.012, 0.002, 8, 32).rotateX(Math.PI / 2), "black", ng).position.y = 0.066;
  const sq = K.add("pinion", box(0.018, 0.02, 0.018), "steel", pin); sq.position.y = 0.16;
  // arm (top arm + forearm + shoe)
  const ag = K.group("arm"); const top = new THREE.Group(); top.position.y = 0.16; ag.add(top);
  const armS = new THREE.Shape(); armS.moveTo(0, -0.016); armS.lineTo(0.2, -0.01); armS.quadraticCurveTo(0.215, 0, 0.2, 0.01); armS.lineTo(0, 0.016); armS.quadraticCurveTo(-0.02, 0, 0, -0.016);
  const am = K.add("arm", extrude(armS, 0.01, 0.002, 12), "dark", top); am.rotation.x = Math.PI / 2;
  const fore = K.add("arm", toZ(cyl(0.006, 1, 16)).rotateX(-Math.PI / 2), "dark", ag);
  const foreThr = K.add("arm", toZ(cyl(0.0072, 1, 16)).rotateX(-Math.PI / 2), "steel", ag); foreThr.name = "foreThr";
  const lockNut = K.add("arm", toZ(new THREE.CylinderGeometry(0.009, 0.009, 0.012, 6)).rotateX(-Math.PI / 2), "steel", ag); lockNut.name = "lockNut";
  const shoe = K.add("arm", rbox(0.06, 0.03, 0.03, 0.006), "dark", ag);
  for (const sx of [-0.02, 0.02]) screw67(K, "arm", shoe, "steel", [sx, 0.016, 0], 0.004, 0.003);
  const shoePin = K.add("arm", cyl(0.004, 0.036, 12), "steel", shoe);
  const elbow = K.add("arm", cyl(0.01, 0.014, 20), "steel", ag);
  // spring
  const sg = K.group("spring"); const spr = K.add("spring", toX(helix(R - 0.016, 1, 12, 0.0075)), "blued", sg);
  const sprSeat = K.add("spring", toX(ringGeo(R - 0.004, R - 0.026, 0.008, 40)), "steel", sg); sprSeat.position.x = X1 - 0.006;
  // valves: check ball in piston, needle screws on end cap
  const vg = K.group("valves");
  const ball = K.add("valves", new THREE.SphereGeometry(0.008, 20, 14), "steel", pis); ball.position.set(-0.071, 0.02, 0.02);
  // dual brass needle-valve adjusting screws (sweep & latch) entering from the left end cap, with O-rings and slotted heads
  for (const [yy, n] of [[0.03, 0], [-0.03, 1]]) {
    const sc = K.add("valves", toX(cyl(0.005, 0.05, 16)), "brass", vg); sc.position.set(X0 - 0.03, yy, -0.03);
    for (let k = 0; k < 6; k++) { const th = K.add("valves", toX(new THREE.TorusGeometry(0.0055, 0.0008, 6, 16)), "brass", vg); th.rotation.y = Math.PI / 2; th.position.set(X0 - 0.045 + k * 0.004, yy, -0.03); }
    const tip = K.add("valves", toX(cyl(0.0005, 0.02, 12, 0.005)), "brass", vg); tip.position.set(X0 + 0.003, yy, -0.03);
    const oring = K.add("valves", toX(new THREE.TorusGeometry(0.006, 0.0012, 6, 16)), "black", vg); oring.rotation.y = Math.PI / 2; oring.position.set(X0 - 0.022, yy, -0.03);
    const hd = K.add("valves", toX(cyl(0.009, 0.007, 20)), "brass", vg); hd.position.set(X0 - 0.058, yy, -0.03);
    const slot = K.add("valves", box(0.002, 0.016, 0.0025), "dark", vg); slot.position.set(X0 - 0.062, yy, -0.03);
    // drilled passage from the needle seat up to the bypass channel
    const pas = K.add("valves", cyl(0.0025, 0.03, 10), "dark", vg); pas.position.set(X0 + 0.012, yy + 0.018 * (yy > 0 ? 1 : -1) * 0 + 0.0, -0.03);
  }
  // check ball seat in the piston
  const seat = K.add("valves", toX(ringGeo(0.011, 0.006, 0.004, 20)), "brass", pis); seat.position.set(-0.066, 0.02, 0.02);
  // door slab + frame (reference)
  const dg = K.group("door"); const dm = K.add("door", box(0.9, 0.5, 0.03), "clearPlastic", dg); dm.material.color.set(0x8a6a4a); dm.material.opacity = 0.35; dm.position.set(0.05, -0.12, -0.09);
  K.add("door", box(1.0, 0.05, 0.06), "dark", dg).position.set(0.05, 0.25, 0.25);
  // door top rail edge trim + frame stop moulding
  const trim = K.add("door", box(0.9, 0.012, 0.034), "dark", dg); trim.position.set(0.05, 0.135, -0.09);
  K.add("door", box(1.0, 0.012, 0.012), "dark", dg).position.set(0.05, 0.222, 0.222);
  const st = { open: 0, close: 0, closeSlow: 0 };
  K.flow({ pts: [[0.12, 0, 0.015], [0.0, 0.02, 0.02], [-0.071, 0.02, 0.02], [-0.16, 0.0, 0.0]], c0: 0xffb030, n: 10, speed: 0.15, size: 0.016, active: () => st.open });
  K.flow({ pts: [[X0 + 0.02, 0.0, 0.0], [X0 + 0.01, R - 0.01, 0.03], [-0.1, R + 0.004, 0.044], [0.15, R + 0.004, 0.044], [X1 - 0.01, R - 0.002, 0.04], [X1 - 0.03, 0, 0]], c0: 0xffb030, c1: 0xff7a1a, n: 18, speed: 0.08, size: 0.014, active: () => st.close });
  K.flow({ pts: [[X1 - 0.02, -0.07, 0.0], [0.08, -0.07, 0.0]], c0: 0xff5a3a, n: 5, speed: 0.12, size: 0.026, active: () => st.close });
  K.flow({ pts: [[0.36, 0.16, 0.36], [0.36, 0.16, 0.12]], c0: 0x4dff9a, n: 5, speed: 0.15, size: 0.026, active: () => st.open });
  const H = V(-0.38, 0.16, 0.18);
  const hud = makeDoorCloserHud();
  const lb = [
    mkLabel66(K.root, "① Open → load spring", "#3ae07a", 0.0, 0.34, 0.12, 0.34),
    mkLabel66(K.root, "② Oil passes check valve", "#f59e0b", 0.0, 0.34, 0.12, 0.35),
    mkLabel66(K.root, "③ Spring pushes back", "#ef4444", 0.0, 0.34, 0.12, 0.34),
    mkLabel66(K.root, "④ Needle valve throttles", "#f59e0b", 0.0, 0.34, 0.12, 0.35),
    mkLabel66(K.root, "⑤ Smooth sweep 90°→15°", "#fb923c", 0.0, 0.34, 0.12, 0.36),
    mkLabel66(K.root, "⑥ Gentle latch 15°→0°", "#a855f7", 0.0, 0.34, 0.12, 0.35),
  ];
  const CAMS = [
    [[0.04, 0.08, 0], 0.86, [0.4, 0.65, 1.7]],
    [[-0.04, 0.02, 0], 0.68, [0.2, 0.45, 1.8]],
    [[0.12, 0.0, 0], 0.72, [0.6, 0.45, 1.7]],
    [[-0.18, 0.02, 0], 0.60, [-0.4, 0.45, 1.7]],
    [[0.0, 0.06, 0], 0.86, [0.3, 0.6, 1.8]],
    [[-0.10, 0.04, 0], 0.72, [-0.2, 0.5, 1.8]],
  ];
  return { K, closeup: "piston", steps: DC_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { housing: [0, 0, -0.35], oil: [0, -0.25, 0.1], piston: [0, -0.15, 0.25], pinion: [0, 0.2, 0.1], arm: [0, 0.35, 0.1], spring: [0.2, -0.2, 0.2], valves: [-0.2, 0.1, 0.2], door: [0, -0.1, -0.5] },
    animate(t) {
      const p = ((t % DC_T) + DC_T) % DC_T, ph = stepIdx(DC_STEPS, p);
      const a = doorAngle(p);
      st.open = p >= 0.4 && p < 11.5 ? 1 : 0;
      st.close = p >= 12.2 && p < 35.2 ? 1 : 0;
      pin.rotation.y = -a; top.rotation.y = -a + 0.25;
      const px = a * PR; pis.position.x = px;
      const sL = X1 - (px + 0.07); spr.position.x = px + 0.07; spr.scale.set(Math.max(0.05, sL), 1, 1);
      ball.position.x = st.open ? -0.082 : -0.071;
      top.updateMatrixWorld(true); ag.updateMatrixWorld(true);
      const T = top.localToWorld(V(0.205, 0, 0)); ag.worldToLocal(T);
      const b = a * 0.62; const S = V(H.x + Math.cos(b - 0.05) * 0.62, 0.16, H.z + Math.sin(-b + 0.05) * 0.62 * -1);
      shoe.position.copy(S); shoe.rotation.y = -b;
      elbow.position.copy(T); setBar(fore, T, S); fore.scale.x = fore.scale.z = 1;
      { const ft = ag.getObjectByName("foreThr"), ln = ag.getObjectByName("lockNut"); const M1 = T.clone().lerp(S, 0.55), M2 = T.clone().lerp(S, 0.95); setBar(ft, M1, M2); ft.scale.x = ft.scale.z = 1; const L1 = T.clone().lerp(S, 0.5), L2 = T.clone().lerp(S, 0.55); setBar(ln, L1, L2); ln.scale.x = ln.scale.z = 1; }
      fadeLb4(lb, ph); fitLabels66(lb, ph);
      hud.draw(p);
    } };
}

// =============== Retractable tape measure (v68 realistic) ===============
export function buildTapeMeasure() {
  const K = new Kit();
  const solid = (m, hex, rough = 0.45, metal = 0.05) => { m.material = m.material.clone(); m.material.color.set(hex); m.material.opacity = 1; m.material.transparent = false; m.material.depthWrite = true; m.material.roughness = rough; m.material.metalness = metal; m.material.side = THREE.DoubleSide; m.material.userData.housing = false; m.renderOrder = 0; return m; };
  const caseShape = (k = 1, dx = 0, dy = 0) => { const s = new THREE.Shape(); const X = (x) => x * k + dx, Y = (y) => y * k + dy;
    s.moveTo(X(-0.11), Y(-0.12)); s.lineTo(X(0.13), Y(-0.12)); s.quadraticCurveTo(X(0.14), Y(-0.12), X(0.14), Y(-0.1)); s.lineTo(X(0.14), Y(0.03)); s.quadraticCurveTo(X(0.14), Y(0.13), X(0.03), Y(0.13)); s.lineTo(X(-0.02), Y(0.13)); s.quadraticCurveTo(X(-0.13), Y(0.13), X(-0.13), Y(0.02)); s.lineTo(X(-0.13), Y(-0.1)); s.quadraticCurveTo(X(-0.13), Y(-0.12), X(-0.11), Y(-0.12)); return s; };
  const cg = K.group("case", K.root, true);
  // back half of the high-impact ABS shell (front half removed as the cutaway), with moulded stiffening ribs
  solid(K.add("case", extrude(caseShape(), 0.05, 0.004, 24), "steel", cg), 0xf2b705, 0.42).position.z = -0.027;
  solid(K.add("case", extrude(caseShape(0.9, 0.004, 0.004), 0.004, 0.001, 24), "steel", cg), 0xd9a404, 0.5).position.z = -0.004;
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.3; const rb = solid(K.add("case", box(0.05, 0.004, 0.004), "steel", cg), 0xd9a404, 0.5); rb.position.set(Math.cos(a) * 0.07, Math.sin(a) * 0.07 + 0.004, -0.003); rb.rotation.z = a; }
  // perimeter side wall with real wall thickness (ring between outer and inner outline)
  const wallS = caseShape(); { const h = caseShape(0.93, 0.003, 0.003); const hp = new THREE.Path(h.getPoints(48).reverse()); wallS.holes.push(hp); }
  solid(K.add("case", extrude(wallS, 0.1, 0.002, 24), "steel", cg), 0xf2b705, 0.42);
  // front cut lip: thin rim of the removed front shell showing the wall thickness around the opening
  const lipS = caseShape(); { const h = caseShape(0.86, 0.006, 0.006); lipS.holes.push(new THREE.Path(h.getPoints(48).reverse())); }
  solid(K.add("case", extrude(lipS, 0.006, 0.001, 24), "steel", cg), 0xffc61a, 0.4).position.z = 0.049;
  // rubber over-mould: black TPE bumper band around the perimeter + corner bumpers
  const rubS = caseShape(1.035, 0.002, 0.002); rubS.holes.push(new THREE.Path(caseShape(1.0).getPoints(48).reverse()));
  solid(K.add("case", extrude(rubS, 0.07, 0.003, 24), "black", cg), 0x23262b, 0.85).position.z = -0.012;
  for (const [x, y] of [[-0.125, -0.112], [0.132, -0.112], [-0.125, 0.1]]) solid(K.add("case", new THREE.SphereGeometry(0.02, 16, 12), "black", cg), 0x23262b, 0.85).position.set(x, y, -0.012);
  // tape mouth: stainless wear plate + black guide rollers at the exit slot
  solid(K.add("case", box(0.012, 0.05, 0.07), "steel", cg), 0xc9ced6, 0.3, 0.9).position.set(0.141, -0.093, 0);
  for (const z of [-0.03, 0.03]) { const rl = K.add("case", toZ(cyl(0.006, 0.012, 16)), "dark", cg); rl.position.set(0.128, -0.07, z); }
  // recessed case screws (boss + cross-head) on the back shell, visible from the cutaway side
  for (const [x, y] of [[-0.1, -0.09], [-0.1, 0.085], [0.105, 0.085]]) {
    solid(K.add("case", toZ(cyl(0.011, 0.008, 20)), "steel", cg), 0xd9a404, 0.5).position.set(x, y, -0.004);
    screw67(K, "case", cg, "steel", [x, y, -0.001], 0.006, 0.003, "z");
  }
  // wrist-strap loop moulded at the lower rear corner, with a nylon strap loop
  solid(K.add("case", box(0.03, 0.012, 0.03), "steel", cg), 0xf2b705, 0.42).position.set(-0.135, -0.1, -0.03);
  const strap = solid(K.add("case", new THREE.TorusGeometry(0.022, 0.0035, 8, 32), "black", cg), 0x2b2e34, 0.9); strap.position.set(-0.158, -0.118, -0.03); strap.rotation.y = 0.3;
  // belt clip: spring-steel clip riveted to the back shell
  const clg = K.group("clip"); const clp = new THREE.Shape(); clp.moveTo(-0.02, 0.1); clp.lineTo(0.02, 0.1); clp.lineTo(0.02, -0.07); clp.quadraticCurveTo(0.024, -0.088, 0.012, -0.092); clp.lineTo(-0.012, -0.092); clp.quadraticCurveTo(-0.024, -0.088, -0.02, -0.07); clp.closePath();
  const cm = K.add("clip", extrude(clp, 0.003, 0.001, 12), "steel", clg); cm.position.set(-0.02, 0.0, -0.066);
  const cl2 = K.add("clip", box(0.04, 0.03, 0.003), "steel", clg); cl2.position.set(-0.02, 0.085, -0.058);
  for (const x of [-0.031, -0.009]) { const rv = K.add("clip", toZ(cyl(0.0045, 0.004, 16)), "steel", clg); rv.position.set(x, 0.088, -0.054); }
  // centre arbor post: fixed steel post with the spring-anchor slot, screwed to the back shell
  const arg = K.group("arbor");
  K.add("arbor", toZ(lathe([[0, -0.052], [0.016, -0.052], [0.016, -0.046], [0.012, -0.044], [0.012, 0.04], [0.009, 0.044], [0, 0.044]], 32)), "steel", arg);
  K.add("arbor", box(0.004, 0.02, 0.03), "dark", arg).position.set(0.011, 0, -0.012);
  screw67(K, "arbor", arg, "steel", [0, 0, 0.044], 0.007, 0.004, "z");
  // flat spiral clock-spring: tightly wound blued spring-steel strip, inner end hooked into the arbor slot
  const spg = K.group("spring"); const sp = new THREE.Group(); spg.add(sp);
  const spm = K.add("spring", spiral(0.014, 0.05, 7, 0.0018, 700), "blued", sp); spm.scale.z = 6;
  const sp2 = K.add("spring", spiral(0.0165, 0.0525, 7, 0.0009, 700), "steel", sp); sp2.scale.z = 5.4;
  const hookIn = K.add("spring", box(0.006, 0.004, 0.02), "blued", sp); hookIn.position.set(0.013, 0.002, 0);
  // drum + wound tape: moulded plastic reel with flanged cheeks, hub and drive dogs
  const dg = K.group("drum"); const drum = new THREE.Group(); dg.add(drum);
  for (const z of [-0.034, 0.034]) {
    const d = K.add("drum", toZ(lathe([[0.05, -0.0015], [0.094, -0.0015], [0.096, 0], [0.094, 0.0015], [0.05, 0.0015]], 64)), "clearPlastic", drum); d.position.z = z; d.material.opacity = 0.35;
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; const spk = K.add("drum", box(0.04, 0.004, 0.002), "dark", drum); spk.position.set(Math.cos(a) * 0.072, Math.sin(a) * 0.072, z + (z > 0 ? 0.002 : -0.002)); spk.rotation.z = a; }
  }
  K.add("drum", toZ(cyl(0.055, 0.066, 48, 0.055, true)), "dark", drum).material.side = THREE.DoubleSide;
  K.add("drum", toZ(ringGeo(0.058, 0.05, 0.012, 40)), "steel", drum).position.z = 0;
  const yellow = new THREE.MeshPhysicalMaterial({ color: 0xf5c518, metalness: 0.4, roughness: 0.35, clearcoat: 0.6 });
  const wound = own(K, "blade", new THREE.Mesh(spiral(0.058, 0.09, 9, 0.0012, 900), yellow), drum); wound.scale.z = 26;
  // blade (straight part) with mm/cm graduations + true-zero sliding end hook
  const bg = K.group("blade");
  const tex = canvasTex(1024, 64, (x, w, h) => { x.fillStyle = "#f5c518"; x.fillRect(0, 0, w, h); x.fillStyle = "#111"; for (let i = 0; i <= 100; i++) { const X = i * (w / 100), L = i % 10 === 0 ? 30 : i % 5 === 0 ? 20 : 12; x.fillRect(X, 0, 2, L); if (i % 10 === 0) { x.font = "bold 22px sans-serif"; x.fillText(String(i / 10), X + 4, 54); } } x.fillStyle = "#c8102e"; for (let i = 0; i <= 40; i++) { const X = i * (w / 40); x.fillRect(X, h - 10, 2, 10); } });
  tex.wrapS = THREE.RepeatWrapping;
  const bm = new THREE.MeshPhysicalMaterial({ map: tex, metalness: 0.35, roughness: 0.35, clearcoat: 0.6, side: THREE.DoubleSide });
  const bgeo = new THREE.CylinderGeometry(0.12, 0.12, 1, 24, 1, true, -0.28, 0.56); bgeo.rotateZ(-Math.PI / 2); bgeo.rotateX(Math.PI / 2); bgeo.translate(0.5, 0, 0);
  { const uv = bgeo.attributes.uv; for (let i = 0; i < uv.count; i++) { const u = uv.getX(i), v = uv.getY(i); uv.setXY(i, v, u); } }
  const blade = own(K, "blade", new THREE.Mesh(bgeo, bm), bg); blade.position.set(0.0, -0.115 - 0.12, 0);
  const bladeG = new THREE.Group(); bg.add(bladeG); bladeG.add(blade); blade.position.set(0, -0.12 + 0.002, 0);
  const hookG = new THREE.Group(); bg.add(hookG);
  // hook: stamped steel L with two slotted rivet holes, dual rivets, downturned lip with grip teeth
  K.add("blade", box(0.03, 0.0016, 0.05), "steel", hookG).position.set(0.015, 0.0012, 0);
  const lip = K.add("blade", box(0.0018, 0.032, 0.054), "steel", hookG); lip.position.set(0.0305, -0.014, 0);
  for (const z of [-0.018, -0.006, 0.006, 0.018]) K.add("blade", box(0.0022, 0.004, 0.004), "steel", hookG).position.set(0.0305, -0.029, z);
  for (const z of [-0.012, 0.012]) {
    K.add("blade", cyl(0.0032, 0.004, 14), "brass", hookG).position.set(0.01, 0.0028, z);
    K.add("blade", box(0.011, 0.0008, 0.0035), "dark", hookG).position.set(0.014, 0.0022, z);
  }
  // thumb-slide lock: knurled red slider in a moulded track, linkage bar and rubber-padded wedge brake at the mouth
  const lg = K.group("lock"); const btn = new THREE.Group(); lg.add(btn);
  solid(K.add("lock", rbox(0.046, 0.05, 0.036, 0.006), "steel", cg), 0xd9a404, 0.5).position.set(0.1, 0.118, 0);
  K.add("lock", rbox(0.04, 0.025, 0.03, 0.008), "red", btn).position.set(0.1, 0.07, 0.0);
  for (let i = 0; i < 5; i++) K.add("lock", box(0.034, 0.0018, 0.031), "dark", btn).position.set(0.1, 0.061 + i * 0.0045, 0);
  K.add("lock", box(0.006, 0.15, 0.01), "dark", btn).position.set(0.1, -0.01, 0.0);
  K.add("lock", cyl(0.003, 0.014, 12), "steel", btn).position.set(0.1, 0.056, 0);
  const shoeS = new THREE.Shape(); shoeS.moveTo(0, 0); shoeS.lineTo(0.03, 0); shoeS.lineTo(0.022, 0.016); shoeS.lineTo(0, 0.016); shoeS.closePath();
  const shoe = K.add("lock", extrude(shoeS, 0.03, 0.001), "black", btn); shoe.position.set(0.088, -0.09, 0);
  const padR = K.add("lock", box(0.028, 0.003, 0.03), "black", btn); padR.position.set(0.103, -0.0915, 0);
  const st = { pull: 0, wind: 0, lock: 0 };
  K.flow({ pts: [[0.16, -0.1, 0.05], [0.45, -0.1, 0.05]], c0: 0x4dff9a, n: 6, speed: 0.2, size: 0.024, active: () => st.pull });
  K.flow({ pts: [[0.45, -0.1, 0.05], [0.16, -0.1, 0.05]], c0: 0x5fb8ff, n: 6, speed: 0.2, size: 0.024, active: () => st.wind });
  const arc = []; for (let i = 0; i <= 24; i++) { const a = (i / 24) * 4.5; arc.push([Math.cos(a) * 0.075, Math.sin(a) * 0.075, 0.06]); }
  K.flow({ pts: arc, c0: 0xff9a3a, n: 10, speed: 0.12, size: 0.018, active: () => st.pull + st.wind });
  K.flow({ pts: [[0.1, 0.12, 0.03], [0.1, 0.0, 0.03]], c0: 0xff5a3a, n: 4, speed: 0.1, size: 0.022, active: () => st.lock });
  const hud = makeTapeHud();
  const lb = [
    mkLabel66(K.root, "① Pull out → wind spring", "#f5c518", 0.08, 0.27, 0.08, 0.30),
    mkLabel66(K.root, "② U-curve stands straight", "#38bdf8", 0.08, 0.27, 0.08, 0.30),
    mkLabel66(K.root, "③ Thumb lock pinches blade", "#ef4444", 0.08, 0.27, 0.08, 0.30),
    mkLabel66(K.root, "④ Floating hook ±1 mm zero", "#3ae07a", 0.08, 0.27, 0.08, 0.30),
    mkLabel66(K.root, "⑤ Release lock → lift wedge", "#f59e0b", 0.08, 0.27, 0.08, 0.30),
    mkLabel66(K.root, "⑥ Spiral spring reels back", "#38bdf8", 0.08, 0.27, 0.08, 0.30),
  ];
  const CAMS = [
    [[0.08, -0.02, 0], 0.72, [0.2, 0.25, 1.8]],
    [[0.26, -0.08, 0], 0.68, [0.55, 0.35, 1.7]],
    [[0.10, 0.0, 0], 0.54, [0.25, 0.3, 1.8]],
    [[0.46, -0.10, 0], 0.46, [0.4, 0.25, 1.7]],
    [[0.10, 0.0, 0], 0.56, [0.25, 0.3, 1.8]],
    [[0.04, -0.02, 0], 0.70, [0.15, 0.25, 1.8]],
  ];
  return { K, closeup: "spring", steps: TM_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { case: [0, 0, -0.35], clip: [-0.15, 0, -0.3], arbor: [0, 0, 0.35], spring: [0, 0, 0.25], drum: [0, 0, 0.15], blade: [0.15, -0.12, 0.1], lock: [0.05, 0.22, 0.1] },
    animate(t) {
      const p = ((t % TM_T) + TM_T) % TM_T, ph = stepIdx(TM_STEPS, p);
      const S = tapeState(p);
      const L = S.ext, lock = S.lock;
      st.pull = p < 5.6 ? 1 : 0; st.wind = p >= 30.2 && p < 35.4 ? 1 : 0; st.lock = lock > 0.5 ? 1 : 0;
      const ang = -(L - 0.03) / 0.075; drum.rotation.z = ang; sp.rotation.z = ang * 0.35;
      spm.scale.set(1 - (L - 0.03) * 0.25, 1 - (L - 0.03) * 0.25, 6);
      sp2.scale.set(1 - (L - 0.03) * 0.25, 1 - (L - 0.03) * 0.25, 5.4);
      bladeG.position.set(0.0, 0, 0); blade.position.set(0.0, 0.015, 0); blade.scale.x = L + 0.1; blade.position.x = 0.04;
      bm.map.repeat.set((L + 0.1) * 2.5, 1);
      hookG.position.set(0.04 + L + 0.1 + S.hookShift * 0.012, -0.118, 0);
      btn.position.y = -lock * 0.018;
      fadeLb4(lb, ph); fitLabels66(lb, ph); hud.draw(p);
    } };
}

// =============== Automatic folding umbrella (v68 realistic) ===============
export function buildFoldingUmbrella() {
  const K = new Kit(); const N = 8, CY = 0.62, RL = 0.55, S = 0.22, LS = 0.235;
  const solid = (m, hex, rough = 0.45, metal = 0.05) => { m.material = m.material.clone(); m.material.color.set(hex); m.material.opacity = 1; m.material.transparent = false; m.material.depthWrite = true; m.material.roughness = rough; m.material.metalness = metal; m.material.side = THREE.DoubleSide; m.material.userData.housing = false; m.renderOrder = 0; return m; };
  const hexTube = (r, h, open = true) => new THREE.CylinderGeometry(r, r, h, 6, 1, open);
  // telescopic multi-stage shaft: three hexagonal nickel-plated steel tubes with rolled collars, cut away at the front to show the inside
  const sg = K.group("shaft");
  for (const [r, y0, y1] of [[0.012, 0.0, 0.3], [0.01, 0.28, 0.5], [0.008, 0.48, CY]]) {
    const t = K.add("shaft", hexTube(r, y1 - y0), "steel", sg); t.position.y = (y0 + y1) / 2; t.material = t.material.clone(); t.material.side = THREE.DoubleSide;
    const col = K.add("shaft", new THREE.CylinderGeometry(r + 0.0018, r + 0.0018, 0.012, 6), "steel", sg); col.position.y = y1 - 0.006;
  }
  // internal compression opening spring (pushes the runner / extends the stages) — front half visible through the cut tube
  const spr = K.add("shaft", helix(0.0062, 1, 18, 0.0011), "blued", sg); spr.position.y = 0.06;
  // spring-loaded locking catch pins: lower catch near the handle and upper catch below the crown
  const catchLo = K.add("shaft", box(0.004, 0.012, 0.006), "steel", sg); catchLo.position.set(0, 0.045, 0.0125);
  const catchHi = K.add("shaft", box(0.0035, 0.01, 0.005), "steel", sg); catchHi.position.set(0, CY - 0.05, 0.0095);
  for (const [y, z] of [[0.045, 0.011], [CY - 0.05, 0.0085]]) { const lf = K.add("shaft", new THREE.TorusGeometry(0.003, 0.0008, 6, 16), "dark", sg); lf.position.set(0, y, z); lf.rotation.x = Math.PI / 2; }
  // handle: rubberised ergonomic grip with finger grooves, chrome ferrule, push-button latch and wrist strap
  const hg = K.group("handle");
  solid(K.add("handle", lathe([[0.0, -0.2], [0.024, -0.2], [0.03, -0.18], [0.028, -0.1], [0.024, -0.04], [0.026, 0.0], [0.016, 0.01], [0.0, 0.01]], 48, 30), "black", hg), 0x23262b, 0.8);
  for (const y of [-0.15, -0.125, -0.1]) { const gr = solid(K.add("handle", new THREE.TorusGeometry(0.0275, 0.0022, 8, 40), "black", hg), 0x34383f, 0.9); gr.rotation.x = Math.PI / 2; gr.position.y = y; }
  K.add("handle", lathe([[0.012, 0.0], [0.017, 0.0], [0.017, 0.014], [0.013, 0.016], [0.012, 0.016]], 32), "steel", hg);
  const btn = K.add("handle", rbox(0.016, 0.03, 0.012, 0.005), "red", hg); btn.position.set(0, -0.07, 0.028);
  solid(K.add("handle", rbox(0.02, 0.036, 0.004, 0.003), "black", hg), 0x3a3e46, 0.7).position.set(0, -0.07, 0.0245);
  K.add("handle", new THREE.TorusGeometry(0.012, 0.003, 8, 24), "steel", hg).position.set(0, -0.215, 0);
  const ws = solid(K.add("handle", new THREE.TorusGeometry(0.03, 0.003, 8, 32, Math.PI * 1.4), "black", hg), 0x2b2e34, 0.9); ws.position.set(0, -0.25, 0);
  // runner: sliding collar with moulded grip grooves, notched ring carrying the stretcher pivots, and latch hook
  const rg = K.group("runner"); const run = new THREE.Group(); rg.add(run);
  K.add("runner", lathe([[0.012, -0.03], [0.022, -0.03], [0.026, -0.02], [0.026, 0.015], [0.03, 0.02], [0.03, 0.03], [0.012, 0.03]], 40), "steel", run);
  for (const y of [-0.022, -0.014, -0.006]) { const gv = K.add("runner", new THREE.TorusGeometry(0.0245, 0.0014, 6, 32), "dark", run); gv.rotation.x = Math.PI / 2; gv.position.y = y; }
  K.add("runner", new THREE.TorusGeometry(0.03, 0.0022, 8, 40), "steel", run).rotation.x = Math.PI / 2;
  for (let i = 0; i < N; i++) { const a = (i / N) * TAU; const e = K.add("runner", box(0.006, 0.012, 0.004), "dark", run); e.position.set(Math.cos(a) * 0.03, 0.025, Math.sin(a) * 0.03); e.rotation.y = -a;
    const rv = K.add("runner", toZ(cyl(0.0018, 0.009, 8)), "brass", run); rv.position.set(Math.cos(a) * 0.031, 0.026, Math.sin(a) * 0.031); rv.rotation.y = -a; }
  K.add("runner", box(0.006, 0.02, 0.006), "steel", run).position.set(0, -0.04, 0.016);
  // crown (top notch) with radial rib slots, brass pivot wire ring, and finial ferrule
  const crg = K.group("crown");
  K.add("crown", lathe([[0.0, CY - 0.02], [0.022, CY - 0.02], [0.026, CY], [0.02, CY + 0.02], [0.006, CY + 0.03], [0.006, CY + 0.07], [0.0, CY + 0.075]], 40), "black", crg);
  K.add("crown", new THREE.TorusGeometry(0.024, 0.0016, 8, 40), "brass", crg).rotation.x = Math.PI / 2;
  (K.parts.crown.meshes[K.parts.crown.meshes.length - 1]).position.y = CY - 0.004;
  for (let i = 0; i < N; i++) { const a = (i / N) * TAU; const sl = K.add("crown", box(0.012, 0.012, 0.003), "dark", crg); sl.position.set(Math.cos(a) * 0.022, CY - 0.004, Math.sin(a) * 0.022); sl.rotation.y = -a; }
  K.add("crown", new THREE.SphereGeometry(0.008, 16, 12), "steel", crg).position.y = CY + 0.076;
  // ribs + stretchers: U-channel main ribs, articulated folding joints with brass rivets, secondary hinged outer tips with end caps
  const ribG = K.group("ribs"), stG = K.group("stretchers"), ribs = [], strs = [];
  const uChan = (len) => { const s = new THREE.Shape(); s.moveTo(-0.0045, -0.003); s.lineTo(0.0045, -0.003); s.lineTo(0.0045, 0.003); s.lineTo(0.003, 0.003); s.lineTo(0.003, -0.0015); s.lineTo(-0.003, -0.0015); s.lineTo(-0.003, 0.003); s.lineTo(-0.0045, 0.003); s.closePath(); const g = extrude(s, len, 0.0003, 2); g.rotateX(Math.PI / 2); g.translate(0, -len / 2, 0); return g; };
  for (let i = 0; i < N; i++) {
    const g = new THREE.Group(); g.position.y = CY; g.rotation.y = -(i / N) * TAU; ribG.add(g); const piv = new THREE.Group(); g.add(piv);
    K.add("ribs", uChan(RL * 0.56), "dark", piv).position.y = -RL * 0.28;
    // folding joint: knuckle plates + brass pivot rivet at 56% of the rib
    for (const sx of [-1, 1]) K.add("ribs", box(0.0012, 0.02, 0.008), "steel", piv).position.set(sx * 0.005, -RL * 0.56, 0);
    K.add("ribs", toX(cyl(0.0022, 0.013, 10)), "brass", piv).position.y = -RL * 0.56;
    // secondary outer rib (round spring wire) with hinged tip joint
    K.add("ribs", cyl(0.0026, RL * 0.3, 8), "steel", piv).position.y = -RL * 0.72;
    for (const sx of [-1, 1]) K.add("ribs", box(0.001, 0.014, 0.006), "steel", piv).position.set(sx * 0.0036, -RL * 0.87, 0);
    K.add("ribs", toX(cyl(0.0018, 0.009, 10)), "brass", piv).position.y = -RL * 0.87;
    K.add("ribs", cyl(0.0022, RL * 0.12, 8), "steel", piv).position.y = -RL * 0.935;
    const tip = K.add("ribs", lathe([[0, 0], [0.0045, -0.002], [0.0055, -0.008], [0.003, -0.016], [0, -0.017]], 12), "black", piv); tip.position.y = -RL + 0.004;
    // stretcher joint bracket on the main rib where the stretcher strut pivots
    K.add("ribs", box(0.007, 0.012, 0.006), "steel", piv).position.set(0, -S, -0.004);
    ribs.push(piv);
    const sb = K.add("stretchers", cyl(0.0022, 1, 8), "steel", stG); strs.push(sb);
    const eye1 = K.add("stretchers", new THREE.TorusGeometry(0.0032, 0.001, 6, 14), "steel", stG); eye1.userData.eye = 1; strs.push(eye1);
    const eye2 = K.add("stretchers", new THREE.TorusGeometry(0.0032, 0.001, 6, 14), "brass", stG); eye2.userData.eye = 2; strs.push(eye2);
  }
  // canopy (dynamic) — translucent gores so the rib kinematics stay visible
  const cg = K.group("canopy", K.root, true);
  const M = 6; const pos = new Float32Array(N * M * 3 + 3), idx = [];
  for (let i = 0; i < N; i++) for (let k = 0; k < M - 1; k++) { const a = 1 + i * M + k, b = 1 + ((i + 1) % N) * M + k; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  for (let i = 0; i < N; i++) idx.push(0, 1 + ((i + 1) % N) * M, 1 + i * M);
  const cgeo = new THREE.BufferGeometry(); cgeo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); cgeo.setIndex(idx);
  const canopy = K.add("canopy", cgeo, "glass", cg, 0x3a6fd8); canopy.frustumCulled = false; canopy.material = canopy.material.clone(); canopy.material.opacity = 0.26;
  const edges = []; for (let i = 0; i < N; i++) { const e = K.add("canopy", cyl(0.0016, 1, 6), "black", cg); edges.push(e); }
  const st = { spring: 0, ribs: 0 };
  K.flow({ pts: [[0.04, 0.08, 0.0], [0.04, 0.45, 0.0]], c0: 0xff9a3a, n: 8, speed: 0.4, size: 0.022, active: () => st.spring });
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.4; K.flow({ pts: [[Math.cos(a) * 0.2, 0.5, Math.sin(a) * 0.2], [Math.cos(a) * 0.55, 0.47, Math.sin(a) * 0.55]], c0: 0x4dff9a, n: 4, speed: 0.25, size: 0.022, active: () => st.ribs }); }
  const ry = (psi) => { const px = S * Math.sin(psi), py = CY - S * Math.cos(psi), dx = px - 0.026; return py - Math.sqrt(Math.max(1e-6, LS * LS - dx * dx)); };
  const hud = makeUmbrellaHud();
  const lb = [
    mkLabel66(K.root, "① Push runner up shaft", "#f59e0b", 0.0, 0.82, 0.12, 0.36),
    mkLabel66(K.root, "② 4-bar linkage unfolds ribs", "#38bdf8", 0.0, 0.82, 0.12, 0.38),
    mkLabel66(K.root, "③ Top spring catch locks", "#3ae07a", 0.0, 0.82, 0.12, 0.36),
    mkLabel66(K.root, "④ Tensioned rigid dome", "#3b82f6", 0.0, 0.82, 0.12, 0.36),
    mkLabel66(K.root, "⑤ Press button → free catch", "#ef4444", 0.0, 0.82, 0.12, 0.38),
    mkLabel66(K.root, "⑥ Ribs fold around shaft", "#a855f7", 0.0, 0.82, 0.12, 0.36),
  ];
  const CAMS = [
    [[0.0, 0.22, 0], 1.15, [0.4, 0.3, 1.8]],
    [[0.0, 0.36, 0], 1.25, [0.5, 0.35, 1.8]],
    [[0.0, 0.45, 0], 0.85, [0.35, 0.25, 1.8]],
    [[0.0, 0.42, 0], 1.35, [0.45, 0.55, 1.8]],
    [[0.0, 0.14, 0], 1.05, [0.35, 0.2, 1.8]],
    [[0.0, 0.26, 0], 1.18, [0.4, 0.3, 1.8]],
  ];
  return { K, closeup: "runner", steps: UM_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { canopy: [0, 0.4, 0], shaft: [0, 0, 0], handle: [0, -0.25, 0], runner: [0.25, -0.05, 0], crown: [0, 0.2, 0.2], ribs: [0, 0.12, -0.35], stretchers: [0, -0.1, 0.35] },
    animate(t) {
      const p = ((t % UM_T) + UM_T) % UM_T, ph = stepIdx(UM_STEPS, p);
      const US = umbrellaState(p);
      const k = US.k;
      const psi = lerp(0.07, 1.32, k); const yR = ry(psi);
      st.spring = p < 12.2 ? 1 : 0; st.ribs = p >= 5.5 && p < 18.0 ? 1 : 0;
      btn.position.z = 0.028 - US.btnPress * 0.008;
      run.position.y = yR; spr.position.y = 0.06; spr.scale.y = Math.max(0.02, yR - 0.03 - 0.06);
      for (let i = 0; i < N; i++) {
        ribs[i].rotation.z = psi * 1; // rotates down-pointing rib outward (+x of the rotated frame)
        const a = -(i / N) * TAU; const c = Math.cos(a), s = Math.sin(a);
        const lx = S * Math.sin(psi), ly = CY - S * Math.cos(psi);
        const P = V(lx * c, ly, -lx * s), Q = V(0.026 * c, yR + 0.028, -0.026 * s); setBar(strs[i * 3], Q, P);
        strs[i * 3 + 1].position.copy(Q); strs[i * 3 + 2].position.copy(P);
        for (let m = 0; m < M; m++) { const u = (m + 1) / M, rr = RL * u, sag = Math.sin(u * Math.PI) * 0.03 * k; const x = rr * Math.sin(psi) , y = CY - rr * Math.cos(psi) + sag; const o = 3 + (i * M + m) * 3; pos[o] = x * c; pos[o + 1] = y; pos[o + 2] = -x * s; }
      }
      pos[0] = 0; pos[1] = CY + 0.005; pos[2] = 0; cgeo.attributes.position.needsUpdate = true; cgeo.computeVertexNormals(); cgeo.computeBoundingSphere();
      for (let i = 0; i < N; i++) { const o1 = 3 + (i * M + M - 1) * 3, o2 = 3 + (((i + 1) % N) * M + M - 1) * 3; setBar(edges[i], V(pos[o1], pos[o1 + 1], pos[o1 + 2]), V(pos[o2], pos[o2 + 1], pos[o2 + 2])); }
      fadeLb4(lb, ph); fitLabels66(lb, ph); hud.draw(p);
    } };
}

// =============== Zipper (v68 realistic) ===============
export function buildZipper() {
  const K = new Kit(); const NT = 26, P = 0.022, Y0 = 0.0, TW = 0.07;
  const solid = (m, hex, rough = 0.35, metal = 0.9) => { m.material = m.material.clone(); m.material.color.set(hex); m.material.opacity = 1; m.material.transparent = false; m.material.depthWrite = true; m.material.roughness = rough; m.material.metalness = metal; m.material.side = THREE.DoubleSide; m.material.userData.housing = false; m.renderOrder = 0; return m; };
  const weave = canvasTex(128, 128, (x, w, h) => { x.fillStyle = "#2f4f7f"; x.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 4) { x.fillStyle = i % 8 ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.18)"; x.fillRect(i, 0, 2, h); x.fillRect(0, i, w, 2); } });
  weave.wrapS = weave.wrapT = THREE.RepeatWrapping; weave.repeat.set(2, 10);
  const tapes = [];
  for (const [id, s] of [["tapeL", -1], ["tapeR", 1]]) {
    const g = new THREE.PlaneGeometry(TW, NT * P + 0.04, 1, 60); const m = new THREE.MeshPhysicalMaterial({ map: weave, roughness: 0.9, side: THREE.DoubleSide, sheen: 0.5 });
    const mesh = own(K, id, new THREE.Mesh(g, m)); mesh.frustumCulled = false; tapes.push({ g, s, base: g.attributes.position.array.slice() });
    // woven selvedge edge strip on the outer side of each tape
    const sg2 = new THREE.PlaneGeometry(0.006, NT * P + 0.04, 1, 60); const sm2 = new THREE.MeshPhysicalMaterial({ color: 0x22395e, roughness: 0.95, side: THREE.DoubleSide });
    const sel = own(K, id, new THREE.Mesh(sg2, sm2)); sel.frustumCulled = false; tapes.push({ g: sg2, s, base: sg2.attributes.position.array.slice(), sel: TW - 0.003 });
  }
  // tooth geometry: Y-shaped scoop — two crimping legs gripping the tape bead, neck, rounded head
  const ts = new THREE.Shape();
  ts.moveTo(-0.0135, -0.0052); ts.lineTo(-0.006, -0.0052); ts.lineTo(-0.0048, -0.0034); ts.lineTo(0.003, -0.0038);
  ts.quadraticCurveTo(0.0115, -0.0042, 0.0115, 0); ts.quadraticCurveTo(0.0115, 0.0042, 0.003, 0.0038);
  ts.lineTo(-0.0048, 0.0034); ts.lineTo(-0.006, 0.0052); ts.lineTo(-0.0135, 0.0052); ts.lineTo(-0.0135, 0.0032); ts.lineTo(-0.0095, 0.0026); ts.lineTo(-0.0095, -0.0026); ts.lineTo(-0.0135, -0.0032); ts.closePath();
  const tGeo = extrude(ts, 0.006, 0.001, 10);
  const teeth = { teethL: [], teethR: [] }; const tops = [];
  for (const [id, s] of [["teethL", -1], ["teethR", 1]]) {
    const g = K.group(id);
    for (let k = 0; k < NT; k++) {
      const tg = new THREE.Group(); g.add(tg); const m = K.add(id, tGeo, "brass", tg); if (s > 0) m.rotation.z = Math.PI;
      // top dimple / scoop hook and underside cavity
      const bump = K.add(id, new THREE.SphereGeometry(0.0028, 12, 8), "brass", tg); bump.position.set(s * -0.007, 0, 0.0035); bump.scale.z = 0.5;
      const cav = K.add(id, new THREE.CircleGeometry(0.0026, 14), "dark", tg); cav.position.set(s * -0.007, 0, -0.0042); cav.rotation.y = Math.PI;
      // reinforced beaded cord segment crimped inside the Y legs
      const cord = K.add(id, toX(cyl(0.0026, P * 0.98, 10)).rotateZ(Math.PI / 2), "black", tg); cord.position.set(-s * 0.0112, 0, 0); cord.material = cord.material.clone(); cord.material.color.set(0xd8c9a0); cord.material.metalness = 0; cord.material.roughness = 0.9;
      teeth[id].push(tg);
    }
    // top stops: small brass blocks at the top of each chain
    const top = K.add(id, rbox(0.009, 0.012, 0.009, 0.002), "brass", g); tops.push({ top, s });
  }
  // bottom stopper: box-and-pin retainer joining both tapes
  const bg = K.group("stopper"); K.add("stopper", rbox(0.04, 0.016, 0.012, 0.004), "brass", bg).position.set(0, Y0 - 0.016, 0);
  K.add("stopper", cyl(0.003, 0.02, 10), "steel", bg).position.set(-0.008, Y0 - 0.004, 0);
  K.add("stopper", rbox(0.012, 0.022, 0.013, 0.002), "brass", bg).position.set(0.009, Y0 - 0.012, 0);
  // slider: die-cast metal body; front (+z) plate removed as the cutaway, showing the Y-shaped diamond wedge divider and angled guide flanges
  const sg = K.group("slider", K.root, true); const sl = new THREE.Group(); sg.add(sl);
  const ss = new THREE.Shape(); ss.moveTo(-0.018, -0.03); ss.lineTo(0.018, -0.03); ss.lineTo(0.036, 0.04); ss.quadraticCurveTo(0.036, 0.05, 0.026, 0.05); ss.lineTo(-0.026, 0.05); ss.quadraticCurveTo(-0.036, 0.05, -0.036, 0.04); ss.closePath();
  solid(K.add("slider", extrude(ss, 0.004, 0.0012, 16), "steel", sl), 0xc2c9d3, 0.28).position.z = -0.01;
  // front plate: only a narrow rim left (cutaway window) so the wedge and teeth inside are visible
  const rimS = ss.clone(); { const inner = new THREE.Path(); inner.moveTo(-0.012, -0.024); inner.lineTo(0.012, -0.024); inner.lineTo(0.028, 0.036); inner.lineTo(-0.028, 0.036); inner.closePath(); rimS.holes.push(inner); }
  solid(K.add("slider", extrude(rimS, 0.004, 0.0008, 16), "steel", sl), 0xd2d8e0, 0.25).position.z = 0.01;
  for (const s of [-1, 1]) {
    solid(K.add("slider", box(0.003, 0.075, 0.02), "steel", sl), 0xc2c9d3, 0.3).position.set(s * 0.027, 0.01, 0);
    K.parts.slider.meshes[K.parts.slider.meshes.length - 1].rotation.z = -s * 0.25;
    // inward guide flanges (lips) that hold the teeth inside the channel
    for (const z of [-0.0075, 0.0075]) { const fl = solid(K.add("slider", box(0.006, 0.07, 0.0025), "steel", sl), 0xb4bcc7, 0.3); fl.position.set(s * 0.0245, 0.01, z); fl.rotation.z = -s * 0.25; }
  }
  // diamond wedge divider between the two upper mouths of the Y channel
  const ds = new THREE.Shape(); ds.moveTo(0, 0.0); ds.lineTo(0.008, 0.03); ds.lineTo(0, 0.05); ds.lineTo(-0.008, 0.03); ds.closePath();
  const wedge = solid(K.add("slider", extrude(ds, 0.016, 0.001, 4), "dark", sl), 0x8d95a1, 0.35); wedge.position.y = 0.0;
  // pull bridge (crown) riveted on the front plate
  const br = solid(K.add("slider", new THREE.TorusGeometry(0.011, 0.0022, 8, 24, Math.PI), "steel", sl), 0xc2c9d3, 0.3); br.position.set(0, 0.012, 0.0125);
  for (const x of [-0.011, 0.011]) solid(K.add("slider", box(0.004, 0.004, 0.004), "steel", sl), 0xc2c9d3, 0.3).position.set(x, 0.012, 0.0125);
  // pull tab: hinged stamped pull with finger hole and auto-lock pawl prong under the hinge
  const pg = K.group("pull"); const tab = new THREE.Group(); pg.add(tab); const tabPiv = new THREE.Group(); tab.add(tabPiv);
  K.add("pull", new THREE.TorusGeometry(0.006, 0.002, 8, 20), "steel", tab).position.set(0, 0.03, 0.017);
  const tbs = new THREE.Shape(); tbs.moveTo(-0.008, 0); tbs.lineTo(0.008, 0); tbs.lineTo(0.012, -0.06); tbs.quadraticCurveTo(0, -0.07, -0.012, -0.06); tbs.closePath(); { const h = new THREE.Path(); h.absellipse(0, -0.05, 0.005, 0.008, 0, TAU, true); tbs.holes.push(h); }
  const tm = K.add("pull", extrude(tbs, 0.003, 0.001, 12), "steel", tabPiv); tabPiv.position.set(0, 0.03, 0.022);
  const pawl = K.add("pull", box(0.004, 0.003, 0.009), "steel", tabPiv); pawl.position.set(0, 0.004, -0.006);
  const ridge = K.add("pull", box(0.014, 0.002, 0.0035), "dark", tabPiv); ridge.position.set(0, -0.03, 0.002);
  const st = { up: 0, down: 0 };
  K.flow({ pts: [[0.06, -0.04, 0.03], [0.06, 0.04, 0.03]], c0: 0x4dff9a, n: 4, speed: 0.1, size: 0.02, parent: sl, active: () => st.up });
  K.flow({ pts: [[0.06, 0.04, 0.03], [0.06, -0.04, 0.03]], c0: 0x5fb8ff, n: 4, speed: 0.1, size: 0.02, parent: sl, active: () => st.down });
  for (const s of [-1, 1]) { K.flow({ pts: [[s * 0.06, 0.06, 0.02], [s * 0.012, 0.0, 0.02]], c0: 0xffd24a, n: 4, speed: 0.08, size: 0.016, parent: sl, active: () => st.up }); K.flow({ pts: [[s * 0.006, 0.02, 0.02], [s * 0.06, 0.07, 0.02]], c0: 0xff7a3a, n: 4, speed: 0.08, size: 0.016, parent: sl, active: () => st.down }); }
  const off = (y, ys) => { const d = y - (ys - 0.012); return d <= 0 ? 0 : d < 0.05 ? 0.024 * sm(d / 0.05) + d * 0.12 : 0.024 + 0.006 + (d - 0.05) * 0.32; };
  const slope = (y, ys) => (off(y + 0.002, ys) - off(y - 0.002, ys)) / 0.004;
  const hud = makeZipperHud();
  const lb = [
    mkLabel66(K.root, "① Staggered hooks & hollows", "#eab308", 0.0, 0.70, 0.08, 0.34),
    mkLabel66(K.root, "② Y-channel guides teeth in", "#3ae07a", 0.0, 0.70, 0.08, 0.34),
    mkLabel66(K.root, "③ Tilt → hook drops in hollow", "#f59e0b", 0.0, 0.70, 0.08, 0.35),
    mkLabel66(K.root, "④ Straightened = locked tight", "#38bdf8", 0.0, 0.70, 0.08, 0.35),
    mkLabel66(K.root, "⑤ Diamond wedge drives down", "#ef4444", 0.0, 0.70, 0.08, 0.35),
    mkLabel66(K.root, "⑥ Wedge pries teeth apart", "#fb923c", 0.0, 0.70, 0.08, 0.34),
  ];
  const CAMS = [
    [[0.0, 0.26, 0], 0.72, [0.25, 0.15, 1.8]],
    [[0.0, 0.22, 0], 0.56, [0.2, 0.12, 1.8]],
    [[0.0, 0.42, 0], 0.50, [0.25, 0.12, 1.8]],
    [[0.0, 0.34, 0], 0.68, [0.3, 0.18, 1.8]],
    [[0.0, 0.42, 0], 0.50, [0.25, 0.12, 1.8]],
    [[0.0, 0.22, 0], 0.64, [0.25, 0.15, 1.8]],
  ];
  return { K, closeup: "slider", steps: ZP_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { tapeL: [-0.12, 0, -0.05], tapeR: [0.12, 0, -0.05], teethL: [-0.06, 0, 0.08], teethR: [0.06, 0, 0.08], stopper: [0, -0.1, 0.1], slider: [0, 0, 0.2], pull: [0, 0, 0.3] },
    animate(t) {
      const p = ((t % ZP_T) + ZP_T) % ZP_T, ph = stepIdx(ZP_STEPS, p);
      const S = zipperState(p);
      const ys = S.ys;
      st.up = S.dir > 0 ? 1 : 0; st.down = S.dir < 0 ? 1 : 0;
      sl.position.y = ys; tab.position.y = ys; tabPiv.rotation.x = st.up ? -0.5 : st.down ? 0.5 : 0.15;
      for (const [id, s] of [["teethL", -1], ["teethR", 1]]) teeth[id].forEach((g, k) => { const y = Y0 + k * P + (s > 0 ? P / 2 : 0); const o = off(y, ys); g.position.set(s * (0.0065 + o), y, 0); g.rotation.z = -s * Math.atan(slope(y, ys)) * 0.8; });
      for (const { top, s } of tops) { const y = Y0 + NT * P + 0.004 + (s > 0 ? P / 2 : 0); top.position.set(s * (0.0065 + off(y, ys)), y, 0); }
      for (const tp of tapes) { const posA = tp.g.attributes.position, b = tp.base; for (let i = 0; i < posA.count; i++) { const x0 = b[i * 3], y = b[i * 3 + 1] + (NT * P) / 2 - 0.01; const o = off(y, ys); posA.setXYZ(i, tp.s * (0.016 + o + (x0 + TW / 2) + (tp.sel ? 0 : 0)), y, tp.sel ? -0.0005 : -0.001); } posA.needsUpdate = true; tp.g.computeBoundingSphere(); }
      fadeLb4(lb, ph); fitLabels66(lb, ph); hud.draw(p);
    } };
}

// =============== Nail clipper (compound lever) (v68 realistic) ===============
export function buildNailClipper() {
  const K = new Kit(); const RX = -0.3, FX = 0.12, W = 0.04;
  const chrome = (m, hex = 0xe2e6ec, rough = 0.16) => { m.material = m.material.clone(); m.material.color.set(hex); m.material.metalness = 1; m.material.roughness = rough; m.material.side = THREE.DoubleSide; return m; };
  const jawShape = (up) => { const s = new THREE.Shape(); if (!up) { s.moveTo(RX - 0.03, -0.006); s.lineTo(FX - 0.02, -0.006); s.quadraticCurveTo(FX + 0.01, -0.006, FX + 0.012, 0.018); s.lineTo(FX + 0.002, 0.018); s.quadraticCurveTo(FX - 0.01, 0.002, FX - 0.03, 0.0); s.lineTo(RX - 0.03, 0.0); } else { s.moveTo(RX - 0.03, 0.006); s.lineTo(RX + 0.02, 0.006); s.quadraticCurveTo(0.0, 0.01, FX - 0.03, 0.03); s.quadraticCurveTo(FX - 0.005, 0.034, FX + 0.012, 0.02); s.lineTo(FX + 0.004, 0.026); s.quadraticCurveTo(FX - 0.01, 0.044, FX - 0.03, 0.038); s.quadraticCurveTo(0.0, 0.018, RX + 0.02, 0.012); s.lineTo(RX - 0.03, 0.012); } s.closePath(); return s; };
  const lg = K.group("lowerJaw"); const lj = chrome(K.add("lowerJaw", extrude(jawShape(false), W, 0.002, 24), "steel", lg), 0xdde2e9);
  // bevelled concave cutting edge: polished ground facet band on the lower jaw lip
  chrome(K.add("lowerJaw", box(0.004, 0.012, W - 0.004), "steel", lg), 0xf4f6f9, 0.06).position.set(FX + 0.0085, 0.011, 0);
  // punched holes: fulcrum pin hole and rear ring hole shown as dark bores on the side faces
  for (const z of [-W / 2 - 0.0005, W / 2 + 0.0005]) { const h1 = K.add("lowerJaw", toZ(cyl(0.0048, 0.001, 16)), "dark", lg); h1.position.set(0, -0.003, z); const h2 = K.add("lowerJaw", toZ(cyl(0.004, 0.001, 16)), "dark", lg); h2.position.set(RX - 0.024, -0.003, z); }
  const ug = K.group("upperJaw"); const uj = new THREE.Group(); uj.position.set(RX, 0.006, 0); ug.add(uj);
  const ujm = chrome(K.add("upperJaw", extrude(jawShape(true), W, 0.002, 24), "steel", uj), 0xe4e8ee); ujm.position.set(-RX, -0.006, 0);
  chrome(K.add("upperJaw", box(0.004, 0.008, W - 0.004), "steel", uj), 0xf4f6f9, 0.06).position.set(FX - RX + 0.0085, 0.017, 0);
  for (const z of [-W / 2 - 0.0005, W / 2 + 0.0005]) { const h1 = K.add("upperJaw", toZ(cyl(0.0048, 0.001, 16)), "dark", uj); h1.position.set(-RX, 0.003, z); }
  // rear rivet: steel rivet joining the two spring-steel jaws at the tail, with formed heads and a spot-weld ring
  const rvg = K.group("rivet"); chrome(K.add("rivet", toZ(cyl(0.007, W + 0.012, 20)), "steel", rvg), 0xc9ced6, 0.25).position.set(RX - 0.012, 0.006, 0);
  for (const s of [-1, 1]) { const hd = chrome(K.add("rivet", toZ(lathe([[0, 0], [0.0105, 0], [0.0105, 0.0015], [0.008, 0.003], [0, 0.0035]], 24)), "steel", rvg), 0xd6dbe2, 0.2); hd.position.set(RX - 0.012, 0.006, s * (W / 2 + 0.006)); if (s < 0) hd.rotation.y = Math.PI; }
  // fulcrum pin: vertical stainless pin through both jaws, cross-slot (T) head on top that retains the lever, peened foot below
  const pg = K.group("pin"); const pin = new THREE.Group(); pg.add(pin);
  chrome(K.add("pin", cyl(0.004, 0.09, 16), "steel", pin), 0xdfe3ea, 0.18).position.set(0.0, 0.03, 0);
  chrome(K.add("pin", toZ(cyl(0.0042, 0.032, 12)), "steel", pin), 0xdfe3ea, 0.18).position.set(0.0, 0.074, 0);
  for (const s of [-1, 1]) chrome(K.add("pin", toZ(cyl(0.0052, 0.002, 16)), "steel", pin), 0xc9ced6, 0.22).position.set(0.0, 0.074, s * 0.016);
  chrome(K.add("pin", lathe([[0, 0], [0.008, 0], [0.0085, 0.002], [0.006, 0.004], [0, 0.004]], 24), "steel", pin), 0xd6dbe2, 0.2).position.set(0.0, -0.02, 0);
  // lever: pivoted compound lever with curved cam nose bearing on the upper jaw, knurled thumb pad, textured file on the underside
  const lvg = K.group("lever"); const lev = new THREE.Group(); lev.position.set(0.0, 0.074, 0); lvg.add(lev);
  const ls = new THREE.Shape(); ls.moveTo(0.028, -0.006); ls.lineTo(0.028, 0.002); ls.quadraticCurveTo(0.0, 0.006, -0.1, 0.006); ls.quadraticCurveTo(-0.24, 0.006, -0.3, 0.02); ls.quadraticCurveTo(-0.32, 0.024, -0.33, 0.016); ls.quadraticCurveTo(-0.32, 0.004, -0.3, 0.004); ls.quadraticCurveTo(-0.2, -0.003, -0.05, -0.003); ls.lineTo(0.012, -0.003); ls.lineTo(0.016, -0.012); ls.closePath();
  const lm = chrome(K.add("lever", extrude(ls, W - 0.006, 0.002, 24), "steel", lev), 0xe8ebf0); 
  // curved cam nose: rounded hardened lobe at the short end of the lever
  const cam = chrome(K.add("lever", toZ(cyl(0.0065, W - 0.008, 20)), "steel", lev), 0xd6dbe2, 0.14); cam.position.set(0.022, -0.008, 0);
  // lever slot through which the pin cross-bar passes (dark slot on top face)
  K.add("lever", box(0.006, 0.001, 0.026), "dark", lev).position.set(0.0, 0.0055, 0);
  // folded side flanges of the stamped lever
  for (const s of [-1, 1]) chrome(K.add("lever", box(0.2, 0.006, 0.0015), "steel", lev), 0xdde2e9, 0.2).position.set(-0.13, 0.001, s * ((W - 0.006) / 2 + 0.0008));
  const pad = K.add("lever", box(0.06, 0.002, W - 0.012), "knurl", lev); pad.position.set(-0.29, 0.02, 0); pad.rotation.z = 0.2;
  for (let i = 0; i < 7; i++) { const kn = K.add("lever", box(0.0016, 0.0022, W - 0.014), "steel", lev); const xx = -0.315 + i * 0.008; kn.position.set(xx, 0.0215 + (xx + 0.29) * -0.2, 0); kn.rotation.z = 0.2; }
  const fg = K.group("file"); const fl = K.add("file", box(0.16, 0.002, W - 0.014), "knurl", lev); fl.position.set(-0.15, -0.005, 0); fl.userData.part = "file";
  for (let i = 0; i < 16; i++) { const ft = K.add("file", box(0.0012, 0.0012, W - 0.016), "dark", lev); ft.position.set(-0.225 + i * 0.01, -0.0062, 0); ft.rotation.y = 0.35; ft.userData.part = "file"; fg; }
  // key ring: split ring through the rear hole
  const rg = K.group("ring"); chrome(K.add("ring", new THREE.TorusGeometry(0.025, 0.003, 10, 48), "steel", rg), 0xd6dbe2, 0.2).position.set(RX - 0.045, 0.0, 0);
  const split = chrome(K.add("ring", new THREE.TorusGeometry(0.025, 0.0022, 8, 48, Math.PI * 1.9), "steel", rg), 0xc9ced6, 0.25); split.position.set(RX - 0.045, 0.0, 0.0025);
  const st = { press: 0, clamp: 0 };
  K.flow({ pts: [[-0.29, 0.16, 0.0], [-0.29, 0.1, 0.0]], c0: 0x4dff9a, n: 3, speed: 0.05, size: 0.02, active: () => st.press });
  K.flow({ pts: [[FX, 0.1, 0.03], [FX, 0.03, 0.03]], c0: 0xff4a2a, n: 4, speed: 0.06, size: 0.03, active: () => st.clamp });
  K.flow({ pts: [[FX, -0.06, 0.03], [FX, 0.0, 0.03]], c0: 0xff4a2a, n: 4, speed: 0.06, size: 0.03, active: () => st.clamp });
  const hud = makeNailClipperHud();
  const lb = [
    mkLabel66(K.root, "① Flip lever 180° onto pin", "#38bdf8", -0.08, 0.19, 0.08, 0.32),
    mkLabel66(K.root, "② Light thumb press (10 N)", "#3ae07a", -0.08, 0.19, 0.08, 0.32),
    mkLabel66(K.root, "③ Class-2 lever: 6.5× force", "#f59e0b", -0.08, 0.19, 0.08, 0.32),
    mkLabel66(K.root, "④ 65 N closes upper jaw", "#fb923c", -0.08, 0.19, 0.08, 0.32),
    mkLabel66(K.root, "⑤ Curved jaws shear cleanly", "#ef4444", -0.08, 0.19, 0.08, 0.32),
    mkLabel66(K.root, "⑥ Spring steel rebounds open", "#a855f7", -0.08, 0.19, 0.08, 0.32),
  ];
  const CAMS = [
    [[-0.08, 0.04, 0], 0.56, [0.25, 0.35, 1.8]],
    [[-0.14, 0.06, 0], 0.54, [0.2, 0.3, 1.8]],
    [[0.02, 0.04, 0], 0.44, [0.3, 0.25, 1.8]],
    [[0.08, 0.02, 0], 0.38, [0.35, 0.22, 1.8]],
    [[0.11, 0.02, 0], 0.34, [0.45, 0.2, 1.7]],
    [[-0.06, 0.04, 0], 0.54, [0.25, 0.3, 1.8]],
  ];
  return { K, closeup: "pin", steps: NC_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { lowerJaw: [0, -0.12, 0], upperJaw: [0, 0.02, 0.12], rivet: [-0.1, 0, 0.15], pin: [0, 0.12, 0.15], lever: [0, 0.25, 0], file: [0, 0.3, -0.1], ring: [-0.15, -0.05, 0] },
    animate(t) {
      const p = ((t % NC_T) + NC_T) % NC_T, ph = stepIdx(NC_STEPS, p);
      const S = clipperState(p);
      const k = S.k;
      st.press = p >= 6.2 && p < 29.8 ? 1 : 0; st.clamp = p >= 18.0 && p < 29.8 ? 1 : 0;
      uj.rotation.z = -0.075 * k; pin.position.y = 0.004 * k;
      lev.position.y = 0.074 + 0.004 * k;
      // Smooth 180-deg flip in step 1 (flip 0 -> 1), then lever press
      lev.rotation.y = (1 - S.flip) * Math.PI;
      lev.rotation.z = lerp(-0.16, -0.01, k);
      fadeLb4(lb, ph); fitLabels66(lb, ph); hud.draw(p);
    } };
}
