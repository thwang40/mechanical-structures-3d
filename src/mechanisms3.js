import * as THREE from "three";
import { Kit, extrude, helix, lathe, cyl, box, bar, tube, rbox, glowSprite, sm, lerp, clamp, TAU } from "./mechanisms.js";
import { stepIdx, TT_T, TT_STEPS, toiletLevel, makeToiletHud, MF_T, MF_STEPS, faucetState, makeFaucetHud, CB_T, CB_STEPS, makeBreakerHud, TS_T, TS_STEPS, makeToasterHud, RC_T, RC_STEPS, riceTemp, makeRiceHud, CP_T, CP_STEPS, compAngle, makeCompressorHud } from "./medviz.js";
function mkLabel3(parent, text, color, x, y, z, w = 0.32) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 96; const g = c.getContext("2d");
  g.fillStyle = "rgba(10,16,28,0.82)"; g.strokeStyle = color; g.lineWidth = 6; g.beginPath(); g.roundRect(4, 4, 248, 88, 22); g.fill(); g.stroke();
  g.fillStyle = color; let fs = 42; g.font = "bold 42px system-ui, sans-serif"; while (g.measureText(text).width > 226 && fs > 18) { fs -= 2; g.font = "bold " + fs + "px system-ui, sans-serif"; } g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 128, 50);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, depthTest: false })); s.scale.set(w, w * 0.375, 1); s.position.set(x, y, z); s.renderOrder = 31; s.raycast = () => {}; parent.add(s); return s;
}
const fadeLb3 = (arr, ph) => arr.forEach((l, i) => { if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18; else l.material.opacity = 0; });

// ---------- shared helpers ----------
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const toX = (g) => { g.rotateZ(-Math.PI / 2); return g; };
const toZ = (g) => { g.rotateX(Math.PI / 2); return g; };
function waterMat(K, id, color = 0x3aa0ff, op = 0.38) { const m = K.mat(id, "clearPlastic"); m.color.set(color); m.opacity = op; m.roughness = 0.05; return m; }
function ringGeo(rOut, rIn, h, seg = 48) { return lathe([[rIn, -h / 2], [rOut, -h / 2], [rOut, h / 2], [rIn, h / 2], [rIn, -h / 2]], seg); }
function zigzag(x0, x1, y0, y1, n, z) { const p = []; for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); p.push([x, i % 2 ? y1 : y0, z]); } return p; }
// place a chain of links between two points with some slack
function layChain(links, a, b, slack) {
  const n = links.length; const mid = a.clone().lerp(b, 0.5); const sag = Math.max(0, slack - a.distanceTo(b)) * 0.5;
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; const p = a.clone().lerp(b, u); p.x += Math.sin(u * Math.PI) * sag; links[i].position.copy(p); const nx = (i + 1 < n) ? a.clone().lerp(b, (i + 1.5) / n) : b; links[i].lookAt(nx); links[i].rotateZ(i % 2 ? Math.PI / 2 : 0); }
  return mid;
}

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

// =============== Toilet flush tank ===============
export function buildToiletTank() {
  const K = new Kit();
  const W = 0.52, H = 0.44, D = 0.22;
  const tg = K.group("tank", K.root, true);
  // glazed vitreous-china cistern: back wall, both side walls and floor; front wall removed as the cutaway
  const china = (m) => { m.material = m.material.clone(); m.material.color.set(0xf4f1ea); m.material.opacity = 1; m.material.transparent = false; m.material.depthWrite = true; m.material.roughness = 0.12; m.material.clearcoat = 1; m.material.userData.housing = false; m.renderOrder = 0; return m; };
  const t = 0.016;
  china(K.add("tank", rbox(W, H, t, 0.012), "white", tg)).position.set(0, H / 2, -D / 2 + t / 2);
  for (const sx of [-1, 1]) china(K.add("tank", rbox(t, H, D, 0.012), "white", tg)).position.set(sx * (W / 2 - t / 2), H / 2, 0);
  china(K.add("tank", rbox(W, t, D, 0.008), "white", tg)).position.set(0, t / 2, 0);
  for (const sx of [-1, 1]) { const c = china(K.add("tank", cyl(0.034, H, 24), "white", tg)); c.position.set(sx * (W / 2 - 0.03), H / 2, -D / 2 + 0.03); }
  const rim = china(K.add("tank", rbox(W + 0.012, 0.018, D + 0.012, 0.008), "white", tg)); rim.position.y = H - 0.004;
  // cistern lid resting just above the rim
  const lid = china(K.add("tank", rbox(W + 0.03, D + 0.03, 0.03, 0.012), "white", tg)); lid.rotation.x = Math.PI / 2; lid.position.set(0, H + 0.03, 0);
  // bowl top stub under the tank outlet
  china(K.add("tank", rbox(0.2, 0.05, 0.2, 0.02), "white", tg)).position.set(-0.055, -0.17, 0);
  // overflow pipe + flush valve body + outlet
  const og = K.group("overflow");
  const OX = -0.13, FX = -0.055;
  K.add("overflow", lathe([[0.017, 0.02], [0.019, 0.02], [0.019, 0.33], [0.022, 0.335], [0.022, 0.345], [0.017, 0.345], [0.017, 0.02]], 40), "white", og).position.x = OX;
  K.add("overflow", lathe([[0.03, -0.01], [0.052, -0.01], [0.055, 0.0], [0.05, 0.03], [0.042, 0.032], [0.04, 0.02], [0.03, 0.01]], 64), "white", og).position.x = FX;
  K.add("overflow", lathe([[0.03, -0.14], [0.034, -0.14], [0.034, -0.01], [0.03, -0.01]], 40), "white", og).position.x = FX;
  const nut = K.add("overflow", lathe([[0.034, -0.05], [0.048, -0.05], [0.048, -0.025], [0.034, -0.025]], 6), "dark", og); nut.position.x = FX;
  const gw = K.add("overflow", lathe([[0.034, -0.004], [0.06, -0.004], [0.06, 0.002], [0.034, 0.002], [0.034, -0.004]], 48), "black", og); gw.position.x = FX;
  const gw2 = K.add("overflow", lathe([[0.034, -0.024], [0.056, -0.024], [0.056, -0.016], [0.034, -0.016], [0.034, -0.024]], 48), "black", og); gw2.position.x = FX;
  const clip = K.add("overflow", new THREE.TorusGeometry(0.021, 0.0025, 8, 24, Math.PI * 1.5), "steel", og); clip.rotation.x = Math.PI / 2; clip.position.set(OX, 0.35, 0);
  K.add("overflow", tube([[OX, 0.03, 0], [OX + 0.02, 0.02, 0], [FX - 0.03, 0.015, 0]], 0.012, 12), "white", og);
  for (const s of [-1, 1]) { const ear = K.add("overflow", box(0.012, 0.03, 0.006), "white", og); ear.position.set(OX + 0.025, 0.045, s * 0.022); }
  // flapper
  const fg = K.group("flapper"); const fp = new THREE.Group(); fp.position.set(OX + 0.025, 0.045, 0); fg.add(fp);
  const flap = K.add("flapper", lathe([[0.0, 0.0], [0.045, 0.0], [0.048, 0.006], [0.04, 0.014], [0.022, 0.022], [0.0, 0.024]], 48, 20), "red", fp); flap.material.color.set(0x7a2424); flap.position.set(FX - (OX + 0.025), -0.012, 0);
  K.add("flapper", box(0.04, 0.006, 0.026), "red", fp).position.set(0.012, 0.0, 0);
  const tipEye = K.add("flapper", new THREE.TorusGeometry(0.006, 0.002, 6, 16), "steel", fp); tipEye.position.set(FX - (OX + 0.025) + 0.036, 0.016, 0);
  // seat ring (part of flapper assembly, the seal it lands on)
  K.add("flapper", new THREE.TorusGeometry(0.042, 0.004, 10, 48).rotateX(Math.PI / 2), "black", fg).position.set(FX, 0.034, 0);
  // handle + lift arm
  const hg = K.group("handle"); const hp = new THREE.Group(); hp.position.set(-0.215, 0.37, 0); hg.add(hp);
  K.add("handle", toZ(cyl(0.006, D + 0.04, 16)), "steel", hp).position.z = 0.01;
  const lever = K.add("handle", tube([[0, 0, D / 2 + 0.02], [-0.03, -0.004, D / 2 + 0.028], [-0.075, -0.012, D / 2 + 0.03]], 0.008, 24), "wire", hp);
  const leverTip = K.add("handle", new THREE.SphereGeometry(0.011, 20, 12), "wire", hp); leverTip.position.set(-0.077, -0.012, D / 2 + 0.03);
  const grom = K.add("handle", toZ(cyl(0.014, 0.012, 24)), "black", hp); grom.position.z = D / 2 - 0.004;
  K.add("handle", lathe([[0.0, -0.004], [0.022, -0.004], [0.024, 0.0], [0.02, 0.012], [0.0, 0.014]], 40, 16).rotateX(Math.PI / 2), "steel", hp).position.z = D / 2 + 0.008;
  const nutH = K.add("handle", toZ(cyl(0.016, 0.01, 6)), "steel", hp); nutH.position.z = D / 2 - 0.01;
  K.add("handle", bar(V(0, 0, 0.0), V(0.2, 0.012, 0.0), 0.012, 0.004), "steel", hp);
  for (let i = 0; i < 4; i++) K.add("handle", toZ(cyl(0.003, 0.006, 10)), "dark", hp).position.set(0.12 + i * 0.025, 0.007 + i * 0.0015, 0);
  // chain
  const cg = K.group("chain"); const links = [];
  for (let i = 0; i < 14; i++) { const l = K.add("chain", new THREE.TorusGeometry(0.006, 0.0014, 6, 14), "brass", cg); l.scale.set(1, 1.6, 1); links.push(l); }
  // fill valve tower + refill tube + supply
  const vg = K.group("fillValve"); const VX = 0.19;
  K.add("fillValve", lathe([[0.018, 0.0], [0.022, 0.0], [0.022, 0.24], [0.026, 0.25], [0.026, 0.28], [0.012, 0.29], [0.0, 0.29]], 40), "black", vg).position.x = VX;
  const cone = K.add("fillValve", lathe([[0.024, -0.004], [0.04, -0.02], [0.04, -0.012], [0.024, 0.004]], 40), "black", vg); cone.position.x = VX;
  { const sv = K.add("fillValve", lathe([[0.0, -0.36], [0.018, -0.36], [0.02, -0.35], [0.02, -0.31], [0.016, -0.3], [0.0, -0.3]], 32), "brass", vg); sv.position.x = VX;
    hexNut66(K, "fillValve", vg, "brass", [VX, -0.3, 0], 0.02, 0.014);
    const side = K.add("fillValve", cyl(0.012, 0.05, 20), "brass", vg); side.rotation.z = Math.PI / 2; side.position.set(VX - 0.03, -0.335, 0);
    const stem = K.add("fillValve", cyl(0.005, 0.03, 12), "brass", vg); stem.rotation.x = Math.PI / 2; stem.position.set(VX, -0.335, 0.028);
    const lev = K.add("fillValve", rbox(0.05, 0.008, 0.012, 0.003), "wire", vg); lev.position.set(VX + 0.012, -0.335, 0.045);
    rod66(K, "fillValve", [VX, -0.36, 0], [VX, -0.44, 0], 0.009, "copper", vg, 16); }
  K.add("fillValve", lathe([[0.02, -0.16], [0.026, -0.16], [0.026, -0.02], [0.034, -0.02], [0.034, 0.0], [0.02, 0.0]], 40), "white", vg).position.x = VX;
  K.add("fillValve", lathe([[0.014, -0.075], [0.03, -0.075], [0.03, -0.055], [0.014, -0.055]], 6), "dark", vg).position.x = VX;
  K.add("fillValve", tube([[VX, -0.3, 0.0], [VX, -0.22, 0.0], [VX, -0.16, 0.0]], 0.01, 12), "steel", vg);
  K.add("fillValve", tube([[VX - 0.01, 0.27, 0.02], [VX - 0.05, 0.34, 0.03], [OX + 0.05, 0.37, 0.02], [OX + 0.004, 0.36, 0.0], [OX, 0.335, 0.0]], 0.004, 50), "black", vg);
  const valveCap = K.add("fillValve", lathe([[0.0, 0.0], [0.03, 0.0], [0.03, 0.02], [0.0, 0.024]], 32), "dark", vg); valveCap.position.set(VX, 0.29, 0);
  // float ball + arm
  const flg = K.group("float"); const fpv = new THREE.Group(); fpv.position.set(VX, 0.3, 0); flg.add(fpv);
  K.add("float", bar(V(0, 0, 0), V(-0.115, 0, 0), 0.006, 0.006), "brass", fpv);
  const ball = K.add("float", new THREE.SphereGeometry(0.045, 40, 24), "brass", fpv); ball.position.set(-0.14, 0, 0); ball.scale.set(1, 0.9, 1);
  K.add("float", new THREE.TorusGeometry(0.045, 0.002, 6, 48).rotateY(Math.PI / 2), "brass", fpv).position.set(-0.14, 0, 0);
  K.add("float", toZ(cyl(0.006, 0.026, 12)), "steel", fpv);
  // water body
  const wg = K.group("water"); const wm = waterMat(K, "water");
  const water = new THREE.Mesh(box(W - 0.03, 1, D - 0.03), wm); water.userData.part = "water"; wg.add(water); K.parts.water.meshes.push(water);
  const surf = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.03, D - 0.03).rotateX(-Math.PI / 2), waterMat(K, "water")); surf.userData.part = "water"; wg.add(surf); K.parts.water.meshes.push(surf);
  // flows
  for (const dz of [-0.03, 0, 0.03]) K.flow({ pts: [[FX + 0.12, 0.2, dz], [FX + 0.06, 0.08, dz], [FX, 0.03, dz], [FX, -0.05, dz], [FX, -0.2, dz]], c0: 0x5fc8ff, c1: 0x1d6fe0, n: 12, speed: 0.4, size: 0.02, active: (t) => fl.flush });
  K.flow({ pts: [[VX, -0.3, 0], [VX, -0.1, 0], [VX, 0.2, 0], [VX, 0.28, 0.01]], c0: 0x7fd8ff, n: 10, speed: 0.3, size: 0.017, active: () => fl.fill });
  K.flow({ pts: [[VX - 0.01, 0.27, 0.035], [VX - 0.05, 0.34, 0.045], [OX + 0.05, 0.37, 0.035], [OX, 0.33, 0.012], [OX, 0.05, 0.01]], c0: 0x7fd8ff, n: 12, speed: 0.25, size: 0.014, active: () => fl.fill });
  K.flow({ pts: [[VX + 0.03, 0.02, 0.05], [VX - 0.05, 0.02, 0.06], [VX - 0.2, 0.02, 0.06]], c0: 0x7fd8ff, n: 8, speed: 0.25, size: 0.018, active: () => fl.fill });
  const fl = { flush: 0, fill: 0 };
  const hud = makeToiletHud();
  const lb = [
    mkLabel66(K.root, "① Handle lifts flapper", "#f59e0b", 0.0, 0.64, 0.05, 0.34),
    mkLabel66(K.root, "② Water rushes down", "#3aa0ff", 0.0, 0.64, 0.05, 0.34),
    mkLabel66(K.root, "③ Flapper seals valve", "#e05a5a", 0.0, 0.64, 0.05, 0.34),
    mkLabel66(K.root, "④ Float drops → open", "#f59e0b", 0.0, 0.64, 0.05, 0.34),
    mkLabel66(K.root, "⑤ Tank & bowl refill", "#7fd8ff", 0.0, 0.64, 0.05, 0.34),
    mkLabel66(K.root, "⑥ Float shuts valve", "#3ae07a", 0.0, 0.64, 0.05, 0.34),
  ];
  const CAMS = [
    [[-0.12, 0.26, 0], 0.72, [-0.5, 0.45, 1.8]],
    [[-0.05, 0.14, 0], 0.74, [0.2, 0.4, 1.8]],
    [[-0.05, 0.08, 0], 0.56, [0.4, 0.4, 1.7]],
    [[0.12, 0.22, 0], 0.66, [0.9, 0.45, 1.6]],
    [[0.04, 0.24, 0], 0.76, [0.5, 0.5, 1.8]],
    [[0.14, 0.28, 0], 0.62, [0.9, 0.5, 1.6]],
  ];
  return { K, closeup: "flapper", steps: TT_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { tank: [0, 0, -0.45], handle: [-0.22, 0.2, 0.25], chain: [0.05, 0.28, 0.2], flapper: [0, -0.15, 0.25], overflow: [-0.2, -0.05, 0.12], fillValve: [0.25, -0.05, 0.15], float: [0.15, 0.25, 0.22], water: [0, 0.05, 0.4] },
    animate(t) {
      const p = ((t % TT_T) + TT_T) % TT_T, ph = stepIdx(TT_STEPS, p);
      const press = p < 5.5 ? sm((p - 1.2) / 1.2) * (1 - sm((p - 4.2) / 1.1)) : 0;
      hp.rotation.z = press * 0.45;
      const lv = toiletLevel(p);
      const L = lerp(0.05, 0.30, (lv - 0.15) / 0.85);
      const open = p < 2.0 ? 0 : p < 3.6 ? sm((p - 2.0) / 1.6) : p < 13.0 ? 1 : p < 15.2 ? 1 - sm((p - 13.0) / 2.2) : 0;
      fp.rotation.z = open * 1.15;
      water.scale.y = Math.max(0.005, L - 0.005); water.position.y = L / 2; surf.position.y = L + 0.0005;
      const by = clamp(L - 0.005, 0.12, 0.3); fpv.rotation.z = Math.asin(clamp((0.3 - by) / 0.14, 0, 0.95));
      fl.flush = p >= 5.5 && p < 13.5 ? 1 : 0;
      fl.fill = p >= 18.5 && p < 34.2 ? 1 : 0;
      hp.updateMatrixWorld(true); fp.updateMatrixWorld(true);
      const a = hp.localToWorld(V(0.19, 0.008, 0)), b = tipEye.getWorldPosition(V(0, 0, 0));
      cg.updateMatrixWorld(true); cg.worldToLocal(a); cg.worldToLocal(b); layChain(links, a, b, 0.36);
      fadeLb3(lb, ph); fitLabels66(lb, ph);
      hud.draw(p);
    } };
}

