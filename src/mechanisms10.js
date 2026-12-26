import * as THREE from "three";
import { Kit, thread, bar, gear, helix, spiral, lathe, cyl, box, tube, rbox, extrude, sm, lerp, clamp, TAU } from "./mechanisms.js";
import { stepIdx, LP_T, LP_STEPS, lotionState, makeLotionHud, STP_T, STP_STEPS, staplerState, makeStaplerHud, CMB_T, CMB_STEPS, comboLockState, makeComboLockHud, SPK_T, SPK_STEPS, speakerState, makeSpeakerHud, DSC_T, DSC_STEPS, scaleState, makeScaleHud } from "./medviz.js";
function mkLabel10(parent, text, color, x, y, z, w = 0.28) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 96; const g = c.getContext("2d");
  g.fillStyle = "rgba(10,16,28,0.82)"; g.strokeStyle = color; g.lineWidth = 6; g.beginPath(); g.roundRect(4, 4, 248, 88, 22); g.fill(); g.stroke();
  g.fillStyle = color; let fs = 42; g.font = "bold 42px system-ui, sans-serif"; while (g.measureText(text).width > 226 && fs > 18) { fs -= 2; g.font = "bold " + fs + "px system-ui, sans-serif"; } g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 128, 50);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, depthTest: false })); s.scale.set(w, w * 0.375, 1); s.position.set(x, y, z); s.renderOrder = 31; s.raycast = () => {}; parent.add(s); return s;
}
const fadeLb10 = (arr, ph) => arr.forEach((l, i) => { if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18; else l.material.opacity = 0; });

