import * as THREE from "three";
import { Kit, thread, bar, gear, helix, spiral, lathe, cyl, box, tube, rbox, extrude, sm, lerp, clamp, TAU } from "./mechanisms.js";
import { stepIdx, PEN2_T, PEN2_STEPS, mechanicalPencilState, makeMechanicalPencilHud, PZO_T, PZO_STEPS, piezoLighterState, makePiezoLighterHud, KSW_T, KSW_STEPS, mechKeySwitchState, makeMechKeySwitchHud, MOU_T, MOU_STEPS, mouseEncoderState, makeMouseEncoderHud, DRW_T, DRW_STEPS, drawerSlideState, makeDrawerSlideHud, SBT_T, SBT_STEPS, seatbeltRetractorState, makeSeatbeltRetractorHud, WDP_T, WDP_STEPS, waterDispenserState, makeWaterDispenserHud } from "./medviz.js";
function mkLabel13(parent, text, color, x, y, z, w = 0.26) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 96; const g = c.getContext("2d");
  g.fillStyle = "rgba(10,16,28,0.82)"; g.strokeStyle = color; g.lineWidth = 6; g.beginPath(); g.roundRect(4, 4, 248, 88, 22); g.fill(); g.stroke();
  g.fillStyle = color; let fs = 42; g.font = "bold 42px system-ui, sans-serif"; while (g.measureText(text).width > 226 && fs > 18) { fs -= 2; g.font = "bold " + fs + "px system-ui, sans-serif"; } g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 128, 50);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, depthTest: false })); s.scale.set(w, w * 0.375, 1); s.position.set(x, y, z); s.renderOrder = 31; s.raycast = () => {}; parent.add(s); return s;
}
const fadeLb13 = (arr, ph) => arr.forEach((l, i) => { if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18; else l.material.opacity = 0; });

// ── v77 auto-sized, viewport-fitted step labels (same behaviour as v75 mkLabel75 / fitLabels75) ──
const LABEL_CAM77 = { cam: null };
function mkLabel77(parent, text, color, x, y, z, w = 0.24) {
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
  s.onBeforeRender = (renderer, scene, cam) => { LABEL_CAM77.cam = cam; };
  parent.add(s); return s;
}
const _lv77 = new THREE.Vector3(), _lr77 = new THREE.Vector3(), _lu77 = new THREE.Vector3();
function fitLabels77(arr, ph) {
  const cam = LABEL_CAM77.cam;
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
  _lr77.set(e[0], e[1], e[2]).normalize(); _lu77.set(e[4], e[5], e[6]).normalize();
  const tanH = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2);
  arr.forEach((l, i) => {
    if (!l.userData.base) l.userData.base = l.position.clone();
    l.position.copy(l.userData.base);
    if (i !== ph) return;
    l.updateWorldMatrix(true, false);
    l.getWorldPosition(_lv77);
    const dist = cam.position.distanceTo(_lv77);
    const wpp = (2 * dist * tanH) / H;
    const aspect = l.userData.aspect || 2.6;
    if (!l.userData.baseScale) l.userData.baseScale = l.scale.clone();
    l.scale.copy(l.userData.baseScale);
    let sw = l.scale.x;
    if (mob) { const want = Math.min(230, (x1 - x0) * 0.62) * wpp; if (sw < want) { const k = want / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; } }
    const maxW = (x1 - x0 - 6) * wpp; if (sw > maxW) { const k = maxW / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; }
    const hw = sw / 2, hh = sw / aspect / 2;
    const p = _lv77.clone().project(cam);
    const sx = (p.x + 1) / 2 * W, sy = (1 - p.y) / 2 * H;
    let dx = 0, dy = 0;
    if (sx - hw / wpp < x0) dx = x0 - (sx - hw / wpp);
    if (sx + hw / wpp > x1) dx = x1 - (sx + hw / wpp);
    if (sy - hh / wpp < y0) dy = (sy - hh / wpp) - y0;
    if (sy + hh / wpp > y1) dy = (sy + hh / wpp) - y1;
    if (dx || dy) {
      const wp = l.parent;
      const a = _lr77.clone().multiplyScalar(dx * wpp).addScaledVector(_lu77, dy * wpp);
      if (wp) { wp.updateWorldMatrix(true, false); const q = wp.getWorldQuaternion(new THREE.Quaternion()).invert(); a.applyQuaternion(q); const sc = wp.getWorldScale(new THREE.Vector3()); a.divide(sc); }
      l.position.add(a);
    }
  });

}

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const S01 = (x) => sm(clamp(x, 0, 1));
function glowMat(c, o = 0.5) { return new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }); }
function glow(parent, geo, c, o) { const m = new THREE.Mesh(geo, glowMat(c, o)); m.renderOrder = 30; m.raycast = () => {}; parent.add(m); return m; }
function setEm(mat, color, k) { if (!mat || !mat.emissive || mat.userData.hl) return; mat.emissive.setRGB(color[0], color[1], color[2]); mat.emissiveIntensity = k; }
function own(K, id, mesh, parent) { mesh.userData.part = id; if (!K.parts[id]) K.group(id); (parent || K.group(id)).add(mesh); K.parts[id].meshes.push(mesh); return mesh; }
function label(parent, text, color, pos, w = 0.16) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 96; const g = c.getContext("2d");
  g.fillStyle = "rgba(10,16,28,0.8)"; g.strokeStyle = color; g.lineWidth = 6; g.beginPath(); g.roundRect(4, 4, 248, 88, 22); g.fill(); g.stroke();
  g.fillStyle = color; let fs = 46; g.font = "bold 46px system-ui, sans-serif"; while (g.measureText(text).width > 226 && fs > 20) { fs -= 2; g.font = "bold " + fs + "px system-ui, sans-serif"; } g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 128, 50);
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


function stripeTex(c1 = "#2a3a5a", c2 = "#3a4c70") { const c = document.createElement("canvas"); c.width = 64; c.height = 64; const g = c.getContext("2d"); g.fillStyle = c1; g.fillRect(0, 0, 64, 64); g.fillStyle = c2; for (let i = 0; i < 8; i++) g.fillRect(0, i * 8, 64, 4); g.strokeStyle = "rgba(255,255,255,0.15)"; for (let i = 0; i < 64; i += 6) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 64); g.stroke(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; }
const zig = (a, b, n, amp) => { const out = [a]; for (let i = 1; i < n; i++) { const u = i / n; out.push([lerp(a[0], b[0], u) + (Math.random() - 0.5) * amp, lerp(a[1], b[1], u) + (Math.random() - 0.5) * amp, lerp(a[2], b[2], u) + (Math.random() - 0.5) * amp]); } out.push(b); return out; };

// =============== Mechanical pencil ===============
export function buildMechanicalPencil() {
  const K = new Kit(); const R = new THREE.Group(); R.rotation.z = Math.PI / 2 - 0.12; R.scale.set(1.8, 1, 1.8); R.position.set(0.25, 0.12, 0); K.root.add(R);
  const br = K.group("barrel", R, true); K.add("barrel", lathe([[0.018, 0.06], [0.022, 0.08], [0.022, 0.44], [0.02, 0.45]], 48), "glass", br, 0xe0ecf8);
  const nsG = K.group("nose", R); const nM = K.mat("nose", "steel", "n"); nM.side = THREE.DoubleSide;
  own(K, "nose", new THREE.Mesh(cutLathe([[0.0025, -0.01], [0.004, -0.01], [0.006, 0.01], [0.016, 0.05], [0.018, 0.075], [0.014, 0.075]], 48), nM), nsG);
  const rt = K.group("retainer", R); const rM = K.mat("retainer", "black", "r"); rM.side = THREE.DoubleSide; own(K, "retainer", new THREE.Mesh(cutLathe([[0.0036, 0.022], [0.007, 0.022], [0.007, 0.034], [0.0036, 0.034], [0.0036, 0.022]], 32), rM), rt);
  const ld = K.group("lead", R); const lG = new THREE.Group(); ld.add(lG); K.add("lead", cyl(0.0034, 0.3, 16).translate(0, 0.15, 0), "black", lG, "g"); K.mat("lead", "black", "g").color.set(0x3a3c42);
  const rg = K.group("ring", R); const ringM = K.mat("ring", "brass", "r"); ringM.side = THREE.DoubleSide; own(K, "ring", new THREE.Mesh(cutLathe([[0.0075, 0.118], [0.011, 0.118], [0.011, 0.13], [0.0075, 0.13], [0.0075, 0.118]], 32), ringM), rg);
  const ck = K.group("chuck", R); const cG = new THREE.Group(); ck.add(cG); const jaws = [];
  for (let i = 0; i < 3; i++) { const j = new THREE.Group(); j.rotation.y = (i / 3) * TAU + 0.6; cG.add(j); K.add("chuck", new THREE.CylinderGeometry(0.0072, 0.0062, 0.05, 12, 1, false, 0.15, TAU / 3 - 0.3).translate(0, 0.145, 0), "brass", j); jaws.push(j); }
  K.add("chuck", cyl(0.0055, 0.2, 16, 0.0055, true), "steel", cG, "t").position.y = 0.27; K.mat("chuck", "steel", "t").side = THREE.DoubleSide;
  const sp = K.group("spring", R); const spr = K.add("spring", helix(0.0095, 1, 14, 0.0011), "steel", sp); spr.position.y = 0.175;
  const cp = K.group("cap", R); const capG = new THREE.Group(); cp.add(capG); K.add("cap", cyl(0.016, 0.04, 32), "blue", capG).position.y = 0.465; K.add("cap", cyl(0.012, 0.015, 24), "white", capG).position.y = 0.49;
  // ── v77 realistic details: knurled grip sleeve, threaded nose joint, lead guide pipe, retainer, collet, reservoir with spare leads, pocket clip, knock cap & eraser ferrule ──
  { const gM = K.mat("barrel", "knurl", "grip"); gM.side = THREE.DoubleSide;
    own(K, "barrel", new THREE.Mesh(cutLathe([[0.0222, 0.09], [0.0248, 0.094], [0.0248, 0.2], [0.0222, 0.204]], 48), gM), br);
    for (const y of [0.088, 0.202]) { const rM2 = K.mat("barrel", "steel", "gr"); rM2.side = THREE.DoubleSide; own(K, "barrel", new THREE.Mesh(cutLathe([[0.022, y], [0.0256, y], [0.0256, y + 0.004], [0.022, y + 0.004]], 40), rM2), br); } }
  // barrel end ring at the cap end + decorative centre band
  { const rM3 = K.mat("barrel", "steel", "er"); rM3.side = THREE.DoubleSide; own(K, "barrel", new THREE.Mesh(cutLathe([[0.0205, 0.436], [0.0232, 0.436], [0.0232, 0.45], [0.0205, 0.45]], 40), rM3), br); }
  // pocket clip: spring-steel strip with rolled ball tip, riveted clip band around the barrel
  K.add("barrel", box(0.0035, 0.105, 0.009), "steel", br, "clip").position.set(0, 0.372, 0.0265);
  K.add("barrel", new THREE.SphereGeometry(0.0036, 12, 8), "steel", br, "clip").position.set(0, 0.322, 0.0275);
  K.add("barrel", box(0.004, 0.012, 0.012), "steel", br, "clip").position.set(0, 0.424, 0.025);
  K.add("barrel", new THREE.TorusGeometry(0.0225, 0.0022, 6, 40).rotateX(Math.PI / 2), "steel", br, "clip").position.y = 0.428;
  // nose cone: threaded joint into the barrel, knurled grip ring at the cone base, fixed lead guide pipe at the tip
  { const tM = K.mat("nose", "brass", "th"); tM.side = THREE.DoubleSide; own(K, "nose", new THREE.Mesh(thread(0.0155, 0.012, 0.002, 0.0009), tM), nsG).position.y = 0.069; }
  { const kM = K.mat("nose", "knurl", "nk"); kM.side = THREE.DoubleSide; own(K, "nose", new THREE.Mesh(cutLathe([[0.0182, 0.056], [0.0194, 0.058], [0.0194, 0.066], [0.0182, 0.068]], 40), kM), nsG); }
  K.add("nose", lathe([[0.0016, -0.024], [0.0026, -0.023], [0.0028, -0.006], [0.0034, -0.004], [0.0034, 0.0], [0.0016, 0.0]], 20), "steel", nsG, "pipe");
  // rubber friction sleeve: retainer ring with tapered lead-wiping lip inside the cone
  { const rM4 = K.mat("retainer", "black", "lip"); rM4.side = THREE.DoubleSide; own(K, "retainer", new THREE.Mesh(cutLathe([[0.0034, 0.018], [0.0052, 0.022], [0.0036, 0.022]], 28), rM4), rt);
    own(K, "retainer", new THREE.Mesh(cutLathe([[0.007, 0.024], [0.0082, 0.024], [0.0082, 0.027], [0.007, 0.027]], 28), rM4), rt); }
  // tapered brass clutch ring with chamfered mouth
  { const cM = K.mat("ring", "brass", "tp"); cM.side = THREE.DoubleSide; own(K, "ring", new THREE.Mesh(cutLathe([[0.0078, 0.112], [0.0104, 0.118], [0.0078, 0.118]], 32), cM), rg);
    own(K, "ring", new THREE.Mesh(cutLathe([[0.0112, 0.121], [0.0118, 0.1225], [0.0118, 0.1255], [0.0112, 0.127]], 32), cM), rg); }
  // 3-jaw split collet: gripping serrations on each jaw tip + collet head collar
  for (const j of jaws) for (let k = 0; k < 3; k++) K.add("chuck", new THREE.CylinderGeometry(0.0064, 0.006, 0.0012, 12, 1, false, 0.2, TAU / 3 - 0.4).translate(0, 0.123 + k * 0.003, 0), "brass", j, "sr");
  K.add("chuck", cyl(0.0076, 0.006, 24, 0.0076, true), "brass", cG, "col").position.y = 0.171;
  // lead reservoir tube: crimped end cap + spare graphite leads stored inside
  K.add("chuck", cyl(0.0062, 0.004, 16), "steel", cG, "rc").position.y = 0.372;
  for (const [x, z] of [[0.0024, 0.0012], [-0.0022, 0.0016], [0.0002, -0.0026]]) { const sl = K.add("chuck", cyl(0.0011, 0.15, 8), "black", cG, "spare"); sl.position.set(x, 0.29, z); }
  K.mat("chuck", "black", "spare").color.set(0x2c2e34);
  // coil return spring: ground flat end coils seated on the collet collar and the barrel step
  for (const y of [0.176, 0.233]) K.add("spring", new THREE.TorusGeometry(0.0095, 0.0011, 6, 28).rotateX(Math.PI / 2), "steel", sp).position.y = y;
  // knock cap: removable cap with grip ribs, metal eraser ferrule and white eraser
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; K.add("cap", box(0.0012, 0.032, 0.0016), "blue", capG, "rib").position.set(Math.cos(a) * 0.0162, 0.465, Math.sin(a) * 0.0162); }
  K.add("cap", lathe([[0.0122, 0.483], [0.0136, 0.483], [0.0136, 0.492], [0.0122, 0.492]], 28), "steel", capG, "fer");
  K.add("cap", cyl(0.0122, 0.002, 24), "steel", capG, "fer").position.y = 0.4835;
  const st = { press: 0, push: 0, ret: 0 };
  K.flow({ parent: R, pts: [[0.03, 0.56, 0.02], [0.03, 0.5, 0.02]], c0: 0xff6a3a, n: 3, speed: 0.05, size: 0.012, active: () => st.press });
  K.flow({ parent: R, pts: [[0.012, 0.0, 0.02], [0.012, -0.04, 0.02]], c0: 0x3a8aff, n: 3, speed: 0.04, size: 0.01, active: () => st.push });
  K.flow({ parent: R, pts: [[0.02, 0.15, 0.02], [0.02, 0.2, 0.02]], c0: 0x3ac46a, n: 3, speed: 0.04, size: 0.01, active: () => st.ret });
  const hud = makeMechanicalPencilHud();
  const lb = [
    mkLabel77(K.root, "1 · THUMB CAP CLICK", "#fb923c", 0.0, 0.3, 0.06, 0.26),
    mkLabel77(K.root, "2 · BRASS COLLET CLAMP", "#38bdf8", 0.0, 0.3, 0.06, 0.28),
    mkLabel77(K.root, "3 · 3-JAW CHUCK OPENS", "#f59e0b", 0.0, 0.3, 0.06, 0.28),
    mkLabel77(K.root, "4 · RUBBER RETAINER HOLD", "#f59e0b", 0.0, 0.3, 0.06, 0.29),
    mkLabel77(K.root, "5 · SPRING RETRACTS CHUCK", "#3ae07a", 0.0, 0.3, 0.06, 0.29),
    mkLabel77(K.root, "6 · COLLET LOCKED (+0.7mm)", "#3ae07a", 0.0, 0.3, 0.06, 0.29),
  ];
  const CAMS = [
    [[-0.14, 0.16, 0.0], 0.72, [0.3, 0.35, 1.5]],
    [[0.08, 0.15, 0.0], 0.56, [0.35, 0.35, 1.5]],
    [[0.10, 0.15, 0.0], 0.54, [0.35, 0.35, 1.5]],
    [[0.20, 0.14, 0.0], 0.52, [0.4, 0.35, 1.5]],
    [[0.06, 0.15, 0.0], 0.62, [0.35, 0.35, 1.5]],
    [[0.08, 0.15, 0.0], 0.68, [0.35, 0.38, 1.5]],
  ];
  return { K, closeup: "chuck", closeDir: [0.3, 0.5, 1.6], steps: PEN2_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { barrel: [0, 0, -0.12], nose: [-0.06, 0, 0.05], retainer: [-0.03, 0, 0.1], lead: [0, -0.06, 0.06], ring: [0, 0, 0.1], chuck: [0.02, 0.05, 0.1], spring: [0, 0.08, 0.06], cap: [0.07, 0, 0.05] },
    animate(t) {
      const p = ((t % PEN2_T) + PEN2_T) % PEN2_T, ph = stepIdx(PEN2_STEPS, p);
      const S = mechanicalPencilState(p);
      const n = Math.floor(t / PEN2_T) % 4;
      st.press = ph === 0 ? 1 : 0;
      st.push = ph === 1 || ph === 2 ? 1 : 0;
      st.ret = ph === 4 ? 1 : 0;
      const d = S.stroke * 0.013;
      cG.position.y = -d; capG.position.y = -d; spr.scale.y = 0.06 - d;
      const open = S.jawsOpen;
      jaws.forEach((j) => {
        j.position.set(Math.sin(j.rotation.y + 0.5) * open * 0.0028, 0, Math.cos(j.rotation.y + 0.5) * open * 0.0028);
      });
      lG.position.y = -0.008 - (n * 0.006 + (S.leadMm / 0.7) * 0.006);
      setEm(ringM, [1, 0.75, 0.2], ph === 1 || ph === 5 ? 0.35 : 0);
      fadeLb13(lb, ph); fitLabels77(lb, ph); hud.draw(p);
    } };
}

