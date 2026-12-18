import * as THREE from "three";
import { Kit, gear, helix, spiral, lathe, cyl, box, tube, rbox, extrude, sm, lerp, clamp, TAU } from "./mechanisms.js";
import { stepIdx, AC_T, AC_STEPS, acState, makeAcHud, RF_T, RF_STEPS, fridgeState, makeFridgeHud, TF_T, TF_STEPS, thermosState, makeThermosHud, EK_T, EK_STEPS, kettleState, makeKettleHud, GS_T, GS_STEPS, gasStoveState, makeGasStoveHud, DH_T, DH_STEPS, dehumidifierState, makeDehumidifierHud } from "./medviz.js";
function mkLabel7(parent, text, color, x, y, z, w = 0.28) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 96; const g = c.getContext("2d");
  g.fillStyle = "rgba(10,16,28,0.82)"; g.strokeStyle = color; g.lineWidth = 6; g.beginPath(); g.roundRect(4, 4, 248, 88, 22); g.fill(); g.stroke();
  g.fillStyle = color; let fs = 42; g.font = "bold 42px system-ui, sans-serif"; while (g.measureText(text).width > 226 && fs > 18) { fs -= 2; g.font = "bold " + fs + "px system-ui, sans-serif"; } g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 128, 50);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, depthTest: false })); s.scale.set(w, w * 0.375, 1); s.position.set(x, y, z); s.renderOrder = 31; s.raycast = () => {}; parent.add(s); return s;
}
const fadeLb7 = (arr, ph) => arr.forEach((l, i) => { if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18; else l.material.opacity = 0; });

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const S01 = (x) => sm(clamp(x, 0, 1));
function glowMat(c, o = 0.5) { return new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }); }
function glow(parent, geo, c, o) { const m = new THREE.Mesh(geo, glowMat(c, o)); m.renderOrder = 30; m.raycast = () => {}; parent.add(m); return m; }
function setEm(mat, color, k) { if (mat.userData.hl) return; mat.emissive.setRGB(color[0], color[1], color[2]); mat.emissiveIntensity = k; }
function own(K, id, mesh, parent) { mesh.userData.part = id; if (!K.parts[id]) K.group(id); (parent || K.group(id)).add(mesh); K.parts[id].meshes.push(mesh); return mesh; }
function label(parent, text, color, pos, w = 0.16) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 96; const g = c.getContext("2d");
  g.fillStyle = "rgba(10,16,28,0.8)"; g.strokeStyle = color; g.lineWidth = 6; g.beginPath(); g.roundRect(4, 4, 248, 88, 22); g.fill(); g.stroke();
  g.fillStyle = color; g.font = "bold 46px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 128, 50);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, depthTest: false })); s.scale.set(w, w * 0.375, 1); s.position.copy(pos); s.renderOrder = 31; s.raycast = () => {}; parent.add(s); return s;
}
const fade = (s, on) => (s.material.opacity += ((on ? 1 : 0) - s.material.opacity) * 0.15);
function cutLathe(pts, seg = 72) { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg, Math.PI / 4, 1.5 * Math.PI); g.computeVertexNormals(); return g; }
function cutMesh(K, id, pts, key, parent, arg, seg) { const m = K.mat(id, key, arg); m.side = THREE.DoubleSide; const mesh = new THREE.Mesh(cutLathe(pts, seg), m); return own(K, id, mesh, parent); }
// fin block: fins spaced along x, spanning h (y) and d (z), plus copper tubes along x
function finBlock(K, id, parent, { w, h, d, n, tubes = 3, key = "steel", arg, tubeKey = "copper" }) {
  const g = new THREE.Group(); parent.add(g);
  for (let i = 0; i < n; i++) K.add(id, box(0.0025, h, d), key, g, arg).position.set(-w / 2 + (i + 0.5) * (w / n), 0, 0);
  for (let j = 0; j < tubes; j++) for (const dz of [-d * 0.25, d * 0.25]) K.add(id, cyl(0.0045, w + 0.02, 10).rotateZ(Math.PI / 2), tubeKey, g).position.set(0, -h / 2 + (j + 0.5) * (h / tubes), dz);
  for (const s of [-1, 1]) K.add(id, box(0.006, h + 0.01, d + 0.006), "steel", g).position.set(s * (w / 2 + 0.006), 0, 0);
  return g;
}
const flame = (parent, r, n, y, x0 = 0, z0 = 0, tilt = -0.5, big = 1) => { const out = []; const fG = new THREE.ConeGeometry(0.008 * big, 0.045 * big, 10, 1, true).translate(0, 0.0225 * big, 0), fI = new THREE.ConeGeometry(0.0045 * big, 0.024 * big, 8, 1, true).translate(0, 0.012 * big, 0);
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU; const g = new THREE.Group(); g.position.set(x0 + Math.cos(a) * r, y, z0 + Math.sin(a) * r); g.rotation.set(0, -a, tilt); parent.add(g); out.push({ g, o: glow(g, fG, 0x3a6bff, 0), i: glow(g, fI, 0x9fe8ff, 0), ph: Math.random() * 6 }); } return out; };
const setFlames = (fl, t, k) => { for (const f of fl) { const s = 1 + 0.18 * Math.sin(t * 14 + f.ph) + 0.1 * Math.sin(t * 23 + f.ph * 2); f.g.scale.set(1, s * (0.35 + 0.65 * k), 1); f.o.material.opacity = k * 0.55; f.i.material.opacity = k * 0.8; } };