// =============== Single-handle mixer faucet ===============
export function buildMixerFaucet() {
  const K = new Kit();
  const bg = K.group("body", K.root, true);
  { const prof = [[0.05, 0.012], [0.058, 0.03], [0.054, 0.1], [0.052, 0.27], [0.056, 0.3], [0.056, 0.33], [0.05, 0.335]];
    const inner = prof.map(([r, y]) => [r - 0.006, y]).reverse();
    const m = K.add("body", latheArc66([...prof, ...inner], 72, Math.PI, Math.PI), "wire", bg); m.material.side = THREE.DoubleSide;
    for (const phi of [0, Math.PI]) { const cx = Math.sin(phi), cz = Math.cos(phi); rod66(K, "body", [cx * 0.052, 0.03, cz * 0.052], [cx * 0.053, 0.33, cz * 0.053], 0.0025, "brass", bg, 6); }
  }
  K.add("body", lathe([[0.03, 0.006], [0.084, 0.006], [0.088, 0.012], [0.084, 0.02], [0.056, 0.022], [0.03, 0.022]], 72, 30), "wire", bg);
  K.add("body", lathe([[0.03, 0.0], [0.082, 0.0], [0.082, 0.006], [0.03, 0.006], [0.03, 0.0]], 72), "black", bg);
  { const deck = K.add("body", rbox(0.9, 0.03, 0.5, 0.006), "white", bg); deck.position.set(0.1, -0.016, -0.05); deck.material.color.set(0xd9d2c5); }
  K.add("body", cyl(0.026, 0.1, 32), "brass", bg).position.y = -0.085;
  K.add("body", lathe([[0.026, -0.04], [0.045, -0.04], [0.045, -0.032], [0.026, -0.032], [0.026, -0.04]], 40), "black", bg);
  K.add("body", lathe([[0.027, -0.05], [0.05, -0.05], [0.05, -0.041], [0.027, -0.041], [0.027, -0.05]], 40), "steel", bg);
  hexNut66(K, "body", bg, "brass", [0, -0.062, 0], 0.036, 0.014);
  const sp = [[0.03, 0.235, 0], [0.12, 0.29, 0], [0.22, 0.29, 0], [0.285, 0.245, 0], [0.3, 0.2, 0]];
  K.add("body", tube(sp, 0.022, 80), "wire", bg);
  { const col = K.add("body", lathe([[0.02, -0.012], [0.03, -0.012], [0.03, 0.012], [0.02, 0.012]], 32), "wire", bg); col.rotation.z = Math.PI / 2; col.position.set(0.05, 0.235, 0); }
  // aerator
  const ag = K.group("aerator"); const AX = 0.3, AY = 0.19;
  K.add("aerator", lathe([[0.019, -0.015], [0.025, -0.015], [0.025, 0.012], [0.019, 0.012]], 48), "wire", ag).position.set(AX, AY, 0);
  { const kn = K.add("aerator", lathe([[0.0245, -0.012], [0.0262, -0.012], [0.0262, 0.004], [0.0245, 0.004], [0.0245, -0.012]], 48), "knurl", ag); kn.position.set(AX, AY, 0);
    const ws = K.add("aerator", new THREE.TorusGeometry(0.02, 0.002, 8, 32), "black", ag); ws.rotation.x = Math.PI / 2; ws.position.set(AX, AY + 0.012, 0);
    const hex = (cx, cz, r) => { const pts = []; for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; pts.push([AX + cx + Math.cos(a) * r, AY - 0.0145, cz + Math.sin(a) * r]); } pts.push(pts[0]); K.add("aerator", tube(pts, 0.0007, 8), "steel", ag); };
    hex(0, 0, 0.004);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; hex(Math.cos(a) * 0.0075, Math.sin(a) * 0.0075, 0.004); }
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; hex(Math.cos(a) * 0.0145, Math.sin(a) * 0.0145, 0.0038); } }
  for (let i = -3; i <= 3; i++) { const b1 = K.add("aerator", box(0.036 * Math.sqrt(1 - (i / 3.6) ** 2), 0.002, 0.0015), "steel", ag); b1.position.set(AX, AY - 0.012, i * 0.005); const b2 = b1.clone(); b2.rotation.y = Math.PI / 2; b2.position.set(AX + i * 0.005, AY - 0.012, 0); ag.add(b2); K.parts.aerator.meshes.push(b2); }
  // cartridge
  const cg = K.group("cartridge");
  { const prof = [[0.04, 0.24], [0.045, 0.24], [0.045, 0.3], [0.036, 0.31], [0.03, 0.34], [0.012, 0.35], [0.012, 0.36]];
    const inner = prof.map(([r, y]) => [Math.max(0.0005, r - 0.004), y]).reverse();
    const m = K.add("cartridge", latheArc66([...prof, ...inner], 48, Math.PI, Math.PI), "white", cg); m.material.color.set(0xd8dce4); m.material.side = THREE.DoubleSide;
  }
  K.add("cartridge", lathe([[0.04, 0.33], [0.058, 0.33], [0.058, 0.352], [0.04, 0.352], [0.04, 0.33]], 6), "brass", cg);
  // lower fixed disc with 3 ports (hot, cold, outlet)
  const portShape = (r) => { const s = new THREE.Shape(); s.absarc(0, 0, r, 0, TAU, false); const hole = (x, y, a, b) => { const h = new THREE.Path(); h.absellipse(x, y, a, b, 0, TAU, true); s.holes.push(h); }; hole(-0.012, 0.016, 0.008, 0.006); hole(-0.012, -0.016, 0.008, 0.006); hole(0.018, 0, 0.007, 0.012); return s; };
  const ldg = K.group("lowerDisc"); const ld = K.add("lowerDisc", extrude(portShape(0.04), 0.008, 0.0008, 24), "white", ldg); ld.rotation.x = -Math.PI / 2; ld.position.y = 0.255;
  // upper moving disc with kidney slot
  const udg = K.group("upperDisc"); const ud = new THREE.Group(); ud.position.y = 0.266; udg.add(ud);
  const us = new THREE.Shape(); us.absarc(0, 0, 0.038, 0, TAU, false); { const h = new THREE.Path(); h.moveTo(-0.004, -0.02); h.absarc(-0.004, 0, 0.02, -Math.PI / 2, Math.PI / 2, false); h.lineTo(-0.012, 0.02); h.absarc(-0.012, 0, 0.02, Math.PI / 2, -Math.PI / 2, false); us.holes.push(h); }
  const udm = K.add("upperDisc", extrude(us, 0.007, 0.0008, 24), "white", ud); udm.rotation.x = -Math.PI / 2; udm.material.color.set(0xfafafa);
  K.add("upperDisc", box(0.012, 0.03, 0.02), "dark", ud).position.set(0, 0.02, 0);
  // seals
  const sg = K.group("seals");
  for (const y of [0.245, 0.3]) K.add("seals", new THREE.TorusGeometry(0.046, 0.0035, 10, 48).rotateX(Math.PI / 2), "black", sg).position.y = y;
  K.add("seals", new THREE.TorusGeometry(0.023, 0.003, 10, 40).rotateY(Math.PI / 2), "black", sg).position.set(0.045, 0.24, 0);
  for (const z of [-0.022, 0.022]) K.add("seals", new THREE.TorusGeometry(0.011, 0.0025, 8, 24).rotateX(Math.PI / 2), "black", sg).position.set(-0.015, 0.012, z);
  // handle (lever + stem)
  const hgp = K.group("handle"); const hy = new THREE.Group(); hy.position.set(0, 0.36, 0); hgp.add(hy); const ht = new THREE.Group(); hy.add(ht);
  K.add("handle", cyl(0.012, 0.03, 20), "steel", ht).position.y = -0.005;
  const cap = K.add("handle", lathe([[0.0, 0.0], [0.04, 0.0], [0.042, 0.012], [0.034, 0.03], [0.0, 0.034]], 48, 20), "steel", ht); cap.position.y = 0.0;
  const lv = new THREE.Shape(); lv.moveTo(0, -0.012); lv.quadraticCurveTo(-0.08, -0.01, -0.16, 0.0); lv.quadraticCurveTo(-0.17, 0.008, -0.16, 0.016); lv.quadraticCurveTo(-0.08, 0.016, 0, 0.014); lv.closePath();
  const lvm = K.add("handle", extrude(lv, 0.022, 0.004, 24), "steel", ht); lvm.position.set(-0.01, 0.018, 0);
  K.add("handle", new THREE.CircleGeometry(0.006, 24).rotateX(-Math.PI / 2), "red", ht).position.set(-0.14, 0.035, 0.006);
  // inlet tubes
  const ig = K.group("inlets");
  const hot = [[-0.015, 0.02, 0.022], [-0.015, -0.1, 0.03], [-0.02, -0.22, 0.06], [-0.06, -0.3, 0.1]], cold = [[-0.015, 0.02, -0.022], [-0.015, -0.1, -0.03], [-0.02, -0.22, -0.06], [-0.06, -0.3, -0.1]];
  braid66(K, "inlets", hot, 0.008, ig, 8); braid66(K, "inlets", cold, 0.008, ig, 8);
  for (const p of [hot, cold]) { const c = new THREE.CatmullRomCurve3(p.map(V66)); for (const u of [0.02, 0.97]) { const P = c.getPointAt(u), T = c.getTangentAt(u); const n = hexNut66(K, "inlets", ig, "brass", P.toArray(), 0.013, 0.016); n.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), T); }
    const E = c.getPointAt(1); const st = K.add("inlets", cyl(0.011, 0.05, 20), "brass", ig); st.position.set(E.x, E.y - 0.03, E.z); const lv = K.add("inlets", rbox(0.04, 0.006, 0.01, 0.002), "wire", ig); lv.position.set(E.x + 0.02, E.y - 0.04, E.z + 0.014); }
  for (const [p, c] of [[hot, "red"], [cold, "blue"]]) for (const k of [0.25, 0.75]) { const q = new THREE.CatmullRomCurve3(p.map((v) => V(...v))).getPointAt(k); const rr = K.add("inlets", new THREE.TorusGeometry(0.009, 0.0025, 8, 24).rotateX(Math.PI / 2), c, ig); rr.position.copy(q); }
  K.add("inlets", tube([[0.0, 0.02, 0.0], [0.0, 0.16, 0.0], [0.018, 0.25, 0.0]], 0.005, 20), "steel", ig);
  // flows
  const st = { open: 0, mix: 0 }, cH = new THREE.Color(0xff4a3a), cC = new THREE.Color(0x3aa0ff);
  K.flow({ pts: [...hot].reverse().concat([[-0.012, 0.15, 0.016], [-0.012, 0.25, 0.016]]), c0: 0xff4a3a, n: 14, speed: 0.25, size: 0.016, active: () => st.open * clamp(0.5 - st.mix * 0.7, 0.08, 1) });
  K.flow({ pts: [...cold].reverse().concat([[-0.012, 0.15, -0.016], [-0.012, 0.25, -0.016]]), c0: 0x3aa0ff, n: 14, speed: 0.25, size: 0.016, active: () => st.open * clamp(0.5 + st.mix * 0.7, 0.08, 1) });
  K.flow({ pts: [[0.018, 0.27, 0], [0.04, 0.24, 0], ...sp.slice(1), [AX, 0.12, 0], [AX, 0.0, 0]], c0: 0xb06ad8, n: 18, speed: 0.35, size: 0.017, colorAt: (u, c) => c.copy(cC).lerp(cH, clamp(0.5 - st.mix * 0.5, 0, 1)), active: () => st.open });
  const hud = makeFaucetHud();
  const lb = [
    mkLabel66(K.root, "① Hot & cold inlets", "#f59e0b", 0.0, 0.56, 0.05, 0.32),
    mkLabel66(K.root, "② Discs seal ports", "#94a3b8", 0.0, 0.56, 0.05, 0.32),
    mkLabel66(K.root, "③ Lift → more flow", "#3ae07a", 0.0, 0.56, 0.05, 0.32),
    mkLabel66(K.root, "④ Turn → mix H / C", "#a855f7", 0.0, 0.56, 0.05, 0.32),
    mkLabel66(K.root, "⑤ Mirror-flat glide", "#38bdf8", 0.0, 0.56, 0.05, 0.32),
    mkLabel66(K.root, "⑥ Drip-free shutoff", "#3ae07a", 0.0, 0.56, 0.05, 0.32),
  ];
  const CAMS = [
    [[0.0, 0.05, 0], 0.66, [0.9, 0.35, 1.7]],
    [[0.0, 0.27, 0], 0.48, [0.9, 0.75, 1.5]],
    [[0.04, 0.30, 0], 0.62, [0.9, 0.65, 1.6]],
    [[0.04, 0.28, 0], 0.60, [0.8, 0.85, 1.5]],
    [[0.08, 0.24, 0], 0.64, [1.0, 0.55, 1.6]],
    [[0.04, 0.28, 0], 0.62, [0.9, 0.6, 1.6]],
  ];
  return { K, closeup: "upperDisc", steps: MF_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { body: [0, 0, -0.35], aerator: [0.15, -0.05, 0.1], cartridge: [0, 0.22, 0.05], lowerDisc: [0, 0.12, 0.2], upperDisc: [0, 0.18, 0.24], seals: [0, 0.05, 0.28], handle: [0, 0.32, 0.08], inlets: [0, -0.15, 0.2] },
    animate(t) {
      const p = ((t % MF_T) + MF_T) % MF_T, ph = stepIdx(MF_STEPS, p);
      const S = faucetState(p);
      st.open = S.open; st.mix = S.mix;
      ht.rotation.z = -S.open * 0.32; hy.rotation.y = S.mix * 0.55;
      ud.position.x = 0.012 - S.open * 0.03 * 0.6; ud.rotation.y = S.mix * 0.5;
      fadeLb3(lb, ph); fitLabels66(lb, ph);
      hud.draw(p);
    } };
}

