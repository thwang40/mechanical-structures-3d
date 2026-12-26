import * as THREE from "three";
import { Kit, thread, bar, gear, helix, spiral, lathe, cyl, box, tube, rbox, extrude, sm, lerp, clamp, TAU } from "./mechanisms.js";
import { stepIdx, RHD_T, RHD_STEPS, rangeHoodState, makeRangeHoodHud, BLD_T, BLD_STEPS, blenderState, makeBlenderHud, CGR_T, CGR_STEPS, coffeeGrinderState, makeCoffeeGrinderHud, WCK_T, WCK_STEPS, corkscrewState, makeCorkscrewHud, GWH_T, GWH_STEPS, waterHeaterState, makeWaterHeaterHud, PTR_T, PTR_STEPS, pTrapState, makePTrapHud } from "./medviz.js";
function mkLabel11(parent, text, color, x, y, z, w = 0.28) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 96; const g = c.getContext("2d");
  g.fillStyle = "rgba(10,16,28,0.82)"; g.strokeStyle = color; g.lineWidth = 6; g.beginPath(); g.roundRect(4, 4, 248, 88, 22); g.fill(); g.stroke();
  g.fillStyle = color; let fs = 42; g.font = "bold 42px system-ui, sans-serif"; while (g.measureText(text).width > 226 && fs > 18) { fs -= 2; g.font = "bold " + fs + "px system-ui, sans-serif"; } g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 128, 50);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, depthTest: false })); s.scale.set(w, w * 0.375, 1); s.position.set(x, y, z); s.renderOrder = 31; s.raycast = () => {}; parent.add(s); return s;
}
const fadeLb11 = (arr, ph) => arr.forEach((l, i) => { if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18; else l.material.opacity = 0; });

// ── v74 auto-sized, viewport-fitted step labels (same behaviour as v72 mkLabel72 / fitLabels72) ──
const LABEL_CAM74 = { cam: null };
function mkLabel74(parent, text, color, x, y, z, w = 0.24) {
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
  s.onBeforeRender = (renderer, scene, cam) => { LABEL_CAM74.cam = cam; };
  parent.add(s); return s;
}
const _lv74 = new THREE.Vector3(), _lr74 = new THREE.Vector3(), _lu74 = new THREE.Vector3();
function fitLabels74(arr, ph) {
  const cam = LABEL_CAM74.cam;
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
  _lr74.set(e[0], e[1], e[2]).normalize(); _lu74.set(e[4], e[5], e[6]).normalize();
  const tanH = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2);
  arr.forEach((l, i) => {
    if (!l.userData.base) l.userData.base = l.position.clone();
    l.position.copy(l.userData.base);
    if (i !== ph) return;
    l.updateWorldMatrix(true, false);
    l.getWorldPosition(_lv74);
    const dist = cam.position.distanceTo(_lv74);
    const wpp = (2 * dist * tanH) / H;
    const aspect = l.userData.aspect || 2.6;
    if (!l.userData.baseScale) l.userData.baseScale = l.scale.clone();
    l.scale.copy(l.userData.baseScale);
    let sw = l.scale.x;
    if (mob) { const want = Math.min(230, (x1 - x0) * 0.62) * wpp; if (sw < want) { const k = want / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; } }
    const maxW = (x1 - x0 - 6) * wpp; if (sw > maxW) { const k = maxW / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; }
    const hw = sw / 2, hh = sw / aspect / 2;
    const p = _lv74.clone().project(cam);
    const sx = (p.x + 1) / 2 * W, sy = (1 - p.y) / 2 * H;
    let dx = 0, dy = 0;
    if (sx - hw / wpp < x0) dx = x0 - (sx - hw / wpp);
    if (sx + hw / wpp > x1) dx = x1 - (sx + hw / wpp);
    if (sy - hh / wpp < y0) dy = (sy - hh / wpp) - y0;
    if (sy + hh / wpp > y1) dy = (sy + hh / wpp) - y1;
    if (dx || dy) {
      const wp = l.parent;
      const a = _lr74.clone().multiplyScalar(dx * wpp).addScaledVector(_lu74, dy * wpp);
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

// =============== Kitchen range hood (v74 realistic stainless canopy hood) ===============
export function buildRangeHood() {
  const K = new Kit(); const WX = -0.05, WY = 0.36;
  const screw74 = (id, parent, pos, axis = "y", r = 0.0035) => {
    const g = new THREE.Group(); g.position.set(...pos); parent.add(g);
    if (axis === "-y") g.rotation.x = Math.PI; else if (axis === "z") g.rotation.x = Math.PI / 2; else if (axis === "-z") g.rotation.x = -Math.PI / 2;
    K.add(id, lathe([[0, 0], [r * 0.9, 0], [r, r * 0.35], [r, r * 0.7], [r * 0.8, r], [0, r]], 16), "steel", g);
    K.add(id, box(r * 1.7, r * 0.3, r * 0.25), "dark", g).position.y = r * 0.8;
  };
  const pan = new THREE.Mesh(cyl(0.12, 0.04, 40, 0.1), new THREE.MeshPhysicalMaterial({ color: 0x2a2c30, metalness: 0.7, roughness: 0.4 })); pan.position.y = 0.02; K.root.add(pan);
  K.root.add(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.006, 8, 40).rotateX(Math.PI / 2), pan.material)).position.y = 0.04; // pan rim
  // ── hood: brushed stainless canopy with folded lower skirt, chimney cover with seam & mounting bracket, LED lights, control panel ──
  const hd = K.group("hood", K.root, true);
  K.add("hood", lathe([[0.37, 0.25], [0.37, 0.29], [0.125, 0.43]], 4).rotateY(Math.PI / 4), "glass", hd, 0xdde4ec);
  K.add("hood", box(0.17, 0.31, 0.17), "glass", hd, 0xdde4ec).position.y = 0.585;
  const ssM = K.mat("hood", "steel", "ss"); ssM.color.set(0xd2d8e0);
  K.add("hood", lathe([[0.372, 0.25], [0.372, 0.292], [0.35, 0.292]], 4).rotateY(Math.PI / 4), "steel", hd, "ss"); // folded lower skirt band
  for (const s of [-1, 1]) K.add("hood", box(0.004, 0.3, 0.004), "steel", hd, "ss").position.set(s * 0.0855, 0.585, 0.0855); // chimney corner seams
  K.add("hood", box(0.176, 0.012, 0.176), "steel", hd, "ss").position.y = 0.736; // chimney top trim
  K.add("hood", box(0.2, 0.006, 0.2), "steel", hd, "ss").position.y = 0.432; // canopy-to-chimney collar flange
  K.add("hood", box(0.19, 0.05, 0.01), "steel", hd, "ss").position.set(0, 0.72, -0.09); // wall mounting bracket
  for (const s of [-1, 1]) screw74("hood", hd, [s * 0.07, 0.72, -0.096], "-z", 0.004);
  // LED light housings under the canopy front corners
  for (const s of [-1, 1]) { K.add("hood", cyl(0.026, 0.006, 28), "steel", hd, "ss").position.set(s * 0.24, 0.262, 0.2);
    const led = K.add("hood", cyl(0.02, 0.002, 28), "white", hd, "led" + s); led.position.set(s * 0.24, 0.2585, 0.2); const lm = K.mat("hood", "white", "led" + s); lm.emissive.set(0xfff2cc); lm.emissiveIntensity = 0.6; }
  // control panel with push buttons on the front skirt
  K.add("hood", rbox(0.16, 0.026, 0.004, 0.004), "dark", hd).position.set(0, 0.271, 0.3715);
  for (let i = 0; i < 5; i++) K.add("hood", rbox(0.018, 0.014, 0.004, 0.003), "steel", hd, "btn").position.set(-0.056 + i * 0.028, 0.271, 0.3745);
  K.mat("hood", "steel", "btn").color.set(0x9aa2ac);
  // ── baffle grease filters: framed stainless baffle cassettes with pull latches ──
  const fl = K.group("filter"); for (let i = 0; i < 13; i++) { const s = K.add("filter", box(0.48, 0.018, 0.03), "steel", fl); s.position.set(0, 0.265, -0.21 + i * 0.035); s.rotation.x = (i % 2 ? 0.6 : -0.6); }
  K.add("filter", box(0.5, 0.012, 0.012), "dark", fl).position.set(0, 0.265, -0.235); K.add("filter", box(0.5, 0.012, 0.012), "dark", fl).position.set(0, 0.265, 0.235);
  for (const s of [-1, 1]) K.add("filter", box(0.012, 0.014, 0.482), "steel", fl, "frm").position.set(s * 0.246, 0.265, 0); K.mat("filter", "steel", "frm").color.set(0xc4ccd6); // cassette side frames
  K.add("filter", box(0.5, 0.004, 0.482), "steel", fl, "frm").position.set(0, 0.252, 0); // lower frame lip (thin)
  for (const s of [-1, 1]) { K.add("filter", box(0.03, 0.004, 0.012), "dark", fl).position.set(s * 0.18, 0.25, 0.215); K.add("filter", new THREE.TorusGeometry(0.008, 0.0018, 6, 16).rotateX(Math.PI / 2), "steel", fl).position.set(s * 0.18, 0.247, 0.222); } // slide latches with pull rings
  const dc = K.group("dripCup"); const cupM = K.mat("dripCup", "clearPlastic", "c"); cupM.opacity = 0.5; cupM.side = THREE.DoubleSide;
  own(K, "dripCup", new THREE.Mesh(cyl(0.03, 0.035, 32, 0.025, true), cupM), dc).position.set(0.17, 0.235, 0.2);
  K.add("dripCup", new THREE.TorusGeometry(0.03, 0.002, 6, 32).rotateX(Math.PI / 2), "steel", dc).position.set(0.17, 0.2525, 0.2); // cup rim lip
  for (const s of [-1, 1]) K.add("dripCup", box(0.004, 0.02, 0.008), "steel", dc).position.set(0.17 + s * 0.032, 0.25, 0.2); // snap clips
  const oM = K.mat("dripCup", "orange", "oil"); oM.color.set(0xc89020); const oil = K.add("dripCup", cyl(0.026, 0.012, 32, 0.024), "orange", dc, "oil"); oil.position.set(0.17, 0.224, 0.2);
  const drops = []; for (let i = 0; i < 3; i++) { const d = K.add("dripCup", new THREE.SphereGeometry(0.005, 10, 8), "orange", dc, "oil"); drops.push(d); }
  // ── blower: squirrel-cage impeller with curved blades, end rings, hub & back plate ──
  const bl = K.group("blower"); const wh = new THREE.Group(); wh.position.set(WX, WY, 0); bl.add(wh);
  for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU; const b = K.add("blower", box(0.004, 0.022, 0.12), "white", wh, "bl"); b.position.set(Math.cos(a) * 0.065, Math.sin(a) * 0.065, 0); b.rotation.z = a + 0.5; }
  K.mat("blower", "white", "bl").color.set(0x2f6fd0);
  for (const z of [-0.06, 0.06]) K.add("blower", new THREE.TorusGeometry(0.066, 0.004, 8, 48), "steel", wh).position.z = z;
  K.add("blower", new THREE.TorusGeometry(0.054, 0.0025, 6, 48), "steel", wh).position.z = 0.0; // centre blade support ring
  K.add("blower", cyl(0.06, 0.004, 40).rotateX(Math.PI / 2), "steel", wh).position.z = -0.06; K.add("blower", cyl(0.012, 0.03, 20).rotateX(Math.PI / 2), "steel", wh).position.z = -0.05;
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; const spk = K.add("blower", box(0.05, 0.006, 0.003), "steel", wh); spk.position.set(Math.cos(a) * 0.034, Math.sin(a) * 0.034, -0.057); spk.rotation.z = a; } // back-plate spokes
  K.add("blower", cyl(0.004, 0.006, 10).rotateX(Math.PI / 2), "dark", wh).position.set(0.012, 0, -0.046); // hub set screw
  // ── scroll: volute housing with side plates, inlet ring and bolted flanges ──
  const sc = K.group("scroll"); const ss = new THREE.Shape(); const N = 48;
  for (let i = 0; i <= N; i++) { const a = (i / N) * TAU, r = 0.085 + 0.035 * i / N + 0.006; const x = WX + Math.cos(a) * r, y = WY + Math.sin(a) * r; if (i) ss.lineTo(x, y); else ss.moveTo(x, y); }
  ss.lineTo(WX + 0.126, WY + 0.17); ss.lineTo(WX + 0.12, WY + 0.17); ss.lineTo(WX + 0.12, WY);
  for (let i = N; i >= 0; i--) { const a = (i / N) * TAU, r = 0.085 + 0.035 * i / N; ss.lineTo(WX + Math.cos(a) * r, WY + Math.sin(a) * r); }
  const scM = K.mat("scroll", "clearPlastic", "s"); scM.color.set(0xb8c8dc); scM.opacity = 0.5; scM.side = THREE.DoubleSide;
  own(K, "scroll", new THREE.Mesh(extrude(ss, 0.14).translate(0, 0, -0.07), scM), sc).renderOrder = 2;
  own(K, "scroll", new THREE.Mesh(box(0.006, 0.17, 0.14), scM), sc).position.set(WX + 0.088, WY + 0.085, 0);
  for (const z of [-0.071, 0.071]) { const rim = own(K, "scroll", new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.004, 8, 40), K.mat("scroll", "steel", "rim")), sc); rim.position.set(WX, WY, z); } // inlet rings (bellmouth)
  for (const z of [-0.074, 0.074]) for (let i = 0; i < 6; i++) { const a = 0.6 + i * 0.9; const rr = 0.088 + 0.035 * ((a % TAU) / TAU); screw74("scroll", sc, [WX + Math.cos(a) * rr, WY + Math.sin(a) * rr, z], z > 0 ? "z" : "-z", 0.003); } // side-plate screws
  K.add("scroll", box(0.05, 0.006, 0.15), "steel", sc).position.set(WX + 0.123, WY + 0.17, 0); // outlet flange to duct transition
  // ── motor: induction motor with finned shell, end bells, shaft and capacitor ──
  const mo = K.group("motor"); K.add("motor", cyl(0.045, 0.07, 32).rotateX(Math.PI / 2), "dark", mo).position.set(WX, WY, -0.12);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; const fin = K.add("motor", box(0.006, 0.0025, 0.06), "dark", mo); fin.position.set(WX + Math.cos(a) * 0.0465, WY + Math.sin(a) * 0.0465, -0.12); fin.rotation.z = a; } // cooling fins
  for (const z of [-0.153, -0.087]) K.add("motor", cyl(0.046, 0.006, 32).rotateX(Math.PI / 2), "steel", mo).position.set(WX, WY, z); // end bells
  K.add("motor", cyl(0.047, 0.012, 32).rotateX(Math.PI / 2), "copper", mo).position.set(WX, WY, -0.1); K.add("motor", cyl(0.005, 0.06, 12).rotateX(Math.PI / 2), "steel", mo).position.set(WX, WY, -0.07);
  K.add("motor", cyl(0.012, 0.03, 20).rotateX(Math.PI / 2), "dark", mo).position.set(WX + 0.03, WY + 0.052, -0.12); // run capacitor
  for (const s of [-1, 1]) K.add("motor", box(0.012, 0.03, 0.05), "steel", mo).position.set(WX + s * 0.05, WY - 0.03, -0.13); // motor mounting brackets
  // ── duct: round exhaust duct with crimped joints and clamps ──
  const du = K.group("duct"); cutMesh(K, "duct", [[0.062, 0.74], [0.062, 0.92]], "steel", du);
  for (let i = 0; i < 6; i++) K.add("duct", new THREE.TorusGeometry(0.063, 0.003, 6, 40, 1.5 * Math.PI).rotateX(Math.PI / 2).rotateY(Math.PI / 4 - Math.PI / 2), "steel", du).position.y = 0.76 + i * 0.03;
  for (const y of [0.745, 0.905]) K.add("duct", new THREE.TorusGeometry(0.066, 0.004, 6, 40, 1.5 * Math.PI).rotateX(Math.PI / 2).rotateY(Math.PI / 4 - Math.PI / 2), "steel", du).position.y = y; // duct clamps
  const dm = K.group("damper"); const flap = new THREE.Group(); flap.position.set(0, 0.75, -0.055); dm.add(flap);
  K.add("damper", cyl(0.055, 0.004, 40).translate(0, 0, 0.055), "dark", flap); K.add("damper", cyl(0.003, 0.13, 8).rotateZ(Math.PI / 2), "steel", dm).position.set(0, 0.75, -0.055);
  K.add("damper", box(0.012, 0.012, 0.006), "steel", flap).position.set(0.0, 0.0, 0.012); // flap counterweight tab
  for (const s of [-1, 1]) K.add("damper", cyl(0.006, 0.006, 12).rotateZ(Math.PI / 2), "dark", dm).position.set(s * 0.064, 0.75, -0.055); // hinge bushings
  const st = { rise: 0, suck: 0, trap: 0, out: 0 }; let spin = 0, sp = 0;
  for (const [x, z] of [[-0.06, -0.04], [0.05, 0.03], [0, 0.07], [-0.03, 0.05], [0.07, -0.05]]) K.flow({ pts: [[x * 0.6, 0.05, z * 0.6], [x, 0.16, z], [x * 1.4, 0.25, z * 1.4]], c0: 0xd0a070, c1: 0xb0b6c0, n: 4, speed: 0.08, size: 0.02, active: () => st.rise + st.suck + st.trap });
  K.flow({ pts: [[0.08, 0.28, 0], [0.02, 0.31, 0.02], [WX, WY, 0.03], [WX + 0.1, WY + 0.03, 0], [WX + 0.105, WY + 0.17, 0], [0, 0.66, 0], [0, 0.95, 0]], c0: 0xb0b6c0, c1: 0x8a96a8, n: 12, speed: 0.25, size: 0.02, active: () => st.suck + st.trap + st.out });
  const hud = makeRangeHoodHud();
  const lb = [
    mkLabel74(K.root, "1 · HOT PLUME RISE", "#fb923c", 0.0, 0.99, 0.0, 0.28),
    mkLabel74(K.root, "2 · BAFFLE GREASE TRAP", "#f59e0b", 0.0, 0.99, 0.0, 0.30),
    mkLabel74(K.root, "3 · 1400 RPM SUCTION", "#38bdf8", 0.0, 0.99, 0.0, 0.28),
    mkLabel74(K.root, "4 · VOLUTE SCROLL", "#a78bfa", 0.0, 0.99, 0.0, 0.26),
    mkLabel74(K.root, "5 · DAMPER OPEN", "#3ae07a", 0.0, 0.99, 0.0, 0.24),
    mkLabel74(K.root, "6 · BACKDRAFT SEAL", "#94a3b8", 0.0, 0.99, 0.0, 0.26),
  ];
  const CAMS = [
    [[0.0, 0.22, 0.0], 1.18, [0.9, 0.3, 1.5]],
    [[0.06, 0.25, 0.10], 0.96, [0.9, 0.2, 1.5]],
    [[-0.04, 0.38, 0.0], 0.96, [0.7, 0.25, 1.6]],
    [[0.0, 0.44, 0.0], 1.02, [0.8, 0.25, 1.6]],
    [[0.0, 0.72, 0.0], 0.94, [0.8, 0.3, 1.5]],
    [[0.0, 0.72, 0.0], 0.98, [0.9, 0.35, 1.5]],
  ];
  return { K, closeup: "blower", closeDir: [0.6, 0.2, 1.6], steps: RHD_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { hood: [0, 0.2, -0.25], filter: [0, -0.12, 0], dripCup: [0.15, -0.15, 0.15], blower: [0, 0, 0.3], scroll: [0, 0, 0.15], motor: [0, 0, -0.22], duct: [0, 0.22, 0], damper: [0, 0.12, 0.15] },
    animate(t) {
      const p = ((t % RHD_T) + RHD_T) % RHD_T, ph = stepIdx(RHD_STEPS, p);
      const S = rangeHoodState(p);
      st.rise = ph <= 2 ? 1 : ph < 5 ? 0.4 : 0;
      st.suck = ph >= 2 && ph <= 4 ? 1 : ph === 1 ? 0.5 : 0;
      st.trap = ph === 1 ? 1 : ph >= 2 && ph <= 4 ? 0.4 : 0;
      st.out = ph === 3 || ph === 4 ? 1 : 0;
      sp = S.rpm / 1400; spin += sp * 0.38; wh.rotation.z = spin;
      flap.rotation.x = -S.damper * 1.25;
      drops.forEach((d, i) => { const dp = ((t * 0.6 + i / 3) % 1); d.position.set(0.17, 0.262 - dp * 0.03, 0.2); d.visible = ph === 1 || ph === 2; });
      oil.scale.y = 0.8 + 0.85 * S.grease;
      fadeLb11(lb, ph); fitLabels74(lb, ph); hud.draw(p);
    } };
}