// =============== Split air conditioner ===============
export function buildAirConditioner() {
  const K = new Kit(); const IC = V(-0.45, 0.58, 0), OC = V(0.42, 0.22, 0);
  const ind = K.group("indoor", K.root, true);
  const ib = K.add("indoor", rbox(0.64, 0.22, 0.2, 0.05), "glass", ind, 0xe6edf5); ib.position.copy(IC);
  K.add("indoor", box(0.6, 0.012, 0.15), "glass", ind, 0xe6edf5).position.set(IC.x, IC.y + 0.112, IC.z - 0.01);
  for (let i = 0; i < 14; i++) K.add("indoor", box(0.006, 0.004, 0.14), "dark", ind).position.set(IC.x - 0.27 + i * 0.042, IC.y + 0.118, IC.z - 0.01);
  K.add("indoor", box(0.03, 0.012, 0.006), "blue", ind).position.set(IC.x + 0.22, IC.y - 0.06, IC.z + 0.101);
  // evaporator: two angled slabs
  const ev = K.group("evaporator"); const evM = K.mat("evaporator", "steel", "evap"); evM.color.set(0xb8d4f0);
  const e1 = finBlock(K, "evaporator", ev, { w: 0.54, h: 0.1, d: 0.025, n: 46, tubes: 3, arg: "evap" }); e1.position.set(IC.x, IC.y + 0.02, IC.z + 0.05); e1.rotation.x = -0.35;
  const e2 = finBlock(K, "evaporator", ev, { w: 0.54, h: 0.09, d: 0.025, n: 46, tubes: 2, arg: "evap" }); e2.position.set(IC.x, IC.y + 0.06, IC.z - 0.04); e2.rotation.x = 0.9;
  // cross-flow blower
  const bl = K.group("blower"); const cf = new THREE.Group(); cf.position.set(IC.x, IC.y - 0.035, IC.z + 0.0); bl.add(cf);
  for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; const b = K.add("blower", box(0.5, 0.003, 0.014), "white", cf); b.position.set(0, Math.cos(a) * 0.036, Math.sin(a) * 0.036); b.rotation.x = a + 0.6; }
  for (const x of [-0.25, 0, 0.25]) K.add("blower", cyl(0.04, 0.004, 32).rotateZ(Math.PI / 2), "white", cf).position.x = x;
  K.add("blower", cyl(0.025, 0.05, 24).rotateZ(Math.PI / 2), "dark", bl).position.set(IC.x + 0.29, IC.y - 0.035, IC.z);
  // louver
  const lv = K.group("louver"); const flap = new THREE.Group(); flap.position.set(IC.x, IC.y - 0.1, IC.z + 0.07); lv.add(flap);
  K.add("louver", box(0.56, 0.004, 0.06), "white", flap).position.set(0, 0, 0.03);
  // lines
  const ln = K.group("lines");
  const L1 = [[0.17, 0.1, 0.08], [0.05, 0.1, 0.08], [-0.04, 0.25, 0.04], [-0.1, 0.45, -0.02], [-0.18, 0.52, -0.04]];
  const L2 = L1.map(([x, y, z]) => [x, y - 0.035, z - 0.03]);
  K.add("lines", tube(L1, 0.006, 60), "copper", ln); K.add("lines", tube(L2, 0.016, 60), "black", ln);
  // outdoor unit
  const od = K.group("outdoor", K.root, true);
  K.add("outdoor", rbox(0.5, 0.42, 0.26, 0.02), "glass", od, 0xd8dde6).position.copy(OC);
  for (let r = 0; r < 4; r++) K.add("outdoor", new THREE.TorusGeometry(0.05 + r * 0.035, 0.002, 6, 48), "dark", od).position.set(OC.x + 0.05, OC.y, OC.z + 0.132);
  for (const x of [-0.2, 0.2]) K.add("outdoor", box(0.04, 0.02, 0.3), "dark", od).position.set(OC.x + x, 0.0, OC.z);
  // compressor
  const cp = K.group("compressor"); const cpG = new THREE.Group(); cpG.position.set(OC.x - 0.15, 0.13, OC.z - 0.03); cp.add(cpG);
  K.add("compressor", lathe([[0, -0.09], [0.055, -0.088], [0.06, -0.07], [0.06, 0.07], [0.05, 0.088], [0, 0.095]], 48), "black", cpG);
  K.add("compressor", cyl(0.022, 0.11, 24), "black", cpG).position.set(0.075, 0.03, 0.02);
  K.add("compressor", tube([[0.075, 0.09, 0.02], [0.07, 0.12, 0.02], [0.03, 0.12, 0.0], [0.0, 0.09, 0.0]], 0.005, 20), "copper", cpG);
  const cpMotor = glow(cpG, new THREE.TorusGeometry(0.045, 0.006, 8, 32).rotateX(Math.PI / 2), 0xff6a2a, 0);
  // condenser (L)
  const cd = K.group("condenser"); const cdM = K.mat("condenser", "steel", "cond"); cdM.color.set(0xd8c2a8);
  const c1 = finBlock(K, "condenser", cd, { w: 0.44, h: 0.36, d: 0.025, n: 40, tubes: 6, arg: "cond" }); c1.position.set(OC.x, OC.y, OC.z - 0.11);
  const c2 = finBlock(K, "condenser", cd, { w: 0.2, h: 0.36, d: 0.025, n: 18, tubes: 6, arg: "cond" }); c2.position.set(OC.x + 0.22, OC.y, OC.z); c2.rotation.y = Math.PI / 2;
  // axial fan
  const fn = K.group("fan"); const fan = new THREE.Group(); fan.position.set(OC.x + 0.05, OC.y, OC.z + 0.07); fn.add(fan);
  for (let i = 0; i < 3; i++) { const b = K.add("fan", rbox(0.15, 0.06, 0.004, 0.025), "dark", fan); const a = (i / 3) * TAU; b.position.set(Math.cos(a) * 0.075, Math.sin(a) * 0.075, 0); b.rotation.set(0, 0.45, a); }
  K.add("fan", cyl(0.025, 0.03, 24).rotateX(Math.PI / 2), "dark", fan);
  K.add("fan", cyl(0.03, 0.05, 24).rotateX(Math.PI / 2), "black", fn).position.set(OC.x + 0.05, OC.y, OC.z + 0.02);
  // expansion valve / capillary
  const vv = K.group("valve");
  K.add("valve", helix(0.018, 0.06, 6, 0.0022), "brass", vv).position.set(OC.x - 0.2, 0.3, OC.z + 0.07);
  K.add("valve", cyl(0.014, 0.04, 20), "brass", vv).position.set(OC.x - 0.2, 0.38, OC.z + 0.07);
  for (const z of [0.05, 0.09]) K.add("valve", cyl(0.012, 0.03, 16).rotateZ(Math.PI / 2), "brass", vv).position.set(OC.x - 0.245, 0.1 + (z - 0.05) * -0.9, OC.z + z * 0.9);
  // flows
  const st = { hot: 0, cond: 0, exp: 0, cold: 0 };
  K.flow({ pts: [[OC.x - 0.15, 0.24, OC.z - 0.03], [OC.x - 0.1, 0.38, OC.z - 0.08], [OC.x, 0.39, OC.z - 0.1], [OC.x + 0.15, 0.36, OC.z - 0.09]], c0: 0xff3a2a, n: 6, speed: 0.15, size: 0.02, active: () => st.hot });
  K.flow({ pts: [[OC.x + 0.15, 0.33, OC.z - 0.09], [OC.x - 0.15, 0.26, OC.z - 0.09], [OC.x + 0.15, 0.18, OC.z - 0.09], [OC.x - 0.15, 0.1, OC.z - 0.09], [OC.x - 0.2, 0.26, OC.z + 0.07]], c0: 0xff5a2a, c1: 0xffa040, n: 12, speed: 0.15, size: 0.018, active: () => st.cond });
  for (const y of [-0.1, 0.0, 0.1]) K.flow({ pts: [[OC.x + 0.05, OC.y + y, OC.z + 0.12], [OC.x + 0.05, OC.y + y * 1.5, OC.z + 0.4]], c0: 0xff6a3a, n: 4, speed: 0.25, size: 0.024, active: () => st.cond });
  K.flow({ pts: [[OC.x - 0.2, 0.36, OC.z + 0.07], [OC.x - 0.2, 0.28, OC.z + 0.07], ...L1], c0: 0xffa040, c1: 0x38d8ff, n: 12, speed: 0.15, size: 0.016, active: () => st.exp });
  K.flow({ pts: [[IC.x + 0.25, IC.y + 0.03, IC.z + 0.06], [IC.x, IC.y + 0.03, IC.z + 0.06], [IC.x - 0.25, IC.y + 0.05, IC.z + 0.04], [IC.x - 0.2, IC.y + 0.08, IC.z - 0.04], [IC.x + 0.25, IC.y + 0.07, IC.z - 0.05], [-0.18, 0.48, -0.08], ...L2.slice().reverse().slice(1), [OC.x - 0.15, 0.2, OC.z - 0.03]], c0: 0x38d8ff, c1: 0x8a7aff, n: 18, speed: 0.15, size: 0.016, active: () => st.cold });
  for (const x of [-0.2, 0, 0.2]) { K.flow({ pts: [[IC.x + x, IC.y + 0.22, IC.z - 0.01], [IC.x + x, IC.y + 0.12, IC.z - 0.01]], c0: 0xffa060, n: 3, speed: 0.12, size: 0.02, active: () => st.cold }); K.flow({ pts: [[IC.x + x, IC.y - 0.08, IC.z + 0.06], [IC.x + x, IC.y - 0.2, IC.z + 0.2], [IC.x + x, IC.y - 0.32, IC.z + 0.3]], c0: 0x38d8ff, n: 4, speed: 0.2, size: 0.024, active: () => st.cold }); }
  const hud = makeAcHud();
  const lb = [
    mkLabel7(K.root, "1 · 80°C COMPRESS", "#ef4444", OC.x - 0.14, 0.54, OC.z, 0.30),
    mkLabel7(K.root, "2 · HEAT OUT", "#f59e0b", OC.x + 0.06, 0.54, OC.z + 0.18, 0.28),
    mkLabel7(K.root, "3 · 5°C EXPAND", "#38bdf8", 0.02, 0.42, 0.10, 0.28),
    mkLabel7(K.root, "4 · ABSORB HEAT", "#38d8ff", IC.x, IC.y + 0.24, 0.08, 0.30),
    mkLabel7(K.root, "5 · COOL & DRY", "#38d8ff", IC.x, IC.y - 0.26, 0.24, 0.28),
    mkLabel7(K.root, "6 · RETURN LOOP", "#60a5fa", 0.0, 0.24, 0.08, 0.28),
  ];
  const CAMS = [
    [[0.30, 0.24, 0], 1.15, [0.45, 0.35, 1.55]],
    [[0.40, 0.26, 0], 1.18, [0.55, 0.35, 1.50]],
    [[0.0, 0.36, 0], 1.35, [0.20, 0.32, 1.65]],
    [[-0.42, 0.56, 0], 1.15, [-0.30, 0.25, 1.55]],
    [[-0.42, 0.48, 0.08], 1.18, [-0.20, 0.22, 1.55]],
    [[0.0, 0.38, 0], 1.50, [0.25, 0.35, 1.65]],
  ];
  return { K, closeup: "compressor", steps: AC_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { indoor: [0, 0.25, -0.2], evaporator: [0, 0.12, 0.15], blower: [0, -0.1, 0.2], louver: [0, -0.18, 0.28], lines: [0, -0.1, 0.25], outdoor: [0, 0, -0.35], compressor: [-0.12, -0.08, 0.25], condenser: [0, 0, -0.3], fan: [0.1, 0, 0.35], valve: [-0.2, 0.15, 0.2] },
    animate(t) {
      const p = ((t % AC_T) + AC_T) % AC_T, ph = stepIdx(AC_STEPS, p);
      cf.rotation.x = -t * (ph === 3 || ph === 4 ? 15 : 9);
      fan.rotation.z = -t * (ph === 1 ? 13 : 8);
      flap.rotation.x = 0.55 + 0.3 * Math.sin(t * 0.9);
      cpG.position.x = OC.x - 0.15 + Math.sin(t * 70) * (ph === 0 ? 0.0016 : 0.0007);
      cpMotor.material.opacity = ph === 0 ? 0.55 + 0.3 * Math.sin(t * 14) : 0.25 + 0.15 * Math.sin(t * 8);
      st.hot = ph === 0 ? 1 : 0;
      st.cond = ph === 1 ? 1 : 0;
      st.exp = ph === 2 ? 1 : 0;
      st.cold = ph === 3 || ph === 4 || ph === 5 ? 1 : 0;
      setEm(evM, [0.2, 0.6, 1], ph === 3 || ph === 4 ? 0.35 : 0.06);
      setEm(cdM, [1, 0.3, 0.1], ph === 1 ? 0.38 : 0.05);
      fadeLb7(lb, ph); hud.draw(p);
    } };
}

