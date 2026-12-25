import * as THREE from "three";
import { Kit, cyl, box, rbox, tube, lathe, helix, gear, extrude, sm, TAU } from "./mechanisms.js";
import {
  MBOX_T, MBOX_STEPS, musicBoxState, GUITAR_T, GUITAR_STEPS, guitarState, VIOLIN_T, VIOLIN_STEPS, violinState,
  makeMusicBoxHud, makeGuitarHud, makeViolinHud,
} from "./medviz.js";

// ── v53: auto-sized, non-clipping step labels (same helper as mechanisms19.js v52.2 / mechanisms31.js v51.1) ──
const LABEL_CAM = { cam: null };
function mkLabel20(parent, text, color, x, y, z, w = 0.22) {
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
const fadeLb20 = (arr, ph) => arr.forEach((l, i) => {
  if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18;
  else l.material.opacity = 0;
});
const _lv = new THREE.Vector3(), _lr = new THREE.Vector3(), _lu = new THREE.Vector3();
function fitLabels20(arr, ph) {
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
// rod (Y axis geometry) stretched between two points
function rod(parent, K, id, a, b, r, mat, seg = 10, r2 = r) {
  const A = V3(a), B = V3(b), d = new THREE.Vector3().subVectors(B, A);
  const m = own(K, id, new THREE.Mesh(cyl(r, d.length(), seg, r2), mat), parent);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  m.position.copy(A).add(B).multiplyScalar(0.5);
  return m;
}
// Dynamic glowing ribbon along a polyline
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
// Extrude a 2D outline drawn in XY into a slab of thickness d centred on z=0 (shape x,y -> world x,y; extrusion -> z)
function slabZ(shape, d, bevel = 0) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 24 });
  g.translate(0, 0, -d / 2); g.computeVertexNormals(); return g;
}

