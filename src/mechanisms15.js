import * as THREE from "three";
import { Kit, thread, bar, gear, helix, spiral, lathe, cyl, box, tube, rbox, extrude, sm, lerp, clamp, TAU } from "./mechanisms.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const S01 = (x) => sm(clamp(x, 0, 1));
function glowMat(c, o = 0.5) { return new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }); }
function glow(parent, geo, c, o) { const m = new THREE.Mesh(geo, glowMat(c, o)); m.renderOrder = 30; m.raycast = () => {}; parent.add(m); return m; }
function setEm(mat, color, k) { if (mat.userData.hl) return; mat.emissive.setRGB(color[0], color[1], color[2]); mat.emissiveIntensity = k; }
function own(K, id, mesh, parent) { mesh.userData.part = id; if (!K.parts[id]) K.group(id); (parent || K.group(id)).add(mesh); K.parts[id].meshes.push(mesh); return mesh; }
function label(parent, text, color, pos, w = 0.16) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 96; const g = c.getContext("2d");
  g.fillStyle = "rgba(10,16,28,0.8)"; g.strokeStyle = color; g.lineWidth = 6; g.beginPath(); g.roundRect(4, 4, 248, 88, 22); g.fill(); g.stroke();
  g.fillStyle = color; let fs = 46; g.font = "bold 46px system-ui, sans-serif"; while (g.measureText(text).width > 226 && fs > 20) { fs -= 2; g.font = "bold " + fs + "px system-ui, sans-serif"; } g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 128, 50);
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