// =============== Refrigerator ===============
export function buildRefrigerator() {
  const K = new Kit(); const W = 0.6, H = 1.5, D = 0.6, T = 0.05;
  const cb = K.group("cabinet", K.root, true);
  K.add("cabinet", box(W, H, 0.01), "glass", cb, 0xe6edf5).position.set(0, H / 2, -D / 2);
  for (const s of [-1, 1]) K.add("cabinet", box(0.01, H, D), "glass", cb, 0xe6edf5).position.set(s * W / 2, H / 2, 0);
  K.add("cabinet", box(W, 0.01, D), "glass", cb, 0xe6edf5).position.set(0, H, 0);
  const foamM = K.mat("cabinet", "clearPlastic", "foam"); foamM.color.set(0xf2d27a); foamM.opacity = 0.35;
  for (const s of [-1, 1]) K.add("cabinet", box(T - 0.012, H - 0.04, D - 0.04), "clearPlastic", cb, "foam").position.set(s * (W / 2 - T / 2), H / 2, 0);
  K.add("cabinet", box(W - 0.02, T - 0.01, D - 0.04), "clearPlastic", cb, "foam").position.set(0, H - T / 2, 0);
  K.add("cabinet", box(W - 0.02, H - 0.2, T - 0.01), "clearPlastic", cb, "foam").position.set(0, H / 2 + 0.08, -D / 2 + T / 2);
  K.add("cabinet", box(W - 0.02, T, D - 0.04), "clearPlastic", cb, "foam").position.set(0, 0.99, 0);
  K.add("cabinet", box(W - 0.02, 0.03, D - 0.04), "clearPlastic", cb, "foam").position.set(0, 0.16, 0);
  // gaskets
  const gk = K.group("gasket");
  const gasketRect = (y0, y1) => { const z = D / 2 + 0.005; for (const y of [y0, y1]) K.add("gasket", box(W - 0.04, 0.018, 0.014), "dark", gk, "rub").position.set(0, y, z); for (const s of [-1, 1]) K.add("gasket", box(0.018, y1 - y0, 0.014), "dark", gk, "rub").position.set(s * (W / 2 - 0.02), (y0 + y1) / 2, z); };
  gasketRect(1.02, H - 0.02); gasketRect(0.18, 0.96); K.mat("gasket", "dark", "rub").color.set(0x6a6f78);
  // evaporator + fan in freezer back
  const ev = K.group("evaporator"); const evM = K.mat("evaporator", "steel", "frost"); evM.color.set(0xe8f4ff); evM.roughness = 0.6;
  const eb = finBlock(K, "evaporator", ev, { w: 0.4, h: 0.26, d: 0.03, n: 34, tubes: 5, arg: "frost" }); eb.position.set(0, 1.2, -D / 2 + T + 0.03);
  const fanG = new THREE.Group(); fanG.position.set(0, 1.39, -D / 2 + T + 0.04); ev.add(fanG);
  for (let i = 0; i < 5; i++) { const b = K.add("evaporator", rbox(0.05, 0.022, 0.003, 0.01), "white", fanG); const a = (i / 5) * TAU; b.position.set(Math.cos(a) * 0.028, Math.sin(a) * 0.028, 0); b.rotation.set(0, 0.4, a); }
  // shelves
  const sh = K.group("shelves"); const shM = K.mat("shelves", "clearPlastic", "sh"); shM.color.set(0xcfe8ff); shM.opacity = 0.45;
  for (const y of [0.42, 0.62, 0.8, 1.22]) { K.add("shelves", box(W - 2 * T - 0.01, 0.008, D - T - 0.06), "clearPlastic", sh, "sh").position.set(0, y, 0.0); K.add("shelves", box(W - 2 * T - 0.01, 0.012, 0.01), "steel", sh).position.set(0, y, D / 2 - 0.05); }
  K.add("shelves", rbox(W - 2 * T - 0.03, 0.18, D - T - 0.1, 0.02), "clearPlastic", sh, "sh").rotation.x = -Math.PI / 2; K.parts.shelves.meshes.at(-1).position.set(0, 0.28, 0.0);
  // duct + damper
  const du = K.group("duct"); const duM = K.mat("duct", "clearPlastic", "du"); duM.color.set(0xd8e2ee); duM.opacity = 0.55;
  K.add("duct", box(0.12, 0.62, 0.025), "clearPlastic", du, "du").position.set(0, 0.68, -D / 2 + T + 0.015);
  for (const y of [0.5, 0.7, 0.88]) K.add("duct", box(0.08, 0.012, 0.004), "dark", du).position.set(0, y, -D / 2 + T + 0.03);
  const damper = new THREE.Group(); damper.position.set(0, 1.0, -D / 2 + T + 0.015); du.add(damper); K.add("duct", box(0.11, 0.004, 0.024), "orange", damper);
  // compressor
  const cp = K.group("compressor"); const cpG = new THREE.Group(); cpG.position.set(0.14, 0.08, -0.18); cp.add(cpG);
  K.add("compressor", lathe([[0, -0.06], [0.06, -0.058], [0.07, -0.03], [0.07, 0.03], [0.055, 0.06], [0, 0.065]], 48), "black", cpG);
  K.add("compressor", box(0.03, 0.02, 0.02), "dark", cpG).position.set(0.07, 0.0, 0.0);
  // condenser serpentine on back
  const cd = K.group("condenser"); const serp = []; const ZB = -D / 2 - 0.035;
  for (let i = 0; i <= 14; i++) { const y = 0.22 + i * 0.085; const xa = i % 2 ? 0.24 : -0.24; serp.push([-xa, y, ZB], [xa, y, ZB]); }
  K.add("condenser", tube(serp, 0.006, 600), "dark", cd);
  for (const x of [-0.18, -0.06, 0.06, 0.18]) K.add("condenser", cyl(0.002, 1.25, 6), "steel", cd).position.set(x, 0.82, ZB - 0.008);
  K.add("condenser", tube([[0.14, 0.12, -0.18], [0.2, 0.15, -0.3], [-0.24, 0.22, ZB]], 0.005, 30), "copper", cd);
  // capillary
  const ca = K.group("capillary");
  const capPts = [[0.24, 1.41, ZB], [0.26, 1.45, -0.28]]; for (let i = 0; i <= 30; i++) { const a = i * 0.9; capPts.push([0.24 + Math.cos(a) * 0.02, 1.4 - i * 0.004, -0.27 + Math.sin(a) * 0.02]); } capPts.push([0.2, 1.22, -D / 2 + T + 0.03]);
  K.add("capillary", tube(capPts, 0.0022, 300), "copper", ca);
  K.add("capillary", cyl(0.01, 0.06, 16), "brass", ca).position.set(0.25, 1.47, ZB + 0.01);
  K.add("capillary", tube([[-0.2, 1.1, -D / 2 + T + 0.03], [-0.24, 0.6, -0.27], [0.1, 0.12, -0.2]], 0.0055, 40), "copper", ca);
  // flows
  const st = { hot: 0, cap: 0, ev: 0, fresh: 0 };
  K.flow({ pts: [[0.14, 0.12, -0.18], [0.2, 0.15, -0.3], ...serp.slice(0, 18)], c0: 0xff3a2a, c1: 0xffa040, n: 16, speed: 0.2, size: 0.022, active: () => st.hot });
  K.flow({ pts: capPts.filter((_, i) => i % 3 === 0), c0: 0xffa040, c1: 0x38d8ff, n: 8, speed: 0.12, size: 0.016, active: () => st.cap });
  K.flow({ pts: [[0.2, 1.22, -D / 2 + T + 0.06], [-0.2, 1.18, -D / 2 + T + 0.06], [0.2, 1.12, -D / 2 + T + 0.06], [-0.2, 1.1, -D / 2 + T + 0.06]], c0: 0x38d8ff, n: 8, speed: 0.15, size: 0.018, active: () => st.ev });
  K.flow({ pts: [[0, 1.4, -0.18], [0, 1.42, 0.1], [0, 1.3, 0.22], [0, 1.1, 0.2], [0, 1.08, -0.1]], c0: 0x38d8ff, n: 8, speed: 0.18, size: 0.022, active: () => st.ev + st.fresh });
  K.flow({ pts: [[0, 1.0, -0.22], [0, 0.6, -0.22], [0.05, 0.55, -0.12], [0.1, 0.5, 0.1], [0.1, 0.3, 0.18]], c0: 0x38d8ff, n: 8, speed: 0.15, size: 0.022, active: () => st.fresh });
  K.flow({ pts: [[-0.12, 0.3, 0.18], [-0.14, 0.6, 0.1], [-0.12, 0.92, -0.05], [-0.06, 1.0, -0.2]], c0: 0xff9a3a, n: 7, speed: 0.12, size: 0.02, active: () => st.fresh });
  const hud = makeFridgeHud();
  const lb = [
    mkLabel7(K.root, "1 · COMPRESSOR", "#ef4444", 0.16, 0.26, -0.22, 0.32),
    mkLabel7(K.root, "2 · HEAT OUT", "#f59e0b", 0.0, 0.95, -0.42, 0.30),
    mkLabel7(K.root, "3 · -20°C EXPAND", "#38bdf8", 0.28, 0.72, -0.28, 0.32),
    mkLabel7(K.root, "4 · -18°C FREEZER", "#38d8ff", 0.0, 1.38, 0.22, 0.32),
    mkLabel7(K.root, "5 · +4°C FRIDGE", "#3ae07a", 0.0, 0.74, 0.26, 0.30),
    mkLabel7(K.root, "6 · SEALED COLD", "#3ae07a", 0.0, 1.05, 0.34, 0.30),
  ];
  const CAMS = [
    [[0.10, 0.35, -0.1], 1.75, [0.95, 0.30, -1.35]],
    [[0.0, 0.85, -0.2], 1.85, [0.85, 0.30, -1.45]],
    [[0.15, 0.75, -0.15], 1.70, [1.25, 0.32, -0.95]],
    [[0.0, 1.22, 0.0], 1.65, [0.55, 0.25, 1.65]],
    [[0.0, 0.72, 0.0], 1.80, [0.55, 0.25, 1.65]],
    [[0.0, 0.80, 0.0], 1.95, [0.65, 0.30, 1.60]],
  ];
  return { K, closeup: "evaporator", closeDir: [0.9, 0.4, 2.2], steps: RF_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { cabinet: [0, 0, -0.55], gasket: [0, 0, 0.35], evaporator: [0, 0.15, 0.25], shelves: [0, 0, 0.45], duct: [0, 0, 0.2], compressor: [0.2, -0.1, -0.35], condenser: [0, 0, -0.45], capillary: [0.3, 0.1, -0.2] },
    animate(t) {
      const p = ((t % RF_T) + RF_T) % RF_T, ph = stepIdx(RF_STEPS, p);
      const S = fridgeState(p);
      fanG.rotation.z = -t * (ph === 3 || ph === 4 ? 15 : (S.compOn ? 6 : 0));
      cpG.position.x = 0.14 + (S.compOn ? Math.sin(t * 70) * 0.001 : 0);
      damper.rotation.x = S.damper ? lerp(0, 1.2, S01((p - 24) / 2.2)) : 0;
      st.hot = ph === 0 || ph === 1 ? 1 : 0;
      st.cap = ph === 2 ? 1 : 0;
      st.ev = ph === 3 ? 1 : 0;
      st.fresh = ph === 4 ? 1 : 0;
      setEm(evM, [0.4, 0.75, 1], ph >= 3 ? 0.28 : 0.05);
      fadeLb7(lb, ph); hud.draw(p);
    } };
}