// ── v53 geometry helpers ──
// wood grain texture (procedural, cached per colour)
const WOOD_TEX = {};
function woodTex(base, dark, vertical = true) {
  const key = base + dark + vertical;
  if (WOOD_TEX[key]) return WOOD_TEX[key];
  const c = document.createElement("canvas"); c.width = 512; c.height = 512; const g = c.getContext("2d");
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 150; i++) {
    const p = rnd() * 512, w = 0.6 + rnd() * 2.6, a = 0.05 + rnd() * 0.22;
    g.strokeStyle = dark; g.globalAlpha = a; g.lineWidth = w; g.beginPath();
    const ph = rnd() * TAU, amp = 2 + rnd() * 7, fq = 0.006 + rnd() * 0.012;
    for (let s = 0; s <= 64; s++) { const q = s / 64 * 512; const o = p + Math.sin(q * fq + ph) * amp + Math.sin(q * fq * 3.1 + ph) * amp * 0.3; if (vertical) { s ? g.lineTo(o, q) : g.moveTo(o, q); } else { s ? g.lineTo(q, o) : g.moveTo(q, o); } }
    g.stroke();
  }
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  WOOD_TEX[key] = t; return t;
}
function woodMat(base, dark, { rough = 0.35, clear = 0.7, vertical = true, repeat = 1, ...rest } = {}) {
  const t = woodTex(base, dark, vertical).clone(); t.repeat.set(repeat, repeat); t.needsUpdate = true;
  return new THREE.MeshPhysicalMaterial({ map: t, roughness: rough, clearcoat: clear, clearcoatRoughness: 0.15, ...rest });
}
// remove triangles whose centroid satisfies pred (used for clean cutaway windows in ribs)
function cutTris(geo, pred) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  const pos = g.attributes.position, nrm = g.attributes.normal, uv = g.attributes.uv;
  const P = [], N = [], U = [];
  for (let i = 0; i < pos.count; i += 3) {
    const cx = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3, cy = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3, cz = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3;
    if (pred(cx, cy, cz)) continue;
    for (let k = 0; k < 3; k++) { P.push(pos.getX(i + k), pos.getY(i + k), pos.getZ(i + k)); if (nrm) N.push(nrm.getX(i + k), nrm.getY(i + k), nrm.getZ(i + k)); if (uv) U.push(uv.getX(i + k), uv.getY(i + k)); }
  }
  const o = new THREE.BufferGeometry();
  o.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  if (N.length) o.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3));
  if (U.length) o.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2));
  return o;
}
// arched plate: slab whose mid-surface follows hfn(x, y) (instrument arching)
function archedSlab(shape, d, hfn) {
  const g = slabZ(shape, d, 0);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, pos.getZ(i) + hfn(pos.getX(i), pos.getY(i)));
  g.computeVertexNormals(); return g;
}
// flat steel ribbon swept along a 2D spiral (x,z plane), vertical width h, thickness th
function ribbonSpiral(rFn, a0, a1, n, h, th) {
  const pos = [], idx = [];
  for (let i = 0; i <= n; i++) {
    const f = i / n, a = a0 + (a1 - a0) * f, r = rFn(f), ro = r + th / 2, ri = r - th / 2;
    const c = Math.cos(a), s = Math.sin(a);
    pos.push(c * ro, h / 2, s * ro, c * ro, -h / 2, s * ro, c * ri, h / 2, s * ri, c * ri, -h / 2, s * ri);
  }
  for (let i = 0; i < n; i++) {
    const a = i * 4, b = (i + 1) * 4;
    idx.push(a, b, a + 1, b, b + 1, a + 1);           // outer face
    idx.push(a + 2, a + 3, b + 2, b + 2, a + 3, b + 3); // inner face
    idx.push(a, a + 2, b, b, a + 2, b + 2);           // top
    idx.push(a + 1, b + 1, a + 3, b + 1, b + 3, a + 3); // bottom
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// slotted screw: head with slot + shank (axis Y)
function screw(parent, K, id, x, y, z, r, mat, slotMat, axis = "y") {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  if (axis === "z") g.rotation.x = Math.PI / 2;
  own(K, id, new THREE.Mesh(cyl(r, r * 0.55, 18, r * 0.92), mat), g);
  own(K, id, new THREE.Mesh(box(r * 1.7, r * 0.2, r * 0.22), slotMat), g).position.y = r * 0.24;
  own(K, id, new THREE.Mesh(cyl(r * 0.5, r * 2.2, 10), mat), g).position.y = -r * 1.2;
  return g;
}
// outline sampled points helper
function outlinePts(shape, n = 160) { return shape.getSpacedPoints(n); }
function roundedRectPath(cx, cy, w, h, r) {
  const p = new THREE.Path();
  p.moveTo(cx - w / 2 + r, cy - h / 2); p.lineTo(cx + w / 2 - r, cy - h / 2); p.quadraticCurveTo(cx + w / 2, cy - h / 2, cx + w / 2, cy - h / 2 + r);
  p.lineTo(cx + w / 2, cy + h / 2 - r); p.quadraticCurveTo(cx + w / 2, cy + h / 2, cx + w / 2 - r, cy + h / 2);
  p.lineTo(cx - w / 2 + r, cy + h / 2); p.quadraticCurveTo(cx - w / 2, cy + h / 2, cx - w / 2, cy + h / 2 - r);
  p.lineTo(cx - w / 2, cy - h / 2 + r); p.quadraticCurveTo(cx - w / 2, cy - h / 2, cx - w / 2 + r, cy - h / 2);
  return p;
}

// ═══════════════════════════════════════════════════════════════════════════════
// #83 機械音樂盒 Mechanical Music Box (pinned cylinder & tuned steel comb) — v53 authentic Swiss movement
// ═══════════════════════════════════════════════════════════════════════════════
export function buildMusicBox() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0, -0.03, 0); K.root.add(rootG);

  const woodOut = woodMat("#7a3f1d", "#3d1c0a", { rough: 0.3, clear: 0.85, vertical: false });
  const woodSide = woodMat("#7a3f1d", "#3d1c0a", { rough: 0.3, clear: 0.85, vertical: false });
  const woodIn = woodMat("#d8a86a", "#a8743a", { rough: 0.6, clear: 0.2 });
  const lidWood = woodMat("#7a3f1d", "#3d1c0a", { rough: 0.28, clear: 0.9, vertical: false, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide });
  const cutFace = woodMat("#c9915a", "#8a5a2c", { rough: 0.7, clear: 0.1 });
  const zincMat = new THREE.MeshPhysicalMaterial({ color: 0x9a9ea6, metalness: 0.8, roughness: 0.48 });
  const bluedComb = new THREE.MeshPhysicalMaterial({ color: 0x3b5aa6, metalness: 1, roughness: 0.22, clearcoat: 0.4 });
  const springMat = new THREE.MeshPhysicalMaterial({ color: 0x3d4654, metalness: 0.95, roughness: 0.32, side: THREE.DoubleSide });
  const leadMat = new THREE.MeshPhysicalMaterial({ color: 0x6b6f78, metalness: 0.7, roughness: 0.6 });
  const pinMat = new THREE.MeshPhysicalMaterial({ color: 0xf1f3f6, metalness: 1, roughness: 0.15 });
  const slotDark = new THREE.MeshPhysicalMaterial({ color: 0x2a2216, roughness: 0.6 });
  const brass = (id) => K.mat(id, "brass");

  // ── 8. resonanceBox: polished wooden case, cut away at the front, brass hinges & lid prop ──
  const rbG = K.group("resonanceBox"); rootG.add(rbG);
  const BW = 0.62, BD = 0.36, BH = 0.17, WT = 0.012;
  own(K, "resonanceBox", new THREE.Mesh(box(BW, WT, BD), woodOut), rbG).position.set(0, WT / 2, 0);
  own(K, "resonanceBox", new THREE.Mesh(box(BW, BH, WT), woodOut), rbG).position.set(0, BH / 2, -BD / 2 + WT / 2);
  [-1, 1].forEach((s) => own(K, "resonanceBox", new THREE.Mesh(box(WT, BH, BD), woodSide), rbG).position.set(s * (BW / 2 - WT / 2), BH / 2, 0));
  // front wall cut away: only a low front lip remains, with a visible sawn top edge
  const LIP = 0.034;
  own(K, "resonanceBox", new THREE.Mesh(box(BW, LIP, WT), woodOut), rbG).position.set(0, LIP / 2, BD / 2 - WT / 2);
  own(K, "resonanceBox", new THREE.Mesh(box(BW - 0.001, 0.0015, WT + 0.0005), cutFace), rbG).position.set(0, LIP + 0.0007, BD / 2 - WT / 2);
  // base moulding & lid moulding
  own(K, "resonanceBox", new THREE.Mesh(box(BW + 0.012, 0.012, BD + 0.012), woodOut), rbG).position.set(0, 0.006, 0);
  // brass bun feet
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    const f = own(K, "resonanceBox", new THREE.Mesh(lathe([[0.001, -0.016], [0.011, -0.015], [0.014, -0.009], [0.011, -0.003], [0.013, 0], [0.001, 0]], 20), brass("resonanceBox")), rbG);
    f.position.set(sx * (BW / 2 - 0.035), 0, sz * (BD / 2 - 0.035));
  });
  // inner lining of bottom
  own(K, "resonanceBox", new THREE.Mesh(box(BW - 2 * WT, 0.002, BD - 2 * WT), woodIn), rbG).position.set(0, WT + 0.001, 0);
  // inlay line around the top rim
  own(K, "resonanceBox", new THREE.Mesh(box(BW + 0.001, 0.003, 0.002), brass("resonanceBox")), rbG).position.set(0, BH - 0.012, -BD / 2 - 0.0005);
  // open lid hinged at the back, tilted up, with moulded edge and brass escutcheon
  const lidP = new THREE.Group(); lidP.position.set(0, BH, -BD / 2 + WT / 2); lidP.rotation.x = -1.22; rbG.add(lidP);
  own(K, "resonanceBox", new THREE.Mesh(box(BW, WT, BD), lidWood), lidP).position.set(0, WT / 2, BD / 2);
  own(K, "resonanceBox", new THREE.Mesh(box(BW + 0.008, 0.006, BD + 0.008), lidWood), lidP).position.set(0, WT + 0.003, BD / 2);
  own(K, "resonanceBox", new THREE.Mesh(box(0.05, 0.002, 0.03), brass("resonanceBox")), lidP).position.set(0, -0.001, BD - 0.03);
  // brass butt hinges with knuckles
  [-0.2, 0.2].forEach((x) => {
    const h = own(K, "resonanceBox", new THREE.Mesh(cyl(0.0045, 0.05, 12), brass("resonanceBox")), rbG); h.rotation.z = Math.PI / 2; h.position.set(x, BH, -BD / 2 - 0.001);
    [-0.018, 0.018].forEach((dx) => { const k = own(K, "resonanceBox", new THREE.Mesh(cyl(0.0052, 0.012, 12), brass("resonanceBox")), rbG); k.rotation.z = Math.PI / 2; k.position.set(x + dx, BH, -BD / 2 - 0.001); });
    own(K, "resonanceBox", new THREE.Mesh(box(0.05, 0.03, 0.002), brass("resonanceBox")), rbG).position.set(x, BH - 0.018, -BD / 2 - 0.0012);
    const lf = own(K, "resonanceBox", new THREE.Mesh(box(0.05, 0.002, 0.03), brass("resonanceBox")), lidP); lf.position.set(x, -0.001, 0.016);
  });
  // brass lid prop (stay) from right wall up to the lid
  {
    const a = [BW / 2 - WT - 0.002, BH - 0.05, -0.06], b = [BW / 2 - WT - 0.002, BH + 0.13, -0.125];
    rod(rbG, K, "resonanceBox", a, b, 0.0022, brass("resonanceBox"), 8);
    own(K, "resonanceBox", new THREE.Mesh(new THREE.SphereGeometry(0.0045, 10, 10), brass("resonanceBox")), rbG).position.set(...a);
    own(K, "resonanceBox", new THREE.Mesh(box(0.003, 0.018, 0.012), brass("resonanceBox")), rbG).position.set(BW / 2 - WT - 0.0015, BH - 0.05, -0.06);
  }
  // brass keyhole escutcheon on left wall where the winding arbor exits
  // sound waves radiating from the box (step 6)
  const boxWaves = [];
  for (let i = 0; i < 3; i++) { const w = glow(rbG, new THREE.RingGeometry(0.06, 0.066, 48), 0xfbbf24, 0); w.rotation.x = -Math.PI / 2; w.position.set(0, BH + 0.03 + i * 0.001, 0.02); boxWaves.push(w); }

  // ── 6. bedplate: cast zinc base with mounting bosses & screws ──
  const bpG = K.group("bedplate"); rootG.add(bpG);
  const plate = own(K, "bedplate", new THREE.Mesh(rbox(0.55, 0.31, 0.009, 0.014), zincMat), bpG); plate.rotation.x = Math.PI / 2; plate.position.set(0, 0.0195, 0);
  // cast raised rim
  const rimShape = new THREE.Shape(); rimShape.moveTo(-0.275, -0.155); rimShape.lineTo(0.275, -0.155); rimShape.lineTo(0.275, 0.155); rimShape.lineTo(-0.275, 0.155); rimShape.closePath();
  const rimHole = new THREE.Path(); rimHole.moveTo(-0.262, -0.142); rimHole.lineTo(-0.262, 0.142); rimHole.lineTo(0.262, 0.142); rimHole.lineTo(0.262, -0.142); rimHole.closePath();
  rimShape.holes.push(rimHole);
  const rim = own(K, "bedplate", new THREE.Mesh(slabZ(rimShape, 0.003, 0), zincMat), bpG); rim.rotation.x = -Math.PI / 2; rim.position.set(0, 0.0255, 0);
  [[-0.25, -0.13], [0.25, -0.13], [-0.25, 0.13], [0.25, 0.13]].forEach(([x, z]) => {
    own(K, "bedplate", new THREE.Mesh(cyl(0.011, 0.006, 16), zincMat), bpG).position.set(x, 0.026, z);
    screw(bpG, K, "bedplate", x, 0.0305, z, 0.0055, K.mat("bedplate", "steel"), slotDark);
    own(K, "bedplate", new THREE.Mesh(cyl(0.007, 0.012, 10), zincMat), bpG).position.set(x, 0.008, z);
  });
  const bpGlow = glow(bpG, new THREE.PlaneGeometry(0.53, 0.29), 0xfbbf24, 0); bpGlow.rotation.x = -Math.PI / 2; bpGlow.position.set(0, 0.0245, 0);

  // ── 1. mainspring: cutaway barrel + flat spiral spring + ratchet/pawl + winding key ──
  const msG = K.group("mainspring"); rootG.add(msG);
  const BX = -0.19, BZ = -0.055, BY = 0.06;
  const barrelSpin = new THREE.Group(); barrelSpin.position.set(BX, BY, BZ); msG.add(barrelSpin);
  const BR = 0.058, BHH = 0.05;
  // barrel wall with a cutaway sector facing the viewer (+z)
  const wallGeo = new THREE.CylinderGeometry(BR, BR, BHH, 56, 1, true, Math.PI * 0.2, Math.PI * 1.55);
  const wall = own(K, "mainspring", new THREE.Mesh(wallGeo, brass("mainspring")), barrelSpin);
  wall.material = brass("mainspring").clone(); wall.material.side = THREE.DoubleSide;
  // inner wall surface slightly darker
  // cut faces of the barrel wall (show wall thickness)
  [Math.PI * 0.2, Math.PI * 0.2 + Math.PI * 1.55].forEach((th) => {
    const f = own(K, "mainspring", new THREE.Mesh(box(0.004, BHH, 0.004), brass("mainspring")), barrelSpin);
    f.position.set(Math.cos(th) * (BR - 0.002), 0, -Math.sin(th) * (BR - 0.002));
  });
  const barrelBot = own(K, "mainspring", new THREE.Mesh(cyl(BR + 0.001, 0.004, 56), brass("mainspring")), barrelSpin); barrelBot.position.y = -BHH / 2 - 0.002;
  // barrel lid: cut away over the same sector so the spring is visible
  const lidGeo = new THREE.CylinderGeometry(BR + 0.0015, BR + 0.0015, 0.004, 56, 1, false, Math.PI * 0.2, Math.PI * 1.55);
  const barrelTop = own(K, "mainspring", new THREE.Mesh(lidGeo, brass("mainspring")), barrelSpin); barrelTop.position.y = BHH / 2 + 0.002;
  // coiled flat steel spiral mainspring inside the barrel
  const springSpin = new THREE.Group(); barrelSpin.add(springSpin);
  const spring = own(K, "mainspring", new THREE.Mesh(ribbonSpiral((f) => 0.012 + f * 0.04, 0, TAU * 5.2, 260, 0.036, 0.0016), springMat), springSpin);
  // outer hook of the spring to the barrel wall
  own(K, "mainspring", new THREE.Mesh(box(0.004, 0.03, 0.006), springMat), springSpin).position.set(Math.cos(TAU * 5.2) * 0.053, 0, Math.sin(TAU * 5.2) * 0.053);
  // arbor with squared winding end & hook
  const arborSpin = new THREE.Group(); arborSpin.position.set(BX, BY, BZ); msG.add(arborSpin);
  own(K, "mainspring", new THREE.Mesh(cyl(0.011, 0.056, 20), K.mat("mainspring", "steel")), arborSpin);
  own(K, "mainspring", new THREE.Mesh(box(0.004, 0.012, 0.003), K.mat("mainspring", "steel")), arborSpin).position.set(0.0125, 0, 0);
  own(K, "mainspring", new THREE.Mesh(cyl(0.0055, 0.03, 12), K.mat("mainspring", "steel")), arborSpin).position.y = 0.04;
  // ratchet wheel + pawl + pawl spring on top of the lid (click while winding)
  const ratchet = own(K, "mainspring", new THREE.Mesh(gear(18, 0.0022, 0.005, { hole: 0.0055 }), K.mat("mainspring", "steel")), arborSpin); ratchet.rotation.x = Math.PI / 2; ratchet.position.y = 0.0335;
  const pawlPiv = new THREE.Group(); pawlPiv.position.set(BX + 0.03, BY + 0.0335, BZ - 0.022); msG.add(pawlPiv);
  const pawl = own(K, "mainspring", new THREE.Mesh(box(0.026, 0.004, 0.006), K.mat("mainspring", "steel")), pawlPiv); pawl.position.set(-0.011, 0, 0.008); pawl.rotation.y = 0.6;
  own(K, "mainspring", new THREE.Mesh(cyl(0.003, 0.008, 10), brass("mainspring")), msG).position.set(BX + 0.03, BY + 0.0335, BZ - 0.022);
  const pawlSpr = own(K, "mainspring", new THREE.Mesh(box(0.022, 0.0015, 0.003), K.mat("mainspring", "blued")), msG); pawlSpr.position.set(BX + 0.04, BY + 0.034, BZ - 0.03); pawlSpr.rotation.y = -0.5;
  // great wheel: ring gear around the bottom of the barrel (part of the barrel, drives the train)
  const barrelGear = own(K, "mainspring", new THREE.Mesh(gear(64, 0.0026, 0.007, { hole: 0.012 }), brass("mainspring")), barrelSpin);
  barrelGear.rotation.x = Math.PI / 2; barrelGear.position.y = -BHH / 2 - 0.008;
  // winding key: arbor extension through the left wall + brass bushing + butterfly bow
  const keySpin = new THREE.Group(); keySpin.position.set(BX, BY, BZ); msG.add(keySpin);
  const kshaft = own(K, "mainspring", new THREE.Mesh(cyl(0.005, 0.16, 12), K.mat("mainspring", "steel")), keySpin); kshaft.rotation.z = Math.PI / 2; kshaft.position.x = -0.08;
  const bush = own(K, "mainspring", new THREE.Mesh(cyl(0.011, 0.006, 18), brass("mainspring")), msG); bush.rotation.z = Math.PI / 2; bush.position.set(-BW / 2 - 0.002, BY, BZ);
  const bow = new THREE.Group(); bow.position.x = -0.165; keySpin.add(bow);
  own(K, "mainspring", new THREE.Mesh(lathe([[0.001, -0.012], [0.008, -0.011], [0.009, -0.004], [0.006, 0.004], [0.007, 0.012], [0.001, 0.012]], 18), brass("mainspring")), bow).rotation.z = Math.PI / 2;
  [-1, 1].forEach((s) => {
    const wing = own(K, "mainspring", new THREE.Mesh(new THREE.TorusGeometry(0.015, 0.0038, 8, 28), brass("mainspring")), bow); wing.position.y = s * 0.021; wing.rotation.y = Math.PI / 2;
    const stem = own(K, "mainspring", new THREE.Mesh(cyl(0.0032, 0.012, 8), brass("mainspring")), bow); stem.position.y = s * 0.008;
  });
  const windGlow = glow(msG, new THREE.TorusGeometry(0.05, 0.003, 8, 40), 0xf59e0b, 0); windGlow.rotation.y = Math.PI / 2; windGlow.position.set(BX - 0.165, BY, BZ);

  // ── 2. gearTrain: multi-stage spur train + crown wheel turning the horizontal cylinder ──
  const gtG = K.group("gearTrain"); rootG.add(gtG);
  const MOD = 0.0026;
  const IX = -0.086, IZ = -0.055;          // 1st intermediate arbor
  const JX = -0.086, JZ = 0.035;           // 2nd arbor (carries pinion + crown wheel)
  const CY = 0.07, CZ = 0.035;             // cylinder axis (along X)
  const interSpin = new THREE.Group(); interSpin.position.set(IX, 0, IZ); gtG.add(interSpin);
  const g2 = own(K, "gearTrain", new THREE.Mesh(gear(24, MOD, 0.006, { hole: 0.004, windows: 4 }), brass("gearTrain")), interSpin); g2.rotation.x = Math.PI / 2; g2.position.y = 0.033;
  const p2 = own(K, "gearTrain", new THREE.Mesh(gear(12, MOD, 0.007, { hole: 0.004 }), brass("gearTrain")), interSpin); p2.rotation.x = Math.PI / 2; p2.position.y = 0.044;
  own(K, "gearTrain", new THREE.Mesh(cyl(0.0035, 0.05, 10), K.mat("gearTrain", "steel")), gtG).position.set(IX, 0.045, IZ);
  own(K, "gearTrain", new THREE.Mesh(cyl(0.007, 0.006, 14), brass("gearTrain")), gtG).position.set(IX, 0.027, IZ);
  const jSpin = new THREE.Group(); jSpin.position.set(JX, 0, JZ); gtG.add(jSpin);
  const g3 = own(K, "gearTrain", new THREE.Mesh(gear(30, MOD, 0.006, { hole: 0.004, windows: 5 }), brass("gearTrain")), jSpin); g3.rotation.x = Math.PI / 2; g3.position.y = 0.044;
  // crown wheel (contrate teeth) on top of the 2nd arbor, meshing the cylinder pinion
  const crown = new THREE.Group(); crown.position.y = 0.052; jSpin.add(crown);
  own(K, "gearTrain", new THREE.Mesh(cyl(0.03, 0.004, 48, 0.03), brass("gearTrain")), crown);
  own(K, "gearTrain", new THREE.Mesh(cyl(0.02, 0.003, 40), brass("gearTrain")), crown).position.y = -0.001;
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * TAU;
    const t = own(K, "gearTrain", new THREE.Mesh(box(0.0032, 0.007, 0.0055), brass("gearTrain")), crown);
    t.position.set(Math.cos(a) * 0.0275, 0.005, Math.sin(a) * 0.0275); t.rotation.y = -a;
  }
  own(K, "gearTrain", new THREE.Mesh(cyl(0.0035, 0.05, 10), K.mat("gearTrain", "steel")), gtG).position.set(JX, 0.045, JZ);
  own(K, "gearTrain", new THREE.Mesh(cyl(0.007, 0.006, 14), brass("gearTrain")), gtG).position.set(JX, 0.027, JZ);
  // cylinder pinion (horizontal axis) meshing the crown wheel
  const cylGear = new THREE.Group(); cylGear.position.set(-0.086, CY, CZ); gtG.add(cylGear);
  const cpin = own(K, "gearTrain", new THREE.Mesh(gear(14, 0.0024, 0.012, { hole: 0.004 }), brass("gearTrain")), cylGear); cpin.rotation.z = Math.PI / 2;
  // right-end worm wheel toward governor
  const wormWheel = new THREE.Group(); wormWheel.position.set(0.15, CY, CZ); gtG.add(wormWheel);
  const g4 = own(K, "gearTrain", new THREE.Mesh(gear(30, 0.0022, 0.006, { hole: 0.005 }), brass("gearTrain")), wormWheel); g4.rotation.z = Math.PI / 2;
  // bridge posts (bearing blocks) holding the cylinder pivots, with brass cap screws
  [-0.124, 0.128].forEach((x) => {
    own(K, "gearTrain", new THREE.Mesh(rbox(0.012, 0.056, 0.018, 0.002), brass("gearTrain")), gtG).position.set(x, 0.052, CZ);
    own(K, "gearTrain", new THREE.Mesh(box(0.016, 0.008, 0.02), brass("gearTrain")), gtG).position.set(x, 0.028, CZ);
    const bs = own(K, "gearTrain", new THREE.Mesh(cyl(0.0062, 0.004, 14), brass("gearTrain")), gtG); bs.rotation.z = Math.PI / 2; bs.position.set(x, CY, CZ);
    screw(gtG, K, "gearTrain", x, 0.083, CZ, 0.0035, brass("gearTrain"), slotDark);
  });

  // ── 3. pinCylinder: pinned brass cylinder with spiral melody pins ──
  const pcG = K.group("pinCylinder"); rootG.add(pcG);
  const cylSpin = new THREE.Group(); cylSpin.position.set(0, CY, CZ); pcG.add(cylSpin);
  const cylMesh = own(K, "pinCylinder", new THREE.Mesh(cyl(0.035, 0.225, 48), brass("pinCylinder")), cylSpin); cylMesh.rotation.z = Math.PI / 2;
  [-0.1125, 0.1125].forEach((x) => { const cap = own(K, "pinCylinder", new THREE.Mesh(cyl(0.0375, 0.004, 48), brass("pinCylinder")), cylSpin); cap.rotation.z = Math.PI / 2; cap.position.x = x; });
  // turned grooves at the ends
  [-0.104, 0.104].forEach((x) => { const gr = own(K, "pinCylinder", new THREE.Mesh(new THREE.TorusGeometry(0.0352, 0.0009, 6, 48), brass("pinCylinder")), cylSpin); gr.rotation.y = Math.PI / 2; gr.position.x = x; });
  const NT = 22, pins = [];
  const X0 = -0.097, DX = 0.194 / (NT - 1);
  for (let i = 0; i < NT; i++) {
    const x = X0 + i * DX;
    const nP = 2 + (i % 3 === 0 ? 1 : 0);
    for (let k = 0; k < nP; k++) {
      const a = (((i / NT) * 1.5 + k / nP) % 1) * TAU;
      const pin = own(K, "pinCylinder", new THREE.Mesh(cyl(0.0016, 0.0085, 6, 0.0011), pinMat), cylSpin);
      pin.position.set(x, Math.cos(a) * 0.0385, Math.sin(a) * 0.0385);
      pin.rotation.x = a;
      pins.push({ mesh: pin, x, a, i });
    }
  }
  const shaft = own(K, "pinCylinder", new THREE.Mesh(cyl(0.004, 0.28, 10), K.mat("pinCylinder", "steel")), pcG); shaft.rotation.z = Math.PI / 2; shaft.position.set(0.005, CY, CZ);

  // ── 4. steelComb: precision-tapered blued-steel tuned comb, lead bass weights, slotted brass screws ──
  const scG = K.group("steelComb"); rootG.add(scG);
  const combBase = own(K, "steelComb", new THREE.Mesh(box(0.222, 0.006, 0.046), bluedComb), scG); combBase.position.set(0, 0.031, 0.131);
  // tapered base thickness: thicker at bass side — add a thin wedge
  own(K, "steelComb", new THREE.Mesh(box(0.226, 0.004, 0.05), brass("steelComb")), scG).position.set(0, 0.026, 0.132); // brass bed under comb
  // clamp bar & slotted brass screws
  own(K, "steelComb", new THREE.Mesh(rbox(0.226, 0.004, 0.014, 0.001), brass("steelComb")), scG).position.set(0, 0.036, 0.146);
  [-0.1, -0.034, 0.034, 0.1].forEach((x) => screw(scG, K, "steelComb", x, 0.0395, 0.146, 0.0048, brass("steelComb"), slotDark));
  const teeth = [];
  for (let i = 0; i < NT; i++) {
    const x = X0 + i * DX, f = i / (NT - 1);
    const len = 0.094 - f * 0.044; // bass long ... treble short
    const wdt = 0.0072 - f * 0.0012;
    const piv = new THREE.Group(); piv.position.set(x, 0.0342, 0.108); scG.add(piv);
    const th = own(K, "steelComb", new THREE.Mesh(box(wdt, 0.0024 - f * 0.0009, len), bluedComb), piv); th.position.z = -len / 2;
    // tuned tip: slightly wider paddle at the tip of each tooth
    const tip = own(K, "steelComb", new THREE.Mesh(box(wdt + 0.0006, 0.0022 - f * 0.0009, 0.006), bluedComb), piv); tip.position.z = -len + 0.003;
    // lead tuning weights under bass teeth
    if (i < 8) { const lw = own(K, "steelComb", new THREE.Mesh(box(wdt - 0.0005, 0.005 + (8 - i) * 0.0006, 0.011), leadMat), piv); lw.position.set(0, -0.0035, -len + 0.008); }
    teeth.push({ piv, x, len, f, vib: 0, bend: 0 });
  }
  const noteGlows = teeth.map((t) => { const s = glow(scG, new THREE.SphereGeometry(0.0055, 10, 10), t.f < 0.5 ? 0xf59e0b : 0x38bdf8, 0); s.position.set(t.x, 0.05, 0.108 - t.len); return s; });

  // ── 5. governor: endless screw (worm) + high-speed brass air-vane fly ──
  const gvG = K.group("governor"); rootG.add(gvG);
  const GX = 0.15, GZ = 0.035;
  own(K, "governor", new THREE.Mesh(box(0.026, 0.006, 0.02), brass("governor")), gvG).position.set(GX + 0.044, 0.027, GZ);
  const govSpin = new THREE.Group(); govSpin.position.set(GX + 0.044, 0.03, GZ); gvG.add(govSpin);
  own(K, "governor", new THREE.Mesh(cyl(0.0032, 0.105, 10), K.mat("governor", "steel")), govSpin).position.y = 0.052;
  const worm = own(K, "governor", new THREE.Mesh(helix(0.0068, 0.03, 6, 0.002), brass("governor")), govSpin); worm.position.y = 0.025;
  own(K, "governor", new THREE.Mesh(cyl(0.0048, 0.032, 12), brass("governor")), govSpin).position.y = 0.04;
  // fly hub + two brass vanes with rolled edges
  own(K, "governor", new THREE.Mesh(cyl(0.006, 0.012, 14), brass("governor")), govSpin).position.y = 0.088;
  [-1, 1].forEach((s) => {
    const v = own(K, "governor", new THREE.Mesh(rbox(0.032, 0.024, 0.0014, 0.001), brass("governor")), govSpin); v.position.set(s * 0.021, 0.088, 0);
    const arm = own(K, "governor", new THREE.Mesh(cyl(0.0018, 0.012, 8), brass("governor")), govSpin); arm.rotation.z = Math.PI / 2; arm.position.set(s * 0.008, 0.088, 0);
    const edge = own(K, "governor", new THREE.Mesh(cyl(0.0014, 0.024, 8), brass("governor")), govSpin); edge.position.set(s * 0.037, 0.088, 0);
  });
  own(K, "governor", new THREE.Mesh(cyl(0.0045, 0.006, 12), brass("governor")), govSpin).position.y = 0.104;
  // top bracket: post + arm with jewel/pivot
  own(K, "governor", new THREE.Mesh(rbox(0.008, 0.085, 0.008, 0.002), brass("governor")), gvG).position.set(GX + 0.044, 0.066, GZ - 0.024);
  own(K, "governor", new THREE.Mesh(box(0.01, 0.005, 0.03), brass("governor")), gvG).position.set(GX + 0.044, 0.108, GZ - 0.012);
  screw(gvG, K, "governor", GX + 0.044, 0.03, GZ - 0.024, 0.0035, brass("governor"), slotDark);
  const airRings = [];
  for (let i = 0; i < 2; i++) { const r = glow(gvG, new THREE.RingGeometry(0.04, 0.043, 32), 0xa5f3fc, 0); r.rotation.x = -Math.PI / 2; r.position.set(GX + 0.044, 0.116 + i * 0.008, GZ); airRings.push(r); }

  // ── 7. brakeLever: start/stop lever with brake shoe on the governor fly ──
  const blG = K.group("brakeLever"); rootG.add(blG);
  const brakePiv = new THREE.Group(); brakePiv.position.set(0.235, 0.03, 0.10); blG.add(brakePiv);
  own(K, "brakeLever", new THREE.Mesh(cyl(0.004, 0.012, 10), brass("brakeLever")), blG).position.set(0.235, 0.03, 0.10);
  rod(brakePiv, K, "brakeLever", [0, 0, 0], [-0.05, 0.0, -0.058], 0.0026, K.mat("brakeLever", "steel"));
  own(K, "brakeLever", new THREE.Mesh(box(0.01, 0.012, 0.006), new THREE.MeshPhysicalMaterial({ color: 0x3a2a22, roughness: 0.8 })), brakePiv).position.set(-0.046, 0.0, -0.06);
  rod(brakePiv, K, "brakeLever", [0, 0, 0], [0.035, 0.0, 0.03], 0.0026, brass("brakeLever"));
  own(K, "brakeLever", new THREE.Mesh(cyl(0.006, 0.008, 12), brass("brakeLever")), brakePiv).position.set(0.037, 0, 0.032);
  // lever extension through the right wall to an outside knob
  rod(blG, K, "brakeLever", [0.25, 0.03, 0.115], [BW / 2 + 0.012, 0.03, 0.15], 0.0024, brass("brakeLever"));
  const knob = own(K, "brakeLever", new THREE.Mesh(cyl(0.006, 0.008, 14), brass("brakeLever")), blG); knob.rotation.z = Math.PI / 2; knob.position.set(BW / 2 + 0.014, 0.03, 0.151);

  const lb = [
    mkLabel20(K.root, "WIND KEY · COIL SPRING", "#f59e0b", -0.2, 0.2, 0.0, 0.22),
    mkLabel20(K.root, "GEAR TRAIN · STEADY TEMPO", "#fb923c", -0.08, 0.2, 0.0, 0.22),
    mkLabel20(K.root, "AIR-VANE GOVERNOR", "#a5f3fc", 0.17, 0.22, 0.0, 0.20),
    mkLabel20(K.root, "PINS LIFT COMB TEETH", "#ef4444", 0.0, 0.21, 0.0, 0.22),
    mkLabel20(K.root, "TEETH SNAP · RING AT PITCH", "#38bdf8", 0.0, 0.21, 0.04, 0.22),
    mkLabel20(K.root, "BEDPLATE → WOODEN BOX", "#22c55e", 0.0, 0.24, 0.02, 0.22),
  ];

  const hud = makeMusicBoxHud();
  const CAMS = [
    [[-0.17, 0.05, -0.02], 0.27, [-0.6, 0.42, 0.68]],
    [[-0.1, 0.04, -0.02], 0.25, [0.15, 0.75, 0.65]],
    [[0.17, 0.07, 0.03], 0.15, [0.45, 0.45, 0.77]],
    [[0.0, 0.06, 0.06], 0.22, [0.25, 0.6, 0.76]],
    [[0.0, 0.05, 0.07], 0.2, [-0.3, 0.6, 0.75]],
    [[0.0, 0.06, 0.0], 0.37, [0.3, 0.5, 0.81]],
  ];

  return {
    K, closeup: "steelComb", closeDir: [0.3, 1.2, 2.6], steps: MBOX_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      mainspring: [-0.08, 0.04, -0.03], gearTrain: [-0.02, 0.07, -0.04], pinCylinder: [0, 0.09, 0.0], steelComb: [0, 0.03, 0.09],
      governor: [0.08, 0.06, 0.0], bedplate: [0, -0.04, 0], brakeLever: [0.09, 0.02, 0.05], resonanceBox: [0, -0.07, -0.03],
    },
    animate(t) {
      const p = t % MBOX_T, S = musicBoxState(p), ph = S.ph;
      keySpin.rotation.x = -t * 2.2 * S.wind;
      arborSpin.rotation.y = -t * 2.2 * S.wind;
      pawlPiv.rotation.y = ph === 0 ? 0.12 * Math.max(0, Math.sin(t * 2.2 * 18)) : 0;
      barrelSpin.rotation.y = t * 0.25 * S.run;
      springSpin.scale.set(1 - 0.1 * S.wind, 1, 1 - 0.1 * S.wind);
      const ca = t * 0.9 * S.run;
      cylSpin.rotation.x = ca; cylGear.rotation.x = ca; wormWheel.rotation.x = ca;
      interSpin.rotation.y = -t * 0.25 * (64 / 24) * S.run;
      jSpin.rotation.y = t * 0.25 * (64 / 24) * (12 / 30) * S.run;
      govSpin.rotation.y = t * 22 * S.gov * (1 - S.brake);
      airRings.forEach((r, i) => { const k = (t * 1.5 + i * 0.5) % 1; r.material.opacity = S.gov * (1 - k) * 0.6; r.scale.setScalar(1 + k * 0.5); });
      brakePiv.rotation.y = -0.35 * (1 - S.brake);
      windGlow.material.opacity = ph === 0 ? 0.4 + 0.3 * Math.sin(t * 6) : 0;
      teeth.forEach((th, i) => {
        let lift = 0, strike = 0;
        if (S.run > 0.05) {
          for (const pn of pins) {
            if (pn.i !== i) continue;
            let d = ((pn.a + ca) % TAU + TAU) % TAU;
            let dd = Math.atan2(Math.sin(d - Math.PI / 2), Math.cos(d - Math.PI / 2));
            if (dd < 0.0 && dd > -0.55) lift = Math.max(lift, 1 + dd / 0.55);
            if (dd >= 0.0 && dd < 0.25) strike = Math.max(strike, 1 - dd / 0.25);
          }
        }
        th.bend += (lift - th.bend) * 0.35;
        th.piv.rotation.x = -0.16 * th.bend * S.pluck;
        const vibAmp = Math.max(strike * S.pluck, 0) * (ph >= 4 ? 1 : 0.6);
        th.piv.rotation.x += Math.sin(t * (38 + i * 3.2)) * 0.05 * vibAmp;
        noteGlows[i].material.opacity = vibAmp * 0.85;
        noteGlows[i].scale.setScalar(1 + vibAmp * 0.6);
      });
      const amp = S.res;
      bpGlow.material.opacity = amp * (0.2 + 0.12 * Math.abs(Math.sin(t * 7)));
      setEm(zincMat, [0.9, 0.7, 0.3], amp * 0.25);
      boxWaves.forEach((w, i) => { const k = (t * 0.7 + i * 0.33) % 1; w.material.opacity = amp * (1 - k) * 0.7; w.scale.setScalar(1 + k * 4.5); });
      fadeLb20(lb, ph); fitLabels20(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #84 木吉他 Acoustic Guitar (X-bracing & resonance box) — v53 authentic luthiery
// ═══════════════════════════════════════════════════════════════════════════════
function guitarOutline(scale = 1, yOff = 0) {
  // dreadnought right half outline from tail (bottom) to neck joint (top), then mirrored; shape drawn in XY
  const half = [[0, -0.25], [0.075, -0.247], [0.135, -0.228], [0.168, -0.19], [0.178, -0.14], [0.172, -0.09], [0.15, -0.045], [0.128, -0.005], [0.124, 0.03], [0.134, 0.07], [0.14, 0.11], [0.128, 0.15], [0.095, 0.18], [0.05, 0.196], [0.0, 0.2]];
  const pts = [...half.map(([x, y]) => [x * scale, y * scale + yOff]), ...half.slice(1, -1).reverse().map(([x, y]) => [-x * scale, y * scale + yOff])];
  const curve = new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  const s = new THREE.Shape(curve.getPoints(160)); s.closePath(); return s;
}
// scalloped brace: side profile with parabolic top, scalloped scoops, tapered ends; length along X, height along +Y, thickness along Z
function scallopedBraceGeo(len, w, h, scoops = 3) {
  const s = new THREE.Shape();
  s.moveTo(-len / 2, 0);
  const N = 80;
  for (let i = 0; i <= N; i++) {
    const u = i / N, x = -len / 2 + u * len;
    const env = Math.pow(Math.sin(Math.PI * u), 0.55);
    const sc = scoops > 0 ? 1 - 0.42 * Math.pow(Math.max(0, Math.sin(u * Math.PI * scoops)), 2) * (u > 0.12 && u < 0.88 ? 1 : 0) : 1;
    s.lineTo(x, Math.max(0.0012, h * env * sc));
  }
  s.lineTo(len / 2, 0); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelThickness: 0.0006, bevelSize: 0.0006, bevelSegments: 1 });
  g.translate(0, 0, -w / 2); g.computeVertexNormals(); return g;
}
// place a brace under the top: from a to b in XY, hanging downward (-z) from zTop
function placeBrace(parent, K, id, geo, a, b, zTop, mat) {
  const m = own(K, id, new THREE.Mesh(geo, mat), parent);
  const dx = b[0] - a[0], dy = b[1] - a[1];
  // geometry: length X, height +Y, thickness Z. Rx(-90°): height +Y -> -Z, thickness Z -> +Y. Then Rz turns the length.
  const L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
  // columns: local X -> brace direction, local Y (height) -> -Z, local Z (thickness) -> in-plane perpendicular
  m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(ux, uy, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(-uy, ux, 0)));
  m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, zTop);
  return m;
}
export function buildAcousticGuitar() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0, 0.0, 0); rootG.rotation.x = -0.22; K.root.add(rootG);

  const spruceTop = woodMat("#f0d29a", "#c9a060", { rough: 0.5, clear: 0.45 });
  const spruceSolid = woodMat("#ecc98c", "#c49a58", { rough: 0.62, clear: 0.15 });
  const mahogany = woodMat("#6e2f1c", "#3e160a", { rough: 0.28, clear: 0.9 });
  const mahogSide = woodMat("#6e2f1c", "#3e160a", { rough: 0.28, clear: 0.9, vertical: false });
  const roseWood = woodMat("#3b2216", "#1d0f08", { rough: 0.38, clear: 0.5 });
  const bindingMat = new THREE.MeshPhysicalMaterial({ color: 0xf3ead2, roughness: 0.35, clearcoat: 0.5 });
  const purflingMat = new THREE.MeshPhysicalMaterial({ color: 0x1c120c, roughness: 0.5 });
  const boneMat = new THREE.MeshPhysicalMaterial({ color: 0xf7f1e0, roughness: 0.35 });
  const inlayMat = new THREE.MeshPhysicalMaterial({ color: 0xf5efe0, roughness: 0.2, iridescence: 0.6, clearcoat: 1 });
  const pickguardMat = new THREE.MeshPhysicalMaterial({ color: 0x2a1a12, roughness: 0.25, clearcoat: 0.9 });
  const nickel = (id) => K.mat(id, "steel");

  const DEPTH = 0.1, TOPZ = DEPTH / 2;

  // ── 8. bodyChamber: mahogany sides + back, kerfed lining, back braces, neck/tail blocks ──
  const bcG = K.group("bodyChamber"); rootG.add(bcG);
  const outer = guitarOutline(1, 0), inner = guitarOutline(0.965, 0);
  const sideShape = outer; sideShape.holes.push(new THREE.Path(inner.getPoints(160).reverse()));
  own(K, "bodyChamber", new THREE.Mesh(slabZ(sideShape, DEPTH - 0.006, 0), mahogSide), bcG);
  const back = own(K, "bodyChamber", new THREE.Mesh(slabZ(guitarOutline(1, 0), 0.0035, 0), mahogany), bcG); back.position.z = -TOPZ + 0.0018;
  // back centre seam strip
  own(K, "bodyChamber", new THREE.Mesh(box(0.004, 0.44, 0.0008), purflingMat), bcG).position.set(0, -0.025, -TOPZ - 0.0002);
  // back braces (ladder bracing) with scalloped tops facing inward
  for (let i = 0; i < 4; i++) {
    const L = 0.27 - Math.abs(i - 1.5) * 0.035;
    const br = own(K, "bodyChamber", new THREE.Mesh(scallopedBraceGeo(L, 0.007, 0.013, 0), spruceSolid), bcG);
    br.position.set(0, -0.17 + i * 0.062, -TOPZ + 0.0035);
  }
  // kerfed lining: small spruce blocks along the inside of the rim, top and back
  {
    const pts = outlinePts(guitarOutline(0.955, 0), 120);
    for (let i = 0; i < pts.length - 1; i += 2) {
      const p = pts[i], q = pts[i + 1];
      const ang = Math.atan2(q.y - p.y, q.x - p.x), L = Math.hypot(q.x - p.x, q.y - p.y) * 1.6;
      [TOPZ - 0.008, -TOPZ + 0.008].forEach((z) => {
        const k = own(K, "bodyChamber", new THREE.Mesh(box(L, 0.006, 0.009), spruceSolid), bcG);
        k.position.set(p.x * 0.985, p.y * 0.985 - 0.0005, z); k.rotation.z = ang;
      });
    }
  }
  // neck block & tail block
  own(K, "bodyChamber", new THREE.Mesh(box(0.06, 0.035, DEPTH - 0.01), spruceSolid), bcG).position.set(0, 0.178, 0);
  own(K, "bodyChamber", new THREE.Mesh(box(0.05, 0.03, DEPTH - 0.01), spruceSolid), bcG).position.set(0, -0.228, 0);
  // binding + purfling around front and back edges
  const bindRing = (s1, s2) => { const b = guitarOutline(s1, 0); b.holes.push(new THREE.Path(guitarOutline(s2, 0).getPoints(160).reverse())); return b; };
  const bind = own(K, "bodyChamber", new THREE.Mesh(slabZ(bindRing(1.012, 0.99), 0.004, 0), bindingMat), bcG); bind.position.z = TOPZ - 0.001;
  const purf = own(K, "bodyChamber", new THREE.Mesh(slabZ(bindRing(0.99, 0.984), 0.0042, 0), purflingMat), bcG); purf.position.z = TOPZ - 0.001;
  const bindB = own(K, "bodyChamber", new THREE.Mesh(slabZ(bindRing(1.012, 0.99), 0.004, 0), bindingMat), bcG); bindB.position.z = -TOPZ + 0.001;
  // end pin
  const ep = own(K, "bodyChamber", new THREE.Mesh(cyl(0.0045, 0.008, 12, 0.0055), boneMat), bcG); ep.rotation.x = Math.PI / 2; ep.position.set(0, -0.249, 0);

  // ── 5. soundboard: solid spruce top with a clean cutaway window over the bass side of the lower bout ──
  const sbG = K.group("soundboard"); rootG.add(sbG);
  const topShape = guitarOutline(0.988, 0);
  const hole = new THREE.Path(); hole.absarc(0, 0.062, 0.046, 0, TAU, true); topShape.holes.push(hole);
  const WIN = { x: -0.062, y: -0.088, w: 0.15, h: 0.19, r: 0.03 };
  topShape.holes.push(roundedRectPath(WIN.x, WIN.y, WIN.w, WIN.h, WIN.r));
  const topArch = (x, y) => 0.0022 * Math.max(0, 1 - (x / 0.19) ** 2 - ((y + 0.025) / 0.24) ** 2);
  const top = own(K, "soundboard", new THREE.Mesh(archedSlab(topShape, 0.0032, topArch), spruceTop), sbG); top.position.z = TOPZ;
  // window rim (cut edge showing top thickness) — thin dark line around the opening
  const rimO = roundedRectPath(WIN.x, WIN.y, WIN.w + 0.004, WIN.h + 0.004, WIN.r + 0.002);
  const rimS = new THREE.Shape(rimO.getPoints(60)); rimS.holes.push(roundedRectPath(WIN.x, WIN.y, WIN.w, WIN.h, WIN.r));
  const wr = own(K, "soundboard", new THREE.Mesh(slabZ(rimS, 0.0008, 0), cutEdge()), sbG); wr.position.z = TOPZ + 0.0022;
  function cutEdge() { return new THREE.MeshPhysicalMaterial({ color: 0xd9b27a, roughness: 0.8 }); }
  const topGlow = glow(sbG, slabZ(guitarOutline(0.97, 0), 0.001), 0xfbbf24, 0); topGlow.position.z = TOPZ + 0.0035;
  // pickguard on the treble side below the soundhole
  const pg = new THREE.Shape(); pg.moveTo(0.052, 0.03); pg.bezierCurveTo(0.12, 0.035, 0.135, -0.07, 0.075, -0.085); pg.bezierCurveTo(0.058, -0.05, 0.046, -0.01, 0.052, 0.03);
  own(K, "soundboard", new THREE.Mesh(slabZ(pg, 0.001, 0), pickguardMat), sbG).position.z = TOPZ + 0.0022;

  // ── 6. xBracing: scalloped spruce X braces + tone bars + bridge plate (seen through the window) ──
  const xbG = K.group("xBracing"); rootG.add(xbG);
  const braceZ = TOPZ - 0.0016;
  const braceLen = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const mkBrace = (a, b, w, h, scoops) => placeBrace(xbG, K, "xBracing", scallopedBraceGeo(braceLen(a, b), w, h, scoops), a, b, braceZ, spruceSolid);
  mkBrace([-0.03, 0.15], [0.125, -0.2], 0.008, 0.016, 3);
  mkBrace([0.03, 0.15], [-0.125, -0.2], 0.008, 0.016, 3);
  mkBrace([-0.075, -0.085], [0.135, -0.14], 0.0065, 0.012, 2); // tone bars
  mkBrace([0.075, -0.085], [-0.135, -0.14], 0.0065, 0.012, 2);
  mkBrace([-0.075, 0.135], [0.075, 0.135], 0.007, 0.012, 0); // upper transverse brace
  mkBrace([-0.11, -0.215], [0.11, -0.215], 0.006, 0.009, 0);
  // finger braces beside the soundhole
  mkBrace([-0.07, 0.1], [-0.105, 0.02], 0.005, 0.007, 0);
  mkBrace([0.07, 0.1], [0.105, 0.02], 0.005, 0.007, 0);
  // bridge plate under the bridge
  const bplate = own(K, "xBracing", new THREE.Mesh(rbox(0.15, 0.04, 0.0025, 0.004), woodMat("#d8b27a", "#8a6234", { rough: 0.6, clear: 0.2, vertical: false })), xbG);
  bplate.position.set(0, -0.128, TOPZ - 0.003);
  const xbGlow = glow(xbG, new THREE.SphereGeometry(0.012, 12, 12), 0xfb923c, 0); xbGlow.position.set(0, -0.035, braceZ - 0.012);

  // ── 7. soundhole: inlaid rosette + Helmholtz air ──
  const shG = K.group("soundhole"); rootG.add(shG);
  const ring = (r0, r1, col, z, extra = {}) => { const m = own(K, "soundhole", new THREE.Mesh(new THREE.RingGeometry(r0, r1, 64), new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.45, side: THREE.DoubleSide, ...extra })), shG); m.position.set(0, 0.062, z); return m; };
  ring(0.046, 0.06, 0x2b1a10, TOPZ + 0.0022);
  ring(0.0485, 0.0505, 0xe8d3a0, TOPZ + 0.0026);
  ring(0.0545, 0.0565, 0xe8d3a0, TOPZ + 0.0026);
  ring(0.0515, 0.0535, 0x8a3b22, TOPZ + 0.0026);
  // soundhole inner rim lining
  const hr = own(K, "soundhole", new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.006, 48, 1, true), spruceSolid), shG); hr.rotation.x = Math.PI / 2; hr.position.set(0, 0.062, TOPZ - 0.003);
  const airPuffs = [];
  for (let i = 0; i < 4; i++) { const r = glow(shG, new THREE.RingGeometry(0.038, 0.043, 48), 0x38bdf8, 0); r.position.set(0, 0.062, TOPZ + 0.004); airPuffs.push(r); }
  const cavityGlow = glow(shG, new THREE.CircleGeometry(0.043, 40), 0x38bdf8, 0); cavityGlow.position.set(0, 0.062, TOPZ - 0.004);

  // ── 2. fretboard: tapered mahogany neck, rosewood fretboard, nickel frets, pearl inlays, bone nut ──
  const fbG = K.group("fretboard"); rootG.add(fbG);
  // tapered neck: wider & deeper at the heel
  const neckGeo = new THREE.CylinderGeometry(0.024, 0.03, 0.29, 24, 1, false, 0, Math.PI);
  const neck = own(K, "fretboard", new THREE.Mesh(neckGeo, mahogany), fbG); neck.scale.z = 0.8; neck.position.set(0, 0.335, -0.001);
  const Y_NUT = 0.478, Y_BODY = 0.2;
  const fbShape = new THREE.Shape(); fbShape.moveTo(-0.0215, Y_NUT); fbShape.lineTo(0.0215, Y_NUT); fbShape.lineTo(0.027, 0.1); fbShape.lineTo(-0.027, 0.1); fbShape.closePath();
  const fbd = own(K, "fretboard", new THREE.Mesh(slabZ(fbShape, 0.0055, 0.0006), roseWood), fbG); fbd.position.z = 0.0035;
  const fretY = (n) => Y_NUT - 0.65 * (1 - Math.pow(2, -n / 12));
  const fbHalfW = (y) => 0.0215 + (Y_NUT - y) / (Y_NUT - 0.1) * 0.0055;
  for (let i = 1; i <= 20; i++) {
    const y = fretY(i);
    const fr = own(K, "fretboard", new THREE.Mesh(cyl(0.0012, fbHalfW(y) * 2 + 0.001, 8, 0.0012), nickel("fretboard")), fbG); fr.rotation.z = Math.PI / 2; fr.scale.z = 1.4; fr.position.set(0, y, 0.0068);
  }
  [3, 5, 7, 9, 12, 15, 17].forEach((n) => {
    const y = (fretY(n) + fretY(n - 1)) / 2;
    if (n === 12) { [-0.008, 0.008].forEach((x) => { const d = own(K, "fretboard", new THREE.Mesh(cyl(0.0035, 0.001, 18), inlayMat), fbG); d.rotation.x = Math.PI / 2; d.position.set(x, y, 0.0064); }); }
    else { const d = own(K, "fretboard", new THREE.Mesh(cyl(0.0035, 0.001, 18), inlayMat), fbG); d.rotation.x = Math.PI / 2; d.position.set(0, y, 0.0064); }
  });
  // side dots on the bass edge of the fretboard
  [3, 5, 7, 9, 12, 15].forEach((n) => { const y = (fretY(n) + fretY(n - 1)) / 2; const d = own(K, "fretboard", new THREE.Mesh(cyl(0.0014, 0.001, 10), inlayMat), fbG); d.rotation.z = Math.PI / 2; d.position.set(-fbHalfW(y) - 0.0002, y, 0.003); });
  // bone nut with 6 slots
  own(K, "fretboard", new THREE.Mesh(box(0.045, 0.0055, 0.008), boneMat), fbG).position.set(0, Y_NUT + 0.0025, 0.0065);
  for (let i = 0; i < 6; i++) own(K, "fretboard", new THREE.Mesh(box(0.0012, 0.0058, 0.0015), purflingMat), fbG).position.set(-0.0185 + i * 0.0074, Y_NUT + 0.0025, 0.0102);
  // heel
  const heel = own(K, "fretboard", new THREE.Mesh(lathe([[0.001, 0], [0.026, 0], [0.03, 0.02], [0.028, 0.05], [0.02, 0.062], [0.001, 0.064]], 20), mahogany), fbG); heel.rotation.x = Math.PI / 2; heel.scale.x = 0.9; heel.position.set(0, 0.2, -0.012);
  // pressing finger (appears in step 2)
  const finger = new THREE.Group(); fbG.add(finger);
  const fg = own(K, "fretboard", new THREE.Mesh(cyl(0.0085, 0.05, 14, 0.0105), new THREE.MeshPhysicalMaterial({ color: 0xf1c6a4, roughness: 0.6 })), finger); fg.rotation.x = 0.9; fg.position.set(0.0, 0.0, 0.03);
  const ftip = own(K, "fretboard", new THREE.Mesh(new THREE.SphereGeometry(0.0088, 14, 12), new THREE.MeshPhysicalMaterial({ color: 0xf1c6a4, roughness: 0.6 })), finger); ftip.position.set(0, -0.019, 0.006);
  finger.position.set(0.004, (fretY(5) + fretY(4)) / 2, 0.012);

  // ── 1. tuningPegs: angled headstock + 6 open-back geared tuning machines ──
  const tpG = K.group("tuningPegs"); rootG.add(tpG);
  const hsG = new THREE.Group(); hsG.position.set(0, Y_NUT + 0.004, -0.002); hsG.rotation.x = -0.24; tpG.add(hsG);
  const hsShape = new THREE.Shape();
  hsShape.moveTo(-0.0225, 0); hsShape.lineTo(0.0225, 0); hsShape.lineTo(0.03, 0.03); hsShape.lineTo(0.036, 0.07); hsShape.lineTo(0.037, 0.12);
  hsShape.quadraticCurveTo(0.037, 0.15, 0.02, 0.156); hsShape.lineTo(-0.012, 0.158); hsShape.quadraticCurveTo(-0.036, 0.156, -0.037, 0.13);
  hsShape.lineTo(-0.036, 0.07); hsShape.lineTo(-0.03, 0.03); hsShape.closePath();
  const hs = own(K, "tuningPegs", new THREE.Mesh(slabZ(hsShape, 0.013, 0.0015), mahogany), hsG); hs.position.z = -0.004;
  // headstock veneer
  const ven = own(K, "tuningPegs", new THREE.Mesh(slabZ(hsShape, 0.0012, 0), roseWood), hsG); ven.position.z = 0.0032; ven.scale.set(0.96, 0.97, 1);
  const tunerSpin = [];
  const POST_Y = [0.035, 0.078, 0.121];
  POST_Y.forEach((y) => [-1, 1].forEach((s) => {
    // capstan post through the headstock with string hole
    const post = new THREE.Group(); post.position.set(s * 0.02, y, 0); post.rotation.x = Math.PI / 2; hsG.add(post);
    own(K, "tuningPegs", new THREE.Mesh(cyl(0.0036, 0.022, 14), nickel("tuningPegs")), post).position.y = 0.004;
    own(K, "tuningPegs", new THREE.Mesh(cyl(0.0052, 0.0025, 14), nickel("tuningPegs")), post).position.y = 0.0045;
    tunerSpin.push(post);
    // open-back housing on the rear: worm wheel + worm shaft + button
    const wheel = own(K, "tuningPegs", new THREE.Mesh(gear(14, 0.0011, 0.003, { hole: 0.0036 }), brassGear()), hsG); wheel.rotation.x = Math.PI / 2; wheel.position.set(s * 0.02, y, -0.0125);
    const wshaft = own(K, "tuningPegs", new THREE.Mesh(helix(0.0032, 0.02, 6, 0.001), nickel("tuningPegs")), hsG); wshaft.rotation.z = Math.PI / 2; wshaft.position.set(s * 0.024, y, -0.0125);
    const plate = own(K, "tuningPegs", new THREE.Mesh(rbox(0.03, 0.016, 0.0015, 0.002), nickel("tuningPegs")), hsG); plate.position.set(s * 0.024, y, -0.0155);
    const btn = own(K, "tuningPegs", new THREE.Mesh(lathe([[0.001, 0], [0.004, 0], [0.007, 0.006], [0.006, 0.018], [0.008, 0.024], [0.005, 0.028], [0.001, 0.028]], 16), nickel("tuningPegs")), hsG);
    btn.rotation.z = s * Math.PI / 2; btn.position.set(s * 0.037, y, -0.0125);
  }));
  function brassGear() { return K.mat("tuningPegs", "brass"); }

  // ── 3. strings: six strings (bronze-wound bass, plain steel treble) posts -> nut -> saddle -> bridge pins ──
  const stG = K.group("strings"); rootG.add(stG);
  const Y_SAD = -0.118, SZ = 0.0125;
  const strings = [], ribbons = [];
  const postWorld = (i) => {
    const s = i < 3 ? -1 : 1, k = i < 3 ? i : 5 - i; // bass strings to the near posts
    const v = new THREE.Vector3(s * 0.02, POST_Y[k], 0.012);
    hsG.updateMatrix(); v.applyMatrix4(hsG.matrix); return v;
  };
  for (let i = 0; i < 6; i++) {
    const xn = -0.0185 + i * 0.0074, xs = -0.0275 + i * 0.011;
    const rr = i < 3 ? 0.0013 - i * 0.00015 : 0.00065 - (i - 3) * 0.00008;
    const s = rod(stG, K, "strings", [xn, Y_NUT, 0.0112], [xs, Y_SAD, SZ], rr, i < 3 ? K.mat("strings", "brass") : K.mat("strings", "wire"), 6);
    strings.push({ mesh: s, xn, xs });
    if (i < 3) {
      // wound bass strings: fine helical winding
      const A = new THREE.Vector3(xn, Y_NUT, 0.0112), B = new THREE.Vector3(xs, Y_SAD, SZ);
      const L = A.distanceTo(B), turns = Math.round(L / 0.0022);
      const w = own(K, "strings", new THREE.Mesh(helix(rr + 0.00025, L, turns, 0.00022), K.mat("strings", "copper")), stG);
      w.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); w.position.copy(A);
    }
    const pw = postWorld(i);
    rod(stG, K, "strings", [xn, Y_NUT, 0.0112], [pw.x, pw.y, pw.z], rr * 0.9, i < 3 ? K.mat("strings", "brass") : K.mat("strings", "wire"), 6);
    // winding on the post
    const wind = own(K, "strings", new THREE.Mesh(helix(0.0042, 0.006, 3, 0.0006), i < 3 ? K.mat("strings", "brass") : K.mat("strings", "wire")), stG); wind.rotation.x = Math.PI / 2; wind.position.set(pw.x, pw.y, pw.z - 0.004);
    // behind the saddle down to the bridge pin
    rod(stG, K, "strings", [xs, Y_SAD, SZ], [xs, -0.134, TOPZ + 0.012], rr, i < 3 ? K.mat("strings", "brass") : K.mat("strings", "wire"), 6);
    ribbons.push(waveRibbon(stG, [[xn, Y_NUT, 0.0125], [xs, Y_SAD, SZ + 0.001]], i < 3 ? 0xf59e0b : 0x38bdf8, 0.002));
  }

  // ── 4. bridgeSaddle: rosewood bridge, compensated bone saddle, 6 bridge pins ──
  const bsG = K.group("bridgeSaddle"); rootG.add(bsG);
  const brShape = new THREE.Shape();
  brShape.moveTo(-0.078, -0.104); brShape.quadraticCurveTo(-0.084, -0.122, -0.076, -0.146); brShape.lineTo(0.076, -0.146); brShape.quadraticCurveTo(0.084, -0.122, 0.078, -0.104);
  brShape.quadraticCurveTo(0.04, -0.1, 0, -0.1); brShape.quadraticCurveTo(-0.04, -0.1, -0.078, -0.104); brShape.closePath();
  const bridge = own(K, "bridgeSaddle", new THREE.Mesh(slabZ(brShape, 0.009, 0.0012), roseWood), bsG); bridge.position.z = TOPZ + 0.0045;
  // compensated saddle: slightly slanted, taller on bass side
  const saddle = own(K, "bridgeSaddle", new THREE.Mesh(box(0.07, 0.0032, 0.0075), boneMat), bsG); saddle.position.set(0, Y_SAD, TOPZ + 0.0105); saddle.rotation.z = -0.035;
  for (let i = 0; i < 6; i++) {
    const xs = -0.0275 + i * 0.011;
    const pn = own(K, "bridgeSaddle", new THREE.Mesh(cyl(0.0028, 0.009, 12, 0.0038), boneMat), bsG); pn.rotation.x = Math.PI / 2; pn.position.set(xs, -0.134, TOPZ + 0.0105);
    const dot = own(K, "bridgeSaddle", new THREE.Mesh(cyl(0.0016, 0.001, 10), purflingMat), bsG); dot.rotation.x = Math.PI / 2; dot.position.set(xs, -0.134, TOPZ + 0.0152);
  }
  const bridgeGlow = glow(bsG, new THREE.SphereGeometry(0.014, 12, 12), 0xfb923c, 0); bridgeGlow.position.set(0, -0.115, TOPZ + 0.012);
  // pick (appears while plucking)
  const pickShape = new THREE.Shape(); pickShape.moveTo(0, -0.012); pickShape.quadraticCurveTo(0.011, -0.004, 0.008, 0.008); pickShape.quadraticCurveTo(0, 0.012, -0.008, 0.008); pickShape.quadraticCurveTo(-0.011, -0.004, 0, -0.012);
  const pick = own(K, "strings", new THREE.Mesh(slabZ(pickShape, 0.0012, 0), new THREE.MeshPhysicalMaterial({ color: 0xf97316, roughness: 0.35, clearcoat: 0.6 })), stG);

  const lb = [
    mkLabel20(K.root, "WORM-GEAR TUNERS · TENSION", "#f59e0b", 0.2, 0.47, 0.05, 0.2),
    mkLabel20(K.root, "FRET SHORTENS STRING", "#fb923c", 0.14, 0.28, 0.04, 0.20),
    mkLabel20(K.root, "TRANSVERSE STANDING WAVE", "#38bdf8", -0.16, 0.12, 0.05, 0.22),
    mkLabel20(K.root, "SADDLE & BRIDGE ROCK", "#ef4444", 0.18, -0.2, 0.05, 0.18),
    mkLabel20(K.root, "SCALLOPED X-BRACING", "#a855f7", -0.16, -0.05, 0.05, 0.20),
    mkLabel20(K.root, "HELMHOLTZ AIR · SOUNDHOLE", "#22c55e", 0.16, 0.07, 0.06, 0.22),
  ];

  const hud = makeGuitarHud();
  const CAMS = [
    [[0.0, 0.55, 0.0], 0.17, [0.3, 0.12, 0.95]],
    [[0.0, 0.32, 0.0], 0.15, [0.3, 0.2, 0.93]],
    [[0.0, -0.02, 0.0], 0.46, [0.15, 0.1, 0.98]],
    [[0.0, -0.11, 0.01], 0.2, [0.25, 0.35, 0.9]],
    [[0.0, -0.05, 0.0], 0.28, [0.35, 0.55, 0.76]],
    [[0.0, 0.06, 0.0], 0.44, [0.2, 0.2, 0.96]],
  ];

  return {
    K, closeup: "xBracing", closeDir: [0.4, 1.4, 2.6], steps: GUITAR_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      tuningPegs: [0, 0.07, 0], fretboard: [0, 0.03, -0.05], strings: [0, 0, 0.08], bridgeSaddle: [0, -0.03, 0.07],
      soundboard: [0, 0, 0.05], xBracing: [0, 0, -0.02], soundhole: [0, 0.02, 0.09], bodyChamber: [0, 0, -0.07],
    },
    animate(t) {
      const p = t % GUITAR_T, S = guitarState(p), ph = S.ph;
      tunerSpin.forEach((tp) => { tp.rotation.z = ph === 0 ? t * 2.5 * S.tune : 0; });
      finger.visible = S.finger > 0.02; finger.position.z = 0.012 + (1 - S.finger) * 0.05;
      pick.visible = S.pluck > 0.02;
      pick.position.set(0.012 + Math.sin(t * 9) * 0.014, -0.03, SZ + 0.008);
      pick.rotation.z = Math.sin(t * 9) * 0.3;
      const L0 = Y_NUT - Y_SAD, frY = (fretY(5) + fretY(4)) / 2;
      strings.forEach((s, i) => {
        const active = i === 2 || ph >= 4;
        const amp = S.vib * (active ? 1 : 0.35);
        ribbons[i].mesh.material.opacity = amp * 0.75;
        ribbons[i].update((u) => {
          const y = Y_NUT - u * L0;
          if (S.finger > 0.5 && y < frY) { const uu = (frY - y) / (frY - Y_SAD); return Math.sin(uu * Math.PI) * Math.sin(t * 34 + i) * 0.006 * amp; }
          if (S.finger > 0.5) return 0;
          return Math.sin(u * Math.PI) * Math.sin(t * 30 + i * 0.7) * 0.007 * amp;
        });
      });
      bridge.position.z = TOPZ + 0.0045 + Math.sin(t * 30) * 0.0012 * S.bridge;
      bridgeGlow.material.opacity = S.bridge * (0.45 + 0.3 * Math.sin(t * 8));
      xbGlow.material.opacity = S.brace * (0.4 + 0.3 * Math.sin(t * 7));
      topGlow.material.opacity = S.top * (0.16 + 0.1 * Math.abs(Math.sin(t * 15)));
      top.position.z = TOPZ + Math.sin(t * 30) * 0.0008 * S.top;
      airPuffs.forEach((r, i) => { const k = (t * 1.1 + i * 0.25) % 1; r.material.opacity = S.helm * (1 - k) * 0.8; r.scale.setScalar(1 + k * 2.2); r.position.z = TOPZ + 0.004 + k * 0.05; });
      cavityGlow.material.opacity = S.helm * (0.3 + 0.3 * Math.abs(Math.sin(t * 10)));
      fadeLb20(lb, ph); fitLabels20(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #85 小提琴 Violin (bow stick-slip, soundpost & bass bar) — v53 authentic luthiery
// ═══════════════════════════════════════════════════════════════════════════════
function violinOutline(scale = 1) {
  // right half from bottom block to top block, with pointed corners at the C-bout; mirrored
  const half = [[0, -0.205], [0.045, -0.203], [0.078, -0.19], [0.096, -0.165], [0.101, -0.135], [0.096, -0.105], [0.08, -0.08], [0.062, -0.062],
    [0.058, -0.052], [0.066, -0.046], [0.052, -0.036], [0.043, -0.012], [0.046, 0.012], [0.056, 0.03], [0.066, 0.038], [0.058, 0.046],
    [0.064, 0.056], [0.078, 0.08], [0.083, 0.11], [0.078, 0.14], [0.06, 0.16], [0.032, 0.172], [0, 0.175]];
  const pts = [...half.map(([x, y]) => [x * scale, y * scale]), ...half.slice(1, -1).reverse().map(([x, y]) => [-x * scale, y * scale])];
  const curve = new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  const s = new THREE.Shape(curve.getPoints(220)); s.closePath(); return s;
}
// violin arching: raised centre, recurve channel near the edge
function violinArch(H) {
  return (x, y) => {
    const r = Math.min(1, Math.hypot(x / 0.1, (y + 0.015) / 0.2));
    return H * (Math.cos(r * Math.PI / 2) ** 1.3) - H * 0.12 * Math.exp(-(((r - 0.9) / 0.07) ** 2));
  };
}
export function buildViolin() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0, 0.0, 0); rootG.rotation.x = -0.25; rootG.scale.setScalar(0.86); K.root.add(rootG);

  const spruceTop = woodMat("#f0d29a", "#c9a060", { rough: 0.5, clear: 0.45 });
  const spruceSolid = woodMat("#d9a85e", "#8a5a22", { rough: 0.62, clear: 0.15 });
  const mapleFl = woodMat("#b5651d", "#6e3408", { rough: 0.26, clear: 0.95, vertical: false, repeat: 3 });
  const mapleRib = woodMat("#b5651d", "#6e3408", { rough: 0.26, clear: 0.95, vertical: false, repeat: 3 });
  const ebony = new THREE.MeshPhysicalMaterial({ color: 0x15110e, roughness: 0.32, clearcoat: 0.6 });
  const hairMat = new THREE.MeshPhysicalMaterial({ color: 0xf4efe2, roughness: 0.6, transparent: true, opacity: 0.85 });
  const purfling = new THREE.MeshPhysicalMaterial({ color: 0x1a120c, roughness: 0.5 });
  const purfWhite = new THREE.MeshPhysicalMaterial({ color: 0xefe3c4, roughness: 0.5 });
  const pernambuco = woodMat("#8a3f1c", "#4e1f0a", { rough: 0.3, clear: 0.8 });
  const bridgeMaple = woodMat("#e6c28e", "#b8905a", { rough: 0.55, clear: 0.2, vertical: false });
  const boneM = new THREE.MeshPhysicalMaterial({ color: 0xf4eedc, roughness: 0.4 });

  const DEPTH = 0.034, TOPZ = DEPTH / 2;
  const archT = violinArch(0.015), archB = violinArch(0.014);

  // ── 8. backPlate: flamed maple ribs (cutaway window on bass side) + arched back, corner/end blocks, linings ──
  const bpG = K.group("backPlate"); rootG.add(bpG);
  const sideShape = violinOutline(1); sideShape.holes.push(new THREE.Path(violinOutline(0.955).getPoints(220).reverse()));
  const ribsGeo = cutTris(slabZ(sideShape, DEPTH - 0.004, 0), (x, y) => x < -0.035 && y > -0.13 && y < 0.1);
  own(K, "backPlate", new THREE.Mesh(ribsGeo, mapleRib), bpG);
  const backShape = violinOutline(1);
  const back = own(K, "backPlate", new THREE.Mesh(archedSlab(backShape, 0.003, (x, y) => -archB(x, y)), mapleFl), bpG); back.position.z = -TOPZ + 0.0015;
  // back purfling
  const bpur = violinOutline(0.93); bpur.holes.push(new THREE.Path(violinOutline(0.905).getPoints(220).reverse()));
  const bpurM = own(K, "backPlate", new THREE.Mesh(slabZ(bpur, 0.0006, 0), purfling), bpG); bpurM.position.z = -TOPZ - 0.012;
  // corner blocks (4) + top & bottom blocks
  [[-0.062, -0.05, 0.6], [0.062, -0.05, -0.6], [-0.062, 0.042, -0.6], [0.062, 0.042, 0.6]].forEach(([x, y, r]) => { const c = own(K, "backPlate", new THREE.Mesh(box(0.016, 0.016, DEPTH - 0.006), spruceSolid), bpG); c.position.set(x, y, 0); c.rotation.z = r; });
  own(K, "backPlate", new THREE.Mesh(box(0.034, 0.022, DEPTH - 0.006), spruceSolid), bpG).position.set(0, 0.158, 0);
  own(K, "backPlate", new THREE.Mesh(box(0.03, 0.02, DEPTH - 0.006), spruceSolid), bpG).position.set(0, -0.19, 0);
  // linings along ribs
  {
    const pts = outlinePts(violinOutline(0.95), 140);
    for (let i = 0; i < pts.length - 1; i += 2) {
      const p = pts[i], q = pts[i + 1];
      if (p.x < -0.035 && p.y > -0.13 && p.y < 0.1) continue;
      const ang = Math.atan2(q.y - p.y, q.x - p.x), L = Math.hypot(q.x - p.x, q.y - p.y) * 1.7;
      [TOPZ - 0.0045, -TOPZ + 0.0045].forEach((z) => { const k = own(K, "backPlate", new THREE.Mesh(box(L, 0.0035, 0.004), spruceSolid), bpG); k.position.set(p.x, p.y, z); k.rotation.z = ang; });
    }
  }
  const backGlow = glow(bpG, slabZ(violinOutline(0.95), 0.001), 0xfb923c, 0); backGlow.position.z = -TOPZ + 0.004;

  // ── 5. topPlate: arched spruce top with f-holes, purfling & cutaway window ──
  const tpG = K.group("topPlate"); rootG.add(tpG);
  const topShape = violinOutline(0.995);
  const fHole = (sx) => {
    const p = new THREE.Path();
    const pts = [[0.036, -0.052], [0.046, -0.046], [0.05, -0.036], [0.044, -0.028], [0.041, -0.012], [0.043, 0.012], [0.047, 0.03], [0.05, 0.044], [0.044, 0.054], [0.036, 0.05], [0.038, 0.04], [0.04, 0.028], [0.036, 0.012], [0.035, -0.012], [0.038, -0.03], [0.034, -0.042], [0.03, -0.05]];
    const c = new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x * sx, y))); p.setFromPoints(c.getPoints(60)); p.closePath(); return p;
  };
  topShape.holes.push(fHole(1), fHole(-1));
  // cutaway window on the bass side of the top, between the bass f-hole and the edge
  const win = roundedRectPath(0.0, -0.056, 0.054, 0.072, 0.01);
  topShape.holes.push(win);
  const top = own(K, "topPlate", new THREE.Mesh(archedSlab(topShape, 0.0028, archT), spruceTop), tpG); top.position.z = TOPZ; top.renderOrder = 8;
  // purfling: black / white / black
  const ringOf = (s1, s2) => { const b = violinOutline(s1); b.holes.push(new THREE.Path(violinOutline(s2).getPoints(220).reverse())); return b; };
  [[0.935, 0.925, purfling], [0.925, 0.912, purfWhite], [0.912, 0.902, purfling]].forEach(([a, b, m]) => { const pm = own(K, "topPlate", new THREE.Mesh(cutTris(slabZ(ringOf(a, b), 0.0006, 0), (x, y) => x < -0.03 && y > -0.125 && y < 0.1), m), tpG); pm.position.z = TOPZ + 0.0145; });
  // f-hole nicks
  [-1, 1].forEach((sx) => [-0.012, 0.012].forEach((dy) => { const n = own(K, "topPlate", new THREE.Mesh(box(0.012, 0.0012, 0.0006), purfling), tpG); n.position.set(sx * 0.043, dy, TOPZ + 0.0148); }));
  const topGlow = glow(tpG, slabZ(violinOutline(0.97), 0.001), 0xfbbf24, 0); topGlow.position.z = TOPZ + 0.016;
  const fWaves = [];
  for (let i = 0; i < 3; i++) [-1, 1].forEach((sx) => { const r = glow(tpG, new THREE.RingGeometry(0.02, 0.023, 32), 0x38bdf8, 0); r.position.set(sx * 0.043, 0.0, TOPZ + 0.018); fWaves.push(r); });

  // ── 6. soundpost: wedged spruce dowel under treble foot ──
  const spG = K.group("soundpost"); rootG.add(spG);
  const SPX = 0.014, SPY = -0.024;
  const spost = own(K, "soundpost", new THREE.Mesh(cyl(0.003, DEPTH - 0.004 + archT(SPX, SPY) + archB(SPX, SPY), 14), spruceSolid), spG); spost.rotation.x = Math.PI / 2; spost.position.set(SPX, SPY, (archT(SPX, SPY) - archB(SPX, SPY)) / 2);
  const spGlow = glow(spG, new THREE.SphereGeometry(0.008, 12, 12), 0xef4444, 0); spGlow.position.set(SPX, SPY, 0);

  // ── 7. bassBar: longitudinal carved bass bar under bass foot ──
  const bbG = K.group("bassBar"); rootG.add(bbG);
  const bbShape = new THREE.Shape();
  bbShape.moveTo(-0.128, 0);
  for (let i = 0; i <= 40; i++) { const u = i / 40; bbShape.lineTo(-0.128 + u * 0.25, 0.002 + 0.011 * Math.pow(Math.sin(Math.PI * u), 0.7)); }
  bbShape.lineTo(0.122, 0); bbShape.closePath();
  const bbGeo = new THREE.ExtrudeGeometry(bbShape, { depth: 0.0055, bevelEnabled: false }); bbGeo.translate(0, 0, -0.00275);
  const bbar = own(K, "bassBar", new THREE.Mesh(bbGeo, spruceSolid), bbG);
  // profile: length x -> world Y, height y -> world -Z (hanging under the top), thickness z -> world X
  bbar.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0)));
  bbar.position.set(-0.016, -0.004, 0.010);
  const bbGlow = glow(bbG, new THREE.BoxGeometry(0.007, 0.25, 0.002), 0xa855f7, 0); bbGlow.position.set(-0.016, -0.004, TOPZ - 0.012);

  // ── 2. neckFingerboard: carved scroll, pegbox, 4 ebony pegs, ebony fingerboard ──
  const nfG = K.group("neckFingerboard"); rootG.add(nfG);
  const neck = own(K, "neckFingerboard", new THREE.Mesh(cyl(0.011, 0.15, 20, 0.013), mapleFl), nfG); neck.rotation.x = Math.PI / 2; neck.scale.z = 1.25; neck.position.set(0, 0.245, -0.006);
  // ebony fingerboard, cantilevered over the top, slightly tapered & arched cross-section
  const fbShape = new THREE.Shape(); fbShape.moveTo(-0.012, 0.318); fbShape.lineTo(0.012, 0.318); fbShape.lineTo(0.021, 0.1); fbShape.lineTo(-0.021, 0.1); fbShape.closePath();
  const fbd = own(K, "neckFingerboard", new THREE.Mesh(slabZ(fbShape, 0.005, 0.0008), ebony), nfG); fbd.position.z = 0.0095;
  // fingerboard end wedge under the cantilever
  own(K, "neckFingerboard", new THREE.Mesh(box(0.02, 0.05, 0.006), mapleFl), nfG).position.set(0, 0.15, 0.004);
  // pegbox: two cheeks + floor, open at the front
  [-1, 1].forEach((s) => { const ch = own(K, "neckFingerboard", new THREE.Mesh(box(0.0045, 0.078, 0.022), mapleFl), nfG); ch.position.set(s * 0.0105, 0.352, -0.004); });
  own(K, "neckFingerboard", new THREE.Mesh(box(0.017, 0.078, 0.004), mapleFl), nfG).position.set(0, 0.352, -0.014);
  const pegs = [];
  [0.326, 0.343, 0.36, 0.377].forEach((y, i) => {
    const s = i % 2 ? 1 : -1;
    const pg = new THREE.Group(); pg.position.set(0, y, -0.004); nfG.add(pg);
    const shaft = own(K, "neckFingerboard", new THREE.Mesh(cyl(0.0032, 0.036, 12, 0.0038), ebony), pg); shaft.rotation.z = Math.PI / 2;
    const head = own(K, "neckFingerboard", new THREE.Mesh(lathe([[0.001, 0], [0.004, 0], [0.0045, 0.006], [0.009, 0.012], [0.0105, 0.02], [0.008, 0.024], [0.001, 0.025]], 18), ebony), pg);
    head.rotation.z = -s * Math.PI / 2; head.position.x = s * 0.014;
    head.scale.z = 0.55;
    pegs.push(pg);
  });
  // carved scroll: tapering spiral volute with an eye, plus the throat
  const scPts = [], scR = [];
  for (let i = 0; i <= 90; i++) { const f = i / 90, a = -Math.PI * 0.5 + f * TAU * 1.85, r = 0.026 * (1 - f * 0.78); scPts.push(new THREE.Vector3(Math.cos(a) * r, 0.414 + Math.sin(a) * r * 1.05, -0.004)); scR.push(0.0105 * (1 - f * 0.62)); }
  const scrollCurve = new THREE.CatmullRomCurve3(scPts);
  const scrollGeo = new THREE.TubeGeometry(scrollCurve, 120, 1, 14, false);
  { // taper the tube radius along its length
    const pos = scrollGeo.attributes.position;
    for (let i = 0; i <= 120; i++) {
      const c = scrollCurve.getPointAt(i / 120), rr = scR[Math.min(90, Math.round(i / 120 * 90))];
      for (let j = 0; j <= 14; j++) { const k = i * 15 + j; const v = new THREE.Vector3().fromBufferAttribute(pos, k).sub(c); v.x *= rr; v.y *= rr; v.z *= rr * 0.8; v.add(c); pos.setXYZ(k, v.x, v.y, v.z); }
    }
    scrollGeo.computeVertexNormals();
  }
  own(K, "neckFingerboard", new THREE.Mesh(scrollGeo, mapleFl), nfG);
  const eye = own(K, "neckFingerboard", new THREE.Mesh(cyl(0.0045, 0.02, 14), mapleFl), nfG); eye.rotation.x = Math.PI / 2; eye.position.set(scPts[90].x, scPts[90].y, -0.004);
  // throat between pegbox and scroll
  own(K, "neckFingerboard", new THREE.Mesh(box(0.02, 0.02, 0.02), mapleFl), nfG).position.set(0, 0.392, -0.005);
  // finger (vibrato) appears step 2
  const vfinger = new THREE.Group(); nfG.add(vfinger);
  const vf = own(K, "neckFingerboard", new THREE.Mesh(cyl(0.0065, 0.04, 12, 0.0075), new THREE.MeshPhysicalMaterial({ color: 0xf1c6a4, roughness: 0.6 })), vfinger); vf.rotation.x = 1.0;
  vfinger.position.set(0.004, 0.25, 0.03);

  // ── 3. stringsTailpiece: four strings + ebony tailpiece with fine tuners, chinrest ──
  const stG = K.group("stringsTailpiece"); rootG.add(stG);
  const tpShape = new THREE.Shape();
  tpShape.moveTo(-0.012, -0.1); tpShape.lineTo(0.012, -0.1); tpShape.lineTo(0.019, -0.15); tpShape.quadraticCurveTo(0.019, -0.176, 0.0, -0.178); tpShape.quadraticCurveTo(-0.019, -0.176, -0.019, -0.15); tpShape.closePath();
  const tail = own(K, "stringsTailpiece", new THREE.Mesh(slabZ(tpShape, 0.005, 0.0008), ebony), stG); tail.position.z = TOPZ + 0.012;
  for (let i = 0; i < 4; i++) {
    const x = -0.012 + i * 0.008;
    const ft = own(K, "stringsTailpiece", new THREE.Mesh(cyl(0.0022, 0.011, 8), K.mat("stringsTailpiece", "steel")), stG); ft.position.set(x, -0.181, TOPZ + 0.014);
    const lever = own(K, "stringsTailpiece", new THREE.Mesh(box(0.0045, 0.012, 0.0018), K.mat("stringsTailpiece", i === 3 ? "brass" : "steel")), stG); lever.position.set(x, -0.171, TOPZ + 0.0155);
  }
  // tailgut loop around the saddle & ebony endpin
  const tg = own(K, "stringsTailpiece", new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.0016, 6, 24, Math.PI), ebony), stG); tg.position.set(0, -0.19, TOPZ + 0.008); tg.rotation.z = Math.PI;
  const endpin = own(K, "stringsTailpiece", new THREE.Mesh(cyl(0.004, 0.012, 12, 0.005), ebony), stG); endpin.rotation.x = Math.PI / 2; endpin.position.set(0, -0.206, 0);
  // saddle (ebony) at the bottom edge
  own(K, "stringsTailpiece", new THREE.Mesh(box(0.03, 0.005, 0.008), ebony), stG).position.set(0, -0.203, TOPZ - 0.002);
  // chinrest on the bass side
  const chinShape = new THREE.Shape();
  chinShape.moveTo(-0.07, -0.13); chinShape.quadraticCurveTo(-0.075, -0.18, -0.045, -0.195); chinShape.quadraticCurveTo(-0.02, -0.2, -0.022, -0.17); chinShape.quadraticCurveTo(-0.03, -0.14, -0.045, -0.125); chinShape.closePath();
  const chin = own(K, "stringsTailpiece", new THREE.Mesh(slabZ(chinShape, 0.007, 0.002), ebony), stG); chin.position.z = TOPZ + 0.02;
  [-0.062, -0.03].forEach((x) => { const cl = own(K, "stringsTailpiece", new THREE.Mesh(cyl(0.002, 0.03, 8), K.mat("stringsTailpiece", "brass")), stG); cl.rotation.x = Math.PI / 2; cl.position.set(x, -0.2, 0.0); });
  const strings = [], ribbons = [];
  const Y_NUT = 0.318, Y_BR = -0.012, Y_TAIL = -0.104;
  const BRZ = TOPZ + 0.019 + archT(0, Y_BR);
  for (let i = 0; i < 4; i++) {
    const xn = -0.009 + i * 0.006, xb = -0.0135 + i * 0.009, xt = -0.012 + i * 0.008;
    rod(stG, K, "stringsTailpiece", [xn, Y_NUT, 0.0145], [xb, Y_BR, BRZ], 0.00055 + (3 - i) * 0.00016, K.mat("stringsTailpiece", i === 0 ? "copper" : i < 2 ? "wire" : "steel"), 6);
    rod(stG, K, "stringsTailpiece", [xb, Y_BR, BRZ], [xt, Y_TAIL, TOPZ + 0.015], 0.00055, K.mat("stringsTailpiece", "wire"), 6);
    // from nut to peg
    const py = [0.377, 0.36, 0.343, 0.326][i];
    rod(stG, K, "stringsTailpiece", [xn, Y_NUT, 0.0145], [(i % 2 ? 0.004 : -0.004), py, 0.0], 0.0005, K.mat("stringsTailpiece", "wire"), 6);
    strings.push({ xb });
    ribbons.push(waveRibbon(stG, [[xn, Y_NUT, 0.0155], [xb, Y_BR, BRZ + 0.001]], i < 2 ? 0xf59e0b : 0x38bdf8, 0.0015));
  }
  // ebony nut + nut
  own(K, "stringsTailpiece", new THREE.Mesh(box(0.025, 0.0035, 0.006), ebony), stG).position.set(0, Y_NUT, 0.0125);

  // ── 4. mapleBridge: carved standing bridge with heart & kidneys, two feet ──
  const mbG = K.group("mapleBridge"); rootG.add(mbG);
  const brShape = new THREE.Shape();
  brShape.moveTo(-0.021, 0); brShape.lineTo(-0.0175, 0.0035); brShape.lineTo(-0.019, 0.011); brShape.quadraticCurveTo(-0.013, 0.017, -0.004, 0.0195);
  brShape.quadraticCurveTo(0, 0.021, 0.004, 0.0195); brShape.quadraticCurveTo(0.013, 0.017, 0.019, 0.011); brShape.lineTo(0.0175, 0.0035); brShape.lineTo(0.021, 0);
  brShape.lineTo(0.0135, 0); brShape.lineTo(0.0125, 0.003); brShape.quadraticCurveTo(0.006, 0.0045, 0.0, 0.003); brShape.quadraticCurveTo(-0.006, 0.0045, -0.0125, 0.003); brShape.lineTo(-0.0135, 0); brShape.closePath();
  // heart cutout
  const heart = new THREE.Path();
  heart.moveTo(0, 0.0085); heart.bezierCurveTo(-0.004, 0.012, -0.0045, 0.0155, -0.002, 0.016); heart.bezierCurveTo(-0.0008, 0.0162, 0, 0.015, 0, 0.0142);
  heart.bezierCurveTo(0, 0.015, 0.0008, 0.0162, 0.002, 0.016); heart.bezierCurveTo(0.0045, 0.0155, 0.004, 0.012, 0, 0.0085);
  brShape.holes.push(heart);
  [-1, 1].forEach((s) => { const k = new THREE.Path(); k.absellipse(s * 0.0125, 0.0105, 0.0028, 0.0042, 0, TAU, true, s * 0.5); brShape.holes.push(k); });
  const bridgePiv = new THREE.Group(); bridgePiv.position.set(0, Y_BR, TOPZ + archT(0, Y_BR) + 0.0012); mbG.add(bridgePiv);
  const brMesh = own(K, "mapleBridge", new THREE.Mesh(slabZ(brShape, 0.0032, 0.0003), bridgeMaple), bridgePiv);
  // ebony E-string tube
  const et = own(K, "mapleBridge", new THREE.Mesh(cyl(0.0012, 0.004, 8), ebony), bridgePiv); et.rotation.z = Math.PI / 2; et.position.set(0.0135, 0.0205, 0);
  const brGlow = glow(mbG, new THREE.SphereGeometry(0.008, 12, 12), 0xfb923c, 0); brGlow.position.set(0, Y_BR, TOPZ + 0.024);

  // ── 1. horsehairBow: pernambuco stick with camber, ebony frog, screw, horsehair ribbon ──
  const hbG = K.group("horsehairBow"); rootG.add(hbG);
  const bowMove = new THREE.Group(); hbG.add(bowMove);
  const bowY = -0.06;
  const STRZ = TOPZ + 0.024;
  // stick: slight camber (curve toward the hair in the middle)
  const stickPts = [];
  for (let i = 0; i <= 30; i++) { const u = i / 30, x = -0.225 + u * 0.46; stickPts.push([x, bowY, STRZ + 0.014 - 0.004 * Math.sin(Math.PI * u) + 0.002 * u]); }
  const stick = own(K, "horsehairBow", new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(stickPts.map(V3)), 60, 0.0034, 10, false), pernambuco), bowMove);
  void stick;
  // hair ribbon
  const hair = own(K, "horsehairBow", new THREE.Mesh(box(0.43, 0.0085, 0.001), hairMat), bowMove); hair.position.set(-0.004, bowY, STRZ + 0.0006);
  // rosin dust specks on the hair
  for (let i = 0; i < 26; i++) { const d = glow(bowMove, new THREE.CircleGeometry(0.0009, 6), 0xfff7d6, 0.5); d.position.set(-0.2 + i * 0.016, bowY + ((i * 7) % 5 - 2) * 0.0015, STRZ + 0.0012); }
  // frog: ebony block with pearl slide, eye & ferrule
  const frog = own(K, "horsehairBow", new THREE.Mesh(rbox(0.026, 0.015, 0.013, 0.002), ebony), bowMove); frog.position.set(-0.222, bowY, STRZ + 0.007);
  const slide = own(K, "horsehairBow", new THREE.Mesh(box(0.018, 0.0095, 0.0012), new THREE.MeshPhysicalMaterial({ color: 0xf2ecdf, roughness: 0.2, iridescence: 0.8 })), bowMove); slide.position.set(-0.222, bowY, STRZ + 0.0138);
  const eye2 = own(K, "horsehairBow", new THREE.Mesh(cyl(0.003, 0.0012, 16), new THREE.MeshPhysicalMaterial({ color: 0xf2ecdf, roughness: 0.2, iridescence: 0.8 })), bowMove); eye2.rotation.x = Math.PI / 2; eye2.position.set(-0.222, bowY + 0.0078, STRZ + 0.007);
  const ferr = own(K, "horsehairBow", new THREE.Mesh(box(0.004, 0.011, 0.004), K.mat("horsehairBow", "steel")), bowMove); ferr.position.set(-0.208, bowY, STRZ + 0.002);
  // adjuster screw with octagonal button at the end of the frog
  const bscrew = own(K, "horsehairBow", new THREE.Mesh(cyl(0.0018, 0.012, 8), K.mat("horsehairBow", "steel")), bowMove); bscrew.rotation.z = Math.PI / 2; bscrew.position.set(-0.24, bowY, STRZ + 0.007);
  const button = own(K, "horsehairBow", new THREE.Mesh(cyl(0.0055, 0.007, 8), ebony), bowMove); button.rotation.z = Math.PI / 2; button.position.set(-0.248, bowY, STRZ + 0.007);
  const bring = own(K, "horsehairBow", new THREE.Mesh(cyl(0.0058, 0.0015, 16), K.mat("horsehairBow", "steel")), bowMove); bring.rotation.z = Math.PI / 2; bring.position.set(-0.2455, bowY, STRZ + 0.007);
  // tip (head) with ivory face
  const tipShape = new THREE.Shape(); tipShape.moveTo(0.222, 0.001); tipShape.lineTo(0.236, 0.001); tipShape.lineTo(0.234, 0.018); tipShape.lineTo(0.224, 0.016); tipShape.closePath();
  const tipGeo = new THREE.ExtrudeGeometry(tipShape, { depth: 0.007, bevelEnabled: false }); tipGeo.translate(0, 0, -0.0035);
  const tipM = own(K, "horsehairBow", new THREE.Mesh(tipGeo, pernambuco), bowMove); tipM.position.set(0, bowY, STRZ);
  const tipFace = own(K, "horsehairBow", new THREE.Mesh(box(0.0012, 0.007, 0.016), boneM), bowMove); tipFace.position.set(0.2362, bowY, STRZ + 0.009);
  // leather grip & winding near frog
  const grip = own(K, "horsehairBow", new THREE.Mesh(cyl(0.0038, 0.035, 10), new THREE.MeshPhysicalMaterial({ color: 0x2a2522, roughness: 0.8 })), bowMove); grip.rotation.z = Math.PI / 2; grip.position.set(-0.185, bowY, STRZ + 0.0135);
  const wind2 = own(K, "horsehairBow", new THREE.Mesh(helix(0.0039, 0.012, 8, 0.0006), K.mat("horsehairBow", "steel")), bowMove); wind2.rotation.z = -Math.PI / 2; wind2.position.set(-0.166, bowY, STRZ + 0.013);
  const ssGlow = glow(bowMove, new THREE.SphereGeometry(0.006, 12, 12), 0xef4444, 0); ssGlow.position.set(0, bowY, STRZ + 0.001);

  const lb = [
    mkLabel20(K.root, "BOW STICK-SLIP CYCLE", "#ef4444", 0.15, 0.07, 0.08, 0.18),
    mkLabel20(K.root, "FINGERBOARD · VIBRATO", "#fb923c", 0.12, 0.25, 0.04, 0.20),
    mkLabel20(K.root, "MAPLE BRIDGE ROCKS", "#f59e0b", 0.14, 0.06, 0.07, 0.18),
    mkLabel20(K.root, "SOUNDPOST · TREBLE FOOT", "#ef4444", 0.15, 0.06, 0.06, 0.18),
    mkLabel20(K.root, "BASS BAR · BASS FOOT", "#a855f7", -0.15, 0.06, 0.06, 0.18),
    mkLabel20(K.root, "PLATES & AIR · F-HOLES", "#22c55e", 0.0, -0.15, 0.06, 0.22),
  ];

  const hud = makeViolinHud();
  const CAMS = [
    [[0.0, -0.04, 0.03], 0.26, [0.25, 0.45, 0.86]],
    [[0.0, 0.26, 0.0], 0.17, [0.3, 0.2, 0.93]],
    [[0.0, -0.01, 0.03], 0.21, [0.2, 0.3, 0.93]],
    [[0.012, -0.03, 0.0], 0.21, [0.55, 0.35, 0.76]],
    [[-0.012, -0.02, 0.0], 0.22, [-0.45, 0.5, 0.74]],
    [[0.0, 0.07, 0.0], 0.33, [0.2, 0.25, 0.95]],
  ];

  return {
    K, closeup: "mapleBridge", closeDir: [0.3, 0.8, 2.8], steps: VIOLIN_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      horsehairBow: [0, -0.02, 0.1], neckFingerboard: [0, 0.07, 0], stringsTailpiece: [0, 0, 0.07], mapleBridge: [0, 0, 0.06],
      topPlate: [0, 0, 0.04], soundpost: [0.03, 0, 0], bassBar: [-0.03, 0, 0.0], backPlate: [0, 0, -0.06],
    },
    animate(t) {
      const p = t % VIOLIN_T, S = violinState(p), ph = S.ph;
      const stroke = Math.sin(t * 1.3);
      bowMove.position.x = stroke * 0.12 * (S.bow > 0.05 ? 1 : 0.2);
      const slip = (t * 9) % 1;
      const saw = slip < 0.75 ? slip / 0.75 : 1 - (slip - 0.75) / 0.25;
      bowMove.position.z = 0;
      ssGlow.material.opacity = S.bow * (0.4 + 0.5 * (saw > 0.9 ? 1 : 0.2));
      vfinger.visible = S.finger > 0.02; vfinger.position.x = 0.004 + Math.sin(t * 11) * 0.003 * S.vibrato; vfinger.position.z = 0.03 + (1 - S.finger) * 0.04;
      pegs.forEach((pg) => { pg.rotation.x = 0; });
      strings.forEach((s, i) => {
        const active = i === 2 || ph >= 3;
        const amp = S.vib * (active ? 1 : 0.3);
        ribbons[i].mesh.material.opacity = amp * 0.8;
        ribbons[i].update((u) => { const phs = (u * 1 + slip) % 1; const tri = phs < 0.75 ? phs / 0.75 * 2 - 1 : 1 - (phs - 0.75) / 0.25 * 2; return tri * Math.sin(u * Math.PI) * 0.004 * amp * 1.4 + Math.sin(u * Math.PI) * Math.sin(t * 40) * 0.001 * amp; });
      });
      bridgePiv.rotation.y = Math.sin(t * 32) * 0.05 * S.bridge;
      brGlow.material.opacity = S.bridge * (0.45 + 0.3 * Math.sin(t * 8));
      spGlow.material.opacity = S.post * (0.5 + 0.3 * Math.sin(t * 9));
      bbGlow.material.opacity = S.bar * (0.45 + 0.3 * Math.sin(t * 6));
      topGlow.material.opacity = S.res * (0.18 + 0.1 * Math.abs(Math.sin(t * 14)));
      top.position.z = TOPZ + Math.sin(t * 32) * 0.0006 * S.res;
      backGlow.material.opacity = S.res * (0.25 + 0.15 * Math.abs(Math.sin(t * 12)));
      fWaves.forEach((r, i) => { const k = (t * 1.0 + (i % 3) * 0.33) % 1; r.material.opacity = S.res * (1 - k) * 0.75; r.scale.setScalar(1 + k * 2.0); r.position.z = TOPZ + 0.018 + k * 0.04; });
      fadeLb20(lb, ph); fitLabels20(lb, ph);
      hud.draw(p);
    },
  };
}