// =============== Circuit breaker (MCB / NFB) ===============
export function buildCircuitBreaker() {
  const K = new Kit();
  const solid = (m, hex, rough = 0.45, metal = 0.0) => { m.material = m.material.clone(); m.material.color.set(hex); m.material.opacity = 1; m.material.transparent = false; m.material.depthWrite = true; m.material.roughness = rough; m.material.metalness = metal; m.material.side = THREE.DoubleSide; m.material.userData.housing = false; m.renderOrder = 0; return m; };
  const hg = K.group("housing", K.root, true);
  // moulded thermoplastic MCB case, camera-facing (+z) half removed as the cutaway
  const ZB = -0.05, ZF = 0.0, W = 0.36, H = 0.52;
  solid(K.add("housing", rbox(W, H, 0.012, 0.012), "white", hg), 0xe4e6ea, 0.5).position.set(0, 0, ZB - 0.006);
  for (const s of [-1, 1]) {
    solid(K.add("housing", rbox(0.012, H, 0.05, 0.006), "white", hg), 0xe4e6ea, 0.5).position.set(s * (W / 2 - 0.006), 0, ZB / 2);
    // top & bottom walls with terminal openings
    for (const yy of [H / 2 - 0.006, -H / 2 + 0.006]) { solid(K.add("housing", rbox(0.1, 0.012, 0.05, 0.004), "white", hg), 0xe4e6ea, 0.5).position.set(s * 0.125, yy, ZB / 2); }
    // moulded internal partition ribs that locate the mechanism
    solid(K.add("housing", box(0.1, 0.005, 0.03), "white", hg), 0xd2d5da, 0.5).position.set(s * 0.12, 0.185, -0.03);
    solid(K.add("housing", box(0.1, 0.005, 0.03), "white", hg), 0xd2d5da, 0.5).position.set(s * 0.12, -0.185, -0.03);
  }
  // front escutcheon rim of the removed half (top & bottom lips) so the cut edge reads as a real wall
  for (const yy of [H / 2 - 0.006, -H / 2 + 0.006]) solid(K.add("housing", rbox(W, 0.012, 0.05, 0.004), "white", hg), 0xdfe1e6, 0.5).position.set(0, yy, 0.025);
  // case rivets
  for (const [x, y] of [[-0.15, 0.22], [0.15, 0.22], [-0.15, -0.22], [0.15, -0.22]]) { const rv = K.add("housing", toZ(cyl(0.006, 0.014, 16)), "steel", hg); rv.position.set(x, y, ZB - 0.012); }
  // galvanised steel DIN rail (35 mm top-hat) behind the breaker, running horizontally
  const dinS = new THREE.Shape();
  dinS.moveTo(-0.035, 0); dinS.lineTo(-0.035, 0.008); dinS.lineTo(-0.031, 0.008); dinS.lineTo(-0.031, 0.003); dinS.lineTo(-0.024, 0.003); dinS.lineTo(-0.024, 0.015); dinS.lineTo(0.024, 0.015); dinS.lineTo(0.024, 0.003); dinS.lineTo(0.031, 0.003); dinS.lineTo(0.031, 0.008); dinS.lineTo(0.035, 0.008); dinS.lineTo(0.035, 0); dinS.closePath();
  const din = solid(K.add("housing", extrude(dinS, 0.50, 0.0006), "steel", hg), 0xb9c0c8, 0.35, 0.8); din.rotation.x = Math.PI / 2; din.position.set(0, 0.0, ZB - 0.012 - 0.0);
  din.position.y = 0; 
  // orient rail: extrude along z -> rotate so length runs along x
  din.rotation.set(0, Math.PI / 2, 0); din.position.set(0, 0, ZB - 0.027);
  for (const x of [-0.215, 0.215]) { const h = K.add("housing", toZ(cyl(0.004, 0.004, 16)), "dark", hg); h.position.set(x, 0, ZB - 0.013); }
  // DIN mounting foot + spring-loaded latch clip at the bottom rear
  solid(K.add("housing", box(0.05, 0.03, 0.012), "white", hg), 0xd8dade, 0.5).position.set(0, -0.2, ZB - 0.018);
  const clip = K.add("housing", box(0.03, 0.05, 0.004), "steel", hg); clip.position.set(0, -0.235, ZB - 0.03);
  K.add("housing", box(0.03, 0.006, 0.012), "steel", hg).position.set(0, -0.258, ZB - 0.026);
  const clipSpr = K.add("housing", helix(0.006, 0.03, 6, 0.0012), "steel", hg); clipSpr.rotation.x = Math.PI / 2; clipSpr.position.set(0, -0.25, ZB - 0.03);
  K.add("housing", box(0.05, 0.012, 0.012), "white", hg).position.set(0, 0.2, ZB - 0.018);
  // terminals: brass box-clamp cages with screw, pressure plate and insulated conductors
  const tg = K.group("terminals");
  for (const [y, s] of [[0.22, 1], [-0.22, -1]]) {
    const cageS = new THREE.Shape(); cageS.moveTo(-0.03, -0.022); cageS.lineTo(0.03, -0.022); cageS.lineTo(0.03, 0.022); cageS.lineTo(-0.03, 0.022); cageS.closePath();
    const hole = new THREE.Path(); hole.moveTo(-0.021, -0.013); hole.lineTo(0.021, -0.013); hole.lineTo(0.021, 0.013); hole.lineTo(-0.021, 0.013); hole.closePath(); cageS.holes.push(hole);
    const cage = K.add("terminals", extrude(cageS, 0.04, 0.001), "brass", tg); cage.position.set(0.06, y, -0.02);
    K.add("terminals", box(0.04, 0.004, 0.034), "brass", tg).position.set(0.06, y - s * 0.008, 0);
    const sc = K.add("terminals", cyl(0.013, 0.016, 32), "steel", tg); sc.position.set(0.06, y + s * 0.03, 0);
    const sl = K.add("terminals", box(0.022, 0.004, 0.004), "dark", tg); sl.position.set(0.06, y + s * 0.038, 0);
    screw66(K, "terminals", tg, "steel", [0.06, y + s * 0.024, 0], 0.012, 0.012, s > 0 ? "y" : "-y");
    // insulated conductor entering the terminal from outside the case
    const ins = K.add("terminals", cyl(0.011, 0.07, 24), s > 0 ? "red" : "blue", tg); ins.position.set(0.06, y + s * 0.075, 0);
    const cu = K.add("terminals", cyl(0.006, 0.03, 16), "copper", tg); cu.position.set(0.06, y + s * 0.03, 0);
  }
  // fixed contact + line strap
  const cgp = K.group("contacts");
  K.add("contacts", tube([[0.06, 0.2, 0], [0.09, 0.16, 0], [0.095, 0.11, 0]], 0.006, 20), "copper", cgp);
  const fixedPad = K.add("contacts", cyl(0.009, 0.006, 24), "steel", cgp); fixedPad.rotation.z = Math.PI / 2; fixedPad.position.set(0.094, 0.104, 0); fixedPad.material.color.set(0xe8e8f0);
  // moving contact arm
  const arm = new THREE.Group(); arm.position.set(0.0, 0.0, 0); cgp.add(arm);
  K.add("contacts", bar(V(0, 0, 0), V(0.088, 0.094, 0), 0.012, 0.018), "copper", arm);
  const mp = K.add("contacts", cyl(0.009, 0.006, 24), "steel", arm); mp.rotation.z = 0.81 + Math.PI / 2; mp.position.set(0.088, 0.094, 0); mp.material.color.set(0xe8e8f0);
  K.add("contacts", toZ(cyl(0.008, 0.03, 16)), "steel", arm);
  K.add("contacts", toZ(cyl(0.012, 0.006, 20)), "brass", arm).position.z = 0.018;
  // flexible braided copper shunt from arm to bimetal
  const braid = K.add("contacts", tube([[0.0, -0.01, 0.01], [-0.03, -0.04, 0.015], [-0.05, -0.05, 0.01], [-0.06, -0.06, 0.0]], 0.0045, 30), "copper", cgp); braid.material.roughness = 0.8;
  for (let i = 0; i < 6; i++) { const rg = K.add("contacts", new THREE.TorusGeometry(0.0052, 0.0008, 6, 12), "copper", cgp); const u = i / 5; rg.position.set(lerp(0.0, -0.06, u) - 0.0, lerp(-0.012, -0.058, u) - 0.012 * Math.sin(u * Math.PI), lerp(0.01, 0.0, u) + 0.005 * Math.sin(u * Math.PI)); }
  // arc chute: stacked steel de-ion splitter plates with V-notches, insulating side walls, arc runner horn
  const ag = K.group("arcChute");
  const plS = new THREE.Shape(); plS.moveTo(0, -0.025); plS.lineTo(0.06, -0.025); plS.lineTo(0.06, 0.025); plS.lineTo(0, 0.025); plS.lineTo(0.012, 0.008); plS.lineTo(0.03, 0); plS.lineTo(0.012, -0.008); plS.closePath();
  for (let i = 0; i < 9; i++) { const pl = K.add("arcChute", extrude(plS, 0.0035, 0.0004), "steel", ag); pl.rotation.x = -Math.PI / 2; pl.position.set(0.12, 0.058 + i * 0.012, 0); pl.rotation.z = 0.12; }
  for (const s of [-1, 1]) { const sw = K.add("arcChute", box(0.066, 0.12, 0.003), "white", ag); sw.position.set(0.15, 0.11, s * 0.028); sw.rotation.z = 0.0; sw.material.color.set(0xd9c9a8); }
  K.add("arcChute", box(0.004, 0.12, 0.058), "white", ag).position.set(0.185, 0.11, 0);
  const horn = K.add("arcChute", tube([[0.1, 0.1, 0], [0.11, 0.07, 0], [0.13, 0.05, 0], [0.17, 0.046, 0]], 0.003, 20), "copper", ag);
  const horn2 = K.add("arcChute", tube([[0.1, 0.12, 0], [0.12, 0.16, 0], [0.15, 0.172, 0], [0.18, 0.17, 0]], 0.003, 20), "copper", ag);
  // bimetal strip: curved bonded brass/steel laminate with calibration screw and anchor block
  const bmg = K.group("bimetal"); const strip = new THREE.Group(); strip.position.set(-0.06, -0.19, 0); bmg.add(strip);
  const curveStrip = (dx) => { const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push([dx - 0.006 * Math.sin(u * Math.PI), u * 0.13, 0]); } return pts; };
  K.add("bimetal", tube(curveStrip(-0.0022), 0.0024, 32), "brass", strip).scale.z = 4.2;
  K.add("bimetal", tube(curveStrip(0.0022), 0.0024, 32), "steel", strip).scale.z = 4.2;
  K.add("bimetal", box(0.03, 0.012, 0.03), "white", bmg).position.set(-0.06, -0.195, 0);
  screw66(K, "bimetal", bmg, "steel", [-0.06, -0.2, 0.016], 0.005, 0.004, "z");
  const adj = K.add("bimetal", cyl(0.004, 0.026, 12), "brass", bmg); adj.rotation.z = Math.PI / 2; adj.position.set(-0.045, -0.062, 0);
  screw66(K, "bimetal", bmg, "brass", [-0.03, -0.062, 0], 0.006, 0.004, "x");
  // solenoid: bobbin, wound copper coil, spring-loaded iron plunger, steel yoke
  const sg = K.group("solenoid"); const SX = 0.075, SY = -0.08;
  K.add("solenoid", lathe([[0.012, -0.05], [0.03, -0.05], [0.03, -0.044], [0.014, -0.044], [0.014, 0.044], [0.03, 0.044], [0.03, 0.05], [0.012, 0.05]], 40), "white", sg).position.set(SX, SY, 0);
  for (let k = 0; k < 4; k++) { const coil = K.add("solenoid", helix(0.02 + k * 0.0022, 0.086, 24, 0.0013), "copper", sg); coil.position.set(SX, SY - 0.043, 0); }
  const plunger = new THREE.Group(); plunger.position.set(SX, SY, 0); sg.add(plunger);
  K.add("solenoid", cyl(0.009, 0.08, 24), "steel", plunger);
  K.add("solenoid", cyl(0.004, 0.04, 12), "steel", plunger).position.y = 0.055;
  K.add("solenoid", cyl(0.012, 0.004, 24), "steel", plunger).position.y = 0.076;
  const pSpr = K.add("solenoid", helix(0.007, 0.022, 6, 0.001), "steel", sg); pSpr.position.set(SX, SY + 0.05, 0);
  for (const s of [-1, 1]) K.add("solenoid", box(0.004, 0.11, 0.03), "steel", sg).position.set(SX + s * 0.034, SY, -0.004);
  K.add("solenoid", box(0.072, 0.004, 0.03), "steel", sg).position.set(SX, SY - 0.055, -0.004);
  K.add("solenoid", tube([[SX, SY - 0.05, 0.0], [SX - 0.02, SY - 0.09, 0.0], [0.06, -0.19, 0]], 0.004, 20), "copper", sg);
  K.add("solenoid", tube([[-0.06, -0.06, 0.0], [0.0, -0.02, 0.012], [SX - 0.02, SY + 0.06, 0.012], [SX, SY + 0.05, 0.0]], 0.004, 30), "copper", sg);
  // handle (toggle) + linkage + trip spring
  const hgp = K.group("handle"); const tog = new THREE.Group(); tog.position.set(-0.17, 0.03, 0); hgp.add(tog);
  K.add("handle", toZ(cyl(0.028, 0.05, 40)), "black", tog);
  const tl = new THREE.Shape(); tl.moveTo(-0.012, 0); tl.lineTo(-0.009, 0.075); tl.quadraticCurveTo(0, 0.085, 0.009, 0.075); tl.lineTo(0.012, 0); tl.closePath();
  const togm = K.add("handle", extrude(tl, 0.036, 0.004), "black", tog); togm.rotation.z = Math.PI / 2;
  for (let i = 0; i < 4; i++) { const rib = K.add("handle", box(0.02, 0.002, 0.038), "dark", tog); rib.position.set(0, 0.03 + i * 0.012, 0.0); }
  K.add("handle", toZ(cyl(0.006, 0.07, 16)), "steel", tog);
  // front slot surround on the removed half: guide cheeks for the toggle
  const lg = K.group("linkage");
  const link1 = K.add("linkage", box(1, 0.008, 0.012), "steel", lg), link2 = K.add("linkage", box(1, 0.008, 0.012), "steel", lg);
  const latch = new THREE.Group(); latch.position.set(-0.03, 0.08, 0); lg.add(latch);
  const latchS = new THREE.Shape(); latchS.moveTo(0, 0); latchS.lineTo(0.05, -0.01); latchS.lineTo(0.06, 0.004); latchS.lineTo(0.05, 0.012); latchS.lineTo(0, 0.01); latchS.closePath();
  K.add("linkage", extrude(latchS, 0.014, 0.001), "dark", latch);
  K.add("linkage", toZ(cyl(0.005, 0.024, 12)), "steel", latch);
  const spring = K.add("linkage", helix(0.007, 1, 12, 0.0014), "steel", lg);
  const tripBar = K.add("linkage", box(0.006, 0.16, 0.012), "white", lg); tripBar.position.set(-0.035, -0.01, 0.02);
  // pivot pins at the link joints
  const setLink = (m, a, b) => { m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.x = a.distanceTo(b); m.rotation.z = Math.atan2(b.y - a.y, b.x - a.x); };
  // arc glow
  const arc = glowSprite("rgba(170,220,255,1)"); arc.scale.setScalar(0.12); arc.position.set(0.1, 0.11, 0.03); arc.renderOrder = 30; cgp.add(arc);
  const st = { on: 1, surge: 0 };
  const curPts = [[0.06, 0.25, 0.04], [0.06, 0.2, 0.04], [0.09, 0.16, 0.04], [0.094, 0.11, 0.04], [0.06, 0.06, 0.04], [0.02, 0.02, 0.04], [-0.03, -0.04, 0.04], [-0.058, -0.06, 0.04], [-0.058, -0.17, 0.04], [-0.02, -0.12, 0.04], [0.04, -0.01, 0.04], [SX, SY + 0.05, 0.04], [SX, SY - 0.05, 0.04], [SX - 0.02, SY - 0.09, 0.04], [0.06, -0.2, 0.04], [0.06, -0.25, 0.04]];
  const cY = new THREE.Color(0xffe066), cR = new THREE.Color(0xff4a2a);
  K.flow({ pts: curPts, c0: 0xffe066, n: 34, speed: 0.22, size: 0.016, colorAt: (u, c) => c.copy(cY).lerp(cR, st.surge), active: () => st.on });
  const hud = makeBreakerHud();
  const lb = [
    mkLabel66(K.root, "① Normal 12 A load", "#3ae07a", 0.0, 0.40, 0.10, 0.32),
    mkLabel66(K.root, "② Overload heats strip", "#f59e0b", 0.0, 0.40, 0.10, 0.33),
    mkLabel66(K.root, "③ Bimetal bends bar", "#fb923c", 0.0, 0.40, 0.10, 0.33),
    mkLabel66(K.root, "④ Short → coil snaps!", "#ef4444", 0.0, 0.40, 0.10, 0.33),
    mkLabel66(K.root, "⑤ Contacts snap open", "#f59e0b", 0.0, 0.40, 0.10, 0.33),
    mkLabel66(K.root, "⑥ Arc chute quenches", "#7fd8ff", 0.0, 0.40, 0.10, 0.33),
  ];
  const CAMS = [
    [[0.0, 0.02, 0], 0.78, [0.3, 0.25, 1.8]],
    [[-0.06, -0.11, 0], 0.54, [-0.3, 0.2, 1.7]],
    [[-0.05, -0.06, 0], 0.54, [-0.2, 0.2, 1.7]],
    [[0.07, -0.08, 0], 0.54, [0.4, 0.2, 1.7]],
    [[-0.02, 0.08, 0], 0.58, [0.1, 0.3, 1.7]],
    [[0.14, 0.11, 0], 0.52, [0.5, 0.25, 1.7]],
  ];
  return { K, closeup: "contacts", steps: CB_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { housing: [0, 0, -0.35], terminals: [0.12, 0, 0.15], contacts: [0.05, 0.12, 0.2], arcChute: [0.28, 0.1, 0.15], bimetal: [-0.15, -0.12, 0.2], solenoid: [0.15, -0.12, 0.22], handle: [-0.28, 0.05, 0.15], linkage: [-0.1, 0.1, 0.28] },
    animate(t) {
      const p = ((t % CB_T) + CB_T) % CB_T, ph = stepIdx(CB_STEPS, p);
      const surge = ph === 0 ? 0 : ph === 1 ? 0.45 * sm((p - 6) / 4.5) : ph === 2 ? 0.45 + 0.35 * sm((p - 12) / 4.5) : ph === 3 ? 1.0 : 0;
      st.surge = surge;
      const tripped = p >= 24.0 && p < 34.8;
      const openK = p < 24.0 ? 0 : p < 24.6 ? sm((p - 24.0) / 0.6) : p < 34.8 ? 1 : 1 - sm((p - 34.8) / 1.0);
      arm.rotation.z = openK * 0.42;
      st.on = p < 24.1 ? 1 : p > 35.4 ? sm((p - 35.4) / 0.5) : 0;
      const bend = ph === 0 ? 0 : ph === 1 ? 0.35 * sm((p - 6) / 5) : ph === 2 ? 0.35 + 0.65 * sm((p - 12) / 4.5) : ph === 3 ? 1.0 : Math.max(0, 1 - sm((p - 24) / 6));
      strip.rotation.z = -bend * 0.16;
      const magKick = ph === 3 ? sm((p - 19.0) / 1.2) : ph === 4 && p < 25.5 ? 1 - sm((p - 24.0) / 1.5) : 0;
      plunger.position.y = SY + 0.032 * magKick;
      const tOn = 0.55, tOff = -0.55;
      tog.rotation.z = p < 24.0 ? tOn : p < 24.8 ? lerp(tOn, tOff, sm((p - 24.0) / 0.8)) : p < 34.8 ? tOff : lerp(tOff, tOn, sm((p - 34.8) / 1.0));
      latch.rotation.z = tripped ? 0.35 * sm((p - 24.0) / 0.35) : 0;
      const arcVis = p >= 24.2 && p < 34.0 ? (p < 30 ? sm((p - 24.2) / 0.8) : 1 - sm((p - 30) / 3.8)) * (0.65 + 0.35 * Math.sin(p * 42)) : 0;
      arc.material.opacity = clamp(arcVis, 0, 1);
      arc.position.x = p >= 30 ? lerp(0.10, 0.155, sm((p - 30) / 3.5)) : 0.10;
      const a = V(-0.17 + Math.cos(tog.rotation.z + Math.PI / 2) * -0.02, 0.03 + Math.sin(tog.rotation.z) * 0.02, 0.025);
      const armTip = V(Math.cos(0.81 + arm.rotation.z) * 0.06, Math.sin(0.81 + arm.rotation.z) * 0.06, 0.025);
      const knee = V(-0.06, lerp(0.06, 0.1, openK), 0.025);
      setLink(link1, a, knee); setLink(link2, knee, armTip);
      const sa = V(0.02, 0.06, 0.02), sb = V(-0.12, 0.17, 0.02); spring.position.copy(sb); spring.scale.set(1, sa.distanceTo(sb) * (1 - openK * 0.15), 1); spring.quaternion.setFromUnitVectors(V(0, 1, 0), sa.clone().sub(sb).normalize());
      tripBar.position.x = -0.035 + Math.max(bend * 0.012, magKick * 0.015);
      fadeLb3(lb, ph); fitLabels66(lb, ph);
      hud.draw(p);
    } };
}

