import * as THREE from "three";
import { Kit, cyl, box, rbox, tube, lathe, helix, gear, extrude, sm, TAU } from "./mechanisms.js";
import {
  TIMPANI_T, TIMPANI_STEPS, timpaniState, MARIMBA_T, MARIMBA_STEPS, marimbaState, METRONOME_T, METRONOME_STEPS, metronomeState,
  makeTimpaniHud, makeMarimbaHud, makeMetronomeHud,
} from "./medviz.js";

function mkLabel25(parent, text, color, x, y, z, w = 0.22) {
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
const fadeLb25 = (arr, ph) => arr.forEach((l, i) => {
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
export function buildTimpani() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0.0, -0.02, 0); rootG.scale.setScalar(1.05); K.root.add(rootG);

  const copper = new THREE.MeshPhysicalMaterial({ color: 0xc4763a, metalness: 1, roughness: 0.32, clearcoat: 0.3 });
  const copperCut = new THREE.MeshPhysicalMaterial({ color: 0xcf8347, metalness: 0.9, roughness: 0.36, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide });
  const skin = new THREE.MeshPhysicalMaterial({ color: 0xf1e6cf, roughness: 0.75, side: THREE.DoubleSide, transparent: true, opacity: 0.92 });
  const chrome = new THREE.MeshPhysicalMaterial({ color: 0xd9dde3, metalness: 1, roughness: 0.16 });
  const felt = new THREE.MeshPhysicalMaterial({ color: 0xf3f0e6, roughness: 0.95 });

  const R = 0.2, TOP = 0.13, BOT = -0.15;
  // ── 1. kettle: hammered copper bowl, partly see-through so the inside shows ──
  const ktG = K.group("kettle"); rootG.add(ktG);
  const kettle = own(K, "kettle", new THREE.Mesh(lathe([[0.0, BOT], [0.05, BOT + 0.004], [0.11, BOT + 0.03], [0.16, BOT + 0.08], [0.19, BOT + 0.15], [R, TOP - 0.01], [R + 0.004, TOP]], 56), copperCut), ktG);
  const rimRing = own(K, "kettle", new THREE.Mesh(new THREE.TorusGeometry(R + 0.002, 0.005, 8, 56), copper), ktG); rimRing.rotation.x = Math.PI / 2; rimRing.position.y = TOP;
  const vent = own(K, "kettle", new THREE.Mesh(cyl(0.009, 0.012, 16, 0.009, true), copper), ktG); vent.position.y = BOT - 0.004;
  // air resonance inside the bowl (step 2)
  const airRings = [];
  for (let i = 0; i < 3; i++) { const a = glow(ktG, new THREE.TorusGeometry(0.1 - i * 0.02, 0.003, 6, 40), 0x38bdf8, 0); a.rotation.x = Math.PI / 2; a.position.y = 0.0 - i * 0.045; airRings.push(a); }

  // ── 2. drumhead: plastic (mylar) head stretched over the rim ──
  const hdG = K.group("drumhead"); rootG.add(hdG);
  const headGeo = new THREE.CircleGeometry(R + 0.004, 56); headGeo.rotateX(-Math.PI / 2);
  const headPos = headGeo.attributes.position;
  const head0 = Float32Array.from(headPos.array);
  const head = own(K, "drumhead", new THREE.Mesh(headGeo, skin), hdG); head.position.y = TOP + 0.004;
  const HIT = [0.1, 0.04];
  const headWaves = [];
  for (let i = 0; i < 3; i++) { const w = glow(hdG, new THREE.RingGeometry(0.03, 0.034, 40), 0xfbbf24, 0); w.rotation.x = -Math.PI / 2; w.position.set(HIT[0], TOP + 0.012, HIT[1]); headWaves.push(w); }

  // ── 3. counterhoop: steel flesh hoop + counter hoop clamping the head ──
  const chG = K.group("counterhoop"); rootG.add(chG);
  const hoop = own(K, "counterhoop", new THREE.Mesh(new THREE.TorusGeometry(R + 0.012, 0.007, 8, 56), chrome), chG); hoop.rotation.x = Math.PI / 2; hoop.position.y = TOP + 0.006;
  const flesh = own(K, "counterhoop", new THREE.Mesh(new THREE.TorusGeometry(R + 0.004, 0.004, 8, 56), K.mat("counterhoop", "dark")), chG); flesh.rotation.x = Math.PI / 2; flesh.position.y = TOP + 0.004;
  const NT = 8;
  const ang = (i) => (i / NT) * TAU + Math.PI / NT;
  for (let i = 0; i < NT; i++) {
    const a = ang(i);
    const lug = own(K, "counterhoop", new THREE.Mesh(box(0.022, 0.012, 0.026), chrome), chG);
    lug.position.set(Math.cos(a) * (R + 0.02), TOP - 0.004, Math.sin(a) * (R + 0.02)); lug.rotation.y = -a;
  }

  // ── 4. tensionRods: eight rods from the hoop down to the spider ──
  const trG = K.group("tensionRods"); rootG.add(trG);
  const rods = [];
  for (let i = 0; i < NT; i++) {
    const a = ang(i), x = Math.cos(a) * (R + 0.02), z = Math.sin(a) * (R + 0.02);
    const rodM = own(K, "tensionRods", new THREE.Mesh(cyl(0.0035, 0.2, 8), chrome), trG); rodM.position.set(x, TOP - 0.11, z);
    const nut = own(K, "tensionRods", new THREE.Mesh(cyl(0.007, 0.01, 6), K.mat("tensionRods", "brass")), trG); nut.position.set(x, TOP + 0.008, z);
    rods.push({ rodM, nut, x, z });
  }
  // fine-tuner knob on the side
  const fine = own(K, "tensionRods", new THREE.Mesh(cyl(0.012, 0.012, 16), K.mat("tensionRods", "black")), trG); fine.rotation.x = Math.PI / 2; fine.position.set(0, -0.0, R + 0.05);

  // ── 5. spider: central hub and radial struts under the bowl ──
  const spG = K.group("spider"); rootG.add(spG);
  const spider = new THREE.Group(); spG.add(spider);
  const hub = own(K, "spider", new THREE.Mesh(cyl(0.028, 0.018, 20), K.mat("spider", "dark")), spider); hub.position.y = -0.2;
  const ring = own(K, "spider", new THREE.Mesh(new THREE.TorusGeometry(R + 0.02, 0.005, 8, 56), K.mat("spider", "steel")), spider); ring.rotation.x = Math.PI / 2; ring.position.y = -0.215;
  for (let i = 0; i < NT; i++) {
    const a = ang(i);
    rod(spider, K, "spider", [Math.cos(a) * 0.025, -0.2, Math.sin(a) * 0.025], [Math.cos(a) * (R + 0.02), -0.215, Math.sin(a) * (R + 0.02)], 0.004, K.mat("spider", "steel"), 8);
  }
  const spiderGlow = glow(spider, new THREE.TorusGeometry(R + 0.022, 0.004, 6, 48), 0xa855f7, 0); spiderGlow.rotation.x = Math.PI / 2; spiderGlow.position.y = -0.215;

  // ── 6. pedal: foot pedal and push rod up to the spider ──
  const pdG = K.group("pedal"); rootG.add(pdG);
  const pedalPiv = new THREE.Group(); pedalPiv.position.set(0.0, -0.31, 0.2); pdG.add(pedalPiv);
  const pedal = own(K, "pedal", new THREE.Mesh(rbox(0.08, 0.012, 0.17, 0.005), chrome), pedalPiv); pedal.position.set(0, 0.006, 0.07);
  [-0.03, -0.01, 0.01, 0.03].forEach((x) => { const g = own(K, "pedal", new THREE.Mesh(box(0.004, 0.003, 0.14), K.mat("pedal", "dark")), pedalPiv); g.position.set(x, 0.013, 0.07); });
  const ax = own(K, "pedal", new THREE.Mesh(cyl(0.007, 0.1, 10), K.mat("pedal", "steel")), pdG); ax.rotation.z = Math.PI / 2; ax.position.set(0, -0.31, 0.2);
  const foot = own(K, "pedal", new THREE.Mesh(rbox(0.05, 0.025, 0.11, 0.01), new THREE.MeshPhysicalMaterial({ color: 0x2b2b30, roughness: 0.6 })), pdG); foot.position.set(0.0, -0.27, 0.32);
  const pushRod = rod(pdG, K, "pedal", [0, -0.3, 0.13], [0, -0.2, 0.0], 0.005, K.mat("pedal", "steel"), 8);
  const ratchet = own(K, "pedal", new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.004, 6, 24, Math.PI), chrome), pdG); ratchet.position.set(0.045, -0.31, 0.2); ratchet.rotation.y = Math.PI / 2;

  // ── 7. balanceSpring: spring that balances the pull of the head ──
  const bsG = K.group("balanceSpring"); rootG.add(bsG);
  const spring = own(K, "balanceSpring", new THREE.Mesh(helix(0.018, 0.1, 9, 0.0035), K.mat("balanceSpring", "steel")), bsG); spring.position.set(-0.07, -0.3, 0.0);
  const springTop = own(K, "balanceSpring", new THREE.Mesh(cyl(0.02, 0.006, 16), K.mat("balanceSpring", "brass")), bsG); springTop.position.set(-0.07, -0.2, 0);
  const springBot = own(K, "balanceSpring", new THREE.Mesh(cyl(0.02, 0.006, 16), K.mat("balanceSpring", "brass")), bsG); springBot.position.set(-0.07, -0.305, 0);
  const springGlow = glow(bsG, new THREE.CylinderGeometry(0.024, 0.024, 0.1, 16, 1, true), 0x22c55e, 0); springGlow.position.set(-0.07, -0.25, 0);

  // ── 8. frame: three legs, wheels and the mallets ──
  const frG = K.group("frame"); rootG.add(frG);
  own(K, "frame", new THREE.Mesh(cyl(0.02, 0.1, 16), K.mat("frame", "dark")), frG).position.set(0, -0.26, 0);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + Math.PI / 6;
    rod(frG, K, "frame", [0, -0.25, 0], [Math.cos(a) * 0.24, -0.34, Math.sin(a) * 0.24], 0.007, chrome, 8);
    const wheel = own(K, "frame", new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.006, 8, 20), K.mat("frame", "black")), frG);
    wheel.position.set(Math.cos(a) * 0.24, -0.352, Math.sin(a) * 0.24); wheel.rotation.y = -a + Math.PI / 2;
  }
  const malletPiv = new THREE.Group(); malletPiv.position.set(0.1, TOP + 0.03, 0.1); frG.add(malletPiv);
  const mstick = own(K, "frame", new THREE.Mesh(cyl(0.0035, 0.2, 8), new THREE.MeshPhysicalMaterial({ color: 0xc99a5b, roughness: 0.5 })), malletPiv); mstick.rotation.x = Math.PI / 2 - 0.35; mstick.position.set(0, 0.03, 0.09);
  const mhead = own(K, "frame", new THREE.Mesh(new THREE.SphereGeometry(0.018, 16, 12), felt), malletPiv); mhead.position.set(0, 0, 0);

  const lb = [
    mkLabel25(K.root, "MALLET STRIKES OFF-CENTRE", "#fb7185", 0.12, 0.3, 0.05, 0.22),
    mkLabel25(K.root, "HEAD & BOWL AIR RESONATE", "#38bdf8", -0.05, 0.3, 0.05, 0.22),
    mkLabel25(K.root, "TOE DOWN ON THE PEDAL", "#f59e0b", 0.3, -0.24, 0.2, 0.2),
    mkLabel25(K.root, "SPRING BALANCES HEAD TENSION", "#22c55e", -0.34, -0.24, 0.05, 0.23),
    mkLabel25(K.root, "SPIDER PULLS THE RODS", "#a855f7", -0.33, -0.2, 0.1, 0.21),
    mkLabel25(K.root, "TIGHTER HEAD = HIGHER PITCH", "#fbbf24", 0.0, 0.3, 0.05, 0.23),
  ];

  const hud = makeTimpaniHud();
  const CAMS = [
    [[0.0, -0.08, 0.0], 0.5, [0.35, 0.45, 0.82]],
    [[0.0, -0.08, 0.0], 0.5, [0.3, 0.3, 0.9]],
    [[0.0, -0.1, 0.05], 0.52, [0.4, 0.3, 0.86]],
    [[-0.03, -0.12, 0.02], 0.52, [-0.45, 0.25, 0.86]],
    [[0.0, -0.1, 0.0], 0.52, [0.35, 0.1, 0.93]],
    [[0.0, -0.08, 0.0], 0.54, [-0.3, 0.4, 0.86]],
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
      malletPiv.rotation.x = -0.55 + S.strike * 0.55;
      // head vibration: mostly the first mode, damped after each strike
      const amp = S.vib * 0.012;
      for (let i = 0; i < headPos.count; i++) {
        const x = head0[i * 3], z = head0[i * 3 + 2], r = Math.min(1, Math.hypot(x, z) / (R + 0.004));
        headPos.array[i * 3 + 1] = amp * Math.cos(r * Math.PI / 2) * Math.sin(t * 38) * (1 - 0.4 * x / R);
      }
      headPos.needsUpdate = true;
      headGeo.computeVertexNormals();
      headWaves.forEach((w, i) => { const k = (t * 1.2 + i * 0.33) % 1; w.material.opacity = S.vib * (1 - k) * 0.8; w.scale.setScalar(1 + k * 4); });
      airRings.forEach((a, i) => { a.material.opacity = S.vib * (0.25 + 0.25 * Math.abs(Math.sin(t * 8 + i))); a.scale.setScalar(1 + 0.05 * Math.sin(t * 10 + i)); });
      const tens = S.tension;
      pedalPiv.rotation.x = -0.25 + tens * 0.5;
      foot.position.y = -0.27 - tens * 0.012 + (ph === 2 ? 0.004 * Math.abs(Math.sin(t * 3)) : 0);
      spider.position.y = -tens * 0.012;
      hoop.position.y = TOP + 0.006 - tens * 0.003;
      rods.forEach(({ rodM, nut }) => { rodM.position.y = TOP - 0.11 - tens * 0.006; nut.position.y = TOP + 0.008 - tens * 0.003; });
      spring.scale.y = 1 - tens * 0.12;
      springGlow.material.opacity = (ph === 3 ? 0.45 : 0.1) * (0.6 + 0.4 * tens);
      spiderGlow.material.opacity = ph === 4 ? 0.8 : 0.0;
      fine.rotation.z = ph === 5 ? t * 1.5 : 0;
      fadeLb25(lb, ph);
      hud.draw(p);
    },
  };
}


