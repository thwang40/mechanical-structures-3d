import * as THREE from "three";
import { Kit, cyl, box, rbox, tube, lathe, helix, gear, extrude, sm, TAU } from "./mechanisms.js";
import {
  TROMBONE_T, TROMBONE_STEPS, tromboneState, HARMONICA_T, HARMONICA_STEPS, harmonicaState, BAGPIPE_T, BAGPIPE_STEPS, bagpipeState,
  makeTromboneHud, makeHarmonicaHud, makeBagpipeHud,
} from "./medviz.js";

function mkLabel24(parent, text, color, x, y, z, w = 0.22) {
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
const fadeLb24 = (arr, ph) => arr.forEach((l, i) => {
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
// #95 長號 Tenor Trombone (telescoping U-slide, 7 positions & F-attachment rotor)
// ═══════════════════════════════════════════════════════════════════════════════
export function buildTrombone() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0.0, 0.0, 0); rootG.rotation.x = -0.2; rootG.scale.setScalar(1.15); K.root.add(rootG);

  const brassSolid = new THREE.MeshPhysicalMaterial({ color: 0xd9ad4f, metalness: 0.95, roughness: 0.22, clearcoat: 0.4 });
  const brassCut = new THREE.MeshPhysicalMaterial({ color: 0xe0b657, metalness: 0.9, roughness: 0.28, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide });
  const nickel = new THREE.MeshPhysicalMaterial({ color: 0xd4d8de, metalness: 1, roughness: 0.14 });
  const lipMat = new THREE.MeshPhysicalMaterial({ color: 0xd97a78, roughness: 0.5 });
  const tb = (pts, r, parent, id, mat, seg = 48) => own(K, id, new THREE.Mesh(tube(pts, r, seg), mat), parent);
  const xTube = (parent, id, x0, x1, y, z, r, mat, open = true) => { const m = own(K, id, new THREE.Mesh(cyl(r, Math.abs(x1 - x0), 20, r, open), mat), parent); m.rotation.z = Math.PI / 2; m.position.set((x0 + x1) / 2, y, z); return m; };
  const ring = (parent, id, x, y, z, r, t, mat) => { const m = own(K, id, new THREE.Mesh(new THREE.TorusGeometry(r, t, 8, 24), mat), parent); m.rotation.y = Math.PI / 2; m.position.set(x, y, z); return m; };

  const YU = 0.034, YL = -0.034, D = 0.068, RI = 0.0062;
  const XL = -0.30;          // left end of the inner slide tubes
  const XS = -0.50;          // leftmost U-bow centre when closed
  const XR = 0.20;           // right end of slide section

  // ── 1. mouthpiece: cup mouthpiece and buzzing lips ──
  const mpG = K.group("mouthpiece"); rootG.add(mpG);
  const cup = own(K, "mouthpiece", new THREE.Mesh(lathe([[0.0032, 0], [0.0042, 0.03], [0.008, 0.044], [0.014, 0.052], [0.014, 0.056], [0.009, 0.056], [0.006, 0.047]], 32), brassSolid), mpG);
  cup.rotation.z = -Math.PI / 2; cup.position.set(-0.345, YU, 0);
  [0.0055, -0.0055].forEach((dy) => { const l = own(K, "mouthpiece", new THREE.Mesh(rbox(0.007, 0.009, 0.026, 0.003), lipMat), mpG); l.position.set(-0.356, YU + dy, 0); });
  const lipGlow = glow(mpG, new THREE.RingGeometry(0.011, 0.017, 24), 0xfb7185, 0); lipGlow.rotation.y = Math.PI / 2; lipGlow.position.set(-0.352, YU, 0);

  // ── 2. innerSlides: stationary inner tubes the outer slide rides on ──
  const isG = K.group("innerSlides"); rootG.add(isG);
  xTube(isG, "innerSlides", -0.345, -0.30, YU, 0, 0.0055, brassSolid);
  xTube(isG, "innerSlides", XL, XR, YU, 0, RI, nickel);
  xTube(isG, "innerSlides", XL, XR, YL, 0, RI, nickel);
  ring(isG, "innerSlides", XL + 0.004, YU, 0, RI + 0.0009, 0.001, nickel);
  ring(isG, "innerSlides", XL + 0.004, YL, 0, RI + 0.0009, 0.001, nickel);
  // hand brace between inner tubes near the mouthpiece
  const brace = own(K, "innerSlides", new THREE.Mesh(cyl(0.0032, D, 10), brassSolid), isG); brace.position.set(-0.265, 0, 0);

  // ── 3. outerSlide: moving outer tubes ──
  const osG = K.group("outerSlide"); rootG.add(osG);
  xTube(osG, "outerSlide", XS, XR - 0.005, YU, 0, 0.0082, brassCut);
  xTube(osG, "outerSlide", XS, XR - 0.005, YL, 0, 0.0082, brassCut);
  // stockings at the right ends of the outer tubes
  [YU, YL].forEach((y) => { ring(osG, "outerSlide", XR - 0.012, y, 0, 0.0092, 0.0016, brassSolid); });

  // ── 4. slideBow: U-shaped bow joining the outer tubes, with water key ──
  const sbG = K.group("slideBow"); osG.add(sbG);
  {
    const pts = [[XS + 0.002, YU, 0]];
    for (let i = 0; i <= 24; i++) { const a = Math.PI / 2 + (i / 24) * Math.PI; pts.push([XS + Math.cos(a) * D / 2, Math.sin(a) * D / 2, 0]); }
    pts.push([XS + 0.002, YL, 0]);
    tb(pts, 0.0082, sbG, "slideBow", brassSolid, 32);
  }
  const bowBrace = own(K, "slideBow", new THREE.Mesh(cyl(0.003, D - 0.012, 10), brassSolid), sbG); bowBrace.position.set(XS + 0.02, 0, 0);
  const wkPiv = new THREE.Group(); wkPiv.position.set(XS - D / 2 - 0.004, -0.012, 0.006); sbG.add(wkPiv);
  const wk = own(K, "slideBow", new THREE.Mesh(rbox(0.006, 0.02, 0.008, 0.002), brassSolid), wkPiv); wk.position.set(-0.003, 0.0, 0);
  const wkSpring = own(K, "slideBow", new THREE.Mesh(helix(0.003, 0.006, 3, 0.0006), K.mat("slideBow", "steel")), sbG); wkSpring.rotation.z = Math.PI / 2; wkSpring.position.set(XS - D / 2 - 0.006, 0.012, 0.006);

  // ── 5. slideBrace: cross brace the right hand grips ──
  const sbrG = K.group("slideBrace"); osG.add(sbrG);
  const sbrace = own(K, "slideBrace", new THREE.Mesh(cyl(0.0034, D, 10), brassSolid), sbrG); sbrace.position.set(XR - 0.05, 0, 0);
  [-0.012, 0.012].forEach((y) => { const knob = own(K, "slideBrace", new THREE.Mesh(new THREE.SphereGeometry(0.005, 12, 12), brassSolid), sbrG); knob.position.set(XR - 0.05, y, 0); });
  const hand = own(K, "slideBrace", new THREE.Mesh(rbox(0.03, 0.05, 0.03, 0.012), lipMat), sbrG); hand.position.set(XR - 0.05, 0.0, 0.026);

  // position marks 1..7 along the slide path
  const marks = [];
  const POS = [0, 0.036, 0.074, 0.114, 0.156, 0.2, 0.246];
  for (let i = 0; i < 7; i++) {
    const mk = glow(rootG, new THREE.SphereGeometry(0.004, 10, 10), 0x38bdf8, 0);
    mk.position.set(XS - D / 2 - 0.022, YL - 0.03 - 0.0, 0.0); mk.userData.x0 = XS - D / 2 - POS[i];
    marks.push(mk);
  }

  // ── 6. fAttachment: F rotor valve and its extra loop of tubing ──
  const faG = K.group("fAttachment"); rootG.add(faG);
  const RX = 0.25, RY = 0.0;
  const casing = own(K, "fAttachment", new THREE.Mesh(cyl(0.018, 0.036, 24, 0.018, true), brassCut), faG); casing.rotation.x = Math.PI / 2; casing.position.set(RX, RY, -0.03);
  const rotor = new THREE.Group(); rotor.position.set(RX, RY, -0.03); faG.add(rotor);
  const rot = own(K, "fAttachment", new THREE.Mesh(cyl(0.016, 0.032, 24), new THREE.MeshPhysicalMaterial({ color: 0xe8c56a, metalness: 1, roughness: 0.2 })), rotor); rot.rotation.x = Math.PI / 2;
  const kk = own(K, "fAttachment", new THREE.Mesh(box(0.028, 0.004, 0.004), K.mat("fAttachment", "dark")), rotor); kk.position.set(0, 0, 0.0165);
  const trigPiv = new THREE.Group(); trigPiv.position.set(RX - 0.02, RY + 0.07, 0.0); faG.add(trigPiv);
  const trig = own(K, "fAttachment", new THREE.Mesh(rbox(0.03, 0.007, 0.012, 0.003), K.mat("fAttachment", "brass")), trigPiv); trig.position.set(-0.012, -0.004, 0);
  rod(faG, K, "fAttachment", [RX - 0.02, RY + 0.065, 0.0], [RX - 0.004, RY + 0.0, -0.008], 0.001, K.mat("fAttachment", "wire"), 5);
  // F loop: from the rotor back and down
  const fPts = [[RX, RY + 0.018, -0.03], [RX + 0.01, RY + 0.07, -0.05], [RX - 0.04, RY + 0.11, -0.07], [RX - 0.1, RY + 0.08, -0.07], [RX - 0.11, RY + 0.01, -0.06], [RX - 0.06, RY - 0.06, -0.05], [RX + 0.0, RY - 0.018, -0.03]];
  tb(fPts, 0.0065, faG, "fAttachment", brassSolid);
  const fGlow = glow(faG, tube(fPts, 0.0034, 48), 0xa855f7, 0);
  // tuning slide inside the F loop (crook)
  tb([[RX - 0.1, RY + 0.08, -0.07], [RX - 0.13, RY + 0.05, -0.07], [RX - 0.13, RY + 0.0, -0.07]], 0.0072, faG, "fAttachment", brassSolid);

  // ── 7. bellSection: gooseneck and bell-section tubing ──
  const bsG = K.group("bellSection"); rootG.add(bsG);
  tb([[XR - 0.005, YU, 0], [XR + 0.03, YU, 0], [XR + 0.05, RY, -0.02], [RX - 0.018, RY, -0.03]], 0.0068, bsG, "bellSection", brassSolid);
  tb([[RX + 0.018, RY, -0.03], [RX + 0.06, RY - 0.01, -0.02], [RX + 0.08, RY - 0.06, -0.01]], 0.0072, bsG, "bellSection", brassSolid);
  {
    const pts = [[RX + 0.08, RY - 0.06, -0.01]];
    for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI; pts.push([RX + 0.08 + Math.sin(a) * 0.0, RY - 0.06 - (1 - Math.cos(a)) * 0.034 + 0.0, -0.01]); }
    // bell bow turning back to the left (bottom)
    const bow = [[RX + 0.08, RY - 0.06, -0.01], [RX + 0.1, RY - 0.1, -0.005], [RX + 0.06, RY - 0.128, 0], [RX + 0.0, RY - 0.128, 0]];
    tb(bow, 0.008, bsG, "bellSection", brassSolid, 32);
  }
  xTube(bsG, "bellSection", RX + 0.0, 0.30, RY - 0.128, 0, 0.0085, brassCut);

  // ── 8. bell: flared bell ──
  const blG = K.group("bell"); rootG.add(blG);
  const bell = own(K, "bell", new THREE.Mesh(lathe([[0.0085, 0], [0.0105, 0.04], [0.018, 0.08], [0.034, 0.11], [0.06, 0.13], [0.072, 0.136], [0.069, 0.14]], 48), brassCut), blG);
  bell.rotation.z = -Math.PI / 2; bell.position.set(0.30, RY - 0.128, 0);
  const bellRim = own(K, "bell", new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.0028, 8, 48), brassSolid), blG); bellRim.rotation.y = Math.PI / 2; bellRim.position.set(0.44, RY - 0.128, 0);
  const bellWaves = [];
  for (let i = 0; i < 3; i++) { const w = glow(blG, new THREE.RingGeometry(0.04, 0.045, 36), 0xfbbf24, 0); w.rotation.y = Math.PI / 2; bellWaves.push(w); }

  // air path glow along slide
  const airGlow = waveRibbon(osG, [[XS, YU, 0], [XR, YU, 0]], 0x7dd3fc, 0.002);

  const lb = [
    mkLabel24(K.root, "LIPS BUZZ IN CUP", "#fb7185", -0.26, 0.22, 0.04, 0.19),
    mkLabel24(K.root, "AIR GOES ROUND THE U-BOW", "#7dd3fc", -0.1, 0.22, 0.04, 0.23),
    mkLabel24(K.root, "SLIDE OUT = LONGER TUBE", "#38bdf8", -0.08, 0.22, 0.04, 0.23),
    mkLabel24(K.root, "7 POSITIONS, NO FRETS", "#22c55e", -0.02, 0.22, 0.04, 0.22),
    mkLabel24(K.root, "F ROTOR ADDS TUBING", "#a855f7", 0.2, 0.24, 0.04, 0.21),
    mkLabel24(K.root, "BELL FLARES THE SOUND", "#fbbf24", 0.26, -0.24, 0.04, 0.21),
  ];

  const hud = makeTromboneHud();
  const CAMS = [
    [[-0.1, 0.02, 0.0], 0.78, [0.1, 0.25, 0.96]],
    [[-0.12, 0.02, 0.0], 0.78, [0.1, 0.3, 0.95]],
    [[-0.14, 0.02, 0.0], 0.82, [0.1, 0.3, 0.95]],
    [[-0.14, 0.02, 0.0], 0.84, [0.05, 0.35, 0.93]],
    [[0.0, 0.02, -0.02], 0.76, [0.2, 0.3, 0.93]],
    [[-0.06, 0.0, 0.0], 0.8, [-0.1, 0.25, 0.96]],
  ];

  return {
    K, closeup: "slideBow", closeDir: [-0.6, 0.3, 2.4], steps: TROMBONE_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      mouthpiece: [-0.07, 0.02, 0], innerSlides: [0, 0.0, -0.05], outerSlide: [-0.03, 0, 0.05], slideBow: [-0.07, 0, 0],
      slideBrace: [0, 0.05, 0.03], fAttachment: [0.03, 0.05, -0.05], bellSection: [0.03, -0.05, 0], bell: [0.07, -0.03, 0],
    },
    animate(t) {
      const p = t % TROMBONE_T, S = tromboneState(p), ph = S.ph;
      lipGlow.material.opacity = S.buzz * (0.4 + 0.4 * Math.abs(Math.sin(t * 20)));
      osG.position.x = -S.ext;
      rotor.rotation.z = -S.rotor * Math.PI / 2;
      trigPiv.rotation.z = S.rotor * 0.35;
      fGlow.material.opacity = S.rotor * 0.85;
      wkPiv.rotation.z = S.water * 0.5;
      airGlow.mesh.material.opacity = S.air * 0.7;
      airGlow.update((u) => Math.sin(u * 40 - t * 12) * 0.002 * S.air);
      marks.forEach((m, i) => {
        m.position.x = m.userData.x0;
        const show = ph === 3 ? 1 : 0;
        const cur = Math.abs(POS[i] - S.ext) < 0.012;
        m.material.opacity = show * (cur ? 1 : 0.45);
        m.scale.setScalar(cur && show ? 1.6 : 1);
      });
      bellWaves.forEach((w, i) => { const k = (t * 1.0 + i * 0.33) % 1; w.position.set(0.445 + k * 0.06, RY - 0.128, 0); w.material.opacity = S.air * (1 - k) * 0.7; w.scale.setScalar(1 + k * 1.6); });
      fadeLb24(lb, ph);
      hud.draw(p);
    },
  };
}


