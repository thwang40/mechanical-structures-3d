import * as THREE from "three";
import { stepIdx, VC_T, VC_STEPS, makeVacuumHud, FN_T, FN_STEPS, makeFanHud, DR_T, DR_STEPS, makeDryerHud } from "./medviz.js";
function mkLabel2(parent, text, color, x, y, z, w = 0.34) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 96; const g = c.getContext("2d");
  g.fillStyle = "rgba(10,16,28,0.82)"; g.strokeStyle = color; g.lineWidth = 6; g.beginPath(); g.roundRect(4, 4, 248, 88, 22); g.fill(); g.stroke();
  g.fillStyle = color; let fs = 42; g.font = "bold 42px system-ui, sans-serif"; while (g.measureText(text).width > 226 && fs > 18) { fs -= 2; g.font = "bold " + fs + "px system-ui, sans-serif"; } g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 128, 50);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, depthTest: false })); s.scale.set(w, w * 0.375, 1); s.position.set(x, y, z); s.renderOrder = 31; s.raycast = () => {}; parent.add(s); return s;
}
const fadeLb2 = (arr, ph) => arr.forEach((l, i) => { if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18; else l.material.opacity = 0; });
import { Kit, gear, extrude, helix, lathe, cyl, box, bar, tube, rbox, thread, sm, lerp, clamp, TAU } from "./mechanisms.js";