// =============== Blender (v74 realistic countertop blender) ===============
export function buildBlender() {
  const K = new Kit();
  const screw74 = (id, parent, pos, axis = "y", r = 0.003) => {
    const g = new THREE.Group(); g.position.set(...pos); parent.add(g);
    if (axis === "-y") g.rotation.x = Math.PI;
    K.add(id, lathe([[0, 0], [r * 0.9, 0], [r, r * 0.35], [r, r * 0.7], [r * 0.8, r], [0, r]], 16), "steel", g);
    K.add(id, box(r * 1.7, r * 0.3, r * 0.25), "dark", g).position.y = r * 0.8;
  };
  // ── base: weighted motor base with rubber feet, cooling vents, control dial and top collar ──
  const bs = K.group("base", K.root, true); K.add("base", rbox(0.26, 0.18, 0.26, 0.03), "glass", bs, 0x5a6070).position.y = 0.09;
  K.add("base", box(0.08, 0.025, 0.004), "black", bs).position.set(0, 0.07, 0.131);
  K.add("base", lathe([[0, 0.0], [0.125, 0.0], [0.13, 0.006], [0.13, 0.016], [0.0, 0.016]], 48), "dark", bs).position.y = 0.0; // bottom plate
  for (const [x, z] of [[-0.095, -0.095], [0.095, -0.095], [-0.095, 0.095], [0.095, 0.095]]) K.add("base", lathe([[0, 0], [0.014, 0], [0.015, 0.004], [0.011, 0.009], [0, 0.009]], 20), "black", bs).position.set(x, -0.008, z); // rubber feet
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) K.add("base", box(0.004, 0.05, 0.003), "dark", bs).position.set(s * 0.1315, 0.06, -0.06 + i * 0.022); // side cooling vents
  for (let i = 0; i < 7; i++) K.add("base", box(0.022, 0.003, 0.004), "dark", bs).position.set(-0.07 + i * 0.023, 0.012, 0.1315); // rear? front lower intake slots
  const dial = K.add("base", cyl(0.02, 0.012, 32).rotateX(Math.PI / 2), "steel", bs, "dial"); dial.position.set(0, 0.07, 0.136); K.mat("base", "steel", "dial").color.set(0xb0b6c0);
  for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU; const kr = K.add("base", box(0.002, 0.002, 0.011), "dark", bs); kr.position.set(Math.cos(a) * 0.0205, 0.07 + Math.sin(a) * 0.0205, 0.136); kr.rotation.z = a; } // dial knurl
  K.add("base", box(0.002, 0.012, 0.002), "red", bs).position.set(0, 0.08, 0.1425); // dial indicator
  K.add("base", lathe([[0.0, 0.18], [0.1, 0.18], [0.1, 0.19], [0.082, 0.196], [0.0, 0.196]], 48), "dark", bs).position.y = 0; // top collar / jar seat
  for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + (k / 4) * TAU; K.add("base", box(0.012, 0.012, 0.01), "dark", bs).position.set(Math.cos(a) * 0.086, 0.19, Math.sin(a) * 0.086); } // jar locking lugs
  // ── motor: universal motor — laminated stator with field coils, armature, commutator & brushes, shaft bearings ──
  const mo = K.group("motor"); K.add("motor", cyl(0.055, 0.09, 36), "dark", mo).position.y = 0.1; K.add("motor", cyl(0.057, 0.05, 36), "copper", mo).position.y = 0.1;
  K.add("motor", cyl(0.006, 0.12, 12), "steel", mo).position.y = 0.12;
  for (const s of [-1, 1]) { K.add("motor", rbox(0.022, 0.05, 0.03, 0.004), "copper", mo, "fld").position.set(s * 0.04, 0.1, 0); } // field windings
  K.mat("motor", "copper", "fld").color.set(0xc8703a);
  K.add("motor", cyl(0.03, 0.05, 24), "steel", mo, "arm").position.y = 0.1; K.mat("motor", "steel", "arm").color.set(0x7a808a); // armature lamination stack
  K.add("motor", cyl(0.014, 0.018, 24), "copper", mo, "com").position.y = 0.062; // commutator
  for (const s of [-1, 1]) K.add("motor", box(0.01, 0.012, 0.008), "dark", mo).position.set(s * 0.019, 0.062, 0); // carbon brushes
  for (const y of [0.056, 0.146]) { K.add("motor", new THREE.TorusGeometry(0.009, 0.003, 8, 24).rotateX(Math.PI / 2), "steel", mo).position.y = y; } // shaft bearings
  for (const y of [0.056, 0.145]) K.add("motor", cyl(0.058, 0.005, 36), "steel", mo, "bell").position.y = y; K.mat("motor", "steel", "bell").color.set(0x8a909a); // end bells
  // ── fan: centrifugal cooling fan with hub ──
  const fa = K.group("fan"); const fan = new THREE.Group(); fan.position.y = 0.035; fa.add(fan);
  for (let i = 0; i < 8; i++) { const b = K.add("fan", box(0.05, 0.016, 0.003), "white", fan, "f"); const a = (i / 8) * TAU; b.position.set(Math.cos(a) * 0.03, 0, Math.sin(a) * 0.03); b.rotation.y = -a; b.rotation.x = 0.4; }
  K.mat("fan", "white", "f").color.set(0x3a8aff);
  K.add("fan", cyl(0.012, 0.018, 20), "dark", fan).position.y = 0; // fan hub
  K.add("fan", cyl(0.056, 0.002, 36), "white", fan, "f").position.y = -0.009; // fan back disc
  // ── coupler: rubber/metal drive clutch halves with splines ──
  const cp = K.group("coupler"); const cG = new THREE.Group(); cG.position.y = 0.19; cp.add(cG);
  K.add("coupler", gear(8, 0.006, 0.016).rotateX(-Math.PI / 2), "black", cG, "m").position.y = -0.008; K.mat("coupler", "black", "m").color.set(0x3a3e48);
  K.add("coupler", cyl(0.024, 0.006, 32), "steel", cG).position.y = -0.018; // lower clutch metal base disc
  const cH = new THREE.Group(); cH.position.y = 0.205; cp.add(cH); K.add("coupler", gear(8, 0.006, 0.012).rotateX(-Math.PI / 2), "steel", cH);
  K.add("coupler", cyl(0.02, 0.005, 32), "dark", cH).position.y = 0.008; // upper clutch hub
  const sl = K.group("seal"); K.add("seal", new THREE.TorusGeometry(0.014, 0.004, 10, 32).rotateX(Math.PI / 2), "black", sl).position.y = 0.226; K.add("seal", cyl(0.022, 0.012, 32), "brass", sl).position.y = 0.217;
  K.add("seal", cyl(0.03, 0.004, 32), "black", sl).position.y = 0.2115; // jar-bottom gasket ring
  K.add("seal", lathe([[0.024, 0.222], [0.03, 0.222], [0.03, 0.236], [0.024, 0.236], [0.024, 0.222]], 32), "steel", sl, "brg"); // bearing housing sleeve
  // ── blades: 4-wing angled stainless blade assembly with hub nut ──
  const bd = K.group("blades"); const bG = new THREE.Group(); bG.position.y = 0.245; bd.add(bG); K.add("blades", cyl(0.005, 0.03, 12), "steel", bG).position.y = -0.01; K.add("blades", cyl(0.01, 0.008, 16), "steel", bG);
  [[0, 0.3], [Math.PI / 2, -0.3], [Math.PI, 0.5], [1.5 * Math.PI, -0.5]].forEach(([a, tl]) => { const g = new THREE.Group(); g.rotation.y = a; bG.add(g);
    const sh = new THREE.Shape(); sh.moveTo(0.008, -0.007); sh.lineTo(0.058, -0.009); sh.quadraticCurveTo(0.066, 0.0, 0.056, 0.008); sh.lineTo(0.008, 0.007); sh.closePath();
    const b = K.add("blades", extrude(sh, 0.002, 0.0004).rotateX(-Math.PI / 2), "wire", g); b.position.y = 0.0; b.rotation.z = tl; b.rotation.x = 0.25; b.renderOrder = 0;
    const edge = K.add("blades", box(0.046, 0.0008, 0.002), "steel", g); edge.position.set(0.034, 0.0012, 0.008); edge.rotation.z = tl; edge.rotation.x = 0.25; });
  K.add("blades", cyl(0.008, 0.006, 6), "steel", bG).position.y = 0.007; // blade retaining nut
  // ── jar: fluted glass pitcher with handle, spout and measurement ribs ──
  const jr = K.group("jar", K.root, true); K.add("jar", lathe([[0.075, 0.2], [0.08, 0.23], [0.115, 0.6], [0.12, 0.62]], 48), "glass", jr, 0xe8f2fc);
  K.add("jar", cyl(0.075, 0.015, 48), "glass", jr, 0xe8f2fc).position.y = 0.21;
  K.add("jar", lathe([[0.07, 0.2], [0.078, 0.2], [0.078, 0.232], [0.07, 0.232], [0.07, 0.2]], 48), "dark", jr).position.y = 0; // threaded jar base collar
  for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; const rib = K.add("jar", box(0.003, 0.03, 0.004), "dark", jr); rib.position.set(Math.cos(a) * 0.079, 0.216, Math.sin(a) * 0.079); rib.rotation.y = -a; } // base collar grip flutes
  for (let i = 0; i < 6; i++) K.add("jar", box(0.02, 0.0025, 0.002), "black", jr).position.set(0, 0.28 + i * 0.05, 0.09 + i * 0.0045);
  for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + Math.PI / 4; const fl = K.add("jar", box(0.004, 0.34, 0.006), "glass", jr, 0xe8f2fc); const rr = 0.1; fl.position.set(Math.cos(a) * rr, 0.41, Math.sin(a) * rr); fl.rotation.y = -a; fl.rotation.x = -0.09; } // vertical blending ribs
  { const h = K.add("jar", tube([[0.1, 0.56, -0.0], [0.16, 0.55, 0], [0.175, 0.47, 0], [0.165, 0.36, 0], [0.108, 0.31, 0]], 0.011, 32), "black", jr); h.rotation.y = 0; } // handle
  const spout = K.add("jar", lathe([[0.112, 0.6], [0.13, 0.612], [0.122, 0.62]], 24, 0), "glass", jr, 0xe8f2fc); spout.scale.x = 1.0; // rim
  K.add("jar", box(0.03, 0.012, 0.026), "glass", jr, 0xe8f2fc).position.set(-0.122, 0.616, 0); spout.rotation.z = 0; // pouring spout lip
  const lqM = K.mat("jar", "clearPlastic", "liq"); lqM.color.set(0xff8a5a); lqM.opacity = 0.42;
  const liq = own(K, "jar", new THREE.Mesh(cutLathe([[0, 0.43], [0.03, 0.44], [0.07, 0.47], [0.1, 0.49], [0.1, 0.22], [0, 0.22]], 48), lqM), jr); liq.renderOrder = 2;
  // ── lid: vented lid with gasket and filler cap ──
  const ld = K.group("lid"); K.add("lid", cyl(0.122, 0.02, 48), "black", ld).position.y = 0.63; K.add("lid", cyl(0.035, 0.03, 32), "glass", ld, 0xd0d8e8).position.y = 0.655;
  K.add("lid", new THREE.TorusGeometry(0.118, 0.004, 8, 48).rotateX(Math.PI / 2), "dark", ld).position.y = 0.619; // lid gasket
  K.add("lid", cyl(0.124, 0.004, 48), "black", ld).position.y = 0.641; // lid rim lip
  for (let k = 0; k < 24; k++) { const a = (k / 24) * TAU; const gr = K.add("lid", box(0.003, 0.016, 0.002), "dark", ld); gr.position.set(Math.cos(a) * 0.1225, 0.63, Math.sin(a) * 0.1225); gr.rotation.y = -a; } // lid grip ribs
  for (let k = 0; k < 2; k++) { const tab = K.add("lid", box(0.012, 0.006, 0.008), "glass", ld, 0xd0d8e8); tab.position.set(k ? 0.036 : -0.036, 0.664, 0); } // filler cap grip tabs
  for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; K.add("lid", box(0.002, 0.001, 0.012), "dark", ld).position.set(Math.cos(a) * 0.02, 0.6705, Math.sin(a) * 0.02); } // cap vent slots
  const st = { pow: 0, tq: 0, cut: 0, circ: 0 }; let w = 0, sp = 0;
  K.flow({ pts: spiralPts(0.088, 0.26, 0.47, 1.6, 40), c0: 0xff6a3a, c1: 0xffd06a, n: 12, speed: 0.25, size: 0.014, active: () => st.cut + st.circ });
  K.flow({ pts: [[0, 0.47, 0], [0, 0.38, 0], [0, 0.28, 0]], c0: 0xffd06a, c1: 0xff6a3a, n: 5, speed: 0.15, size: 0.016, active: () => st.circ });
  for (const s of [-1, 1]) K.flow({ pts: [[s * 0.15, 0.02, 0.05], [s * 0.06, 0.03, 0.02], [0, 0.06, 0], [0, 0.12, 0.05]], c0: 0x6ac0ff, n: 4, speed: 0.12, size: 0.012, active: () => st.pow });
  K.flow({ pts: [[0.05, 0.16, 0.06], [0.03, 0.2, 0.06], [0.0, 0.215, 0.06]], c0: 0xff4a3a, n: 3, speed: 0.08, size: 0.012, active: () => st.tq });
  const hud = makeBlenderHud();
  const lb = [
    mkLabel74(K.root, "1 · 25,000 RPM MOTOR", "#fb923c", 0.0, 0.80, 0.0, 0.28),
    mkLabel74(K.root, "2 · SPLINE COUPLER", "#38bdf8", 0.0, 0.80, 0.0, 0.28),
    mkLabel74(K.root, "3 · WATERPROOF SEAL", "#f59e0b", 0.0, 0.80, 0.0, 0.28),
    mkLabel74(K.root, "4 · 4-BLADE SHEAR", "#ef4444", 0.0, 0.80, 0.0, 0.26),
    mkLabel74(K.root, "5 · CENTRAL VORTEX", "#a78bfa", 0.0, 0.80, 0.0, 0.26),
    mkLabel74(K.root, "6 · VENTED LID SEAL", "#3ae07a", 0.0, 0.80, 0.0, 0.26),
  ];
  const CAMS = [
    [[0.0, 0.11, 0.0], 0.92, [1.2, 0.4, 1.5]],
    [[0.0, 0.20, 0.0], 0.78, [1.2, 0.45, 1.5]],
    [[0.0, 0.22, 0.0], 0.74, [1.2, 0.5, 1.5]],
    [[0.0, 0.26, 0.0], 0.80, [1.1, 0.55, 1.5]],
    [[0.0, 0.38, 0.0], 1.02, [1.1, 0.45, 1.5]],
    [[0.0, 0.44, 0.0], 1.15, [1.1, 0.4, 1.5]],
  ];
  return { K, closeup: "coupler", closeDir: [1.2, 0.5, 1.6], steps: BLD_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { base: [0, -0.15, 0], motor: [0, -0.05, 0.28], fan: [0, -0.15, 0.2], coupler: [0.22, 0.02, 0], seal: [0.22, 0.12, 0], blades: [0, 0.15, 0.22], jar: [0, 0.25, 0], lid: [0, 0.45, 0] },
    animate(t) {
      const p = ((t % BLD_T) + BLD_T) % BLD_T, ph = stepIdx(BLD_STEPS, p);
      const S = blenderState(p);
      st.pow = ph === 0 ? 1 : 0.35;
      st.tq = ph === 1 || ph === 2 ? 1 : 0.2;
      st.cut = ph === 3 || ph === 4 ? 1 : 0;
      st.circ = ph === 4 || ph === 5 ? 1 : 0;
      sp = S.rpm / 25000; w += sp * 0.9;
      fan.rotation.y = w; cG.rotation.y = w; cH.rotation.y = w; bG.rotation.y = w;
      liq.position.y = 0; liq.scale.set(1, 1 + 0.06 * S.vortex, 1); liq.rotation.y = -w * 0.05;
      fadeLb11(lb, ph); fitLabels74(lb, ph); hud.draw(p);
    } };
}