// ── v73 auto-sized, viewport-fitted step labels (same behaviour as v72 mkLabel72 / fitLabels72) ──
const LABEL_CAM73 = { cam: null };
function mkLabel73(parent, text, color, x, y, z, w = 0.24) {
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
  s.onBeforeRender = (renderer, scene, cam) => { LABEL_CAM73.cam = cam; };
  parent.add(s); return s;
}
const _lv73 = new THREE.Vector3(), _lr73 = new THREE.Vector3(), _lu73 = new THREE.Vector3();
function fitLabels73(arr, ph) {
  const cam = LABEL_CAM73.cam;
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
  _lr73.set(e[0], e[1], e[2]).normalize(); _lu73.set(e[4], e[5], e[6]).normalize();
  const tanH = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2);
  arr.forEach((l, i) => {
    if (!l.userData.base) l.userData.base = l.position.clone();
    l.position.copy(l.userData.base);
    if (i !== ph) return;
    l.updateWorldMatrix(true, false);
    l.getWorldPosition(_lv73);
    const dist = cam.position.distanceTo(_lv73);
    const wpp = (2 * dist * tanH) / H;
    const aspect = l.userData.aspect || 2.6;
    if (!l.userData.baseScale) l.userData.baseScale = l.scale.clone();
    l.scale.copy(l.userData.baseScale);
    let sw = l.scale.x;
    if (mob) { const want = Math.min(230, (x1 - x0) * 0.62) * wpp; if (sw < want) { const k = want / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; } }
    const maxW = (x1 - x0 - 6) * wpp; if (sw > maxW) { const k = maxW / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; }
    const hw = sw / 2, hh = sw / aspect / 2;
    const p = _lv73.clone().project(cam);
    const sx = (p.x + 1) / 2 * W, sy = (1 - p.y) / 2 * H;
    let dx = 0, dy = 0;
    if (sx - hw / wpp < x0) dx = x0 - (sx - hw / wpp);
    if (sx + hw / wpp > x1) dx = x1 - (sx + hw / wpp);
    if (sy - hh / wpp < y0) dy = (sy - hh / wpp) - y0;
    if (sy + hh / wpp > y1) dy = (sy + hh / wpp) - y1;
    if (dx || dy) {
      const wp = l.parent;
      const a = _lr73.clone().multiplyScalar(dx * wpp).addScaledVector(_lu73, dy * wpp);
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


function stripTex(n = 10, bg = "#1d1f24", fg = "#f8f8f4") { const c = document.createElement("canvas"); c.width = 64 * n; c.height = 64; const g = c.getContext("2d"); g.fillStyle = bg; g.fillRect(0, 0, 64 * n, 64); g.fillStyle = fg; g.font = "bold 46px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; for (let i = 0; i < n; i++) g.fillText(String(i), 64 * i + 32, 34); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const cutZ = (pts, seg = 64) => cutLathe(pts, seg).rotateX(Math.PI / 2);

// =============== Lotion pump ===============
export function buildLotionPump() {
  const K = new Kit();
  // ── bottle: PET bottle with shoulder, threaded neck finish & transfer bead; lotion fill ──
  const bt = K.group("bottle", K.root, true);
  K.add("bottle", lathe([[0, 0], [0.11, 0], [0.12, 0.02], [0.12, 0.33], [0.1, 0.38], [0.04, 0.4], [0.04, 0.44]], 64), "glass", bt, 0xe8f0f8);
  K.add("bottle", new THREE.TorusGeometry(0.041, 0.003, 8, 40).rotateX(Math.PI / 2), "glass", bt, 0xe8f0f8).position.y = 0.404; // neck transfer bead
  K.add("bottle", thread(0.041, 0.032, 0.006, 0.0025), "glass", bt, 0xe8f0f8).position.y = 0.423; // neck thread
  K.add("bottle", new THREE.TorusGeometry(0.085, 0.004, 6, 48).rotateX(Math.PI / 2), "white", bt, "lbl").position.y = 0.18; // label band edges
  K.mat("bottle", "white", "lbl").color.set(0xf4d8e8);
  // ── threaded closure collar with knurled grip ribs and sealing gasket ──
  K.add("bottle", lathe([[0.043, 0.43], [0.052, 0.43], [0.052, 0.468], [0.03, 0.472], [0.03, 0.466], [0.046, 0.462], [0.046, 0.436], [0.043, 0.436]], 48), "white", bt, "cap").position.y = 0.0; K.mat("bottle", "white", "cap").color.set(0xd8dde6);
  for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU; const rb = K.add("bottle", box(0.0025, 0.03, 0.003), "white", bt, "cap"); rb.position.set(Math.cos(a) * 0.0525, 0.449, Math.sin(a) * 0.0525); rb.rotation.y = -a; }
  K.add("bottle", new THREE.TorusGeometry(0.043, 0.0025, 6, 32).rotateX(Math.PI / 2), "dark", bt).position.y = 0.441; // gasket
  const lM = K.mat("bottle", "clearPlastic", "lotion"); lM.color.set(0xf0b8d8); lM.opacity = 0.55;
  const lot = own(K, "bottle", new THREE.Mesh(cyl(0.115, 1, 48).translate(0, 0.5, 0), lM), bt); lot.position.y = 0.006; lot.scale.y = 0.27; lot.renderOrder = 2;
  // ── pump housing (accumulator chamber): flanged top seated in collar, tapered bottom, vent hole ──
  const ch = K.group("chamber"); const cM = K.mat("chamber", "clearPlastic", "ch"); cM.color.set(0xd8e8f8); cM.opacity = 0.4; cM.side = THREE.DoubleSide;
  own(K, "chamber", new THREE.Mesh(cutLathe([[0.012, 0.29], [0.026, 0.31], [0.026, 0.47]], 48), cM), ch).renderOrder = 2;
  own(K, "chamber", new THREE.Mesh(cutLathe([[0.014, 0.29], [0.028, 0.312], [0.028, 0.47]], 48), cM), ch).renderOrder = 2; // outer wall (wall thickness)
  own(K, "chamber", new THREE.Mesh(cutLathe([[0.026, 0.462], [0.04, 0.462], [0.04, 0.468], [0.026, 0.468]], 48), cM), ch).renderOrder = 2; // housing flange under collar
  K.add("chamber", cyl(0.0018, 0.004, 8).rotateZ(Math.PI / 2), "dark", ch).position.set(0.027, 0.452, 0.0); // vent hole
  const fillM = K.mat("chamber", "clearPlastic", "fill"); fillM.color.set(0xf0b8d8); fillM.opacity = 0.5;
  const fill = own(K, "chamber", new THREE.Mesh(cyl(0.024, 1, 32).translate(0, 0.5, 0), fillM), ch); fill.position.y = 0.315; fill.renderOrder = 2;
  // ── dip tube: translucent tube with angled cut tip and socket into housing tail ──
  const dt = K.group("dipTube"); const dM = K.mat("dipTube", "clearPlastic", "dt"); dM.opacity = 0.5; own(K, "dipTube", new THREE.Mesh(cyl(0.007, 0.28, 16, 0.007, true), dM), dt).position.y = 0.155;
  own(K, "dipTube", new THREE.Mesh(cyl(0.0045, 0.276, 12, 0.0045, true), dM), dt).position.y = 0.155;
  K.add("dipTube", lathe([[0.007, 0], [0.012, 0.004], [0.012, 0.022], [0.008, 0.024], [0.007, 0.024]], 16), "white", dt, "sock").position.y = 0.272; K.mat("dipTube", "white", "sock").color.set(0xd8e8f8);
  const tip = K.add("dipTube", cyl(0.007, 0.012, 16, 0.007, true), "clearPlastic", dt, "dt"); tip.position.set(0.002, 0.018, 0); tip.rotation.z = 0.5;
  // ── lower check valve: conical ball seat and steel/glass ball with retainer ribs ──
  const lv = K.group("lowerValve"); K.add("lowerValve", lathe([[0.006, 0], [0.012, 0], [0.012, 0.012], [0.009, 0.012], [0.0065, 0.006], [0.006, 0.006]], 24), "white", lv).position.y = 0.296;
  const lBall = K.add("lowerValve", new THREE.SphereGeometry(0.009, 20, 14), "steel", lv); lBall.position.y = 0.31;
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5; K.add("lowerValve", box(0.003, 0.018, 0.002), "white", lv).position.set(Math.cos(a) * 0.011, 0.318, Math.sin(a) * 0.011); } // ball retainer ribs
  // ── piston: sealing piston with twin lips, hollow stem ──
  const pi = K.group("piston"); const pG = new THREE.Group(); pi.add(pG);
  K.add("piston", lathe([[0.008, -0.006], [0.02, -0.006], [0.0245, -0.002], [0.022, 0.0], [0.0245, 0.003], [0.02, 0.006], [0.008, 0.006]], 32), "white", pG, "pst").position.y = 0.42; K.mat("piston", "white", "pst").color.set(0x8ab0d8);
  const sM = K.mat("piston", "clearPlastic", "stem"); sM.opacity = 0.5; sM.side = THREE.DoubleSide; own(K, "piston", new THREE.Mesh(cyl(0.008, 0.12, 16, 0.008, true), sM), pG).position.y = 0.48;
  own(K, "piston", new THREE.Mesh(cyl(0.0055, 0.12, 12, 0.0055, true), sM), pG).position.y = 0.48;
  K.add("piston", cyl(0.0095, 0.006, 16), "white", pG, "pst").position.y = 0.432; // stem collar
  // ── upper check valve: ball in stem seat ──
  const uv = K.group("upperValve"); const uG = new THREE.Group(); uv.add(uG); const uBall = K.add("upperValve", new THREE.SphereGeometry(0.0065, 16, 12), "steel", uG, "ub"); uBall.position.y = 0.43; K.mat("upperValve", "steel", "ub").color.set(0xa8c8e8);
  K.add("upperValve", lathe([[0.0035, 0], [0.008, 0], [0.008, 0.004], [0.005, 0.004], [0.0035, 0.002]], 16), "white", uG).position.y = 0.422;
  // ── return spring: stainless coil between housing floor and piston ──
  const sp = K.group("spring"); const spr = K.add("spring", helix(0.018, 1, 9, 0.0016), "steel", sp); spr.position.y = 0.315;
  K.add("spring", new THREE.TorusGeometry(0.018, 0.0016, 6, 24).rotateX(Math.PI / 2), "steel", sp).position.y = 0.315; // closed end coil
  // ── actuator head: finger pad with grip ribs, curved spout with orifice insert ──
  const hd = K.group("head"); const hG = new THREE.Group(); hd.add(hG);
  K.add("head", lathe([[0, 0], [0.034, 0], [0.036, 0.006], [0.036, 0.03], [0.032, 0.038], [0.02, 0.041], [0, 0.041]], 40), "white", hG, "hd").position.y = 0.535;
  for (let i = 0; i < 3; i++) K.add("head", rbox(0.04 - i * 0.006, 0.002, 0.003, 0.001), "white", hG, "rib").position.set(-0.004, 0.5765, -0.012 + i * 0.01);
  K.mat("head", "white", "rib").color.set(0xdfe2ea);
  K.add("head", tube([[0, 0.56, 0], [0.05, 0.565, 0], [0.11, 0.55, 0]], 0.007, 20), "white", hG, "hd"); K.mat("head", "white", "hd").color.set(0xf0f0f4);
  K.add("head", lathe([[0.003, 0], [0.0085, 0], [0.0085, 0.008], [0.003, 0.008]], 16).rotateZ(-Math.PI / 2 - 0.3), "white", hG, "hd").position.set(0.108, 0.5505, 0); // nozzle tip
  K.add("head", cyl(0.0095, 0.012, 16), "white", hG, "hd").position.y = 0.534; // stem socket
  const st = { push: 0, squirt: 0, refill: 0 };
  const out = new THREE.Group(); hd.add(out);
  K.flow({ parent: out, pts: [[0, 0.43, 0], [0, 0.5, 0], [0.02, 0.555, 0], [0.11, 0.55, 0], [0.16, 0.5, 0], [0.18, 0.42, 0]], c0: 0xf08ac0, c1: 0xffd0e8, n: 8, speed: 0.35, size: 0.012, active: () => st.squirt });
  K.flow({ pts: [[0, 0.03, 0], [0, 0.2, 0], [0, 0.31, 0], [0, 0.38, 0]], c0: 0xe07ab0, c1: 0xf0b8d8, n: 8, speed: 0.2, size: 0.012, active: () => st.refill });
  K.flow({ pts: [[0.05, 0.62, 0], [0.03, 0.59, 0]], c0: 0xff6a3a, n: 2, speed: 0.08, size: 0.016, active: () => st.push });
  const hud = makeLotionHud();
  const lb = [
    mkLabel73(K.root, "1 · PRESS DOWN", "#fb923c", 0.0, 0.72, 0.0, 0.24),
    mkLabel73(K.root, "2 · BALL SEALS", "#38bdf8", 0.0, 0.72, 0.0, 0.24),
    mkLabel73(K.root, "3 · UPPER OPEN", "#3ae07a", 0.0, 0.72, 0.0, 0.24),
    mkLabel73(K.root, "4 · 2 mL DOSE", "#f08ac0", 0.0, 0.72, 0.0, 0.24),
    mkLabel73(K.root, "5 · −VACUUM UP", "#a855f7", 0.0, 0.72, 0.0, 0.24),
    mkLabel73(K.root, "6 · REFILL BALL", "#3ae07a", 0.0, 0.72, 0.0, 0.24),
  ];
  const CAMS = [
    [[0.02, 0.42, 0.0], 0.96, [1.1, 0.35, 1.9]],
    [[0.0, 0.34, 0.0], 0.78, [1.1, 0.3, 1.8]],
    [[0.0, 0.42, 0.0], 0.78, [1.1, 0.35, 1.8]],
    [[0.06, 0.48, 0.0], 0.85, [1.0, 0.35, 1.85]],
    [[0.0, 0.38, 0.0], 0.82, [1.1, 0.35, 1.8]],
    [[0.0, 0.28, 0.0], 0.92, [1.1, 0.3, 1.85]],
  ];
  return { K, closeup: "chamber", closeDir: [1.2, 0.4, 2.0], steps: LP_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { bottle: [0, -0.2, -0.1], chamber: [0, 0.05, 0.15], dipTube: [0, -0.1, 0.2], lowerValve: [0.1, 0, 0.2], piston: [0, 0.15, 0.2], upperValve: [0.12, 0.15, 0.22], spring: [-0.12, 0.08, 0.2], head: [0, 0.3, 0] },
    animate(t) {
      const p = ((t % LP_T) + LP_T) % LP_T, ph = stepIdx(LP_STEPS, p);
      const S = lotionState(p);
      st.push = ph <= 2 ? 1 : 0;
      st.squirt = ph === 2 || ph === 3 ? 1 : 0;
      st.refill = ph === 5 || (ph === 4 && S.lowerOpen) ? 1 : 0;
      const d = S.press * 0.06;
      pG.position.y = -d; uG.position.y = -d; hG.position.y = -d; out.position.y = -d;
      spr.scale.y = Math.max(0.03, 0.105 - d);
      uBall.position.y = 0.43 + (S.upperOpen ? 0.007 : 0);
      lBall.position.y = 0.31 + (S.lowerOpen ? 0.009 * (0.65 + 0.35 * Math.sin(t * 8)) : 0);
      fill.scale.y = Math.max(0.015, 0.105 - d - 0.005);
      fadeLb10(lb, ph); fitLabels73(lb, ph); hud.draw(p);
    } };
}

// =============== Stapler ===============
export function buildStapler() {
  const K = new Kit(); const HX = -0.23, HY = 0.065;
  const screw73 = (id, parent, pos, axis = "y", r = 0.004) => {
    const g = new THREE.Group(); g.position.set(...pos); parent.add(g);
    if (axis === "z") g.rotation.x = Math.PI / 2; else if (axis === "-z") g.rotation.x = -Math.PI / 2; else if (axis === "x") g.rotation.z = -Math.PI / 2; else if (axis === "-x") g.rotation.z = Math.PI / 2;
    K.add(id, lathe([[0, 0], [r * 0.9, 0], [r, r * 0.35], [r, r * 0.7], [r * 0.8, r], [0, r]], 16), "steel", g);
    K.add(id, box(r * 1.7, r * 0.3, r * 0.25), "dark", g).position.y = r * 0.8;
  };
  // ── base: formed steel channel with folded side flanges, rubber feet, top deck plate ──
  const bs = K.group("base"); K.add("base", rbox(0.52, 0.025, 0.08, 0.012), "black", bs).position.set(0, 0.0125, 0);
  K.add("base", rbox(0.44, 0.012, 0.075, 0.01), "dark", bs).position.set(0.02, 0.0, 0);
  for (const s of [-1, 1]) K.add("base", rbox(0.5, 0.012, 0.004, 0.002), "black", bs).position.set(0, 0.02, s * 0.039); // folded side flanges
  K.add("base", rbox(0.5, 0.003, 0.072, 0.002), "steel", bs, "deck").position.set(0, 0.0255, 0); K.mat("base", "steel", "deck").color.set(0x8a909a);
  for (const [x, z] of [[-0.2, -0.028], [-0.2, 0.028], [0.21, -0.028], [0.21, 0.028]]) K.add("base", lathe([[0, 0], [0.011, 0], [0.012, 0.003], [0.009, 0.006], [0, 0.006]], 16), "dark", bs).position.set(x, -0.006, z); // rubber feet
  // ── anvil: hardened clinch plate with two formed clinching grooves, riveted to base, pivot for flip-over ──
  const an = K.group("anvil"); K.add("anvil", rbox(0.044, 0.006, 0.052, 0.002), "steel", an).position.set(0.2, 0.028, 0);
  for (const z of [-0.008, 0.008]) { K.add("anvil", cyl(0.005, 0.016, 16, 0.005, false, ).rotateZ(Math.PI / 2), "dark", an).position.set(0.2, 0.031, z);
    K.add("anvil", box(0.016, 0.002, 0.004), "steel", an).position.set(0.2, 0.0315, z); } // groove crown ridges
  K.add("anvil", cyl(0.003, 0.056, 10).rotateX(Math.PI / 2), "steel", an).position.set(0.176, 0.028, 0); // anvil pivot pin
  screw73("anvil", an, [0.2, 0.0245, 0], "-y", 0.003);
  const pp = K.group("paper"); for (let i = 0; i < 6; i++) { const p = K.add("paper", box(0.24, 0.0018, 0.16), "white", pp, "pp"); p.position.set(0.24, 0.033 + i * 0.002, 0.03); }
  K.mat("paper", "white", "pp").color.set(0xfafaf6);
  // ── rear hinge: pivot pin with peened heads through upright brackets, leaf return spring ──
  const hg = K.group("hinge"); K.add("hinge", cyl(0.008, 0.07, 16).rotateX(Math.PI / 2), "steel", hg).position.set(HX, HY, 0);
  for (const s of [-1, 1]) K.add("hinge", lathe([[0, 0], [0.006, 0], [0.0065, 0.002], [0.004, 0.004], [0, 0.004]], 12).rotateX(s * Math.PI / 2), "steel", hg).position.set(HX, HY, s * 0.035);
  K.add("hinge", box(0.03, 0.04, 0.06), "black", hg).position.set(HX, 0.04, 0);
  for (const s of [-1, 1]) K.add("hinge", rbox(0.026, 0.05, 0.004, 0.003), "steel", hg).position.set(HX, 0.048, s * 0.03); // upright ears
  const leaf = K.add("hinge", box(0.1, 0.002, 0.02), "blued", hg); leaf.position.set(HX + 0.06, 0.085, 0); leaf.rotation.z = 0.15;
  screw73("hinge", hg, [HX - 0.004, 0.026, 0], "-y", 0.0035);
  // magazine (pivoted at hinge)
  const mag = new THREE.Group(); mag.position.set(HX, HY, 0); K.root.add(mag);
  // ── magazine: stamped steel U-channel with rolled top lips, front shear plate & staple exit slot, rear loading latch ──
  const mg = K.group("magazine", mag); for (const z of [-0.012, 0.012]) { K.add("magazine", box(0.43, 0.022, 0.002), "steel", mg).position.set(0.22, 0.0, z);
    K.add("magazine", box(0.43, 0.002, 0.005), "steel", mg).position.set(0.22, 0.011, z + Math.sign(z) * -0.0025); } // rolled lips
  K.add("magazine", box(0.43, 0.002, 0.026), "steel", mg).position.set(0.22, -0.011, 0);
  K.add("magazine", box(0.002, 0.024, 0.026), "steel", mg).position.set(0.4365, 0.0, 0); // front shear plate
  K.add("magazine", box(0.003, 0.003, 0.014), "dark", mg).position.set(0.4365, -0.008, 0); // exit slot
  K.add("magazine", rbox(0.012, 0.026, 0.028, 0.003), "dark", mg).position.set(0.0, 0.0, 0); // rear end cap
  K.add("magazine", box(0.018, 0.004, 0.012), "steel", mg).position.set(-0.004, 0.014, 0); // loading latch tab
  K.add("magazine", box(0.4, 0.0012, 0.003), "steel", mg).position.set(0.22, 0.0, 0); // pusher guide rail
  const staples = []; const row = new THREE.Group(); mg.add(row);
  for (let i = 0; i < 14; i++) { const s = new THREE.Group(); s.position.set(0.43 - i * 0.0055, 0.004, 0); row.add(s); K.add("magazine", box(0.005, 0.0015, 0.0125), "wire", s, "sw").position.y = 0.006; for (const z of [-0.006, 0.006]) K.add("magazine", box(0.005, 0.012, 0.0012), "wire", s, "sw").position.set(0, 0, z); staples.push(s); }
  // driven staple (world)
  const ds = new THREE.Group(); K.root.add(ds); K.add("magazine", box(0.005, 0.0015, 0.0125), "wire", ds, "sw").position.y = 0.006; const legs = [];
  for (const z of [-0.006, 0.006]) { const lg = new THREE.Group(); lg.position.set(0, -0.006, z); ds.add(lg); K.add("magazine", box(0.005, 0.012, 0.0012), "wire", lg, "sw").position.y = 0.006; const tip = new THREE.Group(); tip.position.y = 0; lg.add(tip); K.add("magazine", box(0.005, 0.006, 0.0012), "wire", tip, "sw").position.y = -0.003; legs.push([tip, Math.sign(z)]); }
  // ── feeder: formed pusher shoe riding the rail, coil pusher spring anchored at rear ──
  const fd = K.group("feeder", mag); const pusher = K.add("feeder", box(0.02, 0.016, 0.02), "red", fd);
  for (const s of [-1, 1]) { const wg = new THREE.Mesh(box(0.018, 0.012, 0.0015), pusher.material); wg.position.set(0, -0.002, s * 0.0105); wg.userData.part = "feeder"; pusher.add(wg); K.parts.feeder.meshes.push(wg); }
  const fspr = K.add("feeder", helix(0.006, 1, 14, 0.0009).rotateZ(Math.PI / 2), "steel", fd); fspr.position.set(0.02, 0, 0);
  // arm (pivoted at hinge)
  const arm = new THREE.Group(); arm.position.set(HX, HY, 0); K.root.add(arm);
  // ── top arm: formed steel cover with side walls, rear hinge ears, front nose plate, rubber palm pad ──
  const ar = K.group("arm", arm, true); K.add("arm", rbox(0.47, 0.03, 0.06, 0.014), "glass", ar, 0x3a5a9a).position.set(0.235, 0.045, 0);
  for (const s of [-1, 1]) K.add("arm", rbox(0.46, 0.034, 0.003, 0.006), "blued", ar, "wall").position.set(0.235, 0.036, s * 0.0305);
  K.mat("arm", "blued", "wall").color.set(0x2f4a86);
  K.add("arm", rbox(0.004, 0.04, 0.058, 0.002), "blued", ar, "wall").position.set(0.468, 0.036, 0); // front nose plate
  for (const s of [-1, 1]) K.add("arm", cyl(0.011, 0.003, 16).rotateX(Math.PI / 2), "blued", ar, "wall").position.set(0.0, 0.0, s * 0.03); // hinge ears
  K.add("arm", rbox(0.1, 0.012, 0.062, 0.006), "black", ar).position.set(0.38, 0.064, 0);
  for (let i = 0; i < 5; i++) K.add("arm", box(0.003, 0.002, 0.05), "dark", ar).position.set(0.345 + i * 0.017, 0.0705, 0); // pad grip grooves
  // ── driver blade: hardened steel blade with mounting tab riveted inside the arm nose ──
  const dr = K.group("driver", arm); K.add("driver", box(0.004, 0.035, 0.014), "steel", dr, "blade").position.set(0.43, 0.02, 0); K.mat("driver", "steel", "blade").color.set(0xe0e6ee);
  K.add("driver", box(0.012, 0.006, 0.014), "steel", dr, "blade").position.set(0.426, 0.038, 0); // bent mounting tab
  screw73("driver", dr, [0.424, 0.0415, 0], "y", 0.0025);
  const st = { press: 0, clinch: 0, feed: 0 }; const AX = HX + 0.43;
  K.flow({ pts: [[AX, 0.18, 0.04], [AX, 0.1, 0.04]], c0: 0xff6a3a, n: 3, speed: 0.12, size: 0.02, active: () => st.press });
  for (const s of [-1, 1]) K.flow({ pts: [[AX, 0.03, s * 0.008], [AX, 0.024, s * 0.004], [AX, 0.028, s * 0.0]], c0: 0xffd23a, n: 2, speed: 0.05, size: 0.008, active: () => st.clinch });
  K.flow({ pts: [[HX + 0.15, HY + 0.03, 0.03], [HX + 0.3, HY + 0.03, 0.03]], c0: 0x3ac46a, n: 3, speed: 0.1, size: 0.014, active: () => st.feed });
  const hud = makeStaplerHud();
  const lb = [
    mkLabel73(K.root, "1 · SPRING FEED", "#3ae07a", 0.0, 0.40, 0.0, 0.24),
    mkLabel73(K.root, "2 · DRIVER DOWN", "#fb923c", 0.0, 0.40, 0.0, 0.24),
    mkLabel73(K.root, "3 · SHEAR ONE", "#38bdf8", 0.0, 0.40, 0.0, 0.24),
    mkLabel73(K.root, "4 · PIERCE PAPER", "#38bdf8", 0.0, 0.40, 0.0, 0.24),
    mkLabel73(K.root, "5 · 90° CLINCH", "#f59e0b", 0.0, 0.40, 0.0, 0.24),
    mkLabel73(K.root, "6 · NEXT STAPLE", "#3ae07a", 0.0, 0.40, 0.0, 0.24),
  ];
  const CAMS = [
    [[0.0, 0.06, 0.0], 0.92, [0.5, 0.55, 1.9]],
    [[0.12, 0.08, 0.0], 0.85, [0.65, 0.5, 1.85]],
    [[0.18, 0.06, 0.0], 0.72, [0.7, 0.45, 1.8]],
    [[0.18, 0.05, 0.0], 0.70, [0.75, 0.4, 1.8]],
    [[0.20, 0.04, 0.0], 0.68, [0.8, 0.45, 1.8]],
    [[0.05, 0.07, 0.0], 0.90, [0.55, 0.55, 1.9]],
  ];
  return { K, closeup: "anvil", closeDir: [0.8, 0.5, 2.2], steps: STP_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { base: [0, -0.08, 0], anvil: [0, -0.04, 0.1], paper: [0.05, -0.02, 0.15], hinge: [-0.1, 0, 0], magazine: [0, 0.06, 0.1], feeder: [-0.05, 0.08, 0.15], arm: [0, 0.2, 0], driver: [0, 0.14, 0.12] },
    animate(t) {
      const p = ((t % STP_T) + STP_T) % STP_T, ph = stepIdx(STP_STEPS, p);
      const S = staplerState(p);
      st.press = ph >= 1 && ph <= 3 ? 1 : 0;
      st.clinch = ph === 4 ? 1 : 0;
      st.feed = ph === 0 || ph === 5 ? 1 : 0;
      const magA = -0.068 * S.armDown;
      const extra = -0.06 * S.blade;
      mag.rotation.z = magA; arm.rotation.z = magA * 1.05 + extra; leaf.rotation.z = 0.15 + (magA + extra) * 0.8;
      const sy0 = HY + Math.sin(magA) * 0.43 + 0.004;
      const y = lerp(sy0, 0.032, S.blade);
      ds.position.set(AX, y, 0); ds.visible = ph >= 2 && ph <= 4; ds.rotation.z = 0;
      const curl = S.bend / 90; legs.forEach(([tip, s]) => (tip.rotation.x = s * curl * 1.6));
      row.position.x = ph >= 2 && ph < 5 ? -0.0055 : -0.0055 * (1 - S.feed);
      staples[0].visible = ph < 2 || ph === 5;
      pusher.position.set(0.43 - 14 * 0.0055 - 0.01 + row.position.x, 0, 0);
      fspr.scale.x = Math.max(0.05, 0.43 - 14 * 0.0055 - 0.03 + row.position.x);
      fspr.position.x = pusher.position.x - 0.01;
      fadeLb10(lb, ph); fitLabels73(lb, ph); hud.draw(p);
    } };
}

// =============== Combination lock (v74 realistic 3-dial combination lock) ===============
export function buildCombinationLock() {
  const K = new Kit(); const Y = 0.1, DR = 0.045, XS = [-0.07, 0, 0.07];
  const screw74 = (id, parent, pos, axis = "z", r = 0.0035) => {
    const g = new THREE.Group(); g.position.set(...pos); parent.add(g);
    if (axis === "z") g.rotation.x = Math.PI / 2; else if (axis === "-z") g.rotation.x = -Math.PI / 2; else if (axis === "x") g.rotation.z = -Math.PI / 2; else if (axis === "-x") g.rotation.z = Math.PI / 2; else if (axis === "-y") g.rotation.x = Math.PI;
    K.add(id, lathe([[0, 0], [r * 0.9, 0], [r, r * 0.35], [r, r * 0.7], [r * 0.8, r], [0, r]], 16), "steel", g);
    K.add(id, box(r * 1.7, r * 0.3, r * 0.25), "dark", g).position.y = r * 0.8;
  };
  // ── housing: die-cast zinc body, brushed face plate with 3 dial windows, bolted back cover, spindle bushings, mounting feet ──
  const hs = K.group("housing", K.root, true);
  K.add("housing", rbox(0.3, 0.14, 0.086, 0.02), "glass", hs, 0x3a4250).position.set(0, Y, 0);
  for (const sy of [-1, 1]) K.add("housing", box(0.29, 0.008, 0.004), "steel", hs, "face").position.set(0, Y + sy * 0.064, 0.0455); // front rim frame (top/bottom rails)
  for (const sx of [-1, 1]) K.add("housing", box(0.008, 0.128, 0.004), "steel", hs, "face").position.set(sx * 0.143, Y, 0.0455); // front rim frame (side rails)
  K.mat("housing", "steel", "face").color.set(0xb9c0ca);
  K.add("housing", rbox(0.3, 0.14, 0.005, 0.02), "dark", hs).position.set(0, Y, -0.0455); // bolted back cover
  for (const [x, y] of [[-0.135, 0.055], [0.135, 0.055], [-0.135, -0.055], [0.135, -0.055]]) screw74("housing", hs, [x, Y + y, -0.048], "-z", 0.004);
  for (const s of [-1, 1]) K.add("housing", cyl(0.011, 0.008, 24).rotateZ(Math.PI / 2), "brass", hs).position.set(s * 0.148, Y, 0); // spindle end bushings
  for (const s of [-1, 1]) K.add("housing", rbox(0.03, 0.006, 0.06, 0.003), "dark", hs).position.set(s * 0.1, Y - 0.072, 0); // mounting feet
  for (const s of [-1, 1]) K.add("housing", box(0.3, 0.003, 0.003), "steel", hs).position.set(0, Y + s * 0.066, 0.044); // face plate seam lines
  const dTex = stripTex(10); dTex.wrapS = THREE.RepeatWrapping;
  const dl = K.group("dials"); const dials = []; const cams = [];
  const cmG = K.group("cams");
  const notch = new THREE.Shape(); { const r = 0.037, gw = 0.009, gd = 0.01; const a0 = -Math.PI / 2 + Math.asin(gw / 2 / r); notch.moveTo(gw / 2, -r + gd); notch.lineTo(gw / 2, -r * Math.cos(Math.asin(gw / 2 / r))); notch.absarc(0, 0, r, a0, a0 + TAU - 2 * Math.asin(gw / 2 / r), false); notch.lineTo(-gw / 2, -r + gd); notch.lineTo(gw / 2, -r + gd); }
  const camGeo = extrude(notch, 0.01).rotateY(Math.PI / 2);
  XS.forEach((x, i) => { const g = new THREE.Group(); g.position.set(x, Y, 0); dl.add(g); const m = new THREE.MeshPhysicalMaterial({ map: dTex, roughness: 0.4 }); own(K, "dials", new THREE.Mesh(new THREE.CylinderGeometry(DR, DR, 0.035, 40, 1, true).rotateZ(Math.PI / 2), m), g);
    for (const s of [-1, 1]) K.add("dials", cyl(DR, 0.002, 40).rotateZ(Math.PI / 2), "dark", g).position.x = s * 0.018; dials.push(g);
    // knurled grip ridges on both dial rims (rotate with the dial)
    for (const s of [-1, 1]) for (let k = 0; k < 20; k++) { const a = (k / 20) * TAU; const rg = K.add("dials", box(0.006, 0.0035, 0.0022), "dark", g); rg.position.set(s * 0.0145, Math.cos(a) * (DR + 0.0008), Math.sin(a) * (DR + 0.0008)); rg.rotation.x = -a; }
    K.add("dials", cyl(0.009, 0.04, 20).rotateZ(Math.PI / 2), "brass", g); // dial hub riding the spindle
    const c = new THREE.Group(); c.position.set(x + 0.026, Y, 0); cmG.add(c); K.add("cams", camGeo, "brass", c); cams.push(c);
    K.add("cams", cyl(0.012, 0.012, 24).rotateZ(Math.PI / 2), "brass", c); // cam hub
    K.add("cams", cyl(0.0022, 0.014, 10).rotateZ(Math.PI / 2), "steel", c).position.set(-0.008, 0.02, 0); // drive pin engaging the dial
    K.add("cams", cyl(0.014, 0.0015, 24).rotateZ(Math.PI / 2), "steel", cmG).position.set(x + 0.0335, Y, 0); // spacer washer
  });
  K.add("cams", cyl(0.006, 0.29, 16).rotateZ(Math.PI / 2), "steel", cmG).position.set(0, Y, 0);
  for (const s of [-1, 1]) K.add("cams", cyl(0.0085, 0.004, 16).rotateZ(Math.PI / 2), "steel", cmG).position.set(s * 0.153, Y, 0); // spindle retaining collars
  // fence bar with teeth, lever nose, pivot pin and brackets
  const fc = K.group("fence"); const fG = new THREE.Group(); fc.add(fG); K.add("fence", box(0.24, 0.01, 0.02), "steel", fG, "f").position.set(0.01, Y - 0.06, 0);
  XS.forEach((x) => K.add("fence", box(0.008, 0.016, 0.014), "steel", fG, "f").position.set(x + 0.026, Y - 0.047, 0)); K.mat("fence", "steel", "f").color.set(0xd8a040);
  K.add("fence", box(0.012, 0.03, 0.016), "steel", fG, "f").position.set(0.125, Y - 0.05, 0); // fence lever nose toward latch
  K.add("fence", cyl(0.003, 0.03, 12).rotateX(Math.PI / 2), "steel", fc).position.set(-0.115, Y - 0.06, 0); // fence pivot pin
  for (const z of [-0.014, 0.014]) K.add("fence", box(0.012, 0.022, 0.003), "dark", fc).position.set(-0.115, Y - 0.06, z); // pivot brackets
  const sp = K.group("spring"); const springs = []; for (const x of [-0.09, 0.11]) { const s = K.add("spring", helix(0.006, 1, 7, 0.0012), "steel", sp); s.position.set(x, Y - 0.08, 0); springs.push(s);
    K.add("spring", cyl(0.008, 0.003, 20), "dark", sp).position.set(x, Y - 0.0815, 0); // spring seat cup on housing floor
    K.add("spring", cyl(0.003, 0.012, 12), "steel", sp).position.set(x, Y - 0.074, 0); } // guide pin
  const bt = K.group("button"); const btn = K.add("button", rbox(0.04, 0.02, 0.03, 0.008), "red", bt); btn.position.set(0.17, Y + 0.02, 0);
  const stem = K.add("button", cyl(0.004, 0.03, 12).rotateZ(Math.PI / 2), "steel", bt); stem.position.set(-0.032, 0, 0); btn.add(stem); // button stem (moves with button)
  for (let k = 0; k < 4; k++) { const grv = K.add("button", box(0.0015, 0.018, 0.031), "dark", bt); grv.position.set(-0.012 + k * 0.008, 0, 0); btn.add(grv); } // grip grooves
  K.add("button", box(0.006, 0.026, 0.036), "dark", bt).position.set(0.148, Y + 0.02, 0); // button guide boss
  const lt = K.group("latch"); const hook = new THREE.Group(); hook.position.set(0.13, Y - 0.04, 0); lt.add(hook);
  K.add("latch", box(0.06, 0.012, 0.02), "steel", hook).position.set(0.03, 0, 0); K.add("latch", box(0.012, 0.03, 0.02), "steel", hook).position.set(0.055, -0.018, 0);
  K.add("latch", box(0.018, 0.006, 0.02), "steel", hook).position.set(0.052, -0.033, 0); // hook barb lip
  K.add("latch", cyl(0.004, 0.03, 12).rotateX(Math.PI / 2), "steel", lt).position.set(0.13, Y - 0.04, 0); // latch pivot pin
  const zl = K.add("latch", new THREE.TorusGeometry(0.015, 0.004, 8, 24), "dark", lt); zl.position.set(0.19, Y - 0.07, 0);
  K.add("latch", rbox(0.036, 0.006, 0.026, 0.002), "steel", lt).position.set(0.19, Y - 0.088, 0); // hasp staple plate
  for (const s of [-1, 1]) screw74("latch", lt, [0.19 + s * 0.013, Y - 0.091, 0.0], "-y", 0.0028);
  const st = { blocked: 0, align: 0, open: 0 };
  K.flow({ pts: [[0.21, Y + 0.08, 0.05], [0.19, Y + 0.035, 0.03]], c0: 0xff4a3a, n: 2, speed: 0.08, size: 0.016, active: () => st.open + st.blocked * 0.6 });
  for (const x of XS) K.flow({ pts: [[x + 0.026, Y - 0.085, 0.03], [x + 0.026, Y - 0.05, 0.03]], c0: 0x3ac46a, n: 2, speed: 0.06, size: 0.012, active: () => st.align });
  const hud = makeComboLockHud();
  const lb = [
    mkLabel73(K.root, "1 · CAM WHEELS", "#f59e0b", 0, Y + 0.15, 0.05, 0.24),
    mkLabel73(K.root, "2 · RIM BLOCKED", "#ef4444", 0, Y + 0.15, 0.05, 0.24),
    mkLabel73(K.root, "3 · CODE 3·7·1", "#38bdf8", 0, Y + 0.15, 0.05, 0.24),
    mkLabel73(K.root, "4 · FENCE SLIDES", "#3ae07a", 0, Y + 0.15, 0.06, 0.24),
    mkLabel73(K.root, "5 · 🔓 UNLOCKED", "#3ae07a", 0, Y + 0.15, 0.05, 0.24),
    mkLabel73(K.root, "6 · 🔒 SCRAMBLE", "#ef4444", 0, Y + 0.15, 0.05, 0.24),
  ];
  const CAMS = [
    [[0.0, Y, 0.0], 0.72, [0.9, 0.35, 1.8]],
    [[0.0, Y - 0.02, 0.0], 0.68, [0.9, 0.25, 1.8]],
    [[0.0, Y, 0.0], 0.70, [0.7, 0.35, 1.8]],
    [[0.0, Y - 0.03, 0.0], 0.66, [0.95, 0.2, 1.8]],
    [[0.08, Y - 0.01, 0.0], 0.74, [0.8, 0.3, 1.8]],
    [[0.0, Y, 0.0], 0.72, [0.9, 0.35, 1.8]],
  ];
  return { K, closeup: "cams", closeDir: [1.0, 0.3, 2.0], steps: CMB_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { housing: [0, 0.2, -0.1], dials: [0, 0.1, 0.12], cams: [0, 0, 0.2], fence: [0, -0.08, 0.15], spring: [0, -0.14, 0.12], button: [0.1, 0.08, 0.05], latch: [0.12, -0.08, 0.05] },
    animate(t) {
      const p = ((t % CMB_T) + CMB_T) % CMB_T, ph = stepIdx(CMB_STEPS, p);
      const S = comboLockState(p);
      st.blocked = ph === 1 ? 1 : 0;
      st.align = ph === 3 ? 1 : 0;
      st.open = ph === 4 ? 1 : 0;
      dials.forEach((g, i) => {
        const a = -(S.offs[i] * Math.PI) / 180;
        g.rotation.x = a; cams[i].rotation.x = a;
      });
      fG.position.y = S.fenceIn * 0.011;
      springs.forEach((s) => (s.scale.y = 0.02 + S.fenceIn * 0.011));
      btn.position.x = 0.17 + S.unlocked * 0.02 - (st.blocked ? 0.004 * Math.max(0, Math.sin(t * 6)) : 0);
      hook.rotation.z = S.unlocked * 0.6;
      zl.position.y = Y - 0.07 - S.unlocked * 0.04;
      fadeLb10(lb, ph); fitLabels73(lb, ph); hud.draw(p);
    } };
}

// =============== Dynamic speaker driver (v74 realistic acoustic driver) ===============
export function buildDynamicSpeaker() {
  const K = new Kit(); const Y = 0.32; const root = new THREE.Group(); root.position.y = Y; root.rotation.y = -0.55; K.root.add(root);
  const screw74 = (id, parent, pos, r = 0.004) => { // screw whose head faces +z
    const g = new THREE.Group(); g.position.set(...pos); g.rotation.x = Math.PI / 2; parent.add(g);
    K.add(id, lathe([[0, 0], [r * 0.9, 0], [r, r * 0.35], [r, r * 0.7], [r * 0.8, r], [0, r]], 16), "steel", g);
    K.add(id, box(r * 1.7, r * 0.3, r * 0.25), "dark", g).position.y = r * 0.8;
  };
  // ── magnet assembly: ferrite ring with painted chamfered edges, bonded between T-yoke and top plate ──
  const mg = K.group("magnet", root); const mM = K.mat("magnet", "dark", "fer"); mM.color.set(0x3a3a40); mM.metalness = 0.2; mM.side = THREE.DoubleSide;
  own(K, "magnet", new THREE.Mesh(cutZ([[0.065, 0.015], [0.15, 0.015], [0.15, 0.06], [0.065, 0.06], [0.065, 0.015]]), mM), mg);
  for (const z of [0.017, 0.058]) own(K, "magnet", new THREE.Mesh(cutZ([[0.1505, z - 0.002], [0.1505, z + 0.002]], 64), mM), mg); // edge bands
  const paintM = K.mat("magnet", "black", "paint"); paintM.side = THREE.DoubleSide;
  own(K, "magnet", new THREE.Mesh(cutZ([[0.1512, 0.024], [0.1512, 0.051]], 64), paintM), mg); // painted outer band
  for (const z of [0.0155, 0.0595]) { const bd = new THREE.Mesh(new THREE.TorusGeometry(0.107, 0.0012, 6, 72, 1.5 * Math.PI).rotateZ(Math.PI / 4), paintM); bd.userData.part = "magnet"; bd.position.z = z; mg.add(bd); K.parts.magnet.meshes.push(bd); } // bond lines
  // ── pole: T-yoke back plate + pole piece, front top plate forming the radial magnetic gap ──
  const pl = K.group("pole", root); const pM = K.mat("pole", "steel", "p"); pM.side = THREE.DoubleSide;
  own(K, "pole", new THREE.Mesh(cutZ([[0, 0], [0.155, 0], [0.155, 0.015], [0.04, 0.015], [0.04, 0.078], [0, 0.078]]), pM), pl);
  own(K, "pole", new THREE.Mesh(cutZ([[0.047, 0.06], [0.155, 0.06], [0.155, 0.075], [0.047, 0.075], [0.047, 0.06]]), pM), pl);
  own(K, "pole", new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.004, 16).rotateX(Math.PI / 2), pM), pl).position.z = -0.001; // pole vent counterbore (rear)
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + 0.35 + i * 0.95; if (a > Math.PI / 4 + 1.5 * Math.PI - 0.1) continue; screw74("pole", pl, [Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0.075], 0.0035); } // top-plate screws into basket
  const field = []; for (let i = 0; i < 8; i++) { const a = Math.PI / 4 + 0.15 + (i / 7) * 1.3 * Math.PI; field.push(a); }
  const mov = new THREE.Group(); root.add(mov);
  // ── voice coil: copper winding on Kapton former, lead-out wires ──
  const cl = K.group("coil", mov); const fM = K.mat("coil", "white", "former"); fM.color.set(0xe8d8a8); fM.side = THREE.DoubleSide;
  own(K, "coil", new THREE.Mesh(cutZ([[0.0425, 0.05], [0.0425, 0.112]], 48), fM), cl);
  const cM = K.mat("coil", "copper", "w"); cM.side = THREE.DoubleSide; own(K, "coil", new THREE.Mesh(cutZ([[0.0435, 0.056], [0.0455, 0.056], [0.0455, 0.08], [0.0435, 0.08], [0.0435, 0.056]], 48), cM), cl);
  for (let i = 0; i < 6; i++) { const r = own(K, "coil", new THREE.Mesh(new THREE.TorusGeometry(0.0457, 0.0009, 4, 48, 1.5 * Math.PI).rotateZ(Math.PI / 4 + 0.0), cM), cl); r.position.z = 0.058 + i * 0.004; }
  for (const a of [-1.25, -1.75]) { const ld = K.add("coil", tube([[Math.cos(a) * 0.0455, Math.sin(a) * 0.0455, 0.08], [Math.cos(a) * 0.05, Math.sin(a) * 0.05, 0.1], [Math.cos(a) * 0.075, Math.sin(a) * 0.075, 0.112]], 0.0008, 16), "copper", cl); } // coil lead-outs to tinsel joints
  // ── spider: corrugated suspension bonded to former and basket shelf ──
  const spd = K.group("spider", mov); const spM = K.mat("spider", "orange", "sp"); spM.color.set(0xd8b878); spM.side = THREE.DoubleSide;
  const spPts = []; for (let i = 0; i <= 48; i++) { const r = lerp(0.046, 0.13, i / 48); spPts.push([r, 0.1 + 0.005 * Math.sin(i * Math.PI / 3)]); }
  own(K, "spider", new THREE.Mesh(cutZ(spPts, 64), spM), spd);
  own(K, "spider", new THREE.Mesh(cutZ([[0.128, 0.098], [0.136, 0.098], [0.136, 0.104], [0.128, 0.104], [0.128, 0.098]], 64), spM), spd); // glued outer rim
  // ── surround: half-roll rubber surround with mounting flat ──
  const sr = K.group("surround", mov); const srM = K.mat("surround", "black", "rub"); srM.side = THREE.DoubleSide;
  own(K, "surround", new THREE.Mesh(cutZ([[0.235, 0.2], [0.245, 0.212], [0.258, 0.214], [0.268, 0.206], [0.272, 0.2]]), srM), sr);
  own(K, "surround", new THREE.Mesh(cutZ([[0.272, 0.2], [0.284, 0.2], [0.284, 0.2035], [0.272, 0.2035], [0.272, 0.2]]), srM), sr); // surround mounting flat on flange
  // ── cone: paper diaphragm with dust cap ──
  const cn = K.group("cone", mov); const coM = K.mat("cone", "white", "cone"); coM.color.set(0x2a2e36); coM.side = THREE.DoubleSide;
  own(K, "cone", new THREE.Mesh(cutZ([[0.044, 0.11], [0.12, 0.15], [0.237, 0.2]], 72), coM), cn);
  const capM = K.mat("cone", "white", "cap"); capM.color.set(0x1d1f24); capM.side = THREE.DoubleSide;
  own(K, "cone", new THREE.Mesh(new THREE.SphereGeometry(0.05, 32, 12, Math.PI / 4, 1.5 * Math.PI, 0, 0.9).rotateX(Math.PI / 2).translate(0, 0, 0.08), capM), cn);
  const ringM = K.mat("cone", "black", "glue"); ringM.side = THREE.DoubleSide;
  own(K, "cone", new THREE.Mesh(cutZ([[0.0495, 0.083], [0.0535, 0.083], [0.0535, 0.09], [0.0495, 0.09], [0.0495, 0.083]], 48), ringM), cn); // dust-cap glue bead
  // ── basket: die-cast ribbed frame, spider shelf, mounting flange with screw holes and gasket ──
  const bk = K.group("basket", root);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3; if (a > Math.PI / 4 - 0.2 && a < Math.PI / 4 + 1.5 * Math.PI + 0.2) {
    K.add("basket", bar(V(Math.cos(a) * 0.15, Math.sin(a) * 0.15, 0.075), V(Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0.2), 0.02, 0.004), "dark", bk);
    K.add("basket", bar(V(Math.cos(a) * 0.15, Math.sin(a) * 0.15, 0.08), V(Math.cos(a) * 0.275, Math.sin(a) * 0.275, 0.198), 0.005, 0.012), "dark", bk); // radial stiffening rib on each arm
    const am = a + Math.PI / 6; if (!(am > Math.PI / 4 - 0.1 && am < Math.PI / 4 + 1.5 * Math.PI + 0.1)) continue;
    K.add("basket", bar(V(Math.cos(am) * 0.2, Math.sin(am) * 0.2, 0.125), V(Math.cos(am) * 0.225, Math.sin(am) * 0.225, 0.125), 0.006, 0.004), "dark", bk); // circumferential cross rib
  } }
  K.add("basket", new THREE.TorusGeometry(0.28, 0.008, 8, 72, 1.5 * Math.PI).rotateZ(Math.PI / 4), "dark", bk).position.z = 0.2;
  K.add("basket", new THREE.TorusGeometry(0.15, 0.006, 8, 72, 1.5 * Math.PI).rotateZ(Math.PI / 4), "dark", bk).position.z = 0.075;
  { const shelfM = K.mat("basket", "dark", "shelf"); shelfM.side = THREE.DoubleSide;
    const shelf = new THREE.Mesh(cutZ([[0.128, 0.094], [0.156, 0.094], [0.156, 0.0985], [0.128, 0.0985], [0.128, 0.094]], 64), shelfM); shelf.userData.part = "basket"; bk.add(shelf); K.parts.basket.meshes.push(shelf); } // spider landing shelf
  { const flM = K.mat("basket", "dark", "fl"); flM.side = THREE.DoubleSide;
    const flg = new THREE.Mesh(cutZ([[0.276, 0.196], [0.312, 0.196], [0.312, 0.204], [0.276, 0.204], [0.276, 0.196]], 72), flM); flg.userData.part = "basket"; bk.add(flg); K.parts.basket.meshes.push(flg); // mounting flange
    const gk = new THREE.Mesh(cutZ([[0.284, 0.204], [0.31, 0.204], [0.31, 0.207], [0.284, 0.207], [0.284, 0.204]], 72), K.mat("basket", "black", "gk")); gk.material.side = THREE.DoubleSide; gk.userData.part = "basket"; bk.add(gk); K.parts.basket.meshes.push(gk); } // front gasket
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + 0.2 + i * (1.5 * Math.PI - 0.4) / 3; const x = Math.cos(a) * 0.295, y = Math.sin(a) * 0.295;
    const hole = K.add("basket", new THREE.TorusGeometry(0.0055, 0.0016, 6, 20), "steel", bk); hole.position.set(x, y, 0.2045);
    for (const d of [-1, 1]) { const lug = K.add("basket", box(0.012, 0.012, 0.008), "dark", bk); lug.position.set(Math.cos(a + d * 0.0) * 0.3, Math.sin(a) * 0.3, 0.2); lug.rotation.z = a; lug.visible = d > 0; } }
  // terminal lug board with solder lugs, braided tinsel leads to the cone joints
  K.add("basket", rbox(0.05, 0.026, 0.004, 0.003), "orange", bk, "tb").position.set(0.025, -0.262, 0.186); K.mat("basket", "orange", "tb").color.set(0x8a5a2a);
  K.add("basket", box(0.012, 0.016, 0.006), "red", bk).position.set(0.006, -0.262, 0.19); K.add("basket", box(0.012, 0.016, 0.006), "black", bk).position.set(0.044, -0.262, 0.19);
  for (const x of [0.006, 0.044]) K.add("basket", cyl(0.0022, 0.004, 10).rotateX(Math.PI / 2), "steel", bk).position.set(x, -0.262, 0.194); // solder lugs
  screw74("basket", bk, [0.025, -0.25, 0.188], 0.0028);
  const tinM = K.mat("basket", "steel", "tin"); tinM.color.set(0xd8c890);
  K.add("basket", tube([[0.006, -0.258, 0.19], [-0.01, -0.2, 0.17], [-0.035, -0.13, 0.13], [-0.042, -0.075, 0.112]], 0.0013, 24), "steel", bk, "tin");
  K.add("basket", tube([[0.044, -0.258, 0.19], [0.06, -0.2, 0.17], [0.07, -0.13, 0.13], [0.045, -0.078, 0.112]], 0.0013, 24), "steel", bk, "tin");
  for (const [x, y] of [[-0.042, -0.075], [0.045, -0.078]]) K.add("basket", new THREE.SphereGeometry(0.003, 10, 8), "steel", bk).position.set(x, y, 0.112); // tinsel solder joints on cone
  // waves
  const waves = []; for (let i = 0; i < 5; i++) { const w = glow(root, new THREE.TorusGeometry(0.2, 0.004, 6, 72), 0x3aa8ff, 0); waves.push(w); }
  const st = { field: 0, signal: 0, force: 0 };
  field.forEach((a) => K.flow({ parent: root, pts: [[Math.cos(a) * 0.04, Math.sin(a) * 0.04, 0.068], [Math.cos(a) * 0.05, Math.sin(a) * 0.05, 0.068]], c0: 0xff4ad8, n: 1, speed: 0.04, size: 0.008, active: () => st.field }));
  let sig = 0;
  K.flow({ parent: root, pts: [[0.0, -0.27, 0.2], [0.02, -0.18, 0.16], [0.03, -0.1, 0.12], [0.0, -0.046, 0.085]], c0: 0xff4a3a, c1: 0x3a8aff, n: 7, speed: 0.3, size: 0.012, active: () => st.signal, colorAt: (u, c) => c.setHSL(sig > 0 ? 0.0 : 0.6, 0.9, 0.55) });
  K.flow({ parent: root, pts: [[0.0, 0.0, 0.22], [0, 0, 0.3]], c0: 0xff6a3a, n: 3, speed: 0.1, size: 0.02, active: () => st.force });
  const hud = makeSpeakerHud();
  const lb = [
    mkLabel73(root, "1 · AC SIGNAL", "#fb923c", 0.0, 0.40, 0.20, 0.24),
    mkLabel73(root, "2 · RADIAL B GAP", "#e879f9", 0.0, 0.40, 0.08, 0.26),
    mkLabel73(root, "3 · F = B·I·L", "#f59e0b", 0.0, 0.40, 0.14, 0.24),
    mkLabel73(root, "4 · CONE PUMP", "#38bdf8", 0.0, 0.40, 0.22, 0.24),
    mkLabel73(root, "5 · SPIDER CENTER", "#3ae07a", 0.0, 0.40, 0.18, 0.26),
    mkLabel73(root, "6 · SOUND WAVES", "#38bdf8", 0.0, 0.40, 0.40, 0.26),
  ];
  const CAMS = [
    [[0.0, Y - 0.04, 0.08], 1.10, [1.5, 0.45, 1.4]],
    [[0.0, Y, 0.04], 0.92, [1.6, 0.5, 1.3]],
    [[0.0, Y, 0.08], 0.96, [1.5, 0.55, 1.4]],
    [[0.0, Y, 0.12], 1.08, [1.4, 0.5, 1.5]],
    [[0.0, Y, 0.12], 1.02, [1.5, 0.5, 1.4]],
    [[0.0, Y, 0.18], 1.25, [1.4, 0.55, 1.6]],
  ];
  return { K, closeup: "coil", closeDir: [1.6, 0.6, 1.4], steps: SPK_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { magnet: [0, 0, -0.2], pole: [0, 0, -0.35], coil: [0.0, 0.15, 0.05], spider: [0, 0, 0.12], surround: [0, 0, 0.32], cone: [0, 0, 0.24], basket: [0, -0.1, 0.0] },
    animate(t) {
      const p = ((t % SPK_T) + SPK_T) % SPK_T, ph = stepIdx(SPK_STEPS, p);
      const S = speakerState(p);
      st.field = ph === 1 || ph === 2 ? 1 : 0.35;
      st.signal = ph === 0 || ph === 2 || ph >= 3 ? 1 : 0.25;
      st.force = ph >= 2 ? 1 : 0;
      sig = S.sig;
      mov.position.z = S.sig * 0.014;
      setEm(cM, [1, 0.5, 0.2], st.signal ? 0.25 + 0.35 * Math.abs(S.sig) : 0);
      waves.forEach((w, i) => {
        const wp = ((t * 0.5 + i / waves.length) % 1);
        w.position.z = 0.22 + wp * 0.45;
        const s = 1 + wp * 0.8; w.scale.set(s, s, 1);
        w.material.opacity = (ph >= 3 ? 1 : 0) * (1 - wp) * 0.72;
      });
      fadeLb10(lb, ph); fitLabels73(lb, ph); hud.draw(p);
    } };
}

