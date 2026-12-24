import * as THREE from "three";
import { Kit, cyl, box, rbox, tube, lathe, helix, gear, extrude, sm, TAU } from "./mechanisms.js";
import {
  ORGAN_T, ORGAN_STEPS, pipeOrganState, ACC_T, ACC_STEPS, accordionState, DRUM_T, DRUM_STEPS, drumKitState,
  makePipeOrganHud, makeAccordionHud, makeDrumKitHud,
} from "./medviz.js";

function mkLabel21(parent, text, color, x, y, z, w = 0.22) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 96; const g = c.getContext("2d");
  g.fillStyle = "rgba(10,16,28,0.84)"; g.strokeStyle = color; g.lineWidth = 6;
  g.beginPath(); g.roundRect(4, 4, 248, 88, 22); g.fill(); g.stroke();
  g.fillStyle = color; let fs = 38; g.font = "bold 38px system-ui, sans-serif";
  while (g.measureText(text).width > 226 && fs > 18) { fs -= 2; g.font = "bold " + fs + "px system-ui, sans-serif"; }
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 128, 50);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, depthTest: false }));
  s.scale.set(w, w * 0.375, 1); s.position.set(x, y, z); s.renderOrder = 31; s.raycast = () => {};
  parent.add(s); return s;
}
const fadeLb21 = (arr, ph) => arr.forEach((l, i) => {
  if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18;
  else l.material.opacity = 0;
});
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
// travelling air puffs (small glowing spheres) along a polyline
function puffs(parent, pts, n, color, size = 0.006) {
  const curve = new THREE.CatmullRomCurve3(pts.map(V3));
  const arr = [];
  for (let i = 0; i < n; i++) { const s = glow(parent, new THREE.SphereGeometry(size, 8, 8), color, 0); arr.push(s); }
  return { curve, arr, update(t, speed, amt) { arr.forEach((s, i) => { const u = ((t * speed + i / n) % 1 + 1) % 1; s.position.copy(curve.getPoint(u)); s.material.opacity = amt * 0.9 * Math.sin(u * Math.PI) ** 0.5; }); } };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #86 管風琴 Pipe Organ (bellows, windchest, stop sliders & tracker pipes)
// ═══════════════════════════════════════════════════════════════════════════════
export function buildPipeOrgan() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0, -0.17, 0); K.root.add(rootG);

  const oak = new THREE.MeshPhysicalMaterial({ color: 0x8a5526, roughness: 0.45, clearcoat: 0.4 });
  const oakDark = new THREE.MeshPhysicalMaterial({ color: 0x5a3416, roughness: 0.5, clearcoat: 0.3 });
  const oakCut = new THREE.MeshPhysicalMaterial({ color: 0x9a6330, roughness: 0.45, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide, clearcoat: 0.4 });
  const leather = new THREE.MeshPhysicalMaterial({ color: 0xc9a36a, roughness: 0.8, side: THREE.DoubleSide });
  const pipeMetal = new THREE.MeshPhysicalMaterial({ color: 0xc8ccd3, metalness: 0.85, roughness: 0.32 });
  const pipeReed = new THREE.MeshPhysicalMaterial({ color: 0xd6a94e, metalness: 0.9, roughness: 0.3 });
  const ivory = new THREE.MeshPhysicalMaterial({ color: 0xf4efe2, roughness: 0.35, clearcoat: 0.4 });
  const ebony = new THREE.MeshPhysicalMaterial({ color: 0x141414, roughness: 0.3, clearcoat: 0.6 });
  const windBlue = 0x38bdf8;

  const CW = 0.56, CD = 0.24, CH = 0.085, CY0 = 0.19; // windchest box
  const TOPY = CY0 + CH;

  // ── 1. bellows: weighted reservoir bellows at the bottom ──
  const blG = K.group("bellows"); rootG.add(blG);
  const BX = -0.02, BZ = -0.03, BW = 0.34, BD = 0.22;
  own(K, "bellows", new THREE.Mesh(box(BW + 0.03, 0.012, BD + 0.03), oakDark), blG).position.set(BX, 0.006, BZ);
  const belTop = new THREE.Group(); belTop.position.set(BX, 0.05, BZ); blG.add(belTop);
  own(K, "bellows", new THREE.Mesh(box(BW, 0.014, BD), oak), belTop);
  // weights on top board
  [-0.09, 0.09].forEach((x) => own(K, "bellows", new THREE.Mesh(box(0.07, 0.018, 0.09), K.mat("bellows", "dark")), belTop).position.set(x, 0.016, 0));
  // pleated leather sides (4 walls of folded strips)
  const belPleats = [];
  const NP = 4;
  for (let k = 0; k < NP; k++) {
    [[0, 1], [0, -1], [1, 1], [1, -1]].forEach(([axis, s]) => {
      const horiz = k % 2 === 0;
      const m = own(K, "bellows", new THREE.Mesh(axis === 0 ? box(BW, 0.0018, 0.012) : box(0.012, 0.0018, BD), leather), blG);
      belPleats.push({ m, k, axis, s, horiz });
    });
  }
  // feeder bellows wedge at the back with pump handle
  const feedPiv = new THREE.Group(); feedPiv.position.set(BX, 0.0, BZ - BD / 2 - 0.02); blG.add(feedPiv);
  const feeder = own(K, "bellows", new THREE.Mesh(box(0.2, 0.01, 0.1), oak), feedPiv); feeder.position.set(0, 0.012, -0.05);
  const feedLeath = own(K, "bellows", new THREE.Mesh(box(0.19, 0.03, 0.09), leather), feedPiv); feedLeath.position.set(0, 0.006, -0.05);
  rod(feedPiv, K, "bellows", [0.1, 0.012, -0.05], [0.2, 0.05, -0.12], 0.005, oakDark);
  const pumpGlow = glow(blG, new THREE.TorusGeometry(0.03, 0.003, 8, 32), 0xf59e0b, 0); pumpGlow.rotation.x = Math.PI / 2; pumpGlow.position.set(BX + 0.2, 0.052, BZ - BD / 2 - 0.14);

  // ── 2. windTrunk: airtight trunk from bellows up into the windchest ──
  const wtG = K.group("windTrunk"); rootG.add(wtG);
  const TX = BX + 0.2;
  own(K, "windTrunk", new THREE.Mesh(box(0.05, CY0 - 0.03, 0.05), oakCut), wtG).position.set(TX, (CY0 + 0.03) / 2 + 0.0, BZ);
  rod(wtG, K, "windTrunk", [BX + BW / 2 - 0.02, 0.04, BZ], [TX, 0.04, BZ], 0.022, oak, 4);
  const trunkAir = puffs(wtG, [[BX + 0.05, 0.04, BZ], [TX, 0.04, BZ], [TX, CY0 + 0.01, BZ], [TX, CY0 + 0.02, BZ + 0.06]], 9, windBlue, 0.006);

  // ── 3. windchest: airtight chest with note channels (grooves) ──
  const wcG = K.group("windchest"); rootG.add(wcG);
  own(K, "windchest", new THREE.Mesh(box(CW, 0.012, CD), oak), wcG).position.set(0, CY0 + 0.006, 0);
  own(K, "windchest", new THREE.Mesh(box(CW, CH, 0.012), oak), wcG).position.set(0, CY0 + CH / 2, -CD / 2 + 0.006);
  [-1, 1].forEach((s) => own(K, "windchest", new THREE.Mesh(box(0.012, CH, CD), oak), wcG).position.set(s * (CW / 2 - 0.006), CY0 + CH / 2, 0));
  const chestFront = own(K, "windchest", new THREE.Mesh(box(CW, CH, 0.008), oakCut), wcG); chestFront.position.set(0, CY0 + CH / 2, CD / 2 - 0.004);
  // top board (table) with holes
  own(K, "windchest", new THREE.Mesh(box(CW, 0.01, CD), oak), wcG).position.set(0, TOPY - 0.005, 0);
  const NK = 13;
  const keyX = (i) => -0.24 + i * (0.48 / (NK - 1));
  // channel dividers (bars separating note channels) inside
  for (let i = 0; i < NK - 1; i++) own(K, "windchest", new THREE.Mesh(box(0.004, CH - 0.03, CD - 0.03), oakDark), wcG).position.set((keyX(i) + keyX(i + 1)) / 2, CY0 + 0.012 + (CH - 0.03) / 2, 0);
  const chestGlow = glow(wcG, new THREE.BoxGeometry(CW - 0.03, CH - 0.03, CD - 0.03), windBlue, 0); chestGlow.position.set(0, CY0 + CH / 2, 0);

  // ── 6. palletValves: spring-loaded pallets under each note channel ──
  const pvG = K.group("palletValves"); rootG.add(pvG);
  const pallets = [];
  for (let i = 0; i < NK; i++) {
    const piv = new THREE.Group(); piv.position.set(keyX(i), CY0 + 0.03, -CD / 2 + 0.03); pvG.add(piv);
    own(K, "palletValves", new THREE.Mesh(box(0.026, 0.007, 0.12), leather), piv).position.set(0, -0.004, 0.06);
    const spr = own(K, "palletValves", new THREE.Mesh(helix(0.005, 0.018, 4, 0.0012), K.mat("palletValves", "steel")), pvG); spr.position.set(keyX(i), CY0 + 0.012, 0.07);
    pallets.push(piv);
  }

  // ── 4. stopSliders: sliders with holes between table and pipes, stop knobs ──
  const ssG = K.group("stopSliders"); rootG.add(ssG);
  const RANKS = [
    { z: 0.075, col: pipeMetal, id: "fluePipes" },
    { z: 0.0, col: pipeMetal, id: "fluePipes" },
    { z: -0.075, col: pipeReed, id: "reedPipes" },
  ];
  const sliders = [];
  RANKS.forEach((rk, r) => {
    const sg = new THREE.Group(); sg.position.set(0, TOPY + 0.004 + r * 0.0, rk.z); ssG.add(sg);
    own(K, "stopSliders", new THREE.Mesh(box(CW - 0.02, 0.006, 0.05), oakDark), sg);
    for (let i = 0; i < NK; i++) { const h = own(K, "stopSliders", new THREE.Mesh(cyl(0.006, 0.007, 12), K.mat("stopSliders", "black")), sg); h.position.set(keyX(i), 0, 0); }
    // stop rod running forward to a knob on the console
    rod(ssG, K, "stopSliders", [CW / 2 - 0.01, TOPY + 0.004, rk.z], [CW / 2 + 0.05, TOPY + 0.004 - r * 0.0, rk.z], 0.004, oak);
    const knob = own(K, "stopSliders", new THREE.Mesh(cyl(0.012, 0.018, 16), r === 2 ? pipeReed : ivory), ssG); knob.rotation.z = Math.PI / 2; knob.position.set(CW / 2 + 0.058, TOPY + 0.004, rk.z);
    sliders.push({ sg, knob, on: r === 0 ? 1 : 0 });
  });

  // ── 7. fluePipes: front ranks of flue (labial) pipes ──
  const fpG = K.group("fluePipes"); rootG.add(fpG);
  const flueList = [];
  RANKS.slice(0, 2).forEach((rk, r) => {
    for (let i = 0; i < NK; i++) {
      const f = i / (NK - 1);
      const h = (r === 0 ? 0.24 : 0.19) * Math.pow(0.42, f) + 0.035;
      const rad = 0.013 * Math.pow(0.55, f) + 0.004;
      const x = keyX(i), base = TOPY + 0.008;
      const foot = own(K, "fluePipes", new THREE.Mesh(cyl(rad * 0.35, 0.03, 14, rad), pipeMetal), fpG); foot.position.set(x, base + 0.015, rk.z);
      const body = own(K, "fluePipes", new THREE.Mesh(cyl(rad, h, 18), pipeMetal), fpG); body.position.set(x, base + 0.03 + h / 2, rk.z);
      // mouth: flattened lip patch
      const lip = own(K, "fluePipes", new THREE.Mesh(box(rad * 1.3, rad * 0.9, 0.002), K.mat("fluePipes", "dark")), fpG); lip.position.set(x, base + 0.034, rk.z + rad);
      flueList.push({ body, x, z: rk.z, top: base + 0.03 + h, r, i, rad });
    }
  });
  const mouthGlow = glow(fpG, new THREE.SphereGeometry(0.009, 10, 10), 0xfbbf24, 0);
  const pipeWaves = [];
  for (let i = 0; i < 3; i++) { const w = glow(fpG, new THREE.RingGeometry(0.012, 0.016, 28), 0xfbbf24, 0); w.rotation.x = -Math.PI / 2; pipeWaves.push(w); }

  // ── 8. reedPipes: back rank of reed pipes with flared resonators ──
  const rpG = K.group("reedPipes"); rootG.add(rpG);
  const reedList = [];
  for (let i = 0; i < NK; i++) {
    const f = i / (NK - 1);
    const h = 0.2 * Math.pow(0.45, f) + 0.03;
    const x = keyX(i), base = TOPY + 0.008, z = RANKS[2].z;
    const boot = own(K, "reedPipes", new THREE.Mesh(cyl(0.011, 0.035, 14, 0.008), pipeReed), rpG); boot.position.set(x, base + 0.0175, z);
    const res = own(K, "reedPipes", new THREE.Mesh(cyl(0.008, h, 16, 0.008 + h * 0.09), pipeReed), rpG); res.position.set(x, base + 0.035 + h / 2, z);
    reedList.push({ x, z, top: base + 0.035 + h, i });
  }
  // side case panels (organ case) translucent
  [-1, 1].forEach((s) => own(K, "windchest", new THREE.Mesh(box(0.012, 0.36, CD + 0.04), oakCut), wcG).position.set(s * (CW / 2 + 0.012), TOPY + 0.18, 0));

  // ── 5. trackerAction: keys, trackers, squares & stickers ──
  const taG = K.group("trackerAction"); rootG.add(taG);
  const KY = 0.105, KZ = 0.25;
  own(K, "trackerAction", new THREE.Mesh(box(CW, 0.012, 0.12), oak), taG).position.set(0, KY - 0.012, KZ - 0.01);
  own(K, "trackerAction", new THREE.Mesh(box(CW, 0.05, 0.012), oakDark), taG).position.set(0, KY + 0.02, KZ - 0.07);
  const keys = [];
  for (let i = 0; i < NK; i++) {
    const piv = new THREE.Group(); piv.position.set(keyX(i), KY, KZ - 0.06); taG.add(piv);
    own(K, "trackerAction", new THREE.Mesh(box(0.033, 0.012, 0.11), ivory), piv).position.set(0, 0.006, 0.055);
    keys.push(piv);
    // tracker: thin wooden strip from key tail down/back to a square, then up to pallet
  }
  // black keys
  [0, 1, 3, 4, 5, 7, 8, 10, 11].forEach((i) => { if (i + 1 < NK) own(K, "trackerAction", new THREE.Mesh(box(0.02, 0.014, 0.065), ebony), taG).position.set((keyX(i) + keyX(i + 1)) / 2, KY + 0.019, KZ - 0.035); });
  // roller board: trackers from key backs down to squares, then vertical pull-downs? Simplified: tracker from back of key to square at chest front underside, sticker up to pallet
  const ACTIVE = 4;
  const trackers = [], squares = [];
  for (let i = 0; i < NK; i++) {
    const x = keyX(i);
    const sq = new THREE.Group(); sq.position.set(x, CY0 - 0.035, CD / 2 + 0.03); taG.add(sq);
    own(K, "trackerAction", new THREE.Mesh(box(0.006, 0.03, 0.03), oakDark), sq);
    squares.push(sq);
    const tr = rod(taG, K, "trackerAction", [x, KY - 0.004, KZ - 0.065], [x, CY0 - 0.05, CD / 2 + 0.04], 0.0022, oak);
    trackers.push(tr);
    rod(taG, K, "trackerAction", [x, CY0 - 0.035, CD / 2 + 0.02], [x, CY0 + 0.024, -CD / 2 + 0.05], 0.0018, K.mat("trackerAction", "steel"));
  }
  own(K, "trackerAction", new THREE.Mesh(box(CW, 0.012, 0.012), oakDark), taG).position.set(0, CY0 - 0.035, CD / 2 + 0.03);
  const fingerKey = glow(taG, new THREE.SphereGeometry(0.012, 12, 12), 0xef4444, 0);

  const lb = [
    mkLabel21(K.root, "BELLOWS · PUMP WIND", "#f59e0b", 0.02, 0.0, 0.12, 0.22),
    mkLabel21(K.root, "WIND TRUNK → WINDCHEST", "#38bdf8", 0.2, 0.12, 0.12, 0.24),
    mkLabel21(K.root, "STOP SLIDERS CHOOSE RANKS", "#a855f7", 0.12, 0.27, 0.14, 0.26),
    mkLabel21(K.root, "KEY → TRACKER → PALLET", "#ef4444", 0.0, 0.1, 0.3, 0.24),
    mkLabel21(K.root, "AIR SPLITS ON FLUE LIP", "#fbbf24", 0.0, 0.3, 0.14, 0.24),
    mkLabel21(K.root, "REED & FLUE RANKS SING", "#22c55e", 0.0, 0.31, 0.0, 0.24),
  ];

  const hud = makePipeOrganHud();
  const CAMS = [
    [[-0.02, 0.12, -0.03], 0.4, [0.35, 0.45, 0.82]],
    [[0.08, 0.13, 0.0], 0.4, [0.55, 0.3, 0.78]],
    [[0.06, 0.15, 0.0], 0.4, [0.6, 0.45, 0.66]],
    [[0.0, 0.12, 0.1], 0.4, [0.2, 0.35, 0.91]],
    [[-0.04, 0.17, 0.06], 0.36, [0.2, 0.25, 0.95]],
    [[0.0, 0.17, 0.0], 0.44, [0.3, 0.3, 0.9]],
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
      // bellows: top board height
      const bh = 0.035 + 0.03 * S.fill;
      belTop.position.y = bh;
      belPleats.forEach(({ m, k, axis, s }) => {
        const y0 = 0.012, span = bh - 0.007 - y0;
        m.position.y = y0 + span * ((k + 0.5) / NP);
        if (axis === 0) { m.position.x = BX; m.position.z = BZ + s * (BD / 2 + (k % 2 ? 0.004 : -0.002)); m.rotation.x = (k % 2 ? 1 : -1) * 0.9; }
        else { m.position.z = BZ; m.position.x = BX + s * (BW / 2 + (k % 2 ? 0.004 : -0.002)); m.rotation.z = (k % 2 ? -1 : 1) * 0.9; }
      });
      const pump = ph === 0 ? Math.abs(Math.sin(t * 2.2)) : 0.0;
      feedPiv.rotation.x = -0.35 * pump;
      pumpGlow.material.opacity = ph === 0 ? 0.4 + 0.3 * Math.sin(t * 6) : 0;
      trunkAir.update(t, 0.35, S.wind);
      chestGlow.material.opacity = S.wind * (0.12 + 0.05 * Math.sin(t * 5));
      sliders.forEach((sl, r) => {
        const on = r === 0 ? 1 : r === 1 ? S.stop2 : S.stop3;
        sl.sg.position.x = (1 - on) * 0.02;
        sl.knob.position.x = CW / 2 + 0.058 + (1 - on) * 0.02;
      });
      const press = S.key;
      keys.forEach((kp, i) => { kp.rotation.x = i === ACTIVE ? 0.07 * press : 0; });
      fingerKey.position.set(keyX(ACTIVE), KY + 0.035 - 0.006 * press, KZ + 0.02); fingerKey.material.opacity = ph === 3 || ph === 4 ? 0.7 : 0;
      pallets.forEach((pv, i) => { pv.rotation.x = i === ACTIVE ? 0.28 * press : 0; });
      squares.forEach((sq, i) => { sq.rotation.x = i === ACTIVE ? -0.25 * press : 0; });
      const fa = flueList[ACTIVE];
      mouthGlow.position.set(fa.x, TOPY + 0.042, fa.z + fa.rad + 0.004);
      mouthGlow.material.opacity = S.speak * (0.5 + 0.4 * Math.abs(Math.sin(t * 25)));
      pipeWaves.forEach((w, i) => {
        const src = i === 2 && S.stop3 > 0.5 ? reedList[ACTIVE] : fa;
        const k = (t * 0.9 + i * 0.33) % 1;
        w.position.set(src.x, src.top + 0.005 + k * 0.05, src.z);
        w.material.opacity = S.speak * (i === 2 ? Math.max(S.stop3, 0.3) : 1) * (1 - k) * 0.8; w.scale.setScalar(1 + k * 2.2);
      });
      setEm(pipeMetal, [0.95, 0.75, 0.25], S.speak * 0.25);
      setEm(pipeReed, [0.95, 0.6, 0.2], S.speak * S.stop3 * 0.35);
      fadeLb21(lb, ph);
      hud.draw(p);
    },
  };
}