// =============== Manual coffee grinder ===============
export function buildCoffeeGrinder() {
  const K = new Kit();
  const bd = K.group("body", K.root, true); K.add("body", cyl(0.072, 0.31, 56, 0.072, true), "glass", bd, 0xd8dde4).position.y = 0.285;
  const cu = K.group("cup"); cutMesh(K, "cup", [[0.0, 0.004], [0.068, 0.004], [0.07, 0.13]], "steel", cu);
  const grM = K.mat("cup", "orange", "gr"); grM.color.set(0x5a3a22); grM.roughness = 0.95; const pile = K.add("cup", new THREE.ConeGeometry(0.055, 0.04, 40, 1, false, Math.PI / 4, 1.5 * Math.PI).translate(0, 0.02, 0), "orange", cu, "gr"); pile.position.y = 0.006;
  const dl = K.group("dial"); const dG = new THREE.Group(); dG.position.y = 0.15; dl.add(dG); K.add("dial", cyl(0.032, 0.018, 36), "knurl", dG);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; K.add("dial", box(0.003, 0.012, 0.004), i % 3 ? "white" : "red", dG).position.set(Math.cos(a) * 0.033, 0, Math.sin(a) * 0.033); }
  const sp = K.group("spring"); const spr = K.add("spring", helix(0.016, 1, 6, 0.0015), "steel", sp); spr.position.y = 0.16; spr.scale.y = 0.03;
  const sh = K.group("shaft"); const shG = new THREE.Group(); sh.add(shG); K.add("shaft", cyl(0.006, 0.36, 12), "steel", shG).position.y = 0.33;
  for (const y of [0.29, 0.43]) { K.add("shaft", cyl(0.016, 0.012, 24), "brass", sh).position.y = y; for (const s of [-1, 1]) K.add("shaft", box(0.055, 0.004, 0.006), "steel", sh).position.set(s * 0.042, y, 0); }
  const ib = K.group("innerBurr"); const ibG = new THREE.Group(); ib.add(ibG);
  K.add("innerBurr", lathe([[0.006, 0.27], [0.022, 0.27], [0.046, 0.19], [0.006, 0.19]], 40), "steel", ibG, "b"); K.mat("innerBurr", "steel", "b").color.set(0xa8b0bc); K.mat("innerBurr", "steel", "b").side = THREE.DoubleSide;
  for (let i = 0; i < 12; i++) { const a0 = (i / 12) * TAU; const pts = []; for (let k = 0; k <= 10; k++) { const u = k / 10, r = lerp(0.046, 0.022, u) + 0.002, a = a0 + u * 0.9; pts.push([Math.cos(a) * r, lerp(0.19, 0.27, u), Math.sin(a) * r]); } K.add("innerBurr", tube(pts, 0.0025, 16), "dark", ibG); }
  const ob = K.group("outerBurr"); const obM = K.mat("outerBurr", "steel", "o"); obM.side = THREE.DoubleSide; obM.color.set(0x8a929e);
  own(K, "outerBurr", new THREE.Mesh(cutLathe([[0.05, 0.185], [0.066, 0.185], [0.066, 0.275], [0.03, 0.275], [0.05, 0.185]], 48), obM), ob);
  for (let i = 0; i < 18; i++) { const a = Math.PI / 4 + 0.1 + (i / 17) * 1.4 * Math.PI; K.add("outerBurr", bar(V(Math.cos(a) * 0.05, 0.19, Math.sin(a) * 0.05), V(Math.cos(a + 0.2) * 0.031, 0.27, Math.sin(a + 0.2) * 0.031), 0.003, 0.003), "dark", ob); }
  const hp = K.group("hopper"); const fM = K.mat("hopper", "clearPlastic", "f"); fM.opacity = 0.35; fM.side = THREE.DoubleSide; own(K, "hopper", new THREE.Mesh(cutLathe([[0.03, 0.28], [0.068, 0.33], [0.068, 0.42]], 48), fM), hp).renderOrder = 2;
  const beans = []; let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 46; i++) { const r = 0.02 + rnd() * 0.04, a = Math.PI / 4 + 0.2 + rnd() * 1.4 * Math.PI, y = 0.31 + rnd() * 0.07; if (r < 0.03 + (y - 0.28) * 0.6) beans.push([Math.cos(a) * r, y, Math.sin(a) * r, rnd() * 3, rnd() * 3, 0]); }
  const bM = K.mat("hopper", "orange", "bean"); bM.color.set(0x4a2a14); bM.roughness = 0.5;
  const bn = inst(K, "hopper", new THREE.SphereGeometry(0.009, 10, 8).scale(1, 0.7, 1.3), "orange", hp, beans, "bean");
  const cr = K.group("crank"); const crG = new THREE.Group(); cr.add(crG);
  K.add("crank", cyl(0.012, 0.02, 20), "steel", crG).position.y = 0.455; K.add("crank", box(0.17, 0.008, 0.02), "steel", crG).position.set(0.08, 0.465, 0);
  const kM = K.mat("crank", "orange", "wood"); kM.color.set(0x8a5a2a); K.add("crank", lathe([[0, 0], [0.014, 0.004], [0.017, 0.03], [0.012, 0.05], [0, 0.052]], 24), "orange", crG, "wood").position.set(0.16, 0.469, 0);
  // ── v75 realistic details: machined knurled aluminum body, collars, bearings, burr flutes, click dial detent, crank, catch cup, hopper lid ──
  const screw75 = (id, parent, pos, axis = "y", r = 0.003) => {
    const g = new THREE.Group(); g.position.set(...pos); parent.add(g);
    if (axis === "-y") g.rotation.x = Math.PI; else if (axis === "x") g.rotation.z = -Math.PI / 2; else if (axis === "-x") g.rotation.z = Math.PI / 2; else if (axis === "z") g.rotation.x = Math.PI / 2; else if (axis === "-z") g.rotation.x = -Math.PI / 2;
    K.add(id, lathe([[0, 0], [r * 0.9, 0], [r, r * 0.35], [r, r * 0.7], [r * 0.8, r], [0, r]], 14), "steel", g);
    K.add(id, box(r * 1.7, r * 0.3, r * 0.25), "dark", g).position.y = r * 0.8;
  };
  const aluM = K.mat("body", "knurl", "alu"); aluM.color.set(0xc2c8d0);
  // knurled grip bands (cutaway 270° to match the section view) with machined grooves between
  for (const [y0, y1] of [[0.2, 0.255], [0.275, 0.33], [0.35, 0.405]]) own(K, "body", new THREE.Mesh(cutLathe([[0.0725, y0], [0.0765, y0 + 0.003], [0.0765, y1 - 0.003], [0.0725, y1]], 56), aluM), bd);
  for (const y of [0.262, 0.342]) own(K, "body", new THREE.Mesh(cutLathe([[0.0725, y - 0.004], [0.0745, y - 0.004], [0.0745, y + 0.004], [0.0725, y + 0.004]], 56), aluM), bd);
  // top & bottom machined collars with chamfers, bottom collar carries the catch-cup thread
  K.add("body", lathe([[0.066, 0.128], [0.08, 0.128], [0.082, 0.132], [0.082, 0.146], [0.078, 0.15], [0.066, 0.15]], 56), "steel", bd, "col");
  K.add("body", lathe([[0.066, 0.432], [0.08, 0.432], [0.082, 0.436], [0.082, 0.45], [0.076, 0.456], [0.03, 0.456], [0.03, 0.45], [0.066, 0.45]], 56), "steel", bd, "col");
  K.mat("body", "steel", "col").color.set(0xd4dae2);
  K.add("body", thread(0.0745, 0.02, 0.004, 0.0016), "steel", bd, "col").position.y = 0.117;
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3; screw75("body", bd, [Math.cos(a) * 0.056, 0.4565, Math.sin(a) * 0.056], "y", 0.0028); }
  // catch cup: internal thread lip, rolled rim, knurled grip band, silicone base pad
  K.add("cup", thread(0.0675, 0.018, 0.004, 0.0012), "steel", cu).position.y = 0.121;
  K.add("cup", new THREE.TorusGeometry(0.0705, 0.0025, 8, 56).rotateX(Math.PI / 2), "steel", cu).position.y = 0.13;
  own(K, "cup", new THREE.Mesh(cutLathe([[0.0705, 0.03], [0.0725, 0.033], [0.0725, 0.1], [0.0705, 0.103]], 56), K.mat("cup", "knurl", "ck")), cu);
  const padM = K.mat("cup", "black", "pad"); padM.roughness = 0.95;
  K.add("cup", lathe([[0, 0], [0.066, 0], [0.07, 0.002], [0.07, 0.006], [0.066, 0.008], [0, 0.008]], 48), "black", cu, "pad");
  // dual ball-bearing central shaft support: outer/inner races, balls, cage, retaining circlips
  for (const y of [0.29, 0.43]) {
    K.add("shaft", new THREE.TorusGeometry(0.0215, 0.0032, 8, 40).rotateX(Math.PI / 2), "steel", sh).position.y = y;
    K.add("shaft", new THREE.TorusGeometry(0.0105, 0.0026, 8, 32).rotateX(Math.PI / 2), "steel", sh).position.y = y;
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; K.add("shaft", new THREE.SphereGeometry(0.0034, 10, 8), "steel", sh, "ball").position.set(Math.cos(a) * 0.016, y, Math.sin(a) * 0.016); }
    K.add("shaft", cyl(0.0245, 0.002, 40, 0.0245, true), "brass", sh).position.y = y + 0.005;
    K.add("shaft", new THREE.TorusGeometry(0.0075, 0.0012, 6, 24).rotateX(Math.PI / 2), "dark", sh).position.y = y - 0.008;
  }
  K.mat("shaft", "steel", "ball").color.set(0xe4e8ee);
  // bearing spider: 3rd arm + bolted bearing housings tying the bearings to the body wall
  for (const y of [0.29, 0.43]) { const a = Math.PI * 1.5; K.add("shaft", bar(V(0.014, y, 0), V(Math.cos(a) * 0.07, y, Math.sin(a) * 0.07), 0.006, 0.004), "steel", sh);
    K.add("shaft", cyl(0.0255, 0.014, 32, 0.0255, true), "steel", sh).position.y = y;
    for (const s of [-1, 1]) screw75("shaft", sh, [s * 0.07, y, 0], s < 0 ? "x" : "-x", 0.0026); }
  // inner conical burr: helical cutting flutes with raised cutting edges + feed auger flights at the top
  for (let i = 0; i < 12; i++) { const a0 = (i / 12) * TAU + 0.26; const pts = []; for (let k = 0; k <= 10; k++) { const u = k / 10, r = lerp(0.046, 0.022, u) + 0.0032, a = a0 + u * 0.9; pts.push([Math.cos(a) * r, lerp(0.19, 0.27, u), Math.sin(a) * r]); } K.add("innerBurr", tube(pts, 0.0014, 16), "steel", ibG, "edge"); }
  for (let i = 0; i < 3; i++) { const pts = []; for (let k = 0; k <= 14; k++) { const u = k / 14, a = (i / 3) * TAU + u * 2.2, r = lerp(0.021, 0.012, u); pts.push([Math.cos(a) * r, lerp(0.268, 0.3, u), Math.sin(a) * r]); } K.add("innerBurr", tube(pts, 0.0022, 20), "steel", ibG, "edge"); }
  K.add("innerBurr", cyl(0.0075, 0.036, 16), "steel", ibG).position.y = 0.286;
  K.mat("innerBurr", "steel", "edge").color.set(0xd8dee6);
  // outer ring burr: vertical pre-breaker teeth on the upper rim + mounting lugs screwed to the body
  for (let i = 0; i < 18; i++) { const a = Math.PI / 4 + 0.1 + (i / 17) * 1.4 * Math.PI; const t = K.add("outerBurr", box(0.004, 0.012, 0.003), "dark", ob); t.position.set(Math.cos(a) * 0.04, 0.272, Math.sin(a) * 0.04); t.rotation.y = -a; }
  for (let i = 0; i < 3; i++) { const a = Math.PI / 4 + 0.3 + (i / 2) * 1.1 * Math.PI; K.add("outerBurr", box(0.012, 0.006, 0.01), "steel", ob).position.set(Math.cos(a) * 0.069, 0.2, Math.sin(a) * 0.069); screw75("outerBurr", ob, [Math.cos(a) * 0.069, 0.2035, Math.sin(a) * 0.069], "y", 0.0024); }
  // stepped click-dial grind adjuster: numbered index ring, detent notches, spring-loaded ball detent
  K.add("dial", cyl(0.04, 0.004, 48, 0.04, true), "steel", dG).position.y = -0.011;
  for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; const n = K.add("dial", box(0.0022, 0.004, 0.003), "dark", dG); n.position.set(Math.cos(a) * 0.0325, -0.008, Math.sin(a) * 0.0325); n.rotation.y = -a; }
  K.add("dial", new THREE.SphereGeometry(0.0032, 12, 8), "steel", dl, "det").position.set(0.0, 0.142, 0.0355);
  const dspr = K.add("dial", helix(0.003, 1, 5, 0.0006), "steel", dl, "ds"); dspr.position.set(0, 0.124, 0.0355); dspr.scale.y = 0.012;
  K.add("dial", cyl(0.0045, 0.012, 12), "brass", dl).position.set(0, 0.128, 0.0355);
  K.add("dial", box(0.003, 0.004, 0.01), "red", bd).position.set(0, 0.15, 0.0795); // body index mark
  // crank: square drive boss on the shaft, pinned crank arm, knob axle & cap
  K.add("crank", box(0.016, 0.012, 0.016), "steel", crG).position.y = 0.447;
  K.add("crank", cyl(0.003, 0.02, 10).rotateX(Math.PI / 2), "dark", crG).position.y = 0.452;
  K.add("crank", rbox(0.17, 0.004, 0.024, 0.002), "steel", crG, "arm2").position.set(0.08, 0.465, 0);
  K.mat("crank", "steel", "arm2").color.set(0xb0b6c0);
  K.add("crank", cyl(0.004, 0.03, 12), "steel", crG).position.set(0.16, 0.466, 0);
  K.add("crank", new THREE.SphereGeometry(0.005, 12, 8), "brass", crG).position.set(0.16, 0.523, 0);
  // hopper lid with knob, seated on the hopper rim
  const lidM = K.mat("hopper", "clearPlastic", "lid"); lidM.opacity = 0.55; lidM.side = THREE.DoubleSide;
  own(K, "hopper", new THREE.Mesh(lathe([[0, 0.424], [0.064, 0.424], [0.071, 0.427], [0.071, 0.433], [0.064, 0.436], [0.018, 0.438], [0.018, 0.436], [0, 0.436]]), lidM), hp).renderOrder = 3;
  K.add("hopper", lathe([[0, 0.438], [0.012, 0.44], [0.014, 0.448], [0.01, 0.454], [0, 0.455]], 24), "steel", hp);
  K.add("hopper", new THREE.TorusGeometry(0.0685, 0.002, 6, 48).rotateX(Math.PI / 2), "steel", hp).position.y = 0.421;
  const st = { turn: 0, feed: 0, crush: 0, adj: 0 }; let ang = 0, spd = 0;
  K.flow({ pts: [[0.2, 0.5, 0.06], [0.1, 0.52, 0.14], [-0.06, 0.5, 0.15]], c0: 0xff6a3a, n: 4, speed: 0.12, size: 0.016, active: () => st.turn });
  for (const a of [0.2, 2.2, 4.2]) K.flow({ pts: [[Math.cos(a) * 0.05, 0.38, Math.sin(a) * 0.05], [Math.cos(a) * 0.035, 0.31, Math.sin(a) * 0.035], [Math.cos(a) * 0.03, 0.27, Math.sin(a) * 0.03]], c0: 0x8a5a2a, n: 3, speed: 0.06, size: 0.012, active: () => st.feed + st.crush * 0.5 });
  for (const a of [0.5, 1.8, 3.1, 4.4, 5.6]) K.flow({ pts: [[Math.cos(a) * 0.05, 0.185, Math.sin(a) * 0.05], [Math.cos(a) * 0.05, 0.12, Math.sin(a) * 0.05], [Math.cos(a) * 0.04, 0.04, Math.sin(a) * 0.04]], c0: 0x6a4a2a, c1: 0x3a2412, n: 6, speed: 0.1, size: 0.007, active: () => st.crush + st.adj });
  const hud = makeCoffeeGrinderHud();
  const lb = [
    mkLabel74(K.root, "1 · CLICK DIAL 0.4mm", "#f59e0b", 0.0, 0.60, 0.05, 0.24),
    mkLabel74(K.root, "2 · DUAL-BEARING SHAFT", "#fb923c", 0.0, 0.62, 0.05, 0.24),
    mkLabel74(K.root, "3 · HOPPER BEAN FEED", "#d97706", 0.0, 0.62, 0.05, 0.24),
    mkLabel74(K.root, "4 · CONICAL SHEAR", "#ef4444", 0.0, 0.60, 0.05, 0.24),
    mkLabel74(K.root, "5 · ANNULAR GAP", "#38bdf8", 0.0, 0.60, 0.05, 0.24),
    mkLabel74(K.root, "6 · UNIFORM GROUNDS", "#3ae07a", 0.0, 0.60, 0.05, 0.24),
  ];
  const CAMS = [
    [[0.0, 0.16, 0.0], 0.78, [1.0, 0.3, 1.5]],
    [[0.04, 0.40, 0.0], 0.96, [1.0, 0.35, 1.5]],
    [[0.0, 0.34, 0.0], 0.86, [1.0, 0.4, 1.5]],
    [[0.0, 0.23, 0.0], 0.72, [1.0, 0.35, 1.6]],
    [[0.0, 0.20, 0.0], 0.70, [1.0, 0.3, 1.6]],
    [[0.0, 0.10, 0.0], 0.84, [1.0, 0.3, 1.5]],
  ];
  return { K, closeup: "innerBurr", closeDir: [1.0, 0.35, 1.6], steps: CGR_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { body: [0, 0, -0.25], crank: [0, 0.2, 0], shaft: [0, 0.1, 0.16], hopper: [0, 0.12, 0.25], innerBurr: [0.16, 0, 0.16], outerBurr: [-0.16, 0, 0.16], dial: [0, -0.08, 0.2], spring: [0.12, -0.04, 0.22], cup: [0, -0.16, 0] },
    animate(t) {
      const p = ((t % CGR_T) + CGR_T) % CGR_T, ph = stepIdx(CGR_STEPS, p);
      const S = coffeeGrinderState(p);
      st.turn = ph === 1 || ph === 2 ? 1 : ph >= 3 && ph < 5 ? 0.5 : 0;
      st.feed = ph === 2 || ph === 3 ? 1 : 0;
      st.crush = ph === 3 || ph === 4 ? 1 : 0;
      st.adj = ph === 0 || ph === 4 || ph === 5 ? 1 : 0;
      const on = S.spinning ? 1 : 0; spd += (on - spd) * 0.06; ang -= spd * 0.065;
      crG.rotation.y = ang; shG.rotation.y = ang; ibG.rotation.y = ang;
      const gapFrac = (S.gapMm - 0.40) / 0.40; // 1 -> 0
      dG.rotation.y = -gapFrac * 1.4;
      ibG.position.y = -gapFrac * 0.008;
      spr.scale.y = 0.03 + gapFrac * 0.008;
      pile.scale.set(1, 0.45 + 0.65 * S.fill, 1);
      fadeLb11(lb, ph); fitLabels74(lb, ph); hud.draw(p);
    } };
}