// ═══════════════════════════════════════════════════════════════════════════════
// #99 馬林巴木琴 Concert Marimba (arch-undercut rosewood bars, nodal suspension & closed resonators)
// ═══════════════════════════════════════════════════════════════════════════════
export function buildMarimba() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0.0, 0.0, 0); rootG.rotation.y = -0.25; rootG.scale.setScalar(1.1); K.root.add(rootG);

  const rosewood = new THREE.MeshPhysicalMaterial({ color: 0x6b2f1c, roughness: 0.32, clearcoat: 0.7 });
  const roseCut = new THREE.MeshPhysicalMaterial({ color: 0x7d3a24, roughness: 0.35, clearcoat: 0.6, transparent: true, opacity: 0.75, side: THREE.DoubleSide });
  const frameWood = new THREE.MeshPhysicalMaterial({ color: 0x2a1a12, roughness: 0.4, clearcoat: 0.5 });
  const alu = new THREE.MeshPhysicalMaterial({ color: 0xd3d7dd, metalness: 0.95, roughness: 0.3 });
  const aluCut = new THREE.MeshPhysicalMaterial({ color: 0xd3d7dd, metalness: 0.8, roughness: 0.35, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide });
  const cordMat = new THREE.MeshPhysicalMaterial({ color: 0x1c1c1c, roughness: 0.8 });
  const yarn = new THREE.MeshPhysicalMaterial({ color: 0x3b82f6, roughness: 0.95 });

  const NN = 12, BW = 0.046, GAP = 0.008;
  const barX = (i) => (i - (NN - 1) / 2) * (BW + GAP);
  const barLen = (i) => 0.30 - i * 0.011;          // long bass bars on the left
  const barTh = 0.011;
  const YB = 0.1;                                    // top of the bars
  const barGeo = (len, arch) => {
    const pts = [[-len / 2, 0], [len / 2, 0], [len / 2, -barTh], [len * 0.36, -barTh]];
    for (let k = 0; k <= 16; k++) { const f = k / 16; const x = len * 0.36 - f * len * 0.72; pts.push([x, -barTh + arch * Math.sin(f * Math.PI)]); }
    pts.push([-len * 0.36, -barTh], [-len / 2, -barTh]);
    const s = polyShape(pts.map(([x, y]) => [x, y]));
    const g = new THREE.ExtrudeGeometry(s, { depth: BW - 0.006, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelSegments: 1 });
    g.translate(0, 0, -(BW - 0.006) / 2); return g;
  };

  // ── 1. naturalBars: lower row of rosewood bars (like piano white keys) ──
  const nbG = K.group("naturalBars"); rootG.add(nbG);
  const bars = [];
  for (let i = 0; i < NN; i++) {
    const len = barLen(i), arch = len * 0.022;
    const m = own(K, "naturalBars", new THREE.Mesh(barGeo(len, arch), i === 4 ? roseCut : rosewood), nbG);
    m.rotation.y = Math.PI / 2; // length along z (front-back)
    m.position.set(barX(i), YB, 0.02);
    bars.push({ m, x: barX(i), len, row: 0 });
  }

  // ── 2. accidentalBars: upper row of shorter bars behind (like black keys) ──
  const abG = K.group("accidentalBars"); rootG.add(abG);
  const acc = [];
  for (let i = 0; i < NN - 1; i++) {
    if (i % 7 === 2 || i % 7 === 6) continue;
    const len = barLen(i) * 0.9;
    const m = own(K, "accidentalBars", new THREE.Mesh(barGeo(len, len * 0.02), rosewood), abG);
    m.rotation.y = Math.PI / 2; m.position.set(barX(i) + (BW + GAP) / 2, YB + 0.05, -0.1);
    acc.push({ m, x: barX(i), len });
  }

  // ── 3. nodalCord: cords threaded through the bars at their vibration nodes ──
  const ncG = K.group("nodalCord"); rootG.add(ncG);
  const NODE = 0.224;
  const cordLine = (z, y, x0, x1) => { const c = own(K, "nodalCord", new THREE.Mesh(cyl(0.0022, x1 - x0, 8), cordMat), ncG); c.rotation.z = Math.PI / 2; c.position.set((x0 + x1) / 2, y, z); };
  const XL0 = barX(0) - 0.04, XL1 = barX(NN - 1) + 0.04;
  // node positions along each bar: ±0.224 L from centre
  const nodePins = [];
  for (let i = 0; i < NN; i++) {
    const L = barLen(i);
    [-1, 1].forEach((s) => {
      const z = 0.02 + s * NODE * L;
      const pin = own(K, "nodalCord", new THREE.Mesh(cyl(0.003, 0.03, 8), K.mat("nodalCord", "brass")), ncG); pin.position.set(barX(i), YB - 0.004, z);
      nodePins.push(pin);
      // spacer between neighbouring bars
      const sp = own(K, "nodalCord", new THREE.Mesh(cyl(0.0045, GAP + 0.004, 8), K.mat("nodalCord", "dark")), ncG); sp.rotation.z = Math.PI / 2; sp.position.set(barX(i) + (BW + GAP) / 2, YB - barTh / 2, z);
    });
  }
  // cords run front-to-back? No: the suspension cord runs along the keyboard (x) at the node lines; draw them along x
  const nodeZ = (sg) => 0.02 + sg * NODE * 0.25;
  [-1, 1].forEach((sg) => cordLine(nodeZ(sg), YB - barTh / 2, XL0, XL1));
  [-1, 1].forEach((sg) => cordLine(-0.1 + sg * NODE * 0.17, YB + 0.05 - barTh / 2, XL0, XL1));

  // ── 8. cordPosts: brass posts at both ends that anchor and tension the suspension cords ──
  const cpG = K.group("cordPosts"); rootG.add(cpG);
  [-1, 1].forEach((s) => {
    const x = s < 0 ? XL0 : XL1;
    [-1, 1].forEach((sg) => {
      const post = own(K, "cordPosts", new THREE.Mesh(cyl(0.004, 0.04, 10), K.mat("cordPosts", "brass")), cpG); post.position.set(x, YB - 0.03, nodeZ(sg));
      const post2 = own(K, "cordPosts", new THREE.Mesh(cyl(0.004, 0.08, 10), K.mat("cordPosts", "brass")), cpG); post2.position.set(x, YB + 0.0, -0.1 + sg * NODE * 0.17);
      const knob = own(K, "cordPosts", new THREE.Mesh(cyl(0.007, 0.008, 12), K.mat("cordPosts", "brass")), cpG); knob.position.set(x, YB - 0.008, nodeZ(sg));
    });
  });
  const nodeGlow = [];
  for (let i = 0; i < 2; i++) { const g = glow(ncG, new THREE.SphereGeometry(0.006, 10, 10), 0x22c55e, 0); nodeGlow.push(g); }

  // ── 4. resonators: aluminium closed tubes hanging under each bar ──
  const rsG = K.group("resonators"); rootG.add(rsG);
  const res = [];
  for (let i = 0; i < NN; i++) {
    const len = 0.46 - i * 0.026, r = 0.017 - i * 0.0004;
    const tp = own(K, "resonators", new THREE.Mesh(cyl(r, len, 18, r, true), i === 4 ? aluCut : alu), rsG);
    tp.position.set(barX(i), YB - 0.05 - len / 2, 0.02);
    res.push({ tp, len, x: barX(i), r });
  }
  const resGlow = [];
  for (let i = 0; i < NN; i++) { const g = glow(rsG, new THREE.CylinderGeometry(res[i].r * 0.7, res[i].r * 0.7, res[i].len * 0.9, 12, 1, true), 0x38bdf8, 0); g.position.copy(res[i].tp.position); resGlow.push(g); }

  // ── 5. resonatorPlugs: closed bottoms and tuning stoppers ──
  const rpG = K.group("resonatorPlugs"); rootG.add(rpG);
  const plugs = [];
  for (let i = 0; i < NN; i++) {
    const pl = own(K, "resonatorPlugs", new THREE.Mesh(cyl(res[i].r - 0.001, 0.012, 18), K.mat("resonatorPlugs", "dark")), rpG);
    pl.position.set(barX(i), YB - 0.05 - res[i].len + 0.004, 0.02);
    const cap = own(K, "resonatorPlugs", new THREE.Mesh(cyl(res[i].r + 0.001, 0.004, 18), alu), rpG); cap.position.set(barX(i), YB - 0.05 - res[i].len - 0.004, 0.02);
    plugs.push(pl);
  }

  // ── 6. frame: rails, end cheeks and support legs with wheels ──
  const frG = K.group("frame"); rootG.add(frG);
  [-1, 1].forEach((s) => {
    const cheek = own(K, "frame", new THREE.Mesh(rbox(0.03, 0.1, 0.42, 0.006), frameWood), frG); cheek.position.set(s * (barX(NN - 1) + 0.06), YB - 0.02, -0.02);
  });
  [0.2, -0.16].forEach((z) => { const rail = own(K, "frame", new THREE.Mesh(box(barX(NN - 1) * 2 + 0.14, 0.02, 0.02), frameWood), frG); rail.position.set(0, YB - 0.035, z); });
  [-0.12].forEach((z) => { const rail = own(K, "frame", new THREE.Mesh(box(barX(NN - 1) * 2 + 0.14, 0.018, 0.018), frameWood), frG); rail.position.set(0, YB + 0.02, z - 0.02); });
  [-1, 1].forEach((s) => {
    const legX = s * (barX(NN - 1) + 0.05);
    const post = own(K, "frame", new THREE.Mesh(box(0.025, 0.5, 0.025), frameWood), frG); post.position.set(legX, YB - 0.32, -0.02);
    [-1, 1].forEach((q) => { rod(frG, K, "frame", [legX, YB - 0.5, -0.02], [legX, YB - 0.56, -0.02 + q * 0.16], 0.011, frameWood, 8);
      const w = own(K, "frame", new THREE.Mesh(cyl(0.022, 0.012, 16), K.mat("frame", "black")), frG); w.rotation.z = Math.PI / 2; w.position.set(legX, YB - 0.57, -0.02 + q * 0.16); });
  });
  const stretcher = own(K, "frame", new THREE.Mesh(box(barX(NN - 1) * 2 + 0.1, 0.02, 0.02), frameWood), frG); stretcher.position.set(0, YB - 0.44, -0.02);

  // ── 7. mallets: yarn-wrapped heads on rattan shafts ──
  const mlG = K.group("mallets"); rootG.add(mlG);
  const mallets = [];
  [-1, 1].forEach((s, k) => {
    const piv = new THREE.Group(); piv.position.set(barX(4) + s * 0.06, YB + 0.14, 0.12); mlG.add(piv);
    const shaft = own(K, "mallets", new THREE.Mesh(cyl(0.003, 0.22, 8), new THREE.MeshPhysicalMaterial({ color: 0xd9b77a, roughness: 0.5 })), piv); shaft.rotation.x = 0.9; shaft.position.set(0, 0.05, 0.08);
    const hd = own(K, "mallets", new THREE.Mesh(new THREE.SphereGeometry(0.016, 16, 12), k ? yarn : new THREE.MeshPhysicalMaterial({ color: 0xef4444, roughness: 0.95 })), piv); hd.position.set(0, -0.02, 0.0);
    mallets.push(piv);
  });

  const lb = [
    mkLabel25(K.root, "MALLET STRIKES THE BAR", "#fb7185", 0.0, 0.32, 0.1, 0.21),
    mkLabel25(K.root, "BAR BENDS · NODES STAY STILL", "#22c55e", -0.05, 0.32, 0.1, 0.23),
    mkLabel25(K.root, "ARCH UNDERCUT TUNES OVERTONES", "#f59e0b", 0.05, 0.3, 0.1, 0.24),
    mkLabel25(K.root, "CORD THROUGH THE NODES", "#a855f7", -0.1, 0.3, 0.1, 0.21),
    mkLabel25(K.root, "CLOSED RESONATOR AMPLIFIES", "#38bdf8", 0.08, -0.1, 0.12, 0.23),
    mkLabel25(K.root, "TWO ROWS · SHARPS ON TOP", "#fbbf24", 0.0, 0.34, 0.05, 0.22),
  ];

  const hud = makeMarimbaHud();
  const CAMS = [
    [[0.0, -0.12, 0.0], 0.68, [0.3, 0.5, 0.82]],
    [[-0.05, 0.0, 0.0], 0.6, [0.2, 0.45, 0.87]],
    [[0.0, 0.04, 0.0], 0.56, [0.05, 0.1, 0.99]],
    [[-0.05, 0.0, 0.0], 0.58, [0.35, 0.6, 0.72]],
    [[0.02, -0.12, 0.0], 0.66, [0.25, 0.15, 0.96]],
    [[0.0, -0.12, 0.0], 0.7, [-0.25, 0.5, 0.83]],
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
      mallets.forEach((pv, k) => { pv.rotation.x = -0.5 + (k === 0 ? S.strike : S.strike2) * 0.5; });
      bars.forEach((b, i) => {
        const act = i === S.bar ? S.vib : 0;
        b.m.scale.y = 1 + act * 0.08 * Math.sin(t * 30);
        b.m.position.y = YB + act * 0.004 * Math.sin(t * 30);
      });
      acc.forEach((b) => { b.m.position.y = YB + 0.05 + (ph === 5 ? S.vib2 * 0.004 * Math.sin(t * 34) : 0); });
      nodeGlow.forEach((g, k) => { const L = barLen(S.bar); g.position.set(barX(S.bar), YB - barTh / 2, 0.02 + (k ? 1 : -1) * NODE * L); g.material.opacity = (ph === 1 || ph === 3) ? 0.9 : 0; });
      resGlow.forEach((g, i) => { g.material.opacity = i === S.bar ? S.res * (0.35 + 0.25 * Math.abs(Math.sin(t * 12))) : 0; });
      plugs.forEach((pl, i) => { pl.position.y = YB - 0.05 - res[i].len + 0.004 + (i === S.bar && ph === 4 ? 0.004 * Math.sin(t * 4) : 0); });
      fadeLb25(lb, ph);
      hud.draw(p);
    },
  };
}