// =============== Piezo gas lighter ===============
export function buildPiezoLighter() {
  const K = new Kit();
  const tk = K.group("tank", K.root, true); K.add("tank", rbox(0.1, 0.2, 0.035, 0.012), "glass", tk, 0xd8f0ff).position.y = 0.1;
  const fM = K.mat("tank", "clearPlastic", "f"); fM.color.set(0x8ad0ff); fM.opacity = 0.45; const fuel = own(K, "tank", new THREE.Mesh(box(0.088, 1, 0.025).translate(0, 0.5, 0), fM), tk); fuel.position.y = 0.008; fuel.scale.y = 0.12; fuel.renderOrder = 2;
  const vl = K.group("valve"); K.add("valve", cyl(0.007, 0.05, 20), "brass", vl).position.set(-0.025, 0.2, 0); const lever = new THREE.Group(); lever.position.set(-0.012, 0.228, 0); vl.add(lever);
  K.add("valve", box(0.04, 0.004, 0.01).translate(0.02, 0, 0), "red", lever); K.add("valve", tube([[-0.025, 0.175, 0], [-0.025, 0.06, 0], [-0.03, 0.02, 0]], 0.0018, 16), "white", vl, "w");
  const nz = K.group("nozzle"); const nG = new THREE.Group(); nz.add(nG); K.add("nozzle", cyl(0.0035, 0.025, 16, 0.0055), "brass", nG).position.set(-0.025, 0.238, 0);
  const vM = K.mat("nozzle", "steel", "v"); vM.side = THREE.DoubleSide; own(K, "nozzle", new THREE.Mesh(cutLathe([[0.006, 0.245], [0.009, 0.245], [0.009, 0.258], [0.006, 0.258], [0.006, 0.245]], 24), vM), nG).position.x = -0.025;
  const gd = K.group("guard"); const gM = K.mat("guard", "steel", "g"); gM.side = THREE.DoubleSide;
  own(K, "guard", new THREE.Mesh(cutLathe([[0.024, 0.22], [0.024, 0.3]], 40), gM), gd).position.x = -0.025;
  for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const a = Math.PI / 4 + 0.3 + i * 0.75; K.add("guard", cyl(0.003, 0.002, 10).rotateX(Math.PI / 2), "dark", gd).position.set(-0.025 + Math.cos(a) * 0.0245, 0.24 + j * 0.02, Math.sin(a) * 0.0245); gd.children[gd.children.length - 1].lookAt(-0.025 + Math.cos(a), 0.24 + j * 0.02, Math.sin(a)); }
  const bt = K.group("button"); const bG = new THREE.Group(); bt.add(bG); K.add("button", rbox(0.06, 0.02, 0.034, 0.006), "orange", bG, "b").position.set(0.022, 0.24, 0); K.mat("button", "orange", "b").color.set(0xf06a3a);
  const pz = K.group("piezo"); const pM = K.mat("piezo", "clearPlastic", "p"); pM.color.set(0xd8e0ec); pM.opacity = 0.45; pM.side = THREE.DoubleSide;
  own(K, "piezo", new THREE.Mesh(cutLathe([[0.011, 0.14], [0.011, 0.228]], 32), pM), pz).position.x = 0.03; pz.children[0].renderOrder = 2;
  const cry = K.add("piezo", box(0.012, 0.016, 0.012), "white", pz, "c"); cry.position.set(0.03, 0.155, 0); K.mat("piezo", "white", "c").color.set(0xf4f0e0);
  const ham = new THREE.Group(); pz.add(ham); K.add("piezo", cyl(0.008, 0.016, 20), "steel", ham).position.set(0.03, 0.19, 0); const hs = K.add("piezo", helix(0.007, 1, 6, 0.0009), "steel", pz); hs.position.set(0.03, 0.198, 0); hs.scale.y = 0.03;
  const el = K.group("electrode"); K.add("electrode", tube([[0.03, 0.15, 0.01], [0.04, 0.2, 0.012], [0.02, 0.26, 0.01], [-0.012, 0.262, 0.004]], 0.0014, 30), "copper", el); K.add("electrode", cyl(0.0012, 0.008, 6).rotateZ(Math.PI / 2), "steel", el).position.set(-0.014, 0.262, 0.004);
  const sparkG = new THREE.Group(); K.root.add(sparkG);
  const fl = flame(K.root, 0, 1, 0.258, -0.025, 0, 0, 2.4);
  // ── v77 realistic details: twin-chamber tank, base fill valve, wick, metering valve & adjuster ring, hinged lever, piezo plunger/hammer/crystal, HV lead insulation, windguard hood ──
  // divided twin-chamber fuel tank: internal partition wall, moulded base, brass refill valve with screw
  K.add("tank", box(0.0025, 0.18, 0.028), "clearPlastic", tk, "div").position.set(0.006, 0.098, 0);
  K.add("tank", rbox(0.102, 0.01, 0.037, 0.004), "dark", tk, "base").position.y = 0.005;
  K.add("tank", cyl(0.0075, 0.005, 20), "brass", tk, "fv").position.set(-0.024, 0.0015, 0);
  K.add("tank", cyl(0.003, 0.003, 12), "steel", tk, "fvs").position.set(-0.024, -0.001, 0);
  K.add("tank", box(0.004, 0.0008, 0.001), "dark", tk).position.set(-0.024, -0.0026, 0);
  // top deck plate carrying valve and piezo, with tank seam line
  K.add("tank", rbox(0.1, 0.008, 0.036, 0.004), "steel", tk, "deck").position.y = 0.203;
  K.add("tank", box(0.1005, 0.0012, 0.0355), "dark", tk).position.y = 0.03;
  // porous wick: braided fibre sleeve at the wick bottom + wick holder
  K.add("valve", cyl(0.0032, 0.012, 12), "white", vl, "wk").position.set(-0.03, 0.024, 0);
  K.add("valve", cyl(0.004, 0.004, 14), "brass", vl, "wh").position.set(-0.028, 0.034, 0);
  // brass metering valve body with hex nut and flame-height adjuster ring (knurled)
  K.add("valve", cyl(0.0095, 0.012, 6), "brass", vl, "hex").position.set(-0.025, 0.209, 0);
  { const aM = K.mat("nozzle", "knurl", "adj"); K.add("nozzle", cyl(0.0115, 0.006, 32), "knurl", nG, "adj").position.set(-0.025, 0.2225, 0);
    K.add("nozzle", box(0.004, 0.002, 0.003), "red", nG, "mk").position.set(-0.025, 0.2225, 0.0115); }
  // hinged gas-lift lever: hinge pin and pivot bracket, lever tip pad
  K.add("valve", cyl(0.0018, 0.016, 10).rotateX(Math.PI / 2), "steel", vl, "pin").position.set(-0.012, 0.228, 0);
  for (const s of [-1, 1]) K.add("valve", box(0.006, 0.01, 0.002), "steel", vl, "brk").position.set(-0.012, 0.226, s * 0.007);
  K.add("valve", box(0.006, 0.003, 0.012), "red", lever, "tip").position.set(0.038, 0.001, 0);
  // piezo: outer housing tube with metal top cap, trigger plunger linked to the button, hammer striker face, crystal electrodes
  { const hM = K.mat("piezo", "dark", "hs"); hM.side = THREE.DoubleSide; own(K, "piezo", new THREE.Mesh(cutLathe([[0.0125, 0.14], [0.0125, 0.224]], 32), hM), pz).position.x = 0.03; }
  K.add("piezo", cyl(0.0132, 0.004, 28), "steel", pz, "tc").position.set(0.03, 0.226, 0);
  K.add("button", cyl(0.0055, 0.022, 16), "steel", bG, "pl").position.set(0.03, 0.222, 0);
  K.add("button", rbox(0.058, 0.006, 0.032, 0.003), "orange", bG, "b").position.set(0.022, 0.232, 0);
  for (let i = 0; i < 5; i++) K.add("button", box(0.05, 0.0012, 0.002), "dark", bG, "rb").position.set(0.022, 0.2505, -0.012 + i * 0.006);
  K.add("piezo", cyl(0.0085, 0.003, 20), "steel", ham, "face").position.set(0.03, 0.1835, 0);
  K.add("piezo", cyl(0.0075, 0.002, 16), "copper", pz, "el1").position.set(0.03, 0.164, 0);
  K.add("piezo", cyl(0.0075, 0.002, 16), "copper", pz, "el2").position.set(0.03, 0.146, 0);
  K.add("piezo", box(0.016, 0.003, 0.016), "steel", pz, "anvil").position.set(0.03, 0.144, 0);
  // insulated high-voltage lead: black insulation sleeve over the copper conductor near the crystal
  K.add("electrode", tube([[0.03, 0.15, 0.01], [0.04, 0.2, 0.012], [0.03, 0.23, 0.011]], 0.0024, 24), "black", el, "ins");
  K.add("electrode", cyl(0.0022, 0.006, 10).rotateZ(Math.PI / 2), "black", el, "ins").position.set(-0.01, 0.262, 0.004);
  // stamped steel windguard hood: rolled top rim, base flange, spark electrode tip bent toward the nozzle
  K.add("guard", new THREE.TorusGeometry(0.024, 0.0016, 6, 40).rotateX(Math.PI / 2), "steel", gd, "rim").position.set(-0.025, 0.3, 0);
  K.add("guard", lathe([[0.024, 0.218], [0.029, 0.218], [0.029, 0.222], [0.024, 0.222]], 40), "steel", gd, "fl");
  K.add("electrode", cyl(0.001, 0.006, 6).rotateZ(Math.PI / 2 - 0.5), "steel", el, "tip").position.set(-0.019, 0.26, 0.003);
  const st = { press: 0, spark: 0, mix: 0 };
  K.flow({ pts: [[-0.03, 0.03, 0.01], [-0.025, 0.12, 0.012], [-0.025, 0.2, 0.012], [-0.025, 0.25, 0.012]], c0: 0x8ad0ff, c1: 0xd0e8ff, n: 7, speed: 0.08, size: 0.009, active: () => st.press * 0.5 + st.spark + st.mix });
  for (const s of [-1, 1]) K.flow({ pts: [[-0.025 + s * 0.04, 0.24, 0.02], [-0.025 + s * 0.01, 0.25, 0.01], [-0.025, 0.27, 0]], c0: 0x9fe8ff, n: 3, speed: 0.05, size: 0.009, active: () => st.mix });
  K.flow({ pts: [[0.022, 0.29, 0.02], [0.022, 0.255, 0.02]], c0: 0xff6a3a, n: 3, speed: 0.05, size: 0.014, active: () => st.press });
  const hud = makePiezoLighterHud();
  const lb = [
    mkLabel77(K.root, "1 · BUTANE VALVE OPENS", "#f59e0b", 0.0, 0.4, 0.06, 0.27),
    mkLabel77(K.root, "2 · COCK STRIKER SPRING", "#fb923c", 0.0, 0.4, 0.06, 0.28),
    mkLabel77(K.root, "3 · HAMMER HITS CRYSTAL", "#38bdf8", 0.0, 0.4, 0.06, 0.28),
    mkLabel77(K.root, "4 · 12 kV PIEZO SPARK", "#38bdf8", 0.0, 0.4, 0.06, 0.27),
    mkLabel77(K.root, "5 · AIR + BUTANE FLAME", "#ef4444", 0.0, 0.4, 0.06, 0.28),
    mkLabel77(K.root, "6 · VALVE SHUTS OFF", "#64748b", 0.0, 0.4, 0.06, 0.26),
  ];
  const CAMS = [
    [[0.0, 0.22, 0.0], 0.54, [0.4, 0.25, 1.5]],
    [[0.03, 0.20, 0.0], 0.48, [0.5, 0.25, 1.5]],
    [[0.03, 0.17, 0.0], 0.46, [0.55, 0.25, 1.5]],
    [[0.0, 0.26, 0.0], 0.48, [0.4, 0.3, 1.5]],
    [[-0.02, 0.28, 0.0], 0.54, [-0.35, 0.3, 1.5]],
    [[0.0, 0.20, 0.0], 0.60, [0.4, 0.28, 1.5]],
  ];
  return { K, closeup: "piezo", closeDir: [0.6, 0.4, 1.5], steps: PZO_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { tank: [0, -0.1, -0.1], button: [0.06, 0.1, 0.05], piezo: [0.1, 0, 0.1], valve: [-0.06, -0.02, 0.1], nozzle: [-0.06, 0.08, 0.1], guard: [-0.08, 0.14, 0], electrode: [0.02, 0.06, 0.14] },
    animate(t) {
      const p = ((t % PZO_T) + PZO_T) % PZO_T, ph = stepIdx(PZO_STEPS, p);
      const S = piezoLighterState(p);
      st.press = ph <= 1 ? 1 : 0;
      st.spark = ph === 3 ? 1 : 0;
      st.mix = ph === 4 ? 1 : 0;
      bG.position.y = -0.011 * S.press;
      lever.rotation.z = 0.26 * S.press;
      const snapped = ph >= 2 && ph < 5;
      ham.position.y = snapped ? -0.022 : -0.012 * S.press;
      hs.scale.y = snapped ? 0.03 : 0.03 - 0.011 * S.press;
      const spk = ph === 3 && S.kv > 2.5;
      if (spk && Math.random() < 0.55) {
        sparkG.clear();
        const m = new THREE.Mesh(tube(zig([-0.014, 0.262, 0.004], [-0.025, 0.253, 0], 5, 0.004), 0.0012, 10), glowMat(0xd8f0ff, 0.95));
        m.renderOrder = 31; sparkG.add(m);
      }
      sparkG.visible = spk;
      setEm(K.mat("piezo", "white", "c"), [0.55, 0.88, 1], ph === 2 || spk ? 0.85 : 0);
      setFlames(fl, t, S.flameK);
      fuel.scale.y = 0.12 - 0.006 * clamp(p / 30, 0, 1);
      fadeLb13(lb, ph); fitLabels77(lb, ph); hud.draw(p);
    } };
}

