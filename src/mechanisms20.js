import * as THREE from "three";
import { Kit, cyl, box, rbox, tube, lathe, helix, gear, extrude, sm, TAU } from "./mechanisms.js";
import {
  MBOX_T, MBOX_STEPS, musicBoxState, GUITAR_T, GUITAR_STEPS, guitarState, VIOLIN_T, VIOLIN_STEPS, violinState,
  makeMusicBoxHud, makeGuitarHud, makeViolinHud,
} from "./medviz.js";

function mkLabel20(parent, text, color, x, y, z, w = 0.22) {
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
const fadeLb20 = (arr, ph) => arr.forEach((l, i) => {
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

// ═══════════════════════════════════════════════════════════════════════════════
// #83 機械音樂盒 Mechanical Music Box (pinned cylinder & tuned steel comb)
// ═══════════════════════════════════════════════════════════════════════════════
export function buildMusicBox() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0, -0.03, 0); K.root.add(rootG);

  const woodOut = new THREE.MeshPhysicalMaterial({ color: 0x7a3f1d, roughness: 0.35, clearcoat: 0.7 });
  const woodIn = new THREE.MeshPhysicalMaterial({ color: 0xc9955a, roughness: 0.65 });
  const boxCut = new THREE.MeshPhysicalMaterial({ color: 0x9a5a2c, roughness: 0.35, transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide, clearcoat: 0.6 });
  const zincMat = new THREE.MeshPhysicalMaterial({ color: 0x8e9299, metalness: 0.75, roughness: 0.55 });
  const steelTooth = new THREE.MeshPhysicalMaterial({ color: 0xcfd6de, metalness: 0.95, roughness: 0.28 });
  const springMat = new THREE.MeshPhysicalMaterial({ color: 0x4b5563, metalness: 0.9, roughness: 0.35 });

  // ── 8. resonanceBox: wooden case, open top, translucent front & lid ──
  const rbG = K.group("resonanceBox"); rootG.add(rbG);
  const BW = 0.62, BD = 0.36, BH = 0.17, WT = 0.012;
  own(K, "resonanceBox", new THREE.Mesh(box(BW, WT, BD), woodOut), rbG).position.set(0, WT / 2, 0);
  own(K, "resonanceBox", new THREE.Mesh(box(BW, BH, WT), woodOut), rbG).position.set(0, BH / 2, -BD / 2 + WT / 2);
  [-1, 1].forEach((s) => own(K, "resonanceBox", new THREE.Mesh(box(WT, BH, BD), woodOut), rbG).position.set(s * (BW / 2 - WT / 2), BH / 2, 0));
  own(K, "resonanceBox", new THREE.Mesh(box(BW, BH, WT), boxCut), rbG).position.set(0, BH / 2, BD / 2 - WT / 2);
  // inner lining
  own(K, "resonanceBox", new THREE.Mesh(box(BW - 2 * WT, 0.002, BD - 2 * WT), woodIn), rbG).position.set(0, WT + 0.001, 0);
  // open lid hinged at the back, tilted up
  const lidP = new THREE.Group(); lidP.position.set(0, BH, -BD / 2 + WT / 2); lidP.rotation.x = -1.95; rbG.add(lidP);
  own(K, "resonanceBox", new THREE.Mesh(box(BW, WT, BD), boxCut), lidP).position.set(0, WT / 2, BD / 2);
  [-0.2, 0.2].forEach((x) => { const h = own(K, "resonanceBox", new THREE.Mesh(cyl(0.005, 0.04, 10), K.mat("resonanceBox", "brass")), rbG); h.rotation.z = Math.PI / 2; h.position.set(x, BH, -BD / 2 + WT / 2); });
  // sound waves radiating from the box (step 6)
  const boxWaves = [];
  for (let i = 0; i < 3; i++) { const w = glow(rbG, new THREE.RingGeometry(0.06 + i * 0.0, 0.066, 40), 0xfbbf24, 0); w.rotation.x = -Math.PI / 2; w.position.set(0, BH + 0.03 + i * 0.001, 0.02); boxWaves.push(w); }

  // ── 6. bedplate: cast zinc base with mounting posts ──
  const bpG = K.group("bedplate"); rootG.add(bpG);
  own(K, "bedplate", new THREE.Mesh(rbox(0.54, 0.30, 0.010, 0.012), zincMat), bpG).rotation.x = Math.PI / 2;
  K.parts.bedplate.meshes[K.parts.bedplate.meshes.length - 1].position.set(0, 0.019, 0);
  [[-0.25, -0.13], [0.25, -0.13], [-0.25, 0.13], [0.25, 0.13]].forEach(([x, z]) => own(K, "bedplate", new THREE.Mesh(cyl(0.006, 0.008, 10), K.mat("bedplate", "steel")), bpG).position.set(x, 0.014, z));
  const bpGlow = glow(bpG, new THREE.PlaneGeometry(0.53, 0.29), 0xfbbf24, 0); bpGlow.rotation.x = -Math.PI / 2; bpGlow.position.set(0, 0.0245, 0);

  // ── 1. mainspring: barrel + coiled spring + winding key ──
  const msG = K.group("mainspring"); rootG.add(msG);
  const BX = -0.19, BZ = -0.055, BY = 0.058;
  const barrelSpin = new THREE.Group(); barrelSpin.position.set(BX, BY, BZ); msG.add(barrelSpin);
  own(K, "mainspring", new THREE.Mesh(cyl(0.056, 0.056, 40, 0.056, true), K.mat("mainspring", "brass")), barrelSpin);
  // see-through barrel wall look: keep solid brass but add lid ring
  const barrelTop = own(K, "mainspring", new THREE.Mesh(cyl(0.058, 0.005, 40), K.mat("mainspring", "brass")), barrelSpin); barrelTop.position.y = 0.030;
  // flat spiral spring on top of the barrel lid (visible coil) — drawn as a spiral tube
  const sprPts = [];
  for (let i = 0; i <= 120; i++) { const f = i / 120, a = f * TAU * 4.2, r = 0.008 + f * 0.042; sprPts.push([Math.cos(a) * r, 0.0345, Math.sin(a) * r]); }
  const spring = own(K, "mainspring", new THREE.Mesh(tube(sprPts, 0.0022, 160), springMat), barrelSpin);
  // barrel gear (large wheel on the arbor under the barrel)
  const barrelGear = own(K, "mainspring", new THREE.Mesh(gear(48, 0.0032, 0.008, { hole: 0.006 }), K.mat("mainspring", "brass")), barrelSpin);
  barrelGear.rotation.x = Math.PI / 2; barrelGear.position.y = -0.031;
  // arbor
  own(K, "mainspring", new THREE.Mesh(cyl(0.006, 0.075, 12), K.mat("mainspring", "steel")), msG).position.set(BX, BY, BZ);
  // winding key: shaft out through the left wall + butterfly bow
  const keySpin = new THREE.Group(); keySpin.position.set(BX, BY, BZ); msG.add(keySpin);
  const kshaft = own(K, "mainspring", new THREE.Mesh(cyl(0.005, 0.15, 12), K.mat("mainspring", "steel")), keySpin); kshaft.rotation.z = Math.PI / 2; kshaft.position.x = -0.075;
  own(K, "mainspring", new THREE.Mesh(cyl(0.008, 0.012, 12), K.mat("mainspring", "brass")), keySpin).rotation.z = Math.PI / 2;
  const bow = new THREE.Group(); bow.position.x = -0.155; keySpin.add(bow);
  own(K, "mainspring", new THREE.Mesh(cyl(0.007, 0.02, 12), K.mat("mainspring", "brass")), bow).rotation.z = Math.PI / 2;
  [-1, 1].forEach((s) => { const wing = own(K, "mainspring", new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.004, 8, 24), K.mat("mainspring", "brass")), bow); wing.position.y = s * 0.022; wing.rotation.y = Math.PI / 2; });
  const windGlow = glow(msG, new THREE.TorusGeometry(0.06, 0.003, 8, 40), 0xf59e0b, 0); windGlow.rotation.y = Math.PI / 2; windGlow.position.set(BX - 0.155, BY, BZ);

  // ── 2. gearTrain: intermediate wheel + pinion, worm drive to cylinder ──
  const gtG = K.group("gearTrain"); rootG.add(gtG);
  const IX = -0.075, IZ = -0.07;
  const interSpin = new THREE.Group(); interSpin.position.set(IX, 0.03, IZ); gtG.add(interSpin);
  const g2 = own(K, "gearTrain", new THREE.Mesh(gear(30, 0.0032, 0.007, { hole: 0.004, windows: 4 }), K.mat("gearTrain", "brass")), interSpin); g2.rotation.x = Math.PI / 2;
  const p2 = own(K, "gearTrain", new THREE.Mesh(gear(12, 0.0032, 0.008, { hole: 0.004 }), K.mat("gearTrain", "brass")), interSpin); p2.rotation.x = Math.PI / 2; p2.position.y = 0.012;
  own(K, "gearTrain", new THREE.Mesh(cyl(0.0035, 0.04, 10), K.mat("gearTrain", "steel")), gtG).position.set(IX, 0.04, IZ);
  // cylinder drive gear on the left end of the cylinder
  const CY = 0.066, CZ = 0.035;
  const cylGear = new THREE.Group(); cylGear.position.set(-0.112, CY, CZ); gtG.add(cylGear);
  const g3 = own(K, "gearTrain", new THREE.Mesh(gear(36, 0.0032, 0.007, { hole: 0.005, windows: 5 }), K.mat("gearTrain", "brass")), cylGear); g3.rotation.z = Math.PI / 2;
  // right-end worm wheel toward governor
  const wormWheel = new THREE.Group(); wormWheel.position.set(0.122, CY, CZ); gtG.add(wormWheel);
  const g4 = own(K, "gearTrain", new THREE.Mesh(gear(24, 0.0026, 0.006, { hole: 0.005 }), K.mat("gearTrain", "brass")), wormWheel); g4.rotation.z = Math.PI / 2;
  // bridge posts holding cylinder pivots
  [-0.118, 0.13].forEach((x) => { own(K, "gearTrain", new THREE.Mesh(box(0.008, 0.05, 0.012), K.mat("gearTrain", "brass")), gtG).position.set(x, 0.048, CZ); });

  // ── 3. pinCylinder: pinned brass cylinder ──
  const pcG = K.group("pinCylinder"); rootG.add(pcG);
  const cylSpin = new THREE.Group(); cylSpin.position.set(0, CY, CZ); pcG.add(cylSpin);
  const cylMesh = own(K, "pinCylinder", new THREE.Mesh(cyl(0.036, 0.215, 40), K.mat("pinCylinder", "brass")), cylSpin); cylMesh.rotation.z = Math.PI / 2;
  [-0.1075, 0.1075].forEach((x) => { const cap = own(K, "pinCylinder", new THREE.Mesh(cyl(0.038, 0.004, 40), K.mat("pinCylinder", "brass")), cylSpin); cap.rotation.z = Math.PI / 2; cap.position.x = x; });
  const NT = 18, pins = [];
  for (let i = 0; i < NT; i++) {
    const x = -0.094 + i * (0.188 / (NT - 1));
    const nP = 2 + (i % 3 === 0 ? 1 : 0);
    for (let k = 0; k < nP; k++) {
      const a = ((i * 0.37 + k / nP) % 1) * TAU;
      const pin = own(K, "pinCylinder", new THREE.Mesh(cyl(0.0018, 0.009, 6), K.mat("pinCylinder", "steel")), cylSpin);
      // radial pin in YZ plane
      pin.position.set(x, Math.cos(a) * 0.0395, Math.sin(a) * 0.0395);
      pin.rotation.x = a;
      pins.push({ mesh: pin, x, a, i });
    }
  }
  const shaft = own(K, "pinCylinder", new THREE.Mesh(cyl(0.004, 0.26, 10), K.mat("pinCylinder", "steel")), pcG); shaft.rotation.z = Math.PI / 2; shaft.position.set(0.005, CY, CZ);

  // ── 4. steelComb: graduated tuned teeth ──
  const scG = K.group("steelComb"); rootG.add(scG);
  own(K, "steelComb", new THREE.Mesh(box(0.215, 0.007, 0.05), steelTooth), scG).position.set(0, 0.0315, 0.128);
  [[-0.09], [0.09]].forEach(([x]) => own(K, "steelComb", new THREE.Mesh(cyl(0.004, 0.012, 10), K.mat("steelComb", "steel")), scG).position.set(x, 0.027, 0.14));
  const teeth = [];
  for (let i = 0; i < NT; i++) {
    const x = -0.094 + i * (0.188 / (NT - 1)), f = i / (NT - 1);
    const len = 0.088 - f * 0.036; // bass long ... treble short
    const piv = new THREE.Group(); piv.position.set(x, 0.0335, 0.106); scG.add(piv);
    const th = own(K, "steelComb", new THREE.Mesh(box(0.0075, 0.0022 - f * 0.0006, len), steelTooth), piv); th.position.z = -len / 2;
    // lead tuning weight under bass teeth
    if (i < 6) own(K, "steelComb", new THREE.Mesh(box(0.007, 0.006, 0.012), K.mat("steelComb", "dark")), piv).position.set(0, -0.0035, -len + 0.008);
    teeth.push({ piv, x, len, f, vib: 0, bend: 0 });
  }
  const noteGlows = teeth.map((t) => { const s = glow(scG, new THREE.SphereGeometry(0.006, 10, 10), t.f < 0.5 ? 0xf59e0b : 0x38bdf8, 0); s.position.set(t.x, 0.05, 0.106 - t.len); return s; });

  // ── 5. governor: endless screw + air-vane fly ──
  const gvG = K.group("governor"); rootG.add(gvG);
  const GX = 0.15, GZ = 0.035;
  own(K, "governor", new THREE.Mesh(box(0.03, 0.006, 0.018), K.mat("governor", "brass")), gvG).position.set(GX, 0.027, GZ);
  const govSpin = new THREE.Group(); govSpin.position.set(GX, 0.03, GZ); gvG.add(govSpin);
  own(K, "governor", new THREE.Mesh(cyl(0.0035, 0.10, 10), K.mat("governor", "steel")), govSpin).position.y = 0.05;
  const worm = own(K, "governor", new THREE.Mesh(helix(0.0075, 0.026, 5, 0.0022), K.mat("governor", "brass")), govSpin); worm.position.y = 0.024;
  [-1, 1].forEach((s) => { const v = own(K, "governor", new THREE.Mesh(rbox(0.034, 0.022, 0.0018, 0.002), K.mat("governor", "steel")), govSpin); v.position.set(s * 0.019, 0.086, 0); });
  own(K, "governor", new THREE.Mesh(cyl(0.006, 0.008, 12), K.mat("governor", "brass")), govSpin).position.y = 0.1;
  // top bracket
  own(K, "governor", new THREE.Mesh(box(0.008, 0.11, 0.008), K.mat("governor", "brass")), gvG).position.set(GX + 0.03, 0.075, GZ - 0.012);
  own(K, "governor", new THREE.Mesh(box(0.036, 0.005, 0.012), K.mat("governor", "brass")), gvG).position.set(GX + 0.015, 0.128, GZ - 0.006);
  const airRings = [];
  for (let i = 0; i < 2; i++) { const r = glow(gvG, new THREE.RingGeometry(0.04, 0.043, 32), 0xa5f3fc, 0); r.rotation.x = -Math.PI / 2; r.position.set(GX, 0.116 + i * 0.008, GZ); airRings.push(r); }

  // ── 7. brakeLever: start/stop lever with brake shoe on the governor ──
  const blG = K.group("brakeLever"); rootG.add(blG);
  const brakePiv = new THREE.Group(); brakePiv.position.set(0.235, 0.03, 0.10); blG.add(brakePiv);
  own(K, "brakeLever", new THREE.Mesh(cyl(0.004, 0.012, 10), K.mat("brakeLever", "brass")), blG).position.set(0.235, 0.03, 0.10);
  rod(brakePiv, K, "brakeLever", [0, 0, 0], [-0.07, 0.0, -0.055], 0.0028, K.mat("brakeLever", "steel"));
  own(K, "brakeLever", new THREE.Mesh(box(0.012, 0.008, 0.008), K.mat("brakeLever", "dark")), brakePiv).position.set(-0.072, 0, -0.057);
  rod(brakePiv, K, "brakeLever", [0, 0, 0], [0.02, 0.0, 0.035], 0.0028, K.mat("brakeLever", "brass"));
  own(K, "brakeLever", new THREE.Mesh(cyl(0.007, 0.008, 12), K.mat("brakeLever", "brass")), brakePiv).position.set(0.022, 0, 0.038);

  const lb = [
    mkLabel20(K.root, "WIND KEY · COIL SPRING", "#f59e0b", -0.2, 0.2, 0.0, 0.22),
    mkLabel20(K.root, "GEAR TRAIN · STEADY TEMPO", "#fb923c", -0.08, 0.2, 0.0, 0.22),
    mkLabel20(K.root, "AIR-VANE GOVERNOR", "#a5f3fc", 0.15, 0.22, 0.0, 0.20),
    mkLabel20(K.root, "PINS LIFT COMB TEETH", "#ef4444", 0.0, 0.21, 0.0, 0.22),
    mkLabel20(K.root, "TEETH SNAP · RING AT PITCH", "#38bdf8", 0.0, 0.21, 0.04, 0.22),
    mkLabel20(K.root, "BEDPLATE → WOODEN BOX", "#22c55e", 0.0, 0.24, 0.02, 0.22),
  ];

  const hud = makeMusicBoxHud();
  const CAMS = [
    [[-0.17, 0.05, -0.02], 0.27, [-0.6, 0.42, 0.68]],
    [[-0.1, 0.04, -0.02], 0.24, [0.15, 0.75, 0.65]],
    [[0.14, 0.07, 0.03], 0.14, [0.45, 0.45, 0.77]],
    [[0.0, 0.05, 0.07], 0.17, [0.25, 0.55, 0.8]],
    [[0.0, 0.05, 0.07], 0.18, [-0.3, 0.6, 0.75]],
    [[0.0, 0.06, 0.0], 0.36, [0.3, 0.5, 0.81]],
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
      barrelSpin.rotation.y = t * 0.25 * S.run;
      spring.scale.set(1 - 0.12 * S.wind, 1, 1 - 0.12 * S.wind);
      const ca = t * 0.9 * S.run;
      cylSpin.rotation.x = ca; cylGear.rotation.x = ca; wormWheel.rotation.x = ca;
      interSpin.rotation.y = -t * 1.6 * S.run;
      govSpin.rotation.y = t * 22 * S.gov * (1 - S.brake);
      airRings.forEach((r, i) => { const k = (t * 1.5 + i * 0.5) % 1; r.material.opacity = S.gov * (1 - k) * 0.6; r.scale.setScalar(1 + k * 0.5); });
      brakePiv.rotation.y = -0.35 * (1 - S.brake);
      windGlow.material.opacity = ph === 0 ? 0.4 + 0.3 * Math.sin(t * 6) : 0;
      // pins pluck teeth: tooth i is lifted when a pin of that track passes the contact angle (front, a≈0 -> facing +z toward comb... use facing -z? comb is at +z)
      teeth.forEach((th, i) => {
        let lift = 0, strike = 0;
        if (S.run > 0.05) {
          for (const pn of pins) {
            if (pn.i !== i) continue;
            // world angle of pin: a + ca
            let d = ((pn.a + ca) % TAU + TAU) % TAU; // 0 = +y? rotation.x = a puts pin at (0, cos a, sin a); +z when a = pi/2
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
      fadeLb20(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #84 木吉他 Acoustic Guitar (X-bracing & resonance box)
// ═══════════════════════════════════════════════════════════════════════════════
function guitarOutline(scale = 1, yOff = 0) {
  // right half outline from tail (bottom) to neck joint (top), then mirrored; shape drawn in XY
  const half = [[0, -0.225], [0.07, -0.222], [0.125, -0.20], [0.15, -0.155], [0.153, -0.10], [0.135, -0.05], [0.108, -0.005], [0.112, 0.04], [0.118, 0.085], [0.10, 0.13], [0.06, 0.158], [0.0, 0.165]];
  const pts = [...half.map(([x, y]) => [x * scale, y * scale + yOff]), ...half.slice(1, -1).reverse().map(([x, y]) => [-x * scale, y * scale + yOff])];
  const curve = new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  const s = new THREE.Shape(curve.getPoints(120)); s.closePath(); return s;
}
export function buildAcousticGuitar() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0, 0.0, 0); rootG.rotation.x = -0.22; K.root.add(rootG);

  const spruceTop = new THREE.MeshPhysicalMaterial({ color: 0xefd29a, roughness: 0.55, clearcoat: 0.35, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide });
  const spruceSolid = new THREE.MeshPhysicalMaterial({ color: 0xecc98c, roughness: 0.6 });
  const mahogany = new THREE.MeshPhysicalMaterial({ color: 0x6e2f1c, roughness: 0.3, clearcoat: 0.8 });
  const mahogCut = new THREE.MeshPhysicalMaterial({ color: 0x7a3820, roughness: 0.3, clearcoat: 0.7, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide });
  const roseWood = new THREE.MeshPhysicalMaterial({ color: 0x3b2216, roughness: 0.4, clearcoat: 0.4 });
  const bindingMat = new THREE.MeshPhysicalMaterial({ color: 0xf3ead2, roughness: 0.4 });
  const boneMat = new THREE.MeshPhysicalMaterial({ color: 0xf7f1e0, roughness: 0.35 });
  const inlayMat = new THREE.MeshPhysicalMaterial({ color: 0xf5efe0, roughness: 0.3 });

  const DEPTH = 0.095, TOPZ = DEPTH / 2;
  const outlineShape = guitarOutline(1, 0);

  // ── 8. bodyChamber: sides + back + kerfing ──
  const bcG = K.group("bodyChamber"); rootG.add(bcG);
  const outer = guitarOutline(1, 0), inner = guitarOutline(0.955, 0);
  const sideShape = outer; sideShape.holes.push(new THREE.Path(inner.getPoints(120).reverse()));
  const sides = own(K, "bodyChamber", new THREE.Mesh(slabZ(sideShape, DEPTH - 0.006, 0), mahogCut), bcG);
  const back = own(K, "bodyChamber", new THREE.Mesh(slabZ(guitarOutline(1, 0), 0.004, 0), mahogany), bcG); back.position.z = -TOPZ + 0.002;
  // back braces
  for (let i = 0; i < 4; i++) { const br = own(K, "bodyChamber", new THREE.Mesh(box(0.2 - Math.abs(i - 1.5) * 0.03, 0.008, 0.012), spruceSolid), bcG); br.position.set(0, -0.15 + i * 0.075, -TOPZ + 0.01); }
  // binding strip around front edge
  const bindShape = guitarOutline(1.012, 0); bindShape.holes.push(new THREE.Path(guitarOutline(0.985, 0).getPoints(120).reverse()));
  const bind = own(K, "bodyChamber", new THREE.Mesh(slabZ(bindShape, 0.004, 0), bindingMat), bcG); bind.position.z = TOPZ - 0.001;
  // neck block inside
  own(K, "bodyChamber", new THREE.Mesh(box(0.05, 0.03, DEPTH - 0.012), spruceSolid), bcG).position.set(0, 0.15, 0);

  // ── 5. soundboard: cutaway spruce top ──
  const sbG = K.group("soundboard"); rootG.add(sbG);
  const topShape = guitarOutline(0.985, 0);
  const hole = new THREE.Path(); hole.absarc(0, 0.055, 0.043, 0, TAU, true); topShape.holes.push(hole);
  const top = own(K, "soundboard", new THREE.Mesh(slabZ(topShape, 0.0035, 0), spruceTop), sbG); top.position.z = TOPZ;
  top.renderOrder = 8;
  const topGlow = glow(sbG, slabZ((() => { const s = guitarOutline(0.97, 0); return s; })(), 0.001), 0xfbbf24, 0); topGlow.position.z = TOPZ + 0.003;
  // pickguard
  const pg = new THREE.Shape(); pg.moveTo(0.05, 0.07); pg.bezierCurveTo(0.11, 0.08, 0.12, -0.02, 0.07, -0.03); pg.bezierCurveTo(0.055, 0.0, 0.045, 0.04, 0.05, 0.07);
  own(K, "soundboard", new THREE.Mesh(slabZ(pg, 0.001, 0), new THREE.MeshPhysicalMaterial({ color: 0x2a1a12, roughness: 0.3, clearcoat: 0.8, transparent: true, opacity: 0.75 })), sbG).position.z = TOPZ + 0.0025;

  // ── 6. xBracing: scalloped spruce X braces + tone bars (inside, seen through translucent top) ──
  const xbG = K.group("xBracing"); rootG.add(xbG);
  const braceZ = TOPZ - 0.009;
  const brace = (a, b, w = 0.008, h = 0.014) => {
    const m = rod(xbG, K, "xBracing", [a[0], a[1], braceZ], [b[0], b[1], braceZ], w / 2, spruceSolid, 4);
    m.scale.x = 1; return m;
  };
  brace([-0.028, 0.125], [0.105, -0.17], 0.009);
  brace([0.028, 0.125], [-0.105, -0.17], 0.009);
  brace([-0.07, -0.07], [0.115, -0.12], 0.007); // tone bars
  brace([0.07, -0.07], [-0.115, -0.12], 0.007);
  brace([-0.06, 0.11], [0.06, 0.11], 0.007); // upper transverse brace
  brace([-0.1, -0.19], [0.1, -0.19], 0.006);
  const xbGlow = glow(xbG, new THREE.SphereGeometry(0.012, 12, 12), 0xfb923c, 0); xbGlow.position.set(0, -0.035, braceZ);

  // ── 7. soundhole: rosette + Helmholtz air ──
  const shG = K.group("soundhole"); rootG.add(shG);
  const ros = own(K, "soundhole", new THREE.Mesh(new THREE.RingGeometry(0.043, 0.053, 48), 0), shG);
  ros.material = new THREE.MeshPhysicalMaterial({ color: 0x2b1a10, roughness: 0.5, side: THREE.DoubleSide }); ros.position.set(0, 0.055, TOPZ + 0.0022);
  const ros2 = own(K, "soundhole", new THREE.Mesh(new THREE.RingGeometry(0.0465, 0.0495, 48), 0), shG);
  ros2.material = new THREE.MeshPhysicalMaterial({ color: 0xe8d3a0, roughness: 0.4, side: THREE.DoubleSide }); ros2.position.set(0, 0.055, TOPZ + 0.0026);
  const airPuffs = [];
  for (let i = 0; i < 4; i++) { const r = glow(shG, new THREE.RingGeometry(0.036, 0.041, 40), 0x38bdf8, 0); r.position.set(0, 0.055, TOPZ + 0.004); airPuffs.push(r); }
  const cavityGlow = glow(shG, new THREE.CircleGeometry(0.04, 32), 0x38bdf8, 0); cavityGlow.position.set(0, 0.055, TOPZ - 0.004);

  // ── 2. fretboard: neck, slotted nut, frets, inlays ──
  const fbG = K.group("fretboard"); rootG.add(fbG);
  const neck = own(K, "fretboard", new THREE.Mesh(rbox(0.05, 0.30, 0.02, 0.008), mahogany), fbG); neck.position.set(0, 0.31, -0.008);
  const fbd = own(K, "fretboard", new THREE.Mesh(box(0.052, 0.36, 0.005), roseWood), fbG); fbd.position.set(0, 0.28, 0.0045);
  for (let i = 1; i <= 19; i++) {
    const y = 0.455 - 0.30 * (1 - Math.pow(2, -i / 12)) / (1 - Math.pow(2, -19 / 12)) * 0.93 - 0.0;
    const fr = own(K, "fretboard", new THREE.Mesh(box(0.052 - (0.455 - y) * 0.012, 0.0018, 0.0022), K.mat("fretboard", "steel")), fbG); fr.position.set(0, y, 0.008);
  }
  [3, 5, 7, 9, 12].forEach((n) => {
    const y = 0.455 - 0.30 * (1 - Math.pow(2, -(n - 0.5) / 12)) / (1 - Math.pow(2, -19 / 12)) * 0.93;
    if (n === 12) { [-0.008, 0.008].forEach((x) => { const d = own(K, "fretboard", new THREE.Mesh(cyl(0.0035, 0.001, 16), inlayMat), fbG); d.rotation.x = Math.PI / 2; d.position.set(x, y, 0.0073); }); }
    else { const d = own(K, "fretboard", new THREE.Mesh(cyl(0.0035, 0.001, 16), inlayMat), fbG); d.rotation.x = Math.PI / 2; d.position.set(0, y, 0.0073); }
  });
  own(K, "fretboard", new THREE.Mesh(box(0.054, 0.006, 0.008), boneMat), fbG).position.set(0, 0.458, 0.006); // nut
  // heel
  own(K, "fretboard", new THREE.Mesh(rbox(0.05, 0.05, 0.06, 0.012), mahogany), fbG).position.set(0, 0.17, -0.03);
  // pressing finger (appears in step 2)
  const finger = new THREE.Group(); fbG.add(finger);
  const fg = own(K, "fretboard", new THREE.Mesh(cyl(0.009, 0.05, 14, 0.011), new THREE.MeshPhysicalMaterial({ color: 0xf1c6a4, roughness: 0.6 })), finger); fg.rotation.x = 0.9; fg.position.set(0.0, 0.0, 0.03);
  finger.position.set(0.006, 0.33, 0.012);

  // ── 1. tuningPegs: headstock + worm-gear tuners ──
  const tpG = K.group("tuningPegs"); rootG.add(tpG);
  const hsShape = new THREE.Shape(); hsShape.moveTo(-0.026, 0.46); hsShape.lineTo(0.026, 0.46); hsShape.lineTo(0.034, 0.50); hsShape.lineTo(0.03, 0.585); hsShape.lineTo(-0.03, 0.585); hsShape.lineTo(-0.034, 0.50); hsShape.closePath();
  const hs = own(K, "tuningPegs", new THREE.Mesh(slabZ(hsShape, 0.014, 0.002), mahogany), tpG); hs.position.z = -0.006;
  const tunerSpin = [];
  [0.495, 0.525, 0.555].forEach((y) => [-1, 1].forEach((s) => {
    const post = own(K, "tuningPegs", new THREE.Mesh(cyl(0.0035, 0.02, 10), K.mat("tuningPegs", "steel")), tpG); post.position.set(s * 0.018, y, 0.004);
    const btn = own(K, "tuningPegs", new THREE.Mesh(rbox(0.026, 0.012, 0.004, 0.003), boneMat), tpG); btn.position.set(s * 0.05, y, -0.004); btn.rotation.z = s * 0.0;
    const wormG = own(K, "tuningPegs", new THREE.Mesh(cyl(0.004, 0.022, 10), K.mat("tuningPegs", "steel")), tpG); wormG.rotation.z = Math.PI / 2; wormG.position.set(s * 0.034, y, -0.006);
    tunerSpin.push(post);
  }));

  // ── 3. strings: six strings nut -> saddle ──
  const stG = K.group("strings"); rootG.add(stG);
  const Y_NUT = 0.458, Y_SAD = -0.112, SZ = 0.0125;
  const strings = [], ribbons = [];
  for (let i = 0; i < 6; i++) {
    const xn = -0.02 + i * 0.008, xs = -0.027 + i * 0.0108;
    const s = rod(stG, K, "strings", [xn, Y_NUT, 0.0115], [xs, Y_SAD, SZ], 0.0007 + (5 - i) * 0.00018, K.mat("strings", i < 3 ? "brass" : "wire"), 6);
    strings.push({ mesh: s, xn, xs });
    // continue to tuning posts
    const side = i < 3 ? -1 : 1, ty = 0.555 - (i % 3) * 0.03;
    rod(stG, K, "strings", [xn, Y_NUT, 0.0115], [side * 0.018, ty, 0.004], 0.0007, K.mat("strings", "wire"), 6);
    ribbons.push(waveRibbon(stG, [[xn, Y_NUT, 0.0125], [xs, Y_SAD, SZ + 0.001]], i < 3 ? 0xf59e0b : 0x38bdf8, 0.002));
  }

  // ── 4. bridgeSaddle: rosewood bridge, bone saddle, bridge pins ──
  const bsG = K.group("bridgeSaddle"); rootG.add(bsG);
  const brShape = new THREE.Shape(); brShape.moveTo(-0.075, -0.10); brShape.lineTo(0.075, -0.10); brShape.lineTo(0.07, -0.135); brShape.lineTo(-0.07, -0.135); brShape.closePath();
  const bridge = own(K, "bridgeSaddle", new THREE.Mesh(slabZ(brShape, 0.009, 0.001), roseWood), bsG); bridge.position.z = TOPZ + 0.0045;
  own(K, "bridgeSaddle", new THREE.Mesh(box(0.066, 0.0035, 0.007), boneMat), bsG).position.set(0, Y_SAD, TOPZ + 0.0105);
  for (let i = 0; i < 6; i++) { const xs = -0.027 + i * 0.0108; const pn = own(K, "bridgeSaddle", new THREE.Mesh(cyl(0.003, 0.008, 10, 0.0038), boneMat), bsG); pn.position.set(xs, -0.126, TOPZ + 0.011); }
  const bridgeGlow = glow(bsG, new THREE.SphereGeometry(0.014, 12, 12), 0xfb923c, 0); bridgeGlow.position.set(0, -0.115, TOPZ + 0.012);
  // pick (appears while plucking)
  const pick = own(K, "strings", new THREE.Mesh(cyl(0.009, 0.0015, 3), new THREE.MeshPhysicalMaterial({ color: 0xf97316, roughness: 0.4 })), stG); pick.rotation.x = Math.PI / 2;

  const lb = [
    mkLabel20(K.root, "WORM-GEAR TUNERS · TENSION", "#f59e0b", 0.15, 0.55, 0.04, 0.2),
    mkLabel20(K.root, "FRET SHORTENS STRING", "#fb923c", 0.13, 0.25, 0.04, 0.20),
    mkLabel20(K.root, "TRANSVERSE STANDING WAVE", "#38bdf8", -0.15, 0.12, 0.05, 0.22),
    mkLabel20(K.root, "SADDLE & BRIDGE ROCK", "#ef4444", 0.17, -0.19, 0.05, 0.18),
    mkLabel20(K.root, "SCALLOPED X-BRACING", "#a855f7", -0.15, -0.05, 0.05, 0.20),
    mkLabel20(K.root, "HELMHOLTZ AIR · SOUNDHOLE", "#22c55e", 0.15, 0.06, 0.06, 0.22),
  ];

  const hud = makeGuitarHud();
  const CAMS = [
    [[0.0, 0.50, 0.0], 0.19, [0.22, 0.18, 0.96]],
    [[0.0, 0.30, 0.0], 0.14, [0.3, 0.2, 0.93]],
    [[0.0, 0.15, 0.0], 0.32, [0.15, 0.1, 0.98]],
    [[0.0, -0.10, 0.01], 0.19, [0.25, 0.35, 0.9]],
    [[0.0, -0.04, 0.0], 0.26, [0.35, 0.55, 0.76]],
    [[0.0, 0.08, 0.0], 0.42, [0.2, 0.2, 0.96]],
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
      tunerSpin.forEach((tp, i) => { tp.rotation.y = ph === 0 ? t * 2.5 * S.tune : 0; });
      finger.visible = S.finger > 0.02; finger.position.z = 0.012 + (1 - S.finger) * 0.05;
      pick.visible = S.pluck > 0.02;
      pick.position.set(0.012 + Math.sin(t * 9) * 0.012, -0.02, SZ + 0.008);
      const L0 = Y_NUT - Y_SAD, fretY = 0.33;
      strings.forEach((s, i) => {
        const active = i === 2 || ph >= 4;
        const amp = S.vib * (active ? 1 : 0.35);
        void s;
        ribbons[i].mesh.material.opacity = amp * 0.75;
        ribbons[i].update((u) => {
          const y = Y_NUT - u * L0;
          // fretted: node at finger
          if (S.finger > 0.5 && y < fretY) { const uu = (fretY - y) / (fretY - Y_SAD); return Math.sin(uu * Math.PI) * Math.sin(t * 34 + i) * 0.006 * amp; }
          if (S.finger > 0.5) return 0;
          return Math.sin(u * Math.PI) * Math.sin(t * 30 + i * 0.7) * 0.007 * amp;
        });
      });
      bridge.position.z = TOPZ + 0.0045 + Math.sin(t * 30) * 0.0012 * S.bridge;
      bridgeGlow.material.opacity = S.bridge * (0.45 + 0.3 * Math.sin(t * 8));
      xbGlow.material.opacity = S.brace * (0.4 + 0.3 * Math.sin(t * 7));
      topGlow.material.opacity = S.top * (0.16 + 0.1 * Math.abs(Math.sin(t * 15)));
      setEm(spruceTop, [0.9, 0.65, 0.25], S.top * 0.18);
      airPuffs.forEach((r, i) => { const k = (t * 1.1 + i * 0.25) % 1; r.material.opacity = S.helm * (1 - k) * 0.8; r.scale.setScalar(1 + k * 2.2); r.position.z = TOPZ + 0.004 + k * 0.05; });
      cavityGlow.material.opacity = S.helm * (0.3 + 0.3 * Math.abs(Math.sin(t * 10)));
      fadeLb20(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #85 小提琴 Violin (bow stick-slip, soundpost & bass bar)
// ═══════════════════════════════════════════════════════════════════════════════
function violinOutline(scale = 1) {
  const half = [[0, -0.20], [0.05, -0.198], [0.085, -0.18], [0.098, -0.145], [0.093, -0.11], [0.072, -0.075], [0.05, -0.04], [0.047, -0.005], [0.058, 0.03], [0.074, 0.065], [0.076, 0.105], [0.062, 0.14], [0.035, 0.158], [0.0, 0.162]];
  const pts = [...half.map(([x, y]) => [x * scale, y * scale]), ...half.slice(1, -1).reverse().map(([x, y]) => [-x * scale, y * scale])];
  const curve = new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  const s = new THREE.Shape(curve.getPoints(140)); s.closePath(); return s;
}
export function buildViolin() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0, 0.0, 0); rootG.rotation.x = -0.25; rootG.scale.setScalar(0.86); K.root.add(rootG);

  const spruceTop = new THREE.MeshPhysicalMaterial({ color: 0xe8b96a, roughness: 0.45, clearcoat: 0.6, transparent: true, opacity: 0.48, depthWrite: false, side: THREE.DoubleSide });
  const spruceSolid = new THREE.MeshPhysicalMaterial({ color: 0xecc98c, roughness: 0.6 });
  const mapleFl = new THREE.MeshPhysicalMaterial({ color: 0xb5651d, roughness: 0.28, clearcoat: 0.9 });
  const mapleCut = new THREE.MeshPhysicalMaterial({ color: 0xb5651d, roughness: 0.3, clearcoat: 0.8, transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide });
  const ebony = new THREE.MeshPhysicalMaterial({ color: 0x15110e, roughness: 0.35, clearcoat: 0.5 });
  const hairMat = new THREE.MeshPhysicalMaterial({ color: 0xf4efe2, roughness: 0.6 });
  const purfling = new THREE.MeshPhysicalMaterial({ color: 0x1a120c, roughness: 0.5 });

  const DEPTH = 0.036, TOPZ = DEPTH / 2;

  // ── 8. backPlate: flamed maple ribs + arched back ──
  const bpG = K.group("backPlate"); rootG.add(bpG);
  const sideShape = violinOutline(1); sideShape.holes.push(new THREE.Path(violinOutline(0.93).getPoints(140).reverse()));
  own(K, "backPlate", new THREE.Mesh(slabZ(sideShape, DEPTH - 0.004, 0), mapleCut), bpG);
  const back = own(K, "backPlate", new THREE.Mesh(slabZ(violinOutline(1), 0.003, 0), mapleFl), bpG); back.position.z = -TOPZ + 0.0015;
  // corner blocks
  [[-0.05, -0.045], [0.05, -0.045], [-0.055, 0.035], [0.055, 0.035]].forEach(([x, y]) => own(K, "backPlate", new THREE.Mesh(box(0.012, 0.012, DEPTH - 0.006), spruceSolid), bpG).position.set(x, y, 0));
  const backGlow = glow(bpG, slabZ(violinOutline(0.95), 0.001), 0xfb923c, 0); backGlow.position.z = -TOPZ + 0.004;

  // ── 5. topPlate: arched spruce top with f-holes & purfling ──
  const tpG = K.group("topPlate"); rootG.add(tpG);
  const topShape = violinOutline(0.99);
  const fHole = (sx) => { const p = new THREE.Path(); const pts = [[0.038, -0.05], [0.05, -0.03], [0.046, 0.0], [0.04, 0.03], [0.05, 0.055], [0.043, 0.058], [0.034, 0.03], [0.04, 0.0], [0.043, -0.03], [0.032, -0.052]]; const c = new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x * sx, y))); p.setFromPoints(c.getPoints(40)); p.closePath(); return p; };
  topShape.holes.push(fHole(1), fHole(-1));
  const top = own(K, "topPlate", new THREE.Mesh(slabZ(topShape, 0.0028, 0), spruceTop), tpG); top.position.z = TOPZ; top.renderOrder = 8;
  const pur = violinOutline(0.93); pur.holes.push(new THREE.Path(violinOutline(0.915).getPoints(140).reverse()));
  const purM = own(K, "topPlate", new THREE.Mesh(slabZ(pur, 0.0008, 0), purfling), tpG); purM.position.z = TOPZ + 0.0018;
  const topGlow = glow(tpG, slabZ(violinOutline(0.97), 0.001), 0xfbbf24, 0); topGlow.position.z = TOPZ + 0.0026;
  const fWaves = [];
  for (let i = 0; i < 3; i++) [-1, 1].forEach((sx) => { const r = glow(tpG, new THREE.RingGeometry(0.02, 0.023, 32), 0x38bdf8, 0); r.position.set(sx * 0.043, 0.0, TOPZ + 0.004); fWaves.push(r); });

  // ── 6. soundpost: wedged spruce dowel under treble foot ──
  const spG = K.group("soundpost"); rootG.add(spG);
  const SPX = 0.014, SPY = -0.03;
  const spost = own(K, "soundpost", new THREE.Mesh(cyl(0.0032, DEPTH - 0.006, 12), spruceSolid), spG); spost.rotation.x = Math.PI / 2; spost.position.set(SPX, SPY, 0);
  const spGlow = glow(spG, new THREE.SphereGeometry(0.008, 12, 12), 0xef4444, 0); spGlow.position.set(SPX, SPY, 0);

  // ── 7. bassBar: longitudinal glued bass bar under bass foot ──
  const bbG = K.group("bassBar"); rootG.add(bbG);
  const bbar = own(K, "bassBar", new THREE.Mesh(box(0.006, 0.25, 0.011), spruceSolid), bbG); bbar.position.set(-0.016, -0.012, TOPZ - 0.0075);
  const bbGlow = glow(bbG, new THREE.BoxGeometry(0.008, 0.25, 0.002), 0xa855f7, 0); bbGlow.position.set(-0.016, -0.012, TOPZ - 0.0135);

  // ── 2. neckFingerboard: scroll, pegs, ebony fingerboard ──
  const nfG = K.group("neckFingerboard"); rootG.add(nfG);
  own(K, "neckFingerboard", new THREE.Mesh(rbox(0.024, 0.15, 0.018, 0.006), mapleFl), nfG).position.set(0, 0.235, -0.004);
  const fbd = own(K, "neckFingerboard", new THREE.Mesh(box(0.03, 0.20, 0.004), ebony), nfG); fbd.position.set(0, 0.215, 0.008);
  fbd.scale.x = 1;
  // pegbox
  own(K, "neckFingerboard", new THREE.Mesh(box(0.022, 0.07, 0.02), mapleFl), nfG).position.set(0, 0.345, -0.004);
  const pegs = [];
  [0.325, 0.345, 0.36, 0.378].forEach((y, i) => { const s = i % 2 ? 1 : -1; const pg = new THREE.Group(); pg.position.set(0, y, -0.004); nfG.add(pg); const shaft = own(K, "neckFingerboard", new THREE.Mesh(cyl(0.0035, 0.04, 10), ebony), pg); shaft.rotation.z = Math.PI / 2; const head = own(K, "neckFingerboard", new THREE.Mesh(rbox(0.006, 0.022, 0.012, 0.003), ebony), pg); head.position.x = s * 0.024; pegs.push(pg); });
  // scroll: spiral tube
  const scPts = [];
  for (let i = 0; i <= 60; i++) { const f = i / 60, a = f * TAU * 1.6 + Math.PI, r = 0.022 * (1 - f * 0.8); scPts.push([Math.cos(a) * r, 0.405 + Math.sin(a) * r, -0.004]); }
  own(K, "neckFingerboard", new THREE.Mesh(tube(scPts, 0.009, 80), mapleFl), nfG);
  own(K, "neckFingerboard", new THREE.Mesh(cyl(0.006, 0.02, 12), mapleFl), nfG).position.set(0, 0.386, -0.004);
  // finger (vibrato) appears step 2
  const vfinger = new THREE.Group(); nfG.add(vfinger);
  const vf = own(K, "neckFingerboard", new THREE.Mesh(cyl(0.007, 0.04, 12, 0.008), new THREE.MeshPhysicalMaterial({ color: 0xf1c6a4, roughness: 0.6 })), vfinger); vf.rotation.x = 1.0;
  vfinger.position.set(0.004, 0.25, 0.03);

  // ── 3. stringsTailpiece: four strings + tailpiece with fine tuners ──
  const stG = K.group("stringsTailpiece"); rootG.add(stG);
  const tail = own(K, "stringsTailpiece", new THREE.Mesh(rbox(0.034, 0.075, 0.005, 0.01), ebony), stG); tail.position.set(0, -0.14, TOPZ + 0.008);
  for (let i = 0; i < 4; i++) { const x = -0.012 + i * 0.008; if (i === 3) { const ft = own(K, "stringsTailpiece", new THREE.Mesh(cyl(0.0025, 0.012, 8), K.mat("stringsTailpiece", "steel")), stG); ft.position.set(x, -0.172, TOPZ + 0.012); } }
  rod(stG, K, "stringsTailpiece", [0, -0.178, TOPZ + 0.006], [0, -0.2, TOPZ + 0.004], 0.0018, ebony, 6); // tailgut
  const strings = [], ribbons = [];
  const Y_NUT = 0.318, Y_BR = -0.012, Y_TAIL = -0.105;
  for (let i = 0; i < 4; i++) {
    const xn = -0.009 + i * 0.006, xb = -0.0135 + i * 0.009;
    rod(stG, K, "stringsTailpiece", [xn, Y_NUT, 0.0135], [xb, Y_BR, TOPZ + 0.019], 0.0006 + (3 - i) * 0.00015, K.mat("stringsTailpiece", i < 2 ? "wire" : "steel"), 6);
    rod(stG, K, "stringsTailpiece", [xb, Y_BR, TOPZ + 0.019], [(-0.012 + i * 0.008), Y_TAIL, TOPZ + 0.011], 0.0006, K.mat("stringsTailpiece", "wire"), 6);
    strings.push({ xb });
    ribbons.push(waveRibbon(stG, [[xn, Y_NUT, 0.0145], [xb, Y_BR, TOPZ + 0.020]], i < 2 ? 0xf59e0b : 0x38bdf8, 0.0015));
  }
  own(K, "stringsTailpiece", new THREE.Mesh(box(0.024, 0.004, 0.005), bone_or(ebony)), stG).position.set(0, Y_NUT, 0.0115);

  // ── 4. mapleBridge: carved standing bridge with two feet ──
  const mbG = K.group("mapleBridge"); rootG.add(mbG);
  const brShape = new THREE.Shape();
  brShape.moveTo(-0.021, 0); brShape.lineTo(-0.017, 0.004); brShape.lineTo(-0.019, 0.012); brShape.quadraticCurveTo(-0.012, 0.018, -0.004, 0.02); brShape.quadraticCurveTo(0, 0.0215, 0.004, 0.02); brShape.quadraticCurveTo(0.012, 0.018, 0.019, 0.012); brShape.lineTo(0.017, 0.004); brShape.lineTo(0.021, 0); brShape.lineTo(0.013, 0); brShape.lineTo(0.011, 0.007); brShape.quadraticCurveTo(0.0, 0.012, -0.011, 0.007); brShape.lineTo(-0.013, 0); brShape.closePath();
  const bridgePiv = new THREE.Group(); bridgePiv.position.set(0, Y_BR, TOPZ + 0.001); mbG.add(bridgePiv);
  const brMesh = own(K, "mapleBridge", new THREE.Mesh(slabZ(brShape, 0.003, 0), new THREE.MeshPhysicalMaterial({ color: 0xe3bd86, roughness: 0.55 })), bridgePiv);
  brMesh.rotation.x = 0; brMesh.position.set(0, 0, 0);
  // orient bridge upright: slab is in XY already, stands vertical. good.
  const brGlow = glow(mbG, new THREE.SphereGeometry(0.008, 12, 12), 0xfb923c, 0); brGlow.position.set(0, Y_BR, TOPZ + 0.02);

  // ── 1. horsehairBow: bow moving across strings ──
  const hbG = K.group("horsehairBow"); rootG.add(hbG);
  const bowMove = new THREE.Group(); hbG.add(bowMove);
  const bowY = -0.058;
  const stick = own(K, "horsehairBow", new THREE.Mesh(cyl(0.0035, 0.46, 12, 0.0028), new THREE.MeshPhysicalMaterial({ color: 0x8a4b22, roughness: 0.35, clearcoat: 0.6 })), bowMove); stick.rotation.z = Math.PI / 2; stick.position.set(0.0, bowY, TOPZ + 0.034);
  const hair = own(K, "horsehairBow", new THREE.Mesh(box(0.44, 0.007, 0.0012), hairMat), bowMove); hair.position.set(-0.005, bowY, TOPZ + 0.0225);
  own(K, "horsehairBow", new THREE.Mesh(rbox(0.022, 0.016, 0.012, 0.003), ebony), bowMove).position.set(-0.215, bowY, TOPZ + 0.028); // frog
  own(K, "horsehairBow", new THREE.Mesh(box(0.018, 0.012, 0.01), ebony), bowMove).position.set(0.225, bowY, TOPZ + 0.029); // tip
  own(K, "horsehairBow", new THREE.Mesh(cyl(0.004, 0.012, 10), K.mat("horsehairBow", "steel")), bowMove).rotation.z = Math.PI / 2;
  const ssGlow = glow(bowMove, new THREE.SphereGeometry(0.007, 12, 12), 0xef4444, 0); ssGlow.position.set(0, bowY, TOPZ + 0.022);

  const lb = [
    mkLabel20(K.root, "BOW STICK-SLIP CYCLE", "#ef4444", 0.12, -0.17, 0.08, 0.18),
    mkLabel20(K.root, "FINGERBOARD · VIBRATO", "#fb923c", 0.12, 0.25, 0.04, 0.20),
    mkLabel20(K.root, "MAPLE BRIDGE ROCKS", "#f59e0b", 0.14, 0.06, 0.07, 0.18),
    mkLabel20(K.root, "SOUNDPOST · TREBLE FOOT", "#ef4444", 0.14, -0.15, 0.06, 0.18),
    mkLabel20(K.root, "BASS BAR · BASS FOOT", "#a855f7", -0.14, -0.15, 0.06, 0.18),
    mkLabel20(K.root, "PLATES & AIR · F-HOLES", "#22c55e", 0.0, -0.15, 0.06, 0.22),
  ];

  const hud = makeViolinHud();
  const CAMS = [
    [[0.0, -0.04, 0.03], 0.25, [0.25, 0.45, 0.86]],
    [[0.0, 0.24, 0.0], 0.16, [0.3, 0.2, 0.93]],
    [[0.0, -0.01, 0.03], 0.2, [0.2, 0.3, 0.93]],
    [[0.012, -0.03, 0.0], 0.2, [0.55, 0.35, 0.76]],
    [[-0.012, -0.02, 0.0], 0.21, [-0.45, 0.5, 0.74]],
    [[0.0, 0.07, 0.0], 0.32, [0.2, 0.25, 0.95]],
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
      // bow stroke: sawtooth motion back and forth along x, stick-slip jitter
      const stroke = Math.sin(t * 1.3);
      bowMove.position.x = stroke * 0.12 * (S.bow > 0.05 ? 1 : 0.2);
      const slip = (t * 9) % 1; // stick-slip sawtooth phase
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
      setEm(spruceSolid, [0.95, 0.5, 0.2], S.post * 0.3);
      bbGlow.material.opacity = S.bar * (0.45 + 0.3 * Math.sin(t * 6));
      topGlow.material.opacity = S.res * (0.18 + 0.1 * Math.abs(Math.sin(t * 14)));
      backGlow.material.opacity = S.res * (0.25 + 0.15 * Math.abs(Math.sin(t * 12)));
      fWaves.forEach((r, i) => { const k = (t * 1.0 + (i % 3) * 0.33) % 1; r.material.opacity = S.res * (1 - k) * 0.75; r.scale.setScalar(1 + k * 2.0); r.position.z = TOPZ + 0.004 + k * 0.04; });
      fadeLb20(lb, ph);
      hud.draw(p);
    },
  };
}
function bone_or(m) { return m; }