// ═══════════════════════════════════════════════════════════════════════════════
// #100 機械節拍器 Mechanical Metronome (mainspring escapement, inverted pendulum sliding weight & tick-tock)
// ═══════════════════════════════════════════════════════════════════════════════
export function buildMetronome() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0.0, -0.26, 0); rootG.scale.setScalar(1.2); K.root.add(rootG);

  const wood = new THREE.MeshPhysicalMaterial({ color: 0x6b3a1e, roughness: 0.35, clearcoat: 0.7 });
  const woodIn = new THREE.MeshPhysicalMaterial({ color: 0xd8b98a, roughness: 0.6 });
  const glassFront = new THREE.MeshPhysicalMaterial({ color: 0xdfe9f5, roughness: 0.08, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide });
  const brassM = new THREE.MeshPhysicalMaterial({ color: 0xd6a94e, metalness: 1, roughness: 0.28 });
  const scaleMat = new THREE.MeshPhysicalMaterial({ color: 0xf4efe2, roughness: 0.6 });

  const BW = 0.30, BD = 0.17, BH = 0.05, TOPW = 0.07, TOPD = 0.06, H = 0.5;
  const halfW = (y) => BW / 2 - (BW / 2 - TOPW / 2) * (y / H);

  // ── 1. case: pyramid wooden case; the front is a tinted see-through panel (cutaway) ──
  const csG = K.group("case"); rootG.add(csG);
  own(K, "case", new THREE.Mesh(box(BW + 0.04, BH, BD + 0.04), wood), csG).position.set(0, BH / 2, 0);
  const sideGlass = new THREE.MeshPhysicalMaterial({ color: 0x8a5430, roughness: 0.35, clearcoat: 0.6, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide });
  const frontGlass = new THREE.MeshPhysicalMaterial({ color: 0xcfe3f5, roughness: 0.08, transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide });
  // trapezoid panel in the XY plane (width along x), leaning about the x axis
  const trapXY = (w0, w1, len, th) => new THREE.ExtrudeGeometry(polyShape([[-w0 / 2, 0], [w0 / 2, 0], [w1 / 2, len], [-w1 / 2, len]]), { depth: th, bevelEnabled: false });
  const leanB = Math.atan2((BD - TOPD) / 2, H);
  const backLen = Math.hypot(H, (BD - TOPD) / 2);
  const back = own(K, "case", new THREE.Mesh(trapXY(BW, TOPW, backLen, 0.012), wood), csG);
  back.rotation.x = leanB; back.position.set(0, BH, -BD / 2);
  const front = own(K, "case", new THREE.Mesh(trapXY(BW, TOPW, backLen, 0.006), frontGlass), csG);
  front.rotation.x = -leanB; front.position.set(0, BH, BD / 2 - 0.006);
  // frame strips on the front panel edges (wooden border)
  // side panels: trapezoid in the ZY plane, leaning inward about z
  const trapZY = (d0, d1, len, th) => { const g = new THREE.ExtrudeGeometry(polyShape([[-d0 / 2, 0], [d0 / 2, 0], [d1 / 2, len], [-d1 / 2, len]]), { depth: th, bevelEnabled: false }); g.rotateY(Math.PI / 2); return g; };
  const leanS = Math.atan2((BW - TOPW) / 2, H);
  const sideLen = Math.hypot(H, (BW - TOPW) / 2);
  [-1, 1].forEach((sg) => {
    const side = own(K, "case", new THREE.Mesh(trapZY(BD, TOPD, sideLen, 0.012), sg > 0 ? wood : sideGlass), csG);
    side.rotation.z = sg * leanS; side.position.set(sg * BW / 2 - (sg > 0 ? 0.012 : 0), BH, 0);
  });
  const top = own(K, "case", new THREE.Mesh(box(TOPW + 0.02, 0.014, TOPD + 0.02), wood), csG); top.position.set(0, BH + H + 0.007, 0);
  // inner back plate (light wood) behind the movement
  const inner = own(K, "case", new THREE.Mesh(trapXY(BW - 0.06, TOPW - 0.01, backLen - 0.03, 0.003), woodIn), csG); inner.rotation.x = leanB; inner.position.set(0, BH + 0.005, -BD / 2 + 0.016);

  // ── 2. mainspring: coiled spring in a barrel, wound by a key ──
  const msG = K.group("mainspring"); rootG.add(msG);
  const SX = -0.045, SY = BH + 0.1, SZ = -0.03;
  const barrel = new THREE.Group(); barrel.position.set(SX, SY, SZ); msG.add(barrel);
  own(K, "mainspring", new THREE.Mesh(cyl(0.04, 0.022, 36, 0.04, true), brassM), barrel).rotation.x = Math.PI / 2;
  const sprPts = [];
  for (let i = 0; i <= 120; i++) { const f = i / 120, a = f * TAU * 4.5, r = 0.006 + f * 0.031; sprPts.push([Math.cos(a) * r, Math.sin(a) * r, 0.0125]); }
  own(K, "mainspring", new THREE.Mesh(tube(sprPts, 0.0016, 160), K.mat("mainspring", "dark")), barrel);
  const barrelGear = own(K, "mainspring", new THREE.Mesh(gear(40, 0.0028, 0.005, { hole: 0.004 }), brassM), barrel); barrelGear.position.z = -0.014;
  own(K, "mainspring", new THREE.Mesh(cyl(0.004, 0.05, 10), K.mat("mainspring", "steel")), msG).rotation.x = Math.PI / 2;
  K.parts.mainspring.meshes[K.parts.mainspring.meshes.length - 1].position.set(SX, SY, SZ);
  const springGlow = glow(barrel, new THREE.TorusGeometry(0.043, 0.003, 6, 36), 0xf59e0b, 0); springGlow.position.z = 0.014;

  // ── 8. windingKey: butterfly key at the back ──
  const wkG = K.group("windingKey"); rootG.add(wkG);
  const keySpin = new THREE.Group(); keySpin.position.set(SX, SY, -BD / 2 - 0.005); wkG.add(keySpin);
  const ksh = own(K, "windingKey", new THREE.Mesh(cyl(0.005, 0.03, 10), K.mat("windingKey", "steel")), keySpin); ksh.rotation.x = Math.PI / 2;
  [-1, 1].forEach((s) => { const wing = own(K, "windingKey", new THREE.Mesh(new THREE.TorusGeometry(0.013, 0.0035, 8, 20), brassM), keySpin); wing.position.set(s * 0.014, 0, -0.018); });
  own(K, "windingKey", new THREE.Mesh(box(0.03, 0.006, 0.006), brassM), keySpin).position.set(0, 0, -0.018);

  // ── 3. escapeWheel: gear train and the toothed escape wheel ──
  const ewG = K.group("escapeWheel"); rootG.add(ewG);
  const midSpin = new THREE.Group(); midSpin.position.set(0.005, SY + 0.045, SZ - 0.006); ewG.add(midSpin);
  own(K, "escapeWheel", new THREE.Mesh(gear(30, 0.0028, 0.004, { hole: 0.003, windows: 4 }), brassM), midSpin);
  const escSpin = new THREE.Group(); escSpin.position.set(0.0, SY + 0.1, SZ + 0.004); ewG.add(escSpin);
  const escShape = new THREE.Shape();
  const TE = 30;
  for (let i = 0; i < TE; i++) {
    const a0 = (i / TE) * TAU, a1 = ((i + 0.55) / TE) * TAU, a2 = ((i + 0.7) / TE) * TAU;
    const p = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
    const q0 = p(a0, 0.03), q1 = p(a1, 0.03), q2 = p(a2, 0.04);
    if (i === 0) escShape.moveTo(...q0); else escShape.lineTo(...q0);
    escShape.lineTo(...q1); escShape.lineTo(...q2);
  }
  escShape.closePath();
  const hole = new THREE.Path(); hole.absarc(0, 0, 0.004, 0, TAU, true); escShape.holes.push(hole);
  own(K, "escapeWheel", new THREE.Mesh(extrude(escShape, 0.004), brassM), escSpin);
  for (let k = 0; k < 4; k++) { const sp = own(K, "escapeWheel", new THREE.Mesh(box(0.05, 0.003, 0.003), brassM), escSpin); sp.rotation.z = (k / 4) * TAU + 0.3; }
  const escPin = own(K, "escapeWheel", new THREE.Mesh(gear(8, 0.0028, 0.004, { hole: 0.002 }), brassM), escSpin); escPin.position.z = -0.008;
  [-0.0].forEach(() => {});
  [[SX, SY], [0.005, SY + 0.045], [0.0, SY + 0.1]].forEach(([x, y]) => { const a = own(K, "escapeWheel", new THREE.Mesh(cyl(0.0025, 0.05, 8), K.mat("escapeWheel", "steel")), ewG); a.rotation.x = Math.PI / 2; a.position.set(x, y, SZ); });

  // ── 4. pallets: anchor escapement with two pallet faces and the tick sound ──
  const plG = K.group("pallets"); rootG.add(plG);
  const PY = SY + 0.155;
  const anchor = new THREE.Group(); anchor.position.set(0.0, PY, SZ + 0.006); plG.add(anchor);
  own(K, "pallets", new THREE.Mesh(cyl(0.003, 0.012, 10), K.mat("pallets", "steel")), plG).rotation.x = Math.PI / 2;
  K.parts.pallets.meshes[K.parts.pallets.meshes.length - 1].position.set(0, PY, SZ + 0.006);
  [-1, 1].forEach((s) => {
    rod(anchor, K, "pallets", [0, 0, 0], [s * 0.03, -0.045, 0], 0.0025, brassM, 6);
    const pal = own(K, "pallets", new THREE.Mesh(box(0.007, 0.012, 0.006), K.mat("pallets", "steel")), anchor); pal.position.set(s * 0.031, -0.048, 0); pal.rotation.z = s * 0.5;
  });
  const tickGlow = [];
  [-1, 1].forEach((s) => { const g = glow(plG, new THREE.RingGeometry(0.008, 0.011, 20), 0xfb7185, 0); g.position.set(s * 0.032, PY - 0.05, SZ + 0.012); tickGlow.push(g); });

  // ── 5. pendulumRod: inverted pendulum rod, pivoted low, swinging side to side ──
  const prG = K.group("pendulumRod"); rootG.add(prG);
  const rodPiv = new THREE.Group(); rodPiv.position.set(0.0, PY, SZ + 0.02); prG.add(rodPiv);
  const rodM = own(K, "pendulumRod", new THREE.Mesh(box(0.004, 0.36, 0.0018), K.mat("pendulumRod", "steel")), rodPiv); rodM.position.y = 0.15;
  const lowBob = own(K, "pendulumRod", new THREE.Mesh(cyl(0.011, 0.006, 20), brassM), rodPiv); lowBob.rotation.x = Math.PI / 2; lowBob.position.y = -0.035;
  const tip = own(K, "pendulumRod", new THREE.Mesh(cyl(0.0015, 0.02, 6), K.mat("pendulumRod", "steel")), rodPiv); tip.position.y = 0.335;
  // link from anchor to rod
  own(K, "pendulumRod", new THREE.Mesh(box(0.004, 0.03, 0.003), brassM), rodPiv).position.y = -0.012;

  // ── 6. slidingWeight: weight that slides up and down the rod ──
  const swG = K.group("slidingWeight"); rodPiv.add(swG);
  const weight = own(K, "slidingWeight", new THREE.Mesh(rbox(0.034, 0.026, 0.012, 0.004), brassM), swG); weight.position.y = 0.12;
  const wslot = own(K, "slidingWeight", new THREE.Mesh(box(0.006, 0.028, 0.013), K.mat("slidingWeight", "dark")), swG); wslot.position.y = 0.12;
  const wGlow = glow(swG, new THREE.BoxGeometry(0.04, 0.032, 0.016), 0x22c55e, 0); wGlow.position.y = 0.12;

  // ── 7. tempoScale: numbered tempo plate behind the rod ──
  const tsG = K.group("tempoScale"); rootG.add(tsG);
  const plateC = document.createElement("canvas"); plateC.width = 128; plateC.height = 512; const pg = plateC.getContext("2d");
  pg.fillStyle = "#f4efe2"; pg.fillRect(0, 0, 128, 512);
  pg.fillStyle = "#2a1a12"; pg.strokeStyle = "#2a1a12"; pg.font = "bold 26px system-ui, sans-serif"; pg.textAlign = "center";
  const TEMPOS = [208, 184, 160, 144, 126, 112, 100, 88, 76, 66, 56, 48, 40];
  TEMPOS.forEach((v, i) => { const y = 24 + i * 37; pg.fillRect(8, y, 26, 2); pg.fillRect(94, y, 26, 2); pg.fillText(String(v), 64, y + 9); });
  const plateTex = new THREE.CanvasTexture(plateC); plateTex.colorSpace = THREE.SRGBColorSpace;
  const plate = own(K, "tempoScale", new THREE.Mesh(box(0.05, 0.3, 0.003), new THREE.MeshPhysicalMaterial({ map: plateTex, roughness: 0.6 })), tsG);
  plate.position.set(0, PY + 0.17, SZ + 0.012);
  const scaleGlow = glow(tsG, new THREE.PlaneGeometry(0.056, 0.306), 0xfbbf24, 0); scaleGlow.position.set(0, PY + 0.17, SZ + 0.0145);

  const lb = [
    mkLabel25(K.root, "WIND THE KEY · SPRING STORES ENERGY", "#f59e0b", -0.18, 0.5, 0.05, 0.24),
    mkLabel25(K.root, "GEARS DRIVE THE ESCAPE WHEEL", "#fb923c", -0.05, 0.52, 0.05, 0.23),
    mkLabel25(K.root, "PALLETS LOCK & RELEASE · TICK", "#fb7185", 0.14, 0.46, 0.05, 0.23),
    mkLabel25(K.root, "INVERTED PENDULUM SWINGS", "#38bdf8", 0.12, 0.56, 0.05, 0.22),
    mkLabel25(K.root, "WEIGHT UP = SLOWER", "#22c55e", -0.14, 0.58, 0.05, 0.2),
    mkLabel25(K.root, "STEADY TICK-TOCK TEMPO", "#fbbf24", 0.0, 0.6, 0.05, 0.21),
  ];

  const hud = makeMetronomeHud();
  const CAMS = [
    [[-0.02, 0.2, 0.0], 0.54, [-0.3, 0.25, 0.92]],
    [[-0.02, 0.18, 0.0], 0.5, [0.1, 0.2, 0.97]],
    [[0.0, 0.18, 0.0], 0.48, [0.15, 0.2, 0.97]],
    [[0.0, 0.22, 0.0], 0.52, [-0.1, 0.2, 0.97]],
    [[0.0, 0.24, 0.0], 0.5, [0.1, 0.15, 0.98]],
    [[0.0, 0.2, 0.0], 0.56, [0.25, 0.3, 0.92]],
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
      keySpin.rotation.z = S.wind * t * 2.0;
      barrel.rotation.z = -S.run * t * 0.25;
      midSpin.rotation.z = S.run * t * 0.6;
      const beat = S.run * t * S.rate * Math.PI; // half-swings
      const sw = Math.sin(beat);
      escSpin.rotation.z = S.run * Math.floor(beat / Math.PI) * (TAU / TE) * 0.5 + S.run * 0.0;
      anchor.rotation.z = sw * 0.12;
      rodPiv.rotation.z = sw * S.amp;
      const wy = 0.08 + (1 - S.weightPos) * 0.2;
      weight.position.y = wy; wslot.position.y = wy; wGlow.position.y = wy;
      wGlow.material.opacity = ph === 4 ? 0.5 : 0;
      springGlow.material.opacity = ph === 0 ? 0.5 + 0.4 * Math.abs(Math.sin(t * 3)) : 0.1;
      const side = Math.cos(beat) > 0 ? 0 : 1;
      tickGlow.forEach((g, i) => { const near = Math.abs(sw) > 0.92 && i === side; g.material.opacity = S.run * (near ? 0.9 : 0.0); g.scale.setScalar(near ? 1.4 : 1); });
      scaleGlow.material.opacity = ph === 4 || ph === 5 ? 0.25 : 0;
          fadeLb25(lb, ph);
      hud.draw(p);
    },
  };
}