// ═══════════════════════════════════════════════════════════════════════════════
// #87 手風琴 Accordion (pleated bellows, free reeds & bass/treble buttons)
// ═══════════════════════════════════════════════════════════════════════════════
export function buildAccordion() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0, -0.02, 0); rootG.rotation.y = -0.2; K.root.add(rootG);

  const pearl = new THREE.MeshPhysicalMaterial({ color: 0xb3122b, roughness: 0.25, clearcoat: 0.9 });
  const pearlCut = new THREE.MeshPhysicalMaterial({ color: 0xb3122b, roughness: 0.3, clearcoat: 0.8, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide });
  const blackBox = new THREE.MeshPhysicalMaterial({ color: 0x1b1b1f, roughness: 0.3, clearcoat: 0.7 });
  const bellowsCloth = new THREE.MeshPhysicalMaterial({ color: 0x2a2a30, roughness: 0.85, side: THREE.DoubleSide });
  const bellowsEdge = new THREE.MeshPhysicalMaterial({ color: 0xe8e2d0, roughness: 0.6 });
  const reedPlate = new THREE.MeshPhysicalMaterial({ color: 0xc9ced6, metalness: 0.9, roughness: 0.3 });
  const reedTongue = new THREE.MeshPhysicalMaterial({ color: 0xe6c15a, metalness: 0.95, roughness: 0.25 });
  const ivory = new THREE.MeshPhysicalMaterial({ color: 0xf4efe2, roughness: 0.35, clearcoat: 0.4 });
  const ebony = new THREE.MeshPhysicalMaterial({ color: 0x141414, roughness: 0.3, clearcoat: 0.6 });
  const btnMat = new THREE.MeshPhysicalMaterial({ color: 0xf1ead8, roughness: 0.35, clearcoat: 0.5 });
  const leatherStrap = new THREE.MeshPhysicalMaterial({ color: 0x3a2416, roughness: 0.7 });

  const BH = 0.36, BD = 0.18; // bellows / box height & depth
  const TREB_W = 0.11, BASS_W = 0.1;

  // ── 7. bellowsFrame: the two wooden boxes (frames) holding everything ──
  const bfG = K.group("bellowsFrame"); rootG.add(bfG);
  const trebBox = new THREE.Group(); bfG.add(trebBox);   // right side (+x), moves with bellows
  const bassBox = new THREE.Group(); bfG.add(bassBox);   // left side fixed
  // treble box: hollow, translucent front
  const mkBox = (G, w, solidMat, cutMat) => {
    own(K, "bellowsFrame", new THREE.Mesh(box(w, BH, 0.008), solidMat), G).position.set(0, 0, -BD / 2 + 0.004);
    [-1, 1].forEach((s) => own(K, "bellowsFrame", new THREE.Mesh(box(w, 0.008, BD), solidMat), G).position.set(0, s * (BH / 2 - 0.004), 0));
    own(K, "bellowsFrame", new THREE.Mesh(box(0.008, BH, BD), solidMat), G).position.set(w / 2 - 0.004, 0, 0);
    own(K, "bellowsFrame", new THREE.Mesh(box(0.008, BH, BD), solidMat), G).position.set(-w / 2 + 0.004, 0, 0);
  };
  mkBox(trebBox, TREB_W, pearl, pearlCut);
  mkBox(bassBox, BASS_W, blackBox, blackBox);
  // front faces: treble grille (right outer face), bass grille
  const trebFront = own(K, "bellowsFrame", new THREE.Mesh(box(TREB_W, BH, 0.006), pearlCut), trebBox); trebFront.position.set(0, 0, BD / 2 - 0.003);
  const bassFront = own(K, "bellowsFrame", new THREE.Mesh(box(BASS_W, BH, 0.006), new THREE.MeshPhysicalMaterial({ color: 0x1b1b1f, roughness: 0.3, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide })), bassBox); bassFront.position.set(0, 0, BD / 2 - 0.003);
  for (let i = 0; i < 7; i++) { const s = own(K, "bellowsFrame", new THREE.Mesh(box(TREB_W - 0.03, 0.006, 0.003), ivory), trebBox); s.position.set(0, -0.12 + i * 0.04, BD / 2 + 0.001); }
  for (let i = 0; i < 6; i++) { const s = own(K, "bellowsFrame", new THREE.Mesh(box(BASS_W - 0.03, 0.005, 0.003), K.mat("bellowsFrame", "steel")), bassBox); s.position.set(0, -0.1 + i * 0.04, BD / 2 + 0.001); }

  // ── 1. bellows: pleated bellows between the boxes ──
  const blG = K.group("bellows"); rootG.add(blG);
  const NPL = 14;
  const pleats = [];
  for (let k = 0; k < NPL; k++) {
    const pg = new THREE.Group(); blG.add(pg);
    // four walls of one pleat half
    own(K, "bellows", new THREE.Mesh(box(0.004, BH - 0.012, 0.0 + BD - 0.012), k % 2 ? bellowsCloth : bellowsEdge), pg);
    pleats.push(pg);
  }
  // bellows corners metal guards
  const cornerGuards = [];
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sy, sz]) => { for (let k = 0; k < NPL; k += 1) { const c = own(K, "bellows", new THREE.Mesh(box(0.006, 0.012, 0.012), K.mat("bellows", "steel")), blG); cornerGuards.push({ c, k, sy, sz }); } });
  const airIn = puffs(blG, [[0.0, 0.1, BD / 2 + 0.08], [0.0, 0.05, 0.02], [0.0, 0.0, 0.0]], 6, 0x38bdf8, 0.006);

  // ── 2. trebleKeys: piano keyboard on the right box ──
  const tkG = K.group("trebleKeys"); trebBox.add(tkG);
  const NT = 12;
  const tKeys = [];
  const tKeyY = (i) => 0.15 - i * (0.30 / (NT - 1));
  for (let i = 0; i < NT; i++) {
    const piv = new THREE.Group(); piv.position.set(TREB_W / 2 - 0.004, tKeyY(i), -0.03); tkG.add(piv);
    own(K, "trebleKeys", new THREE.Mesh(box(0.05, 0.024, 0.012), ivory), piv).position.set(0.025, 0, 0.03);
    tKeys.push(piv);
  }
  [0, 1, 3, 4, 5, 7, 8, 10].forEach((i) => { if (i + 1 < NT) own(K, "trebleKeys", new THREE.Mesh(box(0.032, 0.014, 0.014), ebony), tkG).position.set(TREB_W / 2 + 0.016, (tKeyY(i) + tKeyY(i + 1)) / 2, 0.012); });
  const TACT = 5;
  const tFinger = glow(tkG, new THREE.SphereGeometry(0.011, 12, 12), 0xef4444, 0);

  // ── 3. bassButtons: Stradella bass buttons on the left box ──
  const bbG = K.group("bassButtons"); bassBox.add(bbG);
  const bassBtns = [];
  const ROWS = 6, COLS = 5;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const b = own(K, "bassButtons", new THREE.Mesh(cyl(0.0085, 0.01, 14), c === 0 ? ebony : c >= 3 ? btnMat : K.mat("bassButtons", "white")), bbG);
    b.rotation.z = Math.PI / 2;
    b.position.set(-BASS_W / 2 - 0.005, 0.13 - r * 0.052 + c * 0.004, -0.06 + c * 0.03);
    bassBtns.push({ b, r, c });
  }
  const BASS_ACT = bassBtns.find((x) => x.r === 2 && x.c === 3);
  const bFinger = glow(bbG, new THREE.SphereGeometry(0.011, 12, 12), 0xef4444, 0);
  // bass strap on back of bass box
  const strap = own(K, "bassButtons", new THREE.Mesh(box(0.012, 0.26, 0.006), leatherStrap), bassBox); strap.position.set(-BASS_W / 2 - 0.03, 0.0, -BD / 2 - 0.01);

  // ── 4. reedBlocks: wooden reed blocks inside both boxes ──
  const rbG = K.group("reedBlocks"); rootG.add(rbG);
  const trebBlocks = new THREE.Group(); rbG.add(trebBlocks);
  const bassBlocks = new THREE.Group(); rbG.add(bassBlocks);
  const woodBlk = new THREE.MeshPhysicalMaterial({ color: 0xd8b27a, roughness: 0.7 });
  for (let i = 0; i < 6; i++) {
    own(K, "reedBlocks", new THREE.Mesh(box(0.03, 0.05, 0.13), woodBlk), trebBlocks).position.set(-0.02 + (i % 2) * 0.04, 0.125 - Math.floor(i / 2) * 0.1 + 0.0, -0.005);
  }
  for (let i = 0; i < 4; i++) own(K, "reedBlocks", new THREE.Mesh(box(0.07, 0.07, 0.12), woodBlk), bassBlocks).position.set(0, 0.11 - i * 0.075, -0.005);

  // ── 5. freeReeds: metal reed plates with tongues ──
  const frG = K.group("freeReeds"); rootG.add(frG);
  const trebReeds = new THREE.Group(); frG.add(trebReeds);
  const bassReeds = new THREE.Group(); frG.add(bassReeds);
  const tongues = [];
  const mkReedPlate = (G, x, y, z, len, face) => {
    // plate in YZ plane, facing ±x (face)
    const pl = own(K, "freeReeds", new THREE.Mesh(box(0.002, len + 0.012, 0.016), reedPlate), G); pl.position.set(x, y, z);
    const tg = new THREE.Group(); tg.position.set(x + face * 0.0015, y + len / 2, z); G.add(tg);
    own(K, "freeReeds", new THREE.Mesh(box(0.0012, len, 0.009), reedTongue), tg).position.set(0, -len / 2, 0);
    tongues.push({ tg, face, len });
    return tg;
  };
  for (let i = 0; i < 6; i++) {
    const y = 0.125 - Math.floor(i / 2) * 0.1, x = -0.02 + (i % 2) * 0.04;
    mkReedPlate(trebReeds, x - 0.016, y, 0.0, 0.036 - i * 0.003, -1);
    mkReedPlate(trebReeds, x + 0.016, y, 0.0, 0.036 - i * 0.003, 1);
  }
  for (let i = 0; i < 4; i++) { const y = 0.11 - i * 0.075; mkReedPlate(bassReeds, -0.036, y, 0, 0.05 - i * 0.004, -1); mkReedPlate(bassReeds, 0.036, y, 0, 0.05 - i * 0.004, 1); }
  const reedGlow = glow(trebReeds, new THREE.SphereGeometry(0.012, 12, 12), 0xfbbf24, 0);
  const bassGlow = glow(bassReeds, new THREE.SphereGeometry(0.012, 12, 12), 0xfb923c, 0);

  // ── 6. palletValves: leather pallets opened by keys ──
  const pvG = K.group("palletValves"); rootG.add(pvG);
  const trebPallets = new THREE.Group(); pvG.add(trebPallets);
  const bassPallets = new THREE.Group(); pvG.add(bassPallets);
  const palLeather = new THREE.MeshPhysicalMaterial({ color: 0xd9c29a, roughness: 0.8 });
  const tpals = [], bpals = [];
  for (let i = 0; i < NT; i++) {
    const piv = new THREE.Group(); piv.position.set(0.035, tKeyY(i), -0.03); trebPallets.add(piv);
    own(K, "palletValves", new THREE.Mesh(box(0.012, 0.022, 0.05), palLeather), piv).position.set(-0.004, 0, 0.025);
    rod(trebPallets, K, "palletValves", [0.036, tKeyY(i), -0.03], [TREB_W / 2 - 0.004, tKeyY(i), -0.03], 0.0018, K.mat("palletValves", "steel"));
    tpals.push(piv);
  }
  for (let r = 0; r < ROWS; r++) {
    const piv = new THREE.Group(); piv.position.set(-0.03, 0.13 - r * 0.052, -0.02); bassPallets.add(piv);
    own(K, "palletValves", new THREE.Mesh(box(0.012, 0.03, 0.05), palLeather), piv).position.set(0.004, 0, 0.025);
    bpals.push(piv);
  }

  // ── 8. registerSwitches: register slides / switches on top front ──
  const rsG = K.group("registerSwitches"); trebBox.add(rsG);
  const regs = [];
  for (let i = 0; i < 5; i++) {
    const s = own(K, "registerSwitches", new THREE.Mesh(rbox(0.016, 0.012, 0.012, 0.003), i === 2 ? K.mat("registerSwitches", "brass") : ivory), rsG);
    s.position.set(-0.04 + i * 0.02, BH / 2 - 0.03, BD / 2 + 0.006);
    regs.push(s);
  }
  const soundWaves = [];
  for (let i = 0; i < 3; i++) soundWaves.push(glow(rootG, new THREE.RingGeometry(0.02, 0.025, 32), 0xfbbf24, 0));

  const lb = [
    mkLabel21(K.root, "BELLOWS OPEN · AIR IN", "#38bdf8", 0.0, 0.25, 0.1, 0.22),
    mkLabel21(K.root, "BELLOWS SQUEEZE · PRESSURE", "#f59e0b", 0.0, 0.25, 0.1, 0.26),
    mkLabel21(K.root, "TREBLE KEY OPENS PALLET", "#ef4444", 0.2, 0.24, 0.12, 0.24),
    mkLabel21(K.root, "FREE REED VIBRATES", "#fbbf24", 0.18, -0.24, 0.12, 0.22),
    mkLabel21(K.root, "STRADELLA BASS CHORD", "#fb923c", -0.2, 0.24, 0.12, 0.24),
    mkLabel21(K.root, "REGISTERS MIX REED SETS", "#22c55e", 0.18, 0.25, 0.12, 0.24),
  ];

  const hud = makeAccordionHud();
  const CAMS = [
    [[0.0, 0.0, 0.0], 0.3, [0.2, 0.35, 0.91]],
    [[0.0, 0.0, 0.0], 0.28, [-0.2, 0.35, 0.91]],
    [[0.2, 0.02, 0.05], 0.22, [0.55, 0.25, 0.8]],
    [[0.2, 0.0, 0.0], 0.2, [0.3, 0.2, 0.93]],
    [[-0.24, 0.0, 0.04], 0.22, [-0.6, 0.25, 0.76]],
    [[0.0, 0.02, 0.0], 0.34, [0.15, 0.3, 0.94]],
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
      // bellows extension
      const ext = 0.06 + 0.22 * S.open; // gap between boxes
      const bassEdge = -0.1; // right face of bass box
      bassBox.position.x = bassEdge - BASS_W / 2;
      trebBox.position.x = bassEdge + ext + TREB_W / 2;
      trebBlocks.position.x = trebBox.position.x; trebReeds.position.x = trebBox.position.x; trebPallets.position.x = trebBox.position.x;
      bassBlocks.position.x = bassBox.position.x; bassReeds.position.x = bassBox.position.x; bassPallets.position.x = bassBox.position.x;
      pleats.forEach((pg, k) => {
        const f = (k + 0.5) / NPL;
        pg.position.x = bassEdge + ext * f;
        pg.scale.z = 1;
        pg.rotation.y = 0;
        // tilt alternate pleats to show folds
        pg.rotation.z = 0;
        pg.children.forEach((c) => { c.scale.z = 1; });
        pg.scale.x = Math.max(0.3, (ext / NPL) / 0.004 * 0.9);
      });
      cornerGuards.forEach(({ c, k, sy, sz }) => { c.position.set(bassEdge + ext * ((k + 0.5) / NPL), sy * (BH / 2 - 0.006), sz * (BD / 2 - 0.006)); });
      airIn.update(t, 0.4, S.intake);
      airIn.arr.forEach((s) => { s.position.x += bassEdge + ext * 0.5; });
      const tk = S.treble;
      tKeys.forEach((kp, i) => { kp.rotation.z = i === TACT ? 0.12 * tk : 0; });
      tFinger.position.set(TREB_W / 2 + 0.06, tKeyY(TACT), 0.05); tFinger.material.opacity = ph === 2 || ph === 3 ? 0.75 : 0;
      tpals.forEach((pv, i) => { pv.rotation.y = i === TACT ? -0.45 * tk : 0; });
      const bk = S.bass;
      bassBtns.forEach(({ b, r, c }) => { const on = bk * (r === 2 && (c === 3 || c === 4) ? 1 : 0); b.position.x = -BASS_W / 2 - 0.005 + 0.004 * on; });
      bFinger.position.set(bassBox.position.x - BASS_W / 2 - 0.025, BASS_ACT.b.position.y, BASS_ACT.b.position.z); bFinger.material.opacity = ph === 4 ? 0.75 : 0;
      bpals.forEach((pv, r) => { pv.rotation.y = r === 2 ? 0.45 * bk : 0; });
      tongues.forEach(({ tg, face }, i) => {
        const inTreb = tg.parent === trebReeds;
        const amp = inTreb ? S.reed * tk : S.reed * bk * 0.9;
        tg.rotation.z = face * Math.sin(t * (inTreb ? 55 : 34) + i) * 0.22 * amp;
      });
      reedGlow.position.set(0.0, tKeyY(TACT) * 0.0 + 0.02, 0.03); reedGlow.material.opacity = S.reed * tk * (0.5 + 0.3 * Math.sin(t * 20));
      bassGlow.position.set(0.0, 0.0, 0.03); bassGlow.material.opacity = S.reed * bk * (0.5 + 0.3 * Math.sin(t * 16));
      regs.forEach((s, i) => { s.position.z = BD / 2 + 0.006 + (S.reg > 0.5 && (i === 1 || i === 2 || i === 3) ? 0.005 : 0); });
      setEm(reedTongue, [0.95, 0.75, 0.2], S.reed * Math.max(tk, bk) * 0.35);
      soundWaves.forEach((w, i) => {
        const k = (t * 0.8 + i * 0.33) % 1;
        const fromBass = ph === 4;
        w.position.set(fromBass ? bassBox.position.x : trebBox.position.x, 0.0, BD / 2 + 0.01 + k * 0.08);
        w.material.opacity = S.sound * (1 - k) * 0.8; w.scale.setScalar(1 + k * 2.5);
      });
      fadeLb21(lb, ph);
      hud.draw(p);
    },
  };
}