// =============== Pop-up toaster ===============
export function buildToaster() {
  const K = new Kit();
  const solid = (m, hex, rough = 0.35, metal = 0.85) => { m.material = m.material.clone(); m.material.color.set(hex); m.material.opacity = 1; m.material.transparent = false; m.material.depthWrite = true; m.material.roughness = rough; m.material.metalness = metal; m.material.side = THREE.DoubleSide; m.material.userData.housing = false; m.renderOrder = 0; return m; };
  const sg = K.group("shell", K.root, true);
  // brushed stainless shell: back wall + two rounded end caps, front (+z) wall removed as the cutaway
  solid(K.add("shell", rbox(0.5, 0.3, 0.008, 0.03), "steel", sg), 0xc9ced4, 0.32, 0.9).position.set(0, 0.17, -0.15);
  for (const s of [-1, 1]) {
    const cap = solid(K.add("shell", latheArc66([[0.15, 0.02], [0.152, 0.05], [0.152, 0.29], [0.15, 0.32], [0.144, 0.32], [0.146, 0.29], [0.146, 0.05], [0.144, 0.02]], 48, s > 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI), "steel", sg), 0xc9ced4, 0.3, 0.9);
    cap.position.x = s * 0.1;
    // brushed highlight band
    const band = solid(K.add("shell", latheArc66([[0.1535, 0.15], [0.1535, 0.165]], 48, s > 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI), "steel", sg), 0xe3e7eb, 0.2, 0.95); band.position.x = s * 0.1;
  }
  // lower front lip and top deck so the cut edge reads as sheet metal
  solid(K.add("shell", box(0.2, 0.035, 0.006), "steel", sg), 0xc9ced4, 0.32, 0.9).position.set(0, 0.04, 0.15);
  const top = solid(K.add("shell", rbox(0.5, 0.3, 0.01, 0.05), "steel", sg), 0xd3d8dd, 0.28, 0.9); top.rotation.x = Math.PI / 2; top.position.y = 0.326;
  const base = K.add("shell", rbox(0.52, 0.31, 0.03, 0.05), "black", sg); base.rotation.x = Math.PI / 2; base.position.y = 0.012;
  for (const [x, z] of [[-0.2, -0.11], [0.2, -0.11], [-0.2, 0.11], [0.2, 0.11]]) { const f = K.add("shell", lathe([[0, 0], [0.017, 0], [0.018, 0.006], [0.014, 0.014], [0, 0.014]], 20), "black", sg); f.position.set(x, -0.014, z); }
  for (const z of [-0.06, 0.06]) { const sl = K.add("shell", rbox(0.3, 0.04, 0.004, 0.015), "black", sg); sl.rotation.x = Math.PI / 2; sl.position.set(-0.03, 0.331, z); sl.scale.set(1, 0.9, 1);
    for (const s of [-1, 1]) { const lip = solid(K.add("shell", box(0.3, 0.004, 0.012), "steel", sg), 0xdfe3e7, 0.25, 0.9); lip.position.set(-0.03, 0.322, z + s * 0.022); } }
  // crumb tray: slide-out stainless tray with pull lip under the base
  const tray = solid(K.add("shell", box(0.42, 0.004, 0.24), "steel", sg), 0xb8bec5, 0.35, 0.85); tray.position.set(-0.02, 0.03, 0.0);
  solid(K.add("shell", box(0.012, 0.018, 0.12), "steel", sg), 0xb8bec5, 0.35, 0.85).position.set(0.2, 0.03, 0.15);
  K.add("shell", rbox(0.03, 0.012, 0.012, 0.004), "black", sg).position.set(0.21, 0.03, 0.15);
  // vertical chrome guide rails for the carriage + bread centring wires
  for (const x of [-0.15, 0.09]) for (const z of [-0.125, 0.125]) { const gr = solid(K.add("shell", cyl(0.0025, 0.27, 12), "steel", sg), 0xe8ecf0, 0.15, 1); gr.position.set(x, 0.175, z); }
  for (const z of [-0.03, -0.09, 0.03, 0.09]) for (const x of [-0.15, 0.09]) { const w = K.add("shell", tube([[x, 0.05, z + (z < 0 ? -0.012 : 0.012)], [x, 0.16, z], [x, 0.3, z + (z < 0 ? -0.012 : 0.012)]], 0.0012, 12), "steel", sg); }
  // heating elements: mica boards laced with flat nichrome ribbon
  const eg = K.group("elements"); let coilMat = null;
  for (const z of [-0.105, -0.018, 0.018, 0.105]) {
    const mb = K.add("elements", box(0.3, 0.2, 0.003), "clearPlastic", eg); mb.material.color.set(0xd8b878); mb.material.opacity = 0.7; mb.position.set(-0.03, 0.17, z);
    for (const x of [-0.17, 0.11]) for (const y of [0.085, 0.255]) { const rv = K.add("elements", toZ(cyl(0.003, 0.006, 10)), "steel", eg); rv.position.set(x, y, z); }
    const zz = z + (z > 0 ? -0.004 : 0.004) * Math.sign(Math.abs(z) - 0.05);
    const rib = K.add("elements", tube(zigzag(-0.17, 0.11, 0.09, 0.25, 22, 0), 0.0012, 260), "tungsten", eg); rib.position.z = zz; rib.scale.z = 3.2; coilMat = rib.material;
    // mica support brackets to the chassis
    for (const x of [-0.17, 0.11]) K.add("elements", box(0.006, 0.012, 0.02), "steel", eg).position.set(x, 0.06, z);
  }
  // toast slices with darker crust rim
  const tgp = K.group("toast"); const bread = new THREE.Shape();
  bread.moveTo(-0.1, 0); bread.lineTo(0.1, 0); bread.lineTo(0.1, 0.16); bread.bezierCurveTo(0.12, 0.2, 0.09, 0.235, 0.05, 0.225); bread.bezierCurveTo(0.02, 0.245, -0.02, 0.245, -0.05, 0.225); bread.bezierCurveTo(-0.09, 0.235, -0.12, 0.2, -0.1, 0.16); bread.closePath();
  const crust = new THREE.Shape();
  crust.moveTo(-0.106, -0.006); crust.lineTo(0.106, -0.006); crust.lineTo(0.106, 0.16); crust.bezierCurveTo(0.127, 0.203, 0.094, 0.242, 0.052, 0.232); crust.bezierCurveTo(0.021, 0.252, -0.021, 0.252, -0.052, 0.232); crust.bezierCurveTo(-0.094, 0.242, -0.127, 0.203, -0.106, 0.16); crust.closePath();
  const toastG = new THREE.Group(); tgp.add(toastG); let toastMat = null, crustMat = null;
  for (const z of [-0.06, 0.06]) {
    const cm = K.add("toast", extrude(crust, 0.022, 0.004, 24), "orange", toastG); cm.position.set(-0.03, 0.074, z); crustMat = cm.material; crustMat.color.set(0xb5763a);
    const m = K.add("toast", extrude(bread, 0.024, 0.004, 24), "orange", toastG); m.position.set(-0.03, 0.075, z - 0.001); toastMat = m.material; toastMat.color.set(0xf3dfae); toastMat.normalScale.set(0.6, 0.6);
  }
  // carriage + guide rod
  const cg = K.group("carriage"); const car = new THREE.Group(); cg.add(car);
  for (const z of [-0.06, 0.06]) { K.add("carriage", box(0.22, 0.006, 0.03), "steel", car).position.set(-0.03, 0.07, z); for (const x of [-0.12, 0.06]) K.add("carriage", box(0.004, 0.08, 0.004), "steel", car).position.set(x, 0.1, z + 0.016); }
  K.add("carriage", box(0.07, 0.006, 0.16), "steel", car).position.set(0.13, 0.07, 0);
  const slider = K.add("carriage", rbox(0.03, 0.05, 0.04, 0.006), "dark", car); slider.position.set(0.19, 0.08, 0);
  const rod = solid(K.add("carriage", cyl(0.005, 0.27, 16), "steel", cg), 0xe8ecf0, 0.15, 1); rod.position.set(0.19, 0.16, 0);
  K.add("carriage", cyl(0.009, 0.006, 20), "steel", cg).position.set(0.19, 0.028, 0);
  K.add("carriage", cyl(0.009, 0.006, 20), "steel", cg).position.set(0.19, 0.296, 0);
  const hook = K.add("carriage", box(0.012, 0.03, 0.012), "steel", car); hook.position.set(0.19, 0.09, 0.024);
  // steel armature plate on the carriage that the electromagnet holds
  const armPlate = K.add("carriage", cyl(0.016, 0.003, 28), "steel", car); armPlate.position.set(0.19, 0.052, 0.05);
  K.add("carriage", cyl(0.004, 0.012, 12), "steel", car).position.set(0.19, 0.058, 0.05);
  // return spring
  const spg = K.group("spring"); const spr = K.add("spring", helix(0.011, 1, 12, 0.0018), "steel", spg); spr.position.set(0.19, 0.0, 0);
  // lever (outside): steel link through the end-cap slot + moulded plastic push knob
  const lg = K.group("lever"); const lev = new THREE.Group(); lg.add(lev);
  K.add("lever", box(0.06, 0.008, 0.012), "steel", lev).position.set(0.23, 0.08, 0);
  const knob = K.add("lever", lathe([[0, 0], [0.02, 0], [0.026, 0.008], [0.026, 0.024], [0.02, 0.032], [0, 0.032]], 36), "black", lev); knob.rotation.z = -Math.PI / 2; knob.position.set(0.255, 0.08, 0);
  for (let i = 0; i < 3; i++) { const rr = K.add("lever", new THREE.TorusGeometry(0.0265, 0.0012, 6, 32), "dark", lev); rr.rotation.y = Math.PI / 2; rr.position.set(0.262 + i * 0.007, 0.08, 0); }
  // latch + electromagnet: iron core, wound coil, steel yoke bracket
  const mg = K.group("latch");
  K.add("latch", cyl(0.012, 0.04, 20), "steel", mg).position.set(0.19, 0.04, 0.05);
  K.add("latch", cyl(0.017, 0.003, 28), "steel", mg).position.set(0.19, 0.06, 0.05);
  const mcoil = K.add("latch", helix(0.017, 0.032, 14, 0.0016), "copper", mg); mcoil.position.set(0.19, 0.024, 0.05);
  const mcoil2 = K.add("latch", helix(0.0195, 0.032, 14, 0.0016), "copper", mg); mcoil2.position.set(0.19, 0.024, 0.05);
  K.add("latch", box(0.05, 0.006, 0.04), "dark", mg).position.set(0.19, 0.02, 0.05);
  K.add("latch", box(0.006, 0.04, 0.04), "steel", mg).position.set(0.164, 0.036, 0.05);
  screw66(K, "latch", mg, "steel", [0.19, 0.017, 0.05], 0.005, 0.004, "-y");
  const glowM = glowSprite("rgba(120,200,255,0.9)"); glowM.scale.setScalar(0.06); glowM.position.set(0.19, 0.06, 0.05); glowM.renderOrder = 30; mg.add(glowM);
  // browning knob + timer board
  const kg = K.group("knob");
  const dial = K.add("knob", lathe([[0.0, 0.0], [0.026, 0.0], [0.028, 0.006], [0.024, 0.018], [0.0, 0.02]], 40, 16).rotateX(Math.PI / 2), "knurl", kg); dial.position.set(0.15, 0.1, 0.152);
  for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; const kn = K.add("knob", box(0.002, 0.002, 0.014), "dark", kg); kn.position.set(0.15 + Math.cos(a) * 0.0275, 0.1 + Math.sin(a) * 0.0275, 0.161); }
  K.add("knob", box(0.004, 0.018, 0.004), "white", kg).position.set(0.15, 0.11, 0.174);
  const pcb = K.add("knob", rbox(0.08, 0.06, 0.003, 0.004), "green", kg); pcb.position.set(0.15, 0.1, 0.14); pcb.material.color.set(0x1f7a3e);
  // PCB components: electrolytic capacitor, resistors, IC, potentiometer shaft to the dial
  const capc = K.add("knob", toZ(cyl(0.006, 0.014, 16)), "blue", kg); capc.position.set(0.125, 0.085, 0.148);
  K.add("knob", box(0.014, 0.005, 0.004), "orange", kg).position.set(0.172, 0.118, 0.144);
  K.add("knob", box(0.012, 0.012, 0.003), "black", kg).position.set(0.15, 0.1, 0.143);
  K.add("knob", box(0.01, 0.005, 0.004), "white", kg).position.set(0.172, 0.084, 0.144);
  const pot = K.add("knob", toZ(cyl(0.009, 0.008, 20)), "steel", kg); pot.position.set(0.15, 0.1, 0.148);
  for (const [x, y] of [[0.118, 0.124], [0.182, 0.124], [0.118, 0.076], [0.182, 0.076]]) screw66(K, "knob", kg, "steel", [x, y, 0.1415], 0.003, 0.002, "z");
  const st = { heat: 0, mag: 0 };
  // flows: current + heat
  for (const z of [-0.105, 0.105]) K.flow({ pts: [[0.11, 0.25, z], [-0.03, 0.26, z], [-0.17, 0.25, z]], c0: 0xffe066, n: 8, speed: 0.2, size: 0.014, active: () => st.heat });
  for (const z of [-0.06, 0.06]) for (const s of [-1, 1]) for (const y of [0.12, 0.2]) K.flow({ pts: [[-0.03, y, z + s * 0.045], [-0.03, y, z + s * 0.014]], c0: 0xff7a2a, n: 3, speed: 0.06, size: 0.016, active: () => st.heat });
  K.flow({ pts: [[0.12, 0.02, 0.09], [0.19, 0.02, 0.09], [0.19, 0.05, 0.075]], c0: 0x7fd0ff, n: 5, speed: 0.12, size: 0.012, active: () => st.mag });
  const pale = new THREE.Color(0xf3dfae), gold = new THREE.Color(0xc98a3a), dark = new THREE.Color(0x8a5224);
  const hud = makeToasterHud();
  const lb = [
    mkLabel66(K.root, "① Push lever down", "#f59e0b", 0.0, 0.45, 0.12, 0.32),
    mkLabel66(K.root, "② Latch closes power", "#38bdf8", 0.0, 0.45, 0.12, 0.33),
    mkLabel66(K.root, "③ Coils toast bread", "#ff6b35", 0.0, 0.45, 0.12, 0.33),
    mkLabel66(K.root, "④ Timer counts down", "#eab308", 0.0, 0.45, 0.12, 0.33),
    mkLabel66(K.root, "⑤ Magnet cuts off", "#38bdf8", 0.0, 0.45, 0.12, 0.32),
    mkLabel66(K.root, "⑥ Spring pops toast!", "#3ae07a", 0.0, 0.45, 0.12, 0.33),
  ];
  const CAMS = [
    [[0.12, 0.14, 0], 0.76, [1.2, 0.55, 1.6]],
    [[0.15, 0.06, 0.05], 0.56, [0.9, 0.35, 1.6]],
    [[0.0, 0.18, 0], 0.68, [0.7, 0.65, 1.6]],
    [[0.12, 0.12, 0.12], 0.58, [0.7, 0.45, 1.7]],
    [[0.16, 0.06, 0.05], 0.56, [0.9, 0.35, 1.6]],
    [[0.02, 0.22, 0], 0.74, [0.8, 0.6, 1.6]],
  ];
  return { K, closeup: "elements", steps: TS_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { shell: [0, 0, -0.45], toast: [0, 0.35, 0], carriage: [0.1, 0.12, 0.25], spring: [0.25, -0.05, 0.2], lever: [0.25, 0.05, 0.05], latch: [0.15, -0.12, 0.25], elements: [0, 0.05, 0.35], knob: [0.05, 0, 0.25] },
    animate(t) {
      const p = ((t % TS_T) + TS_T) % TS_T, ph = stepIdx(TS_STEPS, p);
      const down = p < 1.2 ? 0 : p < 4.5 ? sm((p - 1.2) / 3.3) : p < 30.2 ? 1 : p < 31.2 ? 1 - sm((p - 30.2) / 1.0) : p < 32.0 ? -0.08 * Math.sin(((p - 31.2) / 0.8) * Math.PI) : 0;
      const y = 0.06 - down * 0.11; car.position.y = y; toastG.position.y = y; lev.position.y = y;
      spr.position.y = 0.105 + y; spr.scale.y = Math.max(0.02, 0.29 - (0.105 + y));
      const magOn = p >= 7.0 && p < 25.5; st.mag = magOn ? 1 : 0;
      const hk = p >= 7.0 && p < 25.5 ? sm((p - 7.0) / 3.5) : p >= 25.5 ? Math.max(0, 1 - (p - 25.5) / 4.5) : 0;
      st.heat = hk;
      if (!coilMat.userData.hl) { coilMat.emissive.set(0xff5a1a); coilMat.emissiveIntensity = hk * 5; }
      glowM.material.opacity = st.mag * (0.5 + 0.3 * Math.sin(p * 6));
      const b = clamp((p - 9) / 18, 0, 1);
      if (!toastMat.userData.hl) toastMat.color.copy(pale).lerp(gold, Math.min(1, b * 1.3)).lerp(dark, Math.max(0, b - 0.75) * 1.2);
      fadeLb3(lb, ph); fitLabels66(lb, ph);
      hud.draw(p);
    } };
}