// =============== Mechanical keyboard switch ===============
export function buildMechKeySwitch() {
  const K = new Kit();
  const pc = K.group("pcb"); K.add("pcb", box(0.3, 0.012, 0.24), "green", pc, "b").position.y = 0.006; const pbM = K.mat("pcb", "green", "b"); pbM.color.set(0x1a6a3a); pbM.opacity = 0.95;
  const trace = glow(pc, box(0.12, 0.002, 0.006), 0xffd23a, 0); trace.position.set(-0.11, 0.013, 0.05); const led = glow(pc, new THREE.SphereGeometry(0.008, 12, 8), 0xff3a6a, 0); led.position.set(0.0, 0.025, 0.06);
  K.add("pcb", box(0.012, 0.008, 0.008), "white", pc).position.set(0, 0.016, 0.06); for (const x of [-0.05, 0.05]) K.add("pcb", cyl(0.004, 0.012, 10), "brass", pc).position.set(x, 0.018, -0.03);
  const lh = K.group("lowerHousing"); const lM = K.mat("lowerHousing", "clearPlastic", "l"); lM.color.set(0x9aa4b8); lM.opacity = 0.5;
  own(K, "lowerHousing", new THREE.Mesh(rbox(0.15, 0.045, 0.15, 0.008), lM), lh).position.y = 0.035; lh.children[0].renderOrder = 2;
  const uh = K.group("upperHousing", K.root, true); K.add("upperHousing", rbox(0.15, 0.045, 0.15, 0.01), "glass", uh, 0xe8eef8).position.y = 0.08;
  const sm2 = K.group("stem"); const sG = new THREE.Group(); sm2.add(sG); const stM = K.mat("stem", "red", "s"); stM.color.set(0x3a8aff);
  K.add("stem", box(0.04, 0.035, 0.012), "red", sG, "s").position.y = 0.125; K.add("stem", box(0.012, 0.035, 0.04), "red", sG, "s").position.y = 0.125;
  K.add("stem", rbox(0.06, 0.03, 0.06, 0.006), "red", sG, "s").position.y = 0.095; K.add("stem", cyl(0.008, 0.06, 16), "red", sG, "s").position.y = 0.06;
  const leg = K.add("stem", box(0.008, 0.045, 0.012), "red", sG, "s"); leg.position.set(-0.034, 0.065, 0.02);
  const bumpS = new THREE.Shape(); bumpS.moveTo(0, 0); bumpS.lineTo(0, 0.022); bumpS.lineTo(-0.006, 0.011); bumpS.lineTo(0, 0); K.add("stem", extrude(bumpS, 0.012).translate(-0.038, 0.05, 0.014), "red", sG, "s");
  const sp = K.group("spring"); const spr = K.add("spring", helix(0.014, 1, 8, 0.0012), "steel", sp); spr.position.y = 0.02;
  const ct = K.group("contacts"); K.add("contacts", box(0.003, 0.07, 0.014), "brass", ct, "f").position.set(-0.055, 0.045, 0.0); K.add("contacts", new THREE.SphereGeometry(0.003, 10, 8), "brass", ct, "f").position.set(-0.0525, 0.07, 0.0);
  K.mat("contacts", "brass", "f").color.set(0xe8c060);
  const mv = new THREE.Group(); mv.position.set(-0.046, 0.012, 0.012); ct.add(mv); K.add("contacts", box(0.0025, 0.065, 0.012).translate(0, 0.0325, 0), "copper", mv); K.add("contacts", new THREE.SphereGeometry(0.003, 10, 8), "brass", mv, "f").position.set(-0.002, 0.058, 0);
  const kc = K.group("keycap"); const kG = new THREE.Group(); kc.add(kG); const kM = K.mat("keycap", "clearPlastic", "k"); kM.color.set(0xe0e6f0); kM.opacity = 0.28; kM.side = THREE.DoubleSide;
  own(K, "keycap", new THREE.Mesh(rbox(0.18, 0.05, 0.18, 0.02), kM), kG).position.y = 0.17; kc.children[0].children[0].renderOrder = 2;
  // ── v77 realistic details: nylon lower housing with PCB pins & LED slot, smoky upper housing snap latches, cruciform POM stem rails, gold spring, contact leaves, solder terminals ──
  // lower housing: centre alignment pin + two locating posts through the PCB, LED light-pipe slot, corner snap windows
  K.add("lowerHousing", cyl(0.0042, 0.018, 16), "white", lh, "pin").position.set(0, -0.003, 0);
  for (const x of [-0.05, 0.05]) K.add("lowerHousing", cyl(0.003, 0.014, 12), "white", lh, "pin").position.set(x, -0.001, -0.03);
  K.add("lowerHousing", box(0.014, 0.03, 0.01), "dark", lh, "led").position.set(0, 0.03, 0.052);
  for (const s of [-1, 1]) K.add("lowerHousing", box(0.004, 0.012, 0.03), "dark", lh, "win").position.set(s * 0.0755, 0.036, 0);
  K.add("lowerHousing", box(0.152, 0.003, 0.152), "dark", lh, "seam").position.y = 0.0575;
  // PCB: solder pads, copper traces to the LED, LED legs
  for (const [x, z] of [[-0.055, 0.0], [-0.046, 0.012]]) K.add("pcb", cyl(0.006, 0.001, 16), "brass", pc, "pad").position.set(x, 0.0125, z);
  K.add("pcb", box(0.004, 0.0008, 0.09), "copper", pc, "tr").position.set(0.0, 0.0125, 0.015);
  for (const s of [-1, 1]) K.add("pcb", box(0.0012, 0.012, 0.0012), "steel", pc).position.set(s * 0.003, 0.018, 0.06);
  // upper housing: smoky tint, snap latches on both sides with hook lips, stem guide slot
  { const uM = K.mat("upperHousing", "glass", 0xe8eef8); uM.color.set(0x8a94a8); }
  for (const s of [-1, 1]) { K.add("upperHousing", box(0.006, 0.03, 0.026), "dark", uh, "lat").position.set(s * 0.077, 0.072, 0);
    K.add("upperHousing", box(0.01, 0.005, 0.026), "dark", uh, "lat").position.set(s * 0.078, 0.058, 0); }
  K.add("upperHousing", cyl(0.012, 0.004, 24, 0.012, true), "dark", uh, "slot").position.y = 0.103;
  // cruciform POM stem: side guide rails and the opposite click leg
  for (const s of [-1, 1]) K.add("stem", box(0.005, 0.04, 0.008), "red", sG, "s").position.set(0.0, 0.07, s * 0.033);
  K.add("stem", box(0.006, 0.04, 0.01), "red", sG, "s").position.set(0.034, 0.066, 0.02);
  K.add("stem", cyl(0.0045, 0.012, 12), "red", sG, "s").position.y = 0.03;
  // gold-plated compression spring
  K.mat("spring", "steel").color.set(0xe0b850);
  // contacts: stationary leaf mounting tab, movable leaf pivot, crosspoint gold bumps already present, bottom solder terminals
  K.add("contacts", box(0.004, 0.012, 0.016), "brass", ct, "f").position.set(-0.055, 0.014, 0.0);
  K.add("contacts", box(0.002, 0.026, 0.005), "brass", ct, "f").position.set(-0.055, -0.006, 0.0);
  K.add("contacts", box(0.002, 0.026, 0.005), "copper", ct, "tm").position.set(-0.046, -0.006, 0.012);
  K.add("contacts", box(0.006, 0.004, 0.014), "copper", mv).position.set(0, 0.002, 0);
  // keycap: cross-shaped stem socket underneath, dished top hint via rim
  K.add("keycap", box(0.05, 0.018, 0.016), "white", kG, "xs").position.y = 0.146;
  K.add("keycap", box(0.016, 0.018, 0.05), "white", kG, "xs").position.y = 0.146;
  const st = { press: 0, act: 0, ret: 0 };
  K.flow({ pts: [[0.03, 0.27, 0.06], [0.03, 0.21, 0.06]], c0: 0xff6a3a, n: 3, speed: 0.06, size: 0.016, active: () => st.press });
  K.flow({ pts: [[-0.055, 0.02, 0.0], [-0.08, 0.015, 0.05], [-0.04, 0.015, 0.06], [0, 0.02, 0.06]], c0: 0xffd23a, n: 6, speed: 0.08, size: 0.01, active: () => st.act });
  K.flow({ pts: [[0.07, 0.1, 0.06], [0.07, 0.16, 0.06]], c0: 0x3ac46a, n: 3, speed: 0.05, size: 0.014, active: () => st.ret });
  const hud = makeMechKeySwitchHud();
  const lb = [
    mkLabel77(K.root, "1 · KEYCAP + BLUE STEM", "#38bdf8", 0.0, 0.3, 0.06, 0.28),
    mkLabel77(K.root, "2 · 60 gf TACTILE BUMP", "#f59e0b", 0.0, 0.3, 0.06, 0.28),
    mkLabel77(K.root, "3 · CRISP CLICK SNAP", "#f59e0b", 0.0, 0.3, 0.06, 0.27),
    mkLabel77(K.root, "4 · 2.0 mm GOLD CONTACT", "#3ae07a", 0.0, 0.3, 0.06, 0.29),
    mkLabel77(K.root, "5 · 5 ms DEBOUNCE + LED", "#3ae07a", 0.0, 0.3, 0.06, 0.29),
    mkLabel77(K.root, "6 · COIL SPRING REBOUND", "#38bdf8", 0.0, 0.3, 0.06, 0.29),
  ];
  const CAMS = [
    [[0.0, 0.12, 0.0], 0.62, [0.55, 0.45, 1.4]],
    [[-0.03, 0.08, 0.02], 0.54, [-0.65, 0.35, 1.4]],
    [[-0.03, 0.07, 0.02], 0.54, [-0.65, 0.35, 1.4]],
    [[-0.05, 0.05, 0.02], 0.52, [-0.65, 0.32, 1.4]],
    [[0.0, 0.06, 0.04], 0.58, [0.5, 0.4, 1.4]],
    [[0.0, 0.10, 0.0], 0.64, [0.55, 0.45, 1.4]],
  ];
  return { K, closeup: "contacts", closeDir: [-0.6, 0.4, 1.5], steps: KSW_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { pcb: [0, -0.1, 0], lowerHousing: [0, -0.04, 0], upperHousing: [0, 0.14, 0], stem: [0, 0.1, 0.12], spring: [0.12, 0.04, 0.06], contacts: [-0.15, 0.02, 0.05], keycap: [0, 0.24, 0] },
    animate(t) {
      const p = ((t % KSW_T) + KSW_T) % KSW_T, ph = stepIdx(KSW_STEPS, p);
      const S = mechKeySwitchState(p);
      st.press = ph <= 2 ? 1 : 0;
      st.act = S.actuated;
      st.ret = ph === 5 ? 1 : 0;
      const frac = S.mm / 4.0;
      const y = -0.042 * frac;
      sG.position.y = y; kG.position.y = y; spr.scale.y = 0.06 + y;
      mv.rotation.z += ((S.actuated ? 0 : 0.18) - mv.rotation.z) * 0.35;
      trace.material.opacity = S.actuated ? 0.92 : 0;
      led.material.opacity = S.actuated ? 0.95 : 0.06;
      setEm(K.mat("contacts", "brass", "f"), [1, 0.85, 0.2], S.actuated ? 0.45 : 0);
      fadeLb13(lb, ph); fitLabels77(lb, ph); hud.draw(p);
    } };
}

