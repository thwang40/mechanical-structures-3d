import * as THREE from "three";
import { Kit, cyl, box, rbox, tube, lathe, helix, gear, extrude, sm, TAU } from "./mechanisms.js";
import {
  HARP_T, HARP_STEPS, concertHarpState, EGUITAR_T, EGUITAR_STEPS, electricGuitarState, HSC_T, HSC_STEPS, harpsichordState,
  makeConcertHarpHud, makeElectricGuitarHud, makeHarpsichordHud,
} from "./medviz.js";

// ── v55: auto-sized, non-clipping step labels (same helper as mechanisms21.js v54) ──
const LABEL_CAM = { cam: null };
function mkLabel22(parent, text, color, x, y, z, w = 0.22) {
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
const fadeLb22 = (arr, ph) => arr.forEach((l, i) => {
  if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18;
  else l.material.opacity = 0;
});
const _lv = new THREE.Vector3(), _lr = new THREE.Vector3(), _lu = new THREE.Vector3();
function fitLabels22(arr, ph) {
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
// box whose local +Y runs from a to b (rectangular link / beam)
function beam(parent, K, id, a, b, w, t, mat) {
  const A = V3(a), B = V3(b), d = new THREE.Vector3().subVectors(B, A);
  const m = own(K, id, new THREE.Mesh(box(w, d.length(), t), mat), parent);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  m.position.copy(A).add(B).multiplyScalar(0.5);
  return m;
}
function screw(parent, K, id, x, y, z, axis = "z", r = 0.0022, mat = null) {
  const m = own(K, id, new THREE.Mesh(cyl(r, 0.0016, 12), mat || K.mat(id, "steel")), parent);
  if (axis === "z") m.rotation.x = Math.PI / 2; else if (axis === "x") m.rotation.z = Math.PI / 2;
  m.position.set(x, y, z);
  const slot = own(K, id, new THREE.Mesh(box(axis === "x" ? 0.0016 : r * 1.6, axis === "y" ? 0.0016 : 0.0006, axis === "z" ? 0.0016 : r * 1.6), K.mat(id, "dark")), parent);
  slot.position.set(x + (axis === "x" ? 0.0006 : 0), y + (axis === "y" ? 0.0006 : 0), z + (axis === "z" ? 0.0006 : 0));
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
// partial cylinder shell (open sector) — used for cutaway columns / bodies
function sectorCyl(rOut, rIn, h, a0, a1, seg = 40) {
  const s = new THREE.Shape();
  s.absarc(0, 0, rOut, a0, a1, false);
  s.absarc(0, 0, rIn, a1, a0, true);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: seg });
  g.translate(0, 0, -h / 2); g.rotateX(-Math.PI / 2); g.computeVertexNormals(); return g;
}

// ═══════════════════════════════════════════════════════════════════════════════
// #89 音樂會踏板豎琴 Concert Pedal Harp (7 three-position pedals, column rods & double-action discs)
// ═══════════════════════════════════════════════════════════════════════════════
export function buildConcertHarp() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0.0, -0.3, 0); rootG.rotation.y = -0.35; K.root.add(rootG);

  const maple = new THREE.MeshPhysicalMaterial({ color: 0xc79a5b, roughness: 0.4, clearcoat: 0.5 });
  const mapleDark = new THREE.MeshPhysicalMaterial({ color: 0x6e4420, roughness: 0.42, clearcoat: 0.45 });
  const mapleMid = new THREE.MeshPhysicalMaterial({ color: 0xa8743c, roughness: 0.42, clearcoat: 0.45 });
  const cutWood = new THREE.MeshPhysicalMaterial({ color: 0xe3c28c, roughness: 0.6, side: THREE.DoubleSide });
  const spruce = new THREE.MeshPhysicalMaterial({ color: 0xecc98c, roughness: 0.6 });
  const gilt = K.mat("column", "brass");

  const COLX = -0.21, BASE_TOP = 0.075;
  // harmonic S-curve neck: leaves the column capital, rises, then sweeps down to the crown
  const neckCurve = new THREE.CatmullRomCurve3([
    V3([COLX + 0.005, 0.5, 0]), V3([-0.19, 0.55, 0]), V3([-0.15, 0.585, 0]), V3([-0.08, 0.612, 0]),
    V3([0.0, 0.622, 0]), V3([0.07, 0.612, 0]), V3([0.12, 0.585, 0]), V3([0.14, 0.555, 0]),
  ]);
  const neckAt = (f) => neckCurve.getPoint(Math.max(0, Math.min(1, f)));
  const SB_TOP = [0.13, 0.545], SB_BOT = [0.205, 0.1];
  const sbAt = (f) => [SB_TOP[0] + (SB_BOT[0] - SB_TOP[0]) * f, SB_TOP[1] + (SB_BOT[1] - SB_TOP[1]) * f];
  const sbAng = Math.atan2(SB_TOP[0] - SB_BOT[0], SB_TOP[1] - SB_BOT[1]);
  const sbLen = Math.hypot(SB_TOP[0] - SB_BOT[0], SB_TOP[1] - SB_BOT[1]);
  // point on the soundboard plane, offset along its normal (toward the strings = negative)
  const sbN = [-Math.cos(sbAng), Math.sin(sbAng)];

  const NS = 24;
  const strings = [];
  for (let i = 0; i < NS; i++) {
    const f = i / (NS - 1);
    const np = neckAt(0.1 + 0.82 * f);
    const sp = sbAt(0.05 + 0.88 * f);
    strings.push({ top: [np.x, np.y - 0.02], bot: sp, f, i });
  }
  const ACTIVE = 11;

  // ── 7. base: pedal box with brass trim and four clawed feet ──
  const bsG = K.group("base"); rootG.add(bsG);
  own(K, "base", new THREE.Mesh(rbox(0.52, 0.022, 0.19, 0.008), mapleDark), bsG).position.set(0.0, 0.03, 0);
  own(K, "base", new THREE.Mesh(rbox(0.5, 0.05, 0.17, 0.01), mapleMid), bsG).position.set(0.0, 0.064, 0);
  own(K, "base", new THREE.Mesh(rbox(0.505, 0.006, 0.175, 0.003), gilt), bsG).position.set(0.0, 0.043, 0);
  own(K, "base", new THREE.Mesh(rbox(0.47, 0.012, 0.15, 0.005), maple), bsG).position.set(0.0, 0.094, 0);
  // front pedal-slot rail (brass) with 7 slots
  own(K, "base", new THREE.Mesh(box(0.47, 0.05, 0.006), gilt), bsG).position.set(0.0, 0.064, 0.086);
  for (let k = 0; k < 7; k++) own(K, "base", new THREE.Mesh(box(0.012, 0.04, 0.003), K.mat("base", "dark")), bsG).position.set(-0.192 + k * 0.064, 0.064, 0.0895);
  // clawed feet: turned brass cup + ball gripped by three claws
  [[-0.225, 0.07], [0.225, 0.07], [-0.225, -0.07], [0.225, -0.07]].forEach(([x, z]) => {
    const cup = own(K, "base", new THREE.Mesh(lathe([[0.0, 0.0], [0.02, 0.0], [0.024, 0.008], [0.02, 0.016], [0.014, 0.02], [0.0, 0.02]], 24), gilt), bsG);
    cup.position.set(x, 0.0, z);
    own(K, "base", new THREE.Mesh(new THREE.SphereGeometry(0.012, 14, 10), mapleDark), bsG).position.set(x, 0.012, z);
    for (let c = 0; c < 3; c++) {
      const a = (c / 3) * TAU + 0.5;
      const claw = own(K, "base", new THREE.Mesh(tube([[x + Math.cos(a) * 0.02, 0.02, z + Math.sin(a) * 0.02], [x + Math.cos(a) * 0.017, 0.008, z + Math.sin(a) * 0.017], [x + Math.cos(a) * 0.009, 0.002, z + Math.sin(a) * 0.009]], 0.003, 10), gilt), bsG);
      void claw;
    }
  });
  // column foot block joining column to base
  own(K, "base", new THREE.Mesh(rbox(0.1, 0.02, 0.1, 0.006), mapleDark), bsG).position.set(COLX, 0.108, 0);

  // ── 6. column: fluted classical pillar, front cut away to show the rods ──
  const colG = K.group("column"); rootG.add(colG);
  const CR = 0.034, CY0 = 0.15, CY1 = 0.455;
  // opening faces +z (front): keep sector from ~35° to ~325°
  const A0 = Math.PI * 0.2, A1 = Math.PI * 1.8; // shape angles: x = r cos a, (after rot) z = -r sin a → opening around a = -90° ≡ 270°
  const shell = own(K, "column", new THREE.Mesh(sectorCyl(CR, CR - 0.008, CY1 - CY0, Math.PI * 1.85, Math.PI * 3.15, 48), maple), colG);
  shell.position.set(COLX, (CY0 + CY1) / 2, 0);
  // inner liner (darker) so the hollow reads clearly
  const liner = own(K, "column", new THREE.Mesh(sectorCyl(CR - 0.0075, CR - 0.0095, CY1 - CY0 - 0.004, Math.PI * 1.85, Math.PI * 3.15, 48), mapleDark), colG);
  liner.position.set(COLX, (CY0 + CY1) / 2, 0);
  // cut faces: exposed wood edges on both sides of the opening
  [Math.PI * 1.85, Math.PI * 3.15].forEach((a) => {
    const ex = Math.cos(a), ez = -Math.sin(a);
    const face = own(K, "column", new THREE.Mesh(box(0.0085, CY1 - CY0, 0.002), cutWood), colG);
    face.position.set(COLX + ex * (CR - 0.004), (CY0 + CY1) / 2, ez * (CR - 0.004));
    face.rotation.y = Math.atan2(ex, ez) + Math.PI / 2;
  });
  // flutes on the outer back surface
  for (let k = 0; k < 11; k++) {
    const a = Math.PI * 1.91 + (k / 10) * Math.PI * 1.18;
    const fl = own(K, "column", new THREE.Mesh(cyl(0.0032, CY1 - CY0 - 0.03, 8), mapleMid), colG);
    fl.position.set(COLX + Math.cos(a) * (CR + 0.0005), (CY0 + CY1) / 2, -Math.sin(a) * (CR + 0.0005));
  }
  // base mouldings of the column
  own(K, "column", new THREE.Mesh(lathe([[0, 0], [0.046, 0], [0.046, 0.012], [0.04, 0.018], [0.037, 0.026], [0.04, 0.032], [0.036, 0.036], [0, 0.036]], 36), maple), colG).position.set(COLX, 0.116, 0);
  own(K, "column", new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.004, 8, 36), gilt), colG).rotation.x = Math.PI / 2;
  colG.children[colG.children.length - 1].position.set(COLX, 0.156, 0);
  // capital: necking ring, echinus, abacus, and gilt band
  own(K, "column", new THREE.Mesh(lathe([[0, 0], [0.035, 0], [0.036, 0.008], [0.042, 0.02], [0.048, 0.03], [0.048, 0.04], [0, 0.04]], 36), maple), colG).position.set(COLX, CY1 - 0.002, 0);
  own(K, "column", new THREE.Mesh(rbox(0.1, 0.014, 0.1, 0.004), mapleDark), colG).position.set(COLX, CY1 + 0.045, 0);
  own(K, "column", new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.0045, 8, 36), gilt), colG).rotation.x = Math.PI / 2;
  colG.children[colG.children.length - 1].position.set(COLX, CY1 + 0.012, 0);
  // volutes on the capital sides
  [-1, 1].forEach((s) => {
    const v = own(K, "column", new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.004, 8, 20), gilt), colG);
    v.position.set(COLX, CY1 + 0.03, s * 0.04);
  });
  void A0; void A1;

  // ── 5. neck: S-curved harmonic neck with brass action plate & tuning pins ──
  const nkG = K.group("neck"); rootG.add(nkG);
  // neck body: flattened beam swept along the curve (tube scaled in z)
  const neckMesh = own(K, "neck", new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 64, 0.024, 16, false), maple), nkG);
  neckMesh.scale.z = 0.8;
  // cheek veneers on both sides
  [-1, 1].forEach((s) => {
    const ch = own(K, "neck", new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(neckCurve.getPoints(40).map((p) => V3([p.x, p.y, s * 0.019]))), 48, 0.012, 8, false), mapleDark), nkG);
    ch.scale.z = 0.25;
  });
  // crown where neck meets the soundboard
  own(K, "neck", new THREE.Mesh(lathe([[0, 0], [0.026, 0], [0.03, 0.01], [0.024, 0.022], [0.012, 0.03], [0, 0.032]], 24), mapleDark), nkG).position.set(0.14, 0.535, 0);
  const crownBall = own(K, "neck", new THREE.Mesh(new THREE.SphereGeometry(0.012, 16, 12), gilt), nkG); crownBall.position.set(0.14, 0.572, 0);
  // tuning pins on the far side (-z), square-headed, with string coils
  strings.forEach((s) => {
    const p = own(K, "neck", new THREE.Mesh(cyl(0.0032, 0.028, 8), K.mat("neck", "steel")), nkG); p.rotation.x = Math.PI / 2; p.position.set(s.top[0], s.top[1] + 0.02, -0.026);
    const hd = own(K, "neck", new THREE.Mesh(box(0.0055, 0.0055, 0.006), K.mat("neck", "steel")), nkG); hd.position.set(s.top[0], s.top[1] + 0.02, -0.041);
    const coil = own(K, "neck", new THREE.Mesh(cyl(0.0042, 0.006, 10), K.mat("strings", s.i % 7 === 0 ? "red" : s.i % 7 === 3 ? "blue" : "wire")), nkG); coil.rotation.x = Math.PI / 2; coil.position.set(s.top[0], s.top[1] + 0.02, -0.02);
  });
  // brass tuning-pin bushing strip
  own(K, "neck", new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(neckCurve.getPoints(30).map((p) => V3([p.x, p.y - 0.002, -0.018]))), 40, 0.0035, 6, false), gilt), nkG);

  // ── 8. soundboard & ribbed resonator body ──
  const sbG = K.group("soundboard"); rootG.add(sbG);
  {
    // resonator body: tapered half-round shell behind the soundboard (wide at the base)
    const N = 28, rings = [];
    for (let j = 0; j <= N; j++) {
      const f = j / N; // 0 top .. 1 bottom
      const [cx, cy] = sbAt(f);
      const w = 0.035 + 0.05 * f; // half width (z)
      const depth = 0.07 + 0.13 * Math.sin(Math.min(1, f * 1.05) * Math.PI * 0.5) + 0.02 * f;
      rings.push({ cx, cy, w, depth, f });
    }
    const pos = [], idx = [], M = 18;
    rings.forEach((r) => {
      for (let k = 0; k <= M; k++) {
        const a = -Math.PI / 2 + (k / M) * Math.PI; // -90..90 → back side +x
        const px = r.cx + Math.cos(a) * r.depth * 0.95 + 0.004;
        const pz = Math.sin(a) * r.w * 1.6;
        pos.push(px, r.cy, pz);
      }
    });
    for (let j = 0; j < N; j++) for (let k = 0; k < M; k++) {
      const a = j * (M + 1) + k, b = a + M + 1;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const bodyMat = mapleDark.clone(); bodyMat.side = THREE.DoubleSide;
    own(K, "soundboard", new THREE.Mesh(geo, bodyMat), sbG);
    // back strip with sound holes
    const backPts = rings.map((r) => [r.cx + r.depth * 0.95 + 0.006, r.cy]);
    own(K, "soundboard", new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(backPts.map((p) => V3([p[0], p[1], 0]))), 40, 0.012, 8, false), mapleMid), sbG);
    for (let k = 0; k < 5; k++) {
      const r = rings[Math.round(4 + k * 5)];
      const h = own(K, "soundboard", new THREE.Mesh(new THREE.TorusGeometry(0.013, 0.0028, 8, 20), gilt), sbG); h.rotation.y = Math.PI / 2; h.position.set(r.cx + r.depth * 0.95 + 0.018, r.cy, 0);
      const hole = own(K, "soundboard", new THREE.Mesh(cyl(0.011, 0.004, 18), K.mat("soundboard", "black")), sbG); hole.rotation.z = Math.PI / 2; hole.position.set(r.cx + r.depth * 0.95 + 0.017, r.cy, 0);
    }
    // ribs: raised bands around the body at intervals
    for (let k = 0; k < 7; k++) {
      const r = rings[Math.round(3 + k * 3.8)];
      const pts = [];
      for (let q = 0; q <= M; q++) { const a = -Math.PI / 2 + (q / M) * Math.PI; pts.push(V3([r.cx + Math.cos(a) * r.depth * 0.95 + 0.005, r.cy, Math.sin(a) * r.w * 1.62])); }
      own(K, "soundboard", new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.0035, 6, false), mapleMid), sbG);
    }
    // soundboard: tapered spruce plate, narrow at top, wide at bottom (trapezoid in its own plane)
    const hw = (f) => 0.028 + 0.05 * f;
    const corners = [];
    const P = (f, s) => { const [x, y] = sbAt(f); return [x, y, s * hw(f)]; };
    const sbShape = new THREE.Shape();
    // build as a thin box-like extrusion in local coords: use quad geometry
    const q = [P(0, -1), P(1, -1), P(1, 1), P(0, 1)];
    void corners;
    const sg = new THREE.BufferGeometry();
    const th = 0.004;
    const v = [];
    const nrm = [sbN[0], sbN[1], 0];
    const front = q.map(([x, y, z]) => [x + nrm[0] * th, y + nrm[1] * th, z]);
    const back = q.map(([x, y, z]) => [x, y, z]);
    [front, back].forEach((arr) => arr.forEach((p) => v.push(...p)));
    sg.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
    sg.setIndex([0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6, 0, 4, 5, 0, 5, 1, 1, 5, 6, 1, 6, 2, 2, 6, 7, 2, 7, 3, 3, 7, 4, 3, 4, 0]);
    sg.computeVertexNormals();
    const sp2 = spruce.clone(); sp2.side = THREE.DoubleSide;
    own(K, "soundboard", new THREE.Mesh(sg, sp2), sbG);
    // side edges of soundboard (dark binding)
    [-1, 1].forEach((s) => {
      const a = P(0, s), b = P(1, s);
      rod(sbG, K, "soundboard", [a[0] + nrm[0] * th * 0.5, a[1] + nrm[1] * th * 0.5, a[2]], [b[0] + nrm[0] * th * 0.5, b[1] + nrm[1] * th * 0.5, b[2]], 0.003, mapleDark, 6);
    });
    // centre strip with bridge pins
    const c0 = sbAt(0.02), c1 = sbAt(0.98);
    beam(sbG, K, "soundboard", [c0[0] + nrm[0] * (th + 0.002), c0[1] + nrm[1] * (th + 0.002), 0], [c1[0] + nrm[0] * (th + 0.002), c1[1] + nrm[1] * (th + 0.002), 0], 0.012, 0.004, mapleDark);
    strings.forEach((s) => {
      const pn = own(K, "soundboard", new THREE.Mesh(cyl(0.0018, 0.009, 6), gilt), sbG);
      alignY(pn, [nrm[0], nrm[1], 0]); pn.position.set(s.bot[0] + nrm[0] * (th + 0.004), s.bot[1] + nrm[1] * (th + 0.004), 0);
    });
    // base block where the body meets the pedestal
    own(K, "soundboard", new THREE.Mesh(rbox(0.09, 0.025, 0.12, 0.006), mapleDark), sbG).position.set(0.2, 0.1, 0);
  }
  const boardGlow = glow(sbG, new THREE.SphereGeometry(0.03, 12, 12), 0xfbbf24, 0); boardGlow.position.set(0.17, 0.32, 0.055);
  const soundRings = [];
  for (let i = 0; i < 3; i++) { const r = glow(sbG, new THREE.RingGeometry(0.02, 0.025, 32), 0xfbbf24, 0); r.rotation.y = Math.PI / 2; soundRings.push(r); }

  // ── 4. strings: graduated, colour-coded (C red, F blue/black, naturals white) ──
  const stG = K.group("strings"); rootG.add(stG);
  const ribbons = [];
  strings.forEach((s) => {
    const col = s.i % 7 === 0 ? "red" : s.i % 7 === 3 ? "blue" : null;
    const m = rod(stG, K, "strings", [s.top[0], s.top[1], 0], [s.bot[0], s.bot[1], 0], 0.0007 + (1 - s.f) * 0.0002 + s.f * 0.0011, col ? K.mat("strings", col) : K.mat("strings", "wire"), 5);
    s.mesh = m;
    ribbons.push(waveRibbon(stG, [[s.top[0], s.top[1], 0.002], [s.bot[0], s.bot[1], 0.002]], 0xf59e0b, 0.0022));
  });
  const finger = glow(stG, new THREE.SphereGeometry(0.011, 12, 12), 0xef4444, 0);

  // ── 3. discs: brass action plate with double-action rotating fourchette discs ──
  const dcG = K.group("discs"); rootG.add(dcG);
  // brass action plate on the near cheek of the neck
  const plateCurve = new THREE.CatmullRomCurve3(neckCurve.getPoints(40).map((p) => V3([p.x, p.y - 0.004, 0.0195])));
  const plate = own(K, "discs", new THREE.Mesh(new THREE.TubeGeometry(plateCurve, 48, 0.013, 8, false), K.mat("discs", "brass")), dcG);
  plate.scale.z = 0.12;
  const discs = [];
  strings.forEach((s) => {
    const mk = (dy, rr) => {
      const dg = new THREE.Group(); dg.position.set(s.top[0], s.top[1] + dy + 0.004, 0.0225); dcG.add(dg);
      const d = own(K, "discs", new THREE.Mesh(cyl(rr, 0.003, 20), K.mat("discs", "brass")), dg); d.rotation.x = Math.PI / 2;
      const hub = own(K, "discs", new THREE.Mesh(cyl(0.0022, 0.006, 8), K.mat("discs", "steel")), dg); hub.rotation.x = Math.PI / 2; hub.position.z = 0.001;
      // fourchette: two prongs that straddle and grip the string
      [[-1], [1]].forEach(([qq]) => { const pin = own(K, "discs", new THREE.Mesh(cyl(0.0013, 0.009, 6), K.mat("discs", "steel")), dg); pin.rotation.x = Math.PI / 2; pin.position.set(qq * rr * 0.55, -rr * 0.35, 0.004); });
      return dg;
    };
    const rr = 0.0062 + s.f * 0.0032;
    discs.push({ hi: mk(0.03, rr), lo: mk(0.013, rr) });
  });

  // ── 2. rods: seven vertical steel linkage rods inside the column ──
  const rdG = K.group("rods"); rootG.add(rdG);
  const rods = [];
  const rodZ = (k) => -0.018 + k * 0.006;
  for (let k = 0; k < 7; k++) {
    const z = rodZ(k);
    const r = own(K, "rods", new THREE.Mesh(cyl(0.002, 0.36, 8), k === 3 ? K.mat("rods", "brass") : K.mat("rods", "steel")), rdG);
    r.position.set(COLX - 0.004, 0.1 + 0.18, z);
    // turnbuckle / coupling sleeve
    const tb = own(K, "rods", new THREE.Mesh(cyl(0.0036, 0.016, 6), K.mat("rods", "brass")), r); tb.position.y = -0.06 + k * 0.012;
    // guide bushing near the top
    rods.push({ r, k, z });
  }
  // guide plates holding the rods (fixed to the column, part of rods group so they move with explode)
  [0.2, 0.4].forEach((y) => own(K, "rods", new THREE.Mesh(box(0.03, 0.005, 0.046), K.mat("rods", "brass")), rdG).position.set(COLX - 0.004, y, 0));
  // top linkage: rods connect to the action inside the neck via bell-crank rail
  own(K, "rods", new THREE.Mesh(box(0.03, 0.008, 0.046), K.mat("rods", "brass")), rdG).position.set(COLX - 0.002, 0.465, 0);
  rod(rdG, K, "rods", [COLX, 0.47, 0], [-0.15, 0.575, 0.0], 0.0025, K.mat("rods", "steel"), 6);

  // ── 1. pedals: seven notched three-position brass pedals ──
  const pdG = K.group("pedals"); rootG.add(pdG);
  const pedals = [];
  for (let k = 0; k < 7; k++) {
    const x = -0.192 + k * 0.064;
    const piv = new THREE.Group(); piv.position.set(x, 0.066, 0.086); pdG.add(piv);
    const lever = own(K, "pedals", new THREE.Mesh(box(0.012, 0.007, 0.05), gilt), piv); lever.position.set(0, 0, 0.025);
    const tip = own(K, "pedals", new THREE.Mesh(rbox(0.026, 0.007, 0.022, 0.003), k === 3 ? K.mat("pedals", "brass") : gilt), piv); tip.position.set(0, 0.001, 0.056);
    // grip ridges on the pedal tip
    for (let q = 0; q < 3; q++) own(K, "pedals", new THREE.Mesh(box(0.022, 0.0015, 0.0015), K.mat("pedals", "dark")), piv).position.set(0, 0.005, 0.05 + q * 0.005);
    // notch plate beside each pedal with three notches (♭ ♮ ♯)
    const plateN = own(K, "pedals", new THREE.Mesh(box(0.004, 0.052, 0.016), K.mat("pedals", "brass")), pdG); plateN.position.set(x + 0.0125, 0.062, 0.118);
    [0.078, 0.062, 0.046].forEach((y) => own(K, "pedals", new THREE.Mesh(box(0.005, 0.004, 0.007), K.mat("pedals", "dark")), pdG).position.set(x + 0.0125, y, 0.1125));
    // internal pedal rod running back into the base toward the column linkage
    rod(pdG, K, "pedals", [x, 0.066, 0.086], [x, 0.07, 0.0], 0.0018, K.mat("pedals", "steel"), 6);
    pedals.push({ piv, k });
  }
  // linkage shaft in the base connecting pedal rods to the column rods
  rod(pdG, K, "pedals", [-0.2, 0.07, 0.0], [0.2, 0.07, 0.0], 0.003, K.mat("pedals", "steel"), 8);
  rod(pdG, K, "pedals", [COLX, 0.07, 0.0], [COLX - 0.004, 0.1, 0.0], 0.003, K.mat("pedals", "steel"), 8);
  const pedalGlow = glow(pdG, new THREE.TorusGeometry(0.022, 0.003, 8, 28), 0x38bdf8, 0); pedalGlow.rotation.x = Math.PI / 2; pedalGlow.position.set(-0.192 + 3 * 0.064, 0.072, 0.142);

  const lb = [
    mkLabel22(K.root, "PLUCK · STRING VIBRATES", "#f59e0b", 0.2, 0.05, 0.08, 0.22),
    mkLabel22(K.root, "PEDAL: 3 NOTCHES ♭ ♮ ♯", "#38bdf8", 0.12, -0.2, 0.16, 0.24),
    mkLabel22(K.root, "RODS RISE IN COLUMN", "#a855f7", -0.2, 0.0, 0.08, 0.22),
    mkLabel22(K.root, "LOWER DISC → NATURAL", "#22c55e", 0.05, 0.2, 0.08, 0.22),
    mkLabel22(K.root, "UPPER DISC → SHARP", "#ef4444", 0.05, 0.22, 0.08, 0.2),
    mkLabel22(K.root, "SOUNDBOARD RESONATES", "#fbbf24", 0.24, 0.0, 0.1, 0.22),
  ];

  const hud = makeConcertHarpHud();
  const CAMS = [
    [[0.0, 0.0, 0.0], 0.62, [0.25, 0.15, 0.95]],
    [[0.0, 0.02, 0.06], 0.60, [0.2, 0.25, 0.95]],
    [[-0.1, -0.02, 0.0], 0.56, [0.35, 0.15, 0.92]],
    [[-0.02, 0.12, 0.02], 0.56, [0.25, 0.1, 0.96]],
    [[-0.02, 0.12, 0.02], 0.56, [-0.2, 0.12, 0.97]],
    [[0.02, 0.0, 0.0], 0.62, [0.45, 0.2, 0.87]],
  ];

  return {
    K, closeup: "discs", closeDir: [0.3, 0.4, 2.6], steps: HARP_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      pedals: [0, -0.05, 0.08], rods: [-0.07, 0, 0], discs: [0, 0.02, 0.07], strings: [0, 0, 0.05],
      neck: [0, 0.07, 0], column: [-0.06, 0, 0], base: [0, -0.06, 0], soundboard: [0.07, 0, 0],
    },
    animate(t) {
      const p = t % HARP_T, S = concertHarpState(p), ph = S.ph;
      pedals.forEach(({ piv, k }) => { piv.rotation.x = (k === 3 ? S.pedal : 0) * 0.16; });
      pedalGlow.material.opacity = ph === 1 ? 0.5 + 0.3 * Math.sin(t * 6) : 0;
      rods.forEach(({ r, k }) => { r.position.y = 0.28 + (k === 3 ? S.rod * 0.012 : 0); });
      discs.forEach((d, i) => {
        const act = i === ACTIVE;
        d.lo.rotation.z = act ? S.discLo * 0.9 : 0;
        d.hi.rotation.z = act ? -S.discHi * 0.9 : 0;
      });
      const sa = strings[ACTIVE];
      strings.forEach((s, i) => {
        const amp = S.vib * (i === ACTIVE || ph === 5 ? 1 : 0.25);
        ribbons[i].mesh.material.opacity = amp * 0.8;
        ribbons[i].update((u) => {
          const short = i === ACTIVE ? S.shorten * 0.08 : 0;
          if (u < short) return 0;
          const uu = (u - short) / (1 - short);
          return Math.sin(uu * Math.PI) * Math.sin(t * (26 + (i === ACTIVE ? S.pitch * 8 : 0)) + i * 0.5) * 0.006 * amp;
        });
      });
      const fy = sa.bot[1] + (sa.top[1] - sa.bot[1]) * 0.45, fx = sa.bot[0] + (sa.top[0] - sa.bot[0]) * 0.45;
      finger.position.set(fx + 0.012 * Math.sin(t * 5) * (ph === 0 ? 1 : 0), fy, 0.012); finger.material.opacity = ph === 0 ? 0.75 : 0;
      boardGlow.material.opacity = S.board * (0.35 + 0.25 * Math.abs(Math.sin(t * 9)));
      soundRings.forEach((r, i) => { const k = (t * 0.8 + i * 0.33) % 1; r.position.set(0.39 + k * 0.05, 0.33, 0); r.material.opacity = S.board * (1 - k) * 0.7; r.scale.setScalar(1 + k * 2); });
      setEm(spruce, [0.95, 0.75, 0.25], S.board * 0.2);
      fadeLb22(lb, ph); fitLabels22(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #90 電吉他 Electric Guitar (magnetic pickups, tremolo bridge & tone potentiometers)
// ═══════════════════════════════════════════════════════════════════════════════
function egBodyOutline() {
  // Strat-style double cutaway: longer treble horn, contoured bouts
  const s = new THREE.Shape();
  s.moveTo(-0.012, 0.165);
  s.bezierCurveTo(0.03, 0.168, 0.062, 0.15, 0.07, 0.118);       // treble horn tip
  s.bezierCurveTo(0.076, 0.092, 0.07, 0.07, 0.078, 0.052);      // treble cutaway
  s.bezierCurveTo(0.1, 0.03, 0.128, 0.012, 0.136, -0.03);
  s.bezierCurveTo(0.146, -0.09, 0.14, -0.15, 0.108, -0.19);
  s.bezierCurveTo(0.07, -0.228, -0.07, -0.228, -0.108, -0.19);
  s.bezierCurveTo(-0.142, -0.15, -0.148, -0.09, -0.136, -0.035);
  s.bezierCurveTo(-0.128, 0.005, -0.1, 0.03, -0.08, 0.052);     // bass cutaway
  s.bezierCurveTo(-0.07, 0.072, -0.078, 0.1, -0.07, 0.125);
  s.bezierCurveTo(-0.062, 0.152, -0.04, 0.162, -0.012, 0.165);
  return s;
}
function egPickguardOutline() {
  const s = new THREE.Shape();
  s.moveTo(-0.05, 0.112);
  s.lineTo(0.03, 0.112);
  s.bezierCurveTo(0.036, 0.06, 0.03, 0.0, 0.05, -0.03);
  s.bezierCurveTo(0.075, -0.06, 0.1, -0.1, 0.095, -0.15);
  s.bezierCurveTo(0.09, -0.19, 0.04, -0.205, 0.0, -0.2);
  s.bezierCurveTo(-0.04, -0.195, -0.06, -0.16, -0.058, -0.11);
  s.bezierCurveTo(-0.056, -0.05, -0.062, 0.03, -0.05, 0.112);
  return s;
}
export function buildElectricGuitar() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0, 0.0, 0); rootG.rotation.x = -0.22; K.root.add(rootG);

  const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0xb5271f, roughness: 0.35, clearcoat: 0.35, metalness: 0.0 });
  const bodyEdge = new THREE.MeshPhysicalMaterial({ color: 0x8e1f1a, roughness: 0.25, clearcoat: 0.8 });
  const maple = new THREE.MeshPhysicalMaterial({ color: 0xe2bf82, roughness: 0.45, clearcoat: 0.4 });
  const roseWood = new THREE.MeshPhysicalMaterial({ color: 0x3b2216, roughness: 0.4, clearcoat: 0.4 });
  const pickguard = new THREE.MeshPhysicalMaterial({ color: 0xf1eee6, roughness: 0.3, clearcoat: 0.6 });
  const cavityWood = new THREE.MeshPhysicalMaterial({ color: 0xb98a52, roughness: 0.7 });
  const chrome = K.mat("tremoloBridge", "steel");
  const plastic = K.mat("pickups", "white");

  const DEPTH = 0.044, TOPZ = DEPTH / 2;

  // ── 8. body: contoured solid body, electronics route under pickguard, rear tremolo cavity cutaway ──
  const bdG = K.group("body"); rootG.add(bdG);
  // body = front slab (solid, carries the top) + back slab with the rear tremolo-spring cavity routed open
  const FRONT_D = 0.024;
  const frontSlab = own(K, "body", new THREE.Mesh(slabZ(egBodyOutline(), FRONT_D, 0.005), bodyMat), bdG); frontSlab.position.z = TOPZ - FRONT_D / 2;
  const backShape = egBodyOutline();
  { const h = new THREE.Path(); h.moveTo(-0.035, -0.108); h.lineTo(-0.035, -0.192); h.lineTo(0.035, -0.192); h.lineTo(0.035, -0.108); h.closePath(); backShape.holes.push(h); }
  const BACK_D = DEPTH - FRONT_D;
  const backSlab = own(K, "body", new THREE.Mesh(slabZ(backShape, BACK_D, 0.003), bodyMat), bdG); backSlab.position.z = -TOPZ + BACK_D / 2;
  // binding line around the edge (thin darker rim slightly larger)
  const rim = own(K, "body", new THREE.Mesh(slabZ(egBodyOutline(), 0.006, 0.001), bodyEdge), bdG); rim.scale.set(1.012, 1.008, 1); rim.position.z = TOPZ - FRONT_D;
  // belly-cut contour hint: subtle darker carve on the upper back bout (front-visible edge shading omitted)
  // neck pocket & bolt-on neck plate on the back
  own(K, "body", new THREE.Mesh(rbox(0.062, 0.05, 0.002, 0.004), chrome), bdG).position.set(0, 0.135, -TOPZ - 0.001);
  [[-0.02, 0.122], [0.02, 0.122], [-0.02, 0.148], [0.02, 0.148]].forEach(([x, y]) => screw(bdG, K, "body", x, y, -TOPZ - 0.0022, "z", 0.003));
  // strap buttons
  [[-0.0, -0.222], [0.0, 0.15]].forEach(([x, y], i) => { const sb = own(K, "body", new THREE.Mesh(lathe([[0, 0], [0.006, 0], [0.006, 0.003], [0.0035, 0.005], [0.005, 0.008], [0, 0.009]], 16), chrome), bdG); sb.rotation.x = i ? Math.PI / 2 : -Math.PI / 2; sb.position.set(x, y, i ? -0.004 : 0); });

  // rear cutaway: spring cavity opened on the back, visible from behind; show cavity floor by recessing a dark routed pocket
  // We model the cavity as a recessed box on the back face with the cover removed.
  const cavW = 0.07, cavH = 0.085;
  own(K, "body", new THREE.Mesh(box(cavW, cavH, 0.002), cavityWood), bdG).position.set(0, -0.15, -TOPZ + 0.012);
  [[-1], [1]].forEach(([s]) => own(K, "body", new THREE.Mesh(box(0.003, cavH, 0.013), cavityWood), bdG).position.set(s * cavW / 2, -0.15, -TOPZ + 0.006));
  [[-1], [1]].forEach(([s]) => own(K, "body", new THREE.Mesh(box(cavW, 0.003, 0.013), cavityWood), bdG).position.set(0, -0.15 + s * cavH / 2, -TOPZ + 0.006));
  // rear cavity cover plate parked beside the cavity, held by screws (removed cover leaning on the back)
  const cover = own(K, "body", new THREE.Mesh(rbox(0.076, 0.092, 0.002, 0.006), new THREE.MeshPhysicalMaterial({ color: 0x1b1b1f, roughness: 0.35, clearcoat: 0.6 })), bdG);
  cover.position.set(0.0, -0.15, -TOPZ - 0.001); cover.visible = false;
  // screw holes around cavity
  [[-0.04, -0.105], [0.04, -0.105], [-0.04, -0.195], [0.04, -0.195]].forEach(([x, y]) => screw(bdG, K, "body", x, y, -TOPZ - 0.0008, "z", 0.0018));

  // pickguard (beveled) with pickup routes
  const pgShape = egPickguardOutline();
  const pgMesh = own(K, "body", new THREE.Mesh(slabZ(pgShape, 0.0022, 0.0006), pickguard), bdG); pgMesh.position.z = TOPZ + 0.0012; 
  // pickguard screws
  [[-0.044, 0.104], [0.024, 0.104], [-0.052, 0.02], [-0.05, -0.1], [0.0, -0.192], [0.086, -0.15], [0.07, -0.06], [0.036, 0.03]].forEach(([x, y]) => screw(bdG, K, "body", x, y, TOPZ + 0.0026, "z", 0.0018));

  // ── 2. neck: bolt-on maple neck, rosewood fingerboard, frets, inlays, nut, 6-in-line tuners ──
  const nkG = K.group("neck"); rootG.add(nkG);
  // neck shaft with rounded back (half cylinder under a flat board)
  own(K, "neck", new THREE.Mesh(rbox(0.05, 0.31, 0.02, 0.009), maple), nkG).position.set(0, 0.305, -0.008);
  const neckBack = own(K, "neck", new THREE.Mesh(cyl(0.024, 0.3, 20, 0.022), maple), nkG); neckBack.position.set(0, 0.305, -0.012); neckBack.scale.z = 0.55;
  own(K, "neck", new THREE.Mesh(box(0.052, 0.372, 0.005), roseWood), nkG).position.set(0, 0.274, 0.0045);
  // binding on fingerboard edges
  [-1, 1].forEach((s) => own(K, "neck", new THREE.Mesh(box(0.0018, 0.372, 0.0052), K.mat("neck", "white")), nkG).position.set(s * 0.0262, 0.274, 0.0045));
  const fretY = (i) => 0.455 - 0.30 * (1 - Math.pow(2, -i / 12)) / (1 - Math.pow(2, -21 / 12)) * 0.93;
  for (let i = 1; i <= 21; i++) {
    const fr = own(K, "neck", new THREE.Mesh(cyl(0.0013, 0.052, 8), K.mat("neck", "steel")), nkG); fr.rotation.z = Math.PI / 2; fr.position.set(0, fretY(i), 0.0078);
  }
  [3, 5, 7, 9, 15, 17, 19, 21].forEach((n) => {
    const y = (fretY(n) + fretY(n - 1)) / 2;
    const d = own(K, "neck", new THREE.Mesh(cyl(0.0032, 0.001, 16), K.mat("neck", "white")), nkG); d.rotation.x = Math.PI / 2; d.position.set(0, y, 0.0073);
  });
  { const y = (fretY(12) + fretY(11)) / 2; [-0.011, 0.011].forEach((x) => { const d = own(K, "neck", new THREE.Mesh(cyl(0.0032, 0.001, 16), K.mat("neck", "white")), nkG); d.rotation.x = Math.PI / 2; d.position.set(x, y, 0.0073); }); }
  // side dots
  [3, 5, 7, 9, 12, 15].forEach((n) => { const y = (fretY(n) + fretY(n - 1)) / 2; const d = own(K, "neck", new THREE.Mesh(cyl(0.0012, 0.001, 8), K.mat("neck", "black")), nkG); d.rotation.x = Math.PI / 2; d.rotation.z = Math.PI / 2; d.position.set(-0.0252, y, -0.004); });
  // nut
  own(K, "neck", new THREE.Mesh(box(0.054, 0.006, 0.008), K.mat("neck", "white")), nkG).position.set(0, 0.458, 0.006);
  // headstock (6-in-line, Strat style) with angled transition
  const hsShape = new THREE.Shape();
  hsShape.moveTo(-0.027, 0.46); hsShape.lineTo(0.027, 0.46); hsShape.lineTo(0.03, 0.5);
  hsShape.bezierCurveTo(0.03, 0.53, 0.0, 0.535, -0.02, 0.555);
  hsShape.bezierCurveTo(-0.036, 0.57, -0.04, 0.6, -0.03, 0.612);
  hsShape.bezierCurveTo(-0.02, 0.622, -0.044, 0.62, -0.046, 0.6);
  hsShape.lineTo(-0.034, 0.5); hsShape.closePath();
  const hs = own(K, "neck", new THREE.Mesh(slabZ(hsShape, 0.013, 0.0015), maple), nkG); hs.position.z = -0.007;
  const tuners = [];
  const tunerPos = (k) => [-0.011 - k * 0.0042, 0.49 + k * 0.0195];
  for (let k = 0; k < 6; k++) {
    const [x, y] = tunerPos(k);
    // bushing + post on the front
    const bush = own(K, "neck", new THREE.Mesh(cyl(0.0045, 0.004, 12), chrome), nkG); bush.rotation.x = Math.PI / 2; bush.position.set(x, y, 0.001);
    const post = own(K, "neck", new THREE.Mesh(cyl(0.003, 0.016, 10), chrome), nkG); post.rotation.x = Math.PI / 2; post.position.set(x, y, 0.006);
    // tuner housing on the back + kidney button to the bass side
    const housing = own(K, "neck", new THREE.Mesh(rbox(0.009, 0.012, 0.008, 0.002), chrome), nkG); housing.position.set(x, y, -0.017);
    const shaft = own(K, "neck", new THREE.Mesh(cyl(0.0018, 0.02, 8), chrome), nkG); shaft.rotation.z = Math.PI / 2; shaft.position.set(x - 0.013, y, -0.017);
    const btn = own(K, "neck", new THREE.Mesh(rbox(0.005, 0.02, 0.004, 0.002), chrome), nkG); btn.position.set(x - 0.025, y, -0.017);
    tuners.push(post);
  }
  // string tree
  { const st = own(K, "neck", new THREE.Mesh(cyl(0.003, 0.004, 10), chrome), nkG); st.rotation.x = Math.PI / 2; st.position.set(-0.012, 0.535, 0.001); }
  // truss rod nut at headstock
  own(K, "neck", new THREE.Mesh(cyl(0.003, 0.003, 6), K.mat("neck", "dark")), nkG).rotation.x = Math.PI / 2;
  nkG.children[nkG.children.length - 1].position.set(-0.002, 0.47, 0.0);

  // ── 1. strings: six steel strings ──
  const stG = K.group("strings"); rootG.add(stG);
  const Y_NUT = 0.458, Y_BR = -0.105, SZ = 0.0145;
  const strings = [], ribbons = [];
  for (let i = 0; i < 6; i++) {
    const xn = -0.02 + i * 0.008, xs = -0.026 + i * 0.0104;
    rod(stG, K, "strings", [xn, Y_NUT, 0.0115], [xs, Y_BR, SZ], 0.0006 + (5 - i) * 0.00016, K.mat("strings", "wire"), 6);
    const [tx, ty] = tunerPos(5 - i);
    rod(stG, K, "strings", [xn, Y_NUT, 0.0115], [tx, ty, 0.006], 0.0006, K.mat("strings", "wire"), 6);
    strings.push({ xn, xs });
    ribbons.push(waveRibbon(stG, [[xn, Y_NUT, 0.0125], [xs, Y_BR, SZ + 0.001]], 0x38bdf8, 0.002));
  }
  const pick = own(K, "strings", new THREE.Mesh(cyl(0.009, 0.0015, 3), new THREE.MeshPhysicalMaterial({ color: 0xf97316, roughness: 0.4 })), stG); pick.rotation.x = Math.PI / 2;

  // ── 3. pickups: copper-wound single coils + bridge humbucker, Alnico pole pieces; cutaway shows windings ──
  const pkG = K.group("pickups"); rootG.add(pkG);
  const pickups = [];
  [["neck", 0.058, false], ["middle", 0.0, false], ["bridge", -0.058, true]].forEach(([nm, y, humb], pi) => {
    const pg = new THREE.Group(); pg.position.set(0, y, TOPZ + 0.0035); pkG.add(pg);
    if (!humb) {
      // cover with rounded ends
      own(K, "pickups", new THREE.Mesh(rbox(0.086, 0.02, 0.007, 0.007), pi === 0 ? plastic : plastic), pg);
      // fibre bobbin top & bottom plates peeking at the ends (visible copper winding between)
      own(K, "pickups", new THREE.Mesh(box(0.07, 0.004, 0.006), K.mat("pickups", "copper")), pg).position.set(0, 0, -0.001);
    } else {
      own(K, "pickups", new THREE.Mesh(rbox(0.088, 0.036, 0.007, 0.004), chrome), pg);
    }
    const poles = [];
    const rows = humb ? [-0.008, 0.008] : [0];
    rows.forEach((ry, ri) => {
      for (let i = 0; i < 6; i++) {
        const stagger = humb ? 0 : [0, 0.0008, 0.0014, 0.0014, 0.0008, 0][i];
        const po = own(K, "pickups", new THREE.Mesh(cyl(0.0024, 0.009 + stagger, 10), ri === 1 ? K.mat("pickups", "steel") : K.mat("pickups", "dark")), pg);
        po.rotation.x = Math.PI / 2; po.position.set(-0.026 + i * 0.0104, ry, 0.001 + stagger / 2); poles.push(po);
      }
    });
    // mounting ring / screws
    [-0.047, 0.047].forEach((x) => screw(pkG, K, "pickups", x, y, TOPZ + 0.004, "z", 0.0018));
    pickups.push({ pg, poles, y });
    void nm;
  });
  // pickup cutaway: beside the neck pickup, a routed opening in the pickguard exposing the coil bobbin & copper winding
  {
    const cx = -0.0, cy = 0.058;
    void cx; void cy;
    // exposed bobbin assembly drawn just left of the neck pickup, set into a routed window
    const wx = -0.0;
    void wx;
  }
  // cutaway window: remove visual cover by overlaying a routed cavity next to middle pickup on bass side showing a coil cross-section
  const winG = new THREE.Group(); pkG.add(winG);
  {
    const wx = -0.083, wy = 0.0;
    own(K, "pickups", new THREE.Mesh(rbox(0.03, 0.05, 0.002, 0.004), cavityWood), winG).position.set(wx, wy, TOPZ - 0.012);
    // coil bobbin: top & bottom fibre plates with copper winding between, Alnico rod magnets through
    own(K, "pickups", new THREE.Mesh(box(0.022, 0.034, 0.0015), K.mat("pickups", "black")), winG).position.set(wx, wy, TOPZ - 0.009);
    own(K, "pickups", new THREE.Mesh(box(0.022, 0.034, 0.0015), K.mat("pickups", "black")), winG).position.set(wx, wy, TOPZ - 0.002);
    const wind = own(K, "pickups", new THREE.Mesh(box(0.02, 0.032, 0.0055), K.mat("pickups", "copper")), winG); wind.position.set(wx, wy, TOPZ - 0.0055);
    // winding texture lines
    for (let q = 0; q < 7; q++) own(K, "pickups", new THREE.Mesh(box(0.0205, 0.0008, 0.0057), K.mat("pickups", "orange")), winG).position.set(wx, wy - 0.014 + q * 0.0046, TOPZ - 0.0055);
    for (let i = 0; i < 6; i++) { const po = own(K, "pickups", new THREE.Mesh(cyl(0.0016, 0.012, 8), K.mat("pickups", "dark")), winG); po.rotation.x = Math.PI / 2; po.position.set(wx, wy - 0.013 + i * 0.0052, TOPZ - 0.005); }
    // lead wires from bobbin toward controls
    rod(winG, K, "pickups", [wx, wy - 0.017, TOPZ - 0.008], [-0.03, -0.07, TOPZ - 0.012], 0.0009, K.mat("pickups", "black"), 5);
    rod(winG, K, "pickups", [wx + 0.004, wy - 0.017, TOPZ - 0.008], [-0.026, -0.07, TOPZ - 0.012], 0.0009, K.mat("pickups", "white"), 5);
  }
  const fieldLines = [];
  for (let k = 0; k < 3; k++) { const f = glow(pkG, new THREE.TorusGeometry(0.012 + k * 0.006, 0.0012, 6, 28, Math.PI), 0x38bdf8, 0); fieldLines.push(f); }
  const coilGlow = glow(pkG, new THREE.SphereGeometry(0.012, 12, 12), 0xfb923c, 0);

  // ── 4. selector: 5-way blade pickup selector switch ──
  const slG = K.group("selector"); rootG.add(slG);
  own(K, "selector", new THREE.Mesh(rbox(0.012, 0.05, 0.0015, 0.004), K.mat("selector", "black")), slG).position.set(0.066, -0.036, TOPZ + 0.0026);
  const selPiv = new THREE.Group(); selPiv.position.set(0.066, -0.036, TOPZ + 0.0035); slG.add(selPiv);
  own(K, "selector", new THREE.Mesh(box(0.005, 0.034, 0.004), chrome), selPiv).position.set(0, 0.006, 0.002);
  const selTip = own(K, "selector", new THREE.Mesh(cyl(0.0055, 0.014, 12), K.mat("selector", "white")), selPiv); selTip.rotation.x = Math.PI / 2; selTip.position.set(0, 0.024, 0.006);
  // switch body under the guard
  own(K, "selector", new THREE.Mesh(box(0.012, 0.04, 0.012), K.mat("selector", "black")), slG).position.set(0.066, -0.036, TOPZ - 0.008);

  // ── 5. controls: volume & tone potentiometers, knobs, capacitor & colour-coded wiring ──
  const ctG = K.group("controls"); rootG.add(ctG);
  const knobs = [];
  const knobPos = [[0.066, -0.1], [0.086, -0.14], [0.062, -0.172]];
  knobPos.forEach(([x, y], i) => {
    const pot = own(K, "controls", new THREE.Mesh(cyl(0.011, 0.012, 16), K.mat("controls", "steel")), ctG); pot.rotation.x = Math.PI / 2; pot.position.set(x, y, TOPZ - 0.008);
    const shaft = own(K, "controls", new THREE.Mesh(cyl(0.003, 0.012, 10), K.mat("controls", "brass")), ctG); shaft.rotation.x = Math.PI / 2; shaft.position.set(x, y, TOPZ + 0.002);
    const kg = new THREE.Group(); kg.position.set(x, y, TOPZ + 0.008); ctG.add(kg);
    const kb = own(K, "controls", new THREE.Mesh(lathe([[0, 0], [0.012, 0], [0.0125, 0.004], [0.011, 0.011], [0.008, 0.013], [0, 0.013]], 24), K.mat("controls", "white")), kg); kb.rotation.x = Math.PI / 2;
    // knurl ridges
    for (let q = 0; q < 12; q++) { const a = (q / 12) * TAU; const rg = own(K, "controls", new THREE.Mesh(box(0.0012, 0.0012, 0.009), K.mat("controls", "white")), kg); rg.position.set(Math.cos(a) * 0.0123, Math.sin(a) * 0.0123, 0.005); }
    own(K, "controls", new THREE.Mesh(box(0.0018, 0.008, 0.001), K.mat("controls", "black")), kg).position.set(0, 0.006, 0.0132);
    knobs.push(kg);
    void i;
  });
  // control cavity window on the lower bass bout? keep wiring visible through a routed inspection window near the pots (pickguard removed area)
  const cwX = 0.112, cwY = -0.13;
  own(K, "controls", new THREE.Mesh(rbox(0.026, 0.07, 0.002, 0.004), cavityWood), ctG).position.set(cwX, cwY, TOPZ - 0.012);
  // capacitor (orange drop) across tone pot
  const cap = own(K, "controls", new THREE.Mesh(rbox(0.008, 0.016, 0.006, 0.002), K.mat("controls", "orange")), ctG); cap.position.set(cwX, cwY - 0.012, TOPZ - 0.007);
  rod(ctG, K, "controls", [cwX - 0.003, cwY - 0.004, TOPZ - 0.007], [0.086, -0.14, TOPZ - 0.008], 0.0007, K.mat("controls", "steel"), 5);
  rod(ctG, K, "controls", [cwX - 0.003, cwY - 0.02, TOPZ - 0.007], [cwX - 0.004, cwY - 0.03, TOPZ - 0.009], 0.0007, K.mat("controls", "steel"), 5);
  // colour-coded wiring: pickups -> selector -> volume -> tone -> output jack
  const wires = [
    [[-0.03, -0.07, TOPZ - 0.012], [0.066, -0.05, TOPZ - 0.012], K.mat("controls", "white")],
    [[0.066, -0.03, TOPZ - 0.012], [0.066, -0.1, TOPZ - 0.01], K.mat("controls", "black")],
    [[0.066, -0.1, TOPZ - 0.01], [0.086, -0.14, TOPZ - 0.01], K.mat("controls", "red")],
    [[0.086, -0.14, TOPZ - 0.01], [0.062, -0.172, TOPZ - 0.01], K.mat("controls", "blue")],
  ];
  wires.forEach(([a, b, m]) => {
    const mid = [(a[0] + b[0]) / 2 + 0.012, (a[1] + b[1]) / 2, a[2]];
    own(K, "controls", new THREE.Mesh(tube([a, mid, b], 0.0011, 12), m), ctG);
  });
  // ground wires to tremolo claw (green)
  own(K, "controls", new THREE.Mesh(tube([[0.062, -0.172, TOPZ - 0.01], [0.04, -0.19, -0.0], [0.0, -0.19, -TOPZ + 0.012]], 0.001, 12), K.mat("controls", "green")), ctG);
  const sigPuffs = [];
  for (let i = 0; i < 6; i++) sigPuffs.push(glow(ctG, new THREE.SphereGeometry(0.004, 8, 8), 0x22c55e, 0));

  // ── 7. outputJack: recessed output jack cup on the lower bout + wiring ──
  const ojG = K.group("outputJack"); rootG.add(ojG);
  const jackCup = own(K, "outputJack", new THREE.Mesh(lathe([[0.004, 0], [0.013, 0], [0.013, 0.003], [0.009, 0.004], [0.008, 0.009], [0.004, 0.009]], 24), chrome), ojG);
  jackCup.rotation.x = Math.PI / 2; jackCup.position.set(-0.03, -0.2, TOPZ - 0.006);
  const jackHole = own(K, "outputJack", new THREE.Mesh(cyl(0.0042, 0.004, 14), K.mat("outputJack", "black")), ojG); jackHole.rotation.x = Math.PI / 2; jackHole.position.set(-0.03, -0.2, TOPZ - 0.003);
  [0, 1, 2].forEach((q) => { const a = (q / 3) * TAU + 0.5; screw(ojG, K, "outputJack", -0.03 + Math.cos(a) * 0.011, -0.2 + Math.sin(a) * 0.011, TOPZ + 0.0005, "z", 0.0014); });
  // jack socket body beneath
  own(K, "outputJack", new THREE.Mesh(cyl(0.006, 0.02, 12), K.mat("outputJack", "dark")), ojG).rotation.x = Math.PI / 2;
  ojG.children[ojG.children.length - 1].position.set(-0.03, -0.2, TOPZ - 0.014);
  own(K, "outputJack", new THREE.Mesh(tube([[0.062, -0.172, TOPZ - 0.01], [0.02, -0.19, TOPZ - 0.012], [-0.03, -0.2, TOPZ - 0.016]], 0.0011, 12), K.mat("outputJack", "white")), ojG);
  own(K, "outputJack", new THREE.Mesh(tube([[0.066, -0.1, TOPZ - 0.012], [0.0, -0.16, TOPZ - 0.014], [-0.03, -0.2, TOPZ - 0.018]], 0.001, 12), K.mat("outputJack", "black")), ojG);

  // ── 6. tremoloBridge: synchronized tremolo with 6 saddles, whammy bar, block & springs (rear cutaway) ──
  const tbG = K.group("tremoloBridge"); rootG.add(tbG);
  const brPiv = new THREE.Group(); brPiv.position.set(0, Y_BR + 0.014, TOPZ); tbG.add(brPiv); // pivot at front (knife edge)
  // base plate
  own(K, "tremoloBridge", new THREE.Mesh(rbox(0.08, 0.04, 0.0035, 0.002), chrome), brPiv).position.set(0, -0.02, 0.0018);
  // bent rear flange
  own(K, "tremoloBridge", new THREE.Mesh(box(0.08, 0.003, 0.008), chrome), brPiv).position.set(0, -0.04, -0.002);
  const saddles = [];
  for (let i = 0; i < 6; i++) {
    const sy = -0.012 - (i % 2) * 0.004 - (i === 2 || i === 3 ? 0.002 : 0);
    const sd = own(K, "tremoloBridge", new THREE.Mesh(rbox(0.0085, 0.016, 0.005, 0.0015), chrome), brPiv); sd.position.set(-0.026 + i * 0.0104, sy, 0.006); saddles.push(sd);
    // intonation screw at rear of saddle
    const is = own(K, "tremoloBridge", new THREE.Mesh(cyl(0.0012, 0.018, 6), K.mat("tremoloBridge", "steel")), brPiv); is.position.set(-0.026 + i * 0.0104, sy - 0.016, 0.0055);
    // height screws
    [-0.0028, 0.0028].forEach((dx) => { const h = own(K, "tremoloBridge", new THREE.Mesh(cyl(0.001, 0.003, 6), K.mat("tremoloBridge", "dark")), brPiv); h.rotation.x = Math.PI / 2; h.position.set(-0.026 + i * 0.0104 + dx, sy + 0.004, 0.009); });
  }
  // 6 pivot screws along the front edge
  for (let i = 0; i < 6; i++) screw(brPiv, K, "tremoloBridge", -0.0325 + i * 0.013, 0.0, 0.0042, "z", 0.0026);
  // tremolo block going down through the body into the rear cavity
  own(K, "tremoloBridge", new THREE.Mesh(rbox(0.064, 0.012, 0.036, 0.002), K.mat("tremoloBridge", "steel")), brPiv).position.set(0, -0.022, -0.019);
  // string-through holes in block (back)
  for (let i = 0; i < 6; i++) { const h = own(K, "tremoloBridge", new THREE.Mesh(cyl(0.0018, 0.002, 8), K.mat("tremoloBridge", "dark")), brPiv); h.rotation.x = Math.PI / 2; h.position.set(-0.026 + i * 0.0104, -0.022, -0.0375); }
  // springs in rear cavity from block to claw
  const springs = [];
  for (let k = 0; k < 3; k++) {
    const sp = own(K, "tremoloBridge", new THREE.Mesh(helix(0.0038, 0.058, 14, 0.0009), K.mat("tremoloBridge", "steel")), tbG);
    sp.position.set(-0.018 + k * 0.018, -0.128, -TOPZ + 0.013);
    sp.rotation.x = Math.PI; // helix runs +y; flip to run toward -y
    springs.push(sp);
  }
  // spring claw screwed to the cavity wall
  own(K, "tremoloBridge", new THREE.Mesh(box(0.056, 0.006, 0.01), K.mat("tremoloBridge", "steel")), tbG).position.set(0, -0.188, -TOPZ + 0.012);
  [-0.022, 0.022].forEach((x) => screw(tbG, K, "tremoloBridge", x, -0.19, -TOPZ + 0.0175, "z", 0.0024));
  // whammy bar (tremolo arm) with white tip, threaded into the bridge
  const armPiv = new THREE.Group(); armPiv.position.set(0.036, -0.012, 0.004); brPiv.add(armPiv);
  const socket = own(K, "tremoloBridge", new THREE.Mesh(cyl(0.0045, 0.008, 12), chrome), armPiv); socket.rotation.x = Math.PI / 2; socket.position.z = 0.003;
  rod(armPiv, K, "tremoloBridge", [0, 0, 0.006], [0.012, -0.05, 0.022], 0.0024, chrome, 8);
  rod(armPiv, K, "tremoloBridge", [0.012, -0.05, 0.022], [0.02, -0.1, 0.026], 0.0024, chrome, 8);
  const armTip = own(K, "tremoloBridge", new THREE.Mesh(lathe([[0, 0], [0.0045, 0], [0.005, 0.012], [0.0035, 0.024], [0, 0.026]], 14), K.mat("tremoloBridge", "white")), armPiv); armTip.position.set(0.02, -0.1, 0.026); alignY(armTip, [0.08, -1, 0.04]);

  const lb = [
    mkLabel22(K.root, "PLUCK STEEL STRING", "#f59e0b", -0.16, 0.1, 0.05, 0.18),
    mkLabel22(K.root, "FLUX CHANGES AT POLES", "#38bdf8", -0.18, -0.03, 0.05, 0.2),
    mkLabel22(K.root, "COIL INDUCES SIGNAL", "#22c55e", -0.18, -0.08, 0.05, 0.2),
    mkLabel22(K.root, "5-WAY PICKUP SELECTOR", "#a855f7", 0.2, 0.06, 0.05, 0.2),
    mkLabel22(K.root, "VOLUME & TONE POTS", "#fb923c", 0.2, -0.2, 0.05, 0.18),
    mkLabel22(K.root, "TREMOLO ARM · PITCH DIP", "#ef4444", -0.18, -0.2, 0.06, 0.2),
  ];

  const hud = makeElectricGuitarHud();
  const CAMS = [
    [[0.0, 0.20, 0.0], 0.56, [0.2, 0.3, 0.93]],
    [[0.0, 0.20, 0.0], 0.56, [0.25, 0.3, 0.92]],
    [[0.0, 0.20, 0.0], 0.56, [-0.3, 0.3, 0.9]],
    [[0.0, 0.20, 0.0], 0.56, [0.3, 0.25, 0.92]],
    [[0.0, 0.20, 0.0], 0.56, [0.25, 0.35, 0.9]],
    [[0.0, 0.20, 0.0], 0.58, [-0.35, 0.25, -0.9]],
  ];

  return {
    K, closeup: "pickups", closeDir: [0.4, 1.2, 2.6], steps: EGUITAR_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      strings: [0, 0, 0.08], neck: [0, 0.06, -0.03], pickups: [0, 0.0, 0.06], selector: [0.04, 0, 0.06],
      controls: [0.05, -0.03, 0.05], tremoloBridge: [0, -0.05, 0.06], outputJack: [0, -0.06, 0], body: [0, 0, -0.05],
    },
    animate(t) {
      const p = t % EGUITAR_T, S = electricGuitarState(p), ph = S.ph;
      pick.visible = ph === 0; pick.position.set(0.012 + Math.sin(t * 9) * 0.012, -0.085 + 0.0, SZ + 0.008);
      const tremAng = S.trem * 0.12;
      brPiv.rotation.x = tremAng;
      armPiv.rotation.x = S.trem * 0.25;
      springs.forEach((sp) => { sp.scale.y = 1 + S.trem * 0.08; });
      strings.forEach((s, i) => {
        const amp = S.vib * (ph === 0 && i !== 2 ? 0.4 : 1);
        ribbons[i].mesh.material.opacity = amp * 0.8;
        ribbons[i].update((u) => Math.sin(u * Math.PI) * Math.sin(t * 32 + i * 0.6) * 0.006 * amp);
      });
      fieldLines.forEach((f, k) => {
        f.position.set(0.0, -0.058 + 0.0, TOPZ + 0.016); f.rotation.x = 0;
        f.material.opacity = S.flux * (0.3 + 0.5 * Math.abs(Math.sin(t * 16 + k)));
      });
      pickups[2].poles.forEach((po) => setEm(po.material, [0.2, 0.6, 1.0], S.flux * 0.5));
      coilGlow.position.set(-0.083, 0.0, TOPZ + 0.004); coilGlow.material.opacity = S.induce * (0.4 + 0.3 * Math.sin(t * 10));
      selPiv.rotation.z = (S.sel - 1) * 0.3;
      knobs.forEach((kg, i) => { kg.rotation.z = i === 2 ? (S.tone - 0.5) * 2.2 : -0.6; });
      sigPuffs.forEach((s, i) => {
        const k = ((t * 0.5 + i / 6) % 1 + 1) % 1;
        const pts = [[0.0, -0.058], [0.066, -0.1], [0.07, -0.16], [-0.03, -0.2]];
        const seg = Math.min(2, Math.floor(k * 3)), f = k * 3 - seg;
        s.position.set(pts[seg][0] + (pts[seg + 1][0] - pts[seg][0]) * f, pts[seg][1] + (pts[seg + 1][1] - pts[seg][1]) * f, TOPZ + 0.004);
        s.material.opacity = S.induce * 0.9 * Math.sin(k * Math.PI);
      });
      fadeLb22(lb, ph); fitLabels22(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #91 大鍵琴 Harpsichord (jack plectrum, pivoting tongue & dual-manual coupler)
// ═══════════════════════════════════════════════════════════════════════════════
function hscOutline() {
  // wing-shaped case seen from above (shape coords: x, y=-z): spine at x=-0.3, cheek at front, bentside curving to the tail
  const s = new THREE.Shape();
  s.moveTo(-0.3, 0.2);
  s.lineTo(0.1, 0.2);
  s.bezierCurveTo(0.22, 0.19, 0.34, 0.12, 0.42, -0.02);
  s.lineTo(0.44, -0.2);
  s.lineTo(-0.3, -0.2);
  s.closePath();
  return s;
}
function hscInner() {
  const s = new THREE.Shape();
  s.moveTo(-0.286, 0.186);
  s.lineTo(0.1, 0.186);
  s.bezierCurveTo(0.214, 0.176, 0.328, 0.11, 0.406, -0.024);
  s.lineTo(0.424, -0.186);
  s.lineTo(-0.286, -0.186);
  s.closePath();
  return s;
}
export function buildHarpsichord() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(-0.02, -0.02, 0); rootG.rotation.x = 0.35; rootG.rotation.z = 0.0; K.root.add(rootG);

  const caseMat = new THREE.MeshPhysicalMaterial({ color: 0x2f5d3a, roughness: 0.35, clearcoat: 0.7 });
  const caseIn = new THREE.MeshPhysicalMaterial({ color: 0x8a5a2b, roughness: 0.5 });
  const lidIn = new THREE.MeshPhysicalMaterial({ color: 0xc9a36a, roughness: 0.55 });
  const spruce = new THREE.MeshPhysicalMaterial({ color: 0xecc98c, roughness: 0.6, side: THREE.DoubleSide });
  const darkKey = new THREE.MeshPhysicalMaterial({ color: 0x1a1410, roughness: 0.35, clearcoat: 0.5 });
  const lightKey = new THREE.MeshPhysicalMaterial({ color: 0xf1e6cc, roughness: 0.35, clearcoat: 0.4 });
  const jackWood = new THREE.MeshPhysicalMaterial({ color: 0xc9a06a, roughness: 0.55 });
  const quill = new THREE.MeshPhysicalMaterial({ color: 0xf6e7b0, roughness: 0.4 });
  const felt = new THREE.MeshPhysicalMaterial({ color: 0xb23a3a, roughness: 0.95 });
  const brass = K.mat("wrestpins", "brass");

  const WALL = 0.075;

  // ── 8. case: winged case on turned legs, open propped lid, near cheek cut away ──
  const csG = K.group("case"); rootG.add(csG);
  const bottom = own(K, "case", new THREE.Mesh(slabZ(hscOutline(), 0.008, 0), caseIn), csG);
  bottom.rotation.x = -Math.PI / 2; bottom.position.y = 0.0;
  // walls: ring between outer and inner outline; the near cheek (z = +0.2 side → shape y = -0.2) is cut down
  const ring = hscOutline();
  { const hole = new THREE.Path(); const ip = hscInner().getPoints(80).reverse(); hole.moveTo(ip[0].x, ip[0].y); ip.forEach((p) => hole.lineTo(p.x, p.y)); ring.holes.push(hole); }
  const walls = own(K, "case", new THREE.Mesh(new THREE.ExtrudeGeometry(ring, { depth: WALL, bevelEnabled: false, curveSegments: 24 }), caseMat), csG);
  walls.rotation.x = -Math.PI / 2; walls.position.y = 0.004;
  // cutaway of the near cheek: a lower cheek panel replaces the tall wall on the front side (z negative in shape? front facing viewer is +z world = shape y negative)
  // Build the cheek as separate low wall so the keyboards & jacks are visible: cover the tall wall there with nothing — instead clip by overlaying.
  // Tall front cheek wall segment is hidden by making it short: use a clipping plane.
  walls.visible = false;
  caseMat.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 0, -1), 0.19)]; // hide geometry with z > 0.19? plane normal (0,0,-1), constant 0.19 keeps z <= 0.19
  caseMat.clipShadows = true;
  // explicit wall segments (no clipping): spine, tail, bentside full height; near cheek cut down to reveal manuals & jacks
  const wallSeg = (pts, h, y0) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, z0] = pts[i], [x1, z1] = pts[i + 1];
      const len = Math.hypot(x1 - x0, z1 - z0);
      const w = own(K, "case", new THREE.Mesh(box(len + 0.004, h, 0.014), caseMat), csG);
      w.position.set((x0 + x1) / 2, y0 + h / 2, (z0 + z1) / 2);
      w.rotation.y = -Math.atan2(z1 - z0, x1 - x0);
    }
  };
  wallSeg([[-0.3, -0.2], [0.1, -0.2]], WALL, 0.004);            // spine (far side)
  wallSeg([[-0.3, -0.2], [-0.3, 0.2]], WALL, 0.004);            // back / nameboard end
  wallSeg([[0.1, -0.2], [0.2, -0.192], [0.3, -0.165], [0.37, -0.11], [0.415, -0.03], [0.435, 0.06], [0.44, 0.2]], WALL, 0.004); // bentside & tail
  wallSeg([[-0.3, 0.2], [0.44, 0.2]], 0.03, 0.004);             // near cheek, cut down
  wallSeg([[-0.3, -0.186], [0.1, -0.186]], 0.012, WALL - 0.004); // inner liner lip on spine
  // mouldings along top edges
  own(K, "case", new THREE.Mesh(box(0.41, 0.008, 0.018), caseIn), csG).position.set(-0.1, WALL + 0.006, 0.2);
  // lid: hinged on the spine (z = +0.2), opened and held by a prop stick
  const lidPiv = new THREE.Group(); lidPiv.position.set(0, WALL + 0.004, 0.2); csG.add(lidPiv);
  lidPiv.rotation.x = -1.05;
  const lid = own(K, "case", new THREE.Mesh(slabZ(hscOutline(), 0.008, 0.001), caseMat.clone()), lidPiv);
  lid.material.clippingPlanes = null;
  lid.rotation.x = -Math.PI / 2; lid.position.set(0, 0.004, -0.0);
  // lid inner face panel (painted)
  const lidInner = own(K, "case", new THREE.Mesh(slabZ(hscInner(), 0.002, 0), lidIn), lidPiv);
  lidInner.rotation.x = -Math.PI / 2; lidInner.position.y = -0.001;
  // flap along the front edge of the lid
  // prop stick from bentside up to lid
  {
    const a = [0.33, WALL + 0.004, 0.1];
    // lid underside point: rotate local (0.3, 0, -0.12) by lid rotation
    const lp = new THREE.Vector3(0.31, 0.0, -0.14).applyEuler(lidPiv.rotation).add(lidPiv.position);
    rod(csG, K, "case", a, [lp.x, lp.y, lp.z], 0.004, caseIn, 8);
    own(K, "case", new THREE.Mesh(box(0.014, 0.008, 0.014), brass), csG).position.set(...a);
  }
  // turned legs
  const legProfile = [[0, 0], [0.016, 0], [0.017, 0.006], [0.011, 0.014], [0.008, 0.03], [0.014, 0.045], [0.015, 0.055], [0.009, 0.07], [0.008, 0.1], [0.013, 0.115], [0.016, 0.125], [0.02, 0.13], [0, 0.13]];
  [[-0.26, 0.16], [0.37, -0.15], [-0.26, -0.15], [0.12, 0.17]].forEach(([x, z]) => {
    const lg = own(K, "case", new THREE.Mesh(lathe(legProfile, 20), caseMat.clone()), csG); lg.material.clippingPlanes = null; lg.position.set(x, -0.134, z);
  });
  // stretcher rails between legs
  rod(csG, K, "case", [-0.26, -0.08, 0.16], [-0.26, -0.08, -0.15], 0.006, caseIn, 8);
  rod(csG, K, "case", [-0.26, -0.08, -0.15], [0.37, -0.08, -0.15], 0.006, caseIn, 8);
  // keyboard stand cheeks (keywell) extending forward
  [-0.2, 0.2].forEach((z) => own(K, "case", new THREE.Mesh(box(0.17, 0.05, 0.012), caseMat.clone()), csG).position.set(-0.385, 0.02, z * 0.93));
  csG.children.forEach((c) => { if (c.isMesh && c.material && c.material !== caseMat && c.material.clippingPlanes && c.material.clippingPlanes.length === 0) c.material.clippingPlanes = null; });

  // ── 7. soundboard: tapered spruce soundboard with rose & curved bentside bridge ──
  const sbG = K.group("soundboard"); rootG.add(sbG);
  const SBY = 0.046;
  {
    const sb = own(K, "soundboard", new THREE.Mesh(slabZ(hscInner(), 0.003), spruce), sbG);
    sb.rotation.x = -Math.PI / 2; sb.position.y = SBY;
  }
  // rose: carved concentric rings with petals
  const rose = own(K, "soundboard", new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0025, 8, 32), K.mat("soundboard", "brass")), sbG); rose.rotation.x = Math.PI / 2; rose.position.set(0.1, SBY + 0.002, -0.03);
  const rose2 = own(K, "soundboard", new THREE.Mesh(new THREE.TorusGeometry(0.013, 0.0018, 8, 28), caseIn), sbG); rose2.rotation.x = Math.PI / 2; rose2.position.set(0.1, SBY + 0.002, -0.03);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; const pet = own(K, "soundboard", new THREE.Mesh(box(0.007, 0.0012, 0.0025), caseIn), sbG); pet.position.set(0.1 + Math.cos(a) * 0.0175, SBY + 0.0022, -0.03 + Math.sin(a) * 0.0175); pet.rotation.y = -a; }
  const roseHole = own(K, "soundboard", new THREE.Mesh(cyl(0.009, 0.001, 20), K.mat("soundboard", "dark")), sbG); roseHole.position.set(0.1, SBY + 0.0018, -0.03);
  const sbGlow = glow(sbG, new THREE.CircleGeometry(0.12, 32), 0xfbbf24, 0); sbGlow.rotation.x = -Math.PI / 2; sbGlow.position.set(0.08, SBY + 0.003, 0);

  // ── 5. strings: graduated metal strings from nut to brass hitchpins, over the curved bridge ──
  const stG = K.group("strings"); rootG.add(stG);
  const NS = 26, STR_Y = SBY + 0.02;
  const strZ = (i) => -0.16 + i * (0.32 / (NS - 1));
  // bentside: strings run along x; hitch at the bentside/tail. shape y = -z.
  const hitchX = (i) => { const z = strZ(i); return z > 0.0 ? 0.405 - (z - 0.0) * 1.55 : 0.41; };
  const bridgeX = (i) => hitchX(i) - 0.035;
  const strings = [], ribbons = [];
  for (let i = 0; i < NS; i++) {
    const z = strZ(i);
    const r = 0.0005 + (i / (NS - 1)) * 0.0007; // bass thicker
    rod(stG, K, "strings", [-0.2, STR_Y, z], [hitchX(i), STR_Y, z], r, K.mat("strings", i % 3 === 0 ? "brass" : "wire"), 5);
    strings.push({ z, x1: hitchX(i) });
  }
  // nut near wrest plank
  own(K, "soundboard", new THREE.Mesh(box(0.006, 0.007, 0.34), jackWood), sbG).position.set(-0.2, SBY + 0.004, 0);
  // curved bentside bridge following hitch line, with bridge pins
  {
    const pts = [];
    for (let i = 0; i < NS; i++) pts.push(V3([bridgeX(i), SBY + 0.004, strZ(i)]));
    own(K, "soundboard", new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.004, 6, false), jackWood), sbG);
    for (let i = 0; i < NS; i++) { const bp = own(K, "soundboard", new THREE.Mesh(cyl(0.0012, 0.006, 6), brass), sbG); bp.position.set(bridgeX(i), SBY + 0.008, strZ(i)); }
    // hitchpin rail & brass hitchpins
    const hp = pts.map((p, i) => V3([hitchX(i), SBY + 0.003, strZ(i)]));
    own(K, "case", new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hp), 40, 0.006, 6, false), caseIn), csG);
    for (let i = 0; i < NS; i++) { const h = own(K, "strings", new THREE.Mesh(cyl(0.0014, 0.009, 6), brass), stG); h.position.set(hitchX(i), SBY + 0.006, strZ(i)); }
  }
  const ACTIVE = 12;
  ribbons.push(waveRibbon(stG, [[-0.2, STR_Y + 0.001, strZ(ACTIVE)], [bridgeX(ACTIVE), STR_Y + 0.001, strZ(ACTIVE)]], 0xf59e0b, 0.0022));

  // ── 6. wrestpins: tuning pins in the wrest plank ──
  const wpG = K.group("wrestpins"); rootG.add(wpG);
  own(K, "wrestpins", new THREE.Mesh(box(0.075, 0.014, 0.36), caseIn), wpG).position.set(-0.24, SBY + 0.007, 0);
  for (let i = 0; i < NS; i++) {
    const p = own(K, "wrestpins", new THREE.Mesh(cyl(0.0022, 0.02, 6), K.mat("wrestpins", "steel")), wpG); p.position.set(-0.255 + (i % 2) * 0.026, SBY + 0.022, strZ(i));
    const hdp = own(K, "wrestpins", new THREE.Mesh(box(0.004, 0.005, 0.004), K.mat("wrestpins", "steel")), wpG); hdp.position.set(-0.255 + (i % 2) * 0.026, SBY + 0.033, strZ(i));
  }
  // nameboard behind the wrest plank
  own(K, "wrestpins", new THREE.Mesh(box(0.006, 0.05, 0.37), caseMat.clone()), wpG).position.set(-0.285, 0.05, 0);
  wpG.children[wpG.children.length - 1].material.clippingPlanes = null;

  // ── 1. manuals: double-manual keyboards, historical colours (dark naturals / light sharps) ──
  const mnG = K.group("manuals"); rootG.add(mnG);
  const NK = 17;
  const keyZ = (i) => -0.16 + i * (0.32 / (NK - 1));
  const lowerKeys = [], upperKeys = [];
  const mkManual = (x0, y, arr, len) => {
    own(K, "manuals", new THREE.Mesh(box(len + 0.03, 0.01, 0.36), caseIn), mnG).position.set(x0 + len / 2 - 0.005, y - 0.006, 0);
    // balance rail pins
    for (let i = 0; i < NK; i++) {
      const piv = new THREE.Group(); piv.position.set(x0 + len, y, keyZ(i)); mnG.add(piv);
      own(K, "manuals", new THREE.Mesh(box(len, 0.008, 0.0172), darkKey), piv).position.set(-len / 2, 0.004, 0);
      // key tail extending back under the jacks
      own(K, "manuals", new THREE.Mesh(box(0.2, 0.007, 0.012), jackWood), piv).position.set(0.1, 0.0035, 0);
      // arcaded key front
      own(K, "manuals", new THREE.Mesh(box(0.002, 0.008, 0.0172), lightKey), piv).position.set(-len + 0.001, 0.004, 0);
      arr.push(piv);
    }
    [0, 1, 3, 4, 5, 7, 8, 10, 11, 12, 14, 15].forEach((i) => { if (i + 1 < NK) own(K, "manuals", new THREE.Mesh(box(len * 0.6, 0.009, 0.0105), lightKey), mnG).position.set(x0 + len - len * 0.3, y + 0.012, (keyZ(i) + keyZ(i + 1)) / 2); });
    // balance rail
    own(K, "manuals", new THREE.Mesh(box(0.012, 0.006, 0.35), caseIn), mnG).position.set(x0 + len * 0.55, y - 0.001, 0);
  };
  mkManual(-0.45, 0.012, lowerKeys, 0.13);
  mkManual(-0.41, 0.041, upperKeys, 0.1);
  // keybed support
  own(K, "manuals", new THREE.Mesh(box(0.2, 0.012, 0.37), caseIn), mnG).position.set(-0.37, 0.0, 0);
  const fingerL = glow(mnG, new THREE.SphereGeometry(0.01, 12, 12), 0xef4444, 0);

  // ── 2. jacks: wooden jacks on the key tails, guided by registers; wooden jackrail above ──
  const jkG = K.group("jacks"); rootG.add(jkG);
  // registers (slotted rails)
  own(K, "jacks", new THREE.Mesh(box(0.014, 0.005, 0.36), caseIn), jkG).position.set(-0.15, STR_Y - 0.012, 0);
  own(K, "jacks", new THREE.Mesh(box(0.014, 0.005, 0.36), caseIn), jkG).position.set(-0.15, 0.03, 0);
  // jackrail above the jacks with felt underside, supported by posts at both ends
  own(K, "jacks", new THREE.Mesh(box(0.022, 0.01, 0.38), caseIn), jkG).position.set(-0.143, STR_Y + 0.034, 0);
  own(K, "jacks", new THREE.Mesh(box(0.02, 0.003, 0.37), felt), jkG).position.set(-0.143, STR_Y + 0.0275, 0);
  [-0.185, 0.185].forEach((z) => own(K, "jacks", new THREE.Mesh(box(0.016, 0.05, 0.012), caseIn), jkG).position.set(-0.143, STR_Y + 0.006, z));
  const jacks = [];
  for (let i = 0; i < NK; i++) {
    const z = keyZ(i) + 0.0045;
    const jg = new THREE.Group(); jg.position.set(-0.15, 0.02, z); jkG.add(jg);
    own(K, "jacks", new THREE.Mesh(box(0.007, 0.074, 0.011), jackWood), jg).position.set(0, 0.037, 0);
    // slot in the jack top for the tongue
    own(K, "jacks", new THREE.Mesh(box(0.0075, 0.018, 0.003), K.mat("jacks", "dark")), jg).position.set(0, 0.064, 0);
    jacks.push(jg);
  }

  // ── 3. tongues: pivoted tongues with quill plectra, hog-bristle return springs & felt dampers ──
  const tgG = K.group("tongues"); rootG.add(tgG);
  const tongues = [], dampers = [];
  jacks.forEach((jg) => {
    const tp = new THREE.Group(); tp.position.set(0, 0.06, 0.0); jg.add(tp);
    own(K, "tongues", new THREE.Mesh(box(0.0055, 0.018, 0.005), jackWood), tp).position.set(0, 0.007, 0);
    // pivot axle
    const ax = own(K, "tongues", new THREE.Mesh(cyl(0.0008, 0.012, 6), brass), tp); ax.rotation.x = Math.PI / 2; ax.position.set(0, 0.0, 0);
    // quill plectrum pointing toward the string (+z... string is offset in z by 0.0045; plectrum reaches sideways)
    const pl = own(K, "tongues", new THREE.Mesh(box(0.0022, 0.0018, 0.012), quill), tp); pl.position.set(0, 0.011, 0.0075);
    // hog-bristle spring at the back of the tongue
    const br = own(K, "tongues", new THREE.Mesh(tube([[0, 0.004, -0.0025], [-0.001, 0.012, -0.006], [0, 0.02, -0.004]], 0.0005, 8), K.mat("tongues", "black")), tp);
    void br;
    // felt damper on top of the jack, touching the string
    const dm = own(K, "tongues", new THREE.Mesh(box(0.006, 0.005, 0.012), felt), tp); dm.position.set(0, 0.019, 0.004);
    tongues.push(tp); dampers.push(dm);
  });
  const pluckGlow = glow(tgG, new THREE.SphereGeometry(0.008, 10, 10), 0xfbbf24, 0);

  // ── 4. coupler: dogleg jacks of the upper manual on a sliding register ──
  const cpG = K.group("coupler"); rootG.add(cpG);
  const couplerSlide = new THREE.Group(); cpG.add(couplerSlide);
  const upperJacks = [];
  for (let i = 0; i < NK; i++) {
    const z = keyZ(i) - 0.0045;
    const jg = new THREE.Group(); jg.position.set(-0.134, 0.02, z); couplerSlide.add(jg);
    own(K, "coupler", new THREE.Mesh(box(0.006, 0.074, 0.008), new THREE.MeshPhysicalMaterial({ color: 0x9c7240, roughness: 0.55 })), jg).position.set(0, 0.037, 0);
    // dogleg foot reaching toward the upper-manual key
    own(K, "coupler", new THREE.Mesh(box(0.012, 0.005, 0.006), new THREE.MeshPhysicalMaterial({ color: 0x9c7240, roughness: 0.55 })), jg).position.set(-0.006, 0.004, 0);
    const pl = own(K, "coupler", new THREE.Mesh(box(0.0022, 0.0018, 0.01), quill), jg); pl.position.set(0, 0.071, -0.006);
    const dm = own(K, "coupler", new THREE.Mesh(box(0.006, 0.004, 0.01), felt), jg); dm.position.set(0, 0.076, -0.003);
    upperJacks.push(jg);
  }
  // sliding upper register
  own(K, "coupler", new THREE.Mesh(box(0.012, 0.005, 0.37), K.mat("coupler", "brass")), couplerSlide).position.set(-0.134, STR_Y - 0.012, 0);
  // coupler lever at the left cheek, linked by a rod to the sliding register
  const cpLever = new THREE.Group(); cpLever.position.set(-0.2, 0.06, -0.19); cpG.add(cpLever);
  own(K, "coupler", new THREE.Mesh(box(0.006, 0.03, 0.006), K.mat("coupler", "brass")), cpLever).position.set(0, 0.015, 0);
  own(K, "coupler", new THREE.Mesh(new THREE.SphereGeometry(0.005, 10, 8), caseIn), cpLever).position.set(0, 0.032, 0);
  rod(cpG, K, "coupler", [-0.2, 0.062, -0.19], [-0.134, STR_Y - 0.012, -0.185], 0.0018, K.mat("coupler", "brass"), 6);

  const lb = [
    mkLabel22(K.root, "KEY PRESSED · JACK RISES", "#f59e0b", -0.22, 0.02, 0.2, 0.22),
    mkLabel22(K.root, "JACK LIFTS PLECTRUM", "#38bdf8", 0.05, 0.14, 0.18, 0.2),
    mkLabel22(K.root, "PLECTRUM PLUCKS STRING", "#fbbf24", 0.1, 0.15, 0.16, 0.22),
    mkLabel22(K.root, "TONGUE PIVOTS ASIDE", "#a855f7", 0.1, 0.14, 0.18, 0.2),
    mkLabel22(K.root, "DAMPER STOPS STRING", "#ef4444", 0.1, 0.15, 0.16, 0.2),
    mkLabel22(K.root, "COUPLER LINKS MANUALS", "#22c55e", -0.2, 0.03, 0.2, 0.22),
  ];

  const hud = makeHarpsichordHud();
  const CAMS = [
    [[-0.02, 0.06, 0.0], 0.50, [0.15, 0.8, 0.58]],
    [[-0.06, 0.06, 0.0], 0.48, [0.2, 0.6, 0.77]],
    [[-0.05, 0.06, 0.0], 0.46, [0.45, 0.5, 0.74]],
    [[-0.05, 0.06, 0.0], 0.46, [-0.45, 0.45, 0.77]],
    [[-0.02, 0.06, 0.0], 0.50, [0.25, 0.85, 0.46]],
    [[-0.05, 0.05, 0.0], 0.48, [0.1, 0.55, 0.83]],
  ];

  return {
    K, closeup: "tongues", closeDir: [0.6, 1.2, 2.4], steps: HSC_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      manuals: [-0.08, 0, 0], jacks: [0, 0.07, 0], tongues: [0, 0.11, 0], coupler: [0.02, 0.05, -0.05],
      strings: [0, 0.05, 0], wrestpins: [-0.04, 0.03, 0], soundboard: [0, -0.03, 0], case: [0, -0.06, 0],
    },
    animate(t) {
      const p = t % HSC_T, S = harpsichordState(p), ph = S.ph;
      const lk = ph === 5 ? S.couple : S.key;
      lowerKeys.forEach((kp, i) => { kp.rotation.z = i === ACTIVE ? -0.06 * lk : 0; });
      upperKeys.forEach((kp, i) => { kp.rotation.z = i === ACTIVE && ph === 5 ? -0.05 * S.couple : 0; });
      fingerL.position.set(-0.4, 0.035 + (1 - lk) * 0.02, keyZ(ACTIVE)); fingerL.material.opacity = ph === 0 || ph === 1 || ph === 5 ? 0.75 : 0;
      jacks.forEach((jg, i) => { jg.position.y = 0.02 + (i === ACTIVE ? S.jack * 0.014 : 0); });
      upperJacks.forEach((jg, i) => { jg.position.y = 0.02 + (i === ACTIVE && ph === 5 ? S.couple * 0.014 : 0); });
      tongues.forEach((tp, i) => {
        if (i !== ACTIVE) { tp.rotation.x = 0; return; }
        tp.rotation.x = ph === 3 ? -0.6 * S.tongue * Math.sin(Math.min(1, S.u * 1.3) * Math.PI) : 0;
      });
      dampers.forEach((dm, i) => { dm.position.y = 0.019 - (i === ACTIVE ? S.damp * 0.0 : 0); });
      couplerSlide.position.z = ph === 5 ? 0.006 * S.couple : 0.0;
      cpLever.rotation.z = ph === 5 ? -0.5 * S.couple : 0;
      const aj = jacks[ACTIVE];
      pluckGlow.position.set(-0.15, aj.position.y + 0.072, keyZ(ACTIVE) + 0.012); pluckGlow.material.opacity = ph === 2 ? 0.5 + 0.4 * Math.sin(t * 14) : 0;
      ribbons[0].mesh.material.opacity = S.sound * 0.85;
      ribbons[0].update((u) => Math.sin(u * Math.PI) * Math.sin(t * 36) * 0.005 * S.sound);
      sbGlow.material.opacity = S.sound * (0.14 + 0.08 * Math.abs(Math.sin(t * 12)));
      fadeLb22(lb, ph); fitLabels22(lb, ph);
      hud.draw(p);
    },
  };
}
