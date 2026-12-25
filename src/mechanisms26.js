import * as THREE from "three";
import { Kit, cyl, box, rbox, tube, lathe, helix, gear, extrude, sm, TAU } from "./mechanisms.js";
import {
  CNCSPINDLE_T, CNCSPINDLE_STEPS, cncSpindleState, CNCLATHE_T, CNCLATHE_STEPS, cncLatheState, GRINDER_T, GRINDER_STEPS, grinderState,
  makeCncSpindleHud, makeCncLatheHud, makeGrinderHud,
} from "./medviz.js";

function mkLabel26(parent, text, color, x, y, z, w = 0.22) {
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
const fadeLb26 = (arr, ph) => arr.forEach((l, i) => {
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
function rod(parent, K, id, a, b, r, mat, seg = 10, r2 = r) {
  const A = V3(a), B = V3(b), d = new THREE.Vector3().subVectors(B, A);
  const m = own(K, id, new THREE.Mesh(cyl(r, d.length(), seg, r2), mat), parent);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  m.position.copy(A).add(B).multiplyScalar(0.5);
  return m;
}
// open half-shell cylinder (cutaway) with axis along Y
function shell(r, h, seg = 48) {
  return new THREE.CylinderGeometry(r, r, h, seg, 1, true, Math.PI * 0.15, Math.PI * 1.25);
}
const lerp = (a, b, t) => a + (b - a) * t;
const c01 = (x) => Math.max(0, Math.min(1, x));

// ═══════════════════════════════════════════════════════════════════════════════
// #101 CNC 加工機主軸與 ATC 自動換刀庫 CNC Machining Spindle & ATC Tool Changer
// ═══════════════════════════════════════════════════════════════════════════════
export function buildCncSpindleAtc() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(-0.02, -0.06, 0); rootG.scale.setScalar(1.0); K.root.add(rootG);

  const steel = new THREE.MeshPhysicalMaterial({ color: 0xc9ced6, metalness: 1, roughness: 0.28 });
  const chrome = new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, metalness: 1, roughness: 0.14 });
  const cast = new THREE.MeshPhysicalMaterial({ color: 0x8b95a5, metalness: 0.6, roughness: 0.5 });
  const headCut = new THREE.MeshPhysicalMaterial({ color: 0x9aa6b8, metalness: 0.5, roughness: 0.45, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide });
  const carbide = new THREE.MeshPhysicalMaterial({ color: 0xd4a72c, metalness: 0.9, roughness: 0.3 });
  const magMat = new THREE.MeshPhysicalMaterial({ color: 0x3b4a63, metalness: 0.5, roughness: 0.5 });

  // ── 8. frame: machine base, column, table and workpiece ──
  const frG = K.group("frame"); rootG.add(frG);
  const base = own(K, "frame", new THREE.Mesh(rbox(0.78, 0.035, 0.42, 0.008), cast), frG); base.position.set(0.02, -0.33, 0);
  const column = own(K, "frame", new THREE.Mesh(rbox(0.14, 0.66, 0.2, 0.01), new THREE.MeshPhysicalMaterial({ color: 0xdfe3e8, roughness: 0.55 })), frG); column.position.set(-0.3, 0.0, -0.06);
  const headArm = own(K, "frame", new THREE.Mesh(rbox(0.2, 0.08, 0.14, 0.01), cast), frG); headArm.position.set(-0.17, 0.26, -0.02);
  const table = own(K, "frame", new THREE.Mesh(rbox(0.42, 0.03, 0.24, 0.006), steel), frG); table.position.set(0.0, -0.27, 0.02);
  for (let i = 0; i < 5; i++) { const s = own(K, "frame", new THREE.Mesh(box(0.4, 0.004, 0.006), K.mat("frame", "dark")), frG); s.position.set(0.0, -0.253, -0.07 + i * 0.045); }
  const work = own(K, "frame", new THREE.Mesh(rbox(0.16, 0.06, 0.12, 0.004), new THREE.MeshPhysicalMaterial({ color: 0xb9c2cf, metalness: 0.8, roughness: 0.4 })), frG); work.position.set(-0.02, -0.222, 0.02);
  const vise = own(K, "frame", new THREE.Mesh(box(0.2, 0.03, 0.15), K.mat("frame", "dark")), frG); vise.position.set(-0.02, -0.265, 0.02);
  const chips = [];
  for (let i = 0; i < 10; i++) { const c = glow(frG, new THREE.SphereGeometry(0.004, 6, 4), 0xfbbf24, 0); chips.push(c); }

  // ── 1. spindleHead: head housing (cutaway) with bearings and motor ──
  const hdG = K.group("spindleHead"); rootG.add(hdG);
  const housing = own(K, "spindleHead", new THREE.Mesh(shell(0.075, 0.42), headCut), hdG); housing.position.set(0, 0.08, 0);
  const topCap = own(K, "spindleHead", new THREE.Mesh(cyl(0.078, 0.03, 40), cast), hdG); topCap.position.y = 0.305;
  const motor = own(K, "spindleHead", new THREE.Mesh(cyl(0.06, 0.08, 32), new THREE.MeshPhysicalMaterial({ color: 0x2563eb, metalness: 0.4, roughness: 0.45 })), hdG); motor.position.y = 0.36;
  const noseRing = own(K, "spindleHead", new THREE.Mesh(cyl(0.08, 0.025, 40, 0.06), cast), hdG); noseRing.position.y = -0.14;
  [0.2, -0.1].forEach((y) => {
    const br = own(K, "spindleHead", new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.009, 8, 32), K.mat("spindleHead", "dark")), hdG); br.rotation.x = Math.PI / 2; br.position.y = y;
  });

  // ── 2. spindle: hollow spindle shaft with taper bore and drive dogs ──
  const spG = K.group("spindle"); rootG.add(spG);
  const spindle = new THREE.Group(); spG.add(spindle);
  const shaft = own(K, "spindle", new THREE.Mesh(cyl(0.04, 0.36, 32, 0.04, true), new THREE.MeshPhysicalMaterial({ color: 0xd9dde3, metalness: 1, roughness: 0.22, transparent: true, opacity: 0.55, side: THREE.DoubleSide })), spindle); shaft.position.y = 0.06;
  const nose = own(K, "spindle", new THREE.Mesh(lathe([[0.018, -0.165], [0.05, -0.165], [0.05, -0.12], [0.04, -0.12]], 32), steel), spindle);
  const taper = own(K, "spindle", new THREE.Mesh(cyl(0.026, 0.05, 24, 0.018, true), K.mat("spindle", "dark")), spindle); taper.position.y = -0.14;
  [-1, 1].forEach((s) => { const dog = own(K, "spindle", new THREE.Mesh(box(0.012, 0.012, 0.014), steel), spindle); dog.position.set(s * 0.04, -0.172, 0); });
  const spinMark = own(K, "spindle", new THREE.Mesh(box(0.006, 0.1, 0.004), K.mat("spindle", "red")), spindle); spinMark.position.set(0.041, 0.08, 0);

  // ── 3. drawbar: drawbar rod + unclamp piston at the top ──
  const dbG = K.group("drawbar"); rootG.add(dbG);
  const drawbar = new THREE.Group(); dbG.add(drawbar);
  const dbRod = own(K, "drawbar", new THREE.Mesh(cyl(0.007, 0.36, 12), chrome), drawbar); dbRod.position.y = 0.07;
  const piston = own(K, "drawbar", new THREE.Mesh(cyl(0.034, 0.018, 24), K.mat("drawbar", "orange")), drawbar); piston.position.y = 0.27;
  const pistonCyl = own(K, "drawbar", new THREE.Mesh(cyl(0.04, 0.05, 24, 0.04, true), new THREE.MeshPhysicalMaterial({ color: 0x64748b, transparent: true, opacity: 0.4, side: THREE.DoubleSide })), dbG); pistonCyl.position.y = 0.27;
  const oilGlow = glow(dbG, new THREE.CylinderGeometry(0.036, 0.036, 0.02, 20), 0xf59e0b, 0); oilGlow.position.y = 0.285;

  // ── 4. belleville: stack of disc springs around the drawbar ──
  const bvG = K.group("belleville"); rootG.add(bvG);
  const discs = [];
  for (let i = 0; i < 12; i++) {
    const up = i % 2 === 0;
    const d = own(K, "belleville", new THREE.Mesh(cyl(up ? 0.03 : 0.014, 0.012, 24, up ? 0.014 : 0.03, true), new THREE.MeshPhysicalMaterial({ color: 0x4b5563, metalness: 1, roughness: 0.35, side: THREE.DoubleSide })), bvG);
    d.position.y = 0.1 + i * 0.011; discs.push(d);
  }
  const bvGlow = glow(bvG, new THREE.CylinderGeometry(0.034, 0.034, 0.14, 20, 1, true), 0x22c55e, 0); bvGlow.position.y = 0.16;

  // ── 5. toolHolder: tool holder with pull stud, collet and end mill ──
  const thG = K.group("toolHolder"); rootG.add(thG);
  const holder = new THREE.Group(); thG.add(holder);
  const flange = own(K, "toolHolder", new THREE.Mesh(cyl(0.034, 0.016, 28), steel), holder); flange.position.y = -0.185;
  const fg = own(K, "toolHolder", new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.003, 6, 28), K.mat("toolHolder", "dark")), holder); fg.rotation.x = Math.PI / 2; fg.position.y = -0.185;
  const taperH = own(K, "toolHolder", new THREE.Mesh(cyl(0.017, 0.046, 24, 0.025), chrome), holder); taperH.position.y = -0.154;
  const stud = own(K, "toolHolder", new THREE.Mesh(lathe([[0, -0.131], [0.006, -0.131], [0.006, -0.12], [0.0035, -0.116], [0.0035, -0.108], [0, -0.108]], 16), K.mat("toolHolder", "brass")), holder);
  const mill = own(K, "toolHolder", new THREE.Mesh(cyl(0.009, 0.05, 16), carbide), holder); mill.position.y = -0.218;
  for (let i = 0; i < 4; i++) { const fl = own(K, "toolHolder", new THREE.Mesh(box(0.002, 0.046, 0.003), K.mat("toolHolder", "dark")), holder); const a = (i / 4) * TAU; fl.position.set(Math.cos(a) * 0.009, -0.218, Math.sin(a) * 0.009); }
  // collet fingers at the drawbar end
  const fingers = [];
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU; const f = own(K, "toolHolder", new THREE.Mesh(box(0.004, 0.022, 0.008), steel), thG); f.position.set(Math.cos(a) * 0.011, -0.118, Math.sin(a) * 0.011); f.rotation.y = -a; fingers.push({ f, a }); }
  const gripGlow = glow(thG, new THREE.TorusGeometry(0.014, 0.003, 6, 20), 0x22c55e, 0); gripGlow.rotation.x = Math.PI / 2; gripGlow.position.y = -0.12;

  // ── 6. atcArm: double-ended swing arm with grippers ──
  const armG = K.group("atcArm"); rootG.add(armG);
  const armPiv = new THREE.Group(); armPiv.position.set(0.19, -0.2, 0.0); armG.add(armPiv);
  const armShaft = own(K, "atcArm", new THREE.Mesh(cyl(0.012, 0.1, 16), K.mat("atcArm", "dark")), armG); armShaft.position.set(0.19, -0.15, 0);
  const armBody = own(K, "atcArm", new THREE.Mesh(rbox(0.4, 0.014, 0.03, 0.006), new THREE.MeshPhysicalMaterial({ color: 0xf97316, metalness: 0.4, roughness: 0.4 })), armPiv);
  [-1, 1].forEach((s) => {
    const grip = own(K, "atcArm", new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.006, 8, 24, Math.PI * 1.4), steel), armPiv); grip.rotation.x = Math.PI / 2; grip.position.set(s * 0.19, 0, 0); grip.rotation.z = s > 0 ? -Math.PI * 0.7 : Math.PI * 0.3;
  });
  const armGlow = glow(armPiv, new THREE.TorusGeometry(0.05, 0.004, 6, 24), 0xf97316, 0); armGlow.rotation.x = Math.PI / 2;

  // ── 7. magazine: disc-type tool magazine with pockets ──
  const mgG = K.group("magazine"); rootG.add(mgG);
  const mag = new THREE.Group(); mag.position.set(0.36, 0.02, -0.02); mgG.add(mag);
  const disc = own(K, "magazine", new THREE.Mesh(cyl(0.15, 0.014, 48), magMat), mag);
  const magHub = own(K, "magazine", new THREE.Mesh(cyl(0.025, 0.04, 20), steel), mag);
  const magArm = own(K, "magazine", new THREE.Mesh(rbox(0.12, 0.03, 0.04, 0.006), cast), mgG); magArm.position.set(0.3, 0.2, -0.08);
  rod(mgG, K, "magazine", [0.36, 0.2, -0.08], [0.36, 0.04, -0.02], 0.012, steel, 12);
  const NP = 10, pockets = [];
  for (let i = 0; i < NP; i++) {
    const a = (i / NP) * TAU;
    const pk = new THREE.Group(); pk.position.set(Math.cos(a) * 0.135, 0, Math.sin(a) * 0.135); mag.add(pk);
    const pot = own(K, "magazine", new THREE.Mesh(cyl(0.02, 0.03, 16, 0.02, true), K.mat("magazine", "dark")), pk); pot.position.y = -0.02;
    if (i !== 0 && i !== 5) {
      const t1 = own(K, "magazine", new THREE.Mesh(cyl(0.026, 0.012, 16), steel), pk); t1.position.y = -0.012;
      const t2 = own(K, "magazine", new THREE.Mesh(cyl(0.008, 0.04, 10), i % 2 ? carbide : chrome), pk); t2.position.y = -0.04;
    }
    pockets.push(pk);
  }

  const lb = [
    mkLabel26(K.root, "SPINDLE SPINS · CUTTING", "#38bdf8", -0.2, 0.2, 0.08, 0.21),
    mkLabel26(K.root, "PISTON PUSHES DRAWBAR DOWN", "#f59e0b", -0.22, 0.22, 0.06, 0.23),
    mkLabel26(K.root, "BELLEVILLE SPRINGS COMPRESS", "#22c55e", -0.2, 0.12, 0.08, 0.23),
    mkLabel26(K.root, "SWING ARM SWAPS THE TOOLS", "#f97316", 0.18, -0.08, 0.1, 0.23),
    mkLabel26(K.root, "SPRINGS PULL · COLLET GRIPS", "#22c55e", -0.2, -0.02, 0.08, 0.23),
    mkLabel26(K.root, "MAGAZINE INDEXES NEXT TOOL", "#a855f7", 0.3, 0.2, 0.06, 0.23),
  ];

  const hud = makeCncSpindleHud();
  const CAMS = [
    [[0.02, -0.02, 0.0], 0.5, [0.35, 0.3, 0.86]],
    [[0.0, 0.08, 0.0], 0.46, [0.3, 0.25, 0.92]],
    [[0.0, 0.06, 0.0], 0.44, [-0.35, 0.2, 0.9]],
    [[0.08, -0.08, 0.0], 0.5, [0.3, 0.35, 0.88]],
    [[0.0, -0.02, 0.0], 0.46, [-0.3, 0.2, 0.93]],
    [[0.06, 0.0, 0.0], 0.52, [0.4, 0.35, 0.84]],
  ];

  return {
    K, closeup: "belleville", closeDir: [0.6, 0.2, 2.2], steps: CNCSPINDLE_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      spindleHead: [0, 0.02, -0.05], spindle: [-0.06, 0, 0], drawbar: [0, 0.07, 0], belleville: [0.05, 0.03, 0.03],
      toolHolder: [0, -0.07, 0], atcArm: [0.02, -0.05, 0.05], magazine: [0.07, 0.02, 0], frame: [0, -0.04, -0.02],
    },
    animate(t) {
      const p = t % CNCSPINDLE_T, S = cncSpindleState(p), ph = S.ph;
      spindle.rotation.y = S.spin;
      spinMark.rotation.y = 0;
      // tool holder: in spindle, or carried by the arm
      const carried = S.carry;
      holder.position.y = -S.holderDrop;
      holder.rotation.y = S.spin * (1 - carried);
      fingers.forEach(({ f, a }) => { const o = S.unclamp * 0.004; f.position.set(Math.cos(a) * (0.011 + o), -0.118 - S.drawbar * 0.004, Math.sin(a) * (0.011 + o)); });
      drawbar.position.y = -S.drawbar * 0.012;
      discs.forEach((d, i) => { d.position.y = 0.1 + i * 0.011 * (1 - S.drawbar * 0.18); d.scale.y = 1 - S.drawbar * 0.18; });
      piston.position.y = 0.27 - S.drawbar * 0.012;
      oilGlow.material.opacity = S.drawbar * 0.6;
      bvGlow.material.opacity = (ph === 2 || ph === 4 ? 0.5 : 0.08) * (0.5 + 0.5 * S.drawbar) + (ph === 4 ? 0.2 : 0);
      gripGlow.material.opacity = S.unclamp < 0.5 && ph !== 3 ? 0.6 : 0.0;
      armPiv.rotation.y = S.armRot;
      armPiv.position.y = -0.2 - S.armDown * 0.05;
      armShaft.scale.y = 1 + S.armDown * 0.5; armShaft.position.y = -0.15 - S.armDown * 0.025;
      armGlow.material.opacity = ph === 3 ? 0.7 : 0;
      mag.rotation.y = S.magRot;
      chips.forEach((c, i) => {
        const k = (t * 0.9 + i / 10) % 1;
        c.position.set(-0.02 + Math.cos(i * 2.1) * (0.012 + k * 0.06), -0.19 + Math.sin(k * Math.PI) * 0.03 - k * 0.02, 0.02 + Math.sin(i * 2.1) * (0.012 + k * 0.06));
        c.material.opacity = S.cutting * (1 - k) * 0.9;
      });
      setEm(carbide, [0.3, 0.2, 0.02], S.cutting * 0.4);
      fadeLb26(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #102 CNC 車床三爪連動卡盤與伺服刀塔 CNC Lathe 3-Jaw Scroll Chuck & Servo Turret
// ═══════════════════════════════════════════════════════════════════════════════
export function buildCncLatheChuck() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0.0, -0.04, 0); rootG.scale.setScalar(1.0); K.root.add(rootG);

  const steel = new THREE.MeshPhysicalMaterial({ color: 0xc9ced6, metalness: 1, roughness: 0.26 });
  const chrome = new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, metalness: 1, roughness: 0.14 });
  const cast = new THREE.MeshPhysicalMaterial({ color: 0x6b7a8f, metalness: 0.6, roughness: 0.5 });
  const chuckMat = new THREE.MeshPhysicalMaterial({ color: 0xb8bec8, metalness: 1, roughness: 0.3 });
  const cutMat = new THREE.MeshPhysicalMaterial({ color: 0xc3cad4, metalness: 0.9, roughness: 0.32, transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide });
  const workMat = new THREE.MeshPhysicalMaterial({ color: 0xd6a94e, metalness: 1, roughness: 0.3 });

  // ── 8. bed: slanted bed, guideways, carriage and tailstock ──
  const bdG = K.group("bed"); rootG.add(bdG);
  const bed = own(K, "bed", new THREE.Mesh(rbox(0.86, 0.05, 0.34, 0.01), cast), bdG); bed.position.set(0.02, -0.26, 0);
  [-0.08, 0.06].forEach((z) => { const gw = own(K, "bed", new THREE.Mesh(box(0.8, 0.014, 0.03), steel), bdG); gw.position.set(0.02, -0.228, z); });
  const carriage = own(K, "bed", new THREE.Mesh(rbox(0.2, 0.04, 0.22, 0.006), new THREE.MeshPhysicalMaterial({ color: 0x475569, metalness: 0.6, roughness: 0.5 })), bdG); carriage.position.set(0.22, -0.2, 0.0);
  const tail = own(K, "bed", new THREE.Mesh(rbox(0.08, 0.1, 0.1, 0.008), cast), bdG); tail.position.set(0.4, -0.17, -0.02);
  const tailQ = own(K, "bed", new THREE.Mesh(cyl(0.012, 0.06, 12, 0.004), steel), bdG); tailQ.rotation.z = Math.PI / 2; tailQ.position.set(0.34, -0.14, -0.02);

  // ── 1. headstock: headstock housing and spindle motor ──
  const hsG = K.group("headstock"); rootG.add(hsG);
  const hs = own(K, "headstock", new THREE.Mesh(rbox(0.18, 0.26, 0.24, 0.012), new THREE.MeshPhysicalMaterial({ color: 0xdfe3e8, roughness: 0.55 })), hsG); hs.position.set(-0.36, -0.08, -0.02);
  const motor = own(K, "headstock", new THREE.Mesh(cyl(0.05, 0.08, 24), new THREE.MeshPhysicalMaterial({ color: 0x2563eb, metalness: 0.4, roughness: 0.45 })), hsG); motor.rotation.z = Math.PI / 2; motor.position.set(-0.36, 0.085, -0.02);
  const belt = own(K, "headstock", new THREE.Mesh(box(0.012, 0.2, 0.03), K.mat("headstock", "black")), hsG); belt.position.set(-0.36, 0.0, -0.125);
  const AX = -0.1; // spindle axis height
  const spNose = own(K, "headstock", new THREE.Mesh(cyl(0.05, 0.06, 24), steel), hsG); spNose.rotation.z = Math.PI / 2; spNose.position.set(-0.25, AX, 0);

  // ── 2. chuckBody: chuck body (cutaway) ──
  const cbG = K.group("chuckBody"); rootG.add(cbG);
  const chuck = new THREE.Group(); chuck.position.set(-0.19, AX, 0); cbG.add(chuck);
  const body = own(K, "chuckBody", new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 48, 1, true, Math.PI * 0.1, Math.PI * 1.3), cutMat), chuck); body.rotation.z = Math.PI / 2;
  const back = own(K, "chuckBody", new THREE.Mesh(cyl(0.13, 0.012, 48), chuckMat), chuck); back.rotation.z = Math.PI / 2; back.position.x = -0.04;
  const rim = own(K, "chuckBody", new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.006, 8, 48), chuckMat), chuck); rim.rotation.y = Math.PI / 2; rim.position.x = 0.04;
  const face = own(K, "chuckBody", new THREE.Mesh(new THREE.RingGeometry(0.03, 0.128, 48, 1, Math.PI * 0.1, Math.PI * 1.3), chuckMat), chuck); face.rotation.y = Math.PI / 2; face.position.x = 0.041;
  // pinion sockets
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5; const pin = own(K, "chuckBody", new THREE.Mesh(cyl(0.012, 0.014, 6), K.mat("chuckBody", "dark")), chuck); pin.rotation.z = Math.PI / 2; pin.position.set(0.0, Math.cos(a) * 0.115, Math.sin(a) * 0.115); }

  // ── 3. scrollPlate: scroll plate with spiral groove and pinion ──
  const scG = K.group("scrollPlate"); rootG.add(scG);
  const scroll = new THREE.Group(); scroll.position.set(-0.2, AX, 0); scG.add(scroll);
  const plate = own(K, "scrollPlate", new THREE.Mesh(cyl(0.1, 0.012, 40), K.mat("scrollPlate", "dark")), scroll); plate.rotation.z = Math.PI / 2;
  const spiralPts = [];
  for (let i = 0; i <= 120; i++) { const f = i / 120, a = f * TAU * 3.2, r = 0.025 + f * 0.07; spiralPts.push([0.007, Math.cos(a) * r, Math.sin(a) * r]); }
  const spiral = own(K, "scrollPlate", new THREE.Mesh(tube(spiralPts, 0.0025, 160), K.mat("scrollPlate", "brass")), scroll);
  const bevel = own(K, "scrollPlate", new THREE.Mesh(gear(24, 0.0042, 0.01, { hole: 0.02 }), steel), scroll); bevel.rotation.z = Math.PI / 2; bevel.position.x = -0.012;
  const scrollGlow = glow(scroll, new THREE.TorusGeometry(0.1, 0.004, 6, 40), 0xf59e0b, 0); scrollGlow.rotation.y = Math.PI / 2;

  // ── 4. jaws: three synchronized hard jaws ──
  const jwG = K.group("jaws"); rootG.add(jwG);
  const jawsG = new THREE.Group(); jawsG.position.set(-0.19, AX, 0); jwG.add(jawsG);
  const jaws = [];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + Math.PI / 2;
    const j = new THREE.Group(); j.rotation.x = a; jawsG.add(j);
    const jm = own(K, "jaws", new THREE.Mesh(box(0.03, 0.05, 0.026), steel), j); jm.position.set(0.055, 0.07, 0);
    const step1 = own(K, "jaws", new THREE.Mesh(box(0.03, 0.014, 0.028), chrome), j); step1.position.set(0.056, 0.05, 0);
    jaws.push(j);
  }

  // ── 5. workpiece: brass bar being turned ──
  const wpG = K.group("workpiece"); rootG.add(wpG);
  const wp = new THREE.Group(); wp.position.set(-0.14, AX, 0); wpG.add(wp);
  const bar = own(K, "workpiece", new THREE.Mesh(cyl(0.03, 0.26, 32), workMat), wp); bar.rotation.z = Math.PI / 2; bar.position.x = 0.13;
  const turned = own(K, "workpiece", new THREE.Mesh(cyl(0.022, 0.1, 32), new THREE.MeshPhysicalMaterial({ color: 0xf0c766, metalness: 1, roughness: 0.18 })), wp); turned.rotation.z = Math.PI / 2; turned.position.x = 0.21;
  const chips = [];
  for (let i = 0; i < 8; i++) chips.push(glow(wpG, new THREE.TorusGeometry(0.006, 0.0015, 4, 10), 0xfbbf24, 0));

  // ── 6. turret: servo turret disc with indexing coupling ──
  const trG = K.group("turret"); rootG.add(trG);
  const turretSlide = new THREE.Group(); turretSlide.position.set(0.24, AX, 0.02); trG.add(turretSlide);
  const turret = new THREE.Group(); turretSlide.add(turret);
  const tBody = own(K, "turret", new THREE.Mesh(cyl(0.1, 0.06, 12), new THREE.MeshPhysicalMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.4 })), turret); tBody.rotation.x = Math.PI / 2;
  const tFace = own(K, "turret", new THREE.Mesh(cyl(0.04, 0.066, 24), steel), turret); tFace.rotation.x = Math.PI / 2;
  const servo = own(K, "turret", new THREE.Mesh(cyl(0.035, 0.09, 20), new THREE.MeshPhysicalMaterial({ color: 0x2563eb, metalness: 0.4, roughness: 0.45 })), trG); servo.rotation.x = Math.PI / 2; servo.position.set(0.24, AX, -0.1);
  const coupling = own(K, "turret", new THREE.Mesh(gear(24, 0.0035, 0.008, { hole: 0.02 }), K.mat("turret", "brass")), turretSlide); coupling.rotation.x = Math.PI / 2; coupling.position.z = -0.036;
  const lockGlow = glow(turretSlide, new THREE.TorusGeometry(0.1, 0.004, 6, 40), 0x22c55e, 0);

  // ── 7. tools: turning, grooving and boring tools on the turret stations ──
  const tlG = K.group("tools"); rootG.add(tlG);
  const toolsG = new THREE.Group(); turretSlide.add(toolsG);
  const toolCols = [0xd4a72c, 0xe2e8f0, 0x94a3b8, 0xd4a72c, 0xe2e8f0, 0x94a3b8];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    const holder = own(K, "tools", new THREE.Mesh(box(0.026, 0.05, 0.026), K.mat("tools", "dark")), toolsG);
    holder.position.set(Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0.0); holder.rotation.z = a - Math.PI / 2;
    const tip = own(K, "tools", new THREE.Mesh(box(0.012, 0.03, 0.012), new THREE.MeshPhysicalMaterial({ color: toolCols[i], metalness: 0.9, roughness: 0.3 })), toolsG);
    tip.position.set(Math.cos(a) * 0.135, Math.sin(a) * 0.135, 0.0); tip.rotation.z = a - Math.PI / 2;
  }

  const lb = [
    mkLabel26(K.root, "SPINDLE & CHUCK ROTATE", "#38bdf8", -0.22, 0.16, 0.08, 0.21),
    mkLabel26(K.root, "SCROLL TURNS · JAWS CLOSE", "#f59e0b", -0.2, 0.18, 0.08, 0.22),
    mkLabel26(K.root, "TURRET TOOL CUTS THE BAR", "#fbbf24", 0.12, 0.16, 0.08, 0.22),
    mkLabel26(K.root, "TURRET UNLOCKS & INDEXES", "#a855f7", 0.26, 0.18, 0.08, 0.22),
    mkLabel26(K.root, "NEXT TOOL · CURVIC LOCKS", "#22c55e", 0.26, 0.17, 0.08, 0.22),
    mkLabel26(K.root, "JAWS OPEN · PART RELEASED", "#fb7185", -0.16, 0.18, 0.08, 0.22),
  ];

  const hud = makeCncLatheHud();
  const CAMS = [
    [[0.0, -0.08, 0.0], 0.52, [0.3, 0.35, 0.88]],
    [[-0.16, -0.08, 0.0], 0.42, [0.55, 0.3, 0.78]],
    [[0.04, -0.08, 0.0], 0.46, [0.25, 0.4, 0.88]],
    [[0.18, -0.08, 0.0], 0.44, [0.2, 0.3, 0.93]],
    [[0.18, -0.08, 0.0], 0.44, [-0.2, 0.35, 0.9]],
    [[0.0, -0.08, 0.0], 0.52, [-0.3, 0.35, 0.88]],
  ];

  return {
    K, closeup: "scrollPlate", closeDir: [1.6, 0.3, 1.4], steps: CNCLATHE_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      headstock: [-0.06, 0, -0.02], chuckBody: [-0.02, 0, 0.04], scrollPlate: [-0.05, 0, 0], jaws: [0.04, 0, 0.03],
      workpiece: [0.06, 0.02, 0], turret: [0.04, 0, -0.04], tools: [0.03, 0.03, 0.05], bed: [0, -0.05, 0],
    },
    animate(t) {
      const p = t % CNCLATHE_T, S = cncLatheState(p), ph = S.ph;
      chuck.rotation.x = S.spin; jawsG.rotation.x = S.spin; wp.rotation.x = S.spin;
      scroll.rotation.x = S.spin + S.scroll * 0.6;
      scrollGlow.material.opacity = ph === 1 || ph === 5 ? 0.8 : 0.0;
      jaws.forEach((j) => { j.children.forEach((c) => {}); });
      jaws.forEach((j, i) => { const r = 0.03 + (1 - S.grip) * 0.035; j.children.forEach((c, k) => { c.position.y = (k === 0 ? 0.045 : 0.026) + r; }); });
      turned.scale.x = 1; turned.scale.z = 1;
      const cut = S.cut;
      turned.scale.y = 1; turned.visible = cut > 0.02 || ph >= 3;
      turned.scale.x = lerp(1.36, 1, Math.max(cut, ph >= 3 ? 1 : 0)); turned.scale.z = turned.scale.x;
      chips.forEach((c, i) => { const k = (t * 1.1 + i / 8) % 1; c.position.set(0.02 + cut * 0.1 + k * 0.03, AX - 0.03 - k * 0.08, 0.03 + k * 0.02); c.rotation.x = t * 3 + i; c.material.opacity = S.cutting * (1 - k) * 0.9; });
      turretSlide.position.x = 0.24 + S.turretBack * 0.06;
      turret.rotation.z = S.turretRot; toolsG.rotation.z = S.turretRot;
      turretSlide.position.z = 0.02 + S.turretBack * 0.02;
      lockGlow.material.opacity = S.locked ? 0.6 : 0.0;
      coupling.position.z = -0.036 - S.turretBack * 0.012;
      fadeLb26(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #103 精密磨床 Precision Surface Grinder (hydraulic reciprocating table, hydrostatic bearings & diamond dresser)
// ═══════════════════════════════════════════════════════════════════════════════
export function buildSurfaceGrinder() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0.0, -0.02, 0); rootG.scale.setScalar(1.0); K.root.add(rootG);

  const steel = new THREE.MeshPhysicalMaterial({ color: 0xc9ced6, metalness: 1, roughness: 0.26 });
  const cast = new THREE.MeshPhysicalMaterial({ color: 0x5f8f7a, metalness: 0.3, roughness: 0.55 });
  const wheelMat = new THREE.MeshPhysicalMaterial({ color: 0xd8cfc0, roughness: 0.95 });
  const oilMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45, depthWrite: false });

  // ── 1. base: machine base and saddle ──
  const bsG = K.group("base"); rootG.add(bsG);
  const base = own(K, "base", new THREE.Mesh(rbox(0.8, 0.16, 0.36, 0.012), cast), bsG); base.position.set(0.0, -0.3, 0);
  const saddle = own(K, "base", new THREE.Mesh(rbox(0.62, 0.03, 0.26, 0.006), new THREE.MeshPhysicalMaterial({ color: 0x4b7563, roughness: 0.55 })), bsG); saddle.position.set(0.0, -0.205, 0.0);
  const crossWheel = own(K, "base", new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.006, 8, 24), steel), bsG); crossWheel.position.set(0.0, -0.27, 0.19);
  [-0.02, 0.0, 0.02].forEach((x) => { const sp = own(K, "base", new THREE.Mesh(box(0.003, 0.06, 0.004), steel), bsG); sp.position.set(x, -0.27, 0.19); sp.rotation.z = Math.PI / 2; });

  // ── 2. table: reciprocating work table ──
  const tbG = K.group("table"); rootG.add(tbG);
  const table = new THREE.Group(); tbG.add(table);
  const tbl = own(K, "table", new THREE.Mesh(rbox(0.56, 0.035, 0.2, 0.005), steel), table); tbl.position.y = -0.172;
  for (let i = 0; i < 3; i++) { const s = own(K, "table", new THREE.Mesh(box(0.54, 0.003, 0.006), K.mat("table", "dark")), table); s.position.set(0, -0.153, -0.06 + i * 0.06); }
  [-1, 1].forEach((s) => { const dog = own(K, "table", new THREE.Mesh(box(0.014, 0.02, 0.012), K.mat("table", "red")), table); dog.position.set(s * 0.2, -0.166, 0.105); });
  const lever = own(K, "table", new THREE.Mesh(box(0.008, 0.05, 0.008), K.mat("table", "dark")), bsG); lever.position.set(0, -0.2, 0.12);

  // ── 3. hydraulic: hydraulic cylinder, piston and directional valve ──
  const hyG = K.group("hydraulic"); rootG.add(hyG);
  const hcyl = own(K, "hydraulic", new THREE.Mesh(cyl(0.022, 0.34, 24, 0.022, true), new THREE.MeshPhysicalMaterial({ color: 0x64748b, metalness: 0.8, roughness: 0.35, transparent: true, opacity: 0.45, side: THREE.DoubleSide })), hyG); hcyl.rotation.z = Math.PI / 2; hcyl.position.set(0, -0.25, 0.1);
  const piston = own(K, "hydraulic", new THREE.Mesh(cyl(0.019, 0.014, 20), K.mat("hydraulic", "orange")), hyG); piston.rotation.z = Math.PI / 2; piston.position.set(0, -0.25, 0.1);
  const pRod = own(K, "hydraulic", new THREE.Mesh(cyl(0.005, 0.36, 10), steel), hyG); pRod.rotation.z = Math.PI / 2; pRod.position.set(0, -0.25, 0.1);
  const oilL = own(K, "hydraulic", new THREE.Mesh(cyl(0.018, 0.15, 16), oilMat), hyG); oilL.rotation.z = Math.PI / 2;
  const oilR = own(K, "hydraulic", new THREE.Mesh(cyl(0.018, 0.15, 16), oilMat), hyG); oilR.rotation.z = Math.PI / 2;
  const valve = own(K, "hydraulic", new THREE.Mesh(rbox(0.07, 0.035, 0.035, 0.005), K.mat("hydraulic", "dark")), hyG); valve.position.set(0.0, -0.31, 0.15);
  const pump = own(K, "hydraulic", new THREE.Mesh(cyl(0.025, 0.05, 16), new THREE.MeshPhysicalMaterial({ color: 0x2563eb, metalness: 0.4, roughness: 0.45 })), hyG); pump.position.set(-0.28, -0.31, 0.12);

  // ── 4. chuck: electromagnetic chuck and workpiece ──
  const ckG = K.group("chuck"); rootG.add(ckG);
  const chuckG = new THREE.Group(); tbG.add(chuckG);
  const chuck = own(K, "chuck", new THREE.Mesh(rbox(0.3, 0.03, 0.14, 0.004), new THREE.MeshPhysicalMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.35 })), chuckG); chuck.position.set(0, -0.14, 0);
  for (let i = 0; i < 9; i++) { const pole = own(K, "chuck", new THREE.Mesh(box(0.006, 0.002, 0.13), K.mat("chuck", "dark")), chuckG); pole.position.set(-0.12 + i * 0.03, -0.124, 0); }
  const magGlow = glow(chuckG, new THREE.BoxGeometry(0.3, 0.004, 0.14), 0xa855f7, 0); magGlow.position.set(0, -0.122, 0);
  const wp = own(K, "chuck", new THREE.Mesh(rbox(0.16, 0.035, 0.09, 0.003), new THREE.MeshPhysicalMaterial({ color: 0x8a94a6, metalness: 1, roughness: 0.3 })), chuckG); wp.position.set(0, -0.106, 0);
  const sparks = [];
  for (let i = 0; i < 14; i++) sparks.push(glow(tbG, new THREE.SphereGeometry(0.0028, 5, 4), 0xfb923c, 0));

  // ── 5. column: column, wheel head slide and handwheels ──
  const clG = K.group("column"); rootG.add(clG);
  const column = own(K, "column", new THREE.Mesh(rbox(0.14, 0.62, 0.16, 0.01), cast), clG); column.position.set(0.0, 0.02, -0.2);
  const headSlide = new THREE.Group(); clG.add(headSlide);
  const head = own(K, "column", new THREE.Mesh(rbox(0.16, 0.14, 0.2, 0.01), cast), headSlide); head.position.set(0.0, 0.12, -0.06);
  const hw = own(K, "column", new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.006, 8, 24), steel), clG); hw.position.set(0.0, 0.3, -0.1);
  const crossH = own(K, "column", new THREE.Mesh(box(0.07, 0.005, 0.005), steel), clG); crossH.position.set(0, 0.3, -0.1);
  const crossV = own(K, "column", new THREE.Mesh(box(0.005, 0.07, 0.005), steel), clG); crossV.position.set(0, 0.3, -0.1);

  // ── 6. spindle: wheel spindle and drive motor ──
  const spG = K.group("spindle"); rootG.add(spG);
  const spindle = new THREE.Group(); headSlide.add(spindle);
  const sp = own(K, "spindle", new THREE.Mesh(cyl(0.016, 0.2, 20), steel), spindle); sp.rotation.x = Math.PI / 2; sp.position.set(0, 0.1, 0.0);
  const motorS = own(K, "spindle", new THREE.Mesh(cyl(0.045, 0.08, 24), new THREE.MeshPhysicalMaterial({ color: 0x2563eb, metalness: 0.4, roughness: 0.45 })), headSlide); motorS.rotation.x = Math.PI / 2; motorS.position.set(0, 0.1, -0.1);
  const flangeS = own(K, "spindle", new THREE.Mesh(cyl(0.04, 0.01, 24), K.mat("spindle", "dark")), spindle); flangeS.rotation.x = Math.PI / 2; flangeS.position.set(0, 0.1, 0.085);

  // ── 7. bearings: hydrostatic bearing pockets and oil film ──
  const brG = K.group("bearings"); rootG.add(brG);
  const bearG = new THREE.Group(); headSlide.add(bearG);
  [-0.05, 0.05].forEach((z) => {
    const ring = own(K, "bearings", new THREE.Mesh(cyl(0.034, 0.03, 24, 0.034, true), new THREE.MeshPhysicalMaterial({ color: 0xb8860b, metalness: 1, roughness: 0.35, transparent: true, opacity: 0.6, side: THREE.DoubleSide })), bearG); ring.rotation.x = Math.PI / 2; ring.position.set(0, 0.1, z);
    for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + Math.PI / 4; const pk = own(K, "bearings", new THREE.Mesh(box(0.012, 0.012, 0.02), K.mat("bearings", "dark")), bearG); pk.position.set(Math.cos(a) * 0.036, 0.1 + Math.sin(a) * 0.036, z); pk.rotation.z = a; }
  });
  const film = glow(bearG, new THREE.CylinderGeometry(0.02, 0.02, 0.14, 20, 1, true), 0x38bdf8, 0); film.rotation.x = Math.PI / 2; film.position.set(0, 0.1, 0);

  // ── 8. wheel: grinding wheel, guard and diamond dresser ──
  const whG = K.group("wheel"); rootG.add(whG);
  const wheelG = new THREE.Group(); spindle.add(wheelG);
  const wheel = own(K, "wheel", new THREE.Mesh(cyl(0.1, 0.022, 48), wheelMat), wheelG); wheel.rotation.x = Math.PI / 2; wheel.position.set(0, 0.1, 0.1);
  const wheelHole = own(K, "wheel", new THREE.Mesh(cyl(0.03, 0.024, 24), K.mat("wheel", "dark")), wheelG); wheelHole.rotation.x = Math.PI / 2; wheelHole.position.set(0, 0.1, 0.1);
  const guard = own(K, "wheel", new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.04, 40, 1, true, Math.PI * 0.9, Math.PI * 1.2), new THREE.MeshPhysicalMaterial({ color: 0xf59e0b, metalness: 0.3, roughness: 0.5, side: THREE.DoubleSide })), headSlide); guard.rotation.x = Math.PI / 2; guard.position.set(0, 0.1, 0.1);
  const dresserArm = own(K, "wheel", new THREE.Mesh(box(0.016, 0.05, 0.016), K.mat("wheel", "dark")), chuckG); dresserArm.position.set(0.12, -0.1, -0.02);
  const diamond = own(K, "wheel", new THREE.Mesh(new THREE.ConeGeometry(0.007, 0.016, 8), new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, metalness: 0.2, roughness: 0.05, clearcoat: 1 })), chuckG); diamond.position.set(0.12, -0.068, -0.02);
  const dressGlow = glow(chuckG, new THREE.SphereGeometry(0.01, 8, 6), 0xe0f2fe, 0); dressGlow.position.set(0.12, -0.06, -0.02);

  const lb = [
    mkLabel26(K.root, "WHEEL SPINS AT HIGH SPEED", "#38bdf8", 0.2, 0.26, 0.1, 0.22),
    mkLabel26(K.root, "HYDRAULIC TABLE RECIPROCATES", "#f59e0b", -0.22, -0.1, 0.12, 0.24),
    mkLabel26(K.root, "DOWN-FEED · WHEEL HEAD LOWERS", "#fb7185", -0.2, 0.24, 0.06, 0.24),
    mkLabel26(K.root, "HYDROSTATIC OIL FILM", "#0ea5e9", 0.22, 0.2, 0.06, 0.21),
    mkLabel26(K.root, "DIAMOND DRESSES THE WHEEL", "#e0f2fe", 0.24, -0.02, 0.1, 0.23),
    mkLabel26(K.root, "FLAT, SMOOTH FINISHED SURFACE", "#22c55e", -0.18, 0.02, 0.1, 0.24),
  ];

  const hud = makeGrinderHud();
  const CAMS = [
    [[0.0, -0.04, 0.0], 0.52, [0.4, 0.3, 0.86]],
    [[0.0, -0.1, 0.02], 0.5, [0.3, 0.3, 0.9]],
    [[0.0, 0.0, 0.0], 0.5, [-0.35, 0.3, 0.88]],
    [[0.0, 0.06, -0.02], 0.42, [0.5, 0.25, 0.83]],
    [[0.06, -0.04, 0.0], 0.46, [0.3, 0.35, 0.88]],
    [[0.0, -0.04, 0.0], 0.52, [-0.3, 0.35, 0.88]],
  ];

  return {
    K, closeup: "bearings", closeDir: [0.8, 0.3, 2.0], steps: GRINDER_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      base: [0, -0.05, 0], table: [0, 0.02, 0.05], hydraulic: [0, -0.03, 0.07], chuck: [0, 0.05, 0.02],
      column: [0, 0.02, -0.06], spindle: [0, 0.03, -0.03], bearings: [0.05, 0.04, 0], wheel: [0, 0.02, 0.07],
    },
    animate(t) {
      const p = t % GRINDER_T, S = grinderState(p), ph = S.ph;
      wheelG.rotation.z = S.wheelRot;
      spindle.rotation.z = S.wheelRot;
      table.position.x = S.tableX;
      chuckG.position.x = 0;
      piston.position.x = S.tableX * 0.8;
      const half = 0.17;
      const px = S.tableX * 0.8;
      oilL.scale.y = Math.max(0.02, (half + px) / 0.15); oilL.position.set(-half + (half + px) / 2 - 0.007, -0.25, 0.1);
      oilR.scale.y = Math.max(0.02, (half - px) / 0.15); oilR.position.set(half - (half - px) / 2 + 0.007, -0.25, 0.1);
      lever.rotation.z = S.tableX * 1.2;
      headSlide.position.y = -S.down * 0.03;
      hw.rotation.z = S.down * 4;
      film.material.opacity = 0.15 + S.film * 0.55;
      magGlow.material.opacity = 0.35;
      const grinding = S.grind;
      sparks.forEach((s, i) => {
        const k = (t * 1.6 + i / 14) % 1;
        s.position.set(S.tableX + 0.02 + k * 0.12, -0.085 + Math.sin(k * Math.PI) * 0.05 * (0.5 + (i % 3) * 0.2) - k * 0.02, 0.03 + ((i % 5) - 2) * 0.012);
        s.material.opacity = grinding * (1 - k) * 0.95;
      });
      dressGlow.material.opacity = S.dress * (0.5 + 0.5 * Math.abs(Math.sin(t * 20)));
      wp.scale.y = 1 - S.removed * 0.08;
      wp.position.y = -0.106 - S.removed * 0.0014;
      setEm(wheelMat, [0.2, 0.08, 0.0], grinding * 0.3);
      fadeLb26(lb, ph);
      hud.draw(p);
    },
  };
}