// =============== Mouse scroll wheel & microswitch ===============
export function buildMouseEncoder() {
  const K = new Kit();
  const pc = K.group("pcb"); K.add("pcb", box(0.22, 0.006, 0.3), "green", pc, "b").position.y = 0.003; K.mat("pcb", "green", "b").color.set(0x1a6a3a);
  for (const x of [-0.06, 0.06]) K.add("pcb", box(0.004, 0.06, 0.004), "steel", pc).position.set(x * 0.4, 0.035, 0.06);
  const sh = K.group("shell", K.root, true); K.add("shell", new THREE.SphereGeometry(1, 48, 24, Math.PI / 4 + Math.PI / 2, 1.5 * Math.PI, 0, Math.PI / 2).scale(0.12, 0.095, 0.17), "glass", sh, 0xe0e8f4).position.y = 0.005;
  const ax = 0.0, ay = 0.07, az = 0.06;
  const sf = K.group("shaft"); const sfG = new THREE.Group(); sfG.position.set(ax, ay, az); sf.add(sfG); K.add("shaft", cyl(0.004, 0.07, 6).rotateZ(Math.PI / 2), "steel", sfG);
  const wh = K.group("wheel"); const wG = new THREE.Group(); wG.position.set(ax, ay, az); wh.add(wG); K.add("wheel", new THREE.TorusGeometry(0.026, 0.006, 12, 40).rotateY(Math.PI / 2), "black", wG);
  K.add("wheel", cyl(0.022, 0.012, 32).rotateZ(Math.PI / 2), "dark", wG); for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; K.add("wheel", box(0.014, 0.003, 0.003), "black", wG).position.set(0, Math.cos(a) * 0.032, Math.sin(a) * 0.032); }
  const en = K.group("encoder"); const eG = new THREE.Group(); eG.position.set(ax + 0.025, ay, az); en.add(eG); K.add("encoder", cyl(0.006, 0.003, 16).rotateZ(Math.PI / 2), "white", eG, "d");
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; const s = K.add("encoder", box(0.002, 0.012, 0.004), "white", eG, "d"); s.position.set(0, Math.cos(a) * 0.012, Math.sin(a) * 0.012); s.rotation.x = -a; }
  K.add("encoder", new THREE.TorusGeometry(0.019, 0.0015, 6, 40).rotateY(Math.PI / 2), "white", eG, "d"); K.mat("encoder", "white", "d").color.set(0x3a3e48);
  K.add("encoder", box(0.006, 0.01, 0.006), "white", en, "ir").position.set(ax + 0.017, ay + 0.012, az); K.add("encoder", box(0.006, 0.01, 0.006), "black", en).position.set(ax + 0.033, ay + 0.012, az); K.mat("encoder", "white", "ir").color.set(0xf0f0f4);
  K.add("encoder", box(0.03, ay - 0.01, 0.01), "black", en).position.set(ax + 0.025, (ay - 0.01) / 2 + 0.006, az + 0.02);
  const beam = glow(en, box(0.016, 0.002, 0.002), 0xff3a6a, 0); beam.position.set(ax + 0.025, ay + 0.012, az);
  const MX = -0.05, MY = 0.03, MZ = -0.02;
  const sb = K.group("switchBody"); const sbM = K.mat("switchBody", "clearPlastic", "b"); sbM.color.set(0x5a6070); sbM.opacity = 0.45; own(K, "switchBody", new THREE.Mesh(box(0.06, 0.03, 0.03), sbM), sb).position.set(MX, MY, MZ); sb.children[0].renderOrder = 2;
  K.add("switchBody", box(0.006, 0.006, 0.01), "brass", sb, "c").position.set(MX - 0.02, MY - 0.009, MZ); K.add("switchBody", box(0.006, 0.006, 0.01), "brass", sb, "c").position.set(MX + 0.02, MY - 0.009, MZ); K.mat("switchBody", "brass", "c").color.set(0xe8c060);
  K.add("switchBody", box(0.006, 0.006, 0.01), "brass", sb, "c").position.set(MX + 0.02, MY + 0.009, MZ);
  const pl = K.group("plunger"); const pG = new THREE.Group(); pl.add(pG); K.add("plunger", box(0.008, 0.012, 0.008), "red", pG).position.set(MX + 0.004, MY + 0.02, MZ);
  const lbtn = K.add("plunger", box(0.07, 0.004, 0.08), "white", pG, "btn"); lbtn.position.set(MX, MY + 0.03, MZ + 0.01); K.mat("plunger", "white", "btn").color.set(0xd8dde6);
  const lf = K.group("leaf"); const up = new THREE.Group(), dn = new THREE.Group(); lf.add(up); lf.add(dn);
  K.add("leaf", tube([[MX - 0.022, MY - 0.005, MZ], [MX, MY + 0.008, MZ], [MX + 0.018, MY + 0.007, MZ]], 0.0012, 20), "copper", up); K.add("leaf", tube([[MX - 0.022, MY - 0.005, MZ], [MX, MY - 0.002, MZ], [MX + 0.018, MY - 0.007, MZ]], 0.0012, 20), "copper", dn);
  // ── v77 realistic details: treaded scroll wheel with spoked hub & hex axle, encoder housing with tabs & pins, detent ratchet, optical interrupter, micro-switch ──
  // scroll wheel: rubber tyre sidewalls, spoked hub with centre boss
  for (const dx of [-0.0065, 0.0065]) K.add("wheel", new THREE.TorusGeometry(0.0235, 0.0018, 6, 36).rotateY(Math.PI / 2), "black", wG, "sw").position.x = dx;
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; const sp2 = K.add("wheel", box(0.006, 0.018, 0.003), "dark", wG, "spk"); sp2.position.set(0, Math.cos(a) * 0.012, Math.sin(a) * 0.012); sp2.rotation.x = -a; }
  K.add("wheel", cyl(0.007, 0.016, 16).rotateZ(Math.PI / 2), "dark", wG, "boss");
  // hex axle: retaining clips at both ends and bearing bushings in the supports
  for (const dx of [-0.036, 0.036]) K.add("shaft", cyl(0.0055, 0.0015, 12).rotateZ(Math.PI / 2), "steel", sfG, "clip").position.x = dx;
  for (const x of [-0.024, 0.024]) K.add("pcb", cyl(0.006, 0.004, 14).rotateZ(Math.PI / 2), "brass", pc, "bush").position.set(x * 2.2, 0.064, 0.06);
  for (const x of [-0.024, 0.024]) K.add("pcb", box(0.004, 0.058, 0.012), "dark", pc, "sup").position.set(x * 2.2, 0.034, 0.06);
  // encoder housing: plastic body with open front, mounting tabs screwed to supports, 3 solder pins
  K.add("encoder", box(0.012, 0.044, 0.044), "dark", en, "hb").position.set(ax + 0.04, ay, az);
  for (const s of [-1, 1]) K.add("encoder", box(0.012, 0.004, 0.044), "dark", en, "hb").position.set(ax + 0.034, ay + s * 0.02, az);
  for (const s of [-1, 1]) { K.add("encoder", box(0.003, 0.012, 0.008), "steel", en, "tab").position.set(ax + 0.04, ay - 0.026, az + s * 0.018);
    K.add("encoder", cyl(0.0022, 0.002, 10), "steel", en, "scr").position.set(ax + 0.04, ay - 0.032, az + s * 0.018); }
  for (let i = 0; i < 3; i++) K.add("encoder", box(0.0014, 0.018, 0.0014), "brass", en, "pin").position.set(ax + 0.036, 0.012, az - 0.012 + i * 0.012);
  // internal notched detent ratchet wheel on the axle + spring-loaded click leaf
  const rch = new THREE.Group(); rch.position.set(ax + 0.012, ay, az); eG.add(rch); rch.position.set(-0.013, 0, 0);
  K.add("encoder", cyl(0.011, 0.003, 24).rotateZ(Math.PI / 2), "white", rch, "rt");
  for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; const n = K.add("encoder", box(0.003, 0.003, 0.0022), "white", rch, "rt"); n.position.set(0, Math.cos(a) * 0.0115, Math.sin(a) * 0.0115); n.rotation.x = -a; }
  K.mat("encoder", "white", "rt").color.set(0xd8dde6);
  K.add("encoder", tube([[ax + 0.012, ay - 0.024, az - 0.012], [ax + 0.012, ay - 0.016, az - 0.004], [ax + 0.012, ay - 0.0135, az]], 0.0008, 12), "steel", en, "dl");
  // optical: IR LED emitter + dual phototransistor receiver housings straddling the slotted wheel
  K.add("encoder", box(0.008, 0.012, 0.008), "dark", en, "opt").position.set(ax + 0.017, ay + 0.012, az);
  K.add("encoder", box(0.008, 0.012, 0.008), "dark", en, "opt").position.set(ax + 0.033, ay + 0.012, az);
  K.add("encoder", box(0.003, 0.004, 0.004), "black", en, "pt").position.set(ax + 0.0295, ay + 0.012, az - 0.002);
  // micro-switch for middle click: body cover seam, three bottom terminals, hinge rivet, actuator button cap
  K.add("switchBody", box(0.061, 0.0012, 0.031), "dark", sb, "seam").position.set(MX, MY + 0.004, MZ);
  for (const [dx, dy] of [[-0.02, -0.009], [0.02, -0.009], [0.02, 0.009]]) K.add("switchBody", box(0.0014, 0.016, 0.004), "brass", sb, "tm").position.set(MX + dx, MY - 0.02, MZ + dy + 0.012);
  K.add("switchBody", cyl(0.002, 0.032, 10).rotateX(Math.PI / 2), "steel", sb, "riv").position.set(MX - 0.022, MY - 0.005, MZ);
  K.add("plunger", cyl(0.005, 0.003, 14), "red", pG, "cap").position.set(MX + 0.004, MY + 0.0265, MZ);
  K.add("plunger", box(0.07, 0.003, 0.08), "dark", pG, "rib").position.set(MX, MY + 0.0335, MZ + 0.01);
  const st = { scroll: 0, pulse: 0, click: 0, contact: 0 };
  K.flow({ pts: [[ax, ay + 0.05, az + 0.04], [ax, ay + 0.04, az - 0.02]], c0: 0x3a8aff, n: 3, speed: 0.06, size: 0.012, active: () => st.scroll });
  K.flow({ pts: [[ax + 0.033, ay + 0.012, az], [ax + 0.033, ay + 0.012, az - 0.07]], c0: 0xff3a6a, n: 5, speed: 0.08, size: 0.009, active: () => st.pulse });
  K.flow({ pts: [[MX, MY + 0.07, MZ], [MX, MY + 0.038, MZ]], c0: 0xff6a3a, n: 3, speed: 0.06, size: 0.012, active: () => st.click });
  K.flow({ pts: [[MX - 0.02, MY - 0.009, MZ], [MX + 0.02, MY - 0.009, MZ], [MX + 0.02, 0.01, MZ - 0.05]], c0: 0x3ac46a, n: 4, speed: 0.08, size: 0.009, active: () => st.contact });
  const lb = [
    mkLabel77(K.root, "SCROLL + HEX SHAFT", "#38bdf8", 0.0, 0.2, 0.05, 0.17),
    mkLabel77(K.root, "12-SLOT IR BEAM", "#ff3a6a", 0.0, 0.2, 0.05, 0.17),
    mkLabel77(K.root, "90° QUADRATURE A/B", "#ff3a6a", 0.0, 0.2, 0.05, 0.18),
    mkLabel77(K.root, "PLUNGER PUSHES LEAF", "#f59e0b", 0.0, 0.2, 0.05, 0.18),
    mkLabel77(K.root, "SNAP-ACTION CLICK!", "#3ae07a", 0.0, 0.2, 0.05, 0.18),
    mkLabel77(K.root, "SPRING REBOUND", "#38bdf8", 0.0, 0.2, 0.05, 0.17),
  ];
  const hud = makeMouseEncoderHud();
  const CAMS = [
    [[0.0, 0.07, 0.06], 0.36, [0.6, 0.6, 1.2]],
    [[0.025, 0.075, 0.06], 0.30, [1.1, 0.45, 0.7]],
    [[0.025, 0.06, 0.04], 0.34, [1.0, 0.55, 0.9]],
    [[-0.05, 0.04, -0.02], 0.30, [-0.7, 0.55, 1.1]],
    [[-0.05, 0.032, -0.02], 0.27, [-0.4, 0.45, 1.3]],
    [[-0.02, 0.05, 0.01], 0.38, [-0.6, 0.6, 1.2]],
  ];
  return { K, closeup: "switchBody", closeDir: [-0.4, 0.5, 1.5], steps: MOU_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { pcb: [0, -0.08, 0], shell: [0, 0.18, 0], shaft: [0.08, 0.06, 0.06], wheel: [0, 0.1, 0.08], encoder: [0.14, 0.04, 0.06], switchBody: [-0.12, 0.02, 0.02], plunger: [-0.12, 0.1, 0.02], leaf: [-0.12, 0.06, 0.1] },
    animate(t) { const p = t % MOU_T, S = mouseEncoderState(p), ph = S.ph;
      st.scroll = ph === 0 ? 1 : 0; st.pulse = ph === 1 || ph === 2 ? 1 : 0;
      st.click = ph === 3 ? 1 : 0; st.contact = S.snapped ? 1 : 0;
      wG.rotation.x = -S.wheelAngle; sfG.rotation.x = -S.wheelAngle; eG.rotation.x = -S.wheelAngle;
      beam.material.opacity = S.scrolling ? (S.chA ? 0.95 : 0.12) : 0.04;
      pG.position.y = -0.0045 * S.press;
      up.visible = !S.snapped; dn.visible = !!S.snapped;
      setEm(K.mat("encoder", "white", "ir"), [1.0, 0.25, 0.42], S.scrolling ? 0.75 : 0);
      setEm(K.mat("switchBody", "brass", "c"), [0.25, 0.95, 0.45], S.snapped ? 0.85 : 0);
      fadeLb13(lb, ph); fitLabels77(lb, ph); hud.draw(p);
    } };
}