// =============== Wing corkscrew ===============
export function buildWingCorkscrew() {
  const K = new Kit();
  const bt = K.group("bottle", K.root, true); K.add("bottle", lathe([[0.09, 0], [0.092, 0.15], [0.04, 0.24], [0.031, 0.33], [0.036, 0.36], [0.036, 0.378], [0.029, 0.38]], 48), "glass", bt, 0x5a9a6a);
  const ck = K.group("cork"); const cG = new THREE.Group(); ck.add(cG); const coM = K.mat("cork", "orange", "c"); coM.color.set(0xc8a070); coM.roughness = 0.9;
  K.add("cork", cyl(0.027, 0.06, 32), "orange", cG, "c").position.y = 0.35;
  const fr = K.group("frame"); const frM = K.mat("frame", "steel", "f"); frM.side = THREE.DoubleSide;
  own(K, "frame", new THREE.Mesh(cutLathe([[0.04, 0.37], [0.05, 0.37], [0.05, 0.42], [0.04, 0.42], [0.04, 0.37]], 48), frM), fr);
  own(K, "frame", new THREE.Mesh(cutLathe([[0.016, 0.55], [0.026, 0.55], [0.026, 0.585], [0.016, 0.585], [0.016, 0.55]], 32), frM), fr);
  for (const z of [-1, 1]) { K.add("frame", bar(V(0, 0.42, z * 0.045), V(0, 0.55, z * 0.024), 0.02, 0.005), "steel", fr, "f"); K.add("frame", cyl(0.003, 0.06, 8).rotateX(Math.PI / 2), "dark", fr).position.set(z * 0.035, 0.567, 0); }
  K.add("frame", bar(V(0.035, 0.567, 0.022), V(0.035, 0.585, 0.022), 0.012, 0.004), "steel", fr, "f"); K.add("frame", bar(V(-0.035, 0.567, 0.022), V(-0.035, 0.585, 0.022), 0.012, 0.004), "steel", fr, "f");
  const rk = K.group("rack"); const rG = new THREE.Group(); rk.add(rG); K.add("rack", cyl(0.011, 0.2, 20).translate(0, 0.1, 0), "steel", rG);
  for (let i = 0; i < 14; i++) for (const s of [-1, 1]) K.add("rack", box(0.006, 0.006, 0.014), "steel", rG).position.set(s * 0.013, 0.01 + i * 0.012, 0);
  const sp = new THREE.Group(); rG.add(sp);
  const wm = K.group("worm", sp); K.add("worm", helix(0.0075, 0.11, 5, 0.0018).translate(0, -0.11, 0), "wire", wm).renderOrder = 0; K.add("worm", cyl(0.003, 0.02, 8), "wire", wm).position.y = -0.005;
  const hd = K.group("handle", sp); K.add("handle", cyl(0.012, 0.02, 20), "dark", hd).position.y = 0.21; K.add("handle", cyl(0.012, 0.14, 20).rotateZ(Math.PI / 2), "black", hd, "h").position.y = 0.23;
  const wg = K.group("wings"); const wings = [];
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * 0.035, 0.567, 0); wg.add(g);
    const gr = K.add("wings", gear(10, 0.0036, 0.012), "steel", g); gr.position.z = -0.006;
    const arm = new THREE.Shape(); arm.moveTo(0, -0.008); arm.lineTo(s * 0.15, -0.006); arm.lineTo(s * 0.165, 0.002); arm.lineTo(s * 0.15, 0.008); arm.lineTo(0, 0.008); arm.lineTo(0, -0.008);
    K.add("wings", extrude(arm, 0.012).translate(0, 0, -0.006), "steel", g, "arm"); K.add("wings", cyl(0.012, 0.016, 20).rotateX(Math.PI / 2), "black", g, "k").position.x = s * 0.155; wings.push([g, s]); }
  K.mat("wings", "steel", "arm").color.set(0xb8bec8);
  // ── v75 realistic details: cast bell frame, grip collar, geared levers with pivot pins, rack shaft, tapered worm, opener ring ──
  const frS = K.mat("frame", "steel", "cast"); frS.color.set(0xb4bcc6);
  // bell: flared cast skirt over the bottle neck with grip collar ribs and a lower lip
  own(K, "frame", new THREE.Mesh(cutLathe([[0.041, 0.345], [0.052, 0.352], [0.054, 0.362], [0.05, 0.372], [0.046, 0.372], [0.046, 0.35], [0.041, 0.345]], 48), frS), fr);
  for (const y of [0.384, 0.398, 0.412]) own(K, "frame", new THREE.Mesh(cutLathe([[0.05, y - 0.002], [0.0535, y - 0.002], [0.0535, y + 0.002], [0.05, y + 0.002]], 48), frS), fr);
  // neck grip pads inside the collar
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + 0.25 + (i / 3) * 1.25 * Math.PI; const pd = K.add("frame", box(0.006, 0.022, 0.012), "black", fr); pd.position.set(Math.cos(a) * 0.038, 0.358, Math.sin(a) * 0.038); pd.rotation.y = -a; }
  // cast side arms: rounded ribs + pivot bosses with shouldered pivot pins and retaining caps
  for (const z of [-1, 1]) {
    K.add("frame", bar(V(0, 0.425, z * 0.05), V(0, 0.548, z * 0.029), 0.006, 0.012), "steel", fr, "cast").position.x = -0.011;
    K.add("frame", cyl(0.009, 0.012, 20).rotateX(Math.PI / 2), "steel", fr, "cast").position.set(z * 0.035, 0.567, z * 0.009);
    K.add("frame", cyl(0.0032, 0.03, 12).rotateX(Math.PI / 2), "dark", fr).position.set(z * 0.035, 0.567, 0);
    for (const zz of [-1, 1]) K.add("frame", cyl(0.005, 0.0025, 14).rotateX(Math.PI / 2), "steel", fr).position.set(z * 0.035, 0.567, zz * 0.0135);
  }
  // top guide collar: bushing for the rack shaft with retaining screws
  own(K, "frame", new THREE.Mesh(cutLathe([[0.0125, 0.552], [0.028, 0.552], [0.028, 0.558], [0.0125, 0.558], [0.0125, 0.552]], 32), frS), fr);
  for (const s of [-1, 1]) K.add("frame", cyl(0.0022, 0.006, 8).rotateZ(Math.PI / 2), "dark", fr).position.set(s * 0.027, 0.57, 0);
  // central rack shaft end collar under the handle
  K.add("rack", cyl(0.013, 0.008, 20), "steel", rG).position.y = 0.2;
  // worm: central core wire, tapered corkscrew tip, top coupling to the rack
  K.add("worm", cyl(0.0022, 0.1, 8), "wire", wm).position.y = -0.055;
  K.add("worm", new THREE.ConeGeometry(0.0026, 0.016, 10).rotateX(Math.PI), "wire", wm).position.y = -0.117;
  K.add("worm", cyl(0.006, 0.012, 14), "steel", wm).position.y = 0.004;
  // top turning handle: ferrule, rounded end caps, bottle-opener ring on one end
  K.add("handle", cyl(0.014, 0.012, 20), "steel", hd).position.y = 0.222;
  for (const s of [-1, 1]) K.add("handle", new THREE.SphereGeometry(0.0125, 16, 12), "black", hd, "h").position.set(s * 0.07, 0.23, 0);
  K.add("handle", new THREE.TorusGeometry(0.016, 0.0035, 8, 28), "steel", hd).position.set(0.088, 0.23, 0);
  K.add("handle", box(0.012, 0.004, 0.006), "steel", hd).position.set(0.078, 0.222, 0);
  // wing levers: pivot hub, rounded grip handles with end caps and grip rings
  for (const [g, s] of wings) {
    K.add("wings", cyl(0.008, 0.016, 18).rotateX(Math.PI / 2), "steel", g, "arm").position.z = 0.001;
    K.add("wings", cyl(0.004, 0.02, 12).rotateX(Math.PI / 2), "dark", g).position.z = 0.001;
    K.add("wings", new THREE.SphereGeometry(0.0125, 16, 10), "black", g, "k").position.set(s * 0.168, 0.002, 0);
    for (let i = 0; i < 3; i++) K.add("wings", new THREE.TorusGeometry(0.0122, 0.0012, 6, 20).rotateY(Math.PI / 2), "dark", g).position.set(s * 0.155, 0, -0.006 + i * 0.006);
  }
  const st = { place: 0, screw: 0, push: 0, pull: 0 }; let d = 0, L = 0;
  K.flow({ pts: spiralPts(0.09, 0.66, 0.68, 0.7, 20, 0, 0, -1), c0: 0xff6a3a, n: 4, speed: 0.1, size: 0.016, active: () => st.place + st.screw });
  K.flow({ pts: [[0.03, 0.46, 0.03], [0.03, 0.36, 0.03]], c0: 0x3a8aff, n: 3, speed: 0.06, size: 0.016, active: () => st.screw });
  for (const s of [-1, 1]) K.flow({ pts: [[s * 0.15, 0.78, 0.03], [s * 0.15, 0.66, 0.03]], c0: 0xff4a3a, n: 3, speed: 0.08, size: 0.02, active: () => st.push });
  K.flow({ pts: [[0.06, 0.38, 0.03], [0.06, 0.5, 0.03]], c0: 0x3ac46a, n: 3, speed: 0.08, size: 0.02, active: () => st.pull + st.push * 0.5 });
  const hud = makeCorkscrewHud();
  const lb = [
    mkLabel74(K.root, "1 · COLLAR ON RIM", "#38bdf8", 0.0, 0.80, 0.05, 0.24),
    mkLabel74(K.root, "2 · HELICAL WORM BITE", "#fb923c", 0.0, 0.80, 0.05, 0.24),
    mkLabel74(K.root, "3 · RACK LIFTS WINGS", "#a78bfa", 0.0, 0.84, 0.05, 0.24),
    mkLabel74(K.root, "4 · DUAL LEVER PRESS", "#ef4444", 0.0, 0.84, 0.05, 0.24),
    mkLabel74(K.root, "5 · STRAIGHT CORK LIFT", "#f59e0b", 0.0, 0.82, 0.05, 0.24),
    mkLabel74(K.root, "6 · CLEAN POP!", "#3ae07a", 0.0, 0.82, 0.05, 0.22),
  ];
  const CAMS = [
    [[0.0, 0.42, 0.0], 0.95, [0.4, 0.25, 1.6]],
    [[0.0, 0.46, 0.0], 0.92, [0.4, 0.3, 1.6]],
    [[0.0, 0.56, 0.0], 1.05, [0.35, 0.3, 1.6]],
    [[0.0, 0.56, 0.0], 1.05, [0.35, 0.3, 1.6]],
    [[0.0, 0.48, 0.0], 0.96, [0.4, 0.25, 1.6]],
    [[0.0, 0.46, 0.0], 0.96, [0.4, 0.3, 1.6]],
  ];
  return { K, closeup: "wings", closeDir: [0.3, 0.3, 1.6], steps: WCK_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { bottle: [0, -0.2, 0], cork: [0.15, -0.02, 0.12], frame: [0, 0, -0.16], rack: [-0.12, 0.08, 0.1], worm: [0.12, -0.08, 0.12], handle: [0, 0.12, 0.05], wings: [0, 0.04, 0.16] },
    animate(t) {
      const p = ((t % WCK_T) + WCK_T) % WCK_T, ph = stepIdx(WCK_STEPS, p);
      const S = corkscrewState(p);
      st.place = ph === 0 ? 1 : 0;
      st.screw = ph === 1 || ph === 2 ? 1 : 0;
      st.push = ph === 3 || ph === 4 ? 1 : 0;
      st.pull = ph === 4 || ph === 5 ? 1 : 0;
      d = S.depth; L = S.lift;
      rG.position.y = 0.49 - 0.062 * d + 0.095 * L;
      sp.rotation.y = -d * TAU * 4;
      cG.position.y = 0.095 * L;
      const th = lerp(-1.25, 0.95, clamp(d - L, 0, 1));
      wings.forEach(([g, s]) => (g.rotation.z = s * th));
      fadeLb11(lb, ph); fitLabels74(lb, ph); hud.draw(p);
    } };
}