// =============== Magnetic rice cooker ===============
export function buildRiceCooker() {
  const K = new Kit();
  const og = K.group("outerPot", K.root, true);
  const enamel = (m, hex, rough = 0.22) => { m.material = m.material.clone(); m.material.color.set(hex); m.material.opacity = 1; m.material.transparent = false; m.material.depthWrite = true; m.material.roughness = rough; m.material.metalness = 0.05; m.material.clearcoat = 1; m.material.side = THREE.DoubleSide; m.material.userData.housing = false; m.renderOrder = 0; return m; };
  // enamelled steel outer pot, camera-facing front cut away; real wall thickness, rolled rim, inner liner
  const opOuter = [[0.0, 0.0], [0.2, 0.0], [0.225, 0.02], [0.232, 0.06], [0.232, 0.27], [0.24, 0.285], [0.24, 0.3], [0.215, 0.3]];
  enamel(K.add("outerPot", latheArc66(shellProfile66(opOuter, 0.006), 96, Math.PI * 0.62, Math.PI * 1.26), "white", og), 0x3f8f5a);
  enamel(K.add("outerPot", latheArc66([[0.214, 0.012], [0.214, 0.285], [0.208, 0.285], [0.208, 0.012]], 96, Math.PI * 0.62, Math.PI * 1.26), "white", og), 0xdfe6ea, 0.3);
  enamel(K.add("outerPot", latheArc66([[0.2335, 0.12], [0.2335, 0.15]], 96, Math.PI * 0.62, Math.PI * 1.26), "white", og), 0xf2efe4);
  const rimR = K.add("outerPot", latheArc66([[0.236, 0.296], [0.243, 0.296], [0.243, 0.303], [0.236, 0.303]], 96, Math.PI * 0.62, Math.PI * 1.26), "steel", og); rimR.material.side = THREE.DoubleSide;
  K.add("outerPot", lathe([[0.0, -0.004], [0.2, -0.004], [0.2, 0.002], [0.0, 0.002]], 64), "steel", og);
  // Bakelite ear handles with steel mounting brackets and screws
  for (const s of [-1, 1]) {
    const h = K.add("outerPot", tube([[s * 0.236, 0.245, 0], [s * 0.275, 0.252, 0], [s * 0.292, 0.225, 0], [s * 0.275, 0.198, 0], [s * 0.236, 0.205, 0]], 0.013, 32), "black", og); h.scale.z = 1.25;
    const br = K.add("outerPot", rbox(0.012, 0.062, 0.05, 0.004), "steel", og); br.position.set(s * 0.236, 0.225, 0);
    for (const yy of [0.245, 0.205]) screw66(K, "outerPot", og, "steel", [s * 0.243, yy, 0], 0.005, 0.003, s > 0 ? "x" : "-x");
  }
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5; K.add("outerPot", cyl(0.02, 0.02, 20), "black", og).position.set(Math.cos(a) * 0.17, -0.008, Math.sin(a) * 0.17); }
  const lg = K.group("lid", K.root, true);
  const lidM = K.add("lid", latheArc66(shellProfile66([[0.0, 0.37], [0.06, 0.368], [0.14, 0.355], [0.2, 0.335], [0.235, 0.31], [0.24, 0.302], [0.23, 0.3]], 0.004), 96, Math.PI * 0.62, Math.PI * 1.26), "steel", lg); lidM.material.side = THREE.DoubleSide; lidM.material.roughness = 0.25;
  K.add("lid", latheArc66([[0.236, 0.3], [0.243, 0.3], [0.243, 0.307], [0.236, 0.307]], 96, Math.PI * 0.62, Math.PI * 1.26), "steel", lg).material.side = THREE.DoubleSide;
  const vent = K.add("lid", cyl(0.004, 0.006, 12), "dark", lg); vent.position.set(-0.08, 0.362, -0.06);
  K.add("lid", lathe([[0.0, 0.366], [0.022, 0.366], [0.026, 0.38], [0.03, 0.395], [0.02, 0.405], [0.0, 0.407]], 40, 20), "black", lg);
  K.add("lid", cyl(0.006, 0.012, 12), "steel", lg).position.y = 0.37;
  // inner pot + rice + water
  const ig = K.group("innerPot");
  K.add("innerPot", lathe([[0.0, 0.065], [0.165, 0.065], [0.172, 0.075], [0.175, 0.27], [0.19, 0.285], [0.19, 0.29], [0.168, 0.29], [0.168, 0.075], [0.16, 0.07], [0.0, 0.07]], 96), "steel", ig); { const im = K.parts.innerPot.meshes.at(-1); im.material.side = THREE.DoubleSide; im.material.color.set(0xd5d9dc); im.material.roughness = 0.35; }
  for (const s of [-1, 1]) K.add("innerPot", tube([[s * 0.18, 0.287, 0.04], [s * 0.21, 0.29, 0.0], [s * 0.18, 0.287, -0.04]], 0.005, 16), "steel", ig);
  const rg = K.group("rice");
  const riceM = K.add("rice", cyl(0.164, 1, 64), "white", rg); riceM.material.color.set(0xf4f0e2); riceM.material.normalScale.set(1.2, 1.2);
  const wat = new THREE.Mesh(cyl(0.165, 1, 64), waterMat(K, "rice", 0x6cc0ff, 0.35)); wat.userData.part = "rice"; rg.add(wat); K.parts.rice.meshes.push(wat);
  // heater plate + element
  const hg = K.group("heater");
  K.add("heater", lathe([[0.025, 0.04], [0.17, 0.04], [0.172, 0.05], [0.168, 0.064], [0.025, 0.064]], 96), "dark", hg).material.color.set(0x8a8f98);
  const ele = K.add("heater", new THREE.TorusGeometry(0.12, 0.009, 14, 96).rotateX(Math.PI / 2), "tungsten", hg); ele.position.y = 0.032;
  for (const x of [0.11, 0.13]) K.add("heater", tube([[x, 0.028, 0], [x + 0.05, 0.015, 0], [x + 0.08, 0.01, 0.02]], 0.004, 12), "copper", hg);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.3; screw66(K, "heater", hg, "steel", [Math.cos(a) * 0.15, 0.036, Math.sin(a) * 0.15], 0.006, 0.004, "-y"); }
  K.add("heater", new THREE.TorusGeometry(0.12, 0.012, 12, 96, Math.PI * 1.8).rotateX(Math.PI / 2), "dark", hg).position.y = 0.04;
  const hglow = new THREE.PointLight(0xff6a20, 0, 0.6, 1.5); hglow.position.y = 0.02; hg.add(hglow);
  // magnet assembly
  const mg = K.group("magnet");
  const ferrite = K.add("magnet", cyl(0.022, 0.012, 32), "dark", mg); ferrite.position.y = 0.062; ferrite.material.color.set(0x4a4e58);
  const pm = new THREE.Group(); mg.add(pm);
  K.add("magnet", lathe([[0.0, -0.02], [0.022, -0.02], [0.022, 0.0], [0.018, 0.0], [0.018, -0.016], [0.0, -0.016]], 32), "red", pm);
  K.add("magnet", cyl(0.016, 0.014, 24), "steel", pm).position.y = -0.008;
  K.add("magnet", cyl(0.004, 0.05, 12), "steel", pm).position.y = -0.045;
  const msp = K.add("magnet", helix(0.012, 1, 6, 0.0016), "steel", mg); msp.position.y = -0.04;
  // brass guide sleeve for the spring-loaded permanent magnet + steel keeper disc under the inner pot
  const sleeve = K.add("magnet", lathe([[0.024, -0.05], [0.028, -0.05], [0.028, 0.05], [0.024, 0.05], [0.024, -0.05]], 40), "brass", mg); sleeve.material.side = THREE.DoubleSide;
  const keeper = K.add("magnet", cyl(0.026, 0.003, 32), "steel", mg); keeper.position.y = 0.069;
  K.add("magnet", cyl(0.034, 0.004, 32), "dark", mg).position.y = -0.053;
  for (const s of [-1, 1]) screw66(K, "magnet", mg, "steel", [s * 0.03, -0.055, 0], 0.004, 0.003, "-y");
  // lever
  const lvg = K.group("lever"); const lev = new THREE.Group(); lev.position.set(0.09, -0.02, 0); lvg.add(lev);
  K.add("lever", bar(V(-0.09, 0, 0), V(0.13, 0.0, 0), 0.008, 0.016), "steel", lev);
  K.add("lever", toZ(cyl(0.006, 0.03, 12)), "brass", lev);
  K.add("lever", box(0.012, 0.012, 0.02), "steel", lev).position.set(-0.09, 0.006, 0);
  // switch + lamps
  const swg = K.group("switch");
  const panel = K.add("switch", rbox(0.06, 0.1, 0.02, 0.008), "black", swg); panel.rotation.y = Math.PI / 2; panel.position.set(0.24, 0.06, 0);
  const btn = new THREE.Group(); swg.add(btn);
  // snap-action switch: stacked spring contact blades with silver contacts and insulating spacer
  for (const [yy, col] of [[0.0, "brass"], [0.012, "copper"]]) { const bl = K.add("switch", box(0.05, 0.002, 0.012), col, swg); bl.position.set(0.2, yy - 0.03, -0.03); }
  K.add("switch", rbox(0.012, 0.03, 0.016, 0.002), "white", swg).position.set(0.176, -0.024, -0.03);
  for (const yy of [-0.03, -0.018]) { const c = K.add("switch", cyl(0.004, 0.003, 12), "steel", swg); c.position.set(0.222, yy + 0.003, -0.03); }
  for (const zz of [0.02, -0.02]) { const bz = K.add("switch", toZ(ringGeo(0.011, 0.008, 0.004, 20)), "steel", swg); bz.rotation.x = Math.PI / 2; bz.position.set(0.25, 0.04, zz); }
  K.add("switch", rbox(0.03, 0.03, 0.03, 0.006), "red", btn).position.set(0.255, 0.07, 0);
  const lampC = new THREE.Mesh(new THREE.SphereGeometry(0.008, 16, 10), new THREE.MeshPhysicalMaterial({ color: 0xff3030, emissive: 0xff2020, emissiveIntensity: 0, roughness: 0.2 }));
  const lampW = new THREE.Mesh(new THREE.SphereGeometry(0.008, 16, 10), new THREE.MeshPhysicalMaterial({ color: 0x30ff70, emissive: 0x20ff60, emissiveIntensity: 0, roughness: 0.2 }));
  lampC.position.set(0.25, 0.04, 0.02); lampW.position.set(0.25, 0.04, -0.02);
  for (const l of [lampC, lampW]) { l.userData.part = "switch"; swg.add(l); K.parts.switch.meshes.push(l); }
  // flows
  const st = { heat: 0, cur: 0, steam: 0, mag: 0 };
  K.flow({ pts: [[0.32, 0.01, 0.05], [0.2, 0.012, 0.03], [0.13, 0.028, 0.0], [0.0, 0.03, -0.12], [-0.12, 0.03, 0.0]], c0: 0xffe066, n: 14, speed: 0.22, size: 0.014, active: () => st.cur });
  for (const [x, z] of [[0.09, 0], [-0.09, 0], [0, 0.09], [0, -0.09]]) K.flow({ pts: [[x, 0.04, z], [x, 0.1, z], [x * 0.8, 0.18, z * 0.8]], c0: 0xff7a2a, n: 4, speed: 0.06, size: 0.016, active: () => st.heat });
  for (const [x, z] of [[0.05, 0.03], [-0.05, -0.02], [0.0, -0.06]]) K.flow({ pts: [[x, 0.2, z], [x * 1.2, 0.3, z], [x * 1.6, 0.45, z], [x * 2, 0.55, z]], c0: 0xe8f4ff, c1: 0xaad8ff, n: 6, speed: 0.12, size: 0.018, active: () => st.steam });
  const hud = makeRiceHud();
  const lb = [
    mkLabel66(K.root, "① Press cook lever", "#f59e0b", 0.0, 0.52, 0.10, 0.32),
    mkLabel66(K.root, "② Boil water 100°C", "#ff6b35", 0.0, 0.52, 0.10, 0.32),
    mkLabel66(K.root, "③ 100°C stays magnetic", "#38bdf8", 0.0, 0.52, 0.10, 0.34),
    mkLabel66(K.root, "④ Water dry → >103°C", "#ef4444", 0.0, 0.52, 0.10, 0.34),
    mkLabel66(K.root, "⑤ Curie loses magnet", "#ef4444", 0.0, 0.52, 0.10, 0.34),
    mkLabel66(K.root, "⑥ Snap → Keep Warm", "#3ae07a", 0.0, 0.52, 0.10, 0.33),
  ];
  const CAMS = [
    [[0.12, 0.06, 0], 0.68, [1.1, 0.45, 1.6]],
    [[0.0, 0.16, 0], 0.74, [0.7, 0.6, 1.7]],
    [[0.0, 0.08, 0], 0.64, [0.6, 0.4, 1.7]],
    [[0.0, 0.12, 0], 0.66, [0.7, 0.5, 1.7]],
    [[0.0, 0.02, 0], 0.54, [0.7, 0.25, 1.6]],
    [[0.14, 0.08, 0], 0.68, [1.1, 0.4, 1.6]],
  ];
  return { K, closeup: "magnet", steps: RC_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { outerPot: [0, -0.2, -0.4], lid: [0, 0.4, 0], innerPot: [0, 0.26, 0], rice: [0, 0.4, 0.25], heater: [0, -0.05, 0.25], magnet: [0, -0.2, 0.25], lever: [0.15, -0.25, 0.2], switch: [0.3, -0.05, 0.1] },
    animate(t) {
      const p = ((t % RC_T) + RC_T) % RC_T, ph = stepIdx(RC_STEPS, p);
      const pressed = p < 1.5 ? 0 : p < 4.0 ? sm((p - 1.5) / 2.5) : p < 30.2 ? 1 : p < 31.0 ? 1 - sm((p - 30.2) / 0.8) : 0;
      btn.position.y = -pressed * 0.022; lev.rotation.z = -pressed * 0.16;
      pm.position.y = lerp(0.0, 0.056, pressed); msp.scale.y = lerp(0.04, 0.02, pressed); msp.position.y = -0.045;
      const cooking = p >= 5.5 && p < 30.2; const warm = p >= 30.5 || p < 1.5;
      const temp = riceTemp(p);
      st.cur = cooking ? 1 : warm ? 0.25 : 0; st.heat = cooking ? 1 : 0; st.steam = p >= 9 && p < 19 ? 1 : 0;
      const em = cooking ? 1 : warm && p >= 30.5 ? 0.15 : 0;
      if (!ele.material.userData.hl) { ele.material.emissive.set(0xff5a1a); ele.material.emissiveIntensity = em * 4; }
      hglow.intensity = em * 1.2;
      const wl = p < 10 ? 0.03 : p < 19 ? lerp(0.03, 0.0, (p - 10) / 9) : 0;
      const riceH = p < 10 ? 0.06 : lerp(0.06, 0.082, Math.min(1, (p - 10) / 10));
      riceM.scale.y = riceH; riceM.position.y = 0.07 + riceH / 2; wat.visible = wl > 0.001; wat.scale.y = Math.max(0.001, wl + 0.004); wat.position.y = 0.07 + riceH - 0.002 + wl / 2;
      if (!ferrite.material.userData.hl) { ferrite.material.emissive.set(0xff3a1a); ferrite.material.emissiveIntensity = clamp((temp - 100) / 4, 0, 1) * 0.9; }
      if (!lampC.material.userData.hl) lampC.material.emissiveIntensity = cooking ? 2.5 : 0;
      if (!lampW.material.userData.hl) lampW.material.emissiveIntensity = warm && p >= 30.5 ? 2.5 : 0;
      fadeLb3(lb, ph); fitLabels66(lb, ph);
      hud.draw(p);
    } };
}