// =============== Ball-bearing drawer slide ===============
export function buildDrawerSlide() {
  const K = new Kit(); const Y = 0.12, Lo = 0.45, Lm = 0.43, Li = 0.42;
  const chan = (id, g, L, H, key, z0, arg) => { K.add(id, box(L, H, 0.002), key, g, arg).position.set(0, Y, z0); for (const s of [-1, 1]) { K.add(id, box(L, 0.002, 0.012), key, g, arg).position.set(0, Y + s * H / 2, z0 + 0.006); K.add(id, box(L, 0.004, 0.002), key, g, arg).position.set(0, Y + s * (H / 2 - 0.002), z0 + 0.012); } };
  const or = K.group("outerRail"); chan("outerRail", or, Lo, 0.046, "steel", -0.012, "o"); K.mat("outerRail", "steel", "o").color.set(0xb8bec8);
  const mr = K.group("middleRail"); const mG = new THREE.Group(); mr.add(mG); chan("middleRail", mG, Lm, 0.034, "steel", -0.006, "m"); K.mat("middleRail", "steel", "m").color.set(0xd8dde4);
  const ir = K.group("innerRail"); const iG = new THREE.Group(); ir.add(iG); K.add("innerRail", box(Li, 0.024, 0.003), "steel", iG, "i").position.set(0, Y, 0.0); K.mat("innerRail", "steel", "i").color.set(0xe8ecf0);
  K.add("innerRail", cyl(0.004, 0.012, 12).rotateX(Math.PI / 2), "dark", iG).position.set(-Li / 2 + 0.01, Y - 0.006, 0.004);
  const dr = K.group("drawer", K.root, true); const dG = new THREE.Group(); dr.add(dG); K.add("drawer", box(Li, 0.08, 0.14), "glass", dG, 0xf0e6d8).position.set(0, Y, 0.075);
  const bl = K.group("balls"); const c1 = new THREE.Group(), c2 = new THREE.Group(); bl.add(c1); mG.add(c2); const balls = [];
  const cage = (g, L, h, z) => { for (const s of [-1, 1]) { K.add("balls", box(L, 0.006, 0.002), "white", g, "cage").position.set(0, Y + s * h, z - 0.003); for (let i = 0; i < 9; i++) { const b = K.add("balls", new THREE.SphereGeometry(0.0032, 12, 8), "wire", g); b.position.set(-L / 2 + 0.01 + i * (L - 0.02) / 8, Y + s * h, z); b.renderOrder = 0; balls.push(b); } } };
  cage(c1, 0.16, 0.019, -0.008); cage(c2, 0.14, 0.013, -0.002); K.mat("balls", "white", "cage").color.set(0x2a2e36);
  const dp = K.group("damper"); const dpM = K.mat("damper", "clearPlastic", "d"); dpM.color.set(0x9ab0d0); dpM.opacity = 0.5;
  own(K, "damper", new THREE.Mesh(cyl(0.007, 0.08, 20).rotateZ(Math.PI / 2), dpM), dp).position.set(-0.17, Y - 0.04, -0.008); dp.children[0].renderOrder = 2;
  const rod = new THREE.Group(); dp.add(rod); K.add("damper", cyl(0.0025, 0.08, 10).rotateZ(Math.PI / 2), "steel", rod).position.set(-0.1, Y - 0.04, -0.008); K.add("damper", cyl(0.0065, 0.006, 16).rotateZ(Math.PI / 2), "black", rod).position.set(-0.14, Y - 0.04, -0.008);
  const hk = K.group("hook"); const hG = new THREE.Group(); hk.add(hG); const hs = new THREE.Shape(); hs.moveTo(0, 0); hs.lineTo(0.03, 0); hs.lineTo(0.03, 0.022); hs.lineTo(0.022, 0.022); hs.lineTo(0.022, 0.008); hs.lineTo(0.008, 0.008); hs.lineTo(0.008, 0.022); hs.lineTo(0, 0.022); hs.lineTo(0, 0);
  K.add("hook", extrude(hs, 0.006).translate(-0.015, -0.03, -0.003), "orange", hG, "h"); K.mat("hook", "orange", "h").color.set(0xf06a3a); hG.position.set(-0.195, Y + 0.004, -0.004);
  K.add("hook", helix(0.004, 1, 8, 0.0007).rotateZ(Math.PI / 2), "steel", hk).position.set(-0.21, Y - 0.02, -0.006); hk.children[1].scale.x = 0.04;
  // ── v77 realistic details: C-channel outer member with slotted screw holes, raceways, inner member quick-disconnect latch & rubber bumper, ball cages with chrome balls ──
  // outer cabinet member: slotted mounting holes with screw heads, rear end stop tab, cabinet-side flange lips
  for (let i = 0; i < 4; i++) { const x = -0.17 + i * 0.11;
    K.add("outerRail", box(0.02, 0.007, 0.0012), "dark", or, "slot").position.set(x, Y, -0.0132);
    K.add("outerRail", cyl(0.0042, 0.002, 14).rotateX(Math.PI / 2), "steel", or, "scr").position.set(x - 0.004, Y, -0.0142);
    K.add("outerRail", box(0.005, 0.0008, 0.0008), "dark", or, "sl").position.set(x - 0.004, Y, -0.0153); }
  K.add("outerRail", box(0.003, 0.03, 0.014), "steel", or, "stop").position.set(-Lo / 2 + 0.002, Y, -0.005);
  for (const s of [-1, 1]) K.add("outerRail", box(Lo, 0.003, 0.004), "steel", or, "lip").position.set(0, Y + s * 0.0255, -0.011);
  // intermediate channel: formed end stops
  for (const s of [-1, 1]) K.add("middleRail", box(0.003, 0.02, 0.008), "steel", mG, "es").position.set(s * (Lm / 2 - 0.002), Y, -0.002);
  // inner drawer member: quick-disconnect lever latch with finger tab, rubber end-stop bumper, drawer fixing holes
  K.add("innerRail", box(0.06, 0.005, 0.0025), "black", iG, "qd").position.set(0.06, Y - 0.016, 0.003);
  K.add("innerRail", box(0.012, 0.008, 0.004), "black", iG, "qd").position.set(0.088, Y - 0.016, 0.004);
  K.add("innerRail", cyl(0.0018, 0.006, 10).rotateX(Math.PI / 2), "steel", iG, "qp").position.set(0.034, Y - 0.016, 0.003);
  K.add("innerRail", cyl(0.006, 0.008, 14).rotateZ(Math.PI / 2), "black", iG, "bmp").position.set(Li / 2 - 0.004, Y, 0.003);
  for (const x of [-0.12, 0.0, 0.12]) K.add("innerRail", cyl(0.003, 0.0015, 12).rotateX(Math.PI / 2), "dark", iG, "hole").position.set(x, Y + 0.006, 0.0022);
  // drawer: fixing screws into the inner member and a front edge
  for (const x of [-0.12, 0.0, 0.12]) K.add("drawer", cyl(0.0035, 0.002, 12).rotateX(Math.PI / 2), "steel", dG, "scr").position.set(x, Y + 0.006, 0.0065);
  // ball cages: connecting spine plates and polished chrome steel balls
  for (const [g, L, h, z] of [[c1, 0.16, 0.019, -0.008], [c2, 0.14, 0.013, -0.002]]) K.add("balls", box(L, 2 * h + 0.006, 0.0015), "white", g, "cage").position.set(0, Y, z - 0.0042);
  for (const b of balls) { b.material = K.mat("balls", "steel", "chr"); }
  // damper: end cap and mounting bracket
  K.add("damper", cyl(0.0075, 0.004, 18).rotateZ(Math.PI / 2), "dark", dp, "cap").position.set(-0.209, Y - 0.04, -0.008);
  K.add("damper", box(0.012, 0.018, 0.012), "dark", dp, "brk").position.set(-0.205, Y - 0.034, -0.008);
  // hook: pivot pin
  K.add("hook", cyl(0.002, 0.01, 10).rotateX(Math.PI / 2), "steel", hk, "pv").position.set(-0.195, Y + 0.004, -0.004);
  const st = { pull: 0, push: 0, soft: 0 };
  K.flow({ pts: [[0.25, Y + 0.09, 0.2], [0.42, Y + 0.09, 0.2]], c0: 0xff6a3a, n: 3, speed: 0.08, size: 0.016, active: () => st.pull });
  K.flow({ pts: [[0.42, Y + 0.09, 0.2], [0.25, Y + 0.09, 0.2]], c0: 0x3a8aff, n: 3, speed: 0.08, size: 0.016, active: () => st.push });
  K.flow({ pts: [[-0.08, Y - 0.06, 0.0], [-0.18, Y - 0.06, 0.0]], c0: 0x3ac46a, n: 3, speed: 0.035, size: 0.012, active: () => st.soft });
  const lb = [
    mkLabel77(K.root, "3 NESTED RAILS", "#38bdf8", 0.05, Y + 0.17, 0.04, 0.22),
    mkLabel77(K.root, "BALL CAGE ½ SPEED", "#3ae07a", 0.05, Y + 0.17, 0.04, 0.24),
    mkLabel77(K.root, "100% TELESCOPIC", "#f06a3a", 0.05, Y + 0.17, 0.04, 0.24),
    mkLabel77(K.root, "SMOOTH RACEWAYS", "#38bdf8", 0.05, Y + 0.17, 0.04, 0.23),
    mkLabel77(K.root, "PIN CATCHES HOOK", "#f59e0b", 0.05, Y + 0.17, 0.04, 0.23),
    mkLabel77(K.root, "OIL SOFT-CLOSE", "#3ae07a", 0.05, Y + 0.17, 0.04, 0.22),
  ];
  const hud = makeDrawerSlideHud();
  const CAMS = [
    [[0.0, Y, 0.02], 0.78, [0.2, 0.45, 1.5]],
    [[0.12, Y, 0.02], 0.85, [0.3, 0.4, 1.5]],
    [[0.22, Y, 0.03], 1.02, [0.25, 0.5, 1.6]],
    [[0.10, Y, 0.02], 0.84, [0.3, 0.45, 1.5]],
    [[-0.15, Y - 0.01, 0.0], 0.46, [-0.25, 0.35, 1.4]],
    [[-0.16, Y - 0.02, 0.0], 0.44, [-0.3, 0.35, 1.4]],
  ];
  return { K, closeup: "balls", closeDir: [0.3, 0.4, 1.6], steps: DRW_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { outerRail: [0, 0, -0.1], middleRail: [0, 0.06, -0.05], innerRail: [0, 0.12, 0], drawer: [0, 0.25, 0.1], balls: [0, 0.03, 0.08], damper: [0, -0.08, 0.04], hook: [-0.05, -0.05, 0.08] },
    animate(t) { const p = t % DRW_T, S = drawerSlideState(p), ph = S.ph, e = S.ext;
      st.pull = ph === 1 || ph === 2 ? 1 : 0; st.push = ph === 3 ? 1 : 0; st.soft = ph >= 4 ? 1 : 0;
      mG.position.x = e * 0.2; iG.position.x = e * 0.42; dG.position.x = e * 0.42; c1.position.x = e * 0.1; c2.position.x = e * 0.1;
      balls.forEach((b) => (b.rotation.z = -e * 40));
      const he = Math.min(e, 0.14); hG.position.x = -0.195 + he * 0.42; hG.rotation.z = e > 0.14 ? -0.5 : 0; hk.children[1].scale.x = 0.04 + he * 0.3;
      rod.position.x = he * 0.42 * 0.8;
      setEm(K.mat("hook", "orange", "h"), [1.0, 0.55, 0.15], ph === 4 ? 0.7 : 0);
      fadeLb13(lb, ph); fitLabels77(lb, ph); hud.draw(p);
    } };
}