// =============== Tankless gas water heater ===============
export function buildGasWaterHeater() {
  const K = new Kit();
  const cs = K.group("casing", K.root, true); K.add("casing", rbox(0.38, 0.62, 0.17, 0.025), "glass", cs, 0xf4f6fa).position.y = 0.4;
  K.add("casing", box(0.12, 0.05, 0.004), "black", cs).position.set(0, 0.3, 0.087);
  const wv = K.group("waterValve"); const wM = K.mat("waterValve", "clearPlastic", "w"); wM.color.set(0xb8d8f8); wM.opacity = 0.45; wM.side = THREE.DoubleSide;
  own(K, "waterValve", new THREE.Mesh(cutLatheX([[0.03, -0.03], [0.03, 0.03]], 40), wM), wv).position.set(0.1, 0.15, 0).renderOrder = 2;
  const dia = new THREE.Group(); dia.position.set(0.1, 0.15, 0); wv.add(dia); K.add("waterValve", cyl(0.028, 0.004, 32).rotateZ(Math.PI / 2), "black", dia);
  K.add("waterValve", cyl(0.0035, 0.16, 10).rotateZ(Math.PI / 2), "steel", dia).position.x = -0.08;
  K.add("waterValve", cyl(0.011, 0.11, 20), "blue", wv, "in").position.set(0.13, 0.055, 0); K.add("waterValve", cyl(0.011, 0.04, 20).rotateZ(Math.PI / 2), "blue", wv, "in").position.set(0.135, 0.115, 0);
  K.add("waterValve", bar(V(0.13, 0.115, 0), V(0.13, 0.15, 0), 0.02, 0.02), "blue", wv, "in");
  const gv = K.group("gasValve"); K.add("gasValve", box(0.05, 0.05, 0.05), "brass", gv).position.set(-0.1, 0.15, 0); K.add("gasValve", cyl(0.009, 0.15, 16), "orange", gv, "gp").position.set(-0.11, 0.05, 0);
  K.mat("gasValve", "orange", "gp").color.set(0xe8c030); const pop = K.add("gasValve", cyl(0.012, 0.012, 20).rotateZ(Math.PI / 2), "red", gv); pop.position.set(-0.07, 0.15, 0);
  K.add("gasValve", tube([[-0.1, 0.175, 0], [-0.1, 0.19, 0], [-0.07, 0.2, 0]], 0.007, 12), "brass", gv);
  const bn = K.group("burner"); K.add("burner", box(0.28, 0.018, 0.04), "brass", bn).position.set(0, 0.205, 0);
  const fl = []; for (let i = 0; i < 7; i++) { const x = -0.12 + i * 0.04; K.add("burner", box(0.022, 0.04, 0.05), "steel", bn).position.set(x, 0.235, 0); fl.push(...flame(K.root, 0.012, 2, 0.255, x, 0, 0, 0.9)); }
  const ig = K.group("igniter"); K.add("igniter", box(0.014, 0.03, 0.014), "white", ig).position.set(-0.16, 0.24, 0.03); K.add("igniter", cyl(0.0015, 0.03, 6), "steel", ig).position.set(-0.16, 0.265, 0.03);
  K.add("igniter", cyl(0.0015, 0.12, 6), "red", ig).position.set(-0.165, 0.18, 0.04); const spark = glow(ig, new THREE.SphereGeometry(0.01, 12, 8), 0xbfe8ff, 0); spark.position.set(-0.15, 0.282, 0.03);
  const hx = K.group("heatExchanger"); const fb = finBlock(K, "heatExchanger", hx, { w: 0.3, h: 0.12, d: 0.09, n: 24, tubes: 0, key: "copper" }); fb.position.y = 0.37;
  const sPts = [[0.13, 0.17, 0], [0.155, 0.22, 0.03], [0.165, 0.32, 0.03], [0.14, 0.32, 0.03], [-0.14, 0.32, 0.03], [-0.165, 0.335, 0.03], [-0.165, 0.355, 0.03], [-0.14, 0.37, 0.03], [0.14, 0.37, 0.03], [0.165, 0.385, 0.03], [0.165, 0.405, 0.03], [0.14, 0.42, 0.03], [-0.14, 0.42, 0.03], [-0.175, 0.4, -0.03], [-0.18, 0.2, -0.05], [0.0, 0.12, -0.05], [0.0, 0.0, -0.03]];
  const cuM = K.mat("heatExchanger", "copper", "t"); K.add("heatExchanger", tube(sPts, 0.0065, 220), "copper", hx, "t");
  const ex = K.group("exhaust"); K.add("exhaust", lathe([[0.2, 0.47], [0.2, 0.49], [0.05, 0.6]], 4).rotateY(Math.PI / 4), "dark", ex, "h"); K.mat("exhaust", "dark", "h").side = THREE.DoubleSide; K.add("exhaust", cyl(0.045, 0.14, 32, 0.045, true), "steel", ex).position.y = 0.66;
  const sn = K.group("sensor"); K.add("sensor", cyl(0.012, 0.008, 24), "steel", sn).position.set(0.12, 0.44, 0.05); const snD = K.add("sensor", cyl(0.009, 0.003, 24), "orange", sn, "d"); snD.position.set(0.12, 0.446, 0.05);
  K.add("sensor", tube([[0.12, 0.446, 0.05], [0.16, 0.42, 0.06], [0.17, 0.3, 0.06]], 0.0012, 12), "red", sn);
  // ── v75 realistic details: sheet-metal cabinet, flue collar, combustion chamber, burner manifold, solenoids, flow turbine, blower, PCB ──
  const screwG = (id, parent, pos, axis = "z", r = 0.0035) => {
    const g = new THREE.Group(); g.position.set(...pos); parent.add(g);
    if (axis === "-z") g.rotation.x = -Math.PI / 2; else if (axis === "z") g.rotation.x = Math.PI / 2; else if (axis === "-y") g.rotation.x = Math.PI;
    K.add(id, lathe([[0, 0], [r * 0.9, 0], [r, r * 0.35], [r, r * 0.7], [r * 0.8, r], [0, r]], 12), "steel", g);
    K.add(id, box(r * 1.7, r * 0.3, r * 0.25), "dark", g).position.y = r * 0.8;
  };
  const shM = K.mat("casing", "steel", "sheet"); shM.color.set(0xe6eaef);
  // sheet-metal cabinet: folded side panels, top & bottom covers, front-panel seam, corner screws, wall brackets
  for (const s of [-1, 1]) K.add("casing", box(0.006, 0.62, 0.176), "steel", cs, "sheet").position.set(s * 0.191, 0.4, -0.004);
  K.add("casing", box(0.388, 0.008, 0.176), "steel", cs, "sheet").position.set(0, 0.712, -0.004);
  K.add("casing", box(0.388, 0.008, 0.176), "steel", cs, "sheet").position.set(0, 0.088, -0.004);
  K.add("casing", box(0.38, 0.004, 0.003), "dark", cs).position.set(0, 0.5, 0.0865);
  for (const x of [-0.17, 0.17]) for (const y of [0.12, 0.68]) screwG("casing", cs, [x, y, 0.086]);
  for (const s of [-1, 1]) { K.add("casing", box(0.03, 0.05, 0.012), "steel", cs, "sheet").position.set(s * 0.13, 0.69, -0.092); screwG("casing", cs, [s * 0.13, 0.69, -0.099], "-z", 0.004); }
  // front control display with buttons (kept on the casing)
  K.add("casing", rbox(0.124, 0.054, 0.003, 0.004), "dark", cs).position.set(0, 0.3, 0.0885);
  const dsp = K.add("casing", box(0.07, 0.03, 0.002), "blue", cs, "dsp"); dsp.position.set(-0.018, 0.3, 0.0905); K.mat("casing", "blue", "dsp").emissive.set(0x1a4a8a); K.mat("casing", "blue", "dsp").emissiveIntensity = 0.5;
  for (let i = 0; i < 3; i++) K.add("casing", cyl(0.006, 0.003, 14).rotateX(Math.PI / 2), "steel", cs).position.set(0.03 + i * 0.016, 0.3, 0.0905);
  // bottom pipe stubs: cold inlet, hot outlet, gas inlet with brass union nuts
  for (const [x, key] of [[0.13, "blue"], [0.0, "red"], [-0.11, "orange"]]) { K.add("casing", cyl(0.016, 0.018, 6), "brass", cs).position.set(x, 0.078, key === "red" ? -0.03 : 0); }
  // water valve: flow turbine housing, diaphragm cover bolts, union fittings
  K.add("waterValve", cyl(0.022, 0.03, 28), "brass", wv).position.set(0.13, 0.03, 0);
  const turb = new THREE.Group(); turb.position.set(0.13, 0.035, 0); wv.add(turb);
  K.add("waterValve", cyl(0.004, 0.024, 10), "steel", turb);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; const b = K.add("waterValve", box(0.014, 0.018, 0.0015), "dark", turb); b.position.set(Math.cos(a) * 0.009, 0, Math.sin(a) * 0.009); b.rotation.y = -a + 0.6; }
  K.add("waterValve", cyl(0.017, 0.02, 6), "brass", wv).position.set(0.13, 0.012, 0);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; K.add("waterValve", cyl(0.003, 0.006, 6).rotateZ(Math.PI / 2), "steel", wv).position.set(0.1 + Math.cos(a) * 0.033, 0.15 + Math.sin(a) * 0.033, 0.0); }
  K.add("waterValve", cyl(0.034, 0.006, 32).rotateZ(Math.PI / 2), "steel", wv).position.set(0.132, 0.15, 0);
  // gas valve: brass body flanges, solenoid coils, gas union
  K.add("gasValve", cyl(0.016, 0.03, 24), "brass", gv).position.set(-0.1, 0.185, 0);
  for (const dx of [-0.012, 0.012]) { K.add("gasValve", cyl(0.011, 0.026, 20), "black", gv, "sol").position.set(-0.1 + dx, 0.2, 0); K.add("gasValve", cyl(0.013, 0.003, 20), "steel", gv).position.set(-0.1 + dx, 0.214, 0); }
  K.add("gasValve", box(0.03, 0.012, 0.02), "dark", gv).position.set(-0.1, 0.214, 0.0);
  K.add("gasValve", cyl(0.014, 0.018, 6), "brass", gv).position.set(-0.11, 0.03, 0);
  K.add("gasValve", box(0.056, 0.004, 0.056), "brass", gv).position.set(-0.1, 0.124, 0);
  // burner: manifold pipe with injector nozzles, multi-row stainless burner bars with flame ports, mounting brackets
  K.add("burner", cyl(0.009, 0.3, 16).rotateZ(Math.PI / 2), "brass", bn).position.set(0, 0.19, 0.03);
  for (let i = 0; i < 7; i++) { const x = -0.12 + i * 0.04; K.add("burner", cyl(0.0035, 0.014, 10), "brass", bn).position.set(x, 0.2, 0.03);
    for (const dz of [-0.014, 0.014]) K.add("burner", box(0.022, 0.036, 0.012), "steel", bn, "bar").position.set(x, 0.235, dz);
    for (let k = 0; k < 4; k++) K.add("burner", box(0.003, 0.002, 0.044), "dark", bn).position.set(x - 0.008 + k * 0.0053, 0.2535, 0); }
  K.mat("burner", "steel", "bar").color.set(0xd0d6de);
  for (const s of [-1, 1]) { K.add("burner", box(0.008, 0.05, 0.06), "steel", bn).position.set(s * 0.15, 0.22, 0); screwG("burner", bn, [s * 0.155, 0.2, 0.0], s < 0 ? "z" : "z", 0.003); }
  K.add("burner", tube([[-0.1, 0.2, 0], [-0.14, 0.2, 0.03], [-0.15, 0.19, 0.03]], 0.006, 12), "brass", bn);
  // combustion chamber: stainless liner walls around the burner and heat exchanger, inspection window
  const ccM = K.mat("heatExchanger", "steel", "cc"); ccM.side = THREE.DoubleSide; ccM.color.set(0xb8bec6);
  for (const s of [-1, 1]) K.add("heatExchanger", box(0.003, 0.25, 0.12), "steel", hx, "cc").position.set(s * 0.172, 0.34, 0);
  K.add("heatExchanger", box(0.344, 0.25, 0.003), "steel", hx, "cc").position.set(0, 0.34, -0.06);
  K.add("heatExchanger", box(0.344, 0.006, 0.12), "steel", hx, "cc").position.set(0, 0.212, 0);
  // heat exchanger: copper serpentine return bends on both ends, fin end plates already in finBlock, flue collector
  for (const y of [0.345, 0.395]) for (const s of [-1, 1]) K.add("heatExchanger", new THREE.TorusGeometry(0.012, 0.0055, 8, 20, Math.PI).rotateY(Math.PI / 2), "copper", hx, "t").position.set(s * 0.15, y, 0.0);
  for (const s of [-1, 1]) K.add("heatExchanger", box(0.004, 0.13, 0.1), "copper", hx).position.set(s * 0.153, 0.37, 0);
  // igniter: ceramic insulator, spark electrode tip, flame sensor rod with bracket
  K.add("igniter", cyl(0.004, 0.022, 12), "white", ig).position.set(-0.16, 0.25, 0.03);
  K.add("igniter", cyl(0.0012, 0.05, 6).rotateZ(Math.PI / 2), "steel", ig).position.set(-0.142, 0.276, 0.03);
  K.add("igniter", cyl(0.0015, 0.04, 6), "steel", ig, "fs").position.set(-0.135, 0.272, 0.03);
  K.add("igniter", box(0.03, 0.003, 0.01), "steel", ig).position.set(-0.15, 0.25, 0.03);
  // exhaust: flue hood collector flanges, collar clamp, blower fan housing with scroll & motor
  K.add("exhaust", box(0.3, 0.006, 0.13), "steel", ex).position.y = 0.468;
  K.add("exhaust", cyl(0.052, 0.012, 32, 0.052, true), "steel", ex).position.y = 0.605;
  K.add("exhaust", box(0.012, 0.014, 0.012), "steel", ex).position.set(0.052, 0.605, 0);
  const blw = new THREE.Group(); blw.position.set(0.1, 0.55, -0.0); ex.add(blw);
  K.add("exhaust", cyl(0.04, 0.03, 32), "dark", blw, "bh").position.set(0, 0, -0.0);
  K.mat("exhaust", "dark", "bh").color.set(0x3a4048);
  const fanG = new THREE.Group(); fanG.position.set(0.1, 0.55, 0); ex.add(fanG);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; const b = K.add("exhaust", box(0.004, 0.022, 0.018), "steel", fanG); b.position.set(Math.cos(a) * 0.028, 0, Math.sin(a) * 0.028); b.rotation.y = -a + 0.5; }
  K.add("exhaust", cyl(0.012, 0.024, 16), "dark", fanG);
  K.add("exhaust", cyl(0.018, 0.03, 20).rotateZ(Math.PI / 2), "dark", ex).position.set(0.15, 0.55, 0);
  // control PCB mounted on the back wall of the lower cabinet
  K.add("sensor", rbox(0.11, 0.07, 0.003, 0.003), "green", sn, "pcb").position.set(-0.02, 0.12, -0.07);
  K.mat("sensor", "green", "pcb").color.set(0x1f6b3a); K.mat("sensor", "green", "pcb").transparent = false; K.mat("sensor", "green", "pcb").opacity = 1;
  for (let i = 0; i < 4; i++) K.add("sensor", box(0.012, 0.01, 0.006), "black", sn).position.set(-0.055 + i * 0.024, 0.125, -0.066);
  K.add("sensor", box(0.02, 0.02, 0.005), "dark", sn).position.set(0.01, 0.105, -0.066);
  const st = { water: 0, ign: 0, heat: 0, hot: 0 }; let hk = 0;
  K.flow({ pts: sPts, c0: 0x3a8aff, n: 26, speed: 0.22, size: 0.012, active: () => (st.water + st.ign + st.heat + st.hot), colorAt: (u, c) => { const k = clamp((u - 0.12) / 0.55, 0, 1) * hk; c.setRGB(lerp(0.23, 1, k), lerp(0.54, 0.3, k), lerp(1, 0.2, k)); } });
  K.flow({ pts: [[-0.11, -0.02, 0], [-0.11, 0.12, 0], [-0.1, 0.19, 0], [0, 0.205, 0.03]], c0: 0xffd23a, n: 6, speed: 0.12, size: 0.012, active: () => st.ign + st.heat + st.hot });
  for (const x of [-0.1, 0, 0.1]) K.flow({ pts: [[x, 0.3, 0.06], [x * 0.6, 0.46, 0.06], [0, 0.6, 0.02], [0, 0.78, 0]], c0: 0xff8a3a, c1: 0x9aa4b0, n: 5, speed: 0.16, size: 0.014, active: () => st.heat + st.hot });
  const hud = makeWaterHeaterHud();
  const lb = [
    mkLabel74(K.root, "1 · COLD TAP FLOW", "#38bdf8", 0.0, 0.82, 0.05, 0.24),
    mkLabel74(K.root, "2 · WATER → GAS LINK", "#f59e0b", 0.0, 0.82, 0.05, 0.24),
    mkLabel74(K.root, "3 · SPARK & BURNER", "#9fe8ff", 0.0, 0.82, 0.05, 0.24),
    mkLabel74(K.root, "4 · COPPER FIN COIL", "#fb923c", 0.0, 0.82, 0.05, 0.24),
    mkLabel74(K.root, "5 · STEADY 45°C OUT", "#ef4444", 0.0, 0.82, 0.05, 0.24),
    mkLabel74(K.root, "6 · ≤85°C SAFETY & FLUE", "#3ae07a", 0.0, 0.84, 0.05, 0.26),
  ];
  const CAMS = [
    [[0.08, 0.14, 0.0], 0.85, [0.7, 0.25, 1.5]],
    [[0.0, 0.16, 0.0], 0.82, [0.6, 0.25, 1.5]],
    [[-0.06, 0.24, 0.0], 0.85, [0.6, 0.25, 1.5]],
    [[0.0, 0.37, 0.0], 0.88, [0.65, 0.3, 1.5]],
    [[0.0, 0.26, 0.0], 1.10, [0.65, 0.25, 1.5]],
    [[0.06, 0.50, 0.0], 0.96, [0.7, 0.3, 1.5]],
  ];
  return { K, closeup: "waterValve", closeDir: [0.8, 0.35, 1.6], steps: GWH_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { casing: [0, 0, 0.3], waterValve: [0.15, -0.1, 0.12], gasValve: [-0.15, -0.1, 0.12], igniter: [-0.18, 0, 0.18], burner: [0, -0.05, 0.14], heatExchanger: [0, 0.08, 0.14], exhaust: [0, 0.2, 0], sensor: [0.16, 0.15, 0.18] },
    animate(t) {
      const p = ((t % GWH_T) + GWH_T) % GWH_T, ph = stepIdx(GWH_STEPS, p);
      const S = waterHeaterState(p);
      st.water = ph === 0 || ph === 1 ? 1 : 0.3;
      st.ign = ph === 2 ? 1 : 0;
      st.heat = ph === 3 || ph === 4 ? 1 : 0;
      st.hot = ph >= 4 ? 1 : 0;
      dia.position.x = 0.1 - 0.012 * S.gasOpen;
      pop.position.x = -0.07 - 0.012 * S.gasOpen;
      setFlames(fl, t, S.flame);
      spark.material.opacity = ph === 2 && p < 15.5 ? (Math.sin(t * 42) > 0.2 ? 0.95 : 0) : 0;
      hk = clamp((S.temp - 18) / 27, 0, 1);
      setEm(cuM, [1, 0.3, 0.1], hk * 0.38);
      setEm(K.mat("sensor", "orange", "d"), [1, 0.4, 0.1], ph === 5 ? 0.75 : 0.15);
      fadeLb11(lb, ph); fitLabels74(lb, ph); hud.draw(p);
    } };
}

