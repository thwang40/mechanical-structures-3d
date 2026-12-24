import * as THREE from "three";
import { Kit, cyl, box, rbox, tube, lathe, helix, gear, extrude, sm, TAU } from "./mechanisms.js";
import {
  HARP_T, HARP_STEPS, concertHarpState, EGUITAR_T, EGUITAR_STEPS, electricGuitarState, HSC_T, HSC_STEPS, harpsichordState,
  makeConcertHarpHud, makeElectricGuitarHud, makeHarpsichordHud,
} from "./medviz.js";

function mkLabel22(parent, text, color, x, y, z, w = 0.22) {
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
const fadeLb22 = (arr, ph) => arr.forEach((l, i) => {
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
// #89 音樂會踏板豎琴 Concert Pedal Harp (7 three-position pedals, column rods & double-action discs)
// ═══════════════════════════════════════════════════════════════════════════════
export function buildConcertHarp() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0.0, -0.3, 0); rootG.rotation.y = -0.35; K.root.add(rootG);

  const maple = new THREE.MeshPhysicalMaterial({ color: 0xc79a5b, roughness: 0.4, clearcoat: 0.5 });
  const mapleDark = new THREE.MeshPhysicalMaterial({ color: 0x7a4d24, roughness: 0.45, clearcoat: 0.4 });
  const columnCut = new THREE.MeshPhysicalMaterial({ color: 0xd8b27a, roughness: 0.4, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide, clearcoat: 0.4 });
  const spruce = new THREE.MeshPhysicalMaterial({ color: 0xecc98c, roughness: 0.6 });
  const gold = K.mat("neck", "brass");

  // harp geometry (XY plane): column at x = -0.21, base y ~ 0.05
  const COLX = -0.21, BASE_TOP = 0.07;
  // neck curve: from column top to the crown at the soundboard top
  const neckCurve = new THREE.CatmullRomCurve3([V3([COLX, 0.5, 0]), V3([-0.17, 0.575, 0]), V3([-0.06, 0.62, 0]), V3([0.06, 0.615, 0]), V3([0.14, 0.565, 0])]);
  const neckAt = (f) => neckCurve.getPoint(Math.max(0, Math.min(1, f)));
  // soundboard line: from crown down to the base
  const SB_TOP = [0.13, 0.55], SB_BOT = [0.2, 0.09];
  const sbAt = (f) => [SB_TOP[0] + (SB_BOT[0] - SB_TOP[0]) * f, SB_TOP[1] + (SB_BOT[1] - SB_TOP[1]) * f];

  const NS = 22; // strings shown
  const strings = [];
  for (let i = 0; i < NS; i++) {
    const f = i / (NS - 1);
    const np = neckAt(0.12 + 0.8 * f);
    const sp = sbAt(0.06 + 0.86 * f);
    strings.push({ top: [np.x, np.y - 0.012], bot: sp, f, i });
  }

  // ── 7. base: pedestal with pedal slots ──
  const bsG = K.group("base"); rootG.add(bsG);
  own(K, "base", new THREE.Mesh(rbox(0.5, 0.05, 0.17, 0.012), mapleDark), bsG).position.set(-0.0, 0.025, 0);
  own(K, "base", new THREE.Mesh(rbox(0.46, 0.03, 0.14, 0.008), maple), bsG).position.set(-0.0, 0.062, 0);
  // feet
  [[-0.22, 0.07], [0.22, 0.07], [-0.22, -0.07], [0.22, -0.07]].forEach(([x, z]) => own(K, "base", new THREE.Mesh(cyl(0.018, 0.012, 12), gold), bsG).position.set(x, 0.006, z));

  // ── 6. column: hollow front pillar ──
  const colG = K.group("column"); rootG.add(colG);
  const colShell = own(K, "column", new THREE.Mesh(cyl(0.03, 0.44, 20), columnCut), colG); colShell.position.set(COLX, BASE_TOP + 0.22, 0);
  own(K, "column", new THREE.Mesh(cyl(0.04, 0.03, 20), maple), colG).position.set(COLX, BASE_TOP + 0.015, 0);
  own(K, "column", new THREE.Mesh(cyl(0.038, 0.03, 20, 0.03), maple), colG).position.set(COLX, 0.495, 0);
  // decorative capital
  own(K, "column", new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.006, 8, 24), gold), colG).rotation.x = Math.PI / 2;
  colG.children[colG.children.length - 1].position.set(COLX, 0.47, 0);

  // ── 5. neck: curved top beam carrying tuning pins and action ──
  const nkG = K.group("neck"); rootG.add(nkG);
  own(K, "neck", new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 48, 0.022, 12, false), maple), nkG);
  const crown = own(K, "neck", new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), gold), nkG); crown.position.set(0.14, 0.565, 0);
  // tuning pins on the far side (+z... use -z side) of the neck
  strings.forEach((s) => { const p = own(K, "neck", new THREE.Mesh(cyl(0.0035, 0.03, 8), K.mat("neck", "steel")), nkG); p.rotation.x = Math.PI / 2; p.position.set(s.top[0], s.top[1] + 0.014, -0.024); });

  // ── 8. soundboard & soundbox ──
  const sbG = K.group("soundboard"); rootG.add(sbG);
  {
    // soundbox: tapered body behind the soundboard, built as extruded profile in XY
    const back = [[0.2, 0.56], [0.36, 0.5], [0.4, 0.36], [0.36, 0.22], [0.27, 0.1]];
    const front = [[SB_BOT[0], SB_BOT[1]], [SB_TOP[0], SB_TOP[1]]];
    const shape = polyShape([...front, ...back]);
    const bodyM = own(K, "soundboard", new THREE.Mesh(slabZ(shape, 0.12, 0.01), mapleDark), sbG);
    // soundboard: thin spruce plate on the front face of the body (facing -x / strings)
    const ang = Math.atan2(SB_TOP[0] - SB_BOT[0], SB_TOP[1] - SB_BOT[1]);
    const len = Math.hypot(SB_TOP[0] - SB_BOT[0], SB_TOP[1] - SB_BOT[1]);
    const board = own(K, "soundboard", new THREE.Mesh(box(0.004, len, 0.1), spruce), sbG);
    board.position.set((SB_TOP[0] + SB_BOT[0]) / 2 - 0.002, (SB_TOP[1] + SB_BOT[1]) / 2, 0); board.rotation.z = ang;
    void bodyM;
    // sound holes on the back: small rings
    for (let k = 0; k < 4; k++) { const h = own(K, "soundboard", new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.003, 8, 20), gold), sbG); h.rotation.y = Math.PI / 2; h.position.set(0.375 - Math.abs(k - 1.5) * 0.012, 0.2 + k * 0.085, 0); }
  }
  const boardGlow = glow(sbG, new THREE.SphereGeometry(0.03, 12, 12), 0xfbbf24, 0); boardGlow.position.set(0.17, 0.32, 0.055);
  const soundRings = [];
  for (let i = 0; i < 3; i++) { const r = glow(sbG, new THREE.RingGeometry(0.02, 0.025, 32), 0xfbbf24, 0); r.rotation.y = Math.PI / 2; soundRings.push(r); }

  // ── 4. strings ──
  const stG = K.group("strings"); rootG.add(stG);
  const ribbons = [];
  strings.forEach((s) => {
    const col = s.i % 7 === 0 ? "red" : s.i % 7 === 3 ? "blue" : null; // C red, F blue/black convention
    const m = rod(stG, K, "strings", [s.top[0], s.top[1], 0], [s.bot[0], s.bot[1], 0], 0.0011 + (1 - s.f) * 0.0002, col ? K.mat("strings", col) : K.mat("strings", "wire"), 5);
    s.mesh = m;
    ribbons.push(waveRibbon(stG, [[s.top[0], s.top[1], 0.002], [s.bot[0], s.bot[1], 0.002]], 0xf59e0b, 0.0022));
  });
  const ACTIVE = 10;
  const finger = glow(stG, new THREE.SphereGeometry(0.011, 12, 12), 0xef4444, 0);

  // ── 3. discs: double-action discs (two per string) on the near side of the neck ──
  const dcG = K.group("discs"); rootG.add(dcG);
  const discs = [];
  strings.forEach((s) => {
    const mk = (dy, rr) => {
      const dg = new THREE.Group(); dg.position.set(s.top[0], s.top[1] + dy, 0.026); dcG.add(dg);
      const d = own(K, "discs", new THREE.Mesh(cyl(rr, 0.004, 18), gold), dg); d.rotation.x = Math.PI / 2;
      // two pins on the disc
      [[-1], [1]].forEach(([q]) => { const pin = own(K, "discs", new THREE.Mesh(cyl(0.0016, 0.012, 6), K.mat("discs", "steel")), dg); pin.rotation.x = Math.PI / 2; pin.position.set(q * rr * 0.62, 0, -0.006); });
      return dg;
    };
    discs.push({ hi: mk(0.03, 0.0085), lo: mk(0.012, 0.0085) });
  });
  // action plate strip along the neck side
  own(K, "discs", new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(neckCurve.getPoints(30).map((p) => V3([p.x, p.y - 0.0, 0.024]))), 40, 0.004, 6, false), K.mat("discs", "brass")), dcG);

  // ── 2. rods: seven linkages inside the column ──
  const rdG = K.group("rods"); rootG.add(rdG);
  const rods = [];
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * TAU, rx = Math.cos(a) * 0.016, rz = Math.sin(a) * 0.016;
    const r = own(K, "rods", new THREE.Mesh(cyl(0.0022, 0.42, 6), k === 3 ? K.mat("rods", "brass") : K.mat("rods", "steel")), rdG);
    r.position.set(COLX + rx, BASE_TOP + 0.22, rz);
    rods.push({ r, k });
  }

  // ── 1. pedals: seven three-position pedals in the base ──
  const pdG = K.group("pedals"); rootG.add(pdG);
  const pedals = [];
  for (let k = 0; k < 7; k++) {
    const x = -0.2 + k * 0.064;
    const piv = new THREE.Group(); piv.position.set(x, 0.05, 0.085); pdG.add(piv);
    const lever = own(K, "pedals", new THREE.Mesh(box(0.018, 0.008, 0.06), gold), piv); lever.position.set(0, 0, 0.028);
    const tip = own(K, "pedals", new THREE.Mesh(rbox(0.03, 0.008, 0.02, 0.003), k === 3 ? K.mat("pedals", "black") : gold), piv); tip.position.set(0, 0.002, 0.06);
    // notch plate beside each pedal with 3 notches
    const plate = own(K, "pedals", new THREE.Mesh(box(0.004, 0.05, 0.014), K.mat("pedals", "brass")), pdG); plate.position.set(x + 0.016, 0.045, 0.12);
    pedals.push({ piv, k });
  }
  const pedalGlow = glow(pdG, new THREE.TorusGeometry(0.022, 0.003, 8, 28), 0x38bdf8, 0); pedalGlow.position.set(-0.2 + 3 * 0.064, 0.05, 0.15);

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
    [[0.0, -0.22, 0.08], 0.36, [0.2, 0.25, 0.95]],
    [[-0.2, -0.04, 0.0], 0.4, [0.55, 0.15, 0.82]],
    [[-0.02, 0.26, 0.02], 0.3, [0.25, 0.1, 0.96]],
    [[-0.02, 0.26, 0.02], 0.3, [-0.2, 0.12, 0.97]],
    [[0.08, 0.0, 0.0], 0.6, [0.6, 0.2, 0.78]],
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
      pedals.forEach(({ piv, k }) => { piv.rotation.x = (k === 3 ? S.pedal : 0) * 0.22; });
      pedalGlow.material.opacity = ph === 1 ? 0.5 + 0.3 * Math.sin(t * 6) : 0;
      rods.forEach(({ r, k }) => { r.position.y = BASE_TOP + 0.22 + (k === 3 ? S.rod * 0.012 : 0); });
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
          // discs shorten the vibrating length at the top end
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
      fadeLb22(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #90 電吉他 Electric Guitar (magnetic pickups, tremolo bridge & tone potentiometers)
// ═══════════════════════════════════════════════════════════════════════════════
function egBodyOutline() {
  const s = new THREE.Shape();
  s.moveTo(0, 0.17);
  s.bezierCurveTo(0.05, 0.17, 0.075, 0.15, 0.08, 0.11);
  s.bezierCurveTo(0.085, 0.07, 0.12, 0.07, 0.135, 0.03);
  s.bezierCurveTo(0.15, -0.03, 0.15, -0.12, 0.12, -0.18);
  s.bezierCurveTo(0.08, -0.23, -0.08, -0.23, -0.12, -0.18);
  s.bezierCurveTo(-0.15, -0.12, -0.15, -0.03, -0.135, 0.03);
  s.bezierCurveTo(-0.12, 0.07, -0.085, 0.07, -0.08, 0.11);
  s.bezierCurveTo(-0.075, 0.15, -0.05, 0.17, 0, 0.17);
  return s;
}
export function buildElectricGuitar() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0, 0.0, 0); rootG.rotation.x = -0.22; K.root.add(rootG);

  const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0x1f3f8f, roughness: 0.2, clearcoat: 1, metalness: 0.1 });
  const maple = new THREE.MeshPhysicalMaterial({ color: 0xe2bf82, roughness: 0.45, clearcoat: 0.4 });
  const roseWood = new THREE.MeshPhysicalMaterial({ color: 0x3b2216, roughness: 0.4, clearcoat: 0.4 });
  const pickguard = new THREE.MeshPhysicalMaterial({ color: 0xf1eee6, roughness: 0.35, clearcoat: 0.5, transparent: true, opacity: 0.85 }); 
  const chrome = K.mat("tremoloBridge", "steel");
  const cavityMat = new THREE.MeshPhysicalMaterial({ color: 0x14264f, roughness: 0.3, clearcoat: 0.6, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide });

  const DEPTH = 0.045, TOPZ = DEPTH / 2;

  // ── 8. body: solid body with routed electronics cavity (translucent window) ──
  const bdG = K.group("body"); rootG.add(bdG);
  own(K, "body", new THREE.Mesh(slabZ(egBodyOutline(), DEPTH, 0.006), bodyMat), bdG);
  const window = own(K, "body", new THREE.Mesh(slabZ((() => { const s = new THREE.Shape(); s.moveTo(0.035, -0.06); s.lineTo(0.125, -0.07); s.lineTo(0.12, -0.18); s.lineTo(0.03, -0.17); s.closePath(); return s; })(), 0.002), cavityMat), bdG);
  window.position.z = TOPZ + 0.0075;

  // ── 2. neck: maple neck, rosewood fingerboard, frets ──
  const nkG = K.group("neck"); rootG.add(nkG);
  own(K, "neck", new THREE.Mesh(rbox(0.05, 0.30, 0.02, 0.008), maple), nkG).position.set(0, 0.31, -0.008);
  own(K, "neck", new THREE.Mesh(box(0.052, 0.37, 0.005), roseWood), nkG).position.set(0, 0.275, 0.0045);
  for (let i = 1; i <= 21; i++) {
    const y = 0.455 - 0.30 * (1 - Math.pow(2, -i / 12)) / (1 - Math.pow(2, -21 / 12)) * 0.93;
    own(K, "neck", new THREE.Mesh(box(0.052, 0.0018, 0.0022), K.mat("neck", "steel")), nkG).position.set(0, y, 0.008);
  }
  [3, 5, 7, 9, 12, 15].forEach((n) => {
    const y = 0.455 - 0.30 * (1 - Math.pow(2, -(n - 0.5) / 12)) / (1 - Math.pow(2, -21 / 12)) * 0.93;
    const d = own(K, "neck", new THREE.Mesh(cyl(0.0032, 0.001, 16), K.mat("neck", "white")), nkG); d.rotation.x = Math.PI / 2; d.position.set(0, y, 0.0073);
  });
  own(K, "neck", new THREE.Mesh(box(0.054, 0.006, 0.008), K.mat("neck", "white")), nkG).position.set(0, 0.458, 0.006);
  // headstock
  const hsShape = polyShape([[-0.026, 0.46], [0.026, 0.46], [0.03, 0.50], [-0.036, 0.60], [-0.04, 0.57], [-0.03, 0.50]]);
  const hs = own(K, "neck", new THREE.Mesh(slabZ(hsShape, 0.014, 0.002), maple), nkG); hs.position.z = -0.006;
  const tuners = [];
  for (let k = 0; k < 6; k++) {
    const y = 0.49 + k * 0.016, x = -0.012 - k * 0.0035;
    const post = own(K, "neck", new THREE.Mesh(cyl(0.0032, 0.018, 10), chrome), nkG); post.position.set(x, y, 0.003);
    const btn = own(K, "neck", new THREE.Mesh(rbox(0.006, 0.018, 0.004, 0.002), chrome), nkG); btn.position.set(x - 0.024, y, -0.006);
    tuners.push(post);
  }

  // ── 1. strings: six steel strings ──
  const stG = K.group("strings"); rootG.add(stG);
  const Y_NUT = 0.458, Y_BR = -0.105, SZ = 0.0135;
  const strings = [], ribbons = [];
  for (let i = 0; i < 6; i++) {
    const xn = -0.02 + i * 0.008, xs = -0.026 + i * 0.0104;
    rod(stG, K, "strings", [xn, Y_NUT, 0.0115], [xs, Y_BR, SZ], 0.0006 + (5 - i) * 0.00016, K.mat("strings", "wire"), 6);
    rod(stG, K, "strings", [xn, Y_NUT, 0.0115], [-0.012 - (5 - i) * 0.0035 - 0.0, 0.49 + (5 - i) * 0.016, 0.003], 0.0006, K.mat("strings", "wire"), 6);
    strings.push({ xn, xs });
    ribbons.push(waveRibbon(stG, [[xn, Y_NUT, 0.0125], [xs, Y_BR, SZ + 0.001]], 0x38bdf8, 0.002));
  }
  const pick = own(K, "strings", new THREE.Mesh(cyl(0.009, 0.0015, 3), new THREE.MeshPhysicalMaterial({ color: 0xf97316, roughness: 0.4 })), stG); pick.rotation.x = Math.PI / 2;

  // pickguard plate
  const pgShape = new THREE.Shape(); pgShape.moveTo(-0.04, 0.1); pgShape.lineTo(0.035, 0.1); pgShape.bezierCurveTo(0.045, 0.02, 0.04, -0.04, 0.03, -0.075); pgShape.lineTo(-0.045, -0.075); pgShape.bezierCurveTo(-0.06, -0.02, -0.055, 0.04, -0.04, 0.1);
  own(K, "body", new THREE.Mesh(slabZ(pgShape, 0.002, 0), pickguard), bdG).position.z = TOPZ + 0.008;

  // ── 3. pickups: three single-coil magnetic pickups ──
  const pkG = K.group("pickups"); rootG.add(pkG);
  const pickups = [];
  [["neck", 0.055], ["middle", 0.0], ["bridge", -0.055]].forEach(([nm, y], pi) => {
    const pg = new THREE.Group(); pg.position.set(0, y, TOPZ + 0.003); pkG.add(pg);
    own(K, "pickups", new THREE.Mesh(rbox(0.085, 0.02, 0.007, 0.006), K.mat("pickups", pi === 2 ? "black" : "white")), pg);
    const poles = [];
    for (let i = 0; i < 6; i++) { const po = own(K, "pickups", new THREE.Mesh(cyl(0.0022, 0.009, 10), K.mat("pickups", "steel")), pg); po.rotation.x = Math.PI / 2; po.position.set(-0.026 + i * 0.0104, 0, 0.001); poles.push(po); }
    // coil winding around (visible as copper ring band)
    own(K, "pickups", new THREE.Mesh(box(0.076, 0.003, 0.004), K.mat("pickups", "copper")), pg).position.set(0, -0.0085, -0.002);
    own(K, "pickups", new THREE.Mesh(box(0.076, 0.003, 0.004), K.mat("pickups", "copper")), pg).position.set(0, 0.0085, -0.002);
    pickups.push({ pg, poles, y });
  });
  const fieldLines = [];
  for (let k = 0; k < 3; k++) { const f = glow(pkG, new THREE.TorusGeometry(0.012 + k * 0.006, 0.0012, 6, 28, Math.PI), 0x38bdf8, 0); fieldLines.push(f); }
  const coilGlow = glow(pkG, new THREE.SphereGeometry(0.012, 12, 12), 0xfb923c, 0);

  // ── 4. selector: 5-way pickup selector switch ──
  const slG = K.group("selector"); rootG.add(slG);
  const selPiv = new THREE.Group(); selPiv.position.set(0.085, -0.035, TOPZ + 0.003); slG.add(selPiv);
  own(K, "selector", new THREE.Mesh(box(0.008, 0.05, 0.004), chrome), selPiv);
  const selTip = own(K, "selector", new THREE.Mesh(cyl(0.006, 0.012, 12), K.mat("selector", "white")), selPiv); selTip.rotation.x = Math.PI / 2; selTip.position.set(0, 0.026, 0.006);

  // ── 5. controls: volume & tone potentiometers + knobs ──
  const ctG = K.group("controls"); rootG.add(ctG);
  const knobs = [];
  [[0.075, -0.1], [0.1, -0.14], [0.07, -0.165]].forEach(([x, y], i) => {
    const pot = own(K, "controls", new THREE.Mesh(cyl(0.011, 0.014, 16), K.mat("controls", "steel")), ctG); pot.rotation.x = Math.PI / 2; pot.position.set(x, y, TOPZ - 0.012);
    const kg = new THREE.Group(); kg.position.set(x, y, TOPZ + 0.008); ctG.add(kg);
    own(K, "controls", new THREE.Mesh(cyl(0.013, 0.012, 20), K.mat("controls", i === 0 ? "white" : "white")), kg).rotation.x = Math.PI / 2;
    own(K, "controls", new THREE.Mesh(box(0.002, 0.009, 0.001), K.mat("controls", "black")), kg).position.set(0, 0.006, 0.0065);
    knobs.push(kg);
  });
  // capacitors & wires in cavity (seen through window)
  own(K, "controls", new THREE.Mesh(cyl(0.005, 0.018, 12), K.mat("controls", "orange")), ctG).rotation.z = Math.PI / 2;
  ctG.children[ctG.children.length - 1].position.set(0.08, -0.125, TOPZ - 0.016);
  rod(ctG, K, "controls", [0.0, -0.055, TOPZ - 0.014], [0.075, -0.1, TOPZ - 0.014], 0.0012, K.mat("controls", "black"), 5);
  rod(ctG, K, "controls", [0.075, -0.1, TOPZ - 0.014], [0.1, -0.14, TOPZ - 0.014], 0.0012, K.mat("controls", "red"), 5);
  const sigPuffs = [];
  for (let i = 0; i < 6; i++) sigPuffs.push(glow(ctG, new THREE.SphereGeometry(0.004, 8, 8), 0x22c55e, 0));

  // ── 7. outputJack: output jack plate on the lower edge ──
  const ojG = K.group("outputJack"); rootG.add(ojG);
  const jackPlate = own(K, "outputJack", new THREE.Mesh(rbox(0.05, 0.012, 0.024, 0.004), chrome), ojG); jackPlate.position.set(-0.02, -0.218, 0.0); jackPlate.rotation.x = 0.5;
  const jackHole = own(K, "outputJack", new THREE.Mesh(cyl(0.005, 0.014, 12), K.mat("outputJack", "black")), ojG); jackHole.rotation.x = Math.PI / 2 - 0.5; jackHole.position.set(-0.02, -0.222, 0.002);
  rod(ojG, K, "outputJack", [0.07, -0.165, TOPZ - 0.014], [-0.02, -0.21, -0.005], 0.0012, K.mat("outputJack", "black"), 5);

  // ── 6. tremoloBridge: synchronized tremolo bridge with saddles, springs & arm ──
  const tbG = K.group("tremoloBridge"); rootG.add(tbG);
  const brPiv = new THREE.Group(); brPiv.position.set(0, Y_BR + 0.012, TOPZ); tbG.add(brPiv); // pivot at front (knife edge)
  own(K, "tremoloBridge", new THREE.Mesh(box(0.078, 0.036, 0.006), chrome), brPiv).position.set(0, -0.018, 0.003);
  const saddles = [];
  for (let i = 0; i < 6; i++) { const sd = own(K, "tremoloBridge", new THREE.Mesh(rbox(0.008, 0.014, 0.006, 0.002), chrome), brPiv); sd.position.set(-0.026 + i * 0.0104, -0.012, 0.008); saddles.push(sd); }
  // tremolo block going down into body
  own(K, "tremoloBridge", new THREE.Mesh(box(0.06, 0.012, 0.035), K.mat("tremoloBridge", "steel")), brPiv).position.set(0, -0.024, -0.018);
  const springs = [];
  for (let k = 0; k < 3; k++) { const sp = own(K, "tremoloBridge", new THREE.Mesh(helix(0.004, 0.05, 9, 0.001), K.mat("tremoloBridge", "steel")), tbG); sp.rotation.x = Math.PI / 2; sp.position.set(-0.018 + k * 0.018, -0.155, -0.012); springs.push(sp); }
  // tremolo arm
  const armPiv = new THREE.Group(); armPiv.position.set(0.04, -0.012, 0.008); brPiv.add(armPiv);
  rod(armPiv, K, "tremoloBridge", [0, 0, 0], [0.02, -0.09, 0.02], 0.0025, chrome, 8);
  const armTip = own(K, "tremoloBridge", new THREE.Mesh(cyl(0.005, 0.02, 10), K.mat("tremoloBridge", "white")), armPiv); armTip.position.set(0.022, -0.098, 0.022); alignY(armTip, [0.2, -0.9, 0.2]);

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
    [[0.0, 0.1, 0.0], 0.62, [0.2, 0.3, 0.93]],
    [[0.0, -0.03, 0.01], 0.3, [0.25, 0.3, 0.92]],
    [[0.0, -0.04, 0.01], 0.3, [-0.3, 0.3, 0.9]],
    [[0.03, -0.05, 0.01], 0.3, [0.3, 0.25, 0.92]],
    [[0.03, -0.11, 0.01], 0.28, [0.25, 0.35, 0.9]],
    [[0.0, -0.11, 0.01], 0.32, [-0.2, 0.4, 0.89]],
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
      strings.forEach((s, i) => {
        const amp = S.vib * (ph === 0 && i !== 2 ? 0.4 : 1);
        ribbons[i].mesh.material.opacity = amp * 0.8;
        ribbons[i].update((u) => Math.sin(u * Math.PI) * Math.sin(t * 32 + i * 0.6) * 0.006 * amp);
      });
      fieldLines.forEach((f, k) => {
        f.position.set(0.0, -0.055 + 0.0, TOPZ + 0.016); f.rotation.x = 0;
        f.material.opacity = S.flux * (0.3 + 0.5 * Math.abs(Math.sin(t * 16 + k)));
      });
      pickups[2].poles.forEach((po) => setEm(po.material, [0.2, 0.6, 1.0], S.flux * 0.5));
      coilGlow.position.set(0.05, -0.055, TOPZ + 0.012); coilGlow.material.opacity = S.induce * (0.4 + 0.3 * Math.sin(t * 10));
      selPiv.rotation.z = (S.sel - 1) * 0.35;
      knobs.forEach((kg, i) => { kg.rotation.z = i === 2 ? (S.tone - 0.5) * 2.2 : -0.6; });
      sigPuffs.forEach((s, i) => {
        const k = ((t * 0.5 + i / 6) % 1 + 1) % 1;
        const pts = [[0.0, -0.055], [0.075, -0.1], [0.085, -0.15], [-0.02, -0.21]];
        const seg = Math.min(2, Math.floor(k * 3)), f = k * 3 - seg;
        s.position.set(pts[seg][0] + (pts[seg + 1][0] - pts[seg][0]) * f, pts[seg][1] + (pts[seg + 1][1] - pts[seg][1]) * f, TOPZ - 0.012 + 0.0);
        s.material.opacity = S.induce * 0.9 * Math.sin(k * Math.PI);
      });
      fadeLb22(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #91 大鍵琴 Harpsichord (jack plectrum, pivoting tongue & dual-manual coupler)
// ═══════════════════════════════════════════════════════════════════════════════
function hscOutline() {
  // wing-shaped case seen from above: straight spine at x=-0.3, bentside curving to the tail at +x
  const s = new THREE.Shape();
  s.moveTo(-0.3, 0.2);
  s.lineTo(0.1, 0.2);
  s.bezierCurveTo(0.22, 0.19, 0.34, 0.12, 0.42, -0.02);
  s.lineTo(0.44, -0.2);
  s.lineTo(-0.3, -0.2);
  s.closePath();
  return s;
}
export function buildHarpsichord() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(-0.02, -0.02, 0); rootG.rotation.x = 0.35; rootG.rotation.z = 0.0; K.root.add(rootG);

  const caseMat = new THREE.MeshPhysicalMaterial({ color: 0x2f5d3a, roughness: 0.35, clearcoat: 0.7 });
  const caseIn = new THREE.MeshPhysicalMaterial({ color: 0x8a5a2b, roughness: 0.5 });
  const spruce = new THREE.MeshPhysicalMaterial({ color: 0xecc98c, roughness: 0.6, transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide });
  const ivory = new THREE.MeshPhysicalMaterial({ color: 0xf4efe2, roughness: 0.35, clearcoat: 0.4 });
  const ebony = new THREE.MeshPhysicalMaterial({ color: 0x141414, roughness: 0.3, clearcoat: 0.6 });
  const jackWood = new THREE.MeshPhysicalMaterial({ color: 0xc9a06a, roughness: 0.55 });
  const quill = new THREE.MeshPhysicalMaterial({ color: 0xf6e7b0, roughness: 0.4 });

  const WALL = 0.07;

  // ── 8. case: wing-shaped case with walls ──
  const csG = K.group("case"); rootG.add(csG);
  own(K, "case", new THREE.Mesh(slabZ(hscOutline(), 0.006, 0), caseIn), csG).position.y = 0; // bottom (shape y -> z? we'll rotate)
  // NOTE: slabZ extrudes along z; rotate so the outline lies in XZ plane
  csG.children.forEach((c) => { c.rotation.x = -Math.PI / 2; });
  // walls
  const wallShape = hscOutline();
  const inner = hscOutline();
  const wallRing = new THREE.Shape();
  {
    const pts = wallShape.getPoints(80);
    wallRing.moveTo(pts[0].x, pts[0].y);
    pts.forEach((p) => wallRing.lineTo(p.x, p.y));
    const ip = pts.map((p) => new THREE.Vector2(0.06 + (p.x - 0.06) * 0.965, 0 + p.y * 0.93)).reverse();
    const hole = new THREE.Path(); hole.moveTo(ip[0].x, ip[0].y); ip.forEach((p) => hole.lineTo(p.x, p.y));
    wallRing.holes.push(hole);
  }
  void inner;
  const walls = own(K, "case", new THREE.Mesh(new THREE.ExtrudeGeometry(wallRing, { depth: WALL, bevelEnabled: false, curveSegments: 24 }), caseMat), csG);
  walls.rotation.x = -Math.PI / 2; walls.position.y = 0.003;
  // legs
  [[-0.26, 0.16], [0.36, -0.16], [-0.26, -0.16]].forEach(([x, z]) => own(K, "case", new THREE.Mesh(box(0.025, 0.14, 0.025), caseMat), csG).position.set(x, -0.07, z));

  // ── 7. soundboard: spruce soundboard with rose ──
  const sbG = K.group("soundboard"); rootG.add(sbG);
  const SBY = 0.045;
  {
    const sb = own(K, "soundboard", new THREE.Mesh(slabZ((() => { const s = hscOutline(); return s; })(), 0.003), spruce), sbG);
    sb.rotation.x = -Math.PI / 2; sb.position.y = SBY; sb.scale.set(0.95, 0.9, 1);
  }
  const rose = own(K, "soundboard", new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.004, 8, 28), K.mat("soundboard", "brass")), sbG); rose.rotation.x = Math.PI / 2; rose.position.set(0.12, SBY + 0.002, -0.02);
  const sbGlow = glow(sbG, new THREE.CircleGeometry(0.12, 32), 0xfbbf24, 0); sbGlow.rotation.x = -Math.PI / 2; sbGlow.position.set(0.08, SBY + 0.003, 0);

  // ── 5. strings: courses running from the nut near the keyboard to hitch pins ──
  const stG = K.group("strings"); rootG.add(stG);
  const NS = 24, STR_Y = SBY + 0.022;
  const strZ = (i) => -0.16 + i * (0.32 / (NS - 1));
  const hitchX = (i) => { const z = strZ(i); return z > 0.02 ? 0.4 - (z - 0.02) * 1.45 : 0.41; };
  const strings = [], ribbons = [];
  for (let i = 0; i < NS; i++) {
    const z = strZ(i);
    rod(stG, K, "strings", [-0.2, STR_Y, z], [hitchX(i), STR_Y, z], 0.0008, K.mat("strings", i % 2 ? "brass" : "wire"), 5);
    strings.push({ z, x1: hitchX(i) });
  }
  // nut / bridge: bridges on soundboard
  own(K, "soundboard", new THREE.Mesh(box(0.006, 0.006, 0.34), jackWood), sbG).position.set(-0.19, SBY + 0.004, 0);
  const ACTIVE = 12;
  ribbons.push(waveRibbon(stG, [[-0.2, STR_Y + 0.001, strZ(ACTIVE)], [hitchX(ACTIVE), STR_Y + 0.001, strZ(ACTIVE)]], 0xf59e0b, 0.0022));

  // ── 6. wrestpins: tuning pins and wrest plank ──
  const wpG = K.group("wrestpins"); rootG.add(wpG);
  own(K, "wrestpins", new THREE.Mesh(box(0.07, 0.012, 0.35), caseIn), wpG).position.set(-0.235, SBY + 0.008, 0);
  for (let i = 0; i < NS; i++) { const p = own(K, "wrestpins", new THREE.Mesh(cyl(0.0022, 0.018, 6), K.mat("wrestpins", "steel")), wpG); p.position.set(-0.25 + (i % 2) * 0.025, SBY + 0.02, strZ(i)); }

  // ── 1. manuals: two stacked keyboards (lower & upper) ──
  const mnG = K.group("manuals"); rootG.add(mnG);
  const NK = 17;
  const keyZ = (i) => -0.16 + i * (0.32 / (NK - 1));
  const lowerKeys = [], upperKeys = [];
  const mkManual = (x0, y, arr, len, id) => {
    own(K, "manuals", new THREE.Mesh(box(len + 0.02, 0.01, 0.35), caseIn), mnG).position.set(x0 + len / 2, y - 0.006, 0);
    for (let i = 0; i < NK; i++) {
      const piv = new THREE.Group(); piv.position.set(x0 + len, y, keyZ(i)); mnG.add(piv);
      own(K, "manuals", new THREE.Mesh(box(len, 0.008, 0.017), ivory), piv).position.set(-len / 2, 0.004, 0);
      arr.push(piv);
    }
    [0, 1, 3, 4, 5, 7, 8, 10, 11, 12, 14, 15].forEach((i) => { if (i + 1 < NK) own(K, "manuals", new THREE.Mesh(box(len * 0.6, 0.009, 0.01), ebony), mnG).position.set(x0 + len - len * 0.3, y + 0.012, (keyZ(i) + keyZ(i + 1)) / 2); });
    void id;
  };
  mkManual(-0.44, 0.012, lowerKeys, 0.13, "lower");
  mkManual(-0.40, 0.04, upperKeys, 0.1, "upper");
  const fingerL = glow(mnG, new THREE.SphereGeometry(0.01, 12, 12), 0xef4444, 0);

  // ── 2. jacks: wooden jacks standing on the backs of the keys, in a register ──
  const jkG = K.group("jacks"); rootG.add(jkG);
  // jack rail / register guides
  own(K, "jacks", new THREE.Mesh(box(0.012, 0.006, 0.35), caseIn), jkG).position.set(-0.15, STR_Y + 0.02, 0);
  own(K, "jacks", new THREE.Mesh(box(0.012, 0.006, 0.35), caseIn), jkG).position.set(-0.15, STR_Y - 0.012, 0);
  const jacks = [];
  for (let i = 0; i < NK; i++) {
    const z = keyZ(i) + 0.0045;
    const jg = new THREE.Group(); jg.position.set(-0.15, 0.02, z); jkG.add(jg);
    own(K, "jacks", new THREE.Mesh(box(0.007, 0.075, 0.01), jackWood), jg).position.set(0, 0.0375, 0);
    jacks.push(jg);
  }

  // ── 3. tongues: pivoting tongues with plectra + dampers at jack tops ──
  const tgG = K.group("tongues"); rootG.add(tgG);
  const tongues = [], dampers = [];
  jacks.forEach((jg, i) => {
    const tp = new THREE.Group(); tp.position.set(0, 0.068, 0.0); jg.add(tp);
    own(K, "tongues", new THREE.Mesh(box(0.006, 0.016, 0.006), jackWood), tp).position.set(0, 0.0, 0);
    // plectrum pointing sideways toward the string (+z)
    const pl = own(K, "tongues", new THREE.Mesh(box(0.0025, 0.002, 0.011), quill), tp); pl.position.set(0, 0.004, 0.007);
    const dm = own(K, "tongues", new THREE.Mesh(box(0.006, 0.004, 0.012), K.mat("tongues", "red")), tp); dm.position.set(0, 0.013, 0.004);
    tongues.push(tp); dampers.push(dm);
  });
  const pluckGlow = glow(tgG, new THREE.SphereGeometry(0.008, 10, 10), 0xfbbf24, 0);

  // ── 4. coupler: dogleg/ shove coupler linking upper and lower manuals ──
  const cpG = K.group("coupler"); rootG.add(cpG);
  const couplerSlide = new THREE.Group(); cpG.add(couplerSlide);
  // upper manual jacks (second row) behind lower jacks
  const upperJacks = [];
  for (let i = 0; i < NK; i++) {
    const z = keyZ(i) - 0.0045;
    const jg = new THREE.Group(); jg.position.set(-0.135, 0.02, z); couplerSlide.add(jg);
    own(K, "coupler", new THREE.Mesh(box(0.006, 0.075, 0.008), new THREE.MeshPhysicalMaterial({ color: 0x9c7240, roughness: 0.55 })), jg).position.set(0, 0.0375, 0);
    upperJacks.push(jg);
  }
  own(K, "coupler", new THREE.Mesh(box(0.008, 0.005, 0.35), K.mat("coupler", "brass")), couplerSlide).position.set(-0.135, STR_Y + 0.02, 0);
  // coupler lever at the left cheek
  const cpLever = new THREE.Group(); cpLever.position.set(-0.2, 0.06, -0.185); cpG.add(cpLever);
  own(K, "coupler", new THREE.Mesh(box(0.006, 0.03, 0.006), K.mat("coupler", "brass")), cpLever).position.set(0, 0.015, 0);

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
    [[-0.02, 0.0, 0.0], 0.62, [0.15, 0.8, 0.58]],
    [[-0.2, 0.04, 0.0], 0.42, [0.2, 0.6, 0.77]],
    [[-0.15, 0.06, 0.0], 0.24, [0.45, 0.5, 0.74]],
    [[-0.15, 0.06, 0.0], 0.24, [-0.45, 0.45, 0.77]],
    [[-0.05, 0.04, 0.0], 0.5, [0.25, 0.85, 0.46]],
    [[-0.18, 0.03, 0.0], 0.44, [0.1, 0.55, 0.83]],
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
      upperKeys.forEach((kp, i) => { kp.rotation.z = i === ACTIVE && ph === 5 ? -0.06 * (1 - S.couple) * 0 : 0; });
      fingerL.position.set(-0.4, 0.035 + (1 - lk) * 0.02, keyZ(ACTIVE)); fingerL.material.opacity = ph === 0 || ph === 1 || ph === 5 ? 0.75 : 0;
      jacks.forEach((jg, i) => { jg.position.y = 0.02 + (i === ACTIVE ? S.jack * 0.014 : 0); });
      upperJacks.forEach((jg, i) => { jg.position.y = 0.02 + (i === ACTIVE && ph === 5 ? S.couple * 0.014 : 0); });
      tongues.forEach((tp, i) => {
        if (i !== ACTIVE) { tp.rotation.x = 0; return; }
        // on release the tongue pivots so the plectrum slips past the string
        tp.rotation.x = ph === 3 ? -0.6 * S.tongue * Math.sin(Math.min(1, S.u * 1.3) * Math.PI) : 0;
      });
      couplerSlide.position.x = ph === 5 ? 0.0 : 0.0;
      cpLever.rotation.z = ph === 5 ? -0.5 * S.couple : 0;
      const aj = jacks[ACTIVE];
      pluckGlow.position.set(-0.15, aj.position.y + 0.072, keyZ(ACTIVE) + 0.012); pluckGlow.material.opacity = ph === 2 ? 0.5 + 0.4 * Math.sin(t * 14) : 0;
      ribbons[0].mesh.material.opacity = S.sound * 0.85;
      ribbons[0].update((u) => Math.sin(u * Math.PI) * Math.sin(t * 36) * 0.005 * S.sound);
      sbGlow.material.opacity = S.sound * (0.14 + 0.08 * Math.abs(Math.sin(t * 12)));
      fadeLb22(lb, ph);
      hud.draw(p);
    },
  };
}
