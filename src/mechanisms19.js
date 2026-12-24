import * as THREE from "three";
import { Kit, cyl, box, rbox, tube, lathe, helix, sm, clamp, TAU } from "./mechanisms.js";
import {
  GPIANO_T, GPIANO_STEPS, grandPianoState,
  SAX_T, SAX_STEPS, saxophoneState,
  TRUMPET_T, TRUMPET_STEPS, trumpetState,
  makeGrandPianoHud, makeSaxophoneHud, makeTrumpetHud,
} from "./medviz.js";

function mkLabel19(parent, text, color, x, y, z, w = 0.22) {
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
const fadeLb19 = (arr, ph) => arr.forEach((l, i) => {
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
// orient a Y-axis geometry so +Y points along dir
function alignY(mesh, dir) {
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), V3(dir).normalize());
  return mesh;
}
// Dynamic glowing "standing wave" ribbon along a polyline: amp(u) envelope, phase oscillation
function waveRibbon(parent, pts, color, halfW = 0.004) {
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
    update(fn) { // fn(u) -> signed offset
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

// ═══════════════════════════════════════════════════════════════════════════════
// #80 平台鋼琴 Grand Piano Action (side-profile cutaway of one key's action)
// ═══════════════════════════════════════════════════════════════════════════════
export function buildGrandPiano() {
  const K = new Kit();
  const rootG = new THREE.Group();
  rootG.position.set(0, 0.02, 0);
  K.root.add(rootG);

  const woodMat = new THREE.MeshPhysicalMaterial({ color: 0xd9a866, roughness: 0.55, clearcoat: 0.15 });
  const mapleMat = new THREE.MeshPhysicalMaterial({ color: 0xe8c890, roughness: 0.6 });
  const darkWood = new THREE.MeshPhysicalMaterial({ color: 0x1c120b, roughness: 0.22, metalness: 0.05, clearcoat: 0.9 });
  const spruceMat = new THREE.MeshPhysicalMaterial({ color: 0xe9cb92, roughness: 0.7 });
  const feltMat = new THREE.MeshPhysicalMaterial({ color: 0xf4f0e6, roughness: 0.95 });
  const feltRed = new THREE.MeshPhysicalMaterial({ color: 0xb3262e, roughness: 0.95 });
  const goldMat = new THREE.MeshPhysicalMaterial({ color: 0xd9a93a, metalness: 0.85, roughness: 0.3, clearcoat: 0.4 });
  const ivoryMat = new THREE.MeshPhysicalMaterial({ color: 0xfaf7ee, roughness: 0.3, clearcoat: 0.5 });
  const caseCut = new THREE.MeshPhysicalMaterial({ color: 0x2a1a10, roughness: 0.2, transparent: true, opacity: 0.28, depthWrite: false, clearcoat: 0.8 });
  const leatherMat = new THREE.MeshPhysicalMaterial({ color: 0x8b5a2b, roughness: 0.8 });
  const clothMat = new THREE.MeshPhysicalMaterial({ color: 0x9b1c2c, roughness: 0.95 });

  const ZB = -0.10; // action plane (side profile faces +z)
  const seg = (id, parent, a, b, w, t, mat) => { // rectangular link from a to b in XY plane
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
    const m = own(K, id, new THREE.Mesh(box(len, w, t), mat), parent);
    m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] ?? ZB));
    m.rotation.z = Math.atan2(dy, dx);
    return m;
  };

  // ── 7. soundboard: spruce board, bridge, gilded cast-iron plate, translucent rim ──
  const sbG = K.group("soundboard"); rootG.add(sbG);
  own(K, "soundboard", new THREE.Mesh(box(0.50, 0.008, 0.36), spruceMat), sbG).position.set(-0.17, 0.205, -0.08);
  // ribs under soundboard
  for (let i = 0; i < 6; i++) { const rb = own(K, "soundboard", new THREE.Mesh(box(0.012, 0.012, 0.34), mapleMat), sbG); rb.position.set(-0.39 + i * 0.085, 0.195, -0.08); }
  // bridge
  own(K, "soundboard", new THREE.Mesh(box(0.016, 0.014, 0.33), mapleMat), sbG).position.set(-0.27, 0.216, -0.08);
  // case rim: back panel + cheeks (translucent cutaway), curved tail hint
  own(K, "soundboard", new THREE.Mesh(box(0.52, 0.16, 0.012), caseCut), sbG).position.set(-0.17, 0.27, -0.265);
  own(K, "soundboard", new THREE.Mesh(box(0.012, 0.16, 0.37), caseCut), sbG).position.set(-0.425, 0.27, -0.08);
  own(K, "soundboard", new THREE.Mesh(box(0.52, 0.018, 0.37), darkWood), sbG).position.set(-0.17, 0.345, -0.08); // open lid rim top edge (back)
  // gilded cast-iron plate: lengthwise struts above strings
  [-0.24, -0.17, -0.10, -0.03, 0.04].forEach((z) => own(K, "soundboard", new THREE.Mesh(box(0.49, 0.012, 0.012), goldMat), sbG).position.set(-0.17, 0.262, z));
  own(K, "soundboard", new THREE.Mesh(box(0.014, 0.014, 0.35), goldMat), sbG).position.set(-0.408, 0.262, -0.08);
  own(K, "soundboard", new THREE.Mesh(box(0.49, 0.012, 0.05), goldMat), sbG).position.set(-0.17, 0.236, 0.075); // pin block plate edge
  const sbGlow = glow(sbG, new THREE.PlaneGeometry(0.49, 0.35), 0xfbbf24, 0.0);
  sbGlow.rotation.x = -Math.PI / 2; sbGlow.position.set(-0.17, 0.2105, -0.08);

  // ── 6. strings & tuning pins ──
  const stG = K.group("strings"); rootG.add(stG);
  own(K, "strings", new THREE.Mesh(box(0.50, 0.024, 0.06), mapleMat), stG).position.set(-0.17, 0.222, 0.075);
  const strZ = [-0.112, -0.088];
  const strings = [];
  strZ.forEach((z) => { const s = own(K, "strings", new THREE.Mesh(cyl(0.0016, 0.45, 6), K.mat("strings", "wire")), stG); s.rotation.z = Math.PI / 2; s.position.set(-0.17, 0.226, z); strings.push(s); });
  [-0.19, -0.15, -0.05, -0.01, 0.03].forEach((z) => { [-0.006, 0.006].forEach((dz) => { const s = own(K, "strings", new THREE.Mesh(cyl(0.0012, 0.45, 6), K.mat("strings", "wire")), stG); s.rotation.z = Math.PI / 2; s.position.set(-0.17, 0.226, z + dz); }); });
  for (let i = 0; i < 9; i++) { const z = -0.22 + i * 0.03; const p = own(K, "strings", new THREE.Mesh(cyl(0.0035, 0.034, 8), K.mat("strings", "steel")), stG); p.position.set(0.035 + (i % 2) * 0.018, 0.236, z); }
  // agraffe / capo bar near tuning pins
  own(K, "strings", new THREE.Mesh(box(0.012, 0.012, 0.34), K.mat("strings", "brass")), stG).position.set(0.005, 0.232, -0.08);
  const strGlow = glow(stG, new THREE.PlaneGeometry(0.44, 0.05), 0x38bdf8, 0.0);
  strGlow.rotation.x = -Math.PI / 2; strGlow.position.set(-0.17, 0.2285, ZB);

  // ── key frame / bed ──
  own(K, "keyLever", new THREE.Mesh(box(0.80, 0.014, 0.34), darkWood), rootG).position.set(-0.03, 0.0, -0.06);
  own(K, "keyLever", new THREE.Mesh(box(0.02, 0.05, 0.34), darkWood), rootG).position.set(0.36, 0.03, -0.06);

  // ── 1. keyLever ──
  const keyPivot = new THREE.Group(); keyPivot.position.set(0.06, 0.036, ZB); rootG.add(keyPivot);
  K.group("keyLever", keyPivot);
  own(K, "keyLever", new THREE.Mesh(box(0.56, 0.018, 0.026), woodMat), keyPivot).position.set(0.03, 0, 0);
  own(K, "keyLever", new THREE.Mesh(box(0.15, 0.007, 0.026), ivoryMat), keyPivot).position.set(0.235, 0.0125, 0);
  own(K, "keyLever", new THREE.Mesh(box(0.07, 0.006, 0.026), K.mat("keyLever", "black")), keyPivot).position.set(0.125, 0.012, 0);
  [-0.19, -0.16].forEach((x) => { const w = own(K, "keyLever", new THREE.Mesh(cyl(0.0045, 0.028, 10), K.mat("keyLever", "dark")), keyPivot); w.rotation.x = Math.PI / 2; w.position.set(x, 0, 0); });
  // capstan screw
  own(K, "keyLever", new THREE.Mesh(cyl(0.0025, 0.022, 8), K.mat("keyLever", "brass")), keyPivot).position.set(-0.225, 0.019, 0);
  own(K, "keyLever", new THREE.Mesh(cyl(0.006, 0.006, 12), clothMat), keyPivot).position.set(-0.225, 0.031, 0);
  // neighbouring keys (context, static)
  [-0.06, -0.03, 0.03, 0.06].forEach((dz) => { own(K, "keyLever", new THREE.Mesh(box(0.56, 0.017, 0.026), woodMat), rootG).position.set(0.09, 0.036, ZB + dz); own(K, "keyLever", new THREE.Mesh(box(0.15, 0.007, 0.026), ivoryMat), rootG).position.set(0.295, 0.048, ZB + dz); });
  // balance rail & pin
  own(K, "keyLever", new THREE.Mesh(box(0.024, 0.024, 0.32), mapleMat), rootG).position.set(0.06, 0.019, -0.06);
  const bp = own(K, "keyLever", new THREE.Mesh(cyl(0.002, 0.03, 8), K.mat("keyLever", "steel")), rootG); bp.position.set(0.06, 0.04, ZB);

  // ── 2. escapement: wippen + jack ──
  const wipPivot = new THREE.Group(); wipPivot.position.set(-0.27, 0.078, ZB); rootG.add(wipPivot);
  K.group("escapement", wipPivot);
  own(K, "escapement", new THREE.Mesh(box(0.022, 0.02, 0.30), mapleMat), rootG).position.set(-0.27, 0.08, -0.06); // wippen rail
  seg("escapement", wipPivot, [0.0, 0, 0], [0.215, -0.004, 0], 0.012, 0.014, woodMat);
  own(K, "escapement", new THREE.Mesh(cyl(0.003, 0.018, 8), K.mat("escapement", "steel")), rootG).rotation.x = Math.PI / 2;
  const jackPivot = new THREE.Group(); jackPivot.position.set(0.185, 0.002, 0); wipPivot.add(jackPivot);
  own(K, "escapement", new THREE.Mesh(box(0.007, 0.058, 0.010), woodMat), jackPivot).position.set(0.0, 0.029, 0);
  own(K, "escapement", new THREE.Mesh(box(0.03, 0.007, 0.010), woodMat), jackPivot).position.set(-0.014, 0.004, 0); // jack toe
  const jackGlow = glow(jackPivot, new THREE.SphereGeometry(0.006, 10, 10), 0xef4444, 0); jackGlow.position.set(0, 0.058, 0.008);
  // regulating button
  own(K, "escapement", new THREE.Mesh(cyl(0.002, 0.03, 8), K.mat("escapement", "brass")), rootG).position.set(-0.104, 0.165, ZB);
  own(K, "escapement", new THREE.Mesh(cyl(0.007, 0.006, 14), leatherMat), rootG).position.set(-0.104, 0.150, ZB);
  own(K, "escapement", new THREE.Mesh(box(0.03, 0.012, 0.30), mapleMat), rootG).position.set(-0.104, 0.18, -0.06);

  // ── 3. hammer ──
  const hamPivot = new THREE.Group(); hamPivot.position.set(-0.035, 0.15, ZB); rootG.add(hamPivot);
  K.group("hammer", hamPivot);
  own(K, "hammer", new THREE.Mesh(box(0.026, 0.022, 0.016), woodMat), hamPivot).position.set(-0.004, 0.0, 0); // butt
  own(K, "hammer", new THREE.Mesh(rbox(0.016, 0.008, 0.016, 0.003), leatherMat), hamPivot).position.set(-0.004, -0.013, 0); // knuckle
  own(K, "hammer", new THREE.Mesh(box(0.03, 0.01, 0.012), mapleMat), hamPivot).position.set(0.02, 0.004, 0); // backcheck catch tail
  seg("hammer", hamPivot, [-0.012, 0.006, 0], [-0.15, 0.016, 0], 0.005, 0.006, woodMat); // shank
  own(K, "hammer", new THREE.Mesh(rbox(0.016, 0.046, 0.018, 0.006), feltMat), hamPivot).position.set(-0.158, 0.036, 0); // felt head
  own(K, "hammer", new THREE.Mesh(rbox(0.012, 0.02, 0.018, 0.004), woodMat), hamPivot).position.set(-0.156, 0.022, 0); // moulding
  own(K, "hammer", new THREE.Mesh(box(0.018, 0.016, 0.30), mapleMat), rootG).position.set(-0.035, 0.166, -0.06); // hammer rail

  // ── 4. backcheck & repetition lever ──
  const bcG = K.group("backcheck"); rootG.add(bcG);
  const bcPivot = new THREE.Group(); bcPivot.position.set(-0.285, 0.05, ZB); bcG.add(bcPivot);
  own(K, "backcheck", new THREE.Mesh(cyl(0.002, 0.085, 8), K.mat("backcheck", "wire")), bcPivot).position.set(0, 0.0425, 0);
  own(K, "backcheck", new THREE.Mesh(rbox(0.012, 0.03, 0.016, 0.003), leatherMat), bcPivot).position.set(0.004, 0.092, 0);
  own(K, "backcheck", new THREE.Mesh(box(0.03, 0.008, 0.014), woodMat), bcPivot).position.set(-0.004, 0.0, 0);
  // repetition lever on wippen
  const repPivot = new THREE.Group(); repPivot.position.set(0.13, 0.012, 0.0); wipPivot.add(repPivot);
  seg("backcheck", repPivot, [0, 0, 0.014], [0.085, 0.012, 0.014], 0.006, 0.008, woodMat);
  own(K, "backcheck", new THREE.Mesh(box(0.007, 0.022, 0.008), woodMat), repPivot).position.set(0.0, 0.004, 0.014);

  // ── 5. damper ──
  const dmG = K.group("damper"); rootG.add(dmG);
  const dampLift = new THREE.Group(); dmG.add(dampLift);
  own(K, "damper", new THREE.Mesh(rbox(0.04, 0.012, 0.03, 0.003), feltRed), dampLift).position.set(-0.30, 0.233, ZB);
  own(K, "damper", new THREE.Mesh(box(0.038, 0.008, 0.028), woodMat), dampLift).position.set(-0.30, 0.243, ZB);
  own(K, "damper", new THREE.Mesh(cyl(0.002, 0.10, 8), K.mat("damper", "wire")), dampLift).position.set(-0.30, 0.19, ZB);
  own(K, "damper", new THREE.Mesh(box(0.075, 0.008, 0.012), woodMat), dampLift).position.set(-0.292, 0.138, ZB); // damper lever
  own(K, "damper", new THREE.Mesh(box(0.016, 0.016, 0.30), mapleMat), dmG).position.set(-0.325, 0.14, -0.06); // damper lever rail
  // extra dampers (context) for sustain pedal "all dampers"
  [-0.19, -0.15, -0.05, -0.01].forEach((z) => { own(K, "damper", new THREE.Mesh(rbox(0.04, 0.012, 0.028, 0.003), feltRed), dampLift).position.set(-0.30, 0.233, z); own(K, "damper", new THREE.Mesh(cyl(0.002, 0.10, 8), K.mat("damper", "wire")), dampLift).position.set(-0.30, 0.19, z); });

  // ── 8. sustainPedal ──
  const pdG = K.group("sustainPedal"); rootG.add(pdG);
  own(K, "sustainPedal", new THREE.Mesh(box(0.05, 0.19, 0.05), darkWood), pdG).position.set(0.10, -0.10, 0.02); // lyre post
  const pedalPivot = new THREE.Group(); pedalPivot.position.set(0.10, -0.19, 0.04); pdG.add(pedalPivot);
  [-0.03, 0, 0.03].forEach((dz, i) => { const pd = own(K, "sustainPedal", new THREE.Mesh(rbox(0.014, 0.008, 0.08, 0.003), K.mat("sustainPedal", "brass")), i === 2 ? pedalPivot : pdG); if (i === 2) pd.position.set(dz, 0, 0.035); else pd.position.set(0.10 + dz, -0.19, 0.075); });
  const rod = own(K, "sustainPedal", new THREE.Mesh(cyl(0.0035, 0.31, 10), woodMat), pdG); rod.position.set(0.10, -0.03, -0.005);
  own(K, "sustainPedal", new THREE.Mesh(box(0.44, 0.008, 0.012), woodMat), pdG).position.set(-0.11, 0.128, -0.005); // trapwork lever / lift rail under damper levers
  const pdGlow = glow(pdG, new THREE.TorusGeometry(0.03, 0.004, 8, 24), 0xf59e0b, 0.0);
  pdGlow.rotation.x = Math.PI / 2; pdGlow.position.set(0.13, -0.186, 0.08);

  const lb = [
    mkLabel19(K.root, "KEY SEESAW · BALANCE PIN", "#f59e0b", 0.14, 0.30, 0.0, 0.22),
    mkLabel19(K.root, "WIPPEN LIFTS L-JACK", "#fb923c", -0.10, 0.30, 0.0, 0.22),
    mkLabel19(K.root, "ESCAPEMENT · HAMMER FLIES", "#ef4444", -0.10, 0.30, 0.0, 0.22),
    mkLabel19(K.root, "DAMPER UP · SOUNDBOARD", "#38bdf8", -0.18, 0.30, 0.0, 0.22),
    mkLabel19(K.root, "BACKCHECK · REPETITION", "#a855f7", -0.14, 0.30, 0.0, 0.22),
    mkLabel19(K.root, "SUSTAIN PEDAL · ALL DAMPERS", "#22c55e", 0.05, 0.30, 0.0, 0.22),
  ];

  const hud = makeGrandPianoHud();
  const CAMS = [
    [[0.06, 0.04, -0.05], 0.42, [0.10, 0.22, 0.97]],
    [[-0.12, 0.10, -0.08], 0.24, [0.05, 0.15, 0.99]],
    [[-0.10, 0.15, -0.08], 0.20, [0.05, 0.12, 0.99]],
    [[-0.20, 0.20, -0.08], 0.32, [0.25, 0.40, 0.88]],
    [[-0.12, 0.11, -0.08], 0.22, [0.0, 0.15, 0.99]],
    [[-0.04, 0.06, -0.04], 0.46, [0.20, 0.25, 0.95]],
  ];

  return {
    K, closeup: "hammer", closeDir: [0.1, 0.2, 1.0], steps: GPIANO_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      keyLever: [0.03, -0.03, 0.05], escapement: [-0.02, -0.03, 0.08], hammer: [0.0, 0.05, 0.08], backcheck: [-0.05, 0.0, 0.09],
      damper: [-0.03, 0.07, 0.03], strings: [0, 0.06, -0.02], soundboard: [0, -0.02, -0.06], sustainPedal: [0.05, -0.06, 0.05],
    },
    animate(t) {
      const p = t % GPIANO_T, S = grandPianoState(p), ph = S.ph;
      keyPivot.rotation.z = -0.05 * S.keyDown;
      wipPivot.rotation.z = 0.07 * S.wipLift;
      jackPivot.rotation.z = 0.5 * S.jackTrip;
      hamPivot.rotation.z = S.hammerUp * 0.42;
      bcPivot.rotation.z = 0.35 * S.keyDown;
      dampLift.position.y = 0.018 * S.damperUp;
      pedalPivot.rotation.x = 0.22 * S.pedal;
      rod.position.y = -0.03 + 0.012 * S.pedal;
      const vib = S.stringVib;
      strings.forEach((s, i) => { s.position.y = 0.226 + vib * 0.0025 * Math.sin(t * 55 + i * 1.3); });
      strGlow.material.opacity = vib * (0.3 + 0.2 * Math.abs(Math.sin(t * 14)));
      sbGlow.material.opacity = vib * (0.22 + 0.14 * Math.abs(Math.sin(t * 9)));
      setEm(spruceMat, [0.95, 0.7, 0.25], vib * 0.35);
      jackGlow.material.opacity = S.jackTrip > 0.5 ? 0.7 : 0.0;
      pdGlow.material.opacity = S.pedal * (0.45 + 0.3 * Math.sin(t * 6));
      fadeLb19(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
export function buildSaxophone() {
  const K = new Kit();
  const rootG = new THREE.Group();
  rootG.position.set(0, 0.0, 0);
  K.root.add(rootG);

  const brassCut = new THREE.MeshPhysicalMaterial({ color: 0xd9ad4f, metalness: 0.9, roughness: 0.3, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide, clearcoat: 0.3 });
  const brassSolid = new THREE.MeshPhysicalMaterial({ color: 0xd9ad4f, metalness: 0.95, roughness: 0.25, clearcoat: 0.35 });
  const rubberMat = new THREE.MeshPhysicalMaterial({ color: 0x14161a, roughness: 0.45, clearcoat: 0.3 });
  const caneMat = new THREE.MeshPhysicalMaterial({ color: 0xe3c27a, roughness: 0.75 });
  const pearlMat = new THREE.MeshPhysicalMaterial({ color: 0xf6f1e6, roughness: 0.15, clearcoat: 1, iridescence: 0.6 });
  const padMat = new THREE.MeshPhysicalMaterial({ color: 0x9a6234, roughness: 0.85 });

  // centerline points
  const P_MP0 = [0.12, 0.44, 0], P_MP1 = [0.065, 0.405, 0];
  const neckPts = [[0.065, 0.405, 0], [0.035, 0.375, 0], [0.0, 0.34, 0], [-0.012, 0.30, 0], [-0.012, 0.26, 0]];
  const bodyPts = [[-0.012, 0.26, 0], [-0.012, 0.12, 0], [-0.012, 0.0, 0], [-0.012, -0.08, 0]];
  const bowPts = [[-0.012, -0.08, 0], [-0.005, -0.15, 0], [0.03, -0.19, 0], [0.075, -0.16, 0], [0.088, -0.10, 0]];
  const bellPts = [[0.088, -0.10, 0], [0.092, -0.02, 0], [0.10, 0.06, 0], [0.115, 0.12, 0]];

  // 1. mouthpieceReed — hard-rubber mouthpiece, cane reed, ligature
  const mpG = K.group("mouthpieceReed"); rootG.add(mpG);
  const mpDir = new THREE.Vector3(P_MP0[0] - P_MP1[0], P_MP0[1] - P_MP1[1], 0).normalize();
  const mp = own(K, "mouthpieceReed", new THREE.Mesh(cyl(0.017, 0.075, 20, 0.009), rubberMat), mpG);
  alignY(mp, [mpDir.x, mpDir.y, 0]); mp.position.set((P_MP0[0] + P_MP1[0]) / 2, (P_MP0[1] + P_MP1[1]) / 2, 0);
  const reedPivot = new THREE.Group(); reedPivot.position.set(0.112, 0.428, 0.012); mpG.add(reedPivot);
  const reed = own(K, "mouthpieceReed", new THREE.Mesh(box(0.05, 0.0022, 0.013), caneMat), reedPivot);
  reed.rotation.z = Math.atan2(mpDir.y, mpDir.x); reed.position.set(-0.024, 0, 0);
  // place reed along mouthpiece underside: simpler orientation
  reed.rotation.set(0, 0, Math.atan2(-mpDir.x, -mpDir.y) * 0 + Math.atan2(mpDir.y, mpDir.x));
  const lig = own(K, "mouthpieceReed", new THREE.Mesh(new THREE.TorusGeometry(0.0145, 0.0025, 8, 20), K.mat("mouthpieceReed", "steel")), mpG);
  lig.position.set(0.1, 0.424, 0); lig.quaternion.copy(mp.quaternion); lig.rotateX(Math.PI / 2);
  [-0.006, 0.006].forEach((dz) => { const sc = own(K, "mouthpieceReed", new THREE.Mesh(cyl(0.0025, 0.006, 8), K.mat("mouthpieceReed", "steel")), mpG); sc.position.set(0.104, 0.43, dz + 0.012 * 0 + 0.0); sc.rotation.x = Math.PI / 2; sc.position.z = dz > 0 ? 0.014 : -0.014; });
  const breath = [];
  for (let i = 0; i < 3; i++) { const b = glow(mpG, new THREE.RingGeometry(0.006 + i * 0.004, 0.0075 + i * 0.004, 16), 0x7dd3fc, 0); b.position.set(0.13 + i * 0.012, 0.455 + i * 0.008, 0); breath.push(b); }

  // 2. octaveNeck — curved neck + octave vent
  const nkG = K.group("octaveNeck"); rootG.add(nkG);
  own(K, "octaveNeck", new THREE.Mesh(tube(neckPts, 0.013, 40), brassSolid), nkG);
  const vent = own(K, "octaveNeck", new THREE.Mesh(cyl(0.0045, 0.008, 12), K.mat("octaveNeck", "brass")), nkG);
  vent.rotation.x = Math.PI / 2; vent.position.set(-0.004, 0.345, 0.012);
  const octPadPivot = new THREE.Group(); octPadPivot.position.set(-0.004, 0.352, 0.014); nkG.add(octPadPivot);
  const octPad = own(K, "octaveNeck", new THREE.Mesh(cyl(0.006, 0.003, 14), padMat), octPadPivot);
  octPad.rotation.x = Math.PI / 2; octPad.position.set(0.007, -0.004, 0.002);
  const octGlow = glow(nkG, new THREE.SphereGeometry(0.007, 12, 12), 0xa855f7, 0);

  octGlow.position.set(-0.004, 0.345, 0.02);

  // 3. conicalBore — conical brass body (translucent cutaway) with tone-hole chimneys
  const bdG = K.group("conicalBore"); rootG.add(bdG);
  const body = own(K, "conicalBore", new THREE.Mesh(cyl(0.024, 0.35, 32, 0.014, true), brassCut), bdG);
  body.position.set(-0.012, 0.085, 0);
  const holeYs = [0.21, 0.16, 0.11, 0.06, 0.01, -0.04];
  const holes = [];
  holeYs.forEach((y, i) => {
    const r = 0.014 + (0.26 - y) / 0.35 * 0.010;
    const ch = own(K, "toneHoles", new THREE.Mesh(cyl(0.011 + i * 0.0008, 0.012, 16, 0.011 + i * 0.0008, true), brassSolid), K.group("toneHoles", rootG));
    ch.rotation.x = Math.PI / 2; ch.position.set(-0.012, y, r + 0.004);
    holes.push({ y, r });
  });

  // 5. toneHoles — leather resonator pads on pad cups
  const thG = K.parts["toneHoles"].obj;
  const padPivots = [];
  holes.forEach(({ y, r }, i) => {
    const pv = new THREE.Group(); pv.position.set(-0.012 + 0.014, y + 0.012, r + 0.012); rootG.add(pv);
    const cup = own(K, "toneHoles", new THREE.Mesh(cyl(0.013 + i * 0.0008, 0.004, 18), K.mat("toneHoles", "brass")), pv);
    cup.rotation.x = Math.PI / 2; cup.position.set(-0.014, -0.012, 0.004);
    const pad = own(K, "toneHoles", new THREE.Mesh(cyl(0.0115 + i * 0.0008, 0.0025, 18), padMat), pv);
    pad.rotation.x = Math.PI / 2; pad.position.set(-0.014, -0.012, 0.0015);
    const res = own(K, "toneHoles", new THREE.Mesh(cyl(0.004, 0.002, 12), pearlMat), pv);
    res.rotation.x = Math.PI / 2; res.position.set(-0.014, -0.012, 0.0);
    padPivots.push(pv);
  });

  // 4. keyLinkage — pearl keys + spring-loaded rods
  const klG = K.group("keyLinkage"); rootG.add(klG);
  holeYs.forEach((y, i) => {
    const rod = own(K, "keyLinkage", new THREE.Mesh(cyl(0.0022, 0.05, 8), K.mat("keyLinkage", "brass")), klG);
    rod.position.set(0.024, y + 0.004, 0.03);
    const arm = own(K, "keyLinkage", new THREE.Mesh(box(0.024, 0.003, 0.003), K.mat("keyLinkage", "brass")), klG);
    arm.position.set(0.013, y + 0.012, 0.036);
    const pearl = own(K, "keyLinkage", new THREE.Mesh(cyl(0.009, 0.003, 18), pearlMat), klG);
    pearl.rotation.x = Math.PI / 2; pearl.position.set(0.036, y + 0.004, 0.03);
    const spr = own(K, "keyLinkage", new THREE.Mesh(helix(0.0035, 0.012, 4, 0.0007), K.mat("keyLinkage", "steel")), klG);
    spr.position.set(0.024, y - 0.004, 0.03);
  });
  // side rods along body
  [0.03, -0.03].forEach((dx) => { const r = own(K, "keyLinkage", new THREE.Mesh(cyl(0.002, 0.30, 8), K.mat("keyLinkage", "brass")), klG); r.position.set(-0.012 + dx * 0.9, 0.09, -0.026); });

  // 6. bowSection — U bow + key guards
  const bwG = K.group("bowSection"); rootG.add(bwG);
  own(K, "bowSection", new THREE.Mesh(tube(bowPts, 0.026, 40), brassCut), bwG);
  [0.0, 0.075].forEach((x, i) => {
    const gd = own(K, "bowSection", new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.0018, 6, 20, Math.PI), K.mat("bowSection", "brass")), bwG);
    gd.position.set(x + (i ? 0.012 : -0.006), -0.15, 0.026); gd.rotation.x = 0.2;
  });

  // 7. brassBell — flared bell
  const blG = K.group("brassBell"); rootG.add(blG);
  const bell = own(K, "brassBell", new THREE.Mesh(lathe([[0.027, 0], [0.03, 0.08], [0.04, 0.16], [0.062, 0.21], [0.068, 0.222], [0.064, 0.226]], 40), brassCut), blG);
  bell.position.set(0.088, -0.10, 0); bell.rotation.z = -0.08;
  const bellRim = own(K, "brassBell", new THREE.Mesh(new THREE.TorusGeometry(0.066, 0.003, 8, 40), brassSolid), blG);
  bellRim.rotation.x = Math.PI / 2; bellRim.position.set(0.106, 0.122, 0);
  const bellWaves = [];
  for (let i = 0; i < 3; i++) { const w = glow(blG, new THREE.RingGeometry(0.03 + i * 0.018, 0.034 + i * 0.018, 32), 0xfbbf24, 0); w.position.set(0.11, 0.14 + i * 0.025, 0); w.rotation.x = -0.3; bellWaves.push(w); }

  // 8. airColumn — glowing standing-wave ribbon inside the bore
  const acG = K.group("airColumn"); rootG.add(acG);
  const colPts = [[0.085, 0.42, 0], ...neckPts, ...bodyPts.slice(1), ...bowPts.slice(1), ...bellPts.slice(1)];
  const ribbon = waveRibbon(acG, colPts, 0x38bdf8);
  const ribbonCore = own(K, "airColumn", new THREE.Mesh(tube(colPts, 0.0018, 80), glowMat(0x7dd3fc, 0.25)), acG);

  const lb = [
    mkLabel19(K.root, "CANE REED VIBRATES", "#f59e0b", 0.16, 0.50, 0.02, 0.20),
    mkLabel19(K.root, "CONICAL BORE WAVE", "#38bdf8", -0.12, 0.30, 0.02, 0.20),
    mkLabel19(K.root, "PEARL KEYS & RODS", "#ef4444", 0.14, 0.20, 0.04, 0.20),
    mkLabel19(K.root, "TONE HOLES SET PITCH", "#22c55e", 0.12, 0.10, 0.06, 0.20),
    mkLabel19(K.root, "OCTAVE VENT SPLITS WAVE", "#a855f7", -0.12, 0.40, 0.02, 0.22),
    mkLabel19(K.root, "FLARED BELL RADIATES", "#fb923c", 0.20, 0.20, 0.02, 0.20),
  ];

  const hud = makeSaxophoneHud();
  const CAMS = [
    [[0.05, 0.39, 0.0], 0.17, [0.35, 0.25, 0.90]],
    [[0.03, 0.12, 0.0], 0.40, [0.25, 0.18, 0.95]],
    [[0.01, 0.10, 0.03], 0.36, [0.45, 0.20, 0.87]],
    [[0.03, 0.10, 0.03], 0.40, [0.30, 0.15, 0.94]],
    [[0.02, 0.20, 0.0], 0.38, [-0.35, 0.22, 0.91]],
    [[0.03, 0.12, 0.0], 0.42, [0.30, 0.22, 0.93]],
  ];

  return {
    K, closeup: "mouthpieceReed", closeDir: [0.4, 0.3, 0.9], steps: SAX_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      mouthpieceReed: [0.05, 0.05, 0.02], octaveNeck: [0.0, 0.04, -0.03], conicalBore: [-0.05, 0, -0.02], keyLinkage: [0.06, 0, 0.05],
      toneHoles: [0.0, 0, 0.09], bowSection: [0.0, -0.06, 0.0], brassBell: [0.03, 0.06, 0.0], airColumn: [0, 0, 0.12],
    },
    animate(t) {
      const p = t % SAX_T, S = saxophoneState(p), ph = S.ph;
      reedPivot.rotation.x = Math.sin(t * 60) * 0.10 * S.reed;
      breath.forEach((b, i) => { const k = (t * 1.2 + i * 0.33) % 1; b.material.opacity = ph === 0 ? (1 - k) * 0.7 : 0.05; });
      // pads: closed count from bottom? treat first S.closed pads as closed, others open (lifted)
      padPivots.forEach((pv, i) => {
        const open = i >= S.closed;
        const target = open ? -0.55 : 0;
        pv.rotation.x += (target - pv.rotation.x) * 0.15;
      });
      const octOpen = S.octave > 0.5;
      octPadPivot.rotation.x += ((octOpen ? 0.9 : 0) - octPadPivot.rotation.x) * 0.15;
      octGlow.material.opacity = octOpen ? 0.55 + 0.3 * Math.sin(t * 8) : 0.0;
      const mode = octOpen ? 2 : 1, eff = Math.max(0.3, S.openLen);
      ribbon.mesh.material.opacity = 0.25 + 0.6 * S.wave;
      ribbon.mesh.material.color.set(octOpen ? 0xa855f7 : 0x38bdf8);
      ribbon.update((u) => (u <= eff ? Math.sin((u / eff) * Math.PI * mode) : 0) * Math.cos(t * 9) * 0.010 * S.wave + 0.0005);
      bellWaves.forEach((w, i) => { const k = (t * 0.9 + i * 0.33) % 1; w.material.opacity = ph === 5 ? (1 - k) * 0.7 : 0.04; w.position.y = 0.14 + k * 0.08; w.scale.setScalar(1 + k * 0.8); });
      setEm(brassSolid, [0.85, 0.65, 0.2], ph === 5 ? 0.3 : 0.05);
      fadeLb19(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #82 小號 Piston-Valve Trumpet
// ═══════════════════════════════════════════════════════════════════════════════
export function buildTrumpet() {
  const K = new Kit();
  const rootG = new THREE.Group();
  rootG.position.set(0, 0.02, 0);
  K.root.add(rootG);

  const brassSolid = new THREE.MeshPhysicalMaterial({ color: 0xd9ad4f, metalness: 0.95, roughness: 0.22, clearcoat: 0.4 });
  const brassCut = new THREE.MeshPhysicalMaterial({ color: 0xe0b657, metalness: 0.9, roughness: 0.28, transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide, clearcoat: 0.3 });
  const lipMat = new THREE.MeshPhysicalMaterial({ color: 0xd97a78, roughness: 0.5 });
  const valveCols = [0xf59e0b, 0x22c55e, 0x38bdf8];

  const tubeXZ = (pts, r, parent, id, mat) => own(K, id, new THREE.Mesh(tube(pts, r, 64), mat), parent);

  // 1. mouthpiece — cup mouthpiece + buzzing lips
  const mpG = K.group("mouthpiece"); rootG.add(mpG);
  const cup = own(K, "mouthpiece", new THREE.Mesh(lathe([[0.004, 0], [0.006, 0.03], [0.012, 0.04], [0.017, 0.046], [0.017, 0.05], [0.012, 0.05], [0.009, 0.044]], 32), brassSolid), mpG);
  cup.rotation.z = Math.PI / 2; cup.position.set(-0.40, 0.06, 0);
  const lips = new THREE.Group(); lips.position.set(-0.404, 0.06, 0); mpG.add(lips);
  [0.006, -0.006].forEach((dy) => { const l = own(K, "mouthpiece", new THREE.Mesh(rbox(0.008, 0.009, 0.03, 0.003), lipMat), lips); l.position.set(0, dy, 0); });
  const lipGlow = glow(mpG, new THREE.RingGeometry(0.012, 0.018, 24), 0xfb7185, 0); lipGlow.rotation.y = Math.PI / 2; lipGlow.position.set(-0.40, 0.06, 0);

  // 2. tuningSlide — tapered leadpipe + main tuning slide (U)
  const tsG = K.group("tuningSlide"); rootG.add(tsG);
  const lead = own(K, "tuningSlide", new THREE.Mesh(cyl(0.005, 0.17, 16, 0.0065), brassSolid), tsG);
  lead.rotation.z = Math.PI / 2; lead.position.set(-0.265, 0.06, 0);
  tubeXZ([[-0.18, 0.06, 0], [-0.15, 0.06, 0], [-0.13, 0.045, 0], [-0.13, 0.0, -0.012], [-0.15, -0.03, -0.012], [-0.30, -0.03, -0.012], [-0.335, -0.005, -0.012], [-0.335, 0.035, -0.012], [-0.31, 0.06, -0.012], [-0.20, 0.06, -0.012]], 0.0065, tsG, "tuningSlide", brassSolid);
  tubeXZ([[-0.20, 0.06, -0.012], [-0.10, 0.06, -0.012], [-0.075, 0.05, 0]], 0.0068, tsG, "tuningSlide", brassSolid);

  // 3-5. valves
  const valveIds = ["valve1", "valve2", "valve3"];
  const vx = [-0.03, 0.015, 0.06];
  const pistons = [], caps = [];
  vx.forEach((x, i) => {
    const g = K.group(valveIds[i]); rootG.add(g);
    const casing = own(K, valveIds[i], new THREE.Mesh(cyl(0.016, 0.11, 24, 0.016, true), brassCut), g);
    casing.position.set(x, 0.045, 0);
    own(K, valveIds[i], new THREE.Mesh(cyl(0.018, 0.006, 24), brassSolid), g).position.set(x, -0.012, 0);
    const pg = new THREE.Group(); pg.position.set(x, 0, 0); g.add(pg);
    const piston = own(K, valveIds[i], new THREE.Mesh(cyl(0.0135, 0.085, 20), K.mat(valveIds[i], i === 1 ? "steel" : "brass")), pg);
    piston.position.set(0, 0.05, 0);
    // ports (dark holes) on piston
    [0.035, 0.06].forEach((py) => { const h = own(K, valveIds[i], new THREE.Mesh(cyl(0.0045, 0.028, 10), K.mat(valveIds[i], "dark")), pg); h.rotation.x = Math.PI / 2; h.position.set(0, py, 0); });
    const stem = own(K, valveIds[i], new THREE.Mesh(cyl(0.0035, 0.05, 10), K.mat(valveIds[i], "steel")), pg);
    stem.position.set(0, 0.12, 0);
    const cap = own(K, valveIds[i], new THREE.Mesh(cyl(0.013, 0.006, 20), K.mat(valveIds[i], "white")), pg);
    cap.position.set(0, 0.147, 0);
    pistons.push(pg); caps.push(cap);
    // finger glow
  });

  // valve tubing loops behind (in -z)
  const loopSpecs = [
    { id: "valve1", x: -0.03, ext: 0.075, drop: -0.045 },
    { id: "valve2", x: 0.015, ext: 0.04, drop: -0.025 },
    { id: "valve3", x: 0.06, ext: 0.12, drop: -0.065 },
  ];
  const loopGlows = [];
  loopSpecs.forEach((L, i) => {
    const g = K.parts[L.id].obj;
    const pts = [[L.x, 0.03, -0.012], [L.x, 0.03, -0.05], [L.x - 0.012, L.drop, -0.06 - L.ext * 0.3], [L.x, L.drop - 0.01, -0.06 - L.ext], [L.x + 0.012, L.drop, -0.06 - L.ext * 0.3], [L.x, 0.065, -0.05], [L.x, 0.065, -0.012]];
    tubeXZ(pts, 0.0062, g, L.id, brassSolid);
    const gl = glow(g, tube(pts, 0.0035, 48), valveCols[i], 0);
    loopGlows.push(gl);
  });
  // connecting tubes between valves
  const conn = K.group("valve2");
  tubeXZ([[-0.075, 0.05, 0], [-0.045, 0.055, 0]], 0.0065, conn, "valve2", brassSolid);
  tubeXZ([[-0.015, 0.06, 0], [0.0, 0.06, 0]], 0.0065, conn, "valve2", brassSolid);
  tubeXZ([[0.03, 0.06, 0], [0.045, 0.06, 0]], 0.0065, conn, "valve2", brassSolid);

  // 6. valvePorts — springs inside top of casings + port indicators
  const vpG = K.group("valvePorts"); rootG.add(vpG);
  const springs = [];
  vx.forEach((x, i) => {
    const sp = own(K, "valvePorts", new THREE.Mesh(helix(0.009, 0.03, 5, 0.0012), K.mat("valvePorts", "steel")), vpG);
    sp.position.set(x, 0.07, 0); springs.push(sp);
    own(K, "valvePorts", new THREE.Mesh(cyl(0.0175, 0.008, 24), brassSolid), vpG).position.set(x, 0.104, 0);
  });

  // 7. waterKey — spit valve on third slide
  const wkG = K.group("waterKey"); rootG.add(wkG);
  const wkPivot = new THREE.Group(); wkPivot.position.set(0.06, -0.075, -0.18); wkG.add(wkPivot);
  own(K, "waterKey", new THREE.Mesh(cyl(0.004, 0.012, 12), K.mat("waterKey", "brass")), wkG).position.set(0.06, -0.07, -0.18);
  const lever = own(K, "waterKey", new THREE.Mesh(box(0.03, 0.003, 0.008), K.mat("waterKey", "brass")), wkPivot);
  lever.position.set(0.018, 0.0, 0.012);
  const cork = own(K, "waterKey", new THREE.Mesh(cyl(0.005, 0.004, 12), new THREE.MeshPhysicalMaterial({ color: 0xc9a36b, roughness: 0.9 })), wkPivot);
  cork.position.set(0.0, 0.004, 0);
  const dropGlow = glow(wkG, new THREE.SphereGeometry(0.005, 10, 10), 0x38bdf8, 0); dropGlow.position.set(0.06, -0.09, -0.18);

  // 8. brassBell — bell pipe, bow, flared bell + standing wave
  const blG = K.group("brassBell"); rootG.add(blG);
  tubeXZ([[0.075, 0.06, 0], [0.16, 0.06, 0], [0.30, 0.06, 0]], 0.0075, blG, "brassBell", brassSolid);
  tubeXZ([[0.16, 0.06, 0], [0.19, 0.03, -0.02], [0.17, -0.02, -0.03], [0.12, -0.035, -0.03], [0.10, 0.0, -0.03], [0.13, 0.02, -0.03]], 0.007, blG, "brassBell", brassSolid);
  const bell = own(K, "brassBell", new THREE.Mesh(lathe([[0.008, 0], [0.011, 0.08], [0.02, 0.13], [0.04, 0.165], [0.058, 0.185], [0.062, 0.19], [0.058, 0.193]], 48), brassCut), blG);
  bell.rotation.z = -Math.PI / 2; bell.position.set(0.30, 0.06, 0);
  const bellRim = own(K, "brassBell", new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.0028, 8, 48), brassSolid), blG);
  bellRim.rotation.y = Math.PI / 2; bellRim.position.set(0.49, 0.06, 0);
  const bellWaves = [];
  for (let i = 0; i < 3; i++) { const w = glow(blG, new THREE.RingGeometry(0.03 + i * 0.015, 0.034 + i * 0.015, 32), 0xfbbf24, 0); w.rotation.y = Math.PI / 2; w.position.set(0.51 + i * 0.025, 0.06, 0); bellWaves.push(w); }

  // airflow indicator (part of bell standing wave)
  const flowPts = [[-0.39, 0.06, 0], [-0.18, 0.06, 0], [-0.13, 0.0, -0.012], [-0.32, -0.02, -0.012], [-0.31, 0.06, -0.012], [-0.08, 0.055, 0], [0.075, 0.06, 0], [0.30, 0.06, 0], [0.49, 0.06, 0]];
  const airFlow = waveRibbon(blG, flowPts, 0xfbbf24, 0.003);
  // straight-through glow across valve block
  const straightGlow = glow(rootG, tube([[-0.05, 0.058, 0], [0.075, 0.06, 0]], 0.003, 8), 0xfde68a, 0);

  const lb = [
    mkLabel19(K.root, "LIPS BUZZ IN CUP", "#f59e0b", -0.33, 0.15, 0.02, 0.20),
    mkLabel19(K.root, "ALL PISTONS UP · OPEN", "#fb923c", 0.0, 0.26, 0.02, 0.22),
    mkLabel19(K.root, "VALVE 2 · −1 SEMITONE", "#22c55e", 0.02, 0.26, -0.05, 0.22),
    mkLabel19(K.root, "VALVE 1 −2 · VALVE 3 −3", "#38bdf8", 0.02, 0.26, -0.05, 0.22),
    mkLabel19(K.root, "7 COMBOS · SPRINGS BACK", "#a855f7", 0.0, 0.26, 0.02, 0.22),
    mkLabel19(K.root, "FLARED BELL PROJECTS", "#ef4444", 0.40, 0.22, 0.02, 0.20),
  ];

  const hud = makeTrumpetHud();
  const CAMS = [
    [[-0.33, 0.05, 0], 0.20, [0.35, 0.25, 0.90]],
    [[0.04, 0.02, -0.02], 0.50, [0.20, 0.35, 0.91]],
    [[0.015, 0.02, -0.05], 0.30, [0.30, 0.30, -0.90]],
    [[0.015, 0.02, -0.06], 0.32, [-0.35, 0.30, -0.89]],
    [[0.015, 0.04, 0.0], 0.34, [0.15, 0.35, 0.92]],
    [[0.04, 0.02, 0.0], 0.52, [0.25, 0.30, 0.92]],
  ];

  return {
    K, closeup: "valve2", closeDir: [0.3, 0.3, 0.9], steps: TRUMPET_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      mouthpiece: [-0.07, 0.01, 0], tuningSlide: [-0.03, -0.04, -0.03], valve1: [-0.03, 0.06, 0.02], valve2: [0, 0.08, 0.03],
      valve3: [0.03, 0.06, 0.02], valvePorts: [0, 0.10, 0], waterKey: [0.02, -0.06, -0.05], brassBell: [0.07, 0, 0.02],
    },
    animate(t) {
      const p = t % TRUMPET_T, S = trumpetState(p), ph = S.ph;
      const buzz = Math.sin(t * 50) * 0.0018 * S.buzz;
      lips.children; lipMat; 
      lips.scale.y = 1 + Math.sin(t * 50) * 0.08 * S.buzz;
      lipGlow.material.opacity = ph === 0 ? 0.45 + 0.35 * Math.abs(Math.sin(t * 12)) : 0.05;
      pistons.forEach((pg, i) => {
        const target = -0.022 * S.v[i];
        pg.position.y += (target - pg.position.y) * 0.2;
        springs[i].scale.y = 1 + pg.position.y / 0.03 * 0.0 - S.v[i] * 0.35;
      });
      loopGlows.forEach((gl, i) => { gl.material.opacity = S.v[i] ? 0.6 + 0.3 * Math.sin(t * 8 + i) : 0.0; });
      straightGlow.material.opacity = S.v[0] || S.v[1] || S.v[2] ? 0.05 : 0.55 + 0.25 * Math.sin(t * 7);
      airFlow.mesh.material.opacity = 0.35 + 0.45 * S.buzz;
      airFlow.update((u) => Math.sin(u * Math.PI * 6 - t * 10) * 0.004 * S.buzz + 0.0004);
      const wkOpen = ph === 5 && S.u > 0.15 && S.u < 0.6;
      wkPivot.rotation.x += ((wkOpen ? -0.6 : 0) - wkPivot.rotation.x) * 0.15;
      dropGlow.material.opacity = wkOpen ? 0.7 : 0.0;
      dropGlow.position.y = -0.09 - (wkOpen ? ((t * 0.8) % 1) * 0.03 : 0);
      bellWaves.forEach((w, i) => { const k = (t * 0.9 + i * 0.33) % 1; w.material.opacity = ph === 5 ? (1 - k) * 0.75 : 0.05; w.position.x = 0.50 + k * 0.09; w.scale.setScalar(1 + k * 0.9); });
      setEm(brassSolid, [0.85, 0.65, 0.2], ph === 5 ? 0.3 : 0.05);
      fadeLb19(lb, ph);
      hud.draw(p);
    },
  };
}