// =============== Vacuum thermos flask ===============
export function buildThermosFlask() {
  const K = new Kit(); const RO = 0.14, RI = 0.112, HB = 0.78;
  const ou = K.group("outer");
  cutMesh(K, "outer", [[0, 0], [RO - 0.02, 0], [RO, 0.02], [RO, HB - 0.06], [RO - 0.018, HB - 0.02], [RO - 0.018, HB + 0.02], [RO - 0.022, HB + 0.02], [RO - 0.022, HB - 0.022], [RO - 0.004, HB - 0.06], [RO - 0.004, 0.022], [RO - 0.022, 0.004], [0, 0.004]], "steel", ou);
  const ln = K.group("liner");
  cutMesh(K, "liner", [[0, 0.05], [RI - 0.02, 0.05], [RI, 0.07], [RI, HB - 0.08], [RI - 0.02, HB - 0.04], [RI - 0.02, HB + 0.02], [RI - 0.024, HB + 0.02], [RI - 0.024, HB - 0.042], [RI - 0.004, HB - 0.08], [RI - 0.004, 0.072], [RI - 0.022, 0.054], [0, 0.054]], "steel", ln, "in");
  const liqM = K.mat("liner", "clearPlastic", "tea"); liqM.color.set(0xc8742a); liqM.opacity = 0.6; liqM.side = THREE.DoubleSide;
  const liq = own(K, "liner", new THREE.Mesh(cutLathe([[0, 0.056], [RI - 0.006, 0.056], [RI - 0.006, 0.6], [0, 0.6]]), liqM), ln);
  const co = K.group("coating"); const coM = K.mat("coating", "copper", "c"); coM.side = THREE.DoubleSide;
  own(K, "coating", new THREE.Mesh(cutLathe([[RI + 0.0015, 0.075], [RI + 0.0015, HB - 0.085]]), coM), co);
  own(K, "coating", new THREE.Mesh(cutLathe([[0, 0.048], [RI - 0.02, 0.048], [RI + 0.0015, 0.07]]), coM), co);
  const vc = K.group("vacuum"); const vM = K.mat("vacuum", "clearPlastic", "vac"); vM.color.set(0xb48cff); vM.opacity = 0.22; vM.side = THREE.DoubleSide;
  const vac = own(K, "vacuum", new THREE.Mesh(cutLathe([[RI + 0.004, 0.06], [RO - 0.006, 0.06], [RO - 0.006, HB - 0.07], [RI + 0.004, HB - 0.07]]), vM), vc);
  const se = K.group("seal"); const seM = K.mat("seal", "orange", "sil"); seM.color.set(0x4a8ad8);
  const ring = K.add("seal", new THREE.TorusGeometry(RI - 0.03, 0.007, 12, 48).rotateX(Math.PI / 2), "orange", se, "sil"); ring.position.y = HB - 0.02;
  // stopper with push button, spring and pouring channel
  const sp = K.group("stopper"); const stG = new THREE.Group(); sp.add(stG);
  cutMesh(K, "stopper", [[0, HB - 0.07], [RI - 0.034, HB - 0.07], [RI - 0.03, HB + 0.03], [RO - 0.008, HB + 0.035], [RO - 0.008, HB + 0.07], [0, HB + 0.07]], "dark", stG, undefined, 48);
  const btn = new THREE.Group(); stG.add(btn); K.add("stopper", cyl(0.03, 0.025, 32), "orange", btn, "btn").position.y = HB + 0.082; K.mat("stopper", "orange", "btn").color.set(0x4a8ad8);
  const spr = K.add("stopper", helix(0.014, 0.05, 6, 0.0018), "steel", stG); spr.position.set(0, HB + 0.01, 0);
  const plug = K.add("stopper", cyl(0.02, 0.012, 24), "black", stG); plug.position.y = HB - 0.075;
  K.add("stopper", tube([[0.0, HB - 0.06, 0.0], [0.04, HB, -0.02], [0.08, HB + 0.05, -0.04], [RO + 0.01, HB + 0.055, -0.04]], 0.007, 30), "white", stG);
  const cp = K.group("cap"); const capG = new THREE.Group(); cp.add(capG);
  cutMesh(K, "cap", [[RO + 0.004, HB - 0.02], [RO + 0.006, HB + 0.16], [RO - 0.01, HB + 0.18], [0, HB + 0.18], [0, HB + 0.172], [RO - 0.014, HB + 0.172], [RO - 0.002, HB + 0.155], [RO - 0.002, HB - 0.02]], "steel", capG, "cap");
  K.mat("cap", "steel", "cap").color.set(0x3a6a9a);
  // IR + heat flows
  const st = { vac: 0, ir: 0, seal: 0, pour: 0 };
  for (const y of [0.2, 0.35, 0.5]) for (const s of [-1, 1]) { const a = s > 0 ? Math.PI / 2 : Math.PI; const dx = Math.cos(a), dz = Math.sin(a);
    K.flow({ pts: [[dx * 0.03, y, dz * 0.03], [dx * (RI + 0.004), y + 0.03, dz * (RI + 0.004)], [dx * 0.04, y + 0.07, dz * 0.04]], c0: 0xff3a2a, c1: 0xff9a3a, n: 5, speed: 0.1, size: 0.016, active: () => st.ir });
    K.flow({ pts: [[dx * (RI - 0.01), y, dz * (RI - 0.01)], [dx * (RI + 0.012), y, dz * (RI + 0.012)]], c0: 0xffa040, n: 2, speed: 0.04, size: 0.014, active: () => st.vac }); }
  K.flow({ pts: [[0.03, 0.62, 0.0], [0.03, HB - 0.09, 0.0], [0.06, 0.66, 0.0]], c0: 0xff9a3a, n: 4, speed: 0.08, size: 0.016, active: () => st.seal });
  K.flow({ pts: [[0.0, 0.58, 0.0], [0.04, HB, -0.02], [0.08, HB + 0.05, -0.04], [RO + 0.02, HB + 0.055, -0.04], [RO + 0.08, HB - 0.05, -0.04]], c0: 0xd06a2a, n: 7, speed: 0.15, size: 0.018, active: () => st.pour });
  const xs = []; for (const y of [0.2, 0.35, 0.5]) for (const s of [-1, 1]) xs.push(label(K.root, "✕", "#ff4a4a", V(s > 0 ? 0 : -(RI + 0.014), y, s > 0 ? RI + 0.014 : 0), 0.06));
  const hud = makeThermosHud();
  const lb = [
    mkLabel7(K.root, "1 · DOUBLE WALL", "#b48cff", -0.22, 0.48, 0.12, 0.28),
    mkLabel7(K.root, "2 · VACUUM GAP", "#38bdf8", -0.22, 0.36, 0.14, 0.28),
    mkLabel7(K.root, "3 · IR MIRROR ↩", "#f59e0b", 0.22, 0.46, 0.10, 0.28),
    mkLabel7(K.root, "4 · NARROW NECK", "#38d8ff", 0.18, 0.68, 0.10, 0.28),
    mkLabel7(K.root, "5 · AIRTIGHT SEAL", "#3ae07a", 0.20, 0.78, 0.10, 0.28),
    mkLabel7(K.root, "6 · 12h+ HOT/COLD", "#ff7a2a", 0.0, 0.34, 0.22, 0.30),
  ];
  const CAMS = [
    [[0, 0.42, 0], 1.25, [0.95, 0.35, 1.45]],
    [[0, 0.38, 0], 1.15, [0.85, 0.30, 1.50]],
    [[0, 0.42, 0], 1.15, [1.05, 0.32, 1.35]],
    [[0, 0.64, 0], 1.05, [0.75, 0.35, 1.45]],
    [[0, 0.70, 0], 1.08, [0.85, 0.38, 1.40]],
    [[0, 0.46, 0], 1.32, [0.95, 0.35, 1.45]],
  ];
  return { K, closeup: "vacuum", closeDir: [1.6, 0.5, 1.6], steps: TF_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { outer: [0.3, 0, -0.2], liner: [0, 0, 0], coating: [-0.18, 0, 0.1], vacuum: [-0.32, 0, 0.18], seal: [0, 0.3, 0.1], stopper: [0, 0.45, 0], cap: [0, 0.7, 0] },
    animate(t) {
      const p = ((t % TF_T) + TF_T) % TF_T, ph = stepIdx(TF_STEPS, p);
      capG.position.y = ph === 4 ? lerp(0.18, 0, S01((p - 24) / 2.5)) : (ph === 5 ? lerp(0, 0.22, S01((p - 30) / 1.8)) : 0.18);
      capG.position.x = ph === 4 ? lerp(0.28, 0, S01((p - 24) / 2.5)) : (ph === 5 ? lerp(0, 0.30, S01((p - 30) / 1.8)) : 0.28);
      const press = ph === 5 && p > 32 ? S01((p - 32) / 1.2) : 0;
      btn.position.y = -press * 0.012; plug.position.y = HB - 0.075 - press * 0.015; spr.scale.y = 1 - press * 0.3;
      liq.scale.y = 1 - press * 0.12;
      st.vac = ph === 0 || ph === 1 ? 1 : 0;
      st.ir = ph === 2 ? 1 : 0;
      st.seal = ph === 3 || ph === 4 ? 1 : 0;
      st.pour = ph === 5 && p > 32.5 ? 1 : 0;
      vM.opacity = 0.18 + (st.vac ? 0.16 + 0.06 * Math.sin(t * 4) : 0);
      setEm(coM, [1, 0.45, 0.2], st.ir ? 0.35 + 0.15 * Math.sin(t * 5) : 0.04);
      xs.forEach((x) => fade(x, ph === 1));
      fadeLb7(lb, ph); hud.draw(p);
    } };
}