// =============== Seatbelt inertia retractor ===============
export function buildSeatbeltRetractor() {
  const K = new Kit(); const CY = 0.13;
  const fr = K.group("frame", K.root, true); K.add("frame", box(0.2, 0.012, 0.16), "glass", fr, 0xd8dde6).position.y = 0.006;
  for (const z of [-0.06, 0.06]) K.add("frame", rbox(0.2, 0.2, 0.006, 0.02), "glass", fr, 0x8a96aa).position.set(0, 0.11, z);
  const spl = K.group("spool"); const sG = new THREE.Group(); sG.position.set(0, CY, 0); spl.add(sG); K.add("spool", cyl(0.012, 0.13, 20).rotateX(Math.PI / 2), "steel", sG);
  for (const z of [-0.05, 0.05]) K.add("spool", cyl(0.07, 0.004, 48).rotateX(Math.PI / 2), "dark", sG).position.z = z;
  const wb = K.group("webbing"); const tex = stripeTex(); const wM = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.8 }); const wound = own(K, "webbing", new THREE.Mesh(cyl(1, 0.09, 48).rotateX(Math.PI / 2), wM), wb); wound.position.set(0, CY, 0);
  const tex2 = stripeTex(); tex2.repeat.set(1, 6); const strap = own(K, "webbing", new THREE.Mesh(box(0.003, 0.17, 0.09).translate(0, 0.085, 0), new THREE.MeshPhysicalMaterial({ map: tex2, roughness: 0.8 })), wb);
  const cs = K.group("clockSpring"); const csG = new THREE.Group(); csG.position.set(0, CY, -0.075); cs.add(csG); const pts = []; for (let i = 0; i <= 200; i++) { const u = i / 200, a = u * 6 * TAU, r = 0.012 + u * 0.045; pts.push([Math.cos(a) * r, Math.sin(a) * r, 0]); }
  K.add("clockSpring", tube(pts, 0.0012, 400), "blued", csG); const chM = K.mat("clockSpring", "clearPlastic", "h"); chM.opacity = 0.3; chM.side = THREE.DoubleSide; own(K, "clockSpring", new THREE.Mesh(cyl(0.062, 0.012, 48, 0.062, true).rotateX(Math.PI / 2), chM), cs).position.set(0, CY, -0.075);
  const rt = K.group("ratchet"); const rG = new THREE.Group(); rG.position.set(0, CY, 0.068); rt.add(rG); K.add("ratchet", gear(18, 0.006, 0.006), "steel", rG, "r").position.z = -0.003; K.mat("ratchet", "steel", "r").color.set(0xa8b0bc);
  const pw = K.group("pawl"); const pwG = new THREE.Group(); pwG.position.set(0.075, CY - 0.05, 0.068); pw.add(pwG); const ps = new THREE.Shape(); ps.moveTo(0, -0.005); ps.lineTo(0, 0.005); ps.lineTo(-0.035, 0.012); ps.lineTo(-0.04, 0.004); ps.lineTo(0, -0.005);
  K.add("pawl", extrude(ps, 0.006).translate(0, 0, -0.003), "red", pwG, "pw"); K.add("pawl", cyl(0.003, 0.012, 10).rotateX(Math.PI / 2), "steel", pw).position.set(0.075, CY - 0.05, 0.068);
  const pd = K.group("pendulum"); const pdG = new THREE.Group(); pdG.position.set(0.08, 0.07, 0.068); pd.add(pdG); K.add("pendulum", cyl(0.0018, 0.04, 8).translate(0, -0.02, 0), "steel", pdG); K.add("pendulum", new THREE.SphereGeometry(0.011, 20, 14), "brass", pdG, "b").position.y = -0.042;
  K.add("pendulum", cyl(0.016, 0.01, 24, 0.022, true), "dark", pd).position.set(0.08, 0.02, 0.068);
  // ── v78 realistic ELR details: stamped U-frame with flanges, anchor bolt, bearings, flanged spool, spring cassette, toothed ratchet + pawl spring, vehicle pendulum cup & webbing-acceleration clutch ──
  {
    const steelF = "steel";
    // frame: folded top flanges & stiffening ribs on both side plates, rear tie bar, anchor tongue with bolt hole + bolt
    for (const z of [-0.06, 0.06]) {
      const s = Math.sign(z);
      K.add("frame", box(0.19, 0.006, 0.016), steelF, fr, "flg").position.set(0, 0.207, z + s * 0.006);
      K.add("frame", box(0.006, 0.19, 0.012), steelF, fr, "flg").position.set(-0.097, 0.11, z + s * 0.004);
      for (const x of [-0.06, 0.06]) K.add("frame", box(0.012, 0.15, 0.0025), steelF, fr, "rib").position.set(x, 0.11, z + s * 0.0042);
      // spindle bearing bushings pressed into each side plate
      K.add("frame", new THREE.TorusGeometry(0.016, 0.0035, 8, 24), "brass", fr, "brg").position.set(0, CY, z + s * 0.004);
      // side-plate mounting screws for the mechanism covers
      for (const [x, y] of [[-0.08, 0.19], [0.08, 0.19]]) K.add("frame", cyl(0.0035, 0.003, 10).rotateX(Math.PI / 2), "dark", fr, "scr").position.set(x, y, z + s * 0.0045);
    }
    K.add("frame", box(0.012, 0.018, 0.126), steelF, fr, "tie").position.set(-0.088, 0.19, 0);
    K.add("frame", box(0.05, 0.07, 0.006), steelF, fr, "anch").position.set(0, -0.028, -0.077);
    K.add("frame", new THREE.TorusGeometry(0.011, 0.0035, 8, 24), steelF, fr, "hole").position.set(0, -0.046, -0.074);
    K.add("frame", cyl(0.009, 0.008, 6).rotateX(Math.PI / 2), "dark", fr, "bolt").position.set(0, -0.046, -0.069);
    K.add("frame", cyl(0.014, 0.002, 20).rotateX(Math.PI / 2), steelF, fr, "wash").position.set(0, -0.046, -0.0735);
    // webbing guide slot bar across the top front
    K.add("frame", cyl(0.004, 0.12, 12).rotateX(Math.PI / 2), "black", fr).position.set(0.03, 0.2, 0);
    for (const z of [-0.056, 0.056]) K.add("frame", box(0.012, 0.014, 0.004), steelF, fr, "gb").position.set(0.03, 0.2, z);
    // spool: flanged drum with rivets, webbing slot bar, shaft collars
    for (const z of [-0.05, 0.05]) for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; K.add("spool", cyl(0.0028, 0.002, 8).rotateX(Math.PI / 2), "steel", sG, "riv").position.set(Math.cos(a) * 0.06, Math.sin(a) * 0.06, z + Math.sign(z) * 0.003); }
    K.add("spool", cyl(0.004, 0.096, 10).rotateX(Math.PI / 2), "steel", sG, "slot").position.set(0, -0.016, 0);
    for (const z of [-0.064, 0.064]) K.add("spool", cyl(0.015, 0.006, 16).rotateX(Math.PI / 2), "brass", sG, "col").position.z = z;
    // webbing: stitched edges and a folded sewn end loop
    for (const z of [-0.0435, 0.0435]) K.add("webbing", box(0.0036, 0.17, 0.003), "white", strap, "st").position.set(0, 0, z);
    // clockspring cassette: moulded cover with rim, centre arbor, outer spring anchor, cover screws
    const csBack = K.add("clockSpring", cyl(0.064, 0.003, 48).rotateX(Math.PI / 2), "black", cs, "cb"); csBack.position.set(0, CY, -0.0825);
    K.add("clockSpring", new THREE.TorusGeometry(0.062, 0.003, 8, 48), "black", cs, "rim").position.set(0, CY, -0.075);
    K.add("clockSpring", cyl(0.009, 0.014, 14).rotateX(Math.PI / 2), "steel", csG, "arb").position.z = 0;
    K.add("clockSpring", box(0.006, 0.012, 0.008), "steel", cs, "anc").position.set(0.058, CY, -0.075);
    for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5; K.add("clockSpring", cyl(0.003, 0.003, 10).rotateX(Math.PI / 2), "steel", cs, "scr").position.set(Math.cos(a) * 0.058, CY + Math.sin(a) * 0.058, -0.0855); }
    // ratchet: hub boss & retaining circlip on the toothed locking wheel
    K.add("ratchet", cyl(0.018, 0.008, 20).rotateX(Math.PI / 2), "steel", rG, "hub").position.z = 0.004;
    K.add("ratchet", new THREE.TorusGeometry(0.013, 0.0015, 6, 20), "dark", rG, "clip").position.z = 0.0085;
    // locking pawl: pivot boss on the frame, return torsion spring, engagement tip
    K.add("pawl", cyl(0.006, 0.006, 12).rotateX(Math.PI / 2), "dark", pw, "boss").position.set(0.075, CY - 0.05, 0.0625);
    K.add("pawl", helix(0.0065, 0.006, 3, 0.0009).rotateX(Math.PI / 2), "steel", pw, "spr").position.set(0.075, CY - 0.05, 0.074);
    K.add("pawl", box(0.004, 0.012, 0.0015), "steel", pw, "sprl").position.set(0.084, CY - 0.05, 0.077);
    // vehicle-deceleration sensor: weighted pendulum standing in a conical cup, sensor housing bracket, actuating lever to the pawl
    K.add("pendulum", cyl(0.024, 0.003, 24), "dark", pd, "cupb").position.set(0.08, 0.014, 0.068);
    K.add("pendulum", box(0.05, 0.004, 0.03), "steel", pd, "brk").position.set(0.078, 0.011, 0.066);
    K.add("pendulum", box(0.006, 0.06, 0.004), "steel", pd, "brk2").position.set(0.098, 0.04, 0.058);
    K.add("pendulum", cyl(0.0025, 0.006, 10).rotateX(Math.PI / 2), "steel", pd, "pv").position.set(0.08, 0.07, 0.068);
    K.add("pendulum", box(0.03, 0.003, 0.004), "red", pdG, "lev").position.set(-0.012, -0.002, 0.004);
    // webbing-acceleration sensor: centrifugal clutch disc on the spool with flyweight pawl & spring, internal-tooth locking ring
    const clG = new THREE.Group(); clG.position.set(0, CY, 0.079); rG.add(clG);
    K.add("ratchet", cyl(0.03, 0.003, 32).rotateX(Math.PI / 2), "white", clG, "cld").position.z = 0;
    const fp = K.add("ratchet", box(0.018, 0.005, 0.003), "brass", clG, "fly"); fp.position.set(0.012, 0.014, 0.003); fp.rotation.z = 0.5;
    K.add("ratchet", cyl(0.002, 0.005, 8).rotateX(Math.PI / 2), "steel", clG, "fpin").position.set(0.004, 0.02, 0.003);
    K.add("ratchet", helix(0.003, 0.004, 3, 0.0006).rotateX(Math.PI / 2), "steel", clG, "fspr").position.set(0.004, 0.02, 0.005);
    K.add("ratchet", new THREE.TorusGeometry(0.036, 0.0025, 8, 40), "dark", rt, "ring").position.set(0, CY, 0.08);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; const tt = K.add("ratchet", box(0.004, 0.003, 0.004), "dark", rt, "rt"); tt.position.set(Math.cos(a) * 0.0335, CY + Math.sin(a) * 0.0335, 0.08); tt.rotation.z = a; }
    K.add("ratchet", box(0.012, 0.03, 0.004), "dark", rt, "rb").position.set(0.0, CY - 0.048, 0.08);
  }
  const st = { pull: 0, ret: 0, brake: 0 };
  K.flow({ pts: [[0.03, 0.24, 0.06], [0.03, 0.32, 0.06]], c0: 0xff6a3a, n: 3, speed: 0.08, size: 0.016, active: () => st.pull });
  K.flow({ pts: [[0.03, 0.32, 0.06], [0.03, 0.24, 0.06]], c0: 0x3a8aff, n: 3, speed: 0.08, size: 0.016, active: () => st.ret });
  K.flow({ pts: [[0.21, 0.06, 0.1], [0.11, 0.06, 0.1]], c0: 0xff3a3a, n: 3, speed: 0.08, size: 0.02, active: () => st.brake });
  const lb = [
    mkLabel77(K.root, "SMOOTH WEBBING PULL", "#38bdf8", 0.0, 0.29, 0.02, 0.20),
    mkLabel77(K.root, "CLOCK SPRING COILS", "#38bdf8", 0.0, 0.29, -0.08, 0.20),
    mkLabel77(K.root, "AUTO SLACK REWIND", "#3ae07a", 0.0, 0.29, 0.02, 0.20),
    mkLabel77(K.root, "0.85g BRAKE JOLT!", "#ff3a3a", 0.0, 0.29, 0.09, 0.19),
    mkLabel77(K.root, "PAWL LOCKS RATCHET!", "#ff3a3a", 0.0, 0.29, 0.09, 0.21),
    mkLabel77(K.root, "SETTLES & UNLOCKS", "#3ae07a", 0.0, 0.29, 0.08, 0.20),
  ];
  const hud = makeSeatbeltRetractorHud();
  const CAMS = [
    [[0.02, 0.16, 0.0], 0.56, [0.6, 0.4, 1.4]],
    [[0.0, CY, -0.06], 0.46, [-0.9, 0.35, -1.2]],
    [[0.0, 0.16, 0.0], 0.56, [0.5, 0.45, 1.4]],
    [[0.06, 0.08, 0.07], 0.42, [0.7, 0.25, 1.3]],
    [[0.04, 0.11, 0.07], 0.40, [0.55, 0.3, 1.35]],
    [[0.02, 0.13, 0.02], 0.54, [0.6, 0.4, 1.45]],
  ];
  return { K, closeup: "ratchet", closeDir: [0.6, 0.3, 1.5], steps: SBT_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { frame: [0, -0.1, 0], spool: [0, 0.05, 0], webbing: [0, 0.12, 0.0], clockSpring: [0, 0, -0.16], ratchet: [0, 0, 0.12], pawl: [0.08, -0.04, 0.16], pendulum: [0.12, -0.08, 0.14] },
    animate(t) { const p = t % SBT_T, S = seatbeltRetractorState(p), ph = S.ph, pay = S.pay;
      st.pull = ph === 0 || ph === 1 ? 1 : 0; st.ret = ph === 2 || (ph === 5 && p > 32.5) ? 1 : 0; st.brake = ph === 3 || ph === 4 ? 1 : 0;
      const ang = pay * 14; sG.rotation.z = ang; rG.rotation.z = ang; csG.rotation.z = ang * 0.5; tex.offset.y = -ang * 0.3; tex2.offset.y = -pay * 2.5;
      const r = 0.055 - pay * 0.02; wound.scale.set(r, r, 1); strap.position.set(r, CY, 0);
      const tilt = S.tilt * 0.62; pdG.rotation.z = tilt; pwG.rotation.z = -tilt * 0.9;
      setEm(K.mat("pendulum", "brass", "b"), [1.0, 0.55, 0.1], ph === 3 ? 0.75 : 0);
      setEm(K.mat("pawl", "red", "pw"), [1.0, 0.2, 0.2], S.locked ? 0.85 : 0);
      fadeLb13(lb, ph); fitLabels77(lb, ph); hud.draw(p);
    } };
}