// ═══════════════════════════════════════════════════════════════════════════════
// #96 口琴 Chromatic Harmonica (blow/draw free reeds, comb channels & semitone slide bar)
// ═══════════════════════════════════════════════════════════════════════════════
export function buildHarmonica() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0.0, 0.02, 0); rootG.rotation.x = -0.45; rootG.rotation.y = -0.15; rootG.scale.setScalar(1.5); K.root.add(rootG);

  const chrome = new THREE.MeshPhysicalMaterial({ color: 0xd8dde4, metalness: 1, roughness: 0.18, clearcoat: 0.4 });
  const chromeCut = new THREE.MeshPhysicalMaterial({ color: 0xd8dde4, metalness: 0.9, roughness: 0.22, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide });
  const combMat = new THREE.MeshPhysicalMaterial({ color: 0x2f3a4a, roughness: 0.45, clearcoat: 0.4 });
  const reedMat = new THREE.MeshPhysicalMaterial({ color: 0xe6c46a, metalness: 1, roughness: 0.25 });
  const lipMat = new THREE.MeshPhysicalMaterial({ color: 0xd97a78, roughness: 0.5 });
  const LW = 0.34, CH = 0.022, CD = 0.075, N = 12;
  const holeX = (i) => -LW / 2 + 0.02 + i * ((LW - 0.04) / (N - 1));

  // ── 4. comb: body with air channels, one per hole ──
  const cbG = K.group("comb"); rootG.add(cbG);
  const combBody = own(K, "comb", new THREE.Mesh(rbox(LW, CH, CD, 0.003), combMat), cbG);
  // channels carved as open slots visible from the front: dark insets on top/bottom faces
  for (let i = 0; i < N; i++) {
    const x = holeX(i);
    [1, -1].forEach((s) => { const slot = own(K, "comb", new THREE.Mesh(box(0.017, 0.002, CD - 0.012), new THREE.MeshPhysicalMaterial({ color: 0x141a24, roughness: 0.8 })), cbG); slot.position.set(x, s * (CH / 2 + 0.0002), 0.004); });
  }
  const chanGlow = [];
  for (let i = 0; i < N; i++) { const cgl = glow(cbG, box(0.014, CH - 0.004, CD - 0.014), 0x7dd3fc, 0); cgl.position.set(holeX(i), 0, 0.004); chanGlow.push(cgl); }

  // ── 2. reedPlates: brass plates screwed above and below the comb ──
  const rpG = K.group("reedPlates"); rootG.add(rpG);
  const plates = [];
  [1, -1].forEach((s) => {
    const pl = own(K, "reedPlates", new THREE.Mesh(box(LW, 0.0022, CD), reedMat), rpG); pl.position.set(0, s * (CH / 2 + 0.0012), 0);
    plates.push(pl);
    for (let k = 0; k < 7; k++) { const sc = own(K, "reedPlates", new THREE.Mesh(cyl(0.0022, 0.0016, 10), K.mat("reedPlates", "steel")), rpG); sc.position.set(-LW / 2 + 0.012 + k * (LW - 0.024) / 6, s * (CH / 2 + 0.003), -CD / 2 + 0.006); }
  });

  // ── 1. blowReeds: reeds on the outside of the top plate (and inside bottom) that sound when blowing ──
  const brG = K.group("blowReeds"); rootG.add(brG);
  const blowReeds = [];
  for (let i = 0; i < N; i++) {
    const x = holeX(i);
    // top plate outer side: blow reed; bottom plate inner side: blow reed
    const piv = new THREE.Group(); piv.position.set(x, CH / 2 + 0.0024, CD / 2 - 0.01); brG.add(piv);
    const rd = own(K, "blowReeds", new THREE.Mesh(box(0.012, 0.0008, 0.05 - i * 0.0015), K.mat("blowReeds", "brass")), piv); rd.position.set(0, 0.0006, -(0.05 - i * 0.0015) / 2);
    blowReeds.push({ piv, s: 1 });
    const piv2 = new THREE.Group(); piv2.position.set(x, -CH / 2 - 0.0001, CD / 2 - 0.01); brG.add(piv2);
    const rd2 = own(K, "blowReeds", new THREE.Mesh(box(0.012, 0.0008, 0.05 - i * 0.0015), K.mat("blowReeds", "brass")), piv2); rd2.position.set(0, -0.0006, -(0.05 - i * 0.0015) / 2);
    blowReeds.push({ piv: piv2, s: -1 });
  }

  // ── 3. drawReeds: reeds that sound when drawing (inhaling) ──
  const drG = K.group("drawReeds"); rootG.add(drG);
  const drawReeds = [];
  for (let i = 0; i < N; i++) {
    const x = holeX(i);
    const piv = new THREE.Group(); piv.position.set(x, CH / 2 + 0.0001, CD / 2 - 0.01); drG.add(piv);
    const rd = own(K, "drawReeds", new THREE.Mesh(box(0.012, 0.0008, 0.052 - i * 0.0015), reedMat), piv); rd.position.set(0, -0.0006, -(0.052 - i * 0.0015) / 2);
    drawReeds.push({ piv, s: -1 });
    const piv2 = new THREE.Group(); piv2.position.set(x, -CH / 2 - 0.0024, CD / 2 - 0.01); drG.add(piv2);
    const rd2 = own(K, "drawReeds", new THREE.Mesh(box(0.012, 0.0008, 0.052 - i * 0.0015), reedMat), piv2); rd2.position.set(0, 0.0006, -(0.052 - i * 0.0015) / 2);
    drawReeds.push({ piv: piv2, s: 1 });
  }

  // ── 5. mouthpiece: front mouthpiece with two rows of holes and the slide holes ──
  const mhG = K.group("mouthpiece"); rootG.add(mhG);
  const mp = own(K, "mouthpiece", new THREE.Mesh(rbox(LW + 0.006, CH + 0.014, 0.012, 0.003), chrome), mhG); mp.position.set(0, 0, CD / 2 + 0.006);
  for (let i = 0; i < N; i++) {
    [1, -1].forEach((s) => { const h = own(K, "mouthpiece", new THREE.Mesh(box(0.016, 0.009, 0.002), new THREE.MeshPhysicalMaterial({ color: 0x0d1117, roughness: 0.9 })), mhG); h.position.set(holeX(i), s * 0.0085, CD / 2 + 0.0122); });
  }
  const lips = new THREE.Group(); mhG.add(lips);
  [0.012, -0.012].forEach((dy) => { const l = own(K, "mouthpiece", new THREE.Mesh(rbox(0.07, 0.016, 0.012, 0.006), lipMat), lips); l.position.set(holeX(4), dy, CD / 2 + 0.022); });
  const breath = [];
  for (let i = 0; i < 8; i++) { const d = glow(mhG, new THREE.SphereGeometry(0.0022, 8, 8), 0x7dd3fc, 0); breath.push(d); }

  // ── 6. slideBar: chromatic slide bar with holes, moved by the button ──
  const slG = K.group("slideBar"); rootG.add(slG);
  const slide = new THREE.Group(); slG.add(slide);
  const bar = own(K, "slideBar", new THREE.Mesh(box(LW + 0.03, CH + 0.012, 0.0018), K.mat("slideBar", "steel")), slide); bar.position.set(0.0, 0, CD / 2 + 0.0132);
  for (let i = 0; i < N; i++) {
    [1, -1].forEach((s) => { const h = own(K, "slideBar", new THREE.Mesh(box(0.004, 0.008, 0.0022), new THREE.MeshPhysicalMaterial({ color: 0x0d1117, roughness: 0.9 })), slide); h.position.set(holeX(i) + 0.006, s * 0.0085, CD / 2 + 0.0132); });
  }

  // ── 7. slideButton: button and return spring on the right end ──
  const btG = K.group("slideButton"); rootG.add(btG);
  const btn = new THREE.Group(); btG.add(btn);
  const bstem = own(K, "slideButton", new THREE.Mesh(box(0.02, 0.006, 0.004), K.mat("slideButton", "steel")), btn); bstem.position.set(LW / 2 + 0.022, 0, CD / 2 + 0.0132);
  const bcap = own(K, "slideButton", new THREE.Mesh(rbox(0.012, 0.026, 0.014, 0.004), K.mat("slideButton", "black")), btn); bcap.position.set(LW / 2 + 0.036, 0, CD / 2 + 0.0132);
  const bspring = own(K, "slideButton", new THREE.Mesh(helix(0.004, 0.016, 5, 0.0007), K.mat("slideButton", "steel")), btG); bspring.rotation.z = Math.PI / 2; bspring.position.set(LW / 2 + 0.018, 0, CD / 2 + 0.006);

  // ── 8. coverPlates: domed covers that shape and amplify the sound ──
  const cpG = K.group("coverPlates"); rootG.add(cpG);
  const covers = [];
  [1, -1].forEach((s) => {
    const cv = own(K, "coverPlates", new THREE.Mesh(rbox(LW + 0.004, 0.012, CD + 0.002, 0.005), chromeCut), cpG); cv.position.set(0, s * (CH / 2 + 0.009), -0.002);
    covers.push({ cv, s });
    const lip = own(K, "coverPlates", new THREE.Mesh(box(LW + 0.004, 0.002, 0.006), chrome), cpG); lip.position.set(0, s * (CH / 2 + 0.004), -CD / 2 - 0.001);
  });
  const outWaves = [];
  for (let i = 0; i < 3; i++) { const w = glow(cpG, new THREE.RingGeometry(0.03, 0.034, 32), 0xfbbf24, 0); w.rotation.x = Math.PI / 2; outWaves.push(w); }

  const lb = [
    mkLabel24(K.root, "BLOW: OUTER REEDS SING", "#7dd3fc", -0.08, 0.2, 0.06, 0.22),
    mkLabel24(K.root, "DRAW: INNER REEDS SING", "#38bdf8", -0.04, 0.2, 0.06, 0.22),
    mkLabel24(K.root, "EACH HOLE HAS A CHANNEL", "#22c55e", 0.02, 0.2, 0.06, 0.23),
    mkLabel24(K.root, "SLIDE IN: +1 SEMITONE", "#a855f7", 0.12, 0.2, 0.06, 0.22),
    mkLabel24(K.root, "SPRING RETURNS SLIDE", "#fb923c", 0.24, 0.16, 0.06, 0.21),
    mkLabel24(K.root, "COVERS SHAPE THE TONE", "#fbbf24", -0.1, 0.18, 0.06, 0.21),
  ];

  const hud = makeHarmonicaHud();
  const CAMS = [
    [[-0.04, 0.04, 0.08], 0.36, [0.15, 0.3, 0.94]],
    [[-0.04, 0.04, 0.08], 0.36, [-0.15, 0.3, 0.94]],
    [[0.0, 0.06, 0.0], 0.44, [0.1, 0.55, 0.83]],
    [[0.06, 0.03, 0.08], 0.4, [0.2, 0.25, 0.95]],
    [[0.2, 0.02, 0.06], 0.3, [0.45, 0.3, 0.84]],
    [[0.0, 0.05, 0.0], 0.46, [0.1, 0.3, 0.95]],
  ];

  return {
    K, closeup: "blowReeds", closeDir: [0.3, 1.4, 1.8], steps: HARMONICA_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      blowReeds: [0, 0.05, 0], reedPlates: [0, 0.03, -0.02], drawReeds: [0, -0.05, 0], comb: [0, 0, -0.05],
      mouthpiece: [0, 0, 0.05], slideBar: [0, 0, 0.08], slideButton: [0.06, 0, 0.04], coverPlates: [0, 0.07, -0.03],
    },
    animate(t) {
      const p = t % HARMONICA_T, S = harmonicaState(p), ph = S.ph;
      covers.forEach(({ cv, s }) => { cv.position.y = s * (CH / 2 + 0.009 + (ph >= 2 ? 0.035 : 0.0) + (ph === 5 ? 0.01 * Math.sin(t * 2) : 0)); });
      blowReeds.forEach(({ piv, s }, i) => { const on = S.blow * (i % 2 === 0 || true ? 1 : 0); piv.rotation.x = s * on * Math.sin(t * 38 + i) * 0.12; });
      drawReeds.forEach(({ piv, s }, i) => { piv.rotation.x = s * S.draw * Math.sin(t * 34 + i) * 0.12; });
      const dir = S.blow > 0.2 && S.draw < 0.2 ? 1 : S.draw > 0.2 ? -1 : 0;
      breath.forEach((d, i) => {
        const k = (t * 0.9 + i / 8) % 1;
        const z = dir >= 0 ? CD / 2 + 0.06 - k * 0.05 : CD / 2 + 0.012 + k * 0.05;
        d.position.set(holeX(4) + (i % 2 ? 0.012 : -0.012), (i % 4 < 2 ? 1 : -1) * 0.008, z);
        d.material.opacity = Math.abs(dir) * (1 - Math.abs(k - 0.5)) * 1.5;
      });
      lips.position.z = 0;
      chanGlow.forEach((c, i) => { const sel = i >= 3 && i <= 5; c.material.opacity = sel ? (S.blow + S.draw) * (0.25 + 0.2 * Math.abs(Math.sin(t * 8))) : (ph === 2 ? 0.12 : 0); });
      slide.position.x = -S.slide * 0.012;
      btn.position.x = -S.slide * 0.012;
      bspring.scale.x = 1 - S.slide * 0.35;
      outWaves.forEach((w, i) => { const k = (t * 1.0 + i * 0.33) % 1; w.position.set(0, CH / 2 + 0.03 + k * 0.05, -CD / 2 - 0.01 - k * 0.03); w.material.opacity = (S.blow + S.draw) * (1 - k) * 0.6; w.scale.setScalar(1 + k * 1.5); });
      fadeLb24(lb, ph);
      hud.draw(p);
    },
  };
}