function perfTex() {
  const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 128, 128); x.fillStyle = "#000";
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { x.beginPath(); x.arc(i * 16 + 8 + (j % 2) * 8, j * 16 + 8, 5, 0, TAU); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 2); return t;
}
const spinUp = (mt, d = 1.5) => sm(mt / d);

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
function rod66(K, id, a, b, r, mat, parent, seg = 16, r2 = r) {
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
function screw66(K, id, parent, mat, pos, r = 0.012, h = 0.006, axis = "y") {
  const g = new THREE.Group(); g.position.set(...pos); parent.add(g);
  if (axis === "z") g.rotation.x = Math.PI / 2; else if (axis === "x") g.rotation.z = -Math.PI / 2; else if (axis === "-z") g.rotation.x = -Math.PI / 2; else if (axis === "-x") g.rotation.z = Math.PI / 2;
  K.add(id, lathe([[0, 0], [r * 0.92, 0], [r, h * 0.35], [r, h * 0.8], [r * 0.85, h], [0, h]], 28), mat, g);
  const sl = K.add(id, box(r * 1.9, h * 0.45, r * 0.28), "dark", g); sl.position.y = h * 0.85;
  return g;
}
function hexNut66(K, id, parent, mat, pos, r = 0.014, h = 0.01) {
  const m = K.add(id, new THREE.CylinderGeometry(r, r, h, 6), mat, parent); m.position.set(...pos); return m;
}
// braided stainless hose: steel tube + diagonal braid strands
function braid66(K, id, pts, r, parent, n = 14) {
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

// =============== Cyclonic vacuum cleaner ===============
export function buildVacuum() {
  const K = new Kit();
  const hg = K.group("housing", K.root, true);
  // transparent polycarbonate dust canister, front quarter cut away, with real wall thickness
  const binOuter = [[0.001, -0.4], [0.12, -0.395], [0.165, -0.37], [0.172, -0.3], [0.172, 0.08], [0.168, 0.1], [0.168, 0.2]];
  const binShell = K.add("housing", latheArc66(shellProfile66(binOuter, 0.006), 72, Math.PI * 0.12, Math.PI * 1.62), "glass", hg, 0xd8f0ff); binShell.material.side = THREE.DoubleSide;
  // cut edges of the section (rim strips along the two cut planes)
  for (const phi of [Math.PI * 0.12, Math.PI * 0.12 + Math.PI * 1.62]) {
    const cx = Math.sin(phi), cz = Math.cos(phi);
    rod66(K, "housing", [cx * 0.169, -0.3, cz * 0.169], [cx * 0.166, 0.2, cz * 0.166], 0.0032, "clearPlastic", hg, 8);
  }
  // bottom dump lid (hinged at the back) + rubber gasket + front latch
  const lidG = new THREE.Group(); lidG.position.set(0, -0.4, -0.165); hg.add(lidG);
  const lid = K.add("housing", lathe([[0.001, -0.012], [0.15, -0.012], [0.172, -0.008], [0.176, 0.0], [0.172, 0.006], [0.12, 0.004], [0.001, 0.004]], 72, 30), "clearPlastic", lidG); lid.material.color.set(0xb9d4ea); lid.material.opacity = 0.62; lid.position.set(0, 0, 0.165);
  const gasket = K.add("housing", new THREE.TorusGeometry(0.166, 0.005, 10, 72), "black", lidG); gasket.rotation.x = Math.PI / 2; gasket.position.set(0, 0.007, 0.165);
  for (const s of [-1, 1]) { const kn = K.add("housing", cyl(0.009, 0.03, 16), "dark", lidG); kn.rotation.z = Math.PI / 2; kn.position.set(s * 0.022, 0.004, 0.0); }
  rod66(K, "housing", [-0.03, 0.004, 0.0], [0.03, 0.004, 0.0], 0.004, "steel", lidG, 10);
  const latch = K.add("housing", rbox(0.036, 0.05, 0.014, 0.005), "red", hg); latch.position.set(0, -0.385, 0.176);
  const latchPin = K.add("housing", cyl(0.004, 0.044, 10), "steel", hg); latchPin.rotation.z = Math.PI / 2; latchPin.position.set(0, -0.366, 0.176);
  // motor / filter head housing above the bin (rear half opaque, front cut away)
  const headOuter = [[0.168, 0.1], [0.172, 0.12], [0.172, 0.47], [0.162, 0.51], [0.12, 0.525], [0.001, 0.528]];
  const headShell = K.add("housing", latheArc66(shellProfile66(headOuter, 0.007), 72, Math.PI * 0.12, Math.PI * 1.62), "glass", hg, 0xe2e8f2); headShell.material.side = THREE.DoubleSide;
  const band = K.add("housing", latheArc66([[0.173, 0.085], [0.178, 0.09], [0.178, 0.115], [0.173, 0.12]], 72, Math.PI * 0.12, Math.PI * 1.62), "dark", hg); band.material.side = THREE.DoubleSide;
  // bin release button on the head
  const rel = K.add("housing", rbox(0.05, 0.018, 0.02, 0.006), "red", hg); rel.position.set(0.0, 0.5, -0.15);
  // rear handle loop with trigger
  K.add("housing", tube([[-0.16, 0.46, 0], [-0.33, 0.44, 0], [-0.38, 0.2, 0], [-0.33, -0.02, 0], [-0.168, 0.0, 0]], 0.026), "dark", hg);
  for (const [x, y] of [[-0.17, 0.46], [-0.17, 0.0]]) { const br = K.add("housing", cyl(0.032, 0.02, 24), "dark", hg); br.rotation.z = Math.PI / 2; br.position.set(x, y, 0); screw66(K, "housing", hg, "steel", [x - 0.012, y, 0.0], 0.006, 0.004, "-x"); }
  const trig = K.add("housing", rbox(0.018, 0.05, 0.022, 0.006), "red", hg); trig.position.set(-0.345, 0.33, 0); trig.rotation.z = 0.2;
  // wand + floor nozzle
  const ductPts = [[0.8, -0.56, 0.12], [0.62, -0.38, 0.1], [0.38, -0.12, 0.12], [0.24, -0.05, 0.12], [0.165, -0.05, 0.02]];
  const nz = K.group("nozzle");
  const wand = K.add("nozzle", tube(ductPts, 0.03), "clearPlastic", nz); wand.material.opacity = 0.55;
  // tangential intake shroud where the wand enters the bin
  const inlet = K.add("nozzle", cyl(0.036, 0.07, 32), "dark", nz); inlet.rotation.z = Math.PI / 2; inlet.position.set(0.17, -0.05, 0.03);
  const inletSeal = K.add("nozzle", new THREE.TorusGeometry(0.036, 0.005, 8, 32), "black", nz); inletSeal.rotation.y = Math.PI / 2; inletSeal.position.set(0.172, -0.05, 0.03);
  // wand coupling collar with release clip
  { const c = new THREE.CatmullRomCurve3(ductPts.map(V66)); const P = c.getPointAt(0.08), T = c.getTangentAt(0.08);
    const col = K.add("nozzle", cyl(0.037, 0.05, 32), "dark", nz); col.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), T); col.position.copy(P);
    const clip = K.add("nozzle", rbox(0.02, 0.03, 0.012, 0.004), "red", nz); clip.position.copy(P).add(new THREE.Vector3(0, 0.036, 0)); }
  const head = K.add("nozzle", rbox(0.17, 0.05, 0.36, 0.02), "dark", nz); head.position.set(0.86, -0.585, 0.12);
  const sole = K.add("nozzle", rbox(0.15, 0.008, 0.34, 0.004), "black", nz); sole.position.set(0.86, -0.612, 0.12);
  const neck = K.add("nozzle", cyl(0.032, 0.06, 24), "dark", nz); neck.rotation.z = -0.75; neck.position.set(0.8, -0.565, 0.12);
  for (const s of [-1, 1]) { const wh = K.add("nozzle", cyl(0.018, 0.012, 24), "black", nz); wh.rotation.x = Math.PI / 2; wh.position.set(0.8, -0.6, 0.12 + s * 0.175); }
  // brush roller with red bristle strips
  const roller = K.add("nozzle", cyl(0.016, 0.3, 24), "white", nz); roller.rotation.x = Math.PI / 2; roller.position.set(0.9, -0.612, 0.12);
  for (let i = 0; i < 14; i++) { const b = K.add("nozzle", cyl(0.004, 0.03, 6), "red", nz); b.position.set(0.9 + ((i % 2) - 0.5) * 0.03, -0.628, -0.02 + i * 0.02); b.rotation.z = ((i % 2) - 0.5) * 0.6; }
  // ---- cyclone assembly: perforated stainless shroud + primary cone + concentric secondary cyclones
  const cy = K.group("cyclone");
  const cone = K.add("cyclone", lathe([[0.112, 0.05], [0.108, 0.0], [0.07, -0.16], [0.036, -0.29], [0.03, -0.3], [0.026, -0.3], [0.032, -0.29], [0.066, -0.16], [0.104, 0.0], [0.108, 0.05], [0.112, 0.05]], 64), "clearPlastic", cy); cone.material.side = THREE.DoubleSide;
  // cone flange ring bolted to the shroud base
  const cfl = K.add("cyclone", lathe([[0.1, 0.045], [0.124, 0.045], [0.124, 0.056], [0.1, 0.056], [0.1, 0.045]], 64), "dark", cy);
  const shroud = new THREE.Mesh(cyl(0.12, 0.1, 64, 0.12, true), new THREE.MeshPhysicalMaterial({ color: 0xc9ced6, metalness: 1, roughness: 0.3, alphaMap: perfTex(), alphaTest: 0.5, side: THREE.DoubleSide }));
  shroud.position.y = 0.04; shroud.userData.part = "cyclone"; cy.add(shroud); K.parts.cyclone.meshes.push(shroud);
  for (const y of [-0.008, 0.09]) { const sr = K.add("cyclone", new THREE.TorusGeometry(0.12, 0.004, 8, 64), "steel", cy); sr.rotation.x = Math.PI / 2; sr.position.y = y; }
  // shroud top plate with central vortex finder
  const topPlate = K.add("cyclone", lathe([[0.03, 0.09], [0.124, 0.09], [0.124, 0.098], [0.03, 0.098], [0.03, 0.09]], 64), "dark", cy);
  const finder = K.add("cyclone", lathe([[0.028, 0.0], [0.032, 0.0], [0.032, 0.098], [0.028, 0.098], [0.028, 0.0]], 40), "dark", cy);
  // secondary cyclone ring: 8 small cones on a carrier plate
  const carrier = K.add("cyclone", lathe([[0.03, 0.1], [0.15, 0.1], [0.15, 0.11], [0.03, 0.11], [0.03, 0.1]], 64), "dark", cy);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + TAU / 16, x = Math.cos(a) * 0.1, z = Math.sin(a) * 0.1;
    const sc = K.add("cyclone", lathe([[0.006, 0.0], [0.009, 0.0], [0.022, 0.075], [0.024, 0.1], [0.021, 0.1], [0.019, 0.075], [0.006, 0.006]], 24), "clearPlastic", cy);
    sc.position.set(x, 0.11, z); sc.material.side = THREE.DoubleSide; sc.material.opacity = 0.55; sc.material.color.set(0xd9c8ff);
    const vt = K.add("cyclone", cyl(0.009, 0.03, 16, 0.009, true), "dark", cy); vt.position.set(x, 0.195, z);
  }
  const secTop = K.add("cyclone", lathe([[0.02, 0.21], [0.15, 0.21], [0.15, 0.22], [0.02, 0.22], [0.02, 0.21]], 64), "dark", cy);
  // dust
  const dg = K.group("dust");
  const vort = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.006, 0), new THREE.MeshStandardMaterial({ color: 0xc9a27a, roughness: 0.9 }), 140); vort.userData.part = "dust"; dg.add(vort); K.parts.dust.meshes.push(vort);
  const pile = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.012, 0), new THREE.MeshStandardMaterial({ color: 0x9a7a5a, roughness: 1 }), 90); pile.userData.part = "dust"; dg.add(pile); K.parts.dust.meshes.push(pile);
  { const d = new THREE.Object3D(); let s = 3; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 90; i++) { const a = r() * TAU, rr = 0.06 + r() * 0.1; d.position.set(Math.cos(a) * rr, -0.38 + r() * 0.04 * (1 - rr / 0.17) + 0.01, Math.sin(a) * rr); d.rotation.set(r() * 3, r() * 3, 0); d.scale.setScalar(0.5 + r()); d.updateMatrix(); pile.setMatrixAt(i, d.matrix); } }
  // pleated annular HEPA exhaust filter cartridge with moulded end caps
  const fg = K.group("filter");
  const pl = new THREE.CylinderGeometry(0.13, 0.13, 0.08, 192, 1, true); { const p = pl.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)); const tri = Math.abs(((a / TAU) * 48 % 1 + 1) % 1 - 0.5) * 2; const r = 0.1 + 0.03 * tri; const k = r / Math.hypot(p.getX(i), p.getZ(i)); p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k); } pl.computeVertexNormals(); }
  const pm = K.add("filter", pl, "white", fg); pm.position.y = 0.27; pm.material.side = THREE.DoubleSide;
  for (const y of [0.228, 0.312]) { const rg = lathe([[0.055, y - 0.004], [0.138, y - 0.004], [0.138, y + 0.004], [0.055, y + 0.004], [0.055, y - 0.004]], 64); const m = K.add("filter", rg, "orange", fg); m.material.side = THREE.DoubleSide; }
  const core = K.add("filter", cyl(0.056, 0.08, 40, 0.056, true), "dark", fg); core.position.y = 0.27; core.material.side = THREE.DoubleSide;
  // centrifugal impeller with curved vanes + shroud
  const imp = new THREE.Group(); imp.position.y = 0.35; K.group("impeller").add(imp);
  const disk = cyl(0.1, 0.005, 64); K.add("impeller", disk, "steel", imp);
  for (let i = 0; i < 11; i++) { const s = new THREE.Shape(); s.absarc(0, 0, 0.098, 0, 0.55, false); s.absarc(0, 0, 0.092, 0.55, 0, true); const g = extrude(s, 0.026, 0.001); g.rotateX(-Math.PI / 2); const v = K.add("impeller", g, "steel", imp); v.position.set(Math.cos(i / 11 * TAU) * 0.05, 0.004, Math.sin(i / 11 * TAU) * 0.05); v.rotation.y = -(i / 11) * TAU + 0.9; v.scale.set(0.55, 1, 0.55); }
  const shr = new THREE.RingGeometry(0.03, 0.1, 64); shr.rotateX(-Math.PI / 2); K.add("impeller", shr, "steel", imp).position.y = 0.031; imp.children.at(-1).material.side = THREE.DoubleSide;
  K.add("impeller", lathe([[0.001, 0.03], [0.02, 0.03], [0.028, 0.04], [0.001, 0.044]], 32), "steel", imp);
  // brushless motor: laminated stator with copper windings, rotor magnets, bearings, rubber mounts
  const mg = K.group("motor");
  const st = new THREE.Shape(); st.absarc(0, 0, 0.1, 0, TAU, false); const sh = new THREE.Path(); sh.absarc(0, 0, 0.06, 0, TAU, true); st.holes.push(sh); const sg = extrude(st, 0.06, 0.003, 48); sg.rotateX(Math.PI / 2);
  K.add("motor", sg, "dark", mg).position.y = 0.43;
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; const c = new THREE.TorusGeometry(0.02, 0.009, 10, 24); const m = K.add("motor", c, "copper", mg); m.position.set(Math.cos(a) * 0.078, 0.43, Math.sin(a) * 0.078); m.rotation.y = -a + Math.PI / 2; m.scale.set(1, 1.4, 0.7); }
  const rot = new THREE.Group(); mg.add(rot);
  K.add("motor", cyl(0.05, 0.056, 32), "steel", rot).position.y = 0.43;
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; const seg = K.add("motor", box(0.008, 0.05, 0.026), i % 2 ? "red" : "blue", rot); seg.position.set(Math.cos(a) * 0.052, 0.43, Math.sin(a) * 0.052); seg.rotation.y = -a; }
  K.add("motor", cyl(0.006, 0.2, 12), "steel", rot).position.y = 0.36;
  for (const y of [0.392, 0.468]) { const br = K.add("motor", lathe([[0.006, -0.006], [0.016, -0.006], [0.016, 0.006], [0.006, 0.006], [0.006, -0.006]], 24), "steel", mg); br.position.y = y; }
  // motor bucket housing with rubber isolation mounts tying it to the head shell
  const bucket = K.add("motor", latheArc66([[0.112, 0.385], [0.118, 0.39], [0.118, 0.47], [0.112, 0.475]], 48, Math.PI * 0.2, Math.PI * 1.5), "black", mg); bucket.material.side = THREE.DoubleSide;
  for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU + 0.6; rod66(K, "motor", [Math.cos(a) * 0.116, 0.43, Math.sin(a) * 0.116], [Math.cos(a) * 0.166, 0.43, Math.sin(a) * 0.166], 0.007, "black", mg, 10); }
  // exhaust vents around the head
  const eg = K.group("exhaust");
  for (let i = 0; i < 32; i++) { const a = (i / 32) * TAU; if (a > Math.PI * 0.12 && a < Math.PI * 0.12 + Math.PI * 1.62 && false) continue; const b = K.add("exhaust", box(0.006, 0.05, 0.02), "dark", eg); b.position.set(Math.cos(a) * 0.166, 0.47, Math.sin(a) * 0.166); b.rotation.y = -a; }
  const cap = K.add("exhaust", lathe([[0.001, 0.515], [0.12, 0.515], [0.15, 0.51], [0.15, 0.522], [0.001, 0.526]], 64), "dark", eg);
  const postF = K.add("exhaust", lathe([[0.0, 0.49], [0.05, 0.49], [0.05, 0.515], [0.0, 0.515]], 32), "dark", eg);
  // flows (v19: 6-step 36 s loop)
  let vcPh = 0;
  const intake = ductPts.slice().concat([[0.14, -0.05, -0.08]]);
  K.flow({ pts: intake, c0: 0x5fb8ff, c1: 0x8fd0ff, n: 26, speed: 0.6, size: 0.024, active: () => (vcPh >= 1 ? 1 : 0) });
  const vp = []; for (let i = 0; i <= 80; i++) { const u = i / 80, a = -u * TAU * 3.2, r = lerp(0.145, 0.06, u); vp.push([Math.cos(a) * r, lerp(-0.04, -0.3, u), Math.sin(a) * r]); }
  K.flow({ pts: vp, c0: 0x8fd0ff, c1: 0xc9a27a, n: 40, speed: 0.5, size: 0.02, active: () => (vcPh >= 2 ? 1 : 0) });
  K.flow({ pts: [[0, -0.26, 0], [0, -0.05, 0], [0, 0.12, 0], [0, 0.26, 0], [0.1, 0.3, 0.02], [0.13, 0.45, 0.0], [0.24, 0.47, 0], [0.4, 0.5, 0]], c0: 0x7fffc8, c1: 0xc8fff0, n: 22, speed: 0.45, size: 0.022, active: () => (vcPh >= 4 ? 1 : 0) });
  K.flow({ pts: [[0, 0.26, 0], [-0.1, 0.3, -0.02], [-0.13, 0.45, 0], [-0.24, 0.47, 0], [-0.4, 0.5, 0]], c0: 0x7fffc8, c1: 0xc8fff0, n: 12, speed: 0.45, size: 0.022, active: () => (vcPh === 5 ? 1 : 0) });
  const lb = [
    mkLabel66(K.root, "1 FAN CREATES SUCTION", "#5fb8ff", 0.0, 0.64, 0.08, 0.40),
    mkLabel66(K.root, "2 DUSTY AIR INTAKE", "#5fb8ff", 0.0, 0.64, 0.08, 0.38),
    mkLabel66(K.root, "3 OUTER VORTEX ↓", "#3a8aff", 0.0, 0.64, 0.08, 0.36),
    mkLabel66(K.root, "4 DUST FLUNG TO BIN", "#f59e0b", 0.0, 0.64, 0.08, 0.38),
    mkLabel66(K.root, "5 CLEAN CORE RISES ↑", "#3ae07a", 0.0, 0.64, 0.08, 0.38),
    mkLabel66(K.root, "6 HEPA → CLEAN AIR", "#3ae07a", 0.0, 0.64, 0.08, 0.38),
  ];
  const hud = makeVacuumHud();
  const CAMS = [
    [[0, 0.34, 0], 0.42, [0.8, 0.35, 1.3]],
    [[0.22, -0.05, 0], 0.52, [0.6, 0.25, 1.4]],
    [[0, -0.12, 0], 0.48, [0.7, 0.25, 1.4]],
    [[0, -0.24, 0], 0.45, [0.7, 0.2, 1.4]],
    [[0, 0.02, 0], 0.50, [0.7, 0.25, 1.4]],
    [[0, 0.26, 0], 0.48, [0.7, 0.35, 1.4]],
  ];
  let ang = 0, vang = 0; const d = new THREE.Object3D();
  return { K, closeup: "cyclone", steps: VC_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { housing: [0, 0, -0.45], nozzle: [0.3, -0.1, 0.1], cyclone: [0, -0.05, 0.3], dust: [0, -0.25, 0.3], filter: [0, 0.12, 0.3], impeller: [0, 0.24, 0.3], motor: [0, 0.38, 0.3], exhaust: [0, 0.55, 0.15] },
    animate(t, dt) {
      const p = ((t % VC_T) + VC_T) % VC_T, ph = stepIdx(VC_STEPS, p); vcPh = ph;
      const s = ph === 0 ? sm(p / 3.5) : 1; ang += dt * s * 40; imp.rotation.y = ang; rot.rotation.y = ang;
      const flowOn = ph >= 2 ? 1 : 0; vang += dt * 4.5 * flowOn;
      for (let i = 0; i < 140; i++) { const u = ((i * 0.618) % 1), a = vang * (1.5 - u) + i * 2.4, r = lerp(0.15, 0.07, u), y = lerp(-0.02, -0.33, (u + vang * 0.05) % 1); d.position.set(Math.cos(a) * r, y, Math.sin(a) * r); d.scale.setScalar(flowOn); d.updateMatrix(); vort.setMatrixAt(i, d.matrix); }
      vort.instanceMatrix.needsUpdate = true;
      fadeLb2(lb, ph); fitLabels66(lb, ph);
      hud.draw(p);
    } };
}