// =============== Electric kettle ===============
export function buildElectricKettle() {
  const K = new Kit(); const Y0 = 0.035;
  const bd = K.group("body", K.root, true);
  K.add("body", lathe([[0.135, Y0], [0.136, Y0 + 0.06], [0.112, Y0 + 0.33], [0.106, Y0 + 0.335]], 64), "glass", bd, 0xd8ecff);
  K.add("body", lathe([[0, Y0], [0.137, Y0], [0.138, Y0 + 0.06], [0.0, Y0 + 0.06]], 64), "glass", bd, 0xb8c0cc);
  K.add("body", tube([[0.105, Y0 + 0.3, 0], [0.14, Y0 + 0.32, 0], [0.165, Y0 + 0.345, 0]], 0.018, 20), "glass", bd, 0xd8ecff);
  for (let i = 0; i < 5; i++) K.add("body", box(0.012 - (i % 2) * 0.005, 0.002, 0.002), "dark", bd).position.set(0.06, Y0 + 0.11 + i * 0.045, 0.118 - i * 0.004);
  const hdl = [[-0.12, Y0 + 0.07, 0], [-0.2, Y0 + 0.09, 0], [-0.215, Y0 + 0.2, 0], [-0.2, Y0 + 0.31, 0], [-0.11, Y0 + 0.32, 0]];
  K.add("body", tube(hdl, 0.02, 40), "black", bd);
  const wM = K.mat("body", "clearPlastic", "water"); wM.color.set(0x5aa8ff); wM.opacity = 0.32; wM.depthWrite = false;
  const water = own(K, "body", new THREE.Mesh(lathe([[0, Y0 + 0.062], [0.13, Y0 + 0.062], [0.117, Y0 + 0.25], [0, Y0 + 0.25]], 48), wM), bd); water.renderOrder = 2;
  const bubbles = []; for (let i = 0; i < 22; i++) { const b = glow(bd, new THREE.SphereGeometry(0.005, 8, 6), 0xffffff, 0); b.userData = { a: Math.random() * TAU, r: Math.random() * 0.1, ph: Math.random() }; bubbles.push(b); }
  // heating element
  const el = K.group("element"); const e1 = K.add("element", new THREE.TorusGeometry(0.09, 0.008, 12, 72).rotateX(Math.PI / 2), "tungsten", el); e1.position.y = Y0 + 0.045; const elM = e1.material;
  K.add("element", cyl(0.125, 0.004, 64), "steel", el).position.y = Y0 + 0.058;
  for (const a of [0.2, -0.2]) K.add("element", cyl(0.006, 0.03, 12), "steel", el).position.set(Math.cos(Math.PI + a) * 0.09, Y0 + 0.03, Math.sin(Math.PI + a) * 0.09);
  // power base
  const bs = K.group("base");
  K.add("base", lathe([[0, 0], [0.15, 0], [0.155, 0.012], [0.145, 0.028], [0, 0.028]], 64), "black", bs);
  for (const r of [0.012, 0.024, 0.036]) K.add("base", new THREE.TorusGeometry(r, 0.003, 8, 48).rotateX(Math.PI / 2), "brass", bs).position.y = 0.03;
  K.add("base", cyl(0.006, 0.012, 16), "brass", bs).position.y = 0.034;
  K.add("base", tube([[0.15, 0.012, 0], [0.24, 0.01, 0.05], [0.33, 0.01, 0.15]], 0.008, 30), "black", bs);
  // steam tube inside handle
  const sm2 = K.group("steam"); const SP = [[-0.06, Y0 + 0.33, 0], [-0.12, Y0 + 0.33, 0], [-0.17, Y0 + 0.28, 0], [-0.18, Y0 + 0.15, 0], [-0.17, Y0 + 0.05, 0]];
  K.add("steam", tube(SP, 0.006, 40), "clearPlastic", sm2, "st");
  // bimetal thermostat
  const bm = K.group("bimetal"); const disc = new THREE.Group(); disc.position.set(-0.165, Y0 + 0.03, 0); bm.add(disc);
  K.add("bimetal", new THREE.SphereGeometry(0.022, 24, 8, 0, TAU, 0, 0.6).translate(0, -0.018, 0), "copper", disc).material.side = THREE.DoubleSide;
  const rod = K.add("bimetal", cyl(0.003, 0.06, 8), "steel", bm); rod.position.set(-0.185, Y0 + 0.07, 0);
  // lid
  const ld = K.group("lid"); const lid = new THREE.Group(); lid.position.set(-0.1, Y0 + 0.338, 0); ld.add(lid);
  K.add("lid", lathe([[0, 0.012], [0.1, 0.006], [0.106, 0.0], [0.0, 0.0]], 48), "black", lid).position.x = 0.1;
  K.add("lid", box(0.03, 0.012, 0.03), "dark", lid).position.set(0.04, 0.018, 0);
  // rocker switch
  const sw = K.group("switch"); const rk = new THREE.Group(); rk.position.set(-0.205, Y0 + 0.075, 0); sw.add(rk);
  K.add("switch", rbox(0.03, 0.016, 0.03, 0.006), "dark", rk).position.set(-0.012, 0, 0);
  const lampM = new THREE.MeshPhysicalMaterial({ color: 0x3a7bff, emissive: 0x3a7bff, emissiveIntensity: 0, roughness: 0.3 }); const lamp = own(K, "switch", new THREE.Mesh(new THREE.SphereGeometry(0.006, 12, 8), lampM), sw); lamp.position.set(-0.222, Y0 + 0.1, 0);
  const st = { pow: 0, heat: 0, steam: 0, snap: 0 };
  K.flow({ pts: [[0.33, 0.01, 0.15], [0.24, 0.01, 0.05], [0.04, 0.03, 0], [0.0, 0.04, 0], [-0.09, Y0 + 0.04, 0]], c0: 0xffd24a, n: 8, speed: 0.15, size: 0.016, active: () => st.pow });
  for (const s of [-1, 1]) K.flow({ pts: [[0, Y0 + 0.07, 0], [0, Y0 + 0.22, 0], [s * 0.08, Y0 + 0.23, 0.02], [s * 0.1, Y0 + 0.1, 0.02], [s * 0.03, Y0 + 0.075, 0]], c0: 0xff7a3a, c1: 0x5aa8ff, n: 9, speed: 0.1, size: 0.016, active: () => st.heat });
  K.flow({ pts: [[0, Y0 + 0.26, 0], [-0.06, Y0 + 0.33, 0], ...SP.slice(1)], c0: 0xeef4ff, c1: 0xc8d2e0, n: 8, speed: 0.18, size: 0.016, active: () => st.steam });
  K.flow({ pts: [[-0.185, Y0 + 0.04, 0.02], [-0.185, Y0 + 0.1, 0.02]], c0: 0x4dff9a, n: 3, speed: 0.1, size: 0.016, active: () => st.snap });
  const hud = makeKettleHud();
  const lb = [
    mkLabel7(K.root, "1 · 360° BASE", "#ffb030", 0.18, 0.10, 0.12, 0.26),
    mkLabel7(K.root, "2 · 1500W RING", "#ff6a3a", 0.0, Y0 + 0.16, 0.16, 0.28),
    mkLabel7(K.root, "3 · 100°C BOIL", "#ef4444", 0.0, Y0 + 0.36, 0.14, 0.26),
    mkLabel7(K.root, "4 · STEAM TUBE", "#38bdf8", -0.22, Y0 + 0.32, 0.10, 0.28),
    mkLabel7(K.root, "5 · BIMETAL DISC", "#f59e0b", -0.24, Y0 + 0.10, 0.12, 0.28),
    mkLabel7(K.root, "6 · CLICK! OFF", "#3ae07a", -0.24, Y0 + 0.16, 0.12, 0.28),
  ];
  const CAMS = [
    [[0.04, 0.16, 0], 1.05, [0.65, 0.35, 1.45]],
    [[0.0, 0.24, 0], 1.02, [0.45, 0.32, 1.50]],
    [[0.0, 0.28, 0], 1.02, [0.35, 0.35, 1.55]],
    [[-0.12, 0.28, 0], 1.00, [-0.55, 0.32, 1.45]],
    [[-0.14, 0.16, 0], 0.96, [-0.65, 0.28, 1.45]],
    [[-0.12, 0.22, 0], 1.06, [-0.55, 0.32, 1.50]],
  ];
  return { K, closeup: "bimetal", closeDir: [-1.2, 0.5, 2.6], steps: EK_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { body: [0, 0.18, 0], element: [0, 0.06, 0.25], base: [0, -0.2, 0], steam: [-0.2, 0.15, 0.15], bimetal: [-0.2, -0.06, 0.2], lid: [0, 0.42, 0], switch: [-0.25, 0.05, 0.1] },
    animate(t) {
      const p = ((t % EK_T) + EK_T) % EK_T, ph = stepIdx(EK_STEPS, p);
      const S = kettleState(p);
      rk.rotation.z = S.on ? -0.35 : 0.22;
      lampM.emissiveIntensity = S.on ? 2.5 : 0.05;
      const g = S.on ? S01(p / 6) : Math.max(0, 1 - S01((p - 30) / 3.5));
      setEm(elM, [1, 0.25 + 0.3 * g, 0.05], g * 2.4);
      const boil = ph >= 2 && ph <= 4 ? (ph === 2 ? S01((p - 12) / 4) : 1) : (ph === 5 ? 1 - S01((p - 30) / 3) : 0);
      for (const b of bubbles) { const u = (t * (0.3 + boil * 0.6) + b.userData.ph) % 1; b.position.set(Math.cos(b.userData.a) * b.userData.r, Y0 + 0.07 + u * 0.17, Math.sin(b.userData.a) * b.userData.r); b.material.opacity = boil * 0.7 * Math.sin(u * Math.PI); }
      disc.scale.y = S.snap ? -1 : 1; rod.position.y = Y0 + 0.07 + (S.snap ? 0.012 : 0);
      st.pow = ph === 0 ? 1 : 0;
      st.heat = ph === 1 || ph === 2 ? 1 : 0;
      st.steam = S.steam;
      st.snap = S.snap && ph >= 4 ? 1 : 0;
      fadeLb7(lb, ph); hud.draw(p);
    } };
}