// ---- extra helpers (v6A) ----
function inst(K, id, geo, key, parent, list, arg) { const m = new THREE.InstancedMesh(geo, K.mat(id, key, arg), list.length); const o = new THREE.Object3D();
  list.forEach((p, i) => { o.position.set(p[0], p[1], p[2]); o.rotation.set(p[3] || 0, p[4] || 0, p[5] || 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
  m.instanceMatrix.needsUpdate = true; return own(K, id, m, parent); }
const wavePts = (a, b, amp, n, axis = "y") => { const out = []; for (let i = 0; i <= n; i++) { const t = i / n; const p = [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; const s = Math.sin(t * n * 0.5 * Math.PI) * amp; if (axis === "y") p[1] += s; else p[2] += s; out.push(p); } return out; };
const spiralPts = (r, y0, y1, turns, n = 40, x0 = 0, z0 = 0, dir = 1) => { const out = []; for (let i = 0; i <= n; i++) { const t = i / n, a = dir * t * turns * TAU; out.push([x0 + Math.cos(a) * r, lerp(y0, y1, t), z0 + Math.sin(a) * r]); } return out; };
function cutLatheX(pts, seg = 64) { const g = cutLathe(pts, seg); g.rotateZ(-Math.PI / 2); return g; }


function stripeTex(c1 = "#2a3a5a", c2 = "#3a4c70") { const c = document.createElement("canvas"); c.width = 64; c.height = 64; const g = c.getContext("2d"); g.fillStyle = c1; g.fillRect(0, 0, 64, 64); g.fillStyle = c2; for (let i = 0; i < 8; i++) g.fillRect(0, i * 8, 64, 4); g.strokeStyle = "rgba(255,255,255,0.15)"; for (let i = 0; i < 64; i += 6) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 64); g.stroke(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; }
const zig = (a, b, n, amp) => { const out = [a]; for (let i = 1; i < n; i++) { const u = i / n; out.push([lerp(a[0], b[0], u) + (Math.random() - 0.5) * amp, lerp(a[1], b[1], u) + (Math.random() - 0.5) * amp, lerp(a[2], b[2], u) + (Math.random() - 0.5) * amp]); } out.push(b); return out; };

function lcdPanel(K, id, parent, w, h, draw, cw = 512, ch = 384) {
  const c = document.createElement("canvas"); c.width = cw; c.height = ch; const g = c.getContext("2d"); const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }); const mesh = own(K, id, new THREE.Mesh(new THREE.PlaneGeometry(w, h), m), parent);
  let key = ""; const set = (s) => { const k = JSON.stringify(s); if (k === key) return; key = k; g.clearRect(0, 0, cw, ch); draw(g, cw, ch, s); tex.needsUpdate = true; }; return { mesh, set };
}
const FONT = (px, w = "bold") => w + " " + px + "px 'DejaVu Sans Mono', 'Consolas', ui-monospace, monospace";
function heart(g, x, y, s) { g.beginPath(); g.moveTo(x, y + s * 0.35); g.bezierCurveTo(x - s, y - s * 0.4, x - s * 0.4, y - s, x, y - s * 0.35); g.bezierCurveTo(x + s * 0.4, y - s, x + s, y - s * 0.4, x, y + s * 0.35); g.fill(); }
function dropIcon(g, x, y, s) { g.beginPath(); g.moveTo(x, y - s); g.bezierCurveTo(x + s * 0.9, y, x + s * 0.7, y + s * 0.8, x, y + s * 0.8); g.bezierCurveTo(x - s * 0.7, y + s * 0.8, x - s * 0.9, y, x, y - s); g.fill(); }
const LCD_BG = "#c9dcc4", LCD_INK = "#16241a";

// =============== Digital blood pressure monitor ===============
export function buildBloodPressureMonitor() {
  const K = new Kit(); const AX = -0.13, AY = 0.1;
  const ar = K.group("arm"); const sk = K.mat("arm", "clearPlastic", "s"); sk.color.set(0xf2b89a); sk.opacity = 0.32; sk.side = THREE.DoubleSide;
  own(K, "arm", new THREE.Mesh(cutLatheX([[0, -0.14], [0.058, -0.14], [0.064, 0], [0.06, 0.14], [0, 0.14]], 64), sk), ar).position.set(AX, AY, 0);
  K.add("arm", cyl(0.014, 0.28, 20).rotateZ(Math.PI / 2), "white", ar).position.set(AX, AY - 0.012, -0.012);
  const mu = K.mat("arm", "clearPlastic", "m"); mu.color.set(0xc05050); mu.opacity = 0.18; own(K, "arm", new THREE.Mesh(cyl(0.045, 0.27, 32).rotateZ(Math.PI / 2), mu), ar).position.set(AX, AY - 0.005, -0.012);
  const aG = new THREE.Group(); aG.position.set(AX, AY + 0.024, 0.026); ar.add(aG); K.add("arm", cyl(0.0095, 0.29, 24).rotateZ(Math.PI / 2), "red", aG, "a"); K.mat("arm", "red", "a").color.set(0xd01828);
  const aGlow = glow(aG, cyl(0.013, 0.29, 20).rotateZ(Math.PI / 2), 0xff3040, 0);
  const cf = K.group("cuff"); const cM = K.mat("cuff", "clearPlastic", "c"); cM.color.set(0x3a5a9a); cM.opacity = 0.42; cM.side = THREE.DoubleSide;
  own(K, "cuff", new THREE.Mesh(cutLatheX([[0.078, -0.085], [0.094, -0.085], [0.096, 0.0], [0.094, 0.085], [0.078, 0.085], [0.078, -0.085]], 64), cM), cf).position.set(AX, AY, 0);
  const bM = K.mat("cuff", "clearPlastic", "b"); bM.color.set(0x8fd0ff); bM.opacity = 0.5; bM.side = THREE.DoubleSide; const bG = new THREE.Group(); bG.position.set(AX, AY, 0); cf.add(bG);
  own(K, "cuff", new THREE.Mesh(cutLatheX([[0.07, -0.072], [0.077, -0.072], [0.077, 0.072], [0.07, 0.072], [0.07, -0.072]], 64), bM), bG);
  const MG = new THREE.Group(); MG.position.set(0.15, 0, 0.0); MG.rotation.y = 0.42; MG.scale.setScalar(1.3); K.root.add(MG); MG.updateMatrixWorld(true);
  const pE = MG.localToWorld(V(-0.1, 0.04, 0.02)); const tubePts = [[AX + 0.03, AY + 0.096, 0.02], [AX + 0.05, AY + 0.15, 0.03], [-0.01, 0.16, 0.06], [pE.x - 0.05, 0.08, pE.z + 0.03], [pE.x, pE.y, pE.z]];
  K.add("cuff", tube(tubePts, 0.0048, 64), "white", cf, "t"); K.mat("cuff", "white", "t").color.set(0xb8c0cc);
  const hs = K.group("housing", MG, true); K.add("housing", rbox(0.2, 0.07, 0.16, 0.02), "glass", hs, 0xdfe8f4).position.set(0, 0.035, 0);
  for (const x of [-0.04, 0.04]) K.add("housing", cyl(0.007, 0.004, 20), "blue", hs).position.set(x, 0.071, 0.06);
  const pb = K.group("pcb", MG); K.add("pcb", box(0.18, 0.004, 0.14), "white", pb, "g").position.set(0, 0.006, 0); K.mat("pcb", "white", "g").color.set(0x1a7a40);
  K.add("pcb", box(0.026, 0.004, 0.026), "black", pb).position.set(0.03, 0.01, 0.035); for (let i = 0; i < 4; i++) K.add("pcb", box(0.008, 0.003, 0.005), "black", pb).position.set(-0.02 + i * 0.012, 0.0095, 0.05);
  K.add("pcb", cyl(0.006, 0.012, 16), "dark", pb).position.set(0.07, 0.014, 0.04);
  const pu = K.group("pump", MG); const PX = -0.055; K.add("pump", cyl(0.014, 0.032, 24).rotateZ(Math.PI / 2), "dark", pu).position.set(PX, 0.03, -0.025);
  K.add("pump", cyl(0.018, 0.014, 32).rotateZ(Math.PI / 2), "white", pu).position.set(PX + 0.023, 0.03, -0.025); const dia = K.add("pump", cyl(0.015, 0.003, 32).rotateZ(Math.PI / 2), "black", pu); dia.position.set(PX + 0.032, 0.03, -0.025);
  K.add("pump", tube([[PX + 0.03, 0.045, -0.025], [PX - 0.01, 0.05, 0.0], [-0.1, 0.04, 0.02]], 0.003, 24), "white", pu, "h"); K.mat("pump", "white", "h").color.set(0xb8c0cc);
  const va = K.group("valve", MG); const vX = 0.005; K.add("valve", cyl(0.011, 0.026, 24).rotateZ(Math.PI / 2), "copper", va).position.set(vX, 0.03, -0.03);
  const plg = K.add("valve", cyl(0.0042, 0.04, 12).rotateZ(Math.PI / 2), "steel", va); plg.position.set(vX, 0.03, -0.03); K.add("valve", cyl(0.005, 0.012, 12), "white", va).position.set(vX + 0.018, 0.04, -0.03);
  const vGlow = glow(va, new THREE.SphereGeometry(0.008, 12, 8), 0x9fe0ff, 0); vGlow.position.set(vX + 0.018, 0.05, -0.03);
  const se = K.group("sensor", MG); const sX = 0.055; K.add("sensor", box(0.018, 0.008, 0.018), "black", se).position.set(sX, 0.012, -0.025); K.add("sensor", cyl(0.0032, 0.016, 12), "steel", se).position.set(sX, 0.022, -0.025);
  K.add("sensor", box(0.008, 0.0012, 0.008), "brass", se).position.set(sX, 0.0168, -0.025);
  K.add("sensor", tube([[sX, 0.03, -0.025], [sX - 0.02, 0.05, -0.01], [vX, 0.045, -0.03]], 0.0025, 20), "white", se, "h"); K.mat("sensor", "white", "h").color.set(0xb8c0cc);
  const sGlow = glow(se, new THREE.SphereGeometry(0.013, 14, 10), 0x3ae07a, 0); sGlow.position.set(sX, 0.014, -0.025);
  const lc = K.group("lcd", MG); const LG = new THREE.Group(); LG.position.set(0, 0.11, 0.035); LG.rotation.set(-0.36, 0.14, 0, "YXZ"); lc.add(LG);
  K.add("lcd", rbox(0.17, 0.115, 0.014, 0.012), "white", LG, "z").position.z = -0.008; K.add("lcd", box(0.06, 0.05, 0.03), "white", lc, "z").position.set(0, 0.075, 0.025);
  const L1 = lcdPanel(K, "lcd", LG, 0.15, 0.095, (g, w, h, s) => {
    g.fillStyle = LCD_BG; g.fillRect(0, 0, w, h); g.fillStyle = LCD_INK; g.textBaseline = "alphabetic";
    if (s.m === "res") { const rows = [["SYS", s.sys, "mmHg"], ["DIA", s.dia, "mmHg"], ["PUL", s.pul, "/min"]];
      rows.forEach((r, i) => { const y = 112 + i * 112; g.font = FONT(34); g.textAlign = "left"; g.fillText(r[0], 22, y - 40); g.font = FONT(22, "normal"); g.fillText(r[2], 22, y - 10); g.font = FONT(104); g.textAlign = "right"; g.fillText(String(r[1]), w - 70, y); });
      heart(g, w - 36, 330, 20);
    } else { g.font = FONT(30); g.textAlign = "left"; g.fillText(s.m === "inf" ? "INFLATING" : "MEASURING", 22, 52); g.font = FONT(170); g.textAlign = "right"; g.fillText(String(s.p), w - 30, 250); g.font = FONT(30, "normal"); g.fillText("mmHg", w - 30, 300); if (s.b) heart(g, 60, 320, 26); g.fillRect(22, 352, Math.max(4, (w - 44) * s.p / 180), 14); }
    g.strokeStyle = "rgba(22,36,26,0.25)"; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12);
  }); L1.mesh.position.z = 0.0065;
  const st = { inf: 0, rel: 0, osc: 0, res: 0 }; let p = 0;
  K.flow({ pts: [...tubePts].reverse(), c0: 0x3a8aff, n: 8, speed: 0.12, size: 0.012, active: () => st.inf });
  K.flow({ pts: [[vX + 0.018, 0.05, -0.03], [vX + 0.018, 0.12, -0.03]], parent: MG, c0: 0x9fe0ff, n: 4, speed: 0.06, size: 0.01, active: () => st.rel || st.osc });
  K.flow({ pts: tubePts, c0: 0x3ae07a, n: 6, speed: 0.16, size: 0.012, active: () => st.osc });
  const lb = { i: label(K.root, "INFLATE", "#3a8aff", V(-0.05, 0.25, 0.06), 0.13), d: label(K.root, "DEFLATE", "#2aa0d0", V(0.12, 0.2, -0.06), 0.13), w: label(K.root, "PULSE WAVE", "#2ab85a", V(AX, AY + 0.15, 0.08), 0.16), r: label(K.root, "SYS 106 / DIA 67", "#e0405a", V(0.2, 0.26, 0.08), 0.2) };
  return { K, closeup: "valve", closeDir: [0.7, 0.9, 2.0], steps: [[0, 3], [3, 6], [6, 9], [9, 12]],
    explode: { arm: [-0.08, 0, 0], cuff: [-0.04, 0.1, 0.08], housing: [0.06, 0.16, 0], pcb: [0.05, -0.08, 0], pump: [-0.02, 0.06, -0.12], valve: [0.04, 0.09, -0.14], sensor: [0.1, 0.05, -0.1], lcd: [0.08, 0.14, 0.12] },
    animate(t) { const tc = t % 12;
      st.inf = tc < 3 ? 1 : 0; st.rel = tc >= 3 && tc < 6 ? 1 : 0; st.osc = tc >= 6 && tc < 9 ? 1 : 0; st.res = tc >= 9 ? 1 : 0;
      p = tc < 3 ? 180 * S01(tc / 2.8) : tc < 9 ? 180 - 130 * (tc - 3) / 6 : 50 * (1 - S01((tc - 9) / 0.8));
      const beat = Math.pow(Math.max(0, Math.sin(t * TAU * 1.2)), 3), flow = p < 106;
      const base = clamp((120 - p) / 60, 0, 1); const sy = clamp(0.22 + 0.7 * base + (flow ? beat * 0.3 : 0), 0.15, 1.3);
      aG.scale.set(1, sy, 0.6 + 0.4 * sy); aGlow.material.opacity = flow ? beat * 0.45 : 0;
      const s = 1 - 0.06 * p / 180; bG.scale.set(1, s, s); bM.opacity = 0.35 + 0.35 * p / 180;
      dia.position.x = PX + 0.032 + (st.inf ? 0.002 * Math.sin(t * 90) : 0);
      plg.position.x = vX + (tc >= 3 && tc < 9.5 ? 0.004 : 0); vGlow.material.opacity = tc >= 3 && tc < 9.8 ? 0.35 + 0.15 * Math.sin(t * 20) : 0;
      const osc = flow && p > 45 ? beat * Math.exp(-Math.pow((p - 82) / 22, 2)) : 0; sGlow.material.opacity = osc * 0.8;
      if (tc >= 9.2) L1.set({ m: "res", sys: 106, dia: 67, pul: 72 }); else L1.set({ m: tc < 3 ? "inf" : "meas", p: Math.round(p), b: flow && beat > 0.4 && tc >= 3 });
      fade(lb.i, st.inf); fade(lb.d, st.rel); fade(lb.w, st.osc); fade(lb.r, tc >= 9.2);
    } };
}

// =============== Blood glucose meter ===============
export function buildBloodGlucoseMeter() {
  const K = new Kit(); const M = new THREE.Group(); M.position.set(0, 0.21, 0); M.rotation.set(-0.3, 0.5, 0, "YXZ"); K.root.add(M);
  const hs = K.group("housing", M, true); K.add("housing", rbox(0.12, 0.2, 0.032, 0.03), "glass", hs, 0xdfe8f4);
  for (const x of [-0.025, 0.025]) K.add("housing", cyl(0.009, 0.004, 24).rotateX(Math.PI / 2), "blue", hs).position.set(x, -0.045, 0.016);
  for (const x of [-0.022, 0.022]) K.add("housing", box(0.012, 0.01, 0.026), "black", hs).position.set(x, -0.097, 0);
  const pb = K.group("pcb", M); K.add("pcb", box(0.1, 0.17, 0.003), "white", pb, "g").position.set(0, -0.003, -0.004); K.mat("pcb", "white", "g").color.set(0x1a7a40);
  K.add("pcb", box(0.016, 0.016, 0.003), "black", pb).position.set(0.022, -0.06, -0.001); K.add("pcb", box(0.024, 0.024, 0.003), "black", pb).position.set(-0.02, -0.06, -0.001);
  for (let i = 0; i < 3; i++) K.add("pcb", box(0.005, 0.003, 0.002), "dark", pb).position.set(-0.03 + i * 0.012, -0.035, -0.001);
  const ampGlow = glow(pb, box(0.02, 0.02, 0.004), 0x3ae07a, 0); ampGlow.position.set(0.022, -0.06, -0.001);
  const bt = K.group("battery", M); K.add("battery", cyl(0.02, 0.0064, 48).rotateX(Math.PI / 2), "steel", bt).position.set(0.022, 0.05, -0.0095); K.add("battery", cyl(0.016, 0.0066, 48).rotateX(Math.PI / 2), "dark", bt).position.set(0.022, 0.05, -0.0095);
  K.add("battery", box(0.006, 0.03, 0.002), "brass", bt).position.set(0.0, 0.05, -0.0063);
  const ct = K.group("contacts", M); for (const x of [-0.009, 0, 0.009]) { K.add("contacts", box(0.0032, 0.022, 0.0015).rotateX(0.25), "brass", ct).position.set(x, -0.083, 0.003); K.add("contacts", new THREE.SphereGeometry(0.0022, 10, 8), "brass", ct).position.set(x, -0.092, 0.0018); }
  K.add("contacts", box(0.04, 0.006, 0.006), "black", ct).position.set(0, -0.072, 0.002);
  const lc = K.group("lcd", M); K.add("lcd", box(0.1, 0.086, 0.002), "black", lc).position.set(0, 0.035, 0.0158);
  const L2 = lcdPanel(K, "lcd", lc, 0.09, 0.075, (g, w, h, s) => {
    if (s.m === "off") { g.fillStyle = "#4a5a52"; g.fillRect(0, 0, w, h); return; }
    g.fillStyle = LCD_BG; g.fillRect(0, 0, w, h); g.fillStyle = LCD_INK; g.font = FONT(30); g.textAlign = "left"; g.fillText("07:20", 22, 46); g.textAlign = "right"; g.fillText("12/13", w - 22, 46);
    g.textAlign = "center";
    if (s.m === "ready") { g.fillStyle = "#b0182a"; dropIcon(g, w / 2, 190, 60); g.fillStyle = LCD_INK; g.font = FONT(34); g.fillText("APPLY BLOOD", w / 2, 330); }
    else if (s.m === "cnt") { g.font = FONT(200); g.fillText(String(s.n), w / 2, 270); g.font = FONT(30); g.fillText("ANALYZING", w / 2, 340); }
    else { g.font = FONT(200); g.fillText("92", w / 2 - 30, 270); g.font = FONT(40); g.textAlign = "left"; g.fillText("mg/dL", w / 2 + 110, 270); g.textAlign = "center"; g.font = FONT(30); g.fillText("FASTING  ✓", w / 2, 340); }
    g.strokeStyle = "rgba(22,36,26,0.25)"; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12);
  }); L2.mesh.position.set(0, 0.035, 0.0170);
  const sgs = {}; for (const id of ["strip", "enzyme", "electrodes"]) { const g = new THREE.Group(); K.group(id, M).add(g); sgs[id] = g; }
  const S = sgs.strip, E = sgs.enzyme, R = sgs.electrodes;
  K.add("strip", box(0.036, 0.14, 0.0016), "white", S).position.set(0, -0.145, 0);
  const cv = K.mat("strip", "clearPlastic", "c"); cv.color.set(0xe8f4ff); cv.opacity = 0.35; own(K, "strip", new THREE.Mesh(box(0.036, 0.034, 0.0012), cv), S).position.set(0, -0.197, 0.0024);
  K.add("strip", box(0.036, 0.04, 0.0006), "blue", S, "l").position.set(0, -0.118, 0.0011); K.mat("strip", "blue", "l").color.set(0x3a6ad0);
  const drop = K.add("strip", new THREE.SphereGeometry(0.0075, 24, 16), "ruby", S); drop.position.set(0, -0.217, 0.003);
  const fill = K.add("strip", box(0.012, 0.03, 0.0009).translate(0, 0.015, 0), "ruby", S); fill.position.set(0, -0.214, 0.0019);
  const eM = K.mat("enzyme", "clearPlastic", "e"); eM.color.set(0xf0d040); eM.opacity = 0.6; own(K, "enzyme", new THREE.Mesh(box(0.02, 0.016, 0.0008), eM), E).position.set(0, -0.2, 0.0014);
  const eGlow = glow(E, box(0.022, 0.018, 0.003), 0xffe060, 0); eGlow.position.set(0, -0.2, 0.0016);
  [[-0.009, "brass"], [0, "dark"], [0.009, "brass"]].forEach(([x, k]) => { K.add("electrodes", box(0.0035, 0.125, 0.0004), k, R).position.set(x, -0.145, 0.001); K.add("electrodes", box(0.007, 0.012, 0.0005), k, R).position.set(x, -0.088, 0.001); });
  const st = { ins: 0, cap: 0, cur: 0, res: 0 };
  K.flow({ pts: [[-0.009, -0.2, 0.0035], [-0.009, -0.14, 0.0035], [-0.009, -0.088, 0.0035]], parent: R, c0: 0xffb03a, n: 5, speed: 0.05, size: 0.007, active: () => st.cur });
  K.flow({ pts: [[0.009, -0.088, 0.0035], [0.009, -0.14, 0.0035], [0.009, -0.2, 0.0035]], parent: R, c0: 0xffb03a, n: 5, speed: 0.05, size: 0.007, active: () => st.cur });
  K.flow({ pts: [[0.0, -0.075, 0.004], [0.02, -0.065, 0.002]], parent: M, c0: 0x3ae07a, n: 3, speed: 0.04, size: 0.006, active: () => st.cur });
  const lb = { c: label(M, "CAPILLARY", "#e0405a", V(-0.085, -0.2, 0.02), 0.13), u: label(M, "µA CURRENT", "#f09a20", V(0.09, -0.14, 0.02), 0.14), s: label(M, "STRIP IN", "#3a8aff", V(-0.08, -0.12, 0.02), 0.12) };
  return { K, closeup: "electrodes", closeDir: [0.4, 0.15, 1.7], steps: [[0, 3], [3, 6], [6, 9], [9, 12]],
    explode: { housing: [0, 0, -0.06], lcd: [0, 0.03, 0.06], pcb: [0, 0, -0.03], battery: [0.04, 0.06, -0.09], contacts: [0, -0.01, 0.04], strip: [0, -0.04, 0.02], enzyme: [0, -0.06, 0.05], electrodes: [0, -0.05, 0.035] },
    animate(t) { const tc = t % 12;
      st.ins = tc < 3 ? 1 : 0; st.cap = tc >= 3 && tc < 6 ? 1 : 0; st.cur = tc >= 6 && tc < 9 ? 1 : 0; st.res = tc >= 9 ? 1 : 0;
      const ins = tc < 3 ? S01((tc - 0.3) / 2) : tc > 11.3 ? 1 - S01((tc - 11.3) / 0.7) : 1; const y = -0.07 * (1 - ins); S.position.y = E.position.y = R.position.y = y;
      const ds = tc < 3.2 || tc > 11.2 ? 0.001 : tc < 4 ? S01((tc - 3.2) / 0.8) : Math.max(0.35, 1 - (tc - 4) / 2 * 0.65); drop.scale.setScalar(ds);
      fill.scale.y = tc < 3.8 || tc > 11.2 ? 0.001 : clamp((tc - 3.8) / 1.6, 0.001, 1);
      eGlow.material.opacity = tc >= 5.4 && tc < 9.5 ? 0.25 + 0.2 * Math.sin(t * 8) : 0; ampGlow.material.opacity = st.cur ? 0.3 + 0.2 * Math.sin(t * 12) : 0;
      if (tc < 1.2) L2.set({ m: "off" }); else if (tc < 5.6) L2.set({ m: "ready" }); else if (tc < 9) L2.set({ m: "cnt", n: Math.max(1, 5 - Math.floor((tc - 5.6) / 0.68)) }); else L2.set({ m: "res" });
      fade(lb.s, st.ins); fade(lb.c, st.cap); fade(lb.u, st.cur);
    } };
}