// ---------- shared refined helpers ----------
/** Lofted, twisted, cambered airfoil blade in the XY plane (rotation axis = +Z). */
function bladeGeo({ rIn, rOut, c0, c1, p0, p1, sweep = 0.3, thick = 0.006, camber = 0.03, segR = 22, segS = 28, rake = 0 }) {
  const pos = [], idx = [];
  for (let i = 0; i <= segR; i++) {
    const u = i / segR, r = lerp(rIn, rOut, u);
    const tip = Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (u - 0.8) / 0.2), 2)));
    const c = lerp(c0, c1, Math.sin(u * Math.PI * 0.55)) * (0.08 + 0.92 * tip), beta = lerp(p0, p1, u), th = thick * (1 - 0.5 * u) * (0.2 + 0.8 * tip);
    const sw = sweep * u * u;
    for (let j = 0; j <= segS; j++) {
      const ph = (j / segS) * TAU, xc = Math.cos(ph) * c * 0.5;
      const yc = Math.sin(ph) * Math.abs(Math.sin(ph)) * th + camber * c * (1 - Math.cos(ph) ** 2);
      const tang = xc * Math.cos(beta) - yc * Math.sin(beta), ax = xc * Math.sin(beta) + yc * Math.cos(beta) + rake * u * u;
      const th2 = sw + tang / r; pos.push(r * Math.cos(th2), r * Math.sin(th2), ax);
    }
  }
  const row = segS + 1;
  for (let i = 0; i < segR; i++) for (let j = 0; j < segS; j++) { const a = i * row + j, b = a + row; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** Tube along points whose radius follows rf(u); sz flattens the section along world Z (ovoid). */
function taperTube(points, rf, sz = 1, seg = 64, radial = 32) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const g = new THREE.TubeGeometry(curve, seg, 1, radial, false), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) { const u = i / seg, C = curve.getPointAt(u), r = rf(u); for (let j = 0; j <= radial; j++) { const k = i * (radial + 1) + j; v.fromBufferAttribute(p, k).sub(C).multiplyScalar(r); v.z *= sz; p.setXYZ(k, C.x + v.x, C.y + v.y, C.z + v.z); } }
  g.computeVertexNormals(); return { g, curve };
}
function slotRing(rOut, rIn, slots, depth, slotW) {
  const s = new THREE.Shape(); s.absarc(0, 0, rOut, 0, TAU, false);
  const h = new THREE.Path(); const n = slots * 2;
  for (let i = 0; i <= n * 4; i++) { const a = (i / (n * 4)) * TAU; const k = Math.floor((i / (n * 4)) * n) % 2; const r = k ? rIn + depth : rIn; const x = r * Math.cos(a), y = r * Math.sin(a); i ? h.lineTo(x, y) : h.moveTo(x, y); }
  s.holes.push(h); return s;
}
function bentBox(w, h, d, bend) { const g = new THREE.BoxGeometry(w, h, d, 1, 10, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / (h / 2); p.setZ(i, p.getZ(i) + bend * (1 - y * y)); } g.computeVertexNormals(); return g; }