// =============== Reciprocating compressor ===============
export function buildCompressor() {
  const K = new Kit();
  const R = 0.04, Lr = 0.16, BORE = 0.048;
  const cg = K.group("crankcase", K.root, true);
  K.add("crankcase", lathe([[BORE + 0.008, 0.1], [BORE + 0.014, 0.1], [BORE + 0.014, 0.29], [BORE + 0.008, 0.29]], 72), "glass", cg, 0xcfd6e0);
  for (let i = 0; i < 7; i++) { const f = K.add("crankcase", ringGeo(BORE + 0.04, BORE + 0.013, 0.006, 64), "glass", cg, 0xcfd6e0); f.position.y = 0.13 + i * 0.024; }
  const cc = K.add("crankcase", rbox(0.2, 0.16, 0.16, 0.04), "glass", cg, 0xcfd6e0); cc.position.set(0, 0.0, 0);
  const cc2 = K.add("crankcase", toZ(cyl(0.095, 0.16, 64)), "glass", cg, 0xcfd6e0); cc2.position.set(0, 0, 0);
  // hermetic welded steel dome shell (black enamel), front cut away; lower shell + domed top, circumferential weld seam
  const dome = (m) => { m.material = m.material.clone(); m.material.color.set(0x23262b); m.material.opacity = 1; m.material.transparent = false; m.material.depthWrite = true; m.material.roughness = 0.38; m.material.metalness = 0.35; m.material.side = THREE.DoubleSide; m.material.userData.housing = false; m.renderOrder = 0; return m; };
  const dA0 = Math.PI * 0.62, dAL = Math.PI * 1.26;
  const lowProf = [[0.0, -0.13], [0.2, -0.13], [0.225, -0.115], [0.23, -0.08], [0.23, 0.2]];
  dome(K.add("crankcase", latheArc66(shellProfile66(lowProf, 0.006), 96, dA0, dAL), "dark", cg));
  const topProf = []; for (let i = 0; i <= 16; i++) { const t = (i / 16) * Math.PI / 2; topProf.push([0.23 * Math.cos(t), 0.2 + 0.2 * Math.sin(t)]); }
  dome(K.add("crankcase", latheArc66(shellProfile66(topProf, 0.006), 96, dA0, dAL), "dark", cg));
  const seam = K.add("crankcase", latheArc66([[0.23, 0.192], [0.237, 0.196], [0.237, 0.204], [0.23, 0.208]], 96, dA0, dAL), "steel", cg); seam.material.side = THREE.DoubleSide;
  // pressed mounting feet with rubber vibration-isolation grommets and bolts
  for (const ang of [Math.PI * 0.8, Math.PI * 1.2, Math.PI * 1.62]) {
    const fx = Math.sin(ang), fz = Math.cos(ang);
    const foot = K.add("crankcase", rbox(0.07, 0.008, 0.05, 0.004), "steel", cg); foot.position.set(fx * 0.25, -0.125, fz * 0.25); foot.rotation.y = -ang + Math.PI / 2;
    const gr = K.add("crankcase", lathe([[0.006, 0], [0.02, 0], [0.022, 0.008], [0.016, 0.014], [0.02, 0.026], [0.006, 0.026]], 24), "black", cg); gr.position.set(fx * 0.265, -0.15, fz * 0.265);
    K.add("crankcase", cyl(0.005, 0.04, 12), "steel", cg).position.set(fx * 0.265, -0.13, fz * 0.265);
  }
  // internal suspension: three coil springs holding the pump/motor on brackets
  for (let i = 0; i < 3; i++) { const ang = (i / 3) * TAU + 0.6; const sp = K.add("crankcase", helix(0.012, 0.05, 7, 0.002), "steel", cg); sp.position.set(Math.cos(ang) * 0.13, -0.1, Math.sin(ang) * 0.13 - 0.02);
    K.add("crankcase", box(0.03, 0.005, 0.03), "steel", cg).position.set(Math.cos(ang) * 0.13, -0.102, Math.sin(ang) * 0.13 - 0.02); }
  // oil sump at the bottom with oil level
  const oilm = K.mat("crankcase", "clearPlastic"); 
  const oil = new THREE.Mesh(cyl(0.2, 0.025, 64), oilm.clone()); oil.material.color.set(0xc9a13a); oil.material.opacity = 0.55; oil.material.transparent = true; oil.position.y = -0.11; oil.userData.part = "crankcase"; cg.add(oil); K.parts.crankcase.meshes.push(oil);
  // suction / discharge copper stub tubes passing through the shell + hermetic terminal block
  for (const [x, y, z] of [[-0.2, 0.05, -0.1], [0.21, 0.08, -0.08]]) { const stube = K.add("crankcase", toZ(cyl(0.009, 0.09, 20)), "copper", cg); stube.rotation.y = Math.PI / 2; stube.position.set(x, y, z);
    const weld = K.add("crankcase", toZ(cyl(0.014, 0.01, 20)), "steel", cg); weld.rotation.y = Math.PI / 2; weld.position.set(x * 1.1, y, z * 1.1); }
  const tblock = K.add("crankcase", cyl(0.022, 0.012, 24), "dark", cg); tblock.rotation.x = Math.PI / 2; tblock.position.set(0.0, 0.02, -0.228);
  for (let i = 0; i < 3; i++) { const pn = K.add("crankcase", toZ(cyl(0.003, 0.02, 8)), "brass", cg); pn.position.set((i - 1) * 0.011, 0.02 + (i === 1 ? 0.007 : -0.004), -0.236); }
  // gas column (visual)
  const gasM = new THREE.MeshPhysicalMaterial({ color: 0x5fb8ff, transparent: true, opacity: 0.35, depthWrite: false, roughness: 0.2, emissive: 0x000000 });
  const gas = new THREE.Mesh(cyl(BORE - 0.002, 1, 48), gasM); gas.renderOrder = 2; gas.raycast = () => {}; cg.add(gas);
  // head with fins
  const hg = K.group("head");
  K.add("head", cyl(BORE + 0.03, 0.04, 64), "dark", hg).position.y = 0.315;
  for (let i = 0; i < 4; i++) K.add("head", box(0.16, 0.004, 0.13), "dark", hg).position.y = 0.34 + i * 0.012;
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + Math.PI / 4; K.add("head", cyl(0.005, 0.09, 6), "steel", hg).position.set(Math.cos(a) * (BORE + 0.022), 0.33, Math.sin(a) * (BORE + 0.022)); hexNut66(K, "head", hg, "steel", [Math.cos(a) * (BORE + 0.022), 0.376, Math.sin(a) * (BORE + 0.022)], 0.008, 0.006); }
  // head gasket line + discharge muffler chamber on the head
  K.add("head", cyl(BORE + 0.026, 0.003, 64), "orange", hg).position.y = 0.2965;
  const muf = K.add("head", toZ(lathe([[0.0, -0.03], [0.018, -0.03], [0.022, -0.02], [0.022, 0.02], [0.018, 0.03], [0.0, 0.03]], 32)), "steel", hg); muf.position.set(0.0, 0.37, -0.07);
  // valves: plate + reeds
  const vg = K.group("valves");
  const plS = new THREE.Shape(); plS.absarc(0, 0, BORE + 0.012, 0, TAU, false); for (const x of [-0.022, 0.022]) { const h = new THREE.Path(); h.absarc(x, 0, 0.009, 0, TAU, true); plS.holes.push(h); }
  const plate = K.add("valves", extrude(plS, 0.006, 0.0005, 32), "steel", vg); plate.rotation.x = -Math.PI / 2; plate.position.y = 0.293;
  const sRe = new THREE.Group(); sRe.position.set(-0.04, 0.289, 0); vg.add(sRe);
  K.add("valves", box(0.034, 0.0015, 0.016), "blued", sRe).position.set(0.017, 0, 0);
  const dRe = new THREE.Group(); dRe.position.set(0.004, 0.297, 0); vg.add(dRe);
  K.add("valves", box(0.034, 0.0015, 0.016), "blued", dRe).position.set(0.017, 0, 0);
  K.add("valves", box(0.03, 0.006, 0.018), "dark", vg).position.set(0.012, 0.302 + 0.006, 0);
  // manifolds
  const mg = K.group("manifolds");
  K.add("manifolds", tube([[-0.022, 0.32, 0], [-0.06, 0.33, 0], [-0.13, 0.33, 0], [-0.16, 0.25, 0], [-0.16, 0.15, 0]], 0.011, 40), "copper", mg);
  K.add("manifolds", tube([[0.022, 0.32, 0], [0.06, 0.33, 0], [0.13, 0.33, 0], [0.16, 0.27, 0], [0.2, 0.25, 0]], 0.011, 40), "copper", mg);
  for (const p of [[-0.16, 0.15, 0], [0.2, 0.25, 0]]) { const n = K.add("manifolds", cyl(0.016, 0.02, 6), "brass", mg); n.position.set(...p); if (p[0] > 0) n.rotation.z = Math.PI / 2; }
  // motor (behind, along -z)
  const mo = K.group("motor"); const rotG = new THREE.Group(); rotG.position.z = -0.2; mo.add(rotG);
  K.add("motor", toZ(ringGeo(0.085, 0.052, 0.1, 72)), "dark", mo).position.z = -0.2;
  for (let i = 0; i < 20; i++) { const lam = K.add("motor", toZ(ringGeo(0.0855, 0.08, 0.0012, 72)), "steel", mo); lam.position.z = -0.151 - i * 0.005; }
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + Math.PI / 4; const tb = K.add("motor", toZ(cyl(0.004, 0.11, 8)), "steel", mo); tb.position.set(Math.cos(a) * 0.078, Math.sin(a) * 0.078, -0.2); }
  // stator mounting flange bolted to the crankcase
  const fl = K.add("motor", toZ(ringGeo(0.1, 0.084, 0.012, 64)), "dark", mo); fl.position.z = -0.14;
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; const w = K.add("motor", new THREE.TorusGeometry(0.012, 0.005, 8, 16), "copper", mo); w.position.set(Math.cos(a) * 0.062, Math.sin(a) * 0.062, -0.145); w.rotation.set(0, Math.PI / 2, a); const w2 = w.clone(); w2.position.z = -0.255; mo.add(w2); K.parts.motor.meshes.push(w2); }
  K.add("motor", toZ(cyl(0.048, 0.1, 48)), "steel", rotG);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; const b = K.add("motor", box(0.006, 0.006, 0.1), "copper", rotG); b.position.set(Math.cos(a) * 0.046, Math.sin(a) * 0.046, 0); }
  // crankshaft
  const csg = K.group("crankshaft"); const crank = new THREE.Group(); csg.add(crank);
  K.add("crankshaft", toZ(cyl(0.012, 0.36, 24)), "steel", crank).position.z = -0.12;
  const web = new THREE.Shape(); web.absarc(0, 0, 0.03, Math.PI * 0.15, Math.PI * 0.85, true); web.absarc(0, -0.045, 0.06, Math.PI * 1.05, Math.PI * 1.95, false); web.closePath();
  for (const z of [-0.025, 0.025]) { const w = K.add("crankshaft", extrude(web, 0.012, 0.002, 24), "steel", crank); w.position.z = z; w.rotation.z = Math.PI; }
  const pin = K.add("crankshaft", toZ(cyl(0.011, 0.05, 24)), "steel", crank); pin.position.set(0, R, 0);
  K.add("crankshaft", toZ(cyl(0.016, 0.012, 24)), "steel", crank).position.z = 0.035;
  // connecting rod
  const crg = K.group("conrod"); const rod = new THREE.Group(); crg.add(rod);
  K.add("conrod", toZ(ringGeo(0.02, 0.0115, 0.018, 40)), "steel", rod);
  K.add("conrod", toZ(ringGeo(0.012, 0.0065, 0.016, 32)), "steel", rod).position.y = Lr;
  const sh = new THREE.Shape(); sh.moveTo(-0.012, 0.016); sh.lineTo(-0.007, Lr - 0.01); sh.lineTo(0.007, Lr - 0.01); sh.lineTo(0.012, 0.016); sh.closePath();
  K.add("conrod", extrude(sh, 0.012, 0.002), "steel", rod);
  for (const s of [-1, 1]) K.add("conrod", cyl(0.004, 0.02, 8), "dark", rod).position.set(s * 0.016, -0.012, 0.0);
  // piston
  const pg = K.group("piston"); const pis = new THREE.Group(); pg.add(pis);
  K.add("piston", lathe([[0.0, 0.06], [BORE - 0.001, 0.06], [BORE - 0.001, 0.054], [BORE - 0.003, 0.054], [BORE - 0.003, 0.05], [BORE - 0.001, 0.05], [BORE - 0.001, 0.044], [BORE - 0.003, 0.044], [BORE - 0.003, 0.04], [BORE - 0.001, 0.04], [BORE - 0.001, -0.03], [BORE - 0.006, -0.03], [BORE - 0.006, 0.02], [0.0, 0.02]], 64), "steel", pis).material.color.set(0xd8dde4);
  for (const y of [0.052, 0.042]) K.add("piston", new THREE.TorusGeometry(BORE - 0.002, 0.0018, 8, 64).rotateX(Math.PI / 2), "dark", pis).position.y = y;
  K.add("piston", toZ(cyl(0.006, 0.08, 16)), "steel", pis);
  // flows
  const st = { inT: 0, outT: 0 };
  K.flow({ pts: [[-0.16, 0.1, 0.0], [-0.16, 0.25, 0.0], [-0.13, 0.335, 0.0], [-0.06, 0.335, 0.0], [-0.022, 0.315, 0.0], [-0.022, 0.27, 0.0]], c0: 0x5fb8ff, n: 14, speed: 0.25, size: 0.017, active: () => st.inT });
  K.flow({ pts: [[0.022, 0.27, 0.0], [0.022, 0.315, 0.0], [0.06, 0.335, 0.0], [0.13, 0.335, 0.0], [0.17, 0.26, 0.0], [0.26, 0.25, 0.0]], c0: 0xff7a2a, c1: 0xff3a1a, n: 14, speed: 0.3, size: 0.017, active: () => st.outT });
  const cB = new THREE.Color(0x5fb8ff), cO = new THREE.Color(0xff6a20);
  let ang = 0;
  const hud = makeCompressorHud();
  const lb = [
    mkLabel66(K.root, "① Crank drives piston", "#f59e0b", 0.0, 0.50, 0.12, 0.33),
    mkLabel66(K.root, "② Piston drops → low P", "#38bdf8", 0.0, 0.50, 0.12, 0.34),
    mkLabel66(K.root, "③ Intake reed opens", "#38bdf8", 0.0, 0.50, 0.12, 0.33),
    mkLabel66(K.root, "④ Piston compresses", "#fb923c", 0.0, 0.50, 0.12, 0.33),
    mkLabel66(K.root, "⑤ Discharge reed opens", "#ef4444", 0.0, 0.50, 0.12, 0.34),
    mkLabel66(K.root, "⑥ Check valve seals", "#3ae07a", 0.0, 0.50, 0.12, 0.33),
  ];
  const CAMS = [
    [[0.0, 0.12, 0], 0.72, [0.5, 0.35, 1.8]],
    [[0.0, 0.20, 0], 0.64, [0.3, 0.3, 1.8]],
    [[-0.04, 0.30, 0], 0.56, [-0.2, 0.35, 1.7]],
    [[0.0, 0.22, 0], 0.62, [0.3, 0.3, 1.8]],
    [[0.04, 0.30, 0], 0.56, [0.3, 0.35, 1.7]],
    [[0.10, 0.26, 0], 0.64, [0.6, 0.35, 1.7]],
  ];
  return { K, closeup: "valves", steps: CP_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { crankcase: [0, 0, 0.45], head: [0, 0.3, 0], valves: [0, 0.2, 0.15], manifolds: [0, 0.4, -0.1], motor: [0, 0, -0.3], crankshaft: [0, -0.18, 0], conrod: [0.2, 0.05, 0.12], piston: [0, 0.12, 0.25] },
    animate(t) {
      const p = ((t % CP_T) + CP_T) % CP_T, ph = stepIdx(CP_STEPS, p);
      const th = compAngle(p); const a = ((th % TAU) + TAU) % TAU;
      crank.rotation.z = -th; rotG.rotation.z = -th;
      const px = R * Math.sin(th), py = R * Math.cos(th); const yP = py + Math.sqrt(Lr * Lr - px * px);
      pin.position.set(0, R, 0);
      rod.position.set(px, py, 0); rod.rotation.z = Math.atan2(px, yP - py);
      pis.position.y = yP;
      const intake = a < Math.PI;
      const compK = intake ? 0 : a < 1.72 * Math.PI ? (a - Math.PI) / (0.72 * Math.PI) : 1;
      const disch = !intake && a >= 1.72 * Math.PI;
      st.inT = intake ? Math.sin(a) ** 0.5 : 0; st.outT = disch ? 1 : 0;
      sRe.rotation.z = intake ? -0.35 * Math.sin(a) : 0;
      dRe.rotation.z = disch ? 0.35 * Math.sin(((a - 1.72 * Math.PI) / (0.28 * Math.PI)) * Math.PI) : 0;
      const top = 0.29, bot = yP + 0.06; gas.scale.y = Math.max(0.002, top - bot); gas.position.y = (top + bot) / 2;
      gasM.color.copy(cB).lerp(cO, compK * compK); gasM.opacity = 0.25 + 0.3 * compK; gasM.emissive.copy(cO).multiplyScalar(compK * compK * 0.5);
      fadeLb3(lb, ph); fitLabels66(lb, ph);
      hud.draw(p);
    } };
}
