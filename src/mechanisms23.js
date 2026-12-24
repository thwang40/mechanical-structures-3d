import * as THREE from "three";
import { Kit, cyl, box, rbox, tube, lathe, helix, gear, extrude, sm, TAU } from "./mechanisms.js";
import {
  ERHU_T, ERHU_STEPS, erhuState, FLUTE_T, FLUTE_STEPS, fluteState, HORN_T, HORN_STEPS, frenchHornState,
  makeErhuHud, makeFluteHud, makeFrenchHornHud,
} from "./medviz.js";

function mkLabel23(parent, text, color, x, y, z, w = 0.22) {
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
const fadeLb23 = (arr, ph) => arr.forEach((l, i) => {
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
// #92 二胡 Erhu (qianjin loop, bow hair threaded between the strings & python-skin hexagonal resonator)
// ═══════════════════════════════════════════════════════════════════════════════
function skinTexture() {
  const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d");
  g.fillStyle = "#c9a46a"; g.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 14; r++) for (let k = 0; k < 12; k++) {
    const x = k * 22 + (r % 2) * 11, y = r * 19;
    g.fillStyle = (r + k) % 3 === 0 ? "#5a3a1c" : (r + k) % 3 === 1 ? "#8a5a2b" : "#b98a4a";
    g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 9, y); g.lineTo(x, y + 9); g.lineTo(x - 9, y); g.closePath(); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function buildErhu() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0.0, -0.02, 0); rootG.rotation.y = -0.25; rootG.scale.setScalar(1.15); K.root.add(rootG);

  const hongmu = new THREE.MeshPhysicalMaterial({ color: 0x5a2a14, roughness: 0.35, clearcoat: 0.7 });
  const hongmuDark = new THREE.MeshPhysicalMaterial({ color: 0x3e1c0d, roughness: 0.4, clearcoat: 0.5 });
  const skin = new THREE.MeshPhysicalMaterial({ map: skinTexture(), roughness: 0.55, clearcoat: 0.3 });
  const hairMat = new THREE.MeshPhysicalMaterial({ color: 0xf4efe2, roughness: 0.6 });
  const silk = new THREE.MeshPhysicalMaterial({ color: 0xd9c27a, roughness: 0.7 });

  const CY = -0.24, CR = 0.072, DEP = 0.1; // resonator centre, radius, depth
  const skinZ = DEP / 2, backZ = -DEP / 2;

  // ── 8. resonator: hexagonal hardwood body, open at the back ──
  const rsG = K.group("resonator"); rootG.add(rsG);
  {
    const outer = new THREE.Shape(); const inner = new THREE.Path();
    for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; const x = Math.cos(a) * CR * 1.12, y = Math.sin(a) * CR * 1.12; i ? outer.lineTo(x, y) : outer.moveTo(x, y);
      const xi = Math.cos(a) * CR * 0.9, yi = Math.sin(a) * CR * 0.9; i ? inner.lineTo(xi, yi) : inner.moveTo(xi, yi); }
    outer.closePath(); inner.closePath(); outer.holes.push(inner);
    const walls = own(K, "resonator", new THREE.Mesh(new THREE.ExtrudeGeometry(outer, { depth: DEP, bevelEnabled: false }), hongmu), rsG);
    walls.position.set(0, CY, backZ);
    // back rim with carved lattice hint
    const rim = own(K, "resonator", new THREE.Mesh(new THREE.TorusGeometry(CR * 0.92, 0.004, 6, 6), hongmuDark), rsG); rim.position.set(0, CY, backZ - 0.001);
  }
  const backWaves = [];
  for (let i = 0; i < 3; i++) { const r = glow(rsG, new THREE.RingGeometry(0.03, 0.034, 6), 0xfbbf24, 0); r.position.set(0, CY, backZ - 0.004 - i * 0.001); backWaves.push(r); }

  // ── 7. pythonSkin: python skin membrane stretched over the front ──
  const skG = K.group("pythonSkin"); rootG.add(skG);
  const mem = own(K, "pythonSkin", new THREE.Mesh(new THREE.CircleGeometry(CR * 1.1, 6), skin), skG); mem.rotation.z = Math.PI / 6; mem.position.set(0, CY, skinZ + 0.001);
  const skinGlow = glow(skG, new THREE.CircleGeometry(CR * 1.05, 6), 0xfbbf24, 0); skinGlow.rotation.z = Math.PI / 6; skinGlow.position.set(0, CY, skinZ + 0.0025);

  // ── 3. neck: long round hardwood neck through the body ──
  const nkG = K.group("neck"); rootG.add(nkG);
  own(K, "neck", new THREE.Mesh(cyl(0.011, 0.66, 16, 0.012), hongmu), nkG).position.set(0, CY + 0.33 + 0.04, -0.03);
  // head with peg holes
  const head = own(K, "neck", new THREE.Mesh(rbox(0.03, 0.13, 0.03, 0.008), hongmuDark), nkG); head.position.set(0, 0.50, -0.03);
  // neck passes through the body: small blocks
  own(K, "neck", new THREE.Mesh(cyl(0.014, 0.02, 12), hongmuDark), nkG).position.set(0, CY + CR * 1.05, -0.03);

  // ── 2. tuningPegs: two tapered wooden pegs in the head ──
  const pgG = K.group("tuningPegs"); rootG.add(pgG);
  const pegs = [];
  [[0.515, 1], [0.47, -1]].forEach(([y, s]) => {
    const pg = new THREE.Group(); pg.position.set(0, y, -0.03); pgG.add(pg);
    const shaft = own(K, "tuningPegs", new THREE.Mesh(cyl(0.0055, 0.07, 12, 0.0075), hongmuDark), pg); shaft.rotation.z = Math.PI / 2;
    const knob = own(K, "tuningPegs", new THREE.Mesh(cyl(0.012, 0.018, 8), hongmu), pg); knob.rotation.z = Math.PI / 2; knob.position.x = s * 0.04;
    pegs.push({ pg, s });
  });

  // ── 5. strings: inner (D4) and outer (A4) strings ──
  const stG = K.group("strings"); rootG.add(stG);
  const BR_Y = CY + 0.005, BRZ_IN = skinZ + 0.011, BRZ_OUT = skinZ + 0.03;
  const QY = 0.2; // qianjin height
  const zAt = (y, zb) => -0.004 + (zb + 0.004) * (QY - y) / (QY - BR_Y);
  const strings = [
    { zb: BRZ_IN, top: 0.515, r: 0.0009 },
    { zb: BRZ_OUT, top: 0.47, r: 0.0007 },
  ];
  strings.forEach((s) => {
    rod(stG, K, "strings", [0, s.top, -0.018], [0, QY, -0.004], s.r, K.mat("strings", "steel"), 6);
    rod(stG, K, "strings", [0, QY, -0.004], [0, BR_Y, s.zb], s.r, K.mat("strings", "steel"), 6);
    rod(stG, K, "strings", [0, BR_Y, s.zb], [0, CY - CR * 0.95, s.zb - 0.002], s.r, K.mat("strings", "steel"), 6);
  });
  const ribUp = waveRibbon(stG, [[0.001, QY, -0.004], [0.001, BR_Y, BRZ_IN]], 0xf59e0b, 0.0022);
  const ribOut = waveRibbon(stG, [[-0.001, QY, -0.004], [-0.001, BR_Y, BRZ_OUT]], 0x38bdf8, 0.0022);

  // ── 4. qianjin: silk loop binding the strings to the neck ──
  const qjG = K.group("qianjin"); rootG.add(qjG);
  const qLoop = own(K, "qianjin", new THREE.Mesh(new THREE.TorusGeometry(0.019, 0.0032, 8, 28), silk), qjG); qLoop.rotation.x = Math.PI / 2; qLoop.scale.set(1, 1.0, 0.9); qLoop.position.set(0.0, QY, -0.014);
  const qGlow = glow(qjG, new THREE.TorusGeometry(0.024, 0.002, 8, 28), 0x22c55e, 0); qGlow.rotation.x = Math.PI / 2; qGlow.position.set(0, QY, -0.014);

  // ── 6. bridge: small wooden bridge resting on the skin ──
  const brG = K.group("bridge"); rootG.add(brG);
  const bridge = own(K, "bridge", new THREE.Mesh(cyl(0.009, 0.011, 12, 0.006), new THREE.MeshPhysicalMaterial({ color: 0xd9b27a, roughness: 0.55 })), brG); bridge.rotation.x = Math.PI / 2; bridge.position.set(0.0005, BR_Y, skinZ + 0.006);
  const brGlow = glow(brG, new THREE.SphereGeometry(0.012, 12, 12), 0xfb923c, 0); brGlow.position.set(0.0005, BR_Y, skinZ + 0.012);

  // ── 1. bow: bamboo bow whose hair passes between the two strings ──
  const bwG = K.group("bow"); rootG.add(bwG);
  const bowMove = new THREE.Group(); bwG.add(bowMove);
  const BY = -0.05;
  const HZ = (zAt(BY, BRZ_IN) + zAt(BY, BRZ_OUT)) / 2;
  const bamboo = new THREE.MeshPhysicalMaterial({ color: 0xc9a24e, roughness: 0.4, clearcoat: 0.5 });
  const stick = own(K, "bow", new THREE.Mesh(cyl(0.004, 0.64, 12, 0.0035), bamboo), bowMove); stick.rotation.z = Math.PI / 2; stick.position.set(0.0, BY + 0.04, HZ);
  const hair = own(K, "bow", new THREE.Mesh(box(0.6, 0.0012, 0.007), hairMat), bowMove); hair.position.set(0.0, BY, HZ);
  rod(bowMove, K, "bow", [-0.3, BY + 0.04, HZ], [-0.29, BY, HZ], 0.0035, hongmuDark, 6); // frog
  rod(bowMove, K, "bow", [0.3, BY + 0.04, HZ], [0.29, BY, HZ], 0.003, hongmuDark, 6); // tip
  own(K, "bow", new THREE.Mesh(rbox(0.024, 0.014, 0.012, 0.003), hongmuDark), bowMove).position.set(-0.3, BY + 0.022, HZ);
  const ssGlow = glow(bowMove, new THREE.SphereGeometry(0.007, 12, 12), 0xef4444, 0); ssGlow.position.set(0, BY, HZ);
  // finger pressing the inner string (appears in step 3)
  const finger = glow(stG, new THREE.SphereGeometry(0.009, 12, 12), 0xef4444, 0);

  const lb = [
    mkLabel23(K.root, "BOW HAIR BETWEEN STRINGS", "#f59e0b", -0.22, 0.1, 0.1, 0.24),
    mkLabel23(K.root, "ROSIN GRIPS · STICK-SLIP", "#ef4444", -0.22, 0.1, 0.1, 0.23),
    mkLabel23(K.root, "FINGER STOPS THE STRING", "#fb923c", -0.2, 0.2, 0.08, 0.22),
    mkLabel23(K.root, "QIANJIN SETS STRING LENGTH", "#22c55e", -0.22, 0.3, 0.06, 0.24),
    mkLabel23(K.root, "BRIDGE DRIVES THE SKIN", "#fb923c", -0.2, -0.12, 0.12, 0.22),
    mkLabel23(K.root, "PYTHON SKIN RESONATES", "#fbbf24", -0.2, -0.24, 0.12, 0.22),
  ];

  const hud = makeErhuHud();
  const CAMS = [
    [[0.0, 0.2, 0.0], 0.6, [0.45, 0.12, 0.88]],
    [[0.0, -0.02, 0.05], 0.304, [0.5, 0.25, 0.83]],
    [[0.0, 0.08, 0.0], 0.304, [0.55, 0.1, 0.83]],
    [[0.0, 0.2, 0.0], 0.224, [0.5, 0.1, 0.86]],
    [[0.0, -0.2, 0.06], 0.238, [0.45, 0.2, 0.87]],
    [[0.0, 0.2, 0.0], 0.6, [-0.45, 0.18, 0.87]],
  ];

  return {
    K, closeup: "pythonSkin", closeDir: [0.4, 0.2, 2.6], steps: ERHU_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      bow: [0.0, 0.0, 0.12], tuningPegs: [0.06, 0.02, 0], neck: [0, 0.03, -0.06], qianjin: [0, 0.0, 0.05],
      strings: [0, 0, 0.07], bridge: [0, 0, 0.05], pythonSkin: [0, 0, 0.04], resonator: [0, -0.03, -0.07],
    },
    animate(t) {
      const p = t % ERHU_T, S = erhuState(p), ph = S.ph;
      bowMove.position.x = Math.sin(t * 1.2) * 0.14 * (S.bow > 0.05 ? 1 : 0.15);
      const slip = (t * 8) % 1;
      ssGlow.material.opacity = S.bow * (0.35 + 0.55 * (slip > 0.8 ? 1 : 0.15));
      pegs.forEach(({ pg }, i) => { pg.rotation.x = ph === 3 && i === 1 ? Math.sin(t * 2) * 0.25 : 0; });
      const saw = (u, phs) => { const q = (u + phs) % 1; return q < 0.75 ? q / 0.75 * 2 - 1 : 1 - (q - 0.75) / 0.25 * 2; };
      ribUp.mesh.material.opacity = S.vib * 0.85;
      ribUp.update((u) => { const len = 1 - S.stop * 0.35; if (u < S.stop * 0.35) return 0; return saw((u - S.stop * 0.35) / len, slip) * Math.sin(((u - S.stop * 0.35) / len) * Math.PI) * 0.004 * S.vib; });
      ribOut.mesh.material.opacity = S.vib * (ph >= 5 ? 0.5 : 0.15);
      ribOut.update((u) => saw(u, slip + 0.3) * Math.sin(u * Math.PI) * 0.003 * S.vib * (ph >= 5 ? 1 : 0.2));
      const fy = QY - 0.12; finger.position.set(0.004, fy, zAt(fy, BRZ_IN) + 0.009); finger.material.opacity = S.stop * 0.8;
      qGlow.material.opacity = S.qian * (0.5 + 0.3 * Math.sin(t * 6));
      brGlow.material.opacity = S.bridge * (0.45 + 0.3 * Math.sin(t * 9));
      bridge.position.z = skinZ + 0.006 + Math.sin(t * 30) * 0.0008 * S.bridge;
      skinGlow.material.opacity = S.skin * (0.16 + 0.1 * Math.abs(Math.sin(t * 12)));
      mem.scale.z = 1;
      backWaves.forEach((r, i) => { const k = (t * 0.9 + i * 0.33) % 1; r.material.opacity = S.skin * (1 - k) * 0.7; r.scale.setScalar(1 + k * 1.6); r.position.z = backZ - 0.004 - k * 0.05; });
      fadeLb23(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #93 長笛 Concert Flute (embouchure edge-tone, Boehm key linkage & open-pipe harmonics)
// ═══════════════════════════════════════════════════════════════════════════════
export function buildFlute() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0.0, 0.06, 0); rootG.rotation.x = -0.35; rootG.rotation.z = 0.08; rootG.scale.setScalar(1.25); K.root.add(rootG);

  const silver = new THREE.MeshPhysicalMaterial({ color: 0xdfe3ea, metalness: 1, roughness: 0.16, clearcoat: 0.5 });
  const silverCut = new THREE.MeshPhysicalMaterial({ color: 0xdfe3ea, metalness: 0.9, roughness: 0.2, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide });
  const padMat = new THREE.MeshPhysicalMaterial({ color: 0xf3ead2, roughness: 0.8 });
  const lipMat = new THREE.MeshPhysicalMaterial({ color: 0xd97a78, roughness: 0.5 });
  const R = 0.011;

  const X_HEAD = -0.40, X_BODY = -0.21, X_FOOT = 0.21, X_END = 0.31;

  // ── 2. headjoint: tube with cork and crown at the closed end ──
  const hjG = K.group("headjoint"); rootG.add(hjG);
  const hj = own(K, "headjoint", new THREE.Mesh(cyl(R, X_BODY - X_HEAD, 28, R, true), silverCut), hjG); hj.rotation.z = Math.PI / 2; hj.position.set((X_HEAD + X_BODY) / 2, 0, 0);
  const cork = own(K, "headjoint", new THREE.Mesh(cyl(R - 0.001, 0.012, 20), new THREE.MeshPhysicalMaterial({ color: 0xc9a36b, roughness: 0.9 })), hjG); cork.rotation.z = Math.PI / 2; cork.position.set(X_HEAD + 0.012, 0, 0);
  const crown = own(K, "headjoint", new THREE.Mesh(cyl(R + 0.001, 0.012, 20), silver), hjG); crown.rotation.z = Math.PI / 2; crown.position.set(X_HEAD - 0.006, 0, 0);
  own(K, "headjoint", new THREE.Mesh(cyl(R + 0.0015, 0.02, 28), silver), hjG).rotation.z = Math.PI / 2;
  hjG.children[hjG.children.length - 1].position.set(X_BODY - 0.005, 0, 0);

  // ── 1. lipPlate: embouchure hole with raised lip plate ──
  const lpG = K.group("lipPlate"); rootG.add(lpG);
  const EX = -0.325;
  const plate = own(K, "lipPlate", new THREE.Mesh(rbox(0.034, 0.006, 0.024, 0.003), silver), lpG); plate.position.set(EX, R - 0.001, 0.0);
  const holeRim = own(K, "lipPlate", new THREE.Mesh(new THREE.TorusGeometry(0.0062, 0.0012, 8, 24), silver), lpG); holeRim.rotation.x = Math.PI / 2; holeRim.scale.set(1.25, 1, 1); holeRim.position.set(EX, R + 0.0025, 0);
  const lips = new THREE.Group(); lpG.add(lips);
  const lip = own(K, "lipPlate", new THREE.Mesh(rbox(0.03, 0.012, 0.02, 0.005), lipMat), lips); lip.position.set(EX - 0.008, R + 0.014, 0.0);
  const jet = glow(lpG, new THREE.ConeGeometry(0.003, 0.03, 10), 0x7dd3fc, 0); jet.rotation.z = -1.25; jet.position.set(EX - 0.006, R + 0.009, 0);
  const edgeGlow = glow(lpG, new THREE.SphereGeometry(0.005, 12, 12), 0xfbbf24, 0); edgeGlow.position.set(EX + 0.007, R + 0.002, 0);
  const jetFlow = [];
  for (let i = 0; i < 6; i++) { const d = glow(lpG, new THREE.SphereGeometry(0.0018, 8, 8), 0x7dd3fc, 0); jetFlow.push(d); }

  // ── 6. body: main tube carrying the tone holes ──
  const bdG = K.group("body"); rootG.add(bdG);
  const bdm = own(K, "body", new THREE.Mesh(cyl(R, X_FOOT - X_BODY, 28, R, true), silverCut), bdG); bdm.rotation.z = Math.PI / 2; bdm.position.set((X_BODY + X_FOOT) / 2, 0, 0);

  // ── 5. toneHoles: chimneys on the body and foot ──
  const thG = K.group("toneHoles"); rootG.add(thG);
  const NH = 9;
  const holeX = (i) => -0.17 + i * 0.052;
  const holes = [];
  for (let i = 0; i < NH; i++) {
    const x = holeX(i);
    const ch = own(K, "toneHoles", new THREE.Mesh(cyl(0.0072, 0.004, 20, 0.0072, true), silver), thG); ch.position.set(x, R + 0.001, 0);
    holes.push({ x });
  }

  // ── 3. keys: Boehm key cups with pads ──
  const kyG = K.group("keys"); rootG.add(kyG);
  const cups = [];
  for (let i = 0; i < NH; i++) {
    const x = holeX(i);
    const piv = new THREE.Group(); piv.position.set(x, R + 0.003, -0.016); kyG.add(piv);
    const arm = own(K, "keys", new THREE.Mesh(box(0.003, 0.002, 0.016), silver), piv); arm.position.set(0, 0.001, 0.008);
    const cup = own(K, "keys", new THREE.Mesh(cyl(0.0092, 0.0025, 24), silver), piv); cup.position.set(0, 0.004, 0.016);
    const pad = own(K, "keys", new THREE.Mesh(cyl(0.0084, 0.0016, 24), padMat), piv); pad.position.set(0, 0.0022, 0.016);
    cups.push(piv);
  }
  // finger keys / touch pieces on the near side
  for (let i = 1; i < NH - 1; i++) { const fk = own(K, "keys", new THREE.Mesh(new THREE.TorusGeometry(0.007, 0.0016, 8, 20), silver), kyG); fk.rotation.x = Math.PI / 2; fk.position.set(holeX(i) + 0.012, R + 0.006, 0.018); }

  // ── 4. rods: long axles linking keys along the tube ──
  const rdG = K.group("rods"); rootG.add(rdG);
  const rods = [];
  [[-0.017, -0.19, 0.2], [0.0, -0.02, 0.29], [0.017, -0.19, 0.06]].forEach(([z, x0, x1], i) => {
    const r = own(K, "rods", new THREE.Mesh(cyl(0.0018, x1 - x0, 8), i === 1 ? K.mat("rods", "steel") : silver), rdG); r.rotation.z = Math.PI / 2; r.position.set((x0 + x1) / 2, R + 0.004, z);
    rods.push(r);
    for (let k = 0; k < 4; k++) { const post = own(K, "rods", new THREE.Mesh(box(0.003, 0.006, 0.003), silver), rdG); post.position.set(x0 + (x1 - x0) * (k + 0.5) / 4, R + 0.002, z); }
  });

  // ── 7. footjoint: short end tube with two extra keys ──
  const ftG = K.group("footjoint"); rootG.add(ftG);
  const ft = own(K, "footjoint", new THREE.Mesh(cyl(R, X_END - X_FOOT, 28, R, true), silverCut), ftG); ft.rotation.z = Math.PI / 2; ft.position.set((X_FOOT + X_END) / 2, 0, 0);
  own(K, "footjoint", new THREE.Mesh(new THREE.TorusGeometry(R, 0.0015, 8, 28), silver), ftG).rotation.y = Math.PI / 2;
  ftG.children[ftG.children.length - 1].position.set(X_END, 0, 0);
  [0.235, 0.262].forEach((x) => { const c = own(K, "footjoint", new THREE.Mesh(cyl(0.008, 0.0025, 20), silver), ftG); c.rotation.x = Math.PI / 2; c.position.set(x, 0.0, R + 0.004); });
  const footLever = own(K, "footjoint", new THREE.Mesh(rbox(0.02, 0.003, 0.008, 0.001), silver), ftG); footLever.position.set(0.25, -R - 0.004, 0.012);

  // ── 8. airColumn: vibrating air inside the open pipe ──
  const acG = K.group("airColumn"); rootG.add(acG);
  const column = waveRibbon(acG, [[EX, 0, 0], [X_END - 0.004, 0, 0]], 0x38bdf8, 0.004);
  const nodes = [];
  for (let i = 0; i < 3; i++) { const n = glow(acG, new THREE.SphereGeometry(0.004, 10, 10), 0xf472b6, 0); nodes.push(n); }
  const endWaves = [];
  for (let i = 0; i < 3; i++) { const w = glow(acG, new THREE.RingGeometry(0.012, 0.015, 28), 0xfbbf24, 0); w.rotation.y = Math.PI / 2; endWaves.push(w); }

  const lb = [
    mkLabel23(K.root, "BREATH JET ACROSS HOLE", "#7dd3fc", -0.26, 0.2, 0.04, 0.22),
    mkLabel23(K.root, "EDGE-TONE: JET FLIPS", "#fbbf24", -0.24, 0.2, 0.04, 0.21),
    mkLabel23(K.root, "OPEN PIPE RESONATES", "#38bdf8", 0.0, 0.2, 0.04, 0.21),
    mkLabel23(K.root, "FINGER OPENS TONE HOLE", "#22c55e", 0.1, 0.2, 0.04, 0.22),
    mkLabel23(K.root, "BOEHM ROD LINKS KEYS", "#a855f7", 0.12, 0.2, 0.04, 0.21),
    mkLabel23(K.root, "OVERBLOW → OCTAVE", "#ef4444", 0.02, 0.2, 0.04, 0.2),
  ];

  const hud = makeFluteHud();
  const CAMS = [
    [[-0.34, 0.12, 0.0], 0.2, [0.2, 0.45, 0.87]],
    [[-0.36, 0.1, 0.0], 0.15, [0.15, 0.55, 0.82]],
    [[0.0, 0.14, 0.0], 0.44, [0.1, 0.35, 0.93]],
    [[-0.02, 0.05, 0.0], 0.211, [0.2, 0.6, 0.77]],
    [[0.04, 0.05, 0.0], 0.223, [-0.2, 0.6, 0.77]],
    [[0.0, 0.14, 0.0], 0.46, [0.15, 0.3, 0.94]],
  ];

  return {
    K, closeup: "lipPlate", closeDir: [0.3, 1.2, 2.4], steps: FLUTE_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      lipPlate: [-0.02, 0.05, 0], headjoint: [-0.06, 0, 0], keys: [0, 0.05, 0.03], rods: [0, 0.03, -0.05],
      toneHoles: [0, 0.02, 0], body: [0, -0.04, 0], footjoint: [0.06, 0, 0], airColumn: [0, 0, 0.05],
    },
    animate(t) {
      const p = t % FLUTE_T, S = fluteState(p), ph = S.ph;
      jet.material.opacity = S.jet * 0.7;
      const flip = Math.sin(t * 30);
      jet.rotation.z = -1.25 + (S.edge > 0 ? flip * 0.18 : 0);
      edgeGlow.material.opacity = S.edge * (0.4 + 0.4 * Math.abs(flip));
      jetFlow.forEach((d, i) => {
        const k = (t * 1.6 + i / 6) % 1;
        d.position.set(EX - 0.03 + k * 0.036, R + 0.02 - k * 0.018 + (S.edge ? flip * 0.002 * k : 0), 0);
        d.material.opacity = S.jet * (1 - Math.abs(k - 0.5)) * 1.4;
      });
      // keys: closed by default; step 3 opens holes 3..5, step 4 linkage closes a far key when a near finger presses
      cups.forEach((c, i) => {
        let open = 0;
        if (ph === 3 && i >= 3 && i <= 5) open = S.openHole;
        if (ph === 4 && i >= 6) open = 0; // far keys held closed by linkage
        if (ph === 4 && i >= 2 && i <= 4) open = S.openHole * 0.0;
        if (ph >= 5 && i >= 4) open = S.openHole * 0.6;
        c.rotation.x = open * 0.45;
      });
      rods.forEach((r, i) => { r.rotation.x = (ph === 4 && i === 1 ? S.link : 0) * 0.6; });
      const harm = 1 + S.over;
      column.mesh.material.opacity = S.air * 0.8;
      column.update((u) => Math.sin(u * Math.PI * harm * (S.openHole > 0.5 && ph === 3 ? 1.25 : 1)) * Math.sin(t * 24 * harm) * 0.006 * S.air);
      nodes.forEach((n, i) => {
        const cnt = harm + 1;
        n.position.set(EX + (X_END - EX) * (i + 1) / cnt, 0, 0);
        n.material.opacity = S.air * (i < cnt - 1 ? 0.8 : 0);
      });
      endWaves.forEach((w, i) => { const k = (t * 1.1 + i * 0.33) % 1; w.position.set(X_END + 0.005 + k * 0.05, 0, 0); w.material.opacity = S.air * (1 - k) * 0.7; w.scale.setScalar(1 + k * 1.8); });
      fadeLb23(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #94 法國號 Double French Horn (rotary valves, lever linkages & F/B♭ coiled tubing)
// ═══════════════════════════════════════════════════════════════════════════════
export function buildFrenchHorn() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0.0, 0.0, 0); rootG.rotation.x = -0.15; rootG.scale.setScalar(1.3); K.root.add(rootG);

  const brassSolid = new THREE.MeshPhysicalMaterial({ color: 0xd9ad4f, metalness: 0.95, roughness: 0.22, clearcoat: 0.4 });
  const brassCut = new THREE.MeshPhysicalMaterial({ color: 0xe0b657, metalness: 0.9, roughness: 0.28, transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide });
  const rotorMat = new THREE.MeshPhysicalMaterial({ color: 0xe8c56a, metalness: 1, roughness: 0.2 });
  const lipMat = new THREE.MeshPhysicalMaterial({ color: 0xd97a78, roughness: 0.5 });
  const tb = (pts, r, parent, id, mat) => own(K, id, new THREE.Mesh(tube(pts, r, 64), mat), parent);

  // ── 1. mouthpiece: funnel mouthpiece and buzzing lips ──
  const mpG = K.group("mouthpiece"); rootG.add(mpG);
  const cup = own(K, "mouthpiece", new THREE.Mesh(lathe([[0.003, 0], [0.004, 0.03], [0.007, 0.042], [0.012, 0.05], [0.012, 0.054], [0.008, 0.054], [0.006, 0.046]], 32), brassSolid), mpG);
  cup.rotation.z = -Math.PI / 2; cup.position.set(0.30, 0.2, 0);
  [0.005, -0.005].forEach((dy) => { const l = own(K, "mouthpiece", new THREE.Mesh(rbox(0.007, 0.008, 0.024, 0.003), lipMat), mpG); l.position.set(0.358, 0.2 + dy, 0); });
  const lipGlow = glow(mpG, new THREE.RingGeometry(0.01, 0.015, 24), 0xfb7185, 0); lipGlow.rotation.y = Math.PI / 2; lipGlow.position.set(0.355, 0.2, 0);

  // ── 2. leadpipe: long tapered leadpipe ──
  const lpG = K.group("leadpipe"); rootG.add(lpG);
  tb([[0.30, 0.2, 0], [0.22, 0.2, 0], [0.18, 0.17, -0.01], [0.17, 0.1, -0.01]], 0.005, lpG, "leadpipe", brassSolid);

  // ── 6. coiledTubing: main coils of the horn (F side, long) ──
  const ctG = K.group("coiledTubing"); rootG.add(ctG);
  {
    const pts = [[0.17, 0.1, -0.01]];
    for (let i = 0; i <= 120; i++) { const f = i / 120, a = -Math.PI / 2 + f * TAU * 2.2, rr = 0.15 - f * 0.035; pts.push([Math.cos(a) * rr, Math.sin(a) * rr - 0.02, -0.03 + Math.sin(f * TAU * 2) * 0.02]); }
    pts.push([0.13, -0.0, 0.0], [0.15, 0.05, 0.0]);
    tb(pts, 0.0062, ctG, "coiledTubing", brassSolid);
  }
  const coilGlow = glow(ctG, new THREE.TorusGeometry(0.13, 0.003, 6, 60), 0xfbbf24, 0); coilGlow.position.set(0, -0.02, -0.03);

  // ── 3. rotaryValves: three rotary valves in a row ──
  const rvG = K.group("rotaryValves"); rootG.add(rvG);
  const VX = [-0.05, 0.0, 0.05], VY = 0.1;
  const rotors = [];
  VX.forEach((x, i) => {
    const casing = own(K, "rotaryValves", new THREE.Mesh(cyl(0.017, 0.034, 24, 0.017, true), brassCut), rvG); casing.rotation.x = Math.PI / 2; casing.position.set(x, VY, 0.03);
    own(K, "rotaryValves", new THREE.Mesh(cyl(0.018, 0.003, 24), brassSolid), rvG).rotation.x = Math.PI / 2;
    rvG.children[rvG.children.length - 1].position.set(x, VY, 0.047);
    const rot = new THREE.Group(); rot.position.set(x, VY, 0.03); rvG.add(rot);
    const rotor = own(K, "rotaryValves", new THREE.Mesh(cyl(0.015, 0.03, 24), rotorMat), rot); rotor.rotation.x = Math.PI / 2;
    // knuckle passages drawn as dark bars across the rotor faces
    const k1 = own(K, "rotaryValves", new THREE.Mesh(box(0.026, 0.004, 0.004), K.mat("rotaryValves", "dark")), rot); k1.position.set(0, 0, 0.0155);
    const k2 = own(K, "rotaryValves", new THREE.Mesh(box(0.004, 0.026, 0.004), K.mat("rotaryValves", "dark")), rot); k2.position.set(0, 0, -0.0155);
    // spindle
    const sp = own(K, "rotaryValves", new THREE.Mesh(cyl(0.0022, 0.014, 8), K.mat("rotaryValves", "steel")), rot); sp.rotation.x = Math.PI / 2; sp.position.z = 0.022;
    rotors.push(rot);
    // valve slide loop below each valve
    const len = [0.05, 0.032, 0.07][i];
    tb([[x - 0.012, VY - 0.012, 0.03], [x - 0.014, VY - 0.03 - len, 0.03], [x, VY - 0.045 - len, 0.03], [x + 0.014, VY - 0.03 - len, 0.03], [x + 0.012, VY - 0.012, 0.03]], 0.0055, rvG, "rotaryValves", brassSolid);
  });
  // connecting tubes between valves
  tb([[VX[0] + 0.017, VY, 0.03], [VX[1] - 0.017, VY, 0.03]], 0.0055, rvG, "rotaryValves", brassSolid);
  tb([[VX[1] + 0.017, VY, 0.03], [VX[2] - 0.017, VY, 0.03]], 0.0055, rvG, "rotaryValves", brassSolid);

  // ── 4. levers: finger levers and string/rocker linkages ──
  const lvG = K.group("levers"); rootG.add(lvG);
  const levers = [], strings = [];
  VX.forEach((x, i) => {
    const piv = new THREE.Group(); piv.position.set(x + 0.03, VY + 0.075, 0.05); lvG.add(piv);
    const lev = own(K, "levers", new THREE.Mesh(box(0.004, 0.04, 0.003), K.mat("levers", "brass")), piv); lev.position.set(0, -0.018, 0);
    const touch = own(K, "levers", new THREE.Mesh(rbox(0.014, 0.006, 0.01, 0.002), K.mat("levers", i === 0 ? "white" : "brass")), piv); touch.position.set(0, -0.04, 0);
    levers.push(piv);
    // string from lever down to rotor arm
    const arm = own(K, "levers", new THREE.Mesh(box(0.014, 0.003, 0.003), K.mat("levers", "steel")), rotors[i]); arm.position.set(0.007, 0, 0.024);
    const str = rod(lvG, K, "levers", [x + 0.03, VY + 0.07, 0.05], [x + 0.012, VY, 0.054], 0.0009, K.mat("levers", "wire"), 5);
    strings.push(str);
    // return spring on the rotor
    const spr = own(K, "levers", new THREE.Mesh(helix(0.004, 0.006, 3, 0.0006), K.mat("levers", "steel")), lvG); spr.rotation.x = Math.PI / 2; spr.position.set(x, VY, 0.052);
  });

  // ── 5. thumbValve: thumb-operated change valve switching F / B♭ ──
  const tvG = K.group("thumbValve"); rootG.add(tvG);
  const TX = -0.1, TY = 0.1;
  const tcasing = own(K, "thumbValve", new THREE.Mesh(cyl(0.018, 0.036, 24, 0.018, true), brassCut), tvG); tcasing.rotation.x = Math.PI / 2; tcasing.position.set(TX, TY, 0.03);
  const thumbRot = new THREE.Group(); thumbRot.position.set(TX, TY, 0.03); tvG.add(thumbRot);
  const trotor = own(K, "thumbValve", new THREE.Mesh(cyl(0.016, 0.032, 24), rotorMat), thumbRot); trotor.rotation.x = Math.PI / 2;
  const tk = own(K, "thumbValve", new THREE.Mesh(box(0.028, 0.004, 0.004), K.mat("thumbValve", "dark")), thumbRot); tk.position.set(0, 0, 0.0165);
  const thumbPiv = new THREE.Group(); thumbPiv.position.set(TX - 0.03, TY + 0.07, 0.05); tvG.add(thumbPiv);
  const tlev = own(K, "thumbValve", new THREE.Mesh(box(0.004, 0.036, 0.003), K.mat("thumbValve", "brass")), thumbPiv); tlev.position.set(0, -0.016, 0);
  own(K, "thumbValve", new THREE.Mesh(rbox(0.016, 0.007, 0.012, 0.003), K.mat("thumbValve", "black")), thumbPiv).position.set(0, -0.036, 0);
  rod(tvG, K, "thumbValve", [TX - 0.03, TY + 0.065, 0.05], [TX - 0.012, TY, 0.054], 0.0009, K.mat("thumbValve", "wire"), 5);
  // B♭ side tubing: shorter coil loop
  const bbPts = [[TX, TY + 0.018, 0.03], [TX - 0.01, TY + 0.06, 0.0], [-0.06, TY + 0.1, -0.02], [0.02, TY + 0.09, -0.03], [0.06, TY + 0.04, -0.02], [0.085, TY + 0.005, 0.02]];
  tb(bbPts, 0.0055, tvG, "thumbValve", brassSolid);
  const bbGlow = glow(tvG, tube(bbPts, 0.003, 48), 0x38bdf8, 0);
  // F side extra loop
  const fPts = [[TX, TY - 0.018, 0.03], [TX - 0.03, TY - 0.06, 0.0], [-0.16, TY - 0.12, -0.02], [-0.1, -0.2, -0.03], [0.0, -0.2, -0.02], [0.06, -0.1, 0.0], [0.085, TY - 0.005, 0.02]];
  tb(fPts, 0.0055, tvG, "thumbValve", brassSolid);
  const fGlow = glow(tvG, tube(fPts, 0.003, 48), 0xf59e0b, 0);

  // ── 7. bellPipe: expanding tube from the valves to the bell ──
  const bpG = K.group("bellPipe"); rootG.add(bpG);
  tb([[0.085, VY, 0.02], [0.13, VY - 0.02, 0.02], [0.17, VY - 0.1, 0.02], [0.13, VY - 0.19, 0.03]], 0.007, bpG, "bellPipe", brassSolid);

  // ── 8. bell: wide flared bell facing backward/left, with hand ──
  const blG = K.group("bell"); rootG.add(blG);
  const bell = own(K, "bell", new THREE.Mesh(lathe([[0.008, 0], [0.012, 0.05], [0.025, 0.1], [0.05, 0.14], [0.085, 0.17], [0.1, 0.178], [0.097, 0.182]], 48), brassCut), blG);
  bell.rotation.z = Math.PI / 2; bell.position.set(0.13, VY - 0.2, 0.03);
  const bellRim = own(K, "bell", new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.003, 8, 48), brassSolid), blG); bellRim.rotation.y = Math.PI / 2; bellRim.position.set(-0.052, VY - 0.2, 0.03);
  const hand = own(K, "bell", new THREE.Mesh(rbox(0.02, 0.07, 0.05, 0.012), lipMat), blG); hand.position.set(-0.03, VY - 0.2, 0.075); hand.rotation.y = 0.4;
  const bellWaves = [];
  for (let i = 0; i < 3; i++) { const w = glow(blG, new THREE.RingGeometry(0.05, 0.056, 36), 0xfbbf24, 0); w.rotation.y = Math.PI / 2; bellWaves.push(w); }

  const lb = [
    mkLabel23(K.root, "LIPS BUZZ IN FUNNEL", "#fb7185", 0.26, 0.3, 0.04, 0.2),
    mkLabel23(K.root, "AIR THROUGH LONG COILS", "#fbbf24", 0.0, -0.24, 0.06, 0.22),
    mkLabel23(K.root, "LEVER TURNS ROTOR", "#38bdf8", 0.1, 0.3, 0.06, 0.2),
    mkLabel23(K.root, "ROTOR ADDS VALVE SLIDE", "#22c55e", 0.1, 0.28, 0.06, 0.22),
    mkLabel23(K.root, "THUMB: F ↔ B♭ SIDE", "#a855f7", -0.16, 0.3, 0.06, 0.2),
    mkLabel23(K.root, "HAND IN BELL SHAPES TONE", "#ef4444", -0.12, -0.26, 0.1, 0.23),
  ];

  const hud = makeFrenchHornHud();
  const CAMS = [
    [[0.26, 0.2, 0.0], 0.204, [0.3, 0.2, 0.93]],
    [[0.0, 0.1, 0.0], 0.46, [0.1, 0.2, 0.97]],
    [[0.03, 0.14, 0.04], 0.221, [0.2, 0.25, 0.95]],
    [[0.0, 0.05, 0.03], 0.255, [-0.15, 0.3, 0.94]],
    [[-0.05, 0.04, 0.0], 0.357, [0.2, 0.3, 0.93]],
    [[-0.02, 0.0, 0.03], 0.34, [-0.4, 0.15, 0.9]],
  ];

  return {
    K, closeup: "rotaryValves", closeDir: [0.3, 0.4, 2.6], steps: HORN_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      mouthpiece: [0.07, 0.02, 0], leadpipe: [0.04, 0.03, 0], rotaryValves: [0, 0.0, 0.06], levers: [0.02, 0.06, 0.04],
      thumbValve: [-0.06, 0.02, 0.03], coiledTubing: [0, -0.03, -0.06], bellPipe: [0.05, -0.03, 0], bell: [-0.06, -0.04, 0.02],
    },
    animate(t) {
      const p = t % HORN_T, S = frenchHornState(p), ph = S.ph;
      lipGlow.material.opacity = S.buzz * (0.4 + 0.4 * Math.abs(Math.sin(t * 20)));
      coilGlow.material.opacity = S.air * (0.25 + 0.15 * Math.abs(Math.sin(t * 6)));
      rotors.forEach((r, i) => {
        const on = ph === 3 ? (i === 0 || i === 2 ? S.valve : 0) : ph === 4 ? (i === 1 ? S.valve * 0.6 : 0) : 0;
        r.rotation.z = -on * Math.PI / 2;
      });
      levers.forEach((l, i) => {
        const on = ph === 2 ? (i === 0 ? S.lever : 0) : ph === 3 ? (i === 0 || i === 2 ? S.valve : 0) : ph === 4 ? (i === 1 ? S.valve * 0.6 : 0) : 0;
        l.rotation.z = on * 0.3;
      });
      thumbRot.rotation.z = -S.thumb * Math.PI / 2;
      thumbPiv.rotation.z = S.thumb * 0.3;
      bbGlow.material.opacity = S.thumb * 0.85;
      fGlow.material.opacity = (1 - S.thumb) * S.air * 0.6;
      hand.position.z = 0.075 - S.hand * 0.03;
      bellWaves.forEach((w, i) => { const k = (t * 1.0 + i * 0.33) % 1; w.position.set(-0.055 - k * 0.06, VY - 0.2, 0.03); w.material.opacity = S.air * (1 - k) * 0.7; w.scale.setScalar(1 + k * 1.5); });
      fadeLb23(lb, ph);
      hud.draw(p);
    },
  };
}