// =============== Sink P-trap ===============
export function buildPTrap() {
  const K = new Kit(); const X0 = -0.1, R = 0.02;
  const wall = new THREE.Mesh(box(0.02, 0.5, 0.3), new THREE.MeshPhysicalMaterial({ color: 0xc8ccd2, roughness: 0.8 })); wall.position.set(0.33, 0.3, 0); K.root.add(wall);
  const bs = K.group("basin"); const bM = K.mat("basin", "white", "c"); bM.side = THREE.DoubleSide; bM.color.set(0xf4f4f0);
  own(K, "basin", new THREE.Mesh(cutLathe([[0.032, 0.5], [0.12, 0.515], [0.17, 0.555], [0.19, 0.6], [0.215, 0.6]], 64), bM), bs).position.x = X0;
  const sr = K.group("strainer"); K.add("strainer", cyl(0.034, 0.006, 32), "steel", sr).position.set(X0, 0.502, 0);
  for (let i = 0; i < 4; i++) K.add("strainer", box(0.004, 0.003, 0.05), "dark", sr).position.set(X0 - 0.015 + i * 0.01, 0.506, 0);
  const tp = K.group("tailpiece"); const tM = K.mat("tailpiece", "clearPlastic", "t"); tM.opacity = 0.4; tM.side = THREE.DoubleSide;
  own(K, "tailpiece", new THREE.Mesh(cutLathe([[R, 0.25], [R, 0.5]], 32), tM), tp).position.x = X0;
  const uPts = [[X0, 0.26, 0], [X0, 0.16, 0], [X0 + 0.01, 0.11, 0], [X0 + 0.05, 0.085, 0], [X0 + 0.09, 0.11, 0], [X0 + 0.1, 0.16, 0], [X0 + 0.1, 0.2, 0], [X0 + 0.12, 0.225, 0], [X0 + 0.15, 0.23, 0]];
  const tr = K.group("trap", K.root, true); K.add("trap", tube(uPts, 0.023, 96), "glass", tr, 0xe0ecf8);
  const ws = K.group("waterSeal"); const wM = K.mat("waterSeal", "clearPlastic", "w"); wM.color.set(0x2a8aff); wM.opacity = 0.6;
  const wPts = [[X0, 0.19, 0], [X0, 0.16, 0], [X0 + 0.01, 0.11, 0], [X0 + 0.05, 0.085, 0], [X0 + 0.09, 0.11, 0], [X0 + 0.1, 0.16, 0], [X0 + 0.1, 0.19, 0]];
  const water = own(K, "waterSeal", new THREE.Mesh(tube(wPts, 0.019, 64), wM), ws); water.renderOrder = 2;
  const surf = []; for (const x of [X0, X0 + 0.1]) { const s = own(K, "waterSeal", new THREE.Mesh(cyl(0.019, 0.002, 24), wM), ws); s.position.set(x, 0.19, 0); s.renderOrder = 2; surf.push(s); }
  const wp = K.group("wallPipe"); const pM = K.mat("wallPipe", "clearPlastic", "p"); pM.opacity = 0.4; pM.side = THREE.DoubleSide;
  own(K, "wallPipe", new THREE.Mesh(cyl(R, 0.27, 32, R, true).rotateZ(Math.PI / 2), pM), wp).position.set(0.185, 0.23, 0);
  K.add("wallPipe", cyl(0.05, 0.008, 40).rotateZ(Math.PI / 2), "steel", wp).position.set(0.316, 0.23, 0);
  const nt = K.group("nuts"); for (const [p, rot] of [[[X0, 0.262, 0], 0], [[X0 + 0.15, 0.23, 0], 1]]) { const n = K.add("nuts", cyl(0.028, 0.022, 6), "white", nt, "n"); n.position.set(...p); if (rot) n.rotation.z = Math.PI / 2;
    const w = K.add("nuts", new THREE.TorusGeometry(0.021, 0.003, 8, 32), "black", nt); w.position.set(...p); w.rotation.set(rot ? 0 : Math.PI / 2, rot ? Math.PI / 2 : 0, 0); }
  K.mat("nuts", "white", "n").color.set(0xe8e4d8);
  // ── v75 realistic details: sink flange & tailpiece thread, slip-joint nuts with washers, cleanout plug, wall arm, escutcheon, sanitary tee ──
  // basin drain flange with strainer screws
  K.add("strainer", lathe([[0.03, 0.5], [0.046, 0.5], [0.048, 0.503], [0.044, 0.506], [0.03, 0.506]], 40), "steel", sr).position.x = X0;
  K.add("strainer", cyl(0.003, 0.004, 10), "steel", sr).position.set(X0, 0.508, 0);
  // tailpiece: threaded upper end into the strainer locknut, flanged lower end for the slip joint
  K.add("tailpiece", thread(R + 0.0015, 0.03, 0.004, 0.0012), "steel", tp).position.set(X0, 0.482, 0);
  K.add("tailpiece", cyl(0.03, 0.014, 6), "steel", tp).position.set(X0, 0.49, 0);
  K.add("tailpiece", new THREE.TorusGeometry(R + 0.002, 0.0025, 8, 32).rotateX(Math.PI / 2), "steel", tp).position.set(X0, 0.252, 0);
  // slip-joint coupling nuts: knurled grip ribs on the hex nuts + beveled compression washers
  for (const [p, rot] of [[[X0, 0.262, 0], 0], [[X0 + 0.15, 0.23, 0], 1]]) {
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + Math.PI / 6; const rib = K.add("nuts", box(0.004, 0.02, 0.003), "white", nt, "n");
      if (!rot) { rib.position.set(p[0] + Math.cos(a) * 0.0285, p[1], Math.sin(a) * 0.0285); rib.rotation.y = -a; }
      else { rib.position.set(p[0], p[1] + Math.cos(a) * 0.0285, Math.sin(a) * 0.0285); rib.rotation.x = a; rib.rotation.z = Math.PI / 2; } }
    const bw = K.add("nuts", cyl(0.024, 0.006, 32, 0.021), "clearPlastic", nt, "w2"); bw.position.set(...p); if (rot) bw.rotation.z = Math.PI / 2;
    if (rot) bw.position.x += 0.014; else bw.position.y -= 0.014;
  }
  K.mat("nuts", "clearPlastic", "w2").color.set(0x2a6ad0); K.mat("nuts", "clearPlastic", "w2").opacity = 0.8;
  // J-bend: bottom cleanout plug with hex boss, reinforcing ribs at the bend
  K.add("trap", cyl(0.014, 0.012, 24), "white", tr, "co").position.set(X0 + 0.05, 0.066, 0);
  K.add("trap", cyl(0.017, 0.01, 6), "white", tr, "co").position.set(X0 + 0.05, 0.056, 0);
  K.add("trap", thread(0.0125, 0.008, 0.002, 0.0008), "white", tr, "co").position.set(X0 + 0.05, 0.064, 0);
  K.mat("trap", "white", "co").color.set(0xe8e4d8);
  K.add("trap", new THREE.TorusGeometry(0.0235, 0.002, 6, 32).rotateX(Math.PI / 2), "steel", tr).position.set(X0, 0.255, 0);
  // wall arm: horizontal extension with slight fall, slip coupling at the trap outlet
  K.add("wallPipe", new THREE.TorusGeometry(R + 0.002, 0.0025, 8, 32).rotateY(Math.PI / 2), "steel", wp).position.set(0.056, 0.23, 0);
  // wall escutcheon flange with fixing screws, sanitary tee / vent stack behind the wall
  K.add("wallPipe", lathe([[0.024, 0], [0.052, 0], [0.054, 0.003], [0.05, 0.008], [0.024, 0.008]], 40).rotateZ(-Math.PI / 2), "steel", wp, "esc").position.set(0.318, 0.23, 0);
  K.mat("wallPipe", "steel", "esc").color.set(0xdde2e8);
  for (const s of [-1, 1]) K.add("wallPipe", cyl(0.0025, 0.003, 8).rotateZ(Math.PI / 2), "dark", wp).position.set(0.323, 0.23 + s * 0.04, 0);
  const vtM = K.mat("wallPipe", "white", "pvc"); vtM.color.set(0xe8eaee);
  K.add("wallPipe", cyl(0.026, 0.2, 28), "white", wp, "pvc").position.set(0.37, 0.3, 0);
  K.add("wallPipe", cyl(0.03, 0.05, 28), "white", wp, "pvc").position.set(0.37, 0.23, 0);
  K.add("wallPipe", cyl(0.024, 0.05, 24).rotateZ(Math.PI / 2), "white", wp, "pvc").position.set(0.345, 0.23, 0);
  for (const y of [0.205, 0.255]) K.add("wallPipe", new THREE.TorusGeometry(0.03, 0.002, 6, 28).rotateX(Math.PI / 2), "white", wp, "pvc").position.set(0.37, y, 0);
  const st = { hold: 0, gas: 0, flush: 0, refill: 0 };
  K.flow({ pts: [[0.3, 0.235, 0.0], [0.1, 0.235, 0], [X0 + 0.13, 0.23, 0], [X0 + 0.1, 0.205, 0]], c0: 0xb8c840, c1: 0xf0a030, n: 6, speed: 0.08, size: 0.016, active: () => st.gas });
  K.flow({ pts: [[X0, 0.55, 0], [X0, 0.3, 0], [X0, 0.15, 0], [X0 + 0.05, 0.09, 0], [X0 + 0.1, 0.15, 0], [X0 + 0.12, 0.225, 0], [0.32, 0.23, 0]], c0: 0x6ac0ff, c1: 0x2a6ad0, n: 14, speed: 0.3, size: 0.014, active: () => st.flush });
  const hud = makePTrapHud();
  const lb = [
    mkLabel74(K.root, "1 · 50 mm WATER SEAL", "#38bdf8", X0 + 0.08, 0.80, 0.05, 0.24),
    mkLabel74(K.root, "2 · SEWER GAS BLOCKED", "#f59e0b", X0 + 0.08, 0.80, 0.05, 0.26),
    mkLabel74(K.root, "3 · BASIN DRAIN FLOW", "#60a5fa", X0 + 0.08, 0.80, 0.05, 0.24),
    mkLabel74(K.root, "4 · SELF-SCOURING BEND", "#38bdf8", X0 + 0.08, 0.80, 0.05, 0.26),
    mkLabel74(K.root, "5 · WEIR REFILLS SEAL", "#3ae07a", X0 + 0.08, 0.80, 0.05, 0.24),
    mkLabel74(K.root, "6 · SLIP-NUT CLEANOUT", "#a78bfa", X0 + 0.08, 0.80, 0.05, 0.24),
  ];
  const CAMS = [
    [[X0 + 0.06, 0.18, 0.0], 0.85, [0.3, 0.2, 1.6]],
    [[X0 + 0.12, 0.22, 0.0], 0.90, [0.35, 0.2, 1.6]],
    [[X0 + 0.04, 0.36, 0.0], 1.02, [0.3, 0.25, 1.6]],
    [[X0 + 0.06, 0.16, 0.0], 0.82, [0.3, 0.15, 1.6]],
    [[X0 + 0.08, 0.20, 0.0], 0.86, [0.3, 0.2, 1.6]],
    [[X0 + 0.08, 0.22, 0.0], 0.90, [0.4, 0.25, 1.6]],
  ];
  return { K, closeup: "waterSeal", closeDir: [0.3, 0.2, 1.6], steps: PTR_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { basin: [0, 0.2, 0], strainer: [0, 0.12, 0.1], tailpiece: [-0.06, 0.05, 0.12], nuts: [0, 0, 0.18], trap: [0, -0.1, 0.04], waterSeal: [0, -0.1, 0.2], wallPipe: [0.12, 0, 0.06] },
    animate(t) {
      const p = ((t % PTR_T) + PTR_T) % PTR_T, ph = stepIdx(PTR_STEPS, p);
      st.hold = ph === 0 || ph === 5 ? 1 : 0;
      st.gas = ph === 1 ? 1 : 0;
      st.flush = ph === 2 || ph === 3 ? 1 : 0;
      st.refill = ph === 4 ? 1 : 0;
      const wob = st.flush ? 0.006 * Math.sin(t * 9) : st.refill ? 0.004 * Math.sin(t * 6) * (1 - S01((p - 24) / 4)) : 0;
      surf[0].position.y = 0.19 - wob; surf[1].position.y = 0.19 + wob;
      setEm(wM, [0.1, 0.4, 1], st.flush ? 0.34 : 0.14);
      fadeLb11(lb, ph); fitLabels74(lb, ph); hud.draw(p);
    } };
}