// =============== Home gas stove ===============
export function buildGasStove() {
  const K = new Kit(); const BC = V(-0.06, 0.12, 0);
  const tp = K.group("top", K.root, true);
  K.add("top", box(0.74, 0.008, 0.46), "glass", tp, 0x3a4250).position.set(0, 0.12, 0);
  for (const s of [-1, 1]) { K.add("top", box(0.74, 0.11, 0.008), "glass", tp, 0xc9ced6).position.set(0, 0.06, s * 0.23); K.add("top", box(0.008, 0.11, 0.46), "glass", tp, 0xc9ced6).position.set(s * 0.37, 0.06, 0); }
  K.add("top", box(0.74, 0.006, 0.46), "glass", tp, 0xc9ced6).position.set(0, 0.003, 0);
  // manifold
  const mf = K.group("manifold");
  K.add("manifold", tube([[0.45, 0.06, 0.15], [0.3, 0.06, 0.15], [0.24, 0.06, 0.15]], 0.011, 20), "brass", mf);
  K.add("manifold", cyl(0.016, 0.04, 20).rotateZ(Math.PI / 2), "brass", mf).position.set(0.44, 0.06, 0.15);
  // knob + needle valve + solenoid safety valve
  const kn = K.group("knob"); const knob = new THREE.Group(); knob.position.set(0.24, 0.06, 0.245); kn.add(knob);
  K.add("knob", cyl(0.034, 0.03, 32).rotateX(Math.PI / 2), "steel", knob); K.add("knob", box(0.012, 0.05, 0.016), "dark", knob).position.z = 0.016;
  const vb = K.add("knob", box(0.05, 0.04, 0.06), "brass", kn); vb.position.set(0.24, 0.06, 0.18);
  const needle = K.add("knob", cyl(0.004, 0.05, 10).rotateX(Math.PI / 2), "steel", kn); needle.position.set(0.24, 0.06, 0.16);
  K.add("knob", tube([[0.24, 0.06, 0.15], [0.2, 0.06, 0.05], [0.12, 0.065, 0.0], [0.09, 0.065, 0.0]], 0.006, 30), "copper", kn);
  // safety: thermocouple + electromagnetic valve
  const sf = K.group("safety");
  const sol = K.add("safety", cyl(0.018, 0.04, 24).rotateX(Math.PI / 2), "copper", sf); sol.position.set(0.24, 0.06, 0.125);
  const tcPos = V(BC.x + 0.1, BC.y + 0.03, 0.05); const probe = K.add("safety", cyl(0.0035, 0.06, 10), "steel", sf); probe.position.set(tcPos.x, tcPos.y, tcPos.z); const prM = K.mat("safety", "steel"); 
  K.add("safety", tube([[tcPos.x, tcPos.y - 0.03, tcPos.z], [tcPos.x + 0.03, 0.07, 0.06], [0.18, 0.06, 0.1], [0.24, 0.06, 0.105]], 0.0025, 40), "copper", sf);
  const tipM = new THREE.MeshPhysicalMaterial({ color: 0x9aa2ad, metalness: 1, roughness: 0.35, emissive: 0xff4a1a, emissiveIntensity: 0 }); const tip = own(K, "safety", new THREE.Mesh(cyl(0.005, 0.016, 12), tipM), sf); tip.position.set(tcPos.x, tcPos.y + 0.03, tcPos.z);
  // igniter module
  const ig = K.group("igniter");
  K.add("igniter", rbox(0.09, 0.05, 0.04, 0.008), "white", ig).position.set(0.2, 0.04, -0.1);
  K.add("igniter", cyl(0.012, 0.05, 20).rotateZ(Math.PI / 2), "orange", ig, "bat").position.set(0.2, 0.072, -0.1); K.mat("igniter", "orange", "bat").color.set(0x2a5fc8);
  K.add("igniter", tube([[0.16, 0.04, -0.1], [0.05, 0.06, -0.08], [BC.x - 0.03, 0.1, -0.045], [BC.x - 0.03, BC.y + 0.02, -0.045]], 0.002, 40), "red", ig);
  K.add("igniter", cyl(0.0025, 0.03, 8), "steel", ig).position.set(BC.x - 0.03, BC.y + 0.03, -0.045);
  const spark = glow(ig, tube([[BC.x - 0.03, BC.y + 0.045, -0.045], [BC.x - 0.025, BC.y + 0.05, -0.038], [BC.x - 0.028, BC.y + 0.047, -0.03], [BC.x - 0.02, BC.y + 0.05, -0.025]], 0.002, 16), 0xd8f0ff, 0);
  // venturi mixing tube + damper
  const vn = K.group("venturi");
  K.add("venturi", cyl(0.005, 0.02, 12).rotateZ(Math.PI / 2), "brass", vn).position.set(0.085, 0.065, 0);
  K.add("venturi", lathe([[0.018, 0], [0.01, 0.05], [0.013, 0.12], [0.02, 0.16]], 32).rotateZ(Math.PI / 2), "brass", vn).position.set(0.07, 0.065, 0);
  const damper = K.add("venturi", cyl(0.022, 0.025, 24, 0.022, true).rotateZ(Math.PI / 2), "steel", vn); damper.position.set(0.06, 0.065, 0);
  K.add("venturi", tube([[-0.09, 0.065, 0], [BC.x, 0.065, 0], [BC.x, 0.1, 0]], 0.02, 20), "brass", vn);
  // dual-ring brass burner
  const bn = K.group("burner"); const BY = BC.y + 0.006;
  K.add("burner", lathe([[0.03, -0.02], [0.085, -0.012], [0.09, 0.012], [0.07, 0.016], [0.055, 0.004], [0.045, 0.016], [0.03, 0.012]], 64), "brass", bn).position.set(BC.x, BY, 0);
  K.add("burner", cyl(0.032, 0.01, 48), "dark", bn).position.set(BC.x, BY + 0.018, 0);
  for (const [r, n] of [[0.088, 36], [0.033, 14]]) for (let i = 0; i < n; i++) { const a = (i / n) * TAU; const sl = K.add("burner", box(0.005, 0.006, 0.0025), "black", bn); sl.position.set(BC.x + Math.cos(a) * r, BY + 0.008 + (r < 0.05 ? 0.012 : 0), Math.sin(a) * r); sl.rotation.y = -a; }
  // grate
  const gr = K.group("grate");
  K.add("grate", new THREE.TorusGeometry(0.16, 0.007, 8, 64).rotateX(Math.PI / 2), "black", gr).position.set(BC.x, BY + 0.05, 0);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; const p = K.add("grate", box(0.09, 0.012, 0.012), "black", gr); p.position.set(BC.x + Math.cos(a) * 0.14, BY + 0.056, Math.sin(a) * 0.14); p.rotation.y = -a; const leg = K.add("grate", box(0.012, 0.05, 0.012), "black", gr); leg.position.set(BC.x + Math.cos(a) * 0.17, BY + 0.025, Math.sin(a) * 0.17); }
  // pot
  const pt = K.group("pot"); const potM = K.mat("pot", "steel"); potM.side = THREE.DoubleSide;
  own(K, "pot", new THREE.Mesh(cutLathe([[0, 0], [0.13, 0], [0.135, 0.006], [0.135, 0.13], [0.128, 0.13], [0.128, 0.008], [0, 0.008]]), potM), pt).position.set(BC.x, BY + 0.064, 0);
  const wM = K.mat("pot", "clearPlastic", "w"); wM.color.set(0x5aa8ff); wM.opacity = 0.4; wM.side = THREE.DoubleSide;
  const water = own(K, "pot", new THREE.Mesh(cutLathe([[0, 0.01], [0.127, 0.01], [0.127, 0.11], [0, 0.11]]), wM), pt); water.position.set(BC.x, BY + 0.064, 0);
  const drops = []; for (let i = 0; i < 10; i++) { const d = glow(pt, new THREE.SphereGeometry(0.006, 8, 6), 0x5aa8ff, 0); d.userData.a = (i / 10) * Math.PI - 0.2; drops.push(d); }
  const flO = flame(bn, 0.09, 36, BY + 0.012, BC.x, 0), flI = flame(bn, 0.035, 14, BY + 0.024, BC.x, 0, -0.35, 0.8);
  const st = { gas: 0, air: 0, spark: 0, tc: 0, cut: 0 };
  K.flow({ pts: [[0.45, 0.06, 0.15], [0.26, 0.06, 0.15], [0.24, 0.06, 0.15], [0.2, 0.06, 0.05], [0.12, 0.065, 0.0], [0.07, 0.065, 0], [-0.09, 0.065, 0], [BC.x, 0.08, 0], [BC.x + 0.06, BY + 0.01, 0]], c0: 0xffd24a, c1: 0x7ab8ff, n: 16, speed: 0.12, size: 0.016, active: () => st.gas });
  for (const s of [-1, 1]) K.flow({ pts: [[0.06, 0.065, s * 0.08], [0.06, 0.065, s * 0.02]], c0: 0x9fd8ff, n: 3, speed: 0.1, size: 0.016, active: () => st.air });
  K.flow({ pts: [[0.16, 0.04, -0.1], [0.05, 0.06, -0.08], [BC.x - 0.03, 0.1, -0.045], [BC.x - 0.03, BC.y + 0.04, -0.045]], c0: 0xd8f0ff, n: 6, speed: 0.4, size: 0.014, active: () => st.spark });
  K.flow({ pts: [[tcPos.x, tcPos.y - 0.03, tcPos.z], [tcPos.x + 0.03, 0.07, 0.06], [0.18, 0.06, 0.1], [0.24, 0.06, 0.105]], c0: 0x4dff9a, n: 5, speed: 0.1, size: 0.014, active: () => st.tc });
  K.flow({ pts: [[0.24, 0.1, 0.125], [0.24, 0.07, 0.125]], c0: 0xff4a2a, n: 3, speed: 0.08, size: 0.02, active: () => st.cut });
  const hud = makeGasStoveHud();
  const lb = [
    mkLabel7(K.root, "1 · NEEDLE VALVE", "#f59e0b", 0.22, 0.22, 0.20, 0.28),
    mkLabel7(K.root, "2 · ORIFICE JET", "#ffb030", 0.14, 0.22, 0.08, 0.28),
    mkLabel7(K.root, "3 · VENTURI AIR", "#38bdf8", 0.04, 0.22, 0.04, 0.28),
    mkLabel7(K.root, "4 · BURNER MIX", "#60a5fa", BC.x, 0.30, 0.02, 0.28),
    mkLabel7(K.root, "5 · BLUE FLAME", "#3b82f6", BC.x, 0.34, 0.04, 0.28),
    mkLabel7(K.root, "6 · THERMOCOUPLE", "#ef4444", 0.20, 0.28, 0.14, 0.30),
  ];
  const CAMS = [
    [[0.16, 0.10, 0.14], 1.05, [0.55, 0.55, 1.35]],
    [[0.10, 0.10, 0.06], 1.02, [0.45, 0.55, 1.35]],
    [[0.02, 0.10, 0.02], 1.02, [0.35, 0.60, 1.35]],
    [[-0.04, 0.14, 0.0], 1.05, [0.25, 0.55, 1.40]],
    [[-0.04, 0.16, 0.0], 1.08, [0.25, 0.50, 1.45]],
    [[0.14, 0.14, 0.10], 1.08, [0.55, 0.52, 1.35]],
  ];
  return { K, closeup: "safety", closeDir: [1.4, 0.9, 2.0], steps: GS_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { top: [0, -0.3, 0], manifold: [0.3, -0.1, 0.15], knob: [0.12, 0, 0.3], safety: [0.15, 0.15, 0.25], igniter: [0.2, -0.05, -0.3], venturi: [0, -0.15, 0.15], burner: [0, 0.18, 0], grate: [0, 0.32, 0], pot: [0, 0.55, 0] },
    animate(t) {
      const p = ((t % GS_T) + GS_T) % GS_T, ph = stepIdx(GS_STEPS, p);
      const S = gasStoveState(p);
      const kang = S.cut ? 0 : lerp(0, 1.6, S.gas);
      knob.rotation.z = -kang; knob.position.z = 0.245 - (ph === 0 || ph === 4 ? 0.008 : 0);
      needle.position.z = 0.16 - kang * 0.005; damper.rotation.x = t * 0.3;
      const sparkOn = S.spark && (t * 6) % 1 < 0.35; spark.material.opacity = sparkOn ? 0.95 : 0;
      const boil = ph === 5 && p < 33 ? S01((p - 30) / 1.5) : 0;
      setFlames(flO, t, S.flame); setFlames(flI, t, S.flame);
      tipM.emissiveIntensity = (S.mv / 28) * 1.6;
      for (const d of drops) { const u = ((t * 0.9 + d.userData.a) % 1); const a = d.userData.a; d.position.set(BC.x + Math.cos(a) * (0.138 + u * 0.01), BY + 0.19 - u * 0.15, Math.sin(a) * (0.138 + u * 0.01)); d.material.opacity = boil * 0.8; }
      st.gas = S.gas > 0.1 ? 1 : 0;
      st.air = S.air > 0.1 ? 1 : 0;
      st.spark = sparkOn ? 1 : 0;
      st.tc = S.mv > 8 ? 1 : 0;
      st.cut = S.cut;
      fadeLb7(lb, ph); hud.draw(p);
    } };
}