// ═══════════════════════════════════════════════════════════════════════════════
// #88 爵士鼓組 Drum Kit (bass pedal cam, snare throw-off & hi-hat linkage)
// ═══════════════════════════════════════════════════════════════════════════════
export function buildDrumKit() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0, -0.2, 0); K.root.add(rootG);

  const shellRed = new THREE.MeshPhysicalMaterial({ color: 0x9e1b2e, roughness: 0.25, clearcoat: 0.9 });
  const shellCut = new THREE.MeshPhysicalMaterial({ color: 0x9e1b2e, roughness: 0.3, clearcoat: 0.8, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide });
  const headMat = new THREE.MeshPhysicalMaterial({ color: 0xf3efe4, roughness: 0.55, transparent: true, opacity: 0.8, side: THREE.DoubleSide });
  const chrome = K;
  const bronze = new THREE.MeshPhysicalMaterial({ color: 0xc9973a, metalness: 0.95, roughness: 0.28 });
  const bronzeCut = new THREE.MeshPhysicalMaterial({ color: 0xd6a94e, metalness: 0.9, roughness: 0.3, transparent: true, opacity: 0.7, side: THREE.DoubleSide });
  const feltMat = new THREE.MeshPhysicalMaterial({ color: 0xe8e2d4, roughness: 0.95 });
  const woodStick = new THREE.MeshPhysicalMaterial({ color: 0xd9b27c, roughness: 0.6 });

  // drum shell helper: open cylinder along axis (default Y). returns group
  const shellCyl = (parent, id, r, h, mat, seg = 48) => own(K, id, new THREE.Mesh(cyl(r, h, seg, r, true), mat), parent);

  // ── 1. bassDrum: large bass drum lying on its side, batter head facing the player (+z) ──
  const bdG = K.group("bassDrum"); rootG.add(bdG);
  const BR = 0.17, BDEP = 0.15, BC = [0.0, 0.19, -0.04];
  const bShell = shellCyl(bdG, "bassDrum", BR, BDEP, shellCut); bShell.rotation.x = Math.PI / 2; bShell.position.set(...BC);
  [-1, 1].forEach((s) => { const hoop = own(K, "bassDrum", new THREE.Mesh(new THREE.TorusGeometry(BR + 0.004, 0.007, 8, 48), K.mat("bassDrum", "steel")), bdG); hoop.position.set(BC[0], BC[1], BC[2] + s * BDEP / 2); });
  const batter = own(K, "bassDrum", new THREE.Mesh(cyl(BR, 0.003, 48), headMat), bdG); batter.rotation.x = Math.PI / 2; batter.position.set(BC[0], BC[1], BC[2] + BDEP / 2);
  const frontHead = own(K, "bassDrum", new THREE.Mesh(cyl(BR, 0.003, 48), new THREE.MeshPhysicalMaterial({ color: 0x1d1f24, roughness: 0.5 })), bdG); frontHead.rotation.x = Math.PI / 2; frontHead.position.set(BC[0], BC[1], BC[2] - BDEP / 2);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; const lug = own(K, "bassDrum", new THREE.Mesh(box(0.012, 0.012, 0.05), K.mat("bassDrum", "steel")), bdG); lug.position.set(BC[0] + Math.cos(a) * (BR + 0.008), BC[1] + Math.sin(a) * (BR + 0.008), BC[2]); }
  [-1, 1].forEach((s) => rod(bdG, K, "bassDrum", [BC[0] + s * BR * 0.8, BC[1] - BR * 0.6, BC[2] - 0.02], [BC[0] + s * (BR + 0.06), 0.0, BC[2] - 0.1], 0.004, K.mat("bassDrum", "steel")));
  const batterGlow = glow(bdG, new THREE.CircleGeometry(BR * 0.95, 40), 0xfbbf24, 0); batterGlow.position.set(BC[0], BC[1], BC[2] + BDEP / 2 + 0.003);
  const bassWaves = [];
  for (let i = 0; i < 3; i++) bassWaves.push(glow(bdG, new THREE.RingGeometry(0.03, 0.036, 36), 0xf59e0b, 0));

  // ── 2. bassPedal: footboard, cam/sprocket, chain & beater ──
  const bpG = K.group("bassPedal"); rootG.add(bpG);
  const PZ = BC[2] + BDEP / 2 + 0.02; // pedal frame near batter head
  // base plate
  own(K, "bassPedal", new THREE.Mesh(box(0.07, 0.006, 0.2), K.mat("bassPedal", "dark")), bpG).position.set(0, 0.003, PZ + 0.12);
  // two posts
  [-1, 1].forEach((s) => own(K, "bassPedal", new THREE.Mesh(box(0.008, 0.15, 0.012), K.mat("bassPedal", "steel")), bpG).position.set(s * 0.03, 0.075, PZ + 0.035));
  own(K, "bassPedal", new THREE.Mesh(box(0.07, 0.01, 0.014), K.mat("bassPedal", "steel")), bpG).position.set(0, 0.15, PZ + 0.035);
  // cam / sprocket wheel on the rocker shaft
  const camPiv = new THREE.Group(); camPiv.position.set(0, 0.145, PZ + 0.035); bpG.add(camPiv);
  const camWheel = own(K, "bassPedal", new THREE.Mesh(cyl(0.024, 0.008, 28), K.mat("bassPedal", "steel")), camPiv); camWheel.rotation.z = Math.PI / 2;
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; const tooth = own(K, "bassPedal", new THREE.Mesh(box(0.008, 0.005, 0.004), K.mat("bassPedal", "dark")), camPiv); tooth.position.set(0, Math.cos(a) * 0.026, Math.sin(a) * 0.026); tooth.rotation.x = -a; }
  // beater shaft & felt beater
  rod(camPiv, K, "bassPedal", [0, 0, 0], [0, -0.01, -0.0], 0.003, K.mat("bassPedal", "steel"));
  const beaterShaft = own(K, "bassPedal", new THREE.Mesh(cyl(0.003, 0.13, 8), K.mat("bassPedal", "steel")), camPiv); beaterShaft.position.set(0, -0.02, -0.055); beaterShaft.rotation.x = Math.PI / 2 - 0.35;
  const beaterHead = own(K, "bassPedal", new THREE.Mesh(new THREE.SphereGeometry(0.02, 16, 12), feltMat), camPiv); beaterHead.position.set(0, -0.045, -0.115);
  // chain from cam down to footboard
  const chainLinks = [];
  for (let i = 0; i < 7; i++) chainLinks.push(own(K, "bassPedal", new THREE.Mesh(new THREE.TorusGeometry(0.004, 0.0013, 6, 10), K.mat("bassPedal", "steel")), bpG));
  // footboard hinged at rear
  const fbPiv = new THREE.Group(); fbPiv.position.set(0, 0.008, PZ + 0.215); bpG.add(fbPiv);
  own(K, "bassPedal", new THREE.Mesh(rbox(0.06, 0.19, 0.006, 0.006), K.mat("bassPedal", "dark")), fbPiv).rotation.x = Math.PI / 2;
  K.parts.bassPedal.meshes[K.parts.bassPedal.meshes.length - 1].position.set(0, 0.004, -0.095);
  // spring on side
  const springP = own(K, "bassPedal", new THREE.Mesh(helix(0.006, 0.06, 9, 0.0014), K.mat("bassPedal", "steel")), bpG); springP.position.set(0.04, 0.04, PZ + 0.035);

  // ── 3. snareDrum: snare drum on a stand ──
  const sdG = K.group("snareDrum"); rootG.add(sdG);
  const SR = 0.105, SDEP = 0.05, SC = [-0.25, 0.2, 0.13];
  const sShell = shellCyl(sdG, "snareDrum", SR, SDEP, shellCut); sShell.position.set(...SC);
  [-1, 1].forEach((s) => { const hoop = own(K, "snareDrum", new THREE.Mesh(new THREE.TorusGeometry(SR + 0.003, 0.005, 8, 48), K.mat("snareDrum", "steel")), sdG); hoop.rotation.x = Math.PI / 2; hoop.position.set(SC[0], SC[1] + s * SDEP / 2, SC[2]); });
  const snTop = own(K, "snareDrum", new THREE.Mesh(cyl(SR, 0.002, 48), headMat), sdG); snTop.position.set(SC[0], SC[1] + SDEP / 2, SC[2]);
  const snBot = own(K, "snareDrum", new THREE.Mesh(cyl(SR, 0.002, 48), headMat), sdG); snBot.position.set(SC[0], SC[1] - SDEP / 2, SC[2]);
  // stand
  rod(sdG, K, "snareDrum", [SC[0], SC[1] - SDEP / 2 - 0.01, SC[2]], [SC[0], 0.0, SC[2]], 0.006, K.mat("snareDrum", "steel"));
  [0, 1, 2].forEach((i) => { const a = (i / 3) * TAU; rod(sdG, K, "snareDrum", [SC[0], 0.06, SC[2]], [SC[0] + Math.cos(a) * 0.1, 0.0, SC[2] + Math.sin(a) * 0.1], 0.004, K.mat("snareDrum", "steel")); });
  const snTopGlow = glow(sdG, new THREE.CircleGeometry(SR * 0.95, 40), 0xfbbf24, 0); snTopGlow.rotation.x = -Math.PI / 2; snTopGlow.position.set(SC[0], SC[1] + SDEP / 2 + 0.002, SC[2]);
  // drumstick striking
  const stickPiv = new THREE.Group(); stickPiv.position.set(SC[0] + 0.03, SC[1] + 0.16, SC[2] + 0.12); sdG.add(stickPiv);
  const stick = own(K, "snareDrum", new THREE.Mesh(cyl(0.004, 0.17, 10, 0.0025), woodStick), stickPiv); stick.rotation.x = Math.PI / 2 - 0.5; stick.position.set(0, -0.05, -0.06);

  // ── 4. snareWires: snare wires under the bottom head + throw-off lever & strainer ──
  const swG = K.group("snareWires"); rootG.add(swG);
  const wires = [];
  for (let i = 0; i < 12; i++) {
    const w = own(K, "snareWires", new THREE.Mesh(cyl(0.0009, SR * 1.8, 6), K.mat("snareWires", "wire")), swG);
    w.rotation.x = Math.PI / 2; w.position.set(SC[0] - 0.045 + i * 0.0082, SC[1] - SDEP / 2 - 0.002, SC[2]);
    wires.push(w);
  }
  // throw-off lever on the shell side facing viewer
  const throwPiv = new THREE.Group(); throwPiv.position.set(SC[0] - SR - 0.006, SC[1], SC[2] + 0.02); sdG.add(throwPiv); swG.attach ? null : null;
  own(K, "snareWires", new THREE.Mesh(box(0.008, 0.03, 0.014), K.mat("snareWires", "steel")), throwPiv);
  const throwLever = own(K, "snareWires", new THREE.Mesh(rbox(0.006, 0.03, 0.008, 0.002), K.mat("snareWires", "red")), throwPiv); throwLever.position.set(-0.006, 0.012, 0);
  const strainer = own(K, "snareWires", new THREE.Mesh(box(0.008, 0.026, 0.014), K.mat("snareWires", "steel")), swG); strainer.position.set(SC[0] + SR + 0.006, SC[1], SC[2] + 0.02);
  const snareGlow = glow(swG, new THREE.CircleGeometry(SR * 0.9, 40), 0xfb7185, 0); snareGlow.rotation.x = -Math.PI / 2; snareGlow.position.set(SC[0], SC[1] - SDEP / 2 - 0.004, SC[2]);

  // ── 5. hiHat: hi-hat stand, two cymbals, pull rod ──
  const hhG = K.group("hiHat"); rootG.add(hhG);
  const HC = [-0.34, 0.0, -0.1];
  rod(hhG, K, "hiHat", [HC[0], 0.0, HC[2]], [HC[0], 0.36, HC[2]], 0.007, K.mat("hiHat", "steel"));
  [0, 1, 2].forEach((i) => { const a = (i / 3) * TAU + 0.5; rod(hhG, K, "hiHat", [HC[0], 0.08, HC[2]], [HC[0] + Math.cos(a) * 0.09, 0.0, HC[2] + Math.sin(a) * 0.09], 0.004, K.mat("hiHat", "steel")); });
  const cymbalGeo = lathe([[0.006, 0.0], [0.03, 0.004], [0.075, 0.0], [0.078, -0.002]], 48);
  const bottomCym = own(K, "hiHat", new THREE.Mesh(cymbalGeo, bronze), hhG); bottomCym.position.set(HC[0], 0.345, HC[2]); bottomCym.rotation.z = 0.0;
  const topCymG = new THREE.Group(); topCymG.position.set(HC[0], 0.372, HC[2]); hhG.add(topCymG);
  const topCym = own(K, "hiHat", new THREE.Mesh(cymbalGeo, bronze), topCymG); topCym.rotation.x = Math.PI;
  const pullRod = own(K, "hiHat", new THREE.Mesh(cyl(0.0025, 0.36, 8), K.mat("hiHat", "steel")), hhG); pullRod.position.set(HC[0], 0.19, HC[2]);
  const hhGlow = glow(hhG, new THREE.TorusGeometry(0.076, 0.003, 8, 40), 0xfde047, 0); hhGlow.rotation.x = Math.PI / 2; hhGlow.position.set(HC[0], 0.35, HC[2]);

  // ── 6. hiHatPedal: footboard + linkage pulling the rod down ──
  const hpG = K.group("hiHatPedal"); rootG.add(hpG);
  own(K, "hiHatPedal", new THREE.Mesh(box(0.05, 0.006, 0.16), K.mat("hiHatPedal", "dark")), hpG).position.set(HC[0], 0.003, HC[2] + 0.06);
  const hfbPiv = new THREE.Group(); hfbPiv.position.set(HC[0], 0.008, HC[2] + 0.14); hpG.add(hfbPiv);
  const hfb = own(K, "hiHatPedal", new THREE.Mesh(rbox(0.045, 0.14, 0.006, 0.006), K.mat("hiHatPedal", "dark")), hfbPiv); hfb.rotation.x = Math.PI / 2; hfb.position.set(0, 0.004, -0.07);
  // linkage: heel plate connects footboard to pull rod via a lever under the tube
  const linkLever = new THREE.Group(); linkLever.position.set(HC[0], 0.012, HC[2]); hpG.add(linkLever);
  rod(linkLever, K, "hiHatPedal", [0, 0, 0.1], [0, 0, 0.0], 0.003, K.mat("hiHatPedal", "steel"));
  rod(hpG, K, "hiHatPedal", [HC[0], 0.02, HC[2] + 0.1], [HC[0], 0.012, HC[2]], 0.0025, K.mat("hiHatPedal", "steel"));

  // ── 7. tomToms: rack tom & floor tom ──
  const ttG = K.group("tomToms"); rootG.add(ttG);
  const RC = [0.1, 0.42, -0.1], FR = 0.085;
  const rack = shellCyl(ttG, "tomToms", FR, 0.08, shellCut); rack.position.set(...RC);
  const rackHead = own(K, "tomToms", new THREE.Mesh(cyl(FR, 0.002, 40), headMat), ttG); rackHead.position.set(RC[0], RC[1] + 0.04, RC[2]);
  [-1, 1].forEach((s) => { const hoop = own(K, "tomToms", new THREE.Mesh(new THREE.TorusGeometry(FR + 0.003, 0.004, 8, 40), K.mat("tomToms", "steel")), ttG); hoop.rotation.x = Math.PI / 2; hoop.position.set(RC[0], RC[1] + s * 0.04, RC[2]); });
  rod(ttG, K, "tomToms", [RC[0], RC[1] - 0.04, RC[2]], [RC[0] - 0.02, BC[1] + BR - 0.01, BC[2]], 0.006, K.mat("tomToms", "steel"));
  const FC = [0.31, 0.19, 0.06], FLR = 0.12;
  const floor = shellCyl(ttG, "tomToms", FLR, 0.13, shellCut); floor.position.set(...FC);
  const floorHead = own(K, "tomToms", new THREE.Mesh(cyl(FLR, 0.002, 40), headMat), ttG); floorHead.position.set(FC[0], FC[1] + 0.065, FC[2]);
  [-1, 1].forEach((s) => { const hoop = own(K, "tomToms", new THREE.Mesh(new THREE.TorusGeometry(FLR + 0.003, 0.005, 8, 40), K.mat("tomToms", "steel")), ttG); hoop.rotation.x = Math.PI / 2; hoop.position.set(FC[0], FC[1] + s * 0.065, FC[2]); });
  [0, 1, 2].forEach((i) => { const a = (i / 3) * TAU; rod(ttG, K, "tomToms", [FC[0] + Math.cos(a) * (FLR + 0.004), FC[1], FC[2] + Math.sin(a) * (FLR + 0.004)], [FC[0] + Math.cos(a) * (FLR + 0.03), 0.0, FC[2] + Math.sin(a) * (FLR + 0.03)], 0.004, K.mat("tomToms", "steel")); });
  const rackGlow = glow(ttG, new THREE.CircleGeometry(FR * 0.95, 36), 0xfbbf24, 0); rackGlow.rotation.x = -Math.PI / 2; rackGlow.position.set(RC[0], RC[1] + 0.042, RC[2]);
  const floorGlow = glow(ttG, new THREE.CircleGeometry(FLR * 0.95, 36), 0xfbbf24, 0); floorGlow.rotation.x = -Math.PI / 2; floorGlow.position.set(FC[0], FC[1] + 0.067, FC[2]);

  // ── 8. cymbals: crash & ride on stands ──
  const cyG = K.group("cymbals"); rootG.add(cyG);
  const CR = [0.3, 0.47, -0.16], RD = [-0.2, 0.45, -0.2];
  const crashGeo = lathe([[0.005, 0.0], [0.025, 0.012], [0.1, 0.0], [0.105, -0.004]], 48);
  const rideGeo = lathe([[0.005, 0.0], [0.03, 0.014], [0.12, 0.0], [0.125, -0.004]], 48);
  [[CR, crashGeo], [RD, rideGeo]].forEach(([c, geo]) => {
    const cy = own(K, "cymbals", new THREE.Mesh(geo, bronze), cyG); cy.position.set(...c); cy.rotation.z = 0.12;
    own(K, "cymbals", new THREE.Mesh(cyl(0.008, 0.006, 12), feltMat), cyG).position.set(c[0], c[1] - 0.008, c[2]);
    rod(cyG, K, "cymbals", [c[0], c[1] - 0.01, c[2]], [c[0], 0.0, c[2] - 0.02], 0.006, K.mat("cymbals", "steel"));
    [0, 1, 2].forEach((i) => { const a = (i / 3) * TAU; rod(cyG, K, "cymbals", [c[0], 0.08, c[2] - 0.02], [c[0] + Math.cos(a) * 0.09, 0.0, c[2] - 0.02 + Math.sin(a) * 0.09], 0.004, K.mat("cymbals", "steel")); });
  });
  const crashGlow = glow(cyG, new THREE.TorusGeometry(0.1, 0.003, 8, 40), 0xfde047, 0); crashGlow.rotation.x = Math.PI / 2; crashGlow.position.set(CR[0], CR[1] + 0.004, CR[2]);
  const rideGlow = glow(cyG, new THREE.TorusGeometry(0.12, 0.003, 8, 40), 0xfde047, 0); rideGlow.rotation.x = Math.PI / 2; rideGlow.position.set(RD[0], RD[1] + 0.004, RD[2]);

  const lb = [
    mkLabel21(K.root, "FOOTBOARD → CAM & CHAIN", "#f59e0b", 0.14, 0.02, 0.25, 0.24),
    mkLabel21(K.root, "BEATER STRIKES BATTER HEAD", "#fb923c", 0.02, 0.2, 0.2, 0.26),
    mkLabel21(K.root, "THROW-OFF ENGAGES SNARES", "#fb7185", -0.26, 0.1, 0.22, 0.26),
    mkLabel21(K.root, "STICK · SNARES BUZZ", "#ef4444", -0.25, 0.17, 0.24, 0.22),
    mkLabel21(K.root, "HI-HAT PEDAL LINKAGE", "#fde047", -0.33, 0.24, 0.1, 0.22),
    mkLabel21(K.root, "TOMS & CYMBALS GROOVE", "#22c55e", 0.05, 0.36, 0.1, 0.24),
  ];

  const hud = makeDrumKitHud();
  const CAMS = [
    [[0.0, -0.12, 0.18], 0.22, [0.35, 0.4, 0.85]],
    [[0.0, 0.0, 0.05], 0.26, [0.25, 0.3, 0.92]],
    [[-0.27, -0.01, 0.13], 0.17, [-0.35, 0.2, 0.91]],
    [[-0.25, 0.02, 0.13], 0.17, [0.1, 0.45, 0.89]],
    [[-0.34, 0.0, -0.05], 0.26, [-0.3, 0.25, 0.92]],
    [[0.0, 0.04, 0.0], 0.46, [0.15, 0.35, 0.92]],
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
      const kick = S.kick * Math.max(0, Math.sin(t * 3.2)) ** 3; // repeated kicks
      fbPiv.rotation.x = -0.22 * kick;
      camPiv.rotation.x = -0.75 * kick;
      const fbTip = [0, 0.012 + 0.19 * Math.sin(0.22 * kick) * 0 + 0.0, PZ + 0.215 - 0.19];
      chainLinks.forEach((l, i) => {
        const f = (i + 0.5) / 7;
        const topY = 0.145 - 0.026, botY = 0.02 + 0.035 * kick;
        l.position.set(0, topY + (botY - topY) * f, PZ + 0.035 + 0.026 + (0.0) * f + f * 0.0);
        l.rotation.y = i % 2 ? Math.PI / 2 : 0;
      });
      springP.scale.y = 1 + 0.25 * kick;
      batter.scale.set(1, 1, 1); batter.position.z = BC[2] + BDEP / 2 - 0.004 * kick;
      batterGlow.material.opacity = kick * 0.6;
      bassWaves.forEach((w, i) => { const k = (t * 1.0 + i * 0.33) % 1; w.position.set(BC[0], BC[1], BC[2] - BDEP / 2 - 0.005 - k * 0.08); w.material.opacity = S.bass * (1 - k) * 0.8; w.scale.setScalar(1 + k * 3); });
      // throw-off
      throwPiv.rotation.x = S.snares > 0.5 ? 0 : 0.9;
      wires.forEach((w, i) => {
        const off = (1 - S.snares) * 0.012;
        w.position.y = SC[1] - SDEP / 2 - 0.002 - off + Math.sin(t * 70 + i) * 0.0012 * S.buzz;
      });
      snareGlow.material.opacity = S.buzz * (0.35 + 0.25 * Math.sin(t * 30)) + S.snares * 0.1;
      const hit = S.stick * Math.max(0, Math.sin(t * 4.0)) ** 4;
      stickPiv.rotation.x = 0.35 * (1 - hit);
      snTop.position.y = SC[1] + SDEP / 2 - 0.002 * hit;
      snTopGlow.material.opacity = hit * 0.6;
      // hi-hat
      const closed = S.hh;
      topCymG.position.y = 0.372 - 0.024 * closed;
      hfbPiv.rotation.x = -0.2 * closed;
      pullRod.position.y = 0.19 - 0.012 * closed;
      linkLever.rotation.x = 0.15 * closed;
      hhGlow.material.opacity = S.hhSound * (0.45 + 0.3 * Math.abs(Math.sin(t * 18)));
      const tomHit = S.toms * Math.max(0, Math.sin(t * 3.6)) ** 4;
      rackGlow.material.opacity = tomHit * 0.6; floorGlow.material.opacity = S.toms * Math.max(0, Math.sin(t * 3.6 + 2)) ** 4 * 0.6;
      crashGlow.material.opacity = S.toms * (0.3 + 0.25 * Math.sin(t * 12));
      rideGlow.material.opacity = S.toms * (0.25 + 0.2 * Math.sin(t * 9));
      setEm(bronze, [0.9, 0.75, 0.2], Math.max(S.hhSound, S.toms) * 0.25);
      fadeLb21(lb, ph);
      hud.draw(p);
    },
  };
}

