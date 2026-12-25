import * as THREE from "three";
import { Kit, cyl, box, rbox, tube, lathe, helix, gear, extrude, sm, TAU } from "./mechanisms.js";
import {
  ORGAN_T, ORGAN_STEPS, pipeOrganState, ACC_T, ACC_STEPS, accordionState, DRUM_T, DRUM_STEPS, drumKitState,
  makePipeOrganHud, makeAccordionHud, makeDrumKitHud,
} from "./medviz.js";

// ── v54: auto-sized, non-clipping step labels (same helper as mechanisms20.js v53 / mechanisms19.js v52.2) ──
const LABEL_CAM = { cam: null };
function mkLabel21(parent, text, color, x, y, z, w = 0.22) {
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
const fadeLb21 = (arr, ph) => arr.forEach((l, i) => {
  if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18;
  else l.material.opacity = 0;
});
const _lv = new THREE.Vector3(), _lr = new THREE.Vector3(), _lu = new THREE.Vector3();
function fitLabels21(arr, ph) {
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
  const len = Math.max(d.length(), 1e-5);
  const m = own(K, id, new THREE.Mesh(cyl(r, len, seg, r2), mat), parent);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  m.position.copy(A).add(B).multiplyScalar(0.5);
  return m;
}
function boxAt(parent, K, id, w, h, d, mat, x, y, z) {
  const m = own(K, id, new THREE.Mesh(box(w, h, d), mat), parent);
  m.position.set(x, y, z); return m;
}
function cylAt(parent, K, id, r, h, mat, x, y, z, seg = 16, r2 = r) {
  const m = own(K, id, new THREE.Mesh(cyl(r, h, seg, r2), mat), parent);
  m.position.set(x, y, z); return m;
}
// screw head with slot
function screw(parent, K, id, x, y, z, mat, r = 0.003, axis = "z") {
  const m = cylAt(parent, K, id, r, r * 0.7, mat, x, y, z, 10);
  if (axis === "z") m.rotation.x = Math.PI / 2;
  if (axis === "x") m.rotation.z = Math.PI / 2;
  return m;
}
// travelling air puffs (small glowing spheres) along a polyline
function puffs(parent, pts, n, color, size = 0.006) {
  const curve = new THREE.CatmullRomCurve3(pts.map(V3));
  const arr = [];
  for (let i = 0; i < n; i++) { const s = glow(parent, new THREE.SphereGeometry(size, 8, 8), color, 0); arr.push(s); }
  return { curve, arr, update(t, speed, amt) { arr.forEach((s, i) => { const u = ((t * speed + i / n) % 1 + 1) % 1; s.position.copy(curve.getPoint(u)); s.material.opacity = amt * 0.9 * Math.sin(u * Math.PI) ** 0.5; }); } };
}
// Pleated bellows skin: rectangular tube folded in zig-zag along one axis.
// axis "y": horizontal reservoir (folds stacked vertically). axis "x": accordion bellows (folds along x).
// Returns { mesh, guards:[{k, corner}], update(a0, a1) } ; a0..a1 is the span along the axis.
function pleatSkin(parent, K, id, mat, axis, nFolds, halfA, halfB, inset, guardMat) {
  const stations = nFolds * 2 + 1;
  const pos = new Float32Array(stations * 4 * 3);
  const idx = [];
  for (let s = 0; s < stations - 1; s++) for (let c = 0; c < 4; c++) {
    const a = s * 4 + c, b = s * 4 + (c + 1) % 4, c2 = (s + 1) * 4 + c, d = (s + 1) * 4 + (c + 1) % 4;
    idx.push(a, c2, b, b, c2, d);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx);
  const mesh = own(K, id, new THREE.Mesh(geo, mat), parent);
  mesh.frustumCulled = false;
  const guards = [];
  if (guardMat) for (let s = 0; s < stations; s += 2) for (let c = 0; c < 4; c++) {
    const gm = own(K, id, new THREE.Mesh(box(axis === "x" ? 0.007 : 0.012, axis === "x" ? 0.012 : 0.004, 0.012), guardMat), parent);
    guards.push({ gm, s, c });
  }
  const corners = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
  const api = {
    mesh, guards,
    update(a0, a1) {
      for (let s = 0; s < stations; s++) {
        const f = s / (stations - 1), a = a0 + (a1 - a0) * f, inner = s % 2 === 1;
        const hA = halfA - (inner ? inset : 0), hB = halfB - (inner ? inset : 0);
        for (let c = 0; c < 4; c++) {
          const [sa, sb] = corners[c];
          const o = (s * 4 + c) * 3;
          if (axis === "y") { pos[o] = sa * hA; pos[o + 1] = a; pos[o + 2] = sb * hB; }
          else { pos[o] = a; pos[o + 1] = sa * hA; pos[o + 2] = sb * hB; }
        }
      }
      geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
      guards.forEach(({ gm, s, c }) => {
        const f = s / (stations - 1), a = a0 + (a1 - a0) * f, [sa, sb] = corners[c];
        if (axis === "y") gm.position.set(sa * halfA, a, sb * halfB);
        else { gm.position.set(a, sa * halfA, sb * halfB); gm.rotation.x = 0; }
      });
    },
  };
  return api;
}

// ═══════════════════════════════════════════════════════════════════════════════
// #86 管風琴 Pipe Organ (bellows, windchest, stop sliders & tracker pipes)
// ═══════════════════════════════════════════════════════════════════════════════
export function buildPipeOrgan() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0, -0.36, 0); K.root.add(rootG);
  const P = (id) => { const g = K.group(id); rootG.add(g); return g; };

  const oak = new THREE.MeshPhysicalMaterial({ color: 0x8a5526, roughness: 0.45, clearcoat: 0.35 });
  const oakDark = new THREE.MeshPhysicalMaterial({ color: 0x54300f, roughness: 0.5, clearcoat: 0.25 });
  const oakLight = new THREE.MeshPhysicalMaterial({ color: 0xb07a3e, roughness: 0.5, clearcoat: 0.3 });
  const oakCut = new THREE.MeshPhysicalMaterial({ color: 0xa86c34, roughness: 0.4, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, clearcoat: 0.4 });
  const leather = new THREE.MeshPhysicalMaterial({ color: 0xc9a36a, roughness: 0.85, side: THREE.DoubleSide });
  const leatherDark = new THREE.MeshPhysicalMaterial({ color: 0x8c6536, roughness: 0.85, side: THREE.DoubleSide });
  const pipeMetal = new THREE.MeshPhysicalMaterial({ color: 0xc9ced6, metalness: 0.9, roughness: 0.28 });
  const pipeReed = new THREE.MeshPhysicalMaterial({ color: 0xd6a94e, metalness: 0.92, roughness: 0.28 });
  const ivory = new THREE.MeshPhysicalMaterial({ color: 0xf4efe2, roughness: 0.35, clearcoat: 0.4 });
  const ebony = new THREE.MeshPhysicalMaterial({ color: 0x141414, roughness: 0.3, clearcoat: 0.6 });
  const feltRed = new THREE.MeshPhysicalMaterial({ color: 0xa3202a, roughness: 0.95 });
  const windBlue = 0x38bdf8;

  // ── case (part of windchest): plinth, side towers, back, cornice ──
  const wcG = P("windchest");
  const CASE_X = 0.37;
  boxAt(wcG, K, "windchest", 0.80, 0.025, 0.62, oakDark, 0, 0.0125, 0.06);            // plinth
  boxAt(wcG, K, "windchest", 0.78, 0.012, 0.60, oak, 0, 0.031, 0.06);                 // plinth top moulding
  [-1, 1].forEach((s) => {
    const x = s * CASE_X;
    // side tower panel: right side is a cutaway so the reservoir bellows, feeder & wind trunk are visible
    boxAt(wcG, K, "windchest", 0.03, 0.70, 0.36, s > 0 ? oakCut : oak, x, 0.385, -0.02);
    if (s > 0) { [-1, 1].forEach((q) => boxAt(wcG, K, "windchest", 0.034, 0.70, 0.02, oak, x, 0.385, -0.02 + q * 0.17)); }
    boxAt(wcG, K, "windchest", 0.046, 0.05, 0.38, oakDark, x, 0.06, -0.02);           // tower base moulding
    boxAt(wcG, K, "windchest", 0.05, 0.035, 0.39, oakDark, x, 0.72, -0.02);           // tower capital
    boxAt(wcG, K, "windchest", 0.036, 0.60, 0.012, oakLight, x, 0.38, 0.162);         // carved pilaster strip on front edge
    for (let k = 0; k < 5; k++) {                                                     // carved rosettes
      const r = cylAt(wcG, K, "windchest", 0.011, 0.004, oakDark, x, 0.14 + k * 0.11, 0.17, 12); r.rotation.x = Math.PI / 2;
    }
    // turned finial on each tower
    const fin = own(K, "windchest", new THREE.Mesh(lathe([[0.0, 0], [0.02, 0.004], [0.012, 0.02], [0.022, 0.04], [0.01, 0.065], [0.0, 0.085]], 18), oakDark), wcG);
    fin.position.set(x, 0.7375, -0.02);
  });
  boxAt(wcG, K, "windchest", 0.72, 0.70, 0.014, oak, 0, 0.385, -0.195);               // back panel
  boxAt(wcG, K, "windchest", 0.80, 0.03, 0.40, oakDark, 0, 0.75, -0.02);              // cornice
  boxAt(wcG, K, "windchest", 0.76, 0.012, 0.38, oakLight, 0, 0.73, -0.02);            // cornice lower moulding
  // pipe shades: carved lattice across the top of the facade
  boxAt(wcG, K, "windchest", 0.71, 0.018, 0.016, oakDark, 0, 0.705, 0.165);
  for (let k = 0; k < 17; k++) {
    const x = -0.32 + k * 0.04;
    const arc = own(K, "windchest", new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.0035, 6, 14, Math.PI), oakLight), wcG);
    arc.position.set(x, 0.672, 0.165);
  }
  boxAt(wcG, K, "windchest", 0.71, 0.012, 0.014, oakDark, 0, 0.666, 0.165);

  // ── 1. bellows: weighted reservoir + feeder bellows with pumping lever ──
  const blG = P("bellows");
  const BX = -0.03, BZ = -0.05, BW = 0.40, BD = 0.24;
  // support frame under the reservoir
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => boxAt(blG, K, "bellows", 0.022, 0.04, 0.022, oakDark, BX + sx * (BW / 2 - 0.01), 0.057, BZ + sz * (BD / 2 - 0.01)));
  boxAt(blG, K, "bellows", BW + 0.03, 0.016, BD + 0.03, oakDark, BX, 0.085, BZ);      // bottom board (middle board)
  const belTop = new THREE.Group(); blG.add(belTop);
  boxAt(belTop, K, "bellows", BW + 0.02, 0.016, BD + 0.02, oak, 0, 0, 0);              // floating top board
  [-0.11, 0.11].forEach((x) => {
    boxAt(belTop, K, "bellows", 0.08, 0.02, 0.10, K.mat("bellows", "dark"), x, 0.018, 0);  // iron weights
    boxAt(belTop, K, "bellows", 0.06, 0.016, 0.08, K.mat("bellows", "dark"), x, 0.036, 0);
  });
  // reservoir ribs (wooden frames at the folds)
  const ribTop = boxAt(belTop, K, "bellows", BW + 0.026, 0.006, BD + 0.026, oakLight, 0, -0.011, 0);
  const skin = pleatSkin(blG, K, "bellows", leather, "y", 3, BW / 2, BD / 2, 0.018, leatherDark);
  skin.mesh.position.set(BX, 0, BZ);
  skin.guards.forEach(({ gm }) => { gm.material = leatherDark; });
  // feeder bellows at the back: wedge hinged at its front edge, with ribs
  const feedPiv = new THREE.Group(); feedPiv.position.set(BX, 0.04, BZ - BD / 2 - 0.005); blG.add(feedPiv);
  const feeder = boxAt(feedPiv, K, "bellows", 0.24, 0.012, 0.13, oak, 0, 0, -0.065);
  const feedSkin = pleatSkin(feedPiv, K, "bellows", leather, "y", 2, 0.115, 0.06, 0.012, null);
  feedSkin.mesh.position.set(0, 0, -0.065);
  // hinge strap
  boxAt(blG, K, "bellows", 0.06, 0.004, 0.03, leatherDark, BX, 0.047, BZ - BD / 2 - 0.005);
  // pump lever: post + pivoted lever + connecting rod down to feeder
  boxAt(blG, K, "bellows", 0.02, 0.20, 0.02, oakDark, BX + 0.25, 0.137, BZ - BD / 2 - 0.06);
  const leverPiv = new THREE.Group(); leverPiv.position.set(BX + 0.25, 0.235, BZ - BD / 2 - 0.06); blG.add(leverPiv);
  rod(leverPiv, K, "bellows", [0, 0, 0.10], [0, 0, -0.12], 0.006, oak, 8);
  cylAt(leverPiv, K, "bellows", 0.011, 0.03, oakDark, 0, 0, -0.12, 12).rotation.x = Math.PI / 2;
  const linkRod = rod(blG, K, "bellows", [0, 0, 0], [0, 1, 0], 0.003, K.mat("bellows", "steel"), 8);
  screw(blG, K, "bellows", BX + 0.25, 0.235, BZ - BD / 2 - 0.045, K.mat("bellows", "steel"), 0.004);
  const pumpGlow = glow(blG, new THREE.TorusGeometry(0.025, 0.003, 8, 32), 0xf59e0b, 0); pumpGlow.rotation.y = Math.PI / 2; pumpGlow.position.set(BX + 0.25, 0.235, BZ - BD / 2 - 0.18);

  // ── 2. windTrunk: airtight wooden trunk from reservoir up into the windchest ──
  const wtG = P("windTrunk");
  const TX = 0.27;
  // horizontal trunk from reservoir side to the riser
  boxAt(wtG, K, "windTrunk", TX - (BX + BW / 2) + 0.06, 0.05, 0.055, oak, (TX + BX + BW / 2) / 2 - 0.01, 0.07, BZ);
  boxAt(wtG, K, "windTrunk", 0.012, 0.062, 0.067, oakDark, BX + BW / 2 + 0.004, 0.07, BZ);   // flange
  // vertical riser
  boxAt(wtG, K, "windTrunk", 0.056, 0.25, 0.056, oak, TX, 0.19, BZ);
  [-1, 1].forEach((s) => boxAt(wtG, K, "windTrunk", 0.064, 0.012, 0.064, oakDark, TX, 0.19 + s * 0.11, BZ));
  // elbow into the chest underside
  boxAt(wtG, K, "windTrunk", 0.056, 0.05, 0.12, oak, TX, 0.315, BZ + 0.035);
  const trunkAir = puffs(wtG, [[BX + 0.08, 0.07, BZ], [TX, 0.07, BZ], [TX, 0.30, BZ], [TX - 0.03, 0.335, BZ + 0.06]], 10, windBlue, 0.006);

  // ── 3. windchest: airtight chest with pallet box, note channels, table ──
  const CW = 0.62, CD = 0.27, CY0 = 0.335, CH = 0.085;
  const TOPY = CY0 + CH;                      // top of chest sides
  const TABLE_Y = TOPY + 0.008;               // table top
  const PAL_TOP = CY0 + 0.034;                // underside of channel floor (pallet seat)
  boxAt(wcG, K, "windchest", CW, 0.012, CD, oak, 0, CY0 + 0.006, 0);                  // bottom board
  boxAt(wcG, K, "windchest", CW, CH, 0.012, oak, 0, CY0 + CH / 2, -CD / 2 + 0.006);   // back wall
  [-1, 1].forEach((s) => boxAt(wcG, K, "windchest", 0.014, CH, CD, oak, s * (CW / 2 - 0.007), CY0 + CH / 2, 0));
  // front board: cutaway (transparent) with a wooden frame so the pallets & channels are visible
  boxAt(wcG, K, "windchest", CW, CH, 0.006, oakCut, 0, CY0 + CH / 2, CD / 2 - 0.003);
  boxAt(wcG, K, "windchest", CW, 0.01, 0.009, oakDark, 0, CY0 + 0.005, CD / 2 - 0.003);
  boxAt(wcG, K, "windchest", CW, 0.01, 0.009, oakDark, 0, TOPY - 0.005, CD / 2 - 0.003);
  // bearer (channel floor) with a slot over each pallet
  boxAt(wcG, K, "windchest", CW - 0.028, 0.008, CD - 0.024, oakLight, 0, PAL_TOP - 0.004, 0);
  const NK = 13;
  const keyX = (i) => -0.25 + i * (0.50 / (NK - 1));
  // channel dividers (bars) between bearer and table
  for (let i = 0; i <= NK; i++) {
    const x = i === 0 ? keyX(0) - 0.021 : i === NK ? keyX(NK - 1) + 0.021 : (keyX(i - 1) + keyX(i)) / 2;
    boxAt(wcG, K, "windchest", 0.0045, TOPY - PAL_TOP, CD - 0.024, oakDark, x, (TOPY + PAL_TOP) / 2, 0);
  }
  // table
  boxAt(wcG, K, "windchest", CW, 0.008, CD, oak, 0, TOPY + 0.004, 0);
  // chest rests on bearers above the key frame
  [-1, 1].forEach((s) => boxAt(wcG, K, "windchest", 0.03, CY0 - 0.2, CD - 0.04, oakDark, s * (CW / 2 - 0.03), (CY0 + 0.2) / 2, 0));
  const chestGlow = glow(wcG, new THREE.BoxGeometry(CW - 0.04, 0.028, CD - 0.03), windBlue, 0); chestGlow.position.set(0, CY0 + 0.02, 0);

  // ── 6. palletValves: spring-loaded pallets hinged at the back of the pallet box ──
  const pvG = P("palletValves");
  const pallets = [], pullWires = [];
  for (let i = 0; i < NK; i++) {
    const x = keyX(i);
    const piv = new THREE.Group(); piv.position.set(x, PAL_TOP - 0.004, -CD / 2 + 0.025); pvG.add(piv);
    boxAt(piv, K, "palletValves", 0.028, 0.006, 0.15, oakLight, 0, -0.003, 0.075);          // pallet wood
    boxAt(piv, K, "palletValves", 0.028, 0.003, 0.15, leather, 0, 0.0015, 0.075);           // leather facing
    boxAt(piv, K, "palletValves", 0.03, 0.003, 0.012, leatherDark, 0, -0.001, 0.0);         // leather hinge
    cylAt(piv, K, "palletValves", 0.0015, 0.012, K.mat("palletValves", "brass"), 0, -0.007, 0.14, 6); // pull-down eye
    pallets.push(piv);
    // pallet spring: leaf/coil between bottom board and pallet
    const spr = own(K, "palletValves", new THREE.Mesh(helix(0.0045, 0.016, 4, 0.001), K.mat("palletValves", "steel")), pvG);
    spr.position.set(x, CY0 + 0.012, 0.075);
  }

  // ── 4. stopSliders: perforated sliders between table and toeboard, drawknobs on the jambs ──
  const ssG = P("stopSliders");
  const RANKS = [
    { z: 0.088, id: "fluePipes" },
    { z: 0.022, id: "fluePipes" },
    { z: -0.078, id: "reedPipes" },
  ];
  const SL_Y = TABLE_Y + 0.0035;
  const sliders = [];
  RANKS.forEach((rk, r) => {
    const sg = new THREE.Group(); sg.position.set(0, SL_Y, rk.z); ssG.add(sg);
    boxAt(sg, K, "stopSliders", CW + 0.03, 0.005, 0.044, oakLight, 0.015, 0, 0);
    for (let i = 0; i < NK; i++) cylAt(sg, K, "stopSliders", 0.0065, 0.0055, K.mat("stopSliders", "black"), keyX(i), 0, 0, 12);
    sliders.push({ sg, r });
  });
  // toeboard (upper board) on which the pipes stand, with pipe holes
  const TB_Y = SL_Y + 0.003 + 0.007;
  boxAt(ssG, K, "stopSliders", CW + 0.01, 0.014, CD, oak, 0, TB_Y, 0);
  RANKS.forEach((rk) => { for (let i = 0; i < NK; i++) cylAt(ssG, K, "stopSliders", 0.0068, 0.001, K.mat("stopSliders", "black"), keyX(i), TB_Y + 0.0072, rk.z, 12); });
  const PIPE_BASE = TB_Y + 0.007;

  // stop jambs on both sides of the console with turned drawknobs
  const jambX = 0.315, JAMB_Z = 0.30;
  const knobs = [];
  [-1, 1].forEach((s) => {
    boxAt(ssG, K, "stopSliders", 0.05, 0.17, 0.018, oakDark, s * jambX, 0.275, JAMB_Z - 0.012);
    boxAt(ssG, K, "stopSliders", 0.058, 0.012, 0.024, oak, s * jambX, 0.362, JAMB_Z - 0.012);
  });
  const knobGeo = lathe([[0.0, 0], [0.009, 0.002], [0.013, 0.008], [0.011, 0.014], [0.007, 0.018], [0.009, 0.024], [0.0, 0.026]], 18);
  RANKS.forEach((rk, r) => {
    const s = r === 2 ? 1 : -1;
    const ky = 0.235 + r * 0.04, kx = s * jambX;
    const shank = rod(ssG, K, "stopSliders", [kx, ky, JAMB_Z - 0.004], [kx, ky, JAMB_Z + 0.03], 0.0035, oakLight, 8);
    const knob = own(K, "stopSliders", new THREE.Mesh(knobGeo, r === 2 ? pipeReed : ivory), ssG);
    knob.rotation.x = Math.PI / 2; knob.position.set(kx, ky, JAMB_Z + 0.028);
    // stop label plate above knob
    boxAt(ssG, K, "stopSliders", 0.022, 0.007, 0.002, ivory, kx, ky + 0.017, JAMB_Z - 0.002);
    // stop action: trace rod back from the jamb to a trundle, then arm to the slider end
    rod(ssG, K, "stopSliders", [kx, ky, JAMB_Z - 0.02], [kx, ky, rk.z - 0.0 + 0.0], 0.003, oak, 8);
    const trX = s * (CW / 2 + 0.012);
    rod(ssG, K, "stopSliders", [kx, ky, rk.z], [kx, SL_Y, rk.z], 0.004, oakDark, 8);       // trundle
    rod(ssG, K, "stopSliders", [kx, SL_Y, rk.z], [s * (CW / 2 + 0.03), SL_Y, rk.z], 0.003, oak, 8); // arm to slider
    knobs.push({ knob, shank, s, ky, r });
  });

  // ── 7. fluePipes: facade rank + inner principal rank of metal flue pipes ──
  const fpG = K.group("fluePipes"); rootG.add(fpG);
  const flueList = [];
  const flueGeo = (rad, footH, bodyH) => lathe([
    [rad * 0.22, 0], [rad * 0.26, 0.002], [rad * 0.98, footH], [rad, footH + 0.002],
    [rad, footH + bodyH], [rad * 0.9, footH + bodyH], [rad * 0.88, footH + 0.004], [rad * 0.16, 0.002],
  ], 22);
  RANKS.slice(0, 2).forEach((rk, r) => {
    for (let i = 0; i < NK; i++) {
      const f = i / (NK - 1);
      const bodyH = (r === 0 ? 0.25 : 0.18) * Math.pow(0.40, f) + 0.03;
      const rad = (r === 0 ? 0.0145 : 0.012) * Math.pow(0.55, f) + 0.0042;
      const footH = 0.026 + rad * 1.2;
      const x = keyX(i);
      const pipe = own(K, "fluePipes", new THREE.Mesh(flueGeo(rad, footH, bodyH), r === 0 ? pipeMetal : pipeMetal), fpG);
      pipe.position.set(x, PIPE_BASE, rk.z);
      const my = PIPE_BASE + footH;                 // mouth line
      const front = rk.z + rad;
      // mouth opening (dark slot), lower lip & upper lip (languid edge), side ears
      boxAt(fpG, K, "fluePipes", rad * 1.25, rad * 1.05, 0.0016, K.mat("fluePipes", "dark"), x, my + rad * 0.1, front - 0.0004);
      const ll = boxAt(fpG, K, "fluePipes", rad * 1.25, rad * 0.22, 0.0022, pipeMetal, x, my - rad * 0.5, front + 0.0006); ll.rotation.x = -0.35;
      const ul = boxAt(fpG, K, "fluePipes", rad * 1.25, rad * 0.26, 0.0022, pipeMetal, x, my + rad * 0.72, front + 0.0006); ul.rotation.x = 0.45;
      if (r === 0) [-1, 1].forEach((s) => boxAt(fpG, K, "fluePipes", 0.0018, rad * 1.6, rad * 0.9, pipeMetal, x + s * rad * 0.72, my + rad * 0.1, front - rad * 0.3));
      // tuning collar / slide at top of small pipes
      if (f > 0.6) { const c = own(K, "fluePipes", new THREE.Mesh(cyl(rad * 1.04, rad * 0.9, 18, rad * 1.04, true), pipeMetal), fpG); c.position.set(x, PIPE_BASE + footH + bodyH - rad * 0.3, rk.z); }
      flueList.push({ x, z: rk.z, top: PIPE_BASE + footH + bodyH, r, i, rad, my });
    }
  });
  // pipe rack: horizontal rail with leathered notches holding the facade pipes upright
  const rackY = PIPE_BASE + 0.075;
  boxAt(fpG, K, "fluePipes", CW + 0.01, 0.012, 0.012, oakDark, 0, rackY, RANKS[0].z + 0.03);
  [-1, 1].forEach((s) => rod(fpG, K, "fluePipes", [s * (CW / 2 + 0.004), rackY, RANKS[0].z + 0.03], [s * (CASE_X - 0.015), rackY, RANKS[0].z + 0.03], 0.005, oakDark, 8));
  for (let i = 0; i < NK; i++) {
    const fa = flueList[i];
    boxAt(fpG, K, "fluePipes", 0.003, 0.012, 0.03 - fa.rad, leatherDark, keyX(i) + fa.rad + 0.0025, rackY, RANKS[0].z + 0.03 - (0.03 - fa.rad) / 2 + 0.0);
  }
  const mouthGlow = glow(fpG, new THREE.SphereGeometry(0.008, 10, 10), 0xfbbf24, 0);
  const pipeWaves = [];
  for (let i = 0; i < 3; i++) { const w = glow(fpG, new THREE.RingGeometry(0.012, 0.016, 28), 0xfbbf24, 0); w.rotation.x = -Math.PI / 2; pipeWaves.push(w); }

  // ── 8. reedPipes: back rank — boots, shallots & tongues, tuning wires, flared resonators ──
  const rpG = K.group("reedPipes"); rootG.add(rpG);
  const reedList = [];
  for (let i = 0; i < NK; i++) {
    const f = i / (NK - 1);
    const h = 0.21 * Math.pow(0.42, f) + 0.035;
    const x = keyX(i), z = RANKS[2].z;
    const boot = own(K, "reedPipes", new THREE.Mesh(lathe([[0.006, 0], [0.0075, 0.004], [0.0125, 0.03], [0.013, 0.04], [0.0105, 0.04], [0.0105, 0.006], [0.004, 0.004]], 18), oakDark), rpG);
    boot.position.set(x, PIPE_BASE, z);
    // shallot + tongue inside the boot top (visible brass reed)
    cylAt(rpG, K, "reedPipes", 0.0035, 0.022, pipeReed, x, PIPE_BASE + 0.046, z, 10);
    const tongue = boxAt(rpG, K, "reedPipes", 0.004, 0.02, 0.0012, pipeReed, x, PIPE_BASE + 0.046, z + 0.0042);
    // tuning wire with crook
    rod(rpG, K, "reedPipes", [x + 0.006, PIPE_BASE + 0.036, z + 0.009], [x + 0.006, PIPE_BASE + 0.07, z + 0.009], 0.0012, K.mat("reedPipes", "steel"), 6);
    rod(rpG, K, "reedPipes", [x + 0.006, PIPE_BASE + 0.07, z + 0.009], [x + 0.012, PIPE_BASE + 0.074, z + 0.009], 0.0012, K.mat("reedPipes", "steel"), 6);
    // block
    cylAt(rpG, K, "reedPipes", 0.0135, 0.008, oakDark, x, PIPE_BASE + 0.044, z, 18);
    const res = own(K, "reedPipes", new THREE.Mesh(lathe([[0.0055, 0], [0.006, 0.01], [0.009 + h * 0.07, h], [0.0075 + h * 0.07, h], [0.0045, 0.01], [0.004, 0]], 20), pipeReed), rpG);
    res.position.set(x, PIPE_BASE + 0.048, z);
    reedList.push({ x, z, top: PIPE_BASE + 0.048 + h, i });
  }
  // reed rack rail behind
  boxAt(rpG, K, "reedPipes", CW + 0.01, 0.01, 0.01, oakDark, 0, PIPE_BASE + 0.11, RANKS[2].z - 0.028);
  [-1, 1].forEach((s) => rod(rpG, K, "reedPipes", [s * (CW / 2 + 0.004), PIPE_BASE + 0.11, RANKS[2].z - 0.028], [s * (CASE_X - 0.015), PIPE_BASE + 0.11, RANKS[2].z - 0.028], 0.005, oakDark, 8));

  // ── 5. trackerAction: two manuals, pedalboard, trackers, squares, pull-downs ──
  const taG = P("trackerAction");
  const KY = 0.215, KZ = 0.40;           // lower manual key top / front
  // console case: keybed, cheeks, key slip
  boxAt(taG, K, "trackerAction", 0.66, 0.014, 0.20, oak, 0, KY - 0.02, KZ - 0.10);           // keybed
  [-1, 1].forEach((s) => {
    boxAt(taG, K, "trackerAction", 0.024, 0.16, 0.21, oakDark, s * 0.338, KY + 0.05, KZ - 0.10);  // cheek
    boxAt(taG, K, "trackerAction", 0.03, 0.012, 0.216, oak, s * 0.338, KY + 0.134, KZ - 0.10);
  });
  boxAt(taG, K, "trackerAction", 0.66, 0.02, 0.012, oakDark, 0, KY - 0.004, KZ + 0.004);     // key slip
  // lower manual (Great) keys pivoted near the back
  const keys = [], keys2 = [];
  const mkManual = (arr, y, zFront, len, mat) => {
    for (let i = 0; i < NK; i++) {
      const piv = new THREE.Group(); piv.position.set(keyX(i), y, zFront - len); taG.add(piv);
      boxAt(piv, K, "trackerAction", 0.036, 0.011, len, mat, 0, 0.0055, len / 2);
      arr.push(piv);
    }
  };
  mkManual(keys, KY, KZ, 0.13, ivory);
  const KY2 = KY + 0.052, KZ2 = KZ - 0.045;
  mkManual(keys2, KY2, KZ2, 0.115, ivory);
  boxAt(taG, K, "trackerAction", 0.56, 0.04, 0.014, oakDark, 0, KY + 0.03, KZ - 0.15);      // nameboard between manuals
  const blackPat = [0, 1, 3, 4, 5, 7, 8, 10, 11];
  blackPat.forEach((i) => { if (i + 1 < NK) boxAt(taG, K, "trackerAction", 0.021, 0.013, 0.075, ebony, (keyX(i) + keyX(i + 1)) / 2, KY + 0.0175, KZ - 0.13 + 0.0375); });
  blackPat.forEach((i) => { if (i + 1 < NK) boxAt(taG, K, "trackerAction", 0.021, 0.013, 0.066, ebony, (keyX(i) + keyX(i + 1)) / 2, KY2 + 0.0175, KZ2 - 0.115 + 0.033); });
  // pedalboard
  const PY = 0.045, PZ = 0.50;
  boxAt(taG, K, "trackerAction", 0.50, 0.012, 0.17, oakDark, 0, PY - 0.012, PZ - 0.07);
  [-1, 1].forEach((s) => boxAt(taG, K, "trackerAction", 0.018, 0.03, 0.18, oak, s * 0.25, PY + 0.004, PZ - 0.07));
  const pedals = [];
  for (let i = 0; i < 13; i++) {
    const x = -0.21 + i * 0.035;
    const pd = boxAt(taG, K, "trackerAction", 0.024, 0.012, 0.15, oakLight, x, PY + 0.006, PZ - 0.075);
    pedals.push(pd);
  }
  [0, 1, 3, 4, 5, 7, 8, 10, 11].forEach((i) => { if (i < 12) boxAt(taG, K, "trackerAction", 0.016, 0.018, 0.08, ebony, -0.21 + i * 0.035 + 0.0175, PY + 0.02, PZ - 0.11); });
  // pedal sharps sit on the naturals; connect pedalboard frame to plinth
  boxAt(taG, K, "trackerAction", 0.52, 0.02, 0.02, oakDark, 0, 0.04, PZ - 0.15);

  // tracker action: sticker from key tail → square → tracker back → roller/square → pull-down to pallet
  const ACTIVE = 4;
  const squares = [], squares2 = [], stickers = [], pullrods = [];
  const SQ_Y = 0.285, SQ_Z = 0.165;       // square rail under the chest front
  boxAt(taG, K, "trackerAction", CW, 0.012, 0.016, oakDark, 0, SQ_Y, SQ_Z);   // square rail
  [-1, 1].forEach((s) => boxAt(taG, K, "trackerAction", 0.014, SQ_Y - 0.2, 0.016, oakDark, s * (CW / 2 - 0.01), (SQ_Y + 0.2) / 2, SQ_Z));
  for (let i = 0; i < NK; i++) {
    const x = keyX(i);
    // tail of key extends back under the nameboard
    const tailZ = KZ - 0.13 - 0.012;
    boxAt(keys[i], K, "trackerAction", 0.02, 0.011, 0.03, ivory, 0, 0.0055, -0.012);
    // sticker: thin wooden dowel standing on the key tail up to the square
    const st = cylAt(taG, K, "trackerAction", 0.0028, SQ_Y - 0.012 - (KY + 0.011), oakLight, x, (SQ_Y - 0.012 + KY + 0.011) / 2, tailZ, 8);
    stickers.push(st);
    // square: L-shaped bell crank on the rail
    const sq = new THREE.Group(); sq.position.set(x, SQ_Y, SQ_Z); taG.add(sq);
    boxAt(sq, K, "trackerAction", 0.005, 0.008, 0.034, oakDark, 0, 0, -0.012);
    boxAt(sq, K, "trackerAction", 0.005, 0.03, 0.008, oakDark, 0, 0.012, 0.004);
    cylAt(sq, K, "trackerAction", 0.0025, 0.012, K.mat("trackerAction", "brass"), 0, 0, 0, 8).rotation.z = Math.PI / 2;
    squares.push(sq);
    // tracker running back from square into the pallet box (under the bearer)
    rod(taG, K, "trackerAction", [x, SQ_Y + 0.024, SQ_Z + 0.004], [x, CY0 - 0.012, -CD / 2 + 0.02], 0.0022, oak, 6);
    // rear square under the pallet tail
    const sq2 = new THREE.Group(); sq2.position.set(x, CY0 - 0.014, -CD / 2 + 0.02); taG.add(sq2);
    boxAt(sq2, K, "trackerAction", 0.005, 0.022, 0.022, oakDark, 0, 0, 0);
    squares2.push(sq2);
    // pull-down wire up through the bottom board to the pallet
    const pw = rod(taG, K, "trackerAction", [x, CY0 - 0.012, -CD / 2 + 0.03], [x, PAL_TOP - 0.012, -CD / 2 + 0.03 + 0.14], 0.0012, K.mat("trackerAction", "steel"), 6);
    pullrods.push(pw);
  }
  boxAt(taG, K, "trackerAction", CW, 0.012, 0.014, oakDark, 0, CY0 - 0.014, -CD / 2 + 0.02);
  const fingerKey = glow(taG, new THREE.SphereGeometry(0.011, 12, 12), 0xef4444, 0);

  const lb = [
    mkLabel21(K.root, "BELLOWS · PUMP WIND", "#f59e0b", 0.02, -0.22, 0.12, 0.22),
    mkLabel21(K.root, "WIND TRUNK → WINDCHEST", "#38bdf8", 0.2, -0.08, 0.12, 0.24),
    mkLabel21(K.root, "STOP SLIDERS CHOOSE RANKS", "#a855f7", 0.12, 0.12, 0.14, 0.26),
    mkLabel21(K.root, "KEY → TRACKER → PALLET", "#ef4444", 0.0, -0.12, 0.3, 0.24),
    mkLabel21(K.root, "AIR SPLITS ON FLUE LIP", "#fbbf24", 0.0, 0.2, 0.14, 0.24),
    mkLabel21(K.root, "REED & FLUE RANKS SING", "#22c55e", 0.0, 0.24, 0.0, 0.24),
  ];

  const hud = makePipeOrganHud();
  const CAMS = [
    [[0.0, 0.0, 0.0], 0.50, [0.35, 0.32, 0.88]],
    [[0.02, 0.0, 0.0], 0.50, [0.55, 0.28, 0.78]],
    [[0.0, 0.02, 0.0], 0.50, [0.5, 0.38, 0.76]],
    [[0.0, -0.02, 0.08], 0.50, [0.25, 0.3, 0.92]],
    [[0.0, 0.02, 0.04], 0.50, [0.2, 0.25, 0.95]],
    [[0.0, 0.0, 0.0], 0.52, [0.3, 0.28, 0.9]],
  ];

  return {
    K, closeup: "palletValves", closeDir: [0.3, 0.6, 2.6], steps: ORGAN_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      bellows: [0, -0.07, -0.03], windTrunk: [0.08, -0.02, -0.04], windchest: [0, 0.0, 0], stopSliders: [0, 0.05, 0],
      trackerAction: [0, -0.03, 0.1], palletValves: [0, -0.02, -0.06], fluePipes: [0, 0.1, 0.04], reedPipes: [0, 0.1, -0.06],
    },
    animate(t) {
      const p = t % ORGAN_T, S = pipeOrganState(p), ph = S.ph;
      // reservoir top board height
      const y0 = 0.093, bh = y0 + 0.012 + 0.04 * S.fill;
      belTop.position.set(BX, bh, BZ);
      skin.mesh.position.set(BX, 0, BZ);
      skin.update(y0, bh - 0.008);
      skin.guards.forEach(({ gm }) => { gm.position.x += BX; gm.position.z += BZ; });
      const pump = ph === 0 ? Math.abs(Math.sin(t * 2.2)) : 0.0;
      feedPiv.rotation.x = 0.28 * pump;
      feedSkin.update(-0.03 - 0.035 * pump, -0.004);
      leverPiv.rotation.x = 0.25 * pump - 0.1;
      // connecting rod from lever front end to feeder board
      {
        const a = new THREE.Vector3(0, 0, 0.09).applyEuler(leverPiv.rotation).add(leverPiv.position);
        const b = new THREE.Vector3(BX + 0.25, 0.052 - 0.03 * pump, BZ - BD / 2 - 0.10);
        const d = new THREE.Vector3().subVectors(b, a);
        linkRod.position.copy(a).add(b).multiplyScalar(0.5);
        linkRod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
        linkRod.scale.y = d.length();
      }
      pumpGlow.material.opacity = ph === 0 ? 0.4 + 0.3 * Math.sin(t * 6) : 0;
      trunkAir.update(t, 0.35, S.wind);
      chestGlow.material.opacity = S.wind * (0.12 + 0.05 * Math.sin(t * 5));
      sliders.forEach((sl, r) => {
        const on = r === 0 ? 1 : r === 1 ? S.stop2 : S.stop3;
        sl.sg.position.x = (1 - on) * 0.021;
        const kb = knobs[r];
        const dz = (1 - on) * 0.018;
        kb.knob.position.z = JAMB_Z + 0.028 + dz;
        kb.shank.position.z = JAMB_Z + 0.013 + dz;
      });
      const press = S.key;
      keys.forEach((kp, i) => { kp.rotation.x = i === ACTIVE ? 0.06 * press : 0; });
      keys2.forEach((kp, i) => { kp.rotation.x = i === ACTIVE ? 0.03 * press : 0; });
      stickers.forEach((st, i) => { st.position.y = (SQ_Y - 0.012 + KY + 0.011) / 2 + (i === ACTIVE ? 0.004 * press : 0); });
      fingerKey.position.set(keyX(ACTIVE), KY + 0.034 - 0.006 * press, KZ - 0.02); fingerKey.material.opacity = ph === 3 || ph === 4 ? 0.7 : 0;
      pallets.forEach((pv, i) => { pv.rotation.x = i === ACTIVE ? -0.16 * press : 0; });
      squares.forEach((sq, i) => { sq.rotation.x = i === ACTIVE ? -0.25 * press : 0; });
      squares2.forEach((sq, i) => { sq.rotation.x = i === ACTIVE ? 0.25 * press : 0; });
      pedals.forEach((pd, i) => { pd.rotation.x = i === 3 ? 0.05 * press : 0; });
      const fa = flueList[ACTIVE];
      mouthGlow.position.set(fa.x, fa.my + fa.rad * 0.1, fa.z + fa.rad + 0.004);
      mouthGlow.material.opacity = S.speak * (0.5 + 0.4 * Math.abs(Math.sin(t * 25)));
      pipeWaves.forEach((w, i) => {
        const src = i === 2 && S.stop3 > 0.5 ? reedList[ACTIVE] : fa;
        const k = (t * 0.9 + i * 0.33) % 1;
        w.position.set(src.x, src.top + 0.005 + k * 0.05, src.z);
        w.material.opacity = S.speak * (i === 2 ? Math.max(S.stop3, 0.3) : 1) * (1 - k) * 0.8; w.scale.setScalar(1 + k * 2.2);
      });
      setEm(pipeMetal, [0.95, 0.75, 0.25], S.speak * 0.25);
      setEm(pipeReed, [0.95, 0.6, 0.2], S.speak * S.stop3 * 0.35);
      fadeLb21(lb, ph); fitLabels21(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #87 手風琴 Accordion (pleated bellows, free reeds & bass/treble buttons)
// ═══════════════════════════════════════════════════════════════════════════════
export function buildAccordion() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0, 0.0, 0); rootG.rotation.y = -0.25; K.root.add(rootG);

  const pearl = new THREE.MeshPhysicalMaterial({ color: 0xa3122a, roughness: 0.22, clearcoat: 1.0, clearcoatRoughness: 0.08 });
  const pearlCut = new THREE.MeshPhysicalMaterial({ color: 0xb3122b, roughness: 0.3, clearcoat: 0.8, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide });
  const blackBox = new THREE.MeshPhysicalMaterial({ color: 0x17171b, roughness: 0.25, clearcoat: 0.8 });
  const blackCut = new THREE.MeshPhysicalMaterial({ color: 0x1b1b1f, roughness: 0.3, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide });
  const bellowsCloth = new THREE.MeshPhysicalMaterial({ color: 0x26262c, roughness: 0.85, side: THREE.DoubleSide });
  const gusset = new THREE.MeshPhysicalMaterial({ color: 0xd9c9a3, roughness: 0.7 });
  const reedPlateM = new THREE.MeshPhysicalMaterial({ color: 0xc9ced6, metalness: 0.9, roughness: 0.3 });
  const reedTongue = new THREE.MeshPhysicalMaterial({ color: 0xe6c15a, metalness: 0.95, roughness: 0.25 });
  const ivory = new THREE.MeshPhysicalMaterial({ color: 0xf4efe2, roughness: 0.35, clearcoat: 0.4 });
  const ebony = new THREE.MeshPhysicalMaterial({ color: 0x141414, roughness: 0.3, clearcoat: 0.6 });
  const btnMat = new THREE.MeshPhysicalMaterial({ color: 0xf1ead8, roughness: 0.35, clearcoat: 0.5 });
  const leatherStrap = new THREE.MeshPhysicalMaterial({ color: 0x3a2416, roughness: 0.7 });
  const woodBlk = new THREE.MeshPhysicalMaterial({ color: 0xd8b27a, roughness: 0.7 });
  const palLeather = new THREE.MeshPhysicalMaterial({ color: 0xd9c29a, roughness: 0.8 });
  const alu = K.mat("trebleKeys", "steel");

  const BH = 0.36, BD = 0.18; // bellows / box height & depth
  const TREB_W = 0.11, BASS_W = 0.10;

  // ── 7. bellowsFrame: celluloid-covered wooden boxes, frames & grilles ──
  const bfG = K.group("bellowsFrame"); rootG.add(bfG);
  const trebBox = new THREE.Group(); bfG.add(trebBox);
  const bassBox = new THREE.Group(); bfG.add(bassBox);
  const mkBox = (G, w, solidMat, cutMat, innerSide) => {
    // back, top, bottom solid; outer wall solid; inner wall (toward bellows) is the bellows frame; front cutaway
    boxAt(G, K, "bellowsFrame", w, BH, 0.008, solidMat, 0, 0, -BD / 2 + 0.004);
    [-1, 1].forEach((s) => boxAt(G, K, "bellowsFrame", w, 0.008, BD, solidMat, 0, s * (BH / 2 - 0.004), 0));
    boxAt(G, K, "bellowsFrame", 0.008, BH, BD, solidMat, -innerSide * (w / 2 - 0.004), 0, 0);
    // bellows frame: wooden frame ring on the bellows side
    const fx = innerSide * (w / 2 - 0.004);
    [-1, 1].forEach((s) => boxAt(G, K, "bellowsFrame", 0.008, 0.012, BD, woodBlk, fx, s * (BH / 2 - 0.006), 0));
    [-1, 1].forEach((s) => boxAt(G, K, "bellowsFrame", 0.008, BH - 0.024, 0.012, woodBlk, fx, 0, s * (BD / 2 - 0.006)));
    // celluloid edge binding around the front rim
    boxAt(G, K, "bellowsFrame", w + 0.004, 0.006, 0.004, ivory, 0, BH / 2 - 0.003, BD / 2 + 0.001);
    boxAt(G, K, "bellowsFrame", w + 0.004, 0.006, 0.004, ivory, 0, -BH / 2 + 0.003, BD / 2 + 0.001);
  };
  mkBox(trebBox, TREB_W, pearl, pearlCut, -1);
  mkBox(bassBox, BASS_W, blackBox, blackCut, 1);
  // front cutaway panels
  boxAt(trebBox, K, "bellowsFrame", TREB_W, BH, 0.004, pearlCut, 0, 0, BD / 2 - 0.002);
  boxAt(bassBox, K, "bellowsFrame", BASS_W, BH, 0.004, blackCut, 0, 0, BD / 2 - 0.002);
  // treble grille: pierced fretwork panel with chrome rim, mounted in front of the cutaway
  const grilleRim = own(K, "bellowsFrame", new THREE.Mesh(new THREE.TorusGeometry(0.001, 0.001, 4, 4), K.mat("bellowsFrame", "steel")), trebBox); grilleRim.visible = false;
  [-1, 1].forEach((s) => boxAt(trebBox, K, "bellowsFrame", 0.006, BH - 0.05, 0.004, K.mat("bellowsFrame", "steel"), s * (TREB_W / 2 - 0.012), 0.0, BD / 2 + 0.004));
  for (let i = 0; i < 5; i++) boxAt(trebBox, K, "bellowsFrame", TREB_W - 0.024, 0.003, 0.003, ivory, 0, -0.13 + i * 0.065, BD / 2 + 0.004);
  for (let i = 0; i < 2; i++) boxAt(trebBox, K, "bellowsFrame", 0.003, BH - 0.06, 0.003, ivory, -0.03 + i * 0.06, 0, BD / 2 + 0.0055);
  // decorative diamond motif in the grille centre
  const dia = boxAt(trebBox, K, "bellowsFrame", 0.03, 0.03, 0.002, K.mat("bellowsFrame", "brass"), 0, 0.0, BD / 2 + 0.007); dia.rotation.z = Math.PI / 4;
  // bass grille
  [-1, 1].forEach((s) => boxAt(bassBox, K, "bellowsFrame", 0.005, BH - 0.06, 0.004, K.mat("bellowsFrame", "steel"), s * (BASS_W / 2 - 0.012), 0, BD / 2 + 0.004));
  for (let i = 0; i < 8; i++) boxAt(bassBox, K, "bellowsFrame", BASS_W - 0.024, 0.004, 0.003, K.mat("bellowsFrame", "steel"), 0, -0.13 + i * 0.037, BD / 2 + 0.004);
  // corner caps on the boxes
  [trebBox, bassBox].forEach((G, gi) => {
    const w = gi === 0 ? TREB_W : BASS_W;
    [-1, 1].forEach((sy) => [-1, 1].forEach((sz) => {
      boxAt(G, K, "bellowsFrame", w + 0.002, 0.014, 0.014, K.mat("bellowsFrame", "steel"), 0, sy * (BH / 2 - 0.005), sz * (BD / 2 - 0.005));
    }));
  });
  // treble hand strap on the back of the treble box
  boxAt(trebBox, K, "bellowsFrame", 0.012, 0.27, 0.006, leatherStrap, TREB_W / 2 + 0.028, 0, -BD / 2 - 0.012);
  [-1, 1].forEach((s) => boxAt(trebBox, K, "bellowsFrame", 0.03, 0.014, 0.006, leatherStrap, TREB_W / 2 + 0.014, s * 0.13, -BD / 2 - 0.008));

  // ── 1. bellows: pleated bellows with leather gussets, metal corner guards & straps ──
  const blG = K.group("bellows"); rootG.add(blG);
  const NPL = 16;
  const skin = pleatSkin(blG, K, "bellows", bellowsCloth, "x", NPL, BH / 2 - 0.004, BD / 2 - 0.004, 0.016, K.mat("bellows", "steel"));
  // bellows straps (leather) across the top and bottom, with buckles
  const straps = [];
  [[1, 0.03], [-1, 0.03], [1, -0.03], [-1, -0.03]].forEach(([sy, z]) => {
    const st = boxAt(blG, K, "bellows", 0.1, 0.003, 0.014, leatherStrap, 0, sy * (BH / 2 + 0.002), z);
    straps.push({ st, sy });
  });
  const airIn = puffs(blG, [[0.0, 0.1, BD / 2 + 0.08], [0.0, 0.05, 0.02], [0.0, 0.0, 0.0]], 6, 0x38bdf8, 0.006);

  // ── 2. trebleKeys: piano keyboard on the right, aluminium key rods ──
  const tkG = K.group("trebleKeys"); trebBox.add(tkG);
  const NT = 14;
  const tKeys = [];
  const tKeyY = (i) => 0.15 - i * (0.30 / (NT - 1));
  // keyboard base board on the outer side
  boxAt(tkG, K, "trebleKeys", 0.006, BH - 0.03, 0.07, ebony, TREB_W / 2 + 0.002, 0, 0.0);
  const keyRods = [];
  for (let i = 0; i < NT; i++) {
    const piv = new THREE.Group(); piv.position.set(TREB_W / 2 + 0.004, tKeyY(i), -0.03); tkG.add(piv);
    boxAt(piv, K, "trebleKeys", 0.052, 0.0195, 0.011, ivory, 0.026, 0, 0.03);
    boxAt(piv, K, "trebleKeys", 0.004, 0.0195, 0.012, ivory, 0.051, 0, 0.03);   // key front lip
    tKeys.push(piv);
    // aluminium key rod from the key tail inward to the pallet lever
    const kr = rod(tkG, K, "trebleKeys", [TREB_W / 2 + 0.004, tKeyY(i), -0.03], [-0.012, tKeyY(i), -0.03], 0.0018, alu, 6);
    keyRods.push(kr);
  }
  [0, 1, 3, 4, 5, 7, 8, 10, 11, 12].forEach((i) => { if (i + 1 < NT) boxAt(tkG, K, "trebleKeys", 0.034, 0.0125, 0.013, ebony, TREB_W / 2 + 0.021, (tKeyY(i) + tKeyY(i + 1)) / 2, 0.012); });
  // keyboard end blocks
  [-1, 1].forEach((s) => boxAt(tkG, K, "trebleKeys", 0.056, 0.012, 0.05, pearl, TREB_W / 2 + 0.028, s * 0.168, 0.0));
  const TACT = 6;
  const tFinger = glow(tkG, new THREE.SphereGeometry(0.011, 12, 12), 0xef4444, 0);

  // ── 3. bassButtons: Stradella bass button board on the left box ──
  const bbG = K.group("bassButtons"); bassBox.add(bbG);
  const bassBtns = [];
  const ROWS = 6, COLS = 5;
  // button board plate
  boxAt(bbG, K, "bassButtons", 0.005, BH - 0.04, 0.15, blackBox, -BASS_W / 2 - 0.002, 0, 0.0);
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const y = 0.135 - r * 0.054 + c * 0.004, z = -0.06 + c * 0.03;
    const b = cylAt(bbG, K, "bassButtons", 0.0082, 0.011, c === 0 ? ebony : c === 1 ? K.mat("bassButtons", "white") : c >= 3 ? btnMat : ivory, -BASS_W / 2 - 0.006, y, z, 16);
    b.rotation.z = Math.PI / 2;
    // button stem going into the board
    const stem = cylAt(bbG, K, "bassButtons", 0.002, 0.012, alu, -BASS_W / 2 + 0.004, y, z, 6); stem.rotation.z = Math.PI / 2;
    bassBtns.push({ b, r, c });
  }
  const BASS_ACT = bassBtns.find((x) => x.r === 2 && x.c === 3);
  const bFinger = glow(bbG, new THREE.SphereGeometry(0.011, 12, 12), 0xef4444, 0);
  // bass strap on back of bass box, with buckle
  boxAt(bassBox, K, "bassButtons", 0.012, 0.27, 0.006, leatherStrap, -BASS_W / 2 - 0.03, 0.0, -BD / 2 - 0.012);
  [-1, 1].forEach((s) => boxAt(bassBox, K, "bassButtons", 0.03, 0.014, 0.006, leatherStrap, -BASS_W / 2 - 0.015, s * 0.13, -BD / 2 - 0.008));
  const buckle = own(K, "bassButtons", new THREE.Mesh(new THREE.TorusGeometry(0.009, 0.0018, 6, 16), K.mat("bassButtons", "steel")), bassBox);
  buckle.rotation.y = Math.PI / 2; buckle.position.set(-BASS_W / 2 - 0.037, 0.02, -BD / 2 - 0.012);
  // bass mechanism rods: from buttons across to the bass pallets (inside bass box)
  const bassRods = [];
  for (let r = 0; r < ROWS; r++) {
    const y = 0.135 - r * 0.054;
    const rr = rod(bbG, K, "bassButtons", [-BASS_W / 2 + 0.006, y, -0.0], [0.02, y, -0.02], 0.0016, alu, 6);
    bassRods.push(rr);
    // rocker lever
    boxAt(bbG, K, "bassButtons", 0.004, 0.004, 0.05, alu, 0.0, y, -0.01);
  }

  // ── 4. reedBlocks: wooden reed blocks inside both boxes ──
  const rbG = K.group("reedBlocks"); rootG.add(rbG);
  const trebBlocks = new THREE.Group(); rbG.add(trebBlocks);
  const bassBlocks = new THREE.Group(); rbG.add(bassBlocks);
  // treble: two banks of reed blocks (each block a wooden frame with chambers)
  for (let bank = 0; bank < 2; bank++) {
    const bx = -0.024 + bank * 0.046;
    for (let i = 0; i < 7; i++) {
      const y = 0.15 - i * 0.05;
      boxAt(trebBlocks, K, "reedBlocks", 0.034, 0.004, 0.13, woodBlk, bx, y + 0.023, -0.005);   // chamber top wall
      boxAt(trebBlocks, K, "reedBlocks", 0.034, 0.042, 0.004, woodBlk, bx, y, -0.068);          // chamber back
    }
    boxAt(trebBlocks, K, "reedBlocks", 0.034, 0.004, 0.13, woodBlk, bx, 0.15 - 7 * 0.05 + 0.023, -0.005);
    [-1, 1].forEach((s) => boxAt(trebBlocks, K, "reedBlocks", 0.003, 0.35, 0.13, woodBlk, bx + s * 0.0185, -0.0, -0.005));
  }
  // bass reed blocks: larger chambers
  for (let i = 0; i < 6; i++) {
    const y = 0.14 - i * 0.056;
    boxAt(bassBlocks, K, "reedBlocks", 0.07, 0.004, 0.12, woodBlk, 0, y + 0.026, -0.005);
  }
  boxAt(bassBlocks, K, "reedBlocks", 0.07, 0.004, 0.12, woodBlk, 0, 0.14 - 6 * 0.056 + 0.026, -0.005);
  boxAt(bassBlocks, K, "reedBlocks", 0.07, 0.34, 0.004, woodBlk, 0, 0.0, -0.063);

  // ── 5. freeReeds: aluminium reed plates with riveted brass tongues + leather valves ──
  const frG = K.group("freeReeds"); rootG.add(frG);
  const trebReeds = new THREE.Group(); frG.add(trebReeds);
  const bassReeds = new THREE.Group(); frG.add(bassReeds);
  const tongues = [];
  const mkReedPlate = (G, x, y, z, len, face) => {
    const pl = boxAt(G, K, "freeReeds", 0.002, len + 0.014, 0.017, reedPlateM, x, y, z);
    // slot shadow
    boxAt(G, K, "freeReeds", 0.0006, len, 0.0095, K.mat("freeReeds", "dark"), x + face * 0.0011, y, z);
    const tg = new THREE.Group(); tg.position.set(x + face * 0.0016, y + len / 2, z); G.add(tg);
    boxAt(tg, K, "freeReeds", 0.001, len, 0.0085, reedTongue, 0, -len / 2, 0);
    // rivet
    const rv = cylAt(G, K, "freeReeds", 0.0018, 0.0015, reedPlateM, x + face * 0.0022, y + len / 2 + 0.004, z, 8); rv.rotation.z = Math.PI / 2;
    // leather valve on the opposite side of the block
    boxAt(G, K, "freeReeds", 0.0012, len + 0.004, 0.012, palLeather, x - face * 0.0016, y - 0.002, z);
    tongues.push({ tg, face, len });
    return tg;
  };
  for (let bank = 0; bank < 2; bank++) {
    const bx = -0.024 + bank * 0.046;
    for (let i = 0; i < 7; i++) {
      const y = 0.15 - i * 0.05;
      mkReedPlate(trebReeds, bx - 0.0175, y, 0.0, 0.034 - i * 0.0025, -1);
      mkReedPlate(trebReeds, bx + 0.0175, y, 0.0, 0.034 - i * 0.0025, 1);
    }
  }
  for (let i = 0; i < 6; i++) { const y = 0.14 - i * 0.056; mkReedPlate(bassReeds, -0.036, y, 0, 0.046 - i * 0.003, -1); mkReedPlate(bassReeds, 0.036, y, 0, 0.046 - i * 0.003, 1); }
  const reedGlow = glow(trebReeds, new THREE.SphereGeometry(0.012, 12, 12), 0xfbbf24, 0);
  const bassGlow = glow(bassReeds, new THREE.SphereGeometry(0.012, 12, 12), 0xfb923c, 0);

  // ── 6. palletValves: leather pallets on the pallet board, opened by key rods ──
  const pvG = K.group("palletValves"); rootG.add(pvG);
  const trebPallets = new THREE.Group(); pvG.add(trebPallets);
  const bassPallets = new THREE.Group(); pvG.add(bassPallets);
  // pallet board (tone board) behind the keyboard
  boxAt(trebPallets, K, "palletValves", 0.005, BH - 0.03, 0.14, woodBlk, 0.03, 0, 0.0);
  const tpals = [], bpals = [];
  for (let i = 0; i < NT; i++) {
    const piv = new THREE.Group(); piv.position.set(0.026, tKeyY(i), -0.03); trebPallets.add(piv);
    boxAt(piv, K, "palletValves", 0.004, 0.018, 0.046, woodBlk, 0, 0, 0.023);          // pallet wood
    boxAt(piv, K, "palletValves", 0.002, 0.02, 0.05, palLeather, -0.003, 0, 0.023);    // leather face
    // pallet spring
    const sp = own(K, "palletValves", new THREE.Mesh(helix(0.0025, 0.012, 4, 0.0006), K.mat("palletValves", "steel")), piv);
    sp.rotation.z = Math.PI / 2; sp.position.set(0.004, 0, 0.03);
    tpals.push(piv);
  }
  boxAt(bassPallets, K, "palletValves", 0.005, BH - 0.04, 0.13, woodBlk, -0.026, 0, 0.0);
  for (let r = 0; r < ROWS; r++) {
    const piv = new THREE.Group(); piv.position.set(-0.022, 0.135 - r * 0.054, -0.02); bassPallets.add(piv);
    boxAt(piv, K, "palletValves", 0.004, 0.03, 0.05, palLeather, 0, 0, 0.025);
    bpals.push(piv);
  }

  // ── 8. registerSwitches: register slides on the treble grille top ──
  const rsG = K.group("registerSwitches"); trebBox.add(rsG);
  const regs = [];
  boxAt(rsG, K, "registerSwitches", TREB_W - 0.01, 0.018, 0.006, K.mat("registerSwitches", "steel"), 0, BH / 2 - 0.022, BD / 2 + 0.004);
  for (let i = 0; i < 5; i++) {
    const s = own(K, "registerSwitches", new THREE.Mesh(rbox(0.015, 0.012, 0.01, 0.003), i === 2 ? K.mat("registerSwitches", "brass") : ivory), rsG);
    s.position.set(-0.04 + i * 0.02, BH / 2 - 0.022, BD / 2 + 0.01);
    regs.push(s);
    // register slide rod going down inside to the reed banks
    rod(rsG, K, "registerSwitches", [-0.04 + i * 0.02, BH / 2 - 0.03, BD / 2 - 0.02], [-0.04 + i * 0.02, BH / 2 - 0.06, 0.05], 0.0012, K.mat("registerSwitches", "steel"), 6);
  }
  // chin register switches on the bass side top
  for (let i = 0; i < 3; i++) boxAt(rsG, K, "registerSwitches", 0.012, 0.008, 0.008, ebony, 0, 0, 0).position.set(TREB_W / 2 + 0.0, BH / 2 + 0.004, -0.04 + i * 0.03);
  const soundWaves = [];
  for (let i = 0; i < 3; i++) soundWaves.push(glow(rootG, new THREE.RingGeometry(0.02, 0.025, 32), 0xfbbf24, 0));

  const lb = [
    mkLabel21(K.root, "BELLOWS OPEN · AIR IN", "#38bdf8", 0.0, 0.24, 0.1, 0.22),
    mkLabel21(K.root, "BELLOWS SQUEEZE · PRESSURE", "#f59e0b", 0.0, 0.24, 0.1, 0.26),
    mkLabel21(K.root, "TREBLE KEY OPENS PALLET", "#ef4444", 0.2, 0.24, 0.12, 0.24),
    mkLabel21(K.root, "FREE REED VIBRATES", "#fbbf24", 0.18, -0.25, 0.12, 0.22),
    mkLabel21(K.root, "STRADELLA BASS CHORD", "#fb923c", -0.2, 0.24, 0.12, 0.24),
    mkLabel21(K.root, "REGISTERS MIX REED SETS", "#22c55e", 0.18, 0.25, 0.12, 0.24),
  ];

  const hud = makeAccordionHud();
  const CAMS = [
    [[0.0, 0.0, 0.0], 0.36, [0.2, 0.3, 0.93]],
    [[0.0, 0.0, 0.0], 0.34, [-0.2, 0.3, 0.93]],
    [[0.08, 0.0, 0.04], 0.34, [0.5, 0.25, 0.83]],
    [[0.06, 0.0, 0.0], 0.34, [0.3, 0.2, 0.93]],
    [[-0.08, 0.0, 0.04], 0.34, [-0.55, 0.25, 0.8]],
    [[0.0, 0.0, 0.0], 0.38, [0.15, 0.28, 0.95]],
  ];

  return {
    K, closeup: "freeReeds", closeDir: [1.2, 0.4, 2.4], steps: ACC_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      bellows: [0, 0.07, 0], trebleKeys: [0.09, 0, 0.02], bassButtons: [-0.09, 0, 0.02], reedBlocks: [0, -0.06, 0],
      freeReeds: [0, 0, 0.07], palletValves: [0, 0, -0.06], bellowsFrame: [0, -0.08, -0.03], registerSwitches: [0.04, 0.06, 0.03],
    },
    animate(t) {
      const p = t % ACC_T, S = accordionState(p), ph = S.ph;
      const ext = 0.05 + 0.22 * S.open;
      const bassEdge = -0.1;
      bassBox.position.x = bassEdge - BASS_W / 2;
      trebBox.position.x = bassEdge + ext + TREB_W / 2;
      trebBlocks.position.x = trebBox.position.x; trebReeds.position.x = trebBox.position.x; trebPallets.position.x = trebBox.position.x;
      bassBlocks.position.x = bassBox.position.x; bassReeds.position.x = bassBox.position.x; bassPallets.position.x = bassBox.position.x;
      skin.update(bassEdge, bassEdge + ext);
      straps.forEach(({ st, sy }) => {
        st.position.x = bassEdge + ext / 2;
        st.scale.x = Math.max(0.2, ext / 0.1) * 1.05;
      });
      airIn.update(t, 0.4, S.intake);
      airIn.arr.forEach((s) => { s.position.x += bassEdge + ext * 0.5; });
      const tk = S.treble;
      tKeys.forEach((kp, i) => { kp.rotation.y = i === TACT ? -0.10 * tk : 0; });
      tFinger.position.set(TREB_W / 2 + 0.06, tKeyY(TACT), 0.05); tFinger.material.opacity = ph === 2 || ph === 3 ? 0.75 : 0;
      tpals.forEach((pv, i) => { pv.rotation.y = i === TACT ? -0.45 * tk : 0; });
      keyRods.forEach((kr, i) => { kr.position.x += 0; });
      const bk = S.bass;
      bassBtns.forEach(({ b, r, c }) => { const on = bk * (r === 2 && (c === 3 || c === 4) ? 1 : 0); b.position.x = -BASS_W / 2 - 0.006 + 0.004 * on; });
      bFinger.position.set(bassBox.position.x - BASS_W / 2 - 0.025, BASS_ACT.b.position.y, BASS_ACT.b.position.z); bFinger.material.opacity = ph === 4 ? 0.75 : 0;
      bpals.forEach((pv, r) => { pv.rotation.y = r === 2 ? 0.45 * bk : 0; });
      tongues.forEach(({ tg, face }, i) => {
        const inTreb = tg.parent === trebReeds;
        const amp = inTreb ? S.reed * tk : S.reed * bk * 0.9;
        tg.rotation.z = face * Math.sin(t * (inTreb ? 55 : 34) + i) * 0.22 * amp;
      });
      reedGlow.position.set(0.0, 0.02, 0.03); reedGlow.material.opacity = S.reed * tk * (0.5 + 0.3 * Math.sin(t * 20));
      bassGlow.position.set(0.0, 0.0, 0.03); bassGlow.material.opacity = S.reed * bk * (0.5 + 0.3 * Math.sin(t * 16));
      regs.forEach((s, i) => { s.position.y = BH / 2 - 0.022 - (S.reg > 0.5 && (i === 1 || i === 2 || i === 3) ? 0.006 : 0); });
      setEm(reedTongue, [0.95, 0.75, 0.2], S.reed * Math.max(tk, bk) * 0.35);
      soundWaves.forEach((w, i) => {
        const k = (t * 0.8 + i * 0.33) % 1;
        const fromBass = ph === 4;
        w.position.set(fromBass ? bassBox.position.x : trebBox.position.x, 0.0, BD / 2 + 0.01 + k * 0.08);
        w.material.opacity = S.sound * (1 - k) * 0.8; w.scale.setScalar(1 + k * 2.5);
      });
      fadeLb21(lb, ph); fitLabels21(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #88 爵士鼓組 Drum Kit (bass pedal cam, snare throw-off & hi-hat linkage)
// ═══════════════════════════════════════════════════════════════════════════════
export function buildDrumKit() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0, -0.24, 0); K.root.add(rootG);
  const P = (id) => { const g = K.group(id); rootG.add(g); return g; };

  const shellRed = new THREE.MeshPhysicalMaterial({ color: 0x9e1b2e, roughness: 0.22, clearcoat: 0.95 });
  const shellCut = new THREE.MeshPhysicalMaterial({ color: 0x9e1b2e, roughness: 0.3, clearcoat: 0.8, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide });
  const shellIn = new THREE.MeshPhysicalMaterial({ color: 0xc9a36a, roughness: 0.7, side: THREE.BackSide });
  const headMat = new THREE.MeshPhysicalMaterial({ color: 0xf3efe4, roughness: 0.55, transparent: true, opacity: 0.82, side: THREE.DoubleSide });
  const frontHeadMat = new THREE.MeshPhysicalMaterial({ color: 0x1d1f24, roughness: 0.45, clearcoat: 0.4 });
  const hoopWood = new THREE.MeshPhysicalMaterial({ color: 0x7a4a22, roughness: 0.45, clearcoat: 0.5 });
  const bronze = new THREE.MeshPhysicalMaterial({ color: 0xc9973a, metalness: 0.95, roughness: 0.28 });
  const feltMat = new THREE.MeshPhysicalMaterial({ color: 0xe8e2d4, roughness: 0.95 });
  const feltDark = new THREE.MeshPhysicalMaterial({ color: 0x3a3a3a, roughness: 0.95 });
  const woodStick = new THREE.MeshPhysicalMaterial({ color: 0xd9b27c, roughness: 0.6 });
  const rubber = new THREE.MeshPhysicalMaterial({ color: 0x1a1a1a, roughness: 0.9 });
  const chrome = (id) => K.mat(id, "steel");
  const darkM = (id) => K.mat(id, "dark");

  const shellCyl = (parent, id, r, h, mat, seg = 56) => own(K, id, new THREE.Mesh(cyl(r, h, seg, r, true), mat), parent);
  // wing nut: body + two wings
  const wingnut = (parent, id, x, y, z, axis = "y") => {
    const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
    cylAt(g, K, id, 0.0045, 0.008, chrome(id), 0, 0, 0, 10);
    [-1, 1].forEach((s) => { const w = boxAt(g, K, id, 0.009, 0.007, 0.0025, chrome(id), s * 0.008, 0.001, 0); w.rotation.z = s * 0.3; });
    if (axis === "x") g.rotation.z = Math.PI / 2;
    if (axis === "z") g.rotation.x = Math.PI / 2;
    return g;
  };
  const rubberFoot = (parent, id, x, z) => {
    const f = own(K, id, new THREE.Mesh(lathe([[0, 0], [0.011, 0], [0.012, 0.006], [0.008, 0.016], [0.005, 0.018]], 14), rubber), parent);
    f.position.set(x, 0, z); return f;
  };
  // tripod legs from a collar
  const tripod = (parent, id, cx, cz, collarY, spread, phase = 0) => {
    cylAt(parent, K, id, 0.013, 0.022, chrome(id), cx, collarY, cz, 16);
    wingnut(parent, id, cx + 0.016, collarY, cz, "x");
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU + phase;
      const ex = cx + Math.cos(a) * spread, ez = cz + Math.sin(a) * spread;
      rod(parent, K, id, [cx, collarY - 0.006, cz], [cx + Math.cos(a) * spread * 0.55, collarY * 0.45, cz + Math.sin(a) * spread * 0.55], 0.004, chrome(id), 8);
      rod(parent, K, id, [cx + Math.cos(a) * spread * 0.55, collarY * 0.45, cz + Math.sin(a) * spread * 0.55], [ex, 0.016, ez], 0.0035, chrome(id), 8);
      rod(parent, K, id, [cx, collarY * 0.5, cz], [cx + Math.cos(a) * spread * 0.55, collarY * 0.45, cz + Math.sin(a) * spread * 0.55], 0.0025, chrome(id), 6); // brace
      rubberFoot(parent, id, ex, ez);
    }
  };
  // tension rods + lugs around a drum. axis: "y" vertical drum, "z" bass drum
  const lugs = (parent, id, c, r, depth, n, axis, lugLen) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + Math.PI / n;
      const ca = Math.cos(a), sa = Math.sin(a);
      if (axis === "z") {
        const x = c[0] + ca * (r + 0.009), y = c[1] + sa * (r + 0.009);
        const lug = boxAt(parent, K, id, 0.014, 0.014, lugLen, chrome(id), x, y, c[2]);
        lug.rotation.z = a;
        [-1, 1].forEach((s) => {
          rod(parent, K, id, [x, y, c[2] + s * lugLen / 2], [c[0] + ca * (r + 0.012), c[1] + sa * (r + 0.012), c[2] + s * (depth / 2 + 0.004)], 0.0022, chrome(id), 6);
          const tr = cylAt(parent, K, id, 0.0045, 0.004, chrome(id), c[0] + ca * (r + 0.012), c[1] + sa * (r + 0.012), c[2] + s * (depth / 2 + 0.008), 6); tr.rotation.x = Math.PI / 2;
        });
      } else {
        const x = c[0] + ca * (r + 0.008), z = c[2] + sa * (r + 0.008);
        const lug = boxAt(parent, K, id, 0.012, lugLen, 0.012, chrome(id), x, c[1], z);
        lug.rotation.y = -a;
        [-1, 1].forEach((s) => {
          rod(parent, K, id, [x, c[1] + s * lugLen / 2, z], [c[0] + ca * (r + 0.011), c[1] + s * (depth / 2 + 0.004), c[2] + sa * (r + 0.011)], 0.002, chrome(id), 6);
          cylAt(parent, K, id, 0.004, 0.004, chrome(id), c[0] + ca * (r + 0.011), c[1] + s * (depth / 2 + 0.008), c[2] + sa * (r + 0.011), 6);
        });
      }
    }
  };

  // ── 1. bassDrum: shell, wooden hoops, claws, tension lugs, spurs ──
  const bdG = P("bassDrum");
  const BR = 0.17, BDEP = 0.16, BC = [0.0, 0.19, -0.05];
  const bShell = shellCyl(bdG, "bassDrum", BR, BDEP, shellCut); bShell.rotation.x = Math.PI / 2; bShell.position.set(...BC);
  const bIn = shellCyl(bdG, "bassDrum", BR - 0.004, BDEP - 0.002, shellIn); bIn.rotation.x = Math.PI / 2; bIn.position.set(...BC);
  [-1, 1].forEach((s) => {
    // wooden counter hoop (inlay rings)
    const hoop = own(K, "bassDrum", new THREE.Mesh(new THREE.TorusGeometry(BR + 0.006, 0.009, 10, 64), hoopWood), bdG); hoop.position.set(BC[0], BC[1], BC[2] + s * (BDEP / 2 + 0.002));
    const inlay = own(K, "bassDrum", new THREE.Mesh(new THREE.TorusGeometry(BR + 0.0125, 0.0022, 6, 64), K.mat("bassDrum", "brass")), bdG); inlay.position.set(BC[0], BC[1], BC[2] + s * (BDEP / 2 + 0.002));
    // claws
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + Math.PI / 8;
      const cl = boxAt(bdG, K, "bassDrum", 0.016, 0.012, 0.012, chrome("bassDrum"), BC[0] + Math.cos(a) * (BR + 0.016), BC[1] + Math.sin(a) * (BR + 0.016), BC[2] + s * (BDEP / 2 + 0.004));
      cl.rotation.z = a;
    }
  });
  const batter = own(K, "bassDrum", new THREE.Mesh(cyl(BR + 0.002, 0.003, 56), headMat), bdG); batter.rotation.x = Math.PI / 2; batter.position.set(BC[0], BC[1], BC[2] + BDEP / 2);
  const frontHead = own(K, "bassDrum", new THREE.Mesh(cyl(BR + 0.002, 0.003, 56), frontHeadMat), bdG); frontHead.rotation.x = Math.PI / 2; frontHead.position.set(BC[0], BC[1], BC[2] - BDEP / 2);
  lugs(bdG, "bassDrum", BC, BR, BDEP, 8, "z", 0.06);
  // spurs: bracket on shell, telescoping rod to rubber foot
  [-1, 1].forEach((s) => {
    const bx = BC[0] + s * BR * 0.86, by = BC[1] - BR * 0.5;
    const br = boxAt(bdG, K, "bassDrum", 0.018, 0.03, 0.03, chrome("bassDrum"), bx, by, BC[2] + 0.03);
    wingnut(bdG, "bassDrum", bx + s * 0.014, by, BC[2] + 0.03, "x");
    const fx = BC[0] + s * (BR + 0.07), fz = BC[2] + 0.12;
    rod(bdG, K, "bassDrum", [bx, by, BC[2] + 0.03], [fx, 0.018, fz], 0.004, chrome("bassDrum"), 8);
    rod(bdG, K, "bassDrum", [fx, 0.03, fz], [fx + s * 0.012, 0.004, fz + 0.012], 0.0025, chrome("bassDrum"), 6); // spur spike
    rubberFoot(bdG, "bassDrum", fx, fz);
  });
  // rear legs resting on floor at the back
  [-1, 1].forEach((s) => rubberFoot(bdG, "bassDrum", BC[0] + s * BR * 0.55, BC[2] - BDEP / 2 + 0.01));
  const batterGlow = glow(bdG, new THREE.CircleGeometry(BR * 0.95, 40), 0xfbbf24, 0); batterGlow.position.set(BC[0], BC[1], BC[2] + BDEP / 2 + 0.003);
  const bassWaves = [];
  for (let i = 0; i < 3; i++) bassWaves.push(glow(bdG, new THREE.RingGeometry(0.03, 0.036, 36), 0xf59e0b, 0));

  // ── 2. bassPedal: chain-drive pedal with cam, spring, felt beater (side plate cutaway) ──
  const bpG = P("bassPedal");
  const PZ = BC[2] + BDEP / 2 + 0.012;
  boxAt(bpG, K, "bassPedal", 0.075, 0.006, 0.25, darkM("bassPedal"), 0, 0.003, PZ + 0.13);
  // hoop clamp at the front of the base plate
  boxAt(bpG, K, "bassPedal", 0.05, 0.02, 0.016, chrome("bassPedal"), 0, 0.012, PZ + 0.012);
  wingnut(bpG, "bassPedal", 0, 0.004, PZ + 0.024, "z");
  // posts: left solid, right cutaway (transparent) so cam/chain/spring show
  boxAt(bpG, K, "bassPedal", 0.008, 0.15, 0.016, chrome("bassPedal"), -0.034, 0.078, PZ + 0.04);
  const postCut = new THREE.MeshPhysicalMaterial({ color: 0xc9ced6, metalness: 0.8, roughness: 0.3, transparent: true, opacity: 0.28, depthWrite: false });
  boxAt(bpG, K, "bassPedal", 0.006, 0.15, 0.016, postCut, 0.034, 0.078, PZ + 0.04);
  boxAt(bpG, K, "bassPedal", 0.076, 0.012, 0.018, chrome("bassPedal"), 0, 0.156, PZ + 0.04);
  // rocker shaft + cam
  const camPiv = new THREE.Group(); camPiv.position.set(0, 0.145, PZ + 0.04); bpG.add(camPiv);
  const shaft = cylAt(bpG, K, "bassPedal", 0.004, 0.08, chrome("bassPedal"), 0, 0.145, PZ + 0.04, 10); shaft.rotation.z = Math.PI / 2;
  const camWheel = own(K, "bassPedal", new THREE.Mesh(cyl(0.023, 0.007, 32), chrome("bassPedal")), camPiv); camWheel.rotation.z = Math.PI / 2;
  for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; const tooth = boxAt(camPiv, K, "bassPedal", 0.007, 0.004, 0.004, darkM("bassPedal"), 0, Math.cos(a) * 0.0245, Math.sin(a) * 0.0245); tooth.rotation.x = -a; }
  // beater holder + shaft + felt beater
  boxAt(camPiv, K, "bassPedal", 0.012, 0.016, 0.012, darkM("bassPedal"), 0.012, -0.004, 0.0);
  const beaterShaft = rod(camPiv, K, "bassPedal", [0.012, 0.0, 0.0], [0.012, -0.035, -0.12], 0.0028, chrome("bassPedal"), 8);
  const beaterHead = own(K, "bassPedal", new THREE.Mesh(lathe([[0, -0.022], [0.012, -0.018], [0.019, -0.006], [0.02, 0.006], [0.014, 0.016], [0, 0.02]], 18), feltMat), camPiv);
  beaterHead.position.set(0.012, -0.04, -0.135);
  beaterHead.rotation.x = -0.3;
  cylAt(camPiv, K, "bassPedal", 0.005, 0.012, darkM("bassPedal"), 0.012, -0.03, -0.112, 10).rotation.x = Math.PI / 2 - 0.3;
  // chain
  const chainLinks = [];
  for (let i = 0; i < 9; i++) chainLinks.push(own(K, "bassPedal", new THREE.Mesh(new THREE.TorusGeometry(0.0038, 0.0012, 6, 10), chrome("bassPedal")), bpG));
  // footboard hinged at heel
  const fbPiv = new THREE.Group(); fbPiv.position.set(0, 0.008, PZ + 0.25); bpG.add(fbPiv);
  const fb = own(K, "bassPedal", new THREE.Mesh(rbox(0.058, 0.2, 0.006, 0.008), darkM("bassPedal")), fbPiv); fb.rotation.x = Math.PI / 2; fb.position.set(0, 0.004, -0.1);
  boxAt(bpG, K, "bassPedal", 0.064, 0.008, 0.03, chrome("bassPedal"), 0, 0.006, PZ + 0.255);  // heel plate
  // toe clamp connecting chain to footboard
  const toeClamp = boxAt(fbPiv, K, "bassPedal", 0.02, 0.008, 0.012, chrome("bassPedal"), 0, 0.01, -0.195);
  // spring assembly on the left post: rocker arm, spring, tension nut
  const springArm = boxAt(camPiv, K, "bassPedal", 0.018, 0.005, 0.005, chrome("bassPedal"), -0.04, -0.012, 0.0);
  const springP = own(K, "bassPedal", new THREE.Mesh(helix(0.0055, 0.07, 11, 0.0013), chrome("bassPedal")), bpG); springP.position.set(-0.047, 0.035, PZ + 0.04);
  rod(bpG, K, "bassPedal", [-0.047, 0.105, PZ + 0.04], [-0.047, 0.133, PZ + 0.04], 0.0015, chrome("bassPedal"), 6);
  cylAt(bpG, K, "bassPedal", 0.006, 0.008, darkM("bassPedal"), -0.047, 0.03, PZ + 0.04, 10);
  boxAt(bpG, K, "bassPedal", 0.012, 0.012, 0.012, chrome("bassPedal"), -0.047, 0.02, PZ + 0.04);

  // ── 3. snareDrum: snare on a tripod basket stand + stick ──
  const sdG = P("snareDrum");
  const SR = 0.105, SDEP = 0.055, SC = [-0.26, 0.215, 0.14];
  const sShell = shellCyl(sdG, "snareDrum", SR, SDEP, shellCut); sShell.position.set(...SC);
  [-1, 1].forEach((s) => {
    const hoop = own(K, "snareDrum", new THREE.Mesh(new THREE.TorusGeometry(SR + 0.004, 0.0045, 8, 56), chrome("snareDrum")), sdG); hoop.rotation.x = Math.PI / 2; hoop.position.set(SC[0], SC[1] + s * (SDEP / 2 + 0.001), SC[2]);
    // triple-flange hoop edge
    const fl = own(K, "snareDrum", new THREE.Mesh(new THREE.TorusGeometry(SR + 0.008, 0.0018, 6, 56), chrome("snareDrum")), sdG); fl.rotation.x = Math.PI / 2; fl.position.set(SC[0], SC[1] + s * (SDEP / 2 + 0.004), SC[2]);
  });
  const snTop = own(K, "snareDrum", new THREE.Mesh(cyl(SR + 0.002, 0.002, 56), headMat), sdG); snTop.position.set(SC[0], SC[1] + SDEP / 2, SC[2]);
  const snBot = own(K, "snareDrum", new THREE.Mesh(cyl(SR + 0.002, 0.002, 56), headMat), sdG); snBot.position.set(SC[0], SC[1] - SDEP / 2, SC[2]);
  lugs(sdG, "snareDrum", SC, SR, SDEP, 8, "y", 0.03);
  // stand: tube, basket with 3 arms and rubber sleeves
  rod(sdG, K, "snareDrum", [SC[0], 0.07, SC[2]], [SC[0], SC[1] - SDEP / 2 - 0.03, SC[2]], 0.008, chrome("snareDrum"), 12);
  rod(sdG, K, "snareDrum", [SC[0], 0.0 + 0.05, SC[2]], [SC[0], 0.1, SC[2]], 0.011, chrome("snareDrum"), 12);
  cylAt(sdG, K, "snareDrum", 0.014, 0.014, darkM("snareDrum"), SC[0], 0.1, SC[2], 14);
  wingnut(sdG, "snareDrum", SC[0] + 0.017, 0.1, SC[2], "x");
  tripod(sdG, "snareDrum", SC[0], SC[2], 0.055, 0.12, 0.3);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + 0.3;
    const ax = SC[0] + Math.cos(a) * SR * 0.92, az = SC[2] + Math.sin(a) * SR * 0.92;
    rod(sdG, K, "snareDrum", [SC[0], SC[1] - SDEP / 2 - 0.03, SC[2]], [ax, SC[1] - SDEP / 2 - 0.012, az], 0.0035, chrome("snareDrum"), 8);
    rod(sdG, K, "snareDrum", [ax, SC[1] - SDEP / 2 - 0.012, az], [ax + Math.cos(a) * 0.012, SC[1] - 0.004, az + Math.sin(a) * 0.012], 0.004, rubber, 8);
  }
  cylAt(sdG, K, "snareDrum", 0.012, 0.02, chrome("snareDrum"), SC[0], SC[1] - SDEP / 2 - 0.03, SC[2], 12);
  const snTopGlow = glow(sdG, new THREE.CircleGeometry(SR * 0.95, 40), 0xfbbf24, 0); snTopGlow.rotation.x = -Math.PI / 2; snTopGlow.position.set(SC[0], SC[1] + SDEP / 2 + 0.002, SC[2]);
  // drumstick striking (held, tip toward head)
  const stickPiv = new THREE.Group(); stickPiv.position.set(SC[0] + 0.04, SC[1] + 0.17, SC[2] + 0.15); sdG.add(stickPiv);
  const stick = own(K, "snareDrum", new THREE.Mesh(lathe([[0.0042, -0.085], [0.0042, 0.03], [0.003, 0.06], [0.0055, 0.072], [0.004, 0.082], [0, 0.086]], 12), woodStick), stickPiv);
  stick.rotation.x = Math.PI / 2 - 0.55; stick.position.set(0, -0.045, -0.07);

  // ── 4. snareWires: coiled wires under bottom head, throw-off strainer & butt plate ──
  const swG = P("snareWires");
  const wires = [];
  for (let i = 0; i < 14; i++) {
    const w = own(K, "snareWires", new THREE.Mesh(helix(0.0013, SR * 1.7, 60, 0.00045), chrome("snareWires")), swG);
    w.rotation.x = Math.PI / 2; w.position.set(SC[0] - 0.046 + i * 0.007, SC[1] - SDEP / 2 - 0.0025, SC[2] + SR * 0.85);
    wires.push(w);
  }
  // snare cords to the strainer and butt
  [-1, 1].forEach((s) => boxAt(swG, K, "snareWires", 0.1, 0.002, 0.012, feltDark, SC[0], SC[1] - SDEP / 2 - 0.002, SC[2] + s * SR * 0.86));
  // throw-off strainer on the side facing the viewer (-x)
  const throwPiv = new THREE.Group(); throwPiv.position.set(SC[0] - SR - 0.008, SC[1], SC[2] + 0.0); swG.add(throwPiv);
  boxAt(throwPiv, K, "snareWires", 0.008, 0.036, 0.02, chrome("snareWires"), 0, 0, 0);
  const throwLever = own(K, "snareWires", new THREE.Mesh(rbox(0.006, 0.034, 0.009, 0.002), K.mat("snareWires", "dark")), throwPiv); throwLever.position.set(-0.007, 0.014, 0.004); throwLever.rotation.x = -0.3;
  cylAt(throwPiv, K, "snareWires", 0.004, 0.012, chrome("snareWires"), -0.004, -0.022, 0, 10);
  rod(swG, K, "snareWires", [SC[0] - SR - 0.004, SC[1] - 0.026, SC[2]], [SC[0] - 0.05, SC[1] - SDEP / 2 - 0.002, SC[2] + SR * 0.86], 0.0012, chrome("snareWires"), 6);
  // butt plate on the opposite side with tension knob
  boxAt(swG, K, "snareWires", 0.008, 0.03, 0.02, chrome("snareWires"), SC[0] + SR + 0.006, SC[1], SC[2]);
  cylAt(swG, K, "snareWires", 0.005, 0.01, chrome("snareWires"), SC[0] + SR + 0.013, SC[1] - 0.012, SC[2], 10).rotation.z = Math.PI / 2;
  rod(swG, K, "snareWires", [SC[0] + SR + 0.004, SC[1] - 0.02, SC[2]], [SC[0] + 0.05, SC[1] - SDEP / 2 - 0.002, SC[2] - SR * 0.86], 0.0012, chrome("snareWires"), 6);
  const snareGlow = glow(swG, new THREE.CircleGeometry(SR * 0.9, 40), 0xfb7185, 0); snareGlow.rotation.x = -Math.PI / 2; snareGlow.position.set(SC[0], SC[1] - SDEP / 2 - 0.005, SC[2]);

  // ── 5. hiHat: stand, pull rod, clutch, paired cymbals ──
  const hhG = P("hiHat");
  const HC = [-0.36, 0.0, -0.08];
  rod(hhG, K, "hiHat", [HC[0], 0.06, HC[2]], [HC[0], 0.25, HC[2]], 0.0105, chrome("hiHat"), 14);
  rod(hhG, K, "hiHat", [HC[0], 0.24, HC[2]], [HC[0], 0.40, HC[2]], 0.008, chrome("hiHat"), 14);
  cylAt(hhG, K, "hiHat", 0.013, 0.016, darkM("hiHat"), HC[0], 0.245, HC[2], 14);
  wingnut(hhG, "hiHat", HC[0] + 0.016, 0.245, HC[2], "x");
  tripod(hhG, "hiHat", HC[0], HC[2], 0.07, 0.10, 0.8);
  const cymbalGeo = lathe([[0.006, 0.0], [0.018, 0.007], [0.03, 0.008], [0.06, 0.003], [0.078, -0.001], [0.08, -0.003]], 56);
  // bottom cymbal cup seat + tilter
  cylAt(hhG, K, "hiHat", 0.012, 0.01, chrome("hiHat"), HC[0], 0.395, HC[2], 12);
  const bottomCym = own(K, "hiHat", new THREE.Mesh(cymbalGeo, bronze), hhG); bottomCym.position.set(HC[0], 0.40, HC[2]); bottomCym.rotation.x = Math.PI; bottomCym.rotation.z = 0.06;
  const pullRod = own(K, "hiHat", new THREE.Mesh(cyl(0.0026, 0.40, 8), chrome("hiHat")), hhG); pullRod.position.set(HC[0], 0.21, HC[2]);
  const topCymG = new THREE.Group(); topCymG.position.set(HC[0], 0.428, HC[2]); hhG.add(topCymG);
  const topCym = own(K, "hiHat", new THREE.Mesh(cymbalGeo, bronze), topCymG);
  // clutch: tube + two felt washers + locking nuts
  cylAt(topCymG, K, "hiHat", 0.005, 0.03, chrome("hiHat"), 0, 0.012, 0, 10);
  cylAt(topCymG, K, "hiHat", 0.011, 0.004, feltMat, 0, 0.003, 0, 14);
  cylAt(topCymG, K, "hiHat", 0.011, 0.004, feltMat, 0, -0.004, 0, 14);
  cylAt(topCymG, K, "hiHat", 0.007, 0.006, darkM("hiHat"), 0, 0.024, 0, 10);
  const hhGlow = glow(hhG, new THREE.TorusGeometry(0.078, 0.003, 8, 40), 0xfde047, 0); hhGlow.rotation.x = Math.PI / 2; hhGlow.position.set(HC[0], 0.405, HC[2]);

  // ── 6. hiHatPedal: footboard linked to the pull rod ──
  const hpG = P("hiHatPedal");
  boxAt(hpG, K, "hiHatPedal", 0.05, 0.006, 0.19, darkM("hiHatPedal"), HC[0], 0.003, HC[2] + 0.1);
  // frame posts
  [-1, 1].forEach((s) => boxAt(hpG, K, "hiHatPedal", 0.005, 0.03, 0.012, chrome("hiHatPedal"), HC[0] + s * 0.022, 0.018, HC[2] + 0.19));
  const hfbPiv = new THREE.Group(); hfbPiv.position.set(HC[0], 0.008, HC[2] + 0.19); hpG.add(hfbPiv);
  const hfb = own(K, "hiHatPedal", new THREE.Mesh(rbox(0.042, 0.16, 0.006, 0.006), darkM("hiHatPedal")), hfbPiv); hfb.rotation.x = Math.PI / 2; hfb.position.set(0, 0.004, -0.08);
  boxAt(hpG, K, "hiHatPedal", 0.05, 0.008, 0.026, chrome("hiHatPedal"), HC[0], 0.006, HC[2] + 0.195);
  // linkage: toe of footboard connected by a short strap/rod to the bottom of the pull rod through the tube base
  const linkLever = new THREE.Group(); linkLever.position.set(HC[0], 0.014, HC[2]); hpG.add(linkLever);
  rod(linkLever, K, "hiHatPedal", [0, 0, 0.0], [0, 0.0, 0.11], 0.0028, chrome("hiHatPedal"), 8);
  const linkStrap = rod(hpG, K, "hiHatPedal", [HC[0], 0.02, HC[2] + 0.11], [HC[0], 0.03, HC[2] + 0.035], 0.0022, chrome("hiHatPedal"), 6);
  cylAt(hpG, K, "hiHatPedal", 0.006, 0.012, darkM("hiHatPedal"), HC[0], 0.012, HC[2], 10);

  // ── 7. tomToms: rack tom on bass-drum mount & floor tom on legs ──
  const ttG = P("tomToms");
  const RC = [0.09, 0.455, -0.1], FR = 0.085;
  const rack = shellCyl(ttG, "tomToms", FR, 0.075, shellCut); rack.position.set(...RC);
  const rackHead = own(K, "tomToms", new THREE.Mesh(cyl(FR + 0.002, 0.002, 48), headMat), ttG); rackHead.position.set(RC[0], RC[1] + 0.0375, RC[2]);
  const rackBot = own(K, "tomToms", new THREE.Mesh(cyl(FR + 0.002, 0.002, 48), headMat), ttG); rackBot.position.set(RC[0], RC[1] - 0.0375, RC[2]);
  [-1, 1].forEach((s) => { const hoop = own(K, "tomToms", new THREE.Mesh(new THREE.TorusGeometry(FR + 0.004, 0.0038, 8, 48), chrome("tomToms")), ttG); hoop.rotation.x = Math.PI / 2; hoop.position.set(RC[0], RC[1] + s * 0.0385, RC[2]); });
  lugs(ttG, "tomToms", RC, FR, 0.075, 6, "y", 0.04);
  // bass drum mount: plate on top of bass drum, vertical tube, ball arm into tom bracket
  const MP = [0.0, BC[1] + BR + 0.004, BC[2] + 0.0];
  boxAt(ttG, K, "tomToms", 0.05, 0.012, 0.04, chrome("tomToms"), MP[0], MP[1] + 0.004, MP[2]);
  rod(ttG, K, "tomToms", [MP[0], MP[1], MP[2]], [MP[0], 0.41, MP[2]], 0.009, chrome("tomToms"), 12);
  cylAt(ttG, K, "tomToms", 0.012, 0.014, darkM("tomToms"), MP[0], 0.405, MP[2], 12);
  wingnut(ttG, "tomToms", MP[0] + 0.015, 0.405, MP[2], "x");
  const ballJ = own(K, "tomToms", new THREE.Mesh(new THREE.SphereGeometry(0.011, 14, 10), chrome("tomToms")), ttG); ballJ.position.set(MP[0], 0.42, MP[2]);
  rod(ttG, K, "tomToms", [MP[0], 0.42, MP[2]], [RC[0] - 0.0, RC[1] - 0.02, RC[2] - FR - 0.004], 0.0055, chrome("tomToms"), 8);
  boxAt(ttG, K, "tomToms", 0.026, 0.04, 0.012, chrome("tomToms"), RC[0], RC[1] - 0.005, RC[2] - FR - 0.008);
  // floor tom
  const FC = [0.32, 0.20, 0.07], FLR = 0.115;
  const floor = shellCyl(ttG, "tomToms", FLR, 0.13, shellCut); floor.position.set(...FC);
  const floorHead = own(K, "tomToms", new THREE.Mesh(cyl(FLR + 0.002, 0.002, 48), headMat), ttG); floorHead.position.set(FC[0], FC[1] + 0.065, FC[2]);
  [-1, 1].forEach((s) => { const hoop = own(K, "tomToms", new THREE.Mesh(new THREE.TorusGeometry(FLR + 0.004, 0.0042, 8, 48), chrome("tomToms")), ttG); hoop.rotation.x = Math.PI / 2; hoop.position.set(FC[0], FC[1] + s * 0.066, FC[2]); });
  lugs(ttG, "tomToms, ".trim(), FC, FLR, 0.13, 8, "y", 0.07);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + 0.5;
    const bx = FC[0] + Math.cos(a) * (FLR + 0.008), bz = FC[2] + Math.sin(a) * (FLR + 0.008);
    boxAt(ttG, K, "tomToms", 0.016, 0.03, 0.012, chrome("tomToms"), bx, FC[1] - 0.01, bz).rotation.y = -a;
    wingnut(ttG, "tomToms", bx + Math.cos(a) * 0.012, FC[1] - 0.01, bz + Math.sin(a) * 0.012, "x");
    const fx = FC[0] + Math.cos(a) * (FLR + 0.035), fz = FC[2] + Math.sin(a) * (FLR + 0.035);
    rod(ttG, K, "tomToms", [bx, FC[1] - 0.01, bz], [fx, 0.016, fz], 0.004, chrome("tomToms"), 8);
    rubberFoot(ttG, "tomToms", fx, fz);
  }
  const rackGlow = glow(ttG, new THREE.CircleGeometry(FR * 0.95, 36), 0xfbbf24, 0); rackGlow.rotation.x = -Math.PI / 2; rackGlow.position.set(RC[0], RC[1] + 0.04, RC[2]);
  const floorGlow = glow(ttG, new THREE.CircleGeometry(FLR * 0.95, 36), 0xfbbf24, 0); floorGlow.rotation.x = -Math.PI / 2; floorGlow.position.set(FC[0], FC[1] + 0.067, FC[2]);

  // ── 8. cymbals: crash & ride on boom stands with wingnuts & felts ──
  const cyG = P("cymbals");
  const crashGeo = lathe([[0.005, 0.0], [0.02, 0.011], [0.035, 0.012], [0.08, 0.004], [0.105, -0.002], [0.108, -0.004]], 56);
  const rideGeo = lathe([[0.005, 0.0], [0.024, 0.013], [0.04, 0.014], [0.095, 0.005], [0.125, -0.002], [0.128, -0.004]], 56);
  const stands = [
    { c: [-0.2, 0.50, -0.2], geo: rideGeo, base: [-0.24, -0.24], tilt: 0.1 },
    { c: [0.31, 0.52, -0.17], geo: crashGeo, base: [0.40, -0.2], tilt: -0.14 },
  ];
  stands.forEach(({ c, geo, base, tilt }) => {
    const [bx, bz] = base;
    // lower tube + tripod
    rod(cyG, K, "cymbals", [bx, 0.06, bz], [bx, 0.30, bz], 0.0105, chrome("cymbals"), 14);
    tripod(cyG, "cymbals", bx, bz, 0.07, 0.10, 0.2);
    cylAt(cyG, K, "cymbals", 0.013, 0.016, darkM("cymbals"), bx, 0.30, bz, 14);
    wingnut(cyG, "cymbals", bx + 0.016, 0.30, bz, "x");
    rod(cyG, K, "cymbals", [bx, 0.29, bz], [bx, 0.40, bz], 0.008, chrome("cymbals"), 12);
    // boom tilter + boom arm to the cymbal
    const tiltJ = own(K, "cymbals", new THREE.Mesh(new THREE.SphereGeometry(0.011, 14, 10), darkM("cymbals")), cyG); tiltJ.position.set(bx, 0.405, bz);
    wingnut(cyG, "cymbals", bx, 0.405, bz - 0.016, "z");
    const top = [c[0], c[1] - 0.03, c[2]];
    rod(cyG, K, "cymbals", [bx, 0.405, bz], top, 0.006, chrome("cymbals"), 10);
    // cymbal tilter, felts, sleeve, wingnut
    rod(cyG, K, "cymbals", top, [c[0], c[1] + 0.02, c[2]], 0.0035, chrome("cymbals"), 8);
    cylAt(cyG, K, "cymbals", 0.012, 0.005, feltMat, c[0], c[1] - 0.012, c[2], 14);
    cylAt(cyG, K, "cymbals", 0.010, 0.004, feltMat, c[0], c[1] + 0.006, c[2], 14);
    cylAt(cyG, K, "cymbals", 0.005, 0.012, K.mat("cymbals", "dark"), c[0], c[1] - 0.002, c[2], 10);
    wingnut(cyG, "cymbals", c[0], c[1] + 0.014, c[2], "y");
    const cy = own(K, "cymbals", new THREE.Mesh(geo, bronze), cyG); cy.position.set(...c); cy.rotation.z = tilt;
  });
  const RD = stands[0].c, CR = stands[1].c;
  const crashGlow = glow(cyG, new THREE.TorusGeometry(0.104, 0.003, 8, 40), 0xfde047, 0); crashGlow.rotation.x = Math.PI / 2; crashGlow.position.set(CR[0], CR[1] + 0.004, CR[2]);
  const rideGlow = glow(cyG, new THREE.TorusGeometry(0.124, 0.003, 8, 40), 0xfde047, 0); rideGlow.rotation.x = Math.PI / 2; rideGlow.position.set(RD[0], RD[1] + 0.004, RD[2]);

  const lb = [
    mkLabel21(K.root, "FOOTBOARD → CAM & CHAIN", "#f59e0b", 0.14, -0.16, 0.25, 0.24),
    mkLabel21(K.root, "BEATER STRIKES BATTER HEAD", "#fb923c", 0.02, 0.02, 0.2, 0.26),
    mkLabel21(K.root, "THROW-OFF ENGAGES SNARES", "#fb7185", -0.26, -0.1, 0.22, 0.26),
    mkLabel21(K.root, "STICK · SNARES BUZZ", "#ef4444", -0.25, 0.0, 0.24, 0.22),
    mkLabel21(K.root, "HI-HAT PEDAL LINKAGE", "#fde047", -0.33, 0.08, 0.1, 0.22),
    mkLabel21(K.root, "TOMS & CYMBALS GROOVE", "#22c55e", 0.05, 0.34, 0.1, 0.24),
  ];

  const hud = makeDrumKitHud();
  const CAMS = [
    [[0.0, -0.06, 0.1], 0.50, [0.3, 0.35, 0.89]],
    [[0.0, -0.02, 0.04], 0.50, [0.25, 0.3, 0.92]],
    [[-0.1, -0.02, 0.06], 0.46, [-0.3, 0.22, 0.93]],
    [[-0.08, 0.0, 0.06], 0.46, [0.1, 0.4, 0.9]],
    [[-0.1, 0.0, -0.02], 0.50, [-0.3, 0.25, 0.92]],
    [[0.0, 0.0, 0.0], 0.54, [0.15, 0.32, 0.93]],
  ];

  return {
    K, closeup: "bassPedal", closeDir: [0.8, 0.6, 2.4], steps: DRUM_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      bassDrum: [0, 0, -0.06], bassPedal: [0, -0.02, 0.1], snareDrum: [-0.08, 0, 0.04], snareWires: [-0.04, -0.05, 0.02],
      hiHat: [-0.08, 0.05, -0.02], hiHatPedal: [-0.08, -0.03, 0.04], tomToms: [0.06, 0.06, 0], cymbals: [0.06, 0.09, -0.05],
    },
    animate(t) {
      const p = t % DRUM_T, S = drumKitState(p), ph = S.ph;
      const kick = S.kick * Math.max(0, Math.sin(t * 3.2)) ** 3;
      fbPiv.rotation.x = -0.22 * kick;
      camPiv.rotation.x = -0.75 * kick;
      chainLinks.forEach((l, i) => {
        const f = (i + 0.5) / 9;
        // from cam front edge down to footboard toe
        const camA = -0.75 * kick;
        const topY = 0.145 + Math.sin(camA) * 0.0 - 0.0, topZ = PZ + 0.04 + 0.025;
        const toeY = 0.02 + 0.19 * Math.sin(0.22 * kick) * 0.0 + 0.03 * (1 - kick) * 0 + 0.012;
        const toeZ = PZ + 0.25 - 0.195 * Math.cos(0.22 * kick);
        const toeYY = 0.012 + 0.195 * Math.sin(0.22 * kick);
        l.position.set(0, (0.145 - 0.024) * (1 - f) + toeYY * f, topZ * (1 - f) + toeZ * f);
        l.rotation.y = i % 2 ? Math.PI / 2 : 0;
        l.rotation.x = 0.6;
      });
      springP.scale.y = 1 + 0.25 * kick;
      batter.position.z = BC[2] + BDEP / 2 - 0.004 * kick;
      batterGlow.material.opacity = kick * 0.6;
      bassWaves.forEach((w, i) => { const k = (t * 1.0 + i * 0.33) % 1; w.position.set(BC[0], BC[1], BC[2] - BDEP / 2 - 0.005 - k * 0.08); w.material.opacity = S.bass * (1 - k) * 0.8; w.scale.setScalar(1 + k * 3); });
      throwPiv.rotation.x = S.snares > 0.5 ? 0 : 0.9;
      wires.forEach((w, i) => {
        const off = (1 - S.snares) * 0.012;
        w.position.y = SC[1] - SDEP / 2 - 0.0025 - off + Math.sin(t * 70 + i) * 0.0012 * S.buzz;
      });
      snareGlow.material.opacity = S.buzz * (0.35 + 0.25 * Math.sin(t * 30)) + S.snares * 0.1;
      const hit = S.stick * Math.max(0, Math.sin(t * 4.0)) ** 4;
      stickPiv.rotation.x = 0.35 * (1 - hit);
      snTop.position.y = SC[1] + SDEP / 2 - 0.002 * hit;
      snTopGlow.material.opacity = hit * 0.6;
      const closed = S.hh;
      topCymG.position.y = 0.428 - 0.022 * closed;
      hfbPiv.rotation.x = -0.2 * closed;
      pullRod.position.y = 0.21 - 0.012 * closed;
      linkLever.rotation.x = 0.15 * closed;
      hhGlow.material.opacity = S.hhSound * (0.45 + 0.3 * Math.abs(Math.sin(t * 18)));
      const tomHit = S.toms * Math.max(0, Math.sin(t * 3.6)) ** 4;
      rackGlow.material.opacity = tomHit * 0.6; floorGlow.material.opacity = S.toms * Math.max(0, Math.sin(t * 3.6 + 2)) ** 4 * 0.6;
      crashGlow.material.opacity = S.toms * (0.3 + 0.25 * Math.sin(t * 12));
      rideGlow.material.opacity = S.toms * (0.25 + 0.2 * Math.sin(t * 9));
      setEm(bronze, [0.9, 0.75, 0.2], Math.max(S.hhSound, S.toms) * 0.25);
      fadeLb21(lb, ph); fitLabels21(lb, ph);
      hud.draw(p);
    },
  };
}