// =============== Compressor dehumidifier ===============
export function buildDehumidifier() {
  const K = new Kit(); const W = 0.36, H = 0.64, D = 0.28;
  const ch = K.group("chassis", K.root, true);
  K.add("chassis", rbox(W, H, D, 0.04), "glass", ch, 0xe6edf5).position.set(0, H / 2, 0);
  for (let i = 0; i < 8; i++) K.add("chassis", box(0.24, 0.006, 0.02), "dark", ch).position.set(0, H + 0.004, -0.08 + i * 0.022);
  K.add("chassis", rbox(0.12, 0.03, 0.006, 0.01), "dark", ch).position.set(0, H - 0.06, D / 2 + 0.003);
  for (let i = 0; i < 4; i++) K.add("chassis", cyl(0.016, 0.014, 16), "black", ch).position.set(i % 2 ? 0.14 : -0.14, 0.006, i < 2 ? 0.1 : -0.1);
  // filter
  const fl = K.group("filter"); const fM = K.mat("filter", "wire", "mesh");
  K.add("filter", box(0.3, 0.32, 0.006), "dark", fl).position.set(0, 0.4, -D / 2 + 0.01);
  for (let i = 0; i < 12; i++) K.add("filter", box(0.29, 0.0015, 0.008), "steel", fl).position.set(0, 0.25 + i * 0.027, -D / 2 + 0.012);
  // evaporator (cold) + condenser (warm)
  const ev = K.group("evaporator"); const evM = K.mat("evaporator", "steel", "ev"); evM.color.set(0xb8d8f8);
  const eb = finBlock(K, "evaporator", ev, { w: 0.28, h: 0.28, d: 0.03, n: 26, tubes: 4, arg: "ev" }); eb.position.set(0, 0.4, -0.075);
  const cd = K.group("condenser"); const cdM = K.mat("condenser", "steel", "cd"); cdM.color.set(0xe8cdb0);
  const cb = finBlock(K, "condenser", cd, { w: 0.28, h: 0.28, d: 0.03, n: 26, tubes: 4, arg: "cd" }); cb.position.set(0, 0.4, -0.025);
  K.add("evaporator", box(0.3, 0.012, 0.08), "steel", ev).position.set(0, 0.245, -0.06);
  const drops = []; for (let i = 0; i < 18; i++) { const d = glow(ev, new THREE.SphereGeometry(0.0055, 8, 6), 0x5aa8ff, 0); d.userData = { x: -0.13 + (i % 9) * 0.033, ph: Math.random() }; drops.push(d); }
  // fan (top centrifugal)
  const fn = K.group("fan"); const wheel = new THREE.Group(); wheel.position.set(0, 0.57, 0.0); fn.add(wheel);
  for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; const b = K.add("fan", box(0.028, 0.05, 0.003), "white", wheel); b.position.set(Math.cos(a) * 0.055, 0, Math.sin(a) * 0.055); b.rotation.y = -a + 0.5; }
  K.add("fan", cyl(0.07, 0.004, 40), "white", wheel).position.y = -0.026; K.add("fan", cyl(0.025, 0.04, 24), "dark", fn).position.set(0, 0.6, 0);
  // compressor + capillary
  const cp = K.group("compressor"); const cpG = new THREE.Group(); cpG.position.set(-0.07, 0.11, -0.07); cp.add(cpG);
  K.add("compressor", lathe([[0, -0.05], [0.045, -0.048], [0.05, -0.03], [0.05, 0.03], [0.04, 0.05], [0, 0.055]], 40), "black", cpG);
  K.add("compressor", helix(0.014, 0.05, 6, 0.002), "copper", cp).position.set(0.09, 0.12, -0.08);
  K.add("compressor", tube([[-0.07, 0.165, -0.07], [-0.1, 0.22, -0.05], [-0.15, 0.3, -0.025]], 0.004, 30), "copper", cp);
  K.add("compressor", tube([[0.15, 0.3, -0.025], [0.12, 0.2, -0.05], [0.09, 0.17, -0.08]], 0.004, 30), "copper", cp);
  K.add("compressor", tube([[0.09, 0.12, -0.08], [0.15, 0.2, -0.075], [0.15, 0.3, -0.075]], 0.003, 30), "copper", cp);
  // tank + float + micro-switch
  const tk = K.group("tank"); const tkM = K.mat("tank", "clearPlastic", "tk"); tkM.color.set(0xdfe9f5); tkM.opacity = 0.35;
  K.add("tank", rbox(0.3, 0.17, 0.1, 0.012), "clearPlastic", tk, "tk").position.set(0, 0.105, 0.075);
  const wM = K.mat("tank", "clearPlastic", "w"); wM.color.set(0x3a8cff); wM.opacity = 0.5;
  const water = K.add("tank", box(0.28, 1, 0.085), "clearPlastic", tk, "w");
  const flt = K.group("float"); const arm = new THREE.Group(); arm.position.set(0.12, 0.19, 0.03); flt.add(arm);
  K.add("float", box(0.004, 0.004, 0.06), "dark", arm).position.z = 0.03;
  K.add("float", new THREE.SphereGeometry(0.014, 16, 12), "white", arm).position.z = 0.065;
  const msw = K.add("float", box(0.03, 0.018, 0.02), "black", flt); msw.position.set(0.12, 0.205, 0.02);
  const lever = K.add("float", box(0.004, 0.012, 0.004), "red", flt); lever.position.set(0.12, 0.196, 0.032);
  const st = { inn: 0, cond: 0, warm: 0, full: 0 };
  for (const x of [-0.08, 0.08]) { K.flow({ pts: [[x, 0.4, -0.36], [x, 0.4, -0.15], [x, 0.4, -0.09]], c0: 0xb06aff, c1: 0x8a9aff, n: 5, speed: 0.15, size: 0.022, active: () => st.inn });
    K.flow({ pts: [[x, 0.4, -0.06], [x, 0.4, -0.01], [x * 0.5, 0.5, 0.02], [x * 0.3, 0.57, 0.0], [x * 0.5, 0.66, -0.02], [x * 0.7, 0.85, -0.02]], c0: 0x38d8ff, c1: 0xffb070, n: 8, speed: 0.15, size: 0.022, active: () => st.warm }); }
  K.flow({ pts: [[-0.05, 0.12, -0.07], [-0.1, 0.22, -0.05], [-0.13, 0.35, -0.025], [0.13, 0.35, -0.025]], c0: 0xff4a2a, n: 6, speed: 0.12, size: 0.016, active: () => st.warm });
  K.flow({ pts: [[0.09, 0.15, -0.08], [0.15, 0.25, -0.075], [-0.13, 0.42, -0.075]], c0: 0x38d8ff, n: 6, speed: 0.12, size: 0.016, active: () => st.cond });
  K.flow({ pts: [[0.12, 0.23, 0.03], [0.12, 0.205, 0.03]], c0: 0xff4a2a, n: 2, speed: 0.06, size: 0.016, active: () => st.full });
  const hud = makeDehumidifierHud();
  const lb = [
    mkLabel7(K.root, "1 · 80% RH IN", "#a855f7", 0, 0.54, -0.26, 0.28),
    mkLabel7(K.root, "2 · COLD COIL 7°C", "#38bdf8", 0, 0.56, -0.10, 0.30),
    mkLabel7(K.root, "3 · DEW CONDENSE", "#60a5fa", 0, 0.44, -0.06, 0.30),
    mkLabel7(K.root, "4 · DRIP TO TANK", "#3b82f6", 0, 0.24, 0.14, 0.28),
    mkLabel7(K.root, "5 · WARM 45% RH", "#fb923c", 0, 0.78, 0.0, 0.30),
    mkLabel7(K.root, "6 · FLOAT SHUTOFF", "#ef4444", 0.14, 0.28, 0.18, 0.30),
  ];
  const CAMS = [
    [[0, 0.42, -0.10], 1.15, [0.85, 0.45, -1.45]],
    [[0, 0.40, -0.06], 1.05, [1.10, 0.40, -1.30]],
    [[0, 0.36, -0.05], 1.00, [1.15, 0.35, 1.15]],
    [[0, 0.18, 0.06], 1.02, [0.85, 0.35, 1.35]],
    [[0, 0.50, 0.0], 1.18, [0.95, 0.55, 1.35]],
    [[0.08, 0.20, 0.08], 0.95, [0.90, 0.32, 1.25]],
  ];
  return { K, closeup: "evaporator", closeDir: [1.2, 0.6, -2.2], steps: DH_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { chassis: [0, 0.1, 0.45], filter: [0, 0, -0.35], evaporator: [0, 0.05, -0.2], condenser: [0, 0.05, -0.05], fan: [0, 0.3, 0], compressor: [-0.25, -0.05, -0.15], tank: [0, -0.1, 0.3], float: [0.25, 0, 0.3] },
    animate(t) {
      const p = ((t % DH_T) + DH_T) % DH_T, ph = stepIdx(DH_STEPS, p);
      const S = dehumidifierState(p);
      wheel.rotation.y = S.run ? -t * 12 : 0;
      cpG.position.x = -0.07 + (S.run ? Math.sin(t * 70) * 0.0007 : 0);
      water.scale.y = 0.16 * S.tank; water.position.set(0, 0.022 + water.scale.y / 2, 0.075);
      arm.rotation.x = -lerp(0.35, -0.15, S.tank); lever.position.y = 0.196 + (S.full ? 0.006 : 0);
      for (const d of drops) { const u = (t * 0.45 + d.userData.ph) % 1; d.position.set(d.userData.x, 0.52 - u * 0.27, -0.06); d.material.opacity = S.drip ? 0.9 * Math.sin(u * Math.PI) : 0; }
      st.inn = S.run && (ph <= 1 || ph === 4) ? 1 : 0;
      st.cond = S.cond;
      st.warm = S.warm;
      st.full = S.full;
      setEm(evM, [0.3, 0.6, 1], S.cond ? 0.25 : 0);
      setEm(cdM, [1, 0.4, 0.1], S.warm ? 0.3 : 0);
      fadeLb7(lb, ph); hud.draw(p);
    } };
}