// =============== Digital bathroom scale (v74 realistic glass scale with shear-beam load cells) ===============
export function buildDigitalScale() {
  const K = new Kit(); const PY = 0.075, C = 0.22;
  const screw74 = (id, parent, pos, axis = "y", r = 0.003) => {
    const g = new THREE.Group(); g.position.set(...pos); parent.add(g);
    if (axis === "-y") g.rotation.x = Math.PI; else if (axis === "z") g.rotation.x = Math.PI / 2;
    K.add(id, lathe([[0, 0], [r * 0.9, 0], [r, r * 0.35], [r, r * 0.7], [r * 0.8, r], [0, r]], 16), "steel", g);
    K.add(id, box(r * 1.7, r * 0.3, r * 0.25), "dark", g).position.y = r * 0.8;
  };
  // ── platform: tempered glass top with polished edge, steel base pan with formed rim and pressed ribs ──
  const pf = K.group("platform", K.root, true); const plat = new THREE.Group(); pf.add(plat);
  K.add("platform", rbox(0.6, 0.6, 0.012, 0.06).rotateX(Math.PI / 2), "glass", plat, 0xd8e8f8).position.y = PY;
  K.add("platform", rbox(0.58, 0.58, 0.03, 0.055).rotateX(Math.PI / 2), "glass", plat, 0xe8eef4).position.y = PY - 0.022;
  K.add("platform", rbox(0.604, 0.604, 0.002, 0.06).rotateX(Math.PI / 2), "steel", plat, "edge").position.y = PY - 0.0062; K.mat("platform", "steel", "edge").color.set(0xdfe6ee); // polished glass edge band
  for (const s of [-1, 1]) { K.add("platform", box(0.56, 0.036, 0.003), "steel", plat, "rim").position.set(0, PY - 0.036, s * 0.288); K.add("platform", box(0.003, 0.036, 0.56), "steel", plat, "rim").position.set(s * 0.288, PY - 0.036, 0); } // formed base-pan rim
  K.mat("platform", "steel", "rim").color.set(0xa8b0ba);
  K.add("platform", rbox(0.57, 0.57, 0.003, 0.05).rotateX(Math.PI / 2), "steel", plat, "pan").position.y = PY - 0.052; K.mat("platform", "steel", "pan").color.set(0x9aa2ac); // base pan floor
  for (const s of [-1, 1]) { const rb = K.add("platform", box(0.36, 0.006, 0.012), "steel", plat, "pan"); rb.position.set(0, PY - 0.048, s * 0.1); const rb2 = K.add("platform", box(0.012, 0.006, 0.36), "steel", plat, "pan"); rb2.position.set(s * 0.1, PY - 0.048, 0); } // pressed stiffening ribs
  for (const [x, z] of [[-C, -C], [C, -C], [-C, C], [C, C]]) K.add("platform", rbox(0.07, 0.07, 0.006, 0.006).rotateX(Math.PI / 2), "steel", plat, "pan").position.set(x * 0.8, PY - 0.046, z * 0.8); // corner load pads over the cells
  // LCD with bezel
  const lc = K.group("lcd"); const lcdG = new THREE.Group(); plat.add(lcdG);
  const cv = document.createElement("canvas"); cv.width = 256; cv.height = 96; const g2 = cv.getContext("2d"); const lt = new THREE.CanvasTexture(cv); lt.colorSpace = THREE.SRGBColorSpace;
  const draw = (v) => { g2.fillStyle = "#a8e8ff"; g2.fillRect(0, 0, 256, 96); g2.fillStyle = "#0a2a3a"; g2.font = "bold 62px monospace"; g2.textAlign = "right"; g2.textBaseline = "middle"; g2.fillText(v.toFixed(1), 190, 52); g2.font = "bold 28px system-ui"; g2.fillText("kg", 246, 62); lt.needsUpdate = true; };
  draw(0); const lcdM = new THREE.MeshBasicMaterial({ map: lt, toneMapped: false }); const lcd = own(K, "lcd", new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.06).rotateX(-Math.PI / 2), lcdM), lcdG); lcd.position.set(0, PY + 0.0065, 0.21); lcd.renderOrder = 11;
  K.add("lcd", box(0.17, 0.006, 0.07), "black", lcdG).position.set(0, PY - 0.012, 0.21);
  for (const s of [-1, 1]) { K.add("lcd", box(0.184, 0.0015, 0.006), "steel", lcdG, "bz").position.set(0, PY + 0.0062, 0.21 + s * 0.036); K.add("lcd", box(0.006, 0.0015, 0.078), "steel", lcdG, "bz").position.set(s * 0.089, PY + 0.0062, 0.21); } // LCD bezel frame
  K.mat("lcd", "steel", "bz").color.set(0x8a929c);
  // feet, load cells, gauges
  const ft = K.group("feet"); const lcG = K.group("loadCells"); const gg = K.group("gauges"); const cells = []; const gMs = [];
  const eS = new THREE.Shape(); eS.moveTo(-0.05, -0.012); eS.lineTo(0.05, -0.012); eS.lineTo(0.05, 0.012); eS.lineTo(-0.05, 0.012); eS.lineTo(-0.05, -0.012);
  const hole = new THREE.Path(); hole.moveTo(-0.03, -0.005); hole.lineTo(0.03, -0.005); hole.lineTo(0.03, 0.005); hole.lineTo(-0.03, 0.005); hole.lineTo(-0.03, -0.005); eS.holes.push(hole);
  const eGeo = extrude(eS, 0.02);
  [[-C, -C], [C, -C], [-C, C], [C, C]].forEach(([x, z], i) => {
    K.add("feet", lathe([[0, 0], [0.03, 0], [0.035, 0.004], [0.035, 0.016], [0.03, 0.022], [0.012, 0.022], [0.012, 0.03], [0, 0.03]], 32), "black", ft).position.set(x, 0.0, z); // rubber levelling pad with threaded stud boss
    K.add("feet", cyl(0.006, 0.012, 12), "steel", ft).position.set(x, 0.03, z); // foot stud into load cell
    K.add("feet", cyl(0.009, 0.003, 6), "steel", ft).position.set(x, 0.0245, z); // levelling lock nut
    const cg = new THREE.Group(); cg.position.set(x, 0.035, z); cg.rotation.y = Math.atan2(-x, -z) - Math.PI / 2; lcG.add(cg); K.add("loadCells", eGeo, "steel", cg, "al"); cells.push(cg);
    for (const sx of [-0.04, 0.04]) { const b = K.add("loadCells", cyl(0.0035, 0.03, 12), "steel", cg); b.position.set(sx, 0, 0.0); const hd = K.add("loadCells", cyl(0.006, 0.004, 6), "steel", cg); hd.position.set(sx, sx < 0 ? -0.014 : 0.014, 0); } // mounting bolts (foot end / frame end)
    K.add("loadCells", box(0.022, 0.003, 0.024), "black", cg).position.set(0, 0.0, 0.0115); // gauge potting cover over the beam pocket
    const gm = K.mat("gauges", "orange", "g" + i); gm.color.set(0xd8883a); gMs.push(gm);
    for (const s of [-1, 1]) { const gz = K.add("gauges", box(0.018, 0.002, 0.014), "orange", gg, "g" + i); const p = V(s * 0.015, 0.0125, 0).applyAxisAngle(V(0, 1, 0), cg.rotation.y); gz.position.set(x + p.x, 0.035 + 0.0125, z + p.z); gz.rotation.y = cg.rotation.y;
      for (let k = 0; k < 4; k++) { const tr = K.add("gauges", box(0.012, 0.0006, 0.0012), "dark", gg); tr.position.set(x + p.x, 0.035 + 0.0138, z + p.z + (k - 1.5) * 0.0028); tr.rotation.y = cg.rotation.y; } } // gauge grid lines
  });
  K.mat("loadCells", "steel", "al").color.set(0xd8dde4);
  // wiring & pcb
  const wr = K.group("wiring"); const cols = [0xc8352e, 0x1d1f24, 0x3ac46a, 0xf2efe8];
  [[-C, -C], [C, -C], [-C, C], [C, C]].forEach(([x, z], i) => cols.forEach((c, j) => { const m = K.mat("wiring", "white", "w" + j); m.color.set(c); K.add("wiring", tube([[x * 0.85, 0.04, z * 0.85], [x * 0.5, 0.036 + j * 0.002, z * 0.5 + j * 0.004], [x * 0.15, 0.035, z * 0.15 + j * 0.004]], 0.0012, 20), "white", wr, "w" + j); }));
  for (const [x, z] of [[-C * 0.5, -C * 0.5], [C * 0.5, -C * 0.5], [-C * 0.5, C * 0.5], [C * 0.5, C * 0.5]]) { const clp = K.add("wiring", rbox(0.014, 0.004, 0.01, 0.002), "white", wr, "cl"); clp.position.set(x, 0.04, z); clp.rotation.y = Math.atan2(-x, -z); } // cable clips
  K.mat("wiring", "white", "cl").color.set(0xe8e4da);
  const pc = K.group("pcb"); K.add("pcb", box(0.12, 0.004, 0.08), "green", pc, "b").position.set(0, 0.034, 0); const pbM = K.mat("pcb", "green", "b"); pbM.opacity = 0.9; pbM.color.set(0x1a7a3a);
  K.add("pcb", box(0.025, 0.004, 0.025), "black", pc).position.set(-0.02, 0.038, 0); K.add("pcb", box(0.02, 0.004, 0.015), "black", pc).position.set(0.03, 0.038, 0.01);
  for (const x of [-0.05, 0.05]) K.add("pcb", cyl(0.012, 0.004, 24), "steel", pc).position.set(x, 0.034, -0.035);
  K.add("pcb", box(0.03, 0.003, 0.012), "steel", pc).position.set(0.0, 0.038, 0.028); // 24-bit ADC / MCU area is chips above; crystal
  for (const x of [-0.052, 0.052]) for (const z of [-0.032, 0.032]) screw74("pcb", pc, [x, 0.036, z], "y", 0.0025); // PCB standoff screws
  for (let j = 0; j < 8; j++) K.add("pcb", box(0.004, 0.003, 0.006), "steel", pc).position.set(-0.049 + j * 0.014, 0.0375, 0.036); // terminal header for load-cell leads
  // battery compartment on the base pan underside area (inside, visible through glass edge)
  K.add("pcb", rbox(0.07, 0.05, 0.016, 0.004), "black", pc, "bat").position.set(0.0, 0.03, -0.17); K.mat("pcb", "black", "bat").color.set(0x2a2d34);
  for (const x of [-0.017, 0.017]) { const cell = K.add("pcb", cyl(0.012, 0.044, 24).rotateX(Math.PI / 2), "steel", pc, "aaa"); cell.position.set(x, 0.03, -0.17); }
  K.mat("pcb", "steel", "aaa").color.set(0xc8a040);
  K.add("pcb", box(0.074, 0.002, 0.054), "dark", pc).position.set(0.0, 0.0215, -0.17); // battery door
  const st = { load: 0, flex: 0, signal: 0, read: 0 }; let w = 0;
  for (const [x, z] of [[-0.12, -0.08], [0.12, -0.08], [0, 0.02], [-0.08, 0.1], [0.08, 0.1]]) K.flow({ pts: [[x, PY + 0.2, z], [x, PY + 0.03, z]], c0: 0xff6a3a, n: 3, speed: 0.12, size: 0.02, active: () => st.load + st.flex * 0.6 });
  [[-C, -C], [C, -C], [-C, C], [C, C]].forEach(([x, z]) => K.flow({ pts: [[x * 0.85, 0.045, z * 0.85], [x * 0.5, 0.045, z * 0.5], [x * 0.15, 0.045, z * 0.15]], c0: 0x3ac46a, c1: 0x9fe8ff, n: 4, speed: 0.15, size: 0.01, active: () => st.signal }));
  K.flow({ pts: [[0, 0.045, 0.04], [0, 0.05, 0.12], [0, PY - 0.01, 0.2]], c0: 0x9fe8ff, n: 3, speed: 0.12, size: 0.01, active: () => st.read + st.signal * 0.5 });
  const hud = makeScaleHud();
  const lb = [
    mkLabel73(K.root, "1 · 4-CORNER LOAD", "#fb923c", 0.0, PY + 0.17, 0.0, 0.28),
    mkLabel73(K.root, "2 · BEAM FLEX 0.08mm", "#f59e0b", 0.0, PY + 0.17, 0.0, 0.30),
    mkLabel73(K.root, "3 · STRAIN ΔR <0.1%", "#e879f9", 0.0, PY + 0.17, 0.0, 0.28),
    mkLabel73(K.root, "4 · WHEATSTONE BRIDGE", "#3ae07a", 0.0, PY + 0.17, 0.0, 0.30),
    mkLabel73(K.root, "5 · 24-BIT ADC", "#38bdf8", 0.0, PY + 0.17, 0.0, 0.24),
    mkLabel73(K.root, "6 · LOCK 66.6 kg", "#22c55e", 0.0, PY + 0.17, 0.0, 0.26),
  ];
  const CAMS = [
    [[0.0, 0.06, 0.0], 1.12, [1.2, 0.95, 1.4]],
    [[C * 0.65, 0.04, -C * 0.65], 0.85, [1.4, 0.8, 1.3]],
    [[C * 0.65, 0.04, C * 0.65], 0.82, [1.3, 0.85, 1.3]],
    [[0.0, 0.04, 0.0], 0.92, [1.1, 1.05, 1.3]],
    [[0.0, 0.04, 0.0], 0.86, [0.9, 1.1, 1.3]],
    [[0.0, 0.06, 0.14], 0.96, [0.5, 0.95, 1.5]],
  ];
  let shown = -1;
  return { K, closeup: "loadCells", closeDir: [1.4, 0.9, 1.6], steps: DSC_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { platform: [0, 0.28, 0], lcd: [0, 0.38, 0.1], feet: [0, -0.1, 0], loadCells: [0, 0.0, 0], gauges: [0, 0.08, 0], wiring: [0, 0.12, 0], pcb: [0, 0.18, -0.05] },
    animate(t) {
      const p = ((t % DSC_T) + DSC_T) % DSC_T, ph = stepIdx(DSC_STEPS, p);
      const S = scaleState(p);
      st.load = ph === 0 || ph === 1 ? 1 : 0.2;
      st.flex = ph === 1 || ph === 2 ? 1 : 0.2;
      st.signal = ph === 3 || ph === 4 ? 1 : 0;
      st.read = ph === 4 || ph === 5 ? 1 : 0;
      plat.position.y = -S.load * 0.005;
      cells.forEach((c) => (c.rotation.z = -S.flex * 0.036));
      gMs.forEach((m) => setEm(m, [1, 0.6, 0.1], S.flex * (ph === 2 || ph === 3 ? 0.85 + 0.3 * Math.sin(t * 7) : 0.28)));
      const v = Math.round(S.disp * 10) / 10;
      if (v !== shown) { shown = v; draw(v); }
      fadeLb10(lb, ph); fitLabels73(lb, ph); hud.draw(p);
    } };
}