// =============== Oscillating electric fan (v2.1 refined) ===============
export function buildFan() {
  const K = new Kit();
  // ---- stand & base
  const bg = K.group("base");
  K.add("base", lathe([[0.001, -0.605], [0.235, -0.605], [0.245, -0.598], [0.245, -0.585]], 96), "black", bg);
  // cast-iron ballast weight bolted to the base plate, rubber feet
  K.add("base", lathe([[0.03, -0.585], [0.17, -0.585], [0.175, -0.58], [0.17, -0.566], [0.03, -0.566], [0.03, -0.585]], 64), "dark", bg);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5; screw66(K, "base", bg, "steel", [Math.cos(a) * 0.13, -0.566, Math.sin(a) * 0.13], 0.007, 0.004); }
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + Math.PI / 4; const ft = K.add("base", cyl(0.018, 0.008, 20), "black", bg); ft.position.set(Math.cos(a) * 0.2, -0.609, Math.sin(a) * 0.2); }
  const dome = K.add("base", lathe([[0.244, -0.586], [0.235, -0.57], [0.2, -0.55], [0.12, -0.53], [0.06, -0.522], [0.001, -0.52]], 96, 40), "clearPlastic", bg); dome.material.color.set(0x3a4250); dome.material.opacity = 0.55; dome.material.side = THREE.DoubleSide;
  const panel = K.add("base", rbox(0.24, 0.05, 0.02, 0.01), "black", bg); panel.position.set(0, -0.553, 0.165); panel.rotation.x = -0.42;
  const keyCols = [0xc8352e, 0xf2efe8, 0xf2efe8, 0xf2efe8];
  for (let i = 0; i < 4; i++) { const k = K.add("base", rbox(0.048, 0.034, 0.018, 0.006), i ? "white" : "red", bg); k.position.set(-0.081 + i * 0.054, -0.548 + (i === 2 ? -0.004 : 0), 0.172); k.rotation.x = -0.42; const dot = K.add("base", cyl(0.004, 0.003, 12), "dark", bg); dot.position.set(-0.081 + i * 0.054, -0.536, 0.178); dot.rotation.x = Math.PI / 2 - 0.42; }
  const capG = new THREE.Group(); capG.position.set(-0.11, -0.575, -0.05); bg.add(capG);
  K.add("base", cyl(0.022, 0.05, 32), "white", capG).rotation.z = Math.PI / 2; K.add("base", cyl(0.0225, 0.012, 32), "dark", capG).rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) K.add("base", tube([[-0.025, 0, s * 0.008], [-0.05, 0.005, s * 0.012], [-0.07, 0.0, s * 0.02]], 0.002, 8), s > 0 ? "red" : "black", capG);
  K.add("base", cyl(0.032, 0.04, 32), "dark", bg).position.y = -0.505;
  { const c = K.add("base", cyl(0.026, 0.26, 32), "wire", bg); c.position.y = -0.36; }
  K.add("base", lathe([[0.026, -0.49], [0.036, -0.49], [0.036, -0.475], [0.026, -0.47]], 32), "wire", bg);
  K.add("base", cyl(0.032, 0.025, 32), "knurl", bg).position.y = -0.225;
  K.add("base", cyl(0.02, 0.17, 32), "wire", bg).position.y = -0.14;
  // height-lock collar with thumb screw
  { const ts = K.add("base", cyl(0.006, 0.03, 12), "steel", bg); ts.rotation.x = Math.PI / 2; ts.position.set(0, -0.225, 0.04); const tk = K.add("base", cyl(0.014, 0.01, 24), "black", bg); tk.rotation.x = Math.PI / 2; tk.position.set(0, -0.225, 0.058); }
  // neck bracket & tilt hinge (stationary)
  K.add("base", cyl(0.034, 0.03, 32), "black", bg).position.y = -0.06;
  const anchor = new THREE.Vector3(0.0, -0.075, -0.16);
  K.add("base", bar(new THREE.Vector3(0, -0.075, -0.02), anchor, 0.024, 0.014), "black", bg);
  K.add("base", cyl(0.013, 0.03, 16), "steel", bg).position.copy(anchor);
  // ---- head (oscillates)
  const head = new THREE.Group(); K.root.add(head);
  const knuckle = new THREE.Group(); knuckle.position.set(0, -0.05, -0.14); head.add(knuckle);
  for (const s of [-1, 1]) { const pl = K.add("base", rbox(0.012, 0.08, 0.05, 0.01), "black", knuckle); pl.position.set(s * 0.032, 0.01, 0); }
  const kn = K.add("base", cyl(0.02, 0.055, 24), "dark", knuckle); kn.rotation.z = Math.PI / 2;
  const ts = K.add("base", cyl(0.016, 0.014, 24), "knurl", knuckle); ts.rotation.z = Math.PI / 2; ts.position.x = 0.052;
  const tss = K.add("base", cyl(0.004, 0.03, 12), "steel", knuckle); tss.rotation.z = Math.PI / 2; tss.position.x = 0.04;
  // motor rear shell (translucent, vented)
  const mh = K.group("motorHousing", head, true);
  const mhg = lathe([[0.001, -0.31], [0.05, -0.305], [0.095, -0.28], [0.118, -0.22], [0.12, -0.12], [0.108, -0.06], [0.085, -0.035]], 72, 50); mhg.rotateX(Math.PI / 2); { const p = mhg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -p.getZ(i)); mhg.computeVertexNormals(); }
  // cutaway: remove the camera-facing (+x/+z) quarter so the stator, windings and oscillation gearbox are visible; shell has wall thickness
  { const prof = [[0.001, -0.31], [0.05, -0.305], [0.095, -0.28], [0.118, -0.22], [0.12, -0.12], [0.108, -0.06], [0.085, -0.035]];
    const inner = prof.map(([r, y]) => [Math.max(0.0005, r - 0.005), y]).reverse();
    const cg2 = latheArc66([...prof, ...inner], 72, Math.PI * 0.55, Math.PI * 1.45); cg2.rotateX(Math.PI / 2); { const p = cg2.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -p.getZ(i)); cg2.computeVertexNormals(); }
    const m = K.add("motorHousing", cg2, "clearPlastic", mh); m.material.color.set(0x39424f); m.material.opacity = 0.92; m.material.side = THREE.DoubleSide; m.material.depthWrite = true;
    // rear cooling intake slots on the back dome
    for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; if (a > Math.PI * 0.55 && a < Math.PI * 2.0) { const v = K.add("motorHousing", box(0.006, 0.004, 0.05), "dark", mh); v.position.set(Math.cos(a) * 0.1, Math.sin(a) * 0.1, -0.285 + Math.abs(Math.cos(a)) * 0.0); v.rotation.z = a; } }
    // front motor end bell flange ring with screws, joining housing to the guard
    const fb = K.add("motorHousing", lathe([[0.084, -0.04], [0.112, -0.04], [0.112, -0.028], [0.084, -0.028], [0.084, -0.04]], 64), "dark", mh); fb.rotation.x = Math.PI / 2;
    for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + Math.PI / 4; screw66(K, "motorHousing", mh, "steel", [Math.cos(a) * 0.098, Math.sin(a) * 0.098, -0.027], 0.005, 0.003, "z"); }
  }
  // ---- AC induction motor: laminated stator, windings, squirrel-cage rotor, bearings
  const sg = K.group("stator", head);
  const lam = slotRing(0.088, 0.046, 8, 0.012, 0.01);
  for (let i = 0; i < 12; i++) { const g = extrude(lam, 0.0042, 0); const m = K.add("stator", g, "dark", sg); m.position.z = -0.168 + i * 0.0048; }
  const coils = [];
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + TAU / 32; const c = K.add("stator", new THREE.TorusGeometry(0.014, 0.0065, 10, 24), "copper", sg); c.position.set(Math.cos(a) * 0.058, Math.sin(a) * 0.058, -0.14); c.rotation.set(0, Math.PI / 2, a); c.scale.set(1.9, 1, 1); coils.push(c);
    for (const z of [-0.176, -0.104]) { const e = K.add("stator", new THREE.TorusGeometry(0.012, 0.005, 8, 16, Math.PI), "copper", sg); e.position.set(Math.cos(a) * 0.058, Math.sin(a) * 0.058, z); e.rotation.z = a; coils.push(e); } }
  for (const z of [-0.205, -0.075]) { const b = cyl(0.022, 0.022, 32); b.rotateX(Math.PI / 2); K.add("stator", b, "brass", sg).position.z = z; const br = cyl(0.05, 0.006, 32); br.rotateX(Math.PI / 2); for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU + 0.5; K.add("stator", bar(new THREE.Vector3(Math.cos(a) * 0.02, Math.sin(a) * 0.02, z), new THREE.Vector3(Math.cos(a) * 0.085, Math.sin(a) * 0.085, z), 0.008, 0.005), "dark", sg); } }
  const shG = K.group("shaft", head); const spin = new THREE.Group(); shG.add(spin);
  const shaft = cyl(0.0065, 0.42, 20); shaft.rotateX(Math.PI / 2); K.add("shaft", shaft, "steel", spin).position.z = -0.08;
  const rc = cyl(0.043, 0.06, 48); rc.rotateX(Math.PI / 2); K.add("shaft", rc, "steel", spin).position.z = -0.14;
  for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU; const b2 = K.add("shaft", box(0.005, 0.004, 0.064), "white", spin); b2.position.set(Math.cos(a) * 0.043, Math.sin(a) * 0.043, -0.14); b2.rotation.set(0, 0.12, a); b2.material.color.set(0xd0d6de); }
  for (const z of [-0.172, -0.108]) { const er = K.add("shaft", new THREE.TorusGeometry(0.039, 0.005, 10, 40), "white", spin); er.position.z = z; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; const f = K.add("shaft", box(0.012, 0.003, 0.01), "white", spin); f.position.set(Math.cos(a) * 0.03, Math.sin(a) * 0.03, z + (z < -0.14 ? -0.006 : 0.006)); f.rotation.z = a; } }
  // ---- sculpted blades + knurled spinner
  const blG = K.group("blades", head); const blades = new THREE.Group(); blades.position.z = 0.055; blG.add(blades);
  const bg5 = bladeGeo({ rIn: 0.035, rOut: 0.275, c0: 0.06, c1: 0.2, p0: 0.75, p1: 0.32, sweep: 0.55, thick: 0.005, camber: 0.05, rake: 0.012 });
  for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(bg5, K.mat("blades", "clearPlastic")); b.material.color.set(0x6fc6f6); b.material.opacity = 0.88; b.material.side = THREE.DoubleSide; b.material.depthWrite = true; b.userData.part = "blades"; b.rotation.z = (i / 5) * TAU; blades.add(b); K.parts.blades.meshes.push(b); }
  const hub = lathe([[0.001, -0.03], [0.042, -0.03], [0.045, -0.02], [0.045, 0.012], [0.04, 0.02], [0.001, 0.022]], 48); hub.rotateX(Math.PI / 2); { const p = hub.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -p.getZ(i)); hub.computeVertexNormals(); }
  K.add("blades", hub, "blue", blades);
  const nut = lathe([[0.001, 0.02], [0.026, 0.02], [0.028, 0.035], [0.024, 0.05], [0.012, 0.058], [0.001, 0.06]], 48); nut.rotateX(Math.PI / 2); { const p = nut.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -p.getZ(i)); nut.computeVertexNormals(); }
  K.add("blades", nut, "knurl", blades);
  // ---- refined dished guards
  const gg = K.group("guard", head, true), R = 0.315;
  const zf = (r) => 0.115 + 0.085 * (1 - (r / R) ** 2), zr = (r) => -0.005 - 0.07 * (1 - (r / R) ** 2);
  K.add("guard", new THREE.TorusGeometry(R + 0.004, 0.009, 12, 128), "wire", gg).position.z = 0.055;
  for (const z of [0.115, -0.005]) K.add("guard", new THREE.TorusGeometry(R, 0.004, 8, 128), "wire", gg).position.z = z;
  K.add("guard", cyl(R + 0.004, 0.12, 128, R + 0.004, true), "wire", gg).visible = false;
  for (const r of [0.08, 0.13, 0.18, 0.23, 0.28]) { K.add("guard", new THREE.TorusGeometry(r, 0.0018, 6, 96), "wire", gg).position.z = zf(r); if (r > 0.12) K.add("guard", new THREE.TorusGeometry(r, 0.0018, 6, 96), "wire", gg).position.z = zr(r); }
  for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU, c = Math.cos(a), s = Math.sin(a), fp = [], rp = [];
    for (let k = 0; k <= 8; k++) { const r = lerp(R, 0.052, k / 8); fp.push([r * c, r * s, zf(r)]); }
    for (let k = 0; k <= 6; k++) { const r = lerp(R, 0.11, k / 6); rp.push([r * c, r * s, zr(r)]); }
    K.add("guard", tube(fp, 0.0014, 16), "wire", gg); K.add("guard", tube(rp, 0.0014, 12), "wire", gg); }
  for (const z of [0.055]) for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.4; const cl = K.add("guard", box(0.018, 0.012, 0.13), "wire", gg); cl.position.set(Math.cos(a) * (R + 0.012), Math.sin(a) * (R + 0.012), z); cl.rotation.z = a; }
  { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"); const gr = x.createRadialGradient(128, 128, 20, 128, 128, 128); gr.addColorStop(0, "#3a7be0"); gr.addColorStop(1, "#173a78"); x.fillStyle = gr; x.beginPath(); x.arc(128, 128, 128, 0, TAU); x.fill(); x.strokeStyle = "#dfe6ef"; x.lineWidth = 10; x.beginPath(); x.arc(128, 128, 112, 0, TAU); x.stroke(); x.fillStyle = "#fff"; x.font = "bold 70px Arial"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("M3D", 128, 132);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const med = new THREE.Mesh(new THREE.CircleGeometry(0.052, 64), new THREE.MeshPhysicalMaterial({ map: tx, roughness: 0.3, clearcoat: 1, transparent: true })); med.position.z = zf(0.05) + 0.004; med.userData.part = "guard"; gg.add(med); K.parts.guard.meshes.push(med); med.material.userData.housing = true; med.material.userData.hk = 3; K.housing.push(med.material); }
  // ---- gearbox: helical worm + spoked worm wheel in translucent housing
  const gb = K.group("gearbox", head);
  const worm = new THREE.Group(); worm.position.z = -0.27; gb.add(worm);
  const wg = thread(0.011, 0.055, 0.011, 0.007); wg.rotateX(Math.PI / 2); K.add("gearbox", wg, "steel", worm);
  const wheel = new THREE.Group(); wheel.position.set(0.09, 0, -0.27); gb.add(wheel);
  const wgg = gear(36, 0.0045, 0.012, { hole: 0.005, windows: 5 }); wgg.rotateX(Math.PI / 2); K.add("gearbox", wgg, "brass", wheel);
  K.add("gearbox", cyl(0.012, 0.022, 24), "brass", wheel);
  K.add("gearbox", cyl(0.005, 0.16, 12), "steel", wheel).position.y = -0.06;
  const gh = K.add("gearbox", rbox(0.2, 0.06, 0.09, 0.015), "clearPlastic", gb); gh.position.set(0.055, 0, -0.27); gh.rotation.x = Math.PI / 2; gh.material.opacity = 0.28; gh.material.color.set(0xcfe6ff);
  // ---- crank & linkage
  const cg = K.group("crank", head);
  const crank = new THREE.Group(); crank.position.set(0.09, -0.12, -0.27); cg.add(crank);
  const cs = new THREE.Shape(); cs.absarc(0, 0, 0.016, Math.PI / 2, Math.PI * 1.5, false); cs.absarc(0.06, 0, 0.011, -Math.PI / 2, Math.PI / 2, false); cs.closePath(); const csg = extrude(cs, 0.008, 0.002, 16); csg.rotateX(Math.PI / 2); K.add("crank", csg, "steel", crank);
  const cpin = new THREE.Object3D(); cpin.position.set(0.06, -0.014, 0); crank.add(cpin);
  K.add("crank", cyl(0.006, 0.026, 16), "brass", crank).position.set(0.06, -0.01, 0);
  const link = K.add("crank", cyl(0.0055, 1, 12), "steel", cg);
  const eyeA = K.add("crank", new THREE.TorusGeometry(0.009, 0.003, 8, 20), "steel", cg); eyeA.rotation.x = Math.PI / 2; const eyeB = K.add("crank", new THREE.TorusGeometry(0.009, 0.003, 8, 20), "steel", cg); eyeB.rotation.x = Math.PI / 2;
  // ---- ribbed clutch knob
  const kg = K.group("knob", head), kp = new THREE.Group(); kp.position.set(0.09, 0, -0.27); kg.add(kp);
  K.add("knob", cyl(0.0055, 0.13, 12), "steel", kp).position.y = 0.08;
  K.add("knob", lathe([[0.001, 0.13], [0.02, 0.13], [0.024, 0.14], [0.024, 0.17], [0.02, 0.18], [0.001, 0.182]], 48), "orange", kp);
  for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; const rb = K.add("knob", box(0.004, 0.032, 0.004), "orange", kp); rb.position.set(Math.cos(a) * 0.025, 0.155, Math.sin(a) * 0.025); rb.rotation.y = -a; }
  // ---- airflow (v19: 6-step 36 s loop)
  let fnPh = 0;
  for (const [x, y] of [[0.17, 0.07], [-0.17, 0.07], [0.12, -0.14], [-0.12, -0.14], [0, 0.19], [0, -0.03]]) K.flow({ pts: [[x * 0.9, y * 0.9, 0.13], [x, y, 0.45], [x * 1.1, y * 1.1, 0.9]], c0: 0x9fdcff, c1: 0xe8f8ff, n: 9, speed: 0.55, size: 0.026, parent: head, active: () => (fnPh >= 1 ? 1 : 0) });
  const lb = [
    mkLabel66(K.root, "1 AC MOTOR SPINS SHAFT", "#ff9820", 0.0, 0.52, 0.05, 0.42),
    mkLabel66(K.root, "2 ANGLED BLADES PUSH AIR", "#5fb8ff", 0.0, 0.52, 0.05, 0.44),
    mkLabel66(K.root, "3 WORM GEAR 300:1", "#eab308", 0.0, 0.52, 0.05, 0.38),
    mkLabel66(K.root, "4 CRANK PIN CIRCLES", "#3ae07a", 0.0, 0.52, 0.05, 0.38),
    mkLabel66(K.root, "5 LINK SWEEPS HEAD ↔", "#3ae07a", 0.0, 0.52, 0.05, 0.42),
    mkLabel66(K.root, "6 CLUTCH KNOB UP: FIXED", "#e05a5a", 0.0, 0.52, 0.05, 0.42),
  ];
  const hud = makeFanHud();
  const CAMS = [
    [[0, 0.2, -0.04], 0.48, [1.5, 0.6, -1.2]],
    [[0, 0.2, 0.22], 0.65, [0.9, 0.3, 1.4]],
    [[0.08, 0.18, -0.26], 0.36, [1.6, 0.7, -1.2]],
    [[0.08, 0.08, -0.26], 0.38, [1.5, 0.4, -1.3]],
    [[0, 0.18, 0.0], 0.72, [0.6, 0.65, 1.4]],
    [[0.09, 0.28, -0.27], 0.40, [1.4, 0.7, -1.2]],
  ];
  const Y = new THREE.Vector3(0, 1, 0), tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();
  let ang = 0;
  return { K, closeup: "stator", closeDir: [2.6, 1.1, -2.4], steps: FN_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { guard: [0, 0, 0.35], blades: [0, 0, 0.22], motorHousing: [0, 0.2, -0.14], stator: [0, 0, -0.03], shaft: [0, 0, 0.09], gearbox: [0.16, 0, -0.22], crank: [0.16, -0.13, -0.22], knob: [0.16, 0.2, -0.22], base: [0, -0.22, 0] },
    animate(t, dt) {
      const p = ((t % FN_T) + FN_T) % FN_T, ph = stepIdx(FN_STEPS, p); fnPh = ph;
      const s = ph === 0 ? sm(p / 3.5) : 1; ang += dt * s * 28; blades.rotation.z = -ang; spin.rotation.z = -ang; worm.rotation.z = -ang;
      coils.forEach((c) => { const m = c.material; if (!m.userData.hl) { m.emissive.set(0xff6a20); m.emissiveIntensity = 0.18 * s; } });
      const clutchUp = ph === 5 ? sm((p - 30.5) / 1.5) : 0;
      kp.position.y = clutchUp * 0.045;
      const wa = (ph >= 3 && ph <= 4) ? (p - 18) * 1.15 : (ph === 2 ? (p - 12) * 0.55 : 0);
      wheel.rotation.y = wa; crank.rotation.y = wa;
      head.rotation.y = (ph >= 3 && ph <= 4) ? 0.58 * Math.sin(wa) : 0;
      head.updateMatrixWorld(true);
      cpin.getWorldPosition(tmpA); tmpB.copy(anchor); bg.localToWorld(tmpB);
      const a = cg.worldToLocal(tmpA.clone()), b = cg.worldToLocal(tmpB.clone());
      link.position.copy(a).add(b).multiplyScalar(0.5); link.scale.set(1, a.distanceTo(b), 1); link.quaternion.setFromUnitVectors(Y, b.clone().sub(a).normalize());
      eyeA.position.copy(a); eyeB.position.copy(b);
      fadeLb2(lb, ph); fitLabels66(lb, ph);
      hud.draw(p);
    } };
}

