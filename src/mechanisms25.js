import * as THREE from "three";
import { Kit, cyl, box, rbox, tube, lathe, helix, gear, extrude, sm, TAU } from "./mechanisms.js";
import {
  TIMPANI_T, TIMPANI_STEPS, timpaniState, MARIMBA_T, MARIMBA_STEPS, marimbaState, METRONOME_T, METRONOME_STEPS, metronomeState,
  makeTimpaniHud, makeMarimbaHud, makeMetronomeHud,
} from "./medviz.js";

// ── v58: auto-sized, non-clipping step labels (same helper as mechanisms24.js v57) ──

const LABEL_CAM = { cam: null };
function mkLabel25(parent, text, color, x, y, z, w = 0.22) {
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
const fadeLb25 = (arr, ph) => arr.forEach((l, i) => {
  if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18;
  else l.material.opacity = 0;
});
const _lv = new THREE.Vector3(), _lr = new THREE.Vector3(), _lu = new THREE.Vector3();
function fitLabels25(arr, ph) {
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
    if (dx || dy) {
      const wp = l.parent;
      const a = _lr.clone().multiplyScalar(dx * wpp).addScaledVector(_lu, dy * wpp);
      if (wp) { wp.updateWorldMatrix(true, false); const q = wp.getWorldQuaternion(new THREE.Quaternion()).invert(); a.applyQuaternion(q); const sc = wp.getWorldScale(new THREE.Vector3()); a.divide(sc); }
      l.position.add(a);
    }
  });
}

function glowMat(c, o = 0.45) {
  return new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
}
function glow(parent, geo, c, o) {
  const m = new THREE.Mesh(geo, glowMat(c, o));
  m.renderOrder = 30; m.raycast = () => {}; parent.add(m); return m;
}
function setEm(mat, color, k) {
  if (!mat || !mat.emissive || mat.userData.hl) return;
  mat.emissive.setRGB(color[0], color[1], color[2]);
  mat.emissiveIntensity = k;
}
function own(K, id, mesh, parent) {
  mesh.userData.part = id;
  if (!K.parts[id]) K.group(id);
  (parent || K.group(id)).add(mesh);
  K.parts[id].meshes.push(mesh);
  return mesh;
}
const V3 = (p) => new THREE.Vector3(...p);
function alignY(mesh, dir) {
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), V3(dir).normalize());
  return mesh;
}
function rod(parent, K, id, a, b, r, mat, seg = 10, r2 = r) {
  const A = V3(a), B = V3(b), d = new THREE.Vector3().subVectors(B, A);
  const m = own(K, id, new THREE.Mesh(cyl(r, d.length(), seg, r2), mat), parent);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  m.position.copy(A).add(B).multiplyScalar(0.5);
  return m;
}
function waveRibbon(parent, pts, color, halfW = 0.003) {
  const curve = new THREE.CatmullRomCurve3(pts.map(V3));
  const N = 90, pos = new Float32Array((N + 1) * 2 * 3), idx = [];
  for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, glowMat(color, 0.0));
  mesh.renderOrder = 30; mesh.raycast = () => {}; mesh.frustumCulled = false; parent.add(mesh);
  const tan = new THREE.Vector3(), nrm = new THREE.Vector3(), up = new THREE.Vector3(0, 0, 1);
  return {
    mesh, curve,
    update(fn) {
      for (let i = 0; i <= N; i++) {
        const u = i / N, p = curve.getPointAt(u);
        curve.getTangentAt(u, tan); nrm.crossVectors(tan, up).normalize();
        const o = fn(u);
        pos[i * 6] = p.x + nrm.x * o; pos[i * 6 + 1] = p.y + nrm.y * o; pos[i * 6 + 2] = p.z + nrm.z * o;
        pos[i * 6 + 3] = p.x - nrm.x * o; pos[i * 6 + 4] = p.y - nrm.y * o; pos[i * 6 + 5] = p.z - nrm.z * o;
      }
      geo.attributes.position.needsUpdate = true;
    },
  };
}
function slabZ(shape, d, bevel = 0) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 24 });
  g.translate(0, 0, -d / 2); g.computeVertexNormals(); return g;
}
function polyShape(pts) { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; }




// ═══════════════════════════════════════════════════════════════════════════════
// #98 定音鼓 Concert Timpani (pedal balance spring, spider struts & kettle head tension)