export function buildWaterDispenser() {
  const K = new Kit();
  const st = { intake: 0, hx: 0, feed: 0, pourHot: 0, pourWarm: 0, pourCold: 0 };

  // 1. Cutaway Cabinet & Front Control Panel + Drip Tray
  const cabG = K.group("cabinet");
  K.add("cabinet", rbox(0.40, 0.024, 0.30, 0.008), "dark", cabG).position.set(0, 0.012, 0);
  K.add("cabinet", rbox(0.40, 0.022, 0.30, 0.008), "white", cabG).position.set(0, 0.565, 0);
  K.add("cabinet", box(0.39, 0.54, 0.014), "white", cabG).position.set(0, 0.29, -0.143);
  K.add("cabinet", box(0.012, 0.54, 0.29), "white", cabG).position.set(-0.194, 0.29, 0);
  // Right cutaway framing pillars so interior is wide open from front-right
  K.add("cabinet", box(0.012, 0.54, 0.028), "steel", cabG).position.set(0.194, 0.29, -0.13);
  K.add("cabinet", box(0.012, 0.54, 0.024), "steel", cabG).position.set(0.194, 0.29, 0.132);
  // Translucent front acrylic window & top control bezel
  const frontGlass = K.add("cabinet", box(0.37, 0.28, 0.008), "clearPlastic", cabG);
  frontGlass.position.set(0, 0.40, 0.144); frontGlass.material.opacity = 0.16;
  K.add("cabinet", rbox(0.38, 0.052, 0.022, 0.006), "black", cabG).position.set(0, 0.532, 0.14);
  // 3-temp LED status dots on top bezel
  const ledH = K.add("cabinet", cyl(0.008, 0.008, 14).rotateX(Math.PI / 2), "red", cabG, "lh"); ledH.position.set(-0.075, 0.532, 0.151);
  const ledW = K.add("cabinet", cyl(0.008, 0.008, 14).rotateX(Math.PI / 2), "orange", cabG, "lw"); ledW.position.set(0, 0.532, 0.151);
  const ledC = K.add("cabinet", cyl(0.008, 0.008, 14).rotateX(Math.PI / 2), "blue", cabG, "lc"); ledC.position.set(0.075, 0.532, 0.151);
  // Lower drip tray + perforated steel grate
  K.add("cabinet", rbox(0.32, 0.022, 0.11, 0.005), "dark", cabG).position.set(0, 0.036, 0.095);
  for (let i = -5; i <= 5; i++) K.add("cabinet", box(0.012, 0.004, 0.088), "steel", cabG).position.set(i * 0.026, 0.049, 0.095);
  K.housing.push(frontGlass); K.housingIds.add("cabinet");

  // 2. Float Valve & Filtered Water Inlet (Upper-Left)
  const fvG = K.group("floatValve");
  K.add("floatValve", cyl(0.010, 0.08, 14).rotateZ(Math.PI / 2), "blue", fvG).position.set(-0.165, 0.495, -0.02);
  const solIn = K.add("floatValve", rbox(0.038, 0.036, 0.034, 0.005), "blue", fvG, "si"); solIn.position.set(-0.125, 0.495, -0.02);
  K.add("floatValve", cyl(0.011, 0.024, 14), "brass", fvG).position.set(-0.125, 0.470, -0.02);
  // Mini raw-water float chamber (translucent)
  const rawCh = K.add("floatValve", box(0.072, 0.078, 0.072), "glass", fvG); rawCh.position.set(-0.125, 0.422, -0.02);
  const rawWater = new THREE.Mesh(box(0.064, 0.056, 0.064), new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45, roughness: 0.1 }));
  rawWater.position.set(-0.125, 0.410, -0.02); fvG.add(rawWater);
  const flArmG = new THREE.Group(); flArmG.position.set(-0.148, 0.455, -0.02); fvG.add(flArmG);
  K.add("floatValve", box(0.044, 0.004, 0.004), "brass", flArmG).position.set(0.022, 0, 0);
  K.add("floatValve", new THREE.SphereGeometry(0.015, 16, 12), "white", flArmG).position.set(0.044, -0.006, 0);

  // 3. Stainless Hot Boiler Tank (Upper-Center, Cutaway)
  const htG = K.group("hotTank");
  const htPts = [[0.0, 0.34], [0.062, 0.34], [0.062, 0.505], [0.055, 0.505], [0.055, 0.348], [0.0, 0.348]];
  const htShell = cutMesh(K, "hotTank", htPts, "steel", htG); htShell.position.set(0.0, 0, -0.02); htShell.rotation.y = -Math.PI * 0.65;
  // Translucent hot water column inside boiler
  const hotWaterMat = new THREE.MeshPhysicalMaterial({ color: 0xff5a36, transparent: true, opacity: 0.48, roughness: 0.12, emissive: 0x7a1200, emissiveIntensity: 0.25 });
  const hotWater = new THREE.Mesh(cyl(0.051, 0.135, 24), hotWaterMat); hotWater.position.set(0.0, 0.418, -0.02); htG.add(hotWater);
  // U-shaped electric heating element submerged at bottom of hot tank
  const hPath = new THREE.CatmullRomCurve3([V(-0.022, 0.348, -0.02), V(-0.022, 0.435, -0.01), V(0, 0.452, -0.01), V(0.022, 0.435, -0.01), V(0.022, 0.348, -0.02)]);
  const heaterCoil = K.add("hotTank", new THREE.TubeGeometry(hPath, 28, 0.0055, 10, false), "copper", htG, "hc");
  // Top NTC/bimetallic thermostat cap
  K.add("hotTank", cyl(0.016, 0.012, 16), "red", htG).position.set(0, 0.511, -0.02);
  // Animated rising boil bubbles / steam puffs inside hot tank
  const bubbles = [];
  for (let i = 0; i < 10; i++) {
    const b = glow(htG, new THREE.SphereGeometry(0.0055 + (i % 3) * 0.0018, 10, 8), 0xffc88a, 0);
    b.userData.seed = i * 0.63; bubbles.push(b);
  }

  // 4. Counterflow Spiral Heat Exchanger (Upper-Right, tube-in-tube)
  const hxG = K.group("heatExchanger");
  const hxJacket = K.add("heatExchanger", cyl(0.036, 0.155, 22), "glass", hxG); hxJacket.position.set(0.125, 0.415, -0.01);
  const hxCoil = K.add("heatExchanger", helix(0.023, 0.132, 6.5, 0.0042), "copper", hxG, "hx");
  hxCoil.position.set(0.125, 0.348, -0.01);
  // Connecting pipes: hot tank top -> HX top, HX bottom -> warm tank
  K.add("heatExchanger", tube([[0.056, 0.48, -0.02], [0.095, 0.48, -0.01], [0.125, 0.48, -0.01]], 0.0055), "red", hxG);
  K.add("heatExchanger", tube([[0.125, 0.345, -0.01], [0.125, 0.31, -0.01], [-0.02, 0.30, -0.01], [-0.095, 0.295, -0.01]], 0.0055), "orange", hxG);

  // 5. Warm-Water Holding Tank (Middle-Left, ~42°C, boiled water only)
  const wtG = K.group("warmTank");
  const wtPts = [[0.0, 0.19], [0.054, 0.19], [0.054, 0.315], [0.048, 0.315], [0.048, 0.197], [0.0, 0.197]];
  const wtShell = cutMesh(K, "warmTank", wtPts, "steel", wtG); wtShell.position.set(-0.105, 0, -0.015); wtShell.rotation.y = -Math.PI * 0.55;
  const warmWaterMat = new THREE.MeshPhysicalMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.50, roughness: 0.12, emissive: 0x6b3a00, emissiveIntensity: 0.15 });
  const warmWater = new THREE.Mesh(cyl(0.045, 0.095, 22), warmWaterMat); warmWater.position.set(-0.105, 0.246, -0.015); wtG.add(warmWater);
  // Feed pipe from warm tank over to cold tank
  K.add("warmTank", tube([[-0.052, 0.24, -0.015], [0.02, 0.24, -0.015], [0.068, 0.24, -0.015]], 0.005), "orange", wtG);

  // 6. Cold-Water Tank + Evaporator Cooling Coil (Middle-Right, ~8°C)
  const ctG = K.group("coldTank");
  const ctPts = [[0.0, 0.19], [0.056, 0.19], [0.056, 0.315], [0.050, 0.315], [0.050, 0.197], [0.0, 0.197]];
  const ctShell = cutMesh(K, "coldTank", ctPts, "steel", ctG); ctShell.position.set(0.115, 0, -0.015); ctShell.rotation.y = -Math.PI * 0.7;
  const coldWaterMat = new THREE.MeshPhysicalMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.52, roughness: 0.1, emissive: 0x064e63, emissiveIntensity: 0.2 });
  const coldWater = new THREE.Mesh(cyl(0.047, 0.098, 22), coldWaterMat); coldWater.position.set(0.115, 0.248, -0.015); ctG.add(coldWater);
  const evapCoil = K.add("coldTank", helix(0.060, 0.108, 6, 0.0042), "blue", ctG, "ev");
  evapCoil.position.set(0.115, 0.198, -0.015);

  // 7. Mini Refrigeration Compressor & Condenser (Lower-Rear)
  const cmpG = K.group("compressor");
  K.add("compressor", cyl(0.046, 0.095, 22), "black", cmpG).position.set(0.095, 0.088, -0.068);
  K.add("compressor", new THREE.SphereGeometry(0.046, 20, 12, 0, TAU, 0, Math.PI / 2), "black", cmpG).position.set(0.095, 0.135, -0.068);
  const condFins = finBlock(K, "compressor", cmpG, { w: 0.135, h: 0.085, d: 0.028, n: 12, tubes: 3, key: "dark", tubeKey: "copper" });
  condFins.position.set(-0.065, 0.092, -0.098);
  const fanG = new THREE.Group(); fanG.position.set(-0.065, 0.092, -0.072); cmpG.add(fanG);
  K.add("compressor", cyl(0.011, 0.010, 12).rotateX(Math.PI / 2), "steel", fanG);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU, bl = K.add("compressor", box(0.011, 0.032, 0.003), "steel", fanG);
    bl.position.set(Math.cos(a) * 0.020, Math.sin(a) * 0.020, 0); bl.rotation.z = a + 0.35; bl.rotation.y = 0.25;
  }
  // Refrigerant tubes between compressor & cold evaporator
  K.add("compressor", tube([[0.115, 0.145, -0.06], [0.135, 0.175, -0.04], [0.155, 0.205, -0.015]], 0.004), "copper", cmpG);

  // 8. Three-Way Solenoid Spigots + Hot Child-Safety Lock + Glass Cup (Lower-Front)
  const spG = K.group("spigots");
  const tapXs = [-0.078, 0.0, 0.078], tapCols = ["red", "orange", "blue"];
  for (let i = 0; i < 3; i++) {
    const tx = tapXs[i];
    K.add("spigots", rbox(0.036, 0.028, 0.034, 0.005), tapCols[i], spG).position.set(tx, 0.176, 0.088);
    K.add("spigots", cyl(0.007, 0.026, 12), "steel", spG).position.set(tx, 0.152, 0.095);
    K.add("spigots", rbox(0.032, 0.018, 0.010, 0.003), tapCols[i], spG).position.set(tx, 0.194, 0.106);
  }
  // Bright brass/yellow child-safety lock slider on the red hot tap
  const lockTab = K.add("spigots", rbox(0.016, 0.014, 0.014, 0.003), "brass", spG, "lk");
  lockTab.position.set(-0.078, 0.208, 0.110);
  // Translucent glass cup on drip tray + rising water fill inside cup
  const cup = K.add("spigots", cyl(0.024, 0.066, 20, true), "glass", spG); cup.position.set(0, 0.084, 0.095);
  const cupFillMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55, roughness: 0.1 });
  const cupFill = new THREE.Mesh(cyl(0.021, 0.052, 18), cupFillMat); cupFill.position.set(0, 0.078, 0.095); spG.add(cupFill);

  // ── v78 realistic details: cabinet frame & feet, bottle receiver collar, drip-tray grate frame, insulated hot tank + vent + thermostat, copper evaporator, compressor mounts, condenser loop, silicone tubing manifold, spigot levers ──
  {
    // cabinet: corner frame posts, rubber feet, rear ventilation louvres, top bottle receiver / supply collar with piercing pin
    for (const [x, z] of [[-0.19, -0.138], [0.19, -0.138], [-0.19, 0.138], [0.19, 0.138]]) K.add("cabinet", box(0.014, 0.54, 0.014), "steel", cabG, "post").position.set(x, 0.29, z);
    for (const [x, z] of [[-0.16, -0.11], [0.16, -0.11], [-0.16, 0.11], [0.16, 0.11]]) K.add("cabinet", cyl(0.014, 0.008, 14), "black", cabG, "foot").position.set(x, -0.004, z);
    for (let i = 0; i < 6; i++) K.add("cabinet", box(0.16, 0.004, 0.003), "dark", cabG, "lv").position.set(0.06, 0.06 + i * 0.014, -0.1515);
    K.add("cabinet", cyl(0.075, 0.03, 36, 0.06), "white", cabG, "collar").position.set(-0.02, 0.59, -0.02);
    K.add("cabinet", new THREE.TorusGeometry(0.074, 0.005, 8, 40).rotateX(Math.PI / 2), "steel", cabG, "cring").position.set(-0.02, 0.604, -0.02);
    K.add("cabinet", cyl(0.012, 0.03, 16), "steel", cabG, "pin").position.set(-0.02, 0.585, -0.02);
    K.add("cabinet", cyl(0.004, 0.02, 10), "dark", cabG, "pintip").position.set(-0.02, 0.608, -0.02);
    // drip tray: stainless grate frame rails and tray lip
    for (const z of [0.048, 0.142]) K.add("cabinet", box(0.30, 0.005, 0.006), "steel", cabG, "gr").position.set(0, 0.049, z);
    K.add("cabinet", box(0.324, 0.008, 0.004), "steel", cabG, "lip").position.set(0, 0.044, 0.151);
    // float valve: supply collar nut & chamber lid
    K.add("floatValve", cyl(0.014, 0.01, 6).rotateZ(Math.PI / 2), "brass", fvG, "nut").position.set(-0.19, 0.495, -0.02);
    K.add("floatValve", box(0.076, 0.005, 0.076), "white", fvG, "lid").position.set(-0.125, 0.463, -0.02);
    // hot tank: insulation jacket bands, top flange with bolts, steam vent pipe, bimetallic thermostat with terminals
    for (const y of [0.37, 0.485]) K.add("hotTank", new THREE.TorusGeometry(0.064, 0.003, 8, 36).rotateX(Math.PI / 2), "white", htG, "ins").position.set(0, y, -0.02);
    K.add("hotTank", cyl(0.07, 0.006, 36), "steel", htG, "tfl").position.set(0, 0.507, -0.02);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; K.add("hotTank", cyl(0.0035, 0.008, 6), "dark", htG, "tb").position.set(Math.cos(a) * 0.064, 0.511, -0.02 + Math.sin(a) * 0.064); }
    K.add("hotTank", tube([[0.03, 0.512, -0.02], [0.03, 0.545, -0.02], [0.03, 0.55, -0.06], [0.03, 0.50, -0.11]], 0.004), "steel", htG);
    K.add("hotTank", rbox(0.026, 0.014, 0.022, 0.003), "black", htG, "thm").position.set(-0.03, 0.515, -0.02);
    for (const x of [-0.038, -0.022]) K.add("hotTank", box(0.003, 0.008, 0.006), "brass", htG, "term").position.set(x, 0.525, -0.02);
    K.add("hotTank", cyl(0.02, 0.006, 24), "steel", htG, "hfl").position.set(0, 0.345, -0.02);
    // heat exchanger: end caps and compression fittings
    for (const y of [0.343, 0.494]) K.add("heatExchanger", cyl(0.039, 0.008, 24), "brass", hxG, "cap").position.set(0.125, y, -0.01);
    // warm tank: lid flange & clamp band
    K.add("warmTank", cyl(0.058, 0.006, 28), "steel", wtG, "lid").position.set(-0.105, 0.317, -0.015);
    K.add("warmTank", new THREE.TorusGeometry(0.056, 0.0025, 8, 32).rotateX(Math.PI / 2), "dark", wtG, "band").position.set(-0.105, 0.25, -0.015);
    // cold tank: copper evaporator coil (recolour) with copper suction/capillary connections, lid, insulation band
    K.mat("coldTank", "blue", "ev").color.set(0xd27a45);
    K.add("coldTank", tube([[0.115, 0.306, 0.045], [0.15, 0.32, 0.02], [0.16, 0.25, -0.05], [0.13, 0.15, -0.068]], 0.0035), "copper", ctG);
    K.add("coldTank", cyl(0.06, 0.006, 28), "steel", ctG, "lid").position.set(0.115, 0.317, -0.015);
    // compressor: rubber mounting feet, terminal cover, condenser copper loop & fan guard
    for (const [dx, dz] of [[-0.035, -0.03], [0.035, -0.03], [0, 0.038]]) { K.add("compressor", cyl(0.008, 0.012, 12), "black", cmpG, "mnt").position.set(0.095 + dx, 0.036, -0.068 + dz); K.add("compressor", cyl(0.004, 0.014, 8), "steel", cmpG, "mb").position.set(0.095 + dx, 0.04, -0.068 + dz); }
    K.add("compressor", rbox(0.03, 0.026, 0.012, 0.003), "black", cmpG, "tc").position.set(0.095, 0.09, -0.018);
    K.add("compressor", tube([[0.06, 0.12, -0.068], [0.03, 0.14, -0.09], [0.0, 0.13, -0.098]], 0.003), "copper", cmpG);
    K.add("compressor", new THREE.TorusGeometry(0.04, 0.0018, 6, 32), "steel", cmpG, "guard").position.set(-0.065, 0.092, -0.066);
    for (const a of [0, Math.PI / 3, (2 * Math.PI) / 3]) { const gd = K.add("compressor", box(0.08, 0.0018, 0.0018), "steel", cmpG, "guard"); gd.position.set(-0.065, 0.092, -0.066); gd.rotation.z = a; }
    K.add("compressor", box(0.15, 0.006, 0.04), "dark", cmpG, "cbase").position.set(-0.02, 0.03, -0.09);
    // spigots: lever handles with pivots, outlet nozzles, silicone tubing manifold from each tank
    for (let i = 0; i < 3; i++) {
      const tx = tapXs[i];
      K.add("spigots", cyl(0.003, 0.04, 10).rotateZ(Math.PI / 2), "steel", spG, "pv").position.set(tx, 0.194, 0.104);
      K.add("spigots", cyl(0.0085, 0.008, 14), "dark", spG, "noz").position.set(tx, 0.138, 0.095);
    }
    K.add("spigots", tube([[0.0, 0.35, 0.03], [-0.03, 0.27, 0.06], [-0.078, 0.21, 0.075], [-0.078, 0.19, 0.08]], 0.005), "clearPlastic", spG);
    K.add("spigots", tube([[-0.105, 0.20, 0.03], [-0.06, 0.20, 0.06], [0.0, 0.20, 0.07], [0.0, 0.19, 0.08]], 0.005), "clearPlastic", spG);
    K.add("spigots", tube([[0.115, 0.195, 0.03], [0.10, 0.19, 0.06], [0.078, 0.20, 0.07], [0.078, 0.19, 0.08]], 0.005), "clearPlastic", spG);
    for (const tx of tapXs) K.add("spigots", cyl(0.0075, 0.006, 12), "steel", spG, "clamp").position.set(tx, 0.191, 0.08);
  }
  // Animated Kit.flow streams!
  K.flow({ pts: [[-0.175, 0.495, -0.02], [-0.125, 0.485, -0.02], [-0.125, 0.43, -0.02], [-0.04, 0.42, -0.02]], c0: 0x38bdf8, c1: 0x60a5fa, n: 10, speed: 0.18, size: 0.012, active: () => st.intake });
  K.flow({ pts: [[0.03, 0.48, -0.02], [0.125, 0.475, -0.01], [0.125, 0.415, -0.01], [0.125, 0.345, -0.01], [0.02, 0.30, -0.01], [-0.095, 0.295, -0.01]], c0: 0xef4444, c1: 0xf59e0b, n: 16, speed: 0.22, size: 0.012, active: () => st.hx });
  K.flow({ pts: [[-0.085, 0.24, -0.015], [0.0, 0.24, -0.015], [0.095, 0.24, -0.015]], c0: 0xf59e0b, c1: 0x38bdf8, n: 10, speed: 0.18, size: 0.011, active: () => st.feed });
  K.flow({ pts: [[-0.078, 0.145, 0.095], [-0.078, 0.11, 0.095], [-0.078, 0.07, 0.095]], c0: 0xef4444, c1: 0xfb923c, n: 8, speed: 0.28, size: 0.010, active: () => st.pourHot });
  K.flow({ pts: [[0.0, 0.145, 0.095], [0.0, 0.11, 0.095], [0.0, 0.07, 0.095]], c0: 0xf59e0b, c1: 0xfbbf24, n: 8, speed: 0.28, size: 0.010, active: () => st.pourWarm });
  K.flow({ pts: [[0.078, 0.145, 0.095], [0.078, 0.11, 0.095], [0.078, 0.07, 0.095]], c0: 0x38bdf8, c1: 0x22d3ee, n: 8, speed: 0.28, size: 0.010, active: () => st.pourCold });

  // Zero-linger 3D step labels
  const lb = [
    mkLabel77(K.root, "FLOAT VALVE REFILL", "#38bdf8", -0.02, 0.68, 0.0, 0.22),
    mkLabel77(K.root, "100°C BOIL STERILIZE", "#ef4444", 0.0, 0.68, 0.0, 0.23),
    mkLabel77(K.root, "HX COOLS 98→42°C", "#f59e0b", 0.0, 0.68, 0.0, 0.22),
    mkLabel77(K.root, "BOILED WARM & COLD", "#fbbf24", 0.0, 0.68, 0.0, 0.23),
    mkLabel77(K.root, "COMPRESSOR CHILL 8°C", "#22d3ee", 0.0, 0.68, 0.0, 0.23),
    mkLabel77(K.root, "3-TEMP + CHILD LOCK", "#3ae07a", 0.0, 0.68, 0.06, 0.23),
  ];

  const hud = makeWaterDispenserHud();
  const CAMS = [
    [[-0.08, 0.44, 0.0], 0.56, [-0.35, 0.25, 1.35]],
    [[0.0, 0.43, 0.0], 0.54, [0.2, 0.22, 1.35]],
    [[0.08, 0.41, 0.0], 0.56, [0.65, 0.25, 1.25]],
    [[0.0, 0.27, 0.0], 0.62, [0.15, 0.25, 1.4]],
    [[0.07, 0.19, -0.02], 0.62, [0.85, 0.22, 1.1]],
    [[0.0, 0.14, 0.08], 0.54, [0.15, 0.22, 1.4]],
  ];

  return {
    K, closeup: "heatExchanger", closeDir: [0.55, 0.30, 1.35], steps: WDP_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      cabinet: [0, 0, -0.18], floatValve: [-0.14, 0.10, 0], hotTank: [0, 0.12, 0],
      heatExchanger: [0.16, 0.08, 0.04], warmTank: [-0.14, -0.02, 0.04],
      coldTank: [0.15, -0.02, 0.04], compressor: [0.06, -0.12, -0.12], spigots: [0, -0.04, 0.16]
    },
    animate(t) {
      const p = t % WDP_T, S = waterDispenserState(p), ph = S.ph;
      st.intake = S.intakeFlow > 0.05 ? 1 : 0;
      st.hx = S.hxFlow > 0.05 ? 1 : 0;
      st.feed = S.warmFill > 0.05 ? 1 : 0;
      st.pourHot = S.pourMode === 1 ? 1 : 0;
      st.pourWarm = S.pourMode === 2 ? 1 : 0;
      st.pourCold = S.pourMode === 3 ? 1 : 0;

      // Float ball bobbing during refill
      flArmG.rotation.z = ph === 0 ? -0.32 + 0.34 * sm(S.u) : 0.02;
      rawWater.scale.y = ph === 0 ? 0.55 + 0.45 * sm(S.u) : 1.0;

      // Heater coil glow & boiling bubbles in hot tank
      setEm(K.mat("hotTank", "copper", "hc"), [1.0, 0.32, 0.06], S.boilGlow * 1.4);
      hotWaterMat.emissiveIntensity = 0.18 + S.boilGlow * 0.65;
      for (const b of bubbles) {
        const cyc = (t * 0.95 + b.userData.seed) % 1;
        b.position.set(Math.sin(b.userData.seed * 7) * 0.032, 0.36 + cyc * 0.125, -0.02 + Math.cos(b.userData.seed * 5) * 0.028);
        b.material.opacity = ph === 1 ? Math.sin(cyc * Math.PI) * 0.78 : ph === 2 ? Math.sin(cyc * Math.PI) * 0.25 : 0;
      }

      // Heat exchanger warm thermal glow
      setEm(K.mat("heatExchanger", "copper", "hx"), [1.0, 0.58, 0.12], S.hxFlow * 0.95);
      // Warm tank gentle pulse on Step 4
      warmWaterMat.emissiveIntensity = 0.15 + S.warmFill * 0.45;
      // Cold tank & evaporator icy cyan glow + compressor fan spin on Step 5
      setEm(K.mat("coldTank", "blue", "ev"), [0.15, 0.85, 1.0], S.chillOn * 1.05);
      coldWaterMat.emissiveIntensity = 0.18 + S.chillOn * 0.55;
      fanG.rotation.z -= ph === 4 ? 0.28 : 0.03;

      // Inlet solenoid glow & LED bezel indicators
      setEm(K.mat("floatValve", "blue", "si"), [0.22, 0.75, 1.0], S.intakeFlow * 0.9);
      setEm(K.mat("cabinet", "red", "lh"), [1.0, 0.2, 0.2], ph === 1 || S.pourMode === 1 ? 1.1 : 0.25);
      setEm(K.mat("cabinet", "orange", "lw"), [1.0, 0.65, 0.1], ph === 2 || ph === 3 || S.pourMode === 2 ? 1.0 : 0.25);
      setEm(K.mat("cabinet", "blue", "lc"), [0.15, 0.82, 1.0], ph === 4 || S.pourMode === 3 ? 1.1 : 0.25);

      // Step 6: cup slides under active tap, child-safety lock slides aside for hot water, cup fills!
      const cupX = S.pourMode === 1 ? -0.078 : S.pourMode === 3 ? 0.078 : 0.0;
      cup.position.x += (cupX - cup.position.x) * 0.18;
      cupFill.position.x = cup.position.x;
      lockTab.position.x = S.pourMode === 1 ? -0.062 : -0.078;
      setEm(K.mat("spigots", "brass", "lk"), [1.0, 0.85, 0.2], S.pourMode === 1 ? 1.0 : 0);
      if (S.pourMode > 0) {
        const sub = S.pourMode === 1 ? S.u / 0.36 : S.pourMode === 2 ? (S.u - 0.36) / 0.32 : (S.u - 0.68) / 0.32;
        const fill = clamp(sub, 0.08, 1);
        cupFill.scale.y = fill;
        cupFill.position.y = 0.053 + fill * 0.026;
        cupFillMat.color.setHex(S.pourMode === 1 ? 0xff5a36 : S.pourMode === 2 ? 0xf59e0b : 0x22d3ee);
      } else {
        cupFill.scale.y = 0.22; cupFill.position.y = 0.059; cupFillMat.color.setHex(0x38bdf8);
      }

      fadeLb13(lb, ph); fitLabels77(lb, ph);
      hud.draw(p);
    }
  };
}