// =============== Hair dryer (v2.1 refined) ===============
export function buildDryer() {
  const K = new Kit(), toX = (g) => { g.rotateZ(-Math.PI / 2); return g; };
  const hg = K.group("housing", K.root, true);
  // cutaway barrel: camera-facing half removed, real wall thickness, moulded seam ribs
  { const prof = [[0.1, -0.345], [0.114, -0.325], [0.119, -0.28], [0.118, -0.2], [0.112, 0.1], [0.102, 0.2], [0.098, 0.25]];
    const inner = prof.map(([r, y]) => [r - 0.005, y]).reverse();
    const bg2 = latheArc66([...prof, ...inner], 96, Math.PI * 0.05, Math.PI * 1.15); toX(bg2);
    const m = K.add("housing", bg2, "clearPlastic", hg); m.material.color.set(0xd9556a); m.material.opacity = 0.95; m.material.side = THREE.DoubleSide; m.material.depthWrite = true;
    for (const x of [-0.33, 0.235]) { const rb = K.add("housing", latheArc66([[0.112, -0.004], [0.121, -0.004], [0.121, 0.004], [0.112, 0.004]], 64, Math.PI * 0.05, Math.PI * 1.15), "dark", hg); toX(rb.geometry); rb.position.x = x; rb.material.side = THREE.DoubleSide; }
    // internal air-guide ribs moulded into the barrel
    for (let k = 0; k < 5; k++) { const a = Math.PI * (1.25 + k * 0.2); const rib = K.add("housing", box(0.36, 0.003, 0.012), "dark", hg); rib.position.set(-0.04, Math.sin(a) * 0.108, Math.cos(a) * 0.108); rib.rotation.x = -a; }
  }
  const hp = [[-0.085, -0.06, 0], [-0.11, -0.2, 0], [-0.14, -0.34, 0], [-0.168, -0.47, 0]];
  const { g: hgeo, curve: hcurve } = taperTube(hp, (u) => 0.052 - 0.014 * Math.sin(u * Math.PI * 0.9) + 0.006 * u * u, 0.78);
  { const m = K.add("housing", hgeo, "clearPlastic", hg); m.material.color.set(0xd9556a); m.material.opacity = 0.8; m.material.side = THREE.DoubleSide; }
  const col = new THREE.TorusGeometry(0.05, 0.012, 12, 48); const cm = K.add("housing", col, "glass", hg, 0xffe4d0); cm.position.set(-0.085, -0.075, 0); cm.rotation.x = Math.PI / 2; cm.scale.set(1, 0.8, 1);
  // strain-relief boot + cord
  const bootG = new THREE.Group(); const end = hcurve.getPointAt(1), dir = hcurve.getTangentAt(1); bootG.position.copy(end); bootG.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().negate()); bootG.rotateX(Math.PI); hg.add(bootG);
  const bootPts = []; for (let i = 0; i <= 40; i++) { const u = i / 40; bootPts.push([lerp(0.03, 0.011, u) + 0.004 * (Math.sin(u * TAU * 6) > 0 ? 1 : 0), -u * 0.09]); }
  K.add("housing", lathe(bootPts, 32), "black", bootG);
  const cordEnd = end.clone().addScaledVector(dir, 0.09);
  K.add("housing", tube([cordEnd.toArray(), [cordEnd.x - 0.01, cordEnd.y - 0.08, 0.03], [cordEnd.x + 0.06, cordEnd.y - 0.15, 0.08], [cordEnd.x + 0.16, cordEnd.y - 0.17, 0.1]], 0.0085), "black", hg);
  // rear grille
  const gr = K.group("grille");
  const bz = new THREE.TorusGeometry(0.106, 0.008, 12, 72); bz.rotateY(Math.PI / 2); K.add("grille", bz, "steel", gr).position.x = -0.348;
  // honeycomb intake: hexagonal cells in rings
  { const hex = (cy, cz, r) => { const pts = []; for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU + Math.PI / 6; pts.push([-0.35, cy + Math.sin(a) * r, cz + Math.cos(a) * r]); } pts.push(pts[0]); K.add("grille", tube(pts, 0.0014, 12), "steel", gr); };
    hex(0, 0, 0.011);
    for (const [ring, n] of [[0.021, 6], [0.042, 12], [0.063, 18], [0.084, 24]]) for (let i = 0; i < n; i++) { const a = (i / n) * TAU; hex(Math.sin(a) * ring, Math.cos(a) * ring, 0.0105); }
    const rim = K.add("grille", lathe([[0.094, -0.006], [0.1, -0.006], [0.1, 0.006], [0.094, 0.006], [0.094, -0.006]], 64), "dark", gr); toX(rim.geometry); rim.position.x = -0.35;
  }
  K.add("grille", toX(cyl(0.014, 0.006, 32)), "dark", gr).position.x = -0.35;
  // sculpted mixed-flow impeller
  const impG = K.group("impeller"); const imp = new THREE.Group(); imp.position.x = -0.295; impG.add(imp);
  const nose = lathe([[0.001, -0.04], [0.012, -0.036], [0.022, -0.026], [0.028, -0.01], [0.03, 0.01], [0.03, 0.02], [0.001, 0.02]], 48, 30); toX(nose); K.add("impeller", nose, "white", imp);
  const bgeo = bladeGeo({ rIn: 0.026, rOut: 0.088, c0: 0.03, c1: 0.042, p0: 1.0, p1: 0.62, sweep: 0.5, thick: 0.0035, camber: 0.06 });
  bgeo.rotateY(Math.PI / 2);
  for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(bgeo, K.mat("impeller", "white")); b.material.side = THREE.DoubleSide; b.userData.part = "impeller"; b.rotation.x = (i / 9) * TAU; imp.add(b); K.parts.impeller.meshes.push(b); }
  K.add("impeller", toX(cyl(0.092, 0.012, 64, 0.092, true)), "white", imp).material.side = THREE.DoubleSide; imp.children.at(-1).position.x = 0.012;
  // detailed DC motor
  const mg = K.group("motor"); const rot = new THREE.Group(); mg.add(rot);
  K.add("motor", toX(cyl(0.038, 0.07, 48)), "steel", mg).position.x = -0.215;
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; const v = K.add("motor", box(0.022, 0.004, 0.009), "black", mg); v.position.set(-0.235, Math.sin(a) * 0.0385, Math.cos(a) * 0.0385); v.rotation.x = -a; }
  K.add("motor", toX(lathe([[0.001, 0.0], [0.036, 0.0], [0.038, 0.004], [0.034, 0.016], [0.018, 0.022], [0.001, 0.022]], 40)), "black", mg).position.x = -0.18;
  for (const s of [-1, 1]) { const tab = K.add("motor", box(0.012, 0.012, 0.004), "copper", mg); tab.position.set(-0.162, 0.022 * s, 0.02); }
  K.add("motor", toX(cyl(0.011, 0.01, 24)), "brass", mg).position.x = -0.255;
  K.add("motor", toX(cyl(0.0035, 0.09, 12)), "steel", rot).position.x = -0.26;
  for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU + 0.3; K.add("motor", bar(new THREE.Vector3(-0.215, Math.sin(a) * 0.038, Math.cos(a) * 0.038), new THREE.Vector3(-0.215, Math.sin(a) * 0.112, Math.cos(a) * 0.112), 0.008, 0.005), "black", mg); }
  // notched mica cross frame + nichrome coil + ceramic standoffs
  const ht = K.group("heater");
  const ms = new THREE.Shape(); const L0 = -0.14, L1 = 0.16, hh = 0.084, nN = 44; ms.moveTo(L0, -hh);
  for (let i = 0; i <= nN; i++) { const x = lerp(L0, L1, i / nN); ms.lineTo(x, -hh + (i % 2 ? 0.008 : 0)); } ms.lineTo(L1, hh);
  for (let i = nN; i >= 0; i--) { const x = lerp(L0, L1, i / nN); ms.lineTo(x, hh - (i % 2 ? 0.008 : 0)); } ms.closePath();
  for (const r of [0, Math.PI / 2]) { const m = K.add("heater", extrude(ms, 0.003, 0), "clearPlastic", ht); m.material.color.set(0xd8b878); m.material.opacity = 0.7; m.rotation.x = r; }
  const coil = K.add("heater", toX(helix(0.078, 0.3, 44, 0.0024)), "tungsten", ht); coil.position.x = -0.14;
  const coil2 = K.add("heater", toX(helix(0.05, 0.28, 34, 0.0021)), "tungsten", ht); coil2.position.x = -0.13; coil2.material = coil.material;
  for (const x of [-0.15, 0.17]) for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + Math.PI / 4; const sd = K.add("heater", toX(cyl(0.007, 0.016, 16)), "white", ht); sd.position.set(x, Math.sin(a) * 0.09, Math.cos(a) * 0.09); }
  const glow = new THREE.PointLight(0xff6a20, 0, 0.9, 1.5); glow.position.x = 0.01; ht.add(glow);
  // bimetal thermostat + thermal fuse
  const tg = K.group("thermostat"); const strip = new THREE.Group(); strip.position.set(0.17, 0.093, 0); tg.add(strip);
  K.add("thermostat", box(0.03, 0.01, 0.026), "white", tg).position.set(0.165, 0.098, 0);
  // bimetal snap-disc thermal cutoff in a ceramic holder, with contact terminals
  { const disc = K.add("thermostat", lathe([[0.0, 0.0], [0.014, 0.0], [0.0145, 0.0015], [0.0, 0.0022]], 32), "steel", tg); disc.rotation.x = Math.PI / 2; disc.position.set(0.2, 0.07, 0.062);
    const hold = K.add("thermostat", lathe([[0.0145, -0.003], [0.018, -0.003], [0.018, 0.004], [0.0145, 0.004]], 32), "white", tg); hold.rotation.x = Math.PI / 2; hold.position.set(0.2, 0.07, 0.062);
    for (const s of [-1, 1]) { const t = K.add("thermostat", box(0.004, 0.012, 0.003), "brass", tg); t.position.set(0.2 + s * 0.02, 0.07, 0.06); }
    rod66(K, "thermostat", [0.2, 0.07, 0.062], [0.2, 0.07, 0.1], 0.003, "white", tg, 8);
    rod66(K, "thermostat", [0.2, 0.07, 0.1], [0.2, 0.11, 0.105], 0.003, "white", tg, 8); }
  K.add("thermostat", box(0.07, 0.003, 0.014), "brass", strip).position.set(0.035, 0.0015, 0);
  K.add("thermostat", box(0.07, 0.003, 0.014), "steel", strip).position.set(0.035, -0.0015, 0);
  const cb = K.add("thermostat", new THREE.SphereGeometry(0.0055, 16, 10), "steel", strip); cb.position.set(0.066, -0.005, 0); cb.scale.y = 0.5;
  K.add("thermostat", box(0.014, 0.006, 0.014), "white", tg).position.set(0.236, 0.085, 0);
  const fuse = K.add("thermostat", toX(cyl(0.006, 0.026, 20)), "white", tg); fuse.position.set(0.12, 0.094, 0.03);
  for (const s of [-1, 1]) K.add("thermostat", toX(cyl(0.0012, 0.02, 6)), "steel", tg).position.set(0.12 + s * 0.022, 0.094, 0.03);
  // concentrator nozzle with inner lip
  const ng = K.group("nozzle"); const nzg = lathe([[0.104, -0.01], [0.106, 0.0], [0.104, 0.03], [0.088, 0.08], [0.068, 0.135], [0.062, 0.15], [0.058, 0.152], [0.06, 0.14], [0.084, 0.08], [0.1, 0.025], [0.099, -0.01]], 72, 60);
  { const p = nzg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = clamp(y / 0.15, 0, 1); p.setZ(i, p.getZ(i) * lerp(1, 0.38, k)); p.setX(i, p.getX(i) * lerp(1, 1.25, k)); } nzg.computeVertexNormals(); } toX(nzg);
  const nm = K.add("nozzle", nzg, "dark", ng); nm.position.x = 0.245; nm.material.side = THREE.DoubleSide;
  // switches: recessed bezels, pivoted contoured rockers, brass tabs + internal wiring
  const swg = K.group("switches"), sws = [];
  [0.28, 0.5].forEach((u, i) => {
    const P = hcurve.getPointAt(u), T = hcurve.getTangentAt(u), rr = 0.052 - 0.014 * Math.sin(u * Math.PI * 0.9) + 0.006 * u * u;
    const base = new THREE.Group(); base.position.set(P.x, P.y, rr * 0.78 - 0.004); base.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), T); swg.add(base);
    K.add("switches", rbox(0.034, 0.058, 0.01, 0.008), "black", base);
    const pv = new THREE.Group(); pv.position.z = 0.006; base.add(pv); sws.push(pv);
    K.add("switches", bentBox(0.026, 0.05, 0.008, 0.004), i ? "red" : "blue", pv).position.z = 0.003;
    const ax = K.add("switches", cyl(0.003, 0.03, 10), "steel", pv); ax.rotation.z = Math.PI / 2;
    for (const s of [-1, 1]) { const tab = K.add("switches", box(0.006, 0.014, 0.003), "brass", base); tab.position.set(s * 0.01, 0, -0.012); }
  });
  { // cool-shot button on the inner face of the handle
    const u = 0.14, P = hcurve.getPointAt(u), rr = 0.052 - 0.014 * Math.sin(u * Math.PI * 0.9) + 0.006 * u * u;
    const bz = K.add("switches", cyl(0.014, 0.006, 24), "dark", swg); bz.rotation.z = Math.PI / 2; bz.position.set(P.x + rr * 0.95, P.y, 0);
    const bt = K.add("switches", lathe([[0.0, 0.0], [0.011, 0.0], [0.011, 0.008], [0.008, 0.011], [0.0, 0.011]], 24), "blue", swg); bt.rotation.z = -Math.PI / 2; bt.position.set(P.x + rr * 0.95 + 0.003, P.y, 0);
  }
  const swP = [0.28, 0.5].map((u) => hcurve.getPointAt(u)), Pj = hcurve.getPointAt(0.72);
  // wiring: common feed -> (parallel) speed branch to the motor and heat branch to the coil
  const wireC = [cordEnd.toArray(), [end.x, end.y, 0.01], [Pj.x, Pj.y, 0.012]];
  const wireH = [[Pj.x, Pj.y, 0.012], [swP[1].x + 0.006, swP[1].y, 0.022], [swP[0].x + 0.012, swP[0].y, -0.016], [-0.09, -0.035, -0.012], [-0.11, -0.012, 0.035], [-0.135, 0.0, 0.078]];
  const wireM = [[Pj.x - 0.004, Pj.y, 0.012], [swP[1].x - 0.008, swP[1].y, -0.022], [swP[0].x - 0.004, swP[0].y, 0.024], [-0.09, -0.02, 0.036], [-0.125, -0.045, 0.03], [-0.15, -0.01, 0.025], [-0.162, 0.022, 0.02]];
  const wireB = [cordEnd.toArray(), [end.x + 0.005, end.y, -0.01], [swP[1].x + 0.006, swP[1].y, -0.015], [-0.1, -0.04, -0.02], [-0.14, -0.06, -0.03], [-0.155, -0.075, 0.0]];
  K.add("switches", tube(wireC, 0.0036, 40), "red", swg); K.add("switches", tube(wireH, 0.0035, 80), "red", swg); K.add("switches", tube(wireB, 0.0035, 80), "black", swg); K.add("switches", tube(wireM, 0.0032, 80), "blue", swg);
  K.add("switches", tube([[-0.155, -0.075, 0.0], [-0.15, -0.078, 0.0], [-0.14, -0.078, 0.0]], 0.003, 8), "black", swg);
  // ---- mode state (cold / warm / hot) ----
  let ang = 0, g = 0, mode = "hot", lvlT = 1, redT = -0.22, redS = -0.22, tsS = 1, bsS = 1;
  const cCold = new THREE.Color(0x38bdf8), cAmber = new THREE.Color(0xfbbf24), cAmber2 = new THREE.Color(0xfb923c), cOrange = new THREE.Color(0xf97316), cRed = new THREE.Color(0xef4444), hotC = new THREE.Color();
  const warmE = new THREE.Color(0xff9a3a), hotE = new THREE.Color(0xff4a1a), heatCur = new THREE.Color();
  const hotness = () => clamp((g - 0.45) / 0.55, 0, 1), presence = () => clamp(g / 0.45, 0, 1);
  const air = (u, c) => {
    const hn = hotness(), k = sm((u - 0.4) / 0.2) * presence();
    hotC.copy(cAmber).lerp(cAmber2, clamp((u - 0.6) / 0.4, 0, 1) * 0.7 * (1 - hn)).lerp(cOrange, hn).lerp(cRed, clamp((u - 0.65) / 0.35, 0, 1) * hn * 0.85);
    c.copy(cCold).lerp(hotC, k);
  };
  let drAir = 1, drHeatOn = 0;
  for (const [y, z] of [[0.045, 0.03], [-0.045, -0.03], [0.0, 0.055], [0.035, -0.05]]) K.flow({ pts: [[-0.62, y, z], [-0.36, y, z], [-0.25, y * 1.4, z * 1.4], [0.0, y * 0.9, z * 0.9], [0.3, y * 0.6, z * 0.35], [0.42, y * 0.5, z * 0.2], [0.75, y * 0.6, z * 0.3]], c0: 0x38bdf8, n: 20, speed: 0.6, size: 0.022, colorAt: air, active: () => drAir });
  const lift = (w) => w.map((p) => [p[0], p[1], p[2] + 0.012]);
  K.flow({ pts: lift(wireC), c0: 0xffe066, n: 8, speed: 0.25, size: 0.017, active: () => 1 });
  K.flow({ pts: lift(wireM), c0: 0xffe066, n: 14, speed: 0.25, size: 0.016, active: () => 1 });
  K.flow({ pts: lift(wireH), c0: 0xffc040, n: 14, speed: 0.25, size: 0.017, colorAt: (u, c) => c.copy(warmE).lerp(hotE, hotness()).lerp(cAmber, 0.25 * (1 - hotness())), active: () => drHeatOn });
  const setMode = (m) => { mode = m; lvlT = m === "cold" ? 0 : m === "warm" ? 0.45 : 1; redT = m === "cold" ? 0.22 : m === "warm" ? 0 : -0.22; };
  const hud = makeDryerHud();
  const lb = [
    mkLabel66(K.root, "① Cool air intake", "#38bdf8", 0.0, 0.27, 0.05, 0.34),
    mkLabel66(K.root, "② Mica barrel flow", "#60a5fa", 0.0, 0.27, 0.05, 0.35),
    mkLabel66(K.root, "③ Nichrome glows", "#ff6b35", 0.0, 0.27, 0.05, 0.35),
    mkLabel66(K.root, "④ Air absorbs heat", "#fb923c", 0.0, 0.27, 0.05, 0.35),
    mkLabel66(K.root, "⑤ Nozzle jet 95°C", "#ef4444", 0.0, 0.27, 0.05, 0.35),
    mkLabel66(K.root, "⑥ Bimetal cutoff!", "#f59e0b", 0.0, 0.27, 0.05, 0.35),
  ];
  const CAMS = [
    [[-0.28, 0.0, 0], 0.62, [-1.4, 0.6, 1.5]],
    [[-0.08, 0.0, 0], 0.72, [0.4, 0.5, 1.8]],
    [[0.04, 0.0, 0], 0.58, [0.7, 0.55, 1.6]],
    [[0.10, 0.0, 0], 0.68, [0.9, 0.5, 1.7]],
    [[0.30, 0.0, 0], 0.68, [1.5, 0.5, 1.5]],
    [[0.06, 0.06, 0.04], 0.56, [0.6, 0.8, 1.5]],
  ];
  return { K, setMode, closeup: "heater", steps: DR_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { housing: [0, 0, -0.35], grille: [-0.25, 0, 0], impeller: [-0.17, 0, 0.12], motor: [-0.08, 0, 0.22], heater: [0.05, 0.22, 0.1], thermostat: [0.12, 0.32, 0.18], nozzle: [0.3, 0, 0], switches: [-0.05, -0.08, 0.3] },
    animate(t, dt) {
      const k = dt > 0 ? dt : 1 / 60;
      const p = ((t % DR_T) + DR_T) % DR_T, ph = stepIdx(DR_STEPS, p);
      redS += (redT - redS) * Math.min(1, k * 8);
      sws[0].rotation.x = -0.22; sws[1].rotation.x = redS;
      const fanSpd = ph === 0 ? sm(p / 2.2) : ph === 5 ? 0.35 : 1;
      ang += dt * fanSpd * 42; imp.rotation.x = ang; rot.rotation.x = ang;
      drAir = ph === 0 ? sm(p / 2.0) : ph === 5 ? 0.32 : 1;
      const cut = ph === 5 && p >= 32.6;
      const heatStep = ph >= 2 && !cut;
      const target = heatStep ? (ph === 2 ? sm((p - 12) / 3.5) : 1) * lvlT : (cut ? 0.08 * lvlT : 0);
      g += (target - g) * Math.min(1, k * 4.5);
      drHeatOn = heatStep ? clamp(g * 1.15, 0, 1) : 0;
      const m = coil.material; if (!m.userData.hl) { m.emissive.copy(warmE).lerp(hotE, hotness()); m.emissiveIntensity = g * 6; }
      glow.intensity = g * 1.6; glow.color.copy(warmE).lerp(hotE, hotness());
      const bend = cut ? 1 : ph === 5 ? 0.35 + 0.65 * sm((p - 30) / 2.6) : ph >= 2 ? 0.22 * lvlT : 0;
      strip.rotation.z = -0.18 * clamp(bend, 0, 1);
      fadeLb2(lb, ph); fitLabels66(lb, ph);
      hud.draw(p);
    } };
}