// ═══════════════════════════════════════════════════════════════════════════════
// #98 定音鼓 Concert Timpani (pedal balance spring, spider struts & kettle head tension) — v58 authentic rebuild
// ═══════════════════════════════════════════════════════════════════════════════
export function buildTimpani() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0.0, -0.02, 0); rootG.scale.setScalar(1.0); K.root.add(rootG);

  const copper = K.mat("kettle", "copper");
  const copperIn = new THREE.MeshPhysicalMaterial({ color: 0xb86a38, metalness: 1, roughness: 0.42, side: THREE.BackSide });
  const skin = new THREE.MeshPhysicalMaterial({ color: 0xf3ead6, roughness: 0.62, side: THREE.DoubleSide, transparent: true, opacity: 0.8, clearcoat: 0.25 });
  const steel = K.mat("frame", "steel");
  const chrome = K.mat("counterhoop", "steel");
  const dark = K.mat("frame", "dark");
  const black = K.mat("frame", "black");
  const brass = K.mat("tensionRods", "brass");
  const castIron = new THREE.MeshPhysicalMaterial({ color: 0x3a3d44, metalness: 0.7, roughness: 0.62 });
  const felt = new THREE.MeshPhysicalMaterial({ color: 0xf1ede0, roughness: 0.98 });
  const maple = new THREE.MeshPhysicalMaterial({ color: 0xd8b27a, roughness: 0.42, clearcoat: 0.35 });
  const bamboo = new THREE.MeshPhysicalMaterial({ color: 0xc9a45e, roughness: 0.5 });

  const R = 0.2, TOP = 0.13, BOT = -0.15;
  const NT = 6;
  const ang = (i) => (i / NT) * TAU + Math.PI / NT;
  const RR = R + 0.024;            // tension-rod circle radius
  const bowlR = (y) => { const f = Math.max(0, Math.min(1, (y - BOT) / (TOP - BOT))); return R * Math.pow(f, 0.5) * (0.92 + 0.08 * f); };

  // ── 1. kettle: hammered parabolic copper bowl (lathe), outer + inner wall, rim bead, bottom vent ──
  const ktG = K.group("kettle"); rootG.add(ktG);
  const prof = [];
  const NP = 26;
  for (let i = 0; i <= NP; i++) { const f = i / NP; const y = BOT + (TOP - BOT) * f; prof.push(new THREE.Vector2(Math.max(0.012, bowlR(y)), y)); }
  const outerPts = [new THREE.Vector2(0.0, BOT - 0.004), new THREE.Vector2(0.03, BOT - 0.002), ...prof, new THREE.Vector2(R + 0.006, TOP + 0.002)];
  const kettle = own(K, "kettle", new THREE.Mesh(new THREE.LatheGeometry(outerPts, 72), copper), ktG);
  const innerPts = prof.map((p) => new THREE.Vector2(Math.max(0.004, p.x - 0.004), p.y)).reverse();
  innerPts.push(new THREE.Vector2(0, BOT + 0.004));
  own(K, "kettle", new THREE.Mesh(new THREE.LatheGeometry(innerPts, 72), copperIn), ktG);
  // hammer marks: shallow dimples on the bowl surface
  const dimpleGeo = new THREE.SphereGeometry(0.0065, 8, 6);
  for (let row = 0; row < 7; row++) {
    const y = BOT + 0.035 + row * 0.036, rr = bowlR(y) + 0.0008;
    const n = Math.max(8, Math.round(rr * 150));
    for (let k = 0; k < n; k++) {
      const a = (k / n) * TAU + row * 0.21;
      const d = own(K, "kettle", new THREE.Mesh(dimpleGeo, copper), ktG);
      d.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr); d.scale.set(1, 0.8, 0.35);
      d.lookAt(0, y - (TOP - BOT) * 0.25, 0);
    }
  }
  const rimRing = own(K, "kettle", new THREE.Mesh(new THREE.TorusGeometry(R + 0.004, 0.005, 10, 72), copper), ktG); rimRing.rotation.x = Math.PI / 2; rimRing.position.y = TOP;
  const vent = own(K, "kettle", new THREE.Mesh(cyl(0.011, 0.014, 20, 0.009, true), copper), ktG); vent.position.y = BOT - 0.008;
  const ventHole = own(K, "kettle", new THREE.Mesh(cyl(0.007, 0.003, 20), black), ktG); ventHole.position.y = BOT - 0.004;
  // bowl suspension brackets: 6 cast brackets bolted to the bowl wall, resting on the ring frame
  const SUSY = 0.0;
  for (let i = 0; i < NT; i++) {
    const a = ang(i) + Math.PI / NT;
    const rb = bowlR(SUSY + 0.02);
    const br = own(K, "kettle", new THREE.Mesh(box(0.05, 0.03, 0.018), castIron), ktG);
    br.position.set(Math.cos(a) * (rb + 0.022), SUSY + 0.012, Math.sin(a) * (rb + 0.022)); br.rotation.y = -a;
    const pad = own(K, "kettle", new THREE.Mesh(box(0.03, 0.012, 0.022), castIron), ktG);
    pad.position.set(Math.cos(a) * (rb + 0.004), SUSY + 0.03, Math.sin(a) * (rb + 0.004)); pad.rotation.y = -a;
    const bolt = own(K, "kettle", new THREE.Mesh(cyl(0.0035, 0.006, 6), steel), ktG);
    bolt.position.set(Math.cos(a) * (rb + 0.012), SUSY + 0.037, Math.sin(a) * (rb + 0.012));
  }
  const airRings = [];
  for (let i = 0; i < 3; i++) { const a = glow(ktG, new THREE.TorusGeometry(0.1 - i * 0.02, 0.003, 6, 40), 0x38bdf8, 0); a.rotation.x = Math.PI / 2; a.position.y = 0.0 - i * 0.045; airRings.push(a); }

  // ── 2. drumhead: translucent calfskin/Mylar head tucked over the rim ──
  const hdG = K.group("drumhead"); rootG.add(hdG);
  const headGeo = new THREE.CircleGeometry(R + 0.006, 72); headGeo.rotateX(-Math.PI / 2);
  const headPos = headGeo.attributes.position;
  const head0 = Float32Array.from(headPos.array);
  const head = own(K, "drumhead", new THREE.Mesh(headGeo, skin), hdG); head.position.y = TOP + 0.004;
  const skirt = own(K, "drumhead", new THREE.Mesh(cyl(R + 0.007, 0.022, 72, R + 0.007, true), skin), hdG); skirt.position.y = TOP - 0.007;
  const HIT = [0.1, 0.04];
  const headWaves = [];
  for (let i = 0; i < 3; i++) { const w = glow(hdG, new THREE.RingGeometry(0.03, 0.034, 40), 0xfbbf24, 0); w.rotation.x = -Math.PI / 2; w.position.set(HIT[0], TOP + 0.012, HIT[1]); headWaves.push(w); }

  // ── 3. counterhoop: heavy steel counterhoop + flesh hoop, 6 tension lugs ──
  const chG = K.group("counterhoop"); rootG.add(chG);
  const hoopGrp = new THREE.Group(); chG.add(hoopGrp);
  const hoop = own(K, "counterhoop", new THREE.Mesh(new THREE.TorusGeometry(R + 0.013, 0.0085, 10, 72), chrome), hoopGrp); hoop.rotation.x = Math.PI / 2; hoop.position.y = TOP + 0.006;
  const hoopBand = own(K, "counterhoop", new THREE.Mesh(cyl(R + 0.02, 0.016, 72, R + 0.02, true), chrome), hoopGrp); hoopBand.position.y = TOP - 0.002;
  const flesh = own(K, "counterhoop", new THREE.Mesh(new THREE.TorusGeometry(R + 0.006, 0.004, 8, 72), K.mat("counterhoop", "dark")), hoopGrp); flesh.rotation.x = Math.PI / 2; flesh.position.y = TOP - 0.012;
  for (let i = 0; i < NT; i++) {
    const a = ang(i);
    const lug = own(K, "counterhoop", new THREE.Mesh(rbox(0.03, 0.016, 0.03, 0.004), castIron), hoopGrp);
    lug.position.set(Math.cos(a) * RR, TOP - 0.004, Math.sin(a) * RR); lug.rotation.y = -a;
    const boss = own(K, "counterhoop", new THREE.Mesh(cyl(0.009, 0.012, 12), chrome), hoopGrp);
    boss.position.set(Math.cos(a) * RR, TOP + 0.006, Math.sin(a) * RR);
  }

  // ── 4. tensionRods: 6 T-handle fine-tuning rods from the lugs down to the spider ring ──
  const trG = K.group("tensionRods"); rootG.add(trG);
  const rods = [];
  const SPY = -0.215;  // spider ring height
  for (let i = 0; i < NT; i++) {
    const a = ang(i), x = Math.cos(a) * RR, z = Math.sin(a) * RR;
    const rodM = own(K, "tensionRods", new THREE.Mesh(cyl(0.0038, TOP - 0.012 - SPY, 10), chrome), trG); rodM.position.set(x, (TOP - 0.012 + SPY) / 2, z);
    // threaded upper section
    for (let k = 0; k < 7; k++) { const th = own(K, "tensionRods", new THREE.Mesh(new THREE.TorusGeometry(0.0042, 0.0009, 5, 12), chrome), trG); th.rotation.x = Math.PI / 2; th.position.set(x, TOP - 0.02 - k * 0.006, z); }
    // T-handle: boss + cross bar + two ball ends
    const tGrp = new THREE.Group(); tGrp.position.set(x, TOP + 0.02, z); trG.add(tGrp);
    own(K, "tensionRods", new THREE.Mesh(cyl(0.0075, 0.016, 12), brass), tGrp);
    const tb = own(K, "tensionRods", new THREE.Mesh(cyl(0.0032, 0.05, 8), brass), tGrp); tb.rotation.z = Math.PI / 2; tb.rotation.y = -a; tb.position.y = 0.008;
    [-1, 1].forEach((s) => { const ball = own(K, "tensionRods", new THREE.Mesh(new THREE.SphereGeometry(0.0055, 10, 8), brass), tGrp); ball.position.set(Math.cos(a + Math.PI / 2) * s * 0.026, 0.008, Math.sin(a + Math.PI / 2) * s * 0.026); });
    const nut = tGrp;
    // lower clevis where the rod meets the spider ring
    const cl = own(K, "tensionRods", new THREE.Mesh(cyl(0.007, 0.014, 10), castIron), trG); cl.position.set(x, SPY + 0.004, z);
    rods.push({ rodM, nut, x, z });
  }

  // ── 5. spider: central hub, 6 radial struts and outer ring under the bowl ──
  const spG = K.group("spider"); rootG.add(spG);
  const spider = new THREE.Group(); spG.add(spider);
  const hub = own(K, "spider", new THREE.Mesh(lathe([[0, -0.016], [0.03, -0.016], [0.032, -0.006], [0.026, 0.012], [0.012, 0.018], [0, 0.018]], 28), castIron), spider); hub.position.y = SPY;
  const ring = own(K, "spider", new THREE.Mesh(new THREE.TorusGeometry(RR, 0.006, 8, 72), K.mat("spider", "steel")), spider); ring.rotation.x = Math.PI / 2; ring.position.y = SPY;
  for (let i = 0; i < NT; i++) {
    const a = ang(i);
    rod(spider, K, "spider", [Math.cos(a) * 0.028, SPY, Math.sin(a) * 0.028], [Math.cos(a) * RR, SPY, Math.sin(a) * RR], 0.005, K.mat("spider", "steel"), 8, 0.0042);
    const boss = own(K, "spider", new THREE.Mesh(cyl(0.009, 0.012, 10), castIron), spider); boss.position.set(Math.cos(a) * RR, SPY, Math.sin(a) * RR);
  }
  const spiderGlow = glow(spider, new THREE.TorusGeometry(RR + 0.004, 0.004, 6, 48), 0xa855f7, 0); spiderGlow.rotation.x = Math.PI / 2; spiderGlow.position.y = SPY;

  // ── 6. pedal: cutaway base housing, cast-iron balanced-action pedal, central pull rod, pitch gauge ──
  const pdG = K.group("pedal"); rootG.add(pdG);
  const BASEY = -0.345;
  // base housing: back half shell (front cut away) on the lower ring
  const shell = own(K, "pedal", new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.1, 40, 1, true, Math.PI * 0.95, Math.PI * 1.1), castIron), pdG); shell.position.y = BASEY + 0.055;
  const shellIn = own(K, "pedal", new THREE.Mesh(new THREE.CylinderGeometry(0.096, 0.106, 0.098, 40, 1, true, Math.PI * 0.95, Math.PI * 1.1), dark), pdG); shellIn.position.y = BASEY + 0.055; shellIn.material = new THREE.MeshPhysicalMaterial({ color: 0x4a4e57, metalness: 0.6, roughness: 0.6, side: THREE.BackSide });
  const basePlate = own(K, "pedal", new THREE.Mesh(cyl(0.11, 0.008, 40), castIron), pdG); basePlate.position.y = BASEY + 0.004;
  const cutRim = [-1, 1].map((s) => { const a = Math.PI * 0.95 + (s < 0 ? 0 : Math.PI * 1.1); const e = own(K, "pedal", new THREE.Mesh(box(0.008, 0.1, 0.012), steel), pdG); e.position.set(Math.sin(a) * 0.104, BASEY + 0.055, Math.cos(a) * 0.104); return e; });
  // central column guide from housing up toward the spider hub
  const guide = own(K, "pedal", new THREE.Mesh(cyl(0.014, 0.06, 20, 0.014, true), castIron), pdG); guide.position.y = BASEY + 0.12;
  // central pull rod: spider hub -> pedal lever
  const pullRod = own(K, "pedal", new THREE.Mesh(cyl(0.006, 0.13, 12), K.mat("pedal", "steel")), pdG); pullRod.position.y = SPY - 0.065;
  // pedal pivot shaft across the housing, lever arm inside, foot plate outside at the front
  const pedalPiv = new THREE.Group(); pedalPiv.position.set(0.0, BASEY + 0.035, 0.0); pdG.add(pedalPiv);
  const lever = own(K, "pedal", new THREE.Mesh(rbox(0.022, 0.014, 0.2, 0.005), castIron), pedalPiv); lever.position.set(0, 0, 0.1);
  const pedal = own(K, "pedal", new THREE.Mesh(rbox(0.085, 0.012, 0.15, 0.006), castIron), pedalPiv); pedal.position.set(0, 0.004, 0.25);
  [-0.03, -0.015, 0, 0.015, 0.03].forEach((x) => { const g = own(K, "pedal", new THREE.Mesh(box(0.004, 0.003, 0.13), K.mat("pedal", "dark")), pedalPiv); g.position.set(x, 0.011, 0.25); });
  const heel = own(K, "pedal", new THREE.Mesh(rbox(0.085, 0.02, 0.012, 0.004), castIron), pedalPiv); heel.position.set(0, 0.012, 0.18);
  // link between pull rod bottom and lever
  const link = own(K, "pedal", new THREE.Mesh(box(0.012, 0.05, 0.012), K.mat("pedal", "steel")), pdG); link.position.set(0, SPY - 0.13, 0.0);
  const ax = own(K, "pedal", new THREE.Mesh(cyl(0.007, 0.2, 12), K.mat("pedal", "steel")), pdG); ax.rotation.z = Math.PI / 2; ax.position.set(0, BASEY + 0.035, 0.0);
  [-1, 1].forEach((s) => { const br = own(K, "pedal", new THREE.Mesh(box(0.012, 0.05, 0.03), castIron), pdG); br.position.set(s * 0.085, BASEY + 0.03, 0.0); });
  const foot = own(K, "pedal", new THREE.Mesh(rbox(0.05, 0.012, 0.06, 0.005), black), pedalPiv); foot.position.set(0.0, 0.016, 0.27);
  // clutch / ratchet sector for the balanced action, on the pivot shaft
  const ratchet = own(K, "pedal", new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.005, 6, 24, Math.PI), steel), pdG); ratchet.position.set(0.06, BASEY + 0.035, 0.0); ratchet.rotation.y = Math.PI / 2;
  // mechanical tuning pitch gauge: plate on the front-right of the ring, pointer linked to the counterhoop
  const GX = 0.2, GZ = 0.2;
  const gaugePost = own(K, "pedal", new THREE.Mesh(cyl(0.004, 0.17, 8), steel), pdG); gaugePost.position.set(GX, TOP - 0.07, GZ);
  const gaugePlate = own(K, "pedal", new THREE.Mesh(rbox(0.05, 0.11, 0.004, 0.004), new THREE.MeshPhysicalMaterial({ color: 0xf4efe2, roughness: 0.6 })), pdG);
  gaugePlate.position.set(GX, TOP - 0.02, GZ + 0.004); gaugePlate.rotation.y = Math.PI / 4;
  for (let k = 0; k < 7; k++) { const tk = own(K, "pedal", new THREE.Mesh(box(0.012, 0.0015, 0.001), black), pdG); tk.position.set(GX + 0.012, TOP - 0.065 + k * 0.015, GZ + 0.0165); tk.rotation.y = Math.PI / 4; }
  const gaugePiv = new THREE.Group(); gaugePiv.position.set(GX, TOP - 0.07, GZ + 0.008); gaugePiv.rotation.y = Math.PI / 4; pdG.add(gaugePiv);
  const pointer = own(K, "pedal", new THREE.Mesh(box(0.003, 0.075, 0.0015), K.mat("pedal", "red")), gaugePiv); pointer.position.y = 0.037;
  const gLink = rod(pdG, K, "pedal", [GX, TOP - 0.07, GZ], [Math.cos(ang(0)) * RR, TOP - 0.01, Math.sin(ang(0)) * RR], 0.0022, steel, 6);

  // ── 7. balanceSpring: helical balance-tension spring beside the pull rod ──
  const bsG = K.group("balanceSpring"); rootG.add(bsG);
  const SPX = -0.055;
  const spring = own(K, "balanceSpring", new THREE.Mesh(helix(0.017, 0.1, 11, 0.0032), K.mat("balanceSpring", "steel")), bsG); spring.position.set(SPX, BASEY + 0.012, -0.02);
  const springTop = own(K, "balanceSpring", new THREE.Mesh(cyl(0.02, 0.006, 16), K.mat("balanceSpring", "brass")), bsG); springTop.position.set(SPX, BASEY + 0.116, -0.02);
  const springBot = own(K, "balanceSpring", new THREE.Mesh(cyl(0.02, 0.006, 16), K.mat("balanceSpring", "brass")), bsG); springBot.position.set(SPX, BASEY + 0.008, -0.02);
  // spring anchor bracket from the housing wall to the top seat, and lower hook to the pedal lever
  rod(bsG, K, "balanceSpring", [-0.1, BASEY + 0.1, -0.02], [SPX, BASEY + 0.116, -0.02], 0.004, castIron, 8);
  rod(bsG, K, "balanceSpring", [SPX, BASEY + 0.008, -0.02], [0.0, BASEY + 0.035, -0.02], 0.003, steel, 8);
  const adjNut = own(K, "balanceSpring", new THREE.Mesh(cyl(0.009, 0.012, 6), brass), bsG); adjNut.position.set(SPX, BASEY + 0.126, -0.02);
  const springGlow = glow(bsG, new THREE.CylinderGeometry(0.024, 0.024, 0.1, 16, 1, true), 0x22c55e, 0); springGlow.position.set(SPX, BASEY + 0.062, -0.02);

  // ── 8. frame: tubular steel ring frame, 6 legs with radial struts, locking casters, mallet tray & mallets ──
  const frG = K.group("frame"); rootG.add(frG);
  const RINGR = 0.262, RINGY = SUSY - 0.012, LOWR = 0.25, LOWY = BASEY;
  const upRing = own(K, "frame", new THREE.Mesh(new THREE.TorusGeometry(RINGR, 0.009, 12, 80), steel), frG); upRing.rotation.x = Math.PI / 2; upRing.position.y = RINGY;
  const lowRing = own(K, "frame", new THREE.Mesh(new THREE.TorusGeometry(LOWR, 0.008, 12, 80), steel), frG); lowRing.rotation.x = Math.PI / 2; lowRing.position.y = LOWY;
  for (let i = 0; i < NT; i++) {
    const a = ang(i) + Math.PI / NT;
    const x1 = Math.cos(a) * RINGR, z1 = Math.sin(a) * RINGR, x0 = Math.cos(a) * LOWR, z0 = Math.sin(a) * LOWR;
    rod(frG, K, "frame", [x0, LOWY, z0], [x1, RINGY, z1], 0.0075, steel, 10);
    const collar = own(K, "frame", new THREE.Mesh(cyl(0.011, 0.016, 12), dark), frG); collar.position.set(x1, RINGY, z1); collar.rotation.z = Math.PI / 2; collar.rotation.y = -a;
    // 6 radial struts on the base: lower ring -> central housing
    rod(frG, K, "frame", [Math.cos(a) * 0.1, LOWY, Math.sin(a) * 0.1], [x0, LOWY, z0], 0.006, steel, 8);
    // locking caster: stem, fork, wheel, lock lever
    const stem = own(K, "frame", new THREE.Mesh(cyl(0.006, 0.02, 10), steel), frG); stem.position.set(x0, LOWY - 0.012, z0);
    const fork = own(K, "frame", new THREE.Mesh(box(0.026, 0.018, 0.012), dark), frG); fork.position.set(x0, LOWY - 0.026, z0); fork.rotation.y = -a;
    const wheel = own(K, "frame", new THREE.Mesh(cyl(0.019, 0.012, 20), black), frG);
    wheel.position.set(x0, LOWY - 0.036, z0); wheel.rotation.x = Math.PI / 2; wheel.rotation.z = -a;
    const hubc = own(K, "frame", new THREE.Mesh(cyl(0.005, 0.016, 10), steel), frG); hubc.position.copy(wheel.position); hubc.rotation.copy(wheel.rotation);
    const lock = own(K, "frame", new THREE.Mesh(box(0.006, 0.004, 0.022), K.mat("frame", "red")), frG); lock.position.set(x0 + Math.cos(a) * 0.012, LOWY - 0.02, z0 + Math.sin(a) * 0.012); lock.rotation.y = -a;
  }
  // mallet tray on the right side of the ring, holding the spare mallet
  const trayA = 0.0;
  const tray = own(K, "frame", new THREE.Mesh(rbox(0.07, 0.006, 0.2, 0.003), dark), frG); tray.position.set(RINGR + 0.03, RINGY - 0.004, 0.0);
  rod(frG, K, "frame", [RINGR - 0.005, RINGY, 0.06], [RINGR + 0.06, RINGY - 0.004, 0.06], 0.003, steel, 6);
  rod(frG, K, "frame", [RINGR - 0.005, RINGY, -0.06], [RINGR + 0.06, RINGY - 0.004, -0.06], 0.003, steel, 6);
  const spare = own(K, "frame", new THREE.Mesh(cyl(0.0038, 0.2, 10, 0.0032), bamboo), frG); spare.rotation.x = Math.PI / 2; spare.position.set(RINGR + 0.03, RINGY + 0.012, -0.005);
  const spareHead = own(K, "frame", new THREE.Mesh(new THREE.SphereGeometry(0.017, 18, 14), felt), frG); spareHead.scale.set(1, 0.9, 1.15); spareHead.position.set(RINGR + 0.03, RINGY + 0.014, 0.1);
  const spareWrap = own(K, "frame", new THREE.Mesh(cyl(0.006, 0.018, 10), maple), frG); spareWrap.rotation.x = Math.PI / 2; spareWrap.position.set(RINGR + 0.03, RINGY + 0.012, 0.082);
  // striking mallet: maple shaft + felt core head, resting on the head at the strike point
  const malletPiv = new THREE.Group(); malletPiv.position.set(-0.07, TOP + 0.022, 0.08); frG.add(malletPiv);
  const mhead = own(K, "frame", new THREE.Mesh(new THREE.SphereGeometry(0.018, 20, 14), felt), malletPiv); mhead.scale.set(1, 0.92, 1.1);
  const mDir = new THREE.Vector3(-0.55, 0.14, 0.82).normalize();
  const mstick = own(K, "frame", new THREE.Mesh(cyl(0.0036, 0.24, 10, 0.003), maple), malletPiv); mstick.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), mDir); mstick.position.copy(mDir).multiplyScalar(0.125).add(new THREE.Vector3(0, 0.004, 0));
  const mbutt = own(K, "frame", new THREE.Mesh(new THREE.SphereGeometry(0.0045, 10, 8), maple), malletPiv); mbutt.position.copy(mDir).multiplyScalar(0.245).add(new THREE.Vector3(0, 0.004, 0));

  const lb = [
    mkLabel25(K.root, "MALLET STRIKES OFF-CENTRE", "#fb7185", 0.0, 0.34, 0.05, 0.22),
    mkLabel25(K.root, "HEAD & BOWL AIR RESONATE", "#38bdf8", 0.0, 0.34, 0.05, 0.22),
    mkLabel25(K.root, "TOE DOWN ON THE PEDAL", "#f59e0b", 0.0, 0.34, 0.05, 0.2),
    mkLabel25(K.root, "SPRING BALANCES HEAD TENSION", "#22c55e", 0.0, 0.34, 0.05, 0.23),
    mkLabel25(K.root, "SPIDER PULLS THE RODS", "#a855f7", 0.0, 0.34, 0.05, 0.21),
    mkLabel25(K.root, "TIGHTER HEAD = HIGHER PITCH", "#fbbf24", 0.0, 0.34, 0.05, 0.23),
  ];

  const hud = makeTimpaniHud();
  const CAMS = [
    [[0.0, -0.1, 0.0], 0.5, [0.35, 0.42, 0.84]],
    [[0.0, -0.1, 0.0], 0.5, [0.3, 0.3, 0.9]],
    [[0.0, -0.11, 0.03], 0.52, [0.4, 0.28, 0.87]],
    [[-0.02, -0.12, 0.02], 0.52, [-0.45, 0.25, 0.86]],
    [[0.0, -0.11, 0.0], 0.52, [0.35, 0.12, 0.93]],
    [[0.0, -0.1, 0.0], 0.54, [-0.3, 0.38, 0.87]],
  ];

  return {
    K, closeup: "spider", closeDir: [0.6, -0.4, 2.2], steps: TIMPANI_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      kettle: [0, 0, -0.05], drumhead: [0, 0.07, 0], counterhoop: [0, 0.045, 0], tensionRods: [0.05, 0, 0.03],
      spider: [0, -0.06, 0], pedal: [0, -0.03, 0.07], balanceSpring: [-0.06, -0.03, 0], frame: [0, -0.08, -0.02],
    },
    animate(t) {
      const p = t % TIMPANI_T, S = timpaniState(p), ph = S.ph;
      malletPiv.rotation.x = -(1 - S.strike) * 0.35;
      const amp = S.vib * 0.012;
      for (let i = 0; i < headPos.count; i++) {
        const x = head0[i * 3], z = head0[i * 3 + 2], r = Math.min(1, Math.hypot(x, z) / (R + 0.006));
        headPos.array[i * 3 + 1] = amp * Math.cos(r * Math.PI / 2) * Math.sin(t * 38) * (1 - 0.4 * x / R);
      }
      headPos.needsUpdate = true;
      headGeo.computeVertexNormals();
      headWaves.forEach((w, i) => { const k = (t * 1.2 + i * 0.33) % 1; w.material.opacity = S.vib * (1 - k) * 0.8; w.scale.setScalar(1 + k * 4); });
      airRings.forEach((a, i) => { a.material.opacity = S.vib * (0.25 + 0.25 * Math.abs(Math.sin(t * 8 + i))); a.scale.setScalar(1 + 0.05 * Math.sin(t * 10 + i)); });
      const tens = S.tension;
      pedalPiv.rotation.x = -0.12 + tens * 0.24;
      foot.position.y = 0.016 - (ph === 2 ? 0.002 * Math.abs(Math.sin(t * 3)) : 0);
      spider.position.y = -tens * 0.012;
      hoopGrp.position.y = -tens * 0.003;
      rods.forEach(({ rodM, nut }) => { rodM.scale.y = 1 - tens * 0.01; nut.position.y = TOP + 0.02 - tens * 0.003; });
      pullRod.position.y = SPY - 0.065 - tens * 0.006;
      spring.scale.y = 1 - tens * 0.12;
      springGlow.material.opacity = (ph === 3 ? 0.45 : 0.1) * (0.6 + 0.4 * tens);
      spiderGlow.material.opacity = ph === 4 ? 0.8 : 0.0;
      gaugePiv.rotation.z = 0.6 - tens * 1.2;
      fadeLb25(lb, ph); fitLabels25(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #99 馬林巴木琴 Concert Marimba (arch-undercut rosewood bars, nodal suspension & closed resonators) — v58 authentic rebuild
// ═══════════════════════════════════════════════════════════════════════════════
export function buildMarimba() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0.0, 0.0, 0); rootG.rotation.y = -0.22; rootG.scale.setScalar(1.0); K.root.add(rootG);

  const rosewood = new THREE.MeshPhysicalMaterial({ color: 0x6b2f1c, roughness: 0.3, clearcoat: 0.75 });
  const rosewoodDk = new THREE.MeshPhysicalMaterial({ color: 0x552414, roughness: 0.3, clearcoat: 0.75 });
  const roseCut = new THREE.MeshPhysicalMaterial({ color: 0x8a4528, roughness: 0.35, clearcoat: 0.6 });
  const frameWood = new THREE.MeshPhysicalMaterial({ color: 0x2e1b12, roughness: 0.38, clearcoat: 0.55 });
  const alu = new THREE.MeshPhysicalMaterial({ color: 0xd8c27a, metalness: 0.95, roughness: 0.28 });
  const aluIn = new THREE.MeshPhysicalMaterial({ color: 0x9c8a4e, metalness: 0.8, roughness: 0.4, side: THREE.BackSide });
  const cordMat = new THREE.MeshPhysicalMaterial({ color: 0x1c1c1c, roughness: 0.85 });
  const yarn = new THREE.MeshPhysicalMaterial({ color: 0x3b82f6, roughness: 0.98 });
  const yarn2 = new THREE.MeshPhysicalMaterial({ color: 0xef4444, roughness: 0.98 });
  const rattan = new THREE.MeshPhysicalMaterial({ color: 0xd9b77a, roughness: 0.5 });
  const steel = K.mat("frame", "steel");
  const dark = K.mat("frame", "dark");
  const brass = K.mat("cordPosts", "brass");

  const NN = 18, BW = 0.03, GAP = 0.005;
  const barX = (i) => (i - (NN - 1) / 2) * (BW + GAP);
  const barLen = (i) => 0.34 - i * 0.0095;          // long bass bars on the left
  const barTh = 0.01;
  const YB = 0.1;                                    // top of the bars
  const ZN = 0.03;                                   // natural row centre z
  const ZA = -0.1;                                   // accidental row centre z
  const barGeo = (len, arch, w) => {
    const pts = [[-len / 2, 0], [len / 2, 0], [len / 2, -barTh], [len * 0.36, -barTh]];
    for (let k = 0; k <= 20; k++) { const f = k / 20; const x = len * 0.36 - f * len * 0.72; pts.push([x, -barTh + arch * Math.sin(f * Math.PI)]); }
    pts.push([-len * 0.36, -barTh], [-len / 2, -barTh]);
    const s = polyShape(pts.map(([x, y]) => [x, y]));
    const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelThickness: 0.0012, bevelSize: 0.0012, bevelSegments: 1 });
    g.translate(0, 0, -w / 2); return g;
  };
  const XE = barX(NN - 1) + 0.055;   // end cheek centre

  // ── 1. naturalBars: lower row of graduated rosewood bars with arched undercuts ──
  const nbG = K.group("naturalBars"); rootG.add(nbG);
  const bars = [];
  for (let i = 0; i < NN; i++) {
    const len = barLen(i), arch = barTh * 0.72;
    const m = own(K, "naturalBars", new THREE.Mesh(barGeo(len, arch, BW - 0.005), rosewood), nbG);
    m.rotation.y = Math.PI / 2;
    m.position.set(barX(i), YB, ZN);
    bars.push({ m, x: barX(i), len, row: 0 });
  }
  // cutaway display: the underside arch is visible from the front because bars are thin; add a slight front chamfer line via edge is implicit

  // ── 2. accidentalBars: raised upper row (groups of 2 and 3) ──
  const abG = K.group("accidentalBars"); rootG.add(abG);
  const acc = [];
  const YACC = YB + 0.042;
  for (let i = 0; i < NN - 1; i++) {
    if (i % 7 === 2 || i % 7 === 6) continue;
    const len = barLen(i) * 0.9;
    const m = own(K, "accidentalBars", new THREE.Mesh(barGeo(len, barTh * 0.7, BW - 0.007), rosewoodDk), abG);
    m.rotation.y = Math.PI / 2; m.position.set(barX(i) + (BW + GAP) / 2, YACC, ZA);
    acc.push({ m, x: barX(i) + (BW + GAP) / 2, len });
  }

  // ── 3. nodalCord: braided cords threaded through the bars at their vibration nodes ──
  const ncG = K.group("nodalCord"); rootG.add(ncG);
  const NODE = 0.224;
  const XL0 = barX(0) - 0.035, XL1 = barX(NN - 1) + 0.035;
  const natNodeZ = (i, s) => ZN + s * NODE * barLen(i);
  const accNodeZ = (len, s) => ZA + s * NODE * len;
  // braided cord: 3 strands twisted along x
  const braid = (ptsZ, y, r = 0.0013) => {
    for (let k = 0; k < 3; k++) {
      const pts = [];
      for (let j = 0; j <= 80; j++) {
        const f = j / 80, x = XL0 + (XL1 - XL0) * f, a = f * 80 * 0.9 + (k / 3) * TAU;
        pts.push([x, y + Math.sin(a) * r * 1.2, ptsZ(f) + Math.cos(a) * r * 1.2]);
      }
      own(K, "nodalCord", new THREE.Mesh(tube(pts, r, 160), cordMat), ncG);
    }
  };
  const natCurve = (s) => {
    const zs = []; for (let i = 0; i < NN; i++) zs.push(natNodeZ(i, s));
    return (f) => { const u = f * (NN - 1); const i = Math.min(NN - 2, Math.floor(u)); return zs[i] + (zs[i + 1] - zs[i]) * (u - i); };
  };
  const cordY = YB - barTh * 0.5;
  [-1, 1].forEach((s) => braid(natCurve(s), cordY));
  const accCurve = (s) => {
    const zs = acc.map((b) => accNodeZ(b.len, s));
    return (f) => { const u = f * (zs.length - 1); const i = Math.min(zs.length - 2, Math.floor(u)); return zs[i] + (zs[i + 1] - zs[i]) * (u - i); };
  };
  [-1, 1].forEach((s) => braid(accCurve(s), YACC - barTh * 0.5));
  // cord holes through each bar at the nodes + rubber spacers between bars
  for (let i = 0; i < NN; i++) {
    [-1, 1].forEach((s) => {
      const z = natNodeZ(i, s);
      const hole = own(K, "nodalCord", new THREE.Mesh(cyl(0.0022, BW - 0.004, 8), K.mat("nodalCord", "dark")), ncG); hole.rotation.z = Math.PI / 2; hole.position.set(barX(i), cordY, z);
      if (i < NN - 1) { const sp = own(K, "nodalCord", new THREE.Mesh(cyl(0.0042, GAP + 0.002, 8), K.mat("nodalCord", "dark")), ncG); sp.rotation.z = Math.PI / 2; sp.position.set(barX(i) + (BW + GAP) / 2, cordY, z); }
    });
  }
  acc.forEach((b, j) => {
    [-1, 1].forEach((s) => { const hole = own(K, "nodalCord", new THREE.Mesh(cyl(0.0022, BW - 0.006, 8), K.mat("nodalCord", "dark")), ncG); hole.rotation.z = Math.PI / 2; hole.position.set(b.x, YACC - barTh * 0.5, accNodeZ(b.len, s)); });
  });
  const nodeGlow = [];
  for (let i = 0; i < 2; i++) { const g = glow(ncG, new THREE.SphereGeometry(0.006, 10, 10), 0x22c55e, 0); nodeGlow.push(g); }

  // ── 8. cordPosts: brass support posts holding the cords at the nodal lines, end tension posts ──
  const cpG = K.group("cordPosts"); rootG.add(cpG);
  const railTopN = YB - 0.05;  // top of support rail
  for (let i = 0; i <= NN; i += 3) {
    const x = i === NN ? barX(NN - 1) + (BW + GAP) / 2 : barX(i) - (BW + GAP) / 2;
    const ii = Math.min(NN - 1, i);
    [-1, 1].forEach((s) => {
      const z = natNodeZ(ii, s);
      const post = own(K, "cordPosts", new THREE.Mesh(cyl(0.0028, cordY - railTopN, 8), brass), cpG); post.position.set(x, (cordY + railTopN) / 2, z);
      const knob = own(K, "cordPosts", new THREE.Mesh(new THREE.SphereGeometry(0.0042, 10, 8), brass), cpG); knob.position.set(x, cordY - 0.004, z);
    });
  }
  for (let j = 0; j <= acc.length; j += 3) {
    const b = acc[Math.min(acc.length - 1, j)];
    const x = b.x + (j === acc.length ? (BW + GAP) / 2 : -(BW + GAP) / 2);
    [-1, 1].forEach((s) => {
      const z = accNodeZ(b.len, s);
      const post = own(K, "cordPosts", new THREE.Mesh(cyl(0.0028, (YACC - barTh * 0.5) - railTopN, 8), brass), cpG); post.position.set(x, ((YACC - barTh * 0.5) + railTopN) / 2, z);
    });
  }
  // end tension posts on the cheeks
  [-1, 1].forEach((sd) => {
    const x = sd < 0 ? XL0 - 0.004 : XL1 + 0.004;
    [-1, 1].forEach((s) => {
      const p1 = own(K, "cordPosts", new THREE.Mesh(cyl(0.004, 0.05, 10), brass), cpG); p1.position.set(x, cordY - 0.02, natNodeZ(sd < 0 ? 0 : NN - 1, s));
      const k1 = own(K, "cordPosts", new THREE.Mesh(cyl(0.007, 0.007, 12), brass), cpG); k1.rotation.z = Math.PI / 2; k1.position.set(x + sd * 0.006, cordY, natNodeZ(sd < 0 ? 0 : NN - 1, s));
      const p2 = own(K, "cordPosts", new THREE.Mesh(cyl(0.004, 0.085, 10), brass), cpG); p2.position.set(x, YACC - 0.04, accNodeZ(acc[sd < 0 ? 0 : acc.length - 1].len, s));
    });
  });

  // ── 4. resonators: graduated brass closed-pipe tubes hanging under each bar ──
  const rsG = K.group("resonators"); rootG.add(rsG);
  const res = [];
  const RTOP = YB - 0.055;
  const CUT = 3;
  for (let i = 0; i < NN; i++) {
    const len = 0.5 - i * 0.02, r = 0.0155 - i * 0.00025;
    let tp;
    if (i === CUT) {
      const g = new THREE.CylinderGeometry(r, r, len, 28, 1, true, Math.PI * 0.55, Math.PI * 1.45);
      tp = own(K, "resonators", new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: 0xd8c27a, metalness: 0.95, roughness: 0.28, side: THREE.DoubleSide })), rsG);
      const gi = new THREE.CylinderGeometry(r - 0.0012, r - 0.0012, len - 0.002, 28, 1, true, Math.PI * 0.55, Math.PI * 1.45);
      own(K, "resonators", new THREE.Mesh(gi, aluIn), rsG).position.set(barX(i), RTOP - len / 2, ZN);
      // cut edges
      [Math.PI * 0.55, Math.PI * 2.0].forEach((th) => { const e = own(K, "resonators", new THREE.Mesh(box(0.0015, len, 0.0015), alu), rsG); e.position.set(barX(i) + Math.sin(th) * r, RTOP - len / 2, ZN + Math.cos(th) * r); });
    } else {
      tp = own(K, "resonators", new THREE.Mesh(cyl(r, len, 22, r, true), alu), rsG);
    }
    tp.position.set(barX(i), RTOP - len / 2, ZN);
    // top collar and hanging bracket to the resonator rail
    const col = own(K, "resonators", new THREE.Mesh(new THREE.TorusGeometry(r + 0.001, 0.0018, 6, 24), alu), rsG); col.rotation.x = Math.PI / 2; col.position.set(barX(i), RTOP - 0.004, ZN);
    const hang = own(K, "resonators", new THREE.Mesh(box(0.004, 0.02, 0.004), dark), rsG); hang.position.set(barX(i), RTOP + 0.008, ZN - r - 0.002);
    res.push({ tp, len, x: barX(i), r });
  }
  // accidental resonators (smaller row behind)
  acc.forEach((b, j) => {
    const len = 0.3 - j * 0.011, r = 0.011;
    const tp = own(K, "resonators", new THREE.Mesh(cyl(r, len, 18, r, true), alu), rsG); tp.position.set(b.x, RTOP - 0.03 - len / 2, ZA + 0.005);
    const hang = own(K, "resonators", new THREE.Mesh(box(0.003, 0.04, 0.003), dark), rsG); hang.position.set(b.x, RTOP - 0.012, ZA + 0.005 - r - 0.002);
  });
  const resGlow = [];
  for (let i = 0; i < NN; i++) { const g = glow(rsG, new THREE.CylinderGeometry(res[i].r * 0.7, res[i].r * 0.7, res[i].len * 0.9, 12, 1, true), 0x38bdf8, 0); g.position.copy(res[i].tp.position); resGlow.push(g); }

  // ── 5. resonatorPlugs: tunable end plugs / stoppers closing each tube ──
  const rpG = K.group("resonatorPlugs"); rootG.add(rpG);
  const plugs = [];
  for (let i = 0; i < NN; i++) {
    const pl = own(K, "resonatorPlugs", new THREE.Mesh(cyl(res[i].r - 0.0015, 0.014, 20), K.mat("resonatorPlugs", "dark")), rpG);
    pl.position.set(barX(i), RTOP - res[i].len + 0.012, ZN);
    const cap = own(K, "resonatorPlugs", new THREE.Mesh(lathe([[0, 0], [res[i].r + 0.0012, 0], [res[i].r + 0.0012, 0.004], [res[i].r * 0.6, 0.008], [0, 0.009]], 22), alu), rpG);
    cap.rotation.x = Math.PI; cap.position.set(barX(i), RTOP - res[i].len + 0.002, ZN);
    const screw = own(K, "resonatorPlugs", new THREE.Mesh(cyl(0.0022, 0.012, 8), steel), rpG); screw.position.set(barX(i), RTOP - res[i].len - 0.01, ZN);
    plugs.push(pl);
  }
  // standing wave inside the cutaway tube
  const waveGlow = glow(rsG, new THREE.CylinderGeometry(res[CUT].r * 0.55, 0.002, res[CUT].len * 0.8, 12, 1, true), 0x38bdf8, 0); waveGlow.position.set(res[CUT].x, RTOP - res[CUT].len * 0.45, ZN);

  // ── 6. frame: wood-and-steel trestle frame, end cheeks, rails, height-adjustable posts, wheeled legs ──
  const frG = K.group("frame"); rootG.add(frG);
  [-1, 1].forEach((s) => {
    const cheek = own(K, "frame", new THREE.Mesh(rbox(0.028, 0.1, 0.44, 0.006), frameWood), frG); cheek.position.set(s * XE, YB - 0.012, -0.03);
    const cap = own(K, "frame", new THREE.Mesh(rbox(0.032, 0.008, 0.445, 0.003), frameWood), frG); cap.position.set(s * XE, YB + 0.04, -0.03);
  });
  // support rails under the nodal lines (naturals) and under accidental posts
  [-1, 1].forEach((s) => {
    const zA = natNodeZ(0, s), zB = natNodeZ(NN - 1, s);
    rod(frG, K, "frame", [-XE, railTopN - 0.008, zA], [XE, railTopN - 0.008, zB], 0.008, frameWood, 8);
  });
  [-1, 1].forEach((s) => {
    const zA = accNodeZ(acc[0].len, s), zB = accNodeZ(acc[acc.length - 1].len, s);
    rod(frG, K, "frame", [-XE, railTopN - 0.008, zA], [XE, railTopN - 0.008, zB], 0.007, frameWood, 8);
  });
  // resonator rails
  [ZN - 0.02, ZA - 0.005].forEach((z, k) => { const rail = own(K, "frame", new THREE.Mesh(box(XE * 2, 0.012, 0.012), frameWood), frG); rail.position.set(0, RTOP + 0.02 - (k ? 0.03 : 0), z - (k ? 0.0 : 0.0)); });
  // height-adjustable side posts: outer wooden sleeve + inner steel tube + clamp knob
  const LEGTOP = YB - 0.062, FLOOR = -0.5;
  [-1, 1].forEach((s) => {
    const legX = s * XE;
    const sleeve = own(K, "frame", new THREE.Mesh(rbox(0.034, 0.2, 0.034, 0.005), frameWood), frG); sleeve.position.set(legX, LEGTOP - 0.1, -0.03);
    const inner = own(K, "frame", new THREE.Mesh(cyl(0.011, 0.26, 14), steel), frG); inner.position.set(legX, LEGTOP - 0.2 - 0.1, -0.03);
    const clamp = own(K, "frame", new THREE.Mesh(cyl(0.009, 0.018, 12), brass), frG); clamp.rotation.z = Math.PI / 2; clamp.position.set(legX + s * 0.024, LEGTOP - 0.19, -0.03);
    const knob = own(K, "frame", new THREE.Mesh(cyl(0.014, 0.006, 6), dark), frG); knob.rotation.z = Math.PI / 2; knob.position.set(legX + s * 0.035, LEGTOP - 0.19, -0.03);
    // trestle feet: two splayed feet with locking casters
    const hub = own(K, "frame", new THREE.Mesh(cyl(0.018, 0.03, 16), dark), frG); hub.position.set(legX, FLOOR + 0.07, -0.03);
    [-1, 1].forEach((q) => {
      rod(frG, K, "frame", [legX, FLOOR + 0.07, -0.03], [legX + s * 0.01, FLOOR + 0.035, -0.03 + q * 0.17], 0.011, frameWood, 8);
      const fork = own(K, "frame", new THREE.Mesh(box(0.012, 0.02, 0.03), dark), frG); fork.position.set(legX + s * 0.01, FLOOR + 0.026, -0.03 + q * 0.17);
      const w = own(K, "frame", new THREE.Mesh(cyl(0.022, 0.012, 18), K.mat("frame", "black")), frG); w.rotation.z = Math.PI / 2; w.position.set(legX + s * 0.01, FLOOR + 0.022, -0.03 + q * 0.17);
      const wh = own(K, "frame", new THREE.Mesh(cyl(0.006, 0.015, 10), steel), frG); wh.rotation.z = Math.PI / 2; wh.position.copy(w.position);
    });
  });
  const stretcher = own(K, "frame", new THREE.Mesh(box(XE * 2, 0.018, 0.018), frameWood), frG); stretcher.position.set(0, FLOOR + 0.2, -0.03);
  [-1, 1].forEach((s) => { rod(frG, K, "frame", [s * XE * 0.55, FLOOR + 0.2, -0.03], [s * XE, LEGTOP - 0.02, -0.03], 0.006, steel, 8); });

  // ── 7. mallets: yarn-wound heads on rattan shafts ──
  const mlG = K.group("mallets"); rootG.add(mlG);
  const mallets = [];
  [-1, 1].forEach((s, k) => {
    const piv = new THREE.Group(); piv.position.set(barX(4) + s * 0.05, YB + 0.017, ZN + 0.03); mlG.add(piv);
    const hd = own(K, "mallets", new THREE.Mesh(new THREE.SphereGeometry(0.015, 18, 14), k ? yarn : yarn2), piv); hd.scale.set(1, 0.95, 1);
    // yarn winding rings
    for (let q = 0; q < 3; q++) { const wr = own(K, "mallets", new THREE.Mesh(new THREE.TorusGeometry(0.0135, 0.0016, 6, 20), k ? yarn : yarn2), piv); wr.rotation.x = Math.PI / 2; wr.position.y = -0.006 + q * 0.006; }
    const shaft = own(K, "mallets", new THREE.Mesh(cyl(0.0028, 0.2, 8, 0.0022), rattan), piv); shaft.rotation.x = Math.PI / 2 - 0.5; shaft.position.set(0, 0.012 + 0.1 * Math.sin(0.5), 0.014 + 0.1 * Math.cos(0.5));
    const wrap = own(K, "mallets", new THREE.Mesh(cyl(0.004, 0.012, 8), k ? yarn : yarn2), piv); wrap.rotation.x = Math.PI / 2 - 0.5; wrap.position.set(0, 0.012 + 0.02 * Math.sin(0.5), 0.014 + 0.02 * Math.cos(0.5));
    mallets.push(piv);
  });

  const lb = [
    mkLabel25(K.root, "MALLET STRIKES THE BAR", "#fb7185", 0.0, 0.3, 0.1, 0.21),
    mkLabel25(K.root, "BAR BENDS · NODES STAY STILL", "#22c55e", 0.0, 0.3, 0.1, 0.23),
    mkLabel25(K.root, "ARCH UNDERCUT TUNES OVERTONES", "#f59e0b", 0.0, 0.3, 0.1, 0.24),
    mkLabel25(K.root, "CORD THROUGH THE NODES", "#a855f7", 0.0, 0.3, 0.1, 0.21),
    mkLabel25(K.root, "CLOSED RESONATOR AMPLIFIES", "#38bdf8", 0.0, 0.3, 0.1, 0.23),
    mkLabel25(K.root, "TWO ROWS · SHARPS ON TOP", "#fbbf24", 0.0, 0.3, 0.05, 0.22),
  ];

  const hud = makeMarimbaHud();
  const CAMS = [
    [[0.0, -0.16, 0.0], 0.66, [0.3, 0.5, 0.82]],
    [[-0.05, -0.04, 0.0], 0.6, [0.25, 0.55, 0.8]],
    [[0.0, -0.02, 0.0], 0.6, [0.12, 0.42, 0.9]],
    [[-0.05, -0.04, 0.0], 0.6, [0.35, 0.62, 0.7]],
    [[0.02, -0.16, 0.0], 0.64, [0.25, 0.22, 0.94]],
    [[0.0, -0.16, 0.0], 0.68, [-0.25, 0.5, 0.83]],
  ];

  return {
    K, closeup: "naturalBars", closeDir: [0.4, 0.5, 2.2], steps: MARIMBA_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      naturalBars: [0, 0.04, 0.03], accidentalBars: [0, 0.08, -0.04], nodalCord: [0, 0.02, 0.06], resonators: [0, -0.05, 0.02],
      resonatorPlugs: [0, -0.09, 0], frame: [0, -0.03, -0.05], mallets: [0.05, 0.08, 0.05], cordPosts: [0.06, 0.02, 0],
    },
    animate(t) {
      const p = t % MARIMBA_T, S = marimbaState(p), ph = S.ph;
      mallets.forEach((pv, k) => { pv.rotation.x = -0.45 + (k === 0 ? S.strike : S.strike2) * 0.45; });
      bars.forEach((b, i) => {
        const act = i === S.bar ? S.vib : 0;
        b.m.scale.y = 1 + act * 0.08 * Math.sin(t * 30);
        b.m.position.y = YB + act * 0.004 * Math.sin(t * 30);
      });
      acc.forEach((b) => { b.m.position.y = YACC + (ph === 5 ? S.vib2 * 0.004 * Math.sin(t * 34) : 0); });
      nodeGlow.forEach((g, k) => { const L = barLen(S.bar); g.position.set(barX(S.bar), cordY, ZN + (k ? 1 : -1) * NODE * L); g.material.opacity = (ph === 1 || ph === 3) ? 0.9 : 0; });
      resGlow.forEach((g, i) => { g.material.opacity = i === S.bar ? S.res * (0.35 + 0.25 * Math.abs(Math.sin(t * 12))) : 0; });
      waveGlow.material.opacity = ph === 4 ? 0.35 + 0.25 * Math.abs(Math.sin(t * 10)) : 0.08;
      plugs.forEach((pl, i) => { pl.position.y = RTOP - res[i].len + 0.012 + (i === S.bar && ph === 4 ? 0.004 * Math.sin(t * 4) : 0); });
      fadeLb25(lb, ph); fitLabels25(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #100 機械節拍器 Mechanical Metronome (mainspring escapement, inverted pendulum sliding weight & tick-tock) — v58 authentic rebuild
// ═══════════════════════════════════════════════════════════════════════════════
export function buildMetronome() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0.0, -0.3, 0); rootG.scale.setScalar(1.1); K.root.add(rootG);

  const wood = new THREE.MeshPhysicalMaterial({ color: 0x6b3218, roughness: 0.32, clearcoat: 0.75 });
  const woodEdge = new THREE.MeshPhysicalMaterial({ color: 0x4e2410, roughness: 0.35, clearcoat: 0.6 });
  const woodIn = new THREE.MeshPhysicalMaterial({ color: 0xd8b98a, roughness: 0.6 });
  const brassM = K.mat("mainspring", "brass");
  const steel = K.mat("pendulumRod", "steel");
  const blued = K.mat("mainspring", "blued");

  const BW = 0.30, BD = 0.17, BH = 0.05, TOPW = 0.07, TOPD = 0.06, H = 0.5;
  const trapXY = (w0, w1, len, th) => new THREE.ExtrudeGeometry(polyShape([[-w0 / 2, 0], [w0 / 2, 0], [w1 / 2, len], [-w1 / 2, len]]), { depth: th, bevelEnabled: false });
  const leanB = Math.atan2((BD - TOPD) / 2, H);
  const backLen = Math.hypot(H, (BD - TOPD) / 2);
  const trapZY = (d0, d1, len, th) => { const g = new THREE.ExtrudeGeometry(polyShape([[-d0 / 2, 0], [d0 / 2, 0], [d1 / 2, len], [-d1 / 2, len]]), { depth: th, bevelEnabled: false }); g.rotateY(Math.PI / 2); return g; };
  const leanS = Math.atan2((BW - TOPW) / 2, H);
  const sideLen = Math.hypot(H, (BW - TOPW) / 2);

  // ── 1. case: pyramid mahogany case, plinth, removable front panel set aside (cutaway), open top slot ──
  const csG = K.group("case"); rootG.add(csG);
  own(K, "case", new THREE.Mesh(box(BW + 0.04, BH, BD + 0.04), wood), csG).position.set(0, BH / 2, 0);
  own(K, "case", new THREE.Mesh(box(BW + 0.06, 0.012, BD + 0.06), woodEdge), csG).position.set(0, 0.006, 0);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const ft = own(K, "case", new THREE.Mesh(cyl(0.012, 0.008, 14), woodEdge), csG); ft.position.set(a * (BW / 2 + 0.012), -0.004, b * (BD / 2 + 0.012)); });
  const back = own(K, "case", new THREE.Mesh(trapXY(BW, TOPW, backLen, 0.012), wood), csG);
  back.rotation.x = leanB; back.position.set(0, BH, -BD / 2);
  [-1, 1].forEach((sg) => {
    const side = own(K, "case", new THREE.Mesh(trapZY(BD, TOPD, sideLen, 0.012), wood), csG);
    side.rotation.z = sg * leanS; side.position.set(sg * BW / 2 - (sg > 0 ? 0.012 : 0), BH, 0);
  });
  // top cap with a slot for the pendulum rod
  [-1, 1].forEach((s) => { const tp = own(K, "case", new THREE.Mesh(box((TOPW + 0.02 - 0.018) / 2, 0.014, TOPD + 0.02), wood), csG); tp.position.set(s * (0.009 + (TOPW + 0.02 - 0.018) / 4), BH + H + 0.007, 0); });
  [-1, 1].forEach((s) => { const tp = own(K, "case", new THREE.Mesh(box(0.018, 0.014, (TOPD + 0.02 - 0.03) / 2), wood), csG); tp.position.set(0, BH + H + 0.007, s * (0.015 + (TOPD + 0.02 - 0.03) / 4)); });
  // removable front panel, taken off and leaning against the left side of the plinth
  const panel = new THREE.Group(); csG.add(panel);
  panel.position.set(-BW / 2 - 0.075, 0.0, BD / 2 + 0.02); panel.rotation.y = -0.35; panel.rotation.x = -0.12;
  const pnl = own(K, "case", new THREE.Mesh(trapXY(BW - 0.03, TOPW - 0.012, backLen - 0.02, 0.006), wood), panel); pnl.position.set(0, 0.012, 0);
  const pnlIn = own(K, "case", new THREE.Mesh(trapXY(BW - 0.07, TOPW - 0.03, backLen - 0.07, 0.002), woodIn), panel); pnlIn.position.set(0, 0.035, 0.006);
  [-1, 1].forEach((s) => { const pin = own(K, "case", new THREE.Mesh(cyl(0.0025, 0.006, 8), brassM), panel); pin.rotation.x = Math.PI / 2; pin.position.set(s * 0.05, 0.03, -0.003); });

  // movement layout (plates in XY plane)
  const ZF = 0.012, ZR = -0.04;           // front / rear plate z
  const SX = -0.05, SY = BH + 0.1;        // barrel centre
  const MX = 0.0, MY = BH + 0.15;         // centre wheel
  const EX = 0.035, EY = BH + 0.215;      // escape (pin) wheel
  const PY = BH + 0.275;                  // pallet / pendulum arbor

  // ── 2. mainspring: barrel with coiled steel mainspring, between the plates ──
  const msG = K.group("mainspring"); rootG.add(msG);
  const barrel = new THREE.Group(); barrel.position.set(SX, SY, (ZF + ZR) / 2); msG.add(barrel);
  own(K, "mainspring", new THREE.Mesh(cyl(0.041, 0.03, 40, 0.041, true), brassM), barrel).rotation.x = Math.PI / 2;
  const lid = own(K, "mainspring", new THREE.Mesh(cyl(0.041, 0.002, 40), brassM), barrel); lid.rotation.x = Math.PI / 2; lid.position.z = -0.015;
  const sprPts = [];
  for (let i = 0; i <= 160; i++) { const f = i / 160, a = f * TAU * 6, r = 0.006 + f * 0.032; sprPts.push([Math.cos(a) * r, Math.sin(a) * r, 0.0]); }
  own(K, "mainspring", new THREE.Mesh(tube(sprPts, 0.0014, 220), blued), barrel).position.z = 0.004;
  const barrelGear = own(K, "mainspring", new THREE.Mesh(gear(48, 0.0022, 0.004, { hole: 0.004 }), brassM), barrel); barrelGear.position.z = -0.019;
  const arbor = own(K, "mainspring", new THREE.Mesh(cyl(0.004, 0.1, 10), K.mat("mainspring", "steel")), msG); arbor.rotation.x = Math.PI / 2; arbor.position.set(SX, SY, (ZF + ZR) / 2 - 0.01);
  // ratchet wheel & click on the rear plate (prevents unwinding)
  const ratchetW = own(K, "mainspring", new THREE.Mesh(gear(18, 0.0022, 0.003, { hole: 0.004 }), steel), msG); ratchetW.position.set(SX, SY, ZR - 0.004);
  const click = own(K, "mainspring", new THREE.Mesh(box(0.018, 0.004, 0.003), steel), msG); click.position.set(SX - 0.022, SY + 0.018, ZR - 0.004); click.rotation.z = -0.6;
  const springGlow = glow(barrel, new THREE.TorusGeometry(0.044, 0.003, 6, 36), 0xf59e0b, 0); springGlow.position.z = 0.016;

  // ── 8. windingKey: butterfly key on the right side, on a winding shaft with bevel gears to the barrel arbor ──
  const wkG = K.group("windingKey"); rootG.add(wkG);
  const keySpin = new THREE.Group(); keySpin.position.set(SX, SY, (ZF + ZR) / 2 - 0.012); wkG.add(keySpin);
  // shaft from arbor area toward +x, out through the right side panel
  const sideX = BW / 2 - (BW - TOPW) / 2 * ((SY - BH) / H);
  const wshaft = own(K, "windingKey", new THREE.Mesh(cyl(0.0035, sideX + 0.03 - SX, 10), K.mat("windingKey", "steel")), wkG); wshaft.rotation.z = Math.PI / 2; wshaft.position.set((SX + sideX + 0.03) / 2, SY, (ZF + ZR) / 2 - 0.012);
  const bev1 = own(K, "windingKey", new THREE.Mesh(cyl(0.011, 0.008, 16, 0.006), brassM), wkG); bev1.rotation.z = -Math.PI / 2; bev1.position.set(SX + 0.012, SY, (ZF + ZR) / 2 - 0.012);
  const bev2 = own(K, "windingKey", new THREE.Mesh(cyl(0.011, 0.008, 16, 0.006), brassM), wkG); bev2.position.set(SX, SY, (ZF + ZR) / 2 - 0.02);
  const keyGrp = new THREE.Group(); keyGrp.position.set(sideX + 0.03, SY, (ZF + ZR) / 2 - 0.012); wkG.add(keyGrp);
  const ksh = own(K, "windingKey", new THREE.Mesh(cyl(0.005, 0.014, 10), K.mat("windingKey", "steel")), keyGrp); ksh.rotation.z = Math.PI / 2;
  [-1, 1].forEach((s) => { const wing = own(K, "windingKey", new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.0032, 8, 20), brassM), keyGrp); wing.rotation.y = Math.PI / 2; wing.position.set(0.012, s * 0.013, 0); wing.scale.set(1, 1.25, 1); });
  own(K, "windingKey", new THREE.Mesh(box(0.006, 0.03, 0.006), brassM), keyGrp).position.set(0.012, 0, 0);
  // attach keyGrp rotation to keySpin: reparent
  keySpin.add(keyGrp); keyGrp.position.set(sideX + 0.03 - SX, 0, 0);
  const escut = own(K, "windingKey", new THREE.Mesh(cyl(0.009, 0.004, 16), brassM), wkG); escut.rotation.z = Math.PI / 2; escut.position.set(sideX + 0.002, SY, (ZF + ZR) / 2 - 0.012);

  // ── 3. escapeWheel: brass plates & pillars, gear train and pin-wheel escapement ──
  const ewG = K.group("escapeWheel"); rootG.add(ewG);
  const plateShape = (w0, w1, hgt) => polyShape([[-w0 / 2, 0], [w0 / 2, 0], [w1 / 2, hgt], [-w1 / 2, hgt]]);
  const rearPlate = own(K, "escapeWheel", new THREE.Mesh(extrude(plateShape(0.2, 0.1, 0.27), 0.003, 0.0005), brassM), ewG); rearPlate.position.set(-0.005, BH + 0.03, ZR - 0.003); rearPlate.material = new THREE.MeshPhysicalMaterial({ color: 0x8a6422, metalness: 0.9, roughness: 0.5 });
  const fpShape = plateShape(0.2, 0.1, 0.27);
  const fpHole = new THREE.Path(); fpHole.moveTo(-0.078, 0.022); fpHole.lineTo(0.078, 0.022); fpHole.lineTo(0.036, 0.2); fpHole.lineTo(-0.036, 0.2); fpHole.closePath(); fpShape.holes.push(fpHole);
  const frontPlate = own(K, "escapeWheel", new THREE.Mesh(extrude(fpShape, 0.003, 0.0005), brassM), ewG); frontPlate.position.set(-0.005, BH + 0.03, ZF);
  // skeleton bridges across the window carrying the arbor bearings
  [[MX, MY], [EX, EY]].forEach(([x, y]) => { const br = own(K, "escapeWheel", new THREE.Mesh(box(0.15, 0.009, 0.0025), brassM), ewG); br.position.set(-0.005, y, ZF + 0.0015); });
  { const br = own(K, "escapeWheel", new THREE.Mesh(box(0.009, 0.2, 0.0025), brassM), ewG); br.position.set(SX, BH + 0.13, ZF + 0.0015); }
  [[-0.085, BH + 0.045], [0.075, BH + 0.045], [-0.045, BH + 0.285], [0.035, BH + 0.285]].forEach(([x, y]) => {
    const pil = own(K, "escapeWheel", new THREE.Mesh(lathe([[0, 0], [0.005, 0], [0.005, 0.004], [0.0032, 0.006], [0.0032, ZF - ZR - 0.009], [0.005, ZF - ZR - 0.007], [0.005, ZF - ZR - 0.003], [0, ZF - ZR - 0.003]], 14), brassM), ewG);
    pil.rotation.x = Math.PI / 2; pil.position.set(x, y, ZF);
    [-0.005, ZF - ZR + 0.001].forEach((dz) => { const sc = own(K, "escapeWheel", new THREE.Mesh(cyl(0.0035, 0.002, 8), steel), ewG); sc.rotation.x = Math.PI / 2; sc.position.set(x, y, ZF - dz + 0.0); });
  });
  // rear plate mounting to case back
  [[-0.06, BH + 0.06], [0.05, BH + 0.06]].forEach(([x, y]) => { const st = own(K, "escapeWheel", new THREE.Mesh(cyl(0.004, 0.03, 8), brassM), ewG); st.rotation.x = Math.PI / 2; st.position.set(x, y, ZR - 0.018); });
  const midSpin = new THREE.Group(); midSpin.position.set(MX, MY, (ZF + ZR) / 2); ewG.add(midSpin);
  own(K, "escapeWheel", new THREE.Mesh(gear(40, 0.0022, 0.003, { hole: 0.003, windows: 5 }), brassM), midSpin).position.z = -0.012;
  own(K, "escapeWheel", new THREE.Mesh(gear(10, 0.0022, 0.006, { hole: 0.0025 }), brassM), midSpin).position.z = 0.004;
  const escSpin = new THREE.Group(); escSpin.position.set(EX, EY, (ZF + ZR) / 2); ewG.add(escSpin);
  const TE = 20;
  // pin wheel: brass disc with axial pins around the rim
  own(K, "escapeWheel", new THREE.Mesh(cyl(0.03, 0.003, 40), brassM), escSpin).rotation.x = Math.PI / 2;
  own(K, "escapeWheel", new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.0018, 6, 40), brassM), escSpin).position.z = 0.006;
  for (let i = 0; i < TE; i++) {
    const a = (i / TE) * TAU;
    const pin = own(K, "escapeWheel", new THREE.Mesh(cyl(0.0016, 0.009, 8), steel), escSpin); pin.rotation.x = Math.PI / 2; pin.position.set(Math.cos(a) * 0.03, Math.sin(a) * 0.03, 0.0055);
  }
  for (let k = 0; k < 3; k++) { const sp = own(K, "escapeWheel", new THREE.Mesh(box(0.052, 0.003, 0.002), brassM), escSpin); sp.rotation.z = (k / 3) * TAU + 0.3; sp.position.z = -0.001; }
  const escPin = own(K, "escapeWheel", new THREE.Mesh(gear(30, 0.0022, 0.003, { hole: 0.002 }), brassM), escSpin); escPin.position.z = -0.012;
  [[SX, SY], [MX, MY], [EX, EY], [0.0, PY]].forEach(([x, y]) => { const a = own(K, "escapeWheel", new THREE.Mesh(cyl(0.0022, ZF - ZR + 0.012, 8), K.mat("escapeWheel", "steel")), ewG); a.rotation.x = Math.PI / 2; a.position.set(x, y, (ZF + ZR) / 2); });

  // ── 4. pallets: anchor with two pallet faces engaging the pins; bell-chime striker & accent selector ──
  const plG = K.group("pallets"); rootG.add(plG);
  const anchor = new THREE.Group(); anchor.position.set(0.0, PY, (ZF + ZR) / 2 + 0.006); plG.add(anchor);
  const ancShape = new THREE.Shape();
  ancShape.moveTo(-0.004, 0.004); ancShape.lineTo(0.004, 0.004);
  ancShape.lineTo(0.03, -0.04); ancShape.lineTo(0.036, -0.052); ancShape.lineTo(0.026, -0.056); ancShape.lineTo(0.022, -0.044);
  ancShape.lineTo(0.0, -0.02);
  ancShape.lineTo(-0.022, -0.044); ancShape.lineTo(-0.026, -0.056); ancShape.lineTo(-0.036, -0.052); ancShape.lineTo(-0.03, -0.04);
  ancShape.closePath();
  own(K, "pallets", new THREE.Mesh(extrude(ancShape, 0.003, 0.0004), brassM), anchor);
  [-1, 1].forEach((s) => { const pal = own(K, "pallets", new THREE.Mesh(box(0.004, 0.012, 0.005), K.mat("pallets", "steel")), anchor); pal.position.set(s * 0.031, -0.05, 0.001); pal.rotation.z = s * 0.5; });
  const tickGlow = [];
  [-1, 1].forEach((s) => { const g = glow(plG, new THREE.RingGeometry(0.008, 0.011, 20), 0xfb7185, 0); g.position.set(s * 0.032, PY - 0.05, ZF + 0.006); tickGlow.push(g); });
  // bell on the left inner wall, striker lever from the anchor, accent selector rod
  const bell = own(K, "pallets", new THREE.Mesh(lathe([[0, 0.018], [0.006, 0.017], [0.014, 0.01], [0.019, 0.0], [0.02, -0.002], [0.017, -0.002]], 28), brassM), plG);
  bell.rotation.x = Math.PI / 2; bell.position.set(-0.075, BH + 0.2, 0.0);
  rod(plG, K, "pallets", [-0.075, BH + 0.2, -0.02], [-0.1, BH + 0.2, -0.045], 0.0025, brassM, 6);
  const striker = own(K, "pallets", new THREE.Mesh(box(0.003, 0.07, 0.002), steel), anchor); striker.position.set(-0.03, -0.03, 0.004); striker.rotation.z = -0.9;
  const strikerHead = own(K, "pallets", new THREE.Mesh(new THREE.SphereGeometry(0.004, 10, 8), brassM), anchor); strikerHead.position.set(-0.058, -0.052, 0.004);
  const selector = own(K, "pallets", new THREE.Mesh(cyl(0.002, 0.07, 8), steel), plG); selector.position.set(-0.06, BH + 0.1, 0.02);
  const selKnob = own(K, "pallets", new THREE.Mesh(cyl(0.005, 0.006, 10), brassM), plG); selKnob.position.set(-0.06, BH + 0.066, 0.02);

  // ── 5. pendulumRod: flat steel inverted pendulum rod on the pallet arbor, lower fixed bob ──
  const prG = K.group("pendulumRod"); rootG.add(prG);
  const rodPiv = new THREE.Group(); rodPiv.position.set(0.0, PY, ZF + 0.012); prG.add(rodPiv);
  const rodM = own(K, "pendulumRod", new THREE.Mesh(box(0.0045, 0.37, 0.0014), steel), rodPiv); rodM.position.y = 0.15;
  const lowBob = own(K, "pendulumRod", new THREE.Mesh(lathe([[0, -0.004], [0.009, -0.004], [0.012, 0], [0.009, 0.004], [0, 0.004]], 24), brassM), rodPiv); lowBob.rotation.x = Math.PI / 2; lowBob.position.y = -0.04;
  const tip = own(K, "pendulumRod", new THREE.Mesh(cyl(0.0014, 0.018, 6), steel), rodPiv); tip.position.y = 0.34;
  const collar = own(K, "pendulumRod", new THREE.Mesh(cyl(0.005, 0.008, 12), brassM), rodPiv); collar.rotation.x = Math.PI / 2; collar.position.y = 0;
  // fork / link coupling the rod to the anchor
  own(K, "pendulumRod", new THREE.Mesh(box(0.005, 0.026, 0.003), brassM), rodPiv).position.set(0, -0.014, -0.004);

  // ── 6. slidingWeight: trapezoidal brass tempo weight sliding on the rod ──
  const swG = K.group("slidingWeight"); rodPiv.add(swG);
  const trapShape = polyShape([[-0.019, -0.012], [0.019, -0.012], [0.012, 0.013], [-0.012, 0.013]]);
  const weight = own(K, "slidingWeight", new THREE.Mesh(extrude(trapShape, 0.011, 0.001), brassM), swG); weight.position.set(0, 0.12, -0.0055);
  const wslot = own(K, "slidingWeight", new THREE.Mesh(box(0.006, 0.027, 0.012), K.mat("slidingWeight", "dark")), swG); wslot.position.y = 0.12;
  const wPointer = own(K, "slidingWeight", new THREE.Mesh(box(0.012, 0.002, 0.002), K.mat("slidingWeight", "dark")), swG); wPointer.position.set(0.024, 0.12, 0.0);
  const wGlow = glow(swG, new THREE.BoxGeometry(0.044, 0.032, 0.016), 0x22c55e, 0); wGlow.position.y = 0.12;

  // ── 7. tempoScale: graduated tempo plate (40–208 BPM) behind the rod ──
  const tsG = K.group("tempoScale"); rootG.add(tsG);
  const plateC = document.createElement("canvas"); plateC.width = 128; plateC.height = 512; const pg = plateC.getContext("2d");
  pg.fillStyle = "#f4efe2"; pg.fillRect(0, 0, 128, 512);
  pg.fillStyle = "#2a1a12"; pg.strokeStyle = "#2a1a12"; pg.font = "bold 26px system-ui, sans-serif"; pg.textAlign = "center";
  const TEMPOS = [208, 184, 160, 144, 126, 112, 100, 88, 76, 66, 56, 48, 40];
  TEMPOS.forEach((v, i) => { const y = 24 + i * 37; pg.fillRect(8, y, 26, 2); pg.fillRect(94, y, 26, 2); pg.fillText(String(v), 64, y + 9); });
  const plateTex = new THREE.CanvasTexture(plateC); plateTex.colorSpace = THREE.SRGBColorSpace;
  const plateY = PY + 0.17;
  const plate = own(K, "tempoScale", new THREE.Mesh(box(0.052, 0.3, 0.003), new THREE.MeshPhysicalMaterial({ map: plateTex, roughness: 0.6 })), tsG);
  plate.position.set(0, plateY, ZF + 0.005);
  // scale bracket fixed to the top cap / rear plate
  rod(tsG, K, "tempoScale", [0, plateY + 0.15, ZF + 0.005], [0, BH + H, 0.0], 0.0025, brassM, 6);
  const scaleGlow = glow(tsG, new THREE.PlaneGeometry(0.058, 0.306), 0xfbbf24, 0); scaleGlow.position.set(0, plateY, ZF + 0.007);

  const lb = [
    mkLabel25(K.root, "WIND THE KEY · SPRING STORES ENERGY", "#f59e0b", 0.0, 0.52, 0.05, 0.24),
    mkLabel25(K.root, "GEARS DRIVE THE ESCAPE WHEEL", "#fb923c", 0.0, 0.52, 0.05, 0.23),
    mkLabel25(K.root, "PALLETS LOCK & RELEASE · TICK", "#fb7185", 0.0, 0.52, 0.05, 0.23),
    mkLabel25(K.root, "INVERTED PENDULUM SWINGS", "#38bdf8", 0.0, 0.52, 0.05, 0.22),
    mkLabel25(K.root, "WEIGHT UP = SLOWER", "#22c55e", 0.0, 0.52, 0.05, 0.2),
    mkLabel25(K.root, "STEADY TICK-TOCK TEMPO", "#fbbf24", 0.0, 0.52, 0.05, 0.21),
  ];

  const hud = makeMetronomeHud();
  const CAMS = [
    [[-0.05, 0.14, 0.0], 0.52, [-0.3, 0.25, 0.92]],
    [[-0.05, 0.12, 0.0], 0.5, [0.1, 0.2, 0.97]],
    [[-0.04, 0.12, 0.0], 0.5, [0.15, 0.2, 0.97]],
    [[-0.04, 0.16, 0.0], 0.52, [-0.1, 0.2, 0.97]],
    [[-0.04, 0.18, 0.0], 0.5, [0.1, 0.15, 0.98]],
    [[-0.05, 0.14, 0.0], 0.54, [0.25, 0.3, 0.92]],
  ];

  return {
    K, closeup: "pallets", closeDir: [0.3, 0.2, 2.4], steps: METRONOME_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      case: [0, 0, -0.05], mainspring: [-0.05, 0, 0.03], escapeWheel: [0, 0, 0.05], pallets: [0, 0.02, 0.07],
      pendulumRod: [0, 0.03, 0.08], slidingWeight: [0.05, 0.02, 0.09], tempoScale: [0, 0.02, -0.02], windingKey: [-0.03, 0, -0.06],
    },
    animate(t) {
      const p = t % METRONOME_T, S = metronomeState(p), ph = S.ph;
      keySpin.rotation.x = S.wind * t * 2.0;
      barrel.rotation.z = -S.run * t * 0.25;
      midSpin.rotation.z = S.run * t * 0.6;
      const beat = S.run * t * S.rate * Math.PI;
      const sw = Math.sin(beat);
      escSpin.rotation.z = S.run * Math.floor(beat / Math.PI) * (TAU / TE) * 0.5;
      anchor.rotation.z = sw * 0.12;
      rodPiv.rotation.z = sw * S.amp;
      const wy = 0.08 + (1 - S.weightPos) * 0.2;
      weight.position.y = wy; wslot.position.y = wy; wGlow.position.y = wy; wPointer.position.y = wy;
      wGlow.material.opacity = ph === 4 ? 0.5 : 0;
      springGlow.material.opacity = ph === 0 ? 0.5 + 0.4 * Math.abs(Math.sin(t * 3)) : 0.1;
      const side = Math.cos(beat) > 0 ? 0 : 1;
      tickGlow.forEach((g, i) => { const near = Math.abs(sw) > 0.92 && i === side; g.material.opacity = S.run * (near ? 0.9 : 0.0); g.scale.setScalar(near ? 1.4 : 1); });
      scaleGlow.material.opacity = ph === 4 || ph === 5 ? 0.25 : 0;
      fadeLb25(lb, ph); fitLabels25(lb, ph);
      hud.draw(p);
    },
  };
}