// ═══════════════════════════════════════════════════════════════════════════════
// #97 蘇格蘭風笛 Great Highland Bagpipe (blowpipe check valve, air bag, drones & chanter)
// ═══════════════════════════════════════════════════════════════════════════════
function tartanTexture() {
  const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d");
  g.fillStyle = "#1f4d2e"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#173a6b"; for (let i = 0; i < 4; i++) { g.fillRect(i * 64 + 20, 0, 22, 256); g.fillRect(0, i * 64 + 20, 256, 22); }
  g.fillStyle = "#b91c1c"; for (let i = 0; i < 4; i++) { g.fillRect(i * 64 + 50, 0, 5, 256); g.fillRect(0, i * 64 + 50, 256, 5); }
  g.fillStyle = "#f5e7b0"; for (let i = 0; i < 4; i++) { g.fillRect(i * 64 + 8, 0, 2, 256); g.fillRect(0, i * 64 + 8, 256, 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
export function buildBagpipe() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0.0, -0.02, 0); rootG.rotation.y = -0.3; rootG.scale.setScalar(1.1); K.root.add(rootG);

  const wood = new THREE.MeshPhysicalMaterial({ color: 0x2a1a10, roughness: 0.3, clearcoat: 0.7 });
  const ivory = new THREE.MeshPhysicalMaterial({ color: 0xf1e6c8, roughness: 0.35, clearcoat: 0.4 });
  const tartan = new THREE.MeshPhysicalMaterial({ map: tartanTexture(), roughness: 0.85 });
  const leather = new THREE.MeshPhysicalMaterial({ color: 0x8a5a34, roughness: 0.8 });
  const cane = new THREE.MeshPhysicalMaterial({ color: 0xd8b46a, roughness: 0.7 });
  const tb = (pts, r, parent, id, mat, seg = 40) => own(K, id, new THREE.Mesh(tube(pts, r, seg), mat), parent);

  // ── 3. bag: tartan-covered airtight bag ──
  const bgG = K.group("bag"); rootG.add(bgG);
  const bag = own(K, "bag", new THREE.Mesh(new THREE.SphereGeometry(0.13, 36, 24), tartan), bgG); bag.scale.set(1.25, 0.82, 0.8); bag.position.set(-0.02, 0.0, 0);
  const bagAir = glow(bgG, new THREE.SphereGeometry(0.1, 24, 16), 0x7dd3fc, 0); bagAir.scale.set(1.2, 0.8, 0.8); bagAir.position.set(-0.02, 0, 0);
  const arm = own(K, "bag", new THREE.Mesh(rbox(0.05, 0.035, 0.12, 0.015), new THREE.MeshPhysicalMaterial({ color: 0xd9a07a, roughness: 0.55 })), bgG); arm.position.set(-0.02, 0.1, 0.06); arm.rotation.x = 0.5;

  // ── 4. stocks: wooden sockets tied into the bag ──
  const skG = K.group("stocks"); rootG.add(skG);
  const stocks = [];
  const stockAt = (pos, dir, r, len) => {
    const s = own(K, "stocks", new THREE.Mesh(cyl(r * 1.25, len, 20, r, false), wood), skG); alignY(s, dir); s.position.set(...pos);
    const tie = own(K, "stocks", new THREE.Mesh(new THREE.TorusGeometry(r * 1.3, 0.003, 8, 20), leather), skG); alignY(tie, dir); tie.rotateX(Math.PI / 2); tie.position.set(...pos);
    stocks.push(s); return s;
  };
  stockAt([-0.12, -0.06, 0.07], [-0.5, -0.8, 0.5], 0.016, 0.04);    // chanter stock
  stockAt([-0.1, 0.07, -0.03], [-0.3, 0.9, -0.2], 0.015, 0.04);     // tenor 1
  stockAt([-0.04, 0.085, -0.04], [-0.05, 0.95, -0.25], 0.015, 0.04); // tenor 2
  stockAt([0.03, 0.08, -0.04], [0.2, 0.95, -0.25], 0.018, 0.045);   // bass
  stockAt([0.1, -0.02, 0.07], [0.8, -0.3, 0.6], 0.014, 0.035);      // blowpipe

  // ── 1. blowpipe: tube the player blows into ──
  const bpG = K.group("blowpipe"); rootG.add(bpG);
  const BP0 = [0.11, -0.025, 0.078], BP1 = [0.27, -0.1, 0.2];
  rod(bpG, K, "blowpipe", BP0, BP1, 0.009, wood, 20, 0.007);
  const bpMouth = own(K, "blowpipe", new THREE.Mesh(cyl(0.009, 0.012, 16), ivory), bpG); alignY(bpMouth, [0.16, -0.075, 0.122]); bpMouth.position.set(BP1[0] + 0.004, BP1[1] - 0.002, BP1[2] + 0.003);
  const blowDots = [];
  for (let i = 0; i < 6; i++) { const d = glow(bpG, new THREE.SphereGeometry(0.0026, 8, 8), 0x7dd3fc, 0); blowDots.push(d); }

  // ── 2. checkValve: leather flap inside the blowpipe stock ──
  const cvG = K.group("checkValve"); rootG.add(cvG);
  const valveHousing = own(K, "checkValve", new THREE.Mesh(cyl(0.013, 0.03, 20, 0.013, true), new THREE.MeshPhysicalMaterial({ color: 0x3a2414, roughness: 0.4, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide })), cvG);
  alignY(valveHousing, [0.8, -0.3, 0.6]); valveHousing.position.set(0.115, -0.028, 0.08);
  const flapPiv = new THREE.Group(); flapPiv.position.set(0.112, -0.02, 0.078); cvG.add(flapPiv);
  const flap = own(K, "checkValve", new THREE.Mesh(new THREE.CircleGeometry(0.009, 18), leather), flapPiv); flap.position.set(0, -0.008, 0);
  const flapGlow = glow(cvG, new THREE.RingGeometry(0.012, 0.016, 20), 0x22c55e, 0); flapGlow.position.set(0.112, -0.02, 0.078); flapGlow.lookAt(0.4, -0.12, 0.3);

  // ── 5. drones: two tenor drones and one bass drone ──
  const drG = K.group("drones"); rootG.add(drG);
  const droneSpec = [
    { base: [-0.1, 0.09, -0.035], dir: [-0.28, 1, -0.18], len: 0.26, r: 0.009 },
    { base: [-0.04, 0.105, -0.045], dir: [-0.04, 1, -0.22], len: 0.27, r: 0.009 },
    { base: [0.03, 0.1, -0.045], dir: [0.18, 1, -0.22], len: 0.38, r: 0.011 },
  ];
  const droneGlow = [];
  droneSpec.forEach((d) => {
    const L = V3(d.dir).normalize();
    const b = V3(d.base);
    const seg = (f0, f1, r0, r1, mat) => { const m = own(K, "drones", new THREE.Mesh(cyl(r0, d.len * (f1 - f0), 18, r1), mat), drG); alignY(m, d.dir); m.position.copy(b).addScaledVector(L, d.len * (f0 + f1) / 2); return m; };
    seg(0, 0.45, d.r, d.r * 1.05, wood);
    seg(0.45, 0.5, d.r * 1.3, d.r * 1.3, ivory);
    seg(0.5, 0.9, d.r * 1.05, d.r * 1.25, wood);
    seg(0.9, 0.94, d.r * 1.5, d.r * 1.5, ivory);
    seg(0.94, 1.0, d.r * 1.25, d.r * 1.7, wood);
    const gl = glow(drG, cyl(d.r * 0.5, d.len * 0.9, 8), 0xfbbf24, 0); alignY(gl, d.dir); gl.position.copy(b).addScaledVector(L, d.len * 0.5); droneGlow.push(gl);
  });

  // ── 6. droneReeds: single cane reeds inside the drone stocks ──
  const dreG = K.group("droneReeds"); rootG.add(dreG);
  const droneTongues = [];
  droneSpec.forEach((d) => {
    const L = V3(d.dir).normalize(); const b = V3(d.base);
    const body = own(K, "droneReeds", new THREE.Mesh(cyl(0.004, 0.03, 12), cane), dreG); alignY(body, d.dir); body.position.copy(b).addScaledVector(L, -0.005);
    const piv = new THREE.Group(); piv.position.copy(b).addScaledVector(L, 0.008); dreG.add(piv);
    const tongue = own(K, "droneReeds", new THREE.Mesh(box(0.003, 0.02, 0.0008), cane), piv); tongue.position.set(0.0042, -0.006, 0);
    droneTongues.push(piv);
  });

  // ── 7. chanter: melody pipe with finger holes ──
  const chG = K.group("chanter"); rootG.add(chG);
  const CB = V3([-0.13, -0.075, 0.08]), CD = V3([-0.45, -0.85, 0.28]).normalize();
  const chanter = own(K, "chanter", new THREE.Mesh(lathe([[0.008, 0], [0.009, 0.08], [0.012, 0.17], [0.017, 0.21], [0.017, 0.222], [0.012, 0.226]], 28), wood), chG);
  alignY(chanter, [CD.x, CD.y, CD.z]); chanter.position.copy(CB);
  const chanterTop = own(K, "chanter", new THREE.Mesh(cyl(0.0105, 0.008, 18), ivory), chG); alignY(chanterTop, [CD.x, CD.y, CD.z]); chanterTop.position.copy(CB).addScaledVector(CD, 0.004);
  const holes = [];
  const side = new THREE.Vector3().crossVectors(CD, new THREE.Vector3(0, 0, 1)).normalize();
  for (let i = 0; i < 8; i++) {
    const f = 0.25 + i * 0.075;
    const p = CB.clone().addScaledVector(CD, 0.226 * f).addScaledVector(side, 0.009 + f * 0.004);
    const h = own(K, "chanter", new THREE.Mesh(cyl(0.0032, 0.002, 12), new THREE.MeshPhysicalMaterial({ color: 0x0b0806, roughness: 0.9 })), chG); alignY(h, [side.x, side.y, side.z]); h.position.copy(p);
    holes.push(h);
  }
  const fingers = [];
  for (let i = 0; i < 4; i++) { const fg = own(K, "chanter", new THREE.Mesh(rbox(0.012, 0.012, 0.03, 0.005), new THREE.MeshPhysicalMaterial({ color: 0xd9a07a, roughness: 0.55 })), chG); fingers.push(fg); }
  const chanterWaves = [];
  for (let i = 0; i < 3; i++) { const w = glow(chG, new THREE.RingGeometry(0.012, 0.015, 24), 0xfb7185, 0); chanterWaves.push(w); }

  // ── 8. chanterReed: double reed at the top of the chanter ──
  const crG = K.group("chanterReed"); rootG.add(crG);
  const staple = own(K, "chanterReed", new THREE.Mesh(cyl(0.0025, 0.014, 10), K.mat("chanterReed", "brass")), crG); alignY(staple, [CD.x, CD.y, CD.z]); staple.position.copy(CB).addScaledVector(CD, -0.004);
  const blades = [];
  [1, -1].forEach((s) => {
    const piv = new THREE.Group(); piv.position.copy(CB).addScaledVector(CD, -0.01); crG.add(piv);
    const bl = own(K, "chanterReed", new THREE.Mesh(box(0.008, 0.016, 0.0009), cane), piv); bl.position.copy(CD).multiplyScalar(-0.008).add(side.clone().multiplyScalar(s * 0.0012));
    alignY(piv, [CD.x, CD.y, CD.z]);
    blades.push({ piv, s });
  });
  const reedGlow = glow(crG, new THREE.SphereGeometry(0.006, 10, 10), 0xfb7185, 0); reedGlow.position.copy(CB).addScaledVector(CD, -0.02);

  const lb = [
    mkLabel24(K.root, "BLOW INTO BLOWPIPE", "#7dd3fc", 0.26, 0.12, 0.1, 0.19),
    mkLabel24(K.root, "CHECK VALVE HOLDS AIR", "#22c55e", 0.2, 0.16, 0.06, 0.21),
    mkLabel24(K.root, "BAG STORES THE AIR", "#38bdf8", -0.02, -0.2, 0.08, 0.19),
    mkLabel24(K.root, "ARM SQUEEZES STEADY PRESSURE", "#fb923c", -0.1, 0.2, 0.08, 0.25),
    mkLabel24(K.root, "DRONES HUM CONTINUOUSLY", "#fbbf24", 0.04, 0.44, -0.05, 0.23),
    mkLabel24(K.root, "CHANTER PLAYS THE TUNE", "#fb7185", -0.34, -0.1, 0.12, 0.22),
  ];

  const hud = makeBagpipeHud();
  const CAMS = [
    [[-0.02, 0.14, 0.0], 0.8, [0.3, 0.2, 0.93]],
    [[-0.02, 0.14, 0.0], 0.78, [0.4, 0.25, 0.88]],
    [[-0.02, 0.14, 0.0], 0.8, [0.15, 0.25, 0.96]],
    [[-0.02, 0.14, 0.0], 0.8, [-0.2, 0.3, 0.93]],
    [[-0.02, 0.16, -0.02], 0.82, [0.1, 0.2, 0.97]],
    [[-0.04, 0.14, 0.0], 0.82, [0.1, 0.25, 0.96]],
  ];

  return {
    K, closeup: "bag", closeDir: [0.3, 0.4, 2.4], steps: BAGPIPE_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      blowpipe: [0.06, -0.02, 0.05], checkValve: [0.04, 0.0, 0.06], bag: [0, -0.04, 0], stocks: [0, 0.0, -0.04],
      drones: [0, 0.07, -0.03], droneReeds: [-0.04, 0.03, -0.05], chanter: [-0.06, -0.05, 0.04], chanterReed: [-0.03, 0.02, 0.05],
    },
    animate(t) {
      const p = t % BAGPIPE_T, S = bagpipeState(p), ph = S.ph;
      const A = V3(BP1), B = V3(BP0);
      blowDots.forEach((d, i) => { const k = (t * 0.8 + i / 6) % 1; d.position.copy(A).lerp(B, k); d.material.opacity = S.blow * (1 - Math.abs(k - 0.5)) * 1.6; });
      flapPiv.rotation.x = S.valve * 0.9 - (1 - S.valve) * 0.0;
      flapGlow.material.opacity = (1 - S.valve) * S.pressure * 0.8;
      const infl = 1 + S.pressure * 0.06 - S.squeeze * 0.05;
      bag.scale.set(1.25 * infl, 0.82 * infl, 0.8 * infl);
      bagAir.material.opacity = S.pressure * 0.25;
      arm.position.y = 0.1 - S.squeeze * 0.025;
      droneTongues.forEach((pv, i) => { pv.rotation.x = S.drones * Math.sin(t * (26 + i * 3)) * 0.1; });
      droneGlow.forEach((gl) => { gl.material.opacity = S.drones * (0.35 + 0.2 * Math.abs(Math.sin(t * 6))); });
      blades.forEach(({ piv, s }) => { piv.rotation.x = s * S.chanter * Math.sin(t * 40) * 0.08; });
      reedGlow.material.opacity = S.chanter * (0.4 + 0.4 * Math.abs(Math.sin(t * 20)));
      fingers.forEach((fg, i) => {
        const h = holes[i + 1]; fg.position.copy(h.position).addScaledVector(side, 0.012 + (ph === 5 ? 0.006 * (0.5 + 0.5 * Math.sin(t * 3 + i)) : 0));
        fg.visible = ph === 5;
      });
      const tip = CB.clone().addScaledVector(CD, 0.226);
      chanterWaves.forEach((w, i) => { const k = (t * 1.0 + i * 0.33) % 1; w.position.copy(tip).addScaledVector(CD, 0.01 + k * 0.05); alignY(w, [CD.x, CD.y, CD.z]); w.rotateX(Math.PI / 2); w.material.opacity = S.chanter * (1 - k) * 0.7; w.scale.setScalar(1 + k * 1.6); });
      fadeLb24(lb, ph);
      hud.draw(p);
    },
  };
}
